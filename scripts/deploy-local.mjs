#!/usr/bin/env node
// Deterministic safe local deployment script for DreamSkin Prism v5.0.0.
// 1) Rebuilds Optical Bundle, Studio UI dist/index.html, and checksum manifest.json
// 2) Runs v4 -> v5 lossless migration/backup check (v4-store.v4.bak.json + v5-store.json)
// 3) Syncs v5.0.0 runtime files to Antigravity plugin dir (guarded against .git / dev markers; NEVER touches obsidian-prism or config.json)
// 4) Installs & enables dual-half native plugin dsh-plugin-dreamskin v5.0.0 and writes %LOCALAPPDATA%\DreamSkin\dsh\ mirror
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildStudioUi } from './build-studio-ui.mjs';
import { buildOpticalBundle } from './build-optical-bundle.mjs';
import { buildManifest } from './build-manifest.mjs';
import { VERSION } from '../src/core/version.mjs';
import { appRuntimeById } from '../src/core/app-runtime.mjs';
import { detectObsidianPrismActive } from '../src/core/conflicts.mjs';
import { verifyTargetWritable } from '../src/core/services/updater.mjs';
import { dshPluginChannel, resolveDefaultDshPluginsDir, resolveDshDataDir } from '../src/channels/dsh-plugin.mjs';
import { compileAdapterPrismCss } from '../src/theme/prism-bridge.mjs';
import { buildClientSkinPayload, buildStaticCssSheet } from '../src/prism/host/index.mjs';
import { migrateV4ToV5IfNeeded, resolveV4DataDir, resolveV5DataDir } from '../src/store/migrate-v4.mjs';
import {
  DEFAULT_V5_STORE,
  resolveAppEffectiveConfig,
  resolveSkinComposition,
  sanitizeSkinModules,
  sanitizeV5Store,
} from '../src/prism/shared/schema.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DEV_ROOT = resolve(__dirname, '..');
const AGY_PLUGIN_DIR = process.env.DREAMSKIN_DEPLOY_PLUGIN_DIR || join(homedir(), '.gemini', 'config', 'plugins', 'dreamskin-prism');
const V4_DATA_DIR = resolveV4DataDir();
const V5_DATA_DIR = resolveV5DataDir();
const V5_STORE_FILE = join(V5_DATA_DIR, 'v5-store.json');

const RUNTIME_ENTRIES = [
  'plugin.json',
  'package.json',
  'LICENSE',
  'README.md',
  'THIRD-PARTY-NOTICES.md',
  'assets',
  'sidecars',
  'skills',
  'src',
];

const CLEAN_DIR_ENTRIES = new Set(['assets', 'sidecars', 'skills', 'src']);

function writeJsonAtomic(targetPath, data) {
  mkdirSync(dirname(targetPath), { recursive: true });
  const tmpPath = `${targetPath}.tmp.${process.pid}.${Date.now()}`;
  const text = JSON.stringify(data, null, 2) + '\n';
  writeFileSync(tmpPath, text, 'utf8');
  JSON.parse(readFileSync(tmpPath, 'utf8'));
  renameSync(tmpPath, targetPath);
}

async function main() {
  const dryRun = process.argv.includes('--dry-run');

  // Safety guardrail: refuse deploying into any directory containing .git or dev markers
  const targetGuard = verifyTargetWritable(AGY_PLUGIN_DIR);
  if (!targetGuard.allowed) {
    throw new Error(`Deployment aborted by safety guard: ${targetGuard.reason}`);
  }

  // 1. Rebuild Optical Suite bundle and Studio UI dist (never writes manifest.json into DEV_ROOT)
  const opticalBuild = buildOpticalBundle({ syncUpstream: false });
  const uiBuild = buildStudioUi();

  // 2. Sync v5.0.0 runtime files & checksum manifest.json directly to Antigravity plugin dir (never modifies obsidian-prism or config.json)
  let manifestRes;
  if (!dryRun) {
    mkdirSync(AGY_PLUGIN_DIR, { recursive: true });
    for (const entry of RUNTIME_ENTRIES) {
      const srcPath = join(DEV_ROOT, entry);
      const dstPath = join(AGY_PLUGIN_DIR, entry);
      if (!existsSync(srcPath)) continue;
      if (existsSync(dstPath) && CLEAN_DIR_ENTRIES.has(entry)) {
        try {
          rmSync(dstPath, { recursive: true, force: true });
        } catch (rmErr) {
          if (rmErr?.code !== 'EPERM' && rmErr?.code !== 'EBUSY') throw rmErr;
          // Active sidecar process may lock CWD (e.g. sidecars/prism_studio) on Windows; fall back to in-place overwrite + prune stale subdirs
          const pruneStale = (sDir, dDir) => {
            try {
              const srcNames = new Set(readdirSync(sDir));
              for (const name of readdirSync(dDir)) {
                const subD = join(dDir, name);
                const subS = join(sDir, name);
                if (!srcNames.has(name)) {
                  try { rmSync(subD, { recursive: true, force: true }); } catch {}
                } else {
                  try { pruneStale(subS, subD); } catch {}
                }
              }
            } catch {}
          };
          pruneStale(srcPath, dstPath);
        }
      }
      cpSync(srcPath, dstPath, { recursive: true, force: true });
    }
    manifestRes = buildManifest({ rootDir: DEV_ROOT, outPath: join(AGY_PLUGIN_DIR, 'manifest.json') });
  } else {
    const tmpManifest = join(tmpdir(), `dreamskin-manifest-dryrun-${process.pid}.json`);
    try {
      manifestRes = buildManifest({ rootDir: DEV_ROOT, outPath: tmpManifest });
    } finally {
      rmSync(tmpManifest, { force: true });
    }
  }

  // 3. Ensure v4 backup (v4-store.v4.bak.json) & load/migrate v5-store.json safely
  let migrationInfo = { migrated: false, backupCreated: false, backupPath: join(V4_DATA_DIR, 'v4-store.v4.bak.json') };
  if (!dryRun) {
    migrationInfo = migrateV4ToV5IfNeeded({ v4Dir: V4_DATA_DIR, v5Dir: V5_DATA_DIR });
  }

  let store = sanitizeV5Store(DEFAULT_V5_STORE);
  if (existsSync(V5_STORE_FILE)) {
    try {
      store = sanitizeV5Store(JSON.parse(readFileSync(V5_STORE_FILE, 'utf8').replace(/^\uFEFF/, '')));
    } catch {}
  } else if (migrationInfo?.v5Store) {
    store = sanitizeV5Store(migrationInfo.v5Store);
  }

  // Preserve coexist-yield on Antigravity whenever obsidian-prism is active (NEVER disable obsidian-prism)
  const obsidianStatus = detectObsidianPrismActive();
  const agyPrev = store.apps.antigravity || { skinEnabled: false, inheritGlobal: false, overrides: {} };
  store.apps.antigravity = {
    ...agyPrev,
    skinEnabled: obsidianStatus.active ? false : Boolean(agyPrev.skinEnabled),
  };

  // Preserve user DSH overrides while upgrading module shape to full 12-domain v5 schema & keeping quota deference
  const dshPrev = store.apps.dsh || { skinEnabled: true, inheritGlobal: false, overrides: {} };
  const dshPrevOverrides = dshPrev.overrides && typeof dshPrev.overrides === 'object' ? dshPrev.overrides : {};
  const dshMode = dshPrevOverrides.skinMode || 'hybrid';
  const dshModules = sanitizeSkinModules(dshPrevOverrides.modules || {}, DEFAULT_V5_STORE.global.modules);
  store.apps.dsh = {
    skinEnabled: dshPrev.skinEnabled !== false,
    inheritGlobal: false,
    overrides: {
      ...dshPrevOverrides,
      skinEnabled: true,
      skinMode: dshMode,
      modules: dshModules,
      companionStyle: dshPrevOverrides.companionStyle || 'clawd',
      companionPosition: dshPrevOverrides.companionPosition || 'bottom-right',
      telemetry: {
        ...(dshPrevOverrides.telemetry && typeof dshPrevOverrides.telemetry === 'object' ? dshPrevOverrides.telemetry : {}),
        showQuotaCapsule: dshPrevOverrides.telemetry?.showQuotaCapsule === true,
      },
      workbench: {
        ...(dshPrevOverrides.workbench && typeof dshPrevOverrides.workbench === 'object' ? dshPrevOverrides.workbench : {}),
        thoughtTranslate: dshPrevOverrides.workbench?.thoughtTranslate || 'verbs-only',
        omniViewer: false,
      },
    },
  };
  store = sanitizeV5Store(store);

  if (!dryRun) {
    writeJsonAtomic(V5_STORE_FILE, store);
  }

  // 4. Install & enable dual-half native plugin v5.0.0 into DSH NEXT plugin-packages and refresh %LOCALAPPDATA%\DreamSkin\dsh\ mirror
  const dshProfile = appRuntimeById('dsh');
  const dshPluginsDir = resolveDefaultDshPluginsDir();
  const dshDataDir = resolveDshDataDir();
  let dshResult = { skipped: true, reason: 'dshPluginsDir not found' };
  if (dshPluginsDir && !dryRun) {
    const ins = await dshPluginChannel.install(dshProfile, { consent: true });
    await dshPluginChannel.setEnabled(dshProfile, true);
    const effCfg = resolveAppEffectiveConfig(store, 'dsh');
    const comp = resolveSkinComposition(effCfg, {
      appId: 'dsh',
      adapterMode: 'full',
      hasWallpaper: Boolean(effCfg.activeWallpaperId),
    });
    const compiled = compileAdapterPrismCss({
      appId: 'dsh',
      partsMap: dshProfile.partsMap,
      extraCss: dshProfile.extraCss,
      mode: 'full',
      composition: comp,
    });
    const payload = buildClientSkinPayload(effCfg, null, '', {
      skinEnabled: true,
      composition: comp,
      adapterProfile: {
        appId: 'dsh',
        mode: compiled.mode,
        adapterCss: compiled.adapterCss,
        browserHoleSupport: false,
      },
    });
    const varsCss = buildStaticCssSheet(payload);
    await dshPluginChannel.launch(dshProfile, {
      layers: { vars: varsCss, parts: compiled.adapterCss, extra: dshProfile.extraCss || '' },
      payload,
      v5Config: effCfg,
    });
    const st = await dshPluginChannel.status(dshProfile);
    dshResult = { ...ins, ...st, skinMode: comp.skinMode };
  }

  console.log(JSON.stringify({
    ok: true,
    version: VERSION,
    dryRun,
    opticalBundleBytes: opticalBuild.bytes,
    studioUiBytes: uiBuild.bytes,
    manifestFiles: manifestRes.manifest.fileCount,
    agyPluginDir: AGY_PLUGIN_DIR,
    obsidianPrismPreserved: obsidianStatus.active,
    v4BackupPath: migrationInfo.backupPath || join(V4_DATA_DIR, 'v4-store.v4.bak.json'),
    v5StoreFile: V5_STORE_FILE,
    dshDataDir,
    dshPluginsDir,
    dshPlugin: dshResult,
  }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
