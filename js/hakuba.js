/* ================= 08: HAKUBA47 ROUTE (LIVING ALPINE RELIEF MAP) ================= */
const HAKUBA_KUMA = { x: 90, y: 392, url: 'https://maps.app.goo.gl/FoLkZTRyeWKKe42T8' };
const HAKUBA_CAMS = [
  {
    id: '47-hub',
    type: 'youtube',
    videoId: 'nzJj0EZxMqg',
    dynamicProxyKey: 'Hakuba47',
    sourceUrl: 'https://www.hakuba47.co.jp/',
    sourceLabelJa: 'Hakuba47 公式サイト ↗',
    sourceLabelEn: 'Hakuba47 Official Site ↗',
    mapX: 362, mapY: 156,
    pillAlign: 'right', pillDx: -18, pillDy: 0,
    accent: '#DC2626', sky: false,
    mapLabelJa: 'LIVE · 47山上',
    mapLabelEn: 'LIVE · 47 Hub',
    chipLabelJa: 'Hakuba47 山上拠点',
    chipLabelEn: 'Hakuba47 Alpine Hub',
    elevJa: '約1,180m',
    elevEn: '~1,180m',
    titleJa: 'Hakuba47 山上拠点（ゴンドラ Line 8 山頂）',
    titleEn: 'Hakuba47 Alpine Hub (Gondola Line 8 Top)',
    metaJa: '標高 約1,180m · 山上拠点・ゲレンデ上部（公式 YouTube Live）',
    metaEn: 'Elev. ~1,180m · Alpine Hub & Upper Slope (Official YouTube Live)',
    badgeJa: 'LIVE 動画',
    badgeEn: 'LIVE VIDEO'
  },
  {
    id: '47-upper',
    type: 'image',
    imageUrl: 'https://skiday.app/b4OicWBFAfhUvy3TZowr/865036047360654/images/latest',
    sourceUrl: 'https://skiday.app/livecam/hakuba47',
    sourceLabelJa: 'SKIDAY ライブカメラ ↗',
    sourceLabelEn: 'SKIDAY Live Cam ↗',
    mapX: 502, mapY: 108,
    pillAlign: 'center', pillDx: 0, pillDy: -34,
    accent: '#DC2626', sky: false,
    mapLabelJa: 'LIVE · 47 Line E',
    mapLabelEn: 'LIVE · 47 Line E',
    chipLabelJa: 'Hakuba47 上部 Line E',
    chipLabelEn: 'Hakuba47 Upper Line E',
    elevJa: '約1,350m+',
    elevEn: '~1,350m+',
    titleJa: 'Hakuba47 上部ゲレンデ（Line E 付近）',
    titleEn: 'Hakuba47 Upper Slope (Line E Area)',
    metaJa: '標高 約1,350〜1,614m · 上部リフト付近の静止画（約1分ごと自動更新 · SKIDAY）',
    metaEn: 'Elev. ~1,350–1,614m · Upper Lift Snapshot (Auto-updates ~1 min · SKIDAY)',
    badgeJa: 'LIVE 静止画',
    badgeEn: 'LIVE PHOTO'
  },
  {
    id: 'goryu-alps',
    type: 'panomax',
    embedUrl: 'https://goryu.panomax.com/',
    sourceUrl: 'https://goryu.panomax.com/',
    sourceLabelJa: 'Panomax 360° で開く ↗',
    sourceLabelEn: 'Open Panomax 360° ↗',
    mapX: 692, mapY: 128,
    pillAlign: 'center', pillDx: 0, pillDy: 28,
    accent: '#0284C7', sky: true,
    mapLabelJa: '360° アルプス平',
    mapLabelEn: '360° Alps Daira',
    chipLabelJa: '五竜 アルプス平 360°',
    chipLabelEn: 'Goryu Alps Daira 360°',
    elevJa: '1,515m',
    elevEn: '1,515m',
    titleJa: '五竜・アルプス平 360° パノラマ（連絡エリア）',
    titleEn: 'Goryu Alps Daira 360° Panorama (Linked Area)',
    metaJa: '標高 1,515m · 360°回転＆日中タイムラプス再生対応（Panomax）',
    metaEn: 'Elev. 1,515m · Interactive 360° Pan & Daytime Timelapse (Panomax)',
    badgeJa: '360° パノラマ',
    badgeEn: '360° PANORAMA'
  },
  {
    id: 'goryu-toomi',
    type: 'youtube',
    videoId: 'Bvd_ywu_GXo',
    sourceUrl: 'https://www.hakubagoryu.jp/live-camera/',
    sourceLabelJa: 'エイブル白馬五竜 ライブカメラ ↗',
    sourceLabelEn: 'Able Hakuba Goryu Live Cams ↗',
    mapX: 716, mapY: 212,
    pillAlign: 'center', pillDx: 0, pillDy: 28,
    accent: '#DC2626', sky: false,
    mapLabelJa: 'LIVE · 五竜とおみ',
    mapLabelEn: 'LIVE · Goryu Toomi',
    chipLabelJa: '五竜 とおみ駅',
    chipLabelEn: 'Goryu Toomi Base',
    elevJa: '840m',
    elevEn: '840m',
    titleJa: '五竜・とおみ駅（山麓ベース側・連絡エリア）',
    titleEn: 'Goryu Toomi Gondola Base (Linked Area)',
    metaJa: '標高 840m · 五竜側ベース＆下部ゲレンデ（公式 YouTube Live）',
    metaEn: 'Elev. 840m · Goryu Base & Lower Slope Conditions (Official YouTube Live)',
    badgeJa: 'LIVE 動画',
    badgeEn: 'LIVE VIDEO'
  }
];
let lastKumaHotspotKey = '';
const lastCamHotspotKeys = {};
let hakubaUiPhase = 0;
let skidayRefreshTimer = null;
let skidayLastLoaded = '';
let skidayHasError = false;
let hakuba47ProxyChecked = false;
const hakubaSnow = Array.from({ length: 42 }, () => ({
  x: Math.random() * 960, y: Math.random() * 540,
  r: 1.3 + Math.random() * 2.5, vy: 18 + Math.random() * 26, ph: Math.random() * 6.28
}));
const hakubaTrail = [];

function getHakubaCamById(camId) {
  return HAKUBA_CAMS.find(c => c.id === camId) || null;
}

function getCamExternalUrl(cam) {
  if (cam.type === 'youtube') {
    return `https://www.youtube.com/watch?v=${cam.videoId}`;
  }
  return cam.sourceUrl;
}

function buildYouTubeEmbedUrl(videoId) {
  return `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&mute=1&playsinline=1&rel=0`;
}

async function resolveHakuba47LiveId(cam) {
  if (!cam || !cam.dynamicProxyKey || hakuba47ProxyChecked) return;
  hakuba47ProxyChecked = true;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    const res = await fetch('https://www.vill.hakuba.nagano.jp/proxy.php', { signal: controller.signal });
    if (!res.ok) return;
    const data = await res.json();
    const entry = data?.[cam.dynamicProxyKey];
    const raw = typeof entry?.youtube_url === 'string' && entry.youtube_url
      ? entry.youtube_url
      : (typeof entry?.embed_code === 'string' ? entry.embed_code : '');
    const match = raw.match(/(?:v=|\/embed\/)([A-Za-z0-9_-]{11})/);
    if (!match) return;
    const latestId = match[1];
    if (latestId && latestId !== cam.videoId) {
      cam.videoId = latestId;
      if (state.activeCamId === cam.id) {
        const iframe = document.querySelector('#liveCamMedia iframe');
        if (iframe) iframe.src = buildYouTubeEmbedUrl(latestId);
        updateHakubaCamUI();
      }
    }
  } catch {
    // Silently fall back to verified default videoId
  } finally {
    clearTimeout(timer);
  }
}

function refreshSkidayImage(cam) {
  if (!cam || cam.type !== 'image') return;
  const img = document.querySelector('#liveCamMedia img');
  const fallback = document.querySelector('#liveCamMedia .livecam-fallback');
  if (!img) return;
  img.onload = () => {
    if (state.activeCamId !== cam.id) return;
    skidayHasError = false;
    const now = new Date();
    skidayLastLoaded = now.toTimeString().slice(0, 8);
    if (fallback) fallback.classList.add('hidden');
    updateHakubaCamUI();
  };
  img.onerror = () => {
    if (state.activeCamId !== cam.id) return;
    skidayHasError = true;
    if (fallback) fallback.classList.remove('hidden');
    updateHakubaCamUI();
  };
  img.src = `${cam.imageUrl}?t=${Date.now()}`;
}

function updateHakubaCamUI() {
  HAKUBA_CAMS.forEach(cam => {
    const isActive = state.activeCamId === cam.id;
    const isHovered = state.hoveredCamId === cam.id;
    const chip = document.getElementById(`hakubaCamChip-${cam.id}`);
    if (chip) {
      chip.classList.toggle('active', isActive);
      chip.classList.toggle('hovered', isHovered && !isActive);
      chip.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    }
    const hotspot = document.getElementById(`hakubaCamHotspot-${cam.id}`);
    if (hotspot) {
      hotspot.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    }
  });

  const viewer = document.getElementById('hakubaLiveCamViewer');
  const cam = getHakubaCamById(state.activeCamId);
  if (!viewer || !cam) return;

  const badge = document.getElementById('liveCamBadge');
  const badgeText = document.getElementById('liveCamBadgeText');
  const title = document.getElementById('liveCamTitle');
  const meta = document.getElementById('liveCamMeta');
  const refreshBtn = document.getElementById('liveCamRefreshBtn');
  const extLink = document.getElementById('liveCamExtLink');
  const footNote = document.getElementById('liveCamFootNote');
  const sourceLink = document.getElementById('liveCamSourceLink');

  if (badge) badge.classList.toggle('badge-sky', cam.sky);
  if (badgeText) badgeText.textContent = t(cam.badgeJa, cam.badgeEn);
  if (title) title.textContent = t(cam.titleJa, cam.titleEn);
  if (meta) meta.textContent = t(cam.metaJa, cam.metaEn);

  if (refreshBtn) {
    refreshBtn.classList.toggle('hidden', cam.type !== 'image');
  }
  if (extLink) {
    extLink.href = getCamExternalUrl(cam);
    extLink.textContent = cam.type === 'youtube'
      ? t('YouTube で開く ↗', 'Watch on YouTube ↗')
      : t('元ページで開く ↗', 'Open Source ↗');
  }
  if (sourceLink) {
    sourceLink.href = cam.sourceUrl;
    sourceLink.textContent = t(cam.sourceLabelJa, cam.sourceLabelEn);
  }

  if (footNote) {
    if (cam.type === 'image') {
      if (skidayHasError) {
        footNote.textContent = t(
          '画像の読み込みに失敗しました。再読み込みするか元ページを確認してください。',
          'Could not load the snapshot. Try refreshing or open the source page.'
        );
      } else if (skidayLastLoaded) {
        footNote.textContent = t(
          `取得時刻：${skidayLastLoaded}（60秒ごとに自動更新）`,
          `Fetched at ${skidayLastLoaded} (auto-refreshes every 60s)`
        );
      } else {
        footNote.textContent = t(
          '最新画像を読み込み中…（60秒ごとに自動更新）',
          'Loading latest snapshot… (auto-refreshes every 60s)'
        );
      }
    } else if (cam.type === 'panomax') {
      footNote.textContent = t(
        'ドラッグで360°見渡し可能。夜間は画面下部のタイムラインから日中タイムラプスを確認できます。',
        'Drag to pan 360°. At night, use the timeline bar inside the viewer for daytime timelapse.'
      );
    } else {
      footNote.textContent = t(
        '夜間は画面が暗くなります。再生されない場合は右上のリンクから YouTube で開いてください。',
        'Feeds appear dark at night (JST). If playback is blocked, open directly on YouTube.'
      );
    }
  }

  const media = document.getElementById('liveCamMedia');
  if (media) {
    const iframe = media.querySelector('iframe');
    if (iframe) iframe.title = t(cam.titleJa, cam.titleEn);
    const img = media.querySelector('img');
    if (img) img.alt = t(cam.titleJa, cam.titleEn);
    const fbMsg = media.querySelector('.livecam-fallback-msg');
    if (fbMsg) {
      fbMsg.textContent = t(
        'カメラ画像を読み込めませんでした。しばらく待って再試行するか、元ページで開いてください。',
        'Unable to load the live snapshot right now. Please retry or open the source page.'
      );
    }
    const fbRetry = media.querySelector('.livecam-fallback-retry');
    if (fbRetry) fbRetry.textContent = t('↻ 再読み込み', '↻ Retry');
    const fbLink = media.querySelector('.livecam-fallback-link');
    if (fbLink) {
      fbLink.href = cam.sourceUrl;
      fbLink.textContent = t('元ページで開く ↗', 'Open Source ↗');
    }
  }
}

function closeHakubaCam() {
  if (skidayRefreshTimer) {
    clearInterval(skidayRefreshTimer);
    skidayRefreshTimer = null;
  }
  state.activeCamId = null;
  skidayLastLoaded = '';
  skidayHasError = false;
  const viewer = document.getElementById('hakubaLiveCamViewer');
  if (viewer) viewer.classList.remove('open');
  const media = document.getElementById('liveCamMedia');
  if (media) media.innerHTML = '';
  updateHakubaCamUI();
  renderHakuba(0);
}

function selectHakubaCam(camId) {
  if (state.activeCamId === camId) {
    closeHakubaCam();
    return;
  }
  const cam = getHakubaCamById(camId);
  if (!cam) return;

  if (skidayRefreshTimer) {
    clearInterval(skidayRefreshTimer);
    skidayRefreshTimer = null;
  }
  state.activeCamId = cam.id;
  skidayLastLoaded = '';
  skidayHasError = false;

  const viewer = document.getElementById('hakubaLiveCamViewer');
  const media = document.getElementById('liveCamMedia');
  if (media) {
    media.innerHTML = '';
    if (cam.type === 'youtube') {
      const iframe = document.createElement('iframe');
      iframe.src = buildYouTubeEmbedUrl(cam.videoId);
      iframe.title = t(cam.titleJa, cam.titleEn);
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.allowFullscreen = true;
      iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      media.appendChild(iframe);
      if (cam.dynamicProxyKey) resolveHakuba47LiveId(cam);
    } else if (cam.type === 'image') {
      const img = document.createElement('img');
      img.alt = t(cam.titleJa, cam.titleEn);
      img.setAttribute('referrerpolicy', 'no-referrer');
      media.appendChild(img);

      const fallback = document.createElement('div');
      fallback.className = 'livecam-fallback hidden';
      const msg = document.createElement('div');
      msg.className = 'livecam-fallback-msg';
      const actions = document.createElement('div');
      actions.className = 'livecam-fallback-actions';
      const retryBtn = document.createElement('button');
      retryBtn.type = 'button';
      retryBtn.className = 'livecam-action-btn livecam-fallback-retry';
      retryBtn.addEventListener('click', () => refreshSkidayImage(cam));
      const ext = document.createElement('a');
      ext.className = 'livecam-action-btn livecam-fallback-link';
      ext.href = cam.sourceUrl;
      ext.target = '_blank';
      ext.rel = 'noopener noreferrer';
      actions.appendChild(retryBtn);
      actions.appendChild(ext);
      fallback.appendChild(msg);
      fallback.appendChild(actions);
      media.appendChild(fallback);

      refreshSkidayImage(cam);
      skidayRefreshTimer = setInterval(() => {
        if (state.activeCamId === cam.id) refreshSkidayImage(cam);
      }, 60000);
    } else if (cam.type === 'panomax') {
      const iframe = document.createElement('iframe');
      iframe.src = cam.embedUrl;
      iframe.title = t(cam.titleJa, cam.titleEn);
      iframe.allow = 'fullscreen; gyroscope; accelerometer';
      iframe.allowFullscreen = true;
      iframe.loading = 'lazy';
      iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      media.appendChild(iframe);
    }
  }

  if (viewer) viewer.classList.add('open');
  updateHakubaCamUI();
  renderHakuba(0);

  if (viewer) {
    requestAnimationFrame(() => {
      const rect = viewer.getBoundingClientRect();
      if (rect.bottom > window.innerHeight) {
        viewer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }
}

['hakubaKumaHotspot', 'hakubaKumaBarLink'].forEach(id => {
  const el = document.getElementById(id);
  if (!el) return;
  el.addEventListener('mouseenter', () => { state.kumaHovered = true; renderHakuba(0); });
  el.addEventListener('focus', () => { state.kumaHovered = true; renderHakuba(0); });
  el.addEventListener('mouseleave', () => { state.kumaHovered = false; renderHakuba(0); });
  el.addEventListener('blur', () => { state.kumaHovered = false; renderHakuba(0); });
});

HAKUBA_CAMS.forEach(cam => {
  [`hakubaCamHotspot-${cam.id}`, `hakubaCamChip-${cam.id}`].forEach(elId => {
    const el = document.getElementById(elId);
    if (!el) return;
    const onEnter = () => {
      state.hoveredCamId = cam.id;
      updateHakubaCamUI();
      renderHakuba(0);
    };
    const onLeave = () => {
      if (state.hoveredCamId === cam.id) state.hoveredCamId = null;
      updateHakubaCamUI();
      renderHakuba(0);
    };
    el.addEventListener('mouseenter', onEnter);
    el.addEventListener('focus', onEnter);
    el.addEventListener('mouseleave', onLeave);
    el.addEventListener('blur', onLeave);
    el.addEventListener('click', () => selectHakubaCam(cam.id));
  });
});

const liveCamRefreshBtnEl = document.getElementById('liveCamRefreshBtn');
if (liveCamRefreshBtnEl) {
  liveCamRefreshBtnEl.addEventListener('click', () => {
    const cam = getHakubaCamById(state.activeCamId);
    if (cam && cam.type === 'image') refreshSkidayImage(cam);
  });
}
const liveCamCloseBtnEl = document.getElementById('liveCamCloseBtn');
if (liveCamCloseBtnEl) {
  liveCamCloseBtnEl.addEventListener('click', closeHakubaCam);
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && state.activeChapter === 'ch08' && state.activeCamId) {
    closeHakubaCam();
  }
});

function setRouteStep(step) {
  state.routeStep = step;
  hakubaTrail.length = 0;
  [1, 2, 3].forEach(i => {
    document.getElementById(`stepBtn${i}`).className = 'pill-btn' + (i === step ? ' active-primary' : '');
    document.getElementById(`routeCard${i}`).className = 'info-box' + (i === step ? (step === 1 ? ' primary' : step === 2 ? ' ideal' : ' warn') : '');
  });
  renderHakuba(0);
}

function toggleRoutePlay() {
  state.routePlaying = !state.routePlaying;
  updatePlayButtons();
}

function renderHakuba(dt) {
  hakubaUiPhase += dt;
  if (state.routePlaying) state.routePhase += dt;
  const c = document.getElementById('hakubaCanvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;
  const sx = W / 800, sy = H / 450;
  const kx = HAKUBA_KUMA.x * sx, ky = HAKUBA_KUMA.y * sy;

  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W, H);
  const hakubaReady = spriteReady(SPRITES.hakuba);
  const fadeAlpha = hakubaReady
    ? (hakubaLoadedAt ? Math.min(1, (performance.now() - hakubaLoadedAt) / 220) : 1)
    : 0;
  if ((!hakubaReady || fadeAlpha < 1) && spriteReady(hakubaLqipImg)) {
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(hakubaLqipImg, 0, 0, W, H);
    ctx.restore();
  }
  if (hakubaReady) {
    if (fadeAlpha < 1) {
      ctx.save();
      ctx.globalAlpha = fadeAlpha;
      ctx.drawImage(SPRITES.hakuba, 0, 0, W, H);
      ctx.restore();
    } else {
      ctx.drawImage(SPRITES.hakuba, 0, 0, W, H);
    }
  }

  const s = state.routeStep;
  const p = (state.routePhase * 0.24) % 1;

  // Gondola Line 8
  ctx.save();
  ctx.strokeStyle = s === 1 ? '#2563A6' : 'rgba(37,99,166,0.55)';
  ctx.lineWidth = s === 1 ? 5.5 : 3;
  ctx.setLineDash([12, 8]);
  if (s === 1) ctx.lineDashOffset = -state.routePhase * 52;
  ctx.beginPath(); ctx.moveTo(215 * sx, 370 * sy); ctx.lineTo(395 * sx, 148 * sy); ctx.stroke();
  ctx.restore();

  // R-5 & R-6 loops
  ctx.save();
  ctx.strokeStyle = s === 2 ? '#158056' : 'rgba(21,128,86,0.55)';
  ctx.lineWidth = s === 2 ? 5.5 : 3;
  ctx.beginPath(); ctx.moveTo(395 * sx, 148 * sy); ctx.quadraticCurveTo(478 * sx, 184 * sy, 496 * sx, 248 * sy); ctx.quadraticCurveTo(425 * sx, 286 * sy, 395 * sx, 152 * sy); ctx.stroke();
  ctx.lineWidth = s === 2 ? 4.5 : 2.5;
  ctx.beginPath(); ctx.moveTo(395 * sx, 148 * sy); ctx.quadraticCurveTo(518 * sx, 144 * sy, 548 * sx, 212 * sy); ctx.quadraticCurveTo(475 * sx, 218 * sy, 398 * sx, 150 * sy); ctx.stroke();
  ctx.restore();

  // R-7 forest trail
  ctx.save();
  ctx.strokeStyle = s === 3 ? '#C97A10' : 'rgba(201,122,16,0.6)';
  ctx.lineWidth = s === 3 ? 6.5 : 3.2;
  ctx.setLineDash([12, 8]);
  if (s === 3) ctx.lineDashOffset = -state.routePhase * 62;
  ctx.beginPath();
  ctx.moveTo(522 * sx, 184 * sy);
  ctx.quadraticCurveTo(568 * sx, 224 * sy, 522 * sx, 254 * sy);
  ctx.quadraticCurveTo(482 * sx, 306 * sy, 410 * sx, 328 * sy);
  ctx.quadraticCurveTo(310 * sx, 350 * sy, 215 * sx, 370 * sy);
  ctx.stroke();
  ctx.restore();

  // Dashed road/shuttle access connector from KUMA (Misorano) to Base Lodge
  ctx.save();
  ctx.strokeStyle = state.kumaHovered ? '#5B21B6' : 'rgba(109,40,217,0.72)';
  ctx.lineWidth = state.kumaHovered ? 4 : 3;
  ctx.setLineDash([6, 6]);
  if (state.kumaHovered) ctx.lineDashOffset = -state.routePhase * 32;
  ctx.beginPath();
  ctx.moveTo(kx, ky);
  ctx.quadraticCurveTo(150 * sx, 392 * sy, 215 * sx, 370 * sy);
  ctx.stroke();
  ctx.restore();

  // Compute moving gondola/skier position
  let mx = 215 * sx, my = 370 * sy;
  if (s === 1) {
    mx = (215 + (395 - 215) * p) * sx;
    my = (370 + (148 - 370) * p) * sy;
  } else if (s === 2) {
    const pts = [[395,148],[468,188],[496,248],[442,276],[404,212],[395,148]];
    const seg = Math.min(pts.length - 2, Math.floor(p * (pts.length - 1)));
    const lu = p * (pts.length - 1) - seg;
    mx = (pts[seg][0] + (pts[seg+1][0] - pts[seg][0]) * lu) * sx;
    my = (pts[seg][1] + (pts[seg+1][1] - pts[seg][1]) * lu) * sy;
  } else {
    const pts = [[522,184],[548,214],[524,250],[494,288],[418,324],[318,348],[215,370]];
    const seg = Math.min(pts.length - 2, Math.floor(p * (pts.length - 1)));
    const lu = p * (pts.length - 1) - seg;
    mx = (pts[seg][0] + (pts[seg+1][0] - pts[seg][0]) * lu) * sx + Math.sin(state.routePhase * 9) * 5;
    my = (pts[seg][1] + (pts[seg+1][1] - pts[seg][1]) * lu) * sy;
  }

  // Fading snow trail behind moving skier
  if (s > 1 && state.routePlaying) {
    hakubaTrail.push({ x: mx, y: my, life: 1 });
    if (hakubaTrail.length > 26) hakubaTrail.shift();
  }
  for (let i = hakubaTrail.length - 1; i >= 0; i--) {
    const tr = hakubaTrail[i];
    tr.life -= dt * 0.9;
    if (tr.life <= 0) { hakubaTrail.splice(i, 1); continue; }
    ctx.fillStyle = `rgba(255,255,255,${tr.life * 0.9})`;
    ctx.beginPath(); ctx.arc(tr.x, tr.y, 4.5 * tr.life, 0, Math.PI * 2); ctx.fill();
  }

  // Gentle drifting alpine snow flurries over the relief engraving
  for (const f of hakubaSnow) {
    if (state.routePlaying) {
      f.y += f.vy * dt;
      f.x += Math.sin(state.routePhase * 0.8 + f.ph) * 14 * dt;
      if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; }
    }
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
  }

  // Draw Base & Alpine Hub nodes
  for (const [bx, by] of [[215 * sx, 370 * sy], [395 * sx, 148 * sy]]) {
    ctx.fillStyle = '#142436'; ctx.beginPath(); ctx.arc(bx, by, 10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3; ctx.stroke();
  }

  // Draw animated gondola cabin (STEP 1) or skier dot (STEP 2/3) UNDERNEATH pill labels
  drawPulseRing(ctx, mx, my, state.routePhase * 1.3, '#DF4A26', 11, 22);
  if (s === 1) {
    ctx.fillStyle = '#DF4A26'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.roundRect(mx - 12, my - 9, 24, 18, 5); ctx.fill(); ctx.stroke();
  } else {
    ctx.fillStyle = '#DF4A26'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(mx, my, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  // Draw KUMA stay map pin
  if (state.kumaHovered) {
    drawPulseRing(ctx, kx, ky, hakubaUiPhase * 1.4, '#6D28D9', 9, 20);
  }
  drawMapPinCanvas(ctx, kx, ky, state.kumaHovered ? '#5B21B6' : '#6D28D9', state.kumaHovered);

  // Draw live camera pins underneath top labels (active/hovered drawn last for prominence)
  const orderedCams = [...HAKUBA_CAMS].sort((a, b) => {
    const score = cam => (state.activeCamId === cam.id ? 2 : (state.hoveredCamId === cam.id ? 1 : 0));
    return score(a) - score(b);
  });
  orderedCams.forEach(cam => {
    drawCamPinCanvas(
      ctx,
      cam.mapX * sx,
      cam.mapY * sy,
      cam.accent,
      state.activeCamId === cam.id,
      state.hoveredCamId === cam.id,
      hakubaUiPhase,
      !cam.sky
    );
  });

  // Crisp CJK-aware Pill Labels on top
  const kumaText = t('KUMA · 車約5分 ↗', 'KUMA · ~5 min drive ↗');
  ctx.save();
  ctx.font = '700 14.5px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
  const kumaPw = ctx.measureText(kumaText).width + 24;
  ctx.restore();
  const kumaPill = drawPillCanvas(
    ctx,
    Math.max(14 + kumaPw / 2, kx),
    ky - 56,
    kumaText,
    state.kumaHovered ? '#5B21B6' : '#6D28D9',
    'center',
    14.5,
    state.kumaHovered ? 'rgba(245,243,255,0.98)' : 'rgba(255,255,255,0.95)'
  );
  drawPillCanvas(ctx, 215 * sx, 412 * sy, t('ベース', 'Base Lodge'), '#142436', 'center', 15);
  drawPillCanvas(ctx, 395 * sx, 114 * sy, t('山上拠点', 'Alpine Hub'), '#142436', 'center', 15);
  drawPillCanvas(ctx, 192 * sx, 234 * sy, t('Line 8 (1,456m)・下山可', 'Line 8 · Download OK'), '#2563A6', 'center', 14.5);
  drawPillCanvas(ctx, 418 * sx, 260 * sy, 'R-5 (800m)', '#158056', 'center', 14.5);
  drawPillCanvas(ctx, 554 * sx, 152 * sy, 'R-6 (850m)', '#158056', 'center', 14.5);
  drawPillCanvas(ctx, 634 * sx, 286 * sy, t('R-7 (3,600m) 林間', 'R-7 Forest (3,600m)'), '#C97A10', 'center', 15);
  drawPillCanvas(ctx, 668 * sx, 86 * sy, t('→ 五竜 (15時前戻り)', '→ Goryu (pre-15:00)'), '#475569', 'center', 14);

  // Draw live camera pills & sync accessible clickable hotspot buttons
  orderedCams.forEach(cam => {
    const cx = cam.mapX * sx;
    const cy = cam.mapY * sy;
    const isActive = state.activeCamId === cam.id;
    const isHovered = state.hoveredCamId === cam.id;
    const label = t(cam.mapLabelJa, cam.mapLabelEn);
    const fontSize = 13.5;
    ctx.save();
    ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", "Noto Sans JP", sans-serif`;
    const pw = ctx.measureText(label).width + 24;
    ctx.restore();
    const ph = fontSize + 16;
    let anchorX = cx + cam.pillDx * sx;
    let centerX = cam.pillAlign === 'right'
      ? anchorX - pw / 2
      : (cam.pillAlign === 'left' ? anchorX + pw / 2 : anchorX);
    centerX = Math.max(12 + pw / 2, Math.min(W - 12 - pw / 2, centerX));
    const centerY = Math.max(ph / 2 + 8, Math.min(H - ph / 2 - 8, cy + cam.pillDy * sy));
    const pillBg = isActive
      ? cam.accent
      : (isHovered
          ? (cam.sky ? 'rgba(240,249,255,0.98)' : 'rgba(254,242,242,0.98)')
          : 'rgba(255,255,255,0.95)');
    let pillRect;
    if (isActive) {
      ctx.save();
      ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", "Noto Sans JP", sans-serif`;
      const rx = centerX - pw / 2;
      const ry = centerY - ph / 2;
      ctx.fillStyle = cam.accent;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(rx, ry, pw, ph, ph / 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, rx + pw / 2, ry + ph / 2 + 0.5);
      ctx.restore();
      pillRect = { rx, ry, pw, ph };
    } else {
      pillRect = drawPillCanvas(ctx, centerX, centerY, label, cam.accent, 'center', fontSize, pillBg);
    }

    const minX = Math.max(0, Math.min(pillRect.rx, cx - 16) - 4);
    const minY = Math.max(0, Math.min(pillRect.ry, cy - 16) - 4);
    const maxX = Math.min(W, Math.max(pillRect.rx + pillRect.pw, cx + 16) + 4);
    const maxY = Math.min(H, Math.max(pillRect.ry + pillRect.ph, cy + 16) + 4);
    const camKey = `${state.lang}:${isActive ? 1 : 0}:${minX.toFixed(1)},${minY.toFixed(1)},${maxX.toFixed(1)},${maxY.toFixed(1)}`;
    if (camKey !== lastCamHotspotKeys[cam.id]) {
      lastCamHotspotKeys[cam.id] = camKey;
      const hotspot = document.getElementById(`hakubaCamHotspot-${cam.id}`);
      if (hotspot) {
        hotspot.style.left = `${(minX / W) * 100}%`;
        hotspot.style.top = `${(minY / H) * 100}%`;
        hotspot.style.width = `${((maxX - minX) / W) * 100}%`;
        hotspot.style.height = `${((maxY - minY) / H) * 100}%`;
        const tip = `${t(cam.titleJa, cam.titleEn)} — ${t('クリックでライブカメラを表示', 'Click to view live cam')}`;
        hotspot.title = tip;
        hotspot.setAttribute('aria-label', tip);
        hotspot.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      }
    }
  });

  // Sync clickable KUMA hotspot overlay geometry and bilingual labels only when changed
  const minX = Math.max(0, Math.min(kumaPill.rx, kx - 16) - 4);
  const minY = Math.max(0, Math.min(kumaPill.ry, ky - 36) - 4);
  const maxX = Math.min(W, Math.max(kumaPill.rx + kumaPill.pw, kx + 16) + 4);
  const maxY = Math.min(H, Math.max(kumaPill.ry + kumaPill.ph, ky + 6) + 4);
  const key = `${state.lang}:${minX.toFixed(1)},${minY.toFixed(1)},${maxX.toFixed(1)},${maxY.toFixed(1)}`;
  if (key !== lastKumaHotspotKey) {
    lastKumaHotspotKey = key;
    const hotspot = document.getElementById('hakubaKumaHotspot');
    if (hotspot) {
      hotspot.style.left = `${(minX / W) * 100}%`;
      hotspot.style.top = `${(minY / H) * 100}%`;
      hotspot.style.width = `${((maxX - minX) / W) * 100}%`;
      hotspot.style.height = `${((maxY - minY) / H) * 100}%`;
      hotspot.title = t(
        'KUMA（みそら野・車約5分）— Google Maps で開く',
        'KUMA (Misorano, ~5 min drive) — Open in Google Maps'
      );
      hotspot.setAttribute('aria-label', t(
        'KUMA（白馬・みそら野、Hakuba47ベースから車で約5分）をGoogle Mapsで開く',
        'Open KUMA (Misorano, Hakuba — ~5 min drive from Hakuba47 Base) in Google Maps'
      ));
    }
  }
}

