// DSH NEXT Zero-Dependency Micro-Interaction Fragment Compiler (DreamSkin Prism v5.0).
// Consumed by `src/channels/dsh-plugin.mjs` -> writes `%LOCALAPPDATA%\DreamSkin\dsh\active-micro.js`
// and auto-mounted by `src/core/service-registry.mjs` via `registerRoutes(ctx)`.
//
// HARD SECURITY & PRIVACY REDLINES:
//  - ZERO external network URLs (no http:// or https://)
//  - ZERO fetch / XMLHttpRequest / WebSocket
//  - ZERO localStorage / sessionStorage / document.cookie / credentials access
//  - Non-invasive pointer-events:none overlay + passive listeners only

import {
  CATALOG_SUMMARY,
  LIQUID_GLASS_CONTROL_SKINS,
  MICRO_CATALOG_89,
  MICRO_CATEGORIES,
  MICRO_SLOT_META,
  MICRO_SLOT_NAMES,
  resolveActiveWidgets,
  resolveSlotAssignments,
} from './catalog.mjs';
import { buildHostOverlayCss } from './host-overlay.mjs';
import { buildLiquidGlassControlStyles } from './ui-moments-54.mjs';

export function compileDshMicroFragment(v5Config = {}) {
  const root = v5Config && typeof v5Config === 'object' ? v5Config : {};
  const g = root.global && typeof root.global === 'object' ? root.global : root;
  const microCfg = g.microInteractions && typeof g.microInteractions === 'object' ? g.microInteractions : {};
  const mods = g.modules && typeof g.modules === 'object' ? g.modules : {};
  const lgCfg = g.appearance?.liquidGlass && typeof g.appearance.liquidGlass === 'object'
    ? g.appearance.liquidGlass
    : (g.liquidGlass && typeof g.liquidGlass === 'object' ? g.liquidGlass : {});

  const enabled = mods.microMotion !== false && microCfg.enabled !== false && g.motionTier !== 'off';
  if (!enabled) {
    return [
      '/* dsh-plugin-dreamskin: micro-interactions idle */',
      '(function(){',
      '  if (typeof window !== "undefined" && window.__dreamSkinMicro && typeof window.__dreamSkinMicro.teardown === "function") {',
      '    try { window.__dreamSkinMicro.teardown(); } catch (_) {}',
      '  }',
      '})();',
      '',
    ].join('\n');
  }

  const slotMap = resolveSlotAssignments(microCfg);
  const compactSlots = {};
  for (const slotName of MICRO_SLOT_NAMES) {
    const info = slotMap[slotName];
    if (info && info.enabled) {
      compactSlots[slotName] = info.id;
    }
  }
  const activeWidgets = resolveActiveWidgets(microCfg).map((w) => ({
    id: w.id,
    name: w.entry.nameZh,
    slot: w.entry.slot,
    size: w.size,
    color: w.color,
    speed: w.speed,
  }));

  const skinMode = lgCfg.glassMaterial && lgCfg.glassMaterial !== 'classic-frost' ? 'liquid-glass' : 'default';
  const pressStretch = lgCfg.pressStretch === 'none' ? 'none' : 'normal';
  const widgetDockCss = [
    '#ds-dsh-micro-overlay .ds-micro-ripple{position:fixed;width:28px;height:28px;margin-left:-14px;margin-top:-14px;border-radius:999px;border:1.5px solid rgba(var(--prism-accent-rgb,102,157,246),0.65);opacity:0;transform:scale(0.35);pointer-events:none!important;transition:opacity 260ms ease-out,transform 280ms cubic-bezier(0.22,1,0.36,1);}',
    '#ds-dsh-micro-overlay .ds-micro-ripple.is-armed{transition:none;opacity:0.88;transform:scale(0.4);}',
    '#ds-dsh-micro-overlay .ds-micro-ripple.is-active{opacity:0;transform:scale(1.85);}',
    '#ds-dsh-micro-widgets .ds-mw-chip{display:inline-flex;align-items:center;gap:6px;padding:4px 10px 4px 7px;border-radius:999px;font-size:11px;line-height:1;pointer-events:none;background:var(--lg-glass-clear,rgba(18,22,34,0.56));color:var(--lg-foreground,#f2f5fa);border:1px solid rgba(255,255,255,0.16);box-shadow:0 4px 14px rgba(0,0,0,0.22);}',
    '#ds-dsh-micro-widgets .ds-mw-glyph{position:relative;width:14px;height:14px;flex:0 0 14px;display:inline-flex;align-items:center;justify-content:center;}',
    '#ds-dsh-micro-widgets .ds-mw-glyph.is-bars{gap:2px;align-items:flex-end;padding-bottom:1px;}',
    '#ds-dsh-micro-widgets .ds-mw-glyph.is-bars i{width:2.5px;height:11px;border-radius:2px;background:var(--ds-mw-col,var(--lg-on,#669df6));transform-origin:50% 100%;animation:dsDshMwWave calc(1.1s / var(--ds-mw-speed,1)) ease-in-out infinite;}',
    '#ds-dsh-micro-widgets .ds-mw-glyph.is-bars i:nth-child(2){height:13px;animation-delay:0.16s;}',
    '#ds-dsh-micro-widgets .ds-mw-glyph.is-bars i:nth-child(3){height:9px;animation-delay:0.32s;}',
    '#ds-dsh-micro-widgets .ds-mw-glyph.is-orbit .ds-mw-ring{position:absolute;inset:1px;border-radius:999px;border:1.5px solid rgba(255,255,255,0.22);border-top-color:var(--ds-mw-col,var(--lg-on,#669df6));animation:dsDshMwOrbit calc(2.2s / var(--ds-mw-speed,1)) linear infinite;}',
    '#ds-dsh-micro-widgets .ds-mw-glyph.is-orbit .ds-mw-core{width:4px;height:4px;border-radius:999px;background:var(--ds-mw-col,var(--lg-on,#669df6));}',
    '#ds-dsh-micro-widgets .ds-mw-glyph.is-pulse .ds-mw-aura{position:absolute;inset:1px;border-radius:999px;background:var(--ds-mw-col,var(--lg-on,#669df6));opacity:0.28;animation:dsDshMwPulse calc(1.75s / var(--ds-mw-speed,1)) ease-in-out infinite;}',
    '#ds-dsh-micro-widgets .ds-mw-glyph.is-pulse .ds-mw-core{width:5px;height:5px;border-radius:999px;background:var(--ds-mw-col,var(--lg-on,#669df6));}',
    '@keyframes dsDshMwOrbit{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}',
    '@keyframes dsDshMwWave{0%,100%{transform:scaleY(0.38);opacity:0.55}50%{transform:scaleY(1);opacity:1}}',
    '@keyframes dsDshMwPulse{0%,100%{transform:scale(0.72);opacity:0.24}50%{transform:scale(1.12);opacity:0.52}}',
    '#ds-dsh-micro-widgets.is-paused *{animation-play-state:paused!important;}',
    '@media (prefers-reduced-motion:reduce){#ds-dsh-micro-overlay .ds-micro-ripple{transition:none!important;}#ds-dsh-micro-widgets *{animation:none!important;}}',
  ].join('\n');
  const overlayCss = `${buildHostOverlayCss()}\n${buildLiquidGlassControlStyles()}\n${widgetDockCss}`;

  const runtimeData = {
    version: '5.0.0',
    motionTier: String(g.motionTier || 'ultra'),
    ignoreReducedMotion: Boolean(g.ignoreReducedMotion),
    skin: skinMode,
    pressStretch,
    slots: compactSlots,
    widgets: activeWidgets,
  };

  return `/* dsh-plugin-dreamskin: compiled active-micro.js (zero-network, zero-storage, pointer-overlay) */
(function dshDreamSkinMicroBoot() {
  'use strict';
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  try {
    if (window.__dreamSkinMicro && typeof window.__dreamSkinMicro.teardown === 'function') {
      window.__dreamSkinMicro.teardown();
    }
  } catch (_) {}

  var CFG = ${JSON.stringify(runtimeData)};
  var STYLE_ID = 'ds-dsh-micro-css';
  var LAYER_ID = 'ds-dsh-micro-overlay';
  var WIDGET_DOCK_ID = 'ds-dsh-micro-widgets';
  var CSS_TEXT = ${JSON.stringify(overlayCss)};
  var cleanups = [];
  var pulseCount = 0;

  function isReduced() {
    if (CFG.motionTier === 'off') return true;
    if (CFG.ignoreReducedMotion) return false;
    try {
      return typeof window.matchMedia === 'function' && Boolean(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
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

  function ensureStyle() {
    var head = document.head || document.documentElement;
    if (!head) return;
    var el = document.getElementById(STYLE_ID);
    if (!el) {
      el = document.createElement('style');
      el.id = STYLE_ID;
      head.appendChild(el);
    }
    if (el.textContent !== CSS_TEXT) el.textContent = CSS_TEXT;
  }

  function ensureOverlay() {
    if (!document.body) return null;
    var layer = document.getElementById(LAYER_ID);
    if (!layer) {
      layer = document.createElement('div');
      layer.id = LAYER_ID;
      layer.setAttribute('aria-hidden', 'true');
      layer.setAttribute('data-ds-non-invasive', 'pointer-overlay');
      layer.style.cssText = 'position:fixed;inset:0;z-index:42;pointer-events:none;overflow:hidden;';
      var halo = document.createElement('div');
      halo.className = 'ds-micro-halo';
      halo.style.pointerEvents = 'none';
      var ripple = document.createElement('div');
      ripple.className = 'ds-micro-ripple';
      ripple.style.pointerEvents = 'none';
      layer.appendChild(halo);
      layer.appendChild(ripple);
      document.body.appendChild(layer);
    }
    return layer;
  }

  function buildWidgetGlyph(w) {
    var id = String((w && w.id) || '').toLowerCase();
    var glyph = document.createElement('span');
    if (w && typeof w.color === 'string' && /^#[0-9a-f]{3,8}$/i.test(w.color.trim())) {
      glyph.style.setProperty('--ds-mw-col', w.color.trim());
    }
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

  function syncDockPauseState() {
    var dock = document.getElementById(WIDGET_DOCK_ID);
    if (!dock) return;
    dock.classList.toggle('is-paused', Boolean(document.hidden || isStreamingNow() || isReduced()));
  }

  function renderWidgetsDock() {
    if (!document.body || !CFG.widgets || !CFG.widgets.length) return;
    var dock = document.getElementById(WIDGET_DOCK_ID);
    if (!dock) {
      dock = document.createElement('div');
      dock.id = WIDGET_DOCK_ID;
      dock.setAttribute('aria-hidden', 'true');
      dock.style.cssText = 'position:fixed;right:14px;bottom:52px;z-index:41;display:flex;align-items:center;gap:7px;pointer-events:none;';
      document.body.appendChild(dock);
    }
    var spd = (CFG.widgets[0] && Number.isFinite(Number(CFG.widgets[0].speed))) ? Math.max(0.5, Math.min(2.0, Number(CFG.widgets[0].speed))) : 1;
    dock.style.setProperty('--ds-mw-speed', String(spd));
    dock.textContent = '';
    for (var i = 0; i < CFG.widgets.length; i += 1) {
      var w = CFG.widgets[i];
      var pill = document.createElement('span');
      pill.className = 'ds-mw-chip';
      pill.setAttribute('data-ds-widget-id', w.id);
      pill.setAttribute('data-skin', CFG.skin);
      pill.appendChild(buildWidgetGlyph(w));
      var lbl = document.createElement('span');
      lbl.textContent = w.name;
      pill.appendChild(lbl);
      dock.appendChild(pill);
    }
    syncDockPauseState();
  }

  function triggerSlot(slotName, target, clientX, clientY) {
    pulseCount += 1;
    if (document.hidden || isStreamingNow() || isReduced()) return false;
    var layer = document.getElementById(LAYER_ID);
    var halo = layer && layer.querySelector('.ds-micro-halo');
    var ripple = layer && layer.querySelector('.ds-micro-ripple');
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
          setTimeout(function () { try { halo.classList.remove('is-active'); } catch (_) {} }, 240);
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
      setTimeout(function () { try { ripple.classList.remove('is-active'); } catch (_) {} }, 300);
    }
    return true;
  }

  function bindPassiveListeners() {
    var onDown = function (ev) {
      var t = ev && ev.target;
      if (!t || !t.closest) return;
      var btn = t.closest('button, [role="button"], [data-composer-card], [data-slot="sidebar"]');
      if (btn) {
        btn.setAttribute('data-ds-micro-skin', CFG.skin);
        btn.setAttribute('data-press-stretch', CFG.pressStretch);
        triggerSlot('actionFx', btn, ev.clientX, ev.clientY);
      }
    };
    var onFocus = function (ev) {
      var t = ev && ev.target;
      if (t && t.closest) {
        var box = t.closest('[data-composer-card], textarea, [contenteditable="true"]');
        if (box) triggerSlot('inputFx', box);
      }
    };
    var onVis = function () { syncDockPauseState(); };
    document.addEventListener('pointerdown', onDown, { passive: true });
    document.addEventListener('focusin', onFocus, { passive: true });
    document.addEventListener('visibilitychange', onVis);
    cleanups.push(function () {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('focusin', onFocus);
      document.removeEventListener('visibilitychange', onVis);
    });
  }

  function teardown() {
    while (cleanups.length) {
      var fn = cleanups.pop();
      try { fn(); } catch (_) {}
    }
    var ids = [STYLE_ID, LAYER_ID, WIDGET_DOCK_ID];
    for (var i = 0; i < ids.length; i += 1) {
      var n = document.getElementById(ids[i]);
      if (n && n.parentNode) n.parentNode.removeChild(n);
    }
  }

  ensureStyle();
  ensureOverlay();
  renderWidgetsDock();
  bindPassiveListeners();

  window.__dreamSkinMicro = {
    version: CFG.version,
    slots: CFG.slots,
    widgets: CFG.widgets,
    triggerSlot: triggerSlot,
    teardown: teardown,
    getStats: function () {
      return {
        version: CFG.version,
        skin: CFG.skin,
        pressStretch: CFG.pressStretch,
        slotCount: Object.keys(CFG.slots || {}).length,
        widgetCount: (CFG.widgets || []).length,
        pulseCount: pulseCount,
      };
    },
  };
})();
`;
}

export function registerRoutes(ctx = {}) {
  if (!ctx || typeof ctx.addRoute !== 'function') return { available: false, routes: [] };

  ctx.addRoute('GET', '/api/micro/catalog', async (_req, _res, { sendJson }) => {
    sendJson(200, {
      ok: true,
      summary: CATALOG_SUMMARY,
      categories: MICRO_CATEGORIES,
      slotNames: MICRO_SLOT_NAMES,
      slotMeta: MICRO_SLOT_META,
      liquidGlassControls: LIQUID_GLASS_CONTROL_SKINS,
      items: MICRO_CATALOG_89,
    });
  });

  ctx.addRoute('POST', '/api/micro/compile-preview', async (_req, _res, { readJsonBody, sendJson }) => {
    const body = await readJsonBody();
    const store = typeof ctx.getV5Store === 'function' ? ctx.getV5Store() : {};
    const cfg = body && body.config && typeof body.config === 'object' ? body.config : (store.global || {});
    const code = compileDshMicroFragment(cfg);
    sendJson(200, {
      ok: true,
      bytes: Buffer.byteLength(code, 'utf8'),
      code,
    });
  });

  return {
    available: true,
    routes: [
      { method: 'GET', path: '/api/micro/catalog' },
      { method: 'POST', path: '/api/micro/compile-preview' },
    ],
  };
}
