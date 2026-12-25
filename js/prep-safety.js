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
    drawPillCanvas(ctx, 250, 62, t('✓ 負担分散：ブーツ前面・お尻・太もも裏で支える', '✓ Shared Support: Boots + Glutes + Hamstrings'), '#158056', 'center', 15.5);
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

  // Mirror footprint geometry horizontally so big toe & concave medial arch sit on the RIGHT side (true right-foot sole view)
  ctx.save();
  ctx.translate(fx0, 0);
  ctx.scale(-1, 1);
  ctx.translate(-fx0, 0);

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
  ctx.restore();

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
    t('<strong>③ お尻を板へ近づけ、山側の腰〜膝横で押す：</strong>かかとにお尻をぐっと引き寄せ、体の遥か後ろや板の谷側ではなく、<strong>山側の腰〜膝・ブーツすぐ横の雪面</strong>に2本束ねたストック（または山側の手）を垂直に突いて重心を板の真上へ運びます。', '<strong>3. Tuck Hips Close &amp; Push Beside Hip/Knee:</strong> Pull your seat right up to your boots and plant bundled poles (or your uphill hand) vertically <strong>on the uphill side beside your hip, knee, and boots</strong>—not far behind your back or downhill past your skis—to shift your chest over your boots.'),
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

    // Helper: draw twin skis seen strictly in cross-section (running into depth perpendicular to slope)
    const drawCrossSectionSkis = (xCenter, tiltAmt = 0) => {
      [xCenter - 16, xCenter + 16].forEach(sx => {
        ctx.save();
        ctx.translate(sx, -2);
        ctx.rotate(tiltAmt - 0.14); // uphill edge bites slightly down into the snow shelf
        ctx.fillStyle = '#158056';
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(-10, -5, 20, 7, 2);
        ctx.fill();
        ctx.stroke();
        // Biting uphill edge gleam (left side)
        ctx.fillStyle = '#6EE7B7';
        ctx.beginPath();
        ctx.arc(-8, 1, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    };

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
      // Seated uphill; skis aligned perpendicular across slope (cross-section into depth!)
      const align = Math.min(1, e * 1.35);
      drawCrossSectionSkis(46, (1 - align) * 0.45);
      // Seated hips uphill
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(46, -6); ctx.lineTo(8, -42); ctx.lineTo(-34, -12); ctx.stroke();
      ctx.strokeStyle = '#2563A6'; ctx.lineWidth = 15;
      ctx.beginPath(); ctx.moveTo(-34, -12); ctx.lineTo(-44, -64); ctx.stroke();
      ctx.fillStyle = '#0F172A';
      ctx.beginPath(); ctx.arc(-48, -80, 13, 0, Math.PI * 2); ctx.fill();
    } else if (step === 2) {
      // Hips tucked close to locked cross-section skis, chest forward, uphill hand/poles planted right beside hip/knee
      const tuck = Math.min(1, e * 1.35);
      drawCrossSectionSkis(46, 0);
      const hipX = -32 + tuck * 46;
      const hipY = -14 - tuck * 26;
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(44, -6); ctx.lineTo(24, -44); ctx.lineTo(hipX, hipY); ctx.stroke();
      ctx.strokeStyle = '#2563A6'; ctx.lineWidth = 15;
      ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.lineTo(hipX + 18, hipY - 48); ctx.stroke();
      // Uphill hand planting right beside hip/knee (not far behind back!)
      ctx.strokeStyle = '#1E3A5F'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(hipX + 14, hipY - 42); ctx.lineTo(hipX - 6, -4); ctx.stroke();
      ctx.fillStyle = '#0F172A';
      ctx.beginPath(); ctx.arc(hipX + 24, hipY - 64, 13, 0, Math.PI * 2); ctx.fill();
    } else {
      // Standing smoothly up over locked perpendicular cross-section edges!
      const rise = Math.min(1, e * 1.3);
      drawCrossSectionSkis(46, 0);
      const hipX = 16 + rise * 26;
      const hipY = -42 - rise * 48;
      const kneeX = 28 + rise * 14;
      const kneeY = -44 - rise * 4;
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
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
      { x: 540, y: 120, text: t('✓ 板を斜面に真横（奥行き方向）へ揃えて固定', '✓ Lock skis across slope (into depth)'), color: '#158056' },
      { x: 520, y: 120, text: t('✓ お尻を引き寄せ、山側の腰〜膝横で押す', '✓ Tuck hips & push beside uphill hip/knee'), color: '#2563A6' },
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

    // Twin horizontal skis across the slope (looking downhill: NEAR/bottom edge dy+11 is the UPHILL biting edge!)
    [-18, 22].forEach((dy, idx) => {
      ctx.fillStyle = '#1E3A5F';
      ctx.beginPath();
      ctx.roundRect(-240, dy - 11, 480, 22, 10);
      ctx.fill();
      ctx.strokeStyle = '#158056';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-235, dy + 11);
      ctx.lineTo(235, dy + 11);
      ctx.stroke();
      ctx.fillStyle = '#DF4A26';
      ctx.beginPath();
      ctx.roundRect(210, dy - 11, 30, 22, 8);
      ctx.fill();
      if (idx === 1) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 13px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(t('手前＝山側エッジ（雪にしっかり噛ませる）', 'Near side = Uphill Edge (Digs into snow)'), 0, dy + 4);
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

/* ================= 05B: SKI POLE GUIDE (REALISTIC ILLUSTRATED EXTERNAL + SKIER POV) ================= */
const poleGuideParticles = [];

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
  poleGuideParticles.length = 0;
  const needByStep = [
    ['poleStrap', 'polePovGrip'],
    ['polePovGrip'],
    ['poleStandup', 'polePovStandup'],
    ['poleLiftBundle', 'polePovLift'],
    ['polePovFree']
  ];
  if (typeof ensureSprites === 'function') {
    ensureSprites(needByStep[state.poleGuideStep] || [], 'high');
  }
  renderPoleGuide(0);
}

function drawPolePhaseStrip(ctx, W, y, activeIdx, labels) {
  const gap = labels.length >= 4 ? 10 : 14;
  const maxTotal = W - 44;
  const segW = Math.min(248, Math.floor((maxTotal - (labels.length - 1) * gap) / labels.length));
  const totalW = labels.length * segW + (labels.length - 1) * gap;
  const startX = (W - totalW) * 0.5;
  ctx.save();
  labels.forEach((lbl, idx) => {
    const x = startX + idx * (segW + gap);
    const active = idx === activeIdx;
    const isTap = labels.length === 4 ? idx === 1 : idx === 1;
    const isCarve = labels.length === 4 && idx === 2;
    const fillCol = isTap ? '#158056' : isCarve ? '#0284C7' : '#2563A6';
    const strokeCol = isTap ? '#0F6A46' : isCarve ? '#0369A1' : '#1D4E89';
    ctx.fillStyle = active ? fillCol : 'rgba(255,255,255,0.92)';
    ctx.strokeStyle = active ? strokeCol : '#CBD5E1';
    ctx.lineWidth = active ? 2.2 : 1.4;
    ctx.beginPath();
    ctx.roundRect(x, y, segW, 34, 17);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = active ? '#FFFFFF' : '#475569';
    ctx.font = `700 ${labels.length >= 4 ? 12.2 : 13.5}px "Plus Jakarta Sans", "Noto Sans JP", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(lbl, x + segW * 0.5, y + 17.5);
  });
  ctx.restore();
}

/**
 * Crisp front-3/4 articulated drafting skier used in Ch 05B Step 1 (4-phase pole timing)
 * and Step 4 (pole-free big arm swing & outside-hand forward punch).
 * Skier faces viewer (downhill): screen-left = skier's RIGHT, screen-right = skier's LEFT.
 */
function drawArticulatedTurnSkier(ctx, opts) {
  const {
    cx = 440,
    snowY = 424,
    turnDir = 0,       // -1 = carving skier-LEFT (screen-right), +1 = skier-RIGHT (screen-left)
    edgeAmt = 0,       // 0 = flat two-foot stand, 1 = full angulated carve
    standRise = 1,     // 1 = tall upright balanced stand, 0 = flexed mid-turn
    leftPoleTap = 0,   // 0..1 forward-down wrist tap (skier's left = screen-right)
    punchDir = 0,      // +1 = outside RIGHT hand (screen-left) punches forward; -1 = outside LEFT hand (screen-right) punches forward
    noPoles = false,
    outsideLoad = 0.50 // 0.50..0.75
  } = opts;

  const leanSign = -turnDir; // carving skier-LEFT (-1) inclines hips toward screen-RIGHT (+1)
  const hipLeanX = leanSign * edgeAmt * 46;
  const kneeLeanX = leanSign * edgeAmt * 28;
  const dropY = (1 - standRise) * 28;
  const hipY = snowY - 166 + dropY;
  const hipX = cx + hipLeanX;
  const shoulderX = cx + leanSign * edgeAmt * 16; // counter-angulation keeps torso upright/level over slope!
  const shoulderY = hipY - 78;
  const headX = shoulderX + leanSign * edgeAmt * 4;
  const headY = shoulderY - 36;
  const skiRoll = leanSign * edgeAmt * 0.24;
  const stanceHalf = 42;

  // Ground contact shadow
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.12)';
  ctx.beginPath();
  ctx.ellipse(cx + kneeLeanX * 0.25, snowY + 8, 96, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Draw twin hourglass skis pointing forward-slightly-downhill (front 3/4)
  const drawSkiFront = (side) => {
    const sx = cx + side * stanceHalf + kneeLeanX * 0.18;
    const isOutside = (turnDir < -0.08 && side < 0) || (turnDir > 0.08 && side > 0);
    const activeGlow = edgeAmt > 0.12 && isOutside;
    const yaw = leanSign * edgeAmt * 0.20;
    ctx.save();
    ctx.translate(sx, snowY);
    ctx.rotate(yaw * 0.35);
    // Perspective ski bar angled from rear-up to tip-down
    const tipX = leanSign * edgeAmt * 32;
    const tailX = -leanSign * edgeAmt * 24;
    ctx.lineCap = 'round';
    ctx.strokeStyle = activeGlow ? '#158056' : '#0F172A';
    ctx.lineWidth = 17;
    ctx.beginPath();
    ctx.moveTo(tailX, -22);
    ctx.lineTo(tipX, 14);
    ctx.stroke();

    // Topsheet inner strip
    ctx.strokeStyle = activeGlow ? '#0F172A' : '#1E3A5F';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(tailX, -22);
    ctx.lineTo(tipX, 14);
    ctx.stroke();

    // White center stripe
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(tailX * 0.9, -20);
    ctx.lineTo(tipX * 0.9, 12);
    ctx.stroke();

    // Biting edge gleam on inside of turn
    if (edgeAmt > 0.08) {
      const eOff = leanSign * 8;
      ctx.strokeStyle = activeGlow ? '#6EE7B7' : '#38BDF8';
      ctx.lineWidth = activeGlow ? 3.5 : 2.2;
      ctx.beginPath();
      ctx.moveTo(tailX + eOff, -20);
      ctx.lineTo(tipX + eOff, 15);
      ctx.stroke();
    }

    // Red rounded tip bumper
    ctx.fillStyle = '#DF4A26';
    ctx.beginPath();
    ctx.arc(tipX, 14, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return { bootX: sx, bootY: snowY - 12, skiRoll, isOutside };
  };

  const sRight = drawSkiFront(-1); // skier's RIGHT (screen-left)
  const sLeft = drawSkiFront(+1);  // skier's LEFT (screen-right)

  // Legs (light blue-grey ski pants + dark ink outlines)
  const drawLeg = (side, boot) => {
    const hSx = hipX + side * 19;
    const hSy = hipY + 8;
    const kX = (hSx + boot.bootX) * 0.5 + kneeLeanX * 0.55 + side * 3;
    const kY = (hSy + boot.bootY) * 0.5 - (1 - standRise) * 8;
    const isOutside = boot.isOutside && edgeAmt > 0.12;
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // Outer ink stroke
    ctx.strokeStyle = '#142436';
    ctx.lineWidth = 28;
    ctx.beginPath();
    ctx.moveTo(hSx, hSy); ctx.lineTo(kX, kY); ctx.lineTo(boot.bootX, boot.bootY - 18);
    ctx.stroke();
    // Pants fill
    ctx.strokeStyle = isOutside ? '#BFD9F2' : '#D4E1EE';
    ctx.lineWidth = 23;
    ctx.beginPath();
    ctx.moveTo(hSx, hSy); ctx.lineTo(kX, kY); ctx.lineTo(boot.bootX, boot.bootY - 18);
    ctx.stroke();
    // Subtle crease shadow
    ctx.strokeStyle = 'rgba(71,85,105,0.28)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(hSx + side * 4, hSy + 6); ctx.lineTo(kX + side * 4, kY);
    ctx.stroke();
    // Ski boot shell
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#142436';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(boot.bootX - 15, boot.bootY - 26, 30, 32, 8);
    ctx.fill(); ctx.stroke();
    // Boot buckles
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(boot.bootX - 9, boot.bootY - 17); ctx.lineTo(boot.bootX + 9, boot.bootY - 17);
    ctx.moveTo(boot.bootX - 9, boot.bootY - 8); ctx.lineTo(boot.bootX + 9, boot.bootY - 8);
    ctx.stroke();
    ctx.restore();
  };
  drawLeg(-1, sRight);
  drawLeg(+1, sLeft);

  // Back-swing arm (in Step 4 big arm swing, trailing inside arm goes behind torso)
  const pR = Math.max(0, punchDir);   // +1: skier's RIGHT hand (screen-left) punches forward!
  const pL = Math.max(0, -punchDir);  // -1: skier's LEFT hand (screen-right) punches forward!

  const computeArm = (side) => {
    const shX = shoulderX + side * 34;
    const shY = shoulderY + 6;
    if (noPoles) {
      const isPunching = (side < 0 && pR > 0.01) || (side > 0 && pL > 0.01);
      const amt = side < 0 ? pR : pL;
      const oppAmt = side < 0 ? pL : pR;
      // Outside hand swings wide & PUNCHES forward-inward at chest level (clear of helmet/chin!)
      const elX = shX + side * (36 - amt * 10 + oppAmt * 20);
      const elY = shY + 42 - amt * 6 + oppAmt * 18;
      const hX = isPunching
        ? shX + side * (24 - amt * 34)
        : shX + side * (56 + oppAmt * 26);
      const hY = isPunching
        ? shY + 38 - amt * 6
        : shY + 60 + oppAmt * 20;
      return { shX, shY, elX, elY, hX, hY, isPunching, punchAmt: amt, behind: !isPunching && oppAmt > 0.15 };
    } else {
      // Step 1: calm level forward tray hands; left hand (side=+1) flicks forward-down for Tap!
      const tapAmt = side > 0 ? leftPoleTap : 0;
      const elX = shX + side * 26;
      const elY = shY + 44 - tapAmt * 8;
      const hX = shX + side * (46 + tapAmt * 18);
      const hY = shY + 44 - tapAmt * 14;
      return { shX, shY, elX, elY, hX, hY, isPunching: false, punchAmt: 0, behind: false };
    }
  };

  const armR = computeArm(-1); // screen-left
  const armL = computeArm(+1); // screen-right

  const drawArm = (arm, side) => {
    const gloveR = arm.isPunching ? 12 + arm.punchAmt * 5.5 : 10.5;
    // Pole behind hand if carrying poles
    let tapPt = null;
    if (!noPoles) {
      const isTap = side > 0 && leftPoleTap > 0.05;
      const tipX = isTap ? arm.hX + 44 : arm.hX + side * 56;
      const tipY = isTap ? snowY - 4 : snowY - 22 - edgeAmt * 14;
      if (isTap) tapPt = { tapX: tipX, tapY: tipY };
      ctx.save();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(arm.hX, arm.hY - 12);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();
      // Basket ring
      ctx.fillStyle = isTap ? '#158056' : '#0F172A';
      ctx.beginPath();
      ctx.ellipse(tipX, tipY, 10, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // Ink sleeve outline
    ctx.strokeStyle = '#142436';
    ctx.lineWidth = arm.isPunching ? 24 + arm.punchAmt * 4 : 23;
    ctx.beginPath();
    ctx.moveTo(arm.shX, arm.shY); ctx.lineTo(arm.elX, arm.elY); ctx.lineTo(arm.hX, arm.hY);
    ctx.stroke();
    // White jacket sleeve
    ctx.strokeStyle = '#F8FAFC';
    ctx.lineWidth = arm.isPunching ? 19 + arm.punchAmt * 4 : 18;
    ctx.beginPath();
    ctx.moveTo(arm.shX, arm.shY); ctx.lineTo(arm.elX, arm.elY); ctx.lineTo(arm.hX, arm.hY);
    ctx.stroke();
    // Gloved hand (grows prominently on forward punch!)
    ctx.fillStyle = arm.isPunching ? '#158056' : '#1E293B';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = arm.isPunching ? 2.8 : 2;
    ctx.beginPath();
    ctx.arc(arm.hX, arm.hY, gloveR, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.restore();
    return tapPt;
  };

  let tapOut = null;
  if (armR.behind) tapOut = drawArm(armR, -1) || tapOut;
  if (armL.behind) tapOut = drawArm(armL, +1) || tapOut;

  // Torso (white ski jacket with slight subtle shoulder turn for punch, keeping chest facing downhill)
  const torsoTwist = noPoles ? (-punchDir * 10) : (leanSign * edgeAmt * 4);
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#142436';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(shoulderX - 38 + torsoTwist * 0.3, shoulderY);
  ctx.lineTo(shoulderX + 38 + torsoTwist * 0.3, shoulderY);
  ctx.lineTo(hipX + 30, hipY + 14);
  ctx.lineTo(hipX - 30, hipY + 14);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Slate shoulder yoke & center zipper
  ctx.fillStyle = '#E2E8F0';
  ctx.beginPath();
  ctx.moveTo(shoulderX - 35 + torsoTwist * 0.3, shoulderY + 2);
  ctx.lineTo(shoulderX + 35 + torsoTwist * 0.3, shoulderY + 2);
  ctx.lineTo(shoulderX + 26 + torsoTwist * 0.25, shoulderY + 22);
  ctx.lineTo(shoulderX - 26 + torsoTwist * 0.25, shoulderY + 22);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo((shoulderX + hipX) * 0.5 + torsoTwist * 0.4, shoulderY + 10);
  ctx.lineTo(hipX, hipY + 12);
  ctx.stroke();

  // Hip angulation indicator badge on hip line during carve
  if (edgeAmt > 0.25) {
    ctx.strokeStyle = '#0284C7';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(shoulderX - 44, shoulderY + 4);
    ctx.lineTo(shoulderX + 44, shoulderY + 4);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();

  // Helmet & dark goggle visor (looking forward downhill)
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#142436';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(headX, headY, 27, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  // Chin / face peek
  ctx.fillStyle = '#F5D0B5';
  ctx.beginPath();
  ctx.roundRect(headX - 13, headY + 4, 26, 17, 7);
  ctx.fill();
  // Goggles
  ctx.fillStyle = '#1E293B';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(headX - 19, headY - 8, 38, 16, 6);
  ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(186,230,253,0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(headX - 11, headY - 3);
  ctx.lineTo(headX + 8, headY - 3);
  ctx.stroke();
  ctx.restore();

  // Foreground arms
  if (!armR.behind) tapOut = drawArm(armR, -1) || tapOut;
  if (!armL.behind) tapOut = drawArm(armL, +1) || tapOut;

  // Return key coordinates for arrows/ripples/particles
  return {
    tapPt: tapOut,
    armR,
    armL,
    hipX,
    hipY,
    outsideSkiX: turnDir < 0 ? sRight.bootX : sLeft.bootX,
    outsideSkiY: snowY + 4,
    outsideLoad
  };
}

function renderPoleGuide(dt = 0) {
  const stepDt = state.poleGuidePlaying ? dt : 0;
  if (stepDt > 0) state.poleGuidePhase += stepDt;
  const ph = state.poleGuidePhase;
  const step = state.poleGuideStep || 0;

  // Ensure active mode sprites are queued
  if (typeof loadSprite === 'function') {
    if (step === 0) { loadSprite('poleStrap', 'high'); loadSprite('polePovGrip', 'high'); }
    else if (step === 1) { loadSprite('polePovGrip', 'high'); }
    else if (step === 2) { loadSprite('poleStandup', 'high'); loadSprite('polePovStandup', 'high'); }
    else if (step === 3) { loadSprite('poleLiftBundle', 'high'); loadSprite('polePovLift', 'high'); }
    else { loadSprite('polePovFree', 'high'); }
  }

  for (let i = 0; i < 5; i++) {
    const b = document.getElementById(`poleGuideStep${i}`);
    if (b) b.className = 'pill-btn' + (i === step ? ' active-primary' : '');
  }

  const readout = document.getElementById('poleGuideReadout');
  if (readout) {
    const msgs = [
      t('<strong>① ストラップは「下から上へ」通して握る：</strong>輪の下から手をくぐらせ、上からストラップごとグリップを握ります。手首で重さを支えられるため軽く握るだけで安定し、転倒時も親指の怪我（スキーヤー母指）を防げます。', '<strong>1. Enter Straps From Below:</strong> Pass your hand up through the loop from underneath, then grip the handle together with the webbing. Your wrist carries the load with a relaxed grip, and releasing in a fall protects your thumb (prevents Skier\'s Thumb).'),
      t('<strong>② タイミング＆バランス（①両足立ち → ②ストック突き → ③ターン → ④両足立ちへ復帰）：</strong>まずは左右50/50の両足立ちでフラットに滑走。切替の合図として内側のストックを手首だけで軽く「トン！」と突き、<strong>その後に外足荷重（約75%）でターン旋回</strong>し、ターン終盤で再び50/50の両足立ちへ戻ります。', '<strong>2. Timing &amp; Balance (4-Phase Flow: 2-Foot Stand → Tap → Turn → 2-Foot Stand):</strong> Start gliding flat in a balanced 50/50 two-foot stand. Tap the inside pole lightly ("Tap!") as your switch cue, <strong>THEN load the outside ski (~75%) to carve the turn</strong>, and smoothly extend back to a 50/50 two-foot stand.'),
      t('<strong>③ 起き上がり＆平地移動の補助（山側の腰〜膝・ブーツすぐ横に突く）：</strong>転んだ後は板を斜面と直角に揃えて山側エッジを噛ませ、体の遥か後ろや板の谷側ではなく<strong>山側の腰〜膝・ブーツすぐ横の雪面に2本まとめて垂直に突く</strong>としっかり力が入り、上体を前へ運びながら楽に立ち上がれます（06C・04章参照）。', '<strong>3. Stand-Up &amp; Flats (Plant Beside Hip/Knee/Boots on Uphill Side):</strong> Align skis across the slope so uphill edges bite, and plant both poles bundled vertically <strong>on the uphill side right beside your hip, knee, and boots</strong>—never far behind your back or downhill past your skis—so you can press straight down and bring your chest forward over your skis (see Ch. 06C &amp; 04).'),
      t('<strong>④ リフトに乗るときは「ストラップから手を抜き、2本を片手に束ねる」：</strong>待機列の時点で必ずストラップを外しましょう。万一リフトに引っかかっても手を離せば安全で、空いた片手で椅子をしっかり支えられます（詳しくは06B章）。', '<strong>4. On Chairlifts: Straps Off &amp; Bundle in 1 Hand:</strong> Always slip both hands out of the straps before the loading gate and hold both poles together in one hand. This prevents snagging injuries and leaves your other hand free to catch the chair (see Ch. 06B).'),
      t('<strong>⑤ 実は「ストックなし」でも普通に滑れる（手を大きく振る＆外手パンチ）：</strong>スキーは足裏の重心とエッジ角で曲がり・止まります。ノーストック時は<strong>手を大きく振り、ターンの時に外側の手で前へパンチを打ち出すイメージ</strong>にすると外肩が前に残り、身体がスムーズに回ります。', '<strong>5. Pole-Free Skiing (Big Arm Swings &amp; Outside-Hand Punch):</strong> Skis turn through foot balance and edging—not poles. When skiing pole-free, <strong>swing your arms generously and punch your outside hand forward into each turn</strong> so your outside shoulder stays forward and your body rotates smoothly.')
    ];
    readout.className = 'info-box ' + (step === 3 ? 'warn' : (step === 0 || step === 4) ? 'ideal' : 'primary');
    readout.innerHTML = `<p>${msgs[step]}</p>`;
  }

  // 4-phase cycle shared by External & POV in Mode 1 (Timing & Balance):
  // 0.00..0.24 = Phase 0 (1. Balanced 2-foot stand, 50/50 flat)
  // 0.24..0.44 = Phase 1 (2. Light wrist-flick pole plant "Tap!")
  // 0.44..0.76 = Phase 2 (3. Carve left turn, outside ski 75% loaded)
  // 0.76..1.00 = Phase 3 (4. Return smoothly to 2-foot stand, 50/50 flat)
  const turnCycle = (ph * 0.145) % 1;
  const turnPhaseIdx = turnCycle < 0.24 ? 0 : turnCycle < 0.44 ? 1 : turnCycle < 0.76 ? 2 : 3;

  // ================= EXTERNAL / ILLUSTRATED CANVAS =================
  const c = document.getElementById('poleGuideCanvas');
  if (c && state.poleGuideView !== 'pov') {
    const ctx = c.getContext('2d');
    const W = c.width, H = c.height;
    ctx.clearRect(0, 0, W, H);

    if (step === 0) {
      // MODE 0: REALISTIC CLOSE-UP HANDS — OK (UP FROM BELOW) vs NG (DOWN FROM TOP)
      ctx.fillStyle = '#F8FBFF';
      ctx.fillRect(0, 0, W, H);

      const drawPanel = (x, y, w, h, borderCol, bgCol) => {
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
      drawPanel(22, 62, 448, 454, '#158056', '#F2FBF7');
      drawPanel(490, 62, 448, 454, '#DF4A26', '#FFF6F4');

      // Realistic technical illustration of gloved hands & straps
      const sp = SPRITES.poleStrap;
      if (spriteReady(sp)) {
        const pulse = Math.sin(ph * 2.2) * 2.5;
        ctx.save();
        ctx.drawImage(sp, 0, 26 + pulse * 0.4, W, H - 10);
        ctx.restore();
      }

      // Animated subtle emerald upward entry arrow on Left (OK) & red warning pulse on Right thumb (NG)
      const arrowBounce = Math.sin(ph * 3.0) * 6;
      drawArrowCanvas(ctx, 196, 408 + arrowBounce, 246, 304 + arrowBounce, '#158056', 4.6);
      drawPulseRing(ctx, 290, 224, ph * 1.1, '#158056', 14, 24);
      drawPulseRing(ctx, 682, 224, ph * 1.35, '#DF4A26', 16, 26);

      drawPillCanvas(ctx, 246, 92, t('✓ 正解：下から手を通して握る', '✓ Correct: Up From Below, Then Grip'), '#158056', 'center', 16);
      drawPillCanvas(ctx, 152, 434, t('① 下から上へ手を通す', '1. Pass hand up from below'), '#158056', 'center', 14);
      drawPillCanvas(ctx, 246, 488, t('② ストラップごと握る → 軽く握れて親指も安全', '2. Grip over strap → relaxed hold & safe thumb'), '#158056', 'center', 14);

      drawPillCanvas(ctx, 714, 92, t('✕ NG：上から手を通す', '✕ Wrong: Down From Above'), '#DF4A26', 'center', 16);
      drawPillCanvas(ctx, 774, 434, t('親指の付け根に食い込む！', 'Twists across thumb joint!'), '#DF4A26', 'center', 14);
      drawPillCanvas(ctx, 714, 488, t('転倒時に「スキーヤー母指」の原因に', 'Risk of Skier\'s Thumb sprain on falls'), '#DF4A26', 'center', 14);

      drawPillCanvas(ctx, 20, 32, t('外から図解（ストラップの通し方）', 'External Diagram (Strap Entry)'), '#142436', 'left', 15.5, 'rgba(255,255,255,0.95)');
    } else if (step === 1) {
      // MODE 1: 4-PHASE ARTICULATED TURN FLOW (2-FOOT STAND -> TAP -> CARVE -> BACK TO 2-FOOT STAND)
      let edgeAmt = 0, standRise = 1, leftPoleTap = 0, turnDir = 0, outsideLoad = 0.50;
      if (turnPhaseIdx === 0) {
        standRise = 1;
      } else if (turnPhaseIdx === 1) {
        const p1 = (turnCycle - 0.24) / 0.20;
        leftPoleTap = Math.sin(p1 * Math.PI);
        standRise = 1 + 0.14 * leftPoleTap;
      } else if (turnPhaseIdx === 2) {
        const p2 = (turnCycle - 0.44) / 0.32;
        const carve = Math.sin(p2 * Math.PI);
        turnDir = -1;
        edgeAmt = carve;
        standRise = 1 - 0.85 * carve;
        outsideLoad = 0.50 + 0.25 * carve;
      } else {
        const p3 = (turnCycle - 0.76) / 0.24;
        standRise = 0.88 + 0.12 * liftSmoothstep(p3);
        edgeAmt = 0;
        outsideLoad = 0.50;
      }

      const scrollSpeed = turnPhaseIdx === 2 ? 175 : 112;
      drawDraftingSkyAndSnow(ctx, W, H, 378, ph * scrollSpeed, ph * 16);

      // Sweeping snow track showing flat parallel -> carved left arc -> flat parallel
      const snowY = 428;
      const skierX = 438 + edgeAmt * 42;
      ctx.save();
      ctx.lineCap = 'round';
      if (edgeAmt > 0.08) {
        ctx.strokeStyle = 'rgba(21,128,86,0.44)';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(220, 384);
        ctx.quadraticCurveTo(350, 412, skierX - 38, snowY + 8);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(37,99,166,0.32)';
        ctx.lineWidth = 3.8;
        ctx.beginPath();
        ctx.moveTo(270, 384);
        ctx.quadraticCurveTo(400, 412, skierX + 42, snowY + 8);
        ctx.stroke();
      } else {
        ctx.strokeStyle = 'rgba(37,99,166,0.28)';
        ctx.lineWidth = 4;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.moveTo(skierX - 42, 378); ctx.lineTo(skierX - 42, 466);
        ctx.moveTo(skierX + 42, 378); ctx.lineTo(skierX + 42, 466);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();

      const sk = drawArticulatedTurnSkier(ctx, {
        cx: skierX,
        snowY,
        turnDir,
        edgeAmt,
        standRise,
        leftPoleTap,
        outsideLoad
      });

      // Snow spray off outside ski edge during Phase 2 carve
      stepParticles(poleGuideParticles, stepDt, () => {
        if (turnPhaseIdx === 2 && edgeAmt > 0.25 && poleGuideParticles.length < 44 && Math.random() < 0.72) {
          poleGuideParticles.push({
            x: sk.outsideSkiX - 10,
            y: sk.outsideSkiY,
            vx: -90 - Math.random() * 110,
            vy: -45 - Math.random() * 75,
            g: 220, r: 2 + Math.random() * 3.6, life: 0.85, decay: 1.5,
            color: '#E2ECF7', stroke: 'rgba(21,128,86,0.38)'
          });
        }
      }, ctx);

      // Phase-specific live cues on External canvas
      if (turnPhaseIdx === 0) {
        drawArrowCanvas(ctx, skierX - 70, snowY + 26, skierX - 70, snowY - 8, '#2563A6', 3.4);
        drawArrowCanvas(ctx, skierX + 70, snowY + 26, skierX + 70, snowY - 8, '#2563A6', 3.4);
        drawPillCanvas(ctx, 174, 212, t('① 両足に均等荷重（50% / 50%）', '1. Equal 2-foot stand (50% / 50%)'), '#2563A6', 'center', 14, 'rgba(255,255,255,0.95)');
      } else if (turnPhaseIdx === 1) {
        if (sk.tapPt) {
          drawPulseRing(ctx, sk.tapPt.tapX, sk.tapPt.tapY, ph * 3.2, '#158056', 10, 30);
          drawPillCanvas(ctx, sk.tapPt.tapX + 82, sk.tapPt.tapY - 26, t('トン！', 'Tap!'), '#158056', 'center', 14.5);
        }
        drawPillCanvas(ctx, 176, 212, t('② 体重は預けず手首で軽く突く', '2. Light wrist tap — no weight on pole'), '#158056', 'center', 14, 'rgba(255,255,255,0.95)');
      } else if (turnPhaseIdx === 2) {
        drawArrowCanvas(ctx, sk.outsideSkiX, sk.hipY + 20, sk.outsideSkiX, sk.outsideSkiY - 14, '#158056', 4.4, true);
        drawPillCanvas(ctx, 180, 206, t('③ 外足荷重でターン！（肩は水平）', '3. Load outside ski to carve (level torso)'), '#0284C7', 'center', 14, 'rgba(255,255,255,0.95)');
      } else {
        drawArrowCanvas(ctx, skierX, sk.hipY + 14, skierX, sk.hipY - 40, '#2563A6', 4.2);
        drawPillCanvas(ctx, 174, 212, t('④ 再びフラット両足立ちへ戻る', '4. Rise back to flat 2-foot stand'), '#2563A6', 'center', 14, 'rgba(255,255,255,0.95)');
      }

      // Top-Right Compact Telemetry Card (Live Left/Right Foot Load & Edge Angle)
      const rPct = Math.round(outsideLoad * 100);
      const lPct = 100 - rPct;
      const edgeDeg = Math.round(edgeAmt * 32);
      const phaseTitle = [
        t('① 両足立ち（フラット）', '1. 2-Foot Flat Stand'),
        t('② ストック突き（トン！）', '2. Pole Tap Cue'),
        t('③ ターン旋回（外足荷重）', '3. Carved Turn'),
        t('④ 両足立ちへ復帰', '4. Return to Stand')
      ][turnPhaseIdx];
      const ix = 682, iy = 18, iw = 258, ih = 102;
      ctx.save();
      ctx.fillStyle = 'rgba(255,255,255,0.94)';
      ctx.strokeStyle = turnPhaseIdx === 1 ? '#158056' : turnPhaseIdx === 2 ? '#0284C7' : '#64748B';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(ix, iy, iw, ih, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#142436';
      ctx.font = '700 13.5px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
      ctx.textAlign = 'left'; ctx.fillText(phaseTitle, ix + 14, iy + 26);
      ctx.fillStyle = '#475569';
      ctx.font = '700 12px "JetBrains Mono", "Noto Sans JP", sans-serif';
      ctx.fillText(t(`右(外) ${rPct}%`, `R(out) ${rPct}%`), ix + 14, iy + 52);
      ctx.textAlign = 'right';
      ctx.fillText(t(`左(内) ${lPct}%`, `L(in) ${lPct}%`), ix + iw - 14, iy + 52);
      // Split balance bar (right=screen-left, left=screen-right matching external view)
      const bx = ix + 14, bw = iw - 28;
      ctx.fillStyle = '#E2E8F0';
      ctx.beginPath(); ctx.roundRect(bx, iy + 60, bw, 11, 5); ctx.fill();
      ctx.fillStyle = turnPhaseIdx === 2 ? '#158056' : '#2563A6';
      ctx.beginPath(); ctx.roundRect(bx, iy + 60, bw * (rPct / 100), 11, 5); ctx.fill();
      ctx.fillStyle = '#475569';
      ctx.font = '700 12px "JetBrains Mono", "Noto Sans JP", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(t(`エッジ角 ${edgeDeg}°`, `Edge ${edgeDeg}°`), ix + 14, iy + 90);
      ctx.textAlign = 'right';
      ctx.fillStyle = turnPhaseIdx === 2 ? '#0284C7' : '#2563A6';
      ctx.fillText(edgeDeg <= 4 ? t('フラット', 'Flat') : t('くの字姿勢', 'Angulated'), ix + iw - 14, iy + 90);
      ctx.restore();

      drawPillCanvas(ctx, 20, 32, t('外から（両足立ち → 突き → ターン → 復帰）', 'External (Stand → Tap → Turn → Stand)'), '#142436', 'left', 14.5, 'rgba(255,255,255,0.95)');
      drawPolePhaseStrip(ctx, W, H - 46, turnPhaseIdx, [
        t('① 両足立ち', '1. 2-Foot Stand'),
        t('② ストック突き', '2. Pole Tap'),
        t('③ ターン旋回', '3. Carve Turn'),
        t('④ 両足立ちへ復帰', '4. Back to Stand')
      ]);
    } else if (step === 2) {
      // MODE 2: REALISTIC STAND-UP — POLES PLANTED BESIDE KNEES/BOOTS (NOT BEHIND BACK!)
      const cycle = (ph * 0.34) % 1;
      const riseT = cycle < 0.18 ? 0 : cycle < 0.70 ? liftSmoothstep((cycle - 0.18) / 0.52) : 1;

      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#FFFFFF'); sky.addColorStop(0.55, '#F3F8FD'); sky.addColorStop(1, '#E3EDF8');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

      const sp = SPRITES.poleStandup;
      if (spriteReady(sp)) {
        // Subtle upward & forward rising motion anchored around the front boot / skis
        ctx.save();
        ctx.translate(490, 424);
        ctx.rotate(-riseT * 0.032);
        ctx.scale(1, 1 + riseT * 0.032);
        ctx.translate(-490 + riseT * 8, -424 - riseT * 14);
        ctx.drawImage(sp, 0, 0, W, H);
        ctx.restore();
      }

      // Highlight proper pole placement: bundled vertically on uphill side beside knee/boots
      drawPulseRing(ctx, 650, 356, ph * 1.4, '#158056', 12, 24);
      drawArrowCanvas(ctx, 614, 198 - riseT * 12, 648, 338, '#2563A6', 4.5);
      drawArrowCanvas(ctx, 412, 286 - riseT * 14, 492, 210 - riseT * 20, '#158056', 5);

      // Subtle Fall Line indicator perpendicular to the horizontal skis
      ctx.save();
      ctx.strokeStyle = 'rgba(100,116,139,0.52)';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.moveTo(854, 290); ctx.lineTo(854, 378); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      drawArrowCanvas(ctx, 854, 356, 854, 392, 'rgba(100,116,139,0.75)', 3);
      ctx.save();
      ctx.fillStyle = '#475569';
      ctx.font = '700 12.5px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(t('斜面下 ↓', 'Fall Line ↓'), 854, 278);
      ctx.restore();

      drawPillCanvas(ctx, 20, 32, t('外から（起き上がりの支点）', 'External (Stand-Up Leverage)'), '#142436', 'left', 15.5, 'rgba(255,255,255,0.95)');
      drawPillCanvas(ctx, 772, 134, t('✓ 山側の膝〜ブーツ横に2本まとめて突く', '✓ Bundle poles uphill beside knee/boots'), '#158056', 'center', 14.5);
      drawPillCanvas(ctx, 208, 174, t('上体を前へ運んで一気に立つ', 'Bring chest forward over boots'), '#2563A6', 'center', 14.5, 'rgba(255,255,255,0.94)');
      drawPillCanvas(ctx, 510, 464, t('板は斜面と直角（山側エッジを噛ませる）', 'Skis across slope (uphill edges bite)'), '#142436', 'center', 14.5, 'rgba(255,255,255,0.94)');
      drawPillCanvas(ctx, W * 0.5, 510, t('体の遥か後ろや谷側には突かず、山側のすぐ横に垂直に突いて下へ押します', 'Never reach far behind or downhill—plant vertically uphill beside your knees & press down'), '#158056', 'center', 14);
    } else if (step === 3) {
      // MODE 3: REALISTIC CHAIRLIFT POLE BUNDLE — STRAPS OFF & BUNDLED IN 1 HAND
      drawDraftingSkyAndSnow(ctx, W, H, 434, 0, 0);

      // Subtle approaching chairlift overhead & seat on the left side
      const chairShift = Math.sin(ph * 1.1) * 16;
      ctx.strokeStyle = '#64748B'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(0, 82); ctx.lineTo(W, 82); ctx.stroke();
      const chX = 186 + chairShift;
      ctx.strokeStyle = '#64748B'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(chX, 82); ctx.lineTo(chX, 286); ctx.stroke();
      ctx.fillStyle = '#1E3A5F';
      ctx.beginPath(); ctx.roundRect(chX - 52, 284, 108, 18, 6); ctx.fill();
      ctx.fillStyle = '#475569';
      ctx.beginPath(); ctx.roundRect(chX - 52, 218, 16, 82, 5); ctx.fill();

      // Yellow "LOAD HERE" line under skis
      ctx.fillStyle = 'rgba(234,179,8,0.82)';
      ctx.fillRect(360, 446, 260, 9);

      const sp = SPRITES.poleLiftBundle;
      if (spriteReady(sp)) {
        const breathe = Math.sin(ph * 2.0) * 2.5;
        ctx.drawImage(sp, 20, -4 + breathe, W, H);
      }

      // Callouts pointing directly to bundled poles, dangling red straps, and open free hand!
      drawPulseRing(ctx, 464, 272, ph * 1.3, '#158056', 14, 24);
      drawPulseRing(ctx, 578, 282, ph * 1.5, '#DF4A26', 12, 22);
      drawPulseRing(ctx, 640, 232, ph * 1.2, '#2563A6', 12, 22);

      drawPillCanvas(ctx, 20, 32, t('外から（リフト乗車時の持ち方）', 'External (Chairlift Pole Hold)'), '#142436', 'left', 15.5, 'rgba(255,255,255,0.95)');
      drawPillCanvas(ctx, 230, 368, t('✓ 2本を片手に束ねる', '✓ Bundle both poles in 1 hand'), '#158056', 'center', 15);
      drawPillCanvas(ctx, 766, 330, t('✓ ストラップは必ず外して垂らす！', '✓ Straps OFF & hanging free!'), '#DF4A26', 'center', 15);
      drawPillCanvas(ctx, 774, 196, t('✓ もう片手は空けて椅子を支える', '✓ Free hand ready for chair'), '#2563A6', 'center', 15);
      drawPillCanvas(ctx, W * 0.5, 512, t('引っかかり事故を防ぐため、リフト待ちの時点でストラップから手を抜いて束ねます', 'Slip straps off in the lift queue and hold both poles in one hand to prevent snagging'), '#C97A10', 'center', 14.5);
    } else {
      // MODE 4: ARTICULATED POLE-FREE SKIER — BIG ARM SWING & OUTSIDE-HAND FORWARD PUNCH
      const sTurn = Math.sin(ph * 1.15); // <0: turning LEFT (outside RIGHT hand punches); >0: turning RIGHT (outside LEFT hand punches)
      const pL = Math.max(0, -sTurn);
      const pR = Math.max(0, sTurn);
      const edgeAmt = Math.abs(sTurn);
      const turnDir = sTurn < 0 ? -1 : 1;
      const punchDir = -sTurn; // +1 on left turn (screen-left RIGHT hand punches!), -1 on right turn (screen-right LEFT hand punches!)
      const skierX = 480 - sTurn * 62;
      const snowY = 428;

      drawDraftingSkyAndSnow(ctx, W, H, 378, ph * 145, ph * 16);

      // Clean alternating carved S-track behind skier
      ctx.save();
      ctx.strokeStyle = 'rgba(21,128,86,0.36)';
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.moveTo(480 - 38, 376);
      ctx.quadraticCurveTo(480 + sTurn * 36 - 38, 404, skierX - 38, snowY + 8);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(37,99,166,0.28)';
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(480 + 38, 376);
      ctx.quadraticCurveTo(480 + sTurn * 36 + 38, 404, skierX + 38, snowY + 8);
      ctx.stroke();
      ctx.restore();

      const skFree = drawArticulatedTurnSkier(ctx, {
        cx: skierX,
        snowY,
        turnDir,
        edgeAmt,
        standRise: 1 - edgeAmt * 0.55,
        punchDir,
        noPoles: true,
        outsideLoad: 0.50 + edgeAmt * 0.25
      });

      // Snow spray off outside ski edge
      stepParticles(poleGuideParticles, stepDt, () => {
        if (edgeAmt > 0.25 && poleGuideParticles.length < 40 && Math.random() < 0.72) {
          const dirOut = turnDir < 0 ? -1 : 1;
          poleGuideParticles.push({
            x: skFree.outsideSkiX + dirOut * 10,
            y: skFree.outsideSkiY,
            vx: dirOut * (90 + Math.random() * 110),
            vy: -45 - Math.random() * 75,
            g: 220, r: 2 + Math.random() * 3.6, life: 0.85, decay: 1.5,
            color: '#E2ECF7', stroke: 'rgba(21,128,86,0.38)'
          });
        }
      }, ctx);

      // Vivid forward punch cue arrow & badge on the outside hand!
      if (pL > 0.25) {
        const h = skFree.armR; // screen-left = skier's outside RIGHT hand on LEFT turn
        drawArrowCanvas(ctx, h.hX - 10, h.hY - 4, h.hX + 52, h.hY + 24, '#158056', 5.2);
        drawPulseRing(ctx, h.hX, h.hY, ph * 2.2, '#158056', 14, 28);
        drawPillCanvas(ctx, 200, 186, t('外側の手（右手）で前へパンチ！', 'Punch outside (R) hand forward!'), '#158056', 'center', 14.5);
      } else if (pR > 0.25) {
        const h = skFree.armL; // screen-right = skier's outside LEFT hand on RIGHT turn
        drawArrowCanvas(ctx, h.hX + 10, h.hY - 4, h.hX - 52, h.hY + 24, '#158056', 5.2);
        drawPulseRing(ctx, h.hX, h.hY, ph * 2.2, '#158056', 14, 28);
        drawPillCanvas(ctx, 760, 186, t('外側の手（左手）で前へパンチ！', 'Punch outside (L) hand forward!'), '#158056', 'center', 14.5);
      }

      drawPillCanvas(ctx, 20, 32, t('外から（ノーストック・大腕振り）', 'External (Pole-Free Big Swing)'), '#142436', 'left', 15, 'rgba(255,255,255,0.95)');
      drawPillCanvas(ctx, W - 20, 32, t('✓ ストックなしでも自在に回れる', '✓ Smooth rotation without poles'), '#158056', 'right', 14.5, 'rgba(255,255,255,0.94)');
      drawPillCanvas(ctx, W * 0.5, 510, t('ノーストック時は手を大きく振り、ターンの外側の手で前へパンチを打ち出すと身体がスムーズに回ります', 'Swing arms wide and punch the outside hand forward into each turn to rotate your body smoothly'), '#158056', 'center', 13.8);
    }
  }

  // ================= SKIER POV CANVAS (REALISTIC HANDS + STRAIGHT SLOPE) =================
  const p = document.getElementById('poleGuidePovCanvas');
  if (p && state.poleGuideView !== 'ext') {
    const ctx = p.getContext('2d');
    const W = p.width, H = p.height;
    ctx.clearRect(0, 0, W, H);

    if (step === 0) {
      // POV 0: REALISTIC GLOVED HANDS HOLDING POLE STRAPS PROPERLY FROM BELOW
      drawPovWorld(ctx, W, H, { horizonY: 174, vpX: W * 0.5, roll: 0, curve: 0, flowDist: 0, isFlat: true });
      drawComPovSki(ctx, { baseX: 374, tipX: 416, baseY: H + 8, tipY: 326, highlightColor: 'rgba(21,128,86,0.32)', isLeft: true });
      drawComPovSki(ctx, { baseX: 586, tipX: 544, baseY: H + 8, tipY: 326, highlightColor: 'rgba(21,128,86,0.32)', isLeft: false });

      const sp = SPRITES.polePovGrip;
      const relax = Math.sin(ph * 2.2) * 4;
      if (spriteReady(sp)) {
        ctx.drawImage(sp, 0, 12 + relax, W, H);
      }

      drawPillCanvas(ctx, 20, 32, t('スキーヤー目線（正しい握り）', 'Skier POV (Proper Grip)'), '#2563A6', 'left', 15.5, 'rgba(255,255,255,0.95)');
      drawPillCanvas(ctx, W * 0.5, 118, t('✓ ストラップが手のひらを下から支える → 軽く握るだけでOK', '✓ Strap cradles palm from below → relaxed light grip'), '#158056', 'center', 15);
      drawPillCanvas(ctx, 236, 224, t('下から通して握る', 'Up from underneath'), '#158056', 'center', 14.5);
      drawPillCanvas(ctx, 724, 224, t('親指が自由で安全', 'Thumb stays free'), '#158056', 'center', 14.5);
    } else if (step === 1) {
      // POV 1: SYNCHRONIZED 4-PHASE FLOW (2-FOOT STAND -> TAP -> CARVE -> BACK TO 2-FOOT STAND)
      const bob = Math.cos(ph * 2.4) * 2.0;
      const horizonY = 168 + bob * 0.4;
      const { proj } = drawPovWorld(ctx, W, H, {
        horizonY,
        vpX: W * 0.5,
        roll: 0,
        curve: 0,
        flowDist: ph * (turnPhaseIdx === 2 ? 3.1 : 2.1)
      });

      let tipShift = 0;
      let carveAmt = 0;
      if (turnPhaseIdx === 2) {
        const p2 = (turnCycle - 0.44) / 0.32;
        carveAmt = Math.sin(p2 * Math.PI);
        tipShift = -carveAmt * 44;
      }

      // Draw projected carved rail arcs sweeping left ONLY during Phase 2 ("③ ターン旋回")
      if (carveAmt > 0.05) {
        const slopeH = H - horizonY + 64;
        const z0 = (slopeH * 0.66) / (322 - horizonY);
        const sAtTip = 410 / z0;
        const xL0 = (-68 + tipShift) / sAtTip;
        const xR0 = (68 + tipShift) / sAtTip;
        const xMid = (xL0 + xR0) * 0.5;
        const rEff = 3.8 / Math.max(0.15, carveAmt);
        const sampleArc = (xStart) => {
          const pts = [];
          const cxW = xMid - rEff;
          const rSki = Math.max(0.6, rEff + (xStart - xMid));
          for (let s = 0; s <= 28; s++) {
            const u = (s / 28) * 8.0;
            const ang = u / rEff;
            if (ang > Math.PI * 0.46) break;
            const xw = cxW + rSki * Math.cos(ang);
            const zw = z0 + rSki * Math.sin(ang);
            if (Math.abs(xw) > 1.38 || zw > 13.5) break;
            pts.push(proj(xw, zw));
          }
          return pts;
        };
        const rL = sampleArc(xL0);
        const rR = sampleArc(xR0);
        ctx.save();
        if (rL.length > 1 && rR.length > 1) {
          ctx.fillStyle = 'rgba(21,128,86,0.11)';
          ctx.beginPath();
          rL.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
          for (let i = rR.length - 1; i >= 0; i--) ctx.lineTo(rR[i].x, rR[i].y);
          ctx.closePath();
          ctx.fill();
        }
        [[rL, '#2563A6', 3.4], [rR, '#158056', 4.8]].forEach(([pts, col, lw]) => {
          if (pts.length < 2) return;
          ctx.strokeStyle = col; ctx.globalAlpha = 0.78; ctx.lineWidth = lw; ctx.lineCap = 'round';
          ctx.beginPath();
          pts.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
          ctx.stroke();
        });
        ctx.restore();
      }

      // Twin skis: equal 50/50 highlight in Phases 0/1/3; outside (right) ski glows emerald in Phase 2!
      const isCarving = turnPhaseIdx === 2 && carveAmt > 0.12;
      drawComPovSki(ctx, { baseX: 374, tipX: 416 + tipShift, baseY: H + 8, tipY: 322, highlightColor: isCarving ? 'rgba(37,99,166,0.30)' : 'rgba(37,99,166,0.42)', isLeft: true });
      drawComPovSki(ctx, { baseX: 586, tipX: 544 + tipShift, baseY: H + 8, tipY: 322, highlightColor: isCarving ? 'rgba(21,128,86,0.72)' : 'rgba(37,99,166,0.42)', isLeft: false });

      // Realistic POV hands: split left half & right half of polePovGrip; left flicks forward on Phase 1 Tap!
      const sp = SPRITES.polePovGrip;
      let leftLiftY = 0, leftShiftX = 0;
      if (turnPhaseIdx === 1) {
        const p1 = (turnCycle - 0.24) / 0.20;
        const flick = Math.sin(p1 * Math.PI);
        leftLiftY = -28 * flick;
        leftShiftX = 24 * flick;
      }
      if (spriteReady(sp)) {
        ctx.save();
        ctx.drawImage(sp, 0, 0, sp.width * 0.5, sp.height, leftShiftX, 34 + leftLiftY + bob, W * 0.5, H);
        ctx.drawImage(sp, sp.width * 0.5, 0, sp.width * 0.5, sp.height, W * 0.5, 34 + bob, W * 0.5, H);
        ctx.restore();
      }

      // Phase-specific snow cues in Skier POV
      if (turnPhaseIdx === 0) {
        drawPillCanvas(ctx, W * 0.5, 118, t('① まずは左右50/50の両足立ち（フラット滑走）', '1. Start in a balanced 50/50 two-foot flat stand'), '#2563A6', 'center', 14.8);
      } else if (turnPhaseIdx === 1) {
        const tapX = 358, tapY = 266;
        ctx.save();
        ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(282 + leftShiftX * 0.6, 330 + leftLiftY * 0.5); ctx.lineTo(tapX, tapY); ctx.stroke();
        ctx.fillStyle = '#DF4A26';
        ctx.beginPath(); ctx.ellipse(tapX, tapY, 10, 3.8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        drawPulseRing(ctx, tapX, tapY, ph * 3.0, '#158056', 10, 28);
        drawPillCanvas(ctx, tapX, tapY - 38, t('② トン！', '2. Tap!'), '#158056', 'center', 15);
        drawPillCanvas(ctx, W * 0.5, 118, t('② 手首だけ軽く「トン！」と雪面へ触れる（板はフラット）', '2. Light wrist flick taps snow (skis still flat)'), '#158056', 'center', 14.5);
      } else if (turnPhaseIdx === 2) {
        drawPillCanvas(ctx, 646, 396, t('外足 75%', 'Outside 75%'), '#158056', 'center', 13.5);
        drawPillCanvas(ctx, W * 0.5, 118, t('③ 外足荷重でターン旋回！（両手は水平キープ）', '3. Load outside ski to carve! (Hands level)'), '#0284C7', 'center', 14.8);
      } else {
        drawPillCanvas(ctx, W * 0.5, 118, t('④ 再びフラットな両足立ち（50/50）へ戻る', '4. Smoothly return to a flat 50/50 two-foot stand'), '#2563A6', 'center', 14.8);
      }

      drawPillCanvas(ctx, 20, 32, t('スキーヤー目線（4段階の流れ）', 'Skier POV (4-Phase Flow)'), '#2563A6', 'left', 15, 'rgba(255,255,255,0.95)');
      drawPolePhaseStrip(ctx, W, H - 46, turnPhaseIdx, [
        t('① 両足立ち', '1. 2-Foot Stand'),
        t('② ストック突き', '2. Pole Tap'),
        t('③ ターン旋回', '3. Carve Turn'),
        t('④ 両足立ちへ復帰', '4. Back to Stand')
      ]);
    } else if (step === 2) {
      // POV 2: HORIZONTAL PERPENDICULAR SKIS + BUNDLED UPHILL POLES SPRITE (MATCHING EXTERNAL!)
      const cycle = (ph * 0.34) % 1;
      const riseT = cycle < 0.18 ? 0 : cycle < 0.70 ? liftSmoothstep((cycle - 0.18) / 0.52) : 1;
      const horizonY = 192 - riseT * 30;
      const roll = (1 - riseT) * 0.08;
      drawPovWorld(ctx, W, H, { horizonY, vpX: W * 0.5, roll, curve: 0, flowDist: 0, isFlat: false });

      // Twin horizontal perpendicular skis across slope (tips LEFT with red bumpers matching External!)
      const skiY = 336 + riseT * 42;
      ctx.save();
      ctx.translate(W * 0.5, skiY);
      [-18, 20].forEach((dy, idx) => {
        ctx.fillStyle = '#1E3A5F';
        ctx.beginPath();
        ctx.roundRect(-225, dy - 11, 450, 22, 10);
        ctx.fill();
        // Bright emerald near/bottom edge = UPHILL biting edge
        ctx.strokeStyle = '#158056';
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(-218, dy + 11);
        ctx.lineTo(218, dy + 11);
        ctx.stroke();
        ctx.strokeStyle = '#6EE7B7';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-216, dy + 9.5);
        ctx.lineTo(216, dy + 9.5);
        ctx.stroke();
        // Red tip bumper on LEFT matching pole-standup-sprite.webp
        ctx.fillStyle = '#DF4A26';
        ctx.beginPath();
        ctx.roundRect(-225, dy - 11, 28, 22, 8);
        ctx.fill();
        if (idx === 1) {
          ctx.fillStyle = '#FFFFFF';
          ctx.font = '700 12.5px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(t('手前＝山側エッジ（雪に噛ませる）', 'Near side = Uphill edge (biting snow)'), 10, dy + 4);
        }
      });
      ctx.restore();

      // Overlay realistic POV hands: left grips bundled vertical poles uphill, right pushes off snow!
      const sp = SPRITES.polePovStandup;
      if (spriteReady(sp)) {
        ctx.drawImage(sp, 0, 10 + riseT * 28, W, H);
      }
      drawPulseRing(ctx, 246, 480, ph * 1.6, '#158056', 12, 24);
      drawArrowCanvas(ctx, 480, 310 - riseT * 24, 480, 226 - riseT * 24, '#158056', 5);

      drawPillCanvas(ctx, 20, 32, t('スキーヤー目線（起き上がり）', 'Skier POV (Standing Up)'), '#2563A6', 'left', 15, 'rgba(255,255,255,0.95)');
      drawPillCanvas(ctx, 646, 62, t('✓ 山側に2本まとめて垂直突き', '✓ Bundle both poles vertically uphill'), '#158056', 'center', 13.8);
      drawPillCanvas(ctx, 646, 114, riseT > 0.72
        ? t('✓ 板の真上へスムーズに起き上がり完了！', '✓ Standing smoothly centered over skis!')
        : t('板を真横に揃え、山側すぐ横に2本まとめて垂直に突く', 'Align skis across slope & bundle poles vertically uphill'), '#158056', 'center', 14);
    } else if (step === 3) {
      // POV 3: REALISTIC CHAIRLIFT HANDS — BUNDLED POLES WITH LOOSE RED STRAPS + OPEN RIGHT HAND
      drawPovWorld(ctx, W, H, { horizonY: 176, vpX: W * 0.5, roll: 0, curve: 0, flowDist: 0, isFlat: true });

      ctx.fillStyle = 'rgba(234,179,8,0.85)';
      ctx.fillRect(280, 318, 400, 12);
      drawPillCanvas(ctx, W * 0.5, 296, t('乗車位置ライン', 'LOAD HERE LINE'), '#854D0E', 'center', 14, 'rgba(254,249,195,0.95)');

      drawComPovSki(ctx, { baseX: 374, tipX: 416, baseY: H + 8, tipY: 348, highlightColor: 'rgba(21,128,86,0.35)', isLeft: true });
      drawComPovSki(ctx, { baseX: 586, tipX: 544, baseY: H + 8, tipY: 348, highlightColor: 'rgba(21,128,86,0.35)', isLeft: false });

      const sp = SPRITES.polePovLift;
      const sway = Math.sin(ph * 2.1) * 4;
      if (spriteReady(sp)) {
        ctx.drawImage(sp, 0, 14 + sway, W, H);
      }

      drawPillCanvas(ctx, 20, 32, t('スキーヤー目線（リフト待機）', 'Skier POV (Lift Queue)'), '#2563A6', 'left', 15.5, 'rgba(255,255,255,0.95)');
      drawPillCanvas(ctx, 310, 86, t('✓ ストラップを外して2本まとめ持ち', '✓ Straps off & 2 poles bundled'), '#158056', 'center', 14.5);
      drawPillCanvas(ctx, 742, 236, t('✓ もう片手は空けて椅子を支える', '✓ Free hand ready for chair'), '#2563A6', 'center', 14.5);
    } else {
      // POV 4: SYNCHRONIZED POLE-FREE BIG ARM SWING & OUTSIDE-HAND FORWARD PUNCH
      const sTurn = Math.sin(ph * 1.15); // <0: LEFT turn (RIGHT outside hand punches forward!); >0: RIGHT turn (LEFT outside hand punches forward!)
      const pL = Math.max(0, -sTurn);
      const pR = Math.max(0, sTurn);
      const bob = Math.cos(ph * 2.3) * 3;
      drawPovWorld(ctx, W, H, {
        horizonY: 168 + bob * 0.4,
        vpX: W * 0.5 - sTurn * 36,
        roll: sTurn * 0.035,
        curve: 0,
        flowDist: ph * 2.6
      });

      const tipShift = sTurn * 34;
      const lCol = sTurn > 0.15 ? 'rgba(21,128,86,0.72)' : 'rgba(37,99,166,0.34)';
      const rCol = sTurn < -0.15 ? 'rgba(21,128,86,0.72)' : 'rgba(37,99,166,0.34)';
      drawComPovSki(ctx, { baseX: 374, tipX: 416 + tipShift, baseY: H + 8, tipY: 322, highlightColor: lCol, isLeft: true });
      drawComPovSki(ctx, { baseX: 586, tipX: 544 + tipShift, baseY: H + 8, tipY: 322, highlightColor: rCol, isLeft: false });

      // Split polePovFree down the middle so each gloved hand swings big independently!
      const sp = SPRITES.polePovFree;
      if (spriteReady(sp)) {
        const hw = sp.width * 0.5;
        // Left hand: punches forward-inward-up on RIGHT turn (pR); swings back on LEFT turn (pL)
        const lDx = pR * 78 - pL * 24;
        const lDy = -pR * 92 + pL * 38;
        const lScale = 1 + pR * 0.14 - pL * 0.06;
        ctx.save();
        ctx.translate(W * 0.25 + lDx, H * 0.72 + lDy + bob);
        ctx.scale(lScale, lScale);
        ctx.drawImage(sp, 0, 0, hw, sp.height, -W * 0.25, -H * 0.72, W * 0.5, H);
        ctx.restore();

        // Right hand: punches forward-inward-up on LEFT turn (pL); swings back on RIGHT turn (pR)
        const rDx = -pL * 78 + pR * 24;
        const rDy = -pL * 92 + pR * 38;
        const rScale = 1 + pL * 0.14 - pR * 0.06;
        ctx.save();
        ctx.translate(W * 0.75 + rDx, H * 0.72 + rDy + bob);
        ctx.scale(rScale, rScale);
        ctx.drawImage(sp, hw, 0, hw, sp.height, -W * 0.25, -H * 0.72, W * 0.5, H);
        ctx.restore();
      }

      // Bold punch trajectory arrow & cue pill for active outside hand!
      if (pL > 0.22) {
        drawArrowCanvas(ctx, 738, 392, 616, 250, '#158056', 5.8);
        drawPillCanvas(ctx, 742, 206, t('外側の手（右手）で前へパンチ！', 'Punch outside (R) hand forward!'), '#158056', 'center', 14.5);
      } else if (pR > 0.22) {
        drawArrowCanvas(ctx, 222, 392, 344, 250, '#158056', 5.8);
        drawPillCanvas(ctx, 218, 206, t('外側の手（左手）で前へパンチ！', 'Punch outside (L) hand forward!'), '#158056', 'center', 14.5);
      }

      drawPillCanvas(ctx, 20, 32, t('スキーヤー目線（ノーストック）', 'Skier POV (Pole-Free)'), '#2563A6', 'left', 15, 'rgba(255,255,255,0.95)');
      drawPillCanvas(ctx, W * 0.5, 114, t('✓ 手を大きく振り、ターンの外側の手で前へパンチを打ち出すイメージ！', '✓ Swing arms wide & punch your outside hand forward into each turn!'), '#158056', 'center', 14.5);
    }
  }
}

/* ================= 05C: SKI CARRYING & HANDLING GUIDE ================= */
function setSkiCarryView(view) {
  state.skiCarryView = view;
  applyDualView('skiCarryViewsGrid', 'skiCarryExtBox', 'skiCarryDetailBox', 'skiCarryViewBothBtn', 'skiCarryViewExtBtn', 'skiCarryViewPovBtn', view);
  renderSkiCarry(0);
}

function toggleSkiCarryPlay() {
  state.skiCarryPlaying = !state.skiCarryPlaying;
  updatePlayButtons();
}

function jumpSkiCarryStep(idx) {
  state.skiCarryStep = Math.max(0, Math.min(3, idx));
  state.skiCarryPhase = 0;
  if (typeof ensureSprites === 'function') {
    const map = ['skiCarryBundle', 'skiCarryShoulder', 'skiCarryVertical', 'skiCarryPlace'];
    const k = map[state.skiCarryStep];
    if (k) ensureSprites([k], 'high');
  }
  renderSkiCarry(0);
}

function renderSkiCarry(dt = 0) {
  const stepDt = state.skiCarryPlaying ? dt : 0;
  if (stepDt > 0) state.skiCarryPhase += stepDt;
  const ph = state.skiCarryPhase;
  const step = state.skiCarryStep || 0;

  if (typeof loadSprite === 'function') {
    const spriteKeys = ['skiCarryBundle', 'skiCarryShoulder', 'skiCarryVertical', 'skiCarryPlace'];
    loadSprite(spriteKeys[step], 'high');
  }

  for (let i = 0; i < 4; i++) {
    const b = document.getElementById(`skiCarryStep${i}`);
    if (b) {
      b.className = 'pill-btn' + (i === step ? ' active-primary' : '');
      b.setAttribute('aria-pressed', i === step ? 'true' : 'false');
    }
  }

  const readout = document.getElementById('skiCarryReadout');
  if (readout) {
    const msgs = [
      t('<strong>① 束ね方（滑走面合わせ＆ブレーキ噛み合わせ）：</strong>必ず<strong>グローブを装着</strong>し、2本の板の滑走面（裏側）同士を向かい合わせて、金属ブレーキを互い違いにカチッと引っ掛けます。これで片肩でもバラけず、エッジ同士の傷も防げます。', '<strong>1. Lock Brakes (Base-to-Base):</strong> Keep <strong>gloves on</strong> to protect hands from sharp edges. Press both ski bases flat together and cross the metal brake arms so they click-lock into one tidy bundle.'),
      t('<strong>② 肩担ぎ（基本・見通しの良い移動）：</strong>1束にした板を<strong>板先（反った先端）を前</strong>にして肩へ乗せ、<strong>前のビンディング金具を肩のすぐ後ろに引っ掛ける</strong>と滑り落ちません。同じ側の手で前方を軽く下へ押さえ、反対の手にストック2本をまとめます。背後へ1m以上突き出すため振り返り時は要注意！', '<strong>2. Shoulder Carry (Open Walks):</strong> Place the bundled skis on one shoulder with <strong>tips forward</strong> and the <strong>front toe-piece hooked right behind your shoulder</strong> as a stopper. Rest your same-side hand lightly on the front shovel and hold both poles in your other hand. Watch the 1 m+ tail behind you whenever turning!'),
      t('<strong>③ 縦抱え・脇抱え（人混み・屋内・階段）：</strong>リフト待ち・レストハウス周辺・狭い通路では必ず肩から下ろし、<strong>胸の高さで体に密着させて縦抱え</strong>にします。占有スペースが最小になり、振り返っても周囲の人の顔や子供に当たりません（短距離はビンディング中央の小脇抱えも可）。', '<strong>3. Vertical Carry (Crowds &amp; Indoors):</strong> In lift lines, lodge plazas, and stairs, always lower skis off your shoulder and hug them <strong>vertically close to your chest</strong>. Your footprint stays minimal so turning never strikes nearby people (for short clear walks, carrying under-arm at the bindings also works).'),
      t('<strong>④ 置き方＆NGマナー：</strong>雪面へ置くときは<strong>滑走面を下（ブレーキが雪に刺さる状態）で平ら・斜面に横向き</strong>に置きます（流れ板防止）。雪に垂直に突き刺すと倒れて危険なうえ板も傷むため、休憩時は必ず<strong>スキーラック</strong>へ立てかけましょう。', '<strong>4. Setting Down &amp; Don\'ts:</strong> On snow, lay skis <strong>flat bases-down across the slope</strong> so brakes bite and prevent runaway skis. Never stab skis upright into snow—they topple onto people and damage tails. Always use a <strong>ski rack</strong> during lodge breaks.')
    ];
    readout.className = 'info-box ' + (step === 0 ? 'ideal' : step === 1 ? 'primary' : step === 2 ? 'ideal' : 'warn');
    readout.innerHTML = `<p>${msgs[step]}</p>`;
  }

  const drawPanelBox = (ctx, x, y, w, h, borderCol, bgCol) => {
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

  // ================= LEFT CANVAS: EXTERNAL ILLUSTRATED GUIDE =================
  const cExt = document.getElementById('skiCarryCanvas');
  if (cExt && state.skiCarryView !== 'pov') {
    const ctx = cExt.getContext('2d');
    const W = cExt.width, H = cExt.height;
    ctx.clearRect(0, 0, W, H);

    if (step === 0) {
      // STEP 0: BUNDLING & INTERLOCKING BRAKES
      ctx.fillStyle = '#F7FBFF';
      ctx.fillRect(0, 0, W, H);
      drawPanelBox(ctx, 20, 56, W - 40, H - 76, '#158056', '#F2FBF7');

      const sp = SPRITES.skiCarryBundle;
      const pulse = Math.sin(ph * 2.4) * 2.5;
      if (spriteReady(sp)) {
        ctx.save();
        ctx.drawImage(sp, 10, 14 + pulse * 0.4, W - 20, H - 12);
        ctx.restore();
      }

      // Compression arrows & brake interlock ring
      const squeeze = Math.sin(ph * 2.8) * 5;
      drawArrowCanvas(ctx, 720, 168 + squeeze, 720, 232 + squeeze, '#158056', 4.5);
      drawArrowCanvas(ctx, 720, 384 - squeeze, 720, 320 - squeeze, '#158056', 4.5);
      drawPulseRing(ctx, 368, 278, ph * 1.25, '#158056', 16, 30);

      drawPillCanvas(ctx, 20, 30, t('外から図解（束ね方）', 'External Diagram (Bundling)'), '#142436', 'left', 15, 'rgba(255,255,255,0.95)');
      drawPillCanvas(ctx, 480, 92, t('✓ 滑走面（裏側）同士をピタッと合わせる', '✓ Press Both Ski Bases Flat Together'), '#158056', 'center', 16);
      drawPillCanvas(ctx, 224, 434, t('① ブレーキ同士を互い違いに噛み合わせる', '1. Cross & interlock metal brakes'), '#158056', 'center', 14.5);
      drawPillCanvas(ctx, 720, 434, t('② エッジは鋭い！必ずグローブ着用', '2. Sharp steel edges — wear gloves!'), '#C97A10', 'center', 14.5);
      drawPillCanvas(ctx, 480, 488, t('先端付近をスキーバンド（マジックテープ）で留めるとさらに安定', 'Tip: Add a Velcro ski strap near the tips for extra stability'), '#2563A6', 'center', 13.8);
    } else if (step === 1) {
      // STEP 1: SHOULDER CARRY (TIPS FORWARD, BINDING BEHIND SHOULDER)
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#E3F0FC');
      sky.addColorStop(0.76, '#F8FBFF');
      sky.addColorStop(1, '#E9F2FA');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Subtle distant alpine ridge & snow ground
      ctx.fillStyle = '#DAE8F6';
      ctx.beginPath();
      ctx.moveTo(0, 388);
      ctx.lineTo(180, 316);
      ctx.lineTo(350, 368);
      ctx.lineTo(590, 294);
      ctx.lineTo(790, 356);
      ctx.lineTo(W, 318);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#F2F7FC';
      ctx.fillRect(0, 452, W, H - 452);
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 452);
      ctx.lineTo(W, 452);
      ctx.stroke();

      const walkBob = Math.sin(ph * 3.2) * 3;
      const sp = SPRITES.skiCarryShoulder;
      if (spriteReady(sp)) {
        ctx.drawImage(sp, 0, 8 + walkBob, W, H);
      }

      // Key mechanical callouts
      drawPulseRing(ctx, 432, 104 + walkBob, ph * 1.15, '#158056', 14, 24);
      drawArrowCanvas(ctx, 326, 206, 412, 122 + walkBob, '#158056', 3.4);
      drawArrowCanvas(ctx, 622, 92 + walkBob, 612, 134 + walkBob, '#2563A6', 4.4);
      drawPulseRing(ctx, 304, 70 + walkBob, ph * 1.45, '#DF4A26', 14, 26);

      drawPillCanvas(ctx, 20, 30, t('外から図解（肩担ぎ）', 'External Diagram (Shoulder Carry)'), '#142436', 'left', 15, 'rgba(255,255,255,0.95)');
      drawPillCanvas(ctx, 186, 122, t('⚠ 背後へ約1m突出（振り返り注意）', '⚠ Tail sticks out ~1 m behind!'), '#DF4A26', 'center', 13.8);
      drawPillCanvas(ctx, 212, 224, t('✓ 前金具を肩のすぐ後ろに引っ掛ける', '✓ Front binding hooks behind shoulder'), '#158056', 'center', 13.6);
      drawPillCanvas(ctx, 742, 102, t('✓ 板先を前・手で軽く下へ押さえる', '✓ Tips forward, light hand rest'), '#2563A6', 'center', 14.2);
      drawPillCanvas(ctx, 754, 232, t('肩（重心）で支えるので腕が疲れにくい', 'Balanced on shoulder — minimal arm strain'), '#2563A6', 'center', 13.4);
      drawPillCanvas(ctx, 214, 344, t('✓ 反対の手にストック2本まとめ持ち', '✓ Hold both poles in other hand'), '#158056', 'center', 13.8);
    } else if (step === 2) {
      // STEP 2: VERTICAL CARRY IN CROWDS
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#E8F2FC');
      sky.addColorStop(0.8, '#F9FCFF');
      sky.addColorStop(1, '#ECF4FB');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Subtle crowd silhouettes on left & right showing tight plaza environment
      const drawBgPerson = (px, py, sc) => {
        ctx.save();
        ctx.translate(px, py);
        ctx.scale(sc, sc);
        ctx.fillStyle = 'rgba(148,163,184,0.28)';
        ctx.beginPath(); ctx.arc(0, -142, 16, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.roundRect(-24, -122, 48, 72, 16); ctx.fill();
        ctx.beginPath(); ctx.roundRect(-20, -52, 16, 62, 6); ctx.fill();
        ctx.beginPath(); ctx.roundRect(4, -52, 16, 62, 6); ctx.fill();
        ctx.restore();
      };
      drawBgPerson(176, 446, 0.96);
      drawBgPerson(260, 440, 0.88);
      drawBgPerson(736, 444, 0.92);
      drawBgPerson(822, 448, 0.98);

      ctx.fillStyle = '#F2F7FC';
      ctx.fillRect(0, 456, W, H - 456);
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, 456); ctx.lineTo(W, 456); ctx.stroke();

      // Compact emerald safety envelope around skier
      const sway = Math.sin(ph * 2.6) * 2.5;
      ctx.save();
      ctx.strokeStyle = 'rgba(21,128,86,0.55)';
      ctx.fillStyle = 'rgba(21,128,86,0.06)';
      ctx.lineWidth = 2.6;
      ctx.setLineDash([9, 7]);
      ctx.beginPath();
      ctx.roundRect(368, 34, 248, 434, 24);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      const sp = SPRITES.skiCarryVertical;
      if (spriteReady(sp)) {
        ctx.drawImage(sp, 0, 6 + sway, W, H);
      }

      drawPulseRing(ctx, 466, 232 + sway, ph * 1.2, '#158056', 14, 26);

      drawPillCanvas(ctx, 20, 30, t('外から図解（人混み・縦抱え）', 'External Diagram (Vertical Carry)'), '#142436', 'left', 15, 'rgba(255,255,255,0.95)');
      drawPillCanvas(ctx, 186, 130, t('✓ 占有幅が最小で安全！', '✓ Minimal width — crowd-safe!'), '#158056', 'center', 14.5);
      drawPillCanvas(ctx, 774, 152, t('胸の高さで体に密着して抱える', 'Hug snugly at chest height'), '#158056', 'center', 14);
      drawPillCanvas(ctx, 774, 294, t('ストックも体側へ垂直に揃える', 'Keep poles vertical & tucked'), '#2563A6', 'center', 13.8);
      drawPillCanvas(ctx, 492, 504, t('テールを雪面から少し浮かせて歩けば、振り返っても周囲に当たらない', 'Keep tails off the ground — turning around will not strike anyone'), '#158056', 'center', 13.8);
    } else {
      // STEP 3: SETTING DOWN — OK (FLAT BASES DOWN) vs NG (STABBED UPRIGHT)
      ctx.fillStyle = '#F8FBFF';
      ctx.fillRect(0, 0, W, H);
      drawPanelBox(ctx, 22, 58, 448, 458, '#158056', '#F2FBF7');
      drawPanelBox(ctx, 490, 58, 448, 458, '#DF4A26', '#FFF6F4');

      const sp = SPRITES.skiCarryPlace;
      if (spriteReady(sp)) {
        const wob = Math.sin(ph * 3.8) * 2.2;
        // Draw left half steadily
        ctx.save();
        ctx.beginPath(); ctx.rect(24, 60, 444, 454); ctx.clip();
        ctx.drawImage(sp, 0, 20, W, H - 14);
        ctx.restore();
        // Draw right half with subtle precarious wobble around base
        ctx.save();
        ctx.beginPath(); ctx.rect(492, 60, 444, 454); ctx.clip();
        ctx.translate(720, 445);
        ctx.rotate(wob * 0.008);
        ctx.drawImage(sp, -720, -425, W, H - 14);
        ctx.restore();
      }

      drawPulseRing(ctx, 276, 368, ph * 1.15, '#158056', 14, 24);
      drawPulseRing(ctx, 780, 210, ph * 1.45, '#DF4A26', 16, 28);

      drawPillCanvas(ctx, 20, 30, t('外から図解（雪面での置き方）', 'External Diagram (Placing Skis)'), '#142436', 'left', 15, 'rgba(255,255,255,0.95)');
      drawPillCanvas(ctx, 246, 92, t('✓ OK：滑走面を下（ブレーキ接地）', '✓ OK: Flat Bases Down (Brakes In)'), '#158056', 'center', 15.5);
      drawPillCanvas(ctx, 246, 486, t('ブレーキが雪に刺さり、流れ板を防止', 'Brakes bite snow — no runaway skis'), '#158056', 'center', 14);

      drawPillCanvas(ctx, 714, 92, t('✕ NG：雪に垂直に突き刺す', '✕ Avoid: Stabbed Upright in Snow'), '#DF4A26', 'center', 15.5);
      drawPillCanvas(ctx, 714, 486, t('倒れて危険＆板のテールを傷める', 'Topples onto people & damages tails'), '#DF4A26', 'center', 14);
    }
  }

  // ================= RIGHT CANVAS: SAFETY ZONE / MECHANICAL / CROWD DETAIL =================
  const cDet = document.getElementById('skiCarryDetailCanvas');
  if (cDet && state.skiCarryView !== 'ext') {
    const ctx = cDet.getContext('2d');
    const W = cDet.width, H = cDet.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#F8FBFF';
    ctx.fillRect(0, 0, W, H);

    // Subtle drafting grid
    ctx.save();
    ctx.strokeStyle = 'rgba(148,163,184,0.13)';
    ctx.lineWidth = 1;
    for (let gx = 40; gx < W; gx += 40) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
    for (let gy = 40; gy < H; gy += 40) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }
    ctx.restore();

    if (step === 0) {
      // DETAIL 0: ANIMATED BRAKE INTERLOCK MECHANISM (X-CROSS) + SHARP EDGE CROSS-SECTION
      drawPanelBox(ctx, 24, 62, W - 48, 250, '#2563A6', '#FFFFFF');
      drawPanelBox(ctx, 24, 330, W - 48, 186, '#C97A10', '#FFFBF2');

      // Animated press-together cycle (0..1)
      const cycle = (ph * 0.45) % 1;
      const closeT = cycle < 0.42 ? Math.min(1, cycle / 0.36) : (cycle < 0.85 ? 1 : 1 - (cycle - 0.85) / 0.15);
      const ease = closeT * closeT * (3 - 2 * closeT);
      const gap = (1 - ease) * 26;
      const cy = 208;

      // Top ski (base facing DOWN, tip pointing RIGHT)
      const topY = cy - 1 - gap;
      ctx.save();
      ctx.fillStyle = '#3B82F6';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(120, topY - 11);
      ctx.lineTo(750, topY - 11);
      ctx.quadraticCurveTo(818, topY - 11, 842, topY - 37);
      ctx.lineTo(848, topY - 30);
      ctx.quadraticCurveTo(822, topY, 750, topY);
      ctx.lineTo(120, topY);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Base stripe (black graphite facing down)
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(120, topY - 2.5, 630, 3);
      // Top binding blocks: heelpiece (left) & toe piece (right)
      ctx.fillStyle = '#334155';
      ctx.beginPath(); ctx.roundRect(334, topY - 33, 86, 22, 5); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(496, topY - 29, 72, 18, 5); ctx.fill(); ctx.stroke();
      ctx.restore();

      // Bottom ski (flipped base facing UP, tip STILL pointing RIGHT)
      const botY = cy + 1 + gap;
      ctx.save();
      ctx.fillStyle = '#60A5FA';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(120, botY + 11);
      ctx.lineTo(750, botY + 11);
      ctx.quadraticCurveTo(818, botY + 11, 842, botY + 37);
      ctx.lineTo(848, botY + 30);
      ctx.quadraticCurveTo(822, botY, 750, botY);
      ctx.lineTo(120, botY);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Base stripe (black graphite facing up)
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(120, botY - 0.5, 630, 3);
      // Bottom binding blocks: heelpiece (left) & toe piece (right)
      ctx.fillStyle = '#334155';
      ctx.beginPath(); ctx.roundRect(334, botY + 11, 86, 22, 5); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(496, botY + 11, 72, 18, 5); ctx.fill(); ctx.stroke();
      ctx.restore();

      // Draw BOTH brake arms in foreground so their X-cross interlock is unmistakable!
      // On real alpine skis, each brake pivots at the front of the heelpiece and angles rearward toward the tail:
      // Top ski brake slopes down-left (/), Bottom ski brake slopes up-left (\) => clean X cross!
      const brakeColor = ease > 0.88 ? '#158056' : '#1E293B';
      const armReachX = 56;
      const armReachY = 30 - ease * 3;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      // Top ski brake arm: heelpiece front-side -> down-left (/)
      const tPivotX = 414, tPivotY = topY - 14;
      const tTipX = tPivotX - armReachX, tTipY = topY + armReachY;
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 8.5;
      ctx.beginPath(); ctx.moveTo(tPivotX, tPivotY); ctx.lineTo(tTipX, tTipY); ctx.lineTo(tTipX - 9, tTipY); ctx.stroke();
      ctx.strokeStyle = brakeColor; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(tPivotX, tPivotY); ctx.lineTo(tTipX, tTipY); ctx.lineTo(tTipX - 9, tTipY); ctx.stroke();

      // Bottom ski brake arm: heelpiece front-side -> up-left (\) crossing the top brake in an X!
      const bPivotX = 414, bPivotY = botY + 14;
      const bTipX = bPivotX - armReachX, bTipY = botY - armReachY;
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 8.5;
      ctx.beginPath(); ctx.moveTo(bPivotX, bPivotY); ctx.lineTo(bTipX, bTipY); ctx.lineTo(bTipX - 9, bTipY); ctx.stroke();
      ctx.strokeStyle = brakeColor; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(bPivotX, bPivotY); ctx.lineTo(bTipX, bTipY); ctx.lineTo(bTipX - 9, bTipY); ctx.stroke();
      ctx.restore();

      // Subtle binding labels (heel vs toe)
      ctx.save();
      ctx.fillStyle = '#64748B';
      ctx.font = '600 12.5px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(t('ブレーキ（×字に交差）', 'Brakes (Form an "X")'), 378, 296);
      ctx.fillText(t('前金具（トゥ）', 'Toe Piece'), 532, 296);
      ctx.restore();

      if (ease > 0.88) {
        drawPulseRing(ctx, 394, cy, ph * 2.2, '#158056', 14, 30);
        drawPillCanvas(ctx, 480, 92, t('✓ カチッ！ブレーキ同士が「×」字に交差してロック', '✓ CLICK! Brakes Cross Into an "X" & Lock'), '#158056', 'center', 14.8);
      } else {
        drawPillCanvas(ctx, 480, 92, t('2本の滑走面（黒い底面）を合わせてブレーキを交差させる', 'Press bases face-to-face so opposing brakes form a cross'), '#2563A6', 'center', 14.4);
      }

      // Bottom card: Cross-section showing razor-sharp steel edges
      ctx.save();
      const ex = 210, ey = 424;
      // Stacked cross-section of 2 skis
      ctx.fillStyle = '#3B82F6'; ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(ex - 96, ey - 24, 192, 20, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#60A5FA';
      ctx.beginPath(); ctx.roundRect(ex - 96, ey + 4, 192, 20, 4); ctx.fill(); ctx.stroke();
      // Black bases touching in middle
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(ex - 88, ey - 5, 176, 10);
      // Glowing steel edges on left & right corners!
      [ex - 94, ex + 94].forEach(sx => {
        ctx.fillStyle = '#DF4A26';
        ctx.beginPath(); ctx.arc(sx, ey - 5, 6, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(sx, ey + 5, 6, 0, Math.PI * 2); ctx.fill();
      });
      drawPulseRing(ctx, ex + 94, ey, ph * 1.6, '#DF4A26', 8, 18);
      ctx.restore();

      drawPillCanvas(ctx, 210, 362, t('断面イメージ（2本重ね）', 'Cross-Section (2 Skis)'), '#142436', 'center', 13.5);
      drawPillCanvas(ctx, 210, 480, t('黒い滑走面が内側 → 傷つきにくい', 'Bases protected inside'), '#158056', 'center', 13);

      // Right text explanation inside bottom card
      ctx.save();
      ctx.fillStyle = '#92400E';
      ctx.font = '700 17px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(t('⚠ 側面の金属エッジはナイフ同様の鋭さ', '⚠ Steel Side Edges Are Razor-Sharp'), 370, 384);
      ctx.fillStyle = '#334155';
      ctx.font = '500 14.5px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
      ctx.fillText(t('• 素手で握って滑ると指をスパッと切る危険があります', '• Bare hands can be sliced easily if skis slip'), 370, 418);
      ctx.fillText(t('• 車・レンタル受取直後から必ずグローブを着けて運ぶ', '• Put gloves on BEFORE picking up skis'), 370, 446);
      ctx.fillText(t('• スキーバンドを先端側に巻くとさらに安定します', '• Add a ski strap near the tips for zero slip'), 370, 474);
      ctx.restore();

      drawPillCanvas(ctx, 20, 30, t('仕組み拡大（ブレーキ固定＆エッジ注意）', 'Detail View (Brake Lock & Edge Safety)'), '#2563A6', 'left', 15, 'rgba(255,255,255,0.95)');
    } else if (step === 1) {
      // DETAIL 1: OVERHEAD SWING RADIUS DANGER ZONE (SHOULDER CARRY)
      drawPanelBox(ctx, 24, 58, W - 48, H - 78, '#DF4A26', '#FFFFFF');

      const cx = 460, cy = 286;
      const turnAng = Math.sin(ph * 1.15) * 0.62; // swings ±35 deg
      const skiFwd = 104;  // front protrusion
      const skiRear = 184; // long rear tail protrusion (~1m+!)

      // Danger rear sweep sector
      ctx.save();
      ctx.translate(cx, cy);
      ctx.fillStyle = 'rgba(223,74,38,0.11)';
      ctx.strokeStyle = 'rgba(223,74,38,0.55)';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, skiRear + 16, Math.PI - 0.72, Math.PI + 0.72);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Forward safe visibility cone
      ctx.fillStyle = 'rgba(21,128,86,0.08)';
      ctx.strokeStyle = 'rgba(21,128,86,0.40)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 128, -0.58, 0.58);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Bystander behind skier (who could get hit!)
      const bX = cx - 178, bY = cy - 72;
      const tailX = cx - Math.cos(turnAng) * skiRear;
      const tailY = cy - Math.sin(turnAng) * skiRear;
      const distToBystander = Math.hypot(tailX - bX, tailY - bY);
      const nearHit = distToBystander < 66;

      ctx.save();
      ctx.fillStyle = nearHit ? 'rgba(223,74,38,0.18)' : 'rgba(100,116,139,0.16)';
      ctx.strokeStyle = nearHit ? '#DF4A26' : '#64748B';
      ctx.lineWidth = nearHit ? 3 : 2;
      ctx.beginPath(); ctx.ellipse(bX, bY, 22, 32, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = nearHit ? '#DF4A26' : '#475569';
      ctx.beginPath(); ctx.arc(bX, bY, 13, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      if (nearHit) {
        drawPulseRing(ctx, bX, bY, ph * 3.0, '#DF4A26', 18, 42);
      }

      // Second bystander further behind
      const b2X = cx - 186, b2Y = cy + 88;
      ctx.save();
      ctx.fillStyle = 'rgba(100,116,139,0.16)';
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(b2X, b2Y, 22, 32, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#475569';
      ctx.beginPath(); ctx.arc(b2X, b2Y, 13, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Overhead skier + shoulder-carried skis pivoting
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(turnAng);
      // Shoulders
      ctx.fillStyle = '#E2E8F0';
      ctx.strokeStyle = '#142436';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(0, 0, 22, 42, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Helmet top
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(2, 0, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Facing visor direction
      ctx.fillStyle = '#1E293B';
      ctx.beginPath(); ctx.roundRect(14, -10, 6, 20, 3); ctx.fill();

      // Skis resting on left shoulder (top side y=-24)
      ctx.fillStyle = '#2563A6';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-skiRear, -30, skiRear + skiFwd, 12, 5);
      ctx.fill();
      ctx.stroke();
      // Front binding stopper behind shoulder
      ctx.fillStyle = '#158056';
      ctx.fillRect(-38, -32, 22, 16);
      // Rear tail danger tip highlight
      ctx.fillStyle = '#DF4A26';
      ctx.beginPath();
      ctx.roundRect(-skiRear, -30, 32, 12, 4);
      ctx.fill();
      ctx.restore();

      drawPillCanvas(ctx, 20, 30, t('真上ビュー（肩担ぎの回転半径）', 'Top-Down View (Tail Swing Radius)'), '#DF4A26', 'left', 15, 'rgba(255,255,255,0.95)');
      drawPillCanvas(ctx, 210, 118, nearHit ? t('⚠ 背後で顔面に接触リスク！', '⚠ Tail swings right into bystanders!') : t('背後の死角（約1.0〜1.2m突出）', 'Rear blind spot (~1.0–1.2 m)'), '#DF4A26', 'center', 14.5);
      drawPillCanvas(ctx, 738, 178, t('✓ 前方の板先は視界に入って安全', '✓ Front tips stay visible ahead'), '#158056', 'center', 14);
      drawPillCanvas(ctx, 738, 250, t('振り返る時は周囲確認 or 縦に下ろす', 'Check behind or lower skis to turn'), '#2563A6', 'center', 13.8);
      drawPillCanvas(ctx, 480, 486, t('ポイント：後ろへ約1m以上突き出すため、人混みに入ったら必ず「③ 縦抱え」へ切替！', 'Key: Skis extend 1 m+ behind you — always switch to Vertical Carry in crowds!'), '#142436', 'center', 13.8);
    } else if (step === 2) {
      // DETAIL 2: CROWD FOOTPRINT COMPARISON (SHOULDER vs VERTICAL)
      drawPanelBox(ctx, 22, 60, 448, 456, '#DF4A26', '#FFF6F4');
      drawPanelBox(ctx, 490, 60, 448, 456, '#158056', '#F2FBF7');

      const spin = Math.sin(ph * 1.4) * 0.55;

      // Left: Shoulder carry in crowd (wide collision circle)
      const lx = 246, ly = 276;
      ctx.save();
      ctx.fillStyle = 'rgba(223,74,38,0.12)';
      ctx.strokeStyle = '#DF4A26';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([7, 6]);
      ctx.beginPath(); ctx.arc(lx, ly, 124, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();

      // Nearby crowd dots getting hit
      [[lx - 110, ly - 58], [lx + 108, ly + 56], [lx - 96, ly + 86]].forEach(([px, py]) => {
        ctx.fillStyle = '#94A3B8';
        ctx.beginPath(); ctx.arc(px, py, 14, 0, Math.PI * 2); ctx.fill();
      });

      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(spin);
      ctx.fillStyle = '#CBD5E1'; ctx.strokeStyle = '#142436'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, 0, 18, 32, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#DF4A26';
      ctx.beginPath(); ctx.roundRect(-118, -22, 200, 10, 4); ctx.fill(); ctx.stroke();
      ctx.restore();

      // Right: Vertical carry in crowd (compact footprint!)
      const rx = 714, ry = 276;
      ctx.save();
      ctx.fillStyle = 'rgba(21,128,86,0.14)';
      ctx.strokeStyle = '#158056';
      ctx.lineWidth = 2.6;
      ctx.setLineDash([7, 6]);
      ctx.beginPath(); ctx.arc(rx, ry, 52, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();

      // Same crowd dots — plenty of room!
      [[rx - 110, ry - 58], [rx + 108, ry + 56], [rx - 96, ry + 86], [rx + 96, ry - 66]].forEach(([px, py]) => {
        ctx.fillStyle = '#94A3B8';
        ctx.beginPath(); ctx.arc(px, py, 14, 0, Math.PI * 2); ctx.fill();
      });

      ctx.save();
      ctx.translate(rx, ry);
      ctx.rotate(spin);
      ctx.fillStyle = '#CBD5E1'; ctx.strokeStyle = '#142436'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, 0, 18, 32, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Vertical ski cross-section tucked right beside chest!
      ctx.fillStyle = '#158056';
      ctx.beginPath(); ctx.roundRect(12, 12, 16, 12, 3); ctx.fill(); ctx.stroke();
      ctx.restore();

      drawPillCanvas(ctx, 20, 30, t('真上比較（人混みでの占有幅）', 'Top-Down Footprint in Crowds'), '#2563A6', 'left', 15, 'rgba(255,255,255,0.95)');
      drawPillCanvas(ctx, 246, 94, t('✕ 肩担ぎ：回転半径が約1.7m！', '✕ Shoulder: ~1.7 m Swing Circle'), '#DF4A26', 'center', 15);
      drawPillCanvas(ctx, 246, 468, t('リフト待ち・通路では周囲に当たりやすい', 'Hits nearby skiers in queues & plazas'), '#DF4A26', 'center', 13.8);

      drawPillCanvas(ctx, 714, 94, t('✓ 縦抱え：自分の肩幅（約0.6m）以内', '✓ Vertical: Within Shoulder Width (~0.6 m)'), '#158056', 'center', 14.5);
      drawPillCanvas(ctx, 714, 444, t('振り返っても周囲の人と十分な余裕！', 'Plenty of clearance even when turning'), '#158056', 'center', 13.8);
      drawPillCanvas(ctx, 714, 486, t('※短距離・小柄な方はビンディング中央の小脇抱えも◎', 'Tip: Under-arm carry at bindings works for short walks'), '#2563A6', 'center', 12.8);
    } else {
      // DETAIL 3: RUNAWAY SKI SLOPE SAFETY + SKI RACK & GONDOLA GUIDE
      drawPanelBox(ctx, 24, 60, W - 48, 224, '#2563A6', '#FFFFFF');
      drawPanelBox(ctx, 24, 302, W - 48, 214, '#158056', '#F2FBF7');

      // Top panel: Gentle snow slope comparison (Brakes engaged vs Runaway ski!)
      ctx.save();
      ctx.beginPath(); ctx.roundRect(26, 62, W - 52, 220, 14); ctx.clip();
      ctx.fillStyle = '#EAF3FC';
      ctx.beginPath();
      ctx.moveTo(26, 178);
      ctx.lineTo(W - 26, 258);
      ctx.lineTo(W - 26, 282);
      ctx.lineTo(26, 282);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(26, 178); ctx.lineTo(W - 26, 258); ctx.stroke();

      // Left: Safe ski perpendicular / brakes digging in
      ctx.save();
      ctx.translate(218, 194);
      ctx.fillStyle = '#158056'; ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-22, -10, 44, 11, 3); ctx.fill(); ctx.stroke();
      // Brake prongs biting deep into snow
      ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(-8, 1); ctx.lineTo(-10, 18); ctx.moveTo(8, 1); ctx.lineTo(10, 18); ctx.stroke();
      ctx.restore();
      drawPulseRing(ctx, 218, 206, ph * 1.2, '#158056', 10, 20);

      // Right: Runaway ski accelerating downhill!
      const slideT = (ph * 0.55) % 1;
      const runX = 540 + slideT * slideT * 270;
      const runY = 216 + slideT * slideT * 23;
      ctx.save();
      ctx.translate(runX, runY);
      ctx.rotate(0.088);
      ctx.fillStyle = '#DF4A26'; ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-52, -7, 104, 9, 4); ctx.fill(); ctx.stroke();
      ctx.restore();
      drawArrowCanvas(ctx, 560, 174, 760, 192, '#DF4A26', 4, true);
      ctx.restore();

      drawPillCanvas(ctx, 232, 106, t('✓ 斜面に横向き＆ブレーキ下 ＝ 動かない', '✓ Across Slope & Brakes Down = Locked'), '#158056', 'center', 14);
      drawPillCanvas(ctx, 696, 106, t('✕ 下向き／ブレーキ浮き ＝ 流れ板（危険!）', '✕ Pointed Downhill / No Brake = Runaway!'), '#DF4A26', 'center', 14);

      // Bottom panel: Ski Rack & Cable Lock diagram + Lodge / Gondola tips
      // Draw stylized wooden/metal ski rack on left
      ctx.save();
      const rx0 = 76, ry0 = 342;
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      // Rack frame
      ctx.beginPath();
      ctx.moveTo(rx0, ry0 + 138); ctx.lineTo(rx0 + 220, ry0 + 138);
      ctx.moveTo(rx0 + 18, ry0 + 138); ctx.lineTo(rx0 + 28, ry0 + 26);
      ctx.moveTo(rx0 + 202, ry0 + 138); ctx.lineTo(rx0 + 192, ry0 + 26);
      ctx.moveTo(rx0 + 12, ry0 + 42); ctx.lineTo(rx0 + 208, ry0 + 42);
      ctx.stroke();
      // 3 neatly parked ski pairs in rack
      [rx0 + 62, rx0 + 112, rx0 + 162].forEach((sx, idx) => {
        ctx.fillStyle = idx === 1 ? '#158056' : '#3B82F6';
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(sx - 7, ry0 + 4, 14, 132, 6);
        ctx.fill(); ctx.stroke();
      });
      // Cable lock highlight on center pair
      ctx.strokeStyle = '#C97A10'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(rx0 + 112, ry0 + 52, 13, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.fillStyle = '#065F46';
      ctx.font = '700 16.5px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(t('休憩・移動時の3つの安心マナー', '3 Essential Lodge &amp; Lift Etiquette Habits').replace('&amp;', '&'), 344, 348);
      ctx.fillStyle = '#1E293B';
      ctx.font = '500 14.5px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
      ctx.fillText(t('① 休憩時は通路に寝かせず「スキーラック」へ立てかける', '1. Always park skis in designated ski racks—never across walkways'), 344, 386);
      ctx.fillText(t('② 簡易ワイヤー錠があると取り違え・盗難予防に効果的', '2. Use a pocket cable lock to prevent rental mix-ups or theft'), 344, 420);
      ctx.fillText(t('③ ゴンドラは外側ポケットへ縦に差し、ストックは車内へ', '3. On gondolas, place skis in outside slots &amp; keep poles inside').replace('&amp;', '&'), 344, 454);
      ctx.fillStyle = '#64748B';
      ctx.font = '600 13px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
      ctx.fillText(t('※外した板を少し離れて置くときは必ず滑走面を下（ブレーキ接地）に！', 'Note: Whenever stepping out on snow, keep bases down so brakes bite.'), 344, 490);
      ctx.restore();

      drawPillCanvas(ctx, 20, 30, t('安全ポイント（流れ板防止 ＆ ラック）', 'Safety Details (Runaway Risk & Racks)'), '#2563A6', 'left', 15, 'rgba(255,255,255,0.95)');
    }
  }
}





