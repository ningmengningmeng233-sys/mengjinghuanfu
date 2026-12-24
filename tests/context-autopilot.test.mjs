import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createRequire } from 'node:module';

import {
  AUTOPILOT_CONTEXTS,
  DEFAULT_AUTOPILOT,
  sanitizeAutopilotConfig,
  computeCircadianState,
  resolveAutopilotModulation,
  buildAutopilotCss,
  mountCh27ContextAutopilot,
  buildCh27ContextAutopilotSource,
} from '../src/prism/autopilot/context-autopilot.mjs';
import { scanUnsafeCssText } from '../src/prism/art-scenes/catalog.mjs';

const require = createRequire(import.meta.url);
const ROOT = resolve(new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const AUTOPILOT_MJS_PATH = join(ROOT, 'src', 'prism', 'autopilot', 'context-autopilot.mjs');
const CH27_JS_PATH = join(ROOT, 'src', 'prism', 'host', 'channels', 'ch27-context-autopilot.js');

function loadPlaywrightAndChrome() {
  let pw = null;
  const localAppData = process.env.LOCALAPPDATA || '';
  const userProfile = process.env.USERPROFILE || '';
  const pwCandidates = [
    process.env.PLAYWRIGHT_PATH,
    'playwright',
    localAppData ? join(localAppData, 'Programs', 'Python', 'Python313', 'Lib', 'site-packages', 'playwright', 'driver', 'package') : '',
    localAppData ? join(localAppData, 'Programs', 'Python', 'Python312', 'Lib', 'site-packages', 'playwright', 'driver', 'package') : '',
    localAppData ? join(localAppData, 'Programs', 'Python', 'Python311', 'Lib', 'site-packages', 'playwright', 'driver', 'package') : '',
    userProfile ? join(userProfile, 'AppData', 'Local', 'Programs', 'Python', 'Python312', 'Lib', 'site-packages', 'playwright', 'driver', 'package') : '',
  ].filter(Boolean);

  for (const cand of pwCandidates) {
    try {
      pw = require(cand);
      if (pw?.chromium?.launch) break;
    } catch {}
  }

  const chromeCandidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    localAppData ? join(localAppData, 'Google', 'Chrome', 'Application', 'chrome.exe') : '',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ].filter(Boolean);
  const executablePath = chromeCandidates.find((p) => existsSync(p)) || undefined;
  return { pw, executablePath };
}

function loadCh27UmdInVm() {
  const src = readFileSync(CH27_JS_PATH, 'utf8');
  const mod = { exports: {} };
  const sandbox = {
    module: mod,
    exports: mod.exports,
    Date,
    Math,
    Number,
    String,
    Boolean,
    Object,
    Array,
    RegExp,
    Error,
    setTimeout,
    clearTimeout,
  };
  sandbox.globalThis = sandbox;
  vm.runInContext(src, vm.createContext(sandbox), { filename: 'ch27-context-autopilot.js' });
  return { exports: mod.exports, globalApi: sandbox.__PRISM_CH27_CONTEXT_AUTOPILOT__, src };
}

test('1. Contract surface, zero node:* imports, zero storage/polling, and vm.Script compatibility', () => {
  assert.deepEqual(AUTOPILOT_CONTEXTS, ['chat', 'diff', 'terminal', 'power-save']);
  assert.equal(Object.isFrozen(AUTOPILOT_CONTEXTS), true);
  assert.deepEqual(DEFAULT_AUTOPILOT, {
    enabled: true,
    focusOnDiff: true,
    focusOnTerminal: true,
    circadianShift: false,
    batterySaver: true,
    focusVeilBoost: 0.34,
  });
  assert.equal(Object.isFrozen(DEFAULT_AUTOPILOT), true);

  const mjsSrc = readFileSync(AUTOPILOT_MJS_PATH, 'utf8');
  assert.doesNotMatch(mjsSrc, /\bfrom\s+['"]node:/, 'context-autopilot.mjs must stay 100% isomorphic with zero node:* imports');
  assert.doesNotMatch(mjsSrc, /\blocalStorage\b|\bsessionStorage\b|document\.cookie/, 'must never touch web storage or cookies');
  assert.doesNotMatch(mjsSrc, /\bsetInterval\s*\(/, 'must never use setInterval polling');
  assert.doesNotMatch(mjsSrc, /https?:\/\//, 'must never contain external URLs');
  assert.doesNotMatch(mjsSrc, /transition\s*:\s*all\b/i, 'must never emit transition: all');

  const { exports: ch27Umd, globalApi, src: ch27Src } = loadCh27UmdInVm();
  assert.doesNotThrow(() => new vm.Script(ch27Src, { filename: 'ch27-context-autopilot.js' }));
  assert.doesNotMatch(ch27Src, /^\s*(?:import|export)\s/m, 'ch27-context-autopilot.js must remain classic IIFE+UMD for vm.Script');
  assert.doesNotMatch(ch27Src, /\blocalStorage\b|\bsessionStorage\b|document\.cookie/, 'ch27 must never touch web storage or cookies');
  assert.doesNotMatch(ch27Src, /\bsetInterval\s*\(/, 'ch27 must never use setInterval polling');
  assert.doesNotMatch(ch27Src, /https?:\/\//, 'ch27 must never contain external URLs');
  assert.doesNotMatch(ch27Src, /transition\s*:\s*all\b/i, 'ch27 must never emit transition: all');

  assert.equal(typeof ch27Umd.mountCh27ContextAutopilot, 'function');
  assert.equal(typeof ch27Umd.buildCh27ContextAutopilotSource, 'function');
  assert.equal(globalApi.id, 'ch27-context-autopilot');
  assert.equal(typeof mountCh27ContextAutopilot, 'function');
  assert.equal(typeof buildCh27ContextAutopilotSource, 'function');

  const builtFromCh27 = ch27Umd.buildCh27ContextAutopilotSource();
  const builtFromMjs = buildCh27ContextAutopilotSource();
  assert.doesNotThrow(() => new vm.Script(builtFromCh27, { filename: 'ch27-built-from-js.js' }));
  assert.doesNotThrow(() => new vm.Script(builtFromMjs, { filename: 'ch27-built-from-mjs.js' }));
  assert.match(builtFromCh27, /__PRISM_CH27_CONTEXT_AUTOPILOT__/);
  assert.match(builtFromMjs, /__PRISM_CH27_CONTEXT_AUTOPILOT__/);
});

test('2. sanitizeAutopilotConfig clamps focusVeilBoost [0.10, 0.55], respects base, and strips stray keys', () => {
  assert.deepEqual(sanitizeAutopilotConfig(), { ...DEFAULT_AUTOPILOT });
  assert.deepEqual(sanitizeAutopilotConfig(null), { ...DEFAULT_AUTOPILOT });

  assert.equal(sanitizeAutopilotConfig({ focusVeilBoost: -2 }).focusVeilBoost, 0.1);
  assert.equal(sanitizeAutopilotConfig({ focusVeilBoost: 0.04 }).focusVeilBoost, 0.1);
  assert.equal(sanitizeAutopilotConfig({ focusVeilBoost: 0.88 }).focusVeilBoost, 0.55);
  assert.equal(sanitizeAutopilotConfig({ focusVeilBoost: '0.42' }).focusVeilBoost, 0.42);
  assert.equal(sanitizeAutopilotConfig({ focusVeilBoost: 'not-a-num' }).focusVeilBoost, 0.34);
  assert.equal(sanitizeAutopilotConfig({ focusVeilBoost: Number.POSITIVE_INFINITY }).focusVeilBoost, 0.34);

  const custom = sanitizeAutopilotConfig(
    { enabled: false, circadianShift: 'true', batterySaver: 0, evilKey: 'drop-me' },
    { enabled: true, focusOnDiff: false, focusVeilBoost: 0.45 },
  );
  assert.deepEqual(custom, {
    enabled: false,
    focusOnDiff: false,
    focusOnTerminal: true,
    circadianShift: true,
    batterySaver: false,
    focusVeilBoost: 0.45,
  });
  assert.equal('evilKey' in custom, false);
});

test('3. computeCircadianState produces smooth C1-continuous 24h curve and code-safe amber ceiling', () => {
  const noon = computeCircadianState(new Date(2026, 5, 15, 12, 0, 0));
  assert.equal(noon.phase, 'day');
  assert.equal(noon.warmthScore, 0);
  assert.equal(noon.veilDelta, 0);
  assert.equal(noon.warmTintRgba, 'rgba(255, 196, 132, 0)');

  const dusk = computeCircadianState(19.25);
  assert.equal(dusk.phase, 'dusk');
  assert.ok(dusk.warmthScore > 0.25 && dusk.warmthScore < 0.45);
  assert.ok(dusk.veilDelta > 0 && dusk.veilDelta <= 0.08);

  const midnight = computeCircadianState(0.5);
  assert.equal(midnight.phase, 'night');
  assert.equal(midnight.warmthScore, 1);
  assert.equal(midnight.veilDelta, 0.08);

  const dawn = computeCircadianState(6.5);
  assert.equal(dawn.phase, 'dawn');
  assert.ok(dawn.warmthScore > 0.2 && dawn.warmthScore < 0.35);

  // Modulo wraparound & string/invalid handling
  assert.deepEqual(computeCircadianState(-1), computeCircadianState(23));
  assert.deepEqual(computeCircadianState(25.5), computeCircadianState(1.5));
  assert.deepEqual(computeCircadianState('19.25'), dusk);
  const invalidFallback = computeCircadianState(Number.NaN);
  assert.ok(['dawn', 'day', 'dusk', 'night'].includes(invalidFallback.phase));

  // Sweep every 15 minutes across 24h: smooth transitions + alpha <= 0.075 so code colors stay accurate
  const samples = [];
  for (let q = 0; q < 96; q += 1) {
    const h = q * 0.25;
    const st = computeCircadianState(h);
    samples.push(st);
    assert.ok(st.warmthScore >= 0 && st.warmthScore <= 1, `warmthScore out of range at h=${h}`);
    assert.ok(st.veilDelta >= 0 && st.veilDelta <= 0.08, `veilDelta out of range at h=${h}`);
    const alphaMatch = st.warmTintRgba.match(/rgba\(\s*255\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([0-9.]+)\s*\)/);
    assert.ok(alphaMatch, `invalid warmTintRgba format at h=${h}: ${st.warmTintRgba}`);
    const alpha = Number(alphaMatch[3]);
    assert.ok(alpha >= 0 && alpha <= 0.075, `warm tint alpha ${alpha} exceeds 0.075 code-safety ceiling at h=${h}`);
  }
  for (let i = 0; i < samples.length; i += 1) {
    const prev = samples[i];
    const next = samples[(i + 1) % samples.length];
    const jump = Math.abs(next.warmthScore - prev.warmthScore);
    assert.ok(jump < 0.085, `abrupt circadian jump ${jump} between step ${i} and ${(i + 1) % samples.length}`);
  }
});

test('4. resolveAutopilotModulation enforces priority matrix and matches ch27 UMD implementation', () => {
  const { exports: ch27 } = loadCh27UmdInVm();
  const noon = new Date(2026, 5, 15, 12, 0, 0);
  const lateNight = new Date(2026, 5, 15, 23, 30, 0);

  const cases = [
    {
      label: 'default chat',
      input: { autopilot: DEFAULT_AUTOPILOT, activeContext: 'chat', batteryLevel: 0.9, batteryCharging: true, date: noon, isDark: true },
      check: (r) => {
        assert.equal(r.activeState, 'chat');
        assert.equal(r.veilBoost, 0);
        assert.equal(r.glassRefractionScale, 1);
        assert.equal(r.pauseBackgroundShaders, false);
      },
    },
    {
      label: 'diff focus default',
      input: { autopilot: DEFAULT_AUTOPILOT, activeContext: 'diff', batteryLevel: 0.8, batteryCharging: true, date: noon, isDark: true },
      check: (r) => {
        assert.equal(r.activeState, 'focus-diff');
        assert.equal(r.veilBoost, 0.34);
        assert.equal(r.glassRefractionScale, 0.35);
        assert.equal(r.pauseBackgroundShaders, false);
      },
    },
    {
      label: 'terminal focus custom veil',
      input: { autopilot: { focusVeilBoost: 0.46 }, activeContext: 'terminal', batteryLevel: 0.6, batteryCharging: false, date: noon, isDark: true },
      check: (r) => {
        assert.equal(r.activeState, 'focus-terminal');
        assert.equal(r.veilBoost, 0.46);
        assert.equal(r.glassRefractionScale, 0.35);
        assert.equal(r.pauseBackgroundShaders, false);
      },
    },
    {
      label: 'diff disabled returns chat',
      input: { autopilot: { focusOnDiff: false }, activeContext: 'diff', batteryLevel: 0.8, batteryCharging: true, date: noon, isDark: true },
      check: (r) => {
        assert.equal(r.activeState, 'chat');
        assert.equal(r.veilBoost, 0);
        assert.equal(r.glassRefractionScale, 1);
      },
    },
    {
      label: 'terminal disabled returns chat',
      input: { autopilot: { focusOnTerminal: false }, activeContext: 'terminal', batteryLevel: 0.8, batteryCharging: true, date: noon, isDark: true },
      check: (r) => {
        assert.equal(r.activeState, 'chat');
        assert.equal(r.veilBoost, 0);
        assert.equal(r.glassRefractionScale, 1);
      },
    },
    {
      label: 'unplugged <25% triggers power-save',
      input: { autopilot: DEFAULT_AUTOPILOT, activeContext: 'chat', batteryLevel: 0.24, batteryCharging: false, date: noon, isDark: true },
      check: (r) => {
        assert.equal(r.activeState, 'power-save');
        assert.equal(r.pauseBackgroundShaders, true);
        assert.equal(r.glassRefractionScale, 0);
        assert.ok(r.veilBoost > 0);
      },
    },
    {
      label: 'unplugged exactly 25% does NOT trigger power-save',
      input: { autopilot: DEFAULT_AUTOPILOT, activeContext: 'chat', batteryLevel: 0.25, batteryCharging: false, date: noon, isDark: true },
      check: (r) => {
        assert.equal(r.activeState, 'chat');
        assert.equal(r.pauseBackgroundShaders, false);
      },
    },
    {
      label: 'plugged in at 12% does NOT trigger power-save',
      input: { autopilot: DEFAULT_AUTOPILOT, activeContext: 'chat', batteryLevel: 0.12, batteryCharging: true, date: noon, isDark: true },
      check: (r) => {
        assert.equal(r.activeState, 'chat');
        assert.equal(r.pauseBackgroundShaders, false);
      },
    },
    {
      label: 'batterySaver=false ignores 10% unplugged',
      input: { autopilot: { batterySaver: false }, activeContext: 'diff', batteryLevel: 0.10, batteryCharging: false, date: noon, isDark: true },
      check: (r) => {
        assert.equal(r.activeState, 'focus-diff');
        assert.equal(r.pauseBackgroundShaders, false);
      },
    },
    {
      label: 'unplugged 15% while in diff enters power-save AND keeps focus veil boost',
      input: { autopilot: DEFAULT_AUTOPILOT, activeContext: 'diff', batteryLevel: 0.15, batteryCharging: false, date: noon, isDark: true },
      check: (r) => {
        assert.equal(r.activeState, 'power-save');
        assert.equal(r.pauseBackgroundShaders, true);
        assert.equal(r.veilBoost, 0.34);
      },
    },
    {
      label: 'circadianShift=true at 23:30 adds subtle amber tint and veil delta',
      input: { autopilot: { circadianShift: true }, activeContext: 'chat', batteryLevel: 0.9, batteryCharging: true, date: lateNight, isDark: true },
      check: (r) => {
        assert.equal(r.activeState, 'chat');
        assert.ok(r.veilBoost > 0.05 && r.veilBoost <= 0.08);
        assert.notEqual(r.warmTintRgba, 'rgba(255, 196, 132, 0)');
      },
    },
    {
      label: 'enabled=false overrides everything',
      input: { autopilot: { enabled: false }, activeContext: 'diff', batteryLevel: 0.05, batteryCharging: false, date: lateNight, isDark: true },
      check: (r) => {
        assert.equal(r.activeState, 'off');
        assert.equal(r.veilBoost, 0);
        assert.equal(r.glassRefractionScale, 1);
        assert.equal(r.pauseBackgroundShaders, false);
      },
    },
  ];

  for (const tc of cases) {
    const resMjs = resolveAutopilotModulation(tc.input);
    const resCh27 = ch27.resolveAutopilotModulation(tc.input);
    tc.check(resMjs);
    assert.ok(typeof resMjs.reasonZh === 'string' && resMjs.reasonZh.length > 4, `missing reasonZh in ${tc.label}`);
    assert.deepEqual({ ...resCh27 }, resMjs, `parity mismatch between context-autopilot.mjs and ch27 in ${tc.label}`);
  }
});

test('5. buildAutopilotCss passes scanUnsafeCssText, forbids transition:all & backdrop-filter anim, honors reduced-motion', () => {
  const darkCss = buildAutopilotCss(DEFAULT_AUTOPILOT, true);
  const lightCss = buildAutopilotCss({ focusVeilBoost: 0.42 }, false);
  const offCss = buildAutopilotCss({ enabled: false }, true);

  for (const css of [darkCss, lightCss, offCss]) {
    assert.deepEqual(scanUnsafeCssText(css), [], 'buildAutopilotCss must have 0 scanUnsafeCssText violations');
    assert.doesNotMatch(css, /transition\s*:\s*all\b/i, 'must never emit transition: all');
    assert.doesNotMatch(css, /transition(?:-property)?\s*:[^;]*backdrop-filter/i, 'must never animate backdrop-filter');
  }

  assert.match(darkCss, /html\[data-prism-autopilot="focus-diff"\]/);
  assert.match(darkCss, /html\[data-prism-autopilot="focus-terminal"\]/);
  assert.match(darkCss, /html\[data-prism-autopilot="power-save"\]/);
  assert.match(darkCss, /#ds-autopilot-focus-veil/);
  assert.match(darkCss, /transition-property:\s*opacity/);
  assert.match(darkCss, /transition-duration:\s*280ms/);
  assert.match(darkCss, /transition-timing-function:\s*cubic-bezier\(0\.22,\s*1,\s*0\.36,\s*1\)/);
  assert.match(darkCss, /backdrop-filter:\s*none\s*!important/);
  assert.match(darkCss, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  assert.match(darkCss, /html\[data-prism-motion="off"\]/);
  assert.match(darkCss, /data-has-browser-hole="true"/);
  assert.match(lightCss, /rgb\(246,\s*248,\s*252\)/);
  assert.match(offCss, /display:\s*none\s*!important/);
});

test('6. Real Chromium: live Diff/Terminal/Chat switching, 180ms debounced MutationObserver, getBattery power-save, circadian & shader pause', async () => {
  const { pw, executablePath } = loadPlaywrightAndChrome();
  assert.ok(pw, 'Playwright required for real Chromium verification');

  const ch27Src = readFileSync(CH27_JS_PATH, 'utf8');
  const browser = await pw.chromium.launch({ executablePath });

  try {
    const page = await browser.newPage({ reducedMotion: 'no-preference', serviceWorkers: 'block' });
    await page.setContent(`<!doctype html>
<html data-prism-theme="dark">
<head></head>
<body>
  <div id="agy-prism-stage"><video id="mock-stage-video"></video></div>
  <svg width="0" height="0" aria-hidden="true">
    <defs>
      <filter id="prism-liquid-glass-filter">
        <feDisplacementMap id="prism-liquid-glass-filter-r" scale="12"></feDisplacementMap>
        <feDisplacementMap id="prism-liquid-glass-filter-g" scale="10"></feDisplacementMap>
        <feDisplacementMap id="prism-liquid-glass-filter-b" scale="8"></feDisplacementMap>
      </filter>
    </defs>
  </svg>
  <main id="chat-area">
    <textarea id="chat-input">hello prism</textarea>
  </main>
  <div id="dynamic-host"></div>
</body>
</html>`);

    const result = await page.evaluate(async ({ scriptSrc }) => {
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));

      // Mock stage video pause/play tracking
      const videoEl = document.getElementById('mock-stage-video');
      let videoPaused = false;
      let videoPauseCalls = 0;
      let videoPlayCalls = 0;
      Object.defineProperty(videoEl, 'paused', { configurable: true, get: () => videoPaused });
      videoEl.pause = () => { videoPaused = true; videoPauseCalls += 1; };
      videoEl.play = () => { videoPaused = false; videoPlayCalls += 1; return Promise.resolve(); };

      // Mock host refraction controller, art runtime, and __agyPrism kernel
      const hostEvents = [];
      let refractionThrottled = false;
      window.__PRISM_REFRACTION_CTRL__ = {
        setCpuThrottled(flag) {
          refractionThrottled = Boolean(flag);
          hostEvents.push(['refraction-throttle', refractionThrottled]);
        },
      };
      let artPowerPaused = false;
      window.__PRISM_ART_RUNTIME__ = {
        setPowerSavePaused(flag) {
          artPowerPaused = Boolean(flag);
          hostEvents.push(['art-pause', artPowerPaused]);
        },
      };
      let hostPaused = false;
      window.__agyPrism = {
        status: () => ({ paused: hostPaused }),
        setPaused(flag) {
          hostPaused = Boolean(flag);
          hostEvents.push(['host-pause', hostPaused]);
        },
      };

      // EventTarget-backed mock BatteryManager
      const batTarget = new EventTarget();
      const mockBattery = {
        level: 0.85,
        charging: true,
        addEventListener: batTarget.addEventListener.bind(batTarget),
        removeEventListener: batTarget.removeEventListener.bind(batTarget),
        dispatchEvent: batTarget.dispatchEvent.bind(batTarget),
      };
      Object.defineProperty(navigator, 'getBattery', {
        configurable: true,
        value: () => Promise.resolve(mockBattery),
      });

      const changeLog = [];
      window.addEventListener('prism:autopilot-change', (ev) => {
        changeLog.push(ev.detail.activeState);
      });

      // Execute classic ch27 script and mount
      new Function(scriptSrc)();
      const api = window.__PRISM_CH27_CONTEXT_AUTOPILOT__;
      const ctrl = api.mountCh27ContextAutopilot(window, {
        enabled: true,
        focusOnDiff: true,
        focusOnTerminal: true,
        circadianShift: false,
        batterySaver: true,
        focusVeilBoost: 0.34,
      });

      await wait(20);
      const veil = document.getElementById('ds-autopilot-focus-veil');
      const veilCs = veil ? getComputedStyle(veil) : null;
      const initialSnap = {
        dataset: document.documentElement.dataset.prismAutopilot,
        hasVeil: Boolean(veil),
        backdropFilter: veilCs ? veilCs.backdropFilter : '',
        transitionProperty: veilCs ? veilCs.transitionProperty : '',
        transitionDuration: veilCs ? veilCs.transitionDuration : '',
        transitionTiming: veilCs ? veilCs.transitionTimingFunction : '',
        pointerEvents: veilCs ? veilCs.pointerEvents : '',
        svgScaleG: document.getElementById('prism-liquid-glass-filter-g').getAttribute('scale'),
      };

      // 1. Dynamic Diff mount -> verify 180ms debounce (must NOT flip at 40ms, MUST flip by 250ms)
      const host = document.getElementById('dynamic-host');
      const diffEl = document.createElement('div');
      diffEl.className = 'monaco-diff-editor';
      diffEl.tabIndex = 0;
      diffEl.textContent = '+ added line\n- removed line';
      host.appendChild(diffEl);

      await wait(40);
      const beforeDebounce = document.documentElement.dataset.prismAutopilot;

      await wait(210);
      const afterDiffMount = {
        dataset: document.documentElement.dataset.prismAutopilot,
        veilVar: document.documentElement.style.getPropertyValue('--prism-autopilot-dynamic-veil'),
        refractionScale: document.documentElement.style.getPropertyValue('--prism-autopilot-refraction-scale'),
        svgScaleG: document.getElementById('prism-liquid-glass-filter-g').getAttribute('scale'),
      };

      // 2. Append terminal and dispatch focusin -> instant switch to focus-terminal
      const termWrap = document.createElement('div');
      termWrap.className = 'terminal-wrapper';
      const xterm = document.createElement('div');
      xterm.className = 'xterm';
      xterm.tabIndex = 0;
      xterm.textContent = 'Error: stacktrace line 42';
      termWrap.appendChild(xterm);
      host.appendChild(termWrap);

      xterm.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
      const afterTerminalFocus = {
        dataset: document.documentElement.dataset.prismAutopilot,
        state: ctrl.getState().activeState,
        scale: ctrl.getState().glassRefractionScale,
      };

      // 3. Focus back to chat textarea -> instant recovery to chat
      const chatInput = document.getElementById('chat-input');
      chatInput.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
      const afterChatFocus = {
        dataset: document.documentElement.dataset.prismAutopilot,
        veilVar: document.documentElement.style.getPropertyValue('--prism-autopilot-dynamic-veil'),
        svgScaleG: document.getElementById('prism-liquid-glass-filter-g').getAttribute('scale'),
      };

      // 4. pointerdown on [data-diff-editor] -> instant focus-diff
      const dataDiff = document.createElement('div');
      dataDiff.setAttribute('data-diff-editor', 'true');
      const innerSpan = document.createElement('span');
      innerSpan.textContent = 'diff hunk';
      dataDiff.appendChild(innerSpan);
      host.appendChild(dataDiff);
      innerSpan.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      const afterPointerDiff = document.documentElement.dataset.prismAutopilot;

      // Return to chat by removing diff/terminal nodes and waiting debounce
      host.innerHTML = '';
      await wait(240);
      const afterHostCleared = document.documentElement.dataset.prismAutopilot;

      // 5. Battery drops to 18% unplugged -> power-save pauses shaders, video & refraction
      mockBattery.charging = false;
      mockBattery.level = 0.18;
      mockBattery.dispatchEvent(new Event('chargingchange'));
      mockBattery.dispatchEvent(new Event('levelchange'));
      const duringPowerSave = {
        dataset: document.documentElement.dataset.prismAutopilot,
        pauseAttr: document.documentElement.getAttribute('data-prism-autopilot-pause-shaders'),
        refractionThrottled,
        artPowerPaused,
        hostPaused,
        videoPaused,
        videoPauseCalls,
      };

      // 6. Charger plugged back in -> exits power-save and resumes video/shaders
      mockBattery.charging = true;
      mockBattery.dispatchEvent(new Event('chargingchange'));
      const afterBatteryRecover = {
        dataset: document.documentElement.dataset.prismAutopilot,
        pauseAttr: document.documentElement.getAttribute('data-prism-autopilot-pause-shaders'),
        refractionThrottled,
        artPowerPaused,
        hostPaused,
        videoPaused,
        videoPlayCalls,
      };

      // 7. Enable circadianShift and refresh at 23:00 -> warm tint applied
      ctrl.updateConfig({ enabled: true, circadianShift: true, focusVeilBoost: 0.34 });
      ctrl.refresh({ date: new Date(2026, 5, 15, 23, 0, 0) });
      const circadianNight = {
        warmTint: document.documentElement.style.getPropertyValue('--prism-autopilot-warm-tint'),
        veilBoost: ctrl.getState().veilBoost,
      };

      // 8. Hidden document skips mutation debounce until visible again
      let fakeHidden = true;
      Object.defineProperty(document, 'visibilityState', {
        configurable: true,
        get: () => (fakeHidden ? 'hidden' : 'visible'),
      });
      document.dispatchEvent(new Event('visibilitychange'));
      const hiddenDiff = document.createElement('div');
      hiddenDiff.className = 'diff-review';
      host.appendChild(hiddenDiff);
      await wait(240);
      const whileHiddenState = document.documentElement.dataset.prismAutopilot;

      fakeHidden = false;
      document.dispatchEvent(new Event('visibilitychange'));
      const afterVisibleState = document.documentElement.dataset.prismAutopilot;

      ctrl.destroy();
      const afterDestroy = {
        hasVeil: Boolean(document.getElementById('ds-autopilot-focus-veil')),
        hasStyle: Boolean(document.getElementById('ds-autopilot-focus-css')),
        hasDataset: document.documentElement.hasAttribute('data-prism-autopilot'),
        svgScaleG: document.getElementById('prism-liquid-glass-filter-g').getAttribute('scale'),
        svgHasOrigAttr: document.getElementById('prism-liquid-glass-filter-g').hasAttribute('data-prism-orig-scale'),
      };

      return {
        initialSnap,
        beforeDebounce,
        afterDiffMount,
        afterTerminalFocus,
        afterChatFocus,
        afterPointerDiff,
        afterHostCleared,
        duringPowerSave,
        afterBatteryRecover,
        circadianNight,
        whileHiddenState,
        afterVisibleState,
        afterDestroy,
        changeLog,
      };
    }, { scriptSrc: ch27Src });

    assert.equal(result.initialSnap.dataset, 'chat');
    assert.equal(result.initialSnap.hasVeil, true);
    assert.equal(result.initialSnap.backdropFilter, 'none', '#ds-autopilot-focus-veil must never use backdrop-filter');
    assert.equal(result.initialSnap.transitionProperty, 'opacity');
    assert.equal(result.initialSnap.transitionDuration, '0.28s');
    assert.equal(result.initialSnap.transitionTiming, 'cubic-bezier(0.22, 1, 0.36, 1)');
    assert.equal(result.initialSnap.pointerEvents, 'none');

    assert.equal(result.beforeDebounce, 'chat', 'MutationObserver must debounce 180ms before switching');
    assert.equal(result.afterDiffMount.dataset, 'focus-diff');
    assert.equal(result.afterDiffMount.veilVar, '0.34');
    assert.equal(result.afterDiffMount.refractionScale, '0.35');
    assert.equal(result.afterDiffMount.svgScaleG, '3.5', 'SVG feDisplacementMap scale must scale to 0.35x');

    assert.equal(result.afterTerminalFocus.dataset, 'focus-terminal');
    assert.equal(result.afterTerminalFocus.scale, 0.35);

    assert.equal(result.afterChatFocus.dataset, 'chat');
    assert.equal(result.afterChatFocus.veilVar, '0');
    assert.equal(result.afterChatFocus.svgScaleG, '10', 'returning to chat must restore original SVG refraction scale');

    assert.equal(result.afterPointerDiff, 'focus-diff');
    assert.equal(result.afterHostCleared, 'chat');

    assert.equal(result.duringPowerSave.dataset, 'power-save');
    assert.equal(result.duringPowerSave.pauseAttr, 'on');
    assert.equal(result.duringPowerSave.refractionThrottled, true);
    assert.equal(result.duringPowerSave.artPowerPaused, true);
    assert.equal(result.duringPowerSave.hostPaused, true);
    assert.equal(result.duringPowerSave.videoPaused, true);
    assert.equal(result.duringPowerSave.videoPauseCalls, 1);

    assert.equal(result.afterBatteryRecover.dataset, 'chat');
    assert.equal(result.afterBatteryRecover.pauseAttr, null);
    assert.equal(result.afterBatteryRecover.refractionThrottled, false);
    assert.equal(result.afterBatteryRecover.artPowerPaused, false);
    assert.equal(result.afterBatteryRecover.hostPaused, false);
    assert.equal(result.afterBatteryRecover.videoPaused, false);
    assert.equal(result.afterBatteryRecover.videoPlayCalls, 1);

    assert.match(result.circadianNight.warmTint, /^rgba\(255,\s*\d+,\s*\d+,\s*0\.0\d+\)$/);
    assert.ok(result.circadianNight.veilBoost > 0.05);

    assert.equal(result.whileHiddenState, 'chat', 'hidden document must skip DOM mutation work');
    assert.equal(result.afterVisibleState, 'focus-diff', 'becoming visible must resync to mounted .diff-review');

    assert.equal(result.afterDestroy.hasVeil, false);
    assert.equal(result.afterDestroy.hasStyle, false);
    assert.equal(result.afterDestroy.hasDataset, false);
    assert.equal(result.afterDestroy.svgScaleG, '10');
    assert.equal(result.afterDestroy.svgHasOrigAttr, false);
    assert.ok(result.changeLog.includes('focus-diff'));
    assert.ok(result.changeLog.includes('focus-terminal'));
    assert.ok(result.changeLog.includes('power-save'));
  } finally {
    await browser.close();
  }
});

test('7. Real Chromium: prefers-reduced-motion: reduce and motionTier="off" snap veil in 0ms', async () => {
  const { pw, executablePath } = loadPlaywrightAndChrome();
  assert.ok(pw, 'Playwright required for reduced-motion test');
  const source = buildCh27ContextAutopilotSource();
  const browser = await pw.chromium.launch({ executablePath });

  try {
    // 7a. prefers-reduced-motion: reduce
    const reducedPage = await browser.newPage({ reducedMotion: 'reduce', serviceWorkers: 'block' });
    await reducedPage.setContent('<!doctype html><html><head></head><body><div class="monaco-diff-editor">diff</div></body></html>');
    const reducedRes = await reducedPage.evaluate(({ src }) => {
      new Function(src)();
      const ctrl = window.__PRISM_CH27_CONTEXT_AUTOPILOT__.mountCh27ContextAutopilot(window, { enabled: true });
      const veil = document.getElementById('ds-autopilot-focus-veil');
      const cs = getComputedStyle(veil);
      const duration = cs.transitionDuration;
      const prop = cs.transitionProperty;
      const animCount = typeof veil.getAnimations === 'function' ? veil.getAnimations().length : 0;
      const motionAttr = document.documentElement.getAttribute('data-prism-autopilot-motion');
      ctrl.destroy();
      return { duration, prop, animCount, motionAttr };
    }, { src: source });

    assert.equal(reducedRes.duration, '0s', 'prefers-reduced-motion: reduce must enforce 0s transition');
    assert.equal(reducedRes.animCount, 0, 'reduced-motion must spawn 0 CSS transition animations');
    assert.equal(reducedRes.motionAttr, 'off');

    // 7b. motionTier === 'off'
    const tierOffPage = await browser.newPage({ reducedMotion: 'no-preference', serviceWorkers: 'block' });
    await tierOffPage.setContent('<!doctype html><html><head></head><body><div class="xterm">term</div></body></html>');
    const tierOffRes = await tierOffPage.evaluate(({ src }) => {
      new Function(src)();
      const ctrl = window.__PRISM_CH27_CONTEXT_AUTOPILOT__.mountCh27ContextAutopilot(window, {
        enabled: true,
        motionTier: 'off',
      });
      const veil = document.getElementById('ds-autopilot-focus-veil');
      const cs = getComputedStyle(veil);
      const duration = cs.transitionDuration;
      const prop = cs.transitionProperty;
      const motionAttr = document.documentElement.getAttribute('data-prism-autopilot-motion');
      ctrl.destroy();
      return { duration, prop, motionAttr };
    }, { src: source });

    assert.equal(tierOffRes.duration, '0s', 'motionTier="off" must enforce 0s transition');
    assert.equal(tierOffRes.motionAttr, 'off');
  } finally {
    await browser.close();
  }
});

test('8. Real Chromium: 50x repeated mount + mid-debounce/async-battery destroy leaves 0 listeners, 0 observers, 0 DOM/dataset/CSS residue', async () => {
  const { pw, executablePath } = loadPlaywrightAndChrome();
  assert.ok(pw, 'Playwright required for 50x zero-leak stress test');
  const ch27Src = readFileSync(CH27_JS_PATH, 'utf8');
  const browser = await pw.chromium.launch({ executablePath });

  try {
    const page = await browser.newPage({ reducedMotion: 'no-preference', serviceWorkers: 'block' });
    await page.setContent(`<!doctype html>
<html>
<head></head>
<body>
  <svg width="0" height="0"><defs><filter id="prism-liquid-glass-filter"><feDisplacementMap id="prism-liquid-glass-filter-g" scale="14"></feDisplacementMap></filter></defs></svg>
  <main id="host"></main>
</body>
</html>`);

    const stress = await page.evaluate(async ({ scriptSrc }) => {
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const registry = new Map();
      const normCap = (opts) => (typeof opts === 'boolean' ? opts : Boolean(opts && opts.capture));
      const trackAdd = (scope, type, fn, opts) => {
        if (typeof fn !== 'function') return;
        const cap = normCap(opts);
        const key = `${scope}:${type}`;
        const list = registry.get(key) || [];
        if (!list.some((it) => it.fn === fn && it.cap === cap)) {
          list.push({ fn, cap });
          registry.set(key, list);
        }
      };
      const trackRem = (scope, type, fn, opts) => {
        if (typeof fn !== 'function') return;
        const cap = normCap(opts);
        const key = `${scope}:${type}`;
        const list = registry.get(key);
        if (!list) return;
        const next = list.filter((it) => !(it.fn === fn && it.cap === cap));
        if (next.length) registry.set(key, next);
        else registry.delete(key);
      };

      const origDocAdd = document.addEventListener.bind(document);
      const origDocRem = document.removeEventListener.bind(document);
      document.addEventListener = function (t, fn, o) { trackAdd('document', t, fn, o); return origDocAdd(t, fn, o); };
      document.removeEventListener = function (t, fn, o) { trackRem('document', t, fn, o); return origDocRem(t, fn, o); };

      const origWinAdd = window.addEventListener.bind(window);
      const origWinRem = window.removeEventListener.bind(window);
      window.addEventListener = function (t, fn, o) { trackAdd('window', t, fn, o); return origWinAdd(t, fn, o); };
      window.removeEventListener = function (t, fn, o) { trackRem('window', t, fn, o); return origWinRem(t, fn, o); };

      const mqlProto = window.MediaQueryList.prototype;
      const origMqlAdd = mqlProto.addEventListener;
      const origMqlRem = mqlProto.removeEventListener;
      mqlProto.addEventListener = function (t, fn, o) { trackAdd('mql', t, fn, o); return origMqlAdd.call(this, t, fn, o); };
      mqlProto.removeEventListener = function (t, fn, o) { trackRem('mql', t, fn, o); return origMqlRem.call(this, t, fn, o); };

      let activeObservers = 0;
      const OrigMO = window.MutationObserver;
      window.MutationObserver = class TrackedMO extends OrigMO {
        constructor(cb) {
          super(cb);
          this._active = false;
        }
        observe(target, opts) {
          if (!this._active) {
            this._active = true;
            activeObservers += 1;
          }
          return super.observe(target, opts);
        }
        disconnect() {
          if (this._active) {
            this._active = false;
            activeObservers -= 1;
          }
          return super.disconnect();
        }
      };

      const batTarget = new EventTarget();
      const mockBattery = {
        level: 0.9,
        charging: true,
        addEventListener(t, fn, o) { trackAdd('battery', t, fn, o); return batTarget.addEventListener(t, fn, o); },
        removeEventListener(t, fn, o) { trackRem('battery', t, fn, o); return batTarget.removeEventListener(t, fn, o); },
      };
      const pendingBatteryResolvers = [];
      Object.defineProperty(navigator, 'getBattery', {
        configurable: true,
        value: () => new Promise((resolve) => {
          // Even-numbered mounts resolve synchronously-microtask; odd mounts resolve late to test destroy race guard!
          if (pendingBatteryResolvers.length % 2 === 0) {
            resolve(mockBattery);
          } else {
            pendingBatteryResolvers.push(() => resolve(mockBattery));
          }
        }),
      });

      const host = document.getElementById('host');
      window.__PRISM_CONFIG__ = {
        autopilot: { enabled: true, focusOnDiff: true, focusOnTerminal: true, circadianShift: true, batterySaver: true, focusVeilBoost: 0.34 },
      };

      for (let i = 0; i < 50; i += 1) {
        new Function(scriptSrc)();
        // Trigger pending 180ms debounce timer mid-cycle
        const n = document.createElement('div');
        n.className = i % 2 === 0 ? 'monaco-diff-editor' : 'xterm';
        host.replaceChildren(n);
        if (i % 5 === 0) {
          await wait(5);
        }
      }

      const midVeilCount = document.querySelectorAll('#ds-autopilot-focus-veil').length;
      const midStyleCount = document.querySelectorAll('#ds-autopilot-focus-css').length;

      // Double-destroy idempotency
      window.__PRISM_CH27_CONTEXT_AUTOPILOT__.destroy();
      window.__PRISM_CH27_CONTEXT_AUTOPILOT__.destroy();

      // Resolve all delayed getBattery promises AFTER destroy -> must attach 0 listeners!
      while (pendingBatteryResolvers.length) {
        pendingBatteryResolvers.shift()();
      }
      await wait(240);

      const remainingListeners = {};
      for (const [k, list] of registry.entries()) {
        if (list.length > 0) remainingListeners[k] = list.length;
      }

      const afterDestroySnapshot = {
        remainingListeners,
        activeObservers,
        veilCount: document.querySelectorAll('#ds-autopilot-focus-veil').length,
        styleCount: document.querySelectorAll('#ds-autopilot-focus-css').length,
        hasAutopilotAttr: document.documentElement.hasAttribute('data-prism-autopilot'),
        hasMotionAttr: document.documentElement.hasAttribute('data-prism-autopilot-motion'),
        hasPauseAttr: document.documentElement.hasAttribute('data-prism-autopilot-pause-shaders'),
        varVeil: document.documentElement.style.getPropertyValue('--prism-autopilot-dynamic-veil'),
        varRefract: document.documentElement.style.getPropertyValue('--prism-autopilot-refraction-scale'),
        varWarm: document.documentElement.style.getPropertyValue('--prism-autopilot-warm-tint'),
        svgScale: document.getElementById('prism-liquid-glass-filter-g').getAttribute('scale'),
        svgOrigAttr: document.getElementById('prism-liquid-glass-filter-g').hasAttribute('data-prism-orig-scale'),
      };

      // 51st mount must still work cleanly
      const ctrl51 = window.__PRISM_CH27_CONTEXT_AUTOPILOT__.mountCh27ContextAutopilot(window, { enabled: true });
      const state51 = ctrl51.getState();
      ctrl51.destroy();

      return {
        midVeilCount,
        midStyleCount,
        afterDestroySnapshot,
        state51Mounted: state51.mounted,
        state51Active: state51.activeState,
        finalActiveObservers: activeObservers,
      };
    }, { scriptSrc: ch27Src });

    assert.equal(stress.midVeilCount, 1, '50 repeated mounts must keep exactly 1 #ds-autopilot-focus-veil');
    assert.equal(stress.midStyleCount, 1, '50 repeated mounts must keep exactly 1 #ds-autopilot-focus-css');
    assert.deepEqual(
      stress.afterDestroySnapshot.remainingListeners,
      {},
      `50x mount + destroy leaked listener(s): ${JSON.stringify(stress.afterDestroySnapshot.remainingListeners)}`,
    );
    assert.equal(stress.afterDestroySnapshot.activeObservers, 0, '50x mount + destroy must disconnect all MutationObservers');
    assert.equal(stress.afterDestroySnapshot.veilCount, 0);
    assert.equal(stress.afterDestroySnapshot.styleCount, 0);
    assert.equal(stress.afterDestroySnapshot.hasAutopilotAttr, false);
    assert.equal(stress.afterDestroySnapshot.hasMotionAttr, false);
    assert.equal(stress.afterDestroySnapshot.hasPauseAttr, false);
    assert.equal(stress.afterDestroySnapshot.varVeil, '');
    assert.equal(stress.afterDestroySnapshot.varRefract, '');
    assert.equal(stress.afterDestroySnapshot.varWarm, '');
    assert.equal(stress.afterDestroySnapshot.svgScale, '14');
    assert.equal(stress.afterDestroySnapshot.svgOrigAttr, false);
    assert.equal(stress.state51Mounted, true);
    assert.equal(stress.state51Active, 'focus-terminal');
    assert.equal(stress.finalActiveObservers, 0);
  } finally {
    await browser.close();
  }
});
