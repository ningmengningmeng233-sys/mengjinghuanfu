import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer, request as httpRequest } from 'node:http';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  unlinkSync,
  utimesSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { startStudioDaemon } from '../src/studio-daemon.mjs';
import { deployReleaseToTargets } from '../scripts/deploy-local.mjs';
import { captureFingerprint, closeReadonlyDb, createReadonlySqlitePool, querySqliteReadonly } from '../src/analytics/sqlite-readonly.mjs';
import { createMultiAppGuardian } from '../src/core/multi-app-guardian.mjs';
import { createAntigravityCdpController } from '../src/prism/cdp/antigravity-cdp.mjs';
import { DatabaseSync } from 'node:sqlite';
import { buildRhineBrowserRuntimeIife } from '../src/prism/rhine/rhine-theme-engine.mjs';
import { buildClientSkinPayload, getHostSkinScript } from '../src/prism/host/index.mjs';
import { MODE_PRESET_MODULES } from '../src/prism/shared/skin-modes.mjs';

const require = createRequire(import.meta.url);

function loadPlaywrightAndChrome() {
  let pw = null;
  const pwCandidates = [
    process.env.PLAYWRIGHT_PATH,
    'playwright',
    join(process.env.LOCALAPPDATA || '', 'Programs', 'Python', 'Python312', 'Lib', 'site-packages', 'playwright', 'driver', 'package'),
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
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ].filter(Boolean);
  const executablePath = chromeCandidates.find((p) => existsSync(p)) || undefined;
  return { pw, executablePath };
}

async function httpJson(baseUrl, path, { method = 'GET', body, token = '' } = {}) {
  const headers = {};
  if (token) headers['X-Sidecar-Token'] = token;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = { raw: text }; }
  return { status: res.status, data };
}

test('R5 (P0): tracked scripts/verify-release.mjs replaces .lemon static import for clean-checkout reproducibility', async () => {
  const modPath = resolve('scripts/verify-release.mjs');
  assert.equal(existsSync(modPath), true, 'scripts/verify-release.mjs must exist as a tracked module');

  const batch5TestSrc = readFileSync(resolve('tests/stability-batch5-deploy-and-smoke.test.mjs'), 'utf8');
  assert.doesNotMatch(batch5TestSrc, /\.\.\/\.lemon\//, 'batch5 test must not statically import ignored .lemon/e2e-verify.mjs');

  const mod = await import(pathToFileURL(modPath).href);
  assert.equal(typeof mod.verifyDshSkinMode, 'function');
  assert.equal(typeof mod.resolveVerifyAgyDirs, 'function');
  assert.equal(typeof mod.verifyDualAgyPluginConsistency, 'function');
  assert.deepEqual([...mod.VALID_SKIN_MODES], ['optical', 'wallpaper', 'hybrid', 'codex-minimal', 'rhine-lab', 'art-canvas']);
});

test('R1 (P0): failed store write (500) must not pollute in-memory v5Store or leak into subsequent unrelated saves', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-r1-'));
  const mediaDir = join(tmp, 'v4');
  const v5Dir = join(tmp, 'v5');
  const legacyDir = join(tmp, 'legacy');
  mkdirSync(mediaDir, { recursive: true });
  mkdirSync(v5Dir, { recursive: true });
  mkdirSync(legacyDir, { recursive: true });

  let daemon = await startStudioDaemon({
    port: 0,
    dataDir: mediaDir,
    v5DataDir: v5Dir,
    legacyRoot: legacyDir,
    skipV3Migration: true,
    skipV4Migration: true,
    skipStartupScan: true,
    disableDeferredScan: true,
    skipInitialAppsScan: true,
    autoPoll: false,
    isolateDshDir: true,
  });

  let baseUrl = `http://127.0.0.1:${daemon.port}`;
  let token = daemon.token;
  const storeFile = join(v5Dir, 'v5-store.json');

  try {
    // Seed Codex=ocean and Zcode=life
    let r = await httpJson(baseUrl, '/api/apps/codex/config', {
      method: 'POST',
      token,
      body: { skinMode: 'rhine-lab', rhine: { enabled: true, accent: 'ocean' } },
    });
    assert.equal(r.status, 200);
    r = await httpJson(baseUrl, '/api/apps/zcode/config', {
      method: 'POST',
      token,
      body: { skinMode: 'rhine-lab', rhine: { enabled: true, accent: 'life' } },
    });
    assert.equal(r.status, 200);

    const cases = [
      {
        name: '/api/apps/codex/config',
        path: '/api/apps/codex/config',
        body: { rhine: { accent: 'crimson' } },
      },
      {
        name: '/api/v5/config appId+patch',
        path: '/api/v5/config',
        body: { appId: 'codex', patch: { rhine: { accent: 'crimson' } } },
      },
      {
        name: '/api/sync zcode->codex',
        path: '/api/sync',
        body: { from: 'zcode', targets: ['codex'] },
      },
    ];

    for (const c of cases) {
      // Make v5-store.json non-replaceable via read-only attribute (Windows EPERM) or dir lock
      chmodSync(storeFile, 0o444);
      let failRes;
      try {
        failRes = await httpJson(baseUrl, c.path, { method: 'POST', token, body: c.body });
      } finally {
        chmodSync(storeFile, 0o666);
      }

      assert.equal(failRes.status, 500, `${c.name} must return 500 when disk write fails`);

      // Check in-memory GET immediately after 500
      const memAfterFail = await httpJson(baseUrl, '/api/v5/config', { token });
      assert.equal(memAfterFail.data?.v5Store?.apps?.codex?.overrides?.rhine?.accent, 'ocean', `${c.name}: in-memory v5Store polluted after 500`);

      // Check disk file intact and no leftover .tmp files
      const diskAfterFail = JSON.parse(readFileSync(storeFile, 'utf8'));
      assert.equal(diskAfterFail.apps?.codex?.overrides?.rhine?.accent, 'ocean', `${c.name}: disk file corrupted after 500`);
      const leftovers = readdirSync(v5Dir).filter((f) => f.includes('.tmp.'));
      assert.deepEqual(leftovers, [], `${c.name}: leftover temp file after failed write`);

      // Now save an unrelated app (Cherry)
      const cherryRes = await httpJson(baseUrl, '/api/apps/cherry/config', {
        method: 'POST',
        token,
        body: { rhine: { base: 'neutral' } },
      });
      assert.equal(cherryRes.status, 200);

      const diskAfterCherry = JSON.parse(readFileSync(storeFile, 'utf8'));
      assert.equal(
        diskAfterCherry.apps?.codex?.overrides?.rhine?.accent,
        'ocean',
        `${c.name}: subsequent unrelated save wrote previous failed value into disk`,
      );

      // Restart daemon on the same v5Dir and confirm GET /api/v5/config still reads 'ocean'
      await daemon.close();
      daemon = await startStudioDaemon({
        port: 0,
        dataDir: mediaDir,
        v5DataDir: v5Dir,
        legacyRoot: legacyDir,
        skipV3Migration: true,
        skipV4Migration: true,
        skipStartupScan: true,
        disableDeferredScan: true,
        skipInitialAppsScan: true,
        autoPoll: false,
        isolateDshDir: true,
      });
      baseUrl = `http://127.0.0.1:${daemon.port}`;
      token = daemon.token;
      const rebootAfterFail = await httpJson(baseUrl, '/api/v5/config', { token });
      assert.equal(rebootAfterFail.status, 200);
      assert.equal(
        rebootAfterFail.data?.v5Store?.apps?.codex?.overrides?.rhine?.accent,
        'ocean',
        `${c.name}: restarted daemon read polluted value after 500`,
      );
    }
  } finally {
    try { chmodSync(storeFile, 0o666); } catch {}
    await daemon.close();
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('R1b (P0): remaining v5Store write routes (/api/config, /api/v5/presets/import, /api/i18n/override, /apply, /restore, /restore-all) roll back cleanly on 500', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-r1b-'));
  const mediaDir = join(tmp, 'v4');
  const v5Dir = join(tmp, 'v5');
  const legacyDir = join(tmp, 'legacy');
  mkdirSync(mediaDir, { recursive: true });
  mkdirSync(v5Dir, { recursive: true });
  mkdirSync(legacyDir, { recursive: true });

  let daemon = await startStudioDaemon({
    port: 0,
    dataDir: mediaDir,
    v5DataDir: v5Dir,
    legacyRoot: legacyDir,
    skipV3Migration: true,
    skipV4Migration: true,
    skipStartupScan: true,
    disableDeferredScan: true,
    skipInitialAppsScan: true,
    autoPoll: false,
    isolateDshDir: true,
  });
  let baseUrl = `http://127.0.0.1:${daemon.port}`;
  let token = daemon.token;
  const storeFile = join(v5Dir, 'v5-store.json');
  const i18nFile = join(v5Dir, 'i18n.override.json');

  try {
    // Seed baseline global, i18n override, and app states
    assert.equal((await httpJson(baseUrl, '/api/config', { method: 'POST', token, body: { colorScheme: 'prism-default', glassBlur: 8 } })).status, 200);
    assert.equal((await httpJson(baseUrl, '/api/i18n/override', { method: 'POST', token, body: { key: 'InitKey', value: 'InitialValue' } })).status, 200);
    assert.equal((await httpJson(baseUrl, '/api/apps/codex/config', { method: 'POST', token, body: { skinEnabled: false, skinMode: 'rhine-lab', rhine: { accent: 'ocean' } } })).status, 200);
    assert.equal((await httpJson(baseUrl, '/api/apps/zcode/config', { method: 'POST', token, body: { skinEnabled: true, skinMode: 'rhine-lab', rhine: { accent: 'life' } } })).status, 200);

    const exported = await httpJson(baseUrl, '/api/v5/presets/export', { method: 'POST', token, body: { name: 'Tokyo Test' } });
    assert.equal(exported.status, 200);
    const tokyoPreset = structuredClone(exported.data.preset);
    tokyoPreset.config.colorScheme = 'tokyo-night';
    tokyoPreset.config.glassBlur = 21;

    // 1. POST /api/config 500 -> memory, disk, and restarted daemon keep prism-default / 8
    chmodSync(storeFile, 0o444);
    let failCfg;
    try {
      failCfg = await httpJson(baseUrl, '/api/config', { method: 'POST', token, body: { colorScheme: 'tokyo-night', glassBlur: 22 } });
    } finally {
      chmodSync(storeFile, 0o666);
    }
    assert.equal(failCfg.status, 500, 'POST /api/config must return 500 when v5-store.json fails');
    let mem = await httpJson(baseUrl, '/api/v5/config', { token });
    assert.equal(mem.data?.v5Store?.global?.colorScheme, 'prism-default');
    assert.equal(mem.data?.v5Store?.global?.glassBlur, 8);
    assert.equal(JSON.parse(readFileSync(storeFile, 'utf8')).global?.colorScheme, 'prism-default');
    await daemon.close();
    daemon = await startStudioDaemon({
      port: 0,
      dataDir: mediaDir,
      v5DataDir: v5Dir,
      legacyRoot: legacyDir,
      skipV3Migration: true,
      skipV4Migration: true,
      skipStartupScan: true,
      disableDeferredScan: true,
      skipInitialAppsScan: true,
      autoPoll: false,
      isolateDshDir: true,
    });
    baseUrl = `http://127.0.0.1:${daemon.port}`;
    token = daemon.token;
    mem = await httpJson(baseUrl, '/api/v5/config', { token });
    assert.equal(mem.data?.v5Store?.global?.colorScheme, 'prism-default', 'POST /api/config 500 polluted restarted daemon');

    // 2. POST /api/v5/presets/import 500 -> must return 500 (not 400) and keep original global config
    chmodSync(storeFile, 0o444);
    let failImport;
    try {
      failImport = await httpJson(baseUrl, '/api/v5/presets/import', { method: 'POST', token, body: { preset: tokyoPreset, apply: true } });
    } finally {
      chmodSync(storeFile, 0o666);
    }
    assert.equal(failImport.status, 500, `POST /api/v5/presets/import must return 500 on store write failure, got ${failImport.status}`);
    mem = await httpJson(baseUrl, '/api/v5/config', { token });
    assert.equal(mem.data?.v5Store?.global?.colorScheme, 'prism-default');
    assert.equal(JSON.parse(readFileSync(storeFile, 'utf8')).global?.colorScheme, 'prism-default');

    // 3a. POST /api/i18n/override when v5-store.json fails -> 500, neither store nor i18n file updated
    chmodSync(storeFile, 0o444);
    let failI18nStore;
    try {
      failI18nStore = await httpJson(baseUrl, '/api/i18n/override', { method: 'POST', token, body: { key: 'FailStoreKey', value: 'BAD' } });
    } finally {
      chmodSync(storeFile, 0o666);
    }
    assert.equal(failI18nStore.status, 500);
    mem = await httpJson(baseUrl, '/api/v5/config', { token });
    assert.equal(mem.data?.v5Store?.global?.i18nOverrides?.FailStoreKey, undefined);
    assert.equal(JSON.parse(readFileSync(storeFile, 'utf8')).global?.i18nOverrides?.FailStoreKey, undefined);
    assert.equal(JSON.parse(readFileSync(i18nFile, 'utf8')).overrides?.FailStoreKey, undefined);

    // 3b. POST /api/i18n/override when i18n.override.json fails -> 500, MUST NOT leave half-committed v5Store
    chmodSync(i18nFile, 0o444);
    let failI18nFile;
    try {
      failI18nFile = await httpJson(baseUrl, '/api/i18n/override', { method: 'POST', token, body: { key: 'FailI18nKey', value: 'HALF_COMMIT' } });
    } finally {
      chmodSync(i18nFile, 0o666);
    }
    assert.equal(failI18nFile.status, 500);
    mem = await httpJson(baseUrl, '/api/v5/config', { token });
    assert.equal(mem.data?.v5Store?.global?.i18nOverrides?.FailI18nKey, undefined, 'failed i18n file write must NOT leave FailI18nKey in in-memory v5Store');
    assert.equal(JSON.parse(readFileSync(storeFile, 'utf8')).global?.i18nOverrides?.FailI18nKey, undefined, 'failed i18n file write must NOT leave FailI18nKey in v5-store.json');
    assert.equal(JSON.parse(readFileSync(i18nFile, 'utf8')).overrides?.InitKey, 'InitialValue');
    assert.equal(JSON.parse(readFileSync(i18nFile, 'utf8')).overrides?.FailI18nKey, undefined);

    // 4. POST /api/apps/codex/apply { enable: true } 500 -> skinEnabled stays false
    chmodSync(storeFile, 0o444);
    let failApply;
    try {
      failApply = await httpJson(baseUrl, '/api/apps/codex/apply', { method: 'POST', token, body: { enable: true } });
    } finally {
      chmodSync(storeFile, 0o666);
    }
    assert.equal(failApply.status, 500);
    mem = await httpJson(baseUrl, '/api/v5/config', { token });
    assert.equal(mem.data?.v5Store?.apps?.codex?.skinEnabled, false);
    assert.equal(JSON.parse(readFileSync(storeFile, 'utf8')).apps?.codex?.skinEnabled, false);

    // 5. POST /api/apps/codex/restore & POST /api/restore-all 500 -> skinEnabled stays true
    assert.equal((await httpJson(baseUrl, '/api/apps/codex/config', { method: 'POST', token, body: { skinEnabled: true } })).status, 200);
    chmodSync(storeFile, 0o444);
    let failRestore;
    try {
      failRestore = await httpJson(baseUrl, '/api/apps/codex/restore', { method: 'POST', token, body: {} });
    } finally {
      chmodSync(storeFile, 0o666);
    }
    assert.equal(failRestore.status, 500);
    mem = await httpJson(baseUrl, '/api/v5/config', { token });
    assert.equal(mem.data?.v5Store?.apps?.codex?.skinEnabled, true);
    assert.equal(JSON.parse(readFileSync(storeFile, 'utf8')).apps?.codex?.skinEnabled, true);

    chmodSync(storeFile, 0o444);
    let failRestoreAll;
    try {
      failRestoreAll = await httpJson(baseUrl, '/api/restore-all', { method: 'POST', token, body: {} });
    } finally {
      chmodSync(storeFile, 0o666);
    }
    assert.equal(failRestoreAll.status, 500);
    mem = await httpJson(baseUrl, '/api/v5/config', { token });
    assert.equal(mem.data?.v5Store?.apps?.codex?.skinEnabled, true);
    assert.equal(mem.data?.v5Store?.apps?.zcode?.skinEnabled, true);
    assert.equal(JSON.parse(readFileSync(storeFile, 'utf8')).apps?.codex?.skinEnabled, true);
    assert.equal(JSON.parse(readFileSync(storeFile, 'utf8')).apps?.zcode?.skinEnabled, true);
  } finally {
    try { chmodSync(storeFile, 0o666); } catch {}
    try { chmodSync(i18nFile, 0o666); } catch {}
    await daemon.close();
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('R1c (P0): saved-ok but apply/restore-failed returns HTTP 200 { ok:false, saved:true, applyFailed:true } with original fields intact', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-r1c-'));
  const mediaDir = join(tmp, 'v4');
  const v5Dir = join(tmp, 'v5');
  const legacyDir = join(tmp, 'legacy');
  mkdirSync(mediaDir, { recursive: true });
  mkdirSync(v5Dir, { recursive: true });
  mkdirSync(legacyDir, { recursive: true });

  // Local mock CDP server: /json/version succeeds -> /json/list returns 500 so guardian.applyApp & restoreApp throw
  const mockCdp = createServer((req, res) => {
    if (req.url === '/json/version') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ Browser: 'Mock/1.0' }));
      return;
    }
    res.writeHead(500, { 'Content-Type': 'text/plain' });
    res.end('simulated cdp list failure');
  });
  await new Promise((r) => mockCdp.listen(0, '127.0.0.1', r));
  const mockPort = mockCdp.address().port;

  writeFileSync(
    join(mediaDir, 'apps-status-cache.json'),
    JSON.stringify({ updatedAt: new Date().toISOString(), apps: [{ id: 'codex', debugPort: mockPort }] }),
    'utf8',
  );

  const daemon = await startStudioDaemon({
    port: 0,
    dataDir: mediaDir,
    v5DataDir: v5Dir,
    legacyRoot: legacyDir,
    skipV3Migration: true,
    skipV4Migration: true,
    skipStartupScan: true,
    disableDeferredScan: true,
    skipInitialAppsScan: true,
    autoPoll: false,
    isolateDshDir: true,
  });
  const baseUrl = `http://127.0.0.1:${daemon.port}`;
  const token = daemon.token;
  const storeFile = join(v5Dir, 'v5-store.json');
  const engineCfgFile = join(mediaDir, 'config.json');

  try {
    // Ensure mediaDir/config.json is initialized, then replace it with a directory to force engine.updateConfig EPERM
    assert.equal((await httpJson(baseUrl, '/api/config', { method: 'POST', token, body: { colorScheme: 'prism-default', glassBlur: 8 } })).status, 200);
    const exported = await httpJson(baseUrl, '/api/v5/presets/export', { method: 'POST', token, body: { name: 'Nord/Tokyo' } });
    const tokyoPreset = structuredClone(exported.data.preset);
    tokyoPreset.config.colorScheme = 'tokyo-night';

    rmSync(engineCfgFile, { force: true });
    mkdirSync(engineCfgFile, { recursive: true });

    // 1. /api/v5/config: v5-store.json writes ok, engine.updateConfig fails -> HTTP 200 { ok:false, saved:true, applyFailed:true, v5Store, v4Store }
    const rV5 = await httpJson(baseUrl, '/api/v5/config', { method: 'POST', token, body: { global: { colorScheme: 'nord' } } });
    assert.equal(rV5.status, 200, `/api/v5/config must return 200 when v5Store saved but apply failed: ${JSON.stringify(rV5)}`);
    assert.equal(rV5.data?.ok, false);
    assert.equal(rV5.data?.saved, true);
    assert.equal(rV5.data?.applyFailed, true);
    assert.equal(rV5.data?.v5Store?.global?.colorScheme, 'nord');
    assert.ok(rV5.data?.v4Store, 'must preserve v4Store field');
    assert.equal(JSON.parse(readFileSync(storeFile, 'utf8')).global?.colorScheme, 'nord');

    // 2. /api/config: v5-store.json writes ok, engine.updateConfig fails -> HTTP 200 { ok:false, saved:true, applyFailed:true, global, focus }
    const rGlobal = await httpJson(baseUrl, '/api/config', { method: 'POST', token, body: { glassBlur: 19 } });
    assert.equal(rGlobal.status, 200, `/api/config must return 200 when v5Store saved but apply failed: ${JSON.stringify(rGlobal)}`);
    assert.equal(rGlobal.data?.ok, false);
    assert.equal(rGlobal.data?.saved, true);
    assert.equal(rGlobal.data?.applyFailed, true);
    assert.equal(rGlobal.data?.global?.glassBlur, 19);
    assert.ok(rGlobal.data?.focus, 'must preserve focus field');
    assert.equal(JSON.parse(readFileSync(storeFile, 'utf8')).global?.glassBlur, 19);

    // 3. /api/v5/presets/import: v5-store.json writes ok, engine.updateConfig fails -> HTTP 200 { ok:false, saved:true, applyFailed:true, imported, v5Store }
    const rImp = await httpJson(baseUrl, '/api/v5/presets/import', { method: 'POST', token, body: { preset: tokyoPreset, apply: true } });
    assert.equal(rImp.status, 200, `/api/v5/presets/import must return 200 when v5Store saved but apply failed: ${JSON.stringify(rImp)}`);
    assert.equal(rImp.data?.ok, false);
    assert.equal(rImp.data?.saved, true);
    assert.equal(rImp.data?.applyFailed, true);
    assert.equal(rImp.data?.imported?.ok, true);
    assert.equal(rImp.data?.v5Store?.global?.colorScheme, 'tokyo-night');
    assert.equal(JSON.parse(readFileSync(storeFile, 'utf8')).global?.colorScheme, 'tokyo-night');

    // Restore engine config path before guardian apply/restore tests
    rmSync(engineCfgFile, { recursive: true, force: true });

    // 4. /api/apps/codex/apply { enable: true } -> v5Store saved true, guardian.applyApp throws -> HTTP 200 { ok:false, saved:true, applyFailed:true, entry }
    assert.equal((await httpJson(baseUrl, '/api/apps/codex/config', { method: 'POST', token, body: { skinEnabled: false } })).status, 200);
    const rAppApply = await httpJson(baseUrl, '/api/apps/codex/apply', { method: 'POST', token, body: { enable: true } });
    assert.equal(rAppApply.status, 200, `/api/apps/codex/apply must return 200 when v5Store saved but apply throws: ${JSON.stringify(rAppApply)}`);
    assert.equal(rAppApply.data?.ok, false);
    assert.equal(rAppApply.data?.saved, true);
    assert.equal(rAppApply.data?.applyFailed, true);
    assert.equal(rAppApply.data?.entry?.skinEnabled, true, 'must preserve entry field');
    assert.equal(JSON.parse(readFileSync(storeFile, 'utf8')).apps?.codex?.skinEnabled, true);

    // 5. /api/apps/codex/restore -> v5Store saved false, guardian.restoreApp throws -> HTTP 200 { ok:false, saved:true, applyFailed:true, entry }
    const rAppRestore = await httpJson(baseUrl, '/api/apps/codex/restore', { method: 'POST', token, body: {} });
    assert.equal(rAppRestore.status, 200, `/api/apps/codex/restore must return 200 when v5Store saved but restore throws: ${JSON.stringify(rAppRestore)}`);
    assert.equal(rAppRestore.data?.ok, false);
    assert.equal(rAppRestore.data?.saved, true);
    assert.equal(rAppRestore.data?.applyFailed, true);
    assert.equal(rAppRestore.data?.entry?.skinEnabled, false, 'must preserve entry field');
    assert.equal(JSON.parse(readFileSync(storeFile, 'utf8')).apps?.codex?.skinEnabled, false);

    // 6. /api/restore-all -> v5Store saved false, guardian.restoreApp throws -> HTTP 200 { ok:false, saved:true, applyFailed:true, results }
    assert.equal((await httpJson(baseUrl, '/api/apps/codex/config', { method: 'POST', token, body: { skinEnabled: true } })).status, 200);
    const rRestoreAll = await httpJson(baseUrl, '/api/restore-all', { method: 'POST', token, body: {} });
    assert.equal(rRestoreAll.status, 200, `/api/restore-all must return 200 when v5Store saved but restore throws: ${JSON.stringify(rRestoreAll)}`);
    assert.equal(rRestoreAll.data?.ok, false);
    assert.equal(rRestoreAll.data?.saved, true);
    assert.equal(rRestoreAll.data?.applyFailed, true);
    assert.ok(Array.isArray(rRestoreAll.data?.results), 'must preserve results array');
    assert.equal(JSON.parse(readFileSync(storeFile, 'utf8')).apps?.codex?.skinEnabled, false);
  } finally {
    try { rmSync(engineCfgFile, { recursive: true, force: true }); } catch {}
    await daemon.close();
    await new Promise((r) => mockCdp.close(() => r()));
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('R1d (P0): concurrent queued writes where first fails (500) and queued second succeeds (200) do not pollute or drop second write', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-r1d-'));
  const mediaDir = join(tmp, 'v4');
  const v5Dir = join(tmp, 'v5');
  const legacyDir = join(tmp, 'legacy');
  mkdirSync(mediaDir, { recursive: true });
  mkdirSync(v5Dir, { recursive: true });
  mkdirSync(legacyDir, { recursive: true });

  const daemon = await startStudioDaemon({
    port: 0,
    dataDir: mediaDir,
    v5DataDir: v5Dir,
    legacyRoot: legacyDir,
    skipV3Migration: true,
    skipV4Migration: true,
    skipStartupScan: true,
    disableDeferredScan: true,
    skipInitialAppsScan: true,
    autoPoll: false,
    isolateDshDir: true,
  });
  const baseUrl = `http://127.0.0.1:${daemon.port}`;
  const token = daemon.token;
  const storeFile = join(v5Dir, 'v5-store.json');
  const i18nFile = join(v5Dir, 'i18n.override.json');

  try {
    assert.equal((await httpJson(baseUrl, '/api/i18n/override', { method: 'POST', token, body: { key: 'KeepKey', value: 'KeepVal' } })).status, 200);
    assert.equal((await httpJson(baseUrl, '/api/apps/codex/config', { method: 'POST', token, body: { skinMode: 'rhine-lab', rhine: { enabled: true, accent: 'ocean' } } })).status, 200);

    // Part 1: Same-tick Promise.all queued behind storeWriteChain (req1 fails 500 on i18nFile, req2 succeeds 200 on v5-store.json)
    chmodSync(i18nFile, 0o444);
    let r1;
    let r2;
    try {
      [r1, r2] = await Promise.all([
        httpJson(baseUrl, '/api/i18n/override', { method: 'POST', token, body: { key: 'ConcurrentBadKey', value: 'BAD' } }),
        httpJson(baseUrl, '/api/apps/codex/config', { method: 'POST', token, body: { rhine: { accent: 'life' } } }),
      ]);
    } finally {
      chmodSync(i18nFile, 0o666);
    }
    assert.equal(r1.status, 500, 'first concurrent write must fail 500');
    assert.equal(r2.status, 200, 'queued second concurrent write must succeed 200 without chain poisoning');
    const disk1 = JSON.parse(readFileSync(storeFile, 'utf8'));
    assert.equal(disk1.apps?.codex?.overrides?.rhine?.accent, 'life');
    assert.equal(disk1.global?.i18nOverrides?.ConcurrentBadKey, undefined, 'failed first request leaked into second write');

    // Part 2: Concurrent HTTP connections where req1 fails 500 on locked v5-store.json, then unlock lets in-flight req2 commit 200 cleanly
    chmodSync(storeFile, 0o444);
    let req1Res = null;
    const req2SocketPromise = new Promise((resolvePromise, rejectPromise) => {
      const req2 = httpRequest(
        {
          host: '127.0.0.1',
          port: daemon.port,
          path: '/api/apps/cherry/config',
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Sidecar-Token': token },
        },
        (res) => {
          const chunks = [];
          res.on('data', (c) => chunks.push(c));
          res.on('end', () => {
            try {
              resolvePromise({ status: res.statusCode, data: JSON.parse(Buffer.concat(chunks).toString('utf8')) });
            } catch (e) {
              rejectPromise(e);
            }
          });
        },
      );
      req2.on('error', rejectPromise);
      req2.write('{"rhine":');
      httpJson(baseUrl, '/api/apps/codex/config', { method: 'POST', token, body: { rhine: { accent: 'crimson' } } })
        .then((res1) => {
          req1Res = res1;
          chmodSync(storeFile, 0o666);
          req2.end('{"base":"neutral"}}');
        })
        .catch((err) => {
          try { chmodSync(storeFile, 0o666); } catch {}
          req2.destroy(err);
          rejectPromise(err);
        });
    });
    const res2 = await req2SocketPromise;
    assert.equal(req1Res?.status, 500);
    assert.equal(res2.status, 200);
    const memFinal = await httpJson(baseUrl, '/api/v5/config', { token });
    const diskFinal = JSON.parse(readFileSync(storeFile, 'utf8'));
    assert.equal(memFinal.data?.v5Store?.apps?.codex?.overrides?.rhine?.accent, 'life');
    assert.equal(diskFinal.apps?.codex?.overrides?.rhine?.accent, 'life');
    assert.equal(diskFinal.apps?.cherry?.overrides?.rhine?.base, 'neutral');
  } finally {
    try { chmodSync(storeFile, 0o666); } catch {}
    try { chmodSync(i18nFile, 0o666); } catch {}
    await daemon.close();
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('R1e (P0): Studio UI surfaces saved+applyFailed (HTTP 200) and rolls back on 500 across v5/config, presets/import, and apps/apply', async () => {
  const { pw, executablePath } = loadPlaywrightAndChrome();
  assert.ok(pw, 'Playwright required for R1e browser test');
  const html = readFileSync(resolve('src/studio-ui/dist/index.html'), 'utf8');
  const browser = await pw.chromium.launch({ executablePath });
  try {
    const page = await browser.newPage({ viewport: { width: 520, height: 850 }, serviceWorkers: 'block' });
    page.setDefaultTimeout(6000);
    const readToastNow = () => page.evaluate(() => document.getElementById('ds-toast')?.textContent || '');
    const readPillNow = () => page.evaluate(() => document.getElementById('ds-save-status-pill')?.textContent || '');
    let stateCalls = 0;
    let failMode = 'apply-failed'; // 'apply-failed' | 'write-500'
    let serverStore = {
      version: 5,
      global: { skinMode: 'rhine-lab', themeMode: 'light', rhine: { enabled: true, accent: 'life' } },
      apps: {
        antigravity: { skinEnabled: true, inheritGlobal: false, overrides: { skinMode: 'rhine-lab', rhine: { enabled: true, accent: 'life' } } },
      },
    };

    await page.route('**/*', async (route) => {
      const { pathname, origin } = new URL(route.request().url());
      if (origin !== 'http://studio.test') return route.abort();
      if (pathname === '/') return route.fulfill({ contentType: 'text/html', body: html });
      if (pathname === '/preload.js') return route.fulfill({ contentType: 'text/javascript', body: '' });
      if (pathname.includes('/icon')) return route.fulfill({ status: 404 });
      if (pathname === '/api/state') {
        stateCalls += 1;
        return route.fulfill({
          json: {
            apps: [{ id: 'antigravity', name: 'Antigravity', installed: true, skinEnabled: true }],
            items: [],
            v5Store: serverStore,
          },
        });
      }
      if (pathname === '/api/v5/config' && route.request().method() === 'POST') {
        if (failMode === 'write-500') {
          return route.fulfill({ status: 500, json: { ok: false, error: 'disk write 500' } });
        }
        return route.fulfill({
          status: 200,
          json: {
            ok: false,
            saved: true,
            applyFailed: true,
            error: 'engine config locked',
            v5Store: serverStore,
            v4Store: { version: 4, global: serverStore.global, apps: serverStore.apps },
          },
        });
      }
      if (pathname === '/api/v5/presets/import' && route.request().method() === 'POST') {
        return route.fulfill({
          status: 200,
          json: {
            ok: false,
            saved: true,
            applyFailed: true,
            error: 'preset apply locked',
            imported: { ok: true, config: serverStore.global },
            v5Store: serverStore,
          },
        });
      }
      if (pathname === '/api/apps/antigravity/config' && route.request().method() === 'POST') {
        if (failMode === 'write-500') {
          return route.fulfill({ status: 500, json: { ok: false, error: 'app config write 500' } });
        }
        const body = route.request().postDataJSON();
        if (body?.rhine?.accent) serverStore.apps.antigravity.overrides.rhine.accent = body.rhine.accent;
        return route.fulfill({ json: { ok: true, appId: 'antigravity', entry: serverStore.apps.antigravity } });
      }
      if (pathname === '/api/apps/antigravity/apply' && route.request().method() === 'POST') {
        return route.fulfill({
          status: 200,
          json: { ok: false, saved: true, applyFailed: true, appId: 'antigravity', error: 'cdp apply failed' },
        });
      }
      return route.fulfill({ json: { ok: true } });
    });

    await page.goto('http://studio.test/');
    await page.locator('[data-rhine-prop="accent"][data-rhine-val="ocean"]').waitFor();

    // 1. /api/v5/config returns 200 { ok:false, saved:true, applyFailed:true } -> toast must NOT swallow error and must call loadState()
    const callsBeforeV5 = stateCalls;
    await page.locator('.prism-adv-drawer > summary').click();
    await page.waitForSelector('.prism-adv-drawer .ds-adv-body[data-adv-hydrated="1"]', { state: 'attached' });
    await page.locator('[data-lg-prop="glassMaterial"][data-lg-val="classic-frost"]').click();
    await page.waitForTimeout(220);
    const v5Toast = await readToastNow();
    assert.match(v5Toast, /已保存.*应用.*失败|应用.*失败/, `patchGlobalV5 must warn on applyFailed, got toast: ${JSON.stringify(v5Toast)}`);
    assert.ok(stateCalls > callsBeforeV5, `patchGlobalV5 applyFailed must trigger loadState(), calls=${stateCalls} vs ${callsBeforeV5}`);

    // 2. /api/v5/presets/import returns 200 { ok:false, saved:true, applyFailed:true } -> must NOT falsely say 成功/已应用 and must call loadState()
    const callsBeforePreset = stateCalls;
    await page.locator('#ds-preset-input').setInputFiles({
      name: 'test.dreamskin-preset.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify({ schema: 'dreamskin-prism-preset/v5', config: { colorScheme: 'rhine-warm' } })),
    });
    await page.waitForTimeout(220);
    const presetToast = await readToastNow();
    assert.doesNotMatch(presetToast, /已导入 v5 预设并应用/, `preset import applyFailed must NOT falsely report applied: ${presetToast}`);
    assert.match(presetToast, /已保存.*应用.*失败|应用.*失败/, `preset import must warn on applyFailed, got: ${presetToast}`);
    assert.ok(stateCalls > callsBeforePreset, 'preset import applyFailed must trigger loadState()');

    // 3. /api/apps/antigravity/apply returns 200 { ok:false, saved:true, applyFailed:true } -> flushAppPatchQueue & applyAppNow warn and sync state
    const callsBeforeAppQueue = stateCalls;
    await page.locator('[data-rhine-prop="accent"][data-rhine-val="ocean"]').click();
    await page.waitForTimeout(250);
    const appQueueToast = await readToastNow();
    const appQueuePill = await readPillNow();
    assert.match(appQueueToast, /已保存.*失败/, `flushAppPatchQueue applyFailed toast: ${appQueueToast}`);
    assert.match(appQueuePill, /应用失败/, `flushAppPatchQueue pill must reflect apply failure, got: ${appQueuePill}`);
    assert.ok(stateCalls > callsBeforeAppQueue, 'flushAppPatchQueue applyFailed must call loadState()');

    const callsBeforeApplyCur = stateCalls;
    await page.locator('[data-action="apply-cur"]').click();
    await page.waitForTimeout(220);
    const applyCurToast = await readToastNow();
    assert.match(applyCurToast, /已保存.*失败/, `applyAppNow applyFailed toast: ${applyCurToast}`);
    assert.ok(stateCalls > callsBeforeApplyCur, 'applyAppNow applyFailed must call loadState()');

    // 4. 500 write failure on /api/apps/antigravity/config -> rolls back optimistic draft and prompts failure
    failMode = 'write-500';
    await page.locator('[data-rhine-prop="accent"][data-rhine-val="crimson"]').click();
    await page.waitForTimeout(250);
    const writeErrToast = await readToastNow();
    const writeErrPill = await readPillNow();
    const crimsonActive = await page.locator('[data-rhine-prop="accent"][data-rhine-val="crimson"]').evaluate((el) => el.classList.contains('active'));
    const oceanActive = await page.locator('[data-rhine-prop="accent"][data-rhine-val="ocean"]').evaluate((el) => el.classList.contains('active'));
    assert.match(writeErrToast, /保存失败/, `500 toast must report save failure, got: ${writeErrToast}`);
    assert.match(writeErrPill, /保存失败已恢复/, `500 pill must report rollback, got: ${writeErrPill}`);
    assert.equal(crimsonActive, false, 'failed 500 accent draft must roll back');
    assert.equal(oceanActive, true, 'last confirmed accent ocean must remain active after 500 rollback');
  } finally {
    await browser.close();
  }
});

test('R7 (P1): clicking sync right after clicking a color waits for pending/in-flight source save and aborts if save fails', async () => {
  const { pw, executablePath } = loadPlaywrightAndChrome();
  assert.ok(pw, 'Playwright must be available for R7 real browser test');
  const html = readFileSync(resolve('src/studio-ui/dist/index.html'), 'utf8');
  const browser = await pw.chromium.launch({ executablePath });
  try {
    const page = await browser.newPage({ viewport: { width: 520, height: 850 }, serviceWorkers: 'block' });
    const apps = [
      { id: 'antigravity', name: 'Antigravity', installed: true, skinEnabled: true },
      { id: 'cherry', name: 'Cherry Studio', installed: true, skinEnabled: true },
    ];
    let serverStore = {
      version: 5,
      global: { skinMode: 'rhine-lab', themeMode: 'light', rhine: { enabled: true, accent: 'life' } },
      apps: {
        antigravity: { skinEnabled: true, inheritGlobal: false, overrides: { skinMode: 'rhine-lab', rhine: { enabled: true, accent: 'life' } } },
        cherry: { skinEnabled: true, inheritGlobal: false, overrides: { skinMode: 'rhine-lab', rhine: { enabled: true, accent: 'crimson' } } },
      },
    };
    const events = [];
    let failNextConfig = false;
    let configDelayMs = 360;

    await page.route('**/*', async (route) => {
      const url = new URL(route.request().url());
      const { pathname, origin } = url;
      if (origin !== 'http://studio.test') return route.abort();
      if (pathname === '/') return route.fulfill({ contentType: 'text/html', body: html });
      if (pathname === '/preload.js') return route.fulfill({ contentType: 'text/javascript', body: '' });
      if (pathname.includes('/icon')) return route.fulfill({ status: 404 });
      if (pathname === '/api/state') {
        return route.fulfill({ json: { apps, items: [], v5Store: serverStore } });
      }
      if (pathname === '/api/apps/antigravity/config' && route.request().method() === 'POST') {
        const body = route.request().postDataJSON();
        events.push({ kind: 'config-start', accent: body?.rhine?.accent });
        await new Promise((r) => setTimeout(r, configDelayMs));
        if (failNextConfig) {
          events.push({ kind: 'config-500' });
          return route.fulfill({ status: 500, json: { ok: false, error: 'simulated disk fail' } });
        }
        if (body?.rhine?.accent) {
          serverStore.apps.antigravity.overrides.rhine.accent = body.rhine.accent;
        }
        events.push({ kind: 'config-200', accent: serverStore.apps.antigravity.overrides.rhine.accent });
        return route.fulfill({ json: { ok: true, appId: 'antigravity', entry: serverStore.apps.antigravity } });
      }
      if (pathname === '/api/apps/antigravity/apply' && route.request().method() === 'POST') {
        return route.fulfill({ json: { ok: true, appId: 'antigravity', applied: true } });
      }
      if (pathname === '/api/sync' && route.request().method() === 'POST') {
        const body = route.request().postDataJSON();
        const srcAccent = serverStore.apps[body.from]?.overrides?.rhine?.accent;
        serverStore.apps.cherry.overrides.rhine.accent = srcAccent;
        events.push({ kind: 'sync-200', from: body.from, copiedAccent: srcAccent });
        return route.fulfill({ json: { ok: true, from: body.from, syncedApps: ['cherry'], skippedApps: [], failedApps: [], summary: { synced: 1, skipped: 0, failed: 0 } } });
      }
      return route.fulfill({ json: { ok: true } });
    });

    await page.goto('http://studio.test/');
    await page.locator('[data-rhine-prop="accent"][data-rhine-val="ocean"]').waitFor();

    // Case 1: Click ocean, wait 95ms (during 360ms in-flight config), click sync-all, switch to cherry while waiting
    await page.locator('[data-rhine-prop="accent"][data-rhine-val="ocean"]').click();
    await page.waitForTimeout(95);
    await page.locator('[data-action="sync-all"]').click();
    await page.locator('[data-app-id="cherry"]').click();
    await page.waitForTimeout(700);

    const cfg200Idx = events.findIndex((e) => e.kind === 'config-200' && e.accent === 'ocean');
    const sync200Idx = events.findIndex((e) => e.kind === 'sync-200');
    assert.ok(cfg200Idx >= 0, `expected config-200 ocean, got ${JSON.stringify(events)}`);
    assert.ok(sync200Idx > cfg200Idx, `sync must happen AFTER config-200 completes, got ${JSON.stringify(events)}`);
    assert.equal(events[sync200Idx].from, 'antigravity', 'Case 1 /api/sync must keep from === antigravity after switching UI to cherry');
    assert.equal(serverStore.apps.cherry.overrides.rhine.accent, 'ocean', 'Cherry must receive new color ocean, not stale life');
    const cherryOceanActive = await page.locator('[data-rhine-prop="accent"][data-rhine-val="ocean"]').evaluate((el) => el.classList.contains('active') && el.getAttribute('aria-pressed') === 'true');
    assert.equal(cherryOceanActive, true, 'Cherry UI page must visually activate ocean after sync + loadState');

    // Case 2: Within 55ms debounce window -> click life then immediately click sync-all (0ms gap)
    await page.locator('[data-app-id="antigravity"]').click();
    await page.locator('[data-rhine-prop="accent"][data-rhine-val="life"]').waitFor();
    events.length = 0;
    configDelayMs = 120;
    await page.locator('[data-rhine-prop="accent"][data-rhine-val="life"]').click();
    await page.locator('[data-action="sync-all"]').click();
    await page.waitForTimeout(450);
    const sync2Evt = events.find((e) => e.kind === 'sync-200');
    assert.equal(sync2Evt?.from, 'antigravity', 'Case 2 /api/sync must have from === antigravity');
    assert.equal(serverStore.apps.cherry.overrides.rhine.accent, 'life', 'sync within 55ms debounce must flush & copy life');

    // Case 3: Save fails (500) -> sync must abort, show retry toast, and then retry save -> sync succeeds
    events.length = 0;
    failNextConfig = true;
    configDelayMs = 80;
    await page.locator('[data-rhine-prop="accent"][data-rhine-val="crimson"]').click();
    await page.locator('[data-action="sync-all"]').click();
    await page.waitForTimeout(400);
    assert.equal(events.some((e) => e.kind === 'sync-200'), false, `sync must abort when source save fails: ${JSON.stringify(events)}`);
    assert.equal(serverStore.apps.cherry.overrides.rhine.accent, 'life');
    const abortToast = (await page.locator('#ds-toast').textContent().catch(() => '')) || '';
    assert.match(abortToast, /保存失败/, `aborted sync toast must state save failure: ${abortToast}`);
    assert.match(abortToast, /重试/, `aborted sync toast must instruct retry: ${abortToast}`);

    // Recover: clear 500 failure, re-click crimson -> 200 -> click sync-all -> cherry receives crimson
    events.length = 0;
    failNextConfig = false;
    configDelayMs = 60;
    await page.locator('[data-rhine-prop="accent"][data-rhine-val="crimson"]').click();
    await page.waitForTimeout(300);
    assert.ok(events.some((e) => e.kind === 'config-200' && e.accent === 'crimson'), `retry save must succeed 200: ${JSON.stringify(events)}`);
    await page.locator('[data-action="sync-all"]').click();
    await page.waitForTimeout(400);
    const retrySyncEvt = events.find((e) => e.kind === 'sync-200');
    assert.equal(retrySyncEvt?.from, 'antigravity', 'retry /api/sync must have from === antigravity');
    assert.equal(retrySyncEvt?.copiedAccent, 'crimson', 'retry sync must copy crimson');
    assert.equal(serverStore.apps.cherry.overrides.rhine.accent, 'crimson');
    await page.locator('[data-app-id="cherry"]').click();
    await page.locator('[data-rhine-prop="accent"][data-rhine-val="crimson"]').waitFor();
    const cherryCrimsonActive = await page.locator('[data-rhine-prop="accent"][data-rhine-val="crimson"]').evaluate((el) => el.classList.contains('active'));
    assert.equal(cherryCrimsonActive, true, 'Cherry UI must activate crimson after recovery sync');
  } finally {
    await browser.close();
  }
});

test('R4 (P0): when rollback itself fails with persistent EPERM, old backup is preserved intact and can be retried after unlock', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-r4-'));
  const t1 = join(tmp, 'target-1', 'dreamskin-prism');
  const t2 = join(tmp, 'target-2', 'dreamskin-prism');
  const preservedToClean = [];

  function seedOld(dir, marker) {
    mkdirSync(join(dir, 'src'), { recursive: true });
    writeFileSync(join(dir, 'plugin.json'), JSON.stringify({ name: 'dreamskin-prism', version: '4.1.0', marker }), 'utf8');
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'dreamskin-prism', version: '4.1.0', marker }), 'utf8');
    writeFileSync(join(dir, 'keep-old.txt'), `old-${marker}`, 'utf8');
  }

  try {
    seedOld(t1, 'T1-OLD');
    seedOld(t2, 'T2-OLD');
    const origT1Plugin = readFileSync(join(t1, 'plugin.json'), 'utf8');

    let lockT1Plugin = true;
    let caughtErr = null;
    try {
      await deployReleaseToTargets({
        sourceRoot: process.cwd(),
        targets: [t1, t2],
        hooks: {
          afterTargetSwap({ index }) {
            if (index === 1) {
              throw new Error('simulated second-target post-swap failure');
            }
          },
          beforeRestoreEntry({ targetDir, entry }) {
            if (lockT1Plugin && targetDir === resolve(t1) && entry === 'plugin.json') {
              const err = new Error('EPERM: persistent simulated lock on plugin.json');
              err.code = 'EPERM';
              throw err;
            }
          },
        },
      });
    } catch (err) {
      caughtErr = err;
    }

    assert.ok(caughtErr, 'deployment must fail when target 2 fails');
    assert.match(caughtErr.message, /preserved recoverable backups/i);
    assert.ok(Array.isArray(caughtErr.rollbackResults), 'error must include rollbackResults');
    const t2Rb = caughtErr.rollbackResults.find((r) => r.targetDir === resolve(t2));
    const t1Rb = caughtErr.rollbackResults.find((r) => r.targetDir === resolve(t1));
    assert.equal(t2Rb?.rolledBack, true, 'target 2 rollback must succeed');
    assert.equal(t1Rb?.rolledBack, false, 'target 1 rollback must report failure under persistent EPERM');

    // R4 core requirement: backup for failed target 1 MUST be preserved intact on disk and reported
    assert.ok(Array.isArray(caughtErr.preservedBackups) && caughtErr.preservedBackups.length === 1, 'must expose preservedBackups for unverified rollback');
    const kept = caughtErr.preservedBackups[0];
    preservedToClean.push(kept.backupDir);
    assert.equal(kept.targetDir, resolve(t1));
    assert.equal(existsSync(kept.backupDir), true, 'backupDir for failed rollback MUST NOT be deleted in finally');
    assert.equal(readFileSync(join(kept.backupDir, 'plugin.json'), 'utf8'), origT1Plugin, 'preserved backup plugin.json must match exact prior version');
    assert.equal(readFileSync(join(kept.backupDir, 'keep-old.txt'), 'utf8'), 'old-T1-OLD');

    // Target 2 succeeded and verified rollback -> its backup should be cleaned up and files restored
    assert.equal(t2Rb.restoreVerified, true);
    assert.equal(readFileSync(join(t2, 'keep-old.txt'), 'utf8'), 'old-T2-OLD');

    // First retry while lock STILL active -> fails again and STILL preserves backupDir
    const mod = await import('../scripts/deploy-local.mjs');
    assert.equal(typeof mod.retryRestoreFromBackup, 'function', 'deploy-local.mjs must export retryRestoreFromBackup');
    await assert.rejects(
      () => mod.retryRestoreFromBackup({
        targetDir: kept.targetDir,
        backupDir: kept.backupDir,
        existedBefore: kept.existedBefore,
        removeBackupOnVerified: true,
        hooks: {
          beforeRestoreEntry({ entry }) {
            if (entry === 'plugin.json') {
              const e = new Error('EPERM: still locked');
              e.code = 'EPERM';
              throw e;
            }
          },
        },
      }),
      /EPERM/,
    );
    assert.equal(existsSync(kept.backupDir), true, 'second failed retry must still keep backupDir intact');

    // Unlock t1/plugin.json and retry restoration -> succeeds, verifies byte-for-byte, and removes backup
    lockT1Plugin = false;
    const retryRes = await mod.retryRestoreFromBackup({
      targetDir: kept.targetDir,
      backupDir: kept.backupDir,
      existedBefore: kept.existedBefore,
      removeBackupOnVerified: true,
    });
    assert.equal(retryRes.ok, true);
    assert.equal(retryRes.restoreVerified, true);
    assert.equal(readFileSync(join(t1, 'plugin.json'), 'utf8'), origT1Plugin);
    assert.equal(readFileSync(join(t1, 'keep-old.txt'), 'utf8'), 'old-T1-OLD');
    assert.equal(existsSync(kept.backupDir), false, 'backupDir should be removed once retry restore is verified');
  } finally {
    try { chmodSync(join(t1, 'plugin.json'), 0o666); } catch {}
    for (const d of preservedToClean) {
      try { rmSync(d, { recursive: true, force: true }); } catch {}
    }
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('R4b (P0): dual-target simultaneous rollback failure preserves both backups, and restoring t1 never deletes t2 backup', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-r4b-'));
  const t1 = join(tmp, 'target-1', 'dreamskin-prism');
  const t2 = join(tmp, 'target-2', 'dreamskin-prism');
  const preservedToClean = [];

  function seedOld(dir, marker) {
    mkdirSync(join(dir, 'src'), { recursive: true });
    writeFileSync(join(dir, 'plugin.json'), JSON.stringify({ name: 'dreamskin-prism', version: '4.1.0', marker }), 'utf8');
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'dreamskin-prism', version: '4.1.0', marker }), 'utf8');
    writeFileSync(join(dir, 'keep-old.txt'), `old-${marker}`, 'utf8');
  }

  try {
    seedOld(t1, 'T1-OLD');
    seedOld(t2, 'T2-OLD');
    const origT1Plugin = readFileSync(join(t1, 'plugin.json'), 'utf8');
    const origT2Plugin = readFileSync(join(t2, 'plugin.json'), 'utf8');

    let caughtErr = null;
    try {
      await deployReleaseToTargets({
        sourceRoot: process.cwd(),
        targets: [t1, t2],
        hooks: {
          afterTargetSwap({ index }) {
            if (index === 1) {
              throw new Error('simulated post-swap failure after both targets swapped');
            }
          },
          beforeRestoreEntry({ targetDir, entry }) {
            if ((targetDir === resolve(t1) || targetDir === resolve(t2)) && entry === 'plugin.json') {
              const err = new Error(`EPERM: persistent simulated lock on ${targetDir}/plugin.json`);
              err.code = 'EPERM';
              throw err;
            }
          },
        },
      });
    } catch (err) {
      caughtErr = err;
    }

    assert.ok(caughtErr, 'deployment must fail when target 2 post-swap throws');
    assert.ok(Array.isArray(caughtErr.preservedBackups) && caughtErr.preservedBackups.length === 2, `both backups must be preserved, got: ${JSON.stringify(caughtErr.preservedBackups)}`);

    const keptT1 = caughtErr.preservedBackups.find((b) => b.targetDir === resolve(t1));
    const keptT2 = caughtErr.preservedBackups.find((b) => b.targetDir === resolve(t2));
    assert.ok(keptT1?.backupDir && keptT2?.backupDir, 'both t1 and t2 preservedBackups entries must exist');
    assert.notEqual(keptT1.backupDir, keptT2.backupDir, 't1 and t2 backupDir paths must be distinct');
    preservedToClean.push(keptT1.backupDir, keptT2.backupDir);

    assert.ok(
      caughtErr.message.includes(`${keptT1.targetDir} <= ${keptT1.backupDir}`),
      `error message must expose t1 targetDir <= backupDir: ${caughtErr.message}`,
    );
    assert.ok(
      caughtErr.message.includes(`${keptT2.targetDir} <= ${keptT2.backupDir}`),
      `error message must expose t2 targetDir <= backupDir: ${caughtErr.message}`,
    );
    assert.equal(existsSync(keptT1.backupDir), true, 't1 backupDir must stay intact after finally');
    assert.equal(existsSync(keptT2.backupDir), true, 't2 backupDir must stay intact after finally');
    assert.equal(readFileSync(join(keptT1.backupDir, 'plugin.json'), 'utf8'), origT1Plugin);
    assert.equal(readFileSync(join(keptT2.backupDir, 'plugin.json'), 'utf8'), origT2Plugin);

    // Restore t1 with removeBackupOnVerified: true -> t1 restored & its backup deleted, t2 backup MUST remain untouched
    const mod = await import('../scripts/deploy-local.mjs');
    const r1 = await mod.retryRestoreFromBackup({
      targetDir: keptT1.targetDir,
      backupDir: keptT1.backupDir,
      existedBefore: keptT1.existedBefore,
      removeBackupOnVerified: true,
    });
    assert.equal(r1.ok, true);
    assert.equal(r1.restoreVerified, true);
    assert.equal(r1.backupRemoved, true);
    assert.equal(readFileSync(join(t1, 'plugin.json'), 'utf8'), origT1Plugin);
    assert.equal(readFileSync(join(t1, 'keep-old.txt'), 'utf8'), 'old-T1-OLD');
    assert.equal(existsSync(keptT1.backupDir), false, 't1 backupDir should be removed after verified restore');
    assert.equal(existsSync(keptT2.backupDir), true, 'restoring t1 MUST NOT delete un-restored t2 backupDir');

    // Retry t2 while STILL locked -> must reject and keep t2 backup intact
    await assert.rejects(
      () => mod.retryRestoreFromBackup({
        targetDir: keptT2.targetDir,
        backupDir: keptT2.backupDir,
        existedBefore: keptT2.existedBefore,
        removeBackupOnVerified: true,
        hooks: {
          beforeRestoreEntry({ entry }) {
            if (entry === 'plugin.json') {
              const e = new Error('EPERM: t2 still locked');
              e.code = 'EPERM';
              throw e;
            }
          },
        },
      }),
      /EPERM/,
    );
    assert.equal(existsSync(keptT2.backupDir), true, 'failed retry on t2 must NOT delete t2 backupDir');

    // Unlock t2 and retry restore -> succeeds byte-for-byte and removes t2 backup
    const r2 = await mod.retryRestoreFromBackup({
      targetDir: keptT2.targetDir,
      backupDir: keptT2.backupDir,
      existedBefore: keptT2.existedBefore,
      removeBackupOnVerified: true,
    });
    assert.equal(r2.ok, true);
    assert.equal(r2.restoreVerified, true);
    assert.equal(r2.backupRemoved, true);
    assert.equal(readFileSync(join(t2, 'plugin.json'), 'utf8'), origT2Plugin);
    assert.equal(readFileSync(join(t2, 'keep-old.txt'), 'utf8'), 'old-T2-OLD');
    assert.equal(existsSync(keptT2.backupDir), false, 't2 backupDir should be removed once verified');
  } finally {
    for (const d of preservedToClean) {
      try { rmSync(d, { recursive: true, force: true }); } catch {}
    }
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('R4c (P0, Windows): real OS file-handle lock (FileShare.Read) + child-process CWD lock on stale subdir trigger rollback preservation & recover after unlock', { skip: process.platform !== 'win32' }, async () => {
  async function spawnPsHold(psCommand, cwd) {
    const child = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', psCommand], {
      cwd,
      stdio: ['pipe', 'pipe', 'pipe'],
      windowsHide: true,
    });
    await new Promise((resolveLock, rejectLock) => {
      const timer = setTimeout(() => rejectLock(new Error('powershell lock helper timeout')), 8000);
      let buf = '';
      child.stdout.setEncoding('utf8');
      child.stdout.on('data', (chunk) => {
        buf += chunk;
        if (buf.includes('LOCKED')) {
          clearTimeout(timer);
          resolveLock();
        }
      });
      child.once('error', (err) => {
        clearTimeout(timer);
        rejectLock(err);
      });
      child.once('exit', (code) => {
        if (!buf.includes('LOCKED')) {
          clearTimeout(timer);
          rejectLock(new Error(`powershell lock helper exited early (${code})`));
        }
      });
    });
    return async () => {
      try { child.stdin.end('\n'); } catch {}
      await new Promise((resolveExit) => {
        const killer = setTimeout(() => {
          try { child.kill('SIGKILL'); } catch {}
          resolveExit();
        }, 2000);
        child.once('exit', () => {
          clearTimeout(killer);
          resolveExit();
        });
      });
    };
  }

  const tmp = mkdtempSync(join(tmpdir(), 'ds-r4c-'));
  const t1 = join(tmp, 'target-1', 'dreamskin-prism');
  const t2 = join(tmp, 'target-2', 'dreamskin-prism');
  const preservedToClean = [];
  let releaseFileLock = null;
  let releaseDirLock = null;

  function seedOld(dir, marker) {
    mkdirSync(join(dir, 'src'), { recursive: true });
    writeFileSync(join(dir, 'plugin.json'), JSON.stringify({ name: 'dreamskin-prism', version: '4.1.0', marker }), 'utf8');
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'dreamskin-prism', version: '4.1.0', marker }), 'utf8');
    writeFileSync(join(dir, 'keep-old.txt'), `old-${marker}`, 'utf8');
  }

  try {
    seedOld(t1, 'T1-OLD');
    seedOld(t2, 'T2-OLD');
    const origT1Plugin = readFileSync(join(t1, 'plugin.json'), 'utf8');
    const origT2Plugin = readFileSync(join(t2, 'plugin.json'), 'utf8');
    const staleSubdir = join(t2, 'stale-v5-subdir');

    let caughtErr = null;
    try {
      await deployReleaseToTargets({
        sourceRoot: process.cwd(),
        targets: [t1, t2],
        hooks: {
          async afterTargetSwap({ index }) {
            if (index === 1) {
              // 1) Real OS exclusive write/delete lock via FileShare.Read on t1/plugin.json
              const t1Plugin = join(t1, 'plugin.json');
              const psFileCmd = [
                `$fs = [System.IO.File]::Open(${JSON.stringify(t1Plugin)}, [System.IO.FileMode]::Open, [System.IO.FileAccess]::ReadWrite, [System.IO.FileShare]::Read);`,
                `[Console]::Out.WriteLine('LOCKED');`,
                `[Console]::Out.Flush();`,
                `[void][Console]::In.ReadLine();`,
                `$fs.Dispose();`,
              ].join(' ');
              releaseFileLock = await spawnPsHold(psFileCmd);

              // 2) Real OS CWD directory lock on a stale subdir in t2 that does NOT exist in t2's backup
              mkdirSync(staleSubdir, { recursive: true });
              const psCwdCmd = `[Console]::Out.WriteLine('LOCKED'); [Console]::Out.Flush(); [void][Console]::In.ReadLine();`;
              releaseDirLock = await spawnPsHold(psCwdCmd, staleSubdir);

              throw new Error('simulated post-swap failure under real OS locks');
            }
          },
        },
      });
    } catch (err) {
      caughtErr = err;
    }

    assert.ok(caughtErr, 'deployment must fail when post-swap hook throws');
    assert.ok(Array.isArray(caughtErr.preservedBackups) && caughtErr.preservedBackups.length === 2, `real OS locks on t1 & t2 must preserve both backups, got: ${JSON.stringify(caughtErr.preservedBackups)}`);

    const keptT1 = caughtErr.preservedBackups.find((b) => b.targetDir === resolve(t1));
    const keptT2 = caughtErr.preservedBackups.find((b) => b.targetDir === resolve(t2));
    assert.ok(keptT1?.backupDir && keptT2?.backupDir);
    preservedToClean.push(keptT1.backupDir, keptT2.backupDir);
    assert.ok(caughtErr.message.includes(`${keptT1.targetDir} <= ${keptT1.backupDir}`), caughtErr.message);
    assert.ok(caughtErr.message.includes(`${keptT2.targetDir} <= ${keptT2.backupDir}`), caughtErr.message);
    assert.equal(existsSync(keptT1.backupDir), true);
    assert.equal(existsSync(keptT2.backupDir), true);

    // Retry BOTH while real OS PowerShell locks remain active (no JS hooks!) -> both must fail and preserve backups
    const mod = await import('../scripts/deploy-local.mjs');
    await assert.rejects(
      () => mod.retryRestoreFromBackup({
        targetDir: keptT1.targetDir,
        backupDir: keptT1.backupDir,
        existedBefore: keptT1.existedBefore,
        removeBackupOnVerified: true,
      }),
      /EBUSY|EPERM|EACCES/i,
    );
    await assert.rejects(
      () => mod.retryRestoreFromBackup({
        targetDir: keptT2.targetDir,
        backupDir: keptT2.backupDir,
        existedBefore: keptT2.existedBefore,
        removeBackupOnVerified: true,
      }),
      /EBUSY|EPERM|EACCES/i,
    );
    assert.equal(existsSync(keptT1.backupDir), true, 't1 backup must stay preserved under active OS lock');
    assert.equal(existsSync(keptT2.backupDir), true, 't2 backup must stay preserved under active OS CWD lock');

    // Release real OS locks and retry -> both restore byte-for-byte and remove backups
    await releaseFileLock();
    releaseFileLock = null;
    await releaseDirLock();
    releaseDirLock = null;

    const r1 = await mod.retryRestoreFromBackup({
      targetDir: keptT1.targetDir,
      backupDir: keptT1.backupDir,
      existedBefore: keptT1.existedBefore,
      removeBackupOnVerified: true,
    });
    const r2 = await mod.retryRestoreFromBackup({
      targetDir: keptT2.targetDir,
      backupDir: keptT2.backupDir,
      existedBefore: keptT2.existedBefore,
      removeBackupOnVerified: true,
    });
    assert.equal(r1.ok, true);
    assert.equal(r1.restoreVerified, true);
    assert.equal(r1.backupRemoved, true);
    assert.equal(r2.ok, true);
    assert.equal(r2.restoreVerified, true);
    assert.equal(r2.backupRemoved, true);
    assert.equal(readFileSync(join(t1, 'plugin.json'), 'utf8'), origT1Plugin);
    assert.equal(readFileSync(join(t1, 'keep-old.txt'), 'utf8'), 'old-T1-OLD');
    assert.equal(readFileSync(join(t2, 'plugin.json'), 'utf8'), origT2Plugin);
    assert.equal(readFileSync(join(t2, 'keep-old.txt'), 'utf8'), 'old-T2-OLD');
    assert.equal(existsSync(staleSubdir), false, 'stale subdir must be removed on restored t2');
    assert.equal(existsSync(keptT1.backupDir), false);
    assert.equal(existsSync(keptT2.backupDir), false);
  } finally {
    if (releaseFileLock) { try { await releaseFileLock(); } catch {} }
    if (releaseDirLock) { try { await releaseDirLock(); } catch {} }
    for (const d of preservedToClean) {
      try { rmSync(d, { recursive: true, force: true }); } catch {}
    }
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('R2 (P0): /wake must never persist skinEnabled=true on paused app, and conflict yield cannot be bypassed by forceTakeover', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-r2-'));
  const mediaDir = join(tmp, 'v4');
  const v5Dir = join(tmp, 'v5');
  const legacyDir = join(tmp, 'legacy');
  const agyCfgDir = join(tmp, 'gemini-cfg');
  mkdirSync(mediaDir, { recursive: true });
  mkdirSync(v5Dir, { recursive: true });
  mkdirSync(legacyDir, { recursive: true });
  mkdirSync(join(agyCfgDir, 'plugins', 'obsidian-prism'), { recursive: true });
  const obsCfgPath = join(agyCfgDir, 'config.json');
  const obsCfgRaw = JSON.stringify({ plugins: { 'obsidian-prism': { enabled: true } } }, null, 2);
  writeFileSync(obsCfgPath, obsCfgRaw, 'utf8');
  writeFileSync(join(agyCfgDir, 'plugins', 'obsidian-prism', 'plugin.json'), '{"name":"obsidian-prism","version":"1.0.9"}', 'utf8');

  const prevEnv = process.env.ANTIGRAVITY_CONFIG_DIR;
  process.env.ANTIGRAVITY_CONFIG_DIR = agyCfgDir;
  const daemon = await startStudioDaemon({
    port: 0,
    dataDir: mediaDir,
    v5DataDir: v5Dir,
    legacyRoot: legacyDir,
    skipV3Migration: true,
    skipV4Migration: true,
    skipStartupScan: true,
    disableDeferredScan: true,
    skipInitialAppsScan: true,
    autoPoll: false,
    isolateDshDir: true,
  });
  const baseUrl = `http://127.0.0.1:${daemon.port}`;
  const token = daemon.token;
  const storeFile = join(v5Dir, 'v5-store.json');

  try {
    // User explicitly pauses Antigravity
    let r = await httpJson(baseUrl, '/api/apps/antigravity/config', {
      method: 'POST',
      token,
      body: { skinEnabled: false },
    });
    assert.equal(r.status, 200);
    assert.equal(JSON.parse(readFileSync(storeFile, 'utf8')).apps.antigravity.skinEnabled, false);

    // Calling /wake with empty body must NOT persist skinEnabled=true
    const wakeRes = await httpJson(baseUrl, '/api/apps/antigravity/wake', {
      method: 'POST',
      token,
      body: {},
    });
    assert.equal(wakeRes.status, 200);
    assert.equal(
      JSON.parse(readFileSync(storeFile, 'utf8')).apps.antigravity.skinEnabled,
      false,
      'wake must not flip persisted paused skinEnabled=false to true',
    );
    assert.equal(wakeRes.data.skipped, true);
    assert.match(String(wakeRes.data.reason || ''), /disabled/);

    // Even when enabled and caller passes forceTakeover:true, conflict must still yield
    await httpJson(baseUrl, '/api/apps/antigravity/config', {
      method: 'POST',
      token,
      body: { skinEnabled: true },
    });
    const forcedApply = await httpJson(baseUrl, '/api/apps/antigravity/apply', {
      method: 'POST',
      token,
      body: { force: true, forceTakeover: true },
    });
    assert.equal(forcedApply.status, 200);
    assert.equal(forcedApply.data.yielded, true, 'forceTakeover must not bypass active conflict yield');
    assert.equal(forcedApply.data.reason, 'coexist-yield');

    // Re-pause, then simulate conflict disappearing -> user's paused intent remains false
    await httpJson(baseUrl, '/api/apps/antigravity/config', {
      method: 'POST',
      token,
      body: { skinEnabled: false },
    });
    assert.equal(readFileSync(obsCfgPath, 'utf8'), obsCfgRaw, 'obsidian-prism config.json bytes must stay untouched');
    writeFileSync(obsCfgPath, JSON.stringify({ plugins: { 'obsidian-prism': { enabled: false } } }), 'utf8');
    const wakeAfterClear = await httpJson(baseUrl, '/api/apps/antigravity/wake', {
      method: 'POST',
      token,
      body: {},
    });
    assert.equal(wakeAfterClear.data.skipped, true);
    assert.equal(JSON.parse(readFileSync(storeFile, 'utf8')).apps.antigravity.skinEnabled, false);
  } finally {
    if (prevEnv === undefined) delete process.env.ANTIGRAVITY_CONFIG_DIR;
    else process.env.ANTIGRAVITY_CONFIG_DIR = prevEnv;
    await daemon.close();
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('R2b (P0): production dual-dir discovery (without ANTIGRAVITY_CONFIG_DIR) handles all 4 conflict/pause/reconnect combinations without split-brain', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-r2b-'));
  const mediaDir = join(tmp, 'v4');
  const v5Dir = join(tmp, 'v5');
  const legacyDir = join(tmp, 'legacy');
  const fakeHome = join(tmp, 'home');
  const fakeAppData = join(tmp, 'appdata');
  const stdDir = join(fakeHome, '.gemini', 'config');
  const agyLabDir = join(fakeAppData, 'AGY Lab', 'gemini', 'config');
  mkdirSync(mediaDir, { recursive: true });
  mkdirSync(v5Dir, { recursive: true });
  mkdirSync(legacyDir, { recursive: true });
  mkdirSync(join(stdDir, 'plugins', 'obsidian-prism'), { recursive: true });
  mkdirSync(join(agyLabDir, 'plugins', 'obsidian-prism'), { recursive: true });
  writeFileSync(join(stdDir, 'plugins', 'obsidian-prism', 'plugin.json'), '{"name":"obsidian-prism","version":"1.0.9"}', 'utf8');
  writeFileSync(join(agyLabDir, 'plugins', 'obsidian-prism', 'plugin.json'), '{"name":"obsidian-prism","version":"1.0.9"}', 'utf8');

  const stdCfgPath = join(stdDir, 'config.json');
  const agyCfgPath = join(agyLabDir, 'config.json');
  const setObsEnabled = (cfgPath, enabled) => {
    const raw = JSON.stringify({ plugins: { 'obsidian-prism': { enabled } } }, null, 2);
    writeFileSync(cfgPath, raw, 'utf8');
    return raw;
  };

  const prevAgEnv = process.env.ANTIGRAVITY_CONFIG_DIR;
  const prevHome = process.env.HOME;
  const prevUserProfile = process.env.USERPROFILE;
  const prevAppData = process.env.APPDATA;
  delete process.env.ANTIGRAVITY_CONFIG_DIR;
  process.env.HOME = fakeHome;
  process.env.USERPROFILE = fakeHome;
  process.env.APPDATA = fakeAppData;

  // Start with standard ON, AGY Lab OFF
  setObsEnabled(stdCfgPath, true);
  setObsEnabled(agyCfgPath, false);

  const daemon = await startStudioDaemon({
    port: 0,
    dataDir: mediaDir,
    v5DataDir: v5Dir,
    legacyRoot: legacyDir,
    skipV3Migration: true,
    skipV4Migration: true,
    skipStartupScan: true,
    disableDeferredScan: true,
    skipInitialAppsScan: true,
    autoPoll: false,
    isolateDshDir: true,
  });
  const baseUrl = `http://127.0.0.1:${daemon.port}`;
  const token = daemon.token;
  const storeFile = join(v5Dir, 'v5-store.json');

  try {
    // (a) & (c-1): Standard ON + AGY Lab OFF
    let st = await httpJson(baseUrl, '/api/state', { token });
    assert.equal(st.status, 200);
    assert.equal(st.data.coexistMode, 'coexist-yield', '(a) standard ON must yield');
    assert.equal(st.data.takeoverGuidance?.obsidianPrismActive, true, '(a) takeoverGuidance must see standard ON');
    assert.equal(resolve(st.data.takeoverGuidance?.configPath || ''), resolve(stdCfgPath));
    assert.equal(st.data.apps?.find((a) => a.id === 'antigravity')?.effectiveMode, 'coexist-yield');
    let forced = await httpJson(baseUrl, '/api/apps/antigravity/apply', { method: 'POST', token, body: { force: true, forceTakeover: true } });
    assert.equal(forced.data.yielded, true);

    // (b) & (c-2): Standard OFF + AGY Lab ON (live change during daemon lifetime)
    setObsEnabled(stdCfgPath, false);
    setObsEnabled(agyCfgPath, true);
    if (process.platform === 'win32') {
      st = await httpJson(baseUrl, '/api/state', { token });
      assert.equal(st.data.coexistMode, 'coexist-yield', '(b) AGY Lab ON must yield');
      assert.equal(
        st.data.takeoverGuidance?.obsidianPrismActive,
        true,
        '(b) takeoverGuidance must discover AGY Lab obsidian-prism when standard dir is off',
      );
      assert.equal(
        resolve(st.data.takeoverGuidance?.configPath || ''),
        resolve(agyCfgPath),
        '(b) takeoverGuidance.configPath must point to AGY Lab config.json',
      );
      assert.equal(
        st.data.apps?.find((a) => a.id === 'antigravity')?.effectiveMode,
        'coexist-yield',
        '(b) apps[antigravity].effectiveMode must match coexistMode',
      );
      forced = await httpJson(baseUrl, '/api/apps/antigravity/apply', { method: 'POST', token, body: { force: true, forceTakeover: true } });
      assert.equal(forced.data.yielded, true);
    }

    // (d): User pauses antigravity (skinEnabled=false), then ALL conflicts disappear on disk during daemon run
    assert.equal((await httpJson(baseUrl, '/api/apps/antigravity/config', { method: 'POST', token, body: { skinEnabled: false } })).status, 200);
    const stdBytesBefore = setObsEnabled(stdCfgPath, false);
    const agyBytesBefore = setObsEnabled(agyCfgPath, false);

    st = await httpJson(baseUrl, '/api/state', { token });
    assert.equal(st.data.coexistMode, 'standalone', '(d) coexistMode must update to standalone after conflict cleared');
    assert.equal(st.data.takeoverGuidance?.obsidianPrismActive, false);
    const agApp = st.data.apps?.find((a) => a.id === 'antigravity');
    assert.notEqual(agApp?.effectiveMode, 'coexist-yield', '(d) apps[antigravity].effectiveMode must NOT stay cached as coexist-yield after conflict clears');
    assert.equal(agApp?.coexistYield, false);
    assert.equal(agApp?.pluginConflicts?.length || 0, 0);

    // Wake & ordinary apply (no enable:true) keep skinEnabled=false
    const wakeRes = await httpJson(baseUrl, '/api/apps/antigravity/wake', { method: 'POST', token, body: {} });
    assert.equal(wakeRes.data.skipped, true);
    const ordApply = await httpJson(baseUrl, '/api/apps/antigravity/apply', { method: 'POST', token, body: { force: true } });
    assert.equal(ordApply.data.skipped, true);
    assert.equal(JSON.parse(readFileSync(storeFile, 'utf8')).apps?.antigravity?.skinEnabled, false);

    // Reconnect path: guardian.pollOnce() & antigravity-cdp.onGuardianTick() with reachable mock port must NOT inject when skinEnabled=false
    let connectCalls = 0;
    const agCdpSpy = createAntigravityCdpController({
      dataDir: v5Dir,
      probeFn: async (port) => ({ ok: true, host: '127.0.0.1', port }),
      listTargetsFn: async () => [{ id: 'hub', type: 'page', url: 'https://127.0.0.1:9339/workbench.html', webSocketDebuggerUrl: 'ws://127.0.0.1:9339/devtools/page/hub' }],
      connectFn: async () => {
        connectCalls += 1;
        throw new Error('must never connect or inject when antigravity is paused');
      },
    });
    const currentStore = JSON.parse(readFileSync(storeFile, 'utf8'));
    const guardian = createMultiAppGuardian({
      dataDir: mediaDir,
      v5Dir,
      legacyRootDir: legacyDir,
      antigravityCdp: agCdpSpy,
      getV5Store: () => currentStore,
      getV4Store: () => ({ version: 4, global: currentStore.global, apps: currentStore.apps }),
      getActiveItemForApp: () => null,
      getMediaOrigin: () => '',
      skipInitialScan: true,
    });
    await guardian.pollOnce();
    const tickRes = await agCdpSpy.onGuardianTick({
      store: currentStore,
      dataDir: v5Dir,
      prePaintSource: '/*inject*/',
      payloadExpr: '/*payload*/',
    });
    assert.equal(connectCalls, 0, 'paused antigravity must perform ZERO CDP connections/injections across pollOnce & onGuardianTick');
    assert.equal(tickRes.yielded, true);
    assert.equal(tickRes.reason, 'disabled-by-user');
    assert.equal(currentStore.apps.antigravity.skinEnabled, false);
    assert.equal(readFileSync(stdCfgPath, 'utf8'), stdBytesBefore, 'standard obsidian-prism config.json must stay untouched');
    assert.equal(readFileSync(agyCfgPath, 'utf8'), agyBytesBefore, 'AGY Lab obsidian-prism config.json must stay untouched');
  } finally {
    if (prevAgEnv === undefined) delete process.env.ANTIGRAVITY_CONFIG_DIR;
    else process.env.ANTIGRAVITY_CONFIG_DIR = prevAgEnv;
    if (prevHome === undefined) delete process.env.HOME;
    else process.env.HOME = prevHome;
    if (prevUserProfile === undefined) delete process.env.USERPROFILE;
    else process.env.USERPROFILE = prevUserProfile;
    if (prevAppData === undefined) delete process.env.APPDATA;
    else process.env.APPDATA = prevAppData;
    await daemon.close();
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('R3 (P0): SQLite pool re-checks WAL on every retry without re-running callback, and reopens when file identity changes', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-r3-'));
  const pool = createReadonlySqlitePool({ idleTimeoutMs: 5000 });

  try {
    // Subcase A: static DB = 11, writer opens WAL & inserts 22 during first query callback
    const dbA = join(tmp, 'a.sqlite');
    {
      const init = new DatabaseSync(dbA);
      init.exec('CREATE TABLE t(v INTEGER); INSERT INTO t VALUES (11);');
      init.close();
    }
    let writer = null;
    let callbackCalls = 0;
    const resA = await pool.querySafe(dbA, (db) => {
      callbackCalls += 1;
      const sum = db.prepare('SELECT SUM(v) AS s FROM t').get().s;
      if (callbackCalls === 1) {
        writer = new DatabaseSync(dbA);
        writer.exec('PRAGMA journal_mode=WAL; INSERT INTO t VALUES (22);');
      }
      return sum;
    });
    try {
      assert.equal(resA.ok, false, `retry must abort when live WAL appears during query: ${JSON.stringify(resA)}`);
      assert.equal(resA.liveWal, true, 'must report liveWal:true when WAL becomes non-empty');
      assert.equal(callbackCalls, 1, 'business callback must NOT re-execute once WAL is non-empty on retry');
    } finally {
      if (writer) writer.close();
    }

    // Subcase B: file at same path replaced/overwritten BEFORE idle close WITHOUT calling pool.close(dbB) -> pool must reopen and read 25, not cached 8
    const dbB = join(tmp, 'b.sqlite');
    const dbBNew = join(tmp, 'b-new.sqlite');
    {
      const d1 = new DatabaseSync(dbB);
      d1.exec('CREATE TABLE t(v INTEGER); INSERT INTO t VALUES (8);');
      d1.close();
      const d2 = new DatabaseSync(dbBNew);
      d2.exec('CREATE TABLE t(v INTEGER); INSERT INTO t VALUES (25);');
      d2.close();
    }
    const r1 = await pool.querySafe(dbB, (db) => db.prepare('SELECT SUM(v) AS s FROM t').get().s);
    assert.equal(r1.ok, true);
    assert.equal(r1.data, 8);

    // Replace/overwrite dbB in place WITHOUT calling pool.close(dbB) and far before idleTimeoutMs (5000ms)
    if (process.platform === 'win32') {
      writeFileSync(dbB, readFileSync(dbBNew));
    } else {
      const staged = join(tmp, 'b-staged.sqlite');
      writeFileSync(staged, readFileSync(dbBNew));
      unlinkSync(dbB);
      renameSync(staged, dbB);
    }
    const r2 = await pool.querySafe(dbB, (db) => db.prepare('SELECT SUM(v) AS s FROM t').get().s);
    assert.equal(r2.ok, true);
    assert.equal(r2.data, 25, 'pool must reopen replaced/overwritten DB without manual pool.close() and read 25 instead of stale 8');

    const dbC = join(tmp, 'c.sqlite');
    {
      const d1 = new DatabaseSync(dbC);
      d1.exec('CREATE TABLE t(v INTEGER); INSERT INTO t VALUES (8);');
      d1.close();
    }
    const rc1 = await pool.querySafe(dbC, (db) => db.prepare('SELECT SUM(v) AS s FROM t').get().s);
    assert.equal(rc1.ok, true);
    assert.equal(rc1.data, 8);
    // Modify dbC via a separate short write connection (checkpointed back to journal_mode=DELETE so no WAL remains, file changes on disk)
    {
      const w = new DatabaseSync(dbC);
      w.exec('UPDATE t SET v = 25;');
      w.close();
    }
    const rc2 = await pool.querySafe(dbC, (db) => db.prepare('SELECT SUM(v) AS s FROM t').get().s);
    assert.equal(rc2.ok, true);
    assert.equal(rc2.data, 25, `pool must reopen changed DB file and read 25 instead of stale 8`);
  } finally {
    pool.closeAll();
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('R3b (P0): SQLite pool detects same-size same-mtime dbChangeCounter updates, handles concurrent inFlight>0 reopening safely, and never re-runs callback if WAL appears on error retry', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-r3b-'));
  const pool = createReadonlySqlitePool({ idleTimeoutMs: 5000 });

  try {
    // 1. Same-size + identical fileStamp (mtimeNs preserved) overwrite where only dbChangeCounter increments
    const dbSame = join(tmp, 'same-stamp.sqlite');
    const dbSame2 = join(tmp, 'same-stamp-2.sqlite');
    {
      const d1 = new DatabaseSync(dbSame);
      d1.exec('CREATE TABLE t(v INTEGER); INSERT INTO t VALUES (8);');
      d1.close();
      const d2 = new DatabaseSync(dbSame2);
      d2.exec('CREATE TABLE t(v INTEGER); INSERT INTO t VALUES (8);');
      d2.close();
      const d2u = new DatabaseSync(dbSame2);
      d2u.exec('UPDATE t SET v = 25;');
      d2u.close();
    }
    const fixedTime = new Date(1700000000000);
    utimesSync(dbSame, fixedTime, fixedTime);
    const rs1 = await pool.querySafe(dbSame, (db) => db.prepare('SELECT SUM(v) AS s FROM t').get().s);
    assert.equal(rs1.ok, true);
    assert.equal(rs1.data, 8);
    const fpBefore = captureFingerprint(dbSame);

    writeFileSync(dbSame, readFileSync(dbSame2));
    utimesSync(dbSame, fixedTime, fixedTime);
    const fpAfter = captureFingerprint(dbSame);
    assert.equal(fpAfter.fileStamp, fpBefore.fileStamp, 'test precondition: fileStamp must remain identical');
    assert.notEqual(fpAfter.dbChangeCounter, fpBefore.dbChangeCounter, 'test precondition: dbChangeCounter must change');

    const rs2 = await pool.querySafe(dbSame, (db) => db.prepare('SELECT SUM(v) AS s FROM t').get().s);
    assert.equal(rs2.ok, true);
    assert.equal(rs2.data, 25, 'pool must key cached handle by dbChangeCounter as well as fileStamp so same-size/same-mtime overwrites return 25');

    // 2. Concurrent inFlight > 0 reopening: Query 1 suspended on old handle while disk file becomes 25 -> Query 2 opens transient 25, Query 1 never returns stale 8 as ok:true
    const dbConc = join(tmp, 'conc.sqlite');
    const dbConcNew = join(tmp, 'conc-new.sqlite');
    {
      const d1 = new DatabaseSync(dbConc);
      d1.exec('CREATE TABLE t(v INTEGER); INSERT INTO t VALUES (8);');
      d1.close();
      const d2 = new DatabaseSync(dbConcNew);
      d2.exec('CREATE TABLE t(v INTEGER); INSERT INTO t VALUES (25);');
      d2.close();
    }
    const warm = await pool.querySafe(dbConc, (db) => db.prepare('SELECT SUM(v) AS s FROM t').get().s);
    assert.equal(warm.data, 8);

    let markEntered = null;
    const q1Entered = new Promise((r) => { markEntered = r; });
    let releaseQ1 = null;
    const q1Gate = new Promise((r) => { releaseQ1 = r; });

    const q1Promise = pool.querySafe(
      dbConc,
      async (db) => {
        markEntered();
        await q1Gate;
        return db.prepare('SELECT SUM(v) AS s FROM t').get().s;
      },
      { maxRetries: 0 },
    );
    await q1Entered;

    // Replace/overwrite disk file while Query 1 is in-flight (inFlight === 1)
    if (process.platform === 'win32') {
      writeFileSync(dbConc, readFileSync(dbConcNew));
    } else {
      const staged = join(tmp, 'conc-staged.sqlite');
      writeFileSync(staged, readFileSync(dbConcNew));
      unlinkSync(dbConc);
      renameSync(staged, dbConc);
    }

    // Concurrent Query 2 while Query 1 is still suspended (inFlight > 0) -> must open transient handle and read 25
    const q2Res = await pool.querySafe(dbConc, (db) => db.prepare('SELECT SUM(v) AS s FROM t').get().s);
    assert.equal(q2Res.ok, true);
    assert.equal(q2Res.data, 25, 'concurrent Query 2 during inFlight>0 must open transient handle and read 25');

    // Release Query 1 (maxRetries: 0) -> MUST NOT return ok:true stale 8
    releaseQ1();
    const q1Res = await q1Promise;
    assert.equal(q1Res.ok, false, `in-flight Query 1 with maxRetries:0 must reject stale commit: ${JSON.stringify(q1Res)}`);
    assert.equal(q1Res.conflict, true);

    // After inFlight returns to 0, subsequent query reopens pool handle to 25
    const afterRes = await pool.querySafe(dbConc, (db) => db.prepare('SELECT SUM(v) AS s FROM t').get().s);
    assert.equal(afterRes.ok, true);
    assert.equal(afterRes.data, 25);

    // 3. Error retry when WAL becomes non-empty must NOT re-execute business callback
    const dbErrWal = join(tmp, 'err-wal.sqlite');
    {
      const d1 = new DatabaseSync(dbErrWal);
      d1.exec('CREATE TABLE t(v INTEGER); INSERT INTO t VALUES (10);');
      d1.close();
    }
    let errWriter = null;
    let errCalls = 0;
    const errRes = await pool.querySafe(dbErrWal, () => {
      errCalls += 1;
      if (errCalls === 1) {
        errWriter = new DatabaseSync(dbErrWal);
        errWriter.exec('PRAGMA journal_mode=WAL; INSERT INTO t VALUES (20);');
        throw new Error('simulated transient query error before retry');
      }
      return 999;
    });
    try {
      assert.equal(errRes.ok, false);
      assert.equal(errRes.liveWal, true, `expected liveWal:true when WAL appears before error retry: ${JSON.stringify(errRes)}`);
      assert.equal(errCalls, 1, 'business callback must NOT re-execute on error retry once WAL is non-empty');
    } finally {
      if (errWriter) errWriter.close();
    }
  } finally {
    pool.closeAll();
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('R10 (P1): state.vscdb live WAL preserves previous 135-token snapshot with staleAsOf instead of dropping to 0, and reports waitingForData when uncached', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-r10-'));
  const mediaDir = join(tmp, 'v4');
  const v5Dir = join(tmp, 'v5');
  const legacyDir = join(tmp, 'legacy');
  mkdirSync(mediaDir, { recursive: true });
  mkdirSync(v5Dir, { recursive: true });
  mkdirSync(legacyDir, { recursive: true });

  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const vscdbPath = join(v5Dir, 'state.vscdb');
  {
    const db = new DatabaseSync(vscdbPath);
    db.exec('CREATE TABLE ItemTable (key TEXT PRIMARY KEY, value TEXT); CREATE TABLE scratch (k TEXT);');
    const history = [{ date: todayStr, calls: 1, tokensByFamily: { gemini: 135, claude: 0, gpt: 0, other: 0 } }];
    db.prepare('INSERT INTO ItemTable (key, value) VALUES (?, ?)').run('dreamskin.usageHistory182', JSON.stringify(history));
    db.close();
  }

  const daemon = await startStudioDaemon({
    port: 0,
    dataDir: mediaDir,
    v5DataDir: v5Dir,
    legacyRoot: legacyDir,
    skipV3Migration: true,
    skipV4Migration: true,
    skipStartupScan: true,
    disableDeferredScan: true,
    skipInitialAppsScan: true,
    autoPoll: false,
    isolateDshDir: true,
  });
  const baseUrl = `http://127.0.0.1:${daemon.port}`;
  let walWriter = null;

  try {
    // 1. Clean read -> 135 tokens
    const r1 = await httpJson(baseUrl, '/api/analytics/usage?refresh=1');
    assert.equal(r1.status, 200);
    assert.equal(r1.data.usage.totalTokens, 135);

    // 2. Open WAL writer on unrelated table and keep open -> MUST stay 135 (not 0) with staleAsOf
    walWriter = new DatabaseSync(vscdbPath);
    walWriter.exec("PRAGMA journal_mode=WAL; INSERT INTO scratch VALUES ('busy');");

    const r2 = await httpJson(baseUrl, '/api/analytics/usage?refresh=1');
    assert.equal(r2.status, 200);
    assert.equal(r2.data.usage.totalTokens, 135, `state.vscdb live WAL must keep cached 135 instead of dropping to 0: ${JSON.stringify(r2.data.usage.sourceStats)}`);
    assert.ok(r2.data.usage.staleAsOf || r2.data.usage.sourceStats?.staleAsOf, 'must report staleAsOf during live WAL');

    // 3. Close WAL writer -> clean read still 135
    walWriter.exec('PRAGMA wal_checkpoint(TRUNCATE); PRAGMA journal_mode=DELETE;');
    walWriter.close();
    walWriter = null;
    const r3 = await httpJson(baseUrl, '/api/analytics/usage?refresh=1');
    assert.equal(r3.status, 200);
    assert.equal(r3.data.usage.totalTokens, 135);
  } finally {
    if (walWriter) { try { walWriter.close(); } catch {} }
    await daemon.close();
    rmSync(tmp, { recursive: true, force: true });
  }

  // Subcase B: brand-new uncached state.vscdb already in live WAL -> waitingForData=true
  const tmp2 = mkdtempSync(join(tmpdir(), 'ds-r10-wait-'));
  const m2 = join(tmp2, 'v4');
  const v2 = join(tmp2, 'v5');
  mkdirSync(m2, { recursive: true });
  mkdirSync(v2, { recursive: true });
  const db2Path = join(v2, 'state.vscdb');
  const w2 = new DatabaseSync(db2Path);
  w2.exec("PRAGMA journal_mode=WAL; CREATE TABLE ItemTable (key TEXT PRIMARY KEY, value TEXT); INSERT INTO ItemTable VALUES ('k','v');");

  const daemon2 = await startStudioDaemon({
    port: 0,
    dataDir: m2,
    v5DataDir: v2,
    legacyRoot: tmp2,
    skipV3Migration: true,
    skipV4Migration: true,
    skipStartupScan: true,
    disableDeferredScan: true,
    skipInitialAppsScan: true,
    autoPoll: false,
    isolateDshDir: true,
  });
  try {
    const rw = await httpJson(`http://127.0.0.1:${daemon2.port}`, '/api/analytics/usage?refresh=1');
    assert.equal(rw.status, 200);
    assert.equal(rw.data.usage.waitingForData || rw.data.usage.sourceStats?.waitingForData, true, 'uncached live WAL must report waitingForData=true');
    assert.match(String(rw.data.usage.waitingMessage || rw.data.usage.sourceStats?.waitingMessage || ''), /等待可用数据/);
  } finally {
    try { w2.close(); } catch {}
    await daemon2.close();
    rmSync(tmp2, { recursive: true, force: true });
  }
});

test('R10b (P1): Studio UI browser DOM connected to live daemon shows 135/135/135 + staleAsOf during WAL and waiting states without misleading 0 KPIs when uncached', async () => {
  const { pw, executablePath } = loadPlaywrightAndChrome();
  assert.ok(pw, 'Playwright required for R10b browser test');
  const browser = await pw.chromium.launch({ executablePath });

  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  // Scenario 1: Cached 135 tokens -> WAL opens -> DOM keeps 135/135/135 & shows staleAsOf banner
  const tmp1 = mkdtempSync(join(tmpdir(), 'ds-r10b-1-'));
  const m1 = join(tmp1, 'v4');
  const v1 = join(tmp1, 'v5');
  const l1 = join(tmp1, 'legacy');
  mkdirSync(m1, { recursive: true });
  mkdirSync(v1, { recursive: true });
  mkdirSync(l1, { recursive: true });
  const db1Path = join(v1, 'state.vscdb');
  {
    const db = new DatabaseSync(db1Path);
    db.exec('CREATE TABLE ItemTable (key TEXT PRIMARY KEY, value TEXT); CREATE TABLE scratch (k TEXT);');
    const history = [{ date: todayStr, calls: 1, tokensByFamily: { gemini: 135, claude: 0, gpt: 0, other: 0 } }];
    db.prepare('INSERT INTO ItemTable (key, value) VALUES (?, ?)').run('dreamskin.usageHistory182', JSON.stringify(history));
    db.close();
  }
  const daemon1 = await startStudioDaemon({
    port: 0,
    dataDir: m1,
    v5DataDir: v1,
    legacyRoot: l1,
    skipV3Migration: true,
    skipV4Migration: true,
    skipStartupScan: true,
    disableDeferredScan: true,
    skipInitialAppsScan: true,
    autoPoll: false,
    isolateDshDir: true,
  });
  let wal1 = null;

  // Scenario 2: Uncached state.vscdb already in live WAL -> waiting UI without misleading 0 / 0% / 0 tok/s
  const tmp2 = mkdtempSync(join(tmpdir(), 'ds-r10b-2-'));
  const m2 = join(tmp2, 'v4');
  const v2 = join(tmp2, 'v5');
  const l2 = join(tmp2, 'legacy');
  mkdirSync(m2, { recursive: true });
  mkdirSync(v2, { recursive: true });
  mkdirSync(l2, { recursive: true });
  const db2Path = join(v2, 'state.vscdb');
  const wal2 = new DatabaseSync(db2Path);
  wal2.exec("PRAGMA journal_mode=WAL; CREATE TABLE ItemTable (key TEXT PRIMARY KEY, value TEXT); INSERT INTO ItemTable VALUES ('k','v');");
  const daemon2 = await startStudioDaemon({
    port: 0,
    dataDir: m2,
    v5DataDir: v2,
    legacyRoot: l2,
    skipV3Migration: true,
    skipV4Migration: true,
    skipStartupScan: true,
    disableDeferredScan: true,
    skipInitialAppsScan: true,
    autoPoll: false,
    isolateDshDir: true,
  });

  try {
    const page1 = await browser.newPage({ viewport: { width: 1040, height: 900 }, serviceWorkers: 'block' });
    page1.setDefaultTimeout(6000);
    await page1.goto(`http://127.0.0.1:${daemon1.port}/?token=${encodeURIComponent(daemon1.token)}`);
    await page1.locator('[data-tab="analytics"]').click();
    await page1.locator('#ds-usage-status-meta').waitFor();
    await page1.waitForFunction(() => document.querySelectorAll('.ds-kpi-card .ds-kpi-value')[0]?.textContent?.trim() === '135');

    // Open WAL writer and refresh analytics twice -> must stay 135 and show staleAsOf text
    wal1 = new DatabaseSync(db1Path);
    wal1.exec("PRAGMA journal_mode=WAL; INSERT INTO scratch VALUES ('busy');");

    await page1.locator('[data-action="refresh-analytics"]').click();
    await page1.waitForFunction(() => (document.getElementById('ds-usage-status-meta')?.textContent || '').includes('截止至'));
    const snap2 = await page1.evaluate(() => ({
      meta: document.getElementById('ds-usage-status-meta')?.textContent || '',
      kpi0: document.querySelectorAll('.ds-kpi-card .ds-kpi-value')[0]?.textContent?.trim() || '',
      donut: document.querySelector('.ds-donut-svg text')?.textContent?.trim() || '',
    }));
    assert.equal(snap2.kpi0, '135', `DOM KPI must preserve 135 during live WAL, got ${JSON.stringify(snap2)}`);
    assert.equal(snap2.donut, '135');
    assert.match(snap2.meta, /截止至/);

    // Third refresh after closing WAL -> still 135
    wal1.exec('PRAGMA wal_checkpoint(TRUNCATE); PRAGMA journal_mode=DELETE;');
    wal1.close();
    wal1 = null;
    await page1.locator('[data-action="refresh-analytics"]').click();
    await page1.waitForFunction(() => !(document.getElementById('ds-usage-status-meta')?.textContent || '').includes('截止至'));
    const kpi3 = await page1.evaluate(() => document.querySelectorAll('.ds-kpi-card .ds-kpi-value')[0]?.textContent?.trim() || '');
    assert.equal(kpi3, '135');
    await page1.close();

    // Scenario 2: Fresh page connected to daemon2 with uncached live WAL
    const page2 = await browser.newPage({ viewport: { width: 1040, height: 900 }, serviceWorkers: 'block' });
    page2.setDefaultTimeout(6000);
    await page2.goto(`http://127.0.0.1:${daemon2.port}/?token=${encodeURIComponent(daemon2.token)}`);
    await page2.locator('[data-tab="analytics"]').click();
    await page2.waitForFunction(() => (document.getElementById('ds-usage-status-meta')?.textContent || '').includes('等待可用数据'));

    const waitDom = await page2.evaluate(() => {
      const cards = Array.from(document.querySelectorAll('.ds-kpi-card'));
      return {
        meta: document.getElementById('ds-usage-status-meta')?.textContent || '',
        kpis: cards.map((c) => ({
          val: c.querySelector('.ds-kpi-value')?.textContent?.trim() || '',
          sub: c.querySelector('.ds-kpi-sub')?.textContent?.trim() || '',
        })),
        donutVal: document.querySelector('.ds-donut-svg text')?.textContent?.trim() || '',
        barsText: document.querySelector('.ds-chart-bars')?.textContent?.trim() || '',
      };
    });
    assert.equal(waitDom.kpis.length, 4);
    assert.match(waitDom.kpis[0].val, /等待可用数据/);
    assert.match(waitDom.kpis[1].val, /等待可用数据/);
    assert.notEqual(waitDom.kpis[2].val, '0%', `KPI 3 cacheHitRate must not show misleading 0% during waitingForData: ${JSON.stringify(waitDom)}`);
    assert.notEqual(waitDom.kpis[3].val, '0 tok/s', `KPI 4 speed must not show misleading 0 tok/s during waitingForData: ${JSON.stringify(waitDom)}`);
    assert.doesNotMatch(waitDom.kpis[3].sub, /平均首字\s*0s/, `KPI 4 TTFT must not show misleading 0s during waitingForData: ${JSON.stringify(waitDom)}`);
    assert.notEqual(waitDom.donutVal, '0', `Donut center must not show misleading 0 during waitingForData: ${JSON.stringify(waitDom)}`);
    assert.doesNotMatch(waitDom.barsText, /当前时间范围暂无本地对话用量记录/, `Chart bars empty state must show waiting hint rather than empty-history copy: ${JSON.stringify(waitDom)}`);
    assert.match(waitDom.barsText, /等待|写入/);
    await page2.close();
  } finally {
    if (wal1) { try { wal1.close(); } catch {} }
    try { wal2.close(); } catch {}
    await daemon1.close();
    await daemon2.close();
    rmSync(tmp1, { recursive: true, force: true });
    rmSync(tmp2, { recursive: true, force: true });
    await browser.close();
  }
});

test('R6 (P1): native DSH client drops late rhine.js onload & late /state response after dispose or active=false', async () => {
  const { pw, executablePath } = loadPlaywrightAndChrome();
  assert.ok(pw, 'Playwright required for R6 real browser test');
  const clientSrc = readFileSync(resolve('src/channels/dsh-plugin/lib/client.js'), 'utf8');
  const rhineRuntimeSrc = readFileSync(resolve('src/channels/dsh-plugin/lib/rhine-runtime.js'), 'utf8');
  const browser = await pw.chromium.launch({ executablePath });

  try {
    // Subcase A: block rhine.js -> disposeClient() -> release rhine.js -> MUST NOT remount canvas or listener
    const page = await browser.newPage({ serviceWorkers: 'block' });
    let releaseRhine = null;
    const rhineGate = new Promise((r) => { releaseRhine = r; });
    let releaseSecondState = null;
    const secondStateGate = new Promise((r) => { releaseSecondState = r; });
    let stateReqCount = 0;

    const activeStatePayload = {
      ok: true,
      active: true,
      mtimeMs: 1001,
      payloadMtimeMs: 1001,
      layers: { vars: '', parts: '', extra: '' },
      payload: {
        config: {
          skinMode: 'rhine-lab',
          themeMode: 'light',
          colorScheme: 'rhine-warm',
          rhine: { enabled: true, accent: 'custom', accentColor: '#aa2200', chatBackground: 'grid' },
        },
        composition: {
          skinMode: 'rhine-lab',
          effectiveModules: { wallpaperLayer: false, glassLayer: false, opticalPalette: false, opticalFacet: false, microMotion: false, pixelCompanion: false },
        },
      },
    };

    await page.route('**/*', async (route) => {
      const { pathname, origin } = new URL(route.request().url());
      if (origin !== 'http://dsh.test') return route.abort();
      if (pathname === '/') {
        return route.fulfill({ contentType: 'text/html', body: '<!doctype html><html><head></head><body><div id="root"></div></body></html>' });
      }
      if (pathname === '/dsh-plugin-dreamskin/state') {
        stateReqCount += 1;
        if (stateReqCount === 2) {
          await secondStateGate;
        }
        return route.fulfill({ json: activeStatePayload });
      }
      if (pathname === '/dsh-plugin-dreamskin/rhine.js') {
        await rhineGate;
        return route.fulfill({ contentType: 'text/javascript', body: rhineRuntimeSrc });
      }
      return route.fulfill({ status: 404 });
    });

    await page.goto('http://dsh.test/');
    await page.evaluate((src) => {
      window.__visListeners = new Set();
      const origAdd = document.addEventListener.bind(document);
      const origRem = document.removeEventListener.bind(document);
      document.addEventListener = function (type, fn, opts) {
        if (type === 'visibilitychange') window.__visListeners.add(fn);
        return origAdd(type, fn, opts);
      };
      document.removeEventListener = function (type, fn, opts) {
        if (type === 'visibilitychange') window.__visListeners.delete(fn);
        return origRem(type, fn, opts);
      };
      window.__ModuleLoader__ = {
        load(def) {
          window.__dshMod = def.factory(() => null);
        },
      };
      new Function(src)();
      window.__disposeDsh = window.__dshMod.apply({ slots: null });
    }, clientSrc);

    // Wait for initial state fetch to kick off blocked rhine.js script tag
    await page.waitForFunction(() => Boolean(document.getElementById('dsh-dreamskin-rhine-script')));

    // Trigger a second state poll (blocked on secondStateGate) via focus event
    await page.evaluate(() => window.dispatchEvent(new Event('focus')));
    await page.waitForTimeout(80);

    // Dispose plugin while BOTH rhine.js and second /state fetch are in flight
    await page.evaluate(() => { window.__disposeDsh(); });

    // Now release both late responses
    releaseRhine();
    releaseSecondState();
    await page.waitForTimeout(250);

    const afterDispose = await page.evaluate(() => ({
      canvasCount: document.querySelectorAll('#ds-rhine-canvas').length,
      rhineScriptCount: document.querySelectorAll('#dsh-dreamskin-rhine-script').length,
      visListenerCount: window.__visListeners.size,
      customAccent: document.documentElement.style.getPropertyValue('--ds-rl-custom-accent'),
      hasRhineAttr: document.documentElement.hasAttribute('data-ds-rhine'),
    }));
    assert.equal(afterDispose.canvasCount, 0, `late callback remounted Rhine canvas after dispose: ${JSON.stringify(afterDispose)}`);
    assert.equal(afterDispose.rhineScriptCount, 0, `dispose must remove owned rhine script tag: ${JSON.stringify(afterDispose)}`);
    assert.equal(afterDispose.visListenerCount, 0, `late callback leaked visibility listener after dispose: ${JSON.stringify(afterDispose)}`);
    assert.equal(afterDispose.customAccent, '', `custom accent leaked after dispose: ${JSON.stringify(afterDispose)}`);
    assert.equal(afterDispose.hasRhineAttr, false);
  } finally {
    await browser.close();
  }
});

test('R6b (P1): native DSH client handles independent Promise release orders after dispose and ignores late rhine.js after active=false without dispose', async () => {
  const { pw, executablePath } = loadPlaywrightAndChrome();
  assert.ok(pw, 'Playwright required for R6b real browser test');
  const clientSrc = readFileSync(resolve('src/channels/dsh-plugin/lib/client.js'), 'utf8');
  const rhineRuntimeSrc = readFileSync(resolve('src/channels/dsh-plugin/lib/rhine-runtime.js'), 'utf8');
  const browser = await pw.chromium.launch({ executablePath });

  const safeFulfill = async (route, opts) => {
    try { await route.fulfill(opts); } catch {}
  };
  const safeAbort = async (route) => {
    try { await route.abort(); } catch {}
  };

  const makeActivePayload = (mtimeMs, accentColor = '#aa2200') => ({
    ok: true,
    active: true,
    mtimeMs,
    payloadMtimeMs: mtimeMs,
    layers: { vars: '', parts: '', extra: '' },
    payload: {
      config: {
        skinMode: 'rhine-lab',
        themeMode: 'light',
        colorScheme: 'rhine-warm',
        rhine: { enabled: true, accent: 'custom', accentColor, chatBackground: 'grid' },
      },
      composition: {
        skinMode: 'rhine-lab',
        effectiveModules: { wallpaperLayer: false, glassLayer: false, opticalPalette: false, opticalFacet: false, microMotion: false, pixelCompanion: false },
      },
    },
  });

  async function setupDshHarness(page, onRoute) {
    await page.route('**/*', onRoute);
    await page.goto('http://dsh.test/');
    await page.evaluate((src) => {
      window.__visListeners = new Set();
      const origAdd = document.addEventListener.bind(document);
      const origRem = document.removeEventListener.bind(document);
      document.addEventListener = function (type, fn, opts) {
        if (type === 'visibilitychange') window.__visListeners.add(fn);
        return origAdd(type, fn, opts);
      };
      document.removeEventListener = function (type, fn, opts) {
        if (type === 'visibilitychange') window.__visListeners.delete(fn);
        return origRem(type, fn, opts);
      };
      window.__ModuleLoader__ = {
        load(def) {
          window.__dshMod = def.factory(() => null);
        },
      };
      new Function(src)();
      window.__disposeDsh = window.__dshMod.apply({ slots: null });
    }, clientSrc);
  }

  const readDomState = (page) => page.evaluate(() => ({
    canvasCount: document.querySelectorAll('#ds-rhine-canvas').length,
    watermarkCount: document.querySelectorAll('#ds-rhine-watermark').length,
    rhineScriptCount: document.querySelectorAll('#dsh-dreamskin-rhine-script').length,
    visListenerCount: window.__visListeners.size,
    hasRhineAttr: document.documentElement.hasAttribute('data-ds-rhine'),
  }));

  try {
    // Subcase 1: Both release orders after disposeClient() (state-first then rhine, and rhine-first then state)
    for (const order of ['state-first', 'rhine-first']) {
      const page = await browser.newPage({ serviceWorkers: 'block' });
      let releaseRhine = null;
      const rhineGate = new Promise((r) => { releaseRhine = r; });
      let releaseSecondState = null;
      const secondStateGate = new Promise((r) => { releaseSecondState = r; });
      let stateReqCount = 0;

      await setupDshHarness(page, async (route) => {
        const { pathname, origin } = new URL(route.request().url());
        if (origin !== 'http://dsh.test') return safeAbort(route);
        if (pathname === '/') return safeFulfill(route, { contentType: 'text/html', body: '<!doctype html><html><head></head><body><div id="root"></div></body></html>' });
        if (pathname === '/dsh-plugin-dreamskin/state') {
          stateReqCount += 1;
          if (stateReqCount === 2) await secondStateGate;
          return safeFulfill(route, { json: makeActivePayload(1001) });
        }
        if (pathname === '/dsh-plugin-dreamskin/rhine.js') {
          await rhineGate;
          return safeFulfill(route, { contentType: 'text/javascript', body: rhineRuntimeSrc });
        }
        return safeFulfill(route, { status: 404 });
      });

      await page.waitForFunction(() => Boolean(document.getElementById('dsh-dreamskin-rhine-script')));
      await page.evaluate(() => window.dispatchEvent(new Event('focus')));
      await page.waitForTimeout(60);
      await page.evaluate(() => { window.__disposeDsh(); });

      if (order === 'state-first') {
        releaseSecondState();
        await page.waitForTimeout(80);
        const mid = await readDomState(page);
        assert.equal(mid.canvasCount, 0, `${order} mid canvasCount`);
        assert.equal(mid.watermarkCount, 0, `${order} mid watermarkCount`);
        assert.equal(mid.visListenerCount, 0, `${order} mid visListenerCount`);
        releaseRhine();
      } else {
        releaseRhine();
        await page.waitForTimeout(80);
        const mid = await readDomState(page);
        assert.equal(mid.canvasCount, 0, `${order} mid canvasCount`);
        assert.equal(mid.watermarkCount, 0, `${order} mid watermarkCount`);
        assert.equal(mid.visListenerCount, 0, `${order} mid visListenerCount`);
        releaseSecondState();
      }
      await page.waitForTimeout(160);
      const end = await readDomState(page);
      assert.equal(end.canvasCount, 0, `${order} end canvasCount`);
      assert.equal(end.watermarkCount, 0, `${order} end watermarkCount`);
      assert.equal(end.rhineScriptCount, 0, `${order} end rhineScriptCount`);
      assert.equal(end.visListenerCount, 0, `${order} end visListenerCount`);
      assert.equal(end.hasRhineAttr, false, `${order} end hasRhineAttr`);
      await page.close();
    }

    // Subcase 2: Mounted (NO disposeClient) -> rhine.js blocked -> /state returns active:false -> release rhine.js -> zero remount; then active:true recovers
    const page2 = await browser.newPage({ serviceWorkers: 'block' });
    let releaseRhine2 = null;
    const rhineGate2 = new Promise((r) => { releaseRhine2 = r; });
    let statePhase = 'active1'; // 'active1' -> 'inactive' -> 'active2'

    await setupDshHarness(page2, async (route) => {
      const { pathname, origin } = new URL(route.request().url());
      if (origin !== 'http://dsh.test') return safeAbort(route);
      if (pathname === '/') return safeFulfill(route, { contentType: 'text/html', body: '<!doctype html><html><head></head><body><div id="root"></div></body></html>' });
      if (pathname === '/dsh-plugin-dreamskin/state') {
        if (statePhase === 'active1') return safeFulfill(route, { json: makeActivePayload(1001) });
        if (statePhase === 'inactive') return safeFulfill(route, { json: { ok: true, active: false, mtimeMs: 1002, layers: {}, payload: {} } });
        return safeFulfill(route, { json: makeActivePayload(1003, '#2f6bd8') });
      }
      if (pathname === '/dsh-plugin-dreamskin/rhine.js') {
        await rhineGate2;
        return safeFulfill(route, { contentType: 'text/javascript', body: rhineRuntimeSrc });
      }
      return safeFulfill(route, { status: 404 });
    });

    await page2.waitForFunction(() => Boolean(document.getElementById('dsh-dreamskin-rhine-script')));
    const baselineVisCount = await page2.evaluate(() => window.__visListeners.size);

    // Send active:false via focus poll while rhine.js is still blocked
    statePhase = 'inactive';
    await page2.evaluate(() => window.dispatchEvent(new Event('focus')));
    await page2.waitForFunction(() => !document.documentElement.hasAttribute('data-ds-rhine'));

    // Now release the late rhine.js onload -> MUST NOT remount canvas, watermark, attr, or extra visibilitychange listener
    releaseRhine2();
    await page2.waitForTimeout(200);
    const afterInactiveRelease = await readDomState(page2);
    assert.equal(afterInactiveRelease.canvasCount, 0, `late rhine.js after active=false remounted canvas: ${JSON.stringify(afterInactiveRelease)}`);
    assert.equal(afterInactiveRelease.watermarkCount, 0, `late rhine.js after active=false remounted watermark: ${JSON.stringify(afterInactiveRelease)}`);
    assert.equal(afterInactiveRelease.hasRhineAttr, false);
    assert.equal(afterInactiveRelease.visListenerCount, baselineVisCount, 'late rhine.js must not leak extra visibilitychange listener');

    // Recovery: /state returns active:true (mtimeMs 1003) -> mounts cleanly again
    statePhase = 'active2';
    await page2.evaluate(() => window.dispatchEvent(new Event('focus')));
    await page2.waitForFunction(() => document.querySelectorAll('#ds-rhine-canvas').length === 1 && document.documentElement.hasAttribute('data-ds-rhine'));
    const afterRecover = await readDomState(page2);
    assert.equal(afterRecover.canvasCount, 1);
    assert.equal(afterRecover.watermarkCount, 1);
    assert.equal(afterRecover.hasRhineAttr, true);
    await page2.close();
  } finally {
    await browser.close();
  }
});

test('R8 (P1): switching motionTier=off mid-splash immediately halts rAF progress and clears decorative splash', async () => {
  const { pw, executablePath } = loadPlaywrightAndChrome();
  assert.ok(pw, 'Playwright required for R8 real browser test');
  const rhineRuntime = buildRhineBrowserRuntimeIife({ embedCss: true });
  const browser = await pw.chromium.launch({ executablePath });
  try {
    const page = await browser.newPage({ serviceWorkers: 'block' });
    await page.setContent('<!doctype html><html><head></head><body></body></html>');
    const result = await page.evaluate(async (runtimeSrc) => {
      let rafCountAfterOff = 0;
      let tracking = false;
      const origRaf = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = function (cb) {
        if (tracking) rafCountAfterOff += 1;
        return origRaf(cb);
      };
      new Function(runtimeSrc)();
      const rt = window.__PRISM_RHINE_RUNTIME__;
      // Start normal motion boot splash
      rt.applyHostTheme(
        { enabled: true, splashEnabled: true, splashStyle: 'rhine', rhineDuration: 4200, motionTier: 'standard' },
        { isDark: false, instantMotionEndpoint: false, allowBootSplash: true },
      );
      await new Promise((r) => setTimeout(r, 120));
      const hadSplashBefore = Boolean(document.getElementById('ds-rhine-splash'));

      // Mid-splash switch to motionTier=off + instantMotionEndpoint=true
      tracking = true;
      rt.applyHostTheme(
        { enabled: true, splashEnabled: true, splashStyle: 'rhine', rhineDuration: 4200, motionTier: 'off' },
        { isDark: false, instantMotionEndpoint: true, allowBootSplash: true },
      );
      await new Promise((r) => setTimeout(r, 400));
      return {
        hadSplashBefore,
        splashAfterOff: Boolean(document.getElementById('ds-rhine-splash')),
        rafCountAfterOff,
      };
    }, rhineRuntime);

    assert.equal(result.hadSplashBefore, true, 'splash must start under normal motion');
    assert.equal(result.splashAfterOff, false, 'decorative splash must clear immediately when switching to motionTier=off');
    assert.equal(result.rafCountAfterOff, 0, `old splash rAF continued running after switching to off: ${result.rafCountAfterOff} frames`);
  } finally {
    await browser.close();
  }
});

test('R8b (P1): switching motionTier=off halts next-frame & 400ms rAF across rhine splash, playResume (scan/iris/glitch), and access manual steps while keeping #ds-rl-ac-btn interactive', async () => {
  const { pw, executablePath } = loadPlaywrightAndChrome();
  assert.ok(pw, 'Playwright required for R8b real browser test');
  const rhineRuntime = buildRhineBrowserRuntimeIife({ embedCss: true });
  const browser = await pw.chromium.launch({ executablePath });
  try {
    const page = await browser.newPage({ serviceWorkers: 'block' });
    await page.setContent('<!doctype html><html><head></head><body></body></html>');
    const result = await page.evaluate(async (runtimeSrc) => {
      let rafCount = 0;
      let tracking = false;
      const origRaf = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = function (cb) {
        if (tracking) rafCount += 1;
        return origRaf(cb);
      };
      new Function(runtimeSrc)();
      const rt = window.__PRISM_RHINE_RUNTIME__;
      const measureNextFrameAnd400ms = async () => {
        await new Promise((r) => origRaf(() => r()));
        const nextFrameRaf = rafCount;
        await new Promise((r) => setTimeout(r, 400));
        const raf400 = rafCount;
        tracking = false;
        return { nextFrameRaf, raf400 };
      };

      // 1. rhine splash mid-flight -> off
      window.__PRISM_RHINE_SPLASH_PLAYED__ = false;
      rt.applyHostTheme(
        { enabled: true, splashEnabled: true, splashStyle: 'rhine', rhineDuration: 4200, motionTier: 'standard' },
        { isDark: false, instantMotionEndpoint: false, allowBootSplash: true },
      );
      await new Promise((r) => setTimeout(r, 100));
      const rhineHadSplash = Boolean(document.getElementById('ds-rhine-splash'));
      rafCount = 0;
      tracking = true;
      rt.applyHostTheme(
        { enabled: true, splashEnabled: true, splashStyle: 'rhine', rhineDuration: 4200, motionTier: 'off' },
        { isDark: false, instantMotionEndpoint: true, allowBootSplash: true },
      );
      const rhineSplashDomAfterOff = Boolean(document.getElementById('ds-rhine-splash'));
      const rhineMetrics = await measureNextFrameAnd400ms();

      // 2. playResume ('scan' / 'iris' / 'glitch') mid-flight -> off
      const resumeResults = {};
      for (const kind of ['scan', 'iris', 'glitch']) {
        rt.applyHostTheme({ enabled: true, motionTier: 'standard' }, { isDark: false, instantMotionEndpoint: false });
        rt.playResume(kind, { enabled: true, accent: 'rhine', motionTier: 'standard' }, {});
        await new Promise((r) => setTimeout(r, 80));
        const hadResume = document.querySelectorAll('.ds-rl-resume').length === 1;
        rafCount = 0;
        tracking = true;
        rt.applyHostTheme({ enabled: true, motionTier: 'off' }, { isDark: false, instantMotionEndpoint: true });
        const resumeAfterOff = document.querySelectorAll('.ds-rl-resume').length;
        const m = await measureNextFrameAnd400ms();
        resumeResults[kind] = { hadResume, resumeAfterOff, ...m };
      }

      // 3. access 6-step interactive splash at manual Step 01 -> off keeps #ds-rl-ac-btn clickable with 0 rAF, clicking finishes cleanly
      window.__PRISM_RHINE_SPLASH_PLAYED__ = false;
      rt.applyHostTheme(
        { enabled: true, splashEnabled: true, splashStyle: 'access', motionTier: 'standard' },
        { isDark: false, instantMotionEndpoint: false, allowBootSplash: true },
      );
      await new Promise((r) => setTimeout(r, 100));
      const accessBtnBefore = Boolean(document.getElementById('ds-rl-ac-btn'));
      rafCount = 0;
      tracking = true;
      rt.applyHostTheme(
        { enabled: true, splashEnabled: true, splashStyle: 'access', motionTier: 'off' },
        { isDark: false, instantMotionEndpoint: true, allowBootSplash: true },
      );
      const btnAfterOff = document.getElementById('ds-rl-ac-btn');
      const accessBtnPreserved = Boolean(btnAfterOff && !btnAfterOff.disabled);
      const accessIdleMetrics = await measureNextFrameAnd400ms();

      // Click Step 01 button -> advances to manual Step 02 (still preserves #ds-rl-ac-btn), then click Step 02 -> instant endpoint clears splash with 0 rAF
      rafCount = 0;
      tracking = true;
      btnAfterOff.click();
      const step2Btn = document.getElementById('ds-rl-ac-btn');
      const step2Badge = document.getElementById('ds-rl-ac-badge')?.textContent || '';
      step2Btn.click();
      const accessAfterClickMetrics = await measureNextFrameAnd400ms();
      const accessSplashAfterClick = Boolean(document.getElementById('ds-rhine-splash'));

      return {
        rhineHadSplash,
        rhineSplashDomAfterOff,
        rhineMetrics,
        resumeResults,
        accessBtnBefore,
        accessBtnPreserved,
        accessIdleMetrics,
        step2Badge,
        accessAfterClickMetrics,
        accessSplashAfterClick,
      };
    }, rhineRuntime);

    assert.equal(result.rhineHadSplash, true);
    assert.equal(result.rhineSplashDomAfterOff, false);
    assert.equal(result.rhineMetrics.nextFrameRaf, 0, 'rhine splash next-frame rAF must be 0');
    assert.equal(result.rhineMetrics.raf400, 0, 'rhine splash 400ms rAF must be 0');

    for (const kind of ['scan', 'iris', 'glitch']) {
      const r = result.resumeResults[kind];
      assert.equal(r.hadResume, true, `${kind} resume must mount`);
      assert.equal(r.resumeAfterOff, 0, `${kind} .ds-rl-resume must clear immediately on off`);
      assert.equal(r.nextFrameRaf, 0, `${kind} next-frame rAF must be 0`);
      assert.equal(r.raf400, 0, `${kind} 400ms rAF must be 0`);
    }

    assert.equal(result.accessBtnBefore, true);
    assert.equal(result.accessBtnPreserved, true, 'access splash manual step must keep #ds-rl-ac-btn clickable when motionTier=off');
    assert.equal(result.accessIdleMetrics.nextFrameRaf, 0);
    assert.equal(result.accessIdleMetrics.raf400, 0);
    assert.match(result.step2Badge, /STEP 02/i);
    assert.equal(result.accessSplashAfterClick, false, 'completing manual access steps under motionTier=off must reach endpoint immediately');
    assert.equal(result.accessAfterClickMetrics.nextFrameRaf, 0);
    assert.equal(result.accessAfterClickMetrics.raf400, 0);
  } finally {
    await browser.close();
  }
});

test('R9 (P1): destroying full host unbinds refraction controller listeners so keydown/focus/scroll cannot restart probe', async () => {
  const { pw, executablePath } = loadPlaywrightAndChrome();
  assert.ok(pw, 'Playwright required for R9 real browser test');
  const hostScript = getHostSkinScript({ includeOptical: false });
  const browser = await pw.chromium.launch({ executablePath });
  try {
    const page = await browser.newPage({ serviceWorkers: 'block' });
    await page.setContent('<!doctype html><html><head></head><body><main>hello</main></body></html>');
    const result = await page.evaluate(async (scriptSrc) => {
      const visSet = new Set();
      const origDocAdd = document.addEventListener.bind(document);
      const origDocRem = document.removeEventListener.bind(document);
      document.addEventListener = function (t, fn, o) {
        if (t === 'visibilitychange') visSet.add(fn);
        return origDocAdd(t, fn, o);
      };
      document.removeEventListener = function (t, fn, o) {
        if (t === 'visibilitychange') visSet.delete(fn);
        return origDocRem(t, fn, o);
      };

      new Function(scriptSrc)();
      const api = window.__agyPrism;
      const ctrl = window.__PRISM_REFRACTION_CTRL__;
      api.destroy();

      const visAfterDestroy = visSet.size;
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
      window.dispatchEvent(new Event('focus'));
      window.dispatchEvent(new Event('scroll'));
      document.dispatchEvent(new Event('visibilitychange'));
      await new Promise((r) => setTimeout(r, 60));

      return {
        hadCtrl: Boolean(ctrl),
        stoppedAfterEvents: Boolean(ctrl && ctrl._stopped),
        probeRunningAfterEvents: Boolean(ctrl && ctrl.isProbeRunning()),
        visAfterDestroy,
      };
    }, hostScript);

    assert.equal(result.hadCtrl, true);
    assert.equal(result.stoppedAfterEvents, true, 'refraction controller must stay _stopped=true after host destroy');
    assert.equal(result.probeRunningAfterEvents, false, 'keydown/focus/scroll after host destroy must not restart refraction probe');
    assert.equal(result.visAfterDestroy, 0, `host destroy leaked visibilitychange listener(s): ${result.visAfterDestroy}`);
  } finally {
    await browser.close();
  }
});

test('R9b (P1): full host script (optical+channels) cleans all listeners across 50 mounts + destroy and cleanly remounts on 51st load', async () => {
  const { pw, executablePath } = loadPlaywrightAndChrome();
  assert.ok(pw, 'Playwright required for R9b real browser test');
  const hostCfg = {
    skinMode: 'hybrid',
    glassSurfaces: true,
    rhine: { enabled: true, accent: 'rhine', chatBackground: 'grid' },
    modules: {
      wallpaperLayer: false,
      glassLayer: true,
      opticalPalette: true,
      opticalFacet: true,
      rippleField: false,
      microMotion: true,
      pixelCompanion: false,
      telemetryCapsules: true,
      effortAndPicker: true,
      timelineAndBubbles: false,
      launchPanel: false,
      workbenchSuite: true,
    },
    workbench: {
      hostPerf: true,
      strictInputFocus: true,
      contextMenuBtw: true,
      contextGuard: true,
      composerDrafts: true,
      inlineDiff: true,
      hostLocalization: 'auto',
    },
    appearance: { liquidGlass: { glassMaterial: 'liquid-glass', refraction: 'auto', blur: 12 } },
  };
  const hostScript = getHostSkinScript({
    includeOptical: true,
    includeChannels: true,
    includeAutoRefraction: true,
    includeObservability: true,
    config: hostCfg,
  });
  const browser = await pw.chromium.launch({ executablePath });

  try {
    const page = await browser.newPage({ serviceWorkers: 'block' });
    await page.setContent('<!doctype html><html><head></head><body><main>hello</main></body></html>');
    const result = await page.evaluate(async ({ scriptSrc, cfg }) => {
      const TRACKED = ['visibilitychange', 'focusin', 'focus', 'scroll', 'keydown', 'blur', 'pointerdown', 'change'];
      const registry = new Map();
      const normCap = (opts) => (typeof opts === 'boolean' ? opts : Boolean(opts && opts.capture));
      const addTracked = (scope, type, fn, opts) => {
        if (!TRACKED.includes(type) || typeof fn !== 'function') return;
        const cap = normCap(opts);
        const key = `${scope}:${type}`;
        const list = registry.get(key) || [];
        if (!list.some((it) => it.fn === fn && it.cap === cap)) {
          list.push({ fn, cap });
          registry.set(key, list);
        }
      };
      const remTracked = (scope, type, fn, opts) => {
        if (!TRACKED.includes(type) || typeof fn !== 'function') return;
        const cap = normCap(opts);
        const key = `${scope}:${type}`;
        const list = registry.get(key);
        if (!list) return;
        const next = list.filter((it) => !(it.fn === fn && it.cap === cap));
        if (next.length) registry.set(key, next);
        else registry.delete(key);
      };

      const origWinAdd = window.addEventListener.bind(window);
      const origWinRem = window.removeEventListener.bind(window);
      window.addEventListener = function (t, fn, o) {
        addTracked('window', t, fn, o);
        return origWinAdd(t, fn, o);
      };
      window.removeEventListener = function (t, fn, o) {
        remTracked('window', t, fn, o);
        return origWinRem(t, fn, o);
      };

      const origDocAdd = document.addEventListener.bind(document);
      const origDocRem = document.removeEventListener.bind(document);
      document.addEventListener = function (t, fn, o) {
        addTracked('document', t, fn, o);
        return origDocAdd(t, fn, o);
      };
      document.removeEventListener = function (t, fn, o) {
        remTracked('document', t, fn, o);
        return origDocRem(t, fn, o);
      };

      if (window.MediaQueryList && window.MediaQueryList.prototype) {
        const mqlProto = window.MediaQueryList.prototype;
        const origMqlAdd = mqlProto.addEventListener;
        const origMqlRem = mqlProto.removeEventListener;
        mqlProto.addEventListener = function (t, fn, o) {
          addTracked('mql', t, fn, o);
          return origMqlAdd.call(this, t, fn, o);
        };
        mqlProto.removeEventListener = function (t, fn, o) {
          remTracked('mql', t, fn, o);
          return origMqlRem.call(this, t, fn, o);
        };
      }

      window.__PRISM_CONFIG__ = cfg;
      for (let i = 0; i < 50; i += 1) {
        new Function(scriptSrc)();
        window.__agyPrism.applyPayload({
          skinEnabled: true,
          config: cfg,
          activeItem: null,
          composition: { skinMode: 'hybrid', effectiveModules: cfg.modules },
        });
      }

      const ch26Mounted = Boolean(window.__PRISM_CH26_HOST_PERF__ && document.documentElement.getAttribute('data-prism-host-perf') === 'on');
      const ctrl50 = window.__PRISM_REFRACTION_CTRL__;
      window.__agyPrism.destroy();

      const remainingListeners = {};
      for (const [k, list] of registry.entries()) {
        if (list.length > 0) remainingListeners[k] = list.length;
      }

      window.dispatchEvent(new Event('focus'));
      window.dispatchEvent(new Event('scroll'));
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
      document.dispatchEvent(new Event('visibilitychange'));
      await new Promise((r) => setTimeout(r, 60));

      const stoppedAfterDestroy = Boolean(ctrl50 && ctrl50._stopped);
      const probeRunningAfterDestroy = Boolean(ctrl50 && ctrl50.isProbeRunning());

      // 51st remount must cleanly recreate host & refraction controller
      new Function(scriptSrc)();
      window.__agyPrism.applyPayload({
        skinEnabled: true,
        config: cfg,
        activeItem: null,
        composition: { skinMode: 'hybrid', effectiveModules: cfg.modules },
      });
      const alive51 = Boolean(window.__agyPrism && window.__agyPrism.alive && window.__agyPrism.alive());
      const ctrl51 = window.__PRISM_REFRACTION_CTRL__;
      const stopped51BeforeEvents = Boolean(ctrl51 && ctrl51._stopped);
      window.dispatchEvent(new Event('scroll'));
      window.dispatchEvent(new Event('focus'));
      const scrolling51 = Boolean(ctrl51 && ctrl51.getState && ctrl51.getState().scrolling);
      const probeRunning51 = Boolean(ctrl51 && ctrl51.isProbeRunning && ctrl51.isProbeRunning());

      window.__agyPrism.destroy();
      return {
        ch26Mounted,
        remainingListeners,
        stoppedAfterDestroy,
        probeRunningAfterDestroy,
        alive51,
        stopped51BeforeEvents,
        scrolling51,
        probeRunning51,
      };
    }, { scriptSrc: hostScript, cfg: hostCfg });

    assert.equal(result.ch26Mounted, true, 'ch26-host-perf must mount with __PRISM_CONFIG__');
    assert.deepEqual(
      result.remainingListeners,
      {},
      `full host destroy after 50 mounts leaked listener(s): ${JSON.stringify(result.remainingListeners)}`,
    );
    assert.equal(result.stoppedAfterDestroy, true);
    assert.equal(result.probeRunningAfterDestroy, false);
    assert.equal(result.alive51, true, '51st host mount must restore __agyPrism.alive() === true');
    assert.equal(result.stopped51BeforeEvents, false, '51st host mount must create active refraction controller');
    assert.equal(result.scrolling51 || result.probeRunning51, true, '51st host mount must respond to scroll/focus events');
  } finally {
    await browser.close();
  }
});

test('R11 (P1): scripts/dsh-live-preview-server.mjs and full src/scripts/sidecars tree contain zero transition:all or backdrop-filter transitions', () => {
  const previewSrc = readFileSync(resolve('scripts/dsh-live-preview-server.mjs'), 'utf8');
  const allMatches = [...previewSrc.matchAll(/transition(?:-property)?\s*:\s*[^;}\n'"`]*\ball\b/gi)].map((m) => m[0]);
  assert.deepEqual(allMatches, [], `dsh-live-preview-server.mjs still has transition:all: ${allMatches.join(' | ')}`);

  const batch4TestSrc = readFileSync(resolve('tests/stability-batch4-ui-and-css.test.mjs'), 'utf8');
  assert.match(batch4TestSrc, /scripts\/dsh-live-preview-server\.mjs/, 'batch4 transition audit must include scripts/dsh-live-preview-server.mjs');
  assert.match(batch4TestSrc, /SCAN_ROOT_DIRS\s*=\s*\['src',\s*'scripts',\s*'sidecars'\]/, 'batch4 transition audit must recursively scan src/, scripts/, sidecars/');
  assert.match(batch4TestSrc, /stripCommentsForTransitionScan/, 'batch4 transition audit must strip comments with lexical state machine');
  for (const ext of ['.css', '.html', '.js', '.mjs']) {
    assert.ok(batch4TestSrc.includes(ext), `batch4 transition audit must cover ${ext}`);
  }
});

test('R12 (P2): Studio UI clearly pauses glassLayer when wallpaper library is empty or activeWallpaperId is invalid, and restores on valid wallpaper', async () => {
  const { pw, executablePath } = loadPlaywrightAndChrome();
  assert.ok(pw, 'Playwright required for R12 browser test');
  const html = readFileSync(resolve('src/studio-ui/dist/index.html'), 'utf8');
  const browser = await pw.chromium.launch({ executablePath });
  try {
    const page = await browser.newPage({ viewport: { width: 520, height: 850 }, serviceWorkers: 'block' });
    let items = [];
    let activeWallpaperId = '';
    await page.route('**/*', async (route) => {
      const { pathname, origin } = new URL(route.request().url());
      if (origin !== 'http://studio.test') return route.abort();
      if (pathname === '/') return route.fulfill({ contentType: 'text/html', body: html });
      if (pathname === '/preload.js') return route.fulfill({ contentType: 'text/javascript', body: '' });
      if (pathname.includes('/icon')) return route.fulfill({ status: 404 });
      if (pathname === '/api/state') {
        return route.fulfill({
          json: {
            apps: [{ id: 'antigravity', name: 'Antigravity', installed: true, skinEnabled: true }],
            items,
            v5Store: {
              version: 5,
              global: {
                skinMode: 'wallpaper',
                activeWallpaperId,
                modules: { wallpaperLayer: true, glassLayer: true },
              },
              apps: {},
            },
          },
        });
      }
      return route.fulfill({ json: { ok: true } });
    });

    // 1. Empty wallpaper library
    await page.goto('http://studio.test/');
    await page.locator('.ds-modules-details summary').click();
    const emptyState = await page.evaluate(() => {
      const cb = document.querySelector('[data-module-toggle="glassLayer"]');
      const pill = cb ? cb.closest('.ds-mod-pill') : null;
      const note = document.querySelector('.ds-conflict-note');
      return {
        checked: Boolean(cb && cb.checked),
        pausedAttr: pill ? pill.getAttribute('data-module-paused') : null,
        pillText: pill ? pill.textContent : '',
        noteText: note ? note.textContent : '',
      };
    });
    assert.equal(emptyState.checked, true, 'user glassLayer preference must remain preserved');
    assert.equal(emptyState.pausedAttr, '1', 'glassLayer pill must show paused state when wallpaper library is empty');
    assert.match(emptyState.pillText + ' ' + emptyState.noteText, /已暂停.*添加壁纸后恢复/);

    // 2. Non-empty library but activeWallpaperId points to an invalid ID
    items = [{ id: 'wp-valid', title: 'Valid WP', mediaUrl: 'http://studio.test/wp.jpg' }];
    activeWallpaperId = 'wp-missing-id';
    await page.goto('http://studio.test/');
    await page.locator('.ds-modules-details summary').click();
    const invalidIdState = await page.evaluate(() => {
      const pill = document.querySelector('[data-module-toggle="glassLayer"]')?.closest('.ds-mod-pill');
      return { pausedAttr: pill ? pill.getAttribute('data-module-paused') : null };
    });
    assert.equal(invalidIdState.pausedAttr, '1', 'invalid activeWallpaperId must also pause glassLayer');

    // 3. Valid activeWallpaperId -> glassLayer resumes active
    activeWallpaperId = 'wp-valid';
    await page.goto('http://studio.test/');
    await page.locator('.ds-modules-details summary').click();
    const validState = await page.evaluate(() => {
      const cb = document.querySelector('[data-module-toggle="glassLayer"]');
      const pill = cb ? cb.closest('.ds-mod-pill') : null;
      return {
        checked: Boolean(cb && cb.checked),
        pausedAttr: pill ? pill.getAttribute('data-module-paused') : null,
      };
    });
    assert.equal(validState.checked, true);
    assert.equal(validState.pausedAttr, null, 'valid wallpaper must clear glassLayer paused state');
  } finally {
    await browser.close();
  }
});

test('R12b (P2): daemon (empty/invalid/valid/cold-start), buildClientSkinPayload, and wallpaper-inject host agree with Studio UI on glassLayer pause/resume & codex-minimal', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-r12b-'));
  const mediaDir = join(tmp, 'v4');
  const v5Dir = join(tmp, 'v5');
  const legacyDir = join(tmp, 'legacy');
  const emptyAgyCfg = join(tmp, 'empty-agy-cfg');
  mkdirSync(mediaDir, { recursive: true });
  mkdirSync(v5Dir, { recursive: true });
  mkdirSync(legacyDir, { recursive: true });
  mkdirSync(emptyAgyCfg, { recursive: true });
  const prevAgEnv = process.env.ANTIGRAVITY_CONFIG_DIR;
  process.env.ANTIGRAVITY_CONFIG_DIR = emptyAgyCfg;

  const PNG_1X1 = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
    'base64',
  );
  const DATA_PNG_1X1 = `data:image/png;base64,${PNG_1X1.toString('base64')}`;

  let daemon = await startStudioDaemon({
    port: 0,
    dataDir: mediaDir,
    v5DataDir: v5Dir,
    legacyRoot: legacyDir,
    skipV3Migration: true,
    skipV4Migration: true,
    skipStartupScan: true,
    disableDeferredScan: true,
    skipInitialAppsScan: true,
    autoPoll: false,
    isolateDshDir: true,
  });
  let baseUrl = `http://127.0.0.1:${daemon.port}`;
  let token = daemon.token;
  let daemon2 = null;

  try {
    // 1. Empty library -> glassLayer requested=true, effective=false
    let cfgRes = await httpJson(baseUrl, '/api/apps/antigravity/config', {
      method: 'POST',
      token,
      body: { skinMode: 'wallpaper', modules: { wallpaperLayer: true, glassLayer: true } },
    });
    assert.equal(cfgRes.status, 200);
    assert.equal(cfgRes.data.composition?.requestedModules?.glassLayer, true);
    assert.equal(cfgRes.data.composition?.effectiveModules?.glassLayer, false, 'empty library must pause glassLayer');
    let stRes = await httpJson(baseUrl, '/api/state', { token });
    assert.equal(stRes.data.apps?.find((a) => a.id === 'antigravity')?.composition?.effectiveModules?.glassLayer, false);

    // Upload a valid wallpaper and scan library
    const upResp = await fetch(`${baseUrl}/api/library/upload?filename=r12-wall.png`, {
      method: 'POST',
      headers: {
        'X-Sidecar-Token': token,
        'Content-Type': 'image/png',
        'X-Filename': 'r12-wall.png',
      },
      body: PNG_1X1,
    });
    assert.equal(upResp.status, 200);
    const upJson = await upResp.json();
    const validWallId = upJson?.item?.id;
    assert.ok(validWallId, `upload must return item.id: ${JSON.stringify(upJson)}`);
    assert.equal((await httpJson(baseUrl, '/api/library/scan', { method: 'POST', token, body: {} })).status, 200);

    // 2. Non-empty library + INVALID activeWallpaperId -> MUST NOT fall back to validWallId; glassLayer MUST stay paused
    cfgRes = await httpJson(baseUrl, '/api/apps/antigravity/config', {
      method: 'POST',
      token,
      body: { skinMode: 'wallpaper', activeWallpaperId: 'wp-invalid-missing-id', modules: { wallpaperLayer: true, glassLayer: true } },
    });
    assert.equal(cfgRes.status, 200);
    assert.equal(cfgRes.data.composition?.requestedModules?.glassLayer, true);
    assert.equal(
      cfgRes.data.composition?.effectiveModules?.glassLayer,
      false,
      'invalid activeWallpaperId with non-empty library must pause glassLayer instead of falling back to another wallpaper',
    );
    stRes = await httpJson(baseUrl, '/api/state', { token });
    assert.equal(
      stRes.data.apps?.find((a) => a.id === 'antigravity')?.composition?.effectiveModules?.glassLayer,
      false,
      '/api/state must also report glassLayer paused for invalid activeWallpaperId',
    );
    const invalidPayload = buildClientSkinPayload(cfgRes.data.effective, null, '');
    assert.equal(invalidPayload.composition?.effectiveModules?.glassLayer, false);

    // 3. Switch back to valid activeWallpaperId WITHOUT re-toggling glassLayer -> automatically resumes effective=true
    cfgRes = await httpJson(baseUrl, '/api/apps/antigravity/config', {
      method: 'POST',
      token,
      body: { activeWallpaperId: validWallId },
    });
    assert.equal(cfgRes.status, 200);
    assert.equal(cfgRes.data.composition?.requestedModules?.glassLayer, true);
    assert.equal(cfgRes.data.composition?.effectiveModules?.glassLayer, true, 'valid activeWallpaperId must auto-resume glassLayer without re-toggling');

    // 4. Cold-start daemon BEFORE calling /api/state or /api/library:
    //    valid activeWallpaperId must resolve glassLayer=true, invalid ID must still resolve glassLayer=false
    await daemon.close();
    daemon = null;
    daemon2 = await startStudioDaemon({
      port: 0,
      dataDir: mediaDir,
      v5DataDir: v5Dir,
      legacyRoot: legacyDir,
      skipV3Migration: true,
      skipV4Migration: true,
      skipStartupScan: false,
      disableDeferredScan: true,
      skipInitialAppsScan: true,
      autoPoll: false,
      isolateDshDir: true,
    });
    const baseUrl2 = `http://127.0.0.1:${daemon2.port}`;
    const token2 = daemon2.token;

    const coldValid = await httpJson(baseUrl2, '/api/apps/antigravity/config', {
      method: 'POST',
      token: token2,
      body: { skinMode: 'wallpaper', activeWallpaperId: validWallId, modules: { wallpaperLayer: true, glassLayer: true } },
    });
    assert.equal(coldValid.status, 200);
    assert.equal(
      coldValid.data.composition?.effectiveModules?.glassLayer,
      true,
      'cold-start daemon before /api/state must still find valid activeWallpaperId and keep glassLayer=true',
    );

    const coldInvalid = await httpJson(baseUrl2, '/api/apps/antigravity/config', {
      method: 'POST',
      token: token2,
      body: { activeWallpaperId: 'wp-invalid-cold' },
    });
    assert.equal(coldInvalid.status, 200);
    assert.equal(
      coldInvalid.data.composition?.effectiveModules?.glassLayer,
      false,
      'cold-start daemon with invalid activeWallpaperId must pause glassLayer',
    );
  } finally {
    if (prevAgEnv === undefined) delete process.env.ANTIGRAVITY_CONFIG_DIR;
    else process.env.ANTIGRAVITY_CONFIG_DIR = prevAgEnv;
    if (daemon) await daemon.close();
    if (daemon2) await daemon2.close();
    rmSync(tmp, { recursive: true, force: true });
  }

  // Part 2: wallpaper-inject.js host in real Chromium WITHOUT passing payload.composition
  const { pw, executablePath } = loadPlaywrightAndChrome();
  assert.ok(pw, 'Playwright required for R12b host browser test');
  const hostScript = getHostSkinScript({ includeOptical: false, includeChannels: false });
  const browser = await pw.chromium.launch({ executablePath });
  try {
    const page = await browser.newPage({ serviceWorkers: 'block' });
    await page.setContent('<!doctype html><html><head></head><body><div id="root"></div></body></html>');
    const hostRes = await page.evaluate(({ scriptSrc, dataPng }) => {
      new Function(scriptSrc)();
      const api = window.__agyPrism;

      // (a) wallpaper mode with activeItem: null and NO composition -> data-prism-glass MUST be 'off'
      api.applyPayload({
        skinEnabled: true,
        config: { skinMode: 'wallpaper', modules: { wallpaperLayer: true, glassLayer: true } },
        activeItem: null,
      });
      const glassNoItem = document.documentElement.getAttribute('data-prism-glass');

      // (b) wallpaper mode with empty-URL activeItem and NO composition -> data-prism-glass MUST be 'off'
      api.applyPayload({
        skinEnabled: true,
        config: { skinMode: 'wallpaper', modules: { wallpaperLayer: true, glassLayer: true } },
        activeItem: { id: 'wp-empty', kind: 'image', mediaUrl: '', thumbUrl: '' },
      });
      const glassEmptyUrls = document.documentElement.getAttribute('data-prism-glass');

      // (c) codex-minimal mode with valid item and NO composition -> data-prism-glass MUST be 'off'
      api.applyPayload({
        skinEnabled: true,
        config: { skinMode: 'codex-minimal' },
        activeItem: { id: 'wp-1', kind: 'image', mediaUrl: dataPng },
      });
      const glassCodexMinimal = document.documentElement.getAttribute('data-prism-glass');

      // (d) wallpaper mode: null item -> updateConfig keeps 'off'; then valid activeItem resumes 'on'
      api.applyPayload({
        skinEnabled: true,
        config: { skinMode: 'wallpaper', modules: { wallpaperLayer: true, glassLayer: true } },
        activeItem: null,
        composition: { skinMode: 'wallpaper', effectiveModules: { wallpaperLayer: true, glassLayer: false } },
      });
      api.updateConfig({ glassBlur: 14 });
      const glassAfterUpdateNoWall = document.documentElement.getAttribute('data-prism-glass');

      api.applyPayload({
        skinEnabled: true,
        config: { skinMode: 'wallpaper', modules: { wallpaperLayer: true, glassLayer: true } },
        activeItem: { id: 'wp-1', kind: 'image', mediaUrl: dataPng },
      });
      const glassValidWall = document.documentElement.getAttribute('data-prism-glass');

      api.destroy();
      return {
        glassNoItem,
        glassEmptyUrls,
        glassCodexMinimal,
        glassAfterUpdateNoWall,
        glassValidWall,
      };
    }, { scriptSrc: hostScript, dataPng: DATA_PNG_1X1 });

    assert.equal(hostRes.glassNoItem, 'off', 'host without activeItem must force data-prism-glass=off');
    assert.equal(hostRes.glassEmptyUrls, 'off', 'host with empty media URLs must force data-prism-glass=off');
    assert.equal(hostRes.glassCodexMinimal, 'off', 'host in codex-minimal mode without composition must force data-prism-glass=off');
    assert.equal(hostRes.glassAfterUpdateNoWall, 'off', 'host updateConfig without valid wallpaper must keep data-prism-glass=off');
    assert.equal(hostRes.glassValidWall, 'on', 'host with valid wallpaper must restore data-prism-glass=on');
  } finally {
    await browser.close();
  }
});

test('R13 (P2): standalone DSH preview exposes all 5 modes matching MODE_PRESET_MODULES field-for-field, app.mjs drops FourMode naming, and smoke keeps exact 17px + 3-way slider assertions', () => {
  const previewSrc = readFileSync(resolve('scripts/dsh-live-preview-server.mjs'), 'utf8');
  for (const modeId of ['optical', 'wallpaper', 'hybrid', 'codex-minimal', 'rhine-lab']) {
    assert.ok(previewSrc.includes(`data-mode="${modeId}"`), `dsh-live-preview-server.mjs missing mode button ${modeId}`);
  }
  assert.match(previewSrc, /mode === ['"]rhine-lab['"]/, 'dsh-live-preview-server.mjs presetModulesForMode must handle rhine-lab');

  // Extract presetModulesForMode(mode) from dsh-live-preview-server.mjs and assert field-level equality with MODE_PRESET_MODULES
  const fnMatch = previewSrc.match(/function\s+presetModulesForMode\s*\(\s*mode\s*\)\s*\{([\s\S]*?)\n\s*\}/);
  assert.ok(fnMatch, 'dsh-live-preview-server.mjs must define presetModulesForMode(mode)');
  const presetModulesForMode = new Function('mode', fnMatch[1]);
  const CORE_7_MODULE_KEYS = [
    'wallpaperLayer',
    'glassLayer',
    'opticalPalette',
    'opticalFacet',
    'rippleField',
    'microMotion',
    'pixelCompanion',
  ];
  for (const modeId of ['optical', 'wallpaper', 'hybrid', 'codex-minimal', 'rhine-lab']) {
    const previewMods = presetModulesForMode(modeId);
    const canonicalMods = Object.fromEntries(CORE_7_MODULE_KEYS.map((k) => [k, MODE_PRESET_MODULES[modeId][k]]));
    assert.deepEqual(
      previewMods,
      canonicalMods,
      `dsh-live-preview-server presetModulesForMode(${modeId}) must match MODE_PRESET_MODULES core 7 fields`,
    );
  }

  // Command palette (buildCommands) must cover all 5 modes
  const cmdMatch = previewSrc.match(/var buildCommands = function \(\) \{[\s\S]*?\n\s*\};/);
  assert.ok(cmdMatch, 'dsh-live-preview-server.mjs must define buildCommands');
  for (const modeId of ['optical', 'wallpaper', 'hybrid', 'codex-minimal', 'rhine-lab']) {
    assert.ok(
      cmdMatch[0].includes(`presetModulesForMode('${modeId}')`) || cmdMatch[0].includes(`presetModulesForMode("${modeId}")`),
      `dsh-live-preview-server.mjs buildCommands missing mode '${modeId}'`,
    );
  }

  const appSrc = readFileSync(resolve('src/studio-ui/app.mjs'), 'utf8');
  assert.doesNotMatch(appSrc, /renderFourModePanel/, 'app.mjs must rename stale renderFourModePanel to renderFiveModePanel');
  assert.doesNotMatch(appSrc, /Four starter modes/, 'app.mjs must update stale Four starter modes comment');

  const smokeSrc = readFileSync(resolve('tests/studio-browser-smoke.cjs'), 'utf8');
  assert.match(smokeSrc, /'17px'|"17px"/, 'studio-browser-smoke.cjs must preserve deterministic 17px blur assertion');
  assert.match(smokeSrc, /Slider drag preview must exactly match input\.value/, 'studio-browser-smoke.cjs must preserve 3-way slider drag consistency');
  assert.match(smokeSrc, /Slider POST payload glassBlur must match input\.value & preview/, 'studio-browser-smoke.cjs must preserve POST glassBlur consistency');
});

test('R3c (P0): querySqliteReadonly and /api/analytics/usage gracefully handle Windows exclusive file lock (FileShare.None) and directory-typed state.vscdb without 500', async () => {
  async function spawnPsExclusiveLock(targetFile) {
    const psCmd = [
      `$p = '${targetFile.replace(/'/g, "''")}';`,
      `$fs = [System.IO.File]::Open($p, [System.IO.FileMode]::Open, [System.IO.FileAccess]::ReadWrite, [System.IO.FileShare]::None);`,
      `Write-Output 'LOCKED';`,
      `[Console]::Out.Flush();`,
      `[Console]::In.ReadLine() | Out-Null;`,
      `$fs.Close();`,
    ].join(' ');
    const child = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', psCmd], {
      stdio: ['pipe', 'pipe', 'pipe'],
      windowsHide: true,
    });
    await new Promise((resolveLock, rejectLock) => {
      const timer = setTimeout(() => rejectLock(new Error('powershell exclusive lock helper timeout')), 8000);
      let buf = '';
      child.stdout.setEncoding('utf8');
      child.stdout.on('data', (chunk) => {
        buf += chunk;
        if (buf.includes('LOCKED')) {
          clearTimeout(timer);
          resolveLock();
        }
      });
      child.once('error', (err) => {
        clearTimeout(timer);
        rejectLock(err);
      });
      child.once('exit', (code) => {
        if (!buf.includes('LOCKED')) {
          clearTimeout(timer);
          rejectLock(new Error(`powershell exclusive lock exited early (${code})`));
        }
      });
    });
    return async () => {
      try { child.stdin.end('\n'); } catch {}
      await new Promise((resolveExit) => {
        const killer = setTimeout(() => {
          try { child.kill('SIGKILL'); } catch {}
          resolveExit();
        }, 2000);
        child.once('exit', () => {
          clearTimeout(killer);
          resolveExit();
        });
      });
    };
  }

  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const tmp = mkdtempSync(join(tmpdir(), 'ds-r3c-'));
  const cleanups = [];

  try {
    // Subcase A1 & A2 (Windows real exclusive lock FileShare.None)
    if (process.platform === 'win32') {
      // A1: direct querySqliteReadonly against exclusively locked SQLite file must not throw
      const lockDbPath = join(tmp, 'direct-locked.vscdb');
      {
        const db = new DatabaseSync(lockDbPath);
        db.exec('CREATE TABLE ItemTable (key TEXT PRIMARY KEY, value TEXT);');
        db.prepare('INSERT INTO ItemTable (key, value) VALUES (?, ?)').run('k', 'v');
        db.close();
      }
      const releaseDirect = await spawnPsExclusiveLock(lockDbPath);
      cleanups.push(releaseDirect);
      let directRes;
      try {
        directRes = await querySqliteReadonly(lockDbPath, (db) => db.prepare('SELECT value FROM ItemTable WHERE key=?').get('k'));
      } finally {
        await releaseDirect();
        closeReadonlyDb(lockDbPath);
      }
      assert.equal(directRes.ok, false, `querySqliteReadonly under FileShare.None must return ok=false, got ${JSON.stringify(directRes)}`);
      assert.ok(typeof directRes.error === 'string' && directRes.error.length > 0, `querySqliteReadonly under lock must include error string, got ${JSON.stringify(directRes)}`);

      // After unlock, querySqliteReadonly must succeed cleanly
      const recoveredRes = await querySqliteReadonly(lockDbPath, (db) => db.prepare('SELECT value FROM ItemTable WHERE key=?').get('k'));
      closeReadonlyDb(lockDbPath);
      assert.equal(recoveredRes.ok, true, `querySqliteReadonly after unlock must recover: ${JSON.stringify(recoveredRes)}`);
      assert.equal(recoveredRes.data?.value, 'v');

      // A2: studio-daemon with cached 135-token snapshot -> FileShare.None lock -> HTTP 200 preserving snapshot + staleAsOf
      const d1Root = join(tmp, 'd1');
      const m1 = join(d1Root, 'v4');
      const v1 = join(d1Root, 'v5');
      const l1 = join(d1Root, 'legacy');
      mkdirSync(m1, { recursive: true });
      mkdirSync(v1, { recursive: true });
      mkdirSync(l1, { recursive: true });
      const db1Path = join(v1, 'state.vscdb');
      {
        const db = new DatabaseSync(db1Path);
        db.exec('CREATE TABLE ItemTable (key TEXT PRIMARY KEY, value TEXT);');
        const history = [{ date: todayStr, calls: 1, tokensByFamily: { gemini: 135, claude: 0, gpt: 0, other: 0 } }];
        db.prepare('INSERT INTO ItemTable (key, value) VALUES (?, ?)').run('dreamskin.usageHistory182', JSON.stringify(history));
        db.close();
      }
      const daemon1 = await startStudioDaemon({
        port: 0,
        dataDir: m1,
        v5DataDir: v1,
        legacyRoot: l1,
        skipV3Migration: true,
        skipV4Migration: true,
        skipStartupScan: true,
        disableDeferredScan: true,
        skipInitialAppsScan: true,
        autoPoll: false,
        isolateDshDir: true,
      });
      cleanups.push(async () => {
        closeReadonlyDb(db1Path);
        await daemon1.close();
      });

      const baseUrl1 = `http://127.0.0.1:${daemon1.port}`;
      const warmRes = await httpJson(baseUrl1, '/api/analytics/usage?refresh=1', { token: daemon1.token });
      assert.equal(warmRes.status, 200);
      assert.ok((warmRes.data?.usage?.totalTokens || 0) >= 135, `expected warm totalTokens >= 135, got ${JSON.stringify(warmRes.data)}`);

      // Simulate idle pool handle closed before external process acquires FileShare.None lock
      closeReadonlyDb(db1Path);
      const releaseDb1 = await spawnPsExclusiveLock(db1Path);
      cleanups.push(releaseDb1);
      const lockedDaemonRes = await httpJson(baseUrl1, '/api/analytics/usage?refresh=1', { token: daemon1.token });
      await releaseDb1();
      assert.equal(lockedDaemonRes.status, 200, `daemon /api/analytics/usage?refresh=1 under FileShare.None lock must return HTTP 200, got ${lockedDaemonRes.status}: ${JSON.stringify(lockedDaemonRes.data)}`);
      assert.ok((lockedDaemonRes.data?.usage?.totalTokens || 0) >= 135, `cached snapshot must be preserved under lock, got ${JSON.stringify(lockedDaemonRes.data)}`);
      assert.ok(lockedDaemonRes.data?.usage?.sourceStats?.staleAsOf, `staleAsOf must be set when falling back to cached snapshot under lock: ${JSON.stringify(lockedDaemonRes.data?.usage?.sourceStats)}`);

      // A3: studio-daemon uncached when state.vscdb is already FileShare.None locked -> HTTP 200 graceful degrade
      const d2Root = join(tmp, 'd2');
      const m2 = join(d2Root, 'v4');
      const v2 = join(d2Root, 'v5');
      const l2 = join(d2Root, 'legacy');
      mkdirSync(m2, { recursive: true });
      mkdirSync(v2, { recursive: true });
      mkdirSync(l2, { recursive: true });
      const db2Path = join(v2, 'state.vscdb');
      {
        const db = new DatabaseSync(db2Path);
        db.exec('CREATE TABLE ItemTable (key TEXT PRIMARY KEY, value TEXT);');
        db.close();
      }
      const releaseDb2 = await spawnPsExclusiveLock(db2Path);
      cleanups.push(releaseDb2);
      const daemon2 = await startStudioDaemon({
        port: 0,
        dataDir: m2,
        v5DataDir: v2,
        legacyRoot: l2,
        skipV3Migration: true,
        skipV4Migration: true,
        skipStartupScan: true,
        disableDeferredScan: true,
        skipInitialAppsScan: true,
        autoPoll: false,
        isolateDshDir: true,
      });
      cleanups.push(async () => {
        closeReadonlyDb(db2Path);
        await daemon2.close();
      });
      const uncachedLockRes = await httpJson(`http://127.0.0.1:${daemon2.port}`, '/api/analytics/usage?refresh=1', { token: daemon2.token });
      await releaseDb2();
      assert.equal(uncachedLockRes.status, 200, `uncached daemon /api/analytics/usage?refresh=1 under FileShare.None lock must return HTTP 200, got ${uncachedLockRes.status}: ${JSON.stringify(uncachedLockRes.data)}`);
    }

    // Subcase B: directory-typed state.vscdb must not throw in querySqliteReadonly or 500 in daemon
    const d3Root = join(tmp, 'd3');
    const m3 = join(d3Root, 'v4');
    const v3 = join(d3Root, 'v5');
    const l3 = join(d3Root, 'legacy');
    mkdirSync(m3, { recursive: true });
    mkdirSync(v3, { recursive: true });
    mkdirSync(l3, { recursive: true });
    const dirDbPath = join(v3, 'state.vscdb');
    mkdirSync(dirDbPath, { recursive: true });

    const dirQueryRes = await querySqliteReadonly(dirDbPath, (db) => db.prepare('SELECT 1').get());
    assert.equal(dirQueryRes.ok, false, `querySqliteReadonly on directory path must return ok=false, got ${JSON.stringify(dirQueryRes)}`);
    assert.ok(typeof dirQueryRes.error === 'string' && dirQueryRes.error.length > 0, `querySqliteReadonly on directory path must report error, got ${JSON.stringify(dirQueryRes)}`);

    const daemon3 = await startStudioDaemon({
      port: 0,
      dataDir: m3,
      v5DataDir: v3,
      legacyRoot: l3,
      skipV3Migration: true,
      skipV4Migration: true,
      skipStartupScan: true,
      disableDeferredScan: true,
      skipInitialAppsScan: true,
      autoPoll: false,
      isolateDshDir: true,
    });
    cleanups.push(async () => {
      closeReadonlyDb(dirDbPath);
      await daemon3.close();
    });
    const dirDaemonRes = await httpJson(`http://127.0.0.1:${daemon3.port}`, '/api/analytics/usage?refresh=1', { token: daemon3.token });
    assert.equal(dirDaemonRes.status, 200, `daemon /api/analytics/usage?refresh=1 with directory state.vscdb must return HTTP 200, got ${dirDaemonRes.status}: ${JSON.stringify(dirDaemonRes.data)}`);
  } finally {
    for (const fn of cleanups.reverse()) {
      try { await fn(); } catch {}
    }
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('R1f (P0): Studio UI unifies /api/apps/:id/restore applyFailed (200) and 500 rollback across header switch, apps tab restore, and conflict yield', async () => {
  const { pw, executablePath } = loadPlaywrightAndChrome();
  assert.ok(pw, 'Playwright required for R1f browser test');
  const html = readFileSync(resolve('src/studio-ui/dist/index.html'), 'utf8');
  const browser = await pw.chromium.launch({ executablePath });
  try {
    const page = await browser.newPage({ viewport: { width: 1040, height: 900 }, serviceWorkers: 'block' });
    page.setDefaultTimeout(6000);
    const pageErrors = [];
    page.on('pageerror', (err) => pageErrors.push(err?.message || String(err)));
    await page.addInitScript(() => {
      window.__r1fUnhandled = [];
      window.addEventListener('unhandledrejection', (e) => {
        window.__r1fUnhandled.push(String(e?.reason?.message || e?.reason || 'unhandled'));
      });
    });

    let restoreMode = 'apply-failed'; // 'apply-failed' | 'write-500'
    let serverSkinEnabled = true;
    let stateCalls = 0;
    let restoreCalls = 0;

    await page.route('**/*', async (route) => {
      const { pathname, origin } = new URL(route.request().url());
      if (origin !== 'http://studio.test') return route.abort();
      if (pathname === '/') return route.fulfill({ contentType: 'text/html', body: html });
      if (pathname === '/preload.js') return route.fulfill({ contentType: 'text/javascript', body: '' });
      if (pathname.includes('/icon')) return route.fulfill({ status: 404 });
      if (pathname === '/api/state') {
        stateCalls += 1;
        return route.fulfill({
          json: {
            coexistMode: 'standalone',
            apps: [
              {
                id: 'antigravity',
                name: 'Antigravity',
                installed: true,
                skinEnabled: serverSkinEnabled,
                pluginConflicts: [{ id: 'obsidian-prism', name: 'Obsidian Prism', enabled: true }],
              },
            ],
            items: [],
            v5Store: {
              version: 5,
              global: { skinMode: 'rhine-lab', themeMode: 'light', rhine: { enabled: true, accent: 'life' } },
              apps: {
                antigravity: {
                  skinEnabled: serverSkinEnabled,
                  inheritGlobal: false,
                  overrides: { skinMode: 'rhine-lab', rhine: { enabled: true, accent: 'life' } },
                },
              },
            },
          },
        });
      }
      if (pathname === '/api/apps/antigravity/restore' && route.request().method() === 'POST') {
        restoreCalls += 1;
        if (restoreMode === 'write-500') {
          return route.fulfill({ status: 500, json: { ok: false, error: 'disk fail' } });
        }
        serverSkinEnabled = false;
        return route.fulfill({
          status: 200,
          json: {
            ok: false,
            saved: true,
            applyFailed: true,
            appId: 'antigravity',
            error: 'simulated restore fail',
            entry: { skinEnabled: false },
          },
        });
      }
      return route.fulfill({ json: { ok: true } });
    });

    const readToast = () => page.evaluate(() => document.getElementById('ds-toast')?.textContent || '');
    const readPill = () => page.evaluate(() => document.getElementById('ds-save-status-pill')?.textContent || '');
    const readUnhandled = () => page.evaluate(() => window.__r1fUnhandled.slice());

    await page.goto('http://studio.test/');
    await page.locator('#ds-app-enabled-toggle').waitFor();

    // (a-1) Header switch pause -> HTTP 200 applyFailed
    restoreMode = 'apply-failed';
    serverSkinEnabled = true;
    let beforeState = stateCalls;
    let beforeRestore = restoreCalls;
    await page.locator('#ds-app-enabled-toggle').uncheck({ force: true });
    await page.locator('#ds-toast').waitFor();
    await page.waitForTimeout(80);
    assert.equal(restoreCalls, beforeRestore + 1);
    assert.ok(stateCalls > beforeState, 'header switch applyFailed must call loadState()');
    const toastA1 = await readToast();
    const pillA1 = await readPill();
    assert.doesNotMatch(toastA1, /已暂停当前软件换肤/, `header switch applyFailed must NOT report success toast, got "${toastA1}"`);
    assert.match(toastA1, /还原失败/, `header switch applyFailed must show restore failure toast, got "${toastA1}"`);
    assert.match(pillA1, /已保存（还原失败）/, `header switch applyFailed pill must show 已保存（还原失败）, got "${pillA1}"`);

    // (a-2) Header switch pause -> HTTP 500 must roll back optimistic skinEnabled=false back to true via loadState()
    serverSkinEnabled = true;
    restoreMode = 'write-500';
    await page.reload();
    await page.locator('#ds-app-enabled-toggle').waitFor();
    assert.equal(await page.locator('#ds-app-enabled-toggle').isChecked(), true);
    beforeState = stateCalls;
    beforeRestore = restoreCalls;
    await page.locator('#ds-app-enabled-toggle').uncheck({ force: true });
    await page.waitForFunction(() => document.getElementById('ds-app-enabled-toggle')?.checked === true, null, { timeout: 3000 });
    assert.equal(restoreCalls, beforeRestore + 1);
    assert.ok(stateCalls > beforeState, 'header switch 500 must call loadState() to roll back optimistic skinEnabled=false');
    const toastA2 = await readToast();
    assert.doesNotMatch(toastA2, /已暂停当前软件换肤/);
    assert.match(toastA2, /disk fail|失败/);

    // (b-1) Apps tab [data-app-restore="antigravity"] -> HTTP 200 applyFailed
    serverSkinEnabled = true;
    restoreMode = 'apply-failed';
    await page.reload();
    await page.locator('[data-tab="apps"]').click();
    await page.locator('[data-app-restore="antigravity"]').waitFor();
    beforeState = stateCalls;
    beforeRestore = restoreCalls;
    await page.locator('[data-app-restore="antigravity"]').click();
    await page.waitForTimeout(100);
    assert.equal(restoreCalls, beforeRestore + 1);
    assert.ok(stateCalls > beforeState, 'apps tab restore applyFailed must call loadState()');
    const toastB1 = await readToast();
    const pillB1 = await readPill();
    assert.doesNotMatch(toastB1, /已还原原貌/, `apps tab restore applyFailed must NOT report 已还原原貌, got "${toastB1}"`);
    assert.match(toastB1, /还原失败/, `apps tab restore applyFailed must show restore failure toast, got "${toastB1}"`);
    assert.match(pillB1, /已保存（还原失败）/, `apps tab restore applyFailed pill must show 已保存（还原失败）, got "${pillB1}"`);

    // (b-2) Apps tab [data-app-restore="antigravity"] -> HTTP 500 must catch without unhandled rejection
    serverSkinEnabled = true;
    restoreMode = 'write-500';
    await page.reload();
    await page.locator('[data-tab="apps"]').click();
    await page.locator('[data-app-restore="antigravity"]').waitFor();
    beforeRestore = restoreCalls;
    await page.locator('[data-app-restore="antigravity"]').click();
    await page.waitForTimeout(120);
    assert.equal(restoreCalls, beforeRestore + 1);
    const toastB2 = await readToast();
    assert.doesNotMatch(toastB2, /已还原原貌/, `apps tab restore 500 must NOT report 已还原原貌, got "${toastB2}"`);
    assert.match(toastB2, /disk fail|还原失败|失败/, `apps tab restore 500 must show failure toast, got "${toastB2}"`);
    assert.deepEqual(await readUnhandled(), [], 'apps tab restore 500 must NOT emit unhandledrejection');

    // (c-1) Conflict strip [data-action="yield-to-conflict"] -> HTTP 200 applyFailed
    serverSkinEnabled = true;
    restoreMode = 'apply-failed';
    await page.reload();
    await page.locator('[data-action="yield-to-conflict"]').waitFor();
    beforeState = stateCalls;
    beforeRestore = restoreCalls;
    await page.locator('[data-action="yield-to-conflict"]').click();
    await page.waitForTimeout(100);
    assert.equal(restoreCalls, beforeRestore + 1);
    assert.ok(stateCalls > beforeState, 'yield-to-conflict applyFailed must call loadState()');
    const toastC1 = await readToast();
    const pillC1 = await readPill();
    assert.doesNotMatch(toastC1, /已开启和平共存模式，仅管理其他软件/, `yield-to-conflict applyFailed must NOT report success toast, got "${toastC1}"`);
    assert.match(toastC1, /还原失败/, `yield-to-conflict applyFailed must show restore failure toast, got "${toastC1}"`);
    assert.match(pillC1, /已保存（还原失败）/, `yield-to-conflict applyFailed pill must show 已保存（还原失败）, got "${pillC1}"`);

    // (c-2) Conflict strip [data-action="yield-to-conflict"] -> HTTP 500
    serverSkinEnabled = true;
    restoreMode = 'write-500';
    await page.reload();
    await page.locator('[data-action="yield-to-conflict"]').waitFor();
    beforeRestore = restoreCalls;
    await page.locator('[data-action="yield-to-conflict"]').click();
    await page.waitForTimeout(100);
    assert.equal(restoreCalls, beforeRestore + 1);
    const toastC2 = await readToast();
    assert.doesNotMatch(toastC2, /已开启和平共存模式，仅管理其他软件/);
    assert.match(toastC2, /disk fail|失败/);
    assert.deepEqual(await readUnhandled(), [], 'yield-to-conflict 500 must NOT emit unhandledrejection');
    assert.deepEqual(pageErrors, [], `unexpected pageerrors: ${JSON.stringify(pageErrors)}`);
  } finally {
    await browser.close();
  }
});




