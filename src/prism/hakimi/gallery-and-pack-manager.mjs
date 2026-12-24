/**
 * DreamSkin Prism v5.0 — Hakimi Gallery, 106-Action Pack & Safe Local Reveal Manager
 * Zero external npm dependencies.
 * - Two-tier on-demand wallpaper gallery (bundled preview + on-demand 2K JPG / 4K MP4)
 * - 106-action sprite expansion pack manager (protected CORE_16_CLIPS, strict zip extraction)
 * - Strict asset resolver across `plates`, `sounds`, `gallery`, `sheets` (zero path traversal)
 * - Safe local path reveal via `execFile` (no shell)
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const HAKIMI_ASSETS_DIR = path.join(__dirname, 'assets');
export const HAKIMI_GALLERY_CATALOG_PATH = path.join(HAKIMI_ASSETS_DIR, 'gallery', 'catalog.json');
export const HAKIMI_SHEETS_MANIFEST_PATH = path.join(HAKIMI_ASSETS_DIR, 'sheets', 'manifest.json');

export const PACK106_DOWNLOAD_URL =
  'https://github.com/hillarybeasley8876-dot/antigravity-hakimi-theme/releases/download/wallpaper-packs-v1/antigravity-hakimi-106-pack-v3.zip';

export const CORE_16_CLIPS = Object.freeze([
  'idle',
  'click_happy',
  'click_shy',
  'click_tickle',
  'click_tsundere',
  'click_wave',
  'drag',
  'eat_token',
  'move_step',
  'turn',
  'work_think',
  'work_tool',
  'work_wait',
  'work_result',
  'work_success',
  'work_error',
]);
const CORE_16_SET = new Set(CORE_16_CLIPS);

const ALLOWED_DOWNLOAD_PREFIXES = Object.freeze([
  'https://github.com/hillarybeasley8876-dot/antigravity-hakimi-theme/releases/',
]);
const ALLOWED_REDIRECT_HOSTS = new Set([
  'github.com',
  'objects.githubusercontent.com',
  'release-assets.githubusercontent.com',
]);

const IMG_MIN_BYTES = 8 * 1024;
const IMG_MAX_BYTES = 32 * 1024 * 1024;
const VID_MIN_BYTES = 256 * 1024;
const VID_MAX_BYTES = 360 * 1024 * 1024;
const PACK_MIN_BYTES = 1024;
const PACK_MAX_BYTES = 360 * 1024 * 1024;

const PACK_WEBP_RE = /^([a-z0-9_]+)_[01]\.webp$/;
const SAFE_PLATE_RE = /^[a-z0-9_-]+\.png$/;
const SAFE_SOUND_RE = /^[a-z0-9_-]+\.wav$/;
const SAFE_SHEET_RE = /^[a-z0-9_-]+\.(?:webp|png|json)$/;
const SAFE_GALLERY_ID_RE = /^[a-z0-9_-]{1,48}$/;
const SAFE_GALLERY_FILE_RE = /^(?:preview\.jpg|bg\.jpg|bg\.mp4)$/;

const downloadProgressState = {
  active: false,
  kind: '',
  id: '',
  stage: 'idle',
  progressPct: 0,
  downloadedBytes: 0,
  totalBytes: 0,
  error: '',
  updatedAt: 0,
};

function updateProgress(patch) {
  Object.assign(downloadProgressState, patch, { updatedAt: Date.now() });
}

export function getHakimiDownloadProgress() {
  return { ...downloadProgressState };
}

function resolveDefaultStorageDir(storageDir) {
  if (storageDir && typeof storageDir === 'string') return path.resolve(storageDir);
  return path.join(os.homedir(), '.dreamskin-prism', 'v5', 'hakimi');
}

function isAllowedInitialUrl(rawUrl) {
  try {
    const u = new URL(String(rawUrl || ''));
    if (u.protocol !== 'https:') return false;
    return ALLOWED_DOWNLOAD_PREFIXES.some((prefix) => u.href.startsWith(prefix));
  } catch {
    return false;
  }
}

function isAllowedRedirectUrl(rawUrl) {
  try {
    const u = new URL(String(rawUrl || ''));
    return u.protocol === 'https:' && ALLOWED_REDIRECT_HOSTS.has(u.hostname.toLowerCase());
  } catch {
    return false;
  }
}

function hasMp4FtypHeader(filePath) {
  let fd;
  try {
    fd = fs.openSync(filePath, 'r');
    const buf = Buffer.allocUnsafe(12);
    if (fs.readSync(fd, buf, 0, 12, 0) < 12) return false;
    return buf.toString('ascii', 4, 8) === 'ftyp';
  } catch {
    return false;
  } finally {
    if (fd !== undefined) {
      try { fs.closeSync(fd); } catch {}
    }
  }
}

async function fetchWithAllowedRedirects(url, fetchImpl) {
  const fn = fetchImpl || globalThis.fetch;
  if (typeof fn !== 'function') throw new Error('fetch-unavailable');
  let current = url;
  for (let hop = 0; hop < 6; hop++) {
    const res = await fn(current, {
      redirect: 'manual',
      headers: { 'User-Agent': 'DreamSkin-Prism/5.0' },
    });
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers?.get?.('location');
      if (!loc) throw new Error(`redirect-missing-location:${res.status}`);
      const next = new URL(loc, current).href;
      if (!isAllowedRedirectUrl(next)) {
        throw new Error(`disallowed-redirect-host:${new URL(next).hostname}`);
      }
      current = next;
      continue;
    }
    if (!res.ok) {
      throw new Error(`http-${res.status}`);
    }
    return res;
  }
  throw new Error('too-many-redirects');
}

async function downloadFileAtomically({
  url,
  destPath,
  minBytes,
  maxBytes,
  requireFtyp = false,
  allowCustomUrl = false,
  fetchImpl,
  onProgress,
}) {
  if (!allowCustomUrl && !isAllowedInitialUrl(url)) {
    throw new Error('disallowed-download-url');
  }

  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  const partPath = `${destPath}.part-${process.pid}-${Date.now()}`;
  const res = await fetchWithAllowedRedirects(url, fetchImpl);
  const totalBytes = Number(res.headers?.get?.('content-length') || 0) || 0;
  if (totalBytes > maxBytes) {
    throw new Error(`file-too-large:${totalBytes}`);
  }

  let downloadedBytes = 0;
  const ws = fs.createWriteStream(partPath);
  try {
    if (res.body && typeof res.body.getReader === 'function') {
      const reader = res.body.getReader();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = Buffer.from(value);
        downloadedBytes += chunk.length;
        if (downloadedBytes > maxBytes) {
          throw new Error(`file-exceeded-limit:${downloadedBytes}`);
        }
        ws.write(chunk);
        const pct = totalBytes > 0 ? Math.min(99, Math.round((downloadedBytes / totalBytes) * 100)) : 0;
        onProgress?.({ downloadedBytes, totalBytes, progressPct: pct });
      }
    } else if (typeof res.arrayBuffer === 'function') {
      const buf = Buffer.from(await res.arrayBuffer());
      downloadedBytes = buf.length;
      if (downloadedBytes > maxBytes) {
        throw new Error(`file-exceeded-limit:${downloadedBytes}`);
      }
      ws.write(buf);
      onProgress?.({ downloadedBytes, totalBytes: downloadedBytes, progressPct: 99 });
    } else {
      throw new Error('unsupported-response-body');
    }

    await new Promise((resolve, reject) => {
      ws.once('error', reject);
      ws.end(resolve);
    });

    if (downloadedBytes < minBytes) {
      throw new Error(`file-too-small:${downloadedBytes}`);
    }
    if (requireFtyp && !hasMp4FtypHeader(partPath)) {
      throw new Error('invalid-mp4-ftyp');
    }

    fs.renameSync(partPath, destPath);
    return { bytes: downloadedBytes, path: destPath };
  } catch (err) {
    try { ws.destroy(); } catch {}
    try { fs.unlinkSync(partPath); } catch {}
    throw err;
  }
}

export function loadHakimiGalleryCatalog() {
  try {
    if (!fs.existsSync(HAKIMI_GALLERY_CATALOG_PATH)) {
      return { version: 2, wallpapers: [] };
    }
    const parsed = JSON.parse(fs.readFileSync(HAKIMI_GALLERY_CATALOG_PATH, 'utf8'));
    return {
      version: Number(parsed?.version) || 2,
      wallpapers: Array.isArray(parsed?.wallpapers) ? parsed.wallpapers : [],
    };
  } catch {
    return { version: 2, wallpapers: [] };
  }
}

export function getHakimiGalleryStatus({ storageDir } = {}) {
  const root = resolveDefaultStorageDir(storageDir);
  const catalog = loadHakimiGalleryCatalog();
  const items = catalog.wallpapers.map((wp) => {
    const id = String(wp.id || '');
    const userDir = path.join(root, 'gallery', id);
    const bundledDir = path.join(HAKIMI_ASSETS_DIR, 'gallery', id);
    const imgPath = path.join(userDir, 'bg.jpg');
    const vidPath = path.join(userDir, 'bg.mp4');
    const bundledImg = path.join(bundledDir, 'bg.jpg');
    const bundledVid = path.join(bundledDir, 'bg.mp4');
    const previewPath = path.join(bundledDir, 'preview.jpg');

    const hasImage = fs.existsSync(imgPath) || fs.existsSync(bundledImg);
    const hasVideo = fs.existsSync(vidPath) || fs.existsSync(bundledVid);
    return {
      ...wp,
      hasPreview: fs.existsSync(previewPath),
      hasImage,
      hasVideo,
      installed: hasImage && hasVideo,
      imagePath: fs.existsSync(imgPath) ? imgPath : fs.existsSync(bundledImg) ? bundledImg : null,
      videoPath: fs.existsSync(vidPath) ? vidPath : fs.existsSync(bundledVid) ? bundledVid : null,
      previewPath: fs.existsSync(previewPath) ? previewPath : null,
    };
  });
  return {
    version: catalog.version,
    storageDir: root,
    wallpapers: items,
    progress: getHakimiDownloadProgress(),
  };
}

export async function downloadHakimiWallpaper({
  id,
  scope = 'full',
  storageDir,
  fetchImpl,
  onProgress,
} = {}) {
  const cleanId = String(id || '').trim();
  if (!SAFE_GALLERY_ID_RE.test(cleanId)) {
    throw new Error('invalid-wallpaper-id');
  }
  const catalog = loadHakimiGalleryCatalog();
  const entry = catalog.wallpapers.find((w) => w.id === cleanId);
  if (!entry) {
    throw new Error(`unknown-wallpaper-id:${cleanId}`);
  }

  const root = resolveDefaultStorageDir(storageDir);
  const targetDir = path.join(root, 'gallery', cleanId);
  fs.mkdirSync(targetDir, { recursive: true });

  const wantImage = scope === 'full' || scope === 'image';
  const wantVideo = scope === 'full' || scope === 'video';
  const emit = (patch) => {
    updateProgress(patch);
    try { onProgress?.(getHakimiDownloadProgress()); } catch {}
  };

  emit({
    active: true,
    kind: 'wallpaper',
    id: cleanId,
    stage: 'downloading',
    progressPct: 1,
    downloadedBytes: 0,
    totalBytes: 0,
    error: '',
  });

  const results = {};
  try {
    if (wantImage && entry.imageDownloadUrl) {
      results.image = await downloadFileAtomically({
        url: entry.imageDownloadUrl,
        destPath: path.join(targetDir, 'bg.jpg'),
        minBytes: IMG_MIN_BYTES,
        maxBytes: IMG_MAX_BYTES,
        requireFtyp: false,
        fetchImpl,
        onProgress: (p) => emit({
          stage: 'downloading-image',
          downloadedBytes: p.downloadedBytes,
          totalBytes: p.totalBytes,
          progressPct: wantVideo ? Math.round(p.progressPct * 0.2) : p.progressPct,
        }),
      });
    }
    if (wantVideo && entry.videoDownloadUrl) {
      results.video = await downloadFileAtomically({
        url: entry.videoDownloadUrl,
        destPath: path.join(targetDir, 'bg.mp4'),
        minBytes: VID_MIN_BYTES,
        maxBytes: VID_MAX_BYTES,
        requireFtyp: true,
        fetchImpl,
        onProgress: (p) => emit({
          stage: 'downloading-video',
          downloadedBytes: p.downloadedBytes,
          totalBytes: p.totalBytes,
          progressPct: wantImage ? 20 + Math.round(p.progressPct * 0.8) : p.progressPct,
        }),
      });
    }
    emit({ active: false, stage: 'done', progressPct: 100, error: '' });
    return { ok: true, id: cleanId, scope, results };
  } catch (err) {
    const msg = String(err?.message || err);
    emit({ active: false, stage: 'error', error: msg });
    throw err;
  }
}

/**
 * Resolves a Hakimi asset file across `plates`, `sounds`, `gallery`, and `sheets`.
 * Strictly enforces regex whitelists to prevent path traversal.
 * Checks `storageDir` first for downloaded assets, then falls back to bundled `assets/`.
 */
export function resolveHakimiAssetFile({ folder, file, storageDir } = {}) {
  const cleanFolder = String(folder || '').trim();
  const cleanFile = String(file || '').trim();
  if (!cleanFolder || !cleanFile || cleanFile.includes('..') || cleanFile.includes('\\')) {
    return null;
  }

  const root = resolveDefaultStorageDir(storageDir);
  let relParts = null;

  if (cleanFolder === 'plates') {
    if (!SAFE_PLATE_RE.test(cleanFile)) return null;
    relParts = ['plates', cleanFile];
  } else if (cleanFolder === 'sounds') {
    if (!SAFE_SOUND_RE.test(cleanFile)) return null;
    relParts = ['sounds', cleanFile];
  } else if (cleanFolder === 'sheets') {
    if (!SAFE_SHEET_RE.test(cleanFile)) return null;
    relParts = ['sheets', cleanFile];
  } else if (cleanFolder === 'gallery') {
    const parts = cleanFile.split('/').filter(Boolean);
    if (parts.length !== 2) return null;
    if (!SAFE_GALLERY_ID_RE.test(parts[0]) || !SAFE_GALLERY_FILE_RE.test(parts[1])) return null;
    relParts = ['gallery', parts[0], parts[1]];
  } else {
    return null;
  }

  const userCandidate = path.resolve(root, ...relParts);
  const userPrefix = path.resolve(root) + path.sep;
  if (userCandidate.startsWith(userPrefix) && fs.existsSync(userCandidate)) {
    try {
      if (fs.statSync(userCandidate).isFile()) return userCandidate;
    } catch {}
  }

  const bundledCandidate = path.resolve(HAKIMI_ASSETS_DIR, ...relParts);
  const bundledPrefix = path.resolve(HAKIMI_ASSETS_DIR) + path.sep;
  if (bundledCandidate.startsWith(bundledPrefix) && fs.existsSync(bundledCandidate)) {
    try {
      if (fs.statSync(bundledCandidate).isFile()) return bundledCandidate;
    } catch {}
  }

  return null;
}

function readBundledSheetsManifest() {
  try {
    if (!fs.existsSync(HAKIMI_SHEETS_MANIFEST_PATH)) return { clips: {} };
    return JSON.parse(fs.readFileSync(HAKIMI_SHEETS_MANIFEST_PATH, 'utf8'));
  } catch {
    return { clips: {} };
  }
}

export function buildDynamicHakimiSheetsManifest({ storageDir } = {}) {
  const root = resolveDefaultStorageDir(storageDir);
  const userSheetsDir = path.join(root, 'sheets');
  const bundledSheetsDir = path.join(HAKIMI_ASSETS_DIR, 'sheets');

  const base = readBundledSheetsManifest();
  const baseClips = base?.clips && typeof base.clips === 'object' ? base.clips : {};

  let expansionClips = {};
  const expManifestPath = path.join(userSheetsDir, 'expansion-manifest.json');
  if (fs.existsSync(expManifestPath)) {
    try {
      const exp = JSON.parse(fs.readFileSync(expManifestPath, 'utf8'));
      if (exp?.clips && typeof exp.clips === 'object') expansionClips = exp.clips;
    } catch {}
  }

  const diskFiles = new Set();
  for (const dir of [bundledSheetsDir, userSheetsDir]) {
    if (!fs.existsSync(dir)) continue;
    try {
      for (const name of fs.readdirSync(dir)) {
        if (PACK_WEBP_RE.test(name)) diskFiles.add(name);
      }
    } catch {}
  }

  const mergedCatalog = { ...baseClips, ...expansionClips };
  const totalCatalogCount = Object.keys(mergedCatalog).length;
  const availableClips = {};
  const clips = {};

  for (const [clipName, meta] of Object.entries(mergedCatalog)) {
    const files = Array.isArray(meta?.files) ? meta.files : [];
    const present = files.length > 0 && files.every((f) => diskFiles.has(f));
    clips[clipName] = { ...meta, installed: present };
    if (present) {
      availableClips[clipName] = { ...meta };
    }
  }

  // Include any extra whitelisted WebP clips present in storageDir/sheets not yet listed
  const groupedExtra = new Map();
  for (const fileName of diskFiles) {
    const m = fileName.match(PACK_WEBP_RE);
    if (!m) continue;
    const clipName = m[1];
    if (clips[clipName]) continue;
    if (!groupedExtra.has(clipName)) groupedExtra.set(clipName, []);
    groupedExtra.get(clipName).push(fileName);
  }
  for (const [clipName, files] of groupedExtra.entries()) {
    files.sort();
    const meta = { files, duration: 7.0, fps: 10.5, pack: 'ext106', installed: true };
    clips[clipName] = meta;
    availableClips[clipName] = meta;
  }

  const installedCount = Object.keys(availableClips).length;
  const extInstalledCount = Object.keys(availableClips).filter((k) => !CORE_16_SET.has(k)).length;
  const pack106Installed = extInstalledCount >= 50 || installedCount >= 80;

  return {
    layoutVersion: base.layoutVersion || 'wide-3x2-esrgan8',
    totalCatalogCount: Math.max(totalCatalogCount, Object.keys(clips).length),
    installedCount,
    pack106Installed,
    clips,
    availableClips,
  };
}

export function getHakimiPack106Status({ storageDir } = {}) {
  const dyn = buildDynamicHakimiSheetsManifest({ storageDir });
  return {
    downloadUrl: PACK106_DOWNLOAD_URL,
    totalCatalogCount: dyn.totalCatalogCount,
    installedCount: dyn.installedCount,
    pack106Installed: dyn.pack106Installed,
    progress: getHakimiDownloadProgress(),
  };
}

async function extractZipSafely(zipPath, extractDir) {
  fs.mkdirSync(extractDir, { recursive: true });
  if (process.platform === 'win32') {
    await execFileAsync(
      'powershell.exe',
      [
        '-NoProfile',
        '-NonInteractive',
        '-Command',
        'Expand-Archive -LiteralPath $env:HAKIMI_ZIP_SRC -DestinationPath $env:HAKIMI_ZIP_DST -Force',
      ],
      {
        windowsHide: true,
        timeout: 120000,
        env: {
          ...process.env,
          HAKIMI_ZIP_SRC: zipPath,
          HAKIMI_ZIP_DST: extractDir,
        },
      },
    );
    return;
  }
  try {
    await execFileAsync('unzip', ['-o', '-q', zipPath, '-d', extractDir], { timeout: 120000 });
  } catch {
    await execFileAsync('tar', ['-xf', zipPath, '-C', extractDir], { timeout: 120000 });
  }
}

function collectFilesRecursive(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectFilesRecursive(full, out);
    } else if (entry.isFile()) {
      out.push(full);
    }
  }
  return out;
}

export async function downloadHakimiPack106({
  storageDir,
  url = PACK106_DOWNLOAD_URL,
  fetchImpl,
  onProgress,
} = {}) {
  const root = resolveDefaultStorageDir(storageDir);
  const userSheetsDir = path.join(root, 'sheets');
  fs.mkdirSync(userSheetsDir, { recursive: true });

  const emit = (patch) => {
    updateProgress(patch);
    try { onProgress?.(getHakimiDownloadProgress()); } catch {}
  };

  emit({
    active: true,
    kind: 'pack106',
    id: 'pack106',
    stage: 'downloading',
    progressPct: 2,
    downloadedBytes: 0,
    totalBytes: 0,
    error: '',
  });

  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'hakimi-pack106-'));
  const zipDest = path.join(tmpRoot, 'pack106.zip');
  const extractDir = path.join(tmpRoot, 'extracted');

  try {
    const localZipCandidate =
      typeof url === 'string' && !/^https?:\/\//i.test(url) && fs.existsSync(url)
        ? path.resolve(url)
        : null;

    if (localZipCandidate) {
      fs.copyFileSync(localZipCandidate, zipDest);
      emit({ stage: 'extracting', progressPct: 60 });
    } else {
      await downloadFileAtomically({
        url,
        destPath: zipDest,
        minBytes: PACK_MIN_BYTES,
        maxBytes: PACK_MAX_BYTES,
        allowCustomUrl: Boolean(fetchImpl),
        fetchImpl,
        onProgress: (p) => emit({
          stage: 'downloading',
          downloadedBytes: p.downloadedBytes,
          totalBytes: p.totalBytes,
          progressPct: Math.min(75, Math.round(p.progressPct * 0.75)),
        }),
      });
      emit({ stage: 'extracting', progressPct: 80 });
    }

    await extractZipSafely(zipDest, extractDir);

    const extractedFiles = collectFilesRecursive(extractDir);
    let copied = 0;
    let skippedCore = 0;
    let skippedDisallowed = 0;

    for (const full of extractedFiles) {
      const base = path.basename(full);
      if (base === 'expansion-manifest.json') {
        fs.copyFileSync(full, path.join(userSheetsDir, base));
        copied++;
        continue;
      }
      const m = base.match(PACK_WEBP_RE);
      if (!m) {
        skippedDisallowed++;
        continue;
      }
      const clipName = m[1];
      if (CORE_16_SET.has(clipName)) {
        skippedCore++;
        continue;
      }
      fs.copyFileSync(full, path.join(userSheetsDir, base));
      copied++;
    }

    const status = getHakimiPack106Status({ storageDir: root });
    emit({ active: false, stage: 'installed', progressPct: 100, error: '' });
    return {
      ok: true,
      copied,
      skippedCore,
      skippedDisallowed,
      status,
    };
  } catch (err) {
    const msg = String(err?.message || err);
    emit({ active: false, stage: 'error', error: msg });
    throw err;
  } finally {
    try { fs.rmSync(tmpRoot, { recursive: true, force: true }); } catch {}
  }
}

function normalizeLocalTargetPath(rawTarget, platform = process.platform) {
  let s = String(rawTarget || '').trim();
  if (!s) return '';
  if (/[\x00-\x1f\x7f]/.test(s)) return '';

  if (/^file:\/\//i.test(s)) {
    try {
      const u = new URL(s);
      let p = decodeURIComponent(u.pathname || '');
      if (platform === 'win32' && /^\/[a-zA-Z]:/.test(p)) {
        p = p.slice(1);
      }
      s = p;
    } catch {
      return '';
    }
  } else if (/%[0-9a-fA-F]{2}/.test(s)) {
    try {
      s = decodeURIComponent(s);
    } catch {
      return '';
    }
  }

  if (/[\x00-\x1f\x7f]/.test(s)) return '';
  if (platform === 'win32') {
    return path.win32.normalize(s);
  }
  return path.posix.normalize(s);
}

/**
 * Safely checks, opens, or reveals a local file/folder in the OS file manager.
 * Uses `execFile` without shell. Rejects control characters and invalid paths.
 */
export async function revealLocalPathInFileManager({
  targetPath,
  action = 'reveal',
  platform = process.platform,
  dryRun = false,
} = {}) {
  const safeAction = action === 'open' || action === 'check' ? action : 'reveal';
  const normalized = normalizeLocalTargetPath(targetPath, platform);
  if (!normalized) {
    return { ok: false, exists: false, action: safeAction, error: 'invalid_path' };
  }

  let st = null;
  try {
    if (fs.existsSync(normalized)) {
      st = fs.statSync(normalized);
    }
  } catch {
    st = null;
  }

  if (!st) {
    return {
      ok: false,
      exists: false,
      action: safeAction,
      normalizedPath: normalized,
      error: 'not_found',
    };
  }

  const isDirectory = st.isDirectory();
  if (safeAction === 'check') {
    return {
      ok: true,
      exists: true,
      isDirectory,
      action: safeAction,
      normalizedPath: normalized,
    };
  }

  let command = '';
  let args = [];
  if (platform === 'darwin') {
    command = '/usr/bin/open';
    args = safeAction === 'reveal' ? ['-R', normalized] : [normalized];
  } else if (platform === 'win32') {
    const clean = /^[a-zA-Z]:\\$/.test(normalized)
      ? normalized
      : normalized.replace(/\\+$/, '');
    command = 'explorer.exe';
    args = safeAction === 'reveal' && !isDirectory ? [`/select,${clean}`] : [clean];
  } else {
    command = 'xdg-open';
    args = [safeAction === 'reveal' && !isDirectory ? path.dirname(normalized) : normalized];
  }

  if (dryRun) {
    return {
      ok: true,
      exists: true,
      isDirectory,
      dryRun: true,
      action: safeAction,
      normalizedPath: normalized,
      command,
      args,
    };
  }

  try {
    await new Promise((resolve) => {
      const child = execFile(command, args, { windowsHide: false }, () => resolve());
      child.on('error', () => resolve());
      // explorer.exe often returns non-zero immediately even on success; do not block long
      setTimeout(resolve, 250);
    });
    return {
      ok: true,
      exists: true,
      isDirectory,
      action: safeAction,
      normalizedPath: normalized,
      command,
      args,
    };
  } catch (err) {
    return {
      ok: false,
      exists: true,
      isDirectory,
      action: safeAction,
      normalizedPath: normalized,
      error: String(err?.message || err),
    };
  }
}
