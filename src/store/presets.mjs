// v5.0 Preset Export / Import & Security Sanitization (.dreamskin-preset.json, SPEC §2.5).
import { VERSION } from '../core/version.mjs';
import { DEFAULT_V5_GLOBAL, sanitizeConfig, sanitizeV5Store } from '../prism/shared/schema.mjs';

export const PRESET_SCHEMA_V5 = 'dreamskin-prism-preset/v5';

const LOCAL_ONLY_KEYS = new Set([
  'uploadDir',
  'cacheDir',
  'customFolders',
  'extractedAccent',
  'accentCache',
  'debugPort',
  'i18nOverrides',
  'sshHosts',
]);

const TRAVERSAL_RE = /(?:^|[\\/])\.\.(?:[\\/]|$)/;
const ABS_WIN_OR_UNC_RE = /^(?:[A-Za-z]:[\\/]|\\\\)/;

function isUnsafePathString(val) {
  if (typeof val !== 'string') return false;
  const s = val.trim();
  if (!s) return false;
  if (TRAVERSAL_RE.test(s)) return true;
  if (/^file:\/\//i.test(s)) return true;
  return false;
}

function scanObjectForUnsafePaths(obj, trail = '') {
  if (typeof obj === 'string') {
    if (isUnsafePathString(obj)) {
      throw new Error(`Unsafe preset path detected at ${trail || 'root'}: path traversal or file:// URL is forbidden`);
    }
    return;
  }
  if (Array.isArray(obj)) {
    obj.forEach((v, idx) => scanObjectForUnsafePaths(v, `${trail}[${idx}]`));
    return;
  }
  if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      scanObjectForUnsafePaths(v, trail ? `${trail}.${k}` : k);
    }
  }
}

const EXTERNAL_HTTP_RE = /^https?:\/\/(?!127\.0\.0\.1(?::\d+)?(?:\/|$)|localhost(?::\d+)?(?:\/|$))/i;

export function sanitizePresetConfigForDsh(rawConfig = {}) {
  const src = rawConfig && typeof rawConfig === 'object' ? rawConfig : {};
  const urlFields = [
    src.wallpaper,
    src.wallpaperUrl,
    src.mediaUrl,
    src.image,
    src.panelBgLight,
    src.panelBgDark,
    src.launchPanel?.wallpaper,
  ];
  for (const val of urlFields) {
    if (typeof val !== 'string') continue;
    const s = val.trim();
    if (EXTERNAL_HTTP_RE.test(s)) {
      throw new Error(`External HTTP(S) wallpaper URL is forbidden for DSH: ${s}`);
    }
  }
  const petImages = src.companions?.inputPetImages;
  if (Array.isArray(petImages)) {
    for (const img of petImages) {
      if (typeof img !== 'string') continue;
      const s = img.trim();
      if (EXTERNAL_HTTP_RE.test(s)) {
        throw new Error(`External HTTP(S) inputPetImages URL is forbidden for DSH: ${s}`);
      }
    }
  }
  return src;
}

export function stripSensitiveLocalFields(globalConfig = {}) {
  const clean = sanitizeConfig(globalConfig, DEFAULT_V5_GLOBAL);
  const out = {};
  for (const [k, v] of Object.entries(clean)) {
    if (LOCAL_ONLY_KEYS.has(k)) continue;
    out[k] = structuredClone(v);
  }
  if (out.companions && Array.isArray(out.companions.inputPetImages)) {
    out.companions.inputPetImages = out.companions.inputPetImages.filter(
      (p) =>
        typeof p === 'string' &&
        !ABS_WIN_OR_UNC_RE.test(p) &&
        !isUnsafePathString(p) &&
        !p.startsWith('/') &&
        !/^https?:\/\//i.test(p.trim()),
    );
  }
  if (out.launchPanel && typeof out.launchPanel.wallpaper === 'string') {
    const wp = out.launchPanel.wallpaper.trim();
    if (ABS_WIN_OR_UNC_RE.test(wp) || wp.startsWith('/')) {
      out.launchPanel.wallpaper = 'none';
    }
  }
  if (out.sqliteAnalytics && Array.isArray(out.sqliteAnalytics.sshHosts)) {
    out.sqliteAnalytics.sshHosts = [];
    out.sqliteAnalytics.sshRemote = false;
  }
  return out;
}

export function exportV5Preset(globalConfig = {}, { name = 'DreamSkin v5 Preset', author = '' } = {}) {
  const cleanName = String(name || 'DreamSkin v5 Preset').trim().slice(0, 80) || 'DreamSkin v5 Preset';
  const cleanAuthor = String(author || '').trim().slice(0, 80);
  return {
    schema: PRESET_SCHEMA_V5,
    exportedAt: new Date().toISOString(),
    appVersion: VERSION,
    meta: {
      name: cleanName,
      author: cleanAuthor,
      sanitized: true,
    },
    config: stripSensitiveLocalFields(globalConfig),
  };
}

export function importV5Preset(payload, baseGlobal = DEFAULT_V5_GLOBAL, { targetAppId = '' } = {}) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new Error('Invalid preset JSON payload');
  }
  if (payload.schema && payload.schema !== PRESET_SCHEMA_V5 && payload.format !== 'agy-wallpaper-prism-preset') {
    throw new Error(`Unsupported preset schema: ${payload.schema}`);
  }
  const rawConfig = payload.config && typeof payload.config === 'object'
    ? payload.config
    : payload.preset?.patch && typeof payload.preset.patch === 'object'
      ? payload.preset.patch
      : null;
  if (!rawConfig || Object.keys(rawConfig).length === 0) {
    throw new Error('Preset contains no valid configuration object');
  }

  scanObjectForUnsafePaths(rawConfig, 'config');
  if (targetAppId === 'dsh') {
    sanitizePresetConfigForDsh(rawConfig);
  }

  const sanitizedIncoming = stripSensitiveLocalFields(rawConfig);
  // Keep explicit user keys merged onto baseGlobal and validated through sanitizeV5Store
  const merged = sanitizeConfig({ ...sanitizedIncoming }, baseGlobal);
  const storeVerified = sanitizeV5Store({ version: 5, global: merged });

  const metaIn = payload.meta && typeof payload.meta === 'object' ? payload.meta : {};
  return {
    ok: true,
    schema: PRESET_SCHEMA_V5,
    meta: {
      name: String(metaIn.name || payload.preset?.name || 'Imported Preset').trim().slice(0, 80) || 'Imported Preset',
      author: String(metaIn.author || '').trim().slice(0, 80),
      sanitized: true,
    },
    config: storeVerified.global,
  };
}
