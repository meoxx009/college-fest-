/**
 * ORIENTAL x IIT (BHU) KASHIYATRA '27
 * Clean Separate LED Output Receiver (No dock, no controls, no overlays)
 * Syncs via BroadcastChannel + window.postMessage fallback (works on http & file://)
 */
(function (global) {
  'use strict';

  const KY = (global.KYStudio = global.KYStudio || {});
  const W = KY.W;
  const H = KY.H;
  const state = KY.state;

  const CHANNEL_NAME = 'ky27_led_sync_v3';
  const imageCache = new Map();

  let canvas, ctx, bufferA, ctxA, bufferB, ctxB;
  let rafId = null;
  let lastFrameNow = 0;
  let channel = null;

  let localSceneNonce = -1;
  let localOpeningNonce = 0;
  let localTeaserNonce = 0;
  let localTeaserHeadline = '';
  let localFinaleNonce = 0;
  const localGuestPortraitSrc = ['', ''];
  const localGuestUpdatedAt = [0, 0];
  const localAwardRevealed = [false, false, false, false, false, false];

  let mediaRecorder = null;
  let recordStream = null;
  let recordedChunks = [];
  let recAutoStopTimer = null;

  function sendToOperator(msg) {
    if (channel) {
      try {
        channel.postMessage(msg);
      } catch (_) {}
    }
    if (global.opener && !global.opener.closed) {
      try {
        global.opener.postMessage(msg, '*');
      } catch (_) {}
    }
  }

  function resolveCachedImage(src, onReady) {
    if (!src) return null;
    const cached = imageCache.get(src);
    if (cached) {
      if (cached.ready && onReady && !cached.notified) {
        cached.notified = true;
        onReady(cached.img);
      }
      return cached.ready ? cached.img : null;
    }

    const entry = { img: new Image(), ready: false, notified: false };
    imageCache.set(src, entry);
    entry.img.onload = () => {
      if (entry.img.naturalWidth > 0 && entry.img.naturalHeight > 0) {
        entry.ready = true;
        if (onReady) onReady(entry.img);
      }
    };
    entry.img.onerror = () => {
      entry.ready = false;
    };
    entry.img.src = src;
    return null;
  }

  function applySyncPayload(p) {
    if (!p || typeof p !== 'object') return;
    const now = performance.now();

    // 1. Scene change & transition (ONLY trigger when sceneChangeNonce advances)
    if (typeof p.sceneChangeNonce === 'number' && p.sceneChangeNonce !== localSceneNonce) {
      const isInitial = localSceneNonce === -1;
      localSceneNonce = p.sceneChangeNonce;
      if (!isInitial && p.currentScene !== state.currentScene) {
        const prevSc = KY.SCENES[state.currentScene] || KY.SCENES[0];
        const nextSc = KY.SCENES[p.currentScene] || KY.SCENES[0];
        if (prevSc.awardIndex !== undefined && nextSc.awardIndex !== prevSc.awardIndex) {
          KY.CelebrationEngine.reset();
        }
        state.prevScene = state.currentScene;
        state.currentScene = p.currentScene;
        state.sceneEnteredAt = now;
        if (p.hardCut || p.emergencyCutMode) {
          state.isTransitioning = false;
        } else {
          state.isTransitioning = true;
          state.transitionStart = now;
        }
      } else {
        state.currentScene = p.currentScene;
        state.sceneEnteredAt = now - (p.sceneAgeMs || 0);
        state.isTransitioning = false;
      }
    }

    if (typeof p.openingReplayNonce === 'number' && p.openingReplayNonce !== localOpeningNonce) {
      localOpeningNonce = p.openingReplayNonce;
      state.sceneEnteredAt = now;
    }
    const nextTeaserHeadline = p.teaserHeadline === 'HAPPENING NOW' ? 'HAPPENING NOW' : 'STATEMENT';
    const nextTeaserNonce = typeof p.teaserReplayNonce === 'number' ? p.teaserReplayNonce : 0;
    if (nextTeaserNonce !== localTeaserNonce || nextTeaserHeadline !== localTeaserHeadline) {
      localTeaserNonce = nextTeaserNonce;
      localTeaserHeadline = nextTeaserHeadline;
      state.teaserHeadline = nextTeaserHeadline;
      state.teaserHeadlineUpdatedAt = now;
      if (state.currentScene === 1 && nextTeaserNonce > 0) {
        state.sceneEnteredAt = now;
      }
    }
    if (typeof p.finaleReplayNonce === 'number' && p.finaleReplayNonce !== localFinaleNonce) {
      localFinaleNonce = p.finaleReplayNonce;
      state.sceneEnteredAt = now;
    }

    state.openingSkipToHold = Boolean(p.openingSkipToHold);
    state.emergencyCutMode = Boolean(p.emergencyCutMode);
    state.brightness = typeof p.brightness === 'number' ? p.brightness : 0.9;
    state.safeClearancePct = typeof p.safeClearancePct === 'number' ? p.safeClearancePct : 36;
    state.calmMotion = Boolean(p.calmMotion);
    state.mappingMode = p.mappingMode || 'fit';
    state.eventDate = p.eventDate || '';
    state.eventVenue = p.eventVenue || '';
    state.formationSupportCopy = p.formationSupportCopy || '';
    state.logoFallbackMode = p.logoFallbackMode || 'wordmark';

    const vp = document.getElementById('output-viewport');
    if (vp) {
      vp.classList.toggle('map-fit', state.mappingMode === 'fit');
      vp.classList.toggle('map-fill', state.mappingMode === 'fill');
      vp.classList.toggle('map-stretch', state.mappingMode === 'stretch');
    }

    // 2. Sync official logos (bundled or custom Data URL)
    if (p.logos) {
      for (const def of KY.LOGO_DEFS) {
        const srcData = p.logos[def.id];
        const target = state.logos[def.id];
        if (!srcData || !target) continue;
        target.removed = Boolean(srcData.removed);
        target.scale = typeof srcData.scale === 'number' ? srcData.scale : 1;
        target.offsetX = typeof srcData.offsetX === 'number' ? srcData.offsetX : 0;
        target.offsetY = typeof srcData.offsetY === 'number' ? srcData.offsetY : 0;
        target.isDefault = Boolean(srcData.isDefault);
        if (target.removed) {
          target.img = null;
        } else {
          const inlineDefault = KY.BUNDLED_LOGO_DATA && KY.BUNDLED_LOGO_DATA[def.id];
          const srcToLoad = srcData.dataUrl || inlineDefault || target.defaultSrc;
          const img = resolveCachedImage(srcToLoad, (loadedImg) => {
            if (!target.removed) {
              target.img = loadedImg;
              target.width = loadedImg.naturalWidth;
              target.height = loadedImg.naturalHeight;
            }
          });
          if (img) target.img = img;
        }
      }
    }

    // 3. Sync independent Guests 1 & 2 (with durable Data URL portrait decoding)
    if (Array.isArray(p.guests)) {
      for (let i = 0; i < 2; i++) {
        const srcG = p.guests[i];
        const dstG = state.guests[i];
        if (!srcG || !dstG) continue;
        dstG.name = srcG.name || '';
        dstG.role = srcG.role || '';
        dstG.affiliation = srcG.affiliation || '';
        dstG.description = srcG.description || '';
        dstG.visible = Boolean(srcG.visible);
        dstG.showOnCombined = srcG.showOnCombined !== false;

        if (srcG.updatedAt && srcG.updatedAt !== localGuestUpdatedAt[i]) {
          localGuestUpdatedAt[i] = srcG.updatedAt;
          dstG.updatedAt = now;
        }

        const pUrl = srcG.portraitDataUrl || '';
        if (!pUrl) {
          localGuestPortraitSrc[i] = '';
          dstG.portrait = null;
        } else {
          localGuestPortraitSrc[i] = pUrl;
          const loaded = resolveCachedImage(pUrl, (img) => {
            if (localGuestPortraitSrc[i] === pUrl) {
              dstG.portrait = {
                img,
                dataUrl: pUrl,
                filename: srcG.portraitFilename || 'portrait',
                width: img.naturalWidth,
                height: img.naturalHeight
              };
            }
          });
          if (loaded) {
            dstG.portrait = {
              img: loaded,
              dataUrl: pUrl,
              filename: srcG.portraitFilename || 'portrait',
              width: loaded.naturalWidth,
              height: loaded.naturalHeight
            };
          }
        }
      }
    }

    // 4. Sync single inclusive Q&A Timer
    if (p.qaTimer) {
      const clockLag = p.sentEpochMs ? Math.max(0, (Date.now() - p.sentEpochMs) / 1000) : 0;
      const st = p.qaTimer;
      const dt = state.qaTimer;
      dt.preset = st.preset;
      dt.running = Boolean(st.running);
      dt.expired = Boolean(st.expired);
      dt.showTimer = st.showTimer !== false;
      const adjRem = dt.running ? Math.max(0, st.remaining - clockLag) : st.remaining;
      dt.remaining = adjRem;
      if (dt.running) {
        dt.endTime = now + adjRem * 1000;
      }
    }

    // 5. Sync Awards (STRICT: payload only contains revealedName when isRevealed === true)
    if (Array.isArray(p.awards)) {
      for (let i = 0; i < state.awards.length; i++) {
        const sa = p.awards[i];
        const da = state.awards[i];
        if (!sa || !da) continue;
        const wasRevealed = localAwardRevealed[i];
        da.isRevealed = Boolean(sa.isRevealed);
        da.revealedName = da.isRevealed ? (sa.revealedName || '') : '';
        da.celebrateActive = Boolean(sa.celebrateActive);
        da.showIcon = sa.showIcon !== false;
        if (da.isRevealed && !wasRevealed) {
          da.revealedAt = now;
        } else if (!da.isRevealed) {
          da.revealedAt = 0;
        }
        localAwardRevealed[i] = da.isRevealed;
      }
    }
  }

  function tickTimers(now) {
    const tm = state.qaTimer;
    if (!tm.running) return;
    tm.remaining = Math.max(0, (tm.endTime - now) / 1000);
    if (tm.remaining <= 0) {
      tm.running = false;
      tm.remaining = 0;
      tm.expired = true;
    }
  }

  function animate(now) {
    const dt = lastFrameNow ? (now - lastFrameNow) * 0.001 : 0.016;
    lastFrameNow = now;
    const t = now * 0.001;
    const sceneT = Math.max(0, (now - state.sceneEnteredAt) * 0.001);

    tickTimers(now);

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

    const sc = KY.SCENES[state.currentScene] || KY.SCENES[0];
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

    rafId = global.requestAnimationFrame(animate);
  }

  // Clean Canvas-Only WebM Recording driven from Operator Console
  function startOutputRecording(mode) {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') return;
    if (typeof canvas.captureStream !== 'function' || typeof global.MediaRecorder === 'undefined') {
      sendToOperator({ type: 'REC_ERROR', message: 'Canvas recording unsupported on output window.' });
      return;
    }
    try {
      const types = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
      const mimeType = types.find((m) => global.MediaRecorder.isTypeSupported(m)) || '';
      recordStream = canvas.captureStream(30);
      const opts = { videoBitsPerSecond: 10000000 };
      if (mimeType) opts.mimeType = mimeType;
      mediaRecorder = new global.MediaRecorder(recordStream, opts);
      recordedChunks = [];
      const sceneKey = (KY.SCENES[state.currentScene] || KY.SCENES[0]).key;

      mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) recordedChunks.push(e.data);
      };
      mediaRecorder.onerror = () => {
        stopOutputRecordingCleanup();
        sendToOperator({ type: 'REC_ERROR', message: 'Output recording failed safely.' });
      };
      mediaRecorder.onstop = () => {
        try {
          if (recordedChunks.length > 0) {
            const blob = new Blob(recordedChunks, { type: mimeType || 'video/webm' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `kashiyatra27_LED_${sceneKey}_1920x1080.webm`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 4000);
            sendToOperator({ type: 'REC_DONE', filename: a.download });
          }
        } catch (_) {
          sendToOperator({ type: 'REC_ERROR', message: 'Could not save output recording.' });
        } finally {
          stopOutputRecordingCleanup();
        }
      };

      mediaRecorder.start(250);
      sendToOperator({ type: 'REC_STARTED', mode });
      if (mode === '15s') {
        recAutoStopTimer = setTimeout(() => {
          if (mediaRecorder && mediaRecorder.state !== 'inactive') mediaRecorder.stop();
        }, 15000);
      }
    } catch (_) {
      stopOutputRecordingCleanup();
      sendToOperator({ type: 'REC_ERROR', message: 'Could not start output recording.' });
    }
  }

  function stopOutputRecordingCleanup() {
    clearTimeout(recAutoStopTimer);
    recAutoStopTimer = null;
    if (recordStream) {
      recordStream.getTracks().forEach((tr) => tr.stop());
      recordStream = null;
    }
    mediaRecorder = null;
    recordedChunks = [];
  }

  function handleMessage(msg) {
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'SYNC_STATE') {
      applySyncPayload(msg.payload);
    } else if (msg.type === 'OUTPUT_PING') {
      sendToOperator({ type: 'OUTPUT_PONG' });
    } else if (msg.type === 'REC_START') {
      startOutputRecording(msg.mode || 'manual');
    } else if (msg.type === 'REC_STOP') {
      clearTimeout(recAutoStopTimer);
      if (mediaRecorder && mediaRecorder.state !== 'inactive') mediaRecorder.stop();
    }
  }

  function toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        const p = document.documentElement.requestFullscreen();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } else {
        const p = document.exitFullscreen();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
    } catch (_) {}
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

    KY.preloadLocalFonts();
    state.sceneEnteredAt = performance.now();

    // Preload default bundled logos immediately (preferring origin-clean inline data URL)
    for (const def of KY.LOGO_DEFS) {
      const srcToLoad = (KY.BUNDLED_LOGO_DATA && KY.BUNDLED_LOGO_DATA[def.id]) || def.defaultSrc;
      resolveCachedImage(srcToLoad, (img) => {
        const slot = state.logos[def.id];
        if (slot && !slot.removed && slot.isDefault) {
          slot.img = img;
        }
      });
    }

    if (typeof global.BroadcastChannel !== 'undefined') {
      try {
        channel = new global.BroadcastChannel(CHANNEL_NAME);
        channel.onmessage = (e) => handleMessage(e.data);
      } catch (_) {
        channel = null;
      }
    }
    global.addEventListener('message', (e) => handleMessage(e.data));

    global.addEventListener('keydown', (e) => {
      if (e.key.toLowerCase() === 'f') toggleFullscreen();
    });
    canvas.addEventListener('dblclick', toggleFullscreen);

    global.addEventListener('beforeunload', () => {
      stopOutputRecordingCleanup();
      sendToOperator({ type: 'OUTPUT_CLOSING' });
    });

    sendToOperator({ type: 'OUTPUT_HELLO' });

    if (rafId === null) {
      rafId = global.requestAnimationFrame(animate);
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
