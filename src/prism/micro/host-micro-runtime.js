/**
 * @file src/prism/micro/host-micro-runtime.js
 * @description Non-invasive Browser-IIFE Host Micro-Interaction Runtime (DreamSkin Prism v5.0).
 *
 * Runs inside BOTH Antigravity / CDP hosts (injected by `src/prism/host/index.mjs`) and
 * shares identical visual primitives with the DSH NEXT compiled micro fragment.
 *
 * Hard Redlines:
 * - Zero external network URLs or network requests.
 * - Zero browser persistent storage, cookie, or credential reads.
 * - Explicit transition properties only (no wildcard or blur-filter transitions).
 * - Strictly non-invasive: `pointer-events: none` overlay + passive listeners only;
 *   NEVER replaces, wraps, or mutates React/Vue host DOM nodes.
 * - 0% idle GPU: pauses all CSS keyframe widget animations on `document.hidden`,
 *   streaming state, `motionTier === 'off'`, or `prefers-reduced-motion: reduce`.
 */
(function hostMicroRuntimeBootstrap(root) {
  'use strict';
  if (!root || typeof document === 'undefined') return;

  var GLOBAL_KEY = '__dreamSkinMicro';
  var STYLE_ID = 'ds-host-micro-css';
  var LAYER_ID = 'ds-host-micro-overlay';
  var WIDGET_DOCK_ID = 'ds-host-micro-widgets';

  if (root[GLOBAL_KEY] && typeof root[GLOBAL_KEY].teardown === 'function') {
    try { root[GLOBAL_KEY].teardown(); } catch (_) {}
  }

  var state = {
    active: false,
    skin: 'liquid-glass',
    pressStretch: 'normal',
    motionTier: 'ultra',
    ignoreReducedMotion: false,
    slots: {},
    widgets: [],
    widgetPrefs: { size: 'md', color: '', speed: 1 },
    pulseCount: 0,
    cleanups: [],
    haloTimer: 0,
    burstTimer: 0,
  };

  function clampNum(v, lo, hi, fb) {
    var n = Number(v);
    if (!Number.isFinite(n)) return fb;
    return Math.min(hi, Math.max(lo, n));
  }

  function isReduced() {
    if (state.motionTier === 'off') return true;
    if (state.ignoreReducedMotion) return false;
    try {
      return typeof root.matchMedia === 'function' && Boolean(root.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }

  function isStreamingNow() {
    try {
      return Boolean(document.querySelector('[data-streaming="true"], [data-testid="input-cancel-button"], [data-chat-streaming="true"]'));
    } catch (_) {
      return false;
    }
  }

  function buildHostMicroCss() {
    return [
      '#' + LAYER_ID + ' {',
      '  position: fixed;',
      '  inset: 0;',
      '  z-index: 42;',
      '  pointer-events: none !important;',
      '  overflow: hidden;',
      '}',
      '#' + LAYER_ID + ' .ds-micro-halo {',
      '  position: fixed;',
      '  pointer-events: none !important;',
      '  border-radius: 12px;',
      '  border: 1px solid rgba(var(--prism-accent-rgb, 102, 157, 246), 0.48);',
      '  box-shadow: 0 0 18px rgba(var(--prism-accent-rgb, 102, 157, 246), 0.28);',
      '  opacity: 0;',
      '  transform: scale(0.96);',
      '  transition: opacity 180ms ease-out, transform 240ms cubic-bezier(0.22, 1.25, 0.36, 1);',
      '}',
      '#' + LAYER_ID + ' .ds-micro-halo[data-slot="inputFx"] {',
      '  border-radius: 16px;',
      '  border-width: 1.5px;',
      '  box-shadow: 0 0 24px rgba(var(--prism-accent-rgb, 102, 157, 246), 0.34);',
      '}',
      '#' + LAYER_ID + ' .ds-micro-halo[data-slot="thoughtBar"] {',
      '  border-radius: 999px;',
      '  box-shadow: 0 0 16px rgba(var(--prism-accent-rgb, 102, 157, 246), 0.36);',
      '}',
      '#' + LAYER_ID + ' .ds-micro-halo.is-active {',
      '  opacity: 1;',
      '  transform: scale(1);',
      '}',
      '#' + LAYER_ID + ' .ds-micro-ripple {',
      '  position: fixed;',
      '  width: 28px;',
      '  height: 28px;',
      '  margin-left: -14px;',
      '  margin-top: -14px;',
      '  border-radius: 999px;',
      '  border: 1.5px solid rgba(var(--prism-accent-rgb, 102, 157, 246), 0.65);',
      '  opacity: 0;',
      '  transform: scale(0.35);',
      '  pointer-events: none !important;',
      '  transition: opacity 260ms ease-out, transform 280ms cubic-bezier(0.22, 1, 0.36, 1);',
      '}',
      '#' + LAYER_ID + ' .ds-micro-ripple.is-active {',
      '  opacity: 0;',
      '  transform: scale(1.85);',
      '}',
      '#' + LAYER_ID + ' .ds-micro-ripple.is-armed {',
      '  transition: none;',
      '  opacity: 0.88;',
      '  transform: scale(0.4);',
      '}',
      '#' + WIDGET_DOCK_ID + ' {',
      '  position: fixed;',
      '  right: 14px;',
      '  bottom: 52px;',
      '  z-index: 41;',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 7px;',
      '  pointer-events: none !important;',
      '}',
      '#' + WIDGET_DOCK_ID + ' .ds-mw-chip {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 6px;',
      '  padding: 4px 10px 4px 7px;',
      '  border-radius: 999px;',
      '  font-size: 11px;',
      '  line-height: 1;',
      '  color: var(--lg-foreground, rgba(242, 246, 255, 0.92));',
      '  background: var(--lg-glass-clear, rgba(18, 22, 34, 0.56));',
      '  border: 1px solid rgba(255, 255, 255, 0.16);',
      '  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.22);',
      '  pointer-events: none !important;',
      '}',
      '#' + WIDGET_DOCK_ID + '[data-size="sm"] .ds-mw-chip { padding: 3px 8px 3px 6px; font-size: 10px; }',
      '#' + WIDGET_DOCK_ID + '[data-size="lg"] .ds-mw-chip { padding: 6px 12px 6px 8px; font-size: 12px; }',
      '#' + WIDGET_DOCK_ID + ' .ds-mw-glyph {',
      '  position: relative;',
      '  width: 14px;',
      '  height: 14px;',
      '  flex: 0 0 14px;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '}',
      '#' + WIDGET_DOCK_ID + '[data-size="lg"] .ds-mw-glyph { width: 18px; height: 18px; flex-basis: 18px; }',
      '#' + WIDGET_DOCK_ID + ' .ds-mw-glyph.is-bars { gap: 2px; align-items: flex-end; padding-bottom: 1px; }',
      '#' + WIDGET_DOCK_ID + ' .ds-mw-glyph.is-bars i { width: 2.5px; height: 11px; border-radius: 2px; background: var(--ds-mw-col, var(--lg-on, #669df6)); transform-origin: 50% 100%; animation: dsMwWave calc(1.1s / var(--ds-mw-speed, 1)) ease-in-out infinite; }',
      '#' + WIDGET_DOCK_ID + ' .ds-mw-glyph.is-bars i:nth-child(2) { height: 13px; animation-delay: 0.16s; }',
      '#' + WIDGET_DOCK_ID + ' .ds-mw-glyph.is-bars i:nth-child(3) { height: 9px; animation-delay: 0.32s; }',
      '#' + WIDGET_DOCK_ID + ' .ds-mw-glyph.is-orbit .ds-mw-ring { position: absolute; inset: 1px; border-radius: 999px; border: 1.5px solid rgba(255,255,255,0.22); border-top-color: var(--ds-mw-col, var(--lg-on, #669df6)); animation: dsMwOrbit calc(2.2s / var(--ds-mw-speed, 1)) linear infinite; }',
      '#' + WIDGET_DOCK_ID + ' .ds-mw-glyph.is-orbit .ds-mw-core { width: 4px; height: 4px; border-radius: 999px; background: var(--ds-mw-col, var(--lg-on, #669df6)); }',
      '#' + WIDGET_DOCK_ID + ' .ds-mw-glyph.is-pulse .ds-mw-aura { position: absolute; inset: 1px; border-radius: 999px; background: var(--ds-mw-col, var(--lg-on, #669df6)); opacity: 0.28; animation: dsMwPulse calc(1.75s / var(--ds-mw-speed, 1)) ease-in-out infinite; }',
      '#' + WIDGET_DOCK_ID + ' .ds-mw-glyph.is-pulse .ds-mw-core { width: 5px; height: 5px; border-radius: 999px; background: var(--ds-mw-col, var(--lg-on, #669df6)); }',
      '@keyframes dsMwOrbit { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }',
      '@keyframes dsMwWave { 0%, 100% { transform: scaleY(0.38); opacity: 0.55; } 50% { transform: scaleY(1); opacity: 1; } }',
      '@keyframes dsMwPulse { 0%, 100% { transform: scale(0.72); opacity: 0.24; } 50% { transform: scale(1.12); opacity: 0.52; } }',
      '#' + WIDGET_DOCK_ID + '.is-paused * { animation-play-state: paused !important; }',
      '@media (prefers-reduced-motion: reduce) {',
      '  #' + LAYER_ID + ' .ds-micro-halo, #' + LAYER_ID + ' .ds-micro-ripple { transition: none !important; }',
      '  #' + WIDGET_DOCK_ID + ' * { animation: none !important; }',
      '}',
    ].join('\n');
  }

  function buildWidgetGlyph(widget, accentColor) {
    var id = String((widget && widget.id) || '').toLowerCase();
    var glyph = document.createElement('span');
    if (accentColor) glyph.style.setProperty('--ds-mw-col', accentColor);
    if (id.indexOf('wave') >= 0 || id.indexOf('bar') >= 0 || id.indexOf('audio') >= 0 || id.indexOf('equal') >= 0 || id.indexOf('loader') >= 0) {
      glyph.className = 'ds-mw-glyph is-bars';
      for (var b = 0; b < 3; b += 1) glyph.appendChild(document.createElement('i'));
    } else if (id.indexOf('orbit') >= 0 || id.indexOf('spin') >= 0 || id.indexOf('ring') >= 0 || id.indexOf('compass') >= 0 || id.indexOf('prism') >= 0) {
      glyph.className = 'ds-mw-glyph is-orbit';
      var ring = document.createElement('i');
      ring.className = 'ds-mw-ring';
      var core = document.createElement('i');
      core.className = 'ds-mw-core';
      glyph.appendChild(ring);
      glyph.appendChild(core);
    } else {
      glyph.className = 'ds-mw-glyph is-pulse';
      var aura = document.createElement('i');
      aura.className = 'ds-mw-aura';
      var dot = document.createElement('i');
      dot.className = 'ds-mw-core';
      glyph.appendChild(aura);
      glyph.appendChild(dot);
    }
    return glyph;
  }

  function ensureStyle() {
    var head = document.head || document.documentElement;
    if (!head) return;
    var el = document.getElementById(STYLE_ID);
    if (!el) {
      el = document.createElement('style');
      el.id = STYLE_ID;
      head.appendChild(el);
    }
    var css = buildHostMicroCss();
    if (el.textContent !== css) el.textContent = css;
  }

  function ensureOverlay() {
    if (!document.body) return null;
    var layer = document.getElementById(LAYER_ID);
    if (!layer) {
      layer = document.createElement('div');
      layer.id = LAYER_ID;
      layer.setAttribute('aria-hidden', 'true');
      layer.setAttribute('data-ds-non-invasive', 'pointer-overlay');
      var halo = document.createElement('div');
      halo.className = 'ds-micro-halo';
      var ripple = document.createElement('div');
      ripple.className = 'ds-micro-ripple';
      layer.appendChild(halo);
      layer.appendChild(ripple);
      document.body.appendChild(layer);
    }
    return layer;
  }

  function syncDockPauseState() {
    var dock = document.getElementById(WIDGET_DOCK_ID);
    if (!dock) return;
    var shouldPause = Boolean(document.hidden || isStreamingNow() || isReduced());
    dock.classList.toggle('is-paused', shouldPause);
  }

  function renderWidgetsDock() {
    var existing = document.getElementById(WIDGET_DOCK_ID);
    if (!document.body || !state.widgets || !state.widgets.length) {
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
      return;
    }
    var dock = existing;
    if (!dock) {
      dock = document.createElement('div');
      dock.id = WIDGET_DOCK_ID;
      dock.setAttribute('aria-hidden', 'true');
      document.body.appendChild(dock);
    }
    var sz = state.widgetPrefs && (state.widgetPrefs.size === 'sm' || state.widgetPrefs.size === 'lg') ? state.widgetPrefs.size : 'md';
    var spd = clampNum(state.widgetPrefs && state.widgetPrefs.speed, 0.5, 2.0, 1.0);
    var col = (state.widgetPrefs && typeof state.widgetPrefs.color === 'string' && /^#[0-9a-f]{3,8}$/i.test(state.widgetPrefs.color.trim()))
      ? state.widgetPrefs.color.trim()
      : '';
    dock.setAttribute('data-size', sz);
    dock.style.setProperty('--ds-mw-speed', String(spd));
    dock.textContent = '';

    for (var i = 0; i < state.widgets.length; i += 1) {
      var w = state.widgets[i];
      var chip = document.createElement('span');
      chip.className = 'ds-mw-chip';
      chip.setAttribute('data-ds-widget-id', w.id);
      chip.setAttribute('data-skin', state.skin);
      chip.appendChild(buildWidgetGlyph(w, col));
      var lbl = document.createElement('span');
      lbl.textContent = w.name || w.id;
      chip.appendChild(lbl);
      dock.appendChild(chip);
    }
    syncDockPauseState();
  }

  function triggerSlot(slotName, target, clientX, clientY) {
    state.pulseCount += 1;
    if (document.hidden || isStreamingNow() || isReduced()) return false;
    var layer = document.getElementById(LAYER_ID);
    if (!layer) return true;
    var halo = layer.querySelector('.ds-micro-halo');
    var ripple = layer.querySelector('.ds-micro-ripple');

    if (halo && target && typeof target.getBoundingClientRect === 'function') {
      try {
        var r = target.getBoundingClientRect();
        if (r && r.width > 0 && r.height > 0) {
          halo.style.left = Math.round(r.left) + 'px';
          halo.style.top = Math.round(r.top) + 'px';
          halo.style.width = Math.round(r.width) + 'px';
          halo.style.height = Math.round(r.height) + 'px';
          halo.setAttribute('data-slot', String(slotName || 'actionFx'));
          halo.classList.add('is-active');
          if (state.haloTimer) clearTimeout(state.haloTimer);
          state.haloTimer = setTimeout(function () {
            state.haloTimer = 0;
            try { halo.classList.remove('is-active'); } catch (_) {}
          }, 240);
        }
      } catch (_) {}
    }

    if (ripple && slotName === 'actionFx' && Number.isFinite(clientX) && Number.isFinite(clientY)) {
      ripple.style.left = Math.round(clientX) + 'px';
      ripple.style.top = Math.round(clientY) + 'px';
      ripple.classList.remove('is-active');
      ripple.classList.add('is-armed');
      void ripple.offsetWidth;
      ripple.classList.remove('is-armed');
      ripple.classList.add('is-active');
      if (state.burstTimer) clearTimeout(state.burstTimer);
      state.burstTimer = setTimeout(function () {
        state.burstTimer = 0;
        try { ripple.classList.remove('is-active'); } catch (_) {}
      }, 300);
    }
    return true;
  }

  function clearListeners() {
    while (state.cleanups.length) {
      var fn = state.cleanups.pop();
      try { fn(); } catch (_) {}
    }
  }

  function bindListeners() {
    clearListeners();
    var onDown = function (ev) {
      var t = ev && ev.target;
      if (!t || !t.closest) return;
      var thought = t.closest('[data-testid*="thought"], .ag-prism-thought-raw-toggle');
      if (thought) {
        triggerSlot('thoughtBar', thought, ev.clientX, ev.clientY);
        return;
      }
      var btn = t.closest('button, [role="button"], [data-composer-card], [data-slot="sidebar"]');
      if (btn) {
        btn.setAttribute('data-ds-micro-skin', state.skin);
        btn.setAttribute('data-press-stretch', state.pressStretch);
        triggerSlot('actionFx', btn, ev.clientX, ev.clientY);
      }
    };
    var onFocus = function (ev) {
      var t = ev && ev.target;
      if (t && t.closest) {
        var box = t.closest('[data-composer-card], [data-testid="agent-input-box"], .surface-composer-card, textarea, [contenteditable="true"]');
        if (box) triggerSlot('inputFx', box);
      }
    };
    var onVis = function () { syncDockPauseState(); };
    document.addEventListener('pointerdown', onDown, { passive: true });
    document.addEventListener('focusin', onFocus, { passive: true });
    document.addEventListener('visibilitychange', onVis);
    state.cleanups.push(function () {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('focusin', onFocus);
      document.removeEventListener('visibilitychange', onVis);
    });
  }

  function teardown() {
    state.active = false;
    if (state.haloTimer) { clearTimeout(state.haloTimer); state.haloTimer = 0; }
    if (state.burstTimer) { clearTimeout(state.burstTimer); state.burstTimer = 0; }
    clearListeners();
    var ids = [STYLE_ID, LAYER_ID, WIDGET_DOCK_ID];
    for (var i = 0; i < ids.length; i += 1) {
      var n = document.getElementById(ids[i]);
      if (n && n.parentNode) n.parentNode.removeChild(n);
    }
  }

  function apply(payload) {
    var p = payload && typeof payload === 'object' ? payload : {};
    var cfg = (p.config && typeof p.config === 'object') ? p.config : p;
    var comp = (p.composition && typeof p.composition === 'object') ? p.composition : {};
    var eff = (comp.effectiveModules && typeof comp.effectiveModules === 'object') ? comp.effectiveModules : null;
    var mods = (cfg.modules && typeof cfg.modules === 'object') ? cfg.modules : {};
    var microCfg = (cfg.microInteractions && typeof cfg.microInteractions === 'object') ? cfg.microInteractions : {};
    var skinEnabled = p.skinEnabled !== false && cfg.skinEnabled !== false;
    var motionTier = String(cfg.motionTier || 'ultra');
    var enabled = Boolean(
      skinEnabled &&
      motionTier !== 'off' &&
      microCfg.enabled !== false &&
      (eff ? eff.microMotion !== false : mods.microMotion !== false)
    );

    if (!enabled) {
      teardown();
      return getStats();
    }

    var lgCfg = (cfg.appearance && cfg.appearance.liquidGlass) || cfg.liquidGlass || {};
    state.skin = (lgCfg.glassMaterial && lgCfg.glassMaterial !== 'classic-frost') ? 'liquid-glass' : 'default';
    state.pressStretch = lgCfg.pressStretch === 'none' ? 'none' : 'normal';
    state.motionTier = motionTier;
    state.ignoreReducedMotion = Boolean(cfg.ignoreReducedMotion);
    state.slots = (microCfg.slots && typeof microCfg.slots === 'object') ? microCfg.slots : {};
    state.widgetPrefs = (microCfg.widgetPrefs && typeof microCfg.widgetPrefs === 'object') ? microCfg.widgetPrefs : { size: 'md', color: '', speed: 1 };

    var rawWidgets = Array.isArray(microCfg.activeWidgets) ? microCfg.activeWidgets : [];
    var disabled = Array.isArray(microCfg.disabledIds) ? microCfg.disabledIds : [];
    state.widgets = rawWidgets
      .filter(function (id) { return typeof id === 'string' && id && disabled.indexOf(id) < 0; })
      .slice(0, 4)
      .map(function (id) { return { id: id, name: id.replace(/^(?:um|rb)-/, '') }; });

    state.active = true;
    ensureStyle();
    ensureOverlay();
    renderWidgetsDock();
    bindListeners();
    return getStats();
  }

  function getStats() {
    return {
      version: '5.0.0',
      active: state.active,
      skin: state.skin,
      pressStretch: state.pressStretch,
      slotCount: Object.keys(state.slots || {}).length,
      widgetCount: (state.widgets || []).length,
      pulseCount: state.pulseCount,
      mode: 'pointer-overlay',
    };
  }

  root[GLOBAL_KEY] = {
    version: '5.0.0',
    apply: apply,
    triggerSlot: triggerSlot,
    teardown: teardown,
    destroy: teardown,
    getStats: getStats,
  };
})(typeof window !== 'undefined' ? window : globalThis);
