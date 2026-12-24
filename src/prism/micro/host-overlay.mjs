// Strictly Non-Invasive Host Micro-Interaction Overlay (DreamSkin Prism v5.0).
// NEVER replaces, unmounts, or wraps existing React/Vue host DOM nodes.
// Attaches ONLY `pointer-events: none` overlay layer, `data-ds-micro-*` attributes,
// `--lg-*` CSS variables, and `{ passive: true }` listeners on semantic anchors.

import '../optical/motion-engine.js';
import { resolveSlotAssignments, resolveActiveWidgets } from './catalog.mjs';

const motionEngine = globalThis.__agMotionEngine;
const { prefersReducedMotion } = motionEngine;

export const OVERLAY_LAYER_ID = 'ds-micro-overlay-layer';
export const OVERLAY_STYLE_ID = 'ds-micro-overlay-css';

const HOST_ANCHOR_SELECTORS = Object.freeze({
  composer: '[data-composer-card], [data-testid="agent-input-box"], .surface-composer-card, [data-composer-layout], textarea',
  copyBtn: 'button[aria-label*="Copy"], button[title*="Copy"], button[data-testid*="copy"], [data-anim-icon="copy-check"]',
  sendBtn: 'button[data-testid="send-button"], button[data-testid="input-send-button"], button[type="submit"]',
  modelMenu: '[data-testid="model-selector-trigger"], [data-radix-popper-content-wrapper]',
  thoughtToggle: '[data-testid*="thought"], .ag-prism-thought-raw-toggle',
  scrollPane: '[data-testid="conversation-view"], [data-slot="conversation.chat.flow"]',
});

export function buildHostOverlayCss() {
  return `
#${OVERLAY_LAYER_ID} {
  position: fixed;
  inset: 0;
  z-index: 42;
  pointer-events: none !important;
  overflow: hidden;
}
#${OVERLAY_LAYER_ID} .ds-micro-halo {
  position: fixed;
  pointer-events: none !important;
  border-radius: 12px;
  border: 1px solid rgba(var(--prism-accent-rgb, 102, 157, 246), 0.42);
  box-shadow: 0 0 18px rgba(var(--prism-accent-rgb, 102, 157, 246), 0.24);
  opacity: 0;
  transform: scale(0.97);
  transition: opacity 180ms ease, transform 220ms cubic-bezier(0.22, 1.25, 0.36, 1);
}
#${OVERLAY_LAYER_ID} .ds-micro-halo.is-active {
  opacity: 1;
  transform: scale(1);
}
[data-ds-micro-enhanced="1"] {
  --ds-micro-ring-color: var(--lg-on, #669df6);
}
[data-ds-micro-pulse="1"] {
  box-shadow: 0 0 0 2px rgba(var(--prism-accent-rgb, 102, 157, 246), 0.28) !important;
}
@media (prefers-reduced-motion: reduce) {
  #${OVERLAY_LAYER_ID} .ds-micro-halo {
    transition: none !important;
  }
}
`.trim();
}

export function createHostMicroOverlay(opts = {}) {
  const doc = opts.document || (typeof document !== 'undefined' ? document : null);
  const win = opts.window || (typeof window !== 'undefined' ? window : null);

  let disposed = false;
  let active = false;
  let streaming = false;
  let enhancedSet = new WeakSet();
  let cleanupFns = [];
  let overlayEl = null;
  let haloEl = null;
  let styleEl = null;
  let stats = {
    mode: 'pointer-overlay',
    domNodesReplaced: 0,
    domNodesWrapped: 0,
    anchorsTagged: 0,
    passiveListeners: 0,
    overlayActive: false,
  };

  function ensureLayer() {
    if (!doc || !doc.body) return null;
    if (!styleEl && doc.head) {
      styleEl = doc.getElementById?.(OVERLAY_STYLE_ID) || null;
      if (!styleEl && typeof doc.createElement === 'function') {
        styleEl = doc.createElement('style');
        styleEl.id = OVERLAY_STYLE_ID;
        styleEl.textContent = buildHostOverlayCss();
        doc.head.appendChild(styleEl);
      }
    }
    overlayEl = doc.getElementById?.(OVERLAY_LAYER_ID) || overlayEl;
    if (!overlayEl && typeof doc.createElement === 'function') {
      overlayEl = doc.createElement('div');
      overlayEl.id = OVERLAY_LAYER_ID;
      overlayEl.setAttribute('aria-hidden', 'true');
      overlayEl.setAttribute('data-ds-non-invasive', 'pointer-overlay');
      if (overlayEl.style) overlayEl.style.pointerEvents = 'none';
      haloEl = doc.createElement('div');
      haloEl.className = 'ds-micro-halo';
      if (haloEl.style) haloEl.style.pointerEvents = 'none';
      overlayEl.appendChild(haloEl);
      doc.body.appendChild(overlayEl);
    }
    stats.overlayActive = Boolean(overlayEl);
    return overlayEl;
  }

  function flashHaloAt(target) {
    if (!haloEl || !target || typeof target.getBoundingClientRect !== 'function') return;
    if (streaming || (doc && doc.hidden) || prefersReducedMotion()) return;
    try {
      const rect = target.getBoundingClientRect();
      if (!rect || rect.width <= 0 || rect.height <= 0) return;
      if (haloEl.style) {
        haloEl.style.left = `${Math.round(rect.left)}px`;
        haloEl.style.top = `${Math.round(rect.top)}px`;
        haloEl.style.width = `${Math.round(rect.width)}px`;
        haloEl.style.height = `${Math.round(rect.height)}px`;
      }
      haloEl.classList?.add?.('is-active');
      setTimeout(() => {
        try { haloEl?.classList?.remove?.('is-active'); } catch {}
      }, 260);
    } catch {
      // ignore synthetic DOM without getBoundingClientRect
    }
  }

  function tagAnchor(el, slotName, microId) {
    if (!el || typeof el !== 'object' || enhancedSet.has(el)) return;
    // NEVER replace or wrap el; ONLY set data-* attributes and attach passive listeners
    enhancedSet.add(el);
    try {
      el.setAttribute?.('data-ds-micro-enhanced', '1');
      el.setAttribute?.('data-ds-micro-slot', slotName);
      el.setAttribute?.('data-ds-micro-id', microId);
      stats.anchorsTagged += 1;
    } catch {
      // ignore read-only nodes
    }
  }

  function scanAndTagAnchors(slots) {
    if (!doc || typeof doc.querySelectorAll !== 'function') return;
    const mappings = [
      ['inputFx', HOST_ANCHOR_SELECTORS.composer],
      ['actionFx', HOST_ANCHOR_SELECTORS.copyBtn],
      ['actionFx', HOST_ANCHOR_SELECTORS.sendBtn],
      ['overlayFx', HOST_ANCHOR_SELECTORS.modelMenu],
      ['thoughtBar', HOST_ANCHOR_SELECTORS.thoughtToggle],
    ];
    for (const [slotName, selector] of mappings) {
      const slotInfo = slots[slotName];
      if (!slotInfo || !slotInfo.enabled) continue;
      let matches = [];
      try {
        matches = Array.from(doc.querySelectorAll(selector) || []);
      } catch {
        matches = [];
      }
      for (const el of matches) {
        tagAnchor(el, slotName, slotInfo.id);
      }
    }
  }

  function mount(v5Config = {}) {
    if (disposed) return getStatus();
    const g = v5Config.global || v5Config;
    const microCfg = g.microInteractions || {};
    const motionOff = g.motionTier === 'off' || (prefersReducedMotion() && !g.ignoreReducedMotion);
    if (microCfg.enabled === false || motionOff || g.modules?.microMotion === false) {
      teardown();
      return getStatus();
    }

    const slots = resolveSlotAssignments(microCfg);
    const widgets = resolveActiveWidgets(microCfg);
    ensureLayer();
    scanAndTagAnchors(slots);

    if (doc && typeof doc.addEventListener === 'function' && !active) {
      const onPointerDown = (ev) => {
        const target = ev?.target?.closest?.('[data-ds-micro-enhanced="1"]') || ev?.target;
        if (target && target.getAttribute?.('data-ds-micro-enhanced') === '1') {
          flashHaloAt(target);
        }
      };
      const onFocusIn = (ev) => {
        const target = ev?.target;
        if (target && target.getAttribute?.('data-ds-micro-slot') === 'inputFx') {
          flashHaloAt(target);
        }
      };
      const passiveOpts = { passive: true };
      doc.addEventListener('pointerdown', onPointerDown, passiveOpts);
      doc.addEventListener('focusin', onFocusIn, passiveOpts);
      stats.passiveListeners += 2;
      cleanupFns.push(() => {
        try { doc.removeEventListener('pointerdown', onPointerDown, passiveOpts); } catch {}
        try { doc.removeEventListener('focusin', onFocusIn, passiveOpts); } catch {}
      });
    }

    if (overlayEl) {
      overlayEl.setAttribute('data-ds-widget-count', String(widgets.length));
    }
    active = true;
    return getStatus();
  }

  function setStreaming(isStreaming) {
    streaming = Boolean(isStreaming);
    if (overlayEl) {
      overlayEl.setAttribute('data-ds-streaming', streaming ? '1' : '0');
    }
  }

  function teardown() {
    while (cleanupFns.length) {
      const fn = cleanupFns.pop();
      try { fn(); } catch {}
    }
    if (overlayEl && overlayEl.parentNode) {
      try { overlayEl.parentNode.removeChild(overlayEl); } catch {}
    }
    if (styleEl && styleEl.parentNode) {
      try { styleEl.parentNode.removeChild(styleEl); } catch {}
    }
    overlayEl = null;
    haloEl = null;
    styleEl = null;
    enhancedSet = new WeakSet();
    active = false;
    stats.overlayActive = false;
  }

  function getStatus() {
    return {
      ...stats,
      active,
      streaming,
      disposed,
      hasWindow: Boolean(win),
    };
  }

  return {
    mount,
    setStreaming,
    teardown,
    dispose() {
      disposed = true;
      teardown();
    },
    getStatus,
  };
}
