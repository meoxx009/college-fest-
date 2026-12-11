/**
 * ORIENTAL x IIT (BHU) KASHIYATRA '27
 * MR. & MISS ORIENTAL — FASHION SHOW · SEASON 2
 * State, 7-Phase Architecture, Dark Low-Luminance Stage Tokens & Opening-Only Oriental Logo
 */
(function (global) {
  'use strict';

  const KY = (global.KYStudio = global.KYStudio || {});

  KY.W = 1920;
  KY.H = 1080;

  // Verified Event Identity
  KY.COLLEGE_NAME = 'Oriental Institute of Science & Technology, Bhopal';
  KY.DEPT_NAME = 'Department of AIML';
  KY.COLLAB_LINE = 'ORIENTAL × IIT (BHU)';
  KY.FEST_NAME = 'KASHIYATRA ’27';
  KY.EVENT_TITLE = 'ORIENTAL × IIT (BHU) KASHIYATRA ’27';
  KY.PAGEANT_TITLE = 'MR. & MISS ORIENTAL';
  KY.SHOW_LINE = 'FASHION SHOW · SEASON 2';

  // 7-Phase Show Flow
  KY.PHASES = [
    { id: 1, key: 'opening', label: '1 · Opening', fullLabel: 'Phase 1 — Opening & Teaser', scenes: [0, 1] },
    { id: 2, key: 'guests', label: '2 · Guests', fullLabel: 'Phase 2 — Special Guests', scenes: [2, 3, 4] },
    { id: 3, key: 'individual', label: '3 · Individual', fullLabel: 'Phase 3 — Individual Round', scenes: [5, 6, 7] },
    { id: 4, key: 'couple', label: '4 · Couple', fullLabel: 'Phase 4 — Couple Round', scenes: [8, 9, 10] },
    { id: 5, key: 'formqa', label: '5 · Form & Q&A', fullLabel: 'Phase 5 — Formation & Q&A', scenes: [11, 12] },
    { id: 6, key: 'awards', label: '6 · Awards', fullLabel: 'Phase 6 — Individual Awards', scenes: [13, 14, 15, 16, 17, 18] },
    { id: 7, key: 'finale', label: '7 · Finale', fullLabel: 'Phase 7 — Thank You Finale & Ambient', scenes: [19, 20] }
  ];

  // 21 Directly Selectable Scenes
  KY.SCENES = [
    { id: 0, phase: 1, key: 'OpeningReveal', short: 'Opening Reveal', name: 'Opening / Event Reveal', shortcut: '1' },
    { id: 1, phase: 1, key: 'Teaser', short: 'Teaser', name: 'Phase 1 — Teaser Slide', shortcut: '2' },
    { id: 2, phase: 2, key: 'Guest1', short: 'Guest 1', name: 'Special Guest 1', shortcut: '3', guestIndex: 0 },
    { id: 3, phase: 2, key: 'Guest2', short: 'Guest 2', name: 'Special Guest 2', shortcut: '4', guestIndex: 1 },
    { id: 4, phase: 2, key: 'BothGuests', short: 'Both Guests', name: 'Special Guests — Both Together', shortcut: '5', isBothGuests: true },
    { id: 5, phase: 3, key: 'IndTraditional', short: 'Ind · Traditional', name: 'Individual — Traditional', shortcut: '6' },
    { id: 6, phase: 3, key: 'IndBollywood', short: 'Ind · Bollywood', name: 'Individual — Bollywood', shortcut: '7' },
    { id: 7, phase: 3, key: 'IndEchoes', short: 'Ind · Echoes', name: 'Individual — Echoes of the Past', shortcut: '8' },
    { id: 8, phase: 4, key: 'CplTraditional', short: 'Couple · Traditional', name: 'Couple — Traditional', shortcut: '9' },
    { id: 9, phase: 4, key: 'CplBollywood', short: 'Couple · Bollywood', name: 'Couple — Bollywood', shortcut: '0' },
    { id: 10, phase: 4, key: 'CplEchoes', short: 'Couple · Echoes', name: 'Couple — Echoes of the Past', shortcut: '-' },
    { id: 11, phase: 5, key: 'FormationRound', short: 'Formation', name: 'Formation Round (Group Walk)', shortcut: '=' },
    { id: 12, phase: 5, key: 'Questionnaire', short: 'Q&A', name: 'Questionnaire Round (Q&A)', shortcut: '' },
    { id: 13, phase: 6, key: 'AwardMrOriental', short: 'Mr. Oriental', name: 'Award — Mr. Oriental', awardIndex: 0 },
    { id: 14, phase: 6, key: 'AwardMissOriental', short: 'Miss Oriental', name: 'Award — Miss Oriental', awardIndex: 1 },
    { id: 15, phase: 6, key: 'AwardBestSmile', short: 'Best Smile', name: 'Award — Best Smile', awardIndex: 2 },
    { id: 16, phase: 6, key: 'AwardWalkOfFame', short: 'Walk of Fame', name: 'Award — Walk of Fame (Best Walk)', awardIndex: 3 },
    { id: 17, phase: 6, key: 'AwardBestAttire', short: 'Best Attire', name: 'Award — Best Attire', awardIndex: 4 },
    { id: 18, phase: 6, key: 'AwardMostConfident', short: 'Most Confident', name: 'Award — Most Confident', awardIndex: 5 },
    { id: 19, phase: 7, key: 'GrandFinale', short: 'Thank You Finale', name: 'Grand Thank-You Finale', shortcut: '' },
    { id: 20, phase: 7, key: 'Ambient', short: 'Ambient / Hold', name: 'Ambient / Intermission Hold', shortcut: '' }
  ];

  // Palette Tokens: Vivid Opening/Finale + Dark Low-Luminance Stage Grounds (Phases 2-6)
  KY.PALETTE = {
    // Dark Low-Luminance Stage Grounds
    charcoalDeep: '#111015',
    inkStage: '#09090d',
    oxbloodDark: '#230b10',
    burgundyDark: '#1f0a13',
    plumMutedDark: '#1c0d18',
    forestDeep: '#0c1b17',
    tealDark: '#0a1a1f',
    umberDark: '#1c120c',

    // Controlled Subdued Stage Highlights (Low Spill)
    copperMuted: '#bf8240',
    zariMuted: '#c9a867',
    tealSubdued: '#2b858b',
    roseLow: '#a84a6e',
    vermilionMuted: '#b84239',
    ochreMuted: '#b57b3d',
    dustyRoseMuted: '#a46962',

    // Opening / Finale / Crisp Typography
    pomegranate: '#8f172b',
    sindoor: '#c8232c',
    vermilion: '#d84537',
    marigold: '#e59a24',
    sunlitSaffron: '#f4c059',
    peacockTeal: '#0d6870',
    turquoise: '#22969c',
    raniPink: '#c4276a',
    copper: '#cf8738',
    antiqueZari: '#e4c17a',
    warmIvory: '#f6efe3',
    sandIvory: '#dfd0ba'
  };

  // Opening-Only Oriental Logo (Transparent PNG derivative preserving internal white crest details)
  KY.LOGO_DEFS = [
    {
      id: 'oriental',
      label: 'Oriental Logo (Opening Only)',
      defaultSrc: 'assets/logos/oriental-logo-transparent.png',
      defaultFilename: 'oriental-logo-transparent.png',
      fallbackWordmark: 'ORIENTAL'
    }
  ];

  const AWARD_DEFS = [
    { id: 0, title: 'Mr. Oriental', subtitle: 'TITLE HONOUR' },
    { id: 1, title: 'Miss Oriental', subtitle: 'TITLE HONOUR' },
    { id: 2, title: 'Best Smile', subtitle: 'RADIANCE & WARMTH' },
    { id: 3, title: 'Walk of Fame (Best Walk)', subtitle: 'RUNWAY POISE & RHYTHM' },
    { id: 4, title: 'Best Attire', subtitle: 'TEXTILE & COUTURE CRAFT' },
    { id: 5, title: 'Most Confident', subtitle: 'STAGE PRESENCE' }
  ];

  function createLogoSlot(def) {
    return {
      id: def.id,
      label: def.label,
      defaultSrc: def.defaultSrc,
      img: null,
      dataUrl: null,
      filename: def.defaultFilename,
      width: 0,
      height: 0,
      isDefault: true,
      removed: false,
      scale: 1.0,
      offsetX: 0,
      offsetY: 0
    };
  }

  function createEmptyGuest(idx) {
    return {
      id: idx,
      name: '',
      role: '',
      affiliation: '',
      description: '',
      portrait: null, // { img, dataUrl, filename, width, height }
      portraitVersion: 0,
      visible: true,
      showOnCombined: true,
      updatedAt: 0
    };
  }

  function createAwardState(def) {
    return {
      id: def.id,
      title: def.title,
      subtitle: def.subtitle,
      draftName: '', // Operator-only; scenes.js NEVER reads draftName
      revealedName: '',
      isRevealed: false,
      revealedAt: 0,
      celebrateActive: false,
      showIcon: true
    };
  }

  KY.state = {
    currentScene: 0,
    prevScene: 0,
    sceneChangeNonce: 0,
    isTransitioning: false,
    transitionStart: 0,
    transitionDuration: 850,
    sceneEnteredAt: 0,
    openingSkipToHold: false,
    teaserHeadline: 'STATEMENT',
    teaserHeadlineUpdatedAt: 0,
    teaserAutoReplay: { enabled: false, intervalSec: 8, nextAt: 0 },
    emergencyCutMode: false,

    // Display & 18:9 LED mapping
    previewMode: '16:9',
    mappingMode: 'fit',
    brightness: 0.9,
    showSafeZone: false,
    safeClearancePct: 36,
    calmMotion: false,

    // Optional blank-by-default metadata
    eventDate: '',
    eventVenue: '',
    formationSupportCopy: '',

    // Opening-only Oriental logo
    logos: {
      oriental: createLogoSlot(KY.LOGO_DEFS[0])
    },
    logoFallbackMode: 'wordmark',

    // Phase 2: Two independent guest profiles
    guests: [createEmptyGuest(0), createEmptyGuest(1)],

    // Phase 5: Single Inclusive Q&A Timer
    qaTimer: { preset: 45, remaining: 45, running: false, endTime: 0, expired: false, showTimer: true },

    // Phase 6: Six independent Award slides
    awards: AWARD_DEFS.map(createAwardState),

    outputStatus: 'disconnected',
    dockHidden: false,
    activeDrawer: null,
    clearAwardsConfirmPending: false,
    isRecording: false,
    recordingMode: null
  };

  KY.resetGuestSlot = function resetGuestSlot(idx) {
    const prevVer = KY.state.guests[idx] ? KY.state.guests[idx].portraitVersion : 0;
    const fresh = createEmptyGuest(idx);
    fresh.portraitVersion = prevVer + 1;
    KY.state.guests[idx] = fresh;
  };

  KY.clearAllWinnerData = function clearAllWinnerData() {
    for (let i = 0; i < KY.state.awards.length; i++) {
      const a = KY.state.awards[i];
      a.draftName = '';
      a.revealedName = '';
      a.isRevealed = false;
      a.revealedAt = 0;
      a.celebrateActive = false;
    }
    KY.state.clearAwardsConfirmPending = false;
  };

  const PREF_KEY = 'ky27_stage_studio_prefs_v4';

  KY.loadPreferences = function loadPreferences() {
    try {
      const raw = global.localStorage.getItem(PREF_KEY);
      if (!raw) return;
      const p = JSON.parse(raw);
      if (typeof p.brightness === 'number' && p.brightness >= 0.25 && p.brightness <= 1) KY.state.brightness = p.brightness;
      if (p.mappingMode === 'fit' || p.mappingMode === 'fill' || p.mappingMode === 'stretch') KY.state.mappingMode = p.mappingMode;
      if (p.previewMode === '16:9' || p.previewMode === '18:9') KY.state.previewMode = p.previewMode;
      if (typeof p.safeClearancePct === 'number' && p.safeClearancePct >= 20 && p.safeClearancePct <= 55) {
        KY.state.safeClearancePct = Math.round(p.safeClearancePct);
      }
      if (typeof p.calmMotion === 'boolean') KY.state.calmMotion = p.calmMotion;
      if (p.logoFallbackMode === 'wordmark' || p.logoFallbackMode === 'placeholder') KY.state.logoFallbackMode = p.logoFallbackMode;
    } catch (_) {}
  };

  KY.savePreferences = function savePreferences() {
    try {
      const s = KY.state;
      global.localStorage.setItem(
        PREF_KEY,
        JSON.stringify({
          brightness: s.brightness,
          mappingMode: s.mappingMode,
          previewMode: s.previewMode,
          safeClearancePct: s.safeClearancePct,
          calmMotion: s.calmMotion,
          logoFallbackMode: s.logoFallbackMode
        })
      );
    } catch (_) {}
  };
})(window);
