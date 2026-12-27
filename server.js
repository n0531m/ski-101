import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname);
const LOADER_DIST_DIR = path.resolve(ROOT_DIR, 'node_modules/@googlemaps/js-api-loader/dist');

try {
  process.loadEnvFile?.(path.join(__dirname, '.env'));
} catch (err) {
  if (err?.code !== 'ENOENT') throw err;
}

const PORT = Number(process.env.PORT || 8080);
const HOST = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';
const GCP_PROJECT = (process.env.GCP_PROJECT || process.env.GOOGLE_CLOUD_PROJECT || 'noted-trail-489613-k5').trim();
const VERTEX_LOCATION = (process.env.VERTEX_LOCATION || 'global').trim();
const GEMINI_MODEL = (process.env.GEMINI_MODEL || 'gemini-4-neon').trim();
const VALID_THINKING_LEVELS = new Set(['LOW', 'MEDIUM', 'HIGH', 'XHIGH']);
const rawThinking = (process.env.GEMINI_THINKING_LEVEL || 'LOW').trim().toUpperCase();
const THINKING_LEVEL = VALID_THINKING_LEVELS.has(rawThinking) ? rawThinking : 'LOW';

const MAX_BODY_BYTES = 6 * 1024 * 1024;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 15;
const UPSTREAM_TIMEOUT_MS = 45000;

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const VALID_STANCE_TYPES = new Set(['ideal', 'backseat', 'inside_lean', 'flat_skis', 'unknown']);
const VALID_PLUMB_STATUS = new Set(['ideal', 'warn']);
const VALID_ARROW_ROLES = new Set(['fix', 'ideal']);
const VALID_STAMP_ROLES = new Set(['warn', 'ideal', 'info']);

const BLOCKED_TOP_LEVEL = new Set([
  'server.js',
  'package.json',
  'package-lock.json',
  'bun.lock',
  'bun.lockb',
  'node_modules',
  '.git',
  '.gitignore',
  '.gcloudignore',
  '.firebaserc',
  '.env'
]);

const MIME_BY_EXT = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
};

const COMPRESSIBLE_EXTS = new Set([
  '.html',
  '.css',
  '.js',
  '.mjs',
  '.json',
  '.svg',
  '.md',
  '.txt'
]);

const EXTRA_ALLOWED_ORIGINS = new Set(
  (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean)
);

const rateBuckets = new Map();

function getClientIp(req) {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function checkRateLimit(ip) {
  const now = Date.now();
  const cutoff = now - RATE_WINDOW_MS;

  if (rateBuckets.size > 500) {
    for (const [key, timestamps] of rateBuckets.entries()) {
      const fresh = timestamps.filter(ts => ts > cutoff);
      if (fresh.length === 0) {
        rateBuckets.delete(key);
      } else {
        rateBuckets.set(key, fresh);
      }
    }
  }

  const prev = rateBuckets.get(ip) || [];
  const fresh = prev.filter(ts => ts > cutoff);

  if (fresh.length >= RATE_MAX_REQUESTS) {
    const oldest = fresh[0];
    const retryAfterSec = Math.max(1, Math.ceil((oldest + RATE_WINDOW_MS - now) / 1000));
    rateBuckets.set(ip, fresh);
    return { allowed: false, retryAfterSec };
  }

  fresh.push(now);
  rateBuckets.set(ip, fresh);
  return { allowed: true, retryAfterSec: 0 };
}

function isAllowedOrigin(origin, hostHeader) {
  if (!origin) return true;
  if (origin === 'https://n0531m.github.io') return true;
  if (EXTRA_ALLOWED_ORIGINS.has(origin)) return true;

  try {
    const parsed = new URL(origin);
    if (
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
    ) {
      return true;
    }
    if (hostHeader) {
      if (parsed.protocol === 'https:' && parsed.host === hostHeader) {
        return true;
      }
      if (
        parsed.protocol === 'http:' &&
        parsed.host === hostHeader &&
        (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
      ) {
        return true;
      }
    }
  } catch {
    return false;
  }
  return false;
}

function setCorsHeaders(res, origin, allowed, methods = 'POST, OPTIONS') {
  res.setHeader('Vary', 'Origin');
  if (origin && allowed) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', methods);
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Max-Age', '86400');
  }
}

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders
  });
  res.end(body);
}

function readRequestBody(req, maxBytes) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    let aborted = false;

    req.on('data', chunk => {
      if (aborted) return;
      total += chunk.length;
      if (total > maxBytes) {
        aborted = true;
        const err = new Error('PAYLOAD_TOO_LARGE');
        err.code = 'PAYLOAD_TOO_LARGE';
        reject(err);
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (aborted) return;
      resolve(Buffer.concat(chunks).toString('utf8'));
    });

    req.on('error', err => {
      if (aborted) return;
      reject(err);
    });
  });
}

function clamp(num, min, max, fallback) {
  const n = Number(num);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function cleanText(val, maxLen = 280, fallback = '') {
  if (typeof val !== 'string') return fallback;
  return val.trim().slice(0, maxLen);
}

const RESPONSE_SCHEMA = {
  type: 'OBJECT',
  required: [
    'is_skier_detected',
    'stance_type',
    'score',
    'summary_ja',
    'summary_en',
    'foot_sole_ja',
    'foot_sole_en',
    'hip_stack_ja',
    'hip_stack_en',
    'arm_frame_ja',
    'arm_frame_en',
    'what_is_working_ja',
    'what_is_working_en',
    'primary_root_cause_ja',
    'primary_root_cause_en',
    'one_immediate_cue_ja',
    'one_immediate_cue_en',
    'annotations'
  ],
  properties: {
    is_skier_detected: { type: 'BOOLEAN' },
    stance_type: {
      type: 'STRING',
      enum: ['ideal', 'backseat', 'inside_lean', 'flat_skis', 'unknown']
    },
    score: { type: 'INTEGER' },
    summary_ja: { type: 'STRING' },
    summary_en: { type: 'STRING' },
    foot_sole_ja: { type: 'STRING' },
    foot_sole_en: { type: 'STRING' },
    hip_stack_ja: { type: 'STRING' },
    hip_stack_en: { type: 'STRING' },
    arm_frame_ja: { type: 'STRING' },
    arm_frame_en: { type: 'STRING' },
    what_is_working_ja: { type: 'STRING' },
    what_is_working_en: { type: 'STRING' },
    primary_root_cause_ja: { type: 'STRING' },
    primary_root_cause_en: { type: 'STRING' },
    one_immediate_cue_ja: { type: 'STRING' },
    one_immediate_cue_en: { type: 'STRING' },
    annotations: {
      type: 'OBJECT',
      required: ['plumb', 'lines', 'arrows', 'stamps'],
      properties: {
        plumb: {
          type: 'OBJECT',
          required: ['x', 'y_top', 'y_bottom', 'status'],
          properties: {
            x: { type: 'INTEGER' },
            y_top: { type: 'INTEGER' },
            y_bottom: { type: 'INTEGER' },
            status: { type: 'STRING', enum: ['ideal', 'warn'] }
          }
        },
        lines: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            required: ['x1', 'y1', 'x2', 'y2', 'kind', 'label_ja', 'label_en'],
            properties: {
              x1: { type: 'INTEGER' },
              y1: { type: 'INTEGER' },
              x2: { type: 'INTEGER' },
              y2: { type: 'INTEGER' },
              kind: { type: 'STRING' },
              label_ja: { type: 'STRING' },
              label_en: { type: 'STRING' }
            }
          }
        },
        arrows: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            required: ['x1', 'y1', 'x2', 'y2', 'color_role', 'label_ja', 'label_en'],
            properties: {
              x1: { type: 'INTEGER' },
              y1: { type: 'INTEGER' },
              x2: { type: 'INTEGER' },
              y2: { type: 'INTEGER' },
              color_role: { type: 'STRING', enum: ['fix', 'ideal'] },
              label_ja: { type: 'STRING' },
              label_en: { type: 'STRING' }
            }
          }
        },
        stamps: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            required: ['x', 'y', 'color_role', 'label_ja', 'label_en'],
            properties: {
              x: { type: 'INTEGER' },
              y: { type: 'INTEGER' },
              color_role: { type: 'STRING', enum: ['warn', 'ideal', 'info'] },
              label_ja: { type: 'STRING' },
              label_en: { type: 'STRING' }
            }
          }
        }
      }
    }
  }
};

const SYSTEM_INSTRUCTION = `You are Adult Ski Coach ("adult-ski-coach"), a logical, physics-first ski coach for adult beginners.
Analyze the uploaded image (real photo OR technical illustration of a skier) strictly using the 3-Point Center of Gravity Anchor:
1. Foot Sole Pressure: midfoot/arch centered (ideal) vs collapsed onto heels (backseat) vs inside edge only.
2. Hip Position (Balance Stack): On flats or steady cruising, hips stacked directly over boots (ideal). On steeper accelerating slopes viewed from the side, apparent gravity is perpendicular to the slope—standing perpendicular to the slope surface is ideal (dropping behind that slope-normal line is backseat). In front/rear turn views, leaning the center of mass inside the turn to balance centrifugal force is NORMAL; classify as "inside_lean" ONLY when hip angulation collapses and the whole torso banks too far inward so the outside ski's inside edge washes out.
3. Forward Arm Frame: both hands visible in front of torso like holding a tray (ideal) vs dropped low or behind hips.

Rules:
- Avoid vague advice like "bend your knees more" or "don't be scared." Give concrete physical biomechanics cues.
- Always provide BOTH concise Japanese (*_ja) and English (*_en) text for every text field.
- If no skier is visible in the image, set is_skier_detected=false, stance_type="unknown", score=0, and return a helpful message asking for a clear skier photo.
- Keep stamp labels very short (<= 12 characters), punchy, and readable on a canvas (e.g. "⚠ 後傾", "● 重心" / "● Balance", "→ 手を前へ", "✓ OK", "◢ エッジ").
- Avoid unfamiliar abbreviations like "CoM", "CoG", or "DOMS". In Japanese fields (*_ja), always use natural everyday Japanese: "重心", "重心線", "後傾", "内倒", "くびれ", "筋肉痛", "連絡コース", "斜面の下方向", "ブレーキ負荷", "改善ポイント" (never output English jargon like "CoM", "Balance", "Backseat", "Inside lean", "Sidecut", "Cat-track", "DOMS" or obscure katakana like "エキセントリック", "アノテーション", "改善キュー" in Japanese text). In English fields (*_en), use "Center of Gravity" or "Balance" / "Balance Line".
- COORDINATE SYSTEM (CRITICAL):
  Return ALL coordinates normalized to integers on a 0..1000 scale where:
  * x = HORIZONTAL position from left edge (0) to right edge (1000)
  * y = VERTICAL position from top edge (0) to bottom edge (1000)
  Do NOT swap x and y!
- Annotations guide:
  * plumb: vertical drop reference line directly from the skier's hip / center of gravity (y_top) straight down to boot/snow level (y_bottom) at horizontal position x. It is a visual guide ONLY—judge status="ideal" vs "warn" accounting for slope angle (slope-normal reference on accelerating runs) and active turn lean (centrifugal balance toward the outside ski's inside edge).
  * lines: 0 to 2 key reference lines (e.g. shoulder/hip axis or ski angle).
  * arrows: 1 to 2 actionable correction vectors pointing from the current position toward the ideal position (e.g. hips forward over boots, hands forward).
  * stamps: 2 to 4 concise badges positioned near—but not covering the face of—the relevant body part (hip, boot/sole, hands, ski tip). Spread stamps out so they do not overlap.`;

function sanitizeDiagnosis(raw) {
  const isSkier = Boolean(raw?.is_skier_detected);
  const stanceType = VALID_STANCE_TYPES.has(raw?.stance_type) ? raw.stance_type : 'unknown';
  const score = isSkier ? clamp(raw?.score, 0, 100, 50) : 0;

  const plumbRaw = raw?.annotations?.plumb || {};
  const yTop = clamp(plumbRaw.y_top, 25, 920, 400);
  const yBottom = clamp(plumbRaw.y_bottom, Math.min(975, yTop + 40), 975, 860);
  const plumb = {
    x: clamp(plumbRaw.x, 25, 975, 500),
    y_top: yTop,
    y_bottom: yBottom,
    status: VALID_PLUMB_STATUS.has(plumbRaw.status)
      ? plumbRaw.status
      : stanceType === 'ideal'
        ? 'ideal'
        : 'warn'
  };

  const linesRaw = Array.isArray(raw?.annotations?.lines) ? raw.annotations.lines.slice(0, 2) : [];
  const lines = linesRaw.map(l => ({
    x1: clamp(l?.x1, 25, 975, 420),
    y1: clamp(l?.y1, 25, 975, 380),
    x2: clamp(l?.x2, 25, 975, 580),
    y2: clamp(l?.y2, 25, 975, 400),
    kind: cleanText(l?.kind, 32, 'axis'),
    label_ja: cleanText(l?.label_ja, 24, ''),
    label_en: cleanText(l?.label_en, 24, '')
  }));

  const arrowsRaw = Array.isArray(raw?.annotations?.arrows) ? raw.annotations.arrows.slice(0, 2) : [];
  const arrows = arrowsRaw.map(a => ({
    x1: clamp(a?.x1, 25, 975, 420),
    y1: clamp(a?.y1, 25, 975, 440),
    x2: clamp(a?.x2, 25, 975, 540),
    y2: clamp(a?.y2, 25, 975, 440),
    color_role: VALID_ARROW_ROLES.has(a?.color_role) ? a.color_role : 'fix',
    label_ja: cleanText(a?.label_ja, 24, ''),
    label_en: cleanText(a?.label_en, 24, '')
  }));

  const stampsRaw = Array.isArray(raw?.annotations?.stamps) ? raw.annotations.stamps.slice(0, 4) : [];
  const stamps = stampsRaw.map(s => ({
    x: clamp(s?.x, 45, 955, 500),
    y: clamp(s?.y, 45, 955, 350),
    color_role: VALID_STAMP_ROLES.has(s?.color_role) ? s.color_role : 'info',
    label_ja: cleanText(s?.label_ja, 20, '● 重心'),
    label_en: cleanText(s?.label_en, 20, '● Balance')
  }));

  return {
    is_skier_detected: isSkier,
    stance_type: stanceType,
    score,
    summary_ja: cleanText(raw?.summary_ja, 160),
    summary_en: cleanText(raw?.summary_en, 160),
    foot_sole_ja: cleanText(raw?.foot_sole_ja, 240),
    foot_sole_en: cleanText(raw?.foot_sole_en, 240),
    hip_stack_ja: cleanText(raw?.hip_stack_ja, 240),
    hip_stack_en: cleanText(raw?.hip_stack_en, 240),
    arm_frame_ja: cleanText(raw?.arm_frame_ja, 240),
    arm_frame_en: cleanText(raw?.arm_frame_en, 240),
    what_is_working_ja: cleanText(raw?.what_is_working_ja, 260),
    what_is_working_en: cleanText(raw?.what_is_working_en, 260),
    primary_root_cause_ja: cleanText(raw?.primary_root_cause_ja, 260),
    primary_root_cause_en: cleanText(raw?.primary_root_cause_en, 260),
    one_immediate_cue_ja: cleanText(raw?.one_immediate_cue_ja, 260),
    one_immediate_cue_en: cleanText(raw?.one_immediate_cue_en, 260),
    annotations: { plumb, lines, arrows, stamps }
  };
}

let cachedToken = { token: '', expiresAt: 0 };

function buildVertexUrl() {
  const project = encodeURIComponent(GCP_PROJECT);
  const location = encodeURIComponent(VERTEX_LOCATION);
  const model = encodeURIComponent(GEMINI_MODEL);
  if (VERTEX_LOCATION === 'global') {
    return `https://aiplatform.googleapis.com/v1/projects/${project}/locations/global/publishers/google/models/${model}:generateContent`;
  }
  return `https://${VERTEX_LOCATION}-aiplatform.googleapis.com/v1/projects/${project}/locations/${location}/publishers/google/models/${model}:generateContent`;
}

async function getVertexAccessToken() {
  if (cachedToken.token && Date.now() < cachedToken.expiresAt - 60000) {
    return cachedToken.token;
  }

  if (!process.env.K_SERVICE && process.env.VERTEX_ACCESS_TOKEN) {
    return process.env.VERTEX_ACCESS_TOKEN.trim();
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const resp = await fetch(
      'http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token',
      {
        headers: { 'Metadata-Flavor': 'Google' },
        signal: controller.signal
      }
    );
    if (!resp.ok) {
      throw new Error(`metadata token HTTP ${resp.status}`);
    }
    const data = await resp.json();
    const token = typeof data?.access_token === 'string' ? data.access_token.trim() : '';
    const expiresInSec = Number(data?.expires_in) || 300;
    if (!token) {
      throw new Error('metadata token empty');
    }
    cachedToken = {
      token,
      expiresAt: Date.now() + expiresInSec * 1000
    };
    return token;
  } finally {
    clearTimeout(timer);
  }
}

async function handleAnalyzeForm(req, res, originAllowed, origin) {
  if (origin && !originAllowed) {
    sendJson(res, 403, {
      ok: false,
      error_ja: '許可されていないオリジンからのリクエストです。',
      error_en: 'Request origin is not allowed.'
    });
    return;
  }

  const clientIp = getClientIp(req);
  const rl = checkRateLimit(clientIp);
  if (!rl.allowed) {
    sendJson(
      res,
      429,
      {
        ok: false,
        error_ja: `リクエスト上限に達しました。約${Math.ceil(rl.retryAfterSec / 60)}分後にお試しください。`,
        error_en: `Rate limit exceeded. Please try again in about ${Math.ceil(rl.retryAfterSec / 60)} minute(s).`
      },
      { 'Retry-After': String(rl.retryAfterSec) }
    );
    return;
  }

  let rawBody;
  try {
    rawBody = await readRequestBody(req, MAX_BODY_BYTES);
  } catch (err) {
    if (err.code === 'PAYLOAD_TOO_LARGE') {
      sendJson(res, 413, {
        ok: false,
        error_ja: '画像サイズが大きすぎます（最大約4MB）。リサイズしてお試しください。',
        error_en: 'Image payload is too large. Please try a smaller photo.'
      });
      return;
    }
    sendJson(res, 400, {
      ok: false,
      error_ja: 'リクエストの読み込みに失敗しました。',
      error_en: 'Failed to read request body.'
    });
    return;
  }

  let body;
  try {
    body = JSON.parse(rawBody || '{}');
  } catch {
    sendJson(res, 400, {
      ok: false,
      error_ja: 'JSON形式が正しくありません。',
      error_en: 'Invalid JSON request body.'
    });
    return;
  }

  let mimeType = typeof body.mimeType === 'string' ? body.mimeType.trim().toLowerCase() : 'image/jpeg';
  if (!ALLOWED_MIME_TYPES.has(mimeType)) {
    mimeType = 'image/jpeg';
  }

  let imageBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64.trim() : '';
  const dataUrlMatch = imageBase64.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/i);
  if (dataUrlMatch) {
    mimeType = dataUrlMatch[1].toLowerCase();
    imageBase64 = dataUrlMatch[2];
  }

  imageBase64 = imageBase64.replace(/\s+/g, '');
  if (!imageBase64 || imageBase64.length < 128 || !/^[A-Za-z0-9+/=]+$/.test(imageBase64)) {
    sendJson(res, 400, {
      ok: false,
      error_ja: '有効な画像データが見つかりませんでした。',
      error_en: 'No valid base64 image data provided.'
    });
    return;
  }

  let accessToken;
  try {
    accessToken = await getVertexAccessToken();
  } catch (err) {
    console.error('[analyze-form] Auth token error:', (err?.message || 'unknown').slice(0, 120));
    sendJson(res, 503, {
      ok: false,
      error_ja: '現在、AIフォーム判定が一時的に利用できません。',
      error_en: 'AI form analysis is temporarily unavailable.'
    });
    return;
  }

  const preferredLang = body.lang === 'en' ? 'en' : 'ja';
  const userPrompt = `Analyze this skiing image using the 3-Point Center of Gravity Anchor. Preferred UI language is "${preferredLang}", and please populate BOTH Japanese (_ja) and English (_en) fields concisely. Locate the skier's hip / center of gravity, boots/feet, hands, and skis accurately on the 0..1000 scale (x=left->right, y=top->bottom) and provide clear plumb line, reference lines, correction arrows, and non-overlapping short stamps.`;

  const vertexUrl = buildVertexUrl();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

  try {
    const upstream = await fetch(vertexUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_INSTRUCTION }]
        },
        contents: [
          {
            role: 'user',
            parts: [
              { text: userPrompt },
              {
                inlineData: {
                  mimeType,
                  data: imageBase64
                }
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
          responseSchema: RESPONSE_SCHEMA,
          thinkingConfig: {
            thinkingLevel: THINKING_LEVEL
          }
        }
      }),
      signal: controller.signal
    });

    if (!upstream.ok) {
      let errMsg = `HTTP ${upstream.status}`;
      try {
        const errJson = await upstream.json();
        const detail = errJson?.error?.message;
        if (typeof detail === 'string') {
          errMsg = `${errMsg}: ${detail.slice(0, 260)}`;
        }
      } catch {
        // Ignore non-JSON error body
      }
      console.error('[analyze-form] Vertex upstream error:', errMsg);
      sendJson(res, 502, {
        ok: false,
        error_ja: 'AI解析サービスでエラーが発生しました。少し待ってからお試しください。',
        error_en: 'AI analysis returned an error. Please try again shortly.'
      });
      return;
    }

    const result = await upstream.json();
    const parts = result?.candidates?.[0]?.content?.parts || [];
    const textPart =
      parts.find(p => typeof p?.text === 'string' && !p.thought)?.text ||
      parts.find(p => typeof p?.text === 'string')?.text ||
      '';
    if (!textPart) {
      console.error('[analyze-form] Empty Vertex response candidates');
      sendJson(res, 502, {
        ok: false,
        error_ja: 'AIの判定結果が空でした。別の写真でお試しください。',
        error_en: 'Received an empty diagnosis from AI. Please try another photo.'
      });
      return;
    }

    let parsed;
    try {
      parsed = JSON.parse(textPart);
    } catch {
      const stripped = textPart.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
      parsed = JSON.parse(stripped);
    }

    const diagnosis = sanitizeDiagnosis(parsed);
    sendJson(res, 200, {
      ok: true,
      model: GEMINI_MODEL,
      diagnosis
    });
  } catch (err) {
    const reason = err?.name === 'AbortError' ? 'timeout' : (err?.message || 'unknown').slice(0, 120);
    console.error('[analyze-form] Request failed:', reason);
    sendJson(res, err?.name === 'AbortError' ? 504 : 502, {
      ok: false,
      error_ja: err?.name === 'AbortError'
        ? 'AI解析がタイムアウトしました。もう一度お試しください。'
        : 'AI解析の通信に失敗しました。時間をおいて再度お試しください。',
      error_en: err?.name === 'AbortError'
        ? 'AI analysis timed out. Please try again.'
        : 'Could not reach the AI analysis service. Please try again.'
    });
  } finally {
    clearTimeout(timer);
  }
}

const compressedCache = new Map();
const MAX_COMPRESSED_CACHE = 16;
const MAX_CACHEABLE_BYTES = 1024 * 1024;

function getCompressedBuffer(cacheKey, raw, encoding) {
  if (compressedCache.has(cacheKey)) {
    return compressedCache.get(cacheKey);
  }
  const buf = encoding === 'br'
    ? zlib.brotliCompressSync(raw, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 6 } })
    : zlib.gzipSync(raw, { level: 6 });
  if (compressedCache.size >= MAX_COMPRESSED_CACHE) {
    const oldestKey = compressedCache.keys().next().value;
    compressedCache.delete(oldestKey);
  }
  compressedCache.set(cacheKey, buf);
  return buf;
}

function serveStatic(req, res, pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad Request');
    return;
  }

  if (decoded === '/') {
    decoded = '/index.html';
  }

  const normalized = decoded.replace(/^\/+/, '');
  const segments = normalized.split('/');
  if (
    !normalized ||
    segments.some(seg => !seg || seg.startsWith('.') || seg === '..') ||
    BLOCKED_TOP_LEVEL.has(segments[0])
  ) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
    return;
  }

  let filePath;
  if (normalized.startsWith('vendor/js-api-loader/')) {
    const rel = normalized.slice('vendor/js-api-loader/'.length);
    const relSegments = rel.split('/');
    if (!rel || relSegments.some(seg => !seg || seg.startsWith('.') || seg === '..')) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }
    filePath = path.resolve(LOADER_DIST_DIR, rel);
    if (!filePath.startsWith(LOADER_DIST_DIR + path.sep)) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }
  } else {
    filePath = path.resolve(ROOT_DIR, normalized);
    if (!filePath.startsWith(ROOT_DIR + path.sep)) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }
  }

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_BY_EXT[ext] || 'application/octet-stream';
    const baseName = path.basename(filePath).toLowerCase();
    const cacheControl =
      (ext === '.html' || ext === '.css' || ext === '.js' || ext === '.json' || baseName === 'sw.js')
        ? 'no-cache'
        : 'public, max-age=86400';
    const etag = `W/"${stat.size.toString(16)}-${Math.floor(stat.mtimeMs).toString(16)}"`;
    const lastModified = stat.mtime.toUTCString();
    const isCompressible = COMPRESSIBLE_EXTS.has(ext);
    const acceptEncoding = typeof req.headers['accept-encoding'] === 'string'
      ? req.headers['accept-encoding']
      : '';
    let encoding = '';
    if (req.method === 'GET' && isCompressible) {
      if (acceptEncoding.includes('br')) encoding = 'br';
      else if (acceptEncoding.includes('gzip')) encoding = 'gzip';
    }

    const headers = {
      'Content-Type': contentType,
      'Cache-Control': cacheControl,
      'ETag': etag,
      'Last-Modified': lastModified,
      'X-Content-Type-Options': 'nosniff'
    };
    if (isCompressible) {
      headers['Vary'] = 'Accept-Encoding';
    }

    const ifNoneMatch = typeof req.headers['if-none-match'] === 'string'
      ? req.headers['if-none-match']
      : '';
    if (ifNoneMatch && (ifNoneMatch.trim() === '*' || ifNoneMatch.split(',').some(s => s.trim() === etag))) {
      res.writeHead(304, {
        'Cache-Control': cacheControl,
        'ETag': etag,
        'Last-Modified': lastModified,
        'Vary': 'Accept-Encoding'
      });
      res.end();
      return;
    }

    if (req.method === 'HEAD') {
      headers['Content-Length'] = stat.size;
      res.writeHead(200, headers);
      res.end();
      return;
    }

    if (encoding && stat.size <= MAX_CACHEABLE_BYTES) {
      const cacheKey = `${filePath}:${etag}:${encoding}`;
      if (compressedCache.has(cacheKey)) {
        const buf = compressedCache.get(cacheKey);
        headers['Content-Encoding'] = encoding;
        headers['Content-Length'] = buf.length;
        res.writeHead(200, headers);
        res.end(buf);
        return;
      }
      fs.readFile(filePath, (readErr, raw) => {
        if (readErr) {
          if (!res.headersSent) {
            res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
          }
          res.end('Internal Server Error');
          return;
        }
        try {
          const buf = getCompressedBuffer(cacheKey, raw, encoding);
          headers['Content-Encoding'] = encoding;
          headers['Content-Length'] = buf.length;
          res.writeHead(200, headers);
          res.end(buf);
        } catch {
          headers['Content-Length'] = raw.length;
          res.writeHead(200, headers);
          res.end(raw);
        }
      });
      return;
    }

    if (encoding) {
      headers['Content-Encoding'] = encoding;
      res.writeHead(200, headers);
      const stream = fs.createReadStream(filePath);
      const compressor = encoding === 'br'
        ? zlib.createBrotliCompress({ params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 6 } })
        : zlib.createGzip({ level: 6 });
      stream.on('error', () => {
        compressor.destroy();
        if (!res.headersSent) {
          res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('Internal Server Error');
        } else {
          res.destroy();
        }
      });
      compressor.on('error', () => {
        stream.destroy();
        res.destroy();
      });
      stream.pipe(compressor).pipe(res);
      return;
    }

    headers['Content-Length'] = stat.size;
    res.writeHead(200, headers);
    const stream = fs.createReadStream(filePath);
    stream.on('error', () => {
      if (!res.headersSent) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      }
      res.end('Internal Server Error');
    });
    stream.pipe(res);
  });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const origin = typeof req.headers.origin === 'string' ? req.headers.origin : '';
  const hostHeader = typeof req.headers.host === 'string' ? req.headers.host : '';
  const originAllowed = isAllowedOrigin(origin, hostHeader);

  if (url.pathname === '/api/health' && (req.method === 'GET' || req.method === 'HEAD')) {
    sendJson(res, 200, { ok: true, service: 'ski-101' });
    return;
  }

  if (url.pathname === '/api/maps-config') {
    setCorsHeaders(res, origin, originAllowed, 'GET, OPTIONS');
    if (req.method === 'OPTIONS') {
      if (origin && !originAllowed) {
        res.writeHead(403);
        res.end();
        return;
      }
      res.writeHead(204);
      res.end();
      return;
    }
    if (req.method === 'GET') {
      if (origin && !originAllowed) {
        sendJson(res, 403, { ok: false, error: 'Origin not allowed' });
        return;
      }
      sendJson(res, 200, {
        apiKey: (process.env.GOOGLE_MAPS_CLIENT_KEY || '').trim(),
        mapId: (process.env.GOOGLE_MAPS_MAP_ID || 'DEMO_MAP_ID').trim()
      });
      return;
    }
    sendJson(res, 405, { ok: false, error: 'Method Not Allowed' });
    return;
  }

  if (url.pathname === '/api/analyze-form') {
    setCorsHeaders(res, origin, originAllowed);
    if (req.method === 'OPTIONS') {
      if (origin && !originAllowed) {
        res.writeHead(403);
        res.end();
        return;
      }
      res.writeHead(204);
      res.end();
      return;
    }
    if (req.method === 'POST') {
      handleAnalyzeForm(req, res, originAllowed, origin);
      return;
    }
    sendJson(res, 405, { ok: false, error_ja: 'Method Not Allowed', error_en: 'Method Not Allowed' });
    return;
  }

  if (req.method === 'GET' || req.method === 'HEAD') {
    serveStatic(req, res, url.pathname);
    return;
  }

  res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Method Not Allowed');
});

server.listen(PORT, HOST, () => {
  console.log(`ski-101 server listening on http://${HOST}:${PORT} (location=${VERTEX_LOCATION}, model=${GEMINI_MODEL}, thinking=${THINKING_LEVEL})`);
});
