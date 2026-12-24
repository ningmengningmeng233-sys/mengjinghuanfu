// Pure Zero-Dependency Implementation of 54 UI-Moments Controls (36) & Loaders (18)
// + Glisse Liquid Glass Control Skins (`Switch`, `SegmentedControl`, `Slider`, `Button`, `Navigation`).
// Driven by `src/prism/optical/motion-engine.js` (`createSpringStepper`, `stepSpring`, `SPRING_PRESETS`).
// Zero React, zero Framer Motion, zero external dependencies, zero source export.

import '../optical/motion-engine.js';
import { UI_MOMENTS_CONTROLS_36, UI_MOMENTS_LOADERS_18 } from './catalog.mjs';

const motionEngine = globalThis.__agMotionEngine;
const { createSpringStepper, stepSpring, SPRING_PRESETS } = motionEngine;

export const UI_MOMENTS_CONTROLS_36_IDS = Object.freeze(UI_MOMENTS_CONTROLS_36.map((x) => x.id));
export const UI_MOMENTS_LOADERS_18_IDS = Object.freeze(UI_MOMENTS_LOADERS_18.map((x) => x.id));
export const UI_MOMENTS_54_IDS = Object.freeze([...UI_MOMENTS_CONTROLS_36_IDS, ...UI_MOMENTS_LOADERS_18_IDS]);

export const LOADER_PARTS_MAP = Object.freeze({
  'paper-fold': ['leaf leaf-back', 'leaf leaf-middle', 'leaf leaf-front'],
  'signal-return': ['route route-out', 'route route-back', 'terminal terminal-start', 'terminal terminal-end', 'signal'],
  'tide-ring': ['track', 'arc'],
  'stack-blocks': ['block block-1', 'block block-2', 'block block-3'],
  'metronome-dot': ['wall wall-left', 'wall wall-right', 'dot'],
  'rising-words': ['ch ch-0', 'ch ch-1', 'ch ch-2', 'ch ch-3', 'ch ch-4', 'ch ch-5', 'ch ch-6'],
  'dot-field': Array.from({ length: 9 }, (_, i) => `cell cell-${(i % 3) + Math.floor(i / 3)}`),
  'sand-turn': ['cap cap-top', 'cap cap-bottom', 'bulb bulb-top', 'bulb bulb-bottom', 'sand sand-top', 'sand sand-bottom', 'stream'],
  'draft-card': ['avatar', 'line line-1', 'line line-2', 'line line-3'],
  'clock-hands': ['face', 'tick tick-1', 'tick tick-2', 'tick tick-3', 'tick tick-4', 'hand hand-hour', 'hand hand-minute', 'pin'],
  'orbit-pair': ['path', 'star star-a', 'star star-b'],
  'level-bars': ['bar bar-0', 'bar bar-1', 'bar bar-2', 'bar bar-3', 'bar bar-4'],
  'square-lap': ['frame', 'runner'],
  'pendulum': ['pivot', 'arm'],
  'nested-squares': ['box box-1', 'box box-2', 'box box-3'],
  'gap-ring': ['ring'],
  'pixel-snake': Array.from({ length: 16 }, (_, i) => {
    const r = Math.floor(i / 4);
    const c = i % 4;
    return `px px-${r * 4 + (r % 2 ? 3 - c : c)}`;
  }),
  'flip-tile': ['tile'],
});

const CONTROL_PRESETS = Object.freeze({
  'ink-switch': { spring: 'snappy', kind: 'toggle' },
  'detent-dial': { spring: 'indicator', kind: 'range', min: 0, max: 100, step: 10 },
  'hold-confirm': { spring: 'bouncy', kind: 'hold' },
  'odometer-stepper': { spring: 'snappy', kind: 'stepper', min: 0, max: 99 },
  'leaf-tabs': { spring: 'indicator', kind: 'tabs' },
  'tide-progress': { spring: 'gentle', kind: 'progress', min: 0, max: 100 },
  'stroke-checklist': { spring: 'snappy', kind: 'toggle' },
  'pebble-rating': { spring: 'bouncy', kind: 'range', min: 1, max: 5, step: 1 },
  'notch-slider': { spring: 'indicator', kind: 'range', min: 0, max: 4, step: 1 },
  'strength-meter': { spring: 'snappy', kind: 'range', min: 0, max: 4, step: 1 },
  'chip-input': { spring: 'micro', kind: 'action' },
  'plan-picker': { spring: 'indicator', kind: 'tabs' },
  'copy-morph': { spring: 'micro', kind: 'action' },
  'like-burst': { spring: 'bouncy', kind: 'toggle' },
  'paper-plane': { spring: 'bouncy', kind: 'action' },
  'download-ring': { spring: 'gentle', kind: 'progress', min: 0, max: 100 },
  'code-shake': { spring: 'snappy', kind: 'action' },
  'bell-toggle': { spring: 'bouncy', kind: 'toggle' },
  'magnet-grid': { spring: 'gentle', kind: 'pointer' },
  'jelly-pad': { spring: 'bouncy', kind: 'drag' },
  'hue-orbit': { spring: 'indicator', kind: 'range', min: 0, max: 360, step: 1 },
  'merge-drops': { spring: 'gentle', kind: 'drag' },
  'pull-cord': { spring: 'bouncy', kind: 'toggle' },
  'flip-coin': { spring: 'bouncy', kind: 'toggle' },
  'ripple-pad': { spring: 'gentle', kind: 'pointer' },
  'bloom-toggle': { spring: 'bouncy', kind: 'toggle' },
  'swipe-confirm': { spring: 'snappy', kind: 'action' },
  'pull-refresh': { spring: 'gentle', kind: 'action' },
  'elastic-string': { spring: 'bouncy', kind: 'drag' },
  'domino-row': { spring: 'snappy', kind: 'toggle' },
  'rocker-switch': { spring: 'snappy', kind: 'toggle' },
  'scrub-wave': { spring: 'indicator', kind: 'range', min: 0, max: 100, step: 1 },
  'snap-grid': { spring: 'indicator', kind: 'drag' },
  'radial-menu': { spring: 'bouncy', kind: 'toggle' },
  'step-track': { spring: 'indicator', kind: 'range', min: 1, max: 4, step: 1 },
  'breath-orb': { spring: 'gentle', kind: 'ambient' },
});

const CONTROL_SIGNATURES = Object.freeze({
  'ink-switch': { parts: ['ds-um-ink-halo', 'ds-lg-thumb'], css: '.ds-um-ink-switch, [data-micro-id="ink-switch"]{overflow:visible;}.ds-um-ink-switch .ds-um-ink-halo{position:absolute;inset:-4px;border-radius:999px;background:radial-gradient(circle,color-mix(in srgb,var(--lg-on,#58a6ff) 36%,transparent),transparent 72%);opacity:0;transform:scale(.82);transition:opacity .22s ease,transform .28s var(--lg-control-ease);}.ds-um-ink-switch.is-on .ds-um-ink-halo{opacity:1;transform:scale(1.06);}' },
  'detent-dial': { parts: ['ds-um-dial-ring', 'ds-lg-slider-track'], css: '.ds-lg-slider.ds-um-detent-dial, .ds-um-detent-dial{position:relative;display:inline-flex;align-items:center;gap:10px;width:152px;height:32px;padding:0 2px;}.ds-um-detent-dial .ds-um-dial-ring{position:relative;flex-shrink:0;width:28px;height:28px;border-radius:50%;border:2px solid rgba(255,255,255,.32);background:radial-gradient(circle at 50% 42%,rgba(255,255,255,.16),transparent 70%);}.ds-um-detent-dial .ds-um-dial-needle{position:absolute;left:50%;bottom:50%;width:2px;height:10px;margin-left:-1px;border-radius:99px;background:var(--lg-on,#669df6);transform-origin:50% 100%;transform:rotate(var(--ds-dial-deg,-135deg));}.ds-um-detent-dial .ds-lg-slider-track{flex:1;min-width:72px;}' },
  'hold-confirm': { parts: ['ds-um-hold-ring', 'ds-um-btn-label'], css: '.ds-lg-btn.ds-um-hold-confirm, .ds-um-hold-confirm, [data-micro-id="hold-confirm"]{position:relative;overflow:hidden;padding-left:30px;padding-right:12px;}.ds-um-hold-confirm .ds-um-hold-ring{position:absolute;left:9px;width:14px;height:14px;border-radius:50%;border:2px solid rgba(255,255,255,.26);border-top-color:var(--lg-on,#669df6);transition:transform .28s var(--lg-control-ease);}.ds-um-hold-confirm.is-on .ds-um-hold-ring{transform:rotate(360deg) scale(1.1);}' },
  'odometer-stepper': { parts: ['ds-um-step-dec', 'ds-um-digit-slot', 'ds-um-step-inc'], css: '.ds-um-odometer-stepper, [data-micro-id="odometer-stepper"]{display:inline-flex;align-items:center;gap:6px;padding:3px 8px;border-radius:10px;border:1px solid rgba(255,255,255,.16);background:var(--lg-glass-clear,rgba(255,255,255,.06));}.ds-um-odometer-stepper .ds-um-digit-slot{min-width:24px;text-align:center;font-variant-numeric:tabular-nums;font-weight:700;transition:transform .18s var(--lg-control-ease);}' },
  'leaf-tabs': { parts: ['ds-um-leaf-glider'], css: '.ds-um-leaf-tabs, [data-micro-id="leaf-tabs"]{border-radius:16px 6px 16px 6px;}.ds-um-leaf-tabs .ds-lg-seg-item.is-active{border-radius:13px 4px 13px 4px;box-shadow:0 4px 14px rgba(102,157,246,.28);}' },
  'tide-progress': { parts: ['ds-um-tide-wave', 'ds-lg-slider-track'], css: '.ds-lg-slider.ds-um-tide-progress, .ds-um-tide-progress{position:relative;display:inline-flex;flex-direction:column;align-items:stretch;justify-content:center;gap:8px;width:146px;height:auto;padding:4px 2px;}.ds-um-tide-progress .ds-um-tide-wave{height:6px;border-radius:999px;background:linear-gradient(90deg,var(--lg-on,#58a6ff),#a78bfa);width:max(14%,var(--ds-value-pct,0%));opacity:.65;transition:width .24s ease;}' },
  'stroke-checklist': { parts: ['ds-um-check-box', 'ds-um-check-text'], css: '.ds-lg-switch.ds-um-stroke-checklist, .ds-um-stroke-checklist{display:inline-flex;align-items:center;justify-content:flex-start;gap:8px;width:auto;min-width:106px;height:30px;padding:0 12px;border-radius:10px;font-size:12px;font-weight:600;color:var(--lg-foreground,#f2f5fa);}.ds-um-stroke-checklist .ds-um-check-box{width:15px;height:15px;flex-shrink:0;border-radius:4px;border:1.5px solid currentColor;display:grid;place-items:center;background:rgba(255,255,255,.06);transition:background-color .18s ease,border-color .18s ease;}.ds-um-stroke-checklist.is-on .ds-um-check-box{background:rgba(255,255,255,.22);border-color:#fff;}.ds-um-stroke-checklist .ds-um-check-stroke{width:8px;height:4.5px;border-left:2px solid transparent;border-bottom:2px solid transparent;transform:rotate(-45deg) scale(.6);margin-top:-2px;transition:transform .2s var(--lg-control-ease),border-color .18s ease;}.ds-um-stroke-checklist.is-on .ds-um-check-stroke{border-left-color:#fff;border-bottom-color:#fff;transform:rotate(-45deg) scale(1);}.ds-um-stroke-checklist .ds-um-check-text{white-space:nowrap;transition:opacity .2s ease;}.ds-um-stroke-checklist.is-on .ds-um-check-text{text-decoration:line-through;opacity:.78;}' },
  'pebble-rating': { parts: ['ds-um-pebbles', 'ds-lg-slider-track'], count: 5, itemClass: 'ds-um-pebble', css: '.ds-lg-slider.ds-um-pebble-rating, .ds-um-pebble-rating{display:inline-flex;flex-direction:column;align-items:stretch;justify-content:center;gap:8px;width:142px;height:auto;padding:4px 2px;}.ds-um-pebble-rating .ds-um-pebbles{display:flex;justify-content:space-between;gap:5px;padding:0 4px;}.ds-um-pebble-rating .ds-um-pebble{width:15px;height:12px;border-radius:46% 54% 52% 48%;background:rgba(148,163,184,.28);transition:transform .2s var(--lg-control-ease),background-color .2s ease;}.ds-um-pebble-rating .ds-um-pebble.is-lit{background:#fbbf24;transform:scale(1.16);box-shadow:0 0 8px rgba(251,191,36,.45);}' },
  'notch-slider': { parts: ['ds-um-notches', 'ds-lg-slider-track'], count: 5, itemClass: 'ds-um-notch', css: '.ds-lg-slider.ds-um-notch-slider, .ds-um-notch-slider{display:inline-flex;flex-direction:column;align-items:stretch;justify-content:center;gap:8px;width:146px;height:auto;padding:4px 2px;}.ds-um-notch-slider .ds-um-notches{display:flex;justify-content:space-between;padding:0 4px;}.ds-um-notch-slider .ds-um-notch{width:3px;height:7px;border-radius:99px;background:rgba(148,163,184,.36);transition:background-color .16s ease,transform .16s ease;}.ds-um-notch-slider .ds-um-notch.is-lit{background:var(--lg-on,#669df6);transform:scaleY(1.35);}' },
  'strength-meter': { parts: ['ds-um-seg-bars', 'ds-lg-slider-track'], count: 4, itemClass: 'ds-um-seg-bar', css: '.ds-lg-slider.ds-um-strength-meter, .ds-um-strength-meter{display:inline-flex;flex-direction:column;align-items:stretch;justify-content:center;gap:8px;width:142px;height:auto;padding:4px 2px;}.ds-um-strength-meter .ds-um-seg-bars{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;}.ds-um-strength-meter .ds-um-seg-bar{height:6px;border-radius:99px;background:rgba(148,163,184,.22);transition:background-color .2s ease,transform .2s ease;}.ds-um-strength-meter .ds-um-seg-bar.is-lit{background:#34d399;transform:scaleY(1.15);}' },
  'chip-input': { parts: ['ds-um-chip-tag', 'ds-um-chip-dot'], css: '.ds-um-chip-input, [data-micro-id="chip-input"]{gap:6px;border-radius:999px;}.ds-um-chip-input .ds-um-chip-dot{width:7px;height:7px;border-radius:50%;background:var(--lg-on,#669df6);box-shadow:0 0 8px var(--lg-on,#669df6);}' },
  'plan-picker': { parts: ['ds-um-plan-badge'], css: '.ds-um-plan-picker, [data-micro-id="plan-picker"]{padding:4px;gap:4px;border-radius:14px;}.ds-um-plan-picker .ds-lg-seg-item.is-active{border:1px solid rgba(102,157,246,.52);transform:translateY(-1px);}' },
  'copy-morph': { parts: ['ds-um-copy-glyph', 'ds-um-btn-label'], css: '.ds-um-copy-morph, [data-micro-id="copy-morph"]{gap:6px;}.ds-um-copy-morph .ds-um-copy-glyph{width:11px;height:13px;border:1.5px solid currentColor;border-radius:2px;transition:transform .2s var(--lg-control-ease),border-color .2s ease;}.ds-um-copy-morph.is-on .ds-um-copy-glyph{transform:scale(.9) rotate(12deg);border-color:#34d399;}' },
  'like-burst': { parts: ['ds-um-burst-ring', 'ds-um-heart-core'], css: '.ds-lg-switch.ds-um-like-burst, .ds-um-like-burst{display:inline-flex;align-items:center;justify-content:center;width:auto;min-width:78px;height:30px;padding:0 12px;gap:6px;border-radius:999px;font-size:12px;font-weight:700;color:var(--lg-foreground,#f2f5fa);}.ds-lg-switch.ds-um-like-burst.is-on{background:rgba(244,63,94,.24);border-color:rgba(251,113,133,.65);color:#fda4af;}.ds-um-like-burst .ds-um-burst-ring{width:13px;height:13px;border-radius:50%;border:1.5px dashed currentColor;transition:transform .26s var(--lg-control-ease);}.ds-um-like-burst.is-on .ds-um-burst-ring{transform:scale(1.3) rotate(45deg);border-color:#fb7185;}.ds-um-like-burst .ds-um-heart-core{font-size:13px;line-height:1;transition:transform .24s var(--lg-control-ease);}.ds-um-like-burst.is-on .ds-um-heart-core{color:#fb7185;transform:scale(1.22);}' },
  'paper-plane': { parts: ['ds-um-plane-wing', 'ds-um-btn-label'], css: '.ds-um-paper-plane, [data-micro-id="paper-plane"]{gap:6px;overflow:hidden;}.ds-um-paper-plane .ds-um-plane-wing{width:12px;height:10px;clip-path:polygon(0 50%,100% 0,68% 100%,45% 64%);background:currentColor;transition:transform .28s var(--lg-control-ease);}.ds-um-paper-plane.is-on .ds-um-plane-wing{transform:translate(5px,-3px) scale(1.12);}' },
  'download-ring': { parts: ['ds-um-ring-arc', 'ds-lg-slider-track'], css: '.ds-lg-slider.ds-um-download-ring, .ds-um-download-ring{display:inline-flex;align-items:center;gap:10px;width:148px;height:32px;padding:0 2px;}.ds-um-download-ring .ds-um-ring-arc{flex-shrink:0;width:24px;height:24px;border-radius:50%;background:conic-gradient(var(--lg-on,#58a6ff) var(--ds-value-pct,0%),rgba(148,163,184,.22) 0);mask:radial-gradient(farthest-side,transparent 62%,#000 64%);}.ds-um-download-ring .ds-lg-slider-track{flex:1;min-width:72px;}' },
  'code-shake': { parts: ['ds-um-code-glyph', 'ds-um-btn-label'], css: '.ds-um-code-shake, [data-micro-id="code-shake"]{font-family:ui-monospace,monospace;gap:6px;}.ds-um-code-shake .ds-um-code-glyph{font-weight:700;opacity:.85;transition:transform .16s ease;}.ds-um-code-shake.is-on .ds-um-code-glyph{transform:translateX(2px);color:#f87171;}' },
  'bell-toggle': { parts: ['ds-um-bell-dome', 'ds-lg-thumb'], css: '.ds-um-bell-toggle, [data-micro-id="bell-toggle"]{padding-left:6px;}.ds-um-bell-toggle .ds-um-bell-dome{width:8px;height:8px;border-radius:4px 4px 1px 1px;background:rgba(255,255,255,.88);transform-origin:50% 0;transition:transform .28s var(--lg-control-ease);}.ds-um-bell-toggle.is-on .ds-um-bell-dome{transform:rotate(-16deg) scale(1.1);}' },
  'magnet-grid': { parts: ['ds-um-mag-cells'], count: 9, itemClass: 'ds-um-mag-dot', css: '.ds-um-magnet-grid, [data-micro-id="magnet-grid"]{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;}.ds-um-magnet-grid .ds-um-mag-cells{display:grid;grid-template-columns:repeat(3,4px);gap:2px;}.ds-um-magnet-grid .ds-um-mag-dot{width:4px;height:4px;border-radius:50%;background:currentColor;opacity:.65;transition:transform .2s var(--lg-control-ease);}' },
  'jelly-pad': { parts: ['ds-um-jelly-blob'], css: '.ds-um-jelly-pad, [data-micro-id="jelly-pad"]{border-radius:16px 12px 18px 10px;transition:transform .28s cubic-bezier(.22,1.35,.36,1),border-radius .24s ease;}.ds-um-jelly-pad:active{border-radius:10px 18px 12px 16px;transform:scale(1.06,.92);}' },
  'hue-orbit': { parts: ['ds-um-hue-wheel', 'ds-lg-slider-track'], css: '.ds-lg-slider.ds-um-hue-orbit, .ds-um-hue-orbit{display:inline-flex;align-items:center;gap:10px;width:148px;height:32px;padding:0 2px;}.ds-um-hue-orbit .ds-um-hue-wheel{flex-shrink:0;width:24px;height:24px;border-radius:50%;background:conic-gradient(#f87171,#fbbf24,#34d399,#60a5fa,#a78bfa,#f87171);transform:rotate(var(--ds-dial-deg,0deg));}.ds-um-hue-orbit .ds-lg-slider-track{flex:1;min-width:72px;}' },
  'merge-drops': { parts: ['ds-um-drop-a', 'ds-um-drop-b'], css: '.ds-um-merge-drops, [data-micro-id="merge-drops"]{gap:2px;}.ds-um-merge-drops .ds-um-drop-a,.ds-um-merge-drops .ds-um-drop-b{width:8px;height:8px;border-radius:50%;background:var(--lg-on,#669df6);transition:transform .24s var(--lg-control-ease);}.ds-um-merge-drops.is-on .ds-um-drop-a{transform:translateX(3px);}.ds-um-merge-drops.is-on .ds-um-drop-b{transform:translateX(-3px);}' },
  'pull-cord': { parts: ['ds-um-cord-line', 'ds-um-cord-tassel'], css: '.ds-lg-switch.ds-um-pull-cord, .ds-um-pull-cord{width:30px;height:44px;border-radius:999px;flex-direction:column;justify-content:flex-start;padding:4px 0;}.ds-um-pull-cord .ds-um-cord-line{width:2px;height:14px;background:rgba(255,255,255,.55);transition:height .22s var(--lg-control-ease);}.ds-um-pull-cord .ds-um-cord-tassel{width:10px;height:10px;border-radius:50%;background:#fff;}.ds-um-pull-cord.is-on .ds-um-cord-line{height:22px;}' },
  'flip-coin': { parts: ['ds-um-coin-face', 'ds-lg-thumb'], css: '.ds-um-flip-coin, [data-micro-id="flip-coin"]{perspective:140px;}.ds-um-flip-coin .ds-um-coin-face{width:14px;height:14px;border-radius:50%;border:1.5px solid #fbbf24;background:rgba(251,191,36,.28);transition:transform .36s var(--lg-control-ease);}.ds-um-flip-coin.is-on .ds-um-coin-face{transform:rotateY(180deg);}' },
  'ripple-pad': { parts: ['ds-um-ripple-ring'], css: '.ds-um-ripple-pad, [data-micro-id="ripple-pad"]{overflow:hidden;}.ds-um-ripple-pad .ds-um-ripple-ring{position:absolute;inset:2px;border-radius:inherit;border:1px solid rgba(102,157,246,.45);opacity:0;transform:scale(.7);transition:transform .32s ease,opacity .32s ease;}.ds-um-ripple-pad:active .ds-um-ripple-ring{opacity:1;transform:scale(1.06);}' },
  'bloom-toggle': { parts: ['ds-um-bloom-petals', 'ds-lg-thumb'], count: 4, itemClass: 'ds-um-petal', css: '.ds-um-bloom-toggle, [data-micro-id="bloom-toggle"]{overflow:visible;}.ds-um-bloom-toggle .ds-um-bloom-petals{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none;}.ds-um-bloom-toggle .ds-um-petal{position:absolute;width:6px;height:6px;border-radius:50%;background:var(--lg-on,#669df6);opacity:0;transition:transform .24s ease,opacity .24s ease;}.ds-um-bloom-toggle.is-on .ds-um-petal{opacity:.75;transform:scale(1.25);}' },
  'swipe-confirm': { parts: ['ds-um-swipe-track', 'ds-um-swipe-puck'], css: '.ds-um-swipe-confirm, [data-micro-id="swipe-confirm"]{min-width:128px;justify-content:flex-start;padding:3px 6px;border-radius:999px;}.ds-um-swipe-confirm .ds-um-swipe-puck{width:20px;height:20px;border-radius:50%;background:var(--lg-on,#34d399);transition:transform .26s var(--lg-control-ease);}.ds-um-swipe-confirm.is-on .ds-um-swipe-puck{transform:translateX(86px);}' },
  'pull-refresh': { parts: ['ds-um-refresh-arc', 'ds-um-btn-label'], css: '.ds-um-pull-refresh, [data-micro-id="pull-refresh"]{gap:6px;}.ds-um-pull-refresh .ds-um-refresh-arc{width:12px;height:12px;border-radius:50%;border:2px solid currentColor;border-right-color:transparent;transition:transform .3s ease;}.ds-um-pull-refresh.is-on .ds-um-refresh-arc{transform:rotate(270deg);}' },
  'elastic-string': { parts: ['ds-um-chord-line'], css: '.ds-um-elastic-string, [data-micro-id="elastic-string"]{min-width:110px;padding:6px 12px;}.ds-um-elastic-string .ds-um-chord-line{width:100%;height:3px;border-radius:99px;background:linear-gradient(90deg,transparent,var(--lg-on,#669df6),transparent);transform:scaleY(var(--lg-stretch-y,1));}' },
  'domino-row': { parts: ['ds-um-domino-tiles'], count: 4, itemClass: 'ds-um-domino', css: '.ds-lg-switch.ds-um-domino-row, .ds-um-domino-row{width:64px;height:28px;justify-content:center;gap:4px;padding:0 8px;}.ds-um-domino-row .ds-um-domino-tiles{display:flex;gap:5px;align-items:center;}.ds-um-domino-row .ds-um-domino{width:5px;height:14px;border-radius:2px;background:rgba(255,255,255,.82);transition:transform .24s var(--lg-control-ease);}.ds-um-domino-row.is-on .ds-um-domino{transform:rotate(26deg);}' },
  'rocker-switch': { parts: ['ds-um-rocker-plate', 'ds-lg-thumb'], css: '.ds-um-rocker-switch, [data-micro-id="rocker-switch"]{border-radius:7px;perspective:120px;}.ds-um-rocker-switch .ds-um-rocker-plate{position:absolute;inset:2px;border-radius:5px;background:linear-gradient(90deg,rgba(255,255,255,.2),rgba(255,255,255,.04));transition:transform .22s ease;}.ds-um-rocker-switch.is-on .ds-um-rocker-plate{transform:rotateY(18deg);}' },
  'scrub-wave': { parts: ['ds-um-wave-bars', 'ds-lg-slider-track'], count: 7, itemClass: 'ds-um-wave-bar', css: '.ds-lg-slider.ds-um-scrub-wave, .ds-um-scrub-wave{display:inline-flex;flex-direction:column;align-items:stretch;justify-content:center;gap:8px;width:146px;height:auto;padding:4px 2px;}.ds-um-scrub-wave .ds-um-wave-bars{display:flex;align-items:flex-end;gap:3px;height:14px;}.ds-um-scrub-wave .ds-um-wave-bar{flex:1;height:40%;border-radius:99px;background:rgba(148,163,184,.3);transition:height .18s ease,background-color .18s ease;}.ds-um-scrub-wave .ds-um-wave-bar.is-lit{height:100%;background:var(--lg-on,#669df6);}' },
  'snap-grid': { parts: ['ds-um-snap-nodes'], count: 4, itemClass: 'ds-um-snap-node', css: '.ds-um-snap-grid, [data-micro-id="snap-grid"]{display:inline-flex;align-items:center;gap:6px;}.ds-um-snap-grid .ds-um-snap-nodes{display:grid;grid-template-columns:repeat(2,6px);gap:4px;}.ds-um-snap-grid .ds-um-snap-node{width:6px;height:6px;border-radius:2px;border:1px solid currentColor;transition:transform .18s ease;}.ds-um-snap-grid:active .ds-um-snap-node{transform:scale(.82);}' },
  'radial-menu': { parts: ['ds-um-spokes'], count: 3, itemClass: 'ds-um-spoke', css: '.ds-lg-switch.ds-um-radial-menu, .ds-um-radial-menu{width:36px;height:36px;border-radius:50%;justify-content:center;padding:0;}.ds-um-radial-menu .ds-um-spokes{position:absolute;inset:0;pointer-events:none;}.ds-um-radial-menu .ds-um-spoke{position:absolute;top:50%;left:50%;width:10px;height:2px;background:currentColor;opacity:.55;transform-origin:0 50%;transition:transform .24s var(--lg-control-ease),opacity .24s ease;}.ds-um-radial-menu .ds-um-spoke:nth-child(1){transform:rotate(-90deg);}.ds-um-radial-menu .ds-um-spoke:nth-child(2){transform:rotate(30deg);}.ds-um-radial-menu .ds-um-spoke:nth-child(3){transform:rotate(150deg);}.ds-um-radial-menu.is-on .ds-um-spoke{opacity:1;width:13px;}' },
  'step-track': { parts: ['ds-um-step-nodes', 'ds-lg-slider-track'], count: 4, itemClass: 'ds-um-step-node', css: '.ds-lg-slider.ds-um-step-track, .ds-um-step-track{display:inline-flex;flex-direction:column;align-items:stretch;justify-content:center;gap:8px;width:146px;height:auto;padding:4px 2px;}.ds-um-step-track .ds-um-step-nodes{display:flex;justify-content:space-between;align-items:center;padding:0 2px;}.ds-um-step-track .ds-um-step-node{width:10px;height:10px;border-radius:50%;border:1.5px solid rgba(148,163,184,.42);background:transparent;transition:background-color .2s ease,transform .2s ease;}.ds-um-step-track .ds-um-step-node.is-lit{background:var(--lg-on,#669df6);border-color:var(--lg-on,#669df6);transform:scale(1.18);}' },
  'breath-orb': { parts: ['ds-um-orb-halo'], css: '.ds-um-breath-orb, [data-micro-id="breath-orb"]{width:36px;height:36px;border-radius:50%;padding:0;justify-content:center;}.ds-um-breath-orb .ds-um-orb-halo{width:16px;height:16px;border-radius:50%;background:radial-gradient(circle,var(--lg-on,#669df6),transparent 72%);animation:ds-um-breath 2.6s ease-in-out infinite;}@keyframes ds-um-breath{0%,100%{transform:scale(.85);opacity:.65}50%{transform:scale(1.2);opacity:1}}' },
});

function buildControlSignaturesCss() {
  return Object.values(CONTROL_SIGNATURES).map((sig) => sig.css).join('\n');
}

function clamp(n, lo, hi) {
  const v = Number(n);
  if (!Number.isFinite(v)) return lo;
  return Math.max(lo, Math.min(hi, v));
}

// Adapted from ui-moments/gallery/originals/interaction.mjs (MIT)
function rubberBand(value, min, max, limit = 28) {
  const edge = clamp(value, min, max);
  const excess = (value - edge) * 0.35;
  return edge + excess / (1 + Math.abs(excess) / limit);
}

function computeDragVelocity(samples, releaseTime, released) {
  if (!samples || samples.length < 2) return { vx: 0, vy: 0 };
  const last = samples[samples.length - 1];
  const first = samples[0];
  const age = released ? (releaseTime - last.time) : Infinity;
  const seconds = Math.max(0.008, (last.time - first.time) / 1000);
  const weight = Math.max(0, 1 - age / 100);
  return {
    vx: clamp(((last.x - first.x) * weight) / seconds, -1100, 1100),
    vy: clamp(((last.y - first.y) * weight) / seconds, -1100, 1100),
  };
}

export function buildLiquidGlassControlStyles() {
  return `
/* === Glisse-Inspired Liquid Glass Native Control Skins (Zero-Dep, --lg-* Tokens) === */
:where(.ds-lg-switch, .ds-lg-segment, .ds-lg-slider, .ds-lg-btn, .ds-lg-nav-bar, .ds-lg-sidebar-nav) {
  --lg-control-ease: var(--lg-spring-ease, cubic-bezier(0.32, 0.72, 0, 1));
  font-family: inherit;
  color: var(--lg-foreground, currentColor);
  transition: transform 180ms var(--lg-control-ease), background-color 180ms ease, box-shadow 200ms ease, border-color 180ms ease;
}

/* 1. Liquid Glass Switch */
.ds-lg-switch[data-skin="liquid-glass"] {
  position: relative;
  display: inline-flex;
  align-items: center;
  width: 44px;
  height: 26px;
  padding: 2px;
  border-radius: 999px;
  background: var(--lg-off, rgba(120, 130, 150, 0.24));
  border: 1px solid rgba(255, 255, 255, calc(0.16 + var(--lg-rim-shine, 0.5) * 0.28));
  backdrop-filter: blur(var(--lg-clear-blur, 8px)) saturate(1.25);
  -webkit-backdrop-filter: blur(var(--lg-clear-blur, 8px)) saturate(1.25);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, calc(0.14 + var(--lg-rim-shine, 0.5) * 0.3));
  cursor: pointer;
}
.ds-lg-switch[data-skin="liquid-glass"][aria-checked="true"],
.ds-lg-switch[data-skin="liquid-glass"].is-on {
  background: var(--lg-on, #58a6ff);
}
.ds-lg-switch[data-skin="liquid-glass"] .ds-lg-thumb {
  width: 20px;
  height: 20px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.94);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.28), inset 0 1px 0 #fff;
  transition: transform 220ms var(--lg-control-ease), width 160ms var(--lg-control-ease);
}
.ds-lg-switch[data-skin="liquid-glass"].is-on .ds-lg-thumb,
.ds-lg-switch[data-skin="liquid-glass"][aria-checked="true"] .ds-lg-thumb {
  transform: translateX(18px);
}
.ds-lg-switch[data-skin="liquid-glass"]:active .ds-lg-thumb {
  width: 24px;
}

/* 2. Liquid Glass SegmentedControl */
.ds-lg-segment[data-skin="liquid-glass"] {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  border-radius: 12px;
  background: var(--lg-glass-clear, rgba(22, 28, 40, 0.38));
  border: 1px solid rgba(255, 255, 255, calc(0.14 + var(--lg-rim-shine, 0.5) * 0.26));
  backdrop-filter: blur(var(--lg-clear-blur, 8px)) saturate(1.24);
  -webkit-backdrop-filter: blur(var(--lg-clear-blur, 8px)) saturate(1.24);
}
.ds-lg-segment[data-skin="liquid-glass"] .ds-lg-seg-item {
  position: relative;
  z-index: 1;
  border: 0;
  background: transparent;
  color: var(--lg-foreground, inherit);
  padding: 5px 12px;
  border-radius: 9px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
}
.ds-lg-segment[data-skin="liquid-glass"] .ds-lg-seg-item.is-active {
  background: var(--lg-fill, rgba(255, 255, 255, 0.18));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, calc(0.18 + var(--lg-rim-shine, 0.5) * 0.34)), 0 2px 8px rgba(0, 0, 0, 0.22);
}

/* 3. Liquid Glass Slider */
.ds-lg-slider[data-skin="liquid-glass"] {
  position: relative;
  display: flex;
  align-items: center;
  height: 28px;
  padding: 0 4px;
}
.ds-lg-slider[data-skin="liquid-glass"] .ds-lg-slider-track {
  position: relative;
  width: 100%;
  height: 7px;
  border-radius: 999px;
  background: var(--lg-off, rgba(148, 163, 184, 0.24));
  overflow: visible;
}
.ds-lg-slider[data-skin="liquid-glass"] .ds-lg-slider-fill {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  border-radius: 999px;
  background: var(--lg-fill, var(--lg-on, #58a6ff));
}
.ds-lg-slider[data-skin="liquid-glass"] .ds-lg-slider-thumb {
  position: absolute;
  top: 50%;
  width: 22px;
  height: 16px;
  border-radius: 999px;
  transform: translate(-50%, -50%) scale(var(--lg-stretch-x, 1), var(--lg-stretch-y, 1));
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid rgba(255, 255, 255, 0.72);
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.28), inset 0 1px 0 #fff;
}

/* 4. Liquid Glass Button (glass | filled | destructive | loading + pressStretch) */
.ds-lg-btn[data-skin="liquid-glass"] {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 32px;
  padding: 0 13px;
  border-radius: 10px;
  background: var(--lg-glass-clear, rgba(255, 255, 255, 0.14));
  border: 1px solid rgba(255, 255, 255, calc(0.16 + var(--lg-rim-shine, 0.5) * 0.34));
  color: var(--lg-foreground, #f2f5fa);
  backdrop-filter: blur(var(--lg-clear-blur, 8px)) saturate(1.25);
  -webkit-backdrop-filter: blur(var(--lg-clear-blur, 8px)) saturate(1.25);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, calc(0.18 + var(--lg-rim-shine, 0.5) * 0.32)), 0 4px 12px rgba(0, 0, 0, 0.2);
  cursor: pointer;
}
.ds-lg-btn[data-skin="liquid-glass"][data-variant="filled"] {
  background: var(--lg-on, #58a6ff);
  color: #ffffff;
  border-color: rgba(255, 255, 255, 0.28);
}
.ds-lg-btn[data-skin="liquid-glass"][data-destructive="true"],
.ds-lg-btn[data-skin="liquid-glass"][data-variant="destructive"] {
  background: color-mix(in srgb, var(--lg-destructive, #ef4444) 22%, transparent);
  color: #fecaca;
  border-color: color-mix(in srgb, var(--lg-destructive, #ef4444) 65%, transparent);
}
.ds-lg-btn[data-skin="liquid-glass"][data-loading="true"] {
  pointer-events: none;
  opacity: 0.78;
}
.ds-lg-btn[data-skin="liquid-glass"][data-loading="true"]::before {
  content: "";
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 2px solid currentColor;
  border-top-color: transparent;
  animation: ds-lg-spin 0.8s linear infinite;
}
.ds-lg-btn[data-skin="liquid-glass"][data-press-stretch="normal"]:active,
.ds-lg-switch[data-skin="liquid-glass"][data-press-stretch="normal"]:active,
.ds-lg-segment[data-skin="liquid-glass"][data-press-stretch="normal"] .ds-lg-seg-item:active {
  transform: translate3d(var(--lg-drag-x, 0px), var(--lg-drag-y, 0px), 0) scale(var(--lg-press-stretch, 1.018), calc(2 - var(--lg-press-stretch, 1.018)));
}

/* 5. Bottom / Sidebar Navigation Liquid Glass */
.ds-lg-nav-bar[data-skin="liquid-glass"],
.ds-lg-sidebar-nav[data-skin="liquid-glass"] {
  background: var(--lg-sidebar-glass, var(--lg-glass, rgba(19, 24, 34, 0.72)));
  border: 1px solid rgba(255, 255, 255, calc(0.12 + var(--lg-rim-shine, 0.5) * 0.24));
  backdrop-filter: blur(var(--lg-blur, 12px)) saturate(1.22);
  -webkit-backdrop-filter: blur(var(--lg-blur, 12px)) saturate(1.22);
  border-radius: 14px;
}
.ds-lg-nav-bar[data-skin="liquid-glass"] .is-active,
.ds-lg-sidebar-nav[data-skin="liquid-glass"] .is-active {
  background: var(--lg-sidebar-selection, var(--lg-on, rgba(88, 166, 255, 0.2)));
}

@keyframes ds-lg-spin { to { transform: rotate(360deg); } }

/* Chromium corner-shape: squircle progressive enhancement (no clip-path!) */
@supports (corner-shape: squircle) {
  :where(.ds-lg-segment[data-skin="liquid-glass"], .ds-lg-btn[data-skin="liquid-glass"], .ds-lg-nav-bar[data-skin="liquid-glass"], .ds-lg-sidebar-nav[data-skin="liquid-glass"]) {
    corner-shape: var(--lg-corner-shape, squircle);
  }
}

/* Single-layer rule: controls inside glass surface do not add double backdrop blur */
:where(.lg-glass, .lg-glass-regular, .lg-glass-clear, [data-prism-glass-surface])
  :where(.ds-lg-switch, .ds-lg-segment, .ds-lg-btn, .ds-lg-nav-bar, .ds-lg-sidebar-nav)[data-skin="liquid-glass"] {
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
}

/* Refraction bypass when data-prism-refraction="off" */
[data-prism-refraction="off"] :where(.ds-lg-switch, .ds-lg-segment, .ds-lg-btn, .ds-lg-nav-bar, .ds-lg-sidebar-nav)[data-skin="liquid-glass"] {
  filter: none !important;
}

/* Accessibility fallbacks */
@media (prefers-reduced-transparency: reduce) {
  :where(.ds-lg-switch, .ds-lg-segment, .ds-lg-btn, .ds-lg-nav-bar, .ds-lg-sidebar-nav)[data-skin="liquid-glass"] {
    -webkit-backdrop-filter: none !important;
    backdrop-filter: none !important;
    background: var(--lg-fill, #1f2937) !important;
  }
}
@media (prefers-contrast: more) {
  :where(.ds-lg-switch, .ds-lg-segment, .ds-lg-btn, .ds-lg-nav-bar, .ds-lg-sidebar-nav)[data-skin="liquid-glass"] {
    border-width: 1.5px !important;
    border-color: var(--lg-foreground, currentColor) !important;
  }
}
@media (prefers-reduced-motion: reduce) {
  :where(.ds-lg-switch, .ds-lg-segment, .ds-lg-slider, .ds-lg-btn, .ds-lg-nav-bar, .ds-lg-sidebar-nav),
  :where(.ds-lg-switch, .ds-lg-segment, .ds-lg-slider, .ds-lg-btn) * {
    transition: none !important;
    animation: none !important;
    transform: none !important;
  }
}
`.trim();
}

export function buildUiMomentsCss() {
  return `
/* === DreamSkin Prism UI-Moments 54 Native CSS (18 Loaders + 36 Controls + Liquid Glass Skins) === */
.um-loader {
  display: inline-block;
  position: relative;
  width: var(--size, 40px);
  height: var(--size, 40px);
  color: var(--color, var(--accent, #669df6));
  --period: calc(1.6s / var(--speed, 1));
}
.um-paused *, .um-paused *::before, .um-paused *::after,
.is-scrolling .ds-micro-stage *, .is-scrolling .ds-micro-stage *::before, .is-scrolling .ds-micro-stage *::after {
  animation-play-state: paused !important;
}
.ds-micro-stage :where(.ds-lg-switch, .ds-lg-segment, .ds-lg-btn)[data-skin="liquid-glass"] {
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
}
.um-paper-fold { display: grid; place-items: center; perspective: calc(var(--size, 40px) * 1.7); transform-style: preserve-3d; }
.um-paper-fold .leaf {
  grid-area: 1 / 1; width: 55%; height: 65%; border: 1px solid currentColor; border-radius: 8% 18% 16% 9%;
  background: color-mix(in srgb, currentColor var(--ink, 35%), transparent);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, currentColor 16%, transparent);
  transform-origin: 8% 88%; transform: translate(18%, var(--shift, 0%)) rotateZ(-38deg) rotateY(0deg);
  animation: um-open-leaf var(--period) cubic-bezier(.58,.03,.24,.99) var(--delay, 0s) infinite;
}
.um-paper-fold .leaf-back { --shift: 14%; --delay: -0.03s; --ink: 20%; }
.um-paper-fold .leaf-middle { --shift: 0%; --delay: calc(var(--period) * -.065); --ink: 37%; }
.um-paper-fold .leaf-front { --shift: -14%; --delay: calc(var(--period) * -.13); --ink: 67%; }
.um-paper-fold .leaf-front::after { content: ''; position: absolute; inset: 16% 20% 66%; border-block: 1px solid currentColor; opacity: .55; }
@keyframes um-open-leaf {
  0%, 15%, 90%, 100% { transform: translate(18%, var(--shift)) rotateZ(-38deg) rotateY(0deg); }
  49% { transform: translate(22%, calc(var(--shift) * 1.55 - 12%)) rotateZ(-52deg) rotateY(-68deg); }
  72% { transform: translate(18%, var(--shift)) rotateZ(-34deg) rotateY(8deg); }
}

.um-signal-return .route { position: absolute; inset: 0; background: currentColor; clip-path: var(--rail); opacity: .28; }
.um-signal-return .route-out { --rail: polygon(10% 61%, 30.5% 61%, 57.5% 28%, 90% 28%, 90% 30%, 58.5% 30%, 31.5% 63%, 10% 63%); }
.um-signal-return .route-back { --rail: polygon(10% 72%, 39.5% 72%, 66.5% 39%, 90% 39%, 90% 41%, 67.5% 41%, 40.5% 74%, 10% 74%); }
.um-signal-return .terminal { position: absolute; top: var(--top); left: var(--left); width: 13%; aspect-ratio: 1; border-radius: 50%; border: 1px solid currentColor; transform: translate(-50%,-50%); animation: um-return-ping var(--period) ease-out var(--delay) infinite; }
.um-signal-return .terminal-start { --top: 67.5%; --left: 10%; --delay: 0s; }
.um-signal-return .terminal-end { --top: 34.5%; --left: 90%; --delay: calc(var(--period) * -.5); }
.um-signal-return .signal { position: absolute; inset: 0 auto auto 0; width: 12%; height: 5%; border-radius: 50%; background: currentColor; offset-path: polygon(10% 62%, 31% 62%, 58% 29%, 90% 29%, 90% 40%, 67% 40%, 40% 73%, 10% 73%); animation: um-return-trip var(--period) linear infinite; }
@keyframes um-return-trip { 0%, 8% { offset-distance: 0%; } 48%, 58% { offset-distance: 50%; } 96%, 100% { offset-distance: 100%; } }
@keyframes um-return-ping { 0%, 88% { transform: translate(-50%,-50%) scale(.8); opacity: .8; } 18%, 76% { transform: translate(-50%,-50%) scale(1.6); opacity: .18; } }

@property --um-sweep { syntax: '<percentage>'; inherits: false; initial-value: 10%; }
.um-tide-ring .track, .um-tide-ring .arc { position: absolute; inset: 12%; border-radius: 50%; border: calc(var(--size, 40px) * .08) solid currentColor; }
.um-tide-ring .track { opacity: .16; }
.um-tide-ring .arc { -webkit-mask: conic-gradient(#000 var(--um-sweep), transparent 0); mask: conic-gradient(#000 var(--um-sweep), transparent 0); animation: um-tide-sweep var(--period) cubic-bezier(.55,.1,.35,.95) infinite, um-tide-turn calc(var(--period) * 1.5) linear infinite; }
@keyframes um-tide-sweep { 0%, 100% { --um-sweep: 8%; } 50% { --um-sweep: 72%; } }
@keyframes um-tide-turn { to { transform: rotate(1turn); } }

.um-stack-blocks .block { position: absolute; left: 32%; width: 36%; height: 18%; border-radius: 12%; background: currentColor; bottom: var(--rest); animation: um-stack-drop var(--period) cubic-bezier(.5,0,.3,1) infinite; animation-delay: var(--delay); opacity: 0; }
.um-stack-blocks .block-1 { --rest: 18%; --delay: 0s; }
.um-stack-blocks .block-2 { --rest: 40%; --delay: calc(var(--period) * .12); filter: opacity(.72); }
.um-stack-blocks .block-3 { --rest: 62%; --delay: calc(var(--period) * .24); filter: opacity(.48); }
@keyframes um-stack-drop { 0% { transform: translateY(-120%); opacity: 0; } 10% { opacity: 1; } 22% { transform: translateY(0) scale(1.08, .86); opacity: 1; } 30%, 66% { transform: translateY(0); opacity: 1; } 86%, 100% { transform: translateX(160%); opacity: 0; } }

.um-metronome-dot .wall { position: absolute; top: 30%; width: 5%; height: 40%; border-radius: 100px; background: currentColor; opacity: .35; }
.um-metronome-dot .wall-left { left: 14%; animation: um-meter-hit var(--period) ease-out infinite; }
.um-metronome-dot .wall-right { right: 14%; animation: um-meter-hit var(--period) ease-out calc(var(--period) * -.5) infinite; }
.um-metronome-dot .dot { position: absolute; top: 41%; left: 21%; width: 18%; aspect-ratio: 1; border-radius: 50%; background: currentColor; animation: um-meter-swing var(--period) cubic-bezier(.45,0,.55,1) infinite; }
@keyframes um-meter-swing { 0% { transform: translateX(0) scale(.78, 1.16); transform-origin: left; } 8% { transform: translateX(0) scale(1); } 42% { transform: translateX(255%) scale(1); } 50% { transform: translateX(255%) scale(.78, 1.16); } 58% { transform: translateX(255%) scale(1); } 92% { transform: translateX(0) scale(1); } 100% { transform: translateX(0) scale(.78, 1.16); } }
@keyframes um-meter-hit { 0%, 12% { opacity: .9; transform: scaleY(1.15); } 30%, 100% { opacity: .35; transform: none; } }

.um-rising-words { display: inline-flex; align-items: center; justify-content: center; width: calc(var(--size, 40px) * 1.5); font: 600 calc(var(--size, 40px) * .22) / 1 system-ui, -apple-system, 'Segoe UI', sans-serif; letter-spacing: .01em; }
.um-rising-words .ch { animation: um-words-rise var(--period) cubic-bezier(.3,.7,.3,1) infinite; }
${'Loading'.split('').map((ch, i) => `.um-rising-words .ch-${i}{animation-delay:calc(var(--period) * ${(i * 0.07).toFixed(2)});}.um-rising-words .ch-${i}::before{content:'${ch}';}`).join('\n')}
@keyframes um-words-rise { 0%, 50%, 100% { transform: translateY(0); opacity: .4; } 20% { transform: translateY(-22%); opacity: 1; } 32% { transform: translateY(4%); opacity: .85; } }

.um-dot-field { display: grid; grid-template-columns: repeat(3, 1fr); gap: 9%; padding: 20%; }
.um-dot-field .cell { border-radius: 50%; background: currentColor; aspect-ratio: 1; animation: um-field-wave var(--period) ease-in-out infinite; }
.um-dot-field .cell-1 { animation-delay: calc(var(--period) * .1); }
.um-dot-field .cell-2 { animation-delay: calc(var(--period) * .2); }
.um-dot-field .cell-3 { animation-delay: calc(var(--period) * .3); }
.um-dot-field .cell-4 { animation-delay: calc(var(--period) * .4); }
@keyframes um-field-wave { 0%, 60%, 100% { transform: scale(.45); opacity: .35; } 25% { transform: scale(1); opacity: 1; } }

.um-sand-turn { animation: um-sand-flip var(--period) cubic-bezier(.6,0,.3,1) infinite; }
.um-sand-turn .cap { position: absolute; left: 24%; right: 24%; height: 7%; border-radius: 100px; background: currentColor; }
.um-sand-turn .cap-top { top: 14%; }
.um-sand-turn .cap-bottom { bottom: 14%; }
.um-sand-turn .bulb { position: absolute; left: 29%; right: 29%; height: 29%; background: currentColor; opacity: .2; }
.um-sand-turn .bulb-top { top: 21%; clip-path: polygon(0 0, 100% 0, 58% 100%, 42% 100%); }
.um-sand-turn .bulb-bottom { bottom: 21%; clip-path: polygon(42% 0, 58% 0, 100% 100%, 0 100%); }
.um-sand-turn .sand { position: absolute; left: 33%; right: 33%; background: currentColor; }
.um-sand-turn .sand-top { top: 23%; height: 25%; clip-path: polygon(0 0, 100% 0, 50% 100%); transform-origin: bottom; animation: um-sand-drain var(--period) linear infinite; }
.um-sand-turn .sand-bottom { bottom: 21%; height: 25%; clip-path: polygon(50% 0, 100% 100%, 0 100%); transform-origin: bottom; animation: um-sand-fill var(--period) linear infinite; }
.um-sand-turn .stream { position: absolute; left: 49%; width: 2%; top: 49%; height: 28%; background: currentColor; animation: um-sand-stream var(--period) linear infinite; }
@keyframes um-sand-drain { 0% { transform: scale(1); } 70%, 100% { transform: scale(0); } }
@keyframes um-sand-fill { 0% { transform: scale(0); } 70%, 100% { transform: scale(1); } }
@keyframes um-sand-stream { 0%, 68% { opacity: .8; } 70%, 100% { opacity: 0; } }
@keyframes um-sand-flip { 0%, 72% { transform: rotate(0); } 100% { transform: rotate(.5turn); } }

.um-draft-card { width: calc(var(--size, 40px) * 1.6); }
.um-draft-card > * { position: absolute; background: linear-gradient(90deg, color-mix(in srgb, currentColor 18%, transparent) 30%, color-mix(in srgb, currentColor 42%, transparent) 50%, color-mix(in srgb, currentColor 18%, transparent) 70%) 0 0 / 300% 100%; animation: um-draft-shine var(--period) ease-in-out infinite; }
.um-draft-card .avatar { left: 10%; top: 24%; width: 18%; aspect-ratio: 1; border-radius: 50%; }
.um-draft-card .line { left: 36%; height: 9%; border-radius: 100px; }
.um-draft-card .line-1 { top: 26%; width: 40%; }
.um-draft-card .line-2 { top: 46%; width: 54%; left: 10%; animation-delay: calc(var(--period) * .08); }
.um-draft-card .line-3 { top: 63%; width: 38%; left: 10%; animation-delay: calc(var(--period) * .16); }
@keyframes um-draft-shine { from { background-position: 100% 0; } to { background-position: 0 0; } }

.um-clock-hands .face { position: absolute; inset: 14%; border-radius: 50%; border: calc(var(--size, 40px) * .045) solid currentColor; opacity: .3; }
.um-clock-hands .tick { position: absolute; left: 48.5%; top: 20%; width: 3%; height: 8%; border-radius: 100px; background: currentColor; transform-origin: 50% 375%; transform: rotate(var(--r)); animation: um-clock-tick calc(var(--period) * 4) steps(1) var(--d) infinite; opacity: .3; }
.um-clock-hands .tick-1 { --r: 0deg; --d: 0s; }
.um-clock-hands .tick-2 { --r: 90deg; --d: calc(var(--period) * -3); }
.um-clock-hands .tick-3 { --r: 180deg; --d: calc(var(--period) * -2); }
.um-clock-hands .tick-4 { --r: 270deg; --d: calc(var(--period) * -1); }
.um-clock-hands .hand { position: absolute; left: 48%; bottom: 50%; width: 4%; border-radius: 100px; background: currentColor; transform-origin: 50% 100%; }
.um-clock-hands .hand-minute { height: 30%; animation: um-clock-spin var(--period) linear infinite; }
.um-clock-hands .hand-hour { height: 20%; opacity: .7; animation: um-clock-spin calc(var(--period) * 4) steps(4) infinite; }
.um-clock-hands .pin { position: absolute; inset: 46%; border-radius: 50%; background: currentColor; }
@keyframes um-clock-spin { to { transform: rotate(1turn); } }
@keyframes um-clock-tick { 0% { opacity: 1; } 25%, 100% { opacity: .3; } }

.um-orbit-pair .path { position: absolute; inset: 18%; border-radius: 50%; border: calc(var(--size, 40px) * .03) solid currentColor; opacity: .2; }
.um-orbit-pair .star { position: absolute; inset: 0; animation: um-pair-turn var(--period) cubic-bezier(.45,.05,.55,.95) infinite; }
.um-orbit-pair .star::before { position: absolute; top: 12%; left: 50%; width: 16%; aspect-ratio: 1; margin-left: -8%; content: ''; border-radius: 50%; background: currentColor; animation: um-pair-size calc(var(--period) / 2) ease-in-out infinite; }
.um-orbit-pair .star-b { animation-direction: reverse; }
@keyframes um-pair-turn { to { transform: rotate(1turn); } }
@keyframes um-pair-size { 0%, 100% { transform: scale(1); } 50% { transform: scale(.55); } }

.um-level-bars { display: flex; align-items: center; justify-content: center; gap: 7%; }
.um-level-bars .bar { width: 9%; height: 60%; border-radius: 100px; background: currentColor; transform-origin: center; animation: um-level var(--period) ease-in-out infinite; }
.um-level-bars .bar-0 { animation-delay: calc(var(--period) * -.5); }
.um-level-bars .bar-1 { animation-delay: calc(var(--period) * -.2); }
.um-level-bars .bar-2 { animation-delay: calc(var(--period) * -.7); }
.um-level-bars .bar-3 { animation-delay: calc(var(--period) * -.35); }
.um-level-bars .bar-4 { animation-delay: calc(var(--period) * -.9); }
@keyframes um-level { 0%, 100% { transform: scaleY(.25); } 30% { transform: scaleY(1); } 60% { transform: scaleY(.5); } }

.um-square-lap .frame { position: absolute; inset: 22%; border: calc(var(--size, 40px) * .035) solid currentColor; border-radius: 12%; opacity: .25; }
.um-square-lap .runner { position: absolute; top: 15%; left: 15%; width: 14%; aspect-ratio: 1; border-radius: 22%; background: currentColor; animation: um-lap var(--period) cubic-bezier(.6,0,.4,1) infinite; }
@keyframes um-lap { 0%, 6% { transform: translate(0, 0); } 25%, 31% { transform: translate(400%, 0) rotate(90deg); } 50%, 56% { transform: translate(400%, 400%) rotate(180deg); } 75%, 81% { transform: translate(0, 400%) rotate(270deg); } 100% { transform: translate(0, 0) rotate(360deg); } }

.um-pendulum .pivot { position: absolute; top: 14%; left: 30%; right: 30%; height: 4%; border-radius: 100px; background: currentColor; opacity: .35; }
.um-pendulum .arm { position: absolute; top: 16%; left: 49%; width: 2%; height: 48%; background: currentColor; transform-origin: 50% 0; animation: um-swing var(--period) ease-in-out infinite alternate; }
.um-pendulum .arm::after { position: absolute; bottom: -9%; left: 50%; width: calc(var(--size, 40px) * .17); aspect-ratio: 1; margin-left: calc(var(--size, 40px) * -.085); content: ''; border-radius: 50%; background: currentColor; }
@keyframes um-swing { from { transform: rotate(38deg); } to { transform: rotate(-38deg); } }

.um-nested-squares .box { position: absolute; inset: 0; margin: auto; width: 70%; aspect-ratio: 1; border: calc(var(--size, 40px) * .035) solid currentColor; border-radius: 14%; animation: um-nest var(--period) cubic-bezier(.3,.6,.4,1) infinite; }
.um-nested-squares .box-2 { animation-delay: calc(var(--period) * -.33); }
.um-nested-squares .box-3 { animation-delay: calc(var(--period) * -.66); }
@keyframes um-nest { 0% { transform: scale(.15) rotate(0deg); opacity: 0; } 20% { opacity: 1; } 100% { transform: scale(1) rotate(90deg); opacity: 0; } }

.um-gap-ring .ring { position: absolute; inset: 14%; border-radius: 50%; border: calc(var(--size, 40px) * .07) dashed currentColor; animation: um-gap-spin var(--period) linear infinite, um-gap-breathe calc(var(--period) * 2) ease-in-out infinite; }
@keyframes um-gap-spin { to { rotate: 1turn; } }
@keyframes um-gap-breathe { 0%, 100% { scale: 1; opacity: 1; } 50% { scale: .82; opacity: .55; } }

.um-pixel-snake { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6%; padding: 18%; }
.um-pixel-snake .px { border-radius: 22%; background: currentColor; opacity: .14; animation: um-snake var(--period) linear infinite; }
${Array.from({ length: 16 }, (_, i) => `.um-pixel-snake .px-${i}{animation-delay:calc(var(--period)*${(i / 16 - 1).toFixed(4)});}`).join('\n')}
@keyframes um-snake { 0% { opacity: 1; } 22% { opacity: .14; } 100% { opacity: .14; } }

.um-flip-tile { perspective: calc(var(--size, 40px) * 3); }
.um-flip-tile .tile { position: absolute; inset: 26%; border-radius: 12%; background: currentColor; animation: um-flip var(--period) cubic-bezier(.45,0,.55,1) infinite; }
@keyframes um-flip { 0%{transform:rotateX(0) rotateY(0)} 50%{transform:rotateX(-180deg) rotateY(0)} 100%{transform:rotateX(-180deg) rotateY(-180deg)} }

@media (prefers-reduced-motion: reduce) {
  .um-loader *, .um-loader *::before, .um-loader *::after {
    animation: none !important;
  }
}

${buildControlSignaturesCss()}

${buildLiquidGlassControlStyles()}
`.trim();
}

export function createUiMomentInstance(id, container = null, opts = {}) {
  const preset = CONTROL_PRESETS[id];
  const isLoader = UI_MOMENTS_LOADERS_18_IDS.includes(id);
  const springName = preset?.spring || 'default';
  const springCfg = SPRING_PRESETS[springName] || SPRING_PRESETS.default;
  const reducedMotion = Boolean(opts.reducedMotion);
  const skin = opts.skin === 'liquid-glass' ? 'liquid-glass' : 'default';
  const pressStretch = opts.pressStretch === 'none' ? 'none' : 'normal';
  const buttonState = ['glass', 'filled', 'destructive', 'loading'].includes(opts.buttonState) ? opts.buttonState : 'glass';

  let active = Boolean(opts.checked ?? opts.active ?? false);
  let value = Number.isFinite(Number(opts.value)) ? Number(opts.value) : (preset?.min ?? 0);
  const stepper = createSpringStepper({
    from: active ? 1 : value,
    to: active ? 1 : value,
    ...springCfg,
    reducedMotion,
  });

  let stretchX = 1;
  let stretchY = 1;
  let disposed = false;

  const doc = container && container.ownerDocument ? container.ownerDocument : (typeof document !== 'undefined' ? document : null);
  let rootEl = null;
  let sliderFillEl = null;
  let sliderThumbEl = null;
  let digitSlotEl = null;
  let dialNeedleEl = null;
  let litItems = [];

  function applyDomSkin() {
    if (!rootEl || disposed) return;
    if (skin === 'liquid-glass') {
      rootEl.setAttribute('data-skin', 'liquid-glass');
      rootEl.setAttribute('data-press-stretch', pressStretch);
    } else {
      rootEl.removeAttribute('data-skin');
    }
    if (preset?.kind === 'toggle' || preset?.kind === 'action' || preset?.kind === 'hold' || preset?.kind === 'pointer' || preset?.kind === 'drag' || preset?.kind === 'ambient') {
      rootEl.setAttribute('aria-checked', active ? 'true' : 'false');
      rootEl.classList?.toggle?.('is-on', active);
    }
    if (buttonState === 'loading') rootEl.setAttribute('data-loading', 'true');
    if (buttonState === 'destructive') rootEl.setAttribute('data-destructive', 'true');
    if (buttonState === 'filled') rootEl.setAttribute('data-variant', 'filled');

    const min = preset?.min ?? 0;
    const max = preset?.max ?? 100;
    const span = max > min ? (max - min) : 100;
    const snapVal = stepper.snapshot().value;
    const liveVal = Number.isFinite(snapVal) ? snapVal : value;
    const pct = clamp(((liveVal - min) / span) * 100, 0, 100);
    const pctStr = `${pct.toFixed(1)}%`;

    rootEl.setAttribute('data-value', String(Number(liveVal.toFixed(2))));
    if (rootEl.style && rootEl.style.setProperty) {
      rootEl.style.setProperty('--lg-stretch-x', String(stretchX));
      rootEl.style.setProperty('--lg-stretch-y', String(stretchY));
      rootEl.style.setProperty('--ds-value-pct', pctStr);
      rootEl.style.setProperty('--ds-dial-deg', `${((pct / 100) * 270 - 135).toFixed(1)}deg`);
    }
    if (sliderFillEl && sliderFillEl.style) {
      sliderFillEl.style.width = pctStr;
      sliderFillEl.style.setProperty?.('width', pctStr);
    }
    if (sliderThumbEl && sliderThumbEl.style) {
      sliderThumbEl.style.left = pctStr;
      sliderThumbEl.style.setProperty?.('left', pctStr);
    }
    if (digitSlotEl) {
      digitSlotEl.textContent = String(Math.round(liveVal));
    }
    if (dialNeedleEl && dialNeedleEl.style) {
      dialNeedleEl.style.setProperty?.('transform', `rotate(${((pct / 100) * 270 - 135).toFixed(1)}deg)`);
    }
    if (litItems.length > 0) {
      const litCount = Math.round((pct / 100) * litItems.length);
      litItems.forEach((node, idx) => {
        node.classList?.toggle?.('is-lit', idx < litCount);
      });
    }
  }

  function appendMotifChildren(sig) {
    if (!sig || !doc) return;
    for (const part of sig.parts || []) {
      if (part === 'ds-lg-thumb' || part === 'ds-lg-slider-track') continue;
      if (sig.count && sig.itemClass && (part === 'ds-um-pebbles' || part === 'ds-um-notches' || part === 'ds-um-seg-bars' || part === 'ds-um-mag-cells' || part === 'ds-um-bloom-petals' || part === 'ds-um-domino-tiles' || part === 'ds-um-wave-bars' || part === 'ds-um-snap-nodes' || part === 'ds-um-spokes' || part === 'ds-um-step-nodes')) {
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
        if (part === 'ds-um-btn-label') child.textContent = String(opts.label || id);
        if (part === 'ds-um-check-box') {
          const stroke = doc.createElement('span');
          stroke.className = 'ds-um-check-stroke';
          child.appendChild(stroke);
        }
        if (part === 'ds-um-check-text') {
          child.textContent = '已完成任务';
        }
        if (part === 'ds-um-heart-core') {
          child.textContent = '♥ 赞';
        }
        if (part === 'ds-um-dial-ring') {
          const needle = doc.createElement('span');
          needle.className = 'ds-um-dial-needle';
          child.appendChild(needle);
          dialNeedleEl = needle;
        }
        if (part === 'ds-um-digit-slot') {
          child.textContent = String(Math.round(value));
          digitSlotEl = child;
        }
        if (part === 'ds-um-dial-needle') {
          dialNeedleEl = child;
        }
        rootEl.appendChild(child);
      }
    }
  }

  if (container && doc && typeof doc.createElement === 'function') {
    if (isLoader) {
      rootEl = doc.createElement('span');
      rootEl.className = `um-loader um-${id}`;
      rootEl.setAttribute('data-micro-id', id);
      const size = clamp(opts.size ?? 40, 16, 160);
      const speed = clamp(opts.speed ?? 1, 0.25, 3);
      if (rootEl.style) {
        rootEl.style.setProperty('--size', `${size}px`);
        rootEl.style.setProperty('--speed', String(speed));
        if (opts.color && opts.color !== 'auto') rootEl.style.setProperty('--color', String(opts.color));
      }
      const parts = LOADER_PARTS_MAP[id] || ['dot'];
      for (const cls of parts) {
        const part = doc.createElement('span');
        part.className = cls;
        rootEl.appendChild(part);
      }
      container.appendChild(rootEl);
    } else {
      const kind = preset?.kind || 'action';
      const sig = CONTROL_SIGNATURES[id];
      if (kind === 'toggle') {
        rootEl = doc.createElement('button');
        rootEl.type = 'button';
        rootEl.className = `ds-lg-switch ds-um-${id}`;
        rootEl.setAttribute('role', 'switch');
        rootEl.setAttribute('data-micro-id', id);
        appendMotifChildren(sig);
        if (!sig || (sig.parts || []).includes('ds-lg-thumb')) {
          const thumb = doc.createElement('span');
          thumb.className = 'ds-lg-thumb';
          rootEl.appendChild(thumb);
        }
      } else if (kind === 'tabs') {
        rootEl = doc.createElement('div');
        rootEl.className = `ds-lg-segment ds-um-${id}`;
        rootEl.setAttribute('role', 'tablist');
        rootEl.setAttribute('data-micro-id', id);
        const labels = Array.isArray(opts.items) && opts.items.length ? opts.items : ['Alpha', 'Beta', 'Gamma'];
        labels.forEach((lbl, idx) => {
          const btn = doc.createElement('button');
          btn.type = 'button';
          btn.className = `ds-lg-seg-item${idx === 0 ? ' is-active' : ''}`;
          btn.textContent = typeof lbl === 'string' ? lbl : String(lbl.label || lbl.id || idx);
          rootEl.appendChild(btn);
        });
        appendMotifChildren(sig);
      } else if (kind === 'range' || kind === 'progress') {
        rootEl = doc.createElement('div');
        rootEl.className = `ds-lg-slider ds-um-${id}`;
        rootEl.setAttribute('data-micro-id', id);
        appendMotifChildren(sig);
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
        rootEl.className = `ds-lg-btn ds-um-${id}`;
        rootEl.setAttribute('data-micro-id', id);
        appendMotifChildren(sig);
        if (!sig || !(sig.parts || []).includes('ds-um-btn-label')) {
          const lblSpan = doc.createElement('span');
          lblSpan.className = 'ds-um-btn-label';
          lblSpan.textContent = String(opts.label || id);
          rootEl.appendChild(lblSpan);
        }
      }
      applyDomSkin();
      container.appendChild(rootEl);
    }
  }

  function isStageSuspended() {
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return true;
    if (rootEl && typeof rootEl.closest === 'function') {
      return Boolean(rootEl.closest('.um-paused, .is-scrolling'));
    }
    return false;
  }

  let localRaf = 0;
  const activeTimers = new Set();
  const cleanupFns = [];
  function scheduleTimer(fn, ms) {
    const t = setTimeout(() => {
      activeTimers.delete(t);
      if (!disposed) fn();
    }, ms);
    activeTimers.add(t);
    return t;
  }
  function clearTimers() {
    for (const t of activeTimers) clearTimeout(t);
    activeTimers.clear();
  }
  function on(target, type, fn, optsArg) {
    if (!target || typeof target.addEventListener !== 'function') return;
    target.addEventListener(type, fn, optsArg);
    cleanupFns.push(() => {
      try { target.removeEventListener?.(type, fn, optsArg); } catch {}
    });
  }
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
      const s = stepSpring({ value: stretchX, velocity: 0 }, dt, { to: 1, stiffness: 420, damping: 28, reducedMotion });
      stretchX = s.value;
      stretchY = 2 - stretchX;
      applyDomSkin();
      if (!res.done || Math.abs(stretchX - 1) > 0.002) {
        localRaf = requestAnimationFrame(tick);
      }
    };
    localRaf = requestAnimationFrame(tick);
  }

  const inst = {
    id,
    source: 'ui-moments',
    isLoader,
    skin,
    pressStretch,
    buttonState,
    element: rootEl,
    trigger(nextVal) {
      if (disposed) return this.snapshot();
      if (typeof nextVal === 'boolean') active = nextVal;
      else active = !active;
      const target = preset?.kind === 'range' || preset?.kind === 'progress'
        ? clamp(typeof nextVal === 'number' ? nextVal : value, preset.min ?? 0, preset.max ?? 100)
        : (active ? 1 : 0);
      value = target;
      stepper.setTarget(target, { reducedMotion });
      if (pressStretch === 'normal' && !reducedMotion) {
        stretchX = 1.04;
        stretchY = 0.96;
      }
      if (reducedMotion) stepper.snap(target);
      applyDomSkin();
      pumpSpring();
      return this.snapshot();
    },
    setValue(nextVal) {
      if (disposed) return this.snapshot();
      const min = preset?.min ?? 0;
      const max = preset?.max ?? 100;
      value = clamp(nextVal, min, max);
      stepper.setTarget(value, { reducedMotion });
      if (reducedMotion) stepper.snap(value);
      applyDomSkin();
      pumpSpring();
      return this.snapshot();
    },
    setPointerStretch(dx = 0, dy = 0) {
      if (disposed || pressStretch === 'none' || reducedMotion) {
        stretchX = 1;
        stretchY = 1;
        return this.snapshot();
      }
      const mag = Math.min(12, Math.hypot(dx, dy));
      stretchX = Number((1 + mag * 0.004).toFixed(3));
      stretchY = Number((1 - mag * 0.0028).toFixed(3));
      if (rootEl && rootEl.style && rootEl.style.setProperty) {
        rootEl.style.setProperty('--lg-drag-x', `${clamp(dx * 0.12, -3, 3).toFixed(2)}px`);
        rootEl.style.setProperty('--lg-drag-y', `${clamp(dy * 0.12, -3, 3).toFixed(2)}px`);
      }
      applyDomSkin();
      return this.snapshot();
    },
    step(dtMs = 16.667, overrideOpts = {}) {
      if (disposed) return { value, target: value, velocity: 0, done: true };
      const res = stepper.step(dtMs, { reducedMotion, ...overrideOpts });
      const springStretch = stepSpring({ value: stretchX, velocity: 0 }, dtMs, {
        to: 1,
        stiffness: 420,
        damping: 28,
        reducedMotion,
      });
      stretchX = springStretch.value;
      stretchY = 2 - stretchX;
      applyDomSkin();
      return res;
    },
    snapshot() {
      return {
        id,
        source: 'ui-moments',
        isLoader,
        active,
        value,
        skin,
        pressStretch,
        buttonState,
        stretchX,
        stretchY,
        spring: stepper.snapshot(),
      };
    },
    dispose() {
      disposed = true;
      clearTimers();
      while (cleanupFns.length) {
        const fn = cleanupFns.pop();
        try { fn(); } catch {}
      }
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

  // Auto-wire genuine browser interactions (ui-moments physics: rubberBand, velocity release, hold/detent/stepper)
  if (!isLoader && rootEl && typeof rootEl.addEventListener === 'function') {
    const kind = preset?.kind || 'action';
    if (kind === 'hold') {
      let holdTimer = 0;
      let holdDone = false;
      on(rootEl, 'pointerdown', (ev) => {
        if (ev && ev.button !== undefined && ev.button !== 0) return;
        holdDone = false;
        if (pressStretch === 'normal' && !reducedMotion) {
          stretchX = 1.035;
          stretchY = 0.965;
          applyDomSkin();
        }
        holdTimer = scheduleTimer(() => {
          holdTimer = 0;
          holdDone = true;
          inst.trigger(true);
        }, reducedMotion ? 10 : 420);
      });
      const cancelHold = () => {
        if (holdTimer) {
          clearTimeout(holdTimer);
          activeTimers.delete(holdTimer);
          holdTimer = 0;
          if (!holdDone) {
            stretchX = 1;
            stretchY = 1;
            inst.trigger(false);
          }
        }
      };
      on(rootEl, 'pointerup', cancelHold);
      on(rootEl, 'pointercancel', cancelHold);
      on(rootEl, 'pointerleave', cancelHold);
      on(rootEl, 'click', () => {
        if (holdDone) { holdDone = false; return; }
        inst.trigger();
      });
    } else if (kind === 'toggle' || kind === 'ambient') {
      on(rootEl, 'click', () => inst.trigger());
    } else if (kind === 'tabs') {
      on(rootEl, 'click', (ev) => {
        const btn = ev.target && ev.target.closest ? ev.target.closest('.ds-lg-seg-item') : null;
        if (!btn) return;
        const siblings = rootEl.querySelectorAll ? rootEl.querySelectorAll('.ds-lg-seg-item') : [];
        siblings.forEach((b, i) => {
          const isHit = b === btn;
          b.classList?.toggle?.('is-active', isHit);
          if (isHit) inst.setValue(i);
        });
      });
    } else if (kind === 'range' || kind === 'progress') {
      const min = preset?.min ?? 0;
      const max = preset?.max ?? 100;
      const step = preset?.step ?? 1;
      const span = Math.max(1e-6, max - min);
      const updateFromClientX = (clientX, snapToStep) => {
        const rect = rootEl.getBoundingClientRect ? rootEl.getBoundingClientRect() : null;
        if (!rect || rect.width <= 0) return;
        const rawPx = clientX - rect.left;
        const bandedPx = rubberBand(rawPx, 0, rect.width, 22);
        const ratio = clamp(bandedPx / rect.width, 0, 1);
        const raw = min + ratio * span;
        const nextVal = snapToStep ? (Math.round((raw - min) / step) * step + min) : raw;
        if (rawPx < 0 || rawPx > rect.width) {
          inst.setPointerStretch(rawPx < 0 ? rawPx : rawPx - rect.width, 0);
        }
        inst.setValue(clamp(nextVal, min, max));
      };
      let dragging = false;
      on(rootEl, 'pointerdown', (ev) => {
        dragging = true;
        updateFromClientX(ev.clientX, false);
        try { rootEl.setPointerCapture?.(ev.pointerId); } catch {}
      });
      on(rootEl, 'pointermove', (ev) => {
        if (dragging) updateFromClientX(ev.clientX, false);
      });
      const stopDrag = (ev) => {
        if (!dragging) return;
        dragging = false;
        if (ev && Number.isFinite(ev.clientX)) updateFromClientX(ev.clientX, true);
        inst.setPointerStretch(0, 0);
        pumpSpring();
      };
      on(rootEl, 'pointerup', stopDrag);
      on(rootEl, 'pointercancel', stopDrag);
    } else if (kind === 'stepper') {
      const decEl = rootEl.querySelector?.('.ds-um-step-dec');
      const incEl = rootEl.querySelector?.('.ds-um-step-inc');
      if (decEl) decEl.textContent = '−';
      if (incEl) incEl.textContent = '+';
      on(rootEl, 'click', (ev) => {
        const dir = (decEl && ev.target === decEl) ? -1 : 1;
        const min = preset?.min ?? 0;
        const max = preset?.max ?? 99;
        const next = value + dir;
        if (next < min || next > max) {
          inst.setPointerStretch(dir * 10, 0);
          pumpSpring();
          return;
        }
        inst.setValue(next);
      });
    } else if (kind === 'pointer' || kind === 'drag') {
      let sx = 0;
      let sy = 0;
      let down = false;
      let samples = [];
      on(rootEl, 'pointerdown', (ev) => {
        down = true;
        sx = ev.clientX;
        sy = ev.clientY;
        samples = [{ x: sx, y: sy, time: ev.timeStamp || Date.now() }];
        try { rootEl.setPointerCapture?.(ev.pointerId); } catch {}
        inst.trigger();
      });
      on(rootEl, 'pointermove', (ev) => {
        if (!down) {
          if (kind === 'pointer' && rootEl.getBoundingClientRect) {
            const r = rootEl.getBoundingClientRect();
            if (r && r.width > 0 && r.height > 0) {
              inst.setPointerStretch((ev.clientX - (r.left + r.width / 2)) * 0.25, (ev.clientY - (r.top + r.height / 2)) * 0.25);
            }
          }
          return;
        }
        const nowTs = ev.timeStamp || Date.now();
        samples.push({ x: ev.clientX, y: ev.clientY, time: nowTs });
        while (samples.length > 2 && nowTs - samples[1].time >= 100) samples.shift();
        const dx = rubberBand(ev.clientX - sx, -24, 24, 18);
        const dy = rubberBand(ev.clientY - sy, -24, 24, 18);
        inst.setPointerStretch(dx, dy);
      });
      const rel = (ev) => {
        if (!down) {
          if (kind === 'pointer') { inst.setPointerStretch(0, 0); pumpSpring(); }
          return;
        }
        down = false;
        const vel = computeDragVelocity(samples, ev?.timeStamp || Date.now(), ev?.type === 'pointerup');
        if (Math.hypot(vel.vx, vel.vy) > 380) inst.trigger(true);
        inst.setPointerStretch(0, 0);
        pumpSpring();
      };
      on(rootEl, 'pointerup', rel);
      on(rootEl, 'pointercancel', rel);
      on(rootEl, 'pointerleave', rel);
    } else {
      on(rootEl, 'click', () => {
        inst.trigger();
        const lbl = rootEl.querySelector?.('.ds-um-btn-label');
        if (lbl && (id === 'copy-morph' || id === 'paper-plane' || id === 'swipe-confirm')) {
          const orig = lbl.getAttribute('data-orig') || lbl.textContent;
          lbl.setAttribute('data-orig', orig);
          lbl.textContent = id === 'copy-morph' ? '✓ 已复制' : id === 'paper-plane' ? '✓ 已发送' : '✓ 已确认';
          scheduleTimer(() => {
            if (!disposed && lbl) {
              lbl.textContent = orig;
              if (active) inst.trigger(false);
            }
          }, 1200);
        }
      });
    }
  }

  return inst;
}
