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
import { buildReadonlyUri, querySqliteReadonly } from './sqlite-readonly.mjs';

const UUID_DB_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.db$/i;
const CACHE_SCHEMA_VER = 1;
const SLOW_REQ_SEC = 15;
const MAX_RECENT_REQUESTS = 240;

const _memoryCacheByFile = new Map();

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

function localDateKey(ms) {
  const d = new Date(ms);
  const y = String(d.getFullYear()).padStart(4, '0');
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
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

function getDbFileSig(dbPath) {
  const st = fs.statSync(dbPath, { throwIfNoEntry: false });
  if (!st || !st.isFile()) return null;
  const wst = fs.statSync(`${dbPath}-wal`, { throwIfNoEntry: false });
  const walSize = wst && wst.isFile() ? wst.size : 0;
  const walMtime = wst && wst.isFile() ? Math.trunc(wst.mtimeMs) : 0;
  return {
    mtimeMs: Math.max(st.mtimeMs, walMtime),
    hasNonEmptyWal: walSize > 0,
    sig: `${st.size}:${Math.trunc(st.mtimeMs)}|${walSize}:${walMtime}`,
  };
}

function parseSingleAntigravityDb(dbPath, cascadeId, sigInfo, presentIds, cutoffMs) {
  const uri = buildReadonlyUri(dbPath, { immutable: !sigInfo.hasNonEmptyWal });
  let db = null;
  try {
    db = sigInfo.hasNonEmptyWal
      ? new DatabaseSync(dbPath, { readOnly: true, timeout: 150 })
      : new DatabaseSync(uri, { readOnly: true });

    const tables = new Set(
      db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map((r) => r.name),
    );
    if (!tables.has('gen_metadata')) {
      return { sig: sigInfo.sig, days: {}, hourly: {}, models: {}, requests: [], compactions: 0 };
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
      if (totalStepTok <= 0 && !g.errCode && !g.errMsg) continue;
      parsedGens.push(g);
      const sIdx = g.maxStepIdx >= 0 ? g.maxStepIdx : g.idx;
      if (sIdx >= 0 && !seenStepIdx.has(sIdx)) {
        seenStepIdx.add(sIdx);
        uniqueStepIdxs.push(sIdx);
      }
    }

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

      requests.push({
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
        totDur: Number(g.totDur.toFixed(2)),
        ttft: Number(g.ttft.toFixed(2)),
        stream: Number(g.stream.toFixed(2)),
        speedTps,
        errCode: g.errCode,
        errMsg: sanitizeErrorMsg(g.errMsg),
        isSlow,
      });
    }

    // Per-DB retain only last 24 recent requests to keep cache compact
    const trimmedReqs = requests.length > 24 ? requests.slice(-24) : requests;
    return { sig: sigInfo.sig, days, hourly, models, requests: trimmedReqs, compactions };
  } catch {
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

function saveDiskCache(cacheFile, cacheObj) {
  if (!cacheFile) return;
  try {
    fs.mkdirSync(path.dirname(cacheFile), { recursive: true });
    const tmp = `${cacheFile}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(cacheObj), 'utf8');
    fs.renameSync(tmp, cacheFile);
  } catch {}
}

const _bgScanRunning = new Set();

function scheduleBackgroundCacheWarm(convDir, cacheFile, pendingItems, presentIds, cutoffMs) {
  const key = `${convDir}|${cacheFile}`;
  if (!pendingItems.length || _bgScanRunning.has(key)) return;
  _bgScanRunning.add(key);
  const cache = loadDiskCache(cacheFile);
  let cursor = 0;
  let dirty = false;

  const stepBatch = () => {
    const end = Math.min(cursor + 20, pendingItems.length);
    for (; cursor < end; cursor++) {
      const item = pendingItems[cursor];
      const existing = cache.entries[item.id];
      if (existing && existing.sig === item.sigInfo.sig) continue;
      const parsed = parseSingleAntigravityDb(item.dbPath, item.id, item.sigInfo, presentIds, cutoffMs);
      if (parsed) {
        cache.entries[item.id] = parsed;
        dirty = true;
      }
    }
    if (cursor < pendingItems.length) {
      if (dirty && cursor % 80 === 0) {
        saveDiskCache(cacheFile, cache);
        dirty = false;
      }
      setImmediate(stepBatch);
    } else {
      if (dirty) saveDiskCache(cacheFile, cache);
      _bgScanRunning.delete(key);
    }
  };
  setImmediate(stepBatch);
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
} = {}) {
  const t0 = Date.now();
  const empty = {
    days182: [],
    hourlyMap: Object.create(null),
    modelMap: Object.create(null),
    recentRequests: [],
    compactionCount: 0,
    sourceStats: { totalDbs: 0, parsedDbs: 0, cachedDbs: 0, failedDbs: 0, remainingDbs: 0, scanning: false, scanMs: 0, sourceDir: convDir || '' },
  };
  if (!convDir || !fs.existsSync(convDir)) return empty;

  let filenames;
  try {
    filenames = fs.readdirSync(convDir).filter((f) => UUID_DB_RE.test(f));
  } catch {
    return empty;
  }

  const cutoffMs = referenceDate.getTime() - maxDays * 86400000;
  const presentIds = new Set(filenames.map((f) => f.slice(0, -3)));
  const candidates = [];
  for (const f of filenames) {
    const dbPath = path.join(convDir, f);
    const sigInfo = getDbFileSig(dbPath);
    if (!sigInfo || sigInfo.mtimeMs < cutoffMs) continue;
    candidates.push({ id: f.slice(0, -3), dbPath, sigInfo });
  }
  candidates.sort((a, b) => b.sigInfo.mtimeMs - a.sigInfo.mtimeMs);
  const worklist = candidates.slice(0, maxScanFiles);

  const cache = loadDiskCache(cacheFile);
  let parsedDbs = 0;
  let cachedDbs = 0;
  let failedDbs = 0;
  let cacheDirty = false;
  const deferredItems = [];

  const dayAgg = new Map();
  const hourlyMap = Object.create(null);
  const modelMap = Object.create(null);
  const allRecent = [];
  let compactionCount = 0;

  for (const item of worklist) {
    let entry = cache.entries[item.id];
    if (entry && entry.sig === item.sigInfo.sig) {
      cachedDbs += 1;
    } else if (syncParseBudgetMs > 0 && parsedDbs >= 4 && (Date.now() - t0) >= syncParseBudgetMs) {
      deferredItems.push(item);
      continue;
    } else {
      entry = parseSingleAntigravityDb(item.dbPath, item.id, item.sigInfo, presentIds, cutoffMs);
      if (entry) {
        cache.entries[item.id] = entry;
        parsedDbs += 1;
        cacheDirty = true;
      } else {
        failedDbs += 1;
        continue;
      }
    }

    compactionCount += entry.compactions || 0;
    for (const [dayKey, d] of Object.entries(entry.days || {})) {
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
      dst.tokensByFamily.claude += d.claude || 0;
      dst.tokensByFamily.gemini += d.gemini || 0;
      dst.tokensByFamily.gpt += d.gpt || 0;
      dst.tokensByFamily.other += d.other || 0;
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
    for (const [hk, val] of Object.entries(entry.hourly || {})) {
      hourlyMap[hk] = (hourlyMap[hk] || 0) + val;
    }
    for (const [mName, m] of Object.entries(entry.models || {})) {
      if (!modelMap[mName]) {
        modelMap[mName] = { model: mName, family: m.family || normalizeModelFamily(mName), totalTokens: 0, calls: 0, outTok: 0, streamSec: 0 };
      }
      modelMap[mName].totalTokens += m.totalTokens || 0;
      modelMap[mName].calls += m.calls || 0;
      modelMap[mName].outTok += m.outTok || 0;
      modelMap[mName].streamSec += m.streamSec || 0;
    }
    if (Array.isArray(entry.requests)) {
      for (const req of entry.requests) allRecent.push(req);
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
    saveDiskCache(cacheFile, cache);
  }
  if (deferredItems.length > 0 && cacheFile) {
    scheduleBackgroundCacheWarm(convDir, cacheFile, deferredItems, presentIds, cutoffMs);
  }

  allRecent.sort((a, b) => (b.timestampMs || 0) - (a.timestampMs || 0));

  return {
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
      remainingDbs: deferredItems.length,
      scanning: deferredItems.length > 0,
      scanMs: Date.now() - t0,
      sourceDir: convDir,
    },
  };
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
      const end = new Date(referenceDate.getTime() - w * 7 * 86400000);
      const key = localDateKey(end.getTime());
      for (let d = 0; d < 7; d++) {
        const dt = new Date(end.getTime() - d * 86400000);
        const rec = byDate.get(localDateKey(dt.getTime())) || byDate.get(isoDateKey(dt));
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

  const len = range === '182d' ? 182 : 14;
  for (let i = len - 1; i >= 0; i--) {
    const dt = new Date(referenceDate.getTime() - i * 86400000);
    const day = localDateKey(dt.getTime());
    const rec = byDate.get(day) || byDate.get(isoDateKey(dt));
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
    const dt = new Date(referenceDate.getTime() - i * 86400000);
    const key = localDateKey(dt.getTime());
    const rec = byDateMap.get(key) || byDateMap.get(isoDateKey(dt));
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
    const day = isoDateKey(new Date(ts));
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

  const todayKey = localDateKey(referenceDate.getTime());
  const todayIso = isoDateKey(referenceDate);
  const todayEntry = dailyMap.get(todayKey) || dailyMap.get(todayIso);
  const todayTokens = todayEntry
    ? todayEntry.tokensByFamily.claude + todayEntry.tokensByFamily.gemini + todayEntry.tokensByFamily.gpt + todayEntry.tokensByFamily.other
    : 0;
  const weekCutoff = localDateKey(referenceDate.getTime() - 6 * 86400000);
  const weekTokens = normalizedDays
    .filter((d) => d.date >= weekCutoff)
    .reduce((acc, d) => acc + d.tokensByFamily.claude + d.tokensByFamily.gemini + d.tokensByFamily.gpt + d.tokensByFamily.other, 0);

  const cacheHitRate = totalPromptTokens > 0 ? Number(((totalCacheRead / totalPromptTokens) * 100).toFixed(1)) : 0;
  const avgSpeedTps = totalStreamSec > 0 ? Number((totalOutTok / totalStreamSec).toFixed(1)) : 0;
  const avgTtftSec = totalTtftCount > 0 ? Number((totalTtftSum / totalTtftCount).toFixed(2)) : 0;

  const topModels = Object.values(combinedModels)
    .filter((m) => m.totalTokens > 0)
    .sort((a, b) => b.totalTokens - a.totalTokens)
    .slice(0, 10)
    .map((m) => ({
      model: m.model,
      family: m.family,
      totalTokens: m.totalTokens,
      calls: m.calls,
      sharePct: totalTokens > 0 ? Number(((m.totalTokens / totalTokens) * 100).toFixed(1)) : 0,
      avgSpeedTps: m.streamSec > 0 ? Number((m.outTok / m.streamSec).toFixed(1)) : 0,
    }));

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
    recentRequests: Array.isArray(recentRequests) ? recentRequests : [],
    sourceStats: sourceStats || { totalDbs: 0, parsedDbs: 0, cachedDbs: 0, failedDbs: 0, scanMs: 0, sourceDir: '' },
    quota: quotaSummary || { paceRatio: 0.5, weeklyExhausted: false, reset5hSec: 0 },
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

async function scanLocalUsageSources(ctx) {
  const dirs = [ctx.dataDir, ctx.v5Dir].filter(Boolean);
  const conversations = [];
  const days182 = [];
  let hourlyMap = Object.create(null);
  let modelMap = Object.create(null);
  let recentRequests = [];
  let extraCompactions = 0;
  let sourceStats = null;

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
      const res = await querySqliteReadonly(dbPath, (db) => {
        try {
          const row = db.prepare("SELECT value FROM ItemTable WHERE key = 'dreamskin.usageHistory182'").get();
          return row?.value ? JSON.parse(row.value) : null;
        } catch {
          return null;
        }
      });
      if (res.ok && Array.isArray(res.data)) {
        days182.push(...res.data);
      }
    }
  }

  // Real Antigravity SQLite conversations directory (skipped automatically in isolated tmpdir tests unless explicit)
  const explicitAgDir = ctx.antigravityConversationsDir || process.env.DREAMSKIN_AG_CONVERSATIONS_DIR || '';
  const shouldScanHostAg = Boolean(explicitAgDir) || (!ctx.skipHostAntigravityScan && !isUnderTempDir(ctx.dataDir));
  const agConvDir = explicitAgDir || path.join(os.homedir(), '.gemini', 'antigravity', 'conversations');
  if (shouldScanHostAg && fs.existsSync(agConvDir)) {
    const cacheFile = ctx.v5Dir ? path.join(ctx.v5Dir, 'usage-cache-v1.json') : '';
    const agRes = scanAntigravityConversationDbs(agConvDir, { cacheFile, maxDays: 182, syncParseBudgetMs: 900 });
    days182.push(...agRes.days182);
    hourlyMap = agRes.hourlyMap;
    modelMap = agRes.modelMap;
    recentRequests = agRes.recentRequests;
    extraCompactions = agRes.compactionCount;
    sourceStats = agRes.sourceStats;
  }

  return { conversations, days182, hourlyMap, modelMap, recentRequests, extraCompactions, sourceStats };
}

export function registerRoutes(ctx) {
  if (!ctx || typeof ctx.addRoute !== 'function') return;

  ctx.addRoute('GET', '/api/analytics/usage', async (_req, _res, helpers) => {
    const store = ctx.getV5Store?.() || {};
    const sqliteCfg = store.global?.sqliteAnalytics ?? store.sqliteAnalytics ?? {};
    const range = helpers.url?.searchParams?.get('range') || sqliteCfg.defaultWindow || '14d';
    const local = await scanLocalUsageSources(ctx);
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
    helpers.sendJson(200, { ok: true, usage });
  });

  ctx.addRoute('GET', '/api/analytics/quota-export', async (_req, res, helpers) => {
    const store = ctx.getV5Store?.() || {};
    const sqliteCfg = store.global?.sqliteAnalytics ?? store.sqliteAnalytics ?? {};
    const range = helpers.url?.searchParams?.get('range') || sqliteCfg.defaultWindow || '14d';
    const local = await scanLocalUsageSources(ctx);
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
    const payload = buildQuotaExport(usage);
    if (helpers.url?.searchParams?.get('download') === '1' && res?.setHeader) {
      res.setHeader('Content-Disposition', 'attachment; filename="quota-export.json"');
    }
    helpers.sendJson(200, payload);
  });
}
