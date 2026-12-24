import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { detectInstalledPluginConflicts } from '../src/core/conflicts.mjs';
import { startStudioDaemon } from '../src/studio-daemon.mjs';
import { createReadonlySqlitePool } from '../src/analytics/sqlite-readonly.mjs';
import { scanAntigravityConversationDbs } from '../src/analytics/usage-aggregator.mjs';
import { encodeVarint } from '../src/analytics/ag-protobuf.mjs';

function makeGenBlob(inTok, outTok) {
  const fVarint = (fn, val) => Buffer.concat([encodeVarint((fn << 3) | 0), encodeVarint(val)]);
  const fBytes = (fn, buf) => {
    const b = Buffer.isBuffer(buf) ? buf : Buffer.from(String(buf), 'utf8');
    return Buffer.concat([encodeVarint((fn << 3) | 2), encodeVarint(b.length), b]);
  };
  const usageBuf = Buffer.concat([fVarint(2, inTok), fVarint(3, outTok)]);
  const chatBuf = Buffer.concat([fBytes(4, usageBuf), fBytes(11, fVarint(1, 1)), fBytes(12, fVarint(1, 2)), fBytes(21, 'Gemini 4 Neon')]);
  return Buffer.concat([fBytes(1, chatBuf), fBytes(2, encodeVarint(1))]);
}

function makeStepMeta(tsSec) {
  const fVarint = (fn, val) => Buffer.concat([encodeVarint((fn << 3) | 0), encodeVarint(val)]);
  const fBytes = (fn, buf) => {
    const b = Buffer.isBuffer(buf) ? buf : Buffer.from(String(buf), 'utf8');
    return Buffer.concat([encodeVarint((fn << 3) | 2), encodeVarint(b.length), b]);
  };
  return fBytes(1, fVarint(1, tsSec));
}

test('Batch 2 (P0-3): conflict detection covers both standard & AGY Lab config dirs, and /wake yields instead of bypassing conflict', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-b2-p03-'));
  try {
    const stdDir = join(tmp, 'std-gemini-config');
    const labDir = join(tmp, 'agy-lab-config');
    mkdirSync(join(stdDir, 'plugins', 'obsidian-prism'), { recursive: true });
    mkdirSync(join(labDir, 'plugins', 'obsidian-prism'), { recursive: true });

    // Case 1: standard disabled, AGY Lab enabled -> must detect conflict!
    writeFileSync(join(stdDir, 'config.json'), JSON.stringify({ plugins: { 'obsidian-prism': { enabled: false } } }), 'utf8');
    writeFileSync(join(labDir, 'config.json'), JSON.stringify({ plugins: { 'obsidian-prism': { enabled: true } } }), 'utf8');
    const hitsMixed = detectInstalledPluginConflicts({
      app: { conflicts: ['obsidian-prism'] },
      configDirs: [stdDir, labDir],
    });
    assert.equal(hitsMixed.length, 1, 'must detect active obsidian-prism in AGY Lab dir even when standard dir has it disabled');

    // Case 2: both disabled -> no conflict
    writeFileSync(join(labDir, 'config.json'), JSON.stringify({ plugins: { 'obsidian-prism': { enabled: false } } }), 'utf8');
    const hitsNone = detectInstalledPluginConflicts({
      app: { conflicts: ['obsidian-prism'] },
      configDirs: [stdDir, labDir],
    });
    assert.equal(hitsNone.length, 0);

    // Case 3: /api/apps/antigravity/wake must yield when conflict is active (never bypass coexist-yield)
    writeFileSync(join(stdDir, 'config.json'), JSON.stringify({ plugins: { 'obsidian-prism': { enabled: true } } }), 'utf8');
    const prevCfgEnv = process.env.ANTIGRAVITY_CONFIG_DIR;
    process.env.ANTIGRAVITY_CONFIG_DIR = stdDir;
    const daemon = await startStudioDaemon({
      port: 0,
      dataDir: join(tmp, 'v4'),
      v5Dir: join(tmp, 'v5'),
      autoScan: false,
      autoPoll: false,
    });
    try {
      const wakeRes = await fetch(`http://127.0.0.1:${daemon.port}/api/apps/antigravity/wake`, {
        method: 'POST',
        headers: { 'X-Sidecar-Token': daemon.token, 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const wakeData = await wakeRes.json();
      assert.equal(wakeData.yielded, true, '/wake must yield to active obsidian-prism instead of forcing takeover');
      // Verify config.json untouched
      const cfgAfter = JSON.parse(readFileSync(join(stdDir, 'config.json'), 'utf8'));
      assert.equal(cfgAfter.plugins['obsidian-prism'].enabled, true, 'must never disable obsidian-prism');
    } finally {
      await daemon.close();
      if (prevCfgEnv === undefined) delete process.env.ANTIGRAVITY_CONFIG_DIR;
      else process.env.ANTIGRAVITY_CONFIG_DIR = prevCfgEnv;
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('Batch 2 (P0-4): SQLite strictly honors immutable=1, defers non-empty WAL without zeroing cache, and delays idle close until async query completes', async () => {
  const aggSrc = readFileSync(new URL('../src/analytics/usage-aggregator.mjs', import.meta.url), 'utf8');
  assert.doesNotMatch(
    aggSrc,
    /new DatabaseSync\(\s*dbPath\b/,
    'usage-aggregator.mjs must never open raw dbPath bypassing immutable=1 readonly policy',
  );

  const tmp = mkdtempSync(join(tmpdir(), 'ds-b2-p04-'));
  try {
    const convDir = join(tmp, 'convs');
    const v5Dir = join(tmp, 'v5');
    mkdirSync(convDir, { recursive: true });
    mkdirSync(v5Dir, { recursive: true });
    const cid = '11111111-2222-3333-4444-555555555555';
    const dbPath = join(convDir, `${cid}.db`);
    const nowSec = Math.floor(Date.now() / 1000);

    const db = new DatabaseSync(dbPath);
    db.exec('CREATE TABLE gen_metadata (idx INTEGER PRIMARY KEY, data BLOB); CREATE TABLE steps (idx INTEGER PRIMARY KEY, step_type INTEGER, metadata BLOB);');
    db.prepare('INSERT INTO gen_metadata (idx, data) VALUES (?, ?)').run(0, makeGenBlob(800, 200));
    db.prepare('INSERT INTO steps (idx, step_type, metadata) VALUES (?, ?, ?)').run(1, 15, makeStepMeta(nowSec));
    db.close();

    // 1. Live WAL with NO prior cache -> deferred with waitingForData=true, never cached as 0 tokens
    const cacheNoPrev = join(v5Dir, 'cache-no-prev.json');
    writeFileSync(`${dbPath}-wal`, Buffer.alloc(1024, 0x55));
    const liveNoCache = scanAntigravityConversationDbs(convDir, { cacheFile: cacheNoPrev, syncParseBudgetMs: 0 });
    assert.equal(liveNoCache.sourceStats.waitingLiveWalDbs, 1);
    assert.equal(liveNoCache.sourceStats.waitingForData, true);
    assert.match(String(liveNoCache.sourceStats.waitingMessage || ''), /等待可用数据/);

    // 2. Remove WAL -> static immutable scan succeeds (1000 tokens); then re-add WAL -> preserves cached 1000 tokens & records staleAsOf
    rmSync(`${dbPath}-wal`);
    const cacheWithPrev = join(v5Dir, 'cache-with-prev.json');
    const cleanScan = scanAntigravityConversationDbs(convDir, { cacheFile: cacheWithPrev, syncParseBudgetMs: 0 });
    assert.equal(cleanScan.sourceStats.parsedDbs, 1);
    assert.equal(cleanScan.days182[0].tokensByFamily.gemini, 1000);

    writeFileSync(`${dbPath}-wal`, Buffer.alloc(1024, 0x77));
    const liveWithCache = scanAntigravityConversationDbs(convDir, { cacheFile: cacheWithPrev, syncParseBudgetMs: 0, forceRefresh: true });
    assert.equal(liveWithCache.days182[0].tokensByFamily.gemini, 1000, 'non-empty WAL must keep prior valid cached metrics instead of zeroing');
    assert.equal(liveWithCache.sourceStats.staleLiveWalDbs, 1);
    assert.ok(liveWithCache.sourceStats.staleAsOf > 0, 'must report staleAsOf timestamp when serving cached metrics for live WAL');
    rmSync(`${dbPath}-wal`);

    // 3. Pool idle timer must NOT close DB while an async callback exceeding idleTimeoutMs is still running
    const pool = createReadonlySqlitePool({ idleTimeoutMs: 70 });
    const res = await pool.querySafe(dbPath, async (handle) => {
      await new Promise((r) => setTimeout(r, 150));
      const row = handle.prepare('SELECT COUNT(*) AS n FROM gen_metadata').get();
      return row.n;
    });
    assert.equal(res.ok, true, 'DB handle must stay open for the entire duration of async query');
    assert.equal(res.data, 1);
    assert.equal(pool.activeCount(), 1, 'handle should remain cached immediately after query finishes');
    await new Promise((r) => setTimeout(r, 130));
    assert.equal(pool.activeCount(), 0, 'handle must close after idleTimeoutMs post-query completion');
    pool.closeAll();
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('Batch 2 (P1-8): 182-day heatmap & stacked series yield 182 unique local calendar dates across Shanghai, NY fall DST, and NY spring DST', () => {
  const script = `
    import { aggregateUsage } from './src/analytics/usage-aggregator.mjs';
    const refIso = process.env.TEST_REF_ISO;
    const ref = new Date(refIso);
    const days = [];
    for (let i = 181; i >= 0; i--) {
      const dt = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate() - i, 12, 0, 0, 0);
      const y = dt.getFullYear();
      const m = String(dt.getMonth() + 1).padStart(2, '0');
      const d = String(dt.getDate()).padStart(2, '0');
      days.push({ date: y + '-' + m + '-' + d, tokensByFamily: { claude: 100, gemini: 0, gpt: 0, other: 0 }, cacheRead: 0, promptTokens: 100, calls: 1 });
    }
    const agg = aggregateUsage({ days182: days, stackedRange: '182d', referenceDate: ref });
    const heatDates = agg.heatmap26w.map((c) => c.date);
    const stackDates = agg.stackedSeries.map((b) => b.key);
    const heatSum = agg.heatmap26w.reduce((s, c) => s + c.calls, 0);
    console.log(JSON.stringify({
      heatLen: heatDates.length,
      heatUnique: new Set(heatDates).size,
      heatFirst: heatDates[0],
      heatLast: heatDates[heatDates.length - 1],
      heatSum,
      stackLen: stackDates.length,
      stackUnique: new Set(stackDates).size,
    }));
  `;

  const cases = [
    { tz: 'Asia/Shanghai', ref: '2026-12-14T12:00:00+08:00', first: '2026-06-16', last: '2026-12-14' },
    { tz: 'America/New_York', ref: '2026-12-14T23:30:00-05:00', first: '2026-06-16', last: '2026-12-14' },
    { tz: 'America/New_York', ref: '2026-06-15T00:30:00-04:00', first: '2025-12-16', last: '2026-06-15' },
  ];

  for (const tc of cases) {
    const out = execFileSync(process.execPath, ['--input-type=module', '-e', script], {
      cwd: new URL('..', import.meta.url),
      env: { ...process.env, TZ: tc.tz, TEST_REF_ISO: tc.ref },
      encoding: 'utf8',
    });
    const r = JSON.parse(out.trim());
    assert.equal(r.heatLen, 182, `${tc.tz} heatmap length`);
    assert.equal(r.heatUnique, 182, `${tc.tz} heatmap must have 182 unique dates (no DST duplicate)`);
    assert.equal(r.heatFirst, tc.first, `${tc.tz} first date`);
    assert.equal(r.heatLast, tc.last, `${tc.tz} last date`);
    assert.equal(r.heatSum, 182, `${tc.tz} daily total calls must sum to 182`);
    assert.equal(r.stackLen, 182, `${tc.tz} stackedSeries length`);
    assert.equal(r.stackUnique, 182, `${tc.tz} stackedSeries must have 182 unique dates`);
  }
});
