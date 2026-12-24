import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import {
  EASING_SCRIM_STOPS,
  buildMeltScrimGradient,
  getStaticBlueNoiseUri,
  computeApcaLc,
  solveApcaSafeReaderAlpha,
  computeCrossThemeProtection,
  createAdmireController,
  buildOpticsTokensCss,
} from '../src/theme/optics-tokens.mjs';

import {
  resolveLiquidGlassVars,
  buildLiquidGlassSvgFilter,
  buildLiquidGlassCss,
  buildAutoRefractionRuntimeScript,
  evaluateAutoRefractionState,
} from '../src/theme/liquid-glass.mjs';

import { buildFontRulesCss, resolveFontZones } from '../src/theme/font-rules.mjs';
import { listPalettes, resolvePalette } from '../src/theme/palettes.mjs';
import { compileAdapterPrismCss } from '../src/theme/prism-bridge.mjs';
import { HOST_CHANNEL_MANIFEST, selectActiveChannels, assembleHostChannelsScript } from '../src/prism/host/channels/index.mjs';
import { loadServiceRegistry } from '../src/core/service-registry.mjs';
import { createPromptSuggestService, killChildProcessTree, parseAgyModelsOutput } from '../src/core/services/prompt-suggest.mjs';
import { isBlockedUncPath, isSensitiveFilePath, createOmniServer } from '../src/core/services/omni-server.mjs';
import { scanSystemFonts } from '../src/core/services/font-scanner.mjs';
import { createGoMemLimitService } from '../src/core/services/gomemlimit-service.mjs';
import { parseLinuxProcMeminfo, parseDarwinVmStat, probeOsMemory } from '../src/core/services/os-memory-probe.mjs';
import { enhancePromptLocally, isBlockedSsrfHost } from '../src/core/services/enhancer-service.mjs';

function makeMockRes() {
  let status = 0;
  let body = null;
  const headers = {};
  return {
    writeHead(code, hdrs) {
      status = code;
      Object.assign(headers, hdrs || {});
    },
    end(raw) {
      body = raw ? String(raw) : '';
    },
    get status() {
      return status;
    },
    get body() {
      return body;
    },
    json() {
      return JSON.parse(body || '{}');
    },
  };
}

function makeFakeDomEnv() {
  const attrs = new Map();
  const styleProps = new Map();
  const listeners = new Map();
  const headChildren = [];
  const bodyChildren = [];

  function makeEl(tag) {
    const elAttrs = new Map();
    const el = {
      tagName: String(tag || 'div').toUpperCase(),
      id: '',
      className: '',
      textContent: '',
      value: '',
      style: {
        cssText: '',
        setProperty: (k, v) => styleProps.set(k, v),
        removeProperty: (k) => styleProps.delete(k),
      },
      children: [],
      parentNode: null,
      isConnected: true,
      setAttribute: (k, v) => elAttrs.set(k, String(v)),
      getAttribute: (k) => elAttrs.get(k) ?? null,
      hasAttribute: (k) => elAttrs.has(k),
      removeAttribute: (k) => elAttrs.delete(k),
      appendChild(c) {
        c.parentNode = el;
        el.children.push(c);
        return c;
      },
      removeChild(c) {
        const idx = el.children.indexOf(c);
        if (idx >= 0) el.children.splice(idx, 1);
        c.parentNode = null;
      },
      querySelector: () => null,
      querySelectorAll: () => [],
      addEventListener: () => {},
      matches: () => false,
      focus: () => {},
      getBoundingClientRect: () => ({ height: 29, width: 100, top: 40, right: 120 }),
    };
    return el;
  }

  const rootEl = {
    style: {
      setProperty: (k, v) => styleProps.set(k, v),
      removeProperty: (k) => styleProps.delete(k),
    },
    setAttribute: (k, v) => attrs.set(k, String(v)),
    getAttribute: (k) => attrs.get(k) ?? null,
    removeAttribute: (k) => attrs.delete(k),
    hasAttribute: (k) => attrs.has(k),
  };

  const doc = {
    documentElement: rootEl,
    visibilityState: 'visible',
    head: {
      appendChild(c) {
        c.parentNode = doc.head;
        headChildren.push(c);
        return c;
      },
      removeChild(c) {
        const i = headChildren.indexOf(c);
        if (i >= 0) headChildren.splice(i, 1);
      },
    },
    body: {
      appendChild(c) {
        c.parentNode = doc.body;
        bodyChildren.push(c);
        return c;
      },
      removeChild(c) {
        const i = bodyChildren.indexOf(c);
        if (i >= 0) bodyChildren.splice(i, 1);
      },
    },
    createElement: (tag) => makeEl(tag),
    getElementById: (id) => [...headChildren, ...bodyChildren].find((e) => e.id === id) || null,
    querySelector: (sel) =>
      String(sel || '').includes('forked-from-banner')
        ? { getBoundingClientRect: () => ({ height: 29, width: 320, top: 0, right: 320 }) }
        : null,
    querySelectorAll: () => [],
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      listeners.get(type)?.delete(fn);
    },
  };

  const win = {
    document: doc,
    innerWidth: 1280,
    location: { pathname: '/chat', hash: '#abc' },
    fetch: () => Promise.resolve({ ok: true, json: () => Promise.resolve({ ok: true }) }),
    addEventListener(type, fn) {
      if (!listeners.has('win:' + type)) listeners.set('win:' + type, new Set());
      listeners.get('win:' + type).add(fn);
    },
    removeEventListener(type, fn) {
      listeners.get('win:' + type)?.delete(fn);
    },
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    Promise,
    __PRISM_DAEMON_API__: { baseUrl: 'http://127.0.0.1:41234', token: 'test-token' },
  };
  win.window = win;
  win.globalThis = win;
  return { win, doc, attrs, styleProps, listeners };
}

test('optics-tokens.mjs implements 13-stop bezier Scrim, 128x128 Blue Noise PNG, APCA Lc>=85, and Admire controller', () => {
  assert.equal(EASING_SCRIM_STOPS.length, 13);
  const scrim = buildMeltScrimGradient({ color: '#07090d', baseAlpha: 0.9 });
  assert.match(scrim, /linear-gradient\(to right,/);
  assert.equal(scrim.split('rgba(').length - 1, 13);

  const blueUri = getStaticBlueNoiseUri();
  assert.match(blueUri, /^data:image\/png;base64,/);
  const pngBuf = Buffer.from(blueUri.split(',')[1], 'base64');
  assert.equal(pngBuf.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  // IHDR width=128, height=128
  assert.equal(pngBuf.readUInt32BE(16), 128);
  assert.equal(pngBuf.readUInt32BE(20), 128);
  assert.equal(getStaticBlueNoiseUri(), blueUri, 'Blue Noise must be deterministic and static 0fps');

  const lcBlackOnWhite = computeApcaLc('#111111', '#ffffff');
  assert.ok(lcBlackOnWhite > 95);
  const lcWhiteOnBlack = computeApcaLc('#ffffff', '#0b0f17');
  assert.ok(lcWhiteOnBlack < -95);

  const solved = solveApcaSafeReaderAlpha({
    wallpaperSampleRgb: [235, 240, 248],
    tintRgb: [10, 14, 20],
    textRgb: [242, 245, 250],
    targetApcaLc: 85,
  });
  assert.ok(solved.achievedLc >= 85);
  assert.ok(solved.alpha > 0.5 && solved.alpha <= 0.96);

  const cross = computeCrossThemeProtection({ wallpaperLuminance: 0.9, isDarkTheme: true });
  assert.equal(cross.crossThemeMismatch, true);
  assert.equal(cross.mode, 'bright-wall-dark-ui');

  const admireStates = [];
  const ctrl = createAdmireController({ idleTimeoutMs: 0, onStateChange: (s) => admireStates.push(s) });
  ctrl.setManual(true);
  assert.equal(ctrl.getState().active, true);
  ctrl.setManual(false);
  assert.equal(ctrl.getState().active, false);
  ctrl.destroy();

  const opticsCss = buildOpticsTokensCss({ isDark: true, blueNoiseGrain: true });
  assert.match(opticsCss, /--prism-apca-target-lc: 85/);
  assert.match(opticsCss, /data-prism-blue-noise="on"/);
  assert.match(opticsCss, /data-prism-admire="on"/);
});

test('liquid-glass.mjs honors Glisse zero-dep rules: 3 materials, regular/clear, no-nesting, squircle, refraction=off bypass & a11y', () => {
  const classic = resolveLiquidGlassVars({ glassMaterial: 'classic-frost', bend: 0.4, dispersion: 0.5 });
  assert.equal(classic.vars['--lg-glass-bend'], '0');
  assert.equal(classic.vars['--lg-glass-dispersion'], '0');

  const clearLens = resolveLiquidGlassVars({ glassMaterial: 'clear-lens', blur: 24, bend: 0.5 });
  assert.equal(clearLens.vars['--lg-blur'], '10px');
  assert.ok(Number(clearLens.vars['--lg-glass-bend']) > 0.5);

  const svg = buildLiquidGlassSvgFilter({ bend: 0.3, depth: 0.4, dispersion: 0.25 });
  assert.match(svg, /feDisplacementMap/);
  assert.match(svg, /feColorMatrix/);

  const css = buildLiquidGlassCss({
    appearance: { glassMaterial: 'liquid-glass', cornerShape: 'squircle', refraction: 'auto' },
    isDark: true,
  });
  assert.match(css, /lg-glass-regular/);
  assert.match(css, /lg-glass-clear/);
  // Single-layer non-nesting guardrail
  assert.match(css, /backdrop-filter:\s*none\s*!important/);
  // Progressive squircle without clip-path truncation
  assert.match(css, /@supports\s*\(corner-shape:\s*squircle\)/);
  assert.doesNotMatch(css, /clip-path\s*:/);
  // data-prism-refraction="off" completely strips SVG url(#filter)
  assert.match(css, /html\[data-prism-refraction="off"\][\s\S]*?backdrop-filter:\s*blur\(var\(--lg-blur\)\)\s*saturate\(1\.16\)\s*!important;/);
  assert.match(css, /prefers-reduced-transparency:\s*reduce/);
  assert.match(css, /prefers-contrast:\s*more/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);

  assert.equal(evaluateAutoRefractionState({ refraction: 'auto', streaming: false }), 'on');
  assert.equal(evaluateAutoRefractionState({ refraction: 'auto', streaming: true }), 'off');
  assert.equal(evaluateAutoRefractionState({ refraction: 'auto', scrolling: true }), 'off');
  assert.equal(evaluateAutoRefractionState({ refraction: 'auto', windowBlurred: true }), 'off');
  assert.equal(evaluateAutoRefractionState({ refraction: 'auto', cpuThrottled: true }), 'off');
  assert.equal(evaluateAutoRefractionState({ refraction: 'off' }), 'off');

  // 真实 4x CPU / 长帧自动折射降级与恢复 + hidden/空闲 0-rAF 状态机测试
  const { win, doc, attrs, listeners } = makeFakeDomEnv();
  const rafQueue = [];
  let nextRafId = 1;
  win.requestAnimationFrame = (cb) => {
    const id = nextRafId++;
    rafQueue.push({ id, cb });
    return id;
  };
  win.cancelAnimationFrame = (id) => {
    const idx = rafQueue.findIndex((r) => r.id === id);
    if (idx >= 0) rafQueue.splice(idx, 1);
  };

  const autoScript = buildAutoRefractionRuntimeScript();
  vm.runInContext(autoScript, vm.createContext(win));
  assert.equal(attrs.get('data-prism-refraction'), 'on');
  assert.equal(win.__PRISM_REFRACTION_CTRL__.isProbeRunning(), true);
  assert.equal(rafQueue.length, 1);

  // 切换 hidden 时停止调度下一帧 rAF，确保 0 空转
  doc.visibilityState = 'hidden';
  for (const fn of listeners.get('visibilitychange') || []) fn();
  assert.equal(win.__PRISM_REFRACTION_CTRL__.isProbeRunning(), false);
  assert.equal(rafQueue.length, 0);

  // 即使有旧帧回调残留触发，hidden 下也不应再入队 rAF
  doc.visibilityState = 'visible';
  for (const fn of listeners.get('visibilitychange') || []) fn();
  assert.equal(win.__PRISM_REFRACTION_CTRL__.isProbeRunning(), true);
  assert.equal(rafQueue.length, 1);

  // 连续执行 9 帧平稳帧（<32ms）后自动停表收敛为 0-rAF 空闲态
  let ts = 100;
  for (let i = 0; i < 10 && rafQueue.length > 0; i += 1) {
    ts += 16;
    const item = rafQueue.shift();
    item.cb(ts);
  }
  assert.equal(win.__PRISM_REFRACTION_CTRL__.isProbeRunning(), false);
  assert.equal(rafQueue.length, 0);

  // 连续 3 帧超过 55ms -> 自动置 off
  win.__PRISM_REFRACTION_CTRL__.recordFrameDelta(68);
  win.__PRISM_REFRACTION_CTRL__.recordFrameDelta(72);
  assert.equal(attrs.get('data-prism-refraction'), 'on');
  win.__PRISM_REFRACTION_CTRL__.recordFrameDelta(75);
  assert.equal(attrs.get('data-prism-refraction'), 'off');
  // 连续 8 帧平稳 < 32ms -> 自动恢复 on
  for (let i = 0; i < 8; i += 1) win.__PRISM_REFRACTION_CTRL__.recordFrameDelta(16);
  assert.equal(attrs.get('data-prism-refraction'), 'on');
  // longtask > 50ms -> 立即降级 off
  win.__PRISM_REFRACTION_CTRL__.recordLongTask(85);
  assert.equal(attrs.get('data-prism-refraction'), 'off');
  win.__PRISM_REFRACTION_CTRL__.destroy();
});

test('font-rules.mjs resolves 3-zone fonts, protects Codicon/Lucide/Material/Seti icons, and never emits .xterm CSS', () => {
  const zones = resolveFontZones({
    fontsMode: 'split',
    uiFont: 'Google Sans',
    chatFont: 'Source Han Sans SC',
    codeFont: 'JetBrains Mono',
    terminalFont: 'sarasaMono',
    uiFontSize: 13,
  });
  assert.match(zones.uiFontStack, /Google Sans/);
  assert.match(zones.chatFontStack, /Source Han Sans SC/);
  assert.match(zones.codeFontStack, /JetBrains Mono/);
  assert.match(zones.terminalFontStack, /Sarasa Mono SC/);

  const css = buildFontRulesCss({
    fontsMode: 'split',
    uiFont: 'Inter',
    chatFont: 'Noto Sans SC',
    codeFont: 'Fira Code',
  });
  assert.match(css, /:not\(\.codicon\)/);
  assert.match(css, /lucide/);
  assert.match(css, /material-icons/);
  assert.match(css, /seti/);
  assert.doesNotMatch(css, /\.xterm/, 'font-rules.mjs MUST NEVER emit .xterm font-family CSS');
});

test('palettes.mjs & prism-bridge.mjs expose Codex day/night, Pure White, Daylight Crystal, Warm Alabaster, and codexNativeGeometry', () => {
  const keys = listPalettes().map((p) => p.key);
  for (const required of ['codex', 'codex-pure-white', 'codex-light', 'codex-dark', 'daylight-crystal', 'warm-alabaster']) {
    assert.ok(keys.includes(required), `Missing palette ${required}`);
    assert.ok(resolvePalette(required).key === required);
  }

  const bridged = compileAdapterPrismCss({
    appId: 'codex',
    partsMap: {
      'app.root': { selector: 'body' },
      'chat.composer': { selector: '.composer' },
      'app.sidebar.item': { selector: '.sb-item' },
    },
    composition: {
      skinMode: 'codex-minimal',
      effectiveModules: { wallpaperLayer: false, glassLayer: false, opticalFacet: true, microMotion: true },
    },
    codexNativeGeometry: true,
    colorScheme: 'daylight-crystal',
  });
  assert.equal(bridged.codexNativeGeometry, true);
  assert.match(bridged.adapterCss, /--prism-r-card:\s*20px/);
  assert.match(bridged.adapterCss, /--prism-r-ctl:\s*10px/);
  assert.match(bridged.adapterCss, /#eef4fb/);
});

test('all 17 host channels parse, mount/destroy cleanly, obey zero-localStorage rule, and enforce PR #376 & DSH gates', () => {
  assert.equal(HOST_CHANNEL_MANIFEST.length, 17);

  // Zero-localStorage audit across host channels & wallpaper/panel scripts
  const channelDir = path.resolve('src/prism/host/channels');
  const jsFiles = fs
    .readdirSync(channelDir)
    .filter((f) => f.endsWith('.js'))
    .map((f) => path.join(channelDir, f));
  jsFiles.push(
    path.resolve('src/prism/host/wallpaper-inject.js'),
    path.resolve('src/prism/host/panel-inject.js'),
  );
  for (const file of jsFiles) {
    const src = fs.readFileSync(file, 'utf8');
    assert.doesNotThrow(() => new vm.Script(src, { filename: file }));
    assert.doesNotMatch(src, /\blocalStorage\b/, `Forbidden localStorage reference found in ${file}`);
  }

  // 默认 false 的频道未显式开启时必须处于关闭态；appId === 'dsh' 严格禁用 Ch2/Ch23
  const defaultActive = selectActiveChannels({
    appId: 'antigravity',
    global: {
      workbench: {
        promptSuggester: false,
        omniViewer: false,
        sidebarStudio: false,
        projectPartitions: false,
        sidePanelVerticalTabs: false,
        promptEnhancer: false,
      },
    },
  });
  for (const offId of [
    'ch2-omni',
    'ch3-sidebar-studio',
    'ch11-suggester',
    'ch17-project-partitions',
    'ch18-side-panel-vtabs',
    'ch23-prompt-enhancer',
    'conv-aura',
  ]) {
    assert.ok(!defaultActive.some((c) => c.id === offId), `${offId} must default to OFF unless explicitly true`);
  }

  const dshActive = selectActiveChannels({
    appId: 'dsh',
    global: { workbench: { promptSuggester: true, omniViewer: true, promptEnhancer: true } },
  });
  assert.ok(!dshActive.some((c) => c.id === 'ch2-omni'), 'DSH appId MUST disable Ch2 Omni Viewer');
  assert.ok(!dshActive.some((c) => c.id === 'ch23-prompt-enhancer'), 'DSH appId MUST disable Ch23 Prompt Enhancer');

  const assembled = assembleHostChannelsScript({
    appId: 'antigravity',
    convAura: true,
    global: {
      workbench: {
        promptSuggester: true,
        omniViewer: true,
        sidebarStudio: true,
        projectPartitions: true,
        sidePanelVerticalTabs: true,
        promptEnhancer: true,
        customCss: true,
        customCssText: '@import url("https://evil.test"); body{color:red}',
      },
    },
  });
  assert.doesNotThrow(() => new vm.Script(assembled.script, { filename: 'assembled-channels.js' }));

  // Execute all 17 channel scripts in simulated DOM environment + verify PR #376, TextNode DOM safety, React input event, customCssText & destroy
  const { win, doc, styleProps, attrs } = makeFakeDomEnv();
  const dispatchedEvents = [];
  const fakeTextarea = {
    tagName: 'TEXTAREA',
    value: 'orig',
    focus: () => {},
    dispatchEvent: (ev) => dispatchedEvents.push(ev.type),
  };
  const origQuerySel = doc.querySelector;
  doc.querySelector = (sel) => {
    if (String(sel).includes('textarea')) return fakeTextarea;
    return origQuerySel(sel);
  };
  win.Event = function MockEvent(type, opts) {
    this.type = type;
    this.bubbles = Boolean(opts && opts.bubbles);
  };

  const suggestRequests = [];
  win.fetch = (url, init) => {
    if (String(url).includes('/api/prompt-suggest')) {
      suggestRequests.push({ url: String(url), body: JSON.parse(String(init?.body || '{}')) });
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ ok: true, enabled: true, suggestion: 'Run tests next' }),
      });
    }
    return Promise.resolve({ ok: true, json: () => Promise.resolve({ ok: true }) });
  };

  win.__PRISM_CONFIG__ = {
    appId: 'antigravity',
    convAura: true,
    terminalFont: 'Sarasa Mono SC',
    global: {
      workbench: {
        promptSuggester: true,
        promptSuggestionModel: 'gemini-2.5-flash',
        omniViewer: true,
        sidebarStudio: true,
        projectPartitions: true,
        sidePanelVerticalTabs: true,
        promptEnhancer: true,
        scrollBottomMotion: 'smooth',
        customCss: true,
        customCssText: '@import url("https://evil.test"); body{color:red}',
      },
    },
  };
  const ctx = vm.createContext(win);
  vm.runInContext(assembled.script, ctx);

  // Ch11 requestSuggestion 传入标准 v5Store global.workbench 结构不得抛 TypeError 且透传 model
  assert.doesNotThrow(() => {
    win.__PRISM_CH11_SUGGESTER__.requestSuggestion(win.__PRISM_CONFIG__, 'check status');
  });
  assert.equal(suggestRequests.length, 1);
  assert.equal(suggestRequests[0].body.model, 'gemini-2.5-flash');
  assert.equal(suggestRequests[0].body.draft, 'check status');

  // PR #376 check: mocked banner rect height = 29px
  assert.equal(styleProps.get('--prism-fork-banner-offset'), '29px');
  assert.equal(attrs.get('data-prism-fork-banner'), 'on');

  // Ch4/5 DOM safety: 仅修改 TextNode nodeValue，绝不破坏子元素 icon 节点
  const iconChild = { nodeType: 1, tagName: 'SVG', childNodes: [] };
  const textChild = { nodeType: 3, nodeValue: '  Thinking  ' };
  const compositeThought = {
    nodeType: 1,
    childNodes: [iconChild, textChild],
    attributes: new Map(),
    setAttribute(k, v) { this.attributes.set(k, v); },
    getAttribute(k) { return this.attributes.get(k) || null; },
  };
  win.__PRISM_CH4_5_I18N__.translateTextNodesOnly(compositeThought, win.__PRISM_CH4_5_I18N__.VERB_DICT);
  assert.equal(textChild.nodeValue, '  思考中  ');
  assert.equal(compositeThought.childNodes.length, 2, 'Child icon node MUST NOT be wiped out');

  // Ch16 React controlled input event dispatch
  assert.equal(win.__PRISM_CH16_BTW__.injectBtwPrompt('hello world'), true);
  assert.match(fakeTextarea.value, /^\/btw 关于「hello world」：/);
  assert.ok(dispatchedEvents.includes('input'), 'Ch16 must dispatch bubbling input event for React');

  // Ch19 customCss === true reads customCssText and sanitizes @import
  const customStyleEl = doc.getElementById('prism-ch19-custom-css');
  assert.ok(customStyleEl);
  assert.equal(customStyleEl.textContent.trim(), 'body{color:red}');

  // Destroy all channels cleanly
  for (const k of Object.keys(win)) {
    if (k.startsWith('__PRISM_CH') || k === '__PRISM_CONV_AURA__' || k === '__PRISM_STREAM_CHOREOGRAPHY__') {
      assert.doesNotThrow(() => win[k].destroy());
    }
  }
});

test('service-registry wires all 8 M3 backend services without rootDir pollution and verifies Windows .cmd shim & global.workbench paths', async () => {
  const tmpDir = await fsp.mkdtemp(path.join(os.tmpdir(), 'prism-m3-services-'));
  try {
    let fakeStore = {
      activeAppId: 'antigravity',
      global: {
        workbench: { promptSuggester: false, omniViewer: true, promptEnhancer: true },
      },
    };

    const reg = await loadServiceRegistry({
      rootDir: process.cwd(),
      ctx: {
        dataDir: tmpDir,
        v5Dir: tmpDir,
        appId: 'antigravity',
        getV5Store: () => fakeStore,
        setV5Store: (next) => { fakeStore = next; },
        saveV5Store: async () => {},
      },
    });

    const m3ServiceIds = [
      'font-scanner',
      'prompt-suggest',
      'omni-server',
      'project-partitions-rpc',
      'enhancer-service',
      'composer-drafts-store',
      'gomemlimit-service',
      'os-memory-probe',
    ];
    for (const sid of m3ServiceIds) {
      assert.ok(reg.loaded.includes(sid), `Expected M3 service loaded: ${sid}`);
      assert.ok(!reg.missing.includes(sid), `Unexpected missing M3 service: ${sid}`);
    }
    assert.ok(reg.guardianHooks.some((h) => h.id === 'os-memory-probe'));

    const findRoute = (method, routePath) => reg.routes.find((r) => r.method === method && r.path === routePath);
    for (const [m, p] of [
      ['GET', '/api/fonts'],
      ['GET', '/api/agy/models'],
      ['POST', '/api/prompt-suggest'],
      ['GET', '/api/omni/status'],
      ['POST', '/api/omni/preview'],
      ['GET', '/api/partitions'],
      ['POST', '/api/partitions'],
      ['POST', '/api/prompt-enhance'],
      ['GET', '/api/drafts'],
      ['POST', '/api/drafts'],
      ['GET', '/api/perf/gomemlimit'],
      ['POST', '/api/perf/gomemlimit'],
      ['GET', '/api/perf/memory'],
    ]) {
      assert.ok(findRoute(m, p), `Expected route ${m} ${p}`);
    }

    // 1. prompt-suggest default-off gate via route
    {
      const r = makeMockRes();
      await findRoute('POST', '/api/prompt-suggest').handler({}, r, {
        url: new URL('http://127.0.0.1/api/prompt-suggest'),
        readJsonBody: async () => ({ draft: 'hello' }),
        sendJson: (s, d) => { r.writeHead(s); r.end(JSON.stringify(d)); },
      });
      assert.equal(r.json().enabled, false);
      assert.equal(r.json().suggestion, '');
    }

    // 2. prompt-suggest missing `agy` graceful fallback & Windows taskkill /T /F tree cleanup
    {
      assert.deepEqual(parseAgyModelsOutput('ID\n---\ngemini-2.5-flash\nclaude-sonnet-4\n'), ['gemini-2.5-flash', 'claude-sonnet-4']);
      const svcMissing = createPromptSuggestService({
        agyBin: '__definitely_missing_agy_bin__',
        spawnImpl: () => {
          const err = new Error('ENOENT');
          err.code = 'ENOENT';
          throw err;
        },
      });
      const modelsRes = await svcMissing.listModels();
      assert.equal(modelsRes.available, false);
      assert.equal(modelsRes.reason, 'agy-not-found');
      assert.ok(modelsRes.models.length >= 3);

      const spawnCalls = [];
      killChildProcessTree(
        { pid: 43210, kill: () => {} },
        {
          platform: 'win32',
          spawnFn: (cmd, args) => {
            spawnCalls.push({ cmd, args });
            return { unref() {} };
          },
        },
      );
      assert.equal(spawnCalls.length, 1);
      assert.equal(spawnCalls[0].cmd, 'taskkill');
      assert.deepEqual(spawnCalls[0].args, ['/PID', '43210', '/T', '/F']);

      // Windows .cmd shim 真实可执行测试（验证不报 EINVAL）
      if (process.platform === 'win32') {
        const fakeCmd = path.join(tmpDir, 'fake-agy.cmd');
        await fsp.writeFile(
          fakeCmd,
          '@echo off\r\nif "%1"=="models" (\r\n  echo gemini-2.5-flash\r\n  echo claude-sonnet-4\r\n) else (\r\n  echo Follow up next check\r\n)\r\n',
          'utf8',
        );
        const shimSvc = createPromptSuggestService({ agyBin: fakeCmd, timeoutMs: 8000 });
        const shimModels = await shimSvc.listModels();
        assert.equal(shimModels.ok, true);
        assert.deepEqual(shimModels.models, ['gemini-2.5-flash', 'claude-sonnet-4']);
        const shimSuggest = await shimSvc.suggest({ enabled: true, draft: 'hi' });
        assert.equal(shimSuggest.ok, true);
        assert.equal(shimSuggest.suggestion, 'Follow up next check');
      }
    }

    // 3. omni-server UNC/SMB + sensitive path blocking & real 127.0.0.1 + token server
    {
      assert.equal(isBlockedUncPath('\\\\192.168.1.10\\share\\secret.docx'), true);
      assert.equal(isSensitiveFilePath('/home/user/.env'), true);
      assert.equal(isSensitiveFilePath('C:\\Users\\a\\.ssh\\id_rsa'), true);

      const sampleMd = path.join(tmpDir, 'notes.md');
      await fsp.writeFile(sampleMd, '# Hello Omni', 'utf8');
      const omni = createOmniServer({ token: 'secret-omni-token' });
      const addr = await omni.start(0);
      try {
        const unauth = await fetch(`http://${addr.host}:${addr.port}/view?path=${encodeURIComponent(sampleMd)}`);
        assert.equal(unauth.status, 401);
        const blocked = await fetch(
          `http://${addr.host}:${addr.port}/view?token=${addr.token}&path=${encodeURIComponent('\\\\evil-host\\share\\a.md')}`,
        );
        assert.equal(blocked.status, 403);
        const okRes = await fetch(
          `http://${addr.host}:${addr.port}/view?token=${addr.token}&path=${encodeURIComponent(sampleMd)}`,
        );
        assert.equal(okRes.status, 200);
        const html = await okRes.text();
        assert.match(html, /Hello Omni/);
      } finally {
        await omni.stop();
      }
    }

    // 4. partitions & composer drafts & prompt-enhance HTTP routes
    {
      const callRoute = async (method, p, body = {}, qs = '') => {
        const r = makeMockRes();
        await findRoute(method, p).handler({}, r, {
          url: new URL(`http://127.0.0.1${p}${qs}`),
          readJsonBody: async () => body,
          sendJson: (s, d) => { r.writeHead(s); r.end(JSON.stringify(d)); },
        });
        return r;
      };

      const pCreate = await callRoute('POST', '/api/partitions', { action: 'create', id: 'p1', name: '核心工程' });
      assert.equal(pCreate.json().partitions.length, 1);
      await callRoute('POST', '/api/partitions', { action: 'assign', conversationId: 'conv-42', partitionId: 'p1' });
      const pGet = await callRoute('GET', '/api/partitions');
      assert.equal(pGet.json().assignments['conv-42'], 'p1');

      await callRoute('POST', '/api/drafts', { action: 'upsert', key: 'conv-42', text: '草稿内容不丢失' });
      const dGet = await callRoute('GET', '/api/drafts', {}, '?key=conv-42');
      assert.equal(dGet.json().draft.text, '草稿内容不丢失');

      // 验证测试隔离：绝不能向仓库根目录写入任何状态 json
      assert.equal(fs.existsSync(path.join(process.cwd(), 'composer-drafts.json')), false);
      assert.equal(fs.existsSync(path.join(process.cwd(), 'project-partitions.json')), false);
      assert.equal(fs.existsSync(path.join(tmpDir, 'composer-drafts.json')), true);
      assert.equal(fs.existsSync(path.join(tmpDir, 'project-partitions.json')), true);

      // 验证 omni-server 读取 global.workbench & DSH appId 拦截
      const omniStatusOk = await callRoute('GET', '/api/omni/status');
      assert.equal(omniStatusOk.json().enabled, true);
      const omniStatusDsh = await callRoute('GET', '/api/omni/status', {}, '?appId=dsh');
      assert.equal(omniStatusDsh.json().enabled, false);

      const enh = await callRoute('POST', '/api/prompt-enhance', { prompt: '修复登录接口偶发报错', appId: 'dsh' });
      assert.equal(enh.json().ok, true);
      assert.equal(enh.json().taskType, 'debug');
      assert.equal(enh.json().dshGuarded, true);
      assert.equal(enh.json().enabledByConfig, true);
      assert.equal(isBlockedSsrfHost('http://127.0.0.1:8080/v1'), true);
      assert.equal(enhancePromptLocally('hello').ok, true);
    }

    // 5. gomemlimit preset validation + mock exec + os-memory-probe parsers + font-scanner empty dir
    {
      const calls = [];
      const gml = createGoMemLimitService({
        platform: 'win32',
        execImpl: async (cmd, args) => {
          calls.push([cmd, args]);
          return { stdout: 'GOMEMLIMIT    REG_SZ    3GiB\r\n' };
        },
      });
      const bad = await gml.applyPreset('999GiB');
      assert.equal(bad.ok, false);
      const good = await gml.applyPreset('3GiB');
      assert.equal(good.ok, true);
      assert.equal(calls[0][0], 'reg');
      const status = await gml.readStatus();
      assert.equal(status.configured, '3GiB');

      const linuxMem = parseLinuxProcMeminfo('MemTotal:       16384000 kB\nMemAvailable:    4096000 kB\n');
      assert.equal(linuxMem.totalBytes, 16384000 * 1024);
      const macMem = parseDarwinVmStat('Mach Virtual Memory Statistics: (page size of 16384 bytes)\nPages free: 10000.\nPages inactive: 20000.\n');
      assert.equal(macMem.availableBytes, 30000 * 16384);
      const liveMem = await probeOsMemory();
      assert.equal(liveMem.ok, true);
      assert.ok(liveMem.totalMB > 0);

      const fontRes = await scanSystemFonts({ dirs: [tmpDir] });
      assert.equal(fontRes.total, 0);
    }
  } finally {
    await fsp.rm(tmpDir, { recursive: true, force: true });
  }
});
