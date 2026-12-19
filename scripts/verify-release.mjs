// Tracked release verification pure helpers shared by unit tests and local E2E scripts.
// Strictly read-only: never mutates target directories, user configs, or installed plugins.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, relative, resolve } from 'node:path';

export const VALID_SKIN_MODES = Object.freeze(['optical', 'wallpaper', 'hybrid', 'codex-minimal', 'rhine-lab', 'art-canvas']);

export function resolveVerifyAgyDirs({
  env = process.env,
  home = homedir(),
  platform = process.platform,
  requireDual = false,
} = {}) {
  const e = env || {};
  const rawList = [];
  if (e.DREAMSKIN_DEPLOY_PLUGIN_DIRS && String(e.DREAMSKIN_DEPLOY_PLUGIN_DIRS).trim()) {
    const splitRe = platform === 'win32' ? /[;\r\n]+/ : /[;\r\n:]+/;
    for (const part of String(e.DREAMSKIN_DEPLOY_PLUGIN_DIRS).split(splitRe)) {
      if (part.trim()) rawList.push(part.trim());
    }
  } else if (e.DREAMSKIN_DEPLOY_PLUGIN_DIR && String(e.DREAMSKIN_DEPLOY_PLUGIN_DIR).trim()) {
    rawList.push(String(e.DREAMSKIN_DEPLOY_PLUGIN_DIR).trim());
  } else {
    const h = home || homedir();
    rawList.push(join(h, '.gemini', 'config', 'plugins', 'dreamskin-prism'));
    if (platform === 'win32') {
      const appData = (e.APPDATA && String(e.APPDATA).trim()) || join(h, 'AppData', 'Roaming');
      const agyLabPlugin = join(appData, 'AGY Lab', 'gemini', 'config', 'plugins', 'dreamskin-prism');
      if (requireDual || existsSync(agyLabPlugin)) {
        rawList.push(agyLabPlugin);
      }
    }
  }

  const seen = new Set();
  const out = [];
  for (const item of rawList) {
    const abs = resolve(item);
    const key = platform === 'win32' ? abs.toLowerCase() : abs;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(abs);
  }
  return out;
}

function collectDeployedRelativeFiles(rootDir, currentDir = rootDir, out = []) {
  if (!existsSync(currentDir)) return out;
  for (const name of readdirSync(currentDir).sort()) {
    if (name === 'core.prev' || name === 'core.next') continue;
    const abs = join(currentDir, name);
    const st = statSync(abs);
    if (st.isDirectory()) {
      collectDeployedRelativeFiles(rootDir, abs, out);
    } else if (st.isFile()) {
      const rel = relative(rootDir, abs).replace(/\\/g, '/');
      if (rel === 'manifest.json') continue;
      out.push(rel);
    }
  }
  return out;
}

function assertManifestMatchesReference(actualManifest, referenceManifest, label) {
  assert.equal(
    actualManifest.files.length,
    referenceManifest.files.length,
    `${label} file count mismatch (${actualManifest.files.length} !== ${referenceManifest.files.length})`,
  );
  const refMap = new Map(referenceManifest.files.map((x) => [x.path, x]));
  for (const f of actualManifest.files) {
    const ref = refMap.get(f.path);
    assert.ok(ref, `${label} has unexpected file ${f.path}`);
    assert.equal(f.size, ref.size, `${label} size mismatch for ${f.path}`);
    assert.equal(f.sha256, ref.sha256, `${label} SHA-256 mismatch for ${f.path}`);
  }
}

export function verifyDualAgyPluginConsistency(
  pluginDirs,
  { requireDual = false, candidateManifest = null, expectedVersion = '5.0.0' } = {},
) {
  assert.ok(Array.isArray(pluginDirs) && pluginDirs.length >= 1, 'at least one Antigravity plugin dir is required');
  if (requireDual) {
    assert.ok(
      pluginDirs.length >= 2,
      `dual-directory verification requires at least 2 explicit plugin targets, got ${pluginDirs.length}`,
    );
  }

  let referenceManifest = null;
  if (candidateManifest) {
    assert.equal(candidateManifest.schema, 'dreamskin-prism-manifest/v5', 'candidate manifest schema invalid');
    assert.equal(candidateManifest.version, expectedVersion, `candidate manifest version must be ${expectedVersion}`);
    assert.ok(Array.isArray(candidateManifest.files) && candidateManifest.files.length >= 1, 'candidate manifest files missing');
    referenceManifest = candidateManifest;
  }

  let baselineManifest = null;
  const summaries = [];

  for (const dir of pluginDirs) {
    assert.equal(existsSync(dir), true, `expected Antigravity plugin dir does not exist: ${dir}`);
    const pluginJson = JSON.parse(readFileSync(join(dir, 'plugin.json'), 'utf8'));
    assert.equal(pluginJson.version, expectedVersion, `deployed plugin.json must be ${expectedVersion} in ${dir}`);

    const pkgJson = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
    assert.equal(pkgJson.version, expectedVersion, `deployed package.json must be ${expectedVersion} in ${dir}`);

    const mfPath = join(dir, 'manifest.json');
    assert.equal(existsSync(mfPath), true, `deployed manifest.json must exist in ${dir}`);
    const checksumManifest = JSON.parse(readFileSync(mfPath, 'utf8'));
    assert.equal(checksumManifest.schema, 'dreamskin-prism-manifest/v5');
    assert.equal(checksumManifest.version, expectedVersion);
    assert.ok(
      Array.isArray(checksumManifest.files) && checksumManifest.files.length >= 1,
      `manifest.json must inventory deployed files in ${dir}`,
    );

    for (const f of checksumManifest.files) {
      const absFile = join(dir, f.path);
      assert.equal(existsSync(absFile), true, `missing file ${f.path} in ${dir}`);
      const buf = readFileSync(absFile);
      assert.equal(buf.length, f.size, `size mismatch for ${f.path} in ${dir}`);
      const sha = createHash('sha256').update(buf).digest('hex');
      assert.equal(sha, f.sha256, `SHA-256 mismatch for ${f.path} in ${dir}`);
    }

    const expectedPaths = new Set(checksumManifest.files.map((f) => f.path));
    for (const rel of collectDeployedRelativeFiles(dir)) {
      assert.ok(expectedPaths.has(rel), `unexpected stale file outside manifest.json in ${dir}: ${rel}`);
    }

    if (referenceManifest) {
      assertManifestMatchesReference(checksumManifest, referenceManifest, `deployed dir ${dir} vs candidate manifest`);
    }

    if (!baselineManifest) {
      baselineManifest = checksumManifest;
    } else {
      assertManifestMatchesReference(checksumManifest, baselineManifest, `dual Antigravity plugin dir ${dir}`);
    }

    summaries.push({
      dir,
      version: pluginJson.version,
      fileCount: checksumManifest.fileCount,
      matchedCandidate: Boolean(referenceManifest),
    });
  }

  return {
    consistent: true,
    matchedCandidate: Boolean(referenceManifest),
    checkedDirs: summaries,
    baselineManifest,
  };
}

export function verifyDshSkinMode({
  liveState,
  activePayload,
  expectedSkinMode = '',
  env = process.env,
} = {}) {
  const actualMode = liveState?.payload?.composition?.skinMode;
  assert.ok(
    VALID_SKIN_MODES.includes(actualMode),
    `DSH liveState skinMode must be one of ${VALID_SKIN_MODES.join(', ')}, got ${JSON.stringify(actualMode)}`,
  );

  const envExpect = env?.DREAMSKIN_EXPECT_DSH_MODE ? String(env.DREAMSKIN_EXPECT_DSH_MODE).trim() : '';
  const targetExpected = envExpect || (expectedSkinMode ? String(expectedSkinMode).trim() : '');
  if (targetExpected) {
    assert.ok(
      VALID_SKIN_MODES.includes(targetExpected),
      `expected DSH skinMode must be a valid 5-mode id, got ${JSON.stringify(targetExpected)}`,
    );
    assert.equal(
      actualMode,
      targetExpected,
      `DSH liveState skinMode "${actualMode}" does not match expected configured mode "${targetExpected}"`,
    );
  }
  if (activePayload?.composition?.skinMode) {
    assert.equal(
      actualMode,
      activePayload.composition.skinMode,
      `DSH liveState skinMode "${actualMode}" diverges from active-payload.json "${activePayload.composition.skinMode}"`,
    );
  }
  return actualMode;
}
