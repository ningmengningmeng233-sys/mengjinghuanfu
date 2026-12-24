// Host injection script loader & client skin payload builder for agy-wallpaper-prism.
// Consumed by `sidecars/prism_studio/main.mjs`, `cdp-bridge.mjs`, and `test/verify-all.mjs`.

import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DEFAULT_AUTOPILOT,
  DEFAULT_CODE_HARMONY,
  DEFAULT_CONFIG,
  DEFAULT_HAKIMI,
  DEFAULT_LIQUID_GLASS,
  DEFAULT_V5_GLOBAL_EXT,
  PRISM_DOM,
  resolveEffectiveConfig,
  resolveExplicitArtSceneEnabled,
  resolveExplicitRhineEnabled,
  resolveSchemeTokens,
  resolveSkinComposition,
  sanitizeArtSceneConfig,
  sanitizeAutopilotConfig,
  sanitizeCodeHarmonyConfig,
  sanitizeConfig,
  sanitizeHakimiConfig,
} from '../shared/schema.mjs';
import {
  ART_BUNDLE_DIST_PATH,
  buildArtSceneThemeCss,
  resolveArtTheme,
} from '../art-scenes/catalog.mjs';
import {
  buildAutoRefractionRuntimeScript,
  buildLiquidGlassCss,
  buildLiquidGlassSvgFilter,
  buildLiquidGlassSvgMountScript,
} from '../../theme/liquid-glass.mjs';
import { buildOpticsTokensCss } from '../../theme/optics-tokens.mjs';
import { buildFontRulesCss } from '../../theme/font-rules.mjs';
import {
  buildHarmonizedCodeCss,
  buildHarmonizedCodePalette,
} from '../../theme/apca-harmonizer.mjs';
import { buildAutopilotCss } from '../autopilot/context-autopilot.mjs';
import { buildHakimiMaterialsCss } from '../hakimi/hakimi-materials-css.mjs';
import { buildGeometricSelfHealCss } from '../../core/self-healing-radar.mjs';
import {
  buildRhineBrowserRuntimeIife,
  buildRhineThemeCss,
  sanitizeRhineConfig,
} from '../rhine/rhine-theme-engine.mjs';
import { assembleHostChannelsScript, selectActiveChannels } from './channels/index.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const SKIN_SCRIPT_PATH = join(__dirname, 'wallpaper-inject.js');
const PANEL_SCRIPT_PATH = join(__dirname, 'panel-inject.js');
const OPTICAL_BUNDLE_PATH = join(__dirname, '..', 'optical', 'optical-bundle.js');

// M4 / M6 实际落地前端模块清单（严格使用 existsSync 按需探测，区分可直接拼入 IIFE 的浏览器 .js 与 ESM .mjs）
const OPTIONAL_FEATURE_SCRIPTS = [
  { id: 'm4-capsule-engine', path: join(__dirname, '..', 'telemetry', 'capsule-engine.mjs'), browserIife: false },
  { id: 'm4-timeline', path: join(__dirname, '..', 'timeline', 'conversation-timeline.mjs'), browserIife: false },
  { id: 'm4-launch-panel', path: join(__dirname, '..', 'launch', 'launch-panel.mjs'), browserIife: false },
  { id: 'm4-activity-view', path: join(__dirname, '..', 'efficiency', 'activity-view.js'), browserIife: true },
  { id: 'm4-ag-settings-ui', path: join(__dirname, '..', 'efficiency', 'ag-settings-ui.js'), browserIife: true },
  { id: 'm4-deadlock-zoom-guards', path: join(__dirname, '..', 'efficiency', 'deadlock-zoom-guards.js'), browserIife: true },
  { id: 'm4-i18n-engine', path: join(__dirname, '..', 'efficiency', 'i18n-engine.js'), browserIife: true },
  { id: 'm4-codex-quota-ui', path: join(__dirname, '..', 'efficiency', 'codex-quota-ui.js'), browserIife: true },
  { id: 'm4-codex-telemetry-ui', path: join(__dirname, '..', 'efficiency', 'codex-telemetry-ui.js'), browserIife: true },
  { id: 'm4-capsule-motion-themes', path: join(__dirname, '..', 'telemetry', 'capsule-motion-themes.js'), browserIife: true },
  { id: 'm4-capsule-effort-bar', path: join(__dirname, '..', 'telemetry', 'capsule-effort-bar.js'), browserIife: true },
  { id: 'm4-capsule-model-picker', path: join(__dirname, '..', 'telemetry', 'capsule-model-picker.js'), browserIife: true },
  { id: 'm4-launch-panel-iife', path: join(__dirname, '..', 'launch', 'launch-panel.js'), browserIife: true },
  { id: 'm4-timeline-iife', path: join(__dirname, '..', 'timeline', 'conversation-timeline.js'), browserIife: true },
  { id: 'm4-capsule-engine-iife', path: join(__dirname, '..', 'telemetry', 'capsule-engine.js'), browserIife: true },
  { id: 'm6-micro-engine', path: join(__dirname, '..', 'micro', 'engine.mjs'), browserIife: false },
  { id: 'm6-host-overlay', path: join(__dirname, '..', 'micro', 'host-overlay.mjs'), browserIife: false },
  { id: 'm6-host-micro-runtime', path: join(__dirname, '..', 'micro', 'host-micro-runtime.js'), browserIife: true },
  { id: 'm6-prism-dock', path: join(__dirname, 'prism-dock.js'), browserIife: true },
];

export function extractLiquidGlassConfig(cfg = {}) {
  const src = cfg && typeof cfg === 'object' ? cfg : {};
  if (src.appearance && typeof src.appearance === 'object' && src.appearance.liquidGlass) {
    return src.appearance.liquidGlass;
  }
  if (src.liquidGlass && typeof src.liquidGlass === 'object') {
    return src.liquidGlass;
  }
  return { ...DEFAULT_LIQUID_GLASS };
}

let cachedSkinScript = null;
let cachedPanelScript = null;
let cachedOpticalScript = null;
let cachedArtSceneScript = null;

/** Return the raw ES2020 IIFE source of the WebGL2 Art Scenes runtime & built-in hooks. */
export function getHostArtSceneScript({ reload = false } = {}) {
  if (!cachedArtSceneScript || reload) {
    try {
      cachedArtSceneScript = readFileSync(ART_BUNDLE_DIST_PATH, 'utf8');
    } catch {
      cachedArtSceneScript = '';
    }
  }
  return cachedArtSceneScript;
}

/** Return the raw ES2020 IIFE source of the cross-platform Obsidian Prism optical & pixel-mascot bundle. */
export function getHostOpticalScript({ reload = false } = {}) {
  if (!cachedOpticalScript || reload) {
    try {
      cachedOpticalScript = readFileSync(OPTICAL_BUNDLE_PATH, 'utf8');
    } catch {
      cachedOpticalScript = '';
    }
  }
  return cachedOpticalScript;
}

/** Return optional M4/M6 host scripts present on disk using strict existsSync guard. */
export function getOptionalFeatureScripts({ browserOnly = false } = {}) {
  const loaded = [];
  for (const entry of OPTIONAL_FEATURE_SCRIPTS) {
    if (browserOnly && !entry.browserIife) continue;
    if (existsSync(entry.path)) {
      try {
        loaded.push({
          id: entry.id,
          path: entry.path,
          browserIife: Boolean(entry.browserIife),
          source: readFileSync(entry.path, 'utf8'),
        });
      } catch {}
    }
  }
  return loaded;
}

/** Assemble M3 host channels script filtered by config flags & DSH guard. */
export function getHostChannelsScript(config = DEFAULT_CONFIG, { reload = false } = {}) {
  const clean = sanitizeConfig(config || {});
  return assembleHostChannelsScript(clean, { reload });
}

/** Return the raw ES2020 IIFE source of `wallpaper-inject.js` (`window.__agyPrism`) bundled with Obsidian Optical Suite + M3 channels. */
export function getHostSkinScript({
  reload = false,
  includeOptical = true,
  includeArtScene = true,
  includeChannels = true,
  includeAutoRefraction = true,
  includeObservability = true,
  includeLiquidGlassSvg = true,
  config = DEFAULT_CONFIG,
} = {}) {
  if (!cachedSkinScript || reload) {
    cachedSkinScript = readFileSync(SKIN_SCRIPT_PATH, 'utf8');
  }
  const cleanCfg = sanitizeConfig(config || {});
  const lgCfg = extractLiquidGlassConfig(cleanCfg);
  const chunks = [];
  if (includeOptical) {
    const opt = getHostOpticalScript({ reload });
    if (opt) chunks.push(opt);
  }
  if (includeArtScene) {
    const artJs = getHostArtSceneScript({ reload });
    if (artJs) chunks.push(artJs);
  }
  if (includeAutoRefraction) {
    chunks.push(buildAutoRefractionRuntimeScript());
  }
  if (includeLiquidGlassSvg) {
    chunks.push(buildLiquidGlassSvgMountScript(lgCfg));
  }
  chunks.push(buildRhineBrowserRuntimeIife({ embedCss: true }));
  chunks.push(cachedSkinScript);
  if (includeChannels) {
    const { script: chScript } = getHostChannelsScript(cleanCfg, { reload });
    if (chScript) chunks.push(chScript);
  }
  if (includeObservability) {
    for (const optMod of getOptionalFeatureScripts({ browserOnly: true })) {
      // M4/M6 某些 .js 若内部包含 ES module import/export 语法，避免在普通 IIFE vm.Script 中产生 SyntaxError
      if (!/^\s*(import|export)\s/m.test(optMod.source)) {
        chunks.push(`/* [optional:${optMod.id}] */\n${optMod.source}`);
      }
    }
  }
  return chunks.join('\n;\n');
}

/** Return the raw ES2020 IIFE source of `panel-inject.js` (`window.__agyPrismPanel`). */
export function getHostPanelScript({ reload = false } = {}) {
  if (!cachedPanelScript || reload) {
    cachedPanelScript = readFileSync(PANEL_SCRIPT_PATH, 'utf8');
  }
  return cachedPanelScript;
}

function resolveMediaUrl(rawUrl, mediaOrigin) {
  const u = String(rawUrl || '').trim();
  if (!u) return '';
  if (/^(https?:|data:|blob:)/i.test(u)) return u;
  const origin = String(mediaOrigin || '').replace(/\/+$/, '');
  if (!origin) return u;
  return u.startsWith('/') ? `${origin}${u}` : `${origin}/${u}`;
}

function rgbTripletToHexHost(triplet, fallback = '#0e0e11') {
  const m = /^(\d+)\s*,\s*(\d+)\s*,\s*(\d+)$/.exec(String(triplet || '').trim());
  if (!m) return fallback;
  const to2 = (v) => Math.max(0, Math.min(255, Number(v) || 0)).toString(16).padStart(2, '0');
  return `#${to2(m[1])}${to2(m[2])}${to2(m[3])}`;
}

function buildPayloadCodeHarmonySummary(effective, tokensDark, tokensLight, isDark) {
  const cfg = sanitizeCodeHarmonyConfig(effective?.codeHarmony || DEFAULT_CODE_HARMONY, DEFAULT_CODE_HARMONY);
  if (cfg.enabled === false) {
    return {
      ...cfg,
      enabled: false,
      summary: null,
    };
  }
  const tok = isDark ? tokensDark : tokensLight;
  const bg = rgbTripletToHexHost(tok?.baseRgb, isDark ? '#0e0e11' : '#f4f7fb');
  const accent = tok?.accent || (isDark ? '#669df6' : '#2563eb');
  const palette = buildHarmonizedCodePalette({
    bg,
    accent,
    dark: isDark,
    strength: cfg.strength,
    minCodeLc: cfg.minCodeLc,
    minCommentLc: cfg.minCommentLc,
    cvdSafeDiff: cfg.cvdSafeDiff,
  });
  return {
    ...cfg,
    enabled: true,
    bg: palette.meta.bg,
    accent: palette.meta.accent,
    dark: palette.meta.dark,
    lutAccelerator: palette.meta.lutAccelerator,
    diagnostics: palette.meta.diagnostics,
    syntax: palette.syntax,
  };
}

/**
 * Assemble the canonical JSON-serializable payload consumed by `window.__agyPrism.applyPayload(payload)`.
 */
export function buildClientSkinPayload(config = DEFAULT_CONFIG, activeItem = null, mediaOrigin = '', extra = {}) {
  const baseClean = sanitizeConfig(config || {});
  const wid = String(activeItem?.id || baseClean.activeWallpaperId || baseClean.wallpaperId || '');
  const effective = resolveEffectiveConfig(baseClean, wid);

  // Hydrate cached wallpaper accent for this wallpaperId if available so host skips re-extraction
  const cachedAccent =
    (wid && baseClean.accentCache && baseClean.accentCache[wid]) ||
    (effective.extractedAccent && effective.extractedAccent.wallpaperId === wid ? effective.extractedAccent : null);
  effective.extractedAccent = cachedAccent || null;

  let normalizedItem = null;
  if (activeItem && typeof activeItem === 'object') {
    const kind = String(activeItem.kind || effective.kind || 'image');
    const sceneMode = String(activeItem.sceneMode || '');
    const thumbUrl = resolveMediaUrl(activeItem.thumbUrl, mediaOrigin);
    const sceneVideoUrl = resolveMediaUrl(activeItem.sceneVideoUrl, mediaOrigin);
    const sceneLiveUrl = resolveMediaUrl(activeItem.sceneLiveUrl, mediaOrigin);
    const webUrl = resolveMediaUrl(activeItem.webUrl, mediaOrigin);
    let mediaUrl = resolveMediaUrl(activeItem.mediaUrl, mediaOrigin);
    if (kind === 'scene' && (sceneMode === 'video' || sceneMode === 'scene-video') && sceneVideoUrl) {
      mediaUrl = sceneVideoUrl;
    }

    normalizedItem = {
      id: String(activeItem.id || wid),
      title: String(activeItem.title || activeItem.id || ''),
      kind,
      source: String(activeItem.source || 'local'),
      sceneMode,
      schemeColor: String(activeItem.schemeColor || ''),
      thumbUrl,
      mediaUrl,
      sceneVideoUrl,
      sceneLiveUrl,
      webUrl,
      audioUrl: resolveMediaUrl(activeItem.audioUrl, mediaOrigin),
      slidesUrl: resolveMediaUrl(activeItem.slidesUrl, mediaOrigin),
      properties: activeItem.properties || null,
    };
  }

  const slides = Array.isArray(extra?.slides)
    ? extra.slides.map((s) => resolveMediaUrl(s, mediaOrigin))
    : Array.isArray(activeItem?.slides)
      ? activeItem.slides.map((s) => resolveMediaUrl(s, mediaOrigin))
      : undefined;

  const skinEnabled = extra?.skinEnabled !== undefined ? Boolean(extra.skinEnabled) : baseClean.skinEnabled !== false;
  const adapterProfile = extra?.adapterProfile && typeof extra.adapterProfile === 'object'
    ? {
        appId: String(extra.adapterProfile.appId || ''),
        mode: extra.adapterProfile.mode === 'compat' ? 'compat' : 'full',
        adapterCss: String(extra.adapterProfile.adapterCss || ''),
        browserHoleSupport: Boolean(extra.adapterProfile.browserHoleSupport),
      }
    : undefined;

  const composition =
    extra?.composition && typeof extra.composition === 'object'
      ? extra.composition
      : resolveSkinComposition(effective, {
          appId: adapterProfile?.appId || '',
          adapterMode: adapterProfile?.mode || 'full',
          hasWallpaper: Boolean(normalizedItem && (normalizedItem.mediaUrl || normalizedItem.thumbUrl || normalizedItem.webUrl)),
          hasPluginConflict: Boolean(extra?.hasPluginConflict),
          forceTakeover: Boolean(extra?.forceTakeover),
        });

  const tokensDark = resolveSchemeTokens(effective, 'dark');
  const tokensLight = resolveSchemeTokens(effective, 'light');
  const payloadIsDark = resolveStaticIsDark(effective);
  const codeHarmonySummary = buildPayloadCodeHarmonySummary(effective, tokensDark, tokensLight, payloadIsDark);
  const autopilotConfig = sanitizeAutopilotConfig(effective.autopilot || DEFAULT_AUTOPILOT, DEFAULT_AUTOPILOT);

  return {
    version: PRISM_DOM.skinVersion,
    skinEnabled,
    config: effective,
    composition,
    activeItem: normalizedItem,
    mediaOrigin: String(mediaOrigin || ''),
    activeChannels: selectActiveChannels(effective).map((c) => c.id),
    codeHarmony: codeHarmonySummary,
    v5: {
      liquidGlass: extractLiquidGlassConfig(effective),
      autopilot: autopilotConfig,
      hakimi: sanitizeHakimiConfig(effective.hakimi || DEFAULT_HAKIMI, DEFAULT_HAKIMI),
      codeHarmony: codeHarmonySummary,
      optics: {
        scrimCurve: effective.scrimCurve || DEFAULT_V5_GLOBAL_EXT.scrimCurve || 'bezier-13stop',
        blueNoiseGrain: (effective.blueNoiseGrain ?? DEFAULT_V5_GLOBAL_EXT.blueNoiseGrain) !== false,
        apcaTargetLc: effective.apcaTargetLc ?? DEFAULT_V5_GLOBAL_EXT.apcaTargetLc ?? 85,
        admireMode: Boolean(effective.admireMode ?? DEFAULT_V5_GLOBAL_EXT.admireMode),
      },
      fonts: {
        fontsMode: effective.fontsMode || DEFAULT_V5_GLOBAL_EXT.fontsMode || 'default',
        fontFamily: effective.fontFamily || DEFAULT_V5_GLOBAL_EXT.fontFamily || 'sourceHan',
        customLatinFont: effective.customLatinFont || '',
        customCjkFont: effective.customCjkFont || '',
        uiFont: effective.uiFont || 'default',
        uiFontCustom: effective.uiFontCustom || '',
        chatFont: effective.chatFont || 'default',
        chatFontCustom: effective.chatFontCustom || '',
        codeFont: effective.codeFont || 'default',
        codeFontCustom: effective.codeFontCustom || '',
        terminalFont: effective.terminalFont || 'auto',
        terminalFontCustom: effective.terminalFontCustom || '',
        uiFontSize: effective.uiFontSize || 0,
      },
      workbench: effective.workbench || baseClean.workbench || { ...DEFAULT_V5_GLOBAL_EXT.workbench },
      activityView: effective.activityView || baseClean.activityView || { ...DEFAULT_V5_GLOBAL_EXT.activityView },
      rhine: sanitizeRhineConfig({
        ...(effective.rhine || {}),
        enabled: resolveExplicitRhineEnabled(
          effective,
          config && config.rhine && typeof config.rhine.enabled === 'boolean' ? config.rhine : effective.rhine,
        ),
      }),
      ...(() => {
        const artCfg = sanitizeArtSceneConfig({
          ...(effective.artScene || {}),
          enabled: resolveExplicitArtSceneEnabled(
            effective,
            config && config.artScene && typeof config.artScene.enabled === 'boolean' ? config.artScene : effective.artScene,
          ),
        });
        const resolvedArtTheme = artCfg.enabled
          ? resolveArtTheme(artCfg.themeId, String(extra?.userThemesDir || ''))
          : null;
        return {
          artScene: artCfg,
          artSceneCssLight: resolvedArtTheme ? buildArtSceneThemeCss(resolvedArtTheme, false, artCfg) : '',
          artSceneCssDark: resolvedArtTheme ? buildArtSceneThemeCss(resolvedArtTheme, true, artCfg) : '',
          artSceneHookSource: resolvedArtTheme && (resolvedArtTheme.lazyHook || !resolvedArtTheme.builtin) && resolvedArtTheme.hookSource ? resolvedArtTheme.hookSource : '',
          artSceneMeta: resolvedArtTheme ? { id: resolvedArtTheme.id, name: resolvedArtTheme.name, lazyHook: Boolean(resolvedArtTheme.lazyHook), stageFallback: resolvedArtTheme.stageFallback } : null,
        };
      })(),
    },
    ...(slides ? { slides } : {}),
    ...(adapterProfile ? { adapterProfile } : {}),
    tokensPreview: {
      dark: tokensDark,
      light: tokensLight,
    },
  };
}

export function buildV5SupplementalCss(config = DEFAULT_CONFIG, isDark = true) {
  const cfg = sanitizeConfig(config || {});
  const lgCfg = extractLiquidGlassConfig(cfg);
  const tok = resolveSchemeTokens(cfg, isDark ? 'dark' : 'light');
  const codeHarmonyCfg = sanitizeCodeHarmonyConfig(cfg.codeHarmony || DEFAULT_CODE_HARMONY, DEFAULT_CODE_HARMONY);
  const autopilotCfg = sanitizeAutopilotConfig(cfg.autopilot || DEFAULT_AUTOPILOT, DEFAULT_AUTOPILOT);
  const parts = [
    buildOpticsTokensCss({
      isDark,
      scrimCurve: cfg.scrimCurve || 'bezier-13stop',
      blueNoiseGrain: cfg.blueNoiseGrain !== false,
      apcaTargetLc: cfg.apcaTargetLc ?? 85,
      glassOpacity: cfg.glassOpacity ?? 0.72,
      admireMode: Boolean(cfg.admireMode),
    }),
    buildLiquidGlassCss({
      appearance: lgCfg,
      isDark,
    }),
  ];
  const fontCss = buildFontRulesCss(cfg);
  if (fontCss) parts.push(fontCss);
  if (resolveExplicitRhineEnabled(cfg, config && config.rhine)) {
    parts.push(buildRhineThemeCss());
  }
  if (resolveExplicitArtSceneEnabled(cfg, config && config.artScene)) {
    const artCfg = sanitizeArtSceneConfig(config?.artScene || cfg.artScene || {});
    parts.push(buildArtSceneThemeCss(resolveArtTheme(artCfg.themeId), isDark, artCfg));
  }
  if (codeHarmonyCfg.enabled !== false) {
    const bgHex = rgbTripletToHexHost(tok.baseRgb, isDark ? '#0e0e11' : '#f4f7fb');
    const codePalette = buildHarmonizedCodePalette({
      bg: bgHex,
      accent: tok.accent || (isDark ? '#669df6' : '#2563eb'),
      dark: isDark,
      strength: codeHarmonyCfg.strength,
      minCodeLc: codeHarmonyCfg.minCodeLc,
      minCommentLc: codeHarmonyCfg.minCommentLc,
      cvdSafeDiff: codeHarmonyCfg.cvdSafeDiff,
    });
    parts.push(
      buildHarmonizedCodeCss(codePalette, {
        selector: ':root',
        includeTerminal: codeHarmonyCfg.terminalHarmony !== false,
        includeMonaco: true,
      }),
    );
  }
  if (autopilotCfg.enabled !== false) {
    parts.push(buildAutopilotCss(autopilotCfg, isDark));
  }
  if (cfg.hakimi && cfg.hakimi.enabled === true) {
    parts.push(buildHakimiMaterialsCss(cfg.hakimi, { assetBaseUrl: '/api/hakimi/assets' }));
  }
  parts.push(buildGeometricSelfHealCss());
  return parts.join('\n\n');
}

export function getLiquidGlassSvgMarkup(config = DEFAULT_CONFIG) {
  const cfg = sanitizeConfig(config || {});
  return buildLiquidGlassSvgFilter(extractLiquidGlassConfig(cfg));
}

const STATIC_EXPLICIT_LIGHT_SCHEMES = new Set([
  'codex-pure-white',
  'codex-light',
  'daylight-crystal',
  'warm-alabaster',
  'rhine-warm',
]);
const STATIC_EXPLICIT_DARK_SCHEMES = new Set([
  'codex-dark',
  'rhine-dark',
]);

function resolveStaticIsDark(cfg = {}) {
  const mode = String(cfg?.themeMode || 'auto').toLowerCase();
  if (mode === 'light') return false;
  if (mode === 'dark') return true;
  const scheme = String(cfg?.colorScheme || '').toLowerCase();
  if (STATIC_EXPLICIT_LIGHT_SCHEMES.has(scheme)) return false;
  if (STATIC_EXPLICIT_DARK_SCHEMES.has(scheme)) return true;
  return true;
}

function escapeCssUrl(rawUrl) {
  const s = String(rawUrl || '').trim();
  if (!s || /[\r\n<>]/.test(s)) return '';
  return s.replace(/["\\]/g, '\\$&');
}

function buildPolarityTokenVarsCss(cfg, tok, isLight) {
  const glassOp = Math.min(0.98, Math.max(0.3, Number(cfg.glassOpacity ?? 0.72)));
  const fidelity = Math.min(1, Math.max(0, Number(cfg.glassFidelity ?? 78) / 100));
  const chatFid = Math.min(1, Math.max(0, Number(cfg.chatGlassFidelity ?? 68) / 100));
  const blurPx = cfg.glassSurfaces === false ? 0 : Math.round(Number(cfg.glassBlur ?? 16) * (0.45 + 0.55 * fidelity));
  const sbAlpha = cfg.glassSurfaces === false ? 0.96 : Math.min(0.96, Math.max(0.32, glassOp + (isLight ? 0.06 : 0.02)));
  const chatAlpha = cfg.glassSurfaces === false ? 0.96 : Math.min(0.96, Math.max(0.28, glassOp * (0.55 + 0.45 * chatFid)));
  const cardAlpha = cfg.glassSurfaces === false ? 0.96 : Math.min(0.97, Math.max(0.42, glassOp + 0.08));
  const compAlpha = cfg.glassSurfaces === false ? 0.97 : Math.min(0.97, Math.max(0.56, glassOp + 0.14));
  const minEd = cfg.contrastFloor !== false ? (isLight ? 0.78 : 0.72) : 0.34;
  const edAlpha =
    cfg.codeReadabilityMode === 'solid'
      ? isLight
        ? 0.97
        : 0.95
      : cfg.codeReadabilityMode === 'frosted'
        ? Math.max(minEd, Math.min(0.95, glassOp + 0.14))
        : Math.max(minEd, Math.min(0.94, glassOp + 0.06));
  const popAlpha = cfg.floaterSolidBase !== false ? (isLight ? 0.97 : 0.96) : 0.94;
  const bScale = cfg.borders === 'off' ? 0 : cfg.borders === 'subtle' ? 0.55 : 1;
  const islandBorderA = ((isLight ? 0.14 : 0.12) * bScale).toFixed(3);
  const cardBorderA = ((isLight ? 0.13 : 0.11) * bScale).toFixed(3);
  const hairBorderA = ((isLight ? 0.1 : 0.08) * Math.max(0.35, bScale)).toFixed(3);

  return [
    `  --prism-native-floor: rgb(${tok.baseRgb});`,
    `  --prism-fg: ${tok.fg};`,
    `  --prism-fg-2: ${tok.fg2};`,
    `  --prism-fg-muted: ${tok.fgMuted};`,
    `  --prism-fg-faint: ${tok.fgFaint};`,
    `  --prism-accent: ${tok.accent};`,
    `  --prism-accent-rgb: ${tok.accentRgb};`,
    `  --prism-accent-fg: ${tok.accentFg};`,
    `  --prism-link: ${tok.link};`,
    `  --prism-surface-sidebar: rgba(${tok.shadeRgb}, ${sbAlpha.toFixed(3)});`,
    `  --prism-surface-chat: rgba(${tok.baseRgb}, ${chatAlpha.toFixed(3)});`,
    `  --prism-surface-card: rgba(${tok.tint1Rgb}, ${cardAlpha.toFixed(3)});`,
    `  --prism-surface-composer: rgba(${tok.tint1Rgb}, ${compAlpha.toFixed(3)});`,
    `  --prism-surface-editor: rgba(${tok.shadeRgb}, ${edAlpha.toFixed(3)});`,
    `  --prism-surface-code-block: rgba(${tok.shadeRgb}, ${Math.max(minEd, Math.min(0.95, edAlpha + 0.04)).toFixed(3)});`,
    `  --prism-surface-popover: rgba(${tok.popoverRgb}, ${popAlpha.toFixed(3)});`,
    `  --prism-secondary-bg: rgba(${tok.tint2Rgb}, ${Math.min(0.92, cardAlpha * 0.82).toFixed(3)});`,
    `  --prism-muted-bg: rgba(${tok.ptRgb}, ${isLight ? '0.065' : '0.060'});`,
    `  --prism-border-island: ${bScale === 0 ? 'transparent' : `rgba(${tok.ptRgb}, ${islandBorderA})`};`,
    `  --prism-border-card: ${bScale === 0 ? 'transparent' : `rgba(${tok.ptRgb}, ${cardBorderA})`};`,
    `  --prism-border-hairline: rgba(${tok.ptRgb}, ${hairBorderA});`,
    `  --prism-border-popover: rgba(${tok.ptRgb}, ${isLight ? '0.160' : '0.150'});`,
    `  --prism-sidebar-backdrop: ${blurPx > 0 ? `blur(${blurPx}px) saturate(${isLight ? 145 : 140}%)` : 'none'};`,
    `  --prism-composer-backdrop: ${blurPx > 0 ? `blur(${Math.round(blurPx * 1.1)}px) saturate(150%)` : 'none'};`,
    `  --prism-shadow-island: ${cfg.shadows === false ? 'none' : isLight ? '0 10px 28px -8px rgba(15, 23, 42, 0.12)' : '0 14px 34px -8px rgba(0, 0, 0, 0.46)'};`,
    `  --prism-shadow-popover: ${isLight ? '0 18px 44px -8px rgba(15, 23, 42, 0.22)' : '0 22px 52px -8px rgba(0, 0, 0, 0.68)'};`,
  ].join('\n');
}

/**
 * Build a pure zero-JS stylesheet (`static-css` startup mode) consumed by `GET /host/<capToken>/static.css`.
 * Keeps 100% native clickability (`pointer-events: none` `body::before` at `z-index: -1`) and yields
 * `alpha = 0` whenever Antigravity 2.34.0 opens a `[data-has-browser-hole="true"]` WCV surface.
 */
export function buildStaticCssSheet(payload = {}) {
  if (payload && payload.skinEnabled === false) {
    return '/* dreamskin-prism v4.1.0 static-css: skin disabled */\n';
  }
  const rawCfg = payload?.config && typeof payload.config === 'object' ? payload.config : payload || DEFAULT_CONFIG;
  const activeItem = payload?.activeItem && typeof payload.activeItem === 'object' ? payload.activeItem : null;
  const wid = String(activeItem?.id || rawCfg.activeWallpaperId || rawCfg.wallpaperId || '');
  const cfg = resolveEffectiveConfig(sanitizeConfig(rawCfg), wid);
  const comp =
    payload?.composition && typeof payload.composition === 'object'
      ? payload.composition
      : resolveSkinComposition(cfg, { hasWallpaper: Boolean(activeItem) });
  const effMods = comp.effectiveModules || {};
  const skinMode = comp.skinMode || cfg.skinMode || 'optical';
  const useWallpaper = Boolean(effMods.wallpaperLayer);
  const useGlass = Boolean(effMods.glassLayer) && useWallpaper;
  const staticIsDark = resolveStaticIsDark(cfg);
  const rhineEnabled = resolveExplicitRhineEnabled(cfg, payload?.v5?.rhine || rawCfg?.rhine);
  const artEnabled = resolveExplicitArtSceneEnabled(cfg, payload?.v5?.artScene || rawCfg?.artScene);
  const isSpecializedNoWallMode =
    skinMode === 'rhine-lab' || skinMode === 'art-canvas' || skinMode === 'codex-minimal';
  const effectiveCfgForTokens = useGlass
    ? cfg
    : skinMode === 'art-canvas' || artEnabled
      ? { ...cfg, glassSurfaces: true, glassOpacity: 0.76, glassBlur: 0 }
      : { ...cfg, glassSurfaces: false, glassOpacity: 0.96, glassBlur: 0 };

  const darkTok = payload?.tokensPreview?.dark || resolveSchemeTokens(effectiveCfgForTokens, 'dark');
  const lightTok = payload?.tokensPreview?.light || resolveSchemeTokens(effectiveCfgForTokens, 'light');
  const darkVarsBlock = buildPolarityTokenVarsCss(effectiveCfgForTokens, darkTok, false);
  const lightVarsBlock = buildPolarityTokenVarsCss(effectiveCfgForTokens, lightTok, true);
  const defaultVarsBlock = staticIsDark ? darkVarsBlock : lightVarsBlock;

  if (!useWallpaper) {
    const radiusCard = cfg.cornerStyle === 'sharp' ? 6 : cfg.cornerStyle === 'soft' ? 14 : 10;
    const opticalGuard = 'html:not([data-prism-skin-mode="rhine-lab"]):not([data-prism-skin-mode="art-canvas"]):not([data-prism-skin-mode="codex-minimal"])';
    const opticalSurfaceRules = isSpecializedNoWallMode
      ? ''
      : `${opticalGuard},
${opticalGuard} body {
  background-color: var(--prism-native-floor, #0e0e11) !important;
  color: var(--prism-fg) !important;
}
${opticalGuard} :is([data-testid="sidebar-split"] > div:first-child, .agy-sidebar, [data-slot="sidebar"], .part.sidebar) {
  background-color: var(--prism-surface-sidebar) !important;
  border-color: var(--prism-border-island) !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12), var(--prism-shadow-island) !important;
}
${opticalGuard} :is([data-testid="agent-input-box"], .surface-composer-card, .agy-composer, [data-composer-card]) {
  background-color: var(--prism-surface-composer) !important;
  border: 1px solid rgba(var(--prism-accent-rgb, 102, 157, 246), 0.24) !important;
  border-radius: ${radiusCard}px !important;
}
${opticalGuard} :is(pre, .code-block, .md-code-block) {
  background-color: var(--prism-surface-code-block) !important;
  border: 1px solid var(--prism-border-card) !important;
}`;
    const artCssBlock = artEnabled
      ? (() => {
          const artCfg = payload?.v5?.artScene || cfg?.artScene || {};
          const artTheme = resolveArtTheme(artCfg.themeId || 'washi');
          const baseArt = buildArtSceneThemeCss(artTheme, staticIsDark, artCfg);
          const escapedId = String(artTheme.id || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const re = new RegExp(`html\\[data-agy-prism-skin\\]\\[data-prism-art-scene="${escapedId}"\\]\\s*\\{([\\s\\S]*?)\\}`);
          const lightMatch = buildArtSceneThemeCss(artTheme, false, artCfg).match(re);
          const darkMatch = buildArtSceneThemeCss(artTheme, true, artCfg).match(re);
          return [
            baseArt,
            darkMatch ? `html[data-agy-prism-skin][data-prism-theme="dark"][data-prism-art-scene="${artTheme.id}"] {${darkMatch[1]}}` : '',
            lightMatch ? `html[data-agy-prism-skin][data-prism-theme="light"][data-prism-art-scene="${artTheme.id}"] {${lightMatch[1]}}` : '',
          ]
            .filter(Boolean)
            .join('\n');
        })()
      : '';
    return `/* dreamskin-prism v4.1.0 static-css (mode=${skinMode}) */
:root {
${defaultVarsBlock}
}
html.dark,
html:not([data-prism-theme]) body.dark {
${darkVarsBlock}
}
html.light,
html:not([data-prism-theme]) body.light {
${lightVarsBlock}
}
html[data-prism-theme="dark"] {
${darkVarsBlock}
}
html[data-prism-theme="light"] {
${lightVarsBlock}
}
${opticalSurfaceRules}
${rhineEnabled ? buildRhineThemeCss() : ''}
${artCssBlock}
`;
  }

  const rawImg =
    (activeItem &&
      (activeItem.kind === 'image' || activeItem.kind === 'slideshow'
        ? activeItem.mediaUrl || activeItem.thumbUrl
        : activeItem.thumbUrl || (activeItem.kind !== 'video' && activeItem.kind !== 'web' ? activeItem.mediaUrl : ''))) ||
    (Array.isArray(payload?.slides) && payload.slides[0]) ||
    '';
  const safeImg = escapeCssUrl(rawImg);
  const scrimOp = Math.min(0.92, Math.max(0, Number(cfg.scrimOpacity ?? 0.22)));
  const fitCss =
    cfg.fit === 'contain' ? 'contain' : cfg.fit === 'center' ? 'auto' : cfg.fit === 'fill' ? '100% 100%' : 'cover';
  const radiusIsland = cfg.layoutMode === 'islands' ? (cfg.cornerStyle === 'sharp' ? 6 : cfg.cornerStyle === 'soft' ? 16 : 12) : 0;
  const radiusCard = cfg.cornerStyle === 'sharp' ? 6 : cfg.cornerStyle === 'soft' ? 14 : 10;

  const wallBgDark = safeImg
    ? `linear-gradient(180deg, rgba(${darkTok.shadeRgb}, ${(scrimOp * 0.85).toFixed(3)}), rgba(${darkTok.shadeRgb}, ${(scrimOp * 1.1).toFixed(3)})), url("${safeImg}")`
    : `radial-gradient(ellipse 80% 70% at 22% 24%, rgba(${darkTok.accentRgb}, 0.26) 0%, transparent 65%), radial-gradient(ellipse 75% 75% at 80% 78%, rgba(${darkTok.accentRgb}, 0.18) 0%, #09090b 100%)`;
  const wallBgLight = safeImg
    ? `linear-gradient(180deg, rgba(${lightTok.baseRgb}, ${(scrimOp * 0.75).toFixed(3)}), rgba(${lightTok.baseRgb}, ${scrimOp.toFixed(3)})), url("${safeImg}")`
    : `radial-gradient(ellipse 80% 70% at 22% 24%, rgba(${lightTok.accentRgb}, 0.18) 0%, transparent 65%), radial-gradient(ellipse 75% 75% at 80% 78%, rgba(${lightTok.accentRgb}, 0.12) 0%, #f4f7fb 100%)`;

  const sibEx =
    ':not(#gemini-neko-pet-root):not(#ag-context-meter):not(#ag-usage-monitor-capsule):not(#ag-usage-monitor-portal):not(#deck-metrics-strip):not(#agy-prism-popover):not(.settings-modal-backdrop):not(.settings-modal-container):not(.agy-dialog):not([role="dialog"]):not([role="alertdialog"]):not([role="menu"]):not([role="listbox"]):not([role="tooltip"])';
  const dlgDescEx =
    ':not(.settings-modal-backdrop *):not(.settings-modal-container *):not(.agy-dialog *):not([role="dialog"] *):not([role="alertdialog"] *):not([role="menu"] *):not([role="listbox"] *):not([data-radix-popper-content-wrapper] *):not(.agy-popover *):not(.quick-input-widget *)';
  const notHole = ':not([data-has-browser-hole="true"]):not([data-browser-hole])';

  const wallDarkVars = `${buildPolarityTokenVarsCss(cfg, darkTok, false)}\n  --prism-static-wall: ${wallBgDark};`;
  const wallLightVars = `${buildPolarityTokenVarsCss(cfg, lightTok, true)}\n  --prism-static-wall: ${wallBgLight};`;
  const wallDefaultVars = staticIsDark ? wallDarkVars : wallLightVars;

  return `/* agy-wallpaper-prism v2.0.0 zero-JS static-css sheet */
:root {
${wallDefaultVars}
}
html.dark,
html:not([data-prism-theme]) body.dark {
${wallDarkVars}
}
html.light,
html:not([data-prism-theme]) body.light {
${wallLightVars}
}
html[data-prism-theme="dark"] {
${wallDarkVars}
}
html[data-prism-theme="light"] {
${wallLightVars}
}

html:not([data-has-browser-hole="true"]):not(:has(> body[data-has-browser-hole="true"])) {
  background-color: var(--prism-native-floor, #070708) !important;
}
body {
  isolation: isolate;
  background-color: transparent !important;
}
body:not([data-has-browser-hole="true"])::before {
  content: "";
  position: fixed;
  inset: 0;
  z-index: -1;
  pointer-events: none !important;
  background-image: var(--prism-static-wall);
  background-size: ${fitCss};
  background-position: ${Number(cfg.layerPosX ?? 50)}% ${Number(cfg.layerPosY ?? 50)}%;
  background-repeat: no-repeat;
  opacity: ${Number(cfg.mediaOpacity ?? 1)};
}
html[data-has-browser-hole="true"],
html[data-has-browser-hole="true"] body,
body[data-has-browser-hole="true"] {
  background: transparent !important;
}
html[data-has-browser-hole="true"] body::before,
body[data-has-browser-hole="true"]::before {
  display: none !important;
}

body,
:where(#root, #root > div, #root .dark, #root .light, #root .theme-dark, #root .theme-light, .agy-shell, .agy-inset-shell, .agy-sheet:not([data-browser-occluder]))${sibEx}${dlgDescEx} {
  --background: transparent !important;
  --color-background: transparent !important;
  --body-background: transparent !important;
  --shell: transparent !important;
  --shell-canvas: transparent !important;
  --content: var(--prism-surface-chat) !important;
  --sidebar: var(--prism-surface-sidebar) !important;
  --color-sidebar: var(--prism-surface-sidebar) !important;
  --card: var(--prism-surface-card) !important;
  --color-card: var(--prism-surface-card) !important;
  --card-border: var(--prism-border-card) !important;
  --border: var(--prism-border-hairline) !important;
  --color-border: var(--prism-border-hairline) !important;
  --popover: var(--prism-surface-popover) !important;
  --secondary: var(--prism-secondary-bg) !important;
  --muted: var(--prism-muted-bg) !important;
  --primary: var(--prism-accent) !important;
  --color-primary: var(--prism-accent) !important;
  --primary-foreground: var(--prism-accent-fg) !important;
  --link: var(--prism-link) !important;
}

#root, .monaco-workbench { position: relative; z-index: 1; }
:where(#root, #root > div${sibEx}, #root > div > div${sibEx}, #root > div > div > div${sibEx}, .agy-shell, .agy-inset-shell, .agy-sheet:not([data-browser-occluder]), .browser-hole-ancestor, .browser-hole-opaque${sibEx}${dlgDescEx}, .agy-sheet[data-sheet-inset] [data-main-content-body], [data-has-browser-hole="true"]${sibEx}, [data-browser-hole]:not([data-browser-hole="false"]), .monaco-workbench) {
  background-color: transparent !important;
  background-image: none !important;
}

:is([data-testid="sidebar-split"] > div:first-child, .agy-sidebar, .monaco-workbench .part.activitybar, .monaco-workbench .part.sidebar, .monaco-workbench .part.auxiliarybar)${notHole} {
  position: relative !important;
  isolation: isolate;
  background-color: transparent !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}
:is([data-testid="sidebar-split"] > div:first-child, .agy-sidebar, .monaco-workbench .part.activitybar, .monaco-workbench .part.sidebar, .monaco-workbench .part.auxiliarybar)${notHole}::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  pointer-events: none;
  background-color: var(--prism-surface-sidebar);
  backdrop-filter: var(--prism-sidebar-backdrop);
  -webkit-backdrop-filter: var(--prism-sidebar-backdrop);
}

:is([data-testid="agent-input-box"], #antigravity\\.agentSidePanelInputBox > .surface-composer-card, .surface-composer-card, .agy-composer) {
  position: relative !important;
  isolation: isolate;
  background-color: transparent !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  border: 1px solid var(--prism-border-card) !important;
  border-radius: ${radiusCard}px !important;
  box-shadow: var(--prism-shadow-island) !important;
}
:is([data-testid="agent-input-box"], #antigravity\\.agentSidePanelInputBox > .surface-composer-card, .surface-composer-card, .agy-composer)::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  pointer-events: none;
  background-color: var(--prism-surface-composer);
  backdrop-filter: var(--prism-composer-backdrop);
  -webkit-backdrop-filter: var(--prism-composer-backdrop);
}

[data-testid="conversation-view"] { background-color: var(--prism-surface-chat) !important; backdrop-filter: none !important; }
[data-testid="browser-error-overlay"], .monaco-workbench .part.editor > .content, .monaco-workbench .editor-group-container, .monaco-workbench .part.panel, [data-testid="background-task-command"] {
  background-color: var(--prism-surface-editor) !important;
  backdrop-filter: none !important;
}
${
  cfg.layoutMode === 'islands'
    ? `.agy-shell { padding: ${Number(cfg.workspacePad ?? 8)}px !important; gap: ${Number(cfg.islandGap ?? 8)}px !important; box-sizing: border-box !important; }
:is([data-testid="sidebar-split"] > div:first-child, .agy-sidebar, [data-testid="aux-pane-split"] > div:first-child, .agy-shell > main, [data-testid="aux-pane-split"] > div:last-child:not([hidden]):not([aria-hidden="true"]))${notHole} {
  border-radius: ${radiusIsland}px !important;
  border: 1px solid var(--prism-border-island) !important;
  box-shadow: var(--prism-shadow-island) !important;
}
:is([data-testid="sidebar-split"], [data-testid="aux-pane-split"]) > div:nth-child(2) { width: ${Number(cfg.islandGap ?? 8)}px !important; background: transparent !important; border: none !important; }`
    : `:is([data-testid="sidebar-split"], [data-testid="aux-pane-split"]) > div:nth-child(2) { width: 1px !important; background-color: var(--prism-border-hairline) !important; }`
}

.settings-modal-backdrop {
  background-color: rgba(0, 0, 0, 0.45) !important;
  backdrop-filter: blur(12px) saturate(120%) !important;
  -webkit-backdrop-filter: blur(12px) saturate(120%) !important;
}
:is([role="menu"], [role="listbox"], [role="dialog"]:not(#gemini-neko-observer-modal), [role="alertdialog"], .settings-modal-container, .agy-dialog, .agy-popover, .agy-menu, [data-radix-popper-content-wrapper] > *) {
  --background: var(--prism-surface-popover) !important;
  --color-background: var(--prism-surface-popover) !important;
  --content: var(--prism-surface-popover) !important;
  background-color: var(--prism-surface-popover) !important;
  border: 1px solid var(--prism-border-popover) !important;
  box-shadow: var(--prism-shadow-popover) !important;
}
:is(.agy-dialog, .settings-modal-container, [role="dialog"]:not(#gemini-neko-observer-modal), [role="alertdialog"]) :where(.dark, .light, .theme-dark, .theme-light) {
  --background: var(--prism-surface-popover) !important;
  --color-background: var(--prism-surface-popover) !important;
  --content: var(--prism-surface-popover) !important;
}

${buildV5SupplementalCss(cfg, staticIsDark)}
`;
}

export { PRISM_DOM };
