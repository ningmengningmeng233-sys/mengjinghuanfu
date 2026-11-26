// DreamSkin Prism — Cross-Platform Obsidian Optical & Pixel Companion Runtime Orchestrator
// Bridges Obsidian Prism's real frontend engines (motion-engine, prism-rim-canvas, ripple-core,
// dual-mascot-rig, smooth-caret) onto ANY desktop AI client (DSH NEXT, Antigravity, Cherry,
// Codex, ZCode, Kiro, Windsurf, Qoder, OpenCode, WorkBuddy, T3Code, VS Code, etc.).
// License: GPL-3.0-only (preserves full attribution to RMvdesi/obsidian-prism & 0DNANCY/agy-claude-style).
(function (root) {
  'use strict';
  var G = root || (typeof globalThis !== 'undefined' ? globalThis : window);
  if (!G || !G.document) return;
  var D = G.document;

  var OPTICAL_STYLE_ID = 'dreamskin-optical-suite-css';
  var MASCOT_STAGE_ATTR = 'data-dreamskin-mascot-stage';
  var RIPPLE_HOST_ATTR = 'data-dreamskin-ripple-host';
  var FALLBACK_ANCHOR_ID = 'dreamskin-mascot-fallback-anchor';

  var COMPOSER_SELECTORS = [
    '[data-composer-card]',
    '.surface-composer-card',
    '[data-testid="agent-input-box"]',
    '#inputbar',
    '.inputbar-container',
    '.composer-card',
    'form:has(textarea)',
  ];

  var MAIN_STAGE_SELECTORS = [
    '[data-slot="main"]',
    '.agy-home',
    '[data-main-content-body]',
    '#content-container',
    'main',
  ];

  var MIRROR_CARD_SELECTORS = [
    '.dsh-quota-card',
    '[data-prism-mirror-card]',
    '[data-testid="step-plan"]',
  ];

  // Map DreamSkin's 8 color schemes & companion styles to Obsidian Prism's native optical parameters
  function resolvePaletteAttr(scheme) {
    if (scheme === 'warm-carbon' || scheme === 'gruvbox' || scheme === 'rose-pine') return 'warm';
    if (scheme === 'host-native') return 'host';
    return 'obsidian';
  }

  function resolveAccentAttr(cfg) {
    var rim = cfg && (cfg.rimTone || cfg.accentMode);
    if (rim === 'cobalt' || rim === 'iris' || rim === 'amber' || rim === 'mono') return rim;
    return 'follow';
  }

  function resolveMascotConfig(cfg, appId) {
    var style = String((cfg && (cfg.mascotSpec || cfg.companionStyle)) || 'minis').trim().toLowerCase();
    var defaultCamp = appId === 'dsh' ? 'deepseek' : appId === 'codex' ? 'gpt' : 'claude';
    switch (style) {
      case 'off':
        return { mascot: 'off', camp: defaultCamp, miniPileEnabled: false };
      case 'quad-minis':
      case 'all':
        return { mascot: 'quad-minis', camp: defaultCamp, miniPileEnabled: true };
      case 'quad':
        return { mascot: 'quad', camp: defaultCamp, miniPileEnabled: false };
      case 'minis':
      case 'stack':
        return { mascot: 'minis', camp: defaultCamp, miniPileEnabled: true };
      case 'whale':
      case 'deepy':
        return { mascot: 'r:w1,k1+m', camp: 'deepseek', miniPileEnabled: true };
      case 'dragon':
        return { mascot: 'r:d1,c1+m', camp: 'gpt', miniPileEnabled: true };
      case 'clawd':
        // Classic Clawd + Neko + 3 mini crabs stack (signature companions.webp aesthetic)
        return { mascot: 'minis', camp: 'claude', miniPileEnabled: true };
      case 'dual':
        return { mascot: 'crab', camp: 'claude', miniPileEnabled: false };
      case 'neko':
        return { mascot: 'r:k1', camp: 'gemini', miniPileEnabled: false };
      case 'crabs':
        return { mascot: 'r:c1+m', camp: 'claude', miniPileEnabled: true };
      case 'orb':
        return { mascot: 'r:w1,k1', camp: 'deepseek', miniPileEnabled: false };
      default:
        if (style.indexOf('r:') === 0) {
          return { mascot: style, camp: defaultCamp, miniPileEnabled: style.indexOf('+m') >= 0 };
        }
        return { mascot: 'minis', camp: defaultCamp, miniPileEnabled: true };
    }
  }

  function buildOpticalCss() {
    return [
      '/* DreamSkin Prism — Cross-Platform Obsidian Optical Design System (GPL-3.0-only) */',
      'html[data-ag-cs-style="1"] {',
      '  --ag-ease-out: cubic-bezier(.16,1,.3,1);',
      '  --ag-ease-spring: cubic-bezier(.34,1.4,.64,1);',
      '  --ag-cs-r-sm: 4px; --ag-cs-r-md: 8px; --ag-cs-r-lg: 14px; --ag-cs-r-pill: 999px;',
      '  --ag-prism-cobalt: #4285F4; --ag-prism-iris: #9B72CB; --ag-prism-coral: #EA4335; --ag-prism-amber: #FBBC04;',
      '  --ag-ambient-mul: 1; --ag-accent-prism-mul: 1;',
      '  --ag-prism-strength: calc(var(--ag-ambient-mul, 1) * var(--ag-accent-prism-mul, 1));',
      '  --_lm: 1;',
      '  --ag-cs-specular: rgba(255,255,255,.095);',
      '  --ag-cs-accent: #669DF6;',
      '  --ag-cs-ripple-ink: #92949C;',
      '  --ag-cs-ripple-wave: #D6DAE4;',
      '  --ag-cs-sb-bar: linear-gradient(#5CC6FC 0%, #3186FF 100%);',
      '  --ag-cs-sb-glow: 0 0 8px rgba(92,198,252,.45);',
      '  --ag-cs-composer-shadow: 0 1px 2px rgba(0,0,0,.44), 0 8px 20px -6px rgba(0,0,0,.48), 0 22px 48px -14px rgba(0,0,0,.62);',
      '}',
      'html[data-ag-cs-style="1"][data-ag-cs-palette="obsidian"][data-ag-cs-theme="light"] {',
      '  --ag-cs-specular: rgba(255,255,255,.94);',
      '  --ag-cs-accent: #2563EB;',
      '  --ag-cs-ripple-ink: #556682;',
      '  --ag-cs-ripple-wave: #2563EB;',
      '  --ag-cs-sb-bar: linear-gradient(#2563EB 0%, #4F46E5 100%);',
      '  --ag-cs-sb-glow: 0 0 7px rgba(37,99,235,.36);',
      '  --ag-cs-composer-shadow: 0 1px 3px rgba(15,23,42,.06), 0 12px 30px -6px rgba(30,58,138,.11), 0 0 0 1px rgba(15,23,42,.08);',
      '}',
      'html[data-ag-cs-style="1"][data-ag-cs-palette="warm"][data-ag-cs-theme="dark"] {',
      '  --ag-cs-accent: #D97757;',
      '  --ag-cs-ripple-ink: #B4AEA2;',
      '  --ag-cs-ripple-wave: #D97757;',
      '  --ag-cs-sb-bar: linear-gradient(#F0A37E 0%, #D97757 100%);',
      '  --ag-cs-sb-glow: 0 0 7px rgba(217,119,87,.44);',
      '  --ag-cs-composer-shadow: 0 1px 2px rgba(0,0,0,.44), 0 10px 28px -6px rgba(0,0,0,.52);',
      '}',
      'html[data-ag-cs-style="1"][data-ag-cs-palette="warm"][data-ag-cs-theme="light"] {',
      '  --ag-cs-specular: rgba(255,255,255,.94);',
      '  --ag-cs-accent: #C25934;',
      '  --ag-cs-ripple-ink: #665C4E;',
      '  --ag-cs-ripple-wave: #C25934;',
      '  --ag-cs-sb-bar: linear-gradient(#D97757 0%, #B54D28 100%);',
      '  --ag-cs-sb-glow: 0 0 7px rgba(194,89,52,.34);',
      '  --ag-cs-composer-shadow: 0 1px 3px rgba(42,32,20,.06), 0 10px 26px -6px rgba(68,52,32,.10), 0 0 0 1px rgba(42,32,20,.075);',
      '}',
      'html[data-ag-cs-style="1"][data-ag-cs-accent="cobalt"] { --ag-cs-accent: #669DF6; --ag-cs-ripple-wave: #669DF6; }',
      'html[data-ag-cs-style="1"][data-ag-cs-accent="iris"] { --ag-cs-accent: #A58AF8; --ag-cs-ripple-wave: #A58AF8; }',
      'html[data-ag-cs-style="1"][data-ag-cs-accent="amber"] { --ag-cs-accent: #F2B84B; --ag-cs-ripple-wave: #F2B84B; }',
      'html[data-ag-cs-style="1"][data-ag-cs-accent="mono"] { --ag-accent-prism-mul: .42; --ag-cs-accent: #CBD5E1; --ag-cs-ripple-wave: #CBD5E1; }',
      'html[data-ag-cs-style="1"][data-ag-cs-ambient="0"] { --ag-ambient-mul: 0; --ag-prism-strength: 0; }',
      'html[data-ag-cs-style="1"][data-ag-cs-ambient="0.35"] { --ag-ambient-mul: .45; }',
      'html[data-ag-cs-style="1"][data-ag-cs-ambient="0.7"] { --ag-ambient-mul: .78; }',
      '',
      '/* Horizon Brand Glow + Interactive Character Matrix Ripple Field */',
      '.ag-cs-ripple-host {',
      '  position: absolute !important; inset: 0 !important; z-index: 0 !important;',
      '  overflow: hidden !important; pointer-events: none !important;',
      '  border-radius: inherit;',
      '  transition: opacity 280ms ease;',
      '}',
      '.ag-cs-brand-glow {',
      '  position: absolute !important; inset: 0 !important; width: 100% !important; height: 100% !important;',
      '  display: block !important; pointer-events: none !important; z-index: 0 !important;',
      '}',
      '.ag-cs-ripple-canvas {',
      '  position: relative !important; display: block !important; pointer-events: none !important; z-index: 1 !important;',
      '}',
      '[data-dreamskin-ripple-parent="1"] {',
      '  position: relative !important; isolation: isolate !important;',
      '}',
      '[data-dreamskin-ripple-parent="1"] > :not(.ag-cs-ripple-host) {',
      '  position: relative; z-index: 1;',
      '}',
      '',
      '/* 300Hz GPU Canvas Prism Rim Light Layer */',
      '[data-ag-cs-prism-box="1"] {',
      '  position: relative !important;',
      '}',
      '.surface-composer-card[data-ag-cs-prism-box="1"], [data-composer-card][data-ag-cs-prism-box="1"] {',
      '  overflow: visible !important;',
      '  box-shadow: inset 0 1px 0 var(--ag-cs-specular), var(--ag-cs-composer-shadow) !important;',
      '}',
      '.surface-composer-card > .ag-cs-prism-rim-cv, [data-composer-card] > .ag-cs-prism-rim-cv, [data-ag-cs-prism-box="1"] > .ag-cs-prism-rim-cv {',
      '  position: absolute !important; inset: -1px !important;',
      '  width: calc(100% + 2px) !important; height: calc(100% + 2px) !important;',
      '  box-sizing: border-box !important; border-radius: inherit !important;',
      '  pointer-events: none !important; z-index: 7 !important;',
      '  opacity: calc(var(--ag-prism-strength, 1) * var(--_lm, 1));',
      '  transition: opacity 220ms ease;',
      '}',
      '[data-ag-cs-prism-mirror="1"] > .ag-cs-prism-rim-cv {',
      '  inset: 0 !important; width: 100% !important; height: 100% !important; z-index: 4 !important;',
      '}',
      '',
      '/* Authentic Obsidian Prism Dual/Quad + Mini-Crab Stacking Mascot Stage */',
      '.ag-cs-crab.ag-cs-dual-stage, .ag-cs-dual-stage {',
      '  position: absolute !important; left: 0; right: 0; width: auto;',
      '  bottom: calc(100% - 9px); height: 84px; z-index: 26;',
      '  visibility: visible; pointer-events: none; user-select: none; overflow: visible;',
      '}',
      '.ag-cs-dual-stage .ag-v2-mascot-actor {',
      '  position: absolute; left: 0; bottom: 0; width: 96px; height: 84px;',
      '  pointer-events: auto; cursor: grab; touch-action: none;',
      '  transition: transform 220ms cubic-bezier(.22,1,.36,1); outline: none;',
      '}',
      '.ag-cs-dual-stage .ag-v2-mascot-actor::after {',
      '  content: ""; position: absolute; left: 50%; bottom: 5px; width: 44px; height: 8px;',
      '  transform: translateX(-50%); border-radius: 999px;',
      '  background: radial-gradient(50% 50% at 50% 50%, rgba(0,0,0,.42) 0%, rgba(0,0,0,.16) 58%, transparent);',
      '  pointer-events: none; z-index: 0;',
      '}',
      'html[data-ag-cs-theme="light"] .ag-cs-dual-stage .ag-v2-mascot-actor::after {',
      '  background: radial-gradient(50% 50% at 50% 50%, rgba(15,23,42,.22) 0%, rgba(15,23,42,.08) 58%, transparent);',
      '}',
      '.ag-cs-dual-stage .ag-v2-mascot-actor:active, .ag-cs-dual-stage .ag-v2-mascot-actor[data-direct="1"] {',
      '  transition: none !important; will-change: transform;',
      '}',
      '.ag-cs-dual-stage .ag-v2-mascot-actor:active, .ag-cs-dual-stage .ag-v2-mascot-actor[data-dragging="1"] {',
      '  cursor: grabbing !important;',
      '}',
      '.ag-cs-dual-stage .ag-v2-mascot-canvas {',
      '  position: relative; z-index: 1; width: 96px; height: 84px; display: block;',
      '  image-rendering: pixelated; pointer-events: none;',
      '}',
      '.ag-cs-dual-stage .ag-v2-mini-pile {',
      '  position: absolute; left: 12px; bottom: 1px; height: 32px;',
      '  display: none; align-items: flex-end; pointer-events: none; z-index: 20;',
      '}',
      '.ag-cs-dual-stage .ag-v2-mini-crab-canvas {',
      '  position: absolute; left: 0; bottom: 0; width: 40px; height: 32px;',
      '  image-rendering: pixelated; pointer-events: auto; cursor: grab;',
      '  transition: transform 160ms steps(2,end);',
      '}',
      '.ag-cs-dual-stage .ag-v2-mini-crab-canvas:active, .ag-cs-dual-stage .ag-v2-mini-crab-canvas[data-direct="1"] {',
      '  transition: none !important; will-change: transform;',
      '}',
      '.ag-cs-dual-stage .ag-v2-mini-crab-canvas:active, .ag-cs-dual-stage .ag-v2-mini-crab-canvas[data-dragging="1"] {',
      '  cursor: grabbing !important;',
      '}',
      '#' + FALLBACK_ANCHOR_ID + ' {',
      '  position: fixed; left: 50%; bottom: 10px; transform: translateX(-50%);',
      '  width: min(560px, 72vw); height: 2px; z-index: 2147483000; pointer-events: none; overflow: visible;',
      '}',
      '',
      '/* Smooth Fluid Typing Caret */',
      '.ag-cs-smooth-caret {',
      '  position: absolute; top: 0; left: 0; width: 2px; height: 20px; border-radius: 1px;',
      '  background: var(--ag-cs-accent, #669DF6);',
      '  box-shadow: 0 0 8px color-mix(in srgb, var(--ag-cs-accent, #669DF6) 62%, transparent);',
      '  pointer-events: none; z-index: 12; opacity: 0; visibility: hidden;',
      '  transition: transform 55ms cubic-bezier(.22,1,.36,1), opacity 70ms ease;',
      '}',
      '.ag-cs-smooth-caret[data-ag-cs-caret-visible="1"] {',
      '  opacity: 1; visibility: visible; will-change: transform;',
      '  animation: ag-cs-caret-blink 1.05s step-end infinite;',
      '}',
      '.ag-cs-smooth-caret[data-ag-cs-caret-visible="1"][data-ag-cs-caret-typing="1"] {',
      '  animation: none; opacity: 1;',
      '}',
      '[contenteditable="true"][data-ag-cs-smooth-caret="1"] { caret-color: transparent !important; }',
      '@keyframes ag-cs-caret-blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }',
      '',
      '/* Smoked Obsidian Sidebar Active Indicator Bar (DSH + Cross-Platform) */',
      'html[data-ag-cs-style="1"][data-prism-optical-facet="on"] [data-row-key^="session:"][aria-selected="true"],',
      'html[data-ag-cs-style="1"][data-prism-optical-facet="on"] [data-row-key^="session:"][data-selected="true"] {',
      '  position: relative !important;',
      '}',
      'html[data-ag-cs-style="1"][data-prism-optical-facet="on"] [data-row-key^="session:"][aria-selected="true"]::after,',
      'html[data-ag-cs-style="1"][data-prism-optical-facet="on"] [data-row-key^="session:"][data-selected="true"]::after {',
      '  content: ""; position: absolute; left: 4px; top: 8px; bottom: 8px; width: 2.5px; border-radius: 999px;',
      '  background: var(--ag-cs-sb-bar); box-shadow: var(--ag-cs-sb-glow); pointer-events: none;',
      '}',
      'html[data-ag-cs-style="1"][data-ag-cs-motion="off"] * {',
      '  transition-duration: 0.01ms !important; animation-duration: 0.01ms !important;',
      '}',
    ].join('\n');
  }

  // In-memory storage adapter for dual-mascot-rig (satisfies zero-host-storage privacy contract)
  var memoryStoreMap = Object.create(null);
  var memoryStorage = {
    getItem: function (k) { return Object.prototype.hasOwnProperty.call(memoryStoreMap, k) ? memoryStoreMap[k] : null; },
    setItem: function (k, v) { memoryStoreMap[k] = String(v); },
    removeItem: function (k) { delete memoryStoreMap[k]; },
  };

  function setAttrIfChanged(el, k, v) {
    if (!el || !el.setAttribute) return;
    if (el.getAttribute(k) !== String(v)) el.setAttribute(k, String(v));
  }

  function queryFirst(selectors) {
    for (var i = 0; i < selectors.length; i += 1) {
      try {
        var found = D.querySelector(selectors[i]);
        if (found) return found;
      } catch (_) {}
    }
    return null;
  }

  function createOpticalSuiteController() {
    var destroyed = false;
    var active = false;
    var lastPayload = null;
    var isDark = true;
    var motionTier = 'ultra';
    var ambientScale = 1;
    var accentTone = 'follow';
    var paletteKey = 'obsidian';

    var rimCtl = null;
    var rimPointerBound = false;
    var userMovedPointer = false;
    var idleRimTimer = 0;

    var mascotRig = null;
    var mascotStageEl = null;
    var mascotHostEl = null;
    var mascotSig = '';
    var inputCleanup = null;

    var motionBinding = null;
    var caretCtl = null;
    var caretBoundCleanups = [];

    var rippleHostEl = null;
    var rippleParentEl = null;
    var rippleGlow = null;
    var rippleField = null;
    var rippleWaves = null;
    var rippleCanvas = null;
    var rippleGlowCanvas = null;
    var rippleRaf = 0;
    var rippleRo = null;
    var rippleCleanups = [];
    var rippleState = {
      width: 0,
      height: 0,
      dpr: 1,
      aura: { x: 0, y: 0, active: false },
      lastMoveAt: 0,
      prevMs: 0,
      lx: null,
      ly: null,
      carry: 0,
      opacity: 1,
    };

    var domRescanTimer = 0;

    function ensureOpticalStyle() {
      var head = D.head || D.documentElement;
      if (!head) return;
      var el = D.getElementById(OPTICAL_STYLE_ID);
      if (!el) {
        el = D.createElement('style');
        el.id = OPTICAL_STYLE_ID;
        head.appendChild(el);
      }
      var css = buildOpticalCss();
      if (el.textContent !== css) el.textContent = css;
    }

    function removeOpticalStyle() {
      var el = D.getElementById(OPTICAL_STYLE_ID);
      if (el && el.parentNode) el.parentNode.removeChild(el);
    }

    // ── 1. Prism Rim 300Hz GPU Canvas Controller ────────────────────────────
    var onGlobalPointerMove = function (ev) {
      if (!rimCtl) return;
      userMovedPointer = true;
      rimCtl.onPointerMove(ev);
    };

    function tagPrismBoxes(enable) {
      var composer = queryFirst(COMPOSER_SELECTORS);
      var mirrors = [];
      for (var i = 0; i < MIRROR_CARD_SELECTORS.length; i += 1) {
        try {
          var found = D.querySelectorAll(MIRROR_CARD_SELECTORS[i]);
          for (var j = 0; j < found.length; j += 1) mirrors.push(found[j]);
        } catch (_) {}
      }

      if (!enable) {
        var tagged = D.querySelectorAll('[data-dreamskin-prism-tagged="1"]');
        for (var k = 0; k < tagged.length; k += 1) {
          tagged[k].removeAttribute('data-ag-cs-prism-box');
          tagged[k].removeAttribute('data-ag-cs-prism-mirror');
          tagged[k].removeAttribute('data-dreamskin-prism-tagged');
        }
        return null;
      }

      if (composer) {
        setAttrIfChanged(composer, 'data-ag-cs-prism-box', '1');
        setAttrIfChanged(composer, 'data-dreamskin-prism-tagged', '1');
        if (composer.classList && !composer.classList.contains('surface-composer-card')) {
          composer.classList.add('surface-composer-card');
          setAttrIfChanged(composer, 'data-dreamskin-added-composer-cls', '1');
        }
      }
      for (var m = 0; m < mirrors.length; m += 1) {
        setAttrIfChanged(mirrors[m], 'data-ag-cs-prism-box', '1');
        setAttrIfChanged(mirrors[m], 'data-ag-cs-prism-mirror', '1');
        setAttrIfChanged(mirrors[m], 'data-dreamskin-prism-tagged', '1');
      }
      return composer;
    }

    function seedAmbientComposerRim(composer) {
      if (!rimCtl || !composer || userMovedPointer) return;
      try {
        var r = composer.getBoundingClientRect();
        if (r && r.width > 40 && r.height > 20) {
          // Gently illuminate the upper-center prism rim so the jewel-like refraction is immediately visible
          rimCtl.onPointerMove({ clientX: r.left + r.width * 0.44, clientY: r.top + 4 });
        }
      } catch (_) {}
    }

    function teardownRim() {
      if (idleRimTimer) { clearTimeout(idleRimTimer); idleRimTimer = 0; }
      if (rimPointerBound) {
        G.removeEventListener('pointermove', onGlobalPointerMove);
        rimPointerBound = false;
      }
      if (rimCtl) {
        try { rimCtl.teardown(); } catch (_) {}
        rimCtl = null;
      }
      tagPrismBoxes(false);
    }

    function syncRim(enable) {
      var mod = G.__agPrismRimCanvas;
      if (!enable || !mod || typeof mod.createPrismRimCanvasController !== 'function') {
        teardownRim();
        return;
      }
      var composer = tagPrismBoxes(true);
      if (!rimCtl) {
        rimCtl = mod.createPrismRimCanvasController({
          isDestroyed: function () { return destroyed || !active; },
          isDarkTheme: function () { return isDark; },
          motionReduced: function () { return motionTier === 'off'; },
          getMinFrameGapMs: function () { return 0; },
          getAmbientIntensity: function () { return ambientScale; },
          getAccentTone: function () { return accentTone; },
          canMountRealCanvas: function (el) { return Boolean(el && el.isConnected !== false); },
          setAttrIfChanged: setAttrIfChanged,
          runGuardedMut: function (fn) { try { fn(); } catch (_) {} },
          getActiveCrystalTrack: function () { return null; },
          setCrystalPointerClient: null,
          onPointerActivity: function () {
            try { if (mascotRig && mascotRig.markActivity) mascotRig.markActivity(); } catch (_) {}
          },
          onComposerRimUpdate: function (info) {
            try { if (mascotRig && mascotRig.setRimLight) mascotRig.setRimLight(info); } catch (_) {}
          },
        });
      }
      if (!rimPointerBound) {
        G.addEventListener('pointermove', onGlobalPointerMove, { passive: true });
        rimPointerBound = true;
      }
      rimCtl.markDirty();
      rimCtl.invalidateMetrics();
      if (!userMovedPointer && composer) {
        if (idleRimTimer) clearTimeout(idleRimTimer);
        idleRimTimer = setTimeout(function () {
          idleRimTimer = 0;
          seedAmbientComposerRim(composer);
        }, 120);
      }
    }

    // ── 2. Real Obsidian Prism Pixel Mascot Stage (dual-mascot-rig.js) ──────
    function unbindComposerInput() {
      if (inputCleanup) {
        try { inputCleanup(); } catch (_) {}
        inputCleanup = null;
      }
    }

    function bindComposerInput(host) {
      unbindComposerInput();
      if (!host) return;
      var input = host.querySelector('textarea, [data-composer-input], [contenteditable="true"], input[type="text"]');
      if (!input) return;
      var onInput = function () {
        if (!mascotRig || !mascotRig.onUserType) return;
        var val = typeof input.value === 'string' ? input.value : (input.textContent || '');
        try { mascotRig.onUserType(val); } catch (_) {}
      };
      input.addEventListener('input', onInput, { passive: true });
      inputCleanup = function () {
        try { input.removeEventListener('input', onInput); } catch (_) {}
      };
    }

    function teardownMascot() {
      unbindComposerInput();
      if (mascotRig) {
        try { mascotRig.dispose(); } catch (_) {}
        mascotRig = null;
      }
      if (mascotStageEl && mascotStageEl.parentNode) {
        mascotStageEl.parentNode.removeChild(mascotStageEl);
      }
      var fallback = D.getElementById(FALLBACK_ANCHOR_ID);
      if (fallback && fallback.parentNode) fallback.parentNode.removeChild(fallback);
      mascotStageEl = null;
      mascotHostEl = null;
      mascotSig = '';
      if (D.documentElement) D.documentElement.removeAttribute('data-ag-cs-has-crab');
    }

    function resolveMascotAnchor() {
      var composer = queryFirst(COMPOSER_SELECTORS);
      if (composer) return { host: composer, isFallback: false };
      if (!D.body) return null;
      var fb = D.getElementById(FALLBACK_ANCHOR_ID);
      if (!fb) {
        fb = D.createElement('div');
        fb.id = FALLBACK_ANCHOR_ID;
        D.body.appendChild(fb);
      }
      return { host: fb, isFallback: true };
    }

    function syncMascot(enable, cfg, appId) {
      var rigMod = G.__agDualMascotRig;
      var mCfg = resolveMascotConfig(cfg, appId);
      if (!enable || mCfg.mascot === 'off' || !rigMod || typeof rigMod.mountDualMascotStage !== 'function') {
        teardownMascot();
        return;
      }
      var anchor = resolveMascotAnchor();
      if (!anchor || !anchor.host) return;
      var targetHost = anchor.host;
      var nextSig = mCfg.mascot + '|' + mCfg.camp + '|' + (mCfg.miniPileEnabled ? '1' : '0');

      if (mascotRig && mascotHostEl === targetHost && mascotStageEl && mascotStageEl.isConnected) {
        if (mascotSig !== nextSig) {
          teardownMascot();
        } else {
          setAttrIfChanged(D.documentElement, 'data-ag-cs-has-crab', '1');
          return;
        }
      } else if (mascotRig) {
        teardownMascot();
      }

      if (!anchor.isFallback && targetHost.style) {
        var cs = typeof G.getComputedStyle === 'function' ? G.getComputedStyle(targetHost) : null;
        if (cs && cs.position === 'static') targetHost.style.position = 'relative';
        targetHost.style.overflow = 'visible';
      }

      var stage = D.createElement('div');
      stage.className = 'ag-cs-crab ag-cs-dual-stage';
      stage.setAttribute(MASCOT_STAGE_ATTR, '1');
      targetHost.insertBefore(stage, targetHost.firstChild);

      mascotHostEl = targetHost;
      mascotStageEl = stage;
      mascotSig = nextSig;
      setAttrIfChanged(D.documentElement, 'data-ag-cs-has-crab', '1');

      try {
        mascotRig = rigMod.mountDualMascotStage(stage, {
          mascot: mCfg.mascot,
          camp: mCfg.camp,
          miniPileEnabled: mCfg.miniPileEnabled,
          storage: memoryStorage,
          reducedMotion: motionTier === 'off',
        });
        bindComposerInput(targetHost);
        // Trigger a gentle initial rim reflection if rim is active
        if (!userMovedPointer) {
          try {
            mascotRig.setRimLight({
              active: true,
              localX: Math.round((targetHost.clientWidth || 560) * 0.44),
              strength: 0.72 * ambientScale,
              toneKey: accentTone === 'follow' ? (paletteKey === 'warm' ? 'warm' : 'default') : accentTone,
              dark: isDark,
            });
          } catch (_) {}
        }
      } catch (_) {
        teardownMascot();
      }
    }

    // ── 3. Horizon Brand Glow + Character Matrix Ripple Field (ripple-core.js) ──
    function teardownRipple() {
      if (rippleRaf && typeof G.cancelAnimationFrame === 'function') {
        G.cancelAnimationFrame(rippleRaf);
        rippleRaf = 0;
      }
      if (rippleRo) {
        try { rippleRo.disconnect(); } catch (_) {}
        rippleRo = null;
      }
      for (var i = 0; i < rippleCleanups.length; i += 1) {
        try { rippleCleanups[i](); } catch (_) {}
      }
      rippleCleanups = [];
      try { if (rippleField && rippleField.dispose) rippleField.dispose(true); } catch (_) {}
      try { if (rippleGlow && rippleGlow.dispose) rippleGlow.dispose(true); } catch (_) {}
      if (rippleHostEl && rippleHostEl.parentNode) {
        rippleHostEl.parentNode.removeChild(rippleHostEl);
      }
      if (rippleParentEl) {
        rippleParentEl.removeAttribute('data-dreamskin-ripple-parent');
      }
      rippleHostEl = null;
      rippleParentEl = null;
      rippleGlow = null;
      rippleField = null;
      rippleWaves = null;
      rippleCanvas = null;
      rippleGlowCanvas = null;
      rippleState.width = 0;
      rippleState.height = 0;
    }

    function resolveSpectrumName() {
      if (accentTone === 'cobalt' || accentTone === 'iris' || accentTone === 'amber' || accentTone === 'mono') return accentTone;
      return paletteKey === 'warm' ? 'warm' : 'default';
    }

    function syncRipple(enable, opacity) {
      var rc = G.__agPrismRipple;
      if (!enable || !rc || ambientScale <= 0.01) {
        teardownRipple();
        return;
      }
      var parent = queryFirst(MAIN_STAGE_SELECTORS) || D.body;
      if (!parent) return;

      rippleState.opacity = Math.max(0.15, Math.min(1, Number(opacity || 1)));

      if (rippleHostEl && rippleParentEl === parent && rippleHostEl.isConnected) {
        rippleHostEl.style.opacity = String(rippleState.opacity);
        if (rippleField && rippleField.invalidate) rippleField.invalidate();
        if (rippleGlow && rippleGlow.invalidate) rippleGlow.invalidate();
        return;
      }

      teardownRipple();
      rippleParentEl = parent;
      setAttrIfChanged(parent, 'data-dreamskin-ripple-parent', '1');

      var host = D.createElement('div');
      host.className = 'ag-cs-ripple-host';
      host.setAttribute(RIPPLE_HOST_ATTR, '1');
      host.setAttribute('aria-hidden', 'true');
      host.style.opacity = String(rippleState.opacity);

      var glowCv = D.createElement('canvas');
      glowCv.className = 'ag-cs-brand-glow';
      glowCv.setAttribute('aria-hidden', 'true');

      var fieldCv = D.createElement('canvas');
      fieldCv.className = 'ag-cs-ripple-canvas';
      fieldCv.setAttribute('aria-hidden', 'true');

      host.appendChild(glowCv);
      host.appendChild(fieldCv);
      parent.insertBefore(host, parent.firstChild);

      rippleHostEl = host;
      rippleGlowCanvas = glowCv;
      rippleCanvas = fieldCv;

      function layoutRipple() {
        if (!rippleParentEl || !rippleCanvas || !rippleGlowCanvas) return;
        var w = Math.max(120, rippleParentEl.clientWidth || G.innerWidth || 960);
        var h = Math.max(120, rippleParentEl.clientHeight || G.innerHeight || 680);
        var dpr = Math.min(G.devicePixelRatio || 1, 1.5);
        if (w === rippleState.width && h === rippleState.height && dpr === rippleState.dpr && rippleField) return;
        rippleState.width = w;
        rippleState.height = h;
        rippleState.dpr = dpr;

        var cw = rc.RIPPLE.cellWidth;
        var ch = rc.RIPPLE.cellHeight;
        var cols = Math.ceil(w / cw);
        var rows = Math.ceil(h / ch);

        rippleCanvas.width = Math.round(cols * cw * dpr);
        rippleCanvas.height = Math.round(rows * ch * dpr);
        rippleCanvas.style.width = (cols * cw) + 'px';
        rippleCanvas.style.height = (rows * ch) + 'px';

        try { if (rippleField && rippleField.dispose) rippleField.dispose(true); } catch (_) {}
        rippleWaves = rc.createWaveField(cols, rows);
        rippleField = rc.createGlyphField(rippleCanvas, cols, rows, rippleWaves, {});
        if (!rippleField || rippleField.mode === 'none') {
          rippleField = rc.createGlyphField(rippleCanvas, cols, rows, rippleWaves, { prefer2D: true });
        }

        if (!rippleGlow && typeof rc.mountBrandHorizonGlow === 'function') {
          rippleGlow = rc.mountBrandHorizonGlow(rippleGlowCanvas, {});
          if (!rippleGlow || rippleGlow.mode === 'none') {
            rippleGlow = rc.mountBrandHorizonGlow(rippleGlowCanvas, { prefer2D: true });
          }
        }
        if (rippleGlow && rippleGlow.resize) {
          rippleGlow.resize(w, h, 0.65);
        }
      }

      function readPaletteTokens() {
        var cs = typeof G.getComputedStyle === 'function' ? G.getComputedStyle(rippleCanvas) : null;
        var sp = resolveSpectrumName();
        var defWave = isDark
          ? (sp === 'warm' ? [217, 119, 87] : [214, 218, 228])
          : (sp === 'warm' ? [194, 89, 52] : [37, 99, 235]);
        var defInk = isDark ? [146, 148, 156] : [104, 114, 134];
        var ink = (cs && rc.parseCssColorToRgb(cs.getPropertyValue('--ag-cs-ripple-ink'))) || defInk;
        var wave = (cs && rc.parseCssColorToRgb(cs.getPropertyValue('--ag-cs-ripple-wave'))) || defWave;
        return { ink: ink, wave: wave, spectrum: sp };
      }

      var lastDrawAt = 0;
      function tick(now) {
        rippleRaf = 0;
        if (destroyed || !active || !rippleHostEl || !rippleHostEl.isConnected) return;
        if (D.hidden) return;
        if (now - lastDrawAt >= 28) {
          lastDrawAt = now;
          var dt = rippleState.prevMs ? Math.min(0.05, Math.max(0, (now - rippleState.prevMs) / 1000)) : 0.016;
          rippleState.prevMs = now;
          var still = motionTier === 'off';
          if (rippleWaves) rippleWaves.advance(still ? 0 : dt);
          var tok = readPaletteTokens();
          var auraOn = rippleState.aura.active && !still && (now - rippleState.lastMoveAt < 1800);
          if (rippleGlow && rippleGlow.draw) {
            rippleGlow.draw(now, {
              dark: isDark,
              still: still,
              strength: 1,
              reach: 0.56,
              prism: 0.88,
              speed: 1.0,
              ambientIntensity: ambientScale,
              spectrum: tok.spectrum,
            });
          }
          if (rippleField && rippleField.draw) {
            rippleField.draw(now, {
              ink: tok.ink,
              wave: tok.wave,
              dark: isDark,
              fontFamily: 'ui-monospace, Consolas, monospace',
              conv: false,
              alphaScale: 0.92,
              nebulaLiftScale: 0.9,
              auraLiftScale: 0.95,
              prismStrength: ambientScale * (tok.spectrum === 'mono' ? 0.45 : 1),
              ambientIntensity: ambientScale,
              spectrum: tok.spectrum,
              aura: auraOn
                ? { x: rippleState.aura.x, y: rippleState.aura.y, radius: 230, strength: ambientScale, active: true }
                : { x: 0, y: 0, radius: 230, strength: 0, active: false },
              auraPhase: now * 0.00055,
            }, still);
          }
        }
        if (typeof G.requestAnimationFrame === 'function') {
          rippleRaf = G.requestAnimationFrame(tick);
        }
      }

      var onMove = function (ev) {
        if (!rippleCanvas || motionTier === 'off') return;
        var r = rippleCanvas.getBoundingClientRect();
        var x = ev.clientX - r.left;
        var y = ev.clientY - r.top;
        if (x < 0 || y < 0 || x > r.width || y > r.height) return;
        var now = performance.now();
        if (rippleState.lx !== null && rippleState.ly !== null && rippleWaves) {
          var dist = Math.hypot(x - rippleState.lx, y - rippleState.ly);
          var spd = dist / Math.max(0.006, (now - rippleState.lastMoveAt) / 1000);
          if (spd >= 240) {
            rippleState.carry += dist;
            if (rippleState.carry >= 44) {
              rippleState.carry = 0;
              rippleWaves.skimmer(
                Math.floor(x / rc.RIPPLE.cellWidth),
                Math.floor(y / rc.RIPPLE.cellHeight),
                Math.min(1, Math.max(0.08, (spd - 240) / 1800))
              );
            }
          }
        }
        rippleState.lx = x;
        rippleState.ly = y;
        rippleState.aura.x = x;
        rippleState.aura.y = y;
        rippleState.aura.active = true;
        rippleState.lastMoveAt = now;
        if (rippleField && rippleField.invalidate) rippleField.invalidate();
      };

      var onPress = function (ev) {
        if (ev.button !== 0 || !rippleCanvas || !rippleWaves || motionTier === 'off') return;
        var tgt = ev.target;
        if (tgt && tgt.closest && tgt.closest('button, input, textarea, select, [data-dreamskin-control-panel]')) return;
        var r = rippleCanvas.getBoundingClientRect();
        var x = ev.clientX - r.left;
        var y = ev.clientY - r.top;
        if (x < 0 || y < 0 || x > r.width || y > r.height) return;
        rippleWaves.disturb(Math.floor(x / rc.RIPPLE.cellWidth), Math.floor(y / rc.RIPPLE.cellHeight));
        if (rippleField && rippleField.invalidate) rippleField.invalidate();
        if (mascotRig && mascotHostEl && mascotRig.onRipple) {
          try {
            var mr = mascotHostEl.getBoundingClientRect();
            mascotRig.onRipple(ev.clientX - mr.left);
          } catch (_) {}
        }
      };

      parent.addEventListener('pointermove', onMove, { passive: true });
      parent.addEventListener('pointerdown', onPress, { passive: true });
      rippleCleanups.push(function () {
        parent.removeEventListener('pointermove', onMove);
        parent.removeEventListener('pointerdown', onPress);
      });

      if (typeof G.ResizeObserver === 'function') {
        rippleRo = new G.ResizeObserver(function () {
          layoutRipple();
        });
        rippleRo.observe(parent);
      }

      layoutRipple();
      // Emit a subtle welcome silk wave across the horizon on mount
      if (rippleWaves && motionTier !== 'off') {
        try {
          rippleWaves.disturb(
            Math.floor((rippleState.width * 0.5) / rc.RIPPLE.cellWidth),
            Math.floor((rippleState.height * 0.72) / rc.RIPPLE.cellHeight),
            { amplitudeScale: 0.65, radiusScale: 0.9 }
          );
        } catch (_) {}
      }
      if (typeof G.requestAnimationFrame === 'function') {
        rippleRaf = G.requestAnimationFrame(tick);
      }
    }

    // ── 4. 4-Tier Spring Motion Engine & Smooth Caret ───────────────────────
    function teardownMotionAndCaret() {
      if (motionBinding && motionBinding.unbind) {
        try { motionBinding.unbind(); } catch (_) {}
      }
      motionBinding = null;
      for (var i = 0; i < caretBoundCleanups.length; i += 1) {
        try { caretBoundCleanups[i](); } catch (_) {}
      }
      caretBoundCleanups = [];
      if (caretCtl && caretCtl.teardown) {
        try { caretCtl.teardown(); } catch (_) {}
      }
      caretCtl = null;
    }

    function syncMotionAndCaret(enable) {
      if (!enable || motionTier === 'off') {
        teardownMotionAndCaret();
        return;
      }
      var me = G.__agMotionEngine;
      if (me && typeof me.bindMicroInteractions === 'function' && !motionBinding) {
        motionBinding = me.bindMicroInteractions(D, { motionTier: motionTier });
      }
      var sc = G.__agPrismSmoothCaret;
      if (sc && typeof sc.createSmoothCaretController === 'function' && !caretCtl) {
        caretCtl = sc.createSmoothCaretController({
          isDestroyed: function () { return destroyed || !active; },
          isEnabled: function () { return active && motionTier !== 'off'; },
          setAttrIfChanged: setAttrIfChanged,
          runGuardedMut: function (fn) { try { fn(); } catch (_) {} },
        });
        var onSel = function () { if (caretCtl) caretCtl.queue(false, false, false, false); };
        var onType = function () { if (caretCtl) caretCtl.queue(true, false, false, false); };
        D.addEventListener('selectionchange', onSel, { passive: true });
        D.addEventListener('input', onType, { passive: true });
        D.addEventListener('focusin', onSel, { passive: true });
        D.addEventListener('focusout', onSel, { passive: true });
        caretBoundCleanups.push(function () {
          D.removeEventListener('selectionchange', onSel);
          D.removeEventListener('input', onType);
          D.removeEventListener('focusin', onSel);
          D.removeEventListener('focusout', onSel);
        });
      }
    }

    // ── Main Apply & Destroy Lifecycle ──────────────────────────────────────
    function clearRootAttrs() {
      var html = D.documentElement;
      if (!html) return;
      var keys = [
        'data-ag-cs-style',
        'data-ag-cs-theme',
        'data-ag-cs-palette',
        'data-ag-cs-accent',
        'data-ag-cs-motion',
        'data-ag-cs-ambient',
        'data-ag-cs-corners',
        'data-ag-cs-has-crab',
      ];
      for (var i = 0; i < keys.length; i += 1) html.removeAttribute(keys[i]);
    }

    function detectTheme(cfg) {
      var tm = cfg && cfg.themeMode;
      if (tm === 'light') return 'light';
      if (tm === 'dark') return 'dark';
      var html = D.documentElement;
      if (html && (html.classList.contains('light') || html.getAttribute('data-theme') === 'light')) return 'light';
      return 'dark';
    }

    function apply(payload) {
      if (destroyed) return;
      lastPayload = payload || {};
      var p = lastPayload;
      if (p.skinEnabled === false) {
        teardownAll();
        return;
      }

      var cfg = (p.config && typeof p.config === 'object') ? p.config : {};
      var comp = (p.composition && typeof p.composition === 'object') ? p.composition : {};
      var eff = (comp.effectiveModules && typeof comp.effectiveModules === 'object') ? comp.effectiveModules : {};
      var skinMode = comp.skinMode || cfg.skinMode || 'wallpaper';
      var appId = (p.adapterProfile && p.adapterProfile.appId) || cfg.appId || '';

      var needOpticalCss = Boolean(eff.opticalPalette || eff.opticalFacet || eff.microMotion || eff.pixelCompanion || eff.rippleField);
      if (!needOpticalCss) {
        teardownAll();
        return;
      }

      active = true;
      var theme = detectTheme(cfg);
      isDark = theme !== 'light';
      paletteKey = resolvePaletteAttr(cfg.colorScheme || 'prism-default');
      accentTone = resolveAccentAttr(cfg);
      motionTier = eff.microMotion ? String(cfg.motionTier || 'ultra') : 'off';
      ambientScale = Number.isFinite(Number(cfg.ambientIntensity)) ? Math.max(0, Math.min(1, Number(cfg.ambientIntensity))) : 1;

      var html = D.documentElement;
      setAttrIfChanged(html, 'data-ag-cs-style', '1');
      setAttrIfChanged(html, 'data-ag-cs-theme', theme);
      setAttrIfChanged(html, 'data-ag-cs-palette', paletteKey);
      setAttrIfChanged(html, 'data-ag-cs-accent', accentTone);
      setAttrIfChanged(html, 'data-ag-cs-motion', motionTier);
      setAttrIfChanged(html, 'data-ag-cs-ambient', String(ambientScale));
      setAttrIfChanged(html, 'data-ag-cs-corners', cfg.cornerStyle || 'balanced');

      ensureOpticalStyle();

      // 1. 300Hz GPU Canvas Prism Rim (enabled when opticalFacet is ON)
      syncRim(Boolean(eff.opticalFacet));

      // 2. Real Pixel Mascot Stacking Stage on Composer top edge (enabled when pixelCompanion is ON)
      syncMascot(Boolean(eff.pixelCompanion), cfg, appId);

      // 3. WebGL2/2D Horizon Brand Glow + Character Matrix Ripple Field
      // In pure optical mode: full 1.0 majesty. In hybrid with wallpaper: soft 0.55 blend if rippleField ON, else off!
      var wantRipple = Boolean(eff.rippleField !== undefined ? eff.rippleField : (skinMode === 'optical' && eff.opticalFacet));
      var rippleOpacity = eff.wallpaperLayer ? 0.45 : 1.0;
      syncRipple(wantRipple, rippleOpacity);

      // 4. 4-Tier Spring Motion Engine + Smooth Caret
      syncMotionAndCaret(Boolean(eff.microMotion));

      // Schedule one deferred re-sync in case host SPA mounts composer asynchronously
      if (domRescanTimer) clearTimeout(domRescanTimer);
      domRescanTimer = setTimeout(function () {
        domRescanTimer = 0;
        if (!active || destroyed) return;
        if (eff.opticalFacet) syncRim(true);
        if (eff.pixelCompanion && (!mascotHostEl || mascotHostEl.id === FALLBACK_ANCHOR_ID)) {
          syncMascot(true, cfg, appId);
        }
      }, 650);
    }

    function teardownAll() {
      active = false;
      if (domRescanTimer) { clearTimeout(domRescanTimer); domRescanTimer = 0; }
      teardownRim();
      teardownMascot();
      teardownRipple();
      teardownMotionAndCaret();
      removeOpticalStyle();
      clearRootAttrs();
    }

    function destroy() {
      destroyed = true;
      teardownAll();
    }

    function status() {
      return {
        active: active,
        palette: paletteKey,
        theme: isDark ? 'dark' : 'light',
        accentTone: accentTone,
        motionTier: motionTier,
        rimMounted: Boolean(rimCtl),
        mascotMounted: Boolean(mascotRig),
        mascotSpec: mascotSig,
        rippleMounted: Boolean(rippleField),
        motionMounted: Boolean(motionBinding),
      };
    }

    return { apply: apply, teardown: teardownAll, destroy: destroy, status: status };
  }

  var existing = G.__dreamSkinOptical;
  if (existing && typeof existing.destroy === 'function') {
    try { existing.destroy(); } catch (_) {}
  }
  G.__dreamSkinOptical = createOpticalSuiteController();
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this);
