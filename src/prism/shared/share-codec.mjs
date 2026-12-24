// DreamSkin Prism v5 — Zero-Dependency Isomorphic Share Code (DS5-1-...) & RFC 2083 PNG tEXt Recipe Codec
// 100% Browser + Node isomorphic: uses only standard JS, Uint8Array, DataView, TextEncoder, TextDecoder.
// Zero `node:*` imports, zero network/storage access, strict privacy stripping & CRC-32 tamper protection.

export const PNG_RECIPE_KEYWORD = 'DreamSkin-Prism-v5';
export const SHARE_CODE_PREFIX = 'DS5';
export const SHARE_CODE_VERSION = 1;

const MAX_INPUT_TEXT_LENGTH = 16384;
const MAX_SHARE_CODE_LENGTH = 4096;
const MAX_DECODED_JSON_BYTES = 3072;
const MAX_PNG_BYTES = 64 * 1024 * 1024;
const MAX_PNG_CHUNKS = 65536;

const PNG_SIGNATURE = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const TEXT_CHUNK_TYPE = new Uint8Array([0x74, 0x45, 0x58, 0x74]); // 'tEXt'
const IEND_EXPECTED_CRC = 0xae426082;

const FORBIDDEN_PROTO_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

// ---------------------------------------------------------------------------
// Canonical Whitelists & Defaults (synchronized with v5 schema & contracts)
// ---------------------------------------------------------------------------

const SKIN_MODES = Object.freeze(['optical', 'wallpaper', 'hybrid', 'codex-minimal', 'rhine-lab', 'art-canvas']);
const THEME_MODES = Object.freeze(['auto', 'dark', 'light']);
const COLOR_SCHEME_IDS = Object.freeze([
  'prism-default',
  'warm-carbon',
  'catppuccin',
  'nord',
  'rose-pine',
  'tokyo-night',
  'gruvbox',
  'host-native',
  'codex',
  'codex-pure-white',
  'codex-light',
  'codex-dark',
  'daylight-crystal',
  'warm-alabaster',
  'rhine-warm',
  'rhine-dark',
]);
const ACCENT_MODES = Object.freeze([
  'dynamic',
  'palette',
  'cobalt',
  'iris',
  'amber',
  'emerald',
  'rose',
  'mono',
  'custom',
]);
const SCENE_PRESETS = Object.freeze(['crystal', 'islands', 'focus', 'eco', 'custom']);
const LAYOUT_MODES = Object.freeze(['islands', 'flush']);
const CORNER_STYLES = Object.freeze(['sharp', 'balanced', 'soft']);
const BORDER_MODES = Object.freeze(['on', 'subtle', 'off']);
const LIGHT_PRESETS = Object.freeze(['crystal', 'alabaster', 'codex']);
const DARK_AURA_STYLES = Object.freeze(['prism', 'codex', 'minimal']);
const USER_BUBBLE_STYLES = Object.freeze(['classic', 'prism', 'aura', 'crystal', 'tinted', 'capsule-accent']);
const RIM_TONES = Object.freeze(['follow', 'cobalt', 'iris', 'amber', 'mono']);
const MOTION_TIERS = Object.freeze(['off', 'subtle', 'standard', 'ultra']);
const VIVIDNESS_LEVELS = Object.freeze(['soft', 'balanced', 'vivid']);
const FONT_STYLES = Object.freeze(['modern', 'editorial', 'mono']);
const TEXT_STYLES = Object.freeze(['stylized', 'crisp', 'minimal']);
const CODE_FONTS = Object.freeze(['default', 'jetbrains', 'cascadia', 'sfmono']);
const DENSITIES = Object.freeze(['compact', 'standard', 'spacious']);
const SCRIM_CURVES = Object.freeze(['linear', 'bezier-13stop']);
const CODE_READABILITY_MODES = Object.freeze(['translucent', 'frosted', 'solid']);
const FILTER_PRESETS = Object.freeze([
  'none',
  'vivid',
  'warm',
  'cool',
  'grayscale',
  'sepia',
  'contrast',
  'darken',
  'brighten',
]);

const LIQUID_GLASS_MATERIALS = Object.freeze(['classic-frost', 'liquid-glass', 'clear-lens']);
const CORNER_SHAPES = Object.freeze(['round', 'squircle']);
const PRESS_STRETCHES = Object.freeze(['normal', 'none']);
const REFRACTION_MODES = Object.freeze(['auto', 'on', 'off']);

const RHINE_ACCENTS = Object.freeze(['rhine', 'life', 'ocean', 'crimson', 'custom']);
const RHINE_BASES = Object.freeze(['warm', 'neutral', 'official']);
const RHINE_CHAT_BACKGROUNDS = Object.freeze([
  'grid',
  'diagonal',
  'horizon',
  'lone-trail',
  'prism',
  'plain',
  'random',
  'off',
]);

const ART_CHAT_BACKDROPS = Object.freeze(['off', 'blur', 'edge', 'immersed']);
const ART_QUALITIES = Object.freeze(['low', 'medium', 'high', 'ultra']);
const ART_RESOLUTIONS = Object.freeze(['low', 'medium', 'high', 'native']);

const MODULE_KEYS = Object.freeze([
  'wallpaperLayer',
  'glassLayer',
  'opticalPalette',
  'opticalFacet',
  'rippleField',
  'microMotion',
  'pixelCompanion',
  'telemetryCapsules',
  'effortAndPicker',
  'timelineAndBubbles',
  'launchPanel',
  'workbenchSuite',
]);

const MODE_PRESET_MODULES = Object.freeze({
  optical: Object.freeze({
    wallpaperLayer: false,
    glassLayer: false,
    opticalPalette: true,
    opticalFacet: true,
    rippleField: true,
    microMotion: true,
    pixelCompanion: true,
    telemetryCapsules: true,
    effortAndPicker: true,
    timelineAndBubbles: false,
    launchPanel: false,
    workbenchSuite: true,
  }),
  wallpaper: Object.freeze({
    wallpaperLayer: true,
    glassLayer: true,
    opticalPalette: true,
    opticalFacet: false,
    rippleField: false,
    microMotion: false,
    pixelCompanion: false,
    telemetryCapsules: true,
    effortAndPicker: true,
    timelineAndBubbles: false,
    launchPanel: false,
    workbenchSuite: true,
  }),
  hybrid: Object.freeze({
    wallpaperLayer: true,
    glassLayer: true,
    opticalPalette: true,
    opticalFacet: true,
    rippleField: false,
    microMotion: true,
    pixelCompanion: true,
    telemetryCapsules: true,
    effortAndPicker: true,
    timelineAndBubbles: true,
    launchPanel: true,
    workbenchSuite: true,
  }),
  'codex-minimal': Object.freeze({
    wallpaperLayer: false,
    glassLayer: false,
    opticalPalette: true,
    opticalFacet: false,
    rippleField: false,
    microMotion: false,
    pixelCompanion: false,
    telemetryCapsules: true,
    effortAndPicker: true,
    timelineAndBubbles: false,
    launchPanel: false,
    workbenchSuite: true,
  }),
  'rhine-lab': Object.freeze({
    wallpaperLayer: false,
    glassLayer: false,
    opticalPalette: true,
    opticalFacet: false,
    rippleField: false,
    microMotion: true,
    pixelCompanion: false,
    telemetryCapsules: true,
    effortAndPicker: true,
    timelineAndBubbles: false,
    launchPanel: false,
    workbenchSuite: true,
  }),
  'art-canvas': Object.freeze({
    wallpaperLayer: false,
    glassLayer: false,
    opticalPalette: true,
    opticalFacet: false,
    rippleField: false,
    microMotion: true,
    pixelCompanion: false,
    telemetryCapsules: true,
    effortAndPicker: true,
    timelineAndBubbles: false,
    launchPanel: false,
    workbenchSuite: true,
  }),
});

const DEFAULT_LIQUID_GLASS = Object.freeze({
  glassMaterial: 'liquid-glass',
  tint: 'rgba(255, 255, 255, 0.18)',
  blur: 18,
  bend: 0.45,
  depth: 0.35,
  dispersion: 0.35,
  zoom: 1.0,
  rimShine: 0.72,
  cornerShape: 'squircle',
  pressStretch: 'normal',
  refraction: 'auto',
});

const DEFAULT_RHINE_APPEARANCE = Object.freeze({
  enabled: false,
  accent: 'rhine',
  accentColor: '#e46f24',
  base: 'warm',
  chatBackground: 'grid',
  uiDetails: true,
  clickReticle: true,
});

const DEFAULT_ART_SCENE = Object.freeze({
  enabled: false,
  themeId: 'washi',
  chatBackdrop: 'edge',
  dynamic: true,
  interactive: true,
  quality: 'high',
  resolution: 'high',
  cleanChat: true,
  veilOpacity: 0.78,
});

const DEFAULT_AUTOPILOT = Object.freeze({
  enabled: true,
  focusOnDiff: true,
  focusOnTerminal: true,
  circadianShift: false,
  batterySaver: true,
  focusVeilBoost: 0.34,
});

const DEFAULT_CODE_HARMONY = Object.freeze({
  enabled: true,
  strength: 0.72,
  minCodeLc: 75,
  minCommentLc: 58,
  terminalHarmony: true,
  cvdSafeDiff: true,
});

const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const SAFE_CSS_COLOR_RE = /^(?:#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})|rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)|auto|transparent)$/;
const SAFE_COLOR_TOKEN_RE = /^(?:#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})|[a-z][a-z0-9-]{0,23})$/i;
const ART_THEME_ID_RE = /^[a-z0-9][a-z0-9_-]{0,47}$/;

const UTF8_ENCODER = new TextEncoder();
const UTF8_DECODER = new TextDecoder('utf-8', { fatal: true });

// ---------------------------------------------------------------------------
// IEEE 802.3 CRC-32 (Standard Ethernet & RFC 2083 PNG CRC-32)
// ---------------------------------------------------------------------------

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[n] = c >>> 0;
  }
  return table;
})();

export function computeCrc32(bytes, seed = 0xffffffff) {
  let crc = seed >>> 0;
  for (let i = 0; i < bytes.length; i += 1) {
    crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function updateCrc32(crc, bytes) {
  let c = crc >>> 0;
  for (let i = 0; i < bytes.length; i += 1) {
    c = CRC32_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return c >>> 0;
}

function crc32Hex8(asciiStr) {
  const bytes = UTF8_ENCODER.encode(asciiStr);
  return computeCrc32(bytes).toString(16).padStart(8, '0');
}

// ---------------------------------------------------------------------------
// Pure Isomorphic Base64URL (RFC 4648 §5, no padding, strict canonical decode)
// ---------------------------------------------------------------------------

const B64URL_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const B64URL_DECODE_TABLE = (() => {
  const table = new Int16Array(128).fill(-1);
  for (let i = 0; i < B64URL_ALPHABET.length; i += 1) {
    table[B64URL_ALPHABET.charCodeAt(i)] = i;
  }
  return table;
})();

function bytesToBase64Url(bytes) {
  let out = '';
  const len = bytes.length;
  let i = 0;
  while (i + 2 < len) {
    const n = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
    out += B64URL_ALPHABET[(n >>> 18) & 63];
    out += B64URL_ALPHABET[(n >>> 12) & 63];
    out += B64URL_ALPHABET[(n >>> 6) & 63];
    out += B64URL_ALPHABET[n & 63];
    i += 3;
  }
  const rem = len - i;
  if (rem === 1) {
    const n = bytes[i];
    out += B64URL_ALPHABET[(n >>> 2) & 63];
    out += B64URL_ALPHABET[(n << 4) & 63];
  } else if (rem === 2) {
    const n = (bytes[i] << 8) | bytes[i + 1];
    out += B64URL_ALPHABET[(n >>> 10) & 63];
    out += B64URL_ALPHABET[(n >>> 4) & 63];
    out += B64URL_ALPHABET[(n << 2) & 63];
  }
  return out;
}

function base64UrlToBytes(str) {
  if (typeof str !== 'string' || str.length === 0) {
    return { ok: false, error: '分享口令载荷为空' };
  }
  const len = str.length;
  const rem = len % 4;
  if (rem === 1) {
    return { ok: false, error: '分享口令 Base64URL 长度非法' };
  }
  const outLen = Math.floor(len / 4) * 3 + (rem === 2 ? 1 : rem === 3 ? 2 : 0);
  const out = new Uint8Array(outLen);
  let outIdx = 0;
  let i = 0;

  while (i + 3 < len) {
    const c0 = str.charCodeAt(i);
    const c1 = str.charCodeAt(i + 1);
    const c2 = str.charCodeAt(i + 2);
    const c3 = str.charCodeAt(i + 3);
    if (c0 >= 128 || c1 >= 128 || c2 >= 128 || c3 >= 128) {
      return { ok: false, error: '分享口令包含非法非 ASCII 字符' };
    }
    const v0 = B64URL_DECODE_TABLE[c0];
    const v1 = B64URL_DECODE_TABLE[c1];
    const v2 = B64URL_DECODE_TABLE[c2];
    const v3 = B64URL_DECODE_TABLE[c3];
    if (v0 < 0 || v1 < 0 || v2 < 0 || v3 < 0) {
      return { ok: false, error: '分享口令包含非法 Base64URL 字符' };
    }
    const n = (v0 << 18) | (v1 << 12) | (v2 << 6) | v3;
    out[outIdx++] = (n >>> 16) & 0xff;
    out[outIdx++] = (n >>> 8) & 0xff;
    out[outIdx++] = n & 0xff;
    i += 4;
  }

  if (rem === 2) {
    const c0 = str.charCodeAt(i);
    const c1 = str.charCodeAt(i + 1);
    if (c0 >= 128 || c1 >= 128) return { ok: false, error: '分享口令包含非法字符' };
    const v0 = B64URL_DECODE_TABLE[c0];
    const v1 = B64URL_DECODE_TABLE[c1];
    if (v0 < 0 || v1 < 0) return { ok: false, error: '分享口令包含非法 Base64URL 字符' };
    if ((v1 & 0x0f) !== 0) return { ok: false, error: '分享口令尾部填充位异常' };
    out[outIdx++] = ((v0 << 2) | (v1 >>> 4)) & 0xff;
  } else if (rem === 3) {
    const c0 = str.charCodeAt(i);
    const c1 = str.charCodeAt(i + 1);
    const c2 = str.charCodeAt(i + 2);
    if (c0 >= 128 || c1 >= 128 || c2 >= 128) return { ok: false, error: '分享口令包含非法字符' };
    const v0 = B64URL_DECODE_TABLE[c0];
    const v1 = B64URL_DECODE_TABLE[c1];
    const v2 = B64URL_DECODE_TABLE[c2];
    if (v0 < 0 || v1 < 0 || v2 < 0) return { ok: false, error: '分享口令包含非法 Base64URL 字符' };
    if ((v2 & 0x03) !== 0) return { ok: false, error: '分享口令尾部填充位异常' };
    out[outIdx++] = ((v0 << 2) | (v1 >>> 4)) & 0xff;
    out[outIdx++] = (((v1 & 0x0f) << 4) | (v2 >>> 2)) & 0xff;
  }

  return { ok: true, bytes: out };
}

// ---------------------------------------------------------------------------
// Sanitization & Mode-Aware Default Baselines
// ---------------------------------------------------------------------------

function isPlainObject(v) {
  return Boolean(v && typeof v === 'object' && !Array.isArray(v));
}

function pickOne(v, list, fb) {
  if (typeof v !== 'string') return fb;
  const s = v.trim().toLowerCase();
  return list.includes(s) ? s : fb;
}

function pickBool(v, fb) {
  if (typeof v === 'boolean') return v;
  return fb;
}

function pickNum(v, fb, lo, hi, decimals = 2) {
  if (typeof v !== 'number' || !Number.isFinite(v)) return fb;
  const clamped = Math.min(hi, Math.max(lo, v));
  const factor = 10 ** decimals;
  return Math.round(clamped * factor) / factor;
}

function pickHexColor(v, fb) {
  if (typeof v !== 'string') return fb;
  const s = v.trim();
  return HEX_COLOR_RE.test(s) ? s : fb;
}

function pickCssColor(v, fb) {
  if (typeof v !== 'string') return fb;
  const s = v.trim();
  return SAFE_CSS_COLOR_RE.test(s) ? s : fb;
}

function pickColorToken(v, fb) {
  if (typeof v !== 'string') return fb;
  const s = v.trim();
  return SAFE_COLOR_TOKEN_RE.test(s) ? s : fb;
}

function cleanSafeText(v, maxLen) {
  if (typeof v !== 'string') return '';
  return v
    .replace(/[\u0000-\u001f\u007f<>]/g, '')
    .trim()
    .slice(0, maxLen);
}

function getModeBaseline(skinMode) {
  const mode = SKIN_MODES.includes(skinMode) ? skinMode : 'hybrid';
  const presetMods = MODE_PRESET_MODULES[mode];
  return {
    skinMode: mode,
    themeMode: 'auto',
    colorScheme: 'prism-default',
    accentMode: 'dynamic',
    customAccent: '#669DF6',
    wallTintMix: 0.06,
    preset: 'islands',
    layoutMode: 'islands',
    islandGap: 8,
    workspacePad: 8,
    cornerStyle: 'balanced',
    borders: 'on',
    shadows: true,
    codexNativeGeometry: mode === 'codex-minimal',
    lightPreset: 'crystal',
    darkAuraStyle: 'prism',
    userBubbleStyle: 'classic',
    bubbleThemeColor: 'blue',
    customBubbleColorEnabled: false,
    prismaticCoat: false,
    rimTone: 'follow',
    motionTier: 'ultra',
    ambientIntensity: 1,
    vividness: 'balanced',
    fontStyle: 'modern',
    textStyle: 'stylized',
    codeFont: 'default',
    codeLigatures: false,
    sidebarCompact: false,
    density: 'compact',
    scrimCurve: 'bezier-13stop',
    blueNoiseGrain: true,
    apcaTargetLc: 85,
    glassSurfaces: mode === 'wallpaper' || mode === 'hybrid',
    glassOpacity: 0.6,
    glassBlur: 8,
    glassFidelity: 92,
    chatGlassFidelity: 90,
    codeReadabilityMode: 'translucent',
    contrastFloor: true,
    floaterSolidBase: true,
    scrimOpacity: 0.14,
    vignette: true,
    grainAlpha: 0.022,
    filterPreset: 'none',
    modules: { ...presetMods },
    appearance: {
      liquidGlass: { ...DEFAULT_LIQUID_GLASS },
    },
    rhine: {
      ...DEFAULT_RHINE_APPEARANCE,
      enabled: mode === 'rhine-lab',
    },
    artScene: {
      ...DEFAULT_ART_SCENE,
      enabled: mode === 'art-canvas',
    },
    autopilot: { ...DEFAULT_AUTOPILOT },
    codeHarmony: { ...DEFAULT_CODE_HARMONY },
  };
}

function packModulesBitmask(modulesObj) {
  let mask = 0;
  for (let i = 0; i < MODULE_KEYS.length; i += 1) {
    if (modulesObj[MODULE_KEYS[i]]) {
      mask |= 1 << i;
    }
  }
  return mask;
}

function unpackModulesBitmask(mask) {
  const out = {};
  for (let i = 0; i < MODULE_KEYS.length; i += 1) {
    out[MODULE_KEYS[i]] = Boolean((mask >>> i) & 1);
  }
  return out;
}

function sanitizeShareMeta(rawMeta) {
  if (!isPlainObject(rawMeta)) return {};
  const out = {};
  const title = cleanSafeText(rawMeta.title, 48);
  if (title) out.title = title;
  const name = cleanSafeText(rawMeta.name, 48);
  if (name) out.name = name;
  const author = cleanSafeText(rawMeta.author, 32);
  if (author) out.author = author;
  const note = cleanSafeText(rawMeta.note, 120);
  if (note) out.note = note;
  if (Array.isArray(rawMeta.tags)) {
    const tags = [];
    for (const t of rawMeta.tags.slice(0, 6)) {
      const cleaned = cleanSafeText(t, 24);
      if (cleaned && !tags.includes(cleaned)) tags.push(cleaned);
    }
    if (tags.length > 0) out.tags = tags;
  }
  if (typeof rawMeta.createdAt === 'string') {
    const ts = cleanSafeText(rawMeta.createdAt, 32);
    if (ts) out.createdAt = ts;
  } else if (typeof rawMeta.createdAt === 'number' && Number.isFinite(rawMeta.createdAt) && rawMeta.createdAt > 0) {
    out.createdAt = Math.trunc(rawMeta.createdAt);
  }
  return out;
}

/**
 * Extract a clean, portable aesthetic recipe from any DreamSkin Prism v5 config.
 * Automatically strips all local paths (wallpaperPath, customDir, uploadDir, cacheDir, customFolders, etc.),
 * device/host identifiers, and personal identity fields (rhine.identity, rhine.identityName, rhine.identityId)
 * unless `meta.includeIdentity === true`.
 */
export function extractShareableRecipe(config = {}, meta = {}) {
  const src = isPlainObject(config) ? config : {};
  const includeIdentity = Boolean(isPlainObject(meta) && meta.includeIdentity === true);

  const skinMode = pickOne(src.skinMode, SKIN_MODES, 'hybrid');
  const base = getModeBaseline(skinMode);

  const srcModules = isPlainObject(src.modules) ? src.modules : {};
  const modules = {};
  for (const key of MODULE_KEYS) {
    modules[key] = key in srcModules
      ? pickBool(srcModules[key], base.modules[key])
      : base.modules[key];
  }

  const rawLg = isPlainObject(src.appearance?.liquidGlass)
    ? src.appearance.liquidGlass
    : (isPlainObject(src.liquidGlass) ? src.liquidGlass : {});
  const liquidGlass = {
    glassMaterial: pickOne(rawLg.glassMaterial, LIQUID_GLASS_MATERIALS, base.appearance.liquidGlass.glassMaterial),
    tint: pickCssColor(rawLg.tint, base.appearance.liquidGlass.tint),
    blur: pickNum(rawLg.blur, base.appearance.liquidGlass.blur, 0, 48, 0),
    bend: pickNum(rawLg.bend, base.appearance.liquidGlass.bend, -1, 1, 3),
    depth: pickNum(rawLg.depth, base.appearance.liquidGlass.depth, 0, 1, 3),
    dispersion: pickNum(rawLg.dispersion, base.appearance.liquidGlass.dispersion, 0, 1, 3),
    zoom: pickNum(rawLg.zoom, base.appearance.liquidGlass.zoom, 0.8, 1.5, 3),
    rimShine: pickNum(rawLg.rimShine, base.appearance.liquidGlass.rimShine, 0, 1, 3),
    cornerShape: pickOne(rawLg.cornerShape, CORNER_SHAPES, base.appearance.liquidGlass.cornerShape),
    pressStretch: pickOne(rawLg.pressStretch, PRESS_STRETCHES, base.appearance.liquidGlass.pressStretch),
    refraction: pickOne(rawLg.refraction, REFRACTION_MODES, base.appearance.liquidGlass.refraction),
  };

  const rawRh = isPlainObject(src.rhine) ? src.rhine : {};
  const rhine = {
    enabled: pickBool(rawRh.enabled, base.rhine.enabled),
    accent: pickOne(rawRh.accent, RHINE_ACCENTS, base.rhine.accent),
    accentColor: pickHexColor(rawRh.accentColor, base.rhine.accentColor),
    base: pickOne(rawRh.base, RHINE_BASES, base.rhine.base),
    chatBackground: pickOne(rawRh.chatBackground, RHINE_CHAT_BACKGROUNDS, base.rhine.chatBackground),
    uiDetails: pickBool(rawRh.uiDetails, base.rhine.uiDetails),
    clickReticle: pickBool(rawRh.clickReticle, base.rhine.clickReticle),
  };
  if (includeIdentity) {
    const idName = cleanSafeText(rawRh.identityName, 36);
    if (idName) rhine.identityName = idName;
    const identity = cleanSafeText(rawRh.identity, 36);
    if (identity) rhine.identity = identity;
    const idCode = cleanSafeText(rawRh.identityId, 24);
    if (idCode) rhine.identityId = idCode;
  }

  const rawArt = isPlainObject(src.artScene) ? src.artScene : {};
  const rawThemeId = typeof rawArt.themeId === 'string' ? rawArt.themeId.trim().toLowerCase() : '';
  const artScene = {
    enabled: pickBool(rawArt.enabled, base.artScene.enabled),
    themeId: ART_THEME_ID_RE.test(rawThemeId) ? rawThemeId : base.artScene.themeId,
    chatBackdrop: pickOne(rawArt.chatBackdrop, ART_CHAT_BACKDROPS, base.artScene.chatBackdrop),
    dynamic: pickBool(rawArt.dynamic, base.artScene.dynamic),
    interactive: pickBool(rawArt.interactive, base.artScene.interactive),
    quality: pickOne(rawArt.quality, ART_QUALITIES, base.artScene.quality),
    resolution: pickOne(rawArt.resolution, ART_RESOLUTIONS, base.artScene.resolution),
    cleanChat: pickBool(rawArt.cleanChat, base.artScene.cleanChat),
    veilOpacity: pickNum(rawArt.veilOpacity, base.artScene.veilOpacity, 0.32, 0.96, 2),
  };

  const rawAp = isPlainObject(src.autopilot) ? src.autopilot : {};
  const autopilot = {
    enabled: pickBool(rawAp.enabled, base.autopilot.enabled),
    focusOnDiff: pickBool(rawAp.focusOnDiff, base.autopilot.focusOnDiff),
    focusOnTerminal: pickBool(rawAp.focusOnTerminal, base.autopilot.focusOnTerminal),
    circadianShift: pickBool(rawAp.circadianShift, base.autopilot.circadianShift),
    batterySaver: pickBool(rawAp.batterySaver, base.autopilot.batterySaver),
    focusVeilBoost: pickNum(rawAp.focusVeilBoost, base.autopilot.focusVeilBoost, 0, 0.8, 2),
  };

  const rawCh = isPlainObject(src.codeHarmony) ? src.codeHarmony : {};
  const codeHarmony = {
    enabled: pickBool(rawCh.enabled, base.codeHarmony.enabled),
    strength: pickNum(rawCh.strength, base.codeHarmony.strength, 0, 1, 2),
    minCodeLc: pickNum(rawCh.minCodeLc, base.codeHarmony.minCodeLc, 45, 106, 0),
    minCommentLc: pickNum(rawCh.minCommentLc, base.codeHarmony.minCommentLc, 30, 90, 0),
    terminalHarmony: pickBool(rawCh.terminalHarmony, base.codeHarmony.terminalHarmony),
    cvdSafeDiff: pickBool(rawCh.cvdSafeDiff, base.codeHarmony.cvdSafeDiff),
  };

  return {
    skinMode,
    themeMode: pickOne(src.themeMode, THEME_MODES, base.themeMode),
    colorScheme: pickOne(src.colorScheme, COLOR_SCHEME_IDS, base.colorScheme),
    accentMode: pickOne(src.accentMode, ACCENT_MODES, base.accentMode),
    customAccent: pickHexColor(src.customAccent, base.customAccent),
    wallTintMix: pickNum(src.wallTintMix, base.wallTintMix, 0, 0.18, 3),
    preset: pickOne(src.preset, SCENE_PRESETS, base.preset),
    layoutMode: pickOne(src.layoutMode, LAYOUT_MODES, base.layoutMode),
    islandGap: pickNum(src.islandGap, base.islandGap, 0, 20, 0),
    workspacePad: pickNum(src.workspacePad, base.workspacePad, 0, 20, 0),
    cornerStyle: pickOne(src.cornerStyle, CORNER_STYLES, base.cornerStyle),
    borders: pickOne(src.borders, BORDER_MODES, base.borders),
    shadows: pickBool(src.shadows, base.shadows),
    codexNativeGeometry: pickBool(src.codexNativeGeometry, base.codexNativeGeometry),
    lightPreset: pickOne(src.lightPreset, LIGHT_PRESETS, base.lightPreset),
    darkAuraStyle: pickOne(src.darkAuraStyle, DARK_AURA_STYLES, base.darkAuraStyle),
    userBubbleStyle: pickOne(src.userBubbleStyle, USER_BUBBLE_STYLES, base.userBubbleStyle),
    bubbleThemeColor: pickColorToken(src.bubbleThemeColor, base.bubbleThemeColor),
    customBubbleColorEnabled: pickBool(src.customBubbleColorEnabled, base.customBubbleColorEnabled),
    prismaticCoat: pickBool(src.prismaticCoat, base.prismaticCoat),
    rimTone: pickOne(src.rimTone, RIM_TONES, base.rimTone),
    motionTier: pickOne(src.motionTier, MOTION_TIERS, base.motionTier),
    ambientIntensity: pickNum(src.ambientIntensity, base.ambientIntensity, 0, 1, 2),
    vividness: pickOne(src.vividness, VIVIDNESS_LEVELS, base.vividness),
    fontStyle: pickOne(src.fontStyle, FONT_STYLES, base.fontStyle),
    textStyle: pickOne(src.textStyle, TEXT_STYLES, base.textStyle),
    codeFont: pickOne(src.codeFont, CODE_FONTS, base.codeFont),
    codeLigatures: pickBool(src.codeLigatures, base.codeLigatures),
    sidebarCompact: pickBool(src.sidebarCompact, base.sidebarCompact),
    density: pickOne(src.density, DENSITIES, base.density),
    scrimCurve: pickOne(src.scrimCurve, SCRIM_CURVES, base.scrimCurve),
    blueNoiseGrain: pickBool(src.blueNoiseGrain, base.blueNoiseGrain),
    apcaTargetLc: pickNum(src.apcaTargetLc, base.apcaTargetLc, 30, 106, 0),
    glassSurfaces: pickBool(src.glassSurfaces, base.glassSurfaces),
    glassOpacity: pickNum(src.glassOpacity, base.glassOpacity, 0.15, 0.98, 3),
    glassBlur: pickNum(src.glassBlur, base.glassBlur, 0, 48, 0),
    glassFidelity: pickNum(src.glassFidelity, base.glassFidelity, 0, 100, 0),
    chatGlassFidelity: pickNum(src.chatGlassFidelity, base.chatGlassFidelity, 0, 100, 0),
    codeReadabilityMode: pickOne(src.codeReadabilityMode, CODE_READABILITY_MODES, base.codeReadabilityMode),
    contrastFloor: pickBool(src.contrastFloor, base.contrastFloor),
    floaterSolidBase: pickBool(src.floaterSolidBase, base.floaterSolidBase),
    scrimOpacity: pickNum(src.scrimOpacity, base.scrimOpacity, 0, 0.92, 3),
    vignette: pickBool(src.vignette, base.vignette),
    grainAlpha: pickNum(src.grainAlpha, base.grainAlpha, 0, 0.15, 4),
    filterPreset: pickOne(src.filterPreset, FILTER_PRESETS, base.filterPreset),
    modules,
    appearance: {
      liquidGlass,
    },
    rhine,
    artScene,
    autopilot,
    codeHarmony,
  };
}

// ---------------------------------------------------------------------------
// Compact Short-Key Wire Codec (Delta-encoded against mode baseline)
// ---------------------------------------------------------------------------

const TOP_FIELD_SPECS = Object.freeze([
  { prop: 'themeMode', wire: 'tm', kind: 'enum', list: THEME_MODES },
  { prop: 'colorScheme', wire: 'cs', kind: 'enum', list: COLOR_SCHEME_IDS },
  { prop: 'accentMode', wire: 'am', kind: 'enum', list: ACCENT_MODES },
  { prop: 'customAccent', wire: 'ca', kind: 'hex' },
  { prop: 'wallTintMix', wire: 'wt', kind: 'num', lo: 0, hi: 0.18, dec: 3 },
  { prop: 'preset', wire: 'pr', kind: 'enum', list: SCENE_PRESETS },
  { prop: 'layoutMode', wire: 'lm', kind: 'enum', list: LAYOUT_MODES },
  { prop: 'islandGap', wire: 'ig', kind: 'num', lo: 0, hi: 20, dec: 0 },
  { prop: 'workspacePad', wire: 'wp', kind: 'num', lo: 0, hi: 20, dec: 0 },
  { prop: 'cornerStyle', wire: 'cn', kind: 'enum', list: CORNER_STYLES },
  { prop: 'borders', wire: 'bd', kind: 'enum', list: BORDER_MODES },
  { prop: 'shadows', wire: 'sh', kind: 'bool' },
  { prop: 'codexNativeGeometry', wire: 'cg', kind: 'bool' },
  { prop: 'lightPreset', wire: 'lp', kind: 'enum', list: LIGHT_PRESETS },
  { prop: 'darkAuraStyle', wire: 'da', kind: 'enum', list: DARK_AURA_STYLES },
  { prop: 'userBubbleStyle', wire: 'ub', kind: 'enum', list: USER_BUBBLE_STYLES },
  { prop: 'bubbleThemeColor', wire: 'bc', kind: 'colorToken' },
  { prop: 'customBubbleColorEnabled', wire: 'be', kind: 'bool' },
  { prop: 'prismaticCoat', wire: 'pc', kind: 'bool' },
  { prop: 'rimTone', wire: 'rt', kind: 'enum', list: RIM_TONES },
  { prop: 'motionTier', wire: 'mt', kind: 'enum', list: MOTION_TIERS },
  { prop: 'ambientIntensity', wire: 'ai', kind: 'num', lo: 0, hi: 1, dec: 2 },
  { prop: 'vividness', wire: 'vv', kind: 'enum', list: VIVIDNESS_LEVELS },
  { prop: 'fontStyle', wire: 'fs', kind: 'enum', list: FONT_STYLES },
  { prop: 'textStyle', wire: 'ts', kind: 'enum', list: TEXT_STYLES },
  { prop: 'codeFont', wire: 'cf', kind: 'enum', list: CODE_FONTS },
  { prop: 'codeLigatures', wire: 'cl', kind: 'bool' },
  { prop: 'sidebarCompact', wire: 'sc', kind: 'bool' },
  { prop: 'density', wire: 'dn', kind: 'enum', list: DENSITIES },
  { prop: 'scrimCurve', wire: 'cv', kind: 'enum', list: SCRIM_CURVES },
  { prop: 'blueNoiseGrain', wire: 'bn', kind: 'bool' },
  { prop: 'apcaTargetLc', wire: 'lc', kind: 'num', lo: 30, hi: 106, dec: 0 },
  { prop: 'glassSurfaces', wire: 'gs', kind: 'bool' },
  { prop: 'glassOpacity', wire: 'go', kind: 'num', lo: 0.15, hi: 0.98, dec: 3 },
  { prop: 'glassBlur', wire: 'gb', kind: 'num', lo: 0, hi: 48, dec: 0 },
  { prop: 'glassFidelity', wire: 'gf', kind: 'num', lo: 0, hi: 100, dec: 0 },
  { prop: 'chatGlassFidelity', wire: 'cgf', kind: 'num', lo: 0, hi: 100, dec: 0 },
  { prop: 'codeReadabilityMode', wire: 'cr', kind: 'enum', list: CODE_READABILITY_MODES },
  { prop: 'contrastFloor', wire: 'fl', kind: 'bool' },
  { prop: 'floaterSolidBase', wire: 'fb', kind: 'bool' },
  { prop: 'scrimOpacity', wire: 'so', kind: 'num', lo: 0, hi: 0.92, dec: 3 },
  { prop: 'vignette', wire: 'vg', kind: 'bool' },
  { prop: 'grainAlpha', wire: 'ga', kind: 'num', lo: 0, hi: 0.15, dec: 4 },
  { prop: 'filterPreset', wire: 'fp', kind: 'enum', list: FILTER_PRESETS },
]);

const LG_FIELD_SPECS = Object.freeze([
  { prop: 'glassMaterial', wire: 'gm', kind: 'enum', list: LIQUID_GLASS_MATERIALS },
  { prop: 'tint', wire: 't', kind: 'cssColor' },
  { prop: 'blur', wire: 'b', kind: 'num', lo: 0, hi: 48, dec: 0 },
  { prop: 'bend', wire: 'bn', kind: 'num', lo: -1, hi: 1, dec: 3 },
  { prop: 'depth', wire: 'd', kind: 'num', lo: 0, hi: 1, dec: 3 },
  { prop: 'dispersion', wire: 'ds', kind: 'num', lo: 0, hi: 1, dec: 3 },
  { prop: 'zoom', wire: 'z', kind: 'num', lo: 0.8, hi: 1.5, dec: 3 },
  { prop: 'rimShine', wire: 'rs', kind: 'num', lo: 0, hi: 1, dec: 3 },
  { prop: 'cornerShape', wire: 'cs', kind: 'enum', list: CORNER_SHAPES },
  { prop: 'pressStretch', wire: 'ps', kind: 'enum', list: PRESS_STRETCHES },
  { prop: 'refraction', wire: 'rf', kind: 'enum', list: REFRACTION_MODES },
]);

const RHINE_FIELD_SPECS = Object.freeze([
  { prop: 'enabled', wire: 'e', kind: 'bool' },
  { prop: 'accent', wire: 'a', kind: 'enum', list: RHINE_ACCENTS },
  { prop: 'accentColor', wire: 'ac', kind: 'hex' },
  { prop: 'base', wire: 'b', kind: 'enum', list: RHINE_BASES },
  { prop: 'chatBackground', wire: 'cb', kind: 'enum', list: RHINE_CHAT_BACKGROUNDS },
  { prop: 'uiDetails', wire: 'ud', kind: 'bool' },
  { prop: 'clickReticle', wire: 'cr', kind: 'bool' },
  { prop: 'identity', wire: 'id', kind: 'text', maxLen: 36, optional: true },
  { prop: 'identityName', wire: 'in', kind: 'text', maxLen: 36, optional: true },
  { prop: 'identityId', wire: 'ii', kind: 'text', maxLen: 24, optional: true },
]);

const ART_FIELD_SPECS = Object.freeze([
  { prop: 'enabled', wire: 'e', kind: 'bool' },
  { prop: 'themeId', wire: 't', kind: 'artThemeId' },
  { prop: 'chatBackdrop', wire: 'cb', kind: 'enum', list: ART_CHAT_BACKDROPS },
  { prop: 'dynamic', wire: 'd', kind: 'bool' },
  { prop: 'interactive', wire: 'i', kind: 'bool' },
  { prop: 'quality', wire: 'q', kind: 'enum', list: ART_QUALITIES },
  { prop: 'resolution', wire: 'r', kind: 'enum', list: ART_RESOLUTIONS },
  { prop: 'cleanChat', wire: 'cc', kind: 'bool' },
  { prop: 'veilOpacity', wire: 'v', kind: 'num', lo: 0.32, hi: 0.96, dec: 2 },
]);

const AUTOPILOT_FIELD_SPECS = Object.freeze([
  { prop: 'enabled', wire: 'e', kind: 'bool' },
  { prop: 'focusOnDiff', wire: 'fd', kind: 'bool' },
  { prop: 'focusOnTerminal', wire: 'ft', kind: 'bool' },
  { prop: 'circadianShift', wire: 'cs', kind: 'bool' },
  { prop: 'batterySaver', wire: 'bs', kind: 'bool' },
  { prop: 'focusVeilBoost', wire: 'vb', kind: 'num', lo: 0, hi: 0.8, dec: 2 },
]);

const CODE_HARMONY_FIELD_SPECS = Object.freeze([
  { prop: 'enabled', wire: 'e', kind: 'bool' },
  { prop: 'strength', wire: 's', kind: 'num', lo: 0, hi: 1, dec: 2 },
  { prop: 'minCodeLc', wire: 'cl', kind: 'num', lo: 45, hi: 106, dec: 0 },
  { prop: 'minCommentLc', wire: 'ml', kind: 'num', lo: 30, hi: 90, dec: 0 },
  { prop: 'terminalHarmony', wire: 'th', kind: 'bool' },
  { prop: 'cvdSafeDiff', wire: 'cd', kind: 'bool' },
]);

const META_WIRE_KEYS = Object.freeze({
  title: 't',
  name: 'n',
  author: 'a',
  note: 'd',
  tags: 'g',
  createdAt: 'c',
});

function encodeSpecValue(spec, value) {
  if (spec.kind === 'enum') return spec.list.indexOf(value);
  if (spec.kind === 'bool') return value ? 1 : 0;
  return value;
}

function decodeSpecValueStrict(spec, raw, fieldLabel) {
  if (spec.kind === 'enum') {
    if (typeof raw === 'number' && Number.isInteger(raw) && raw >= 0 && raw < spec.list.length) {
      return { ok: true, value: spec.list[raw] };
    }
    if (typeof raw === 'string' && spec.list.includes(raw)) {
      return { ok: true, value: raw };
    }
    return { ok: false, error: `字段 ${fieldLabel} 的枚举值非法` };
  }
  if (spec.kind === 'bool') {
    if (raw === 1 || raw === true) return { ok: true, value: true };
    if (raw === 0 || raw === false) return { ok: true, value: false };
    return { ok: false, error: `字段 ${fieldLabel} 必须为布尔值` };
  }
  if (spec.kind === 'num') {
    if (typeof raw !== 'number' || !Number.isFinite(raw)) {
      return { ok: false, error: `字段 ${fieldLabel} 必须为有效数字` };
    }
    if (raw < spec.lo || raw > spec.hi) {
      return { ok: false, error: `字段 ${fieldLabel} 超出允许范围 [${spec.lo}, ${spec.hi}]` };
    }
    const factor = 10 ** spec.dec;
    return { ok: true, value: Math.round(raw * factor) / factor };
  }
  if (spec.kind === 'hex') {
    if (typeof raw !== 'string' || !HEX_COLOR_RE.test(raw)) {
      return { ok: false, error: `字段 ${fieldLabel} 不是合法的十六进制色值` };
    }
    return { ok: true, value: raw };
  }
  if (spec.kind === 'cssColor') {
    if (typeof raw !== 'string' || !SAFE_CSS_COLOR_RE.test(raw)) {
      return { ok: false, error: `字段 ${fieldLabel} 不是合法的 CSS 颜色值` };
    }
    return { ok: true, value: raw };
  }
  if (spec.kind === 'colorToken') {
    if (typeof raw !== 'string' || !SAFE_COLOR_TOKEN_RE.test(raw)) {
      return { ok: false, error: `字段 ${fieldLabel} 不是合法的颜色标识` };
    }
    return { ok: true, value: raw };
  }
  if (spec.kind === 'artThemeId') {
    if (typeof raw !== 'string' || !ART_THEME_ID_RE.test(raw)) {
      return { ok: false, error: `字段 ${fieldLabel} 的艺术画境 ID 非法` };
    }
    return { ok: true, value: raw };
  }
  if (spec.kind === 'text') {
    if (typeof raw !== 'string') {
      return { ok: false, error: `字段 ${fieldLabel} 必须为字符串` };
    }
    const cleaned = cleanSafeText(raw, spec.maxLen);
    if (!cleaned || cleaned.length !== raw.trim().length) {
      return { ok: false, error: `字段 ${fieldLabel} 文本内容非法或超长` };
    }
    return { ok: true, value: cleaned };
  }
  return { ok: false, error: `字段 ${fieldLabel} 规范未知` };
}

function encodeGroupDelta(specs, current, baseline) {
  const delta = {};
  let hasAny = false;
  for (const spec of specs) {
    if (spec.optional) {
      if (current[spec.prop] !== undefined) {
        delta[spec.wire] = encodeSpecValue(spec, current[spec.prop]);
        hasAny = true;
      }
      continue;
    }
    if (current[spec.prop] !== baseline[spec.prop]) {
      delta[spec.wire] = encodeSpecValue(spec, current[spec.prop]);
      hasAny = true;
    }
  }
  return hasAny ? delta : null;
}

function decodeGroupDeltaStrict(specs, wireObj, targetObj, groupName) {
  if (!isPlainObject(wireObj)) {
    return { ok: false, error: `配置分组 ${groupName} 必须为对象` };
  }
  const byWire = new Map(specs.map((s) => [s.wire, s]));
  for (const key of Object.keys(wireObj)) {
    if (FORBIDDEN_PROTO_KEYS.has(key) || !byWire.has(key)) {
      return { ok: false, error: `配置分组 ${groupName} 包含未授权字段 ${key}` };
    }
    const spec = byWire.get(key);
    const decoded = decodeSpecValueStrict(spec, wireObj[key], `${groupName}.${spec.prop}`);
    if (!decoded.ok) return decoded;
    targetObj[spec.prop] = decoded.value;
  }
  return { ok: true };
}

function encodeMetaWire(cleanMeta) {
  const out = {};
  let hasAny = false;
  for (const [prop, wire] of Object.entries(META_WIRE_KEYS)) {
    if (cleanMeta[prop] !== undefined) {
      out[wire] = cleanMeta[prop];
      hasAny = true;
    }
  }
  return hasAny ? out : null;
}

function decodeStrictMetaText(raw, maxLen, fieldName) {
  if (typeof raw !== 'string') {
    return { ok: false, error: `元信息 ${fieldName} 必须为字符串` };
  }
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > maxLen) {
    return { ok: false, error: `元信息 ${fieldName} 不能为空或超过 ${maxLen} 字符` };
  }
  const cleaned = cleanSafeText(trimmed, maxLen);
  if (!cleaned || cleaned.length !== trimmed.length) {
    return { ok: false, error: `元信息 ${fieldName} 包含非法控制字符或尖括号` };
  }
  return { ok: true, value: cleaned };
}

function decodeMetaWireStrict(wireMeta) {
  if (!isPlainObject(wireMeta)) {
    return { ok: false, error: '元信息字段 meta 必须为对象' };
  }
  const allowed = new Set(Object.values(META_WIRE_KEYS));
  for (const key of Object.keys(wireMeta)) {
    if (FORBIDDEN_PROTO_KEYS.has(key) || !allowed.has(key)) {
      return { ok: false, error: `元信息包含未授权字段 ${key}` };
    }
  }
  const out = {};
  if ('t' in wireMeta) {
    const r = decodeStrictMetaText(wireMeta.t, 48, 'title');
    if (!r.ok) return r;
    out.title = r.value;
  }
  if ('n' in wireMeta) {
    const r = decodeStrictMetaText(wireMeta.n, 48, 'name');
    if (!r.ok) return r;
    out.name = r.value;
  }
  if ('a' in wireMeta) {
    const r = decodeStrictMetaText(wireMeta.a, 32, 'author');
    if (!r.ok) return r;
    out.author = r.value;
  }
  if ('d' in wireMeta) {
    const r = decodeStrictMetaText(wireMeta.d, 120, 'note');
    if (!r.ok) return r;
    out.note = r.value;
  }
  if ('g' in wireMeta) {
    if (!Array.isArray(wireMeta.g) || wireMeta.g.length > 6) return { ok: false, error: '元信息 tags 非法' };
    const tags = [];
    for (const item of wireMeta.g) {
      const r = decodeStrictMetaText(item, 24, 'tags');
      if (!r.ok) return r;
      tags.push(r.value);
    }
    if (tags.length > 0) out.tags = tags;
  }
  if ('c' in wireMeta) {
    if (typeof wireMeta.c === 'string') {
      const r = decodeStrictMetaText(wireMeta.c, 32, 'createdAt');
      if (!r.ok) return r;
      out.createdAt = r.value;
    } else if (typeof wireMeta.c === 'number' && Number.isFinite(wireMeta.c) && wireMeta.c > 0) {
      out.createdAt = Math.trunc(wireMeta.c);
    } else {
      return { ok: false, error: '元信息 createdAt 类型非法' };
    }
  }
  return { ok: true, meta: out };
}

/**
 * Encode a DreamSkin Prism v5 config (and optional metadata) into a compact,
 * CRC-32-verified share code: `DS5-1-<compactBase64Url>-<crc32Hex8>`.
 */
export function encodeShareCode(config = {}, meta = {}) {
  const recipe = extractShareableRecipe(config, meta);
  const baseline = getModeBaseline(recipe.skinMode);

  const wire = {
    m: SKIN_MODES.indexOf(recipe.skinMode),
  };

  for (const spec of TOP_FIELD_SPECS) {
    if (recipe[spec.prop] !== baseline[spec.prop]) {
      wire[spec.wire] = encodeSpecValue(spec, recipe[spec.prop]);
    }
  }

  const modMask = packModulesBitmask(recipe.modules);
  const baseModMask = packModulesBitmask(baseline.modules);
  if (modMask !== baseModMask) {
    wire.md = modMask;
  }

  const lgDelta = encodeGroupDelta(LG_FIELD_SPECS, recipe.appearance.liquidGlass, baseline.appearance.liquidGlass);
  if (lgDelta) wire.lg = lgDelta;

  const rhDelta = encodeGroupDelta(RHINE_FIELD_SPECS, recipe.rhine, baseline.rhine);
  if (rhDelta) wire.rh = rhDelta;

  const artDelta = encodeGroupDelta(ART_FIELD_SPECS, recipe.artScene, baseline.artScene);
  if (artDelta) wire.ar = artDelta;

  const apDelta = encodeGroupDelta(AUTOPILOT_FIELD_SPECS, recipe.autopilot, baseline.autopilot);
  if (apDelta) wire.ap = apDelta;

  const chDelta = encodeGroupDelta(CODE_HARMONY_FIELD_SPECS, recipe.codeHarmony, baseline.codeHarmony);
  if (chDelta) wire.ch = chDelta;

  const cleanMeta = sanitizeShareMeta(meta);
  const metaWire = encodeMetaWire(cleanMeta);
  if (metaWire) wire._ = metaWire;

  const jsonBytes = UTF8_ENCODER.encode(JSON.stringify(wire));
  const payloadB64 = bytesToBase64Url(jsonBytes);
  const body = `${SHARE_CODE_PREFIX}-${SHARE_CODE_VERSION}-${payloadB64}`;
  const crc = crc32Hex8(body);
  return `${body}-${crc}`;
}

function extractShareCodeToken(rawText) {
  const trimmed = rawText.trim();
  if (!trimmed) return { ok: false, error: '分享口令为空，请粘贴 DS5-1-... 口令' };

  // Direct standalone token (no whitespace) — validate as-is so single-char tampering is caught explicitly.
  if (trimmed.startsWith(`${SHARE_CODE_PREFIX}-`) && !/\s/.test(trimmed)) {
    return { ok: true, token: trimmed };
  }

  // Extract canonical DS5 code embedded inside chat sentences, Chinese text, markdown backticks, or punctuation.
  const exactMatch = trimmed.match(/(?:^|[^A-Za-z0-9_-])(DS5-(\d+)-([A-Za-z0-9_-]+)-([0-9a-f]{8}))(?=$|[^A-Za-z0-9_])/);
  if (exactMatch) {
    return { ok: true, token: exactMatch[1] };
  }

  // Fallback: locate a malformed/tampered DS5-... candidate inside text to produce a precise error message.
  const looseMatch = trimmed.match(/(?:^|[^A-Za-z0-9_-])(DS5-[^\s"'`<>，。！？、；：（）【】《》]+)/);
  if (looseMatch) {
    return { ok: true, token: looseMatch[1] };
  }

  return { ok: false, error: '未识别到有效的 DS5-1-... 分享口令' };
}

/**
 * Decode and strictly validate a `DS5-1-...` share code (including codes embedded in chat messages).
 * Never throws; returns `{ ok, recipe, meta, code, error? }`.
 */
export function decodeShareCode(codeText = '') {
  if (typeof codeText !== 'string') {
    return { ok: false, recipe: null, meta: null, code: '', error: '分享口令必须为字符串' };
  }
  if (codeText.length > MAX_INPUT_TEXT_LENGTH) {
    return { ok: false, recipe: null, meta: null, code: '', error: '输入内容过长，超出安全解析上限' };
  }

  const extracted = extractShareCodeToken(codeText);
  if (!extracted.ok) {
    return { ok: false, recipe: null, meta: null, code: '', error: extracted.error };
  }

  const token = extracted.token;
  if (token.length > MAX_SHARE_CODE_LENGTH) {
    return { ok: false, recipe: null, meta: null, code: '', error: '分享口令长度超限，已拒绝解析' };
  }

  const firstDash = token.indexOf('-');
  const secondDash = firstDash >= 0 ? token.indexOf('-', firstDash + 1) : -1;
  const lastDash = token.lastIndexOf('-');
  if (firstDash !== 3 || secondDash <= firstDash + 1 || lastDash <= secondDash + 1) {
    return { ok: false, recipe: null, meta: null, code: token, error: '分享口令格式错误，正确格式为 DS5-1-<载荷>-<8位校验码>' };
  }

  const prefix = token.slice(0, firstDash);
  const versionStr = token.slice(firstDash + 1, secondDash);
  const payloadB64 = token.slice(secondDash + 1, lastDash);
  const crcHex = token.slice(lastDash + 1);

  if (prefix !== SHARE_CODE_PREFIX) {
    return { ok: false, recipe: null, meta: null, code: token, error: '分享口令前缀无效，仅支持 DS5 口令' };
  }
  if (versionStr !== String(SHARE_CODE_VERSION)) {
    return { ok: false, recipe: null, meta: null, code: token, error: `不支持的分享口令版本：v${versionStr}（当前支持 v${SHARE_CODE_VERSION}）` };
  }
  if (!/^[0-9a-f]{8}$/.test(crcHex)) {
    return { ok: false, recipe: null, meta: null, code: token, error: '分享口令尾部 8 位校验码格式无效，可能已被截断或篡改' };
  }

  const body = `${prefix}-${versionStr}-${payloadB64}`;
  const expectedCrc = crc32Hex8(body);
  if (crcHex !== expectedCrc) {
    return { ok: false, recipe: null, meta: null, code: token, error: '分享口令 CRC-32 校验失败，口令可能被篡改或复制不完整' };
  }

  const b64Res = base64UrlToBytes(payloadB64);
  if (!b64Res.ok) {
    return { ok: false, recipe: null, meta: null, code: token, error: b64Res.error };
  }
  if (b64Res.bytes.length > MAX_DECODED_JSON_BYTES) {
    return { ok: false, recipe: null, meta: null, code: token, error: '分享口令解码体过大，已拦截' };
  }

  let jsonStr;
  try {
    jsonStr = UTF8_DECODER.decode(b64Res.bytes);
  } catch {
    return { ok: false, recipe: null, meta: null, code: token, error: '分享口令 UTF-8 解码失败' };
  }

  let wire;
  try {
    wire = JSON.parse(jsonStr);
  } catch {
    return { ok: false, recipe: null, meta: null, code: token, error: '分享口令 JSON 结构损坏' };
  }

  if (!isPlainObject(wire)) {
    return { ok: false, recipe: null, meta: null, code: token, error: '分享口令载荷必须为 JSON 对象' };
  }

  if (!('m' in wire)) {
    return { ok: false, recipe: null, meta: null, code: token, error: '分享口令缺少必需的 skinMode (m) 字段' };
  }
  const modeRes = decodeSpecValueStrict(
    { prop: 'skinMode', kind: 'enum', list: SKIN_MODES },
    wire.m,
    'skinMode',
  );
  if (!modeRes.ok) {
    return { ok: false, recipe: null, meta: null, code: token, error: modeRes.error };
  }

  const recipe = getModeBaseline(modeRes.value);
  const topByWire = new Map(TOP_FIELD_SPECS.map((s) => [s.wire, s]));
  const specialTopKeys = new Set(['m', 'md', 'lg', 'rh', 'ar', 'ap', 'ch', '_']);

  for (const key of Object.keys(wire)) {
    if (FORBIDDEN_PROTO_KEYS.has(key)) {
      return { ok: false, recipe: null, meta: null, code: token, error: `分享口令包含危险键名 ${key}` };
    }
    if (specialTopKeys.has(key)) continue;
    if (!topByWire.has(key)) {
      return { ok: false, recipe: null, meta: null, code: token, error: `分享口令包含未授权或未知字段 ${key}` };
    }
    const spec = topByWire.get(key);
    const decoded = decodeSpecValueStrict(spec, wire[key], spec.prop);
    if (!decoded.ok) {
      return { ok: false, recipe: null, meta: null, code: token, error: decoded.error };
    }
    recipe[spec.prop] = decoded.value;
  }

  if ('md' in wire) {
    const mask = wire.md;
    const maxMask = (1 << MODULE_KEYS.length) - 1;
    if (typeof mask !== 'number' || !Number.isInteger(mask) || mask < 0 || mask > maxMask) {
      return { ok: false, recipe: null, meta: null, code: token, error: '模块位掩码 modules (md) 值非法' };
    }
    recipe.modules = unpackModulesBitmask(mask);
  }

  if ('lg' in wire) {
    const res = decodeGroupDeltaStrict(LG_FIELD_SPECS, wire.lg, recipe.appearance.liquidGlass, 'appearance.liquidGlass');
    if (!res.ok) return { ok: false, recipe: null, meta: null, code: token, error: res.error };
  }
  if ('rh' in wire) {
    const res = decodeGroupDeltaStrict(RHINE_FIELD_SPECS, wire.rh, recipe.rhine, 'rhine');
    if (!res.ok) return { ok: false, recipe: null, meta: null, code: token, error: res.error };
  }
  if ('ar' in wire) {
    const res = decodeGroupDeltaStrict(ART_FIELD_SPECS, wire.ar, recipe.artScene, 'artScene');
    if (!res.ok) return { ok: false, recipe: null, meta: null, code: token, error: res.error };
  }
  if ('ap' in wire) {
    const res = decodeGroupDeltaStrict(AUTOPILOT_FIELD_SPECS, wire.ap, recipe.autopilot, 'autopilot');
    if (!res.ok) return { ok: false, recipe: null, meta: null, code: token, error: res.error };
  }
  if ('ch' in wire) {
    const res = decodeGroupDeltaStrict(CODE_HARMONY_FIELD_SPECS, wire.ch, recipe.codeHarmony, 'codeHarmony');
    if (!res.ok) return { ok: false, recipe: null, meta: null, code: token, error: res.error };
  }

  let metaOut = {};
  if ('_' in wire) {
    const metaRes = decodeMetaWireStrict(wire._);
    if (!metaRes.ok) {
      return { ok: false, recipe: null, meta: null, code: token, error: metaRes.error };
    }
    metaOut = metaRes.meta;
  }

  return {
    ok: true,
    recipe,
    meta: metaOut,
    code: token,
  };
}

// ---------------------------------------------------------------------------
// RFC 2083 PNG Byte-Level Parser, tEXt Chunk Builder & Idempotent Codec
// ---------------------------------------------------------------------------

function normalizeBinaryInput(input) {
  if (input instanceof Uint8Array) {
    // Use exact view (works for both Uint8Array and Node Buffer without importing node:buffer).
    return new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
  }
  if (input instanceof ArrayBuffer) {
    return new Uint8Array(input);
  }
  if (ArrayBuffer.isView(input)) {
    return new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
  }
  return null;
}

function hasPngSignature(bytes) {
  if (bytes.length < 8) return false;
  for (let i = 0; i < 8; i += 1) {
    if (bytes[i] !== PNG_SIGNATURE[i]) return false;
  }
  return true;
}

function isAsciiLetter(b) {
  return (b >= 0x41 && b <= 0x5a) || (b >= 0x61 && b <= 0x7a);
}

function readChunkTypeAscii(bytes, offset) {
  const b0 = bytes[offset];
  const b1 = bytes[offset + 1];
  const b2 = bytes[offset + 2];
  const b3 = bytes[offset + 3];
  if (!isAsciiLetter(b0) || !isAsciiLetter(b1) || !isAsciiLetter(b2) || !isAsciiLetter(b3)) {
    return null;
  }
  return String.fromCharCode(b0, b1, b2, b3);
}

function parsePngChunks(bytes) {
  if (!bytes || bytes.length === 0) {
    return { ok: false, error: 'PNG 数据为空' };
  }
  if (bytes.length > MAX_PNG_BYTES) {
    return { ok: false, error: 'PNG 文件过大，超出安全解析上限' };
  }
  if (!hasPngSignature(bytes)) {
    return { ok: false, error: '不是有效的 PNG 文件（8 字节文件头魔数不匹配）' };
  }
  if (bytes.length < 33) {
    return { ok: false, error: 'PNG 文件过短，疑似已截断' };
  }

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const chunks = [];
  let offset = 8;
  let sawIend = false;

  while (offset < bytes.length) {
    if (chunks.length >= MAX_PNG_CHUNKS) {
      return { ok: false, error: 'PNG 数据块数量异常超限' };
    }
    if (bytes.length - offset < 12) {
      return { ok: false, error: 'PNG 数据块头部截断，文件不完整' };
    }

    const length = view.getUint32(offset, false);
    if (length > 0x7fffffff) {
      return { ok: false, error: 'PNG 数据块长度超过 RFC 2083 上限（2^31 - 1）' };
    }
    if (length > bytes.length - offset - 12) {
      return { ok: false, error: 'PNG 数据块长度越界，文件已截断或畸形' };
    }

    const type = readChunkTypeAscii(bytes, offset + 4);
    if (!type) {
      return { ok: false, error: 'PNG 数据块类型包含非法非 ASCII 字母字节' };
    }

    const dataStart = offset + 8;
    const dataEnd = dataStart + length;
    const storedCrc = view.getUint32(dataEnd, false);
    const totalEnd = dataEnd + 4;

    if (chunks.length === 0) {
      if (type !== 'IHDR' || length !== 13) {
        return { ok: false, error: 'PNG 首块必须为 13 字节的 IHDR 数据块' };
      }
    }

    chunks.push({
      type,
      length,
      start: offset,
      dataStart,
      dataEnd,
      end: totalEnd,
      storedCrc,
    });

    offset = totalEnd;

    if (type === 'IEND') {
      if (length !== 0) {
        return { ok: false, error: 'PNG 结束块 IEND 长度必须为 0' };
      }
      if (storedCrc !== IEND_EXPECTED_CRC) {
        return { ok: false, error: 'PNG 结束块 IEND 的 CRC-32 校验失败' };
      }
      sawIend = true;
      break;
    }
  }

  if (!sawIend) {
    return { ok: false, error: 'PNG 文件缺少结束块 IEND，疑似已截断' };
  }

  return { ok: true, chunks };
}

function getTextChunkKeyword(bytes, chunk) {
  if (chunk.type !== 'tEXt') return null;
  let nulIdx = -1;
  const limit = Math.min(chunk.dataEnd, chunk.dataStart + 80);
  for (let i = chunk.dataStart; i < limit; i += 1) {
    if (bytes[i] === 0) {
      nulIdx = i;
      break;
    }
  }
  if (nulIdx <= chunk.dataStart) return null;
  let kw = '';
  for (let i = chunk.dataStart; i < nulIdx; i += 1) {
    kw += String.fromCharCode(bytes[i]);
  }
  return { keyword: kw, textStart: nulIdx + 1 };
}

function buildPngTextChunk(keyword, text) {
  const kwBytes = UTF8_ENCODER.encode(keyword);
  const textBytes = UTF8_ENCODER.encode(text);
  const dataLen = kwBytes.length + 1 + textBytes.length;

  const chunk = new Uint8Array(12 + dataLen);
  const view = new DataView(chunk.buffer);

  // Length (4B big-endian)
  view.setUint32(0, dataLen, false);
  // Type ('tEXt', 4B ASCII)
  chunk.set(TEXT_CHUNK_TYPE, 4);
  // Data: keyword + NUL(0x00) + text
  chunk.set(kwBytes, 8);
  chunk[8 + kwBytes.length] = 0x00;
  chunk.set(textBytes, 8 + kwBytes.length + 1);

  // CRC-32 over Type + Data
  const crc = computeCrc32(chunk.subarray(4, 8 + dataLen));
  view.setUint32(8 + dataLen, crc, false);

  return chunk;
}

/**
 * Embed a `DS5-1-...` share code into a PNG image as an RFC 2083 `tEXt` chunk
 * with keyword `DreamSkin-Prism-v5`, inserted immediately before `IEND`.
 * Idempotent: any existing `DreamSkin-Prism-v5` `tEXt` chunk is stripped before writing.
 */
export function embedShareCodeInPng(pngBytes, shareCode) {
  const bytes = normalizeBinaryInput(pngBytes);
  if (!bytes) {
    throw new Error('输入必须为 Uint8Array 或 ArrayBuffer 类型的 PNG 字节流');
  }

  const decoded = decodeShareCode(shareCode);
  if (!decoded.ok) {
    throw new Error(`无法写入无效的分享口令：${decoded.error}`);
  }

  const parsed = parsePngChunks(bytes);
  if (!parsed.ok) {
    throw new Error(`无法写入 PNG：${parsed.error}`);
  }

  const keptChunks = [];
  let iendChunk = null;
  for (const chunk of parsed.chunks) {
    if (chunk.type === 'IEND') {
      iendChunk = chunk;
      break;
    }
    if (chunk.type === 'tEXt') {
      const info = getTextChunkKeyword(bytes, chunk);
      if (info && info.keyword === PNG_RECIPE_KEYWORD) {
        // Idempotent overwrite: drop previous DreamSkin-Prism-v5 chunk
        continue;
      }
    }
    keptChunks.push(chunk);
  }

  const newTextChunk = buildPngTextChunk(PNG_RECIPE_KEYWORD, decoded.code);

  let totalLength = 8 + newTextChunk.length + (iendChunk.end - iendChunk.start);
  for (const c of keptChunks) {
    totalLength += c.end - c.start;
  }

  const out = new Uint8Array(totalLength);
  let cursor = 0;
  out.set(PNG_SIGNATURE, cursor);
  cursor += 8;

  for (const c of keptChunks) {
    out.set(bytes.subarray(c.start, c.end), cursor);
    cursor += c.end - c.start;
  }

  out.set(newTextChunk, cursor);
  cursor += newTextChunk.length;

  out.set(bytes.subarray(iendChunk.start, iendChunk.end), cursor);
  return out;
}

/**
 * Extract and verify a `DS5-1-...` recipe from a PNG image's `DreamSkin-Prism-v5` `tEXt` chunk.
 * Strictly defensive against truncated, malformed, or non-PNG inputs; never throws uncaught exceptions.
 */
export function extractShareCodeFromPng(pngBytes) {
  try {
    const bytes = normalizeBinaryInput(pngBytes);
    if (!bytes) {
      return {
        ok: false,
        shareCode: '',
        recipe: null,
        meta: null,
        error: '输入不是有效的二进制 PNG 字节流',
      };
    }

    const parsed = parsePngChunks(bytes);
    if (!parsed.ok) {
      return {
        ok: false,
        shareCode: '',
        recipe: null,
        meta: null,
        error: parsed.error,
      };
    }

    for (const chunk of parsed.chunks) {
      if (chunk.type !== 'tEXt') continue;
      const info = getTextChunkKeyword(bytes, chunk);
      if (!info || info.keyword !== PNG_RECIPE_KEYWORD) continue;

      // Verify IEEE 802.3 CRC-32 of this tEXt chunk (Type + Data)
      const typeAndData = bytes.subarray(chunk.start + 4, chunk.dataEnd);
      const computedCrc = (updateCrc32(0xffffffff, typeAndData) ^ 0xffffffff) >>> 0;
      if (computedCrc !== chunk.storedCrc) {
        return {
          ok: false,
          shareCode: '',
          recipe: null,
          meta: null,
          error: 'PNG 隐写配置块 CRC-32 校验失败，图片数据可能已损坏或被篡改',
        };
      }

      const rawTextBytes = bytes.subarray(info.textStart, chunk.dataEnd);
      if (rawTextBytes.length > MAX_SHARE_CODE_LENGTH) {
        return {
          ok: false,
          shareCode: '',
          recipe: null,
          meta: null,
          error: 'PNG 隐写配置块长度超限，已拒绝解析',
        };
      }

      let shareCodeText;
      try {
        shareCodeText = UTF8_DECODER.decode(rawTextBytes);
      } catch {
        return {
          ok: false,
          shareCode: '',
          recipe: null,
          meta: null,
          error: 'PNG 隐写配置块文本编码损坏',
        };
      }

      const decoded = decodeShareCode(shareCodeText);
      if (!decoded.ok) {
        return {
          ok: false,
          shareCode: shareCodeText,
          recipe: null,
          meta: null,
          error: decoded.error,
        };
      }

      return {
        ok: true,
        shareCode: decoded.code,
        recipe: decoded.recipe,
        meta: decoded.meta,
      };
    }

    return {
      ok: false,
      shareCode: '',
      recipe: null,
      meta: null,
      error: '该 PNG 图片中未包含 DreamSkin Prism v5 配置配方',
    };
  } catch (err) {
    return {
      ok: false,
      shareCode: '',
      recipe: null,
      meta: null,
      error: `PNG 解析发生异常：${err && err.message ? err.message : '未知错误'}`,
    };
  }
}
