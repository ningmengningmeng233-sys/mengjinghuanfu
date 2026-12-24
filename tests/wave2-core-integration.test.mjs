import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';
import vm from 'node:vm';

import {
  DEFAULT_AUTOPILOT,
  DEFAULT_CODE_HARMONY,
  DEFAULT_CONFIG,
  DEFAULT_V5_GLOBAL,
  DEFAULT_V5_STORE,
  SKIN_MODES,
  applyAppEntryPatch,
  applySkinModePreset,
  buildAppearanceSyncPatch,
  mergeConfigPatch,
  resolveAppEffectiveConfig,
  resolveSkinComposition,
  sanitizeConfig,
  sanitizeV5Store,
} from '../src/prism/shared/schema.mjs';
import { listRuntimeProfiles, appRuntimeById } from '../src/core/app-runtime.mjs';
import { partChecksOf } from '../src/core/health.mjs';
import { compileAdapterPrismCss } from '../src/theme/prism-bridge.mjs';
import {
  buildClientSkinPayload,
  buildV5SupplementalCss,
  getHostSkinScript,
} from '../src/prism/host/index.mjs';
import {
  ALL_HOST_CHANNELS,
  HOST_CHANNEL_MANIFEST,
  selectActiveChannels,
} from '../src/prism/host/channels/index.mjs';
import { createAntigravityCdpController } from '../src/prism/cdp/antigravity-cdp.mjs';
import { createDshPluginChannel } from '../src/channels/dsh-plugin.mjs';
import { createMultiAppGuardian } from '../src/core/multi-app-guardian.mjs';
import { startStudioDaemon } from '../src/studio-daemon.mjs';

function makeTempDir(prefix = 'prism-wave2-') {
  return mkdtempSync(join(tmpdir(), prefix));
}

// Construct a valid RFC 2083 2x2 RGBA PNG buffer using Node built-in zlib
function crc32Buf(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c ^= buf[i];
    for (let k = 0; k < 8; k += 1) {
      c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makePngChunk(typeStr, data) {
  const typeBuf = Buffer.from(typeStr, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcInput = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32Buf(crcInput), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function makeValidPngBuffer(r = 32, g = 88, b = 196, a = 255) {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(2, 0); // width = 2
  ihdr.writeUInt32BE(2, 4); // height = 2
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  // 2 rows, each: filter byte 0 + 2 pixels * 4 bytes = 9 bytes
  const raw = Buffer.from([
    0, r, g, b, a, r, g, b, a,
    0, r, g, b, a, r, g, b, a,
  ]);
  const idat = deflateSync(raw);
  return Buffer.concat([
    sig,
    makePngChunk('IHDR', ihdr),
    makePngChunk('IDAT', idat),
    makePngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function makeHostVmDom() {
  const attrs = new Map();
  const styleProps = new Map();
  const listeners = new Map();
  const headChildren = [];
  const bodyChildren = [];
  const byId = new Map();

  function makeEl(tag) {
    const elAttrs = new Map();
    const elStyles = new Map();
    const el = {
      tagName: String(tag || 'DIV').toUpperCase(),
      nodeType: 1,
      _id: '',
      get id() { return this._id; },
      set id(v) {
        if (this._id && byId.get(this._id) === this) byId.delete(this._id);
        this._id = String(v || '');
        if (this._id) byId.set(this._id, this);
      },
      className: '',
      textContent: '',
      innerHTML: '',
      children: [],
      parentNode: null,
      isConnected: true,
      dataset: {},
      style: {
        cssText: '',
        opacity: '',
        transition: '',
        setProperty: (k, v) => elStyles.set(k, String(v)),
        removeProperty: (k) => elStyles.delete(k),
        getPropertyValue: (k) => elStyles.get(k) || '',
      },
      setAttribute: (k, v) => elAttrs.set(k, String(v)),
      getAttribute: (k) => elAttrs.get(k) ?? null,
      hasAttribute: (k) => elAttrs.has(k),
      removeAttribute: (k) => elAttrs.delete(k),
      appendChild(c) {
        c.parentNode = el;
        c.isConnected = true;
        if (!el.children.includes(c)) el.children.push(c);
        if (c.id) byId.set(c.id, c);
        return c;
      },
      removeChild(c) {
        const idx = el.children.indexOf(c);
        if (idx >= 0) el.children.splice(idx, 1);
        c.parentNode = null;
        c.isConnected = false;
        if (c.id && byId.get(c.id) === c) byId.delete(c.id);
        return c;
      },
      contains: () => false,
      matches: () => false,
      closest: () => null,
      querySelector: () => null,
      querySelectorAll: () => [],
      addEventListener: () => {},
      removeEventListener: () => {},
      getBoundingClientRect: () => ({ width: 800, height: 600, top: 0, left: 0, right: 800, bottom: 600 }),
    };
    return el;
  }

  const rootEl = {
    tagName: 'HTML',
    nodeType: 1,
    dataset: {},
    classList: { contains: () => false, add: () => {}, remove: () => {} },
    style: {
      setProperty: (k, v) => styleProps.set(k, String(v)),
      removeProperty: (k) => styleProps.delete(k),
      getPropertyValue: (k) => styleProps.get(k) || '',
    },
    setAttribute(k, v) { attrs.set(k, String(v)); },
    getAttribute(k) { return attrs.get(k) ?? null; },
    hasAttribute(k) { return attrs.has(k); },
    removeAttribute(k) { attrs.delete(k); },
    appendChild(c) {
      c.parentNode = rootEl;
      headChildren.push(c);
      if (c.id) byId.set(c.id, c);
      return c;
    },
    removeChild(c) {
      const idx = headChildren.indexOf(c);
      if (idx >= 0) headChildren.splice(idx, 1);
      c.parentNode = null;
      if (c.id && byId.get(c.id) === c) byId.delete(c.id);
      return c;
    },
    querySelectorAll: () => [],
  };

  const head = makeEl('HEAD');
  head.appendChild = (c) => {
    c.parentNode = head;
    headChildren.push(c);
    if (c.id) byId.set(c.id, c);
    return c;
  };
  head.removeChild = (c) => {
    const idx = headChildren.indexOf(c);
    if (idx >= 0) headChildren.splice(idx, 1);
    c.parentNode = null;
    if (c.id && byId.get(c.id) === c) byId.delete(c.id);
    return c;
  };

  const body = makeEl('BODY');
  body.firstChild = null;
  body.appendChild = (c) => {
    c.parentNode = body;
    bodyChildren.push(c);
    body.firstChild = bodyChildren[0] || null;
    if (c.id) byId.set(c.id, c);
    return c;
  };
  body.insertBefore = (c, ref) => {
    c.parentNode = body;
    const idx = ref ? bodyChildren.indexOf(ref) : -1;
    if (idx >= 0) bodyChildren.splice(idx, 0, c);
    else bodyChildren.unshift(c);
    body.firstChild = bodyChildren[0] || null;
    if (c.id) byId.set(c.id, c);
    return c;
  };
  body.removeChild = (c) => {
    const idx = bodyChildren.indexOf(c);
    if (idx >= 0) bodyChildren.splice(idx, 1);
    body.firstChild = bodyChildren[0] || null;
    c.parentNode = null;
    if (c.id && byId.get(c.id) === c) byId.delete(c.id);
    return c;
  };

  const healedFakeEl = makeEl('DIV');
  healedFakeEl.setAttribute('data-prism-healed-part', 'surface-main');

  const doc = {
    documentElement: rootEl,
    head,
    body,
    visibilityState: 'visible',
    hidden: false,
    activeElement: null,
    createElement: (tag) => makeEl(tag),
    getElementById: (id) => byId.get(id) || null,
    querySelector: () => null,
    querySelectorAll: (sel) => (String(sel || '').includes('data-prism-healed-part') ? [healedFakeEl] : []),
    addEventListener(type, fn) {
      if (!listeners.has('doc:' + type)) listeners.set('doc:' + type, new Set());
      listeners.get('doc:' + type).add(fn);
    },
    removeEventListener(type, fn) {
      listeners.get('doc:' + type)?.delete(fn);
    },
  };

  const win = {
    document: doc,
    innerWidth: 1440,
    innerHeight: 900,
    devicePixelRatio: 1,
    location: { pathname: '/', hash: '', href: 'http://127.0.0.1/' },
    navigator: {},
    matchMedia: () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }),
    getComputedStyle: () => ({ backgroundColor: 'rgb(14, 14, 17)', getPropertyValue: () => '' }),
    requestAnimationFrame: () => 0,
    cancelAnimationFrame: () => {},
    addEventListener(type, fn) {
      if (!listeners.has('win:' + type)) listeners.set('win:' + type, new Set());
      listeners.get('win:' + type).add(fn);
    },
    removeEventListener(type, fn) {
      listeners.get('win:' + type)?.delete(fn);
    },
    setTimeout: (fn, ms) => {
      const t = setTimeout(fn, ms);
      if (t && typeof t.unref === 'function') t.unref();
      return t;
    },
    clearTimeout,
    setInterval: (fn, ms) => {
      const t = setInterval(fn, ms);
      if (t && typeof t.unref === 'function') t.unref();
      return t;
    },
    clearInterval,
    Promise,
    CustomEvent: function CustomEvent(type, init) {
      this.type = type;
      this.detail = init?.detail;
    },
    dispatchEvent: () => true,
  };
  win.window = win;
  win.globalThis = win;

  return { win, doc, rootEl, attrs, styleProps, byId, healedFakeEl };
}

test('1. Schema & incremental config-patch support autopilot & codeHarmony with sparse leaf preservation and /api/sync fidelity', () => {
  // Default v5 schema includes autopilot & codeHarmony
  assert.deepEqual(DEFAULT_V5_GLOBAL.autopilot, DEFAULT_AUTOPILOT);
  assert.deepEqual(DEFAULT_V5_GLOBAL.codeHarmony, DEFAULT_CODE_HARMONY);
  assert.deepEqual(DEFAULT_V5_STORE.global.autopilot, DEFAULT_AUTOPILOT);
  assert.deepEqual(DEFAULT_V5_STORE.global.codeHarmony, DEFAULT_CODE_HARMONY);

  // Backward compatibility: legacy config lacking autopilot / codeHarmony hydrates cleanly
  const legacySanitized = sanitizeV5Store({
    version: 5,
    global: { skinMode: 'wallpaper', colorScheme: 'nord' },
    apps: {},
  });
  assert.deepEqual(legacySanitized.global.autopilot, DEFAULT_AUTOPILOT);
  assert.deepEqual(legacySanitized.global.codeHarmony, DEFAULT_CODE_HARMONY);

  // Sparse leaf patch in mergeConfigPatch & applyAppEntryPatch preserves untouched siblings
  const baseCfg = sanitizeConfig(
    {
      autopilot: { enabled: true, focusOnDiff: true, batterySaver: false, focusVeilBoost: 0.44 },
      codeHarmony: { enabled: true, strength: 0.85, minCodeLc: 80, terminalHarmony: false },
    },
    DEFAULT_V5_GLOBAL,
  );
  const patchedCfg = sanitizeConfig(
    {
      autopilot: { focusOnDiff: false },
      codeHarmony: { strength: 0.5 },
    },
    baseCfg,
  );
  assert.equal(patchedCfg.autopilot.focusOnDiff, false);
  assert.equal(patchedCfg.autopilot.batterySaver, false, 'untouched autopilot.batterySaver must survive leaf patch');
  assert.equal(patchedCfg.autopilot.focusVeilBoost, 0.44, 'untouched autopilot.focusVeilBoost must survive leaf patch');
  assert.equal(patchedCfg.codeHarmony.strength, 0.5);
  assert.equal(patchedCfg.codeHarmony.minCodeLc, 80, 'untouched codeHarmony.minCodeLc must survive leaf patch');
  assert.equal(patchedCfg.codeHarmony.terminalHarmony, false, 'untouched codeHarmony.terminalHarmony must survive leaf patch');

  const mergedPatch = mergeConfigPatch(
    { autopilot: { focusOnDiff: true, batterySaver: false }, codeHarmony: { strength: 0.8, cvdSafeDiff: false } },
    { autopilot: { focusOnDiff: false }, codeHarmony: { minCodeLc: 82 } },
  );
  assert.deepEqual(mergedPatch.autopilot, { focusOnDiff: false, batterySaver: false });
  assert.deepEqual(mergedPatch.codeHarmony, { strength: 0.8, cvdSafeDiff: false, minCodeLc: 82 });

  // Per-app sparse override + appearance sync patch preserves target skinEnabled & rhine identity/sound
  const appEntry1 = applyAppEntryPatch(null, { autopilot: { focusOnDiff: false, batterySaver: false } });
  const appEntry2 = applyAppEntryPatch(appEntry1, { autopilot: { circadianShift: true } });
  assert.equal(appEntry2.overrides.autopilot.focusOnDiff, false);
  assert.equal(appEntry2.overrides.autopilot.batterySaver, false);
  assert.equal(appEntry2.overrides.autopilot.circadianShift, true);

  const syncPatch = buildAppearanceSyncPatch(patchedCfg);
  assert.equal(syncPatch.autopilot.focusOnDiff, false);
  assert.equal(syncPatch.autopilot.batterySaver, false);
  assert.equal(syncPatch.codeHarmony.strength, 0.5);
  assert.equal(syncPatch.codeHarmony.minCodeLc, 80);

  const targetPrev = {
    skinEnabled: false,
    inheritGlobal: false,
    overrides: {
      rhine: { identity: 'TARGET-LAB', sound: true, soundVolume: 0.9 },
    },
  };
  const syncedTarget = applyAppEntryPatch(targetPrev, syncPatch);
  assert.equal(syncedTarget.skinEnabled, false, 'sync must not override target skinEnabled');
  assert.equal(syncedTarget.overrides.rhine.identity, 'TARGET-LAB', 'sync must preserve target rhine identity');
  assert.equal(syncedTarget.overrides.rhine.sound, true, 'sync must preserve target rhine sound');
  assert.equal(syncedTarget.overrides.autopilot.focusOnDiff, false);
  assert.equal(syncedTarget.overrides.codeHarmony.strength, 0.5);
});

test('2. All 13 adapters x 6 modes bridge compiles APCA codeHarmony, autopilot CSS & geometric self-heal with zero transition:all', () => {
  const profiles = listRuntimeProfiles();
  assert.equal(profiles.length, 13);

  for (const p of profiles) {
    for (const mode of SKIN_MODES) {
      const cfg = applySkinModePreset(DEFAULT_V5_GLOBAL, mode);
      const comp = resolveSkinComposition(cfg, { appId: p.id, hasWallpaper: true });
      const res = compileAdapterPrismCss({
        appId: p.id,
        partsMap: p.partsMap,
        extraCss: p.extraCss,
        mode: 'full',
        composition: comp,
        colorScheme: cfg.colorScheme,
        rhine: cfg.rhine,
        artScene: cfg.artScene,
        codeHarmony: cfg.codeHarmony,
        autopilot: cfg.autopilot,
        config: cfg,
        isDark: true,
      });
      assert.equal(res.codeHarmony.enabled, true, `${p.id}/${mode} codeHarmony should be active`);
      assert.ok(res.codeHarmony.diagnostics.minSyntaxAbsLc >= 75, `${p.id}/${mode} syntax APCA Lc must be >= 75`);
      assert.ok(res.codeHarmony.diagnostics.minAnsiColorAbsLc >= 65, `${p.id}/${mode} ANSI APCA Lc must be >= 65`);
      assert.match(res.adapterCss, /--prism-code-keyword:/, `${p.id}/${mode} missing --prism-code-keyword`);
      assert.match(res.adapterCss, /--prism-term-ansi-0:/, `${p.id}/${mode} missing 16-color terminal vars`);
      assert.match(res.adapterCss, /data-prism-autopilot="focus-diff"/, `${p.id}/${mode} missing autopilot focus-diff CSS`);
      assert.match(res.adapterCss, /data-prism-healed-part="surface-main"/, `${p.id}/${mode} missing geometric self-heal CSS`);
      assert.doesNotMatch(res.adapterCss, /transition\s*:\s*all\b/i, `${p.id}/${mode} must never emit transition: all`);
    }
  }

  // Disabled flags suppress optional CSS blocks cleanly
  const ag = appRuntimeById('antigravity');
  const offRes = compileAdapterPrismCss({
    appId: 'antigravity',
    partsMap: ag.partsMap,
    mode: 'full',
    colorScheme: 'prism-default',
    codeHarmony: { enabled: false },
    autopilot: { enabled: false },
    isDark: true,
  });
  assert.equal(offRes.codeHarmony.enabled, false);
  assert.doesNotMatch(offRes.adapterCss, /--prism-code-keyword:/);
  assert.doesNotMatch(offRes.adapterCss, /data-prism-autopilot="focus-diff"/);
  assert.match(offRes.adapterCss, /data-prism-healed-part="surface-main"/);

  // buildClientSkinPayload includes codeHarmony summary & autopilot channel selection
  const payloadOn = buildClientSkinPayload(DEFAULT_V5_GLOBAL, null, 'http://127.0.0.1:9999');
  assert.equal(payloadOn.codeHarmony.enabled, true);
  assert.equal(payloadOn.v5.codeHarmony.enabled, true);
  assert.ok(payloadOn.v5.codeHarmony.diagnostics.minSyntaxAbsLc >= 75);
  assert.equal(payloadOn.v5.autopilot.enabled, true);
  assert.ok(payloadOn.activeChannels.includes('ch27-context-autopilot'));

  const payloadOff = buildClientSkinPayload({ ...DEFAULT_V5_GLOBAL, autopilot: { enabled: false }, codeHarmony: { enabled: false } });
  assert.equal(payloadOff.codeHarmony.enabled, false);
  assert.equal(payloadOff.activeChannels.includes('ch27-context-autopilot'), false);

  // Supplemental v5 CSS includes codeHarmony + autopilot + geometric self-heal
  const suppCss = buildV5SupplementalCss(DEFAULT_V5_GLOBAL, true);
  assert.match(suppCss, /--prism-code-keyword:/);
  assert.match(suppCss, /data-prism-autopilot="focus-diff"/);
  assert.match(suppCss, /data-prism-healed-part="surface-main"/);
});

test('3. Host channels/index + wallpaper-inject mount/hot-update/destroy ch27-context-autopilot with motionTier=off & zero residue', () => {
  assert.equal(HOST_CHANNEL_MANIFEST.length, 17, 'legacy M3 channel manifest count stays 17');
  assert.ok(ALL_HOST_CHANNELS.some((c) => c.id === 'ch27-context-autopilot'));
  assert.ok(selectActiveChannels({ autopilot: { enabled: true } }).some((c) => c.id === 'ch27-context-autopilot'));
  assert.equal(selectActiveChannels({ autopilot: { enabled: false } }).some((c) => c.id === 'ch27-context-autopilot'), false);

  const skinSrc = getHostSkinScript({
    includeOptical: false,
    includeArtScene: false,
    includeChannels: true,
    includeAutoRefraction: false,
    includeObservability: false,
    includeLiquidGlassSvg: false,
    config: DEFAULT_V5_GLOBAL,
  });
  assert.doesNotThrow(() => new vm.Script(skinSrc, { filename: 'host-skin-with-ch27.js' }));

  const { win, rootEl, byId, healedFakeEl } = makeHostVmDom();
  const ctx = vm.createContext(win);
  vm.runInContext(skinSrc, ctx);
  try {
    assert.ok(win.__agyPrism, 'window.__agyPrism must mount');
    assert.ok(win.__PRISM_CH27_CONTEXT_AUTOPILOT__, 'ch27-context-autopilot must register on window');

    const payload = buildClientSkinPayload({
      ...DEFAULT_V5_GLOBAL,
      motionTier: 'off',
      autopilot: { enabled: true, focusOnDiff: true, focusVeilBoost: 0.4 },
    });
    win.__agyPrism.applyPayload(payload);
    assert.equal(win.__PRISM_CH27_CONTEXT_AUTOPILOT__.getState().mounted, true);
    assert.equal(rootEl.getAttribute('data-prism-autopilot-motion'), 'off', 'motionTier=off must propagate to ch27 instant motion endpoint');

    // Hot-update autopilot disabled -> ch27 unmounts cleanly
    win.__agyPrism.updateConfig({ autopilot: { enabled: false } });
    assert.equal(win.__PRISM_CH27_CONTEXT_AUTOPILOT__.getState().mounted, false);
    assert.equal(rootEl.getAttribute('data-prism-autopilot'), null);
    assert.equal(byId.get('ds-autopilot-focus-veil'), undefined);

    // Re-enable then destroy -> zero residue including healed attribute
    win.__agyPrism.updateConfig({ autopilot: { enabled: true } });
    assert.equal(win.__PRISM_CH27_CONTEXT_AUTOPILOT__.getState().mounted, true);
    win.__agyPrism.destroy();
    assert.equal(win.__PRISM_CH27_CONTEXT_AUTOPILOT__.getState().mounted, false);
    assert.equal(rootEl.getAttribute('data-prism-autopilot'), null);
    assert.equal(rootEl.getAttribute('data-prism-autopilot-motion'), null);
    assert.equal(byId.get('ds-autopilot-focus-veil'), undefined);
    assert.equal(byId.get('ds-autopilot-focus-css'), undefined);
    assert.equal(healedFakeEl.hasAttribute('data-prism-healed-part'), false, 'destroy must strip data-prism-healed-part');
  } finally {
    try { win.__agyPrism?.destroy(); } catch {}
    try { win.__PRISM_CH27_CONTEXT_AUTOPILOT__?.destroy(); } catch {}
  }
});

test('4. antigravity-cdp & dsh-plugin runtime wiring: live radar report on activate + geometric cleanup on disconnect/yield', async () => {
  const evaluatedExprs = [];
  const mockSession = {
    closed: false,
    handlers: new Map(),
    closeHandlers: [],
    async send(method) {
      if (method === 'Page.addScriptToEvaluateOnNewDocument') return { identifier: 'id-1' };
      return {};
    },
    async evaluate(expr) {
      evaluatedExprs.push(String(expr));
      if (String(expr).includes('data-prism-healed-part') && String(expr).includes('enableHeal')) {
        return {
          partStates: { 'app.root': 'ok', 'app.sidebar': 'missing', 'chat.composer': 'ok' },
          geometricHealed: ['surface-side'],
          elapsedMs: 1.24,
        };
      }
      if (String(expr).includes('style[id]')) return [];
      return true;
    },
    close() {
      this.closed = true;
    },
  };

  const dir = makeTempDir('prism-ag-radar-');
  try {
    const ctl = createAntigravityCdpController({
      dataDir: dir,
      connectFn: async () => mockSession,
      detectConflictFn: () => [],
    });
    const agChecks = partChecksOf(appRuntimeById('antigravity').partsMap);
    const syncRes = await ctl.syncTarget(
      { id: 'target-1', webSocketDebuggerUrl: 'ws://127.0.0.1:9339/devtools/page/1' },
      { port: 9339, payloadExpr: 'true', radarChecks: agChecks, enableGeometricHeal: true },
    );
    assert.equal(syncRes.ok, true);
    assert.equal(syncRes.injected, true);
    assert.ok(syncRes.radarReport, 'syncTarget must return evaluated radarReport');
    assert.equal(syncRes.radarReport.status, 'healed');
    assert.deepEqual(syncRes.radarReport.geometricHealed, ['surface-side']);
    assert.equal(ctl.status().radarReport.status, 'healed');

    await ctl.disconnectAll();
    assert.equal(ctl.status().radarReport, null, 'disconnectAll must clear radarReport');
    assert.ok(
      evaluatedExprs.some((s) => s.includes('removeAttribute') && s.includes('data-prism-healed-part')),
      'disconnectAll must execute buildCleanupGeometricHealExpr()',
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }

  // DSH native plugin receives codeHarmony + autopilot + geometric self-heal CSS & payload summary
  const dshTmp = makeTempDir('prism-dsh-wave2-');
  try {
    const dshData = join(dshTmp, 'data');
    const dshPlugins = join(dshTmp, 'plugin-packages');
    const dshChan = createDshPluginChannel({
      dataDir: () => dshData,
      pluginsDir: () => dshPlugins,
    });
    const dshProfile = appRuntimeById('dsh');
    await dshChan.install(dshProfile, { consent: true });
    await dshChan.setEnabled(dshProfile, true);

    const store = sanitizeV5Store(DEFAULT_V5_STORE);
    const guardian = createMultiAppGuardian({
      dataDir: dshTmp,
      v5Dir: dshTmp,
      dshPlugin: dshChan,
      getV5Store: () => store,
      getActiveItemForApp: () => null,
      getMediaOrigin: () => 'http://127.0.0.1:17421',
      skipInitialScan: true,
    });
    const res = await guardian.applyApp('dsh');
    assert.equal(res.ok, true);
    assert.equal(res.via, 'dsh-plugin');
    const skinDoc = JSON.parse(readFileSync(join(dshData, 'active-skin.css'), 'utf8'));
    const combinedSkinCss = `${skinDoc.layers?.vars || ''}\n${skinDoc.layers?.parts || ''}\n${skinDoc.layers?.extra || ''}`;
    const activePayload = JSON.parse(readFileSync(join(dshData, 'active-payload.json'), 'utf8'));
    assert.match(combinedSkinCss, /--prism-code-keyword:/);
    assert.match(combinedSkinCss, /data-prism-autopilot="focus-diff"/);
    assert.match(combinedSkinCss, /data-prism-healed-part="surface-main"/);
    assert.equal(activePayload.v5.codeHarmony.enabled, true);
    assert.equal(activePayload.v5.autopilot.enabled, true);
  } finally {
    rmSync(dshTmp, { recursive: true, force: true });
  }
});

test('5. Studio daemon REST APIs: /api/themes/forge, /api/share/*, /api/apps/radar, /api/apps, /api/v5/state & /api/sync', async () => {
  const tmpRoot = makeTempDir('prism-daemon-wave2-');
  const dataDir = join(tmpRoot, 'v4');
  const v5DataDir = join(tmpRoot, 'v5');
  const daemon = await startStudioDaemon({
    port: 0,
    dataDir,
    v5DataDir,
    legacyRoot: join(tmpRoot, 'legacy'),
    isolateDshDir: true,
    skipV3Migration: true,
    skipV4Migration: true,
    skipStartupScan: true,
    disableDeferredScan: true,
    skipInitialAppsScan: true,
    autoPoll: false,
    noOpenExplorer: true,
  });

  const base = `http://127.0.0.1:${daemon.port}`;
  const authHeaders = {
    'Content-Type': 'application/json',
    'X-Sidecar-Token': daemon.token,
  };

  try {
    // 5a. Token protection on new POST routes
    const unauth = await fetch(`${base}/api/themes/forge`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: '雨夜霓虹' }),
    });
    assert.equal(unauth.status, 401);

    // 5b. POST /api/themes/forge (prompt + valid imageDataUri + >8MB guard)
    const pngBuf = makeValidPngBuffer(28, 120, 210, 255);
    const pngDataUri = `data:image/png;base64,${pngBuf.toString('base64')}`;
    const forgeRes = await fetch(`${base}/api/themes/forge`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        prompt: '京都雨夜霓虹青蓝',
        imageDataUri: pngDataUri,
        title: '京都青雨',
      }),
    });
    assert.equal(forgeRes.status, 200);
    const forgeJson = await forgeRes.json();
    assert.equal(forgeJson.ok, true);
    assert.ok(forgeJson.theme && forgeJson.theme.id);
    assert.equal(forgeJson.suggestedConfig.skinMode, 'art-canvas');
    assert.equal(forgeJson.suggestedConfig.artScene.themeId, forgeJson.theme.id);
    assert.equal(existsSync(join(v5DataDir, 'themes', forgeJson.theme.id, 'theme.json')), true);

    // Immediately discoverable via GET /api/art-scene/themes
    const themesRes = await fetch(`${base}/api/art-scene/themes`);
    const themesJson = await themesRes.json();
    assert.ok(themesJson.themes.some((t) => t.id === forgeJson.theme.id), 'forged theme must appear in live art themes catalog');

    // Reject oversized (>8MB) imageDataUri
    const hugeB64 = Buffer.alloc(8 * 1024 * 1024 + 64, 0x41).toString('base64');
    const hugeRes = await fetch(`${base}/api/themes/forge`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ imageDataUri: `data:image/png;base64,${hugeB64}` }),
    });
    assert.equal(hugeRes.status, 413);

    // Reject non-image MIME
    const badMimeRes = await fetch(`${base}/api/themes/forge`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ imageDataUri: 'data:text/html;base64,PGh0bWw+PC9odG1sPg==' }),
    });
    assert.equal(badMimeRes.status, 400);

    // 5c. Save sparse autopilot & codeHarmony config, sync across apps, verify /api/sync preserves target skinEnabled & rhine identity
    await fetch(`${base}/api/apps/codex/config`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        skinEnabled: false,
        rhine: { identity: 'CODEX-KEEP', sound: true },
      }),
    });
    const cfgPatchRes = await fetch(`${base}/api/v5/config`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        appId: 'antigravity',
        patch: {
          colorScheme: 'tokyo-night',
          autopilot: { focusOnDiff: false, focusVeilBoost: 0.42 },
          codeHarmony: { strength: 0.65, minCodeLc: 80 },
        },
      }),
    });
    assert.equal(cfgPatchRes.status, 200);

    const syncRes = await fetch(`${base}/api/sync`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ from: 'antigravity', targets: ['codex'] }),
    });
    assert.equal(syncRes.status, 200);
    const stateAfterSync = await (await fetch(`${base}/api/v5/state`)).json();
    assert.equal(stateAfterSync.v5Store.apps.codex.skinEnabled, false, '/api/sync must preserve codex skinEnabled');
    assert.equal(stateAfterSync.v5Store.apps.codex.overrides.rhine.identity, 'CODEX-KEEP', '/api/sync must preserve codex rhine identity');
    assert.equal(stateAfterSync.v5Store.apps.codex.overrides.autopilot.focusOnDiff, false, '/api/sync must sync autopilot');
    assert.equal(stateAfterSync.v5Store.apps.codex.overrides.codeHarmony.strength, 0.65, '/api/sync must sync codeHarmony');

    // 5d. POST /api/share/encode & POST /api/share/decode
    const encRes = await fetch(`${base}/api/share/encode`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ appId: 'antigravity', meta: { name: '东京夜色配方' } }),
    });
    assert.equal(encRes.status, 200);
    const encJson = await encRes.json();
    assert.equal(encJson.ok, true);
    assert.match(encJson.shareCode, /^DS5-1-/);

    const decRes = await fetch(`${base}/api/share/decode`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ code: encJson.shareCode }),
    });
    assert.equal(decRes.status, 200);
    const decJson = await decRes.json();
    assert.equal(decJson.ok, true);
    assert.equal(decJson.recipe.colorScheme, 'tokyo-night');

    // Tampered code fails CRC-32 validation
    const tampered = encJson.shareCode.slice(0, -1) + (encJson.shareCode.endsWith('0') ? '1' : '0');
    const badDecRes = await fetch(`${base}/api/share/decode`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ code: tampered }),
    });
    assert.equal(badDecRes.status, 400);

    // 5e. POST /api/share/png-embed & POST /api/share/png-extract round-trip
    const embedRes = await fetch(`${base}/api/share/png-embed`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ pngDataUri, appId: 'antigravity' }),
    });
    assert.equal(embedRes.status, 200);
    const embedJson = await embedRes.json();
    assert.equal(embedJson.ok, true);
    assert.match(embedJson.pngDataUri, /^data:image\/png;base64,/);
    assert.match(embedJson.shareCode, /^DS5-1-/);

    const extractRes = await fetch(`${base}/api/share/png-extract`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ pngDataUri: embedJson.pngDataUri }),
    });
    assert.equal(extractRes.status, 200);
    const extractJson = await extractRes.json();
    assert.equal(extractJson.ok, true);
    assert.equal(extractJson.shareCode, embedJson.shareCode);
    assert.equal(extractJson.recipe.colorScheme, 'tokyo-night');

    // Plain PNG without embedded recipe returns 400
    const plainExtRes = await fetch(`${base}/api/share/png-extract`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ pngDataUri }),
    });
    assert.equal(plainExtRes.status, 400);

    // 5f. GET /api/apps/radar + GET /api/apps + GET /api/v5/state
    const radarRes = await fetch(`${base}/api/apps/radar`);
    assert.equal(radarRes.status, 200);
    const radarJson = await radarRes.json();
    assert.equal(radarJson.ok, true);
    assert.equal(radarJson.apps.length, 13);
    assert.equal(radarJson.summary.total, 13);
    for (const app of radarJson.apps) {
      assert.ok(app.accessHealth && typeof app.accessHealth.badgeZh === 'string' && app.accessHealth.badgeZh.length > 0);
      assert.equal(typeof app.accessHealth.canAutoFixShortcut, 'boolean');
      assert.ok(app.radarReport && typeof app.radarReport.summaryZh === 'string' && app.radarReport.summaryZh.length > 0);
    }

    const appsRes = await fetch(`${base}/api/apps`);
    assert.equal(appsRes.status, 200);
    const appsJson = await appsRes.json();
    assert.equal(appsJson.apps.length, 13);
    assert.ok(appsJson.apps.every((a) => a.accessHealth && 'radarReport' in a));
    assert.ok(stateAfterSync.apps.every((a) => a.accessHealth && 'radarReport' in a));

    const unknownRadarRes = await fetch(`${base}/api/apps/radar?appId=not-exist`);
    assert.equal(unknownRadarRes.status, 404);
  } finally {
    await daemon.close();
    rmSync(tmpRoot, { recursive: true, force: true });
  }
});
