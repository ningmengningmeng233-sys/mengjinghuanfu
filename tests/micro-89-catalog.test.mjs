import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import '../src/prism/host/prism-dock.js';

import {
  CATALOG_SUMMARY,
  LIQUID_GLASS_CONTROL_SKINS,
  MICRO_CATALOG_89,
  MICRO_CATEGORIES,
  MICRO_SLOT_NAMES,
  NATIVE_SPRING_35,
  UI_MOMENTS_CONTROLS_36,
  UI_MOMENTS_LOADERS_18,
  getMicroById,
  isMicroItemEnabled,
  listMicroCatalog,
  resolveActiveWidgets,
  resolveSlotAssignments,
} from '../src/prism/micro/catalog.mjs';
import {
  buildAllMicroCss,
  createMicroEngine,
  createMicroInstance,
} from '../src/prism/micro/engine.mjs';
import { createHostMicroOverlay } from '../src/prism/micro/host-overlay.mjs';
import { compileDshMicroFragment, registerRoutes } from '../src/prism/micro/dsh-micro-compiler.mjs';

const prismDock = globalThis.__agPrismDock;

function createMockDocument() {
  const listeners = new Map();
  const bodyChildren = [];
  const headChildren = [];
  const anchors = [];

  function makeEl(tag) {
    const attrs = new Map();
    const classes = new Set();
    const styleProps = new Map();
    const children = [];
    const el = {
      tagName: String(tag || 'DIV').toUpperCase(),
      ownerDocument: null,
      parentNode: null,
      children,
      childNodes: children,
      textContent: '',
      className: '',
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
      setAttribute(k, v) { attrs.set(k, String(v)); },
      getAttribute(k) { return attrs.has(k) ? attrs.get(k) : null; },
      hasAttribute(k) { return attrs.has(k); },
      removeAttribute(k) { attrs.delete(k); },
      appendChild(ch) { ch.parentNode = el; children.push(ch); return ch; },
      removeChild(ch) {
        const idx = children.indexOf(ch);
        if (idx >= 0) children.splice(idx, 1);
        ch.parentNode = null;
        return ch;
      },
      addEventListener() {},
      removeEventListener() {},
      getBoundingClientRect() { return { left: 10, top: 20, width: 120, height: 32 }; },
      attachShadow() {
        const shadowRoot = makeEl('SHADOW-ROOT');
        shadowRoot.mode = 'open';
        el.shadowRoot = shadowRoot;
        return shadowRoot;
      },
    };
    el.ownerDocument = doc;
    return el;
  }

  const doc = {
    hidden: false,
    documentElement: null,
    head: null,
    body: null,
    createElement(tag) { return makeEl(tag); },
    getElementById(id) {
      const search = (list) => {
        for (const n of list) {
          if (n.getAttribute('id') === id || n.id === id) return n;
          if (n.children) {
            const hit = search(n.children);
            if (hit) return hit;
          }
        }
        return null;
      };
      return search(headChildren) || search(bodyChildren);
    },
    querySelectorAll(sel) {
      if (sel.includes('data-composer-card')) return [anchors[0]];
      if (sel.includes('Copy')) return [anchors[1]];
      return [];
    },
    querySelector() { return null; },
    addEventListener(type, fn, opts) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push({ fn, opts });
    },
    removeEventListener(type, fn) {
      const arr = listeners.get(type) || [];
      listeners.set(type, arr.filter((x) => x.fn !== fn));
    },
    _listeners: listeners,
    _anchors: anchors,
  };

  doc.documentElement = makeEl('html');
  doc.head = makeEl('head');
  doc.body = makeEl('body');
  doc.head.appendChild = (ch) => { ch.parentNode = doc.head; headChildren.push(ch); return ch; };
  doc.head.removeChild = (ch) => { const i = headChildren.indexOf(ch); if (i >= 0) headChildren.splice(i, 1); return ch; };
  doc.body.appendChild = (ch) => { ch.parentNode = doc.body; bodyChildren.push(ch); return ch; };
  doc.body.removeChild = (ch) => { const i = bodyChildren.indexOf(ch); if (i >= 0) bodyChildren.splice(i, 1); return ch; };
  doc._headChildren = headChildren;
  doc._bodyChildren = bodyChildren;

  const composer = makeEl('div');
  composer.setAttribute('data-composer-card', '1');
  const copyBtn = makeEl('button');
  copyBtn.setAttribute('aria-label', 'Copy code');
  anchors.push(composer, copyBtn);

  return doc;
}

test('89-item micro catalog contains exact 36 ui-moments controls + 18 loaders + 35 rb-* native springs', () => {
  assert.equal(UI_MOMENTS_CONTROLS_36.length, 36);
  assert.equal(UI_MOMENTS_LOADERS_18.length, 18);
  assert.equal(NATIVE_SPRING_35.length, 35);
  assert.equal(MICRO_CATALOG_89.length, 89);
  assert.equal(CATALOG_SUMMARY.total, 89);
  assert.equal(CATALOG_SUMMARY.sourceExportSupported, false);

  const uniqueIds = new Set(MICRO_CATALOG_89.map((x) => x.id));
  assert.equal(uniqueIds.size, 89, 'all 89 micro-interaction IDs must be unique');
  assert.ok(NATIVE_SPRING_35.every((x) => x.id.startsWith('rb-') && x.source === 'native-spring'));
  assert.equal(listMicroCatalog({ source: 'ui-moments' }).length, 54);
  assert.equal(listMicroCatalog({ source: 'native-spring' }).length, 35);
  assert.ok(MICRO_CATEGORIES.includes('controls') && MICRO_CATEGORIES.includes('loaders'));
});

test('10 microSlots, activeWidgets, widgetPrefs, category toggles, and disabledIds resolve deterministically', () => {
  assert.equal(MICRO_SLOT_NAMES.length, 10);
  const cfg = {
    enabled: true,
    microSlots: {
      switch: 'rb-squish-switch',
      tabs: 'rb-rubber-segment',
      slider: 'detent-dial',
      loader: 'paper-fold',
      thoughtBar: 'rb-thought-line',
      gauge: 'rb-slosh-gauge',
      actionFx: 'paper-plane',
      statusMark: 'breath-orb',
      overlayFx: 'rb-warm-tooltip',
      inputFx: 'rb-prompt-bar',
    },
    activeWidgets: ['breath-orb', 'tide-ring', 'rb-voice-pill'],
    widgetPrefs: { size: 'lg', color: '#60a5fa', speed: 1.5 },
    categories: { ambient: false },
    disabledIds: ['paper-fold'],
  };

  const slots = resolveSlotAssignments(cfg);
  assert.equal(Object.keys(slots).length, 10);
  assert.equal(slots.switch.id, 'rb-squish-switch');
  assert.equal(slots.switch.enabled, true);
  assert.equal(slots.loader.id, 'paper-fold');
  assert.equal(slots.loader.enabled, false, 'disabledIds must disable paper-fold');
  assert.equal(slots.statusMark.enabled, false, 'categories.ambient=false must disable breath-orb');

  const widgets = resolveActiveWidgets(cfg);
  assert.deepEqual(widgets.map((w) => w.id), ['tide-ring']);
  assert.equal(widgets[0].size, 'lg');
  assert.equal(widgets[0].speed, 1.5);
  assert.equal(isMicroItemEnabled('rb-squish-switch', cfg), true);
  assert.ok(getMicroById('rb-wake-slider'));
});

test('glisse Liquid Glass control skins support Switch, SegmentedControl, Slider, Button states, Navigation & --lg-* CSS rules', () => {
  assert.ok(LIQUID_GLASS_CONTROL_SKINS.switch.variants.includes('liquid-glass'));
  assert.ok(LIQUID_GLASS_CONTROL_SKINS.segmentedControl.variants.includes('liquid-glass'));
  assert.ok(LIQUID_GLASS_CONTROL_SKINS.slider.variants.includes('liquid-glass'));
  assert.deepEqual(LIQUID_GLASS_CONTROL_SKINS.button.states, ['glass', 'filled', 'destructive', 'loading']);
  assert.deepEqual(LIQUID_GLASS_CONTROL_SKINS.navigation.surfaces, ['bottom-bar', 'sidebar-rail']);

  const doc = createMockDocument();
  const host = doc.createElement('div');
  const sw = createMicroInstance('ink-switch', host, { skin: 'liquid-glass', pressStretch: 'normal' });
  const btn = createMicroInstance('rb-hold-button', host, { skin: 'liquid-glass', buttonState: 'destructive', pressStretch: 'normal' });
  const loader = createMicroInstance('tide-ring', host, { size: 48, speed: 1.5 });

  assert.equal(sw.element.getAttribute('data-skin'), 'liquid-glass');
  assert.equal(btn.element.getAttribute('data-destructive'), 'true');
  assert.equal(loader.element.style.getPropertyValue('--size'), '48px');

  sw.trigger(true);
  sw.setPointerStretch(8, 4);
  const sSnap = sw.snapshot();
  assert.equal(sSnap.active, true);
  assert.ok(sSnap.stretchX > 1);

  const css = buildAllMicroCss();
  assert.match(css, /\.ds-lg-switch\[data-skin="liquid-glass"\]/);
  assert.match(css, /\.ds-lg-segment\[data-skin="liquid-glass"\]/);
  assert.match(css, /\.ds-lg-slider\[data-skin="liquid-glass"\]/);
  assert.match(css, /\.ds-lg-btn\[data-skin="liquid-glass"\]\[data-variant="filled"\]/);
  assert.match(css, /\.ds-lg-btn\[data-skin="liquid-glass"\]\[data-loading="true"\]/);
  assert.match(css, /corner-shape:\s*var\(--lg-corner-shape/);
  assert.match(css, /\[data-prism-refraction="off"\]/);
  assert.match(css, /@media\s*\(prefers-reduced-transparency:\s*reduce\)/);
  assert.match(css, /@media\s*\(prefers-contrast:\s*more\)/);
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);

  sw.dispose();
  btn.dispose();
  loader.dispose();
});

test('all 89 micro-interactions instantiate cleanly, obey 4x CPU dt, streaming freeze, and reduced-motion single-step settle', () => {
  for (const entry of MICRO_CATALOG_89) {
    const inst = createMicroInstance(entry.id, null, { skin: 'liquid-glass' });
    inst.trigger(true);
    const step4x = inst.step(66.7);
    assert.ok(Number.isFinite(step4x.value), `${entry.id} must step cleanly under 4x dt`);
    inst.dispose();
  }

  const reduced = createMicroInstance('rb-squish-switch', null, { reducedMotion: true });
  reduced.trigger(true);
  const doneSnap = reduced.step(16.667);
  assert.equal(doneSnap.done, true);
  assert.equal(doneSnap.value, 1);

  const doc = createMockDocument();
  let rafCount = 0;
  const engine = createMicroEngine({
    document: doc,
    requestFrame: () => { rafCount += 1; return rafCount; },
    cancelFrame: () => {},
  });
  const inst = engine.spawn('rb-spring-check');
  inst.trigger(true);
  const beforeStream = engine.getStats().scheduler.rafRequests;
  engine.setStreaming(true);
  assert.equal(engine.getStats().scheduler.gated, true);
  doc.hidden = true;
  assert.equal(engine.getStats().scheduler.gated, true);
  assert.equal(engine.getStats().scheduler.rafRequests, beforeStream);
  engine.dispose();
});

test('host-overlay.mjs is strictly non-invasive (pointer-events: none, zero DOM node wrapping/replacement)', () => {
  const doc = createMockDocument();
  const composerBefore = doc._anchors[0];
  const overlay = createHostMicroOverlay({ document: doc });
  const st = overlay.mount({
    global: {
      motionTier: 'ultra',
      modules: { microMotion: true },
      microInteractions: { enabled: true },
    },
  });
  assert.equal(st.domNodesReplaced, 0);
  assert.equal(st.domNodesWrapped, 0);
  assert.equal(st.overlayActive, true);
  assert.ok(st.anchorsTagged >= 2);
  assert.equal(doc._anchors[0], composerBefore, 'original host node identity must remain untouched');
  assert.equal(doc.getElementById('ds-micro-overlay-layer').style.pointerEvents, 'none');
  const listenerOpts = doc._listeners.get('pointerdown')[0].opts;
  assert.equal(listenerOpts.passive, true);
  overlay.dispose();
  assert.equal(doc.getElementById('ds-micro-overlay-layer'), null);
});

test('dsh-micro-compiler.mjs emits valid zero-network/zero-storage JS and mounts /api/micro/* routes', async () => {
  const js = compileDshMicroFragment({
    motionTier: 'ultra',
    modules: { microMotion: true },
    appearance: { liquidGlass: { glassMaterial: 'liquid-glass', pressStretch: 'normal' } },
    microInteractions: {
      enabled: true,
      microSlots: { switch: 'rb-squish-switch', loader: 'paper-fold' },
      activeWidgets: ['breath-orb'],
    },
  });
  assert.doesNotThrow(() => new vm.Script(js, { filename: 'active-micro.js' }));
  assert.doesNotMatch(js, /https?:\/\//i, 'compiled DSH micro script must contain zero URLs');
  assert.doesNotMatch(js, /\bfetch\s*\(|XMLHttpRequest|WebSocket/i, 'must contain zero network APIs');
  assert.doesNotMatch(js, /localStorage|sessionStorage|document\.cookie/i, 'must contain zero browser storage/cookie access');

  const routes = [];
  const reg = registerRoutes({
    addRoute(method, path, handler) { routes.push({ method, path, handler }); },
    getV5Store: () => ({ global: {} }),
  });
  assert.equal(reg.available, true);
  assert.ok(routes.some((r) => r.method === 'GET' && r.path === '/api/micro/catalog'));
  assert.ok(routes.some((r) => r.method === 'POST' && r.path === '/api/micro/compile-preview'));
});

test('prism-dock.js builds Shadow DOM dock with 3 core + 3 hideable tabs, dual languages/fonts, --lg-* & zero localStorage', () => {
  const dockSrc = readFileSync(new URL('../src/prism/host/prism-dock.js', import.meta.url), 'utf8');
  assert.doesNotMatch(dockSrc, /localStorage|sessionStorage|document\.cookie/i);
  assert.doesNotMatch(dockSrc, /from\s+['"]react['"]|framer-motion|from\s+['"]glisse['"]/i);

  const doc = createMockDocument();
  const patches = [];
  const dock = prismDock.createDockShell({
    document: doc,
    onPatch: (p) => patches.push(p),
    config: {
      language: 'en',
      settingsLanguage: 'zh-CN',
      panelLayout: 'matched',
      density: 'spacious',
      panelShadow: 'rich',
      panelAnimation: 'fast',
      workbench: { prismDockPinned: true, hiddenDockTabs: ['mascot'] },
    },
  });
  assert.equal(dock.open(), true);
  const host = doc.getElementById('agy-prism-dock-host');
  assert.ok(host && host.shadowRoot, 'dock must isolate inside open Shadow DOM');
  assert.equal(host.getAttribute('data-settings-lang'), 'zh-CN');
  assert.equal(host.getAttribute('data-display-lang'), 'en');
  assert.equal(host.getAttribute('data-panel-layout'), 'matched');
  assert.equal(host.getAttribute('data-density'), 'spacious');
  assert.equal(dock.switchTab('mascot'), false, 'hidden optional tab must not activate');
  assert.equal(dock.switchTab('workspace'), true);
  assert.equal(dock.switchTab('wallpaper'), true);
  assert.equal(dock.switchTab('ai'), true);
  dock.patchConfig({ workbench: { hiddenDockTabs: [] } });
  const serializeTree = (n) => {
    if (!n) return '';
    const attrs = ['data-dock-field', 'data-tab', 'role'].map((k) => n.getAttribute?.(k) || '').filter(Boolean).join('|');
    return `${n.tagName || ''}:${attrs}:${n.textContent || ''}[${(n.children || []).map(serializeTree).join(',')}]`;
  };
  dock.switchTab('workspace');
  const wsTree = serializeTree(host.shadowRoot);
  for (const field of ['customLatinFont', 'customCjkFont', 'uiFont', 'chatFont', 'codeFont', 'terminalFont']) {
    assert.ok(wsTree.includes(field), `workspace tab must render ${field}`);
  }
  dock.switchTab('wallpaper');
  const wpTree = serializeTree(host.shadowRoot);
  assert.ok(wpTree.includes('panelTransparency'));
  assert.ok(wpTree.includes('BlueNoise') || wpTree.includes('蓝噪'));
  dock.switchTab('mascot');
  const mcTree = serializeTree(host.shadowRoot);
  assert.ok(mcTree.includes('companions.mascotSize'));
  dock.switchTab('ai');
  const aiTree = serializeTree(host.shadowRoot);
  assert.ok(aiTree.includes('ai.thoughtBarTheme'));

  dock.patchConfig({ settingsLanguage: 'en', language: 'zh-CN' });
  assert.equal(dock.getState().settingsLanguage, 'en');
  assert.equal(dock.getState().language, 'zh-CN');
  assert.ok(patches.length >= 1);
  dock.destroy();
});

test('all 89 micro-interactions have dedicated per-ID CSS rules and sliders update DOM fill/thumb styles on setValue()+step()', () => {
  const css = buildAllMicroCss();
  for (const entry of MICRO_CATALOG_89) {
    if (entry.source === 'native-spring') {
      assert.ok(css.includes(`[data-rb-id="${entry.id}"]`), `${entry.id} must have dedicated rb-* CSS selector`);
    } else if (entry.category === 'loaders') {
      assert.ok(css.includes(`.um-${entry.id}`), `${entry.id} loader must have dedicated .um-* CSS selector`);
    } else {
      assert.ok(
        css.includes(`.ds-um-${entry.id}`) || css.includes(`[data-micro-id="${entry.id}"]`),
        `${entry.id} control must have dedicated .ds-um-* CSS selector`
      );
    }
  }

  const doc = createMockDocument();
  const host = doc.createElement('div');
  const sliderIds = ['notch-slider', 'detent-dial', 'strength-meter', 'rb-wake-slider', 'rb-scrub-field'];
  for (const sid of sliderIds) {
    const inst = createMicroInstance(sid, host, { skin: 'liquid-glass' });
    const targetVal = sid === 'notch-slider' || sid === 'strength-meter' ? 3 : 75;
    inst.setValue(targetVal);
    for (let i = 0; i < 40; i += 1) inst.step(16.667);
    const pctStr = inst.element.style.getPropertyValue('--ds-value-pct');
    const pctNum = parseFloat(pctStr);
    assert.ok(pctNum > 50, `${sid} --ds-value-pct should advance past 50%, got ${pctStr}`);
    const track = inst.element.children.find((c) => String(c.className).includes('ds-lg-slider-track'));
    assert.ok(track, `${sid} must render .ds-lg-slider-track`);
    const fill = track.children.find((c) => String(c.className).includes('ds-lg-slider-fill'));
    const thumb = track.children.find((c) => String(c.className).includes('ds-lg-slider-thumb'));
    assert.ok(fill && parseFloat(fill.style.width || fill.style.getPropertyValue('width')) > 50, `${sid} fill width must update in DOM`);
    assert.ok(thumb && parseFloat(thumb.style.left || thumb.style.getPropertyValue('left')) > 50, `${sid} thumb left must update in DOM`);
    inst.dispose();
  }
});

test('no React, Framer Motion, glisse npm dependency, or component source export exists in M6 files', () => {
  const files = [
    '../src/prism/micro/catalog.mjs',
    '../src/prism/micro/ui-moments-54.mjs',
    '../src/prism/micro/native-spring-35.mjs',
    '../src/prism/micro/engine.mjs',
    '../src/prism/micro/host-overlay.mjs',
    '../src/prism/micro/dsh-micro-compiler.mjs',
    '../src/studio-ui/app.mjs',
  ];
  for (const rel of files) {
    const src = readFileSync(new URL(rel, import.meta.url), 'utf8');
    assert.doesNotMatch(src, /from\s+['"](?:react|framer-motion|glisse)['"]/i, `${rel} must not import React/Framer/glisse`);
    assert.doesNotMatch(src, /导出源码|exportSourceCode|copyComponentJsx/i, `${rel} must not offer source export`);
  }
});
