// Lossless v4 -> v5 store migrator & media/cache root inheritance (DreamSkin Prism v5.0).
// Never modifies or deletes v4-store.json; always writes atomic v4-store.v4.bak.json first.
import { createHash } from 'node:crypto';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { DEFAULT_V5_STORE, sanitizeV5Store } from '../prism/shared/schema.mjs';

export function resolveDreamSkinBaseDir() {
  if (process.env.DREAMSKIN_DATA_DIR && process.env.DREAMSKIN_DATA_DIR.trim()) {
    return resolve(process.env.DREAMSKIN_DATA_DIR.trim());
  }
  if (process.platform === 'darwin') {
    return join(homedir(), 'Library', 'Application Support', 'DreamSkin');
  }
  const base = process.env.LOCALAPPDATA || join(homedir(), 'AppData', 'Local');
  return join(base, 'DreamSkin');
}

export function resolveV4DataDir(explicitDir = '') {
  if (explicitDir && String(explicitDir).trim()) return resolve(String(explicitDir).trim());
  if (process.env.AGY_PRISM_DATA_DIR && process.env.AGY_PRISM_DATA_DIR.trim()) {
    return resolve(process.env.AGY_PRISM_DATA_DIR.trim());
  }
  return join(resolveDreamSkinBaseDir(), 'v4');
}

export function resolveV5DataDir(explicitDir = '') {
  if (explicitDir && String(explicitDir).trim()) return resolve(String(explicitDir).trim());
  if (process.env.DREAMSKIN_V5_DATA_DIR && process.env.DREAMSKIN_V5_DATA_DIR.trim()) {
    return resolve(process.env.DREAMSKIN_V5_DATA_DIR.trim());
  }
  return join(resolveDreamSkinBaseDir(), 'v5');
}

function sha256File(filePath) {
  const buf = readFileSync(filePath);
  return createHash('sha256').update(buf).digest('hex');
}

function writeAtomicJsonVerified(targetPath, data) {
  mkdirSync(dirname(targetPath), { recursive: true });
  const tmpPath = `${targetPath}.tmp.${process.pid}.${Date.now()}`;
  const text = JSON.stringify(data, null, 2) + '\n';
  writeFileSync(tmpPath, text, 'utf8');
  // Verify round-trip JSON validity before atomic rename
  JSON.parse(readFileSync(tmpPath, 'utf8'));
  try {
    renameSync(tmpPath, targetPath);
  } catch (err) {
    if (err && (err.code === 'EPERM' || err.code === 'EACCES' || err.code === 'EBUSY')) {
      try {
        if (existsSync(targetPath)) unlinkSync(targetPath);
        renameSync(tmpPath, targetPath);
        return;
      } catch (retryErr) {
        try { unlinkSync(tmpPath); } catch {}
        throw retryErr;
      }
    }
    try { unlinkSync(tmpPath); } catch {}
    throw err;
  }
}

export function ensureV4Backup(v4StoreFile) {
  if (!v4StoreFile || !existsSync(v4StoreFile)) {
    return { backupCreated: false, backupPath: '' };
  }
  const dir = dirname(v4StoreFile);
  const primaryBak = join(dir, 'v4-store.v4.bak.json');
  if (!existsSync(primaryBak)) {
    const tmpBak = `${primaryBak}.tmp.${process.pid}.${Date.now()}`;
    copyFileSync(v4StoreFile, tmpBak);
    renameSync(tmpBak, primaryBak);
    return { backupCreated: true, backupPath: primaryBak };
  }

  const srcHash = sha256File(v4StoreFile);
  const bakHash = sha256File(primaryBak);
  if (srcHash === bakHash) {
    return { backupCreated: false, backupPath: primaryBak };
  }

  // Original v4-store.json changed after initial backup: append timestamped backup without clobbering primary .bak
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const tsBak = join(dir, `v4-store.v4.bak.${stamp}.json`);
  const tmpTsBak = `${tsBak}.tmp.${process.pid}.${Date.now()}`;
  copyFileSync(v4StoreFile, tmpTsBak);
  renameSync(tmpTsBak, tsBak);
  return { backupCreated: true, backupPath: tsBak };
}

export function migrateV4ToV5IfNeeded({
  v4Dir = resolveV4DataDir(),
  v5Dir = resolveV5DataDir(),
  ensureBackupOnly = false,
} = {}) {
  const absV4 = resolve(v4Dir);
  const absV5 = resolve(v5Dir);
  const v4StoreFile = join(absV4, 'v4-store.json');
  const v5StoreFile = join(absV5, 'v5-store.json');

  const bakRes = ensureV4Backup(v4StoreFile);

  if (ensureBackupOnly || existsSync(v5StoreFile)) {
    return {
      migrated: false,
      alreadyExists: existsSync(v5StoreFile),
      backupCreated: bakRes.backupCreated,
      backupPath: bakRes.backupPath,
      mediaRoot: absV4,
      v4StoreFile,
      v5StoreFile,
    };
  }

  if (!existsSync(v4StoreFile)) {
    return {
      migrated: false,
      alreadyExists: false,
      backupCreated: false,
      backupPath: '',
      mediaRoot: absV4,
      v4StoreFile,
      v5StoreFile,
    };
  }

  let parsedV4 = null;
  try {
    parsedV4 = JSON.parse(readFileSync(v4StoreFile, 'utf8').replace(/^\uFEFF/, ''));
  } catch (err) {
    return {
      migrated: false,
      alreadyExists: false,
      corrupt: true,
      error: `Invalid v4-store.json JSON: ${err?.message || String(err)}`,
      backupCreated: bakRes.backupCreated,
      backupPath: bakRes.backupPath,
      mediaRoot: absV4,
      v4StoreFile,
      v5StoreFile,
    };
  }

  if (!parsedV4 || typeof parsedV4 !== 'object' || Array.isArray(parsedV4)) {
    return {
      migrated: false,
      alreadyExists: false,
      corrupt: true,
      error: 'v4-store.json must contain a non-null plain JSON object',
      backupCreated: bakRes.backupCreated,
      backupPath: bakRes.backupPath,
      mediaRoot: absV4,
      v4StoreFile,
      v5StoreFile,
    };
  }

  const v4Global = parsedV4.global && typeof parsedV4.global === 'object' && !Array.isArray(parsedV4.global)
    ? parsedV4.global
    : parsedV4;
  const v5Candidate = {
    ...DEFAULT_V5_STORE,
    version: 5,
    migratedFromV4At: new Date().toISOString(),
    global: {
      ...DEFAULT_V5_STORE.global,
      ...v4Global,
      modules: {
        ...DEFAULT_V5_STORE.global.modules,
        ...(v4Global.modules && typeof v4Global.modules === 'object' ? v4Global.modules : {}),
      },
    },
    apps: {
      ...DEFAULT_V5_STORE.apps,
      ...(parsedV4.apps && typeof parsedV4.apps === 'object' ? parsedV4.apps : {}),
    },
    syncTargets: Array.isArray(parsedV4.syncTargets) ? parsedV4.syncTargets : [],
    presets: Array.isArray(parsedV4.presets) ? parsedV4.presets : [],
  };

  const v5Store = sanitizeV5Store(v5Candidate);
  writeAtomicJsonVerified(v5StoreFile, v5Store);

  return {
    migrated: true,
    alreadyExists: false,
    backupCreated: bakRes.backupCreated,
    backupPath: bakRes.backupPath,
    mediaRoot: absV4,
    v4StoreFile,
    v5StoreFile,
    v5Store,
  };
}
