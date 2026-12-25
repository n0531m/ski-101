/* ================= 09: PHOTO ANNOTATOR & GEMINI COACH ================= */
const REMOTE_ANALYZE_URL = 'https://ski-101-200156779454.asia-northeast1.run.app/api/analyze-form';
const ANALYZE_API_URL = (
  window.location.hostname.endsWith('.run.app') ||
  window.location.hostname.endsWith('.cloud.run') ||
  window.location.hostname === 'localhost' ||
  window.location.hostname === '127.0.0.1'
) ? '/api/analyze-form' : REMOTE_ANALYZE_URL;

const canvas = document.getElementById('annotCanvas');
const ctx = canvas.getContext('2d');
let bgImage = null;
let bgDrawRect = { x: 0, y: 0, w: canvas.width, h: canvas.height };
let isDrawing = false;
let startPt = null;
let currentPt = null;
const annotHistory = [];
let lastAiDiagnosis = null;
let lastAiModel = '';
let isAnalyzingAi = false;

function clampNum(v, min, max) {
  return Math.max(min, Math.min(max, Number(v) || 0));
}

function escapeHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function setAiStatus(kind, message, showSpinner = false) {
  const bar = document.getElementById('aiStatusBar');
  if (!bar) return;
  if (!message) {
    bar.hidden = true;
    bar.textContent = '';
    bar.className = 'ai-status-bar';
    return;
  }
  bar.hidden = false;
  bar.className = `ai-status-bar is-${kind}`;
  if (showSpinner) {
    bar.innerHTML = `<span class="ai-spinner" aria-hidden="true"></span><span>${escapeHtml(message)}</span>`;
  } else {
    bar.textContent = message;
  }
}

function resetAiPanel() {
  lastAiDiagnosis = null;
  lastAiModel = '';
  setAiStatus('', '');
  const card = document.getElementById('aiResultCard');
  if (card) {
    card.hidden = true;
    card.innerHTML = '';
  }
}

function drawBackground() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (bgImage) {
    const scale = Math.min(canvas.width / bgImage.width, canvas.height / bgImage.height);
    const dw = bgImage.width * scale;
    const dh = bgImage.height * scale;
    const dx = (canvas.width - dw) / 2;
    const dy = (canvas.height - dh) / 2;
    bgDrawRect = { x: dx, y: dy, w: dw, h: dh };
    ctx.drawImage(bgImage, dx, dy, dw, dh);
  } else {
    bgDrawRect = { x: 0, y: 0, w: canvas.width, h: canvas.height };
    ctx.fillStyle = '#F0F4F9';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#6B8094';
    ctx.font = '600 18px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(t('写真をアップロードするか「サンプル図を表示」を押してください', 'Upload a photo or click "Load Sample Skier"'), canvas.width / 2, canvas.height / 2);
  }
}

function drawItem(item) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const isAi = Boolean(item.ai);

  if (item.type === 'plumb') {
    if (isAi) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = 8;
      ctx.setLineDash([10, 7]);
      ctx.beginPath();
      ctx.moveTo(item.x1, item.y1);
      ctx.lineTo(item.x1, item.y2);
      ctx.stroke();
    }
    ctx.strokeStyle = item.color;
    ctx.fillStyle = item.color;
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 7]);
    ctx.beginPath();
    ctx.moveTo(item.x1, item.y1);
    ctx.lineTo(item.x1, item.y2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(item.x1, item.y1, isAi ? 8 : 7, 0, Math.PI * 2);
    ctx.fill();
    if (isAi) {
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
  } else if (item.type === 'line') {
    if (isAi) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(item.x1, item.y1);
      ctx.lineTo(item.x2, item.y2);
      ctx.stroke();
    }
    ctx.strokeStyle = item.color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(item.x1, item.y1);
    ctx.lineTo(item.x2, item.y2);
    ctx.stroke();
  } else if (item.type === 'arrow') {
    const ang = Math.atan2(item.y2 - item.y1, item.x2 - item.x1);
    const head = 15;
    if (isAi) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(item.x1, item.y1);
      ctx.lineTo(item.x2, item.y2);
      ctx.stroke();
    }
    ctx.strokeStyle = item.color;
    ctx.fillStyle = item.color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(item.x1, item.y1);
    ctx.lineTo(item.x2, item.y2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(item.x2, item.y2);
    ctx.lineTo(item.x2 - head * Math.cos(ang - 0.45), item.y2 - head * Math.sin(ang - 0.45));
    ctx.lineTo(item.x2 - head * Math.cos(ang + 0.45), item.y2 - head * Math.sin(ang + 0.45));
    ctx.closePath();
    ctx.fill();
    if (isAi) {
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
  } else if (item.type === 'stamp') {
    const text = (item.labelJa && item.labelEn) ? t(item.labelJa, item.labelEn) : (item.label || '');
    ctx.font = '700 15px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
    const w = ctx.measureText(text).width + 22;
    const h = 30;
    const cx = clampNum(item.x1, w / 2 + 8, canvas.width - w / 2 - 8);
    const cy = clampNum(item.y1, h / 2 + 8, canvas.height - h / 2 - 8);
    if (isAi) {
      ctx.shadowColor = 'rgba(20, 36, 54, 0.22)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 2;
    }
    ctx.fillStyle = item.color;
    ctx.beginPath();
    ctx.roundRect(cx - w / 2, cy - h / 2, w, h, 8);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    if (isAi) {
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, cy);
  }
  ctx.restore();
}

function redrawAnnot(preview) {
  drawBackground();
  annotHistory.forEach(drawItem);
  if (preview) drawItem(preview);
}

function setAnnotTool(btn, tool) {
  state.annotTool = tool;
  document.querySelectorAll('#annotToolGroup .pill-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

function setAnnotColor(btn, color) {
  state.annotColor = color;
  document.querySelectorAll('.swatch').forEach(s => s.classList.remove('active'));
  btn.classList.add('active');
}

function undoAnnot() {
  annotHistory.pop();
  redrawAnnot();
}

function clearAnnot() {
  annotHistory.length = 0;
  resetAiPanel();
  redrawAnnot();
}

function downloadAnnot() {
  redrawAnnot();
  const link = document.createElement('a');
  link.download = 'ski-101-form-check.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
}

function loadSampleSkier() {
  resetAiPanel();
  const sp = loadSprite('comBackseat', 'high');
  if (spriteReady(sp)) {
    bgImage = sp;
    annotHistory.length = 0;
    redrawAnnot();
    return;
  }
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    bgImage = img;
    annotHistory.length = 0;
    redrawAnnot();
  };
  img.onerror = () => loadProceduralFallbackSkier();
  img.src = 'assets/illustrations/com-backseat-sprite.webp';
}

function exportBgImageForAi(img) {
  const natW = img.naturalWidth || img.width || 840;
  const natH = img.naturalHeight || img.height || 500;
  const maxSide = 1024;
  const ratio = Math.min(1, maxSide / Math.max(natW, natH));
  const tw = Math.max(1, Math.round(natW * ratio));
  const th = Math.max(1, Math.round(natH * ratio));
  const tmp = document.createElement('canvas');
  tmp.width = tw;
  tmp.height = th;
  const g = tmp.getContext('2d');
  g.fillStyle = '#FFFFFF';
  g.fillRect(0, 0, tw, th);
  g.drawImage(img, 0, 0, tw, th);
  return tmp.toDataURL('image/jpeg', 0.86);
}

function applyAiAnnotations(diagnosis) {
  // Remove any previous AI overlay while keeping manual drawings
  for (let i = annotHistory.length - 1; i >= 0; i--) {
    if (annotHistory[i].ai) annotHistory.splice(i, 1);
  }

  if (!diagnosis || !diagnosis.is_skier_detected || !diagnosis.annotations) {
    redrawAnnot();
    return;
  }

  // Ensure bgDrawRect matches current bgImage
  drawBackground();

  const toPt = (nx, ny) => ({
    x: bgDrawRect.x + (clampNum(nx, 0, 1000) / 1000) * bgDrawRect.w,
    y: bgDrawRect.y + (clampNum(ny, 0, 1000) / 1000) * bgDrawRect.h
  });

  const { plumb, lines, arrows, stamps } = diagnosis.annotations;

  if (Array.isArray(lines)) {
    lines.forEach(l => {
      const p1 = toPt(l.x1, l.y1);
      const p2 = toPt(l.x2, l.y2);
      annotHistory.push({
        ai: true,
        type: 'line',
        x1: p1.x,
        y1: p1.y,
        x2: p2.x,
        y2: p2.y,
        color: l.kind === 'ski_tilt' ? '#C97A10' : '#2563A6'
      });
    });
  }

  if (plumb && Number.isFinite(Number(plumb.x))) {
    const ptTop = toPt(plumb.x, plumb.y_top);
    const ptBot = toPt(plumb.x, plumb.y_bottom);
    annotHistory.push({
      ai: true,
      type: 'plumb',
      x1: ptTop.x,
      y1: ptTop.y,
      x2: ptTop.x,
      y2: ptBot.y,
      color: plumb.status === 'ideal' ? '#158056' : '#DF4A26'
    });
  }

  if (Array.isArray(arrows)) {
    arrows.forEach(a => {
      const p1 = toPt(a.x1, a.y1);
      const p2 = toPt(a.x2, a.y2);
      annotHistory.push({
        ai: true,
        type: 'arrow',
        x1: p1.x,
        y1: p1.y,
        x2: p2.x,
        y2: p2.y,
        color: a.color_role === 'ideal' ? '#158056' : '#DF4A26'
      });
    });
  }

  if (Array.isArray(stamps)) {
    const roleColor = {
      warn: '#DF4A26',
      ideal: '#158056',
      info: '#2563A6'
    };
    stamps.forEach(s => {
      const p = toPt(s.x, s.y);
      annotHistory.push({
        ai: true,
        type: 'stamp',
        x1: p.x,
        y1: p.y,
        color: roleColor[s.color_role] || '#2563A6',
        label: t(s.label_ja, s.label_en),
        labelJa: s.label_ja,
        labelEn: s.label_en
      });
    });
  }

  redrawAnnot();
}

function renderAiDiagnosis() {
  const card = document.getElementById('aiResultCard');
  if (!card) return;
  if (!lastAiDiagnosis) {
    card.hidden = true;
    card.innerHTML = '';
    return;
  }

  const d = lastAiDiagnosis;
  const lang = state.lang === 'en' ? 'en' : 'ja';
  const pick = (base) => (lang === 'en' ? d[`${base}_en`] : d[`${base}_ja`]) || d[`${base}_ja`] || d[`${base}_en`] || '';

  const stanceMeta = {
    ideal: { ja: '✓ 理想のニュートラル', en: '✓ Ideal Neutral', cls: 'is-ideal' },
    backseat: { ja: '⚠ 後傾', en: '⚠ Backseat Stance', cls: 'is-warn' },
    inside_lean: { ja: '⚠ 内倒', en: '⚠ Inside Lean', cls: 'is-warn' },
    flat_skis: { ja: '△ フラット過多（エッジ不足）', en: '△ Flat Skis (Low Edge)', cls: 'is-mid' },
    unknown: { ja: '？ スキーヤー未検出', en: '？ No Skier Detected', cls: 'is-mid' }
  };
  const meta = stanceMeta[d.stance_type] || stanceMeta.unknown;
  const modelBadge = lastAiModel ? `<span class="ai-model-tag">${escapeHtml(lastAiModel)}</span>` : '';

  if (!d.is_skier_detected) {
    card.hidden = false;
    card.innerHTML = `
      <div class="ai-card-head">
        <span class="ai-stance-badge ${meta.cls}">${escapeHtml(t(meta.ja, meta.en))}</span>
        ${modelBadge}
      </div>
      <p class="ai-summary">${escapeHtml(pick('summary') || t('人物がはっきり写ったスキー写真をお試しください。', 'Please try a clear photo showing a skier.'))}</p>
    `;
    return;
  }

  card.hidden = false;
  card.innerHTML = `
    <div class="ai-card-head">
      <span class="ai-stance-badge ${meta.cls}">${escapeHtml(t(meta.ja, meta.en))}</span>
      <span class="ai-score-chip">${escapeHtml(t('重心スコア', 'Balance Score'))}: ${escapeHtml(d.score)} / 100</span>
      ${modelBadge}
    </div>
    <p class="ai-summary">${escapeHtml(pick('summary'))}</p>
    <div class="ai-pillars">
      <div class="ai-pillar">
        <h4>${escapeHtml(t('① 足裏の接地圧', '① Foot Sole Pressure'))}</h4>
        <p>${escapeHtml(pick('foot_sole'))}</p>
      </div>
      <div class="ai-pillar">
        <h4>${escapeHtml(t('② 腰の位置（重心）', '② Hip Position (Balance)'))}</h4>
        <p>${escapeHtml(pick('hip_stack'))}</p>
      </div>
      <div class="ai-pillar">
        <h4>${escapeHtml(t('③ 両手の前方フレーム', '③ Forward Arm Frame'))}</h4>
        <p>${escapeHtml(pick('arm_frame'))}</p>
      </div>
    </div>
    <div class="ai-coaching">
      <div class="ai-coach-row working">
        <strong>${escapeHtml(t('✓ できている点', '✓ What is working'))}</strong>
        <span>${escapeHtml(pick('what_is_working'))}</span>
      </div>
      <div class="ai-coach-row cause">
        <strong>${escapeHtml(t('⚠ 最大の原因', '⚠ Primary root cause'))}</strong>
        <span>${escapeHtml(pick('primary_root_cause'))}</span>
      </div>
      <div class="ai-coach-row cue">
        <strong>${escapeHtml(t('🎯 次の1本で意識する1点', '🎯 One immediate cue for your next run'))}</strong>
        <span>${escapeHtml(pick('one_immediate_cue'))}</span>
      </div>
    </div>
  `;
}

async function analyzePhotoWithGemini() {
  if (isAnalyzingAi) return;
  if (!bgImage) {
    setAiStatus('error', t('先に写真をアップロードするか「サンプル図を表示」を押してください。', 'Please upload a photo or click "Load Sample Skier" first.'));
    return;
  }

  const btn = document.getElementById('geminiAnalyzeBtn');
  isAnalyzingAi = true;
  if (btn) btn.disabled = true;
  setAiStatus('loading', t('Gemini が3点重心ルールでフォームを解析中…（数秒かかります）', 'Analyzing stance with Gemini 3-Point Balance coach… (a few seconds)'), true);

  try {
    const dataUrl = exportBgImageForAi(bgImage);
    const commaIdx = dataUrl.indexOf(',');
    const imageBase64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;

    const resp = await fetch(ANALYZE_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        imageBase64,
        mimeType: 'image/jpeg',
        lang: state.lang
      })
    });

    let payload = {};
    try {
      payload = await resp.json();
    } catch {
      payload = {};
    }

    if (!resp.ok || !payload.ok || !payload.diagnosis) {
      const msg = state.lang === 'en'
        ? (payload.error_en || `Analysis failed (HTTP ${resp.status}). Please try again.`)
        : (payload.error_ja || `解析に失敗しました（HTTP ${resp.status}）。少し待ってお試しください。`);
      setAiStatus('error', msg);
      return;
    }

    lastAiDiagnosis = payload.diagnosis;
    lastAiModel = payload.model || '';
    applyAiAnnotations(lastAiDiagnosis);
    renderAiDiagnosis();

    if (lastAiDiagnosis.is_skier_detected) {
      setAiStatus('ok', t('✓ 自動判定と図解の書き込みが完了しました。手描きでの追記や「PNG保存」も可能です。', '✓ Auto-diagnosis and annotations applied! Feel free to add manual marks or save as PNG.'));
    } else {
      setAiStatus('error', t('スキーヤーが検出されませんでした。全身と板が見える写真でお試しください。', 'No skier detected. Try a photo showing the skier and skis clearly.'));
    }
  } catch {
    setAiStatus('error', t('通信エラーが発生しました。接続をご確認のうえ再度お試しください。', 'Network error while reaching the AI coach. Please check your connection and retry.'));
  } finally {
    isAnalyzingAi = false;
    if (btn) btn.disabled = false;
  }
}

function loadProceduralFallbackSkier() {
  const tmp = document.createElement('canvas');
  tmp.width = 840;
  tmp.height = 500;
  const g = tmp.getContext('2d');
  // Soft alpine sky & slope
  g.fillStyle = '#EEF4FA';
  g.fillRect(0, 0, 840, 500);
  g.fillStyle = '#FFFFFF';
  g.beginPath();
  g.moveTo(0, 340);
  g.lineTo(840, 440);
  g.lineTo(840, 500);
  g.lineTo(0, 500);
  g.closePath();
  g.fill();
  g.strokeStyle = '#CBD5E1';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(0, 340);
  g.lineTo(840, 440);
  g.stroke();
  // Slightly backseat skier illustration
  g.lineCap = 'round';
  g.lineJoin = 'round';
  // Skis
  g.strokeStyle = '#142436';
  g.lineWidth = 10;
  g.beginPath(); g.moveTo(270, 364); g.lineTo(560, 396); g.stroke();
  // Boots
  g.fillStyle = '#2563A6';
  g.fillRect(390, 336, 56, 36);
  // Shins & thighs (slightly backseat)
  g.strokeStyle = '#1E293B';
  g.lineWidth = 24;
  g.beginPath(); g.moveTo(410, 342); g.lineTo(414, 260); g.lineTo(328, 224); g.stroke();
  // Jacket torso
  g.strokeStyle = '#2563A6';
  g.lineWidth = 38;
  g.beginPath(); g.moveTo(328, 224); g.lineTo(318, 128); g.stroke();
  // Arms slightly low
  g.strokeStyle = '#1E4E84';
  g.lineWidth = 16;
  g.beginPath(); g.moveTo(326, 148); g.lineTo(368, 204); g.lineTo(398, 232); g.stroke();
  // Pole
  g.strokeStyle = '#475569';
  g.lineWidth = 4;
  g.beginPath(); g.moveTo(398, 232); g.lineTo(256, 342); g.stroke();
  // Head & goggles
  g.fillStyle = '#142436';
  g.beginPath(); g.arc(320, 92, 24, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#BAE6FD';
  g.fillRect(326, 82, 20, 11);

  const img = new Image();
  img.onload = () => {
    bgImage = img;
    redrawAnnot();
  };
  img.src = tmp.toDataURL('image/png');
}

function getCanvasPt(e) {
  const rect = canvas.getBoundingClientRect();
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const clientY = e.touches ? e.touches[0].clientY : e.clientY;
  return {
    x: (clientX - rect.left) * (canvas.width / rect.width),
    y: (clientY - rect.top) * (canvas.height / rect.height)
  };
}

function startDraw(e) {
  e.preventDefault();
  const pt = getCanvasPt(e);
  if (state.annotTool.startsWith('stamp:')) {
    const label = state.annotTool.split(':')[1];
    const STAMP_LABELS = {
      Balance: { ja: '重心', en: 'Balance' },
      OK: { ja: '✓ OK', en: '✓ OK' },
      Backseat: { ja: '⚠ 後傾', en: '⚠ Backseat' },
      'Hands Fwd': { ja: '→ 手を前へ', en: '→ Hands Fwd' },
      Edge: { ja: '◢ エッジ角', en: '◢ Edge' }
    };
    const stamp = { type: 'stamp', x1: pt.x, y1: pt.y, color: state.annotColor, label };
    const mapped = STAMP_LABELS[label];
    if (mapped) {
      stamp.labelJa = mapped.ja;
      stamp.labelEn = mapped.en;
    }
    annotHistory.push(stamp);
    redrawAnnot();
    return;
  }
  isDrawing = true;
  startPt = pt;
  currentPt = pt;
}

function moveDraw(e) {
  if (!isDrawing) return;
  e.preventDefault();
  currentPt = getCanvasPt(e);
  redrawAnnot({
    type: state.annotTool,
    x1: startPt.x,
    y1: startPt.y,
    x2: currentPt.x,
    y2: currentPt.y,
    color: state.annotColor
  });
}

function endDraw() {
  if (!isDrawing) return;
  isDrawing = false;
  if (currentPt) {
    annotHistory.push({
      type: state.annotTool,
      x1: startPt.x,
      y1: startPt.y,
      x2: currentPt.x,
      y2: currentPt.y,
      color: state.annotColor
    });
  }
  redrawAnnot();
}

canvas.addEventListener('mousedown', startDraw);
canvas.addEventListener('mousemove', moveDraw);
window.addEventListener('mouseup', endDraw);
canvas.addEventListener('touchstart', startDraw, { passive: false });
canvas.addEventListener('touchmove', moveDraw, { passive: false });
window.addEventListener('touchend', endDraw);

let videoObjectUrl = null;

function closeVideoScrubber() {
  const box = document.getElementById('videoScrubberBox');
  const vid = document.getElementById('scrubVideo');
  if (vid) {
    vid.pause();
    vid.removeAttribute('src');
    vid.load();
  }
  if (videoObjectUrl) {
    URL.revokeObjectURL(videoObjectUrl);
    videoObjectUrl = null;
  }
  if (box) box.hidden = true;
}

function onVideoScrub() {
  const vid = document.getElementById('scrubVideo');
  const range = document.getElementById('videoScrubRange');
  const val = document.getElementById('videoTimeVal');
  if (!vid || !range) return;
  const sec = Number(range.value) || 0;
  try { vid.currentTime = sec; } catch {}
  if (val) val.textContent = `${sec.toFixed(2)}s`;
}

function stepVideoFrame(delta) {
  const vid = document.getElementById('scrubVideo');
  const range = document.getElementById('videoScrubRange');
  if (!vid || !range) return;
  const max = Number(range.max) || vid.duration || 0;
  const next = clampNum((vid.currentTime || 0) + delta, 0, max);
  range.value = next;
  onVideoScrub();
}

function captureVideoFrame() {
  const vid = document.getElementById('scrubVideo');
  if (!vid || !vid.videoWidth || !vid.videoHeight) return;
  const tmp = document.createElement('canvas');
  tmp.width = vid.videoWidth;
  tmp.height = vid.videoHeight;
  tmp.getContext('2d').drawImage(vid, 0, 0, tmp.width, tmp.height);
  const dataUrl = tmp.toDataURL('image/jpeg', 0.92);
  const img = new Image();
  img.onload = () => {
    bgImage = img;
    annotHistory.length = 0;
    resetAiPanel();
    redrawAnnot();
    closeVideoScrubber();
  };
  img.src = dataUrl;
}

document.getElementById('photoInput').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  if (file.type && file.type.startsWith('video/')) {
    closeVideoScrubber();
    videoObjectUrl = URL.createObjectURL(file);
    const box = document.getElementById('videoScrubberBox');
    const vid = document.getElementById('scrubVideo');
    const range = document.getElementById('videoScrubRange');
    const val = document.getElementById('videoTimeVal');
    if (box) box.hidden = false;
    if (vid) {
      vid.src = videoObjectUrl;
      vid.onloadedmetadata = () => {
        const dur = isFinite(vid.duration) && vid.duration > 0 ? vid.duration : 10;
        if (range) {
          range.max = dur.toFixed(2);
          range.value = Math.min(0.5, dur * 0.2).toFixed(2);
        }
        onVideoScrub();
      };
      if (val) val.textContent = '0.00s';
    }
    e.target.value = '';
    return;
  }
  closeVideoScrubber();
  const reader = new FileReader();
  reader.onload = ev => {
    const img = new Image();
    img.onload = () => {
      bgImage = img;
      annotHistory.length = 0;
      resetAiPanel();
      redrawAnnot();
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
  e.target.value = '';
});

/* ================= BEFORE / AFTER SNAPSHOT COMPARE ================= */
const HISTORY_STORAGE_KEY = 'ski101_history_v1';

function loadCompareHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function saveCompareHistory(list) {
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}

function saveAnnotToHistory() {
  redrawAnnot();
  // Compress to lightweight JPEG thumbnail for localStorage safety
  const thumb = document.createElement('canvas');
  thumb.width = 480;
  thumb.height = Math.round(480 * (canvas.height / canvas.width));
  thumb.getContext('2d').drawImage(canvas, 0, 0, thumb.width, thumb.height);
  const dataUrl = thumb.toDataURL('image/jpeg', 0.78);

  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const periodJa = now.getHours() < 12 ? '午前' : '午後';
  const periodEn = now.getHours() < 12 ? 'Morning' : 'Afternoon';
  const summaryJa = (lastAiDiagnosis && lastAiDiagnosis.rootCause)
    ? lastAiDiagnosis.rootCause
    : (annotHistory.length ? `書き込み ${annotHistory.length}件` : 'フォームスナップショット');
  const summaryEn = (lastAiDiagnosis && lastAiDiagnosis.rootCause)
    ? lastAiDiagnosis.rootCause
    : (annotHistory.length ? `${annotHistory.length} annotations` : 'Form snapshot');

  const list = loadCompareHistory();
  list.unshift({
    id: String(Date.now()),
    time: `${hh}:${mm}`,
    periodJa,
    periodEn,
    summaryJa,
    summaryEn,
    img: dataUrl
  });
  while (list.length > 4) list.pop();
  saveCompareHistory(list);
  renderCompareHistory();

  const btn = document.getElementById('saveCompareBtn');
  if (btn) {
    const prev = btn.textContent;
    btn.textContent = t('✓ 比較欄に保存しました', '✓ Saved to Compare');
    setTimeout(() => { btn.textContent = prev; }, 1600);
  }
}

function deleteCompareItem(id) {
  const list = loadCompareHistory().filter(item => item.id !== id);
  saveCompareHistory(list);
  renderCompareHistory();
}

function clearCompareHistory() {
  saveCompareHistory([]);
  renderCompareHistory();
}

function renderCompareHistory() {
  const grid = document.getElementById('compareGrid');
  if (!grid) return;
  const list = loadCompareHistory();
  if (!list.length) {
    grid.innerHTML = `<div class="info-box" style="grid-column:1 / -1;"><p>${t('まだ保存されたスナップショットはありません。午前と午後にフォーム写真を読み込み、「💾 比較用に保存」を押すとここに最大4枚まで並べて変化を確認できます。', 'No snapshots saved yet. Load a morning and afternoon photo and click "Save to Compare" to view up to 4 snapshots side-by-side.')}</p></div>`;
    return;
  }
  grid.innerHTML = list.map((item, idx) => {
    const label = `${t(item.periodJa, item.periodEn)} ${escapeHtml(item.time)}`;
    const sum = escapeHtml(t(item.summaryJa, item.summaryEn));
    return `<div class="compare-card">
      <img src="${item.img}" alt="Saved ski form snapshot ${idx + 1}" />
      <div class="compare-card-body">
        <div class="compare-card-head">
          <span>#${list.length - idx} · ${label}</span>
          <button type="button" class="pill-btn" style="padding:2px 8px;font-size:11px;" onclick="deleteCompareItem('${escapeHtml(item.id)}')">✕</button>
        </div>
        <div>${sum}</div>
      </div>
    </div>`;
  }).join('');
}

/* ================= ANIMATION LOOP ================= */
let lastTs = 0;
let rafId = 0;
function tick(ts) {
  rafId = 0;
  if (document.hidden) return;
  const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016);
  lastTs = ts;
  renderSnow(dt, ts / 1000);
  const ch = state.activeChapter;
  if (ch === 'ch00') {
    if (isCanvasVisible('comCanvas') || isCanvasVisible('comPovCanvas')) renderCom(dt);
  } else if (ch === 'ch01') {
    if (isCanvasVisible('glideCanvas') || isCanvasVisible('glidePovCanvas')) renderGlideCanvas(dt);
  } else if (ch === 'ch01b') {
    if (isCanvasVisible('wedgeCanvas') || isCanvasVisible('wedgePovCanvas')) renderWedge(dt);
  } else if (ch === 'ch02') {
    if (isCanvasVisible('carvePovCanvas')) renderCarve(dt);
  } else if (ch === 'ch02b') {
    if (isCanvasVisible('carveSkidCanvas') || isCanvasVisible('carveSkidPovCanvas')) renderCarveSkid(dt);
    if (isCanvasVisible('skidPivotCanvas') || isCanvasVisible('skidPivotPovCanvas')) renderSkidPivot(dt);
  } else if (ch === 'ch03') {
    if (isCanvasVisible('turnCanvas') || isCanvasVisible('turnPovCanvas')) renderTurnCompare(dt);
  } else if (ch === 'ch04') {
    if (isCanvasVisible('poleCanvas') || isCanvasVisible('polePovCanvas')) renderPole(dt);
    if (isCanvasVisible('vskateCanvas') || isCanvasVisible('vskateRearCanvas')) renderVskate(dt);
  } else if (ch === 'ch04b') {
    if (isCanvasVisible('simCanvas') && typeof renderPovSim === 'function') renderPovSim(dt);
  } else if (ch === 'ch05b') {
    if ((isCanvasVisible('poleGuideCanvas') || isCanvasVisible('poleGuidePovCanvas')) && typeof renderPoleGuide === 'function') renderPoleGuide(dt);
  } else if (ch === 'ch05c') {
    if ((isCanvasVisible('skiCarryCanvas') || isCanvasVisible('skiCarryDetailCanvas')) && typeof renderSkiCarry === 'function') renderSkiCarry(dt);
  } else if (ch === 'ch06b') {
    if ((isCanvasVisible('liftCanvas') || isCanvasVisible('liftPovCanvas')) && typeof renderLiftGuide === 'function') renderLiftGuide(dt);
  } else if (ch === 'ch06c') {
    if ((isCanvasVisible('fallCanvas') || isCanvasVisible('fallPovCanvas')) && typeof renderFallGuide === 'function') renderFallGuide(dt);
  } else if (ch === 'ch06') {
    if (state.fatiguePlaying) {
      const el = document.getElementById('timeRange');
      let v = Number(el.value) + dt * 55;
      if (v > 480) v = 0;
      el.value = Math.round(v / 15) * 15;
      updateFatigue();
    }
  } else if (ch === 'ch07') {
    if (isCanvasVisible('domsCanvas')) renderDoms(dt);
  } else if (ch === 'ch07b') {
    if (isCanvasVisible('footPainCanvas')) renderFootPain(dt);
  } else if (ch === 'ch07c') {
    if (isCanvasVisible('stretchCanvas') && typeof renderStretchCanvas === 'function') renderStretchCanvas(dt);
  } else if (ch === 'ch08') {
    if (isCanvasVisible('hakubaCanvas')) renderHakuba(dt);
  }
  // Keep stretch timer counting even if user glances at another chapter
  if (ch !== 'ch07c' && state.stretchTimerRunning && typeof renderStretchCanvas === 'function') {
    renderStretchCanvas(dt);
  }
  if (!document.hidden) {
    rafId = requestAnimationFrame(tick);
  }
}

function startTickLoop() {
  if (document.hidden || rafId) return;
  lastTs = 0;
  rafId = requestAnimationFrame(tick);
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  } else {
    startTickLoop();
  }
});

/* ================= AI SKILL SETUP GUIDE ================= */
const SKILL_MD = "---\nname: adult-ski-coach\ndescription: Logical, science-first ski coach for adult beginners (Japanese and English). Use when the user uploads ski photos or videos for form feedback, asks how to improve stance, turning, braking, flat-terrain gliding, or pole technique, or asks about adult beginner ski gear, rentals, injury/muscle soreness prevention, alcohol safety, or beginner slope strategy.\n---\n\n# Adult Ski Coach\n\nProvide clear, logical, science-based ski coaching tailored to adult beginners, avoiding vague advice like \"bend your knees more\" or \"don't be scared.\" Match the user's language (Japanese or English) and keep explanations concrete, actionable, and grounded in biomechanics.\n\n## When to Use\n\n- The user uploads a photo or video of skiing and asks for form feedback, stance diagnosis, or annotation cues.\n- The user asks why skis glide, carve, brake, or fail to turn.\n- The user asks for tips on flat terrain, cat-tracks, V-skating, or pole planting angles.\n- The user asks about adult beginner injury prevention, next-day muscle soreness, foot sole/arch pain, alcohol and skiing, or gear/rental selection.\n\n## Steps\n\n### 1. Diagnose Photos or Videos Using the 3-Point Center of Gravity Anchor\n\nWhen the user shares a ski photo or video, evaluate posture in this exact order before suggesting drills:\n\n1. **Foot Sole Pressure:** Estimate whether weight sits centered over midfoot/arch (ideal) or collapsed onto heels (backseat) or inside edge alone.\n2. **Hip Position (Balance Stack):** On flat/steady side views, check whether hips sit stacked over the boots; on accelerating side views, reference **perpendicular to the slope** (not strict gravity vertical). In turns, balanced leaning inward opposes centrifugal force and is normal—**inside lean** occurs only when hip angulation collapses and shifts weight off the outside ski's inside edge.\n3. **Forward Arm Frame:** Check whether both hands stay visible in front of the torso to stabilize balance, or drop low/behind the hips.\n\nGive feedback in 3 concise parts:\n\n- **What is working:** 1 specific positive cue observed in the photo.\n- **Primary root cause:** Name the single biggest mechanical leak (usually backseat shifting pressure onto tails and unloading ski tips, flat skis without edge angle, or collapsed hip angulation washing out the outside ski's inside edge).\n- **One immediate cue for the next run:** Give a single physical action they can feel immediately (for example, \"lightly press shins against boot tongues\" or \"keep both hands in view like holding a tray\").\n\n### 2. Explain Technique Through Science, Not Guesswork\n\n- **Gliding:** Downhill gravity component (`mg sin θ`) drives speed over a microscopic melt-water film while the slope-normal component (`mg cos θ`) presses the skis into the snow. Combining skidding with edge angle (`α`) creates snow-shear braking resistance; straight-line deceleration without braking comes mainly from aerodynamic drag.\n- **Wedge (Snowplow) Braking:** Opening tails to total wedge angle `2φ` (each ski angled `φ` from the fall line) while keeping tips a fist-width apart and rolling knees slightly inward turns bilateral snow reaction into an uphill braking force scaling with `sin φ`.\n- **Carving & Turning:** Wedge turns begin primarily from asymmetric left/right snow reaction force. With speed and edge angle (`α`), modern skis' hourglass sidecut (base radius `R_sc`) flexes into a natural carved arc approximated by `R ≈ R_sc cos α` (further modulated by edge engagement and loading 70-80% onto the outside ski).\n- **Carving vs. Skidding:** Carving aligns the ski axis with the travel vector (drift angle ~0 degrees), cutting twin rail tracks while preserving speed. Skidding angles the ski across the travel vector (drift angle > 0 degrees), creating a wide brushed track and snow-shear braking force (shallow edge angle for gentle skidding; steeper edge when braking harder). When skidding, pivot the skis around the **underfoot center (boot center / ball of foot)** by rotating the femurs in the hip sockets while keeping the torso facing downhill (upper-lower separation)—tips swing inward and tails sweep outward together. Avoid excessive forward toe pressure or forcing the tails sideways while the tips stay dug in (tip-pinned tail-whipping) or twisting the shoulders. Treat carving and skidding as a spectrum, not good vs. bad—adult beginners should master controlled skidding first for speed safety, then gradually raise edge angle on wide gentle groomers to feel carving.\n- **Flat Terrain & Pole Propulsion:** On flats, use a dynamic pole stroke—planting near `65-75°` and driving backward to `30-45°` from the snow—to maximize horizontal thrust (`F cos θ`) with core weight (angles below `~28°` risk slipping on hardpack). At higher speeds on slopes, plant poles upright (`65-75°`) purely for turn rhythm without snagging.\n\n### 3. Protect Adult Beginners From Fatigue, Soreness, and Collisions\n\n- **Muscle Soreness:** Explain that backseat tension creates sustained isometric quad contraction (a larger knee moment arm restricts blood flow, causing rapid burning fatigue), while eccentric braking through turns and bumps drives next-day soreness (DOMS). Recommend balanced alignment sharing load across boot tongues, glutes, and hamstrings (minimizing knee joint moment), 5-minute dynamic warm-ups before run 1, regular hydration/electrolytes, and post-ski static stretching (20-30s for quads, glutes, calves), warm bathing, protein, and sleep.\n- **Foot Sole & Arch Pain:** Explain that aching or cramping in the sole/arch rarely comes from weak feet—it is usually caused by (1) toe-clawing from oversized boots or backseat tension, (2) over-tightened lower instep buckles or double socks choking circulation, or (3) arch collapse on a thin flat rental insole. Recommend true-to-size bare-foot Mondopoint boots (often 0.5-1.0 cm smaller than sneakers; swap immediately at slopeside rental if the heel lifts), split-tightening buckles (1st toe buckle very light, 2nd instep buckle light-to-medium to seat the heel without pinching the arch, upper 2 snug), a single dedicated ski sock with no tights tucked inside, arch-support insoles (and a wider shell if side edges pinch), opening lower buckles with 10 toe spreads on lifts/breaks, regular hydration, warm bathing plus gentle ball rolling and 20-30s calf/sole stretches. If sharp pain, swelling, or numbness persists, advise stopping to swap boots or consulting a bootfitter or healthcare specialist.\n- **Injury & Alcohol Safety:** Highlight afternoon fatigue (around 14:00) as peak injury risk, warn that backseat bracing risks tail-edge snags twisting the knee (ACL injury where bindings release less reliably), advise uphill hip-first safe falls (no outstretched hands) and standing up by aligning skis across the slope with both poles bundled vertically on the uphill side right beside hip/knee/boots, downhill skier right-of-way, stopping only at visible trail edges, and saving alcohol strictly for apres-ski (avoiding reaction delay, vasodilation heat loss, and dehydration).\n- **Gear & Rentals:** Recommend beginner skis 10-15 cm shorter than height (considering body weight as well), true-to-size bare-foot Mondopoint boots (never oversized), binding DIN settings matched to weight, height, skier type, **age, and boot sole length**, poles at 90-degree elbow height, passing hands up through pole straps (and removing them on chairlifts), and prioritizing slopeside rental shops that allow instant boot swaps. For carrying skis, advise wearing gloves (sharp steel edges), locking skis base-to-base with brakes interlocked, using shoulder carry (tips forward, front toe-piece hooked just behind the shoulder, watching the 1 m+ rear swing radius) on open walks, switching to vertical carry hugged close to the chest in crowds/queues/stairs, and laying skis flat bases-down across snow or parking them in ski racks (never stabbing upright into snow). For pole-free practice, encourage swinging both arms generously and punching the outside hand forward into each turn to rotate the body smoothly.\n\n## Gotchas\n\n- Avoid overloading beginners with 5 simultaneous form corrections; prioritize the single root cause that fixes downstream issues (almost always Center of Gravity first).\n- When coaching in Japanese, use natural everyday Japanese terms—「重心」「重心線」「後傾」「内倒」「くびれ」「筋肉痛」「連絡コース」「斜面の下方向」「ブレーキ負荷」「改善ポイント」—and avoid unfamiliar English jargon/abbreviations (\"CoM\", \"DOMS\", \"Backseat\", \"Sidecut\", \"Cat-track\", \"Balance Line\") or obscure katakana (\"エキセントリック\", \"アノテーション\", \"改善キュー\").\n- Do not rely on platform-specific tools or external APIs; keep all explanations self-contained and portable across Gemini, Claude, and ChatGPT.\n- Avoid giving personal medical treatment or medication advice; frame soreness and injury guidance strictly as general sports preparation and safety habits.\n";
let copyResetTimer = null;

function setSkillPlatform(platform) {
  state.skillPlatform = platform;
  document.querySelectorAll('#skillPlatformGroup .pill-btn').forEach(btn => {
    const active = btn.getAttribute('data-platform') === platform;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  });
  renderSkillGuide();
}

function renderSkillGuide() {
  const el = document.getElementById('skillGuideSteps');
  if (!el) return;
  const p = state.skillPlatform;
  if (p === 'gemini') {
    el.innerHTML = t(
      `<strong style="color:var(--ink);">Gemini Apps（Web / モバイル）</strong>
      <ol class="clean-list" style="margin:6px 0 10px;">
        <li><strong>Skills（スキル）</strong> ページを開き、新規スキルを作成します。</li>
        <li>名前に <code>adult-ski-coach</code>、<strong>Instructions（指示）</strong> にコピーした <code>SKILL.md</code> を貼り付けて保存します。</li>
        <li>関連質問で自動適用されます。明示的に呼ぶ場合はチャット欄で <code>@adult-ski-coach</code> と入力します。</li>
      </ol>
      <strong style="color:var(--ink);">Gemini Enterprise (Web)</strong>
      <p style="margin:4px 0 0;">左メニュー <strong>Skills → ＋ → Upload skill</strong> から <code>SKILL.md</code>（または ZIP）をアップロードして <strong>Import</strong> します。</p>`,
      `<strong style="color:var(--ink);">Gemini Apps (Web / Mobile)</strong>
      <ol class="clean-list" style="margin:6px 0 10px;">
        <li>Open the <strong>Skills</strong> page and create a new skill.</li>
        <li>Set Name to <code>adult-ski-coach</code>, paste <code>SKILL.md</code> into <strong>Instructions</strong>, and save.</li>
        <li>Gemini applies it automatically when relevant, or invoke explicitly with <code>@adult-ski-coach</code>.</li>
      </ol>
      <strong style="color:var(--ink);">Gemini Enterprise (Web)</strong>
      <p style="margin:4px 0 0;">Go to <strong>Skills → + → Upload skill</strong>, drop <code>SKILL.md</code> (or a ZIP), and click <strong>Import</strong>.</p>`
    );
  } else if (p === 'claude') {
    el.innerHTML = t(
      `<strong style="color:var(--ink);">Claude.ai（Custom Skills / Plugins）</strong>
      <ol class="clean-list" style="margin:6px 0 10px;">
        <li><code>adult-ski-coach/SKILL.md</code> 構造のまま ZIP 化します（フォルダ名と <code>name:</code> を一致させること）。<br><code style="display:inline-block;margin-top:4px;font-size:12px;">cd skills &amp;&amp; zip -r adult-ski-coach.zip adult-ski-coach/SKILL.md</code></li>
        <li><strong>Plugins</strong>（<code>claude.ai/plugins</code>）→ <strong>Add → Upload plugin</strong> から ZIP をアップロードします（<strong>Customize → Skills → ＋ Create skill → Upload a skill</strong> の環境もあります）。</li>
      </ol>
      <strong style="color:var(--ink);">Claude Projects / Claude Code</strong>
      <p style="margin:4px 0 0;">Projects の <strong>Project Instructions</strong> へ貼り付け、または Claude Code で <code>.claude/skills/adult-ski-coach/SKILL.md</code>（グローバルは <code>~/.claude/skills/...</code>）へ配置し <code>/adult-ski-coach</code> で呼び出します。</p>`,
      `<strong style="color:var(--ink);">Claude.ai (Custom Skills / Plugins)</strong>
      <ol class="clean-list" style="margin:6px 0 10px;">
        <li>Zip the <code>adult-ski-coach/</code> folder (folder name must match <code>name: adult-ski-coach</code>).<br><code style="display:inline-block;margin-top:4px;font-size:12px;">cd skills &amp;&amp; zip -r adult-ski-coach.zip adult-ski-coach/SKILL.md</code></li>
        <li>Open <strong>Plugins</strong> (<code>claude.ai/plugins</code>) → <strong>Add → Upload plugin</strong> (or <strong>Customize → Skills → + Create skill → Upload a skill</strong>).</li>
      </ol>
      <strong style="color:var(--ink);">Claude Projects / Claude Code</strong>
      <p style="margin:4px 0 0;">Paste into <strong>Project Instructions</strong>, or save to <code>.claude/skills/adult-ski-coach/SKILL.md</code> (global: <code>~/.claude/skills/...</code>) and invoke with <code>/adult-ski-coach</code>.</p>`
    );
  } else if (p === 'chatgpt') {
    el.innerHTML = t(
      `<strong style="color:var(--ink);">ChatGPT Projects（推奨）</strong>
      <ol class="clean-list" style="margin:6px 0 10px;">
        <li>新規 Project（例：<code>Ski 101 Coach</code>）を作成します。</li>
        <li><strong>Project Instructions</strong> にコピーした <code>SKILL.md</code> を貼り付けて保存します（ファイル添付でも可）。</li>
      </ol>
      <strong style="color:var(--ink);">Custom Instructions / Custom GPTs</strong>
      <p style="margin:4px 0 0;">アカウント全体へ適用する場合は <strong>Settings → Personalization → Custom instructions</strong>。Custom GPTs が利用可能な環境では <strong>Explore GPTs → ＋ Create → Configure → Instructions</strong> へ貼り付けます（新規作成は Projects 推奨）。</p>`,
      `<strong style="color:var(--ink);">ChatGPT Projects (Recommended)</strong>
      <ol class="clean-list" style="margin:6px 0 10px;">
        <li>Create a new Project (e.g., <code>Ski 101 Coach</code>).</li>
        <li>Paste <code>SKILL.md</code> into <strong>Project Instructions</strong> (or upload as a project file).</li>
      </ol>
      <strong style="color:var(--ink);">Custom Instructions / Custom GPTs</strong>
      <p style="margin:4px 0 0;">For account-wide setup: <strong>Settings → Personalization → Custom instructions</strong>. Where Custom GPTs remain available: <strong>Explore GPTs → + Create → Configure → Instructions</strong> (Projects recommended long-term).</p>`
    );
  } else {
    el.innerHTML = t(
      `<strong style="color:var(--ink);">Google Antigravity</strong>
      <pre style="margin:6px 0 10px;padding:9px 11px;background:var(--surface-alt);border:1px solid var(--border);border-radius:6px;font-family:var(--font-mono);font-size:12px;overflow:auto;">mkdir -p ~/.gemini/config/skills/adult-ski-coach
cp skills/adult-ski-coach/SKILL.md ~/.gemini/config/skills/adult-ski-coach/SKILL.md</pre>
      <strong style="color:var(--ink);">Gemini CLI</strong>
      <pre style="margin:6px 0 0;padding:9px 11px;background:var(--surface-alt);border:1px solid var(--border);border-radius:6px;font-family:var(--font-mono);font-size:12px;overflow:auto;">mkdir -p .gemini/skills/adult-ski-coach
cp skills/adult-ski-coach/SKILL.md .gemini/skills/adult-ski-coach/SKILL.md</pre>
      <p style="margin:8px 0 0;">Antigravity のワークスペース限定にする場合は <code>.agents/skills/adult-ski-coach/SKILL.md</code> に配置します。</p>`,
      `<strong style="color:var(--ink);">Google Antigravity</strong>
      <pre style="margin:6px 0 10px;padding:9px 11px;background:var(--surface-alt);border:1px solid var(--border);border-radius:6px;font-family:var(--font-mono);font-size:12px;overflow:auto;">mkdir -p ~/.gemini/config/skills/adult-ski-coach
cp skills/adult-ski-coach/SKILL.md ~/.gemini/config/skills/adult-ski-coach/SKILL.md</pre>
      <strong style="color:var(--ink);">Gemini CLI</strong>
      <pre style="margin:6px 0 0;padding:9px 11px;background:var(--surface-alt);border:1px solid var(--border);border-radius:6px;font-family:var(--font-mono);font-size:12px;overflow:auto;">mkdir -p .gemini/skills/adult-ski-coach
cp skills/adult-ski-coach/SKILL.md .gemini/skills/adult-ski-coach/SKILL.md</pre>
      <p style="margin:8px 0 0;">For workspace-scoped Antigravity skills, place it at <code>.agents/skills/adult-ski-coach/SKILL.md</code>.</p>`
    );
  }
}

function copySkillMd() {
  const btn = document.getElementById('copySkillBtn');
  const showCopied = () => {
    if (!btn) return;
    btn.classList.remove('active-primary');
    btn.classList.add('active-ideal');
    btn.textContent = t('✓ コピーしました', '✓ Copied');
    if (copyResetTimer) clearTimeout(copyResetTimer);
    copyResetTimer = setTimeout(() => {
      btn.classList.remove('active-ideal');
      btn.classList.add('active-primary');
      btn.textContent = t('📋 SKILL.md をコピー', '📋 Copy SKILL.md');
    }, 2200);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(SKILL_MD).then(showCopied).catch(() => fallbackCopy(showCopied));
  } else {
    fallbackCopy(showCopied);
  }
}

function fallbackCopy(onDone) {
  const ta = document.createElement('textarea');
  ta.value = SKILL_MD;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); } catch (e) {}
  document.body.removeChild(ta);
  onDone();
}

function downloadSkillMd() {
  const blob = new Blob([SKILL_MD], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'SKILL.md';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ================= INIT ================= */
(function initApp() {
  let savedLang = null;
  let savedView = null;
  let savedLevel = null;
  try {
    savedLang = localStorage.getItem('ski101_lang');
    savedView = localStorage.getItem('ski101_view');
    savedLevel = localStorage.getItem('ski101_level');
  } catch {}
  if (savedView === 'both' || savedView === 'pov' || savedView === 'ext') {
    state.allPovMode = savedView;
  }
  let urlLevel = null;
  try {
    urlLevel = new URLSearchParams(window.location.search).get('level');
  } catch {}
  if (urlLevel && typeof LEVEL_CONFIGS !== 'undefined' && LEVEL_CONFIGS[urlLevel]) {
    state.level = urlLevel;
  } else if (savedLevel && typeof LEVEL_CONFIGS !== 'undefined' && LEVEL_CONFIGS[savedLevel]) {
    state.level = savedLevel;
  } else {
    state.level = 'nyumon';
  }
  if (typeof history !== 'undefined' && 'scrollRestoration' in history) {
    try { history.scrollRestoration = 'manual'; } catch {}
  }
  const hashId = (window.location.hash || '').replace('#', '');
  const defaultCh = (typeof getLevelConfig === 'function')
    ? getLevelConfig(state.level).tabs[0].chapters[0]
    : 'ch05';
  const initialChapter = (typeof CHAPTER_MAP !== 'undefined' && CHAPTER_MAP[hashId]) ? hashId : defaultCh;
  selectChapter(initialChapter, true, false);
  if (savedLang === 'en') {
    setLang('en');
  } else {
    updatePlayButtons();
  }
  const snowBtn = document.getElementById('snowToggleBtn');
  if (snowBtn) {
    snowBtn.classList.toggle('active', state.snowEnabled);
    snowBtn.setAttribute('aria-pressed', state.snowEnabled ? 'true' : 'false');
  }
  window.addEventListener('hashchange', () => {
    const target = (window.location.hash || '').replace('#', '');
    if (typeof CHAPTER_MAP !== 'undefined' && CHAPTER_MAP[target] && target !== state.activeChapter) {
      selectChapter(target, true, false);
    }
  });
  initSnow();
  if (typeof initStickyHeaderSync === 'function') initStickyHeaderSync();
  initCanvasObservers();
  startTickLoop();
  if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
})();

