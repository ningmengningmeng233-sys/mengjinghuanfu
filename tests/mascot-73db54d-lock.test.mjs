import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { EventEmitter } from 'node:events';
import { PassThrough } from 'node:stream';

const require = createRequire(import.meta.url);
const __dirname = fileURLToPath(new URL('.', import.meta.url));
const ROOT = resolve(__dirname, '..');

function readRepoFile(rel) {
  return readFileSync(join(ROOT, rel), 'utf8');
}

function loadOpticalInSandbox(rel, globalKey) {
  const code = readRepoFile(rel);
  const mod = { exports: {} };
  const sandbox = {
    module: mod,
    exports: mod.exports,
    performance,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    Math,
    Date,
    Number,
    String,
    Array,
    Object,
    Map,
    Set,
    WeakMap,
    WeakSet,
    Promise,
    Error,
    RegExp,
    JSON,
    console,
  };
  sandbox.globalThis = sandbox;
  sandbox.window = sandbox;
  vm.runInNewContext(code, sandbox, { filename: rel });
  return { exports: mod.exports, global: globalKey ? sandbox[globalKey] : undefined, sandbox };
}

test('73db54d lock: dual-mascot-rig.js preserves 6 autonomous theaters, keep-alive options, Fox/Panda & zero localStorage', () => {
  const src = readRepoFile('src/prism/optical/dual-mascot-rig.js');

  // 1. 6 autonomous idle theater skits from 73db54d
  for (const theater of ['autoTower', 'butterflyChase', 'teaBreak', 'peekabooHide', 'habitatVisit', 'miniParty']) {
    assert.match(src, new RegExp(`'${theater}'`), `DUETS must keep ${theater}`);
    assert.match(src, new RegExp(`${theater}:\\s*\\(ctx\\)`), `THEATER_SCRIPTS must keep ${theater}`);
  }

  // 2. Privacy & keep-alive options from 73db54d + build-optical-bundle.mjs
  assert.match(src, /return options\.storage \|\| null;/, 'must keep strict options.storage || null without localStorage fallback');
  assert.match(src, /!options\.keepAliveWhileVisible && wb/, 'must keep keepAliveWhileVisible option');
  assert.match(src, /Number\(options\.dozeAfterMs\)\s*\|\|\s*45000/, 'must keep configurable dozeAfterMs');
  assert.match(src, /Number\(options\.dozeAfterNightMs\)\s*\|\|\s*30000/, 'must keep configurable dozeAfterNightMs');
  assert.match(src, /Number\(options\.firstTheaterDelayMs\)\s*\|\|\s*3800/, 'must keep configurable firstTheaterDelayMs');

  // 3. Zero host storage / cookie access
  assert.doesNotMatch(src, /\blocalStorage\b|\bsessionStorage\b|document\.cookie/i, 'dual-mascot-rig.js must never reference host storage or cookies');

  // 4. Fox & Panda 29KB DreamSkin additions preserved
  assert.match(src, /FOX_PARTS/, 'must preserve FOX_PARTS');
  assert.match(src, /PANDA_PARTS/, 'must preserve PANDA_PARTS');

  // 5. Controlled diff-merge hooks for M5 (hop transition, winter decor, mascot bond)
  assert.match(src, /__agPrismMascotHop/, 'must expose mascot-hop-transition hook');
  assert.match(src, /getHopBridge/, 'must expose getHopBridge method');
  assert.match(src, /__agPrismMascotWinterDecor/, 'must integrate mascot-winter-decor buildWinterLayers hook');
  assert.match(src, /__agPrismMascotBond/, 'must integrate mascotBond hook');
  assert.match(src, /getBondState/, 'must expose getBondState method');
  assert.match(src, /flushBond/, 'must expose flushBond method');
});

test('motion-engine.js exports zero-dep spring stepper & 4x-CPU adaptive scheduler primitives', () => {
  require(join(ROOT, 'src/prism/optical/motion-engine.js'));
  const esmGlobal = globalThis.__agMotionEngine;
  assert.ok(esmGlobal, 'requiring motion-engine.js in Node ESM must populate globalThis.__agMotionEngine');

  const { exports: me } = loadOpticalInSandbox('src/prism/optical/motion-engine.js', '__agMotionEngine');

  assert.equal(typeof me.createSpringStepper, 'function');
  assert.equal(typeof me.stepSpring, 'function');
  assert.equal(typeof me.createScheduler, 'function');
  assert.equal(typeof me.springLinear, 'function');
  assert.equal(typeof me.spring, 'function');
  assert.equal(typeof me.bindMicroInteractions, 'function');

  // 1. 4x dt (66.7ms per frame) must converge cleanly without divergence or long compute
  const t0 = performance.now();
  const stepper = me.createSpringStepper({ from: 0, to: 100, stiffness: 380, damping: 26, mass: 1 });
  let snap = stepper.snapshot();
  for (let i = 0; i < 40 && !snap.done; i += 1) {
    snap = stepper.step(66.7);
  }
  const elapsed = performance.now() - t0;
  assert.ok(elapsed < 16, `4x dt spring convergence must compute in < 16ms (got ${elapsed.toFixed(2)}ms)`);
  assert.equal(snap.done, true, 'spring must converge under 4x dt within 40 frames');
  assert.equal(snap.value, 100);
  assert.equal(snap.velocity, 0);

  // 2. stepSpring direct primitive handles prefers-reduced-motion in 1 step
  const reduced = me.stepSpring({ value: 12, target: 80, velocity: 15 }, 16.7, { reducedMotion: true });
  assert.equal(reduced.done, true);
  assert.equal(reduced.value, 80);
  assert.equal(reduced.velocity, 0);

  // 3. createScheduler pauses under streaming / hidden / offscreen
  let rafCalls = 0;
  let scheduledCb = null;
  let hiddenFlag = false;
  let streamingFlag = false;
  let visibleFlag = true;
  const sched = me.createScheduler({
    isHidden: () => hiddenFlag,
    isStreaming: () => streamingFlag,
    isVisible: () => visibleFlag,
    requestFrame: (cb) => { rafCalls += 1; scheduledCb = cb; return rafCalls; },
    cancelFrame: () => {},
  });

  const handle = sched.start(() => true);
  assert.equal(rafCalls, 1);

  hiddenFlag = true;
  scheduledCb(100);
  assert.equal(rafCalls, 1, 'must not schedule next rAF while document is hidden');

  hiddenFlag = false;
  streamingFlag = true;
  sched.wake();
  assert.equal(rafCalls, 1, 'must not schedule decorative rAF while streaming');

  streamingFlag = false;
  visibleFlag = false;
  sched.wake();
  assert.equal(rafCalls, 1, 'must not schedule decorative rAF while offscreen');

  handle.stop();
  sched.dispose();
});

test('same-directory 5 optical files retain DSH patches & merge obsidian-prism v1.0.9 improvements cleanly', () => {
  const iconsSrc = readRepoFile('src/prism/optical/animated-icons.js');
  assert.match(iconsSrc, /'panel-right'/);
  assert.match(iconsSrc, /createHostIconController/);
  assert.doesNotMatch(iconsSrc, /https?:\/\/(?!127\.0\.0\.1|localhost)/i);
  const { exports: iconsApi } = loadOpticalInSandbox('src/prism/optical/animated-icons.js', '__agAnimatedIcons');
  assert.equal(typeof iconsApi.createHostIconController, 'function');
  assert.ok(iconsApi.ICON_NAMES.includes('panel-right'));

  const rimSrc = readRepoFile('src/prism/optical/prism-rim-canvas.js');
  assert.match(rimSrc, /data-composer-card/, 'prism-rim-canvas.js must retain DSH data-composer-card patch');
  assert.match(rimSrc, /data-ag-wp-tint/, 'prism-rim-canvas.js must merge obsidian-prism dynamic wallpaper tint');
  assert.match(rimSrc, /invalidateGeometry/);
  assert.match(rimSrc, /mountNewBoxes/);
  const { exports: rimApi } = loadOpticalInSandbox('src/prism/optical/prism-rim-canvas.js', '__agPrismRimCanvas');
  assert.equal(typeof rimApi.createPrismRimCanvasController, 'function');

  const rippleSrc = readRepoFile('src/prism/optical/ripple-core.js');
  const { exports: rippleApi } = loadOpticalInSandbox('src/prism/optical/ripple-core.js', '__agCsRippleCore');
  assert.equal(typeof rippleApi.fTanh, 'function');
  assert.equal(typeof rippleApi.computeHorizonUniforms, 'function');
  assert.equal(typeof rippleApi.packFieldDrawParams, 'function');
  assert.equal(typeof rippleApi.createWaveField, 'function');
  assert.equal(typeof rippleApi.mountBrandHorizonGlow, 'function');
  assert.doesNotMatch(rippleSrc, /localStorage|sessionStorage|document\.cookie/i);

  const caretSrc = readRepoFile('src/prism/optical/smooth-caret.js');
  const { exports: caretApi } = loadOpticalInSandbox('src/prism/optical/smooth-caret.js', '__agPrismSmoothCaret');
  assert.equal(typeof caretApi.createSmoothCaretController, 'function');
  assert.equal(typeof caretApi.createTypingShedBridge, 'function');
  assert.match(caretSrc, /\[data-composer-card\]\s+\[contenteditable="true"\]/, 'smooth-caret.js must retain multi-client selector');
});

test('mascot-bond-and-season.js implements Ch10.5 Bond, Winter Decor, Snow Gating & zero localStorage', () => {
  const rel = 'src/prism/optical/mascot-bond-and-season.js';
  const fullPath = join(ROOT, rel);
  assert.equal(existsSync(fullPath), true, 'mascot-bond-and-season.js must exist');
  const src = readFileSync(fullPath, 'utf8');
  assert.doesNotMatch(src, /\blocalStorage\b|\bsessionStorage\b|document\.cookie/i, 'must never access localStorage directly');
  assert.doesNotMatch(src, /https?:\/\/(?!127\.0\.0\.1|localhost)/i);

  const { exports: mod, sandbox } = loadOpticalInSandbox(rel, '__dreamSkinMascotSeason');
  assert.ok(sandbox.__agPrismMascotBond);
  assert.ok(sandbox.__agPrismMascotWinterDecor);
  assert.ok(sandbox.__agPrismMascotHop);
  assert.ok(sandbox.__agPrismHolidaySnow);

  assert.ok(Array.isArray(mod.BOND_LEVELS) && mod.BOND_LEVELS.length === 5);
  assert.ok(Array.isArray(mod.CODEX_CATALOG) && mod.CODEX_CATALOG.length === 18);
  assert.equal(typeof mod.createBondStore, 'function');
  assert.equal(typeof mod.mountRigBond, 'function');
  assert.equal(typeof mod.buildWinterLayers, 'function');
  assert.equal(typeof mod.mountHolidaySnowEnhancer, 'function');
  assert.equal(typeof mod.createMascotHopBridge, 'function');

  // Bond progression via isolated in-memory storage
  const mem = new Map();
  const storage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v)),
    removeItem: (k) => mem.delete(k),
  };
  const store = mod.createBondStore(null, { storage, nowFn: () => 1000 });
  const r1 = store.record('feed_donut', ['clawd', 'cat'], 1000);
  assert.equal(r1.ok, true);
  assert.equal(r1.xpGained, 24);
  store.flush();
  const snap = mod.readSnapshot(null, { storage });
  assert.equal(snap.pets.clawd.xp, 12);
  assert.equal(snap.pets.cat.xp, 12);
  store.dispose();

  // Winter decor layers for clawd
  const winterLayers = mod.buildWinterLayers({ kind: 'clawd', poseKey: 'idle', bodyKey: 'stand', clawLKey: 'stub', clawRKey: 'stub' });
  assert.ok(Array.isArray(winterLayers) && winterLayers.length >= 4);
  assert.equal(mod.buildWinterLayers({ kind: 'cat', poseKey: 'idle' }), null);

  // Snow enhancer respects hidden / reducedMotion / streaming power gates
  let snowRafs = 0;
  const snow = mod.mountHolidaySnowEnhancer({
    motionTier: 'off',
    isHidden: () => true,
    isStreaming: () => true,
    requestFrame: () => { snowRafs += 1; return snowRafs; },
  });
  snow.triggerShed(null, { mode: 'type', caretRatio: 0.5 });
  assert.equal(snow.getStats().activeParticles, 0, 'snow particles must remain 0 when motion is off/hidden/streaming');
  assert.equal(snowRafs, 0, 'snow enhancer must not schedule rAF when gated');
  snow.dispose();
});

test('input-pet.js implements 5-state universal pet without @ZipZipPipe assets or external URLs', () => {
  const rel = 'src/prism/optical/input-pet.js';
  const fullPath = join(ROOT, rel);
  assert.equal(existsSync(fullPath), true, 'input-pet.js must exist');
  const src = readFileSync(fullPath, 'utf8');

  // Strict @ZipZipPipe & external URL / storage redlines
  assert.doesNotMatch(src, /ZipZipPipe|Gemini\s*娘/i, 'must not contain @ZipZipPipe Gemini-girl assets or references');
  assert.doesNotMatch(src, /OHHHHHHHO|#2a2350|#f07c9c/i, 'must not embed @ZipZipPipe Gemini-cat pixel art');
  assert.doesNotMatch(src, /https?:\/\/(?!127\.0\.0\.1|localhost)/i);
  assert.doesNotMatch(src, /\blocalStorage\b|\bsessionStorage\b|document\.cookie/i);

  const { exports: mod } = loadOpticalInSandbox(rel, '__dreamSkinInputPet');
  assert.deepEqual([...mod.PET_STATES], ['idle', 'queued', 'running', 'completed', 'failed']);
  assert.equal(mod.normalizePetState('interrupted'), 'failed');
  assert.equal(mod.normalizePetState('done'), 'completed');
  assert.equal(mod.normalizePetState('thinking'), 'queued');
  assert.equal(mod.normalizePetState('streaming'), 'running');

  assert.equal(mod.sanitizeInputPetSize(12), 40);
  assert.equal(mod.sanitizeInputPetSize(240), 112);
  assert.equal(mod.sanitizeInputPetSize(72), 72);

  assert.equal(mod.validatePetImageDataUrl('data:image/png;base64,iVBORw0KGgo=').ok, true);
  assert.equal(mod.validatePetImageDataUrl('data:image/webp;base64,UklGRg==').ok, true);
  assert.equal(mod.validatePetImageDataUrl('data:image/gif;base64,R0lGODlh').ok, true);
  assert.equal(mod.validatePetImageDataUrl('https://evil.example/pet.png').ok, false);
  assert.equal(mod.validatePetImageDataUrl('data:text/html,<script>alert(1)</script>').ok, false);

  const view = mod.buildInputPetView({
    inputPetKind: 'sprite',
    inputPetSize: 80,
    language: 'zh-CN',
  });
  assert.equal(view.size, 80);
  assert.equal(view.kind, 'sprite');
  assert.match(view.spriteSvg, /<svg[\s\S]*<\/svg>/);
});

test('desktop_pet.mjs & desktop_pet.ps1 enforce WS_EX_NOACTIVATE, Mutex, -ParentPid watchdog & registerRoutes', async () => {
  const mjsPath = join(ROOT, 'sidecars/desktop_pet/desktop_pet.mjs');
  const ps1Path = join(ROOT, 'sidecars/desktop_pet/desktop_pet.ps1');
  assert.equal(existsSync(mjsPath), true, 'sidecars/desktop_pet/desktop_pet.mjs must exist');
  assert.equal(existsSync(ps1Path), true, 'sidecars/desktop_pet/desktop_pet.ps1 must exist');

  const ps1 = readFileSync(ps1Path, 'utf8');
  assert.match(ps1, /WS_EX_NOACTIVATE\s*=\s*0x08000000L?/i, 'desktop_pet.ps1 must set WS_EX_NOACTIVATE');
  assert.match(ps1, /Local\\DreamSkinDesktopPet/, 'desktop_pet.ps1 must enforce single-instance named Mutex');
  assert.match(ps1, /\[int\]\$ParentPid\s*=\s*0/, 'desktop_pet.ps1 must accept -ParentPid');
  assert.match(ps1, /1500/, 'desktop_pet.ps1 must poll parent PID with 1.5s watchdog');
  assert.doesNotMatch(ps1, /ZipZipPipe|pet-assets/i, 'desktop_pet.ps1 must not reference @ZipZipPipe pet-assets');

  const mod = await import(new URL('../sidecars/desktop_pet/desktop_pet.mjs', import.meta.url));
  assert.equal(typeof mod.createDesktopPet, 'function');
  assert.equal(typeof mod.registerRoutes, 'function');
  assert.equal(typeof mod.desktopPetTurnState, 'function');

  // Verify registerRoutes mounts /api/pet/desktop/* & spawns with -ParentPid and cleans up
  const spawnedCalls = [];
  let fakeProc = null;
  const routes = new Map();
  let onDispose = null;
  let visible = false;

  const regResult = mod.registerRoutes({
    route(method, path, handler) { routes.set(`${method} ${path}`, handler); },
    getConfig() { return { companions: { showDesktopPet: visible }, language: 'zh-CN' }; },
    updateConfig(patch) {
      if (patch?.companions && typeof patch.companions.showDesktopPet === 'boolean') {
        visible = patch.companions.showDesktopPet;
      }
      return { companions: { showDesktopPet: visible } };
    },
    onClose(fn) { onDispose = fn; },
    spawnChild(cmd, args, opts) {
      spawnedCalls.push({ cmd, args, opts });
      const proc = new EventEmitter();
      proc.stdin = new PassThrough();
      proc.stdout = new PassThrough();
      proc.stderr = new PassThrough();
      proc.killed = false;
      proc.kill = () => { proc.killed = true; proc.emit('close', 0); };
      fakeProc = proc;
      return proc;
    },
  });

  assert.ok(routes.has('POST /api/pet/desktop/toggle'));
  assert.ok(routes.has('GET /api/pet/desktop/status'));
  assert.ok(routes.has('POST /api/pet/desktop/state'));

  const toggleOn = await routes.get('POST /api/pet/desktop/toggle')({ enabled: true });
  assert.equal(toggleOn.body.enabled, true);
  assert.equal(toggleOn.body.running, true);
  assert.equal(spawnedCalls.length, 1);
  assert.ok(spawnedCalls[0].args.includes('-ParentPid'));
  assert.ok(spawnedCalls[0].args.includes(String(process.pid)));

  if (typeof onDispose === 'function') await onDispose();
  if (typeof regResult?.dispose === 'function') await regResult.dispose();
  assert.equal(fakeProc.killed, true, 'desktop pet child must be terminated on dispose');

  // Verify real service-registry.mjs integration with getV5Store/setV5Store + sendJson dispatch
  const { loadServiceRegistry } = await import(new URL('../src/core/service-registry.mjs', import.meta.url));
  let mockStore = { global: { language: 'zh-CN', companions: { showDesktopPet: false } } };
  const reg = await loadServiceRegistry({
    rootDir: ROOT,
    ctx: {
      getV5Store: () => mockStore,
      setV5Store: (next) => { mockStore = next; return mockStore; },
    },
  });
  assert.ok(reg.loaded.includes('desktop-pet'), 'service-registry must load desktop-pet');
  const statusRoute = reg.routes.find((r) => r.method === 'GET' && r.path === '/api/pet/desktop/status');
  assert.ok(statusRoute, 'service-registry must expose GET /api/pet/desktop/status');
  let sentStatus = null;
  let sentBody = null;
  await statusRoute.handler({ method: 'GET' }, {}, {
    readJsonBody: async () => ({}),
    sendJson: (s, p) => { sentStatus = s; sentBody = p; },
  });
  assert.equal(sentStatus, 200);
  assert.equal(sentBody?.ok, true);
  assert.equal(sentBody?.enabled, false);
});

test('optical-bundle.js & dsh-plugin optical-bundle.js parse cleanly, strip storage/URLs, and keep 73db54d lock', () => {
  const b1 = readRepoFile('src/prism/optical/optical-bundle.js');
  const b2 = readRepoFile('src/channels/dsh-plugin/lib/optical-bundle.js');
  assert.equal(b1, b2, 'optical-bundle.js and dsh-plugin/lib/optical-bundle.js must be identical');
  assert.doesNotThrow(() => new vm.Script(b1, { filename: 'optical-bundle.js' }));

  // Privacy & copyright audits
  assert.doesNotMatch(b1, /https?:\/\/(?!127\.0\.0\.1|localhost)/i, 'bundle must have zero external URLs');
  assert.doesNotMatch(b1, /document\.cookie|localStorage|sessionStorage|\.credentials\.yaml/i, 'bundle must have zero host storage/cookie access');
  assert.doesNotMatch(b1, /ZipZipPipe|OHHHHHHHO/i, 'bundle must not contain @ZipZipPipe assets');

  // Locked 73db54d symbols + M5 + M4 modules inside bundle
  for (const sym of [
    'autoTower', 'butterflyChase', 'teaBreak', 'peekabooHide', 'habitatVisit', 'miniParty',
    '__agPrismMascotBond', '__agPrismMascotWinterDecor', '__dreamSkinInputPet',
    '__dsMotionThemes9', '__dsCrystalPrismCore', '__dsModelGlyphCrystal', '__dsModelPickerEnhanced',
  ]) {
    assert.ok(b1.includes(sym), `bundle must contain ${sym}`);
  }
  const idxThemes = b1.indexOf('/* ===== module: motion-themes-9.js ===== */');
  const idxSlider = b1.indexOf('/* ===== module: effort-slider.js ===== */');
  assert.ok(idxThemes >= 0 && idxSlider > idxThemes, 'motion-themes-9.js must appear before effort-slider.js in bundle');

  // Execute bundle in fresh browser-like VM sandbox to confirm window.__dsMotionThemes9 exists
  const bundleSandbox = {
    performance, setTimeout, clearTimeout, setInterval, clearInterval,
    Math, Date, Number, String, Array, Object, Map, Set, WeakMap, WeakSet, Promise, Error, RegExp, JSON, console,
  };
  bundleSandbox.globalThis = bundleSandbox;
  bundleSandbox.window = bundleSandbox;
  vm.runInNewContext(b1, bundleSandbox, { filename: 'optical-bundle.js' });
  assert.ok(bundleSandbox.window.__dsMotionThemes9, 'window.__dsMotionThemes9 must be defined when optical-bundle.js executes');
  assert.ok(bundleSandbox.window.__dsCrystalPrismCore, 'window.__dsCrystalPrismCore must be defined');
  assert.ok(bundleSandbox.window.__dsModelGlyphCrystal, 'window.__dsModelGlyphCrystal must be defined');
  assert.ok(bundleSandbox.window.__dsModelPickerEnhanced, 'window.__dsModelPickerEnhanced must be defined');
});
