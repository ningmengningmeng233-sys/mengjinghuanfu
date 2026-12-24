// Unified 89-Item Native Micro-Interaction Engine & Scheduler (DreamSkin Prism v5.0).
// Read-only consumer of `src/prism/optical/motion-engine.js` (`createScheduler`, `prefersReducedMotion`, `getMotionTier`).
// Supports 100% native own-UI mounting (Studio / Prism Dock / Workshop / Widgets) and
// strictly non-invasive `pointer-events: none` host enhancement via `host-overlay.mjs`.

import '../optical/motion-engine.js';
import {
  CATALOG_SUMMARY,
  LIQUID_GLASS_CONTROL_SKINS,
  MICRO_CATALOG_89,
  MICRO_CATEGORIES,
  MICRO_SLOT_META,
  MICRO_SLOT_NAMES,
  getMicroById,
  isMicroItemEnabled,
  listMicroCatalog,
  listSlotOptions,
  listWidgetCatalog,
  resolveActiveWidgets,
  resolveSlotAssignments,
} from './catalog.mjs';
import {
  UI_MOMENTS_54_IDS,
  buildLiquidGlassControlStyles,
  buildUiMomentsCss,
  createUiMomentInstance,
} from './ui-moments-54.mjs';
import {
  NATIVE_SPRING_35_IDS,
  buildNativeSpringCss,
  createNativeSpringInstance,
} from './native-spring-35.mjs';
import { createHostMicroOverlay } from './host-overlay.mjs';

const motionEngine = globalThis.__agMotionEngine;
const { createScheduler, prefersReducedMotion, getMotionTier } = motionEngine;

export {
  CATALOG_SUMMARY,
  LIQUID_GLASS_CONTROL_SKINS,
  MICRO_CATALOG_89,
  MICRO_CATEGORIES,
  MICRO_SLOT_META,
  MICRO_SLOT_NAMES,
  getMicroById,
  isMicroItemEnabled,
  listMicroCatalog,
  listSlotOptions,
  listWidgetCatalog,
  resolveActiveWidgets,
  resolveSlotAssignments,
  buildLiquidGlassControlStyles,
  buildUiMomentsCss,
  buildNativeSpringCss,
};

export function createMicroInstance(id, container = null, opts = {}) {
  const entry = getMicroById(id);
  if (!entry) {
    throw new Error(`Unknown micro-interaction id: ${id}`);
  }
  if (entry.source === 'ui-moments') {
    return createUiMomentInstance(id, container, opts);
  }
  return createNativeSpringInstance(id, container, opts);
}

export function buildAllMicroCss() {
  return `${buildUiMomentsCss()}\n\n${buildNativeSpringCss()}`;
}

export function createMicroEngine(opts = {}) {
  const doc = opts.document || (typeof document !== 'undefined' ? document : null);
  const win = opts.window || (typeof window !== 'undefined' ? window : null);

  let streaming = Boolean(opts.streaming);
  let visible = opts.visible !== undefined ? Boolean(opts.visible) : true;
  let ignoreReducedMotion = Boolean(opts.ignoreReducedMotion);
  let motionTier = opts.motionTier || 'ultra';
  let disposed = false;

  const instances = new Set();
  const offscreenPaused = new WeakMap();
  const hostOverlay = createHostMicroOverlay({ document: doc, window: win });

  let ioObserver = null;
  if (win && typeof win.IntersectionObserver === 'function') {
    try {
      ioObserver = new win.IntersectionObserver((entries) => {
        for (const ent of entries) {
          offscreenPaused.set(ent.target, !ent.isIntersecting);
          if (ent.target.classList) {
            ent.target.classList.toggle('um-paused', !ent.isIntersecting);
          }
        }
      }, { threshold: 0.01 });
    } catch {
      ioObserver = null;
    }
  }

  const scheduler = createScheduler({
    isHidden: () => Boolean(doc && doc.hidden),
    isStreaming: () => Boolean(streaming),
    isVisible: () => Boolean(visible && !disposed),
    isReducedMotion: () => {
      if (motionTier === 'off') return true;
      if (ignoreReducedMotion) return false;
      return prefersReducedMotion();
    },
    requestFrame: opts.requestFrame,
    cancelFrame: opts.cancelFrame,
    minFrameGapMs: opts.minFrameGapMs ?? 16,
    maxDtMs: opts.maxDtMs ?? 100,
    maxActiveTasks: opts.maxActiveTasks ?? 48,
  });

  function observeOffscreen(el) {
    if (ioObserver && el && typeof ioObserver.observe === 'function') {
      try { ioObserver.observe(el); } catch {}
    }
  }

  function spawn(id, container = null, instanceOpts = {}) {
    if (disposed) return null;
    const reduced = motionTier === 'off' || (!ignoreReducedMotion && prefersReducedMotion());
    const inst = createMicroInstance(id, container, {
      ...instanceOpts,
      reducedMotion: instanceOpts.reducedMotion ?? reduced,
    });
    instances.add(inst);
    if (inst.element) observeOffscreen(inst.element);

    const taskHandle = scheduler.start((dtMs, _now, meta) => {
      if (disposed) return false;
      if (inst.element && offscreenPaused.get(inst.element)) return true;
      const stepRes = inst.step(dtMs, { reducedMotion: Boolean(meta?.reduced) });
      return !stepRes.done;
    });

    const origDispose = inst.dispose;
    inst.dispose = () => {
      taskHandle.stop();
      instances.delete(inst);
      if (ioObserver && inst.element) {
        try { ioObserver.unobserve(inst.element); } catch {}
      }
      origDispose();
    };
    return inst;
  }

  function applyConfig(v5Config = {}) {
    const g = v5Config.global || v5Config;
    motionTier = getMotionTier(g.motionTier || 'ultra');
    ignoreReducedMotion = Boolean(g.ignoreReducedMotion);
    if (g.microInteractions?.enabled === false || motionTier === 'off') {
      scheduler.pause();
    } else {
      scheduler.wake();
    }
    return {
      motionTier,
      slots: resolveSlotAssignments(g.microInteractions || {}),
      widgets: resolveActiveWidgets(g.microInteractions || {}),
    };
  }

  function mountOwnUi(root, v5Config = {}) {
    const g = v5Config.global || v5Config;
    const microCfg = g.microInteractions || {};
    const lgCfg = g.appearance?.liquidGlass || {};
    const skin = lgCfg.glassMaterial && lgCfg.glassMaterial !== 'classic-frost' ? 'liquid-glass' : 'default';
    const pressStretch = lgCfg.pressStretch === 'none' ? 'none' : 'normal';
    const slots = resolveSlotAssignments(microCfg);
    const widgets = resolveActiveWidgets(microCfg);

    const mounted = [];
    if (root && typeof root.querySelectorAll === 'function') {
      const slotHosts = Array.from(root.querySelectorAll('[data-micro-slot]') || []);
      for (const hostEl of slotHosts) {
        const slotName = hostEl.getAttribute('data-micro-slot');
        const assigned = slots[slotName];
        if (!assigned || !assigned.enabled) continue;
        const inst = spawn(assigned.id, hostEl, { skin, pressStretch });
        if (inst) mounted.push(inst);
      }
    }
    return { mountedCount: mounted.length, mounted, widgets, slots };
  }

  function mountHostNonInvasive(v5Config = {}) {
    applyConfig(v5Config);
    return hostOverlay.mount(v5Config);
  }

  function setStreaming(nextStreaming) {
    streaming = Boolean(nextStreaming);
    hostOverlay.setStreaming(streaming);
    if (streaming) scheduler.pause();
    else scheduler.wake();
  }

  function setVisible(nextVisible) {
    visible = Boolean(nextVisible);
    if (!visible) scheduler.pause();
    else scheduler.wake();
  }

  function getStats() {
    return {
      catalogTotal: MICRO_CATALOG_89.length,
      uiMomentsCount: UI_MOMENTS_54_IDS.length,
      nativeSpringCount: NATIVE_SPRING_35_IDS.length,
      activeInstances: instances.size,
      streaming,
      visible,
      motionTier,
      scheduler: scheduler.getStats(),
      hostOverlay: hostOverlay.getStatus(),
    };
  }

  function dispose() {
    disposed = true;
    for (const inst of [...instances]) {
      try { inst.dispose(); } catch {}
    }
    instances.clear();
    hostOverlay.dispose();
    if (ioObserver) {
      try { ioObserver.disconnect(); } catch {}
      ioObserver = null;
    }
    scheduler.dispose();
  }

  return {
    spawn,
    applyConfig,
    mountOwnUi,
    mountHostNonInvasive,
    setStreaming,
    setVisible,
    getStats,
    dispose,
  };
}
