// Antigravity-Only Persistent Bidirectional CDP Controller (DreamSkin Prism v5.0).
// Responsibilities:
// 1) Persistent bidirectional WebSocket CDP strictly scoped to `antigravity` (single-instance guard).
// 2) Pre-Paint 0ms injection via `Page.addScriptToEvaluateOnNewDocument` + cleanup tracking.
// 3) Electron native right-click menu i18n interception & bidirectional Runtime.addBinding callback.
// 4) `coexist-yield` automatic safety backoff when `obsidian-prism` is active (zero injection).
// 5) `cdpAutoRelaunch` defaults to `false`; explicit relaunch uses detached `spawn(..., { detached: true, stdio: 'ignore', windowsHide: true }).unref()`.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { detectForeignStyles, detectInstalledPluginConflicts, FOREIGN_SKIN_TOOLS, pageStyleIdsExpr } from '../../core/conflicts.mjs';
import {
  buildCleanupGeometricHealExpr,
  buildLiveRadarAndHealExpr,
  evaluateRadarReport,
} from '../../core/self-healing-radar.mjs';
import {
  CdpSession,
  defaultPortForApp,
  listCdpTargets,
  probeCdpPort,
  readDevToolsActivePort,
  selectHubTargets,
} from './gentle-cdp.mjs';

export const DEFAULT_CDP_OPTIONS = Object.freeze({
  appId: 'antigravity',
  cdpAutoRelaunch: false,
  defaultPort: defaultPortForApp('antigravity'),
  bindingName: '__dsCdpBridge',
});

export const DEFAULT_CONTEXT_MENU_DICT = Object.freeze({
  Cut: '剪切',
  Copy: '复制',
  Paste: '粘贴',
  'Paste and Match Style': '粘贴并匹配样式',
  Delete: '删除',
  'Select All': '全选',
  Undo: '撤销',
  Redo: '重做',
  Reload: '重新加载',
  'Force Reload': '强制重新加载',
  Inspect: '检查元素',
  'Inspect Element': '检查元素',
  Pin: '置顶',
  Unpin: '取消置顶',
  Rename: '重命名',
  Duplicate: '创建副本',
  'Copy Path': '复制路径',
  'Copy Relative Path': '复制相对路径',
  'Reveal in File Explorer': '在文件资源管理器中显示',
  'Open in New Window': '在新窗口中打开',
});

// Single-instance in-process guard keyed by normalized lock path (or default global slot)
const _activeControllers = new Map();

function isPidAlive(pid) {
  const n = Number(pid);
  if (!Number.isInteger(n) || n <= 0) return false;
  try {
    process.kill(n, 0);
    return true;
  } catch (err) {
    return err && err.code === 'EPERM';
  }
}

export function acquireAntigravityCdpLock({ dataDir = '', ownerId = '' } = {}) {
  const key = dataDir ? join(dataDir, 'antigravity-cdp.lock.json') : '__default_antigravity_cdp__';
  const existing = _activeControllers.get(key);
  if (existing && existing.ownerId !== ownerId) {
    return { acquired: false, reason: 'already-active-in-process', ownerId: existing.ownerId, lockFile: dataDir ? key : '' };
  }
  if (dataDir) {
    try {
      if (existsSync(key)) {
        const parsed = JSON.parse(readFileSync(key, 'utf8'));
        if (parsed && parsed.pid && parsed.pid !== process.pid && isPidAlive(parsed.pid)) {
          return { acquired: false, reason: 'already-active-external-pid', pid: parsed.pid, lockFile: key };
        }
      }
      mkdirSync(dataDir, { recursive: true });
      writeFileSync(key, JSON.stringify({ pid: process.pid, ownerId, acquiredAt: new Date().toISOString() }, null, 2) + '\n', 'utf8');
    } catch {
      // ignore fs error and fall back to in-process guard
    }
  }
  const token = ownerId || `ag-cdp-${process.pid}-${Date.now()}`;
  _activeControllers.set(key, { ownerId: token, pid: process.pid });
  return {
    acquired: true,
    ownerId: token,
    lockFile: dataDir ? key : '',
    release() {
      const cur = _activeControllers.get(key);
      if (cur && cur.ownerId === token) _activeControllers.delete(key);
      if (dataDir) {
        try {
          if (existsSync(key)) {
            const parsed = JSON.parse(readFileSync(key, 'utf8'));
            if (!parsed || parsed.ownerId === token || parsed.pid === process.pid) {
              rmSync(key, { force: true });
            }
          }
        } catch {}
      }
    },
  };
}

export function shouldYieldAntigravity({
  coexistMode = '',
  detectConflictFn = null,
  styleIds = null,
} = {}) {
  if (String(coexistMode || '').trim().toLowerCase() === 'coexist-yield') {
    return { yield: true, reason: 'coexist-yield' };
  }
  const conflicts = typeof detectConflictFn === 'function'
    ? detectConflictFn()
    : detectInstalledPluginConflicts({ app: { conflicts: ['obsidian-prism', 'agy-plugin-wallpaper-engine'] } });
  if (Array.isArray(conflicts) && conflicts.length > 0) {
    return { yield: true, reason: 'coexist-yield', conflicts };
  }
  if (Array.isArray(styleIds) && styleIds.length > 0) {
    const hit = detectForeignStyles(styleIds, {
      ownIds: ['agy-prism-css', 'agy-prism-adapter-css', 'agy-prism-static-css', 'agy-prism-popover-css'],
      tools: [
        { id: 'obsidian-prism', ...FOREIGN_SKIN_TOOLS['obsidian-prism'] },
        { id: 'agy-plugin-wallpaper-engine', ...FOREIGN_SKIN_TOOLS['agy-plugin-wallpaper-engine'] },
      ],
    });
    if (hit) return { yield: true, reason: 'coexist-yield', foreignStyleHit: hit };
  }
  return { yield: false, reason: '' };
}

/**
 * Build an idempotent Pre-Paint Electron native context menu i18n interception script.
 * Intercepts Electron menu descriptor arrays (`hasOwn.call(item, 'accelerator')`) and
 * `window.electronNative.showContextMenu` while skipping dynamic project/workspace/timestamp IDs.
 */
export function buildNativeContextMenuI18nScript({
  enabled = true,
  dict = DEFAULT_CONTEXT_MENU_DICT,
  bindingName = DEFAULT_CDP_OPTIONS.bindingName,
} = {}) {
  if (!enabled) {
    return '(() => { try { window.__dsRestoreContextMenuI18n && window.__dsRestoreContextMenuI18n(); } catch {} })();';
  }
  const dictJson = JSON.stringify(dict && typeof dict === 'object' ? dict : DEFAULT_CONTEXT_MENU_DICT);
  const bName = JSON.stringify(String(bindingName || DEFAULT_CDP_OPTIONS.bindingName));
  return `(() => {
  if (typeof window === 'undefined') return;
  if (window.__dsContextMenuI18nInstalled) return;
  var DICT = ${dictJson};
  var BINDING = ${bName};
  var hasOwn = Object.prototype.hasOwnProperty;
  var SKIP_ID_RE = /^(?:project-(?!new$|remove$)|workspace-(?!new$|remove$)|worktree-(?!new$|remove$)|group-(?!new$|remove$)|message-timestamp$)/;

  function translateLabel(raw, id) {
    if (!raw || typeof raw !== 'string') return raw;
    if (id && SKIP_ID_RE.test(String(id))) return raw;
    if (id === 'pin' && raw === 'Pin') return '置顶';
    if (id === 'pin' && raw === 'Unpin') return '取消置顶';
    var trimmed = raw.trim();
    if (hasOwn.call(DICT, trimmed)) {
      return raw.replace(trimmed, DICT[trimmed]);
    }
    return raw;
  }

  function isMenuDescriptor(item) {
    if (!item || typeof item !== 'object' || item.constructor !== Object) return false;
    if (item.type === 'separator') return true;
    return (typeof item.label === 'string' || item.label === undefined)
      && hasOwn.call(item, 'accelerator')
      && ((hasOwn.call(item, 'checked') && hasOwn.call(item, 'disabled') && !('onClick' in item))
        || (hasOwn.call(item, 'click') && hasOwn.call(item, 'enabled') && typeof item.click === 'function'));
  }

  function notifyBridge(count) {
    try {
      var fn = window[BINDING];
      if (typeof fn === 'function') {
        fn(JSON.stringify({ type: 'context-menu-i18n', translatedCount: count }));
      }
    } catch {}
  }

  function translateMenuList(list) {
    if (!Array.isArray(list) || list.length === 0 || list.length > 64) return 0;
    var probe = null;
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (!c || typeof c !== 'object' || c.constructor !== Object) return 0;
      if (c.type === 'separator') continue;
      probe = c;
      break;
    }
    if (!probe || !isMenuDescriptor(probe)) return 0;
    var count = 0;
    for (var j = 0; j < list.length; j++) {
      var entry = list[j];
      if (entry && isMenuDescriptor(entry) && typeof entry.label === 'string' && entry.label) {
        var next = translateLabel(entry.label, entry.id);
        if (next !== entry.label) {
          entry.label = next;
          count += 1;
        }
        if (Array.isArray(entry.submenu)) count += translateMenuList(entry.submenu);
      }
    }
    if (count > 0) notifyBridge(count);
    return count;
  }

  var origMap = typeof window.__dsOrigArrayMap === 'function' && !window.__dsOrigArrayMap.__dsPatchedMap
    ? window.__dsOrigArrayMap
    : (!Array.prototype.map.__dsPatchedMap ? Array.prototype.map : null);
  if (origMap) {
    window.__dsOrigArrayMap = origMap;
    var patchedMap = function map(cb, thisArg) {
      var res = arguments.length > 1 ? origMap.call(this, cb, thisArg) : origMap.call(this, cb);
      try { translateMenuList(res); } catch {}
      return res;
    };
    patchedMap.__dsPatchedMap = true;
    Object.defineProperty(Array.prototype, 'map', {
      value: patchedMap,
      writable: true,
      configurable: true,
      enumerable: false,
    });
  }

  var origShow = window.electronNative && typeof window.electronNative.showContextMenu === 'function'
    ? window.electronNative.showContextMenu
    : null;
  if (origShow && !origShow.__dsWrapped) {
    var wrappedShow = function showContextMenu(items) {
      try {
        if (Array.isArray(items)) translateMenuList(items);
        else if (items && Array.isArray(items.items)) translateMenuList(items.items);
      } catch {}
      return origShow.apply(this, arguments);
    };
    wrappedShow.__dsWrapped = true;
    window.electronNative.showContextMenu = wrappedShow;
  }

  window.__dsContextMenuI18nInstalled = true;
  window.__dsRestoreContextMenuI18n = function restoreContextMenuI18n() {
    try {
      if (window.__dsOrigArrayMap && Array.prototype.map.__dsPatchedMap) {
        Object.defineProperty(Array.prototype, 'map', {
          value: window.__dsOrigArrayMap,
          writable: true,
          configurable: true,
          enumerable: false,
        });
      }
      if (origShow && window.electronNative && window.electronNative.showContextMenu && window.electronNative.showContextMenu.__dsWrapped) {
        window.electronNative.showContextMenu = origShow;
      }
    } catch {}
    window.__dsContextMenuI18nInstalled = false;
  };
})();`;
}

/**
 * Explicit detached relaunch for Antigravity with `--remote-debugging-port`.
 * NEVER runs automatically when `cdpAutoRelaunch` is false (the default).
 */
export function relaunchAntigravityWithCdp({
  exePath = '',
  port = 0,
  explicit = false,
  cdpAutoRelaunch = DEFAULT_CDP_OPTIONS.cdpAutoRelaunch,
  coexistMode = 'standalone',
  spawnFn = spawn,
} = {}) {
  const normCoexistMode = String(coexistMode || '').trim().toLowerCase();
  if (normCoexistMode === 'coexist-yield') {
    return { ok: false, relaunched: false, reason: 'coexist-yield' };
  }
  if (!explicit && cdpAutoRelaunch !== true) {
    return { ok: false, relaunched: false, reason: 'cdpAutoRelaunch-disabled' };
  }
  const exe = String(exePath || '').trim();
  if (!exe) {
    return { ok: false, relaunched: false, reason: 'missing-exe-path' };
  }
  const safePort = Number.isInteger(Number(port)) && Number(port) >= 0 && Number(port) <= 65535 ? Number(port) : 0;
  const spawnOpts = {
    detached: true,
    stdio: 'ignore',
    windowsHide: true,
  };
  const child = spawnFn(exe, [`--remote-debugging-port=${safePort}`], spawnOpts);
  if (child && typeof child.unref === 'function') {
    child.unref();
  }
  return {
    ok: true,
    relaunched: true,
    pid: Number(child && child.pid) || 0,
    port: safePort,
    spawnOptions: spawnOpts,
  };
}

export function createAntigravityCdpController({
  dataDir = '',
  cdpAutoRelaunch = DEFAULT_CDP_OPTIONS.cdpAutoRelaunch,
  bindingName = DEFAULT_CDP_OPTIONS.bindingName,
  onNativeContextMenu = null,
  onBindingEvent = null,
  connectFn = CdpSession.connect,
  probeFn = probeCdpPort,
  listTargetsFn = listCdpTargets,
  readActivePortFn = readDevToolsActivePort,
  detectConflictFn = null,
  spawnFn = spawn,
} = {}) {
  const sessions = new Map(); // targetId -> { session, wsUrl, evalScriptId, port }
  const ownerId = `ag-ctl-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  let lockHandle = null;
  let lastYieldReason = '';
  let lastError = '';
  let lastRadarReport = null;

  function ensureLock() {
    if (lockHandle) return { acquired: true };
    const res = acquireAntigravityCdpLock({ dataDir, ownerId });
    if (res.acquired) lockHandle = res;
    return res;
  }

  async function disconnectAll() {
    const cleanupHealExpr = buildCleanupGeometricHealExpr();
    for (const [, entry] of sessions) {
      try {
        if (!entry.session.closed) {
          if (typeof entry.session.evaluate === 'function') {
            await entry.session.evaluate(cleanupHealExpr, { timeoutMs: 1200 }).catch(() => {});
          }
          if (entry.evalScriptId) {
            await entry.session.send('Page.removeScriptToEvaluateOnNewDocument', { identifier: entry.evalScriptId }).catch(() => {});
          }
        }
      } catch {}
      try { entry.session.close(); } catch {}
    }
    sessions.clear();
    lastRadarReport = null;
    if (lockHandle) {
      lockHandle.release();
      lockHandle = null;
    }
  }

  async function resolvePortAndTargets() {
    const dt = readActivePortFn();
    if (dt?.port) {
      const p = await probeFn(dt.port, '', 700);
      if (p.ok) {
        const all = await listTargetsFn(p.port, p.host);
        return { port: p.port, host: p.host, targets: selectHubTargets(all) };
      }
    }
    const defPort = DEFAULT_CDP_OPTIONS.defaultPort;
    const p = await probeFn(defPort, '', 700);
    if (!p.ok) return null;
    const all = await listTargetsFn(p.port, p.host);
    return { port: p.port, host: p.host, targets: selectHubTargets(all) };
  }

  async function ensurePersistentSession(target, port) {
    const existing = sessions.get(target.id);
    if (existing && !existing.session.closed && existing.wsUrl === target.webSocketDebuggerUrl) {
      return existing;
    }
    if (existing) {
      try { existing.session.close(); } catch {}
      sessions.delete(target.id);
    }
    const session = await connectFn(target.webSocketDebuggerUrl, 3500);
    const entry = { session, wsUrl: target.webSocketDebuggerUrl, evalScriptId: '', port };

    session.handlers?.get?.('Runtime.bindingCalled');
    if (session.handlers && typeof session.handlers.set === 'function') {
      const list = session.handlers.get('Runtime.bindingCalled') || [];
      list.push((params) => {
        if (!params || params.name !== bindingName) return;
        let parsed = null;
        try { parsed = JSON.parse(String(params.payload || '{}')); } catch { parsed = { raw: params.payload }; }
        if (parsed && parsed.type === 'context-menu-i18n' && typeof onNativeContextMenu === 'function') {
          try { onNativeContextMenu(parsed); } catch {}
        }
        if (typeof onBindingEvent === 'function') {
          try { onBindingEvent(parsed); } catch {}
        }
      });
      session.handlers.set('Runtime.bindingCalled', list);
    }
    if (Array.isArray(session.closeHandlers)) {
      session.closeHandlers.push(() => {
        if (sessions.get(target.id) === entry) sessions.delete(target.id);
      });
    }

    await session.send('Page.enable', {}, 2500).catch(() => {});
    await session.send('Runtime.enable', {}, 2500).catch(() => {});
    await session.send('Runtime.addBinding', { name: bindingName }, 2500).catch(() => {});
    sessions.set(target.id, entry);
    return entry;
  }

  async function syncTarget(target, {
    port = 0,
    prePaintSource = '',
    payloadExpr = '',
    contextMenuI18n = true,
    menuDict = DEFAULT_CONTEXT_MENU_DICT,
    coexistMode = 'standalone',
    radarChecks = null,
    enableGeometricHeal = true,
  } = {}) {
    const yieldPre = shouldYieldAntigravity({ coexistMode, detectConflictFn });
    if (yieldPre.yield) {
      lastYieldReason = yieldPre.reason;
      await disconnectAll();
      return { ok: true, yielded: true, reason: yieldPre.reason, injected: false };
    }

    const lk = ensureLock();
    if (!lk.acquired) {
      return { ok: false, yielded: false, reason: lk.reason || 'cdp-lock-busy', injected: false };
    }

    let entry;
    try {
      entry = await ensurePersistentSession(target, port);
    } catch (err) {
      lastError = err?.message || String(err);
      return { ok: false, yielded: false, reason: 'connect-failed', message: lastError, injected: false };
    }

    // Always check live page style IDs for foreign skin tools (obsidian-prism-css / agy-ws-css)
    try {
      const styleIds = await entry.session.evaluate(pageStyleIdsExpr(), { timeoutMs: 2000 });
      const yieldPage = shouldYieldAntigravity({ coexistMode, detectConflictFn: () => [], styleIds });
      if (yieldPage.yield) {
        lastYieldReason = yieldPage.reason;
        await disconnectAll();
        return { ok: true, yielded: true, reason: yieldPage.reason, foreignStyleHit: yieldPage.foreignStyleHit, injected: false };
      }
    } catch {}

    lastYieldReason = '';
    const menuScript = buildNativeContextMenuI18nScript({ enabled: contextMenuI18n, dict: menuDict, bindingName });
    const fullPrePaint = [menuScript, prePaintSource].filter(Boolean).join('\n;\n');

    if (entry.evalScriptId) {
      await entry.session.send('Page.removeScriptToEvaluateOnNewDocument', { identifier: entry.evalScriptId }).catch(() => {});
      entry.evalScriptId = '';
    }
    if (fullPrePaint) {
      const addRes = await entry.session.send('Page.addScriptToEvaluateOnNewDocument', { source: fullPrePaint }, 3500).catch(() => null);
      if (addRes && addRes.identifier) entry.evalScriptId = addRes.identifier;
      try {
        await entry.session.evaluate(fullPrePaint, { timeoutMs: 4500 });
      } catch (err) {
        lastError = err?.message || String(err);
        return { ok: false, yielded: false, reason: 'evaluate-failed', message: lastError, injected: false };
      }
    }
    if (payloadExpr) {
      try {
        await entry.session.evaluate(payloadExpr, { timeoutMs: 4500 });
      } catch (err) {
        lastError = err?.message || String(err);
        return { ok: false, yielded: false, reason: 'evaluate-failed', message: lastError, injected: false };
      }
    }
    let radarReport = null;
    if (Array.isArray(radarChecks) && radarChecks.length > 0 && typeof entry.session.evaluate === 'function') {
      try {
        const rawRadar = await entry.session.evaluate(
          buildLiveRadarAndHealExpr(radarChecks, { enableGeometricHeal: enableGeometricHeal !== false }),
          { timeoutMs: 2200 },
        );
        if (rawRadar && typeof rawRadar === 'object') {
          radarReport = evaluateRadarReport({
            appId: 'antigravity',
            partStates: rawRadar.partStates || {},
            checks: radarChecks,
            geometricHealed: rawRadar.geometricHealed || [],
            elapsedMs: Number(rawRadar.elapsedMs) || 0,
          });
          lastRadarReport = radarReport;
        }
      } catch {}
    }
    return {
      ok: true,
      yielded: false,
      injected: true,
      targetId: target.id,
      prePaintIdentifier: entry.evalScriptId,
      radarReport,
    };
  }

  function status() {
    return {
      appId: 'antigravity',
      cdpAutoRelaunch: Boolean(cdpAutoRelaunch),
      coexistYield: Boolean(lastYieldReason),
      lastYieldReason,
      lastError,
      lockHeld: Boolean(lockHandle),
      radarReport: lastRadarReport,
      activeSessions: [...sessions.entries()].map(([id, e]) => ({
        targetId: id,
        port: e.port,
        hasPrePaintScript: Boolean(e.evalScriptId),
        closed: Boolean(e.session?.closed),
      })),
    };
  }

  async function onGuardianTick(ctx = {}) {
    const rawCoexist = ctx.coexistMode || (ctx.store?.global?.startupMode === 'coexist-yield' ? 'coexist-yield' : 'standalone');
    const coexistMode = String(rawCoexist || '').trim().toLowerCase();
    const appCfg = ctx.store?.apps?.antigravity;
    const yieldCheck = shouldYieldAntigravity({ coexistMode, detectConflictFn });
    if (yieldCheck.yield || (appCfg && appCfg.skinEnabled === false)) {
      lastYieldReason = yieldCheck.yield ? yieldCheck.reason : 'disabled-by-user';
      await disconnectAll();
      return { ok: true, yielded: true, reason: lastYieldReason };
    }
    const found = await resolvePortAndTargets();
    if (!found || !found.targets.length) {
      return { ok: true, yielded: false, attached: false, reason: 'no-live-cdp-port' };
    }
    const results = [];
    for (const t of found.targets) {
      results.push(await syncTarget(t, {
        port: found.port,
        prePaintSource: ctx.prePaintSource || '',
        payloadExpr: ctx.payloadExpr || '',
        contextMenuI18n: ctx.contextMenuI18n !== false,
        coexistMode,
        radarChecks: Array.isArray(ctx.radarChecks) ? ctx.radarChecks : null,
        enableGeometricHeal: ctx.enableGeometricHeal !== false,
      }));
    }
    const latestRadar = results.find((r) => r && r.radarReport)?.radarReport || lastRadarReport;
    return { ok: true, yielded: false, attached: results.some((r) => r.injected), radarReport: latestRadar, results };
  }

  function registerRoutes(ctx = {}) {
    const routes = [
      {
        method: 'GET',
        path: '/api/cdp/antigravity/status',
        handler: async (_req, _res, helpers) => {
          const payload = { ok: true, ...status() };
          if (helpers && typeof helpers.sendJson === 'function') {
            return helpers.sendJson(200, payload);
          }
          return { status: 200, body: payload };
        },
      },
      {
        method: 'POST',
        path: '/api/cdp/relaunch',
        handler: async (req, _res, helpers) => {
          let body = {};
          if (helpers && typeof helpers.readJsonBody === 'function') {
            body = (await helpers.readJsonBody().catch(() => ({}))) || {};
          } else if (req && typeof req === 'object' && !('method' in req) && !('socket' in req)) {
            body = req;
          }
          const res = relaunchAntigravityWithCdp({
            exePath: body.exePath || ctx.exePath || '',
            port: body.port ?? 0,
            explicit: body.explicit !== false,
            cdpAutoRelaunch,
            coexistMode: body.coexistMode || ctx.coexistMode || 'standalone',
            spawnFn,
          });
          const code = res.ok ? 200 : 400;
          if (helpers && typeof helpers.sendJson === 'function') {
            return helpers.sendJson(code, res);
          }
          return { status: code, body: res };
        },
      },
    ];
    if (typeof ctx.addRoute === 'function') {
      for (const r of routes) ctx.addRoute(r.method, r.path, r.handler);
    } else if (typeof ctx.route === 'function') {
      for (const r of routes) ctx.route(r.method, r.path, r.handler);
    }
    return { available: true, routes };
  }

  return {
    cdpAutoRelaunch: Boolean(cdpAutoRelaunch),
    status,
    syncTarget,
    disconnectAll,
    onGuardianTick,
    registerRoutes,
    relaunch: (opts = {}) => relaunchAntigravityWithCdp({ ...opts, cdpAutoRelaunch, spawnFn }),
  };
}

const defaultController = createAntigravityCdpController();
const controllersByDataDir = new Map();

function getControllerForDataDir(dataDir = '') {
  const key = String(dataDir || '').trim();
  if (!key) return defaultController;
  let ctl = controllersByDataDir.get(key);
  if (!ctl) {
    ctl = createAntigravityCdpController({ dataDir: key });
    controllersByDataDir.set(key, ctl);
  }
  return ctl;
}

export async function syncAntigravityPersistentTarget({
  dataDir = '',
  target,
  port = 0,
  prePaintSource = '',
  payloadExpr = '',
  contextMenuI18n = true,
  menuDict = DEFAULT_CONTEXT_MENU_DICT,
  coexistMode = 'standalone',
  forceTakeover = false,
  radarChecks = null,
  enableGeometricHeal = true,
} = {}) {
  const ctl = getControllerForDataDir(dataDir);
  if (!target || typeof target !== 'object') {
    return { ok: false, yielded: false, reason: 'missing-target', injected: false };
  }
  return ctl.syncTarget(target, {
    port,
    prePaintSource,
    payloadExpr,
    contextMenuI18n,
    menuDict,
    coexistMode,
    forceTakeover,
    radarChecks,
    enableGeometricHeal,
  });
}

export function registerRoutes(ctx = {}) {
  return getControllerForDataDir(ctx.dataDir).registerRoutes(ctx);
}

export function onGuardianTick(ctx = {}) {
  return getControllerForDataDir(ctx.dataDir).onGuardianTick(ctx);
}
