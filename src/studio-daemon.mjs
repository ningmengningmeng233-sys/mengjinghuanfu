#!/usr/bin/env node
// Unified Authoritative Single-Daemon Backend for DreamSkin Prism v5.0.0.
// Shared by Windows/macOS standalone shell and Antigravity Sidecar (zero split-brain).
import { spawn } from 'node:child_process';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { lookup as dnsLookup } from 'node:dns/promises';
import { copyFileSync, createReadStream, existsSync, mkdirSync, readFileSync, renameSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { isIP } from 'node:net';
import { basename, dirname, extname, join, resolve } from 'node:path';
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
import {
  ART_BUNDLE_DIST_PATH,
  ART_THEME_ID_RE,
  listAllArtThemes,
  resolveArtTheme,
} from './prism/art-scenes/catalog.mjs';
import {
  forgeThemePackage,
  writeForgedThemeToDir,
} from './prism/art-scenes/theme-forge.mjs';
import {
  decodeShareCode,
  embedShareCodeInPng,
  encodeShareCode,
  extractShareCodeFromPng,
  extractShareableRecipe,
} from './prism/shared/share-codec.mjs';
import { partChecksOf } from './core/health.mjs';
import {
  classifyHostAccessHealth,
  evaluateRadarReport,
} from './core/self-healing-radar.mjs';
import { appRuntimeById, listRuntimeProfiles } from './core/app-runtime.mjs';
import {
  COLOR_SCHEMES,
  COLOR_SCHEME_IDS,
  COMPANION_POSITIONS,
  COMPANION_STYLES,
  DEFAULT_HAKIMI,
  DEFAULT_V5_STORE,
  EXCLUDED_HOST_FEATURES,
  HAKIMI_MATERIAL_IDS,
  HAKIMI_SPLASH_MODES,
  SKIN_MODES,
  SKIN_MODE_DEFS,
  applyAppEntryPatch,
  buildAppearanceSyncPatch,
  projectV5ToV4Store,
  resolveAppEffectiveConfig,
  resolveSkinComposition,
  sanitizeConfig,
  sanitizeHakimiConfig,
  sanitizeV5Store,
  SCENE_PRESETS,
  SCENE_PRESET_IDS,
} from './prism/shared/schema.mjs';
import {
  downloadHakimiPack106,
  downloadHakimiWallpaper,
  getHakimiDownloadProgress,
  getHakimiGalleryStatus,
  getHakimiPack106Status,
  loadHakimiGalleryCatalog,
  resolveHakimiAssetFile,
  revealLocalPathInFileManager,
} from './prism/hakimi/gallery-and-pack-manager.mjs';
import { getHakimiLunarStatus } from './prism/hakimi/lunar-festival-engine.mjs';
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
const HAKIMI_SPLASH_JS_PATH = join(__dirname, 'prism', 'hakimi', 'splash-choreography.js');
let cachedHakimiSplashJs = null;

const HAKIMI_ASSET_FOLDERS = new Set(['plates', 'sounds', 'gallery', 'sheets']);
const HAKIMI_ASSET_MIME_MAP = Object.freeze({
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.wav': 'audio/wav',
  '.mp4': 'video/mp4',
  '.json': 'application/json; charset=utf-8',
});
const HAKIMI_GALLERY_ID_RE = /^[a-z0-9_-]{1,48}$/;
const HAKIMI_SPLASH_CYCLE = Object.freeze(['full', 'fast', 'off']);
const MAX_JSON_BYTES = 16 * 1024 * 1024;
const MAX_UPLOAD_BYTES = 512 * 1024 * 1024;
const MAX_FORGE_IMAGE_BYTES = 8 * 1024 * 1024;
const MAX_SHARE_PNG_BYTES = 16 * 1024 * 1024;
const DEFAULT_STANDALONE_PORT = 17420;

const PRELOAD_SHIM_JS = `(function() {
  function readTokenFromSearch(searchStr) {
    try {
      return new URLSearchParams(searchStr || '').get('token') || '';
    } catch (_) {
      return '';
    }
  }
  var scriptToken = '';
  try {
    var cs = document.currentScript;
    if (cs && cs.src) {
      scriptToken = readTokenFromSearch(new URL(cs.src, window.location.href).search);
    }
  } catch (_) {}
  var initialLocationToken = readTokenFromSearch(window.location.search);
  function resolveToken() {
    var boot = window.__SIDECAR_BOOT__ || {};
    return initialLocationToken || scriptToken || boot.token || readTokenFromSearch(window.location.search) || '';
  }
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
    if (!headers.has('X-Sidecar-Token')) {
      var activeToken = resolveToken();
      if (activeToken) headers.set('X-Sidecar-Token', activeToken);
    }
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

const ALLOWED_IMPORT_CONTENT_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
  'image/avif',
  'image/bmp',
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/x-m4v',
  'video/ogg',
]);

function isPlainObject(v) {
  return Boolean(v && typeof v === 'object' && !Array.isArray(v));
}

const SAFE_IMAGE_DATA_URI_RE = /^data:(image\/(?:png|jpeg|jpg|webp|bmp)|application\/octet-stream);base64,([A-Za-z0-9+/=\s]+)$/i;
const RAW_BASE64_RE = /^[A-Za-z0-9+/=\s]+$/;

function decodeDataUriToBuffer(rawInput, { maxBytes = MAX_FORGE_IMAGE_BYTES, pngOnly = false, fieldName = 'imageDataUri' } = {}) {
  if (typeof rawInput !== 'string' || !rawInput.trim()) {
    const err = new Error(`缺少有效的 ${fieldName}`);
    err.statusCode = 400;
    throw err;
  }
  const trimmed = rawInput.trim();
  const maxBase64Chars = Math.ceil((maxBytes * 4) / 3) + 128;
  let b64Body = '';
  let mime = '';

  if (trimmed.startsWith('data:')) {
    const m = SAFE_IMAGE_DATA_URI_RE.exec(trimmed);
    if (!m) {
      const err = new Error(`${fieldName} 格式不受支持，仅允许 base64 编码的 PNG / JPEG / WebP / BMP 图片`);
      err.statusCode = 400;
      throw err;
    }
    mime = m[1].toLowerCase();
    if (pngOnly && mime !== 'image/png' && mime !== 'application/octet-stream') {
      const err = new Error(`${fieldName} 必须为 PNG 图片（image/png）`);
      err.statusCode = 400;
      throw err;
    }
    b64Body = m[2].replace(/\s+/g, '');
  } else {
    const compact = trimmed.replace(/\s+/g, '');
    if (!RAW_BASE64_RE.test(compact)) {
      const err = new Error(`${fieldName} 不是合法的 Base64 数据`);
      err.statusCode = 400;
      throw err;
    }
    b64Body = compact;
  }

  if (b64Body.length === 0) {
    const err = new Error(`${fieldName} 内容为空`);
    err.statusCode = 400;
    throw err;
  }
  if (b64Body.length > maxBase64Chars) {
    const err = new Error(`${fieldName} 超过 ${Math.round(maxBytes / (1024 * 1024))} MB 安全上限`);
    err.statusCode = 413;
    throw err;
  }
  const buf = Buffer.from(b64Body, 'base64');
  if (!buf || buf.length === 0) {
    const err = new Error(`${fieldName} Base64 解码结果为空`);
    err.statusCode = 400;
    throw err;
  }
  if (buf.length > maxBytes) {
    const err = new Error(`${fieldName} 解码后体积 (${buf.length} B) 超过 ${Math.round(maxBytes / (1024 * 1024))} MB 安全上限`);
    err.statusCode = 413;
    throw err;
  }
  return buf;
}

function withRhineSkinModeLinkage(patch) {
  if (!isPlainObject(patch) || typeof patch.skinMode !== 'string') return patch;
  const next = { ...patch };
  const rawRhine = isPlainObject(patch.rhine) ? patch.rhine : null;
  const rawArt = isPlainObject(patch.artScene) ? patch.artScene : null;
  if (patch.skinMode === 'rhine-lab') {
    if (!rawRhine || typeof rawRhine.enabled !== 'boolean') {
      next.rhine = { ...(rawRhine || {}), enabled: true };
    }
    if (!rawArt || typeof rawArt.enabled !== 'boolean') {
      next.artScene = { ...(rawArt || {}), enabled: false };
    }
    return next;
  }
  if (patch.skinMode === 'art-canvas') {
    if (!rawArt || typeof rawArt.enabled !== 'boolean') {
      next.artScene = { ...(rawArt || {}), enabled: true };
    }
    if (!rawRhine || typeof rawRhine.enabled !== 'boolean') {
      next.rhine = { ...(rawRhine || {}), enabled: false };
    }
    return next;
  }
  // Switching to optical / wallpaper / hybrid / codex-minimal turns off full-canvas rhine & artScene unless explicitly specified
  let changed = false;
  if (!rawRhine || typeof rawRhine.enabled !== 'boolean') {
    next.rhine = { ...(rawRhine || {}), enabled: false };
    changed = true;
  }
  if (!rawArt || typeof rawArt.enabled !== 'boolean') {
    next.artScene = { ...(rawArt || {}), enabled: false };
    changed = true;
  }
  return changed ? next : patch;
}

function readGitControlFile(filePath) {
  const st = statSync(filePath);
  if (!st.isFile() || st.size > 8192) return '';
  return readFileSync(filePath, 'utf8').trimEnd();
}

export function readWorkspaceGitBranch(uri) {
  if (!uri || typeof uri !== 'string' || uri.length > 4096) return null;
  try {
    const url = new URL(uri);
    if (url.protocol !== 'file:' || url.hostname) return null;
    const wsPath = resolve(fileURLToPath(url));
    if (wsPath.startsWith('\\\\') || !statSync(wsPath).isDirectory()) return null;
    for (let dir = wsPath; ; dir = dirname(dir)) {
      let gitDir = join(dir, '.git');
      const marker = statSync(gitDir, { throwIfNoEntry: false });
      if (!marker) {
        if (dirname(dir) === dir) return null;
        continue;
      }
      if (marker.isFile()) {
        const pointer = /^gitdir: (.+)$/.exec(readGitControlFile(gitDir));
        if (!pointer) return null;
        gitDir = resolve(dir, pointer[1]);
        if (gitDir.startsWith('\\\\')) return null;
      } else if (!marker.isDirectory()) {
        return null;
      }
      const head = readGitControlFile(join(gitDir, 'HEAD'));
      const branch = /^ref: refs\/heads\/([^\s]+)$/.exec(head)?.[1];
      if (!branch && !/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/i.test(head)) return null;
      const worktree = Boolean(statSync(join(gitDir, 'commondir'), { throwIfNoEntry: false })?.isFile());
      return { path: wsPath, ref: branch || head, detached: !branch, worktree };
    }
  } catch {
    return null;
  }
}

function isTrustedOrigin(rawOrigin) {
  if (typeof rawOrigin !== 'string') return false;
  const origin = rawOrigin.trim();
  if (!origin || /[\r\n]/.test(origin)) return false;
  if (origin === 'null') return true;
  if (/^(?:file|vscode-file|vscode-webview|obsidian|app):\/\/[^\s]*$/i.test(origin)) return true;
  try {
    const u = new URL(origin);
    if (u.protocol !== 'http:') return false;
    if (u.username || u.password || u.pathname !== '/' || u.search || u.hash) return false;
    if (origin !== u.origin) return false;
    return u.hostname === '127.0.0.1' || u.hostname === 'localhost' || u.hostname === '[::1]';
  } catch {
    return false;
  }
}

function buildCorsHeaders(req) {
  const rawOrigin = req?.headers?.origin;
  if (rawOrigin === undefined) {
    return { Vary: 'Origin' };
  }
  const origin = String(Array.isArray(rawOrigin) ? rawOrigin[0] : rawOrigin).trim();
  if (!isTrustedOrigin(origin)) {
    return null;
  }
  return {
    'Access-Control-Allow-Origin': origin,
    Vary: 'Origin',
  };
}

function ipv4ToInt(ip) {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return null;
  return ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0;
}

function isBlockedIpv4(ip) {
  const n = ipv4ToInt(ip);
  if (n === null) return true;
  const a = (n >>> 24) & 0xff;
  const b = (n >>> 16) & 0xff;
  const c = (n >>> 8) & 0xff;
  if (a === 0) return true;
  if (a === 10) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 0 && c === 0) return true;
  if (a === 192 && b === 0 && c === 2) return true;
  if (a === 192 && b === 168) return true;
  if (a === 198 && (b === 18 || b === 19)) return true;
  if (a === 198 && b === 51 && c === 100) return true;
  if (a === 203 && b === 0 && c === 113) return true;
  if (a >= 224) return true;
  return false;
}

function parseIpv6Bytes(ip) {
  const clean = ip.split('%')[0].toLowerCase();
  const lastColon = clean.lastIndexOf(':');
  let working = clean;
  if (lastColon >= 0 && clean.slice(lastColon + 1).includes('.')) {
    const v4Part = clean.slice(lastColon + 1);
    const v4Int = ipv4ToInt(v4Part);
    if (v4Int === null) return null;
    const hi = ((v4Int >>> 16) & 0xffff).toString(16);
    const lo = (v4Int & 0xffff).toString(16);
    working = `${clean.slice(0, lastColon)}:${hi}:${lo}`;
  }
  const halves = working.split('::');
  if (halves.length > 2) return null;
  const left = halves[0] ? halves[0].split(':') : [];
  const right = halves.length === 2 && halves[1] ? halves[1].split(':') : [];
  const totalGroups = left.length + right.length;
  if (halves.length === 1 && totalGroups !== 8) return null;
  if (halves.length === 2 && totalGroups >= 8) return null;
  const zeros = halves.length === 2 ? new Array(8 - totalGroups).fill('0') : [];
  const groups = [...left, ...zeros, ...right];
  if (groups.length !== 8) return null;
  const bytes = new Uint8Array(16);
  for (let i = 0; i < 8; i += 1) {
    if (!/^[0-9a-f]{1,4}$/.test(groups[i])) return null;
    const val = parseInt(groups[i], 16);
    bytes[i * 2] = (val >> 8) & 0xff;
    bytes[i * 2 + 1] = val & 0xff;
  }
  return bytes;
}

function isBlockedIpAddress(ipRaw) {
  const ip = String(ipRaw || '').trim().replace(/^\[|\]$/g, '');
  const fam = isIP(ip.split('%')[0]);
  if (fam === 4) return isBlockedIpv4(ip);
  if (fam === 6) {
    const b = parseIpv6Bytes(ip);
    if (!b) return true;
    let nonZero = 0;
    for (let i = 0; i < 15; i += 1) nonZero |= b[i];
    if (nonZero === 0 && (b[15] === 0 || b[15] === 1)) return true;
    if ((b[0] & 0xfe) === 0xfc) return true;
    if (b[0] === 0xfe && (b[1] & 0xc0) === 0x80) return true;
    if (b[0] === 0xff) return true;
    const isV4Mapped = b.slice(0, 10).every((x) => x === 0) && ((b[10] === 0xff && b[11] === 0xff) || (b[10] === 0 && b[11] === 0));
    const isNat64 = b[0] === 0x00 && b[1] === 0x64 && b[2] === 0xff && b[3] === 0x9b && b.slice(4, 12).every((x) => x === 0);
    if (isV4Mapped || isNat64) {
      return isBlockedIpv4(`${b[12]}.${b[13]}.${b[14]}.${b[15]}`);
    }
    return false;
  }
  return true;
}

async function validateRemoteImportUrl(rawUrl) {
  let u;
  try {
    u = new URL(rawUrl);
  } catch {
    throw new Error('请输入合法的 http:// 或 https:// 图片或视频直链');
  }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') {
    throw new Error('请输入以 http:// 或 https:// 开头的图片或视频直链');
  }
  if (u.username || u.password) {
    throw new Error('不允许在链接中包含认证凭据');
  }
  if (u.port && u.port !== '80' && u.port !== '443') {
    throw new Error('仅允许 80 或 443 端口的公开媒体链接');
  }
  if ((u.protocol === 'http:' && u.port === '443') || (u.protocol === 'https:' && u.port === '80')) {
    throw new Error('协议与端口不匹配');
  }
  const hostname = u.hostname.replace(/^\[|\]$/g, '').toLowerCase();
  if (!hostname || hostname === 'localhost' || hostname.endsWith('.localhost') || hostname.endsWith('.local') || hostname === 'metadata.google.internal') {
    throw new Error('禁止访问本机或内网地址');
  }
  if (isIP(hostname.split('%')[0])) {
    if (isBlockedIpAddress(hostname)) {
      throw new Error('禁止访问内网、回环或保留 IP 地址');
    }
    return u;
  }
  const records = await dnsLookup(hostname, { all: true, verbatim: true });
  if (!Array.isArray(records) || records.length === 0) {
    throw new Error('域名解析失败');
  }
  for (const rec of records) {
    if (!rec?.address || isBlockedIpAddress(rec.address)) {
      throw new Error('禁止访问解析至内网、回环或保留段的域名');
    }
  }
  return u;
}

function sendJson(res, status, payload, corsHeaders = { Vary: 'Origin' }) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...(corsHeaders || {}),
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
        const err = new Error('JSON body too large');
        err.statusCode = 413;
        reject(err);
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (total === 0) { resolvePromise({}); return; }
      try { resolvePromise(JSON.parse(Buffer.concat(chunks).toString('utf8'))); }
      catch (err) {
        const parseErr = new Error(`Invalid JSON: ${err.message}`);
        parseErr.statusCode = 400;
        reject(parseErr);
      }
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
  let html;
  if (/<head\b[^>]*>/i.test(raw)) {
    html = raw.replace(/<head\b[^>]*>/i, (m) => `${m}\n${bootTag}`);
  } else if (/<script\b[^>]*\bsrc=(["'])\/preload\.js\1/i.test(raw)) {
    html = raw.replace(/<script\b[^>]*\bsrc=(["'])\/preload\.js\1/i, (m) => `${bootTag}\n${m}`);
  } else {
    html = `${bootTag}\n${raw}`;
  }
  if (token) html = html.replace(/src=(["'])\/preload\.js\1/g, `src=$1/preload.js?token=${encodeURIComponent(token)}$1`);
  return html;
}

function writeJsonAtomic(targetPath, data) {
  mkdirSync(dirname(targetPath), { recursive: true });
  const tmp = `${targetPath}.tmp.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}`;
  const serialized = JSON.stringify(data, null, 2) + '\n';
  try {
    writeFileSync(tmp, serialized, 'utf8');
    JSON.parse(readFileSync(tmp, 'utf8'));
    renameSync(tmp, targetPath);
  } catch (err) {
    try {
      if (existsSync(tmp)) unlinkSync(tmp);
    } catch {}
    throw err;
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
  const token = String(opts.token || randomBytes(24).toString('hex'));

  // 1. Check if another live primary daemon already owns this v5 dataDir (prevent split-brain)
  const preCheck = await acquireOrReuseDaemonLock({
    lockFile,
    port: 0,
    token,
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

  function cleanupStartupLock() {
    try {
      preCheck?.release?.();
    } catch {}
    try {
      if (existsSync(lockFile)) {
        const raw = JSON.parse(readFileSync(lockFile, 'utf8').replace(/^\uFEFF/, ''));
        if (raw && Number(raw.pid) === process.pid && String(raw.token || '') === token) {
          unlinkSync(lockFile);
        }
      }
    } catch {}
  }

  let engine = null;
  let server = null;
  try {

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
  const effectiveSkipStartupScan = opts.skipStartupScan ?? (opts.autoScan === false);
  const effectiveDisableDeferredScan = opts.disableDeferredScan ?? (opts.autoScan === false);
  engine = await createWallpaperPrismEngine({
    dataDir: mediaDir,
    mediaPort: opts.mediaPort ?? 0,
    steamRoot: opts.steamRoot,
    includeDefaultPictures: opts.includeDefaultPictures,
    skipStartupScan: effectiveSkipStartupScan,
    disableDeferredScan: effectiveDisableDeferredScan,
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

  let storeWriteChain = Promise.resolve();
  function enqueueStoreWrite(fn) {
    const run = storeWriteChain.then(fn, fn);
    storeWriteChain = run.catch(() => {});
    return run;
  }

  function cloneV5Store(store) {
    try {
      return structuredClone(store);
    } catch {
      return JSON.parse(JSON.stringify(store));
    }
  }

  function saveV5Store() {
    writeJsonAtomic(v5StoreFile, v5Store);
  }

  function commitV5Store(computeNext) {
    const prevStore = v5Store;
    const draft = cloneV5Store(prevStore);
    const computed = typeof computeNext === 'function' ? computeNext(draft) : computeNext;
    const candidate = sanitizeV5Store(computed);
    writeJsonAtomic(v5StoreFile, candidate);
    v5Store = candidate;
    return v5Store;
  }
  saveV5Store();

  function applySingleAppConfigInPlace(appId, patch) {
    commitV5Store((draft) => {
      const prevEntry = draft.apps[appId] || null;
      const nextEntry = applyAppEntryPatch(prevEntry, patch || {});
      return {
        ...draft,
        apps: { ...(draft.apps || {}), [appId]: nextEntry },
      };
    });
    return v5Store.apps[appId];
  }

  const focusArbiter = createFocusArbiter({
    enabled: v5Store.global.focusFreezeEnabled !== false,
    pauseOnBattery: v5Store.global.pauseOnBattery !== false,
  });

  let cachedLibItems = [];
  async function syncCachedLibItems({ refresh = false } = {}) {
    try {
      const lib = await engine.listLibrary({ refresh });
      cachedLibItems = Array.isArray(lib?.items) ? lib.items : [];
    } catch {}
    return cachedLibItems;
  }
  await syncCachedLibItems();
  const getActiveItemForApp = (_appId, effCfg) => {
    const wid = String(effCfg?.activeWallpaperId || '').trim();
    if (wid) {
      return cachedLibItems.find((i) => i.id === wid) || null;
    }
    return engine.getActiveItem() || cachedLibItems[0] || null;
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

  const pluginRoot = opts.pluginRoot || resolve(__dirname, '..');
  const hakimiStorageDir = join(v5Dir, 'hakimi');
  const i18nOverrideFile = join(v5Dir, 'i18n.override.json');
  const knownAppIds = new Set(listRuntimeProfiles().map((p) => p.id));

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
      setV5Store: (next) => enqueueStoreWrite(() => commitV5Store(typeof next === 'function' ? next : () => next)),
      updateConfig: async (patch = {}) => {
        await enqueueStoreWrite(async () => {
          commitV5Store((draft) => ({
            ...draft,
            global: sanitizeConfig(patch, draft.global),
          }));
          await engine.updateConfig(v5Store.global);
        });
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

  function listArtThemesPublic() {
    const userThemesDir = join(v5Dir, 'themes');
    const { themes, errors } = listAllArtThemes(userThemesDir);
    return {
      themesDir: userThemesDir,
      themes: themes.map((t) => ({
        id: t.id,
        name: t.name,
        subtitle: t.subtitle,
        sceneSubtitle: t.sceneSubtitle,
        description: t.description,
        cleanChatLabel: t.cleanChatLabel || '',
        stageFallback: t.stageFallback,
        accentDot: t.accentDot,
        accentDotDark: t.accentDotDark,
        builtin: Boolean(t.builtin),
        lazyHook: Boolean(t.lazyHook),
        hasLiveShader: Boolean(t.hasLiveShader),
      })),
      errors,
    };
  }

  async function buildFullState() {
    const lib = await engine.listLibrary();
    cachedLibItems = Array.isArray(lib?.items) ? lib.items : [];
    const coexistMode = resolveCoexistMode();
    const artCatalog = listArtThemesPublic();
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
      artThemes: artCatalog.themes,
      artThemesDir: artCatalog.themesDir,
      artThemeErrors: artCatalog.errors,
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

  server = createServer(async (req, res) => {
    const corsHeaders = buildCorsHeaders(req);
    const replyJson = (status, payload) => sendJson(res, status, payload, corsHeaders || { Vary: 'Origin' });
    try {
      if (!corsHeaders) {
        sendJson(res, 403, { ok: false, error: 'Forbidden: untrusted Origin' }, { Vary: 'Origin' });
        return;
      }

      const u = new URL(req.url || '/', 'http://127.0.0.1');
      const pathname = u.pathname;
      const method = (req.method || 'GET').toUpperCase();

      if (method === 'OPTIONS') {
        res.writeHead(204, {
          ...corsHeaders,
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, X-Sidecar-Token, X-Filename',
        });
        res.end();
        return;
      }

      if (method === 'GET' && pathname === '/api/ping') {
        replyJson(200, { ok: true, pid: process.pid, version: VERSION, mode: 'primary' });
        return;
      }

      if (method === 'GET' && pathname === '/api/health') {
        const mem = process.memoryUsage();
        replyJson(200, {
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
        res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': 'no-store', ...corsHeaders });
        res.end(PRELOAD_SHIM_JS);
        return;
      }

      if (method === 'GET' && (pathname === '/' || pathname === '/index.html')) {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', ...corsHeaders });
        res.end(renderStudioHtml(token));
        return;
      }

      // All POST routes require X-Sidecar-Token
      if (method === 'POST') {
        const supplied = String(req.headers['x-sidecar-token'] || u.searchParams.get('token') || '');
        if (!tokenEquals(token, supplied)) {
          replyJson(401, { ok: false, error: 'Unauthorized: missing or invalid X-Sidecar-Token' });
          return;
        }
      }

      if (method === 'GET' && (pathname === '/api/state' || pathname === '/api/v5/state')) {
        replyJson(200, await buildFullState());
        return;
      }

      if (method === 'GET' && pathname === '/api/apps') {
        replyJson(200, { ok: true, apps: guardian.listAppsFast() });
        return;
      }

      if (method === 'GET' && pathname === '/api/apps/radar') {
        const filterAppId = String(u.searchParams.get('appId') || '').trim();
        if (filterAppId && !knownAppIds.has(filterAppId)) {
          replyJson(404, { ok: false, error: `Unknown app adapter: ${filterAppId}` });
          return;
        }
        let dshStatus = null;
        try {
          dshStatus = await dshChannel.status(appRuntimeById('dsh'));
        } catch {}
        const allRows = guardian.listAppsFast();
        const targetRows = filterAppId ? allRows.filter((r) => r.id === filterAppId) : allRows;
        const radarApps = targetRows.map((row) => {
          const profile = appRuntimeById(row.id);
          const nativePlugin = row.id === 'dsh' && Boolean(dshStatus && dshStatus.installed && dshStatus.enabled);
          const cdpReachable = Boolean(row.debugPort > 0 || row.attached);
          const accessHealth = classifyHostAccessHealth({
            appId: row.id,
            nativePlugin,
            running: Boolean(row.running),
            cdpReachable,
            shortcutPatched: Boolean(row.shortcutPatched),
            coexistYield: Boolean(row.coexistYield),
            coexistOwner: row.pluginConflicts?.[0]?.id || '',
          });
          const liveReport = guardian.getRadarReport(row.id);
          const radarReport = liveReport
            ? { ...liveReport, liveSampled: true }
            : {
                ...evaluateRadarReport({
                  appId: row.id,
                  partStates: {},
                  checks: partChecksOf(profile.partsMap),
                  geometricHealed: [],
                  elapsedMs: 0,
                }),
                liveSampled: false,
              };
          return {
            id: row.id,
            name: row.name,
            installed: Boolean(row.installed),
            running: Boolean(row.running),
            attached: Boolean(row.attached),
            debugPort: Number(row.debugPort) || 0,
            nativePlugin,
            shortcutPatched: Boolean(row.shortcutPatched),
            coexistYield: Boolean(row.coexistYield),
            accessHealth,
            radarReport,
          };
        });
        const summary = {
          total: radarApps.length,
          connected: radarApps.filter((a) => a.accessHealth.code === 'connected').length,
          nativeReady: radarApps.filter((a) => a.accessHealth.code === 'native-ready').length,
          coexistYield: radarApps.filter((a) => a.accessHealth.code === 'coexist-yield').length,
          needsShortcutFix: radarApps.filter((a) => a.accessHealth.canAutoFixShortcut).length,
          liveSampled: radarApps.filter((a) => a.radarReport?.liveSampled).length,
          healthyRadar: radarApps.filter((a) => a.radarReport?.status === 'healthy').length,
          healedRadar: radarApps.filter((a) => a.radarReport?.status === 'healed').length,
          degradedRadar: radarApps.filter((a) => a.radarReport?.status === 'degraded').length,
        };
        replyJson(200, {
          ok: true,
          generatedAt: new Date().toISOString(),
          apps: radarApps,
          summary,
        });
        return;
      }

      if (method === 'POST' && pathname === '/api/themes/forge') {
        const body = await readJsonBody(req);
        if (!isPlainObject(body)) {
          replyJson(400, { ok: false, error: 'Request body must be a JSON object' });
          return;
        }
        const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
        const title = typeof body.title === 'string' ? body.title.trim() : '';
        const id = typeof body.id === 'string' ? body.id.trim() : '';
        let imageBuffer = null;
        if (body.imageDataUri !== undefined && body.imageDataUri !== null && String(body.imageDataUri).trim() !== '') {
          imageBuffer = decodeDataUriToBuffer(String(body.imageDataUri), {
            maxBytes: MAX_FORGE_IMAGE_BYTES,
            pngOnly: false,
            fieldName: 'imageDataUri',
          });
        }
        const forged = forgeThemePackage({ prompt, imageBuffer, title, id });
        if (!forged.ok) {
          replyJson(400, { ok: false, error: forged.error || '画境主题包合成失败' });
          return;
        }
        const userThemesDir = join(v5Dir, 'themes');
        const written = writeForgedThemeToDir(userThemesDir, forged);
        if (!written.ok) {
          replyJson(400, { ok: false, error: written.error || '画境主题包落盘校验失败' });
          return;
        }
        replyJson(200, {
          ok: true,
          id: written.id,
          dir: written.dir,
          theme: written.theme,
          moodFamily: forged.moodFamily,
          palette: forged.palette,
          suggestedConfig: forged.suggestedConfig,
        });
        return;
      }

      if (method === 'POST' && pathname === '/api/share/encode') {
        const body = await readJsonBody(req);
        if (!isPlainObject(body)) {
          replyJson(400, { ok: false, error: 'Request body must be a JSON object' });
          return;
        }
        let targetConfig = v5Store.global;
        if (isPlainObject(body.config)) {
          targetConfig = body.config;
        } else if (typeof body.appId === 'string' && body.appId.trim()) {
          const aid = body.appId.trim();
          if (!knownAppIds.has(aid)) {
            replyJson(404, { ok: false, error: `Unknown app adapter: ${aid}` });
            return;
          }
          targetConfig = resolveAppEffectiveConfig(v5Store, aid);
        }
        const meta = isPlainObject(body.meta) ? body.meta : {};
        const recipe = extractShareableRecipe(targetConfig, meta);
        const code = encodeShareCode(targetConfig, meta);
        replyJson(200, {
          ok: true,
          code,
          shareCode: code,
          recipe,
          meta,
        });
        return;
      }

      if (method === 'POST' && pathname === '/api/share/decode') {
        const body = await readJsonBody(req);
        if (!isPlainObject(body)) {
          replyJson(400, { ok: false, error: 'Request body must be a JSON object' });
          return;
        }
        const rawCode = typeof body.code === 'string'
          ? body.code
          : (typeof body.shareCode === 'string' ? body.shareCode : '');
        const decoded = decodeShareCode(rawCode);
        if (!decoded.ok) {
          replyJson(400, { ok: false, error: decoded.error || '分享口令无效' });
          return;
        }
        replyJson(200, {
          ok: true,
          code: decoded.code,
          shareCode: decoded.code,
          recipe: decoded.recipe,
          meta: decoded.meta,
        });
        return;
      }

      if (method === 'POST' && pathname === '/api/share/png-embed') {
        const body = await readJsonBody(req);
        if (!isPlainObject(body)) {
          replyJson(400, { ok: false, error: 'Request body must be a JSON object' });
          return;
        }
        const pngBuf = decodeDataUriToBuffer(body.pngDataUri, {
          maxBytes: MAX_SHARE_PNG_BYTES,
          pngOnly: true,
          fieldName: 'pngDataUri',
        });
        let resolvedCode = typeof body.shareCode === 'string' && body.shareCode.trim()
          ? body.shareCode.trim()
          : (typeof body.code === 'string' && body.code.trim() ? body.code.trim() : '');
        if (resolvedCode) {
          const check = decodeShareCode(resolvedCode);
          if (!check.ok) {
            replyJson(400, { ok: false, error: check.error || '传入的分享口令无效' });
            return;
          }
          resolvedCode = check.code;
        } else {
          let targetConfig = v5Store.global;
          if (isPlainObject(body.config)) {
            targetConfig = body.config;
          } else if (typeof body.appId === 'string' && body.appId.trim()) {
            const aid = body.appId.trim();
            if (!knownAppIds.has(aid)) {
              replyJson(404, { ok: false, error: `Unknown app adapter: ${aid}` });
              return;
            }
            targetConfig = resolveAppEffectiveConfig(v5Store, aid);
          }
          resolvedCode = encodeShareCode(targetConfig, isPlainObject(body.meta) ? body.meta : {});
        }
        let embedded;
        try {
          embedded = embedShareCodeInPng(new Uint8Array(pngBuf.buffer, pngBuf.byteOffset, pngBuf.byteLength), resolvedCode);
        } catch (err) {
          replyJson(400, { ok: false, error: err?.message || 'PNG 隐写写入失败' });
          return;
        }
        const outUri = `data:image/png;base64,${Buffer.from(embedded.buffer, embedded.byteOffset, embedded.byteLength).toString('base64')}`;
        replyJson(200, {
          ok: true,
          shareCode: resolvedCode,
          code: resolvedCode,
          pngDataUri: outUri,
          byteLength: embedded.byteLength,
        });
        return;
      }

      if (method === 'POST' && pathname === '/api/share/png-extract') {
        const body = await readJsonBody(req);
        if (!isPlainObject(body)) {
          replyJson(400, { ok: false, error: 'Request body must be a JSON object' });
          return;
        }
        const pngBuf = decodeDataUriToBuffer(body.pngDataUri, {
          maxBytes: MAX_SHARE_PNG_BYTES,
          pngOnly: true,
          fieldName: 'pngDataUri',
        });
        const extracted = extractShareCodeFromPng(new Uint8Array(pngBuf.buffer, pngBuf.byteOffset, pngBuf.byteLength));
        if (!extracted.ok) {
          replyJson(400, { ok: false, error: extracted.error || '未能从 PNG 图片中解析出梦境换肤配方' });
          return;
        }
        replyJson(200, {
          ok: true,
          shareCode: extracted.shareCode,
          code: extracted.shareCode,
          recipe: extracted.recipe,
          meta: extracted.meta,
        });
        return;
      }

      if (method === 'GET' && pathname === '/api/v5/config') {
        replyJson(200, { ok: true, version: VERSION, v5Store, v4Store: projectV5ToV4Store(v5Store) });
        return;
      }

      if (method === 'POST' && pathname === '/api/v5/config') {
        const body = await readJsonBody(req);
        if (!isPlainObject(body)) {
          replyJson(400, { ok: false, error: 'Request body must be a JSON object' });
          return;
        }
        if (body.global !== undefined && !isPlainObject(body.global)) {
          replyJson(400, { ok: false, error: 'Invalid global config object' });
          return;
        }
        if (body.appId !== undefined) {
          if (typeof body.appId !== 'string' || !knownAppIds.has(body.appId)) {
            replyJson(404, { ok: false, error: `Unknown app adapter: ${String(body.appId || '')}` });
            return;
          }
          if (body.patch !== undefined && !isPlainObject(body.patch)) {
            replyJson(400, { ok: false, error: 'Invalid app patch object' });
            return;
          }
        }
        if (body.apps !== undefined && !isPlainObject(body.apps)) {
          replyJson(400, { ok: false, error: 'Invalid apps map object' });
          return;
        }
        let applyErr = null;
        await enqueueStoreWrite(async () => {
          commitV5Store((draft) => {
            let nextGlobal = draft.global;
            if (body.global) {
              nextGlobal = sanitizeConfig(withRhineSkinModeLinkage(body.global), draft.global);
            } else if (!body.appId && !body.apps && Object.keys(body).length > 0) {
              nextGlobal = sanitizeConfig(withRhineSkinModeLinkage(body), draft.global);
            }
            const nextApps = { ...(draft.apps || {}) };
            if (body.appId && body.patch) {
              nextApps[body.appId] = applyAppEntryPatch(nextApps[body.appId] || null, withRhineSkinModeLinkage(body.patch));
            }
            if (body.apps) {
              for (const [aid, entry] of Object.entries(body.apps)) {
                if (isPlainObject(entry)) nextApps[aid] = entry;
              }
            }
            return { ...draft, global: nextGlobal, apps: nextApps };
          });
          try {
            await engine.updateConfig(v5Store.global);
            focusArbiter.setOptions({
              enabled: v5Store.global.focusFreezeEnabled !== false,
              pauseOnBattery: v5Store.global.pauseOnBattery !== false,
            });
          } catch (err) {
            applyErr = err;
          }
        });
        if (applyErr) {
          replyJson(200, {
            ok: false,
            saved: true,
            applyFailed: true,
            error: applyErr?.message || String(applyErr) || '应用失败',
            v5Store,
            v4Store: projectV5ToV4Store(v5Store),
          });
          return;
        }
        replyJson(200, { ok: true, v5Store, v4Store: projectV5ToV4Store(v5Store) });
        return;
      }

      if (method === 'POST' && pathname === '/api/v5/presets/export') {
        const body = await readJsonBody(req);
        if (!isPlainObject(body)) {
          replyJson(400, { ok: false, error: 'Request body must be a JSON object' });
          return;
        }
        const preset = exportV5Preset(v5Store.global, {
          name: body.name || 'DreamSkin v5 Preset',
          author: body.author || '',
        });
        replyJson(200, { ok: true, preset });
        return;
      }

      if (method === 'POST' && pathname === '/api/v5/presets/import') {
        const body = await readJsonBody(req);
        if (!isPlainObject(body)) {
          replyJson(400, { ok: false, error: 'Request body must be a JSON object' });
          return;
        }
        let imported;
        try {
          const payload = body.preset || body;
          imported = importV5Preset(payload, v5Store.global, { targetAppId: body.targetAppId || '' });
        } catch (err) {
          replyJson(400, { ok: false, error: err?.message || String(err) });
          return;
        }
        let applyErr = null;
        if (body.apply !== false) {
          await enqueueStoreWrite(async () => {
            commitV5Store((draft) => ({ ...draft, global: imported.config }));
            try {
              await engine.updateConfig(v5Store.global);
            } catch (err) {
              applyErr = err;
            }
          });
        }
        if (applyErr) {
          replyJson(200, {
            ok: false,
            saved: true,
            applyFailed: true,
            error: applyErr?.message || String(applyErr) || '应用失败',
            imported,
            v5Store,
          });
          return;
        }
        replyJson(200, { ok: true, imported, v5Store });
        return;
      }

      if (method === 'POST' && pathname === '/api/v5/takeover/obsidian-prism') {
        // Strictly never mutates ~/.gemini/config/config.json automatically; returns explicit safe guidance
        const guidance = buildObsidianTakeoverGuidance();
        replyJson(200, guidance);
        return;
      }

      if (method === 'GET' && pathname === '/api/mirror/active-payload') {
        const wsUri = u.searchParams.get('uri') || '';
        replyJson(200, {
          ok: true,
          version: VERSION,
          payload: engine.getActivePayload(),
          v5Store,
          ...(wsUri ? { git: readWorkspaceGitBranch(wsUri) } : {}),
        });
        return;
      }

      if (method === 'GET' && pathname === '/api/git-branch') {
        const wsUri = u.searchParams.get('uri') || '';
        replyJson(200, {
          ok: true,
          git: readWorkspaceGitBranch(wsUri),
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
          replyJson(200, { ok: true, overrides: merged, filePath: i18nOverrideFile });
          return;
        }
        if (method === 'POST') {
          const body = await readJsonBody(req);
          if (!isPlainObject(body)) {
            replyJson(400, { ok: false, error: 'Request body must be a JSON object' });
            return;
          }
          await enqueueStoreWrite(() => {
            const hadPrevFile = existsSync(i18nOverrideFile);
            let prevRawText = null;
            let current = { ...(v5Store.global.i18nOverrides || {}) };
            if (hadPrevFile) {
              try {
                prevRawText = readFileSync(i18nOverrideFile, 'utf8');
                const raw = JSON.parse(prevRawText.replace(/^\uFEFF/, ''));
                const fromDisk = raw?.overrides && typeof raw.overrides === 'object' ? raw.overrides : (raw && typeof raw === 'object' ? raw : {});
                current = { ...current, ...fromDisk };
              } catch {}
            }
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
            writeJsonAtomic(i18nOverrideFile, {
              version: 1,
              updatedAt: new Date().toISOString(),
              overrides: nextOverrides,
            });
            try {
              commitV5Store((draft) => ({
                ...draft,
                global: { ...draft.global, i18nOverrides: nextOverrides },
              }));
            } catch (storeErr) {
              try {
                if (hadPrevFile && prevRawText !== null) {
                  const rbTmp = `${i18nOverrideFile}.tmp.${process.pid}.${Date.now()}.rb`;
                  writeFileSync(rbTmp, prevRawText, 'utf8');
                  renameSync(rbTmp, i18nOverrideFile);
                } else if (!hadPrevFile && existsSync(i18nOverrideFile)) {
                  unlinkSync(i18nOverrideFile);
                }
              } catch {}
              throw storeErr;
            }
          });
          replyJson(200, { ok: true, overrides: v5Store.global.i18nOverrides, filePath: i18nOverrideFile });
          return;
        }
      }

      if (method === 'GET' && pathname === '/api/updater/status') {
        const target = u.searchParams.get('targetDir') || pluginRoot;
        const guard = verifyTargetWritable(target);
        replyJson(200, { ok: true, version: VERSION, targetDir: resolve(target), ...guard });
        return;
      }

      if (method === 'POST' && pathname === '/api/updater/apply') {
        const body = await readJsonBody(req);
        if (
          !isPlainObject(body) ||
          typeof body.stagingSourceDir !== 'string' ||
          !body.stagingSourceDir.trim() ||
          !isPlainObject(body.expectedChecksums) ||
          Object.keys(body.expectedChecksums).length === 0
        ) {
          replyJson(400, { ok: false, error: 'stagingSourceDir and non-empty expectedChecksums are required' });
          return;
        }
        const resUp = await applySafeUpdate({
          targetDir: body.targetDir || pluginRoot,
          stagingSourceDir: body.stagingSourceDir.trim(),
          expectedChecksums: body.expectedChecksums,
          entryRelativePaths: Array.isArray(body.entryRelativePaths) ? body.entryRelativePaths : [],
        });
        replyJson(resUp.ok ? 200 : (resUp.blocked ? 403 : 400), resUp);
        return;
      }

      if (method === 'POST' && pathname === '/api/updater/rollback') {
        const body = await readJsonBody(req);
        if (!isPlainObject(body)) {
          replyJson(400, { ok: false, error: 'Request body must be a JSON object' });
          return;
        }
        const resRb = await rollbackSafeUpdate({ targetDir: body.targetDir || pluginRoot });
        replyJson(resRb.ok ? 200 : (resRb.blocked ? 403 : 400), resRb);
        return;
      }

      if (method === 'GET' && pathname === '/api/library') {
        const lib = await engine.listLibrary();
        cachedLibItems = Array.isArray(lib?.items) ? lib.items : [];
        replyJson(200, { ok: true, ...lib, stats: engine.getStats() });
        return;
      }

      if (method === 'POST' && pathname === '/api/library/scan') {
        const lib = await engine.listLibrary({ refresh: true });
        cachedLibItems = Array.isArray(lib?.items) ? lib.items : [];
        replyJson(200, { ok: true, ...lib, stats: engine.getStats() });
        return;
      }

      if (method === 'POST' && pathname === '/api/library/upload') {
        let filename;
        try {
          filename = decodeURIComponent(String(req.headers['x-filename'] || u.searchParams.get('filename') || 'upload.png'));
        } catch {
          replyJson(400, { ok: false, error: 'Invalid filename encoding' });
          return;
        }
        const contentType = String(req.headers['content-type'] || 'application/octet-stream');
        const buf = await readRawBody(req);
        const up = await engine.uploadBuffer(buf, { filename, contentType });
        if (Array.isArray(up?.items)) {
          cachedLibItems = up.items;
        } else {
          await syncCachedLibItems();
        }
        replyJson(200, up);
        return;
      }

      if (method === 'POST' && pathname === '/api/library/import-url') {
        const body = await readJsonBody(req);
        if (!isPlainObject(body)) {
          replyJson(400, { ok: false, error: 'Request body must be a JSON object' });
          return;
        }
        const rawUrl = String(body.url || '').trim();
        try {
          const validatedUrl = await validateRemoteImportUrl(rawUrl);
          const resp = await fetch(validatedUrl.href, { redirect: 'manual', signal: AbortSignal.timeout(25000) });
          if ((resp.status >= 300 && resp.status < 400) || resp.type === 'opaqueredirect') {
            throw new Error('不支持自动重定向的链接，请提供直接媒体 URL');
          }
          if (!resp.ok) throw new Error(`下载失败（HTTP ${resp.status}）`);
          const ct = String(resp.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
          if (!ALLOWED_IMPORT_CONTENT_TYPES.has(ct)) {
            throw new Error(`不支持的媒体类型：${ct || '未知'}`);
          }
          const len = Number(resp.headers.get('content-length') || 0);
          if (len > 120 * 1024 * 1024) throw new Error('文件超过 120 MB 上限');
          const ab = await resp.arrayBuffer();
          const buf = Buffer.from(ab);
          if (buf.length > 120 * 1024 * 1024) throw new Error('文件超过 120 MB 上限');
          let baseName = 'remote-wallpaper';
          try {
            baseName = decodeURIComponent(validatedUrl.pathname.split('/').pop() || 'remote-wallpaper');
          } catch {
            baseName = 'remote-wallpaper';
          }
          const extFallback = ct.includes('mp4') ? '.mp4' : ct.includes('webm') ? '.webm' : ct.includes('png') ? '.png' : ct.includes('webp') ? '.webp' : '.jpg';
          const filename = /\.[a-z0-9]{2,5}$/i.test(baseName) ? baseName : `${baseName}${extFallback}`;
          const up = await engine.uploadBuffer(buf, { filename, contentType: ct, title: String(body.title || '').trim() || filename.replace(/\.[^.]+$/, '') });
          await syncCachedLibItems({ refresh: true });
          replyJson(200, { ok: true, ...up });
        } catch (err) {
          replyJson(400, { ok: false, error: err?.message || '在线链接导入失败' });
        }
        return;
      }

      if (method === 'GET' && pathname === '/api/art-scene/bundle.js') {
        if (!existsSync(ART_BUNDLE_DIST_PATH)) {
          res.writeHead(404, { 'Content-Type': 'application/javascript; charset=utf-8', ...corsHeaders });
          res.end('/* art-scene bundle not built */');
          return;
        }
        const js = readFileSync(ART_BUNDLE_DIST_PATH, 'utf8');
        res.writeHead(200, {
          'Content-Type': 'application/javascript; charset=utf-8',
          'Cache-Control': 'no-cache',
          ...corsHeaders,
        });
        res.end(js);
        return;
      }

      if (method === 'GET' && pathname === '/api/art-scene/themes') {
        const catalog = listArtThemesPublic();
        replyJson(200, { ok: true, ...catalog });
        return;
      }

      const artHookMatch = /^\/api\/art-scene\/hook\/([a-z0-9][a-z0-9_-]{0,47})$/.exec(pathname);
      if (method === 'GET' && artHookMatch) {
        const themeId = artHookMatch[1];
        if (!ART_THEME_ID_RE.test(themeId)) {
          replyJson(400, { ok: false, error: '非法主题 ID' });
          return;
        }
        const t = resolveArtTheme(themeId, join(v5Dir, 'themes'));
        if (!t || t.id !== themeId || !t.hookSource) {
          replyJson(404, { ok: false, error: '未找到对应的自定义画境脚本' });
          return;
        }
        replyJson(200, {
          ok: true,
          id: t.id,
          name: t.name,
          stageFallback: t.stageFallback,
          hookSource: t.hookSource,
        });
        return;
      }

      if (method === 'POST' && pathname === '/api/art-scene/open-themes-dir') {
        const userThemesDir = join(v5Dir, 'themes');
        mkdirSync(userThemesDir, { recursive: true });
        const readmePath = join(userThemesDir, 'README.md');
        if (!existsSync(readmePath)) {
          writeFileSync(
            readmePath,
            '# DreamSkin Prism 自定义艺术画境目录\n\n每个子文件夹代表一套独立热加载主题包（如 `my-ocean/`），包含：\n- `theme.json`（必填：id / name / subtitle / stageFallback）\n- `palette.json`（可选：light / dark 配色）\n- `base.css`（可选：自定义局部样式，禁止外链 / @import / :has）\n- `hook.js`（可选：实时 WebGL2 着色器画境脚本）\n\n保存后在工作台点击「刷新主题」即可实时生效，无需重启。\n',
            'utf8',
          );
        }
        if (process.platform === 'win32' && !opts.noOpenExplorer && !process.env.DREAMSKIN_NO_OPEN) {
          try {
            const child = spawn('explorer.exe', [userThemesDir], { detached: true, stdio: 'ignore' });
            child.unref();
          } catch {}
        }
        replyJson(200, { ok: true, themesDir: userThemesDir });
        return;
      }

      // ── Hakimi Edition 2.0 routes (kept decoupled from /api/state to stay < 80KB) ──
      if (method === 'GET' && pathname.startsWith('/api/hakimi/assets/')) {
        const rawRest = pathname.slice('/api/hakimi/assets/'.length);
        let decodedRest = '';
        try {
          decodedRest = decodeURIComponent(rawRest);
        } catch {
          replyJson(400, { ok: false, error: '非法资源路径编码' });
          return;
        }
        const slashIdx = decodedRest.indexOf('/');
        if (slashIdx <= 0) {
          replyJson(400, { ok: false, error: '缺少资源目录或文件名' });
          return;
        }
        const folder = decodedRest.slice(0, slashIdx);
        const relpath = decodedRest.slice(slashIdx + 1);
        if (!HAKIMI_ASSET_FOLDERS.has(folder) || !relpath || relpath.includes('..') || relpath.includes('\\') || relpath.includes('\0')) {
          replyJson(400, { ok: false, error: '非法哈基米资源路径' });
          return;
        }
        const validRel =
          folder === 'plates' ? /^[a-z0-9_-]+\.png$/.test(relpath)
            : folder === 'sounds' ? /^[a-z0-9_-]+\.wav$/.test(relpath)
              : folder === 'sheets' ? /^[a-z0-9_-]+\.(?:webp|png|json)$/.test(relpath)
                : /^[a-z0-9_-]{1,48}\/(?:preview\.jpg|bg\.jpg|bg\.mp4)$/.test(relpath);
        if (!validRel) {
          replyJson(400, { ok: false, error: '非法哈基米资源文件名' });
          return;
        }
        const assetFile = resolveHakimiAssetFile({ folder, file: relpath, storageDir: hakimiStorageDir });
        if (!assetFile || !existsSync(assetFile)) {
          replyJson(404, { ok: false, error: '哈基米资源文件不存在' });
          return;
        }
        const ext = extname(assetFile).toLowerCase();
        const contentType = HAKIMI_ASSET_MIME_MAP[ext] || 'application/octet-stream';
        const st = statSync(assetFile);
        res.writeHead(200, {
          'Content-Type': contentType,
          'Content-Length': st.size,
          'Cache-Control': 'public, max-age=300',
          ...corsHeaders,
        });
        const stream = createReadStream(assetFile);
        stream.on('error', () => {
          if (!res.writableEnded) res.end();
        });
        stream.pipe(res);
        return;
      }

      if (method === 'GET' && pathname === '/api/hakimi/splash.js') {
        if (cachedHakimiSplashJs === null) {
          if (!existsSync(HAKIMI_SPLASH_JS_PATH)) {
            res.writeHead(404, { 'Content-Type': 'application/javascript; charset=utf-8', ...corsHeaders });
            res.end('/* hakimi splash choreography not found */');
            return;
          }
          cachedHakimiSplashJs = readFileSync(HAKIMI_SPLASH_JS_PATH, 'utf8');
        }
        res.writeHead(200, {
          'Content-Type': 'application/javascript; charset=utf-8',
          'Cache-Control': 'public, max-age=300',
          ...corsHeaders,
        });
        res.end(cachedHakimiSplashJs);
        return;
      }

      if (method === 'GET' && pathname === '/api/hakimi/gallery') {
        replyJson(200, {
          ok: true,
          ...getHakimiGalleryStatus({ storageDir: hakimiStorageDir }),
          progress: getHakimiDownloadProgress(),
        });
        return;
      }

      if (method === 'POST' && pathname === '/api/hakimi/gallery/download') {
        const body = await readJsonBody(req);
        if (!isPlainObject(body)) {
          replyJson(400, { ok: false, error: '请求体必须为 JSON 对象' });
          return;
        }
        const cleanId = typeof body.id === 'string' ? body.id.trim() : '';
        if (!cleanId || !HAKIMI_GALLERY_ID_RE.test(cleanId)) {
          replyJson(400, { ok: false, error: '缺少或非法的哈基米壁纸 ID' });
          return;
        }
        const scope = body.scope === undefined ? 'full' : String(body.scope).trim();
        if (scope !== 'full' && scope !== 'image' && scope !== 'video') {
          replyJson(400, { ok: false, error: '非法的下载范围 scope，仅允许 full / image / video' });
          return;
        }
        const catalog = loadHakimiGalleryCatalog();
        if (!catalog.wallpapers.some((w) => w.id === cleanId)) {
          replyJson(400, { ok: false, error: `画廊中不存在壁纸 ID：${cleanId}` });
          return;
        }
        try {
          const result = await downloadHakimiWallpaper({ id: cleanId, scope, storageDir: hakimiStorageDir });
          replyJson(200, {
            ok: true,
            result,
            gallery: getHakimiGalleryStatus({ storageDir: hakimiStorageDir }),
          });
        } catch (err) {
          const msg = String(err?.message || err || '');
          const isBadReq = /^(?:invalid-wallpaper-id|unknown-wallpaper-id)/.test(msg);
          replyJson(isBadReq ? 400 : 502, {
            ok: false,
            error: `哈基米壁纸下载失败：${msg || '网络异常'}`,
            progress: getHakimiDownloadProgress(),
          });
        }
        return;
      }

      if (method === 'POST' && pathname === '/api/hakimi/gallery/activate') {
        const body = await readJsonBody(req);
        if (!isPlainObject(body)) {
          replyJson(400, { ok: false, error: '请求体必须为 JSON 对象' });
          return;
        }
        const cleanId = typeof body.id === 'string' ? body.id.trim() : '';
        if (!cleanId || !HAKIMI_GALLERY_ID_RE.test(cleanId)) {
          replyJson(400, { ok: false, error: '缺少或非法的哈基米壁纸 ID' });
          return;
        }
        const variant = body.variant === undefined ? 'auto' : String(body.variant).trim();
        if (variant !== 'auto' && variant !== 'video' && variant !== 'image') {
          replyJson(400, { ok: false, error: '非法的壁纸变体 variant，仅允许 auto / video / image' });
          return;
        }
        const rawAppId = body.appId !== undefined && body.appId !== null ? String(body.appId).trim() : '';
        if (rawAppId && !knownAppIds.has(rawAppId)) {
          replyJson(404, { ok: false, error: `Unknown app adapter: ${rawAppId}` });
          return;
        }
        const galleryStatus = getHakimiGalleryStatus({ storageDir: hakimiStorageDir });
        const galleryEntry = galleryStatus.wallpapers.find((w) => w.id === cleanId);
        if (!galleryEntry) {
          replyJson(400, { ok: false, error: `画廊中不存在壁纸 ID：${cleanId}` });
          return;
        }

        let activatedWallpaperId = null;
        const useVideo = variant !== 'image' && galleryEntry.videoPath && existsSync(galleryEntry.videoPath);
        const useImage = !useVideo && galleryEntry.imagePath && existsSync(galleryEntry.imagePath);
        if (useVideo || useImage) {
          const mediaSrc = useVideo ? galleryEntry.videoPath : galleryEntry.imagePath;
          const mediaFile = useVideo ? 'bg.mp4' : 'bg.jpg';
          const mediaType = useVideo ? 'video' : 'image';
          const folderName = `hakimi_${cleanId}`;
          const destDir = join(mediaDir, 'uploads', folderName);
          mkdirSync(destDir, { recursive: true });
          copyFileSync(mediaSrc, join(destDir, mediaFile));
          let hasPreview = false;
          const previewSrc = galleryEntry.previewPath && existsSync(galleryEntry.previewPath)
            ? galleryEntry.previewPath
            : (galleryEntry.imagePath && existsSync(galleryEntry.imagePath) ? galleryEntry.imagePath : null);
          if (previewSrc) {
            try {
              copyFileSync(previewSrc, join(destDir, 'preview.jpg'));
              hasPreview = true;
            } catch {}
          }
          writeJsonAtomic(join(destDir, 'project.json'), {
            title: galleryEntry.title || galleryEntry.name || galleryEntry.names?.['zh-CN'] || galleryEntry.names?.en || `Hakimi ${cleanId}`,
            description: galleryEntry.description || galleryEntry.subtitle || galleryEntry.descs?.['zh-CN'] || galleryEntry.descs?.en || '',
            type: mediaType,
            file: mediaFile,
            ...(hasPreview ? { preview: 'preview.jpg' } : {}),
            tags: ['Hakimi', 'DreamSkin'],
            dreamskinHakimiGalleryId: cleanId,
          });
          await syncCachedLibItems({ refresh: true });
          activatedWallpaperId = folderName;
        }

        if (rawAppId) {
          let nextHakimi = null;
          const savedEntry = await enqueueStoreWrite(() => {
            const curEff = resolveAppEffectiveConfig(v5Store, rawAppId);
            nextHakimi = sanitizeHakimiConfig(
              { enabled: true, activeGalleryId: cleanId, activeGalleryVariant: variant },
              curEff.hakimi || DEFAULT_HAKIMI,
            );
            const patch = {
              hakimi: nextHakimi,
              ...(activatedWallpaperId ? { activeWallpaperId: activatedWallpaperId } : {}),
            };
            return applySingleAppConfigInPlace(rawAppId, patch);
          });
          replyJson(200, {
            ok: true,
            id: cleanId,
            variant,
            appId: rawAppId,
            activatedWallpaperId,
            hakimi: nextHakimi,
            entry: savedEntry,
          });
          return;
        }

        let applyErr = null;
        await enqueueStoreWrite(async () => {
          commitV5Store((draft) => {
            const nextHakimi = sanitizeHakimiConfig(
              { enabled: true, activeGalleryId: cleanId, activeGalleryVariant: variant },
              draft.global?.hakimi || DEFAULT_HAKIMI,
            );
            const patch = {
              hakimi: nextHakimi,
              ...(activatedWallpaperId ? { activeWallpaperId: activatedWallpaperId } : {}),
            };
            return {
              ...draft,
              global: sanitizeConfig(patch, draft.global),
            };
          });
          try {
            await engine.updateConfig(v5Store.global);
          } catch (err) {
            applyErr = err;
          }
        });
        if (applyErr) {
          replyJson(200, {
            ok: false,
            saved: true,
            applyFailed: true,
            error: applyErr?.message || String(applyErr) || '应用失败',
            id: cleanId,
            variant,
            activatedWallpaperId,
            hakimi: v5Store.global.hakimi,
          });
          return;
        }
        replyJson(200, {
          ok: true,
          id: cleanId,
          variant,
          appId: null,
          activatedWallpaperId,
          hakimi: v5Store.global.hakimi,
        });
        return;
      }

      if (method === 'GET' && pathname === '/api/hakimi/pack106') {
        replyJson(200, {
          ok: true,
          ...getHakimiPack106Status({ storageDir: hakimiStorageDir }),
          progress: getHakimiDownloadProgress(),
        });
        return;
      }

      if (method === 'POST' && pathname === '/api/hakimi/pack106/download') {
        const body = await readJsonBody(req);
        if (!isPlainObject(body)) {
          replyJson(400, { ok: false, error: '请求体必须为 JSON 对象' });
          return;
        }
        try {
          const result = await downloadHakimiPack106({ storageDir: hakimiStorageDir });
          replyJson(200, {
            ok: true,
            result,
            ...getHakimiPack106Status({ storageDir: hakimiStorageDir }),
            progress: getHakimiDownloadProgress(),
          });
        } catch (err) {
          replyJson(502, {
            ok: false,
            error: `106 动作扩展包下载失败：${err?.message || String(err) || '网络异常'}`,
            progress: getHakimiDownloadProgress(),
          });
        }
        return;
      }

      if (method === 'GET' && pathname === '/api/hakimi/lunar-status') {
        const locale = u.searchParams.get('locale') || v5Store.global?.hakimi?.petLocale || 'zh-CN';
        const rawQuota = u.searchParams.get('quotaPct');
        const quotaPct = rawQuota !== null && rawQuota !== '' && Number.isFinite(Number(rawQuota))
          ? Number(rawQuota)
          : 100;
        replyJson(200, { ok: true, ...getHakimiLunarStatus({ locale, quotaPct }) });
        return;
      }

      if (method === 'POST' && pathname === '/api/hakimi/reveal-in-explorer') {
        const body = await readJsonBody(req);
        if (!isPlainObject(body)) {
          replyJson(400, { ok: false, error: '请求体必须为 JSON 对象' });
          return;
        }
        const action = body.action === undefined ? 'reveal' : String(body.action).trim();
        if (action !== 'reveal' && action !== 'open' && action !== 'check') {
          replyJson(400, { ok: false, error: '非法的 action 参数，仅允许 reveal / open / check' });
          return;
        }
        const rawTarget = typeof body.path === 'string'
          ? body.path
          : (typeof body.filePath === 'string' ? body.filePath : '');
        if (!rawTarget || !rawTarget.trim()) {
          replyJson(400, { ok: false, error: '缺少有效的本地路径 path' });
          return;
        }
        const dryRun = Boolean((opts.noOpenExplorer || process.env.DREAMSKIN_NO_OPEN) && action !== 'check');
        const result = await revealLocalPathInFileManager({ targetPath: rawTarget, action, dryRun });
        if (!result.ok) {
          const status = result.error === 'invalid_path' ? 400 : (result.error === 'not_found' ? 404 : 500);
          replyJson(status, result);
          return;
        }
        replyJson(200, result);
        return;
      }

      if (method === 'POST' && pathname === '/api/hakimi/quick-action') {
        const body = await readJsonBody(req);
        if (!isPlainObject(body)) {
          replyJson(400, { ok: false, error: '请求体必须为 JSON 对象' });
          return;
        }
        const action = typeof body.action === 'string' ? body.action.trim() : '';
        const allowedActions = new Set(['material', 'blur', 'dim', 'splash', 'splash-off', 'sound-on', 'sound-off']);
        if (!allowedActions.has(action)) {
          replyJson(400, { ok: false, error: `未知的哈基米快捷操作：${action || '(空)'}` });
          return;
        }
        const rawAppId = body.appId !== undefined && body.appId !== null ? String(body.appId).trim() : '';
        if (rawAppId && !knownAppIds.has(rawAppId)) {
          replyJson(404, { ok: false, error: `Unknown app adapter: ${rawAppId}` });
          return;
        }

        const computeNextHakimi = (curRaw) => {
          const cur = sanitizeHakimiConfig(curRaw || DEFAULT_HAKIMI, DEFAULT_HAKIMI);
          let delta = {};
          if (action === 'material') {
            const idx = HAKIMI_MATERIAL_IDS.indexOf(cur.material);
            const nextMat = HAKIMI_MATERIAL_IDS[(idx + 1) % HAKIMI_MATERIAL_IDS.length];
            delta = { enabled: true, material: nextMat };
          } else if (action === 'blur') {
            delta = { bgBlurLevel: (cur.bgBlurLevel + 1) % 4 };
          } else if (action === 'dim') {
            delta = { bgDimLevel: (cur.bgDimLevel + 1) % 4 };
          } else if (action === 'splash') {
            const idx = HAKIMI_SPLASH_CYCLE.indexOf(cur.splashMode);
            const nextSplash = idx >= 0
              ? HAKIMI_SPLASH_CYCLE[(idx + 1) % HAKIMI_SPLASH_CYCLE.length]
              : HAKIMI_SPLASH_MODES[HAKIMI_SPLASH_MODES.length - 1];
            delta = { splashMode: nextSplash };
          } else if (action === 'splash-off') {
            delta = { splashMode: 'off' };
          } else if (action === 'sound-on') {
            delta = { petSound: true };
          } else if (action === 'sound-off') {
            delta = { petSound: false };
          }
          return sanitizeHakimiConfig(delta, cur);
        };

        let nextHakimi = null;
        let applyErr = null;
        await enqueueStoreWrite(async () => {
          if (rawAppId) {
            const curEff = resolveAppEffectiveConfig(v5Store, rawAppId);
            nextHakimi = computeNextHakimi(curEff.hakimi);
            applySingleAppConfigInPlace(rawAppId, { hakimi: nextHakimi });
            return;
          }
          commitV5Store((draft) => {
            nextHakimi = computeNextHakimi(draft.global?.hakimi);
            return {
              ...draft,
              global: sanitizeConfig({ hakimi: nextHakimi }, draft.global),
            };
          });
          try {
            await engine.updateConfig(v5Store.global);
          } catch (err) {
            applyErr = err;
          }
        });
        if (applyErr) {
          replyJson(200, {
            ok: false,
            saved: true,
            applyFailed: true,
            action,
            hakimi: nextHakimi,
            error: applyErr?.message || String(applyErr) || '应用失败',
          });
          return;
        }
        replyJson(200, { ok: true, action, hakimi: nextHakimi });
        return;
      }

      if (method === 'GET' && pathname === '/api/dynamic-themes') {
        replyJson(200, { ok: true, themes: listBuiltinDynamicThemes() });
        return;
      }

      const dynPreviewMatch = /^\/api\/dynamic-themes\/([a-z0-9-]+)\/preview\.html$/.exec(pathname);
      if (method === 'GET' && dynPreviewMatch) {
        const theme = getBuiltinDynamicTheme(dynPreviewMatch[1]);
        if (!theme) {
          res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', ...corsHeaders });
          res.end('Not found');
          return;
        }
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=3600', ...corsHeaders });
        res.end(theme.html);
        return;
      }

      const dynInstallMatch = /^\/api\/dynamic-themes\/([a-z0-9-]+)\/install$/.exec(pathname);
      if (method === 'POST' && dynInstallMatch) {
        const id = dynInstallMatch[1];
        try {
          const mat = materializeDynamicTheme({ id, uploadDir: engine.store.getUploadDir() });
          await syncCachedLibItems({ refresh: true });
          const matchedItem = cachedLibItems.find((it) => it.title === mat.theme.title || String(it.id || '').includes(id))
            || cachedLibItems.find((it) => it.kind === 'web' && it.title === mat.theme.title)
            || null;
          replyJson(200, { ok: true, theme: { id: mat.theme.id, title: mat.theme.title, recommendedScheme: mat.theme.recommendedScheme }, item: matchedItem });
        } catch (err) {
          replyJson(400, { ok: false, error: err?.message || '安装动态主题失败' });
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
          replyJson(200, { ok: true, ...data });
        } catch (err) {
          replyJson(200, { ok: false, items: [], error: err?.message || '连接在线主题库失败' });
        }
        return;
      }

      if (method === 'POST' && pathname === '/api/gallery/download') {
        const body = await readJsonBody(req);
        if (!isPlainObject(body)) {
          replyJson(400, { ok: false, error: 'Request body must be a JSON object' });
          return;
        }
        const entry = await fetchTheme(String(body.id || ''));
        if (entry?.image && existsSync(entry.image)) {
          const buf = readFileSync(entry.image);
          const up = await engine.uploadBuffer(buf, { filename: `${entry.key}.jpg`, title: entry.name });
          if (Array.isArray(up?.items)) {
            cachedLibItems = up.items;
          } else {
            await syncCachedLibItems({ refresh: true });
          }
          replyJson(200, { ok: true, entry, uploaded: up.item });
        } else {
          replyJson(200, { ok: true, entry });
        }
        return;
      }

      if (method === 'POST' && pathname === '/api/import/dsskin') {
        const body = await readJsonBody(req);
        if (!isPlainObject(body)) {
          replyJson(400, { ok: false, error: 'Request body must be a JSON object' });
          return;
        }
        const resImport = importLegacyDsskin({
          filePath: body.filePath,
          rawText: body.rawText,
          uploadDir: engine.store.getUploadDir(),
        });
        if (!resImport.ok) {
          replyJson(400, resImport);
          return;
        }
        await syncCachedLibItems({ refresh: true });
        replyJson(200, resImport);
        return;
      }

      if (method === 'POST' && pathname === '/api/apps/refresh') {
        const apps = await guardian.refreshAppsStatus();
        replyJson(200, { ok: true, apps });
        return;
      }

      if (method === 'POST' && pathname === '/api/config') {
        const rawPatch = await readJsonBody(req);
        if (!isPlainObject(rawPatch)) {
          replyJson(400, { ok: false, error: 'Request body must be a JSON object' });
          return;
        }
        const patch = withRhineSkinModeLinkage(rawPatch);
        let applyErr = null;
        await enqueueStoreWrite(async () => {
          commitV5Store((draft) => ({
            ...draft,
            global: sanitizeConfig(patch, draft.global),
          }));
          try {
            await engine.updateConfig(v5Store.global);
            focusArbiter.setOptions({
              enabled: v5Store.global.focusFreezeEnabled !== false,
              pauseOnBattery: v5Store.global.pauseOnBattery !== false,
            });
          } catch (err) {
            applyErr = err;
          }
        });
        if (applyErr) {
          replyJson(200, {
            ok: false,
            saved: true,
            applyFailed: true,
            error: applyErr?.message || String(applyErr) || '应用失败',
            global: v5Store.global,
            focus: focusArbiter.snapshot(),
          });
          return;
        }
        replyJson(200, { ok: true, global: v5Store.global, focus: focusArbiter.snapshot() });
        return;
      }

      // DSH NEXT native dual-half plugin management routes
      const dshPluginMatch = /^\/api\/apps\/dsh\/plugin\/(status|install|uninstall|toggle)$/.exec(pathname);
      if (dshPluginMatch) {
        const action = dshPluginMatch[1];
        const profile = appRuntimeById('dsh');
        if (action === 'status' && method === 'GET') {
          const st = await dshChannel.status(profile);
          replyJson(200, { ok: true, ...st });
          return;
        }
        if (action === 'install' && method === 'POST') {
          const body = await readJsonBody(req);
          if (!isPlainObject(body)) {
            replyJson(400, { ok: false, error: 'Request body must be a JSON object' });
            return;
          }
          if (body.consent !== true) {
            replyJson(400, { ok: false, error: '安装 DSH 原生插件必须提供明确的 consent: true 同意标志' });
            return;
          }
          try {
            const ins = await dshChannel.install(profile, { consent: true });
            if (body.enable !== false) {
              await dshChannel.setEnabled(profile, true);
            }
            const st = await dshChannel.status(profile);
            replyJson(200, { ok: true, ...ins, ...st });
          } catch (err) {
            replyJson(400, { ok: false, error: err?.message || String(err) });
          }
          return;
        }
        if (action === 'uninstall' && method === 'POST') {
          const un = await dshChannel.uninstall(profile);
          const st = await dshChannel.status(profile);
          replyJson(200, { ok: true, ...un, ...st });
          return;
        }
        if (action === 'toggle' && method === 'POST') {
          const body = await readJsonBody(req);
          if (!isPlainObject(body)) {
            replyJson(400, { ok: false, error: 'Request body must be a JSON object' });
            return;
          }
          const cur = await dshChannel.isEnabled(profile);
          const nextOn = typeof body.enabled === 'boolean' ? body.enabled : !cur;
          await dshChannel.setEnabled(profile, nextOn);
          const st = await dshChannel.status(profile);
          replyJson(200, { ok: true, ...st });
          return;
        }
      }

      // Per-app routes: /api/apps/:appId/<action>
      const appMatch = /^\/api\/apps\/([a-z0-9-]+)\/(icon|config|apply|restore|wake|shortcuts|shortcuts\/enable|shortcuts\/disable|canary\/reset)$/.exec(pathname);
      if (appMatch) {
        const [, appId, action] = appMatch;
        if (!knownAppIds.has(appId)) {
          replyJson(404, { ok: false, error: `Unknown app adapter: ${appId}` });
          return;
        }
        if (action === 'icon' && method === 'GET') {
          const appRow = guardian.listAppsFast().find((a) => a.id === appId) || { id: appId };
          const iconRes = await resolveAppIcon({ app: appRow, dataDir: mediaDir, legacyRoot });
          res.writeHead(200, {
            'Content-Type': iconRes.contentType,
            'Cache-Control': 'public, max-age=3600',
            ...corsHeaders,
            'Access-Control-Expose-Headers': 'X-Prism-Icon-Tone',
            'X-Prism-Icon-Tone': iconRes.tone || 'color',
          });
          res.end(iconRes.body);
          return;
        }
        if (action === 'config' && method === 'POST') {
          const rawPatch = await readJsonBody(req);
          if (!isPlainObject(rawPatch)) {
            replyJson(400, { ok: false, error: 'Request body must be a JSON object' });
            return;
          }
          const patch = withRhineSkinModeLinkage(rawPatch);
          const savedEntry = await enqueueStoreWrite(() => applySingleAppConfigInPlace(appId, patch));
          const effective = resolveAppEffectiveConfig(v5Store, appId);
          if (cachedLibItems.length === 0) {
            await syncCachedLibItems({ refresh: !effectiveSkipStartupScan });
          } else {
            await syncCachedLibItems({ refresh: false });
          }
          const appRow = guardian.listAppsFast().find((a) => a.id === appId);
          const activeItem = getActiveItemForApp(appId, effective);
          const composition = resolveSkinComposition(effective, {
            appId,
            adapterMode: appRow?.mode || 'full',
            hasWallpaper: Boolean(activeItem && (activeItem.mediaUrl || activeItem.thumbUrl || activeItem.webUrl || activeItem.filePath || activeItem.dataUrl || activeItem.url)),
            hasPluginConflict: Boolean(appRow?.pluginConflicts?.length),
          });
          replyJson(200, { ok: true, appId, entry: savedEntry, effective, composition });
          return;
        }
        if (action === 'apply' && method === 'POST') {
          const body = await readJsonBody(req);
          if (!isPlainObject(body)) {
            replyJson(400, { ok: false, error: 'Request body must be a JSON object' });
            return;
          }
          const stateRes = await enqueueStoreWrite(() => {
            const curEntry = v5Store.apps[appId] || null;
            if (body.enable === true) {
              const entry = applySingleAppConfigInPlace(appId, { skinEnabled: true });
              return { skipped: false, saved: true, entry };
            }
            if (curEntry && curEntry.skinEnabled === false) {
              return { skipped: true, saved: false, entry: curEntry };
            }
            if (!curEntry) {
              const entry = applySingleAppConfigInPlace(appId, { skinEnabled: true, inheritGlobal: true });
              return { skipped: false, saved: true, entry };
            }
            return { skipped: false, saved: false, entry: curEntry };
          });
          if (stateRes.skipped) {
            replyJson(200, { ok: true, skipped: true, reason: 'disabled', appId });
            return;
          }
          if (cachedLibItems.length === 0) {
            await syncCachedLibItems({ refresh: !effectiveSkipStartupScan });
          }
          try {
            const result = await guardian.applyApp(appId, {
              force: Boolean(body.force),
              forceReconnect: Boolean(body.forceReconnect),
              forceTakeover: false,
            });
            replyJson(200, stateRes.saved && result && result.entry === undefined ? { ...result, saved: true, entry: stateRes.entry } : result);
          } catch (err) {
            replyJson(200, {
              ok: false,
              saved: true,
              applyFailed: true,
              appId,
              error: err?.message || String(err) || '应用失败',
              entry: stateRes.entry,
            });
          }
          return;
        }
        if (action === 'wake' && method === 'POST') {
          guardian.resetCanary(appId);
          const curEntry = v5Store.apps[appId] || null;
          if (curEntry && curEntry.skinEnabled === false) {
            replyJson(200, { ok: true, skipped: true, reason: 'disabled-by-user', appId });
            return;
          }
          const result = await guardian.applyApp(appId, { forceReconnect: true, forceTakeover: false });
          replyJson(200, result);
          return;
        }
        if (action === 'restore' && method === 'POST') {
          const savedEntry = await enqueueStoreWrite(() => {
            commitV5Store((draft) => {
              const prevEntry = draft.apps[appId] || { skinEnabled: false, inheritGlobal: true, overrides: {} };
              return {
                ...draft,
                apps: { ...(draft.apps || {}), [appId]: { ...prevEntry, skinEnabled: false } },
              };
            });
            return v5Store.apps[appId];
          });
          try {
            const result = await guardian.restoreApp(appId);
            replyJson(200, { ...result, saved: true, entry: savedEntry });
          } catch (err) {
            replyJson(200, {
              ok: false,
              saved: true,
              applyFailed: true,
              appId,
              error: err?.message || String(err) || '还原失败',
              entry: savedEntry,
            });
          }
          return;
        }
        if (action === 'canary/reset' && method === 'POST') {
          const entry = guardian.resetCanary(appId);
          replyJson(200, { ok: true, appId, canary: entry });
          return;
        }
        if (action === 'shortcuts' && method === 'GET') {
          const profile = appRuntimeById(appId);
          const info = await inspectAppShortcuts({ app: profile, dataDir: mediaDir });
          guardian.setShortcutPatched(appId, Boolean(info?.patchedCount > 0 || info?.enabled));
          replyJson(200, { ok: true, ...info });
          return;
        }
        if (action === 'shortcuts/enable' && method === 'POST') {
          const profile = appRuntimeById(appId);
          const info = await enableAppShortcutAutoLoad({ app: profile, dataDir: mediaDir });
          if (info && info.ok !== false) guardian.setShortcutPatched(appId, true);
          replyJson(200, info);
          return;
        }
        if (action === 'shortcuts/disable' && method === 'POST') {
          const profile = appRuntimeById(appId);
          const info = await disableAppShortcutAutoLoad({ app: profile, dataDir: mediaDir });
          if (info && info.ok !== false) guardian.setShortcutPatched(appId, false);
          replyJson(200, info);
          return;
        }
      }

      if (method === 'POST' && pathname === '/api/sync') {
        const body = await readJsonBody(req);
        if (!isPlainObject(body)) {
          replyJson(400, { ok: false, error: 'Request body must be a JSON object' });
          return;
        }
        const fromId = String(body.from || 'antigravity');
        const allIds = listRuntimeProfiles().map((p) => p.id);
        const rawTargets = Array.isArray(body.targets) && body.targets.length > 0
          ? body.targets
          : allIds.filter((id) => id !== fromId);
        let syncedApps = [];
        let skippedApps = [];
        let failedApps = [];
        await enqueueStoreWrite(() => {
          const curSynced = [];
          const curSkipped = [];
          const curFailed = [];
          commitV5Store((draft) => {
            const sourceEff = resolveAppEffectiveConfig(draft, fromId);
            const snap = buildAppearanceSyncPatch(sourceEff, {
              includeRhineIdentity: Boolean(body.includeRhineIdentity),
              includeRhineBoot: Boolean(body.includeRhineBoot),
            });
            const nextApps = { ...(draft.apps || {}) };
            for (const rawTid of rawTargets) {
              const tid = String(rawTid || '').trim();
              if (!tid || tid === fromId || !allIds.includes(tid)) {
                curSkipped.push({ appId: tid, reason: tid === fromId ? 'source-app' : 'unknown-app' });
                continue;
              }
              try {
                const prev = nextApps[tid] || { skinEnabled: true, inheritGlobal: true, overrides: {} };
                nextApps[tid] = applyAppEntryPatch(prev, snap);
                curSynced.push(tid);
              } catch (err) {
                curFailed.push({ appId: tid, error: err?.message || String(err) });
              }
            }
            return { ...draft, apps: nextApps, syncTargets: curSynced };
          });
          syncedApps = curSynced;
          skippedApps = curSkipped;
          failedApps = curFailed;
        });
        replyJson(200, {
          ok: true,
          from: fromId,
          scope: 'appearance',
          syncedApps,
          skippedApps,
          failedApps,
          summary: {
            synced: syncedApps.length,
            skipped: skippedApps.length,
            failed: failedApps.length,
          },
        });
        return;
      }

      if (method === 'POST' && pathname === '/api/restore-all') {
        const allIds = listRuntimeProfiles().map((p) => p.id);
        await enqueueStoreWrite(() => commitV5Store((draft) => {
          const nextApps = { ...(draft.apps || {}) };
          for (const id of allIds) {
            const prev = nextApps[id] || { skinEnabled: false, inheritGlobal: true, overrides: {} };
            nextApps[id] = { ...prev, skinEnabled: false };
          }
          return { ...draft, apps: nextApps };
        }));
        const results = [];
        let applyErr = null;
        for (const id of allIds) {
          try {
            results.push(await guardian.restoreApp(id));
          } catch (err) {
            if (!applyErr) applyErr = err;
            results.push({ ok: false, appId: id, error: err?.message || String(err) });
          }
        }
        if (applyErr) {
          replyJson(200, {
            ok: false,
            saved: true,
            applyFailed: true,
            error: applyErr?.message || String(applyErr) || '还原失败',
            results,
          });
          return;
        }
        replyJson(200, { ok: true, saved: true, results });
        return;
      }

      if (method === 'POST' && pathname === '/api/focus') {
        const body = await readJsonBody(req);
        if (!isPlainObject(body)) {
          replyJson(400, { ok: false, error: 'Request body must be a JSON object' });
          return;
        }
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
        replyJson(200, { ok: true, focus: focusArbiter.snapshot() });
        return;
      }

      if (method === 'POST' && pathname === '/api/playlists/step') {
        const body = await readJsonBody(req);
        if (!isPlainObject(body)) {
          replyJson(400, { ok: false, error: 'Request body must be a JSON object' });
          return;
        }
        const dir = Number(body.dir) < 0 ? -1 : 1;
        const step = await engine.stepPlaylist(dir);
        replyJson(200, { ok: true, ...step });
        return;
      }

      // Dynamic service-registry route dispatch (M2~M6)
      for (const route of serviceRegistry.routes) {
        if (route.method === method && route.path === pathname) {
          const helpers = {
            url: u,
            readJsonBody: () => readJsonBody(req),
            sendJson: (s, p) => replyJson(s, p),
          };
          const result = route.handler.length <= 1
            ? await route.handler(method === 'POST' ? await readJsonBody(req) : Object.fromEntries(u.searchParams), res, helpers)
            : await route.handler(req, res, helpers);
          if (!res.headersSent && !res.writableEnded && result && typeof result === 'object' && ('body' in result || 'status' in result)) {
            replyJson(Number(result.status) || 200, result.body !== undefined ? result.body : result);
          }
          return;
        }
      }

      replyJson(404, { ok: false, error: `Route not found: ${method} ${pathname}` });
    } catch (err) {
      if (res.headersSent || res.writableEnded) return;
      const msg = String(err?.message || err || '');
      const status = err?.statusCode === 413 || /JSON body too large|Upload exceeds/i.test(msg)
        ? 413
        : (err?.statusCode === 400 || err instanceof URIError || /^Invalid JSON:/i.test(msg))
          ? 400
          : 500;
      replyJson(status, { ok: false, error: msg });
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
  } catch (bootErr) {
    cleanupStartupLock();
    if (server) {
      try { server.closeIdleConnections?.(); server.closeAllConnections?.(); } catch {}
      try { await new Promise((r) => server.close(() => r())); } catch {}
    }
    if (engine) {
      try { await engine.close(); } catch {}
    }
    throw bootErr;
  }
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
