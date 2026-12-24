#!/usr/bin/env node
// Deterministic safe local deployment script for DreamSkin Prism v5.0.0.
// 1) Pre-flight guard & --dry-run plan (zero builds & zero disk writes when --dry-run)
// 2) Rebuilds Optical Bundle & Studio UI dist/index.html once per release
// 3) Stages into per-target temp staging dirs, re-computes & verifies per-file SHA-256 against manifest.json,
//    verifies entry syntax & .git/dev-marker guards, then atomically swaps all targets with full cross-target rollback
// 4) Runs v4 -> v5 lossless migration/backup check and syncs dual-half native plugin dsh-plugin-dreamskin v5.0.0
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildStudioUi } from './build-studio-ui.mjs';
import { buildOpticalBundle } from './build-optical-bundle.mjs';
import { buildArtScenesBundle } from './build-art-scenes-bundle.mjs';
import { buildManifest } from './build-manifest.mjs';
import { VERSION } from '../src/core/version.mjs';
import { appRuntimeById } from '../src/core/app-runtime.mjs';
import { detectObsidianPrismActive } from '../src/core/conflicts.mjs';
import {
  isFsLockError,
  retryFsOp,
  verifyManifestChecksums,
  verifyTargetWritable,
} from '../src/core/services/updater.mjs';
import { dshPluginChannel, resolveDefaultDshPluginsDir, resolveDshDataDir } from '../src/channels/dsh-plugin.mjs';
import { compileAdapterPrismCss } from '../src/theme/prism-bridge.mjs';
import { buildClientSkinPayload, buildStaticCssSheet } from '../src/prism/host/index.mjs';
import { migrateV4ToV5IfNeeded, resolveV4DataDir, resolveV5DataDir } from '../src/store/migrate-v4.mjs';
import {
  DEFAULT_V5_STORE,
  resolveAppEffectiveConfig,
  resolveSkinComposition,
  sanitizeV5Store,
} from '../src/prism/shared/schema.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
export const DEV_ROOT = resolve(__dirname, '..');

export const RUNTIME_ENTRIES = Object.freeze([
  'plugin.json',
  'package.json',
  'LICENSE',
  'README.md',
  'THIRD-PARTY-NOTICES.md',
  'assets',
  'sidecars',
  'skills',
  'src',
]);

export const REQUIRED_RUNTIME_ENTRIES = Object.freeze(['plugin.json', 'package.json', 'src']);

export const DEFAULT_ENTRY_RELATIVE_PATHS = Object.freeze([
  'plugin.json',
  'package.json',
  'src/studio-daemon.mjs',
  'src/core/apps-status.mjs',
  'src/core/services/updater.mjs',
]);

const CLEAN_DIR_ENTRIES = new Set(['assets', 'sidecars', 'skills', 'src']);
let _stageNonce = 0;
let _backupNonce = 0;

async function writeJsonAtomic(targetPath, data) {
  mkdirSync(dirname(targetPath), { recursive: true });
  const tmpPath = `${targetPath}.tmp.${process.pid}.${++_backupNonce}.${Date.now()}`;
  const text = JSON.stringify(data, null, 2) + '\n';
  try {
    await retryFsOp(() => writeFileSync(tmpPath, text, 'utf8'));
    JSON.parse(readFileSync(tmpPath, 'utf8'));
    await retryFsOp(() => renameSync(tmpPath, targetPath));
  } catch (err) {
    try { rmSync(tmpPath, { force: true }); } catch {}
    throw err;
  }
}

function dedupeTargets(rawList) {
  const seen = new Set();
  const out = [];
  for (const raw of rawList) {
    if (!raw || !String(raw).trim()) continue;
    const abs = resolve(String(raw).trim());
    const key = process.platform === 'win32' ? abs.toLowerCase() : abs;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(abs);
  }
  return out;
}

export function resolveDeployTargets({ env = process.env, home = homedir(), platform = process.platform, targetDirs } = {}) {
  if (Array.isArray(targetDirs) && targetDirs.length > 0) {
    return dedupeTargets(targetDirs);
  }
  const e = env || {};
  if (e.DREAMSKIN_DEPLOY_PLUGIN_DIRS && String(e.DREAMSKIN_DEPLOY_PLUGIN_DIRS).trim()) {
    const splitRe = platform === 'win32' ? /[;\r\n]+/ : /[;\r\n:]+/;
    const parsed = String(e.DREAMSKIN_DEPLOY_PLUGIN_DIRS)
      .split(splitRe)
      .map((s) => s.trim())
      .filter(Boolean);
    if (parsed.length > 0) return dedupeTargets(parsed);
  }
  if (e.DREAMSKIN_DEPLOY_PLUGIN_DIR && String(e.DREAMSKIN_DEPLOY_PLUGIN_DIR).trim()) {
    return dedupeTargets([String(e.DREAMSKIN_DEPLOY_PLUGIN_DIR).trim()]);
  }

  const h = home || homedir();
  const list = [join(h, '.gemini', 'config', 'plugins', 'dreamskin-prism')];
  let agyLabGemini = '';
  if (platform === 'win32') {
    const appData = (e.APPDATA && String(e.APPDATA).trim()) || join(h, 'AppData', 'Roaming');
    agyLabGemini = join(appData, 'AGY Lab', 'gemini');
  } else if (platform === 'darwin') {
    agyLabGemini = join(h, 'Library', 'Application Support', 'AGY Lab', 'gemini');
  }
  if (agyLabGemini) {
    const agyLabCfg = join(agyLabGemini, 'config');
    const agyLabPlugin = join(agyLabCfg, 'plugins', 'dreamskin-prism');
    if (existsSync(agyLabPlugin) || existsSync(agyLabCfg) || existsSync(agyLabGemini)) {
      list.push(agyLabPlugin);
    }
  }
  return dedupeTargets(list);
}

function assertAllTargetsAllowed(targets) {
  if (!Array.isArray(targets) || targets.length === 0) {
    throw new Error('Deployment aborted: no deployment target directories resolved');
  }
  const guards = [];
  for (const target of targets) {
    const guard = verifyTargetWritable(target);
    if (!guard.allowed) {
      throw new Error(`Deployment aborted by safety guard (${target}): ${guard.reason}`);
    }
    guards.push({ targetDir: target, ...guard });
  }
  return guards;
}

function assertSourceReady(sourceRoot, requiredEntries, entryRelativePaths) {
  const absSource = resolve(sourceRoot);
  if (!existsSync(absSource)) {
    throw new Error(`Deployment aborted: source root does not exist (${absSource})`);
  }
  for (const reqEntry of requiredEntries || []) {
    const p = join(absSource, reqEntry);
    if (!existsSync(p)) {
      throw new Error(`Deployment aborted: missing required source entry "${reqEntry}" in ${absSource}`);
    }
  }
  for (const rel of entryRelativePaths || []) {
    const p = join(absSource, rel);
    if (!existsSync(p) || !statSync(p).isFile()) {
      throw new Error(`Deployment aborted: missing required entry file "${rel}" in ${absSource}`);
    }
  }
}

function compareManifestFiles(actualManifest, expectedManifest) {
  if (!expectedManifest || !Array.isArray(expectedManifest.files)) return;
  const actualMap = new Map((actualManifest.files || []).map((f) => [f.path, f]));
  const expectedMap = new Map(expectedManifest.files.map((f) => [f.path, f]));
  for (const [rel, exp] of expectedMap.entries()) {
    const act = actualMap.get(rel);
    if (!act) {
      throw new Error(`Staged manifest missing file compared to reference build: ${rel}`);
    }
    if (act.size !== exp.size || act.sha256 !== exp.sha256) {
      throw new Error(`Staged file hash/size mismatch compared to reference build: ${rel}`);
    }
  }
  for (const rel of actualMap.keys()) {
    if (!expectedMap.has(rel)) {
      throw new Error(`Staged manifest contains unexpected extra file: ${rel}`);
    }
  }
}

function verifyEntrySyntax(baseDir, entryRelativePaths) {
  for (const rel of entryRelativePaths || []) {
    const abs = join(baseDir, rel);
    if (!existsSync(abs) || !statSync(abs).isFile()) {
      throw new Error(`Missing required entry file: ${rel}`);
    }
    if (rel.endsWith('.js') || rel.endsWith('.mjs')) {
      execFileSync(process.execPath, ['--check', abs], { stdio: 'pipe', windowsHide: true });
    }
  }
}

function collectRuntimeTreeFiles(rootDir, runtimeEntries) {
  const out = [];
  const walk = (abs) => {
    if (!existsSync(abs)) return;
    const st = statSync(abs);
    if (st.isFile()) {
      out.push(relative(rootDir, abs).replace(/\\/g, '/'));
      return;
    }
    if (st.isDirectory()) {
      for (const name of readdirSync(abs).sort()) {
        if (name === '.git' || name === 'node_modules' || name === 'core.prev' || name === 'core.next') continue;
        walk(join(abs, name));
      }
    }
  };
  for (const entry of runtimeEntries) {
    walk(join(rootDir, entry));
  }
  return out;
}

function pruneStaleDirTree(srcDir, dstDir) {
  const srcNames = new Set(existsSync(srcDir) ? readdirSync(srcDir) : []);
  for (const name of readdirSync(dstDir)) {
    const subD = join(dstDir, name);
    const subS = join(srcDir, name);
    if (!srcNames.has(name)) {
      rmSync(subD, { recursive: true, force: true });
    } else if (statSync(subD).isDirectory() && existsSync(subS) && statSync(subS).isDirectory()) {
      pruneStaleDirTree(subS, subD);
    }
  }
}

async function replaceDirectoryContentsFromStage(stageDir, targetDir, runtimeEntries) {
  mkdirSync(targetDir, { recursive: true });
  const stageSet = new Set([...runtimeEntries, 'manifest.json']);
  for (const existing of readdirSync(targetDir)) {
    if (existing === 'core.prev' || existing === 'core.next') continue;
    if (!stageSet.has(existing)) {
      await retryFsOp(() => rmSync(join(targetDir, existing), { recursive: true, force: true }));
    }
  }

  for (const entry of runtimeEntries) {
    const srcPath = join(stageDir, entry);
    const dstPath = join(targetDir, entry);
    if (!existsSync(srcPath)) continue;
    if (existsSync(dstPath) && CLEAN_DIR_ENTRIES.has(entry)) {
      try {
        await retryFsOp(() => rmSync(dstPath, { recursive: true, force: true }));
      } catch (rmErr) {
        if (!isFsLockError(rmErr)) throw rmErr;
        // Fallback when Windows CWD locks a directory handle (e.g. active sidecar): prune stale sub-entries then overwrite files.
        pruneStaleDirTree(srcPath, dstPath);
      }
    } else if (existsSync(dstPath)) {
      await retryFsOp(() => rmSync(dstPath, { recursive: true, force: true }));
    }
    await retryFsOp(() => cpSync(srcPath, dstPath, { recursive: true, force: true }));
  }

  const stageManifestPath = join(stageDir, 'manifest.json');
  const dstManifestPath = join(targetDir, 'manifest.json');
  await retryFsOp(() => cpSync(stageManifestPath, dstManifestPath, { force: true }));
}

function collectAllRelativeFiles(baseDir, currentDir = baseDir, out = []) {
  if (!existsSync(currentDir)) return out;
  for (const name of readdirSync(currentDir).sort()) {
    const abs = join(currentDir, name);
    const st = statSync(abs);
    if (st.isDirectory()) {
      collectAllRelativeFiles(baseDir, abs, out);
    } else if (st.isFile()) {
      out.push(relative(baseDir, abs).replace(/\\/g, '/'));
    }
  }
  return out;
}

export function verifyDirectoryMatchesBackup(targetDir, backupDir, existedBefore = true) {
  if (!existedBefore) {
    const stillExists = existsSync(targetDir);
    return {
      ok: !stillExists,
      missing: [],
      extra: stillExists ? ['.'] : [],
      mismatches: [],
      checkedCount: 0,
    };
  }
  if (!backupDir || !existsSync(backupDir)) {
    return { ok: false, missing: ['<backup-missing>'], extra: [], mismatches: [], checkedCount: 0 };
  }
  if (!existsSync(targetDir)) {
    return { ok: false, missing: ['<target-missing>'], extra: [], mismatches: [], checkedCount: 0 };
  }
  const backupFiles = collectAllRelativeFiles(backupDir);
  const targetFiles = collectAllRelativeFiles(targetDir);
  const backupSet = new Set(backupFiles);
  const targetSet = new Set(targetFiles);
  const missing = backupFiles.filter((f) => !targetSet.has(f));
  const extra = targetFiles.filter((f) => !backupSet.has(f));
  const mismatches = [];
  let checkedCount = 0;

  for (const rel of backupFiles) {
    if (!targetSet.has(rel)) continue;
    const bBuf = readFileSync(join(backupDir, rel));
    const tBuf = readFileSync(join(targetDir, rel));
    if (bBuf.length !== tBuf.length) {
      mismatches.push({ path: rel, reason: 'size-mismatch' });
      continue;
    }
    const bHash = createHash('sha256').update(bBuf).digest('hex');
    const tHash = createHash('sha256').update(tBuf).digest('hex');
    if (bHash !== tHash) {
      mismatches.push({ path: rel, reason: 'sha256-mismatch' });
      continue;
    }
    checkedCount += 1;
  }

  return {
    ok: missing.length === 0 && extra.length === 0 && mismatches.length === 0,
    missing,
    extra,
    mismatches,
    checkedCount,
  };
}

export async function restoreBackupIntoTarget(targetDir, backupDir, existedBefore, { hooks = {} } = {}) {
  if (!existedBefore) {
    if (existsSync(targetDir)) {
      await retryFsOp(() => rmSync(targetDir, { recursive: true, force: true }));
    }
    const verified = verifyDirectoryMatchesBackup(targetDir, backupDir, false);
    if (!verified.ok) {
      throw new Error(`Rollback verification failed for non-existent target ${targetDir}`);
    }
    return verified;
  }
  if (!backupDir || !existsSync(backupDir)) {
    throw new Error(`Backup directory missing for rollback: ${backupDir}`);
  }
  mkdirSync(targetDir, { recursive: true });
  const backupNames = new Set(readdirSync(backupDir));
  for (const cur of readdirSync(targetDir)) {
    if (!backupNames.has(cur)) {
      await retryFsOp(() => rmSync(join(targetDir, cur), { recursive: true, force: true }));
    }
  }
  for (const entry of backupNames) {
    const src = join(backupDir, entry);
    const dst = join(targetDir, entry);
    await retryFsOp(async () => {
      if (typeof hooks.beforeRestoreEntry === 'function') {
        await hooks.beforeRestoreEntry({ targetDir: resolve(targetDir), backupDir: resolve(backupDir), entry, src, dst });
      }
      if (existsSync(dst)) {
        try {
          rmSync(dst, { recursive: true, force: true });
        } catch (err) {
          if (!isFsLockError(err)) throw err;
          if (statSync(dst).isDirectory() && statSync(src).isDirectory()) {
            pruneStaleDirTree(src, dst);
          } else {
            throw err;
          }
        }
      }
      cpSync(src, dst, { recursive: true, force: true });
    });
  }
  const verified = verifyDirectoryMatchesBackup(targetDir, backupDir, true);
  if (!verified.ok) {
    throw new Error(
      `Rollback verification mismatch for ${targetDir}: missing=${JSON.stringify(verified.missing)} extra=${JSON.stringify(verified.extra)} mismatches=${JSON.stringify(verified.mismatches)}`,
    );
  }
  return verified;
}

export async function retryRestoreFromBackup({
  targetDir,
  backupDir,
  existedBefore = true,
  removeBackupOnVerified = false,
  hooks = {},
} = {}) {
  const absTarget = resolve(targetDir);
  const absBackup = backupDir ? resolve(backupDir) : '';
  const guard = verifyTargetWritable(absTarget);
  if (!guard.allowed) {
    throw new Error(`Restore aborted by safety guard (${absTarget}): ${guard.reason}`);
  }
  const verification = await restoreBackupIntoTarget(absTarget, absBackup, existedBefore, { hooks });
  let backupRemoved = false;
  if (removeBackupOnVerified && verification.ok && absBackup && existsSync(absBackup)) {
    await retryFsOp(() => rmSync(absBackup, { recursive: true, force: true }));
    backupRemoved = true;
  }
  return {
    ok: verification.ok,
    targetDir: absTarget,
    backupDir: absBackup,
    restoreVerified: verification.ok,
    checkedCount: verification.checkedCount,
    backupRemoved,
  };
}

export function planLocalDeploy({ env = process.env, home = homedir(), targetDirs } = {}) {
  const targets = resolveDeployTargets({ env, home, targetDirs });
  const targetGuards = assertAllTargetsAllowed(targets);
  const v4DataDir = resolveV4DataDir();
  const v5DataDir = resolveV5DataDir();
  const v5StoreFile = join(v5DataDir, 'v5-store.json');
  const dshPluginsDir = resolveDefaultDshPluginsDir({ env, home });
  const dshDataDir = resolveDshDataDir({ env, home });
  const obsidianStatus = detectObsidianPrismActive();

  return {
    ok: true,
    version: VERSION,
    dryRun: true,
    zeroBuildTriggered: true,
    zeroDiskWrites: true,
    agyPluginDir: targets[0] || '',
    agyPluginDirs: targets,
    targets,
    targetGuards,
    obsidianPrismPreserved: obsidianStatus.active,
    v4BackupPath: join(v4DataDir, 'v4-store.v4.bak.json'),
    v5StoreFile,
    dshDataDir,
    dshPluginsDir,
    plannedSteps: [
      'verifyTargetWritable(all targets)',
      'buildOpticalBundle & buildStudioUi (skipped in --dry-run)',
      'stageAndVerifyTarget(per-target SHA-256 + syntax + guard)',
      'atomicBackupAndSwap(all targets with cross-target rollback)',
      'migrateV4ToV5IfNeeded & sync dsh-plugin-dreamskin (skipped in --dry-run)',
    ],
  };
}

export async function stageAndVerifyTarget({
  sourceRoot = DEV_ROOT,
  targetDir,
  referenceManifest = null,
  runtimeEntries = RUNTIME_ENTRIES,
  requiredEntries = REQUIRED_RUNTIME_ENTRIES,
  entryRelativePaths = DEFAULT_ENTRY_RELATIVE_PATHS,
  hooks = {},
} = {}) {
  const guard = verifyTargetWritable(targetDir);
  if (!guard.allowed) {
    throw new Error(`Deployment aborted by safety guard (${targetDir}): ${guard.reason}`);
  }
  const absSource = resolve(sourceRoot);
  const absTarget = resolve(targetDir);
  assertSourceReady(absSource, requiredEntries, entryRelativePaths);

  const parentDir = dirname(absTarget);
  mkdirSync(parentDir, { recursive: true });
  const stageDir = join(tmpdir(), `.dreamskin-stage-${process.pid}-${++_stageNonce}-${Date.now()}`);
  mkdirSync(stageDir, { recursive: true });

  try {
    for (const entry of runtimeEntries) {
      const srcPath = join(absSource, entry);
      if (!existsSync(srcPath)) continue;
      await retryFsOp(() => cpSync(srcPath, join(stageDir, entry), { recursive: true, force: true }));
    }

    if (typeof hooks.afterStageCopy === 'function') {
      await hooks.afterStageCopy({ targetDir: absTarget, stageDir });
    }

    const stageGuard = verifyTargetWritable(stageDir);
    if (!stageGuard.allowed) {
      throw new Error(`Staged artifact blocked by safety guard: ${stageGuard.reason}`);
    }

    const manifestOut = join(stageDir, 'manifest.json');
    const built = buildManifest({ rootDir: stageDir, outPath: manifestOut });
    let stageManifest = built.manifest;

    if (referenceManifest) {
      compareManifestFiles(stageManifest, referenceManifest);
      stageManifest = {
        ...stageManifest,
        generatedAt: referenceManifest.generatedAt,
      };
      await writeJsonAtomic(manifestOut, stageManifest);
    }

    // Re-read & re-hash every file written inside stageDir to verify manifest integrity on actual staged disk bytes
    const check = verifyManifestChecksums(stageDir, stageManifest);
    if (!check.ok) {
      throw new Error(
        `Staged SHA-256 verification failed for ${absTarget}: missing=${JSON.stringify(check.missing)} mismatches=${JSON.stringify(check.mismatches)}`,
      );
    }

    verifyEntrySyntax(stageDir, entryRelativePaths);

    if (typeof hooks.afterStageVerify === 'function') {
      await hooks.afterStageVerify({ targetDir: absTarget, stageDir, manifest: stageManifest });
    }

    return {
      ok: true,
      targetDir: absTarget,
      stageDir,
      manifest: stageManifest,
      checkedFiles: check.checkedCount,
    };
  } catch (err) {
    try { rmSync(stageDir, { recursive: true, force: true }); } catch {}
    throw err;
  }
}

export async function deployReleaseToTargets({
  sourceRoot = DEV_ROOT,
  targets,
  runtimeEntries = RUNTIME_ENTRIES,
  requiredEntries = REQUIRED_RUNTIME_ENTRIES,
  entryRelativePaths = DEFAULT_ENTRY_RELATIVE_PATHS,
  hooks = {},
} = {}) {
  const normalizedTargets = dedupeTargets(Array.isArray(targets) ? targets : []);
  assertAllTargetsAllowed(normalizedTargets);
  assertSourceReady(sourceRoot, requiredEntries, entryRelativePaths);

  const staged = [];
  const backups = [];
  let deploySucceeded = false;

  try {
    // Phase 1: Stage and verify ALL targets completely before mutating any live target
    let referenceManifest = null;
    for (let i = 0; i < normalizedTargets.length; i += 1) {
      const targetDir = normalizedTargets[i];
      const res = await stageAndVerifyTarget({
        sourceRoot,
        targetDir,
        referenceManifest,
        runtimeEntries,
        requiredEntries,
        entryRelativePaths,
        hooks,
      });
      if (!referenceManifest) {
        referenceManifest = res.manifest;
      }
      staged.push(res);
    }

    // Phase 2: Backup existing targets, swap atomically, and verify final live files on disk
    try {
      for (let i = 0; i < staged.length; i += 1) {
        const item = staged[i];
        const existedBefore = existsSync(item.targetDir);
        const backupDir = existedBefore
          ? join(tmpdir(), `.dreamskin-bak-${process.pid}-${++_backupNonce}-${i}-${Date.now()}`)
          : '';
        const backupRec = {
          index: i,
          targetDir: item.targetDir,
          existedBefore,
          backupDir,
          backedUp: false,
          swapped: false,
          restored: false,
          restoreVerified: false,
        };
        backups.push(backupRec);
        if (existedBefore) {
          mkdirSync(backupDir, { recursive: true });
          for (const existing of readdirSync(item.targetDir)) {
            await retryFsOp(() => cpSync(join(item.targetDir, existing), join(backupDir, existing), { recursive: true, force: true }));
          }
          backupRec.backedUp = true;
        }

        if (typeof hooks.beforeTargetSwap === 'function') {
          await hooks.beforeTargetSwap({ index: i, targetDir: item.targetDir, stageDir: item.stageDir });
        }

        backupRec.swapped = true;
        await replaceDirectoryContentsFromStage(item.stageDir, item.targetDir, runtimeEntries);

        if (typeof hooks.afterTargetSwap === 'function') {
          await hooks.afterTargetSwap({ index: i, targetDir: item.targetDir });
        }

        // Final verification directly against live target files on disk
        const liveGuard = verifyTargetWritable(item.targetDir);
        if (!liveGuard.allowed) {
          throw new Error(`Post-swap safety guard triggered for ${item.targetDir}: ${liveGuard.reason}`);
        }
        const liveManifestPath = join(item.targetDir, 'manifest.json');
        if (!existsSync(liveManifestPath)) {
          throw new Error(`Post-swap manifest.json missing in ${item.targetDir}`);
        }
        const liveManifest = JSON.parse(readFileSync(liveManifestPath, 'utf8'));
        compareManifestFiles(liveManifest, referenceManifest);
        const liveCheck = verifyManifestChecksums(item.targetDir, liveManifest);
        if (!liveCheck.ok) {
          throw new Error(
            `Post-swap SHA-256 verification failed for ${item.targetDir}: missing=${JSON.stringify(liveCheck.missing)} mismatches=${JSON.stringify(liveCheck.mismatches)}`,
          );
        }
        const actualTree = collectRuntimeTreeFiles(item.targetDir, runtimeEntries);
        const manifestPaths = liveManifest.files.map((f) => f.path).sort();
        if (JSON.stringify(actualTree.sort()) !== JSON.stringify(manifestPaths)) {
          throw new Error(`Post-swap stale or missing files detected in ${item.targetDir}`);
        }
        verifyEntrySyntax(item.targetDir, entryRelativePaths);

        if (typeof hooks.afterTargetVerify === 'function') {
          await hooks.afterTargetVerify({ index: i, targetDir: item.targetDir, manifest: liveManifest });
        }
      }
      deploySucceeded = true;
    } catch (swapErr) {
      const rollbackResults = [];
      const preservedBackups = [];
      for (let j = backups.length - 1; j >= 0; j -= 1) {
        const b = backups[j];
        if (!b.swapped) continue;
        try {
          const verify = await restoreBackupIntoTarget(b.targetDir, b.backupDir, b.existedBefore, { hooks });
          b.restored = true;
          b.restoreVerified = Boolean(verify && verify.ok);
          rollbackResults.push({
            targetDir: b.targetDir,
            rolledBack: b.restoreVerified,
            restoreVerified: b.restoreVerified,
            checkedCount: verify?.checkedCount ?? 0,
          });
          if (!b.restoreVerified && b.backupDir) {
            preservedBackups.push({
              targetDir: b.targetDir,
              backupDir: b.backupDir,
              existedBefore: b.existedBefore,
            });
          }
        } catch (rbErr) {
          b.restored = false;
          b.restoreVerified = false;
          const preservedDir = b.backupDir && existsSync(b.backupDir) ? b.backupDir : '';
          if (preservedDir) {
            preservedBackups.push({
              targetDir: b.targetDir,
              backupDir: preservedDir,
              existedBefore: b.existedBefore,
              error: rbErr?.message || String(rbErr),
            });
          }
          rollbackResults.push({
            targetDir: b.targetDir,
            rolledBack: false,
            restoreVerified: false,
            preservedBackupDir: preservedDir,
            error: rbErr?.message || String(rbErr),
          });
        }
      }
      swapErr.rollbackResults = rollbackResults;
      swapErr.preservedBackups = preservedBackups;
      if (preservedBackups.length > 0) {
        const paths = preservedBackups.map((p) => `${p.targetDir} <= ${p.backupDir}`).join('; ');
        swapErr.message = `${swapErr.message} (rollback incomplete; preserved recoverable backups: ${paths})`;
      }
      throw swapErr;
    }

    return {
      ok: true,
      version: VERSION,
      targets: staged.map((s) => s.targetDir),
      manifest: referenceManifest,
      fileCount: referenceManifest.fileCount,
    };
  } finally {
    for (const s of staged) {
      try { rmSync(s.stageDir, { recursive: true, force: true }); } catch {}
    }
    for (const b of backups) {
      if (!b.backupDir) continue;
      const safeToDelete = deploySucceeded || !b.swapped || (b.restored && b.restoreVerified);
      if (safeToDelete) {
        try { rmSync(b.backupDir, { recursive: true, force: true }); } catch {}
      }
    }
  }
}

function hasValidConfiguredWallpaper(v4DataDir, effCfg) {
  const wid = String(effCfg?.activeWallpaperId || '').trim();
  if (!wid) return false;
  if (wid === 'builtin-prism-aurora') return true;
  if (!v4DataDir) return false;
  try {
    const metaPath = join(v4DataDir, 'uploads', '.meta.json');
    if (existsSync(metaPath)) {
      const parsed = JSON.parse(readFileSync(metaPath, 'utf8'));
      const list = Array.isArray(parsed?.items) ? parsed.items : (Array.isArray(parsed) ? parsed : []);
      const hit = list.find((m) => m && m.id === wid);
      if (hit && (!hit.absPath || existsSync(hit.absPath))) return true;
    }
  } catch {}
  try {
    const idxPath = join(v4DataDir, 'cache', 'inventory-index.json');
    if (existsSync(idxPath)) {
      const parsed = JSON.parse(readFileSync(idxPath, 'utf8'));
      const items = Array.isArray(parsed?.snapshot?.items) ? parsed.snapshot.items : [];
      const hit = items.find((it) => it && it.id === wid);
      if (!hit) return false;
      if (hit._fs?.primaryAbs && !existsSync(hit._fs.primaryAbs)) return false;
      if (hit._fs?.projectDir && !existsSync(hit._fs.projectDir)) return false;
      return true;
    }
  } catch {}
  if (wid.startsWith('up-')) {
    try {
      const upDir = join(v4DataDir, 'uploads');
      if (existsSync(upDir)) {
        return readdirSync(upDir).some((n) => n.startsWith(`${wid}.`));
      }
    } catch {}
  }
  return false;
}

export async function runLocalDeploy({
  dryRun = false,
  env = process.env,
  home = homedir(),
  targetDirs,
  skipDshSync = false,
  skipStoreSync = false,
} = {}) {
  // Always validate target guards BEFORE any build or disk write
  const plan = planLocalDeploy({ env, home, targetDirs });
  if (dryRun) {
    return plan;
  }

  // 1. Rebuild WebGL2 Art Scenes bundle, Optical Suite bundle, and Studio UI dist once
  const artBuild = buildArtScenesBundle();
  const opticalBuild = buildOpticalBundle({ syncUpstream: false });
  const uiBuild = buildStudioUi();

  // 2. Stage, verify SHA-256 per target, and atomically deploy to all Antigravity plugin dirs
  const deployRes = await deployReleaseToTargets({
    sourceRoot: DEV_ROOT,
    targets: plan.targets,
  });

  // 3. Ensure v4 backup (v4-store.v4.bak.json) & load/migrate v5-store.json safely
  const v4DataDir = resolveV4DataDir();
  const v5DataDir = resolveV5DataDir();
  const v5StoreFile = join(v5DataDir, 'v5-store.json');
  let migrationInfo = { migrated: false, backupCreated: false, backupPath: join(v4DataDir, 'v4-store.v4.bak.json') };
  const obsidianStatus = detectObsidianPrismActive();

  let store = sanitizeV5Store(DEFAULT_V5_STORE);
  if (!skipStoreSync) {
    migrationInfo = migrateV4ToV5IfNeeded({ v4Dir: v4DataDir, v5Dir: v5DataDir });
    if (existsSync(v5StoreFile)) {
      try {
        store = sanitizeV5Store(JSON.parse(readFileSync(v5StoreFile, 'utf8').replace(/^\uFEFF/, '')));
      } catch {
        try {
          copyFileSync(v5StoreFile, `${v5StoreFile}.corrupt-${Date.now()}.bak`);
        } catch {}
      }
    } else if (migrationInfo?.v5Store) {
      store = sanitizeV5Store(migrationInfo.v5Store);
    }

    const agyPrev = store.apps.antigravity || { skinEnabled: false, inheritGlobal: false, overrides: {} };
    store.apps.antigravity = {
      ...agyPrev,
      skinEnabled: obsidianStatus.active ? false : Boolean(agyPrev.skinEnabled),
    };

    const dshPrev = store.apps.dsh || { skinEnabled: true, inheritGlobal: false, overrides: {} };
    const dshPrevOverrides = dshPrev.overrides && typeof dshPrev.overrides === 'object' ? { ...dshPrev.overrides } : {};
    delete dshPrevOverrides.skinEnabled;
    delete dshPrevOverrides.inheritGlobal;
    store.apps.dsh = {
      skinEnabled: dshPrev.skinEnabled !== false,
      inheritGlobal: typeof dshPrev.inheritGlobal === 'boolean' ? dshPrev.inheritGlobal : false,
      overrides: {
        ...dshPrevOverrides,
        telemetry: {
          ...(dshPrevOverrides.telemetry && typeof dshPrevOverrides.telemetry === 'object' ? dshPrevOverrides.telemetry : {}),
          showQuotaCapsule: dshPrevOverrides.telemetry?.showQuotaCapsule === true,
        },
        workbench: {
          ...(dshPrevOverrides.workbench && typeof dshPrevOverrides.workbench === 'object' ? dshPrevOverrides.workbench : {}),
          thoughtTranslate: dshPrevOverrides.workbench?.thoughtTranslate || 'verbs-only',
          omniViewer: dshPrevOverrides.workbench?.omniViewer === true,
        },
      },
    };
    store = sanitizeV5Store(store);
    await writeJsonAtomic(v5StoreFile, store);
  }

  // 4. Install & enable dual-half native plugin v5.0.0 into DSH NEXT plugin-packages and refresh %LOCALAPPDATA%\DreamSkin\dsh\ mirror
  const dshProfile = appRuntimeById('dsh');
  const dshPluginsDir = resolveDefaultDshPluginsDir({ env, home });
  const dshDataDir = resolveDshDataDir({ env, home });
  let dshResult = { skipped: true, reason: dshPluginsDir ? 'skipped' : 'dshPluginsDir not found' };
  if (dshPluginsDir && !skipDshSync) {
    const ins = await dshPluginChannel.install(dshProfile, { consent: true });
    await dshPluginChannel.setEnabled(dshProfile, true);
    const effCfg = resolveAppEffectiveConfig(store, 'dsh');
    const comp = resolveSkinComposition(effCfg, {
      appId: 'dsh',
      adapterMode: 'full',
      hasWallpaper: hasValidConfiguredWallpaper(v4DataDir, effCfg),
    });
    const dshUserThemesDir = join(v5DataDir, 'themes');
    const compiled = compileAdapterPrismCss({
      appId: 'dsh',
      partsMap: dshProfile.partsMap,
      extraCss: dshProfile.extraCss,
      mode: 'full',
      composition: comp,
      codexNativeGeometry: Boolean(effCfg.codexNativeGeometry),
      colorScheme: effCfg.colorScheme,
      rhine: effCfg.rhine,
      artScene: effCfg.artScene,
      userThemesDir: dshUserThemesDir,
      isDark: effCfg.themeMode !== 'light',
    });
    const payload = buildClientSkinPayload(effCfg, null, '', {
      skinEnabled: true,
      composition: comp,
      userThemesDir: dshUserThemesDir,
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

  return {
    ok: true,
    version: VERSION,
    dryRun: false,
    opticalBundleBytes: opticalBuild.bytes,
    studioUiBytes: uiBuild.bytes,
    manifestFiles: deployRes.fileCount,
    agyPluginDir: deployRes.targets[0] || '',
    agyPluginDirs: deployRes.targets,
    targets: deployRes.targets,
    obsidianPrismPreserved: obsidianStatus.active,
    v4BackupPath: migrationInfo.backupPath || join(v4DataDir, 'v4-store.v4.bak.json'),
    v5StoreFile,
    dshDataDir,
    dshPluginsDir,
    dshPlugin: dshResult,
  };
}

const isMain = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isMain) {
  const dryRun = process.argv.includes('--dry-run');
  runLocalDeploy({ dryRun })
    .then((res) => {
      console.log(JSON.stringify(res, null, 2));
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
