/**
 * ORIENTAL x IIT (BHU) KASHIYATRA '27
 * Operator Studio Controller, Separate LED Output Sync Bridge (BroadcastChannel + postMessage),
 * Durable Guest Data-URL Portraits, Independent Timers, Manual Awards & Arrow Navigation
 */
(function (global) {
  'use strict';

  const KY = (global.KYStudio = global.KYStudio || {});
  const W = KY.W;
  const H = KY.H;
  const state = KY.state;

  const CHANNEL_NAME = 'ky27_led_sync_v3';
  let channel = null;
  let outputWin = null;
  let lastPongTime = 0;
  let heartbeatTimer = null;

  let canvas, ctx, bufferA, ctxA, bufferB, ctxB;
  let rafId = null;
  let lastFrameNow = 0;

  let openingReplayNonce = 0;
  let teaserReplayNonce = 0;
  let lastTeaserCountdownSec = -1;
  let finaleReplayNonce = 0;
  let lastHardCut = false;

  let mediaRecorder = null;
  let recordStream = null;
  let recordedChunks = [];
  let recTickInterval = null;
  let recAutoStopTimer = null;
  let recElapsedInterval = null;

  const ALLOWED_WEBM_MIMES = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  const ALLOWED_IMG_MIMES = new Set(['image/png', 'image/webp', 'image/svg+xml', 'image/gif', 'image/jpeg']);
  const ALLOWED_IMG_EXT = /\.(png|webp|svg|gif|jpe?g)$/i;

  function showToast(msg, isError) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast' + (isError ? ' is-error' : '');
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 2800);
  }

  function formatMMSS(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function currentSceneObj() {
    return KY.SCENES[state.currentScene] || KY.SCENES[0];
  }

  // =========================================================================
  // SEPARATE LED OUTPUT BRIDGE & HEARTBEAT
  // =========================================================================
  function buildSyncPayload() {
    const now = performance.now();
    const logosPayload = {};
    for (const def of KY.LOGO_DEFS) {
      const s = state.logos[def.id];
      logosPayload[def.id] = {
        removed: s.removed,
        isDefault: s.isDefault,
        dataUrl: s.isDefault ? null : s.dataUrl,
        scale: s.scale,
        offsetX: s.offsetX,
        offsetY: s.offsetY
      };
    }

    const guestsPayload = state.guests.map((g) => ({
      name: g.name,
      role: g.role,
      affiliation: g.affiliation,
      description: g.description,
      visible: g.visible,
      showOnCombined: g.showOnCombined !== false,
      updatedAt: g.updatedAt,
      portraitVersion: g.portraitVersion,
      portraitDataUrl: g.portrait ? g.portrait.dataUrl : '',
      portraitFilename: g.portrait ? g.portrait.filename : ''
    }));

    // STRICT PRIVACY: NEVER serialize draftName! Send revealedName ONLY when isRevealed === true.
    const awardsPayload = state.awards.map((a) => ({
      isRevealed: a.isRevealed,
      revealedName: a.isRevealed ? a.revealedName : '',
      celebrateActive: a.celebrateActive,
      showIcon: a.showIcon !== false
    }));

    return {
      currentScene: state.currentScene,
      sceneChangeNonce: state.sceneChangeNonce,
      sceneAgeMs: Math.max(0, now - state.sceneEnteredAt),
      openingReplayNonce,
      teaserReplayNonce,
      teaserHeadline: state.teaserHeadline,
      finaleReplayNonce,
      openingSkipToHold: state.openingSkipToHold,
      hardCut: lastHardCut,
      emergencyCutMode: state.emergencyCutMode,
      brightness: state.brightness,
      safeClearancePct: state.safeClearancePct,
      calmMotion: state.calmMotion,
      mappingMode: state.mappingMode,
      eventDate: state.eventDate,
      eventVenue: state.eventVenue,
      formationSupportCopy: state.formationSupportCopy,
      logoFallbackMode: state.logoFallbackMode,
      logos: logosPayload,
      guests: guestsPayload,
      qaTimer: {
        preset: state.qaTimer.preset,
        remaining: state.qaTimer.running
          ? Math.max(0, (state.qaTimer.endTime - now) / 1000)
          : state.qaTimer.remaining,
        running: state.qaTimer.running,
        expired: state.qaTimer.expired,
        showTimer: state.qaTimer.showTimer !== false
      },
      awards: awardsPayload,
      sentEpochMs: Date.now()
    };
  }

  function postToOutput(msg) {
    if (channel) {
      try { channel.postMessage(msg); } catch (_) {}
    }
    if (outputWin && !outputWin.closed) {
      try { outputWin.postMessage(msg, '*'); } catch (_) {}
    }
  }

  function syncToOutput() {
    postToOutput({ type: 'SYNC_STATE', payload: buildSyncPayload() });
  }

  function updateOutputStatusUI() {
    const pill = document.getElementById('output-status-pill');
    const btn = document.getElementById('open-output-btn');
    const recNote = document.getElementById('rec-target-note');

    if (pill) {
      if (state.outputStatus === 'connected') {
        pill.textContent = 'LED Output: Connected';
        pill.className = 'status-pill is-fit';
      } else if (state.outputStatus === 'needs-reconnect') {
        pill.textContent = 'LED Output: Needs Reconnect';
        pill.className = 'status-pill is-warn';
      } else {
        pill.textContent = 'LED Output: Disconnected';
        pill.className = 'status-pill';
      }
    }
    if (btn) {
      if (state.outputStatus === 'connected') {
        btn.textContent = 'Focus LED Output';
        btn.className = 'btn is-teal';
      } else if (state.outputStatus === 'needs-reconnect') {
        btn.textContent = 'Reconnect LED Output';
        btn.className = 'btn is-danger';
      } else {
        btn.textContent = 'OPEN LED OUTPUT';
        btn.className = 'btn is-primary';
      }
    }
    if (recNote) {
      recNote.textContent = state.outputStatus === 'connected'
        ? 'Target: Separate clean LED Output window (1920×1080).'
        : 'Target: Operator clean 1920×1080 canvas (dock & safe guides excluded).';
    }
  }

  async function openLEDOutputWindow() {
    if (outputWin && !outputWin.closed && state.outputStatus === 'connected') {
      try { outputWin.focus(); } catch (_) {}
      syncToOutput();
      return;
    }

    let features = 'width=1280,height=720,menubar=no,toolbar=no,location=no,status=no';
    // Optional Window Management API placement on extended display if user permits
    if (typeof global.getScreenDetails === 'function') {
      try {
        const details = await global.getScreenDetails();
        const ext = details.screens.find((s) => s !== details.currentScreen);
        if (ext) {
          features = `left=${ext.availLeft},top=${ext.availTop},width=${ext.availWidth},height=${ext.availHeight},menubar=no,toolbar=no,location=no,status=no`;
        }
      } catch (_) {
        // Fallback smoothly to manual window placement
      }
    }

    const win = global.open('output.html', 'ky27_led_output', features);
    if (!win) {
      state.outputStatus = 'needs-reconnect';
      updateOutputStatusUI();
      showToast('Popup blocked. Allow popups or open output.html manually to connect.', true);
      return;
    }
    outputWin = win;
    lastPongTime = performance.now();
    // Send immediate sync once loaded as well as responding to OUTPUT_HELLO
    setTimeout(syncToOutput, 250);
    setTimeout(syncToOutput, 750);
  }

  function handleOutputMessage(msg) {
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'OUTPUT_HELLO' || msg.type === 'OUTPUT_PONG') {
      const wasDisconnected = state.outputStatus !== 'connected';
      state.outputStatus = 'connected';
      lastPongTime = performance.now();
      updateOutputStatusUI();
      if (msg.type === 'OUTPUT_HELLO' || wasDisconnected) {
        syncToOutput();
      }
    } else if (msg.type === 'OUTPUT_CLOSING') {
      if (state.outputStatus === 'connected') {
        state.outputStatus = 'needs-reconnect';
        updateOutputStatusUI();
        showToast('LED Output window closed — click Reconnect LED Output.', true);
      }
    } else if (msg.type === 'REC_STARTED') {
      setRecordingBadgeUI(true, msg.mode || 'manual');
    } else if (msg.type === 'REC_DONE') {
      stopLocalRecTimers();
      state.isRecording = false;
      updateRecButtonsUI();
      showToast(`Saved ${msg.filename || 'LED WebM recording'}`);
    } else if (msg.type === 'REC_ERROR') {
      stopLocalRecTimers();
      state.isRecording = false;
      updateRecButtonsUI();
      showToast(msg.message || 'Output recording failed.', true);
    }
  }

  function startHeartbeat() {
    if (heartbeatTimer) clearInterval(heartbeatTimer);
    heartbeatTimer = setInterval(() => {
      if (outputWin && outputWin.closed) {
        outputWin = null;
        if (state.outputStatus === 'connected') {
          state.outputStatus = 'needs-reconnect';
          updateOutputStatusUI();
          showToast('LED Output disconnected — click Reconnect LED Output.', true);
        }
        return;
      }
      if (state.outputStatus === 'connected') {
        if (performance.now() - lastPongTime > 4500) {
          state.outputStatus = 'needs-reconnect';
          updateOutputStatusUI();
          showToast('LED Output connection lost — click Reconnect LED Output.', true);
          return;
        }
      }
      postToOutput({ type: 'OUTPUT_PING' });
    }, 1500);
  }

  // =========================================================================
  // BUNDLED & CUSTOM LOGO ASSETS
  // =========================================================================
  function loadBundledLogo(slotId) {
    const slot = state.logos[slotId];
    if (!slot || (!slot.defaultSrc && !(KY.BUNDLED_LOGO_DATA && KY.BUNDLED_LOGO_DATA[slotId]))) return;
    const inlineData = KY.BUNDLED_LOGO_DATA && KY.BUNDLED_LOGO_DATA[slotId];
    const img = new Image();
    img.onload = () => {
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        slot.img = img;
        slot.dataUrl = null;
        slot.isDefault = true;
        slot.removed = false;
        slot.width = img.naturalWidth;
        slot.height = img.naturalHeight;
        const def = KY.LOGO_DEFS.find((d) => d.id === slotId);
        slot.filename = def ? def.defaultFilename : slot.defaultSrc;
        renderLogoCards();
        syncToOutput();
      }
    };
    img.onerror = () => {
      if (inlineData && img.src !== slot.defaultSrc && slot.defaultSrc) {
        img.src = slot.defaultSrc;
        return;
      }
      slot.img = null;
      renderLogoCards();
    };
    img.src = inlineData || slot.defaultSrc;
  }

  function validateImageFile(file) {
    if (!file) return 'No file selected.';
    const mimeOk = file.type ? ALLOWED_IMG_MIMES.has(file.type) : false;
    const extOk = ALLOWED_IMG_EXT.test(file.name || '');
    if (!mimeOk && !extOk) {
      return `Unsupported file "${file.name}". Upload PNG, WebP, SVG, GIF, or JPG.`;
    }
    if (file.size > 15 * 1024 * 1024) {
      return `File "${file.name}" exceeds 15 MB limit.`;
    }
    return '';
  }

  function readFileAsDataUrl(file, onSuccess, onError) {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const rawUrl = String(ev.target.result || '');
      const img = new Image();
      img.onload = () => {
        const iw = img.naturalWidth;
        const ih = img.naturalHeight;
        if (!iw || !ih) {
          onError(`Image "${file.name}" has zero dimensions.`);
          return;
        }
        // Non-destructively bound huge photos to <=1200px PNG preserving alpha & aspect ratio for fast cross-window sync
        const maxDim = 1200;
        if (iw > maxDim || ih > maxDim) {
          const scale = Math.min(maxDim / iw, maxDim / ih);
          const tw = Math.round(iw * scale);
          const th = Math.round(ih * scale);
          const off = document.createElement('canvas');
          off.width = tw;
          off.height = th;
          off.getContext('2d').drawImage(img, 0, 0, tw, th);
          const scaledUrl = off.toDataURL('image/png');
          const scaledImg = new Image();
          scaledImg.onload = () => onSuccess(scaledImg, scaledUrl);
          scaledImg.onerror = () => onSuccess(img, rawUrl);
          scaledImg.src = scaledUrl;
          return;
        }
        onSuccess(img, rawUrl);
      };
      img.onerror = () => onError(`Could not decode "${file.name}" as a valid image.`);
      img.src = rawUrl;
    };
    reader.onerror = () => onError(`Failed reading "${file.name}".`);
    reader.readAsDataURL(file);
  }

  function handleLogoUpload(slotId, file) {
    const errBox = document.getElementById('logo-error-box');
    const setErr = (m) => {
      if (!errBox) return;
      errBox.textContent = m;
      errBox.classList.toggle('hidden', !m);
    };
    setErr('');
    if (!file) return;

    const err = validateImageFile(file);
    if (err) { setErr(err); showToast(err, true); return; }

    readFileAsDataUrl(
      file,
      (img, dataUrl) => {
        const slot = state.logos[slotId];
        slot.img = img;
        slot.dataUrl = dataUrl;
        slot.filename = file.name;
        slot.width = img.naturalWidth;
        slot.height = img.naturalHeight;
        slot.isDefault = false;
        slot.removed = false;
        renderLogoCards();
        syncToOutput();
        showToast(`Loaded ${slot.label} (${img.naturalWidth}×${img.naturalHeight}).`);
      },
      (msg) => { setErr(msg); showToast(msg, true); }
    );
  }

  function removeLogoSlot(slotId) {
    const slot = state.logos[slotId];
    if (!slot) return;
    slot.img = null;
    slot.dataUrl = null;
    slot.removed = true;
    slot.isDefault = false;
    slot.filename = 'Removed';
    renderLogoCards();
    syncToOutput();
    showToast(`Removed ${slot.label}.`);
  }

  function restoreLogoSlot(slotId) {
    const slot = state.logos[slotId];
    if (!slot) return;
    slot.scale = 1.0;
    slot.offsetX = 0;
    slot.offsetY = 0;
    loadBundledLogo(slotId);
    showToast(`Restored official ${slot.label}.`);
  }

  // =========================================================================
  // GUEST PORTRAIT UPLOAD (Durable Data URL + Immediate Visibility)
  // =========================================================================
  function handleGuestPortraitUpload(guestIdx, file) {
    if (!file) return;
    const err = validateImageFile(file);
    if (err) { showToast(err, true); return; }

    readFileAsDataUrl(
      file,
      (img, dataUrl) => {
        const g = state.guests[guestIdx];
        g.portrait = {
          img,
          dataUrl,
          filename: file.name,
          width: img.naturalWidth,
          height: img.naturalHeight
        };
        g.visible = true;
        g.portraitVersion += 1;
        g.updatedAt = performance.now();
        syncGuestUI();
        syncToOutput();
        showToast(`Guest ${guestIdx + 1} portrait ready (${img.naturalWidth}×${img.naturalHeight}).`);
      },
      (msg) => showToast(msg, true)
    );
  }

  // =========================================================================
  // SCENE & THEME NAVIGATION (With Explicit Boundary Behavior)
  // =========================================================================
  function switchScene(sceneId, forceCut) {
    if (sceneId < 0) {
      showToast('Already at the first slide (Opening).');
      return;
    }
    if (sceneId >= KY.SCENES.length) {
      showToast('Already at the final slide.');
      return;
    }
    if (sceneId === state.currentScene) return;

    const now = performance.now();
    const prevSc = currentSceneObj();
    const nextSc = KY.SCENES[sceneId];
    if (prevSc.awardIndex !== undefined && nextSc.awardIndex !== prevSc.awardIndex) {
      KY.CelebrationEngine.reset();
    }

    state.prevScene = state.currentScene;
    state.currentScene = sceneId;
    state.sceneChangeNonce += 1;
    state.sceneEnteredAt = now;
    if (sceneId === 0) state.openingSkipToHold = false;
    if (sceneId === 1 && state.teaserAutoReplay.enabled) {
      state.teaserAutoReplay.nextAt = now + state.teaserAutoReplay.intervalSec * 1000;
      lastTeaserCountdownSec = state.teaserAutoReplay.intervalSec;
    }
    state.clearAwardsConfirmPending = false;
    lastHardCut = Boolean(forceCut || state.emergencyCutMode);

    if (lastHardCut) {
      state.isTransitioning = false;
    } else {
      state.isTransitioning = true;
      state.transitionStart = now;
    }

    syncUI();
    syncToOutput();
  }

  function switchPhase(phaseId) {
    const ph = KY.PHASES.find((p) => p.id === phaseId);
    if (!ph || !ph.scenes.length) return;
    if (ph.scenes.includes(state.currentScene)) return;
    switchScene(ph.scenes[0], false);
  }

  function stepThemeInRound(delta, forceCut) {
    const sc = currentSceneObj();
    if (sc.phase !== 3 && sc.phase !== 4) return false;
    const ph = KY.PHASES.find((p) => p.id === sc.phase);
    if (!ph) return false;
    const idx = ph.scenes.indexOf(state.currentScene);
    const nextIdx = idx + delta;
    if (nextIdx < 0) {
      showToast(`First theme in ${ph.fullLabel}.`);
      return true;
    }
    if (nextIdx >= ph.scenes.length) {
      showToast(`Last theme in ${ph.fullLabel}.`);
      return true;
    }
    switchScene(ph.scenes[nextIdx], forceCut);
    return true;
  }

  // =========================================================================
  // PHASE 1 TEASER AUTO-SPAWN TIMER (Single rAF Loop Driven)
  // =========================================================================
  function triggerTeaserEntrance(now, silent) {
    const ts = typeof now === 'number' ? now : performance.now();
    state.sceneEnteredAt = ts;
    state.teaserHeadlineUpdatedAt = ts;
    teaserReplayNonce += 1;
    if (state.teaserAutoReplay.enabled) {
      state.teaserAutoReplay.nextAt = ts + state.teaserAutoReplay.intervalSec * 1000;
      lastTeaserCountdownSec = state.teaserAutoReplay.intervalSec;
    }
    syncTeaserUI();
    syncToOutput();
    if (!silent) showToast('Replaying teaser animation.');
  }

  function updateTeaserCountdownBadge() {
    const badge = document.getElementById('teaser-loop-countdown');
    if (!badge) return;
    const tl = state.teaserAutoReplay;
    if (!tl.enabled) {
      badge.textContent = `OFF · ${tl.intervalSec}s`;
      badge.className = 'status-pill';
      return;
    }
    const rem = Math.max(0, Math.ceil((tl.nextAt - performance.now()) / 1000));
    badge.textContent = `Next: ${String(rem).padStart(2, '0')}s`;
    badge.className = 'status-pill is-live';
  }

  function setTeaserLoopInterval(sec, fromInput) {
    const num = Number(sec);
    if (!Number.isFinite(num)) return;
    const clamped = Math.max(3, Math.min(180, Math.round(num)));
    const tl = state.teaserAutoReplay;
    tl.intervalSec = clamped;
    if (tl.enabled) {
      tl.nextAt = performance.now() + clamped * 1000;
      lastTeaserCountdownSec = clamped;
    }
    syncTeaserUI(fromInput);
  }

  function toggleTeaserAutoReplay() {
    const tl = state.teaserAutoReplay;
    const secInput = document.getElementById('teaser-loop-sec-input');
    if (secInput) {
      const parsed = Number(secInput.value);
      if (Number.isFinite(parsed) && parsed >= 3) {
        tl.intervalSec = Math.max(3, Math.min(180, Math.round(parsed)));
      }
      secInput.value = String(tl.intervalSec);
    }
    tl.enabled = !tl.enabled;
    if (tl.enabled) {
      const now = performance.now();
      tl.nextAt = now + tl.intervalSec * 1000;
      lastTeaserCountdownSec = tl.intervalSec;
      showToast(`Teaser auto-spawn ON (every ${tl.intervalSec}s).`);
    } else {
      lastTeaserCountdownSec = -1;
      showToast('Teaser auto-spawn OFF.');
    }
    syncTeaserUI();
  }

  function tickTeaserAutoReplay(now) {
    const tl = state.teaserAutoReplay;
    if (!tl.enabled) return;
    if (currentSceneObj().key !== 'Teaser' || state.isTransitioning) return;

    if (now >= tl.nextAt) {
      triggerTeaserEntrance(now, true);
      return;
    }

    const remSec = Math.max(1, Math.ceil((tl.nextAt - now) / 1000));
    if (remSec !== lastTeaserCountdownSec) {
      lastTeaserCountdownSec = remSec;
      updateTeaserCountdownBadge();
    }
  }

  // =========================================================================
  // SINGLE INCLUSIVE Q&A TIMER (Preserved Across Scene Navigation)
  // =========================================================================
  function tickQATimers(now) {
    const tm = state.qaTimer;
    if (!tm.running) return;
    const prevCeil = Math.ceil(tm.remaining);
    tm.remaining = Math.max(0, (tm.endTime - now) / 1000);
    const nextCeil = Math.ceil(tm.remaining);
    if (tm.remaining <= 0) {
      tm.running = false;
      tm.remaining = 0;
      tm.expired = true;
      showToast('Questionnaire time up!');
      syncToOutput();
      syncQAUI();
    } else if (nextCeil !== prevCeil) {
      syncQAUI();
    }
  }

  function setTimerPreset(seconds) {
    const tm = state.qaTimer;
    tm.preset = seconds;
    tm.remaining = seconds;
    tm.running = false;
    tm.expired = false;
    syncQAUI();
    syncToOutput();
  }

  function toggleTimerRunning() {
    const tm = state.qaTimer;
    if (tm.running) {
      tm.remaining = Math.max(0, (tm.endTime - performance.now()) / 1000);
      tm.running = false;
    } else {
      if (tm.remaining <= 0) tm.remaining = tm.preset;
      tm.expired = false;
      tm.running = true;
      tm.endTime = performance.now() + tm.remaining * 1000;
    }
    syncQAUI();
    syncToOutput();
  }

  function resetTimer() {
    const tm = state.qaTimer;
    tm.running = false;
    tm.remaining = tm.preset;
    tm.expired = false;
    syncQAUI();
    syncToOutput();
  }

  // =========================================================================
  // OPERATOR STAGE-SAFE GUIDE OVERLAY (Never Recorded, Never on LED Output)
  // =========================================================================
  function drawSafeZoneOverlay(targetCtx) {
    const safeY = KY.getSafeY(state);
    targetCtx.save();

    const padX = Math.round(W * 0.04);
    const padY = Math.round(H * 0.04);
    targetCtx.strokeStyle = 'rgba(255, 202, 92, 0.45)';
    targetCtx.lineWidth = 2;
    targetCtx.setLineDash([10, 8]);
    targetCtx.strokeRect(padX, padY, W - padX * 2, H - padY * 2);

    targetCtx.fillStyle = 'rgba(12, 99, 107, 0.2)';
    targetCtx.fillRect(0, safeY, W, H - safeY);

    targetCtx.strokeStyle = 'rgba(29, 156, 163, 0.95)';
    targetCtx.lineWidth = 3;
    targetCtx.setLineDash([18, 10]);
    targetCtx.beginPath();
    targetCtx.moveTo(0, safeY);
    targetCtx.lineTo(W, safeY);
    targetCtx.stroke();
    targetCtx.setLineDash([]);

    targetCtx.fillStyle = 'rgba(10, 22, 26, 0.9)';
    targetCtx.beginPath();
    targetCtx.roundRect(W / 2 - 430, safeY + 12, 860, 40, 8);
    targetCtx.fill();

    targetCtx.font = `700 17px ${KY.FONTS.sans}`;
    targetCtx.fillStyle = '#b4f4f8';
    targetCtx.textAlign = 'center';
    targetCtx.textBaseline = 'middle';
    targetCtx.fillText(
      `OPERATOR SAFE GUIDE (LOWER ${state.safeClearancePct}% / y=${safeY}px) — HIDDEN ON LED OUTPUT`,
      W / 2,
      safeY + 32
    );

    if (state.mappingMode === 'fill') {
      const crop = Math.round(H * 0.0625);
      targetCtx.fillStyle = 'rgba(230, 69, 53, 0.16)';
      targetCtx.fillRect(0, 0, W, crop);
      targetCtx.fillRect(0, H - crop, W, crop);
      targetCtx.strokeStyle = 'rgba(230, 69, 53, 0.92)';
      targetCtx.lineWidth = 2.5;
      targetCtx.setLineDash([12, 8]);
      targetCtx.beginPath();
      targetCtx.moveTo(0, crop); targetCtx.lineTo(W, crop);
      targetCtx.moveTo(0, H - crop); targetCtx.lineTo(W, H - crop);
      targetCtx.stroke();
      targetCtx.setLineDash([]);
    }
    targetCtx.restore();
  }

  // =========================================================================
  // SINGLE ANIMATION LOOP
  // =========================================================================
  function animate(now) {
    const dt = lastFrameNow ? (now - lastFrameNow) * 0.001 : 0.016;
    lastFrameNow = now;
    const t = now * 0.001;
    const sceneT = Math.max(0, (now - state.sceneEnteredAt) * 0.001);

    tickQATimers(now);
    tickTeaserAutoReplay(now);

    if (state.isTransitioning) {
      const elapsed = now - state.transitionStart;
      const progress = KY.clamp(elapsed / state.transitionDuration, 0, 1);
      KY.renderScene(ctxA, state.prevScene, t, sceneT + elapsed * 0.001, state);
      KY.renderScene(ctxB, state.currentScene, t, sceneT, state);
      KY.drawTransitionWipe(ctx, bufferA, bufferB, progress, state.calmMotion);
      if (progress >= 1) state.isTransitioning = false;
    } else {
      KY.renderScene(ctx, state.currentScene, t, sceneT, state);
    }

    const sc = currentSceneObj();
    if (sc.awardIndex !== undefined) {
      const aw = state.awards[sc.awardIndex];
      KY.CelebrationEngine.updateAndDraw(ctx, dt, sc.awardIndex, Boolean(aw && aw.celebrateActive), state.calmMotion);
    }

    if (state.brightness < 1) {
      ctx.save();
      ctx.fillStyle = `rgba(0, 0, 0, ${(1 - state.brightness).toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    if (state.showSafeZone && !state.isRecording) {
      drawSafeZoneOverlay(ctx);
    }

    rafId = global.requestAnimationFrame(animate);
  }

  // =========================================================================
  // CLEAN WEBM RECORDING (Prefers Separate LED Output; Falls Back to Clean Canvas)
  // =========================================================================
  function isRecordingSupported() {
    return (
      typeof canvas !== 'undefined' &&
      typeof canvas.captureStream === 'function' &&
      typeof global.MediaRecorder !== 'undefined'
    );
  }

  function pickWebMMime() {
    if (typeof global.MediaRecorder === 'undefined' || typeof global.MediaRecorder.isTypeSupported !== 'function') return '';
    return ALLOWED_WEBM_MIMES.find((m) => global.MediaRecorder.isTypeSupported(m)) || '';
  }

  function stopLocalRecTimers() {
    clearInterval(recTickInterval);
    clearInterval(recElapsedInterval);
    clearTimeout(recAutoStopTimer);
    recTickInterval = null;
    recElapsedInterval = null;
    recAutoStopTimer = null;
  }

  function setRecordingBadgeUI(active, mode) {
    const badge = document.getElementById('recording-badge');
    const txt = document.getElementById('recording-status-text');
    if (badge) badge.classList.toggle('hidden', !active);
    stopLocalRecTimers();
    if (!active) return;

    if (mode === '15s') {
      let rem = 15;
      if (txt) txt.textContent = `REC 1920×1080 · ${rem}s`;
      recElapsedInterval = setInterval(() => {
        rem -= 1;
        if (rem > 0 && txt) txt.textContent = `REC 1920×1080 · ${rem}s`;
      }, 1000);
    } else {
      let el = 0;
      if (txt) txt.textContent = 'REC 1920×1080 · 0s';
      recElapsedInterval = setInterval(() => {
        el += 1;
        if (txt) txt.textContent = `REC 1920×1080 · ${el}s`;
      }, 1000);
    }
  }

  function updateRecButtonsUI() {
    const b15 = document.getElementById('rec-15s-btn');
    const bMan = document.getElementById('rec-manual-btn');
    if (b15) b15.disabled = state.isRecording || !isRecordingSupported();
    if (bMan) {
      bMan.disabled = !isRecordingSupported();
      bMan.textContent = state.isRecording ? 'Stop Rec' : 'Start Manual Rec';
    }
    if (!state.isRecording) setRecordingBadgeUI(false);
  }

  function cleanupLocalRecording() {
    stopLocalRecTimers();
    if (recordStream) {
      recordStream.getTracks().forEach((tr) => tr.stop());
      recordStream = null;
    }
    mediaRecorder = null;
    recordedChunks = [];
    state.isRecording = false;
    state.recordingMode = null;
    updateRecButtonsUI();
  }

  function beginRecording(mode) {
    if (state.isRecording) return;
    if (!isRecordingSupported()) {
      showToast('WebM canvas recording is unavailable in this browser.', true);
      return;
    }

    state.isRecording = true;
    state.recordingMode = mode;
    updateRecButtonsUI();

    if (state.outputStatus === 'connected') {
      setRecordingBadgeUI(true, mode);
      postToOutput({ type: 'REC_START', mode });
      showToast('Recording from clean LED Output window (1920×1080)...');
      return;
    }

    try {
      const mimeType = pickWebMMime();
      recordStream = canvas.captureStream(30);
      const opts = { videoBitsPerSecond: 10000000 };
      if (mimeType) opts.mimeType = mimeType;

      mediaRecorder = new global.MediaRecorder(recordStream, opts);
      recordedChunks = [];
      const sceneKey = currentSceneObj().key;

      mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) recordedChunks.push(e.data);
      };
      mediaRecorder.onerror = () => {
        cleanupLocalRecording();
        showToast('Recording failed safely; live show uninterrupted.', true);
      };
      mediaRecorder.onstop = () => {
        try {
          if (recordedChunks.length > 0) {
            const blob = new Blob(recordedChunks, { type: mimeType || 'video/webm' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `kashiyatra27_${sceneKey}_1920x1080.webm`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 4000);
            showToast(`Saved ${a.download}`);
          }
        } catch (_) {
          showToast('Could not finalize recording file.', true);
        } finally {
          cleanupLocalRecording();
        }
      };

      mediaRecorder.start(250);
      setRecordingBadgeUI(true, mode);
      if (mode === '15s') {
        recAutoStopTimer = setTimeout(stopRecording, 15000);
        showToast('Recording 15s clean 1920×1080 clip...');
      } else {
        showToast('Manual 1920×1080 recording started.');
      }
    } catch (_) {
      cleanupLocalRecording();
      showToast('Canvas recording unavailable in this browser.', true);
    }
  }

  function stopRecording() {
    if (!state.isRecording) return;
    if (state.outputStatus === 'connected' && !mediaRecorder) {
      postToOutput({ type: 'REC_STOP' });
      return;
    }
    stopLocalRecTimers();
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      try { mediaRecorder.stop(); } catch (_) { cleanupLocalRecording(); }
    } else {
      cleanupLocalRecording();
    }
  }

  // =========================================================================
  // UI BUILDERS & SYNCHRONIZATION
  // =========================================================================
  function buildPhaseAndSceneNav() {
    const pContainer = document.getElementById('phase-buttons');
    const select = document.getElementById('all-scenes-select');
    if (pContainer) {
      pContainer.innerHTML = '';
      for (const ph of KY.PHASES) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn phase-btn';
        btn.dataset.phase = String(ph.id);
        btn.textContent = ph.label;
        btn.title = ph.fullLabel;
        btn.addEventListener('click', () => switchPhase(ph.id));
        pContainer.appendChild(btn);
      }
    }
    if (select) {
      select.innerHTML = '';
      for (const ph of KY.PHASES) {
        const og = document.createElement('optgroup');
        og.label = ph.fullLabel;
        for (const sid of ph.scenes) {
          const sc = KY.SCENES[sid];
          const opt = document.createElement('option');
          opt.value = String(sc.id);
          opt.textContent = `${sc.name}${sc.shortcut ? ' [' + sc.shortcut + ']' : ''}`;
          og.appendChild(opt);
        }
        select.appendChild(og);
      }
    }
  }

  function renderSubSceneButtons() {
    const container = document.getElementById('subscene-buttons');
    if (!container) return;
    const sc = currentSceneObj();
    const ph = KY.PHASES.find((p) => p.id === sc.phase) || KY.PHASES[0];
    container.innerHTML = '';
    for (const sid of ph.scenes) {
      const item = KY.SCENES[sid];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn scene-btn' + (sid === state.currentScene ? ' is-active' : '');
      btn.dataset.scene = String(sid);
      btn.innerHTML = item.shortcut
        ? `<span class="kbd">${item.shortcut}</span><span>${item.short}</span>`
        : `<span>${item.short}</span>`;
      btn.addEventListener('click', (e) => switchScene(sid, e.shiftKey));
      container.appendChild(btn);
    }
  }

  function renderLogoCards() {
    const container = document.getElementById('logo-cards-container');
    if (!container) return;
    container.innerHTML = '';

    for (const def of KY.LOGO_DEFS) {
      const slot = state.logos[def.id];
      const card = document.createElement('div');
      card.className = 'logo-card';
      const inlineDefault = KY.BUNDLED_LOGO_DATA && KY.BUNDLED_LOGO_DATA[def.id];
      const thumbSrc = !slot.removed && slot.img ? (slot.dataUrl || inlineDefault || slot.defaultSrc) : '';
      const dimText = !slot.removed && slot.width > 0 ? `${slot.filename} (${slot.width}×${slot.height})` : slot.filename;

      card.innerHTML = `
        <div class="logo-top">
          <div class="logo-meta">
            <img class="logo-thumb ${thumbSrc ? '' : 'hidden'}" src="${thumbSrc}" alt="${def.label}" />
            <div>
              <div style="font-size:12px;font-weight:700;">${def.label}</div>
              <div class="logo-file">${dimText}</div>
            </div>
          </div>
          <div class="context-group">
            <button type="button" class="btn" data-logo-replace="${def.id}">Replace</button>
            <button type="button" class="btn" data-logo-remove="${def.id}">Remove</button>
            <button type="button" class="btn" data-logo-restore="${def.id}">Restore Official</button>
          </div>
        </div>
        <div class="context-group">
          <label class="range-group">
            <span class="panel-label">Scale</span>
            <input type="range" min="60" max="150" value="${Math.round(slot.scale * 100)}" data-logo-scale="${def.id}" style="width:78px;" />
            <span class="mono-val">${Math.round(slot.scale * 100)}%</span>
          </label>
          <label class="range-group">
            <span class="panel-label">X</span>
            <input type="range" min="-120" max="120" value="${slot.offsetX}" data-logo-ox="${def.id}" style="width:68px;" />
            <span class="mono-val">${slot.offsetX}</span>
          </label>
          <label class="range-group">
            <span class="panel-label">Y</span>
            <input type="range" min="-120" max="120" value="${slot.offsetY}" data-logo-oy="${def.id}" style="width:68px;" />
            <span class="mono-val">${slot.offsetY}</span>
          </label>
        </div>
      `;
      container.appendChild(card);
    }

    container.querySelectorAll('[data-logo-replace]').forEach((b) => {
      b.addEventListener('click', () => document.getElementById(`logo-input-${b.dataset.logoReplace}`)?.click());
    });
    container.querySelectorAll('[data-logo-remove]').forEach((b) => {
      b.addEventListener('click', () => removeLogoSlot(b.dataset.logoRemove));
    });
    container.querySelectorAll('[data-logo-restore]').forEach((b) => {
      b.addEventListener('click', () => restoreLogoSlot(b.dataset.logoRestore));
    });
    container.querySelectorAll('[data-logo-scale]').forEach((inp) => {
      inp.addEventListener('input', (e) => {
        const sl = state.logos[inp.dataset.logoScale];
        sl.scale = Number(e.target.value) / 100;
        e.target.nextElementSibling.textContent = `${e.target.value}%`;
        syncToOutput();
      });
    });
    container.querySelectorAll('[data-logo-ox]').forEach((inp) => {
      inp.addEventListener('input', (e) => {
        const sl = state.logos[inp.dataset.logoOx];
        sl.offsetX = Number(e.target.value);
        e.target.nextElementSibling.textContent = String(sl.offsetX);
        syncToOutput();
      });
    });
    container.querySelectorAll('[data-logo-oy]').forEach((inp) => {
      inp.addEventListener('input', (e) => {
        const sl = state.logos[inp.dataset.logoOy];
        sl.offsetY = Number(e.target.value);
        e.target.nextElementSibling.textContent = String(sl.offsetY);
        syncToOutput();
      });
    });

    document.getElementById('fallback-wordmark-btn')?.classList.toggle('is-active', state.logoFallbackMode === 'wordmark');
    document.getElementById('fallback-placeholder-btn')?.classList.toggle('is-active', state.logoFallbackMode === 'placeholder');
  }

  function syncGuestUI() {
    const sc = currentSceneObj();
    if (sc.guestIndex === undefined) return;
    const g = state.guests[sc.guestIndex];
    const lbl = document.getElementById('guest-bar-label');
    const thumb = document.getElementById('guest-portrait-thumb');
    const pInfo = document.getElementById('guest-portrait-info');
    const nIn = document.getElementById('guest-name-input');
    const rIn = document.getElementById('guest-role-input');
    const aIn = document.getElementById('guest-affil-input');
    const dIn = document.getElementById('guest-desc-input');
    const revBtn = document.getElementById('guest-reveal-btn');
    const remPort = document.getElementById('guest-portrait-remove-btn');
    const badge = document.getElementById('guest-status-badge');

    if (lbl) lbl.textContent = `Guest ${sc.guestIndex + 1}`;
    if (thumb) {
      if (g.portrait && g.portrait.dataUrl) {
        thumb.src = g.portrait.dataUrl;
        thumb.classList.remove('hidden');
      } else {
        thumb.removeAttribute('src');
        thumb.classList.add('hidden');
      }
    }
    if (pInfo) {
      pInfo.textContent = g.portrait ? `${g.portrait.filename} (${g.portrait.width}×${g.portrait.height})` : 'No portrait';
    }
    if (nIn && nIn.value !== g.name) nIn.value = g.name;
    if (rIn && rIn.value !== g.role) rIn.value = g.role;
    if (aIn && aIn.value !== g.affiliation) aIn.value = g.affiliation;
    if (dIn && dIn.value !== (g.description || '')) dIn.value = g.description || '';
    if (revBtn) {
      revBtn.textContent = g.visible ? 'Hide Guest on Wall' : 'Show Guest on Wall';
      revBtn.className = 'btn ' + (g.visible ? 'is-teal' : 'is-primary');
    }
    if (remPort) remPort.disabled = !g.portrait;

    const hasContent = Boolean(g.name.trim() || g.role.trim() || g.affiliation.trim() || (g.description && g.description.trim()) || g.portrait);
    if (badge) {
      if (!g.visible) {
        badge.textContent = 'Hidden on Wall';
        badge.className = 'status-pill';
      } else if (hasContent) {
        badge.textContent = 'LIVE ON WALL';
        badge.className = 'status-pill is-live';
      } else {
        badge.textContent = 'Blank (Welcome Frame)';
        badge.className = 'status-pill';
      }
    }
  }

  function syncTeaserUI(preserveFocusedInput) {
    const isNow = state.teaserHeadline === 'HAPPENING NOW';
    document.getElementById('teaser-coming-btn')?.classList.toggle('is-active', !isNow);
    document.getElementById('teaser-now-btn')?.classList.toggle('is-active', isNow);

    const tl = state.teaserAutoReplay;
    document.querySelectorAll('.teaser-loop-preset-btn').forEach((b) => {
      b.classList.toggle('is-active', Number(b.dataset.sec) === tl.intervalSec);
    });
    const secInput = document.getElementById('teaser-loop-sec-input');
    if (secInput && !(preserveFocusedInput && document.activeElement === secInput)) {
      secInput.value = String(tl.intervalSec);
    }
    const togBtn = document.getElementById('teaser-loop-toggle-btn');
    if (togBtn) {
      togBtn.textContent = tl.enabled ? 'Auto-Spawn: ON' : 'Auto-Spawn: OFF';
      togBtn.className = 'btn ' + (tl.enabled ? 'is-teal' : '');
    }
    updateTeaserCountdownBadge();
  }

  function syncBothGuestsUI() {
    const g1 = state.guests[0];
    const g2 = state.guests[1];
    const b1 = document.getElementById('both-g1-vis-btn');
    const b2 = document.getElementById('both-g2-vis-btn');
    const badge = document.getElementById('both-guests-status-badge');

    const g1Vis = Boolean(g1 && g1.showOnCombined !== false);
    const g2Vis = Boolean(g2 && g2.showOnCombined !== false);

    if (b1) {
      b1.textContent = `Guest 1: ${g1Vis ? 'Visible' : 'Hidden'}`;
      b1.className = 'btn ' + (g1Vis ? 'is-teal' : '');
    }
    if (b2) {
      b2.textContent = `Guest 2: ${g2Vis ? 'Visible' : 'Hidden'}`;
      b2.className = 'btn ' + (g2Vis ? 'is-teal' : '');
    }

    const g1Has = Boolean(g1 && (g1.name.trim() || g1.role.trim() || g1.affiliation.trim() || (g1.description && g1.description.trim()) || g1.portrait));
    const g2Has = Boolean(g2 && (g2.name.trim() || g2.role.trim() || g2.affiliation.trim() || (g2.description && g2.description.trim()) || g2.portrait));
    const g1Active = g1Vis && g1Has;
    const g2Active = g2Vis && g2Has;

    if (badge) {
      if (g1Active && g2Active) {
        badge.textContent = 'LIVE: Showing Both Guests';
        badge.className = 'status-pill is-live';
      } else if (g1Active) {
        badge.textContent = 'LIVE: Centered Guest 1 Only';
        badge.className = 'status-pill is-fit';
      } else if (g2Active) {
        badge.textContent = 'LIVE: Centered Guest 2 Only';
        badge.className = 'status-pill is-fit';
      } else {
        badge.textContent = 'Blank (Welcome Frame)';
        badge.className = 'status-pill';
      }
    }
  }

  function syncQAUI() {
    const tm = state.qaTimer;
    const lbl = document.getElementById('qa-bar-label');
    const readout = document.getElementById('dock-timer-readout');
    const toggleBtn = document.getElementById('timer-toggle-btn');
    const visBtn = document.getElementById('qa-timer-vis-btn');
    const mini = document.getElementById('mini-qa-badge');

    if (lbl) lbl.textContent = 'Q&A TIMER';
    const str = formatMMSS(tm.remaining);
    const urgent = tm.remaining > 0 && tm.remaining <= 10;
    if (readout) {
      readout.textContent = str;
      readout.classList.toggle('is-urgent', urgent || tm.expired);
    }
    if (toggleBtn) {
      toggleBtn.textContent = tm.running ? 'Pause' : (tm.remaining < tm.preset && tm.remaining > 0 ? 'Resume' : 'Start');
    }
    if (visBtn) {
      const shown = tm.showTimer !== false;
      visBtn.textContent = `Timer: ${shown ? 'ON' : 'OFF'}`;
      visBtn.className = 'btn ' + (shown ? 'is-teal' : '');
    }
    document.querySelectorAll('.timer-preset-btn').forEach((b) => {
      b.classList.toggle('is-active', Number(b.dataset.preset) === tm.preset);
    });

    if (mini) {
      const showMini = tm.running && currentSceneObj().key !== 'Questionnaire';
      mini.classList.toggle('hidden', !showMini);
      if (showMini) mini.textContent = `Q&A: ${formatMMSS(tm.remaining)}`;
    }
  }

  function syncAwardsUI() {
    const sc = currentSceneObj();
    if (sc.awardIndex === undefined) return;
    const aw = state.awards[sc.awardIndex];
    const titleEl = document.getElementById('award-bar-title');
    const inputEl = document.getElementById('award-name-input');
    const iconBtn = document.getElementById('award-icon-toggle-btn');
    const celebBtn = document.getElementById('award-celebrate-btn');
    const badge = document.getElementById('award-status-badge');
    const clrBtn = document.getElementById('award-clear-all-btn');
    const confBtn = document.getElementById('award-clear-confirm-btn');
    const cancBtn = document.getElementById('award-clear-cancel-btn');

    if (titleEl) titleEl.textContent = aw.title;
    if (inputEl && inputEl.value !== aw.draftName) inputEl.value = aw.draftName;

    if (iconBtn) {
      const on = aw.showIcon !== false;
      iconBtn.textContent = `ICON: ${on ? 'ON' : 'OFF'}`;
      iconBtn.className = 'btn ' + (on ? 'is-teal' : '');
    }
    if (celebBtn) {
      celebBtn.textContent = `CELEBRATE: ${aw.celebrateActive ? 'ON' : 'OFF'}`;
      celebBtn.className = 'btn ' + (aw.celebrateActive ? 'is-rose' : '');
    }
    if (badge) {
      if (aw.isRevealed) {
        badge.textContent = `Revealed: ${aw.revealedName}`;
        badge.className = 'status-pill is-live';
      } else if (aw.draftName.trim()) {
        badge.textContent = 'Typed (Hidden on Wall)';
        badge.className = 'status-pill';
      } else {
        badge.textContent = 'Unrevealed';
        badge.className = 'status-pill';
      }
    }
    if (clrBtn && confBtn && cancBtn) {
      clrBtn.classList.toggle('hidden', state.clearAwardsConfirmPending);
      confBtn.classList.toggle('hidden', !state.clearAwardsConfirmPending);
      cancBtn.classList.toggle('hidden', !state.clearAwardsConfirmPending);
    }
  }

  function syncUI() {
    const sc = currentSceneObj();
    const ph = KY.PHASES.find((p) => p.id === sc.phase) || KY.PHASES[0];

    document.querySelectorAll('.phase-btn').forEach((b) => {
      b.classList.toggle('is-active', Number(b.dataset.phase) === sc.phase);
    });
    renderSubSceneButtons();

    const sel = document.getElementById('all-scenes-select');
    if (sel) sel.value = String(state.currentScene);

    const activePill = document.getElementById('active-phase-pill');
    if (activePill) activePill.textContent = `${ph.fullLabel} · ${sc.short}`;

    const prevBtn = document.getElementById('prev-scene-btn');
    const nextBtn = document.getElementById('next-scene-btn');
    if (prevBtn) prevBtn.disabled = state.currentScene <= 0;
    if (nextBtn) nextBtn.disabled = state.currentScene >= KY.SCENES.length - 1;

    // Theme bar prev/next enablement
    const isThemeRound = sc.phase === 3 || sc.phase === 4;
    document.getElementById('context-theme-bar')?.classList.toggle('hidden', !isThemeRound);
    if (isThemeRound) {
      const idx = ph.scenes.indexOf(state.currentScene);
      const tLbl = document.getElementById('theme-bar-label');
      const pTh = document.getElementById('prev-theme-btn');
      const nTh = document.getElementById('next-theme-btn');
      if (tLbl) tLbl.textContent = `${ph.fullLabel} (${idx + 1}/${ph.scenes.length})`;
      if (pTh) pTh.disabled = idx <= 0;
      if (nTh) nTh.disabled = idx >= ph.scenes.length - 1;
    }

    document.getElementById('context-opening-bar')?.classList.toggle('hidden', sc.key !== 'OpeningReveal');
    document.getElementById('context-teaser-bar')?.classList.toggle('hidden', sc.key !== 'Teaser');
    document.getElementById('context-guest-bar')?.classList.toggle('hidden', sc.guestIndex === undefined);
    document.getElementById('context-both-guests-bar')?.classList.toggle('hidden', !sc.isBothGuests);
    document.getElementById('context-formation-bar')?.classList.toggle('hidden', sc.key !== 'FormationRound');
    document.getElementById('context-qa-bar')?.classList.toggle('hidden', sc.key !== 'Questionnaire');
    document.getElementById('context-awards-bar')?.classList.toggle('hidden', sc.awardIndex === undefined);
    document.getElementById('context-finale-bar')?.classList.toggle('hidden', sc.key !== 'GrandFinale' && sc.key !== 'Ambient');

    const vp = document.getElementById('canvas-viewport');
    if (vp) {
      vp.classList.toggle('preview-16-9', state.previewMode === '16:9');
      vp.classList.toggle('preview-18-9', state.previewMode === '18:9');
      vp.classList.toggle('map-fit', state.mappingMode === 'fit');
      vp.classList.toggle('map-fill', state.mappingMode === 'fill');
      vp.classList.toggle('map-stretch', state.mappingMode === 'stretch');
    }

    const mapLabels = {
      fit: '18:9 MAPPING: FIT (NO DISTORTION)',
      fill: '18:9 MAPPING: FILL / CROP (CROPS TOP & BOTTOM)',
      stretch: '18:9 MAPPING: STRETCH (DISTORTS +12.5%)'
    };
    const warnTexts = {
      fit: '',
      fill: 'WARNING: Fill/Crop crops 6.25% top & bottom (135px) on an 18:9 panel.',
      stretch: 'WARNING: Stretch distorts 16:9 artwork horizontally (+12.5%) on an 18:9 panel. Fit is recommended.'
    };

    const mSpec = document.getElementById('master-spec-pill');
    const mPill = document.getElementById('mapping-status-pill');
    const wPill = document.getElementById('mapping-warning-pill');
    const dWarn = document.getElementById('drawer-mapping-warning');
    const helpAct = document.getElementById('help-active-mode');

    if (mSpec) {
      mSpec.textContent = state.previewMode === '18:9'
        ? 'PREVIEW: 18:9 PANEL (2:1) · SOURCE 1920×1080'
        : 'MASTER CANVAS: 1920×1080 (16:9)';
    }
    if (mPill) {
      mPill.textContent = mapLabels[state.mappingMode];
      mPill.className = 'status-pill ' + (state.mappingMode === 'fit' ? 'is-fit' : 'is-warn');
    }
    if (wPill) {
      wPill.textContent = warnTexts[state.mappingMode];
      wPill.classList.toggle('hidden', !warnTexts[state.mappingMode]);
    }
    if (dWarn) {
      dWarn.textContent = warnTexts[state.mappingMode];
      dWarn.classList.toggle('hidden', !warnTexts[state.mappingMode]);
    }
    if (helpAct) helpAct.textContent = `Current active mode: ${mapLabels[state.mappingMode]}.`;

    const qPrev = document.getElementById('quick-preview-btn');
    if (qPrev) {
      qPrev.textContent = `18:9 Preview: ${state.previewMode === '18:9' ? 'ON' : 'OFF'} (P)`;
      qPrev.classList.toggle('is-active', state.previewMode === '18:9');
    }
    const qMap = document.getElementById('quick-mapping-btn');
    if (qMap) {
      const sn = state.mappingMode === 'fit' ? 'Fit' : (state.mappingMode === 'fill' ? 'Fill/Crop' : 'Stretch');
      qMap.textContent = `Map: ${sn}`;
      qMap.className = 'btn ' + (state.mappingMode === 'fit' ? 'is-teal' : 'is-danger');
    }
    const qSafe = document.getElementById('quick-safezone-btn');
    if (qSafe) {
      qSafe.textContent = `Safe Guide: ${state.showSafeZone ? 'ON' : 'OFF'} (G)`;
      qSafe.classList.toggle('is-teal', state.showSafeZone);
    }

    const brightPct = Math.round(state.brightness * 100);
    ['quick-brightness-slider', 'drawer-brightness-slider'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.value = String(brightPct);
    });
    ['quick-brightness-val', 'drawer-brightness-val'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = `${brightPct}%`;
    });

    const scSl = document.getElementById('safe-clearance-slider');
    const scVal = document.getElementById('safe-clearance-val');
    const dSafe = document.getElementById('drawer-safezone-btn');
    if (scSl) scSl.value = String(state.safeClearancePct);
    if (scVal) scVal.textContent = `${state.safeClearancePct}%`;
    if (dSafe) {
      dSafe.textContent = `Safe Guide: ${state.showSafeZone ? 'ON' : 'OFF'} (G)`;
      dSafe.classList.toggle('is-teal', state.showSafeZone);
    }

    document.getElementById('preview-16-9-btn')?.classList.toggle('is-active', state.previewMode === '16:9');
    document.getElementById('preview-18-9-btn')?.classList.toggle('is-active', state.previewMode === '18:9');
    document.getElementById('map-fit-btn')?.classList.toggle('is-teal', state.mappingMode === 'fit');
    document.getElementById('map-fill-btn')?.classList.toggle('is-danger', state.mappingMode === 'fill');
    document.getElementById('map-stretch-btn')?.classList.toggle('is-danger', state.mappingMode === 'stretch');

    const calmBtn = document.getElementById('calm-motion-btn');
    if (calmBtn) {
      calmBtn.textContent = `Reduced Motion / Low-Flash: ${state.calmMotion ? 'ON' : 'OFF'} (C)`;
      calmBtn.classList.toggle('is-teal', state.calmMotion);
    }
    const cutBtn = document.getElementById('cut-mode-btn');
    if (cutBtn) {
      cutBtn.textContent = `Emergency Hard Cut: ${state.emergencyCutMode ? 'ON' : 'OFF'}`;
      cutBtn.classList.toggle('is-danger', state.emergencyCutMode);
    }

    const drawer = document.getElementById('dock-drawer');
    const dTitle = document.getElementById('drawer-title');
    const titles = {
      display: 'Display, 18:9 Mapping & Stage Guides',
      logos: 'Official Logo Assets (Opening Slide Only)',
      metadata: 'Optional Event Metadata',
      record: 'Clean 1920×1080 Canvas Recording',
      help: 'Separate LED Output, Mapping & Shortcuts'
    };
    if (drawer) drawer.classList.toggle('hidden', !state.activeDrawer);
    if (dTitle && state.activeDrawer) dTitle.textContent = titles[state.activeDrawer] || 'Settings';
    ['display', 'logos', 'metadata', 'record', 'help'].forEach((k) => {
      document.getElementById(`drawer-${k}`)?.classList.toggle('hidden', state.activeDrawer !== k);
    });
    document.querySelectorAll('.drawer-tab-btn').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.drawer === state.activeDrawer);
    });

    const fsBtn = document.getElementById('fullscreen-btn');
    if (fsBtn) {
      fsBtn.textContent = document.fullscreenElement ? 'Exit Fullscreen (F)' : 'Fullscreen (F)';
      fsBtn.classList.toggle('is-active', Boolean(document.fullscreenElement));
    }

    updateOutputStatusUI();
    syncTeaserUI();
    syncGuestUI();
    syncBothGuestsUI();
    syncQAUI();
    syncAwardsUI();
  }

  // =========================================================================
  // EVENT BINDINGS & KEYBOARD SHORTCUT GUARD
  // =========================================================================
  function bindEvents() {
    document.getElementById('open-output-btn')?.addEventListener('click', openLEDOutputWindow);
    document.getElementById('prev-scene-btn')?.addEventListener('click', (e) => switchScene(state.currentScene - 1, e.shiftKey));
    document.getElementById('next-scene-btn')?.addEventListener('click', (e) => switchScene(state.currentScene + 1, e.shiftKey));
    document.getElementById('prev-theme-btn')?.addEventListener('click', (e) => stepThemeInRound(-1, e.shiftKey));
    document.getElementById('next-theme-btn')?.addEventListener('click', (e) => stepThemeInRound(1, e.shiftKey));
    document.getElementById('all-scenes-select')?.addEventListener('change', (e) => switchScene(Number(e.target.value), false));

    // Phase 1 Opening & Teaser
    document.getElementById('opening-replay-btn')?.addEventListener('click', () => {
      state.openingSkipToHold = false;
      state.sceneEnteredAt = performance.now();
      openingReplayNonce += 1;
      syncToOutput();
      showToast('Replaying opening reveal.');
    });
    document.getElementById('opening-hold-btn')?.addEventListener('click', () => {
      state.openingSkipToHold = true;
      syncToOutput();
    });

    const setTeaserHeadline = (headline) => {
      const now = performance.now();
      state.teaserHeadline = headline;
      state.teaserHeadlineUpdatedAt = now;
      teaserReplayNonce += 1;
      if (state.teaserAutoReplay.enabled) {
        state.teaserAutoReplay.nextAt = now + state.teaserAutoReplay.intervalSec * 1000;
        lastTeaserCountdownSec = state.teaserAutoReplay.intervalSec;
      }
      syncTeaserUI();
      syncToOutput();
      showToast(`Teaser set to ${headline === 'HAPPENING NOW' ? 'HAPPENING NOW' : 'Fashion Statement'}.`);
    };
    document.getElementById('teaser-coming-btn')?.addEventListener('click', () => setTeaserHeadline('STATEMENT'));
    document.getElementById('teaser-now-btn')?.addEventListener('click', () => setTeaserHeadline('HAPPENING NOW'));
    document.getElementById('teaser-replay-btn')?.addEventListener('click', () => triggerTeaserEntrance(performance.now(), false));
    document.querySelectorAll('.teaser-loop-preset-btn').forEach((b) => {
      b.addEventListener('click', () => setTeaserLoopInterval(Number(b.dataset.sec), false));
    });
    const loopSecIn = document.getElementById('teaser-loop-sec-input');
    loopSecIn?.addEventListener('input', (e) => {
      const val = Number(e.target.value);
      if (Number.isFinite(val) && val >= 3 && val <= 180) {
        setTeaserLoopInterval(val, true);
      }
    });
    loopSecIn?.addEventListener('change', (e) => setTeaserLoopInterval(e.target.value, false));
    loopSecIn?.addEventListener('blur', (e) => {
      setTeaserLoopInterval(e.target.value, false);
      e.target.value = String(state.teaserAutoReplay.intervalSec);
    });
    document.getElementById('teaser-loop-toggle-btn')?.addEventListener('click', toggleTeaserAutoReplay);

    // Phase 2 Guests
    const getGuest = () => {
      const sc = currentSceneObj();
      return sc.guestIndex !== undefined ? state.guests[sc.guestIndex] : null;
    };
    const onGuestFieldEdit = (field, val) => {
      const g = getGuest();
      if (!g) return;
      g[field] = val;
      if (g.visible) g.updatedAt = performance.now();
      syncGuestUI();
      syncToOutput();
    };
    document.getElementById('guest-name-input')?.addEventListener('input', (e) => onGuestFieldEdit('name', e.target.value));
    document.getElementById('guest-role-input')?.addEventListener('input', (e) => onGuestFieldEdit('role', e.target.value));
    document.getElementById('guest-affil-input')?.addEventListener('input', (e) => onGuestFieldEdit('affiliation', e.target.value));
    document.getElementById('guest-desc-input')?.addEventListener('input', (e) => onGuestFieldEdit('description', e.target.value));
    document.getElementById('guest-affil-input')?.addEventListener('input', (e) => onGuestFieldEdit('affiliation', e.target.value));
    document.getElementById('guest-portrait-upload-btn')?.addEventListener('click', () => {
      const sc = currentSceneObj();
      if (sc.guestIndex !== undefined) document.getElementById(`guest-portrait-input-${sc.guestIndex}`)?.click();
    });
    document.getElementById('guest-portrait-remove-btn')?.addEventListener('click', () => {
      const g = getGuest();
      if (!g) return;
      g.portrait = null;
      g.portraitVersion += 1;
      syncGuestUI();
      syncToOutput();
      showToast('Guest portrait removed.');
    });
    document.getElementById('guest-reveal-btn')?.addEventListener('click', () => {
      const g = getGuest();
      if (!g) return;
      g.visible = !g.visible;
      if (g.visible) g.updatedAt = performance.now();
      syncGuestUI();
      syncToOutput();
      showToast(g.visible ? `Guest ${g.id + 1} visible on wall.` : `Guest ${g.id + 1} hidden on wall.`);
    });
    document.getElementById('guest-clear-btn')?.addEventListener('click', () => {
      const sc = currentSceneObj();
      if (sc.guestIndex === undefined) return;
      KY.resetGuestSlot(sc.guestIndex);
      syncGuestUI();
      syncToOutput();
      showToast(`Guest ${sc.guestIndex + 1} cleared.`);
    });
    [0, 1].forEach((idx) => {
      document.getElementById(`guest-portrait-input-${idx}`)?.addEventListener('change', (e) => {
        handleGuestPortraitUpload(idx, e.target.files?.[0]);
        e.target.value = '';
      });
    });

    const toggleBothGuest = (idx) => {
      const g = state.guests[idx];
      if (!g) return;
      g.showOnCombined = g.showOnCombined === false ? true : false;
      syncBothGuestsUI();
      syncToOutput();
      showToast(`Both Guests slide: Guest ${idx + 1} ${g.showOnCombined ? 'visible' : 'hidden'}.`);
    };
    document.getElementById('both-g1-vis-btn')?.addEventListener('click', () => toggleBothGuest(0));
    document.getElementById('both-g2-vis-btn')?.addEventListener('click', () => toggleBothGuest(1));
    document.getElementById('both-g1-edit-btn')?.addEventListener('click', () => switchScene(2, false));
    document.getElementById('both-g2-edit-btn')?.addEventListener('click', () => switchScene(3, false));

    // Phase 5 Formation & Q&A
    const formIn = document.getElementById('formation-support-input');
    formIn?.addEventListener('input', (e) => {
      state.formationSupportCopy = e.target.value;
      syncToOutput();
    });
    document.getElementById('formation-clear-btn')?.addEventListener('click', () => {
      state.formationSupportCopy = '';
      if (formIn) formIn.value = '';
      syncToOutput();
    });
    document.querySelectorAll('.timer-preset-btn').forEach((b) => {
      b.addEventListener('click', () => setTimerPreset(Number(b.dataset.preset)));
    });
    document.getElementById('timer-toggle-btn')?.addEventListener('click', toggleTimerRunning);
    document.getElementById('timer-reset-btn')?.addEventListener('click', resetTimer);
    document.getElementById('qa-timer-vis-btn')?.addEventListener('click', () => {
      state.qaTimer.showTimer = state.qaTimer.showTimer === false ? true : false;
      syncQAUI();
      syncToOutput();
      showToast(`Q&A countdown timer ${state.qaTimer.showTimer ? 'shown on wall' : 'hidden on wall'}.`);
    });

    // Phase 6 Awards
    const getAward = () => {
      const sc = currentSceneObj();
      return sc.awardIndex !== undefined ? state.awards[sc.awardIndex] : null;
    };
    document.getElementById('award-name-input')?.addEventListener('input', (e) => {
      const aw = getAward();
      if (aw) {
        aw.draftName = e.target.value;
        syncAwardsUI(); // Deliberately NEVER synced to output while typing
      }
    });
    document.getElementById('award-reveal-btn')?.addEventListener('click', () => {
      const aw = getAward();
      if (!aw) return;
      const clean = aw.draftName.trim();
      if (!clean) {
        showToast('Type a winner name before revealing.', true);
        document.getElementById('award-name-input')?.focus();
        return;
      }
      aw.revealedName = clean;
      aw.isRevealed = true;
      aw.revealedAt = performance.now();
      syncAwardsUI();
      syncToOutput();
      showToast(`Revealed winner for ${aw.title}.`);
    });
    document.getElementById('award-hide-btn')?.addEventListener('click', () => {
      const aw = getAward();
      if (!aw) return;
      aw.isRevealed = false;
      aw.revealedName = '';
      syncAwardsUI();
      syncToOutput();
      showToast(`Winner hidden for ${aw.title}.`);
    });
    document.getElementById('award-icon-toggle-btn')?.addEventListener('click', () => {
      const aw = getAward();
      if (!aw) return;
      aw.showIcon = aw.showIcon === false ? true : false;
      syncAwardsUI();
      syncToOutput();
    });
    document.getElementById('award-celebrate-btn')?.addEventListener('click', () => {
      const aw = getAward();
      if (!aw) return;
      aw.celebrateActive = !aw.celebrateActive;
      syncAwardsUI();
      syncToOutput();
    });
    document.getElementById('award-clear-all-btn')?.addEventListener('click', () => {
      state.clearAwardsConfirmPending = true;
      syncAwardsUI();
    });
    document.getElementById('award-clear-cancel-btn')?.addEventListener('click', () => {
      state.clearAwardsConfirmPending = false;
      syncAwardsUI();
    });
    document.getElementById('award-clear-confirm-btn')?.addEventListener('click', () => {
      KY.clearAllWinnerData();
      KY.CelebrationEngine.reset();
      syncAwardsUI();
      syncToOutput();
      showToast('All winner names, reveals, and celebrations cleared.');
    });

    // Phase 7 Finale
    document.getElementById('finale-trigger-btn')?.addEventListener('click', () => {
      const finaleId = KY.SCENES.find((s) => s.key === 'GrandFinale')?.id ?? 19;
      if (state.currentScene !== finaleId) switchScene(finaleId, false);
      state.sceneEnteredAt = performance.now();
      finaleReplayNonce += 1;
      syncToOutput();
      showToast('Finale sequence triggered.');
    });
    document.getElementById('finale-ambient-btn')?.addEventListener('click', () => {
      const ambId = KY.SCENES.find((s) => s.key === 'Ambient')?.id ?? 20;
      switchScene(ambId, false);
    });

    // Quick Display & Mapping Controls
    document.getElementById('quick-preview-btn')?.addEventListener('click', () => {
      state.previewMode = state.previewMode === '16:9' ? '18:9' : '16:9';
      KY.savePreferences();
      syncUI();
    });
    document.getElementById('quick-mapping-btn')?.addEventListener('click', () => {
      const ord = ['fit', 'fill', 'stretch'];
      state.mappingMode = ord[(ord.indexOf(state.mappingMode) + 1) % ord.length];
      KY.savePreferences();
      syncUI();
      syncToOutput();
    });
    document.getElementById('quick-safezone-btn')?.addEventListener('click', () => {
      state.showSafeZone = !state.showSafeZone;
      syncUI();
    });
    const setBright = (v) => {
      state.brightness = KY.clamp(Number(v) / 100, 0.25, 1);
      KY.savePreferences();
      syncUI();
      syncToOutput();
    };
    document.getElementById('quick-brightness-slider')?.addEventListener('input', (e) => setBright(e.target.value));
    document.getElementById('drawer-brightness-slider')?.addEventListener('input', (e) => setBright(e.target.value));
    document.getElementById('preview-16-9-btn')?.addEventListener('click', () => { state.previewMode = '16:9'; KY.savePreferences(); syncUI(); });
    document.getElementById('preview-18-9-btn')?.addEventListener('click', () => { state.previewMode = '18:9'; KY.savePreferences(); syncUI(); });
    document.getElementById('map-fit-btn')?.addEventListener('click', () => { state.mappingMode = 'fit'; KY.savePreferences(); syncUI(); syncToOutput(); });
    document.getElementById('map-fill-btn')?.addEventListener('click', () => { state.mappingMode = 'fill'; KY.savePreferences(); syncUI(); syncToOutput(); });
    document.getElementById('map-stretch-btn')?.addEventListener('click', () => { state.mappingMode = 'stretch'; KY.savePreferences(); syncUI(); syncToOutput(); });
    document.getElementById('drawer-safezone-btn')?.addEventListener('click', () => { state.showSafeZone = !state.showSafeZone; syncUI(); });
    document.getElementById('safe-clearance-slider')?.addEventListener('input', (e) => {
      state.safeClearancePct = KY.clamp(Math.round(Number(e.target.value)), 20, 55);
      KY.savePreferences();
      syncUI();
      syncToOutput();
    });
    document.getElementById('calm-motion-btn')?.addEventListener('click', () => {
      state.calmMotion = !state.calmMotion;
      KY.savePreferences();
      syncUI();
      syncToOutput();
    });
    document.getElementById('cut-mode-btn')?.addEventListener('click', () => {
      state.emergencyCutMode = !state.emergencyCutMode;
      syncUI();
      syncToOutput();
    });

    // Logo drawer controls
    document.getElementById('fallback-wordmark-btn')?.addEventListener('click', () => { state.logoFallbackMode = 'wordmark'; KY.savePreferences(); renderLogoCards(); syncToOutput(); });
    document.getElementById('fallback-placeholder-btn')?.addEventListener('click', () => { state.logoFallbackMode = 'placeholder'; KY.savePreferences(); renderLogoCards(); syncToOutput(); });
    for (const def of KY.LOGO_DEFS) {
      document.getElementById(`logo-input-${def.id}`)?.addEventListener('change', (e) => {
        handleLogoUpload(def.id, e.target.files?.[0]);
        e.target.value = '';
      });
    }

    // Metadata
    const dIn = document.getElementById('input-event-date');
    const vIn = document.getElementById('input-event-venue');
    dIn?.addEventListener('input', (e) => { state.eventDate = e.target.value; syncToOutput(); });
    vIn?.addEventListener('input', (e) => { state.eventVenue = e.target.value; syncToOutput(); });
    document.getElementById('clear-copy-btn')?.addEventListener('click', () => {
      state.eventDate = '';
      state.eventVenue = '';
      if (dIn) dIn.value = '';
      if (vIn) vIn.value = '';
      syncToOutput();
      showToast('Optional fields cleared.');
    });

    // Drawers, Dock, Fullscreen
    document.querySelectorAll('.drawer-tab-btn').forEach((b) => {
      b.addEventListener('click', () => {
        state.activeDrawer = state.activeDrawer === b.dataset.drawer ? null : b.dataset.drawer;
        syncUI();
      });
    });
    document.getElementById('drawer-close-btn')?.addEventListener('click', () => { state.activeDrawer = null; syncUI(); });
    document.getElementById('hide-dock-btn')?.addEventListener('click', toggleDock);
    document.getElementById('reveal-dock-btn')?.addEventListener('click', toggleDock);
    document.getElementById('fullscreen-btn')?.addEventListener('click', toggleFullscreen);
    document.addEventListener('fullscreenchange', syncUI);

    // Recording
    const recStat = document.getElementById('rec-support-status');
    const recOk = isRecordingSupported();
    const mime = recOk ? pickWebMMime() : '';
    if (recStat) {
      recStat.textContent = recOk
        ? `Ready (${mime || 'video/webm'})`
        : 'Canvas WebM recording is unsupported in this browser.';
    }
    updateRecButtonsUI();
    document.getElementById('rec-15s-btn')?.addEventListener('click', () => { if (!state.isRecording) beginRecording('15s'); });
    document.getElementById('rec-manual-btn')?.addEventListener('click', () => { if (state.isRecording) stopRecording(); else beginRecording('manual'); });

    // Keyboard Shortcuts (Arrow keys + Number keys, strictly guarded in editable fields)
    global.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) {
        return;
      }

      const isButton = t && t.tagName === 'BUTTON';
      const k = e.key.toLowerCase();

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        switchScene(state.currentScene - 1, e.shiftKey);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        switchScene(state.currentScene + 1, e.shiftKey);
      } else if (e.key === 'ArrowUp') {
        if (stepThemeInRound(-1, e.shiftKey)) e.preventDefault();
      } else if (e.key === 'ArrowDown') {
        if (stepThemeInRound(1, e.shiftKey)) e.preventDefault();
      } else if (k >= '1' && k <= '9') {
        switchScene(Number(k) - 1, e.shiftKey);
      } else if (k === '0') {
        switchScene(9, e.shiftKey);
      } else if (k === '-' || k === '_') {
        switchScene(10, e.shiftKey);
      } else if (k === '=' || k === '+') {
        switchScene(11, e.shiftKey);
      } else if (k === 'h') {
        toggleDock();
      } else if (k === 'f') {
        toggleFullscreen();
      } else if (k === 'g') {
        state.showSafeZone = !state.showSafeZone;
        syncUI();
      } else if (k === 'p') {
        state.previewMode = state.previewMode === '16:9' ? '18:9' : '16:9';
        KY.savePreferences();
        syncUI();
      } else if (k === 'm') {
        const ord = ['fit', 'fill', 'stretch'];
        state.mappingMode = ord[(ord.indexOf(state.mappingMode) + 1) % ord.length];
        KY.savePreferences();
        syncUI();
        syncToOutput();
      } else if (k === 'c') {
        state.calmMotion = !state.calmMotion;
        KY.savePreferences();
        syncUI();
        syncToOutput();
      } else if (e.code === 'Space' && !isButton && currentSceneObj().key === 'Questionnaire') {
        e.preventDefault();
        toggleTimerRunning();
      } else if (k === 'escape' && state.activeDrawer) {
        state.activeDrawer = null;
        syncUI();
      }
    });
  }

  function toggleDock() {
    state.dockHidden = !state.dockHidden;
    document.body.classList.toggle('dock-hidden', state.dockHidden);
  }

  function toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        const p = document.documentElement.requestFullscreen();
        if (p && typeof p.catch === 'function') p.catch(() => showToast('Fullscreen blocked by browser policy.', true));
      } else {
        const p = document.exitFullscreen();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
    } catch (_) {
      showToast('Fullscreen unavailable in this context.', true);
    }
  }

  function init() {
    canvas = document.getElementById('led-canvas');
    if (!canvas) return;
    canvas.width = W;
    canvas.height = H;
    ctx = canvas.getContext('2d', { alpha: false });

    bufferA = document.createElement('canvas');
    bufferA.width = W;
    bufferA.height = H;
    ctxA = bufferA.getContext('2d', { alpha: false });

    bufferB = document.createElement('canvas');
    bufferB.width = W;
    bufferB.height = H;
    ctxB = bufferB.getContext('2d', { alpha: false });

    KY.loadPreferences();
    KY.preloadLocalFonts();
    state.sceneEnteredAt = performance.now();

    if (typeof global.BroadcastChannel !== 'undefined') {
      try {
        channel = new global.BroadcastChannel(CHANNEL_NAME);
        channel.onmessage = (e) => handleOutputMessage(e.data);
      } catch (_) {
        channel = null;
      }
    }
    global.addEventListener('message', (e) => handleOutputMessage(e.data));

    for (const def of KY.LOGO_DEFS) loadBundledLogo(def.id);

    buildPhaseAndSceneNav();
    renderLogoCards();
    bindEvents();
    syncUI();
    startHeartbeat();

    if (rafId === null) {
      rafId = global.requestAnimationFrame(animate);
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
