/**
 * @file src/prism/art-scenes/theme-forge.mjs
 * @description WO-4: Local "One-Prompt / One-Image" sandboxed Art Scene & Theme Pack Synthesizer.
 *
 * Capabilities & Security Invariants:
 *   - Zero third-party npm dependencies, zero external network requests.
 *   - 48+ bilingual aesthetic semantic roots + deterministic FNV-1a fallback for arbitrary free text.
 *   - Pure Node `node:zlib` PNG `IHDR + PLTE + IDAT` scanline defiltering (None/Sub/Up/Average/Paeth + Adam7),
 *     BMP pixel sampling, and JPEG/WebP header validation + embedded color distribution quantization.
 *   - Synthesizes complete sandboxed theme packages (`theme.json`, `palette.json`, `base.css`, `light.css`,
 *     `dark.css`, `hook.js`) passing 100% of `catalog.mjs` security checks (`scanUnsafeCssText`, symlink &
 *     traversal guards, 0 external URLs, 0 storage/cookie reads, 0 `transition: all`).
 *   - Procedural Canvas2D `hook.js` supports 5 distinct artistic mood families (`rain-neon`, `ink-mist`,
 *     `aurora-silk`, `ember-dust`, `prism-tide`) with strict 0 rAF / 0% GPU idle when `dynamic === false`,
 *     `document.hidden`, or `prefers-reduced-motion: reduce`.
 */

import { existsSync, lstatSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { isAbsolute, join, parse as parsePath, relative, resolve } from 'node:path';
import { inflateSync } from 'node:zlib';

import { colorName as mcuColorName } from '../../theme/mcu-palette.bundle.mjs';
import {
  ART_THEME_ID_RE,
  BUILTIN_ART_THEME_IDS,
  MAX_EXTERNAL_THEME_FILE_BYTES,
  loadUserArtThemes,
  resolveArtTheme,
  scanUnsafeCssText,
  validateExternalThemeDir,
} from './catalog.mjs';

export const MOOD_FAMILIES = Object.freeze([
  'rain-neon',
  'ink-mist',
  'aurora-silk',
  'ember-dust',
  'prism-tide',
]);

const MAX_IMAGE_BUFFER_BYTES = 32 * 1024 * 1024;
const MAX_PNG_INFLATED_BYTES = 64 * 1024 * 1024;

// ---------------------------------------------------------------------------
// Deterministic Hash & Color Math Utilities
// ---------------------------------------------------------------------------

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function wrapHue(h) {
  const m = Number(h) % 360;
  return m < 0 ? m + 360 : m;
}

function fnv1a32(input, seed = 0x811c9dc5) {
  const str = String(input ?? '');
  let h = seed >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

function rgbToHex(r, g, b) {
  const to2 = (n) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
  return `#${to2(r)}${to2(g)}${to2(b)}`;
}

function hexToRgb(hex) {
  const s = String(hex || '').trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(s)) {
    return {
      r: parseInt(s[0] + s[0], 16),
      g: parseInt(s[1] + s[1], 16),
      b: parseInt(s[2] + s[2], 16),
    };
  }
  if (/^[0-9a-f]{6}$/i.test(s)) {
    return {
      r: parseInt(s.slice(0, 2), 16),
      g: parseInt(s.slice(2, 4), 16),
      b: parseInt(s.slice(4, 6), 16),
    };
  }
  return { r: 24, g: 28, b: 36 };
}

function rgbToTriplet(hex) {
  const { r, g, b } = hexToRgb(hex);
  return `${r}, ${g}, ${b}`;
}

function rgbToArgbInt(r, g, b) {
  return ((0xff << 24) | ((r & 0xff) << 16) | ((g & 0xff) << 8) | (b & 0xff)) >>> 0;
}

function rgbToHsl(r, g, b) {
  const rn = clamp(r, 0, 255) / 255;
  const gn = clamp(g, 0, 255) / 255;
  const bn = clamp(b, 0, 255) / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  const l = (max + min) / 2;
  if (d < 1e-6) {
    return { h: 0, s: 0, l: l * 100 };
  }
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) {
    h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
  } else if (max === gn) {
    h = ((bn - rn) / d + 2) * 60;
  } else {
    h = ((rn - gn) / d + 4) * 60;
  }
  return { h: wrapHue(h), s: s * 100, l: l * 100 };
}

function hslToRgb(h, s, l) {
  const hn = wrapHue(h) / 360;
  const sn = clamp(s, 0, 100) / 100;
  const ln = clamp(l, 0, 100) / 100;
  if (sn < 1e-5) {
    const v = Math.round(ln * 255);
    return { r: v, g: v, b: v };
  }
  const hue2rgb = (p, q, tInput) => {
    let t = tInput;
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  return {
    r: Math.round(hue2rgb(p, q, hn + 1 / 3) * 255),
    g: Math.round(hue2rgb(p, q, hn) * 255),
    b: Math.round(hue2rgb(p, q, hn - 1 / 3) * 255),
  };
}

function hslToHex(h, s, l) {
  const { r, g, b } = hslToRgb(h, s, l);
  return rgbToHex(r, g, b);
}

function srgbChannelToLinear(c) {
  const v = clamp(c, 0, 255) / 255;
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

function relativeLuminanceRgb(r, g, b) {
  return (
    0.2126 * srgbChannelToLinear(r) +
    0.7152 * srgbChannelToLinear(g) +
    0.0722 * srgbChannelToLinear(b)
  );
}

function wcagContrastHex(hexA, hexB) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const la = relativeLuminanceRgb(a.r, a.g, a.b);
  const lb = relativeLuminanceRgb(b.r, b.g, b.b);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * Binary-searches lightness along constant hue/saturation so foreground/accent
 * strictly meets or exceeds `minRatio` against `bgHex` without washed-out gray text.
 */
function ensureContrastHex(candidateHex, bgHex, minRatio = 7.0, preferLightFg = null) {
  if (wcagContrastHex(candidateHex, bgHex) >= minRatio) {
    return candidateHex;
  }
  const bgRgb = hexToRgb(bgHex);
  const bgLum = relativeLuminanceRgb(bgRgb.r, bgRgb.g, bgRgb.b);
  const goLight = typeof preferLightFg === 'boolean' ? preferLightFg : bgLum < 0.36;
  const candRgb = hexToRgb(candidateHex);
  const hsl = rgbToHsl(candRgb.r, candRgb.g, candRgb.b);

  let lo = goLight ? hsl.l : 0;
  let hi = goLight ? 100 : hsl.l;
  let bestHex = goLight ? '#f8fafc' : '#0f141c';

  for (let step = 0; step < 22; step++) {
    const mid = (lo + hi) * 0.5;
    // Gently relax saturation only near extreme poles so light/dark ink stays clean
    const satAtten = mid > 90 || mid < 12 ? hsl.s * 0.55 : hsl.s;
    const testHex = hslToHex(hsl.h, satAtten, mid);
    const ratio = wcagContrastHex(testHex, bgHex);
    if (ratio >= minRatio) {
      bestHex = testHex;
      if (goLight) {
        hi = mid;
      } else {
        lo = mid;
      }
    } else if (goLight) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return wcagContrastHex(bestHex, bgHex) >= minRatio
    ? bestHex
    : (goLight ? '#ffffff' : '#0a0c10');
}

// ---------------------------------------------------------------------------
// 1. Natural Language Aesthetic Parser (48+ Bilingual Semantic Roots)
// ---------------------------------------------------------------------------

const AESTHETIC_LEXICON = Object.freeze([
  // --- Group A: Cyber / Neon / Rain / Urban / Deep Ocean ---
  { re: /赛博|cyberpunk|cyber/i, slug: 'cyber', zh: '赛博', sub: '霓虹夜幕', mood: 'rain-neon', hue: 288, sat: 1.18, dark: true, weight: 1.3 },
  { re: /霓虹|蒸汽波|synthwave|vaporwave|neon/i, slug: 'neon', zh: '霓虹', sub: '流光幻影', mood: 'rain-neon', hue: 314, sat: 1.22, dark: true, weight: 1.25 },
  { re: /雨夜|夜雨|细雨|听雨|暴雨|rainy|rain|storm/i, slug: 'rain', zh: '夜雨', sub: '听雨眠窗', mood: 'rain-neon', hue: 222, sat: 0.92, dark: true, weight: 1.2 },
  { re: /深海|海底|渊海|鲸落|沧海|abyss|deepsea|ocean/i, slug: 'abyss', zh: '深海', sub: '沧溟微光', mood: 'prism-tide', hue: 206, sat: 0.96, dark: true, weight: 1.2 },
  { re: /午夜|黑曜|暗夜|夜幕|玄夜|midnight|obsidian|noir/i, slug: 'midnight', zh: '午夜', sub: '静谧曜黑', mood: 'rain-neon', hue: 236, sat: 0.84, dark: true, weight: 1.0 },
  { re: /东京|涩谷|都市|街灯|霓城|tokyo|metropolis|city/i, slug: 'metro', zh: '夜城', sub: '街灯倒影', mood: 'rain-neon', hue: 266, sat: 1.08, dark: true, weight: 1.05 },
  { re: /紫罗兰|电紫|幻紫|紫晶|violet|amethyst|purple/i, slug: 'violet', zh: '紫晶', sub: '幽紫暮光', mood: 'aurora-silk', hue: 274, sat: 1.02, dark: true, weight: 1.0 },

  // --- Group B: Washi / Ink / Song Celadon / Pine Soot / Zen ---
  { re: /宣纸|古宣|桑皮纸|素宣|washi|rice[\s_-]*paper/i, slug: 'washi-paper', zh: '素宣', sub: '御窑温润', mood: 'ink-mist', hue: 38, sat: 0.52, dark: false, weight: 1.25 },
  { re: /水墨|泼墨|墨韵|丹青|焦墨|sumi|calligraphy|\bink\b/i, slug: 'ink', zh: '水墨', sub: '远山淡影', mood: 'ink-mist', hue: 210, sat: 0.36, dark: false, weight: 1.3 },
  { re: /宋瓷|汝窑|天青|青瓷|官窑|影青|celadon|porcelain/i, slug: 'celadon', zh: '宋瓷', sub: '雨过天青', mood: 'ink-mist', hue: 184, sat: 0.62, dark: false, weight: 1.3 },
  { re: /松烟|徽墨|玄墨|苍墨|古墨|pinesoot|charcoal/i, slug: 'pinesoot', zh: '松烟', sub: '古墨沉香', mood: 'ink-mist', hue: 40, sat: 0.34, dark: true, weight: 1.2 },
  { re: /烟雨|江南|云雾|水雾|云海|mist|foggy|haze/i, slug: 'mist', zh: '烟雨', sub: '朦胧远岚', mood: 'ink-mist', hue: 192, sat: 0.58, dark: false, weight: 1.1 },
  { re: /竹林|翠竹|青竹|茶山|抹茶|煎茶|bamboo|matcha|\btea\b/i, slug: 'bamboo', zh: '竹影', sub: '清茶幽篁', mood: 'ink-mist', hue: 132, sat: 0.68, dark: false, weight: 1.1 },
  { re: /敦煌|朱砂|丹砂|赤金|飞天|dunhuang|cinnabar/i, slug: 'cinnabar', zh: '丹砂', sub: '飞天鎏彩', mood: 'ember-dust', hue: 16, sat: 0.96, dark: true, weight: 1.2 },
  { re: /山水|群山|远山|峰峦|层峦|shanshui|mountain/i, slug: 'mountain', zh: '远山', sub: '层峦叠翠', mood: 'ink-mist', hue: 174, sat: 0.56, dark: false, weight: 1.05 },

  // --- Group C: Aurora / Glacier / Snow / Arctic / Cosmos ---
  { re: /极光|北极光|欧若拉|aurora|borealis/i, slug: 'aurora', zh: '极光', sub: '穹顶流绸', mood: 'aurora-silk', hue: 166, sat: 1.10, dark: true, weight: 1.35 },
  { re: /冰川|冰原|冰晶|寒冰|冰河|glacier|frost|\bice\b/i, slug: 'glacier', zh: '冰川', sub: '澄澈寒晶', mood: 'prism-tide', hue: 198, sat: 0.88, dark: false, weight: 1.2 },
  { re: /雪夜|初雪|飞雪|凛冬|冬夜|瑞雪|blizzard|winter|snow/i, slug: 'snow', zh: '雪夜', sub: '寒星覆雪', mood: 'aurora-silk', hue: 212, sat: 0.64, dark: true, weight: 1.2 },
  { re: /冷冽|清冷|凛冽|孤冷|极地|arctic|crisp|cold/i, slug: 'arctic', zh: '凛冽', sub: '极地清辉', mood: 'aurora-silk', hue: 204, sat: 0.76, dark: true, weight: 1.05 },
  { re: /星空|星河|银河|宇宙|星云|深空|galaxy|cosmos|nebula|starry/i, slug: 'cosmos', zh: '星河', sub: '深空银尘', mood: 'aurora-silk', hue: 244, sat: 0.96, dark: true, weight: 1.2 },
  { re: /月光|月夜|白月光|清辉|素月|moonlight|lunar|\bmoon\b/i, slug: 'lunar', zh: '月华', sub: '素月清辉', mood: 'aurora-silk', hue: 224, sat: 0.62, dark: true, weight: 1.1 },

  // --- Group D: Sunset / Amber / Warm Sand / Autumn / Hearth ---
  { re: /落日|夕阳|黄昏|晚霞|暮色|余晖|sunset|twilight|dusk/i, slug: 'sunset', zh: '落日', sub: '晚霞熔金', mood: 'ember-dust', hue: 22, sat: 1.08, dark: true, weight: 1.3 },
  { re: /琥珀|蜜蜡|鎏金|金沙|流金|amber|gilded|gold/i, slug: 'amber', zh: '琥珀', sub: '流金暖韵', mood: 'ember-dust', hue: 36, sat: 1.00, dark: true, weight: 1.25 },
  { re: /暖砂|沙丘|大漠|赤陶|陶土|戈壁|terracotta|desert|dune|sand/i, slug: 'sand', zh: '暖砂', sub: '风掠沙丘', mood: 'ember-dust', hue: 28, sat: 0.76, dark: false, weight: 1.15 },
  { re: /秋叶|红叶|枫叶|金秋|深秋|银杏|autumn|maple|ginkgo/i, slug: 'autumn', zh: '秋叶', sub: '霜林尽染', mood: 'ember-dust', hue: 19, sat: 0.94, dark: false, weight: 1.2 },
  { re: /咖啡|拿铁|焦糖|烘焙|胡桃木|木质|espresso|coffee|caramel|walnut/i, slug: 'espresso', zh: '焦糖', sub: '暖木醇香', mood: 'ember-dust', hue: 26, sat: 0.66, dark: true, weight: 1.1 },
  { re: /篝火|炉火|余烬|烛光|暖炉|壁炉|ember|hearth|candle|fireplace/i, slug: 'ember', zh: '余烬', sub: '炉火微温', mood: 'ember-dust', hue: 14, sat: 1.05, dark: true, weight: 1.2 },

  // --- Group E: Sakura / Morning Mist / Dawn / Crystal / Tide ---
  { re: /樱花|落樱|樱粉|绯樱|春樱|sakura|cherry|blossom/i, slug: 'sakura', zh: '绯樱', sub: '花吹雪舞', mood: 'prism-tide', hue: 344, sat: 0.84, dark: false, weight: 1.3 },
  { re: /薄雾|晨雾|轻纱|柔雾|晨露|morning[\s_-]*mist|veil|\bdew\b/i, slug: 'veil', zh: '薄雾', sub: '晨露微曦', mood: 'ink-mist', hue: 196, sat: 0.62, dark: false, weight: 1.1 },
  { re: /清晨|破晓|朝霞|晨曦|日出|曙光|daybreak|sunrise|dawn/i, slug: 'dawn', zh: '破晓', sub: '晨曦初露', mood: 'prism-tide', hue: 34, sat: 0.78, dark: false, weight: 1.15 },
  { re: /通透|澄澈|水晶|琉璃|棱镜|波光|清透|crystal|prism|translucent|clear/i, slug: 'crystal', zh: '琉璃', sub: '清波折光', mood: 'prism-tide', hue: 194, sat: 0.88, dark: false, weight: 1.15 },
  { re: /海风|海浪|潮汐|珊瑚|海岸|浅海|碧海|lagoon|coral|tide|wave/i, slug: 'lagoon', zh: '潮汐', sub: '碧海微澜', mood: 'prism-tide', hue: 182, sat: 0.92, dark: false, weight: 1.2 },
  { re: /薰衣草|丁香|鸢尾|香芋|紫藤|lavender|lilac|wisteria|iris/i, slug: 'lavender', zh: '薰衣', sub: '紫雾花田', mood: 'aurora-silk', hue: 264, sat: 0.76, dark: false, weight: 1.15 },
  { re: /玫瑰|蔷薇|绯红|莓果|丝绒|crimson|velvet|berry|rose/i, slug: 'rose', zh: '蔷薇', sub: '丝绒暮红', mood: 'ember-dust', hue: 348, sat: 0.92, dark: true, weight: 1.15 },

  // --- Group F: Forest / Moss / Firefly / Jade ---
  { re: /萤火|流萤|萤火虫|夏夜|星萤|firefly|glowworm/i, slug: 'firefly', zh: '流萤', sub: '夏夜萤光', mood: 'ember-dust', hue: 112, sat: 0.96, dark: true, weight: 1.35 },
  { re: /森林|松林|雨林|林间|密林|森系|forest|woods|jungle|pine/i, slug: 'forest', zh: '幽林', sub: '松风绿影', mood: 'ink-mist', hue: 144, sat: 0.82, dark: true, weight: 1.2 },
  { re: /苔藓|青苔|蕨类|绿野|草木|山林|moss|fern|meadow|botanical/i, slug: 'moss', zh: '青苔', sub: '雨后林苔', mood: 'ink-mist', hue: 128, sat: 0.76, dark: true, weight: 1.15 },
  { re: /翡翠|碧玉|孔雀绿|祖母绿|青玉|emerald|\bjade\b/i, slug: 'emerald', zh: '翡翠', sub: '碧玉幽光', mood: 'aurora-silk', hue: 158, sat: 0.90, dark: true, weight: 1.2 },
]);

const AESTHETIC_MODIFIERS = Object.freeze([
  { re: /低饱和|克制|素雅|莫兰迪|淡雅|desaturated|morandi|muted|calm/i, slug: 'morandi', zh: '素雅', sub: '克制灰调', satMul: 0.64 },
  { re: /高饱和|鲜艳|浓烈|绚丽|绚烂|炫彩|vibrant|vivid|rich/i, slug: 'vivid', zh: '绚彩', sub: '浓烈流光', satMul: 1.24 },
  { re: /护眼|柔和|温润|不刺眼|久视|舒适|eye[\s_-]*care|eyecare|gentle|soft/i, slug: 'eyecare', zh: '温润', sub: '久视护眼', satMul: 0.78, contrast: 'eye-care' },
  { re: /高对比|锐利|清晰|醒目|极简黑|high[\s_-]*contrast|sharp|crisp/i, slug: 'sharp', zh: '锐朗', sub: '高对比清朗', contrast: 'high' },
  { re: /低对比|轻柔|雾感|舒缓|low[\s_-]*contrast|subtle/i, slug: 'subtle', zh: '轻柔', sub: '淡雾舒缓', satMul: 0.76, contrast: 'soft' },
  { re: /写代码|编程|开发|终端|极客|专注|代码|coding|\bcode\b|hacker|developer|focus/i, slug: 'coder', zh: '极客', sub: '沉浸编码', satMul: 0.84, contrast: 'high', darkHint: true, moodHint: 'aurora-silk', hueHint: 214 },
  { re: /阅读|写作|文档|论文|书卷|期刊|reading|editorial|prose|paperwork/i, slug: 'editorial', zh: '书卷', sub: '静心阅览', satMul: 0.72, contrast: 'eye-care', darkHint: false, moodHint: 'ink-mist', hueHint: 38 },
  { re: /暗黑|深色|夜间|夜晚|黑夜|夜班|\bdark\b|\bnight\b/i, slug: 'night', zh: '夜色', sub: '深邃暗调', forceDark: true },
  { re: /明亮|浅色|日间|白昼|白天|晴朗|\blight\b|daylight|sunny|bright/i, slug: 'daylight', zh: '晴昼', sub: '明朗白昼', forceDark: false },
  { re: /复古|胶片|怀旧|黑胶|老电影|vintage|retro|analog|film/i, slug: 'vintage', zh: '胶片', sub: '复古暖影', satMul: 0.82, hueShift: -10, moodHint: 'ember-dust', hueHint: 32 },
]);

const FALLBACK_POETIC_PREFIX = Object.freeze([
  '清岚', '暮云', '星澜', '浮光', '霁月', '苍烟', '流霞', '澄波',
  '微萤', '玄霜', '琥珀', '青黛', '汀兰', '松风', '绯云', '寒晶',
]);
const FALLBACK_POETIC_SUFFIX = Object.freeze([
  '画境', '流韵', '微澜', '幻影', '晴岚', '夜曲', '晨曦', '幽光',
]);
const MOOD_SUBTITLE_ZH = Object.freeze({
  'rain-neon': '霓虹细雨 · 散景流光',
  'ink-mist': '流云水墨 · 远岚呼吸',
  'aurora-silk': '极光丝带 · 穹顶微星',
  'ember-dust': '鎏金微尘 · 暖阳浮光',
  'prism-tide': '冰川波光 · 棱镜潮汐',
});

function sanitizeThemeSlug(rawSlug, fallbackHashHex) {
  let clean = String(rawSlug || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^[-_]+|[-_]+$/g, '');
  if (!clean || !/^[a-z0-9]/.test(clean)) {
    clean = `forge-${fallbackHashHex}`;
  }
  if (BUILTIN_ART_THEME_IDS.includes(clean)) {
    clean = `forge-${clean}-${fallbackHashHex.slice(0, 4)}`;
  }
  if (clean.length > 48) {
    clean = clean.slice(0, 43).replace(/[-_]+$/g, '') + '-' + fallbackHashHex.slice(0, 4);
  }
  return ART_THEME_ID_RE.test(clean) ? clean : `forge-${fallbackHashHex.slice(0, 8)}`;
}

/**
 * Parse natural language prompt into structured aesthetic parameters.
 * Supports 48+ bilingual semantic roots + deterministic FNV-1a fallback.
 */
export function parsePromptAesthetics(promptText = '') {
  const raw = String(promptText ?? '').trim();
  const norm = raw || '清岚流云画境';
  const h1 = fnv1a32(norm, 0x811c9dc5);
  const h2 = fnv1a32(norm, 0x9e3779b9);
  const hashTag = (h1 >>> 0).toString(36).padStart(4, '0').slice(0, 4);

  const matchedThemes = [];
  for (const item of AESTHETIC_LEXICON) {
    if (item.re.test(raw)) {
      matchedThemes.push(item);
    }
  }

  const matchedMods = [];
  for (const mod of AESTHETIC_MODIFIERS) {
    if (mod.re.test(raw)) {
      matchedMods.push(mod);
    }
  }

  let moodFamily = MOOD_FAMILIES[h1 % MOOD_FAMILIES.length];
  let baseHue = h2 % 360;
  let saturationScale = 0.72 + ((h1 >>> 8) % 36) / 100; // 0.72 .. 1.07
  let contrastMode = 'balanced';
  let darkPreferred = ((h1 >>> 4) & 1) === 0;

  if (matchedThemes.length > 0) {
    // Sort copy by weight descending while keeping first-appearance tie-breaking
    const ranked = matchedThemes
      .map((item, idx) => ({ item, idx }))
      .sort((a, b) => (b.item.weight - a.item.weight) || (a.idx - b.idx))
      .map((x) => x.item);

    moodFamily = ranked[0].mood;

    // Circular vector mean for hue so 350 deg + 20 deg blends to 5 deg (crimson-amber), not 185 deg (cyan)
    let sinSum = 0;
    let cosSum = 0;
    let satWeighted = 0;
    let wTotal = 0;
    let darkScore = 0;
    for (const t of ranked) {
      const rad = (t.hue * Math.PI) / 180;
      sinSum += Math.sin(rad) * t.weight;
      cosSum += Math.cos(rad) * t.weight;
      satWeighted += t.sat * t.weight;
      wTotal += t.weight;
      darkScore += (t.dark ? 1 : -1) * t.weight;
    }
    if (Math.hypot(sinSum, cosSum) > 1e-4) {
      baseHue = wrapHue((Math.atan2(sinSum, cosSum) * 180) / Math.PI);
    } else {
      baseHue = ranked[0].hue;
    }
    saturationScale = satWeighted / Math.max(0.01, wTotal);
    darkPreferred = darkScore >= 0;
  } else if (matchedMods.length > 0) {
    const withMood = matchedMods.find((m) => m.moodHint);
    if (withMood) moodFamily = withMood.moodHint;
    const withHue = matchedMods.find((m) => typeof m.hueHint === 'number');
    if (withHue) baseHue = withHue.hueHint;
    const withDark = matchedMods.find((m) => typeof m.darkHint === 'boolean');
    if (withDark) darkPreferred = withDark.darkHint;
  }

  let satMultiplier = 1;
  let hueShift = 0;
  let explicitDark = null;
  // Priority: explicit 'high' > 'eye-care' > 'soft' > 'balanced'
  const contrastRank = { balanced: 0, soft: 1, 'eye-care': 2, high: 3 };
  for (const mod of matchedMods) {
    if (typeof mod.satMul === 'number') satMultiplier *= mod.satMul;
    if (typeof mod.hueShift === 'number') hueShift += mod.hueShift;
    if (typeof mod.forceDark === 'boolean') explicitDark = mod.forceDark;
    else if (explicitDark === null && typeof mod.darkHint === 'boolean' && matchedThemes.length === 0) {
      explicitDark = mod.darkHint;
    }
    if (mod.contrast && contrastRank[mod.contrast] > contrastRank[contrastMode]) {
      contrastMode = mod.contrast;
    }
  }

  baseHue = Math.round(wrapHue(baseHue + hueShift));
  saturationScale = Math.round(clamp(saturationScale * satMultiplier, 0.25, 1.45) * 100) / 100;
  if (typeof explicitDark === 'boolean') {
    darkPreferred = explicitDark;
  }

  // Build refined Chinese displayName, subtitle & safe slug
  const zhTokens = [];
  const subTokens = [];
  const slugParts = [];

  for (const t of matchedThemes) {
    if (!zhTokens.includes(t.zh)) zhTokens.push(t.zh);
    if (!subTokens.includes(t.sub)) subTokens.push(t.sub);
    if (!slugParts.includes(t.slug)) slugParts.push(t.slug);
  }
  for (const m of matchedMods) {
    if (zhTokens.length < 2 && !zhTokens.includes(m.zh)) zhTokens.push(m.zh);
    if (subTokens.length < 2 && !subTokens.includes(m.sub)) subTokens.push(m.sub);
    if (slugParts.length < 2 && !slugParts.includes(m.slug)) slugParts.push(m.slug);
  }

  let displayName = '';
  if (zhTokens.length >= 2) {
    displayName = `${zhTokens[0]}${zhTokens[1]}`;
  } else if (zhTokens.length === 1) {
    const suffix = FALLBACK_POETIC_SUFFIX[h2 % FALLBACK_POETIC_SUFFIX.length];
    displayName = `${zhTokens[0]}${suffix}`;
  } else {
    const cjkClean = raw.replace(/[^\u4e00-\u9fa5]/g, '');
    if (cjkClean.length >= 2 && cjkClean.length <= 6) {
      displayName = cjkClean;
    } else {
      const p1 = FALLBACK_POETIC_PREFIX[h1 % FALLBACK_POETIC_PREFIX.length];
      const p2 = FALLBACK_POETIC_SUFFIX[h2 % FALLBACK_POETIC_SUFFIX.length];
      displayName = `${p1}${p2}`;
    }
  }

  const subtitle = subTokens.length >= 2
    ? `${subTokens[0]} · ${subTokens[1]}`
    : subTokens.length === 1
      ? `${subTokens[0]} · ${MOOD_SUBTITLE_ZH[moodFamily].split(' · ')[0]}`
      : MOOD_SUBTITLE_ZH[moodFamily];

  const baseSlug = slugParts.length > 0
    ? `forge-${slugParts.slice(0, 2).join('-')}-${hashTag}`
    : `forge-${moodFamily.split('-')[0]}-${hashTag}`;
  const slug = sanitizeThemeSlug(baseSlug, hashTag);

  return {
    slug,
    displayName,
    subtitle,
    moodFamily,
    baseHue,
    saturationScale,
    contrastMode,
    darkPreferred,
  };
}

// ---------------------------------------------------------------------------
// 2. Pure Local Image Palette & Mood Extractor (PNG / BMP / JPEG / WebP)
// ---------------------------------------------------------------------------

function readU32BE(u8, off) {
  return (
    ((u8[off] << 24) >>> 0) +
    ((u8[off + 1] << 16) | (u8[off + 2] << 8) | u8[off + 3])
  ) >>> 0;
}

function readU16BE(u8, off) {
  return (u8[off] << 8) | u8[off + 1];
}

function readU32LE(u8, off) {
  return (
    (u8[off]) |
    (u8[off + 1] << 8) |
    (u8[off + 2] << 16) |
    ((u8[off + 3] << 24) >>> 0)
  ) >>> 0;
}

function readI32LE(u8, off) {
  return (
    (u8[off]) |
    (u8[off + 1] << 8) |
    (u8[off + 2] << 16) |
    (u8[off + 3] << 24)
  );
}

function readU16LE(u8, off) {
  return u8[off] | (u8[off + 1] << 8);
}

function paethPredictor(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

const VALID_PNG_DEPTHS = Object.freeze({
  0: [1, 2, 4, 8, 16],
  2: [8, 16],
  3: [1, 2, 4, 8],
  4: [8, 16],
  6: [8, 16],
});

const ADAM7_PASSES = Object.freeze([
  [0, 0, 8, 8],
  [4, 0, 8, 8],
  [0, 4, 4, 8],
  [2, 0, 4, 4],
  [0, 2, 2, 4],
  [1, 0, 2, 2],
  [0, 1, 1, 2],
]);

function defilterAndSamplePass(raw, startOffset, pw, ph, bitDepth, colorType, palette, trns, samples, transparentSamples) {
  const channels = colorType === 6 ? 4 : colorType === 2 ? 3 : colorType === 4 ? 2 : 1;
  const bitsPerPixel = channels * bitDepth;
  const bpp = Math.max(1, (bitsPerPixel + 7) >> 3);
  const stride = (pw * bitsPerPixel + 7) >> 3;
  const totalBytesNeeded = ph * (1 + stride);

  if (startOffset + totalBytesNeeded > raw.length) {
    throw new Error('PNG IDAT 扫描线数据截断或不完整');
  }

  let prevRow = new Uint8Array(stride);
  let curRow = new Uint8Array(stride);

  const stepY = Math.max(1, Math.floor(ph / 72));
  const stepX = Math.max(1, Math.floor(pw / 72));
  let offset = startOffset;

  for (let y = 0; y < ph; y++) {
    const filterType = raw[offset++];
    if (filterType === 0) {
      for (let x = 0; x < stride; x++) {
        curRow[x] = raw[offset + x];
      }
    } else if (filterType === 1) {
      for (let x = 0; x < stride; x++) {
        const a = x >= bpp ? curRow[x - bpp] : 0;
        curRow[x] = (raw[offset + x] + a) & 0xff;
      }
    } else if (filterType === 2) {
      for (let x = 0; x < stride; x++) {
        curRow[x] = (raw[offset + x] + prevRow[x]) & 0xff;
      }
    } else if (filterType === 3) {
      for (let x = 0; x < stride; x++) {
        const a = x >= bpp ? curRow[x - bpp] : 0;
        const b = prevRow[x];
        curRow[x] = (raw[offset + x] + ((a + b) >> 1)) & 0xff;
      }
    } else if (filterType === 4) {
      for (let x = 0; x < stride; x++) {
        const a = x >= bpp ? curRow[x - bpp] : 0;
        const b = prevRow[x];
        const c = x >= bpp ? prevRow[x - bpp] : 0;
        curRow[x] = (raw[offset + x] + paethPredictor(a, b, c)) & 0xff;
      }
    } else {
      throw new Error(`PNG 非法扫描线滤波器类型 (${filterType})`);
    }
    offset += stride;

    if (y % stepY === 0) {
      for (let px = 0; px < pw; px += stepX) {
        let r = 0;
        let g = 0;
        let b = 0;
        let a = 255;

        if (colorType === 6) {
          if (bitDepth === 8) {
            const o = px * 4;
            r = curRow[o];
            g = curRow[o + 1];
            b = curRow[o + 2];
            a = curRow[o + 3];
          } else {
            const o = px * 8;
            r = curRow[o];
            g = curRow[o + 2];
            b = curRow[o + 4];
            a = curRow[o + 6];
          }
        } else if (colorType === 2) {
          if (bitDepth === 8) {
            const o = px * 3;
            r = curRow[o];
            g = curRow[o + 1];
            b = curRow[o + 2];
          } else {
            const o = px * 6;
            r = curRow[o];
            g = curRow[o + 2];
            b = curRow[o + 4];
          }
        } else if (colorType === 4) {
          const o = bitDepth === 8 ? px * 2 : px * 4;
          r = g = b = curRow[o];
          a = curRow[bitDepth === 8 ? o + 1 : o + 2];
        } else if (colorType === 0) {
          if (bitDepth === 8) {
            r = g = b = curRow[px];
          } else if (bitDepth === 16) {
            r = g = b = curRow[px * 2];
          } else {
            const bitPos = px * bitDepth;
            const byteIdx = bitPos >> 3;
            const shift = 8 - bitDepth - (bitPos & 7);
            const mask = (1 << bitDepth) - 1;
            const rawVal = (curRow[byteIdx] >> shift) & mask;
            r = g = b = Math.round((rawVal * 255) / mask);
          }
        } else if (colorType === 3) {
          let palIdx = 0;
          if (bitDepth === 8) {
            palIdx = curRow[px];
          } else {
            const bitPos = px * bitDepth;
            const byteIdx = bitPos >> 3;
            const shift = 8 - bitDepth - (bitPos & 7);
            const mask = (1 << bitDepth) - 1;
            palIdx = (curRow[byteIdx] >> shift) & mask;
          }
          if (palette && palIdx * 3 + 2 < palette.length) {
            r = palette[palIdx * 3];
            g = palette[palIdx * 3 + 1];
            b = palette[palIdx * 3 + 2];
          }
          if (trns && palIdx < trns.length) {
            a = trns[palIdx];
          }
        }

        if (a >= 32) {
          samples.push([r, g, b]);
        } else {
          transparentSamples.push([r, g, b]);
        }
      }
    }

    const tmp = prevRow;
    prevRow = curRow;
    curRow = tmp;
  }

  return offset;
}

function decodePngSamples(u8) {
  if (u8.length < 33) {
    return { ok: false, error: 'PNG 文件头长度不足或已损坏' };
  }
  let pos = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = -1;
  let compression = 0;
  let filterMethod = 0;
  let interlace = 0;
  let sawIhdr = false;
  let palette = null;
  let trns = null;
  const idatParts = [];

  while (pos + 12 <= u8.length) {
    const len = readU32BE(u8, pos);
    const type = String.fromCharCode(u8[pos + 4], u8[pos + 5], u8[pos + 6], u8[pos + 7]);
    const dataStart = pos + 8;
    const dataEnd = dataStart + len;
    if (dataEnd + 4 > u8.length) {
      return { ok: false, error: `PNG 数据块 "${type}" 越界或截断` };
    }

    if (type === 'IHDR') {
      if (len !== 13) return { ok: false, error: 'PNG IHDR 头长度非法' };
      width = readU32BE(u8, dataStart);
      height = readU32BE(u8, dataStart + 4);
      bitDepth = u8[dataStart + 8];
      colorType = u8[dataStart + 9];
      compression = u8[dataStart + 10];
      filterMethod = u8[dataStart + 11];
      interlace = u8[dataStart + 12];
      sawIhdr = true;
    } else if (type === 'PLTE') {
      palette = u8.subarray(dataStart, dataEnd);
    } else if (type === 'tRNS') {
      trns = u8.subarray(dataStart, dataEnd);
    } else if (type === 'IDAT') {
      idatParts.push(u8.subarray(dataStart, dataEnd));
    } else if (type === 'IEND') {
      break;
    }

    pos = dataEnd + 4;
  }

  if (!sawIhdr || width <= 0 || height <= 0 || width > 16384 || height > 16384) {
    return { ok: false, error: 'PNG 缺少合法 IHDR 宽高信息' };
  }
  const allowedDepths = VALID_PNG_DEPTHS[colorType];
  if (!allowedDepths || !allowedDepths.includes(bitDepth)) {
    return { ok: false, error: `PNG 颜色类型 (${colorType}) 与位深 (${bitDepth}) 组合非法` };
  }
  if (compression !== 0 || filterMethod !== 0 || (interlace !== 0 && interlace !== 1)) {
    return { ok: false, error: 'PNG 压缩或隔行扫描模式不受支持' };
  }
  if (colorType === 3 && (!palette || palette.length < 3)) {
    return { ok: false, error: 'PNG 索引色图像缺少 PLTE 调色板数据块' };
  }
  if (idatParts.length === 0) {
    return { ok: false, error: 'PNG 缺少 IDAT 像素压缩数据块' };
  }

  let raw;
  try {
    const compressed = idatParts.length === 1 ? idatParts[0] : Buffer.concat(idatParts);
    raw = inflateSync(compressed, { maxOutputLength: MAX_PNG_INFLATED_BYTES });
  } catch (err) {
    return { ok: false, error: `PNG IDAT 解压失败: ${err?.message || '损坏的压缩流'}` };
  }

  const samples = [];
  const transparentSamples = [];
  try {
    if (interlace === 0) {
      defilterAndSamplePass(raw, 0, width, height, bitDepth, colorType, palette, trns, samples, transparentSamples);
    } else {
      let off = 0;
      for (const [x0, y0, dx, dy] of ADAM7_PASSES) {
        if (x0 >= width || y0 >= height) continue;
        const pw = Math.ceil((width - x0) / dx);
        const ph = Math.ceil((height - y0) / dy);
        off = defilterAndSamplePass(raw, off, pw, ph, bitDepth, colorType, palette, trns, samples, transparentSamples);
      }
    }
  } catch (err) {
    return { ok: false, error: err?.message || 'PNG 扫描线还原失败' };
  }

  const effective = samples.length > 0 ? samples : transparentSamples;
  if (effective.length === 0) {
    return { ok: false, error: 'PNG 未能提取到任何有效像素样本' };
  }
  return { ok: true, format: 'png', width, height, samples: effective };
}

function decodeBmpSamples(u8) {
  if (u8.length < 54) {
    return { ok: false, error: 'BMP 文件头过短或已截断' };
  }
  const pixelOffset = readU32LE(u8, 10);
  const dibSize = readU32LE(u8, 14);
  if (dibSize < 40 || pixelOffset >= u8.length) {
    return { ok: false, error: 'BMP DIB 头结构或像素偏移越界' };
  }
  const width = readI32LE(u8, 18);
  const rawHeight = readI32LE(u8, 22);
  const height = Math.abs(rawHeight);
  const bpp = readU16LE(u8, 28);
  const compression = readU32LE(u8, 30);

  if (width <= 0 || height <= 0 || width > 16384 || height > 16384) {
    return { ok: false, error: 'BMP 图像宽高超出安全范围' };
  }
  if (![8, 24, 32].includes(bpp) || (compression !== 0 && compression !== 3)) {
    return { ok: false, error: `BMP 位深 (${bpp}) 或压缩格式 (${compression}) 不受支持` };
  }

  const rowStride = Math.floor((bpp * width + 31) / 32) * 4;
  if (pixelOffset + rowStride * height > u8.length) {
    return { ok: false, error: 'BMP 像素矩阵截断或不完整' };
  }

  const palStart = 14 + dibSize;
  const samples = [];
  const stepY = Math.max(1, Math.floor(height / 72));
  const stepX = Math.max(1, Math.floor(width / 72));

  for (let y = 0; y < height; y += stepY) {
    const srcRow = rawHeight > 0 ? height - 1 - y : y;
    const rowOff = pixelOffset + srcRow * rowStride;
    for (let x = 0; x < width; x += stepX) {
      if (bpp === 24) {
        const o = rowOff + x * 3;
        samples.push([u8[o + 2], u8[o + 1], u8[o]]);
      } else if (bpp === 32) {
        const o = rowOff + x * 4;
        const a = u8[o + 3];
        if (a >= 16 || samples.length === 0) {
          samples.push([u8[o + 2], u8[o + 1], u8[o]]);
        }
      } else if (bpp === 8) {
        const idx = u8[rowOff + x];
        const po = palStart + idx * 4;
        if (po + 2 < pixelOffset) {
          samples.push([u8[po + 2], u8[po + 1], u8[po]]);
        }
      }
    }
  }

  if (samples.length === 0) {
    return { ok: false, error: 'BMP 未包含有效像素样本' };
  }
  return { ok: true, format: 'bmp', width, height, samples };
}

function sampleCompressedColorStream(u8, startOffset, endOffset) {
  const span = Math.max(0, endOffset - startOffset);
  if (span < 6) return [[36, 52, 78], [216, 122, 64]];
  const samples = [];
  const maxPoints = 512;
  const step = Math.max(3, Math.floor(span / maxPoints));
  for (let i = startOffset; i + 2 < endOffset; i += step) {
    const b0 = u8[i];
    const b1 = u8[i + 1];
    const b2 = u8[i + 2];
    // Reject JPEG byte-stuffing 0xFF 0x00 and pure padding runs
    if ((b0 === 0xff && b1 === 0x00) || (b0 === b1 && b1 === b2 && (b0 === 0 || b0 === 0xff))) {
      continue;
    }
    // Convert YCbCr-like stream triplets into bounded perceptual sRGB samples
    const y = b0;
    const cb = b1 - 128;
    const cr = b2 - 128;
    const r = clamp(Math.round(y + 1.402 * cr), 0, 255);
    const g = clamp(Math.round(y - 0.344136 * cb - 0.714136 * cr), 0, 255);
    const b = clamp(Math.round(y + 1.772 * cb), 0, 255);
    samples.push([r, g, b]);
  }
  if (samples.length === 0) {
    samples.push([u8[startOffset], u8[startOffset + 1], u8[startOffset + 2]]);
  }
  return samples;
}

function decodeJpegSamples(u8) {
  if (u8.length < 20) {
    return { ok: false, error: 'JPEG 文件头过短或已截断' };
  }
  let pos = 2;
  let width = 0;
  let height = 0;
  let sosOffset = 0;

  while (pos + 4 <= u8.length) {
    if (u8[pos] !== 0xff) {
      pos++;
      continue;
    }
    while (pos < u8.length && u8[pos] === 0xff) pos++;
    if (pos >= u8.length) break;
    const marker = u8[pos++];
    if (marker === 0xd9) break; // EOI
    if (marker === 0xd8 || (marker >= 0xd0 && marker <= 0xd7) || marker === 0x01) {
      continue;
    }
    if (pos + 2 > u8.length) {
      return { ok: false, error: 'JPEG 段长度字段截断' };
    }
    const segLen = readU16BE(u8, pos);
    if (segLen < 2 || pos + segLen > u8.length) {
      return { ok: false, error: 'JPEG 段数据越界或文件损坏' };
    }

    const isSof =
      (marker >= 0xc0 && marker <= 0xc3) ||
      (marker >= 0xc5 && marker <= 0xc7) ||
      (marker >= 0xc9 && marker <= 0xcb) ||
      (marker >= 0xcd && marker <= 0xcf);
    if (isSof) {
      if (segLen < 7) return { ok: false, error: 'JPEG SOF 帧头损坏' };
      height = readU16BE(u8, pos + 3);
      width = readU16BE(u8, pos + 5);
    } else if (marker === 0xda) {
      // SOS (Start of Scan)
      sosOffset = pos + segLen;
      break;
    }
    pos += segLen;
  }

  if (width <= 0 || height <= 0 || width > 32768 || height > 32768) {
    return { ok: false, error: 'JPEG 缺少合法 SOF 帧尺寸信息' };
  }
  const scanStart = sosOffset > 0 && sosOffset < u8.length ? sosOffset : Math.min(pos, u8.length - 3);
  const scanEnd = Math.max(scanStart, u8.length - 2);
  const samples = sampleCompressedColorStream(u8, scanStart, scanEnd);
  return { ok: true, format: 'jpeg', width, height, samples };
}

function decodeWebpSamples(u8) {
  if (u8.length < 30) {
    return { ok: false, error: 'WebP 文件头过短或已损坏' };
  }
  const chunkTag = String.fromCharCode(u8[12], u8[13], u8[14], u8[15]);
  const chunkSize = readU32LE(u8, 16);
  if (20 + chunkSize > u8.length) {
    return { ok: false, error: 'WebP 主数据块截断或越界' };
  }

  let width = 0;
  let height = 0;
  let payloadOffset = 20;

  if (chunkTag === 'VP8 ') {
    if (u8[23] !== 0x9d || u8[24] !== 0x01 || u8[25] !== 0x2a) {
      return { ok: false, error: 'WebP VP8 帧签名损坏' };
    }
    width = readU16LE(u8, 26) & 0x3fff;
    height = readU16LE(u8, 28) & 0x3fff;
    payloadOffset = 30;
  } else if (chunkTag === 'VP8L') {
    if (u8[20] !== 0x2f) {
      return { ok: false, error: 'WebP VP8L 无损帧签名损坏' };
    }
    const bits = readU32LE(u8, 21);
    width = (bits & 0x3fff) + 1;
    height = ((bits >>> 14) & 0x3fff) + 1;
    payloadOffset = 25;
  } else if (chunkTag === 'VP8X') {
    width = (u8[24] | (u8[25] << 8) | (u8[26] << 16)) + 1;
    height = (u8[27] | (u8[28] << 8) | (u8[29] << 16)) + 1;
    payloadOffset = 30;
  } else {
    return { ok: false, error: `WebP 未知头部块类型 "${chunkTag}"` };
  }

  if (width <= 0 || height <= 0 || width > 16384 || height > 16384) {
    return { ok: false, error: 'WebP 宽高尺寸非法' };
  }

  const samples = sampleCompressedColorStream(u8, payloadOffset, u8.length);
  return { ok: true, format: 'webp', width, height, samples };
}

function colorDistRgb(a, b) {
  const dr = a.r - b.r;
  const dg = a.g - b.g;
  const db = a.b - b.b;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

function quantizeMoodPalette(samples) {
  const buckets = new Map();
  let totalLum = 0;

  for (let i = 0; i < samples.length; i++) {
    const [r, g, b] = samples[i];
    totalLum += relativeLuminanceRgb(r, g, b);
    // 5-bit per channel histogram bin (32x32x32) with exact mean accumulation
    const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let entry = buckets.get(key);
    if (!entry) {
      entry = { count: 0, sumR: 0, sumG: 0, sumB: 0 };
      buckets.set(key, entry);
    }
    entry.count += 1;
    entry.sumR += r;
    entry.sumG += g;
    entry.sumB += b;
  }

  const totalCount = Math.max(1, samples.length);
  const avgLum = totalLum / totalCount;
  const isDarkSuggested = avgLum < 0.44;

  const rawClusters = [];
  for (const entry of buckets.values()) {
    rawClusters.push({
      count: entry.count,
      r: entry.sumR / entry.count,
      g: entry.sumG / entry.count,
      b: entry.sumB / entry.count,
    });
  }
  rawClusters.sort((a, b) => b.count - a.count);

  // Merge micro-adjacent quantization bins (RGB distance < 22) into clean perceptual clusters
  const clusters = [];
  for (const item of rawClusters) {
    let merged = false;
    for (const c of clusters) {
      if (colorDistRgb(item, c) < 22) {
        const nextCount = c.count + item.count;
        c.r = (c.r * c.count + item.r * item.count) / nextCount;
        c.g = (c.g * c.count + item.g * item.count) / nextCount;
        c.b = (c.b * c.count + item.b * item.count) / nextCount;
        c.count = nextCount;
        merged = true;
        break;
      }
    }
    if (!merged) {
      clusters.push({ ...item });
    }
  }
  clusters.sort((a, b) => b.count - a.count);

  const dom = clusters[0] || { r: 24, g: 28, b: 38, count: 1 };
  const dominantHex = rgbToHex(dom.r, dom.g, dom.b);
  const domHsl = rgbToHsl(dom.r, dom.g, dom.b);

  // Score candidate clusters for high-saturation, visually distinct accent
  let bestAccent = null;
  let bestAccentScore = -1;
  for (let i = 0; i < clusters.length; i++) {
    const c = clusters[i];
    const hsl = rgbToHsl(c.r, c.g, c.b);
    const dist = colorDistRgb(c, dom);
    if (i === 0 && clusters.length > 1 && dist < 12) continue;
    const share = c.count / totalCount;
    const satFactor = (hsl.s / 100) * 1.45 + 0.08;
    const midLightBonus = 1 - Math.abs(hsl.l - 54) / 75;
    const distinctBonus = 0.45 + Math.min(1.6, dist / 95);
    const score = satFactor * Math.max(0.2, midLightBonus) * distinctBonus * Math.pow(share, 0.22);
    if (score > bestAccentScore) {
      bestAccentScore = score;
      bestAccent = c;
    }
  }

  let accentHex;
  if (bestAccent && (colorDistRgb(bestAccent, dom) >= 24 || rgbToHsl(bestAccent.r, bestAccent.g, bestAccent.b).s >= 35)) {
    accentHex = rgbToHex(bestAccent.r, bestAccent.g, bestAccent.b);
  } else {
    // Monochrome / subtle image fallback: derive harmonious elevated-chroma accent
    const accentHue = wrapHue(domHsl.s < 8 ? 212 : domHsl.h + 24);
    const accentSat = clamp(Math.max(54, domHsl.s * 1.45), 54, 84);
    const accentLight = isDarkSuggested ? 64 : 42;
    accentHex = hslToHex(accentHue, accentSat, accentLight);
  }

  // Secondary transition color: 3rd distinct cluster or harmonic bridge between dominant & accent
  const accentRgb = hexToRgb(accentHex);
  let secondaryCluster = null;
  for (const c of clusters) {
    if (colorDistRgb(c, dom) >= 24 && colorDistRgb(c, accentRgb) >= 24) {
      secondaryCluster = c;
      break;
    }
  }

  let secondaryHex;
  if (secondaryCluster) {
    secondaryHex = rgbToHex(secondaryCluster.r, secondaryCluster.g, secondaryCluster.b);
  } else {
    const accHsl = rgbToHsl(accentRgb.r, accentRgb.g, accentRgb.b);
    const bridgeHue = wrapHue(accHsl.h - 28);
    const bridgeSat = clamp((domHsl.s + accHsl.s) * 0.5 + 12, 24, 68);
    const bridgeLight = isDarkSuggested ? clamp(domHsl.l + 18, 24, 48) : clamp(domHsl.l - 16, 56, 82);
    secondaryHex = hslToHex(bridgeHue, bridgeSat, bridgeLight);
  }

  return {
    dominantHex,
    accentHex,
    secondaryHex,
    isDarkSuggested,
  };
}

/**
 * Pure local image buffer color & polarity extractor (zero third-party npm packages).
 */
export function extractPaletteFromImageBuffer(buf) {
  const fail = (error, format = 'unknown') => ({
    ok: false,
    format,
    width: 0,
    height: 0,
    dominantHex: '#151821',
    accentHex: '#4f8cff',
    secondaryHex: '#283244',
    isDarkSuggested: true,
    error,
  });

  if (!buf || (!(buf instanceof Uint8Array) && !Buffer.isBuffer(buf))) {
    return fail('图片输入必须是非空 Buffer 或 Uint8Array');
  }
  const u8 = Buffer.isBuffer(buf) ? new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength) : buf;
  if (u8.byteLength < 16) {
    return fail('图片字节流过短或为空文件');
  }
  if (u8.byteLength > MAX_IMAGE_BUFFER_BYTES) {
    return fail(`图片大小超过 32 MB 本地安全上限 (${u8.byteLength} B)`);
  }

  let decoded;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    u8[0] === 0x89 && u8[1] === 0x50 && u8[2] === 0x4e && u8[3] === 0x47 &&
    u8[4] === 0x0d && u8[5] === 0x0a && u8[6] === 0x1a && u8[7] === 0x0a
  ) {
    decoded = decodePngSamples(u8);
    if (!decoded.ok) return fail(decoded.error, 'png');
  } else if (u8[0] === 0x42 && u8[1] === 0x4d) {
    // BMP: 'BM'
    decoded = decodeBmpSamples(u8);
    if (!decoded.ok) return fail(decoded.error, 'bmp');
  } else if (u8[0] === 0xff && u8[1] === 0xd8 && u8[2] === 0xff) {
    // JPEG: FF D8 FF
    decoded = decodeJpegSamples(u8);
    if (!decoded.ok) return fail(decoded.error, 'jpeg');
  } else if (
    u8[0] === 0x52 && u8[1] === 0x49 && u8[2] === 0x46 && u8[3] === 0x46 &&
    u8[8] === 0x57 && u8[9] === 0x45 && u8[10] === 0x42 && u8[11] === 0x50
  ) {
    // WebP: 'RIFF' .... 'WEBP'
    decoded = decodeWebpSamples(u8);
    if (!decoded.ok) return fail(decoded.error, 'webp');
  } else {
    return fail('无法识别或已损坏的图片魔数头（仅支持 PNG / BMP / JPEG / WebP）');
  }

  const mood = quantizeMoodPalette(decoded.samples);
  return {
    ok: true,
    format: decoded.format,
    width: decoded.width,
    height: decoded.height,
    dominantHex: mood.dominantHex,
    accentHex: mood.accentHex,
    secondaryHex: mood.secondaryHex,
    isDarkSuggested: mood.isDarkSuggested,
  };
}

// ---------------------------------------------------------------------------
// 3. Dual-Polarity Accessible Palette & Sandboxed 5+1 File Package Forging
// ---------------------------------------------------------------------------

function inferMoodFromImageColors(dominantHex, accentHex, isDarkSuggested) {
  const dom = hexToRgb(dominantHex);
  const acc = hexToRgb(accentHex);
  const domHsl = rgbToHsl(dom.r, dom.g, dom.b);
  const accHsl = rgbToHsl(acc.r, acc.g, acc.b);
  const primaryHue = accHsl.s >= domHsl.s ? accHsl.h : domHsl.h;

  if (!isDarkSuggested && domHsl.s < 28) {
    return 'ink-mist';
  }
  if (primaryHue >= 8 && primaryHue <= 55) {
    return 'ember-dust';
  }
  if (isDarkSuggested && (primaryHue >= 265 || primaryHue < 8)) {
    return 'rain-neon';
  }
  if (isDarkSuggested && primaryHue >= 135 && primaryHue < 265) {
    return accHsl.s > 62 && primaryHue >= 205 ? 'rain-neon' : 'aurora-silk';
  }
  return 'prism-tide';
}

function buildDualPolarityPalette({
  baseHue,
  saturationScale = 0.85,
  contrastMode = 'balanced',
  imageMood = null,
}) {
  let hue = wrapHue(baseHue);
  let accentHue = wrapHue(baseHue + 12);
  let secondaryHue = wrapHue(baseHue - 24);
  let satMul = clamp(saturationScale, 0.25, 1.45);

  if (imageMood && imageMood.ok) {
    const domRgb = hexToRgb(imageMood.dominantHex);
    const accRgb = hexToRgb(imageMood.accentHex);
    const secRgb = hexToRgb(imageMood.secondaryHex);
    const domHsl = rgbToHsl(domRgb.r, domRgb.g, domRgb.b);
    const accHsl = rgbToHsl(accRgb.r, accRgb.g, accRgb.b);
    const secHsl = rgbToHsl(secRgb.r, secRgb.g, secRgb.b);
    hue = domHsl.s >= 6 ? domHsl.h : accHsl.h;
    accentHue = accHsl.s >= 8 ? accHsl.h : wrapHue(hue + 18);
    secondaryHue = secHsl.s >= 8 ? secHsl.h : wrapHue(hue - 22);
    satMul = clamp((accHsl.s / 68) * satMul, 0.32, 1.38);
  }

  const minPrimaryContrast = contrastMode === 'high' ? 13.5 : contrastMode === 'soft' ? 10.2 : 11.6;
  const minSecondaryContrast = contrastMode === 'high' ? 8.6 : contrastMode === 'soft' ? 6.6 : 7.5;
  const minMutedContrast = contrastMode === 'high' ? 5.6 : 4.8;

  // --- Dark Polarity ---
  const darkSurfSat = clamp(16 * satMul, 4, 26);
  const darkBgL = contrastMode === 'high' ? 7.5 : contrastMode === 'eye-care' ? 10.5 : 9.5;
  const darkShell = hslToHex(hue, darkSurfSat, Math.max(4.5, darkBgL - 3.2));
  const darkBg = hslToHex(hue, darkSurfSat, darkBgL);
  const darkCard = hslToHex(hue, clamp(darkSurfSat + 2, 5, 28), darkBgL + 4.2);
  const darkPopover = hslToHex(hue, clamp(darkSurfSat + 3, 6, 30), darkBgL + 7.4);

  const darkFgRaw = hslToHex(hue, clamp(10 * satMul, 2, 14), contrastMode === 'high' ? 96 : 93);
  const darkFg2Raw = hslToHex(hue, clamp(12 * satMul, 3, 16), 80);
  const darkMutedRaw = hslToHex(hue, clamp(12 * satMul, 4, 18), 64);
  const darkFg = ensureContrastHex(darkFgRaw, darkBg, minPrimaryContrast, true);
  const darkFg2 = ensureContrastHex(darkFg2Raw, darkBg, minSecondaryContrast, true);
  const darkMuted = ensureContrastHex(darkMutedRaw, darkBg, minMutedContrast, true);

  const darkAccentSeed = imageMood && imageMood.ok
    ? imageMood.accentHex
    : hslToHex(accentHue, clamp(68 * satMul, 38, 88), 64);
  const darkAccent = ensureContrastHex(darkAccentSeed, darkBg, 4.6, true);
  const darkAccentFg = wcagContrastHex('#0b0e14', darkAccent) >= wcagContrastHex('#ffffff', darkAccent)
    ? '#0b0e14'
    : '#ffffff';
  const darkSecondary = hslToHex(secondaryHue, clamp(54 * satMul, 24, 78), 52);

  // --- Light Polarity ---
  const lightSurfSat = clamp(22 * satMul, 5, 34);
  const lightBgL = contrastMode === 'high' ? 97.5 : contrastMode === 'eye-care' ? 95.2 : 96.4;
  const lightBg = hslToHex(hue, lightSurfSat, lightBgL);
  const lightShell = hslToHex(hue, clamp(lightSurfSat + 4, 6, 36), lightBgL - 4.4);
  const lightCard = hslToHex(hue, clamp(lightSurfSat + 2, 5, 34), lightBgL - 2.6);
  const lightPopover = hslToHex(hue, clamp(lightSurfSat * 0.6, 2, 22), Math.min(99.2, lightBgL + 2.0));

  const lightFgRaw = hslToHex(hue, clamp(22 * satMul, 6, 28), contrastMode === 'high' ? 9 : 12);
  const lightFg2Raw = hslToHex(hue, clamp(18 * satMul, 5, 24), 25);
  const lightMutedRaw = hslToHex(hue, clamp(14 * satMul, 4, 20), 39);
  const lightFg = ensureContrastHex(lightFgRaw, lightBg, minPrimaryContrast, false);
  const lightFg2 = ensureContrastHex(lightFg2Raw, lightBg, minSecondaryContrast, false);
  const lightMuted = ensureContrastHex(lightMutedRaw, lightBg, minMutedContrast, false);

  const lightAccentSeed = imageMood && imageMood.ok
    ? imageMood.accentHex
    : hslToHex(accentHue, clamp(66 * satMul, 36, 84), 40);
  const lightAccent = ensureContrastHex(lightAccentSeed, lightBg, 4.6, false);
  const lightAccentFg = wcagContrastHex('#ffffff', lightAccent) >= wcagContrastHex('#11151c', lightAccent)
    ? '#ffffff'
    : '#11151c';
  const lightSecondary = hslToHex(secondaryHue, clamp(48 * satMul, 20, 72), 48);

  return {
    light: {
      shell: lightShell,
      bg: lightBg,
      card: lightCard,
      popover: lightPopover,
      fg: lightFg,
      fg2: lightFg2,
      muted: lightMuted,
      accent: lightAccent,
      accentFg: lightAccentFg,
      secondary: lightSecondary,
      border: `rgba(${rgbToTriplet(lightFg)}, 0.085)`,
      bgRgb: rgbToTriplet(lightBg),
      shellRgb: rgbToTriplet(lightShell),
    },
    dark: {
      shell: darkShell,
      bg: darkBg,
      card: darkCard,
      popover: darkPopover,
      fg: darkFg,
      fg2: darkFg2,
      muted: darkMuted,
      accent: darkAccent,
      accentFg: darkAccentFg,
      secondary: darkSecondary,
      border: `rgba(${rgbToTriplet(darkFg)}, 0.09)`,
      bgRgb: rgbToTriplet(darkBg),
      shellRgb: rgbToTriplet(darkShell),
    },
  };
}

function buildPolarityCssFile(id, pol, isDark) {
  const modeLabel = isDark ? 'dark' : 'light';
  const sel = isDark
    ? `html[data-prism-art-scene="${id}"]:not([data-prism-theme="light"])`
    : `html[data-prism-art-scene="${id}"][data-prism-theme="light"]`;
  const accentRgb = rgbToTriplet(pol.accent);
  const secRgb = rgbToTriplet(pol.secondary);

  return [
    `/* DreamSkin Prism Forged Art Polarity (${id} - ${modeLabel}) */`,
    `${sel} {`,
    `  --ds-art-shell: ${pol.shell};`,
    `  --ds-art-bg: ${pol.bg};`,
    `  --ds-art-card: ${pol.card};`,
    `  --ds-art-popover: ${pol.popover};`,
    `  --ds-art-fg: ${pol.fg};`,
    `  --ds-art-fg2: ${pol.fg2};`,
    `  --ds-art-muted: ${pol.muted};`,
    `  --ds-art-accent: ${pol.accent};`,
    `  --ds-art-accent-fg: ${pol.accentFg};`,
    `  --ds-art-secondary: ${pol.secondary};`,
    `  --ds-art-border: ${pol.border};`,
    `  --ag-bg-rgb: ${pol.bgRgb};`,
    `  --ag-shell-rgb: ${pol.shellRgb};`,
    `  --theme-forge-crest: linear-gradient(90deg, ${pol.accent} 0%, ${pol.secondary} 52%, transparent 100%);`,
    `  --theme-forge-heading-rule: rgba(${accentRgb}, 0.26);`,
    `  --theme-forge-selection-bg: rgba(${accentRgb}, ${isDark ? '0.28' : '0.18'});`,
    `  --theme-forge-glow-soft: rgba(${secRgb}, ${isDark ? '0.16' : '0.10'});`,
    `}`,
    '',
  ].join('\n');
}

function buildBaseCssFile(id, lightCss, darkCss) {
  return [
    `/* DreamSkin Prism Forged Art Base Styles (${id}) */`,
    lightCss.trim(),
    darkCss.trim(),
    `html[data-prism-art-scene="${id}"] ::selection {`,
    `  background-color: var(--theme-forge-selection-bg);`,
    `  color: var(--ds-art-fg);`,
    `}`,
    `html[data-prism-art-scene="${id}"] :is(.surface-composer, [data-testid="composer-root"])::before {`,
    `  content: "";`,
    `  position: absolute;`,
    `  top: 0;`,
    `  left: 0;`,
    `  right: 0;`,
    `  height: 3px;`,
    `  background-image: var(--theme-forge-crest);`,
    `  background-repeat: no-repeat;`,
    `  pointer-events: none;`,
    `  opacity: 0.85;`,
    `}`,
    `html[data-prism-art-scene="${id}"] :is([data-markdown-root], .prose, .markdown) h1 {`,
    `  padding-bottom: 0.36em;`,
    `  border-bottom: none;`,
    `  background-image: linear-gradient(90deg, var(--ds-art-accent) 0%, var(--theme-forge-heading-rule) 42%, transparent 90%);`,
    `  background-size: 100% 1.5px;`,
    `  background-position: left bottom;`,
    `  background-repeat: no-repeat;`,
    `}`,
    `html[data-prism-art-scene="${id}"] :is(button, a, [role="tab"]) {`,
    `  transition: color 160ms ease, background-color 160ms ease, border-color 160ms ease, opacity 160ms ease;`,
    `}`,
    '',
  ].join('\n');
}

/**
 * Generates zero-external, zero-storage procedural Canvas2D `hook.js` compatible
 * with both `catalog.mjs` / `art-runtime-core.js` (`new Function('ctx', ...)`)
 * and standalone `mount(container, opts)` lifecycle controllers.
 */
function buildProceduralCanvasHookSource({ id, moodFamily, palette, seed }) {
  const embeddedConfig = JSON.stringify({
    id,
    moodFamily,
    seed: seed >>> 0,
    light: {
      bg: palette.light.bg,
      shell: palette.light.shell,
      accent: palette.light.accent,
      secondary: palette.light.secondary,
      fg: palette.light.fg,
    },
    dark: {
      bg: palette.dark.bg,
      shell: palette.dark.shell,
      accent: palette.dark.accent,
      secondary: palette.dark.secondary,
      fg: palette.dark.fg,
    },
  });

  return [
    `/* DreamSkin Prism v5 Procedural Canvas2D Art Hook (${id} / ${moodFamily}) */`,
    `var CFG = ${embeddedConfig};`,
    `var hostCtx = typeof ctx !== 'undefined' && ctx ? ctx : null;`,
    '',
    `function hexToRgba(hex, alpha) {`,
    `  var s = String(hex || '#18202c').replace('#', '');`,
    `  var r = parseInt(s.slice(0, 2), 16) || 24;`,
    `  var g = parseInt(s.slice(2, 4), 16) || 32;`,
    `  var b = parseInt(s.slice(4, 6), 16) || 44;`,
    `  return 'rgba(' + r + ', ' + g + ', ' + b + ', ' + alpha.toFixed(3) + ')';`,
    `}`,
    '',
    `function makePrng(seedVal) {`,
    `  var st = (seedVal >>> 0) || 0x6d2b79f5;`,
    `  return function () {`,
    `    st = (st + 0x6d2b79f5) >>> 0;`,
    `    var t = Math.imul(st ^ (st >>> 15), 1 | st);`,
    `    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;`,
    `    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;`,
    `  };`,
    `}`,
    '',
    `function createParticles(seedVal, count) {`,
    `  var rand = makePrng(seedVal);`,
    `  var list = [];`,
    `  for (var i = 0; i < count; i++) {`,
    `    list.push({`,
    `      x: rand(),`,
    `      y: rand(),`,
    `      r: 0.25 + rand() * 0.75,`,
    `      spd: 0.35 + rand() * 0.9,`,
    `      phase: rand() * Math.PI * 2,`,
    `      alt: rand() > 0.45`,
    `    });`,
    `  }`,
    `  return list;`,
    `}`,
    '',
    `var PARTICLES = createParticles(CFG.seed, 42);`,
    '',
    `function createSceneController() {`,
    `  var containerEl = null;`,
    `  var canvasEl = null;`,
    `  var ctx2d = null;`,
    `  var docRef = null;`,
    `  var winRef = null;`,
    `  var mqlRef = null;`,
    `  var onVisHandler = null;`,
    `  var onMqlHandler = null;`,
    `  var onResizeHandler = null;`,
    `  var rafId = 0;`,
    `  var mounted = false;`,
    `  var destroyed = false;`,
    `  var paused = false;`,
    `  var dynamic = true;`,
    `  var forceReduced = false;`,
    `  var curTheme = (hostCtx && hostCtx.mode === 'light') ? 'light' : 'dark';`,
    `  var startEpoch = 0;`,
    `  var frameCount = 0;`,
    '',
    `  function resolveEnv(target, opts) {`,
    `    var o = opts && typeof opts === 'object' ? opts : {};`,
    `    var d = o.document || (target && target.ownerDocument) || (typeof document !== 'undefined' ? document : null);`,
    `    var w = o.window || (d && d.defaultView) || (typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));`,
    `    return { doc: d, win: w };`,
    `  }`,
    '',
    `  function isReducedMotionNow() {`,
    `    if (forceReduced) return true;`,
    `    try {`,
    `      if (mqlRef && typeof mqlRef.matches === 'boolean') return mqlRef.matches;`,
    `      if (winRef && typeof winRef.matchMedia === 'function') {`,
    `        var mq = winRef.matchMedia('(prefers-reduced-motion: reduce)');`,
    `        return Boolean(mq && mq.matches);`,
    `      }`,
    `    } catch (_) {}`,
    `    return false;`,
    `  }`,
    '',
    `  function isDocumentHidden() {`,
    `    return Boolean(docRef && docRef.hidden === true);`,
    `  }`,
    '',
    `  function shouldAnimate() {`,
    `    if (!mounted || destroyed || paused) return false;`,
    `    if (dynamic === false) return false;`,
    `    if (isDocumentHidden()) return false;`,
    `    if (isReducedMotionNow()) return false;`,
    `    return true;`,
    `  }`,
    '',
    `  function cancelLoop() {`,
    `    if (rafId && winRef && typeof winRef.cancelAnimationFrame === 'function') {`,
    `      try { winRef.cancelAnimationFrame(rafId); } catch (_) {}`,
    `    }`,
    `    rafId = 0;`,
    `  }`,
    '',
    `  function syncCanvasMetrics() {`,
    `    if (!canvasEl) return { w: 640, h: 360 };`,
    `    var w = 640;`,
    `    var h = 360;`,
    `    if (containerEl && typeof containerEl.getBoundingClientRect === 'function') {`,
    `      try {`,
    `        var rect = containerEl.getBoundingClientRect();`,
    `        if (rect && rect.width > 8 && rect.height > 8) {`,
    `          w = Math.min(1600, Math.max(160, Math.round(rect.width)));`,
    `          h = Math.min(1200, Math.max(100, Math.round(rect.height)));`,
    `        }`,
    `      } catch (_) {}`,
    `    } else if (containerEl && containerEl.clientWidth > 8 && containerEl.clientHeight > 8) {`,
    `      w = Math.min(1600, Math.round(containerEl.clientWidth));`,
    `      h = Math.min(1200, Math.round(containerEl.clientHeight));`,
    `    }`,
    `    if (canvasEl.width !== w) canvasEl.width = w;`,
    `    if (canvasEl.height !== h) canvasEl.height = h;`,
    `    return { w: w, h: h };`,
    `  }`,
    '',
    `  function drawRainNeon(g, w, h, t, pal, isDark) {`,
    `    for (var b = 0; b < 6; b++) {`,
    `      var p = PARTICLES[b];`,
    `      var bx = ((p.x + Math.sin(t * 0.18 + p.phase) * 0.06 + 1) % 1) * w;`,
    `      var by = (0.18 + p.y * 0.55) * h;`,
    `      var br = Math.max(w, h) * (0.12 + p.r * 0.16);`,
    `      var col = p.alt ? pal.accent : pal.secondary;`,
    `      if (typeof g.createRadialGradient === 'function') {`,
    `        var rg = g.createRadialGradient(bx, by, 0, bx, by, br);`,
    `        rg.addColorStop(0, hexToRgba(col, isDark ? 0.22 : 0.15));`,
    `        rg.addColorStop(1, hexToRgba(col, 0));`,
    `        g.fillStyle = rg;`,
    `      } else {`,
    `        g.fillStyle = hexToRgba(col, 0.12);`,
    `      }`,
    `      g.beginPath();`,
    `      g.arc(bx, by, br, 0, Math.PI * 2);`,
    `      g.fill();`,
    `    }`,
    `    g.lineWidth = 1.15;`,
    `    for (var i = 0; i < PARTICLES.length; i++) {`,
    `      var drop = PARTICLES[i];`,
    `      var prog = (drop.y + t * 0.28 * drop.spd) % 1;`,
    `      var x0 = ((drop.x + prog * 0.14) % 1) * w;`,
    `      var y0 = prog * (h + 40) - 20;`,
    `      var len = 14 + drop.r * 26;`,
    `      g.strokeStyle = hexToRgba(drop.alt ? pal.accent : pal.fg, isDark ? 0.20 : 0.14);`,
    `      g.beginPath();`,
    `      g.moveTo(x0, y0);`,
    `      g.lineTo(x0 - len * 0.22, y0 + len);`,
    `      g.stroke();`,
    `    }`,
    `  }`,
    '',
    `  function drawInkMist(g, w, h, t, pal, isDark) {`,
    `    for (var layer = 0; layer < 3; layer++) {`,
    `      var baseY = h * (0.46 + layer * 0.16);`,
    `      var amp = h * (0.07 - layer * 0.012);`,
    `      var drift = t * (0.12 + layer * 0.05) + layer * 1.9;`,
    `      var inkCol = layer === 1 ? pal.secondary : (isDark ? pal.fg : pal.accent);`,
    `      g.fillStyle = hexToRgba(inkCol, (isDark ? 0.07 : 0.08) + layer * 0.025);`,
    `      g.beginPath();`,
    `      g.moveTo(0, h);`,
    `      for (var x = 0; x <= w; x += Math.max(8, Math.round(w / 48))) {`,
    `        var nx = x / Math.max(1, w);`,
    `        var y = baseY - Math.sin(nx * 4.2 + drift) * amp - Math.cos(nx * 8.6 - drift * 0.6) * amp * 0.42;`,
    `        g.lineTo(x, y);`,
    `      }`,
    `      g.lineTo(w, h);`,
    `      g.closePath();`,
    `      g.fill();`,
    `    }`,
    `  }`,
    '',
    `  function drawAuroraSilk(g, w, h, t, pal, isDark) {`,
    `    for (var s = 0; s < 18; s++) {`,
    `      var st = PARTICLES[s];`,
    `      var tw = 0.35 + 0.65 * Math.sin(t * 1.4 * st.spd + st.phase);`,
    `      g.fillStyle = hexToRgba(pal.fg, (isDark ? 0.28 : 0.14) * tw);`,
    `      g.beginPath();`,
    `      g.arc(st.x * w, st.y * h * 0.68, 0.8 + st.r * 1.3, 0, Math.PI * 2);`,
    `      g.fill();`,
    `    }`,
    `    for (var band = 0; band < 3; band++) {`,
    `      var col = band % 2 === 0 ? pal.accent : pal.secondary;`,
    `      var yMid = h * (0.28 + band * 0.14);`,
    `      var ribbonH = h * 0.18;`,
    `      g.fillStyle = hexToRgba(col, isDark ? 0.13 : 0.10);`,
    `      g.beginPath();`,
    `      for (var x = 0; x <= w; x += Math.max(10, Math.round(w / 40))) {`,
    `        var u = x / Math.max(1, w);`,
    `        var wave = Math.sin(u * 5.0 + t * 0.42 + band * 1.4) * h * 0.065;`,
    `        if (x === 0) g.moveTo(x, yMid + wave);`,
    `        else g.lineTo(x, yMid + wave);`,
    `      }`,
    `      for (var xr = w; xr >= 0; xr -= Math.max(10, Math.round(w / 40))) {`,
    `        var ur = xr / Math.max(1, w);`,
    `        var wave2 = Math.sin(ur * 5.0 + t * 0.42 + band * 1.4 + 0.5) * h * 0.065;`,
    `        g.lineTo(xr, yMid + ribbonH + wave2);`,
    `      }`,
    `      g.closePath();`,
    `      g.fill();`,
    `    }`,
    `  }`,
    '',
    `  function drawEmberDust(g, w, h, t, pal, isDark) {`,
    `    if (typeof g.createLinearGradient === 'function') {`,
    `      var beam = g.createLinearGradient(0, 0, w * 0.85, h * 0.9);`,
    `      beam.addColorStop(0, hexToRgba(pal.accent, isDark ? 0.18 : 0.12));`,
    `      beam.addColorStop(0.55, hexToRgba(pal.secondary, isDark ? 0.08 : 0.06));`,
    `      beam.addColorStop(1, hexToRgba(pal.bg, 0));`,
    `      g.fillStyle = beam;`,
    `      g.fillRect(0, 0, w, h);`,
    `    }`,
    `    for (var i = 0; i < 28; i++) {`,
    `      var p = PARTICLES[i];`,
    `      var py = (1 - ((p.y + t * 0.055 * p.spd) % 1)) * h;`,
    `      var px = ((p.x + Math.sin(t * 0.5 + p.phase) * 0.035 + 1) % 1) * w;`,
    `      var rad = 1.4 + p.r * 3.6;`,
    `      var glow = 0.45 + 0.55 * Math.sin(t * 1.6 + p.phase);`,
    `      g.fillStyle = hexToRgba(p.alt ? pal.accent : pal.secondary, (isDark ? 0.30 : 0.20) * glow);`,
    `      g.beginPath();`,
    `      g.arc(px, py, rad, 0, Math.PI * 2);`,
    `      g.fill();`,
    `    }`,
    `  }`,
    '',
    `  function drawPrismTide(g, w, h, t, pal, isDark) {`,
    `    g.lineWidth = 1.6;`,
    `    for (var row = 0; row < 5; row++) {`,
    `      var baseY = h * (0.24 + row * 0.14);`,
    `      var col = row % 2 === 0 ? pal.accent : pal.secondary;`,
    `      g.strokeStyle = hexToRgba(col, isDark ? 0.22 : 0.16);`,
    `      g.beginPath();`,
    `      for (var x = 0; x <= w; x += Math.max(8, Math.round(w / 48))) {`,
    `        var u = x / Math.max(1, w);`,
    `        var y = baseY + Math.sin(u * 6.2 + t * 0.52 + row * 0.9) * h * 0.042 + Math.cos(u * 11.0 - t * 0.34) * h * 0.016;`,
    `        if (x === 0) g.moveTo(x, y);`,
    `        else g.lineTo(x, y);`,
    `      }`,
    `      g.stroke();`,
    `    }`,
    `  }`,
    '',
    `  function renderAt(timeSec) {`,
    `    if (!mounted || destroyed || !canvasEl || !ctx2d) return false;`,
    `    var sz = syncCanvasMetrics();`,
    `    var w = sz.w;`,
    `    var h = sz.h;`,
    `    var isDark = curTheme !== 'light';`,
    `    var pal = isDark ? CFG.dark : CFG.light;`,
    `    ctx2d.clearRect(0, 0, w, h);`,
    `    if (typeof ctx2d.createLinearGradient === 'function') {`,
    `      var bgGrad = ctx2d.createLinearGradient(0, 0, w, h);`,
    `      bgGrad.addColorStop(0, pal.shell);`,
    `      bgGrad.addColorStop(0.55, pal.bg);`,
    `      bgGrad.addColorStop(1, pal.shell);`,
    `      ctx2d.fillStyle = bgGrad;`,
    `    } else {`,
    `      ctx2d.fillStyle = pal.bg;`,
    `    }`,
    `    ctx2d.fillRect(0, 0, w, h);`,
    `    if (CFG.moodFamily === 'rain-neon') drawRainNeon(ctx2d, w, h, timeSec, pal, isDark);`,
    `    else if (CFG.moodFamily === 'ink-mist') drawInkMist(ctx2d, w, h, timeSec, pal, isDark);`,
    `    else if (CFG.moodFamily === 'aurora-silk') drawAuroraSilk(ctx2d, w, h, timeSec, pal, isDark);`,
    `    else if (CFG.moodFamily === 'ember-dust') drawEmberDust(ctx2d, w, h, timeSec, pal, isDark);`,
    `    else drawPrismTide(ctx2d, w, h, timeSec, pal, isDark);`,
    `    frameCount += 1;`,
    `    return true;`,
    `  }`,
    '',
    `  function stepLoop(nowTs) {`,
    `    rafId = 0;`,
    `    if (!shouldAnimate()) return;`,
    `    var now = typeof nowTs === 'number' ? nowTs : Date.now();`,
    `    if (!startEpoch) startEpoch = now;`,
    `    renderAt((now - startEpoch) * 0.001);`,
    `    if (shouldAnimate() && winRef && typeof winRef.requestAnimationFrame === 'function') {`,
    `      rafId = winRef.requestAnimationFrame(stepLoop);`,
    `    }`,
    `  }`,
    '',
    `  function syncPlayback(renderStaticIfIdle) {`,
    `    if (!mounted || destroyed) return;`,
    `    if (shouldAnimate()) {`,
    `      if (!rafId && winRef && typeof winRef.requestAnimationFrame === 'function') {`,
    `        rafId = winRef.requestAnimationFrame(stepLoop);`,
    `      }`,
    `    } else {`,
    `      cancelLoop();`,
    `      if (renderStaticIfIdle && !isDocumentHidden()) {`,
    `        renderAt(1.618);`,
    `      }`,
    `    }`,
    `  }`,
    '',
    `  function detachEvents() {`,
    `    if (docRef && onVisHandler && typeof docRef.removeEventListener === 'function') {`,
    `      try { docRef.removeEventListener('visibilitychange', onVisHandler, false); } catch (_) {}`,
    `    }`,
    `    onVisHandler = null;`,
    `    if (mqlRef && onMqlHandler) {`,
    `      try {`,
    `        if (typeof mqlRef.removeEventListener === 'function') mqlRef.removeEventListener('change', onMqlHandler);`,
    `        else if (typeof mqlRef.removeListener === 'function') mqlRef.removeListener(onMqlHandler);`,
    `      } catch (_) {}`,
    `    }`,
    `    mqlRef = null;`,
    `    onMqlHandler = null;`,
    `    if (winRef && onResizeHandler && typeof winRef.removeEventListener === 'function') {`,
    `      try { winRef.removeEventListener('resize', onResizeHandler); } catch (_) {}`,
    `    }`,
    `    onResizeHandler = null;`,
    `  }`,
    '',
    `  function resolveDefaultHostContainer(d) {`,
    `    if (d && typeof d.getElementById === 'function') {`,
    `      var layer = d.getElementById('ds-art-scene-layer');`,
    `      if (layer) return layer;`,
    `    }`,
    `    return (hostCtx && hostCtx.root) || (d && (d.body || d.documentElement)) || null;`,
    `  }`,
    '',
    `  function mount(targetContainer, opts) {`,
    `    var o = opts && typeof opts === 'object' ? opts : {};`,
    `    var env = resolveEnv(targetContainer || (hostCtx && hostCtx.root), o);`,
    `    docRef = env.doc;`,
    `    winRef = env.win;`,
    `    var nextContainer = targetContainer || resolveDefaultHostContainer(docRef);`,
    `    if (!nextContainer || !docRef || typeof docRef.createElement !== 'function') return api;`,
    '',
    `    if (mounted && containerEl && containerEl !== nextContainer) {`,
    `      destroy();`,
    `      docRef = env.doc;`,
    `      winRef = env.win;`,
    `    }`,
    `    destroyed = false;`,
    `    containerEl = nextContainer;`,
    '',
    `    if (typeof o.theme === 'string') curTheme = o.theme === 'light' ? 'light' : 'dark';`,
    `    else if (typeof o.mode === 'string') curTheme = o.mode === 'light' ? 'light' : 'dark';`,
    `    else if (typeof o.isDark === 'boolean') curTheme = o.isDark ? 'dark' : 'light';`,
    `    if (typeof o.dynamic === 'boolean') dynamic = o.dynamic;`,
    `    forceReduced = Boolean(o.reducedMotion === true || o.motionTier === 'off');`,
    `    paused = Boolean(o.paused === true);`,
    '',
    `    if (!canvasEl) {`,
    `      canvasEl = docRef.createElement('canvas');`,
    `      canvasEl.className = 'ds-forged-art-canvas';`,
    `      if (typeof canvasEl.setAttribute === 'function') {`,
    `        canvasEl.setAttribute('data-forged-theme', CFG.id);`,
    `        canvasEl.setAttribute('aria-hidden', 'true');`,
    `      }`,
    `      if (canvasEl.style) {`,
    `        canvasEl.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;z-index:1;';`,
    `      }`,
    `      if (typeof containerEl.appendChild === 'function') {`,
    `        containerEl.appendChild(canvasEl);`,
    `      }`,
    `    }`,
    `    ctx2d = typeof canvasEl.getContext === 'function' ? canvasEl.getContext('2d') : null;`,
    `    mounted = true;`,
    '',
    `    detachEvents();`,
    `    if (docRef && typeof docRef.addEventListener === 'function') {`,
    `      onVisHandler = function () { syncPlayback(true); };`,
    `      docRef.addEventListener('visibilitychange', onVisHandler, false);`,
    `    }`,
    `    if (winRef && typeof winRef.matchMedia === 'function') {`,
    `      try {`,
    `        mqlRef = winRef.matchMedia('(prefers-reduced-motion: reduce)');`,
    `        onMqlHandler = function () { syncPlayback(true); };`,
    `        if (mqlRef && typeof mqlRef.addEventListener === 'function') mqlRef.addEventListener('change', onMqlHandler);`,
    `        else if (mqlRef && typeof mqlRef.addListener === 'function') mqlRef.addListener(onMqlHandler);`,
    `      } catch (_) {}`,
    `    }`,
    `    if (winRef && typeof winRef.addEventListener === 'function') {`,
    `      onResizeHandler = function () { if (!rafId && !isDocumentHidden()) renderAt(1.618); };`,
    `      winRef.addEventListener('resize', onResizeHandler, { passive: true });`,
    `    }`,
    '',
    `    if (!isDocumentHidden()) {`,
    `      renderAt(1.618);`,
    `    }`,
    `    syncPlayback(false);`,
    `    return api;`,
    `  }`,
    '',
    `  function setTheme(nextTheme) {`,
    `    if (typeof nextTheme === 'boolean') curTheme = nextTheme ? 'dark' : 'light';`,
    `    else if (nextTheme === 'light' || nextTheme === 'dark') curTheme = nextTheme;`,
    `    if (mounted && !destroyed && !isDocumentHidden()) {`,
    `      renderAt(1.618);`,
    `    }`,
    `    return api;`,
    `  }`,
    '',
    `  function setDynamic(flag) {`,
    `    dynamic = Boolean(flag);`,
    `    syncPlayback(true);`,
    `    return api;`,
    `  }`,
    '',
    `  function pause() {`,
    `    paused = true;`,
    `    cancelLoop();`,
    `    return api;`,
    `  }`,
    '',
    `  function resume() {`,
    `    paused = false;`,
    `    syncPlayback(false);`,
    `    return api;`,
    `  }`,
    '',
    `  function destroy() {`,
    `    cancelLoop();`,
    `    detachEvents();`,
    `    mounted = false;`,
    `    destroyed = true;`,
    `    if (canvasEl) {`,
    `      try { canvasEl.width = 0; canvasEl.height = 0; } catch (_) {}`,
    `      if (canvasEl.parentNode && typeof canvasEl.parentNode.removeChild === 'function') {`,
    `        try { canvasEl.parentNode.removeChild(canvasEl); } catch (_) {}`,
    `      }`,
    `    }`,
    `    canvasEl = null;`,
    `    ctx2d = null;`,
    `    containerEl = null;`,
    `  }`,
    '',
    `  var api = {`,
    `    id: CFG.id,`,
    `    moodFamily: CFG.moodFamily,`,
    `    mount: mount,`,
    `    setTheme: setTheme,`,
    `    update: setTheme,`,
    `    setDynamic: setDynamic,`,
    `    pause: pause,`,
    `    resume: resume,`,
    `    destroy: destroy,`,
    `    unmount: destroy,`,
    `    getStatus: function () {`,
    `      return {`,
    `        id: CFG.id,`,
    `        moodFamily: CFG.moodFamily,`,
    `        mode: curTheme,`,
    `        mounted: mounted && !destroyed,`,
    `        animating: rafId !== 0,`,
    `        paused: paused,`,
    `        dynamic: dynamic,`,
    `        frameCount: frameCount`,
    `      };`,
    `    }`,
    `  };`,
    '',
    `  if (hostCtx && typeof hostCtx.registerDisposer === 'function') {`,
    `    hostCtx.registerDisposer('forged-canvas-' + CFG.id, function () { destroy(); });`,
    `  }`,
    `  return api;`,
    `}`,
    '',
    `return createSceneController();`,
    '',
  ].join('\n');
}

function assertGeneratedCssClean(label, cssText) {
  const hits = scanUnsafeCssText(cssText);
  if (/transition\s*:\s*all\b/i.test(cssText)) {
    hits.push('transition-all');
  }
  if (/transition[^;]*backdrop-filter/i.test(cssText)) {
    hits.push('backdrop-filter-transition');
  }
  if (hits.length > 0) {
    throw new Error(`${label} 触发沙盒 CSS 安全拦截: ${hits.join(', ')}`);
  }
}

/**
 * Forge a complete sandboxed Art Scene package from natural-language prompt and/or image buffer.
 */
export function forgeThemePackage({ prompt = '', imageBuffer = null, title = '', id = '' } = {}) {
  const rawPrompt = String(prompt ?? '').trim();
  const rawTitle = String(title ?? '').trim();
  const rawId = String(id ?? '').trim();
  const hasImage = imageBuffer !== null && imageBuffer !== undefined;

  if (!rawPrompt && !rawTitle && !hasImage) {
    return {
      ok: false,
      error: '请至少输入一句画境意境描述或上传一张参考图片',
    };
  }

  if (rawId) {
    const normalizedId = rawId.toLowerCase();
    if (
      normalizedId !== rawId ||
      rawId.includes('..') ||
      rawId.includes('/') ||
      rawId.includes('\\') ||
      !ART_THEME_ID_RE.test(rawId)
    ) {
      return {
        ok: false,
        error: `非法自定义主题 ID "${rawId}"（仅支持 1-48 位小写字母、数字、-、_，禁止路径符号）`,
      };
    }
  }

  let imageMood = null;
  if (hasImage) {
    imageMood = extractPaletteFromImageBuffer(imageBuffer);
    if (!imageMood.ok) {
      return {
        ok: false,
        error: imageMood.error || '参考图片色彩解析失败',
      };
    }
  }

  const effectivePrompt = rawPrompt || rawTitle;
  const parsed = parsePromptAesthetics(effectivePrompt);

  let moodFamily = parsed.moodFamily;
  let darkPreferred = parsed.darkPreferred;
  let finalName = rawTitle || parsed.displayName;
  let finalSubtitle = parsed.subtitle;
  let finalId = rawId;

  if (imageMood && !effectivePrompt) {
    moodFamily = inferMoodFromImageColors(imageMood.dominantHex, imageMood.accentHex, imageMood.isDarkSuggested);
    darkPreferred = imageMood.isDarkSuggested;
    const accRgb = hexToRgb(imageMood.accentHex);
    const poeticHueName = mcuColorName(rgbToArgbInt(accRgb.r, accRgb.g, accRgb.b));
    const suffix = moodFamily === 'ink-mist'
      ? '宣雾'
      : moodFamily === 'rain-neon'
        ? '夜雨'
        : moodFamily === 'aurora-silk'
          ? '流绸'
          : moodFamily === 'ember-dust'
            ? '微尘'
            : '波光';
    finalName = rawTitle || `${poeticHueName}${suffix}`;
    finalSubtitle = `${MOOD_SUBTITLE_ZH[moodFamily]} · 图像萃取 (${imageMood.format.toUpperCase()})`;
    if (!finalId) {
      const imgSig = fnv1a32(`${imageMood.dominantHex}:${imageMood.accentHex}:${imageMood.width}x${imageMood.height}`)
        .toString(36)
        .slice(0, 5);
      finalId = sanitizeThemeSlug(`forge-img-${moodFamily.split('-')[0]}-${imgSig}`, imgSig);
    }
  } else if (imageMood && effectivePrompt) {
    // Hybrid mode: prompt steers artistic motion & title; image steers color DNA & polarity fallback
    if (!/暗黑|深色|夜间|夜晚|浅色|明亮|清晨|日间|dark|light|night|day/i.test(effectivePrompt)) {
      darkPreferred = imageMood.isDarkSuggested;
    }
    finalSubtitle = `${parsed.subtitle} · 图像原色融合`;
    if (!finalId) {
      const mixSig = fnv1a32(`${effectivePrompt}:${imageMood.dominantHex}:${imageMood.accentHex}`)
        .toString(36)
        .slice(0, 4);
      finalId = sanitizeThemeSlug(`${parsed.slug.slice(0, 36)}-${mixSig}`, mixSig);
    }
  } else if (!finalId) {
    finalId = parsed.slug;
  }

  finalName = String(finalName).slice(0, 40);
  finalSubtitle = String(finalSubtitle).slice(0, 64);

  const palette = buildDualPolarityPalette({
    baseHue: parsed.baseHue,
    saturationScale: parsed.saturationScale,
    contrastMode: parsed.contrastMode,
    imageMood,
  });

  const stageFallback = {
    light: `linear-gradient(145deg, ${palette.light.shell} 0%, ${palette.light.bg} 54%, ${palette.light.card} 100%)`,
    dark: `linear-gradient(145deg, ${palette.dark.shell} 0%, ${palette.dark.bg} 54%, ${palette.dark.card} 100%)`,
  };

  const themeJsonObj = {
    id: finalId,
    name: finalName,
    subtitle: finalSubtitle,
    moodFamily,
    sceneSubtitle: {
      light: `${finalName} · 晴昼浅卷`,
      dark: `${finalName} · 静夜深卷`,
    },
    description: effectivePrompt
      ? `由意境「${effectivePrompt.slice(0, 60)}」本地合成的专属双极性艺术画境。`
      : `由本地图像 (${imageMood.width}x${imageMood.height}) 色彩基因合成的专属双极性艺术画境。`,
    stageFallback,
  };

  const paletteJsonObj = {
    light: { ...palette.light },
    dark: { ...palette.dark },
  };

  const lightCss = buildPolarityCssFile(finalId, palette.light, false);
  const darkCss = buildPolarityCssFile(finalId, palette.dark, true);
  const baseCss = buildBaseCssFile(finalId, lightCss, darkCss);
  const seed = fnv1a32(`${finalId}:${moodFamily}:${palette.dark.accent}`);
  const hookJs = buildProceduralCanvasHookSource({
    id: finalId,
    moodFamily,
    palette,
    seed,
  });

  try {
    assertGeneratedCssClean('light.css', lightCss);
    assertGeneratedCssClean('dark.css', darkCss);
    assertGeneratedCssClean('base.css', baseCss);
    assertGeneratedCssClean('theme.json', JSON.stringify(themeJsonObj));
    assertGeneratedCssClean('palette.json', JSON.stringify(paletteJsonObj));
  } catch (err) {
    return {
      ok: false,
      error: err?.message || String(err),
    };
  }

  const files = {
    'theme.json': JSON.stringify(themeJsonObj, null, 2) + '\n',
    'palette.json': JSON.stringify(paletteJsonObj, null, 2) + '\n',
    'base.css': baseCss,
    'light.css': lightCss,
    'dark.css': darkCss,
    'hook.js': hookJs,
  };

  const veilOpacity = parsed.contrastMode === 'high'
    ? 0.84
    : parsed.contrastMode === 'soft'
      ? 0.72
      : 0.78;

  return {
    ok: true,
    id: finalId,
    name: finalName,
    subtitle: finalSubtitle,
    moodFamily,
    palette,
    files,
    suggestedConfig: {
      skinMode: 'art-canvas',
      themeMode: darkPreferred ? 'dark' : 'light',
      artScene: {
        enabled: true,
        themeId: finalId,
        chatBackdrop: 'edge',
        dynamic: true,
        interactive: true,
        quality: 'high',
        resolution: 'high',
        cleanChat: true,
        veilOpacity,
      },
    },
  };
}

// ---------------------------------------------------------------------------
// 4. Symlink-Safe, Traversal-Proof Disk Writer + Live Catalog Verification
// ---------------------------------------------------------------------------

function assertNoSymlinkInHierarchy(absTargetDir) {
  const parsed = parsePath(absTargetDir);
  const rest = absTargetDir.slice(parsed.root.length);
  const parts = rest.split(/[\\/]+/).filter(Boolean);
  let cur = parsed.root;
  for (const part of parts) {
    cur = join(cur, part);
    if (existsSync(cur)) {
      const lst = lstatSync(cur);
      if (lst.isSymbolicLink()) {
        throw new Error(`拒绝访问包含符号链接的主题路径: ${cur}`);
      }
      if (!lst.isDirectory()) {
        throw new Error(`目标主题父路径不是合法目录: ${cur}`);
      }
    }
  }
}

const ALLOWED_FORGED_FILES = Object.freeze([
  'theme.json',
  'palette.json',
  'base.css',
  'light.css',
  'dark.css',
  'hook.js',
]);

/**
 * Safely writes a forged theme package into `<userThemesDir>/<id>/` and immediately
 * verifies zero errors via `loadUserArtThemes` + `resolveArtTheme`.
 */
export function writeForgedThemeToDir(userThemesDir, forgeResult) {
  const rawRoot = String(userThemesDir ?? '').trim();
  if (!rawRoot || rawRoot.includes('\0')) {
    return { ok: false, error: '外置主题根目录路径无效' };
  }
  if (!forgeResult || typeof forgeResult !== 'object' || forgeResult.ok === false) {
    return { ok: false, error: forgeResult?.error || '无效的画境合成结果对象' };
  }

  const id = String(forgeResult.id ?? '').trim();
  if (
    !id ||
    id.includes('..') ||
    id.includes('/') ||
    id.includes('\\') ||
    id.includes('\0') ||
    !ART_THEME_ID_RE.test(id)
  ) {
    return { ok: false, error: `拒绝写入非法或疑似路径穿越的主题 ID: "${id}"` };
  }

  const files = forgeResult.files;
  if (!files || typeof files !== 'object' || typeof files['theme.json'] !== 'string') {
    return { ok: false, error: '画境包缺少必填文件内容 (theme.json)' };
  }

  const absRoot = resolve(rawRoot);
  try {
    assertNoSymlinkInHierarchy(absRoot);
    if (!existsSync(absRoot)) {
      mkdirSync(absRoot, { recursive: true });
    }
    const rootStat = lstatSync(absRoot);
    if (rootStat.isSymbolicLink() || !rootStat.isDirectory()) {
      return { ok: false, error: '外置主题根目录不允许使用符号链接' };
    }
  } catch (err) {
    return { ok: false, error: err?.message || String(err) };
  }

  const targetDir = resolve(absRoot, id);
  const relToRoot = relative(absRoot, targetDir);
  if (relToRoot !== id || relToRoot.startsWith('..') || isAbsolute(relToRoot)) {
    return { ok: false, error: `检测到目录路径穿越风险: "${id}"` };
  }

  let createdFresh = false;
  try {
    if (existsSync(targetDir)) {
      const dirLst = lstatSync(targetDir);
      if (dirLst.isSymbolicLink() || !dirLst.isDirectory()) {
        return { ok: false, error: '目标主题子目录为符号链接或非法文件，已拦截写入' };
      }
    } else {
      mkdirSync(targetDir, { recursive: true });
      createdFresh = true;
    }

    for (const fileName of Object.keys(files)) {
      if (!ALLOWED_FORGED_FILES.includes(fileName)) {
        throw new Error(`拒绝写入白名单之外的文件: ${fileName}`);
      }
      const content = String(files[fileName] ?? '');
      const byteLen = Buffer.byteLength(content, 'utf8');
      if (byteLen > MAX_EXTERNAL_THEME_FILE_BYTES) {
        throw new Error(`文件 ${fileName} 超过 2 MB 安全上限 (${byteLen} B)`);
      }
      if (fileName.endsWith('.css')) {
        assertGeneratedCssClean(fileName, content);
      }
      const filePath = resolve(targetDir, fileName);
      if (relative(targetDir, filePath) !== fileName) {
        throw new Error(`文件路径越界: ${fileName}`);
      }
      if (existsSync(filePath)) {
        const fLst = lstatSync(filePath);
        if (fLst.isSymbolicLink() || !fLst.isFile()) {
          throw new Error(`拒绝覆盖符号链接文件: ${fileName}`);
        }
      }
      writeFileSync(filePath, content, 'utf8');
    }

    // Immediate live sandbox verification via catalog.mjs
    const singleCheck = validateExternalThemeDir(targetDir, id);
    if (!singleCheck.ok || !singleCheck.theme) {
      throw new Error(`沙盒主题包自检未通过: ${singleCheck.error || '未知校验错误'}`);
    }

    const catalogScan = loadUserArtThemes(absRoot);
    const selfErr = catalogScan.errors.find((e) => e.id === id || e.id === '_root' || e.id === '_scan');
    if (selfErr) {
      throw new Error(`loadUserArtThemes 加载报错: ${selfErr.error}`);
    }
    if (!catalogScan.themes.some((t) => t.id === id)) {
      throw new Error(`loadUserArtThemes 未能发现已落盘主题 "${id}"`);
    }

    const resolved = resolveArtTheme(id, absRoot);
    if (!resolved || resolved.id !== id || resolved.builtin !== false) {
      throw new Error(`resolveArtTheme 未能正确解析外置主题 "${id}"`);
    }

    return {
      ok: true,
      id,
      dir: targetDir,
      theme: resolved,
    };
  } catch (err) {
    if (createdFresh) {
      try { rmSync(targetDir, { recursive: true, force: true }); } catch {}
    }
    return {
      ok: false,
      error: err?.message || String(err),
    };
  }
}
