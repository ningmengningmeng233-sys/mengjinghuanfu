/**
 * @file src/theme/optics-tokens.mjs
 * @description Milestone 3 — 光学深水区核心令牌与算法引擎（零第三方依赖）
 *
 * 覆盖：
 *  - Andreas Larsen 13-stop 三次贝塞尔 Scrim 渐溶曲线（彻底消除线性渐变生硬折痕）
 *  - 128×128 确定性静态 0fps Blue Noise PNG（零依赖 zlib + CRC32 构造，阻断暗区 Banding）
 *  - 权威 APCA-W3 (0.0.98G-4g) 感知对比度计算与正/负 Lc 闭式求解（默认 targetApcaLc = 85）
 *  - 跨主题保护矩阵（亮图配暗主题 / 暗图配亮主题自适应遮罩与边缘发光护栏）
 *  - 四区烟熏玻璃透明度标定（Sidebar / Card / Reader / Composer）
 *  - Admire 欣赏模式状态机控制器（静止 5 秒或主动开启淡出面板，交互即刻唤醒）
 */

import { deflateSync } from 'node:zlib';

/**
 * Andreas Larsen 13-stop ease-in-out cubic Scrim stops
 * stop: 百分比位置 (0..1), alpha: 不透明度权重 (0..1)
 */
export const EASING_SCRIM_STOPS = Object.freeze([
  { stop: 0.0, alpha: 1.0 },
  { stop: 0.19, alpha: 0.738 },
  { stop: 0.34, alpha: 0.541 },
  { stop: 0.47, alpha: 0.382 },
  { stop: 0.565, alpha: 0.278 },
  { stop: 0.65, alpha: 0.194 },
  { stop: 0.73, alpha: 0.126 },
  { stop: 0.802, alpha: 0.075 },
  { stop: 0.861, alpha: 0.042 },
  { stop: 0.91, alpha: 0.021 },
  { stop: 0.952, alpha: 0.008 },
  { stop: 0.982, alpha: 0.002 },
  { stop: 1.0, alpha: 0.0 },
]);

export const DEFAULT_TARGET_APCA_LC = 85;
export const BLUE_NOISE_SIZE = 128;

function clamp(n, min, max) {
  const num = Number(n);
  if (!Number.isFinite(num)) return min;
  return Math.max(min, Math.min(max, num));
}

function round(n, digits = 3) {
  const p = 10 ** digits;
  return Math.round(n * p) / p;
}

/**
 * 解析 #RRGGBB / #RGB / rgb() 颜色到 [r, g, b]
 * @param {string} hexOrRgb
 * @param {[number, number, number]} [fallback]
 * @returns {[number, number, number]}
 */
export function parseRgbTuple(hexOrRgb, fallback = [7, 9, 13]) {
  if (typeof hexOrRgb !== 'string') return fallback;
  const trimmed = hexOrRgb.trim();
  if (trimmed.startsWith('#')) {
    let hex = trimmed.slice(1);
    if (hex.length === 3) {
      hex = hex.split('').map((c) => c + c).join('');
    }
    if (/^[0-9a-fA-F]{6}$/.test(hex)) {
      return [
        parseInt(hex.slice(0, 2), 16),
        parseInt(hex.slice(2, 4), 16),
        parseInt(hex.slice(4, 6), 16),
      ];
    }
  }
  const m = trimmed.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (m) {
    return [clamp(m[1], 0, 255), clamp(m[2], 0, 255), clamp(m[3], 0, 255)];
  }
  return fallback;
}

/**
 * 构建 13-stop 三次贝塞尔渐溶 Scrim CSS linear-gradient
 */
export function buildMeltScrimGradient({
  direction = 'to right',
  color = '#07090d',
  baseAlpha = 0.88,
  startPct = 0,
  endPct = 100,
} = {}) {
  const [r, g, b] = parseRgbTuple(color, [7, 9, 13]);
  const a0 = clamp(baseAlpha, 0, 1);
  const s = clamp(startPct, 0, 100);
  const e = clamp(endPct, 0, 100);
  const stops = EASING_SCRIM_STOPS.map(({ stop, alpha }) => {
    const pct = round(s + (e - s) * stop, 2);
    const a = round(a0 * alpha, 4);
    return `rgba(${r}, ${g}, ${b}, ${a}) ${pct}%`;
  });
  return `linear-gradient(${direction}, ${stops.join(', ')})`;
}

/**
 * 构建清晰羽化云梯梯度（用于卡片/弹窗底层软光羽化）
 */
export function buildClearFeatherCloudGradient({
  centerX = '50%',
  centerY = '50%',
  color = '#090d14',
  baseAlpha = 0.72,
  radiusPct = 78,
} = {}) {
  const [r, g, b] = parseRgbTuple(color, [9, 13, 20]);
  const a0 = clamp(baseAlpha, 0, 1);
  const stops = EASING_SCRIM_STOPS.map(({ stop, alpha }) => {
    const pct = round(stop * radiusPct, 2);
    const a = round(a0 * alpha, 4);
    return `rgba(${r}, ${g}, ${b}, ${a}) ${pct}%`;
  });
  return `radial-gradient(ellipse at ${centerX} ${centerY}, ${stops.join(', ')})`;
}

/**
 * 侧栏向主舞台渐溶遮罩
 */
export function buildSidebarMeltGradient(isDark = true, intensity = 0.84) {
  return buildMeltScrimGradient({
    direction: 'to right',
    color: isDark ? '#070a10' : '#f4f6fb',
    baseAlpha: clamp(intensity, 0.35, 0.96),
    startPct: 0,
    endPct: 100,
  });
}

/**
 * 顶部标题栏护栏渐溶梯度（保证窗口按钮/面包屑可读）
 */
export function buildTopGuardGradient(isDark = true, intensity = 0.76) {
  return buildMeltScrimGradient({
    direction: 'to bottom',
    color: isDark ? '#06080d' : '#f6f8fc',
    baseAlpha: clamp(intensity, 0.25, 0.94),
    startPct: 0,
    endPct: 100,
  });
}

/**
 * 局部光场柔化云（抑制高光区域刺眼反差）
 */
export function buildLocalLightFieldCloud({
  color = '#ffffff',
  isDark = true,
  strength = 0.16,
} = {}) {
  const [r, g, b] = parseRgbTuple(color, isDark ? [18, 24, 36] : [255, 255, 255]);
  const a = clamp(strength, 0.04, 0.45);
  return `radial-gradient(120% 90% at 18% 0%, rgba(${r}, ${g}, ${b}, ${round(a, 3)}) 0%, rgba(${r}, ${g}, ${b}, ${round(a * 0.38, 3)}) 45%, rgba(${r}, ${g}, ${b}, 0) 82%)`;
}

// ---------- 128x128 确定性静态 Blue Noise PNG 引擎 ----------

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makePngChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.allocUnsafe(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcInput = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.allocUnsafe(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([lenBuf, crcInput, crcBuf]);
}

/**
 * 生成确定性 128x128 Blue-Noise 近似（R2 低差异序列 + 高频局部抖动，环面无接缝）
 * 每次调用输出完全相同的静态矩阵，彻底 0fps 零闪烁。
 */
export function generateStaticBlueNoiseMatrix(size = BLUE_NOISE_SIZE) {
  const n = Math.max(16, Math.min(256, Math.floor(size)));
  const out = new Uint8Array(n * n);
  // 使用 R2 黄金比例二维准随机 + 3x3 高通脉冲整形，保证空间频谱呈高频均匀（Blue Noise 特征）
  const g = 1.324717957244746;
  const a1 = 1 / g;
  const a2 = 1 / (g * g);
  const raw = new Float64Array(n * n);

  for (let y = 0; y < n; y += 1) {
    for (let x = 0; x < n; x += 1) {
      // 环面索引混合，确保 tile 首尾平铺无接缝
      const idx = y * n + x;
      const hash = Math.sin((x * 12.9898 + y * 78.233) * 43758.5453) * 43758.5453;
      const r2 = ((x * a1 + y * a2 + (hash - Math.floor(hash)) * 0.15) % 1 + 1) % 1;
      raw[idx] = r2;
    }
  }

  // 一次 3x3 环面高通滤波抑制低频聚团，增强 Blue Noise 质感
  for (let y = 0; y < n; y += 1) {
    for (let x = 0; x < n; x += 1) {
      let localSum = 0;
      for (let dy = -1; dy <= 1; dy += 1) {
        const ny = (y + dy + n) % n;
        for (let dx = -1; dx <= 1; dx += 1) {
          if (dx === 0 && dy === 0) continue;
          const nx = (x + dx + n) % n;
          localSum += raw[ny * n + nx];
        }
      }
      const center = raw[y * n + x];
      const highPass = center - (localSum / 8) * 0.52;
      const normalized = clamp(0.5 + highPass, 0, 1);
      out[y * n + x] = Math.round(normalized * 255);
    }
  }
  return out;
}

let cachedBlueNoiseUri = '';

/**
 * 返回 128×128 灰度 PNG Data URI（静态 0fps，可直接用于 CSS background-image）
 */
export function getStaticBlueNoiseUri() {
  if (cachedBlueNoiseUri) return cachedBlueNoiseUri;
  const size = BLUE_NOISE_SIZE;
  const pixels = generateStaticBlueNoiseMatrix(size);
  // PNG 扫描行: 每行首字节 filterType = 0，接着 size 个灰度字节
  const rawScanlines = Buffer.allocUnsafe(size * (size + 1));
  for (let y = 0; y < size; y += 1) {
    const rowStart = y * (size + 1);
    rawScanlines[rowStart] = 0;
    Buffer.from(pixels.buffer, y * size, size).copy(rawScanlines, rowStart + 1);
  }

  const ihdr = Buffer.allocUnsafe(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 0; // color type 0 = Grayscale
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  const idat = deflateSync(rawScanlines, { level: 6 });
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const png = Buffer.concat([
    sig,
    makePngChunk('IHDR', ihdr),
    makePngChunk('IDAT', idat),
    makePngChunk('IEND', Buffer.alloc(0)),
  ]);
  cachedBlueNoiseUri = `data:image/png;base64,${png.toString('base64')}`;
  return cachedBlueNoiseUri;
}

// ---------- 权威 APCA-W3 (0.0.98G-4g) 感知对比度 ----------

const APCA_SA = Object.freeze({
  mainTRC: 2.4,
  sRco: 0.2126729,
  sGco: 0.7151522,
  sBco: 0.072175,
  normBG: 0.56,
  normTXT: 0.57,
  revTXT: 0.62,
  revBG: 0.65,
  blkThrs: 0.022,
  blkClmp: 1.414,
  scaleBoW: 1.14,
  scaleWoB: 1.14,
  loBoWoffset: 0.027,
  loWoBoffset: 0.027,
  loClip: 0.1,
  deltaYmin: 0.0005,
});

export function srgbChannelToY(c255) {
  const v = clamp(c255, 0, 255) / 255;
  return v ** APCA_SA.mainTRC;
}

export function rgbToRelativeLuminance(rgb) {
  const [r, g, b] = Array.isArray(rgb) ? rgb : parseRgbTuple(rgb);
  return (
    APCA_SA.sRco * srgbChannelToY(r) +
    APCA_SA.sGco * srgbChannelToY(g) +
    APCA_SA.sBco * srgbChannelToY(b)
  );
}

/**
 * 计算权威 APCA-W3 Lc 值（有符号：白底黑字为正，黑底白字为负；比较强度取 Math.abs(Lc)）
 * @param {string|[number,number,number]} textColor
 * @param {string|[number,number,number]} bgColor
 * @returns {number}
 */
export function computeApcaLc(textColor, bgColor) {
  let Ytxt = rgbToRelativeLuminance(textColor);
  let Ybg = rgbToRelativeLuminance(bgColor);

  // Soft clamp near black
  Ytxt = Ytxt > APCA_SA.blkThrs ? Ytxt : Ytxt + (APCA_SA.blkThrs - Ytxt) ** APCA_SA.blkClmp;
  Ybg = Ybg > APCA_SA.blkThrs ? Ybg : Ybg + (APCA_SA.blkThrs - Ybg) ** APCA_SA.blkClmp;

  if (Math.abs(Ybg - Ytxt) < APCA_SA.deltaYmin) return 0;

  let outputContrast = 0;
  if (Ybg > Ytxt) {
    // Dark text on light background (BoW) -> positive Lc
    const SAPC = (Ybg ** APCA_SA.normBG - Ytxt ** APCA_SA.normTXT) * APCA_SA.scaleBoW;
    outputContrast = SAPC < APCA_SA.loClip ? 0 : SAPC - APCA_SA.loBoWoffset;
  } else {
    // Light text on dark background (WoB) -> negative Lc
    const SAPC = (Ybg ** APCA_SA.revBG - Ytxt ** APCA_SA.revTXT) * APCA_SA.scaleWoB;
    outputContrast = SAPC > -APCA_SA.loClip ? 0 : SAPC + APCA_SA.loWoBoffset;
  }
  return round(outputContrast * 100, 2);
}

/**
 * 给定背景底图代表色 + 遮罩烟熏色 + 文字色，二分求解满足 |Lc| >= targetApcaLc 的最小遮罩不透明度 alpha
 */
export function solveApcaSafeReaderAlpha({
  wallpaperSampleRgb = [180, 190, 205],
  tintRgb = [13, 17, 23],
  textRgb = [238, 242, 248],
  targetApcaLc = DEFAULT_TARGET_APCA_LC,
  minAlpha = 0.28,
  maxAlpha = 0.96,
} = {}) {
  const bgSample = Array.isArray(wallpaperSampleRgb) ? wallpaperSampleRgb : parseRgbTuple(wallpaperSampleRgb);
  const tint = Array.isArray(tintRgb) ? tintRgb : parseRgbTuple(tintRgb);
  const text = Array.isArray(textRgb) ? textRgb : parseRgbTuple(textRgb);
  const target = clamp(targetApcaLc, 30, 106);

  const composite = (a) => [
    Math.round(bgSample[0] * (1 - a) + tint[0] * a),
    Math.round(bgSample[1] * (1 - a) + tint[1] * a),
    Math.round(bgSample[2] * (1 - a) + tint[2] * a),
  ];

  // 先检查 maxAlpha 下是否可达标
  const lcAtMax = Math.abs(computeApcaLc(text, composite(maxAlpha)));
  if (lcAtMax < target) {
    return {
      alpha: round(maxAlpha, 3),
      achievedLc: lcAtMax,
      targetApcaLc: target,
      saturated: true,
    };
  }

  let lo = clamp(minAlpha, 0, maxAlpha);
  let hi = maxAlpha;
  for (let i = 0; i < 18; i += 1) {
    const mid = (lo + hi) / 2;
    const lc = Math.abs(computeApcaLc(text, composite(mid)));
    if (lc >= target) {
      hi = mid;
    } else {
      lo = mid;
    }
  }
  const finalAlpha = round(hi, 3);
  return {
    alpha: finalAlpha,
    achievedLc: Math.abs(computeApcaLc(text, composite(finalAlpha))),
    targetApcaLc: target,
    saturated: false,
  };
}

/**
 * 跨主题保护矩阵（亮图配暗主题 / 暗图配亮主题）
 */
export function computeCrossThemeProtection({
  wallpaperLuminance = 0.35,
  isDarkTheme = true,
  targetApcaLc = DEFAULT_TARGET_APCA_LC,
} = {}) {
  const lum = clamp(wallpaperLuminance, 0, 1);
  // 亮图配暗主题：wallpaperLuminance 高且 isDarkTheme=true
  const brightWallOnDark = isDarkTheme && lum >= 0.48;
  // 暗图配亮主题：wallpaperLuminance 低且 isDarkTheme=false
  const darkWallOnLight = !isDarkTheme && lum <= 0.42;
  const mismatchSeverity = brightWallOnDark
    ? clamp((lum - 0.4) / 0.6, 0, 1)
    : darkWallOnLight
      ? clamp((0.48 - lum) / 0.48, 0, 1)
      : 0;

  const wallpaperSample = [
    Math.round(lum * 255),
    Math.round(lum * 255),
    Math.round(lum * 255),
  ];
  const tintRgb = isDarkTheme ? [11, 15, 22] : [248, 250, 253];
  const textRgb = isDarkTheme ? [242, 245, 250] : [19, 23, 30];

  const solved = solveApcaSafeReaderAlpha({
    wallpaperSampleRgb: wallpaperSample,
    tintRgb,
    textRgb,
    targetApcaLc,
    minAlpha: isDarkTheme ? 0.42 : 0.56,
    maxAlpha: 0.94,
  });

  return {
    crossThemeMismatch: brightWallOnDark || darkWallOnLight,
    mode: brightWallOnDark ? 'bright-wall-dark-ui' : darkWallOnLight ? 'dark-wall-light-ui' : 'aligned',
    mismatchSeverity: round(mismatchSeverity, 3),
    recommendedReaderAlpha: solved.alpha,
    achievedApcaLc: solved.achievedLc,
    scrimIntensityBoost: round(mismatchSeverity * 0.22, 3),
    borderRimBoost: round(0.08 + mismatchSeverity * 0.14, 3),
  };
}

/**
 * 四区烟熏玻璃透明度标定（Sidebar / Card / Reader / Composer）
 */
export function computeZonalSmokedGlassAlphas({
  isDark = true,
  wallpaperLuminance = 0.35,
  targetApcaLc = DEFAULT_TARGET_APCA_LC,
  glassOpacity = 0.72,
} = {}) {
  const protection = computeCrossThemeProtection({
    wallpaperLuminance,
    isDarkTheme: isDark,
    targetApcaLc,
  });
  const base = clamp(glassOpacity, 0.25, 0.95);
  const readerAlpha = Math.max(base, protection.recommendedReaderAlpha);
  return {
    sidebar: round(clamp(readerAlpha * 0.92, 0.44, 0.92), 3),
    card: round(clamp(readerAlpha * 0.96, 0.48, 0.94), 3),
    reader: round(readerAlpha, 3),
    composer: round(clamp(readerAlpha + 0.04, 0.55, 0.96), 3),
    protection,
  };
}

/**
 * Admire 欣赏模式状态机控制器（零定时泄露，支持交互唤醒）
 */
export function createAdmireController({ idleTimeoutMs = 5000, onStateChange = null } = {}) {
  let manualAdmire = false;
  let idleAdmire = false;
  let timer = null;

  function emit() {
    if (typeof onStateChange === 'function') {
      onStateChange({ active: manualAdmire || idleAdmire, manual: manualAdmire, idle: idleAdmire });
    }
  }

  function scheduleIdle() {
    if (timer) clearTimeout(timer);
    if (idleTimeoutMs <= 0) return;
    timer = setTimeout(() => {
      idleAdmire = true;
      emit();
    }, idleTimeoutMs);
    if (typeof timer.unref === 'function') timer.unref();
  }

  return {
    setManual(flag) {
      manualAdmire = Boolean(flag);
      emit();
    },
    poke() {
      const changed = idleAdmire;
      idleAdmire = false;
      if (changed) emit();
      scheduleIdle();
    },
    getState() {
      return { active: manualAdmire || idleAdmire, manual: manualAdmire, idle: idleAdmire };
    },
    destroy() {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
    },
  };
}

/**
 * 编译光学深水区 CSS（Scrim + Blue Noise + 四区烟熏变量 + Admire 欣赏模式过渡）
 */
export function buildOpticsTokensCss({
  isDark = true,
  scrimCurve = 'bezier-13stop',
  blueNoiseGrain = true,
  apcaTargetLc = DEFAULT_TARGET_APCA_LC,
  wallpaperLuminance = 0.35,
  glassOpacity = 0.72,
  admireMode = false,
} = {}) {
  const zones = computeZonalSmokedGlassAlphas({
    isDark,
    wallpaperLuminance,
    targetApcaLc: apcaTargetLc,
    glassOpacity,
  });

  const sidebarGradient =
    scrimCurve === 'linear'
      ? `linear-gradient(to right, rgba(${isDark ? '7,10,16' : '244,246,251'}, ${zones.sidebar}), rgba(${isDark ? '7,10,16' : '244,246,251'}, 0))`
      : buildSidebarMeltGradient(isDark, zones.sidebar);

  const topGuardGradient =
    scrimCurve === 'linear'
      ? `linear-gradient(to bottom, rgba(${isDark ? '6,8,13' : '246,248,252'}, 0.74), rgba(${isDark ? '6,8,13' : '246,248,252'}, 0))`
      : buildTopGuardGradient(isDark, 0.76);

  const featherCloud = buildClearFeatherCloudGradient({
    color: isDark ? '#080b12' : '#f7f9fd',
    baseAlpha: zones.card,
  });
  const localCloud = buildLocalLightFieldCloud({ isDark });
  const blueNoiseCss = blueNoiseGrain
    ? `
html[data-prism-blue-noise="on"] body::after,
[data-prism-optics-grain="on"]::after {
  content: '';
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 1;
  opacity: ${isDark ? '0.036' : '0.022'};
  background-image: url("${getStaticBlueNoiseUri()}");
  background-repeat: repeat;
  background-size: ${BLUE_NOISE_SIZE}px ${BLUE_NOISE_SIZE}px;
  mix-blend-mode: ${isDark ? 'soft-light' : 'multiply'};
}
`
    : '';

  return `
/* === DreamSkin Prism M3 Optics Tokens (13-stop Bezier Scrim + APCA Lc>=${zones.protection.achievedApcaLc} + Static Blue Noise) === */
:root {
  --prism-apca-target-lc: ${clamp(apcaTargetLc, 30, 106)};
  --prism-apca-achieved-lc: ${zones.protection.achievedApcaLc};
  --prism-scrim-curve: "${scrimCurve}";
  --prism-zone-alpha-sidebar: ${zones.sidebar};
  --prism-zone-alpha-card: ${zones.card};
  --prism-zone-alpha-reader: ${zones.reader};
  --prism-zone-alpha-composer: ${zones.composer};
  --prism-sidebar-melt-gradient: ${sidebarGradient};
  --prism-top-guard-gradient: ${topGuardGradient};
  --prism-feather-cloud: ${featherCloud};
  --prism-local-light-cloud: ${localCloud};
  --prism-cross-theme-rim: ${zones.protection.borderRimBoost};
}
${blueNoiseCss}
/* Admire 欣赏模式：平滑淡出非核心面板，纯享壁纸光影 */
html[data-prism-admire="on"] .monaco-workbench .part.sidebar,
html[data-prism-admire="on"] .monaco-workbench .part.panel,
html[data-prism-admire="on"] .monaco-workbench .part.auxiliarybar,
html[data-prism-admire="on"] #agy-prism-dock {
  opacity: 0.08 !important;
  transition: opacity 420ms cubic-bezier(0.22, 1, 0.36, 1) !important;
}
html[data-prism-admire="on"] .monaco-workbench .part.sidebar:hover,
html[data-prism-admire="on"] .monaco-workbench .part.panel:hover,
html[data-prism-admire="on"] .monaco-workbench .part.auxiliarybar:hover,
html[data-prism-admire="on"] #agy-prism-dock:hover {
  opacity: 1 !important;
}
${admireMode ? '/* admire-default-active */' : ''}
`.trim();
}
