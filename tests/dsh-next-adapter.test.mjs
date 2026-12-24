import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { adapterById, validateAdapter } from '../src/core/adapters.mjs';
import { appRuntimeById } from '../src/core/app-runtime.mjs';
import { findExe, processesForApp } from '../src/core/app-process.mjs';
import {
  PLUGIN_FILES,
  PLUGIN_NAME,
  PLUGIN_TEMPLATE_DIR,
  buildPluginFiles,
  compileDshMicroScript,
  createDshPluginChannel,
  registerRoutes as registerDshRoutes,
  resolveDefaultDshPluginsDir,
  resolveDshDataDir,
  sanitizeDshPayload,
} from '../src/channels/dsh-plugin.mjs';
import { DEFAULT_LIQUID_GLASS } from '../src/prism/shared/schema.mjs';
import { apply as applyDshPlugin, readSkinState } from '../src/channels/dsh-plugin/lib/main.js';
import { applyGlisseAttributes, removeGlisseAttributes } from '../src/channels/dsh-plugin/lib/overlay.js';

test('DSH adapter validates cleanly with zero absolute paths, supports DSH NEXT & DSH Desktop, timeline anchors, and glisse anti-jank CSS', () => {
  const raw = adapterById('dsh');
  const errs = validateAdapter(raw, { dirName: 'dsh' });
  assert.deepEqual(errs, []);
  assert.ok(raw.discover.exeNames.includes('DSH NEXT.exe'));
  assert.ok(raw.discover.exeNames.includes('DSH Desktop.exe'));
  assert.ok(Array.isArray(raw.discover.uninstallDisplayNames));
  assert.ok(raw.discover.uninstallDisplayNames.includes('DSH NEXT'));
  assert.ok(raw.testedVersions.includes('2.0.24-next'));

  const profile = appRuntimeById('dsh');
  const pmText = JSON.stringify(profile.partsMap);
  assert.doesNotMatch(pmText, /qZBEgG_selected|fDq-QG_bubble/, 'hashed CSS module class names must be removed');
  assert.ok(profile.partsMap['chat.messages'].timeline, 'DSH parts-map must declare timeline anchor');
  assert.ok(profile.partsMap['app.topbar'].foot, 'DSH parts-map must declare foot anchor');
  assert.match(profile.extraCss, /--dsw-alias-bg-layer-1/);
  assert.match(profile.extraCss, /--dsw-alias-brand-primary/);
  assert.match(profile.extraCss, /--dsw-specific-sidebar-fill/, 'DSH extra.css must bridge real DSH NEXT sidebar token for full plugin parity');
  assert.match(profile.extraCss, /--dsw-alias-settings-card-fill/, 'DSH extra.css must bridge official settings/plugin card tokens');
  assert.match(profile.extraCss, /contain:\s*layout style/, 'DSH extra.css must isolate conversation scroll layout recalcs to prevent streaming lag');
  assert.match(profile.extraCss, /--lg-blur/, 'DSH extra.css must bridge glisse --lg-* tokens');
  assert.match(profile.extraCss, /--lg-glass:/, 'DSH extra.css must bridge aligned --lg-glass token');
  assert.match(profile.extraCss, /--lg-glass-dispersion:/, 'DSH extra.css must bridge aligned --lg-glass-dispersion token');
  assert.match(profile.extraCss, /--lg-rim-shine:/, 'DSH extra.css must bridge aligned --lg-rim-shine token');
  assert.match(profile.extraCss, /\[data-prism-refraction="off"\]/, 'DSH extra.css must bypass refraction filter when data-prism-refraction="off"');
  assert.match(profile.extraCss, /@media\s*\(prefers-reduced-transparency:\s*reduce\)/);
  assert.match(profile.extraCss, /@media\s*\(prefers-contrast:\s*more\)/);
  assert.match(profile.extraCss, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  assert.doesNotMatch(pmText, /pre:has\(/, 'DSH parts-map must avoid expensive pre:has() during long markdown streaming');
});

test('multi-exe and multi-uninstall discovery picks live DSH NEXT.exe over stale DSH Desktop 2.0.18 (Review Focus #3)', () => {
  const profile = appRuntimeById('dsh');
  const fakeEntries = [
    {
      displayName: 'DSH Desktop 2.0.18',
      installLocation: '',
      displayIcon: 'E:\\OldDSH\\uninstallerIcon.ico',
      uninstallString: '"E:\\OldDSH\\Uninstall DSH Desktop.exe"',
    },
    {
      displayName: 'DSH NEXT 2.0.24-next',
      installLocation: '',
      displayIcon: 'F:\\AI\\DSHDesktop\\uninstallerIcon.ico',
      uninstallString: '"F:\\AI\\DSHDesktop\\Uninstall DSH NEXT.exe" /currentuser',
    },
  ];
  const found = findExe(profile, [], {
    exists: (p) => String(p).toLowerCase() === 'f:\\ai\\dshdesktop\\dsh next.exe',
    queryUninstallEntries: () => fakeEntries,
  });
  assert.equal(found.toLowerCase(), 'f:\\ai\\dshdesktop\\dsh next.exe');

  const procs = processesForApp(
    [
      { name: 'DSH NEXT.exe', pid: 101, path: 'F:\\AI\\DSHDesktop\\DSH NEXT.exe', cmd: '"F:\\AI\\DSHDesktop\\DSH NEXT.exe"' },
      { name: 'DSH NEXT.exe', pid: 102, path: 'F:\\AI\\DSHDesktop\\DSH NEXT.exe', cmd: '"F:\\AI\\DSHDesktop\\DSH NEXT.exe" --type=renderer' },
    ],
    profile,
  );
  assert.equal(procs.length, 2);
  assert.equal(procs[0].isMain, true);
  assert.equal(procs[1].isMain, false);
});

test('resolveDefaultDshPluginsDir & resolveDshDataDir unify to DSH plugin-packages and %LOCALAPPDATA%\\DreamSkin\\dsh', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-dsh-home-'));
  try {
    const fakeAppData = join(tmp, 'Roaming');
    const fakeLocal = join(tmp, 'Local');
    const homeDir = join(tmp, 'dsh-home');
    mkdirSync(join(fakeAppData, 'DSH NEXT', 'home'), { recursive: true });
    writeFileSync(
      join(fakeAppData, 'DSH NEXT', 'home', 'desktop-next-last-home.json'),
      JSON.stringify({ home: homeDir }),
      'utf8',
    );
    const resolved = resolveDefaultDshPluginsDir({ env: { APPDATA: fakeAppData }, home: tmp });
    assert.equal(resolved, join(homeDir, 'plugin-packages'));

    const dshData = resolveDshDataDir({ env: { LOCALAPPDATA: fakeLocal }, home: tmp });
    assert.equal(dshData, join(fakeLocal, 'DreamSkin', 'dsh'));
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('dsh-plugin v5.0.0 installs cleanly, enforces quota deference & quotaSnapshot mirror, writes active-micro.js, serves /micro.js, and uninstalls cleanly', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-dsh-ch-'));
  try {
    const dataRoot = join(tmp, 'DreamSkin');
    const pluginsRoot = join(tmp, 'plugin-packages');
    mkdirSync(dataRoot, { recursive: true });
    mkdirSync(pluginsRoot, { recursive: true });
    // Sibling plugin must never be touched
    const siblingDir = join(pluginsRoot, 'dsh-quota-panel');
    mkdirSync(siblingDir, { recursive: true });
    writeFileSync(join(siblingDir, 'package.json'), '{"name":"dsh-quota-panel"}', 'utf8');

    const pkgTemplate = JSON.parse(readFileSync(join(PLUGIN_TEMPLATE_DIR, 'package.json'), 'utf8'));
    assert.equal(pkgTemplate.version, '5.0.0');
    assert.equal(pkgTemplate.dsh?.version, '5.0.0');

    const ch = createDshPluginChannel({
      dataDir: (id) => {
        const d = join(dataRoot, id);
        mkdirSync(d, { recursive: true });
        return d;
      },
      pluginsDir: () => pluginsRoot,
      version: () => '5.0.0',
    });
    const adapter = { id: 'dsh', name: 'DeepSeek Harness' };

    await assert.rejects(() => ch.install(adapter, { consent: false }), /明确同意/);
    assert.equal(existsSync(join(pluginsRoot, PLUGIN_NAME)), false);

    const ins = await ch.install(adapter, { consent: true });
    assert.equal(ins.installed, true);
    assert.ok(PLUGIN_FILES.includes('lib/client.js'));
    assert.equal(existsSync(join(pluginsRoot, PLUGIN_NAME, 'lib', 'client.js')), true);

    const pkg = JSON.parse(readFileSync(join(pluginsRoot, PLUGIN_NAME, 'package.json'), 'utf8'));
    assert.equal(pkg.version, '5.0.0');
    assert.equal(pkg.dsh?.id, PLUGIN_NAME);
    assert.equal(pkg.dsh?.client?.platform, 'web');
    assert.equal(pkg.dsh?.client?.immediately, true);

    await ch.setEnabled(adapter, true);
    await ch.launch(adapter, {
      layers: { vars: ':root{--prism-fg:#fff;}', parts: '[data-slot="sidebar"]{color:#fff;}', extra: '' },
      payload: {
        skinMode: 'optical',
        composition: { skinMode: 'optical', effectiveModules: { pixelCompanion: true, microMotion: true } },
        quotaSnapshot: { label: '5h 配额', remainingPct: 82, token: 'MUST_BE_STRIPPED' },
        activeItem: { mediaUrl: 'https://evil.example.com/bg.png', thumbUrl: 'http://127.0.0.1:9343/thumb.png' },
        cookie: 'SECRET_COOKIE',
      },
    });

    const dshDir = join(dataRoot, 'dsh');
    assert.equal(existsSync(join(dshDir, 'active-micro.js')), true);
    const writtenPayload = JSON.parse(readFileSync(join(dshDir, 'active-payload.json'), 'utf8'));
    assert.equal(writtenPayload.config.telemetry.showQuotaCapsule, false, 'DSH must default showQuotaCapsule to false to defer to dsh-quota-panel');
    assert.equal(writtenPayload.quotaSnapshot.remainingPct, 82);
    assert.equal(writtenPayload.quotaSnapshot.token, undefined, 'sensitive keys must be stripped from payload');
    assert.equal(writtenPayload.cookie, undefined);
    assert.equal(writtenPayload.activeItem.mediaUrl, '', 'external non-loopback URLs must be stripped');
    assert.equal(writtenPayload.activeItem.thumbUrl, 'http://127.0.0.1:9343/thumb.png');

    // Verify dynamic micro-compiler integration fallback vs compiled output
    const fakeCompiler = join(tmp, 'fake-compiler.mjs');
    writeFileSync(fakeCompiler, 'export function compileDshMicroFragment(cfg) { return "/* compiled:" + (cfg.slot || "ok") + " */"; }', 'utf8');
    const compiledMicro = await compileDshMicroScript({ slot: 'ink-switch' }, { compilerPath: fakeCompiler });
    assert.equal(compiledMicro, '/* compiled:ink-switch */');
    const fallbackMicro = await compileDshMicroScript({}, { compilerPath: join(tmp, 'nonexistent.mjs') });
    assert.match(fallbackMicro, /safe empty fallback/);

    const st = await ch.status(adapter);
    assert.equal(st.installed, true);
    assert.equal(st.enabled, true);
    assert.equal(st.skinActive, true);
    assert.ok(st.microBytes > 0);

    // Verify backend main.js serves index-inject, state (with payloadMtimeMs), optical.js, and micro.js
    const fakeEnv = { LOCALAPPDATA: join(tmp, 'local') };
    const fakeDshData = join(fakeEnv.LOCALAPPDATA, 'DreamSkin', 'dsh');
    mkdirSync(fakeDshData, { recursive: true });
    writeFileSync(join(fakeDshData, 'active-skin.css'), readFileSync(join(dshDir, 'active-skin.css'), 'utf8'));
    writeFileSync(join(fakeDshData, 'active-payload.json'), readFileSync(join(dshDir, 'active-payload.json'), 'utf8'));
    writeFileSync(join(fakeDshData, 'active-micro.js'), readFileSync(join(dshDir, 'active-micro.js'), 'utf8'));

    const loaded = readSkinState(fakeEnv);
    assert.equal(loaded.active, true);
    assert.equal(loaded.payload.skinMode, 'optical');
    assert.ok(loaded.payloadMtimeMs > 0);
    assert.equal(loaded.microAvailable, true);

    const injectedRows = [];
    const routes = new Map();
    const fakeCtx = {
      on(ev, cb) {
        if (ev === 'webserver/index-inject') cb(injectedRows);
        return () => {};
      },
      inject(_deps, cb) {
        cb({
          webserver: {
            addRoute(path, handler) {
              routes.set(path, handler);
              return () => {};
            },
          },
        });
      },
    };
    const dispose = applyDshPlugin(fakeCtx, { env: fakeEnv });
    assert.ok(injectedRows.length >= 2);
    assert.ok(routes.has('/dsh-plugin-dreamskin/state'));
    assert.ok(routes.has('/dsh-plugin-dreamskin/optical.js'));
    assert.ok(routes.has('/dsh-plugin-dreamskin/micro.js'));

    // Test GET & POST on /dsh-plugin-dreamskin/micro.js
    const microHandler = routes.get('/dsh-plugin-dreamskin/micro.js');
    let resHead = null;
    let resBody = '';
    microHandler(
      { method: 'GET', url: '/dsh-plugin-dreamskin/micro.js' },
      { writeHead(code, hdrs) { resHead = { code, hdrs }; }, end(body) { resBody = String(body || ''); } },
    );
    assert.equal(resHead.code, 200);
    assert.match(resHead.hdrs['content-type'], /javascript/);
    assert.ok(resBody.includes('dsh-plugin-dreamskin'));

    let postCode = 0;
    microHandler(
      { method: 'POST', url: '/dsh-plugin-dreamskin/micro.js' },
      { writeHead(code) { postCode = code; }, end() {} },
    );
    assert.equal(postCode, 405);
    dispose();

    // Disable removes skin + payload + micro files
    await ch.setEnabled(adapter, false);
    assert.equal(existsSync(join(dshDir, 'active-skin.css')), false);
    assert.equal(existsSync(join(dshDir, 'active-payload.json')), false);
    assert.equal(existsSync(join(dshDir, 'active-micro.js')), false);

    // Uninstall removes only our files and preserves sibling plugin
    const un = await ch.uninstall(adapter);
    assert.equal(un.installed, false);
    assert.equal(existsSync(join(pluginsRoot, PLUGIN_NAME)), false);
    assert.equal(existsSync(join(siblingDir, 'package.json')), true);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('overlay.js glisse helper aligns --lg-* variables with schema.mjs & liquid-glass.mjs and sets data-prism-refraction="off" during streaming/reduced modes', () => {
  const attrs = new Map();
  const props = new Map();
  const fakeDoc = {
    documentElement: {
      setAttribute(k, v) { attrs.set(k, v); },
      removeAttribute(k) { attrs.delete(k); },
      style: {
        setProperty(k, v) { props.set(k, v); },
        removeProperty(k) { props.delete(k); },
      },
    },
  };
  applyGlisseAttributes(
    fakeDoc,
    {
      appearance: {
        liquidGlass: {
          ...DEFAULT_LIQUID_GLASS,
          tint: 'rgba(20, 30, 40, 0.25)',
          blur: 22,
          bend: 0.6,
          depth: 0.4,
          dispersion: 0.5,
          zoom: 1.15,
          rimShine: 0.85,
          cornerShape: 'squircle',
          pressStretch: 'normal',
          refraction: 'auto',
        },
      },
      liquidGlass: { blur: 99 }, // appearance.liquidGlass must take precedence
    },
    { streaming: true },
  );
  assert.equal(attrs.get('data-prism-refraction'), 'off');
  assert.equal(props.get('--lg-glass'), 'rgba(20, 30, 40, 0.25)');
  assert.equal(props.get('--lg-blur'), '22px');
  assert.equal(props.get('--lg-glass-bend'), '0.6');
  assert.equal(props.get('--lg-glass-depth'), '0.4');
  assert.equal(props.get('--lg-glass-dispersion'), '0.5');
  assert.equal(props.get('--lg-glass-zoom'), '1.15');
  assert.equal(props.get('--lg-rim-shine'), '0.85');
  assert.equal(props.get('--lg-corner-shape'), 'squircle');
  assert.equal(props.get('--lg-press-stretch'), '1.018');

  applyGlisseAttributes(fakeDoc, { appearance: { liquidGlass: { refraction: 'auto', pressStretch: 'none' } } }, { streaming: false });
  assert.equal(attrs.has('data-prism-refraction'), false);
  assert.equal(props.get('--lg-press-stretch'), '1');

  removeGlisseAttributes(fakeDoc);
  assert.equal(props.has('--lg-blur'), false);
  assert.equal(props.has('--lg-glass'), false);
});

test('dsh-plugin client.js executes cleanly, reloads micro.js by payloadMtimeMs, aligns schema.mjs --lg-* tokens, and sets data-prism-refraction="off" while streaming', async () => {
  const files = buildPluginFiles('5.0.0');
  const appendedScripts = [];
  const rootAttrs = new Map();
  const rootProps = new Map();
  const fakeDoc = {
    hidden: false,
    head: {
      appendChild(el) {
        el.parentNode = this;
        if (el.tagName === 'SCRIPT') appendedScripts.push(el);
      },
      removeChild() {},
    },
    body: {
      appendChild(el) { el.parentNode = this; },
    },
    documentElement: {
      setAttribute(k, v) { rootAttrs.set(k, v); },
      removeAttribute(k) { rootAttrs.delete(k); },
      style: {
        setProperty(k, v) { rootProps.set(k, v); },
        removeProperty(k) { rootProps.delete(k); },
      },
    },
    getElementById(id) {
      return appendedScripts.find((s) => s.id === id) || null;
    },
    createElement(tag) {
      return { tagName: tag.toUpperCase(), style: { setProperty() {} }, setAttribute() {}, addEventListener() {} };
    },
    querySelector(sel) {
      if (sel.includes('data-streaming')) return { tagName: 'DIV' };
      return null;
    },
    querySelectorAll() { return []; },
    addEventListener() {},
    removeEventListener() {},
  };

  let loadedMod = null;
  const fakeWindow = {
    __ModuleLoader__: {
      load(def) { loadedMod = def.factory(() => null); },
    },
    addEventListener() {},
    removeEventListener() {},
  };
  const stateResp = {
    ok: true,
    active: true,
    mtimeMs: 1001,
    payloadMtimeMs: 2026,
    layers: { parts: 'body{}', vars: ':root{}', extra: '' },
    payload: {
      skinMode: 'hybrid',
      composition: { skinMode: 'hybrid', effectiveModules: { microMotion: true, opticalPalette: true } },
      config: {
        appearance: {
          liquidGlass: {
            ...DEFAULT_LIQUID_GLASS,
            blur: 18,
            tint: 'rgba(255, 255, 255, 0.18)',
            bend: 0.45,
            depth: 0.35,
            dispersion: 0.35,
            zoom: 1.0,
            rimShine: 0.72,
            cornerShape: 'squircle',
            pressStretch: 'normal',
            refraction: 'auto',
          },
        },
        microInteractions: { enabled: true },
      },
    },
  };
  const ctx = {
    window: fakeWindow,
    document: fakeDoc,
    fetch: async () => ({ ok: true, json: async () => stateResp }),
    setInterval: () => 1,
    clearInterval: () => {},
    setTimeout,
    Object,
    String,
    Number,
    Boolean,
    encodeURIComponent,
  };
  ctx.window.document = fakeDoc;
  vm.runInNewContext(files['lib/client.js'], ctx);
  assert.ok(loadedMod && typeof loadedMod.apply === 'function');
  const dispose = loadedMod.apply({});
  await new Promise((r) => setTimeout(r, 20));
  assert.ok(appendedScripts.some((s) => s.src === '/dsh-plugin-dreamskin/micro.js?v=2026'));
  assert.equal(rootAttrs.get('data-prism-refraction'), 'off');
  assert.equal(rootProps.get('--lg-glass'), 'rgba(255, 255, 255, 0.18)');
  assert.equal(rootProps.get('--lg-blur'), '18px');
  assert.equal(rootProps.get('--lg-glass-bend'), '0.45');
  assert.equal(rootProps.get('--lg-glass-depth'), '0.35');
  assert.equal(rootProps.get('--lg-glass-dispersion'), '0.35');
  assert.equal(rootProps.get('--lg-glass-zoom'), '1');
  assert.equal(rootProps.get('--lg-rim-shine'), '0.72');
  assert.equal(rootProps.get('--lg-corner-shape'), 'squircle');
  assert.equal(rootProps.get('--lg-press-stretch'), '1.018');
  dispose();

  // Verify dsh-plugin registerRoutes invokes helpers.sendJson(status, payload) cleanly
  const routes = [];
  registerDshRoutes({ addRoute(m, p, h) { routes.push({ m, p, h }); } });
  const mirrorRoute = routes.find((r) => r.p === '/api/dsh/mirror');
  assert.ok(mirrorRoute);
  let sentMirror = null;
  await mirrorRoute.h({}, {}, { sendJson(code, body) { sentMirror = { code, body }; } });
  assert.equal(sentMirror?.code, 200);
  assert.equal(sentMirror?.body?.ok, true);
});

test('dsh-plugin template and channel enforce hard privacy/security boundaries and valid client.js syntax (Review Focus #4)', () => {
  const files = buildPluginFiles('5.0.0');
  assert.ok(files['lib/client.js']);
  assert.doesNotThrow(() => new vm.Script(files['lib/client.js'], { filename: 'dsh-plugin/lib/client.js' }));
  assert.match(files['lib/client.js'], /__ModuleLoader__/);

  for (const [rel, content] of Object.entries(files)) {
    assert.doesNotMatch(content, /https?:\/\/(?!127\.0\.0\.1|localhost)/i, `${rel} must not contain external URLs`);
    assert.doesNotMatch(content, /document\.cookie|localStorage|sessionStorage|\.credentials\.yaml/i, `${rel} must not access cookies/storage/credentials`);
  }
  assert.ok(existsSync(join(PLUGIN_TEMPLATE_DIR, 'lib', 'client.js')));

  const sanitized = sanitizeDshPayload({
    token: 'bad',
    config: { telemetry: { showQuotaCapsule: undefined } },
    activeItem: { mediaUrl: 'https://remote.example.com/a.mp4' },
  });
  assert.equal(sanitized.token, undefined);
  assert.equal(sanitized.config.telemetry.showQuotaCapsule, false);
  assert.equal(sanitized.activeItem.mediaUrl, '');
});
