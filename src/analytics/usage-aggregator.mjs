import fs from 'node:fs';
import path from 'node:path';
import { extractConversationMetrics, dedupForksAndMergeSubagents, normalizeModelFamily } from './ag-protobuf.mjs';
import { querySqliteReadonly } from './sqlite-readonly.mjs';

export function computeBookMetaphor(totalTokens) {
  const tokens = Math.max(0, Number(totalTokens || 0));
  const words = Math.round(tokens * 0.75);
  const pages = words > 0 ? Math.max(1, Math.round(words / 300)) : 0;
  const books = Number((pages / 250).toFixed(2));
  const readingHours = Number((words / 15000).toFixed(1));
  return {
    tokens,
    words,
    pages,
    books,
    readingHours,
    metaphorLabel: books >= 1
      ? `约合 ${books} 本标准书籍（${pages} 页 · ${words.toLocaleString('en-US')} 词）`
      : `约合 ${pages} 页文稿（${words.toLocaleString('en-US')} 词）`,
  };
}

function isoDateKey(date) {
  return date.toISOString().slice(0, 10);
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
      const dt = new Date(Date.UTC(referenceDate.getUTCFullYear(), referenceDate.getUTCMonth() - i, 1));
      const ym = dt.toISOString().slice(0, 7);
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
      const key = isoDateKey(end);
      for (let d = 0; d < 7; d++) {
        const day = isoDateKey(new Date(end.getTime() - d * 86400000));
        const rec = byDate.get(day);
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

  // Default 14d
  const len = range === '182d' ? 182 : 14;
  for (let i = len - 1; i >= 0; i--) {
    const day = isoDateKey(new Date(referenceDate.getTime() - i * 86400000));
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

export function aggregateUsage({
  days182 = [],
  conversations = [],
  stackedRange = '14d',
  quotaSummary = null,
  referenceDate = new Date(),
} = {}) {
  const merged = dedupForksAndMergeSubagents(conversations);
  const dailyMap = new Map();

  for (const row of days182) {
    if (!row?.date) continue;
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
    });
  }

  for (const step of merged.steps) {
    if (!step || step.role === 'user') continue;
    const day = step.timestampMs ? isoDateKey(new Date(step.timestampMs)) : isoDateKey(referenceDate);
    if (!dailyMap.has(day)) {
      dailyMap.set(day, {
        date: day,
        tokensByFamily: { claude: 0, gemini: 0, gpt: 0, other: 0 },
        cacheRead: 0,
        promptTokens: 0,
      });
    }
    const entry = dailyMap.get(day);
    const fam = normalizeModelFamily(step.model);
    const tok = (step.inputTokens || 0) + (step.outputTokens || 0);
    entry.tokensByFamily[fam] += tok;
    entry.cacheRead += step.cacheReadTokens || 0;
    entry.promptTokens += (step.inputTokens || 0) + (step.cacheReadTokens || 0) + (step.cacheWriteTokens || 0);
  }

  const normalizedDays = [...dailyMap.values()].sort((a, b) => a.date.localeCompare(b.date)).slice(-182);
  let totalTokens = 0;
  let totalCacheRead = 0;
  let totalPromptTokens = 0;
  const familyTotals = { claude: 0, gemini: 0, gpt: 0, other: 0 };

  for (const d of normalizedDays) {
    familyTotals.claude += d.tokensByFamily.claude;
    familyTotals.gemini += d.tokensByFamily.gemini;
    familyTotals.gpt += d.tokensByFamily.gpt;
    familyTotals.other += d.tokensByFamily.other;
    totalTokens += d.tokensByFamily.claude + d.tokensByFamily.gemini + d.tokensByFamily.gpt + d.tokensByFamily.other;
    totalCacheRead += d.cacheRead;
    totalPromptTokens += d.promptTokens;
  }

  const todayKey = isoDateKey(referenceDate);
  const todayEntry = dailyMap.get(todayKey);
  const todayTokens = todayEntry
    ? todayEntry.tokensByFamily.claude + todayEntry.tokensByFamily.gemini + todayEntry.tokensByFamily.gpt + todayEntry.tokensByFamily.other
    : 0;
  const weekCutoff = isoDateKey(new Date(referenceDate.getTime() - 6 * 86400000));
  const weekTokens = normalizedDays
    .filter((d) => d.date >= weekCutoff)
    .reduce((acc, d) => acc + d.tokensByFamily.claude + d.tokensByFamily.gemini + d.tokensByFamily.gpt + d.tokensByFamily.other, 0);

  const cacheHitRate = totalPromptTokens > 0 ? Number(((totalCacheRead / totalPromptTokens) * 100).toFixed(1)) : 0;

  return {
    historyDays: 182,
    range: stackedRange,
    days182: normalizedDays,
    stackedSeries: computeStackedSeries(normalizedDays, stackedRange, referenceDate),
    familyTotals,
    totalTokens,
    todayTokens,
    weekTokens,
    cacheHitRate,
    compactionCount: merged.totals.compactionCount,
    subagentOutputTokens: merged.totals.subagentOutputTokens,
    dedupedTurns: merged.totals.userTurns,
    bookMetaphor: computeBookMetaphor(totalTokens),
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
    cacheHitRate: u.cacheHitRate || 0,
    bookMetaphor: u.bookMetaphor,
    quota: u.quota,
    families,
    stackedSeries: u.stackedSeries || [],
  };
}

async function scanLocalUsageSources(ctx) {
  const dirs = [ctx.dataDir, ctx.v5Dir].filter(Boolean);
  const conversations = [];
  const days182 = [];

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
  return { conversations, days182 };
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
    });
    const payload = buildQuotaExport(usage);
    if (helpers.url?.searchParams?.get('download') === '1' && res?.setHeader) {
      res.setHeader('Content-Disposition', 'attachment; filename="quota-export.json"');
    }
    helpers.sendJson(200, payload);
  });
}
