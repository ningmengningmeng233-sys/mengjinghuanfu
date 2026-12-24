// Native Zero-Dependency Spring Implementations of 35 Micro-Interactions (`rb-*`)
// Built solely on `src/prism/optical/motion-engine.js` (`createSpringStepper`, `stepSpring`, `SPRING_PRESETS`).
// Zero React, zero Framer Motion, zero JSX copying, zero component source-code export.

import '../optical/motion-engine.js';
import { NATIVE_SPRING_35 } from './catalog.mjs';

const motionEngine = globalThis.__agMotionEngine;
const { createSpringStepper, stepSpring, SPRING_PRESETS } = motionEngine;

export const NATIVE_SPRING_35_IDS = Object.freeze(NATIVE_SPRING_35.map((x) => x.id));

const SPRING_PROFILES = Object.freeze({
  'rb-bell-toggle': { preset: 'bouncy', mode: 'toggle', stiffness: 460, damping: 18 },
  'rb-branched-menu': { preset: 'snappy', mode: 'toggle', stiffness: 420, damping: 28 },
  'rb-call-chip': { preset: 'gentle', mode: 'ambient', stiffness: 280, damping: 24 },
  'rb-code-slots': { preset: 'snappy', mode: 'action', stiffness: 480, damping: 26 },
  'rb-comet-dial': { preset: 'indicator', mode: 'range', stiffness: 430, damping: 32 },
  'rb-dodge-field': { preset: 'gentle', mode: 'pointer', stiffness: 260, damping: 22 },
  'rb-flip-card': { preset: 'bouncy', mode: 'toggle', stiffness: 360, damping: 22 },
  'rb-flying-button': { preset: 'bouncy', mode: 'action', stiffness: 400, damping: 20 },
  'rb-folder-float': { preset: 'gentle', mode: 'toggle', stiffness: 320, damping: 24 },
  'rb-fuse-button': { preset: 'snappy', mode: 'action', stiffness: 440, damping: 30 },
  'rb-glide-select': { preset: 'indicator', mode: 'tabs', stiffness: 440, damping: 32 },
  'rb-hold-button': { preset: 'bouncy', mode: 'action', stiffness: 390, damping: 24 },
  'rb-jelly-radio': { preset: 'bouncy', mode: 'toggle', stiffness: 420, damping: 18 },
  'rb-lattice-loader': { preset: 'micro', mode: 'loader', stiffness: 360, damping: 24 },
  'rb-paper-crumple': { preset: 'snappy', mode: 'action', stiffness: 400, damping: 28 },
  'rb-peek-rating': { preset: 'bouncy', mode: 'range', stiffness: 410, damping: 21 },
  'rb-prompt-bar': { preset: 'micro', mode: 'ambient', stiffness: 440, damping: 26 },
  'rb-pulse-heart': { preset: 'bouncy', mode: 'toggle', stiffness: 460, damping: 16 },
  'rb-refine-frame': { preset: 'indicator', mode: 'pointer', stiffness: 420, damping: 30 },
  'rb-rubber-segment': { preset: 'bouncy', mode: 'tabs', stiffness: 430, damping: 22 },
  'rb-scrub-field': { preset: 'indicator', mode: 'range', stiffness: 400, damping: 32 },
  'rb-shredder': { preset: 'snappy', mode: 'action', stiffness: 390, damping: 28 },
  'rb-slide-commit': { preset: 'snappy', mode: 'action', stiffness: 410, damping: 26 },
  'rb-sling-button': { preset: 'bouncy', mode: 'action', stiffness: 450, damping: 19 },
  'rb-slosh-gauge': { preset: 'gentle', mode: 'range', stiffness: 250, damping: 16 },
  'rb-spring-check': { preset: 'snappy', mode: 'toggle', stiffness: 450, damping: 24 },
  'rb-squish-switch': { preset: 'bouncy', mode: 'toggle', stiffness: 440, damping: 20 },
  'rb-status-mark': { preset: 'micro', mode: 'ambient', stiffness: 420, damping: 28 },
  'rb-swipe-row': { preset: 'snappy', mode: 'action', stiffness: 400, damping: 28 },
  'rb-swipe-toast': { preset: 'snappy', mode: 'action', stiffness: 380, damping: 26 },
  'rb-tear-ticket': { preset: 'bouncy', mode: 'action', stiffness: 420, damping: 22 },
  'rb-thought-line': { preset: 'gentle', mode: 'ambient', stiffness: 280, damping: 24 },
  'rb-voice-pill': { preset: 'micro', mode: 'ambient', stiffness: 420, damping: 22 },
  'rb-wake-slider': { preset: 'indicator', mode: 'range', stiffness: 430, damping: 30 },
  'rb-warm-tooltip': { preset: 'micro', mode: 'pointer', stiffness: 440, damping: 26 },
});

const NATIVE_SPRING_SIGNATURES = Object.freeze({
  'rb-bell-toggle': { parts: ['rb-bell-dome', 'rb-bell-clapper'], css: '.rb-native-fx[data-rb-id="rb-bell-toggle"], [data-micro-id="rb-bell-toggle"]{gap:6px;}.rb-native-fx[data-rb-id="rb-bell-toggle"] .rb-bell-dome{width:10px;height:10px;border-radius:5px 5px 1px 1px;background:currentColor;transform-origin:50% 0;transition:transform .28s var(--rb-ease);}.rb-native-fx[data-rb-id="rb-bell-toggle"][data-rb-active="1"] .rb-bell-dome{transform:rotate(-18deg) scale(1.1);}' },
  'rb-branched-menu': { parts: ['rb-branch-nodes'], count: 3, itemClass: 'rb-branch-node', css: '.rb-native-fx[data-rb-id="rb-branched-menu"], [data-micro-id="rb-branched-menu"]{gap:6px;}.rb-native-fx[data-rb-id="rb-branched-menu"] .rb-branch-nodes{display:inline-flex;gap:3px;}.rb-native-fx[data-rb-id="rb-branched-menu"] .rb-branch-node{width:5px;height:5px;border-radius:50%;background:currentColor;transition:transform .24s var(--rb-ease);}.rb-native-fx[data-rb-id="rb-branched-menu"][data-rb-active="1"] .rb-branch-node{transform:translateY(-3px);}' },
  'rb-call-chip': { parts: ['rb-call-dot', 'rb-call-label'], css: '.rb-native-fx[data-rb-id="rb-call-chip"], [data-micro-id="rb-call-chip"]{border-radius:999px;gap:7px;padding:5px 11px;}.rb-native-fx[data-rb-id="rb-call-chip"] .rb-call-dot{width:8px;height:8px;border-radius:50%;background:#34d399;box-shadow:0 0 8px #34d399;}' },
  'rb-code-slots': { parts: ['rb-slot-reels'], count: 3, itemClass: 'rb-slot-reel', css: '.rb-native-fx[data-rb-id="rb-code-slots"], [data-micro-id="rb-code-slots"]{font-family:ui-monospace,monospace;gap:6px;}.rb-native-fx[data-rb-id="rb-code-slots"] .rb-slot-reels{display:inline-flex;gap:2px;}.rb-native-fx[data-rb-id="rb-code-slots"] .rb-slot-reel{width:6px;height:12px;border-radius:2px;background:rgba(255,255,255,.22);}' },
  'rb-comet-dial': { parts: ['rb-comet-arc', 'ds-lg-slider-track'], css: '.rb-native-fx[data-rb-id="rb-comet-dial"], [data-micro-id="rb-comet-dial"]{display:inline-flex;align-items:center;gap:8px;min-width:136px;}.rb-native-fx[data-rb-id="rb-comet-dial"] .rb-comet-arc{width:22px;height:22px;border-radius:50%;background:conic-gradient(var(--lg-on,#669df6) var(--ds-value-pct,0%),rgba(255,255,255,.15) 0);}' },
  'rb-dodge-field': { parts: ['rb-dodge-orb'], css: '.rb-native-fx[data-rb-id="rb-dodge-field"], [data-micro-id="rb-dodge-field"]{min-width:96px;gap:6px;}.rb-native-fx[data-rb-id="rb-dodge-field"] .rb-dodge-orb{width:9px;height:9px;border-radius:50%;background:var(--lg-on,#669df6);transition:transform .24s var(--rb-ease);}.rb-native-fx[data-rb-id="rb-dodge-field"]:hover .rb-dodge-orb{transform:translate(5px,-3px);}' },
  'rb-flip-card': { parts: ['rb-card-face'], css: '.rb-native-fx[data-rb-id="rb-flip-card"], [data-micro-id="rb-flip-card"]{perspective:240px;}.rb-native-fx[data-rb-id="rb-flip-card"] .rb-card-face{width:14px;height:14px;border-radius:3px;border:1.5px solid currentColor;transition:transform .34s var(--rb-ease);}.rb-native-fx[data-rb-id="rb-flip-card"][data-rb-active="1"] .rb-card-face{transform:rotateY(180deg);}' },
  'rb-flying-button': { parts: ['rb-wing-glyph'], css: '.rb-native-fx[data-rb-id="rb-flying-button"], [data-micro-id="rb-flying-button"]{gap:6px;}.rb-native-fx[data-rb-id="rb-flying-button"] .rb-wing-glyph{width:10px;height:10px;border-radius:2px 8px 2px 8px;background:currentColor;transition:transform .26s var(--rb-ease);}.rb-native-fx[data-rb-id="rb-flying-button"][data-rb-active="1"] .rb-wing-glyph{transform:translate(4px,-3px) rotate(16deg);}' },
  'rb-folder-float': { parts: ['rb-folder-tab', 'rb-folder-leaf'], css: '.rb-native-fx[data-rb-id="rb-folder-float"], [data-micro-id="rb-folder-float"]{gap:6px;}.rb-native-fx[data-rb-id="rb-folder-float"] .rb-folder-leaf{width:12px;height:9px;border-radius:2px;border:1.5px solid currentColor;transition:transform .24s var(--rb-ease);}.rb-native-fx[data-rb-id="rb-folder-float"][data-rb-active="1"] .rb-folder-leaf{transform:translateY(-3px);}' },
  'rb-fuse-button': { parts: ['rb-fuse-spark'], css: '.rb-native-fx[data-rb-id="rb-fuse-button"], [data-micro-id="rb-fuse-button"]{overflow:hidden;}.rb-native-fx[data-rb-id="rb-fuse-button"] .rb-fuse-spark{position:absolute;left:0;bottom:0;height:2px;width:var(--ds-value-pct,25%);background:linear-gradient(90deg,#f59e0b,#ef4444);transition:width .24s ease;}' },
  'rb-glide-select': { parts: ['rb-glide-pill'], css: '.rb-native-fx[data-rb-id="rb-glide-select"], [data-micro-id="rb-glide-select"]{border-radius:999px;}.rb-native-fx[data-rb-id="rb-glide-select"] .ds-lg-seg-item.is-active{box-shadow:0 2px 10px rgba(88,166,255,.3);}' },
  'rb-hold-button': { parts: ['rb-hold-arc'], css: '.rb-native-fx[data-rb-id="rb-hold-button"], [data-micro-id="rb-hold-button"]{gap:6px;}.rb-native-fx[data-rb-id="rb-hold-button"] .rb-hold-arc{width:11px;height:11px;border-radius:50%;border:2px solid currentColor;border-top-color:transparent;transition:transform .28s var(--rb-ease);}.rb-native-fx[data-rb-id="rb-hold-button"][data-rb-active="1"] .rb-hold-arc{transform:rotate(240deg);}' },
  'rb-jelly-radio': { parts: ['rb-jelly-core'], css: '.rb-native-fx[data-rb-id="rb-jelly-radio"], [data-micro-id="rb-jelly-radio"]{border-radius:999px;}.rb-native-fx[data-rb-id="rb-jelly-radio"] .rb-jelly-core{width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.72);transition:transform .28s cubic-bezier(.22,1.4,.36,1);}.rb-native-fx[data-rb-id="rb-jelly-radio"][data-rb-active="1"] .rb-jelly-core{transform:scale(1.25);background:#fff;}' },
  'rb-lattice-loader': { parts: [], css: '.rb-native-fx[data-rb-id="rb-lattice-loader"], [data-micro-id="rb-lattice-loader"]{display:inline-grid;grid-template-columns:repeat(4,1fr);gap:3px;width:var(--size,36px);height:var(--size,36px);}.rb-native-fx[data-rb-id="rb-lattice-loader"] > span{border-radius:3px;background:var(--color,var(--accent,#669df6));animation:rb-lattice-pulse 1.2s ease-in-out infinite;}.rb-native-fx[data-rb-id="rb-lattice-loader"] > span:nth-child(odd){animation-delay:.25s;}' },
  'rb-paper-crumple': { parts: ['rb-crease-fold'], css: '.rb-native-fx[data-rb-id="rb-paper-crumple"], [data-micro-id="rb-paper-crumple"]{gap:6px;}.rb-native-fx[data-rb-id="rb-paper-crumple"] .rb-crease-fold{width:11px;height:11px;clip-path:polygon(0 0,100% 20%,80% 100%,15% 85%);background:currentColor;opacity:.78;}' },
  'rb-peek-rating': { parts: ['rb-peek-stars', 'ds-lg-slider-track'], count: 5, itemClass: 'rb-peek-star', css: '.rb-native-fx[data-rb-id="rb-peek-rating"], [data-micro-id="rb-peek-rating"]{display:inline-flex;flex-direction:column;gap:4px;min-width:132px;}.rb-native-fx[data-rb-id="rb-peek-rating"] .rb-peek-stars{display:flex;gap:4px;}.rb-native-fx[data-rb-id="rb-peek-rating"] .rb-peek-star{width:10px;height:10px;border-radius:50%;background:rgba(255,255,255,.2);transition:transform .2s var(--rb-ease),background-color .2s ease;}.rb-native-fx[data-rb-id="rb-peek-rating"] .rb-peek-star.is-lit{background:#fbbf24;transform:scale(1.22);}' },
  'rb-prompt-bar': { parts: ['rb-prompt-caret'], css: '.rb-native-fx[data-rb-id="rb-prompt-bar"], [data-micro-id="rb-prompt-bar"]{min-width:136px;justify-content:space-between;border-radius:12px;}.rb-native-fx[data-rb-id="rb-prompt-bar"] .rb-prompt-caret{width:2px;height:12px;border-radius:99px;background:var(--accent,#669df6);animation:rb-thought-sweep 1.2s ease-in-out infinite;}' },
  'rb-pulse-heart': { parts: ['rb-heart-halo'], css: '.rb-native-fx[data-rb-id="rb-pulse-heart"], [data-micro-id="rb-pulse-heart"]{gap:6px;}.rb-native-fx[data-rb-id="rb-pulse-heart"] .rb-heart-halo{width:10px;height:10px;border-radius:50%;background:#fb7185;transition:transform .28s cubic-bezier(.22,1.4,.36,1);}.rb-native-fx[data-rb-id="rb-pulse-heart"][data-rb-active="1"] .rb-heart-halo{transform:scale(1.32);}' },
  'rb-refine-frame': { parts: ['rb-frame-corners'], count: 4, itemClass: 'rb-frame-corner', css: '.rb-native-fx[data-rb-id="rb-refine-frame"], [data-micro-id="rb-refine-frame"]{gap:6px;}.rb-native-fx[data-rb-id="rb-refine-frame"] .rb-frame-corners{display:grid;grid-template-columns:repeat(2,5px);gap:3px;}.rb-native-fx[data-rb-id="rb-refine-frame"] .rb-frame-corner{width:5px;height:5px;border:1px solid currentColor;opacity:.75;}' },
  'rb-rubber-segment': { parts: ['rb-rubber-track'], css: '.rb-native-fx[data-rb-id="rb-rubber-segment"], [data-micro-id="rb-rubber-segment"]{border-radius:14px;}.rb-native-fx[data-rb-id="rb-rubber-segment"] .ds-lg-seg-item.is-active{transform:scale(1.03);}' },
  'rb-scrub-field': { parts: ['rb-scrub-ticks', 'ds-lg-slider-track'], count: 6, itemClass: 'rb-scrub-tick', css: '.rb-native-fx[data-rb-id="rb-scrub-field"], [data-micro-id="rb-scrub-field"]{display:inline-flex;flex-direction:column;gap:4px;min-width:136px;}.rb-native-fx[data-rb-id="rb-scrub-field"] .rb-scrub-ticks{display:flex;justify-content:space-between;}.rb-native-fx[data-rb-id="rb-scrub-field"] .rb-scrub-tick{width:2px;height:6px;background:rgba(255,255,255,.28);}.rb-native-fx[data-rb-id="rb-scrub-field"] .rb-scrub-tick.is-lit{background:var(--lg-on,#58a6ff);}' },
  'rb-shredder': { parts: ['rb-shred-strips'], count: 4, itemClass: 'rb-shred-strip', css: '.rb-native-fx[data-rb-id="rb-shredder"], [data-micro-id="rb-shredder"]{gap:6px;}.rb-native-fx[data-rb-id="rb-shredder"] .rb-shred-strips{display:inline-flex;gap:2px;}.rb-native-fx[data-rb-id="rb-shredder"] .rb-shred-strip{width:2px;height:11px;background:currentColor;opacity:.7;transition:transform .24s var(--rb-ease);}.rb-native-fx[data-rb-id="rb-shredder"][data-rb-active="1"] .rb-shred-strip{transform:translateY(3px);}' },
  'rb-slide-commit': { parts: ['rb-commit-chevron'], css: '.rb-native-fx[data-rb-id="rb-slide-commit"], [data-micro-id="rb-slide-commit"]{border-radius:999px;min-width:116px;justify-content:space-between;}.rb-native-fx[data-rb-id="rb-slide-commit"] .rb-commit-chevron{width:8px;height:8px;border-right:2px solid currentColor;border-top:2px solid currentColor;transform:rotate(45deg);transition:transform .24s var(--rb-ease);}' },
  'rb-sling-button': { parts: ['rb-sling-band'], css: '.rb-native-fx[data-rb-id="rb-sling-button"], [data-micro-id="rb-sling-button"]{gap:6px;}.rb-native-fx[data-rb-id="rb-sling-button"] .rb-sling-band{width:10px;height:3px;border-radius:99px;background:var(--lg-on,#669df6);transform:scaleX(var(--lg-stretch-x,1));}' },
  'rb-slosh-gauge': { parts: ['rb-slosh-wave', 'ds-lg-slider-track'], css: '.rb-native-fx[data-rb-id="rb-slosh-gauge"], [data-micro-id="rb-slosh-gauge"]{display:inline-flex;flex-direction:column;gap:4px;min-width:136px;}.rb-native-fx[data-rb-id="rb-slosh-gauge"] .rb-slosh-wave{height:8px;border-radius:999px;background:linear-gradient(90deg,var(--lg-on,#38bdf8),#818cf8);width:var(--ds-value-pct,0%);transition:width .24s var(--rb-ease);}' },
  'rb-spring-check': { parts: ['rb-check-tick'], css: '.rb-native-fx[data-rb-id="rb-spring-check"], [data-micro-id="rb-spring-check"]{gap:6px;}.rb-native-fx[data-rb-id="rb-spring-check"] .rb-check-tick{width:8px;height:5px;border-left:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(-45deg) scale(.85);opacity:.5;transition:transform .24s var(--rb-ease),opacity .2s ease;}.rb-native-fx[data-rb-id="rb-spring-check"][data-rb-active="1"] .rb-check-tick{opacity:1;transform:rotate(-45deg) scale(1.1);}' },
  'rb-squish-switch': { parts: ['rb-squish-aura'], css: '.rb-native-fx[data-rb-id="rb-squish-switch"], [data-micro-id="rb-squish-switch"]{transition:transform .24s cubic-bezier(.22,1.4,.36,1);}.rb-native-fx[data-rb-id="rb-squish-switch"]:active{transform:scale(1.07,.91);}' },
  'rb-status-mark': { parts: ['rb-status-dot'], css: '.rb-native-fx[data-rb-id="rb-status-mark"], [data-micro-id="rb-status-mark"]{gap:6px;border-radius:999px;}.rb-native-fx[data-rb-id="rb-status-mark"] .rb-status-dot{width:8px;height:8px;border-radius:50%;background:#34d399;box-shadow:0 0 8px rgba(52,211,153,.65);}' },
  'rb-swipe-row': { parts: ['rb-row-card'], css: '.rb-native-fx[data-rb-id="rb-swipe-row"], [data-micro-id="rb-swipe-row"]{min-width:128px;justify-content:space-between;}.rb-native-fx[data-rb-id="rb-swipe-row"] .rb-row-card{width:14px;height:4px;border-radius:99px;background:currentColor;opacity:.5;transition:transform .24s var(--rb-ease);}' },
  'rb-swipe-toast': { parts: ['rb-toast-bar'], css: '.rb-native-fx[data-rb-id="rb-swipe-toast"], [data-micro-id="rb-swipe-toast"]{min-width:124px;border-radius:12px;}.rb-native-fx[data-rb-id="rb-swipe-toast"] .rb-toast-bar{position:absolute;left:8px;right:8px;bottom:2px;height:2px;border-radius:99px;background:var(--lg-on,#669df6);opacity:.65;}' },
  'rb-tear-ticket': { parts: ['rb-ticket-seam'], css: '.rb-native-fx[data-rb-id="rb-tear-ticket"], [data-micro-id="rb-tear-ticket"]{gap:6px;border-style:dashed;}.rb-native-fx[data-rb-id="rb-tear-ticket"] .rb-ticket-seam{width:2px;height:12px;border-left:1.5px dashed currentColor;opacity:.6;}' },
  'rb-thought-line': { parts: [], css: '.rb-native-fx[data-rb-id="rb-thought-line"], [data-micro-id="rb-thought-line"]{height:2px;min-width:120px;border-radius:999px;background:linear-gradient(90deg,transparent,var(--accent,#669df6),#a78bfa,transparent);background-size:200% 100%;animation:rb-thought-sweep 1.8s ease-in-out infinite;}' },
  'rb-voice-pill': { parts: [], css: '.rb-native-fx[data-rb-id="rb-voice-pill"], [data-micro-id="rb-voice-pill"]{display:inline-flex;align-items:center;gap:3px;padding:5px 10px;border-radius:999px;background:var(--lg-glass-clear,rgba(22,28,40,.42));border:1px solid rgba(255,255,255,.16);}.rb-native-fx[data-rb-id="rb-voice-pill"] > i{display:block;width:3px;height:12px;border-radius:99px;background:var(--accent,#669df6);animation:rb-voice-wave .9s ease-in-out infinite alternate;}.rb-native-fx[data-rb-id="rb-voice-pill"] > i:nth-child(2){animation-delay:.15s;height:16px;}.rb-native-fx[data-rb-id="rb-voice-pill"] > i:nth-child(3){animation-delay:.3s;height:10px;}.rb-native-fx[data-rb-id="rb-voice-pill"] > i:nth-child(4){animation-delay:.45s;height:14px;}' },
  'rb-wake-slider': { parts: ['rb-wake-glow', 'ds-lg-slider-track'], css: '.rb-native-fx[data-rb-id="rb-wake-slider"], [data-micro-id="rb-wake-slider"]{display:inline-flex;flex-direction:column;gap:4px;min-width:136px;}.rb-native-fx[data-rb-id="rb-wake-slider"] .rb-wake-glow{height:4px;border-radius:99px;width:var(--ds-value-pct,0%);background:radial-gradient(circle,var(--lg-on,#669df6),transparent);opacity:.65;}' },
  'rb-warm-tooltip': { parts: ['rb-tip-arrow'], css: '.rb-native-fx[data-rb-id="rb-warm-tooltip"], [data-micro-id="rb-warm-tooltip"]{gap:6px;border-radius:10px;}.rb-native-fx[data-rb-id="rb-warm-tooltip"] .rb-tip-arrow{width:7px;height:7px;background:currentColor;transform:rotate(45deg);opacity:.7;}' },
});

function clamp(n, lo, hi) {
  const v = Number(n);
  if (!Number.isFinite(v)) return lo;
  return Math.max(lo, Math.min(hi, v));
}

export function buildNativeSpringCss() {
  return `
/* === DreamSkin Prism 35 Native Spring Micro-Interactions (Zero-Dep, Motion-Engine Driven) === */
.rb-native-fx {
  --rb-ease: var(--lg-spring-ease, cubic-bezier(0.22, 1.25, 0.36, 1));
  position: relative;
  transition: transform 220ms var(--rb-ease), box-shadow 220ms ease, opacity 180ms ease;
}
${Object.values(NATIVE_SPRING_SIGNATURES).map((s) => s.css).join('\n')}

@keyframes rb-thought-sweep { 0% { background-position: 120% 0; } 100% { background-position: -120% 0; } }
@keyframes rb-lattice-pulse { 0%, 100% { transform: scale(0.55); opacity: 0.35; } 50% { transform: scale(1); opacity: 1; } }
@keyframes rb-voice-wave { from { transform: scaleY(0.4); } to { transform: scaleY(1.1); } }

@media (prefers-reduced-motion: reduce) {
  .rb-native-fx, .rb-native-fx * {
    animation: none !important;
    transition: none !important;
  }
}
`.trim();
}

export function createNativeSpringInstance(id, container = null, opts = {}) {
  const profile = SPRING_PROFILES[id] || { preset: 'default', mode: 'action', stiffness: 380, damping: 26 };
  const basePreset = SPRING_PRESETS[profile.preset] || SPRING_PRESETS.default;
  const reducedMotion = Boolean(opts.reducedMotion);
  const skin = opts.skin === 'liquid-glass' ? 'liquid-glass' : 'default';
  const pressStretch = opts.pressStretch === 'none' ? 'none' : 'normal';
  const buttonState = ['glass', 'filled', 'destructive', 'loading'].includes(opts.buttonState) ? opts.buttonState : 'glass';

  let active = Boolean(opts.checked ?? opts.active ?? false);
  let value = Number.isFinite(Number(opts.value)) ? Number(opts.value) : 0;
  let stretch = 1;
  let disposed = false;

  const stepper = createSpringStepper({
    from: active ? 1 : value,
    to: active ? 1 : value,
    stiffness: profile.stiffness ?? basePreset.stiffness,
    damping: profile.damping ?? basePreset.damping,
    mass: basePreset.mass,
    reducedMotion,
  });

  const doc = container && container.ownerDocument ? container.ownerDocument : (typeof document !== 'undefined' ? document : null);
  let rootEl = null;
  let sliderFillEl = null;
  let sliderThumbEl = null;
  let litItems = [];

  function syncDom() {
    if (!rootEl || disposed) return;
    rootEl.setAttribute('data-rb-id', id);
    rootEl.setAttribute('data-micro-id', id);
    rootEl.setAttribute('data-rb-active', active ? '1' : '0');
    if (skin === 'liquid-glass') {
      rootEl.setAttribute('data-skin', 'liquid-glass');
      rootEl.setAttribute('data-press-stretch', pressStretch);
    }
    if (buttonState === 'loading') rootEl.setAttribute('data-loading', 'true');
    if (buttonState === 'destructive') rootEl.setAttribute('data-destructive', 'true');
    if (buttonState === 'filled') rootEl.setAttribute('data-variant', 'filled');

    const snapVal = stepper.snapshot().value;
    const liveVal = Number.isFinite(snapVal) ? snapVal : value;
    const pct = clamp(liveVal, 0, 100);
    const pctStr = `${pct.toFixed(1)}%`;
    rootEl.setAttribute('data-value', String(Number(liveVal.toFixed(2))));

    if (rootEl.style && rootEl.style.setProperty) {
      rootEl.style.setProperty('--lg-stretch-x', String(stretch));
      rootEl.style.setProperty('--lg-stretch-y', String(2 - stretch));
      rootEl.style.setProperty('--ds-value-pct', pctStr);
    }
    if (sliderFillEl && sliderFillEl.style) {
      sliderFillEl.style.width = pctStr;
      sliderFillEl.style.setProperty?.('width', pctStr);
    }
    if (sliderThumbEl && sliderThumbEl.style) {
      sliderThumbEl.style.left = pctStr;
      sliderThumbEl.style.setProperty?.('left', pctStr);
    }
    if (litItems.length > 0) {
      const litCount = Math.round((pct / 100) * litItems.length);
      litItems.forEach((node, idx) => {
        node.classList?.toggle?.('is-lit', idx < litCount);
      });
    }
  }

  function appendRbMotif(sig) {
    if (!sig || !doc) return;
    for (const part of sig.parts || []) {
      if (part === 'ds-lg-slider-track') continue;
      if (sig.count && sig.itemClass && (part === 'rb-branch-nodes' || part === 'rb-slot-reels' || part === 'rb-peek-stars' || part === 'rb-frame-corners' || part === 'rb-scrub-ticks' || part === 'rb-shred-strips')) {
        const group = doc.createElement('span');
        group.className = part;
        for (let i = 0; i < sig.count; i += 1) {
          const item = doc.createElement('span');
          item.className = sig.itemClass;
          group.appendChild(item);
          litItems.push(item);
        }
        rootEl.appendChild(group);
      } else {
        const child = doc.createElement('span');
        child.className = part;
        rootEl.appendChild(child);
      }
    }
  }

  if (container && doc && typeof doc.createElement === 'function') {
    const sig = NATIVE_SPRING_SIGNATURES[id];
    if (id === 'rb-lattice-loader') {
      rootEl = doc.createElement('span');
      rootEl.className = 'rb-native-fx';
      for (let i = 0; i < 16; i += 1) {
        rootEl.appendChild(doc.createElement('span'));
      }
    } else if (id === 'rb-voice-pill') {
      rootEl = doc.createElement('span');
      rootEl.className = 'rb-native-fx';
      for (let i = 0; i < 4; i += 1) {
        rootEl.appendChild(doc.createElement('i'));
      }
    } else if (profile.mode === 'toggle') {
      rootEl = doc.createElement('button');
      rootEl.type = 'button';
      rootEl.className = 'rb-native-fx ds-lg-switch';
      rootEl.setAttribute('role', 'switch');
      appendRbMotif(sig);
      const thumb = doc.createElement('span');
      thumb.className = 'ds-lg-thumb';
      rootEl.appendChild(thumb);
    } else if (profile.mode === 'tabs') {
      rootEl = doc.createElement('div');
      rootEl.className = 'rb-native-fx ds-lg-segment';
      const labels = Array.isArray(opts.items) && opts.items.length ? opts.items : ['1', '2', '3'];
      labels.forEach((lbl, idx) => {
        const b = doc.createElement('button');
        b.type = 'button';
        b.className = `ds-lg-seg-item${idx === 0 ? ' is-active' : ''}`;
        b.textContent = String(lbl);
        rootEl.appendChild(b);
      });
      appendRbMotif(sig);
    } else if (profile.mode === 'range') {
      rootEl = doc.createElement('div');
      rootEl.className = 'rb-native-fx ds-lg-slider';
      appendRbMotif(sig);
      const track = doc.createElement('div');
      track.className = 'ds-lg-slider-track';
      sliderFillEl = doc.createElement('div');
      sliderFillEl.className = 'ds-lg-slider-fill';
      sliderThumbEl = doc.createElement('div');
      sliderThumbEl.className = 'ds-lg-slider-thumb';
      track.appendChild(sliderFillEl);
      track.appendChild(sliderThumbEl);
      rootEl.appendChild(track);
    } else {
      rootEl = doc.createElement('button');
      rootEl.type = 'button';
      rootEl.className = 'rb-native-fx ds-lg-btn';
      appendRbMotif(sig);
      const lblSpan = doc.createElement('span');
      lblSpan.className = 'rb-btn-label';
      lblSpan.textContent = String(opts.label || id.replace(/^rb-/, ''));
      rootEl.appendChild(lblSpan);
    }
    syncDom();
    container.appendChild(rootEl);
  }

  function isStageSuspended() {
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return true;
    if (rootEl && typeof rootEl.closest === 'function') {
      return Boolean(rootEl.closest('.um-paused, .is-scrolling'));
    }
    return false;
  }

  let localRaf = 0;
  function pumpSpring() {
    if (disposed || reducedMotion || isStageSuspended() || typeof requestAnimationFrame !== 'function') return;
    if (localRaf) return;
    let lastTs = typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
    const tick = (now) => {
      localRaf = 0;
      if (disposed || isStageSuspended()) return;
      const dt = Math.min(64, Math.max(4, now - lastTs));
      lastTs = now;
      const res = stepper.step(dt, { reducedMotion });
      const s2 = stepSpring({ value: stretch, velocity: 0 }, dt, { to: 1, stiffness: 440, damping: 26, reducedMotion });
      stretch = s2.value;
      syncDom();
      if (!res.done || Math.abs(stretch - 1) > 0.002) {
        localRaf = requestAnimationFrame(tick);
      }
    };
    localRaf = requestAnimationFrame(tick);
  }

  const inst = {
    id,
    source: 'native-spring',
    mode: profile.mode,
    skin,
    pressStretch,
    buttonState,
    element: rootEl,
    trigger(nextVal) {
      if (disposed) return this.snapshot();
      active = typeof nextVal === 'boolean' ? nextVal : !active;
      const target = typeof nextVal === 'number' ? clamp(nextVal, 0, 100) : (active ? 1 : 0);
      value = target;
      stepper.setTarget(target, { reducedMotion });
      if (pressStretch === 'normal' && !reducedMotion) stretch = 1.045;
      if (reducedMotion) stepper.snap(target);
      syncDom();
      pumpSpring();
      return this.snapshot();
    },
    setValue(nextVal) {
      if (disposed) return this.snapshot();
      value = clamp(nextVal, 0, 100);
      stepper.setTarget(value, { reducedMotion });
      if (reducedMotion) stepper.snap(value);
      syncDom();
      pumpSpring();
      return this.snapshot();
    },
    step(dtMs = 16.667, overrideOpts = {}) {
      if (disposed) return { value, target: value, velocity: 0, done: true };
      const res = stepper.step(dtMs, { reducedMotion, ...overrideOpts });
      const s2 = stepSpring({ value: stretch, velocity: 0 }, dtMs, {
        to: 1,
        stiffness: 440,
        damping: 26,
        reducedMotion,
      });
      stretch = s2.value;
      syncDom();
      return res;
    },
    snapshot() {
      return {
        id,
        source: 'native-spring',
        mode: profile.mode,
        active,
        value,
        skin,
        pressStretch,
        buttonState,
        stretch,
        spring: stepper.snapshot(),
      };
    },
    dispose() {
      disposed = true;
      if (localRaf && typeof cancelAnimationFrame === 'function') {
        try { cancelAnimationFrame(localRaf); } catch {}
        localRaf = 0;
      }
      if (rootEl && rootEl.parentNode) {
        try { rootEl.parentNode.removeChild(rootEl); } catch {}
      }
      rootEl = null;
    },
  };

  if (rootEl && typeof rootEl.addEventListener === 'function' && profile.mode !== 'loader') {
    if (profile.mode === 'tabs') {
      rootEl.addEventListener('click', (ev) => {
        const btn = ev.target && ev.target.closest ? ev.target.closest('.ds-lg-seg-item') : null;
        if (!btn) return;
        const siblings = rootEl.querySelectorAll ? rootEl.querySelectorAll('.ds-lg-seg-item') : [];
        siblings.forEach((b, i) => {
          const hit = b === btn;
          b.classList?.toggle?.('is-active', hit);
          if (hit) inst.setValue(i * 50);
        });
      });
    } else if (profile.mode === 'range') {
      const updateFromX = (clientX) => {
        const rect = rootEl.getBoundingClientRect ? rootEl.getBoundingClientRect() : null;
        if (!rect || rect.width <= 0) return;
        inst.setValue(Math.round(clamp((clientX - rect.left) / rect.width, 0, 1) * 100));
      };
      let dragging = false;
      rootEl.addEventListener('pointerdown', (ev) => {
        dragging = true;
        updateFromX(ev.clientX);
        try { rootEl.setPointerCapture?.(ev.pointerId); } catch {}
      });
      rootEl.addEventListener('pointermove', (ev) => {
        if (dragging) updateFromX(ev.clientX);
      });
      const stop = () => { dragging = false; };
      rootEl.addEventListener('pointerup', stop);
      rootEl.addEventListener('pointercancel', stop);
    } else {
      rootEl.addEventListener('click', () => inst.trigger());
    }
  }

  return inst;
}
