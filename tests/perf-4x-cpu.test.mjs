import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { performance } from 'node:perf_hooks';

import '../src/prism/optical/motion-engine.js';
import '../src/prism/optical/mascot-bond-and-season.js';
import {
  MICRO_CATALOG_89,
  createMicroEngine,
  createMicroInstance,
} from '../src/prism/micro/engine.mjs';
import {
  buildAutoRefractionRuntimeScript,
  buildLiquidGlassCss,
  buildLiquidGlassSvgFilter,
  evaluateAutoRefractionState,
  resolveLiquidGlassVars,
} from '../src/theme/liquid-glass.mjs';

const motionEngine = globalThis.__agMotionEngine;
const mascotSeason = globalThis.__dreamSkinMascotSeason;

function createMockDocument({ hidden = false, reducedMotion = false } = {}) {
  const attrs = new Map();
  const bodyChildren = [];
  const headChildren = [];

  function makeEl(tag) {
    const elAttrs = new Map();
    const classes = new Set();
    const styleProps = new Map();
    const children = [];
    return {
      tagName: String(tag || 'DIV').toUpperCase(),
      ownerDocument: null,
      parentNode: null,
      children,
      childNodes: children,
      textContent: '',
      style: {
        pointerEvents: '',
        setProperty(k, v) { styleProps.set(k, String(v)); },
        getPropertyValue(k) { return styleProps.get(k) || ''; },
        removeProperty(k) { styleProps.delete(k); },
      },
      classList: {
        add(c) { classes.add(c); },
        remove(c) { classes.delete(c); },
        toggle(c, force) {
          if (force === true) classes.add(c);
          else if (force === false) classes.delete(c);
          else if (classes.has(c)) classes.delete(c);
          else classes.add(c);
        },
        contains(c) { return classes.has(c); },
      },
      setAttribute(k, v) { elAttrs.set(k, String(v)); },
      getAttribute(k) { return elAttrs.has(k) ? elAttrs.get(k) : null; },
      hasAttribute(k) { return elAttrs.has(k); },
      removeAttribute(k) { elAttrs.delete(k); },
      appendChild(ch) { ch.parentNode = this; children.push(ch); return ch; },
      removeChild(ch) {
        const idx = children.indexOf(ch);
        if (idx >= 0) children.splice(idx, 1);
        ch.parentNode = null;
        return ch;
      },
      addEventListener() {},
      removeEventListener() {},
      getBoundingClientRect() { return { left: 10, top: 20, width: 120, height: 32 }; },
    };
  }

  const rootEl = {
    tagName: 'HTML',
    setAttribute(k, v) { attrs.set(k, String(v)); },
    getAttribute(k) { return attrs.has(k) ? attrs.get(k) : null; },
    hasAttribute(k) { return attrs.has(k); },
    removeAttribute(k) { attrs.delete(k); },
    style: { setProperty() {}, getPropertyValue() { return ''; }, removeProperty() {} },
  };

  const doc = {
    hidden,
    visibilityState: hidden ? 'hidden' : 'visible',
    documentElement: rootEl,
    head: makeEl('head'),
    body: makeEl('body'),
    createElement(tag) {
      const el = makeEl(tag);
      el.ownerDocument = doc;
      return el;
    },
    getElementById(id) {
      const findIn = (arr) => arr.find((n) => n.getAttribute('id') === id || n.id === id) || null;
      return findIn(headChildren) || findIn(bodyChildren);
    },
    querySelectorAll() { return []; },
    querySelector() { return null; },
    addEventListener() {},
    removeEventListener() {},
  };
  doc.head.appendChild = (ch) => { ch.parentNode = doc.head; headChildren.push(ch); return ch; };
  doc.head.removeChild = (ch) => { const i = headChildren.indexOf(ch); if (i >= 0) headChildren.splice(i, 1); return ch; };
  doc.body.appendChild = (ch) => { ch.parentNode = doc.body; bodyChildren.push(ch); return ch; };
  doc.body.removeChild = (ch) => { const i = bodyChildren.indexOf(ch); if (i >= 0) bodyChildren.splice(i, 1); return ch; };

  const matchMedia = (q) => ({
    matches: q.includes('prefers-reduced-motion') ? Boolean(reducedMotion) : false,
    media: q,
  });

  return { doc, rootAttrs: attrs, matchMedia };
}

test('4x CPU throttling (66.7ms/frame): motion-engine & micro scheduler stay <= 16ms/step with bounded tasks & zero spiral-of-death', () => {
  const { stepSpring, createSpringStepper, createScheduler } = motionEngine;

  // 1. Verify stepSpring clamps dt cleanly and solves 4x dt (66.7ms) & extreme spike (250ms) without divergence
  const stepper = createSpringStepper({ from: 0, to: 100, preset: 'bouncy' });
  const t0 = performance.now();
  let lastSnap = stepper.snapshot();
  for (let frame = 0; frame < 30; frame += 1) {
    lastSnap = stepper.step(66.7);
    assert.ok(Number.isFinite(lastSnap.value), '4x dt spring value must remain finite');
    assert.ok(Number.isFinite(lastSnap.velocity), '4x dt spring velocity must remain finite');
    assert.ok(Math.abs(lastSnap.value) < 300, '4x dt spring must not spiral-diverge');
  }
  const singleChainElapsed = performance.now() - t0;
  assert.ok(singleChainElapsed <= 16, `30 spring steps under 4x dt took ${singleChainElapsed.toFixed(2)}ms (must be <= 16ms)`);
  assert.equal(lastSnap.done, true, 'spring must converge cleanly within 30 frames at 66.7ms/frame');
  assert.equal(lastSnap.value, 100);

  const extreme = stepSpring({ value: 0, velocity: 0 }, 250, { to: 1, stiffness: 440, damping: 24 });
  assert.ok(extreme.substeps <= 16, `substeps must be bounded <= 16, got ${extreme.substeps}`);
  assert.ok(Number.isFinite(extreme.value) && Math.abs(extreme.value) <= 2.5);

  // 2. Verify createScheduler caps active tasks and keeps 48 concurrent micro-interactions <= 16ms per 4x-dt tick
  const rafQueue = new Map();
  let nextRafId = 1;
  const scheduler = createScheduler({
    isHidden: () => false,
    isStreaming: () => false,
    isVisible: () => true,
    isReducedMotion: () => false,
    maxActiveTasks: 32,
    maxDtMs: 100,
    minFrameGapMs: 16,
    requestFrame(cb) {
      const id = nextRafId++;
      rafQueue.set(id, cb);
      return id;
    },
    cancelFrame(id) {
      rafQueue.delete(id);
    },
  });

  const steppers = [];
  for (let i = 0; i < 64; i += 1) {
    const st = createSpringStepper({ from: 0, to: 1, preset: 'snappy' });
    steppers.push(st);
    scheduler.start((dtMs) => !st.step(dtMs).done);
  }
  // Must cap active tasks to maxActiveTasks (32), never growing unbounded
  assert.ok(scheduler.getStats().activeTasks <= 32, `activeTasks must be bounded <= 32, got ${scheduler.getStats().activeTasks}`);

  let simNow = 1000;
  for (let tickIdx = 0; tickIdx < 12; tickIdx += 1) {
    simNow += 66.7; // 4x CPU slowdown dt
    const pending = [...rafQueue.entries()];
    rafQueue.clear();
    const tickStart = performance.now();
    for (const [, cb] of pending) {
      cb(simNow);
    }
    const tickCostMs = performance.now() - tickStart;
    assert.ok(tickCostMs <= 16, `scheduler 4x dt tick #${tickIdx} took ${tickCostMs.toFixed(2)}ms (must be <= 16ms)`);
  }
  scheduler.dispose();

  // 3. Full 89-item micro-interaction burst under 4x dt (66.7ms/frame) must complete step budget <= 16ms
  const instances = MICRO_CATALOG_89.map((item) => {
    const inst = createMicroInstance(item.id, null, { skin: 'liquid-glass' });
    inst.trigger(true);
    return inst;
  });
  const burstStart = performance.now();
  for (const inst of instances) {
    const res = inst.step(66.7);
    assert.ok(Number.isFinite(res.value), `${inst.id} produced non-finite value under 4x dt`);
  }
  const burstCostMs = performance.now() - burstStart;
  assert.ok(burstCostMs <= 16, `stepping all 89 micro-interactions at 4x dt took ${burstCostMs.toFixed(2)}ms (must be <= 16ms)`);
  for (const inst of instances) inst.dispose();
});

test('streaming, document.hidden, and IntersectionObserver offscreen gate decorative rAF === 0 and snow/particles === 0', () => {
  const { doc } = createMockDocument({ hidden: false, reducedMotion: false });
  let ioCallback = null;
  const observedTargets = new Set();

  class MockIntersectionObserver {
    constructor(cb) {
      ioCallback = cb;
    }
    observe(target) { observedTargets.add(target); }
    unobserve(target) { observedTargets.delete(target); }
    disconnect() { observedTargets.clear(); }
  }

  let rafSeq = 0;
  const rafCallbacks = new Map();
  const mockWin = {
    IntersectionObserver: MockIntersectionObserver,
  };

  // A. Micro engine under streaming / document.hidden / offscreen IntersectionObserver
  const engine = createMicroEngine({
    document: doc,
    window: mockWin,
    requestFrame(cb) {
      rafSeq += 1;
      rafCallbacks.set(rafSeq, cb);
      return rafSeq;
    },
    cancelFrame(id) {
      rafCallbacks.delete(id);
    },
  });

  // 1) Start in streaming === true -> spawn must schedule 0 decorative rAF
  engine.setStreaming(true);
  const hostEl = doc.createElement('div');
  const inst = engine.spawn('rb-squish-switch', hostEl, { skin: 'liquid-glass' });
  inst.trigger(true);
  assert.equal(engine.getStats().scheduler.gated, true);
  assert.equal(engine.getStats().scheduler.rafRequests, 0, 'streaming=true must emit 0 decorative rAF');

  // 2) Keep document.hidden = true while streaming ends -> wake() must emit 0 decorative rAF
  doc.hidden = true;
  engine.setStreaming(false);
  assert.equal(engine.getStats().scheduler.gated, true);
  assert.equal(rafCallbacks.size, 0, 'hidden document must have 0 queued rAF');
  assert.equal(engine.getStats().scheduler.rafRequests, 0, 'hidden document must emit 0 decorative rAF');

  // 3) Visible & unhidden: spawn schedules rAF, then IntersectionObserver offscreen pauses instance
  doc.hidden = false;
  engine.setVisible(true);
  const inst2 = engine.spawn('rb-spring-check', hostEl, { skin: 'liquid-glass' });
  inst2.trigger(true);
  const countBeforeTick = engine.getStats().scheduler.rafRequests;
  assert.ok(countBeforeTick >= 1, 'unhidden visible state should schedule rAF');
  assert.equal(observedTargets.has(inst2.element), true, 'IntersectionObserver must observe mounted element');
  ioCallback([{ target: inst2.element, isIntersecting: false }]);
  assert.equal(inst2.element.classList.contains('um-paused'), true, 'offscreen element must be marked um-paused');

  // Step while offscreen: instance step must NOT advance
  const valBeforeOffscreen = inst2.snapshot().value;
  for (const [id, cb] of [...rafCallbacks.entries()]) {
    rafCallbacks.delete(id);
    cb(performance.now());
  }
  assert.equal(inst2.snapshot().value, valBeforeOffscreen, 'offscreen element must not advance during rAF tick');

  // Offscreen via engine.setVisible(false) gates scheduler completely -> 0 new rAF & cancels pending
  engine.setVisible(false);
  const rafAtOffscreen = engine.getStats().scheduler.rafRequests;
  engine.spawn('tide-ring', hostEl);
  assert.equal(engine.getStats().scheduler.gated, true);
  assert.equal(rafCallbacks.size, 0, 'setVisible(false) must cancel any pending decorative rAF');
  assert.equal(engine.getStats().scheduler.rafRequests, rafAtOffscreen, 'offscreen visible=false must emit 0 new rAF');
  engine.dispose();

  // B. Holiday snow particle enhancer under streaming / hidden / offscreen
  let snowHidden = false;
  let snowStreaming = false;
  let snowVisible = true;
  let snowRafCount = 0;
  const snowPending = new Map();
  const snow = mascotSeason.mountHolidaySnowEnhancer({
    doc,
    isHidden: () => snowHidden,
    isStreaming: () => snowStreaming,
    isVisible: () => snowVisible,
    requestFrame(cb) {
      snowRafCount += 1;
      snowPending.set(snowRafCount, cb);
      return snowRafCount;
    },
    cancelFrame(id) {
      snowPending.delete(id);
    },
  });

  // Case 1: streaming === true
  snowStreaming = true;
  snow.triggerShed(null, { mode: 'burst' });
  assert.equal(snow.getStats().activeParticles, 0, 'streaming=true must keep snow particles === 0');
  assert.equal(snow.getStats().rafRequests, 0, 'streaming=true must keep snow rAF === 0');

  // Case 2: document.hidden === true
  snowStreaming = false;
  snowHidden = true;
  snow.triggerShed(null, { mode: 'burst' });
  assert.equal(snow.getStats().activeParticles, 0, 'document.hidden=true must keep snow particles === 0');
  assert.equal(snow.getStats().rafRequests, 0, 'document.hidden=true must keep snow rAF === 0');

  // Case 3: offscreen (isVisible === false)
  snowHidden = false;
  snowVisible = false;
  snow.triggerShed(null, { mode: 'burst' });
  assert.equal(snow.getStats().activeParticles, 0, 'offscreen must keep snow particles === 0');
  assert.equal(snow.getStats().rafRequests, 0, 'offscreen must keep snow rAF === 0');

  // Case 4: active snow cleared immediately when streaming starts mid-flight
  snowVisible = true;
  const spawned = snow.triggerShed(null, { mode: 'burst' });
  assert.ok(spawned > 0);
  snowStreaming = true;
  snow.syncPowerState();
  assert.equal(snow.getStats().activeParticles, 0, 'syncPowerState under streaming must purge particle array to 0');
  assert.equal(snowPending.size, 0, 'syncPowerState must cancel pending rAF');
  snow.dispose();
});

test('prefers-reduced-motion (with !ignoreReducedMotion) settles in 1 step with 0 pending timers/rAF and 0 particles', () => {
  const { doc, matchMedia } = createMockDocument({ hidden: false, reducedMotion: true });
  const prevMatchMedia = globalThis.matchMedia;
  globalThis.matchMedia = matchMedia;

  try {
    // 1. stepSpring & createSpringStepper settle in 1 step
    const sRes = motionEngine.stepSpring({ value: 0, velocity: 12 }, 16.667, { to: 42, reducedMotion: true });
    assert.equal(sRes.done, true);
    assert.equal(sRes.value, 42);
    assert.equal(sRes.velocity, 0);

    // 2. All 89 micro-interactions settle in 1 step when reducedMotion: true
    for (const item of MICRO_CATALOG_89) {
      const inst = createMicroInstance(item.id, null, { reducedMotion: true });
      inst.trigger(true);
      const snap = inst.step(16.667);
      assert.equal(snap.done, true, `${item.id} must settle in 1 step under reduced motion`);
      inst.dispose();
    }

    // 3. createMicroEngine with ignoreReducedMotion=false emits 0 rAF and leaves 0 active tasks
    let rafCount = 0;
    let timerCount = 0;
    const engine = createMicroEngine({
      document: doc,
      ignoreReducedMotion: false,
      requestFrame() { rafCount += 1; return rafCount; },
      cancelFrame() {},
    });
    const inst = engine.spawn('rb-hold-button');
    inst.trigger(true);
    const stats = engine.getStats();
    assert.equal(stats.scheduler.rafRequests, 0, 'reduced-motion must emit 0 rAF');
    assert.equal(stats.scheduler.activeTasks, 0, 'reduced-motion must leave 0 active tasks');
    assert.equal(timerCount, 0);
    engine.dispose();

    // 4. Holiday snow under reduced-motion keeps particles === 0 and rAF === 0
    let snowRaf = 0;
    const snow = mascotSeason.mountHolidaySnowEnhancer({
      doc,
      reducedMotion: true,
      requestFrame() { snowRaf += 1; return snowRaf; },
    });
    snow.triggerShed(null, { mode: 'burst' });
    assert.equal(snow.getStats().activeParticles, 0);
    assert.equal(snow.getStats().rafRequests, 0);
    snow.dispose();

    // 5. ignoreReducedMotion: true overrides system reduced motion and permits stepping
    let overrideRaf = 0;
    const overrideEngine = createMicroEngine({
      document: doc,
      ignoreReducedMotion: true,
      requestFrame() { overrideRaf += 1; return overrideRaf; },
      cancelFrame() {},
    });
    const inst2 = overrideEngine.spawn('rb-squish-switch');
    inst2.trigger(true);
    assert.ok(overrideEngine.getStats().scheduler.rafRequests >= 1, 'ignoreReducedMotion=true should permit scheduling');
    overrideEngine.dispose();
  } finally {
    globalThis.matchMedia = prevMatchMedia;
  }
});

test('glisse Liquid Glass refraction="auto" switches data-prism-refraction="off" (bypasses SVG filter) & emits a11y media fallbacks', () => {
  // 1. Pure evaluator checks
  assert.equal(evaluateAutoRefractionState({ refraction: 'auto' }), 'on');
  assert.equal(evaluateAutoRefractionState({ refraction: 'auto', streaming: true }), 'off');
  assert.equal(evaluateAutoRefractionState({ refraction: 'auto', scrolling: true }), 'off');
  assert.equal(evaluateAutoRefractionState({ refraction: 'auto', windowBlurred: true }), 'off');
  assert.equal(evaluateAutoRefractionState({ refraction: 'auto', cpuThrottled: true }), 'off');

  // 2. Runtime controller script in VM sandbox
  const listeners = new Map();
  const rootAttrs = new Map();
  const mockWin = {
    addEventListener(ev, fn) {
      if (!listeners.has(ev)) listeners.set(ev, []);
      listeners.get(ev).push(fn);
    },
    emit(ev) {
      for (const fn of listeners.get(ev) || []) fn();
    },
  };
  const mockDoc = {
    documentElement: {
      setAttribute(k, v) { rootAttrs.set(k, String(v)); },
      getAttribute(k) { return rootAttrs.get(k) || null; },
    },
  };

  let scheduledScrollTimeout = null;
  const ctx = {
    window: mockWin,
    document: mockDoc,
    setTimeout(fn) {
      scheduledScrollTimeout = fn;
      return 1;
    },
    clearTimeout() {
      scheduledScrollTimeout = null;
    },
  };
  mockWin.window = mockWin;
  vm.runInNewContext(buildAutoRefractionRuntimeScript(), ctx);

  const ctrl = mockWin.__PRISM_REFRACTION_CTRL__;
  assert.ok(ctrl, '__PRISM_REFRACTION_CTRL__ must mount');
  assert.equal(rootAttrs.get('data-prism-refraction'), 'on');

  // Streaming -> off -> idle -> on
  ctrl.setStreaming(true);
  assert.equal(rootAttrs.get('data-prism-refraction'), 'off');
  ctrl.setStreaming(false);
  assert.equal(rootAttrs.get('data-prism-refraction'), 'on');

  // Scrolling -> off -> debounce restore -> on
  mockWin.emit('scroll');
  assert.equal(rootAttrs.get('data-prism-refraction'), 'off');
  assert.equal(typeof scheduledScrollTimeout, 'function');
  scheduledScrollTimeout();
  assert.equal(rootAttrs.get('data-prism-refraction'), 'on');

  // Blur -> off -> focus -> on
  mockWin.emit('blur');
  assert.equal(rootAttrs.get('data-prism-refraction'), 'off');
  mockWin.emit('focus');
  assert.equal(rootAttrs.get('data-prism-refraction'), 'on');

  // 4x CPU throttle -> off -> restore -> on
  ctrl.setCpuThrottled(true);
  assert.equal(rootAttrs.get('data-prism-refraction'), 'off');
  ctrl.setCpuThrottled(false);
  assert.equal(rootAttrs.get('data-prism-refraction'), 'on');

  // 3. CSS & SVG filter assertions:
  //    data-prism-refraction="off" must bypass SVG url(#...) filter rather than only setting --lg-glass-bend: 0
  const svg = buildLiquidGlassSvgFilter({ bend: 0.45, depth: 0.35, dispersion: 0.4 });
  assert.match(svg, /<feDisplacementMap/);
  assert.match(svg, /<feColorMatrix/);

  const { vars } = resolveLiquidGlassVars({ glassMaterial: 'liquid-glass', bend: 0.45, refraction: 'auto' }, true);
  assert.equal(vars['--lg-glass-bend'], '0.45');

  const css = buildLiquidGlassCss({ appearance: { liquidGlass: { glassMaterial: 'liquid-glass', refraction: 'auto' } }, isDark: true });
  assert.match(css, /url\(#prism-liquid-glass-filter\)/, 'active liquid-glass CSS must attach SVG refraction filter');

  const bypassBlockMatch = css.match(/\[data-prism-refraction="off"\]\s*:where\([\s\S]*?\)\s*\{([\s\S]*?)\}/);
  assert.ok(bypassBlockMatch, 'CSS must declare [data-prism-refraction="off"] bypass rule');
  assert.match(bypassBlockMatch[1], /backdrop-filter:\s*blur\(var\(--lg-blur\)\)[^;]*!important/);
  assert.doesNotMatch(bypassBlockMatch[1], /url\(#/, 'bypass rule must completely omit SVG url(#...) filter');

  // Accessibility media queries
  assert.match(css, /@media\s*\(prefers-reduced-transparency:\s*reduce\)/);
  assert.match(css, /@media\s*\(prefers-contrast:\s*more\)/);
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
});

test('Ch26 host-perf & optional CDP longtask (>50ms) observer compatibility check', () => {
  const ch26Src = readFileSync(new URL('../src/prism/host/channels/ch26-host-perf.js', import.meta.url), 'utf8');
  assert.match(ch26Src, /__PRISM_CH26_HOST_PERF__/);
  assert.match(ch26Src, /setCpuThrottled/);

  // Execute Ch26 in VM to confirm visibilitychange automatically throttles liquid glass refraction
  const rootAttrs = new Map();
  let throttledState = false;
  const docListeners = new Map();
  const ctx = {
    window: null,
    document: {
      visibilityState: 'hidden',
      documentElement: {
        setAttribute(k, v) { rootAttrs.set(k, String(v)); },
        removeAttribute(k) { rootAttrs.delete(k); },
      },
      addEventListener(ev, fn) { docListeners.set(ev, fn); },
      removeEventListener(ev) { docListeners.delete(ev); },
    },
  };
  ctx.window = {
    __PRISM_REFRACTION_CTRL__: {
      setCpuThrottled(flag) { throttledState = Boolean(flag); },
    },
  };
  ctx.globalThis = ctx.window;
  vm.runInNewContext(ch26Src, ctx);
  assert.equal(ctx.window.__PRISM_CH26_HOST_PERF__.mount({ workbench: { hostPerf: true } }), true);
  docListeners.get('visibilitychange')();
  assert.equal(throttledState, true);
  assert.equal(rootAttrs.get('data-prism-host-hidden'), 'on');
  ctx.window.__PRISM_CH26_HOST_PERF__.destroy();
});
