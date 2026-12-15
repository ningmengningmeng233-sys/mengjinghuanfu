import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import {
  buildRhineBrowserRuntimeIife,
  buildRhineThemeCss,
} from '../src/prism/rhine/rhine-theme-engine.mjs';
import { resolveSkinComposition } from '../src/prism/shared/skin-modes.mjs';
import { buildPluginFiles, PLUGIN_FILES } from '../src/channels/dsh-plugin.mjs';

function createMiniDom({ prefersLight = false, prefersReducedMotion = false } = {}) {
  const docListeners = new Map();
  const winListeners = new Map();
  let audioCreated = 0;
  let rafScheduled = 0;
  let timersCreated = 0;
  const activeTimers = new Set();

  function makeStyle() {
    const props = new Map();
    return {
      setProperty(k, v) { props.set(k, String(v)); },
      getPropertyValue(k) { return props.get(k) || ''; },
      removeProperty(k) { props.delete(k); },
      _props: props,
    };
  }

  function makeEl(tag) {
    const attrs = new Map();
    const children = [];
    const el = {
      tagName: String(tag || 'DIV').toUpperCase(),
      id: '',
      className: '',
      textContent: '',
      _innerHTML: '',
      style: makeStyle(),
      parentNode: null,
      children,
      classList: {
        add(c) {
          const set = new Set(String(el.className || '').split(/\s+/).filter(Boolean));
          set.add(c);
          el.className = [...set].join(' ');
        },
        remove(c) {
          const set = new Set(String(el.className || '').split(/\s+/).filter(Boolean));
          set.delete(c);
          el.className = [...set].join(' ');
        },
        contains(c) {
          return String(el.className || '').split(/\s+/).includes(c);
        },
      },
      setAttribute(k, v) { attrs.set(k, String(v)); if (k === 'id') el.id = String(v); },
      getAttribute(k) { return attrs.has(k) ? attrs.get(k) : null; },
      removeAttribute(k) { attrs.delete(k); },
      appendChild(child) {
        if (child.parentNode) child.parentNode.removeChild(child);
        child.parentNode = el;
        children.push(child);
        return child;
      },
      removeChild(child) {
        const idx = children.indexOf(child);
        if (idx >= 0) children.splice(idx, 1);
        child.parentNode = null;
        return child;
      },
      remove() {
        if (el.parentNode) el.parentNode.removeChild(el);
      },
      addEventListener() {},
      removeEventListener() {},
      querySelector(sel) {
        if (sel.startsWith('#')) return findById(el, sel.slice(1));
        if (sel.startsWith('.')) return findByClass(el, sel.slice(1));
        return null;
      },
      querySelectorAll(sel) {
        if (sel.startsWith('.')) return findAllByClass(el, sel.slice(1));
        return [];
      },
    };
    Object.defineProperty(el, 'innerHTML', {
      get() { return el._innerHTML; },
      set(v) { el._innerHTML = String(v || ''); },
    });
    return el;
  }

  function findById(root, id) {
    if (root.id === id) return root;
    for (const c of root.children) {
      const f = findById(c, id);
      if (f) return f;
    }
    return null;
  }
  function findByClass(root, cls) {
    if (root.classList && root.classList.contains(cls)) return root;
    for (const c of root.children) {
      const f = findByClass(c, cls);
      if (f) return f;
    }
    return null;
  }
  function findAllByClass(root, cls, acc = []) {
    if (root.classList && root.classList.contains(cls)) acc.push(root);
    for (const c of root.children) findAllByClass(c, cls, acc);
    return acc;
  }

  const html = makeEl('html');
  const head = makeEl('head');
  const body = makeEl('body');
  html.appendChild(head);
  html.appendChild(body);

  const document = {
    documentElement: html,
    head,
    body,
    hidden: false,
    activeElement: body,
    createElement: makeEl,
    getElementById(id) { return findById(html, id); },
    querySelector(sel) {
      if (sel.startsWith('#')) return findById(html, sel.slice(1));
      if (sel.startsWith('.')) return findByClass(html, sel.slice(1));
      return null;
    },
    querySelectorAll(sel) {
      if (sel.startsWith('.')) return findAllByClass(html, sel.slice(1));
      return [];
    },
    addEventListener(type, fn) {
      if (!docListeners.has(type)) docListeners.set(type, new Set());
      docListeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      if (docListeners.has(type)) docListeners.get(type).delete(fn);
    },
  };

  const windowObj = {
    document,
    innerWidth: 1280,
    innerHeight: 800,
    devicePixelRatio: 1,
    AudioContext: function FakeAudioContext() {
      audioCreated += 1;
      return {
        currentTime: 0,
        destination: {},
        createOscillator() { return { type: 'sine', frequency: { value: 0 }, connect() {}, start() {}, stop() {} }; },
        createGain() { return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} }; },
        close() {},
      };
    },
    matchMedia(q) {
      if (String(q).includes('prefers-color-scheme: light')) return { matches: prefersLight };
      if (String(q).includes('prefers-reduced-motion: reduce')) return { matches: prefersReducedMotion };
      return { matches: false };
    },
    addEventListener(type, fn) {
      if (!winListeners.has(type)) winListeners.set(type, new Set());
      winListeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      if (winListeners.has(type)) winListeners.get(type).delete(fn);
    },
    requestAnimationFrame(cb) {
      rafScheduled += 1;
      const id = rafScheduled;
      return id;
    },
    cancelAnimationFrame() {},
    setTimeout(fn, ms) {
      timersCreated += 1;
      const id = setTimeout(() => { activeTimers.delete(id); try { fn(); } catch {} }, Math.min(ms || 0, 2000));
      activeTimers.add(id);
      return id;
    },
    clearTimeout(id) {
      activeTimers.delete(id);
      clearTimeout(id);
    },
    performance: { now: () => Date.now() },
  };
  windowObj.window = windowObj;

  return {
    window: windowObj,
    document,
    getVisibilityListenerCount: () => (docListeners.get('visibilitychange') ? docListeners.get('visibilitychange').size : 0),
    getAudioCreated: () => audioCreated,
    getRafScheduled: () => rafScheduled,
    getTimersCreated: () => timersCreated,
    clearAllTimers: () => { for (const id of activeTimers) clearTimeout(id); activeTimers.clear(); },
  };
}

test('Batch 3 (P0-2 + P2 volume=0): 50 repeated mounts keep <=1 visibility listener, destroy cleans splash/resume/custom-var, reduced-motion skips decorative rAF, volume=0 creates 0 AudioContexts', () => {
  const env = createMiniDom({ prefersReducedMotion: false });
  const ctx = vm.createContext({
    window: env.window,
    document: env.document,
    performance: env.window.performance,
    requestAnimationFrame: env.window.requestAnimationFrame,
    cancelAnimationFrame: env.window.cancelAnimationFrame,
    setTimeout: env.window.setTimeout,
    clearTimeout: env.window.clearTimeout,
    Math,
    Date,
    Object,
    Array,
    String,
    Number,
    Boolean,
    RegExp,
    JSON,
  });

  try {
    const runtimeSrc = buildRhineBrowserRuntimeIife({ embedCss: true });
    for (let i = 0; i < 50; i++) {
      vm.runInContext(runtimeSrc, ctx);
      env.window.__PRISM_RHINE_RUNTIME__.applyHostTheme({
        enabled: true,
        accent: 'custom',
        accentColor: '#2596a8',
        base: 'warm',
        chatBackground: 'grid',
        uiDetails: true,
        splashEnabled: true,
        splashStyle: 'rhine',
        resumeEffect: 'scan',
        sound: true,
        soundVolume: 0,
      }, { isDark: false, appName: 'ANTIGRAVITY' });
    }

    assert.ok(env.getVisibilityListenerCount() <= 1, `expected <=1 visibilitychange listener after 50 mounts, got ${env.getVisibilityListenerCount()}`);
    assert.equal(env.getAudioCreated(), 0, 'soundVolume=0 must never instantiate AudioContext');

    // Trigger resume overlay, then disable Rhine -> must clear splash, resume, canvas, watermark, style & custom accent
    env.window.__PRISM_RHINE_RUNTIME__.playResume('scan', { enabled: true, sound: true, soundVolume: 0 });
    assert.ok(env.document.querySelector('.ds-rl-resume'));

    env.window.__PRISM_RHINE_RUNTIME__.applyHostTheme({ enabled: false });
    assert.equal(env.getVisibilityListenerCount(), 0, 'disabling Rhine must leave 0 visibilitychange listeners');
    assert.equal(env.document.getElementById('ds-rhine-splash'), null, 'disabling Rhine must remove active splash');
    assert.equal(env.document.querySelector('.ds-rl-resume'), null, 'disabling Rhine must remove active resume overlay');
    assert.equal(env.document.getElementById('ds-rhine-canvas'), null);
    assert.equal(env.document.getElementById('ds-rhine-watermark'), null);
    assert.equal(env.document.getElementById('ds-rhine-theme-css'), null);
    assert.equal(env.document.documentElement.style.getPropertyValue('--ds-rl-custom-accent'), '');

    // Reduced motion / motionTier=off must NOT schedule decorative rAF loop for splash/resume
    const envRed = createMiniDom({ prefersReducedMotion: true });
    const ctxRed = vm.createContext({
      window: envRed.window,
      document: envRed.document,
      performance: envRed.window.performance,
      requestAnimationFrame: envRed.window.requestAnimationFrame,
      cancelAnimationFrame: envRed.window.cancelAnimationFrame,
      setTimeout: envRed.window.setTimeout,
      clearTimeout: envRed.window.clearTimeout,
      Math,
      Date,
      Object,
      Array,
      String,
      Number,
      Boolean,
      RegExp,
      JSON,
    });
    vm.runInContext(runtimeSrc, ctxRed);
    envRed.window.__PRISM_RHINE_RUNTIME__.playSplash('rhine', { enabled: true, motionTier: 'off' }, { instantMotionEndpoint: true });
    envRed.window.__PRISM_RHINE_RUNTIME__.playResume('scan', { enabled: true, motionTier: 'off' }, { instantMotionEndpoint: true });
    assert.equal(envRed.getRafScheduled(), 0, 'reduced-motion / instantMotionEndpoint must schedule 0 decorative rAF frames');
    assert.equal(envRed.document.getElementById('ds-rhine-splash'), null);
    assert.equal(envRed.document.querySelector('.ds-rl-resume'), null);
    envRed.clearAllTimers();
  } finally {
    env.clearAllTimers();
  }
});

test('Batch 3 (P1-1 + P2 glass): DSH plugin ships local rhine-runtime.js, resolves auto light mode & rhine-lab label, and glass yields when hasWallpaper=false', () => {
  // 1. DSH plugin package includes lib/rhine-runtime.js with zero external URLs / storage
  assert.ok(PLUGIN_FILES.includes('lib/rhine-runtime.js'), 'DSH PLUGIN_FILES must include lib/rhine-runtime.js');
  const files = buildPluginFiles('5.0.0');
  assert.ok(files['lib/rhine-runtime.js'] && files['lib/rhine-runtime.js'].includes('__PRISM_RHINE_RUNTIME__'));
  assert.doesNotMatch(files['lib/rhine-runtime.js'], /localStorage|sessionStorage|document\.cookie|https?:\/\//i);
  assert.match(files['lib/main.js'], /\/dsh-plugin-dreamskin\/rhine\.js/);
  assert.match(files['lib/client.js'], /\/dsh-plugin-dreamskin\/rhine\.js/);
  assert.match(files['lib/client.js'], /莱茵生命终端/);

  // 2. Rhine theme CSS includes VS Code / Codex semantic variable mapping
  const rhineCss = buildRhineThemeCss();
  assert.match(rhineCss, /--vscode-editor-background/);
  assert.match(rhineCss, /--vscode-sideBar-background/);

  // 3. P2 glass rule: explicit hasWallpaper=false pauses glassLayer while preserving user preference in requestedModules
  const compNoBg = resolveSkinComposition(
    { skinMode: 'wallpaper', modules: { wallpaperLayer: true, glassLayer: true } },
    { appId: 'cherry', hasWallpaper: false },
  );
  assert.equal(compNoBg.requestedModules.glassLayer, true, 'user glassLayer preference must be preserved');
  assert.equal(compNoBg.effectiveModules.glassLayer, false, 'glassLayer must pause when no valid wallpaper backdrop is available');
  assert.ok(compNoBg.disabledModules.some((d) => d.module === 'glassLayer' && d.code === 'no-active-wallpaper'));
});

test('Batch 3 (P1-1 live DSH client behavior): real client.js + rhine-runtime.js resolves auto light mode, mounts Rhine canvas without micro/optical, switches blueprint, and cleans up on disable', async () => {
  const files = buildPluginFiles('5.0.0');
  const env = createMiniDom({ prefersLight: true, prefersReducedMotion: false });
  let loadedMod = null;
  let currentState = {
    ok: true,
    active: true,
    mtimeMs: 101,
    payloadMtimeMs: 101,
    microAvailable: false,
    layers: { parts: '', vars: ':root{}', extra: '' },
    payload: {
      composition: { skinMode: 'rhine-lab', effectiveModules: { wallpaperLayer: false, glassLayer: false, opticalPalette: true, microMotion: false } },
      config: { skinMode: 'rhine-lab', themeMode: 'auto', colorScheme: 'rhine-warm', rhine: { enabled: true, accent: 'ocean', chatBackground: 'grid', uiDetails: true } },
      v5: { rhine: { enabled: true, accent: 'ocean', chatBackground: 'grid', uiDetails: true, splashEnabled: false, resumeEffect: 'scan' } },
    },
  };

  let slotRenderer = null;
  const ctx = vm.createContext({
    window: env.window,
    document: env.document,
    fetch: async () => ({ ok: true, json: async () => currentState }),
    setInterval: () => 1,
    clearInterval: () => {},
    setTimeout: env.window.setTimeout,
    clearTimeout: env.window.clearTimeout,
    requestAnimationFrame: env.window.requestAnimationFrame,
    cancelAnimationFrame: env.window.cancelAnimationFrame,
    performance: env.window.performance,
    Math,
    Date,
    Object,
    Array,
    String,
    Number,
    Boolean,
    RegExp,
    JSON,
    encodeURIComponent,
  });

  // Intercept <script src="/dsh-plugin-dreamskin/rhine.js"> and evaluate real local rhine-runtime.js
  const origHeadAppend = env.document.head.appendChild.bind(env.document.head);
  env.document.head.appendChild = function (el) {
    origHeadAppend(el);
    if (el.tagName === 'SCRIPT' && el.src === '/dsh-plugin-dreamskin/rhine.js') {
      vm.runInContext(files['lib/rhine-runtime.js'], ctx);
      if (typeof el.onload === 'function') el.onload();
    }
    return el;
  };
  env.window.__ModuleLoader__ = {
    load(def) {
      loadedMod = def.factory((mod) => (mod === 'react' ? { createElement: (t, p, ...ch) => ({ t, p, ch }) } : null));
    },
  };

  try {
    vm.runInContext(files['lib/client.js'], ctx);
    const dispose = loadedMod.apply({
      slots: {
        register(_meta, comp) { slotRenderer = comp; return () => {}; },
      },
    });
    await new Promise((r) => setTimeout(r, 30));

    // Light system + themeMode=auto must resolve to light!
    assert.equal(env.document.documentElement.getAttribute('data-prism-theme'), 'light');
    assert.equal(env.document.documentElement.getAttribute('data-ds-rhine'), '1');
    assert.equal(env.document.documentElement.getAttribute('data-ds-rhine-mode'), 'light');
    assert.equal(env.document.documentElement.getAttribute('data-ds-rhine-accent'), 'ocean');
    assert.ok(env.document.getElementById('ds-rhine-canvas'), 'DSH native client must mount #ds-rhine-canvas independently of micro/optical');
    assert.match(env.document.getElementById('ds-rhine-canvas').innerHTML, /rc-b02/);

    // Verify settings section displays Rhine Lab name (not 未启用)
    const rendered = slotRenderer();
    assert.match(JSON.stringify(rendered), /莱茵生命终端/);

    // Disable plugin via dispose -> must teardown Rhine cleanly
    dispose();
    assert.equal(env.document.getElementById('ds-rhine-canvas'), null);
    assert.equal(env.document.documentElement.getAttribute('data-ds-rhine'), null);
    assert.equal(env.getVisibilityListenerCount(), 0);
  } finally {
    env.clearAllTimers();
  }
});
