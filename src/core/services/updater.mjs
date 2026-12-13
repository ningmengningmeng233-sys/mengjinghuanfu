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
import { dirname, join, resolve } from 'node:path';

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

function findNestedGitMarker(dir, depth = 0, maxDepth = 5) {
  if (depth > maxDepth || !existsSync(dir)) return '';
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return '';
  }
  for (const ent of entries) {
    if (ent.name === '.git' || ent.name === '.dreamskin-dev-marker') {
      return join(dir, ent.name);
    }
  }
  if (depth === maxDepth) return '';
  for (const ent of entries) {
    if (ent.name === 'node_modules' || ent.name === 'core.prev' || ent.name === 'core.next') continue;
    const sub = join(dir, ent.name);
    try {
      const lst = lstatSync(sub);
      if (lst.isDirectory()) {
        const hit = findNestedGitMarker(sub, depth + 1, maxDepth);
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

  // Also scan downwards inside targetDir (skipping node_modules, maxDepth=5) for nested .git / dev markers
  const nestedHit = findNestedGitMarker(canonical, 0, 5);
  if (nestedHit) {
    return {
      allowed: false,
      blocked: true,
      reason: `Refused hot-update: protected .git or dev marker detected in subdirectory ${nestedHit}`,
    };
  }
  return { allowed: true, blocked: false, reason: '' };
}

function sha256File(filePath) {
  return createHash('sha256').update(readFileSync(filePath)).digest('hex');
}

function collectRuntimeEntries(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((name) => name !== 'core.prev' && name !== 'core.next');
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

  // 1. Verify SHA-256 checksums before staging
  for (const [relPath, expectedHex] of Object.entries(expectedChecksums || {})) {
    const file = join(absSource, relPath);
    if (!existsSync(file)) {
      return { ok: false, reason: `Missing expected update file: ${relPath}` };
    }
    const actualHex = sha256File(file);
    if (actualHex.toLowerCase() !== String(expectedHex).toLowerCase()) {
      return { ok: false, reason: `SHA-256 checksum mismatch for ${relPath}` };
    }
  }

  const nextDir = join(absTarget, 'core.next');
  const prevDir = join(absTarget, 'core.prev');
  mkdirSync(absTarget, { recursive: true });
  rmSync(nextDir, { recursive: true, force: true });
  mkdirSync(nextDir, { recursive: true });

  try {
    // 2. Copy validated payload into core.next/
    for (const entry of collectRuntimeEntries(absSource)) {
      cpSync(join(absSource, entry), join(nextDir, entry), { recursive: true, force: true });
    }

    // 3. Syntax-check key entry scripts before swapping
    for (const rel of entryRelativePaths || []) {
      const checkTarget = join(nextDir, rel);
      if (!existsSync(checkTarget) || !statSync(checkTarget).isFile()) {
        throw new Error(`Missing entry file in core.next: ${rel}`);
      }
      execFileSync(process.execPath, ['--check', checkTarget], { stdio: 'pipe', windowsHide: true });
    }

    // 4. Backup current runtime files into core.prev/
    rmSync(prevDir, { recursive: true, force: true });
    mkdirSync(prevDir, { recursive: true });
    for (const entry of collectRuntimeEntries(absTarget)) {
      cpSync(join(absTarget, entry), join(prevDir, entry), { recursive: true, force: true });
    }

    // 5. Apply core.next/ entries into targetDir
    for (const entry of collectRuntimeEntries(nextDir)) {
      const dst = join(absTarget, entry);
      rmSync(dst, { recursive: true, force: true });
      cpSync(join(nextDir, entry), dst, { recursive: true, force: true });
    }
    rmSync(nextDir, { recursive: true, force: true });

    return { ok: true, targetDir: absTarget, backupDir: prevDir };
  } catch (err) {
    rmSync(nextDir, { recursive: true, force: true });
    return { ok: false, reason: err?.message || String(err) };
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
  for (const entry of collectRuntimeEntries(absTarget)) {
    rmSync(join(absTarget, entry), { recursive: true, force: true });
  }
  for (const entry of collectRuntimeEntries(prevDir)) {
    cpSync(join(prevDir, entry), join(absTarget, entry), { recursive: true, force: true });
  }
  return { ok: true, targetDir: absTarget, restoredFrom: prevDir };
}
