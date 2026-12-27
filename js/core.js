/* ================= GLOBAL STATE ================= */
const PREFERS_REDUCED_MOTION = typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const AUTO_PLAY_DEFAULT = !PREFERS_REDUCED_MOTION;

const state = {
  lang: 'ja',
  level: 'nyumon',
  tab: 'ny1',
  allPovMode: 'both',
  comMode: 'ideal',
  comPlaying: AUTO_PLAY_DEFAULT,
  comPhase: 0,
  comView: 'both',
  polePlaying: AUTO_PLAY_DEFAULT,
  polePhase: 0,
  poleView: 'both',
  domsPhase: 0,
  turnPlaying: AUTO_PLAY_DEFAULT,
  turnPhase: 0,
  turnMode: 'backseat',
  turnView: 'both',
  domsMode: 'skeletal',
  footPainMode: 'ideal',
  footPainPhase: 0,
  glidePlaying: AUTO_PLAY_DEFAULT,
  glideView: 'both',
  wedgePlaying: AUTO_PLAY_DEFAULT,
  wedgePhase: 0,
  wedgeView: 'both',
  carvePlaying: AUTO_PLAY_DEFAULT,
  carvePhase: (Math.PI * 0.5) / 0.90,
  carveSkidMode: 'compare',
  carveSkidPlaying: AUTO_PLAY_DEFAULT,
  carveSkidPhase: 0,
  carveSkidDrift: 28,
  carveSkidView: 'both',
  skidPivotMode: 'underfoot',
  skidPivotPlaying: AUTO_PLAY_DEFAULT,
  skidPivotPhase: 0,
  skidPivotSpeed: 1,
  skidPivotView: 'both',
  vskatePlaying: AUTO_PLAY_DEFAULT,
  vskatePhase: 0,
  vskateSpeed: 1,
  vskateView: 'rear',
  vskateArmMode: 'pole',
  simRunning: false,
  simEdge: 0,
  simShin: 75,
  simX: 0,
  simHeading: 0,
  simSpeed: 14,
  simDist: 0,
  simScore: 0,
  simMissed: 0,
  poleGuidePlaying: AUTO_PLAY_DEFAULT,
  poleGuidePhase: 0,
  poleGuideStep: 0,
  poleGuideView: 'both',
  skiCarryPlaying: AUTO_PLAY_DEFAULT,
  skiCarryPhase: 0,
  skiCarryStep: 0,
  skiCarryView: 'both',
  liftPlaying: AUTO_PLAY_DEFAULT,
  liftPhase: 0,
  liftStep: 0,
  liftView: 'both',
  fallPlaying: AUTO_PLAY_DEFAULT,
  fallPhase: 0,
  fallStep: 0,
  fallView: 'both',
  stretchMode: 'warmup',
  stretchIdx: 0,
  stretchPhase: 0,
  stretchTimerRunning: false,
  stretchRemain: 30,
  fatiguePlaying: false,
  routeStep: 1,
  routePlaying: AUTO_PLAY_DEFAULT,
  routePhase: 0,
  kumaHovered: false,
  hoveredCamId: null,
  activeCamId: null,
  annotTool: 'plumb',
  annotColor: '#DF4A26',
  skillPlatform: 'gemini',
  snowEnabled: AUTO_PLAY_DEFAULT,
  activeChapter: 'ch05'
};

const t = (ja, en) => (state.lang === 'ja' ? ja : en);

const CHAPTER_DEFS = {
  ch00:  { id: 'ch00',  code: '00',  ja: '重心3点',                   en: '3-Point Balance',     level: 'nyumon' },
  ch01:  { id: 'ch01',  code: '01',  ja: '滑る科学',                   en: 'Science of Gliding',  level: 'shokyu' },
  ch01b: { id: 'ch01b', code: '01B', ja: 'ハの字ブレーキ',             en: 'Wedge Braking',       level: 'nyumon' },
  ch02:  { id: 'ch02',  code: '02',  ja: 'カービング',                 en: 'Carving Arc',         level: 'shokyu' },
  ch02b: { id: 'ch02b', code: '02B', ja: 'カーブ vs ずらし',           en: 'Carve vs. Skid',      level: 'shokyu' },
  ch03:  { id: 'ch03',  code: '03',  ja: '後傾・内倒修正',             en: 'Backseat Fix',        level: 'shokyu' },
  ch04:  { id: 'ch04',  code: '04',  ja: '平地＆スケーティング',       en: 'Flats & Skating',     level: 'shokyu' },
  ch04b: { id: 'ch04b', code: '04B', ja: 'S字ターン体験',              en: 'S-Turn Sim',          level: 'shokyu' },
  ch05:  { id: 'ch05',  code: '05',  ja: '道具・チェックリスト',       en: 'Gear & Checklist',    level: 'nyumon' },
  ch05b: { id: 'ch05b', code: '05B', ja: 'ストックの使い方',           en: 'Ski Pole Guide',      level: 'nyumon' },
  ch05c: { id: 'ch05c', code: '05C', ja: 'スキーの持ち方',             en: 'Carrying Skis',       level: 'nyumon' },
  ch06b: { id: 'ch06b', code: '06B', ja: 'リフト乗り降り',             en: 'Chairlift Guide',     level: 'nyumon' },
  ch06c: { id: 'ch06c', code: '06C', ja: '転び方＆立ち上がり',         en: 'Fall & Stand-Up',     level: 'nyumon' },
  ch07c: { id: 'ch07c', code: '07C', ja: 'ウォームアップ＆ストレッチ', en: 'Warm-Up & Stretches', level: 'both'   },
  ch06:  { id: 'ch06',  code: '06',  ja: '疲労曲線＆お酒',             en: 'Fatigue & Alcohol',   level: 'nyumon' },
  ch07:  { id: 'ch07',  code: '07',  ja: '筋肉痛対策',                 en: 'Muscle Soreness',     level: 'shokyu' },
  ch07b: { id: 'ch07b', code: '07B', ja: '足裏の痛み対策',             en: 'Foot Sole Pain',      level: 'nyumon' },
  ch08:  { id: 'ch08',  code: '08',  ja: '白馬47攻略ルート',           en: 'Hakuba47 Route',      level: 'hakuba' },
  ch08b: { id: 'ch08b', code: '08B', ja: 'KUMA近隣マップ',             en: 'KUMA Area Map',       level: 'hakuba' },
  ch09:  { id: 'ch09',  code: '09',  ja: '写真フォーム解説',           en: 'Photo Form Coach',    level: 'shokyu' }
};

const LEVEL_CONFIGS = {
  nyumon: {
    id: 'nyumon',
    shortJa: '入門',
    shortEn: 'Day 1',
    ja: '入門者',
    en: 'First-Timer',
    tabs: [
      { id: 'ny1', num: '01', ja: '準備・道具',         en: 'Gear & Warm-Up',    chapters: ['ch05', 'ch05b', 'ch05c', 'ch07c'] },
      { id: 'ny2', num: '02', ja: 'リフト・転び方',     en: 'Lifts & Falls',     chapters: ['ch06b', 'ch06c'] },
      { id: 'ny3', num: '03', ja: '重心・ハの字',       en: 'Balance & Wedge',   chapters: ['ch00', 'ch01b'] },
      { id: 'ny4', num: '04', ja: '安全・足裏',         en: 'Safety & Feet',     chapters: ['ch06', 'ch07b'] }
    ]
  },
  shokyu: {
    id: 'shokyu',
    shortJa: '初級',
    shortEn: 'Beginner',
    ja: '初級者',
    en: 'Beginner',
    tabs: [
      { id: 'sh1', num: '01', ja: '滑走・ターンの科学', en: 'Glide & Turn Science', chapters: ['ch01', 'ch02', 'ch02b'] },
      { id: 'sh2', num: '02', ja: 'フォーム修正・実践', en: 'Form Fix & Flats',     chapters: ['ch03', 'ch04', 'ch04b'] },
      { id: 'sh3', num: '03', ja: '筋肉痛・ケア',       en: 'Recovery & Mobility',  chapters: ['ch07', 'ch07c'] },
      { id: 'sh4', num: '04', ja: '写真フォーム診断',   en: 'AI Form Coach',        chapters: ['ch09'] }
    ]
  },
  hakuba: {
    id: 'hakuba',
    shortJa: '白馬',
    shortEn: 'Hakuba',
    ja: '白馬案内',
    en: 'Hakuba Guide',
    tabs: [
      { id: 'hk1', num: '01', ja: '白馬47攻略＆ライブカメラ', en: 'Hakuba47 & Live Cams', chapters: ['ch08'] },
      { id: 'hk2', num: '02', ja: 'KUMA近隣ファミリーマップ', en: 'KUMA Family Area Map', chapters: ['ch08b'] }
    ]
  },
  all: {
    id: 'all',
    shortJa: '全章',
    shortEn: 'All',
    ja: 'すべて',
    en: 'All',
    tabs: [
      { id: 'tab1', num: '01', ja: '基礎・重心',           en: 'Basics & Stance',     chapters: ['ch00', 'ch01', 'ch01b'] },
      { id: 'tab2', num: '02', ja: 'ターン・実践',         en: 'Turns & Flats',       chapters: ['ch02', 'ch02b', 'ch03', 'ch04', 'ch04b'] },
      { id: 'tab3', num: '03', ja: '道具・リフト・転び方', en: 'Gear, Lifts & Falls', chapters: ['ch05', 'ch05b', 'ch05c', 'ch06b', 'ch06c'] },
      { id: 'tab4', num: '04', ja: '体ケア・安全',         en: 'Body Care & Safety',  chapters: ['ch07c', 'ch06', 'ch07', 'ch07b'] },
      { id: 'tab5', num: '05', ja: '白馬・KUMA案内',       en: 'Hakuba & KUMA',       chapters: ['ch08', 'ch08b'] },
      { id: 'tab6', num: '06', ja: '写真フォーム解説',     en: 'Form Coach',          chapters: ['ch09'] }
    ]
  }
};

const CHAPTER_MAP = CHAPTER_DEFS;
const tabLastChapter = {};
const levelLastChapter = {
  nyumon: 'ch05',
  shokyu: 'ch01',
  hakuba: 'ch08',
  all: 'ch00'
};

function getLevelConfig(level = state.level) {
  return LEVEL_CONFIGS[level] || LEVEL_CONFIGS.nyumon;
}

function getLevelChapters(level = state.level) {
  const cfg = getLevelConfig(level);
  const out = [];
  for (const tab of cfg.tabs) {
    for (const chId of tab.chapters) {
      const def = CHAPTER_DEFS[chId];
      if (def) out.push({ ...def, tab: tab.id });
    }
  }
  return out;
}

function findTabForChapter(chId, level = state.level) {
  const cfg = getLevelConfig(level);
  for (const tab of cfg.tabs) {
    if (tab.chapters.includes(chId)) return tab;
  }
  return null;
}

function preferredLevelForChapter(chId) {
  const def = CHAPTER_DEFS[chId];
  if (!def) return 'nyumon';
  if (def.level === 'nyumon') return 'nyumon';
  if (def.level === 'shokyu') return 'shokyu';
  if (def.level === 'hakuba') return 'hakuba';
  return state.level || 'nyumon';
}

let isSyncingPreferredView = false;

function rememberPreferredView(view) {
  if (isSyncingPreferredView) return;
  const norm = view === 'pov' ? 'pov' : (view === 'ext' || view === 'side' ? 'ext' : 'both');
  state.allPovMode = norm;
  try { localStorage.setItem('ski101_view', norm); } catch {}
}

function applyPreferredViewToChapter(chId) {
  const mode = state.allPovMode;
  if (!mode) return;
  const view = mode === 'pov' ? 'pov' : (mode === 'ext' ? 'ext' : 'both');
  const glideView = mode === 'pov' ? 'pov' : (mode === 'ext' ? 'side' : 'both');
  isSyncingPreferredView = true;
  try {
    if (chId === 'ch00' && typeof setComView === 'function' && state.comView !== view) setComView(view);
    else if (chId === 'ch01' && typeof setGlideView === 'function' && state.glideView !== glideView) setGlideView(glideView);
    else if (chId === 'ch01b' && typeof setWedgeView === 'function' && state.wedgeView !== view) setWedgeView(view);
    else if (chId === 'ch02b') {
      if (typeof setCarveSkidView === 'function' && state.carveSkidView !== view) setCarveSkidView(view);
      if (typeof setSkidPivotView === 'function' && state.skidPivotView !== view) setSkidPivotView(view);
    } else if (chId === 'ch03' && typeof setTurnView === 'function' && state.turnView !== view) setTurnView(view);
    else if (chId === 'ch04' && typeof setPoleView === 'function' && state.poleView !== view) setPoleView(view);
    else if (chId === 'ch05b' && typeof setPoleGuideView === 'function' && state.poleGuideView !== view) setPoleGuideView(view);
    else if (chId === 'ch05c' && typeof setSkiCarryView === 'function' && state.skiCarryView !== view) setSkiCarryView(view);
    else if (chId === 'ch06b' && typeof setLiftView === 'function' && state.liftView !== view) setLiftView(view);
    else if (chId === 'ch06c' && typeof setFallView === 'function' && state.fallView !== view) setFallView(view);
  } finally {
    isSyncingPreferredView = false;
  }
}

/* ================= LANGUAGE, LAZY CHAPTERS & VIEWPORT GATING ================= */
const chapterInitialized = {};
const visibleCanvases = new Set();
const CANVAS_SPRITES = {
  comCanvas: ['comIdeal'],
  wedgeCanvas: ['wedgeTop'],
  turnCanvas: ['comBackseat', 'comIdeal'],
  poleCanvas: ['poleFlat', 'poleReach'],
  poleGuideCanvas: ['poleStrap', 'poleTurnPrep', 'poleTurnPlant', 'carvingArc', 'poleStandup', 'poleLiftBundle', 'poleFree'],
  poleGuidePovCanvas: ['polePovGrip', 'polePovStandup', 'polePovLift', 'polePovFree'],
  skiCarryCanvas: ['skiCarryBundle', 'skiCarryShoulder', 'skiCarryVertical', 'skiCarryPlace'],
  domsCanvas: ['doms'],
  hakubaCanvas: ['hakuba']
};
const CHAPTER_SPRITES = {
  ch00: ['comIdeal', 'comBackseat', 'comInside'],
  ch01b: ['wedgeTop'],
  ch03: ['comBackseat', 'comIdeal'],
  ch04: ['poleFlat', 'poleReach'],
  ch05b: ['poleStrap', 'poleTurnPrep', 'poleTurnPlant', 'carvingArc', 'poleStandup', 'poleLiftBundle', 'poleFree', 'polePovGrip', 'polePovStandup', 'polePovLift', 'polePovFree'],
  ch05c: ['skiCarryBundle', 'skiCarryShoulder', 'skiCarryVertical', 'skiCarryPlace'],
  ch07: ['doms'],
  ch08: ['hakuba'],
  ch09: ['comBackseat']
};
const OBSERVED_CANVASES = [
  'heroSnowCanvas',
  'comCanvas',
  'comPovCanvas',
  'glideCanvas',
  'glidePovCanvas',
  'wedgeCanvas',
  'wedgePovCanvas',
  'carvePovCanvas',
  'carveSkidCanvas',
  'carveSkidPovCanvas',
  'skidPivotCanvas',
  'skidPivotPovCanvas',
  'turnCanvas',
  'turnPovCanvas',
  'poleCanvas',
  'polePovCanvas',
  'vskateCanvas',
  'vskateRearCanvas',
  'simCanvas',
  'poleGuideCanvas',
  'poleGuidePovCanvas',
  'skiCarryCanvas',
  'skiCarryDetailCanvas',
  'liftCanvas',
  'liftPovCanvas',
  'fallCanvas',
  'fallPovCanvas',
  'domsCanvas',
  'footPainCanvas',
  'stretchCanvas',
  'hakubaCanvas'
];

function isCanvasVisible(id) {
  if (typeof IntersectionObserver !== 'function') return true;
  return visibleCanvases.has(id);
}

function refreshChapter(chId) {
  if (chId === 'ch00') renderCom(0);
  else if (chId === 'ch01') updateGlide();
  else if (chId === 'ch01b') updateWedge();
  else if (chId === 'ch02') updateCarve();
  else if (chId === 'ch02b') {
    updateCarveSkid();
    updateSkidPivot();
  } else if (chId === 'ch03') renderTurnCompare(0);
  else if (chId === 'ch04') {
    updatePole();
    renderVskate(0);
  } else if (chId === 'ch04b') {
    if (typeof renderPovSim === 'function') renderPovSim(0);
  } else if (chId === 'ch05') {
    updateGearCalc();
    if (typeof renderChecklist === 'function') renderChecklist();
  } else if (chId === 'ch05b') {
    if (typeof renderPoleGuide === 'function') renderPoleGuide(0);
  } else if (chId === 'ch05c') {
    if (typeof renderSkiCarry === 'function') renderSkiCarry(0);
  } else if (chId === 'ch06') updateFatigue();
  else if (chId === 'ch06b') {
    if (typeof renderLiftGuide === 'function') renderLiftGuide(0);
  } else if (chId === 'ch06c') {
    if (typeof renderFallGuide === 'function') renderFallGuide(0);
  } else if (chId === 'ch07') renderDoms(0);
  else if (chId === 'ch07b') renderFootPain(0);
  else if (chId === 'ch07c') {
    if (typeof renderStretchUI === 'function') renderStretchUI();
    if (typeof renderStretchCanvas === 'function') renderStretchCanvas(0);
  } else if (chId === 'ch08') {
    renderHakuba(0);
    updateHakubaCamUI();
  } else if (chId === 'ch08b') {
    if (typeof refreshKumaAreaMap === 'function') refreshKumaAreaMap();
  } else if (chId === 'ch09') {
    renderSkillGuide();
    const pre = document.getElementById('skillRawPre');
    if (pre && !pre.textContent && typeof SKILL_MD !== 'undefined') pre.textContent = SKILL_MD;
    redrawAnnot();
    renderAiDiagnosis();
    if (typeof renderCompareHistory === 'function') renderCompareHistory();
  }
}

function initChapter(chId) {
  const sprites = CHAPTER_SPRITES[chId];
  if (sprites && typeof ensureSprites === 'function') {
    ensureSprites(sprites, 'high');
  }
  chapterInitialized[chId] = true;
  applyPreferredViewToChapter(chId);
  refreshChapter(chId);
}

function refreshCanvasOnce(id) {
  if ((id === 'comCanvas' || id === 'comPovCanvas') && chapterInitialized.ch00) renderCom(0);
  else if ((id === 'glideCanvas' || id === 'glidePovCanvas') && chapterInitialized.ch01) renderGlideCanvas(0);
  else if ((id === 'wedgeCanvas' || id === 'wedgePovCanvas') && chapterInitialized.ch01b) renderWedge(0);
  else if (id === 'carvePovCanvas' && chapterInitialized.ch02) renderCarve(0);
  else if ((id === 'carveSkidCanvas' || id === 'carveSkidPovCanvas') && chapterInitialized.ch02b) renderCarveSkid(0);
  else if ((id === 'skidPivotCanvas' || id === 'skidPivotPovCanvas') && chapterInitialized.ch02b) renderSkidPivot(0);
  else if ((id === 'turnCanvas' || id === 'turnPovCanvas') && chapterInitialized.ch03) renderTurnCompare(0);
  else if ((id === 'poleCanvas' || id === 'polePovCanvas') && chapterInitialized.ch04) renderPole(0);
  else if ((id === 'vskateCanvas' || id === 'vskateRearCanvas') && chapterInitialized.ch04) renderVskate(0);
  else if (id === 'simCanvas' && chapterInitialized.ch04b && typeof renderPovSim === 'function') renderPovSim(0);
  else if ((id === 'poleGuideCanvas' || id === 'poleGuidePovCanvas') && chapterInitialized.ch05b && typeof renderPoleGuide === 'function') renderPoleGuide(0);
  else if ((id === 'skiCarryCanvas' || id === 'skiCarryDetailCanvas') && chapterInitialized.ch05c && typeof renderSkiCarry === 'function') renderSkiCarry(0);
  else if ((id === 'liftCanvas' || id === 'liftPovCanvas') && chapterInitialized.ch06b && typeof renderLiftGuide === 'function') renderLiftGuide(0);
  else if ((id === 'fallCanvas' || id === 'fallPovCanvas') && chapterInitialized.ch06c && typeof renderFallGuide === 'function') renderFallGuide(0);
  else if (id === 'domsCanvas' && chapterInitialized.ch07) renderDoms(0);
  else if (id === 'footPainCanvas' && chapterInitialized.ch07b) renderFootPain(0);
  else if (id === 'stretchCanvas' && chapterInitialized.ch07c && typeof renderStretchCanvas === 'function') renderStretchCanvas(0);
  else if (id === 'hakubaCanvas' && chapterInitialized.ch08) renderHakuba(0);
}

let canvasObserver = null;
function initCanvasObservers() {
  if (typeof IntersectionObserver !== 'function') return;
  if (canvasObserver) canvasObserver.disconnect();
  canvasObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const id = entry.target.id;
      if (!id) continue;
      if (entry.isIntersecting) {
        visibleCanvases.add(id);
        const needed = CANVAS_SPRITES[id];
        if (needed && typeof ensureSprites === 'function') {
          ensureSprites(needed, 'high');
        }
        refreshCanvasOnce(id);
      } else {
        visibleCanvases.delete(id);
      }
    }
  }, { rootMargin: '250px 0px' });
  OBSERVED_CANVASES.forEach(id => {
    const el = document.getElementById(id);
    if (el) canvasObserver.observe(el);
  });
}

function initStickyHeaderSync() {
  const hdr = document.querySelector('.site-header');
  if (!hdr) return;
  const sync = () => {
    const h = Math.round(hdr.getBoundingClientRect().height);
    if (h > 0) document.documentElement.style.setProperty('--site-header-h', `${h}px`);
  };
  sync();
  window.addEventListener('resize', sync, { passive: true });
  if (typeof ResizeObserver === 'function') {
    new ResizeObserver(sync).observe(hdr);
  }
}

function handleTablistKeydown(event) {
  const keys = ['ArrowRight', 'ArrowLeft', 'Home', 'End'];
  if (!keys.includes(event.key)) return;
  const list = event.currentTarget;
  const tabs = Array.from(list.querySelectorAll('[role="tab"]:not([disabled])'));
  if (!tabs.length) return;
  const idx = tabs.indexOf(document.activeElement);
  if (idx < 0) return;
  event.preventDefault();
  let nextIdx = idx;
  if (event.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
  else if (event.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
  else if (event.key === 'Home') nextIdx = 0;
  else if (event.key === 'End') nextIdx = tabs.length - 1;
  const nextTab = tabs[nextIdx];
  tabs.forEach(tb => { tb.tabIndex = tb === nextTab ? 0 : -1; });
  nextTab.focus();
  try { nextTab.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch {}
}

function bindTablistKeyboard(el) {
  if (!el || el.dataset.kbBound === '1') return;
  el.dataset.kbBound = '1';
  el.addEventListener('keydown', handleTablistKeydown);
}

function renderLevelControls() {
  document.documentElement.dataset.level = state.level;
  document.querySelectorAll('[data-level-btn]').forEach(btn => {
    const isActive = btn.getAttribute('data-level-btn') === state.level;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
  });
}

function renderChapterLevelBadge(chId) {
  const sec = document.getElementById(chId);
  if (!sec) return;
  const head = sec.querySelector('.chapter-head');
  if (!head) return;
  const def = CHAPTER_DEFS[chId];
  if (!def) return;
  let badge = head.querySelector('.ch-level-badge');
  if (!badge) {
    badge = document.createElement('span');
    badge.className = 'ch-level-badge';
    const h2 = head.querySelector('h2');
    if (h2) head.insertBefore(badge, h2);
    else head.appendChild(badge);
  }
  badge.dataset.badgeLevel = def.level;
  if (def.level === 'nyumon') {
    badge.textContent = t('入門', 'Day 1');
  } else if (def.level === 'shokyu') {
    badge.textContent = t('初級', 'Beginner');
  } else if (def.level === 'hakuba') {
    badge.textContent = t('白馬ガイド', 'Hakuba Guide');
  } else {
    badge.textContent = t('入門・初級 共通', 'Day 1 & Beginner');
  }
}

function renderMainTabs() {
  const container = document.getElementById('mainTabBarInner');
  if (!container) return;
  const cfg = getLevelConfig();
  container.innerHTML = cfg.tabs.map(tab => {
    const active = tab.id === state.tab;
    return `<button type="button" class="tab-btn${active ? ' active' : ''}" role="tab" aria-selected="${active}" tabindex="${active ? '0' : '-1'}" data-tab="${tab.id}" onclick="switchTab('${tab.id}')">
      <span class="tab-num">${tab.num}</span>
      <span>${t(tab.ja, tab.en)}</span>
    </button>`;
  }).join('');
  bindTablistKeyboard(container);
  const activeBtn = container.querySelector('.tab-btn.active');
  if (activeBtn && typeof activeBtn.scrollIntoView === 'function') {
    try { activeBtn.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch {}
  }
}

function renderChapterSubNav() {
  const nav = document.getElementById('chapterSubNav');
  const shell = document.getElementById('chapterNavShell');
  const cfg = getLevelConfig();
  const tabObj = cfg.tabs.find(tb => tb.id === state.tab) || cfg.tabs[0];
  const list = tabObj ? tabObj.chapters.map(id => CHAPTER_DEFS[id]).filter(Boolean) : [];

  if (nav) {
    if (list.length <= 1) {
      nav.innerHTML = '';
      nav.hidden = true;
    } else {
      nav.hidden = false;
      nav.innerHTML = list.map(ch => {
        const active = ch.id === state.activeChapter;
        return `<button type="button" class="subnav-pill${active ? ' active' : ''}" role="tab" aria-selected="${active}" tabindex="${active ? '0' : '-1'}" onclick="selectChapter('${ch.id}')">
          <span class="subnav-code">${ch.code}</span>
          <span>${t(ch.ja, ch.en)}</span>
        </button>`;
      }).join('');
      bindTablistKeyboard(nav);
      const activePill = nav.querySelector('.subnav-pill.active');
      if (activePill && typeof activePill.scrollIntoView === 'function') {
        try { activePill.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch {}
      }
    }
  }
  if (shell) {
    shell.hidden = list.length <= 1;
  }
}

function renderChapterPager() {
  const chapters = getLevelChapters();
  const idx = chapters.findIndex(ch => ch.id === state.activeChapter);
  const prevBtn = document.getElementById('pagerPrevBtn');
  const nextBtn = document.getElementById('pagerNextBtn');
  const statusEl = document.getElementById('pagerStatus');
  if (idx < 0) return;

  const prev = idx > 0 ? chapters[idx - 1] : null;
  const next = idx < chapters.length - 1 ? chapters[idx + 1] : null;
  const canGraduate = !next && state.level === 'nyumon';
  const canReturnBasics = !prev && state.level === 'shokyu';
  const cfg = getLevelConfig();

  if (prevBtn) {
    prevBtn.classList.toggle('pager-level-cta', canReturnBasics);
    prevBtn.disabled = !prev && !canReturnBasics;
    if (prev) {
      prevBtn.innerHTML = `<span class="pager-dir">← ${t('前の章', 'Prev')}</span><span class="pager-title">${prev.code} ${t(prev.ja, prev.en)}</span>`;
    } else if (canReturnBasics) {
      prevBtn.innerHTML = `<span class="pager-dir">← ${t('基礎から復習', 'Review Basics')}</span><span class="pager-title">${t('入門者コースへ', 'First-Timer Track')}</span>`;
    } else {
      prevBtn.innerHTML = `<span class="pager-dir">${t('最初の章です', 'Start of Track')}</span>`;
    }
  }
  if (nextBtn) {
    nextBtn.classList.toggle('pager-level-cta', canGraduate);
    nextBtn.disabled = !next && !canGraduate;
    if (next) {
      nextBtn.innerHTML = `<span class="pager-dir">${t('次の章', 'Next')} →</span><span class="pager-title">${next.code} ${t(next.ja, next.en)}</span>`;
    } else if (canGraduate) {
      nextBtn.innerHTML = `<span class="pager-dir">${t('入門完了！次へ', 'Day 1 Done!')} →</span><span class="pager-title">${t('初級者コースへ進む', 'Go to Beginner Track')}</span>`;
    } else {
      nextBtn.innerHTML = `<span class="pager-dir">${t('最後の章です', 'End of Track')}</span>`;
    }
  }
  if (statusEl) {
    statusEl.textContent = `${t(cfg.shortJa, cfg.shortEn)} ${idx + 1} / ${chapters.length}`;
  }
}

function scrollPageToTop() {
  const reset = () => {
    const ws = document.getElementById('workspaceScroll');
    if (ws) {
      ws.scrollTop = 0;
      if (typeof ws.scrollTo === 'function') ws.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  };
  reset();
  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(() => {
      reset();
      requestAnimationFrame(reset);
    });
  }
}

function setLevel(level, opts = {}) {
  const nextLevel = LEVEL_CONFIGS[level] ? level : 'nyumon';
  const prevLevel = state.level;
  if (state.activeChapter && findTabForChapter(state.activeChapter, prevLevel)) {
    levelLastChapter[prevLevel] = state.activeChapter;
  }
  state.level = nextLevel;
  try { localStorage.setItem('ski101_level', nextLevel); } catch {}

  let targetCh = opts.chapterId;
  if (!targetCh || !findTabForChapter(targetCh, nextLevel)) {
    if (!opts.forceStart && state.activeChapter && findTabForChapter(state.activeChapter, nextLevel)) {
      targetCh = state.activeChapter;
    } else if (!opts.forceStart && levelLastChapter[nextLevel] && findTabForChapter(levelLastChapter[nextLevel], nextLevel)) {
      targetCh = levelLastChapter[nextLevel];
    } else {
      targetCh = getLevelConfig(nextLevel).tabs[0].chapters[0];
    }
  }
  selectChapter(targetCh, opts.shouldScroll !== false, opts.updateHash !== false);
}

function selectChapter(chId, shouldScroll = true, updateHash = true) {
  const def = CHAPTER_DEFS[chId];
  if (!def) return;

  let tabObj = findTabForChapter(chId, state.level);
  if (!tabObj) {
    state.level = preferredLevelForChapter(chId);
    try { localStorage.setItem('ski101_level', state.level); } catch {}
    tabObj = findTabForChapter(chId, state.level) || findTabForChapter(chId, 'all');
  }
  if (!tabObj) return;

  const prevChapter = state.activeChapter;
  state.tab = tabObj.id;
  state.activeChapter = chId;
  tabLastChapter[`${state.level}:${tabObj.id}`] = chId;
  levelLastChapter[state.level] = chId;

  if (prevChapter === 'ch08' && chId !== 'ch08' && state.activeCamId && typeof closeHakubaCam === 'function') {
    closeHakubaCam();
  }

  const targetSec = document.getElementById(chId);
  const targetPanel = targetSec ? targetSec.closest('.tab-panel') : null;
  document.querySelectorAll('.tab-panel').forEach(p => {
    p.classList.toggle('active', p === targetPanel);
  });
  document.querySelectorAll('section.chapter').forEach(sec => {
    sec.classList.toggle('chapter-active', sec.id === chId);
  });

  renderLevelControls();
  renderMainTabs();
  renderChapterSubNav();
  renderChapterLevelBadge(chId);
  renderChapterPager();
  initChapter(chId);

  if (updateHash && typeof history !== 'undefined' && history.replaceState) {
    try { history.replaceState(null, '', '#' + chId); } catch {}
  }

  if (shouldScroll) {
    scrollPageToTop();
  }
}

function stepChapter(delta) {
  const chapters = getLevelChapters();
  const idx = chapters.findIndex(ch => ch.id === state.activeChapter);
  if (idx < 0) return;
  const nextIdx = idx + delta;
  if (nextIdx >= chapters.length) {
    if (state.level === 'nyumon') {
      setLevel('shokyu', { forceStart: true, shouldScroll: true, updateHash: true });
    }
    return;
  }
  if (nextIdx < 0) {
    if (state.level === 'shokyu') {
      setLevel('nyumon', { forceStart: true, shouldScroll: true, updateHash: true });
    }
    return;
  }
  selectChapter(chapters[nextIdx].id, true, true);
}

function setLang(lang) {
  state.lang = lang === 'en' ? 'en' : 'ja';
  try { localStorage.setItem('ski101_lang', state.lang); } catch {}
  document.documentElement.lang = state.lang;
  document.title = state.lang === 'ja'
    ? 'Ski 101 — 気合いより、科学。理論で乗る大人のスキー'
    : 'Ski 101 — Science Over Instinct · Logical Skiing for Adults';
  document.getElementById('langJa').classList.toggle('active', state.lang === 'ja');
  document.getElementById('langEn').classList.toggle('active', state.lang === 'en');

  document.querySelectorAll('[data-ja][data-en]').forEach(el => {
    const val = el.getAttribute(`data-${state.lang}`);
    if (val === null) return;
    if (val.includes('<')) {
      el.innerHTML = val;
    } else {
      el.textContent = val;
    }
  });

  renderLevelControls();
  renderMainTabs();
  renderChapterSubNav();
  if (state.activeChapter) {
    renderChapterLevelBadge(state.activeChapter);
  }
  renderChapterPager();
  if (state.activeChapter) {
    refreshChapter(state.activeChapter);
  }
  updatePlayButtons();
}

function switchTab(tabId, shouldScroll = true) {
  const cfg = getLevelConfig();
  const tabObj = cfg.tabs.find(tb => tb.id === tabId);
  if (!tabObj || !tabObj.chapters.length) return;
  const remembered = tabLastChapter[`${state.level}:${tabId}`];
  const chId = (remembered && tabObj.chapters.includes(remembered)) ? remembered : tabObj.chapters[0];
  selectChapter(chId, shouldScroll, true);
}

function jumpToSection(tabId, sectionId) {
  if (CHAPTER_DEFS[sectionId]) {
    selectChapter(sectionId, true, true);
  } else {
    switchTab(tabId, true);
  }
}

/* ================= HOLIDAY FALLING SNOW ================= */
let heroFlakes = [];
let bgFlakes = [];

function resizeSnowCanvas(canvas) {
  if (!canvas) return { w: 0, h: 0 };
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(1, Math.round(rect.width));
  const h = Math.max(1, Math.round(rect.height));
  canvas._snowW = w;
  canvas._snowH = h;
  if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const g = canvas.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  return { w, h };
}

function makeFlakes(count, w, h, rMin, rMax, speedMin, speedMax) {
  return Array.from({ length: count }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: rMin + Math.random() * (rMax - rMin),
    vy: speedMin + Math.random() * (speedMax - speedMin),
    swayAmp: 8 + Math.random() * 18,
    swayFreq: 0.4 + Math.random() * 0.9,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.35 + Math.random() * 0.55
  }));
}

function initSnow() {
  const hc = document.getElementById('heroSnowCanvas');
  const bc = document.getElementById('bgSnowCanvas');
  const hs = resizeSnowCanvas(hc);
  const bs = resizeSnowCanvas(bc);
  heroFlakes = makeFlakes(72, hs.w, hs.h, 1.3, 4.4, 18, 48);
  bgFlakes = makeFlakes(45, bs.w, bs.h, 1.6, 4.2, 16, 38);
}

function drawFlakeLayer(canvas, flakes, dt, timeSec, softColor) {
  if (!canvas) return;
  const g = canvas.getContext('2d');
  const w = canvas._snowW || canvas.width;
  const h = canvas._snowH || canvas.height;
  if (!w || !h) return;
  g.clearRect(0, 0, w, h);
  for (const f of flakes) {
    f.y += f.vy * dt;
    const dx = Math.sin(timeSec * f.swayFreq + f.phase) * f.swayAmp * dt;
    f.x += dx;
    if (f.y > h + 8) {
      f.y = -8;
      f.x = Math.random() * w;
    }
    if (f.x > w + 8) f.x = -8;
    if (f.x < -8) f.x = w + 8;

    if (f.r > 2.8) {
      const grad = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 2.1);
      grad.addColorStop(0, `rgba(${softColor},${f.alpha})`);
      grad.addColorStop(0.55, `rgba(${softColor},${(f.alpha * 0.55).toFixed(2)})`);
      grad.addColorStop(1, `rgba(${softColor},0)`);
      g.fillStyle = grad;
      g.beginPath();
      g.arc(f.x, f.y, f.r * 2.1, 0, Math.PI * 2);
      g.fill();
    } else {
      g.fillStyle = `rgba(${softColor},${f.alpha})`;
      g.beginPath();
      g.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      g.fill();
    }
  }
}

function renderSnow(dt, timeSec) {
  const hc = document.getElementById('heroSnowCanvas');
  const bc = document.getElementById('bgSnowCanvas');
  if (!state.snowEnabled) {
    if (hc) hc.getContext('2d').clearRect(0, 0, hc._snowW || hc.width, hc._snowH || hc.height);
    if (bc) bc.getContext('2d').clearRect(0, 0, bc._snowW || bc.width, bc._snowH || bc.height);
    return;
  }
  if (isCanvasVisible('heroSnowCanvas')) {
    drawFlakeLayer(hc, heroFlakes, dt, timeSec, '255,255,255');
  }
  drawFlakeLayer(bc, bgFlakes, dt, timeSec, '255,255,255');
}

function toggleSnow() {
  state.snowEnabled = !state.snowEnabled;
  const btn = document.getElementById('snowToggleBtn');
  if (btn) {
    btn.classList.toggle('active', state.snowEnabled);
    btn.setAttribute('aria-pressed', state.snowEnabled ? 'true' : 'false');
  }
  if (!state.snowEnabled) renderSnow(0, 0);
}

let lastSnowW = 0;
window.addEventListener('resize', () => {
  const hc = document.getElementById('heroSnowCanvas');
  const bc = document.getElementById('bgSnowCanvas');
  const hs = resizeSnowCanvas(hc);
  resizeSnowCanvas(bc);
  if (Math.abs(hs.w - lastSnowW) > 80) {
    initSnow();
    lastSnowW = hs.w;
  }
});

function updatePlayButtons() {
  const cb = document.getElementById('comPlayBtn');
  if (cb) cb.textContent = state.comPlaying ? t('⏸ 停止', '⏸ Pause') : t('▶ 再生', '▶ Play');
  const gb = document.getElementById('glidePlayBtn');
  if (gb) gb.textContent = state.glidePlaying ? t('⏸ 停止', '⏸ Pause') : t('▶ 再生', '▶ Play');
  document.getElementById('wedgePlayBtn').textContent = state.wedgePlaying ? t('⏸ 停止', '⏸ Pause') : t('▶ 再生', '▶ Play');
  document.getElementById('carvePlayBtn').textContent = state.carvePlaying ? t('⏸ 停止', '⏸ Pause') : t('▶ 再生', '▶ Play');
  const csBtn = document.getElementById('carveSkidPlayBtn');
  if (csBtn) csBtn.textContent = state.carveSkidPlaying ? t('⏸ 停止', '⏸ Pause') : t('▶ 再生', '▶ Play');
  const spBtn = document.getElementById('skidPivotPlayBtn');
  if (spBtn) spBtn.textContent = state.skidPivotPlaying ? t('⏸ 停止', '⏸ Pause') : t('▶ 再生', '▶ Play');
  const spSpeedBtn = document.getElementById('skidPivotSpeedBtn');
  if (spSpeedBtn) {
    const spSlow = state.skidPivotSpeed < 1;
    spSpeedBtn.textContent = spSlow ? t('1× 標準', '1× Normal') : t('0.5× スロー', '0.5× Slow');
    spSpeedBtn.classList.toggle('active-primary', spSlow);
  }
  document.getElementById('vskatePlayBtn').textContent = state.vskatePlaying ? t('⏸ 停止', '⏸ Pause') : t('▶ 再生', '▶ Play');
  const vSpeedBtn = document.getElementById('vskateSpeedBtn');
  if (vSpeedBtn) {
    const isSlow = state.vskateSpeed < 1;
    vSpeedBtn.textContent = isSlow ? t('1× 標準', '1× Normal') : t('0.5× スロー', '0.5× Slow');
    vSpeedBtn.classList.toggle('active-primary', isSlow);
  }
  const tb = document.getElementById('turnPlayBtn');
  if (tb) tb.textContent = state.turnPlaying ? t('⏸ 停止', '⏸ Pause') : t('▶ 再生', '▶ Play');
  const pb = document.getElementById('polePlayBtn');
  if (pb) pb.textContent = state.polePlaying ? t('⏸ 停止', '⏸ Pause') : t('▶ 再生', '▶ Play');
  const sb = document.getElementById('simPlayBtn');
  if (sb) sb.textContent = state.simRunning ? t('⏸ 一時停止', '⏸ Pause') : t('▶ 滑走スタート', '▶ Start Run');
  const pgb = document.getElementById('poleGuidePlayBtn');
  if (pgb) pgb.textContent = state.poleGuidePlaying ? t('⏸ 停止', '⏸ Pause') : t('▶ 再生', '▶ Play');
  const scb = document.getElementById('skiCarryPlayBtn');
  if (scb) scb.textContent = state.skiCarryPlaying ? t('⏸ 停止', '⏸ Pause') : t('▶ 再生', '▶ Play');
  const lb = document.getElementById('liftPlayBtn');
  if (lb) lb.textContent = state.liftPlaying ? t('⏸ 停止', '⏸ Pause') : t('▶ 再生', '▶ Play');
  const fb = document.getElementById('fallPlayBtn');
  if (fb) fb.textContent = state.fallPlaying ? t('⏸ 停止', '⏸ Pause') : t('▶ 再生', '▶ Play');
  document.getElementById('fatiguePlayBtn').textContent = state.fatiguePlaying ? t('⏸ 停止', '⏸ Pause') : t('▶ 再生', '▶ Play');
  document.getElementById('routePlayBtn').textContent = state.routePlaying ? t('⏸ 停止', '⏸ Pause') : t('▶ 再生', '▶ Play');
}

function applyDualView(gridId, extBoxId, povBoxId, btnBothId, btnExtId, btnPovId, view) {
  rememberPreferredView(view);
  const grid = document.getElementById(gridId);
  const extBox = document.getElementById(extBoxId);
  const povBox = document.getElementById(povBoxId);
  if (grid && extBox && povBox) {
    extBox.style.display = view === 'pov' ? 'none' : '';
    povBox.style.display = view === 'ext' ? 'none' : '';
    grid.classList.toggle('single-view', view !== 'both');
  }
  const bBoth = document.getElementById(btnBothId);
  const bExt = document.getElementById(btnExtId);
  const bPov = document.getElementById(btnPovId);
  if (bBoth) bBoth.className = 'pill-btn' + (view === 'both' ? ' active-primary' : '');
  if (bExt) bExt.className = 'pill-btn' + (view === 'ext' ? ' active-primary' : '');
  if (bPov) bPov.className = 'pill-btn' + (view === 'pov' ? ' active-primary' : '');
}

// Shared 3D first-person alpine piste backdrop (supports horizon height, roll, curve, and optical flow)
function drawPovWorld(ctx, W, H, opts = {}) {
  const {
    horizonY = 172,
    vpX = W * 0.5,
    roll = 0,
    curve = 0,          // horizontal curve of piste in distance (-1..+1)
    flowDist = 0,
    lateralShift = 0,   // world-x shift of viewer
    isFlat = false,
    clipRect = null     // optional { x, y, w, h } for split-screen POV
  } = opts;

  const ox = clipRect ? clipRect.x : 0;
  const oy = clipRect ? clipRect.y : 0;
  const cw = clipRect ? clipRect.w : W;
  const ch = clipRect ? clipRect.h : H;
  const centerX = ox + cw * 0.5;
  const vpx = ox + (vpX - ox);
  const scaleX = (cw / 960) * 410;
  const slopeH = ch - (horizonY - oy) + 64;

  const proj = (xW, z) => {
    const s = 1 / z;
    const zCurve = Math.max(0, z - 1.1);
    const curveOff = curve * zCurve * zCurve * 0.036;
    return {
      x: vpx + (xW - lateralShift + curveOff) * scaleX * s,
      y: horizonY + slopeH * (0.66 * s),
      s
    };
  };

  ctx.save();
  if (clipRect) {
    ctx.beginPath();
    ctx.rect(ox, oy, cw, ch);
    ctx.clip();
  }
  ctx.fillStyle = '#E8F2FC';
  ctx.fillRect(ox, oy, cw, ch);

  if (Math.abs(roll) > 0.0005) {
    ctx.translate(centerX, horizonY);
    ctx.rotate(roll);
    ctx.translate(-centerX, -horizonY);
  }

  const pad = Math.abs(roll) > 0.0005 ? 240 : 12;
  const skyGrad = ctx.createLinearGradient(0, oy - pad, 0, horizonY + 10);
  skyGrad.addColorStop(0, '#C7E0FA');
  skyGrad.addColorStop(0.68, '#EAF3FC');
  skyGrad.addColorStop(1, '#FFFFFF');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(ox - pad, oy - pad, cw + pad * 2, (horizonY - oy) + pad + 12);

  // Distant alpine mountain ridge
  ctx.beginPath();
  ctx.moveTo(ox - pad, horizonY + 2);
  const ridgePts = [
    [-0.25, 22], [-0.08, 56], [0.07, 24], [0.20, 68], [0.34, 30],
    [0.48, 74], [0.62, 26], [0.76, 66], [0.90, 32], [1.08, 54], [1.28, 22]
  ];
  const peakAmp = isFlat ? 0.82 : 1.0;
  ridgePts.forEach(([u, phH]) => ctx.lineTo(ox + u * cw, horizonY - phH * peakAmp));
  ctx.lineTo(ox + cw + pad, horizonY + 2);
  ctx.closePath();
  const mtnGrad = ctx.createLinearGradient(0, horizonY - 80, 0, horizonY + 4);
  mtnGrad.addColorStop(0, '#D4E3F3');
  mtnGrad.addColorStop(1, '#EFF6FC');
  ctx.fillStyle = mtnGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(100,116,139,0.40)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Snow piste surface
  const snowGrad = ctx.createLinearGradient(0, horizonY, 0, oy + ch + pad);
  snowGrad.addColorStop(0, '#F5F9FF');
  snowGrad.addColorStop(0.35, '#ECF3FB');
  snowGrad.addColorStop(1, '#DCE7F4');
  ctx.fillStyle = snowGrad;
  ctx.fillRect(ox - pad, horizonY, cw + pad * 2, ch - (horizonY - oy) + pad);

  // Horizon line
  ctx.strokeStyle = 'rgba(71,85,105,0.42)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(ox - pad, horizonY); ctx.lineTo(ox + cw + pad, horizonY); ctx.stroke();

  // Groomed corduroy lines (follow curve smoothly!)
  for (let rx = -2.2; rx <= 2.21; rx += 0.36) {
    const isEdge = Math.abs(Math.abs(rx) - 1.44) < 0.2;
    ctx.strokeStyle = isEdge ? 'rgba(100,116,139,0.26)' : 'rgba(148,163,184,0.17)';
    ctx.lineWidth = isEdge ? 1.7 : 1.0;
    ctx.beginPath();
    for (let step = 0; step <= 10; step++) {
      const z = 16 - (step / 10) * 15.42;
      const pt = proj(rx, z);
      if (step === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
    }
    ctx.stroke();
  }

  // Scrolling depth ribs, boundary poles, and side pines (far -> near)
  const zStep = 1.55;
  const frac = ((flowDist % zStep) + zStep) % zStep;
  for (let i = 10; i >= 0; i--) {
    const z = 0.62 + i * zStep + (zStep - frac);
    if (z < 0.62 || z > 18.5) continue;
    const pL = proj(-1.46, z), pR = proj(1.46, z);
    const alpha = Math.min(1, Math.max(0.08, (17.5 - z) / 9.5));

    ctx.strokeStyle = `rgba(148,163,184,${0.17 * alpha})`;
    ctx.lineWidth = Math.max(0.8, 2.0 * pL.s);
    ctx.beginPath(); ctx.moveTo(pL.x, pL.y); ctx.lineTo(pR.x, pR.y); ctx.stroke();

    [-1, 1].forEach(side => {
      const pPole = proj(side * 1.48, z);
      const poleH = 62 * pPole.s;
      const poleW = Math.max(1.4, 4.2 * pPole.s);
      ctx.strokeStyle = `rgba(30,41,59,${0.72 * alpha})`;
      ctx.lineWidth = poleW;
      ctx.beginPath(); ctx.moveTo(pPole.x, pPole.y); ctx.lineTo(pPole.x, pPole.y - poleH); ctx.stroke();
      ctx.strokeStyle = `rgba(223,74,38,${0.90 * alpha})`;
      ctx.lineWidth = poleW * 1.15;
      ctx.beginPath(); ctx.moveTo(pPole.x, pPole.y - poleH * 0.68); ctx.lineTo(pPole.x, pPole.y - poleH); ctx.stroke();

      const pTree = proj(side * (2.06 + ((i + (side > 0 ? 2 : 0)) % 3) * 0.22), z);
      const th = 142 * pTree.s, tw = 46 * pTree.s;
      if (th > 7 && pTree.x > ox - 180 && pTree.x < ox + cw + 180) {
        ctx.fillStyle = `rgba(100,116,139,${0.25 * alpha})`;
        ctx.beginPath();
        ctx.moveTo(pTree.x, pTree.y - th);
        ctx.lineTo(pTree.x - tw * 0.5, pTree.y - th * 0.2);
        ctx.lineTo(pTree.x + tw * 0.5, pTree.y - th * 0.2);
        ctx.closePath(); ctx.fill();
      }
    });
  }
  ctx.restore();
  return { proj, hy: horizonY, vpX: vpx };
}

/* ================= SPRITE LOADER & CANVAS HELPERS ================= */
const SPRITE_URLS = {
  comIdeal: 'assets/illustrations/com-ideal-sprite.webp',
  comBackseat: 'assets/illustrations/com-backseat-sprite.webp',
  comInside: 'assets/illustrations/com-inside-sprite.webp',
  wedgeTop: 'assets/illustrations/wedge-top-sprite.webp',
  carvingArc: 'assets/illustrations/carving-arc-sprite.webp',
  poleFlat: 'assets/illustrations/pole-flat-sprite.webp',
  poleReach: 'assets/illustrations/pole-flat-reach-sprite.webp',
  poleStrap: 'assets/illustrations/pole-strap-sprite.webp',
  poleTurnPrep: 'assets/illustrations/pole-turn-prep-sprite.webp',
  poleTurnPlant: 'assets/illustrations/pole-turn-plant-sprite.webp',
  poleStandup: 'assets/illustrations/pole-standup-sprite.webp',
  poleLiftBundle: 'assets/illustrations/pole-lift-bundle-sprite.webp',
  poleFree: 'assets/illustrations/pole-free-sprite.webp',
  polePovGrip: 'assets/illustrations/pole-pov-grip-sprite.webp',
  polePovStandup: 'assets/illustrations/pole-pov-standup-sprite.webp',
  polePovLift: 'assets/illustrations/pole-pov-lift-sprite.webp',
  polePovFree: 'assets/illustrations/pole-pov-free-sprite.webp',
  skiCarryBundle: 'assets/illustrations/ski-carry-bundle-sprite.webp',
  skiCarryShoulder: 'assets/illustrations/ski-carry-shoulder-sprite.webp',
  skiCarryVertical: 'assets/illustrations/ski-carry-vertical-sprite.webp',
  skiCarryPlace: 'assets/illustrations/ski-carry-place-sprite.webp',
  doms: 'assets/illustrations/doms-anatomy-sprite.webp',
  hakuba: 'assets/illustrations/hakuba47-map.webp'
};
const HAKUBA_LQIP_DATA_URI = 'data:image/webp;base64,UklGRuQBAABXRUJQVlA4INgBAACwCwCdASpAACQAPt1kp1AopSMiqrgKARAbiWkA1JLy9eF0XtblraXdotKOsxJQMiFnhRwa2lo39w7qs649z5O3sMuKcsQXvrD1YdTjCY6y98jFR28J1rMuWUQnqDWHXmtjn2stEQAA/vwTMevhWerKxNmkNm92SrEjQaq24kxZgDsMbtmZ+zcp+lS3dTRBckpaK8K776Uva5RRz/lFF7KGktrGrhJ3QTwVabs4jra/vgiab3PvMEIe+oSFBBHbQn6tzq1kjq/r7FDsAwTzY1moWAUR0UpwKD3WWKEk3hJGMIDdBzMgGUhHSw7mgF6jy/1d82qzcGyGqHVo2a9Cuh86a9zGNynaqWyeX2vqSc7k3B20HqCPuOGPG2ztCn38siX3xc3RXnSopuaFoyK9Brs7ZDG1tTRBVF3awUtHwr7pY3NVEW/4kqVIK2/b5oRzoI7xTZNY/zaTuSIZXQaJKYzQvJuwr7DhJLAfNH5sLg5eBKVamw4PEOyYMM0XzBhE460te4HN1XKIAXPVl+LFx8MHI+lEhXnPzL+8JoMIh2bDfQDq4PxEF2g4NHl6Q1yxWzsIxCyYWzDpztNYrpdtWsKCmY3Jrsvjdao1wITFW6VTIYRi7mAAAAAA';
const hakubaLqipImg = new Image();
hakubaLqipImg.onload = () => {
  if (typeof renderHakuba === 'function') renderHakuba(0);
};
hakubaLqipImg.src = HAKUBA_LQIP_DATA_URI;
let hakubaLoadedAt = 0;

const SPRITES = {};
function triggerSpriteRender(k) {
  if ((k === 'comIdeal' || k === 'comBackseat' || k === 'comInside') && typeof renderCom === 'function') renderCom(0);
  if (k === 'wedgeTop' && typeof renderWedge === 'function') renderWedge(0);
  if ((k === 'poleFlat' || k === 'poleReach') && typeof renderPole === 'function') renderPole(0);
  if (
    (k === 'poleStrap' || k === 'poleTurnPrep' || k === 'poleTurnPlant' || k === 'carvingArc' ||
     k === 'poleStandup' || k === 'poleLiftBundle' || k === 'poleFree' ||
     k === 'polePovGrip' || k === 'polePovStandup' || k === 'polePovLift' || k === 'polePovFree') &&
    typeof renderPoleGuide === 'function'
  ) renderPoleGuide(0);
  if (
    (k === 'skiCarryBundle' || k === 'skiCarryShoulder' || k === 'skiCarryVertical' || k === 'skiCarryPlace') &&
    typeof renderSkiCarry === 'function'
  ) renderSkiCarry(0);
  if (k === 'doms' && typeof renderDoms === 'function') renderDoms(0);
  if (k === 'hakuba' && typeof renderHakuba === 'function') renderHakuba(0);
}

function loadSprite(k, priority = 'auto') {
  const url = SPRITE_URLS[k];
  if (!url) return null;
  if (SPRITES[k]) {
    if (priority === 'high' && !SPRITES[k].complete && 'fetchPriority' in SPRITES[k]) {
      SPRITES[k].fetchPriority = 'high';
    }
    return SPRITES[k];
  }
  const img = new Image();
  img.decoding = 'async';
  if (priority && 'fetchPriority' in img) {
    img.fetchPriority = priority;
  }
  img.onload = () => {
    if (k === 'hakuba') {
      const finish = () => {
        if (!hakubaLoadedAt) hakubaLoadedAt = performance.now();
        if (typeof renderHakuba === 'function') renderHakuba(0);
      };
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {}).finally(finish);
      } else {
        finish();
      }
      return;
    }
    triggerSpriteRender(k);
  };
  if (k === 'hakuba') {
    img.onerror = () => {
      if (img.dataset.retried) return;
      img.dataset.retried = '1';
      setTimeout(() => {
        img.src = url;
      }, 1500);
    };
  }
  img.src = url;
  SPRITES[k] = img;
  return img;
}

function ensureSprites(keys, priority = 'auto') {
  keys.forEach(k => loadSprite(k, priority));
}

loadSprite('hakuba', 'high');
loadSprite('comIdeal', 'high');

const SECONDARY_SPRITES = [
  'comBackseat',
  'comInside',
  'wedgeTop',
  'carvingArc',
  'poleFlat',
  'poleReach',
  'doms'
];
if (typeof window.requestIdleCallback === 'function') {
  window.requestIdleCallback(() => ensureSprites(SECONDARY_SPRITES, 'low'), { timeout: 2500 });
} else {
  setTimeout(() => ensureSprites(SECONDARY_SPRITES, 'low'), 600);
}

const spriteReady = (img) => Boolean(img && img.complete && img.naturalWidth > 0);

function drawPillCanvas(ctx, x, y, txt, color, align = 'center', size = 17, bg = 'rgba(255,255,255,0.94)') {
  ctx.save();
  ctx.font = `700 ${size}px "Plus Jakarta Sans", "Noto Sans JP", sans-serif`;
  const tw = ctx.measureText(txt).width;
  const pw = tw + 24;
  const ph = size + 16;
  const rx = align === 'center' ? x - pw / 2 : (align === 'right' ? x - pw : x);
  const ry = y - ph / 2;
  ctx.fillStyle = bg;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(rx, ry, pw, ph, 9);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(txt, rx + pw / 2, ry + ph / 2 + 0.5);
  ctx.restore();
  return { rx, ry, pw, ph };
}

function drawArrowCanvas(ctx, x1, y1, x2, y2, color, lw, dashed = false) {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 6) return;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  if (dashed) ctx.setLineDash([10, 7]);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.setLineDash([]);
  const head = Math.max(10, lw * 2.9);
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - head * Math.cos(ang - 0.42), y2 - head * Math.sin(ang - 0.42));
  ctx.lineTo(x2 - head * Math.cos(ang + 0.42), y2 - head * Math.sin(ang + 0.42));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawPulseRing(ctx, x, y, phase, color, baseR = 11, spread = 24) {
  const u = (phase % 1.4) / 1.4;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha = (1 - u) * 0.85;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(x, y, baseR + u * spread, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawMapPinCanvas(ctx, x, y, color, hovered = false) {
  const d = 21;
  const r = hovered ? 12.5 : 11;
  const beta = Math.acos(r / d);
  ctx.save();
  // Subtle ground shadow
  ctx.fillStyle = 'rgba(20,36,54,0.24)';
  ctx.beginPath();
  ctx.ellipse(x, y + 2, 8, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  // Tangent teardrop pin whose tip touches (x, y)
  ctx.fillStyle = color;
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(x, y - d, r, Math.PI / 2 + beta, Math.PI * 2 + Math.PI / 2 - beta, false);
  ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Inner white dot
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(x, y - d, hovered ? 4.8 : 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCamPinCanvas(ctx, x, y, accent, isActive = false, isHovered = false, phase = 0, showLiveDot = true) {
  const r = (isActive || isHovered) ? 13 : 11.5;
  ctx.save();
  if (isActive || isHovered) {
    drawPulseRing(ctx, x, y, phase * 1.35, accent, r + 1, 17);
  } else if (showLiveDot) {
    drawPulseRing(ctx, x, y, phase * 0.55, accent, r + 1, 10);
  }
  // Subtle ground shadow
  ctx.fillStyle = 'rgba(15,23,42,0.28)';
  ctx.beginPath();
  ctx.ellipse(x, y + r + 1, r * 0.72, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();
  // Circular badge
  ctx.fillStyle = (isActive || isHovered) ? accent : '#0F172A';
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Crisp white video camera vector icon (body + right lens cone)
  const s = r / 11.5;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(x - 5.6 * s, y - 3.6 * s, 7.8 * s, 7.2 * s, 1.5 * s);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 2.4 * s, y - 1.5 * s);
  ctx.lineTo(x + 5.9 * s, y - 3.3 * s);
  ctx.lineTo(x + 5.9 * s, y + 3.3 * s);
  ctx.lineTo(x + 2.4 * s, y + 1.5 * s);
  ctx.closePath();
  ctx.fill();
  // Tiny live status dot on top-right rim
  if (showLiveDot) {
    const blink = 0.7 + 0.3 * Math.sin(phase * 4.2);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(x + r * 0.68, y - r * 0.68, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.globalAlpha = isActive ? 1 : blink;
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(x + r * 0.68, y - r * 0.68, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawDraftingSkyAndSnow(ctx, W, H, snowY, scroll, ridgeShift = 0) {
  const sky = ctx.createLinearGradient(0, 0, 0, snowY);
  sky.addColorStop(0, '#FFFFFF');
  sky.addColorStop(1, '#F3F7FC');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, snowY);

  // Subtle parallax alpine ridge ink line
  ctx.save();
  const ox = -((ridgeShift) % 960);
  ctx.strokeStyle = 'rgba(100,116,139,0.22)';
  ctx.lineWidth = 1.6;
  for (let rep = 0; rep < 2; rep++) {
    const bx = ox + rep * 960;
    ctx.beginPath();
    ctx.moveTo(bx, snowY - 95);
    ctx.lineTo(bx + 150, snowY - 175);
    ctx.lineTo(bx + 290, snowY - 115);
    ctx.lineTo(bx + 460, snowY - 210);
    ctx.lineTo(bx + 640, snowY - 130);
    ctx.lineTo(bx + 810, snowY - 180);
    ctx.lineTo(bx + 960, snowY - 95);
    ctx.stroke();
  }
  ctx.restore();

  // Groomed snow ground
  const sg = ctx.createLinearGradient(0, snowY, 0, H);
  sg.addColorStop(0, '#F8FBFF');
  sg.addColorStop(1, '#E6EEF7');
  ctx.fillStyle = sg;
  ctx.fillRect(0, snowY, W, H - snowY);

  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, snowY); ctx.lineTo(W, snowY); ctx.stroke();

  // Scrolling corduroy dashes
  ctx.strokeStyle = 'rgba(71,85,105,0.2)';
  ctx.lineWidth = 1.4;
  const step = 64;
  const off = ((scroll % step) + step) % step;
  for (let y = snowY + 14; y < H; y += 20) {
    const rowShift = ((y - snowY) * 1.4 + off) % step;
    for (let x = -step; x < W + step; x += step) {
      ctx.beginPath();
      ctx.moveTo(x - rowShift, y);
      ctx.lineTo(x - rowShift + 26, y);
      ctx.stroke();
    }
  }
}

function stepParticles(arr, dt, spawnFn, ctx) {
  if (spawnFn) spawnFn();
  for (let i = arr.length - 1; i >= 0; i--) {
    const pt = arr[i];
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    if (pt.g) pt.vy += pt.g * dt;
    pt.life -= dt * (pt.decay || 1.4);
    if (pt.life <= 0) { arr.splice(i, 1); continue; }
    ctx.save();
    ctx.globalAlpha = Math.max(0, pt.life * (pt.alpha || 0.85));
    ctx.fillStyle = pt.color || '#E2ECF7';
    ctx.strokeStyle = pt.stroke || 'rgba(51,65,85,0.45)';
    ctx.lineWidth = pt.stroke ? 0.9 : 0;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
    ctx.fill();
    if (pt.stroke) ctx.stroke();
    ctx.restore();
  }
}

