/**
 * ORIENTAL x IIT (BHU) KASHIYATRA '27
 * Living Textile / Runway in Motion — "Bouncy Period" Text Choreography,
 * Shaded Fabric Waves, Brocade Tapestry, Pleated Wings & Bespoke Celebration Physics
 */
(function (global) {
  'use strict';

  const KY = (global.KYStudio = global.KYStudio || {});
  const W = KY.W;
  const H = KY.H;
  const P = KY.PALETTE;

  const FONT_REGAL = '"Cinzel", "Palatino Linotype", Georgia, serif';
  const FONT_EDITORIAL = '"Playfair Display", "Palatino Linotype", "Book Antiqua", Georgia, serif';
  const FONT_STATEMENT = '"Syne", "Segoe UI", "Helvetica Neue", system-ui, sans-serif';
  const FONT_GLAMOUR = '"Bebas Neue", "Trebuchet MS", "Arial Narrow", sans-serif';
  const FONT_GEOMETRIC = '"Montserrat", "Segoe UI", "Helvetica Neue", system-ui, sans-serif';
  const FONT_POETIC = '"Cormorant Garamond", "Palatino Linotype", Georgia, serif';
  const FONT_ARCHITECT = '"Space Grotesk", "Segoe UI", system-ui, sans-serif';
  const FONT_MONO = 'Consolas, "Cascadia Mono", "Courier New", monospace';

  KY.FONTS = {
    regal: FONT_REGAL,
    editorial: FONT_EDITORIAL,
    statement: FONT_STATEMENT,
    glamour: FONT_GLAMOUR,
    geometric: FONT_GEOMETRIC,
    poetic: FONT_POETIC,
    architect: FONT_ARCHITECT,
    serif: FONT_EDITORIAL,
    sans: FONT_GEOMETRIC,
    winner: FONT_STATEMENT,
    mono: FONT_MONO
  };

  KY.preloadLocalFonts = function preloadLocalFonts() {
    if (typeof document === 'undefined' || !document.fonts || typeof document.fonts.load !== 'function') {
      return Promise.resolve();
    }
    const specs = [
      '700 48px "Cinzel"',
      '700 48px "Playfair Display"',
      'italic 700 48px "Playfair Display"',
      '800 48px "Syne"',
      '400 64px "Bebas Neue"',
      '600 24px "Montserrat"',
      '700 28px "Montserrat"',
      '600 32px "Cormorant Garamond"',
      'italic 600 32px "Cormorant Garamond"',
      '700 48px "Space Grotesk"'
    ];
    return Promise.all(specs.map((sp) => document.fonts.load(sp).catch(() => null))).catch(() => null);
  };

  // =========================================================================
  // PRE-ALLOCATED TEXTURE TILES & MOTE POOL
  // =========================================================================
  const silkTile = document.createElement('canvas');
  silkTile.width = 160;
  silkTile.height = 160;
  (function buildSilkTile() {
    const s = silkTile.getContext('2d');
    s.clearRect(0, 0, 160, 160);
    s.strokeStyle = 'rgba(255, 245, 224, 0.036)';
    s.lineWidth = 1;
    for (let y = 0; y < 160; y += 4) {
      s.beginPath();
      s.moveTo(0, y);
      s.lineTo(160, y);
      s.stroke();
    }
    s.strokeStyle = 'rgba(235, 198, 122, 0.025)';
    for (let x = 0; x < 160; x += 8) {
      s.beginPath();
      s.moveTo(x, 0);
      s.lineTo(x, 160);
      s.stroke();
    }
  })();

  const filmGrainTile = document.createElement('canvas');
  filmGrainTile.width = 256;
  filmGrainTile.height = 256;
  (function buildFilmGrain() {
    const g = filmGrainTile.getContext('2d');
    const img = g.createImageData(256, 256);
    const d = img.data;
    let seed = 2027;
    for (let i = 0; i < d.length; i += 4) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const v = (seed >>> 24) & 0xff;
      d[i] = Math.min(255, v + 22);
      d[i + 1] = Math.min(255, v + 8);
      d[i + 2] = Math.max(0, v - 12);
      d[i + 3] = 20;
    }
    g.putImageData(img, 0, 0);
  })();

  const patternCache = new WeakMap();
  function getPatterns(ctx) {
    let entry = patternCache.get(ctx);
    if (!entry) {
      entry = {
        silk: ctx.createPattern(silkTile, 'repeat'),
        grain: ctx.createPattern(filmGrainTile, 'repeat')
      };
      patternCache.set(ctx, entry);
    }
    return entry;
  }

  const ambientMotes = Array.from({ length: 52 }, (_, i) => ({
    x: (i * 211) % W,
    y: (i * 179) % H,
    r: 1.5 + (i % 4) * 0.6,
    speedY: 9 + (i % 6) * 3.5,
    phase: i * 0.57,
    tone: i % 3
  }));

  // =========================================================================
  // EASING & GEOMETRY HELPERS
  // =========================================================================
  KY.clamp = function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  };

  KY.easeOutCubic = function easeOutCubic(x) {
    const t = KY.clamp(x, 0, 1);
    return 1 - Math.pow(1 - t, 3);
  };

  KY.easeInOutCubic = function easeInOutCubic(x) {
    const t = KY.clamp(x, 0, 1);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  };

  // Restrained Bouncy Period curve: ~7% overshoot, then clean motionless settle
  KY.easeOutBackRestrained = function easeOutBackRestrained(x, s) {
    const t = KY.clamp(x, 0, 1);
    const c1 = s !== undefined ? s : 1.35;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  };

  KY.getSafeY = function getSafeY(state) {
    const pct = KY.clamp(state ? state.safeClearancePct : 36, 20, 55);
    return Math.round(H * (1 - pct / 100));
  };

  KY.fillGround = function fillGround(ctx, cx, cy, r0, r1, stops) {
    const g = ctx.createRadialGradient(cx, cy, r0, cx, cy, r1);
    for (let i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  };

  KY.drawSilkTexture = function drawSilkTexture(ctx, alpha) {
    const pats = getPatterns(ctx);
    if (!pats.silk) return;
    ctx.save();
    ctx.globalAlpha = alpha === undefined ? 0.55 : alpha;
    ctx.fillStyle = pats.silk;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  };

  KY.drawFilmGrain = function drawFilmGrain(ctx, t, alpha) {
    const pats = getPatterns(ctx);
    if (!pats.grain) return;
    ctx.save();
    ctx.globalAlpha = alpha === undefined ? 0.34 : alpha;
    const ox = Math.floor((t * 29) % 256);
    const oy = Math.floor((t * 43) % 256);
    ctx.translate(-ox, -oy);
    ctx.fillStyle = pats.grain;
    ctx.fillRect(ox, oy, W + 256, H + 256);
    ctx.restore();
  };

  // =========================================================================
  // "BOUNCY PERIOD" ONE-TIME STAGGERED TEXT ENTRANCE
  // Staggers by word or short character group, bounces gently once, then holds still.
  // =========================================================================
  function buildFontStr(weight, size, family, style) {
    return `${style === 'italic' ? 'italic ' : ''}${weight} ${size}px ${family}`;
  }

  function fitFont(ctx, text, maxWidth, maxSize, minSize, weight, family, style) {
    let size = maxSize;
    while (size > minSize) {
      ctx.font = buildFontStr(weight, size, family, style);
      if (ctx.measureText(text).width <= maxWidth) return size;
      size -= 2;
    }
    return minSize;
  }

  function renderBouncyLine(ctx, line, x, y, size, weight, family, color, align, elapsed, delay, stagger, duration, calmMotion, unit, tracking, shadowColor, style) {
    ctx.save();
    ctx.font = buildFontStr(weight, size, family, style);
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.shadowColor = shadowColor || 'rgba(10, 5, 10, 0.65)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 4;

    const tokens = unit === 'char'
      ? Array.from(line)
      : line.split(/(\s+)/).filter((tok) => tok.length > 0);

    const widths = new Array(tokens.length);
    let totalW = 0;
    const extraTrack = tracking || 0;
    for (let i = 0; i < tokens.length; i++) {
      const w = ctx.measureText(tokens[i]).width;
      widths[i] = w;
      totalW += w + (i < tokens.length - 1 ? extraTrack : 0);
    }

    let cursorX = align === 'left' ? x : (align === 'right' ? x - totalW : x - totalW / 2);
    let animIdx = 0;

    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      const w = widths[i];
      const isSpace = /^\s+$/.test(tok);

      if (!isSpace) {
        const tokStart = delay + animIdx * stagger;
        const localT = KY.clamp((elapsed - tokStart) / duration, 0, 1);
        animIdx += 1;

        if (localT > 0.001) {
          const ease = calmMotion ? KY.easeOutCubic(localT) : KY.easeOutBackRestrained(localT, 1.38);
          const settleDone = localT >= 1;
          const dy = settleDone ? 0 : (1 - ease) * (calmMotion ? 12 : 28);
          const scale = settleDone ? 1 : (calmMotion ? 1 : 0.88 + 0.12 * ease);
          const alpha = settleDone ? 1 : KY.clamp(localT * 2.4, 0, 1);

          const cx = cursorX + w / 2;
          ctx.save();
          ctx.globalAlpha *= alpha;
          ctx.translate(cx, y + dy);
          if (scale !== 1) ctx.scale(scale, scale);
          ctx.textAlign = 'center';
          ctx.fillText(tok, 0, 0);
          ctx.restore();
        }
      }
      cursorX += w + extraTrack;
    }

    ctx.restore();
  }

  KY.drawBouncyText = function drawBouncyText(ctx, text, x, y, elapsed, opts) {
    const clean = (text || '').trim();
    if (!clean) return;
    const o = opts || {};
    const maxWidth = o.maxWidth || 1400;
    const maxSize = o.maxSize || 88;
    const minSize = o.minSize || 34;
    const weight = o.weight || 700;
    const family = o.family || FONT_EDITORIAL;
    const style = o.style || 'normal';
    const color = o.color || P.warmIvory;
    const align = o.align || 'center';
    const delay = o.delay || 0;
    const stagger = o.stagger !== undefined ? o.stagger : (o.unit === 'char' ? 0.032 : 0.075);
    const duration = o.duration || 0.48;
    const calmMotion = Boolean(o.calmMotion);
    const unit = o.unit || 'word';
    const tracking = o.tracking || 0;
    const allowTwoLines = o.allowTwoLines !== false;

    ctx.save();
    const chosenSize = fitFont(ctx, clean, maxWidth, maxSize, minSize, weight, family, style);
    ctx.font = buildFontStr(weight, chosenSize, family, style);
    const fullW = ctx.measureText(clean).width + Math.max(0, clean.length - 1) * tracking;

    if (fullW <= maxWidth || !allowTwoLines || clean.indexOf(' ') === -1) {
      let finalSize = chosenSize;
      if (fullW > maxWidth) {
        finalSize = Math.max(22, Math.floor(chosenSize * (maxWidth / fullW)));
      }
      ctx.restore();
      renderBouncyLine(
        ctx, clean, x, y, finalSize, weight, family, color, align,
        elapsed, delay, stagger, duration, calmMotion, unit, tracking, o.shadowColor, style
      );
      return;
    }

    const words = clean.split(/\s+/);
    let bestSplit = 1;
    let bestDiff = Infinity;
    for (let i = 1; i < words.length; i++) {
      const l1 = words.slice(0, i).join(' ');
      const l2 = words.slice(i).join(' ');
      const diff = Math.abs(l1.length - l2.length);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestSplit = i;
      }
    }
    const line1 = words.slice(0, bestSplit).join(' ');
    const line2 = words.slice(bestSplit).join(' ');
    const lineSize = Math.max(24, Math.min(minSize, Math.round(minSize * 0.92)));
    const lineGap = Math.round(lineSize * 1.2);
    ctx.restore();

    renderBouncyLine(
      ctx, line1, x, y - lineGap * 0.5, lineSize, weight, family, color, align,
      elapsed, delay, 0.065, duration, calmMotion, 'word', tracking, o.shadowColor, style
    );
    renderBouncyLine(
      ctx, line2, x, y + lineGap * 0.5, lineSize, weight, family, color, align,
      elapsed, delay + 0.18, 0.065, duration, calmMotion, 'word', tracking, o.shadowColor, style
    );
  };

  // Steady tracked/fitted helpers for non-animated captions
  KY.drawTrackedText = function drawTrackedText(ctx, text, cx, cy, tracking, font, color, align, shadowCol) {
    if (!text) return;
    ctx.save();
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    if (shadowCol) {
      ctx.shadowColor = shadowCol;
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 2;
    }
    const chars = Array.from(text);
    const widths = new Array(chars.length);
    let totalW = 0;
    for (let i = 0; i < chars.length; i++) {
      const w = ctx.measureText(chars[i]).width;
      widths[i] = w;
      totalW += w + (i < chars.length - 1 ? tracking : 0);
    }
    let cursor = align === 'left' ? cx : (align === 'right' ? cx - totalW : cx - totalW / 2);
    for (let i = 0; i < chars.length; i++) {
      ctx.fillText(chars[i], cursor, cy);
      cursor += widths[i] + tracking;
    }
    ctx.restore();
  };

  KY.drawFittedText = function drawFittedText(ctx, text, x, y, opts) {
    const clean = (text || '').trim();
    if (!clean) return;
    const o = opts || {};
    const maxWidth = o.maxWidth || 1320;
    const maxSize = o.maxSize || 88;
    const minSize = o.minSize || 34;
    const weight = o.weight || 700;
    const family = o.family || FONT_EDITORIAL;
    const style = o.style || 'normal';
    const color = o.color || P.warmIvory;
    const align = o.align || 'center';

    ctx.save();
    const size = fitFont(ctx, clean, maxWidth, maxSize, minSize, weight, family, style);
    ctx.font = buildFontStr(weight, size, family, style);
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.shadowColor = o.shadowColor || 'rgba(10, 5, 10, 0.68)';
    ctx.shadowBlur = o.shadowBlur !== undefined ? o.shadowBlur : 16;
    ctx.shadowOffsetY = 3;
    ctx.fillText(clean, x, y, maxWidth);
    ctx.restore();
  };

  // =========================================================================
  // LIVING TEXTILE & RUNWAY SCENOGRAPHY PRIMITIVES
  // =========================================================================

  /**
   * Layered Billowing Living Fabric Waves (Shaded silk canopies with parallax)
   */
  KY.drawLivingFabricWaves = function drawLivingFabricWaves(ctx, t, opts) {
    const o = opts || {};
    const bands = o.bands || [];
    const reveal = o.reveal !== undefined ? KY.easeOutCubic(o.reveal) : 1;
    const alpha = o.alpha !== undefined ? o.alpha : 1;
    if (reveal <= 0.01 || bands.length === 0) return;

    ctx.save();
    ctx.globalAlpha = alpha;
    if (reveal < 1) {
      ctx.beginPath();
      ctx.rect(0, 0, W * reveal, H);
      ctx.clip();
    }

    const steps = 20;
    for (let b = 0; b < bands.length; b++) {
      const band = bands[b];
      const phase = t * band.speed + b * 1.25;
      const topPts = [];
      const botPts = [];

      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = u * W;
        const wave =
          Math.sin(u * Math.PI * band.freq + phase) * band.amp +
          Math.cos(u * Math.PI * (band.freq * 1.6) - phase * 0.65) * (band.amp * 0.25);
        const thickness = band.thickness * (0.68 + 0.42 * Math.sin(u * Math.PI * 1.4 + phase * 0.5));
        topPts.push([x, band.y + wave - thickness * 0.5]);
        botPts.push([x, band.y + wave + thickness * 0.5]);
      }

      const grad = ctx.createLinearGradient(0, band.y - band.amp - band.thickness, 0, band.y + band.amp + band.thickness);
      grad.addColorStop(0, band.fillTop);
      grad.addColorStop(0.55, band.fillMid || band.fillTop);
      grad.addColorStop(1, band.fillBot);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(topPts[0][0], topPts[0][1]);
      for (let i = 1; i < topPts.length; i++) ctx.lineTo(topPts[i][0], topPts[i][1]);
      for (let i = botPts.length - 1; i >= 0; i--) ctx.lineTo(botPts[i][0], botPts[i][1]);
      ctx.closePath();
      ctx.fill();

      if (band.edge) {
        const eg = ctx.createLinearGradient(0, 0, W, 0);
        eg.addColorStop(0, 'rgba(0,0,0,0)');
        eg.addColorStop(0.12, band.edge);
        eg.addColorStop(0.88, band.edge);
        eg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.strokeStyle = eg;
        ctx.lineWidth = band.edgeWidth || 2;
        ctx.beginPath();
        ctx.moveTo(topPts[0][0], topPts[0][1]);
        for (let i = 1; i < topPts.length; i++) ctx.lineTo(topPts[i][0], topPts[i][1]);
        ctx.stroke();
      }
    }
    ctx.restore();
  };

  /**
   * Hand-Cut Pleated Fabric Columns on Outer Stage Wings
   */
  KY.drawEditorialPleats = function drawEditorialPleats(ctx, t, opts) {
    const o = opts || {};
    const side = o.side || 'both'; // 'left' | 'right' | 'both'
    const colors = o.colors || [P.pomegranate, P.sindoor, P.marigold];
    const width = o.width || 240;
    const count = o.count || 5;
    const alpha = o.alpha !== undefined ? o.alpha : 0.42;

    ctx.save();
    ctx.globalAlpha = alpha;

    const drawSide = (isRight) => {
      const stripW = width / count;
      for (let i = 0; i < count; i++) {
        const sway = Math.sin(t * 0.55 + i * 0.7) * 8;
        const x0 = isRight ? W - (i + 1) * stripW + sway * 0.4 : i * stripW + sway * 0.4;
        const g = ctx.createLinearGradient(x0, 0, x0 + stripW, 0);
        const col = colors[i % colors.length];
        g.addColorStop(0, 'rgba(0,0,0,0.35)');
        g.addColorStop(0.45, col);
        g.addColorStop(1, 'rgba(0,0,0,0.18)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(x0, 0);
        ctx.lineTo(x0 + stripW, 0);
        ctx.lineTo(x0 + stripW + sway, H);
        ctx.lineTo(x0 + sway, H);
        ctx.closePath();
        ctx.fill();
      }
    };

    if (side === 'left' || side === 'both') drawSide(false);
    if (side === 'right' || side === 'both') drawSide(true);
    ctx.restore();
  };

  /**
   * Woven Jacquard Diamond Brocade Tapestry
   */
  KY.drawBrocadeTapestry = function drawBrocadeTapestry(ctx, t, opts) {
    const o = opts || {};
    const yTop = o.yTop || 0;
    const height = o.height || H * 0.55;
    const cell = o.cell || 88;
    const strokeCol = o.strokeCol || P.antiqueZari;
    const dotCol = o.dotCol || P.sunlitSaffron;
    const alpha = o.alpha !== undefined ? o.alpha : 0.14;
    const drift = (t * 14) % cell;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, yTop, W, height);
    ctx.clip();

    ctx.globalAlpha = alpha;
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = 1.1;

    for (let x = -cell + drift; x < W + cell; x += cell) {
      for (let y = yTop; y < yTop + height + cell; y += cell) {
        ctx.beginPath();
        ctx.moveTo(x, y - cell * 0.42);
        ctx.lineTo(x + cell * 0.42, y);
        ctx.lineTo(x, y + cell * 0.42);
        ctx.lineTo(x - cell * 0.42, y);
        ctx.closePath();
        ctx.stroke();

        ctx.fillStyle = dotCol;
        ctx.beginPath();
        ctx.arc(x, y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  };

  /**
   * Rhythmic Marquee Stage Arcs (Smooth chase, zero strobing)
   */
  KY.drawMarqueeArcs = function drawMarqueeArcs(ctx, t, opts) {
    const o = opts || {};
    const cx = o.cx !== undefined ? o.cx : W / 2;
    const cy = o.cy !== undefined ? o.cy : -120;
    const radii = o.radii || [340, 440, 540];
    const c1 = o.c1 || P.sunlitSaffron;
    const c2 = o.c2 || P.rose;
    const alpha = o.alpha !== undefined ? o.alpha : 0.85;

    ctx.save();
    ctx.globalAlpha = alpha;
    for (let rIdx = 0; rIdx < radii.length; rIdx++) {
      const r = radii[rIdx];
      ctx.strokeStyle = rIdx % 2 === 0 ? 'rgba(255, 202, 92, 0.16)' : 'rgba(235, 82, 145, 0.16)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();

      const beads = 18 + rIdx * 4;
      for (let i = 0; i < beads; i++) {
        const a = 0.16 * Math.PI + (i / (beads - 1)) * 0.68 * Math.PI;
        const bx = cx + Math.cos(a) * r;
        const by = cy + Math.sin(a) * r;
        const wave = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2.6 - i * 0.55 + rIdx));
        ctx.fillStyle = (i + rIdx) % 2 === 0 ? c1 : c2;
        ctx.globalAlpha = alpha * (0.35 + 0.65 * wave);
        ctx.beginPath();
        ctx.arc(bx, by, 3.8 + wave * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  };

  /**
   * Radial Rangoli / Textile Mandala Geometry
   */
  KY.drawRadialMandala = function drawRadialMandala(ctx, cx, cy, radius, t, opts) {
    const o = opts || {};
    const petals = o.petals || 16;
    const primary = o.primary || P.antiqueZari;
    const secondary = o.secondary || P.vermilion;
    const accent = o.accent || P.turquoise;
    const alpha = o.alpha !== undefined ? o.alpha : 0.28;
    const rotSpeed = o.rotSpeed !== undefined ? o.rotSpeed : 0.032;
    const reveal = o.reveal !== undefined ? KY.easeOutCubic(o.reveal) : 1;
    if (reveal <= 0.01) return;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(0.76 + 0.24 * reveal, 0.76 + 0.24 * reveal);
    ctx.globalAlpha = alpha * reveal;

    ctx.strokeStyle = primary;
    ctx.lineWidth = 1.5;
    for (const s of [1.0, 0.9, 0.7, 0.42]) {
      ctx.beginPath();
      ctx.arc(0, 0, radius * s, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.save();
    ctx.rotate(t * rotSpeed);
    const step = (Math.PI * 2) / petals;
    for (let i = 0; i < petals; i++) {
      ctx.save();
      ctx.rotate(i * step);
      ctx.strokeStyle = i % 2 === 0 ? primary : secondary;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(radius * 0.42, 0);
      ctx.quadraticCurveTo(radius * 0.66, -radius * 0.11, radius * 0.9, 0);
      ctx.quadraticCurveTo(radius * 0.66, radius * 0.11, radius * 0.42, 0);
      ctx.stroke();

      ctx.fillStyle = i % 2 === 0 ? primary : accent;
      ctx.beginPath();
      ctx.arc(radius * 0.95, 0, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    ctx.save();
    ctx.rotate(-t * rotSpeed * 1.35);
    const inner = Math.max(8, Math.floor(petals / 2));
    const innerStep = (Math.PI * 2) / inner;
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.25;
    for (let i = 0; i < inner; i++) {
      ctx.save();
      ctx.rotate(i * innerStep);
      ctx.beginPath();
      ctx.moveTo(radius * 0.16, 0);
      ctx.lineTo(radius * 0.42, -radius * 0.08);
      ctx.lineTo(radius * 0.7, 0);
      ctx.lineTo(radius * 0.42, radius * 0.08);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    ctx.restore();
  };

  /**
   * Stepped Banaras Ghat Wings (Atmosphere only, open runway center)
   */
  KY.drawGhatHorizon = function drawGhatHorizon(ctx, t, opts) {
    const o = opts || {};
    const sil = o.silhouetteColor || 'rgba(26, 10, 16, 0.72)';
    const lantern = o.lanternColor || 'rgba(255, 202, 92, 0.36)';
    const water = o.waterColor || 'rgba(235, 198, 122, 0.16)';

    ctx.save();
    ctx.fillStyle = sil;
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, H - 210);
    ctx.lineTo(66, H - 210);
    ctx.lineTo(66, H - 265);
    ctx.lineTo(126, H - 265);
    ctx.lineTo(154, H - 300);
    ctx.lineTo(182, H - 265);
    ctx.lineTo(205, H - 265);
    ctx.lineTo(205, H - 150);
    ctx.lineTo(295, H - 150);
    ctx.lineTo(295, H - 92);
    ctx.lineTo(395, H - 92);
    ctx.lineTo(445, H);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(W, H);
    ctx.lineTo(W, H - 205);
    ctx.lineTo(W - 70, H - 205);
    ctx.lineTo(W - 70, H - 260);
    ctx.lineTo(W - 134, H - 260);
    ctx.lineTo(W - 162, H - 296);
    ctx.lineTo(W - 190, H - 260);
    ctx.lineTo(W - 214, H - 260);
    ctx.lineTo(W - 214, H - 146);
    ctx.lineTo(W - 305, H - 146);
    ctx.lineTo(W - 305, H - 90);
    ctx.lineTo(W - 410, H - 90);
    ctx.lineTo(W - 455, H);
    ctx.closePath();
    ctx.fill();

    const lanterns = [
      [154, H - 215], [248, H - 130], [W - 162, H - 210], [W - 260, H - 126]
    ];
    for (let i = 0; i < lanterns.length; i++) {
      const [lx, ly] = lanterns[i];
      const pulse = 0.75 + 0.25 * Math.sin(t * 1.5 + i * 1.3);
      const rg = ctx.createRadialGradient(lx, ly, 2, lx, ly, 26);
      rg.addColorStop(0, lantern);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(lx, ly, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.strokeStyle = water;
    ctx.lineWidth = 1.6;
    for (let r = 0; r < 4; r++) {
      const y = H - 14 - r * 13;
      const off = Math.sin(t * 0.65 + r * 1.3) * 30;
      ctx.beginPath();
      ctx.moveTo(W * 0.2 + off, y);
      ctx.lineTo(W * 0.43 + off, y);
      ctx.moveTo(W * 0.57 - off, y);
      ctx.lineTo(W * 0.8 - off, y);
      ctx.stroke();
    }
    ctx.restore();
  };

  KY.drawRunwayBeams = function drawRunwayBeams(ctx, t, beams) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < beams.length; i++) {
      const b = beams[i];
      const ang = b.base + Math.sin(t * b.freq + i * 1.1) * b.amp;
      ctx.save();
      ctx.translate(b.ox, b.oy);
      ctx.rotate(ang);
      const len = b.len || H * 1.25;
      const dir = b.oy > H * 0.5 ? -1 : 1;
      const grad = ctx.createLinearGradient(0, 0, 0, dir * len);
      grad.addColorStop(0, b.color);
      grad.addColorStop(0.72, b.color.replace(/[\d.]+\)$/, '0.025)'));
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-b.wTop, 0);
      ctx.lineTo(b.wTop, 0);
      ctx.lineTo(b.wBot, dir * len);
      ctx.lineTo(-b.wBot, dir * len);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  };

  KY.drawAmbientMotes = function drawAmbientMotes(ctx, t, speedScale, alpha, colors) {
    const cols = colors || [P.sunlitSaffron, P.antiqueZari, P.vermilion];
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < ambientMotes.length; i++) {
      const m = ambientMotes[i];
      const yProg = (m.y - t * m.speedY * speedScale) % H;
      const y = yProg < 0 ? yProg + H : yProg;
      const x = m.x + Math.sin(t * 0.75 * speedScale + m.phase) * 16;
      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 1.5 + m.phase));
      ctx.globalAlpha = (alpha || 0.45) * tw;
      ctx.fillStyle = cols[m.tone % cols.length];
      ctx.beginPath();
      ctx.arc(x, y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  KY.drawZariDivider = function drawZariDivider(ctx, cx, cy, halfW, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha === undefined ? 0.8 : alpha;
    const g = ctx.createLinearGradient(cx - halfW, cy, cx + halfW, cy);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.22, color);
    g.addColorStop(0.5, P.warmIvory);
    g.addColorStop(0.78, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.strokeStyle = g;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx - halfW, cy);
    ctx.lineTo(cx - 12, cy);
    ctx.moveTo(cx + 12, cy);
    ctx.lineTo(cx + halfW, cy);
    ctx.stroke();

    ctx.translate(cx, cy);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = color;
    ctx.fillRect(-4.5, -4.5, 9, 9);
    ctx.restore();
  };

  // =========================================================================
  // OFFICIAL LOGO RENDERER (Called EXCLUSIVELY in Opening Slide!)
  // =========================================================================
  KY.drawOfficialLogo = function drawOfficialLogo(ctx, state, slotId, cx, cy, maxW, maxH, opts) {
    const slot = state.logos[slotId];
    if (!slot) return;
    const o = opts || {};
    const alpha = o.alpha !== undefined ? o.alpha : 1;
    if (alpha <= 0.01) return;

    const scaleMult = slot.scale || 1;
    const dx = cx + (slot.offsetX || 0);
    const dy = cy + (slot.offsetY || 0);
    const boxW = maxW * scaleMult;
    const boxH = maxH * scaleMult;

    ctx.save();
    ctx.globalAlpha = alpha;

    const hasValidImg = !slot.removed && slot.img && slot.img.naturalWidth > 0 && slot.img.naturalHeight > 0;
    if (hasValidImg) {
      const iw = slot.img.naturalWidth;
      const ih = slot.img.naturalHeight;
      const fit = Math.min(boxW / iw, boxH / ih);
      const dw = iw * fit;
      const dh = ih * fit;

      // Soft radial aura behind transparent crest (no hard box or white rectangle)
      const auraR = Math.max(dw, dh) * 0.72;
      const aura = ctx.createRadialGradient(dx, dy, auraR * 0.15, dx, dy, auraR);
      aura.addColorStop(0, 'rgba(20, 8, 12, 0.35)');
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(dx, dy, auraR, 0, Math.PI * 2);
      ctx.fill();

      ctx.drawImage(slot.img, dx - dw / 2, dy - dh / 2, dw, dh);
    } else if (state.logoFallbackMode === 'placeholder') {
      ctx.strokeStyle = 'rgba(235, 198, 122, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.roundRect(dx - boxW * 0.42, dy - boxH * 0.38, boxW * 0.84, boxH * 0.76, 8);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = `600 14px ${FONT_SANS}`;
      ctx.fillStyle = 'rgba(255, 248, 236, 0.68)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(slot.label.toUpperCase(), dx, dy);
    } else {
      const def = KY.LOGO_DEFS.find((d) => d.id === slotId);
      KY.drawTrackedText(
        ctx,
        def ? def.fallbackWordmark : slotId.toUpperCase(),
        dx,
        dy,
        2.5,
        `700 18px ${FONT_GEOMETRIC}`,
        P.warmIvory,
        'center',
        'rgba(0,0,0,0.65)'
      );
    }

    ctx.restore();
  };

  KY.splitUserLines = function splitUserLines(raw, maxLines) {
    const clean = (raw || '').trim();
    if (!clean) return [];
    const lines = clean.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    return maxLines ? lines.slice(0, maxLines) : lines;
  };

  KY.drawMultiLineField = function drawMultiLineField(ctx, lines, x, startY, elapsed, opts) {
    if (!lines || lines.length === 0) return startY;
    const o = opts || {};
    const maxSize = o.maxSize || 32;
    const lineGap = o.lineGap || Math.round(maxSize * 1.22);
    const delay = o.delay || 0;
    const lineDelay = o.lineDelay !== undefined ? o.lineDelay : 0.08;
    const allowSingleWrap = lines.length === 1 && o.allowTwoLines !== false;

    for (let i = 0; i < lines.length; i++) {
      KY.drawBouncyText(ctx, lines[i], x, startY + i * lineGap, elapsed, {
        maxWidth: o.maxWidth || 900,
        maxSize: lines.length > 1 ? Math.max(o.minSize || 16, Math.round(maxSize * 0.9)) : maxSize,
        minSize: o.minSize || 16,
        weight: o.weight || 600,
        family: o.family || FONT_GEOMETRIC,
        style: o.style || 'normal',
        color: o.color || P.warmIvory,
        align: o.align || 'left',
        delay: delay + i * lineDelay,
        stagger: o.stagger !== undefined ? o.stagger : 0.055,
        duration: o.duration || 0.42,
        calmMotion: Boolean(o.calmMotion),
        allowTwoLines: allowSingleWrap
      });
    }
    return startY + (lines.length - 1) * lineGap + (o.bottomGap || Math.round(lineGap * 1.15));
  };

  KY.parseDescriptionLines = function parseDescriptionLines(raw, maxLines, maxChars) {
    const clean = (raw || '').trim();
    if (!clean) return [];
    const capLines = maxLines || 2;
    const capChars = maxChars || 56;
    const segments = clean.split(/\r?\n|\|/).map((s) => s.trim()).filter(Boolean);
    const out = [];

    for (let s = 0; s < segments.length && out.length < capLines; s++) {
      const seg = segments[s];
      if (seg.length <= capChars) {
        out.push(seg);
        continue;
      }
      const words = seg.split(/\s+/);
      let cur = '';
      for (let w = 0; w < words.length; w++) {
        const candidate = cur ? `${cur} ${words[w]}` : words[w];
        if (candidate.length <= capChars || !cur) {
          cur = candidate;
        } else {
          out.push(cur);
          if (out.length >= capLines) { cur = ''; break; }
          cur = words[w];
        }
      }
      if (cur && out.length < capLines) out.push(cur);
    }
    return out;
  };

  /**
   * "Line & Underline" Editorial Bio Renderer for Guest Profiles
   */
  KY.drawUnderlinedBioLines = function drawUnderlinedBioLines(ctx, lines, x, startY, opts) {
    if (!lines || lines.length === 0) return;
    const o = opts || {};
    const maxWidth = o.maxWidth || 720;
    const fontSize = o.fontSize || 23;
    const lineGap = o.lineGap || Math.round(fontSize * 1.72);
    const align = o.align || 'left';
    const textColor = o.color || P.sandIvory;
    const accentColor = o.accent || P.zariMuted;
    const elapsed = o.elapsed !== undefined ? o.elapsed : 10;
    const delay = o.delay !== undefined ? o.delay : 0.28;
    const calmMotion = Boolean(o.calmMotion);

    for (let i = 0; i < lines.length; i++) {
      const txt = lines[i];
      const ly = startY + i * lineGap;
      const dly = delay + i * 0.1;

      KY.drawBouncyText(ctx, txt, x, ly, elapsed, {
        maxWidth,
        maxSize: fontSize,
        minSize: Math.max(15, fontSize - 6),
        weight: 600,
        family: FONT_POETIC,
        style: o.style || 'normal',
        color: textColor,
        align,
        delay: dly,
        stagger: 0.04,
        duration: 0.4,
        calmMotion,
        allowTwoLines: false
      });

      // Subtle architectural underline beneath each populated bio line
      const ruleProg = calmMotion ? 1 : KY.easeOutCubic(KY.clamp((elapsed - dly - 0.06) / 0.42, 0, 1));
      if (ruleProg > 0.02) {
        ctx.save();
        ctx.font = buildFontStr(600, fontSize, FONT_POETIC, o.style || 'normal');
        const measured = Math.min(maxWidth, Math.max(110, ctx.measureText(txt).width + 24));
        const ruleW = measured * ruleProg;
        const uy = ly + Math.round(fontSize * 0.72);

        let rx0, rx1;
        if (align === 'left') {
          rx0 = x;
          rx1 = x + ruleW;
        } else if (align === 'right') {
          rx0 = x - ruleW;
          rx1 = x;
        } else {
          rx0 = x - ruleW / 2;
          rx1 = x + ruleW / 2;
        }

        const rg = ctx.createLinearGradient(rx0, uy, rx1, uy);
        if (align === 'left') {
          rg.addColorStop(0, accentColor);
          rg.addColorStop(0.7, accentColor);
          rg.addColorStop(1, 'rgba(0,0,0,0)');
        } else if (align === 'right') {
          rg.addColorStop(0, 'rgba(0,0,0,0)');
          rg.addColorStop(0.3, accentColor);
          rg.addColorStop(1, accentColor);
        } else {
          rg.addColorStop(0, 'rgba(0,0,0,0)');
          rg.addColorStop(0.22, accentColor);
          rg.addColorStop(0.5, P.warmIvory);
          rg.addColorStop(0.78, accentColor);
          rg.addColorStop(1, 'rgba(0,0,0,0)');
        }

        ctx.globalAlpha = 0.72 * ruleProg;
        ctx.strokeStyle = rg;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(rx0, uy);
        ctx.lineTo(rx1, uy);
        ctx.stroke();

        // Crisp subtle accent terminal dot
        ctx.fillStyle = accentColor;
        ctx.beginPath();
        ctx.arc(align === 'left' ? rx0 : (align === 'right' ? rx1 : x), uy, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  };

  KY.drawOptionalMetaLine = function drawOptionalMetaLine(ctx, state, cx, cy, opts) {
    const parts = [];
    if (state.eventDate && state.eventDate.trim()) parts.push(state.eventDate.trim());
    if (state.eventVenue && state.eventVenue.trim()) parts.push(state.eventVenue.trim());
    if (parts.length === 0) return;
    const o = opts || {};
    KY.drawTrackedText(
      ctx,
      parts.join('   ·   ').toUpperCase(),
      cx,
      cy,
      o.tracking || 3.0,
      o.font || `600 18px ${FONT_GEOMETRIC}`,
      o.color || P.sandIvory,
      o.align || 'center',
      'rgba(0,0,0,0.72)'
    );
  };

  // =========================================================================
  // BESPOKE AWARD CELEBRATION ENGINE (6 Multi-Layered Flank Treatments)
  // =========================================================================
  const MAX_CELEB = 260;
  const celebPool = Array.from({ length: MAX_CELEB }, () => ({
    active: false, x: 0, y: 0, vx: 0, vy: 0, w: 10, h: 6, rot: 0, vrot: 0, flip: 0, vflip: 0, life: 0, maxLife: 3, kind: 0, shape: 0, color: P.marigold, phase: 0
  }));

  let spawnAccum = 0;
  let spawnCounter = 0;

  const AWARD_CELEB_PALETTES = [
    [P.copperMuted, P.sunlitSaffron, P.warmIvory, P.ochreMuted],
    [P.raniPink, P.antiqueZari, P.warmIvory, P.roseLow],
    [P.sunlitSaffron, P.zariMuted, P.dustyRoseMuted, P.warmIvory],
    [P.antiqueZari, P.turquoise, P.warmIvory, P.copperMuted],
    [P.vermilionMuted, P.tealSubdued, P.antiqueZari, P.copperMuted],
    [P.sunlitSaffron, P.vermilionMuted, P.warmIvory, P.copperMuted]
  ];

  function spawnParticle(awardIndex, calmMotion) {
    let slot = null;
    for (let i = 0; i < MAX_CELEB; i++) {
      if (!celebPool[i].active) { slot = celebPool[i]; break; }
    }
    if (!slot) return;

    spawnCounter = (spawnCounter + 1) & 0x7fffffff;
    const pal = AWARD_CELEB_PALETTES[awardIndex] || AWARD_CELEB_PALETTES[0];
    const side = spawnCounter % 2 === 0 ? -1 : 1;
    const frac = ((spawnCounter * 37) % 100) / 100;
    const sp = calmMotion ? 0.52 : 0.95;

    slot.active = true;
    slot.life = 0;
    slot.maxLife = 2.6 + frac * 1.4;
    slot.kind = awardIndex;
    slot.shape = spawnCounter % 3;
    slot.color = pal[spawnCounter % pal.length];
    slot.phase = spawnCounter * 0.47;
    slot.rot = frac * Math.PI * 2;
    slot.vrot = (side * (1.4 + frac * 2.2)) * sp;
    slot.flip = frac * Math.PI;
    slot.vflip = (3.5 + frac * 4.5) * sp;

    if (awardIndex === 5) {
      // Most Confident — soaring golden flank fountains & rising sparks
      slot.x = side < 0 ? 70 + frac * 290 : W - 70 - frac * 290;
      slot.y = H * 0.85 + frac * 65;
      slot.vx = -side * (14 + frac * 26) * sp;
      slot.vy = -(165 + frac * 145) * sp;
      slot.w = slot.shape === 2 ? 22 : 12;
      slot.h = slot.shape === 2 ? 4 : 8;
    } else if (awardIndex === 3) {
      // Walk of Fame — runway flank streamer streaks & foil rectangles
      slot.x = side < 0 ? 35 + frac * 240 : W - 35 - frac * 240;
      slot.y = 25 + frac * 170;
      slot.vx = -side * (105 + frac * 120) * sp;
      slot.vy = (85 + frac * 90) * sp;
      slot.w = slot.shape === 0 ? 24 : 13;
      slot.h = slot.shape === 0 ? 4.5 : 7;
    } else if (awardIndex === 2) {
      // Best Smile — joyful cascading flank arcs & diamond glints
      slot.x = side < 0 ? 80 + frac * 280 : W - 80 - frac * 280;
      slot.y = -18 + (spawnCounter % 4) * 14;
      slot.vx = (-side * (24 + frac * 55) + Math.sin(spawnCounter) * 20) * sp;
      slot.vy = (110 + frac * 115) * sp;
      slot.w = slot.shape === 1 ? 20 : 12;
      slot.h = slot.shape === 1 ? 5 : 9;
    } else {
      // Mr/Miss Oriental, Best Attire — tailored metallic confetti, curving silk ribbons & petals
      slot.x = side < 0 ? 85 + frac * 280 : W - 85 - frac * 280;
      slot.y = -18 + (spawnCounter % 4) * 16;
      slot.vx = (-side * (18 + frac * 48) + Math.sin(spawnCounter) * 22) * sp;
      slot.vy = (102 + frac * 112) * sp;
      slot.w = slot.shape === 2 ? 22 : 11 + (spawnCounter % 4) * 1.8;
      slot.h = slot.shape === 2 ? 4.5 : 7 + (spawnCounter % 3) * 1.6;
    }
  }

  KY.CelebrationEngine = {
    reset: function reset() {
      for (let i = 0; i < MAX_CELEB; i++) celebPool[i].active = false;
      spawnAccum = 0;
    },
    updateAndDraw: function updateAndDraw(ctx, dt, awardIndex, isSpawning, calmMotion) {
      const cDt = Math.min(0.05, Math.max(0.001, dt));
      if (isSpawning) {
        spawnAccum += cDt * (calmMotion ? 13 : 36);
        while (spawnAccum >= 1) {
          spawnParticle(awardIndex, calmMotion);
          spawnAccum -= 1;
        }
      } else {
        spawnAccum = 0;
      }

      ctx.save();
      for (let i = 0; i < MAX_CELEB; i++) {
        const p = celebPool[i];
        if (!p.active) continue;
        p.life += cDt;
        if (p.life >= p.maxLife) { p.active = false; continue; }

        const grav = p.kind === 5 ? -18 : 66;
        p.vy += grav * cDt;
        p.vx *= 1 - 0.34 * cDt;
        p.x += p.vx * cDt + Math.sin(p.life * 3.4 + p.phase) * 24 * cDt;
        p.y += p.vy * cDt;
        p.rot += p.vrot * cDt;
        p.flip += p.vflip * cDt;

        const lr = p.life / p.maxLife;
        const alpha = lr < 0.1 ? lr / 0.1 : (lr > 0.72 ? (1 - lr) / 0.28 : 1);
        const tiltY = p.shape === 2 ? 1 : (0.35 + 0.65 * Math.abs(Math.cos(p.flip)));

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, tiltY);
        ctx.globalAlpha = KY.clamp(alpha * 0.72, 0, 1);
        ctx.fillStyle = p.color;

        if (p.kind === 1 && p.shape !== 2) {
          ctx.beginPath();
          ctx.moveTo(0, -p.h);
          ctx.quadraticCurveTo(p.w * 0.75, -p.h * 0.35, 0, p.h);
          ctx.quadraticCurveTo(-p.w * 0.75, -p.h * 0.35, 0, -p.h);
          ctx.fill();
        } else if (p.kind === 2 && p.shape === 0) {
          ctx.beginPath();
          ctx.moveTo(0, -p.h);
          ctx.lineTo(p.w * 0.6, 0);
          ctx.lineTo(0, p.h);
          ctx.lineTo(-p.w * 0.6, 0);
          ctx.closePath();
          ctx.fill();
        } else if (p.kind === 5 && p.shape !== 2) {
          ctx.beginPath();
          ctx.moveTo(0, -p.h * 1.15);
          ctx.lineTo(p.w * 0.58, p.h * 0.45);
          ctx.lineTo(0, 0);
          ctx.lineTo(-p.w * 0.58, p.h * 0.45);
          ctx.closePath();
          ctx.fill();
        } else if (p.shape === 2) {
          // Curving silk streamer
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.h;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(-p.w * 0.55, 0);
          ctx.quadraticCurveTo(0, -p.h * 1.6, p.w * 0.55, 0);
          ctx.stroke();
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();
      }
      ctx.restore();
    }
  };

  // =========================================================================
  // BESPOKE AWARD CATEGORY VECTOR EMBLEM SYSTEM (LED-Legible + Filigree Ring)
  // =========================================================================
  KY.drawAwardIcon = function drawAwardIcon(ctx, awardIndex, cx, cy, size, primary, secondary, revealProgress, rotTime) {
    const rev = revealProgress !== undefined ? KY.clamp(revealProgress, 0, 1) : 1;
    if (rev <= 0.01) return;
    const ease = rev >= 1 ? 1 : KY.easeOutBackRestrained(rev, 1.32);
    const s = size * 0.5;
    const rt = rotTime || 0;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(0.84 + 0.16 * ease, 0.84 + 0.16 * ease);
    ctx.globalAlpha *= KY.clamp(rev * 1.8, 0, 1);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Double concentric architectural crest rings (subtle continuous rotation on outer arc)
    ctx.strokeStyle = secondary;
    ctx.lineWidth = 1.6;
    ctx.globalAlpha *= 0.52;
    ctx.beginPath();
    ctx.arc(0, 0, s * 1.18, 0, Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.rotate(rt * 0.25);
    ctx.strokeStyle = primary;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, s * 1.34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    ctx.restore();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(0.84 + 0.16 * ease, 0.84 + 0.16 * ease);
    ctx.globalAlpha *= KY.clamp(rev * 1.8, 0, 1);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = primary;
    ctx.fillStyle = primary;

    if (awardIndex === 0) {
      // Mr. Oriental — Sculpted architectural 5-point royal crown + chamfered base
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-s * 0.68, s * 0.28);
      ctx.lineTo(-s * 0.78, -s * 0.26);
      ctx.lineTo(-s * 0.36, -s * 0.02);
      ctx.lineTo(0, -s * 0.52);
      ctx.lineTo(s * 0.36, -s * 0.02);
      ctx.lineTo(s * 0.78, -s * 0.26);
      ctx.lineTo(s * 0.68, s * 0.28);
      ctx.closePath();
      ctx.stroke();

      ctx.save();
      ctx.globalAlpha *= 0.2;
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = secondary;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-s * 0.64, s * 0.44);
      ctx.lineTo(s * 0.64, s * 0.44);
      ctx.stroke();

      ctx.fillStyle = secondary;
      for (const [px, py, r] of [[0, -s * 0.62, 3.8], [-s * 0.78, -s * 0.34, 3], [s * 0.78, -s * 0.34, 3]]) {
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (awardIndex === 1) {
      // Miss Oriental — Graceful lotus-tiara crown crest with arched filigree & diamond tips
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-s * 0.72, s * 0.26);
      ctx.quadraticCurveTo(-s * 0.56, -s * 0.26, -s * 0.32, s * 0.02);
      ctx.quadraticCurveTo(-s * 0.14, -s * 0.46, 0, -s * 0.56);
      ctx.quadraticCurveTo(s * 0.14, -s * 0.46, s * 0.32, s * 0.02);
      ctx.quadraticCurveTo(s * 0.56, -s * 0.26, s * 0.72, s * 0.26);
      ctx.quadraticCurveTo(0, s * 0.42, -s * 0.72, s * 0.26);
      ctx.closePath();
      ctx.stroke();

      ctx.save();
      ctx.globalAlpha *= 0.18;
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = secondary;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, s * 0.54, s * 0.64, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();

      ctx.fillStyle = secondary;
      for (const [dx, dy, dr] of [[0, -s * 0.68, 4.8], [-s * 0.52, -s * 0.26, 3.6], [s * 0.52, -s * 0.26, 3.6]]) {
        ctx.save();
        ctx.translate(dx, dy);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-dr, -dr, dr * 2, dr * 2);
        ctx.restore();
      }
    } else if (awardIndex === 2) {
      // Best Smile — Warm modern radiant smile arc framed by sunlit rays
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, -s * 0.06, s * 0.56, Math.PI * 0.18, Math.PI * 0.82);
      ctx.stroke();

      ctx.strokeStyle = secondary;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(0, -s * 0.04, s * 0.38, Math.PI * 0.24, Math.PI * 0.76);
      ctx.stroke();

      // Joyful sunlit rays above the smile
      const rayAngles = [-Math.PI * 0.78, -Math.PI * 0.64, -Math.PI * 0.5, -Math.PI * 0.36, -Math.PI * 0.22];
      for (let i = 0; i < rayAngles.length; i++) {
        const a = rayAngles[i];
        const rIn = s * 0.34;
        const rOut = i === 2 ? s * 0.72 : (i === 1 || i === 3 ? s * 0.62 : s * 0.52);
        ctx.strokeStyle = i % 2 === 0 ? primary : secondary;
        ctx.lineWidth = i === 2 ? 2.6 : 2.1;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * rIn, Math.sin(a) * rIn - s * 0.06);
        ctx.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut - s * 0.06);
        ctx.stroke();
      }
    } else if (awardIndex === 3) {
      // Walk of Fame — Perspective runway trapezoid + forward-stride kinetic chevrons
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-s * 0.24, -s * 0.56);
      ctx.lineTo(-s * 0.68, s * 0.52);
      ctx.moveTo(s * 0.24, -s * 0.56);
      ctx.lineTo(s * 0.68, s * 0.52);
      ctx.stroke();

      ctx.strokeStyle = secondary;
      ctx.lineWidth = 2.6;
      for (const yOff of [s * 0.3, s * 0.02, -s * 0.24]) {
        const half = yOff > 0.1 * s ? s * 0.28 : (yOff < -0.1 * s ? s * 0.14 : s * 0.21);
        ctx.beginPath();
        ctx.moveTo(-half, yOff + s * 0.12);
        ctx.lineTo(0, yOff - s * 0.08);
        ctx.lineTo(half, yOff + s * 0.12);
        ctx.stroke();
      }
    } else if (awardIndex === 4) {
      // Best Attire — Stylized draped couture collar/lapel silhouette + diamond stitch weave
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-s * 0.58, -s * 0.36);
      ctx.lineTo(-s * 0.22, -s * 0.54);
      ctx.lineTo(0, s * 0.36);
      ctx.lineTo(s * 0.22, -s * 0.54);
      ctx.lineTo(s * 0.58, -s * 0.36);
      ctx.lineTo(s * 0.34, s * 0.46);
      ctx.lineTo(0, s * 0.62);
      ctx.lineTo(-s * 0.34, s * 0.46);
      ctx.closePath();
      ctx.stroke();

      ctx.strokeStyle = secondary;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.34);
      ctx.lineTo(s * 0.18, -s * 0.1);
      ctx.lineTo(0, s * 0.14);
      ctx.lineTo(-s * 0.18, -s * 0.1);
      ctx.closePath();
      ctx.stroke();
    } else {
      // Most Confident — Poised 4-point brilliance star rising from upward pedestal chevron
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.66);
      ctx.quadraticCurveTo(s * 0.08, -s * 0.16, s * 0.5, -s * 0.12);
      ctx.quadraticCurveTo(s * 0.08, -s * 0.06, 0, s * 0.4);
      ctx.quadraticCurveTo(-s * 0.08, -s * 0.06, -s * 0.5, -s * 0.12);
      ctx.quadraticCurveTo(-s * 0.08, -s * 0.16, 0, -s * 0.66);
      ctx.closePath();
      ctx.stroke();

      ctx.save();
      ctx.globalAlpha *= 0.22;
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = secondary;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-s * 0.56, s * 0.56);
      ctx.lineTo(0, s * 0.24);
      ctx.lineTo(s * 0.56, s * 0.56);
      ctx.stroke();
    }

    ctx.restore();
  };

  KY.drawTransitionWipe = function drawTransitionWipe(ctx, bufA, bufB, progress, calmMotion) {
    const p = KY.easeInOutCubic(progress);
    ctx.save();
    ctx.drawImage(bufA, 0, 0);
    if (calmMotion) {
      ctx.globalAlpha = p;
      ctx.drawImage(bufB, 0, 0);
      ctx.restore();
      return;
    }

    const edgeX = p * (W + 280) - 140;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(edgeX + 90, 0);
    ctx.bezierCurveTo(edgeX - 40, H * 0.33, edgeX + 120, H * 0.67, edgeX - 70, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(bufB, 0, 0);
    ctx.restore();

    const seamAlpha = Math.sin(progress * Math.PI) * 0.65;
    if (seamAlpha > 0.01) {
      ctx.strokeStyle = `rgba(255, 202, 92, ${seamAlpha.toFixed(3)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(edgeX + 90, 0);
      ctx.bezierCurveTo(edgeX - 40, H * 0.33, edgeX + 120, H * 0.67, edgeX - 70, H);
      ctx.stroke();
    }
    ctx.restore();
  };
})(window);
