#!/usr/bin/env node
// Unified Authoritative Single-Daemon Backend for DreamSkin Prism v5.0.0.
// Shared by Windows/macOS standalone shell and Antigravity Sidecar (zero split-brain).
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { VERSION } from './core/version.mjs';
import { rootDir } from './core/env.mjs';
import { acquireOrReuseDaemonLock } from './core/daemon-lock.mjs';
import { createFocusArbiter } from './core/focus-arbiter.mjs';
import { createMultiAppGuardian } from './core/multi-app-guardian.mjs';
import { resolveAppIcon } from './core/app-icons.mjs';
import { buildObsidianTakeoverGuidance, detectObsidianPrismActive } from './core/conflicts.mjs';
import { loadServiceRegistry } from './core/service-registry.mjs';
import { applySafeUpdate, rollbackSafeUpdate, verifyTargetWritable } from './core/services/updater.mjs';
import {
  getBuiltinDynamicTheme,
  listBuiltinDynamicThemes,
  materializeDynamicTheme,
} from './prism/dynamic-themes/index.mjs';
import { appRuntimeById, listRuntimeProfiles } from './core/app-runtime.mjs';
import {
  COLOR_SCHEMES,
  COLOR_SCHEME_IDS,
  COMPANION_POSITIONS,
  COMPANION_STYLES,
  DEFAULT_V5_STORE,
  EXCLUDED_HOST_FEATURES,
  SKIN_MODES,
  SKIN_MODE_DEFS,
  projectV5ToV4Store,
  resolveAppEffectiveConfig,
  resolveSkinComposition,
  sanitizeConfig,
  sanitizeV5Store,
  SCENE_PRESETS,
  SCENE_PRESET_IDS,
} from './prism/shared/schema.mjs';
import { createDshPluginChannel, resolveDshDataDir } from './channels/dsh-plugin.mjs';
import { createWallpaperPrismEngine, resolveDefaultPrismDataDir } from './prism/engine/index.mjs';
import {
  disableAppShortcutAutoLoad,
  enableAppShortcutAutoLoad,
  inspectAppShortcuts,
} from './prism/cdp/shortcuts.mjs';
import { migrateV3DataIfNeeded } from './store/migrate-v3.mjs';
import { migrateV4ToV5IfNeeded, resolveV5DataDir } from './store/migrate-v4.mjs';
import { exportV5Preset, importV5Preset } from './store/presets.mjs';
import { importLegacyDsskin } from './theme/dsskin-compat.mjs';
import { fetchTheme, listGallery } from './store/gallery.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const STUDIO_DIST_HTML = join(__dirname, 'studio-ui', 'dist', 'index.html');
const MAX_JSON_BYTES = 16 * 1024 * 1024;
const MAX_UPLOAD_BYTES = 512 * 1024 * 1024;
const DEFAULT_STANDALONE_PORT = 17420;

const PRELOAD_SHIM_JS = `(function() {
  var params = new URLSearchParams(window.location.search);
  var boot = window.__SIDECAR_BOOT__ || {};
  var token = params.get('token') || boot.token || '';
  window.addEventListener('message', function(event) {
    if (!event.data || typeof event.data !== 'object') return;
    if (event.data.type === 'theme-change') {
      var vars = (event.data.payload && event.data.payload.cssVariables) || {};
      Object.keys(vars).forEach(function(k) { document.documentElement.style.setProperty(k, vars[k]); });
      window.dispatchEvent(new CustomEvent('prism-host-theme', { detail: vars }));
    }
  });
  function secureFetch(url, options) {
    var init = Object.assign({}, options || {});
    var headers = new Headers(init.headers || {});
    if (token) headers.set('X-Sidecar-Token', token);
    if (init.body && typeof init.body === 'string' && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    init.headers = headers;
    return window.fetch(url, init);
  }
  if (!window.sidecar) {
    window.sidecar = { fetch: secureFetch };
  }
})();`;

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = MAX_JSON_BYTES) {
  return new Promise((resolvePromise, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('JSON body too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (total === 0) { resolvePromise({}); return; }
      try { resolvePromise(JSON.parse(Buffer.concat(chunks).toString('utf8'))); }
      catch (err) { reject(new Error(`Invalid JSON: ${err.message}`)); }
    });
    req.on('error', reject);
  });
}

function readRawBody(req, maxBytes = MAX_UPLOAD_BYTES) {
  return new Promise((resolvePromise, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (c) => {
      total += c.length;
      if (total > maxBytes) {
        reject(new Error('Upload exceeds 512 MB limit'));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => resolvePromise(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function tokenEquals(expected, actual) {
  if (!expected) return true;
  if (!actual || typeof actual !== 'string') return false;
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(actual, 'utf8');
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

function renderStudioHtml(token) {
  const fallback = `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><title>梦境换肤 Prism v5</title><script src="/preload.js"></script></head><body><div id="app">梦境换肤 Prism Studio v5 加载中…</div></body></html>`;
  const raw = existsSync(STUDIO_DIST_HTML) ? readFileSync(STUDIO_DIST_HTML, 'utf8') : fallback;
  const bootTag = `<script>window.__SIDECAR_BOOT__=${JSON.stringify({ token, version: VERSION })};</script>`;
  let html = raw.includes('</head>') ? raw.replace('</head>', `${bootTag}\n</head>`) : `${bootTag}\n${raw}`;
  if (token) html = html.replace(/src=(["'])\/preload\.js\1/g, `src=$1/preload.js?token=${encodeURIComponent(token)}$1`);
  return html;
}

function writeJsonAtomic(targetPath, data) {
  mkdirSync(dirname(targetPath), { recursive: true });
  const tmp = `${targetPath}.tmp.${process.pid}.${Date.now()}`;
  writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n', 'utf8');
  try {
    renameSync(tmp, targetPath);
  } catch {
    writeFileSync(targetPath, JSON.stringify(data, null, 2) + '\n', 'utf8');
    try { if (existsSync(tmp)) unlinkSync(tmp); } catch {}
  }
}

function listenWithFallback(server, preferredPort) {
  return new Promise((resolvePromise, reject) => {
    const onError = (err) => {
      if (err && err.code === 'EADDRINUSE' && preferredPort === DEFAULT_STANDALONE_PORT) {
        server.removeListener('error', onError);
        server.once('error', reject);
        server.listen(0, '127.0.0.1', () => resolvePromise(server.address().port));
        return;
      }
      reject(err);
    };
    server.once('error', onError);
    server.listen(preferredPort, '127.0.0.1', () => {
      server.removeListener('error', onError);
      resolvePromise(server.address().port);
    });
  });
}

export async function startStudioDaemon(opts = {}) {
  // Media/cache root inherits existing %LOCALAPPDATA%\DreamSkin\v4 cleanly
  const mediaDir = resolveDefaultPrismDataDir(opts.dataDir || '');
  const v5Dir = opts.v5DataDir
    ? resolve(opts.v5DataDir)
    : opts.dataDir
      ? (basename(mediaDir).toLowerCase() === 'v4' ? join(dirname(mediaDir), 'v5') : mediaDir)
      : resolveV5DataDir();

  mkdirSync(mediaDir, { recursive: true });
  mkdirSync(v5Dir, { recursive: true });

  const legacyRoot = opts.legacyRoot || rootDir();
  const lockFile = join(v5Dir, 'daemon.lock.json');
  const v5StoreFile = join(v5Dir, 'v5-store.json');

  // 1. Check if another live primary daemon already owns this v5 dataDir (prevent split-brain)
  const preCheck = await acquireOrReuseDaemonLock({
    lockFile,
    port: 0,
    token: '',
    version: VERSION,
    pid: process.pid,
    probeFn: opts.probeFn,
  }).catch(() => null);

  if (preCheck && preCheck.role === 'reuse') {
    const lk = preCheck.lock;
    return {
      role: 'reuse',
      port: lk.port,
      token: lk.token,
      mediaPort: lk.mediaPort,
      mediaOrigin: lk.mediaPort ? `http://127.0.0.1:${lk.mediaPort}` : '',
      url: `http://127.0.0.1:${lk.port}/?token=${encodeURIComponent(lk.token)}`,
      close: async () => {},
    };
  }
  preCheck?.release?.();

  // 2. Read-only one-time migration from DreamSkin v3 legacy data
  const uploadsDir = join(mediaDir, 'uploads');
  if (!opts.skipV3Migration) {
    try {
      migrateV3DataIfNeeded({ legacyRoot, v4DataDir: mediaDir, uploadDir: uploadsDir });
    } catch {
      // non-fatal
    }
  }

  // 3. Lossless v4-store.json -> v4-store.v4.bak.json + v5-store.json migration
  let v4Migration = { migrated: false, mediaRoot: mediaDir };
  if (!opts.skipV4Migration) {
    try {
      v4Migration = migrateV4ToV5IfNeeded({ v4Dir: mediaDir, v5Dir });
    } catch {
      // non-fatal
    }
  }

  // 4. Boot Prism media & wallpaper engine on preserved mediaDir
  const engine = await createWallpaperPrismEngine({
    dataDir: mediaDir,
    mediaPort: opts.mediaPort ?? 0,
    steamRoot: opts.steamRoot,
    includeDefaultPictures: opts.includeDefaultPictures,
    skipStartupScan: opts.skipStartupScan,
    disableDeferredScan: opts.disableDeferredScan,
  });

  // 5. Load or initialize v5 modular multi-app store
  let v5Store = sanitizeV5Store(DEFAULT_V5_STORE);
  try {
    if (existsSync(v5StoreFile)) {
      v5Store = sanitizeV5Store(JSON.parse(readFileSync(v5StoreFile, 'utf8').replace(/^\uFEFF/, '')));
    } else if (v4Migration?.v5Store) {
      v5Store = sanitizeV5Store(v4Migration.v5Store);
    } else {
      v5Store = sanitizeV5Store({ version: 5, global: { ...DEFAULT_V5_STORE.global, ...engine.getConfig() }, apps: DEFAULT_V5_STORE.apps });
    }
  } catch {
    v5Store = sanitizeV5Store({ version: 5, global: { ...DEFAULT_V5_STORE.global, ...engine.getConfig() }, apps: DEFAULT_V5_STORE.apps });
  }

  function saveV5Store() {
    writeJsonAtomic(v5StoreFile, v5Store);
  }
  saveV5Store();

  const focusArbiter = createFocusArbiter({
    enabled: v5Store.global.focusFreezeEnabled !== false,
    pauseOnBattery: v5Store.global.pauseOnBattery !== false,
  });

  let cachedLibItems = [];
  const getActiveItemForApp = (_appId, effCfg) => {
    const wid = effCfg?.activeWallpaperId || '';
    return cachedLibItems.find((i) => i.id === wid) || engine.getActiveItem() || cachedLibItems[0] || null;
  };

  const dshChannel = createDshPluginChannel({
    dataDir: (id) => {
      if (id === 'dsh' && !opts.isolateDshDir && !opts.legacyRoot) {
        const d = resolveDshDataDir();
        mkdirSync(d, { recursive: true });
        return d;
      }
      const d = join(legacyRoot, id);
      mkdirSync(d, { recursive: true });
      return d;
    },
  });

  const token = String(opts.token || randomBytes(24).toString('hex'));
  const pluginRoot = opts.pluginRoot || resolve(__dirname, '..');
  const i18nOverrideFile = join(v5Dir, 'i18n.override.json');

  function resolveCoexistMode() {
    if (!v5Store.global.skinEnabled || v5Store.global.startupMode === 'disabled') return 'disabled';
    const obs = detectObsidianPrismActive();
    if (obs.active) return 'coexist-yield';
    return 'standalone';
  }

  const daemonCloseHooks = [];

  // 6. Dynamically mount downstream M2~M6 services without static coupling
  const serviceRegistry = await loadServiceRegistry({
    rootDir: pluginRoot,
    ctx: {
      dataDir: mediaDir,
      v5Dir,
      get coexistMode() {
        return resolveCoexistMode();
      },
      getV5Store: () => v5Store,
      setV5Store: (next) => {
        v5Store = sanitizeV5Store(next);
        saveV5Store();
        return v5Store;
      },
      updateConfig: async (patch = {}) => {
        v5Store = sanitizeV5Store({
          ...v5Store,
          global: sanitizeConfig(patch, v5Store.global),
        });
        saveV5Store();
        await engine.updateConfig(v5Store.global);
        return v5Store.global;
      },
      saveV5Store,
      engine,
      focusArbiter,
      token,
      onClose: (fn) => {
        if (typeof fn === 'function') daemonCloseHooks.push(fn);
      },
    },
  });

  const guardian = createMultiAppGuardian({
    dataDir: mediaDir,
    v5Dir,
    legacyRootDir: legacyRoot,
    dshPlugin: dshChannel,
    getV5Store: () => v5Store,
    getV4Store: () => projectV5ToV4Store(v5Store),
    getActiveItemForApp,
    getMediaOrigin: () => engine.getMediaOrigin(),
    focusArbiter,
    guardianHooks: serviceRegistry.guardianHooks,
    skipInitialScan: Boolean(opts.skipInitialAppsScan),
  });

  async function buildFullState() {
    const lib = await engine.listLibrary();
    cachedLibItems = Array.isArray(lib?.items) ? lib.items : [];
    const coexistMode = resolveCoexistMode();
    return {
      ok: true,
      version: VERSION,
      pid: process.pid,
      mediaOrigin: engine.getMediaOrigin(),
      coexistMode,
      takeoverGuidance: buildObsidianTakeoverGuidance(),
      loadedServices: serviceRegistry.loaded,
      v5Store,
      v4Store: projectV5ToV4Store(v5Store),
      apps: guardian.listAppsFast(),
      items: cachedLibItems,
      dynamicThemes: listBuiltinDynamicThemes(),
      stats: engine.getStats(),
      presets: await engine.listPresets(),
      scenePresets: SCENE_PRESETS,
      scenePresetIds: SCENE_PRESET_IDS,
      colorSchemes: COLOR_SCHEMES,
      colorSchemeIds: COLOR_SCHEME_IDS,
      skinModes: SKIN_MODE_DEFS,
      skinModeIds: SKIN_MODES,
      companionStyles: COMPANION_STYLES,
      companionPositions: COMPANION_POSITIONS,
      excludedHostFeatures: EXCLUDED_HOST_FEATURES,
      focus: focusArbiter.snapshot(),
    };
  }

  const server = createServer(async (req, res) => {
    try {
      const u = new URL(req.url || '/', 'http://127.0.0.1');
      const pathname = u.pathname;
      const method = (req.method || 'GET').toUpperCase();

      if (method === 'OPTIONS') {
        res.writeHead(204, {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, X-Sidecar-Token, X-Filename',
        });
        res.end();
        return;
      }

      if (method === 'GET' && pathname === '/api/ping') {
        sendJson(res, 200, { ok: true, pid: process.pid, version: VERSION, mode: 'primary' });
        return;
      }

      if (method === 'GET' && pathname === '/api/health') {
        const mem = process.memoryUsage();
        sendJson(res, 200, {
          ok: true,
          pid: process.pid,
          version: VERSION,
          coexistMode: resolveCoexistMode(),
          obsidianPrismActive: detectObsidianPrismActive().active,
          memoryMb: Math.round((mem.rss / (1024 * 1024)) * 10) / 10,
          cpuDegrade: false,
          loadedServices: serviceRegistry.loaded,
        });
        return;
      }

      if (method === 'GET' && pathname === '/preload.js') {
        res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end(PRELOAD_SHIM_JS);
        return;
      }

      if (method === 'GET' && (pathname === '/' || pathname === '/index.html')) {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end(renderStudioHtml(token));
        return;
      }

      // All POST routes require X-Sidecar-Token
      if (method === 'POST') {
        const supplied = String(req.headers['x-sidecar-token'] || u.searchParams.get('token') || '');
        if (!tokenEquals(token, supplied)) {
          sendJson(res, 401, { ok: false, error: 'Unauthorized: missing or invalid X-Sidecar-Token' });
          return;
        }
      }

      if (method === 'GET' && pathname === '/api/state') {
        sendJson(res, 200, await buildFullState());
        return;
      }

      if (method === 'GET' && pathname === '/api/v5/config') {
        sendJson(res, 200, { ok: true, version: VERSION, v5Store, v4Store: projectV5ToV4Store(v5Store) });
        return;
      }

      if (method === 'POST' && pathname === '/api/v5/config') {
        const body = await readJsonBody(req);
        let nextGlobal = v5Store.global;
        if (body.global && typeof body.global === 'object') {
          nextGlobal = sanitizeConfig(body.global, v5Store.global);
        } else if (!body.appId && !body.apps && Object.keys(body).length > 0) {
          nextGlobal = sanitizeConfig(body, v5Store.global);
        }
        const nextApps = { ...(v5Store.apps || {}) };
        if (body.appId && body.patch && typeof body.patch === 'object') {
          const prev = nextApps[body.appId] || { skinEnabled: true, inheritGlobal: false, overrides: {} };
          nextApps[body.appId] = {
            skinEnabled: typeof body.patch.skinEnabled === 'boolean' ? body.patch.skinEnabled : prev.skinEnabled,
            inheritGlobal: typeof body.patch.inheritGlobal === 'boolean' ? body.patch.inheritGlobal : false,
            overrides: { ...(prev.overrides || {}), ...body.patch },
          };
        }
        if (body.apps && typeof body.apps === 'object') {
          for (const [aid, entry] of Object.entries(body.apps)) {
            if (entry && typeof entry === 'object') nextApps[aid] = entry;
          }
        }
        v5Store = sanitizeV5Store({ ...v5Store, global: nextGlobal, apps: nextApps });
        saveV5Store();
        await engine.updateConfig(v5Store.global);
        focusArbiter.setOptions({
          enabled: v5Store.global.focusFreezeEnabled !== false,
          pauseOnBattery: v5Store.global.pauseOnBattery !== false,
        });
        sendJson(res, 200, { ok: true, v5Store, v4Store: projectV5ToV4Store(v5Store) });
        return;
      }

      if (method === 'POST' && pathname === '/api/v5/presets/export') {
        const body = await readJsonBody(req);
        const preset = exportV5Preset(v5Store.global, {
          name: body.name || 'DreamSkin v5 Preset',
          author: body.author || '',
        });
        sendJson(res, 200, { ok: true, preset });
        return;
      }

      if (method === 'POST' && pathname === '/api/v5/presets/import') {
        const body = await readJsonBody(req);
        try {
          const payload = body.preset || body;
          const imported = importV5Preset(payload, v5Store.global, { targetAppId: body.targetAppId || '' });
          if (body.apply !== false) {
            v5Store = sanitizeV5Store({ ...v5Store, global: imported.config });
            saveV5Store();
            await engine.updateConfig(v5Store.global);
          }
          sendJson(res, 200, { ok: true, imported, v5Store });
        } catch (err) {
          sendJson(res, 400, { ok: false, error: err?.message || String(err) });
        }
        return;
      }

      if (method === 'POST' && pathname === '/api/v5/takeover/obsidian-prism') {
        // Strictly never mutates ~/.gemini/config/config.json automatically; returns explicit safe guidance
        const guidance = buildObsidianTakeoverGuidance();
        sendJson(res, 200, guidance);
        return;
      }

      if (method === 'GET' && pathname === '/api/mirror/active-payload') {
        sendJson(res, 200, {
          ok: true,
          version: VERSION,
          payload: engine.getActivePayload(),
          v5Store,
        });
        return;
      }

      if (pathname === '/api/i18n/override') {
        if (method === 'GET') {
          let fileOverrides = {};
          try {
            if (existsSync(i18nOverrideFile)) {
              const raw = JSON.parse(readFileSync(i18nOverrideFile, 'utf8').replace(/^\uFEFF/, ''));
              fileOverrides = raw?.overrides && typeof raw.overrides === 'object' ? raw.overrides : (raw && typeof raw === 'object' ? raw : {});
            }
          } catch {}
          const merged = { ...(v5Store.global.i18nOverrides || {}), ...fileOverrides };
          sendJson(res, 200, { ok: true, overrides: merged, filePath: i18nOverrideFile });
          return;
        }
        if (method === 'POST') {
          const body = await readJsonBody(req);
          let current = { ...(v5Store.global.i18nOverrides || {}) };
          try {
            if (existsSync(i18nOverrideFile)) {
              const raw = JSON.parse(readFileSync(i18nOverrideFile, 'utf8').replace(/^\uFEFF/, ''));
              const fromDisk = raw?.overrides && typeof raw.overrides === 'object' ? raw.overrides : (raw && typeof raw === 'object' ? raw : {});
              current = { ...current, ...fromDisk };
            }
          } catch {}
          let nextOverrides = current;
          if (body.overrides && typeof body.overrides === 'object' && !Array.isArray(body.overrides)) {
            nextOverrides = body.replace ? { ...body.overrides } : { ...current, ...body.overrides };
          } else if (typeof body.key === 'string' && body.key.trim()) {
            if (body.value === null || body.value === undefined) {
              nextOverrides = { ...current };
              delete nextOverrides[body.key.trim()];
            } else {
              nextOverrides = { ...current, [body.key.trim()]: String(body.value) };
            }
          }
          v5Store = sanitizeV5Store({
            ...v5Store,
            global: { ...v5Store.global, i18nOverrides: nextOverrides },
          });
          saveV5Store();
          writeJsonAtomic(i18nOverrideFile, { version: 1, updatedAt: new Date().toISOString(), overrides: v5Store.global.i18nOverrides });
          sendJson(res, 200, { ok: true, overrides: v5Store.global.i18nOverrides, filePath: i18nOverrideFile });
          return;
        }
      }

      if (method === 'GET' && pathname === '/api/updater/status') {
        const target = u.searchParams.get('targetDir') || pluginRoot;
        const guard = verifyTargetWritable(target);
        sendJson(res, 200, { ok: true, version: VERSION, targetDir: resolve(target), ...guard });
        return;
      }

      if (method === 'POST' && pathname === '/api/updater/apply') {
        const body = await readJsonBody(req);
        const resUp = await applySafeUpdate({
          targetDir: body.targetDir || pluginRoot,
          stagingSourceDir: body.stagingSourceDir || '',
          expectedChecksums: body.expectedChecksums || {},
          entryRelativePaths: body.entryRelativePaths || [],
        });
        sendJson(res, resUp.ok ? 200 : (resUp.blocked ? 403 : 400), resUp);
        return;
      }

      if (method === 'POST' && pathname === '/api/updater/rollback') {
        const body = await readJsonBody(req);
        const resRb = await rollbackSafeUpdate({ targetDir: body.targetDir || pluginRoot });
        sendJson(res, resRb.ok ? 200 : (resRb.blocked ? 403 : 400), resRb);
        return;
      }

      if (method === 'GET' && pathname === '/api/library') {
        const lib = await engine.listLibrary();
        cachedLibItems = Array.isArray(lib?.items) ? lib.items : [];
        sendJson(res, 200, { ok: true, ...lib, stats: engine.getStats() });
        return;
      }

      if (method === 'POST' && pathname === '/api/library/scan') {
        const lib = await engine.listLibrary({ refresh: true });
        sendJson(res, 200, { ok: true, ...lib, stats: engine.getStats() });
        return;
      }

      if (method === 'POST' && pathname === '/api/library/upload') {
        const filename = decodeURIComponent(String(req.headers['x-filename'] || u.searchParams.get('filename') || 'upload.png'));
        const contentType = String(req.headers['content-type'] || 'application/octet-stream');
        const buf = await readRawBody(req);
        const up = await engine.uploadBuffer(buf, { filename, contentType });
        sendJson(res, 200, up);
        return;
      }

      if (method === 'POST' && pathname === '/api/library/import-url') {
        const body = await readJsonBody(req);
        const rawUrl = String(body.url || '').trim();
        if (!/^https?:\/\//i.test(rawUrl)) {
          sendJson(res, 400, { ok: false, error: '请输入以 http:// 或 https:// 开头的图片或视频直链' });
          return;
        }
        try {
          const resp = await fetch(rawUrl, { redirect: 'follow', signal: AbortSignal.timeout(25000) });
          if (!resp.ok) throw new Error(`下载失败（HTTP ${resp.status}）`);
          const len = Number(resp.headers.get('content-length') || 0);
          if (len > 120 * 1024 * 1024) throw new Error('文件超过 120 MB 上限');
          const ab = await resp.arrayBuffer();
          const buf = Buffer.from(ab);
          if (buf.length > 120 * 1024 * 1024) throw new Error('文件超过 120 MB 上限');
          const ct = String(resp.headers.get('content-type') || 'application/octet-stream').split(';')[0].trim();
          const urlPath = new URL(rawUrl).pathname;
          const baseName = decodeURIComponent(urlPath.split('/').pop() || 'remote-wallpaper');
          const extFallback = ct.includes('mp4') ? '.mp4' : ct.includes('webm') ? '.webm' : ct.includes('png') ? '.png' : ct.includes('webp') ? '.webp' : '.jpg';
          const filename = /\.[a-z0-9]{2,5}$/i.test(baseName) ? baseName : `${baseName}${extFallback}`;
          const up = await engine.uploadBuffer(buf, { filename, contentType: ct, title: String(body.title || '').trim() || filename.replace(/\.[^.]+$/, '') });
          const lib = await engine.listLibrary({ refresh: true });
          cachedLibItems = Array.isArray(lib?.items) ? lib.items : [];
          sendJson(res, 200, { ok: true, ...up });
        } catch (err) {
          sendJson(res, 400, { ok: false, error: err?.message || '在线链接导入失败' });
        }
        return;
      }

      if (method === 'GET' && pathname === '/api/dynamic-themes') {
        sendJson(res, 200, { ok: true, themes: listBuiltinDynamicThemes() });
        return;
      }

      const dynPreviewMatch = /^\/api\/dynamic-themes\/([a-z0-9-]+)\/preview\.html$/.exec(pathname);
      if (method === 'GET' && dynPreviewMatch) {
        const theme = getBuiltinDynamicTheme(dynPreviewMatch[1]);
        if (!theme) {
          res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('Not found');
          return;
        }
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=3600' });
        res.end(theme.html);
        return;
      }

      const dynInstallMatch = /^\/api\/dynamic-themes\/([a-z0-9-]+)\/install$/.exec(pathname);
      if (method === 'POST' && dynInstallMatch) {
        const id = dynInstallMatch[1];
        try {
          const mat = materializeDynamicTheme({ id, uploadDir: engine.store.getUploadDir() });
          const lib = await engine.listLibrary({ refresh: true });
          cachedLibItems = Array.isArray(lib?.items) ? lib.items : [];
          const matchedItem = cachedLibItems.find((it) => it.title === mat.theme.title || String(it.id || '').includes(id))
            || cachedLibItems.find((it) => it.kind === 'web' && it.title === mat.theme.title)
            || null;
          sendJson(res, 200, { ok: true, theme: { id: mat.theme.id, title: mat.theme.title, recommendedScheme: mat.theme.recommendedScheme }, item: matchedItem });
        } catch (err) {
          sendJson(res, 400, { ok: false, error: err?.message || '安装动态主题失败' });
        }
        return;
      }

      if (method === 'GET' && pathname === '/api/gallery') {
        try {
          const data = await listGallery({
            sort: u.searchParams.get('sort') || 'popular',
            offset: Number(u.searchParams.get('offset') || 0),
            limit: Number(u.searchParams.get('limit') || 18),
            q: u.searchParams.get('q') || '',
            style: u.searchParams.get('style') || '',
          });
          sendJson(res, 200, { ok: true, ...data });
        } catch (err) {
          sendJson(res, 200, { ok: false, items: [], error: err?.message || '连接在线主题库失败' });
        }
        return;
      }

      if (method === 'POST' && pathname === '/api/gallery/download') {
        const body = await readJsonBody(req);
        const entry = await fetchTheme(String(body.id || ''));
        if (entry?.image && existsSync(entry.image)) {
          const buf = readFileSync(entry.image);
          const up = await engine.uploadBuffer(buf, { filename: `${entry.key}.jpg`, title: entry.name });
          sendJson(res, 200, { ok: true, entry, uploaded: up.item });
        } else {
          sendJson(res, 200, { ok: true, entry });
        }
        return;
      }

      if (method === 'POST' && pathname === '/api/import/dsskin') {
        const body = await readJsonBody(req);
        const resImport = importLegacyDsskin({
          filePath: body.filePath,
          rawText: body.rawText,
          uploadDir: engine.store.getUploadDir(),
        });
        if (!resImport.ok) {
          sendJson(res, 400, resImport);
          return;
        }
        await engine.listLibrary({ refresh: true });
        sendJson(res, 200, resImport);
        return;
      }

      if (method === 'POST' && pathname === '/api/apps/refresh') {
        const apps = await guardian.refreshAppsStatus();
        sendJson(res, 200, { ok: true, apps });
        return;
      }

      if (method === 'POST' && pathname === '/api/config') {
        const patch = await readJsonBody(req);
        v5Store = sanitizeV5Store({
          ...v5Store,
          global: sanitizeConfig(patch, v5Store.global),
        });
        saveV5Store();
        await engine.updateConfig(v5Store.global);
        focusArbiter.setOptions({
          enabled: v5Store.global.focusFreezeEnabled !== false,
          pauseOnBattery: v5Store.global.pauseOnBattery !== false,
        });
        sendJson(res, 200, { ok: true, global: v5Store.global, focus: focusArbiter.snapshot() });
        return;
      }

      // DSH NEXT native dual-half plugin management routes
      const dshPluginMatch = /^\/api\/apps\/dsh\/plugin\/(status|install|uninstall|toggle)$/.exec(pathname);
      if (dshPluginMatch) {
        const action = dshPluginMatch[1];
        const profile = appRuntimeById('dsh');
        if (action === 'status' && method === 'GET') {
          const st = await dshChannel.status(profile);
          sendJson(res, 200, { ok: true, ...st });
          return;
        }
        if (action === 'install' && method === 'POST') {
          const body = await readJsonBody(req);
          if (body.consent !== true) {
            sendJson(res, 400, { ok: false, error: '安装 DSH 原生插件必须提供明确的 consent: true 同意标志' });
            return;
          }
          try {
            const ins = await dshChannel.install(profile, { consent: true });
            if (body.enable !== false) {
              await dshChannel.setEnabled(profile, true);
            }
            const st = await dshChannel.status(profile);
            sendJson(res, 200, { ok: true, ...ins, ...st });
          } catch (err) {
            sendJson(res, 400, { ok: false, error: err?.message || String(err) });
          }
          return;
        }
        if (action === 'uninstall' && method === 'POST') {
          const un = await dshChannel.uninstall(profile);
          const st = await dshChannel.status(profile);
          sendJson(res, 200, { ok: true, ...un, ...st });
          return;
        }
        if (action === 'toggle' && method === 'POST') {
          const body = await readJsonBody(req);
          const cur = await dshChannel.isEnabled(profile);
          const nextOn = typeof body.enabled === 'boolean' ? body.enabled : !cur;
          await dshChannel.setEnabled(profile, nextOn);
          const st = await dshChannel.status(profile);
          sendJson(res, 200, { ok: true, ...st });
          return;
        }
      }

      // Per-app routes: /api/apps/:appId/<action>
      const appMatch = /^\/api\/apps\/([a-z0-9-]+)\/(icon|config|apply|restore|wake|shortcuts|shortcuts\/enable|shortcuts\/disable|canary\/reset)$/.exec(pathname);
      if (appMatch) {
        const [, appId, action] = appMatch;
        if (action === 'icon' && method === 'GET') {
          const appRow = guardian.listAppsFast().find((a) => a.id === appId) || { id: appId };
          const iconRes = await resolveAppIcon({ app: appRow, dataDir: mediaDir, legacyRoot });
          res.writeHead(200, {
            'Content-Type': iconRes.contentType,
            'Cache-Control': 'public, max-age=3600',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Expose-Headers': 'X-Prism-Icon-Tone',
            'X-Prism-Icon-Tone': iconRes.tone || 'color',
          });
          res.end(iconRes.body);
          return;
        }
        if (action === 'config' && method === 'POST') {
          const patch = await readJsonBody(req);
          const prevEntry = v5Store.apps[appId] || { skinEnabled: true, inheritGlobal: false, overrides: {} };
          const prevEff = resolveAppEffectiveConfig(v5Store, appId);
          const sanitizedNext = sanitizeConfig(patch || {}, prevEff);
          const nextOverrides = { ...(prevEntry.overrides || {}), ...(patch || {}) };
          delete nextOverrides.inheritGlobal;
          if ('skinMode' in (patch || {}) || 'modules' in (patch || {})) {
            nextOverrides.skinMode = sanitizedNext.skinMode;
            nextOverrides.modules = sanitizedNext.modules;
          }
          const nextSkinEnabled = typeof patch.skinEnabled === 'boolean' ? patch.skinEnabled : prevEntry.skinEnabled;
          const inheritGlobal = typeof patch.inheritGlobal === 'boolean' ? patch.inheritGlobal : false;
          v5Store.apps[appId] = {
            skinEnabled: nextSkinEnabled,
            inheritGlobal,
            overrides: inheritGlobal ? {} : nextOverrides,
          };
          v5Store = sanitizeV5Store(v5Store);
          saveV5Store();
          const effective = resolveAppEffectiveConfig(v5Store, appId);
          const appRow = guardian.listAppsFast().find((a) => a.id === appId);
          const composition = resolveSkinComposition(effective, {
            appId,
            adapterMode: appRow?.mode || 'full',
            hasWallpaper: Boolean(effective.activeWallpaperId),
            hasPluginConflict: Boolean(appRow?.pluginConflicts?.length),
          });
          sendJson(res, 200, { ok: true, appId, entry: v5Store.apps[appId], effective, composition });
          return;
        }
        if (action === 'apply' && method === 'POST') {
          const body = await readJsonBody(req);
          if (!v5Store.apps[appId]) v5Store.apps[appId] = { skinEnabled: true, inheritGlobal: true, overrides: {} };
          else v5Store.apps[appId].skinEnabled = true;
          saveV5Store();
          const result = await guardian.applyApp(appId, { force: Boolean(body.force) });
          sendJson(res, 200, result);
          return;
        }
        if (action === 'wake' && method === 'POST') {
          guardian.resetCanary(appId);
          if (!v5Store.apps[appId]) v5Store.apps[appId] = { skinEnabled: true, inheritGlobal: true, overrides: {} };
          else v5Store.apps[appId].skinEnabled = true;
          saveV5Store();
          const result = await guardian.applyApp(appId, { force: true });
          sendJson(res, 200, result);
          return;
        }
        if (action === 'restore' && method === 'POST') {
          const prevEntry = v5Store.apps[appId] || { skinEnabled: false, inheritGlobal: true, overrides: {} };
          v5Store.apps[appId] = { ...prevEntry, skinEnabled: false };
          saveV5Store();
          const result = await guardian.restoreApp(appId);
          sendJson(res, 200, result);
          return;
        }
        if (action === 'canary/reset' && method === 'POST') {
          const entry = guardian.resetCanary(appId);
          sendJson(res, 200, { ok: true, appId, canary: entry });
          return;
        }
        if (action === 'shortcuts' && method === 'GET') {
          const profile = appRuntimeById(appId);
          const info = await inspectAppShortcuts({ app: profile, dataDir: mediaDir });
          sendJson(res, 200, { ok: true, ...info });
          return;
        }
        if (action === 'shortcuts/enable' && method === 'POST') {
          const profile = appRuntimeById(appId);
          const info = await enableAppShortcutAutoLoad({ app: profile, dataDir: mediaDir });
          sendJson(res, 200, info);
          return;
        }
        if (action === 'shortcuts/disable' && method === 'POST') {
          const profile = appRuntimeById(appId);
          const info = await disableAppShortcutAutoLoad({ app: profile, dataDir: mediaDir });
          sendJson(res, 200, info);
          return;
        }
      }

      if (method === 'POST' && pathname === '/api/sync') {
        const body = await readJsonBody(req);
        const fromId = String(body.from || 'antigravity');
        const sourceEff = resolveAppEffectiveConfig(v5Store, fromId);
        const allIds = listRuntimeProfiles().map((p) => p.id);
        const targets = Array.isArray(body.targets) && body.targets.length > 0
          ? body.targets.filter((id) => allIds.includes(id) && id !== fromId)
          : allIds.filter((id) => id !== fromId);
        const syncFields = [
          'skinMode', 'modules', 'companionStyle', 'companionPosition',
          'mascotSpec', 'prismaticCoat', 'rimTone', 'motionTier', 'ambientIntensity',
          'vividness', 'fontStyle', 'textStyle', 'habitatMode', 'codeFont', 'codeLigatures', 'sidebarCompact',
          'preset', 'activeWallpaperId', 'layoutMode', 'themeMode', 'colorScheme',
          'accentMode', 'customAccent', 'glassOpacity', 'glassBlur', 'scrimOpacity',
          'cornerStyle', 'borders', 'shadows', 'codeReadabilityMode', 'vignette',
          'appearance', 'codexNativeGeometry', 'lightPreset', 'darkAuraStyle',
        ];
        const snap = {};
        for (const k of syncFields) snap[k] = sourceEff[k];
        for (const tid of targets) {
          const prev = v5Store.apps[tid] || { skinEnabled: true, inheritGlobal: false, overrides: {} };
          v5Store.apps[tid] = {
            skinEnabled: prev.skinEnabled,
            inheritGlobal: false,
            overrides: { ...(prev.overrides || {}), ...snap },
          };
        }
        v5Store.syncTargets = targets;
        v5Store = sanitizeV5Store(v5Store);
        saveV5Store();
        sendJson(res, 200, { ok: true, from: fromId, syncedApps: targets });
        return;
      }

      if (method === 'POST' && pathname === '/api/restore-all') {
        const allIds = listRuntimeProfiles().map((p) => p.id);
        const results = [];
        for (const id of allIds) {
          const prev = v5Store.apps[id] || { skinEnabled: false, inheritGlobal: true, overrides: {} };
          v5Store.apps[id] = { ...prev, skinEnabled: false };
          results.push(await guardian.restoreApp(id));
        }
        saveV5Store();
        sendJson(res, 200, { ok: true, results });
        return;
      }

      if (method === 'POST' && pathname === '/api/focus') {
        const body = await readJsonBody(req);
        if (body.appId) {
          focusArbiter.reportFocus(body.appId, {
            focused: body.focused,
            visible: body.visible,
            dynamic: body.dynamic,
          });
        }
        if (typeof body.onBattery === 'boolean') {
          focusArbiter.setBatteryMode(body.onBattery);
        }
        await guardian.pushFocusDirectives();
        sendJson(res, 200, { ok: true, focus: focusArbiter.snapshot() });
        return;
      }

      if (method === 'POST' && pathname === '/api/playlists/step') {
        const body = await readJsonBody(req);
        const dir = Number(body.dir) < 0 ? -1 : 1;
        const step = await engine.stepPlaylist(dir);
        sendJson(res, 200, { ok: true, ...step });
        return;
      }

      // Dynamic service-registry route dispatch (M2~M6)
      for (const route of serviceRegistry.routes) {
        if (route.method === method && route.path === pathname) {
          const helpers = {
            url: u,
            readJsonBody: () => readJsonBody(req),
            sendJson: (s, p) => sendJson(res, s, p),
          };
          const result = route.handler.length <= 1
            ? await route.handler(method === 'POST' ? await readJsonBody(req) : Object.fromEntries(u.searchParams), res, helpers)
            : await route.handler(req, res, helpers);
          if (!res.headersSent && !res.writableEnded && result && typeof result === 'object' && ('body' in result || 'status' in result)) {
            sendJson(res, Number(result.status) || 200, result.body !== undefined ? result.body : result);
          }
          return;
        }
      }

      sendJson(res, 404, { ok: false, error: `Route not found: ${method} ${pathname}` });
    } catch (err) {
      sendJson(res, 500, { ok: false, error: err?.message || String(err) });
    }
  });

  const hasExplicitPort = opts.port !== undefined && opts.port !== null && opts.port !== '';
  const preferredPort = hasExplicitPort ? (Number(opts.port) || 0) : DEFAULT_STANDALONE_PORT;
  const boundPort = await listenWithFallback(server, preferredPort);
  const mediaOrigin = engine.getMediaOrigin();
  const mediaPort = mediaOrigin ? Number(new URL(mediaOrigin).port || 0) : 0;

  const lockHandle = await acquireOrReuseDaemonLock({
    lockFile,
    port: boundPort,
    token,
    mediaPort,
    version: VERSION,
    mode: opts.mode || 'daemon',
    pid: process.pid,
    probeFn: async () => ({ ok: false }),
  });

  if (opts.autoPoll !== false) {
    guardian.startPolling(Number(opts.pollMs) || 4500);
  }

  let closed = false;
  async function close() {
    if (closed) return;
    closed = true;
    guardian.stopPolling();
    await serviceRegistry.shutdownAll?.();
    for (const fn of [...daemonCloseHooks].reverse()) {
      try { await fn(); } catch {}
    }
    lockHandle.release();
    try { server.closeIdleConnections?.(); server.closeAllConnections?.(); } catch {}
    await new Promise((r) => server.close(() => r()));
    await engine.close();
  }

  return {
    role: 'primary',
    port: boundPort,
    token,
    mediaPort,
    mediaOrigin,
    dataDir: mediaDir,
    v5Dir,
    loadedServices: serviceRegistry.loaded,
    url: `http://127.0.0.1:${boundPort}/?token=${encodeURIComponent(token)}`,
    close,
  };
}

// Direct CLI boot: node src/studio-daemon.mjs [--port 0] [--print-json]
const isMain = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isMain) {
  const args = process.argv.slice(2);
  const argAt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
  const rawPort = argAt('--port') ?? process.env.DREAMSKIN_STUDIO_PORT ?? process.env.DREAMSKIN_PORT;
  const daemon = await startStudioDaemon({
    ...(rawPort !== undefined ? { port: Number(rawPort) } : {}),
    token: argAt('--token') || process.env.DREAMSKIN_STUDIO_TOKEN || '',
    dataDir: argAt('--data-dir') || '',
  });
  const info = { ok: true, role: daemon.role, port: daemon.port, token: daemon.token, url: daemon.url };
  console.log(JSON.stringify(info));
  if (daemon.role === 'reuse') {
    process.exit(0);
  }
  const shutdown = async () => {
    await daemon.close();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}
