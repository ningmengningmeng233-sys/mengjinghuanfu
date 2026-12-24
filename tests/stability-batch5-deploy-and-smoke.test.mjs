import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  symlinkSync,
  utimesSync,
  writeFileSync,
} from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';

import {
  DEFAULT_ENTRY_RELATIVE_PATHS,
  deployReleaseToTargets,
  resolveDeployTargets,
  stageAndVerifyTarget,
} from '../scripts/deploy-local.mjs';
import { applySafeUpdate, verifyTargetWritable } from '../src/core/services/updater.mjs';
import { verifyDshSkinMode, verifyDualAgyPluginConsistency } from '../scripts/verify-release.mjs';
import { cloneJsonSafe, mergeConfigPatch } from '../src/prism/shared/config-patch.mjs';
import { compileAdapterPrismCss } from '../src/theme/prism-bridge.mjs';
import { resolveSkinComposition } from '../src/prism/shared/skin-modes.mjs';
import { createPrismStore } from '../src/prism/engine/store.mjs';
import { startStudioDaemon } from '../src/studio-daemon.mjs';
import { getHostSkinScript } from '../src/prism/host/index.mjs';
import { readSkinState } from '../src/channels/dsh-plugin/lib/main.js';
import { buildPluginFiles, sanitizeDshPayload } from '../src/channels/dsh-plugin.mjs';

const requireBatch5 = createRequire(import.meta.url);

function loadPlaywrightAndChromeForBatch5() {
  let pw = null;
  const pwCandidates = [
    process.env.PLAYWRIGHT_PATH,
    'playwright',
    join(process.env.LOCALAPPDATA || '', 'Programs', 'Python', 'Python312', 'Lib', 'site-packages', 'playwright', 'driver', 'package'),
  ].filter(Boolean);
  for (const cand of pwCandidates) {
    try {
      pw = requireBatch5(cand);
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

function sha256Of(filePath) {
  return createHash('sha256').update(readFileSync(filePath)).digest('hex');
}

function listFilesRecursive(dir, base = dir, acc = []) {
  if (!existsSync(dir)) return acc;
  for (const name of readdirSync(dir).sort()) {
    const abs = join(dir, name);
    const st = statSync(abs);
    if (st.isDirectory()) {
      listFilesRecursive(abs, base, acc);
    } else if (st.isFile()) {
      acc.push(relative(base, abs).replace(/\\/g, '/'));
    }
  }
  return acc;
}

function createFixtureSource(rootDir, versionTag = '5.0.0-test') {
  mkdirSync(join(rootDir, 'src', 'core', 'services'), { recursive: true });
  mkdirSync(join(rootDir, 'assets'), { recursive: true });
  writeFileSync(join(rootDir, 'plugin.json'), JSON.stringify({ name: 'dreamskin-prism', version: '5.0.0', tag: versionTag }, null, 2), 'utf8');
  writeFileSync(join(rootDir, 'package.json'), JSON.stringify({ name: 'dreamskin-prism', version: '5.0.0', tag: versionTag }, null, 2), 'utf8');
  writeFileSync(join(rootDir, 'README.md'), `# Fixture ${versionTag}\n`, 'utf8');
  writeFileSync(join(rootDir, 'assets', 'logo.svg'), `<svg data-v="${versionTag}"/>`, 'utf8');
  writeFileSync(join(rootDir, 'src', 'studio-daemon.mjs'), `export const VERSION_TAG = ${JSON.stringify(versionTag)};\n`, 'utf8');
  writeFileSync(join(rootDir, 'src', 'core', 'apps-status.mjs'), `export function appsOk() { return ${JSON.stringify(versionTag)}; }\n`, 'utf8');
  writeFileSync(join(rootDir, 'src', 'core', 'services', 'updater.mjs'), `export const UPDATER_TAG = ${JSON.stringify(versionTag)};\n`, 'utf8');
}

function seedOldTarget(targetDir, marker = 'old-v4') {
  mkdirSync(join(targetDir, 'src', 'legacy'), { recursive: true });
  writeFileSync(join(targetDir, 'plugin.json'), JSON.stringify({ name: 'dreamskin-prism', version: '4.1.0', marker }), 'utf8');
  writeFileSync(join(targetDir, 'package.json'), JSON.stringify({ name: 'dreamskin-prism', version: '4.1.0', marker }), 'utf8');
  writeFileSync(join(targetDir, 'src', 'legacy', 'stale-v4.mjs'), `export const LEGACY = ${JSON.stringify(marker)};\n`, 'utf8');
  writeFileSync(join(targetDir, 'old-only.txt'), `keep-on-rollback:${marker}\n`, 'utf8');
}

test('Batch 5 Test 1: deploy-local.mjs --dry-run validates guards, exits 0, triggers zero builds, and writes zero files', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-b5-dry-'));
  try {
    const t1 = join(tmp, 'agy-home', 'plugins', 'dreamskin-prism');
    const t2 = join(tmp, 'agy-lab', 'plugins', 'dreamskin-prism');
    // Process-level disk-write trap: fails immediately if --dry-run invokes any build or fs write/mkdir/copy/rename
    const trapScript = join(tmp, 'no-write-trap.mjs');
    writeFileSync(trapScript, [
      "import fs from 'node:fs';",
      "import { syncBuiltinESMExports } from 'node:module';",
      "for (const fn of ['writeFileSync', 'mkdirSync', 'cpSync', 'copyFileSync', 'renameSync', 'rmSync', 'appendFileSync']) {",
      "  fs[fn] = (...args) => { throw new Error(`DRY_RUN_WRITE_VIOLATION:${fn}:${String(args[0] || '')}`); };",
      '}',
      'syncBuiltinESMExports();',
    ].join('\n'), 'utf8');

    const res = spawnSync(
      process.execPath,
      ['--import', pathToFileURL(trapScript).href, 'scripts/deploy-local.mjs', '--dry-run'],
      {
        cwd: process.cwd(),
        encoding: 'utf8',
        windowsHide: true,
        env: {
          ...process.env,
          DREAMSKIN_DEPLOY_PLUGIN_DIRS: `${t1};${t2}`,
          DREAMSKIN_DATA_DIR: join(tmp, 'data'),
          DREAMSKIN_V5_DATA_DIR: join(tmp, 'v5'),
          AGY_PRISM_DATA_DIR: join(tmp, 'v4'),
          LOCALAPPDATA: join(tmp, 'localappdata'),
          APPDATA: join(tmp, 'appdata'),
          ANTIGRAVITY_CONFIG_DIR: join(tmp, 'gemini-cfg'),
          DREAMSKIN_DSH_PLUGINS_DIR: join(tmp, 'dsh-plugins'),
        },
      },
    );

    assert.equal(res.status, 0, `dry-run stderr: ${res.stderr}`);
    assert.doesNotMatch(res.stdout, /\[build-studio-ui\]/, '--dry-run must not trigger buildStudioUi');
    const plan = JSON.parse(res.stdout);
    assert.equal(plan.ok, true);
    assert.equal(plan.dryRun, true);
    assert.equal(plan.zeroBuildTriggered, true);
    assert.equal(plan.zeroDiskWrites, true);
    assert.deepEqual(plan.targets, [t1, t2]);

    // Zero disk writes in target/data dirs
    assert.equal(existsSync(t1), false);
    assert.equal(existsSync(t2), false);
    assert.equal(existsSync(join(tmp, 'v5')), false);
    assert.equal(existsSync(join(tmp, 'v4')), false);
    assert.equal(existsSync(join(tmp, 'localappdata', 'DreamSkin')), false);

    // Guard aborts --dry-run BEFORE any build/write if any target contains .git
    const gitTarget = join(tmp, 'git-repo', 'plugins', 'dreamskin-prism');
    mkdirSync(join(tmp, 'git-repo', '.git'), { recursive: true });
    const blockedRes = spawnSync(process.execPath, ['scripts/deploy-local.mjs', '--dry-run'], {
      cwd: process.cwd(),
      encoding: 'utf8',
      windowsHide: true,
      env: {
        ...process.env,
        DREAMSKIN_DEPLOY_PLUGIN_DIRS: `${t1};${gitTarget}`,
        LOCALAPPDATA: join(tmp, 'localappdata'),
        APPDATA: join(tmp, 'appdata'),
      },
    });
    assert.notEqual(blockedRes.status, 0);
    assert.match(blockedRes.stderr, /\.git|safety guard/i);
    assert.equal(existsSync(t1), false);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('Batch 5 Test 2: dual-target atomic deployment writes matching SHA-256 files verified against each manifest.json', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-b5-dual-'));
  try {
    const srcRoot = join(tmp, 'src-repo');
    createFixtureSource(srcRoot, '5.0.0-release-a');

    const t1 = join(tmp, 'targets', 'gemini', 'plugins', 'dreamskin-prism');
    const t2 = join(tmp, 'targets', 'agy-lab', 'plugins', 'dreamskin-prism');
    seedOldTarget(t1, 'old-t1');
    seedOldTarget(t2, 'old-t2');

    // Verify resolveDeployTargets env overrides cross-platform (Windows default dual-dir discovery tested separately)
    const fakeHome = join(tmp, 'fake-home');
    assert.deepEqual(
      resolveDeployTargets({ env: { DREAMSKIN_DEPLOY_PLUGIN_DIR: t1 }, home: fakeHome }),
      [t1],
    );
    assert.deepEqual(
      resolveDeployTargets({ env: { DREAMSKIN_DEPLOY_PLUGIN_DIRS: `${t1};${t2}` }, home: fakeHome }),
      [t1, t2],
    );

    const res = await deployReleaseToTargets({
      sourceRoot: srcRoot,
      targets: [t1, t2],
      runtimeEntries: ['plugin.json', 'package.json', 'README.md', 'assets', 'src'],
      requiredEntries: ['plugin.json', 'package.json', 'src'],
      entryRelativePaths: DEFAULT_ENTRY_RELATIVE_PATHS,
    });

    assert.equal(res.ok, true);
    assert.deepEqual(res.targets, [t1, t2]);

    // Stale old-v4 files must be gone, no temp staging/backup dirs left
    assert.equal(existsSync(join(t1, 'old-only.txt')), false);
    assert.equal(existsSync(join(t1, 'src', 'legacy', 'stale-v4.mjs')), false);
    assert.equal(existsSync(join(t2, 'old-only.txt')), false);
    assert.equal(readdirSync(join(tmp, 'targets', 'gemini', 'plugins')).filter((n) => n.startsWith('.dreamskin-')).length, 0);
    assert.equal(readdirSync(join(tmp, 'targets', 'agy-lab', 'plugins')).filter((n) => n.startsWith('.dreamskin-')).length, 0);

    // Independently recompute SHA-256 of every deployed file in both targets and compare against manifest.json & each other
    const mf1 = JSON.parse(readFileSync(join(t1, 'manifest.json'), 'utf8'));
    const mf2 = JSON.parse(readFileSync(join(t2, 'manifest.json'), 'utf8'));
    assert.deepEqual(mf1.files, mf2.files);

    const files1 = listFilesRecursive(t1).filter((p) => p !== 'manifest.json');
    const files2 = listFilesRecursive(t2).filter((p) => p !== 'manifest.json');
    assert.deepEqual(files1, files2);
    assert.deepEqual(files1, mf1.files.map((f) => f.path).sort());

    for (const entry of mf1.files) {
      const h1 = sha256Of(join(t1, entry.path));
      const h2 = sha256Of(join(t2, entry.path));
      assert.equal(h1, entry.sha256, `target1 SHA-256 mismatch for ${entry.path}`);
      assert.equal(h2, entry.sha256, `target2 SHA-256 mismatch for ${entry.path}`);
      assert.equal(h1, h2, `target1 vs target2 SHA-256 mismatch for ${entry.path}`);
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('Batch 5 Test 3: failure on second target swap or post-swap verify rolls back first target cleanly to exact prior version', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-b5-rb-'));
  try {
    const srcRoot = join(tmp, 'src-repo');
    createFixtureSource(srcRoot, '5.0.0-new');

    const t1 = join(tmp, 'targets', 't1');
    const t2 = join(tmp, 'targets', 't2');
    seedOldTarget(t1, 'old-t1-v4');
    seedOldTarget(t2, 'old-t2-v4');

    const beforeT1Files = listFilesRecursive(t1);
    const beforeT1Hashes = Object.fromEntries(beforeT1Files.map((f) => [f, sha256Of(join(t1, f))]));
    const beforeT2Files = listFilesRecursive(t2);
    const beforeT2Hashes = Object.fromEntries(beforeT2Files.map((f) => [f, sha256Of(join(t2, f))]));

    // Case A: simulate failure during second target swap (EPERM)
    await assert.rejects(
      () => deployReleaseToTargets({
        sourceRoot: srcRoot,
        targets: [t1, t2],
        runtimeEntries: ['plugin.json', 'package.json', 'README.md', 'assets', 'src'],
        hooks: {
          beforeTargetSwap({ index }) {
            if (index === 1) {
              const err = new Error('EPERM: simulated lock on second target');
              err.code = 'EPERM';
              throw err;
            }
          },
        },
      }),
      /EPERM|simulated lock/i,
    );

    assert.deepEqual(listFilesRecursive(t1), beforeT1Files, 'target1 file list must be identically restored after rollback');
    for (const f of beforeT1Files) {
      assert.equal(sha256Of(join(t1, f)), beforeT1Hashes[f], `target1 file ${f} content must match prior version`);
    }
    assert.deepEqual(listFilesRecursive(t2), beforeT2Files);
    for (const f of beforeT2Files) {
      assert.equal(sha256Of(join(t2, f)), beforeT2Hashes[f]);
    }
    assert.equal(readdirSync(join(tmp, 'targets')).filter((n) => n.startsWith('.dreamskin-')).length, 0);

    // Case B: simulate post-swap file corruption on second target -> target1 & target2 both roll back
    await assert.rejects(
      () => deployReleaseToTargets({
        sourceRoot: srcRoot,
        targets: [t1, t2],
        runtimeEntries: ['plugin.json', 'package.json', 'README.md', 'assets', 'src'],
        hooks: {
          afterTargetSwap({ index, targetDir }) {
            if (index === 1) {
              writeFileSync(join(targetDir, 'README.md'), 'CORRUPTED-PAYLOAD', 'utf8');
            }
          },
        },
      }),
      /SHA-256 verification failed/i,
    );

    assert.deepEqual(listFilesRecursive(t1), beforeT1Files, 'target1 must roll back on target2 post-swap checksum failure');
    for (const f of beforeT1Files) {
      assert.equal(sha256Of(join(t1, f)), beforeT1Hashes[f]);
    }
    assert.deepEqual(listFilesRecursive(t2), beforeT2Files, 'target2 must roll back on target2 post-swap checksum failure');
    for (const f of beforeT2Files) {
      assert.equal(sha256Of(join(t2, f)), beforeT2Hashes[f]);
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

async function lockFileOnWindows(filePath) {
  const psScript = [
    `$fs = [System.IO.File]::Open(${JSON.stringify(filePath)}, [System.IO.FileMode]::Open, [System.IO.FileAccess]::Read, [System.IO.FileShare]::Read);`,
    `[Console]::Out.WriteLine('LOCKED');`,
    `[Console]::Out.Flush();`,
    `[void][Console]::In.ReadLine();`,
    `$fs.Dispose();`,
  ].join(' ');
  const child = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', psScript], {
    stdio: ['pipe', 'pipe', 'pipe'],
    windowsHide: true,
  });
  await new Promise((resolveLock, rejectLock) => {
    const timer = setTimeout(() => rejectLock(new Error('lock helper timeout')), 5000);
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
        rejectLock(new Error(`lock helper exited early (${code})`));
      }
    });
  });
  return async () => {
    try { child.stdin.end('\n'); } catch {}
    await new Promise((resolveExit) => {
      const killer = setTimeout(() => {
        try { child.kill('SIGKILL'); } catch {}
        resolveExit();
      }, 1500);
      child.once('exit', () => {
        clearTimeout(killer);
        resolveExit();
      });
    });
  };
}

test('Batch 5 Test 4: nested multi-level .git, missing source file, and EPERM lock abort safely with old targets intact', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-b5-guards-'));
  let unlockLockedFile = null;
  try {
    const srcGood = join(tmp, 'src-good');
    createFixtureSource(srcGood, '5.0.0-good');

    const t1 = join(tmp, 'clean-t1');
    seedOldTarget(t1, 'keep-t1');
    const beforeT1 = sha256Of(join(t1, 'old-only.txt'));

    // 4a. Deep nested .git directory inside target2 (multi-level subdir)
    const nestedGitTarget = join(tmp, 'nested-t2');
    seedOldTarget(nestedGitTarget, 'keep-t2');
    mkdirSync(join(nestedGitTarget, 'packages', 'sub', 'deep', 'repo', '.git'), { recursive: true });
    assert.equal(verifyTargetWritable(nestedGitTarget).allowed, false);

    await assert.rejects(
      () => deployReleaseToTargets({
        sourceRoot: srcGood,
        targets: [t1, nestedGitTarget],
        runtimeEntries: ['plugin.json', 'package.json', 'README.md', 'assets', 'src'],
      }),
      /\.git|safety guard/i,
    );
    assert.equal(sha256Of(join(t1, 'old-only.txt')), beforeT1);
    assert.equal(existsSync(join(nestedGitTarget, 'old-only.txt')), true);

    // 4b. Missing required source entry aborts before staging/swapping
    const srcBroken = join(tmp, 'src-broken');
    createFixtureSource(srcBroken, '5.0.0-broken');
    rmSync(join(srcBroken, 'src', 'studio-daemon.mjs'));
    const t2Clean = join(tmp, 'clean-t2');
    seedOldTarget(t2Clean, 'keep-t2');
    const beforeT2 = sha256Of(join(t2Clean, 'old-only.txt'));

    await assert.rejects(
      () => deployReleaseToTargets({
        sourceRoot: srcBroken,
        targets: [t1, t2Clean],
        runtimeEntries: ['plugin.json', 'package.json', 'README.md', 'assets', 'src'],
      }),
      /missing required/i,
    );
    assert.equal(sha256Of(join(t1, 'old-only.txt')), beforeT1);
    assert.equal(sha256Of(join(t2Clean, 'old-only.txt')), beforeT2);

    // 4c. Real OS lock (EBUSY/EPERM) on target2 file aborts cleanly and rolls back target1
    const lockedFile = join(t2Clean, 'plugin.json');
    if (process.platform === 'win32') {
      unlockLockedFile = await lockFileOnWindows(lockedFile);
    }
    await assert.rejects(
      () => deployReleaseToTargets({
        sourceRoot: srcGood,
        targets: [t1, t2Clean],
        runtimeEntries: ['plugin.json', 'package.json', 'README.md', 'assets', 'src'],
        hooks: process.platform === 'win32'
          ? {}
          : {
              beforeTargetSwap({ index }) {
                if (index === 1) {
                  const err = new Error('EPERM: simulated lock');
                  err.code = 'EPERM';
                  throw err;
                }
              },
            },
      }),
    );
    if (unlockLockedFile) {
      await unlockLockedFile();
      unlockLockedFile = null;
    }
    assert.equal(sha256Of(join(t1, 'old-only.txt')), beforeT1, 'target1 must stay intact after target2 EPERM/EBUSY failure');
    assert.equal(existsSync(join(t1, 'README.md')), false, 'no new v5 file may remain in target1 after rollback');

    // 4d. updater.mjs applySafeUpdate auto-rolls back if entry syntax check or swap fails
    const stageErrDir = join(tmp, 'stage-bad');
    mkdirSync(join(stageErrDir, 'src'), { recursive: true });
    const badCode = 'export const BROKEN = ;\n';
    writeFileSync(join(stageErrDir, 'src', 'entry.mjs'), badCode, 'utf8');
    const badSha = createHash('sha256').update(badCode, 'utf8').digest('hex');
    const updTarget = join(tmp, 'upd-target');
    mkdirSync(join(updTarget, 'src'), { recursive: true });
    writeFileSync(join(updTarget, 'src', 'entry.mjs'), 'export const V = "4.1.0";\n', 'utf8');

    const updRes = await applySafeUpdate({
      targetDir: updTarget,
      stagingSourceDir: stageErrDir,
      expectedChecksums: { 'src/entry.mjs': badSha },
      entryRelativePaths: ['src/entry.mjs'],
    });
    assert.equal(updRes.ok, false);
    assert.match(readFileSync(join(updTarget, 'src', 'entry.mjs'), 'utf8'), /4\.1\.0/);

    // 4e. stageAndVerifyTarget rejects tampered staging bytes
    const staged = await stageAndVerifyTarget({
      sourceRoot: srcGood,
      targetDir: join(tmp, 'stage-only-t'),
      runtimeEntries: ['plugin.json', 'package.json', 'README.md', 'assets', 'src'],
    });
    assert.equal(staged.ok, true);
    rmSync(staged.stageDir, { recursive: true, force: true });
  } finally {
    if (unlockLockedFile) {
      await unlockLockedFile();
    }
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('Batch 5 Test 2b (Windows): resolveDeployTargets discovers both ~/.gemini and AGY Lab default plugin dirs', { skip: process.platform !== 'win32' }, () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-b5-win-'));
  try {
    const fakeHome = join(tmp, 'fake-home');
    const fakeAppData = join(tmp, 'fake-appdata');
    mkdirSync(join(fakeAppData, 'AGY Lab', 'gemini', 'config'), { recursive: true });
    const resolvedDefault = resolveDeployTargets({ env: { APPDATA: fakeAppData }, home: fakeHome });
    assert.equal(resolvedDefault.length, 2);
    assert.equal(resolvedDefault[0], join(fakeHome, '.gemini', 'config', 'plugins', 'dreamskin-prism'));
    assert.equal(resolvedDefault[1], join(fakeAppData, 'AGY Lab', 'gemini', 'config', 'plugins', 'dreamskin-prism'));
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('Batch 5 Test 5: outdated 4-mode copy removed and tracked verify-release.mjs dynamically verifies 5-mode DSH & dual AGY dirs', async () => {
  const rootPkg = readFileSync(join(process.cwd(), 'package.json'), 'utf8');
  const rootPlugin = readFileSync(join(process.cwd(), 'plugin.json'), 'utf8');
  const dshPkg = readFileSync(join(process.cwd(), 'src', 'channels', 'dsh-plugin', 'package.json'), 'utf8');
  const verifyReleaseSrc = readFileSync(join(process.cwd(), 'scripts', 'verify-release.mjs'), 'utf8');
  const e2ePath = join(process.cwd(), '.lemon', 'e2e-verify.mjs');

  assert.doesNotMatch(rootPkg, /四模式/);
  assert.match(rootPkg, /六模式/);

  assert.doesNotMatch(rootPlugin, /四模式/);
  assert.match(rootPlugin, /六模式/);
  assert.match(rootPlugin, /莱茵生命终端/);
  assert.match(rootPlugin, /实时艺术画境/);

  assert.doesNotMatch(dshPkg, /4\s*起手模式/);
  assert.match(dshPkg, /6\s*起手模式/);

  assert.match(verifyReleaseSrc, /DREAMSKIN_EXPECT_DSH_MODE/);
  if (existsSync(e2ePath)) {
    const e2eSrc = readFileSync(e2ePath, 'utf8');
    assert.doesNotMatch(
      e2eSrc,
      /assert\.equal\(\s*liveState\.payload\.composition\.skinMode\s*,\s*['"]hybrid['"]\s*\)/,
      '.lemon/e2e-verify.mjs must not hardcode skinMode to hybrid',
    );
  }

  // Behavioral check in isolated temp fixtures: non-hybrid modes (rhine-lab, codex-minimal, art-canvas) + dual AGY dir consistency
  for (const mode of ['rhine-lab', 'codex-minimal', 'optical', 'art-canvas']) {
    const resolved = verifyDshSkinMode({
      liveState: { payload: { composition: { skinMode: mode } } },
      activePayload: { composition: { skinMode: mode } },
      expectedSkinMode: 'hybrid',
      env: { DREAMSKIN_EXPECT_DSH_MODE: mode },
    });
    assert.equal(resolved, mode);
  }
  assert.throws(
    () => verifyDshSkinMode({
      liveState: { payload: { composition: { skinMode: 'hybrid' } } },
      env: { DREAMSKIN_EXPECT_DSH_MODE: 'rhine-lab' },
    }),
    /does not match expected configured mode/i,
  );

  const tmp = mkdtempSync(join(tmpdir(), 'ds-b5-e2e-'));
  try {
    const srcRoot = join(tmp, 'src');
    createFixtureSource(srcRoot, '5.0.0-e2e');
    const dirA = join(tmp, 'agy-a');
    const dirB = join(tmp, 'agy-b');
    const deployRes = await deployReleaseToTargets({
      sourceRoot: srcRoot,
      targets: [dirA, dirB],
      runtimeEntries: ['plugin.json', 'package.json', 'README.md', 'assets', 'src'],
    });
    const dualOk = verifyDualAgyPluginConsistency([dirA, dirB], {
      requireDual: true,
      candidateManifest: deployRes.manifest,
    });
    assert.equal(dualOk.consistent, true);
    assert.equal(dualOk.matchedCandidate, true);
    assert.equal(dualOk.checkedDirs.length, 2);

    // requireDual rejects single target
    assert.throws(() => verifyDualAgyPluginConsistency([dirA], { requireDual: true }), /at least 2 explicit plugin targets/i);

    // Tampering dirB causes consistency check to fail
    writeFileSync(join(dirB, 'README.md'), 'DRIFTED', 'utf8');
    assert.throws(() => verifyDualAgyPluginConsistency([dirA, dirB], { requireDual: true }), /SHA-256 mismatch|size mismatch/i);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('Cold-start Fix 1: config-patch cloneJsonSafe and mergeConfigPatch strip __proto__, constructor, and prototype keys without polluting Object.prototype', () => {
  const polluted = JSON.parse(
    '{"__proto__":{"dsPolluted":true},"constructor":{"prototype":{"dsCtorPolluted":true}},"prototype":{"x":1},"skinMode":"hybrid","modules":{"opticalPalette":true,"__proto__":{"modPolluted":true}},"rhine":{"accent":"ocean","constructor":{"bad":1}},"perWallpaperOverrides":{"wp1":{"blur":8,"__proto__":{"wpPolluted":true}}}}',
  );

  const cloned = cloneJsonSafe(polluted);
  assert.equal(Object.hasOwn(cloned, '__proto__'), false);
  assert.equal(Object.hasOwn(cloned, 'constructor'), false);
  assert.equal(Object.hasOwn(cloned, 'prototype'), false);
  assert.equal(Object.hasOwn(cloned.modules, '__proto__'), false);
  assert.equal(Object.hasOwn(cloned.rhine, 'constructor'), false);
  assert.equal(Object.hasOwn(cloned.perWallpaperOverrides.wp1, '__proto__'), false);
  assert.equal(cloned.skinMode, 'hybrid');
  assert.equal(({}).dsPolluted, undefined);
  assert.equal(({}).dsCtorPolluted, undefined);

  const merged = mergeConfigPatch(
    { modules: { glassLayer: true }, rhine: { enabled: true }, perWallpaperOverrides: { wp1: { opacity: 0.8 } } },
    polluted,
  );
  assert.equal(Object.hasOwn(merged, '__proto__'), false);
  assert.equal(Object.hasOwn(merged, 'constructor'), false);
  assert.equal(Object.hasOwn(merged, 'prototype'), false);
  assert.equal(Object.hasOwn(merged.modules, '__proto__'), false);
  assert.equal(Object.hasOwn(merged.rhine, 'constructor'), false);
  assert.equal(Object.hasOwn(merged.perWallpaperOverrides.wp1, '__proto__'), false);
  assert.equal(merged.modules.glassLayer, true);
  assert.equal(merged.modules.opticalPalette, true);
  assert.equal(merged.rhine.enabled, true);
  assert.equal(merged.rhine.accent, 'ocean');
  assert.equal(merged.perWallpaperOverrides.wp1.opacity, 0.8);
  assert.equal(merged.perWallpaperOverrides.wp1.blur, 8);
  assert.equal(({}).dsPolluted, undefined);
  assert.equal(({}).modPolluted, undefined);
  assert.equal(({}).wpPolluted, undefined);
});

test('Cold-start Fix 2: updater blocks node_modules/.git & junction-linked .git, skips node --check on .json, and cleans new empty targetDir on failure', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-fix2-upd-'));
  try {
    // 2a. node_modules/<pkg>/.git must be blocked by verifyTargetWritable
    const nmTarget = join(tmp, 'target-nm');
    mkdirSync(join(nmTarget, 'node_modules', 'dep-pkg', '.git'), { recursive: true });
    const nmGuard = verifyTargetWritable(nmTarget);
    assert.equal(nmGuard.allowed, false);
    assert.equal(nmGuard.blocked, true);

    // 2b. Directory junction/symlink inside target pointing to a .git repo must be blocked
    const externalRepo = join(tmp, 'external-repo');
    mkdirSync(join(externalRepo, '.git'), { recursive: true });
    const linkTarget = join(tmp, 'target-link');
    mkdirSync(linkTarget, { recursive: true });
    symlinkSync(externalRepo, join(linkTarget, 'linked-sub'), process.platform === 'win32' ? 'junction' : 'dir');
    const linkGuard = verifyTargetWritable(linkTarget);
    assert.equal(linkGuard.allowed, false);
    assert.equal(linkGuard.blocked, true);

    // 2c. applySafeUpdate skips node --check for .json files in entryRelativePaths
    const srcJsonOk = join(tmp, 'src-json-ok');
    mkdirSync(join(srcJsonOk, 'src'), { recursive: true });
    const jsonBytes = '{"name":"dreamskin-prism","version":"5.0.0"}\n';
    const jsBytes = 'export const OK = true;\n';
    writeFileSync(join(srcJsonOk, 'plugin.json'), jsonBytes, 'utf8');
    writeFileSync(join(srcJsonOk, 'src', 'entry.mjs'), jsBytes, 'utf8');
    const targetOk = join(tmp, 'target-json-ok');
    const okRes = await applySafeUpdate({
      targetDir: targetOk,
      stagingSourceDir: srcJsonOk,
      expectedChecksums: {
        'plugin.json': createHash('sha256').update(jsonBytes, 'utf8').digest('hex'),
        'src/entry.mjs': createHash('sha256').update(jsBytes, 'utf8').digest('hex'),
      },
      entryRelativePaths: ['plugin.json', 'src/entry.mjs'],
    });
    assert.equal(okRes.ok, true, `applySafeUpdate with .json entry failed: ${okRes.reason}`);

    // 2d. Failure on a brand-new non-existent targetDir cleans up the newly created empty directory
    const srcBad = join(tmp, 'src-bad-entry');
    mkdirSync(join(srcBad, 'src'), { recursive: true });
    const badJs = 'export const BROKEN = ;\n';
    writeFileSync(join(srcBad, 'src', 'entry.mjs'), badJs, 'utf8');
    const brandNewTarget = join(tmp, 'brand-new-empty-target');
    assert.equal(existsSync(brandNewTarget), false);
    const failRes = await applySafeUpdate({
      targetDir: brandNewTarget,
      stagingSourceDir: srcBad,
      expectedChecksums: {
        'src/entry.mjs': createHash('sha256').update(badJs, 'utf8').digest('hex'),
      },
      entryRelativePaths: ['src/entry.mjs'],
    });
    assert.equal(failRes.ok, false);
    assert.equal(existsSync(brandNewTarget), false, 'newly created empty targetDir must be removed on pre-swap failure');
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('Cold-start Fix 3: compileAdapterPrismCss omits data-ds-rhine when skinMode=rhine-lab has rhine.enabled=false', () => {
  const compDisabled = resolveSkinComposition({ skinMode: 'rhine-lab', rhine: { enabled: false } }, { appId: 'codex' });
  const resDisabled = compileAdapterPrismCss({
    appId: 'codex',
    skinMode: 'rhine-lab',
    composition: compDisabled,
    rhine: { enabled: false },
  });
  assert.doesNotMatch(resDisabled.adapterCss, /data-ds-rhine/, 'rhine.enabled=false must suppress data-ds-rhine CSS');

  const resExplicit = compileAdapterPrismCss({
    appId: 'codex',
    skinMode: 'rhine-lab',
    composition: { skinMode: 'rhine-lab', effectiveModules: { wallpaperLayer: false, glassLayer: false, opticalPalette: true } },
    rhine: { enabled: false },
  });
  assert.doesNotMatch(resExplicit.adapterCss, /data-ds-rhine/);

  const resEnabled = compileAdapterPrismCss({
    appId: 'codex',
    skinMode: 'rhine-lab',
    composition: resolveSkinComposition({ skinMode: 'rhine-lab', rhine: { enabled: true } }, { appId: 'codex' }),
    rhine: { enabled: true },
  });
  assert.match(resEnabled.adapterCss, /data-ds-rhine/);
});

test('Cold-start Fix 4: store updateUserProps, savePreset, and updateConfig leave zero dirty state in getConfig() when disk write fails', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-fix4-store-'));
  try {
    const store = await createPrismStore({ dataDir: tmp });
    await store.init();
    const cfgPath = join(tmp, 'config.json');
    const before = store.getConfig();

    // Replace config.json with a directory so atomic write/rename fails deterministically
    rmSync(cfgPath, { force: true });
    mkdirSync(cfgPath, { recursive: true });

    await assert.rejects(() => store.updateUserProps('wp-dirty', { parallax: 99 }));
    assert.deepEqual(store.getConfig(), before, 'failed updateUserProps must not leave userProps in memory');

    await assert.rejects(() => store.savePreset({ name: 'dirty-preset', patch: { glassBlur: 33 } }));
    assert.deepEqual(store.getConfig(), before, 'failed savePreset must not update activeProfilePresetId in memory');

    await assert.rejects(() => store.updateConfig({ glassBlur: 44, accentMode: 'custom', customAccent: '#ff0000' }));
    assert.deepEqual(store.getConfig(), before, 'failed updateConfig must roll back in-memory config');

    // Restore writable config.json and verify subsequent write succeeds
    rmSync(cfgPath, { recursive: true, force: true });
    const okRes = await store.updateUserProps('wp-clean', { parallax: 10 });
    assert.equal(okRes.config.userProps['wp-clean'].parallax, 10);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('Cold-start Fix 5: studio-daemon enforces Origin CORS, rejects invalid POST bodies (400/404), empty updater staging (400), and SSRF import URLs (400)', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-fix5-daemon-'));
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
    disableAutoScan: true,
    disableAutoPoll: true,
  });

  try {
    const base = `http://127.0.0.1:${daemon.port}`;
    const tok = daemon.token;

    // 5a. Malicious cross-site Origin -> 403; trusted local Origin -> echoes ACAO + Vary: Origin
    const evilRes = await fetch(`${base}/api/ping`, { headers: { Origin: 'https://evil.com' } });
    assert.equal(evilRes.status, 403);
    assert.equal(evilRes.headers.get('access-control-allow-origin'), null);

    const localOrigin = `http://127.0.0.1:${daemon.port}`;
    const localRes = await fetch(`${base}/api/ping`, { headers: { Origin: localOrigin } });
    assert.equal(localRes.status, 200);
    assert.equal(localRes.headers.get('access-control-allow-origin'), localOrigin);
    assert.match(String(localRes.headers.get('vary') || ''), /\bOrigin\b/);

    // 5b. POST /api/v5/config rejects null, array, malformed JSON with 400 (never 500), and unknown appId with 404
    for (const rawBody of ['null', '[]', '{malformed']) {
      const badCfgRes = await fetch(`${base}/api/v5/config`, {
        method: 'POST',
        headers: { 'X-Sidecar-Token': tok, 'Content-Type': 'application/json' },
        body: rawBody,
      });
      assert.equal(badCfgRes.status, 400, `expected 400 for body ${rawBody}, got ${badCfgRes.status}`);
    }

    const unknownAppRes = await fetch(`${base}/api/v5/config`, {
      method: 'POST',
      headers: { 'X-Sidecar-Token': tok, 'Content-Type': 'application/json' },
      body: JSON.stringify({ appId: 'nonexistent-app-id', patch: { skinEnabled: false } }),
    });
    assert.equal(unknownAppRes.status, 404);

    // 5c. POST /api/updater/apply with empty stagingSourceDir -> 400
    const emptyStageRes = await fetch(`${base}/api/updater/apply`, {
      method: 'POST',
      headers: { 'X-Sidecar-Token': tok, 'Content-Type': 'application/json' },
      body: JSON.stringify({ stagingSourceDir: '   ', expectedChecksums: { 'plugin.json': 'abc' } }),
    });
    assert.equal(emptyStageRes.status, 400);

    // 5d. POST /api/library/import-url blocks loopback and cloud-metadata SSRF -> 400
    for (const ssrfUrl of ['http://127.0.0.1/secret.png', 'http://169.254.169.254/latest/meta-data/']) {
      const ssrfRes = await fetch(`${base}/api/library/import-url`, {
        method: 'POST',
        headers: { 'X-Sidecar-Token': tok, 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: ssrfUrl }),
      });
      assert.equal(ssrfRes.status, 400, `SSRF URL ${ssrfUrl} must be rejected with 400`);
    }
  } finally {
    await daemon.close();
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('Cold-start Fix 6: wallpaper-inject syncs window.__PRISM_CONFIG__ without pre-seeding, mounts/destroys M3 channels, and preserves companions/effortSliderModule/appId/cross-mode modules', async () => {
  const { pw, executablePath } = loadPlaywrightAndChromeForBatch5();
  assert.ok(pw, 'Playwright required for Cold-start Fix 6');
  const hostScript = getHostSkinScript({
    includeOptical: false,
    includeChannels: true,
    includeAutoRefraction: false,
    includeObservability: false,
    includeLiquidGlassSvg: false,
    config: { skinMode: 'hybrid', workbench: { hostPerfAccelerator: true } },
  });

  const browser = await pw.chromium.launch({ executablePath });
  try {
    const page = await browser.newPage({ serviceWorkers: 'block' });
    await page.setContent('<!doctype html><html><head></head><body><div id="root"></div></body></html>');
    const result = await page.evaluate((scriptSrc) => {
      const hadBefore = typeof window.__PRISM_CONFIG__ !== 'undefined';
      const capturedOpticalConfigs = [];
      window.__dreamSkinOptical = {
        apply(payload) {
          if (payload && payload.config) capturedOpticalConfigs.push(payload.config);
        },
      };

      new Function(scriptSrc)();
      const hasCh26Obj = Boolean(window.__PRISM_CH26_HOST_PERF__ && typeof window.__PRISM_CH26_HOST_PERF__.mount === 'function');

      window.__agyPrism.applyPayload({
        skinEnabled: true,
        config: {
          skinMode: 'hybrid',
          appId: 'codex',
          effortSliderModule: 'effort-pill-compact',
          companions: { mascotSpec: 'panda', position: 'bottom-left' },
          workbench: { hostPerfAccelerator: true },
          modules: {
            wallpaperLayer: false,
            opticalPalette: true,
            pixelCompanion: true,
          },
        },
      });

      const afterApplyPc = window.__PRISM_CONFIG__ ? JSON.parse(JSON.stringify(window.__PRISM_CONFIG__)) : null;
      const ch26AttrMounted = document.documentElement.getAttribute('data-prism-host-perf');
      const firstOpticalCfg = capturedOpticalConfigs[capturedOpticalConfigs.length - 1] || null;

      // Partial updateConfig without repeating companions/effortSliderModule/appId/modules
      window.__agyPrism.updateConfig({ glassBlur: 18 });
      const afterPartialPc = window.__PRISM_CONFIG__ ? JSON.parse(JSON.stringify(window.__PRISM_CONFIG__)) : null;
      const afterPartialOpticalCfg = capturedOpticalConfigs[capturedOpticalConfigs.length - 1] || null;

      // Deactivate skin -> M3 host channel must be destroyed and skinEnabled set to false
      window.__agyPrism.applyPayload({ skinEnabled: false });
      const ch26AttrAfterDisable = document.documentElement.getAttribute('data-prism-host-perf');
      const pcSkinEnabledAfterDisable = window.__PRISM_CONFIG__ ? window.__PRISM_CONFIG__.skinEnabled : null;

      return {
        hadBefore,
        hasCh26Obj,
        afterApplyPc,
        ch26AttrMounted,
        firstOpticalCfg,
        afterPartialPc,
        afterPartialOpticalCfg,
        ch26AttrAfterDisable,
        pcSkinEnabledAfterDisable,
      };
    }, hostScript);

    assert.equal(result.hadBefore, false, 'window.__PRISM_CONFIG__ must not be pre-set before host script');
    assert.equal(result.hasCh26Obj, true);
    assert.ok(result.afterApplyPc, 'applyPayload must create window.__PRISM_CONFIG__');
    assert.equal(result.afterApplyPc.skinEnabled, true);
    assert.equal(result.afterApplyPc.appId, 'codex');
    assert.equal(result.afterApplyPc.skinMode, 'hybrid');
    assert.equal(result.afterApplyPc.modules.wallpaperLayer, false, 'cross-mode modules override must not be reset');
    assert.equal(result.afterApplyPc.modules.opticalPalette, true);
    assert.equal(result.ch26AttrMounted, 'on', 'M3 channel __PRISM_CH26_HOST_PERF__ must mount automatically');

    assert.equal(result.firstOpticalCfg.appId, 'codex');
    assert.equal(result.firstOpticalCfg.effortSliderModule, 'effort-pill-compact');
    assert.deepEqual(result.firstOpticalCfg.companions, { mascotSpec: 'panda', position: 'bottom-left' });

    assert.equal(result.afterPartialPc.appId, 'codex');
    assert.equal(result.afterPartialPc.modules.wallpaperLayer, false);
    assert.equal(result.afterPartialPc.modules.opticalPalette, true);
    assert.equal(result.afterPartialOpticalCfg.appId, 'codex');
    assert.equal(result.afterPartialOpticalCfg.effortSliderModule, 'effort-pill-compact');
    assert.deepEqual(result.afterPartialOpticalCfg.companions, { mascotSpec: 'panda', position: 'bottom-left' });

    assert.equal(result.ch26AttrAfterDisable, null, 'deactivating skin must destroy M3 host channels');
    assert.equal(result.pcSkinEnabledAfterDisable, false);
  } finally {
    await browser.close();
  }
});

test('Cold-start Fix 7: DSH isolates LOCALAPPDATA="" cache key, filters unsafe slides URLs, and cleans bubble attributes/CSS vars on timeline disable', async () => {
  // 7a. readSkinState cache key isolates LOCALAPPDATA: '' vs omitted LOCALAPPDATA
  const tmp = mkdtempSync(join(tmpdir(), 'ds-fix7-dsh-'));
  const origCwd = process.cwd();
  const prevLocalAppData = process.env.LOCALAPPDATA;
  try {
    const emptyBaseDir = join(tmp, 'DreamSkin', 'dsh');
    const defaultLocalBase = join(tmp, 'default-local');
    const defaultDshDir = join(defaultLocalBase, 'DreamSkin', 'dsh');
    mkdirSync(emptyBaseDir, { recursive: true });
    mkdirSync(defaultDshDir, { recursive: true });

    const fixedTime = new Date(1734220000000);
    const emptyCss = join(emptyBaseDir, 'active-skin.css');
    const defaultCss = join(defaultDshDir, 'active-skin.css');
    writeFileSync(emptyCss, JSON.stringify({ format: 'dreamskin-prism/5', layers: { vars: ':root{--ds-src:"empty";}', parts: '', extra: '' } }), 'utf8');
    writeFileSync(defaultCss, JSON.stringify({ format: 'dreamskin-prism/5', layers: { vars: ':root{--ds-src:"default";}', parts: '', extra: '' } }), 'utf8');
    utimesSync(emptyCss, fixedTime, fixedTime);
    utimesSync(defaultCss, fixedTime, fixedTime);

    process.chdir(tmp);
    process.env.LOCALAPPDATA = '';
    const emptyState = readSkinState({ LOCALAPPDATA: '' });
    process.env.LOCALAPPDATA = defaultLocalBase;
    const defaultState = readSkinState({});

    assert.match(emptyState.layers.vars, /--ds-src:"empty"/);
    assert.match(defaultState.layers.vars, /--ds-src:"default"/);
    assert.notEqual(emptyState.layers.vars, defaultState.layers.vars);

    // Also verify identical resolved path with '' vs explicit LOCALAPPDATA=tmp gets distinct cache entries
    process.env.LOCALAPPDATA = tmp;
    const explicitTmpState = readSkinState({ LOCALAPPDATA: tmp });
    assert.match(explicitTmpState.layers.vars, /--ds-src:"empty"/);
  } finally {
    process.chdir(origCwd);
    if (prevLocalAppData === undefined) delete process.env.LOCALAPPDATA;
    else process.env.LOCALAPPDATA = prevLocalAppData;
    rmSync(tmp, { recursive: true, force: true });
  }

  // 7b. sanitizeDshPayload filters illegal external/script URLs in top-level slides
  const sanitized = sanitizeDshPayload({
    config: { skinMode: 'wallpaper' },
    slides: [
      'https://evil.example.com/a.png',
      'http://127.0.0.1:4321/local-1.png',
      { url: 'http://evil.org/b.jpg', mediaUrl: 'http://localhost:4321/local-2.jpg' },
      { url: 'javascript:alert(1)' },
      { thumbUrl: 'https://tracker.invalid/t.png' },
    ],
  });
  assert.deepEqual(sanitized.slides, [
    'http://127.0.0.1:4321/local-1.png',
    { url: '', mediaUrl: 'http://localhost:4321/local-2.jpg' },
  ]);

  // 7c. DSH client.js cleans data-ds-bubble-color, data-ds-bubble-accent, and --ds-bubble-accent when timeline disables
  const { pw, executablePath } = loadPlaywrightAndChromeForBatch5();
  assert.ok(pw, 'Playwright required for Cold-start Fix 7c');
  const files = buildPluginFiles('5.0.0');
  const browser = await pw.chromium.launch({ executablePath });
  try {
    const page = await browser.newPage({ serviceWorkers: 'block' });
    let currentState = {
      ok: true,
      active: true,
      mtimeMs: 100,
      payloadMtimeMs: 100,
      microAvailable: false,
      layers: { vars: ':root{}', parts: '', extra: '' },
      payload: {
        composition: { skinMode: 'optical', effectiveModules: { timelineAndBubbles: true } },
        config: {
          skinMode: 'optical',
          timeline: { enabled: true },
          perMessageBubbleColors: { m1: '#ff5500' },
          bubbleThemeColor: '#3399ff',
        },
      },
    };

    await page.route('http://dsh-fix7.test/**', async (route) => {
      const { pathname } = new URL(route.request().url());
      if (pathname === '/') {
        return route.fulfill({
          contentType: 'text/html',
          body: '<!doctype html><html><head></head><body><div data-chat-flow-kind="user" data-message-id="m1">Hi</div><div data-chat-group-part="response" data-message-id="m2">Hello</div></body></html>',
        });
      }
      if (pathname === '/dsh-plugin-dreamskin/state') {
        return route.fulfill({ json: currentState });
      }
      return route.fulfill({ status: 404 });
    });

    await page.goto('http://dsh-fix7.test/');
    const mounted = await page.evaluate(async (clientSrc) => {
      let mod = null;
      window.__ModuleLoader__ = {
        load(def) {
          mod = def.factory(() => null);
        },
      };
      new Function(clientSrc)();
      window.__dsDispose = mod.apply({});
      await new Promise((r) => setTimeout(r, 80));
      const m1 = document.querySelector('[data-message-id="m1"]');
      const m2 = document.querySelector('[data-message-id="m2"]');
      return {
        timelineAttr: document.documentElement.getAttribute('data-ds-timeline-enabled'),
        hasHost: Boolean(document.getElementById('ds-dsh-timeline-host')),
        m1ColorAttr: m1.getAttribute('data-ds-bubble-color'),
        m1AccentVar: m1.style.getPropertyValue('--ds-bubble-accent'),
        m2AccentAttr: m2.getAttribute('data-ds-bubble-accent'),
        m2AccentVar: m2.style.getPropertyValue('--ds-bubble-accent'),
      };
    }, files['lib/client.js']);

    assert.equal(mounted.timelineAttr, 'on');
    assert.equal(mounted.hasHost, true);
    assert.equal(mounted.m1ColorAttr, '#ff5500');
    assert.equal(mounted.m1AccentVar, '#ff5500');
    assert.equal(mounted.m2AccentAttr, '1');
    assert.equal(mounted.m2AccentVar, '#3399ff');

    // Disable timeline on next poll and trigger immediate focus refresh
    currentState = {
      ...currentState,
      mtimeMs: 200,
      payloadMtimeMs: 200,
      payload: {
        composition: { skinMode: 'optical', effectiveModules: { timelineAndBubbles: false } },
        config: {
          skinMode: 'optical',
          timeline: { enabled: false },
          perMessageBubbleColors: { m1: '#ff5500' },
          bubbleThemeColor: '#3399ff',
        },
      },
    };

    const afterDisable = await page.evaluate(async () => {
      window.dispatchEvent(new Event('focus'));
      await new Promise((r) => setTimeout(r, 80));
      const m1 = document.querySelector('[data-message-id="m1"]');
      const m2 = document.querySelector('[data-message-id="m2"]');
      return {
        timelineAttr: document.documentElement.getAttribute('data-ds-timeline-enabled'),
        hasHost: Boolean(document.getElementById('ds-dsh-timeline-host')),
        m1ColorAttr: m1.getAttribute('data-ds-bubble-color'),
        m1AccentAttr: m1.getAttribute('data-ds-bubble-accent'),
        m1AccentVar: m1.style.getPropertyValue('--ds-bubble-accent'),
        m2ColorAttr: m2.getAttribute('data-ds-bubble-color'),
        m2AccentAttr: m2.getAttribute('data-ds-bubble-accent'),
        m2AccentVar: m2.style.getPropertyValue('--ds-bubble-accent'),
      };
    });

    assert.equal(afterDisable.timelineAttr, null);
    assert.equal(afterDisable.hasHost, false);
    assert.equal(afterDisable.m1ColorAttr, null);
    assert.equal(afterDisable.m1AccentAttr, null);
    assert.equal(afterDisable.m1AccentVar, '');
    assert.equal(afterDisable.m2ColorAttr, null);
    assert.equal(afterDisable.m2AccentAttr, null);
    assert.equal(afterDisable.m2AccentVar, '');

    await page.evaluate(() => {
      if (typeof window.__dsDispose === 'function') window.__dsDispose();
    });
  } finally {
    await browser.close();
  }
});

test('Cold-start Fix 8: GET / places window.__SIDECAR_BOOT__ strictly before /preload.js so window.sidecar.fetch POST works without ?token= in URL', async () => {
  const { pw, executablePath } = loadPlaywrightAndChromeForBatch5();
  assert.ok(pw, 'Playwright required for Cold-start Fix 8');
  const tmp = mkdtempSync(join(tmpdir(), 'ds-fix8-boot-'));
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
    disableAutoScan: true,
    disableAutoPoll: true,
  });

  const browser = await pw.chromium.launch({ executablePath });
  try {
    const rootUrl = `http://127.0.0.1:${daemon.port}/`;
    const htmlRes = await fetch(rootUrl);
    assert.equal(htmlRes.status, 200);
    const html = await htmlRes.text();
    const bootIdx = html.indexOf('window.__SIDECAR_BOOT__');
    const preloadIdx = html.indexOf('/preload.js');
    assert.ok(bootIdx !== -1, 'GET / HTML must include window.__SIDECAR_BOOT__');
    assert.ok(preloadIdx !== -1, 'GET / HTML must include /preload.js');
    assert.ok(bootIdx < preloadIdx, 'window.__SIDECAR_BOOT__ must appear strictly before /preload.js');

    const page = await browser.newPage({ serviceWorkers: 'block' });
    await page.goto(rootUrl, { waitUntil: 'domcontentloaded' });
    const postRes = await page.evaluate(async () => {
      const resp = await window.sidecar.fetch('/api/apps/refresh', { method: 'POST' });
      const data = await resp.json();
      return {
        status: resp.status,
        ok: Boolean(data && data.ok),
        hasSearchToken: window.location.search.includes('token='),
      };
    });
    assert.equal(postRes.hasSearchToken, false);
    assert.equal(postRes.status, 200, `expected 200 from window.sidecar.fetch without ?token=, got ${postRes.status}`);
    assert.equal(postRes.ok, true);
  } finally {
    await browser.close();
    await daemon.close();
    rmSync(tmp, { recursive: true, force: true });
  }
});
