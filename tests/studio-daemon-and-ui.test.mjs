import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { startStudioDaemon } from '../src/studio-daemon.mjs';
import { buildStudioUi } from '../scripts/build-studio-ui.mjs';

async function fetchJson(baseUrl, path, { method = 'GET', token = '', body } = {}) {
  const headers = {};
  if (token) headers['X-Sidecar-Token'] = token;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  return { status: res.status, data: text ? JSON.parse(text) : {} };
}

test('studio daemon v5.0.0 migrates v4-store with backup, exposes v5Store + v4Store, unshackled 4 modes, micro catalog, and DSH active-micro.js', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-studio-v5-'));
  const v4Dir = join(tmp, 'v4');
  const v5Dir = join(tmp, 'v5');
  const fakeDshPluginsDir = join(tmp, 'dsh-plugin-packages');
  const prevEnv = process.env.DREAMSKIN_DSH_PLUGINS_DIR;
  process.env.DREAMSKIN_DSH_PLUGINS_DIR = fakeDshPluginsDir;
  mkdirSync(v4Dir, { recursive: true });
  mkdirSync(v5Dir, { recursive: true });
  mkdirSync(fakeDshPluginsDir, { recursive: true });

  // Seed legacy v4-store.json to verify v4-store.v4.bak.json backup & lossless migration
  writeFileSync(
    join(v4Dir, 'v4-store.json'),
    JSON.stringify({
      version: 4,
      global: { skinEnabled: true, skinMode: 'hybrid', activeWallpaperId: 'wp-v4-keep', glassOpacity: 0.68 },
      apps: { antigravity: { skinEnabled: false, inheritGlobal: false, overrides: { skinEnabled: false } } },
    }),
    'utf8',
  );

  const daemon = await startStudioDaemon({
    port: 0,
    dataDir: v4Dir,
    v5DataDir: v5Dir,
    legacyRoot: join(tmp, 'legacy'),
    skipV3Migration: true,
    skipStartupScan: true,
    disableDeferredScan: true,
    skipInitialAppsScan: true,
    autoPoll: false,
  });

  try {
    assert.equal(existsSync(join(v4Dir, 'v4-store.v4.bak.json')), true, 'v4-store.v4.bak.json backup must be created');
    assert.equal(existsSync(join(v5Dir, 'v5-store.json')), true, 'v5-store.json must be created');

    const base = `http://127.0.0.1:${daemon.port}`;
    const stateRes = await fetchJson(base, '/api/state', { token: daemon.token });
    assert.equal(stateRes.status, 200);
    assert.equal(stateRes.data.version, '5.0.0');
    assert.equal(stateRes.data.v5Store.version, 5);
    assert.equal(stateRes.data.v5Store.global.activeWallpaperId, 'wp-v4-keep');
    assert.equal(stateRes.data.v4Store.version, 4, 'read-only v4Store projection must stay compatible');
    assert.equal(stateRes.data.v4Store.global.activeWallpaperId, 'wp-v4-keep');
    assert.ok(
      stateRes.data.skinModes &&
      stateRes.data.skinModes.optical &&
      stateRes.data.skinModes.wallpaper &&
      stateRes.data.skinModes.hybrid &&
      stateRes.data.skinModes['codex-minimal'],
    );
    assert.ok(Array.isArray(stateRes.data.excludedHostFeatures) && stateRes.data.excludedHostFeatures.length >= 3);
    assert.equal(stateRes.data.apps.length, 14);
    assert.ok(stateRes.data.loadedServices.includes('dsh-micro-compiler'));

    // Verify /api/micro/catalog & /api/analytics/usage
    const microCat = await fetchJson(base, '/api/micro/catalog');
    assert.equal(microCat.status, 200);
    assert.equal(microCat.data.summary.total, 89);

    const usageRes = await fetchJson(base, '/api/analytics/usage?range=14d');
    assert.equal(usageRes.status, 200);
    assert.equal(usageRes.data.usage.historyDays, 182);

    // 1. Switch DSH to optical mode + custom micro slot via API
    const cfgRes = await fetchJson(base, '/api/apps/dsh/config', {
      method: 'POST',
      token: daemon.token,
      body: { skinMode: 'optical', companionStyle: 'neko', companionPosition: 'bottom-left' },
    });
    assert.equal(cfgRes.status, 200);
    assert.equal(cfgRes.data.effective.skinMode, 'optical');
    assert.equal(cfgRes.data.composition.effectiveModules.wallpaperLayer, false);
    assert.equal(cfgRes.data.composition.effectiveModules.pixelCompanion, true);

    // 2. Unshackled starter mode: wallpaper mode allows user to enable pixelCompanion + microMotion
    const freeRes = await fetchJson(base, '/api/apps/dsh/config', {
      method: 'POST',
      token: daemon.token,
      body: { skinMode: 'wallpaper', modules: { wallpaperLayer: true, glassLayer: true, pixelCompanion: true, microMotion: true } },
    });
    assert.equal(freeRes.status, 200);
    assert.equal(freeRes.data.composition.effectiveModules.pixelCompanion, true);
    assert.equal(freeRes.data.composition.effectiveModules.microMotion, true);

    // 3. Install & enable DSH native plugin via API (requires consent=true)
    const denyIns = await fetchJson(base, '/api/apps/dsh/plugin/install', {
      method: 'POST',
      token: daemon.token,
      body: { consent: false },
    });
    assert.equal(denyIns.status, 400);

    const okIns = await fetchJson(base, '/api/apps/dsh/plugin/install', {
      method: 'POST',
      token: daemon.token,
      body: { consent: true, enable: true },
    });
    assert.equal(okIns.status, 200);
    assert.equal(okIns.data.ok, true);
    assert.equal(okIns.data.installed, true);
    assert.equal(existsSync(join(fakeDshPluginsDir, 'dsh-plugin-dreamskin', 'lib', 'client.js')), true);

    const plugSt = await fetchJson(base, '/api/apps/dsh/plugin/status', { token: daemon.token });
    assert.equal(plugSt.status, 200);
    assert.equal(plugSt.data.installed, true);
    assert.equal(plugSt.data.enabled, true);

    // 4. Apply DSH without CDP port -> succeeds via dsh-plugin native channel and compiles active-micro.js!
    const applyRes = await fetchJson(base, '/api/apps/dsh/apply', {
      method: 'POST',
      token: daemon.token,
      body: {},
    });
    assert.equal(applyRes.status, 200);
    assert.equal(applyRes.data.ok, true);
    assert.equal(applyRes.data.via, 'dsh-plugin');

    const dshDataDir = join(tmp, 'legacy', 'dsh');
    assert.equal(existsSync(join(dshDataDir, 'active-micro.js')), true);
    const activeMicroSrc = readFileSync(join(dshDataDir, 'active-micro.js'), 'utf8');
    assert.match(activeMicroSrc, /__dreamSkinMicro/);
    assert.doesNotMatch(activeMicroSrc, /https?:\/\//i);

    // 5. Physical mutual exclusion: wallpaperLayer=false & glassLayer=true -> auto-disabled with conflict notice
    const mixRes = await fetchJson(base, '/api/apps/dsh/config', {
      method: 'POST',
      token: daemon.token,
      body: { skinMode: 'hybrid', modules: { wallpaperLayer: false, glassLayer: true, opticalFacet: true, pixelCompanion: true } },
    });
    assert.equal(mixRes.status, 200);
    assert.equal(mixRes.data.composition.effectiveModules.glassLayer, false);
    assert.ok(mixRes.data.composition.conflicts.some((c) => c.code === 'glass-without-wallpaper'));

    // 6. Restore DSH removes active skin via plugin channel
    const restRes = await fetchJson(base, '/api/apps/dsh/restore', {
      method: 'POST',
      token: daemon.token,
      body: {},
    });
    assert.equal(restRes.status, 200);
    assert.equal(restRes.data.ok, true);
  } finally {
    await daemon.close();
    if (prevEnv === undefined) delete process.env.DREAMSKIN_DSH_PLUGINS_DIR;
    else process.env.DREAMSKIN_DSH_PLUGINS_DIR = prevEnv;
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('Studio UI dist/index.html matches build-studio-ui.mjs output with 4 modes, 12 modules, 89 micro workshop, Liquid Glass, and 182d analytics', () => {
  const builtBefore = readFileSync(new URL('../src/studio-ui/dist/index.html', import.meta.url), 'utf8');
  const buildInfo = buildStudioUi();
  const builtAfter = readFileSync(buildInfo.distFile, 'utf8');
  assert.equal(builtBefore, builtAfter, 'committed dist/index.html must be up-to-date with build-studio-ui.mjs');

  assert.ok(builtAfter.length > 100000);
  assert.match(builtAfter, /纯黑曜光学/);
  assert.match(builtAfter, /纯梦境壁纸/);
  assert.match(builtAfter, /自由混搭/);
  assert.match(builtAfter, /Codex 极简昼夜纯净/);
  assert.match(builtAfter, /data-skin-mode/);
  assert.match(builtAfter, /data-module-toggle/);
  assert.match(builtAfter, /data-dsh-plugin-action/);
  assert.match(builtAfter, /89 微交互/);
  assert.match(builtAfter, /用量大屏/);
  assert.match(builtAfter, /--lg-blur/);
  assert.match(builtAfter, /coexist-yield/);
  assert.doesNotMatch(builtAfter, /<!-- PRISM_INLINE_STYLE -->|<!-- PRISM_INLINE_SCRIPT -->/);

  // Verify bindEvents() wires all 20 rendered controls/actions
  const appSrc = readFileSync(new URL('../src/studio-ui/app.mjs', import.meta.url), 'utf8');
  const bindIdx = appSrc.indexOf('function bindEvents(');
  assert.ok(bindIdx > 0);
  const bindBody = appSrc.slice(bindIdx);
  for (const token of [
    '#ds-app-enabled-toggle',
    'yield-to-conflict',
    'data-mascot-spec',
    'data-rim-tone',
    'random-wall',
    'step-next',
    '#ds-peek-raw-btn',
    'data-lib-src',
    '#ds-search',
    'data-install-dyn',
    'data-gallery-download',
    'scan-lib',
    'import-dsskin',
    'ds-dsskin-input',
    'reload-gallery',
    'import-url',
    'reset-canary',
    'enable-shortcut',
    'refresh-apps',
    'disable-shortcut',
  ]) {
    assert.ok(bindBody.includes(token), `bindEvents() must bind listener for ${token}`);
  }
});
