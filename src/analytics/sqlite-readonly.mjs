import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export const DEFAULT_IDLE_MS = 5000;

export function buildReadonlyUri(dbPath, opts = {}) {
  const abs = path.resolve(dbPath);
  const normalized = abs.replace(/\\/g, '/');
  const encoded = normalized
    .split('/')
    .map((seg, idx) => (idx === 0 && /^[A-Za-z]:$/.test(seg) ? seg : encodeURIComponent(seg)))
    .join('/');
  const prefix = /^[A-Za-z]:/.test(normalized) ? 'file:///' : 'file://';
  const immutable = opts.immutable === false ? 0 : 1;
  return `${prefix}${encoded}?mode=ro&immutable=${immutable}`;
}

function readHeaderSliceHex(filePath, start, length) {
  let fd;
  try {
    fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(length);
    const bytesRead = fs.readSync(fd, buf, 0, length, start);
    if (bytesRead <= 0) return '';
    return buf.subarray(0, bytesRead).toString('hex');
  } catch {
    return '';
  } finally {
    if (fd !== undefined) {
      try { fs.closeSync(fd); } catch {}
    }
  }
}

function readDbChangeCounter(dbPath) {
  let fd;
  try {
    fd = fs.openSync(dbPath, 'r');
    const buf = Buffer.alloc(4);
    const bytesRead = fs.readSync(fd, buf, 0, 4, 24);
    if (bytesRead < 4) return null;
    return buf.readUInt32BE(0);
  } catch {
    return null;
  } finally {
    if (fd !== undefined) {
      try { fs.closeSync(fd); } catch {}
    }
  }
}

export function captureFingerprint(dbPath) {
  const abs = path.resolve(dbPath);
  let fileStamp = 'missing';
  try {
    const st = fs.statSync(abs, { bigint: true });
    fileStamp = `${st.ino}:${st.size}:${st.mtimeNs}`;
  } catch {
    fileStamp = 'missing';
  }
  const dbChangeCounter = readDbChangeCounter(abs);
  const walStamp = readHeaderSliceHex(`${abs}-wal`, 12, 12); // bytes 12..23 (checkpoint + salts)
  const shmStamp = readHeaderSliceHex(`${abs}-shm`, 0, 96);  // bytes 0..95
  return { fileStamp, dbChangeCounter, walStamp, shmStamp };
}

export function fingerprintsEqual(a, b) {
  if (!a || !b) return false;
  return (
    a.fileStamp === b.fileStamp &&
    a.dbChangeCounter === b.dbChangeCounter &&
    a.walStamp === b.walStamp &&
    a.shmStamp === b.shmStamp
  );
}

export function createReadonlySqlitePool(options = {}) {
  const idleTimeoutMs = Number.isFinite(options.idleTimeoutMs) && options.idleTimeoutMs > 0
    ? options.idleTimeoutMs
    : DEFAULT_IDLE_MS;
  const entries = new Map(); // absPath -> { db, timer, lastSnapshot, uri, immutable }

  function closeEntry(absPath) {
    const entry = entries.get(absPath);
    if (!entry) return;
    if (entry.timer) {
      clearTimeout(entry.timer);
      entry.timer = null;
    }
    if (entry.db) {
      try { entry.db.close(); } catch {}
      entry.db = null;
    }
  }

  function scheduleIdleClose(absPath) {
    const entry = entries.get(absPath);
    if (!entry) return;
    if (entry.timer) clearTimeout(entry.timer);
    entry.timer = setTimeout(() => {
      closeEntry(absPath);
    }, idleTimeoutMs);
    if (typeof entry.timer.unref === 'function') entry.timer.unref();
  }

  function getOrOpen(absPath, opts = {}) {
    let entry = entries.get(absPath);
    const immutable = opts.immutable !== false;
    if (!entry) {
      entry = { db: null, timer: null, lastSnapshot: null, uri: buildReadonlyUri(absPath, { immutable }), immutable };
      entries.set(absPath, entry);
    }
    if (!entry.db || entry.immutable !== immutable) {
      if (entry.db) {
        try { entry.db.close(); } catch {}
      }
      entry.immutable = immutable;
      entry.uri = buildReadonlyUri(absPath, { immutable });
      entry.db = new DatabaseSync(entry.uri, { readOnly: true });
    }
    scheduleIdleClose(absPath);
    return entry;
  }

  async function querySafe(dbPath, fn, opts = {}) {
    const absPath = path.resolve(dbPath);
    if (!fs.existsSync(absPath)) {
      return { ok: false, missing: true, conflict: false, data: null };
    }
    const maxRetries = Number.isInteger(opts.maxRetries) && opts.maxRetries >= 0 ? opts.maxRetries : 2;
    let lastError = null;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      const pre = captureFingerprint(absPath);
      const entry = getOrOpen(absPath, opts);
      let result;
      try {
        result = await fn(entry.db, pre);
      } catch (err) {
        lastError = err;
        closeEntry(absPath);
        if (attempt === maxRetries) {
          return {
            ok: false,
            conflict: false,
            error: err?.message || String(err),
            data: entry.lastSnapshot ?? null,
          };
        }
        continue;
      }
      const post = captureFingerprint(absPath);
      if (!fingerprintsEqual(pre, post)) {
        // Concurrent write occurred during read: discard dirty result and close cached handle
        closeEntry(absPath);
        if (attempt === maxRetries) {
          return {
            ok: false,
            conflict: true,
            dirty: true,
            data: entry.lastSnapshot ?? null,
            snapshot: entry.lastSnapshot ?? null,
            pre,
            post,
          };
        }
        continue;
      }
      entry.lastSnapshot = result;
      scheduleIdleClose(absPath);
      return {
        ok: true,
        conflict: false,
        dirty: false,
        data: result,
        fingerprint: post,
      };
    }

    const fallback = entries.get(absPath)?.lastSnapshot ?? null;
    return { ok: false, conflict: false, error: lastError?.message || 'Read failed', data: fallback };
  }

  return {
    querySafe,
    activeCount() {
      let count = 0;
      for (const entry of entries.values()) {
        if (entry.db) count += 1;
      }
      return count;
    },
    close(dbPath) {
      closeEntry(path.resolve(dbPath));
    },
    closeAll() {
      for (const key of entries.keys()) closeEntry(key);
    },
    getSnapshot(dbPath) {
      return entries.get(path.resolve(dbPath))?.lastSnapshot ?? null;
    },
  };
}

const defaultPool = createReadonlySqlitePool();

export function querySqliteReadonly(dbPath, fn, opts = {}) {
  return defaultPool.querySafe(dbPath, fn, opts);
}

export function closeAllPools() {
  defaultPool.closeAll();
}
