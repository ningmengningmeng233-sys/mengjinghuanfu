import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { migrateV4ToV5IfNeeded } from '../src/store/migrate-v4.mjs';
import { exportV5Preset, importV5Preset, sanitizePresetConfigForDsh, stripSensitiveLocalFields } from '../src/store/presets.mjs';
import { sanitizeV5Store } from '../src/prism/shared/schema.mjs';
import { loadServiceRegistry } from '../src/core/service-registry.mjs';
import { applySafeUpdate, rollbackSafeUpdate, verifyTargetWritable } from '../src/core/services/updater.mjs';
import { detectInstalledPluginConflicts } from '../src/core/conflicts.mjs';
import { createMultiAppGuardian } from '../src/core/multi-app-guardian.mjs';
import { startStudioDaemon } from '../src/studio-daemon.mjs';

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

test('v4-store.json migrates losslessly to v5-store.json with atomic backup, idempotency, and media/cache inheritance', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-v5-mig-'));
  try {
    const v4Dir = join(tmp, 'v4');
    const v5Dir = join(tmp, 'v5');
    mkdirSync(join(v4Dir, 'uploads', 'wp-1'), { recursive: true });
    mkdirSync(join(v4Dir, 'canary'), { recursive: true });
    mkdirSync(join(v4Dir, 'wall-cache'), { recursive: true });
    writeFileSync(join(v4Dir, 'uploads', 'wp-1', 'bg.png'), 'PNGDATA', 'utf8');
    writeFileSync(join(v4Dir, 'library.json'), JSON.stringify({ items: [{ id: 'wp-1' }] }), 'utf8');
    writeFileSync(join(v4Dir, 'apps-status-cache.json'), JSON.stringify({ apps: [] }), 'utf8');

    const v4Data = {
      version: 4,
      global: {
        skinEnabled: true,
        skinMode: 'hybrid',
        activeWallpaperId: 'wp-1',
        glassOpacity: 0.72,
        glassBlur: 18,
        customAccent: '#A58AF8',
        favorites: ['wp-1'],
        modules: {
          wallpaperLayer: true,
          glassLayer: true,
          opticalPalette: true,
          opticalFacet: true,
          rippleField: false,
          microMotion: true,
          pixelCompanion: true,
        },
      },
      apps: {
        antigravity: { skinEnabled: false, inheritGlobal: false, overrides: { skinEnabled: false } },
        dsh: { skinEnabled: true, inheritGlobal: false, overrides: { skinMode: 'hybrid', glassOpacity: 0.65 } },
      },
      syncTargets: ['dsh', 'codex'],
    };
    const v4File = join(v4Dir, 'v4-store.json');
    writeFileSync(v4File, JSON.stringify(v4Data, null, 2), 'utf8');

    const res1 = migrateV4ToV5IfNeeded({ v4Dir, v5Dir });
    assert.equal(res1.migrated, true);
    assert.equal(existsSync(join(v4Dir, 'v4-store.v4.bak.json')), true);
    assert.equal(existsSync(join(v5Dir, 'v5-store.json')), true);
    assert.equal(res1.mediaRoot, v4Dir);
    assert.equal(existsSync(join(res1.mediaRoot, 'uploads', 'wp-1', 'bg.png')), true);
    assert.equal(existsSync(join(res1.mediaRoot, 'library.json')), true);

    const v5 = JSON.parse(readFileSync(join(v5Dir, 'v5-store.json'), 'utf8'));
    assert.equal(v5.version, 5);
    assert.equal(v5.global.activeWallpaperId, 'wp-1');
    assert.equal(v5.global.glassOpacity, 0.72);
    assert.equal(v5.global.cdpAutoRelaunch, false);
    assert.equal(v5.global.workbench.promptSuggester, false);
    assert.equal(v5.global.telemetry.cacheWarnMin < v5.global.telemetry.cacheColdMin, true);
    assert.equal(v5.global.telemetry.contextWarnPct < v5.global.telemetry.contextCriticalPct, true);
    assert.equal(v5.apps.antigravity.skinEnabled, false);
    assert.equal(v5.apps.dsh.overrides.telemetry?.showQuotaCapsule, false);
    assert.deepEqual(v5.syncTargets, ['dsh', 'codex']);
    assert.ok(v5.global.microInteractions.microSlots.loader);
    assert.ok(v5.global.appearance?.liquidGlass);

    // Idempotent second run when v5-store already exists
    const res2 = migrateV4ToV5IfNeeded({ v4Dir, v5Dir });
    assert.equal(res2.migrated, false);
    assert.equal(res2.alreadyExists, true);

    // If v4-store changes SHA-256 and migration is forced/re-checked for backup, timestamped backup is appended without clobbering primary .bak
    const modifiedV4 = { ...v4Data, global: { ...v4Data.global, glassBlur: 24 } };
    writeFileSync(v4File, JSON.stringify(modifiedV4, null, 2), 'utf8');
    const res3 = migrateV4ToV5IfNeeded({ v4Dir, v5Dir, ensureBackupOnly: true });
    assert.equal(res3.backupCreated, true);
    const bakFiles = readdirSync(v4Dir).filter((f) => f.startsWith('v4-store.v4.bak'));
    assert.ok(bakFiles.length >= 2, 'must preserve original .bak and append timestamped backup on SHA-256 change');
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('presets.mjs exports sanitized v5 preset and rejects path traversal & external http wallpaper for DSH', () => {
  const store = sanitizeV5Store({
    version: 5,
    global: {
      skinMode: 'hybrid',
      uploadDir: 'C:\\secret\\uploads',
      cacheDir: 'C:\\secret\\cache',
      customFolders: ['D:\\private-walls'],
      companions: {
        mode: 'input-pet',
        inputPetImages: ['C:\\Users\\Janson\\secret.png'],
      },
    },
  });

  const exported = exportV5Preset(store.global, { name: 'Clean Mix', author: 'Janson' });
  assert.equal(exported.schema, 'dreamskin-prism-preset/v5');
  assert.equal(exported.appVersion, '5.0.0');
  assert.equal(exported.meta.sanitized, true);
  assert.equal('uploadDir' in exported.config, false);
  assert.equal('cacheDir' in exported.config, false);
  assert.equal('customFolders' in exported.config, false);
  assert.deepEqual(exported.config.companions.inputPetImages, []);

  // Reject path traversal on import
  assert.throws(
    () => importV5Preset({
      schema: 'dreamskin-prism-preset/v5',
      config: { uploadDir: '../../Windows/System32' },
    }),
    /path traversal|unsafe|invalid/i,
  );
  assert.throws(
    () => importV5Preset({
      schema: 'dreamskin-prism-preset/v5',
      config: { companions: { inputPetImages: ['file:///C:/secret/a.png'] } },
    }),
    /path traversal|file:\/\/|unsafe/i,
  );

  // DSH sanitizer rejects external http(s) wallpaper URLs
  assert.throws(
    () => sanitizePresetConfigForDsh({ wallpaperUrl: 'https://evil.example.com/bg.jpg' }),
    /external|http|dsh/i,
  );
});

test('updater.mjs refuses .git / dev marker directories and supports core.prev atomic backup & rollback', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-v5-upd-'));
  try {
    const devRepo = join(tmp, 'repo');
    const nested = join(devRepo, 'sub', 'plugin');
    mkdirSync(join(devRepo, '.git'), { recursive: true });
    mkdirSync(nested, { recursive: true });
    const devCheck = verifyTargetWritable(nested);
    assert.equal(devCheck.allowed, false);
    assert.match(devCheck.reason, /\.git/i);

    const markerDir = join(tmp, 'marked');
    mkdirSync(markerDir, { recursive: true });
    writeFileSync(join(markerDir, '.dreamskin-dev-marker'), 'dev', 'utf8');
    assert.equal(verifyTargetWritable(markerDir).allowed, false);

    // Valid non-git deploy dir update + rollback
    const deployDir = join(tmp, 'deploy');
    mkdirSync(join(deployDir, 'src'), { recursive: true });
    writeFileSync(join(deployDir, 'src', 'entry.mjs'), 'export const V = "4.1.0";\n', 'utf8');

    const stageDir = join(tmp, 'stage');
    mkdirSync(join(stageDir, 'src'), { recursive: true });
    const newEntry = 'export const V = "5.0.0";\n';
    writeFileSync(join(stageDir, 'src', 'entry.mjs'), newEntry, 'utf8');
    const sha = createHash('sha256').update(Buffer.from(newEntry, 'utf8')).digest('hex');

    const up = await applySafeUpdate({
      targetDir: deployDir,
      stagingSourceDir: stageDir,
      expectedChecksums: { 'src/entry.mjs': sha },
      entryRelativePaths: ['src/entry.mjs'],
    });
    assert.equal(up.ok, true);
    assert.match(readFileSync(join(deployDir, 'src', 'entry.mjs'), 'utf8'), /5\.0\.0/);
    assert.equal(existsSync(join(deployDir, 'core.prev', 'src', 'entry.mjs')), true);

    const rb = await rollbackSafeUpdate({ targetDir: deployDir });
    assert.equal(rb.ok, true);
    assert.match(readFileSync(join(deployDir, 'src', 'entry.mjs'), 'utf8'), /4\.1\.0/);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('service-registry.mjs gracefully skips missing downstream modules without throwing', async () => {
  const reg = await loadServiceRegistry({ rootDir: mkdtempSync(join(tmpdir(), 'ds-v5-reg-')) });
  assert.equal(reg.ok, true);
  assert.ok(Array.isArray(reg.routes));
  assert.ok(Array.isArray(reg.guardianHooks));
  assert.equal(reg.missingCount >= 1, true);
});

test('coexist-yield zero-injection guard yields Antigravity when obsidian-prism is enabled without mutating obsidian-prism', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-v5-coexist-'));
  try {
    const geminiCfg = join(tmp, 'gemini-cfg');
    const pluginsDir = join(geminiCfg, 'plugins');
    mkdirSync(join(pluginsDir, 'obsidian-prism'), { recursive: true });
    writeFileSync(join(pluginsDir, 'obsidian-prism', 'plugin.json'), JSON.stringify({ name: 'obsidian-prism' }), 'utf8');
    const cfgPath = join(geminiCfg, 'config.json');
    const beforeCfg = JSON.stringify({ plugins: { 'obsidian-prism': { enabled: true } } });
    writeFileSync(cfgPath, beforeCfg, 'utf8');

    const hits = detectInstalledPluginConflicts({
      app: { conflicts: ['obsidian-prism'] },
      pluginsDir,
      configPath: cfgPath,
    });
    assert.equal(hits.length, 1);
    assert.equal(hits[0].tool, 'obsidian-prism');

    const prevCfgEnv = process.env.ANTIGRAVITY_CONFIG_DIR;
    process.env.ANTIGRAVITY_CONFIG_DIR = geminiCfg;
    try {
      const guardian = createMultiAppGuardian({
        dataDir: join(tmp, 'v5'),
        getV4Store: () => sanitizeV5Store({ version: 5, apps: { antigravity: { skinEnabled: true, inheritGlobal: true, overrides: {} } } }),
        getActiveItemForApp: () => null,
        getMediaOrigin: () => '',
        skipInitialScan: true,
      });
      const res = await guardian.applyApp('antigravity');
      assert.equal(res.ok, true);
      assert.equal(res.yielded, true);
      assert.equal(res.effectiveMode, 'coexist-yield');
      assert.equal(readFileSync(cfgPath, 'utf8'), beforeCfg, 'must never modify obsidian-prism config.json');
    } finally {
      if (prevCfgEnv === undefined) delete process.env.ANTIGRAVITY_CONFIG_DIR;
      else process.env.ANTIGRAVITY_CONFIG_DIR = prevCfgEnv;
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('studio-daemon v5 unified bus exposes /api/health, /api/state (v5Store+v4Store), /api/v5/config, presets, and safe takeover guide', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-v5-daemon-'));
  const v4Dir = join(tmp, 'v4');
  const v5Dir = join(tmp, 'v5');
  mkdirSync(v4Dir, { recursive: true });
  writeFileSync(join(v4Dir, 'v4-store.json'), JSON.stringify({
    version: 4,
    global: { skinEnabled: true, skinMode: 'hybrid', activeWallpaperId: 'wp-keep', glassOpacity: 0.7 },
    apps: { antigravity: { skinEnabled: false, inheritGlobal: false, overrides: {} } },
  }), 'utf8');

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
    assert.equal(existsSync(join(v5Dir, 'daemon.lock.json')), true);
    assert.equal(existsSync(join(v4Dir, 'v4-store.v4.bak.json')), true);
    assert.equal(existsSync(join(v5Dir, 'v5-store.json')), true);

    const base = `http://127.0.0.1:${daemon.port}`;
    const health = await fetchJson(base, '/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.data.version, '5.0.0');
    assert.ok(['standalone', 'coexist-yield', 'disabled'].includes(health.data.coexistMode));

    const state = await fetchJson(base, '/api/state');
    assert.equal(state.status, 200);
    assert.equal(state.data.version, '5.0.0');
    assert.equal(state.data.v5Store.version, 5);
    assert.equal(state.data.v5Store.global.activeWallpaperId, 'wp-keep');
    assert.equal(state.data.v4Store.version, 4);

    // Update v5 config
    const cfgUp = await fetchJson(base, '/api/v5/config', {
      method: 'POST',
      token: daemon.token,
      body: {
        global: {
          skinMode: 'codex-minimal',
          appearance: { liquidGlass: { glassMaterial: 'clear-lens', blur: 24 } },
        },
      },
    });
    assert.equal(cfgUp.status, 200);
    assert.equal(cfgUp.data.v5Store.global.skinMode, 'codex-minimal');
    assert.equal(cfgUp.data.v5Store.global.appearance.liquidGlass.glassMaterial, 'clear-lens');

    // Export & import preset
    const exp = await fetchJson(base, '/api/v5/presets/export', {
      method: 'POST',
      token: daemon.token,
      body: { name: 'My V5 Preset' },
    });
    assert.equal(exp.status, 200);
    assert.equal(exp.data.preset.schema, 'dreamskin-prism-preset/v5');

    const imp = await fetchJson(base, '/api/v5/presets/import', {
      method: 'POST',
      token: daemon.token,
      body: { preset: exp.data.preset },
    });
    assert.equal(imp.status, 200);
    assert.equal(imp.data.ok, true);

    // Takeover without explicit confirm returns non-destructive guidance only
    const guide = await fetchJson(base, '/api/v5/takeover/obsidian-prism', {
      method: 'POST',
      token: daemon.token,
      body: { confirm: false },
    });
    assert.equal(guide.status, 200);
    assert.equal(guide.data.executed, false);
    assert.ok(Array.isArray(guide.data.steps) && guide.data.steps.length >= 1);
  } finally {
    await daemon.close();
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('scripts/build-manifest.mjs generates valid v5.0.0 manifest.json with SHA-256 checksums', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-v5-mf-'));
  try {
    const outFile = join(tmp, 'manifest.json');
    execFileSync(process.execPath, ['scripts/build-manifest.mjs', '--out', outFile], {
      cwd: process.cwd(),
      windowsHide: true,
    });
    const mf = JSON.parse(readFileSync(outFile, 'utf8'));
    assert.equal(mf.version, '5.0.0');
    assert.ok(Array.isArray(mf.files) && mf.files.length >= 5);
    assert.ok(mf.files.some((f) => f.path === 'plugin.json' && /^[0-9a-f]{64}$/.test(f.sha256)));
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('Repair Cycle 1 regressions: real service-registry shutdownAll, /api/i18n/override, antigravity-cdp & dsh-plugin routes, nested .git block, null v4-store, inputPetImages http strip', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-v5-rc1-'));
  try {
    // 1. migrate-v4 handles JSON null & array safely without uncaught TypeError
    const nullV4Dir = join(tmp, 'null-v4');
    const nullV5Dir = join(tmp, 'null-v5');
    mkdirSync(nullV4Dir, { recursive: true });
    writeFileSync(join(nullV4Dir, 'v4-store.json'), 'null', 'utf8');
    const nullRes = migrateV4ToV5IfNeeded({ v4Dir: nullV4Dir, v5Dir: nullV5Dir });
    assert.equal(nullRes.migrated, false);
    assert.equal(nullRes.corrupt, true);

    const arrV4Dir = join(tmp, 'arr-v4');
    mkdirSync(arrV4Dir, { recursive: true });
    writeFileSync(join(arrV4Dir, 'v4-store.json'), '[1, 2, 3]', 'utf8');
    const arrRes = migrateV4ToV5IfNeeded({ v4Dir: arrV4Dir, v5Dir: join(tmp, 'arr-v5') });
    assert.equal(arrRes.migrated, false);
    assert.equal(arrRes.corrupt, true);

    // 2. presets.mjs blocks external http(s) in companions.inputPetImages for DSH & strips on export
    assert.throws(
      () => sanitizePresetConfigForDsh({ companions: { inputPetImages: ['https://cdn.example.com/pet.gif'] } }),
      /inputPetImages|external|http/i,
    );
    const stripped = stripSensitiveLocalFields({
      companions: { inputPetImages: ['https://evil.example.com/a.webp', 'C:\\local\\b.png', 'assets/pet.png'] },
    });
    assert.deepEqual(stripped.companions.inputPetImages, ['assets/pet.png']);

    // 3. updater.mjs blocks nested .git inside targetDir subdirectories
    const nestedTarget = join(tmp, 'nested-deploy');
    mkdirSync(join(nestedTarget, 'packages', 'sub', '.git'), { recursive: true });
    const nestedCheck = verifyTargetWritable(nestedTarget);
    assert.equal(nestedCheck.allowed, false);
    assert.equal(nestedCheck.blocked, true);

    // 4. loadServiceRegistry against real repo root loads dsh-plugin, antigravity-cdp & collects shutdown hooks
    let closeCalled = 0;
    const realReg = await loadServiceRegistry({
      rootDir: process.cwd(),
      ctx: {
        dataDir: join(tmp, 'reg-data'),
        v5Dir: join(tmp, 'reg-v5'),
        getV5Store: () => sanitizeV5Store({ version: 5 }),
        onClose: () => { closeCalled += 1; },
      },
    });
    assert.equal(realReg.ok, true);
    assert.ok(realReg.loaded.includes('dsh-plugin'), 'dsh-plugin must be registered in SERVICE_MANIFEST');
    assert.ok(realReg.loaded.includes('antigravity-cdp'), 'antigravity-cdp must be registered');
    assert.ok(realReg.shutdownHooksCount >= 1, 'must collect shutdown/dispose hooks');
    assert.ok(closeCalled >= 1, 'must invoke ctx.onClose for downstream services');
    await realReg.shutdownAll();

    // 5. multi-app-guardian routes antigravity exclusively through antigravity-cdp (never double-invoked in pollOnce)
    const prevAgCfgEnv = process.env.ANTIGRAVITY_CONFIG_DIR;
    process.env.ANTIGRAVITY_CONFIG_DIR = join(tmp, 'empty-gemini-cfg');
    let agTickCount = 0;
    let disconnectCount = 0;
    try {
      const guardian = createMultiAppGuardian({
        dataDir: join(tmp, 'g-data'),
        v5Dir: join(tmp, 'g-v5'),
        antigravityCdp: {
          onGuardianTick: async (ctx) => {
            agTickCount += 1;
            assert.ok(ctx.prePaintSource.length > 100);
            assert.match(ctx.payloadExpr, /applyPayload/);
            return { ok: true, yielded: false, attached: true };
          },
          disconnectAll: async () => { disconnectCount += 1; },
        },
        getV5Store: () => sanitizeV5Store({
          version: 5,
          apps: { antigravity: { skinEnabled: true, inheritGlobal: true, overrides: {} } },
        }),
        getActiveItemForApp: () => null,
        getMediaOrigin: () => '',
        guardianHooks: [{ id: 'antigravity-cdp', fn: async () => { agTickCount += 100; } }],
        skipInitialScan: true,
      });
      await guardian.pollOnce();
      assert.equal(agTickCount, 1, 'antigravity must invoke antigravity-cdp exactly once per pollOnce');
      await guardian.restoreApp('antigravity');
      assert.equal(disconnectCount, 1);
    } finally {
      if (prevAgCfgEnv === undefined) delete process.env.ANTIGRAVITY_CONFIG_DIR;
      else process.env.ANTIGRAVITY_CONFIG_DIR = prevAgCfgEnv;
    }

    // 6. studio-daemon real rootDir HTTP routes: /api/i18n/override, /api/cdp/*, /api/dsh/mirror & DSH path alignment
    const prevLocalAppData = process.env.LOCALAPPDATA;
    const fakeLocal = join(tmp, 'localappdata');
    process.env.LOCALAPPDATA = fakeLocal;
    const daemonV4 = join(tmp, 'd-v4');
    const daemonV5 = join(tmp, 'd-v5');
    const daemon = await startStudioDaemon({
      port: 0,
      dataDir: daemonV4,
      v5DataDir: daemonV5,
      skipV3Migration: true,
      skipStartupScan: true,
      disableDeferredScan: true,
      skipInitialAppsScan: true,
      autoPoll: false,
    });
    try {
      const base = `http://127.0.0.1:${daemon.port}`;
      // Unauthenticated POST /api/i18n/override must 401
      const unauth = await fetchJson(base, '/api/i18n/override', { method: 'POST', body: { key: 'x', value: 'y' } });
      assert.equal(unauth.status, 401);

      const postI18n = await fetchJson(base, '/api/i18n/override', {
        method: 'POST',
        token: daemon.token,
        body: { overrides: { 'app.title': '自定义标题' } },
      });
      assert.equal(postI18n.status, 200);
      assert.equal(postI18n.data.overrides['app.title'], '自定义标题');
      assert.equal(existsSync(join(daemonV5, 'i18n.override.json')), true);

      const getI18n = await fetchJson(base, '/api/i18n/override');
      assert.equal(getI18n.status, 200);
      assert.equal(getI18n.data.overrides['app.title'], '自定义标题');

      const agStatus = await fetchJson(base, '/api/cdp/antigravity/status');
      assert.equal(agStatus.status, 200);
      assert.equal(agStatus.data.appId, 'antigravity');

      const relaunch = await fetchJson(base, '/api/cdp/relaunch', {
        method: 'POST',
        token: daemon.token,
        body: { explicit: false, coexistMode: 'standalone' },
      });
      assert.equal(relaunch.status, 400);
      assert.equal(relaunch.data.reason, 'cdpAutoRelaunch-disabled');

      const relaunchYield = await fetchJson(base, '/api/cdp/relaunch', {
        method: 'POST',
        token: daemon.token,
        body: { explicit: true, coexistMode: 'coexist-yield' },
      });
      assert.equal(relaunchYield.status, 400);
      assert.equal(relaunchYield.data.reason, 'coexist-yield');

      const dshMirror = await fetchJson(base, '/api/dsh/mirror');
      assert.equal(dshMirror.status, 200);
      assert.equal(dshMirror.data.ok, true);
      assert.equal(dshMirror.data.dataDir.toLowerCase(), join(fakeLocal, 'DreamSkin', 'dsh').toLowerCase());
    } finally {
      await daemon.close();
      if (prevLocalAppData === undefined) delete process.env.LOCALAPPDATA;
      else process.env.LOCALAPPDATA = prevLocalAppData;
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('Repair Cycle 2 regression: default studio-daemon startup (autoScan + autoPoll) keeps /api/health <1000ms across 5s guardian scan', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-v5-rc2-'));
  const v4Dir = join(tmp, 'v4');
  mkdirSync(v4Dir, { recursive: true });

  const child = spawn(process.execPath, ['src/studio-daemon.mjs', '--port', '0', '--data-dir', v4Dir], {
    cwd: process.cwd(),
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
    env: {
      ...process.env,
      DREAMSKIN_V5_DATA_DIR: join(tmp, 'v5'),
    },
  });

  try {
    let stdoutBuf = '';
    const bootInfo = await new Promise((resolveBoot, rejectBoot) => {
      const timer = setTimeout(() => rejectBoot(new Error('studio-daemon boot timeout')), 10000);
      child.stdout.setEncoding('utf8');
      child.stdout.on('data', (chunk) => {
        stdoutBuf += chunk;
        const lines = stdoutBuf.split(/\r?\n/);
        for (const line of lines) {
          const trimmed = line.trim();
          if (trimmed.startsWith('{')) {
            try {
              const parsed = JSON.parse(trimmed);
              if (parsed && parsed.port) {
                clearTimeout(timer);
                resolveBoot(parsed);
                return;
              }
            } catch {}
          }
        }
      });
      child.once('exit', (code) => {
        clearTimeout(timer);
        rejectBoot(new Error(`studio-daemon exited early with code ${code}`));
      });
    });

    const base = `http://127.0.0.1:${bootInfo.port}`;
    const startAt = Date.now();
    let polls = 0;
    let maxElapsedMs = 0;
    while (Date.now() - startAt < 6500) {
      const t0 = Date.now();
      const res = await fetch(`${base}/api/health`, { signal: AbortSignal.timeout(2000) });
      const elapsed = Date.now() - t0;
      if (elapsed > maxElapsedMs) maxElapsedMs = elapsed;
      assert.equal(res.status, 200, `poll #${polls} expected 200, got ${res.status}`);
      const body = await res.json();
      assert.equal(body.ok, true);
      assert.ok(elapsed < 1000, `event loop blocked: /api/health poll #${polls} took ${elapsed}ms (>=1000ms)`);
      polls += 1;
      await new Promise((r) => setTimeout(r, 250));
    }
    assert.ok(polls >= 12, `expected >= 12 health polls across 6.5s window, got ${polls}`);
  } finally {
    try { child.kill('SIGTERM'); } catch {}
    await new Promise((resolveExit) => {
      const killer = setTimeout(() => {
        try { child.kill('SIGKILL'); } catch {}
        resolveExit();
      }, 2500);
      child.once('exit', () => {
        clearTimeout(killer);
        resolveExit();
      });
    });
    rmSync(tmp, { recursive: true, force: true });
  }
});
