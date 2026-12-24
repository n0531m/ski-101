/* ================= 00: 3-POINT BALANCE (SYNCED EXTERNAL + SKIER POV SELF-CHECK) ================= */
const comParticles = [];
const comPovParticles = [];
function toggleComPlay() {
  state.comPlaying = !state.comPlaying;
  updatePlayButtons();
}

function setComView(view) {
  state.comView = view;
  applyDualView('comViewsGrid', 'comExtBox', 'comPovBox', 'comViewBothBtn', 'comViewExtBtn', 'comViewPovBtn', view);
  renderCom(0);
}

function setComMode(mode) {
  state.comMode = mode;
  if (mode === 'backseat') loadSprite('comBackseat', 'high');
  else if (mode === 'inside') loadSprite('comInside', 'high');
  else loadSprite('comIdeal', 'high');
  comParticles.length = 0;
  comPovParticles.length = 0;
  document.getElementById('comIdealBtn').className = 'pill-btn' + (mode === 'ideal' ? ' active-ideal' : '');
  document.getElementById('comBackBtn').className = 'pill-btn' + (mode === 'backseat' ? ' active-warn' : '');
  document.getElementById('comInsideBtn').className = 'pill-btn' + (mode === 'inside' ? ' active-warn' : '');
  renderCom(0);
}

function renderCom(dt) {
  const stepDt = state.comPlaying ? dt : 0;
  if (stepDt > 0) state.comPhase += stepDt;
  const m = state.comMode;
  const ph = state.comPhase;
  const badge = document.getElementById('comStatusBadge');
  const readout = document.getElementById('comReadout');
  const sole = document.getElementById('soleSvg');

  if (dt === 0) {
    if (m === 'ideal') {
      badge.className = 'tag tag-ideal';
      badge.textContent = t('理想', 'IDEAL');
      readout.className = 'info-box ideal';
      readout.innerHTML = `
        <h3>${t('✓ 滑走中に確認できる「理想の3サイン」', '✓ 3 On-Slope Cues of Ideal Balance')}</h3>
        <ul class="com-check-list">
          <li><span>👀</span><span>${t('<strong>視界が水平：</strong>地平線がまっすぐ安定し、10m先の斜面が落ち着いて見渡せる。', '<strong>Level horizon:</strong> World stays level and calm so you can read the run 10 m ahead.')}</span></li>
          <li><span>🧤</span><span>${t('<strong>両手が視界の端にある：</strong>お盆を持つように左右の手・ストックグリップが視野の下端に見える。', '<strong>Hands in view:</strong> Both gloves stay visible in your lower forward frame like holding a tray.')}</span></li>
          <li><span>🎿</span><span>${t('<strong>板先が密着＆すね接地：</strong>左右の板先が雪面にピタッと沿い、すねがブーツ前面に軽く触れている。', '<strong>Planted tips &amp; shin contact:</strong> Ski tips track smoothly on snow with shins resting gently on boot tongues.')}</span></li>
        </ul>`;
    } else if (m === 'backseat') {
      badge.className = 'tag tag-danger';
      badge.textContent = t('後傾', 'BACKSEAT');
      readout.className = 'info-box danger';
      readout.innerHTML = `
        <h3>${t('⚠ 滑走中に気づく「後傾の3サイン」→ すぐ直すコツ', '⚠ 3 On-Slope Cues of Backseat — Instant Fix')}</h3>
        <ul class="com-check-list">
          <li><span>🧤</span><span>${t('<strong>両手が視界から消えた：</strong>手が腰の後ろへ落ちると視野から外れる。まずは<strong>両手を視界に戻す</strong>だけで腰が前へ戻る。', '<strong>Hands vanished:</strong> Dropped hands disappear below your view—bringing both hands back into view immediately pulls hips forward.')}</span></li>
          <li><span>🎿</span><span>${t('<strong>トップの接地圧が抜けて暴れる：</strong>先端の荷重が抜けて左右にバタつき、曲がらないままスピードだけ上がる。', '<strong>Unloaded tips wander &amp; chatter:</strong> Loss of tip pressure leaves the front light and unresponsive while speed spikes.')}</span></li>
          <li><span>🥾</span><span>${t('<strong>すねが離れかかとが重い：</strong>ブーツ前面とすねに隙間ができ、太もも前側がプルプル疲弊する。', '<strong>Empty shins &amp; heavy heels:</strong> Shins pull away from boot tongues while quads burn.')}</span></li>
        </ul>`;
    } else {
      badge.className = 'tag tag-warn';
      badge.textContent = t('内倒', 'INSIDE LEAN');
      readout.className = 'info-box warn';
      readout.innerHTML = `
        <h3>${t('⚠ 滑走中に気づく「内倒の3サイン」→ すぐ直すコツ', '⚠ 3 On-Slope Cues of Inside Lean — Instant Fix')}</h3>
        <ul class="com-check-list">
          <li><span>👀</span><span>${t('<strong>遠心力への傾き自体は正常・過度な内傾に注意：</strong>ターン中に内側へ傾くのは遠心力とのつり合いで自然ですが、腰のくの字が潰れて上半身ごと倒れ込むと景色が急に傾き不安定になります。', '<strong>Balanced lean is normal—watch collapsed angulation:</strong> Inclining into a turn opposes centrifugal force, but collapsing at the hip tilts the horizon excessively and shifts weight off the outside ski.')}</span></li>
          <li><span>🧤</span><span>${t('<strong>内側の手だけ雪面へ下がる：</strong>左右の手の高さがズレる。両手を斜面にほぼ水平に揃え、外手も下げすぎない。', '<strong>Inside hand drops low:</strong> Hand heights go uneven—keep both hands level across your forward frame.')}</span></li>
          <li><span>🎿</span><span>${t('<strong>外板のインエッジが抜ける：</strong>内足に重さが偏り、外板（インエッジ）が噛まずに外へ流れて横滑り・転倒しやすい。', '<strong>Outside ski\'s inside edge washes out:</strong> Weight piles onto the inside ski while the outside ski\'s inside edge loses grip and slides out.')}</span></li>
        </ul>`;
    }
  }

  const c = document.getElementById('comCanvas');
  if (c && state.comView !== 'pov') {
    const ctx = c.getContext('2d');
    const W = c.width, H = c.height;
    const speed = m === 'ideal' ? 110 : m === 'backseat' ? 215 : 145;
    const snowY = 472;
    drawDraftingSkyAndSnow(ctx, W, H, snowY, ph * speed, ph * (speed * 0.12));

    // Ambient drifting flurries
    ctx.save();
    ctx.fillStyle = 'rgba(148,163,184,0.32)';
    for (let i = 0; i < 16; i++) {
      const fx = ((i * 97 - ph * (speed * 0.5)) % W + W) % W;
      const fy = ((i * 53 + ph * 22) % (snowY - 20));
      ctx.beginPath(); ctx.arc(fx, fy, 1.5 + (i % 3), 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    if (m === 'ideal') {
      const bob = Math.sin(ph * 3.1) * 5.5;
      const img = SPRITES.comIdeal;
      if (spriteReady(img)) {
        ctx.save();
        ctx.translate(480, snowY);
        ctx.scale(1, 1 + Math.sin(ph * 3.1) * 0.012);
        ctx.drawImage(img, -480, -snowY + bob * 0.5, W, H);
        ctx.restore();
      }
      stepParticles(comParticles, stepDt, () => {
        if (comParticles.length < 36 && Math.random() < 0.55) {
          comParticles.push({
            x: 295 + Math.random() * 40, y: snowY - 4,
            vx: -95 - Math.random() * 75, vy: -18 - Math.random() * 28,
            r: 2 + Math.random() * 3, life: 0.9, decay: 1.5, color: '#DCE7F3', stroke: 'rgba(100,116,139,0.35)'
          });
        }
      }, ctx);

      const hx = 442, hy = 268 + bob * 0.5;
      drawArrowCanvas(ctx, hx, hy, hx, 464, '#DF4A26', 4.5, true);
      drawPulseRing(ctx, hx, hy, ph, '#DF4A26', 10, 22);
      ctx.fillStyle = '#DF4A26';
      ctx.beginPath(); ctx.arc(hx, hy, 9, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2.5; ctx.stroke();

      ctx.save();
      ctx.fillStyle = 'rgba(21,128,86,0.09)';
      ctx.strokeStyle = '#158056'; ctx.lineWidth = 2.5; ctx.setLineDash([7, 5]);
      ctx.beginPath(); ctx.arc(548, 245 + bob * 0.5, 42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
      drawArrowCanvas(ctx, 645, 405, 645, 460, '#158056', 4.5);

      drawPillCanvas(ctx, 278, 86, t('✓ 重心線 → 土踏まず中央', '✓ Balance Line → Midfoot'), '#158056', 'center', 17.5);
      drawPillCanvas(ctx, 738, 232, t('両手は視界内フレーム', 'Hands in view frame'), '#158056', 'center', 16.5);
      drawPillCanvas(ctx, 760, 412, t('トップ全面接地 OK', 'Full tip engaged'), '#158056', 'center', 16);
      drawPillCanvas(ctx, 290, 398, t('すねをブーツ前面へ', 'Shins on tongues'), '#2563A6', 'center', 16);
    } else if (m === 'backseat') {
      const rock = (-1.6 - Math.sin(ph * 4.8) * 1.4) * Math.PI / 180;
      const chatter = Math.sin(ph * 24) * 1.4;
      const img = SPRITES.comBackseat;
      if (spriteReady(img)) {
        ctx.save();
        // Pivot gently around boot heel (460, 456) to show front pressure loss without exaggerated wheelie
        ctx.translate(460, 456);
        ctx.rotate(rock);
        ctx.translate(-460, -456 + chatter);
        ctx.drawImage(img, 0, 0, W, H);
        ctx.restore();
      }
      stepParticles(comParticles, stepDt, () => {
        if (comParticles.length < 48 && Math.random() < 0.7) {
          comParticles.push({
            x: 340 + Math.random() * 90, y: snowY - 2,
            vx: -190 - Math.random() * 120, vy: -30 - Math.random() * 55,
            r: 2 + Math.random() * 4, life: 0.9, decay: 1.6, color: '#CBD5E1', stroke: 'rgba(71,85,105,0.45)'
          });
        }
      }, ctx);

      // Ideal midfoot dashed reference
      ctx.save();
      ctx.strokeStyle = 'rgba(21,128,86,0.6)'; ctx.lineWidth = 2.5; ctx.setLineDash([7, 6]);
      ctx.beginPath(); ctx.moveTo(478, 175); ctx.lineTo(478, 470); ctx.stroke();
      ctx.restore();

      const hx = 374, hy = 300;
      drawArrowCanvas(ctx, hx, hy, hx, 464, '#DF4A26', 4.8, true);
      drawPulseRing(ctx, hx, hy, ph * 1.4, '#DF4A26', 12, 26);
      ctx.fillStyle = '#DF4A26';
      ctx.beginPath(); ctx.arc(hx, hy, 10, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2.5; ctx.stroke();

      // Quad overload pulsing glow
      drawPulseRing(ctx, 456, 304, ph * 1.7, '#DF4A26', 16, 28);
      // Tip pressure-loss arrow UP
      const tipLift = Math.sin(ph * 4.8) * 8;
      drawArrowCanvas(ctx, 690, 444 + tipLift, 690, 386 + tipLift, '#DF4A26', 4.8);

      drawPillCanvas(ctx, 305, 86, t('⚠ 腰がかかと後方へ落下', '⚠ Hips dropped behind heels'), '#DF4A26', 'center', 17.5);
      drawPillCanvas(ctx, 200, 300, t('手が低い', 'Hands dropped'), '#DF4A26', 'center', 16.5);
      drawPillCanvas(ctx, 682, 290, t('太もも前側に激負荷', 'Quad overload'), '#DF4A26', 'center', 16.5);
      drawPillCanvas(ctx, 735, 368, t('トップ荷重抜け・暴走！', 'Tips unloaded!'), '#DF4A26', 'center', 16.5);
      drawPillCanvas(ctx, 426, 512, t('後方ズレ（後傾）', 'Rearward offset'), '#DF4A26', 'center', 15);
    } else {
      // Flip com-inside-sprite horizontally around 480 so skier executes a LEFT turn matching comPovCanvas & soleSvg
      const skidX = -Math.sin(ph * 2.2) * 26;
      const bank = (2.2 - Math.sin(ph * 2.2) * 2.4) * Math.PI / 180;
      const img = SPRITES.comInside;
      if (spriteReady(img)) {
        ctx.save();
        ctx.translate(480 + skidX, 420);
        ctx.rotate(bank);
        ctx.scale(-1, 1);
        ctx.drawImage(img, -480, -420, W, H);
        ctx.restore();
      }
      stepParticles(comParticles, stepDt, () => {
        if (comParticles.length < 70 && Math.random() < 0.85) {
          comParticles.push({
            x: 275 + skidX - Math.random() * 55, y: 405 + Math.random() * 25,
            vx: -90 - Math.random() * 140, vy: -85 - Math.random() * 110,
            g: 220, r: 2.2 + Math.random() * 4.5, life: 1, decay: 1.3,
            color: '#DCE7F3', stroke: 'rgba(51,65,85,0.4)'
          });
        }
      }, ctx);

      const hx = 472 + skidX, hy = 290;
      // Dashed emerald ideal resultant vector toward outside ski's inside edge
      drawArrowCanvas(ctx, hx, hy, 250 + skidX, 424, '#158056', 3.4, true);
      // Actual collapsed amber load vector dropping inside onto unloaded stance
      drawArrowCanvas(ctx, hx, hy, hx, 458, '#C97A10', 4.8, true);
      drawPulseRing(ctx, hx, hy, ph * 1.2, '#C97A10', 12, 26);
      ctx.fillStyle = '#C97A10';
      ctx.beginPath(); ctx.arc(hx, hy, 10, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2.5; ctx.stroke();

      // Outside ski (screen-left) washing outward
      drawArrowCanvas(ctx, 254 + skidX, 414, 144 + skidX, 384, '#DF4A26', 4.8);
      drawPillCanvas(ctx, 305, 86, t('⚠ 腰のくの字が潰れた内倒', '⚠ Collapsed hip angulation (inside lean)'), '#C97A10', 'center', 17.5);
      drawPillCanvas(ctx, 795, 330, t('内手が下がる', 'Inside hand low'), '#DF4A26', 'center', 16.5);
      drawPillCanvas(ctx, 162, 336, t('外板のインエッジが抜ける！', 'Outside inside-edge slips!'), '#DF4A26', 'center', 15.5);
      drawPillCanvas(ctx, 205, 152, t('外足荷重できない（破線＝理想軸）', 'Unloaded outside ski (dashed = ideal)'), '#C97A10', 'center', 15);
    }

    // Top-left view badge matching Skier POV
    drawPillCanvas(ctx, 20, 32, t('外から（客観）', 'External View'), '#142436', 'left', 15.5, 'rgba(255,255,255,0.94)');
  }

  if (state.comView !== 'ext') {
    renderComPovCanvas(stepDt, m, ph);
  }

  if (dt === 0) {
    const L = m === 'ideal' ? { mid: 0.9, heel: 0.2, toe: 0.38, in: 0.1 }
            : m === 'backseat' ? { mid: 0.2, heel: 0.96, toe: 0.06, in: 0.1 }
            : { mid: 0.34, heel: 0.34, toe: 0.15, in: 0.95 };
    const footShape = (cx, isLeft) => {
      const insideX = isLeft ? cx + 18 : cx - 18;
      const fillMain = m === 'ideal' ? '#158056' : m === 'backseat' ? '#DF4A26' : '#C97A10';
      const showInside = m === 'inside' && isLeft;
      const dimOpacity = m === 'inside' && !isLeft ? 0.28 : 1;
      const pulseY = m === 'ideal' ? 108 : m === 'backseat' ? 154 : 108;
      const pulseX = showInside ? insideX : cx;
      return `
        <g opacity="${dimOpacity}">
          <path d="M${cx-22},40 C${cx-25},20 ${cx+25},20 ${cx+22},40 L${cx+20},120 C${cx+20},152 ${cx+18},176 ${cx},178 C${cx-18},176 ${cx-20},152 ${cx-20},120 Z" fill="url(#soleGrad)" stroke="#475569" stroke-width="2"/>
          <path d="M${cx-12},52 L${cx+12},52 M${cx-14},104 L${cx+14},104 M${cx-10},150 L${cx+10},150" stroke="#94A3B8" stroke-width="0.9" stroke-dasharray="3 3" opacity="0.7"/>
          <ellipse cx="${cx}" cy="64" rx="16" ry="18" fill="${fillMain}" opacity="${L.toe}"/>
          <ellipse cx="${cx}" cy="108" rx="17" ry="24" fill="${fillMain}" opacity="${L.mid}"/>
          <ellipse cx="${cx}" cy="154" rx="15" ry="17" fill="${fillMain}" opacity="${L.heel}"/>
          ${showInside ? `<ellipse cx="${insideX}" cy="108" rx="9" ry="52" fill="#DF4A26" opacity="0.88"/>` : ''}
          ${dimOpacity > 0.5 ? `<circle cx="${pulseX}" cy="${pulseY}" r="14" fill="none" stroke="${fillMain}" stroke-width="2" class="pulse-ring"/>` : ''}
          <text x="${cx}" y="198" font-size="11.5" font-weight="700" fill="#334155" text-anchor="middle">${isLeft ? t('左足 (内)', 'Left (In)') : t('右足 (外)', 'Right (Out)')}</text>
        </g>`;
    };
    sole.innerHTML = `
      <defs>
        <linearGradient id="soleGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#F8FAFC"/>
          <stop offset="100%" stop-color="#DCE4EE"/>
        </linearGradient>
      </defs>
      <text x="150" y="18" font-size="11" font-weight="700" fill="#64748B" text-anchor="middle">${t('つま先 ↑  /  かかと ↓', 'Toes ↑  /  Heels ↓')}</text>
      ${footShape(102, true)}
      ${footShape(198, false)}
      ${m === 'inside' ? `<text x="198" y="108" font-size="11" font-weight="700" fill="#DF4A26" text-anchor="middle">${t('抜け', 'Unloaded')}</text>` : ''}
    `;
  }
}

function drawComPovSki(ctx, opts) {
  const {
    baseX, tipX, baseY, tipY,
    tipLift = 0, baseHalfW = 36, tipHalfW = 19,
    highlightColor = null, washOut = false, isLeft = true
  } = opts;
  const bLx = baseX - baseHalfW, bRx = baseX + baseHalfW;
  const tLx = tipX - tipHalfW, tRx = tipX + tipHalfW;
  const raisedTipY = tipY - tipLift;
  const apexX = (tLx + tRx) * 0.5 + (tipX - baseX) * 0.08;
  const apexY = raisedTipY - 22;

  // Cast shadow stays flat ON the snow surface (separates visibly when tips float!)
  ctx.save();
  ctx.fillStyle = tipLift > 6 ? 'rgba(30,41,59,0.22)' : 'rgba(30,41,59,0.14)';
  ctx.beginPath();
  ctx.moveTo(bLx + 3, baseY + 4);
  ctx.lineTo(tLx + 4 + tipLift * 0.25, tipY + 6);
  ctx.lineTo(tRx + 8 + tipLift * 0.35, tipY + 6);
  ctx.lineTo(bRx + 8, baseY + 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Contact highlight sheen (emerald planted, amber overload, or dashed warning if washing out)
  if (highlightColor) {
    ctx.save();
    ctx.strokeStyle = highlightColor;
    ctx.lineWidth = washOut ? 3.5 : 5;
    if (washOut) ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.moveTo(bLx - 4, baseY);
    ctx.lineTo(tLx - 3, raisedTipY + 3);
    ctx.moveTo(bRx + 4, baseY);
    ctx.lineTo(tRx + 3, raisedTipY + 3);
    ctx.stroke();
    ctx.restore();
  }

  // Ski topsheet body
  ctx.save();
  const grad = ctx.createLinearGradient(bLx, baseY, bRx, baseY);
  grad.addColorStop(0, washOut ? '#334155' : '#0F1C2E');
  grad.addColorStop(0.5, washOut ? '#475569' : '#1B365D');
  grad.addColorStop(1, washOut ? '#64748B' : '#2563A6');
  ctx.fillStyle = grad;
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(bLx, baseY);
  ctx.lineTo(tLx, raisedTipY);
  ctx.quadraticCurveTo(tLx + (apexX - tLx) * 0.28, apexY + 2, apexX, apexY);
  ctx.quadraticCurveTo(tRx + (apexX - tRx) * 0.28, apexY + 2, tRx, raisedTipY);
  ctx.lineTo(bRx, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // White center stripe
  ctx.strokeStyle = 'rgba(255,255,255,0.88)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(baseX, baseY);
  ctx.lineTo(tipX, raisedTipY + 4);
  ctx.stroke();

  // Vermilion tip cap
  ctx.strokeStyle = '#DF4A26';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(tLx + (apexX - tLx) * 0.3, apexY + 6);
  ctx.quadraticCurveTo(apexX, apexY + 1, tRx + (apexX - tRx) * 0.3, apexY + 6);
  ctx.stroke();

  // Subtle Left / Right ski badge near boot
  ctx.fillStyle = 'rgba(255,255,255,0.86)';
  ctx.font = '700 13px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(isLeft ? t('左', 'L') : t('右', 'R'), (baseX + tipX) * 0.5, (baseY + raisedTipY) * 0.5 + 34);
  ctx.restore();
}

function drawComPovHand(ctx, x, y, side, opts = {}) {
  const { tilt = 0, warning = false } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(side * 0.24 + tilt);

  // Forearm jacket sleeve extending down-outward to edge of view
  ctx.strokeStyle = '#1E3A5F';
  ctx.lineWidth = 30;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(side * 8, 22);
  ctx.lineTo(side * 66, 124);
  ctx.stroke();
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.moveTo(side * 8, 22);
  ctx.lineTo(side * 66, 124);
  ctx.stroke();

  // Pole shaft extending downward
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(side * 22, 92);
  ctx.stroke();

  // Pole grip top
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.roundRect(-8, -34, 16, 22, 5);
  ctx.fill();

  // Ski glove
  ctx.fillStyle = warning ? '#7F1D1D' : '#1E293B';
  ctx.strokeStyle = warning ? '#DF4A26' : '#0F172A';
  ctx.lineWidth = warning ? 2.4 : 1.8;
  ctx.beginPath();
  ctx.roundRect(-25, -16, 50, 38, 13);
  ctx.fill();
  ctx.stroke();

  // Glove accent stripe
  ctx.fillStyle = warning ? '#DF4A26' : '#158056';
  ctx.fillRect(-16, -6, 32, 6);
  ctx.restore();
}

function renderComPovCanvas(dt, m, ph) {
  const c = document.getElementById('comPovCanvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;

  const isIdeal = m === 'ideal';
  const isBack = m === 'backseat';
  const isInside = m === 'inside';

  const horizonY = isIdeal ? 172 : isBack ? 236 : 178;
  const camBob = isIdeal
    ? Math.sin(ph * 3.1) * 3.5
    : isBack
      ? Math.sin(ph * 18) * 2.4 + Math.sin(ph * 4.8) * 5.0
      : Math.sin(ph * 2.2) * 4.0;
  // Banking torso left into turn tilts perceived horizon clockwise (+rad)
  const camRoll = isInside
    ? (13.5 + Math.sin(ph * 2.2) * 2.4) * Math.PI / 180
    : isBack
      ? Math.sin(ph * 7.2) * 0.014
      : 0;
  const vpX = isInside ? 452 : 480;
  const flowDist = ph * (isIdeal ? 2.1 : isBack ? 4.0 : 2.6);

  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#E8F2FC';
  ctx.fillRect(0, 0, W, H);

  // 1. World Scene (rotated by camRoll so Inside Lean visibly tilts the whole world!)
  ctx.save();
  ctx.translate(W * 0.5, horizonY + camBob);
  ctx.rotate(camRoll);
  ctx.translate(-W * 0.5, -(horizonY + camBob));

  // Overdraw sky & snow generously so rotated corners never expose gaps
  const pad = 260;
  const hy = horizonY + camBob;
  const skyGrad = ctx.createLinearGradient(0, -pad, 0, hy + 12);
  skyGrad.addColorStop(0, '#C5DFFA');
  skyGrad.addColorStop(0.68, '#EAF3FC');
  skyGrad.addColorStop(1, '#FFFFFF');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(-pad, -pad, W + pad * 2, hy + pad + 14);

  // Distant alpine ridge
  ctx.beginPath();
  ctx.moveTo(-pad, hy + 2);
  const ridge = [
    [-220, 26], [-80, 62], [45, 24], [160, 74], [285, 32],
    [410, 78], [525, 28], [655, 72], [790, 34], [935, 64], [1160, 28]
  ];
  ridge.forEach(([px, phH]) => ctx.lineTo(px, hy - phH));
  ctx.lineTo(W + pad, hy + 2);
  ctx.closePath();
  const mtnGrad = ctx.createLinearGradient(0, hy - 84, 0, hy + 4);
  mtnGrad.addColorStop(0, '#D4E3F3');
  mtnGrad.addColorStop(1, '#EFF6FC');
  ctx.fillStyle = mtnGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(100,116,139,0.42)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Snow piste surface
  const snowGrad = ctx.createLinearGradient(0, hy, 0, H + pad);
  snowGrad.addColorStop(0, '#F5F9FF');
  snowGrad.addColorStop(0.35, '#ECF3FB');
  snowGrad.addColorStop(1, '#DCE7F4');
  ctx.fillStyle = snowGrad;
  ctx.fillRect(-pad, hy, W + pad * 2, H - hy + pad);

  // Crisp horizon line (highlighted amber when tilted in Inside Lean)
  ctx.strokeStyle = isInside ? 'rgba(201,122,16,0.78)' : 'rgba(71,85,105,0.45)';
  ctx.lineWidth = isInside ? 2.6 : 1.6;
  ctx.beginPath(); ctx.moveTo(-pad, hy); ctx.lineTo(W + pad, hy); ctx.stroke();

  // 3D perspective piste projection
  const slopeH = H - hy + 70;
  const proj = (xW, z) => {
    const s = 1 / z;
    return { x: vpX + xW * 410 * s, y: hy + slopeH * (0.68 * s), s };
  };

  // Corduroy lines
  for (let rx = -2.4; rx <= 2.41; rx += 0.32) {
    const pF = proj(rx, 18);
    const pN = proj(rx, 0.52);
    const isEdge = Math.abs(Math.abs(rx) - 1.44) < 0.17;
    ctx.strokeStyle = isEdge ? 'rgba(100,116,139,0.28)' : 'rgba(148,163,184,0.18)';
    ctx.lineWidth = isEdge ? 1.8 : 1.1;
    ctx.beginPath(); ctx.moveTo(pF.x, pF.y); ctx.lineTo(pN.x, pN.y); ctx.stroke();
  }

  // Scrolling trail poles & pines
  const zStep = 1.55;
  const frac = ((flowDist % zStep) + zStep) % zStep;
  for (let i = 11; i >= 0; i--) {
    const z = 0.58 + i * zStep + (zStep - frac);
    if (z < 0.58 || z > 19.5) continue;
    const pL = proj(-1.46, z), pR = proj(1.46, z);
    const alpha = Math.min(1, Math.max(0.08, (18.5 - z) / 10));
    ctx.strokeStyle = `rgba(148,163,184,${0.17 * alpha})`;
    ctx.lineWidth = Math.max(0.8, 2.0 * pL.s);
    ctx.beginPath(); ctx.moveTo(pL.x, pL.y); ctx.lineTo(pR.x, pR.y); ctx.stroke();

    [-1, 1].forEach(side => {
      const pPole = proj(side * 1.48, z);
      const poleH = 66 * pPole.s;
      const poleW = Math.max(1.5, 4.4 * pPole.s);
      ctx.strokeStyle = `rgba(30,41,59,${0.72 * alpha})`;
      ctx.lineWidth = poleW;
      ctx.beginPath(); ctx.moveTo(pPole.x, pPole.y); ctx.lineTo(pPole.x, pPole.y - poleH); ctx.stroke();
      ctx.strokeStyle = `rgba(223,74,38,${0.9 * alpha})`;
      ctx.lineWidth = poleW * 1.15;
      ctx.beginPath(); ctx.moveTo(pPole.x, pPole.y - poleH * 0.68); ctx.lineTo(pPole.x, pPole.y - poleH); ctx.stroke();

      const pTree = proj(side * (2.12 + ((i + (side > 0 ? 2 : 0)) % 3) * 0.24), z);
      const th = 148 * pTree.s, tw = 48 * pTree.s;
      if (th > 7 && pTree.x > -240 && pTree.x < W + 240) {
        ctx.fillStyle = `rgba(100,116,139,${0.25 * alpha})`;
        ctx.beginPath();
        ctx.moveTo(pTree.x, pTree.y - th);
        ctx.lineTo(pTree.x - tw * 0.5, pTree.y - th * 0.2);
        ctx.lineTo(pTree.x + tw * 0.5, pTree.y - th * 0.2);
        ctx.closePath(); ctx.fill();
      }
    });
  }
  ctx.restore(); // end world roll

  // 2. Unrotated True-Level Horizon Guide (makes Inside Lean tilt unmistakable!)
  if (isInside) {
    const refY = horizonY + camBob;
    ctx.save();
    ctx.strokeStyle = 'rgba(21,128,86,0.72)';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.moveTo(74, refY); ctx.lineTo(648, refY); ctx.stroke();
    ctx.setLineDash([]);
    // Angle arc showing ~14° tilt between true horizontal and tilted horizon
    ctx.strokeStyle = '#C97A10';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(W * 0.5, refY, 128, 0, camRoll);
    ctx.stroke();
    ctx.restore();
    drawPillCanvas(ctx, 134, refY - 22, t('本来の水平ライン', 'True level'), '#158056', 'center', 13.5, 'rgba(255,255,255,0.92)');
    drawPillCanvas(ctx, 360, 122, t('⚠ 地平線が傾いたら内倒のサイン！', '⚠ Tilted horizon = Inside lean!'), '#C97A10', 'center', 15.5);
  } else if (isBack) {
    // Runaway speed streaks in upper corners when thrown backseat
    ctx.save();
    ctx.strokeStyle = 'rgba(223,74,38,0.28)';
    ctx.lineWidth = 2;
    for (let s = 0; s < 10; s++) {
      const side = s < 5 ? -1 : 1;
      const idx = s % 5;
      const ang = (side < 0 ? Math.PI : 0) + side * (-0.5 + idx * 0.24);
      const prog = ((ph * 2.4 + idx * 0.21) % 1);
      const r1 = 210 + prog * 170;
      const r2 = r1 + 65;
      ctx.beginPath();
      ctx.moveTo(W * 0.5 + Math.cos(ang) * r1, horizonY + 45 + Math.sin(ang) * r1 * 0.5);
      ctx.lineTo(W * 0.5 + Math.cos(ang) * r2, horizonY + 45 + Math.sin(ang) * r2 * 0.5);
      ctx.stroke();
    }
    ctx.restore();
    drawPillCanvas(ctx, 360, 132, t('⚠ 視線が上がり、暴走して見える', '⚠ Gaze pitches up — feels runaway!'), '#DF4A26', 'center', 15.5);
  }

  // 3. Foreground Skis (Ideal planted vs Backseat floating tips vs Inside outside-ski wash-out)
  const baseY = H + 8;
  if (isIdeal) {
    drawComPovSki(ctx, {
      baseX: 374, tipX: 416, baseY, tipY: 326 + camBob * 0.6,
      highlightColor: 'rgba(21,128,86,0.42)', isLeft: true
    });
    drawComPovSki(ctx, {
      baseX: 586, tipX: 544, baseY, tipY: 326 + camBob * 0.6,
      highlightColor: 'rgba(21,128,86,0.42)', isLeft: false
    });
    drawPillCanvas(ctx, 480, 276, t('✓ 板先が雪面に密着・操作OK', '✓ Tips planted & responsive'), '#158056', 'center', 15.5);
  } else if (isBack) {
    const liftL = 10 + Math.sin(ph * 4.8) * 7;
    const liftR = 10 + Math.sin(ph * 4.8 + 0.5) * 7;
    const wobL = Math.sin(ph * 7.2) * 8;
    const wobR = Math.sin(ph * 6.8 + 1.1) * 8;
    drawComPovSki(ctx, {
      baseX: 372, tipX: 410 + wobL, baseY, tipY: 344,
      tipLift: liftL, highlightColor: 'rgba(223,74,38,0.48)', isLeft: true
    });
    drawComPovSki(ctx, {
      baseX: 588, tipX: 550 + wobR, baseY, tipY: 344,
      tipLift: liftR, highlightColor: 'rgba(223,74,38,0.48)', isLeft: false
    });
    drawArrowCanvas(ctx, 410 + wobL, 338, 410 + wobL, 294 - liftL * 0.4, '#DF4A26', 4.2);
    drawArrowCanvas(ctx, 550 + wobR, 338, 550 + wobR, 294 - liftR * 0.4, '#DF4A26', 4.2);
    drawPillCanvas(ctx, 480, 256, t('⚠ トップの接地圧が抜け暴れる！', '⚠ Unloaded tips wander & chatter!'), '#DF4A26', 'center', 15.5);
  } else {
    const skidOut = 28 + Math.sin(ph * 2.2) * 24;
    // Left (inside) ski overloaded
    drawComPovSki(ctx, {
      baseX: 368, tipX: 404, baseY, tipY: 328 + camBob * 0.5,
      highlightColor: 'rgba(201,122,16,0.65)', isLeft: true
    });
    // Right (outside) ski washes out sideways!
    drawComPovSki(ctx, {
      baseX: 584 + skidOut * 0.45, tipX: 558 + skidOut * 1.15, baseY, tipY: 334 + camBob * 0.5,
      highlightColor: 'rgba(223,74,38,0.75)', washOut: true, isLeft: false
    });
    // Wash-out snow spray off slipping outside ski
    stepParticles(comPovParticles, dt, () => {
      if (comPovParticles.length < 55 && Math.random() < 0.85) {
        const u = 0.15 + Math.random() * 0.65;
        comPovParticles.push({
          x: (558 + skidOut * 1.15) + (584 + skidOut * 0.45 - (558 + skidOut * 1.15)) * u + 16,
          y: 334 + (baseY - 334) * u,
          vx: 70 + Math.random() * 145,
          vy: -55 - Math.random() * 95,
          g: 210, r: 2.6 + Math.random() * 4.6, life: 1, decay: 1.35,
          color: '#E2ECF7', stroke: 'rgba(51,65,85,0.48)'
        });
      }
    }, ctx);
    drawArrowCanvas(ctx, 566 + skidOut * 0.85, 372, 654 + skidOut * 0.85, 356, '#DF4A26', 4.8);
    drawPillCanvas(ctx, 586, 276, t('⚠ 外板がズルッと抜ける！', '⚠ Outside ski washes out!'), '#DF4A26', 'center', 15.5);
  }

  // 4. Forward Hand-Frame Target Zones ("お盆を持つ位置") & Actual Gloved Hands
  const targetL = { x: 174, y: 428 };
  const targetR = { x: 786, y: 428 };
  const drawHandTarget = (pt, ok, labelMissing = false) => {
    ctx.save();
    ctx.fillStyle = ok ? 'rgba(21,128,86,0.10)' : 'rgba(223,74,38,0.10)';
    ctx.strokeStyle = ok ? '#158056' : '#DF4A26';
    ctx.lineWidth = 2.6;
    ctx.setLineDash([7, 5]);
    ctx.beginPath(); ctx.arc(pt.x, pt.y, 44, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.setLineDash([]);
    if (labelMissing) {
      ctx.fillStyle = '#DF4A26';
      ctx.font = '800 28px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✕', pt.x, pt.y + 1);
    }
    ctx.restore();
  };

  if (isIdeal) {
    drawHandTarget(targetL, true, false);
    drawHandTarget(targetR, true, false);
    drawComPovHand(ctx, targetL.x, targetL.y + camBob, -1, { warning: false });
    drawComPovHand(ctx, targetR.x, targetR.y + camBob, 1, { warning: false });
    drawPillCanvas(ctx, 182, 356, t('✓ 両手が視界内（お盆位置）', '✓ Both hands in view frame'), '#158056', 'center', 15);
  } else if (isBack) {
    drawHandTarget(targetL, false, true);
    drawHandTarget(targetR, false, true);
    // Hands drop down toward bottom edge out of view
    drawComPovHand(ctx, 148, 526 + camBob * 0.5, -1, { tilt: -0.18, warning: true });
    drawComPovHand(ctx, 812, 526 + camBob * 0.5, 1, { tilt: 0.18, warning: true });
    drawArrowCanvas(ctx, targetL.x, targetL.y + 24, 158, 496, '#DF4A26', 4);
    drawArrowCanvas(ctx, targetR.x, targetR.y + 24, 802, 496, '#DF4A26', 4);
    drawPillCanvas(ctx, 198, 356, t('⚠ 両手が視界から消えた！', '⚠ Hands dropped out of view!'), '#DF4A26', 'center', 15);
  } else {
    // Inside lean: left (inside) hand drops low, right (outside) hand rises high
    drawHandTarget(targetL, false, true);
    drawHandTarget(targetR, true, false);
    drawComPovHand(ctx, 140, 504 + camBob * 0.8, -1, { tilt: -0.25, warning: true });
    drawComPovHand(ctx, 804, 372 - camBob * 0.6, 1, { tilt: 0.14, warning: false });
    drawArrowCanvas(ctx, targetL.x, targetL.y + 20, 150, 480, '#DF4A26', 4);
    drawPillCanvas(ctx, 186, 356, t('⚠ 内手（左手）が下がる', '⚠ Inside hand drops low'), '#DF4A26', 'center', 15);
  }

  // 5. Top-Left View Badge
  drawPillCanvas(ctx, 20, 32, t('スキーヤー目線（滑走中）', 'Skier POV (On Snow)'), '#2563A6', 'left', 15.5, 'rgba(255,255,255,0.94)');

  // 6. Top-Right 3-Signal On-Slope Self-Check HUD
  const ix = 682, iy = 18, iw = 258, ih = 126;
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.strokeStyle = isIdeal ? '#158056' : isBack ? '#DF4A26' : '#C97A10';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(ix, iy, iw, ih, 12); ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#142436';
  ctx.font = '700 14.5px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(t('滑走中セルフチェック', 'On-Slope Self-Check'), ix + 14, iy + 26);

  ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(ix + 12, iy + 36); ctx.lineTo(ix + iw - 12, iy + 36); ctx.stroke();

  const rows = isIdeal ? [
    [t('視界', 'Horizon'), t('✓ 水平・安定', '✓ Level & calm'), '#158056'],
    [t('両手', 'Hands'),   t('✓ 視界内 OK', '✓ In view OK'), '#158056'],
    [t('板先', 'Tips'),    t('✓ 密着・安定', '✓ Planted'), '#158056']
  ] : isBack ? [
    [t('視界', 'Horizon'), t('⚠ 上向き・速い', '⚠ Pitched up'), '#DF4A26'],
    [t('両手', 'Hands'),   t('✕ 視界から落下', '✕ Out of view'), '#DF4A26'],
    [t('板先', 'Tips'),    t('✕ 荷重抜け・暴れ', '✕ Unloaded'), '#DF4A26']
  ] : [
    [t('視界', 'Horizon'), t('⚠ 約14° 傾く', '⚠ ~14° tilted'), '#C97A10'],
    [t('両手', 'Hands'),   t('⚠ 内手が低い', '⚠ Inside low'), '#DF4A26'],
    [t('板先', 'Tips'),    t('✕ 外板が抜ける', '✕ Outer slips'), '#DF4A26']
  ];

  rows.forEach(([label, val, col], idx) => {
    const ry = iy + 58 + idx * 26;
    ctx.fillStyle = '#475569';
    ctx.font = '700 13.5px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(label, ix + 14, ry);
    ctx.fillStyle = col;
    ctx.font = '700 14px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(val, ix + iw - 14, ry);
  });
  ctx.restore();
}

/* ================= 01: WHY SKIS GLIDE (SYNCED SIDE VIEW + SKIER POV) ================= */
const glideParticles = [];
const glidePovParticles = [];
let glideScroll = 0;
let glidePovDist = 0;

function formatGlideEdge(signedEdgeDeg, compact = false) {
  const abs = Math.abs(signedEdgeDeg);
  if (abs === 0) return compact ? '0°' : t('0° (フラット)', '0° (Flat)');
  if (signedEdgeDeg < 0) return t(`左 ${abs}°`, `L ${abs}°`);
  return t(`右 ${abs}°`, `R ${abs}°`);
}

function getGlidePhysics() {
  const slopeDeg = Number(document.getElementById('slopeRange').value);
  const signedEdgeDeg = Number(document.getElementById('edgeRange').value);
  const edgeDeg = Math.abs(signedEdgeDeg);
  const edgeSign = signedEdgeDeg < 0 ? -1 : signedEdgeDeg > 0 ? 1 : 0;
  const rad = slopeDeg * Math.PI / 180;
  const edgeRad = edgeDeg * Math.PI / 180;
  const signedEdgeRad = signedEdgeDeg * Math.PI / 180;
  const g = 9.81;
  const fSin = g * Math.sin(rad);
  const fCos = g * Math.cos(rad);
  const mu = 0.04 + 0.68 * Math.pow(Math.sin(edgeRad), 1.7);
  const fRes = mu * fCos;
  const net = fSin - fRes;
  const speedPx = Math.max(22, Math.min(290, 128 + net * 42));
  const filmStrength = Math.max(0.15, 1 - edgeDeg / 45);
  return { slopeDeg, edgeDeg, signedEdgeDeg, edgeSign, rad, edgeRad, signedEdgeRad, fSin, fCos, fRes, net, speedPx, filmStrength };
}

function toggleGlidePlay() {
  state.glidePlaying = !state.glidePlaying;
  updatePlayButtons();
}

function setGlideView(view) {
  state.glideView = view;
  if (typeof rememberPreferredView === 'function') rememberPreferredView(view);
  const grid = document.getElementById('glideViewsGrid');
  const sideBox = document.getElementById('glideSideBox');
  const povBox = document.getElementById('glidePovBox');
  if (grid && sideBox && povBox) {
    sideBox.style.display = view === 'pov' ? 'none' : '';
    povBox.style.display = view === 'side' ? 'none' : '';
    grid.classList.toggle('single-view', view !== 'both');
  }
  const bBoth = document.getElementById('glideViewBothBtn');
  const bSide = document.getElementById('glideViewSideBtn');
  const bPov = document.getElementById('glideViewPovBtn');
  if (bBoth) bBoth.className = 'pill-btn' + (view === 'both' ? ' active-primary' : '');
  if (bSide) bSide.className = 'pill-btn' + (view === 'side' ? ' active-primary' : '');
  if (bPov) bPov.className = 'pill-btn' + (view === 'pov' ? ' active-primary' : '');
  renderGlideCanvas(0);
}

function applyGlidePreset(slopeDeg, edgeDeg) {
  const sEl = document.getElementById('slopeRange');
  const eEl = document.getElementById('edgeRange');
  if (sEl) sEl.value = String(slopeDeg);
  if (eEl) eEl.value = String(edgeDeg);
  updateGlide();
}

function updateGlide() {
  const phys = getGlidePhysics();
  const { slopeDeg, signedEdgeDeg, fSin, fCos, fRes, net } = phys;
  document.getElementById('slopeVal').textContent = `${slopeDeg}°`;
  document.getElementById('edgeVal').textContent = formatGlideEdge(signedEdgeDeg, false);

  document.getElementById('mSin').textContent = `${fSin.toFixed(2)} m/s²`;
  document.getElementById('mCos').textContent = `${fCos.toFixed(2)} m/s²`;
  document.getElementById('driveBarLabel').textContent = `${fSin.toFixed(2)} m/s²`;
  document.getElementById('resistBarLabel').textContent = `${fRes.toFixed(2)} m/s²`;
  document.getElementById('driveBar').style.width = `${Math.min(100, (fSin / 6.0) * 100)}%`;
  document.getElementById('resistBar').style.width = `${Math.min(100, (fRes / 6.0) * 100)}%`;

  const tag = document.getElementById('glideStateTag');
  const note = document.getElementById('glideNote');
  if (net > 0.35) {
    tag.className = 'tag tag-danger';
    tag.textContent = t('加速中', 'ACCELERATING');
    note.className = 'info-box danger';
    note.innerHTML = `<p>${t('フラット直滑降に近く極薄の水膜が効いています。目線でも斜面がスッと流れて加速します。減速は筋力ではなく、板を少し斜め〜横へずらしながらエッジ角（α）を立てて雪を削る抵抗を増やしましょう（直滑降のままでは空気が主な抵抗になります）。', 'Near-flat straight gliding rides on a microscopic melt-water film—feel the slope accelerate. To brake, angle skis diagonally/across the path while tipping on edge (α) to add snow shear resistance (straight-line drag is mainly aerodynamic).')}</p>`;
  } else if (net < -0.35) {
    tag.className = 'tag tag-ideal';
    tag.textContent = t('減速 / ブレーキ', 'BRAKING');
    note.className = 'info-box ideal';
    note.innerHTML = `<p>${t('板をずらしながらエッジを立てると、雪を削るせん断抵抗が推進加速度を上回り、目線の流れも緩やかになって自然に減速・停止できます。', 'Skidding across the travel line with edge angle α creates snow shear resistance exceeding gravity acceleration—slowing you smoothly to a stop.')}</p>`;
  } else {
    tag.className = 'tag tag-primary';
    tag.textContent = t('ほぼ等速', 'STEADY SPEED');
    note.className = 'info-box primary';
    note.innerHTML = `<p>${t('斜面方向の加速度（g sin θ）とずらし＋エッジの抵抗（μ g cos θ）がつり合い、目線のスピード感も安定したコントロール速度を保てます。', 'Downhill gravity acceleration (g sin θ) balances skid-and-edge shear deceleration (μ g cos θ) for steady, controlled cruising speed.')}</p>`;
  }
  renderGlideCanvas(0);
}

function renderGlideCanvas(dt) {
  const phys = getGlidePhysics();
  const stepDt = state.glidePlaying ? dt : 0;
  if (stepDt > 0) {
    glideScroll += stepDt * phys.speedPx;
    glidePovDist += stepDt * (phys.speedPx / 50);
  }
  if (state.glideView !== 'pov') {
    renderGlideSideCanvas(stepDt, phys);
  }
  if (state.glideView !== 'side') {
    renderGlidePovCanvas(stepDt, phys);
  }
}

function renderGlideSideCanvas(dt, phys) {
  const c = document.getElementById('glideCanvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;
  const { slopeDeg, edgeDeg, rad, fRes, filmStrength } = phys;

  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);

  // Distant alpine ridge ink sketch
  ctx.save();
  ctx.strokeStyle = 'rgba(148,163,184,0.3)';
  ctx.lineWidth = 1.6;
  const rOff = -((glideScroll * 0.08) % W);
  for (let rep = 0; rep < 2; rep++) {
    const bx = rOff + rep * W;
    ctx.beginPath();
    ctx.moveTo(bx, 150); ctx.lineTo(bx + 160, 88); ctx.lineTo(bx + 310, 134);
    ctx.lineTo(bx + 480, 62); ctx.lineTo(bx + 650, 122); ctx.lineTo(bx + 920, 165);
    ctx.stroke();
  }
  ctx.restore();

  const cx = 360, cy = 326;
  const dx = Math.cos(rad), dy = Math.sin(rad);
  const nx = -dy, ny = dx;

  const sx1 = 0, sy1 = cy - cx * Math.tan(rad);
  const sx2 = W, sy2 = cy + (W - cx) * Math.tan(rad);
  ctx.save();
  const snowGrad = ctx.createLinearGradient(0, Math.min(sy1, sy2), 0, H);
  snowGrad.addColorStop(0, '#F3F7FC');
  snowGrad.addColorStop(1, '#DCE5F0');
  ctx.fillStyle = snowGrad;
  ctx.beginPath();
  ctx.moveTo(sx1, sy1); ctx.lineTo(sx2, sy2); ctx.lineTo(W, H); ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();
  ctx.clip();
  ctx.strokeStyle = 'rgba(51,65,85,0.14)';
  ctx.lineWidth = 1.2;
  const spacing = 28, off = glideScroll % spacing;
  for (let i = -H; i < W + H; i += spacing) {
    ctx.beginPath();
    ctx.moveTo(i - off, sy1 - 60);
    ctx.lineTo(i - off + 130, H + 40);
    ctx.stroke();
  }
  ctx.restore();

  ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(sx1, sy1); ctx.lineTo(sx2, sy2); ctx.stroke();

  // Melt-water film shimmer + ACTUAL HYPER-REALISTIC SKIER SPRITE tilted to slope!
  const bounce = Math.sin(glideScroll * 0.065) * (edgeDeg > 20 ? 2.6 : 1.1);
  ctx.save();
  ctx.translate(cx, cy + bounce);
  ctx.rotate(rad);
  ctx.fillStyle = `rgba(56,189,248,${0.82 * filmStrength})`;
  ctx.fillRect(-135, -3, 270, 6);

  const sp = SPRITES.comIdeal;
  if (spriteReady(sp)) {
    // Draw com-ideal-sprite centered with ski bottom touching (0, 0); slight lean back when braking hard
    const edgeLean = -Math.min(0.05, (edgeDeg / 55) * 0.04);
    ctx.rotate(edgeLean);
    const dw = 540, dh = 304; // scaled cleanly
    ctx.drawImage(sp, -dw * 0.49, -dh * 0.885, dw, dh);
  }
  ctx.restore();

  // Snow-spray & melt-water particles
  if (dt > 0) {
    const spawnCount = edgeDeg > 10 ? Math.min(7, Math.ceil(edgeDeg / 8)) : 2;
    for (let i = 0; i < spawnCount; i++) {
      if (glideParticles.length > 95) break;
      const isSpray = edgeDeg > 12;
      glideParticles.push({
        x: cx - dx * (20 + Math.random() * 100),
        y: cy - dy * (20 + Math.random() * 100),
        vx: -dx * (65 + Math.random() * 155) + (isSpray ? nx * -(55 + Math.random() * 95) : 0),
        vy: -dy * (65 + Math.random() * 155) - (isSpray ? 45 + Math.random() * 90 : 6 + Math.random() * 12),
        r: isSpray ? 2.2 + Math.random() * 4.2 : 1.6 + Math.random() * 2.2,
        life: 1, spray: isSpray
      });
    }
  }
  for (let i = glideParticles.length - 1; i >= 0; i--) {
    const pt = glideParticles[i];
    if (dt > 0) {
      pt.x += pt.vx * dt; pt.y += pt.vy * dt;
      if (pt.spray) pt.vy += 170 * dt;
      pt.life -= dt * (pt.spray ? 1.45 : 2.1);
      if (pt.life <= 0) { glideParticles.splice(i, 1); continue; }
    }
    ctx.fillStyle = pt.spray ? `rgba(203,213,225,${pt.life * 0.85})` : `rgba(56,189,248,${pt.life * 0.78})`;
    ctx.strokeStyle = pt.spray ? `rgba(71,85,105,${pt.life * 0.45})` : 'transparent';
    ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
    if (pt.spray) ctx.stroke();
  }

  // Physics Force Vectors from skier center of gravity (unified scale = gLen / g)
  const gLen = 156;
  const sinLen = gLen * Math.sin(rad);
  const cosLen = gLen * Math.cos(rad);
  const resLen = Math.min(180, (fRes / 9.81) * gLen);
  // nx = -sin(rad), ny = cos(rad) -> outward normal is (-nx, -ny), so hip above skis is (cx - nx*94, cy - ny*94)
  const ox = cx - nx * 94, oy = cy - ny * 94;

  // Parallelogram decomposition helper lines: mg = mg sin θ + mg cos θ
  const sinTipX = ox + dx * sinLen, sinTipY = oy + dy * sinLen;
  const cosTipX = ox + nx * cosLen, cosTipY = oy + ny * cosLen;
  const gTipX = ox, gTipY = oy + gLen;
  ctx.save();
  ctx.strokeStyle = 'rgba(71,85,105,0.42)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(sinTipX, sinTipY);
  ctx.lineTo(gTipX, gTipY);
  ctx.lineTo(cosTipX, cosTipY);
  ctx.stroke();
  ctx.restore();

  // Gravity & its components at center of gravity
  drawArrowCanvas(ctx, ox, oy, gTipX, gTipY, '#142436', 4.5);
  drawArrowCanvas(ctx, ox, oy, cosTipX, cosTipY, '#2563A6', 4);
  drawArrowCanvas(ctx, ox, oy, sinTipX, sinTipY, '#DF4A26', 5);
  // Normal force N from snow surface acting upward along (-nx, -ny)
  const nTipX = cx - nx * cosLen, nTipY = cy - ny * cosLen;
  drawArrowCanvas(ctx, cx, cy, nTipX, nTipY, '#0284C7', 3.6, true);
  // Snow shear resistance acting uphill along slope at ski-snow contact
  drawArrowCanvas(ctx, cx, cy, cx - dx * resLen, cy - dy * resLen, '#158056', 5);

  const drawHaloText = (txt, x, y, color, align = 'left') => {
    ctx.save();
    ctx.font = '700 17.5px "JetBrains Mono", "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
    ctx.textAlign = align;
    ctx.lineJoin = 'round';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(255,255,255,0.94)';
    ctx.strokeText(txt, x, y);
    ctx.fillStyle = color;
    ctx.fillText(txt, x, y);
    ctx.restore();
  };
  drawHaloText('mg', gTipX + 10, gTipY + 6, '#142436');
  drawHaloText('mg cos θ', cosTipX - 10, cosTipY + 18, '#2563A6', 'right');
  drawHaloText('mg sin θ', sinTipX + 10, sinTipY + 6, '#DF4A26');
  drawHaloText(t('N (垂直抗力)', 'N (Normal)'), nTipX + 10, Math.max(42, nTipY + 6), '#0284C7');
  drawHaloText(t('雪面抵抗', 'Shear Resist'), cx - dx * resLen - 10, cy - dy * resLen - 10, '#158056', 'right');

  ctx.fillStyle = '#334155';
  ctx.font = '700 21px "JetBrains Mono", monospace';
  ctx.fillText(`θ = ${slopeDeg}°`, 30, H - 26);

  // Top-left view badge matching Skier POV
  drawPillCanvas(ctx, 20, 32, t('横から（側面）', 'Side View'), '#142436', 'left', 15.5, 'rgba(255,255,255,0.94)');

  // Magnified Microscopic Snow-Contact Inset (top-right)
  const ix = 632, iy = 24, iw = 264, ih = 194;
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.strokeStyle = '#64748B'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(ix, iy, iw, ih, 12); ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#142436';
  ctx.font = '700 15px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(t(`ミクロ断面 (ずらし+角 α=${formatGlideEdge(phys.signedEdgeDeg, true)})`, `Micro View (Skid+Edge α=${formatGlideEdge(phys.signedEdgeDeg, true)})`), ix + iw / 2, iy + 27);

  const bedY = iy + 126;
  ctx.fillStyle = '#E2ECF7';
  ctx.fillRect(ix + 18, bedY, iw - 36, 44);
  ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(ix + 18, bedY); ctx.lineTo(ix + iw - 18, bedY); ctx.stroke();

  const filmH = Math.max(1.5, 11 - edgeDeg * 0.22);
  ctx.fillStyle = `rgba(14,165,233,${edgeDeg > 25 ? 0.3 : 0.85})`;
  ctx.fillRect(ix + 18, bedY - filmH, iw - 36, filmH);

  // Mirror ski cross-section: '/' left edge bites (<=0) vs '\' right edge bites (>0)
  const biteRight = phys.signedEdgeDeg > 0;
  const bite = Math.min(20, (edgeDeg / 55) * 20);
  const skiCrossRad = (biteRight ? 1 : -1) * edgeDeg * 0.55 * Math.PI / 180;
  ctx.save();
  ctx.translate(ix + iw / 2 + (biteRight ? 42 : -42), bedY - 2 + bite * 0.34);
  ctx.rotate(skiCrossRad);
  const x0 = biteRight ? -96 : 0;
  ctx.fillStyle = '#142436'; ctx.fillRect(x0, -14, 96, 14);
  ctx.fillStyle = '#94A3B8'; ctx.fillRect(x0, -3, 96, 4);
  ctx.fillStyle = edgeDeg > 15 ? '#158056' : '#38BDF8';
  ctx.beginPath(); ctx.arc(biteRight ? -3 : 3, -1, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  if (edgeDeg > 15) {
    const skidLen = 28 + (edgeDeg / 55) * 28;
    const arrStart = biteRight ? (ix + iw / 2 + 46) : (ix + iw / 2 - 46);
    const arrEnd = biteRight ? (arrStart - skidLen) : (arrStart + skidLen);
    drawArrowCanvas(ctx, arrStart, bedY - 54, arrEnd, bedY - 54, '#DF4A26', 3.0);
    // Small snow mound pushed ahead of the sliding base
    const dir = biteRight ? -1 : 1;
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(ix + iw / 2 + dir * 12, bedY);
    ctx.quadraticCurveTo(ix + iw / 2 + dir * 34, bedY - 12 - bite * 0.4, ix + iw / 2 + dir * 56, bedY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = edgeDeg > 20 ? '#158056' : '#0369A1';
  ctx.font = '700 14.5px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
  ctx.fillText(edgeDeg > 20 ? t('ずらし＋角で雪を削る抵抗 ↑', 'Skid + Edge Shear ↑') : t('極薄水膜（低摩擦・直滑降）', 'Melt-Water Film (Straight)'), ix + iw / 2, iy + 156);
  ctx.restore();
}

function drawPovSki(ctx, opts) {
  const {
    baseX, tipX, baseY, tipY,
    baseHalfW, tipHalfW,
    edgeDeg, signedEdgeDeg = 0, edgeRad, filmStrength, vibY, scrollPhase
  } = opts;
  const edgeFrac = edgeDeg / 55;
  const sinE = Math.sin(edgeRad);
  const cosE = Math.cos(edgeRad * 0.85);
  const biteRight = signedEdgeDeg > 0;
  const dir = biteRight ? 1 : -1; // +1 = right edge bites, -1 = left edge bites
  const liftBase = baseHalfW * 1.42 * sinE;
  const liftTip = tipHalfW * 1.38 * sinE;
  const wallBase = Math.max(0, 14 * sinE);
  const wallTip = Math.max(0, 6.5 * sinE);

  const bW = baseHalfW * 2 * Math.max(0.42, cosE);
  const tW = tipHalfW * 2 * Math.max(0.42, cosE);
  const bLx = biteRight ? (baseX + baseHalfW - bW) : (baseX - baseHalfW);
  const bRx = biteRight ? (baseX + baseHalfW) : (bLx + bW);
  const bLy = baseY + vibY + (biteRight ? -liftBase : edgeFrac * 4);
  const bRy = baseY + vibY + (biteRight ? edgeFrac * 4 : -liftBase);

  const tLx = biteRight ? (tipX + tipHalfW - tW) : (tipX - tipHalfW);
  const tRx = biteRight ? (tipX + tipHalfW) : (tLx + tW);
  const tLy = tipY + vibY + (biteRight ? -liftTip : edgeFrac * 3);
  const tRy = tipY + vibY + (biteRight ? edgeFrac * 3 : -liftTip);

  const bEdgeX = biteRight ? bRx : bLx, bEdgeY = biteRight ? bRy : bLy;
  const tEdgeX = biteRight ? tRx : tLx, tEdgeY = biteRight ? tRy : tLy;
  const bLiftX = biteRight ? bLx : bRx, bLiftY = biteRight ? bLy : bRy;
  const tLiftX = biteRight ? tLx : tRx, tLiftY = biteRight ? tLy : tRy;

  // Upturned shovel apex
  const apexX = (tLx + tRx) * 0.5 + (tipX - baseX) * 0.08;
  const apexY = (tLy + tRy) * 0.5 - 22 + edgeFrac * 4;

  // 1. Melt-water film sheen ribbon (bright cyan when flat)
  if (filmStrength > 0.18) {
    ctx.save();
    const filmGrad = ctx.createLinearGradient(tLx, tipY, bLx, baseY);
    filmGrad.addColorStop(0, `rgba(56,189,248,${0.22 * filmStrength})`);
    filmGrad.addColorStop(0.5, `rgba(14,165,233,${0.62 * filmStrength})`);
    filmGrad.addColorStop(1, `rgba(56,189,248,${0.78 * filmStrength})`);
    ctx.fillStyle = filmGrad;
    ctx.beginPath();
    ctx.moveTo(bLx - 18, bLy + 6);
    ctx.lineTo(tLx - 9, tLy + 4);
    ctx.lineTo(tRx + 9, tLy + 4);
    ctx.lineTo(bRx + 18, bLy + 6);
    ctx.closePath();
    ctx.fill();

    // Shimmering water highlights gliding backward along the edges
    ctx.strokeStyle = `rgba(224,242,254,${0.85 * filmStrength})`;
    ctx.lineWidth = 2.2;
    for (let k = 0; k < 3; k++) {
      const u = ((scrollPhase * 0.015 + k / 3) % 1);
      const s1 = u * 0.82;
      const s2 = Math.min(0.98, s1 + 0.16);
      const lx1 = tEdgeX + (bEdgeX - tEdgeX) * s1 + dir * 4;
      const ly1 = tEdgeY + (bEdgeY - tEdgeY) * s1 + 2;
      const lx2 = tEdgeX + (bEdgeX - tEdgeX) * s2 + dir * 6;
      const ly2 = tEdgeY + (bEdgeY - tEdgeY) * s2 + 2;
      ctx.beginPath(); ctx.moveTo(lx1, ly1); ctx.lineTo(lx2, ly2); ctx.stroke();
    }
    ctx.restore();
  }

  // 2. Carved snow trough + sheared snow berm when edging (|α| > 8°)
  if (edgeDeg > 8) {
    const biteAlpha = Math.min(1, (edgeDeg - 8) / 36);
    ctx.save();
    // Snow trough shadow along biting edge
    ctx.strokeStyle = `rgba(30,58,95,${0.22 + 0.28 * biteAlpha})`;
    ctx.lineWidth = 4 + 7 * biteAlpha;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(tEdgeX + dir * 2, tEdgeY + 3);
    ctx.lineTo(bEdgeX + dir * 4, bEdgeY + 6);
    ctx.stroke();

    // Emerald resistance sheen right along the steel bite line
    ctx.strokeStyle = `rgba(21,128,86,${0.45 + 0.48 * biteAlpha})`;
    ctx.lineWidth = 2.6 + 2.4 * biteAlpha;
    ctx.beginPath();
    ctx.moveTo(tEdgeX + dir * 1, tEdgeY + 2);
    ctx.lineTo(bEdgeX + dir * 2, bEdgeY + 4);
    ctx.stroke();

    // Sheared white snow ridge pushed up along the biting edge
    ctx.fillStyle = `rgba(255,255,255,${0.75 + 0.2 * biteAlpha})`;
    ctx.strokeStyle = `rgba(148,163,184,${0.45 * biteAlpha})`;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(tEdgeX + dir * 3, tEdgeY + 3);
    ctx.quadraticCurveTo((tEdgeX + bEdgeX) * 0.5 + dir * (14 + 10 * biteAlpha), (tEdgeY + bEdgeY) * 0.5 - 4, bEdgeX + dir * (10 + 10 * biteAlpha), bEdgeY + 5);
    ctx.lineTo(bEdgeX + dir * 2, bEdgeY + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 3. Soft 3D cast shadow on snow underneath the lifted opposite edge
  ctx.save();
  const shadowShift = -dir * (6 + 26 * sinE);
  ctx.fillStyle = `rgba(30,41,59,${0.12 + 0.14 * sinE})`;
  ctx.beginPath();
  ctx.moveTo(bEdgeX - dir * 2, bEdgeY + 5);
  ctx.lineTo(tEdgeX - dir * 2, tEdgeY + 3);
  ctx.lineTo(tLiftX + shadowShift * 0.5, tEdgeY + 4);
  ctx.lineTo(bLiftX + shadowShift, bEdgeY + 7);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 4. Visible sidewall & lifted base thickness on the lifted side (strong 3D cue for edge angle α)
  if (wallBase > 0.8) {
    ctx.save();
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.moveTo(bLiftX, bLiftY);
    ctx.lineTo(tLiftX, tLiftY);
    ctx.lineTo(tLiftX - dir * wallTip * 0.45, tLiftY + wallTip);
    ctx.lineTo(bLiftX - dir * wallBase * 0.45, bLiftY + wallBase);
    ctx.closePath();
    ctx.fill();

    // Gleaming underside steel edge highlight on the lifted side
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(bLiftX - dir * wallBase * 0.45, bLiftY + wallBase);
    ctx.lineTo(tLiftX - dir * wallTip * 0.45, tLiftY + wallTip);
    ctx.stroke();
    ctx.restore();
  }

  // 5. Ski Topsheet (deep navy + glacier blue + crisp white stripe + curved tip)
  ctx.save();
  const skiGrad = ctx.createLinearGradient(bLx, bLy, bRx, bRy);
  skiGrad.addColorStop(0, biteRight ? '#2563A6' : '#0F1C2E');
  skiGrad.addColorStop(0.55, '#1B365D');
  skiGrad.addColorStop(1, biteRight ? '#0F1C2E' : '#2563A6');
  ctx.fillStyle = skiGrad;
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 1.8;

  ctx.beginPath();
  ctx.moveTo(bLx, bLy);
  ctx.lineTo(tLx, tLy);
  ctx.quadraticCurveTo(tLx + (apexX - tLx) * 0.28, apexY + 2, apexX, apexY);
  ctx.quadraticCurveTo(tRx + (apexX - tRx) * 0.28, apexY + 2, tRx, tRy);
  ctx.lineTo(bRx, bRy);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Center racing stripe & directional tip accent
  const midBx = (bLx + bRx) * 0.5, midBy = (bLy + bRy) * 0.5;
  const midTx = (tLx + tRx) * 0.5, midTy = (tLy + tRy) * 0.5;
  ctx.strokeStyle = 'rgba(255,255,255,0.88)';
  ctx.lineWidth = Math.max(2.2, 6 * Math.max(0.45, cosE));
  ctx.beginPath();
  ctx.moveTo(midBx, midBy);
  ctx.lineTo(midTx, midTy + 4);
  ctx.stroke();

  // Tip protector vermilion accent
  ctx.strokeStyle = '#DF4A26';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(tLx + (apexX - tLx) * 0.32, apexY + 6);
  ctx.quadraticCurveTo(apexX, apexY + 1, tRx + (apexX - tRx) * 0.32, apexY + 6);
  ctx.stroke();

  // Crisp biting steel edge strip
  ctx.strokeStyle = edgeDeg > 14 ? '#6EE7B7' : '#E2E8F0';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(bEdgeX, bEdgeY);
  ctx.lineTo(tEdgeX, tEdgeY);
  ctx.stroke();
  ctx.restore();

  // 6. Binding Toe-Piece & Front of Ski Boot (rolls with signed edge angle α!)
  ctx.save();
  const bootPivotX = biteRight ? (bRx - (bRx - bLx) * 0.45) : (bLx + (bRx - bLx) * 0.45);
  const bootPivotY = baseY - 26 + vibY;
  ctx.translate(bootPivotX, bootPivotY);
  ctx.rotate(dir * edgeRad * 0.65);

  // Binding toe housing
  ctx.fillStyle = '#334155';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(-24, -22, 48, 26, 7);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(-10, -16, 20, 6);

  // Ski boot toe-box peeking at bottom edge
  const bootGrad = ctx.createLinearGradient(-34, 0, 34, 0);
  bootGrad.addColorStop(0, '#1E293B');
  bootGrad.addColorStop(0.5, '#334155');
  bootGrad.addColorStop(1, '#142436');
  ctx.fillStyle = bootGrad;
  ctx.beginPath();
  ctx.roundRect(-34, -2, 68, 52, [16, 16, 4, 4]);
  ctx.fill();
  ctx.stroke();

  // Boot instep buckle accent
  ctx.fillStyle = '#DF4A26';
  ctx.fillRect(-24, 14, 48, 6);
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(-16, 15, 12, 4);
  ctx.restore();

  return { bLx, bLy, tLx, tLy, bRx, bRy, tRx, tRy, bEdgeX, bEdgeY, tEdgeX, tEdgeY, apexX, apexY };
}

function renderGlidePovCanvas(dt, phys) {
  const c = document.getElementById('glidePovCanvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;
  const { slopeDeg, edgeDeg, signedEdgeDeg, edgeRad, signedEdgeRad, fSin, net, speedPx, filmStrength } = phys;

  const slopeNorm = (slopeDeg - 5) / 25; // 0 at 5° -> 1 at 30°
  const edgeNorm = edgeDeg / 55;         // 0 at 0° -> 1 at 55°
  const camBob = Math.sin(glideScroll * 0.065) * (edgeDeg > 20 ? 2.2 : 1.0);
  const horizonY = 198 - slopeNorm * 110 + camBob * 0.45;
  const vpX = W * 0.5 + (signedEdgeDeg / 55) * 24;

  ctx.clearRect(0, 0, W, H);

  // 1. Alpine Sky Gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY + 10);
  skyGrad.addColorStop(0, '#CBE2FA');
  skyGrad.addColorStop(0.65, '#EAF3FC');
  skyGrad.addColorStop(1, '#FFFFFF');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, W, horizonY + 12);

  // Soft high-altitude sun glow
  const sunX = 188, sunY = Math.max(20, horizonY - 76);
  const sunGrad = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 68);
  sunGrad.addColorStop(0, 'rgba(255,255,255,0.95)');
  sunGrad.addColorStop(0.45, 'rgba(255,251,235,0.45)');
  sunGrad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sunGrad;
  ctx.beginPath(); ctx.arc(sunX, sunY, 68, 0, Math.PI * 2); ctx.fill();

  // Distant alpine mountain silhouettes (subtle parallax with slope)
  const peakScale = 0.72 + (1 - slopeNorm) * 0.35;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, horizonY + 2);
  const peaks = [
    [0, 12], [95, 58], [185, 28], [295, 76], [395, 34],
    [490, 68], [580, 26], [690, 74], [805, 32], [920, 48]
  ];
  peaks.forEach(([px, ph]) => ctx.lineTo(px, horizonY - ph * peakScale));
  ctx.lineTo(W, horizonY + 2);
  ctx.closePath();
  const mtnGrad = ctx.createLinearGradient(0, horizonY - 80, 0, horizonY + 4);
  mtnGrad.addColorStop(0, '#D7E5F4');
  mtnGrad.addColorStop(1, '#EFF6FC');
  ctx.fillStyle = mtnGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(100,116,139,0.42)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Sunlit snow ridge facets
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  [[95, 58, 130], [295, 76, 336], [490, 68, 528], [690, 74, 735]].forEach(([px, ph, rx]) => {
    ctx.beginPath();
    ctx.moveTo(px, horizonY - ph * peakScale);
    ctx.lineTo(px - 36, horizonY - ph * peakScale * 0.38);
    ctx.lineTo(px + 8, horizonY - ph * peakScale * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(148,163,184,0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px, horizonY - ph * peakScale);
    ctx.lineTo(rx, horizonY);
    ctx.stroke();
  });
  ctx.restore();

  // 2. Descending Snow Slope Surface
  const snowGrad = ctx.createLinearGradient(0, horizonY, 0, H);
  snowGrad.addColorStop(0, slopeNorm > 0.55 ? '#E6EFF9' : '#F6FAFF');
  snowGrad.addColorStop(0.28, '#EFF5FC');
  snowGrad.addColorStop(1, '#DFE9F5');
  ctx.fillStyle = snowGrad;
  ctx.fillRect(0, horizonY, W, H - horizonY);

  // Steepness crest shadow right below horizon (enhances drop-off depth on steep slopes)
  if (slopeNorm > 0.18) {
    const crestH = 26 + slopeNorm * 46;
    const crestGrad = ctx.createLinearGradient(0, horizonY, 0, horizonY + crestH);
    crestGrad.addColorStop(0, `rgba(148,163,184,${0.12 + slopeNorm * 0.22})`);
    crestGrad.addColorStop(1, 'rgba(241,245,249,0)');
    ctx.fillStyle = crestGrad;
    ctx.fillRect(0, horizonY, W, crestH);
  }

  // Horizon ink line
  ctx.strokeStyle = 'rgba(71,85,105,0.45)';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(0, horizonY); ctx.lineTo(W, horizonY); ctx.stroke();

  // 3D perspective projection helper onto descending slope
  const slopeH = H - horizonY + 55;
  const project = (xW, z) => {
    const invZ = 1 / z;
    return {
      x: vpX + xW * 390 * invZ,
      y: horizonY + slopeH * (0.68 * invZ),
      s: invZ
    };
  };

  // Groomed corduroy ribs radiating from vanishing point
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, horizonY, W, H - horizonY);
  ctx.clip();

  for (let rx = -2.4; rx <= 2.41; rx += 0.32) {
    const pFar = project(rx, 18);
    const pNear = project(rx, 0.58);
    const isEdge = Math.abs(Math.abs(rx) - 1.44) < 0.17;
    ctx.strokeStyle = isEdge ? 'rgba(100,116,139,0.28)' : 'rgba(148,163,184,0.19)';
    ctx.lineWidth = isEdge ? 1.8 : 1.1;
    ctx.beginPath();
    ctx.moveTo(pFar.x, pFar.y);
    ctx.lineTo(pNear.x, pNear.y);
    ctx.stroke();
  }

  // 3. Scrolling 3D Piste Contour Ribs, Bamboo Trail Poles & Side Pines (far -> near)
  const zStep = 1.55;
  const bandCount = 12;
  const frac = ((glidePovDist % zStep) + zStep) % zStep;

  for (let i = bandCount - 1; i >= 0; i--) {
    const z = 0.62 + i * zStep + (zStep - frac);
    if (z < 0.62 || z > 19.5) continue;
    const pL = project(-1.46, z);
    const pR = project(1.46, z);
    const alpha = Math.min(1, Math.max(0.08, (18.5 - z) / 10));

    // Subtle cross-slope contour line (conveys rushing speed & steepness compression)
    ctx.strokeStyle = `rgba(148,163,184,${0.18 * alpha})`;
    ctx.lineWidth = Math.max(0.8, 2.2 * pL.s);
    ctx.beginPath();
    ctx.moveTo(pL.x, pL.y);
    ctx.lineTo(pR.x, pR.y);
    ctx.stroke();

    // Snow surface micro-flecks in center piste
    for (let f = -1; f <= 1; f += 2) {
      const fxW = f * (0.28 + ((i * 37) % 10) * 0.075);
      const pf = project(fxW, z);
      ctx.fillStyle = `rgba(148,163,184,${0.32 * alpha})`;
      ctx.fillRect(pf.x - 4 * pf.s, pf.y, 8 * pf.s, Math.max(1.2, 2.4 * pf.s));
    }

    // Left & Right Piste Boundary Bamboo Poles
    [-1, 1].forEach(side => {
      const pPole = project(side * 1.48, z);
      const poleH = 66 * pPole.s;
      const poleW = Math.max(1.5, 4.6 * pPole.s);
      // Pole shadow
      ctx.strokeStyle = `rgba(100,116,139,${0.22 * alpha})`;
      ctx.lineWidth = Math.max(1, 2.4 * pPole.s);
      ctx.beginPath();
      ctx.moveTo(pPole.x, pPole.y);
      ctx.lineTo(pPole.x + poleH * 0.42, pPole.y + poleH * 0.1);
      ctx.stroke();
      // Pole shaft
      ctx.strokeStyle = `rgba(30,41,59,${0.72 * alpha})`;
      ctx.lineWidth = poleW;
      ctx.beginPath();
      ctx.moveTo(pPole.x, pPole.y);
      ctx.lineTo(pPole.x, pPole.y - poleH);
      ctx.stroke();
      // High-vis vermilion top band
      ctx.strokeStyle = `rgba(223,74,38,${0.92 * alpha})`;
      ctx.lineWidth = poleW * 1.15;
      ctx.beginPath();
      ctx.moveTo(pPole.x, pPole.y - poleH * 0.68);
      ctx.lineTo(pPole.x, pPole.y - poleH);
      ctx.stroke();

      // Architectural pine silhouettes just outside course boundary
      const treeX = side * (2.08 + ((i + (side > 0 ? 3 : 0)) % 3) * 0.24);
      const pTree = project(treeX, z);
      const th = 155 * pTree.s;
      const tw = 52 * pTree.s;
      if (th > 7 && pTree.x > -100 && pTree.x < W + 100) {
        ctx.fillStyle = `rgba(100,116,139,${0.26 * alpha})`;
        ctx.beginPath();
        ctx.moveTo(pTree.x, pTree.y - th);
        ctx.lineTo(pTree.x - tw * 0.5, pTree.y - th * 0.22);
        ctx.lineTo(pTree.x + tw * 0.5, pTree.y - th * 0.22);
        ctx.closePath();
        ctx.fill();
        // Snow-dusted pine cap
        ctx.fillStyle = `rgba(255,255,255,${0.55 * alpha})`;
        ctx.beginPath();
        ctx.moveTo(pTree.x, pTree.y - th);
        ctx.lineTo(pTree.x - tw * 0.26, pTree.y - th * 0.6);
        ctx.lineTo(pTree.x + tw * 0.26, pTree.y - th * 0.6);
        ctx.closePath();
        ctx.fill();
        // Trunk
        ctx.fillStyle = `rgba(71,85,105,${0.32 * alpha})`;
        ctx.fillRect(pTree.x - tw * 0.08, pTree.y - th * 0.22, tw * 0.16, th * 0.22);
      }
    });
  }

  // 4. Downhill Gravity Pull Chevrons (mg sin θ) painted flat on the fall line
  const driveIntensity = Math.min(1, fSin / 4.9);
  const chevPhase = (glideScroll * 0.012) % 1;
  for (let k = 0; k < 4; k++) {
    // Flow forward down the fall line (from near tips toward horizon)
    const u = (k + chevPhase) / 4; // 0 (near) -> 1 (far)
    const z = 1.65 + u * 6.4;
    const pCenter = project(0, z);
    const halfSpan = (0.34 + 0.14 * driveIntensity) * 390 * pCenter.s;
    const tipDrop = (14 + 14 * driveIntensity) * pCenter.s;
    const chevAlpha = Math.sin(u * Math.PI) * (0.28 + 0.54 * driveIntensity);
    ctx.strokeStyle = `rgba(223,74,38,${chevAlpha})`;
    ctx.lineWidth = Math.max(2, (5.5 + 3 * driveIntensity) * pCenter.s);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pCenter.x - halfSpan, pCenter.y + tipDrop);
    ctx.lineTo(pCenter.x, pCenter.y - tipDrop);
    ctx.lineTo(pCenter.x + halfSpan, pCenter.y + tipDrop);
    ctx.stroke();
  }
  ctx.restore(); // end snow clip

  // Subtle downhill gravity label right beside the fall-line chevrons
  const chevLabelY = Math.max(horizonY + 34, Math.min(258, horizonY + (318 - horizonY) * 0.46));
  ctx.save();
  ctx.font = '700 17px "JetBrains Mono", "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  const driveTxt = t('推進力 mg sin θ ↑（斜面下方向）', 'Drive mg sin θ ↑ (Downhill)');
  ctx.strokeText(driveTxt, vpX, chevLabelY);
  ctx.fillStyle = '#DF4A26';
  ctx.fillText(driveTxt, vpX, chevLabelY);
  ctx.restore();

  // 5. Peripheral Speed Streaks when accelerating (net > 0.35)
  if (net > 0.35) {
    const accelInt = Math.min(1, (net - 0.35) / 2.6);
    ctx.save();
    ctx.strokeStyle = `rgba(37,99,166,${0.14 + 0.24 * accelInt})`;
    ctx.lineWidth = 1.8;
    for (let s = 0; s < 10; s++) {
      const side = s < 5 ? -1 : 1;
      const idx = s % 5;
      const ang = (side < 0 ? Math.PI : 0) + side * (-0.52 + idx * 0.24);
      const prog = ((glideScroll * 0.025 + idx * 0.23) % 1);
      const r1 = 230 + prog * 180;
      const r2 = r1 + 42 + 48 * accelInt;
      ctx.beginPath();
      ctx.moveTo(vpX + Math.cos(ang) * r1, horizonY + 80 + Math.sin(ang) * r1 * 0.55);
      ctx.lineTo(vpX + Math.cos(ang) * r2, horizonY + 80 + Math.sin(ang) * r2 * 0.55);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 6. Foreground First-Person Pair of Skis & Boots (rolling left/right with signed α!)
  const yawShift = (signedEdgeDeg / 55) * 42; // tips pivot left (<0), straight (0), right (>0)
  const tipY = 316 + slopeNorm * 16;
  const chatterL = Math.sin(glideScroll * 0.14) * (edgeDeg > 18 ? 2.4 : 0.7);
  const chatterR = Math.sin(glideScroll * 0.14 + 1.3) * (edgeDeg > 18 ? 2.4 : 0.7);

  const skiL = drawPovSki(ctx, {
    baseX: 332,
    tipX: 376 + yawShift,
    baseY: H + 12,
    tipY,
    baseHalfW: 38,
    tipHalfW: 20,
    edgeDeg,
    signedEdgeDeg,
    edgeRad,
    filmStrength,
    vibY: chatterL,
    scrollPhase: glideScroll
  });

  const skiR = drawPovSki(ctx, {
    baseX: 588,
    tipX: 544 + yawShift,
    baseY: H + 12,
    tipY,
    baseHalfW: 38,
    tipHalfW: 20,
    edgeDeg,
    signedEdgeDeg,
    edgeRad,
    filmStrength,
    vibY: chatterR,
    scrollPhase: glideScroll + 20
  });

  // 7. 3D Snow-Shear Spray & Melt-Water Droplets off the foreground skis
  if (dt > 0) {
    const isSpray = edgeDeg > 12;
    const sprayDir = signedEdgeDeg > 0 ? 1 : -1;
    const spawnN = isSpray ? Math.min(10, Math.ceil(edgeDeg / 6)) : 2;
    for (let i = 0; i < spawnN; i++) {
      if (glidePovParticles.length > 120) break;
      const ski = Math.random() < 0.5 ? skiL : skiR;
      const u = 0.12 + Math.random() * 0.72;
      const px = ski.tEdgeX + (ski.bEdgeX - ski.tEdgeX) * u;
      const py = ski.tEdgeY + (ski.bEdgeY - ski.tEdgeY) * u;
      if (isSpray) {
        const pwr = 0.6 + edgeNorm * 1.15;
        glidePovParticles.push({
          x: px + sprayDir * 3,
          y: py,
          vx: sprayDir * (82 + Math.random() * 155) * pwr,
          vy: (-95 - Math.random() * 145) * pwr,
          r: 3.0 + Math.random() * (5.6 * pwr),
          life: 1,
          spray: true
        });
      } else {
        const sideEdge = Math.random() < 0.5 ? 0 : 1;
        const ex = sideEdge ? (ski.tRx + (ski.bRx - ski.tRx) * u) : (ski.tLx + (ski.bLx - ski.tLx) * u);
        const ey = sideEdge ? (ski.tRy + (ski.bRy - ski.tRy) * u) : (ski.tLy + (ski.bLy - ski.tLy) * u);
        glidePovParticles.push({
          x: ex + (sideEdge ? 4 : -4),
          y: ey,
          vx: (sideEdge ? 1 : -1) * (16 + Math.random() * 28),
          vy: 80 + Math.random() * (speedPx * 0.55),
          r: 1.9 + Math.random() * 2.3,
          life: 1,
          spray: false
        });
      }
    }
  }
  for (let i = glidePovParticles.length - 1; i >= 0; i--) {
    const pt = glidePovParticles[i];
    if (dt > 0) {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (pt.spray) pt.vy += 240 * dt;
      pt.life -= dt * (pt.spray ? 1.25 : 2.1);
      if (pt.life <= 0) { glidePovParticles.splice(i, 1); continue; }
    }
    ctx.fillStyle = pt.spray
      ? `rgba(226,236,247,${pt.life * 0.94})`
      : `rgba(14,165,233,${pt.life * 0.85})`;
    ctx.strokeStyle = pt.spray ? `rgba(51,65,85,${pt.life * 0.55})` : 'transparent';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
    ctx.fill();
    if (pt.spray) ctx.stroke();
  }

  // 8. Edge-Resistance Force Vector in POV when edging (|α| > 12°) — mirrored left vs right
  if (signedEdgeDeg < -12) {
    const resScale = Math.min(1, (edgeDeg - 12) / 38);
    const ax1 = skiL.tLx + (skiL.bLx - skiL.tLx) * 0.36 - 18;
    const ay1 = skiL.tLy + (skiL.bLy - skiL.tLy) * 0.36 - 4;
    const ax2 = ax1 - (22 + 22 * resScale);
    const ay2 = ay1 + (46 + 44 * resScale);
    drawArrowCanvas(ctx, ax1, ay1, ax2, ay2, '#158056', 5.2);
    drawPillCanvas(ctx, ax1 - 24, ay1 - 16, t('エッジ抵抗 ↓（ブレーキ）', 'Edge Shear ↓ (Brake)'), '#158056', 'right', 15);
  } else if (signedEdgeDeg > 12) {
    const resScale = Math.min(1, (edgeDeg - 12) / 38);
    const ax1 = skiR.tRx + (skiR.bRx - skiR.tRx) * 0.36 + 18;
    const ay1 = skiR.tRy + (skiR.bRy - skiR.tRy) * 0.36 - 4;
    const ax2 = ax1 + (22 + 22 * resScale);
    const ay2 = ay1 + (46 + 44 * resScale);
    drawArrowCanvas(ctx, ax1, ay1, ax2, ay2, '#158056', 5.2);
    drawPillCanvas(ctx, ax1 + 24, ay1 - 16, t('エッジ抵抗 ↓（ブレーキ）', 'Edge Shear ↓ (Brake)'), '#158056', 'left', 15);
  }

  // 9. First-Person Gloved Hands & Pole Grips at Bottom Corners (forward arm frame)
  const drawPovHand = (side) => {
    const hx = side < 0 ? 74 : W - 74;
    const hy = H - 38 + camBob * (side < 0 ? 1.2 : -0.8);
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(side * (0.28 + edgeNorm * 0.08));
    // Ski pole shaft angling down-outward
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(side * 18, 68);
    ctx.stroke();
    // Pole grip top
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.roundRect(-8, -32, 16, 22, 5);
    ctx.fill();
    // Gloved hand gripping pole
    ctx.fillStyle = '#1E293B';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-24, -14, 48, 36, 13);
    ctx.fill();
    ctx.stroke();
    // Glove knuckle accent stripe
    ctx.fillStyle = '#2563A6';
    ctx.fillRect(-16, -5, 32, 6);
    // Cuff peeking into corner
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.roundRect(-20, 18, 40, 28, 6);
    ctx.fill();
    ctx.restore();
  };
  drawPovHand(-1);
  drawPovHand(1);

  // 10. Clean Top-Left View Badge & Live Sensation Pill (always clear of horizon/skis)
  drawPillCanvas(ctx, 20, 32, t('スキーヤー目線（一人称）', 'Skier POV (1st Person)'), '#2563A6', 'left', 15.5, 'rgba(255,255,255,0.94)');
  let feelTxt, feelColor;
  if (edgeDeg <= 12) {
    feelTxt = t('極薄の水膜でスーッと直滑降', 'Gliding Straight on Melt-Water Film');
    feelColor = '#0369A1';
  } else if (edgeDeg <= 26) {
    feelTxt = t('少しずらして雪を噛み始める', 'Starting Skid + Edge Bite');
    feelColor = '#2563A6';
  } else {
    feelTxt = t('ずらし＋角付けで雪を削り減速', 'Skid + Edge Snow Shear Braking');
    feelColor = '#158056';
  }
  drawPillCanvas(ctx, 20, 68, feelTxt, feelColor, 'left', 14.5, 'rgba(255,255,255,0.92)');

  // 11. Compact Top-Right POV Telemetry Card (matching #glideCanvas inset)
  const ix = 668, iy = 18, iw = 234, ih = 136;
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.94)';
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(ix, iy, iw, ih, 12); ctx.fill(); ctx.stroke();

  const gradeJa = slopeDeg <= 12 ? '緩斜面' : slopeDeg <= 21 ? '中斜面' : '急斜面';
  const gradeEn = slopeDeg <= 12 ? 'Gentle' : slopeDeg <= 21 ? 'Moderate' : 'Steep';
  const gradeColor = slopeDeg <= 12 ? '#158056' : slopeDeg <= 21 ? '#2563A6' : '#DF4A26';

  ctx.fillStyle = '#142436';
  ctx.font = '700 15px "JetBrains Mono", "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`θ = ${slopeDeg}°`, ix + 14, iy + 26);
  ctx.fillStyle = gradeColor;
  ctx.textAlign = 'right';
  ctx.fillText(t(gradeJa, gradeEn), ix + iw - 14, iy + 26);

  // Twin-ski ankle edge-roll mini schematic
  const miniY = iy + 78;
  ctx.fillStyle = '#E2ECF7';
  ctx.fillRect(ix + 16, miniY, iw - 32, 16);
  ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(ix + 16, miniY); ctx.lineTo(ix + iw - 16, miniY); ctx.stroke();

  if (edgeDeg <= 22) {
    ctx.fillStyle = `rgba(14,165,233,${0.75 * filmStrength})`;
    ctx.fillRect(ix + 16, miniY - 4, iw - 32, 4);
  }

  [ix + 78, ix + 156].forEach(sx => {
    ctx.save();
    ctx.translate(sx, miniY - 5 + Math.min(8, edgeNorm * 8));
    ctx.rotate(signedEdgeRad * 0.78);
    ctx.fillStyle = '#142436';
    ctx.fillRect(-24, -7, 48, 8);
    if (edgeDeg > 14) {
      ctx.fillStyle = '#158056';
      ctx.fillRect(signedEdgeDeg > 0 ? 14 : -24, -1, 10, 3);
    } else {
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(-24, -1, 48, 3);
    }
    ctx.restore();
  });

  ctx.fillStyle = '#334155';
  ctx.font = '700 12.8px "JetBrains Mono", "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(t(`ずらし+角 α = ${formatGlideEdge(signedEdgeDeg, true)}`, `Skid+Edge α = ${formatGlideEdge(signedEdgeDeg, true)}`), ix + iw / 2, iy + 52);

  // Speed feel bar
  const speedNorm = Math.min(1, Math.max(0.08, (speedPx - 20) / 260));
  ctx.fillStyle = '#475569';
  ctx.font = '700 12.5px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(t('体感速度', 'Speed Feel'), ix + 16, iy + 121);
  const bx = ix + 88, bw = iw - 104;
  ctx.fillStyle = '#E2E8F0';
  ctx.beginPath(); ctx.roundRect(bx, iy + 111, bw, 10, 5); ctx.fill();
  ctx.fillStyle = net > 0.35 ? '#DF4A26' : net < -0.35 ? '#158056' : '#2563A6';
  ctx.beginPath(); ctx.roundRect(bx, iy + 111, Math.max(10, bw * speedNorm), 10, 5); ctx.fill();
  ctx.restore();
}

/* ================= 01B: WEDGE BRAKING (SYNCED TOP-DOWN + SKIER POV) ================= */
const wedgeParticles = [];
const wedgePovParticles = [];
function toggleWedgePlay() {
  state.wedgePlaying = !state.wedgePlaying;
  updatePlayButtons();
}

function setWedgeView(view) {
  state.wedgeView = view;
  applyDualView('wedgeViewsGrid', 'wedgeExtBox', 'wedgePovBox', 'wedgeViewBothBtn', 'wedgeViewExtBtn', 'wedgeViewPovBtn', view);
  renderWedge(0);
}

function updateWedge() {
  const deg = Number(document.getElementById('wedgeWidthRange').value);
  const phi = (deg / 2) * Math.PI / 180;
  document.getElementById('wedgeWidthVal').textContent = `2φ = ${deg}°`;
  const pct = Math.min(100, Math.round((Math.sin(phi) / Math.sin(24 * Math.PI / 180)) * 100));
  document.getElementById('wedgeBrakePct').textContent = `${pct}%`;
  document.getElementById('wedgeBrakeBar').style.width = `${pct}%`;
  renderWedge(0);
}

function renderWedgePov(stepDt, deg, ph) {
  const c = document.getElementById('wedgePovCanvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;
  const phi = (deg / 2) * Math.PI / 180;
  const wFrac = Math.max(0, Math.min(1, (deg - 8) / 40)); // 0..1
  const vib = Math.sin(ph * 11) * (deg > 24 ? 1.8 : 0.8);

  drawPovWorld(ctx, W, H, {
    horizonY: 162 + vib * 0.4,
    vpX: W * 0.5,
    flowDist: ph * 2.2
  });

  // Wedge ski geometry in first-person POV:
  // Tips stay a steady fist-width apart (~72px) ahead; tails open outward as 2φ grows!
  const tipHalfGap = 36;
  const tailSpread = 128 + wFrac * 150;
  const tipY = 304 + vib * 0.5;
  const baseY = H + 12;

  const drawWedgePovSki = (side) => {
    // side: -1 = left ski, +1 = right ski
    const tipCx = W * 0.5 + side * (tipHalfGap + 18);
    const baseCx = W * 0.5 + side * tailSpread;
    const edgeRoll = (0.15 + wFrac * 0.55); // inside edge bites, outside edge lifts
    const lift = 18 * edgeRoll;
    const baseHW = 35, tipHW = 18;

    // Inside edge is closer to center (x toward W/2), outside edge is away from center
    const bInX = baseCx - side * baseHW;
    const bOutX = baseCx + side * baseHW * (1 - 0.25 * edgeRoll);
    const tInX = tipCx - side * tipHW;
    const tOutX = tipCx + side * tipHW * (1 - 0.22 * edgeRoll);
    const bInY = baseY + 3, bOutY = baseY - lift;
    const tInY = tipY + 2, tOutY = tipY - lift * 0.65;
    const apexX = (tInX + tOutX) * 0.5 - side * 4;
    const apexY = (tInY + tOutY) * 0.5 - 22;

    // Plowed snow groove & emerald bite line along inside edge
    ctx.save();
    ctx.strokeStyle = `rgba(21,128,86,${0.32 + 0.55 * wFrac})`;
    ctx.lineWidth = 4 + 4 * wFrac;
    ctx.beginPath(); ctx.moveTo(tInX, tInY + 4); ctx.lineTo(bInX, bInY + 6); ctx.stroke();
    // Cast shadow under lifted outside edge
    ctx.fillStyle = `rgba(30,41,59,${0.12 + 0.12 * edgeRoll})`;
    ctx.beginPath();
    ctx.moveTo(bInX, bInY + 5); ctx.lineTo(tInX, tInY + 4);
    ctx.lineTo(tOutX + side * 12, tInY + 5); ctx.lineTo(bOutX + side * 22, bInY + 7);
    ctx.closePath(); ctx.fill();

    // Outer raised sidewall
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.moveTo(bOutX, bOutY); ctx.lineTo(tOutX, tOutY);
    ctx.lineTo(tOutX + side * 4, tOutY + 6 * edgeRoll);
    ctx.lineTo(bOutX + side * 7, bOutY + 11 * edgeRoll);
    ctx.closePath(); ctx.fill();

    // Topsheet
    const grad = ctx.createLinearGradient(bInX, bInY, bOutX, bOutY);
    grad.addColorStop(0, '#0F1C2E');
    grad.addColorStop(0.6, '#1B365D');
    grad.addColorStop(1, '#2563A6');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(bInX, bInY); ctx.lineTo(tInX, tInY);
    ctx.quadraticCurveTo(tInX + (apexX - tInX) * 0.3, apexY + 2, apexX, apexY);
    ctx.quadraticCurveTo(tOutX + (apexX - tOutX) * 0.3, apexY + 2, tOutX, tOutY);
    ctx.lineTo(bOutX, bOutY);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // White center stripe & tip bumper
    ctx.strokeStyle = 'rgba(255,255,255,0.88)'; ctx.lineWidth = 4.6;
    ctx.beginPath(); ctx.moveTo((bInX + bOutX) * 0.5, (bInY + bOutY) * 0.5); ctx.lineTo((tInX + tOutX) * 0.5, (tInY + tOutY) * 0.5 + 3); ctx.stroke();
    ctx.strokeStyle = '#DF4A26'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(tInX + (apexX - tInX) * 0.35, apexY + 5); ctx.quadraticCurveTo(apexX, apexY + 1, tOutX + (apexX - tOutX) * 0.35, apexY + 5); ctx.stroke();

    // Inside biting steel edge gleam
    ctx.strokeStyle = '#6EE7B7'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(bInX, bInY); ctx.lineTo(tInX, tInY); ctx.stroke();
    ctx.restore();

    return { bInX, bInY, tInX, tInY, tipCx, baseCx };
  };

  const skiL = drawWedgePovSki(-1);
  const skiR = drawWedgePovSki(+1);

  // Symmetrical snow spray pushed OUTWARD off both plowing inside edges
  stepParticles(wedgePovParticles, stepDt, () => {
    if (wedgePovParticles.length < 75 && Math.random() < (0.45 + 0.45 * wFrac)) {
      const isL = Math.random() < 0.5;
      const ski = isL ? skiL : skiR;
      const s = isL ? -1 : 1;
      const u = 0.15 + Math.random() * 0.7;
      const pwr = 0.45 + 0.9 * wFrac;
      wedgePovParticles.push({
        x: ski.tInX + (ski.bInX - ski.tInX) * u,
        y: ski.tInY + (ski.bInY - ski.tInY) * u,
        vx: s * (26 + Math.random() * 68) * pwr,
        vy: (-55 - Math.random() * 95) * pwr,
        g: 220, r: 2.5 + Math.random() * (4.5 * pwr), life: 1, decay: 1.35,
        color: '#E2ECF7', stroke: 'rgba(51,65,85,0.48)'
      });
    }
  }, ctx);

  // Fist-width gap caliper between ski tips (never cross!)
  ctx.save();
  ctx.strokeStyle = '#2563A6'; ctx.lineWidth = 2.6;
  const gapY = tipY - 12;
  ctx.beginPath();
  ctx.moveTo(skiL.tInX + 4, gapY); ctx.lineTo(skiR.tInX - 4, gapY);
  ctx.moveTo(skiL.tInX + 4, gapY - 7); ctx.lineTo(skiL.tInX + 4, gapY + 7);
  ctx.moveTo(skiR.tInX - 4, gapY - 7); ctx.lineTo(skiR.tInX - 4, gapY + 7);
  ctx.stroke();
  ctx.restore();
  drawPillCanvas(ctx, W * 0.5, tipY - 46, t('つま先は拳1つ分（重ねない）', 'Fist-width tip gap (no crossing)'), '#2563A6', 'center', 15);

  // Bilateral snow braking arrows converging backward toward skier
  const bLen = 40 + 48 * wFrac;
  drawArrowCanvas(ctx, skiL.tInX - 42, 412, skiL.tInX - 42 + bLen * 0.45, 412 + bLen, '#158056', 4.8);
  drawArrowCanvas(ctx, skiR.tInX + 42, 412, skiR.tInX + 42 - bLen * 0.45, 412 + bLen, '#158056', 4.8);
  drawArrowCanvas(ctx, W * 0.5, 376, W * 0.5, 376 + bLen * 1.25, '#DF4A26', 6);
  drawPillCanvas(ctx, W * 0.5, 354, t('ブレーキ力 ↓', 'Brake Force ↓'), '#DF4A26', 'center', 14.5);

  // Forward gloved hands framing bottom corners
  drawComPovHand(ctx, 84, H - 46 + vib, -1, { warning: false });
  drawComPovHand(ctx, W - 84, H - 46 - vib, 1, { warning: false });

  // Top-left badge & top-right mini HUD
  drawPillCanvas(ctx, 20, 32, t('スキーヤー目線（ハの字）', 'Skier POV (Wedge)'), '#2563A6', 'left', 15.5, 'rgba(255,255,255,0.94)');
  const pct = Math.min(100, Math.round((Math.sin(phi) / Math.sin(24 * Math.PI / 180)) * 100));
  const ix = 696, iy = 18, iw = 244, ih = 96;
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.94)'; ctx.strokeStyle = '#64748B'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(ix, iy, iw, ih, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#142436'; ctx.font = '700 14px "JetBrains Mono", "Noto Sans JP", sans-serif';
  ctx.textAlign = 'left'; ctx.fillText(t(`開き角 2φ=${deg}°`, `Wedge 2φ=${deg}°`), ix + 14, iy + 28);
  ctx.fillStyle = '#158056'; ctx.textAlign = 'right'; ctx.fillText(t(`制動 ${pct}%`, `Brake ${pct}%`), ix + iw - 14, iy + 28);
  ctx.fillStyle = '#475569'; ctx.font = '700 13px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
  ctx.textAlign = 'left'; ctx.fillText(t('両膝を軽く内へ', 'Roll knees gently in'), ix + 14, iy + 56);
  ctx.fillStyle = '#E2E8F0'; ctx.beginPath(); ctx.roundRect(ix + 14, iy + 68, iw - 28, 10, 5); ctx.fill();
  ctx.fillStyle = '#158056'; ctx.beginPath(); ctx.roundRect(ix + 14, iy + 68, Math.max(12, (iw - 28) * (pct / 100)), 10, 5); ctx.fill();
  ctx.restore();
}

function renderWedge(dt) {
  const deg = Number(document.getElementById('wedgeWidthRange').value);
  const phi = (deg / 2) * Math.PI / 180;
  const sinRatio = Math.sin(phi) / Math.sin(24 * Math.PI / 180);
  const speedFactor = Math.max(0.28, 1.4 - sinRatio * 1.05); // wider wedge = slower!
  const stepDt = state.wedgePlaying ? dt : 0;
  if (stepDt > 0) state.wedgePhase += stepDt * speedFactor;

  const c = document.getElementById('wedgeCanvas');
  if (c && state.wedgeView !== 'pov') {
    const ctx = c.getContext('2d');
    const W = c.width, H = c.height;

    // Crisp overhead snow piste scrolling upward (skier moving downhill toward bottom)
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#FFFFFF');
    bg.addColorStop(1, '#F1F6FC');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    const scrollY = (state.wedgePhase * 150) % 48;
    ctx.strokeStyle = 'rgba(148,163,184,0.34)'; ctx.lineWidth = 2;
    for (let x of [110, 170, 790, 850]) {
      for (let y = -48; y < H + 48; y += 48) {
        ctx.beginPath(); ctx.moveTo(x, y - scrollY); ctx.lineTo(x, y - scrollY + 22); ctx.stroke();
      }
    }

    // Dynamic plowed wedge trenches receding vertically parallel to the fall line (width ∝ sin φ)
    const wide = 0.88 + sinRatio * 0.24;
    const trackW = 10 + Math.sin(phi) * 58;
    const trackOff = 18 * sinRatio;
    ctx.save();
    ctx.strokeStyle = 'rgba(148,163,184,0.28)'; ctx.lineWidth = trackW;
    ctx.beginPath(); ctx.moveTo(395 - trackOff, 390); ctx.lineTo(395 - trackOff, -20); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(565 + trackOff, 390); ctx.lineTo(565 + trackOff, -20); ctx.stroke();
    ctx.restore();

    // Billowing snow spray off both plowing inside edges
    stepParticles(wedgeParticles, stepDt, () => {
      if (state.wedgePlaying && wedgeParticles.length < 75 && Math.random() < 0.72) {
        const side = Math.random() < 0.5 ? -1 : 1;
        const intensity = 0.4 + sinRatio * 0.9;
        wedgeParticles.push({
          x: 480 + side * (86 + Math.random() * 55) * wide,
          y: 350 - Math.random() * 95,
          vx: side * (55 + Math.random() * 95) * intensity,
          vy: -70 - Math.random() * 110,
          r: 3 + Math.random() * (6 * intensity),
          life: 1, decay: 1.25, color: '#E2ECF7', stroke: 'rgba(100,116,139,0.32)'
        });
      }
    }, ctx);

    // Draw actual wedge-top-sprite gently breathing/widening with slider!
    const sp = SPRITES.wedgeTop;
    if (spriteReady(sp)) {
      const vib = state.wedgePlaying ? Math.sin(state.wedgePhase * 9) * (deg > 24 ? 1.5 : 0.7) : 0;
      ctx.save();
      ctx.translate(480 + vib, 270);
      ctx.scale(wide, 0.96 + Math.sin(state.wedgePhase * 2.4) * 0.015);
      ctx.drawImage(sp, -480, -270, W, H);
      ctx.restore();
    }

    // Live bilateral force vectors using exact half-angle φ (resultant = strictly 2 * up)
    const pulse = 1 + 0.08 * Math.sin(state.wedgePhase * 3.0);
    const mag = 112 * (0.62 + 0.48 * sinRatio);
    const lat = mag * Math.cos(phi) * pulse;
    const up = mag * Math.sin(phi) * pulse;

    drawArrowCanvas(ctx, 390, 366, 390 + lat, 366 - up, '#158056', 5.5);
    drawArrowCanvas(ctx, 570, 366, 570 - lat, 366 - up, '#158056', 5.5);
    drawArrowCanvas(ctx, 390, 366, Math.min(460, 390 + lat), 366, '#475569', 2.8, true);
    drawArrowCanvas(ctx, 570, 366, Math.max(500, 570 - lat), 366, '#475569', 2.8, true);
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#475569'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(480, 366, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#475569'; ctx.font = '800 19px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('×', 480, 367);

    drawArrowCanvas(ctx, 480, 342, 480, Math.max(66, 342 - up * 2), '#DF4A26', 7);

    drawPillCanvas(ctx, 20, 32, t('上から（俯瞰）', 'Top-Down'), '#142436', 'left', 15, 'rgba(255,255,255,0.94)');
    drawPillCanvas(ctx, 480, 42, t('合力ブレーキ（斜面の上向き = 2F sin φ）', 'Resultant Uphill Brake (= 2F sin φ)'), '#DF4A26', 'center', 17);
    // Skier faces DOWN (↓), so screen-left is anatomical RIGHT ski and screen-right is anatomical LEFT ski
    drawPillCanvas(ctx, 168, 348, t('右板インエッジ反力', 'R inside-edge reaction'), '#158056', 'center', 15.5);
    drawPillCanvas(ctx, 792, 348, t('左板インエッジ反力', 'L inside-edge reaction'), '#158056', 'center', 15.5);
    drawPillCanvas(ctx, 480, 514, t('つま先は拳1つ分（重ねない）', 'Fist-width gap'), '#2563A6', 'center', 15.5);
  }

  if (state.wedgeView !== 'ext') {
    renderWedgePov(stepDt, deg, state.wedgePhase);
  }
}

/* ================= 02: CARVING & SIDECUT (SYNCED EXTERNAL + SKIER POV) ================= */
const carveParticles = [];
const carvePovParticles = [];
function toggleCarvePlay() {
  state.carvePlaying = !state.carvePlaying;
  updatePlayButtons();
}

function setCarveView(view) {
  state.carveView = view;
  applyDualView('carveViewsGrid', 'carveExtBox', 'carvePovBox', 'carveViewBothBtn', 'carveViewExtBtn', 'carveViewPovBtn', view);
  renderCarve(0);
}

function calcCarveRadius(edgeDeg, outLoad) {
  const R_SC = 13.5; // 155-160cm beginner all-mountain ski sidecut radius (m)
  const rad = edgeDeg * Math.PI / 180;
  const geomR = R_SC * Math.cos(rad);
  const engageFactor = edgeDeg < 12 ? 1 + Math.pow((12 - edgeDeg) / 7, 1.6) * 0.9 : 1;
  const loadFactor = 1 + Math.max(0, (78 - outLoad) / 100) * 1.15 - Math.max(0, (outLoad - 78) / 100) * 0.35;
  return Math.max(6.5, geomR * engageFactor * loadFactor);
}

function updateCarve() {
  const edge = Number(document.getElementById('carveEdgeRange').value);
  const outLoad = Number(document.getElementById('outsideLoadRange').value);
  document.getElementById('carveEdgeVal').textContent = `${edge}°`;
  document.getElementById('outsideLoadVal').textContent = `${outLoad}%`;
  const radius = calcCarveRadius(edge, outLoad);
  document.getElementById('turnRadiusVal').textContent = `${radius.toFixed(1)} m`;
  document.getElementById('loadSplitVal').textContent = `${outLoad} / ${100 - outLoad}`;
  if (!state.carvePlaying && Math.abs(Math.sin(state.carvePhase * 0.90)) < 0.25) {
    state.carvePhase = (Math.PI * 0.5) / 0.90;
  }
  renderCarve(0);
}

// Shared kinematics for synchronized Ch 02 External & POV S-turns:
// Left carve (-edgeMax) <-> Flat switch (0°) <-> Right carve (+edgeMax)
function computeCarveKinematics(edgeMax, outLoadMax, ph) {
  const theta = ph * 0.90;
  const latPos = Math.sin(theta);       // -1 = left side of piste (POV), +1 = right side of piste (POV)
  const headingVel = Math.cos(theta);   // +1 = moving right-down (POV), -1 = moving left-down (POV)
  const turnCurv = -latPos;             // -1 = carving LEFT at right apex, 0 = flat crossover, +1 = carving RIGHT at left apex
  const signedEdge = turnCurv * edgeMax; // <0 left edges biting / left carve; 0 flat; >0 right edges biting / right carve
  const liveEdgeAbs = Math.abs(signedEdge);
  const edgeBlend = Math.abs(turnCurv);
  const liveOutLoad = Math.round(50 + (outLoadMax - 50) * edgeBlend);
  const liveInLoad = 100 - liveOutLoad;
  const maxRadius = calcCarveRadius(edgeMax, outLoadMax);
  const isTransition = liveEdgeAbs < 3.5;
  const rightIsOutside = signedEdge <= 0; // turning left -> skier's RIGHT ski is outside
  return {
    theta,
    latPos,
    headingVel,
    turnCurv,
    signedEdge,
    liveEdgeAbs,
    edgeBlend,
    liveOutLoad,
    liveInLoad,
    maxRadius,
    isTransition,
    rightIsOutside
  };
}

// Compact live ski cross-section edge-angle visualizer inside HUD cards
function drawEdgeCrossSectionMini(ctx, x, y, w, h, rollRad, signedEdge, isTransition, rightIsOutside, isExternal) {
  const snowY = y + h - 8;
  ctx.save();
  ctx.fillStyle = 'rgba(241,245,249,0.88)';
  ctx.strokeStyle = 'rgba(148,163,184,0.45)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 7);
  ctx.fill();
  ctx.stroke();

  // Snow baseline
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(x + 8, snowY);
  ctx.lineTo(x + w - 8, snowY);
  ctx.stroke();

  const barLen = 24;
  const barThick = 4.2;
  const centers = [x + w * 0.30, x + w * 0.70];
  const tiltPositive = rollRad >= 0; // true = right side of bar drops to snow, left side lifts

  centers.forEach((cx, idx) => {
    // External (front view): idx 0 = screen-left = skier's RIGHT ski; idx 1 = screen-right = skier's LEFT ski
    // POV (rear/downhill view): idx 0 = screen-left = skier's LEFT ski; idx 1 = screen-right = skier's RIGHT ski
    const isRightAnat = isExternal ? (idx === 0) : (idx === 1);
    const isOutside = !isTransition && (isRightAnat === rightIsOutside);
    const skiCol = isOutside ? '#158056' : '#2563A6';
    const pivotX = tiltPositive ? cx + barLen * 0.5 : cx - barLen * 0.5;

    // Translucent emerald angle sector wedge under the active outside ski
    if (isOutside && Math.abs(rollRad) > 0.05) {
      const wedgeR = barLen * 0.92;
      ctx.save();
      ctx.fillStyle = 'rgba(21,128,86,0.18)';
      ctx.beginPath();
      ctx.moveTo(pivotX, snowY);
      if (tiltPositive) {
        ctx.arc(pivotX, snowY, wedgeR, Math.PI, Math.PI + rollRad, false);
      } else {
        ctx.arc(pivotX, snowY, wedgeR, 0, rollRad, true);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(pivotX, snowY);
    ctx.rotate(rollRad);
    const sx0 = tiltPositive ? -barLen : 0;
    ctx.fillStyle = skiCol;
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(sx0, -barThick, barLen, barThick, 2);
    ctx.fill();
    ctx.stroke();
    // Bright bottom biting steel edge dot
    ctx.fillStyle = isOutside ? '#34D399' : '#60A5FA';
    ctx.beginPath();
    ctx.arc(0, 0, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Subtle center marker
  ctx.fillStyle = '#475569';
  ctx.font = '700 9.5px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(isTransition ? '0°' : `${Math.round(Math.abs(signedEdge))}°`, x + w * 0.5, y + 11);
  ctx.restore();
}

// Rear chase-cam technical-drafting carving skier for Ch 02 External View
// Viewer watches from behind looking downhill (same left/right as Skier POV):
// screen-left = skier's LEFT, screen-right = skier's RIGHT.
function drawCarveExternalSkier(ctx, opts) {
  const {
    cx,
    snowY,
    signedEdge,
    headingVel,
    isTransition,
    rightIsOutside
  } = opts;

  const rearRollDeg = signedEdge; // right carve (signedEdge > 0) leans hips/knees screen-right (+X, CW roll)
  const rearRollRad = rearRollDeg * Math.PI / 180;
  const absRoll = Math.abs(rearRollRad);
  const absDeg = Math.abs(signedEdge);
  const sinR = Math.sin(rearRollRad);
  const cosR = Math.cos(rearRollRad);

  const kneeShift = sinR * 68;
  const hipShift = sinR * 102;
  const dropY = (1 - cosR) * 78;

  const hipY = snowY - 168 + dropY;
  const hipX = cx + hipShift;
  const shoulderX = cx + hipShift * 0.42; // counter-angulation keeps torso & shoulders balanced over outside ski
  const shoulderY = hipY - 76;
  const headX = shoulderX + hipShift * 0.06;
  const headY = shoulderY - 36;
  const stanceHalf = 46;
  const yawX = headingVel * 26; // moving right (+headingVel) points ski tips screen-right downhill

  // Ground contact shadow
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.13)';
  ctx.beginPath();
  ctx.ellipse(cx + kneeShift * 0.18, snowY + 8, 98, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 3D rolled twin skis seen from behind: tips point away downhill (upper), tails sit in foreground (lower)
  const drawSkiRear = (side) => {
    const isRightAnat = side > 0; // screen-left (-1) = anatomical LEFT; screen-right (+1) = anatomical RIGHT
    const isOutside = !isTransition && (isRightAnat === rightIsOutside);
    const edgeColor = isOutside ? '#158056' : '#2563A6';
    const sx = cx + side * stanceHalf + kneeShift * 0.14;
    const tipX = sx + yawX * 0.95;
    const tailX = sx - yawX * 0.72;
    const tipY = snowY - 34;
    const tailY = snowY + 14;

    // Cross-section roll width & edge drop (rear view: CW +rearRollRad drops screen-right edge, lifts screen-left edge)
    const halfW = 14;
    const dxW = halfW * Math.max(0.45, cosR);
    const dyW = halfW * 0.95 * sinR;
    const biteSide = sinR >= 0 ? 1 : -1;
    const liftSide = -biteSide;
    const baseThick = 4 + absRoll * 14;

    ctx.save();
    // Subtle dark lifted base / sidewall wedge underneath topsheet
    if (absDeg > 3) {
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(tipX + liftSide * dxW * 0.84, tipY + liftSide * dyW * 0.84);
      ctx.lineTo(tailX + liftSide * dxW, tailY + liftSide * dyW);
      ctx.lineTo(tailX + liftSide * dxW, tailY + liftSide * dyW + baseThick);
      ctx.lineTo(tipX + liftSide * dxW * 0.84, tipY + liftSide * dyW * 0.84 + baseThick * 0.72);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Subtle red upturned ski tip peeking ahead downhill
    ctx.fillStyle = '#DF4A26';
    ctx.beginPath();
    ctx.ellipse(tipX, tipY - 2, 6.2, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Main ski topsheet quad (wider at foreground tail, narrower toward distant downhill tip)
    const topGrad = ctx.createLinearGradient(tailX - dxW, tailY, tailX + dxW, tailY);
    topGrad.addColorStop(0, '#0F1C2E');
    topGrad.addColorStop(0.55, isOutside ? '#155E4B' : '#1E3A5F');
    topGrad.addColorStop(1, '#2563A6');
    ctx.fillStyle = topGrad;
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(tipX - dxW * 0.84, tipY - dyW * 0.84);
    ctx.lineTo(tipX + dxW * 0.84, tipY + dyW * 0.84);
    ctx.lineTo(tailX + dxW, tailY + dyW);
    ctx.lineTo(tailX - dxW, tailY - dyW);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crisp dark tail bumper bar at the foreground end of the ski
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(tailX - dxW * 0.86, tailY - dyW * 0.86);
    ctx.lineTo(tailX + dxW * 0.86, tailY + dyW * 0.86);
    ctx.stroke();

    // Glowing steel biting edge along the snow-contact edge (or flat full tail edge during transition)
    ctx.strokeStyle = isOutside ? '#34D399' : '#60A5FA';
    ctx.lineWidth = isOutside ? 4.4 : 2.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (isTransition) {
      ctx.moveTo(tailX - dxW, tailY);
      ctx.lineTo(tailX + dxW, tailY);
    } else {
      ctx.moveTo(tipX + biteSide * dxW * 0.84, tipY + biteSide * dyW * 0.84 + 1.5);
      ctx.lineTo(tailX + biteSide * dxW, tailY + biteSide * dyW + 1.5);
    }
    ctx.stroke();

    // Crisp outer glow aura on active outside biting edge
    if (isOutside) {
      ctx.strokeStyle = 'rgba(21,128,86,0.42)';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(tipX + biteSide * dxW * 0.84, tipY + biteSide * dyW * 0.84 + 2);
      ctx.lineTo(tailX + biteSide * dxW, tailY + biteSide * dyW + 2);
      ctx.stroke();
    }

    // On-snow edge-angle arc indicator directly on the foreground tail of the active outside ski
    if (isOutside && absDeg >= 5) {
      const pivotX = tailX + biteSide * (dxW + 2);
      const pivotY = tailY + 1;
      const arcR = 46;
      ctx.strokeStyle = 'rgba(100,116,139,0.75)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(pivotX - 8 * biteSide, pivotY);
      ctx.lineTo(pivotX + (sinR >= 0 ? -58 : 58), pivotY);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = 'rgba(21,128,86,0.20)';
      ctx.beginPath();
      ctx.moveTo(pivotX, pivotY);
      if (sinR >= 0) {
        ctx.arc(pivotX, pivotY, arcR, Math.PI, Math.PI + rearRollRad, false);
      } else {
        ctx.arc(pivotX, pivotY, arcR, 0, rearRollRad, true);
      }
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = edgeColor;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      if (sinR >= 0) {
        ctx.arc(pivotX, pivotY, arcR, Math.PI, Math.PI + rearRollRad, false);
      } else {
        ctx.arc(pivotX, pivotY, arcR, 0, rearRollRad, true);
      }
      ctx.stroke();

      // Readout hugging the angle arc (opens cleanly outward away from the skier)
      const lblX = pivotX + (sinR >= 0 ? -arcR - 22 : arcR + 22);
      const lblY = pivotY - 10 - Math.min(28, absDeg * 0.45);
      ctx.fillStyle = '#158056';
      ctx.font = '700 12px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${Math.round(absDeg)}°`, lblX, lblY);
    }

    ctx.restore();
    return { bootX: sx, bootY: snowY - 8, tailX, tailY, isOutside };
  };

  const sLeft = drawSkiRear(-1);  // screen-left = skier's LEFT
  const sRight = drawSkiRear(+1); // screen-right = skier's RIGHT

  // Arms & calm level poles drawn BEFORE torso so hands/poles tuck naturally forward (facing away)
  const drawArmRear = (side) => {
    const shX = shoulderX + side * 34;
    const shY = shoulderY + 8;
    const elX = shX + side * 27;
    const elY = shY + 42;
    const hX = shX + side * 46;
    const hY = shY + 40;
    const tipX = hX + side * 56 - sinR * 10;
    const tipY = snowY - 14 - absRoll * 14;

    ctx.save();
    // Pole shaft & basket trailing gently back/outward
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(hX, hY - 10);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.ellipse(tipX, tipY, 9.5, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Gloved hand (partially forward of torso)
    ctx.fillStyle = '#1E293B';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(hX, hY, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Sleeve outline & fill
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#142436';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(shX, shY); ctx.lineTo(elX, elY); ctx.lineTo(hX, hY);
    ctx.stroke();
    ctx.strokeStyle = '#F8FAFC';
    ctx.lineWidth = 17;
    ctx.beginPath();
    ctx.moveTo(shX, shY); ctx.lineTo(elX, elY); ctx.lineTo(hX, hY);
    ctx.stroke();
    ctx.restore();
  };
  drawArmRear(-1);
  drawArmRear(+1);

  // Legs (rear view ski pants + tilted ski boot heels & rear spoilers)
  const drawLegRear = (side, boot) => {
    const hSx = hipX + side * 19;
    const hSy = hipY + 8;
    const kX = cx + side * stanceHalf * 0.72 + kneeShift;
    const kY = (hSy + boot.bootY) * 0.5 + dropY * 0.14;
    const isOutside = boot.isOutside;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // Outer ink stroke
    ctx.strokeStyle = '#142436';
    ctx.lineWidth = 28;
    ctx.beginPath();
    ctx.moveTo(hSx, hSy);
    ctx.lineTo(kX, kY);
    ctx.lineTo(boot.bootX, boot.bootY - 16);
    ctx.stroke();
    // Pants fill (subtle tint highlight on loaded outside leg)
    ctx.strokeStyle = isOutside ? '#B8D6F0' : '#D4E1EE';
    ctx.lineWidth = 23;
    ctx.beginPath();
    ctx.moveTo(hSx, hSy);
    ctx.lineTo(kX, kY);
    ctx.lineTo(boot.bootX, boot.bootY - 16);
    ctx.stroke();
    // Subtle back-of-leg seam & knee bend crease
    ctx.strokeStyle = 'rgba(71,85,105,0.28)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(hSx, hSy + 8);
    ctx.lineTo(kX, kY);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(kX - 7, kY + 2);
    ctx.lineTo(kX + 7, kY + 2);
    ctx.stroke();

    // Tilted ski boot HEEL & rear spoiler matching rearRollRad
    ctx.save();
    ctx.translate(boot.bootX, boot.bootY - 8);
    ctx.rotate(rearRollRad * 0.78);
    // Upper boot cuff
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#142436';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(-14.5, -18, 29, 32, 8);
    ctx.fill();
    ctx.stroke();
    // Rear cuff power strap band
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.roundRect(-13.5, -14, 27, 7, 3);
    ctx.fill();
    // Molded heel cup & rear spine ridge
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.roundRect(-10, -3, 20, 14, 5);
    ctx.fill();
    // Binding heel-piece clamp highlight
    ctx.fillStyle = isOutside ? '#34D399' : '#94A3B8';
    ctx.beginPath();
    ctx.roundRect(-8, 8, 16, 5.5, 2.5);
    ctx.fill();
    ctx.restore();
    ctx.restore();
  };
  drawLegRear(-1, sLeft);
  drawLegRear(+1, sRight);

  // Torso (BACK of white ski jacket — shoulder yoke, back center seam, collar, no front zipper)
  const shoulderTiltY = sinR * 5;
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#142436';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(shoulderX - 38, shoulderY - shoulderTiltY);
  ctx.lineTo(shoulderX + 38, shoulderY + shoulderTiltY);
  ctx.lineTo(hipX + 30, hipY + 14);
  ctx.lineTo(hipX - 30, hipY + 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Slate upper-back shoulder yoke + folded jacket hood resting across upper back
  ctx.fillStyle = '#E2E8F0';
  ctx.beginPath();
  ctx.moveTo(shoulderX - 35, shoulderY + 2 - shoulderTiltY);
  ctx.lineTo(shoulderX + 35, shoulderY + 2 + shoulderTiltY);
  ctx.lineTo(shoulderX + 27, shoulderY + 25 + shoulderTiltY * 0.7);
  ctx.lineTo(shoulderX - 27, shoulderY + 25 - shoulderTiltY * 0.7);
  ctx.closePath();
  ctx.fill();

  // Folded ski-jacket hood draping down the upper back (instant rear-view silhouette cue)
  ctx.fillStyle = '#CBD5E1';
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(shoulderX - 20, shoulderY - 2);
  ctx.quadraticCurveTo(shoulderX, shoulderY + 24, shoulderX + 20, shoulderY - 2);
  ctx.quadraticCurveTo(shoulderX, shoulderY + 6, shoulderX - 20, shoulderY - 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Subtle back center panel seam & waist hem (no front zipper)
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(shoulderX, shoulderY + 20);
  ctx.lineTo(hipX, hipY + 12);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(hipX - 28, hipY + 6);
  ctx.lineTo(hipX + 28, hipY + 6);
  ctx.stroke();

  // Level-shoulders dashed reference line across shoulder blades when carving
  if (!isTransition && absDeg >= 8) {
    ctx.strokeStyle = '#0284C7';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(shoulderX - 50, shoulderY + 2);
    ctx.lineTo(shoulderX + 50, shoulderY + 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();

  // Helmet seen from BEHIND: smooth white dome, twin rear air vents, slim goggle strap + rear retainer clip
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#142436';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(headX, headY, 27, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Smooth lower rear occipital shell rim (curls naturally around the back of the head)
  ctx.fillStyle = '#E2E8F0';
  ctx.beginPath();
  ctx.arc(headX, headY, 25.4, Math.PI * 0.16, Math.PI * 0.84);
  ctx.quadraticCurveTo(headX, headY + 11, headX + 22.3, headY + 12.2);
  ctx.closePath();
  ctx.fill();

  // Twin sleek rear helmet air vents near upper crown
  ctx.fillStyle = '#94A3B8';
  ctx.beginPath();
  ctx.ellipse(headX - 8, headY - 12, 5.2, 2.2, -0.22, 0, Math.PI * 2);
  ctx.ellipse(headX + 8, headY - 12, 5.2, 2.2, 0.22, 0, Math.PI * 2);
  ctx.fill();

  // Slim dark goggle elastic strap wrapping around the back of the helmet
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.roundRect(headX - 26.2, headY + 1, 52.4, 5.5, 2.5);
  ctx.fill();

  // Centered rear goggle-strap retainer clip
  ctx.fillStyle = '#475569';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(headX - 5, headY - 1.5, 10, 10.5, 2.5);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  return {
    outsideSkiX: rightIsOutside ? sRight.tailX : sLeft.tailX,
    outsideSkiY: snowY + 10,
    hipX,
    hipY
  };
}

function renderCarvePov(stepDt, edge, outLoad, ph) {
  const c = document.getElementById('carvePovCanvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;

  const k = computeCarveKinematics(edge, outLoad, ph);
  const edgeNorm = edge / 50;
  const bob = Math.cos(k.theta * 2) * 3.5;
  const horizonY = 168 + bob * 0.4;

  // Traverse left <-> right genuinely across the straight ski course!
  const ampW = 0.42 + edgeNorm * 0.28;
  const lateralShift = k.latPos * ampW;
  const { proj } = drawPovWorld(ctx, W, H, {
    horizonY,
    vpX: W * 0.5,
    roll: 0,
    curve: 0,
    lateralShift,
    flowDist: ph * 2.5
  });

  // Twin continuous S-curve carved rails starting seamlessly from both ski tips
  const slopeH = H - horizonY + 64;
  const tipYRef = 316 + bob * 0.5;
  const z0 = Math.max(1.5, (slopeH * 0.66) / Math.max(60, tipYRef - horizonY));
  const scaleAtTip = 410 / z0;
  const bootShiftX = -k.turnCurv * (12 + 24 * edgeNorm);
  const tipYawX = k.headingVel * (24 + 28 * edgeNorm) + k.turnCurv * (10 + 16 * edgeNorm);
  const halfStanceW = 72 / scaleAtTip;
  const kWorld = Math.max(0.30, Math.min(0.75, 0.36 + (13.5 / k.maxRadius - 0.85) * 0.28));
  const maxBound = 1.38;

  const railL = [];
  const railR = [];
  const samples = 44;
  const maxLen = 10.5;
  const tipOffsetW0 = (bootShiftX * 0.45 + tipYawX) / scaleAtTip;
  for (let s = 0; s <= samples; s++) {
    const z = z0 + (s / samples) * maxLen;
    const tipDecay = Math.exp(-(z - z0) * 1.45);
    const xCenterW = ampW * Math.sin(k.theta + kWorld * (z - z0));
    const xTrackW = xCenterW + tipOffsetW0 * tipDecay;
    const xL = xTrackW - halfStanceW;
    const xR = xTrackW + halfStanceW;
    const cL = Math.max(-maxBound, Math.min(maxBound, xL));
    const cR = Math.max(-maxBound, Math.min(maxBound, xR));
    if (z > 14.8) break;
    railL.push({ pt: proj(cL, z), xCenterW });
    railR.push({ pt: proj(cR, z), xCenterW });
  }

  ctx.save();
  // Translucent ribbon between twin carved rails
  if (railL.length > 1 && railR.length > 1) {
    ctx.fillStyle = k.isTransition ? 'rgba(37,99,166,0.08)' : 'rgba(21,128,86,0.10)';
    ctx.beginPath();
    railL.forEach((o, idx) => (idx === 0 ? ctx.moveTo(o.pt.x, o.pt.y) : ctx.lineTo(o.pt.x, o.pt.y)));
    for (let i = railR.length - 1; i >= 0; i--) ctx.lineTo(railR[i].pt.x, railR[i].pt.y);
    ctx.closePath();
    ctx.fill();
  }

  // Segment-colored twin rails matching which ski is outside in each half of the S-curve ahead
  const drawSegRail = (arr, isRightRail) => {
    for (let i = 1; i < arr.length; i++) {
      const p0 = arr[i - 1].pt;
      const p1 = arr[i].pt;
      const segCurv = -arr[i].xCenterW; // <0 left carve (right outside), >0 right carve (left outside)
      const segFlat = Math.abs(segCurv) < 0.08;
      const segOutside = !segFlat && ((segCurv <= 0) === isRightRail);
      ctx.strokeStyle = segOutside ? '#158056' : '#2563A6';
      ctx.globalAlpha = segOutside ? 0.78 : 0.48;
      ctx.lineWidth = segOutside ? 4.4 : 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
    }
  };
  drawSegRail(railL, false);
  drawSegRail(railR, true);

  // Crisp arrowhead at tip of primary active rail
  const leadRail = k.rightIsOutside ? railR : railL;
  if (leadRail.length >= 6) {
    const idx = Math.min(leadRail.length - 1, 14);
    const endPt = leadRail[idx].pt;
    const prevPt = leadRail[idx - 1].pt;
    const ang = Math.atan2(endPt.y - prevPt.y, endPt.x - prevPt.x);
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = k.isTransition ? '#2563A6' : '#158056';
    ctx.beginPath();
    ctx.moveTo(endPt.x + Math.cos(ang) * 7, endPt.y + Math.sin(ang) * 7);
    ctx.lineTo(endPt.x + Math.cos(ang + 2.5) * 9, endPt.y + Math.sin(ang + 2.5) * 9);
    ctx.lineTo(endPt.x + Math.cos(ang - 2.5) * 9, endPt.y + Math.sin(ang - 2.5) * 9);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // 3D rolled skis in POV showing topsheet narrowing, lifted sidewall bevel, and biting steel edge
  const povRollRad = k.signedEdge * Math.PI / 180;
  const sinE = Math.sin(povRollRad);
  const absSin = Math.abs(sinE);
  const cosE = Math.cos(povRollRad);

  const drawCarveSki = (side) => {
    const isOutside = !k.isTransition && ((side > 0) === k.rightIsOutside);
    const baseX = W * 0.5 + side * 118 + bootShiftX;
    const tipX = W * 0.5 + side * 72 + bootShiftX * 0.45 + tipYawX;
    const tipY = 316 + bob * 0.5;
    const baseY = H + 10;
    const bw = 36, tw = 19;

    const widthScale = Math.max(0.46, cosE);
    const bLx = baseX - bw * widthScale;
    const bRx = baseX + bw * widthScale;
    const tLx = tipX - tw * widthScale;
    const tRx = tipX + tw * widthScale;
    // Negative sinE = left edge pressed down into snow, right edge lifted up
    const bLy = baseY + (sinE < 0 ? 4 : -bw * 1.45 * absSin);
    const bRy = baseY + (sinE > 0 ? 4 : -bw * 1.45 * absSin);
    const tLy = tipY + (sinE < 0 ? 3 : -tw * 1.45 * absSin);
    const tRy = tipY + (sinE > 0 ? 3 : -tw * 1.45 * absSin);
    const apexX = (tLx + tRx) * 0.5 + (tipYawX * 0.16);
    const apexY = (tLy + tRy) * 0.5 - 22;

    const biteLeft = sinE <= 0;
    const bxEdge = biteLeft ? bLx : bRx, byEdge = biteLeft ? bLy : bRy;
    const txEdge = biteLeft ? tLx : tRx, tyEdge = biteLeft ? tLy : tRy;
    const lxLift = biteLeft ? bRx : bLx, lyLift = biteLeft ? bRy : bLy;
    const tlLift = biteLeft ? tRx : tLx, tlLiftY = biteLeft ? tRy : tLy;

    // Snow drop-shadow under the lifted side of the ski
    if (!k.isTransition && absSin > 0.06) {
      const shOff = (biteLeft ? 1 : -1) * (8 + 18 * absSin);
      ctx.save();
      ctx.fillStyle = `rgba(15,23,42,${0.10 + 0.12 * absSin})`;
      ctx.beginPath();
      ctx.moveTo(bxEdge, byEdge + 4);
      ctx.lineTo(txEdge, tyEdge + 4);
      ctx.lineTo(tlLift + shOff, Math.max(tyEdge + 4, tlLiftY + 12));
      ctx.lineTo(lxLift + shOff, Math.max(byEdge + 4, lyLift + 16));
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Visible 3D sidewall / base thickness bevel along the lifted edge
    if (absSin > 0.04) {
      const bevelH = 6 + 14 * absSin;
      ctx.save();
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(lxLift, lyLift);
      ctx.lineTo(tlLift, tlLiftY);
      ctx.lineTo(tlLift, tlLiftY + bevelH * 0.65);
      ctx.lineTo(lxLift, lyLift + bevelH);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Glowing biting steel edge groove pressed into snow
    ctx.save();
    ctx.strokeStyle = isOutside ? '#158056' : '#2563A6';
    ctx.lineWidth = isOutside ? 6.8 : (k.isTransition ? 2.6 : 3.8);
    ctx.globalAlpha = isOutside ? 0.85 : 0.48;
    ctx.beginPath();
    if (k.isTransition) {
      ctx.moveTo(bLx, bLy + 2); ctx.lineTo(tLx, tLy + 2);
      ctx.moveTo(bRx, bRy + 2); ctx.lineTo(tRx, tRy + 2);
    } else {
      ctx.moveTo(bxEdge, byEdge + 3);
      ctx.lineTo(txEdge, tyEdge + 3);
    }
    ctx.stroke();
    ctx.restore();

    // Ski topsheet body
    ctx.save();
    const grad = ctx.createLinearGradient(bLx, baseY, bRx, baseY);
    grad.addColorStop(0, '#0F1C2E');
    grad.addColorStop(0.55, isOutside ? '#155E4B' : '#1B365D');
    grad.addColorStop(1, '#2563A6');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(bLx, bLy);
    ctx.lineTo(tLx, tLy);
    ctx.quadraticCurveTo(tLx + (apexX - tLx) * 0.28, apexY + 2, apexX, apexY);
    ctx.quadraticCurveTo(tRx + (apexX - tRx) * 0.28, apexY + 2, tRx, tRy);
    ctx.lineTo(bRx, bRy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Center stripe
    ctx.strokeStyle = 'rgba(255,255,255,0.88)';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo((bLx + bRx) * 0.5, (bLy + bRy) * 0.5);
    ctx.lineTo((tLx + tRx) * 0.5, (tLy + tRy) * 0.5 + 4);
    ctx.stroke();
    ctx.restore();

    return { bxEdge, byEdge, txEdge, tyEdge, isOutside, baseX, tipX, tipY };
  };

  const sL = drawCarveSki(-1);
  const sR = drawCarveSki(+1);
  const outSki = k.rightIsOutside ? sR : sL;

  // Carving snow mist erupting off active outside edge ONLY while carving
  stepParticles(carvePovParticles, stepDt, () => {
    if (!k.isTransition && k.liveEdgeAbs > 6 && carvePovParticles.length < 60 && Math.random() < 0.72) {
      const u = 0.15 + Math.random() * 0.65;
      const outDir = k.signedEdge < 0 ? 1 : -1;
      const pwr = 0.45 + (k.liveEdgeAbs / 50) * 1.1;
      carvePovParticles.push({
        x: outSki.txEdge + (outSki.bxEdge - outSki.txEdge) * u,
        y: outSki.tyEdge + (outSki.byEdge - outSki.tyEdge) * u,
        vx: outDir * (60 + Math.random() * 110) * pwr,
        vy: (-70 - Math.random() * 88) * pwr,
        g: 230, r: 2 + Math.random() * 3.8, life: 1, decay: 1.4,
        color: '#E2ECF7', stroke: 'rgba(51,65,85,0.42)'
      });
    }
  }, ctx);

  // Dynamic callout pills
  if (k.isTransition || k.liveEdgeAbs < 6) {
    drawPillCanvas(ctx, W * 0.5, 114, t('切替：板をフラット（0°）にして逆エッジへ', 'Switch: Flatten skis (0°) onto new edges'), '#2563A6', 'center', 14.5);
    drawPillCanvas(ctx, W * 0.5, 412, t('両足フラット 50 / 50', 'Balanced Flat 50 / 50'), '#2563A6', 'center', 14.8);
  } else {
    drawPillCanvas(ctx, W * 0.5, 114, t('くびれがレールを描き自動旋回', 'Sidecut rail carves smoothly'), '#2563A6', 'center', 14.8);
    const lblX = k.rightIsOutside ? 690 : 270;
    drawPillCanvas(ctx, lblX, 408, t(`外足荷重 ${k.liveOutLoad}%（しなり）`, `Outside ${k.liveOutLoad}% (Flex)`), '#158056', 'center', 14.8);
  }

  drawComPovHand(ctx, 84, H - 46 + bob, -1, { warning: false });
  drawComPovHand(ctx, W - 84, H - 46 - bob, 1, { warning: false });

  drawPillCanvas(ctx, 20, 32, t('スキーヤー目線（カービング）', 'Skier POV (Carving)'), '#2563A6', 'left', 15, 'rgba(255,255,255,0.94)');

  // Top-right HUD card with live changing edge angle & cross-section tilt graphic
  const ix = 684, iy = 16, iw = 258, ih = 122;
  const edgeDirLabel = k.isTransition
    ? t('フラット 0°', 'Flat 0°')
    : k.signedEdge < 0
      ? t(`左エッジ ${Math.round(k.liveEdgeAbs)}°`, `L Edge ${Math.round(k.liveEdgeAbs)}°`)
      : t(`右エッジ ${Math.round(k.liveEdgeAbs)}°`, `R Edge ${Math.round(k.liveEdgeAbs)}°`);
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.strokeStyle = k.isTransition ? '#2563A6' : '#158056';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(ix, iy, iw, ih, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = k.isTransition ? '#2563A6' : '#142436';
  ctx.font = '700 13.5px "JetBrains Mono", "Noto Sans JP", sans-serif';
  ctx.textAlign = 'left'; ctx.fillText(edgeDirLabel, ix + 14, iy + 25);
  ctx.fillStyle = '#158056'; ctx.textAlign = 'right'; ctx.fillText(`R ≈ ${k.maxRadius.toFixed(1)}m`, ix + iw - 14, iy + 25);
  drawEdgeCrossSectionMini(ctx, ix + 14, iy + 34, 118, 52, povRollRad, k.signedEdge, k.isTransition, k.rightIsOutside, false);
  ctx.fillStyle = '#142436'; ctx.font = '700 13px "JetBrains Mono", "Noto Sans JP", sans-serif';
  ctx.textAlign = 'left'; ctx.fillText(t(`外足 ${k.liveOutLoad}%`, `Out ${k.liveOutLoad}%`), ix + 142, iy + 54);
  ctx.fillStyle = '#2563A6'; ctx.fillText(t(`内足 ${k.liveInLoad}%`, `In ${k.liveInLoad}%`), ix + 142, iy + 76);
  ctx.fillStyle = '#64748B'; ctx.font = '700 11.5px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
  ctx.fillText(t(`最大 ${edge}° · 目線は水平`, `Max ${edge}° · Eyes level`), ix + 14, iy + 109);
  ctx.restore();
}

function renderCarve(dt) {
  const stepDt = state.carvePlaying ? dt : 0;
  if (stepDt > 0) state.carvePhase += stepDt;
  const edge = Number(document.getElementById('carveEdgeRange').value);
  const outLoad = Number(document.getElementById('outsideLoadRange').value);
  const ph = state.carvePhase;
  const k = computeCarveKinematics(edge, outLoad, ph);

  const c = document.getElementById('carveCanvas');
  if (c && state.carveView !== 'pov') {
    const ctx = c.getContext('2d');
    const W = c.width, H = c.height;
    const horizonY = 308;
    const snowY = 408;

    // Technical-drafting downhill chase-cam sky, alpine ridge, and groomed piste
    const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
    sky.addColorStop(0, '#FFFFFF');
    sky.addColorStop(1, '#F2F7FC');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, horizonY);

    ctx.save();
    const ridgeShift = -k.latPos * 16;
    ctx.strokeStyle = 'rgba(100,116,139,0.24)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-40 + ridgeShift, horizonY - 72);
    ctx.lineTo(130 + ridgeShift, horizonY - 156);
    ctx.lineTo(280 + ridgeShift, horizonY - 96);
    ctx.lineTo(470 + ridgeShift, horizonY - 188);
    ctx.lineTo(660 + ridgeShift, horizonY - 112);
    ctx.lineTo(830 + ridgeShift, horizonY - 166);
    ctx.lineTo(1000 + ridgeShift, horizonY - 80);
    ctx.stroke();
    ctx.restore();

    const sg = ctx.createLinearGradient(0, horizonY, 0, H);
    sg.addColorStop(0, '#F8FBFF');
    sg.addColorStop(1, '#E6EEF7');
    ctx.fillStyle = sg;
    ctx.fillRect(0, horizonY, W, H - horizonY);

    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, horizonY); ctx.lineTo(W, horizonY); ctx.stroke();

    // Subtle converging downhill piste edges, poles, and downward-flowing snow dashes
    ctx.save();
    const vpX = W * 0.5;
    ctx.strokeStyle = 'rgba(148,163,184,0.34)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.moveTo(vpX - 165, horizonY); ctx.lineTo(26, H);
    ctx.moveTo(vpX + 165, horizonY); ctx.lineTo(W - 26, H);
    ctx.stroke();
    ctx.setLineDash([]);

    const flow = (ph * 1.15) % 1;
    for (let i = 0; i < 6; i++) {
      const f = (i + flow) / 6;
      const depth = Math.pow(f, 1.7);
      const py = horizonY + 8 + depth * (H - horizonY - 10);
      const halfSpan = 165 + depth * (vpX - 26 - 165);
      const poleH = 8 + depth * 22;
      const col = i % 2 === 0 ? 'rgba(37,99,166,0.45)' : 'rgba(223,74,38,0.42)';
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.6 + depth * 1.4;
      [-1, 1].forEach((side) => {
        const px = vpX + side * halfSpan;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px, py - poleH);
        ctx.stroke();
      });
      // Subtle snow speed dashes flowing toward viewer
      ctx.strokeStyle = 'rgba(71,85,105,0.16)';
      ctx.lineWidth = 1.2 + depth * 0.6;
      const dashW = 14 + depth * 26;
      [-0.55, 0, 0.55].forEach((lane) => {
        const dx = vpX + lane * halfSpan * 1.15;
        ctx.beginPath();
        ctx.moveTo(dx - dashW * 0.5, py);
        ctx.lineTo(dx + dashW * 0.5, py);
        ctx.stroke();
      });
    }
    ctx.restore();

    // Real S-curve lateral sweep across slope (rear view: screen-left = LEFT side of piste, matches POV!)
    const ampX = 115 + (edge / 50) * 95;
    const skierX = W * 0.5 + k.latPos * ampX;
    const rearRollRad = k.signedEdge * Math.PI / 180;
    const kneeShift = Math.sin(rearRollRad) * 68;
    const yawX = k.headingVel * 26;
    const tipMidOff = kneeShift * 0.14 + yawX * 0.95;
    const tailMidOff = kneeShift * 0.14 - yawX * 0.72;

    // Subtle dashed S-curve path continuing AHEAD downhill from ski tips toward horizon
    const aheadSteps = 28;
    const aheadSpan = 1.7 + (edge / 50) * 1.1;
    ctx.save();
    ctx.strokeStyle = 'rgba(37,99,166,0.22)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    [-46, 46].forEach((sideOffset) => {
      ctx.beginPath();
      for (let i = 0; i <= aheadSteps; i++) {
        const u = i / aheadSteps;
        const thetaAhead = k.theta + u * aheadSpan;
        const p = Math.max(0.24, 1 - 0.76 * Math.pow(u, 0.85));
        const y = (snowY - 34) - ((snowY - 34) - (horizonY + 8)) * Math.pow(u, 0.88);
        const decay = Math.exp(-u * 5.0);
        const x = W * 0.5 + Math.sin(thetaAhead) * ampX * p + tipMidOff * decay + sideOffset * p;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    });
    ctx.setLineDash([]);
    ctx.restore();

    // Bold continuous twin S-curve carved snow rails trailing BEHIND the ski tails into the foreground
    const trackSteps = 44;
    const backSpan = 1.55 + (edge / 50) * 1.1;
    const buildBackTrack = (sideOffset) => {
      const pts = [];
      for (let i = 0; i <= trackSteps; i++) {
        const u = i / trackSteps;
        const thetaBack = k.theta - u * backSpan;
        const p = 1 + 0.55 * Math.pow(u, 1.3);
        const y = (snowY + 14) + (H + 14 - (snowY + 14)) * Math.pow(u, 1.08);
        const decay = Math.exp(-u * 5.0);
        const x = W * 0.5 + Math.sin(thetaBack) * ampX * p + tailMidOff * decay + sideOffset * p;
        const segSignedEdge = -Math.sin(thetaBack) * edge;
        pts.push({ x, y, segSignedEdge });
      }
      return pts;
    };
    const trLeft = buildBackTrack(-46);  // screen-left ski track (anatomical LEFT)
    const trRight = buildBackTrack(+46); // screen-right ski track (anatomical RIGHT)

    ctx.save();
    // Translucent ribbon between twin carved rails
    ctx.fillStyle = k.isTransition ? 'rgba(37,99,166,0.08)' : 'rgba(21,128,86,0.10)';
    ctx.beginPath();
    trLeft.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
    for (let i = trRight.length - 1; i >= 0; i--) ctx.lineTo(trRight[i].x, trRight[i].y);
    ctx.closePath();
    ctx.fill();

    const strokeTrack = (arr, isRightAnat) => {
      for (let i = 1; i < arr.length; i++) {
        const segEdge = arr[i].segSignedEdge;
        const segFlat = Math.abs(segEdge) < 3.5;
        const isOut = !segFlat && ((segEdge <= 0) === isRightAnat);
        ctx.strokeStyle = isOut ? 'rgba(21,128,86,0.72)' : 'rgba(37,99,166,0.45)';
        ctx.lineWidth = isOut ? 5.0 : 3.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(arr[i - 1].x, arr[i - 1].y);
        ctx.lineTo(arr[i].x, arr[i].y);
        ctx.stroke();
      }
    };
    strokeTrack(trLeft, false);
    strokeTrack(trRight, true);
    ctx.restore();

    const sk = drawCarveExternalSkier(ctx, {
      cx: skierX,
      snowY,
      signedEdge: k.signedEdge,
      headingVel: k.headingVel,
      isTransition: k.isTransition,
      rightIsOutside: k.rightIsOutside
    });

    // Snow spray erupting off the active outside ski ONLY while carving (matches POV outward direction)
    stepParticles(carveParticles, stepDt, () => {
      if (state.carvePlaying && !k.isTransition && k.liveEdgeAbs > 6 && carveParticles.length < 95 && Math.random() < 0.88) {
        const outDirScreen = k.signedEdge < 0 ? 1 : -1; // left carve -> spray flies right (outward)
        const pwr = 0.45 + (k.liveEdgeAbs / 50) * 1.15;
        carveParticles.push({
          x: sk.outsideSkiX + outDirScreen * (8 + Math.random() * 14),
          y: sk.outsideSkiY + Math.random() * 10,
          vx: outDirScreen * (85 + Math.random() * 135) * pwr,
          vy: (-95 - Math.random() * 125) * pwr,
          g: 250, r: 2 + Math.random() * 4.2,
          life: 1, decay: 1.25, color: '#E2ECF7', stroke: 'rgba(51,65,85,0.4)'
        });
      }
    }, ctx);

    drawPillCanvas(ctx, 20, 32, t('後ろから（Sターン＆エッジ角変化）', 'Rear View (S-Turn & Live Edge)'), '#142436', 'left', 14.5, 'rgba(255,255,255,0.95)');

    // Top-right HUD card with live turn phase, cross-section ski tilt (exact same orientation as POV!), and live load split
    const ix = 684, iy = 16, iw = 258, ih = 122;
    const turnLabel = k.isTransition
      ? t('切替フラット', 'Flat Switch')
      : k.signedEdge < 0
        ? t('左ターン', 'Left Turn')
        : t('右ターン', 'Right Turn');
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.strokeStyle = k.isTransition ? '#2563A6' : '#158056';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(ix, iy, iw, ih, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = k.isTransition ? '#2563A6' : '#142436';
    ctx.font = '700 13.5px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
    ctx.textAlign = 'left'; ctx.fillText(turnLabel, ix + 14, iy + 25);
    ctx.fillStyle = '#158056'; ctx.font = '700 13.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'right'; ctx.fillText(`R ≈ ${k.maxRadius.toFixed(1)}m`, ix + iw - 14, iy + 25);
    drawEdgeCrossSectionMini(ctx, ix + 14, iy + 34, 118, 52, rearRollRad, k.signedEdge, k.isTransition, k.rightIsOutside, false);
    ctx.fillStyle = '#142436'; ctx.font = '700 15px "JetBrains Mono", monospace';
    ctx.textAlign = 'left'; ctx.fillText(k.isTransition ? '0°' : `${Math.round(k.liveEdgeAbs)}°`, ix + 144, iy + 58);
    ctx.fillStyle = '#64748B'; ctx.font = '700 11.5px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
    ctx.fillText(t(`最大 ${edge}°`, `Max ${edge}°`), ix + 144, iy + 78);
    ctx.fillStyle = '#142436'; ctx.font = '700 12.2px "JetBrains Mono", "Noto Sans JP", sans-serif';
    ctx.fillText(t(`外足 ${k.liveOutLoad}% / 内足 ${k.liveInLoad}%`, `Out ${k.liveOutLoad}% / In ${k.liveInLoad}%`), ix + 14, iy + 109);
    ctx.restore();

    // Dynamic load callout pills tracking active outside vs inside skis (left/right matched to rear view)
    const clampX = (val) => Math.max(140, Math.min(820, val));
    if (k.isTransition || k.liveEdgeAbs < 6) {
      drawPillCanvas(ctx, W * 0.5, 496, t('切替：板をフラット（0°）にして両足 50 / 50', 'Switch: Flatten skis (0°) — balanced 50 / 50'), '#2563A6', 'center', 15);
    } else {
      const outLblX = clampX(skierX + (k.rightIsOutside ? 185 : -185));
      const inLblX = clampX(skierX + (k.rightIsOutside ? -185 : 185));
      drawPillCanvas(ctx, outLblX, 252, t(`外足荷重 ${k.liveOutLoad}%`, `Outside ${k.liveOutLoad}%`), '#158056', 'center', 16);
      drawPillCanvas(ctx, inLblX, 338, t(`内足 ${k.liveInLoad}%`, `Inside ${k.liveInLoad}%`), '#2563A6', 'center', 15.5);
    }
  }

  if (state.carveView !== 'ext') {
    renderCarvePov(stepDt, edge, outLoad, ph);
  }

  const svg = document.getElementById('carveSvg');
  const bend = 8 + (edge / 50) * 44 * (outLoad / 75);
  const tPos = (Math.sin(ph * 0.9) + 1) / 2;
  const p0x = 240, p0y = 175;
  const pcx = 240 + 130 + bend * 1.15, pcy = 100;
  const p2x = 240, p2y = 25;
  const mt = 1 - tPos;
  const sx = mt * mt * p0x + 2 * mt * tPos * pcx + tPos * tPos * p2x;
  const sy = mt * mt * p0y + 2 * mt * tPos * pcy + tPos * tPos * p2y;

  const flexDrop = Math.min(24, bend * 0.44);
  svg.innerHTML = `
    <defs>
      <linearGradient id="skiGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#DCE5F0"/>
        <stop offset="50%" stop-color="#F8FAFC"/>
        <stop offset="100%" stop-color="#CBD5E1"/>
      </linearGradient>
    </defs>
    <text x="104" y="20" fill="#334155" font-size="11.5" font-weight="700" text-anchor="middle">${t('くびれ形状', 'Hourglass Sidecut')}</text>
    <path d="M84,32 C98,80 98,120 84,166 L124,166 C110,120 110,80 124,32 Z" fill="url(#skiGrad)" stroke="#142436" stroke-width="2.2"/>
    <line x1="90" y1="99" x2="118" y2="99" stroke="#DF4A26" stroke-width="2"/>
    <rect x="66" y="102" width="76" height="16" rx="4" fill="rgba(255,255,255,0.92)"/>
    <text x="104" y="114" fill="#DF4A26" font-size="9.5" font-weight="700" text-anchor="middle">${t('中央が細い', 'Waist')}</text>
    <line x1="42" y1="189" x2="166" y2="189" stroke="#CBD5E1" stroke-width="1.5" stroke-dasharray="4 3"/>
    <line x1="104" y1="168" x2="104" y2="${(174 + flexDrop * 0.48).toFixed(1)}" stroke="#DF4A26" stroke-width="1.8"/>
    <polygon points="104,${(176 + flexDrop * 0.48).toFixed(1)} 100,${(171 + flexDrop * 0.48).toFixed(1)} 108,${(171 + flexDrop * 0.48).toFixed(1)}" fill="#DF4A26"/>
    <path d="M48,174 Q104,${(174 + flexDrop).toFixed(1)} 160,174" fill="none" stroke="#158056" stroke-width="3.2" stroke-linecap="round"/>
    <line x1="196" y1="12" x2="196" y2="188" stroke="#E2E8F0" stroke-width="1.5"/>
    <text x="334" y="20" fill="#334155" font-size="11.5" font-weight="700" text-anchor="middle">${t('エッジが描く円弧レール', 'Carved Snow Rail Arc')}</text>
    <line x1="240" y1="25" x2="240" y2="175" stroke="#CBD5E1" stroke-width="2" stroke-dasharray="5 5"/>
    <path d="M${p0x},${p0y} Q${pcx},${pcy} ${p2x},${p2y}" fill="none" stroke="#2563A6" stroke-width="3"/>
    <path d="M${p0x + 12},${p0y} Q${pcx + 12},${pcy} ${p2x + 12},${p2y}" fill="none" stroke="#158056" stroke-width="3.5"/>
    <circle cx="${sx + 6}" cy="${sy}" r="8" fill="#DF4A26" stroke="#FFFFFF" stroke-width="2"/>
  `;
}

/* ================= 02B: CARVING VS SKIDDING (LIVING CANVAS) ================= */
const csParticlesL = [];
const csParticlesR = [];

function toggleCarveSkidPlay() {
  state.carveSkidPlaying = !state.carveSkidPlaying;
  updatePlayButtons();
}

function setCarveSkidMode(mode) {
  state.carveSkidMode = mode;
  const slider = document.getElementById('carveSkidDriftRange');
  if (mode === 'carve') {
    slider.value = '0';
  } else if (mode === 'skid') {
    if (Number(slider.value) < 15) slider.value = '28';
  } else if (mode === 'compare') {
    if (Number(slider.value) === 0) slider.value = '28';
  }
  document.getElementById('csCompareBtn').className = 'pill-btn' + (mode === 'compare' ? ' active-primary' : '');
  document.getElementById('csCarveBtn').className = 'pill-btn' + (mode === 'carve' ? ' active-ideal' : '');
  document.getElementById('csSkidBtn').className = 'pill-btn' + (mode === 'skid' ? ' active-warn' : '');
  csParticlesL.length = 0;
  csParticlesR.length = 0;
  updateCarveSkid();
}

function onCarveSkidSlider() {
  const drift = Number(document.getElementById('carveSkidDriftRange').value);
  state.carveSkidDrift = drift;
  if (state.carveSkidMode !== 'compare') {
    document.getElementById('csCompareBtn').className = 'pill-btn';
    document.getElementById('csCarveBtn').className = 'pill-btn' + (drift <= 4 ? ' active-ideal' : '');
    document.getElementById('csSkidBtn').className = 'pill-btn' + (drift > 4 ? ' active-warn' : '');
  }
  updateCarveSkid();
}

function updateCarveSkid() {
  const slider = document.getElementById('carveSkidDriftRange');
  if (!slider) return;
  const drift = Number(slider.value);
  state.carveSkidDrift = drift;
  document.getElementById('carveSkidDriftVal').textContent = `${drift}°`;

  const lbl = document.getElementById('carveSkidSliderLabel');
  if (lbl) {
    lbl.textContent = state.carveSkidMode === 'compare'
      ? t('スキッディング側のズレ角 β', 'Skidding Drift Angle β')
      : t('ズレ角 β（0° カーブ ⇄ 40° 強スキッド）', 'Drift Angle β (0° Carve ⇄ 40° Hard Skid)');
  }

  const rad = drift * Math.PI / 180;
  const speedPct = Math.max(32, Math.min(96, Math.round(96 - Math.sin(rad) * 92)));
  const brakePct = Math.max(4, Math.min(88, Math.round(4 + Math.sin(rad) * 128)));

  document.getElementById('csSpeedPct').textContent = `${speedPct}%`;
  document.getElementById('csSpeedBar').style.width = `${speedPct}%`;
  document.getElementById('csBrakePct').textContent = `${brakePct}%`;
  document.getElementById('csBrakeBar').style.width = `${brakePct}%`;

  const tag = document.getElementById('carveSkidTypeTag');
  const trackVal = document.getElementById('csTrackVal');
  const useVal = document.getElementById('csUseVal');

  if (drift <= 4) {
    tag.className = 'tag tag-ideal';
    tag.textContent = t('純カービング', 'Pure Carving');
    trackVal.textContent = t('2本の細いレール線', '2 Thin Rail Lines');
    useVal.textContent = t('広い整地・緩〜中斜面', 'Wide Groomers');
  } else if (drift <= 16) {
    tag.className = 'tag tag-primary';
    tag.textContent = t('ハイブリッド（半ズレ・カーブ寄り）', 'Hybrid (Light Drift)');
    trackVal.textContent = t('やや幅のあるカーブ痕', 'Slightly Widened Arc');
    useVal.textContent = t('中斜面の快適クルージング', 'All-Round Cruising');
  } else if (drift <= 30) {
    tag.className = 'tag tag-warn';
    tag.textContent = t('コントロール・スキッディング', 'Controlled Skidding');
    trackVal.textContent = t('幅広い帯状の削り跡', 'Wide Brushed Band');
    useVal.textContent = t('速度制御・中〜急斜面', 'Speed Control / Steeps');
  } else {
    tag.className = 'tag tag-danger';
    tag.textContent = t('強ブレーキ・スキッディング', 'Heavy Braking Skid');
    trackVal.textContent = t('雪を強く削る広い帯', 'Deep Scraped Swath');
    useVal.textContent = t('急停止・急斜面・混雑時', 'Hard Braking / Narrow');
  }

  renderCarveSkid(0);
}

function drawMiniSkiTopDown(ctx, cx, cy, skiAng, skiLen, halfW, waistW, edgeColor, isSkid) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(skiAng);
  const hl = skiLen / 2;
  // Hourglass sidecut ski silhouette (+x is tip, -x is tail)
  ctx.beginPath();
  ctx.moveTo(hl, 0);
  ctx.quadraticCurveTo(hl - 6, -halfW, hl - 16, -halfW);
  ctx.quadraticCurveTo(0, -waistW, -hl + 10, -halfW * 0.9);
  ctx.lineTo(-hl, -halfW * 0.72);
  ctx.lineTo(-hl, halfW * 0.72);
  ctx.lineTo(-hl + 10, halfW * 0.9);
  ctx.quadraticCurveTo(0, waistW, hl - 16, halfW);
  ctx.quadraticCurveTo(hl - 6, halfW, hl, 0);
  ctx.closePath();

  ctx.fillStyle = '#F8FAFC';
  ctx.fill();
  ctx.lineWidth = 1.9;
  ctx.strokeStyle = '#142436';
  ctx.stroke();

  // Active biting edge highlight along inside-of-turn edge (+y side)
  ctx.strokeStyle = edgeColor;
  ctx.lineWidth = isSkid ? 3.2 : 3.0;
  ctx.beginPath();
  ctx.moveTo(hl - 10, halfW * 0.92);
  ctx.quadraticCurveTo(0, waistW * 1.02, -hl + 8, halfW * 0.85);
  ctx.stroke();

  // Boot & binding block
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.roundRect(-11, -waistW * 0.72, 22, waistW * 1.44, 3);
  ctx.fill();
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(-3, -waistW * 0.45, 6, waistW * 0.9);

  ctx.restore();
}

function drawSnowCrossSectionInset(ctx, bx, by, bw, bh, driftDeg) {
  const isPure = driftDeg <= 4;
  const ratio = Math.min(1, driftDeg / 40);
  // Pure carve: high edge angle (42°); gentle drift: flatter (32°→24°); hard braking skid: steep edge + drift (24°→40°)
  const edgeAngle = isPure
    ? 42
    : (driftDeg <= 24 ? 32 - (driftDeg / 24) * 8 : 24 + ((driftDeg - 24) / 16) * 16);
  const accent = isPure ? '#158056' : (driftDeg <= 16 ? '#2563A6' : '#DF4A26');

  ctx.save();
  // Card background
  ctx.fillStyle = 'rgba(255,255,255,0.94)';
  ctx.strokeStyle = isPure ? 'rgba(21,128,86,0.45)' : 'rgba(223,74,38,0.45)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 10);
  ctx.fill();
  ctx.stroke();

  // Title
  ctx.fillStyle = '#334155';
  ctx.font = '700 12px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(t('雪面断面イメージ', 'Snow Cross-Section'), bx + 12, by + 20);

  // Edge angle readout
  ctx.fillStyle = accent;
  ctx.font = '700 11.5px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`α ≈ ${Math.round(edgeAngle)}°`, bx + bw - 12, by + 20);

  const snowY = by + bh * 0.68;
  const cx = bx + bw * 0.45;

  // Snow body fill
  ctx.fillStyle = '#E6EEF8';
  ctx.fillRect(bx + 10, snowY, bw - 20, by + bh - snowY - 26);

  // Snow surface groove / flat line
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  if (isPure) {
    // Sharp narrow V-notch groove directly under left biting edge (cx - 14)
    ctx.moveTo(bx + 10, snowY);
    ctx.lineTo(cx - 22, snowY);
    ctx.lineTo(cx - 14, snowY + 13);
    ctx.lineTo(cx - 4, snowY);
    ctx.lineTo(bx + bw - 10, snowY);
  } else {
    // Scraped flat channel behind '/' base + pushed snow mound on right
    const moundH = 6 + ratio * 15;
    ctx.moveTo(bx + 10, snowY);
    ctx.lineTo(cx - 24, snowY);
    ctx.lineTo(cx + 12, snowY + 5);
    ctx.quadraticCurveTo(cx + 28, snowY - moundH, cx + 48, snowY);
    ctx.lineTo(bx + bw - 10, snowY);
    // Fill snow mound
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
  }
  ctx.stroke();

  // Tilted ski cross-section bar in '/' posture (left uphill edge bites, right downhill edge lifted to skid right →)
  const rad = edgeAngle * Math.PI / 180;
  ctx.save();
  ctx.translate(cx - 14, isPure ? snowY + 11 : snowY + 4);
  ctx.rotate(-rad); // negative rotates CCW: left-end DOWN (biting), right-end UP (/)
  ctx.fillStyle = '#F8FAFC';
  ctx.strokeStyle = '#142436';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(0, -10, 52, 9, 2);
  ctx.fill();
  ctx.stroke();
  // Biting uphill edge dot
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(2, -1, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Lateral skid arrow when drifting
  if (!isPure) {
    const arrLen = 20 + ratio * 24;
    drawArrowCanvas(ctx, cx - 34, snowY - 28, cx - 34 + arrLen, snowY - 28, '#DF4A26', 2.8);
  }

  // Bottom caption
  ctx.fillStyle = accent;
  ctx.font = '700 11.5px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
  ctx.textAlign = 'center';
  const cap = isPure
    ? t('エッジが溝に噛みレール状に切れる', 'Edge locks into a narrow rail')
    : t('雪を横に削り押し出して減速', 'Shears snow sideways to brake');
  ctx.fillText(cap, bx + bw / 2, by + bh - 10);
  ctx.restore();
}

function drawCarveSkidPanel(ctx, x0, y0, w, h, driftDeg, phase, particles, dt, isSingle) {
  const driftRad = driftDeg * Math.PI / 180;
  const isPure = driftDeg <= 4;
  const accent = isPure ? '#158056' : (driftDeg <= 16 ? '#2563A6' : '#DF4A26');

  // Arc geometry inside panel
  const midX = isSingle ? x0 + 235 : x0 + w * 0.40;
  const arcAmp = isSingle ? 195 : 138;
  const topY = isSingle ? y0 + 82 : y0 + 86;
  const spanY = isSingle ? 385 : 292;

  const posAt = (u) => ({
    x: midX + Math.sin(u * Math.PI) * arcAmp,
    y: topY + u * spanY
  });
  const velAt = (u) => {
    const dx = Math.cos(u * Math.PI) * Math.PI * arcAmp;
    const dy = spanY;
    return Math.atan2(dy, dx);
  };

  // Slight realistic deceleration with higher drift angle
  const cycleSpeed = 0.28 * (1 - 0.36 * Math.sin(driftRad));
  const uCur = 0.08 + ((phase * cycleSpeed) % 0.84);

  // Subtle Fall Line guide arrow on outer edge of panel
  const fx = isSingle ? x0 + 48 : x0 + 28;
  ctx.save();
  ctx.strokeStyle = 'rgba(100,116,139,0.28)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(fx, y0 + 96);
  ctx.lineTo(fx, y0 + (isSingle ? 430 : 326));
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(100,116,139,0.45)';
  ctx.beginPath();
  ctx.moveTo(fx, y0 + (isSingle ? 438 : 334));
  ctx.lineTo(fx - 5, y0 + (isSingle ? 426 : 322));
  ctx.lineTo(fx + 5, y0 + (isSingle ? 426 : 322));
  ctx.closePath();
  ctx.fill();
  ctx.font = '700 10px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(t('フォールライン', 'Fall Line'), fx + 24, y0 + 88);
  ctx.restore();

  // Ghost preview centerline arc
  ctx.save();
  ctx.strokeStyle = 'rgba(100,116,139,0.24)';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  for (let i = 0; i <= 36; i++) {
    const p = posAt(0.06 + (i / 36) * 0.88);
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  }
  ctx.stroke();
  ctx.restore();

  // Stance & ski dimensions
  const stanceHalf = isSingle ? 18 : 14;
  const skiLen = isSingle ? 78 : 62;
  const halfTail = skiLen * 0.48;

  // Snow tracks behind skier
  const steps = 42;
  const uStart = 0.06;
  if (uCur > uStart + 0.01) {
    if (driftDeg > 2) {
      // Brushed skidding band envelope (swept from inner tips to outer tails)
      const outerPts = [];
      const innerPts = [];
      for (let i = 0; i <= steps; i++) {
        const u = uStart + (uCur - uStart) * (i / steps);
        const p = posAt(u);
        const vAng = velAt(u);
        const sAng = vAng + driftRad;
        // ski local +y points inward toward center of curvature; -y points outward
        const nOutX = Math.sin(sAng);
        const nOutY = -Math.cos(sAng);
        const tx = Math.cos(sAng);
        const ty = Math.sin(sAng);
        // Outer-most point is tail of outside ski (-halfTail along ski axis, +stanceHalf outward)
        outerPts.push({
          x: p.x + nOutX * (stanceHalf + 5) - tx * halfTail,
          y: p.y + nOutY * (stanceHalf + 5) - ty * halfTail
        });
        // Inner-most point is tip of inside ski (+halfTail along ski axis, -stanceHalf outward)
        innerPts.push({
          x: p.x - nOutX * (stanceHalf + 5) + tx * halfTail,
          y: p.y - nOutY * (stanceHalf + 5) + ty * halfTail
        });
      }

      const bandAlpha = Math.min(0.42, 0.14 + Math.sin(driftRad) * 0.48);
      ctx.save();
      ctx.fillStyle = `rgba(148,163,184,${bandAlpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.moveTo(outerPts[0].x, outerPts[0].y);
      for (let i = 1; i < outerPts.length; i++) ctx.lineTo(outerPts[i].x, outerPts[i].y);
      for (let i = innerPts.length - 1; i >= 0; i--) ctx.lineTo(innerPts[i].x, innerPts[i].y);
      ctx.closePath();
      ctx.fill();

      // Cross-shear diagonal hatch lines inside the brushed band
      ctx.strokeStyle = `rgba(71,85,105,${(0.14 + Math.sin(driftRad) * 0.25).toFixed(2)})`;
      ctx.lineWidth = 1.3;
      for (let i = 2; i < outerPts.length; i += 3) {
        ctx.beginPath();
        ctx.moveTo(innerPts[i].x, innerPts[i].y);
        ctx.lineTo(outerPts[i].x, outerPts[i].y);
        ctx.stroke();
      }

      // Scraped outer ridge line
      ctx.strokeStyle = `rgba(223,74,38,${(0.28 + Math.sin(driftRad) * 0.55).toFixed(2)})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(outerPts[0].x, outerPts[0].y);
      for (let i = 1; i < outerPts.length; i++) ctx.lineTo(outerPts[i].x, outerPts[i].y);
      ctx.stroke();
      ctx.restore();
    }

    // Crisp twin carved rail tracks (dominant at 0°, faint underneath when skidding)
    const railAlpha = Math.max(0.18, 1 - driftDeg / 26);
    ctx.save();
    ctx.globalAlpha = railAlpha;
    // Outer ski rail (-y inward normal -> +outward normal)
    ctx.strokeStyle = '#158056';
    ctx.lineWidth = isPure ? 3.2 : 2.0;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const u = uStart + (uCur - uStart) * (i / steps);
      const p = posAt(u);
      const vAng = velAt(u);
      const nx = Math.sin(vAng), ny = -Math.cos(vAng);
      const rx = p.x + nx * stanceHalf, ry = p.y + ny * stanceHalf;
      if (i === 0) ctx.moveTo(rx, ry); else ctx.lineTo(rx, ry);
    }
    ctx.stroke();

    // Inner ski rail
    ctx.strokeStyle = '#2563A6';
    ctx.lineWidth = isPure ? 2.8 : 1.8;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const u = uStart + (uCur - uStart) * (i / steps);
      const p = posAt(u);
      const vAng = velAt(u);
      const nx = Math.sin(vAng), ny = -Math.cos(vAng);
      const rx = p.x - nx * stanceHalf, ry = p.y - ny * stanceHalf;
      if (i === 0) ctx.moveTo(rx, ry); else ctx.lineTo(rx, ry);
    }
    ctx.stroke();
    ctx.restore();
  }

  // Current skier position & angles
  const cur = posAt(uCur);
  const velAng = velAt(uCur);
  const skiAng = velAng + driftRad;
  const nOutX = Math.sin(skiAng);
  const nOutY = -Math.cos(skiAng);

  // Snow spray particles erupting off plowing outward edge
  const spawnPower = Math.sin(driftRad);
  stepParticles(particles, state.carveSkidPlaying ? dt : 0, () => {
    if (!state.carveSkidPlaying) return;
    const maxP = isPure ? 12 : Math.round(18 + spawnPower * 70);
    const chance = isPure ? 0.25 : (0.45 + spawnPower * 0.52);
    if (particles.length < maxP && Math.random() < chance) {
      const along = (Math.random() - 0.5) * skiLen * 0.85;
      const sx = cur.x + nOutX * (stanceHalf + 4) + Math.cos(skiAng) * along;
      const sy = cur.y + nOutY * (stanceHalf + 4) + Math.sin(skiAng) * along;
      const sprayAng = velAng - Math.PI / 2 + (Math.random() - 0.35) * 0.7;
      const spd = isPure ? (22 + Math.random() * 25) : (40 + spawnPower * 120 + Math.random() * 55);
      particles.push({
        x: sx, y: sy,
        vx: Math.cos(sprayAng) * spd,
        vy: Math.sin(sprayAng) * spd,
        g: 0,
        r: isPure ? (1.4 + Math.random() * 1.8) : (2.2 + Math.random() * 4.2),
        life: 1,
        decay: isPure ? 2.1 : 1.35,
        alpha: isPure ? 0.55 : 0.88,
        color: '#FFFFFF',
        stroke: isPure ? 'rgba(21,128,86,0.35)' : 'rgba(51,65,85,0.38)'
      });
    }
  }, ctx);

  // Draw twin hourglass skis
  const skiHalfW = isSingle ? 6.2 : 5.2;
  const skiWaistW = isSingle ? 4.4 : 3.8;
  drawMiniSkiTopDown(ctx, cur.x + nOutX * stanceHalf, cur.y + nOutY * stanceHalf, skiAng, skiLen, skiHalfW, skiWaistW, accent, driftDeg > 4);
  drawMiniSkiTopDown(ctx, cur.x - nOutX * stanceHalf, cur.y - nOutY * stanceHalf, skiAng, skiLen, skiHalfW, skiWaistW, accent, driftDeg > 4);

  // Physics Vectors from skier center
  const vLen = isSingle ? 86 : 68;
  // 1. Velocity vector v (blue)
  drawArrowCanvas(ctx, cur.x, cur.y, cur.x + Math.cos(velAng) * vLen, cur.y + Math.sin(velAng) * vLen, '#2563A6', 3.4);

  // 2. Ski heading axis dashed line + β angle arc
  if (driftDeg >= 4) {
    const axLen = isSingle ? 82 : 66;
    ctx.save();
    ctx.strokeStyle = '#DF4A26';
    ctx.lineWidth = 2.0;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(cur.x, cur.y);
    ctx.lineTo(cur.x + Math.cos(skiAng) * axLen, cur.y + Math.sin(skiAng) * axLen);
    ctx.stroke();
    ctx.setLineDash([]);
    // Arc between velAng and skiAng
    const arcR = isSingle ? 46 : 36;
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(cur.x, cur.y, arcR, velAng, skiAng, false);
    ctx.stroke();
    const midAng = (velAng + skiAng) / 2;
    const bx = cur.x + Math.cos(midAng) * (arcR + 24);
    const by = cur.y + Math.sin(midAng) * (arcR + 24);
    const bTxt = `β=${driftDeg}°`;
    ctx.font = '800 12px "JetBrains Mono", monospace';
    const bw = ctx.measureText(bTxt).width + 10;
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.strokeStyle = 'rgba(217,119,6,0.55)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(bx - bw / 2, by - 9, bw, 18, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#B45309';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(bTxt, bx, by + 0.5);
    ctx.restore();
  }

  // 3. Centripetal / turning force vector (emerald, inward perpendicular to velAng)
  const centLen = (isSingle ? 66 : 50) * Math.max(0.35, Math.cos(driftRad));
  const inAng = velAng + Math.PI / 2;
  drawArrowCanvas(ctx, cur.x, cur.y, cur.x + Math.cos(inAng) * centLen, cur.y + Math.sin(inAng) * centLen, '#158056', 2.8);

  // 4. Braking shear drag vector (vermilion, opposite velAng)
  if (driftDeg >= 4) {
    const dragLen = (isSingle ? 78 : 58) * (0.28 + Math.sin(driftRad) * 1.15);
    const oppAng = velAng + Math.PI;
    drawArrowCanvas(ctx, cur.x, cur.y, cur.x + Math.cos(oppAng) * dragLen, cur.y + Math.sin(oppAng) * dragLen, '#DF4A26', 3.2);
  }

  // Skier CoM dot
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#142436';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(cur.x, cur.y, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Header pill (fits safely inside 476px compare panel)
  const headerTxt = isPure
    ? t(`カービング（切る / β = ${driftDeg}°）`, `Carving (Rail / β = ${driftDeg}°)`)
    : (driftDeg <= 16
      ? t(`ハイブリッド（β = ${driftDeg}°）`, `Hybrid Turn (β = ${driftDeg}°)`)
      : t(`スキッディング（ずらす / β = ${driftDeg}°）`, `Skidding (Drift / β = ${driftDeg}°)`));
  drawPillCanvas(ctx, x0 + (isSingle ? 265 : w / 2), 34, headerTxt, accent, 'center', isSingle ? 17 : 15.5);

  if (isSingle) {
    // Right side legend + large cross-section card
    drawSnowCrossSectionInset(ctx, 595, 76, 332, 198, driftDeg);

    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.94)';
    ctx.strokeStyle = 'rgba(148,163,184,0.45)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(595, 294, 332, 198, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#142436';
    ctx.font = '700 13.5px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(t('矢印の意味（ベクトル凡例）', 'Vector Legend'), 615, 322);

    const rows = [
      { col: '#2563A6', label: t('進行方向ベクトル v（重心の移動）', 'Travel Vector v (Skier Path)') },
      { col: '#158056', label: t('旋回力（内向きの向心力）', 'Turning Force (Centripetal)') },
      { col: '#DF4A26', label: t('ブレーキ抵抗（雪を削る反力）', 'Braking Drag (Snow Shear)') },
      { col: '#D97706', label: t(`ズレ角 β = ${driftDeg}°（板の向き vs 進行）`, `Drift Angle β = ${driftDeg}° (Ski vs v)`) }
    ];
    rows.forEach((r, idx) => {
      const ry = 358 + idx * 32;
      ctx.fillStyle = r.col;
      ctx.fillRect(615, ry - 4, 22, 6);
      ctx.fillStyle = '#334155';
      ctx.font = '600 12.5px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
      ctx.fillText(r.label, 648, ry + 3);
    });
    ctx.restore();
  } else {
    // Compact cross-section inset at bottom of half-panel
    drawSnowCrossSectionInset(ctx, x0 + 22, 396, w - 44, 126, driftDeg);

    // Mini inline key line right above inset
    ctx.save();
    ctx.font = '700 11px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = isPure ? '#158056' : '#DF4A26';
    const statusShort = isPure
      ? t('軌跡：2本の細いレール（減速ほぼなし）', 'Track: 2 thin rails (minimal braking)')
      : t('軌跡：幅広い削り跡（減速しやすい）', 'Track: Wide swept band (strong braking)');
    ctx.fillText(statusShort, x0 + w / 2, 384);
    ctx.restore();
  }
}

const csPovParticlesL = [];
const csPovParticlesR = [];

function setCarveSkidView(view) {
  state.carveSkidView = view;
  applyDualView('csViewsGrid', 'csExtBox', 'csPovBox', 'csViewBothBtn', 'csViewExtBtn', 'csViewPovBtn', view);
  renderCarveSkid(0);
}

function drawCarveSkidPovPanel(ctx, x0, y0, w, h, driftDeg, ph, particles, stepDt, isSingle) {
  const isCarve = driftDeg <= 4;
  const dNorm = driftDeg / 40;
  const speedMult = isCarve ? 3.2 : Math.max(1.15, 2.8 - dNorm * 1.65);
  const turnDir = Math.sin(ph * 0.95);
  const cx = x0 + w * 0.5;
  const scale = w / 960;

  const { proj } = drawPovWorld(ctx, w, h, {
    horizonY: 162,
    vpX: cx,
    curve: 0,
    flowDist: ph * speedMult,
    clipRect: { x: x0, y: y0, w, h }
  });

  ctx.save();
  ctx.beginPath();
  ctx.rect(x0, y0, w, h);
  ctx.clip();

  // Curve only the projected ski track on the snow — keep the ski course boundaries straight!
  const trackBend = turnDir * (isCarve ? 0.038 : 0.020);
  const trackX = (xo, z) => {
    const dz = Math.max(0, z - 1.65);
    return Math.max(-1.38, Math.min(1.38, xo + trackBend * dz * dz));
  };

  // Projected snow trail ahead: 2 razor rails for Carving vs brushed band for Skidding
  if (isCarve) {
    [[-0.24, '#158056'], [0.24, '#2563A6']].forEach(([xo, col]) => {
      ctx.strokeStyle = col; ctx.globalAlpha = 0.62; ctx.lineWidth = 3.2;
      ctx.beginPath();
      for (let s = 0; s <= 16; s++) {
        const z = 1.65 + s * 0.52;
        const p = proj(trackX(xo, z), z);
        if (s === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
  } else {
    ctx.fillStyle = `rgba(223,74,38,${0.10 + 0.12 * dNorm})`;
    ctx.beginPath();
    for (let s = 0; s <= 12; s++) {
      const z = 1.65 + s * 0.65;
      const p = proj(trackX(-0.55 - 0.35 * dNorm, z), z);
      if (s === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    }
    for (let s = 12; s >= 0; s--) {
      const z = 1.65 + s * 0.65;
      const p = proj(trackX(0.55 + 0.35 * dNorm, z), z);
      ctx.lineTo(p.x, p.y);
    }
    ctx.closePath(); ctx.fill();
  }

  // Foreground skis: Carving points aligned with travel arc; Skidding visibly yaws across travel by β!
  const yawPx = isCarve
    ? turnDir * 22 * scale
    : (turnDir >= 0 ? 1 : -1) * (24 + 92 * dNorm) * Math.max(0.55, scale);
  const spacing = isSingle ? 112 : 76;
  const baseHW = isSingle ? 34 : 24;
  const tipHW = isSingle ? 18 : 13;
  const tipY = 324;
  const baseY = h + 10;

  const drawSki = (side) => {
    const bx = cx + side * spacing;
    const tx = cx + side * (spacing * 0.64) + yawPx;
    const color = isCarve ? '#158056' : '#DF4A26';
    const edgeSign = turnDir >= 0 ? 1 : -1; // right turn -> right edge bites; left turn -> left edge bites
    ctx.save();
    ctx.strokeStyle = color; ctx.lineWidth = isCarve ? 4.5 : 5.5; ctx.globalAlpha = 0.65;
    ctx.beginPath(); ctx.moveTo(bx + edgeSign * baseHW, baseY); ctx.lineTo(tx + edgeSign * tipHW, tipY + 4); ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.fillStyle = '#142436'; ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(bx - baseHW, baseY);
    ctx.lineTo(tx - tipHW, tipY);
    ctx.quadraticCurveTo(tx, tipY - 22, tx + tipHW, tipY);
    ctx.lineTo(bx + baseHW, baseY);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.strokeStyle = 'rgba(255,255,255,0.88)'; ctx.lineWidth = isSingle ? 4.4 : 3.2;
    ctx.beginPath(); ctx.moveTo(bx, baseY); ctx.lineTo(tx, tipY + 4); ctx.stroke();
    ctx.strokeStyle = color; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(tx - tipHW * 0.7, tipY - 3); ctx.quadraticCurveTo(tx, tipY - 14, tx + tipHW * 0.7, tipY - 3); ctx.stroke();
    ctx.restore();
    return { bx, tx };
  };

  const sL = drawSki(-1);
  const sR = drawSki(+1);

  // Snow spray: tiny fine mist for Carving vs broad billowing shear plumes for Skidding!
  stepParticles(particles, stepDt, () => {
    const cap = isCarve ? 22 : 68;
    const prob = isCarve ? 0.35 : (0.5 + 0.45 * dNorm);
    if (particles.length < cap && Math.random() < prob) {
      const ski = Math.random() < 0.5 ? sL : sR;
      const u = 0.15 + Math.random() * 0.7;
      const dir = yawPx >= 0 ? -1 : 1;
      const pwr = isCarve ? 0.45 : (0.65 + 0.9 * dNorm);
      particles.push({
        x: ski.tx + (ski.bx - ski.tx) * u + dir * 10,
        y: tipY + (baseY - tipY) * u,
        vx: dir * (45 + Math.random() * 115) * pwr,
        vy: (-55 - Math.random() * 100) * pwr,
        g: 220, r: (isCarve ? 1.8 : 2.8) + Math.random() * (isCarve ? 2.2 : 5.0 * dNorm),
        life: 1, decay: isCarve ? 1.7 : 1.25,
        color: '#E2ECF7', stroke: isCarve ? 'rgba(21,128,86,0.35)' : 'rgba(51,65,85,0.5)'
      });
    }
  }, ctx);

  // Travel vector vs Ski heading indicator (shows β = 0° vs β > 0° directly in POV!)
  const arrowY = 278;
  drawArrowCanvas(ctx, cx, arrowY + 26, cx, arrowY - 46, '#2563A6', 3.4, true);
  if (!isCarve) {
    drawArrowCanvas(ctx, cx, arrowY + 26, cx + yawPx * 0.75, arrowY - 36, '#DF4A26', 4.2);
  }

  // Header & Sound/Feel cue badges
  const headTxt = isCarve
    ? t('目線：カービング (β=0°)', 'POV: Carving (β=0°)')
    : t(`目線：スキッディング (β=${driftDeg}°)`, `POV: Skidding (β=${driftDeg}°)`);
  drawPillCanvas(ctx, cx, 32, headTxt, isCarve ? '#158056' : '#DF4A26', 'center', isSingle ? 15.5 : 13.5, 'rgba(255,255,255,0.95)');

  const soundTxt = isCarve
    ? t('「シューッ」と静かに加速', 'Quiet "shhh" — holds speed')
    : t('「ザーッ」と雪を削り減速', 'Audible scrape — brakes smoothly');
  drawPillCanvas(ctx, cx, 66, soundTxt, isCarve ? '#2563A6' : '#DF4A26', 'center', isSingle ? 14 : 12.2, 'rgba(255,255,255,0.92)');

  ctx.restore();
}

function renderCarveSkidPov(stepDt) {
  const c = document.getElementById('carveSkidPovCanvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;
  const ph = state.carveSkidPhase;
  const drift = state.carveSkidDrift;

  ctx.clearRect(0, 0, W, H);
  if (state.carveSkidMode === 'compare') {
    drawCarveSkidPovPanel(ctx, 0, 0, 476, H, 0, ph, csPovParticlesL, stepDt, false);
    ctx.save();
    ctx.strokeStyle = 'rgba(100,116,139,0.5)'; ctx.lineWidth = 2; ctx.setLineDash([7, 6]);
    ctx.beginPath(); ctx.moveTo(480, 12); ctx.lineTo(480, H - 12); ctx.stroke();
    ctx.restore();
    drawCarveSkidPovPanel(ctx, 484, 0, 476, H, drift, ph, csPovParticlesR, stepDt, false);
  } else {
    drawCarveSkidPovPanel(ctx, 0, 0, W, H, drift, ph, csPovParticlesR, stepDt, true);
  }
}

function renderCarveSkid(dt) {
  const stepDt = state.carveSkidPlaying ? dt : 0;
  if (stepDt > 0) state.carveSkidPhase += stepDt;
  const c = document.getElementById('carveSkidCanvas');
  if (c && state.carveSkidView !== 'pov') {
    const ctx = c.getContext('2d');
    const W = c.width, H = c.height;

    // Crisp winter drafting snow surface
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#FAFDFE');
    bg.addColorStop(1, '#E9F1FA');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle groomed contour lines
    ctx.save();
    ctx.strokeStyle = 'rgba(148,163,184,0.16)';
    ctx.lineWidth = 1.2;
    for (let y = 60; y < H; y += 36) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(W * 0.3, y - 6, W * 0.7, y + 6, W, y);
      ctx.stroke();
    }
    ctx.restore();

    const ph = state.carveSkidPhase;
    const drift = state.carveSkidDrift;

    if (state.carveSkidMode === 'compare') {
      drawCarveSkidPanel(ctx, 0, 0, 476, H, 0, ph, csParticlesL, stepDt, false);
      // Divider between Carving and Skidding panels
      ctx.save();
      ctx.strokeStyle = 'rgba(100,116,139,0.45)';
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      ctx.moveTo(480, 14);
      ctx.lineTo(480, H - 14);
      ctx.stroke();
      ctx.restore();
      drawCarveSkidPanel(ctx, 484, 0, 476, H, drift, ph, csParticlesR, stepDt, false);
    } else {
      drawCarveSkidPanel(ctx, 0, 0, W, H, drift, ph, csParticlesR, stepDt, true);
    }
  }

  if (state.carveSkidView !== 'ext') {
    renderCarveSkidPov(stepDt);
  }
}

/* ================= 02B-SUB: SKIDDING PIVOT AXIS & MOTION ================= */
const skidPivotParticles = [];

function drawPivotPin(ctx, x, y, color, label, phase) {
  drawPulseRing(ctx, x, y, phase * 1.4, color, 9, 20);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(x - 13, y); ctx.lineTo(x + 13, y);
  ctx.moveTo(x, y - 13); ctx.lineTo(x, y + 13);
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(x, y, 5.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, 2.3, 0, Math.PI * 2);
  ctx.fill();
  if (label) {
    drawPillCanvas(ctx, x, y - 28, label, color, 'center', 12.5);
  }
  ctx.restore();
}

function drawCurvedArcArrow(ctx, cx, cy, r, a0, a1, color, lw = 2.8) {
  const ccw = a1 < a0;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy, r, a0, a1, ccw);
  ctx.stroke();
  const ex = cx + Math.cos(a1) * r;
  const ey = cy + Math.sin(a1) * r;
  const tan = ccw ? a1 - Math.PI / 2 : a1 + Math.PI / 2;
  const head = Math.max(8, lw * 3.0);
  ctx.beginPath();
  ctx.moveTo(ex, ey);
  ctx.lineTo(ex - head * Math.cos(tan - 0.48), ey - head * Math.sin(tan - 0.48));
  ctx.lineTo(ex - head * Math.cos(tan + 0.48), ey - head * Math.sin(tan + 0.48));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function setSkidPivotMode(mode) {
  state.skidPivotMode = mode;
  document.getElementById('spIdealBtn').className = 'pill-btn' + (mode === 'underfoot' ? ' active-ideal' : '');
  document.getElementById('spTipBtn').className = 'pill-btn' + (mode === 'tip' ? ' active-warn' : '');
  document.getElementById('spUpperBtn').className = 'pill-btn' + (mode === 'upper' ? ' active-warn' : '');
  skidPivotParticles.length = 0;
  updateSkidPivot();
}

function toggleSkidPivotPlay() {
  state.skidPivotPlaying = !state.skidPivotPlaying;
  updatePlayButtons();
}

function toggleSkidPivotSpeed() {
  state.skidPivotSpeed = state.skidPivotSpeed < 1 ? 1 : 0.5;
  updatePlayButtons();
}

function jumpSkidStep(stepIdx) {
  // Phase cycle speed is 0.22 -> step duration is (1/3)/0.22
  const targets = [0.16, 0.52, 0.84];
  state.skidPivotPhase = targets[stepIdx] / 0.22;
  renderSkidPivot(0);
}

function updateSkidPivot() {
  const box = document.getElementById('skidPivotReadout');
  if (box) {
    const m = state.skidPivotMode;
    if (m === 'underfoot') {
      box.className = 'info-box ideal';
      box.innerHTML = `<h3>${t('足元を中心に、トップは内・テールは外へ均等に回転', 'Balanced Pivot Underfoot: Tips In, Tails Out')}</h3><p>${t('胸と両手を谷側へ保ったまま股関節から脚を回旋させると、最小の力で板全体が雪を掃き、安定して減速できます。', 'Keeping your torso facing downhill while rotating your legs in the hip sockets sweeps the entire ski cleanly with minimal effort.')}</p>`;
    } else if (m === 'tip') {
      box.className = 'info-box danger';
      box.innerHTML = `<h3>${t('NG：トップを固定してテールだけ振る（ワイパー型）', 'Error: Tip-Pinned Tail Whipping')}</h3><p>${t('前荷重が強すぎたり、トップが雪に刺さったままテールを強引に振り回すと、板の後ろだけがバタつき減速ムラや引っかかりの原因になります。', 'Pushing too hard over the tips or forcing the tails sideways while the tips stay dug in causes chatter, uneven braking, and abrupt edge catches.')}</p>`;
    } else {
      box.className = 'info-box danger';
      box.innerHTML = `<h3>${t('NG：股関節ではなく肩・上半身ごと回す', 'Error: Twisting Shoulders Together With Skis')}</h3><p>${t('上半身が板と一緒に横へ回ると重心がターン外へ振り出され、次のターンへ切り替えにくくなります。', 'Rotating the upper body rigidly with the skis throws your balance off-axis and blocks smooth turn transitions.')}</p>`;
    }
  }
  renderSkidPivot(0);
}

function drawTopDownSkierBody(ctx, x, y, torsoAng, legAng, hipSep) {
  // Draw thigh links from hip sockets to boot centers (visualizing hip-socket rotation)
  const hHalf = 18;
  const bHalf = 15;
  const hxL = x - Math.sin(torsoAng) * hHalf;
  const hyL = y + Math.cos(torsoAng) * hHalf;
  const hxR = x + Math.sin(torsoAng) * hHalf;
  const hyR = y - Math.cos(torsoAng) * hHalf;
  const bxL = x - Math.sin(legAng) * bHalf;
  const byL = y + Math.cos(legAng) * bHalf;
  const bxR = x + Math.sin(legAng) * bHalf;
  const byR = y - Math.cos(legAng) * bHalf;

  ctx.save();
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(hxL, hyL); ctx.lineTo(bxL, byL);
  ctx.moveTo(hxR, hyR); ctx.lineTo(bxR, byR);
  ctx.stroke();

  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(hxL, hyL); ctx.lineTo(bxL, byL);
  ctx.moveTo(hxR, hyR); ctx.lineTo(bxR, byR);
  ctx.stroke();
  ctx.restore();

  // Shoulders / jacket torso / forward hands & poles / helmet
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(torsoAng);

  // Arms & pole shafts extending forward/outward
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(22, -26); ctx.lineTo(-4, -46);
  ctx.moveTo(22, 26); ctx.lineTo(-4, 46);
  ctx.stroke();

  // Pole baskets
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(-4, -46, 4, 0, Math.PI * 2);
  ctx.arc(-4, 46, 4, 0, Math.PI * 2);
  ctx.stroke();

  // Shoulders / torso oval
  ctx.fillStyle = hipSep ? '#DCEBFA' : '#FDE8E3';
  ctx.strokeStyle = hipSep ? '#2563A6' : '#DF4A26';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(-2, 0, 14, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Gloved hands held in front frame
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.arc(22, -26, 5.2, 0, Math.PI * 2);
  ctx.arc(22, 26, 5.2, 0, Math.PI * 2);
  ctx.fill();

  // Downhill nose chevron on shoulders
  ctx.strokeStyle = hipSep ? '#2563A6' : '#DF4A26';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(11, -7); ctx.lineTo(18, 0); ctx.lineTo(11, 7);
  ctx.stroke();

  // Helmet
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#142436';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(2, 0, 12.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Goggle strap & visor facing +x (forward/downhill)
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.roundRect(8, -8, 6, 16, 2.5);
  ctx.fill();

  ctx.restore();
}

function drawSkidPivotSchematic(ctx, bx, by, bw, bh, mode, rotRad, phase) {
  const isIdeal = mode === 'underfoot';
  const accent = isIdeal ? '#158056' : '#DF4A26';
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.strokeStyle = isIdeal ? 'rgba(21,128,86,0.45)' : 'rgba(223,74,38,0.45)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 11);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#142436';
  ctx.font = '700 13px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(t('板単体の回転イメージ（真上から）', 'Single-Ski Pivot Schematic'), bx + 14, by + 24);

  const cx = bx + bw * 0.5;
  const cy = by + bh * 0.52;
  const skiLen = 128;
  const hl = skiLen / 2;

  // Compute pivot offset along ski axis (0 = boot center, +hl*0.78 = tip)
  const baseAng = Math.PI / 2; // vertical pointing down
  const pOff = mode === 'tip' ? hl * 0.78 : 0;
  const pinX = cx;
  const pinY = cy + pOff;

  // Ghost initial vertical ski
  ctx.save();
  ctx.globalAlpha = 0.28;
  drawMiniSkiTopDown(ctx, cx, cy, baseAng, skiLen, 8.2, 6.0, '#64748B', false);
  ctx.restore();

  // Rotated ski around pin
  const curAng = baseAng + rotRad;
  const skiCx = pinX - Math.cos(curAng) * pOff;
  const skiCy = pinY - Math.sin(curAng) * pOff;
  drawMiniSkiTopDown(ctx, skiCx, skiCy, curAng, skiLen, 8.8, 6.2, accent, rotRad > 0.08);

  // Motion arc arrows showing tip & tail travel
  if (mode === 'underfoot') {
    // Symmetric arrows: tip swings inward (left/clockwise), tail swings outward (right)
    drawCurvedArcArrow(ctx, pinX, pinY, 68, baseAng + 0.06, baseAng + 0.72, '#158056', 2.8);
    drawCurvedArcArrow(ctx, pinX, pinY, 68, baseAng - Math.PI + 0.06, baseAng - Math.PI + 0.72, '#D97706', 2.8);
    ctx.fillStyle = '#158056';
    ctx.font = '700 11px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(t('トップ内へ', 'Tip in'), pinX - 50, pinY + 58);
    ctx.fillStyle = '#B45309';
    ctx.textAlign = 'left';
    ctx.fillText(t('テール外へ', 'Tail out'), pinX + 44, pinY - 52);
  } else if (mode === 'tip') {
    // Huge tail-whip arc only, tip stuck
    drawCurvedArcArrow(ctx, pinX, pinY, 114, -Math.PI / 2 + 0.05, -Math.PI / 2 + 0.74, '#DF4A26', 3.4);
    ctx.fillStyle = '#DF4A26';
    ctx.font = '700 11px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(t('テールだけ大振り！', 'Tail whips wide!'), bx + bw - 16, by + 56);
  } else {
    // Torso bar rigidly attached to rotated ski
    ctx.save();
    ctx.translate(skiCx, skiCy);
    ctx.rotate(curAng);
    ctx.strokeStyle = 'rgba(223,74,38,0.85)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -34); ctx.lineTo(0, 34);
    ctx.stroke();
    ctx.restore();
    drawCurvedArcArrow(ctx, pinX, pinY, 52, baseAng + 0.06, baseAng + 0.70, '#DF4A26', 3.0);
    ctx.fillStyle = '#DF4A26';
    ctx.font = '700 11px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(t('肩ごと同方向に回転', 'Torso spins with ski'), cx, by + 56);
  }

  // Pin dot
  drawPivotPin(ctx, pinX, pinY, accent, '', phase);

  // Footer takeaway
  ctx.fillStyle = accent;
  ctx.font = '700 11.5px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
  ctx.textAlign = 'center';
  const footTxt = mode === 'underfoot'
    ? t('支点＝ブーツ中央（前後均等に回る）', 'Pin = Boot Center (Balanced Swing)')
    : (mode === 'tip'
      ? t('支点＝トップ側（かかとが暴れる）', 'Pin = Ski Tip (Unstable Whip)')
      : t('上下分離なし（外へ振られる）', 'No Separation (Off-Balance)'));
  ctx.fillText(footTxt, bx + bw / 2, by + bh - 14);
  ctx.restore();
}

function drawSkidStepCard(ctx, bx, by, bw, bh, activeStep, mode) {
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.strokeStyle = 'rgba(148,163,184,0.45)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 11);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#142436';
  ctx.font = '700 13px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(t('3ステップで分かる板ずらし', '3-Step Skidding Sequence'), bx + 14, by + 24);

  const items = [
    {
      title: t('① 抜重・フラット', '1. Unweight & Flatten'),
      desc: t('エッジを寝かせ板を回しやすくする', 'Release edge angle to free the skis')
    },
    {
      title: mode === 'underfoot'
        ? t('② 足元中心ピボット', '2. Underfoot Pivot')
        : (mode === 'tip' ? t('② トップ固定で振る (NG)', '2. Tip-Pinned Whip (NG)') : t('② 肩ごと回す (NG)', '2. Torso Twist (NG)')),
      desc: mode === 'underfoot'
        ? t('股関節を回しトップ内・テール外へ', 'Rotate femurs: tips in, tails out')
        : (mode === 'tip' ? t('テールだけバタつき引っかかる', 'Tail chatters & catches unpredictably') : t('重心が外へ逃げバランスが崩れる', 'Balance drifts out, losing control'))
    },
    {
      title: t('③ 面でずらして減速', '3. Lateral Snow Shear'),
      desc: t('角を立てず面で雪を掃き速度調整', 'Keep slight angle to sweep & slow down')
    }
  ];

  items.forEach((it, i) => {
    const ry = by + 40 + i * 68;
    const rh = 58;
    const active = i === activeStep;
    const isErr = active && i === 1 && mode !== 'underfoot';
    const col = isErr ? '#DF4A26' : (active ? '#158056' : '#64748B');
    ctx.fillStyle = active ? (isErr ? '#FEF2F2' : '#ECFDF5') : '#F8FAFC';
    ctx.strokeStyle = active ? col : 'rgba(148,163,184,0.35)';
    ctx.lineWidth = active ? 2.2 : 1.2;
    ctx.beginPath();
    ctx.roundRect(bx + 12, ry, bw - 24, rh, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = col;
    ctx.font = '700 12.5px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(it.title, bx + 22, ry + 24);

    ctx.fillStyle = '#475569';
    ctx.font = '500 11.2px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
    ctx.fillText(it.desc, bx + 22, ry + 44);
  });
  ctx.restore();
}

function renderSkidPivot(dt) {
  if (state.skidPivotPlaying) state.skidPivotPhase += dt * state.skidPivotSpeed;
  const c = document.getElementById('skidPivotCanvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#FAFDFE');
  bg.addColorStop(1, '#E9F1FA');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle groomed contour lines
  ctx.save();
  ctx.strokeStyle = 'rgba(148,163,184,0.16)';
  ctx.lineWidth = 1.2;
  for (let y = 52; y < H; y += 34) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(W * 0.25, y - 5, W * 0.55, y + 5, 596, y);
    ctx.stroke();
  }
  ctx.restore();

  const mode = state.skidPivotMode;
  const isIdeal = mode === 'underfoot';
  const accent = isIdeal ? '#158056' : '#DF4A26';
  const ph = state.skidPivotPhase;
  const u = ((ph * 0.22) % 1 + 1) % 1;
  const activeStep = u < 0.33 ? 0 : (u < 0.67 ? 1 : 2);

  // Highlight matching step button
  for (let i = 0; i < 3; i++) {
    const b = document.getElementById(`skidStep${i}`);
    if (b) {
      b.classList.toggle('active-primary', i === activeStep && isIdeal);
      b.classList.toggle('active-warn', i === activeStep && !isIdeal);
    }
  }

  // Compute smooth ski rotation angle (0° -> 38° in phase 1, hold in phase 2)
  const smooth = (tVal) => tVal * tVal * (3 - 2 * tVal);
  let rotRatio = 0;
  let yPos = 152;
  let xPos = 304;
  if (u < 0.33) {
    const p = u / 0.33;
    rotRatio = 0;
    yPos = 132 + p * 74;
  } else if (u < 0.67) {
    const p = (u - 0.33) / 0.34;
    rotRatio = smooth(p);
    yPos = 206 + p * 92;
  } else {
    const p = (u - 0.67) / 0.33;
    rotRatio = 1;
    yPos = 298 + p * 124;
    if (mode === 'upper') {
      xPos = 304 + p * 66; // veers off-line when torso twists
    } else if (mode === 'tip') {
      xPos = 304 - Math.sin(p * 18) * 3.5; // slight chatter
    } else {
      xPos = 304 - p * 34; // gentle lateral travel toward pointing ski tips
    }
  }

  const baseAng = Math.PI / 2; // straight downhill (+y)
  const maxDrift = mode === 'tip' ? 44 * Math.PI / 180 : 38 * Math.PI / 180;
  const chatter = (mode === 'tip' && u >= 0.33) ? Math.sin(ph * 26) * 0.045 : 0;
  const rotRad = rotRatio * maxDrift + chatter;
  const skiAng = baseAng + rotRad;
  const torsoAng = mode === 'upper' ? skiAng : baseAng + rotRad * 0.14;

  // Fall line dashed guide on left stage
  ctx.save();
  ctx.strokeStyle = 'rgba(100,116,139,0.28)';
  ctx.lineWidth = 1.8;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(304, 70); ctx.lineTo(304, 492);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(100,116,139,0.6)';
  ctx.font = '700 10.5px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(t('フォールライン ↓', 'Fall Line ↓'), 304, 58);
  ctx.restore();

  // Swept snow ribbon behind skier
  const skiLen = 84;
  const stanceHalf = 17;
  if (u > 0.04) {
    const samples = 28;
    const outerPts = [];
    const innerPts = [];
    for (let i = 0; i <= samples; i++) {
      const su = (u * i) / samples;
      let sRot = 0, sy = 132, sx = 304;
      if (su < 0.33) {
        sy = 132 + (su / 0.33) * 74;
      } else if (su < 0.67) {
        const p = (su - 0.33) / 0.34;
        sRot = smooth(p) * maxDrift;
        sy = 206 + p * 92;
      } else {
        const p = (su - 0.67) / 0.33;
        sRot = maxDrift;
        sy = 298 + p * 124;
        if (mode === 'upper') sx = 304 + p * 66;
        else if (mode === 'underfoot') sx = 304 - p * 34;
      }
      const a = baseAng + sRot;
      const pOff = mode === 'tip' ? skiLen * 0.38 : 0;
      const cxS = sx - Math.cos(a) * pOff;
      const cyS = sy - Math.sin(a) * pOff;
      const nOutX = Math.sin(a), nOutY = -Math.cos(a);
      const tx = Math.cos(a), ty = Math.sin(a);
      const chatterBand = (mode === 'tip' && su >= 0.33) ? Math.sin(i * 2.2) * 5 : 0;
      outerPts.push({
        x: cxS + nOutX * (stanceHalf + 5 + chatterBand) - tx * skiLen * 0.48,
        y: cyS + nOutY * (stanceHalf + 5 + chatterBand) - ty * skiLen * 0.48
      });
      innerPts.push({
        x: cxS - nOutX * (stanceHalf + 5) + tx * skiLen * 0.48,
        y: cyS - nOutY * (stanceHalf + 5) + ty * skiLen * 0.48
      });
    }
    ctx.save();
    ctx.fillStyle = isIdeal ? 'rgba(148,163,184,0.28)' : 'rgba(223,74,38,0.16)';
    ctx.beginPath();
    ctx.moveTo(outerPts[0].x, outerPts[0].y);
    for (let i = 1; i < outerPts.length; i++) ctx.lineTo(outerPts[i].x, outerPts[i].y);
    for (let i = innerPts.length - 1; i >= 0; i--) ctx.lineTo(innerPts[i].x, innerPts[i].y);
    ctx.closePath();
    ctx.fill();
    // Cross shear hatch lines
    ctx.strokeStyle = isIdeal ? 'rgba(71,85,105,0.24)' : 'rgba(223,74,38,0.34)';
    ctx.lineWidth = 1.2;
    for (let i = 2; i < outerPts.length; i += 2) {
      ctx.beginPath();
      ctx.moveTo(innerPts[i].x, innerPts[i].y);
      ctx.lineTo(outerPts[i].x, outerPts[i].y);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Compute ski center vs active pivot point
  const pivotOff = mode === 'tip' ? skiLen * 0.38 : 0;
  const pivotX = xPos;
  const pivotY = yPos;
  const skiCx = pivotX - Math.cos(skiAng) * pivotOff;
  const skiCy = pivotY - Math.sin(skiAng) * pivotOff;
  const nOutX = Math.sin(skiAng), nOutY = -Math.cos(skiAng);

  // Snow spray during pivoting & skidding
  stepParticles(skidPivotParticles, state.skidPivotPlaying ? dt * state.skidPivotSpeed : 0, () => {
    if (!state.skidPivotPlaying || rotRatio < 0.15) return;
    const cap = isIdeal ? 48 : 60;
    if (skidPivotParticles.length < cap && Math.random() < 0.72) {
      const along = (Math.random() - 0.5) * skiLen * 0.85;
      skidPivotParticles.push({
        x: skiCx + nOutX * (stanceHalf + 6) + Math.cos(skiAng) * along,
        y: skiCy + nOutY * (stanceHalf + 6) + Math.sin(skiAng) * along,
        vx: 50 + Math.random() * 85,
        vy: -15 + Math.random() * 35,
        g: 0,
        r: 2 + Math.random() * 3.8,
        life: 1,
        decay: 1.4,
        alpha: 0.85,
        color: '#FFFFFF',
        stroke: isIdeal ? 'rgba(21,128,86,0.3)' : 'rgba(223,74,38,0.35)'
      });
    }
  }, ctx);

  // Draw twin hourglass skis
  drawMiniSkiTopDown(ctx, skiCx + nOutX * stanceHalf, skiCy + nOutY * stanceHalf, skiAng, skiLen, 6.4, 4.6, accent, rotRatio > 0.15);
  drawMiniSkiTopDown(ctx, skiCx - nOutX * stanceHalf, skiCy - nOutY * stanceHalf, skiAng, skiLen, 6.4, 4.6, accent, rotRatio > 0.15);

  // Draw articulated skier body over skis
  drawTopDownSkierBody(ctx, skiCx, skiCy, torsoAng, skiAng, mode === 'underfoot');

  // Show upper-body vs ski-heading separation lines clearly during step 1 & 2
  if (rotRatio > 0.08 && mode === 'underfoot') {
    ctx.save();
    ctx.strokeStyle = 'rgba(37,99,166,0.75)';
    ctx.lineWidth = 2.0;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(skiCx, skiCy);
    ctx.lineTo(skiCx + Math.cos(torsoAng) * 76, skiCy + Math.sin(torsoAng) * 76);
    ctx.stroke();
    ctx.setLineDash([]);
    // Curved tip-in and tail-out arrows around underfoot pivot
    drawCurvedArcArrow(ctx, skiCx, skiCy, 66, baseAng + 0.08, skiAng + 0.12, '#158056', 2.8);
    drawCurvedArcArrow(ctx, skiCx, skiCy, 66, baseAng - Math.PI + 0.08, skiAng - Math.PI + 0.12, '#D97706', 2.8);
    ctx.restore();
  } else if (rotRatio > 0.08 && mode === 'tip') {
    drawCurvedArcArrow(ctx, pivotX, pivotY, 82, baseAng - Math.PI + 0.06, skiAng - Math.PI + 0.15, '#DF4A26', 3.4);
  } else if (rotRatio > 0.08 && mode === 'upper') {
    // Off-balance warning vector
    drawArrowCanvas(ctx, skiCx, skiCy, skiCx + 76, skiCy + 18, '#DF4A26', 3.2, true);
  }

  // Active pivot pin marker
  const pinX = mode === 'upper' ? skiCx : pivotX;
  const pinY = mode === 'upper' ? skiCy : pivotY;
  const pinLbl = mode === 'underfoot'
    ? t('足元ピボット', 'Underfoot Pin')
    : (mode === 'tip' ? t('トップ固定！', 'Tip Pinned!') : t('肩ごと回転！', 'Torso Spins!'));
  drawPivotPin(ctx, pinX, pinY, accent, '', ph);
  drawPillCanvas(ctx, Math.min(480, Math.max(115, pinX - 96)), Math.max(88, Math.min(470, pinY - 6)), pinLbl, accent, 'center', 13);

  // Left stage top header pill
  const leftHead = mode === 'underfoot'
    ? t('✓ 理想：足元中心 × 上下分離', '✓ Ideal: Underfoot Pivot × Separation')
    : (mode === 'tip' ? t('✕ NG：トップ固定のテール振り', '✕ Error: Tip-Pinned Tail Whip') : t('✕ NG：上半身ごと横へ回る', '✕ Error: Torso Twists With Skis'));
  drawPillCanvas(ctx, 304, 28, leftHead, accent, 'center', 15);

  // Right column cards: Ski-Only Schematic + 3-Step Indicator
  drawSkidPivotSchematic(ctx, 610, 18, 334, 236, mode, rotRad, ph);
  drawSkidStepCard(ctx, 610, 268, 334, 254, activeStep, mode);

  if (state.skidPivotView !== 'ext') {
    renderSkidPivotPov(state.skidPivotPlaying ? dt * state.skidPivotSpeed : 0, mode, rotRatio, rotRad, activeStep, ph);
  }
}

const skidPivotPovParticles = [];
function setSkidPivotView(view) {
  state.skidPivotView = view;
  applyDualView('spViewsGrid', 'spExtBox', 'spPovBox', 'spViewBothBtn', 'spViewExtBtn', 'spViewPovBtn', view);
  renderSkidPivot(0);
}

function renderSkidPivotPov(stepDt, mode, rotRatio, rotRad, activeStep, ph) {
  const c = document.getElementById('skidPivotPovCanvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;

  const isIdeal = mode === 'underfoot';
  const isTip = mode === 'tip';
  const isUpper = mode === 'upper';
  const accent = isIdeal ? '#158056' : '#DF4A26';

  // Key POV teaching insight for Upper-Lower Separation (synced with top-down where tips swing to skier's RIGHT):
  // - Ideal (underfoot): Horizon & hands stay LOCKED straight downhill while ONLY skis pivot right underneath!
  // - Tip-pinned (NG): Tips stay stuck forward while tails violently chatter/whip!
  // - Torso twist (NG): ENTIRE world & hands swing wildly off-line to the left!
  const worldSwing = isUpper ? -rotRatio * 230 : 0;
  const worldRoll = isUpper ? -rotRatio * 0.14 : (isTip && rotRatio > 0.2 ? Math.sin(ph * 26) * 0.025 : 0);
  const chatter = (isTip && rotRatio > 0.18) ? Math.sin(ph * 26) * 5.5 : 0;

  drawPovWorld(ctx, W, H, {
    horizonY: 168 + (isTip ? Math.abs(chatter) * 0.4 : 0),
    vpX: W * 0.5 + worldSwing,
    roll: worldRoll,
    flowDist: ph * (isIdeal ? 2.2 : isUpper ? 2.5 : 1.9)
  });

  // Fall line vertical sightline (stays centered in Ideal, swings away in Torso Twist!)
  ctx.save();
  ctx.strokeStyle = isIdeal ? 'rgba(21,128,86,0.55)' : 'rgba(223,74,38,0.5)';
  ctx.lineWidth = 2.2;
  ctx.setLineDash([7, 6]);
  const fallX = W * 0.5 + worldSwing * 0.85;
  ctx.beginPath(); ctx.moveTo(fallX, 174); ctx.lineTo(fallX, 340); ctx.stroke();
  ctx.restore();

  // Foreground skis pivoting around underfoot vs tip-pinned vs torso-locked
  const tipSwing = isIdeal
    ? rotRatio * 105
    : isTip
      ? chatter * 1.1 // tips stay weirdly pinned straight ahead!
      : rotRatio * 30; // skis seem less separated because whole body turned with them
  const tailShift = isTip ? -rotRatio * 68 + chatter : (isIdeal ? -rotRatio * 26 : 0);

  const drawPivotSki = (side) => {
    const bx = W * 0.5 + side * 114 + tailShift;
    const tx = W * 0.5 + side * 74 + tipSwing;
    const tipY = 320 + (isTip ? chatter * 0.5 : 0);
    const baseY = H + 10;

    ctx.save();
    // Snow shear edge glow (leading left edge pushing snow)
    if (rotRatio > 0.12) {
      ctx.strokeStyle = accent; ctx.lineWidth = 5.5; ctx.globalAlpha = 0.65;
      ctx.beginPath(); ctx.moveTo(bx - 36, baseY); ctx.lineTo(tx - 19, tipY + 4); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = '#142436'; ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(bx - 35, baseY);
    ctx.lineTo(tx - 19, tipY);
    ctx.quadraticCurveTo(tx, tipY - 22, tx + 19, tipY);
    ctx.lineTo(bx + 35, baseY);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.strokeStyle = 'rgba(255,255,255,0.88)'; ctx.lineWidth = 4.6;
    ctx.beginPath(); ctx.moveTo(bx, baseY); ctx.lineTo(tx, tipY + 4); ctx.stroke();
    ctx.strokeStyle = accent; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(tx - 13, tipY - 3); ctx.quadraticCurveTo(tx, tipY - 15, tx + 13, tipY - 3); ctx.stroke();
    ctx.restore();
    return { bx, tx, tipY, baseY };
  };

  const sL = drawPivotSki(-1);
  const sR = drawPivotSki(+1);

  // Lateral snow spray off left edge while skidding
  stepParticles(skidPivotPovParticles, stepDt, () => {
    if (rotRatio > 0.18 && skidPivotPovParticles.length < 65 && Math.random() < 0.72) {
      const ski = Math.random() < 0.5 ? sL : sR;
      const u = 0.15 + Math.random() * 0.7;
      skidPivotPovParticles.push({
        x: ski.tx + (ski.bx - ski.tx) * u - 16,
        y: ski.tipY + (ski.baseY - ski.tipY) * u,
        vx: -65 - Math.random() * 130,
        vy: -65 - Math.random() * 105,
        g: 220, r: 2.6 + Math.random() * 4.5, life: 1, decay: 1.35,
        color: '#E2ECF7', stroke: isIdeal ? 'rgba(21,128,86,0.45)' : 'rgba(223,74,38,0.48)'
      });
    }
  }, ctx);

  // Forward hands: locked steady downhill in Ideal; swinging sideways in Torso Twist!
  const handShiftX = isUpper ? rotRatio * 125 : 0;
  const handShiftY = isUpper ? rotRatio * 24 : 0;
  drawComPovHand(ctx, 118 + handShiftX, H - 56 + handShiftY, -1, { warning: isUpper });
  drawComPovHand(ctx, W - 118 + handShiftX, H - 56 - handShiftY * 0.4, 1, { warning: isUpper });

  // Visual teaching cues right in POV
  if (isIdeal) {
    if (rotRatio > 0.12) {
      drawArrowCanvas(ctx, W * 0.5, 294, W * 0.5 + rotRatio * 105, 294, '#158056', 4.6);
    }
    drawPillCanvas(ctx, W * 0.5, 250, t('✓ 視界と両手は正面固定・足元だけ回る', '✓ Horizon & hands face downhill — only skis pivot'), '#158056', 'center', 15);
  } else if (isTip) {
    drawPillCanvas(ctx, W * 0.5, 254, t('✕ トップが引っかかり後ろだけガタつく', '✕ Tips stick while tails chatter wildly'), '#DF4A26', 'center', 15);
  } else {
    drawArrowCanvas(ctx, W * 0.5, 214, W * 0.5 + worldSwing * 0.75, 214, '#DF4A26', 4.8);
    drawPillCanvas(ctx, W * 0.5, 254, t('✕ 視界と両手ごと横へ流れて不安定！', '✕ Whole view & hands twist off fall line!'), '#DF4A26', 'center', 15);
  }

  drawPillCanvas(ctx, 20, 32, t('スキーヤー目線（上下分離）', 'Skier POV (Separation)'), '#2563A6', 'left', 15.5, 'rgba(255,255,255,0.94)');
  const stepLabels = [
    t('① 抜重・フラット', '1. Unweight & Flat'),
    t('② 足元中心ピボット', '2. Underfoot Pivot'),
    t('③ 面でずらして減速', '3. Lateral Shear')
  ];
  drawPillCanvas(ctx, W - 20, 32, stepLabels[activeStep], accent, 'right', 14.5, 'rgba(255,255,255,0.94)');
}

/* ================= 03: TURN COMPARE (SYNCED SIDE + SKIER POV) ================= */
function toggleTurnPlay() {
  state.turnPlaying = !state.turnPlaying;
  updatePlayButtons();
}

function setTurnView(view) {
  state.turnView = view;
  applyDualView('turnViewsGrid', 'turnExtBox', 'turnPovBox', 'turnViewBothBtn', 'turnViewExtBtn', 'turnViewPovBtn', view);
  renderTurnCompare(0);
}

function setTurnMode(mode) {
  state.turnMode = mode;
  document.getElementById('turnBackBtn').className = 'pill-btn' + (mode === 'backseat' ? ' active-warn' : '');
  document.getElementById('turnNeutralBtn').className = 'pill-btn' + (mode === 'neutral' ? ' active-ideal' : '');
  renderTurnCompare(0);
}

function renderTurnPov(isBack, ph) {
  const c = document.getElementById('turnPovCanvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;

  // Approaching right-hand bend on snow!
  // Neutral tracks smoothly along the right-hand curve; Backseat shoots straight & drifts off to the outside (left)!
  const cycle = (ph * 0.55) % 1;
  const driftOff = isBack ? Math.sin(cycle * Math.PI) * 0.68 : 0;
  const curveFollow = 0.78;
  const horizonY = isBack ? 228 + Math.sin(ph * 16) * 2.2 : 166 + Math.sin(ph * 3.0) * 3.2;

  const { proj } = drawPovWorld(ctx, W, H, {
    horizonY,
    vpX: W * 0.5 + (isBack ? -driftOff * 70 : 32),
    roll: isBack ? Math.sin(ph * 8) * 0.015 : -0.055,
    curve: curveFollow,
    lateralShift: -driftOff,
    flowDist: ph * (isBack ? 3.8 : 2.3)
  });

  // Draw intended curving green turn track ahead on the snow
  ctx.save();
  ctx.strokeStyle = isBack ? 'rgba(21,128,86,0.58)' : 'rgba(21,128,86,0.82)';
  ctx.lineWidth = 6;
  ctx.setLineDash([12, 8]);
  ctx.beginPath();
  for (let s = 0; s <= 14; s++) {
    const p = proj(0.15, 0.95 + s * 0.65);
    if (s === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
  }
  ctx.stroke();
  ctx.setLineDash([]);

  // Course turn marker chevron pole on outside of bend
  const pGate = proj(-1.15, 2.8);
  ctx.fillStyle = '#DF4A26';
  ctx.fillRect(pGate.x - 4, pGate.y - 44 * pGate.s, 8, 44 * pGate.s);
  ctx.restore();

  const baseY = H + 8;
  if (isBack) {
    // Unloaded chattering tips refusing to steer into the right bend
    const liftL = 10 + Math.sin(ph * 5.0) * 6;
    const liftR = 10 + Math.sin(ph * 5.0 + 0.5) * 6;
    const wob = Math.sin(ph * 7.5) * 7;
    drawComPovSki(ctx, { baseX: 374, tipX: 406 + wob, baseY, tipY: 344, tipLift: liftL, highlightColor: 'rgba(223,74,38,0.55)', isLeft: true });
    drawComPovSki(ctx, { baseX: 586, tipX: 554 + wob, baseY, tipY: 344, tipLift: liftR, highlightColor: 'rgba(223,74,38,0.55)', isLeft: false });
    // Straight runaway red arrow showing overshoot past the green curve
    drawArrowCanvas(ctx, 476, 312, 412, 238, '#DF4A26', 5.2);
    drawComPovHand(ctx, 138, H - 14, -1, { tilt: -0.2, warning: true });
    drawComPovHand(ctx, W - 138, H - 14, 1, { tilt: 0.2, warning: true });
    drawPillCanvas(ctx, W * 0.5, 134, t('✕ トップの荷重が抜けて曲がれず直進！', '✕ Unloaded tips overshoot the turn!'), '#DF4A26', 'center', 16);
    drawPillCanvas(ctx, 210, 442, t('手が落ちて視界外', 'Hands dropped'), '#DF4A26', 'center', 14.5);
  } else {
    // Planted ski tips carving smoothly into the right-hand curve!
    drawComPovSki(ctx, { baseX: 374, tipX: 446, baseY, tipY: 320, highlightColor: 'rgba(21,128,86,0.58)', isLeft: true });
    drawComPovSki(ctx, { baseX: 586, tipX: 572, baseY, tipY: 320, highlightColor: 'rgba(21,128,86,0.58)', isLeft: false });
    drawArrowCanvas(ctx, 502, 304, 578, 240, '#158056', 5.2);
    drawComPovHand(ctx, 146, H - 88 + Math.sin(ph * 3) * 3, -1, { warning: false });
    drawComPovHand(ctx, W - 146, H - 88 + Math.sin(ph * 3) * 3, 1, { warning: false });
    drawPillCanvas(ctx, W * 0.5, 134, t('✓ 板先が雪を噛んでカーブ通り旋回', '✓ Planted tips carve cleanly around the bend'), '#158056', 'center', 16);
    drawPillCanvas(ctx, 210, 392, t('✓ 両手が視界内', '✓ Hands in view'), '#158056', 'center', 14.5);
  }

  drawPillCanvas(ctx, 20, 32, t('スキーヤー目線（カーブ進入）', 'Skier POV (Turn Entry)'), '#2563A6', 'left', 15.5, 'rgba(255,255,255,0.94)');
  drawPillCanvas(ctx, W - 20, 32, isBack ? t('後傾：舵が効かない', 'Backseat: No Steering') : t('基本姿勢：すね接地 OK', 'Neutral: Shins on Tongues'), isBack ? '#DF4A26' : '#158056', 'right', 14.5, 'rgba(255,255,255,0.94)');
}

function renderTurnCompare(dt) {
  const stepDt = state.turnPlaying ? dt : 0;
  if (stepDt > 0) state.turnPhase += stepDt;
  const ph = state.turnPhase;
  const isBack = state.turnMode === 'backseat';
  const c = document.getElementById('turnCanvas');
  if (c && state.turnView !== 'pov') {
    const ctx = c.getContext('2d');
    const W = c.width, H = c.height;
    const snowY = 472;
    drawDraftingSkyAndSnow(ctx, W, H, snowY, ph * (isBack ? 210 : 105), ph * (isBack ? 25 : 12));

    if (isBack) {
      const rock = (-1.6 - Math.sin(ph * 5) * 1.4) * Math.PI / 180;
      const chatter = Math.sin(ph * 22) * 1.3;
      const sp = SPRITES.comBackseat;
      if (spriteReady(sp)) {
        ctx.save();
        ctx.translate(460, 456); ctx.rotate(rock); ctx.translate(-460, -456 + chatter);
        ctx.drawImage(sp, 0, 0, W, H);
        ctx.restore();
      }
      drawArrowCanvas(ctx, 378, 300, 378, 464, '#DF4A26', 4.5, true);
      const tipLift = Math.sin(ph * 5) * 8;
      drawArrowCanvas(ctx, 692, 446 + tipLift, 692, 386 + tipLift, '#DF4A26', 4.8);
      drawPillCanvas(ctx, 345, 78, t('✕ 後傾：前輪が抜けて後輪が引っかかる車', '✕ Backseat: Light Front Tires, Locked Rear'), '#DF4A26', 'center', 16.5);
      drawPillCanvas(ctx, 730, 366, t('トップ荷重抜け・テールが舵をロック！', 'Unloaded tips — tails lock steering!'), '#DF4A26', 'center', 15);
      drawPillCanvas(ctx, 210, 314, t('腰と手が後方へ', 'Hips & hands back'), '#DF4A26', 'center', 15.5);
    } else {
      const bob = Math.sin(ph * 3.0) * 5;
      const sp = SPRITES.comIdeal;
      if (spriteReady(sp)) {
        ctx.save();
        ctx.translate(480, snowY);
        ctx.scale(1, 1 + Math.sin(ph * 3.0) * 0.012);
        ctx.drawImage(sp, -480, -snowY + bob * 0.45, W, H);
        ctx.restore();
      }
      drawArrowCanvas(ctx, 442, 268 + bob * 0.45, 442, 464, '#158056', 4.5, true);
      drawArrowCanvas(ctx, 645, 404, 645, 460, '#158056', 4.5);
      drawPillCanvas(ctx, 365, 78, t('✓ 基本姿勢：前後輪が接地して自在に旋回', '✓ Neutral Stance: Balanced Grip & Effortless Turn'), '#158056', 'center', 17);
      drawPillCanvas(ctx, 735, 388, t('トップが雪を噛みターン開始', 'Tips engage snow to carve'), '#158056', 'center', 16);
      drawPillCanvas(ctx, 725, 240, t('すねをブーツ前面へ軽く預ける', 'Shins press boot tongues'), '#2563A6', 'center', 15.5);
    }
    drawPillCanvas(ctx, 20, 32, t('横から（側面）', 'Side View'), '#142436', 'left', 15, 'rgba(255,255,255,0.94)');
  }

  if (state.turnView !== 'ext') {
    renderTurnPov(isBack, ph);
  }
}

/* ================= 04: POLE PROPULSION (SYNCED SIDE + SKIER POV) & V-SKATING ================= */
const poleParticles = [];
const polePovParticles = [];
let poleScroll = 0;

function togglePolePlay() {
  state.polePlaying = !state.polePlaying;
  updatePlayButtons();
}

function setPoleView(view) {
  state.poleView = view;
  applyDualView('poleViewsGrid', 'poleExtBox', 'polePovBox', 'poleViewBothBtn', 'poleViewExtBtn', 'poleViewPovBtn', view);
  renderPole(0);
}

function updatePole() {
  const deg = Number(document.getElementById('poleAngleRange').value);
  document.getElementById('poleAngleVal').textContent = `${deg}°`;
  const rad = deg * Math.PI / 180;
  const cosPct = Math.round(Math.cos(rad) * 100);
  const sinPct = Math.round(Math.sin(rad) * 100);
  document.getElementById('poleCosVal').textContent = `${cosPct}%`;
  document.getElementById('poleSinVal').textContent = `${sinPct}%`;
  document.getElementById('poleCosBar').style.width = `${cosPct}%`;
  document.getElementById('poleSinBar').style.width = `${sinPct}%`;

  const tag = document.getElementById('poleModeTag');
  const tip = document.getElementById('poleTip');
  if (deg < 28) {
    tag.className = 'tag tag-warn';
    tag.textContent = t('注意：硬い雪で滑りやすい', 'CAUTION: HARDPACK SLIP');
    tip.textContent = t('28°未満は推進効率は高い反面、硬い雪面で先端が後ろへ抜けやすい角度です。実際は65〜75°で突いて30〜45°まで押し切る動作が安全です。', 'Below ~28°, tips tend to slip on hardpack snow despite high cos θ. Plant dynamically near 65–75° and drive back through 30–45°.');
  } else if (deg <= 50) {
    tag.className = 'tag tag-ideal';
    tag.textContent = t('平地・低速：推進', 'FLAT: PROPULSION');
    tip.textContent = t('実際は65〜75°で突き、おへそを前へ倒す体重で30〜45°まで後ろへ押し切ると F cos θ が安全に最大化されます（硬い雪では28°未満で滑りやすい）。', 'Plant near 65–75° and drive back to 30–45° using core weight to maximize F cos θ safely (below ~28° risks slipping on hardpack).');
  } else {
    tag.className = 'tag tag-primary';
    tag.textContent = t('高速：リズム保持', 'FAST: RHYTHM PLANT');
    tip.textContent = t('高速滑走では65〜75°ほどに立てて手首だけで軽く突き、ターンのタイミング取りとバランス保持に集中します（雪への引っかかり防止）。', 'At higher speeds, plant upright around 65–75° with a light wrist tap purely for turn timing and balance without snagging the snow.');
  }
  renderPole(0);
}

function renderPolePov(stepDt, deg, rad, cyc, isFlat) {
  const c = document.getElementById('polePovCanvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;
  const cosPct = Math.round(Math.cos(rad) * 100);

  // Core lean forward dip during flat double-pole push vs steady high-speed stance
  const coreDip = isFlat ? Math.sin(cyc * Math.PI) * 18 : Math.sin(cyc * Math.PI) * 3;
  drawPovWorld(ctx, W, H, {
    horizonY: (isFlat ? 202 : 162) + coreDip,
    vpX: W * 0.5,
    flowDist: poleScroll / 55,
    isFlat
  });

  // Parallel skis gliding down flat cat-track or fast groomer
  drawComPovSki(ctx, { baseX: 374, tipX: 416, baseY: H + 8, tipY: 326 + coreDip * 0.4, highlightColor: isFlat ? 'rgba(21,128,86,0.35)' : 'rgba(37,99,166,0.35)', isLeft: true });
  drawComPovSki(ctx, { baseX: 586, tipX: 544, baseY: H + 8, tipY: 326 + coreDip * 0.4, highlightColor: isFlat ? 'rgba(21,128,86,0.35)' : 'rgba(37,99,166,0.35)', isLeft: false });

  // Forward surge chevrons on flat push (scales with F cos θ)
  if (isFlat && cyc > 0.3) {
    const pulse = Math.sin(((cyc - 0.3) / 0.7) * Math.PI);
    ctx.save();
    ctx.strokeStyle = `rgba(21,128,86,${0.25 + 0.55 * pulse * Math.cos(rad)})`;
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    [278, 250].forEach((yy, idx) => {
      const sp = 56 - idx * 14;
      ctx.beginPath();
      ctx.moveTo(W * 0.5 - sp, yy + 10); ctx.lineTo(W * 0.5, yy - 10); ctx.lineTo(W * 0.5 + sp, yy + 10);
      ctx.stroke();
    });
    ctx.restore();
  }

  // Draw full 3D perspective ski poles & gloved hands in POV!
  const drawPovPoleArm = (side) => {
    if (isFlat) {
      // Double-pole push cycle: reach forward (cyc=0) -> plant & drive back past hips (cyc=1)
      const hx = W * 0.5 + side * (255 + cyc * 115);
      const hy = 352 + cyc * 128 + coreDip * 0.4;
      // Basket plants on snow forward (y=368) and drives backward off bottom-side as you surge ahead!
      const bx = W * 0.5 + side * (232 + cyc * 155);
      const by = 398 + cyc * 145;

      ctx.save();
      // Pole shaft & snow basket
      ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(hx, hy - 14); ctx.lineTo(bx, by); ctx.stroke();
      // Basket ring on snow
      ctx.fillStyle = '#0F172A'; ctx.strokeStyle = '#DF4A26'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(bx, by, 13, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Push force arrow when driving back
      if (cyc > 0.35 && cyc < 0.92) {
        drawArrowCanvas(ctx, bx, by - 14, bx - side * 14, by - 64, '#158056', 4.2);
      }
      ctx.restore();
      drawComPovHand(ctx, hx, hy, side, { tilt: side * (0.12 - cyc * 0.25), warning: false });
      return { bx, by };
    } else {
      // High-speed upright rhythm tap: hands stay calm & compact; gentle wrist tap forward!
      const isTapSide = (Math.floor(state.polePhase) % 2 === 0) ? (side > 0) : (side < 0);
      const tap = isTapSide ? Math.sin(cyc * Math.PI) : 0;
      const hx = W * 0.5 + side * (305 - tap * 26);
      const hy = 418 - tap * 12;
      const bx = hx + side * 16 - side * tap * 10;
      const by = hy + 96 - tap * 22;

      ctx.save();
      ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(hx, hy - 14); ctx.lineTo(bx, by); ctx.stroke();
      ctx.fillStyle = '#2563A6';
      ctx.beginPath(); ctx.ellipse(bx, by, 10, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      if (tap > 0.65) {
        ctx.strokeStyle = 'rgba(37,99,166,0.75)'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(bx, by, 14 + tap * 10, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
      drawComPovHand(ctx, hx, hy, side, { tilt: 0, warning: false });
      return { bx, by };
    }
  };

  const pL = drawPovPoleArm(-1);
  const pR = drawPovPoleArm(+1);

  stepParticles(polePovParticles, stepDt, () => {
    if (isFlat && cyc > 0.45 && polePovParticles.length < 36 && Math.random() < 0.65) {
      const p = Math.random() < 0.5 ? pL : pR;
      polePovParticles.push({
        x: p.bx, y: p.by,
        vx: (Math.random() - 0.5) * 45, vy: -35 - Math.random() * 45,
        g: 180, r: 2.2 + Math.random() * 3.2, life: 0.9, decay: 1.7,
        color: '#E2ECF7', stroke: 'rgba(51,65,85,0.4)'
      });
    }
  }, ctx);

  const cueTxt = isFlat
    ? t(`おへそを前へ倒し両ストックで後方へ押す (推進 ${cosPct}%)`, `Lean navel forward & drive poles back (Thrust ${cosPct}%)`)
    : t('高速時は手を静かに保ち、手首だけで軽くチョンと突く', 'At speed: keep hands calm, light wrist tap for rhythm');
  drawPillCanvas(ctx, W * 0.5, 212, cueTxt, isFlat ? '#158056' : '#2563A6', 'center', 14.5, 'rgba(255,255,255,0.94)');
  drawPillCanvas(ctx, 20, 32, t('スキーヤー目線（ストック操作）', 'Skier POV (Pole Action)'), '#2563A6', 'left', 15.5, 'rgba(255,255,255,0.94)');
  drawPillCanvas(ctx, W - 20, 32, `θ = ${deg}°  ${isFlat ? t('平地推進', 'Flat Push') : t('リズム突き', 'Rhythm Tap')}`, isFlat ? '#158056' : '#2563A6', 'right', 14.5, 'rgba(255,255,255,0.94)');
}

function renderPole(dt) {
  const deg = Number(document.getElementById('poleAngleRange').value);
  const rad = deg * Math.PI / 180;
  const cosPct = Math.round(Math.cos(rad) * 100);
  const sinPct = Math.round(Math.sin(rad) * 100);
  const isFlat = deg <= 50;

  // Double-poling cycle speed: steady rhythmic on flats, quick rhythm tap at high angle
  const stepDt = state.polePlaying ? dt : 0;
  if (stepDt > 0) state.polePhase += stepDt * (isFlat ? 1.55 : 2.1);
  const cyc = (Math.sin(state.polePhase * Math.PI) + 1) / 2; // 0 = reach/plant, 1 = push back
  const surge = isFlat ? Math.cos(rad) * (100 + 180 * Math.pow(cyc, 1.5)) : 165;
  if (stepDt > 0) poleScroll += stepDt * surge;

  const c = document.getElementById('poleCanvas');
  if (c && state.poleView !== 'pov') {
    const ctx = c.getContext('2d');
    const W = c.width, H = c.height;
    const snowY = 478;
    drawDraftingSkyAndSnow(ctx, W, H, snowY, poleScroll, poleScroll * 0.12);

    // Blend smoothly between pole-flat-reach-sprite (forward plant) & pole-flat-sprite (drive back)
    const reachAlpha = Math.max(0, Math.min(1, 1 - cyc * 1.4 + 0.15));
    const pushAlpha = Math.max(0, Math.min(1, cyc * 1.4 - 0.15));
    const shiftX = (cyc - 0.5) * (isFlat ? 18 : 6);
    const bobY = Math.sin(cyc * Math.PI) * (isFlat ? 7 : 3);

    const spReach = SPRITES.poleReach;
    const spPush = SPRITES.poleFlat;
    if (spriteReady(spReach)) {
      ctx.save();
      ctx.globalAlpha = reachAlpha;
      ctx.drawImage(spReach, shiftX, bobY, W, H);
      ctx.restore();
    }
    if (spriteReady(spPush)) {
      ctx.save();
      ctx.globalAlpha = pushAlpha;
      ctx.drawImage(spPush, shiftX, bobY, W, H);
      ctx.restore();
    }

    // Puff of snow when poles push off behind boots
    stepParticles(poleParticles, stepDt, () => {
      if (cyc > 0.65 && poleParticles.length < 30 && Math.random() < 0.6) {
        poleParticles.push({
          x: 252 + shiftX, y: snowY - 4,
          vx: -95 - Math.random() * 60, vy: -22 - Math.random() * 28,
          r: 2.2 + Math.random() * 3.5, life: 0.85, decay: 1.9, color: '#DCE7F3', stroke: 'rgba(100,116,139,0.35)'
        });
      }
    }, ctx);

    // Pivoting θ guide anchored at pole hand zone
    const hx = 430 + shiftX, hy = 345;
    const pLen = (snowY - hy) / Math.max(0.28, Math.sin(rad));
    const tipX = Math.max(48, hx - Math.cos(rad) * pLen);
    ctx.save();
    ctx.strokeStyle = '#DF4A26'; ctx.lineWidth = 4; ctx.setLineDash([10, 7]);
    ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(tipX, snowY); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#DF4A26'; ctx.beginPath(); ctx.arc(tipX, snowY, 7, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Equal scale (175) so horizontal F cos θ and vertical F sin θ share true geometric proportions
    const thrustLen = 175 * Math.cos(rad);
    const vertLen = 175 * Math.sin(rad);
    drawArrowCanvas(ctx, 642, 326, Math.min(912, 642 + thrustLen), 326, '#158056', 6.5);
    drawArrowCanvas(ctx, 642, 326, 642, 326 - vertLen, '#2563A6', 4.8, true);

    drawPillCanvas(ctx, 20, 32, t('横から（側面）', 'Side View'), '#142436', 'left', 15, 'rgba(255,255,255,0.94)');
    drawPillCanvas(ctx, Math.max(96, Math.min(390, tipX)), 512, `θ = ${deg}°`, '#DF4A26', 'center', 17);
    drawPillCanvas(ctx, 760, 376, `F cos θ (${cosPct}%)`, '#158056', 'center', 16.5);
    drawPillCanvas(ctx, 762, Math.max(108, 326 - vertLen + 6), `F sin θ (${sinPct}%)`, '#2563A6', 'center', 16);
  }

  if (state.poleView !== 'ext') {
    renderPolePov(stepDt, deg, rad, cyc, isFlat);
  }
}

const VSKATE_CYCLE = 2.8;
const VSKATE_CAM_VY = 340;
const VSKATE_STEP_TARGETS = [0.19, 0.39, 0.69, 0.89];
const vskateParticles = [];
const vskateRearParticles = [];
let vskateScroll = 0;
let lastVskateStep = -1;

function vskateSmoothstep(x) {
  const u = Math.max(0, Math.min(1, x));
  return u * u * (3 - 2 * u);
}

function evalVskateEdgeDeg(rawP) {
  const p = ((rawP % 1) + 1) % 1;
  if (p < 0.28) {
    return 22 + 18 * Math.sin(Math.PI * (p / 0.28));
  }
  if (p < 0.50) {
    return 22 * (1 - vskateSmoothstep((p - 0.28) / 0.22));
  }
  if (p < 0.85) {
    return 0;
  }
  return 22 * vskateSmoothstep((p - 0.85) / 0.15);
}

function evalVskateFoot(rawP, side) {
  const p = ((rawP % 1) + 1) % 1;
  if (p < 0.28) {
    const s = p / 0.28;
    return {
      dx: side * (73 + 42 * s),
      dy: -2 + 116 * s,
      angle: side * (18 + 10 * s),
      lift: 0,
      edgeBite: Math.sin(Math.PI * s),
      role: 'push'
    };
  }
  if (p < 0.50) {
    const r = (p - 0.28) / 0.22;
    const er = vskateSmoothstep(r);
    return {
      dx: side * (115 + (22 - 115) * er + 18 * Math.sin(Math.PI * r)),
      dy: 114 + (-26 - 114) * er + 12 * Math.sin(Math.PI * r),
      angle: side * (28 + (18 - 28) * er),
      lift: Math.sin(Math.PI * r),
      edgeBite: 0,
      role: 'lift'
    };
  }
  const g = (p - 0.50) / 0.50;
  const worldForward = 156 * g + 26 * Math.sin(Math.PI * g);
  return {
    dx: side * (22 + worldForward * (51 / 156)),
    dy: -26 + 24 * g - 26 * Math.sin(Math.PI * g),
    angle: side * 18,
    lift: 0,
    edgeBite: 0,
    role: 'glide'
  };
}

function evalVskateWeightRight(u) {
  const p = ((u % 1) + 1) % 1;
  if (p < 0.28) return vskateSmoothstep(p / 0.28);
  if (p < 0.50) return 1.0;
  if (p < 0.78) return 1.0 - vskateSmoothstep((p - 0.50) / 0.28);
  return 0.0;
}

function getVskateStepInfo(u) {
  if (u < 0.28) return { idx: 0, prog: u / 0.28, color: '#158056' };
  if (u < 0.50) return { idx: 1, prog: (u - 0.28) / 0.22, color: '#C97A10' };
  if (u < 0.78) return { idx: 2, prog: (u - 0.50) / 0.28, color: '#158056' };
  return { idx: 3, prog: (u - 0.78) / 0.22, color: '#C97A10' };
}

function setVskateView(view) {
  state.vskateView = view === 'front' ? 'front' : (view === 'pov' ? 'pov' : 'rear');
  const rearBtn = document.getElementById('vskateViewRearBtn');
  const frontBtn = document.getElementById('vskateViewFrontBtn');
  const povBtn = document.getElementById('vskateViewPovBtn');
  if (rearBtn) rearBtn.classList.toggle('active-primary', state.vskateView === 'rear');
  if (frontBtn) frontBtn.classList.toggle('active-primary', state.vskateView === 'front');
  if (povBtn) povBtn.classList.toggle('active-primary', state.vskateView === 'pov');
  vskateRearParticles.length = 0;
  renderVskate(0);
}

function setVskateArmMode(mode) {
  state.vskateArmMode = mode === 'swing' ? 'swing' : 'pole';
  const poleBtn = document.getElementById('vskateArmPoleBtn');
  const swingBtn = document.getElementById('vskateArmSwingBtn');
  if (poleBtn) poleBtn.classList.toggle('active-ideal', state.vskateArmMode === 'pole');
  if (swingBtn) swingBtn.classList.toggle('active-ideal', state.vskateArmMode === 'swing');
  renderVskate(0);
}

function toggleVskatePlay() {
  state.vskatePlaying = !state.vskatePlaying;
  updatePlayButtons();
}

function toggleVskateSpeed() {
  state.vskateSpeed = state.vskateSpeed < 1 ? 1 : 0.5;
  updatePlayButtons();
}

function jumpVskateStep(stepIdx) {
  state.vskatePlaying = false;
  const targetU = VSKATE_STEP_TARGETS[stepIdx] ?? 0.14;
  state.vskatePhase = targetU * VSKATE_CYCLE;
  vskateParticles.length = 0;
  vskateRearParticles.length = 0;
  updatePlayButtons();
  renderVskate(0);
}

function drawVskateSkiPath(ctx, lTip, lTail, wTip, wWaist, wTail) {
  ctx.beginPath();
  ctx.moveTo(0, -lTip);
  ctx.bezierCurveTo(wTip * 0.95, -lTip, wTip, -lTip + 24, wTip * 0.92, -lTip + 46);
  ctx.quadraticCurveTo(wWaist, -4, wTail * 0.94, lTail - 16);
  ctx.quadraticCurveTo(wTail * 0.9, lTail, 0, lTail);
  ctx.quadraticCurveTo(-wTail * 0.9, lTail, -wTail * 0.94, lTail - 16);
  ctx.quadraticCurveTo(-wWaist, -4, -wTip * 0.92, -lTip + 46);
  ctx.bezierCurveTo(-wTip, -lTip + 24, -wTip * 0.95, -lTip, 0, -lTip);
  ctx.closePath();
}

function drawVskateSkiShadow(ctx, x, y, foot) {
  const rad = foot.angle * Math.PI / 180;
  const sx = x + foot.lift * 20;
  const sy = y + foot.lift * 26 + 4;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(rad);
  drawVskateSkiPath(ctx, 132, 102, 11.5, 8.2, 10.8);
  ctx.fillStyle = foot.lift > 0.02
    ? `rgba(20,36,54,${0.10 + 0.07 * (1 - foot.lift)})`
    : 'rgba(20,36,54,0.16)';
  ctx.fill();
  ctx.restore();
}

function drawVskateSkiAndBoot(ctx, x, y, foot, side) {
  const rad = foot.angle * Math.PI / 180;
  const scale = 1 + foot.lift * 0.072;
  const liftOffY = -foot.lift * 16;
  const edgeSquash = 1 - foot.edgeBite * 0.13;
  const isPush = foot.role === 'push';
  const isLift = foot.role === 'lift';
  const isGlide = foot.role === 'glide';
  const inSign = -side; // inside edge faces toward center: +1 for Left ski, -1 for Right ski

  ctx.save();
  ctx.translate(x, y + liftOffY);
  ctx.rotate(rad);
  ctx.scale(scale * edgeSquash, scale);

  // Soft role halo beneath ski
  if (isGlide) {
    drawVskateSkiPath(ctx, 136, 106, 15, 11.5, 14.2);
    ctx.fillStyle = 'rgba(37,99,166,0.11)';
    ctx.fill();
  } else if (isPush && foot.edgeBite > 0.12) {
    ctx.save();
    ctx.strokeStyle = `rgba(21,128,86,${0.26 + foot.edgeBite * 0.34})`;
    ctx.lineWidth = 8.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(inSign * 9.5, -98);
    ctx.lineTo(inSign * 9.5, 80);
    ctx.stroke();
    ctx.restore();
  } else if (isLift && foot.lift > 0.05) {
    drawVskateSkiPath(ctx, 136, 106, 14.5, 11.2, 13.8);
    ctx.fillStyle = `rgba(201,122,16,${0.12 * foot.lift})`;
    ctx.fill();
  }

  // Main ski body (architectural pen & wash)
  const grad = ctx.createLinearGradient(-12, 0, 12, 0);
  grad.addColorStop(0, '#CBD5E1');
  grad.addColorStop(0.35, '#F8FAFC');
  grad.addColorStop(0.75, '#E2E8F0');
  grad.addColorStop(1, '#94A3B8');
  drawVskateSkiPath(ctx, 132, 102, 11.5, 8.2, 10.8);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 2.1;
  ctx.strokeStyle = '#142436';
  ctx.stroke();

  // Ski camber rib & subtle tip accent
  ctx.strokeStyle = 'rgba(20,36,54,0.22)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, -114);
  ctx.lineTo(0, 86);
  ctx.stroke();

  ctx.fillStyle = isPush ? '#158056' : (isLift ? '#C97A10' : '#2563A6');
  ctx.beginPath();
  ctx.moveTo(0, -126);
  ctx.quadraticCurveTo(8, -122, 8.4, -108);
  ctx.lineTo(-8.4, -108);
  ctx.quadraticCurveTo(-8, -122, 0, -126);
  ctx.closePath();
  ctx.fill();

  // Highlighted biting inside edge during push
  if (isPush) {
    ctx.strokeStyle = '#158056';
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(inSign * 9.5, -104);
    ctx.quadraticCurveTo(inSign * 7.8, -6, inSign * 9.8, 86);
    ctx.stroke();
  } else if (isLift) {
    ctx.strokeStyle = '#C97A10';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([6, 4]);
    drawVskateSkiPath(ctx, 135, 105, 13.5, 10.0, 12.8);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Binding plate & toe/heel pieces
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.roundRect(-9, -36, 18, 72, 3.5);
  ctx.fill();
  ctx.fillStyle = '#142436';
  ctx.beginPath();
  ctx.roundRect(-10.5, -34, 21, 15, 3);
  ctx.roundRect(-9.8, 22, 19.6, 17, 3);
  ctx.fill();

  // Ski boot shell
  ctx.fillStyle = '#E2E8F0';
  ctx.strokeStyle = '#142436';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(-9.5, -26);
  ctx.quadraticCurveTo(0, -35, 9.5, -26);
  ctx.lineTo(10.5, 22);
  ctx.quadraticCurveTo(0, 31, -10.5, 22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Boot buckles
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 1.8;
  for (const by of [-12, -2, 8]) {
    ctx.beginPath();
    ctx.moveTo(-8.8, by);
    ctx.lineTo(8.8, by);
    ctx.stroke();
  }

  // Boot cuff / ankle collar
  ctx.fillStyle = isPush ? '#D8EFE5' : (isLift ? '#FBF0DA' : '#DCE9F7');
  ctx.strokeStyle = isPush ? '#158056' : (isLift ? '#C97A10' : '#2563A6');
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(0, 14, 10, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Crisp L / R micro badge on ski tail
  ctx.save();
  ctx.translate(0, 68);
  ctx.rotate(-rad);
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = isPush ? '#158056' : (isLift ? '#C97A10' : '#2563A6');
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.fillStyle = '#142436';
  ctx.font = '800 11.5px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(side < 0 ? t('左', 'L') : t('右', 'R'), 0, 0.5);
  ctx.restore();

  ctx.restore();
}

function drawTaperedLimb(ctx, x1, y1, r1, x2, y2, r2, strokeColor, lw, accentStripe = null) {
  const dx = x2 - x1, dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ang = Math.atan2(dy, dx);
  const nx = -dy / len, ny = dx / len;

  const grad = ctx.createLinearGradient(x1 + nx * r1, y1 + ny * r1, x1 - nx * r1, y1 - ny * r1);
  grad.addColorStop(0, '#CBD5E1');
  grad.addColorStop(0.32, '#F8FAFC');
  grad.addColorStop(0.76, '#E2E8F0');
  grad.addColorStop(1, '#B8C4D4');

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x1 + nx * r1, y1 + ny * r1);
  ctx.lineTo(x2 + nx * r2, y2 + ny * r2);
  ctx.arc(x2, y2, r2, ang + Math.PI / 2, ang - Math.PI / 2, true);
  ctx.lineTo(x1 - nx * r1, y1 - ny * r1);
  ctx.arc(x1, y1, r1, ang - Math.PI / 2, ang + Math.PI / 2, true);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = lw;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Subtle architectural fabric highlight down the center of the limb
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = Math.max(2, (r1 + r2) * 0.22);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1 + nx * (r1 * 0.2), y1 + ny * (r1 * 0.2));
  ctx.lineTo(x2 + nx * (r2 * 0.2), y2 + ny * (r2 * 0.2));
  ctx.stroke();

  if (accentStripe) {
    ctx.strokeStyle = accentStripe.color;
    ctx.globalAlpha = accentStripe.alpha;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    const s = accentStripe.side;
    ctx.beginPath();
    ctx.moveTo(x1 + nx * s * (r1 * 0.72), y1 + ny * s * (r1 * 0.72));
    ctx.lineTo(x2 + nx * s * (r2 * 0.72), y2 + ny * s * (r2 * 0.72));
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawVskateLeg(ctx, hipX, hipY, footX, footY, foot, side) {
  const liftOffY = -foot.lift * 16;
  const rad = foot.angle * Math.PI / 180;
  const ankleX = footX - Math.sin(rad) * 14;
  const ankleY = footY + liftOffY + Math.cos(rad) * 14;

  let kneeX = (hipX + ankleX) * 0.5;
  let kneeY = (hipY + ankleY) * 0.5;
  if (foot.role === 'glide') {
    kneeX += Math.sin(rad) * 20;
    kneeY -= Math.cos(rad) * 20;
  } else if (foot.role === 'push') {
    kneeX += side * 3;
  } else {
    kneeX += side * 10 * foot.lift;
    kneeY -= 18 * foot.lift;
  }

  const accent = foot.role === 'push' ? '#158056' : (foot.role === 'lift' ? '#C97A10' : '#2563A6');

  ctx.save();
  // Soft grounded or airborne leg shadow
  ctx.strokeStyle = foot.lift > 0.05 ? 'rgba(20,36,54,0.08)' : 'rgba(20,36,54,0.12)';
  ctx.lineWidth = 22;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(hipX + 4, hipY + 6);
  ctx.lineTo(kneeX + 6 + foot.lift * 12, kneeY + 8 + foot.lift * 16);
  ctx.lineTo(ankleX + 8 + foot.lift * 18, ankleY + 10 + foot.lift * 22);
  ctx.stroke();

  // Natural tapered ski-pants thigh & shin (no robotic knee/hip bolts!)
  const stripe = {
    color: accent,
    alpha: foot.role === 'glide' ? 0.50 : 0.78,
    side: side > 0 ? 1 : -1
  };
  drawTaperedLimb(ctx, hipX, hipY, 14.5, kneeX, kneeY, 11.2, '#142436', 2.0);
  drawTaperedLimb(ctx, kneeX, kneeY, 10.6, ankleX, ankleY, 8.2, '#142436', 2.0, stripe);

  // Two subtle graphite knee-fabric crease lines for pen-and-wash character
  const limbAng = Math.atan2(ankleY - hipY, ankleX - hipX) + Math.PI / 2;
  ctx.strokeStyle = 'rgba(20,36,54,0.36)';
  ctx.lineWidth = 1.4;
  ctx.lineCap = 'round';
  for (const off of [-3.5, 3.5]) {
    const cxk = kneeX + Math.cos(limbAng) * off * 0.4;
    const cyk = kneeY + off;
    ctx.beginPath();
    ctx.moveTo(cxk - 6, cyk + 1);
    ctx.quadraticCurveTo(cxk, cyk - 2.4, cxk + 6, cyk + 1);
    ctx.stroke();
  }
  ctx.restore();
}

function drawVskateTracks(ctx, cx, cy, uNow) {
  // 1) Clean twin parallel blue glide rails only during glide phase
  const maxAge = 1.8;
  const dtAge = 0.012;
  for (const side of [-1, 1]) {
    const phaseOffset = side < 0 ? 0 : 0.5;
    let prev = null;
    for (let age = maxAge; age >= 0; age -= dtAge) {
      const f = evalVskateFoot(uNow - age + phaseOffset, side);
      if (f.role !== 'glide') {
        prev = null;
        continue;
      }
      const alpha = Math.max(0.05, 1 - age / maxAge);
      const x = cx + f.dx;
      const y = cy + f.dy + age * VSKATE_CAM_VY;
      const rad = f.angle * Math.PI / 180;
      const rx = Math.cos(rad) * 6.5;
      const ry = Math.sin(rad) * 6.5;
      if (prev && y > -60 && y < 600) {
        ctx.save();
        ctx.strokeStyle = `rgba(37,99,166,${alpha * 0.22})`;
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(prev.x - prev.rx, prev.y - prev.ry);
        ctx.lineTo(x - rx, y - ry);
        ctx.moveTo(prev.x + prev.rx, prev.y + prev.ry);
        ctx.lineTo(x + rx, y + ry);
        ctx.stroke();
        ctx.restore();
      }
      prev = { x, y, rx, ry };
    }
  }

  // 2) Full-length carved herringbone push imprints (\  /  \  /)
  for (const side of [-1, 1]) {
    const pushStart = side < 0 ? 0 : 0.5;
    const inSign = -side;
    for (let cycleBack = 0; cycleBack <= 2; cycleBack++) {
      const rawAge = uNow - pushStart + cycleBack;
      if (rawAge < 0 || rawAge > 1.85) continue;

      const activePush = rawAge < 0.28;
      const footRef = evalVskateFoot(activePush ? rawAge : 0.14, side);
      const age = activePush ? 0 : rawAge - 0.14;
      const px = cx + footRef.dx;
      const py = cy + footRef.dy + age * VSKATE_CAM_VY;
      if (py < -160 || py > 680) continue;

      const grow = activePush ? 0.35 + 0.65 * (rawAge / 0.28) : 1;
      const fade = Math.max(0.08, 1 - age / 1.85);
      const alpha = (activePush ? 0.36 * grow : 0.34 * fade);
      const grooveAng = (activePush ? footRef.angle : side * 23) * Math.PI / 180;
      const halfTip = 95 * grow;
      const halfTail = 80 * grow;

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(grooveAng);
      ctx.lineCap = 'round';

      // Soft displaced snow ridge beside the edge cut
      ctx.strokeStyle = `rgba(148,163,184,${alpha * 0.72})`;
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(inSign * 12.5, -halfTip + 4);
      ctx.lineTo(inSign * 12.5, halfTail + 4);
      ctx.stroke();

      // Sharp carved emerald-slate inside-edge herringbone groove
      ctx.strokeStyle = `rgba(21,128,86,${alpha})`;
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.moveTo(inSign * 9.0, -halfTip);
      ctx.lineTo(inSign * 9.0, halfTail);
      ctx.stroke();

      ctx.restore();
    }
  }
}

function drawVskateSkierTorso(ctx, hipX, hipY, wR) {
  ctx.save();
  ctx.translate(hipX, hipY - 6);
  ctx.rotate((wR - 0.5) * 0.14);
  ctx.globalAlpha = 0.30;

  // Subtle architectural jacket shoulders & sleeve hints (matching wedge-top-sprite style)
  const jGrad = ctx.createLinearGradient(-56, 0, 56, 0);
  jGrad.addColorStop(0, '#CBD5E1');
  jGrad.addColorStop(0.5, '#F8FAFC');
  jGrad.addColorStop(1, '#CBD5E1');
  ctx.fillStyle = jGrad;
  ctx.strokeStyle = '#142436';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-54, 4);
  ctx.bezierCurveTo(-56, -24, -28, -32, 0, -32);
  ctx.bezierCurveTo(28, -32, 56, -24, 54, 4);
  ctx.bezierCurveTo(46, 22, 22, 24, 0, 24);
  ctx.bezierCurveTo(-22, 24, -46, 22, -54, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sleeve seams
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-36, -18); ctx.quadraticCurveTo(-32, 2, -38, 16);
  ctx.moveTo(36, -18); ctx.quadraticCurveTo(32, 2, 38, 16);
  ctx.stroke();

  // Top-down ski helmet with vent slots
  const hGrad = ctx.createRadialGradient(-4, -14, 2, 0, -10, 20);
  hGrad.addColorStop(0, '#FFFFFF');
  hGrad.addColorStop(1, '#CBD5E1');
  ctx.fillStyle = hGrad;
  ctx.strokeStyle = '#142436';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(0, -10, 17, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2.0;
  ctx.lineCap = 'round';
  for (const vx of [-7, 0, 7]) {
    ctx.beginPath();
    ctx.moveTo(vx, -20);
    ctx.lineTo(vx, -8);
    ctx.stroke();
  }
  ctx.restore();
}

function drawVskateTelemetryInset(ctx, stepInfo, L, R, wR) {
  const px = 694, py = 18, pw = 248, ph = 198;
  ctx.save();

  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 12);
  ctx.fill();
  ctx.stroke();

  // 1) Active Step Badge + Progress Bar
  const stepLabels = [
    t('① 左エッジで蹴る', '1. Left Edge Push'),
    t('② 左足を浮かせて戻す', '2. Left Lift & Return'),
    t('③ 右エッジで蹴る', '3. Right Edge Push'),
    t('④ 右足を浮かせて戻す', '4. Right Lift & Return')
  ];
  ctx.fillStyle = stepInfo.color;
  ctx.font = '800 16.5px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(stepLabels[stepInfo.idx], px + 14, py + 30);

  const pBarX = px + 14, pBarY = py + 42, pBarW = pw - 28;
  ctx.fillStyle = 'rgba(20,36,54,0.10)';
  ctx.beginPath();
  ctx.roundRect(pBarX, pBarY, pBarW, 5, 3);
  ctx.fill();
  ctx.fillStyle = stepInfo.color;
  ctx.beginPath();
  ctx.roundRect(pBarX, pBarY, Math.max(8, pBarW * stepInfo.prog), 5, 3);
  ctx.fill();

  // Divider
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(px + 14, py + 58);
  ctx.lineTo(px + pw - 14, py + 58);
  ctx.stroke();

  // 2) Weight Transfer Bar
  const rPct = Math.round(wR * 100);
  const lPct = 100 - rPct;
  ctx.font = '800 14px "JetBrains Mono", "Noto Sans JP", sans-serif';
  ctx.fillStyle = lPct >= 50 ? '#2563A6' : '#64748B';
  ctx.textAlign = 'left';
  ctx.fillText(`${t('左', 'L')} ${lPct}%`, px + 14, py + 82);
  ctx.fillStyle = '#475569';
  ctx.font = '700 11.5px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(t('重心', 'Balance'), px + pw / 2, py + 81);
  ctx.font = '800 14px "JetBrains Mono", "Noto Sans JP", sans-serif';
  ctx.fillStyle = rPct >= 50 ? '#2563A6' : '#64748B';
  ctx.textAlign = 'right';
  ctx.fillText(`${t('右', 'R')} ${rPct}%`, px + pw - 14, py + 82);

  const barX = px + 14, barY = py + 93, barW = pw - 28, barH = 12;
  ctx.fillStyle = '#E2E8F0';
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, barH, 6);
  ctx.fill();

  const lW = (barW * lPct) / 100;
  if (lW > 1) {
    ctx.fillStyle = lPct >= 50 ? '#2563A6' : '#94A3B8';
    ctx.beginPath();
    ctx.roundRect(barX, barY, lW, barH, 6);
    ctx.fill();
  }
  if (barW - lW > 1) {
    ctx.fillStyle = rPct >= 50 ? '#2563A6' : '#94A3B8';
    ctx.beginPath();
    ctx.roundRect(barX + lW, barY, barW - lW, barH, 6);
    ctx.fill();
  }
  const dotX = barX + barW * wR;
  ctx.fillStyle = '#DF4A26';
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(dotX, barY + barH / 2, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 3) Large Side-by-Side L / R Role Pills
  const roleMeta = (role) => {
    if (role === 'push') return { label: t('エッジ蹴り', 'EDGE PUSH'), color: '#158056', bg: '#ECF8F2' };
    if (role === 'lift') return { label: t('空中・戻し', 'LIFT'), color: '#C97A10', bg: '#FEF5E6' };
    return { label: t('滑走・荷重', 'GLIDE'), color: '#2563A6', bg: '#EBF2FA' };
  };
  const by = py + 122;
  const bw = (pw - 36) / 2;
  [[t('左足 (L)', 'LEFT (L)'), L, px + 14], [t('右足 (R)', 'RIGHT (R)'), R, px + 22 + bw]].forEach(([name, foot, bx]) => {
    const meta = roleMeta(foot.role);
    ctx.fillStyle = meta.bg;
    ctx.strokeStyle = meta.color;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, 62, 9);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#475569';
    ctx.font = '700 13px "JetBrains Mono", "Noto Sans JP", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(name, bx + bw / 2, by + 23);

    ctx.fillStyle = meta.color;
    ctx.font = '800 15px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
    ctx.fillText(meta.label, bx + bw / 2, by + 47);
  });

  ctx.restore();
}

function drawVskateRearBackground(ctx, W, H, cx, horizonY, snowY, viewDir) {
  // Sky gradient above horizon
  const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
  sky.addColorStop(0, '#FFFFFF');
  sky.addColorStop(1, '#F2F7FD');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, horizonY);

  // Subtle distant alpine ridge ink line
  ctx.save();
  ctx.strokeStyle = 'rgba(100,116,139,0.18)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, horizonY - 26);
  ctx.lineTo(130, horizonY - 68);
  ctx.lineTo(255, horizonY - 38);
  ctx.lineTo(410, horizonY - 82);
  ctx.lineTo(570, horizonY - 40);
  ctx.lineTo(735, horizonY - 74);
  ctx.lineTo(860, horizonY - 34);
  ctx.lineTo(W, horizonY - 52);
  ctx.stroke();
  ctx.restore();

  // Groomed snow plane
  const sg = ctx.createLinearGradient(0, horizonY, 0, H);
  sg.addColorStop(0, '#F8FBFF');
  sg.addColorStop(1, '#E6EEF7');
  ctx.fillStyle = sg;
  ctx.fillRect(0, horizonY, W, H - horizonY);

  // Perspective receding grooming lines converging to vanishing point (cx, horizonY)
  ctx.save();
  ctx.strokeStyle = 'rgba(148,163,184,0.18)';
  ctx.lineWidth = 1.3;
  const spreads = [-520, -340, -180, -72, 72, 180, 340, 520];
  for (const sp of spreads) {
    ctx.beginPath();
    ctx.moveTo(cx + sp * 0.08, horizonY);
    ctx.lineTo(cx + sp, H);
    ctx.stroke();
  }
  // Subtle receding V-track guide rays along the ~18° gait lanes
  ctx.strokeStyle = 'rgba(37,99,166,0.13)';
  ctx.lineWidth = 1.8;
  ctx.setLineDash([7, 7]);
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + s * 6, horizonY);
    ctx.lineTo(cx + s * 210, H);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Scrolling horizontal perspective depth ticks driven by vskateScroll
  const tickCount = 6;
  const scrollNorm = ((vskateScroll * viewDir) / 140 % 1 + 1) % 1;
  ctx.strokeStyle = 'rgba(148,163,184,0.22)';
  ctx.lineWidth = 1.25;
  for (let i = 0; i < tickCount; i++) {
    const tLin = (i + scrollNorm) / tickCount;
    const tPersp = tLin * tLin;
    const yy = horizonY + 12 + tPersp * (H - horizonY - 12);
    const halfSpan = 80 + tPersp * 370;
    ctx.beginPath();
    ctx.moveTo(cx - halfSpan, yy);
    ctx.lineTo(cx - halfSpan + 18 + tPersp * 30, yy);
    ctx.moveTo(cx + halfSpan - 18 - tPersp * 30, yy);
    ctx.lineTo(cx + halfSpan, yy);
    ctx.stroke();
  }
  ctx.restore();

  // Crisp horizontal snow surface baseline at snowY
  ctx.save();
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, snowY);
  ctx.lineTo(W, snowY);
  ctx.stroke();

  // Subtle vertical dashed centerline
  ctx.strokeStyle = 'rgba(100,116,139,0.20)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 8]);
  ctx.beginPath();
  ctx.moveTo(cx, 74);
  ctx.lineTo(cx, snowY);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

function drawVskateRearSkiAndBoot(ctx, footData, isFront, snowY) {
  const { foot, side, screenSide, edgeDeg, skiRollRad, footX, shadowY, skiBaseY, liftPx, contactX, contactY, halfW, inSign } = footData;
  const isPush = foot.role === 'push';
  const isLift = foot.role === 'lift';
  const isGlide = foot.role === 'glide';
  const roleColor = isPush ? '#158056' : (isLift ? '#C97A10' : '#2563A6');
  const roleTint = isPush ? '#D8EFE5' : (isLift ? '#FBF0DA' : '#DCE9F7');

  // 1) Ground shadow on snow plane directly beneath ski
  const shadowScale = 1 + foot.lift * 0.42;
  ctx.save();
  ctx.fillStyle = foot.lift > 0.02
    ? `rgba(20,36,54,${0.08 + 0.09 * (1 - foot.lift)})`
    : 'rgba(20,36,54,0.19)';
  ctx.beginPath();
  ctx.ellipse(footX, shadowY + 3, 24 * shadowScale, 4.8 * (1 + foot.lift * 0.25), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Subtle lift clearance indicator when airborne
  if (isLift && liftPx > 8) {
    ctx.save();
    ctx.strokeStyle = 'rgba(201,122,16,0.52)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(footX, shadowY + 1);
    ctx.lineTo(footX, skiBaseY + 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // 2) Foreshortened ski body receding/advancing to convey V-angle
  const vRatio = Math.min(1.4, Math.abs(foot.angle) / 22);
  const skiMidX = contactX - inSign * halfW * Math.cos(skiRollRad);
  const skiMidY = contactY - inSign * halfW * Math.sin(skiRollRad);
  ctx.save();
  if (!isFront) {
    // Rear view: tail closest, ski runs away & slightly outward toward upturned tip
    const tipX = skiMidX + screenSide * (18 + 20 * vRatio);
    const tipY = skiMidY - 28;
    ctx.fillStyle = isGlide ? '#E8EFF8' : '#E2E8F0';
    ctx.strokeStyle = isLift ? '#C97A10' : '#142436';
    ctx.lineWidth = 1.8;
    if (isLift) ctx.setLineDash([5, 3]);
    ctx.beginPath();
    ctx.moveTo(skiMidX - 13, skiMidY - 6);
    ctx.lineTo(tipX - 8, tipY);
    ctx.quadraticCurveTo(tipX, tipY - 8, tipX + 8, tipY);
    ctx.lineTo(skiMidX + 13, skiMidY - 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    // Tip accent patch
    ctx.fillStyle = roleColor;
    ctx.beginPath();
    ctx.moveTo(tipX - 6, tipY - 1);
    ctx.quadraticCurveTo(tipX, tipY - 7, tipX + 6, tipY - 1);
    ctx.lineTo(tipX + 4, tipY + 3);
    ctx.lineTo(tipX - 4, tipY + 3);
    ctx.closePath();
    ctx.fill();
  } else {
    // Front view: heel/tail recedes slightly behind & inward
    const tailX = skiMidX - screenSide * (8 + 10 * vRatio);
    const tailY = skiMidY - 19;
    ctx.fillStyle = '#E2E8F0';
    ctx.strokeStyle = isLift ? '#C97A10' : '#142436';
    ctx.lineWidth = 1.6;
    if (isLift) ctx.setLineDash([5, 3]);
    ctx.beginPath();
    ctx.moveTo(skiMidX - 12, skiMidY - 6);
    ctx.lineTo(tailX - 9, tailY);
    ctx.lineTo(tailX + 9, tailY);
    ctx.lineTo(skiMidX + 12, skiMidY - 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();

  // 3) Cross-section ski plank pivoted directly around its inside-edge contact point (no snow clipping)
  ctx.save();
  ctx.translate(contactX, contactY);
  ctx.rotate(skiRollRad);

  const x0 = inSign > 0 ? -(halfW * 2) : 0;
  const wBar = halfW * 2;
  const plankGrad = ctx.createLinearGradient(x0, -8, x0 + wBar, 0);
  plankGrad.addColorStop(0, '#CBD5E1');
  plankGrad.addColorStop(0.5, '#F8FAFC');
  plankGrad.addColorStop(1, '#94A3B8');

  // Soft role halo beneath plank
  if (isGlide) {
    ctx.fillStyle = 'rgba(37,99,166,0.16)';
    ctx.beginPath();
    ctx.roundRect(x0 - 3, -10, wBar + 6, 13, 4);
    ctx.fill();
  } else if (isPush && foot.edgeBite > 0.12) {
    ctx.fillStyle = `rgba(21,128,86,${0.22 + foot.edgeBite * 0.25})`;
    ctx.beginPath();
    ctx.arc(0, -1, 8 + foot.edgeBite * 4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = plankGrad;
  ctx.strokeStyle = isLift ? '#C97A10' : '#142436';
  ctx.lineWidth = 2.0;
  if (isLift) ctx.setLineDash([5, 3]);
  ctx.beginPath();
  ctx.roundRect(x0, -8, wBar, 8, 2.5);
  ctx.fill();
  ctx.stroke();
  ctx.setLineDash([]);

  // Highlight biting inside edge in vivid emerald
  if (isPush) {
    ctx.strokeStyle = '#158056';
    ctx.lineWidth = 4.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -1);
    ctx.lineTo(-inSign * 11, -1);
    ctx.stroke();
  } else if (isGlide) {
    ctx.strokeStyle = '#2563A6';
    ctx.lineWidth = 3.0;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x0 + 2, -1);
    ctx.lineTo(x0 + wBar - 2, -1);
    ctx.stroke();
  }

  // Upturned tip accent in front view
  if (isFront) {
    const tipCx = -inSign * halfW;
    ctx.fillStyle = roleColor;
    ctx.strokeStyle = '#142436';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(tipCx - 9, -6);
    ctx.quadraticCurveTo(tipCx, -16, tipCx + 9, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Binding plate & heel/toe block centered on ski plank
  const bCx = -inSign * halfW;
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.roundRect(bCx - 11, -14, 22, 6.5, 2);
  ctx.fill();

  // Ski boot shell (rear shows heel spine + strap; front shows toe box + 3 buckles)
  const bootGrad = ctx.createLinearGradient(bCx - 12, -46, bCx + 12, -14);
  bootGrad.addColorStop(0, '#F8FAFC');
  bootGrad.addColorStop(0.6, '#E2E8F0');
  bootGrad.addColorStop(1, '#CBD5E1');
  ctx.fillStyle = bootGrad;
  ctx.strokeStyle = '#142436';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(bCx - 11.5, -14);
  ctx.lineTo(bCx - 10.5, -42);
  ctx.quadraticCurveTo(bCx, -47, bCx + 10.5, -42);
  ctx.lineTo(bCx + 11.5, -14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Role-tinted upper boot cuff collar
  ctx.fillStyle = roleTint;
  ctx.strokeStyle = roleColor;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.roundRect(bCx - 11.2, -43, 22.4, 9.5, 3);
  ctx.fill();
  ctx.stroke();

  if (!isFront) {
    // Rear view: central heel spine & lower power ridge
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(bCx, -32);
    ctx.lineTo(bCx, -16);
    ctx.stroke();
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(bCx - 5.5, -24, 11, 5);
  } else {
    // Front view: rounded toe cap & 3 horizontal buckles
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.9;
    for (const by of [-30, -24, -18]) {
      ctx.beginPath();
      ctx.moveTo(bCx - 8.5, by);
      ctx.lineTo(bCx + 8.5, by);
      ctx.stroke();
    }
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.ellipse(bCx, -14, 9.5, 3.4, 0, Math.PI, 0, false);
    ctx.fill();
  }

  ctx.restore();

  // Small inline edge angle readout in open space beside biting inside edge
  if (isPush && foot.edgeBite > 0.15) {
    ctx.save();
    ctx.font = '800 12px "JetBrains Mono", "Noto Sans JP", sans-serif';
    ctx.textAlign = inSign > 0 ? 'left' : 'right';
    ctx.textBaseline = 'middle';
    const tx = contactX + inSign * 14;
    const ty = snowY - 11;
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    const lbl = `~${Math.round(edgeDeg)}°`;
    ctx.strokeText(lbl, tx, ty);
    ctx.fillStyle = '#158056';
    ctx.fillText(lbl, tx, ty);
    ctx.restore();
  }

  // Crisp L / R micro badge below snow line
  ctx.save();
  ctx.translate(footX, snowY + 25);
  ctx.fillStyle = 'rgba(255,255,255,0.96)';
  ctx.beginPath();
  ctx.arc(0, 0, 11.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = roleColor;
  ctx.lineWidth = 2.0;
  ctx.stroke();
  ctx.fillStyle = '#142436';
  ctx.font = '800 11.5px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(side < 0 ? t('左', 'L') : t('右', 'R'), 0, 0.5);
  ctx.restore();
}

function drawVskateRearLeg(ctx, footData) {
  const { foot, screenSide, hipSocketX, hipSocketY, ankleX, ankleY } = footData;
  const midX = (hipSocketX + ankleX) * 0.5;
  const midY = (hipSocketY + ankleY) * 0.5;
  let kneeX = midX;
  let kneeY = midY;
  if (foot.role === 'glide') {
    kneeX += screenSide * 4;
    kneeY += 4;
  } else if (foot.role === 'push') {
    // Subtle inward knee angulation driving the biting inside edge
    kneeX -= screenSide * (8 * foot.edgeBite);
    kneeY -= 2;
  } else {
    kneeX += screenSide * (12 * foot.lift);
    kneeY -= 12 * foot.lift;
  }

  const accent = foot.role === 'push' ? '#158056' : (foot.role === 'lift' ? '#C97A10' : '#2563A6');
  const stripe = {
    color: accent,
    alpha: foot.role === 'glide' ? 0.52 : 0.85,
    side: screenSide > 0 ? 1 : -1
  };

  ctx.save();
  // Subtle leg pendulum fulcrum & radius ray on lifted swinging leg
  if (foot.role === 'lift' && foot.lift > 0.08) {
    ctx.strokeStyle = `rgba(201,122,16,${(0.32 + foot.lift * 0.30).toFixed(2)})`;
    ctx.lineWidth = 2.0;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(hipSocketX, hipSocketY);
    ctx.lineTo(ankleX, ankleY);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  drawTaperedLimb(ctx, hipSocketX, hipSocketY, 16.5, kneeX, kneeY, 12.2, '#142436', 2.1, stripe);
  drawTaperedLimb(ctx, kneeX, kneeY, 11.6, ankleX, ankleY, 8.6, '#142436', 2.1, stripe);

  // Two subtle graphite knee fabric crease lines
  ctx.strokeStyle = 'rgba(20,36,54,0.34)';
  ctx.lineWidth = 1.4;
  ctx.lineCap = 'round';
  for (const off of [-3.5, 3.5]) {
    ctx.beginPath();
    ctx.moveTo(kneeX - 7, kneeY + off + 1);
    ctx.quadraticCurveTo(kneeX, kneeY + off - 2.2, kneeX + 7, kneeY + off + 1);
    ctx.stroke();
  }

  // Highlight hip fulcrum ring on active lifting leg
  if (foot.role === 'lift' && foot.lift > 0.08) {
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#C97A10';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(hipSocketX, hipSocketY, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawVskateRearUpperBody(ctx, hipX, hipY, shoulderX, shoulderY, shoulderRoll, u, wR, viewDir, isFront, snowY, dataL, dataR) {
  const isSwing = state.vskateArmMode === 'swing';
  let torsoCrunch = 0;
  let poleAlpha = 0.86;
  let poleLW = 2.6;
  let sCycle = 0;
  let pPush = 0;

  if (!isSwing) {
    sCycle = ((u * 2) % 1 + 1) % 1;
    if (sCycle < 0.56) {
      pPush = sCycle / 0.56;
      torsoCrunch = Math.sin(Math.PI * pPush) * 6;
    }
  }

  const shY = shoulderY + torsoCrunch;
  const shScreenL = { x: shoulderX - 42, y: shY + 2 - Math.sin(shoulderRoll) * 42 };
  const shScreenR = { x: shoulderX + 42, y: shY + 2 + Math.sin(shoulderRoll) * 42 };
  const armSwing = Math.sin(2 * Math.PI * (u + 0.06));

  const buildArm = (s) => {
    const screenSide = s * viewDir;
    const sh = {
      x: shoulderX + screenSide * 42,
      y: shY + 2 + screenSide * Math.sin(shoulderRoll) * 42
    };
    const sameFootX = s < 0 ? dataL.footX : dataR.footX;
    let el, h, tipX, tipY, planted = false, showPlantMark = false;

    if (!isSwing) {
      if (sCycle < 0.56) {
        const e = vskateSmoothstep(pPush);
        el = {
          x: shoulderX + screenSide * (62 + 4 * Math.sin(Math.PI * pPush)),
          y: shY + 24 + 22 * e,
          z: 10 - 34 * e
        };
        h = {
          x: shoulderX + screenSide * (56 + 18 * e),
          y: shY + 4 + 68 * e,
          z: 38 - 76 * e
        };
        const rawTipX = shoulderX + screenSide * (126 + 24 * e);
        tipX = screenSide < 0
          ? Math.max(272, Math.min(rawTipX, sameFootX - 38))
          : Math.min(688, Math.max(rawTipX, sameFootX + 38));
        tipY = snowY;
        planted = true;
        showPlantMark = pPush > 0.04 && pPush < 0.96;
        poleAlpha = 0.86;
        poleLW = 2.6;
      } else {
        const pRec = (sCycle - 0.56) / 0.44;
        const er = vskateSmoothstep(pRec);
        const liftArc = Math.sin(Math.PI * pRec);
        el = {
          x: shoulderX + screenSide * (62 + 6 * liftArc),
          y: shY + 46 - 22 * er,
          z: -24 + 34 * er
        };
        h = {
          x: shoulderX + screenSide * (74 - 18 * er),
          y: shY + 72 - 68 * er - 8 * liftArc,
          z: -38 + 76 * er
        };
        const rawTipX = shoulderX + screenSide * (150 - 24 * er);
        tipX = screenSide < 0
          ? Math.max(272, Math.min(rawTipX, sameFootX - 38))
          : Math.min(688, Math.max(rawTipX, sameFootX + 38));
        tipY = snowY - 38 * liftArc;
        poleAlpha = 0.56;
        poleLW = 2.2;
      }
    } else {
      const fwd = s < 0 ? armSwing : -armSwing;
      const k = (fwd + 1) * 0.5;
      el = {
        x: shoulderX + screenSide * (64 - 8 * k),
        y: shY + 34 - 6 * k,
        z: -24 + 38 * k
      };
      h = {
        x: shoulderX + screenSide * (70 - 34 * k),
        y: shY + 48 - 36 * k,
        z: -22 + 66 * k
      };
      tipX = screenSide < 0
        ? Math.max(272, Math.min(h.x - 66, sameFootX - 38))
        : Math.min(688, Math.max(h.x + 66, sameFootX + 38));
      tipY = Math.min(snowY - 38, h.y + 122 - 22 * k);
      poleAlpha = 0.62;
      poleLW = 2.2;
    }

    const inFrontOfBody = isFront ? (h.z >= 0) : (h.z <= 0);
    return { sh, el, h, tipX, tipY, planted, showPlantMark, poleAlpha, poleLW, inFrontOfBody };
  };

  const arms = [buildArm(-1), buildArm(1)];

  const drawArmAndPole = (arm) => {
    const depth = isFront ? arm.h.z : -arm.h.z;
    const gScale = Math.max(0.86, Math.min(1.14, 1 + depth * 0.0035));
    const dx = arm.tipX - arm.h.x;
    const dy = arm.tipY - arm.h.y;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const gripX = arm.h.x - ux * 9;
    const gripY = arm.h.y - uy * 9;

    // Ski pole shaft, snow basket & ground contact ring
    ctx.save();
    if (arm.planted && arm.showPlantMark) {
      ctx.fillStyle = 'rgba(21,128,86,0.18)';
      ctx.strokeStyle = 'rgba(21,128,86,0.52)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(arm.tipX, snowY + 1, 8.5, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.globalAlpha = arm.poleAlpha;
    ctx.strokeStyle = arm.planted ? '#334155' : '#64748B';
    ctx.lineWidth = arm.poleLW;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(gripX, gripY);
    ctx.lineTo(arm.tipX, arm.tipY);
    ctx.stroke();
    // Slight pole handle grip cap
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = arm.poleLW + 1.8;
    ctx.beginPath();
    ctx.moveTo(gripX, gripY);
    ctx.lineTo(arm.h.x + ux * 6, arm.h.y + uy * 6);
    ctx.stroke();
    // Snow basket angled perpendicular to shaft near tip
    const bx = arm.h.x + dx * 0.90;
    const by = arm.h.y + dy * 0.90;
    const bAng = Math.atan2(dy, dx) - Math.PI / 2;
    ctx.strokeStyle = arm.planted ? '#158056' : '#64748B';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.ellipse(bx, by, 7.2, 2.3, bAng, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Upper arm & foreshortened forearm
    drawTaperedLimb(ctx, arm.sh.x, arm.sh.y, 9.8, arm.el.x, arm.el.y, 8.0, '#142436', 1.9);
    drawTaperedLimb(ctx, arm.el.x, arm.el.y, 7.8, arm.h.x, arm.h.y, 6.5 * gScale, '#142436', 1.9);

    // Glove with subtle cuff/grip detail
    ctx.save();
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#142436';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(arm.h.x, arm.h.y, 7.4 * gScale, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(226,232,240,0.55)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(arm.h.x - uy * 3.5 * gScale, arm.h.y + ux * 3.5 * gScale);
    ctx.lineTo(arm.h.x + uy * 3.5 * gScale, arm.h.y - ux * 3.5 * gScale);
    ctx.stroke();
    ctx.restore();
  };

  // 1) Draw arms & poles located behind torso relative to camera
  arms.filter(a => !a.inFrontOfBody).forEach(drawArmAndPole);

  // 2) Tapered athletic ski jacket (rounded shoulders)
  ctx.save();
  const jGrad = ctx.createLinearGradient(shoulderX - 46, shY, shoulderX + 46, shY);
  jGrad.addColorStop(0, '#CBD5E1');
  jGrad.addColorStop(0.32, '#F8FAFC');
  jGrad.addColorStop(0.70, '#E9F0F8');
  jGrad.addColorStop(1, '#B8C4D4');
  ctx.fillStyle = jGrad;
  ctx.strokeStyle = '#142436';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(shScreenL.x - 3, shScreenL.y + 8);
  ctx.bezierCurveTo(shScreenL.x - 4, shScreenL.y - 12, shoulderX - 18, shY - 15, shoulderX, shY - 15);
  ctx.bezierCurveTo(shoulderX + 18, shY - 15, shScreenR.x + 4, shScreenR.y - 12, shScreenR.x + 3, shScreenR.y + 8);
  ctx.quadraticCurveTo(shoulderX + 34, (shY + hipY) * 0.5 + 4, hipX + 30, hipY + 7);
  ctx.quadraticCurveTo(hipX, hipY + 14, hipX - 30, hipY + 7);
  ctx.quadraticCurveTo(shoulderX - 34, (shY + hipY) * 0.5 + 4, shScreenL.x - 3, shScreenL.y + 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Jacket detail lines distinguishing Rear vs Front instantly
  if (!isFront) {
    // Rear: subtle shoulder yoke + center back seam
    ctx.strokeStyle = 'rgba(71,85,105,0.42)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(shScreenL.x + 4, shScreenL.y + 12);
    ctx.quadraticCurveTo(shoulderX, shY + 18, shScreenR.x - 4, shScreenR.y + 12);
    ctx.moveTo(shoulderX, shY + 16);
    ctx.lineTo(hipX, hipY + 5);
    ctx.stroke();
  } else {
    // Front: dark center zipper + crisp collar V-lapel
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(shoulderX, shY - 6);
    ctx.lineTo(hipX, hipY + 9);
    ctx.stroke();
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(shoulderX - 13, shY - 8);
    ctx.lineTo(shoulderX, shY + 6);
    ctx.lineTo(shoulderX + 13, shY - 8);
    ctx.stroke();
  }

  // Neck gaiter (subtle shadow beneath helmet)
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.roundRect(shoulderX - 11, shY - 18, 22, 12, 4);
  ctx.fill();

  // Ski helmet
  const hx = shoulderX, hy = shY - 36;
  const hGrad = ctx.createRadialGradient(hx - 6, hy - 8, 3, hx, hy, 28);
  hGrad.addColorStop(0, '#FFFFFF');
  hGrad.addColorStop(1, '#CBD5E1');
  ctx.fillStyle = hGrad;
  ctx.strokeStyle = '#142436';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(hx, hy, 23, 25, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (!isFront) {
    // Rear: dark horizontal goggle strap + back clip + subtle top vents
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 5.6;
    ctx.beginPath();
    ctx.moveTo(hx - 22, hy + 2);
    ctx.quadraticCurveTo(hx, hy + 6, hx + 22, hy + 2);
    ctx.stroke();
    ctx.fillStyle = '#475569';
    ctx.strokeStyle = '#142436';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(hx - 5.5, hy - 1.5, 11, 9, 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    for (const vx of [-7, 0, 7]) {
      ctx.beginPath();
      ctx.moveTo(hx + vx, hy - 18);
      ctx.lineTo(hx + vx, hy - 9);
      ctx.stroke();
    }
  } else {
    // Front: reflective blue-slate ski goggles + crisp white sheen
    const gGrad = ctx.createLinearGradient(hx - 17, hy - 8, hx + 17, hy + 10);
    gGrad.addColorStop(0, '#1E3A5F');
    gGrad.addColorStop(0.55, '#2563A6');
    gGrad.addColorStop(1, '#3B82F6');
    ctx.fillStyle = gGrad;
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(hx - 17.5, hy - 6, 35, 16, 7);
    ctx.fill();
    ctx.stroke();
    // Diagonal lens reflection sheen
    ctx.strokeStyle = 'rgba(255,255,255,0.68)';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(hx - 11, hy + 5);
    ctx.lineTo(hx - 4, hy - 2);
    ctx.moveTo(hx - 3, hy + 6);
    ctx.lineTo(hx + 4, hy - 1);
    ctx.stroke();
    // Chin / face gaiter hint
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.roundRect(hx - 11, hy + 12, 22, 9, 4);
    ctx.fill();
  }
  ctx.restore();

  // 3) Draw arms & poles located in front of torso relative to camera
  arms.filter(a => a.inFrontOfBody).forEach(drawArmAndPole);
}

function renderVskatePov(ctx, W, H, u, L, R, wR, stepInfo, dt) {
  const stepDt = state.vskatePlaying ? dt * state.vskateSpeed : 0;
  const isPush = stepInfo.idx === 0 || stepInfo.idx === 2;
  const weightShift = (wR - 0.5) * 2; // -1 (over L ski) .. +1 (over R ski)
  const pushDip = Math.max(L.edgeBite, R.edgeBite) * 14;
  const camLat = weightShift * 0.24;

  drawPovWorld(ctx, W, H, {
    horizonY: 196 + pushDip,
    vpX: W * 0.5 - weightShift * 26,
    roll: weightShift * 0.035,
    lateralShift: camLat,
    flowDist: vskateScroll / 92,
    isFlat: true
  });

  // Map top-down V-skate foot kinematics (dx, dy, angle, lift, edgeBite) into 1st-person ski view!
  const drawVskatePovSki = (foot, side) => {
    const isGliding = foot.role === 'glide';
    const isPushing = foot.role === 'push';
    const isLifted = foot.role === 'lift';

    // Relative to camera center (which shifts over the gliding foot!)
    const camOffX = weightShift * 68;
    const baseX = W * 0.5 + foot.dx * 1.48 - camOffX;
    const baseY = H + 24 + foot.dy * 0.52 - foot.lift * 34;
    const angRad = (foot.angle * 0.92) * Math.PI / 180;
    const skiLen = 215;
    const tipX = baseX + Math.sin(angRad) * skiLen;
    const tipY = baseY - Math.cos(angRad) * skiLen;

    // Ground shadow stays on snow when foot lifts cleanly!
    ctx.save();
    ctx.fillStyle = isLifted ? 'rgba(30,41,59,0.22)' : 'rgba(30,41,59,0.13)';
    const shY = foot.lift * 36;
    ctx.beginPath();
    ctx.moveTo(baseX - 30, baseY + shY + 4);
    ctx.lineTo(tipX - 16, tipY + shY + 4);
    ctx.lineTo(tipX + 16, tipY + shY + 4);
    ctx.lineTo(baseX + 30, baseY + shY + 4);
    ctx.closePath(); ctx.fill();
    ctx.restore();

    const hlCol = isPushing ? 'rgba(21,128,86,0.72)' : isGliding ? 'rgba(37,99,166,0.48)' : 'rgba(201,122,16,0.52)';
    drawComPovSki(ctx, {
      baseX, tipX, baseY, tipY,
      baseHalfW: 32, tipHalfW: 17,
      highlightColor: hlCol,
      isLeft: side < 0
    });

    // Push force arrow off inside edge (action: outward-back against snow, matching top/rear views)
    if (isPushing && foot.edgeBite > 0.2) {
      drawArrowCanvas(ctx, (baseX + tipX) * 0.5, (baseY + tipY) * 0.5 - 24, (baseX + tipX) * 0.5 + side * 56, (baseY + tipY) * 0.5 + 24, '#158056', 4.8);
    }
    return { baseX, baseY, tipX, tipY, foot, side };
  };

  // Draw grounded ski first, lifted ski on top
  const leftTop = L.lift > R.lift;
  const sA = leftTop ? drawVskatePovSki(R, +1) : drawVskatePovSki(L, -1);
  const sB = leftTop ? drawVskatePovSki(L, -1) : drawVskatePovSki(R, +1);
  const sL = leftTop ? sB : sA;
  const sR = leftTop ? sA : sB;

  // Snow spray off kicking inside edge
  stepParticles(vskateRearParticles, stepDt, () => {
    if (!state.vskatePlaying) return;
    const pusher = L.edgeBite > 0.25 ? sL : (R.edgeBite > 0.25 ? sR : null);
    if (pusher && vskateRearParticles.length < 48 && Math.random() < 0.72) {
      const uP = 0.2 + Math.random() * 0.6;
      vskateRearParticles.push({
        x: pusher.tipX + (pusher.baseX - pusher.tipX) * uP,
        y: pusher.tipY + (pusher.baseY - pusher.tipY) * uP,
        vx: pusher.side * (65 + Math.random() * 95),
        vy: -45 - Math.random() * 75,
        g: 210, r: 2.2 + Math.random() * 4.0, life: 0.9, decay: 1.5,
        color: '#E2ECF7', stroke: 'rgba(21,128,86,0.45)'
      });
    }
  }, ctx);

  // Hands: Pole Push (double-pole with each kick) OR Arm Swing (alternating opposite leg)!
  const halfU = (u * 2) % 1;
  if (state.vskateArmMode === 'pole') {
    const pushCyc = Math.sin(halfU * Math.PI);
    const hxOff = 310 + pushCyc * 45;
    const hyPos = 415 + pushCyc * 58;
    drawComPovHand(ctx, W * 0.5 - hxOff, hyPos, -1, { warning: false });
    drawComPovHand(ctx, W * 0.5 + hxOff, hyPos, 1, { warning: false });
  } else {
    const sw = Math.sin(u * Math.PI * 2); // alternates left/right forward
    drawComPovHand(ctx, 134, 438 + sw * 46, -1, { warning: false });
    drawComPovHand(ctx, W - 134, 438 - sw * 46, 1, { warning: false });
  }

  // Top-left POV badge + Top-right Weight-Transfer HUD + Bottom live step cue
  drawPillCanvas(ctx, 20, 32, t('スキーヤー目線（V字スケーティング）', 'Skier POV (V-Skating)'), '#2563A6', 'left', 15, 'rgba(255,255,255,0.94)');

  const ix = 716, iy = 18, iw = 226, ih = 84;
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.94)'; ctx.strokeStyle = '#64748B'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(ix, iy, iw, ih, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#142436'; ctx.font = '700 13.5px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(wR > 0.5 ? t('重心 → 右足（滑走足）', 'Balance → Right Glide Ski') : t('重心 → 左足（滑走足）', 'Balance → Left Glide Ski'), ix + iw / 2, iy + 28);
  // Weight balance slider bar
  const barX = ix + 34, barW = iw - 68;
  ctx.fillStyle = '#E2E8F0'; ctx.beginPath(); ctx.roundRect(barX, iy + 46, barW, 10, 5); ctx.fill();
  const dotX = barX + barW * wR;
  ctx.fillStyle = isPush ? '#158056' : '#2563A6';
  ctx.beginPath(); ctx.arc(dotX, iy + 51, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#475569'; ctx.font = '700 11.5px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
  ctx.textAlign = 'left'; ctx.fillText(t('左', 'L'), ix + 10, iy + 55);
  ctx.textAlign = 'right'; ctx.fillText(t('右', 'R'), ix + iw - 10, iy + 55);
  ctx.restore();

  const povCue = [
    t('① 右足へ重心を移し、左足インエッジで斜め後ろへ蹴る', '1. Stack over R ski; push diagonally back with L inside edge'),
    t('② 右足1本でスーッと滑りながら、左足を浮かせて戻す', '2. Glide smoothly on R ski while lifting L ski back in'),
    t('③ 左足へ重心を移し、右足インエッジで斜め後ろへ蹴る', '3. Stack over L ski; push diagonally back with R inside edge'),
    t('④ 左足1本でスーッと滑りながら、右足を浮かせて戻す', '4. Glide smoothly on L ski while lifting R ski back in')
  ][stepInfo.idx];
  drawPillCanvas(ctx, 480, 506, povCue, stepInfo.color, 'center', 14.5);
}

function renderVskateRear(u, L, R, wR, stepInfo, dt) {
  const c = document.getElementById('vskateRearCanvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;
  if (state.vskateView === 'pov') {
    renderVskatePov(ctx, W, H, u, L, R, wR, stepInfo, dt);
    return;
  }
  const cx = 480, horizonY = 262, snowY = 418;
  const viewDir = state.vskateView === 'front' ? -1 : 1;
  const isFront = viewDir < 0;
  const latScale = 0.86;

  drawVskateRearBackground(ctx, W, H, cx, horizonY, snowY, viewDir);

  // Synchronized pelvis / center of gravity position
  const hipOffTop = (L.dx * (1 - wR) + R.dx * wR) * 0.88;
  const hipX = cx + hipOffTop * latScale * viewDir;
  const hipDip = Math.max(L.edgeBite, R.edgeBite) * 7;
  const hipY = 248 + hipDip;
  const pelvisRoll = (wR - 0.5) * 0.055 * viewDir;
  const hipHalf = 25;

  // Steady counter-angulated shoulders
  const shoulderX = hipX * 0.84 + cx * 0.16;
  const shoulderY = hipY - 82;
  const shoulderRoll = -(wR - 0.5) * 0.03 * viewDir;

  // Background pendulum sweep zone arc centered at (hipX, hipY)
  ctx.save();
  ctx.strokeStyle = 'rgba(100,116,139,0.28)';
  ctx.lineWidth = 1.8;
  ctx.setLineDash([5, 6]);
  ctx.beginPath();
  ctx.arc(hipX, hipY, 152, Math.PI / 2 - 0.76, Math.PI / 2 + 0.76, false);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Build synchronized foot & joint geometry for both legs
  const makeFootData = (foot, side, rawP) => {
    const screenSide = side * viewDir;
    const inSign = -screenSide;
    const edgeDeg = evalVskateEdgeDeg(rawP);
    const skiRollRad = -screenSide * edgeDeg * Math.PI / 180;
    const halfW = 16;
    const footX = cx + foot.dx * latScale * viewDir;
    const depthY = Math.max(-5, Math.min(7, foot.dy * 0.06 * viewDir));
    const shadowY = snowY + depthY;
    const liftPx = foot.lift * 42;
    const skiBaseY = shadowY - liftPx;
    const contactX = footX + inSign * halfW;
    const contactY = skiBaseY;
    const localAnkleX = -inSign * halfW;
    const localAnkleY = -36;
    const ankleX = contactX + localAnkleX * Math.cos(skiRollRad) - localAnkleY * Math.sin(skiRollRad);
    const ankleY = contactY + localAnkleX * Math.sin(skiRollRad) + localAnkleY * Math.cos(skiRollRad);
    const hipSocketX = hipX + screenSide * hipHalf;
    const hipSocketY = hipY + screenSide * Math.sin(pelvisRoll) * hipHalf;
    return { foot, side, screenSide, inSign, edgeDeg, skiRollRad, halfW, footX, shadowY, skiBaseY, liftPx, contactX, contactY, ankleX, ankleY, hipSocketX, hipSocketY };
  };

  const dataL = makeFootData(L, -1, u);
  const dataR = makeFootData(R, +1, (u + 0.5) % 1);

  // Draw grounded/back ski+leg first, then lifted/front ski+leg on top
  const leftOnTop = L.lift > R.lift;
  const order = leftOnTop ? [dataR, dataL] : [dataL, dataR];
  order.forEach(fd => {
    drawVskateRearSkiAndBoot(ctx, fd, isFront, snowY);
    drawVskateRearLeg(ctx, fd);
  });

  // Snow spray particles kicking sideways off biting inside edge
  stepParticles(vskateRearParticles, state.vskatePlaying ? dt * state.vskateSpeed : 0, () => {
    if (!state.vskatePlaying) return;
    const pushData = L.edgeBite > 0.25 ? dataL : (R.edgeBite > 0.25 ? dataR : null);
    if (pushData && vskateRearParticles.length < 48 && Math.random() < 0.78) {
      vskateRearParticles.push({
        x: pushData.contactX,
        y: snowY - 2,
        vx: pushData.screenSide * (75 + Math.random() * 115),
        vy: -35 - Math.random() * 65,
        g: 240,
        r: 2.3 + Math.random() * 3.8,
        life: 0.76,
        decay: 1.7,
        color: '#DCE7F3',
        stroke: 'rgba(100,116,139,0.42)'
      });
    }
  }, ctx);

  // Upper body (jacket, bent arms, poles, helmet)
  drawVskateRearUpperBody(ctx, hipX, hipY, shoulderX, shoulderY, shoulderRoll, u, wR, viewDir, isFront, snowY, dataL, dataR);

  // Vertical red plumb line dropping from CoG down to snowY
  ctx.save();
  ctx.strokeStyle = 'rgba(223,74,38,0.82)';
  ctx.lineWidth = 2.6;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.moveTo(hipX, hipY + 9);
  ctx.lineTo(hipX, snowY);
  ctx.stroke();
  ctx.setLineDash([]);
  // Crisp diamond anchor on snow surface
  ctx.fillStyle = '#DF4A26';
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(hipX, snowY - 6);
  ctx.lineTo(hipX + 6, snowY);
  ctx.lineTo(hipX, snowY + 6);
  ctx.lineTo(hipX - 6, snowY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Pulsing center-of-gravity marker at pelvis
  drawPulseRing(ctx, hipX, hipY, state.vskatePhase * 1.4, '#DF4A26', 8, 20);
  ctx.save();
  ctx.fillStyle = '#DF4A26';
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(hipX, hipY, 8.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.font = '800 12px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.lineWidth = 3.8;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(255,255,255,0.94)';
  const cogLbl = t('重心', 'Balance');
  ctx.strokeText(cogLbl, hipX, hipY - 12);
  ctx.fillStyle = '#DF4A26';
  ctx.fillText(cogLbl, hipX, hipY - 12);
  ctx.restore();

  // Subtle horizontal balance sway rail below snow line
  ctx.save();
  const railY = 468, railL = cx - 64, railR = cx + 64;
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(railL, railY);
  ctx.lineTo(railR, railY);
  ctx.stroke();
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx, railY - 6);
  ctx.lineTo(cx, railY + 6);
  ctx.stroke();
  const swayX = Math.max(railL, Math.min(railR, hipX));
  ctx.fillStyle = '#DF4A26';
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(swayX, railY, 6.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#64748B';
  ctx.font = '700 11px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'right';
  ctx.fillText(isFront ? t('右', 'R') : t('左', 'L'), railL - 8, railY + 0.5);
  ctx.textAlign = 'left';
  ctx.fillText(isFront ? t('左', 'L') : t('右', 'R'), railR + 8, railY + 0.5);
  ctx.restore();

  // Active phase pendulum arc arrows & safe-margin callout pills
  const isL = stepInfo.idx === 0 || stepInfo.idx === 1;
  const isPushStep = stepInfo.idx === 0 || stepInfo.idx === 2;
  const activeSide = isL ? -1 : 1;
  const activeScreen = activeSide * viewDir;
  const angSign = -activeScreen;
  const activeData = isL ? dataL : dataR;
  const glideData = isL ? dataR : dataL;

  if (isPushStep) {
    // Outward emerald pendulum arc arrow during edge push
    drawCurvedArcArrow(ctx, hipX, hipY, 156, Math.PI / 2 + angSign * 0.24, Math.PI / 2 + angSign * 0.70, '#158056', 4.2);
    // Inside-edge outward push reaction arrow along snow surface
    drawArrowCanvas(
      ctx,
      activeData.contactX,
      snowY + 5,
      activeData.contactX + activeScreen * 54,
      snowY + 5,
      '#158056',
      4.2
    );
  } else {
    // Bold dashed amber pendulum-return arc arrow sweeping lifted foot back under hip
    const a0 = Math.PI / 2 + angSign * 0.70;
    const a1 = Math.PI / 2 + angSign * 0.16;
    const ccw = a1 < a0;
    ctx.save();
    ctx.strokeStyle = '#C97A10';
    ctx.fillStyle = '#C97A10';
    ctx.lineWidth = 4.4;
    ctx.lineCap = 'round';
    ctx.setLineDash([8, 5]);
    ctx.beginPath();
    ctx.arc(hipX, hipY, 148, a0, a1, ccw);
    ctx.stroke();
    ctx.setLineDash([]);
    const ex = hipX + Math.cos(a1) * 148;
    const ey = hipY + Math.sin(a1) * 148;
    const tan = ccw ? a1 - Math.PI / 2 : a1 + Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(ex, ey);
    ctx.lineTo(ex - 15 * Math.cos(tan - 0.48), ey - 15 * Math.sin(tan - 0.48));
    ctx.lineTo(ex - 15 * Math.cos(tan + 0.48), ey - 15 * Math.sin(tan + 0.48));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Dashed leader lines to safe margin callout pills (kept outside skier & poles)
  const activePillX = cx + activeScreen * 315;
  const activePillY = 338;
  const glidePillX = cx - activeScreen * 315;
  const glidePillY = 196;

  ctx.save();
  ctx.lineWidth = 1.6;
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = isPushStep ? 'rgba(21,128,86,0.55)' : 'rgba(201,122,16,0.62)';
  ctx.beginPath();
  ctx.moveTo(activePillX - activeScreen * 74, activePillY);
  ctx.lineTo(activeData.footX + activeScreen * 30, Math.min(snowY - 12, activeData.skiBaseY - 14));
  ctx.stroke();
  ctx.strokeStyle = 'rgba(37,99,166,0.55)';
  ctx.beginPath();
  ctx.moveTo(glidePillX + activeScreen * 74, glidePillY);
  ctx.lineTo(glideData.hipSocketX - activeScreen * 6, glideData.hipSocketY + 6);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  const activeText = isPushStep
    ? t(isL ? '左エッジで外へ蹴る' : '右エッジで外へ蹴る', isL ? 'L Edge Push Out' : 'R Edge Push Out')
    : t('浮かせて振り子戻し', 'Pendulum Swing Back');
  const glideText = isPushStep
    ? t(isL ? '右足へ重心・滑走' : '左足へ重心・滑走', isL ? 'Balance Over R Ski' : 'Balance Over L Ski')
    : t(isL ? '右足1本で安定' : '左足1本で安定', isL ? 'Single-Ski Balance (R)' : 'Single-Ski Balance (L)');
  drawPillCanvas(ctx, activePillX, activePillY, activeText, isPushStep ? '#158056' : '#C97A10', 'center', 14.5);
  drawPillCanvas(ctx, glidePillX, glidePillY, glideText, '#2563A6', 'center', 14.5);

  // Top header pill & orientation badge
  drawPillCanvas(
    ctx,
    455,
    32,
    isFront
      ? t('前から見た図（脚の振り子・重心移動）', 'Front View (Leg Pendulum & Weight Shift)')
      : t('後ろから見た図（脚の振り子・重心移動）', 'Rear View (Leg Pendulum & Weight Shift)'),
    '#142436',
    'center',
    15.5
  );
  drawPillCanvas(
    ctx,
    854,
    32,
    isFront ? t('← 右 ｜ 左 →', '← R ｜ L →') : t('← 左 ｜ 右 →', '← L ｜ R →'),
    isFront ? '#C97A10' : '#475569',
    'center',
    13.5
  );

  // Bottom live cue pill
  const bottomCue = [
    t('① 左足が振り子のように外へ伸び、インエッジで雪を蹴る', '1. L leg extends out like a pendulum; inside edge bites snow'),
    t('② 右足に重心を乗せたまま、左足を浮かせて振り子のように戻す', '2. Balance over R ski while L leg lifts and swings back like a pendulum'),
    t('③ 右足が振り子のように外へ伸び、インエッジで雪を蹴る', '3. R leg extends out like a pendulum; inside edge bites snow'),
    t('④ 左足に重心を乗せたまま、右足を浮かせて振り子のように戻す', '4. Balance over L ski while R leg lifts and swings back like a pendulum')
  ][stepInfo.idx];
  drawPillCanvas(ctx, 480, 506, bottomCue, stepInfo.color, 'center', 14.5);
}

function renderVskate(dt) {
  if (state.vskatePlaying) state.vskatePhase += dt * state.vskateSpeed;
  const u = ((state.vskatePhase / VSKATE_CYCLE) % 1 + 1) % 1;
  vskateScroll = (state.vskatePhase / VSKATE_CYCLE) * VSKATE_CAM_VY;

  const stepInfo = getVskateStepInfo(u);
  if (stepInfo.idx !== lastVskateStep) {
    lastVskateStep = stepInfo.idx;
    for (let i = 0; i < 4; i++) {
      const btn = document.getElementById(`vskateStep${i}`);
      if (!btn) continue;
      btn.classList.remove('active-ideal', 'active-primary', 'active');
      if (i === stepInfo.idx) {
        btn.classList.add(i === 0 || i === 2 ? 'active-ideal' : 'active-primary');
      }
    }
  }

  const c = document.getElementById('vskateCanvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;
  const cx = 410, cy = 248;

  // Full-width crisp drafting-paper snow canvas
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#FFFFFF');
  bg.addColorStop(1, '#EFF5FC');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Scrolling corduroy & distance markers moving downward at VSKATE_CAM_VY
  const tickStep = 76;
  const tickOff = ((vskateScroll % tickStep) + tickStep) % tickStep;
  ctx.save();
  ctx.strokeStyle = 'rgba(148,163,184,0.22)';
  ctx.lineWidth = 1.4;
  for (let y = -tickStep; y < H + tickStep; y += tickStep) {
    const yy = y + tickOff;
    ctx.beginPath();
    ctx.moveTo(24, yy); ctx.lineTo(58, yy);
    ctx.moveTo(W - 58, yy); ctx.lineTo(W - 24, yy);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(148,163,184,0.11)';
  for (let x = 84; x < W - 64; x += 56) {
    for (let y = -tickStep; y < H + tickStep; y += tickStep) {
      const yy = y + tickOff;
      ctx.beginPath();
      ctx.moveTo(x, yy); ctx.lineTo(x, yy + 30);
      ctx.stroke();
    }
  }
  // Subtle forward centerline reference
  ctx.strokeStyle = 'rgba(100,116,139,0.20)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 8]);
  ctx.beginPath();
  ctx.moveTo(cx, 54);
  ctx.lineTo(cx, H - 56);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Authentic glide rails & ski-length herringbone imprints
  drawVskateTracks(ctx, cx, cy, u);

  // Evaluate exact kinematics for both feet & center of gravity
  const L = evalVskateFoot(u, -1);
  const R = evalVskateFoot(u + 0.5, +1);
  const wR = evalVskateWeightRight(u);

  const lx = cx + L.dx, ly = cy + L.dy;
  const rx = cx + R.dx, ry = cy + R.dy;

  // Pelvis shifts 88% over loaded ski, sitting naturally over the arches (+18px)
  const hipX = cx + (L.dx * (1 - wR) + R.dx * wR) * 0.88;
  const hipY = cy + (L.dy * (1 - wR) + R.dy * wR) + 18;
  const hipLX = hipX - 22, hipRX = hipX + 22;

  // Ground shadows first (so lifted ski detaches visibly from its shadow!)
  drawVskateSkiShadow(ctx, lx, ly, L);
  drawVskateSkiShadow(ctx, rx, ry, R);

  // Subtle ~18° V-angle reference arc on forward snow
  ctx.save();
  ctx.strokeStyle = 'rgba(37,99,166,0.26)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([4, 4]);
  const vOriginY = Math.min(ly, ry) - 24;
  ctx.beginPath();
  ctx.moveTo(cx, vOriginY);
  ctx.lineTo(cx - 56, vOriginY - 170);
  ctx.moveTo(cx, vOriginY);
  ctx.lineTo(cx + 56, vOriginY - 170);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(cx, vOriginY, 74, -Math.PI / 2 - 0.314, -Math.PI / 2 + 0.314);
  ctx.stroke();
  ctx.restore();

  // Render grounded foot/leg first, then lifted foot/leg on top
  const leftOnTop = L.lift > R.lift;
  const drawOrder = leftOnTop
    ? [[rx, ry, R, +1, hipRX], [lx, ly, L, -1, hipLX]]
    : [[lx, ly, L, -1, hipLX], [rx, ry, R, +1, hipRX]];
  drawOrder.forEach(([fx, fy, foot, side, hx]) => {
    drawVskateSkiAndBoot(ctx, fx, fy, foot, side);
    drawVskateLeg(ctx, hx, hipY, fx, fy, foot, side);
  });

  // Live snow spray off biting inside edge
  stepParticles(vskateParticles, state.vskatePlaying ? dt * state.vskateSpeed : 0, () => {
    if (!state.vskatePlaying) return;
    const pushFoot = L.edgeBite > 0.25 ? { x: lx, y: ly, f: L, s: -1 }
                   : R.edgeBite > 0.25 ? { x: rx, y: ry, f: R, s: +1 } : null;
    if (pushFoot && vskateParticles.length < 56 && Math.random() < 0.80) {
      const rad = pushFoot.f.angle * Math.PI / 180;
      const along = -30 + Math.random() * 110;
      const sx = pushFoot.x - Math.sin(rad) * along - pushFoot.s * 10;
      const sy = pushFoot.y + Math.cos(rad) * along;
      vskateParticles.push({
        x: sx, y: sy,
        vx: pushFoot.s * (70 + Math.random() * 95),
        vy: 90 + Math.random() * 100,
        r: 2.5 + Math.random() * 4.2,
        life: 0.78, decay: 1.75,
        color: '#DCE7F3', stroke: 'rgba(100,116,139,0.42)'
      });
    }
  }, ctx);

  // Subtle translucent skier shoulders & helmet over hips (legs remain unobstructed)
  drawVskateSkierTorso(ctx, hipX, hipY, wR);

  // Center of gravity marker tracking active glide ski
  drawPulseRing(ctx, hipX, hipY, state.vskatePhase * 1.4, '#DF4A26', 8, 20);
  ctx.save();
  ctx.fillStyle = '#DF4A26';
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(hipX, hipY, 8.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.font = '800 12.5px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.lineWidth = 4;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(255,255,255,0.94)';
  const comLabel = t('重心', 'Balance');
  ctx.strokeText(comLabel, hipX, hipY + 12);
  ctx.fillStyle = '#DF4A26';
  ctx.fillText(comLabel, hipX, hipY + 12);
  ctx.restore();

  // Active Phase Vector Arrows & crisp non-overlapping callouts
  if (stepInfo.idx === 0 || stepInfo.idx === 2) {
    const isL = stepInfo.idx === 0;
    const pSide = isL ? -1 : +1;
    const px = isL ? lx : rx, py = isL ? ly : ry;
    const gx = isL ? rx : lx, gy = isL ? ry : ly;
    const gAngle = (isL ? R.angle : L.angle) * Math.PI / 180;
    drawArrowCanvas(ctx, px - pSide * 8, py + 12, px + pSide * 84, py + 68, '#158056', 5.6);
    drawArrowCanvas(
      ctx,
      gx + Math.sin(gAngle) * 102,
      gy - Math.cos(gAngle) * 102,
      gx + Math.sin(gAngle) * 168,
      gy - Math.cos(gAngle) * 168,
      '#2563A6',
      5.6
    );
    drawPillCanvas(ctx, isL ? 156 : 700, Math.min(436, py + 70), t(isL ? '左エッジ蹴り' : '右エッジ蹴り', isL ? 'L Edge Push' : 'R Edge Push'), '#158056', 'center', 15.5);
    drawPillCanvas(ctx, isL ? 588 : 186, Math.max(150, gy - 66), t(isL ? '右足で滑走' : '左足で滑走', isL ? 'Glide on R' : 'Glide on L'), '#2563A6', 'center', 15.5);
  } else {
    const isL = stepInfo.idx === 1;
    const sSide = isL ? -1 : +1;
    const gx = isL ? rx : lx, gy = isL ? ry : ly;
    const gAngle = (isL ? R.angle : L.angle) * Math.PI / 180;
    // Curved dashed amber recovery trajectory arrow cleanly OUTSIDE the recovering ski
    ctx.save();
    ctx.strokeStyle = '#C97A10';
    ctx.lineWidth = 4.6;
    ctx.setLineDash([9, 6]);
    ctx.beginPath();
    const ax0 = cx + sSide * 168, ay0 = cy + 124;
    const acx = cx + sSide * 194, acy = cy + 16;
    const ax1 = cx + sSide * 112, ay1 = cy - 68;
    ctx.moveTo(ax0, ay0);
    ctx.quadraticCurveTo(acx, acy, ax1, ay1);
    ctx.stroke();
    ctx.setLineDash([]);
    const tang = Math.atan2(ay1 - acy, ax1 - acx);
    ctx.fillStyle = '#C97A10';
    ctx.beginPath();
    ctx.moveTo(ax1, ay1);
    ctx.lineTo(ax1 - 16 * Math.cos(tang - 0.45), ay1 - 16 * Math.sin(tang - 0.45));
    ctx.lineTo(ax1 - 16 * Math.cos(tang + 0.45), ay1 - 16 * Math.sin(tang + 0.45));
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    drawArrowCanvas(
      ctx,
      gx + Math.sin(gAngle) * 102,
      gy - Math.cos(gAngle) * 102,
      gx + Math.sin(gAngle) * 168,
      gy - Math.cos(gAngle) * 168,
      '#2563A6',
      5.6
    );
    drawPillCanvas(ctx, isL ? 148 : 708, isL ? 306 : 330, t('浮かせて戻す', 'Lift & Return'), '#C97A10', 'center', 15.5);
    drawPillCanvas(ctx, isL ? 588 : 186, Math.max(152, gy - 66), t(isL ? '右足1本で滑走' : '左足1本で滑走', isL ? 'Single-Ski R' : 'Single-Ski L'), '#2563A6', 'center', 15.5);
  }

  // Top direction header & bottom live cue pill
  drawPillCanvas(ctx, cx, 32, t('上から見た図（進行方向 ↑・片足約18°／V字全体約36°）', 'Top-Down (Forward ↑ · ~18°/ski · ~36° V)'), '#142436', 'center', 15);
  const bottomCue = [
    t('① 左インエッジで雪を斜め後ろへ蹴り、右足へ体重移動', '1. Push snow back with L inside edge, shift to R'),
    t('② 右足1本で滑りながら、左足を雪面から浮かせて戻す', '2. Lift L ski clear off snow and return beside R'),
    t('③ 右インエッジで雪を斜め後ろへ蹴り、左足へ体重移動', '3. Push snow back with R inside edge, shift to L'),
    t('④ 左足1本で滑りながら、右足を雪面から浮かせて戻す', '4. Lift R ski clear off snow and return beside L')
  ][stepInfo.idx];
  drawPillCanvas(ctx, cx, 506, bottomCue, stepInfo.color, 'center', 15);

  // Compact Top-Right Telemetry Inset (#glideCanvas style)
  drawVskateTelemetryInset(ctx, stepInfo, L, R, wR);

  // Synchronized Rear / Front View (pendulum leg motion & weight transfer)
  renderVskateRear(u, L, R, wR, stepInfo, dt);
}

/* ================= 04B: INTERACTIVE POV S-TURN MINI-SIMULATOR ================= */
const simParticles = [];
let simGates = [];
let simFlash = null;
const simKeys = { left: false, right: false, up: false, down: false };

function initSimGates() {
  simGates = [];
  for (let i = 1; i <= 5; i++) {
    simGates.push({
      id: i,
      z: 6 + i * 9.5,
      x: (i % 2 === 1 ? -0.62 : 0.62),
      passed: false
    });
  }
}
initSimGates();

function togglePovSim() {
  state.simRunning = !state.simRunning;
  updatePlayButtons();
  renderPovSim(0);
}

function resetPovSim() {
  state.simRunning = false;
  state.simEdge = 0;
  state.simShin = 75;
  state.simX = 0;
  state.simHeading = 0;
  state.simSpeed = 14;
  state.simDist = 0;
  state.simScore = 0;
  state.simMissed = 0;
  simFlash = null;
  simParticles.length = 0;
  initSimGates();
  const er = document.getElementById('simEdgeRange');
  const sr = document.getElementById('simShinRange');
  if (er) er.value = 0;
  if (sr) sr.value = 75;
  updatePlayButtons();
  onSimInput();
}

function onSimInput() {
  const er = document.getElementById('simEdgeRange');
  const sr = document.getElementById('simShinRange');
  if (er) state.simEdge = Number(er.value);
  if (sr) state.simShin = Number(sr.value);
  const ev = document.getElementById('simEdgeVal');
  const sv = document.getElementById('simShinVal');
  if (ev) {
    const dir = state.simEdge < -3 ? t('左 ', 'L ') : state.simEdge > 3 ? t('右 ', 'R ') : '';
    ev.textContent = `${dir}${Math.abs(Math.round(state.simEdge))}°`;
  }
  if (sv) {
    const label = state.simShin < 40 ? t('（後傾⚠）', ' (Backseat ⚠)')
      : state.simShin >= 60 ? t('（安定✓）', ' (Neutral ✓)') : '';
    sv.textContent = `${Math.round(state.simShin)}%${label}`;
  }
  renderPovSim(0);
}

window.addEventListener('keydown', (e) => {
  if (state.activeChapter !== 'ch04b' || !state.simRunning) return;
  const tag = (e.target && e.target.tagName) || '';
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  if (e.key === 'ArrowLeft') { simKeys.left = true; e.preventDefault(); }
  if (e.key === 'ArrowRight') { simKeys.right = true; e.preventDefault(); }
  if (e.key === 'ArrowUp') { simKeys.up = true; e.preventDefault(); }
  if (e.key === 'ArrowDown') { simKeys.down = true; e.preventDefault(); }
});
window.addEventListener('keyup', (e) => {
  if (e.key === 'ArrowLeft') simKeys.left = false;
  if (e.key === 'ArrowRight') simKeys.right = false;
  if (e.key === 'ArrowUp') simKeys.up = false;
  if (e.key === 'ArrowDown') simKeys.down = false;
});

function renderPovSim(dt = 0) {
  const canvas = document.getElementById('simCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = 960, H = 540;

  if (state.simRunning && dt > 0) {
    if (simKeys.left) state.simEdge = Math.max(-45, state.simEdge - dt * 88);
    if (simKeys.right) state.simEdge = Math.min(45, state.simEdge + dt * 88);
    if (simKeys.up) state.simShin = Math.min(100, state.simShin + dt * 70);
    if (simKeys.down) state.simShin = Math.max(0, state.simShin - dt * 70);
    if (simKeys.left || simKeys.right || simKeys.up || simKeys.down) {
      const er = document.getElementById('simEdgeRange');
      const sr = document.getElementById('simShinRange');
      if (er) er.value = Math.round(state.simEdge);
      if (sr) sr.value = Math.round(state.simShin);
      const ev = document.getElementById('simEdgeVal');
      const sv = document.getElementById('simShinVal');
      if (ev) {
        const dir = state.simEdge < -3 ? t('左 ', 'L ') : state.simEdge > 3 ? t('右 ', 'R ') : '';
        ev.textContent = `${dir}${Math.abs(Math.round(state.simEdge))}°`;
      }
      if (sv) sv.textContent = `${Math.round(state.simShin)}%`;
    }
  }

  const shin = state.simShin / 100;
  const edgeNorm = state.simEdge / 45; // -1..+1
  const isBackseat = state.simShin < 42;
  const grip = isBackseat ? 0.18 + (shin / 0.42) * 0.24 : 0.50 + ((shin - 0.42) / 0.58) * 0.50;

  if (state.simRunning && dt > 0) {
    // Heading-based carving: edge tilt rotates ski heading; speed follows slope component cos(simHeading)
    const turnRate = edgeNorm * grip * 1.45;
    state.simHeading = Math.max(-0.85, Math.min(0.85, state.simHeading + turnRate * dt));
    const cosH = Math.cos(state.simHeading);
    const targetSpeed = isBackseat
      ? 24 + (1 - shin) * 14
      : Math.max(11, 13 + 9 * cosH - Math.abs(edgeNorm) * 1.2);
    state.simSpeed += (targetSpeed - state.simSpeed) * Math.min(1, dt * 2.4);
    const speedWorld = state.simSpeed * 0.36;
    const dz = speedWorld * cosH * dt;
    state.simDist += dz;
    state.simX += speedWorld * Math.sin(state.simHeading) * dt * 0.55;
    if (state.simX <= -1.18 || state.simX >= 1.18) {
      state.simX = Math.max(-1.18, Math.min(1.18, state.simX));
      state.simHeading *= 0.85;
    }

    // Advance gates toward viewer along the fall line
    let maxZ = 0;
    for (const g of simGates) {
      g.z -= dz;
      if (!g.passed && g.z <= 1.25) {
        g.passed = true;
        if (Math.abs(g.x - state.simX) <= 0.52) {
          state.simScore += 1;
          simFlash = {
            text: t('✓ ナイスターン！旗門クリア', '✓ Clean Carve! Gate Cleared'),
            color: '#158056',
            life: 1.0
          };
        } else {
          state.simMissed += 1;
          simFlash = {
            text: isBackseat
              ? t('⚠ 後傾で板先が抜け、曲がり切れませんでした！', '⚠ Backseat! Unloaded tips washed out!')
              : t('→ もう少し早めにエッジを傾けよう', '→ Roll edges slightly earlier for the gate'),
            color: isBackseat ? '#DF4A26' : '#C97A10',
            life: 1.1
          };
        }
      }
      if (g.z > maxZ) maxZ = g.z;
    }
    for (const g of simGates) {
      if (g.z < 0.45) {
        maxZ += 9.5;
        g.z = maxZ;
        g.id += 5;
        g.x = (g.id % 2 === 1 ? -0.62 : 0.62);
        g.passed = false;
      }
    }
    if (simFlash) {
      simFlash.life -= dt * 0.9;
      if (simFlash.life <= 0) simFlash = null;
    }
  }

  // Camera perspective responds subtly to shin pressure, edge angle, and carved heading
  const backseatAmt = Math.max(0, (48 - state.simShin) / 48);
  const horizonY = 172 + backseatAmt * 52;
  const roll = -edgeNorm * 0.025;

  const world = drawPovWorld(ctx, W, H, {
    horizonY,
    vpX: W * 0.5 - state.simHeading * 95,
    roll,
    curve: 0,
    flowDist: state.simDist,
    lateralShift: state.simX
  });

  // Draw upcoming slalom gates far -> near
  const sortedGates = simGates.slice().sort((a, b) => b.z - a.z);
  for (const g of sortedGates) {
    if (g.z < 0.72 || g.z > 28) continue;
    const gateHalfW = 0.46;
    const pL = world.proj(g.x - gateHalfW, g.z);
    const pR = world.proj(g.x + gateHalfW, g.z);
    const pC = world.proj(g.x, g.z);
    const alpha = Math.min(1, Math.max(0.12, (26 - g.z) / 14));
    const isLeftGate = g.x < 0;
    const gColor = isLeftGate ? '#2563A6' : '#DF4A26';
    const poleH = 115 * pC.s;

    ctx.save();
    ctx.globalAlpha = alpha;
    // Target snow corridor band between gate poles
    ctx.fillStyle = isLeftGate ? 'rgba(37,99,166,0.16)' : 'rgba(223,74,38,0.16)';
    ctx.beginPath();
    ctx.ellipse(pC.x, pC.y, Math.max(8, Math.abs(pR.x - pL.x) * 0.48), Math.max(3, 14 * pC.s), 0, 0, Math.PI * 2);
    ctx.fill();

    // Twin gate poles
    [pL, pR].forEach(pt => {
      ctx.strokeStyle = gColor;
      ctx.lineWidth = Math.max(2, 6 * pt.s);
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y);
      ctx.lineTo(pt.x, pt.y - poleH);
      ctx.stroke();

      // Gate flag
      ctx.fillStyle = gColor;
      const fw = Math.max(6, 22 * pt.s);
      const fh = Math.max(5, 16 * pt.s);
      ctx.fillRect(pt.x, pt.y - poleH, (pt === pL ? 1 : -1) * fw, fh);
    });

    // Overhead chevron for nearest upcoming gate
    if (g.z < 12 && !g.passed) {
      ctx.fillStyle = gColor;
      ctx.font = `700 ${Math.max(11, Math.round(22 * pC.s))}px "Plus Jakarta Sans", "Noto Sans JP", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(isLeftGate ? t('◀ 左旗門', '◀ LEFT') : t('右旗門 ▶', 'RIGHT ▶'), pC.x, pC.y - poleH - 8);
    }
    ctx.restore();
  }

  // Snow carving spray particles on outside ski edge
  const stepDt = state.simRunning ? dt : 0;
  stepParticles(simParticles, stepDt, () => {
    if (state.simRunning && Math.abs(edgeNorm) > 0.22 && !isBackseat && simParticles.length < 44 && Math.random() < 0.72) {
      const side = edgeNorm > 0 ? -1 : 1; // outside ski spray
      simParticles.push({
        x: W * 0.5 + side * 85 + (Math.random() - 0.5) * 35,
        y: H - 85 + Math.random() * 25,
        vx: side * (75 + Math.random() * 95),
        vy: -55 - Math.random() * 75,
        g: 200,
        r: 2.2 + Math.random() * 3.8,
        life: 0.7,
        decay: 1.7,
        color: '#FFFFFF',
        stroke: 'rgba(148,163,184,0.45)'
      });
    }
  }, ctx);

  // Skier POV skis & hands
  const tipLift = backseatAmt * 26;
  const leanShift = edgeNorm * 58;
  const edgeHighlight = isBackseat ? '#DF4A26' : (Math.abs(edgeNorm) > 0.16 ? '#158056' : null);

  drawComPovSki(ctx, {
    baseX: W * 0.5 - 88,
    tipX: W * 0.5 - 64 + leanShift,
    baseY: H + 10,
    tipY: 368,
    tipLift,
    highlightColor: edgeNorm > 0.15 ? edgeHighlight : (isBackseat ? '#DF4A26' : null),
    washOut: isBackseat,
    isLeft: true
  });
  drawComPovSki(ctx, {
    baseX: W * 0.5 + 88,
    tipX: W * 0.5 + 64 + leanShift,
    baseY: H + 10,
    tipY: 368,
    tipLift,
    highlightColor: edgeNorm < -0.15 ? edgeHighlight : (isBackseat ? '#DF4A26' : null),
    washOut: isBackseat,
    isLeft: false
  });

  // Hands: visible forward frame when neutral, drop low when backseat
  const handDrop = backseatAmt * 110;
  drawComPovHand(ctx, 188 + leanShift * 0.3, 412 + handDrop, -1, {
    tilt: -edgeNorm * 0.15,
    warning: isBackseat
  });
  drawComPovHand(ctx, W - 188 + leanShift * 0.3, 412 + handDrop, 1, {
    tilt: -edgeNorm * 0.15,
    warning: isBackseat
  });

  // Top-left badge & shin-pressure mini gauge
  drawPillCanvas(ctx, 20, 32, t('スキーヤー目線：S字ターン実践', 'Skier POV: S-Turn Drill'), '#142436', 'left', 15.5, 'rgba(255,255,255,0.94)');

  // Right-side mini shin-pressure indicator bar
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.strokeStyle = 'rgba(15,23,42,0.16)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(W - 216, 16, 198, 52, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#334155';
  ctx.font = '700 12px "Plus Jakarta Sans", "Noto Sans JP", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(t('すね圧（ブーツ前面）', 'Shin Pressure'), W - 204, 34);
  ctx.fillStyle = '#E2E8F0';
  ctx.beginPath();
  ctx.roundRect(W - 204, 42, 174, 14, 7);
  ctx.fill();
  ctx.fillStyle = isBackseat ? '#DF4A26' : '#158056';
  ctx.beginPath();
  ctx.roundRect(W - 204, 42, Math.max(8, 174 * shin), 14, 7);
  ctx.fill();
  ctx.restore();

  if (simFlash) {
    drawPillCanvas(ctx, W * 0.5, 92, simFlash.text, simFlash.color, 'center', 17);
  } else if (isBackseat) {
    drawPillCanvas(ctx, W * 0.5, 92, t('⚠ 後傾でトップの荷重が抜けています！すね圧を上げよう', '⚠ Backseat! Increase shin pressure to steer'), '#DF4A26', 'center', 16.5);
  } else if (!state.simRunning) {
    drawPillCanvas(ctx, W * 0.5, 92, t('「▶ 滑走スタート」で旗門ターンを体験', 'Press Start Run to carve through the gates'), '#2563A6', 'center', 16.5);
  }

  // Update DOM HUD & coaching feedback
  const scoreEl = document.getElementById('simScoreVal');
  const speedEl = document.getElementById('simSpeedVal');
  const statusEl = document.getElementById('simStatusVal');
  const fbEl = document.getElementById('simFeedback');
  if (scoreEl) scoreEl.textContent = String(state.simScore);
  if (speedEl) speedEl.textContent = `${Math.round(state.simSpeed)} km/h`;
  if (statusEl) {
    if (isBackseat) {
      statusEl.textContent = t('⚠ 抜け（後傾）', '⚠ Washout');
      statusEl.style.color = 'var(--danger)';
    } else if (Math.abs(state.simEdge) >= 12) {
      statusEl.textContent = t('✓ カーブ中', '✓ Carving');
      statusEl.style.color = 'var(--ideal)';
    } else {
      statusEl.textContent = t('✓ 安定', '✓ Neutral');
      statusEl.style.color = 'var(--primary)';
    }
  }
  if (fbEl) {
    if (isBackseat) {
      fbEl.className = 'info-box danger';
      fbEl.innerHTML = `<p>${t('<strong>後傾状態（すね圧不足）：</strong>トップの荷重が抜けてテール寄りになり、エッジを傾けても曲がらずスピードだけ上がります。すね圧スライダーを65〜90%に戻し、両手を視界へ戻しましょう。', '<strong>Backseat warning:</strong> Weight drops toward the tails and unloads the ski tips, so tilting edges barely turns you while speed climbs. Bring shin pressure back to 65–90% so both hands return to view.')}</p>`;
    } else {
      fbEl.className = 'info-box ideal';
      fbEl.innerHTML = `<p>${t('<strong>ニュートラル重心：</strong>すねがブーツ前面に軽く当たっているため、エッジを傾けるだけで板のくびれが素直に曲がります。旗門の手前で早めにエッジを切り替えましょう。', '<strong>Neutral stack:</strong> With steady shin pressure against the boot tongues, tilting your edges immediately engages the sidecut. Switch edges early before each gate.')}</p>`;
    }
  }
}


