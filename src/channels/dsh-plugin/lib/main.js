// dsh-plugin-dreamskin 宿主后端半体（DreamSkin Prism v5.0）：
// 1. 订阅 webserver/index-inject 首屏注入三层样式（零首帧闪烁）；
// 2. 通过 ctx.inject(['webserver'], ...) 暴露只读同源路由：
//    - GET /dsh-plugin-dreamskin/state（active-skin.css + active-payload.json 含 quotaSnapshot 镜像）
//    - GET /dsh-plugin-dreamskin/optical.js（本地光学与像素桌宠套件）
//    - GET /dsh-plugin-dreamskin/micro.js（按需编译的 active-micro.js 微交互片段）
// 3. 红线：仅读 %LOCALAPPDATA%\DreamSkin\dsh\ 本地文件，零外网请求、零读取会话/凭证/Cookie/浏览器存储。
import { existsSync, readFileSync, statSync, watch } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { applyLayers, removeLayers, parseSkinFile } from './overlay.js';

export const name = 'dsh-plugin-dreamskin';
export const VERSION = '{{version}}'.startsWith('{{') ? '5.0.0' : '{{version}}';
export const API_STATE_PATH = '/dsh-plugin-dreamskin/state';
export const API_OPTICAL_PATH = '/dsh-plugin-dreamskin/optical.js';
export const API_MICRO_PATH = '/dsh-plugin-dreamskin/micro.js';
export const API_RHINE_PATH = '/dsh-plugin-dreamskin/rhine.js';
export const API_ART_SCENE_PATH = '/dsh-plugin-dreamskin/art-scene.js';
export const API_ART_HOOK_PATH = '/dsh-plugin-dreamskin/art-hook';
export const API_AUTOPILOT_PATH = '/dsh-plugin-dreamskin/autopilot.js';
export const API_HAKIMI_PATH = '/dsh-plugin-dreamskin/hakimi.js';
export const API_HAKIMI_SPLASH_PATH = '/dsh-plugin-dreamskin/hakimi-splash.js';
const LAZY_ART_HOOK_INLINE_LIMIT = 65536;
const OPTICAL_BUNDLE_FILE = join(dirname(fileURLToPath(import.meta.url)), 'optical-bundle.js');
const RHINE_RUNTIME_FILE = join(dirname(fileURLToPath(import.meta.url)), 'rhine-runtime.js');
const ART_SCENE_BUNDLE_FILE = join(dirname(fileURLToPath(import.meta.url)), 'art-scene-bundle.js');
const AUTOPILOT_RUNTIME_FILE = join(dirname(fileURLToPath(import.meta.url)), 'ch27-context-autopilot.js');
const HAKIMI_SUITE_FILE = join(dirname(fileURLToPath(import.meta.url)), 'ch28-hakimi-suite.js');
const HAKIMI_SPLASH_FILE = join(dirname(fileURLToPath(import.meta.url)), 'hakimi-splash.js');
const EMPTY_MICRO_COMMENT = '/* dsh-plugin-dreamskin: micro-interactions idle */\n';

function resolveLocalAppData(env = process.env, platform = process.platform, home = homedir()) {
  if (env && typeof env.LOCALAPPDATA === 'string' && env.LOCALAPPDATA.trim()) {
    return env.LOCALAPPDATA.trim();
  }
  if (env && env.LOCALAPPDATA === '') return '';
  if (platform === 'darwin') {
    return join(home || homedir(), 'Library', 'Application Support');
  }
  return process.env.LOCALAPPDATA || join(home || homedir(), 'AppData', 'Local');
}

export function dshDataDir(env = process.env, platform = process.platform, home = homedir()) {
  return join(resolveLocalAppData(env, platform, home), 'DreamSkin', 'dsh');
}

export function skinFilePath(env = process.env) {
  return join(dshDataDir(env), 'active-skin.css');
}

export function payloadFilePath(env = process.env) {
  return join(dshDataDir(env), 'active-payload.json');
}

export function microFilePath(env = process.env) {
  return join(dshDataDir(env), 'active-micro.js');
}

export function loadLayers(env = process.env) {
  try { return parseSkinFile(readFileSync(skinFilePath(env), 'utf8')); } catch { return null; }
}

export function loadPayload(env = process.env) {
  try {
    const raw = readFileSync(payloadFilePath(env), 'utf8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

export function loadMicroScript(env = process.env) {
  try {
    const p = microFilePath(env);
    if (!existsSync(p)) return '';
    return readFileSync(p, 'utf8');
  } catch {
    return '';
  }
}

const _stateCache = new Map();
let _opticalBundleCache = { mtimeMs: -1, src: '' };
let _rhineRuntimeCache = { mtimeMs: -1, src: '' };
let _artSceneBundleCache = { mtimeMs: -1, src: '' };
let _autopilotRuntimeCache = { mtimeMs: -1, src: '' };
let _hakimiSuiteCache = { mtimeMs: -1, src: '' };
let _hakimiSplashCache = { mtimeMs: -1, src: '' };

export function readPayloadMtimeMs(env = process.env) {
  const pFile = payloadFilePath(env);
  try {
    if (existsSync(pFile)) return statSync(pFile).mtimeMs;
  } catch {}
  return 0;
}

function readLatestMtime(env) {
  const skinFile = skinFilePath(env);
  const pFile = payloadFilePath(env);
  const mFile = microFilePath(env);
  let mtimeMs = 0;
  try { if (existsSync(skinFile)) mtimeMs = Math.max(mtimeMs, statSync(skinFile).mtimeMs); } catch {}
  try { if (existsSync(pFile)) mtimeMs = Math.max(mtimeMs, statSync(pFile).mtimeMs); } catch {}
  try { if (existsSync(mFile)) mtimeMs = Math.max(mtimeMs, statSync(mFile).mtimeMs); } catch {}
  return mtimeMs;
}

function stateCacheKey(env = process.env) {
  const tag = env && env.LOCALAPPDATA === '' ? 'empty:' : 'dir:';
  return tag + resolve(dshDataDir(env));
}

export function loadArtHookPayload(env = process.env) {
  const payload = loadPayload(env);
  const v5 = payload && payload.v5 && typeof payload.v5 === 'object' ? payload.v5 : null;
  const hookSource = v5 && typeof v5.artSceneHookSource === 'string' ? v5.artSceneHookSource : '';
  if (!hookSource) return null;
  const artCfg = (v5 && v5.artScene) || (payload && payload.config && payload.config.artScene) || {};
  const meta = (v5 && v5.artSceneMeta) || null;
  const themeId = String((meta && meta.id) || artCfg.themeId || 'custom').trim().toLowerCase();
  const sig = `${themeId}:${hookSource.length}:${hookSource.slice(0, 32)}:${hookSource.slice(-32)}`;
  return { themeId, hookSource, meta, sig };
}

export function readSkinState(env = process.env) {
  const cacheKey = stateCacheKey(env);
  const mtimeMs = readLatestMtime(env);
  const payloadMtimeMs = readPayloadMtimeMs(env);
  const cached = _stateCache.get(cacheKey);
  if (cached && cached.mtimeMs === mtimeMs && cached.payloadMtimeMs === payloadMtimeMs) {
    return cached.state;
  }
  const layers = loadLayers(env);
  const rawPayload = loadPayload(env);
  const microSrc = loadMicroScript(env);
  const active = Boolean(layers && (layers.vars || layers.parts || layers.extra));
  let payload = active ? rawPayload : null;
  let artHookAvailable = false;
  let artHookSig = '';
  if (payload && payload.v5 && typeof payload.v5.artSceneHookSource === 'string' && payload.v5.artSceneHookSource) {
    const rawHook = payload.v5.artSceneHookSource;
    const artMeta = payload.v5.artSceneMeta || null;
    const artId = String((artMeta && artMeta.id) || (payload.v5.artScene && payload.v5.artScene.themeId) || 'custom').trim().toLowerCase();
    artHookAvailable = true;
    artHookSig = `${artId}:${rawHook.length}:${payloadMtimeMs}`;
    if (rawHook.length > LAZY_ART_HOOK_INLINE_LIMIT) {
      payload = {
        ...payload,
        v5: {
          ...payload.v5,
          artSceneHookSource: '',
        },
      };
    }
  }
  const state = {
    ok: true,
    version: VERSION,
    active,
    mtimeMs,
    payloadMtimeMs,
    microAvailable: Boolean(active && microSrc && microSrc.trim()),
    artHookAvailable,
    artHookSig,
    layers: active ? layers : { vars: '', parts: '', extra: '' },
    payload,
  };
  _stateCache.set(cacheKey, { mtimeMs, payloadMtimeMs, state });
  return state;
}

function readOpticalBundleCached() {
  try {
    const st = statSync(OPTICAL_BUNDLE_FILE);
    if (_opticalBundleCache.mtimeMs === st.mtimeMs && _opticalBundleCache.src) {
      return _opticalBundleCache.src;
    }
    const src = readFileSync(OPTICAL_BUNDLE_FILE, 'utf8');
    _opticalBundleCache = { mtimeMs: st.mtimeMs, src };
    return src;
  } catch {
    return '';
  }
}

function readRhineRuntimeCached() {
  try {
    const st = statSync(RHINE_RUNTIME_FILE);
    if (_rhineRuntimeCache.mtimeMs === st.mtimeMs && _rhineRuntimeCache.src) {
      return _rhineRuntimeCache.src;
    }
    const src = readFileSync(RHINE_RUNTIME_FILE, 'utf8');
    _rhineRuntimeCache = { mtimeMs: st.mtimeMs, src };
    return src;
  } catch {
    return '';
  }
}

function readAutopilotRuntimeCached() {
  try {
    const st = statSync(AUTOPILOT_RUNTIME_FILE);
    if (_autopilotRuntimeCache.mtimeMs === st.mtimeMs && _autopilotRuntimeCache.src) {
      return _autopilotRuntimeCache.src;
    }
    const src = readFileSync(AUTOPILOT_RUNTIME_FILE, 'utf8');
    _autopilotRuntimeCache = { mtimeMs: st.mtimeMs, src };
    return src;
  } catch {
    return '';
  }
}

function readHakimiSuiteCached() {
  try {
    const st = statSync(HAKIMI_SUITE_FILE);
    if (_hakimiSuiteCache.mtimeMs === st.mtimeMs && _hakimiSuiteCache.src) {
      return _hakimiSuiteCache.src;
    }
    const src = readFileSync(HAKIMI_SUITE_FILE, 'utf8');
    _hakimiSuiteCache = { mtimeMs: st.mtimeMs, src };
    return src;
  } catch {
    return '';
  }
}

function readHakimiSplashCached() {
  try {
    const st = statSync(HAKIMI_SPLASH_FILE);
    if (_hakimiSplashCache.mtimeMs === st.mtimeMs && _hakimiSplashCache.src) {
      return _hakimiSplashCache.src;
    }
    const src = readFileSync(HAKIMI_SPLASH_FILE, 'utf8');
    _hakimiSplashCache = { mtimeMs: st.mtimeMs, src };
    return src;
  } catch {
    return '';
  }
}

function readArtSceneBundleCached() {
  try {
    const st = statSync(ART_SCENE_BUNDLE_FILE);
    if (_artSceneBundleCache.mtimeMs === st.mtimeMs && _artSceneBundleCache.src) {
      return _artSceneBundleCache.src;
    }
    const src = readFileSync(ART_SCENE_BUNDLE_FILE, 'utf8');
    _artSceneBundleCache = { mtimeMs: st.mtimeMs, src };
    return src;
  } catch {
    return '';
  }
}

export function createSkinSync(opts = {}) {
  const env = opts.env || process.env;
  const getDoc = opts.document ? () => opts.document : () => (typeof document !== 'undefined' ? document : null);
  const sync = () => {
    const doc = getDoc();
    if (!doc) return false;
    const layers = loadLayers(env);
    if (layers) applyLayers(doc, layers); else removeLayers(doc);
    return true;
  };
  return { sync };
}

export function skinStyleRows(env = process.env) {
  const layers = loadLayers(env);
  if (!layers) return [];
  const rows = [];
  for (const css of [layers.vars, layers.parts, layers.extra]) {
    if (css) rows.push({ kind: 'style', text: css });
  }
  return rows;
}

function sendJson(response, status, body) {
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  });
  response.end(JSON.stringify(body));
}

function sendJs(response, status, body, cacheControl = 'no-store') {
  response.writeHead(status, {
    'content-type': 'application/javascript; charset=utf-8',
    'cache-control': cacheControl,
  });
  response.end(body);
}

export function apply(ctx, config = {}) {
  const env = config.env || process.env;
  const { sync } = createSkinSync({ env, document: config.document });
  const disposers = [];

  // 1) 首屏 HTML 样式注入（无闪烁）
  try {
    if (ctx && typeof ctx.on === 'function') {
      const off = ctx.on('webserver/index-inject', (table) => {
        try {
          if (!table || typeof table.push !== 'function') return;
          for (const row of skinStyleRows(env)) table.push(row);
        } catch {}
      });
      if (typeof off === 'function') disposers.push(off);
    }
  } catch {}

  // 2) 注册只读同源路由供前端半体热更新样式、光学套件与微交互片段
  try {
    if (ctx && typeof ctx.inject === 'function') {
      ctx.inject(['webserver'], (webCtx) => {
        const ws = webCtx && webCtx.webserver;
        if (!ws) return;
        const routeFn = typeof ws.addRoute === 'function'
          ? (p, h) => ws.addRoute(p, h, 'dreamskin: state')
          : typeof ws.route === 'function'
            ? (p, h) => ws.route(p, h)
            : null;
        if (!routeFn) return;
        const off = routeFn(API_STATE_PATH, (request, response) => {
          if (request && request.method && request.method !== 'GET') {
            response.writeHead(405, { allow: 'GET' });
            response.end();
            return;
          }
          const curMtime = readLatestMtime(env);
          let since = -1;
          try {
            const rawUrl = String((request && request.url) || '');
            const qIdx = rawUrl.indexOf('since=');
            if (qIdx >= 0) since = Number(rawUrl.slice(qIdx + 6).split('&')[0]);
          } catch {}
          if (Number.isFinite(since) && since >= 0 && since === curMtime) {
            sendJson(response, 200, { ok: true, unchanged: true, mtimeMs: curMtime, payloadMtimeMs: readPayloadMtimeMs(env) });
            return;
          }
          sendJson(response, 200, readSkinState(env));
        });
        if (typeof off === 'function') disposers.push(off);

        const offOpt = routeFn(API_OPTICAL_PATH, (request, response) => {
          if (request && request.method && request.method !== 'GET') {
            response.writeHead(405, { allow: 'GET' });
            response.end();
            return;
          }
          const src = readOpticalBundleCached();
          sendJs(response, src ? 200 : 404, src || '/* optical bundle unavailable */', 'no-cache');
        });
        if (typeof offOpt === 'function') disposers.push(offOpt);

        const offMicro = routeFn(API_MICRO_PATH, (request, response) => {
          if (request && request.method && request.method !== 'GET') {
            response.writeHead(405, { allow: 'GET' });
            response.end();
            return;
          }
          const src = loadMicroScript(env);
          sendJs(response, 200, src && src.trim() ? src : EMPTY_MICRO_COMMENT, 'no-store');
        });
        if (typeof offMicro === 'function') disposers.push(offMicro);

        const offRhine = routeFn(API_RHINE_PATH, (request, response) => {
          if (request && request.method && request.method !== 'GET') {
            response.writeHead(405, { allow: 'GET' });
            response.end();
            return;
          }
          const src = readRhineRuntimeCached();
          sendJs(response, src ? 200 : 404, src || '/* rhine runtime unavailable */', 'no-cache');
        });
        if (typeof offRhine === 'function') disposers.push(offRhine);

        const offArt = routeFn(API_ART_SCENE_PATH, (request, response) => {
          if (request && request.method && request.method !== 'GET') {
            response.writeHead(405, { allow: 'GET' });
            response.end();
            return;
          }
          const src = readArtSceneBundleCached();
          sendJs(response, src ? 200 : 404, src || '/* art scene bundle unavailable */', 'no-cache');
        });
        if (typeof offArt === 'function') disposers.push(offArt);

        const offArtHook = routeFn(API_ART_HOOK_PATH, (request, response) => {
          if (request && request.method && request.method !== 'GET') {
            response.writeHead(405, { allow: 'GET' });
            response.end();
            return;
          }
          const hookData = loadArtHookPayload(env);
          if (!hookData || !hookData.hookSource) {
            sendJson(response, 404, { ok: false, error: 'art hook unavailable' });
            return;
          }
          sendJson(response, 200, {
            ok: true,
            themeId: hookData.themeId,
            meta: hookData.meta,
            hookSource: hookData.hookSource,
          });
        });
        if (typeof offArtHook === 'function') disposers.push(offArtHook);

        const offAutopilot = routeFn(API_AUTOPILOT_PATH, (request, response) => {
          if (request && request.method && request.method !== 'GET') {
            response.writeHead(405, { allow: 'GET' });
            response.end();
            return;
          }
          const src = readAutopilotRuntimeCached();
          sendJs(response, src ? 200 : 404, src || '/* autopilot runtime unavailable */', 'no-cache');
        });
        if (typeof offAutopilot === 'function') disposers.push(offAutopilot);

        const offHakimi = routeFn(API_HAKIMI_PATH, (request, response) => {
          if (request && request.method && request.method !== 'GET') {
            response.writeHead(405, { allow: 'GET' });
            response.end();
            return;
          }
          const src = readHakimiSuiteCached();
          sendJs(response, src ? 200 : 404, src || '/* hakimi suite unavailable */', 'no-cache');
        });
        if (typeof offHakimi === 'function') disposers.push(offHakimi);

        const offHakimiSplash = routeFn(API_HAKIMI_SPLASH_PATH, (request, response) => {
          if (request && request.method && request.method !== 'GET') {
            response.writeHead(405, { allow: 'GET' });
            response.end();
            return;
          }
          const src = readHakimiSplashCached();
          sendJs(response, src ? 200 : 404, src || '/* hakimi splash unavailable */', 'no-cache');
        });
        if (typeof offHakimiSplash === 'function') disposers.push(offHakimiSplash);
      });
    }
  } catch {}

  // 3) 文件变更监听（200ms 防抖，杜绝连续写盘引发事件循环卡顿）
  try {
    const file = skinFilePath(env);
    if (existsSync(dirname(file))) {
      let watchTimer = null;
      const w = watch(dirname(file), { persistent: false }, () => {
        if (watchTimer) clearTimeout(watchTimer);
        watchTimer = setTimeout(() => {
          watchTimer = null;
          _stateCache.delete(stateCacheKey(env));
          sync();
        }, 200);
      });
      disposers.push(() => {
        if (watchTimer) clearTimeout(watchTimer);
        try { w.close(); } catch {}
      });
    }
  } catch {}

  sync();
  return () => {
    for (const d of disposers) { try { d(); } catch {} }
    const doc = typeof document !== 'undefined' ? document : null;
    if (doc) removeLayers(doc);
  };
}
