/* ================= 05: GEAR CALC ================= */
function updateGearCalc() {
  const h = Number(document.getElementById('heightRange').value);
  const f = Number(document.getElementById('footRange').value);
  document.getElementById('heightVal').textContent = `${h} cm`;
  document.getElementById('footVal').textContent = `${f.toFixed(1)} cm`;
  const pole = Math.round((h * 0.68) / 5) * 5;
  document.getElementById('calcSki').textContent = `${h - 15}–${h - 10} cm`;
  document.getElementById('calcBoot').textContent = `${f.toFixed(1)} cm`;
  document.getElementById('calcPole').textContent = `${pole} cm`;
}

/* ================= 06: FATIGUE CURVE ================= */
function fatigueRisk(mins) {
  const h = 8.5 + mins / 60;
  let risk = 18;
  if (h < 12) risk = 20 + (h - 8.5) * 11;
  else if (h < 13) risk = 58 - (h - 12) * 18;
  else if (h <= 14.5) risk = 40 + Math.pow((h - 13) / 1.5, 1.3) * 52;
  else risk = 92 - (h - 14.5) * 5;
  return Math.max(15, Math.min(96, risk));
}

function formatClock(mins) {
  const total = 8 * 60 + 30 + mins;
  const hh = String(Math.floor(total / 60)).padStart(2, '0');
  const mm = String(total % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

function toggleFatiguePlay() {
  state.fatiguePlaying = !state.fatiguePlaying;
  updatePlayButtons();
}

function updateFatigue() {
  const mins = Number(document.getElementById('timeRange').value);
  const clock = formatClock(mins);
  document.getElementById('timeVal').textContent = clock;
  const risk = fatigueRisk(mins);
  const status = document.getElementById('fatigueStatus');

  if (mins >= 300 && mins <= 390) {
    status.className = 'info-box danger';
    status.innerHTML = `<p><strong>${clock} — ${t('⚠ 疲労・膝怪我リスク ピーク帯', '⚠ Peak Fatigue & Knee Injury Window')}</strong>: ${t('14時前後は筋力と集中力が落ち、後傾転倒で靭帯を痛めやすい時間帯。15時撤退ラインを意識し、疲れたら迷わず終了しましょう。', 'Around 14:00 fatigue drives backseat falls and knee injuries. Honor the 15:00 cutoff line.')}</p>`;
  } else if (mins > 390) {
    status.className = 'info-box warn';
    status.innerHTML = `<p><strong>${clock} — ${t('15時撤退ライン通過', 'Past 15:00 Cutoff Line')}</strong>: ${t('初心者はここで切り上げ、水分補給・温泉・アフタースキーへ切り替えるのが最も安全で翌日も快適です。', 'Smart beginners wrap up here for hydration, onsen recovery, and Apres-ski.')}</p>`;
  } else if (mins >= 210 && mins < 270) {
    status.className = 'info-box primary';
    status.innerHTML = `<p><strong>${clock} — ${t('長めの昼食＆水分・電解質補給', 'Unhurried Lunch & Hydration')}</strong>: ${t('昼食時の飲酒は厳禁。炭水化物と電解質を補給して午後の集中力を回復します。', 'No alcohol at lunch. Refuel with carbs and electrolytes for safe afternoon turns.')}</p>`;
  } else {
    status.className = 'info-box ideal';
    status.innerHTML = `<p><strong>${clock} — ${t('良好な集中ゾーン（1.5〜2時間ごとに小休憩）', 'Fresh Focus Zone (Take breaks every 1.5–2h)')}</strong>: ${t('足裏中央・腰高・両手前の3点管理を意識し、基礎ターンを固めましょう。', 'Lock in your 3-point balance anchor while legs are fresh.')}</p>`;
  }

  const svg = document.getElementById('fatigueSvg');
  const padL = 56, padR = 24, padT = 26, padB = 34;
  const w = 740 - padL - padR, h = 240 - padT - padB;
  const xOf = m => padL + (m / 480) * w;
  const yOf = r => padT + h - (r / 100) * h;

  let d = '';
  for (let m = 0; m <= 480; m += 15) {
    d += `${m === 0 ? 'M' : 'L'}${xOf(m).toFixed(1)},${yOf(fatigueRisk(m)).toFixed(1)} `;
  }
  const area = `${d} L${xOf(480)},${yOf(0)} L${xOf(0)},${yOf(0)} Z`;
  const cx = xOf(mins), cy = yOf(risk);

  svg.innerHTML = `
    <defs>
      <pattern id="dangerHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="8" height="8" fill="#FDF0EC"/>
        <line x1="0" y1="0" x2="0" y2="8" stroke="#F4B7A7" stroke-width="2"/>
      </pattern>
    </defs>
    ${[25, 50, 75].map(r => `<line x1="${padL}" y1="${yOf(r)}" x2="${padL+w}" y2="${yOf(r)}" stroke="#E2E8F0" stroke-width="1" stroke-dasharray="3 4"/>`).join('')}
    <rect x="${xOf(300)}" y="${padT}" width="${xOf(390) - xOf(300)}" height="${h}" fill="url(#dangerHatch)"/>
    <text x="${(xOf(300)+xOf(390))/2}" y="${padT+15}" fill="#DF4A26" font-size="11" font-weight="700" text-anchor="middle">${t('14時ピーク帯', '14:00 Peak')}</text>
    <line x1="${xOf(390)}" y1="${padT}" x2="${xOf(390)}" y2="${padT+h}" stroke="#C97A10" stroke-width="2" stroke-dasharray="5 4"/>
    <text x="${xOf(390)+6}" y="${padT+30}" fill="#C97A10" font-size="10.5" font-weight="700">${t('15:00 撤退目安', '15:00 Cutoff')}</text>
    <line x1="${padL}" y1="${padT+h}" x2="${padL+w}" y2="${padT+h}" stroke="#475569" stroke-width="1.6"/>
    <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT+h}" stroke="#475569" stroke-width="1.6"/>
    <path d="${area}" fill="#2563A6" opacity="0.1"/>
    <path d="${d}" fill="none" stroke="#142436" stroke-width="3"/>
    <line x1="${cx}" y1="${padT}" x2="${cx}" y2="${padT+h}" stroke="#DF4A26" stroke-width="1.5" stroke-dasharray="4 3"/>
    <circle cx="${cx}" cy="${cy}" r="11" fill="none" stroke="#DF4A26" stroke-width="2" class="pulse-ring"/>
    <circle cx="${cx}" cy="${cy}" r="7.5" fill="#DF4A26" stroke="#FFFFFF" stroke-width="2"/>
    <text x="${padL - 8}" y="${padT + 10}" fill="#475569" font-size="10.5" font-weight="700" text-anchor="end">${t('高', 'High')}</text>
    <text x="${padL - 8}" y="${padT + h}" fill="#475569" font-size="10.5" font-weight="700" text-anchor="end">${t('低', 'Low')}</text>
    ${[0, 120, 210, 330, 390, 480].map(m => `<text x="${xOf(m)}" y="${padT+h+20}" fill="#334155" font-size="11" font-weight="600" text-anchor="middle">${formatClock(m)}</text>`).join('')}
  `;
}

/* ================= 07: MUSCLE SORENESS ANATOMY (LIVING BIOMECHANICAL PLATE) ================= */
function setDomsMode(mode) {
  state.domsMode = mode;
  document.getElementById('domsSkeletalBtn').className = 'pill-btn' + (mode === 'skeletal' ? ' active-ideal' : '');
  document.getElementById('domsBackBtn').className = 'pill-btn' + (mode === 'backseat' ? ' active-warn' : '');
  renderDoms(0);
}

function renderDoms(dt) {
  state.domsPhase += dt;
  const ph = state.domsPhase;
  const isSk = state.domsMode === 'skeletal';
  const c = document.getElementById('domsCanvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;

  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W, H);
  // Subtle scientific plate border lines
  ctx.strokeStyle = 'rgba(148,163,184,0.22)'; ctx.lineWidth = 1.2;
  ctx.strokeRect(18, 18, W - 36, H - 36);

  const sp = SPRITES.doms;
  if (spriteReady(sp)) {
    ctx.save();
    if (isSk) {
      const flex = Math.sin(ph * 2.4) * 3.5;
      ctx.translate(480, 476);
      ctx.scale(1, 1 + Math.sin(ph * 2.4) * 0.014);
      ctx.drawImage(sp, -480, -476 + flex * 0.5, W, H);
    } else {
      // Fatigued eccentric leg sag + subtle muscular quiver
      const quiver = Math.sin(ph * 32) * 1.4;
      const sag = Math.sin(ph * 2.2) * 4;
      ctx.translate(465 + quiver, 470);
      ctx.rotate(-0.045 + Math.sin(ph * 2.2) * 0.015);
      ctx.drawImage(sp, -465, -470 + sag, W, H);
    }
    ctx.restore();
  }

  if (isSk) {
    // Streaming emerald load beads along hip -> knee -> ankle
    const pts = [[426, 134], [566, 240], [538, 432]];
    ctx.save();
    ctx.strokeStyle = '#158056'; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.setLineDash([12, 8]);
    ctx.lineDashOffset = -ph * 55;
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); ctx.lineTo(pts[1][0], pts[1][1]); ctx.lineTo(pts[2][0], pts[2][1]); ctx.stroke();
    ctx.restore();
    for (const [x, y] of pts) {
      ctx.fillStyle = '#158056'; ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3; ctx.stroke();
    }
    drawPillCanvas(ctx, 250, 62, t('✓ 骨格支持：骨の柱で体重を伝達', '✓ Skeletal Support: Bones Carry Load'), '#158056', 'center', 17.5);
    drawPillCanvas(ctx, 760, 194, t('大腿四頭筋ストレス：低', 'Quad Strain: LOW'), '#158056', 'center', 16.5);
    drawPillCanvas(ctx, 756, 404, t('ブーツへ垂直に荷重', 'Load stacks into boot'), '#2563A6', 'center', 16);
  } else {
    // Pulsing eccentric quadriceps strain wave glow
    const pulseA = 0.22 + 0.14 * Math.sin(ph * 6);
    ctx.save();
    ctx.translate(496, 166);
    ctx.rotate(34 * Math.PI / 180);
    ctx.fillStyle = `rgba(223,74,38,${pulseA})`;
    ctx.strokeStyle = '#DF4A26'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, 0, 82, 32, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
    drawPulseRing(ctx, 496, 166, ph * 1.9, '#DF4A26', 18, 36);
    drawPulseRing(ctx, 560, 240, ph * 1.4, '#C97A10', 14, 24);
    drawPillCanvas(ctx, 265, 62, t('⚠ 後傾：大腿四頭筋が常時ブレーキ', '⚠ Backseat: Constant Quad Braking'), '#DF4A26', 'center', 17.5);
    drawPillCanvas(ctx, 765, 160, t('ブレーキ負荷 最大!', 'Quad Braking Load MAX!'), '#DF4A26', 'center', 16);
    drawPillCanvas(ctx, 760, 254, t('膝関節への負担も上昇', 'Knee joint stress rises'), '#C97A10', 'center', 15.5);
  }
}

/* ================= 07B: FOOT SOLE & ARCH PAIN (BOOT CUTAWAY & SOLE MAP) ================= */
function setFootPainMode(mode) {
  state.footPainMode = mode;
  const btns = {
    ideal: ['footIdealBtn', ' active-ideal'],
    claw: ['footClawBtn', ' active-warn'],
    buckle: ['footBuckleBtn', ' active-warn'],
    arch: ['footArchBtn', ' active-warn']
  };
  Object.entries(btns).forEach(([k, [id, cls]]) => {
    const el = document.getElementById(id);
    if (el) el.className = 'pill-btn' + (k === mode ? cls : '');
  });
  renderFootPain(0);
}

function updateFootPainInfo() {
  const m = state.footPainMode;
  const badge = document.getElementById('footPainBadge');
  const readout = document.getElementById('footPainReadout');
  if (!badge || !readout) return;

  const cfg = {
    ideal: {
      badgeCls: 'tag tag-ideal',
      badgeJa: '理想',
      badgeEn: 'IDEAL',
      boxCls: 'info-box ideal',
      titleJa: '脱力した足指 × 立体中敷き × 締め分け',
      titleEn: 'Relaxed Toes × Arch Support × Split Buckles',
      bodyJa: '上2つのバックルでかかとを固定し、下2つは軽く留めるだけ。立体中敷きが土踏まずを支え、足指の力みなしに血流もスムーズに保てます。',
      bodyEn: 'Upper 2 buckles anchor the heel while lower 2 stay light. A contoured insole supports the arch so toes stay flat and circulation flows smoothly.',
      tension: 18, tensionColor: 'var(--ideal)',
      flow: 95, flowColor: 'var(--ideal)',
      support: 92, supportColor: 'var(--ideal)'
    },
    claw: {
      badgeCls: 'tag tag-danger',
      badgeJa: '足指力み',
      badgeEn: 'TOE CLAW',
      boxCls: 'info-box danger',
      titleJa: '原因①：靴の中で足指が「グー握り」になる',
      titleEn: 'Cause 1: Continuous Toe-Clawing Inside Loose Boots',
      bodyJa: '大きすぎるブーツや後傾姿勢による不安で、足指がずっと中敷きを掴み続けます。<strong>対策：</strong>実寸サイズへ交換し、滑走中は指を平らにしてすねをブーツ前面へ預けます。',
      bodyEn: 'Oversized boots or tense backseat posture force toes to clench the footbed nonstop. <strong>Fix:</strong> Switch to true-to-size boots, relax toes flat, and rest shins gently on the tongues.',
      tension: 92, tensionColor: 'var(--accent)',
      flow: 52, flowColor: 'var(--warn)',
      support: 38, supportColor: 'var(--accent)'
    },
    buckle: {
      badgeCls: 'tag tag-warn',
      badgeJa: '甲の圧迫',
      badgeEn: 'TIGHT BUCKLE',
      boxCls: 'info-box warn',
      titleJa: '原因②：甲バックル（下2つ）の締めすぎ',
      titleEn: 'Cause 2: Over-Tightened Lower Instep Buckles',
      bodyJa: '甲を強く押し潰すと土踏まずが圧迫され、血管が狭まり足先が冷え・しびれ・痛みに。<strong>対策：</strong>下2つは軽く留め、靴下はスキー専用1枚だけ。リフトでは下2つを外します。',
      bodyEn: 'Cranking lower buckles crushes the arch and restricts blood flow, triggering cold toes, numbness, and ache. <strong>Fix:</strong> Keep lower 2 light, wear one ski sock, and unbuckle on lifts.',
      tension: 76, tensionColor: 'var(--warn)',
      flow: 22, flowColor: 'var(--accent)',
      support: 48, supportColor: 'var(--warn)'
    },
    arch: {
      badgeCls: 'tag tag-danger',
      badgeJa: 'アーチ崩れ',
      badgeEn: 'ARCH COLLAPSE',
      boxCls: 'info-box danger',
      titleJa: '原因③：薄い平らな中敷きでアーチが潰れる',
      titleEn: 'Cause 3: Arch Collapse on Flat Rental Insoles',
      bodyJa: '体重とターン圧がかかるたびに土踏まずが平らに潰れ、かかと〜足指の付け根が引き伸ばされます。<strong>対策：</strong>立体中敷き（インソール）を入れ、幅が窮屈なら幅広モデルへ交換。',
      bodyEn: 'Turning forces flatten an unsupported arch and stretch the sole tissues heel-to-ball. <strong>Fix:</strong> Add an arch-support ski insole and request a wider shell if edges pinch.',
      tension: 88, tensionColor: 'var(--accent)',
      flow: 64, flowColor: 'var(--warn)',
      support: 24, supportColor: 'var(--accent)'
    }
  }[m];

  badge.className = cfg.badgeCls;
  badge.textContent = t(cfg.badgeJa, cfg.badgeEn);
  readout.className = cfg.boxCls;
  readout.innerHTML = `<h3>${t(cfg.titleJa, cfg.titleEn)}</h3><p>${t(cfg.bodyJa, cfg.bodyEn)}</p>`;

  const setBar = (pctId, barId, val, col) => {
    const pEl = document.getElementById(pctId);
    const bEl = document.getElementById(barId);
    if (pEl) pEl.textContent = `${val}%`;
    if (bEl) { bEl.style.width = `${val}%`; bEl.style.background = col; }
  };
  setBar('footTensionPct', 'footTensionBar', cfg.tension, cfg.tensionColor);
  setBar('footFlowPct', 'footFlowBar', cfg.flow, cfg.flowColor);
  setBar('footSupportPct', 'footSupportBar', cfg.support, cfg.supportColor);
}

function renderFootPain(dt) {
  if (dt === 0) updateFootPainInfo();
  state.footPainPhase += dt;
  const ph = state.footPainPhase;
  const m = state.footPainMode;
  const c = document.getElementById('footPainCanvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;

  // Drafting background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(148,163,184,0.22)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(18, 18, W - 36, H - 36);

  // Subtle drafting tick grid in cutaway area
  ctx.save();
  ctx.strokeStyle = 'rgba(148,163,184,0.10)';
  ctx.lineWidth = 1;
  for (let gx = 60; gx < 650; gx += 40) {
    ctx.beginPath(); ctx.moveTo(gx, 78); ctx.lineTo(gx, 470); ctx.stroke();
  }
  for (let gy = 100; gy < 470; gy += 40) {
    ctx.beginPath(); ctx.moveTo(40, gy); ctx.lineTo(648, gy); ctx.stroke();
  }
  ctx.restore();

  const pulse = 0.5 + 0.5 * Math.sin(ph * 4.2);

  // Top headline pill (centered over left cutaway panel)
  if (m === 'ideal') {
    drawPillCanvas(ctx, 342, 50, t('✓ 理想：脱力した足指 ＋ 立体中敷き ＋ 締め分け', '✓ Ideal: Relaxed Toes + Arch Support + Split Buckles'), '#158056', 'center', 15);
  } else if (m === 'claw') {
    drawPillCanvas(ctx, 342, 50, t('⚠ 原因①：ゆるい靴で足指がグー握り・土踏まずが攣る', '⚠ Cause 1: Toe-Clawing Inside Loose Boots'), '#DF4A26', 'center', 15);
  } else if (m === 'buckle') {
    drawPillCanvas(ctx, 342, 50, t('⚠ 原因②：甲バックル（下2つ）の締めすぎで血流悪化', '⚠ Cause 2: Tight Lower Buckles Block Blood Flow'), '#C97A10', 'center', 15);
  } else {
    drawPillCanvas(ctx, 342, 50, t('⚠ 原因③：薄い平らな中敷きで土踏まずが潰れる', '⚠ Cause 3: Arch Collapse on Flat Rental Insole'), '#DF4A26', 'center', 15);
  }

  // ---- 1. SKI & BINDING PLATE ----
  ctx.save();
  // Ski shadow
  ctx.fillStyle = 'rgba(20,36,54,0.08)';
  ctx.beginPath();
  ctx.ellipse(342, 463, 258, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Ski profile (ending left of right inset card at x=664)
  ctx.fillStyle = '#E2E8F0';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(74, 444);
  ctx.lineTo(568, 444);
  ctx.quadraticCurveTo(612, 444, 636, 418);
  ctx.lineTo(641, 424);
  ctx.quadraticCurveTo(615, 456, 568, 456);
  ctx.lineTo(74, 456);
  ctx.quadraticCurveTo(62, 455, 62, 448);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Binding blocks
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.roundRect(114, 422, 62, 22, 4);
  ctx.roundRect(496, 422, 52, 22, 4);
  ctx.fill();
  ctx.fillStyle = '#64748B';
  ctx.fillRect(140, 416, 26, 8);
  ctx.fillRect(498, 416, 22, 8);
  ctx.restore();

  // ---- 2. SKI BOOT CUTAWAY SHELL ----
  const bootPath = (c2) => {
    c2.beginPath();
    c2.moveTo(160, 422);
    c2.lineTo(516, 422);
    c2.quadraticCurveTo(540, 422, 540, 392);
    c2.quadraticCurveTo(540, 366, 508, 352);
    c2.lineTo(408, 322);
    c2.quadraticCurveTo(344, 294, 314, 250);
    c2.lineTo(318, 136);
    c2.lineTo(278, 130);
    c2.lineTo(162, 150);
    c2.lineTo(148, 264);
    c2.quadraticCurveTo(148, 336, 152, 368);
    c2.quadraticCurveTo(146, 404, 160, 422);
    c2.closePath();
  };

  ctx.save();
  bootPath(ctx);
  ctx.fillStyle = 'rgba(226,232,240,0.42)';
  ctx.fill();
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Cutaway inner liner border
  ctx.strokeStyle = 'rgba(100,116,139,0.42)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(168, 158);
  ctx.lineTo(158, 264);
  ctx.quadraticCurveTo(158, 364, 166, 408);
  ctx.lineTo(510, 408);
  ctx.quadraticCurveTo(526, 406, 526, 386);
  ctx.quadraticCurveTo(526, 370, 502, 360);
  ctx.lineTo(402, 330);
  ctx.quadraticCurveTo(334, 300, 304, 250);
  ctx.lineTo(306, 144);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // ---- 3. INSOLE (CONTOURED VS FLAT RENTAL) ----
  ctx.save();
  if (m === 'ideal') {
    ctx.fillStyle = 'rgba(37,99,166,0.22)';
    ctx.strokeStyle = '#2563A6';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(168, 410);
    ctx.lineTo(506, 410);
    ctx.lineTo(506, 400);
    ctx.lineTo(406, 400);
    // Contoured arch cradle hugging midfoot
    ctx.quadraticCurveTo(328, 356, 256, 398);
    ctx.quadraticCurveTo(212, 402, 178, 394);
    ctx.lineTo(168, 392);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Label arrow pointing to arch support from below/right
    ctx.fillStyle = '#1D4F85';
    ctx.font = '700 12.5px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(t('立体アーチ支持', 'Arch cradle'), 328, 405);
  } else {
    ctx.fillStyle = '#E2E8F0';
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(168, 402, 338, 8, 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // ---- 4. ANATOMICAL FOOT & LOWER LEG ----
  const fx = m === 'claw' ? 14 : 0;
  const heelLift = m === 'claw' ? (-10 - Math.sin(ph * 3.0) * 3.5) : 0;
  const quiver = m === 'claw' ? Math.sin(ph * 26) * 1.4 : 0;
  const archSag = m === 'arch' ? (Math.sin(ph * 3.2) * 3.0) : 0;
  const toeWiggle = m === 'ideal' ? Math.sin(ph * 2.6) * 2.4 : 0;
  const buckleDent = m === 'buckle' ? (7 + pulse * 3) : 0;

  // Heel-lift gap indicator in claw mode
  if (m === 'claw') {
    ctx.save();
    ctx.fillStyle = `rgba(201,122,16,${(0.18 + 0.14 * pulse).toFixed(2)})`;
    ctx.strokeStyle = '#C97A10';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.roundRect(164, 376, 18, 26, 4);
    ctx.roundRect(178, 392, 62, 10, 3);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Arch underside y coordinate (midfoot x ~328)
  const archTopY = m === 'ideal' ? 372
    : m === 'claw' ? 364 + quiver * 0.4
    : m === 'buckle' ? 386
    : 398 + archSag * 0.4;

  // Toes profile points
  const toeKnuckleX = 448 + fx;
  const toeKnuckleY = m === 'claw' ? 370 + quiver * 0.5 : 374 + buckleDent * 0.35;
  const toeTipX = m === 'claw' ? 488 + fx : m === 'arch' ? 504 : 496;
  const toeTipY = m === 'claw' ? 401 + quiver * 0.6 : m === 'arch' ? 397 : 390 + toeWiggle;

  // Foot soft-tissue silhouette
  ctx.save();
  const footGrad = ctx.createLinearGradient(200, 140, 500, 405);
  if (m === 'buckle') {
    footGrad.addColorStop(0, '#F8E3D8');
    footGrad.addColorStop(0.55, '#F0DDD5');
    footGrad.addColorStop(1, '#CFE2F5'); // chilled blood-starved toes
  } else {
    footGrad.addColorStop(0, '#FBE9E0');
    footGrad.addColorStop(1, '#F5D5C4');
  }
  ctx.fillStyle = footGrad;
  ctx.strokeStyle = '#7C5342';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(192 + fx, 144);
  ctx.lineTo(186 + fx, 286);
  ctx.quadraticCurveTo(176 + fx, 336, 174 + fx, 368 + heelLift);
  ctx.quadraticCurveTo(178 + fx, 398 + heelLift, 214 + fx, 400 + heelLift);
  ctx.lineTo(240 + fx, 400 + heelLift);
  // Arch curve along underside of foot
  ctx.quadraticCurveTo(324 + fx, archTopY, 396 + fx, 400);
  // Ball & toe sole
  if (m === 'claw') {
    ctx.quadraticCurveTo(426 + fx, 400, 444 + fx, 391);
    ctx.quadraticCurveTo(466 + fx, 386, toeTipX, toeTipY);
    ctx.quadraticCurveTo(494 + fx, 382, toeKnuckleX, toeKnuckleY);
  } else {
    ctx.lineTo(468 + fx, 400);
    ctx.quadraticCurveTo(toeTipX + 8, 400, toeTipX, toeTipY);
    ctx.quadraticCurveTo(toeTipX - 18, 370 + buckleDent * 0.4, toeKnuckleX, toeKnuckleY);
  }
  // Instep top surface (compressed in buckle mode)
  ctx.quadraticCurveTo(372 + fx, 326 + buckleDent * 2.2, 294 + fx, 276);
  ctx.lineTo(286 + fx, 140);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Subtle tibia + talus + arch bone sketch for scientific cutaway aesthetic
  ctx.strokeStyle = 'rgba(100,90,82,0.45)';
  ctx.fillStyle = 'rgba(255,250,240,0.72)';
  ctx.lineWidth = 1.6;
  // Tibia shaft
  ctx.beginPath();
  ctx.moveTo(242 + fx, 142);
  ctx.lineTo(266 + fx, 142);
  ctx.lineTo(266 + fx, 304);
  ctx.quadraticCurveTo(252 + fx, 320, 236 + fx, 308);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Calcaneus (heel) -> midfoot arch -> 1st metatarsal bone beam
  const archBoneY = m === 'ideal' ? 344 : m === 'claw' ? 338 : m === 'buckle' ? 356 : 368 + archSag * 0.4;
  ctx.beginPath();
  ctx.moveTo(192 + fx, 366 + heelLift);
  ctx.lineTo(234 + fx, 362 + heelLift);
  ctx.lineTo(318 + fx, archBoneY);
  ctx.lineTo(418 + fx, 378);
  ctx.lineTo(414 + fx, 391);
  ctx.lineTo(316 + fx, archBoneY + 14);
  ctx.lineTo(232 + fx, 386 + heelLift);
  ctx.lineTo(194 + fx, 384 + heelLift);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Toe phalanx sketch
  ctx.beginPath();
  ctx.moveTo(426 + fx, 380);
  if (m === 'claw') {
    ctx.lineTo(454 + fx, 375);
    ctx.lineTo(478 + fx, 395 + quiver * 0.5);
    ctx.lineTo(472 + fx, 402 + quiver * 0.5);
    ctx.lineTo(448 + fx, 386);
    ctx.lineTo(424 + fx, 392);
  } else {
    ctx.lineTo(484 + fx, 384 + toeWiggle * 0.6);
    ctx.lineTo(482 + fx, 394 + toeWiggle * 0.6);
    ctx.lineTo(424 + fx, 392);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // ---- 5. PLANTAR FASCIA / SOLE TENDON BAND ----
  ctx.save();
  const fasciaColor = m === 'ideal' ? '#158056' : m === 'buckle' ? '#C97A10' : '#DF4A26';
  ctx.strokeStyle = fasciaColor;
  ctx.lineWidth = m === 'ideal' ? 4.5 : 6.0;
  ctx.lineCap = 'round';
  if (m === 'ideal') ctx.setLineDash([8, 5]);
  ctx.beginPath();
  ctx.moveTo(222 + fx, 392 + heelLift);
  ctx.quadraticCurveTo(320 + fx, (m === 'arch' ? 397 + archSag * 0.3 : m === 'claw' ? 378 : 386), 416 + fx, 394);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Mode-specific dynamic anatomy overlays
  if (m === 'claw') {
    drawPulseRing(ctx, 330 + fx, 378, ph * 1.9, '#DF4A26', 14, 28);
    drawPulseRing(ctx, 472 + fx, 390, ph * 2.1 + 0.5, '#DF4A26', 11, 22);
    // Amber heel-lift label just left of heel pocket
    ctx.save();
    ctx.fillStyle = '#B45309';
    ctx.font = '700 13px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(t('かかと浮き!', 'Heel gap!'), 140, 390);
    ctx.restore();
  } else if (m === 'buckle') {
    // Red pinch gate over instep
    ctx.save();
    ctx.strokeStyle = `rgba(223,74,38,${(0.6 + 0.4 * pulse).toFixed(2)})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(356, 304);
    ctx.lineTo(350, 344);
    ctx.stroke();
    ctx.fillStyle = `rgba(56,189,248,${(0.24 + 0.14 * pulse).toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(470, 384, 34, 18, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    drawPulseRing(ctx, 368, 326, ph * 2.0, '#DF4A26', 12, 26);
    // Chilled toes indicator
    ctx.save();
    ctx.fillStyle = '#0369A1';
    ctx.font = '700 12.5px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(t('冷え・しびれ', 'Cold / numb'), 548, 382);
    ctx.restore();
  } else if (m === 'arch') {
    // Pulsing downward body load arrow from tibia onto midfoot arch
    const arrowBob = Math.sin(ph * 3.2) * 5;
    drawArrowCanvas(ctx, 296, 206 + arrowBob, 314, 322 + arrowBob, '#DF4A26', 5);
    // Opposing horizontal stretch arrows along plantar fascia
    drawArrowCanvas(ctx, 292, 392, 232, 392, '#DF4A26', 3.6);
    drawArrowCanvas(ctx, 356, 392, 412, 392, '#DF4A26', 3.6);
    drawPulseRing(ctx, 324, 388, ph * 1.8, '#DF4A26', 14, 30);
  }

  // ---- 6. ANIMATED BLOOD-FLOW BEADS ----
  const flowPts = [
    [272 + fx, 168],
    [278 + fx, 232],
    [290 + fx, 282],
    [342 + fx, 318 + buckleDent * 0.7],
    [406 + fx, 348 + buckleDent * 0.6],
    [462 + fx, 376]
  ];
  const sampleFlow = (u) => {
    const seg = flowPts.length - 1;
    const pos = Math.max(0, Math.min(0.999, u)) * seg;
    const i = Math.floor(pos), f = pos - i;
    return [
      flowPts[i][0] + (flowPts[i + 1][0] - flowPts[i][0]) * f,
      flowPts[i][1] + (flowPts[i + 1][1] - flowPts[i][1]) * f
    ];
  };
  ctx.save();
  const nBeads = m === 'buckle' ? 9 : 8;
  for (let i = 0; i < nBeads; i++) {
    let u = (i / nBeads + ph * (m === 'ideal' ? 0.34 : m === 'buckle' ? 0.24 : 0.22)) % 1;
    let alpha = 0.92;
    let r = 5.0;
    let col = '#2563A6';
    if (m === 'buckle') {
      if (u > 0.50 && u < 0.62) {
        u = 0.51 + Math.sin(ph * 18 + i) * 0.015;
        col = '#DF4A26';
        r = 5.5;
      } else if (u >= 0.62) {
        // Very few pale beads sneak past
        if (i % 3 !== 0) continue;
        col = '#93C5FD';
        alpha = 0.5;
        r = 3.6;
      }
    } else if (m === 'claw' && u > 0.55) {
      col = '#C97A10';
      alpha = 0.78;
    }
    const [bx, by] = sampleFlow(u);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(bx, by, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
  ctx.restore();

  // ---- 7. FOUR BUCKLES ON SHELL EXTERIOR ----
  const buckles = [
    { num: '④', x: 314, y: 174, ang: 0.14, upper: true },
    { num: '③', x: 306, y: 234, ang: 0.12, upper: true },
    { num: '②', x: 374, y: 306, ang: 0.56, upper: false },
    { num: '①', x: 458, y: 338, ang: 0.36, upper: false }
  ];
  buckles.forEach(b => {
    const isTightBad = m === 'buckle' && !b.upper;
    const isLooseBad = m === 'claw' && b.upper;
    const isSnugGood = m === 'ideal' && b.upper;
    const col = isTightBad ? '#DF4A26' : isSnugGood ? '#158056' : isLooseBad ? '#C97A10' : '#2563A6';
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.ang);
    ctx.fillStyle = isTightBad ? 'rgba(223,74,38,0.22)' : '#FFFFFF';
    ctx.strokeStyle = col;
    ctx.lineWidth = isTightBad ? 3.2 : 2.5;
    ctx.beginPath();
    ctx.roundRect(-20, -8, 40, 16, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Number badge offset cleanly away from buckle & compression arrows
    ctx.save();
    ctx.fillStyle = col;
    ctx.font = '800 15px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(b.num, b.x + (b.upper ? 34 : (isTightBad ? 32 : 14)), b.y - (b.upper ? 0 : (isTightBad ? 20 : 22)));
    ctx.restore();

    // Downward compression arrows on lower 2 buckles in tight buckle mode
    if (isTightBad) {
      const push = Math.sin(ph * 5) * 4;
      drawArrowCanvas(ctx, b.x + 12, b.y - 54 + push, b.x + 2, b.y - 12 + push, '#DF4A26', 4.2);
    }
  });

  // ---- 8. CONTEXTUAL CALLOUT PILL (TOP-RIGHT OF BOOT, SAFE ZONE) ----
  if (m === 'ideal') {
    ctx.save();
    ctx.strokeStyle = 'rgba(21,128,86,0.65)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(432, 148); ctx.lineTo(354, 210); ctx.stroke();
    ctx.restore();
    drawPillCanvas(ctx, 496, 128, t('上2つ固定・下2つは軽く', 'Upper 2 snug · Lower 2 light'), '#158056', 'center', 13.5);
  } else if (m === 'claw') {
    ctx.save();
    ctx.strokeStyle = 'rgba(201,122,16,0.65)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(426, 148); ctx.lineTo(354, 210); ctx.stroke();
    ctx.restore();
    drawPillCanvas(ctx, 496, 128, t('ゆるい靴 → かかとが浮く', 'Loose boot → Heel lifts'), '#C97A10', 'center', 13.5);
  } else if (m === 'buckle') {
    ctx.save();
    ctx.strokeStyle = 'rgba(223,74,38,0.65)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(476, 148); ctx.lineTo(416, 240); ctx.stroke();
    ctx.restore();
    drawPillCanvas(ctx, 496, 128, t('下2つの締めすぎで圧迫', 'Lower 2 crush instep'), '#DF4A26', 'center', 13.5);
  } else {
    ctx.save();
    ctx.strokeStyle = 'rgba(223,74,38,0.65)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(442, 146); ctx.lineTo(382, 204); ctx.lineTo(306, 204); ctx.stroke();
    ctx.restore();
    drawPillCanvas(ctx, 496, 128, t('体重が薄い中敷きを直撃', 'Weight flattens thin insole'), '#DF4A26', 'center', 13.5);
  }

  // ---- 9. BOTTOM OUTCOME PILL ----
  if (m === 'ideal') {
    drawPillCanvas(ctx, 344, 494, t('✓ 立体中敷き＋足指脱力で疲労・痛みを予防', '✓ Arch support + relaxed toes prevent ache'), '#158056', 'center', 14);
  } else if (m === 'claw') {
    drawPillCanvas(ctx, 344, 494, t('⚠ 指先の力み続けで土踏まずが攣りやすい', '⚠ Continuous toe-clenching cramps the arch'), '#DF4A26', 'center', 14);
  } else if (m === 'buckle') {
    drawPillCanvas(ctx, 344, 494, t('⚠ 圧迫＋冷えでじんじん痛む・しびれやすい', '⚠ Pressure + cold trigger ache & numbness'), '#C97A10', 'center', 14);
  } else {
    drawPillCanvas(ctx, 344, 494, t('⚠ 足裏が引き伸ばされ続け、かかと〜土踏まずに痛み', '⚠ Stretched sole tissues ache heel-to-arch'), '#DF4A26', 'center', 14);
  }

  // ---- 10. RIGHT INSET CARD: SOLE STRESS FOOTPRINT MAP ----
  const cardX = 664, cardY = 86, cardW = 264, cardH = 394;
  ctx.save();
  ctx.fillStyle = '#F8FBFF';
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#142436';
  ctx.font = '700 14.5px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(t('足裏ストレス分布', 'Sole Stress Map'), cardX + cardW / 2, cardY + 28);

  // Right-foot sole outline centered inside card
  const drawFootprint = (cx, cy) => {
    ctx.beginPath();
    // Heel bottom
    ctx.moveTo(cx - 26, cy + 124);
    // Outer (right) lateral border
    ctx.bezierCurveTo(cx + 22, cy + 124, cx + 44, cy + 92, cx + 44, cy + 44);
    ctx.bezierCurveTo(cx + 46, cy - 8, cx + 56, cy - 42, cx + 48, cy - 72);
    // Ball of foot curve to inner big-toe side
    ctx.bezierCurveTo(cx + 38, cy - 98, cx - 32, cy - 104, cx - 44, cy - 72);
    // Medial concave arch cutout (left side)
    ctx.bezierCurveTo(cx - 48, cy - 38, cx - 18, cy - 6, cx - 22, cy + 40);
    ctx.bezierCurveTo(cx - 26, cy + 78, cx - 50, cy + 124, cx - 26, cy + 124);
    ctx.closePath();
  };

  const fx0 = cardX + cardW / 2 + 2;
  const fy0 = cardY + 196;

  // Footprint base fill + clipped heat gradients
  ctx.save();
  drawFootprint(fx0, fy0);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.clip();

  const drawHeat = (hx, hy, r, rgb, a) => {
    const g = ctx.createRadialGradient(hx, hy, 2, hx, hy, r);
    g.addColorStop(0, `rgba(${rgb},${a.toFixed(2)})`);
    g.addColorStop(0.55, `rgba(${rgb},${(a * 0.48).toFixed(2)})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(hx, hy, r, 0, Math.PI * 2);
    ctx.fill();
  };

  if (m === 'ideal') {
    drawHeat(fx0 - 4, fy0 - 62, 50, '21,128,86', 0.58 + 0.1 * pulse);
    drawHeat(fx0 + 2, fy0 + 90, 44, '21,128,86', 0.55 + 0.1 * pulse);
    drawHeat(fx0 - 8, fy0 + 18, 36, '37,99,166', 0.25);
  } else if (m === 'claw') {
    drawHeat(fx0 - 2, fy0 - 70, 56, '223,74,38', 0.72 + 0.16 * pulse);
    drawHeat(fx0 - 6, fy0 + 14, 46, '223,74,38', 0.65 + 0.15 * pulse);
    drawHeat(fx0 + 2, fy0 + 90, 32, '201,122,16', 0.18);
  } else if (m === 'buckle') {
    drawHeat(fx0 + 2, fy0 - 10, 62, '223,74,38', 0.66 + 0.16 * pulse);
    drawHeat(fx0 - 2, fy0 - 78, 52, '56,189,248', 0.55 + 0.12 * pulse);
    drawHeat(fx0 + 2, fy0 + 88, 36, '201,122,16', 0.26);
  } else {
    drawHeat(fx0 - 12, fy0 + 14, 52, '223,74,38', 0.78 + 0.16 * pulse);
    drawHeat(fx0 - 12, fy0 + 62, 42, '223,74,38', 0.58 + 0.14 * pulse);
    drawHeat(fx0 - 10, fy0 - 38, 42, '201,122,16', 0.52 + 0.1 * pulse);
  }
  ctx.restore();

  // Footprint outline stroke
  drawFootprint(fx0, fy0);
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 2.0;
  ctx.stroke();

  // 5 distinct toes at top of footprint
  const toes = [
    { dx: -28, dy: -112, rx: 14, ry: 18, rot: -0.14 },
    { dx: -2, dy: -120, rx: 9.5, ry: 13.5, rot: -0.05 },
    { dx: 18, dy: -116, rx: 8.5, ry: 12.5, rot: 0.04 },
    { dx: 35, dy: -108, rx: 7.5, ry: 11, rot: 0.12 },
    { dx: 48, dy: -96, rx: 6.5, ry: 9.5, rot: 0.20 }
  ];
  toes.forEach(to => {
    ctx.save();
    ctx.translate(fx0 + to.dx, fy0 + to.dy);
    ctx.rotate(to.rot);
    ctx.fillStyle = m === 'claw' ? `rgba(223,74,38,${(0.45 + 0.25 * pulse).toFixed(2)})`
      : m === 'buckle' ? 'rgba(186,230,253,0.85)'
      : m === 'ideal' ? 'rgba(21,128,86,0.22)'
      : '#FFFFFF';
    ctx.strokeStyle = m === 'claw' ? '#DF4A26' : m === 'buckle' ? '#0284C7' : '#64748B';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, to.rx, to.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });

  // Arch stress band line inside sole map
  if (m === 'arch') {
    ctx.save();
    ctx.strokeStyle = '#DF4A26';
    ctx.lineWidth = 3.5;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(fx0 - 10, fy0 - 52);
    ctx.lineTo(fx0 - 14, fy0 + 78);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  } else if (m === 'buckle') {
    ctx.save();
    ctx.strokeStyle = '#DF4A26';
    ctx.lineWidth = 3.2;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(fx0 - 38, fy0 - 10);
    ctx.lineTo(fx0 + 48, fy0 - 10);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Caption inside bottom of card
  const capColor = m === 'ideal' ? '#158056' : m === 'buckle' ? '#C97A10' : '#DF4A26';
  ctx.fillStyle = capColor;
  ctx.font = '700 13px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
  ctx.textAlign = 'center';
  const capText = m === 'ideal'
    ? t('前後バランス均等・脱力 OK', 'Balanced sole · Relaxed toes')
    : m === 'claw'
    ? t('つま先・土踏まずに集中負荷', 'Heavy cramp: toes + arch')
    : m === 'buckle'
    ? t('甲の圧迫帯・足先が冷えやすい', 'Instep pinch · Cold toes')
    : t('土踏まず内側が引き伸ばされる', 'Medial arch stretches flat');
  ctx.fillText(capText, cardX + cardW / 2, cardY + 356);

  ctx.fillStyle = '#64748B';
  ctx.font = '500 11.5px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
  ctx.fillText(t('（右足の裏から見た図）', '(Right foot sole view)'), cardX + cardW / 2, cardY + 378);
  ctx.restore();
}

/* ================= 05B: PRE-TRIP & SLOPESIDE CHECKLIST ================= */
const CHECKLIST_STORAGE_KEY = 'ski101_checklist_v1';
const PACKING_ITEMS = [
  { id: 'helmet', ja: 'ヘルメット・曇り止めゴーグル・防水グローブ', en: 'Helmet, anti-fog goggles & waterproof gloves' },
  { id: 'sock', ja: 'スキー専用靴下（1枚のみ・タイツはブーツ外へ）', en: '1 pair of dedicated ski socks (tights outside boot)' },
  { id: 'bootfit', ja: 'ブーツは実寸ジャスト＆下2つゆるめ・上2つしっかり', en: 'True-to-size boots (lower 2 light, upper 2 snug)' },
  { id: 'din', ja: 'レンタル窓口で身長・体重・初心者を正直に申告', en: 'Honest height/weight/beginner DIN setup at rental' },
  { id: 'drink', ja: '水分・電解質ドリンク＆小腹用の補給食', en: 'Water, electrolytes & pocket energy snack' },
  { id: 'uv', ja: '日焼け止め・リップクリーム（雪面の照り返し対策）', en: 'Sunscreen & lip balm for snow UV glare' },
  { id: 'pass', ja: 'リフト券・身分証・モバイルバッテリー（低温対策）', en: 'Lift pass, ID & phone power bank (cold drains battery)' },
  { id: 'warmup', ja: '1本目の前に5分の動的ウォームアップを実施（07C）', en: '5-minute dynamic warm-up before Run 1 (Ch 07C)' },
  { id: 'cutoff', ja: '休憩と「15時撤退ライン」を事前に決めておく', en: 'Pre-plan rest breaks & a 15:00 fatigue cutoff' },
  { id: 'cooldown', ja: '滑走後の静的ストレッチ＆入浴で翌日の筋肉痛対策', en: 'Post-ski static stretches & warm bath for recovery' }
];

function loadChecklistState() {
  try {
    const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveChecklistState(map) {
  try { localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(map)); } catch {}
}

function toggleChecklistItem(id) {
  const map = loadChecklistState();
  map[id] = !map[id];
  saveChecklistState(map);
  renderChecklist();
}

function resetChecklist() {
  saveChecklistState({});
  renderChecklist();
}

function renderChecklist() {
  const box = document.getElementById('packingChecklist');
  if (!box) return;
  const map = loadChecklistState();
  let doneCount = 0;
  box.innerHTML = PACKING_ITEMS.map(item => {
    const checked = Boolean(map[item.id]);
    if (checked) doneCount += 1;
    const label = t(item.ja, item.en);
    return `<label class="check-item${checked ? ' checked' : ''}">
      <input type="checkbox" ${checked ? 'checked' : ''} onchange="toggleChecklistItem('${item.id}')" />
      <span>${label}</span>
    </label>`;
  }).join('');
  const countEl = document.getElementById('checklistCount');
  const barEl = document.getElementById('checklistBar');
  if (countEl) countEl.textContent = `${doneCount} / ${PACKING_ITEMS.length}`;
  if (barEl) barEl.style.width = `${Math.round((doneCount / PACKING_ITEMS.length) * 100)}%`;
}

/* ================= 06B: CHAIRLIFT LOADING & UNLOADING ================= */
function setLiftView(view) {
  state.liftView = view;
  applyDualView('liftViewsGrid', 'liftExtBox', 'liftPovBox', 'liftViewBothBtn', 'liftViewExtBtn', 'liftViewPovBtn', view);
  renderLiftGuide(0);
}

function toggleLiftPlay() {
  state.liftPlaying = !state.liftPlaying;
  updatePlayButtons();
}

function jumpLiftStep(idx) {
  state.liftStep = idx;
  state.liftPhase = idx + 0.02;
  renderLiftGuide(0);
}

function liftSmoothstep(t) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

function drawLiftSkierStick(ctx, x, y, pose) {
  // pose: { seated (0..1), leanFwd, headLookBack, tipUp (0..1), skiSlopeAngle, pushHand (0..1) }
  const {
    seated = 0,
    leanFwd = 0,
    headLookBack = false,
    tipUp = 0,
    skiSlopeAngle = 0,
    pushHand = 0
  } = pose;
  ctx.save();
  ctx.translate(x, y);

  // Skis (smoothly follow snow slope and tip-up lift, centered on bootX)
  const bootX = seated * 24;
  const bootY = -4;
  const skiAngle = skiSlopeAngle - tipUp * 0.34;
  ctx.save();
  ctx.translate(bootX, 0);
  ctx.rotate(skiAngle);
  ctx.strokeStyle = '#1E3A5F';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-42, 0);
  ctx.lineTo(52, 0);
  ctx.stroke();
  ctx.strokeStyle = '#DF4A26';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(42, 0);
  ctx.lineTo(56, -7);
  ctx.stroke();
  ctx.restore();

  // Legs (boot -> knee -> hip) — seated thigh sits horizontally right ON TOP of chair cushion
  const kneeX = bootX + (8 - seated * 6) + leanFwd * 12;
  const kneeY = bootY - 38; // -42 (constant shin length)
  const hipX = kneeX - (6 + seated * 30) + leanFwd * 8;
  const hipY = kneeY - (38 - seated * 36); // standing: -80, seated: -44 (chairY - 10)

  // Back/free arm pushing lightly off seat edge during stand-up
  const shX = hipX + (4 - seated * 6) + leanFwd * 26;
  const shY = hipY - (46 - leanFwd * 6);
  if (pushHand > 0.04) {
    const pushX = hipX - 6 - pushHand * 10;
    const pushY = hipY + 8 + pushHand * 10;
    ctx.strokeStyle = '#158056';
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(shX - 2, shY + 8);
    ctx.lineTo(pushX, pushY);
    ctx.stroke();
    ctx.fillStyle = '#158056';
    ctx.beginPath();
    ctx.arc(pushX, pushY, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(bootX, bootY);
  ctx.lineTo(kneeX, kneeY);
  ctx.lineTo(hipX, hipY);
  ctx.stroke();

  // Torso
  ctx.strokeStyle = '#2563A6';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(hipX, hipY);
  ctx.lineTo(shX, shY);
  ctx.stroke();

  // Head & helmet
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.arc(shX + (headLookBack ? -4 : 3), shY - 16, 12, 0, Math.PI * 2);
  ctx.fill();
  // Goggles facing direction
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(shX + (headLookBack ? -15 : 5), shY - 20, 10, 6);

  // Forward arm: both poles bundled safely in one hand (no straps)
  const handX = shX + 22 + leanFwd * 10;
  const handY = shY + 26;
  ctx.strokeStyle = '#1E3A5F';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(shX, shY + 6);
  ctx.lineTo(handX, handY);
  ctx.stroke();

  // Bundled poles held horizontally/angled safely (no straps!)
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(handX - 24, handY + 12);
  ctx.lineTo(handX + 36, handY - 8);
  ctx.moveTo(handX - 22, handY + 16);
  ctx.lineTo(handX + 38, handY - 4);
  ctx.stroke();
  ctx.restore();
}

function renderLiftGuide(dt = 0) {
  const cExt = document.getElementById('liftCanvas');
  const cPov = document.getElementById('liftPovCanvas');
  if (!cExt && !cPov) return;

  if (state.liftPlaying && dt > 0) {
    state.liftPhase = (state.liftPhase + dt * 0.28) % 4;
  }
  const step = Math.floor(state.liftPhase) % 4;
  const local = state.liftPhase - Math.floor(state.liftPhase);
  state.liftStep = step;

  for (let i = 0; i < 4; i++) {
    const btn = document.getElementById(`liftStep${i}`);
    if (btn) btn.className = 'pill-btn' + (i === step ? ' active-primary' : '');
  }

  const readouts = [
    t('<strong>① 待機＆振り向き：</strong>ストック2本は片手にまとめ（ストラップから手を抜く）、「乗車位置」ラインで板を真っ直ぐ揃えて停止。内側から振り返って椅子の接近を見ます。', '<strong>1. Wait &amp; Look Back:</strong> Hold both poles in one hand (straps off), stop straight on the Load Here line, and look over your inside shoulder for the incoming chair.'),
    t('<strong>② 着席＆バー下げ：</strong>椅子が膝裏に触れたら自然に腰を下ろし、奥まで深く座ります。同乗者へ一声かけてセーフティーバーをゆっくり下げましょう。', '<strong>2. Sit &amp; Lower Bar:</strong> Let the chair scoop behind your knees, scoot all the way back, and give companions a heads-up before lowering the safety bar.'),
    t('<strong>③ 降り場手前で板先UP：</strong>降り場手前の支柱付近でバーを上げ、両スキーの先端をしっかり上へ向けます（板先が雪面に刺さるのを防ぐ最重要ポイント）。', '<strong>3. Tips Up Before Ramp:</strong> Raise the bar before the top tower and point both ski tips cleanly upward so they cannot catch the unloading snow ramp.'),
    t('<strong>④ 真っ直ぐ立って滑走：</strong>板が雪に接地したら上体を少し前へ倒し、座面を軽く押しながらゆっくり立ち上がってそのまま真っ直ぐ滑り降ります。曲がったり止まったりするのは降り場を抜けてから。', '<strong>4. Stand &amp; Glide Straight:</strong> Once skis touch the snow, lean slightly forward, push lightly off the seat to rise smoothly, and glide straight off—never turn or stop inside the unloading zone.')
  ];
  const rEl = document.getElementById('liftReadout');
  if (rEl) rEl.innerHTML = `<p>${readouts[step]}</p>`;

  const W = 960, H = 540;
  // Shared unloading sub-phase easing for External & POV sync
  const exitTouchT = liftSmoothstep(local / 0.26);
  const exitStandT = liftSmoothstep((local - 0.22) / 0.42);
  const exitGlideT = liftSmoothstep((local - 0.26) / 0.74);

  // --- EXTERNAL SIDE-VIEW CANVAS ---
  if (cExt && state.liftView !== 'pov') {
    const ctx = cExt.getContext('2d');
    ctx.clearRect(0, 0, W, H);
    const sky = ctx.createLinearGradient(0, 0, 0, 360);
    sky.addColorStop(0, '#DCEBFA');
    sky.addColorStop(1, '#F8FBFF');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Overhead haul cable
    const cableY = 118;
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, cableY);
    ctx.lineTo(W, cableY - (step < 2 ? 26 : 0));
    ctx.stroke();

    // Snow terrain: flat loading deck (steps 0-1) or unloading ramp (steps 2-3)
    ctx.fillStyle = '#EAF2FA';
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    if (step < 2) {
      ctx.moveTo(0, 410);
      ctx.lineTo(540, 410);
      ctx.lineTo(W, 385);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
    } else {
      ctx.moveTo(0, 468);
      ctx.lineTo(360, 468);
      ctx.lineTo(480, 392);
      ctx.lineTo(660, 392);
      ctx.lineTo(W, 478);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Loading line or Unloading zone sign
    if (step < 2) {
      ctx.strokeStyle = '#DF4A26';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(455, 410);
      ctx.lineTo(525, 410);
      ctx.stroke();
      drawPillCanvas(ctx, 490, 452, t('乗車位置ライン', 'LOAD HERE LINE'), '#DF4A26', 'center', 14);
    } else {
      ctx.strokeStyle = '#158056';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(485, 392);
      ctx.lineTo(650, 392);
      ctx.stroke();
      drawPillCanvas(ctx, 565, 444, t('降り場ランプ → 真っ直ぐ滑る', 'UNLOAD RAMP → GLIDE STRAIGHT'), '#158056', 'center', 14);
    }

    // Chair position, safety bar, and continuous skier pose per step
    // Seat cushion top is chairY - 5; seated skier hip centerline is skierY - 44 (= chairY - 10 when skierY - chairY = 34)
    let chairX = 240, chairY = 374, barDown = 0;
    let skierX = 490, skierY = 408;
    let pose = { seated: 0, leanFwd: 0.06, headLookBack: true, tipUp: 0, skiSlopeAngle: 0, pushHand: 0 };

    if (step === 0) {
      chairX = 160 + local * 318; // ends at 478 so seat scoops right behind knees at skierX=490
      chairY = 374;
      barDown = 0;
      skierX = 490;
      skierY = 408;
      pose = { seated: 0, leanFwd: 0.06, headLookBack: true, tipUp: 0, skiSlopeAngle: 0, pushHand: 0 };
    } else if (step === 1) {
      const sitT = liftSmoothstep(local / 0.36);
      const liftT = liftSmoothstep((local - 0.32) / 0.68);
      chairX = 478 + local * 244; // continuous from 478
      chairY = 374 - liftT * 52;
      barDown = liftSmoothstep((local - 0.36) / 0.44);
      skierX = chairX + 12; // starts at exact 490, sits right against backrest
      skierY = 408 - liftT * 52; // keeps skierY - chairY === 34 so hip stays ON TOP of cushion
      pose = {
        seated: sitT,
        leanFwd: 0.06 * (1 - sitT),
        headLookBack: local < 0.14,
        tipUp: liftT * 0.22,
        skiSlopeAngle: 0,
        pushHand: 0
      };
    } else if (step === 2) {
      chairX = 180 + local * 290; // ends at exact 470 as skis enter snow lip
      chairY = 356;
      barDown = 1 - liftSmoothstep(local / 0.42);
      skierX = chairX + 12; // ends at exact 482
      skierY = 390; // skierY - chairY === 34 (hip sits cleanly ON TOP of seat cushion!)
      pose = {
        seated: 1,
        leanFwd: liftSmoothstep((local - 0.55) / 0.45) * 0.18,
        headLookBack: false,
        tipUp: 0.22 + liftSmoothstep(local / 0.55) * 0.73, // smoothly reaches 0.95
        skiSlopeAngle: 0,
        pushHand: 0
      };
    } else {
      // Seamless continuation from Step 2 end (chairX=470, skierX=482, skierY=390, seated=1, tipUp=0.95, leanFwd=0.18)
      chairX = 470 + local * 175;
      chairY = 356;
      barDown = 0;
      skierX = chairX + 12 + exitGlideT * 220; // separates smoothly from chair as skier stands and glides
      const exitSlopeRad = Math.atan2(86, 300);
      skierY = skierX <= 660 ? 390 : 390 + ((skierX - 660) / 300) * 86;
      const skiSlopeAngle = liftSmoothstep((skierX - 630) / 65) * exitSlopeRad;
      const settleT = liftSmoothstep((local - 0.55) / 0.35);
      const pushPhase = Math.max(0, Math.min(1, (local - 0.16) / 0.44));
      pose = {
        seated: 1 - exitStandT, // rises smoothly from seat cushion (hipY=346) up to standing (hipY=310)
        leanFwd: 0.18 + 0.38 * exitTouchT - 0.14 * settleT,
        headLookBack: false,
        tipUp: 0.95 * (1 - exitTouchT),
        skiSlopeAngle,
        pushHand: Math.sin(pushPhase * Math.PI)
      };
    }

    // Draw chairlift hanger + seat + safety bar
    ctx.save();
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(chairX, cableY - (step < 2 ? (chairX / W) * 26 : 0));
    ctx.lineTo(chairX, chairY - 56);
    ctx.lineTo(chairX - 18, chairY);
    ctx.stroke();

    // Seat back & cushion
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(chairX - 18, chairY - 46);
    ctx.lineTo(chairX - 18, chairY);
    ctx.lineTo(chairX + 36, chairY);
    ctx.stroke();

    // Safety bar (rests neatly above lap when lowered)
    const barAngle = -1.25 + barDown * 1.3;
    ctx.save();
    ctx.translate(chairX - 14, chairY - 44);
    ctx.rotate(barAngle);
    ctx.strokeStyle = barDown > 0.5 ? '#158056' : '#C97A10';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(56, 12);
    ctx.stroke();
    ctx.restore();
    ctx.restore();

    // Draw skier
    drawLiftSkierStick(ctx, skierX, skierY, pose);

    // Step-specific vector callouts
    if (step === 0) {
      drawArrowCanvas(ctx, chairX + 46, chairY - 12, skierX - 54, chairY - 12, '#2563A6', 4.5);
      drawPillCanvas(ctx, 290, 240, t('椅子が後ろから接近', 'Chair approaching'), '#2563A6', 'center', 15.5);
      drawPillCanvas(ctx, 640, 270, t('ストック2本を片手へ（ストラップ外す）', 'Both poles in 1 hand (straps off)'), '#158056', 'center', 15);
    } else if (step === 1) {
      drawPillCanvas(ctx, chairX + 18, 226, t('深く腰掛けてバーを下げる', 'Sit deep & lower bar'), '#158056', 'center', 15.5);
    } else if (step === 2) {
      drawArrowCanvas(ctx, skierX + 68, skierY + 6, skierX + 68, skierY - 46, '#158056', 4.5);
      drawPillCanvas(ctx, skierX + 10, 218, t('バーを上げ、板先をグッと上げる！', 'Bar UP & raise ski tips!'), '#158056', 'center', 16);
    } else {
      if (local < 0.26) {
        drawArrowCanvas(ctx, skierX + 52, skierY - 58, skierX + 94, skierY - 38, '#2563A6', 4.5);
        drawPillCanvas(ctx, 620, 224, t('① 板が雪に接地 → 上体を前へ', '1. Skis touch down → Lean forward'), '#2563A6', 'center', 16);
      } else if (local < 0.64) {
        drawArrowCanvas(ctx, skierX + 10, skierY - 52, skierX + 44, skierY - 104, '#158056', 5);
        drawPillCanvas(ctx, 650, 224, t('② 座面を軽く押し、ゆっくり立ち上がる', '2. Push lightly off seat & stand smoothly'), '#158056', 'center', 16);
      } else {
        drawArrowCanvas(ctx, skierX + 48, skierY - 45, skierX + 132, skierY - 22, '#158056', 5);
        drawPillCanvas(ctx, 690, 224, t('③ そのまま真っ直ぐ前へ滑走！', '3. Glide straight off the ramp!'), '#158056', 'center', 16);
      }
    }
    drawPillCanvas(ctx, 20, 32, t('外から（横視点）', 'External Side View'), '#142436', 'left', 15.5, 'rgba(255,255,255,0.94)');
  }

  // --- SKIER POV CANVAS ---
  if (cPov && state.liftView !== 'ext') {
    const ctx = cPov.getContext('2d');
    const isWait = step === 0;
    const isRide = step === 1;
    const isApproach = step === 2;
    const isExit = step === 3;

    // Continuous horizon & optical flow from Step 2 (210) -> Step 3 (210 smoothly rising to 174 as skier stands!)
    const horizonY = isWait ? 195
      : isRide ? 195 - liftSmoothstep(local / 0.45) * 40
      : isApproach ? 185 + local * 25
      : 210 - exitStandT * 36;
    const flowDist = isWait ? 0
      : isRide ? local * 4.5
      : isApproach ? 4.5 + local * 5.2
      : 9.7 + local * 5.2 + exitGlideT * 4.6;
    drawPovWorld(ctx, W, H, {
      horizonY,
      vpX: W * 0.5,
      roll: 0,
      curve: 0,
      flowDist,
      isFlat: true
    });

    // Unloading ramp snow lip approaching in step 2
    if (isApproach) {
      const rampY = 265 + local * 155;
      ctx.fillStyle = 'rgba(21,128,86,0.18)';
      ctx.fillRect(140, rampY, W - 280, H - rampY);
      ctx.strokeStyle = '#158056';
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.moveTo(140, rampY);
      ctx.lineTo(W - 140, rampY);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (isWait) {
      // Load-here red snow line right under boots
      ctx.strokeStyle = '#DF4A26';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(180, 448);
      ctx.lineTo(W - 180, 448);
      ctx.stroke();
    }

    // Skis in POV: tips smoothly lower from 95 -> 0 during touchdown, matching Step 2 seamlessly
    const tipLift = isApproach ? 25 + liftSmoothstep(local / 0.55) * 70
      : isRide ? liftSmoothstep((local - 0.3) / 0.7) * 54
      : isExit ? 95 * (1 - exitTouchT)
      : 0;
    drawComPovSki(ctx, {
      baseX: W * 0.5 - 92,
      tipX: W * 0.5 - 78,
      baseY: H + 12,
      tipY: 382,
      tipLift,
      highlightColor: (isApproach || (isExit && local < 0.3)) ? '#158056' : null,
      isLeft: true
    });
    drawComPovSki(ctx, {
      baseX: W * 0.5 + 92,
      tipX: W * 0.5 + 78,
      baseY: H + 12,
      tipY: 382,
      tipLift,
      highlightColor: (isApproach || (isExit && local < 0.3)) ? '#158056' : null,
      isLeft: false
    });

    // Foreground POV callouts (always above skis!)
    if (isWait) {
      drawPillCanvas(ctx, W * 0.5, 224, t('乗車位置ラインで真っ直ぐ待機', 'Wait straight on Load Here line'), '#DF4A26', 'center', 15.5);
    }

    // Safety bar across POV in step 1 (lowering) and step 2 (raising)
    if (isRide || (isApproach && local < 0.45)) {
      const barY = isRide ? 95 + liftSmoothstep((local - 0.32) / 0.48) * 185 : 280 - liftSmoothstep(local / 0.45) * 240;
      ctx.save();
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(40, barY);
      ctx.lineTo(W - 40, barY);
      ctx.stroke();
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(40, barY - 3);
      ctx.lineTo(W - 40, barY - 3);
      ctx.stroke();
      drawPillCanvas(ctx, W * 0.5, barY - 26, isRide ? t('セーフティーバー下ろして安心', 'Safety bar lowered') : t('降り場手前でバーを上げる', 'Raise safety bar early'), '#1E293B', 'center', 14.5);
      ctx.restore();
    } else if (isApproach) {
      drawPillCanvas(ctx, W * 0.5, 192, t('降り場ランプ接近 — 板先を上げよう', 'Unload ramp ahead — Keep tips UP'), '#158056', 'center', 16);
    }

    // Exit cues synchronized to touchdown -> stand-up -> straight glide
    if (isExit) {
      if (local < 0.26) {
        drawPillCanvas(ctx, W * 0.5, 192, t('① 板が雪に着地（そのまま真っ直ぐ）', '1. Skis touch snow smoothly'), '#2563A6', 'center', 16.5);
      } else if (local < 0.64) {
        drawArrowCanvas(ctx, W * 0.5, 336, W * 0.5, 250, '#158056', 6);
        drawPillCanvas(ctx, W * 0.5, 192, t('② 視界がスッと上がり立ち上がる', '2. Eye level rises smoothly as you stand'), '#158056', 'center', 16.5);
      } else {
        drawArrowCanvas(ctx, W * 0.5, 340, W * 0.5, 224, '#158056', 6);
        drawPillCanvas(ctx, W * 0.5, 192, t('③ そのまま真っ直ぐ前へ滑り出す！', '3. Glide straight off the ramp!'), '#158056', 'center', 17);
      }
    }

    drawPillCanvas(ctx, 20, 32, t('スキーヤー目線（滑走者視点）', 'Skier POV'), '#142436', 'left', 15.5, 'rgba(255,255,255,0.94)');
  }
}

/* ================= 06C: SAFE FALLING & SLOPE STAND-UP ================= */
function setFallView(view) {
  state.fallView = view;
  applyDualView('fallViewsGrid', 'fallExtBox', 'fallPovBox', 'fallViewBothBtn', 'fallViewExtBtn', 'fallViewPovBtn', view);
  renderFallGuide(0);
}

function toggleFallPlay() {
  state.fallPlaying = !state.fallPlaying;
  updatePlayButtons();
}

function jumpFallStep(idx) {
  state.fallStep = idx;
  state.fallPhase = idx + 0.12;
  renderFallGuide(0);
}

function renderFallGuide(dt = 0) {
  const cExt = document.getElementById('fallCanvas');
  const cPov = document.getElementById('fallPovCanvas');
  if (!cExt && !cPov) return;

  if (state.fallPlaying && dt > 0) {
    state.fallPhase = (state.fallPhase + dt * 0.34) % 4;
  }
  const step = Math.floor(state.fallPhase) % 4;
  const local = state.fallPhase - Math.floor(state.fallPhase);
  state.fallStep = step;

  for (let i = 0; i < 4; i++) {
    const btn = document.getElementById(`fallStep${i}`);
    if (btn) btn.className = 'pill-btn' + (i === step ? ' active-primary' : '');
  }

  const readouts = [
    t('<strong>① 山側のお尻から転ぶ：</strong>手首・肩を守るため手はつかず、腕を胸の前へ引き寄せながら「斜面の上側（山側）」へお尻・太もも側面から倒れます。', '<strong>1. Fall Uphill Hip-First:</strong> Never reach out with hands. Tuck arms toward your chest and fall gently onto your uphill hip and outer thigh.'),
    t('<strong>② 板を斜面に横向き（直角）に揃える：</strong>ここが一番のコツ。板を斜面の下側へ回し、斜面の傾きに対して<strong>真横（水平）</strong>に平行に置くと滑り落ちなくなります。', '<strong>2. Swing Skis Across the Slope:</strong> The #1 key—position both skis parallel and <strong>perpendicular across the slope</strong> below you so the uphill edges lock like a shelf.'),
    t('<strong>③ お尻を板へ近づけ、上半身を前へ：</strong>かかとにお尻をぐっと引き寄せ、ストック（または山側の手）を雪面について重心を板の真上へ運びます。', '<strong>3. Tuck Hips Close &amp; Lean Forward:</strong> Pull your seat right up to your boots and bring your chest forward over the skis using your uphill hand or poles.'),
    t('<strong>④ エッジを雪に噛ませてスッと立つ：</strong>山側エッジが段差のように雪を噛んでいるため、板が逃げずに楽に立ち上がれます。', '<strong>4. Push Up Over Locked Edges:</strong> Because your uphill edges bite cleanly into the snow, you can press straight up without your skis sliding out.')
  ];
  const rEl = document.getElementById('fallReadout');
  if (rEl) rEl.innerHTML = `<p>${readouts[step]}</p>`;

  const W = 960, H = 540;

  // --- EXTERNAL SLOPE VIEW ---
  if (cExt && state.fallView !== 'pov') {
    const ctx = cExt.getContext('2d');
    ctx.clearRect(0, 0, W, H);
    const sky = ctx.createLinearGradient(0, 0, 0, 260);
    sky.addColorStop(0, '#DCEBFA');
    sky.addColorStop(1, '#F8FBFF');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Tilted snow slope (uphill left -> downhill right)
    ctx.fillStyle = '#ECF3FB';
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 220);
    ctx.lineTo(W, 430);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Fall-line indicator
    drawArrowCanvas(ctx, 150, 210, 290, 240, '#64748B', 3.5, true);
    drawPillCanvas(ctx, 215, 185, t('斜面の下方向 ↘', 'Fall Line (Downhill) ↘'), '#475569', 'center', 13.5, 'rgba(255,255,255,0.92)');

    // Center point on slope
    const cx = 490, cy = 330;
    const slopeAng = Math.atan2(210, W); // ~12.3 deg

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(slopeAng);

    // Skier animation across 4 steps
    const e = local;
    if (step === 0) {
      // Falling uphill (left/uphill hip-first), arms tucked
      const fallT = Math.min(1, e * 1.35);
      const bodyTilt = -fallT * 1.32;
      ctx.save();
      ctx.rotate(bodyTilt);
      // Skis below
      ctx.strokeStyle = '#1E3A5F'; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-48, 0); ctx.lineTo(48, 0); ctx.stroke();
      // Legs & torso
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 11;
      ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(10, -48); ctx.lineTo(-4, -92); ctx.stroke();
      ctx.strokeStyle = '#2563A6'; ctx.lineWidth = 15;
      ctx.beginPath(); ctx.moveTo(-4, -92); ctx.lineTo(-8, -142); ctx.stroke();
      // Tucked arms (safe!)
      ctx.strokeStyle = '#158056'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(-8, -134); ctx.lineTo(14, -116); ctx.lineTo(2, -104); ctx.stroke();
      // Head
      ctx.fillStyle = '#0F172A';
      ctx.beginPath(); ctx.arc(-10, -158, 13, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (step === 1) {
      // Seated uphill; skis swinging perpendicular across the slope (shown as twin locked bars)
      const align = Math.min(1, e * 1.35);
      // Locked skis horizontal/perpendicular to slope (edge biting into snow!)
      ctx.strokeStyle = '#158056'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(22, -4 + (1 - align) * 16);
      ctx.lineTo(78, -4 - (1 - align) * 12);
      ctx.stroke();
      ctx.fillStyle = '#158056';
      ctx.beginPath(); ctx.arc(50, -4, 6, 0, Math.PI * 2); ctx.fill();
      // Seated hips uphill
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 11;
      ctx.beginPath(); ctx.moveTo(46, -6); ctx.lineTo(8, -42); ctx.lineTo(-34, -12); ctx.stroke();
      ctx.strokeStyle = '#2563A6'; ctx.lineWidth = 15;
      ctx.beginPath(); ctx.moveTo(-34, -12); ctx.lineTo(-44, -64); ctx.stroke();
      ctx.fillStyle = '#0F172A';
      ctx.beginPath(); ctx.arc(-48, -80, 13, 0, Math.PI * 2); ctx.fill();
    } else if (step === 2) {
      // Hips tucked close to locked skis, chest moving forward, uphill hand pushing snow
      const tuck = Math.min(1, e * 1.35);
      ctx.strokeStyle = '#158056'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(18, -4); ctx.lineTo(78, -4); ctx.stroke();
      const hipX = -32 + tuck * 46;
      const hipY = -14 - tuck * 26;
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 11;
      ctx.beginPath(); ctx.moveTo(44, -6); ctx.lineTo(24, -44); ctx.lineTo(hipX, hipY); ctx.stroke();
      ctx.strokeStyle = '#2563A6'; ctx.lineWidth = 15;
      ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.lineTo(hipX + 18, hipY - 48); ctx.stroke();
      // Uphill hand planting in snow to push up
      ctx.strokeStyle = '#1E3A5F'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(hipX + 14, hipY - 42); ctx.lineTo(hipX - 24, -4); ctx.stroke();
      ctx.fillStyle = '#0F172A';
      ctx.beginPath(); ctx.arc(hipX + 24, hipY - 64, 13, 0, Math.PI * 2); ctx.fill();
    } else {
      // Standing smoothly up over locked perpendicular edges!
      const rise = Math.min(1, e * 1.3);
      ctx.strokeStyle = '#158056'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(18, -4); ctx.lineTo(78, -4); ctx.stroke();
      const hipX = 16 + rise * 26;
      const hipY = -42 - rise * 48;
      const kneeX = 28 + rise * 14;
      const kneeY = -44 - rise * 4;
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 11;
      ctx.beginPath(); ctx.moveTo(44, -6); ctx.lineTo(kneeX, kneeY); ctx.lineTo(hipX, hipY); ctx.stroke();
      ctx.strokeStyle = '#2563A6'; ctx.lineWidth = 15;
      ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.lineTo(hipX + 4, hipY - 52); ctx.stroke();
      ctx.strokeStyle = '#1E3A5F'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(hipX + 4, hipY - 44); ctx.lineTo(hipX + 26, hipY - 18); ctx.stroke();
      ctx.fillStyle = '#0F172A';
      ctx.beginPath(); ctx.arc(hipX + 6, hipY - 68, 13, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // Callout badges
    const callouts = [
      { x: 455, y: 120, text: t('✓ 山側のお尻から転び、手はつかない', '✓ Fall uphill hip-first, arms tucked'), color: '#158056' },
      { x: 540, y: 120, text: t('✓ 板を斜面に真横（直角）でエッジ固定', '✓ Lock skis perpendicular across slope'), color: '#158056' },
      { x: 520, y: 120, text: t('✓ お尻を板へ引き寄せ、山側の手で押す', '✓ Tuck hips to skis & push uphill snow'), color: '#2563A6' },
      { x: 520, y: 120, text: t('✓ 滑り出さずにスッと立ち上がり完了！', '✓ Stand tall over locked edges!'), color: '#158056' }
    ][step];
    drawPillCanvas(ctx, callouts.x, callouts.y, callouts.text, callouts.color, 'center', 16.5);
    drawPillCanvas(ctx, 20, 32, t('外から（斜面の横視点）', 'External Slope View'), '#142436', 'left', 15.5, 'rgba(255,255,255,0.94)');
  }

  // --- SKIER POV CANVAS ---
  if (cPov && state.fallView !== 'ext') {
    const ctx = cPov.getContext('2d');
    const rise = step === 3 ? Math.min(1, local * 1.3) : 0;
    const horizonY = step === 0 ? 255 : step === 1 ? 268 : step === 2 ? 245 - local * 25 : 220 - rise * 56;
    const roll = step === 0 ? -0.34 * Math.min(1, local * 1.3) : step === 1 ? -0.14 : -0.06 * (1 - rise);

    drawPovWorld(ctx, W, H, {
      horizonY,
      vpX: W * 0.5,
      roll,
      curve: 0,
      flowDist: 0,
      isFlat: false
    });

    // Draw perpendicular skis across lower visual field (the exact cue you see when sitting on snow!)
    ctx.save();
    const skiY = step === 3 ? 430 + rise * 48 : 420;
    if (step === 0) {
      // Skis sliding gently uphill/sideways
      ctx.translate(W * 0.5, skiY);
      ctx.rotate(-0.22);
    } else {
      // Skis lined up HORIZONTALLY (perpendicular to downhill!)
      ctx.translate(W * 0.5, skiY);
    }

    // Twin horizontal skis across the slope
    [-18, 22].forEach((dy, idx) => {
      ctx.fillStyle = '#1E3A5F';
      ctx.beginPath();
      ctx.roundRect(-240, dy - 11, 480, 22, 10);
      ctx.fill();
      ctx.strokeStyle = '#158056';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-235, dy - 11);
      ctx.lineTo(235, dy - 11);
      ctx.stroke();
      ctx.fillStyle = '#DF4A26';
      ctx.beginPath();
      ctx.roundRect(210, dy - 11, 30, 22, 8);
      ctx.fill();
      if (idx === 0) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 13px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(t('山側エッジ（雪にしっかり噛ませる）', 'Uphill Edge (Digs into snow like a shelf)'), 0, dy + 4);
      }
    });
    ctx.restore();

    if (step >= 1) {
      drawArrowCanvas(ctx, W * 0.5, 365, W * 0.5, 295, '#158056', 5.5);
    }
    const povText = [
      t('腕を胸の前へ引き寄せて安全着地', 'Keep arms tucked to protect wrists'),
      t('目の前に板を「真横」に揃えるのが最優先', 'Align both skis horizontally across your view'),
      t('重心を板の真上へ乗せながら起き上がる', 'Shift chest forward right over your boots'),
      t('視界がスッと上がり立ち上がり完了！', 'Eye level rises smoothly — ready to ski!')
    ][step];
    drawPillCanvas(ctx, W * 0.5, 108, povText, step === 0 ? '#2563A6' : '#158056', 'center', 16.5);
    drawPillCanvas(ctx, 20, 32, t('スキーヤー目線（雪面からの視点）', 'Skier POV (From Snow Level)'), '#142436', 'left', 15.5, 'rgba(255,255,255,0.94)');
  }
}

/* ================= 07C: WARM-UP & COOLDOWN STRETCHES ================= */
const STRETCH_ROUTINES = {
  warmup: [
    {
      id: 'ankle',
      dur: 30,
      ja: '① 足首回し ＆ かかと上げ下げ',
      en: '1. Ankle Circles & Calf Pumps',
      targetJa: '足首・ふくらはぎ・足裏',
      targetEn: 'Ankles, Calves & Arch',
      cueJa: 'スキーブーツを履く前に足首を左右10回ずつ大きく回し、つま先立ちをリズミカルに10回。すねを前に倒しやすい足首を作ります。',
      cueEn: 'Before buckling boots, draw 10 wide circles per ankle and do 10 rhythmic calf raises to unlock smooth forward shin flex.'
    },
    {
      id: 'swing',
      dur: 30,
      ja: '② 股関節の前後レッグスイング',
      en: '2. Hip Pendulum Leg Swings',
      targetJa: '股関節・太もも前後',
      targetEn: 'Hips & Hamstrings',
      cueJa: 'ストックや壁に軽く手を添え、片脚を股関節から振り子のように前後へ10回ずつスイング。勢い任せに腰を反らさず大きく動かします。',
      cueEn: 'Lightly hold poles or a wall and swing one leg forward/back from the hip 10x per side—keep your torso tall without arching your lower back.'
    },
    {
      id: 'lunge',
      dur: 30,
      ja: '③ 左右サイドランジ（体重移動）',
      en: '3. Alternating Side Lunges',
      targetJa: '内もも・お尻・外足荷重',
      targetEn: 'Inner Thighs & Glutes',
      cueJa: '脚を広めに開き、お尻を後ろへ引きながら左右へ交互に体重移動。ターン時の「外足に体重を乗せる感覚」を温めながら確認できます。',
      cueEn: 'Take a wide stance and shift hips side-to-side into gentle lateral lunges—warms up groin/glutes while rehearsing outside-ski loading.'
    },
    {
      id: 'squat',
      dur: 30,
      ja: '④ スキー姿勢の軽いスクワット',
      en: '4. Bodyweight Ski Squats',
      targetJa: '太もも前・お尻・すね前傾',
      targetEn: 'Quads, Glutes & Stance',
      cueJa: '両手を前へ構えたまま、浅め〜中くらいのスクワットを10回。膝がつま先と同じ方向を向き、かかとが浮かない位置を確認します。',
      cueEn: 'Keep hands framed in front and perform 10 controlled half-squats. Track knees over toes and keep weight centered over mid-foot.'
    },
    {
      id: 'twist',
      dur: 30,
      ja: '⑤ 上半身の回旋 ＆ 肩回し',
      en: '5. Torso Twists & Shoulder Rolls',
      targetJa: '体幹・背中・肩まわり',
      targetEn: 'Core, Spine & Shoulders',
      cueJa: 'ストックを肩幅で持ち、骨盤を正面へ向けたまま胸を左右へ軽く捻ります。ターンで上体を谷側へ向け続ける動きの準備になります。',
      cueEn: 'Hold poles across chest and rotate ribcage smoothly left/right while keeping hips square—primes upper-lower body separation for turns.'
    }
  ],
  cooldown: [
    {
      id: 'quad',
      dur: 30,
      ja: '① 太もも前側（大腿四頭筋）ストレッチ',
      en: '1. Standing Quad Stretch',
      targetJa: '太もも前側（筋肉痛の主役）',
      targetEn: 'Quadriceps (Front Thigh)',
      cueJa: '壁や手すりに掴まり、片方の足首を持ってかかとをお尻へ引き寄せます。膝同士を揃え、息を吐きながら左右各15〜20秒キープ。',
      cueEn: 'Hold a wall, pull one heel gently toward your glute with knees together, and breathe steadily for 15–20s per side.'
    },
    {
      id: 'glute',
      dur: 30,
      ja: '② お尻（大臀筋・外旋筋）の4の字伸ばし',
      en: '2. Figure-4 Glute Stretch',
      targetJa: 'お尻・股関節の外側',
      targetEn: 'Glutes & Outer Hips',
      cueJa: '椅子に座って片足首を反対の膝に乗せ、背筋を伸ばしたまま上体を少し前へ倒します。ターンで酷使したお尻の張りを解放します。',
      cueEn: 'Seated on a bench, cross one ankle over the opposite knee and hinge gently forward with a tall spine to release tight turning glutes.'
    },
    {
      id: 'calf',
      dur: 30,
      ja: '③ ふくらはぎ ＆ アキレス腱伸ばし',
      en: '3. Calf & Achilles Stretch',
      targetJa: 'ふくらはぎ・足首',
      targetEn: 'Calves & Achilles',
      cueJa: '足を前後に大きく開き、後ろ足のかかとを床につけたまま前へ体重移動。ブーツで固定されていた足首とふくらはぎの血流を戻します。',
      cueEn: 'Step into a split stance pressing the back heel flat to the floor to restore calf length and circulation after hours in rigid boots.'
    },
    {
      id: 'hipflex',
      dur: 30,
      ja: '④ 股関節の前側（腸腰筋）ストレッチ',
      en: '4. Hip Flexor Split-Kneel Stretch',
      targetJa: '股関節前面・腰の張り予防',
      targetEn: 'Hip Flexors & Lower Back',
      cueJa: '片膝立ち（または大きめの前後開き）で骨盤を少し前へ押し出し、後ろ脚の付け根を気持ちよく伸ばします。腰痛予防に効果的です。',
      cueEn: 'In a gentle half-kneel or wide split stance, tuck your tailbone slightly and glide hips forward to open tight hip flexors.'
    },
    {
      id: 'arch',
      dur: 30,
      ja: '⑤ もも裏 ＆ 足裏アーチほぐし',
      en: '5. Hamstring & Foot Arch Release',
      targetJa: '太もも裏・足裏（土踏まず）',
      targetEn: 'Hamstrings & Foot Arch',
      cueJa: '片脚を前へ出してつま先を天井へ向け、背筋を伸ばして前屈。入浴後はテニスボールやペットボトルで足裏も優しく転がしましょう。',
      cueEn: 'Extend one heel forward with toes lifted and hinge gently from the hips. After a warm bath, softly roll your sole over a bottle or ball.'
    }
  ]
};

function setStretchMode(mode) {
  state.stretchMode = mode === 'cooldown' ? 'cooldown' : 'warmup';
  state.stretchIdx = 0;
  state.stretchTimerRunning = false;
  state.stretchRemain = STRETCH_ROUTINES[state.stretchMode][0].dur;
  renderStretchUI();
  renderStretchCanvas(0);
}

function selectStretch(idx) {
  const list = STRETCH_ROUTINES[state.stretchMode];
  state.stretchIdx = Math.max(0, Math.min(list.length - 1, idx));
  state.stretchRemain = list[state.stretchIdx].dur;
  renderStretchUI();
  renderStretchCanvas(0);
}

function toggleStretchTimer() {
  state.stretchTimerRunning = !state.stretchTimerRunning;
  renderStretchUI();
}

function resetStretchTimer() {
  const list = STRETCH_ROUTINES[state.stretchMode];
  state.stretchTimerRunning = false;
  state.stretchRemain = list[state.stretchIdx].dur;
  renderStretchUI();
}

function formatSecClock(sec) {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function renderStretchUI() {
  const isWarm = state.stretchMode === 'warmup';
  const list = STRETCH_ROUTINES[state.stretchMode];
  const cur = list[state.stretchIdx] || list[0];

  const bWarm = document.getElementById('stretchModeWarmBtn');
  const bCool = document.getElementById('stretchModeCoolBtn');
  if (bWarm) bWarm.className = 'pill-btn' + (isWarm ? ' active-warm' : '');
  if (bCool) bCool.className = 'pill-btn' + (!isWarm ? ' active-ideal' : '');

  const badge = document.getElementById('stretchTargetBadge');
  if (badge) {
    badge.className = 'tag ' + (isWarm ? 'tag-warm' : 'tag-ideal');
    badge.textContent = t(cur.targetJa, cur.targetEn);
  }

  const listEl = document.getElementById('stretchList');
  if (listEl) {
    listEl.innerHTML = list.map((item, idx) => {
      const active = idx === state.stretchIdx;
      const cls = active ? (isWarm ? 'stretch-item active-warm' : 'stretch-item active') : 'stretch-item';
      return `<button type="button" class="${cls}" role="option" aria-selected="${active}" onclick="selectStretch(${idx})">
        <span>${t(item.ja, item.en)}</span>
        <span class="stretch-dur">${item.dur}s</span>
      </button>`;
    }).join('');
  }

  const tipEl = document.getElementById('stretchTipBox');
  if (tipEl) {
    tipEl.className = 'info-box ' + (isWarm ? 'warn' : 'ideal');
    tipEl.innerHTML = `<h3>${t(cur.ja, cur.en)}</h3><p>${t(cur.cueJa, cur.cueEn)}</p>`;
  }

  const clk = document.getElementById('stretchTimerClock');
  if (clk) clk.textContent = formatSecClock(state.stretchRemain);

  const btn = document.getElementById('stretchTimerBtn');
  if (btn) {
    btn.className = 'pill-btn ' + (state.stretchTimerRunning ? 'active-primary' : (isWarm ? 'active-warm' : 'active-ideal'));
    btn.textContent = state.stretchTimerRunning
      ? t('⏸ タイマー一時停止', '⏸ Pause Timer')
      : t('▶ 30秒タイマー開始', '▶ Start 30s Timer');
  }
}

function drawMuscleGlow(ctx, x, y, r, color, phase) {
  const pulse = 0.72 + 0.28 * Math.sin(phase * 4.2);
  ctx.save();
  const g = ctx.createRadialGradient(x, y, 2, x, y, r * (1.2 + pulse * 0.35));
  g.addColorStop(0, color);
  g.addColorStop(0.55, color.replace('1)', '0.38)').replace('0.9)', '0.35)'));
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r * 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function renderStretchCanvas(dt = 0) {
  const canvas = document.getElementById('stretchCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = 960, H = 540;

  if (dt > 0) {
    state.stretchPhase += dt * 2.2;
    if (state.stretchTimerRunning) {
      state.stretchRemain -= dt;
      if (state.stretchRemain <= 0) {
        const list = STRETCH_ROUTINES[state.stretchMode];
        if (state.stretchIdx < list.length - 1) {
          state.stretchIdx += 1;
          state.stretchRemain = list[state.stretchIdx].dur;
        } else {
          state.stretchRemain = 0;
          state.stretchTimerRunning = false;
        }
        renderStretchUI();
      } else {
        const clk = document.getElementById('stretchTimerClock');
        if (clk) clk.textContent = formatSecClock(state.stretchRemain);
      }
    }
  }

  const isWarm = state.stretchMode === 'warmup';
  const list = STRETCH_ROUTINES[state.stretchMode];
  const cur = list[state.stretchIdx] || list[0];
  const ph = state.stretchPhase;
  const wave = Math.sin(ph);
  const accent = isWarm ? '#EA580C' : '#158056';
  const glowColor = isWarm ? 'rgba(234,88,12,0.9)' : 'rgba(21,128,86,0.9)';

  // Background studio mat
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, isWarm ? '#FFFBF7' : '#F4FBF8');
  bg.addColorStop(1, isWarm ? '#FDEFE3' : '#E4F4EE');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Floor & subtle mat
  const floorY = 442;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.ellipse(W * 0.5, floorY + 6, 260, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = isWarm ? 'rgba(234,88,12,0.28)' : 'rgba(21,128,86,0.28)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Joint skeleton helper
  const drawLimb = (ax, ay, bx, by, w = 16, col = '#1E3A5F') => {
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    ctx.stroke();
  };
  const drawJoint = (x, y, r = 7) => {
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  };

  const cx = W * 0.5;
  let hip = [cx, 286], sh = [cx, 178], head = [cx, 138];
  let lKnee = [cx - 26, 362], lFoot = [cx - 28, floorY];
  let rKnee = [cx + 26, 362], rFoot = [cx + 28, floorY];
  let lHand = [cx - 56, 244], rHand = [cx + 56, 244];
  const glows = [];

  if (cur.id === 'ankle') {
    const lift = Math.max(0, wave) * 26;
    hip = [cx, 286 - lift]; sh = [cx, 178 - lift]; head = [cx, 138 - lift];
    lKnee = [cx - 26, 362 - lift]; lFoot = [cx - 28, floorY - lift * 0.6];
    rKnee = [cx + 34, 342]; rFoot = [cx + 42 + Math.cos(ph * 1.5) * 18, 412 + Math.sin(ph * 1.5) * 14];
    lHand = [cx - 48, 268 - lift]; rHand = [cx + 48, 268 - lift];
    glows.push([rFoot[0], rFoot[1], 32], [lFoot[0], lFoot[1] - 24, 28]);
  } else if (cur.id === 'swing') {
    const sw = wave * 88;
    hip = [cx, 282]; sh = [cx, 176]; head = [cx, 136];
    lKnee = [cx - 12, 362]; lFoot = [cx - 12, floorY];
    rKnee = [cx + 12 + sw * 0.58, 358 - Math.abs(sw) * 0.2];
    rFoot = [cx + 18 + sw, 430 - Math.abs(sw) * 0.42];
    lHand = [cx - 95, 224]; rHand = [cx + 52, 232];
    // Support pole on left
    drawLimb(cx - 95, 198, cx - 95, floorY, 4, '#64748B');
    glows.push([cx + 10, 294, 38], [rKnee[0], (hip[1] + rKnee[1]) * 0.5, 32]);
  } else if (cur.id === 'lunge') {
    const shift = wave * 78;
    const drop = Math.abs(wave) * 38;
    hip = [cx + shift, 296 + drop];
    sh = [cx + shift * 0.85, 192 + drop];
    head = [cx + shift * 0.85, 152 + drop];
    lFoot = [cx - 125, floorY];
    rFoot = [cx + 125, floorY];
    lKnee = [cx - 92 + Math.min(0, shift) * 0.35, 368 + (shift < 0 ? drop * 0.5 : 0)];
    rKnee = [cx + 92 + Math.max(0, shift) * 0.35, 368 + (shift > 0 ? drop * 0.5 : 0)];
    lHand = [sh[0] - 48, sh[1] + 54];
    rHand = [sh[0] + 48, sh[1] + 54];
    glows.push([cx + shift * 0.35, 342 + drop * 0.4, 42]);
  } else if (cur.id === 'squat') {
    const d = (0.5 + 0.5 * wave) * 66;
    hip = [cx - d * 0.42, 286 + d];
    sh = [cx + d * 0.16, 178 + d * 0.78];
    head = [cx + d * 0.22, 138 + d * 0.78];
    lKnee = [cx + 22 + d * 0.22, 362 + d * 0.2];
    lFoot = [cx - 8, floorY];
    rKnee = [cx + 36 + d * 0.22, 362 + d * 0.2];
    rFoot = [cx + 12, floorY];
    lHand = [sh[0] + 76, sh[1] + 34];
    rHand = [sh[0] + 92, sh[1] + 42];
    glows.push([(hip[0] + rKnee[0]) * 0.5, (hip[1] + rKnee[1]) * 0.5, 40]);
  } else if (cur.id === 'twist') {
    const tw = wave * 64;
    hip = [cx, 286]; sh = [cx, 178]; head = [cx + tw * 0.16, 138];
    lKnee = [cx - 34, 364]; lFoot = [cx - 42, floorY];
    rKnee = [cx + 34, 364]; rFoot = [cx + 42, floorY];
    lHand = [cx - 72 + tw, 206]; rHand = [cx + 72 + tw, 206];
    // Horizontal ski pole held across shoulders/chest
    drawLimb(lHand[0] - 45, lHand[1], rHand[0] + 45, rHand[1], 5, '#475569');
    glows.push([cx, 226, 44]);
  } else if (cur.id === 'quad') {
    const breathe = Math.sin(ph * 0.7) * 5;
    hip = [cx, 282]; sh = [cx, 176 + breathe]; head = [cx, 136 + breathe];
    lKnee = [cx - 12, 362]; lFoot = [cx - 12, floorY];
    rKnee = [cx + 14, 368]; rFoot = [cx - 26, 304 + breathe];
    lHand = [cx + 88, 212]; rHand = [rFoot[0] + 4, rFoot[1]];
    // Wall line on right
    drawLimb(cx + 96, 120, cx + 96, floorY, 6, '#94A3B8');
    glows.push([cx + 16, 328, 38]);
  } else if (cur.id === 'glute') {
    // Seated figure-4 on bench
    const lean = (0.5 + 0.5 * Math.sin(ph * 0.65)) * 22;
    drawLimb(cx - 88, 344, cx + 38, 344, 14, '#CBD5E1');
    drawLimb(cx - 70, 348, cx - 70, floorY, 10, '#94A3B8');
    drawLimb(cx + 20, 348, cx + 20, floorY, 10, '#94A3B8');
    hip = [cx - 32, 326];
    sh = [cx - 8 + lean, 224 + lean * 0.4];
    head = [cx + 4 + lean, 186 + lean * 0.4];
    lKnee = [cx + 48, 332]; lFoot = [cx + 52, floorY];
    rKnee = [cx + 24, 302]; rFoot = [cx + 52, 324];
    lHand = [cx + 38, 306]; rHand = [cx + 52, 316];
    glows.push([hip[0] + 6, hip[1] - 4, 40]);
  } else if (cur.id === 'calf') {
    const press = (0.5 + 0.5 * Math.sin(ph * 0.65)) * 18;
    hip = [cx + 12 + press, 294]; sh = [cx + 48 + press, 194]; head = [cx + 62 + press, 156];
    rKnee = [cx + 68 + press * 0.6, 366]; rFoot = [cx + 66, floorY];
    lKnee = [cx - 48, 372]; lFoot = [cx - 118, floorY];
    lHand = [cx + 126, 206]; rHand = [cx + 126, 222];
    drawLimb(cx + 132, 120, cx + 132, floorY, 6, '#94A3B8');
    glows.push([-84 + cx, 406, 36]);
  } else if (cur.id === 'hipflex') {
    const glide = (0.5 + 0.5 * Math.sin(ph * 0.65)) * 22;
    hip = [cx + glide, 346]; sh = [cx + glide, 240]; head = [cx + glide, 200];
    rKnee = [cx + 82 + glide * 0.4, 366]; rFoot = [cx + 86, floorY];
    lKnee = [cx - 56, floorY - 6]; lFoot = [cx - 134, floorY - 4];
    lHand = [cx + 28 + glide, 310]; rHand = [cx + 66 + glide * 0.4, 352];
    glows.push([cx - 18 + glide * 0.5, 356, 38]);
  } else {
    // Hamstring & foot arch release
    const reach = (0.5 + 0.5 * Math.sin(ph * 0.65)) * 26;
    hip = [cx - 42, 304]; sh = [cx + 28 + reach * 0.5, 238 + reach * 0.5]; head = [cx + 56 + reach * 0.5, 212 + reach * 0.5];
    lKnee = [cx - 34, 374]; lFoot = [cx - 44, floorY];
    rKnee = [cx + 28, 372]; rFoot = [cx + 96, floorY - 6];
    lHand = [cx + 42 + reach, 326 + reach * 0.5]; rHand = [cx + 56 + reach, 336 + reach * 0.5];
    glows.push([cx + 16, 344, 36], [rFoot[0], rFoot[1], 28]);
  }

  // Highlight active muscles behind skeleton
  glows.forEach(([gx, gy, gr]) => drawMuscleGlow(ctx, gx, gy, gr, glowColor, ph));

  // Draw limbs
  drawLimb(hip[0], hip[1], lKnee[0], lKnee[1], 15, '#475569');
  drawLimb(lKnee[0], lKnee[1], lFoot[0], lFoot[1], 13, '#475569');
  drawLimb(hip[0], hip[1], rKnee[0], rKnee[1], 15, '#1E3A5F');
  drawLimb(rKnee[0], rKnee[1], rFoot[0], rFoot[1], 13, '#1E3A5F');
  drawLimb(hip[0], hip[1], sh[0], sh[1], 20, isWarm ? '#C2410C' : '#158056');
  drawLimb(sh[0], sh[1] + 8, lHand[0], lHand[1], 11, '#334155');
  drawLimb(sh[0], sh[1] + 8, rHand[0], rHand[1], 11, '#1E3A5F');

  // Head
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.arc(head[0], head[1], 20, 0, Math.PI * 2);
  ctx.fill();

  [hip, sh, lKnee, rKnee].forEach(pt => drawJoint(pt[0], pt[1], 6));

  // Header & breathing/tempo cue pills
  drawPillCanvas(
    ctx,
    20,
    32,
    isWarm ? t('🔥 滑る前：動的ウォームアップ', '🔥 Before Skiing: Dynamic Warm-Up') : t('🧊 滑った後：静的クールダウン', '🧊 After Skiing: Static Cooldown'),
    accent,
    'left',
    15.5,
    'rgba(255,255,255,0.95)'
  );
  drawPillCanvas(
    ctx,
    W - 20,
    32,
    `${state.stretchIdx + 1} / ${list.length}`,
    '#142436',
    'right',
    15,
    'rgba(255,255,255,0.94)'
  );

  drawPillCanvas(
    ctx,
    W * 0.5,
    498,
    isWarm
      ? t('リズミカルに大きく動かす（反動で痛めない範囲）', 'Move smoothly & rhythmically within comfortable range')
      : t('息を止めず、気持ちよく伸びる強さで20〜30秒キープ', 'Breathe slowly and hold gently for 20–30 seconds'),
    accent,
    'center',
    15.5
  );
}

/* ================= 05B: SKI POLE GUIDE (EXTERNAL + SKIER POV) ================= */
function setPoleGuideView(view) {
  state.poleGuideView = view;
  applyDualView('poleGuideViewsGrid', 'poleGuideExtBox', 'poleGuidePovBox', 'poleGuideViewBothBtn', 'poleGuideViewExtBtn', 'poleGuideViewPovBtn', view);
  renderPoleGuide(0);
}

function togglePoleGuidePlay() {
  state.poleGuidePlaying = !state.poleGuidePlaying;
  updatePlayButtons();
}

function jumpPoleGuideStep(idx) {
  state.poleGuideStep = Math.max(0, Math.min(4, idx));
  state.poleGuidePhase = 0;
  renderPoleGuide(0);
}

function drawGlovedHandOnly(ctx, x, y, side, opts = {}) {
  const { tilt = 0, accent = '#158056', openPalm = false } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(side * 0.22 + tilt);

  // Forearm sleeve
  ctx.strokeStyle = '#1E3A5F';
  ctx.lineWidth = 28;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(side * 8, 22);
  ctx.lineTo(side * 66, 122);
  ctx.stroke();
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 20;
  ctx.beginPath();
  ctx.moveTo(side * 8, 22);
  ctx.lineTo(side * 66, 122);
  ctx.stroke();

  // Glove body
  ctx.fillStyle = '#1E293B';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-24, -18, 48, 38, 13);
  ctx.fill();
  ctx.stroke();

  // Thumb
  ctx.beginPath();
  ctx.roundRect(side < 0 ? 18 : -34, -8, 16, 18, 7);
  ctx.fill();
  ctx.stroke();

  if (openPalm) {
    // Open fingers silhouette indicating free hand
    for (let f = -1; f <= 1; f++) {
      ctx.beginPath();
      ctx.roundRect(f * 13 - 5, -34, 10, 20, 5);
      ctx.fill();
      ctx.stroke();
    }
  }

  ctx.fillStyle = accent;
  ctx.fillRect(-15, -6, 30, 5);
  ctx.restore();
}

function renderPoleGuide(dt = 0) {
  const stepDt = state.poleGuidePlaying ? dt : 0;
  if (stepDt > 0) state.poleGuidePhase += stepDt;
  const ph = state.poleGuidePhase;
  const step = state.poleGuideStep || 0;

  for (let i = 0; i < 5; i++) {
    const b = document.getElementById(`poleGuideStep${i}`);
    if (b) b.className = 'pill-btn' + (i === step ? ' active-primary' : '');
  }

  const readout = document.getElementById('poleGuideReadout');
  if (readout) {
    const msgs = [
      t('<strong>① ストラップは「下から上へ」通して握る：</strong>輪の下から手をくぐらせ、上からストラップごとグリップを握ります。手首で重さを支えられるため軽く握るだけで安定し、転倒時も親指の怪我（スキーヤー母指）を防げます。', '<strong>1. Enter Straps From Below:</strong> Pass your hand up through the loop from underneath, then grip the handle together with the webbing. Your wrist carries the load with a relaxed grip, and releasing in a fall protects your thumb (prevents Skier\'s Thumb).'),
      t('<strong>② タイミング＆バランスのため（杖ではない）：</strong>両手をお盆の位置（視界の下端）に保つと重心が安定します。ターン切替で手首を軽く返して雪面を「トン」と触れるだけで、次のターンへ入るリズムが自然と整います。', '<strong>2. For Timing &amp; Balance (Not Crutches):</strong> Keeping both hands forward in view stabilizes your balance. A light wrist-flick touch on the snow acts as a metronome to trigger each turn transition smoothly—never lean weight onto the shaft.'),
      t('<strong>③ 起き上がり＆平地移動の心強い補助：</strong>転んだ後は板を斜面と直角（谷側）に揃え、山側の雪にストックを突いてお尻を板の上へ押し上げます。平地・連絡コースでは斜め後ろへ押して推進力に使えます（詳しくは06C・04章）。', '<strong>3. Helpful for Standing Up &amp; Flats:</strong> After a fall, align skis across the slope and plant poles firmly into uphill snow to lift your hips over your boots. On flat cat-tracks, angle poles backward to push smoothly (see Ch. 06C &amp; 04).'),
      t('<strong>④ リフトに乗るときは「ストラップから手を抜き、2本を片手に束ねる」：</strong>待機列の時点で必ずストラップを外しましょう。万一リフトに引っかかっても手を離せば安全で、空いた片手で椅子をしっかり支えられます（詳しくは06B章）。', '<strong>4. On Chairlifts: Straps Off &amp; Bundle in 1 Hand:</strong> Always slip both hands out of the straps before the loading gate and hold both poles together in one hand. This prevents snagging injuries and leaves your other hand free to catch the chair (see Ch. 06B).'),
      t('<strong>⑤ 実は「ストックなし」でも普通に滑れる：</strong>スキーは足裏の重心とエッジ角で曲がり・止まります。初心者が最初にストックに頼りすぎると後傾の原因になることも。慣れるまで手ぶら（ノーストック）で滑る練習もプロ推奨の王道です。', '<strong>5. You Don\'t Even Need Poles to Ski:</strong> Skis turn and stop through foot balance and edging—not poles. Ski schools often start beginners pole-free to avoid leaning on shafts or dropping hands behind hips. Feel free to ski without them on your first runs!')
    ];
    readout.className = 'info-box ' + (step === 3 ? 'warn' : (step === 0 || step === 4) ? 'ideal' : 'primary');
    readout.innerHTML = `<p>${msgs[step]}</p>`;
  }

  // ================= EXTERNAL / DIAGRAM CANVAS =================
  const c = document.getElementById('poleGuideCanvas');
  if (c && state.poleGuideView !== 'pov') {
    const ctx = c.getContext('2d');
    const W = c.width, H = c.height;
    ctx.clearRect(0, 0, W, H);

    if (step === 0) {
      // MODE 0: STRAP ENTRY — SIDE-BY-SIDE OK (UP FROM BELOW) vs NG (DOWN FROM TOP)
      ctx.fillStyle = '#F8FBFF';
      ctx.fillRect(0, 0, W, H);

      // Left OK Card & Right NG Card
      const drawCard = (x, y, w, h, borderCol, bgCol) => {
        ctx.save();
        ctx.fillStyle = bgCol;
        ctx.strokeStyle = borderCol;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, 16);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      };
      drawCard(26, 62, 442, 452, '#158056', '#F2FBF7');
      drawCard(492, 62, 442, 452, '#DF4A26', '#FFF6F4');

      // --- LEFT: CORRECT (UP FROM BELOW) ---
      const cycle = (ph * 0.42) % 1; // 0..0.45 enter up, 0.45..0.75 grip down, 0.75..1.0 hold
      const upT = liftSmoothstep(Math.min(1, cycle / 0.45));
      const downT = cycle < 0.45 ? 0 : liftSmoothstep(Math.min(1, (cycle - 0.45) / 0.28));

      const gx = 290, gy = 250; // Grip center
      // Pole shaft extending downward
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(gx, gy + 66);
      ctx.lineTo(gx, 488);
      ctx.stroke();
      // Grip handle
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(gx - 22, gy - 66, 44, 134, 14);
      ctx.fill();
      ctx.stroke();
      // Grip cap
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.roundRect(gx - 26, gy - 72, 52, 22, 8);
      ctx.fill();

      // Back half of strap loop (behind hand)
      ctx.strokeStyle = '#158056';
      ctx.lineWidth = 11;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(gx - 18, gy - 54);
      ctx.bezierCurveTo(gx - 128, gy - 64, gx - 146, gy + 56, gx - 20, gy + 30);
      ctx.stroke();

      // Animated hand entering UP through bottom of loop then resting onto grip
      const handX = (gx - 115) + upT * 52 + downT * 56;
      const handY = (gy + 112) - upT * 136 + downT * 36;
      const handAng = -0.55 + upT * 0.4 + downT * 0.18;

      ctx.save();
      ctx.translate(handX, handY);
      ctx.rotate(handAng);
      // Forearm
      ctx.strokeStyle = '#2563A6';
      ctx.lineWidth = 30;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-12, 16);
      ctx.lineTo(-96, 86);
      ctx.stroke();
      // Glove palm
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-24, -22, 54, 42, 14);
      ctx.fill();
      ctx.stroke();
      // Thumb resting safely on grip side (not trapped!)
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.roundRect(14, -30, 18, 22, 8);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Front webbing of strap resting cleanly OVER wrist / between palm & grip
      ctx.strokeStyle = '#10B981';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(gx - 18, gy - 44);
      ctx.quadraticCurveTo(gx - 74, gy - 6, gx - 22, gy + 24);
      ctx.stroke();

      // Clear green directional arrows: ① UP from below -> ② Grip down
      drawArrowCanvas(ctx, gx - 118, gy + 96, gx - 88, gy - 12, '#158056', 4.5);
      drawArrowCanvas(ctx, gx - 64, gy - 32, gx - 22, gy - 4, '#158056', 4.2);

      drawPillCanvas(ctx, 247, 94, t('✓ 正解：下から手を通して握る', '✓ Correct: Up From Below, Then Grip'), '#158056', 'center', 16);
      drawPillCanvas(ctx, 134, 412, t('① 下から上へ通す', '1. Up from bottom'), '#158056', 'center', 14.5);
      drawPillCanvas(ctx, 332, 152, t('② ストラップごと握る', '2. Grip over strap'), '#158056', 'center', 14.5);
      drawPillCanvas(ctx, 247, 480, t('手首が支えてくれる＆親指が安全！', 'Wrist supports weight & thumb stays safe!'), '#158056', 'center', 14.5);

      // --- RIGHT: WRONG (DOWN FROM TOP) ---
      const wx = 754, wy = 250;
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(wx, wy + 66);
      ctx.lineTo(wx, 488);
      ctx.stroke();
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(wx - 22, wy - 66, 44, 134, 14);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.roundRect(wx - 26, wy - 72, 52, 22, 8);
      ctx.fill();

      // Twisted wrong strap loop from top
      ctx.strokeStyle = '#DF4A26';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(wx - 18, wy - 54);
      ctx.bezierCurveTo(wx - 115, wy - 102, wx - 115, wy + 22, wx - 20, wy + 18);
      ctx.stroke();

      // Hand entering DOWN from above (wrong!)
      const wob = Math.sin(ph * 4.5) * 4;
      ctx.save();
      ctx.translate(wx - 20, wy + 6 + wob);
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 30;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-16, -6);
      ctx.lineTo(-104, -76);
      ctx.stroke();
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#DF4A26';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-24, -22, 54, 42, 14);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Red warning pulse at thumb base pinch point
      drawPulseRing(ctx, wx - 24, wy - 10, ph * 1.3, '#DF4A26', 14, 24);
      drawArrowCanvas(ctx, wx - 118, wy - 92, wx - 72, wy - 36, '#DF4A26', 4.5);

      drawPillCanvas(ctx, 713, 94, t('✕ NG：上から手を通す', '✕ Wrong: Down From Above'), '#DF4A26', 'center', 16);
      drawPillCanvas(ctx, 636, 358, t('親指の付け根に食い込む！', 'Traps & twists thumb base!'), '#DF4A26', 'center', 14.5);
      drawPillCanvas(ctx, 713, 480, t('転倒時に「スキーヤー母指」の原因に', 'Causes Skier\'s Thumb sprain on falls'), '#DF4A26', 'center', 14.5);

      drawPillCanvas(ctx, 20, 32, t('外から図解（ストラップの通し方）', 'External Diagram (Strap Entry)'), '#142436', 'left', 15.5, 'rgba(255,255,255,0.95)');
    } else if (step === 1) {
      // MODE 1: TIMING & BALANCE — SMOOTH S-TURN WITH LIGHT WRIST-FLICK POLE TOUCH
      drawDraftingSkyAndSnow(ctx, W, H, 180, ph * 110, ph * 14);

      const turn = Math.sin(ph * 1.45); // -1 (left) <-> +1 (right)
      const touchWindow = Math.max(0, 1 - Math.abs(Math.abs(turn) - 0.88) * 6.5);
      const sx = W * 0.5 + turn * 175;
      const sy = 365 + Math.cos(ph * 2.9) * 8;

      // S-turn carved ribbon behind skier
      ctx.save();
      ctx.strokeStyle = 'rgba(37,99,166,0.28)';
      ctx.lineWidth = 42;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const u = i / 24;
        const px = W * 0.5 + Math.sin(ph * 1.45 - u * 3.1) * (175 * (1 - u * 0.55));
        const py = sy + 64 - u * 238;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();

      // Forward "tray" hands zone indicator around skier hands
      const torsoLean = turn * 16;
      const hip = [sx, sy - 22];
      const sh = [sx + torsoLean * 0.5, sy - 114];
      const head = [sh[0] + torsoLean * 0.2, sh[1] - 34];
      const lHand = [sh[0] - 66, sh[1] + 50 + (turn < 0 ? -touchWindow * 10 : 0)];
      const rHand = [sh[0] + 66, sh[1] + 50 + (turn > 0 ? -touchWindow * 10 : 0)];

      // Skis angled into turn
      ctx.save();
      ctx.strokeStyle = '#1B365D';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      const skiAngle = turn * 0.28;
      [-26, 26].forEach(dx => {
        ctx.beginPath();
        ctx.moveTo(sx + dx - Math.sin(skiAngle) * 32, sy + 72);
        ctx.lineTo(sx + dx + Math.sin(skiAngle) * 48, sy + 18);
        ctx.stroke();
      });
      ctx.restore();

      // Legs & torso (athletic upper-lower separation, shoulders level!)
      const drawSeg = (a, b, w, col) => {
        ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      };
      drawSeg(hip, [sx - 24 + turn * 12, sy + 20], 16, '#334155');
      drawSeg([sx - 24 + turn * 12, sy + 20], [sx - 24, sy + 56], 14, '#1E293B');
      drawSeg(hip, [sx + 24 + turn * 12, sy + 20], 16, '#1E3A5F');
      drawSeg([sx + 24 + turn * 12, sy + 20], [sx + 24, sy + 56], 14, '#0F172A');
      drawSeg(hip, sh, 28, '#2563A6');
      // Arms held forward steadily
      drawSeg([sh[0] - 18, sh[1] + 8], lHand, 12, '#1E3A5F');
      drawSeg([sh[0] + 18, sh[1] + 8], rHand, 12, '#1E3A5F');
      // Helmet head
      ctx.fillStyle = '#0F172A';
      ctx.beginPath(); ctx.arc(head[0], head[1], 21, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath(); ctx.roundRect(head[0] - 13, head[1] - 6, 26, 10, 4); ctx.fill();

      // Poles: light wrist flick on inside pole at turn switch!
      const lTip = turn < 0
        ? [lHand[0] - 26 - touchWindow * 18, lHand[1] + 118 + touchWindow * 18]
        : [lHand[0] - 46, lHand[1] + 104];
      const rTip = turn > 0
        ? [rHand[0] + 26 + touchWindow * 18, rHand[1] + 118 + touchWindow * 18]
        : [rHand[0] + 46, rHand[1] + 104];
      drawSeg(lHand, lTip, 4.5, '#0F172A');
      drawSeg(rHand, rTip, 4.5, '#0F172A');
      // Baskets
      [lTip, rTip].forEach(pt => {
        ctx.fillStyle = '#DF4A26';
        ctx.beginPath(); ctx.ellipse(pt[0], pt[1] - 10, 10, 3.5, 0, 0, Math.PI * 2); ctx.fill();
      });

      // Ripple ring at light pole touch moment!
      if (touchWindow > 0.25) {
        const tapPt = turn < 0 ? lTip : rTip;
        drawPulseRing(ctx, tapPt[0], tapPt[1], ph * 3.2, '#158056', 10, 26);
        drawPillCanvas(ctx, tapPt[0], tapPt[1] - 32, t('トン！（切替の合図）', 'Tap! (Turn cue)'), '#158056', 'center', 14.5);
      }

      // Level balance line across hands
      ctx.save();
      ctx.strokeStyle = 'rgba(21,128,86,0.55)';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.moveTo(lHand[0] - 22, lHand[1]); ctx.lineTo(rHand[0] + 22, rHand[1]); ctx.stroke();
      ctx.restore();

      drawPillCanvas(ctx, 20, 32, t('外から（リズム＆バランス）', 'External (Rhythm & Balance)'), '#142436', 'left', 15.5, 'rgba(255,255,255,0.95)');
      drawPillCanvas(ctx, W - 20, 32, t('体重はかけない・合図だけ', 'Light tap only — no leaning'), '#158056', 'right', 14.5, 'rgba(255,255,255,0.94)');
      drawPillCanvas(ctx, W * 0.5, 502, t('両手は前で水平キープ → 手首だけ軽く「トン」で次のターンへ', 'Keep hands level in front → light wrist flick triggers the next turn'), '#2563A6', 'center', 15);
    } else if (step === 2) {
      // MODE 2: STAND-UP & FLATS — PUSHING UP OFF UPHILL SNOW WITH BOTH POLES
      const cycle = (ph * 0.34) % 1;
      const riseT = cycle < 0.15 ? 0 : cycle < 0.72 ? liftSmoothstep((cycle - 0.15) / 0.57) : 1;

      // Sloped snow backdrop (left = uphill, right = downhill)
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#E3F0FC'); sky.addColorStop(0.55, '#F5F9FF'); sky.addColorStop(1, '#DCE7F4');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      const slopeY = x => 296 + (x / W) * 140;
      ctx.fillStyle = '#EEF4FB';
      ctx.beginPath(); ctx.moveTo(0, slopeY(0)); ctx.lineTo(W, slopeY(W)); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(0, slopeY(0)); ctx.lineTo(W, slopeY(W)); ctx.stroke();

      // Skis parked perpendicular across slope (downhill side of body, won't slide!)
      const bootX = 540, bootY = slopeY(bootX) - 6;
      ctx.fillStyle = '#1B365D';
      ctx.beginPath(); ctx.roundRect(bootX - 36, bootY - 6, 72, 12, 5); ctx.fill();

      // Skier smoothly pushing hips from uphill seated position UP over boots!
      const hipX = 434 + riseT * 102;
      const hipY = (slopeY(434) - 24) - riseT * 84;
      const shX = hipX + 18 + riseT * 8;
      const shY = hipY - (74 + riseT * 18);
      const headX = shX + 10;
      const headY = shY - 30;
      const kneeX = 496 + riseT * 52;
      const kneeY = (slopeY(496) - 46) - riseT * 26;

      // Both poles planted firmly into UPHILL snow behind/beside hip
      const plantX = 354, plantY = slopeY(plantX);
      const gripX = 386 + riseT * 58;
      const gripY = (slopeY(386) - 96) - riseT * 36;

      const drawSeg = (a, b, w, col) => {
        ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      };
      // Twin planted poles into uphill snow
      drawSeg([gripX - 6, gripY], [plantX - 8, plantY], 5.5, '#0F172A');
      drawSeg([gripX + 6, gripY + 4], [plantX + 8, plantY + 2], 5.5, '#334155');
      ctx.fillStyle = '#DF4A26';
      ctx.beginPath(); ctx.ellipse(plantX, plantY - 8, 13, 4.5, 0, 0, Math.PI * 2); ctx.fill();

      // Skier body
      drawSeg([hipX, hipY], [kneeX, kneeY], 18, '#334155');
      drawSeg([kneeX, kneeY], [bootX, bootY - 4], 15, '#1E293B');
      drawSeg([hipX, hipY], [shX, shY], 24, '#2563A6');
      drawSeg([shX, shY + 10], [gripX, gripY], 12, '#1E3A5F');
      drawSeg([shX + 6, shY + 16], [gripX + 8, gripY + 8], 12, '#0F172A');
      ctx.fillStyle = '#0F172A';
      ctx.beginPath(); ctx.arc(headX, headY, 20, 0, Math.PI * 2); ctx.fill();

      // Push-up force arrow
      drawArrowCanvas(ctx, 412, slopeY(412) - 44, 526, slopeY(526) - 134, '#158056', 5);
      drawPulseRing(ctx, plantX, plantY, ph * 1.4, '#158056', 10, 22);

      drawPillCanvas(ctx, 20, 32, t('外から（起き上がりの支点）', 'External (Stand-Up Leverage)'), '#142436', 'left', 15.5, 'rgba(255,255,255,0.95)');
      drawPillCanvas(ctx, 250, slopeY(250) - 52, t('山側の雪に2本まとめて突く', 'Plant both poles into uphill snow'), '#158056', 'center', 15);
      drawPillCanvas(ctx, 735, slopeY(735) - 62, t('板は斜面と直角に置く', 'Keep skis across slope'), '#2563A6', 'center', 14.5);
      drawPillCanvas(ctx, W * 0.5, 502, t('ストックをテコにしてお尻を板の上へ（平地移動も両手で後ろへ押すだけ）', 'Use poles as leverage to hoist hips over boots (and push backward on flats)'), '#158056', 'center', 15);
    } else if (step === 3) {
      // MODE 3: CHAIRLIFT — STRAPS OFF & BUNDLE BOTH POLES IN ONE HAND
      drawDraftingSkyAndSnow(ctx, W, H, 434, 0, 0);

      // Incoming chairlift overhead & seat approaching from left
      const chairShift = Math.sin(ph * 1.1) * 18;
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, 88); ctx.lineTo(W, 88); ctx.stroke();
      const chX = 248 + chairShift;
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(chX, 88); ctx.lineTo(chX, 276); ctx.stroke();
      ctx.fillStyle = '#1E3A5F';
      ctx.beginPath(); ctx.roundRect(chX - 58, 274, 118, 20, 7); ctx.fill();
      ctx.fillStyle = '#334155';
      ctx.beginPath(); ctx.roundRect(chX - 58, 204, 18, 86, 6); ctx.fill();

      // Yellow "LOAD HERE" line
      ctx.fillStyle = '#EAB308';
      ctx.fillRect(540, 428, 120, 10);

      // Skier waiting at load line holding BOTH poles bundled in one hand (straps dangling free!)
      const sx = 600, sy = 428;
      const drawSeg = (a, b, w, col) => {
        ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      };
      // Skis parallel
      ctx.fillStyle = '#1B365D';
      ctx.beginPath(); ctx.roundRect(sx - 64, sy - 6, 138, 10, 4); ctx.fill();
      // Body facing right, looking back toward chair on left
      drawSeg([sx - 4, sy - 10], [sx + 4, sy - 76], 16, '#1E293B');
      drawSeg([sx + 4, sy - 76], [sx - 4, sy - 134], 18, '#334155');
      drawSeg([sx - 4, sy - 134], [sx + 4, sy - 218], 26, '#2563A6');
      // Free inside hand reaching gently back toward approaching chair
      drawSeg([sx - 4, sy - 208], [sx - 76, sy - 166], 13, '#158056');
      ctx.fillStyle = '#158056';
      ctx.beginPath(); ctx.arc(sx - 80, sy - 164, 12, 0, Math.PI * 2); ctx.fill();
      // Outside hand holding BOTH poles bundled horizontally!
      const holdX = sx + 68, holdY = sy - 170;
      drawSeg([sx + 10, sy - 206], [holdX, holdY], 13, '#1E3A5F');
      // Two parallel bundled poles (tips clear of snow!)
      drawSeg([holdX - 42, holdY + 12], [holdX + 148, holdY - 22], 5, '#0F172A');
      drawSeg([holdX - 40, holdY + 20], [holdX + 150, holdY - 14], 5, '#475569');
      // Loose dangling straps (clearly NOT around wrist!)
      const swing = Math.sin(ph * 3.2) * 8;
      ctx.strokeStyle = '#DF4A26'; ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(holdX - 38, holdY + 14);
      ctx.quadraticCurveTo(holdX - 54 + swing, holdY + 56, holdX - 32 + swing, holdY + 70);
      ctx.quadraticCurveTo(holdX - 18 + swing, holdY + 52, holdX - 30, holdY + 18);
      ctx.stroke();
      // Glove holding bundle
      ctx.fillStyle = '#0F172A';
      ctx.beginPath(); ctx.arc(holdX, holdY + 6, 13, 0, Math.PI * 2); ctx.fill();
      // Head looking back toward chair
      ctx.fillStyle = '#0F172A';
      ctx.beginPath(); ctx.arc(sx - 2, sy - 252, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath(); ctx.roundRect(sx - 20, sy - 258, 16, 10, 4); ctx.fill();

      drawPulseRing(ctx, holdX, holdY + 6, ph * 1.4, '#158056', 16, 26);
      drawPillCanvas(ctx, 20, 32, t('外から（リフト乗車時の持ち方）', 'External (Chairlift Pole Hold)'), '#142436', 'left', 15.5, 'rgba(255,255,255,0.95)');
      drawPillCanvas(ctx, 764, 178, t('✓ 2本を片手に束ねる', '✓ Bundle both poles in 1 hand'), '#158056', 'center', 15);
      drawPillCanvas(ctx, 764, 344, t('✓ ストラップは必ず外す！', '✓ Straps OFF wrists!'), '#DF4A26', 'center', 15);
      drawPillCanvas(ctx, 412, 232, t('空いた手で椅子を支える', 'Free hand catches chair'), '#2563A6', 'center', 14.5);
      drawPillCanvas(ctx, W * 0.5, 502, t('引っかかり事故を防ぐため、リフト待ちの時点でストラップから手を抜いて束ねます', 'Slip straps off in the lift queue and hold both poles in one hand to prevent snagging'), '#C97A10', 'center', 15);
    } else {
      // MODE 4: POLE-FREE SKIING — BALANCED SKIER GLIDING SMOOTHLY WITHOUT POLES
      drawDraftingSkyAndSnow(ctx, W, H, 180, ph * 105, ph * 12);

      const turn = Math.sin(ph * 1.35);
      const sx = W * 0.5 + turn * 165;
      const sy = 365 + Math.cos(ph * 2.7) * 7;

      // Clean carved S-tracks on snow
      ctx.save();
      ctx.strokeStyle = 'rgba(21,128,86,0.30)';
      ctx.lineWidth = 38;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const u = i / 24;
        const px = W * 0.5 + Math.sin(ph * 1.35 - u * 3.0) * (165 * (1 - u * 0.55));
        const py = sy + 64 - u * 238;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();

      const hip = [sx, sy - 22];
      const sh = [sx + turn * 8, sy - 114];
      const head = [sh[0] + turn * 3, sh[1] - 34];
      const lHand = [sh[0] - 62, sh[1] + 46];
      const rHand = [sh[0] + 62, sh[1] + 46];

      const drawSeg = (a, b, w, col) => {
        ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      };
      // Skis carving cleanly
      ctx.strokeStyle = '#158056'; ctx.lineWidth = 9; ctx.lineCap = 'round';
      const skiAng = turn * 0.28;
      [-26, 26].forEach(dx => {
        ctx.beginPath();
        ctx.moveTo(sx + dx - Math.sin(skiAng) * 32, sy + 72);
        ctx.lineTo(sx + dx + Math.sin(skiAng) * 48, sy + 18);
        ctx.stroke();
      });
      drawSeg(hip, [sx - 24 + turn * 10, sy + 20], 16, '#334155');
      drawSeg([sx - 24 + turn * 10, sy + 20], [sx - 24, sy + 56], 14, '#1E293B');
      drawSeg(hip, [sx + 24 + turn * 10, sy + 20], 16, '#1E3A5F');
      drawSeg([sx + 24 + turn * 10, sy + 20], [sx + 24, sy + 56], 14, '#0F172A');
      drawSeg(hip, sh, 28, '#158056');
      // Empty hands held lightly forward ("invisible tray")
      drawSeg([sh[0] - 18, sh[1] + 8], lHand, 12, '#1E3A5F');
      drawSeg([sh[0] + 18, sh[1] + 8], rHand, 12, '#1E3A5F');
      [lHand, rHand].forEach(pt => {
        ctx.fillStyle = '#0F172A';
        ctx.beginPath(); ctx.arc(pt[0], pt[1], 11, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = '#0F172A';
      ctx.beginPath(); ctx.arc(head[0], head[1], 21, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath(); ctx.roundRect(head[0] - 13, head[1] - 6, 26, 10, 4); ctx.fill();

      // Vertical emerald plumb line from hip straight to boots
      drawArrowCanvas(ctx, hip[0], hip[1], sx, sy + 52, '#158056', 4, true);

      drawPillCanvas(ctx, 20, 32, t('外から（ノーストック滑走）', 'External (Pole-Free Skiing)'), '#142436', 'left', 15.5, 'rgba(255,255,255,0.95)');
      drawPillCanvas(ctx, W - 20, 32, t('✓ ストックなしでも自在に曲がれる', '✓ Full control without poles'), '#158056', 'right', 14.5, 'rgba(255,255,255,0.94)');
      drawPillCanvas(ctx, W * 0.5, 502, t('曲がる・止まるのは「足と重心」！初日に手ぶらで練習するのも王道です', 'Balance & edging steer your skis—pole-free practice on Day 1 is a classic pro drill!'), '#158056', 'center', 15);
    }
  }

  // ================= SKIER POV CANVAS =================
  const p = document.getElementById('poleGuidePovCanvas');
  if (p && state.poleGuideView !== 'ext') {
    const ctx = p.getContext('2d');
    const W = p.width, H = p.height;
    ctx.clearRect(0, 0, W, H);

    if (step === 0) {
      // POV 0: LOOKING AT YOUR OWN GLOVED HANDS WITH PROPER UNDER-LOOP STRAP GRIP
      drawPovWorld(ctx, W, H, { horizonY: 174, vpX: W * 0.5, roll: 0, curve: 0, flowDist: 0, isFlat: true });
      drawComPovSki(ctx, { baseX: 374, tipX: 416, baseY: H + 8, tipY: 326, highlightColor: 'rgba(21,128,86,0.32)', isLeft: true });
      drawComPovSki(ctx, { baseX: 586, tipX: 544, baseY: H + 8, tipY: 326, highlightColor: 'rgba(21,128,86,0.32)', isLeft: false });

      const relax = Math.sin(ph * 2.4) * 4;
      // Draw both hands holding poles with green strap cleanly wrapping from UNDER palm
      [-1, 1].forEach(side => {
        const hx = side < 0 ? 226 : 734;
        const hy = 398 + relax;
        drawComPovHand(ctx, hx, hy, side, { warning: false });
        // Highlight visible green strap cradling wrist/palm from below
        ctx.save();
        ctx.strokeStyle = '#10B981';
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(hx - side * 8, hy - 22);
        ctx.quadraticCurveTo(hx + side * 34, hy + 2, hx + side * 18, hy + 28);
        ctx.stroke();
        ctx.restore();
      });

      drawPillCanvas(ctx, 20, 32, t('スキーヤー目線（正しい握り）', 'Skier POV (Proper Grip)'), '#2563A6', 'left', 15.5, 'rgba(255,255,255,0.95)');
      drawPillCanvas(ctx, W * 0.5, 250, t('✓ ストラップが手のひらを下から支える → 軽く握るだけでOK', '✓ Strap cradles palm from below → relaxed light grip'), '#158056', 'center', 15);
      drawPillCanvas(ctx, 226, 336, t('下から通して握る', 'Up from underneath'), '#158056', 'center', 14);
      drawPillCanvas(ctx, 734, 336, t('親指が自由に動く', 'Thumb stays free'), '#158056', 'center', 14);
    } else if (step === 1) {
      // POV 1: TIMING & BALANCE — HANDS IN FORWARD FRAME + LIGHT WRIST-FLICK TOUCH
      const turn = Math.sin(ph * 1.45);
      const touchWindow = Math.max(0, 1 - Math.abs(Math.abs(turn) - 0.88) * 6.5);
      const bob = Math.cos(ph * 2.9) * 3;
      drawPovWorld(ctx, W, H, { horizonY: 168 + bob * 0.4, vpX: W * 0.5, roll: 0, curve: 0, flowDist: ph * 2.8 });

      // Skis gently tracking turns
      const tipShift = turn * 28;
      drawComPovSki(ctx, { baseX: 374, tipX: 416 + tipShift, baseY: H + 8, tipY: 322, highlightColor: 'rgba(21,128,86,0.42)', isLeft: true });
      drawComPovSki(ctx, { baseX: 586, tipX: 544 + tipShift, baseY: H + 8, tipY: 322, highlightColor: 'rgba(21,128,86,0.42)', isLeft: false });

      // Forward "tray" zones
      ctx.save();
      ctx.strokeStyle = 'rgba(21,128,86,0.5)';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([7, 5]);
      ctx.beginPath(); ctx.arc(178, 424, 46, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(782, 424, 46, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();

      // Subtle wrist-flick pole tap on the inside side at turn switch!
      const flickL = turn < 0 ? touchWindow : 0;
      const flickR = turn > 0 ? touchWindow : 0;
      drawComPovHand(ctx, 178 + flickL * 18, 424 - flickL * 16 + bob, -1, { tilt: flickL * 0.34, warning: false });
      drawComPovHand(ctx, 782 - flickR * 18, 424 - flickR * 16 + bob, 1, { tilt: -flickR * 0.34, warning: false });

      if (touchWindow > 0.25) {
        const tapX = turn < 0 ? 278 : 682;
        const tapY = 336;
        // Brief visible pole shaft flicking out to tap snow ahead-side
        ctx.save();
        ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 5; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(turn < 0 ? 196 : 764, 408);
        ctx.lineTo(tapX, tapY);
        ctx.stroke();
        ctx.fillStyle = '#DF4A26';
        ctx.beginPath(); ctx.ellipse(tapX, tapY, 10, 4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        drawPulseRing(ctx, tapX, tapY, ph * 3.4, '#158056', 10, 26);
        drawPillCanvas(ctx, tapX, tapY - 30, t('トン！→ ターン切替', 'Tap! → Switch turn'), '#158056', 'center', 14.5);
      }

      drawPillCanvas(ctx, 20, 32, t('スキーヤー目線（タイミング＆バランス）', 'Skier POV (Timing & Balance)'), '#2563A6', 'left', 15.5, 'rgba(255,255,255,0.95)');
      drawPillCanvas(ctx, W * 0.5, 118, t('両手を視界の下端にキープ → 軽く「トン」でリズム取り', 'Keep both hands in lower view → light tap sets turn rhythm'), '#158056', 'center', 15);
    } else if (step === 2) {
      // POV 2: RISING SMOOTHLY FROM SEATED TO STANDING USING POLES PLANTED IN UPHILL SNOW
      const cycle = (ph * 0.34) % 1;
      const riseT = cycle < 0.15 ? 0 : cycle < 0.72 ? liftSmoothstep((cycle - 0.15) / 0.57) : 1;
      const horizonY = 128 + riseT * 46;
      const roll = (1 - riseT) * 0.14;
      drawPovWorld(ctx, W, H, { horizonY, vpX: W * 0.5, roll, curve: 0, flowDist: 0, isFlat: false });

      // Skis across view coming neatly underfoot as you stand
      drawComPovSki(ctx, { baseX: 374, tipX: 416, baseY: H + 8, tipY: 386 - riseT * 60, highlightColor: 'rgba(21,128,86,0.4)', isLeft: true });
      drawComPovSki(ctx, { baseX: 586, tipX: 544, baseY: H + 8, tipY: 386 - riseT * 60, highlightColor: 'rgba(21,128,86,0.4)', isLeft: false });

      // Both poles planted into uphill snow on left pushing body upward
      const pushY = 390 + riseT * 52;
      drawComPovHand(ctx, 186, pushY, -1, { tilt: -0.15, warning: false });
      drawComPovHand(ctx, 248, pushY + 12, -1, { tilt: -0.05, warning: false });
      drawArrowCanvas(ctx, 480, 340 - riseT * 40, 480, 246 - riseT * 40, '#158056', 5);

      drawPillCanvas(ctx, 20, 32, t('スキーヤー目線（起き上がり）', 'Skier POV (Standing Up)'), '#2563A6', 'left', 15.5, 'rgba(255,255,255,0.95)');
      drawPillCanvas(ctx, W * 0.5, 118, riseT > 0.72
        ? t('✓ 板の真上へスムーズに起き上がり完了！', '✓ Standing smoothly centered over skis!')
        : t('山側に2本まとめて突いて腰を前・上へ押し上げる', 'Plant both poles uphill & push hips forward/up'), '#158056', 'center', 15);
    } else if (step === 3) {
      // POV 3: CHAIRLIFT — STRAPS OFF, BOTH POLES BUNDLED IN LEFT HAND, RIGHT HAND FREE
      drawPovWorld(ctx, W, H, { horizonY: 176, vpX: W * 0.5, roll: 0, curve: 0, flowDist: 0, isFlat: true });

      // Yellow Load Here line on snow ahead
      ctx.fillStyle = 'rgba(234,179,8,0.85)';
      ctx.fillRect(280, 336, 400, 12);
      drawPillCanvas(ctx, W * 0.5, 314, t('乗車位置ライン', 'LOAD HERE LINE'), '#854D0E', 'center', 14, 'rgba(254,249,195,0.95)');

      drawComPovSki(ctx, { baseX: 374, tipX: 416, baseY: H + 8, tipY: 348, highlightColor: 'rgba(21,128,86,0.35)', isLeft: true });
      drawComPovSki(ctx, { baseX: 586, tipX: 544, baseY: H + 8, tipY: 348, highlightColor: 'rgba(21,128,86,0.35)', isLeft: false });

      // Left hand holding BOTH poles bundled diagonally + dangling straps visibly OFF wrist!
      const bx = 216, by = 422;
      ctx.save();
      ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 6.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(bx - 120, by + 44); ctx.lineTo(bx + 150, by - 58); ctx.stroke();
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 6.5;
      ctx.beginPath(); ctx.moveTo(bx - 114, by + 56); ctx.lineTo(bx + 156, by - 46); ctx.stroke();
      // Loose straps swinging underneath
      const sw = Math.sin(ph * 3.0) * 8;
      ctx.strokeStyle = '#DF4A26'; ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(bx - 42, by + 18);
      ctx.quadraticCurveTo(bx - 52 + sw, by + 76, bx - 22 + sw, by + 84);
      ctx.quadraticCurveTo(bx - 8 + sw, by + 62, bx - 26, by + 16);
      ctx.stroke();
      ctx.restore();
      drawGlovedHandOnly(ctx, bx, by, -1, { accent: '#158056' });

      // Right hand completely FREE & OPEN to catch the chair!
      drawGlovedHandOnly(ctx, 764, 412 + Math.sin(ph * 2.2) * 5, 1, { accent: '#2563A6', openPalm: true });

      drawPillCanvas(ctx, 20, 32, t('スキーヤー目線（リフト待機）', 'Skier POV (Lift Queue)'), '#2563A6', 'left', 15.5, 'rgba(255,255,255,0.95)');
      drawPillCanvas(ctx, 232, 344, t('✓ ストラップを外して2本まとめ持ち', '✓ Straps off & 2 poles bundled'), '#158056', 'center', 14.5);
      drawPillCanvas(ctx, 758, 336, t('✓ もう片手は空けて椅子を支える', '✓ Free hand ready for chair'), '#2563A6', 'center', 14.5);
    } else {
      // POV 4: POLE-FREE SKIING — EMPTY GLOVED HANDS HELD CALMLY IN VIEW!
      const turn = Math.sin(ph * 1.35);
      const bob = Math.cos(ph * 2.7) * 3;
      drawPovWorld(ctx, W, H, { horizonY: 168 + bob * 0.4, vpX: W * 0.5, roll: 0, curve: 0, flowDist: ph * 2.6 });

      const tipShift = turn * 26;
      drawComPovSki(ctx, { baseX: 374, tipX: 416 + tipShift, baseY: H + 8, tipY: 322, highlightColor: 'rgba(21,128,86,0.45)', isLeft: true });
      drawComPovSki(ctx, { baseX: 586, tipX: 544 + tipShift, baseY: H + 8, tipY: 322, highlightColor: 'rgba(21,128,86,0.45)', isLeft: false });

      // Empty gloved hands held calmly in the forward frame (NO poles!)
      drawGlovedHandOnly(ctx, 184, 424 + bob, -1, { accent: '#158056' });
      drawGlovedHandOnly(ctx, 776, 424 + bob, 1, { accent: '#158056' });

      drawPillCanvas(ctx, 20, 32, t('スキーヤー目線（ノーストック）', 'Skier POV (Pole-Free)'), '#2563A6', 'left', 15.5, 'rgba(255,255,255,0.95)');
      drawPillCanvas(ctx, W * 0.5, 118, t('✓ 手ぶらでもOK！視界と足裏の感覚に集中できる', '✓ Totally fine pole-free! Focus purely on balance & feet'), '#158056', 'center', 15);
      drawPillCanvas(ctx, 198, 356, t('手は「お盆位置」に軽く置くだけ', 'Rest empty hands forward'), '#158056', 'center', 14);
    }
  }
}



