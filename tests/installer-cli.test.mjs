import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  parseCliArgs,
  parseNodeVersion,
  runDoctor,
  runInstall,
  runUninstall,
  runZeroRiskAudit,
} from '../install.mjs';

const REPO_ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));

test('parseNodeVersion enforces >= 22.13.0 accurately', () => {
  assert.equal(parseNodeVersion('22.13.0').ok, true);
  assert.equal(parseNodeVersion('v24.19.0').ok, true);
  assert.equal(parseNodeVersion('22.12.9').ok, false);
  assert.equal(parseNodeVersion('20.18.0').ok, false);
});

test('parseCliArgs parses install, doctor, uninstall, studio flags cleanly', () => {
  assert.equal(parseCliArgs([]).cmd, 'install');
  assert.equal(parseCliArgs(['status', '--json']).cmd, 'doctor');
  assert.equal(parseCliArgs(['remove', '--dry-run', '--purge-data']).cmd, 'uninstall');
  assert.equal(parseCliArgs(['remove', '--dry-run', '--purge-data']).purgeData, true);
  assert.equal(parseCliArgs(['studio', '--port', '19999', '--no-open']).port, 19999);
  assert.equal(parseCliArgs(['studio', '--port', '19999', '--no-open']).noOpen, true);
});

test('runZeroRiskAudit confirms zero runtime deps, zero credential reads, and valid manifest', () => {
  const audit = runZeroRiskAudit({ repoRoot: REPO_ROOT });
  assert.equal(audit.zeroRuntimeDeps, true);
  assert.equal(audit.zeroAsarModification, true);
  assert.equal(audit.zeroCredentialAccess, true);
  assert.equal(audit.loopbackOnly, true);
  assert.deepEqual(audit.violations, []);
});

test('install --dry-run and uninstall protect non-dreamskin dirs and .git dirs', async () => {
  const sandbox = mkdtempSync(join(tmpdir(), 'ds-installer-test-'));
  try {
    const fakePluginTarget = join(sandbox, 'plugins', 'dreamskin-prism');
    const unrelatedDir = join(sandbox, 'plugins', 'unrelated-plugin');
    const gitProtectedDir = join(sandbox, 'plugins', 'git-dreamskin');

    mkdirSync(unrelatedDir, { recursive: true });
    writeFileSync(join(unrelatedDir, 'plugin.json'), JSON.stringify({ id: 'other-plugin', version: '1.0.0' }));

    mkdirSync(join(gitProtectedDir, '.git'), { recursive: true });
    writeFileSync(join(gitProtectedDir, 'plugin.json'), JSON.stringify({ id: 'dreamskin-prism', version: '5.0.0' }));

    // 1. Dry-run install writes zero files
    const dry = await runInstall({ dryRun: true, skipDsh: true, targetDirs: [fakePluginTarget] });
    assert.equal(dry.ok, true);
    assert.equal(dry.dryRun, true);
    assert.equal(existsSync(fakePluginTarget), false);

    // 2. Doctor works against isolated targets
    const doc = await runDoctor({ repoRoot: REPO_ROOT, targetDirs: [fakePluginTarget] });
    assert.equal(doc.node.ok, true);
    assert.equal(doc.targets.length, 1);
    assert.equal(doc.targets[0].installed, false);

    // 3. Uninstall safely skips unrelated plugins and .git-protected development repos
    const safeSkip = await runUninstall({
      dryRun: false,
      skipDsh: true,
      targetDirs: [unrelatedDir, gitProtectedDir],
    });
    assert.equal(safeSkip.removedTargets.length, 0);
    assert.equal(safeSkip.skippedTargets.length, 2);
    assert.equal(existsSync(unrelatedDir), true);
    assert.equal(existsSync(gitProtectedDir), true);

    // 4. Uninstall removes a genuine deployed non-git dreamskin-prism dir cleanly
    mkdirSync(fakePluginTarget, { recursive: true });
    writeFileSync(join(fakePluginTarget, 'plugin.json'), JSON.stringify({ id: 'dreamskin-prism', version: '5.0.0' }));
    const dryUn = await runUninstall({ dryRun: true, skipDsh: true, targetDirs: [fakePluginTarget] });
    assert.equal(dryUn.removedTargets.length, 1);
    assert.equal(existsSync(fakePluginTarget), true, 'dry-run uninstall must not delete');

    const realUn = await runUninstall({ dryRun: false, skipDsh: true, targetDirs: [fakePluginTarget] });
    assert.equal(realUn.removedTargets.length, 1);
    assert.equal(existsSync(fakePluginTarget), false, 'real uninstall must remove deployed dir');
  } finally {
    rmSync(sandbox, { recursive: true, force: true });
  }
});

test('install.mjs CLI executes doctor --json cleanly via subprocess', () => {
  const out = execFileSync(process.execPath, [join(REPO_ROOT, 'install.mjs'), 'doctor', '--json'], {
    encoding: 'utf8',
    timeout: 15000,
  });
  const parsed = JSON.parse(out);
  assert.equal(parsed.node.ok, true);
  assert.equal(parsed.security.zeroRuntimeDeps, true);
  assert.equal(parsed.security.zeroCredentialAccess, true);
});
