import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { startStudioDaemon } from '../src/studio-daemon.mjs';
import { buildClientSkinPayload, buildStaticCssSheet } from '../src/prism/host/index.mjs';
import { resolveAppEffectiveConfig } from '../src/prism/shared/schema.mjs';
import { migrateV4ToV5IfNeeded } from '../src/store/migrate-v4.mjs';

async function api(baseUrl, token, path, method = 'GET', body = null) {
  const headers = { 'X-Sidecar-Token': token };
  if (body !== null) headers['Content-Type'] = 'application/json';
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== null ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  return { status: res.status, data };
}

test('Batch 1 (P0-1): single-app incremental patch preserves nested siblings across /api/apps/:id/config, /api/v5/config, and daemon restart', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-b1-p01-'));
  const v4Dir = join(tmp, 'v4');
  const v5Dir = join(tmp, 'v5');
  mkdirSync(v4Dir, { recursive: true });
  mkdirSync(v5Dir, { recursive: true });

  let daemon = await startStudioDaemon({
    port: 0,
    dataDir: v4Dir,
    v5Dir,
    autoScan: false,
    autoPoll: false,
  });
  try {
    const base = `http://127.0.0.1:${daemon.port}`;
    const tok = daemon.token;

    // 1. /api/apps/codex/config: seed nested rhine + liquidGlass + modules + workbench
    const seed = await api(base, tok, '/api/apps/codex/config', 'POST', {
      skinMode: 'rhine-lab',
      rhine: { enabled: true, splashEnabled: true, identity: 'LUMEN', accent: 'ocean', chatBackground: 'diagonal' },
      appearance: { liquidGlass: { bend: 0.85, depth: 0.35 } },
      modules: { wallpaperLayer: false, pixelCompanion: true, microMotion: true },
      workbench: { omniViewer: true, thoughtTranslate: 'full' },
    });
    assert.equal(seed.status, 200);
    assert.equal(seed.data.effective.rhine.identity, 'LUMEN');
    assert.equal(seed.data.effective.rhine.accent, 'ocean');

    // Incremental leaf patch 1: only rhine.accent
    const p1 = await api(base, tok, '/api/apps/codex/config', 'POST', {
      rhine: { accent: 'life' },
    });
    assert.equal(p1.status, 200);
    assert.equal(p1.data.effective.rhine.accent, 'life');
    assert.equal(p1.data.effective.rhine.identity, 'LUMEN', 'identity must survive partial rhine patch');
    assert.equal(p1.data.effective.rhine.splashEnabled, true, 'splashEnabled must survive partial rhine patch');
    assert.equal(p1.data.effective.rhine.enabled, true, 'enabled must survive partial rhine patch');
    assert.equal(p1.data.entry.overrides.rhine.identity, 'LUMEN');
    assert.equal('skinEnabled' in p1.data.entry.overrides, false, 'skinEnabled must stay top-level, not in overrides');
    assert.equal('inheritGlobal' in p1.data.entry.overrides, false, 'inheritGlobal must stay top-level, not in overrides');

    // Incremental leaf patch 2: only liquidGlass.depth -> bend stays 0.85
    const p2 = await api(base, tok, '/api/apps/codex/config', 'POST', {
      appearance: { liquidGlass: { depth: 0.22 } },
    });
    assert.equal(p2.data.effective.appearance.liquidGlass.depth, 0.22);
    assert.equal(p2.data.effective.appearance.liquidGlass.bend, 0.85, 'bend must survive partial liquidGlass patch');

    // Incremental leaf patch 3: only modules.microMotion -> pixelCompanion stays true
    const p3 = await api(base, tok, '/api/apps/codex/config', 'POST', {
      modules: { microMotion: false },
    });
    assert.equal(p3.data.effective.modules.microMotion, false);
    assert.equal(p3.data.effective.modules.pixelCompanion, true, 'pixelCompanion must survive partial modules patch');

    // Incremental leaf patch 4: only workbench.thoughtTranslate -> omniViewer stays true
    const p4 = await api(base, tok, '/api/apps/codex/config', 'POST', {
      workbench: { thoughtTranslate: 'verbs-only' },
    });
    assert.equal(p4.data.effective.workbench.thoughtTranslate, 'verbs-only');
    assert.equal(p4.data.effective.workbench.omniViewer, true, 'omniViewer must survive partial workbench patch');

    // 2. /api/v5/config appId+patch shares identical incremental merge semantics
    await api(base, tok, '/api/v5/config', 'POST', {
      appId: 'cherry',
      patch: {
        skinMode: 'rhine-lab',
        rhine: { enabled: true, splashEnabled: true, identity: 'LUMEN', accent: 'ocean' },
        appearance: { liquidGlass: { bend: 0.85, depth: 0.35 } },
      },
    });
    const chPatch = await api(base, tok, '/api/v5/config', 'POST', {
      appId: 'cherry',
      patch: { rhine: { accent: 'life' } },
    });
    assert.equal(chPatch.status, 200);
    const chEff = resolveAppEffectiveConfig(chPatch.data.v5Store, 'cherry');
    assert.equal(chEff.rhine.accent, 'life');
    assert.equal(chEff.rhine.identity, 'LUMEN');
    assert.equal(chEff.rhine.splashEnabled, true);
    assert.equal(chEff.rhine.enabled, true);
    assert.equal(chEff.appearance.liquidGlass.bend, 0.85);
    assert.equal('skinEnabled' in chPatch.data.v5Store.apps.cherry.overrides, false);
    assert.equal('inheritGlobal' in chPatch.data.v5Store.apps.cherry.overrides, false);

    // 3. inheritGlobal suspends saved overrides without silently wiping them; explicit clearOverrides wipes them
    const follow = await api(base, tok, '/api/apps/cherry/config', 'POST', { inheritGlobal: true });
    assert.equal(follow.data.entry.inheritGlobal, true);
    assert.equal(follow.data.entry.overrides.rhine.identity, 'LUMEN', 'saved overrides must be retained while suspended');
    assert.equal(follow.data.effective.rhine.identity, 'RHINE LAB', 'effective config must follow global while inheritGlobal=true');

    // First edit while inheritGlobal=true creates clean independent override based on current appearance (does NOT silently resurrect suspended old values)
    const freshEdit = await api(base, tok, '/api/apps/cherry/config', 'POST', { colorScheme: 'nord' });
    assert.equal(freshEdit.data.entry.inheritGlobal, false);
    assert.equal(freshEdit.data.effective.colorScheme, 'nord');
    assert.equal(freshEdit.data.effective.rhine.identity, 'RHINE LAB', 'first edit while following global must not silently reactivate suspended old identity');

    // 4. Restart daemon and re-read persisted codex state from disk
    await daemon.close();
    daemon = await startStudioDaemon({
      port: 0,
      dataDir: v4Dir,
      v5Dir,
      autoScan: false,
      autoPoll: false,
    });
    const afterRestart = await api(`http://127.0.0.1:${daemon.port}`, daemon.token, '/api/v5/config', 'GET');
    const codexRestart = resolveAppEffectiveConfig(afterRestart.data.v5Store, 'codex');
    assert.equal(codexRestart.rhine.accent, 'life');
    assert.equal(codexRestart.rhine.identity, 'LUMEN');
    assert.equal(codexRestart.rhine.splashEnabled, true);
    assert.equal(codexRestart.appearance.liquidGlass.bend, 0.85);
    assert.equal(codexRestart.appearance.liquidGlass.depth, 0.22);
    assert.equal(codexRestart.modules.pixelCompanion, true);
    assert.equal(codexRestart.modules.microMotion, false);
    assert.equal(codexRestart.workbench.omniViewer, true);
  } finally {
    await daemon.close();
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('Batch 1 (Sync + P1-4 + Pause): /api/sync syncs Rhine appearance cleanly, preserves target identity/pause/non-targets, and respects explicit rhine.enabled=false', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-b1-sync-'));
  const v4Dir = join(tmp, 'v4');
  const v5Dir = join(tmp, 'v5');
  mkdirSync(v4Dir, { recursive: true });
  mkdirSync(v5Dir, { recursive: true });

  const daemon = await startStudioDaemon({
    port: 0,
    dataDir: v4Dir,
    v5Dir,
    autoScan: false,
    autoPoll: false,
  });
  try {
    const base = `http://127.0.0.1:${daemon.port}`;
    const tok = daemon.token;

    // Seed codex (source), cherry (target, paused with custom identity), zcode (untouched 3rd app)
    await api(base, tok, '/api/apps/codex/config', 'POST', {
      skinMode: 'rhine-lab',
      rhine: {
        enabled: true,
        accent: 'ocean',
        accentColor: '#2f6bd8',
        base: 'neutral',
        chatBackground: 'diagonal',
        uiDetails: true,
        identity: 'CODEX-HQ',
        identityId: '9999',
        splashEnabled: true,
        sound: true,
      },
    });
    await api(base, tok, '/api/apps/cherry/config', 'POST', {
      skinEnabled: false,
      skinMode: 'wallpaper',
      rhine: {
        enabled: false,
        accent: 'life',
        chatBackground: 'plain',
        identity: 'CHERRY-LAB',
        identityId: '0042',
        splashEnabled: false,
        sound: false,
      },
    });
    await api(base, tok, '/api/apps/zcode/config', 'POST', {
      colorScheme: 'nord',
      rhine: { enabled: false, accent: 'crimson', identity: 'ZCODE-ONLY' },
    });

    // Editing a paused app keeps skinEnabled=false (draft only)
    const draftEdit = await api(base, tok, '/api/apps/cherry/config', 'POST', { colorScheme: 'gruvbox' });
    assert.equal(draftEdit.data.entry.skinEnabled, false, 'editing paused app must keep skinEnabled=false');

    // Sync codex -> cherry ONLY
    const syncRes = await api(base, tok, '/api/sync', 'POST', { from: 'codex', targets: ['cherry'] });
    assert.equal(syncRes.status, 200);
    assert.equal(syncRes.data.ok, true);
    assert.ok(syncRes.data.summary && syncRes.data.summary.synced === 1);

    const cfgRes = await api(base, tok, '/api/v5/config', 'GET');
    const cherryEff = resolveAppEffectiveConfig(cfgRes.data.v5Store, 'cherry');
    const zcodeEff = resolveAppEffectiveConfig(cfgRes.data.v5Store, 'zcode');

    // Cherry gets Rhine appearance fields from Codex
    assert.equal(cherryEff.skinMode, 'rhine-lab');
    assert.equal(cherryEff.rhine.enabled, true);
    assert.equal(cherryEff.rhine.accent, 'ocean');
    assert.equal(cherryEff.rhine.base, 'neutral');
    assert.equal(cherryEff.rhine.chatBackground, 'diagonal');
    // Cherry preserves its own pause state, identity, splash & sound
    assert.equal(cherryEff.skinEnabled, false);
    assert.equal(cherryEff.rhine.identity, 'CHERRY-LAB');
    assert.equal(cherryEff.rhine.identityId, '0042');
    assert.equal(cherryEff.rhine.splashEnabled, false);
    assert.equal(cherryEff.rhine.sound, false);
    // ZCode (3rd non-target app) is completely untouched
    assert.equal(zcodeEff.colorScheme, 'nord');
    assert.equal(zcodeEff.rhine.accent, 'crimson');
    assert.equal(zcodeEff.rhine.identity, 'ZCODE-ONLY');

    // P1-4: explicit rhine.enabled=false in rhine-lab mode must be honored across payload & static CSS
    const disabledRhine = await api(base, tok, '/api/apps/codex/config', 'POST', {
      rhine: { enabled: false },
    });
    assert.equal(disabledRhine.data.effective.skinMode, 'rhine-lab');
    assert.equal(disabledRhine.data.effective.rhine.enabled, false);
    const payload = buildClientSkinPayload(disabledRhine.data.effective, null, 'http://127.0.0.1:17211');
    assert.equal(payload.v5.rhine.enabled, false);
    const staticCss = buildStaticCssSheet(payload);
    assert.doesNotMatch(staticCss, /html\[data-ds-rhine="1"\]/, 'static CSS must respect explicit rhine.enabled=false');

    // v4 migration idempotency: running twice yields identical v5-store.json
    const migTmp = join(tmp, 'mig');
    mkdirSync(join(migTmp, 'v4'), { recursive: true });
    writeFileSync(join(migTmp, 'v4', 'v4-store.json'), JSON.stringify({
      version: 4,
      global: { colorScheme: 'nord', glassBlur: 12 },
      apps: { codex: { skinEnabled: true, inheritGlobal: false, overrides: { colorScheme: 'gruvbox' } } },
    }), 'utf8');
    const m1 = migrateV4ToV5IfNeeded({ v4Dir: join(migTmp, 'v4'), v5Dir: join(migTmp, 'v5') });
    assert.equal(m1.migrated, true);
    const snap1 = readFileSync(join(migTmp, 'v5', 'v5-store.json'), 'utf8');
    const m2 = migrateV4ToV5IfNeeded({ v4Dir: join(migTmp, 'v4'), v5Dir: join(migTmp, 'v5') });
    assert.equal(m2.migrated, false);
    assert.equal(m2.alreadyExists, true);
    const snap2 = readFileSync(join(migTmp, 'v5', 'v5-store.json'), 'utf8');
    assert.equal(snap2, snap1);
  } finally {
    await daemon.close();
    rmSync(tmp, { recursive: true, force: true });
  }
});
