// Safe Hot-Updater with core.prev/ atomic backup, syntax verification, rollback,
// and strict protection against overwriting .git development repositories (SPEC §2.7).
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  statSync,
} from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';

function resolveRealOrDeepest(rawPath) {
  const abs = resolve(String(rawPath));
  try {
    return realpathSync(abs);
  } catch {
    let cur = dirname(abs);
    const tail = [abs.slice(cur.length).replace(/^[\\/]+/, '')];
    while (cur && cur !== dirname(cur)) {
      try {
        const real = realpathSync(cur);
        return join(real, ...tail.reverse());
      } catch {
        const parent = dirname(cur);
        tail.push(cur.slice(parent.length).replace(/^[\\/]+/, ''));
        cur = parent;
      }
    }
    return abs;
  }
}

export function isFsLockError(err) {
  const code = err?.code;
  return code === 'EPERM' || code === 'EBUSY' || code === 'EACCES';
}

export async function retryFsOp(fn, { attempts = 3, delayMs = 25 } = {}) {
  let lastErr;
  for (let i = 0; i < attempts; i += 1) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (!isFsLockError(err) || i === attempts - 1) throw err;
      await new Promise((r) => setTimeout(r, delayMs * (i + 1)));
    }
  }
  throw lastErr;
}

function hasProtectedAncestor(realPath) {
  let cur = realPath;
  const visited = new Set();
  while (cur && !visited.has(cur)) {
    visited.add(cur);
    const base = basename(cur);
    if (base === '.git' || base === '.dreamskin-dev-marker') {
      return cur;
    }
    if (existsSync(join(cur, '.git'))) {
      return join(cur, '.git');
    }
    if (existsSync(join(cur, '.dreamskin-dev-marker'))) {
      return join(cur, '.dreamskin-dev-marker');
    }
    const parent = dirname(cur);
    if (!parent || parent === cur) break;
    cur = parent;
  }
  return '';
}

function findNestedGitMarker(dir, depth = 0, maxDepth = 64, visitedRealDirs = new Set()) {
  if (!existsSync(dir)) return '';
  if (depth > maxDepth) {
    return `${dir} (exceeded maxDepth=${maxDepth})`;
  }
  let realDir;
  try {
    realDir = realpathSync(dir);
  } catch {
    return '';
  }
  const dirKey = process.platform === 'win32' ? realDir.toLowerCase() : realDir;
  if (visitedRealDirs.has(dirKey)) return '';
  visitedRealDirs.add(dirKey);

  let entries;
  try {
    entries = readdirSync(realDir, { withFileTypes: true });
  } catch {
    return '';
  }
  for (const ent of entries) {
    if (ent.name === '.git' || ent.name === '.dreamskin-dev-marker') {
      return join(dir, ent.name);
    }
  }
  for (const ent of entries) {
    if (ent.name === 'core.prev' || ent.name === 'core.next') continue;
    const sub = join(dir, ent.name);
    try {
      const lst = lstatSync(sub);
      if (lst.isSymbolicLink()) {
        let realSub;
        try {
          realSub = realpathSync(sub);
        } catch {
          continue;
        }
        const ancestorHit = hasProtectedAncestor(realSub);
        if (ancestorHit) return ancestorHit;
        let rst;
        try {
          rst = statSync(realSub);
        } catch {
          continue;
        }
        if (rst.isDirectory()) {
          if (depth >= maxDepth) {
            return `${sub} (exceeded maxDepth=${maxDepth})`;
          }
          const hit = findNestedGitMarker(realSub, depth + 1, maxDepth, visitedRealDirs);
          if (hit) return hit;
        }
      } else if (lst.isDirectory()) {
        if (depth >= maxDepth) {
          return `${sub} (exceeded maxDepth=${maxDepth})`;
        }
        const hit = findNestedGitMarker(sub, depth + 1, maxDepth, visitedRealDirs);
        if (hit) return hit;
      }
    } catch {}
  }
  return '';
}

export function verifyTargetWritable(targetDir) {
  if (!targetDir || !String(targetDir).trim()) {
    return { allowed: false, blocked: true, reason: 'Target directory is required' };
  }
  const canonical = resolveRealOrDeepest(targetDir);
  let cur = canonical;
  const visited = new Set();
  while (cur && !visited.has(cur)) {
    visited.add(cur);
    if (existsSync(join(cur, '.git'))) {
      return {
        allowed: false,
        blocked: true,
        reason: `Refused hot-update: protected .git repository detected at ${cur}`,
      };
    }
    if (existsSync(join(cur, '.dreamskin-dev-marker'))) {
      return {
        allowed: false,
        blocked: true,
        reason: `Refused hot-update: protected .dreamskin-dev-marker detected at ${cur}`,
      };
    }
    const parent = dirname(cur);
    if (!parent || parent === cur) break;
    cur = parent;
  }

  // Also scan downwards inside targetDir (including node_modules & symlinks/junctions, maxDepth=64) for nested .git / dev markers
  const nestedHit = findNestedGitMarker(canonical, 0, 64);
  if (nestedHit) {
    return {
      allowed: false,
      blocked: true,
      reason: `Refused hot-update: protected .git or dev marker detected in subdirectory ${nestedHit}`,
    };
  }
  return { allowed: true, blocked: false, reason: '' };
}

export function computeFileSha256(filePath) {
  return createHash('sha256').update(readFileSync(filePath)).digest('hex');
}

export function verifyExpectedChecksums(dir, expectedChecksums = {}) {
  const absDir = resolve(dir);
  const missing = [];
  const mismatches = [];
  let checkedCount = 0;
  for (const [relPath, expectedHex] of Object.entries(expectedChecksums || {})) {
    const file = join(absDir, relPath);
    if (!existsSync(file)) {
      missing.push(relPath);
      continue;
    }
    let st;
    try {
      st = statSync(file);
    } catch {
      missing.push(relPath);
      continue;
    }
    if (!st.isFile()) {
      missing.push(relPath);
      continue;
    }
    const actualHex = computeFileSha256(file);
    checkedCount += 1;
    if (actualHex.toLowerCase() !== String(expectedHex).toLowerCase()) {
      mismatches.push({ path: relPath, expected: String(expectedHex).toLowerCase(), actual: actualHex.toLowerCase() });
    }
  }
  return {
    ok: missing.length === 0 && mismatches.length === 0,
    checkedCount,
    missing,
    mismatches,
  };
}

export function verifyManifestChecksums(targetDir, manifest) {
  if (!manifest || !Array.isArray(manifest.files)) {
    return { ok: false, checkedCount: 0, missing: ['manifest.files'], mismatches: [], reason: 'Invalid manifest format' };
  }
  const absDir = resolve(targetDir);
  const missing = [];
  const mismatches = [];
  let checkedCount = 0;
  for (const entry of manifest.files) {
    if (!entry || typeof entry.path !== 'string' || !entry.sha256) {
      mismatches.push({ path: String(entry?.path || '<invalid>'), reason: 'invalid-entry' });
      continue;
    }
    const file = join(absDir, entry.path);
    if (!existsSync(file)) {
      missing.push(entry.path);
      continue;
    }
    const buf = readFileSync(file);
    const actualHex = createHash('sha256').update(buf).digest('hex');
    checkedCount += 1;
    if (typeof entry.size === 'number' && buf.length !== entry.size) {
      mismatches.push({ path: entry.path, reason: 'size-mismatch', expectedSize: entry.size, actualSize: buf.length });
      continue;
    }
    if (actualHex.toLowerCase() !== String(entry.sha256).toLowerCase()) {
      mismatches.push({ path: entry.path, reason: 'sha256-mismatch', expected: entry.sha256.toLowerCase(), actual: actualHex.toLowerCase() });
    }
  }
  return {
    ok: missing.length === 0 && mismatches.length === 0,
    checkedCount,
    missing,
    mismatches,
  };
}

function collectRuntimeEntries(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((name) => name !== 'core.prev' && name !== 'core.next');
}

async function restoreDirFromBackup(absTarget, prevDir) {
  for (const entry of collectRuntimeEntries(absTarget)) {
    await retryFsOp(() => rmSync(join(absTarget, entry), { recursive: true, force: true }));
  }
  for (const entry of collectRuntimeEntries(prevDir)) {
    await retryFsOp(() => cpSync(join(prevDir, entry), join(absTarget, entry), { recursive: true, force: true }));
  }
}

export async function applySafeUpdate({
  targetDir,
  stagingSourceDir,
  expectedChecksums = {},
  entryRelativePaths = [],
} = {}) {
  const guard = verifyTargetWritable(targetDir);
  if (!guard.allowed) {
    return { ok: false, blocked: true, reason: guard.reason };
  }
  const absTarget = resolve(targetDir);
  const absSource = resolve(stagingSourceDir);
  if (!existsSync(absSource)) {
    return { ok: false, reason: `Staging source does not exist: ${absSource}` };
  }

  // 1. Verify SHA-256 checksums on source before staging
  const preCheck = verifyExpectedChecksums(absSource, expectedChecksums);
  if (!preCheck.ok) {
    if (preCheck.missing.length > 0) {
      return { ok: false, reason: `Missing expected update file: ${preCheck.missing[0]}` };
    }
    return { ok: false, reason: `SHA-256 checksum mismatch for ${preCheck.mismatches[0]?.path}` };
  }

  const nextDir = join(absTarget, 'core.next');
  const prevDir = join(absTarget, 'core.prev');
  const targetExistedBefore = existsSync(absTarget);
  let swapped = false;

  try {
    mkdirSync(absTarget, { recursive: true });
    await retryFsOp(() => rmSync(nextDir, { recursive: true, force: true }));
    mkdirSync(nextDir, { recursive: true });

    // 2. Copy validated payload into core.next/ and re-verify staged files on disk
    for (const entry of collectRuntimeEntries(absSource)) {
      await retryFsOp(() => cpSync(join(absSource, entry), join(nextDir, entry), { recursive: true, force: true }));
    }
    const stageCheck = verifyExpectedChecksums(nextDir, expectedChecksums);
    if (!stageCheck.ok) {
      throw new Error(
        stageCheck.missing.length > 0
          ? `Missing staged file in core.next: ${stageCheck.missing[0]}`
          : `Staged SHA-256 mismatch in core.next for ${stageCheck.mismatches[0]?.path}`,
      );
    }

    // 3. Syntax-check key entry scripts before swapping
    for (const rel of entryRelativePaths || []) {
      const checkTarget = join(nextDir, rel);
      if (!existsSync(checkTarget) || !statSync(checkTarget).isFile()) {
        throw new Error(`Missing entry file in core.next: ${rel}`);
      }
      if (/\.(?:js|mjs|cjs)$/i.test(String(rel))) {
        execFileSync(process.execPath, ['--check', checkTarget], { stdio: 'pipe', windowsHide: true });
      }
    }

    // 4. Backup current runtime files into core.prev/
    await retryFsOp(() => rmSync(prevDir, { recursive: true, force: true }));
    mkdirSync(prevDir, { recursive: true });
    for (const entry of collectRuntimeEntries(absTarget)) {
      await retryFsOp(() => cpSync(join(absTarget, entry), join(prevDir, entry), { recursive: true, force: true }));
    }

    // 5. Apply core.next/ entries into targetDir and verify live target checksums
    swapped = true;
    for (const entry of collectRuntimeEntries(nextDir)) {
      const dst = join(absTarget, entry);
      await retryFsOp(() => rmSync(dst, { recursive: true, force: true }));
      await retryFsOp(() => cpSync(join(nextDir, entry), dst, { recursive: true, force: true }));
    }
    const postCheck = verifyExpectedChecksums(absTarget, expectedChecksums);
    if (!postCheck.ok) {
      throw new Error(
        postCheck.missing.length > 0
          ? `Post-swap missing file in target: ${postCheck.missing[0]}`
          : `Post-swap SHA-256 mismatch in target for ${postCheck.mismatches[0]?.path}`,
      );
    }
    await retryFsOp(() => rmSync(nextDir, { recursive: true, force: true }));

    return { ok: true, targetDir: absTarget, backupDir: prevDir };
  } catch (err) {
    let rolledBack = false;
    let rollbackError = '';
    if (swapped && existsSync(prevDir)) {
      try {
        await restoreDirFromBackup(absTarget, prevDir);
        rolledBack = true;
      } catch (rbErr) {
        rollbackError = rbErr?.message || String(rbErr);
      }
    }
    try { await retryFsOp(() => rmSync(nextDir, { recursive: true, force: true })); } catch {}
    if (!targetExistedBefore && existsSync(absTarget)) {
      try {
        if (existsSync(prevDir) && readdirSync(prevDir).length === 0) {
          await retryFsOp(() => rmSync(prevDir, { recursive: true, force: true }));
        }
        if (readdirSync(absTarget).length === 0) {
          await retryFsOp(() => rmSync(absTarget, { recursive: true, force: true }));
        }
      } catch {}
    }
    return {
      ok: false,
      rolledBack,
      ...(rollbackError ? { rollbackError } : {}),
      reason: err?.message || String(err),
    };
  }
}

export async function rollbackSafeUpdate({ targetDir } = {}) {
  const guard = verifyTargetWritable(targetDir);
  if (!guard.allowed) {
    return { ok: false, blocked: true, reason: guard.reason };
  }
  const absTarget = resolve(targetDir);
  const prevDir = join(absTarget, 'core.prev');
  if (!existsSync(prevDir)) {
    return { ok: false, reason: 'No core.prev backup directory available for rollback' };
  }
  try {
    await restoreDirFromBackup(absTarget, prevDir);
    return { ok: true, targetDir: absTarget, restoredFrom: prevDir };
  } catch (err) {
    return { ok: false, targetDir: absTarget, reason: err?.message || String(err) };
  }
}
