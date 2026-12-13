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
  const overlayCss = `${buildHostOverlayCss()}\n${buildLiquidGlassControlStyles()}`;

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
      layer.appendChild(halo);
      document.body.appendChild(layer);
    }
    return layer;
  }

  function renderWidgetsDock() {
    if (!document.body || !CFG.widgets || !CFG.widgets.length) return;
    var dock = document.getElementById(WIDGET_DOCK_ID);
    if (!dock) {
      dock = document.createElement('div');
      dock.id = WIDGET_DOCK_ID;
      dock.setAttribute('aria-hidden', 'true');
      dock.style.cssText = 'position:fixed;right:14px;bottom:52px;z-index:41;display:flex;gap:6px;pointer-events:none;';
      document.body.appendChild(dock);
    }
    dock.textContent = '';
    for (var i = 0; i < CFG.widgets.length; i += 1) {
      var w = CFG.widgets[i];
      var pill = document.createElement('span');
      pill.setAttribute('data-ds-widget-id', w.id);
      pill.setAttribute('data-skin', CFG.skin);
      pill.style.cssText = 'padding:3px 8px;border-radius:999px;font-size:11px;pointer-events:none;opacity:0.85;background:var(--lg-glass-clear,rgba(22,28,40,0.45));color:var(--lg-foreground,#f2f5fa);border:1px solid rgba(255,255,255,0.16);';
      pill.textContent = w.name;
      dock.appendChild(pill);
    }
  }

  function triggerSlot(slotName, target) {
    pulseCount += 1;
    if (document.hidden || isStreamingNow() || isReduced()) return false;
    var layer = document.getElementById(LAYER_ID);
    var halo = layer && layer.firstChild;
    if (!halo || !target || typeof target.getBoundingClientRect !== 'function') return true;
    try {
      var r = target.getBoundingClientRect();
      if (!r || r.width <= 0 || r.height <= 0) return true;
      halo.style.left = Math.round(r.left) + 'px';
      halo.style.top = Math.round(r.top) + 'px';
      halo.style.width = Math.round(r.width) + 'px';
      halo.style.height = Math.round(r.height) + 'px';
      halo.setAttribute('data-slot', String(slotName || 'actionFx'));
      halo.classList.add('is-active');
      setTimeout(function () { try { halo.classList.remove('is-active'); } catch (_) {} }, 240);
    } catch (_) {}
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
        triggerSlot('actionFx', btn);
      }
    };
    var onFocus = function (ev) {
      var t = ev && ev.target;
      if (t && t.closest) {
        var box = t.closest('[data-composer-card], textarea, [contenteditable="true"]');
        if (box) triggerSlot('inputFx', box);
      }
    };
    document.addEventListener('pointerdown', onDown, { passive: true });
    document.addEventListener('focusin', onFocus, { passive: true });
    cleanups.push(function () {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('focusin', onFocus);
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
