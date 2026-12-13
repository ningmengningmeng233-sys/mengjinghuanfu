import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import vm from 'node:vm';
import { DatabaseSync } from 'node:sqlite';

const ROOT = path.resolve(import.meta.dirname, '..');

function makeTmpDir(prefix = 'ds-m4-test-') {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function loadUmdModule(relPath, extraGlobals = {}) {
  const fullPath = path.join(ROOT, relPath);
  const code = fs.readFileSync(fullPath, 'utf8');
  const mod = { exports: {} };
  const win = {
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() {},
    setTimeout,
    clearTimeout,
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    ...extraGlobals.window,
  };
  const ctx = {
    module: mod,
    exports: mod.exports,
    require: (id) => {
      if (id.startsWith('./') || id.startsWith('../')) {
        const resolved = path.resolve(path.dirname(fullPath), id);
        return loadUmdModule(path.relative(ROOT, resolved), extraGlobals);
      }
      throw new Error(`Unexpected require: ${id}`);
    },
    window: win,
    globalThis: null,
    console,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    WeakMap,
    Map,
    Set,
    MutationObserver: extraGlobals.MutationObserver || class { observe() {} disconnect() {} },
    ...extraGlobals,
  };
  ctx.globalThis = ctx;
  vm.runInNewContext(code, ctx, { filename: fullPath });
  return { exports: mod.exports, ctx, window: win };
}

function createFakeDom() {
  class FakeElement {
    constructor(tagName = 'div', doc = null) {
      this.tagName = String(tagName).toUpperCase();
      this.nodeType = 1;
      this.ownerDocument = doc;
      this.children = [];
      this.childNodes = [];
      this.parentElement = null;
      this.parentNode = null;
      this.attributes = new Map();
      this.dataset = {};
      this.style = {
        _props: {},
        setProperty(k, v) { this._props[k] = String(v); },
        getPropertyValue(k) { return this._props[k] || ''; },
        removeProperty(k) { delete this._props[k]; },
      };
      this.classList = {
        _set: new Set(),
        add: (...cls) => cls.forEach((c) => this.classList._set.add(c)),
        remove: (...cls) => cls.forEach((c) => this.classList._set.delete(c)),
        contains: (c) => this.classList._set.has(c),
        toggle: (c, force) => {
          if (force === undefined) {
            if (this.classList._set.has(c)) { this.classList._set.delete(c); return false; }
            this.classList._set.add(c); return true;
          }
          if (force) this.classList._set.add(c);
          else this.classList._set.delete(c);
          return Boolean(force);
        },
      };
      this._listeners = new Map();
      this._innerHTML = '';
      this._textContent = '';
      this.id = '';
      this.className = '';
      this._rect = { top: 0, left: 0, width: 320, height: 48, right: 320, bottom: 48 };
    }
    set innerHTML(val) {
      this._innerHTML = String(val);
      this.children = [];
      this.childNodes = [];
      if (!val) return;
      // Lightweight HTML parser so querySelector/click/input dispatch works on rendered markup in tests
      const stack = [this];
      const tagRe = /<\/?([a-zA-Z0-9-]+)([^>]*)>|([^<]+)/g;
      let m;
      while ((m = tagRe.exec(this._innerHTML)) !== null) {
        const cur = stack[stack.length - 1];
        if (m[3] !== undefined) {
          const txt = doc.createTextNode(m[3]);
          cur.appendChild(txt);
        } else if (m[0].startsWith('</')) {
          if (stack.length > 1) stack.pop();
        } else {
          const el = new FakeElement(m[1], doc);
          const attrsStr = m[2] || '';
          const selfClosing = attrsStr.trim().endsWith('/') || /^(input|br|hr|img)$/i.test(m[1]);
          const attrRe = /([a-zA-Z0-9_:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
          let am;
          while ((am = attrRe.exec(attrsStr)) !== null) {
            if (am[1] === '/') continue;
            const attrVal = am[2] ?? am[3] ?? am[4] ?? '';
            el.setAttribute(am[1], attrVal);
            if (am[1] === 'value') el.value = attrVal;
            if (am[1] === 'checked') el.checked = true;
          }
          cur.appendChild(el);
          if (!selfClosing) stack.push(el);
        }
      }
    }
    get innerHTML() {
      if (this.childNodes.length > 0) {
        return this.childNodes.map((n) => {
          if (n.nodeType === 3) return n.nodeValue || '';
          const attrs = [];
          for (const [k, v] of n.attributes.entries()) attrs.push(`${k}="${v}"`);
          const open = `<${n.tagName.toLowerCase()}${attrs.length ? ' ' + attrs.join(' ') : ''}>`;
          return `${open}${n.innerHTML}</${n.tagName.toLowerCase()}>`;
        }).join('');
      }
      return this._innerHTML;
    }
    set textContent(val) {
      this._textContent = String(val);
      this.childNodes = [];
    }
    get textContent() {
      if (this.childNodes.length) {
        return this.childNodes.map((n) => n.textContent || n.nodeValue || '').join('');
      }
      return this._textContent || this._innerHTML.replace(/<[^>]+>/g, '');
    }
    appendChild(child) {
      if (child.parentNode && Array.isArray(child.parentNode.childNodes)) {
        const idx = child.parentNode.childNodes.indexOf(child);
        if (idx >= 0) child.parentNode.childNodes.splice(idx, 1);
      }
      child.parentNode = this;
      if (child.nodeType === 1) {
        child.parentElement = this;
        this.children.push(child);
      }
      this.childNodes.push(child);
      return child;
    }
    removeChild(child) {
      this.children = this.children.filter((c) => c !== child);
      this.childNodes = this.childNodes.filter((c) => c !== child);
      child.parentNode = null;
      child.parentElement = null;
    }
    remove() {
      if (this.parentNode) this.parentNode.removeChild(this);
    }
    setAttribute(k, v) {
      this.attributes.set(k, String(v));
      if (k === 'id') this.id = String(v);
      if (k === 'class') this.className = String(v);
      if (k.startsWith('data-')) {
        const camel = k.slice(5).replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
        this.dataset[camel] = String(v);
      }
    }
    getAttribute(k) { return this.attributes.has(k) ? this.attributes.get(k) : null; }
    hasAttribute(k) { return this.attributes.has(k); }
    removeAttribute(k) { this.attributes.delete(k); }
    addEventListener(type, fn) {
      if (!this._listeners.has(type)) this._listeners.set(type, []);
      this._listeners.get(type).push(fn);
    }
    removeEventListener(type, fn) {
      if (!this._listeners.has(type)) return;
      this._listeners.set(type, this._listeners.get(type).filter((f) => f !== fn));
    }
    dispatchEvent(ev) {
      const event = ev && typeof ev === 'object' ? ev : { type: String(ev) };
      if (!event.target) event.target = this;
      let cur = this;
      while (cur) {
        const list = cur._listeners?.get?.(event.type) || [];
        for (const fn of list) fn(event);
        cur = cur.parentNode || (cur === doc.documentElement ? doc : null);
      }
      return true;
    }
    getBoundingClientRect() { return { ...this._rect }; }
    scrollIntoView() { this._scrolled = true; }
    matches(sel) {
      const parts = String(sel).split(',').map((s) => s.trim()).filter(Boolean);
      for (const p of parts) {
        if (p.startsWith('#') && this.id === p.slice(1)) return true;
        if (p.startsWith('.') && this.className.split(/\s+/).includes(p.slice(1))) return true;
        const attrMatch = p.match(/^\[([^\]=]+)(?:="([^"]*)")?\]$/);
        if (attrMatch) {
          const val = this.getAttribute(attrMatch[1]);
          if (attrMatch[2] === undefined ? val !== null : val === attrMatch[2]) return true;
        }
        if (/^[a-z0-9]+$/i.test(p) && this.tagName === p.toUpperCase()) return true;
      }
      return false;
    }
    closest(sel) {
      let cur = this;
      while (cur) {
        if (cur.matches && cur.matches(sel)) return cur;
        cur = cur.parentElement;
      }
      return null;
    }
    querySelectorAll(sel) {
      const out = [];
      const walk = (node) => {
        for (const ch of node.children || []) {
          if (ch.matches(sel)) out.push(ch);
          walk(ch);
        }
      };
      walk(this);
      return out;
    }
    querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
  }

  const doc = {
    readyState: 'complete',
    documentElement: null,
    head: null,
    body: null,
    _listeners: new Map(),
    createElement: (tag) => new FakeElement(tag, doc),
    createTextNode: (txt) => ({ nodeType: 3, nodeValue: String(txt), textContent: String(txt), parentElement: null, parentNode: null }),
    getElementById: (id) => doc.body.querySelector(`#${id}`) || doc.head.querySelector(`#${id}`),
    querySelector: (sel) => doc.body.querySelector(sel) || doc.head.querySelector(sel),
    querySelectorAll: (sel) => [...doc.head.querySelectorAll(sel), ...doc.body.querySelectorAll(sel)],
    addEventListener(type, fn) {
      if (!doc._listeners.has(type)) doc._listeners.set(type, []);
      doc._listeners.get(type).push(fn);
    },
    removeEventListener(type, fn) {
      if (!doc._listeners.has(type)) return;
      doc._listeners.set(type, doc._listeners.get(type).filter((f) => f !== fn));
    },
    dispatchEvent(ev) {
      for (const fn of doc._listeners.get(ev.type) || []) fn(ev);
    },
  };
  doc.documentElement = new FakeElement('html', doc);
  doc.head = new FakeElement('head', doc);
  doc.body = new FakeElement('body', doc);
  doc.documentElement.appendChild(doc.head);
  doc.documentElement.appendChild(doc.body);
  return doc;
}

describe('M4 Analytics & Zero-Pollution Read-Only SQLite', () => {
  let tmpDir;
  beforeEach(() => { tmpDir = makeTmpDir(); });
  afterEach(() => { fs.rmSync(tmpDir, { recursive: true, force: true }); });

  it('sqlite-readonly opens with ?mode=ro&immutable=1, leaves zero -wal/-shm, closes idle handles after 5000ms, and detects pre/post dirty reads', async () => {
    const mod = await import('../src/analytics/sqlite-readonly.mjs');
    const dbPath = path.join(tmpDir, 'metrics.vscdb');
    {
      const seed = new DatabaseSync(dbPath);
      seed.exec('CREATE TABLE ItemTable (key TEXT PRIMARY KEY, value TEXT);');
      seed.prepare('INSERT INTO ItemTable (key, value) VALUES (?, ?)').run('usage', JSON.stringify({ tokens: 42 }));
      seed.close();
    }

    const uri = mod.buildReadonlyUri(dbPath, { immutable: true });
    assert.match(uri, /\?mode=ro&immutable=1$/);

    const pool = mod.createReadonlySqlitePool({ idleTimeoutMs: 40 });
    const res1 = await pool.querySafe(dbPath, (db) => {
      const row = db.prepare('SELECT value FROM ItemTable WHERE key = ?').get('usage');
      return JSON.parse(row.value);
    });
    assert.equal(res1.ok, true);
    assert.equal(res1.data.tokens, 42);
    assert.equal(fs.existsSync(dbPath + '-wal'), false);
    assert.equal(fs.existsSync(dbPath + '-shm'), false);

    // Wait for idle auto-close
    await new Promise((r) => setTimeout(r, 90));
    assert.equal(pool.activeCount(), 0);

    // Pre/post fingerprint mismatch during read -> conflict detection returns safe snapshot
    const fpMod = await import('../src/analytics/sqlite-readonly.mjs');
    assert.equal(typeof fpMod.DEFAULT_IDLE_MS, 'number');
    assert.equal(fpMod.DEFAULT_IDLE_MS, 5000);

    const res2 = await pool.querySafe(dbPath, () => {
      // Simulate concurrent writer mutating DB mid-query
      const writer = new DatabaseSync(dbPath);
      writer.prepare('INSERT OR REPLACE INTO ItemTable (key, value) VALUES (?, ?)').run('usage', JSON.stringify({ tokens: 999 }));
      writer.close();
      return { tokens: 123 };
    }, { maxRetries: 0 });
    assert.equal(res2.conflict, true);
    assert.equal(res2.ok, false);
    assert.deepEqual(res2.data, { tokens: 42 }); // Safe cached snapshot returned
    pool.closeAll();
  });

  it('ag-protobuf decodes varint/protobuf steps, splits multi-model steps, and deduplicates forks while merging subagent usage', async () => {
    const pb = await import('../src/analytics/ag-protobuf.mjs');
    // Encode a minimal synthetic protobuf payload using helper encoder
    const bytes = pb.encodeTestConversation({
      cascadeId: 'cas-101',
      steps: [
        { stepId: 's1', role: 'user', text: 'hello', timestampMs: 1700000000000 },
        { stepId: 's2', role: 'assistant', model: 'claude-sonnet-4-5', inputTokens: 1200, outputTokens: 300, thinkTokens: 100, respTokens: 200, cacheReadTokens: 800, ttftSec: 1.2, streamSec: 3.0 },
        { stepId: 's3', role: 'assistant', model: 'gemini-2.5-pro', inputTokens: 600, outputTokens: 150, thinkTokens: 50, respTokens: 100, cacheReadTokens: 400, ttftSec: 0.8, streamSec: 1.5, subagentId: 'sub-1' },
      ],
    });
    const decoded = pb.extractConversationMetrics(bytes);
    assert.equal(decoded.cascadeId, 'cas-101');
    assert.equal(decoded.steps.length, 3);
    const byModel = pb.splitMultiModelSteps(decoded.steps);
    assert.equal(byModel['claude-sonnet-4-5'].outputTokens, 300);
    assert.equal(byModel['gemini-2.5-pro'].outputTokens, 150);

    // Non-buffer safety + null step skip + user-role step exclusion
    assert.deepEqual(pb.extractConversationMetrics(null), { cascadeId: '', steps: [] });
    assert.deepEqual(pb.splitMultiModelSteps([null, { role: 'user', model: 'claude-sonnet-4-5', inputTokens: 99 }]), {});
    const merged = pb.dedupForksAndMergeSubagents([
      { cascadeId: 'cas-101', steps: [null, ...decoded.steps] },
      { cascadeId: 'cas-101', forkId: 'fork-a', steps: [decoded.steps[0], decoded.steps[1]] }, // duplicate prefix
    ]);
    assert.equal(merged.totals.userTurns, 1);
    assert.equal(merged.totals.outputTokens, 450);
    assert.equal(merged.totals.subagentOutputTokens, 150);
  });

  it('ag-ls-log parses retries, rate limits, 30s TTFT queue warnings, and error classifications', async () => {
    const lsLog = await import('../src/analytics/ag-ls-log.mjs');
    const sample = [
      '2026-12-13T10:00:00.000Z WARN [language-server] retry attempt=2 model=claude-sonnet-4-5 status=429 rate_limit backoffMs=2500',
      '2026-12-13T10:00:35.000Z INFO [language-server] ttft_queue_ms=34500 model=claude-sonnet-4-5',
      '2026-12-13T10:01:00.000Z ERROR [language-server] context_length_exceeded model=gemini-2.5-pro',
    ].join('\n');
    const parsed = lsLog.parseLsLogs(sample);
    assert.equal(parsed.events.length, 3);
    assert.equal(parsed.events[0].category, 'rate_limit');
    assert.equal(parsed.events[1].queueWarning30s, true);
    assert.equal(parsed.events[2].category, 'context_overflow');
  });

  it('usage-aggregator registers /api/analytics/usage and /api/analytics/quota-export via service-registry contract', async () => {
    const mod = await import('../src/analytics/usage-aggregator.mjs');
    const routes = [];
    const ctx = {
      dataDir: tmpDir,
      v5Dir: tmpDir,
      rootDir: tmpDir,
      getV5Store: () => ({ global: { sqliteAnalytics: { defaultWindow: '12w', sshRemote: false, sshHosts: [] } } }),
      addRoute: (method, routePath, handler) => routes.push({ method, path: routePath, handler }),
    };
    mod.registerRoutes(ctx);
    const getUsage = routes.find((r) => r.method === 'GET' && r.path === '/api/analytics/usage');
    assert.ok(getUsage);
    assert.ok(routes.some((r) => r.method === 'GET' && r.path === '/api/analytics/quota-export'));

    let routePayload = null;
    await getUsage.handler(null, null, {
      url: new URL('http://127.0.0.1/api/analytics/usage'),
      sendJson: (_s, p) => { routePayload = p; },
    });
    assert.equal(routePayload.usage.range, '12w');

    const usage = mod.aggregateUsage({
      days182: [{ date: '2026-12-13', tokensByFamily: { claude: 12000, gemini: 8000, gpt: 0, other: 0 }, cacheRead: 10000, promptTokens: 20000 }],
      stackedRange: '14d',
    });
    assert.equal(usage.historyDays, 182);
    assert.equal(usage.stackedSeries.length, 14);
    assert.ok(usage.bookMetaphor.words > 0);
    assert.ok(usage.bookMetaphor.pages >= 1);

    const exported = mod.buildQuotaExport(usage);
    assert.equal(exported.version, '5.0.0');
    assert.ok(Array.isArray(exported.families));
  });

  it('activity-previews registers /api/activity and /api/activity/mark-read and persists read, reorder, and rename state', async () => {
    const mod = await import('../src/analytics/activity-previews.mjs');
    const routes = [];
    const ctx = {
      dataDir: tmpDir,
      v5Dir: tmpDir,
      rootDir: tmpDir,
      getV5Store: () => ({}),
      addRoute: (method, routePath, handler) => routes.push({ method, path: routePath, handler }),
    };
    mod.registerRoutes(ctx);
    const getAct = routes.find((r) => r.method === 'GET' && r.path === '/api/activity');
    const postAct = routes.find((r) => r.method === 'POST' && r.path === '/api/activity/mark-read');
    assert.ok(getAct && postAct);

    let sentStatus = 0;
    let sentBody = null;
    await postAct.handler(null, null, {
      url: new URL('http://127.0.0.1/api/activity/mark-read'),
      readJsonBody: async () => ({ action: 'rename', id: 'conv-1', title: '核心重构会话' }),
      sendJson: (s, p) => { sentStatus = s; sentBody = p; },
    });
    assert.equal(sentStatus, 200);
    assert.equal(sentBody.ok, true);

    await postAct.handler(null, null, {
      url: new URL('http://127.0.0.1/api/activity/mark-read'),
      readJsonBody: async () => ({ action: 'mark-read', id: 'conv-1' }),
      sendJson: (s, p) => { sentStatus = s; sentBody = p; },
    });
    assert.equal(sentStatus, 200);

    const grouped = mod.buildActivityGroups([
      { id: 'conv-1', title: 'Old', line1: 'User asked...', line2: 'Assistant replied...', updatedAt: Date.now() },
      { id: 'conv-2', title: 'Unread Priority', line1: 'Bug fix', line2: 'Tests failed', updatedAt: Date.now(), priority: true },
    ], mod.loadActivityState(tmpDir));
    const renamed = [...grouped.priority, ...grouped.dailyGroups.flatMap((g) => g.items)].find((i) => i.id === 'conv-1');
    assert.equal(renamed.displayTitle, '核心重构会话');
    assert.equal(renamed.unread, false);
  });

  it('ssh-remote enforces sshHosts whitelist strictly and rejects credential fields', async () => {
    const mod = await import('../src/analytics/ssh-remote.mjs');
    assert.throws(() => mod.validateSshHost({ host: 'evil.example.com', password: 'secret' }, ['devbox']), /whitelist|credential/i);
    assert.throws(() => mod.validateSshHost({ host: 'devbox', privateKey: 'BEGIN RSA' }, ['devbox']), /credential/i);

    const safeHost = mod.validateSshHost({ host: 'devbox', port: 2222, user: 'ops' }, [{ host: 'devbox', port: 2222, user: 'ops' }]);
    assert.equal(safeHost.host, 'devbox');
    assert.equal(safeHost.port, 2222);
    assert.equal(safeHost.user, 'ops');

    let capturedSshArgs = null;
    const result = await mod.collectSshRemoteUsage([{ host: 'devbox', port: 2222, user: 'ops' }], {
      sshRemote: true,
      execFn: async (_cmd, args) => {
        capturedSshArgs = args;
        return { stdout: 'CONVS=12\nBYTES=4096\nSTATUS=ok\n' };
      },
    });
    assert.equal(result.hosts.length, 1);
    assert.equal(result.hosts[0].conversations, 12);
    assert.equal(result.hosts[0].status, 'ok');
    assert.ok(capturedSshArgs.includes('2222'));
    assert.ok(capturedSshArgs.includes('ops@devbox'));

    // Route-level v5Store.global.sqliteAnalytics.sshRemote gating + {host,port,user} propagation
    const sshRoutes = [];
    let sshEnabled = false;
    mod.registerRoutes({
      getV5Store: () => ({
        global: {
          sqliteAnalytics: {
            sshRemote: sshEnabled,
            sshHosts: [{ host: 'devbox', port: 2222, user: 'ops' }],
          },
        },
      }),
      sshExecFn: async (_cmd, args) => ({ stdout: `CONVS=5\nBYTES=1024\nSTATUS=ok\n` }),
      addRoute: (m, p, h) => sshRoutes.push({ method: m, path: p, handler: h }),
    });
    const sshHandler = sshRoutes.find((r) => r.path === '/api/analytics/ssh').handler;
    let deniedStatus = 0;
    await sshHandler(null, null, { url: new URL('http://127.0.0.1/api/analytics/ssh?host=devbox'), sendJson: (s) => { deniedStatus = s; } });
    assert.equal(deniedStatus, 403);
    sshEnabled = true;
    let allowedStatus = 0;
    let allowedBody = null;
    await sshHandler(null, null, { url: new URL('http://127.0.0.1/api/analytics/ssh?host=devbox'), sendJson: (s, b) => { allowedStatus = s; allowedBody = b; } });
    assert.equal(allowedStatus, 200);
    assert.equal(allowedBody.hosts[0].conversations, 5);
  });
});

describe('M4 Capsule Engine, Timeline, Launch Panel, Efficiency & Optical', () => {
  it('capsule-engine renders single #ds-telemetry-bar, schema-aligned 6x6 quota styles, vialPhysics, dynamic thresholds, DOM hover/pin events, and globalThis.__dsCapsuleEngine', async () => {
    const {
      createCapsuleEngine,
      QUOTA_STYLES,
      QUOTA_OTHER_STYLES,
      classifyCacheState,
      classifySpeedDot,
      computeWeightedSpeedStats,
      classifyThirdCapsuleAlert,
    } = await import('../src/prism/telemetry/capsule-engine.mjs');
    assert.deepEqual(QUOTA_STYLES, ['segments', 'bar', 'rings', 'gauge', 'dots', 'compact']);
    assert.deepEqual(QUOTA_OTHER_STYLES, ['lines', 'text', 'segments', 'rings', 'rows', 'hidden']);
    const doc = createFakeDom();

    assert.equal(classifyCacheState({ ttlRemainingSec: 25, cacheWarnMin: 3, cacheColdMin: 4 }).level, 'red');
    assert.equal(classifyCacheState({ ttlRemainingSec: 90, cacheWarnMin: 3, cacheColdMin: 4 }).level, 'yellow');
    assert.equal(classifyCacheState({ ttlRemainingSec: 150, cacheWarnMin: 2, cacheColdMin: 4 }).level, 'yellow');
    assert.equal(classifySpeedDot(8).color, 'red');
    assert.equal(classifySpeedDot(18).color, 'yellow');
    assert.equal(classifySpeedDot(42).color, 'green');

    const stats = computeWeightedSpeedStats([
      { tps: 20, tokens: 100 },
      { tps: 40, tokens: 300 },
    ]);
    assert.equal(Math.round(stats.weightedMean), 35);
    assert.ok(stats.stdDev > 0);

    const alert = classifyThirdCapsuleAlert({ ttftWaitMs: 32000, errorText: 'HTTP 429 rate limit', queueWarnSec: 30 });
    assert.equal(alert.queueWarning30s, true);
    assert.equal(alert.errorCategory, 'rate_limit');
    const customQueueAlert = classifyThirdCapsuleAlert({ ttftWaitMs: 12000, queueWarnSec: 10 });
    assert.equal(customQueueAlert.queueWarning30s, true);

    let nowMs = 1000;
    const engine = createCapsuleEngine({
      document: doc,
      now: () => nowMs,
      config: {
        provider: 'unified',
        vialPhysics: true,
        quotaStyle: 'rings',
        quotaOtherStyle: 'segments',
        cacheIndicator: 'bar',
        contextLayout: 'rows',
        columnOrder: 'percent,label,value',
        cacheWarnMin: 3,
        cacheColdMin: 4,
        queueWarnSec: 30,
        hideUnavailableQuota: true,
        hideWhenEmpty: true,
        speedIdleHoldSec: 15,
      },
    });
    assert.equal(globalThis.__dsCapsuleEngine, engine);

    // Empty window hides bar
    engine.update({ hasActiveConversation: false });
    assert.equal(doc.getElementById('ds-telemetry-bar').style.getPropertyValue('display'), 'none');

    // Active update: Vertex AI unavailable quota hidden, weekly exhausted shows 5h, /btw + routedModel ⚡
    engine.update({
      hasActiveConversation: true,
      selectedModel: 'claude-sonnet-4-5',
      routedModel: 'gemini-2.5-flash',
      isBtwSlice: true,
      streaming: true,
      tps: 38,
      ttftWaitMs: 31500,
      compactionCount: 2,
      cacheTtlSec: 20,
      isVertexAi: true,
      quota: { unavailable: true, weeklyExhausted: true, reset5hSec: 7200, paceRatio: 0.72 },
      contextSegments: { turn0: 1000, read: 4000, think: 2000, write: 500 },
      samples: [{ tps: 30, tokens: 200 }, { tps: 40, tokens: 400 }],
      sideCapsules: [{ id: 'sub-1', label: 'Subagent', kind: 'subagent' }],
      cloudCapsules: [{ id: 'cld-1', label: 'Cloud', kind: 'cloud' }],
    });

    const bars = doc.querySelectorAll('#ds-telemetry-bar');
    assert.equal(bars.length, 1); // Single host container guarantee
    const html = bars[0].innerHTML;
    assert.match(html, /data-vial-physics="true"/);
    assert.match(html, /⚡/);
    assert.match(html, /\/btw/);
    assert.match(html, /5h/);
    assert.match(html, /C2|压缩.*2/);
    assert.match(html, /31\.5s|排队/);

    // Real DOM pointerenter/click events bind hover & pin
    const metricsCapsule = bars[0].querySelector('[data-capsule="metrics"]');
    metricsCapsule.dispatchEvent({ type: 'pointerenter', target: metricsCapsule });
    assert.equal(engine.getState().hoverTooltip, 'metrics');
    bars[0].querySelector('[data-capsule="metrics"]').dispatchEvent({ type: 'click' });
    assert.equal(engine.getState().pinnedTooltip, 'metrics');

    // Stop streaming: speed dot remains lit for 15s, then extinguishes at 15001ms
    engine.update({ hasActiveConversation: true, streaming: false, tps: 38, quota: { weeklyExhausted: true, reset5hSec: 7200 } });
    assert.equal(engine.getState().speedDotVisible, true);
    nowMs += 14000;
    engine.tick();
    assert.equal(engine.getState().speedDotVisible, true);
    nowMs += 2000;
    engine.tick();
    assert.equal(engine.getState().speedDotVisible, false);

    engine.destroy();
    assert.equal(globalThis.__dsCapsuleEngine, undefined);
  });

  it('conversation-timeline preserves multi-turn document order and syncs --ds-bubble-bg / --ds-bubble-accent', async () => {
    const { createConversationTimeline, resolveAdapterSelectors } = await import('../src/prism/timeline/conversation-timeline.mjs');
    const dshSel = resolveAdapterSelectors('dsh');
    assert.match(dshSel.userBubble, /data-chat-flow-kind="user"/);

    const doc = createFakeDom();
    const makeMsg = (testId, id, text) => {
      const el = doc.createElement('div');
      el.setAttribute('data-testid', testId);
      el.setAttribute('data-message-id', id);
      el.textContent = text;
      doc.body.appendChild(el);
      return el;
    };
    const m1 = makeMsg('user-message-bubble', 'm1', 'User 1');
    makeMsg('assistant-message-bubble', 'm2', 'Assistant 1');
    makeMsg('user-message-bubble', 'm3', 'User 2');
    makeMsg('assistant-message-bubble', 'm4', 'Assistant 2');

    const tl = createConversationTimeline({
      document: doc,
      adapter: 'antigravity',
      bubbleThemeColor: '#3b82f6',
      perMessageBubbleColors: { m1: '#ec4899' },
    });
    assert.equal(globalThis.__dsConversationTimeline, tl);
    const synced = tl.sync();
    assert.deepEqual(synced.turns.map((t) => t.id), ['m1', 'm2', 'm3', 'm4']);
    assert.deepEqual(synced.turns.map((t) => t.role), ['user', 'assistant', 'user', 'assistant']);

    const track = doc.getElementById('ds-conversation-timeline');
    assert.ok(track);
    assert.equal(track.children.length, 4);
    assert.equal(m1.style.getPropertyValue('--ds-bubble-bg'), '#ec4899');
    assert.equal(doc.documentElement.style.getPropertyValue('--ds-bubble-accent'), '#3b82f6');
    tl.destroy();
  });

  it('launch-panel enforces schema.mjs enums (provider/arrangement/style), consumes extended metrics, and hides below 640px height', async () => {
    const { createLaunchPanel, formatGreeting, computeHeatmap53w } = await import('../src/prism/launch/launch-panel.mjs');
    const rotated = formatGreeting('{时段}好|{星期}加油', new Date(2026, 11, 13, 9, 0, 0));
    assert.ok(rotated === '上午好' || rotated === '周日加油' || rotated === '星期日加油');

    const heatmap = computeHeatmap53w([{ date: '2026-12-13', tokens: 5000 }], new Date(2026, 11, 13));
    assert.equal(heatmap.weeks.length, 53);
    assert.equal(heatmap.weeks[0].length, 7);

    const doc = createFakeDom();
    const panel = createLaunchPanel({
      document: doc,
      provider: 'agy-launch',
      layout: 'bottom-right',
      arrangement: 'horizontal-compact',
      style: 'glass',
      headerStyle: 'poster',
      imageEdge: 'soft',
      panelWidth: 820,
      infoWidth: 55,
      infoTransparency: 35,
      focusX: 40,
      focusY: 25,
      imageZoom: 110,
      viewportHeight: 800,
    });
    assert.equal(globalThis.__dsLaunchPanel, panel);
    panel.render({ todayTokens: 1500, weekTokens: 9000, cacheHitRate: 68, pacePct: 50, modelShares: [{ model: 'claude', pct: 70 }] });
    const host = doc.getElementById('ds-launch-panel');
    assert.ok(host);
    assert.equal(host.getAttribute('data-launch-provider'), 'agy-launch');
    assert.equal(host.getAttribute('data-arrangement'), 'horizontal-compact');
    assert.equal(host.getAttribute('data-style'), 'glass');
    assert.equal(host.getAttribute('data-image-edge'), 'soft');
    assert.equal(host.style.getPropertyValue('--ds-lp-width'), '820px');
    assert.equal(doc.querySelectorAll('#ds-launch-panel').length, 1);

    // Auto-yield when height < 640px
    panel.setViewportHeight(580);
    assert.equal(host.getAttribute('data-yielded'), 'compact-height');
    panel.destroy();
  });

  it('efficiency modules: i18n-engine (WeakMap + skip code/model/override), activity-view (Ctrl+Alt+U), ag-settings-ui, deadlock-zoom-guards', async () => {
    const doc = createFakeDom();
    const i18nMod = loadUmdModule('src/prism/efficiency/i18n-engine.js');
    const { createI18nEngine, BUILTIN_DICT } = i18nMod.exports;
    assert.ok(Object.keys(BUILTIN_DICT).length >= 2400);

    const navEl = doc.createElement('span');
    const tNav = doc.createTextNode('New Conversation');
    navEl.appendChild(tNav);
    const codeEl = doc.createElement('code');
    const tCode = doc.createTextNode('New Conversation');
    codeEl.appendChild(tCode);
    const modelEl = doc.createElement('span');
    const tModel = doc.createTextNode('Claude Sonnet 4.5');
    modelEl.appendChild(tModel);
    doc.body.appendChild(navEl);
    doc.body.appendChild(codeEl);
    doc.body.appendChild(modelEl);

    const engine = createI18nEngine({
      document: doc,
      overrideDict: { 'Custom Metric': '自定义指标' },
    });
    engine.translateTree(doc.body);
    assert.equal(tNav.nodeValue, '新建对话');
    assert.equal(tCode.nodeValue, 'New Conversation'); // Skipped code block
    assert.equal(tModel.nodeValue, 'Claude Sonnet 4.5'); // Skipped protected model name
    engine.restoreAll();
    assert.equal(tNav.nodeValue, 'New Conversation');

    // Activity view Ctrl+Alt+U, mark-read click, close click, full listener cleanup on destroy()
    const actMod = loadUmdModule('src/prism/efficiency/activity-view.js');
    const actEvents = [];
    const act = actMod.exports.createActivityView({ document: doc, onAction: (a) => actEvents.push(a) });
    act.setData({ priority: [{ id: 'c1', title: 'Conv 1', unread: true, line1: 'L1', line2: 'L2' }], dailyGroups: [] });
    act.handleKeydown({ ctrlKey: true, altKey: true, key: 'u', preventDefault() {} });
    assert.equal(act.isOpen(), true);
    const readBtn = doc.querySelector('[data-mark-read="c1"]');
    readBtn.dispatchEvent({ type: 'click', target: readBtn });
    assert.ok(actEvents.some((e) => e.action === 'mark-read' && e.id === 'c1'));
    const closeBtn = doc.querySelector('[data-close-activity="1"]');
    closeBtn.dispatchEvent({ type: 'click', target: closeBtn });
    assert.equal(act.isOpen(), false);
    const reordered = actMod.exports.applyDragReorder(['a', 'b', 'c'], 'c', 'a');
    assert.deepEqual(reordered, ['c', 'a', 'b']);
    act.destroy();
    assert.equal(doc._listeners.get('keydown').length, 0);
    assert.equal(doc._listeners.get('dragstart').length, 0);
    assert.equal(doc._listeners.get('drop').length, 0);

    // Deadlock & zoom guards
    const guardMod = loadUmdModule('src/prism/efficiency/deadlock-zoom-guards.js');
    doc.body.style.pointerEvents = 'none';
    doc.body.setAttribute('data-scroll-locked', '1');
    const guards = guardMod.exports.installDeadlockZoomGuards({ document: doc });
    const recovered = guards.recoverDeadlock();
    assert.equal(recovered, true);
    assert.equal(guards.stepZoom(0.1), 1.1);
    assert.equal(guards.resetZoom(), 1.0);
    guards.destroy();

    // Settings UI embed binds form change events and mutates v5Store.global.*
    const settingsMod = loadUmdModule('src/prism/efficiency/ag-settings-ui.js');
    const settingsRoot = doc.createElement('div');
    doc.body.appendChild(settingsRoot);
    const fakeV5Store = { global: { telemetry: { provider: 'unified', quotaStyle: 'segments' }, launchPanel: { provider: 'home-studio' } } };
    const ui = settingsMod.exports.createAgSettingsUi({ document: doc, mountTarget: settingsRoot, store: fakeV5Store });
    const panelEl = ui.mount();
    assert.ok(doc.getElementById('ds-settings-embed'));
    const selectEl = panelEl.querySelector('[data-ds-setting="telemetry.provider"]');
    selectEl.value = 'agy-capsule';
    selectEl.dispatchEvent({ type: 'change', target: selectEl });
    assert.equal(fakeV5Store.global.telemetry.provider, 'agy-capsule');
    ui.destroy();
  });

  it('optical modules: crystal-prism-core, model-glyph-crystal, motion-themes-9 (9 styles + @小月月horiuchi), model-picker-enhanced (Ch8 9-loc + hide/restore), effort-slider & slider-coexist', async () => {
    const prismMod = loadUmdModule('src/prism/optical/crystal-prism-core.js');
    const matrix = prismMod.exports.computeRefractionMatrix({ angleDeg: 35, intensity: 0.8 });
    assert.ok(matrix.highlights.length >= 2);

    const glyphMod = loadUmdModule('src/prism/optical/model-glyph-crystal.js');
    assert.equal(glyphMod.exports.resolveModelFamily('claude-opus-4-5'), 'claude');
    assert.match(glyphMod.exports.renderModelGlyphSvg('gemini-2.5-pro'), /<svg[\s>]/);

    const themesMod = loadUmdModule('src/prism/optical/motion-themes-9.js');
    assert.deepEqual(
      Array.from(themesMod.exports.MOTION_THEMES_9.map((t) => t.id)),
      ['chamber', 'helix', 'orbital', 'c-matrix', 'c-louver', 'c-spark', 'nebula', 'beam', 'orb']
    );
    assert.match(themesMod.exports.CREDIT_NOTICE, /小月月horiuchi/);
    const doc = createFakeDom();
    const dock = themesMod.exports.createOrchestratorDock({ document: doc, themeId: 'helix' });
    const pop = dock.openThemePopover();
    const orbBtn = pop.querySelector('[data-theme-id="orb"]');
    orbBtn.dispatchEvent({ type: 'click', target: orbBtn });
    assert.equal(dock.getParams().themeId, 'orb');
    const tensionSlider = pop.querySelector('[data-param="tension"]');
    tensionSlider.value = '360';
    tensionSlider.dispatchEvent({ type: 'input', target: tensionSlider });
    assert.equal(dock.getParams().tension, 360);
    dock.destroy();

    const pickerMod = loadUmdModule('src/prism/optical/model-picker-enhanced.js');
    assert.equal(Object.keys(pickerMod.exports.PERIODIC_I18N_9LOC).length, 9);
    const picker = pickerMod.exports.createEnhancedModelPicker({
      document: doc,
      locale: 'zh-CN',
      models: [
        { id: 'claude-opus-4-5', label: 'Claude Opus 4.5 (xhigh)', badges: ['New', 'Notice'], active: true },
        { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash (low)', badges: ['New'] },
      ],
    });
    const pickerEl = picker.render();
    assert.equal(pickerEl.querySelector('[data-model-id="claude-opus-4-5"]').getAttribute('data-effort'), 'xhigh');
    assert.equal(pickerEl.querySelector('[data-model-id="gemini-2.5-flash"]').getAttribute('data-effort'), 'low');
    const hideBtn = pickerEl.querySelector('[data-hide-model="gemini-2.5-flash"]');
    hideBtn.dispatchEvent({ type: 'click', target: hideBtn });
    assert.deepEqual(picker.getVisibleModels().map((m) => m.id), ['claude-opus-4-5']);
    const restoreBtn = pickerEl.querySelector('[data-restore-model="gemini-2.5-flash"]');
    restoreBtn.dispatchEvent({ type: 'click', target: restoreBtn });
    assert.equal(picker.getVisibleModels().length, 2);
    assert.deepEqual(picker.getVisibleModels()[0].badges, []);

    const coexistMod = loadUmdModule('src/prism/optical/slider-coexist.js');
    const ctrl = coexistMod.exports.createEffortSliderController({ document: doc });
    assert.equal(ctrl.normalizeEffortToken('高'), 'high');
    ctrl.destroy();
  });

  it('daemon integration mounts usage-aggregator, activity-previews, ssh-remote routes and all M4 JS files pass vm.Script + privacy audit', async () => {
    const tmpRoot = makeTmpDir('ds-m4-daemon-');
    try {
      const { startStudioDaemon } = await import('../src/studio-daemon.mjs');
      const daemon = await startStudioDaemon({ port: 0, rootDir: tmpRoot });
      try {
        const base = `http://127.0.0.1:${daemon.port}`;
        const uRes = await fetch(`${base}/api/analytics/usage?range=14d`);
        assert.equal(uRes.status, 200);
        const uJson = await uRes.json();
        assert.equal(uJson.ok, true);
        assert.equal(uJson.usage.historyDays, 182);

        const qRes = await fetch(`${base}/api/analytics/quota-export`);
        assert.equal(qRes.status, 200);
        const qJson = await qRes.json();
        assert.equal(qJson.version, '5.0.0');

        const aRes = await fetch(`${base}/api/activity`);
        assert.equal(aRes.status, 200);
        const aJson = await aRes.json();
        assert.equal(aJson.ok, true);

        const postRes = await fetch(`${base}/api/activity/mark-read`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-sidecar-token': daemon.token,
          },
          body: JSON.stringify({ action: 'mark-read', id: 'conv-e2e' }),
        });
        assert.equal(postRes.status, 200);

        const sshRes = await fetch(`${base}/api/analytics/ssh?host=not-in-whitelist`);
        assert.equal(sshRes.status, 403);
      } finally {
        await daemon.close();
      }
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }

    const jsFiles = [
      'src/prism/efficiency/activity-view.js',
      'src/prism/efficiency/ag-settings-ui.js',
      'src/prism/efficiency/deadlock-zoom-guards.js',
      'src/prism/efficiency/i18n-engine.js',
      'src/prism/optical/crystal-prism-core.js',
      'src/prism/optical/model-glyph-crystal.js',
      'src/prism/optical/motion-themes-9.js',
      'src/prism/optical/model-picker-enhanced.js',
      'src/prism/optical/effort-slider.js',
      'src/prism/optical/slider-coexist.js',
    ];
    for (const rel of jsFiles) {
      const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
      new vm.Script(src, { filename: rel });
      assert.equal(/https?:\/\/(?!(?:127\.0\.0\.1|localhost))/i.test(src), false, `${rel} must not contain external URLs`);
      assert.equal(/ZipZipPipe/i.test(src), false, `${rel} must not reference ZipZipPipe`);
      assert.equal(/\blocalStorage\b/i.test(src), false, `${rel} must not reference localStorage`);
    }
  });
});
