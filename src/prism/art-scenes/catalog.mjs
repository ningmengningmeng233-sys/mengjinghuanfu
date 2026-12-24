/**
 * @file src/prism/art-scenes/catalog.mjs
 * @description Built-in WebGL2 Art Scenes (absorbed from MIT-licensed Spanless/AgyTheme)
 *   + strict read-only external user theme pack loader (`<v5Dir>/themes/<id>/`).
 *
 * Security invariants:
 *   - Rejects symlinks, path traversal, files > 2 MB, external URLs, `@import`, and `:has()`.
 *   - Zero external network requests, zero host storage or cookie access.
 */

import { existsSync, lstatSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
export const ART_SCENES_ROOT = __dirname;
export const ART_VENDOR_DIR = join(__dirname, 'vendor');
export const ART_BUNDLE_DIST_PATH = join(__dirname, 'dist', 'art-scene-bundle.js');

export const ART_THEME_ID_RE = /^[a-z0-9][a-z0-9_-]{0,47}$/;
export const MAX_EXTERNAL_THEME_FILE_BYTES = 2 * 1024 * 1024;
export const ART_CHAT_BACKDROPS = Object.freeze(['off', 'blur', 'edge', 'immersed']);
export const ART_QUALITIES = Object.freeze(['low', 'medium', 'high', 'ultra']);
export const ART_RESOLUTIONS = Object.freeze(['low', 'medium', 'high', 'native']);

export const DEFAULT_ART_SCENE = Object.freeze({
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

export function sanitizeArtSceneConfig(raw = {}, base = DEFAULT_ART_SCENE) {
  const b = base && typeof base === 'object' ? base : DEFAULT_ART_SCENE;
  const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const pickBool = (k, fb) => (typeof src[k] === 'boolean' ? src[k] : typeof b[k] === 'boolean' ? b[k] : fb);
  const rawId = String(src.themeId ?? b.themeId ?? DEFAULT_ART_SCENE.themeId).trim().toLowerCase();
  const themeId = ART_THEME_ID_RE.test(rawId) ? rawId : DEFAULT_ART_SCENE.themeId;
  const pickOne = (k, list, fb) => {
    const v = String(src[k] ?? b[k] ?? fb).trim().toLowerCase();
    return list.includes(v) ? v : fb;
  };
  const rawVeil = Number(src.veilOpacity ?? b.veilOpacity ?? DEFAULT_ART_SCENE.veilOpacity);
  const veilOpacity = Number.isFinite(rawVeil) ? Math.round(Math.max(0.32, Math.min(0.96, rawVeil)) * 100) / 100 : DEFAULT_ART_SCENE.veilOpacity;
  return {
    enabled: pickBool('enabled', DEFAULT_ART_SCENE.enabled),
    themeId,
    chatBackdrop: pickOne('chatBackdrop', ART_CHAT_BACKDROPS, DEFAULT_ART_SCENE.chatBackdrop),
    dynamic: pickBool('dynamic', DEFAULT_ART_SCENE.dynamic),
    interactive: pickBool('interactive', DEFAULT_ART_SCENE.interactive),
    quality: pickOne('quality', ART_QUALITIES, DEFAULT_ART_SCENE.quality),
    resolution: pickOne('resolution', ART_RESOLUTIONS, DEFAULT_ART_SCENE.resolution),
    cleanChat: pickBool('cleanChat', DEFAULT_ART_SCENE.cleanChat),
    veilOpacity,
  };
}
export const UNSAFE_CSS_PATTERNS = [
  { name: 'external-url', re: /url\(\s*['"]?\s*(?:https?:|\/\/)/i },
  { name: 'external-http', re: /https?:\/\//i },
  { name: 'css-import', re: /@import\b/i },
  { name: 'css-has', re: /:has\s*\(/i },
];

export const BUILTIN_ART_THEMES = Object.freeze([
  Object.freeze({
    id: 'washi',
    name: '宣墨',
    subtitle: '松烟墨块 · 御窑宣纸',
    sceneSubtitle: Object.freeze({
      light: '穿云水墨 · 御窑宣纸',
      dark: '古卷泼墨 · 松烟流金',
    }),
    description: '浅色「穿云」暖光宣纸水墨山水与缓行行书诗列；深色「古卷泼墨」熏烟古宣、松烟流金脉络与雕印藏书印。',
    cleanChatLabel: '对话区隐藏诗词',
    stageFallback: Object.freeze({
      light: 'linear-gradient(145deg, #F5EFE3 0%, #FAF7F0 52%, #EAE2D1 100%)',
      dark: 'linear-gradient(145deg, #101013 0%, #17161B 52%, #0D0C0F 100%)',
    }),
    accentDot: '#B03016',
    accentDotDark: '#D96B43',
    palette: Object.freeze({
      light: Object.freeze({
        shell: '#ECE6DA',
        bg: '#FAF7F0',
        card: '#F4EFE4',
        popover: '#FFFCF4',
        fg: '#161412',
        fg2: '#3E3831',
        muted: '#60584E',
        accent: '#B03016',
        accentFg: '#FFFFFF',
        border: 'rgba(22, 20, 18, 0.08)',
        bgRgb: '250, 247, 240',
        shellRgb: '236, 230, 218',
      }),
      dark: Object.freeze({
        shell: '#0E0D10',
        bg: '#151418',
        card: '#1D1B21',
        popover: '#232028',
        fg: '#F0ECE3',
        fg2: '#C5BEB0',
        muted: '#8D8578',
        accent: '#D96B43',
        accentFg: '#FFFFFF',
        border: 'rgba(240, 236, 227, 0.08)',
        bgRgb: '21, 20, 24',
        shellRgb: '14, 13, 16',
      }),
    }),
    builtin: true,
    hasLiveShader: true,
  }),
  Object.freeze({
    id: 'eclipse',
    name: '星空',
    subtitle: '墨曜深空 · 霞光暮韵',
    sceneSubtitle: Object.freeze({
      light: '镜湖破晓 · 乌尤尼观星',
      dark: '暗蚀深空 · 卡西尼日冕',
    }),
    description: '浅色「镜湖破晓」星云天幕、乌尤尼镜面盐湖与涟漪倒影；深色「暗蚀深空」纯黑星穹、银河尘带与背光环状行星。',
    stageFallback: Object.freeze({
      light: 'linear-gradient(180deg, #7E8DC6 0%, #D8CCE4 48%, #F8E2CE 74%, #9598C4 100%)',
      dark: 'linear-gradient(145deg, #06070A 0%, #0E1018 58%, #07080C 100%)',
    }),
    accentDot: '#236479',
    accentDotDark: '#F2BF4E',
    palette: Object.freeze({
      light: Object.freeze({
        shell: '#F2E6EC',
        bg: '#F9EEF3',
        card: '#F2E5EC',
        popover: '#FEF4F8',
        fg: '#2D2A3E',
        fg2: '#504B66',
        muted: '#6E6782',
        accent: '#236479',
        accentFg: '#FFFFFF',
        border: 'rgba(45, 42, 62, 0.08)',
        bgRgb: '249, 238, 243',
        shellRgb: '242, 230, 236',
      }),
      dark: Object.freeze({
        shell: '#07080C',
        bg: '#0E1018',
        card: '#171A24',
        popover: '#1D212E',
        fg: '#F2F1EE',
        fg2: '#C9C8C6',
        muted: '#9396A3',
        accent: '#F2BF4E',
        accentFg: '#090A0E',
        border: 'rgba(242, 241, 238, 0.08)',
        bgRgb: '14, 16, 24',
        shellRgb: '7, 8, 12',
      }),
    }),
    builtin: true,
    hasLiveShader: true,
  }),
  Object.freeze({
    id: 'monolith',
    name: '印象厚涂',
    subtitle: '日光花园 · 七彩夜画橄榄墨',
    sceneSubtitle: Object.freeze({
      light: '日光花园 · 天窗水洗画布',
      dark: '七彩夜画 · 托斯卡纳橄榄墨',
    }),
    description: '浅色「日光花园」天窗水洗画布与覆盆子玫红点睛；深色「七彩夜画」托斯卡纳橄榄墨与宝石调浮雕厚涂颜料脊。',
    stageFallback: Object.freeze({
      light: 'linear-gradient(145deg, #D6F1EA 0%, #FAFDFE 50%, #FBEED9 100%)',
      dark: 'linear-gradient(145deg, #13221C 0%, #121713 52%, #241928 100%)',
    }),
    accentDot: '#B62B5C',
    accentDotDark: '#68C294',
    palette: Object.freeze({
      light: Object.freeze({
        shell: '#E8EFF2',
        bg: '#F8FBFC',
        card: '#EFF4F6',
        popover: '#FFFFFF',
        fg: '#172026',
        fg2: '#3A4750',
        muted: '#55646E',
        accent: '#B62B5C',
        accentFg: '#FFFFFF',
        border: 'rgba(23, 32, 38, 0.075)',
        bgRgb: '248, 251, 252',
        shellRgb: '232, 239, 242',
      }),
      dark: Object.freeze({
        shell: '#0B0F0C',
        bg: '#121713',
        card: '#1B221C',
        popover: '#202922',
        fg: '#F4F6F0',
        fg2: '#D3DBD0',
        muted: '#95A393',
        accent: '#68C294',
        accentFg: '#121713',
        border: 'rgba(244, 246, 240, 0.08)',
        bgRgb: '18, 23, 19',
        shellRgb: '11, 15, 12',
      }),
    }),
    builtin: true,
    hasLiveShader: true,
  }),
  Object.freeze({
    id: 'vangogh',
    name: '梵高',
    subtitle: '星月夜 · 麦田群鸦 — 活的油画',
    sceneSubtitle: Object.freeze({
      light: '麦田群鸦 (1890) · 鸦群飞起',
      dark: '星月夜 (1889) · 原作笔触流动',
    }),
    description: '普鲁士夜蓝与奥维尔麦金四阶无框色块层级；深色取《星月夜》(1889) 厚涂原作展开广角星野，漩涡星云沿笔触流场回旋、丝柏随夜风摇曳；浅色取《麦田群鸦》(1890) 明朗晴空与金黄麦浪，田间稻草人静立、群鸦迎风振翅滑翔。',
    stageFallback: Object.freeze({
      light: 'linear-gradient(180deg, #3F74C2 0%, #7DAEDF 40%, #E2BE45 44%, #C9963A 100%)',
      dark: 'linear-gradient(145deg, #0C1A38 0%, #10182A 54%, #1B2B4B 100%)',
    }),
    accentDot: '#A64E12',
    accentDotDark: '#E9BC42',
    palette: Object.freeze({
      light: Object.freeze({
        shell: '#EFE4CE',
        bg: '#FCF7EC',
        card: '#F5ECDA',
        popover: '#FFFDF8',
        fg: '#261C12',
        fg2: '#4D3B28',
        muted: '#68533C',
        accent: '#A64E12',
        accentFg: '#FFFFFF',
        border: 'rgba(38, 28, 18, 0.08)',
        bgRgb: '252, 247, 236',
        shellRgb: '239, 228, 206',
      }),
      dark: Object.freeze({
        shell: '#0A101E',
        bg: '#10182A',
        card: '#18233B',
        popover: '#1F2D4A',
        fg: '#F4F1E4',
        fg2: '#D4D8E6',
        muted: '#98A6C4',
        accent: '#E9BC42',
        accentFg: '#10182A',
        border: 'rgba(244, 241, 228, 0.08)',
        bgRgb: '16, 24, 42',
        shellRgb: '10, 16, 30',
      }),
    }),
    baseCss: [
      '/* 梵高 (vangogh) — Impasto Brushwork Crest & Editorial Markdown Rules */',
      'html[data-prism-art-scene="vangogh"][data-prism-theme="light"] {',
      '  --theme-brush-accent: #D98524;',
      '  --ag-composer-crest-bg: linear-gradient(90deg, #5F8A5B 0%, #E7BF3C 28%, #F2C94C 50%, #D98524 76%, #A64E12 100%);',
      '  --ag-heading-rule: rgba(166, 78, 18, 0.24);',
      '  --ag-hr-line: rgba(38, 28, 18, 0.16);',
      '  --ag-table-rule-strong: rgba(38, 28, 18, 0.15);',
      '}',
      'html[data-prism-art-scene="vangogh"]:not([data-prism-theme="light"]) {',
      '  --theme-brush-accent: #E9BC42;',
      '  --ag-composer-crest-bg: linear-gradient(90deg, #1E3A7A 0%, #2F64B5 26%, #4596A8 50%, #E9BC42 78%, #E58D35 100%);',
      '  --ag-heading-rule: rgba(233, 188, 66, 0.24);',
      '  --ag-hr-line: rgba(212, 216, 230, 0.18);',
      '  --ag-table-rule-strong: rgba(212, 216, 230, 0.18);',
      '}',
      'html[data-prism-art-scene="vangogh"] :is(:where(#antigravity\\.agentSidePanelInputBox)[id], .surface-composer)::before {',
      '  content: "";',
      '  position: absolute;',
      '  top: 0; left: 0; right: 0;',
      '  height: var(--ag-composer-outer-radius, 13px);',
      '  border-radius: var(--ag-composer-outer-radius, 13px) var(--ag-composer-outer-radius, 13px) 0 0;',
      '  background-image: var(--theme-crest-strip, var(--ag-composer-crest-bg));',
      '  background-size: 100% 5px;',
      '  background-position: top center;',
      '  background-repeat: no-repeat;',
      '  pointer-events: none;',
      '  z-index: 2;',
      '}',
      'html[data-prism-art-scene="vangogh"] :where(#antigravity\\.agentSidePanelInputBox)[id] .surface-composer::before {',
      '  content: none !important;',
      '}',
      'html[data-prism-art-scene="vangogh"] :is([data-markdown-root], .prose, .markdown) :is(h1, h2) {',
      '  border-bottom: none;',
      '  background-repeat: no-repeat;',
      '  background-position: left bottom;',
      '  background-size: 100% 1.5px;',
      '}',
      'html[data-prism-art-scene="vangogh"] :is([data-markdown-root], .prose, .markdown) h1 {',
      '  padding-bottom: 0.42em;',
      '  background-image: linear-gradient(90deg, var(--theme-brush-accent, var(--ds-art-accent)) 0%, var(--ag-heading-rule, rgba(233, 188, 66, 0.24)) 36%, transparent 88%);',
      '}',
      'html[data-prism-art-scene="vangogh"] :is([data-markdown-root], .prose, .markdown) h2 {',
      '  padding-bottom: 0.30em;',
      '  background-image: linear-gradient(90deg, var(--ag-heading-rule, rgba(233, 188, 66, 0.24)) 0%, transparent 78%);',
      '}',
    ].join('\n'),
    builtin: true,
    hasLiveShader: true,
    lazyHook: true,
  }),
]);

const LAZY_BUILTIN_HOOK_FILES = Object.freeze({
  vangogh: join(ART_VENDOR_DIR, 'vangogh.hook.js'),
});
const _lazyBuiltinHookCache = new Map();

/**
 * Lazily load & cache heavy built-in official art hook source (e.g. `vangogh.hook.js` ~1.84 MB)
 * on demand so list endpoints (`/api/state`, `listAllArtThemes`) never serialize multi-MB payloads.
 */
export function readLazyBuiltinHookSource(themeId) {
  const id = String(themeId || '').trim().toLowerCase();
  const hookPath = LAZY_BUILTIN_HOOK_FILES[id];
  if (!hookPath || !existsSync(hookPath)) return '';
  try {
    const lst = lstatSync(hookPath);
    if (lst.isSymbolicLink() || !lst.isFile() || lst.size > MAX_EXTERNAL_THEME_FILE_BYTES) return '';
    const cached = _lazyBuiltinHookCache.get(id);
    if (cached && cached.mtimeMs === lst.mtimeMs && cached.size === lst.size) {
      return cached.source;
    }
    const source = readFileSync(hookPath, 'utf8');
    const codeOnly = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
    if (/https?:\/\/[^\s'"`)]+/i.test(codeOnly)) return '';
    if (/\b(localStorage|sessionStorage|indexedDB|document\.cookie)\b/.test(codeOnly)) return '';
    _lazyBuiltinHookCache.set(id, { mtimeMs: lst.mtimeMs, size: lst.size, source });
    return source;
  } catch {
    return '';
  }
}

export const BUILTIN_ART_THEME_IDS = Object.freeze(BUILTIN_ART_THEMES.map((t) => t.id));

function parseHexToRgbTriplet(hex, fallback) {
  const s = String(hex || '').trim();
  if (/^#[0-9a-f]{6}$/i.test(s)) {
    return `${parseInt(s.slice(1, 3), 16)}, ${parseInt(s.slice(3, 5), 16)}, ${parseInt(s.slice(5, 7), 16)}`;
  }
  return fallback;
}

export function scanUnsafeCssText(rawText) {
  const txt = String(rawText || '');
  const hits = [];
  for (const rule of UNSAFE_CSS_PATTERNS) {
    if (rule.re.test(txt)) hits.push(rule.name);
  }
  return hits;
}

function scanObjectCssValues(obj, hits = []) {
  if (typeof obj === 'string') {
    for (const h of scanUnsafeCssText(obj)) {
      if (!hits.includes(h)) hits.push(h);
    }
    return hits;
  }
  if (Array.isArray(obj)) {
    for (const item of obj) scanObjectCssValues(item, hits);
    return hits;
  }
  if (obj && typeof obj === 'object') {
    for (const val of Object.values(obj)) scanObjectCssValues(val, hits);
  }
  return hits;
}

function assertSafeFile(filePath, label) {
  const lst = lstatSync(filePath);
  if (lst.isSymbolicLink()) {
    throw new Error(`拒绝符号链接文件: ${label}`);
  }
  if (!lst.isFile()) {
    throw new Error(`非法非普通文件: ${label}`);
  }
  if (lst.size > MAX_EXTERNAL_THEME_FILE_BYTES) {
    throw new Error(`文件超过 2 MB 安全上限: ${label} (${lst.size} B)`);
  }
  return readFileSync(filePath, 'utf8');
}

function normalizeExternalPalettePolarity(rawPol, isDark) {
  const src = rawPol && typeof rawPol === 'object' ? rawPol : {};
  const base = src.base && typeof src.base === 'object' ? src.base : src;
  const surfaces = base.surfaces && typeof base.surfaces === 'object' ? base.surfaces : src;
  const ink = base.ink && typeof base.ink === 'object' ? base.ink : src;
  const brand = base.brand && typeof base.brand === 'object' ? base.brand : src;

  const fallback = isDark ? BUILTIN_ART_THEMES[0].palette.dark : BUILTIN_ART_THEMES[0].palette.light;
  const bg = String(surfaces.background || surfaces.bg || fallback.bg);
  const shell = String(surfaces.shell || fallback.shell);
  return {
    shell,
    bg,
    card: String(surfaces.card || fallback.card),
    popover: String(surfaces.popover || surfaces.card || fallback.popover),
    fg: String(ink.foreground || ink.fg || fallback.fg),
    fg2: String(ink.secondary || ink.fg2 || fallback.fg2),
    muted: String(ink.muted || fallback.muted),
    accent: String(brand.accent || brand.primary || fallback.accent),
    accentFg: String(brand.accentForeground || brand.primaryForeground || fallback.accentFg),
    border: String(src.border || fallback.border),
    bgRgb: parseHexToRgbTriplet(bg, fallback.bgRgb),
    shellRgb: parseHexToRgbTriplet(shell, fallback.shellRgb),
  };
}

/**
 * Validate and load a single external user theme pack directory (`<themesDir>/<id>`).
 * Strict AgyTheme-compatible contract: `theme.json` + `palette.json` + optional `base.css` + optional `hook.js`.
 */
export function validateExternalThemeDir(themeDir, expectedId = '') {
  const absDir = resolve(String(themeDir || ''));
  if (!existsSync(absDir)) {
    return { ok: false, error: '主题目录不存在' };
  }
  const dirStat = lstatSync(absDir);
  if (dirStat.isSymbolicLink() || !dirStat.isDirectory()) {
    return { ok: false, error: '主题目录不允许使用符号链接' };
  }

  const themeJsonPath = join(absDir, 'theme.json');
  const paletteJsonPath = join(absDir, 'palette.json');
  if (!existsSync(themeJsonPath)) {
    return { ok: false, error: '缺少必填文件 theme.json' };
  }

  try {
    const rawTheme = JSON.parse(assertSafeFile(themeJsonPath, 'theme.json').replace(/^\uFEFF/, ''));
    const themeId = String(rawTheme.id || expectedId || '').trim().toLowerCase();
    if (!ART_THEME_ID_RE.test(themeId)) {
      return { ok: false, error: `非法主题 ID "${themeId}"（仅支持小写字母、数字、-、_）` };
    }
    const unsafeTheme = scanObjectCssValues(rawTheme);
    if (unsafeTheme.length > 0) {
      return { ok: false, error: `theme.json 包含被拦截的不安全 CSS 片段: ${unsafeTheme.join(', ')}` };
    }

    let palette = {
      light: { ...BUILTIN_ART_THEMES[0].palette.light },
      dark: { ...BUILTIN_ART_THEMES[0].palette.dark },
    };
    if (existsSync(paletteJsonPath)) {
      const rawPalette = JSON.parse(assertSafeFile(paletteJsonPath, 'palette.json').replace(/^\uFEFF/, ''));
      const unsafePal = scanObjectCssValues(rawPalette);
      if (unsafePal.length > 0) {
        return { ok: false, error: `palette.json 包含被拦截的不安全 CSS 片段: ${unsafePal.join(', ')}` };
      }
      palette = {
        light: normalizeExternalPalettePolarity(rawPalette.light || rawPalette, false),
        dark: normalizeExternalPalettePolarity(rawPalette.dark || rawPalette, true),
      };
    }

    let baseCss = '';
    const baseCssPath = join(absDir, 'base.css');
    if (existsSync(baseCssPath)) {
      baseCss = assertSafeFile(baseCssPath, 'base.css');
      const unsafeCss = scanUnsafeCssText(baseCss);
      if (unsafeCss.length > 0) {
        return { ok: false, error: `base.css 包含被拦截的不安全规则: ${unsafeCss.join(', ')}` };
      }
    }

    let hookSource = '';
    const hookJsPath = join(absDir, 'hook.js');
    if (existsSync(hookJsPath)) {
      hookSource = assertSafeFile(hookJsPath, 'hook.js');
      if (/https?:\/\/[^\s'"`)]+/i.test(hookSource.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, ''))) {
        return { ok: false, error: 'hook.js 不允许包含外部 HTTP/HTTPS 请求链接' };
      }
      if (/\b(localStorage|sessionStorage|indexedDB|document\.cookie)\b/.test(hookSource)) {
        return { ok: false, error: 'hook.js 不允许访问浏览器持久存储或 Cookie' };
      }
    }

    const fallbackLight = String(rawTheme.stageFallback?.light || `linear-gradient(145deg, ${palette.light.shell} 0%, ${palette.light.bg} 100%)`);
    const fallbackDark = String(rawTheme.stageFallback?.dark || `linear-gradient(145deg, ${palette.dark.shell} 0%, ${palette.dark.bg} 100%)`);

    return {
      ok: true,
      theme: {
        id: themeId,
        name: String(rawTheme.name || themeId).slice(0, 40),
        subtitle: String(rawTheme.subtitle || '自定义外置主题').slice(0, 64),
        sceneSubtitle: {
          light: String(rawTheme.sceneSubtitle?.light || rawTheme.subtitle || '浅色自定义画境').slice(0, 64),
          dark: String(rawTheme.sceneSubtitle?.dark || rawTheme.subtitle || '深色自定义画境').slice(0, 64),
        },
        description: String(rawTheme.description || '用户自定义热加载主题包').slice(0, 200),
        cleanChatLabel: rawTheme.cleanChatLabel ? String(rawTheme.cleanChatLabel).slice(0, 32) : '',
        stageFallback: { light: fallbackLight, dark: fallbackDark },
        accentDot: palette.light.accent,
        accentDotDark: palette.dark.accent,
        palette,
        baseCss,
        hookSource,
        hasLiveShader: Boolean(hookSource),
        builtin: false,
        externalDir: absDir,
      },
    };
  } catch (err) {
    return { ok: false, error: err?.message || String(err) };
  }
}

/**
 * Scan `<userThemesDir>` for hot-pluggable user custom themes.
 * Invalid themes are reported in `errors` without breaking built-in or other valid themes.
 */
export function loadUserArtThemes(userThemesDir) {
  const themes = [];
  const errors = [];
  const dir = String(userThemesDir || '').trim();
  if (!dir || !existsSync(dir)) return { themes, errors };
  try {
    if (lstatSync(dir).isSymbolicLink() || !statSync(dir).isDirectory()) {
      return { themes, errors: [{ id: '_root', error: '外置主题根目录非法或为符号链接' }] };
    }
    const entries = readdirSync(dir);
    for (const name of entries) {
      if (name.startsWith('.') || name === 'README.md') continue;
      const full = join(dir, name);
      try {
        const lst = lstatSync(full);
        if (lst.isSymbolicLink()) {
          errors.push({ id: name, error: '拒绝加载符号链接主题目录' });
          continue;
        }
        if (!lst.isDirectory()) continue;
        const res = validateExternalThemeDir(full, name);
        if (res.ok && res.theme) {
          themes.push(res.theme);
        } else {
          errors.push({ id: name, error: res.error || '主题校验失败' });
        }
      } catch (e) {
        errors.push({ id: name, error: e?.message || String(e) });
      }
    }
  } catch (err) {
    errors.push({ id: '_scan', error: err?.message || String(err) });
  }
  return { themes, errors };
}

/** Merge built-in themes + user external themes (external themes with matching ID override built-ins safely). */
export function listAllArtThemes(userThemesDir = '') {
  const { themes: userThemes, errors } = loadUserArtThemes(userThemesDir);
  const byId = new Map();
  for (const t of BUILTIN_ART_THEMES) {
    byId.set(t.id, t);
  }
  for (const ut of userThemes) {
    byId.set(ut.id, ut);
  }
  return {
    themes: Array.from(byId.values()),
    userThemes,
    errors,
  };
}

export function resolveArtTheme(themeId = 'washi', userThemesDir = '') {
  const id = String(themeId || 'washi').trim().toLowerCase();
  const { themes } = listAllArtThemes(userThemesDir);
  const found = themes.find((t) => t.id === id) || BUILTIN_ART_THEMES[0];
  if (found && found.builtin && found.lazyHook && !found.hookSource) {
    const hookSource = readLazyBuiltinHookSource(found.id);
    return hookSource ? Object.freeze({ ...found, hookSource }) : found;
  }
  return found;
}

/**
 * Compile crisp borderless tonal CSS variables + chat backdrop veil rules for Art Scene mode.
 * Zero `transition: all`, zero `backdrop-filter` transitions.
 */
export function buildArtSceneThemeCss(themeInput, isDark = true, artCfg = {}) {
  const theme = typeof themeInput === 'string'
    ? resolveArtTheme(themeInput)
    : (themeInput && themeInput.palette ? themeInput : BUILTIN_ART_THEMES[0]);
  const pol = isDark ? theme.palette.dark : theme.palette.light;
  const backdropMode = ['off', 'blur', 'edge', 'immersed'].includes(artCfg.chatBackdrop)
    ? artCfg.chatBackdrop
    : 'edge';
  const veilOpacity = Math.max(0.32, Math.min(0.96, Number(artCfg.veilOpacity ?? 0.78) || 0.78));
  // Split readability veil across surface tint + single subtle stage veil so WebGL2 ink/star/impasto art breathes clearly without double-fogging
  const chatAlpha = backdropMode === 'off'
    ? 1
    : backdropMode === 'immersed'
      ? Math.max(0.22, Math.min(0.48, veilOpacity - 0.42))
      : backdropMode === 'blur'
        ? Math.max(0.46, Math.min(0.74, veilOpacity - 0.10))
        : Math.max(0.42, Math.min(0.70, veilOpacity - 0.14));
  const sidebarAlpha = backdropMode === 'off'
    ? 1
    : backdropMode === 'immersed'
      ? Math.max(0.28, Math.min(0.54, veilOpacity - 0.36))
      : backdropMode === 'blur'
        ? Math.max(0.50, Math.min(0.78, veilOpacity - 0.08))
        : Math.max(0.46, Math.min(0.74, veilOpacity - 0.12));
  const veilCoreAlpha = backdropMode === 'off'
    ? 0.96
    : backdropMode === 'immersed'
      ? Math.max(0.08, Math.min(0.24, veilOpacity - 0.62))
      : backdropMode === 'blur'
        ? Math.max(0.18, Math.min(0.44, veilOpacity - 0.42))
        : Math.max(0.14, Math.min(0.42, veilOpacity - 0.44));
  const veilEdgeAlpha = backdropMode === 'off'
    ? 0.96
    : backdropMode === 'immersed'
      ? Math.max(0.04, veilCoreAlpha - 0.08)
      : backdropMode === 'edge'
        ? Math.max(0.06, Math.min(0.20, veilCoreAlpha - 0.24))
        : veilCoreAlpha;

  const extraSafeCss = theme.baseCss && scanUnsafeCssText(theme.baseCss).length === 0 ? theme.baseCss : '';
  const themeVars = [
    `  --ds-art-shell: ${pol.shell};`,
    `  --ds-art-bg: ${pol.bg};`,
    `  --ds-art-card: ${pol.card};`,
    `  --ds-art-popover: ${pol.popover};`,
    `  --ds-art-fg: ${pol.fg};`,
    `  --ds-art-fg2: ${pol.fg2};`,
    `  --ds-art-muted: ${pol.muted};`,
    `  --ds-art-accent: ${pol.accent};`,
    `  --ds-art-accent-fg: ${pol.accentFg};`,
    `  --ds-art-border: ${pol.border};`,
    `  --ag-bg-rgb: ${pol.bgRgb};`,
    `  --ag-shell-rgb: ${pol.shellRgb};`,
    `  --prism-native-floor: ${pol.bg};`,
    `  --prism-surface-chat: rgba(${pol.bgRgb}, ${chatAlpha.toFixed(2)});`,
    `  --prism-surface-sidebar: rgba(${pol.shellRgb}, ${sidebarAlpha.toFixed(2)});`,
    `  --prism-surface-composer: ${pol.popover};`,
    `  --prism-fg: ${pol.fg};`,
    `  --prism-accent: ${pol.accent};`,
    `  --prism-border-hairline: ${pol.border};`,
  ].join('\n');

  const veilBg = backdropMode === 'edge'
    ? `linear-gradient(90deg, rgba(${pol.bgRgb}, ${veilEdgeAlpha.toFixed(2)}) 0%, rgba(${pol.bgRgb}, ${veilCoreAlpha.toFixed(2)}) 20%, rgba(${pol.bgRgb}, ${veilCoreAlpha.toFixed(2)}) 80%, rgba(${pol.bgRgb}, ${veilEdgeAlpha.toFixed(2)}) 100%)`
    : `rgba(${pol.bgRgb}, ${veilCoreAlpha.toFixed(2)})`;

  return [
    `/* DreamSkin Prism v5 Art Scene (${theme.id}, ${isDark ? 'dark' : 'light'}, backdrop=${backdropMode}) */`,
    `html[data-ds-art-scene="on"][data-prism-art-scene="${theme.id}"] {`,
    themeVars,
    '}',
    `html[data-agy-prism-skin][data-prism-art-scene="${theme.id}"] {`,
    themeVars,
    '}',
    `html[data-ds-art-scene="on"] body,`,
    `html[data-prism-art-scene="${theme.id}"] body {`,
    `  isolation: isolate;`,
    `  background-color: transparent !important;`,
    `  background-image: none !important;`,
    `}`,
    `html[data-ds-art-scene="on"][data-has-browser-hole="true"],`,
    `html[data-ds-art-scene="on"][data-has-browser-hole="true"] body,`,
    `html[data-ds-art-scene="on"] body[data-has-browser-hole="true"],`,
    `html[data-prism-art-scene="${theme.id}"][data-has-browser-hole="true"],`,
    `html[data-prism-art-scene="${theme.id}"][data-has-browser-hole="true"] body,`,
    `html[data-prism-art-scene="${theme.id}"] body[data-has-browser-hole="true"] {`,
    `  background-color: transparent !important;`,
    `  background-image: none !important;`,
    `}`,
    `#ds-art-scene-layer {`,
    `  position: fixed; inset: 0; z-index: -1; pointer-events: none; overflow: hidden;`,
    `  background: ${isDark ? theme.stageFallback.dark : theme.stageFallback.light};`,
    `  clip-path: var(--prism-hole-clip, none);`,
    `}`,
    `#ds-art-scene-layer > canvas {`,
    `  position: absolute; inset: 0; width: 100%; height: 100%; display: block; pointer-events: none;`,
    `}`,
    `#ds-art-scene-layer .ds-art-veil {`,
    `  position: absolute; inset: 0; pointer-events: none;`,
    `  background: ${veilBg};`,
    `}`,
    extraSafeCss,
  ].filter(Boolean).join('\n');
}
