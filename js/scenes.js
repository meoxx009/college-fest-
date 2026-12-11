/**
 * ORIENTAL x IIT (BHU) KASHIYATRA '27
 * All 20 Choreographed Scenes Across 7 Phases
 * Vivid Opening (Oriental Logo Only) · Dark Low-Luminance Phases 2-6 ·
 * Borderless Awards (No Black Box) · Centered Round Layouts · Bouncy Period Text
 */
(function (global) {
  'use strict';

  const KY = (global.KYStudio = global.KYStudio || {});
  const W = KY.W;
  const H = KY.H;
  const P = KY.PALETTE;

  // =========================================================================
  // PHASE 1 — SCENE 0: HEAVY CELEBRATORY OPENING (Transparent Oriental Logo ONLY)
  // =========================================================================
  function renderOpeningReveal(ctx, t, sceneT, state) {
    const motion = state.calmMotion ? 0.35 : 1.0;
    const mt = t * motion;
    const safeY = KY.getSafeY(state);
    const seqT = (state.openingSkipToHold || state.calmMotion) ? 14.0 : sceneT;

    // 1. Rich garnet-crimson-obsidian stage ground + silk weave + brocade
    KY.fillGround(ctx, W / 2, safeY * 0.45, 60, W * 0.9, [
      [0, '#ba2638'],
      [0.34, '#731424'],
      [0.68, '#380e18'],
      [1, '#14060c']
    ]);
    KY.drawSilkTexture(ctx, 0.54);

    // Dramatic parting couture wing curtains on entry
    const curtainEnter = KY.easeOutCubic(KY.clamp(seqT / 1.4, 0, 1));
    const wingSpread = 225 * (1 - curtainEnter);
    KY.drawEditorialPleats(ctx, mt, {
      side: 'both',
      width: 195 + wingSpread,
      count: 5,
      colors: [P.pomegranate, P.sindoor, P.copper, P.peacockTeal, '#4b111d'],
      alpha: 0.46
    });

    KY.drawBrocadeTapestry(ctx, mt, {
      yTop: 0,
      height: safeY + 20,
      cell: 92,
      strokeCol: P.sunlitSaffron,
      dotCol: P.turquoise,
      alpha: 0.095
    });

    // Staged reveal choreography (resolves smoothly into hold loop by ~4.8s)
    const s1 = KY.easeOutCubic(KY.clamp(seqT / 0.95, 0, 1));             // Oriental crest
    const tCollege = Math.max(0, seqT - 0.38);                            // Large bold College Name
    const sCollab = KY.easeOutCubic(KY.clamp((seqT - 1.15) / 0.75, 0, 1)); // ORIENTAL x IIT (BHU) KASHIYATRA '27
    const tHero = Math.max(0, seqT - 1.95);                               // MR. & MISS ORIENTAL
    const tShow = Math.max(0, seqT - 2.85);                               // FASHION SHOW · SEASON 2
    const sDept = KY.easeOutCubic(KY.clamp((seqT - 3.45) / 0.75, 0, 1));   // Department of AIML
    const heroClimax = (tHero > 0 && tHero < 1.5 && !state.calmMotion)
      ? Math.sin((tHero / 1.5) * Math.PI)
      : 0;

    // 2. Rotating 20-ray warm sunburst fan behind center axis
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.translate(W / 2, safeY * 0.5);
    const rays = 20;
    for (let i = 0; i < rays; i++) {
      const ang = (i / rays) * Math.PI * 2 + mt * 0.045;
      ctx.save();
      ctx.rotate(ang);
      const rg = ctx.createLinearGradient(0, 0, 860, 0);
      rg.addColorStop(0, i % 2 === 0 ? 'rgba(244, 192, 89, 0.075)' : 'rgba(34, 150, 156, 0.055)');
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(860, -64);
      ctx.lineTo(860, 64);
      ctx.lineTo(0, 10);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // 3. 6 Sweeping volumetric spotlights (upper truss + upward stage corners)
    KY.drawRunwayBeams(ctx, mt, [
      { ox: W * 0.2, oy: -40, base: 0.25, amp: 0.07, freq: 0.26, wTop: 60, wBot: 340, color: `rgba(244, 192, 89, ${(0.14 + heroClimax * 0.06).toFixed(3)})` },
      { ox: W * 0.5, oy: -40, base: 0, amp: 0.03, freq: 0.2, wTop: 100, wBot: 440, color: `rgba(229, 154, 36, ${(0.11 + heroClimax * 0.06).toFixed(3)})` },
      { ox: W * 0.8, oy: -40, base: -0.25, amp: 0.07, freq: 0.25, wTop: 60, wBot: 340, color: `rgba(34, 150, 156, ${(0.12 + heroClimax * 0.05).toFixed(3)})` },
      { ox: W * 0.14, oy: H + 30, base: 0.46, amp: 0.09, freq: 0.3, wTop: 26, wBot: 210, len: H * 1.35, color: 'rgba(244, 192, 89, 0.075)' },
      { ox: W * 0.86, oy: H + 30, base: -0.46, amp: 0.09, freq: 0.29, wTop: 26, wBot: 210, len: H * 1.35, color: 'rgba(200, 35, 44, 0.085)' }
    ]);

    // 4. Dual counter-rotating celestial mandalas & interlocking architectural diamond crest frames
    const mandalaRev = KY.clamp(seqT / 1.5, 0.25, 1);
    KY.drawRadialMandala(ctx, W / 2, safeY * 0.54, Math.min(345, safeY * 0.52), mt, {
      petals: 24, primary: P.sunlitSaffron, secondary: P.turquoise, accent: P.warmIvory,
      alpha: 0.24 + heroClimax * 0.08, rotSpeed: 0.03, reveal: mandalaRev
    });
    KY.drawRadialMandala(ctx, W / 2, safeY * 0.54, Math.min(210, safeY * 0.32), -mt * 1.25, {
      petals: 12, primary: P.antiqueZari, secondary: P.vermilionMuted, accent: P.warmIvory,
      alpha: 0.14, rotSpeed: 0.036, reveal: mandalaRev
    });

    ctx.save();
    ctx.translate(W / 2, safeY * 0.54);
    for (let k = 0; k < 2; k++) {
      ctx.save();
      ctx.rotate((k === 0 ? 1 : -1) * mt * (0.036 + k * 0.015) + Math.PI / 4);
      const dS = (235 + k * 72) * (0.8 + 0.2 * mandalaRev);
      ctx.strokeStyle = k === 0 ? P.sunlitSaffron : P.turquoise;
      ctx.globalAlpha = (0.16 - k * 0.04) * mandalaRev;
      ctx.lineWidth = 1.6;
      ctx.strokeRect(-dS, -dS, dS * 2, dS * 2);
      ctx.restore();
    }
    ctx.restore();

    // Vertical flank zari light pillars with slow upward pulse + rising ember filaments
    ctx.save();
    const flankOffsets = [640, 770];
    for (let i = 0; i < flankOffsets.length; i++) {
      const scan = ((mt * 0.34 + i * 0.45) % 1);
      for (const side of [-1, 1]) {
        const px = W / 2 + side * flankOffsets[i];
        const pg = ctx.createLinearGradient(px, H, px, 40);
        pg.addColorStop(0, 'rgba(0,0,0,0)');
        pg.addColorStop(Math.max(0.05, scan - 0.16), 'rgba(228, 193, 122, 0.06)');
        pg.addColorStop(scan, i === 0 ? 'rgba(244, 192, 89, 0.22)' : 'rgba(34, 150, 156, 0.2)');
        pg.addColorStop(Math.min(0.95, scan + 0.16), 'rgba(200, 35, 44, 0.06)');
        pg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = pg;
        ctx.fillRect(px - 6, 40, 12, H - 40);
      }
    }
    if (!state.calmMotion) {
      for (let i = 0; i < 10; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const fx = (side < 0 ? 75 : W - 75) - side * ((i * 43) % 210);
        const fy = H - ((mt * (82 + i * 12) + i * 115) % (H + 120));
        ctx.strokeStyle = i % 2 === 0 ? P.sunlitSaffron : P.turquoise;
        ctx.globalAlpha = 0.26;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.lineTo(fx, fy + 48);
        ctx.stroke();
      }
    }
    ctx.restore();

    // 5. 4 Layered billowing silk waves + Banaras ghat horizon + warm festive motes
    KY.drawLivingFabricWaves(ctx, mt, {
      reveal: KY.clamp(seqT / 1.3, 0.2, 1),
      bands: [
        { y: safeY + 2, thickness: 56, amp: 32, freq: 1.7, speed: 0.3, fillTop: 'rgba(229, 154, 36, 0.32)', fillMid: 'rgba(200, 35, 44, 0.22)', fillBot: 'rgba(56, 16, 24, 0.04)', edge: P.sunlitSaffron },
        { y: safeY + 20, thickness: 42, amp: -24, freq: 2.1, speed: 0.35, fillTop: 'rgba(200, 35, 44, 0.24)', fillBot: 'rgba(0,0,0,0)', edge: P.antiqueZari },
        { y: safeY + 34, thickness: 38, amp: 24, freq: 2.3, speed: 0.38, fillTop: 'rgba(34, 150, 156, 0.26)', fillMid: 'rgba(13, 104, 112, 0.16)', fillBot: 'rgba(26, 9, 15, 0.04)', edge: P.turquoise },
        { y: safeY + 48, thickness: 28, amp: 16, freq: 1.5, speed: 0.26, fillTop: 'rgba(196, 39, 106, 0.16)', fillBot: 'rgba(0,0,0,0)', edge: P.roseLow }
      ]
    });

    KY.drawGhatHorizon(ctx, mt, {
      silhouetteColor: 'rgba(22, 7, 13, 0.8)',
      lanternColor: 'rgba(244, 192, 89, 0.42)',
      waterColor: 'rgba(244, 192, 89, 0.18)'
    });
    KY.drawAmbientMotes(ctx, t, motion * 0.72, 0.5, [P.sunlitSaffron, P.warmIvory, P.turquoise]);

    // Soft central radial contrast veil so typography reads crisply from venue back rows
    ctx.save();
    const veil = ctx.createRadialGradient(W / 2, safeY * 0.52, 60, W / 2, safeY * 0.52, 740);
    veil.addColorStop(0, 'rgba(36, 6, 14, 0.5)');
    veil.addColorStop(0.65, 'rgba(36, 6, 14, 0.2)');
    veil.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = veil;
    ctx.fillRect(0, 0, W, safeY);
    ctx.restore();

    const topY = 26;
    const span = Math.max(410, safeY - 40);
    const logoY = Math.round(topY + span * 0.11);
    const instY = Math.round(topY + span * 0.28);
    const collabY = Math.round(topY + span * 0.43);
    const heroY = Math.round(topY + span * 0.62);
    const showY = Math.round(topY + span * 0.78);
    const deptY = Math.round(topY + span * 0.90);

    // Rotating orbital filigree ring behind the Oriental crest
    const lCy = logoY + (1 - s1) * 14;
    if (s1 > 0.05) {
      ctx.save();
      ctx.translate(W / 2, lCy);
      ctx.globalAlpha = 0.48 * s1;
      ctx.rotate(mt * 0.25);
      ctx.strokeStyle = P.sunlitSaffron;
      ctx.lineWidth = 1.4;
      ctx.setLineDash([12, 9]);
      ctx.beginPath();
      ctx.arc(0, 0, 62 * (0.85 + 0.15 * s1), 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // 1. ONLY the transparent Oriental logo (no IIT BHU or KashiYatra logos)
    KY.drawOfficialLogo(ctx, state, 'oriental', W / 2, lCy, 120, 104, { alpha: s1 });

    // Large, bold, stylish, prominent institution name (Playfair Display Editorial)
    if (tCollege > 0) {
      KY.drawBouncyText(ctx, KY.COLLEGE_NAME, W / 2, instY, tCollege, {
        maxWidth: 1520, maxSize: safeY < 560 ? 36 : 48, minSize: 28,
        weight: 700, family: KY.FONTS.editorial, color: P.warmIvory,
        unit: 'word', stagger: 0.055, duration: 0.44, calmMotion: state.calmMotion,
        allowTwoLines: false, shadowColor: 'rgba(12, 2, 6, 0.85)'
      });
    }

    // 2. Polished ORIENTAL x IIT (BHU) KASHIYATRA '27 collaboration lockup (Montserrat Geometric)
    ctx.save();
    ctx.globalAlpha = sCollab;
    const colSize = safeY < 560 ? 21 : 27;
    const colTracking = safeY < 560 ? 4.2 : 5.5;
    const colFont = `700 ${colSize}px ${KY.FONTS.geometric}`;
    ctx.font = colFont;
    const colChars = Array.from(KY.EVENT_TITLE);
    let colW = 0;
    for (let i = 0; i < colChars.length; i++) {
      colW += ctx.measureText(colChars[i]).width + (i < colChars.length - 1 ? colTracking : 0);
    }
    const ruleGap = colW * 0.5 + 28;
    const ruleOuter = Math.min(W * 0.44, ruleGap + 150 * sCollab);
    const cyLine = collabY + (1 - sCollab) * 8;

    const lgLeft = ctx.createLinearGradient(W / 2 - ruleOuter, cyLine, W / 2 - ruleGap, cyLine);
    lgLeft.addColorStop(0, 'rgba(228, 193, 122, 0)');
    lgLeft.addColorStop(1, P.sunlitSaffron);
    ctx.strokeStyle = lgLeft;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(W / 2 - ruleOuter, cyLine);
    ctx.lineTo(W / 2 - ruleGap, cyLine);
    ctx.stroke();

    const lgRight = ctx.createLinearGradient(W / 2 + ruleGap, cyLine, W / 2 + ruleOuter, cyLine);
    lgRight.addColorStop(0, P.sunlitSaffron);
    lgRight.addColorStop(1, 'rgba(228, 193, 122, 0)');
    ctx.strokeStyle = lgRight;
    ctx.beginPath();
    ctx.moveTo(W / 2 + ruleGap, cyLine);
    ctx.lineTo(W / 2 + ruleOuter, cyLine);
    ctx.stroke();

    KY.drawTrackedText(ctx, KY.EVENT_TITLE, W / 2, cyLine, colTracking, colFont, P.sunlitSaffron, 'center', 'rgba(12, 2, 6, 0.85)');
    ctx.restore();

    // Shockwave + sheen sweep behind MR. & MISS ORIENTAL reveal
    if (tHero > 0 && tHero < 1.5 && !state.calmMotion) {
      ctx.save();
      for (let w = 0; w < 2; w++) {
        const p = KY.clamp((tHero - w * 0.14) / 1.15, 0, 1);
        if (p > 0 && p < 1) {
          const rad = 60 + KY.easeOutCubic(p) * 380;
          ctx.strokeStyle = w === 0 ? P.sunlitSaffron : P.turquoise;
          ctx.globalAlpha = (1 - p) * 0.42;
          ctx.lineWidth = 2.6 - p * 1.5;
          ctx.beginPath();
          ctx.ellipse(W / 2, heroY, rad * 1.45, rad * 0.5, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      const sheenP = KY.clamp(tHero / 0.85, 0, 1);
      if (sheenP > 0 && sheenP < 1) {
        const sx = W * (0.18 + 0.64 * KY.easeInOutCubic(sheenP));
        const sg = ctx.createLinearGradient(sx - 180, heroY, sx + 180, heroY);
        sg.addColorStop(0, 'rgba(0,0,0,0)');
        sg.addColorStop(0.5, 'rgba(255, 245, 214, 0.22)');
        sg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = sg;
        ctx.fillRect(sx - 180, heroY - 68, 360, 136);
      }
      ctx.restore();
    }

    // 3. MR. & MISS ORIENTAL (Sculpted Cinzel Regal Display)
    if (tHero > 0) {
      KY.drawBouncyText(ctx, KY.PAGEANT_TITLE, W / 2, heroY, tHero, {
        maxWidth: 1480, maxSize: safeY < 560 ? 70 : 92, minSize: 50,
        weight: 700, family: KY.FONTS.regal, color: P.warmIvory,
        unit: 'word', stagger: 0.085, duration: 0.5, calmMotion: state.calmMotion, allowTwoLines: false, shadowColor: 'rgba(12, 2, 6, 0.88)'
      });
    }

    // 4. FASHION SHOW · SEASON 2 (Montserrat Geometric)
    if (tShow > 0) {
      KY.drawBouncyText(ctx, KY.SHOW_LINE, W / 2, showY, tShow, {
        maxWidth: 1200, maxSize: safeY < 560 ? 24 : 30, minSize: 20,
        weight: 700, family: KY.FONTS.geometric, color: P.antiqueZari, tracking: 2.5,
        unit: 'word', stagger: 0.065, duration: 0.45, calmMotion: state.calmMotion, allowTwoLines: false
      });
    }

    // 5. Department of AIML
    ctx.save();
    ctx.globalAlpha = sDept;
    KY.drawZariDivider(ctx, W / 2, deptY - 22, 240, P.sunlitSaffron, 0.65);
    KY.drawTrackedText(ctx, KY.DEPT_NAME.toUpperCase(), W / 2, deptY + (1 - sDept) * 8, 4.2, `700 ${safeY < 560 ? 17 : 20}px ${KY.FONTS.geometric}`, P.warmIvory, 'center', 'rgba(0,0,0,0.65)');
    if (state.eventDate.trim() || state.eventVenue.trim()) {
      KY.drawOptionalMetaLine(ctx, state, W / 2, Math.min(safeY - 10, deptY + 29));
    }
    ctx.restore();
  }

  // =========================================================================
  // PHASE 1 — SCENE 1: HEAVY HAUTE-COUTURE TEASER (STATEMENT / HAPPENING NOW · NO LOGOS)
  // =========================================================================
  function renderTeaser(ctx, t, sceneT, state) {
    const motion = state.calmMotion ? 0.35 : 1.0;
    const mt = t * motion;
    const safeY = KY.getSafeY(state);
    const isNow = state.teaserHeadline === 'HAPPENING NOW';
    const enter = state.calmMotion ? 1 : KY.easeOutCubic(KY.clamp(sceneT / 1.05, 0, 1));
    const headlineAge = Math.max(0.02, (performance.now() - Math.max(state.sceneEnteredAt, state.teaserHeadlineUpdatedAt || 0)) * 0.001);
    const heroClimaxAge = isNow ? headlineAge : Math.max(0, headlineAge - 0.34);
    const climaxBoost = (heroClimaxAge > 0 && heroClimaxAge < 1.5 && !state.calmMotion)
      ? Math.sin((heroClimaxAge / 1.5) * Math.PI)
      : 0;

    // 1. Deep couture crimson-plum stage ground + silk weave + brocade
    KY.fillGround(ctx, W / 2, safeY * 0.46, 70, W * 0.92, isNow
      ? [[0, '#611424'], [0.4, '#290a17'], [0.76, '#12070e'], [1, '#070508']]
      : [[0, '#44122b'], [0.4, '#1f0919'], [0.76, '#0f0710'], [1, '#060508']]
    );
    KY.drawSilkTexture(ctx, 0.46);
    KY.drawBrocadeTapestry(ctx, mt, {
      yTop: 0, height: safeY, cell: 98,
      strokeCol: isNow ? P.sunlitSaffron : P.roseLow,
      dotCol: P.turquoise,
      alpha: 0.055 * enter
    });

    // 2. Parting stage wing couture drapes
    const openSpread = 235 * (1 - enter);
    KY.drawEditorialPleats(ctx, mt, {
      side: 'both',
      width: 185 + openSpread * 0.55,
      count: 4,
      colors: isNow ? [P.pomegranate, '#511121', '#1a272a', P.copperMuted] : ['#3e1026', '#250b19', '#102429', P.roseLow],
      alpha: 0.5
    });

    // 3. Illuminated 3D-perspective runway corridor + 7 advancing light bars + kinetic wing chevrons
    ctx.save();
    const vanX = W / 2;
    const vanY = safeY * 0.36;
    for (let i = -5; i <= 5; i++) {
      if (i === 0) continue;
      ctx.strokeStyle = isNow ? (Math.abs(i) % 2 === 0 ? P.sunlitSaffron : P.vermilionMuted) : (Math.abs(i) % 2 === 0 ? P.zariMuted : P.roseLow);
      ctx.globalAlpha = 0.16 * enter;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(vanX + i * 28, vanY);
      ctx.lineTo(vanX + i * 225, H);
      ctx.stroke();
    }
    for (let k = 0; k < 7; k++) {
      const p = ((mt * (isNow ? 0.36 : 0.24) + k / 7) % 1);
      const y = vanY + 120 + Math.pow(p, 1.85) * (H - vanY - 120);
      const hw = 150 + Math.pow(p, 1.65) * 780;
      ctx.strokeStyle = k % 2 === 0 ? (isNow ? P.sunlitSaffron : P.antiqueZari) : P.turquoise;
      ctx.globalAlpha = Math.sin(p * Math.PI) * 0.24 * enter;
      ctx.lineWidth = 1.4 + p * 2.2;
      ctx.beginPath();
      ctx.moveTo(vanX - hw, y);
      ctx.lineTo(vanX + hw, y);
      ctx.stroke();
    }
    // Kinetic vertical wing light blades
    const wingPos = [130, 225];
    for (let w = 0; w < wingPos.length; w++) {
      const scan = ((mt * (isNow ? 0.5 : 0.35) + w * 0.4) % 1);
      for (const side of [-1, 1]) {
        const px = side < 0 ? wingPos[w] : W - wingPos[w];
        const pg = ctx.createLinearGradient(px, H, px, 45);
        pg.addColorStop(0, 'rgba(0,0,0,0)');
        pg.addColorStop(Math.max(0.05, scan - 0.15), 'rgba(228, 193, 122, 0.06)');
        pg.addColorStop(scan, isNow ? 'rgba(244, 192, 89, 0.28)' : (w === 0 ? 'rgba(196, 39, 106, 0.24)' : 'rgba(34, 150, 156, 0.24)'));
        pg.addColorStop(Math.min(0.95, scan + 0.15), 'rgba(200, 35, 44, 0.06)');
        pg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = pg;
        ctx.fillRect(px - 6, 45, 12, H - 45);
      }
    }
    ctx.restore();

    // 4. 6 Sweeping volumetric stage spotlights (diagonal truss + floor crossovers)
    KY.drawRunwayBeams(ctx, mt, [
      { ox: W * 0.15, oy: H + 30, base: 0.54, amp: 0.16, freq: isNow ? 0.5 : 0.36, wTop: 32, wBot: 250, len: H * 1.4, color: isNow ? `rgba(244, 192, 89, ${(0.14 + climaxBoost * 0.06).toFixed(3)})` : 'rgba(196, 39, 106, 0.12)' },
      { ox: W * 0.85, oy: H + 30, base: -0.54, amp: 0.16, freq: isNow ? 0.47 : 0.34, wTop: 32, wBot: 250, len: H * 1.4, color: isNow ? 'rgba(216, 69, 55, 0.13)' : 'rgba(34, 150, 156, 0.12)' },
      { ox: W * 0.25, oy: -40, base: 0.28, amp: 0.08, freq: 0.3, wTop: 48, wBot: 290, color: isNow ? 'rgba(244, 192, 89, 0.09)' : 'rgba(228, 193, 122, 0.08)' },
      { ox: W * 0.75, oy: -40, base: -0.28, amp: 0.08, freq: 0.29, wTop: 48, wBot: 290, color: isNow ? 'rgba(229, 154, 36, 0.09)' : 'rgba(196, 39, 106, 0.08)' },
      { ox: W * 0.5, oy: -40, base: 0, amp: 0.02, freq: 0.22, wTop: 90, wBot: 400, color: `rgba(228, 193, 122, ${(0.06 + climaxBoost * 0.05).toFixed(3)})` }
    ]);

    // 5. Rotating multi-ring faceted diamond aperture + chasing marquee truss arc
    KY.drawMarqueeArcs(ctx, mt, { cx: W / 2, cy: -165, radii: [340, 440], c1: isNow ? P.sunlitSaffron : P.roseLow, c2: P.turquoise, alpha: 0.44 * enter });

    ctx.save();
    ctx.translate(W / 2, safeY * 0.46);
    const apScale = 0.72 + 0.28 * enter;
    ctx.scale(apScale, apScale);
    for (let ring = 0; ring < 4; ring++) {
      ctx.save();
      ctx.rotate((ring % 2 === 0 ? 1 : -1) * mt * (0.045 + ring * 0.018) + (ring * Math.PI) / 8);
      const dSize = (155 + ring * 48) * (safeY < 560 ? 0.8 : 1);
      ctx.strokeStyle = ring % 2 === 0 ? (isNow ? P.sunlitSaffron : P.antiqueZari) : (isNow ? P.vermilionMuted : P.turquoise);
      ctx.globalAlpha = (0.24 - ring * 0.04) * enter;
      ctx.lineWidth = ring === 0 ? 2.2 : 1.4;
      ctx.strokeRect(-dSize, -dSize, dSize * 2, dSize * 2);
      ctx.restore();
    }
    ctx.restore();

    // Animated dashed couture thread-stitching curves on outer flanks
    ctx.save();
    for (const side of [-1, 1]) {
      ctx.strokeStyle = isNow ? P.sunlitSaffron : P.antiqueZari;
      ctx.globalAlpha = 0.22 * enter;
      ctx.lineWidth = 1.8;
      ctx.setLineDash([16, 12]);
      ctx.lineDashOffset = -mt * (isNow ? 64 : 46);
      ctx.beginPath();
      const bx = W / 2 + side * 680;
      ctx.moveTo(bx, 50);
      ctx.bezierCurveTo(bx - side * 120, H * 0.35, bx + side * 100, H * 0.65, bx - side * 55, safeY + 45);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();

    // 6. 3 Layered silk waves + dense warm runway motes
    KY.drawLivingFabricWaves(ctx, mt, {
      reveal: enter,
      bands: [
        {
          y: safeY + 22, thickness: 44, amp: 24, freq: 1.85, speed: isNow ? 0.45 : 0.3,
          fillTop: isNow ? 'rgba(229, 154, 36, 0.26)' : 'rgba(196, 39, 106, 0.22)',
          fillMid: 'rgba(143, 23, 43, 0.16)', fillBot: 'rgba(0,0,0,0)',
          edge: isNow ? P.sunlitSaffron : P.roseLow
        },
        {
          y: safeY + 40, thickness: 34, amp: -18, freq: 2.25, speed: isNow ? 0.5 : 0.36,
          fillTop: 'rgba(34, 150, 156, 0.22)', fillBot: 'rgba(0,0,0,0)',
          edge: P.turquoise
        },
        {
          y: safeY + 56, thickness: 26, amp: 14, freq: 1.55, speed: 0.26,
          fillTop: 'rgba(228, 193, 122, 0.16)', fillBot: 'rgba(0,0,0,0)',
          edge: P.antiqueZari
        }
      ]
    });

    KY.drawAmbientMotes(ctx, t, motion * (isNow ? 0.85 : 0.56), 0.46, [
      isNow ? P.sunlitSaffron : P.roseLow, P.antiqueZari, P.turquoise
    ]);

    const span = Math.max(320, safeY - 52);
    const accent = isNow ? P.sunlitSaffron : P.antiqueZari;

    if (isNow) {
      const eyebrowY = Math.round(58 + span * 0.14);
      const titleY = Math.round(58 + span * 0.44);
      const divY = Math.round(58 + span * 0.64);
      const subY = Math.round(58 + span * 0.77);
      const deptY = Math.round(58 + span * 0.89);

      if (heroClimaxAge > 0 && heroClimaxAge < 1.4 && !state.calmMotion) {
        drawTeaserClimaxRings(ctx, titleY, heroClimaxAge, P.sunlitSaffron, P.vermilionMuted);
      }

      KY.drawTrackedText(ctx, KY.EVENT_TITLE, W / 2, eyebrowY, 4.5, `700 ${safeY < 560 ? 19 : 23}px ${KY.FONTS.geometric}`, accent, 'center', 'rgba(0,0,0,0.8)');
      KY.drawBouncyText(ctx, 'HAPPENING NOW', W / 2, titleY, headlineAge, {
        maxWidth: 1520, maxSize: safeY < 560 ? 84 : 114, minSize: 58,
        weight: 800, family: KY.FONTS.statement, color: P.warmIvory,
        align: 'center', unit: 'word', stagger: 0.09, duration: 0.48,
        calmMotion: state.calmMotion, tracking: 2.5, allowTwoLines: false, shadowColor: 'rgba(0,0,0,0.9)'
      });
      KY.drawZariDivider(ctx, W / 2, divY, 310, accent, 0.78);
      KY.drawTrackedText(ctx, `${KY.PAGEANT_TITLE}  ·  ${KY.SHOW_LINE}`, W / 2, subY, 4.2, `700 ${safeY < 560 ? 20 : 25}px ${KY.FONTS.geometric}`, P.warmIvory, 'center', 'rgba(0,0,0,0.8)');
      KY.drawTrackedText(ctx, KY.DEPT_NAME.toUpperCase(), W / 2, deptY, 3.8, `600 ${safeY < 560 ? 16 : 18}px ${KY.FONTS.geometric}`, P.sandIvory, 'center', 'rgba(0,0,0,0.75)');
    } else {
      // Haute-Couture 3-Line Fashion Statement
      const eyebrowY = Math.round(54 + span * 0.09);
      const line1Y = Math.round(54 + span * 0.27);
      const line2Y = Math.round(54 + span * 0.48);
      const divY = Math.round(54 + span * 0.65);
      const line3Y = Math.round(54 + span * 0.77);
      const subY = Math.round(54 + span * 0.91);

      if (heroClimaxAge > 0 && heroClimaxAge < 1.4 && !state.calmMotion) {
        drawTeaserClimaxRings(ctx, line2Y, heroClimaxAge, P.antiqueZari, P.roseLow);
      }

      KY.drawTrackedText(ctx, KY.EVENT_TITLE, W / 2, eyebrowY, 4.4, `700 ${safeY < 560 ? 18 : 22}px ${KY.FONTS.geometric}`, accent, 'center', 'rgba(0,0,0,0.8)');

      // Line 1: Playfair Display Bold Italic
      KY.drawBouncyText(ctx, 'Fashion is not just worn,', W / 2, line1Y, headlineAge, {
        maxWidth: 1460, maxSize: safeY < 560 ? 44 : 58, minSize: 32,
        weight: 700, family: KY.FONTS.editorial, style: 'italic', color: P.sandIvory,
        align: 'center', unit: 'word', delay: 0.04, stagger: 0.07, duration: 0.45,
        calmMotion: state.calmMotion, allowTwoLines: false, shadowColor: 'rgba(0,0,0,0.88)'
      });

      // Line 2: Commanding Haute-Couture Syne 800 Centerpiece
      KY.drawBouncyText(ctx, 'It’s owned.', W / 2, line2Y, headlineAge, {
        maxWidth: 1500, maxSize: safeY < 560 ? 78 : 108, minSize: 54,
        weight: 800, family: KY.FONTS.statement, color: '#fff8ec',
        align: 'center', unit: 'word', delay: 0.34, stagger: 0.09, duration: 0.5,
        calmMotion: state.calmMotion, tracking: 2.0, allowTwoLines: false, shadowColor: 'rgba(18, 2, 10, 0.92)'
      });

      const divFade = state.calmMotion ? 1 : KY.easeOutCubic(KY.clamp((headlineAge - 0.55) / 0.5, 0, 1));
      KY.drawZariDivider(ctx, W / 2, divY, 320 * divFade, accent, 0.82 * divFade);

      // Line 3: Cormorant Garamond Expressive Italic
      KY.drawBouncyText(ctx, 'The show begins shortly…', W / 2, line3Y, headlineAge, {
        maxWidth: 1360, maxSize: safeY < 560 ? 34 : 46, minSize: 24,
        weight: 600, family: KY.FONTS.poetic, style: 'italic', color: P.sunlitSaffron,
        align: 'center', unit: 'word', delay: 0.72, stagger: 0.065, duration: 0.45,
        calmMotion: state.calmMotion, allowTwoLines: false, shadowColor: 'rgba(0,0,0,0.85)'
      });

      KY.drawTrackedText(ctx, `${KY.PAGEANT_TITLE}  ·  ${KY.SHOW_LINE}`, W / 2, subY, 4.0, `700 ${safeY < 560 ? 17 : 20}px ${KY.FONTS.geometric}`, P.warmIvory, 'center', 'rgba(0,0,0,0.8)');
    }
  }

  function drawTeaserClimaxRings(ctx, centerY, age, c1, c2) {
    ctx.save();
    for (let w = 0; w < 2; w++) {
      const p = KY.clamp((age - w * 0.14) / 1.15, 0, 1);
      if (p > 0 && p < 1) {
        const rad = 55 + KY.easeOutCubic(p) * 370;
        ctx.strokeStyle = w === 0 ? c1 : c2;
        ctx.globalAlpha = (1 - p) * 0.42;
        ctx.lineWidth = 2.6 - p * 1.5;
        ctx.beginPath();
        ctx.ellipse(W / 2, centerY, rad * 1.4, rad * 0.54, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    const sheenP = KY.clamp(age / 0.85, 0, 1);
    if (sheenP > 0 && sheenP < 1) {
      const sx = W * (0.18 + 0.64 * KY.easeInOutCubic(sheenP));
      const sg = ctx.createLinearGradient(sx - 180, centerY, sx + 180, centerY);
      sg.addColorStop(0, 'rgba(0,0,0,0)');
      sg.addColorStop(0.5, 'rgba(255, 245, 214, 0.22)');
      sg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(sx - 180, centerY - 68, 360, 136);
    }
    ctx.restore();
  }

  // =========================================================================
  // SHARED STAGE-SAFE HEAVY MOTION HELPERS (PHASES 2–5, Low Luminance)
  // =========================================================================
  function drawWingLightRails(ctx, mt, xPositions, topY, botY, c1, c2, alpha) {
    ctx.save();
    for (let i = 0; i < xPositions.length; i++) {
      const scan = (mt * (0.28 + i * 0.08) + i * 0.37) % 1;
      for (const side of [-1, 1]) {
        const px = side < 0 ? xPositions[i] : W - xPositions[i];
        const col = (i + (side > 0 ? 1 : 0)) % 2 === 0 ? c1 : c2;
        const g = ctx.createLinearGradient(px, botY, px, topY);
        g.addColorStop(0, 'rgba(0,0,0,0)');
        g.addColorStop(Math.max(0.06, scan - 0.16), 'rgba(201, 168, 103, 0.03)');
        g.addColorStop(scan, col);
        g.addColorStop(Math.min(0.94, scan + 0.16), 'rgba(201, 168, 103, 0.03)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = alpha;
        ctx.fillStyle = g;
        ctx.fillRect(px - 4, topY, 8, botY - topY);
      }
    }
    ctx.restore();
  }

  function drawStageRevealPulse(ctx, centerY, age, c1, c2, calmMotion) {
    if (calmMotion || age <= 0 || age >= 1.4) return;
    ctx.save();
    for (let w = 0; w < 2; w++) {
      const p = KY.clamp((age - w * 0.14) / 1.1, 0, 1);
      if (p > 0 && p < 1) {
        const rad = 48 + KY.easeOutCubic(p) * 310;
        ctx.strokeStyle = w === 0 ? c1 : c2;
        ctx.globalAlpha = (1 - p) * 0.24;
        ctx.lineWidth = 2.0 - p * 1.1;
        ctx.beginPath();
        ctx.ellipse(W / 2, centerY, rad * 1.45, rad * 0.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    const sheenP = KY.clamp(age / 0.85, 0, 1);
    if (sheenP > 0 && sheenP < 1) {
      const sx = W * (0.2 + 0.6 * KY.easeInOutCubic(sheenP));
      const sg = ctx.createLinearGradient(sx - 160, centerY, sx + 160, centerY);
      sg.addColorStop(0, 'rgba(0,0,0,0)');
      sg.addColorStop(0.5, 'rgba(246, 239, 227, 0.12)');
      sg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(sx - 160, centerY - 58, 320, 116);
    }
    ctx.restore();
  }

  function drawRotatingHaloRings(ctx, cx, cy, r, mt, c1, c2, alpha, reveal) {
    const rev = reveal !== undefined ? reveal : 1;
    if (rev <= 0.01) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(0.8 + 0.2 * rev, 0.8 + 0.2 * rev);
    ctx.globalAlpha = alpha * rev;

    ctx.save();
    ctx.rotate(mt * 0.14);
    ctx.strokeStyle = c1;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([16, 12]);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    ctx.save();
    ctx.rotate(-mt * 0.1 + Math.PI / 4);
    ctx.strokeStyle = c2;
    ctx.lineWidth = 1.2;
    const d = r * 0.78;
    ctx.strokeRect(-d, -d, d * 2, d * 2);
    ctx.restore();
    ctx.restore();
  }

  // =========================================================================
  // PHASE 2 — SCENES 2 & 3: SPECIAL GUESTS (Dark Low-Luminance, No Logos)
  // =========================================================================
  function renderGuestSlide(ctx, t, sceneT, state, guestIdx) {
    const motion = state.calmMotion ? 0.32 : 1.0;
    const mt = t * motion;
    const safeY = KY.getSafeY(state);
    const guest = state.guests[guestIdx];
    const isLeft = guestIdx === 0;
    const enter = state.calmMotion ? 1 : KY.easeOutCubic(KY.clamp(sceneT / 0.95, 0, 1));

    // Dark low-luminance stage ground (Guest 1: dark teal-charcoal, Guest 2: dark oxblood-charcoal)
    if (isLeft) {
      KY.fillGround(ctx, W * 0.32, safeY * 0.48, 70, W * 0.88, [
        [0, '#10272c'],
        [0.45, '#091519'],
        [1, '#06090b']
      ]);
    } else {
      KY.fillGround(ctx, W * 0.68, safeY * 0.48, 70, W * 0.88, [
        [0, '#291014'],
        [0.45, '#14080b'],
        [1, '#070506']
      ]);
    }
    KY.drawSilkTexture(ctx, 0.38);

    const accent = isLeft ? P.tealSubdued : P.copperMuted;
    const textAccent = isLeft ? P.zariMuted : P.copperMuted;
    const beamCol1 = isLeft ? 'rgba(43, 133, 139, 0.085)' : 'rgba(191, 130, 64, 0.085)';
    const beamCol2 = 'rgba(201, 168, 103, 0.065)';

    KY.drawBrocadeTapestry(ctx, mt, {
      yTop: 0, height: safeY, cell: 96,
      strokeCol: textAccent, dotCol: accent, alpha: 0.045 * enter
    });

    // Parting stage velvet curtains + wing light rails + sweeping spotlights
    const curtainSpread = 145 * (1 - enter);
    KY.drawEditorialPleats(ctx, mt, {
      side: 'both',
      width: 155 + curtainSpread * 0.55,
      count: 4,
      colors: isLeft ? [P.tealDark, P.forestDeep, '#142c32'] : [P.oxbloodDark, P.burgundyDark, '#2b1216'],
      alpha: 0.48
    });
    drawWingLightRails(ctx, mt, [72, 132], 32, safeY + 24, beamCol1, beamCol2, 0.55 * enter);
    KY.drawRunwayBeams(ctx, mt, [
      { ox: isLeft ? 450 : W - 450, oy: -40, base: isLeft ? 0.16 : -0.16, amp: 0.06, freq: 0.28, wTop: 48, wBot: 290, len: H * 1.15, color: beamCol1 },
      { ox: isLeft ? W * 0.78 : W * 0.22, oy: H + 30, base: isLeft ? -0.45 : 0.45, amp: 0.09, freq: 0.32, wTop: 22, wBot: 200, len: H * 1.35, color: beamCol2 }
    ]);

    const focalX = isLeft ? 450 : W - 450;
    KY.drawRadialMandala(ctx, focalX, safeY * 0.52, 260, mt, {
      petals: 18, primary: accent, secondary: P.zariMuted, accent: P.sandIvory, alpha: 0.14, rotSpeed: 0.022, reveal: enter
    });
    drawRotatingHaloRings(ctx, focalX, safeY * 0.52, 290, mt, textAccent, accent, 0.22, enter);

    // Animated couture stitched guide ribbon sweeping behind copy zone
    ctx.save();
    ctx.strokeStyle = textAccent;
    ctx.globalAlpha = 0.18 * enter;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([14, 10]);
    ctx.lineDashOffset = (isLeft ? -1 : 1) * mt * 38;
    ctx.beginPath();
    const curveStartX = isLeft ? 740 : W - 740;
    const curveEndX = isLeft ? W - 110 : 110;
    ctx.moveTo(curveStartX, safeY - 46);
    ctx.bezierCurveTo((curveStartX + curveEndX) * 0.5, safeY - 125, (curveStartX + curveEndX) * 0.7, 135, curveEndX, 118);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    KY.drawLivingFabricWaves(ctx, mt, {
      reveal: enter,
      bands: [
        { y: safeY + 12, thickness: 40, amp: 22, freq: 1.75, speed: 0.26, fillTop: isLeft ? 'rgba(43, 133, 139, 0.16)' : 'rgba(191, 130, 64, 0.16)', fillBot: 'rgba(0,0,0,0)', edge: accent },
        { y: safeY + 30, thickness: 28, amp: -15, freq: 2.1, speed: 0.3, fillTop: 'rgba(201, 168, 103, 0.1)', fillBot: 'rgba(0,0,0,0)', edge: textAccent }
      ]
    });
    KY.drawAmbientMotes(ctx, t, motion * 0.45, 0.28, [textAccent, accent]);

    KY.drawTrackedText(ctx, `${KY.EVENT_TITLE}  ·  ${KY.PAGEANT_TITLE}`, W / 2, 62, 3.6, `700 17px ${KY.FONTS.sans}`, textAccent, 'center', 'rgba(0,0,0,0.75)');

    const hasName = Boolean(guest && guest.name && guest.name.trim());
    const hasRole = Boolean(guest && guest.role && guest.role.trim());
    const hasAffil = Boolean(guest && guest.affiliation && guest.affiliation.trim());
    const hasDesc = Boolean(guest && guest.description && guest.description.trim());
    const hasPortrait = Boolean(guest && guest.portrait && guest.portrait.img && guest.portrait.img.naturalWidth > 0);
    const hasAnyData = hasName || hasRole || hasAffil || hasDesc || hasPortrait;

    if (!guest || !guest.visible || !hasAnyData) {
      drawRotatingHaloRings(ctx, W / 2, safeY * 0.54, Math.min(265, safeY * 0.42), -mt, accent, textAccent, 0.24, enter);
      drawStageRevealPulse(ctx, safeY * 0.56, sceneT, textAccent, accent, state.calmMotion);
      KY.drawTrackedText(ctx, 'WELCOME TO OUR', W / 2, safeY * 0.42, 6.0, `700 20px ${KY.FONTS.sans}`, textAccent, 'center');
      KY.drawBouncyText(ctx, 'SPECIAL GUEST', W / 2, safeY * 0.56, sceneT, {
        maxWidth: 1200, maxSize: 92, minSize: 56, weight: 700, family: KY.FONTS.serif,
        color: P.warmIvory, unit: 'word', stagger: 0.09, duration: 0.48, calmMotion: state.calmMotion
      });
      KY.drawZariDivider(ctx, W / 2, safeY * 0.71, 280, textAccent, 0.65);
      return;
    }

    const textElapsed = guest.updatedAt ? Math.max(sceneT, (performance.now() - guest.updatedAt) * 0.001) : sceneT;
    const contentTop = 112;
    const contentH = Math.max(280, safeY - contentTop - 18);
    const centerY = contentTop + contentH / 2;

    if (hasPortrait) {
      // Controlled low-glare dark frame (NO bright white card) preserving aspect ratio & alpha
      const frameW = Math.min(420, Math.round(contentH * 0.88));
      const frameH = Math.round(contentH * 0.94);
      const frameCx = isLeft ? 450 : W - 450;

      drawGuestPortraitFrame(ctx, guest.portrait.img, frameCx, centerY, frameW, frameH, isLeft, textAccent, enter, mt, state.calmMotion);

      const textX = isLeft ? 740 : W - 740;
      const align = isLeft ? 'left' : 'right';
      renderGuestCopy(ctx, textX, centerY, align, 1020, textElapsed, guest, textAccent, state.calmMotion, safeY - 20);
    } else {
      drawRotatingHaloRings(ctx, W / 2, centerY, Math.min(265, safeY * 0.42), -mt, accent, textAccent, 0.18, enter);
      renderGuestCenteredCopy(ctx, W / 2, centerY, 1360, textElapsed, guest, textAccent, state.calmMotion, safeY - 20);
    }
  }

  function renderGuestCopyBlock(ctx, x, cy, align, maxW, elapsed, guest, accent, calmMotion, showEyebrow, maxY) {
    const nameLines = KY.splitUserLines(guest.name, 2);
    const roleLines = KY.splitUserLines(guest.role, 2);
    const affilLines = KY.splitUserLines(guest.affiliation, 2);
    const descLines = KY.parseDescriptionLines(guest.description, 3, 58);

    const totalLines = nameLines.length + roleLines.length + affilLines.length + descLines.length;
    const dense = totalLines >= 5;
    const nameMax = dense ? 60 : 74;
    const nameGap = dense ? 56 : 68;
    const roleMax = dense ? 27 : 31;
    const roleGap = dense ? 34 : 38;
    const affilMax = dense ? 20 : 23;
    const affilGap = dense ? 28 : 32;
    const descSize = dense ? 22 : 25;
    const descGap = dense ? 38 : 44;

    let blockH = 0;
    if (nameLines.length) blockH += (nameLines.length - 1) * nameGap + (dense ? 58 : 66);
    if (roleLines.length) blockH += (roleLines.length - 1) * roleGap + 40;
    if (affilLines.length) blockH += (affilLines.length - 1) * affilGap + 40;
    if (descLines.length) blockH += descLines.length * descGap;

    const topCap = 128;
    const idealStart = cy - blockH * 0.5 + 16;
    const startY = Math.max(topCap, maxY ? Math.min(idealStart, maxY - blockH) : idealStart);

    if (showEyebrow) {
      KY.drawTrackedText(ctx, 'DISTINGUISHED GUEST', x, startY - 50, 4.2, `700 18px ${KY.FONTS.geometric}`, accent, align);
    }

    let cursorY = startY;
    if (nameLines.length > 0) {
      cursorY = KY.drawMultiLineField(ctx, nameLines, x, cursorY, elapsed, {
        maxWidth: maxW, maxSize: nameMax, minSize: 34, lineGap: nameGap, bottomGap: dense ? 54 : 64,
        weight: 700, family: KY.FONTS.editorial, color: P.warmIvory, align, delay: 0, calmMotion
      });
    }
    if (roleLines.length > 0) {
      cursorY = KY.drawMultiLineField(ctx, roleLines, x, cursorY, elapsed, {
        maxWidth: maxW, maxSize: roleMax, minSize: 19, lineGap: roleGap, bottomGap: 40,
        weight: 600, family: KY.FONTS.geometric, color: accent, align, delay: 0.14, calmMotion
      });
    }
    if (affilLines.length > 0) {
      cursorY = KY.drawMultiLineField(ctx, affilLines, x, cursorY, elapsed, {
        maxWidth: maxW, maxSize: affilMax, minSize: 16, lineGap: affilGap, bottomGap: 42,
        weight: 600, family: KY.FONTS.geometric, color: P.sandIvory, align, delay: 0.22, calmMotion
      });
    }
    if (descLines.length > 0) {
      KY.drawUnderlinedBioLines(ctx, descLines, x, cursorY + 4, {
        maxWidth: align === 'center' ? maxW * 0.85 : maxW, fontSize: descSize, lineGap: descGap, align,
        color: P.warmIvory, accent, elapsed, delay: 0.28, calmMotion, style: 'italic'
      });
    }
  }

  function renderGuestCopy(ctx, x, cy, align, maxW, elapsed, guest, accent, calmMotion, maxY) {
    renderGuestCopyBlock(ctx, x, cy, align, maxW, elapsed, guest, accent, calmMotion, true, maxY);
  }

  function renderGuestCenteredCopy(ctx, cx, cy, maxW, elapsed, guest, accent, calmMotion, maxY) {
    renderGuestCopyBlock(ctx, cx, cy, 'center', maxW, elapsed, guest, accent, calmMotion, true, maxY);
  }

  function drawGuestPortraitFrame(ctx, im, cx, cy, frameW, frameH, isTeal, accent, alpha, mt, calmMotion) {
    if (!im || im.naturalWidth <= 0 || im.naturalHeight <= 0 || alpha <= 0.01) return;
    const fx = cx - frameW / 2;
    const fy = cy - frameH / 2;
    const phase = mt || 0;
    ctx.save();
    ctx.globalAlpha *= alpha;

    // Subtle low-luminance back aura behind portrait frame
    const aura = ctx.createRadialGradient(cx, cy, Math.min(frameW, frameH) * 0.2, cx, cy, Math.max(frameW, frameH) * 0.72);
    aura.addColorStop(0, isTeal ? 'rgba(43, 133, 139, 0.16)' : 'rgba(191, 130, 64, 0.16)');
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(fx - 40, fy - 40, frameW + 80, frameH + 80);

    ctx.fillStyle = isTeal ? 'rgba(9, 20, 24, 0.88)' : 'rgba(20, 10, 12, 0.88)';
    ctx.beginPath();
    ctx.roundRect(fx, fy, frameW, frameH, 16);
    ctx.fill();

    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(246, 239, 227, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(fx + 8, fy + 8, frameW - 16, frameH - 16, 10);
    ctx.stroke();

    // Animated L-corner architectural brackets around portrait perimeter
    const br = 24;
    const pad = 10;
    const bx0 = fx - pad;
    const by0 = fy - pad;
    const bx1 = fx + frameW + pad;
    const by1 = fy + frameH + pad;
    ctx.strokeStyle = P.zariMuted;
    ctx.lineWidth = 2;
    ctx.globalAlpha = alpha * (calmMotion ? 0.65 : (0.55 + 0.3 * Math.sin(phase * 1.4)));
    ctx.beginPath();
    ctx.moveTo(bx0, by0 + br); ctx.lineTo(bx0, by0); ctx.lineTo(bx0 + br, by0);
    ctx.moveTo(bx1 - br, by0); ctx.lineTo(bx1, by0); ctx.lineTo(bx1, by0 + br);
    ctx.moveTo(bx0, by1 - br); ctx.lineTo(bx0, by1); ctx.lineTo(bx0 + br, by1);
    ctx.moveTo(bx1 - br, by1); ctx.lineTo(bx1, by1); ctx.lineTo(bx1, by1 - br);
    ctx.stroke();

    ctx.globalAlpha = alpha;
    const innerW = frameW - 24;
    const innerH = frameH - 24;
    const scale = Math.min(innerW / im.naturalWidth, innerH / im.naturalHeight);
    const dw = im.naturalWidth * scale;
    const dh = im.naturalHeight * scale;
    ctx.drawImage(im, cx - dw / 2, cy - dh / 2, dw, dh);
    ctx.restore();
  }

  function guestHasRenderableData(guest) {
    if (!guest) return false;
    const hasName = Boolean(guest.name && guest.name.trim());
    const hasRole = Boolean(guest.role && guest.role.trim());
    const hasAffil = Boolean(guest.affiliation && guest.affiliation.trim());
    const hasDesc = Boolean(guest.description && guest.description.trim());
    const hasPortrait = Boolean(guest.portrait && guest.portrait.img && guest.portrait.img.naturalWidth > 0);
    return hasName || hasRole || hasAffil || hasDesc || hasPortrait;
  }

  function renderCombinedColumn(ctx, guest, cx, topY, availH, safeY, isLeft, enterProg, textElapsed, accent, calmMotion, mt) {
    const nameLines = KY.splitUserLines(guest.name, 2);
    const roleLines = KY.splitUserLines(guest.role, 2);
    const affilLines = KY.splitUserLines(guest.affiliation, 2);
    const hasPortrait = Boolean(guest.portrait && guest.portrait.img && guest.portrait.img.naturalWidth > 0);
    const descLines = KY.parseDescriptionLines(guest.description, hasPortrait ? 3 : 3, hasPortrait ? 38 : 48);

    const frameEase = KY.easeOutCubic(KY.clamp(enterProg, 0, 1));
    const slideDy = calmMotion ? 0 : (1 - frameEase) * 20;
    const compact = availH < 430;
    const totalLines = nameLines.length + roleLines.length + affilLines.length + descLines.length;
    const dense = compact || totalLines >= 6;
    const centerY = topY + availH * 0.48;

    let textX = cx;
    let align = 'center';
    let maxW = 780;

    if (hasPortrait) {
      const colLeft = isLeft ? 84 : 996;
      const colRight = isLeft ? 924 : 1836;
      const frameH = Math.min(350, Math.round(availH * 0.78));
      const frameW = Math.min(280, Math.round(frameH * 0.82));
      const frameCx = isLeft ? (colLeft + frameW / 2) : (colRight - frameW / 2);
      const frameCy = centerY + slideDy;

      drawGuestPortraitFrame(ctx, guest.portrait.img, frameCx, frameCy, frameW, frameH, isLeft, accent, frameEase, mt, calmMotion);

      textX = isLeft ? (colLeft + frameW + 34) : (colRight - frameW - 34);
      align = isLeft ? 'left' : 'right';
      maxW = Math.max(360, isLeft ? (colRight - textX) : (textX - colLeft));
    }

    const nameMax = hasPortrait ? (dense ? 46 : 56) : (dense ? 56 : 66);
    const nameGap = hasPortrait ? (dense ? 46 : 54) : (dense ? 56 : 64);
    const roleMax = hasPortrait ? (dense ? 25 : 30) : (dense ? 28 : 34);
    const roleGap = hasPortrait ? (dense ? 31 : 36) : (dense ? 35 : 41);
    const affilMax = hasPortrait ? (dense ? 20 : 24) : (dense ? 23 : 27);
    const affilGap = hasPortrait ? (dense ? 26 : 31) : (dense ? 30 : 34);
    const descSize = hasPortrait ? (dense ? 21 : 25) : (dense ? 24 : 28);
    const descGap = hasPortrait ? (dense ? 35 : 41) : (dense ? 39 : 46);

    let blockH = 0;
    if (nameLines.length) blockH += (nameLines.length - 1) * nameGap + (hasPortrait ? 48 : 58);
    if (roleLines.length) blockH += (roleLines.length - 1) * roleGap + 38;
    if (affilLines.length) blockH += (affilLines.length - 1) * affilGap + 36;
    if (descLines.length) blockH += descLines.length * descGap;

    const topCap = topY + 14;
    const idealStart = centerY - blockH * 0.5 + 14;
    const maxStart = (safeY - 18) - blockH;
    let cursorY = Math.max(topCap, Math.min(idealStart, maxStart));

    const baseDelay = isLeft ? 0.08 : 0.2;
    if (nameLines.length > 0) {
      cursorY = KY.drawMultiLineField(ctx, nameLines, textX, cursorY, textElapsed, {
        maxWidth: maxW, maxSize: nameMax, minSize: 26, lineGap: nameGap, bottomGap: dense ? 46 : 54,
        weight: 700, family: KY.FONTS.editorial, color: P.warmIvory, align, delay: baseDelay, calmMotion
      });
    }
    if (roleLines.length > 0) {
      cursorY = KY.drawMultiLineField(ctx, roleLines, textX, cursorY, textElapsed, {
        maxWidth: maxW, maxSize: roleMax, minSize: 18, lineGap: roleGap, bottomGap: dense ? 34 : 38,
        weight: 600, family: KY.FONTS.geometric, color: accent, align, delay: baseDelay + 0.1, calmMotion
      });
    }
    if (affilLines.length > 0) {
      cursorY = KY.drawMultiLineField(ctx, affilLines, textX, cursorY, textElapsed, {
        maxWidth: maxW, maxSize: affilMax, minSize: 16, lineGap: affilGap, bottomGap: dense ? 32 : 36,
        weight: 600, family: KY.FONTS.geometric, color: P.sandIvory, align, delay: baseDelay + 0.18, calmMotion
      });
    }
    if (descLines.length > 0) {
      KY.drawUnderlinedBioLines(ctx, descLines, textX, cursorY + 4, {
        maxWidth: align === 'center' ? maxW * 0.9 : maxW, fontSize: descSize, lineGap: descGap, align,
        color: P.warmIvory, accent, elapsed: textElapsed, delay: baseDelay + 0.24, calmMotion, style: 'italic'
      });
    }
  }

  // =========================================================================
  // PHASE 2 — SCENE 4: BOTH GUESTS COMBINED (Dark Low-Luminance, No Logos)
  // =========================================================================
  function renderBothGuestsSlide(ctx, t, sceneT, state) {
    const motion = state.calmMotion ? 0.32 : 1.0;
    const mt = t * motion;
    const safeY = KY.getSafeY(state);
    const g1 = state.guests[0];
    const g2 = state.guests[1];
    const sceneEnter = state.calmMotion ? 1 : KY.easeOutCubic(KY.clamp(sceneT / 0.95, 0, 1));

    // Dual-harmonized dark stage ground (charcoal-teal left -> ink center -> charcoal-oxblood right)
    KY.fillGround(ctx, W / 2, safeY * 0.46, 80, W * 0.9, [
      [0, '#10181d'],
      [0.48, '#0b0c11'],
      [1, '#060608']
    ]);
    ctx.save();
    const wingL = ctx.createRadialGradient(W * 0.24, safeY * 0.45, 20, W * 0.24, safeY * 0.45, 540);
    wingL.addColorStop(0, 'rgba(20, 62, 68, 0.26)');
    wingL.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = wingL;
    ctx.fillRect(0, 0, W, H);

    const wingR = ctx.createRadialGradient(W * 0.76, safeY * 0.45, 20, W * 0.76, safeY * 0.45, 540);
    wingR.addColorStop(0, 'rgba(66, 20, 28, 0.26)');
    wingR.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = wingR;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    KY.drawSilkTexture(ctx, 0.36);
    KY.drawBrocadeTapestry(ctx, mt, { yTop: 0, height: safeY, cell: 100, strokeCol: P.zariMuted, dotCol: P.tealSubdued, alpha: 0.04 * sceneEnter });

    const spread = 135 * (1 - sceneEnter);
    KY.drawEditorialPleats(ctx, mt, {
      side: 'left', width: 140 + spread * 0.45, count: 3, colors: [P.tealDark, P.forestDeep, '#13272c'], alpha: 0.46
    });
    KY.drawEditorialPleats(ctx, mt, {
      side: 'right', width: 140 + spread * 0.45, count: 3, colors: [P.oxbloodDark, P.burgundyDark, '#271014'], alpha: 0.46
    });
    drawWingLightRails(ctx, mt, [64, 118], 34, safeY + 24, 'rgba(43, 133, 139, 0.08)', 'rgba(191, 130, 64, 0.08)', 0.52 * sceneEnter);
    KY.drawRunwayBeams(ctx, mt, [
      { ox: W * 0.27, oy: -40, base: 0.06, amp: 0.06, freq: 0.26, wTop: 44, wBot: 270, len: H * 1.15, color: 'rgba(43, 133, 139, 0.075)' },
      { ox: W * 0.73, oy: -40, base: -0.06, amp: 0.06, freq: 0.26, wTop: 44, wBot: 270, len: H * 1.15, color: 'rgba(191, 130, 64, 0.075)' }
    ]);

    KY.drawRadialMandala(ctx, W / 2, safeY * 0.5, Math.min(265, safeY * 0.42), mt, {
      petals: 16, primary: P.zariMuted, secondary: P.tealSubdued, accent: P.copperMuted, alpha: 0.09, rotSpeed: 0.018, reveal: sceneEnter
    });

    KY.drawLivingFabricWaves(ctx, mt, {
      reveal: sceneEnter,
      bands: [
        { y: safeY + 12, thickness: 38, amp: 20, freq: 1.85, speed: 0.26, fillTop: 'rgba(43, 133, 139, 0.14)', fillBot: 'rgba(0,0,0,0)', edge: P.tealSubdued },
        { y: safeY + 28, thickness: 28, amp: -16, freq: 2.1, speed: 0.3, fillTop: 'rgba(191, 130, 64, 0.13)', fillBot: 'rgba(0,0,0,0)', edge: P.copperMuted }
      ]
    });
    KY.drawAmbientMotes(ctx, t, motion * 0.44, 0.28, [P.zariMuted, P.tealSubdued, P.copperMuted]);

    KY.drawTrackedText(ctx, `${KY.EVENT_TITLE}  ·  ${KY.PAGEANT_TITLE}`, W / 2, 54, 3.6, `700 17px ${KY.FONTS.sans}`, P.zariMuted, 'center', 'rgba(0,0,0,0.75)');

    const g1Active = Boolean(g1 && g1.showOnCombined !== false && guestHasRenderableData(g1));
    const g2Active = Boolean(g2 && g2.showOnCombined !== false && guestHasRenderableData(g2));

    if (!g1Active && !g2Active) {
      drawRotatingHaloRings(ctx, W / 2, safeY * 0.54, Math.min(265, safeY * 0.42), -mt, P.zariMuted, P.tealSubdued, 0.22, sceneEnter);
      drawStageRevealPulse(ctx, safeY * 0.56, sceneT, P.zariMuted, P.copperMuted, state.calmMotion);
      KY.drawTrackedText(ctx, 'WELCOME TO OUR', W / 2, safeY * 0.42, 6.0, `700 20px ${KY.FONTS.sans}`, P.zariMuted, 'center');
      KY.drawBouncyText(ctx, 'SPECIAL GUESTS', W / 2, safeY * 0.56, sceneT, {
        maxWidth: 1200, maxSize: 90, minSize: 54, weight: 700, family: KY.FONTS.serif,
        color: P.warmIvory, unit: 'word', stagger: 0.09, duration: 0.48, calmMotion: state.calmMotion
      });
      KY.drawZariDivider(ctx, W / 2, safeY * 0.71, 280, P.zariMuted, 0.65);
      return;
    }

    const topY = 122;
    const availH = Math.max(270, safeY - topY - 22);

    if (g1Active && g2Active) {
      KY.drawTrackedText(ctx, 'DISTINGUISHED GUESTS', W / 2, 92, 5.2, `700 18px ${KY.FONTS.sans}`, P.sandIvory, 'center', 'rgba(0,0,0,0.75)');

      drawRotatingHaloRings(ctx, 504, topY + availH * 0.48, Math.min(220, availH * 0.46), mt, P.tealSubdued, P.zariMuted, 0.14, sceneEnter);
      drawRotatingHaloRings(ctx, 1416, topY + availH * 0.48, Math.min(220, availH * 0.46), -mt, P.copperMuted, P.zariMuted, 0.14, sceneEnter);

      // Centerline zari divider with traveling diamond glint separating Guest 1 & Guest 2
      const divProg = state.calmMotion ? 1 : KY.easeOutCubic(KY.clamp((sceneT - 0.12) / 0.55, 0, 1));
      const divHalfH = Math.round(availH * 0.42 * divProg);
      const divMidY = topY + availH * 0.48;
      if (divHalfH > 4) {
        ctx.save();
        ctx.globalAlpha = 0.6 * divProg;
        const dv = ctx.createLinearGradient(0, divMidY - divHalfH, 0, divMidY + divHalfH);
        dv.addColorStop(0, 'rgba(0,0,0,0)');
        dv.addColorStop(0.25, P.zariMuted);
        dv.addColorStop(0.5, P.warmIvory);
        dv.addColorStop(0.75, P.copperMuted);
        dv.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.strokeStyle = dv;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(W / 2, divMidY - divHalfH);
        ctx.lineTo(W / 2, divMidY + divHalfH);
        ctx.stroke();

        const pulseY = divMidY + Math.sin(mt * 1.1) * (divHalfH * 0.65);
        ctx.translate(W / 2, pulseY);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = P.zariMuted;
        ctx.fillRect(-4.5, -4.5, 9, 9);
        ctx.restore();
      }

      const g1Enter = state.calmMotion ? 1 : KY.clamp((sceneT - 0.05) / 0.55, 0, 1);
      const g2Enter = state.calmMotion ? 1 : KY.clamp((sceneT - 0.18) / 0.55, 0, 1);
      const g1TextT = g1.updatedAt ? Math.max(sceneT, (performance.now() - g1.updatedAt) * 0.001) : sceneT;
      const g2TextT = g2.updatedAt ? Math.max(sceneT, (performance.now() - g2.updatedAt) * 0.001) : sceneT;

      renderCombinedColumn(ctx, g1, 504, topY, availH, safeY, true, g1Enter, g1TextT, P.zariMuted, state.calmMotion, mt);
      renderCombinedColumn(ctx, g2, 1416, topY, availH, safeY, false, g2Enter, g2TextT, P.copperMuted, state.calmMotion, mt);
    } else {
      // One guest hidden on combined slide -> cleanly rebalance/center the remaining guest
      const sole = g1Active ? g1 : g2;
      const isTeal = g1Active;
      const accent = isTeal ? P.zariMuted : P.copperMuted;
      const centerY = topY + availH / 2;
      const hasPortrait = Boolean(sole.portrait && sole.portrait.img && sole.portrait.img.naturalWidth > 0);
      const textT = sole.updatedAt ? Math.max(sceneT, (performance.now() - sole.updatedAt) * 0.001) : sceneT;
      const enter = state.calmMotion ? 1 : KY.clamp((sceneT - 0.06) / 0.55, 0, 1);

      if (hasPortrait) {
        const frameH = Math.round(availH * 0.9);
        const frameW = Math.min(400, Math.round(frameH * 0.86));
        const frameCx = 620;
        drawRotatingHaloRings(ctx, frameCx, centerY, frameH * 0.58, mt, accent, P.tealSubdued, 0.16, enter);
        drawGuestPortraitFrame(ctx, sole.portrait.img, frameCx, centerY, frameW, frameH, isTeal, accent, KY.easeOutCubic(enter), mt, state.calmMotion);
        renderGuestCopy(ctx, 880, centerY, 'left', 880, textT, sole, accent, state.calmMotion, safeY - 20);
      } else {
        drawRotatingHaloRings(ctx, W / 2, centerY, Math.min(265, availH * 0.45), mt, accent, P.zariMuted, 0.16, enter);
        renderGuestCenteredCopy(ctx, W / 2, centerY, 1320, textT, sole, accent, state.calmMotion, safeY - 20);
      }
    }
  }

  // =========================================================================
  // DARK LOW-LUMINANCE THEME WORLDS (PHASES 3 & 4 — NO Logos, Minimal Spill)
  // =========================================================================
  function drawDarkThemeGround(ctx, theme, mt, safeY, state, isCouple, enter) {
    const rev = enter !== undefined ? enter : 1;
    if (theme === 'traditional') {
      KY.fillGround(ctx, W / 2, safeY * 0.44, 60, W * 0.88, isCouple
        ? [[0, '#0f2b2e'], [0.46, '#1a0a10'], [1, '#070609']]
        : [[0, '#2a0d14'], [0.46, '#13070a'], [1, '#070507']]
      );
      KY.drawSilkTexture(ctx, 0.36);
      KY.drawBrocadeTapestry(ctx, mt, { yTop: 0, height: safeY, cell: 92, strokeCol: P.zariMuted, dotCol: P.tealSubdued, alpha: 0.072 * rev });
      const spread = 140 * (1 - rev);
      KY.drawEditorialPleats(ctx, mt, { side: 'both', width: 145 + spread * 0.5, count: 3, colors: ['#1f090e', '#17080c', '#0e2022'], alpha: 0.46 });
      drawWingLightRails(ctx, mt, [86, 152], 32, safeY + 24, 'rgba(201, 168, 103, 0.08)', 'rgba(43, 133, 139, 0.08)', 0.52 * rev);
      KY.drawRunwayBeams(ctx, mt, [
        { ox: 220, oy: H + 30, base: 0.52, amp: 0.1, freq: 0.32, wTop: 24, wBot: 200, len: H * 1.35, color: 'rgba(201, 168, 103, 0.075)' },
        { ox: W - 220, oy: H + 30, base: -0.52, amp: 0.1, freq: 0.3, wTop: 24, wBot: 200, len: H * 1.35, color: 'rgba(43, 133, 139, 0.075)' }
      ]);

      // Woven handloom S-curves along outer stage wings
      ctx.save();
      for (const side of [-1, 1]) {
        const bx = W / 2 + side * 660;
        ctx.strokeStyle = side < 0 ? P.zariMuted : P.tealSubdued;
        ctx.globalAlpha = 0.22 * rev;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([16, 12]);
        ctx.lineDashOffset = -mt * 42;
        ctx.beginPath();
        ctx.moveTo(bx, 48);
        ctx.bezierCurveTo(bx - side * 125, safeY * 0.36, bx + side * 95, safeY * 0.68, bx - side * 40, safeY + 24);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();

      KY.drawGhatHorizon(ctx, mt, { silhouetteColor: 'rgba(6, 4, 6, 0.86)', lanternColor: 'rgba(201, 168, 103, 0.24)', waterColor: 'rgba(201, 168, 103, 0.09)' });
    } else if (theme === 'bollywood') {
      KY.fillGround(ctx, W / 2, safeY * 0.44, 60, W * 0.88, isCouple
        ? [[0, '#270b1a'], [0.46, '#13070e'], [1, '#070508']]
        : [[0, '#230c1c'], [0.46, '#11060d'], [1, '#070508']]
      );
      KY.drawSilkTexture(ctx, 0.32);

      // Dark-safe perspective runway light corridor & rhythmic advancing floor bars
      ctx.save();
      const vanX = W / 2;
      const vanY = safeY * 0.35;
      for (let i = -4; i <= 4; i++) {
        if (i === 0) continue;
        ctx.strokeStyle = Math.abs(i) % 2 === 0 ? P.zariMuted : P.roseLow;
        ctx.globalAlpha = 0.12 * rev;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(vanX + i * 32, vanY);
        ctx.lineTo(vanX + i * 235, H);
        ctx.stroke();
      }
      for (let k = 0; k < 6; k++) {
        const p = (mt * 0.26 + k / 6) % 1;
        const y = vanY + 115 + Math.pow(p, 1.8) * (H - vanY - 115);
        const hw = 140 + Math.pow(p, 1.6) * 740;
        ctx.strokeStyle = k % 2 === 0 ? P.roseLow : P.zariMuted;
        ctx.globalAlpha = Math.sin(p * Math.PI) * 0.16 * rev;
        ctx.lineWidth = 1.2 + p * 1.6;
        ctx.beginPath();
        ctx.moveTo(vanX - hw, y);
        ctx.lineTo(vanX + hw, y);
        ctx.stroke();
      }
      ctx.restore();

      drawWingLightRails(ctx, mt, [98, 178], 32, safeY + 24, 'rgba(168, 74, 110, 0.1)', 'rgba(201, 168, 103, 0.09)', 0.56 * rev);

      // Subdued, small marquee dot arcs (zero strobing)
      if (isCouple) {
        KY.drawMarqueeArcs(ctx, mt, { cx: W * 0.28, cy: -155, radii: [320, 410], c1: P.zariMuted, c2: P.roseLow, alpha: 0.42 * rev });
        KY.drawMarqueeArcs(ctx, -mt, { cx: W * 0.72, cy: -155, radii: [320, 410], c1: P.roseLow, c2: P.zariMuted, alpha: 0.42 * rev });
      } else {
        KY.drawMarqueeArcs(ctx, mt, { cx: W / 2, cy: -150, radii: [340, 440, 520], c1: P.zariMuted, c2: P.roseLow, alpha: 0.46 * rev });
      }
      KY.drawRunwayBeams(ctx, mt, [
        { ox: 180, oy: H + 30, base: 0.56, amp: 0.14, freq: 0.45, wTop: 26, wBot: 215, len: H * 1.35, color: 'rgba(168, 74, 110, 0.085)' },
        { ox: W - 180, oy: H + 30, base: -0.56, amp: 0.14, freq: 0.42, wTop: 26, wBot: 215, len: H * 1.35, color: 'rgba(201, 168, 103, 0.075)' },
        { ox: W * 0.34, oy: -40, base: 0.18, amp: 0.07, freq: 0.32, wTop: 38, wBot: 230, len: H * 1.15, color: 'rgba(201, 168, 103, 0.06)' },
        { ox: W * 0.66, oy: -40, base: -0.18, amp: 0.07, freq: 0.3, wTop: 38, wBot: 230, len: H * 1.15, color: 'rgba(168, 74, 110, 0.065)' }
      ]);
    } else {
      // Echoes of the Past — dark umber-charcoal vintage stage cinema
      KY.fillGround(ctx, W / 2, safeY * 0.44, 60, W * 0.88, [
        [0, '#26170f'],
        [0.46, '#130c08'],
        [1, '#080504']
      ]);
      const spread = 120 * (1 - rev);
      KY.drawEditorialPleats(ctx, mt, { side: 'both', width: 120 + spread * 0.45, count: 3, colors: ['#19100b', '#120b08', '#23160f'], alpha: 0.4 });
      KY.drawRunwayBeams(ctx, mt, [
        { ox: W * 0.25, oy: -40, base: 0.28, amp: 0.07, freq: 0.24, wTop: 55, wBot: 300, len: H * 1.2, color: 'rgba(191, 130, 64, 0.075)' },
        { ox: W * 0.75, oy: -40, base: -0.28, amp: 0.07, freq: 0.22, wTop: 55, wBot: 300, len: H * 1.2, color: 'rgba(164, 105, 98, 0.068)' },
        { ox: W / 2, oy: -40, base: 0, amp: 0.02, freq: 0.18, wTop: 110, wBot: 420, len: H * 1.15, color: 'rgba(201, 168, 103, 0.06)' }
      ]);

      // Scrolling 35mm cinema sprocket strips + analog gate lines
      const rw = 48;
      const step = 64;
      const off = (mt * 24) % step;
      ctx.save();
      ctx.fillStyle = 'rgba(7, 5, 4, 0.76)';
      ctx.fillRect(0, 0, rw, H);
      ctx.fillRect(W - rw, 0, rw, H);
      ctx.fillStyle = 'rgba(201, 168, 103, 0.14)';
      for (let y = -step + off; y < H + step; y += step) {
        ctx.beginPath();
        ctx.roundRect(12, y, 24, 28, 4);
        ctx.roundRect(W - rw + 12, y, 24, 28, 4);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(191, 130, 64, 0.18)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(rw + 18, 36); ctx.lineTo(W - rw - 18, 36);
      ctx.moveTo(rw + 18, safeY - 8); ctx.lineTo(W - rw - 18, safeY - 8);
      ctx.stroke();
      ctx.restore();
      KY.drawFilmGrain(ctx, mt, state.calmMotion ? 0.16 : 0.25);
    }
  }

  function drawVintageReelWheel(ctx, cx, cy, r, mt, dir, c1, c2, alpha, reveal) {
    const rev = reveal !== undefined ? reveal : 1;
    if (rev <= 0.01) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(0.8 + 0.2 * rev, 0.8 + 0.2 * rev);
    ctx.globalAlpha = alpha * rev;

    ctx.strokeStyle = c1;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
    ctx.arc(0, 0, r * 0.26, 0, Math.PI * 2);
    ctx.stroke();

    // Outer calibrated ticks
    ctx.save();
    ctx.rotate(dir * mt * 0.16);
    ctx.strokeStyle = c2;
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const r0 = i % 2 === 0 ? r * 0.84 : r * 0.9;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      ctx.lineTo(Math.cos(a) * r * 0.97, Math.sin(a) * r * 0.97);
      ctx.stroke();
    }
    // 5 cinema reel cutouts / spokes
    ctx.strokeStyle = c1;
    for (let s = 0; s < 5; s++) {
      const a = (s / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r * 0.52, Math.sin(a) * r * 0.52, r * 0.16, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  }

  // =========================================================================
  // PHASE 3: INDIVIDUAL ROUND — CENTERED VERTICAL COMPOSITION (NO Logos)
  // =========================================================================
  function renderIndividualTheme(ctx, t, sceneT, state, theme) {
    const motion = state.calmMotion ? 0.32 : 1.0;
    const mt = t * motion;
    const safeY = KY.getSafeY(state);
    const enter = state.calmMotion ? 1 : KY.easeOutCubic(KY.clamp(sceneT / 0.95, 0, 1));

    drawDarkThemeGround(ctx, theme, mt, safeY, state, false, enter);

    const meta = {
      traditional: { label: 'TRADITIONAL', accent: P.zariMuted, sec: P.tealSubdued, wTop: 'rgba(201, 168, 103, 0.16)', wBot: 'rgba(0,0,0,0)', hFont: KY.FONTS.regal, hWeight: 700, hMax: 86, cFont: KY.FONTS.poetic, cStyle: 'italic', cMax: 42 },
      bollywood: { label: 'BOLLYWOOD', accent: P.roseLow, sec: P.zariMuted, wTop: 'rgba(168, 74, 110, 0.16)', wBot: 'rgba(0,0,0,0)', hFont: KY.FONTS.glamour, hWeight: 400, hMax: 108, cFont: KY.FONTS.geometric, cStyle: 'normal', cMax: 35 },
      echoes: { label: 'ECHOES OF THE PAST', accent: P.copperMuted, sec: P.dustyRoseMuted, wTop: 'rgba(191, 130, 64, 0.16)', wBot: 'rgba(0,0,0,0)', hFont: KY.FONTS.editorial, hWeight: 700, hMax: 88, cFont: KY.FONTS.poetic, cStyle: 'italic', cMax: 42 }
    }[theme];

    // Theme-distinct central architectural & textile choreography above safeY
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, safeY);
    ctx.clip();

    const cx = W / 2;
    const cy = safeY * 0.48;
    const baseR = Math.min(265, safeY * 0.45);

    if (theme === 'traditional') {
      KY.drawRadialMandala(ctx, cx, cy, baseR, mt, {
        petals: 20, primary: meta.accent, secondary: meta.sec, accent: P.sandIvory, alpha: 0.15, rotSpeed: 0.024, reveal: enter
      });
      drawRotatingHaloRings(ctx, cx, cy, baseR * 1.12, mt, meta.accent, meta.sec, 0.22, enter);
      KY.drawLivingFabricWaves(ctx, mt, {
        reveal: enter,
        bands: [
          { y: safeY - 38, thickness: 32, amp: 20, freq: 1.7, speed: 0.28, fillTop: meta.wTop, fillBot: meta.wBot, edge: meta.accent },
          { y: safeY - 22, thickness: 24, amp: -14, freq: 2.1, speed: 0.32, fillTop: 'rgba(43, 133, 139, 0.13)', fillBot: meta.wBot, edge: meta.sec }
        ]
      });
    } else if (theme === 'bollywood') {
      // Rotating 4-ring faceted star-prism aperture framing centered headline
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(0.75 + 0.25 * enter, 0.75 + 0.25 * enter);
      for (let ring = 0; ring < 4; ring++) {
        ctx.save();
        ctx.rotate((ring % 2 === 0 ? 1 : -1) * mt * (0.045 + ring * 0.02) + (ring * Math.PI) / 8);
        const ds = (140 + ring * 44) * (safeY < 560 ? 0.78 : 1);
        ctx.strokeStyle = ring % 2 === 0 ? meta.accent : meta.sec;
        ctx.globalAlpha = (0.24 - ring * 0.04) * enter;
        ctx.lineWidth = ring === 0 ? 2 : 1.3;
        ctx.strokeRect(-ds, -ds, ds * 2, ds * 2);
        ctx.restore();
      }
      ctx.restore();
      KY.drawRadialMandala(ctx, cx, cy, baseR * 0.85, -mt, {
        petals: 16, primary: meta.accent, secondary: meta.sec, accent: P.warmIvory, alpha: 0.11, rotSpeed: 0.036, reveal: enter
      });
      KY.drawLivingFabricWaves(ctx, mt, {
        reveal: enter,
        bands: [
          { y: safeY - 38, thickness: 34, amp: 22, freq: 1.85, speed: 0.38, fillTop: meta.wTop, fillBot: meta.wBot, edge: meta.accent },
          { y: safeY - 20, thickness: 24, amp: -16, freq: 2.2, speed: 0.42, fillTop: 'rgba(201, 168, 103, 0.12)', fillBot: meta.wBot, edge: meta.sec }
        ]
      });
    } else {
      // Echoes: Vintage rotating clockwork cinema reel aperture + warm segmented iris ticks
      drawVintageReelWheel(ctx, cx, cy, baseR * 1.05, mt, 1, meta.accent, meta.sec, 0.22, enter);
      drawRotatingHaloRings(ctx, cx, cy, baseR * 0.74, -mt * 1.2, meta.sec, meta.accent, 0.18, enter);
      KY.drawLivingFabricWaves(ctx, mt, {
        reveal: enter,
        bands: [
          { y: safeY - 36, thickness: 30, amp: 16, freq: 1.5, speed: 0.22, fillTop: meta.wTop, fillBot: meta.wBot, edge: meta.accent },
          { y: safeY - 22, thickness: 22, amp: -12, freq: 1.9, speed: 0.25, fillTop: 'rgba(164, 105, 98, 0.12)', fillBot: meta.wBot, edge: meta.sec }
        ]
      });
    }
    ctx.restore();

    KY.drawAmbientMotes(ctx, t, motion * (theme === 'bollywood' ? 0.62 : 0.42), 0.28, [meta.accent, meta.sec]);

    const span = Math.max(250, safeY - 58);
    const eyebrowY = Math.round(64 + span * 0.14);
    const titleY = Math.round(64 + span * 0.42);
    const themeY = Math.round(64 + span * 0.66);
    const copyY = Math.round(64 + span * 0.85);

    drawStageRevealPulse(ctx, titleY, sceneT, meta.accent, meta.sec, state.calmMotion);

    KY.drawTrackedText(ctx, `${KY.EVENT_TITLE}  ·  ${KY.PAGEANT_TITLE}`, W / 2, eyebrowY, 3.2, `700 17px ${KY.FONTS.geometric}`, meta.sec, 'center');

    KY.drawBouncyText(ctx, 'INDIVIDUAL ROUND', W / 2, titleY, sceneT, {
      maxWidth: 1360, maxSize: safeY < 560 ? Math.round(meta.hMax * 0.78) : meta.hMax, minSize: 50,
      weight: meta.hWeight, family: meta.hFont, tracking: theme === 'bollywood' ? 5 : 1,
      color: P.warmIvory, align: 'center', unit: 'word', stagger: 0.09, duration: 0.5, calmMotion: state.calmMotion, allowTwoLines: false
    });

    KY.drawTrackedText(ctx, `THEME · ${meta.label}`, W / 2, themeY, 4.6, `700 20px ${KY.FONTS.geometric}`, meta.accent, 'center');

    KY.drawBouncyText(ctx, '“Flaunt your style solo!”', W / 2, copyY, sceneT, {
      maxWidth: 1180, maxSize: safeY < 560 ? Math.round(meta.cMax * 0.8) : meta.cMax, minSize: 22,
      weight: 600, family: meta.cFont, style: meta.cStyle,
      color: P.sandIvory, align: 'center', unit: 'word', delay: 0.2, stagger: 0.06, duration: 0.44, calmMotion: state.calmMotion, allowTwoLines: false
    });
  }

  // =========================================================================
  // PHASE 4: COUPLE ROUND — CENTERED, TWIN-BRAIDED & DISTINCT (NO Logos)
  // =========================================================================
  function renderCoupleTheme(ctx, t, sceneT, state, theme) {
    const motion = state.calmMotion ? 0.32 : 1.0;
    const mt = t * motion;
    const safeY = KY.getSafeY(state);
    const enter = state.calmMotion ? 1 : KY.easeOutCubic(KY.clamp(sceneT / 0.95, 0, 1));

    drawDarkThemeGround(ctx, theme, mt, safeY, state, true, enter);

    const meta = {
      traditional: { label: 'TRADITIONAL', c1: P.zariMuted, c2: P.tealSubdued, f1: 'rgba(201, 168, 103, 0.15)', f2: 'rgba(43, 133, 139, 0.15)', hFont: KY.FONTS.regal, hWeight: 700, hMax: 86, cFont: KY.FONTS.poetic, cStyle: 'italic', cMax: 42 },
      bollywood: { label: 'BOLLYWOOD', c1: P.roseLow, c2: P.zariMuted, f1: 'rgba(168, 74, 110, 0.16)', f2: 'rgba(201, 168, 103, 0.14)', hFont: KY.FONTS.glamour, hWeight: 400, hMax: 108, cFont: KY.FONTS.geometric, cStyle: 'normal', cMax: 35 },
      echoes: { label: 'ECHOES OF THE PAST', c1: P.copperMuted, c2: P.dustyRoseMuted, f1: 'rgba(191, 130, 64, 0.15)', f2: 'rgba(164, 105, 98, 0.14)', hFont: KY.FONTS.editorial, hWeight: 700, hMax: 88, cFont: KY.FONTS.poetic, cStyle: 'italic', cMax: 42 }
    }[theme];

    // Twin interlocking partnership geometry & dual braided dark silk ribbons
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, safeY);
    ctx.clip();

    const cy = safeY * 0.49;
    const mR = Math.min(195, safeY * 0.36);
    const leftCx = W / 2 - 285;
    const rightCx = W / 2 + 285;

    if (theme === 'traditional') {
      KY.drawRadialMandala(ctx, leftCx, cy, mR, mt, { petals: 14, primary: meta.c1, secondary: meta.c2, accent: P.sandIvory, alpha: 0.14, rotSpeed: 0.025, reveal: enter });
      KY.drawRadialMandala(ctx, rightCx, cy, mR, -mt, { petals: 14, primary: meta.c2, secondary: meta.c1, accent: P.sandIvory, alpha: 0.14, rotSpeed: 0.025, reveal: enter });

      // Central vesica / diamond silk knot linking both mandalas
      drawRotatingHaloRings(ctx, W / 2, cy, Math.min(125, safeY * 0.24), mt * 1.4, meta.c1, meta.c2, 0.22, enter);

      // Symmetrical infinity silk curves weaving left <-> right
      ctx.save();
      ctx.globalAlpha = 0.22 * enter;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([12, 10]);
      ctx.lineDashOffset = -mt * 38;
      ctx.strokeStyle = meta.c1;
      ctx.beginPath();
      ctx.moveTo(leftCx - 160, cy - 85);
      ctx.bezierCurveTo(W / 2 - 40, cy - 160, W / 2 + 40, cy + 160, rightCx + 160, cy + 85);
      ctx.stroke();
      ctx.strokeStyle = meta.c2;
      ctx.lineDashOffset = mt * 38;
      ctx.beginPath();
      ctx.moveTo(leftCx - 160, cy + 85);
      ctx.bezierCurveTo(W / 2 - 40, cy + 160, W / 2 + 40, cy - 160, rightCx + 160, cy - 85);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    } else if (theme === 'bollywood') {
      // Twin synchronized orbiting diamond prism frames flanking center + dual mandalas
      drawRotatingHaloRings(ctx, leftCx, cy, mR * 0.92, mt * 1.25, meta.c1, meta.c2, 0.24, enter);
      drawRotatingHaloRings(ctx, rightCx, cy, mR * 0.92, -mt * 1.25, meta.c2, meta.c1, 0.24, enter);
      KY.drawRadialMandala(ctx, leftCx, cy, mR * 0.72, mt, { petals: 12, primary: meta.c1, secondary: meta.c2, accent: P.warmIvory, alpha: 0.12, rotSpeed: 0.032, reveal: enter });
      KY.drawRadialMandala(ctx, rightCx, cy, mR * 0.72, -mt, { petals: 12, primary: meta.c2, secondary: meta.c1, accent: P.warmIvory, alpha: 0.12, rotSpeed: 0.032, reveal: enter });
    } else {
      // Twin counter-rotating 35mm vintage cinema reels linked by arched celluloid ribbon
      drawVintageReelWheel(ctx, leftCx, cy, mR * 0.95, mt, 1, meta.c1, meta.c2, 0.22, enter);
      drawVintageReelWheel(ctx, rightCx, cy, mR * 0.95, mt, -1, meta.c2, meta.c1, 0.22, enter);
      ctx.save();
      ctx.strokeStyle = meta.c1;
      ctx.globalAlpha = 0.22 * enter;
      ctx.lineWidth = 1.8;
      ctx.setLineDash([14, 10]);
      ctx.lineDashOffset = -mt * 34;
      ctx.beginPath();
      ctx.moveTo(leftCx, cy - mR * 0.85);
      ctx.quadraticCurveTo(W / 2, cy - mR * 1.25, rightCx, cy - mR * 0.85);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(leftCx, cy + mR * 0.85);
      ctx.quadraticCurveTo(W / 2, cy + mR * 1.25, rightCx, cy + mR * 0.85);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    KY.drawLivingFabricWaves(ctx, mt, {
      reveal: enter,
      bands: [
        { y: safeY - 36, thickness: 28, amp: 24, freq: 2.0, speed: theme === 'bollywood' ? 0.4 : 0.3, fillTop: meta.f1, fillBot: 'rgba(0,0,0,0)', edge: meta.c1 },
        { y: safeY - 36, thickness: 28, amp: -24, freq: 2.0, speed: theme === 'bollywood' ? 0.4 : 0.3, fillTop: meta.f2, fillBot: 'rgba(0,0,0,0)', edge: meta.c2 }
      ]
    });
    ctx.restore();

    KY.drawAmbientMotes(ctx, t, motion * (theme === 'bollywood' ? 0.62 : 0.44), 0.28, [meta.c1, meta.c2]);

    const span = Math.max(250, safeY - 58);
    const eyebrowY = Math.round(64 + span * 0.14);
    const titleY = Math.round(64 + span * 0.42);
    const themeY = Math.round(64 + span * 0.66);
    const copyY = Math.round(64 + span * 0.85);

    drawStageRevealPulse(ctx, titleY, sceneT, meta.c1, meta.c2, state.calmMotion);

    KY.drawTrackedText(ctx, `${KY.EVENT_TITLE}  ·  ${KY.PAGEANT_TITLE}`, W / 2, eyebrowY, 3.2, `700 17px ${KY.FONTS.geometric}`, meta.c1, 'center');

    KY.drawBouncyText(ctx, 'COUPLE ROUND', W / 2, titleY, sceneT, {
      maxWidth: 1360, maxSize: safeY < 560 ? Math.round(meta.hMax * 0.78) : meta.hMax, minSize: 50,
      weight: meta.hWeight, family: meta.hFont, tracking: theme === 'bollywood' ? 5 : 1,
      color: P.warmIvory, align: 'center', unit: 'word', stagger: 0.09, duration: 0.5, calmMotion: state.calmMotion, allowTwoLines: false
    });

    KY.drawTrackedText(ctx, `THEME · ${meta.label}`, W / 2, themeY, 4.6, `700 20px ${KY.FONTS.geometric}`, meta.c2, 'center');

    KY.drawBouncyText(ctx, '“Walk together, rule the ramp!”', W / 2, copyY, sceneT, {
      maxWidth: 1180, maxSize: safeY < 560 ? Math.round(meta.cMax * 0.8) : meta.cMax, minSize: 22,
      weight: 600, family: meta.cFont, style: meta.cStyle,
      color: P.sandIvory, align: 'center', unit: 'word', delay: 0.2, stagger: 0.06, duration: 0.44, calmMotion: state.calmMotion, allowTwoLines: false
    });
  }

  // =========================================================================
  // PHASE 5 — FORMATION & Q&A (Dark Low-Luminance, Centered, No Logos)
  // =========================================================================
  function renderFormationRound(ctx, t, sceneT, state) {
    const motion = state.calmMotion ? 0.32 : 1.0;
    const mt = t * motion;
    const safeY = KY.getSafeY(state);
    const enter = state.calmMotion ? 1 : KY.easeOutCubic(KY.clamp(sceneT / 0.95, 0, 1));

    // Deep forest-teal & charcoal ground
    KY.fillGround(ctx, W / 2, safeY * 0.46, 70, W * 0.88, [
      [0, '#102721'],
      [0.48, '#091412'],
      [1, '#060809']
    ]);
    KY.drawSilkTexture(ctx, 0.36);
    KY.drawBrocadeTapestry(ctx, mt, {
      yTop: 0, height: safeY, cell: 88, strokeCol: P.tealSubdued, dotCol: P.copperMuted, alpha: 0.055 * enter
    });

    const spread = 135 * (1 - enter);
    KY.drawEditorialPleats(ctx, mt, {
      side: 'both', width: 140 + spread * 0.45, count: 3, colors: ['#0d1e1a', '#0a1614', '#162822'], alpha: 0.46
    });

    // 7 Synchronized ensemble light pillars sweeping up across stage back-wall
    ctx.save();
    const pCols = [0.11, 0.24, 0.37, 0.5, 0.63, 0.76, 0.89];
    for (let i = 0; i < pCols.length; i++) {
      const px = W * pCols[i];
      const wave = (mt * 0.34 - Math.abs(i - 3) * 0.14) % 1;
      const scan = wave < 0 ? wave + 1 : wave;
      const g = ctx.createLinearGradient(px, safeY + 20, px, 28);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(Math.max(0.06, scan - 0.18), 'rgba(43, 133, 139, 0.03)');
      g.addColorStop(scan, i % 2 === 0 ? 'rgba(201, 168, 103, 0.16)' : 'rgba(43, 133, 139, 0.16)');
      g.addColorStop(Math.min(0.94, scan + 0.18), 'rgba(191, 130, 64, 0.03)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.72 * enter;
      ctx.fillStyle = g;
      ctx.fillRect(px - 6, 28, 12, safeY - 8);
    }
    ctx.restore();

    // Symmetrical ensemble runway spotlights
    KY.drawRunwayBeams(ctx, mt, [
      { ox: W * 0.2, oy: -40, base: 0.2, amp: 0.08, freq: 0.3, wTop: 40, wBot: 240, len: H * 1.15, color: 'rgba(43, 133, 139, 0.075)' },
      { ox: W * 0.8, oy: -40, base: -0.2, amp: 0.08, freq: 0.3, wTop: 40, wBot: 240, len: H * 1.15, color: 'rgba(191, 130, 64, 0.075)' },
      { ox: 150, oy: H + 30, base: 0.54, amp: 0.11, freq: 0.36, wTop: 22, wBot: 195, len: H * 1.35, color: 'rgba(201, 168, 103, 0.068)' },
      { ox: W - 150, oy: H + 30, base: -0.54, amp: 0.11, freq: 0.36, wTop: 22, wBot: 195, len: H * 1.35, color: 'rgba(43, 133, 139, 0.068)' }
    ]);

    // Subtle dark-stage forward-marching ensemble runway chevrons below safeY
    ctx.save();
    for (let k = 0; k < 5; k++) {
      const p = (mt * 0.22 + k / 5) % 1;
      const cy = safeY + 26 + Math.pow(p, 1.45) * (H - safeY - 40);
      const hw = 240 + p * 660;
      ctx.strokeStyle = k % 2 === 0 ? P.copperMuted : P.tealSubdued;
      ctx.globalAlpha = Math.sin(p * Math.PI) * 0.14 * enter;
      ctx.lineWidth = 1.4 + p * 1.2;
      ctx.beginPath();
      ctx.moveTo(W / 2 - hw, cy + 28);
      ctx.lineTo(W / 2, cy);
      ctx.lineTo(W / 2 + hw, cy + 28);
      ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, safeY);
    ctx.clip();

    const cols = [0.16, 0.33, 0.5, 0.67, 0.84];
    const hubY = safeY * 0.52;
    for (let i = 0; i < cols.length; i++) {
      const cx = W * cols[i];
      const alpha = 0.11 + 0.04 * Math.sin(mt * 1.05 - i * 0.6);
      KY.drawRadialMandala(ctx, cx, hubY, Math.min(142, safeY * 0.26), mt + i * 0.4, {
        petals: 12, primary: i % 2 === 0 ? P.zariMuted : P.tealSubdued, secondary: P.copperMuted, accent: P.sandIvory, alpha, rotSpeed: 0.026, reveal: enter
      });
    }

    // Continuous sinusoidal linking thread weaving across all 5 ensemble formations
    ctx.save();
    ctx.strokeStyle = P.zariMuted;
    ctx.globalAlpha = 0.22 * enter;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([14, 10]);
    ctx.lineDashOffset = -mt * 48;
    ctx.beginPath();
    for (let s = 0; s <= 40; s++) {
      const frac = s / 40;
      const sx = W * (0.08 + 0.84 * frac);
      const sy = hubY + Math.sin(frac * Math.PI * 4 - mt * 1.4) * Math.min(48, safeY * 0.11);
      if (s === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    KY.drawLivingFabricWaves(ctx, mt, {
      reveal: enter,
      bands: [
        { y: safeY - 48, thickness: 26, amp: 18, freq: 2.5, speed: 0.34, fillTop: 'rgba(191, 130, 64, 0.15)', fillBot: 'rgba(0,0,0,0)', edge: P.copperMuted },
        { y: safeY - 30, thickness: 24, amp: -16, freq: 2.5, speed: 0.34, fillTop: 'rgba(43, 133, 139, 0.15)', fillBot: 'rgba(0,0,0,0)', edge: P.tealSubdued },
        { y: safeY - 14, thickness: 18, amp: 12, freq: 2.1, speed: 0.28, fillTop: 'rgba(201, 168, 103, 0.11)', fillBot: 'rgba(0,0,0,0)', edge: P.zariMuted }
      ]
    });
    ctx.restore();

    KY.drawAmbientMotes(ctx, t, motion * 0.48, 0.28, [P.zariMuted, P.tealSubdued, P.copperMuted]);

    const span = Math.max(250, safeY - 58);
    const eyebrowY = Math.round(64 + span * 0.14);
    const titleY = Math.round(64 + span * 0.42);
    const subY = Math.round(64 + span * 0.68);
    const supportY = Math.round(64 + span * 0.88);

    drawStageRevealPulse(ctx, titleY, sceneT, P.zariMuted, P.tealSubdued, state.calmMotion);

    KY.drawTrackedText(ctx, `${KY.EVENT_TITLE}  ·  ${KY.PAGEANT_TITLE}`, W / 2, eyebrowY, 3.2, `700 17px ${KY.FONTS.geometric}`, P.zariMuted, 'center');

    KY.drawBouncyText(ctx, 'FORMATION ROUND', W / 2, titleY, sceneT, {
      maxWidth: 1400, maxSize: safeY < 560 ? 66 : 88, minSize: 48, weight: 700, family: KY.FONTS.architect,
      color: P.warmIvory, align: 'center', unit: 'word', stagger: 0.09, duration: 0.5, calmMotion: state.calmMotion, allowTwoLines: false
    });

    KY.drawBouncyText(ctx, 'GROUP WALK', W / 2, subY, sceneT, {
      maxWidth: 1000, maxSize: safeY < 560 ? 27 : 33, minSize: 22, weight: 700, family: KY.FONTS.geometric,
      color: P.copperMuted, align: 'center', unit: 'word', delay: 0.2, stagger: 0.07, duration: 0.42, calmMotion: state.calmMotion, tracking: 6, allowTwoLines: false
    });

    const sup = (state.formationSupportCopy || '').trim();
    if (sup) {
      KY.drawFittedText(ctx, sup, W / 2, supportY, { maxWidth: 1200, maxSize: 24, minSize: 18, weight: 500, family: KY.FONTS.geometric, color: P.sandIvory });
    }
  }

  function drawChronographDialRings(ctx, cx, cy, outerR, mt, primaryCol, accentCol, alpha, reveal) {
    const rev = reveal !== undefined ? reveal : 1;
    if (rev <= 0.01) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(0.84 + 0.16 * rev, 0.84 + 0.16 * rev);

    // Outer 60-tick precision dial rotating gently
    ctx.save();
    ctx.rotate(mt * 0.06);
    ctx.globalAlpha = alpha * rev;
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const major = i % 5 === 0;
      const r0 = outerR * (major ? 0.9 : 0.94);
      ctx.strokeStyle = major ? accentCol : primaryCol;
      ctx.lineWidth = major ? 2.0 : 1.1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      ctx.lineTo(Math.cos(a) * outerR, Math.sin(a) * outerR);
      ctx.stroke();
    }
    ctx.restore();

    // Counter-rotating segmented caliper arcs
    ctx.save();
    ctx.rotate(-mt * 0.14);
    ctx.strokeStyle = accentCol;
    ctx.lineWidth = 1.8;
    ctx.globalAlpha = alpha * 0.85 * rev;
    for (let aIdx = 0; aIdx < 3; aIdx++) {
      const base = (aIdx / 3) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(0, 0, outerR * 0.85, base, base + Math.PI * 0.42);
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  }

  // =========================================================================
  // PHASE 5 — SCENE 12: SINGLE INCLUSIVE Q&A (Neutral, Centered, No Logos)
  // =========================================================================
  function renderInclusiveQA(ctx, t, sceneT, state) {
    const motion = state.calmMotion ? 0.32 : 1.0;
    const mt = t * motion;
    const safeY = KY.getSafeY(state);
    const timer = state.qaTimer;
    const enter = state.calmMotion ? 1 : KY.easeOutCubic(KY.clamp(sceneT / 0.95, 0, 1));

    // Neutral, inclusive dark slate-teal stage ground (zero gendered styling)
    KY.fillGround(ctx, W / 2, safeY * 0.48, 70, W * 0.86, [
      [0, '#10242c'],
      [0.48, '#081217'],
      [1, '#05080a']
    ]);
    KY.drawSilkTexture(ctx, 0.36);

    const accent = P.zariMuted;
    const ringTrack = P.tealSubdued;
    const secs = Math.max(0, Math.ceil(timer.remaining));
    const isUrgent = secs > 0 && secs <= 10;
    const isExpired = timer.remaining <= 0;
    const activeDialColor = (timer.showTimer !== false && (isUrgent || isExpired)) ? P.vermilionMuted : ringTrack;

    const spread = 130 * (1 - enter);
    KY.drawEditorialPleats(ctx, mt, {
      side: 'both', width: 138 + spread * 0.45, count: 3, colors: ['#0a181e', '#081216', '#11252d'], alpha: 0.46
    });
    drawWingLightRails(ctx, mt, [86, 154], 32, safeY + 24, 'rgba(43, 133, 139, 0.09)', 'rgba(201, 168, 103, 0.08)', 0.54 * enter);
    KY.drawRunwayBeams(ctx, mt, [
      { ox: W * 0.28, oy: -40, base: 0.18, amp: 0.06, freq: 0.25, wTop: 42, wBot: 245, len: H * 1.15, color: 'rgba(43, 133, 139, 0.07)' },
      { ox: W * 0.72, oy: -40, base: -0.18, amp: 0.06, freq: 0.25, wTop: 42, wBot: 245, len: H * 1.15, color: 'rgba(201, 168, 103, 0.065)' }
    ]);

    KY.drawRadialMandala(ctx, W / 2, safeY * 0.56, Math.min(295, safeY * 0.48), mt, {
      petals: 16, primary: activeDialColor, secondary: accent, accent: P.sandIvory, alpha: 0.13, rotSpeed: 0.018, reveal: enter
    });

    KY.drawLivingFabricWaves(ctx, mt, {
      reveal: enter,
      bands: [
        { y: safeY + 12, thickness: 34, amp: 18, freq: 1.75, speed: 0.25, fillTop: 'rgba(43, 133, 139, 0.14)', fillBot: 'rgba(0,0,0,0)', edge: ringTrack },
        { y: safeY + 28, thickness: 24, amp: -14, freq: 2.0, speed: 0.28, fillTop: 'rgba(201, 168, 103, 0.1)', fillBot: 'rgba(0,0,0,0)', edge: accent }
      ]
    });
    KY.drawAmbientMotes(ctx, t, motion * 0.42, 0.26, [accent, ringTrack]);

    const showTimer = timer.showTimer !== false;
    const span = Math.max(320, safeY - 52);
    const eyebrowY = Math.round(58 + span * (showTimer ? 0.09 : 0.18));
    const titleY = Math.round(58 + span * (showTimer ? 0.26 : 0.44));
    const subY = Math.round(58 + span * (showTimer ? 0.42 : 0.74));
    const ringCy = Math.round(58 + span * 0.74);

    if (!showTimer) {
      drawChronographDialRings(ctx, W / 2, Math.round(58 + span * 0.52), Math.min(265, safeY * 0.44), mt, ringTrack, accent, 0.24, enter);
    }

    drawStageRevealPulse(ctx, titleY, sceneT, accent, ringTrack, state.calmMotion);

    KY.drawTrackedText(ctx, `${KY.EVENT_TITLE}  ·  ${KY.PAGEANT_TITLE}`, W / 2, eyebrowY, 3.0, `700 17px ${KY.FONTS.geometric}`, accent, 'center');

    KY.drawBouncyText(ctx, 'QUESTIONNAIRE ROUND', W / 2, titleY, sceneT, {
      maxWidth: 1420, maxSize: safeY < 560 ? 54 : (showTimer ? 74 : 84), minSize: 40, weight: 700, family: KY.FONTS.architect,
      color: P.warmIvory, align: 'center', unit: 'word', stagger: 0.09, duration: 0.48, calmMotion: state.calmMotion, allowTwoLines: false
    });

    if (!showTimer) {
      KY.drawZariDivider(ctx, W / 2, Math.round(58 + span * 0.59), 300, ringTrack, 0.75);
    }

    KY.drawBouncyText(ctx, '“Be smart, stay confident!”', W / 2, subY, sceneT, {
      maxWidth: 1100, maxSize: safeY < 560 ? 32 : 40, minSize: 24, weight: 600, family: KY.FONTS.poetic, style: 'italic',
      color: accent, align: 'center', unit: 'word', delay: 0.18, stagger: 0.06, duration: 0.42, calmMotion: state.calmMotion, allowTwoLines: false
    });

    if (!showTimer) return;

    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    const timeStr = `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
    const prog = timer.preset > 0 ? KY.clamp(timer.remaining / timer.preset, 0, 1) : 0;

    const ringR = safeY < 560 ? 100 : 126;
    const ringColor = (isUrgent || isExpired) ? P.vermilionMuted : ringTrack;

    // Multi-ring Precision Kinetic Chronograph surrounding the timer dial (zero flashing)
    drawChronographDialRings(ctx, W / 2, ringCy, ringR + 38, mt * (timer.running ? 1.8 : 0.7), ringColor, accent, 0.42, enter);

    ctx.save();
    if (timer.running && !isExpired && !state.calmMotion) {
      const pulsePhase = (t * 1.0) % 1;
      const pulseR = ringR + 6 + pulsePhase * 28;
      ctx.strokeStyle = isUrgent ? P.vermilionMuted : accent;
      ctx.globalAlpha = (1 - pulsePhase) * 0.28;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(W / 2, ringCy, pulseR, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.globalAlpha = 1;
    ctx.fillStyle = (isUrgent || isExpired) ? 'rgba(42, 11, 14, 0.88)' : 'rgba(10, 14, 18, 0.82)';
    ctx.beginPath();
    ctx.arc(W / 2, ringCy, ringR, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(246, 239, 227, 0.14)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(W / 2, ringCy, ringR - 8, 0, Math.PI * 2);
    ctx.stroke();

    if (prog > 0) {
      const endAng = -Math.PI / 2 + prog * Math.PI * 2;
      ctx.strokeStyle = ringColor;
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(W / 2, ringCy, ringR - 8, -Math.PI / 2, endAng);
      ctx.stroke();

      // Luminous dial marker dot at arc tip
      const tx = W / 2 + Math.cos(endAng) * (ringR - 8);
      const ty = ringCy + Math.sin(endAng) * (ringR - 8);
      ctx.fillStyle = P.warmIvory;
      ctx.beginPath();
      ctx.arc(tx, ty, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (isExpired) {
      ctx.font = `700 ${safeY < 560 ? 38 : 48}px ${KY.FONTS.architect}`;
      ctx.fillStyle = '#f4b5ad';
      ctx.fillText('TIME UP', W / 2, ringCy - 12);
      ctx.font = `700 ${safeY < 560 ? 24 : 28}px ${KY.FONTS.architect}`;
      ctx.fillStyle = 'rgba(244, 181, 173, 0.78)';
      ctx.fillText('00:00', W / 2, ringCy + 34);
    } else {
      ctx.font = `700 ${safeY < 560 ? 60 : 76}px ${KY.FONTS.architect}`;
      ctx.fillStyle = isUrgent ? '#f4bfb6' : P.warmIvory;
      ctx.fillText(timeStr, W / 2, ringCy - (isUrgent ? 8 : 0));
      if (isUrgent) {
        KY.drawTrackedText(ctx, 'FINAL SECONDS', W / 2, ringCy + 48, 2.8, `700 14px ${KY.FONTS.geometric}`, '#e89d92', 'center');
      }
    }
    ctx.restore();
  }

  // =========================================================================
  // PHASE 6 — SCENES 13–18: HEAVY BESPOKE STAGE MOTION AWARDS (Borderless!)
  // =========================================================================
  function renderAwardSlide(ctx, t, sceneT, state, awardIndex) {
    const motion = state.calmMotion ? 0.35 : 1.0;
    const mt = t * motion;
    const safeY = KY.getSafeY(state);
    const enter = state.calmMotion ? 1 : KY.easeOutCubic(KY.clamp(sceneT / 1.0, 0, 1));
    const award = state.awards[awardIndex];

    const stories = [
      { bg: [[0, '#27170d'], [0.46, '#130c09'], [1, '#070607']], c1: P.copperMuted, c2: P.sunlitSaffron },
      { bg: [[0, '#2b0d1b'], [0.46, '#14080e'], [1, '#070507']], c1: P.antiqueZari, c2: P.roseLow },
      { bg: [[0, '#2a180b'], [0.46, '#150c08'], [1, '#070506']], c1: P.sunlitSaffron, c2: P.dustyRoseMuted },
      { bg: [[0, '#0a232a'], [0.46, '#071216'], [1, '#050809']], c1: P.tealSubdued, c2: P.antiqueZari },
      { bg: [[0, '#240c15'], [0.46, '#0d1b1f'], [1, '#060809']], c1: P.antiqueZari, c2: P.tealSubdued },
      { bg: [[0, '#2d0e11'], [0.46, '#15080b'], [1, '#070506']], c1: P.vermilionMuted, c2: P.sunlitSaffron }
    ];
    const st = stories[awardIndex] || stories[0];

    KY.fillGround(ctx, W / 2, safeY * 0.45, 70, W * 0.88, st.bg);
    KY.drawSilkTexture(ctx, 0.38);

    const revAge = award.isRevealed ? Math.max(0, (performance.now() - award.revealedAt) / 1000) : 0;
    const revealBoost = (award.isRevealed && revAge < 1.6 && !state.calmMotion)
      ? Math.sin((revAge / 1.6) * Math.PI)
      : 0;

    // Heavy, multi-layered category-distinct architectural stage motion (dark & borderless)
    if (awardIndex === 0) {
      // 0: MR. ORIENTAL — Architectural Runway Light Cathedral
      KY.drawEditorialPleats(ctx, mt, { side: 'both', width: 175, count: 4, colors: ['#1f130d', '#140e0b', '#0d0b0e', '#291a10'], alpha: 0.48 });
      KY.drawRunwayBeams(ctx, mt, [
        { ox: W * 0.22, oy: -40, base: 0.26, amp: 0.08, freq: 0.32, wTop: 50, wBot: 310, color: `rgba(244, 192, 89, ${(0.08 + revealBoost * 0.06).toFixed(3)})` },
        { ox: W * 0.78, oy: -40, base: -0.26, amp: 0.08, freq: 0.31, wTop: 50, wBot: 310, color: `rgba(191, 130, 64, ${(0.075 + revealBoost * 0.05).toFixed(3)})` },
        { ox: W * 0.14, oy: H + 30, base: 0.44, amp: 0.07, freq: 0.28, wTop: 28, wBot: 220, len: H * 1.35, color: 'rgba(201, 168, 103, 0.07)' },
        { ox: W * 0.86, oy: H + 30, base: -0.44, amp: 0.07, freq: 0.27, wTop: 28, wBot: 220, len: H * 1.35, color: 'rgba(201, 168, 103, 0.07)' }
      ]);

      // Rotating interlocking architectural diamond crest rings
      ctx.save();
      ctx.translate(W / 2, safeY * 0.54);
      for (let k = 0; k < 3; k++) {
        ctx.save();
        ctx.rotate((k % 2 === 0 ? 1 : -1) * mt * (0.045 + k * 0.018) + (k * Math.PI) / 6);
        const dS = (210 + k * 68) * (0.85 + 0.15 * enter);
        ctx.strokeStyle = k % 2 === 0 ? P.zariMuted : P.copperMuted;
        ctx.globalAlpha = (0.17 - k * 0.03) * enter;
        ctx.lineWidth = k === 0 ? 2 : 1.4;
        ctx.strokeRect(-dS, -dS, dS * 2, dS * 2);
        ctx.restore();
      }
      ctx.restore();

      // Rising gilded architectural ember threads along outer wings
      ctx.save();
      for (let i = 0; i < 8; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const fx = W / 2 + side * (560 + (i * 53) % 300);
        const yPos = H - ((mt * (75 + i * 11) + i * 140) % (H + 140));
        ctx.strokeStyle = P.zariMuted;
        ctx.globalAlpha = 0.22 * enter;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(fx, yPos);
        ctx.lineTo(fx, yPos + 58);
        ctx.stroke();
      }
      ctx.restore();
    } else if (awardIndex === 1) {
      // 1: MISS ORIENTAL — Couture Silk Petals & Luminous Brocade Unfolding
      KY.drawBrocadeTapestry(ctx, mt, { yTop: 0, height: safeY, cell: 96, strokeCol: P.zariMuted, dotCol: P.roseLow, alpha: 0.06 });
      KY.drawRadialMandala(ctx, W / 2, safeY * 0.54, Math.min(340, safeY * 0.52), mt, {
        petals: 24, primary: P.antiqueZari, secondary: P.roseLow, accent: P.sandIvory, alpha: 0.16 + revealBoost * 0.07, rotSpeed: 0.032, reveal: enter
      });
      KY.drawRadialMandala(ctx, W / 2, safeY * 0.54, Math.min(220, safeY * 0.34), -mt * 1.3, {
        petals: 12, primary: P.roseLow, secondary: P.antiqueZari, accent: P.warmIvory, alpha: 0.12, rotSpeed: 0.04, reveal: enter
      });
      KY.drawLivingFabricWaves(ctx, mt, {
        reveal: enter,
        bands: [
          { y: safeY + 2, thickness: 46, amp: 28, freq: 1.8, speed: 0.34, fillTop: 'rgba(168, 74, 110, 0.18)', fillBot: 'rgba(0,0,0,0)', edge: P.roseLow },
          { y: safeY + 22, thickness: 34, amp: 22, freq: 2.3, speed: 0.4, fillTop: 'rgba(228, 193, 122, 0.14)', fillBot: 'rgba(0,0,0,0)', edge: P.antiqueZari },
          { y: safeY - 12, thickness: 28, amp: -20, freq: 1.5, speed: 0.28, fillTop: 'rgba(143, 23, 43, 0.15)', fillBot: 'rgba(0,0,0,0)', edge: P.zariMuted }
        ]
      });
      KY.drawRunwayBeams(ctx, mt, [
        { ox: W * 0.2, oy: -30, base: 0.3, amp: 0.07, freq: 0.25, wTop: 42, wBot: 260, color: 'rgba(196, 39, 106, 0.075)' },
        { ox: W * 0.8, oy: -30, base: -0.3, amp: 0.07, freq: 0.26, wTop: 42, wBot: 260, color: 'rgba(228, 193, 122, 0.07)' }
      ]);
    } else if (awardIndex === 2) {
      // 2: BEST SMILE — Radiant Kinetic Sunburst & Harmonic Warm Ripples
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.translate(W / 2, safeY * 0.54);
      const rays = 16;
      for (let i = 0; i < rays; i++) {
        const ang = (i / rays) * Math.PI * 2 + mt * 0.06;
        ctx.save();
        ctx.rotate(ang);
        const rg = ctx.createLinearGradient(0, 0, 780, 0);
        rg.addColorStop(0, i % 2 === 0 ? 'rgba(244, 192, 89, 0.09)' : 'rgba(191, 130, 64, 0.07)');
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.moveTo(0, -14);
        ctx.lineTo(780, -78);
        ctx.lineTo(780, 78);
        ctx.lineTo(0, 14);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      ctx.save();
      for (let r = 0; r < 7; r++) {
        const wave = ((mt * 0.24 + r / 7) % 1);
        const rad = 110 + wave * 490;
        const fade = Math.sin(wave * Math.PI) * 0.16 * enter;
        ctx.strokeStyle = r % 2 === 0 ? P.sunlitSaffron : P.dustyRoseMuted;
        ctx.globalAlpha = fade;
        ctx.lineWidth = 2.4 - wave * 1.2;
        ctx.beginPath();
        ctx.arc(W / 2, safeY * 0.54, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      KY.drawAmbientMotes(ctx, t, motion * 0.7, 0.34, [P.sunlitSaffron, P.dustyRoseMuted, P.antiqueZari]);
    } else if (awardIndex === 3) {
      // 3: WALK OF FAME — Illuminated 3D-Perspective Couture Runway Corridor
      KY.drawRunwayBeams(ctx, mt, [
        { ox: W * 0.15, oy: H + 30, base: 0.58, amp: 0.18, freq: 0.48, wTop: 28, wBot: 240, len: H * 1.4, color: 'rgba(34, 150, 156, 0.09)' },
        { ox: W * 0.85, oy: H + 30, base: -0.58, amp: 0.18, freq: 0.45, wTop: 28, wBot: 240, len: H * 1.4, color: 'rgba(228, 193, 122, 0.08)' }
      ]);

      ctx.save();
      const vx = W / 2;
      const vy = safeY * 0.36;
      for (let i = -5; i <= 5; i++) {
        if (i === 0) continue;
        ctx.strokeStyle = Math.abs(i) % 2 === 0 ? P.tealSubdued : P.zariMuted;
        ctx.globalAlpha = 0.16 * enter;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(vx + i * 26, vy);
        ctx.lineTo(vx + i * 210, H);
        ctx.stroke();
      }
      // Advancing perspective runway light bars
      for (let k = 0; k < 6; k++) {
        const p = ((mt * 0.34 + k / 6) % 1);
        const y = vy + 110 + Math.pow(p, 1.9) * (H - vy - 110);
        const hw = 140 + Math.pow(p, 1.7) * 760;
        ctx.strokeStyle = k % 2 === 0 ? P.tealSubdued : P.antiqueZari;
        ctx.globalAlpha = Math.sin(p * Math.PI) * 0.24 * enter;
        ctx.lineWidth = 1.5 + p * 2.2;
        ctx.beginPath();
        ctx.moveTo(vx - hw, y);
        ctx.lineTo(vx + hw, y);
        ctx.stroke();
      }
      // Forward kinetic flank chevrons
      for (let i = 0; i < 6; i++) {
        const step = ((mt * 88 + i * 140) % (W * 0.42));
        ctx.strokeStyle = i % 2 === 0 ? P.tealSubdued : P.zariMuted;
        ctx.globalAlpha = 0.14 * enter;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(W / 2 - 280 - step, safeY + 60); ctx.lineTo(W / 2 - 140 - step * 0.4, 50);
        ctx.moveTo(W / 2 + 280 + step, safeY + 60); ctx.lineTo(W / 2 + 140 + step * 0.4, 50);
        ctx.stroke();
      }
      ctx.restore();
    } else if (awardIndex === 4) {
      // 4: BEST ATTIRE — Living Woven Jacquard Tapestry & Couture Drapery
      KY.drawBrocadeTapestry(ctx, mt, { yTop: 0, height: safeY + 80, cell: 84, strokeCol: P.antiqueZari, dotCol: P.tealSubdued, alpha: 0.11 });
      KY.drawEditorialPleats(ctx, mt, { side: 'both', width: 190, count: 4, colors: ['#10252a', '#240c15', '#152e33', '#2e101b'], alpha: 0.46 });
      KY.drawLivingFabricWaves(ctx, mt, {
        reveal: enter,
        bands: [
          { y: safeY + 6, thickness: 46, amp: 26, freq: 2.1, speed: 0.32, fillTop: 'rgba(43, 133, 139, 0.18)', fillBot: 'rgba(0,0,0,0)', edge: P.zariMuted },
          { y: safeY + 26, thickness: 36, amp: -22, freq: 1.7, speed: 0.28, fillTop: 'rgba(184, 66, 57, 0.14)', fillBot: 'rgba(0,0,0,0)', edge: P.copperMuted }
        ]
      });
      // Animated metallic zari thread-stitching curves on both stage flanks
      ctx.save();
      for (const side of [-1, 1]) {
        ctx.strokeStyle = P.antiqueZari;
        ctx.globalAlpha = 0.2 * enter;
        ctx.lineWidth = 1.8;
        ctx.setLineDash([16, 12]);
        ctx.lineDashOffset = -mt * 48;
        ctx.beginPath();
        const bx = W / 2 + side * 660;
        ctx.moveTo(bx, 70);
        ctx.bezierCurveTo(bx - side * 110, H * 0.35, bx + side * 90, H * 0.65, bx - side * 50, safeY + 40);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
    } else {
      // 5: MOST CONFIDENT — Monumental Rising Light Pillars & Kinetic Prism Surge
      KY.drawRunwayBeams(ctx, mt, [
        { ox: W / 2, oy: H + 20, base: 0, amp: 0.025, freq: 0.22, wTop: 110, wBot: 480, len: H * 1.3, color: `rgba(244, 192, 89, ${(0.09 + revealBoost * 0.06).toFixed(3)})` },
        { ox: W * 0.24, oy: H + 20, base: 0.24, amp: 0.05, freq: 0.28, wTop: 40, wBot: 250, len: H * 1.3, color: 'rgba(184, 66, 57, 0.08)' },
        { ox: W * 0.76, oy: H + 20, base: -0.24, amp: 0.05, freq: 0.28, wTop: 40, wBot: 250, len: H * 1.3, color: 'rgba(184, 66, 57, 0.08)' }
      ]);

      // 6 Ascending vertical light pillars with upward scan shimmer
      ctx.save();
      const pillarOffsets = [520, 650, 790];
      for (let i = 0; i < pillarOffsets.length; i++) {
        const pxOff = pillarOffsets[i];
        const scan = ((mt * 0.45 + i * 0.32) % 1);
        for (const side of [-1, 1]) {
          const px = W / 2 + side * pxOff;
          const pg = ctx.createLinearGradient(px, H, px, 60);
          pg.addColorStop(0, 'rgba(0,0,0,0)');
          pg.addColorStop(Math.max(0.05, scan - 0.15), 'rgba(191, 130, 64, 0.08)');
          pg.addColorStop(scan, 'rgba(244, 192, 89, 0.24)');
          pg.addColorStop(Math.min(0.95, scan + 0.15), 'rgba(184, 66, 57, 0.07)');
          pg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = pg;
          ctx.fillRect(px - 10, 60, 20, H - 60);
        }
      }

      // Nested upward kinetic chevrons behind emblem
      for (let k = 0; k < 4; k++) {
        const flow = ((mt * 0.35 + k * 0.25) % 1);
        const cy = safeY - flow * (safeY * 0.65);
        const spanW = 190 + k * 45;
        ctx.strokeStyle = k % 2 === 0 ? P.sunlitSaffron : P.vermilionMuted;
        ctx.globalAlpha = Math.sin(flow * Math.PI) * 0.16 * enter;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(W / 2 - spanW, cy + 54);
        ctx.lineTo(W / 2, cy);
        ctx.lineTo(W / 2 + spanW, cy + 54);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Seamless ultra-soft radial shadow vignette (NO card, NO box, NO border!)
    const usableH = Math.max(320, safeY - 48);
    const eyebrowY = Math.round(54 + usableH * 0.08);
    const showIcon = award.showIcon !== false;

    ctx.save();
    const vig = ctx.createRadialGradient(W / 2, safeY * 0.54, 40, W / 2, safeY * 0.54, 640);
    vig.addColorStop(0, 'rgba(6, 5, 8, 0.48)');
    vig.addColorStop(0.65, 'rgba(6, 5, 8, 0.18)');
    vig.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, safeY + 40);
    ctx.restore();

    KY.drawTrackedText(ctx, `${KY.EVENT_TITLE}  ·  ${KY.PAGEANT_TITLE}  ·  ${KY.SHOW_LINE}`, W / 2, eyebrowY, 2.8, `700 17px ${KY.FONTS.geometric}`, st.c1, 'center', 'rgba(0,0,0,0.85)');

    if (showIcon) {
      const iconSize = safeY < 560 ? 60 : 76;
      const iconY = Math.round(54 + usableH * 0.24);
      const iconProg = state.calmMotion ? 1 : KY.clamp((sceneT - 0.04) / 0.52, 0, 1);
      KY.drawAwardIcon(ctx, awardIndex, W / 2, iconY, iconSize, st.c1, st.c2, iconProg, mt);
    }

    if (!award.isRevealed || !award.revealedName.trim()) {
      const subY = Math.round(54 + usableH * (showIcon ? 0.41 : 0.28));
      const titleY = Math.round(54 + usableH * (showIcon ? 0.56 : 0.46));
      const divY = Math.round(54 + usableH * (showIcon ? 0.74 : 0.68));
      KY.drawTrackedText(ctx, award.subtitle, W / 2, subY, 4.8, `700 18px ${KY.FONTS.geometric}`, st.c1, 'center', 'rgba(0,0,0,0.85)');
      KY.drawBouncyText(ctx, award.title.toUpperCase(), W / 2, titleY, sceneT, {
        maxWidth: 1320, maxSize: safeY < 560 ? 58 : 78, minSize: 40, weight: 700, family: KY.FONTS.regal,
        color: P.warmIvory, align: 'center', unit: 'word', stagger: 0.08, duration: 0.48, calmMotion: state.calmMotion, allowTwoLines: false, shadowColor: 'rgba(0, 0, 0, 0.9)'
      });
      KY.drawZariDivider(ctx, W / 2, divY, 240, st.c2, 0.65);
    } else {
      const catY = Math.round(54 + usableH * (showIcon ? 0.41 : 0.30));
      const divY = Math.round(54 + usableH * (showIcon ? 0.52 : 0.44));
      const winnerY = Math.round(54 + usableH * (showIcon ? 0.74 : 0.68));

      // Dramatic one-time reveal shockwave + sheen sweep behind Winner Name
      if (revAge < 1.35 && !state.calmMotion) {
        ctx.save();
        for (let w = 0; w < 2; w++) {
          const p = KY.clamp((revAge - w * 0.14) / 1.15, 0, 1);
          if (p > 0 && p < 1) {
            const rad = 50 + KY.easeOutCubic(p) * 340;
            ctx.strokeStyle = w === 0 ? st.c2 : st.c1;
            ctx.globalAlpha = (1 - p) * 0.42;
            ctx.lineWidth = 2.5 - p * 1.5;
            ctx.beginPath();
            ctx.ellipse(W / 2, winnerY, rad * 1.45, rad * 0.62, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
        const sheenP = KY.clamp(revAge / 0.85, 0, 1);
        if (sheenP > 0 && sheenP < 1) {
          const sx = W * (0.15 + 0.7 * KY.easeInOutCubic(sheenP));
          const sg = ctx.createLinearGradient(sx - 180, winnerY, sx + 180, winnerY);
          sg.addColorStop(0, 'rgba(0,0,0,0)');
          sg.addColorStop(0.5, 'rgba(255, 244, 214, 0.2)');
          sg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = sg;
          ctx.fillRect(sx - 180, winnerY - 68, 360, 136);
        }
        ctx.restore();
      }

      KY.drawFittedText(ctx, award.title.toUpperCase(), W / 2, catY, {
        maxWidth: 1260, maxSize: safeY < 560 ? 32 : 40, minSize: 24, weight: 700, family: KY.FONTS.geometric, color: st.c1, shadowColor: 'rgba(0, 0, 0, 0.9)'
      });
      KY.drawZariDivider(ctx, W / 2, divY, 260, st.c2, 0.72);

      // Bold, modern, statement display winner typography (Syne 800, settles completely still)
      KY.drawBouncyText(ctx, award.revealedName, W / 2, winnerY, revAge, {
        maxWidth: 1240, maxSize: safeY < 560 ? 70 : 94, minSize: 36, weight: 800, family: KY.FONTS.statement,
        color: P.warmIvory, align: 'center', unit: 'word', stagger: 0.08, duration: 0.48, calmMotion: state.calmMotion,
        tracking: 1.8, allowTwoLines: true, shadowColor: 'rgba(0, 0, 0, 0.94)'
      });
    }
  }

  // =========================================================================
  // PHASE 7 — SCENE 19: HEAVY CELEBRATORY FINALE & SCENE 20: AMBIENT (NO Logos)
  // =========================================================================
  function renderGrandFinale(ctx, t, sceneT, state) {
    const motion = state.calmMotion ? 0.35 : 1.0;
    const mt = t * motion;
    const safeY = KY.getSafeY(state);
    const seq = state.calmMotion ? 6.0 : sceneT;

    const conv = KY.easeOutCubic(KY.clamp(seq / 1.8, 0, 1));
    const epicAge = Math.max(0, seq - 0.88);
    const climax = epicAge > 0 && epicAge < 1.8 && !state.calmMotion ? Math.sin((epicAge / 1.8) * Math.PI) : 0;

    // 1. Rich garnet-crimson-indigo celebratory stage ground + subtle contrast vignette
    KY.fillGround(ctx, W / 2, safeY * 0.46, 70, W * 0.9, [
      [0, '#851a2b'],
      [0.38, '#46101b'],
      [0.76, '#1f0810'],
      [1, '#0b0408']
    ]);
    KY.drawSilkTexture(ctx, 0.52);

    // 2. Wing couture pleats & embroidered brocade tapestry
    KY.drawEditorialPleats(ctx, mt, {
      side: 'both',
      width: 215,
      count: 4,
      colors: [P.pomegranate, P.sindoor, '#2b0b18', P.peacockTeal],
      alpha: 0.46
    });
    KY.drawBrocadeTapestry(ctx, mt, {
      yTop: 0, height: safeY + 20, cell: 88, strokeCol: P.antiqueZari, dotCol: P.turquoise, alpha: 0.1 * conv
    });

    // 3. Rotating 20-ray warm sunburst fan behind center stage (screen blend, low-glare alpha)
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.translate(W / 2, safeY * 0.48);
    const rays = 20;
    for (let i = 0; i < rays; i++) {
      const ang = (i / rays) * Math.PI * 2 + mt * 0.055;
      ctx.save();
      ctx.rotate(ang);
      const rg = ctx.createLinearGradient(0, 0, 860, 0);
      rg.addColorStop(0, i % 2 === 0 ? 'rgba(244, 192, 89, 0.085)' : 'rgba(196, 39, 106, 0.065)');
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.lineTo(860, -68);
      ctx.lineTo(860, 68);
      ctx.lineTo(0, 12);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // 4. 6 Sweeping volumetric spotlights (upper truss + upward stage corners)
    KY.drawRunwayBeams(ctx, mt, [
      { ox: W * 0.18, oy: -40, base: 0.28, amp: 0.1, freq: 0.34, wTop: 55, wBot: 320, color: `rgba(244, 192, 89, ${(0.1 + climax * 0.06).toFixed(3)})` },
      { ox: W * 0.5, oy: -40, base: 0, amp: 0.04, freq: 0.24, wTop: 95, wBot: 430, color: `rgba(229, 154, 36, ${(0.08 + climax * 0.05).toFixed(3)})` },
      { ox: W * 0.82, oy: -40, base: -0.28, amp: 0.1, freq: 0.32, wTop: 55, wBot: 320, color: `rgba(34, 150, 156, ${(0.09 + climax * 0.05).toFixed(3)})` },
      { ox: W * 0.12, oy: H + 30, base: 0.48, amp: 0.12, freq: 0.38, wTop: 28, wBot: 230, len: H * 1.4, color: 'rgba(196, 39, 106, 0.09)' },
      { ox: W * 0.88, oy: H + 30, base: -0.48, amp: 0.12, freq: 0.36, wTop: 28, wBot: 230, len: H * 1.4, color: 'rgba(244, 192, 89, 0.09)' },
      { ox: W * 0.5, oy: H + 30, base: 0, amp: 0.03, freq: 0.22, wTop: 80, wBot: 380, len: H * 1.35, color: 'rgba(228, 193, 122, 0.06)' }
    ]);

    // 5. Bollywood chasing marquee arcs + converging Traditional/Bollywood mandalas
    KY.drawMarqueeArcs(ctx, mt, { cx: W / 2, cy: -145, radii: [350, 460, 560], c1: P.sunlitSaffron, c2: P.roseLow, alpha: 0.52 * conv });

    const tradX = W * (0.14 + 0.36 * conv);
    const bollyX = W * (0.86 - 0.36 * conv);
    KY.drawRadialMandala(ctx, tradX, safeY * 0.5, 220, mt, { petals: 14, primary: P.antiqueZari, secondary: P.tealSubdued, accent: P.vermilionMuted, alpha: 0.22 * (1 - 0.4 * conv) });
    KY.drawRadialMandala(ctx, bollyX, safeY * 0.5, 220, -mt, { petals: 14, primary: P.roseLow, secondary: P.antiqueZari, accent: P.warmIvory, alpha: 0.22 * (1 - 0.4 * conv) });

    KY.drawRadialMandala(ctx, W / 2, safeY * 0.5, Math.min(345, safeY * 0.5), mt, {
      petals: 24, primary: P.sunlitSaffron, secondary: P.tealSubdued, accent: P.warmIvory, alpha: (0.24 + climax * 0.14) * conv, rotSpeed: 0.032, reveal: conv
    });

    // Interlocking counter-rotating architectural diamond frames behind centerpiece
    ctx.save();
    ctx.translate(W / 2, safeY * 0.5);
    for (let k = 0; k < 3; k++) {
      ctx.save();
      ctx.rotate((k % 2 === 0 ? 1 : -1) * mt * (0.04 + k * 0.015) + (k * Math.PI) / 6);
      const dS = (230 + k * 66) * (0.78 + 0.22 * conv);
      ctx.strokeStyle = k === 0 ? P.sunlitSaffron : (k === 1 ? P.roseLow : P.turquoise);
      ctx.globalAlpha = (0.16 - k * 0.03) * conv;
      ctx.lineWidth = 1.6;
      ctx.strokeRect(-dS, -dS, dS * 2, dS * 2);
      ctx.restore();
    }
    ctx.restore();

    // 6. Outer-wing procedural celebratory starbursts & soaring metallic ribbons (zero overlap on center text)
    if (!state.calmMotion) {
      ctx.save();
      const bursts = [
        [240, 210, P.sunlitSaffron, 0.0],
        [W - 240, 210, P.turquoise, 0.35],
        [330, safeY - 120, P.roseLow, 0.65],
        [W - 330, safeY - 120, P.antiqueZari, 0.18]
      ];
      for (let b = 0; b < bursts.length; b++) {
        const [bx, by, col, phaseOff] = bursts[b];
        const cycle = (mt * 0.42 + phaseOff) % 1;
        const rMax = 115;
        const r = cycle * rMax;
        const alpha = Math.sin(cycle * Math.PI) * 0.55 * conv;
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = col;
        ctx.fillStyle = col;
        ctx.lineWidth = 2;
        for (let ray = 0; ray < 12; ray++) {
          const ra = (ray / 12) * Math.PI * 2 + b * 0.4;
          const x0 = bx + Math.cos(ra) * (r * 0.45);
          const y0 = by + Math.sin(ra) * (r * 0.45);
          const x1 = bx + Math.cos(ra) * r;
          const y1 = by + Math.sin(ra) * r + cycle * cycle * 24;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(x1, y1, 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Soaring flank ribbons
      for (let i = 0; i < 14; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const fx = (side < 0 ? 90 : W - 90) - side * ((i * 31) % 240);
        const speed = 95 + (i % 5) * 26;
        const fy = H - ((mt * speed + i * 95) % (H + 120));
        const sway = Math.sin(mt * 2.2 + i) * 14;
        ctx.strokeStyle = i % 3 === 0 ? P.sunlitSaffron : (i % 3 === 1 ? P.turquoise : P.roseLow);
        ctx.globalAlpha = 0.34 * conv;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.quadraticCurveTo(fx + sway, fy + 26, fx - sway * 0.5, fy + 52);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 7. 4 Layered billowing silk canopies + Banaras ghat horizon + floating motes
    KY.drawLivingFabricWaves(ctx, mt, {
      bands: [
        { y: safeY + 4, thickness: 48, amp: 28, freq: 1.9, speed: 0.36, fillTop: 'rgba(200, 35, 44, 0.28)', fillBot: 'rgba(0,0,0,0)', edge: P.antiqueZari },
        { y: safeY + 20, thickness: 38, amp: -22, freq: 2.3, speed: 0.4, fillTop: 'rgba(229, 154, 36, 0.22)', fillBot: 'rgba(0,0,0,0)', edge: P.sunlitSaffron },
        { y: safeY + 36, thickness: 32, amp: 20, freq: 2.1, speed: 0.34, fillTop: 'rgba(34, 150, 156, 0.22)', fillBot: 'rgba(0,0,0,0)', edge: P.turquoise },
        { y: safeY + 50, thickness: 26, amp: 16, freq: 1.6, speed: 0.28, fillTop: 'rgba(196, 39, 106, 0.18)', fillBot: 'rgba(0,0,0,0)', edge: P.roseLow }
      ]
    });

    KY.drawGhatHorizon(ctx, mt, { silhouetteColor: 'rgba(14, 6, 9, 0.8)', lanternColor: 'rgba(244, 192, 89, 0.4)' });
    KY.drawAmbientMotes(ctx, t, motion * 0.72, 0.54, [P.sunlitSaffron, P.warmIvory, P.roseLow, P.turquoise]);

    // Soft central radial shadow veil keeping the celebratory text hyper-legible
    ctx.save();
    const veil = ctx.createRadialGradient(W / 2, safeY * 0.45, 50, W / 2, safeY * 0.45, 680);
    veil.addColorStop(0, 'rgba(18, 4, 10, 0.54)');
    veil.addColorStop(0.65, 'rgba(18, 4, 10, 0.22)');
    veil.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = veil;
    ctx.fillRect(0, 0, W, safeY);
    ctx.restore();

    const span = Math.max(330, safeY - 52);
    const line1Y = Math.round(54 + span * 0.13);
    const line2Y = Math.round(54 + span * 0.26);
    const epicY = Math.round(54 + span * 0.45);
    const divY = Math.round(54 + span * 0.63);
    const eventY = Math.round(54 + span * 0.74);
    const pageantY = Math.round(54 + span * 0.84);
    const deptY = Math.round(54 + span * 0.93);

    // 8. 3-Ring shockwave + horizontal sheen sweep on EPIC! arrival
    if (epicAge > 0 && epicAge < 1.6 && !state.calmMotion) {
      ctx.save();
      for (let w = 0; w < 3; w++) {
        const p = KY.clamp((epicAge - w * 0.12) / 1.15, 0, 1);
        if (p > 0 && p < 1) {
          const rad = 60 + KY.easeOutCubic(p) * 380;
          ctx.strokeStyle = w === 0 ? P.sunlitSaffron : (w === 1 ? P.warmIvory : P.turquoise);
          ctx.globalAlpha = (1 - p) * 0.45;
          ctx.lineWidth = 3 - p * 2;
          ctx.beginPath();
          ctx.ellipse(W / 2, epicY, rad * 1.4, rad * 0.56, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      const sheenP = KY.clamp(epicAge / 0.9, 0, 1);
      if (sheenP > 0 && sheenP < 1) {
        const sx = W * (0.2 + 0.6 * KY.easeInOutCubic(sheenP));
        const sg = ctx.createLinearGradient(sx - 190, epicY, sx + 190, epicY);
        sg.addColorStop(0, 'rgba(0,0,0,0)');
        sg.addColorStop(0.5, 'rgba(255, 245, 214, 0.24)');
        sg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = sg;
        ctx.fillRect(sx - 190, epicY - 76, 380, 152);
      }
      ctx.restore();
    }

    // 9. Staggered Multi-Font 3-Line Shout-Out & Event Identity
    if (seq > 0.18) {
      KY.drawBouncyText(ctx, 'A Big Shout-Out to Everyone', W / 2, line1Y, Math.max(0, seq - 0.18), {
        maxWidth: 1460, maxSize: safeY < 560 ? 40 : 54, minSize: 30, weight: 700, family: KY.FONTS.editorial, style: 'italic',
        color: P.warmIvory, align: 'center', unit: 'word', stagger: 0.065, duration: 0.45, calmMotion: state.calmMotion, allowTwoLines: false, shadowColor: 'rgba(0,0,0,0.9)'
      });
    }
    if (seq > 0.5) {
      KY.drawBouncyText(ctx, 'who made this evening', W / 2, line2Y, Math.max(0, seq - 0.5), {
        maxWidth: 1300, maxSize: safeY < 560 ? 32 : 42, minSize: 24, weight: 600, family: KY.FONTS.poetic, style: 'italic',
        color: P.antiqueZari, align: 'center', unit: 'word', stagger: 0.065, duration: 0.42, calmMotion: state.calmMotion, allowTwoLines: false, shadowColor: 'rgba(0,0,0,0.88)'
      });
    }
    if (epicAge > 0) {
      KY.drawBouncyText(ctx, 'EPIC!', W / 2, epicY, epicAge, {
        maxWidth: 1360, maxSize: safeY < 560 ? 94 : 132, minSize: 64, weight: 800, family: KY.FONTS.statement,
        color: '#fff8ec', align: 'center', unit: 'char', stagger: 0.045, duration: 0.5, calmMotion: state.calmMotion, tracking: 6, allowTwoLines: false, shadowColor: 'rgba(18, 2, 10, 0.94)'
      });
    }

    const fade = state.calmMotion ? 1 : KY.easeOutCubic(KY.clamp((seq - 1.15) / 0.75, 0, 1));
    if (fade > 0.01) {
      ctx.save();
      ctx.globalAlpha = fade;
      KY.drawZariDivider(ctx, W / 2, divY, 340, P.sunlitSaffron, 0.85);
      KY.drawTrackedText(ctx, KY.EVENT_TITLE, W / 2, eventY, 4.0, `700 ${safeY < 560 ? 19 : 23}px ${KY.FONTS.geometric}`, P.sunlitSaffron, 'center', 'rgba(0,0,0,0.8)');
      KY.drawTrackedText(ctx, `${KY.PAGEANT_TITLE}  ·  ${KY.SHOW_LINE}`, W / 2, pageantY, 3.8, `600 ${safeY < 560 ? 17 : 20}px ${KY.FONTS.geometric}`, P.warmIvory, 'center', 'rgba(0,0,0,0.8)');
      KY.drawTrackedText(ctx, `${KY.COLLEGE_NAME.toUpperCase()}  ·  ${KY.DEPT_NAME.toUpperCase()}`, W / 2, deptY, 2.5, `600 ${safeY < 560 ? 14 : 16}px ${KY.FONTS.geometric}`, P.sandIvory, 'center', 'rgba(0,0,0,0.75)');
      ctx.restore();
    }
  }

  function renderAmbient(ctx, t, sceneT, state) {
    const motion = state.calmMotion ? 0.25 : 0.6;
    const mt = t * motion;
    const safeY = KY.getSafeY(state);

    KY.fillGround(ctx, W / 2, H * 0.45, 90, W * 0.86, [
      [0, '#0d2226'],
      [0.48, '#081316'],
      [1, '#05080a']
    ]);
    KY.drawSilkTexture(ctx, 0.36);

    KY.drawRadialMandala(ctx, W / 2, safeY * 0.56, Math.min(300, safeY * 0.46), mt, {
      petals: 16, primary: P.zariMuted, secondary: P.tealSubdued, accent: P.sandIvory, alpha: 0.12, rotSpeed: 0.016
    });
    KY.drawLivingFabricWaves(ctx, mt, {
      bands: [{ y: safeY + 12, thickness: 34, amp: 20, freq: 1.6, speed: 0.2, fillTop: 'rgba(191, 130, 64, 0.13)', fillBot: 'rgba(0,0,0,0)', edge: P.zariMuted }]
    });
    KY.drawGhatHorizon(ctx, mt, { silhouetteColor: 'rgba(5, 10, 12, 0.84)', lanternColor: 'rgba(201, 168, 103, 0.22)' });
    KY.drawAmbientMotes(ctx, t, motion * 0.45, 0.26, [P.zariMuted, P.tealSubdued]);

    const span = Math.max(300, safeY - 58);
    const eventY = Math.round(68 + span * 0.22);
    const pageantY = Math.round(68 + span * 0.48);
    const showY = Math.round(68 + span * 0.7);
    const metaY = Math.round(68 + span * 0.88);

    KY.drawTrackedText(ctx, KY.EVENT_TITLE, W / 2, eventY, 4.0, `700 20px ${KY.FONTS.geometric}`, P.zariMuted, 'center');
    KY.drawBouncyText(ctx, KY.PAGEANT_TITLE, W / 2, pageantY, sceneT, {
      maxWidth: 1320, maxSize: safeY < 560 ? 64 : 88, minSize: 48, weight: 700, family: KY.FONTS.regal,
      color: P.warmIvory, unit: 'word', stagger: 0.08, duration: 0.48, calmMotion: state.calmMotion, allowTwoLines: false
    });
    KY.drawTrackedText(ctx, `${KY.SHOW_LINE}  ·  ${KY.DEPT_NAME.toUpperCase()}`, W / 2, showY, 4.2, `600 19px ${KY.FONTS.geometric}`, P.sandIvory, 'center');
    KY.drawOptionalMetaLine(ctx, state, W / 2, metaY);
  }

  KY.renderScene = function renderScene(ctx, sceneId, t, sceneT, state) {
    switch (sceneId) {
      case 0: renderOpeningReveal(ctx, t, sceneT, state); break;
      case 1: renderTeaser(ctx, t, sceneT, state); break;
      case 2: renderGuestSlide(ctx, t, sceneT, state, 0); break;
      case 3: renderGuestSlide(ctx, t, sceneT, state, 1); break;
      case 4: renderBothGuestsSlide(ctx, t, sceneT, state); break;
      case 5: renderIndividualTheme(ctx, t, sceneT, state, 'traditional'); break;
      case 6: renderIndividualTheme(ctx, t, sceneT, state, 'bollywood'); break;
      case 7: renderIndividualTheme(ctx, t, sceneT, state, 'echoes'); break;
      case 8: renderCoupleTheme(ctx, t, sceneT, state, 'traditional'); break;
      case 9: renderCoupleTheme(ctx, t, sceneT, state, 'bollywood'); break;
      case 10: renderCoupleTheme(ctx, t, sceneT, state, 'echoes'); break;
      case 11: renderFormationRound(ctx, t, sceneT, state); break;
      case 12: renderInclusiveQA(ctx, t, sceneT, state); break;
      case 13: renderAwardSlide(ctx, t, sceneT, state, 0); break;
      case 14: renderAwardSlide(ctx, t, sceneT, state, 1); break;
      case 15: renderAwardSlide(ctx, t, sceneT, state, 2); break;
      case 16: renderAwardSlide(ctx, t, sceneT, state, 3); break;
      case 17: renderAwardSlide(ctx, t, sceneT, state, 4); break;
      case 18: renderAwardSlide(ctx, t, sceneT, state, 5); break;
      case 19: renderGrandFinale(ctx, t, sceneT, state); break;
      case 20: renderAmbient(ctx, t, sceneT, state); break;
      default: renderOpeningReveal(ctx, t, sceneT, state); break;
    }
  };
})(window);
