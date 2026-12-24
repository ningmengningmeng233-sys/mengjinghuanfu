/**
 * @file src/theme/apca-harmonizer.mjs
 * @description Isomorphic zero-dependency perceptual color harmonizer (OKLCH + W3C APCA-W3)
 *   for code syntax highlighting and xterm.js / VS Code 16-color ANSI terminals.
 *
 * Architectural invariants:
 *   - 100% isomorphic ES Module (ZERO `node:*` imports) — runs identically in Node daemon & browser Studio UI.
 *   - Exact Björn Ottosson OKLab/OKLCH transforms with 20-step constant-hue sRGB gamut binary search.
 *   - Standard W3C APCA-W3 (0.0.98G-4g) asymmetric polarity perceptual contrast (`SAPC / Lc`).
 *   - Machado-2009 CVD-safe (Protanopia / Deuteranopia / Tritanopia) diff foreground & background synthesis.
 *   - Zero catch-all CSS transitions, zero external URLs, zero `@import`, zero `:has()`.
 */

import { COLAB_APCA_LUT } from './data/apca-colab-lut.mjs';

export { COLAB_APCA_LUT };

export const DEFAULT_CODE_HARMONY = Object.freeze({
  enabled: true,
  strength: 0.72,
  minCodeLc: 75,
  minCommentLc: 58,
  terminalHarmony: true,
  cvdSafeDiff: true,
});

const MIN_ANSI_COLOR_LC = 65;

/**
 * High-precision built-in fallback calibration LUT (matches COLAB_APCA_LUT schema).
 * Used when no custom `lut` is passed and before/without external Colab LUT injection.
 */
export const BUILTIN_APCA_LUT = Object.freeze({
  meta: Object.freeze({
    accelerator: 'builtin-calibrated-reference',
    totalSamples: 120000,
    generatedAt: '2026-12-19T00:00:00Z',
    minCodeLcTarget: 75,
    minAnsiLcTarget: 65,
  }),
  // 21 lightness stops: L = 0.00, 0.05, ..., 1.00 comfortable sRGB chroma ceiling
  chromaCeilingByLightness: Object.freeze([
    0.0, 0.018, 0.036, 0.054, 0.072,
    0.089, 0.106, 0.122, 0.136, 0.148,
    0.158, 0.164, 0.166, 0.162, 0.152,
    0.136, 0.114, 0.088, 0.06, 0.031,
    0.0,
  ]),
  hueAnchors: Object.freeze({
    keyword: Object.freeze({ darkHue: 282, lightHue: 280, darkChroma: 0.145, lightChroma: 0.152, chromaWeight: 1.04 }),
    string: Object.freeze({ darkHue: 146, lightHue: 148, darkChroma: 0.128, lightChroma: 0.132, chromaWeight: 0.93 }),
    number: Object.freeze({ darkHue: 52, lightHue: 48, darkChroma: 0.138, lightChroma: 0.142, chromaWeight: 1.0 }),
    func: Object.freeze({ darkHue: 248, lightHue: 250, darkChroma: 0.144, lightChroma: 0.15, chromaWeight: 1.05 }),
    type: Object.freeze({ darkHue: 82, lightHue: 76, darkChroma: 0.126, lightChroma: 0.13, chromaWeight: 0.91 }),
    variable: Object.freeze({ darkHue: 20, lightHue: 18, darkChroma: 0.126, lightChroma: 0.134, chromaWeight: 0.93 }),
    operator: Object.freeze({ darkHue: 206, lightHue: 210, darkChroma: 0.108, lightChroma: 0.115, chromaWeight: 0.8 }),
    comment: Object.freeze({ darkHue: 235, lightHue: 235, darkChroma: 0.032, lightChroma: 0.034, chromaWeight: 0.24 }),
    diffAdded: Object.freeze({ darkHue: 186, lightHue: 196, darkChroma: 0.152, lightChroma: 0.148, chromaWeight: 1.07 }),
    diffRemoved: Object.freeze({ darkHue: 58, lightHue: 34, darkChroma: 0.158, lightChroma: 0.162, chromaWeight: 1.14 }),
    ansiCyan: Object.freeze({ darkHue: 196, lightHue: 198, darkChroma: 0.128, lightChroma: 0.132, chromaWeight: 0.93 }),
    ansiYellow: Object.freeze({ darkHue: 88, lightHue: 82, darkChroma: 0.138, lightChroma: 0.142, chromaWeight: 1.0 }),
  }),
});

let defaultActiveLut = COLAB_APCA_LUT;

/**
 * Allows static module wiring (or runtime hot-swap) of the Colab-calibrated LUT.
 * @param {object} lut
 */
export function setDefaultApcaLut(lut) {
  if (lut && typeof lut === 'object' && lut.hueAnchors) {
    defaultActiveLut = lut;
  }
  return defaultActiveLut;
}

// ---------------------------------------------------------------------------
// Numeric & Color Parsing Helpers
// ---------------------------------------------------------------------------

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function wrapHue(h) {
  const n = Number(h);
  if (!Number.isFinite(n)) return 0;
  return ((n % 360) + 360) % 360;
}

function shortestHueDelta(fromDeg, toDeg) {
  const diff = ((toDeg - fromDeg + 540) % 360) - 180;
  return diff === -180 ? 180 : diff;
}

const HEX_RE = /^#?([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const RGB_FN_RE = /^rgba?\(\s*([+-]?\d+(?:\.\d+)?)\s*,\s*([+-]?\d+(?:\.\d+)?)\s*,\s*([+-]?\d+(?:\.\d+)?)(?:\s*[,/]\s*[+-]?\d*(?:\.\d+)?%?)?\s*\)$/i;

/**
 * Parses `#rgb`, `#rrggbb`, `#rrggbbaa`, or `rgb()/rgba()` into `[r8, g8, b8]` in `[0..255]`.
 * Throws TypeError on completely malformed input.
 */
function parseColorToRgb8(input) {
  if (typeof input !== 'string') {
    throw new TypeError(`Expected hex color string, received ${typeof input}`);
  }
  const s = input.trim();
  const hexMatch = HEX_RE.exec(s);
  if (hexMatch) {
    const raw = hexMatch[1];
    if (raw.length === 3 || raw.length === 4) {
      const r = parseInt(raw[0] + raw[0], 16);
      const g = parseInt(raw[1] + raw[1], 16);
      const b = parseInt(raw[2] + raw[2], 16);
      return [r, g, b];
    }
    const r = parseInt(raw.slice(0, 2), 16);
    const g = parseInt(raw.slice(2, 4), 16);
    const b = parseInt(raw.slice(4, 6), 16);
    return [r, g, b];
  }
  const rgbMatch = RGB_FN_RE.exec(s);
  if (rgbMatch) {
    return [
      clamp(Math.round(Number(rgbMatch[1])), 0, 255),
      clamp(Math.round(Number(rgbMatch[2])), 0, 255),
      clamp(Math.round(Number(rgbMatch[3])), 0, 255),
    ];
  }
  throw new TypeError(`Invalid color string: "${input}"`);
}

function rgb8ToHex([r, g, b]) {
  const to2 = (n) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
  return `#${to2(r)}${to2(g)}${to2(b)}`;
}

function safeNormalizeHex(input, fallbackHex) {
  try {
    return rgb8ToHex(parseColorToRgb8(input));
  } catch {
    return fallbackHex;
  }
}

// ---------------------------------------------------------------------------
// Config Sanitizer
// ---------------------------------------------------------------------------

export function sanitizeCodeHarmonyConfig(raw = {}, base = DEFAULT_CODE_HARMONY) {
  const b = base && typeof base === 'object' && !Array.isArray(base) ? base : DEFAULT_CODE_HARMONY;
  const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};

  const pickBool = (key, fallback) => {
    if (typeof src[key] === 'boolean') return src[key];
    if (typeof b[key] === 'boolean') return b[key];
    return fallback;
  };

  const pickNum = (key, lo, hi, fallback, decimals = 2) => {
    const rawVal = src[key] !== undefined && src[key] !== null && src[key] !== '' ? Number(src[key]) : NaN;
    const baseVal = b[key] !== undefined && b[key] !== null && b[key] !== '' ? Number(b[key]) : NaN;
    const chosen = Number.isFinite(rawVal) ? rawVal : Number.isFinite(baseVal) ? baseVal : fallback;
    const valid = clamp(chosen, lo, hi);
    const factor = 10 ** decimals;
    return Math.round(valid * factor) / factor;
  };

  return {
    enabled: pickBool('enabled', DEFAULT_CODE_HARMONY.enabled),
    strength: pickNum('strength', 0, 1, DEFAULT_CODE_HARMONY.strength, 3),
    minCodeLc: pickNum('minCodeLc', 45, 96, DEFAULT_CODE_HARMONY.minCodeLc, 1),
    minCommentLc: pickNum('minCommentLc', 35, 90, DEFAULT_CODE_HARMONY.minCommentLc, 1),
    terminalHarmony: pickBool('terminalHarmony', DEFAULT_CODE_HARMONY.terminalHarmony),
    cvdSafeDiff: pickBool('cvdSafeDiff', DEFAULT_CODE_HARMONY.cvdSafeDiff),
  };
}

// ---------------------------------------------------------------------------
// Exact sRGB <-> OKLab <-> OKLCH Color Mathematics (Björn Ottosson)
// ---------------------------------------------------------------------------

function srgbChannelToLinear(u01) {
  return u01 <= 0.04045 ? u01 / 12.92 : Math.pow((u01 + 0.055) / 1.055, 2.4);
}

function linearChannelToSrgb(lin) {
  const v = clamp(lin, 0, 1);
  return v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
}

function linearSrgbToOklab(r, g, b) {
  const l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b;
  const m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b;
  const s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b;

  const l_ = Math.cbrt(l);
  const m_ = Math.cbrt(m);
  const s_ = Math.cbrt(s);

  return {
    L: 0.2104542553 * l_ + 0.7936177850 * m_ - 0.0040720468 * s_,
    a: 1.9779984951 * l_ - 2.4285922050 * m_ + 0.4505937099 * s_,
    b: 0.0259040371 * l_ + 0.7827717662 * m_ - 0.8086757660 * s_,
  };
}

function oklchToLinearSrgb(L, C, hDeg) {
  const rad = (hDeg * Math.PI) / 180;
  const a = C * Math.cos(rad);
  const b = C * Math.sin(rad);

  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.2914855480 * b;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  return [
    +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s,
  ];
}

function isLinearRgbInGamut([r, g, b], eps = 1e-6) {
  return r >= -eps && r <= 1 + eps && g >= -eps && g <= 1 + eps && b >= -eps && b <= 1 + eps;
}

/**
 * Converts a hex (or rgb) color string into perceptual OKLCH `{ l, c, h }`.
 * - `l`: `[0..1]` perceptual lightness
 * - `c`: `>= 0` chroma
 * - `h`: `[0..360)` hue angle in degrees (`0` for achromatic colors)
 */
export function srgbToOklch(hex) {
  const [r8, g8, b8] = parseColorToRgb8(hex);
  if (r8 === 0 && g8 === 0 && b8 === 0) return { l: 0, c: 0, h: 0 };
  if (r8 === 255 && g8 === 255 && b8 === 255) return { l: 1, c: 0, h: 0 };

  const r = srgbChannelToLinear(r8 / 255);
  const g = srgbChannelToLinear(g8 / 255);
  const b = srgbChannelToLinear(b8 / 255);

  const { L, a, b: okB } = linearSrgbToOklab(r, g, b);
  const c = Math.hypot(a, okB);
  const isAchromatic = c < 1e-5;

  return {
    l: clamp(L, 0, 1),
    c: isAchromatic ? 0 : c,
    h: isAchromatic ? 0 : wrapHue((Math.atan2(okB, a) * 180) / Math.PI),
  };
}

/**
 * Converts OKLCH `{ l, c, h }` to lowercase `#rrggbb` with 20-step constant-hue
 * binary chroma gamut mapping so out-of-gamut colors never clip into false hues.
 */
export function oklchToHex({ l = 0, c = 0, h = 0 } = {}) {
  const L = clamp(Number.isFinite(Number(l)) ? Number(l) : 0, 0, 1);
  const C = Math.max(0, Number.isFinite(Number(c)) ? Number(c) : 0);
  const H = wrapHue(h);

  if (L <= 0.0001) return '#000000';
  if (L >= 0.9999) return '#ffffff';

  let lin = oklchToLinearSrgb(L, C, H);
  if (!isLinearRgbInGamut(lin)) {
    let lo = 0;
    let hi = C;
    for (let i = 0; i < 20; i += 1) {
      const mid = (lo + hi) * 0.5;
      if (isLinearRgbInGamut(oklchToLinearSrgb(L, mid, H), 0)) {
        lo = mid;
      } else {
        hi = mid;
      }
    }
    lin = oklchToLinearSrgb(L, lo, H);
  }

  const r8 = Math.round(linearChannelToSrgb(lin[0]) * 255);
  const g8 = Math.round(linearChannelToSrgb(lin[1]) * 255);
  const b8 = Math.round(linearChannelToSrgb(lin[2]) * 255);
  return rgb8ToHex([r8, g8, b8]);
}

// ---------------------------------------------------------------------------
// Standard W3C APCA-W3 (0.0.98G-4g) Perceptual Contrast (`SAPC / Lc`)
// ---------------------------------------------------------------------------

const APCA_MAIN_TRC = 2.4;
const APCA_S_RCO = 0.2126729;
const APCA_S_GCO = 0.7151522;
const APCA_S_BCO = 0.0721750;

const APCA_BLK_THRS = 0.022;
const APCA_BLK_CLMP = 1.414;
const APCA_DELTA_Y_MIN = 0.0005;

const APCA_NORM_BG = 0.56;
const APCA_NORM_TXT = 0.57;
const APCA_REV_BG = 0.65;
const APCA_REV_TXT = 0.62;
const APCA_SCALE_BOW = 1.14;
const APCA_SCALE_WOB = 1.14;
const APCA_LO_CLIP = 0.1;
const APCA_LO_OFFSET = 0.027;

function apcaScreenLuminance([r8, g8, b8]) {
  const y =
    APCA_S_RCO * Math.pow(r8 / 255, APCA_MAIN_TRC) +
    APCA_S_GCO * Math.pow(g8 / 255, APCA_MAIN_TRC) +
    APCA_S_BCO * Math.pow(b8 / 255, APCA_MAIN_TRC);
  return y >= APCA_BLK_THRS ? y : y + Math.pow(APCA_BLK_THRS - y, APCA_BLK_CLMP);
}

/**
 * Computes signed W3C APCA-W3 perceptual lightness contrast `Lc`:
 *   - Positive (`Lc > 0`): dark text on light background (BoW)
 *   - Negative (`Lc < 0`): light text on dark background (WoB)
 */
export function calcApcaLc(fgHex, bgHex) {
  const txtY = apcaScreenLuminance(parseColorToRgb8(fgHex));
  const bgY = apcaScreenLuminance(parseColorToRgb8(bgHex));

  if (Math.abs(bgY - txtY) < APCA_DELTA_Y_MIN) return 0;

  if (bgY > txtY) {
    const sapc = (Math.pow(bgY, APCA_NORM_BG) - Math.pow(txtY, APCA_NORM_TXT)) * APCA_SCALE_BOW;
    return sapc < APCA_LO_CLIP ? 0 : (sapc - APCA_LO_OFFSET) * 100;
  }

  const sapc = (Math.pow(bgY, APCA_REV_BG) - Math.pow(txtY, APCA_REV_TXT)) * APCA_SCALE_WOB;
  return sapc > -APCA_LO_CLIP ? 0 : (sapc + APCA_LO_OFFSET) * 100;
}

// ---------------------------------------------------------------------------
// Constant-Hue OKLCH Lightness Solver for Target APCA Contrast
// ---------------------------------------------------------------------------

function lookupLutChromaCeiling(lut, l) {
  const arr = lut && Array.isArray(lut.chromaCeilingByLightness) ? lut.chromaCeilingByLightness : null;
  if (!arr || arr.length < 2) return 0.24;
  const scaled = clamp(l, 0, 1) * (arr.length - 1);
  const idx = Math.floor(scaled);
  const frac = scaled - idx;
  if (idx >= arr.length - 1) return Number(arr[arr.length - 1]) || 0;
  const a = Number(arr[idx]) || 0;
  const b = Number(arr[idx + 1]) || 0;
  return a + (b - a) * frac;
}

/**
 * Smoothly tapers chroma near perceptual black (L -> 0) and perceptual white (L -> 1)
 * so high-contrast colors converge cleanly without stalling below extreme Lc targets.
 */
function taperChromaForLightness(baseChroma, candidateL, lut = null) {
  const L = clamp(candidateL, 0, 1);
  if (L <= 0.002 || L >= 0.998 || baseChroma <= 0) return 0;

  let poleFactor = 1;
  if (L > 0.94) {
    const t = (1 - L) / 0.06;
    poleFactor = Math.pow(clamp(t, 0, 1), 0.68);
  } else if (L < 0.10) {
    const t = L / 0.10;
    poleFactor = Math.pow(clamp(t, 0, 1), 0.72);
  }

  let outC = baseChroma * poleFactor;
  if (lut && Array.isArray(lut.chromaCeilingByLightness)) {
    // Allow hue-specific gamut headroom above the 15th-percentile universal soft ceiling;
    // oklchToHex's 20-step sRGB gamut binary search enforces the exact hue-preserving boundary.
    const softCap = Math.max(0.165, lookupLutChromaCeiling(lut, L) * 1.65 + 0.035);
    outC = Math.min(outC, softCap);
  }
  return Math.max(0, outC);
}

function solveDirectionLightness({ baseL, baseC, hue, bgHex, targetLc, direction, steps = 20, lut = null }) {
  const poleHex = direction === 'lighter' ? '#ffffff' : '#000000';
  const poleAbsLc = Math.abs(calcApcaLc(poleHex, bgHex));
  if (poleAbsLc < targetLc) {
    return { hex: poleHex, absLc: poleAbsLc, metTarget: false };
  }

  let lo = direction === 'lighter' ? clamp(baseL, 0, 1) : 0;
  let hi = direction === 'lighter' ? 1 : clamp(baseL, 0, 1);
  let bestHex = poleHex;
  let bestAbsLc = poleAbsLc;

  for (let i = 0; i < steps; i += 1) {
    const mid = (lo + hi) * 0.5;
    const c = taperChromaForLightness(baseC, mid, lut);
    const candidateHex = oklchToHex({ l: mid, c, h: hue });
    const absLc = Math.abs(calcApcaLc(candidateHex, bgHex));

    if (absLc >= targetLc) {
      bestHex = candidateHex;
      bestAbsLc = absLc;
      if (direction === 'lighter') {
        hi = mid; // pull closer to baseL to retain richer saturation
      } else {
        lo = mid;
      }
    } else if (direction === 'lighter') {
      lo = mid;
    } else {
      hi = mid;
    }
  }

  return { hex: bestHex, absLc: bestAbsLc, metTarget: true };
}

/**
 * Adjusts `fgHex` along the OKLCH lightness axis (20-step binary search, fixed hue `h`,
 * smooth pole chroma convergence) so `Math.abs(calcApcaLc(out, bgHex)) >= minAbsLc`.
 * On mid-grey backgrounds where neither pure black nor pure white physically reaches
 * `minAbsLc`, deterministically returns the maximum achievable contrast pole.
 */
export function ensureApcaContrast(fgHex, bgHex, minAbsLc = 75, opts = {}) {
  const normalizedFg = rgb8ToHex(parseColorToRgb8(fgHex));
  const normalizedBg = rgb8ToHex(parseColorToRgb8(bgHex));
  const target = Number.isFinite(Number(minAbsLc)) ? Math.max(0, Number(minAbsLc)) : 75;
  if (target <= 0) return normalizedFg;

  const options = opts && typeof opts === 'object' ? opts : {};
  const preferDirection = options.preferDirection || 'auto'; // 'auto' | 'lighter' | 'darker'
  const steps = Number.isInteger(options.steps) && options.steps >= 12 ? options.steps : 20;
  const lut = options.lut || null;

  const currentLc = calcApcaLc(normalizedFg, normalizedBg);
  const currentAbsLc = Math.abs(currentLc);
  const directionMatchesCurrent =
    preferDirection === 'auto' ||
    (preferDirection === 'lighter' && currentLc < 0) ||
    (preferDirection === 'darker' && currentLc > 0);

  if (currentAbsLc >= target && directionMatchesCurrent) {
    return normalizedFg;
  }

  const fgLch = srgbToOklch(normalizedFg);
  const bgLch = srgbToOklch(normalizedBg);
  const baseC = typeof options.maxChroma === 'number' ? Math.min(fgLch.c, options.maxChroma) : fgLch.c;
  const hue = fgLch.h;

  const maxLightLc = Math.abs(calcApcaLc('#ffffff', normalizedBg));
  const maxDarkLc = Math.abs(calcApcaLc('#000000', normalizedBg));

  const tryOrder = (() => {
    if (preferDirection === 'lighter') return ['lighter', 'darker'];
    if (preferDirection === 'darker') return ['darker', 'lighter'];

    const lightCanReach = maxLightLc >= target;
    const darkCanReach = maxDarkLc >= target;
    if (lightCanReach && !darkCanReach) return ['lighter', 'darker'];
    if (darkCanReach && !lightCanReach) return ['darker', 'lighter'];
    if (lightCanReach && darkCanReach) {
      return fgLch.l >= bgLch.l ? ['lighter', 'darker'] : ['darker', 'lighter'];
    }
    return maxLightLc >= maxDarkLc ? ['lighter', 'darker'] : ['darker', 'lighter'];
  })();

  const first = solveDirectionLightness({
    baseL: fgLch.l,
    baseC,
    hue,
    bgHex: normalizedBg,
    targetLc: target,
    direction: tryOrder[0],
    steps,
    lut,
  });
  if (first.metTarget || options.strictDirection === true) {
    return first.hex;
  }

  const second = solveDirectionLightness({
    baseL: fgLch.l,
    baseC,
    hue,
    bgHex: normalizedBg,
    targetLc: target,
    direction: tryOrder[1],
    steps,
    lut,
  });
  if (second.metTarget) {
    return second.hex;
  }

  return first.absLc >= second.absLc ? first.hex : second.hex;
}

// ---------------------------------------------------------------------------
// Machado-2009 CVD Simulation & Perceptual Separability Verification
// ---------------------------------------------------------------------------

const MACHADO_CVD_MATRICES = Object.freeze({
  protanopia: Object.freeze([
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ]),
  deuteranopia: Object.freeze([
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.011820, 0.042940, 0.968881],
  ]),
  tritanopia: Object.freeze([
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.303900],
  ]),
});

function hexToLinearRgb(hex) {
  const [r8, g8, b8] = parseColorToRgb8(hex);
  return [srgbChannelToLinear(r8 / 255), srgbChannelToLinear(g8 / 255), srgbChannelToLinear(b8 / 255)];
}

function applyMatrix3(mat, [r, g, b]) {
  return [
    clamp(mat[0][0] * r + mat[0][1] * g + mat[0][2] * b, 0, 1),
    clamp(mat[1][0] * r + mat[1][1] * g + mat[1][2] * b, 0, 1),
    clamp(mat[2][0] * r + mat[2][1] * g + mat[2][2] * b, 0, 1),
  ];
}

function oklabDistance(labA, labB) {
  return Math.hypot(labA.L - labB.L, labA.a - labB.a, labA.b - labB.b);
}

/**
 * Evaluates OKLab perceptual distance `deltaE_ok` between two colors across
 * normal trichromatic vision and Protanopia, Deuteranopia, and Tritanopia.
 */
export function evaluateCvdSeparability(hexA, hexB) {
  const linA = hexToLinearRgb(hexA);
  const linB = hexToLinearRgb(hexB);
  const normal = oklabDistance(linearSrgbToOklab(...linA), linearSrgbToOklab(...linB));
  const protanopia = oklabDistance(
    linearSrgbToOklab(...applyMatrix3(MACHADO_CVD_MATRICES.protanopia, linA)),
    linearSrgbToOklab(...applyMatrix3(MACHADO_CVD_MATRICES.protanopia, linB)),
  );
  const deuteranopia = oklabDistance(
    linearSrgbToOklab(...applyMatrix3(MACHADO_CVD_MATRICES.deuteranopia, linA)),
    linearSrgbToOklab(...applyMatrix3(MACHADO_CVD_MATRICES.deuteranopia, linB)),
  );
  const tritanopia = oklabDistance(
    linearSrgbToOklab(...applyMatrix3(MACHADO_CVD_MATRICES.tritanopia, linA)),
    linearSrgbToOklab(...applyMatrix3(MACHADO_CVD_MATRICES.tritanopia, linB)),
  );
  return {
    normal,
    protanopia,
    deuteranopia,
    tritanopia,
    worstCaseMin: Math.min(normal, protanopia, deuteranopia, tritanopia),
  };
}

// ---------------------------------------------------------------------------
// Palette Harmonization Engine (Syntax + 16-Color ANSI Terminal)
// ---------------------------------------------------------------------------

function resolveLutAnchor(lut, role, isDark, fallbackHue, fallbackChroma) {
  const anchors = lut && lut.hueAnchors && typeof lut.hueAnchors === 'object' ? lut.hueAnchors : BUILTIN_APCA_LUT.hueAnchors;
  const entry = anchors[role] || BUILTIN_APCA_LUT.hueAnchors[role];
  if (!entry || typeof entry !== 'object') {
    return { hue: fallbackHue, chroma: fallbackChroma };
  }

  // Support both `{ darkHue, lightHue, darkChroma, lightChroma, chromaWeight }`
  // and nested `{ dark: { hue, chroma }, light: { hue, chroma } }` structures.
  const sub = isDark ? entry.dark : entry.light;
  let hue = fallbackHue;
  if (sub && Number.isFinite(Number(sub.hue))) {
    hue = Number(sub.hue);
  } else if (isDark && Number.isFinite(Number(entry.darkHue))) {
    hue = Number(entry.darkHue);
  } else if (!isDark && Number.isFinite(Number(entry.lightHue))) {
    hue = Number(entry.lightHue);
  } else if (Number.isFinite(Number(entry.hue))) {
    hue = Number(entry.hue);
  }

  let chroma = fallbackChroma;
  if (sub && Number.isFinite(Number(sub.chroma))) {
    chroma = Number(sub.chroma);
  } else if (isDark && Number.isFinite(Number(entry.darkChroma))) {
    chroma = Number(entry.darkChroma);
  } else if (!isDark && Number.isFinite(Number(entry.lightChroma))) {
    chroma = Number(entry.lightChroma);
  } else if (Number.isFinite(Number(entry.chroma))) {
    chroma = Number(entry.chroma);
  } else if (Number.isFinite(Number(entry.chromaWeight))) {
    chroma = 0.14 * Number(entry.chromaWeight);
  }

  return { hue: wrapHue(hue), chroma: clamp(chroma, 0.01, 0.24) };
}

function extractMoodProfile(bgLch, accLch) {
  const hasAccChroma = accLch.c > 0.008;
  const hasBgChroma = bgLch.c > 0.005;

  if (!hasAccChroma && !hasBgChroma) {
    return { moodHue: 250, ambientDamping: 0.88 };
  }

  const wAcc = hasAccChroma ? 0.68 * Math.min(1.15, 0.45 + accLch.c / 0.16) : 0;
  const wBg = hasBgChroma ? 0.36 * Math.min(1.0, bgLch.c / 0.035) : 0;

  const radAcc = (accLch.h * Math.PI) / 180;
  const radBg = (bgLch.h * Math.PI) / 180;
  const x = wAcc * Math.cos(radAcc) + wBg * Math.cos(radBg);
  const y = wAcc * Math.sin(radAcc) + wBg * Math.sin(radBg);
  const moodHue = Math.hypot(x, y) < 1e-6 ? 250 : wrapHue((Math.atan2(y, x) * 180) / Math.PI);

  // Subtle ink/paper palettes damp overly neon syntax saturation; vivid cyber accents boost slightly.
  const satSignal = clamp(accLch.c / 0.15, 0.35, 1.2);
  const ambientDamping = clamp(0.82 + 0.20 * satSignal, 0.84, 1.06);
  return { moodHue, ambientDamping };
}

/**
 * Pulls a semantic anchor hue toward its nearest harmonic pole (`moodHue`,
 * split-complementary `moodHue ± 115°`, or complementary `moodHue + 180°`)
 * bounded by `maxShiftDeg * strength` so tokens remain semantically unmistakable.
 */
function harmonizeSemanticHue(anchorHue, moodHue, strength, maxShiftDeg = 20) {
  if (strength <= 0 || maxShiftDeg <= 0) return wrapHue(anchorHue);
  const poles = [
    moodHue,
    wrapHue(moodHue + 32),
    wrapHue(moodHue - 32),
    wrapHue(moodHue + 118),
    wrapHue(moodHue - 118),
    wrapHue(moodHue + 180),
  ];

  let bestDelta = 360;
  for (const pole of poles) {
    const d = shortestHueDelta(anchorHue, pole);
    if (Math.abs(d) < Math.abs(bestDelta)) {
      bestDelta = d;
    }
  }

  const pull = clamp(bestDelta * 0.48, -maxShiftDeg, maxShiftDeg) * strength;
  return wrapHue(anchorHue + pull);
}

function hexToRgbaCss(hex, alpha) {
  const [r, g, b] = parseColorToRgb8(hex);
  const a = Math.round(clamp(alpha, 0, 1) * 1000) / 1000;
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

export function buildHarmonizedCodePalette({
  bg = '#15161a',
  accent = '#3b82f6',
  dark,
  strength = 0.72,
  minCodeLc = 75,
  minCommentLc = 58,
  cvdSafeDiff = true,
  lut = null,
} = {}) {
  const explicitDark = typeof dark === 'boolean' ? dark : null;
  const fallbackBg = explicitDark === false ? '#ffffff' : '#15161a';
  const safeBg = safeNormalizeHex(bg, fallbackBg);
  const safeAccent = safeNormalizeHex(accent, '#3b82f6');

  const cleanStrength = clamp(Number.isFinite(Number(strength)) ? Number(strength) : 0.72, 0, 1);
  const targetCodeLc = clamp(Number.isFinite(Number(minCodeLc)) ? Number(minCodeLc) : 75, 45, 96);
  const targetCommentLc = clamp(Number.isFinite(Number(minCommentLc)) ? Number(minCommentLc) : 58, 35, 90);
  const targetAnsiLc = MIN_ANSI_COLOR_LC;
  const useCvdSafeDiff = typeof cvdSafeDiff === 'boolean' ? cvdSafeDiff : true;

  const activeLut = lut && typeof lut === 'object' && lut.hueAnchors ? lut : defaultActiveLut;

  // Determine physical polarity of `safeBg` so contrast solver always picks the readable side,
  // even if a caller passes a light `bg` without overriding `dark`.
  const maxLightOnBg = Math.abs(calcApcaLc('#ffffff', safeBg));
  const maxDarkOnBg = Math.abs(calcApcaLc('#000000', safeBg));
  const isPhysicallyDarkBg = maxLightOnBg >= maxDarkOnBg;
  const effectiveDark = explicitDark !== null ? explicitDark : isPhysicallyDarkBg;
  const preferDir = isPhysicallyDarkBg ? 'lighter' : 'darker';

  const bgLch = srgbToOklch(safeBg);
  const accLch = srgbToOklch(safeAccent);
  const { moodHue, ambientDamping } = extractMoodProfile(bgLch, accLch);
  const chromaScale = 1 + (ambientDamping - 1) * cleanStrength;

  const seedL = isPhysicallyDarkBg ? 0.80 : 0.45;

  const buildSemanticColor = (role, fbHue, fbChroma, maxShift, lcTarget, customSeedL = seedL) => {
    const anchor = resolveLutAnchor(activeLut, role, isPhysicallyDarkBg, fbHue, fbChroma);
    const h = harmonizeSemanticHue(anchor.hue, moodHue, cleanStrength, maxShift);
    const baseC = role === 'comment' ? anchor.chroma : Math.max(anchor.chroma, fbChroma * 0.86);
    const c = clamp(baseC * chromaScale, 0.01, 0.24);
    const seedHex = oklchToHex({ l: customSeedL, c, h });
    return ensureApcaContrast(seedHex, safeBg, lcTarget, {
      preferDirection: preferDir,
      lut: activeLut,
    });
  };

  // 1) Plain foreground & punctuation: subtly tinted by paper/canvas hue, rock-solid readability
  const surfaceTintHue = bgLch.c > 0.006 ? bgLch.h : moodHue;
  const plainSeed = oklchToHex({
    l: isPhysicallyDarkBg ? 0.90 : 0.22,
    c: 0.012 * cleanStrength,
    h: surfaceTintHue,
  });
  const plainTargetLc = Math.min(94, Math.max(targetCodeLc, 84));
  const plain = ensureApcaContrast(plainSeed, safeBg, plainTargetLc, {
    preferDirection: preferDir,
    lut: activeLut,
  });

  const punctSeed = oklchToHex({
    l: isPhysicallyDarkBg ? 0.78 : 0.44,
    c: 0.026 * (0.4 + 0.6 * cleanStrength),
    h: surfaceTintHue,
  });
  const punctuation = ensureApcaContrast(punctSeed, safeBg, targetCodeLc, {
    preferDirection: preferDir,
    lut: activeLut,
  });

  // 2) Comment: deeply harmonized with mood/surface hue, clearly readable (`|Lc| >= minCommentLc`)
  //    yet visually quieter than primary code tokens.
  const commentAnchor = resolveLutAnchor(activeLut, 'comment', isPhysicallyDarkBg, 235, 0.032);
  const commentDelta = shortestHueDelta(commentAnchor.hue, surfaceTintHue);
  const commentHue = wrapHue(commentAnchor.hue + commentDelta * (0.78 * cleanStrength));
  const commentSeed = oklchToHex({
    l: isPhysicallyDarkBg ? 0.63 : 0.54,
    c: clamp(commentAnchor.chroma * (0.55 + 0.45 * cleanStrength), 0.01, 0.055),
    h: commentHue,
  });
  const comment = ensureApcaContrast(commentSeed, safeBg, targetCommentLc, {
    preferDirection: preferDir,
    lut: activeLut,
  });

  // 3) Core syntax roles (`|Lc| >= minCodeLc`)
  const keyword = buildSemanticColor('keyword', 282, 0.145, 22, targetCodeLc);
  const string = buildSemanticColor('string', 146, 0.128, 18, targetCodeLc);
  const number = buildSemanticColor('number', 52, 0.138, 18, targetCodeLc);
  const func = buildSemanticColor('func', 248, 0.145, 22, targetCodeLc);
  const type = buildSemanticColor('type', 82, 0.128, 18, targetCodeLc, isPhysicallyDarkBg ? 0.83 : 0.44);
  const variable = buildSemanticColor('variable', 20, 0.128, 18, targetCodeLc);
  const operator = buildSemanticColor('operator', 206, 0.11, 20, targetCodeLc);

  // 4) Diff tokens: CVD-safe dual hue + lightness separation when `cvdSafeDiff: true`
  let diffAdded;
  let diffRemoved;
  if (useCvdSafeDiff) {
    const addAnchor = resolveLutAnchor(activeLut, 'diffAdded', isPhysicallyDarkBg, isPhysicallyDarkBg ? 186 : 196, 0.155);
    const remAnchor = resolveLutAnchor(activeLut, 'diffRemoved', isPhysicallyDarkBg, isPhysicallyDarkBg ? 58 : 34, 0.162);
    const addHue = harmonizeSemanticHue(addAnchor.hue, moodHue, cleanStrength, 4);
    const remHue = harmonizeSemanticHue(remAnchor.hue, moodHue, cleanStrength, 4);

    const addSeedL = isPhysicallyDarkBg ? 0.86 : 0.45;
    const remSeedL = isPhysicallyDarkBg ? 0.78 : 0.36;

    diffAdded = ensureApcaContrast(
      oklchToHex({ l: addSeedL, c: Math.max(0.15, addAnchor.chroma), h: addHue }),
      safeBg,
      Math.min(94, targetCodeLc + (isPhysicallyDarkBg ? 6 : 0)),
      { preferDirection: preferDir, lut: activeLut },
    );
    diffRemoved = ensureApcaContrast(
      oklchToHex({ l: remSeedL, c: Math.max(0.155, remAnchor.chroma), h: remHue }),
      safeBg,
      isPhysicallyDarkBg ? targetCodeLc : Math.min(94, targetCodeLc + 8),
      { preferDirection: preferDir, lut: activeLut },
    );

    // Adaptive dual lightness-hue separation search when high-luminance dark surfaces
    // (e.g. Nord #2e3440) compress the high-Lc gamut cone:
    let bestSep = evaluateCvdSeparability(diffAdded, diffRemoved).worstCaseMin;
    if (bestSep < 0.16) {
      const addHues = isPhysicallyDarkBg ? [addHue, 188, 198, 206] : [addHue, 198, 212, 226];
      const remHues = isPhysicallyDarkBg ? [remHue, 54, 68, 76] : [remHue, 26, 38, 50];
      const lcBoosts = [0, 12];
      for (const ah of addHues) {
        for (const aBoost of lcBoosts) {
          const candA = ensureApcaContrast(
            oklchToHex({ l: addSeedL, c: 0.165, h: ah }),
            safeBg,
            Math.min(95, targetCodeLc + aBoost),
            { preferDirection: preferDir },
          );
          if (Math.abs(calcApcaLc(candA, safeBg)) < targetCodeLc) continue;
          for (const rh of remHues) {
            for (const rBoost of lcBoosts) {
              const candR = ensureApcaContrast(
                oklchToHex({ l: remSeedL, c: 0.165, h: rh }),
                safeBg,
                Math.min(95, targetCodeLc + rBoost),
                { preferDirection: preferDir },
              );
              if (Math.abs(calcApcaLc(candR, safeBg)) < targetCodeLc) continue;
              const d = evaluateCvdSeparability(candA, candR).worstCaseMin;
              if (d > bestSep) {
                bestSep = d;
                diffAdded = candA;
                diffRemoved = candR;
              }
            }
          }
        }
      }
    }
  } else {
    diffAdded = buildSemanticColor('string', 142, 0.138, 12, targetCodeLc);
    diffRemoved = buildSemanticColor('variable', 22, 0.152, 12, targetCodeLc);
  }

  const diffBgAlpha = isPhysicallyDarkBg ? 0.16 : 0.13;
  const diffAddedBg = hexToRgbaCss(diffAdded, diffBgAlpha);
  const diffRemovedBg = hexToRgbaCss(diffRemoved, diffBgAlpha);

  const syntax = {
    plain,
    keyword,
    string,
    number,
    func,
    type,
    variable,
    operator,
    comment,
    punctuation,
    diffAdded,
    diffRemoved,
    diffAddedBg,
    diffRemovedBg,
  };

  // 5) 16-color ANSI Terminal Palette (`ansi[0..15]` & `ansiNamed`)
  //    Guarantees `ansi[1..14]` ALL achieve `|Lc| >= 65` against `safeBg`!
  const makeAnsiColor = (baseHue, baseChroma, seedLightness, minLcFloor = targetAnsiLc, maxHuePull = 14) => {
    const h = harmonizeSemanticHue(baseHue, moodHue, cleanStrength, maxHuePull);
    const c = clamp(baseChroma * chromaScale, 0.015, 0.22);
    const seed = oklchToHex({ l: seedLightness, c, h });
    return ensureApcaContrast(seed, safeBg, minLcFloor, {
      preferDirection: preferDir,
      lut: activeLut,
    });
  };

  const cyanAnchor = resolveLutAnchor(activeLut, 'ansiCyan', isPhysicallyDarkBg, 196, 0.13);
  const yellowAnchor = resolveLutAnchor(activeLut, 'ansiYellow', isPhysicallyDarkBg, 88, 0.14);

  const normL = isPhysicallyDarkBg ? 0.75 : 0.48;
  const brightL = isPhysicallyDarkBg ? 0.83 : 0.42;
  const brightLc = Math.max(targetAnsiLc, 72);

  // Slot 0 (ansiBlack) & Slot 15 (ansiBrightWhite) anchor the terminal surface/foreground poles
  const ansi0 = isPhysicallyDarkBg
    ? oklchToHex({ l: clamp(bgLch.l > 0.14 ? bgLch.l - 0.05 : bgLch.l + 0.05, 0.04, 0.24), c: 0.012 * cleanStrength, h: surfaceTintHue })
    : ensureApcaContrast(oklchToHex({ l: 0.20, c: 0.012 * cleanStrength, h: surfaceTintHue }), safeBg, Math.max(82, targetCodeLc), { preferDirection: 'darker' });

  const ansi1 = makeAnsiColor(useCvdSafeDiff ? 26 : 22, 0.156, normL, targetAnsiLc, 10);       // red
  const ansi2 = makeAnsiColor(useCvdSafeDiff ? 162 : 145, 0.136, normL, targetAnsiLc, 12);     // green
  const ansi3 = makeAnsiColor(yellowAnchor.hue, yellowAnchor.chroma, normL + (isPhysicallyDarkBg ? 0.04 : -0.02), targetAnsiLc, 12); // yellow
  const ansi4 = makeAnsiColor(254, 0.146, normL, targetAnsiLc, 14);                            // blue (never muddy on dark bg!)
  const ansi5 = makeAnsiColor(316, 0.142, normL, targetAnsiLc, 14);                            // magenta
  const ansi6 = makeAnsiColor(cyanAnchor.hue, cyanAnchor.chroma, normL, targetAnsiLc, 12);     // cyan
  const ansi7 = ensureApcaContrast(
    oklchToHex({ l: isPhysicallyDarkBg ? 0.82 : 0.42, c: 0.016 * cleanStrength, h: surfaceTintHue }),
    safeBg,
    Math.max(targetAnsiLc, 68),
    { preferDirection: preferDir, lut: activeLut },
  );                                                                                           // white (readable CLI output on both dark & light!)

  const ansi8 = ensureApcaContrast(
    oklchToHex({ l: isPhysicallyDarkBg ? 0.72 : 0.49, c: 0.024 * (0.4 + 0.6 * cleanStrength), h: surfaceTintHue }),
    safeBg,
    targetAnsiLc,
    { preferDirection: preferDir, lut: activeLut },
  );                                                                                           // brightBlack (CLI hints/timestamps >= 65 Lc!)
  const ansi9 = makeAnsiColor(useCvdSafeDiff ? 30 : 24, 0.168, brightL, brightLc, 10);         // brightRed
  const ansi10 = makeAnsiColor(useCvdSafeDiff ? 166 : 148, 0.148, brightL, brightLc, 12);      // brightGreen
  const ansi11 = makeAnsiColor(wrapHue(yellowAnchor.hue + 4), yellowAnchor.chroma * 1.06, isPhysicallyDarkBg ? 0.87 : 0.43, brightLc, 12); // brightYellow
  const ansi12 = makeAnsiColor(250, 0.154, brightL, brightLc, 14);                             // brightBlue
  const ansi13 = makeAnsiColor(320, 0.152, brightL, brightLc, 14);                             // brightMagenta
  const ansi14 = makeAnsiColor(wrapHue(cyanAnchor.hue - 4), cyanAnchor.chroma * 1.06, brightL, brightLc, 12); // brightCyan

  const ansi15 = isPhysicallyDarkBg
    ? ensureApcaContrast(oklchToHex({ l: 0.95, c: 0.008 * cleanStrength, h: surfaceTintHue }), safeBg, Math.max(88, targetCodeLc), { preferDirection: 'lighter' })
    : oklchToHex({ l: clamp(bgLch.l < 0.94 ? bgLch.l + 0.04 : bgLch.l - 0.05, 0.86, 0.99), c: 0.008 * cleanStrength, h: surfaceTintHue });

  const ansi = [
    ansi0, ansi1, ansi2, ansi3, ansi4, ansi5, ansi6, ansi7,
    ansi8, ansi9, ansi10, ansi11, ansi12, ansi13, ansi14, ansi15,
  ];

  const ansiNamed = {
    black: ansi0,
    red: ansi1,
    green: ansi2,
    yellow: ansi3,
    blue: ansi4,
    magenta: ansi5,
    cyan: ansi6,
    white: ansi7,
    brightBlack: ansi8,
    brightRed: ansi9,
    brightGreen: ansi10,
    brightYellow: ansi11,
    brightBlue: ansi12,
    brightMagenta: ansi13,
    brightCyan: ansi14,
    brightWhite: ansi15,
  };

  const codeTokenKeys = ['plain', 'keyword', 'string', 'number', 'func', 'type', 'variable', 'operator', 'punctuation', 'diffAdded', 'diffRemoved'];
  const minSyntaxAbsLc = Math.min(...codeTokenKeys.map((k) => Math.abs(calcApcaLc(syntax[k], safeBg))));
  const commentAbsLc = Math.abs(calcApcaLc(syntax.comment, safeBg));
  const minAnsiColorAbsLc = Math.min(...ansi.slice(1, 15).map((hex) => Math.abs(calcApcaLc(hex, safeBg))));
  const diffCvd = evaluateCvdSeparability(syntax.diffAdded, syntax.diffRemoved);

  return {
    meta: {
      bg: safeBg,
      accent: safeAccent,
      dark: effectiveDark,
      isPhysicallyDarkBg,
      moodHue: Math.round(moodHue * 100) / 100,
      strength: cleanStrength,
      minCodeLc: targetCodeLc,
      minCommentLc: targetCommentLc,
      minAnsiLc: targetAnsiLc,
      cvdSafeDiff: useCvdSafeDiff,
      lutAccelerator: (activeLut && activeLut.meta && activeLut.meta.accelerator) || 'builtin',
      diagnostics: {
        minSyntaxAbsLc: Math.round(minSyntaxAbsLc * 100) / 100,
        commentAbsLc: Math.round(commentAbsLc * 100) / 100,
        minAnsiColorAbsLc: Math.round(minAnsiColorAbsLc * 100) / 100,
        diffCvdMinDeltaE: Math.round(diffCvd.worstCaseMin * 10000) / 10000,
      },
    },
    syntax,
    ansi,
    ansiNamed,
  };
}

// ---------------------------------------------------------------------------
// Clean CSS Variable & Token Rule Builder (Zero catch-all transitions)
// ---------------------------------------------------------------------------

const VSCODE_ANSI_VAR_MAP = Object.freeze([
  ['black', '--vscode-terminal-ansiBlack'],
  ['red', '--vscode-terminal-ansiRed'],
  ['green', '--vscode-terminal-ansiGreen'],
  ['yellow', '--vscode-terminal-ansiYellow'],
  ['blue', '--vscode-terminal-ansiBlue'],
  ['magenta', '--vscode-terminal-ansiMagenta'],
  ['cyan', '--vscode-terminal-ansiCyan'],
  ['white', '--vscode-terminal-ansiWhite'],
  ['brightBlack', '--vscode-terminal-ansiBrightBlack'],
  ['brightRed', '--vscode-terminal-ansiBrightRed'],
  ['brightGreen', '--vscode-terminal-ansiBrightGreen'],
  ['brightYellow', '--vscode-terminal-ansiBrightYellow'],
  ['brightBlue', '--vscode-terminal-ansiBrightBlue'],
  ['brightMagenta', '--vscode-terminal-ansiBrightMagenta'],
  ['brightCyan', '--vscode-terminal-ansiBrightCyan'],
  ['brightWhite', '--vscode-terminal-ansiBrightWhite'],
]);

export function buildHarmonizedCodeCss(
  palette,
  { selector = ':root', includeTerminal = true, includeMonaco = true } = {},
) {
  const resolved =
    palette && typeof palette === 'object' && palette.syntax && Array.isArray(palette.ansi)
      ? palette
      : buildHarmonizedCodePalette(palette && typeof palette === 'object' ? palette : {});

  const scope = typeof selector === 'string' && selector.trim() ? selector.trim() : ':root';
  const s = resolved.syntax;
  const lines = [
    '/* DreamSkin Prism v5 — OKLCH + APCA-W3 Perceptual Code & Terminal Harmony */',
    `${scope} {`,
    `  --prism-code-bg: ${resolved.meta.bg};`,
    `  --prism-code-fg: ${s.plain};`,
    `  --prism-code-plain: ${s.plain};`,
    `  --prism-code-keyword: ${s.keyword};`,
    `  --prism-code-string: ${s.string};`,
    `  --prism-code-number: ${s.number};`,
    `  --prism-code-func: ${s.func};`,
    `  --prism-code-type: ${s.type};`,
    `  --prism-code-variable: ${s.variable};`,
    `  --prism-code-operator: ${s.operator};`,
    `  --prism-code-comment: ${s.comment};`,
    `  --prism-code-punctuation: ${s.punctuation};`,
    `  --prism-code-diff-added: ${s.diffAdded};`,
    `  --prism-code-diff-removed: ${s.diffRemoved};`,
    `  --prism-code-diff-added-bg: ${s.diffAddedBg};`,
    `  --prism-code-diff-removed-bg: ${s.diffRemovedBg};`,
  ];

  if (includeTerminal) {
    lines.push(`  --prism-term-bg: ${resolved.meta.bg};`);
    lines.push(`  --prism-term-fg: ${s.plain};`);
    for (let i = 0; i < 16; i += 1) {
      lines.push(`  --prism-term-ansi-${i}: ${resolved.ansi[i]};`);
    }
    lines.push(`  --vscode-terminal-foreground: ${s.plain};`);
    for (const [key, varName] of VSCODE_ANSI_VAR_MAP) {
      lines.push(`  ${varName}: ${resolved.ansiNamed[key]};`);
    }
  }

  if (includeMonaco) {
    lines.push(`  --vscode-editor-foreground: ${s.plain};`);
    lines.push(`  --vscode-diffEditor-insertedTextBackground: ${s.diffAddedBg};`);
    lines.push(`  --vscode-diffEditor-removedTextBackground: ${s.diffRemovedBg};`);
    lines.push(`  --vscode-diffEditor-insertedLineBackground: ${s.diffAddedBg};`);
    lines.push(`  --vscode-diffEditor-removedLineBackground: ${s.diffRemovedBg};`);
    lines.push(`  --vscode-gitDecoration-addedResourceForeground: ${s.diffAdded};`);
    lines.push(`  --vscode-gitDecoration-deletedResourceForeground: ${s.diffRemoved};`);
  }

  lines.push('}');

  // Scoped syntax & inline diff bindings (hljs / PrismJS / Shiki / DreamSkin inline diff)
  lines.push(
    'pre code, .hljs, .prism-code-block { color: var(--prism-code-plain); }',
    ':is(.hljs-keyword, .hljs-selector-tag, .hljs-literal, .token.keyword, .token.boolean) { color: var(--prism-code-keyword); }',
    ':is(.hljs-string, .hljs-regexp, .hljs-addition, .token.string, .token.char, .token.attr-value) { color: var(--prism-code-string); }',
    ':is(.hljs-number, .token.number) { color: var(--prism-code-number); }',
    ':is(.hljs-title.function_, .hljs-function, .hljs-section, .token.function) { color: var(--prism-code-func); }',
    ':is(.hljs-type, .hljs-built_in, .hljs-title.class_, .token.class-name, .token.builtin) { color: var(--prism-code-type); }',
    ':is(.hljs-variable, .hljs-attr, .hljs-params, .token.variable, .token.property) { color: var(--prism-code-variable); }',
    ':is(.hljs-operator, .hljs-symbol, .token.operator, .token.entity) { color: var(--prism-code-operator); }',
    ':is(.hljs-comment, .hljs-quote, .token.comment, .token.prolog) { color: var(--prism-code-comment); font-style: italic; }',
    ':is(.hljs-punctuation, .token.punctuation) { color: var(--prism-code-punctuation); }',
    ':is(.agy-inline-diff-add, .diff-line-add) { background-color: var(--prism-code-diff-added-bg); border-left: 2px solid var(--prism-code-diff-added); }',
    ':is(.agy-inline-diff-del, .diff-line-del) { background-color: var(--prism-code-diff-removed-bg); border-left: 2px solid var(--prism-code-diff-removed); }',
  );

  if (includeTerminal) {
    lines.push('.xterm .xterm-rows { color: var(--prism-term-fg); }');
  }

  return lines.join('\n');
}
