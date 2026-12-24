import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import {
  extractConversationMetrics,
  dedupForksAndMergeSubagents,
  normalizeModelFamily,
  parseGenMetadataRow,
  extractStepStartMs,
  parseParentReferenceBlob,
} from './ag-protobuf.mjs';
import {
  buildReadonlyUri,
  captureFingerprint,
  closeReadonlyDb,
  fingerprintsEqual,
  hasNonEmptyWalFile,
  openImmutableReadonlyDb,
  querySqliteReadonly,
} from './sqlite-readonly.mjs';

const UUID_DB_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.db$/i;
const CACHE_SCHEMA_VER = 1;
const SLOW_REQ_SEC = 15;
const MAX_RECENT_REQUESTS = 240;

const _memoryCacheByFile = new Map();
const _diskLoadPromises = new Map();
const _scanSnapshotCache = new Map(); // convDir|cacheFile -> { ts, rev, result }
const _dirWorklistCache = new Map(); // convDir -> { dirMtimeMs, checkedAt, worklist, presentIds, reconciled, maxDays, maxScanFiles }
const _cacheRevision = new Map(); // cacheFile -> number
const _vscdbSourceSnapshots = new Map(); // absDbPath -> { data, asOf }
const _diskSaveTimers = new Map();
const _summarySavedRev = new Map(); // cacheFile -> rev
const _latestSummaryPayload = new Map(); // cacheFile -> summary result
const _failedDbSigs = new Map(); // cacheFile|id -> sig
const SCAN_SNAPSHOT_TTL_MS = 20000;
const DIR_STAT_TTL_MS = 15000;
const DISK_SAVE_BATCH_INTERVAL = 120;

function bumpCacheRev(cacheFile) {
  const k = cacheFile || '__mem__';
  _cacheRevision.set(k, (_cacheRevision.get(k) || 0) + 1);
  return _cacheRevision.get(k);
}

function fmtZhInt(n) {
  const num = Number(n || 0);
  if (num >= 1e8) return `${(num / 1e8).toFixed(2)} 亿`;
  if (num >= 1e4) return `${(num / 1e4).toFixed(1)} 万`;
  return num.toLocaleString('en-US');
}

export function computeBookMetaphor(totalTokens) {
  const tokens = Math.max(0, Number(totalTokens || 0));
  const words = Math.round(tokens * 0.75);
  const pages = words > 0 ? Math.max(1, Math.round(words / 300)) : 0;
  const books = Number((pages / 250).toFixed(2));
  const readingHours = Number((words / 15000).toFixed(1));
  const booksLabel = books >= 10000 ? `${(books / 10000).toFixed(2)} 万` : books.toLocaleString('en-US');
  return {
    tokens,
    words,
    pages,
    books,
    readingHours,
    metaphorLabel: books >= 1
      ? `约合 ${booksLabel} 本标准书籍（${fmtZhInt(pages)} 页 · ${fmtZhInt(words)} 词）`
      : `约合 ${fmtZhInt(pages)} 页文稿（${fmtZhInt(words)} 词）`,
  };
}

function isoDateKey(date) {
  return date.toISOString().slice(0, 10);
}

function localDateKeyFromDate(d) {
  const y = String(d.getFullYear()).padStart(4, '0');
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function localDateKey(ms) {
  return localDateKeyFromDate(new Date(ms));
}

function shiftLocalCalendarDate(referenceDate, deltaDays) {
  const ref = referenceDate instanceof Date ? referenceDate : new Date(referenceDate);
  // Anchor at local noon (12:00) so DST +/- 1h shifts never duplicate or skip a calendar day
  return new Date(ref.getFullYear(), ref.getMonth(), ref.getDate() + deltaDays, 12, 0, 0, 0);
}

function baseModelName(model) {
  return String(model || 'Unknown')
    .replace(/\s*\((?:Extra High|XHigh|High|Medium|Low|Minimal)\)\s*$/i, '')
    .trim() || 'Unknown';
}

function sanitizeErrorMsg(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  return s
    .replace(/file:\/\/[^\s"'`<>)]+/gi, '<path>')
    .replace(/(?:[A-Za-z]:\\|\/(?:Users|home|var|tmp|private|opt|etc)\/)[^\s"'`<>),;:]+/g, '<path>')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120);
}

function timestampAt(steps, idx, fallbackMs) {
  if (!steps || !steps.length) return fallbackMs;
  let lo = 0;
  let hi = steps.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (steps[mid][0] <= idx) lo = mid + 1;
    else hi = mid;
  }
  const hit = steps[Math.max(0, lo - 1)];
  return hit && hit[1] > 0 ? hit[1] : fallbackMs;
}

export function getDbFileSig(dbPath, knownHasWal) {
  const st = fs.statSync(dbPath, { throwIfNoEntry: false });
  if (!st || !st.isFile()) return null;
  let walSize = 0;
  let walMtime = 0;
  if (knownHasWal !== false) {
    const wst = fs.statSync(`${dbPath}-wal`, { throwIfNoEntry: false });
    if (wst && wst.isFile()) {
      walSize = wst.size;
      walMtime = Math.trunc(wst.mtimeMs);
    }
  }
  return {
    size: st.size,
    mtimeMs: Math.max(st.mtimeMs, walMtime),
    hasNonEmptyWal: walSize > 0,
    sig: `${st.size}:${Math.trunc(st.mtimeMs)}|${walSize}:${walMtime}`,
  };
}

async function getDbFileSigAsync(dbPath, knownHasWal) {
  const st = await fs.promises.stat(dbPath).catch(() => null);
  if (!st || !st.isFile()) return null;
  let walSize = 0;
  let walMtime = 0;
  if (knownHasWal !== false) {
    const wst = await fs.promises.stat(`${dbPath}-wal`).catch(() => null);
    if (wst && wst.isFile()) {
      walSize = wst.size;
      walMtime = Math.trunc(wst.mtimeMs);
    }
  }
  return {
    size: st.size,
    mtimeMs: Math.max(st.mtimeMs, walMtime),
    hasNonEmptyWal: walSize > 0,
    sig: `${st.size}:${Math.trunc(st.mtimeMs)}|${walSize}:${walMtime}`,
  };
}

function yieldEventLoop(ms = 2, lifecycle = null) {
  return new Promise((resolve) => {
    if (lifecycle?.aborted) {
      resolve();
      return;
    }
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      if (lifecycle?.timers) lifecycle.timers.delete(t);
      if (lifecycle?.cancelWaiters) lifecycle.cancelWaiters.delete(done);
      resolve();
    };
    const t = setTimeout(done, ms);
    if (typeof t.unref === 'function') t.unref();
    if (lifecycle?.timers) lifecycle.timers.add(t);
    if (lifecycle?.cancelWaiters) lifecycle.cancelWaiters.add(done);
  });
}

function readStepAnchorsAndCompactions(db, tables, forkCutoff, uniqueStepIdxs) {
  const stepTimes = [];
  let compactions = 0;
  if (tables.has('steps')) {
    try {
      // Covering index count on idx_steps_step_type (~0.1ms even on 955MB DBs)
      const cRow = db.prepare('SELECT COUNT(*) AS c FROM steps WHERE step_type = 23 AND idx > ?').get(forkCutoff);
      compactions = Number(cRow?.c || 0);
    } catch {}
    if (uniqueStepIdxs.length > 0) {
      try {
        // Point-lookup at most 28 evenly spaced anchor step indices via PK (avoids scanning multi-GB payload pages)
        uniqueStepIdxs.sort((a, b) => a - b);
        const anchors = [];
        const maxAnchors = 28;
        if (uniqueStepIdxs.length <= maxAnchors) {
          anchors.push(...uniqueStepIdxs);
        } else {
          const stride = (uniqueStepIdxs.length - 1) / (maxAnchors - 1);
          for (let k = 0; k < maxAnchors; k++) {
            anchors.push(uniqueStepIdxs[Math.round(k * stride)]);
          }
        }
        const stLookup = db.prepare('SELECT metadata FROM steps WHERE idx = ?');
        for (const aIdx of anchors) {
          const row = stLookup.get(aIdx);
          const ms = row ? extractStepStartMs(row.metadata) : 0;
          if (ms > 0) stepTimes.push([aIdx, ms]);
        }
      } catch {}
    }
  }
  return { stepTimes, compactions };
}

function finalizeParsedAntigravityDb({ cascadeId, sigInfo, cutoffMs, parsedGens, stepTimes, compactions }) {
  const days = Object.create(null);
  const hourly = Object.create(null);
  const models = Object.create(null);
  const requests = [];

  for (const g of parsedGens) {
    const tsMs = timestampAt(stepTimes, g.maxStepIdx >= 0 ? g.maxStepIdx : g.idx, sigInfo.mtimeMs);
    if (tsMs < cutoffMs) continue;

    const dayKey = localDateKey(tsMs);
    const dt = new Date(tsMs);
    const hk = `${dt.getDay()}:${dt.getHours()}`;
    const fam = normalizeModelFamily(g.modelName);
    const bModel = baseModelName(g.modelName);
    const effectiveTok = g.inTok + g.outTok + g.cacheWrite;

    if (!days[dayKey]) {
      days[dayKey] = {
        claude: 0,
        gemini: 0,
        gpt: 0,
        other: 0,
        cacheRead: 0,
        promptTokens: 0,
        calls: 0,
        outTok: 0,
        streamSec: 0,
        ttftSum: 0,
        ttftCount: 0,
        errCount: 0,
        slowCount: 0,
      };
    }
    const dRec = days[dayKey];
    dRec[fam] += g.inTok + g.outTok + g.cacheRead + g.cacheWrite;
    dRec.cacheRead += g.cacheRead;
    dRec.promptTokens += g.inTok + g.cacheRead + g.cacheWrite;
    dRec.calls += 1;
    dRec.outTok += g.outTok;
    if (g.stream >= 0.25 && g.outTok > 0) {
      dRec.streamSec += g.stream;
    }
    if (g.ttft > 0 && g.ttft < 300) {
      dRec.ttftSum += g.ttft;
      dRec.ttftCount += 1;
    }
    const hasErr = Boolean(g.errCode || g.errMsg);
    const isSlow = g.totDur >= SLOW_REQ_SEC;
    if (hasErr) dRec.errCount += 1;
    if (isSlow) dRec.slowCount += 1;

    hourly[hk] = (hourly[hk] || 0) + effectiveTok + g.cacheRead;

    if (!models[bModel]) {
      models[bModel] = { family: fam, totalTokens: 0, calls: 0, outTok: 0, streamSec: 0 };
    }
    models[bModel].totalTokens += g.inTok + g.outTok + g.cacheRead + g.cacheWrite;
    models[bModel].calls += 1;
    models[bModel].outTok += g.outTok;
    if (g.stream >= 0.25 && g.outTok > 0) models[bModel].streamSec += g.stream;

    const speedTps = g.stream >= 0.25 && g.outTok > 0
      ? Number((g.outTok / g.stream).toFixed(1))
      : (g.totDur >= 0.25 && g.outTok > 0 ? Number((g.outTok / g.totDur).toFixed(1)) : 0);

    const ttftSec = Number(Math.max(0, g.ttft).toFixed(2));
    const genSec = Number(Math.max(0, g.stream > 0 ? g.stream : Math.max(0, g.totDur - g.ttft)).toFixed(2));
    const totalSec = Number(Math.max(g.totDur, ttftSec + genSec).toFixed(2));
    const reqInTotal = g.inTok + g.cacheRead + g.cacheWrite;
    const reqCacheHitPct = reqInTotal > 0 ? Number(((g.cacheRead / reqInTotal) * 100).toFixed(1)) : 0;
    const ctxWindow = fam === 'gemini' ? 1000000 : 200000;
    const contextPct = reqInTotal > 0 ? Number(Math.min(100, (reqInTotal / ctxWindow) * 100).toFixed(1)) : 0;

    requests.push({
      id: `${cascadeId}:${g.idx}`,
      cid: cascadeId.slice(0, 8),
      timestampMs: tsMs,
      date: dayKey,
      model: g.modelName || 'Unknown',
      family: fam,
      inTok: g.inTok,
      cacheRead: g.cacheRead,
      cacheWrite: g.cacheWrite,
      outTok: g.outTok,
      thinkTok: g.thinkTok,
      totDur: totalSec,
      ttft: ttftSec,
      stream: genSec,
      ttftSec,
      genSec,
      totalSec,
      cacheHitPct: reqCacheHitPct,
      contextPct,
      highContext: contextPct >= 75,
      speedTps,
      errCode: g.errCode,
      errMsg: sanitizeErrorMsg(g.errMsg),
      isSlow,
    });
  }

  // Per-DB retain only last 24 recent requests to keep cache compact
  const trimmedReqs = requests.length > 24 ? requests.slice(-24) : requests;
  return { sig: sigInfo.sig, mtimeMs: sigInfo.mtimeMs, days, hourly, models, requests: trimmedReqs, compactions };
}

function getCachedEntryMtimeMs(cachedEntry) {
  if (!cachedEntry || typeof cachedEntry !== 'object') return 0;
  if (typeof cachedEntry.mtimeMs === 'number' && cachedEntry.mtimeMs > 0) return cachedEntry.mtimeMs;
  const reqs = cachedEntry.requests;
  if (Array.isArray(reqs) && reqs.length > 0) {
    let maxTs = 0;
    for (let i = 0; i < reqs.length; i++) {
      const ts = reqs[i]?.timestampMs || 0;
      if (ts > maxTs) maxTs = ts;
    }
    if (maxTs > 0) return maxTs;
  }
  return 0;
}

function isTransientSqliteError(errOrMsg) {
  const msg = String(errOrMsg?.message || errOrMsg || '').toLowerCase();
  const code = String(errOrMsg?.code || '').toUpperCase();
  return (
    code === 'EBUSY' ||
    code === 'EPERM' ||
    code === 'EACCES' ||
    msg.includes('ebusy') ||
    msg.includes('eperm') ||
    msg.includes('eacces') ||
    msg.includes('busy') ||
    msg.includes('locked') ||
    msg.includes('unable to open database')
  );
}

function makeUniqueTmpPath(targetPath, tag = 'tmp') {
  return `${targetPath}.${tag}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}`;
}

function parseSingleAntigravityDb(dbPath, cascadeId, sigInfo, presentIds, cutoffMs) {
  if (sigInfo?.hasNonEmptyWal || hasNonEmptyWalFile(dbPath)) {
    return { __liveWal: true };
  }
  let opened;
  try {
    opened = openImmutableReadonlyDb(dbPath);
  } catch (err) {
    return isTransientSqliteError(err) ? { __openFailed: true } : null;
  }
  if (!opened || !opened.ok) {
    if (opened?.liveWal) return { __liveWal: true };
    if (opened?.openFailed && !String(opened.error || '').includes('not a regular file')) {
      return { __openFailed: true };
    }
    return null;
  }
  const db = opened.db;
  try {
    const tables = new Set(
      db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map((r) => r.name),
    );
    if (!tables.has('gen_metadata')) {
      if (hasNonEmptyWalFile(dbPath)) return { __liveWal: true };
      const post = captureFingerprint(dbPath);
      if (hasNonEmptyWalFile(dbPath)) return { __liveWal: true };
      if (!fingerprintsEqual(opened.pre, post)) return { __dirtyConflict: true };
      return { sig: sigInfo.sig, mtimeMs: sigInfo.mtimeMs, cachedAt: Date.now(), days: {}, hourly: {}, models: {}, requests: [], compactions: 0 };
    }

    let forkCutoff = -1;
    if (tables.has('parent_references')) {
      try {
        const refRows = db.prepare('SELECT data FROM parent_references ORDER BY rowid').all();
        for (const rr of refRows) {
          const parsed = parseParentReferenceBlob(rr.data);
          if (parsed && parsed.refCascadeId !== cascadeId && presentIds.has(parsed.refCascadeId)) {
            if (parsed.forkStepIdx > forkCutoff) forkCutoff = parsed.forkStepIdx;
          }
        }
      } catch {}
    }

    const genRows = db.prepare('SELECT idx, data FROM gen_metadata ORDER BY idx').all();
    const parsedGens = [];
    const uniqueStepIdxs = [];
    const seenStepIdx = new Set();

    for (const gr of genRows) {
      const g = parseGenMetadataRow(gr);
      if (!g) continue;
      if (g.maxStepIdx >= 0 && g.maxStepIdx <= forkCutoff) continue;
      const totalStepTok = g.inTok + g.outTok + g.cacheRead + g.cacheWrite;
      if (totalStepTok <= 0 && !(g.totDur > 0) && !g.errCode && !g.errMsg) continue;
      parsedGens.push(g);
      const sIdx = g.maxStepIdx >= 0 ? g.maxStepIdx : g.idx;
      if (sIdx >= 0 && !seenStepIdx.has(sIdx)) {
        seenStepIdx.add(sIdx);
        uniqueStepIdxs.push(sIdx);
      }
    }

    const { stepTimes, compactions } = readStepAnchorsAndCompactions(db, tables, forkCutoff, uniqueStepIdxs);
    if (hasNonEmptyWalFile(dbPath)) return { __liveWal: true };
    const post = captureFingerprint(dbPath);
    if (hasNonEmptyWalFile(dbPath)) return { __liveWal: true };
    if (!fingerprintsEqual(opened.pre, post)) return { __dirtyConflict: true };
    const finalized = finalizeParsedAntigravityDb({ cascadeId, sigInfo, cutoffMs, parsedGens, stepTimes, compactions });
    finalized.cachedAt = Date.now();
    return finalized;
  } catch (err) {
    if (hasNonEmptyWalFile(dbPath)) return { __liveWal: true };
    if (isTransientSqliteError(err)) return { __openFailed: true };
    return null;
  } finally {
    if (db) {
      try { db.close(); } catch {}
    }
  }
}

async function parseSingleAntigravityDbAsync(dbPath, cascadeId, sigInfo, presentIds, cutoffMs, lifecycle = null) {
  if (lifecycle?.aborted) return null;
  if (sigInfo?.hasNonEmptyWal || hasNonEmptyWalFile(dbPath)) {
    return { __liveWal: true };
  }
  let opened;
  try {
    opened = openImmutableReadonlyDb(dbPath);
  } catch (err) {
    return isTransientSqliteError(err) ? { __openFailed: true } : null;
  }
  if (!opened || !opened.ok) {
    if (opened?.liveWal) return { __liveWal: true };
    if (opened?.openFailed && !String(opened.error || '').includes('not a regular file')) {
      return { __openFailed: true };
    }
    return null;
  }
  const db = opened.db;
  try {
    const tables = new Set(
      db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map((r) => r.name),
    );
    if (!tables.has('gen_metadata')) {
      if (hasNonEmptyWalFile(dbPath)) return { __liveWal: true };
      const post = captureFingerprint(dbPath);
      if (hasNonEmptyWalFile(dbPath)) return { __liveWal: true };
      if (!fingerprintsEqual(opened.pre, post)) return { __dirtyConflict: true };
      return { sig: sigInfo.sig, mtimeMs: sigInfo.mtimeMs, cachedAt: Date.now(), days: {}, hourly: {}, models: {}, requests: [], compactions: 0 };
    }

    let forkCutoff = -1;
    if (tables.has('parent_references')) {
      try {
        const refRows = db.prepare('SELECT data FROM parent_references ORDER BY rowid').all();
        for (const rr of refRows) {
          const parsed = parseParentReferenceBlob(rr.data);
          if (parsed && parsed.refCascadeId !== cascadeId && presentIds.has(parsed.refCascadeId)) {
            if (parsed.forkStepIdx > forkCutoff) forkCutoff = parsed.forkStepIdx;
          }
        }
      } catch {}
    }

    const parsedGens = [];
    const uniqueStepIdxs = [];
    const seenStepIdx = new Set();

    const pageStmt = db.prepare('SELECT idx, data FROM gen_metadata WHERE idx > ? ORDER BY idx LIMIT 200');
    let lastIdx = -1;
    let sliceStart = Date.now();
    while (true) {
      if (lifecycle?.aborted) return null;
      const rows = pageStmt.all(lastIdx);
      if (!rows || rows.length === 0) break;
      const prevIdx = lastIdx;
      for (const gr of rows) {
        const rIdx = Number(gr.idx);
        if (Number.isFinite(rIdx) && rIdx > lastIdx) lastIdx = rIdx;
        const g = parseGenMetadataRow(gr);
        if (!g) continue;
        if (g.maxStepIdx >= 0 && g.maxStepIdx <= forkCutoff) continue;
        const totalStepTok = g.inTok + g.outTok + g.cacheRead + g.cacheWrite;
        if (totalStepTok <= 0 && !g.errCode && !g.errMsg) continue;
        parsedGens.push(g);
        const sIdx = g.maxStepIdx >= 0 ? g.maxStepIdx : g.idx;
        if (sIdx >= 0 && !seenStepIdx.has(sIdx)) {
          seenStepIdx.add(sIdx);
          uniqueStepIdxs.push(sIdx);
        }
      }
      if (rows.length < 200 || lastIdx === prevIdx) break;
      if (Date.now() - sliceStart >= 12) {
        await yieldEventLoop(2, lifecycle);
        if (lifecycle?.aborted) return null;
        sliceStart = Date.now();
      }
    }

    if (lifecycle?.aborted) return null;

    const { stepTimes, compactions } = readStepAnchorsAndCompactions(db, tables, forkCutoff, uniqueStepIdxs);
    if (hasNonEmptyWalFile(dbPath)) return { __liveWal: true };
    const post = captureFingerprint(dbPath);
    if (hasNonEmptyWalFile(dbPath)) return { __liveWal: true };
    if (!fingerprintsEqual(opened.pre, post)) return { __dirtyConflict: true };
    const finalized = finalizeParsedAntigravityDb({ cascadeId, sigInfo, cutoffMs, parsedGens, stepTimes, compactions });
    finalized.cachedAt = Date.now();
    return finalized;
  } catch (err) {
    if (hasNonEmptyWalFile(dbPath)) return { __liveWal: true };
    if (isTransientSqliteError(err)) return { __openFailed: true };
    return null;
  } finally {
    if (db) {
      try { db.close(); } catch {}
    }
  }
}

function loadDiskCache(cacheFile) {
  if (!cacheFile) return { schema: CACHE_SCHEMA_VER, entries: {} };
  const mem = _memoryCacheByFile.get(cacheFile);
  if (mem) return mem;
  try {
    if (fs.existsSync(cacheFile)) {
      const parsed = JSON.parse(fs.readFileSync(cacheFile, 'utf8'));
      if (parsed && parsed.schema === CACHE_SCHEMA_VER && parsed.entries && typeof parsed.entries === 'object') {
        _memoryCacheByFile.set(cacheFile, parsed);
        return parsed;
      }
    }
  } catch {}
  const fresh = { schema: CACHE_SCHEMA_VER, entries: {} };
  _memoryCacheByFile.set(cacheFile, fresh);
  return fresh;
}

async function loadDiskCacheAsync(cacheFile) {
  if (!cacheFile) return { schema: CACHE_SCHEMA_VER, entries: {} };
  const mem = _memoryCacheByFile.get(cacheFile);
  if (mem) return mem;
  if (_diskLoadPromises.has(cacheFile)) return _diskLoadPromises.get(cacheFile);
  const p = (async () => {
    try {
      const raw = await fs.promises.readFile(cacheFile, 'utf8');
      const parsed = JSON.parse(raw);
      if (parsed && parsed.schema === CACHE_SCHEMA_VER && parsed.entries && typeof parsed.entries === 'object') {
        if (!_memoryCacheByFile.has(cacheFile)) {
          _memoryCacheByFile.set(cacheFile, parsed);
        }
        return _memoryCacheByFile.get(cacheFile);
      }
    } catch {}
    if (!_memoryCacheByFile.has(cacheFile)) {
      _memoryCacheByFile.set(cacheFile, { schema: CACHE_SCHEMA_VER, entries: {} });
    }
    return _memoryCacheByFile.get(cacheFile);
  })().finally(() => {
    _diskLoadPromises.delete(cacheFile);
  });
  _diskLoadPromises.set(cacheFile, p);
  return p;
}

function saveDiskCache(cacheFile, cacheObj) {
  if (!cacheFile) return;
  const tmp = makeUniqueTmpPath(cacheFile, 'tmp.sync');
  try {
    fs.mkdirSync(path.dirname(cacheFile), { recursive: true });
    fs.writeFileSync(tmp, JSON.stringify(cacheObj), 'utf8');
    fs.renameSync(tmp, cacheFile);
  } catch {
    try { fs.unlinkSync(tmp); } catch {}
  }
}

function saveDiskCacheAsync(cacheFile, cacheObj, lifecycle = null, delayMs = 350) {
  if (!cacheFile || lifecycle?.aborted) return;
  if (_diskSaveTimers.has(cacheFile)) return;
  const timer = setTimeout(() => {
    _diskSaveTimers.delete(cacheFile);
    if (lifecycle?.timers) lifecycle.timers.delete(timer);
    if (lifecycle?.aborted) return;
    let payload = '';
    try {
      payload = JSON.stringify(cacheObj);
    } catch {
      return;
    }
    const dir = path.dirname(cacheFile);
    const tmp = makeUniqueTmpPath(cacheFile, 'tmp.async');
    const p = fs.promises.mkdir(dir, { recursive: true })
      .then(() => (lifecycle?.aborted ? null : fs.promises.writeFile(tmp, payload, 'utf8')))
      .then(() => {
        if (lifecycle?.aborted) return fs.promises.unlink(tmp).catch(() => {});
        return fs.promises.rename(tmp, cacheFile);
      })
      .then(() => {
        if (lifecycle?.aborted) return;
        _summarySavedRev.delete(cacheFile);
        const latest = _latestSummaryPayload.get(cacheFile);
        if (latest && !lifecycle?.aborted) {
          saveSummaryCacheAsync(cacheFile, latest, _cacheRevision.get(cacheFile || '__mem__') || 0, lifecycle);
        }
      })
      .catch(() => fs.promises.unlink(tmp).catch(() => {}))
      .finally(() => {
        if (lifecycle?.activeTasks) lifecycle.activeTasks.delete(p);
      });
    if (lifecycle?.activeTasks) lifecycle.activeTasks.add(p);
  }, delayMs);
  if (typeof timer.unref === 'function') timer.unref();
  _diskSaveTimers.set(cacheFile, timer);
  if (lifecycle?.timers) lifecycle.timers.add(timer);
}

async function loadSummaryCacheAsync(cacheFile) {
  if (!cacheFile) return null;
  const summaryFile = `${cacheFile}.summary.json`;
  try {
    const [raw, cacheSt] = await Promise.all([
      fs.promises.readFile(summaryFile, 'utf8').catch(() => null),
      fs.promises.stat(cacheFile).catch(() => null),
    ]);
    if (!raw || !cacheSt) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      parsed.schema === CACHE_SCHEMA_VER &&
      parsed.cacheSize === cacheSt.size &&
      parsed.cacheMtimeMs === Math.trunc(cacheSt.mtimeMs) &&
      Array.isArray(parsed.days182)
    ) {
      return parsed;
    }
  } catch {}
  return null;
}

function saveSummaryCacheAsync(cacheFile, result, rev, lifecycle = null) {
  if (!cacheFile || lifecycle?.aborted || !result || !result.sourceStats?.totalDbs) return;
  _latestSummaryPayload.set(cacheFile, result);
  if (_summarySavedRev.get(cacheFile) === rev) return;
  _summarySavedRev.set(cacheFile, rev);
  const summaryFile = `${cacheFile}.summary.json`;
  const tmp = makeUniqueTmpPath(summaryFile, 'tmp.summary');
  const p = fs.promises.stat(cacheFile)
    .then((cacheSt) => {
      if (!cacheSt || lifecycle?.aborted) return null;
      const payload = JSON.stringify({
        schema: CACHE_SCHEMA_VER,
        cacheSize: cacheSt.size,
        cacheMtimeMs: Math.trunc(cacheSt.mtimeMs),
        days182: result.days182,
        hourlyMap: result.hourlyMap,
        modelMap: result.modelMap,
        recentRequests: result.recentRequests,
        compactionCount: result.compactionCount,
        totalDbs: result.sourceStats.totalDbs,
      });
      return fs.promises.mkdir(path.dirname(summaryFile), { recursive: true })
        .then(() => (lifecycle?.aborted ? null : fs.promises.writeFile(tmp, payload, 'utf8')))
        .then(() => {
          if (lifecycle?.aborted) return fs.promises.unlink(tmp).catch(() => {});
          return fs.promises.rename(tmp, summaryFile);
        });
    })
    .catch(() => fs.promises.unlink(tmp).catch(() => {}))
    .finally(() => {
      if (lifecycle?.activeTasks) lifecycle.activeTasks.delete(p);
    });
  if (lifecycle?.activeTasks) lifecycle.activeTasks.add(p);
}

const _bgScanRunning = new Set();
const _bgReconcileRunning = new Set();

function scheduleBackgroundCacheWarm(convDir, cacheFile, pendingItems, presentIds, cutoffMs, lifecycle = null) {
  const key = `${convDir}|${cacheFile}`;
  if (!cacheFile || lifecycle?.aborted || _bgScanRunning.has(key)) return;
  if (!pendingItems.length) {
    const dc = _dirWorklistCache.get(convDir);
    if (dc) dc.reconciled = true;
    bumpCacheRev(cacheFile);
    _scanSnapshotCache.delete(key);
    return;
  }
  _bgScanRunning.add(key);

  const task = (async () => {
    try {
      const cache = await loadDiskCacheAsync(cacheFile);
      let cursor = 0;
      let dirty = false;
      let processedSinceSave = 0;
      let lastSnapFlushAt = Date.now();

      while (cursor < pendingItems.length) {
        if (lifecycle?.aborted) return;
        const batchStart = Date.now();
        while (cursor < pendingItems.length) {
          if (lifecycle?.aborted) return;
          const item = pendingItems[cursor++];
          const existing = cache.entries[item.id];
          if (existing && existing.sig === item.sigInfo.sig) {
            // already cached
          } else if (_failedDbSigs.get(`${cacheFile}|${item.id}`) === item.sigInfo.sig) {
            // previously failed with unchanged sig
          } else {
            const parsed = await parseSingleAntigravityDbAsync(
              item.dbPath,
              item.id,
              item.sigInfo,
              presentIds,
              cutoffMs,
              lifecycle,
            );
            if (lifecycle?.aborted) return;
            if (parsed && !parsed.__liveWal && !parsed.__dirtyConflict && !parsed.__openFailed) {
              cache.entries[item.id] = parsed;
              _failedDbSigs.delete(`${cacheFile}|${item.id}`);
              dirty = true;
              processedSinceSave += 1;
            } else if (!parsed) {
              _failedDbSigs.set(`${cacheFile}|${item.id}`, item.sigInfo.sig);
            }
          }
          if (Date.now() - batchStart >= 25) break;
        }

        const now = Date.now();
        if (cursor >= pendingItems.length) {
          const dc = _dirWorklistCache.get(convDir);
          if (dc) dc.reconciled = true;
          if (dirty) {
            if (typeof lifecycle?.onReconcileWarmComplete === 'function') {
              await lifecycle.onReconcileWarmComplete(() => {
                bumpCacheRev(cacheFile);
                _scanSnapshotCache.delete(key);
              });
            } else {
              bumpCacheRev(cacheFile);
              _scanSnapshotCache.delete(key);
            }
            saveDiskCacheAsync(cacheFile, cache, lifecycle, 800);
            dirty = false;
            processedSinceSave = 0;
          } else {
            const snap = _scanSnapshotCache.get(key);
            if (snap?.result?.sourceStats?.scanning) {
              _scanSnapshotCache.delete(key);
            }
            lifecycle?.onReconcileClean?.();
          }
        } else {
          if (dirty && (now - lastSnapFlushAt >= 2500)) {
            bumpCacheRev(cacheFile);
            _scanSnapshotCache.delete(key);
            lastSnapFlushAt = now;
          }
          if (dirty && processedSinceSave >= DISK_SAVE_BATCH_INTERVAL) {
            saveDiskCacheAsync(cacheFile, cache, lifecycle, 600);
            dirty = false;
            processedSinceSave = 0;
          }
          await yieldEventLoop(60, lifecycle);
        }
      }
    } finally {
      _bgScanRunning.delete(key);
      if (lifecycle?.activeTasks) lifecycle.activeTasks.delete(task);
    }
  })();
  if (lifecycle?.activeTasks) lifecycle.activeTasks.add(task);
}

async function reconcileDirAsync(convDir, cacheFile, {
  maxDays = 182,
  maxScanFiles = 1500,
  referenceDate = new Date(),
  lifecycle = null,
} = {}) {
  const key = `${convDir}|${cacheFile}`;
  if (lifecycle?.aborted || _bgReconcileRunning.has(key)) return { skipped: true, dirtyCount: 0, pruned: false };
  _bgReconcileRunning.add(key);
  try {
    const dirStat = await fs.promises.stat(convDir).catch(() => null);
    if (!dirStat || !dirStat.isDirectory() || lifecycle?.aborted) return { skipped: true, dirtyCount: 0, pruned: false };

    const existingDirCache = _dirWorklistCache.get(convDir);
    if (
      existingDirCache &&
      existingDirCache.reconciled === true &&
      existingDirCache.maxDays === maxDays &&
      existingDirCache.maxScanFiles === maxScanFiles &&
      existingDirCache.dirMtimeMs === dirStat.mtimeMs &&
      (Date.now() - existingDirCache.checkedAt) < DIR_STAT_TTL_MS
    ) {
      return { skipped: true, dirtyCount: 0, pruned: false };
    }

    const allNames = await fs.promises.readdir(convDir).catch(() => null);
    if (!allNames || lifecycle?.aborted) return { skipped: true, dirtyCount: 0, pruned: false };

    // Overlap loading disk cache JSON with directory stat batches
    const cachePromise = loadDiskCacheAsync(cacheFile);

    const filenames = [];
    const walSet = new Set();
    for (const name of allNames) {
      if (UUID_DB_RE.test(name)) filenames.push(name);
      else if (name.endsWith('.db-wal')) walSet.add(name);
    }
    const presentIds = new Set(filenames.map((f) => f.slice(0, -3)));
    const cutoffMs = referenceDate.getTime() - maxDays * 86400000;
    const candidates = [];

    const BATCH = 24;
    for (let i = 0; i < filenames.length; i += BATCH) {
      if (lifecycle?.aborted) return { skipped: true, dirtyCount: 0, pruned: false };
      const chunk = filenames.slice(i, i + BATCH);
      const sigs = await Promise.all(
        chunk.map((f) => getDbFileSigAsync(path.join(convDir, f), walSet.has(`${f}-wal`))),
      );
      if (lifecycle?.aborted) return { skipped: true, dirtyCount: 0, pruned: false };
      for (let j = 0; j < chunk.length; j++) {
        const sigInfo = sigs[j];
        if (!sigInfo || sigInfo.mtimeMs < cutoffMs) continue;
        const f = chunk[j];
        candidates.push({ id: f.slice(0, -3), dbPath: path.join(convDir, f), sigInfo });
      }
    }

    if (lifecycle?.aborted) return { skipped: true, dirtyCount: 0, pruned: false };
    candidates.sort((a, b) => b.sigInfo.mtimeMs - a.sigInfo.mtimeMs);
    const worklist = candidates.slice(0, maxScanFiles);

    const cache = await cachePromise;
    if (lifecycle?.aborted) return { skipped: true, dirtyCount: 0, pruned: false };

    let pruned = false;
    for (const cachedId of Object.keys(cache.entries)) {
      if (!presentIds.has(cachedId)) {
        delete cache.entries[cachedId];
        pruned = true;
      }
    }

    const dirtyItems = [];
    for (const item of worklist) {
      const existing = cache.entries[item.id];
      if (existing && existing.sig === item.sigInfo.sig) continue;
      if (_failedDbSigs.get(`${cacheFile}|${item.id}`) === item.sigInfo.sig) continue;
      dirtyItems.push(item);
    }

    const wasReconciled = Boolean(_dirWorklistCache.get(convDir)?.reconciled);
    _dirWorklistCache.set(convDir, {
      dirMtimeMs: dirStat.mtimeMs,
      checkedAt: Date.now(),
      worklist,
      presentIds,
      reconciled: dirtyItems.length === 0,
      maxDays,
      maxScanFiles,
    });

    if (pruned && cacheFile) {
      saveDiskCacheAsync(cacheFile, cache, lifecycle);
    }
    if (pruned) {
      bumpCacheRev(cacheFile);
      _scanSnapshotCache.delete(key);
    } else if (dirtyItems.length === 0) {
      const snap = _scanSnapshotCache.get(key);
      if (snap?.result?.sourceStats?.scanning || !wasReconciled) {
        _scanSnapshotCache.delete(key);
      }
      lifecycle?.onReconcileClean?.();
    }

    if (dirtyItems.length > 0 && cacheFile && !lifecycle?.aborted) {
      scheduleBackgroundCacheWarm(convDir, cacheFile, dirtyItems, presentIds, cutoffMs, lifecycle);
    } else if (dirtyItems.length === 0 && !lifecycle?.aborted) {
      await lifecycle?.onReconcileReady?.();
    }
    return { skipped: false, dirtyCount: dirtyItems.length, pruned };
  } finally {
    _bgReconcileRunning.delete(key);
  }
}

async function prewarmUsageCache({ agConvDir, cacheFile, lifecycle = null } = {}) {
  if (!agConvDir || lifecycle?.aborted) return;
  if (cacheFile) {
    const summary = await loadSummaryCacheAsync(cacheFile);
    if (lifecycle?.aborted) return;
    if (summary) {
      lifecycle?.onSummaryLoaded?.(summary);
    }
    await loadDiskCacheAsync(cacheFile);
    if (lifecycle?.aborted) return;
    await lifecycle?.onDiskCacheReady?.();
    if (lifecycle?.aborted) return;
  }
  await reconcileDirAsync(agConvDir, cacheFile, {
    maxDays: 182,
    maxScanFiles: 1500,
    referenceDate: new Date(),
    lifecycle,
  });
}

/**
 * 增量只读扫描 Antigravity 真实对话 SQLite 库（?mode=ro / immutable=1，文件指纹缓存 + 预算限流防阻塞）
 */
export function scanAntigravityConversationDbs(convDir, {
  cacheFile = '',
  maxDays = 182,
  referenceDate = new Date(),
  maxScanFiles = 1500,
  syncParseBudgetMs = 0, // >0 时首屏仅在预算内同步解析最新库，剩余交后台异步补齐
  forceRefresh = false,
  skipSnapshot = false,
  lifecycle = null,
} = {}) {
  const t0 = Date.now();
  if (forceRefresh) {
    _failedDbSigs.clear();
  }
  const snapKey = `${convDir}|${cacheFile}`;
  const curRev = _cacheRevision.get(cacheFile || '__mem__') || 0;
  if (syncParseBudgetMs > 0 && !forceRefresh && !skipSnapshot) {
    const snap = _scanSnapshotCache.get(snapKey);
    if (snap && snap.rev === curRev && (t0 - snap.ts) < SCAN_SNAPSHOT_TTL_MS) {
      return snap.result;
    }
  }
  const empty = {
    days182: [],
    hourlyMap: Object.create(null),
    modelMap: Object.create(null),
    recentRequests: [],
    compactionCount: 0,
    sourceStats: { totalDbs: 0, parsedDbs: 0, cachedDbs: 0, failedDbs: 0, remainingDbs: 0, scanning: false, scanMs: 0, sourceDir: convDir || '' },
  };
  if (!convDir) return empty;
  const dirSt = fs.statSync(convDir, { throwIfNoEntry: false });
  if (!dirSt || !dirSt.isDirectory()) return empty;

  const cutoffMs = referenceDate.getTime() - maxDays * 86400000;
  const cache = loadDiskCache(cacheFile);
  const hasExistingCache = Object.keys(cache.entries).length > 0;

  let worklist;
  let presentIds;
  let reconciled = true;
  let needBgReconcile = false;

  const dirCache = (syncParseBudgetMs > 0 && !forceRefresh) ? _dirWorklistCache.get(convDir) : null;
  if (
    dirCache &&
    dirCache.maxDays === maxDays &&
    dirCache.maxScanFiles === maxScanFiles &&
    dirCache.dirMtimeMs === dirSt.mtimeMs &&
    (t0 - dirCache.checkedAt) < DIR_STAT_TTL_MS
  ) {
    worklist = dirCache.worklist;
    presentIds = dirCache.presentIds;
    reconciled = dirCache.reconciled;
  } else {
    let allNames;
    try {
      allNames = fs.readdirSync(convDir);
    } catch {
      return empty;
    }
    const filenames = [];
    const walSet = new Set();
    for (const name of allNames) {
      if (UUID_DB_RE.test(name)) filenames.push(name);
      else if (name.endsWith('.db-wal')) walSet.add(name);
    }
    presentIds = new Set(filenames.map((f) => f.slice(0, -3)));

    if (syncParseBudgetMs > 0 && !forceRefresh && hasExistingCache) {
      const statDeadline = Date.now() + 25;
      const uncachedCandidates = [];
      const cachedCandidates = [];
      for (const f of filenames) {
        const id = f.slice(0, -3);
        const dbPath = path.join(convDir, f);
        const cachedEntry = cache.entries[id];
        if (cachedEntry) {
          const cachedMtime = getCachedEntryMtimeMs(cachedEntry);
          cachedCandidates.push({
            id,
            dbPath,
            sortMtimeMs: cachedMtime,
            sigInfo: { size: 0, mtimeMs: cachedMtime || referenceDate.getTime(), hasNonEmptyWal: false, sig: cachedEntry.sig },
          });
        } else if (Date.now() < statDeadline) {
          const sigInfo = getDbFileSig(dbPath, walSet.has(`${f}-wal`));
          if (sigInfo && sigInfo.mtimeMs >= cutoffMs) {
            uncachedCandidates.push({ id, dbPath, sigInfo });
          }
        }
      }
      uncachedCandidates.sort((a, b) => b.sigInfo.mtimeMs - a.sigInfo.mtimeMs);
      if (cachedCandidates.length > Math.max(0, maxScanFiles - uncachedCandidates.length)) {
        cachedCandidates.sort((a, b) => b.sortMtimeMs - a.sortMtimeMs);
      }
      worklist = [...uncachedCandidates, ...cachedCandidates].slice(0, maxScanFiles);
      needBgReconcile = Boolean(cacheFile);
      reconciled = !needBgReconcile;
    } else {
      const candidates = [];
      for (const f of filenames) {
        const dbPath = path.join(convDir, f);
        const sigInfo = getDbFileSig(dbPath, walSet.has(`${f}-wal`));
        if (!sigInfo || sigInfo.mtimeMs < cutoffMs) continue;
        candidates.push({ id: f.slice(0, -3), dbPath, sigInfo });
      }
      candidates.sort((a, b) => b.sigInfo.mtimeMs - a.sigInfo.mtimeMs);
      worklist = candidates.slice(0, maxScanFiles);
      reconciled = true;
    }

    if (syncParseBudgetMs > 0) {
      _dirWorklistCache.set(convDir, {
        dirMtimeMs: dirSt.mtimeMs,
        checkedAt: Date.now(),
        worklist,
        presentIds,
        reconciled,
        maxDays,
        maxScanFiles,
      });
    }
  }

  let parsedDbs = 0;
  let cachedDbs = 0;
  let failedDbs = 0;
  let waitingLiveWalDbs = 0;
  let staleLiveWalDbs = 0;
  let staleAsOf = 0;
  let cacheDirty = false;
  const deferredItems = [];

  const dayAgg = new Map();
  const hourlyMap = Object.create(null);
  const modelMap = Object.create(null);
  const allRecent = [];
  let minRecentKeepTs = -1;
  let compactionCount = 0;

  const LARGE_DB_BYTES = 8 * 1024 * 1024;

  for (const item of worklist) {
    let entry = cache.entries[item.id];
    const isLargeDirty = Boolean(item.sigInfo && item.sigInfo.size >= LARGE_DB_BYTES);
    if (item.sigInfo && item.sigInfo.hasNonEmptyWal) {
      // Strictly honor immutable=1 readonly policy: never open live WAL DB directly.
      if (entry) {
        staleLiveWalDbs += 1;
        const ts = Number(entry.cachedAt || entry.mtimeMs || 0);
        if (ts > staleAsOf) staleAsOf = ts;
      } else {
        waitingLiveWalDbs += 1;
        continue;
      }
    } else if (entry && entry.sig === item.sigInfo.sig) {
      cachedDbs += 1;
    } else if (_failedDbSigs.get(`${cacheFile}|${item.id}`) === item.sigInfo.sig) {
      failedDbs += 1;
      continue;
    } else if (
      syncParseBudgetMs > 0 && Boolean(cacheFile) && (
        (!forceRefresh && isLargeDirty)
        || (hasExistingCache && !forceRefresh && Boolean(entry))
        || (cachedDbs > 0 && (Date.now() - t0) >= syncParseBudgetMs)
        || (parsedDbs >= 2 && (Date.now() - t0) >= syncParseBudgetMs)
      )
    ) {
      deferredItems.push(item);
      if (!entry) continue;
      // Stale-while-revalidate: serve previous cached metrics for this DB immediately while background refreshes it
    } else {
      const parsed = parseSingleAntigravityDb(item.dbPath, item.id, item.sigInfo, presentIds, cutoffMs);
      if (parsed && parsed.__liveWal) {
        if (entry) {
          staleLiveWalDbs += 1;
          const ts = Number(entry.cachedAt || entry.mtimeMs || 0);
          if (ts > staleAsOf) staleAsOf = ts;
        } else {
          waitingLiveWalDbs += 1;
          continue;
        }
      } else if (parsed && parsed.__dirtyConflict) {
        if (entry) {
          staleLiveWalDbs += 1;
          const ts = Number(entry.cachedAt || entry.mtimeMs || 0);
          if (ts > staleAsOf) staleAsOf = ts;
        } else {
          waitingLiveWalDbs += 1;
          continue;
        }
      } else if (parsed && parsed.__openFailed) {
        if (entry) {
          staleLiveWalDbs += 1;
          const ts = Number(entry.cachedAt || entry.mtimeMs || 0);
          if (ts > staleAsOf) staleAsOf = ts;
        } else {
          failedDbs += 1;
          continue;
        }
      } else if (parsed) {
        entry = parsed;
        cache.entries[item.id] = entry;
        _failedDbSigs.delete(`${cacheFile}|${item.id}`);
        parsedDbs += 1;
        cacheDirty = true;
      } else {
        _failedDbSigs.set(`${cacheFile}|${item.id}`, item.sigInfo.sig);
        failedDbs += 1;
        continue;
      }
    }

    compactionCount += entry.compactions || 0;
    const daysObj = entry.days;
    if (daysObj) {
      for (const dayKey in daysObj) {
        const d = daysObj[dayKey];
        if (!d) continue;
        let dst = dayAgg.get(dayKey);
        if (!dst) {
          dst = {
            date: dayKey,
            tokensByFamily: { claude: 0, gemini: 0, gpt: 0, other: 0 },
            cacheRead: 0,
            promptTokens: 0,
            calls: 0,
            outTok: 0,
            streamSec: 0,
            ttftSum: 0,
            ttftCount: 0,
            errCount: 0,
            slowCount: 0,
          };
          dayAgg.set(dayKey, dst);
        }
        const fams = dst.tokensByFamily;
        fams.claude += d.claude || 0;
        fams.gemini += d.gemini || 0;
        fams.gpt += d.gpt || 0;
        fams.other += d.other || 0;
        dst.cacheRead += d.cacheRead || 0;
        dst.promptTokens += d.promptTokens || 0;
        dst.calls += d.calls || 0;
        dst.outTok += d.outTok || 0;
        dst.streamSec += d.streamSec || 0;
        dst.ttftSum += d.ttftSum || 0;
        dst.ttftCount += d.ttftCount || 0;
        dst.errCount += d.errCount || 0;
        dst.slowCount += d.slowCount || 0;
      }
    }
    const hourlyObj = entry.hourly;
    if (hourlyObj) {
      for (const hk in hourlyObj) {
        hourlyMap[hk] = (hourlyMap[hk] || 0) + hourlyObj[hk];
      }
    }
    const modelsObj = entry.models;
    if (modelsObj) {
      for (const mName in modelsObj) {
        const m = modelsObj[mName];
        if (!m) continue;
        let dstM = modelMap[mName];
        if (!dstM) {
          dstM = { model: mName, family: m.family || normalizeModelFamily(mName), totalTokens: 0, calls: 0, outTok: 0, streamSec: 0 };
          modelMap[mName] = dstM;
        }
        dstM.totalTokens += m.totalTokens || 0;
        dstM.calls += m.calls || 0;
        dstM.outTok += m.outTok || 0;
        dstM.streamSec += m.streamSec || 0;
      }
    }
    const reqs = entry.requests;
    if (Array.isArray(reqs) && reqs.length > 0) {
      for (let ri = 0; ri < reqs.length; ri++) {
        const req = reqs[ri];
        const ts = req?.timestampMs || 0;
        if (ts < cutoffMs || ts <= minRecentKeepTs) continue;
        allRecent.push(req);
      }
      if (allRecent.length >= MAX_RECENT_REQUESTS * 2) {
        allRecent.sort((a, b) => (b.timestampMs || 0) - (a.timestampMs || 0));
        allRecent.length = MAX_RECENT_REQUESTS;
        minRecentKeepTs = allRecent[MAX_RECENT_REQUESTS - 1]?.timestampMs || 0;
      }
    }
  }

  // Prune stale deleted DB ids from cache
  for (const cachedId of Object.keys(cache.entries)) {
    if (!presentIds.has(cachedId)) {
      delete cache.entries[cachedId];
      cacheDirty = true;
    }
  }
  if (cacheDirty && cacheFile) {
    bumpCacheRev(cacheFile);
    if (syncParseBudgetMs > 0) saveDiskCacheAsync(cacheFile, cache, lifecycle);
    else saveDiskCache(cacheFile, cache);
  }
  if (needBgReconcile && cacheFile && !lifecycle?.aborted) {
    const rt = setTimeout(() => {
      if (lifecycle?.timers) lifecycle.timers.delete(rt);
      if (!lifecycle?.aborted) {
        const rp = reconcileDirAsync(convDir, cacheFile, { maxDays, maxScanFiles, referenceDate, lifecycle })
          .catch(() => {})
          .finally(() => {
            if (lifecycle?.activeTasks) lifecycle.activeTasks.delete(rp);
          });
        if (lifecycle?.activeTasks) lifecycle.activeTasks.add(rp);
      }
    }, 10);
    if (typeof rt.unref === 'function') rt.unref();
    if (lifecycle?.timers) lifecycle.timers.add(rt);
  } else if (deferredItems.length > 0 && cacheFile && !lifecycle?.aborted) {
    reconciled = false;
    const dc = _dirWorklistCache.get(convDir);
    if (dc) dc.reconciled = false;
    scheduleBackgroundCacheWarm(convDir, cacheFile, deferredItems, presentIds, cutoffMs, lifecycle);
  }

  allRecent.sort((a, b) => (b.timestampMs || 0) - (a.timestampMs || 0));

  const waitingForData = waitingLiveWalDbs > 0 && parsedDbs === 0 && cachedDbs === 0 && staleLiveWalDbs === 0;
  const result = {
    days182: [...dayAgg.values()],
    hourlyMap,
    modelMap,
    recentRequests: allRecent.slice(0, MAX_RECENT_REQUESTS),
    compactionCount,
    sourceStats: {
      totalDbs: worklist.length,
      parsedDbs,
      cachedDbs,
      failedDbs,
      waitingLiveWalDbs,
      staleLiveWalDbs,
      staleAsOf,
      waitingForData,
      waitingMessage: waitingForData ? '等待可用数据（会话库写入中，稍后自动刷新）' : '',
      remainingDbs: deferredItems.length,
      scanning: deferredItems.length > 0 || !reconciled,
      scanMs: Date.now() - t0,
      sourceDir: convDir,
    },
  };
  if (syncParseBudgetMs > 0) {
    const revNow = _cacheRevision.get(cacheFile || '__mem__') || 0;
    _scanSnapshotCache.set(snapKey, {
      ts: Date.now(),
      rev: revNow,
      result,
    });
    if (cacheFile && result.sourceStats.totalDbs > 0) {
      saveSummaryCacheAsync(cacheFile, result, revNow, lifecycle);
    }
  }
  return result;
}

export function computeStackedSeries(days182 = [], range = '14d', referenceDate = new Date()) {
  const byDate = new Map();
  for (const d of days182) {
    if (!d?.date) continue;
    byDate.set(d.date, d);
  }

  const buckets = [];
  if (range === '12m') {
    for (let i = 11; i >= 0; i--) {
      const dt = new Date(referenceDate.getFullYear(), referenceDate.getMonth() - i, 1);
      const ym = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
      const fam = { claude: 0, gemini: 0, gpt: 0, other: 0 };
      for (const [k, v] of byDate.entries()) {
        if (k.startsWith(ym)) {
          fam.claude += v.tokensByFamily?.claude || 0;
          fam.gemini += v.tokensByFamily?.gemini || 0;
          fam.gpt += v.tokensByFamily?.gpt || 0;
          fam.other += v.tokensByFamily?.other || 0;
        }
      }
      buckets.push({ key: ym, label: ym, families: fam, total: fam.claude + fam.gemini + fam.gpt + fam.other });
    }
    return buckets;
  }

  if (range === '12w') {
    for (let w = 11; w >= 0; w--) {
      const fam = { claude: 0, gemini: 0, gpt: 0, other: 0 };
      const endDt = shiftLocalCalendarDate(referenceDate, -w * 7);
      const key = localDateKeyFromDate(endDt);
      for (let d = 0; d < 7; d++) {
        const dt = shiftLocalCalendarDate(endDt, -d);
        const rec = byDate.get(localDateKeyFromDate(dt));
        if (rec) {
          fam.claude += rec.tokensByFamily?.claude || 0;
          fam.gemini += rec.tokensByFamily?.gemini || 0;
          fam.gpt += rec.tokensByFamily?.gpt || 0;
          fam.other += rec.tokensByFamily?.other || 0;
        }
      }
      buckets.push({ key, label: `W-${w}`, families: fam, total: fam.claude + fam.gemini + fam.gpt + fam.other });
    }
    return buckets;
  }

  if (range === 'today' || range === '24h') {
    const span = range === '24h' ? 2 : 1;
    for (let i = span - 1; i >= 0; i--) {
      const dt = shiftLocalCalendarDate(referenceDate, -i);
      const day = localDateKeyFromDate(dt);
      const rec = byDate.get(day);
      const fam = {
        claude: rec?.tokensByFamily?.claude || 0,
        gemini: rec?.tokensByFamily?.gemini || 0,
        gpt: rec?.tokensByFamily?.gpt || 0,
        other: rec?.tokensByFamily?.other || 0,
      };
      buckets.push({ key: day, label: day.slice(5), families: fam, total: fam.claude + fam.gemini + fam.gpt + fam.other });
    }
    return buckets;
  }

  const len = range === '182d' ? 182 : 14;
  for (let i = len - 1; i >= 0; i--) {
    const dt = shiftLocalCalendarDate(referenceDate, -i);
    const day = localDateKeyFromDate(dt);
    const rec = byDate.get(day);
    const fam = {
      claude: rec?.tokensByFamily?.claude || 0,
      gemini: rec?.tokensByFamily?.gemini || 0,
      gpt: rec?.tokensByFamily?.gpt || 0,
      other: rec?.tokensByFamily?.other || 0,
    };
    buckets.push({ key: day, label: day.slice(5), families: fam, total: fam.claude + fam.gemini + fam.gpt + fam.other });
  }
  return buckets;
}

function buildHeatmap26w(byDateMap, referenceDate) {
  const cells = [];
  let maxDay = 0;
  for (let i = 181; i >= 0; i--) {
    const dt = shiftLocalCalendarDate(referenceDate, -i);
    const key = localDateKeyFromDate(dt);
    const rec = byDateMap.get(key);
    const total = rec
      ? (rec.tokensByFamily.claude + rec.tokensByFamily.gemini + rec.tokensByFamily.gpt + rec.tokensByFamily.other)
      : 0;
    if (total > maxDay) maxDay = total;
    cells.push({ date: key, weekday: dt.getDay(), total, calls: rec?.calls || 0 });
  }
  for (const c of cells) {
    if (c.total <= 0 || maxDay <= 0) c.level = 0;
    else {
      const r = c.total / maxDay;
      c.level = r >= 0.72 ? 4 : r >= 0.42 ? 3 : r >= 0.16 ? 2 : 1;
    }
  }
  return cells;
}

function buildHourly7x24(hourlyMap = {}) {
  const matrix = Array.from({ length: 7 }, () => Array.from({ length: 24 }, () => 0));
  let maxVal = 0;
  for (const [k, v] of Object.entries(hourlyMap || {})) {
    const [dStr, hStr] = k.split(':');
    const d = Number(dStr);
    const h = Number(hStr);
    if (d >= 0 && d < 7 && h >= 0 && h < 24) {
      matrix[d][h] += Number(v || 0);
      if (matrix[d][h] > maxVal) maxVal = matrix[d][h];
    }
  }
  return { max: maxVal, matrix };
}

export function aggregateUsage({
  days182 = [],
  conversations = [],
  stackedRange = '14d',
  quotaSummary = null,
  referenceDate = new Date(),
  hourlyMap = null,
  modelMap = null,
  recentRequests = null,
  extraCompactions = 0,
  sourceStats = null,
} = {}) {
  const merged = dedupForksAndMergeSubagents(conversations);
  const dailyMap = new Map();
  const combinedHourly = Object.assign(Object.create(null), hourlyMap || {});
  const combinedModels = Object.create(null);
  for (const [k, m] of Object.entries(modelMap || {})) {
    combinedModels[k] = { ...m };
  }

  for (const row of days182) {
    if (!row?.date) continue;
    const prev = dailyMap.get(row.date);
    if (!prev) {
      dailyMap.set(row.date, {
        date: row.date,
        tokensByFamily: {
          claude: row.tokensByFamily?.claude || 0,
          gemini: row.tokensByFamily?.gemini || 0,
          gpt: row.tokensByFamily?.gpt || 0,
          other: row.tokensByFamily?.other || 0,
        },
        cacheRead: row.cacheRead || 0,
        promptTokens: row.promptTokens || 0,
        calls: row.calls || 0,
        outTok: row.outTok || 0,
        streamSec: row.streamSec || 0,
        ttftSum: row.ttftSum || 0,
        ttftCount: row.ttftCount || 0,
        errCount: row.errCount || 0,
        slowCount: row.slowCount || 0,
      });
    } else {
      prev.tokensByFamily.claude += row.tokensByFamily?.claude || 0;
      prev.tokensByFamily.gemini += row.tokensByFamily?.gemini || 0;
      prev.tokensByFamily.gpt += row.tokensByFamily?.gpt || 0;
      prev.tokensByFamily.other += row.tokensByFamily?.other || 0;
      prev.cacheRead += row.cacheRead || 0;
      prev.promptTokens += row.promptTokens || 0;
      prev.calls += row.calls || 0;
      prev.outTok += row.outTok || 0;
      prev.streamSec += row.streamSec || 0;
      prev.ttftSum += row.ttftSum || 0;
      prev.ttftCount += row.ttftCount || 0;
      prev.errCount += row.errCount || 0;
      prev.slowCount += row.slowCount || 0;
    }
  }

  for (const step of merged.steps) {
    if (!step || step.role === 'user') continue;
    const ts = step.timestampMs || referenceDate.getTime();
    const day = localDateKey(ts);
    if (!dailyMap.has(day)) {
      dailyMap.set(day, {
        date: day,
        tokensByFamily: { claude: 0, gemini: 0, gpt: 0, other: 0 },
        cacheRead: 0,
        promptTokens: 0,
        calls: 0,
        outTok: 0,
        streamSec: 0,
        ttftSum: 0,
        ttftCount: 0,
        errCount: 0,
        slowCount: 0,
      });
    }
    const entry = dailyMap.get(day);
    const fam = normalizeModelFamily(step.model);
    const tok = (step.inputTokens || 0) + (step.outputTokens || 0);
    entry.tokensByFamily[fam] += tok;
    entry.cacheRead += step.cacheReadTokens || 0;
    entry.promptTokens += (step.inputTokens || 0) + (step.cacheReadTokens || 0) + (step.cacheWriteTokens || 0);
    entry.calls += 1;
    entry.outTok += step.outputTokens || 0;
    entry.streamSec += step.streamSec || 0;
    if (step.ttftSec > 0) {
      entry.ttftSum += step.ttftSec;
      entry.ttftCount += 1;
    }
    const dt = new Date(ts);
    const hk = `${dt.getDay()}:${dt.getHours()}`;
    combinedHourly[hk] = (combinedHourly[hk] || 0) + tok;
    const bModel = baseModelName(step.model);
    if (!combinedModels[bModel]) {
      combinedModels[bModel] = { model: bModel, family: fam, totalTokens: 0, calls: 0, outTok: 0, streamSec: 0 };
    }
    combinedModels[bModel].totalTokens += tok;
    combinedModels[bModel].calls += 1;
    combinedModels[bModel].outTok += step.outputTokens || 0;
    combinedModels[bModel].streamSec += step.streamSec || 0;
  }

  const normalizedDays = [...dailyMap.values()].sort((a, b) => a.date.localeCompare(b.date)).slice(-182);
  let totalTokens = 0;
  let totalCacheRead = 0;
  let totalPromptTokens = 0;
  let totalCalls = 0;
  let totalOutTok = 0;
  let totalStreamSec = 0;
  let totalTtftSum = 0;
  let totalTtftCount = 0;
  let errorCalls = 0;
  let slowCalls = 0;
  const familyTotals = { claude: 0, gemini: 0, gpt: 0, other: 0 };

  for (const d of normalizedDays) {
    familyTotals.claude += d.tokensByFamily.claude;
    familyTotals.gemini += d.tokensByFamily.gemini;
    familyTotals.gpt += d.tokensByFamily.gpt;
    familyTotals.other += d.tokensByFamily.other;
    totalTokens += d.tokensByFamily.claude + d.tokensByFamily.gemini + d.tokensByFamily.gpt + d.tokensByFamily.other;
    totalCacheRead += d.cacheRead;
    totalPromptTokens += d.promptTokens;
    totalCalls += d.calls || 0;
    totalOutTok += d.outTok || 0;
    totalStreamSec += d.streamSec || 0;
    totalTtftSum += d.ttftSum || 0;
    totalTtftCount += d.ttftCount || 0;
    errorCalls += d.errCount || 0;
    slowCalls += d.slowCount || 0;
  }

  const todayKey = localDateKeyFromDate(referenceDate);
  const todayEntry = dailyMap.get(todayKey);
  const todayTokens = todayEntry
    ? todayEntry.tokensByFamily.claude + todayEntry.tokensByFamily.gemini + todayEntry.tokensByFamily.gpt + todayEntry.tokensByFamily.other
    : 0;
  const weekCutoff = localDateKeyFromDate(shiftLocalCalendarDate(referenceDate, -6));
  const weekTokens = normalizedDays
    .filter((d) => d.date >= weekCutoff)
    .reduce((acc, d) => acc + d.tokensByFamily.claude + d.tokensByFamily.gemini + d.tokensByFamily.gpt + d.tokensByFamily.other, 0);

  const cacheHitRate = totalPromptTokens > 0 ? Number(((totalCacheRead / totalPromptTokens) * 100).toFixed(1)) : 0;
  const avgSpeedTps = totalStreamSec > 0 ? Number((totalOutTok / totalStreamSec).toFixed(1)) : 0;
  const avgTtftSec = totalTtftCount > 0 ? Number((totalTtftSum / totalTtftCount).toFixed(2)) : 0;

  const topModels = Object.values(combinedModels)
    .filter((m) => m.totalTokens > 0 || m.calls > 0)
    .sort((a, b) => b.totalTokens - a.totalTokens || b.calls - a.calls)
    .slice(0, 10)
    .map((m) => ({
      model: m.model,
      family: m.family,
      totalTokens: m.totalTokens,
      calls: m.calls,
      sharePct: totalTokens > 0 ? Number(((m.totalTokens / totalTokens) * 100).toFixed(1)) : 0,
      avgSpeedTps: m.streamSec > 0 ? Number((m.outTok / m.streamSec).toFixed(1)) : 0,
    }));

  const normStats = sourceStats || { totalDbs: 0, parsedDbs: 0, cachedDbs: 0, failedDbs: 0, scanMs: 0, sourceDir: '' };
  const staleAsOf = normStats.staleAsOf || null;
  const waitingForData = Boolean(normStats.waitingForData);
  const waitingMessage = normStats.waitingMessage || (waitingForData ? '等待可用数据' : '');
  const dataStatus = normStats.dataStatus || (waitingForData ? 'waiting' : (staleAsOf ? 'stale' : 'available'));

  const normalizedRecent = Array.isArray(recentRequests)
    ? recentRequests.map((r) => {
        const ttftSec = Number(Math.max(0, Number(r.ttftSec ?? r.ttft ?? 0)).toFixed(2));
        const rawTot = Number(Math.max(0, Number(r.totalSec ?? r.totDur ?? 0)).toFixed(2));
        const genSec = Number(Math.max(0, Number(r.genSec ?? r.stream ?? Math.max(0, rawTot - ttftSec))).toFixed(2));
        const totalSec = Number(Math.max(rawTot, ttftSec + genSec).toFixed(2));
        const inTotal = Math.max(0, Number(r.inTok || 0)) + Math.max(0, Number(r.cacheRead || 0)) + Math.max(0, Number(r.cacheWrite || 0));
        const cacheHitPct = typeof r.cacheHitPct === 'number'
          ? r.cacheHitPct
          : (inTotal > 0 ? Number(((Math.max(0, Number(r.cacheRead || 0)) / inTotal) * 100).toFixed(1)) : 0);
        const ctxWindow = r.family === 'gemini' ? 1000000 : 200000;
        const contextPct = typeof r.contextPct === 'number'
          ? r.contextPct
          : (inTotal > 0 ? Number(Math.min(100, (inTotal / ctxWindow) * 100).toFixed(1)) : 0);
        return {
          ...r,
          ttftSec,
          genSec,
          totalSec,
          cacheHitPct,
          contextPct,
          highContext: contextPct >= 75,
        };
      })
    : [];
  const latencyWaterfall = computeLatencyWaterfall(normalizedRecent);

  return {
    historyDays: 182,
    range: stackedRange,
    days182: normalizedDays,
    stackedSeries: computeStackedSeries(normalizedDays, stackedRange, referenceDate),
    heatmap26w: buildHeatmap26w(dailyMap, referenceDate),
    hourly7x24: buildHourly7x24(combinedHourly),
    familyTotals,
    topModels,
    totalTokens,
    todayTokens,
    weekTokens,
    totalCalls,
    errorCalls,
    slowCalls,
    cacheHitRate,
    avgSpeedTps,
    avgTtftSec,
    compactionCount: (merged.totals.compactionCount || 0) + (extraCompactions || 0),
    subagentOutputTokens: merged.totals.subagentOutputTokens,
    dedupedTurns: merged.totals.userTurns,
    bookMetaphor: computeBookMetaphor(totalTokens),
    recentRequests: normalizedRecent,
    latencyWaterfall,
    sourceStats: normStats,
    dataStatus,
    staleAsOf,
    waitingForData,
    waitingMessage,
    quota: quotaSummary || { paceRatio: 0.5, weeklyExhausted: false, reset5hSec: 0 },
  };
}

export function computeLatencyWaterfall(recentRequests = []) {
  const list = Array.isArray(recentRequests) ? recentRequests.slice(0, 18) : [];
  if (list.length === 0) {
    return {
      count: 0,
      avgTtftSec: 0,
      avgGenSec: 0,
      p95TotalSec: 0,
      maxTotalSec: 0,
      sessionCacheHitPct: 0,
      avgStepCacheHitPct: 0,
      highContextSteps: 0,
      steps: [],
    };
  }
  let sumTtft = 0;
  let sumGen = 0;
  let sumStepCache = 0;
  let sumInTotal = 0;
  let sumCacheRead = 0;
  let highContextSteps = 0;
  let maxTotalSec = 0;
  const totals = [];

  for (const r of list) {
    const ttftSec = Math.max(0, Number(r.ttftSec ?? r.ttft ?? 0));
    const genSec = Math.max(0, Number(r.genSec ?? r.stream ?? Math.max(0, Number(r.totDur || 0) - ttftSec)));
    const totalSec = Math.max(Number(r.totalSec ?? r.totDur ?? 0), ttftSec + genSec);
    sumTtft += ttftSec;
    sumGen += genSec;
    totals.push(totalSec);
    if (totalSec > maxTotalSec) maxTotalSec = totalSec;

    const inTotal = Math.max(0, Number(r.inTok || 0)) + Math.max(0, Number(r.cacheRead || 0)) + Math.max(0, Number(r.cacheWrite || 0));
    const cacheRead = Math.max(0, Number(r.cacheRead || 0));
    sumInTotal += inTotal;
    sumCacheRead += cacheRead;
    const stepCache = typeof r.cacheHitPct === 'number'
      ? r.cacheHitPct
      : (inTotal > 0 ? (cacheRead / inTotal) * 100 : 0);
    sumStepCache += stepCache;
    if (r.highContext || Number(r.contextPct || 0) >= 75) highContextSteps += 1;
  }

  totals.sort((a, b) => a - b);
  const p95Idx = Math.min(totals.length - 1, Math.max(0, Math.ceil(totals.length * 0.95) - 1));
  const scaleMax = Math.max(maxTotalSec, 0.5);

  const steps = list.map((r, idx) => {
    const ttftSec = Number(Math.max(0, Number(r.ttftSec ?? r.ttft ?? 0)).toFixed(2));
    const genSec = Number(Math.max(0, Number(r.genSec ?? r.stream ?? Math.max(0, Number(r.totDur || 0) - ttftSec))).toFixed(2));
    const totalSec = Number(Math.max(Number(r.totalSec ?? r.totDur ?? 0), ttftSec + genSec).toFixed(2));
    const ttftBarPct = Number(Math.min(100, (ttftSec / scaleMax) * 100).toFixed(1));
    const genBarPct = Number(Math.min(100 - ttftBarPct, (genSec / scaleMax) * 100).toFixed(1));
    const inTotal = Math.max(0, Number(r.inTok || 0)) + Math.max(0, Number(r.cacheRead || 0)) + Math.max(0, Number(r.cacheWrite || 0));
    const cacheHitPct = typeof r.cacheHitPct === 'number'
      ? r.cacheHitPct
      : (inTotal > 0 ? Number(((Math.max(0, Number(r.cacheRead || 0)) / inTotal) * 100).toFixed(1)) : 0);
    const contextPct = Number(Math.max(0, Math.min(100, Number(r.contextPct || 0))).toFixed(1));
    return {
      index: idx + 1,
      id: String(r.id || `${r.cid || ''}:${idx + 1}`),
      cid: String(r.cid || ''),
      model: String(r.model || 'Unknown'),
      family: String(r.family || 'other'),
      ttftSec,
      genSec,
      totalSec,
      ttftBarPct,
      genBarPct,
      cacheHitPct,
      contextPct,
      highContext: contextPct >= 75,
      speedTps: Number(r.speedTps || 0),
      outTok: Number(r.outTok || 0),
      isSlow: Boolean(r.isSlow),
      hasErr: Boolean(r.errCode || r.errMsg),
    };
  });

  return {
    count: list.length,
    avgTtftSec: Number((sumTtft / list.length).toFixed(2)),
    avgGenSec: Number((sumGen / list.length).toFixed(2)),
    p95TotalSec: Number(totals[p95Idx].toFixed(2)),
    maxTotalSec: Number(maxTotalSec.toFixed(2)),
    sessionCacheHitPct: sumInTotal > 0 ? Number(((sumCacheRead / sumInTotal) * 100).toFixed(1)) : 0,
    avgStepCacheHitPct: Number((sumStepCache / list.length).toFixed(1)),
    highContextSteps,
    steps,
  };
}

export function buildQuotaExport(usage) {
  const u = usage || aggregateUsage();
  const families = Object.entries(u.familyTotals || {}).map(([family, tokens]) => ({
    family,
    tokens,
    sharePct: u.totalTokens > 0 ? Number(((tokens / u.totalTokens) * 100).toFixed(2)) : 0,
  }));
  return {
    version: '5.0.0',
    exportedAt: new Date().toISOString(),
    historyDays: u.historyDays || 182,
    totalTokens: u.totalTokens || 0,
    todayTokens: u.todayTokens || 0,
    weekTokens: u.weekTokens || 0,
    totalCalls: u.totalCalls || 0,
    cacheHitRate: u.cacheHitRate || 0,
    avgSpeedTps: u.avgSpeedTps || 0,
    avgTtftSec: u.avgTtftSec || 0,
    bookMetaphor: u.bookMetaphor,
    quota: u.quota,
    families,
    topModels: u.topModels || [],
    stackedSeries: u.stackedSeries || [],
  };
}

function isUnderTempDir(dirPath) {
  if (!dirPath) return false;
  const normDir = path.resolve(dirPath).toLowerCase();
  const normTmp = path.resolve(os.tmpdir()).toLowerCase();
  return normDir === normTmp || normDir.startsWith(`${normTmp}${path.sep}`);
}

function computePbAndVscdbSig(ctx) {
  const dirs = [ctx?.dataDir, ctx?.v5Dir].filter(Boolean);
  const parts = [];
  for (const dir of dirs) {
    const pbDir = path.join(dir, 'conversations');
    const pbDirSt = fs.statSync(pbDir, { throwIfNoEntry: false });
    if (pbDirSt && pbDirSt.isDirectory()) {
      let pbInfo = String(Math.trunc(pbDirSt.mtimeMs));
      try {
        const files = fs.readdirSync(pbDir).filter((f) => f.endsWith('.pb')).sort();
        for (const f of files) {
          const fst = fs.statSync(path.join(pbDir, f), { throwIfNoEntry: false });
          if (fst) pbInfo += `,${f}:${fst.size}:${Math.trunc(fst.mtimeMs)}`;
        }
      } catch {}
      parts.push(`pb:${pbInfo}`);
    } else {
      parts.push('pb:0');
    }
    const dbPath = path.join(dir, 'state.vscdb');
    const dbSt = fs.statSync(dbPath, { throwIfNoEntry: false });
    const wst = dbSt ? fs.statSync(`${dbPath}-wal`, { throwIfNoEntry: false }) : null;
    parts.push(
      dbSt
        ? `vsc:${dbSt.size}:${Math.trunc(dbSt.mtimeMs)}:${wst ? wst.size : 0}:${wst ? Math.trunc(wst.mtimeMs) : 0}`
        : 'vsc:0',
    );
  }
  return parts.join(';');
}

export function resolveDefaultAntigravityConversationsDir({
  env = process.env,
  home = os.homedir(),
  platform = process.platform,
  existsFn = fs.existsSync,
} = {}) {
  const e = env || {};
  const h = home || os.homedir();
  const stdDir = path.join(h, '.gemini', 'antigravity', 'conversations');
  let labDir = '';
  if (platform === 'darwin') {
    labDir = path.join(h, 'Library', 'Application Support', 'AGY Lab', 'gemini', 'agy-lab', 'conversations');
  } else if (platform === 'win32') {
    const appData = (e.APPDATA && String(e.APPDATA).trim()) || path.join(h, 'AppData', 'Roaming');
    labDir = path.join(appData, 'AGY Lab', 'gemini', 'agy-lab', 'conversations');
  }
  if (existsFn(stdDir)) return stdDir;
  if (labDir && existsFn(labDir)) return labDir;
  return stdDir;
}

async function scanLocalUsageSources(ctx, { forceRefresh = false, skipSnapshot = false, lifecycle = null } = {}) {
  const dirs = [ctx.dataDir, ctx.v5Dir].filter(Boolean);
  const conversations = [];
  const days182 = [];
  let hourlyMap = Object.create(null);
  let modelMap = Object.create(null);
  let recentRequests = [];
  let extraCompactions = 0;
  let sourceStats = null;
  let vscdbLiveWalSkipped = 0;
  let vscdbStaleAsOf = null;
  let vscdbWaiting = false;
  let vscdbReadCount = 0;
  let vscdbTotalCount = 0;
  const staleSources = [];
  const waitingSources = [];

  for (const dir of dirs) {
    if (!fs.existsSync(dir)) continue;
    const pbDir = path.join(dir, 'conversations');
    if (fs.existsSync(pbDir)) {
      try {
        for (const f of fs.readdirSync(pbDir)) {
          if (f.endsWith('.pb')) {
            const buf = fs.readFileSync(path.join(pbDir, f));
            conversations.push(extractConversationMetrics(buf));
          }
        }
      } catch {}
    }
    const dbPath = path.join(dir, 'state.vscdb');
    if (fs.existsSync(dbPath)) {
      vscdbTotalCount += 1;
      const absDb = path.resolve(dbPath);
      let res;
      try {
        res = await querySqliteReadonly(absDb, (db) => {
          try {
            const row = db.prepare("SELECT value FROM ItemTable WHERE key = 'dreamskin.usageHistory182'").get();
            return row?.value ? JSON.parse(row.value) : null;
          } catch {
            return null;
          }
        });
      } catch (err) {
        res = { ok: false, openFailed: true, error: err?.message || String(err) };
      }
      if (res.ok && Array.isArray(res.data)) {
        const asOf = res.snapshotAt || new Date().toISOString();
        _vscdbSourceSnapshots.set(absDb, { data: res.data, asOf });
        days182.push(...res.data);
        vscdbReadCount += 1;
      } else if (!res.ok) {
        vscdbLiveWalSkipped += 1;
        const cached = _vscdbSourceSnapshots.get(absDb)
          || (Array.isArray(res.data) ? { data: res.data, asOf: res.staleAsOf || new Date().toISOString() } : null);
        const failReason = res.liveWal ? 'live-wal' : (res.openFailed ? 'open-failed' : 'concurrent-change');
        if (cached && Array.isArray(cached.data)) {
          days182.push(...cached.data);
          vscdbReadCount += 1;
          vscdbStaleAsOf = vscdbStaleAsOf || cached.asOf;
          staleSources.push({ source: 'state.vscdb', path: absDb, asOf: cached.asOf, reason: failReason });
        } else {
          vscdbWaiting = true;
          waitingSources.push({ source: 'state.vscdb', path: absDb, reason: failReason });
        }
      }
    }
  }

  function mergeVscdbIntoStats(baseStats) {
    const mergedStats = {
      totalDbs: 0,
      parsedDbs: 0,
      cachedDbs: 0,
      failedDbs: 0,
      liveWalSkipped: 0,
      scanMs: 0,
      sourceDir: '',
      ...(baseStats || {}),
    };
    mergedStats.liveWalSkipped = (mergedStats.liveWalSkipped || 0) + vscdbLiveWalSkipped;
    const combinedStaleAsOf = mergedStats.staleAsOf || vscdbStaleAsOf || null;
    const hasAnyData = days182.length > 0 || conversations.length > 0 || (mergedStats.parsedDbs || 0) > 0 || (mergedStats.cachedDbs || 0) > 0 || vscdbReadCount > 0;
    const combinedWaiting = Boolean((mergedStats.waitingForData || vscdbWaiting) && !hasAnyData);
    mergedStats.staleAsOf = combinedStaleAsOf;
    mergedStats.waitingForData = combinedWaiting;
    mergedStats.waitingMessage = combinedWaiting ? (mergedStats.waitingMessage || '等待可用数据') : '';
    mergedStats.dataStatus = combinedWaiting ? 'waiting' : (combinedStaleAsOf ? 'stale' : 'available');
    if (staleSources.length > 0) mergedStats.staleSources = staleSources;
    if (waitingSources.length > 0) mergedStats.waitingSources = waitingSources;
    if (vscdbTotalCount > 0) mergedStats.vscdbCount = vscdbTotalCount;
    return mergedStats;
  }

  // Real Antigravity SQLite conversations directory (skipped automatically in isolated tmpdir tests unless explicit)
  const explicitAgDir = ctx.antigravityConversationsDir || process.env.DREAMSKIN_AG_CONVERSATIONS_DIR || '';
  const shouldScanHostAg = Boolean(explicitAgDir) || (!ctx.skipHostAntigravityScan && !isUnderTempDir(ctx.dataDir));
  const agConvDir = explicitAgDir || resolveDefaultAntigravityConversationsDir();
  if (shouldScanHostAg && fs.existsSync(agConvDir)) {
    const cacheFile = ctx.v5Dir ? path.join(ctx.v5Dir, 'usage-cache-v1.json') : '';
    const tAg0 = Date.now();
    if (cacheFile && !forceRefresh && !_memoryCacheByFile.has(cacheFile)) {
      const summary = await loadSummaryCacheAsync(cacheFile);
      if (summary) {
        if (!lifecycle?.aborted) {
          const rp = reconcileDirAsync(agConvDir, cacheFile, {
            maxDays: 182,
            maxScanFiles: 1500,
            referenceDate: new Date(),
            lifecycle,
          })
            .catch(() => {})
            .finally(() => {
              if (lifecycle?.activeTasks) lifecycle.activeTasks.delete(rp);
            });
          if (lifecycle?.activeTasks) lifecycle.activeTasks.add(rp);
        }
        days182.push(...summary.days182);
        hourlyMap = summary.hourlyMap || Object.create(null);
        modelMap = summary.modelMap || Object.create(null);
        recentRequests = Array.isArray(summary.recentRequests) ? summary.recentRequests : [];
        extraCompactions = summary.compactionCount || 0;
        sourceStats = mergeVscdbIntoStats({
          totalDbs: summary.totalDbs || 0,
          parsedDbs: 0,
          cachedDbs: summary.totalDbs || 0,
          failedDbs: 0,
          remainingDbs: 0,
          scanning: true,
          scanMs: Date.now() - tAg0,
          sourceDir: agConvDir,
        });
        return { conversations, days182, hourlyMap, modelMap, recentRequests, extraCompactions, sourceStats };
      }
    }
    if (cacheFile && !_memoryCacheByFile.has(cacheFile)) {
      await loadDiskCacheAsync(cacheFile);
    }
    const agRes = scanAntigravityConversationDbs(agConvDir, { cacheFile, maxDays: 182, syncParseBudgetMs: 45, forceRefresh, skipSnapshot, lifecycle });
    days182.push(...agRes.days182);
    hourlyMap = agRes.hourlyMap;
    modelMap = agRes.modelMap;
    recentRequests = agRes.recentRequests;
    extraCompactions = agRes.compactionCount;
    sourceStats = mergeVscdbIntoStats(agRes.sourceStats);
  }

  return { conversations, days182, hourlyMap, modelMap, recentRequests, extraCompactions, sourceStats: mergeVscdbIntoStats(sourceStats) };
}

export function registerRoutes(ctx) {
  if (!ctx || typeof ctx.addRoute !== 'function') return;

  const _aggregateCache = new Map();
  const _inFlightUsage = new Map();
  const AGGREGATE_CACHE_MAX = 16;

  const cacheFile = ctx.v5Dir ? path.join(ctx.v5Dir, 'usage-cache-v1.json') : '';
  const explicitAgDir = ctx.antigravityConversationsDir || process.env.DREAMSKIN_AG_CONVERSATIONS_DIR || '';
  const shouldScanHostAg = Boolean(explicitAgDir) || (!ctx.skipHostAntigravityScan && !isUnderTempDir(ctx.dataDir));
  const agConvDir = explicitAgDir || resolveDefaultAntigravityConversationsDir();

  function populateAggregateCacheFromSummary(range, summary, scanning = true) {
    if (!summary || lifecycle.aborted) return;
    const rev = _cacheRevision.get(cacheFile || '__mem__') || 0;
    const dateKey = localDateKey(Date.now());
    const pbAndVscdbSig = computePbAndVscdbSig(ctx);
    const storeKey = `${cacheFile}|${rev}|${range}|${dateKey}|${pbAndVscdbSig}`;
    if (_aggregateCache.has(storeKey)) return;
    const usage = aggregateUsage({
      days182: summary.days182,
      conversations: [],
      stackedRange: range,
      hourlyMap: summary.hourlyMap || Object.create(null),
      modelMap: summary.modelMap || Object.create(null),
      recentRequests: Array.isArray(summary.recentRequests) ? summary.recentRequests : [],
      extraCompactions: summary.compactionCount || 0,
      sourceStats: {
        totalDbs: summary.totalDbs || 0,
        parsedDbs: 0,
        cachedDbs: summary.totalDbs || 0,
        failedDbs: 0,
        remainingDbs: 0,
        scanning,
        scanMs: 0,
        sourceDir: agConvDir,
      },
    });
    if (_aggregateCache.size >= AGGREGATE_CACHE_MAX) {
      const oldestKey = _aggregateCache.keys().next().value;
      if (oldestKey !== undefined) _aggregateCache.delete(oldestKey);
    }
    _aggregateCache.set(storeKey, { ts: Date.now(), usage });
  }

  const lifecycle = {
    aborted: false,
    timers: new Set(),
    cancelWaiters: new Set(),
    activeTasks: new Set(),
    onSummaryLoaded(summary) {
      if (lifecycle.aborted || !summary) return;
      const store = ctx.getV5Store?.() || {};
      const sqliteCfg = store.global?.sqliteAnalytics ?? store.sqliteAnalytics ?? {};
      const defaultRange = sqliteCfg.defaultWindow || '14d';
      populateAggregateCacheFromSummary(defaultRange, summary, true);
      if (defaultRange !== '14d') {
        populateAggregateCacheFromSummary('14d', summary, true);
      }
    },
    async onDiskCacheReady() {
      if (lifecycle.aborted) return;
      const store = ctx.getV5Store?.() || {};
      const sqliteCfg = store.global?.sqliteAnalytics ?? store.sqliteAnalytics ?? {};
      const defaultRange = sqliteCfg.defaultWindow || '14d';
      await getOrComputeUsage(defaultRange, false);
      if (defaultRange !== '14d' && !lifecycle.aborted) {
        await getOrComputeUsage('14d', false);
      }
    },
    onReconcileClean() {
      for (const [k, v] of _aggregateCache.entries()) {
        if (v?.usage?.sourceStats?.scanning) {
          _aggregateCache.set(k, {
            ts: Date.now(),
            usage: {
              ...v.usage,
              sourceStats: { ...v.usage.sourceStats, scanning: false },
            },
          });
        }
      }
    },
    async onReconcileReady() {
      if (lifecycle.aborted) return;
      lifecycle.onReconcileClean();
      if (_aggregateCache.size === 0) {
        await lifecycle.onDiskCacheReady();
      }
    },
    async onReconcileWarmComplete(commitRevAndClearSnapshot) {
      if (lifecycle.aborted) return;
      const store = ctx.getV5Store?.() || {};
      const sqliteCfg = store.global?.sqliteAnalytics ?? store.sqliteAnalytics ?? {};
      const defaultRange = sqliteCfg.defaultWindow || '14d';
      const ranges = defaultRange === '14d' ? ['14d'] : [defaultRange, '14d'];
      const local = await scanLocalUsageSources(ctx, { forceRefresh: false, skipSnapshot: true, lifecycle });
      if (lifecycle.aborted) return;
      const prebuilt = ranges.map((r) => ({
        range: r,
        usage: aggregateUsage({
          days182: local.days182,
          conversations: local.conversations,
          stackedRange: r,
          hourlyMap: local.hourlyMap,
          modelMap: local.modelMap,
          recentRequests: local.recentRequests,
          extraCompactions: local.extraCompactions,
          sourceStats: local.sourceStats,
        }),
      }));
      if (lifecycle.aborted) return;
      commitRevAndClearSnapshot();
      const newRev = _cacheRevision.get(cacheFile || '__mem__') || 0;
      const dateKey = localDateKey(Date.now());
      const pbAndVscdbSig = computePbAndVscdbSig(ctx);
      const now = Date.now();
      for (const item of prebuilt) {
        const storeKey = `${cacheFile}|${newRev}|${item.range}|${dateKey}|${pbAndVscdbSig}`;
        if (_aggregateCache.size >= AGGREGATE_CACHE_MAX) {
          const oldestKey = _aggregateCache.keys().next().value;
          if (oldestKey !== undefined) _aggregateCache.delete(oldestKey);
        }
        _aggregateCache.set(storeKey, { ts: now, usage: item.usage });
      }
    },
  };

  if (typeof ctx.onClose === 'function') {
    ctx.onClose(async () => {
      lifecycle.aborted = true;
      for (const t of lifecycle.timers) clearTimeout(t);
      lifecycle.timers.clear();
      for (const resolveWait of lifecycle.cancelWaiters) {
        try { resolveWait(); } catch {}
      }
      lifecycle.cancelWaiters.clear();
      if (cacheFile) {
        const dt = _diskSaveTimers.get(cacheFile);
        if (dt) {
          clearTimeout(dt);
          _diskSaveTimers.delete(cacheFile);
        }
      }
      _aggregateCache.clear();
      _inFlightUsage.clear();
      for (const dir of [ctx.dataDir, ctx.v5Dir].filter(Boolean)) {
        try { closeReadonlyDb(path.join(dir, 'state.vscdb')); } catch {}
      }
      if (lifecycle.activeTasks.size > 0) {
        await Promise.allSettled([...lifecycle.activeTasks]);
      }
    });
  }

  async function getOrComputeUsage(range, forceRefresh) {
    const rev = _cacheRevision.get(cacheFile || '__mem__') || 0;
    const dateKey = localDateKey(Date.now());
    const pbAndVscdbSig = computePbAndVscdbSig(ctx);
    const cacheKey = `${cacheFile}|${rev}|${range}|${dateKey}|${pbAndVscdbSig}`;
    const now = Date.now();
    if (!forceRefresh) {
      const hit = _aggregateCache.get(cacheKey);
      if (hit && (now - hit.ts) < DIR_STAT_TTL_MS) {
        return hit.usage;
      }
    } else {
      _aggregateCache.clear();
    }

    const flightKey = forceRefresh ? `${cacheKey}|force` : cacheKey;
    if (_inFlightUsage.has(flightKey)) {
      return _inFlightUsage.get(flightKey);
    }

    const p = (async () => {
      const local = await scanLocalUsageSources(ctx, { forceRefresh, lifecycle });
      const usage = aggregateUsage({
        days182: local.days182,
        conversations: local.conversations,
        stackedRange: range,
        hourlyMap: local.hourlyMap,
        modelMap: local.modelMap,
        recentRequests: local.recentRequests,
        extraCompactions: local.extraCompactions,
        sourceStats: local.sourceStats,
      });

      const afterRev = _cacheRevision.get(cacheFile || '__mem__') || 0;
      const storeKey = `${cacheFile}|${afterRev}|${range}|${dateKey}|${pbAndVscdbSig}`;
      if (_aggregateCache.size >= AGGREGATE_CACHE_MAX) {
        const oldestKey = _aggregateCache.keys().next().value;
        if (oldestKey !== undefined) _aggregateCache.delete(oldestKey);
      }
      _aggregateCache.set(storeKey, { ts: Date.now(), usage });
      return usage;
    })().finally(() => {
      _inFlightUsage.delete(flightKey);
    });
    _inFlightUsage.set(flightKey, p);
    return p;
  }

  if (shouldScanHostAg && fs.existsSync(agConvDir)) {
    const t = setTimeout(() => {
      lifecycle.timers.delete(t);
      if (!lifecycle.aborted) {
        const wp = prewarmUsageCache({ agConvDir, cacheFile, lifecycle })
          .catch(() => {})
          .finally(() => {
            lifecycle.activeTasks.delete(wp);
          });
        lifecycle.activeTasks.add(wp);
      }
    }, 0);
    if (typeof t.unref === 'function') t.unref();
    lifecycle.timers.add(t);
  }

  ctx.addRoute('GET', '/api/analytics/usage', async (_req, _res, helpers) => {
    const store = ctx.getV5Store?.() || {};
    const sqliteCfg = store.global?.sqliteAnalytics ?? store.sqliteAnalytics ?? {};
    const range = helpers.url?.searchParams?.get('range') || sqliteCfg.defaultWindow || '14d';
    const forceRefresh = helpers.url?.searchParams?.get('refresh') === '1';
    const usage = await getOrComputeUsage(range, forceRefresh);
    helpers.sendJson(200, { ok: true, usage });
  });

  ctx.addRoute('GET', '/api/analytics/quota-export', async (_req, res, helpers) => {
    const store = ctx.getV5Store?.() || {};
    const sqliteCfg = store.global?.sqliteAnalytics ?? store.sqliteAnalytics ?? {};
    const range = helpers.url?.searchParams?.get('range') || sqliteCfg.defaultWindow || '14d';
    const forceRefresh = helpers.url?.searchParams?.get('refresh') === '1';
    const usage = await getOrComputeUsage(range, forceRefresh);
    const payload = buildQuotaExport(usage);
    if (helpers.url?.searchParams?.get('download') === '1' && res?.setHeader) {
      res.setHeader('Content-Disposition', 'attachment; filename="quota-export.json"');
    }
    helpers.sendJson(200, payload);
  });
}
