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

export function hasNonEmptyWalFile(dbPath) {
  try {
    const st = fs.statSync(`${path.resolve(dbPath)}-wal`);
    return Boolean(st && st.size > 0);
  } catch {
    return false;
  }
}

function isRegularFile(absPath) {
  try {
    return fs.statSync(absPath).isFile();
  } catch {
    return false;
  }
}

/**
 * Unified immutable read-only opener.
 * Never bypasses `?mode=ro&immutable=1` and never forcibly marks a live DB with non-empty WAL as immutable.
 */
export function openImmutableReadonlyDb(dbPath) {
  const abs = path.resolve(dbPath);
  if (!fs.existsSync(abs)) {
    return { ok: false, missing: true, liveWal: false, openFailed: false, db: null, pre: null, uri: '' };
  }
  if (!isRegularFile(abs)) {
    return {
      ok: false,
      missing: false,
      liveWal: false,
      openFailed: true,
      error: `Target path is not a regular file: ${abs}`,
      db: null,
      pre: null,
      uri: '',
    };
  }
  if (hasNonEmptyWalFile(abs)) {
    return { ok: false, missing: false, liveWal: true, openFailed: false, db: null, pre: null, uri: '' };
  }
  const pre = captureFingerprint(abs);
  const uri = buildReadonlyUri(abs, { immutable: true });
  try {
    const db = new DatabaseSync(uri, { readOnly: true });
    return { ok: true, missing: false, liveWal: false, openFailed: false, db, pre, uri };
  } catch (err) {
    return {
      ok: false,
      missing: false,
      liveWal: false,
      openFailed: true,
      error: err?.message || String(err),
      db: null,
      pre,
      uri,
    };
  }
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

export function captureFileIdentity(dbPath) {
  const abs = path.resolve(dbPath);
  try {
    const st = fs.statSync(abs, { bigint: true });
    return `${st.dev}:${st.ino}:${st.size}:${st.mtimeNs}`;
  } catch {
    return 'missing';
  }
}

export function captureFingerprint(dbPath) {
  const abs = path.resolve(dbPath);
  const fileStamp = captureFileIdentity(abs);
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
      entry.fileIdentity = '';
    }
  }

  function scheduleIdleClose(absPath) {
    const entry = entries.get(absPath);
    if (!entry) return;
    if (entry.inFlight > 0) return;
    if (entry.timer) clearTimeout(entry.timer);
    entry.timer = setTimeout(() => {
      if (entry.inFlight > 0) return;
      closeEntry(absPath);
    }, idleTimeoutMs);
    if (typeof entry.timer.unref === 'function') entry.timer.unref();
  }

  function ensureEntry(absPath) {
    let entry = entries.get(absPath);
    if (!entry) {
      entry = {
        db: null,
        timer: null,
        inFlight: 0,
        lastSnapshot: null,
        lastSnapshotAt: null,
        uri: buildReadonlyUri(absPath, { immutable: true }),
        immutable: true,
        fileIdentity: '',
        stale: false,
      };
      entries.set(absPath, entry);
    }
    return entry;
  }

  function acquireDbForIdentity(absPath, fileIdentity) {
    const entry = ensureEntry(absPath);
    if (entry.timer) {
      clearTimeout(entry.timer);
      entry.timer = null;
    }
    const uri = buildReadonlyUri(absPath, { immutable: true });
    const identityMatches = Boolean(entry.db && entry.immutable === true && entry.fileIdentity === fileIdentity);
    if (identityMatches) {
      return { entry, db: entry.db, transient: false, error: null };
    }
    if (entry.inFlight === 0) {
      if (entry.db) {
        try { entry.db.close(); } catch {}
        entry.db = null;
      }
      entry.immutable = true;
      entry.uri = uri;
      entry.fileIdentity = fileIdentity;
      entry.stale = false;
      try {
        entry.db = new DatabaseSync(uri, { readOnly: true });
        return { entry, db: entry.db, transient: false, error: null };
      } catch (err) {
        entry.db = null;
        entry.fileIdentity = '';
        return { entry, db: null, transient: false, error: err };
      }
    }
    // Another async query is still using the old handle; open a short-lived immutable handle for the new file identity
    entry.stale = true;
    try {
      const transientDb = new DatabaseSync(uri, { readOnly: true });
      return { entry, db: transientDb, transient: true, error: null };
    } catch (err) {
      return { entry, db: null, transient: true, error: err };
    }
  }

  async function querySafe(dbPath, fn, opts = {}) {
    const absPath = path.resolve(dbPath);
    const maxRetries = Number.isInteger(opts.maxRetries) && opts.maxRetries >= 0 ? opts.maxRetries : 2;
    let lastError = null;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      if (!fs.existsSync(absPath)) {
        const prevEntry = entries.get(absPath);
        if (prevEntry && prevEntry.inFlight === 0) closeEntry(absPath);
        return {
          ok: false,
          missing: true,
          conflict: false,
          data: prevEntry?.lastSnapshot ?? null,
          staleAsOf: prevEntry?.lastSnapshotAt ?? null,
        };
      }
      if (!isRegularFile(absPath)) {
        const prevEntry = entries.get(absPath);
        if (prevEntry && prevEntry.inFlight === 0) closeEntry(absPath);
        return {
          ok: false,
          missing: false,
          openFailed: true,
          conflict: false,
          error: `Target path is not a regular file: ${absPath}`,
          data: prevEntry?.lastSnapshot ?? null,
          snapshot: prevEntry?.lastSnapshot ?? null,
          staleAsOf: prevEntry?.lastSnapshotAt ?? null,
        };
      }
      if (hasNonEmptyWalFile(absPath)) {
        const prevEntry = entries.get(absPath);
        if (prevEntry && prevEntry.inFlight === 0) closeEntry(absPath);
        return {
          ok: false,
          liveWal: true,
          conflict: false,
          dirty: false,
          staleAsOf: prevEntry?.lastSnapshotAt ?? null,
          data: prevEntry?.lastSnapshot ?? null,
          snapshot: prevEntry?.lastSnapshot ?? null,
        };
      }

      const pre = captureFingerprint(absPath);
      const identityKey = `${pre.fileStamp}:${pre.dbChangeCounter ?? ''}`;
      const acquired = acquireDbForIdentity(absPath, identityKey);
      const { entry, db, transient, error: openErr } = acquired;
      if (openErr || !db) {
        lastError = openErr || new Error('Failed to open SQLite database');
        if (attempt === maxRetries) {
          return {
            ok: false,
            openFailed: true,
            conflict: false,
            error: lastError?.message || String(lastError),
            staleAsOf: entry?.lastSnapshotAt ?? null,
            data: entry?.lastSnapshot ?? null,
            snapshot: entry?.lastSnapshot ?? null,
          };
        }
        continue;
      }
      entry.inFlight += 1;
      let result;
      let queryThrew = false;
      try {
        result = await fn(db, pre);
      } catch (err) {
        queryThrew = true;
        lastError = err;
      } finally {
        entry.inFlight = Math.max(0, entry.inFlight - 1);
        if (queryThrew && entry.inFlight > 0) {
          entry.stale = true;
        }
        if (transient) {
          try { db.close(); } catch {}
        }
        if (entry.inFlight === 0 && entry.stale) {
          closeEntry(absPath);
        }
      }

      if (queryThrew) {
        if (entry.inFlight === 0) closeEntry(absPath);
        else entry.stale = true;
        if (hasNonEmptyWalFile(absPath)) {
          return {
            ok: false,
            liveWal: true,
            conflict: false,
            dirty: false,
            staleAsOf: entry.lastSnapshotAt ?? null,
            data: entry.lastSnapshot ?? null,
            snapshot: entry.lastSnapshot ?? null,
          };
        }
        if (attempt === maxRetries) {
          return {
            ok: false,
            conflict: false,
            error: lastError?.message || String(lastError),
            staleAsOf: entry.lastSnapshotAt ?? null,
            data: entry.lastSnapshot ?? null,
          };
        }
        continue;
      }

      if (hasNonEmptyWalFile(absPath)) {
        if (entry.inFlight === 0) closeEntry(absPath);
        return {
          ok: false,
          liveWal: true,
          conflict: false,
          dirty: true,
          staleAsOf: entry.lastSnapshotAt ?? null,
          data: entry.lastSnapshot ?? null,
          snapshot: entry.lastSnapshot ?? null,
        };
      }

      const post = captureFingerprint(absPath);
      if (!fingerprintsEqual(pre, post)) {
        if (entry.inFlight === 0) closeEntry(absPath);
        if (attempt === maxRetries) {
          return {
            ok: false,
            conflict: true,
            dirty: true,
            staleAsOf: entry.lastSnapshotAt ?? null,
            data: entry.lastSnapshot ?? null,
            snapshot: entry.lastSnapshot ?? null,
            pre,
            post,
          };
        }
        continue;
      }
      entry.lastSnapshot = result;
      entry.lastSnapshotAt = new Date().toISOString();
      if (entry.inFlight === 0) scheduleIdleClose(absPath);
      return {
        ok: true,
        conflict: false,
        dirty: false,
        data: result,
        snapshotAt: entry.lastSnapshotAt,
        fingerprint: post,
      };
    }

    const prev = entries.get(absPath);
    return {
      ok: false,
      conflict: false,
      error: lastError?.message || 'Read failed',
      staleAsOf: prev?.lastSnapshotAt ?? null,
      data: prev?.lastSnapshot ?? null,
    };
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

export function closeReadonlyDb(dbPath) {
  defaultPool.close(dbPath);
}

export function closeAllPools() {
  defaultPool.closeAll();
}
