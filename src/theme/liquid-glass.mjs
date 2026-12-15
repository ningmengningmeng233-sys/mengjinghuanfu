/**
 * @file src/theme/liquid-glass.mjs
 * @description Milestone 3 — 零依赖原生液态玻璃光学引擎（基于 `glisse` 语义移植，严禁安装 npm 包或引入 React）
 *
 * 严格遵循设计规范：
 *  - 三档材质：'classic-frost' | 'liquid-glass' | 'clear-lens'
 *  - 全参数 `--lg-*` 映射（tint / blur / bend / depth / dispersion / zoom / rimShine / cornerShape / pressStretch / refraction）
 *  - 双态变体：regular（磨砂可读：侧栏/设置/大屏/正文浮岛）与 clear（通透高折：胶囊/徽标/标签）
 *  - 单层玻璃不嵌套铁律：多层玻璃嵌套时自动将内层 backdrop-filter 与折射归零
 *  - 渐进增强 `corner-shape: squircle`：@supports 原生支持，绝不用 clip-path 截断高光和阴影
 *  - 性能旁路：`data-prism-refraction="off"` 彻底摘除 SVG `feDisplacementMap` + `feColorMatrix` 滤镜（绝不只是把 bend 设成 0），保留柔和磨砂与边缘高光
 *  - 无障碍降级：`prefers-reduced-transparency: reduce`、`prefers-contrast: more`、`prefers-reduced-motion: reduce`
 */

import { DEFAULT_LIQUID_GLASS } from '../prism/shared/schema.mjs';

export const LIQUID_GLASS_DEFAULTS = Object.freeze({ ...DEFAULT_LIQUID_GLASS });

function clamp(n, min, max) {
  const num = Number(n);
  if (!Number.isFinite(num)) return min;
  return Math.max(min, Math.min(max, num));
}

function round(n, digits = 3) {
  const p = 10 ** digits;
  return Math.round(n * p) / p;
}

export function normalizeLiquidGlassConfig(raw = {}) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const glassMaterial = ['classic-frost', 'liquid-glass', 'clear-lens'].includes(src.glassMaterial)
    ? src.glassMaterial
    : LIQUID_GLASS_DEFAULTS.glassMaterial;
  const cornerShape = src.cornerShape === 'round' ? 'round' : 'squircle';
  const pressStretch = src.pressStretch === 'none' ? 'none' : 'normal';
  const refraction = ['auto', 'on', 'off'].includes(src.refraction) ? src.refraction : 'auto';
  const tint = typeof src.tint === 'string' && src.tint.trim() ? src.tint.trim() : LIQUID_GLASS_DEFAULTS.tint;

  return {
    glassMaterial,
    tint,
    blur: clamp(src.blur ?? LIQUID_GLASS_DEFAULTS.blur, 0, 48),
    bend: clamp(src.bend ?? LIQUID_GLASS_DEFAULTS.bend, -1, 1),
    depth: clamp(src.depth ?? LIQUID_GLASS_DEFAULTS.depth, 0, 1),
    dispersion: clamp(src.dispersion ?? LIQUID_GLASS_DEFAULTS.dispersion, 0, 1),
    zoom: clamp(src.zoom ?? LIQUID_GLASS_DEFAULTS.zoom, 0.8, 1.5),
    rimShine: clamp(src.rimShine ?? LIQUID_GLASS_DEFAULTS.rimShine, 0, 1),
    cornerShape,
    pressStretch,
    refraction,
  };
}

/**
 * 将 `appearance.liquidGlass` 映射为完整 `--lg-*` 设计令牌对象
 */
export function resolveLiquidGlassVars(appearance = {}, isDark = true) {
  const cfg = normalizeLiquidGlassConfig(
    appearance && appearance.liquidGlass ? appearance.liquidGlass : appearance
  );

  const isClassic = cfg.glassMaterial === 'classic-frost';
  const isClearLens = cfg.glassMaterial === 'clear-lens';

  // clear-lens 降低底层 blur、放大折射 bend 与边缘高光；classic-frost 关闭复杂弯折
  const effectiveBlur = isClassic
    ? Math.max(10, cfg.blur)
    : isClearLens
      ? Math.min(cfg.blur, 10)
      : cfg.blur;
  const effectiveBend = isClassic ? 0 : isClearLens ? clamp(cfg.bend * 1.25, -1, 1) : cfg.bend;
  const effectiveDepth = isClassic ? 0 : isClearLens ? clamp(cfg.depth * 1.15, 0, 1) : cfg.depth;
  const effectiveDispersion = isClassic ? 0 : cfg.dispersion;
  const effectiveZoom = isClassic ? 1 : cfg.zoom;
  const effectiveRimShine = isClearLens ? clamp(cfg.rimShine * 1.2, 0, 1) : cfg.rimShine;

  const baseFill = isDark ? 'rgba(19, 24, 34, 0.72)' : 'rgba(255, 255, 255, 0.74)';
  const clearFill = isDark ? 'rgba(22, 28, 40, 0.36)' : 'rgba(255, 255, 255, 0.42)';
  const foreground = isDark ? '#f2f5fa' : '#141820';

  return {
    config: cfg,
    vars: {
      '--lg-glass': cfg.tint,
      '--lg-glass-clear': clearFill,
      '--lg-blur': `${round(effectiveBlur, 1)}px`,
      '--lg-clear-blur': `${round(Math.min(12, Math.max(4, effectiveBlur * 0.45)), 1)}px`,
      '--lg-glass-bend': String(round(effectiveBend, 3)),
      '--lg-glass-depth': String(round(effectiveDepth, 3)),
      '--lg-glass-dispersion': String(round(effectiveDispersion, 3)),
      '--lg-glass-zoom': String(round(effectiveZoom, 3)),
      '--lg-rim-shine': String(round(effectiveRimShine, 3)),
      '--lg-corner-shape': cfg.cornerShape,
      '--lg-press-stretch': cfg.pressStretch === 'none' ? '1' : '1.018',
      '--lg-fill': baseFill,
      '--lg-on': isDark ? '#58a6ff' : '#0969da',
      '--lg-off': isDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(15, 23, 42, 0.14)',
      '--lg-destructive': '#ef4444',
      '--lg-foreground': foreground,
      '--lg-spring-ease': 'cubic-bezier(0.32, 0.72, 0, 1)',
    },
  };
}

/**
 * 构建用于 SVG feDisplacementMap 的对称边缘斜坡折射场 Data URI（无需 Canvas / 运行时绘制）
 * 保留 bend 正负方向：正值外扩折射，负值向内聚光放大镜效果。
 */
function buildDisplacementFieldUri(bend = 0.25, depth = 0.3, zoom = 1.0) {
  const b = clamp(Math.abs(bend) + depth * 0.5, 0.05, 1.5);
  const offset = round(Math.min(46, 12 + b * 24), 1);
  const scaleTag = round(zoom, 2);
  const neg = Number(bend) < 0;
  const xStart = neg ? '#008080' : '#ff8080';
  const xEnd = neg ? '#ff8080' : '#008080';
  const yStart = neg ? '#800080' : '#80ff80';
  const yEnd = neg ? '#80ff80' : '#800080';
  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" data-zoom="${scaleTag}" data-sign="${neg ? -1 : 1}">`,
    '<defs>',
    '<linearGradient id="gx" x1="0%" y1="0%" x2="100%" y2="0%">',
    `<stop offset="0%" stop-color="${xStart}"/>`,
    `<stop offset="${offset}%" stop-color="#808080"/>`,
    `<stop offset="${100 - offset}%" stop-color="#808080"/>`,
    `<stop offset="100%" stop-color="${xEnd}"/>`,
    '</linearGradient>',
    '<linearGradient id="gy" x1="0%" y1="0%" x2="0%" y2="100%">',
    `<stop offset="0%" stop-color="${yStart}"/>`,
    `<stop offset="${offset}%" stop-color="#808080"/>`,
    `<stop offset="${100 - offset}%" stop-color="#808080"/>`,
    `<stop offset="100%" stop-color="${yEnd}"/>`,
    '</linearGradient>',
    '</defs>',
    '<rect width="200" height="200" fill="#808080"/>',
    '<rect width="200" height="200" fill="url(#gx)" style="mix-blend-mode:screen"/>',
    '<rect width="200" height="200" fill="url(#gy)" opacity="0.5"/>',
    '</svg>',
  ].join('');
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/**
 * 生成原生 SVG <filter>（Chromium backdrop-filter: url(#...) 可直接调用，含正负折射方向与保 Alpha 防过曝 RGB 色散）
 */
export function buildLiquidGlassSvgFilter({
  filterId = 'prism-liquid-glass-filter',
  bend = 0.25,
  depth = 0.3,
  dispersion = 0.2,
  zoom = 1.0,
} = {}) {
  const dir = Number(bend) < 0 ? -1 : 1;
  const zoomBoost = clamp(Math.abs(Number(zoom || 1) - 1) * 14, 0, 10);
  const mag = clamp(Math.abs(Number(bend || 0)) * 26 + Number(depth || 0) * 16 + zoomBoost, 1.5, 44);
  const baseScale = round(dir * mag, 2);
  const dispDelta = round(clamp(Number(dispersion || 0) * 8, 0, 10), 2);
  const rScale = round(baseScale + dir * dispDelta, 2);
  const bScale = round(baseScale - dir * dispDelta, 2);
  const fieldUri = buildDisplacementFieldUri(bend, depth, zoom);

  return `<svg id="prism-lg-svg-defs" xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:fixed;width:0;height:0;pointer-events:none" aria-hidden="true">
  <defs>
    <filter id="${filterId}" x="-12%" y="-12%" width="124%" height="124%" color-interpolation-filters="sRGB">
      <feImage href="${fieldUri}" result="lgField" preserveAspectRatio="none"/>
      <feDisplacementMap id="${filterId}-r" in="SourceGraphic" in2="lgField" scale="${rScale}" xChannelSelector="R" yChannelSelector="G" result="dispR"/>
      <feDisplacementMap id="${filterId}-g" in="SourceGraphic" in2="lgField" scale="${baseScale}" xChannelSelector="R" yChannelSelector="G" result="dispG"/>
      <feDisplacementMap id="${filterId}-b" in="SourceGraphic" in2="lgField" scale="${bScale}" xChannelSelector="R" yChannelSelector="G" result="dispB"/>
      <feColorMatrix in="dispR" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="chR"/>
      <feColorMatrix in="dispG" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="chG"/>
      <feColorMatrix in="dispB" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="chB"/>
      <feComposite in="chR" in2="chG" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" result="chRG"/>
      <feComposite in="chRG" in2="chB" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" result="lgRgb"/>
      <feComposite in="lgRgb" in2="dispG" operator="in" result="lgRefracted"/>
    </filter>
  </defs>
</svg>`;
}

/**
 * 评估当前自动折射降级状态（供宿主脚本与测试调用）
 * @param {{ refraction?: 'auto'|'on'|'off', streaming?: boolean, scrolling?: boolean, windowBlurred?: boolean, cpuThrottled?: boolean, reducedTransparency?: boolean, prefersContrast?: boolean }} signals
 * @returns {'on'|'off'}
 */
export function evaluateAutoRefractionState(signals = {}) {
  const mode = signals.refraction || 'auto';
  if (mode === 'off') return 'off';
  if (signals.reducedTransparency || signals.prefersContrast) return 'off';
  if (mode === 'on') return 'on';
  if (signals.streaming || signals.scrolling || signals.windowBlurred || signals.cpuThrottled) {
    return 'off';
  }
  return 'on';
}

/**
 * 构建完整零依赖原生液态玻璃 CSS（含双态变体、单层不嵌套铁律、squircle 渐进增强、refraction="off" 彻底旁路、三大无障碍降级）
 */
export function buildLiquidGlassCss({
  appearance = {},
  isDark = true,
  filterId = 'prism-liquid-glass-filter',
} = {}) {
  const { config, vars } = resolveLiquidGlassVars(appearance, isDark);
  const varLines = Object.entries(vars)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join('\n');

  const isClassic = config.glassMaterial === 'classic-frost';
  const useSvgRefraction = !isClassic && config.refraction !== 'off';
  const regularBackdrop = useSvgRefraction
    ? `blur(var(--lg-blur)) saturate(1.22) url(#${filterId})`
    : `blur(var(--lg-blur)) saturate(1.18)`;
  const clearBackdrop = useSvgRefraction
    ? `blur(var(--lg-clear-blur)) saturate(1.36) url(#${filterId})`
    : `blur(var(--lg-clear-blur)) saturate(1.28)`;

  return `
/* === DreamSkin Prism M3 Liquid Glass Engine (Zero-Dep Glisse Semantics) === */
:root {
${varLines}
}

/* 1. regular 变体（磨砂可读：侧栏 / 卡片 / 设置面板 / 正文浮岛 / 大屏） */
:where(
  .lg-glass,
  .lg-glass-regular,
  [data-prism-glass-surface="regular"],
  #agy-prism-panel,
  #agy-prism-dock .prism-dock-panel,
  .prism-glass-card
) {
  background: var(--lg-glass, var(--lg-fill));
  color: var(--lg-foreground);
  -webkit-backdrop-filter: ${regularBackdrop};
  backdrop-filter: ${regularBackdrop};
  border: 1px solid rgba(255, 255, 255, calc(0.14 + var(--lg-rim-shine, 0.35) * 0.32));
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, calc(0.12 + var(--lg-rim-shine, 0.35) * 0.42)),
    inset 0 -1px 0 rgba(0, 0, 0, ${isDark ? '0.28' : '0.06'}),
    0 12px 32px rgba(0, 0, 0, ${isDark ? '0.32' : '0.12'});
  transition: transform 220ms var(--lg-spring-ease), opacity 180ms ease;
}

/* 2. clear 变体（通透高折：状态胶囊 / 启动标签 / 浮动徽标） */
:where(
  .lg-glass-clear,
  [data-prism-glass-surface="clear"],
  .agy-capsule,
  .prism-capsule-pill,
  .prism-launch-badge
) {
  background: var(--lg-glass-clear);
  color: var(--lg-foreground);
  -webkit-backdrop-filter: ${clearBackdrop};
  backdrop-filter: ${clearBackdrop};
  border: 1px solid rgba(255, 255, 255, calc(0.22 + var(--lg-rim-shine, 0.35) * 0.42));
  box-shadow:
    inset 0 1px 1px rgba(255, 255, 255, calc(0.24 + var(--lg-rim-shine, 0.35) * 0.48)),
    0 6px 20px rgba(0, 0, 0, ${isDark ? '0.26' : '0.1'});
  transition: transform 220ms var(--lg-spring-ease), opacity 180ms ease;
}

/* 微压形变反馈（按压/激活） */
:where(.lg-glass, .lg-glass-clear, [data-prism-glass-surface]):active {
  transform: scale(var(--lg-press-stretch, 1.018));
}

/* 3. 单层玻璃不嵌套铁律：嵌套于任意玻璃容器内部的次级玻璃面必须彻底退化为普通半透明层 */
:where(.lg-glass, .lg-glass-regular, .lg-glass-clear, [data-prism-glass-surface])
  :where(.lg-glass, .lg-glass-regular, .lg-glass-clear, [data-prism-glass-surface]) {
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
  filter: none !important;
  box-shadow: none;
}

/* 4. Chromium 原生 corner-shape: squircle 渐进增强（严禁 clip-path 截断高光/阴影） */
@supports (corner-shape: squircle) {
  :where(.lg-glass, .lg-glass-regular, .lg-glass-clear, [data-prism-glass-surface], #agy-prism-panel, .agy-capsule) {
    corner-shape: var(--lg-corner-shape, squircle);
  }
}

/* 5. 折射旁路：data-prism-refraction="off" 时必须彻底摘除 SVG url(#filter)（绝不只是把 bend 设 0） */
html[data-prism-refraction="off"] :where(.lg-glass, .lg-glass-regular, [data-prism-glass-surface="regular"], #agy-prism-panel, #agy-prism-dock .prism-dock-panel, .prism-glass-card),
[data-prism-refraction="off"] :where(.lg-glass, .lg-glass-regular, [data-prism-glass-surface="regular"], #agy-prism-panel, #agy-prism-dock .prism-dock-panel, .prism-glass-card) {
  -webkit-backdrop-filter: blur(var(--lg-blur)) saturate(1.16) !important;
  backdrop-filter: blur(var(--lg-blur)) saturate(1.16) !important;
}
html[data-prism-refraction="off"] :where(.lg-glass-clear, [data-prism-glass-surface="clear"], .agy-capsule, .prism-capsule-pill, .prism-launch-badge),
[data-prism-refraction="off"] :where(.lg-glass-clear, [data-prism-glass-surface="clear"], .agy-capsule, .prism-capsule-pill, .prism-launch-badge) {
  -webkit-backdrop-filter: blur(var(--lg-clear-blur)) saturate(1.2) !important;
  backdrop-filter: blur(var(--lg-clear-blur)) saturate(1.2) !important;
}

/* 6. 无障碍降级铁律 */
@media (prefers-reduced-transparency: reduce) {
  :where(.lg-glass, .lg-glass-regular, .lg-glass-clear, [data-prism-glass-surface], #agy-prism-panel, .agy-capsule) {
    -webkit-backdrop-filter: none !important;
    backdrop-filter: none !important;
    background: var(--lg-fill) !important;
  }
}

@media (prefers-contrast: more) {
  :where(.lg-glass, .lg-glass-regular, .lg-glass-clear, [data-prism-glass-surface], #agy-prism-panel, .agy-capsule) {
    -webkit-backdrop-filter: none !important;
    backdrop-filter: none !important;
    border-width: 1.5px !important;
    border-color: var(--lg-foreground) !important;
  }
}

@media (prefers-reduced-motion: reduce) {
  :where(.lg-glass, .lg-glass-regular, .lg-glass-clear, [data-prism-glass-surface], #agy-prism-panel, .agy-capsule) {
    transition: none !important;
    transform: none !important;
  }
  :where(.lg-glass, .lg-glass-clear, [data-prism-glass-surface]):active {
    transform: none !important;
  }
}
`.trim();
}

/**
 * 生成可直接在宿主浏览器注入 SVG <filter> 节点的轻量 IIFE
 */
export function buildLiquidGlassSvgMountScript(appearance = {}) {
  const cfg = normalizeLiquidGlassConfig(
    appearance && appearance.liquidGlass ? appearance.liquidGlass : appearance
  );
  if (cfg.glassMaterial === 'classic-frost' || cfg.refraction === 'off') {
    return `(function(){if(typeof document==='undefined')return;var el=document.getElementById('prism-liquid-glass-svg-defs');if(el&&el.parentNode)el.parentNode.removeChild(el);})();`;
  }
  const svgMarkup = buildLiquidGlassSvgFilter(cfg);
  return `(function(){
  if (typeof document === 'undefined') return;
  var SVG_ID = 'prism-liquid-glass-svg-defs';
  var existing = document.getElementById(SVG_ID);
  if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
  var host = document.body || document.documentElement;
  if (!host || typeof document.createElementNS !== 'function') return;
  var wrap = document.createElement('div');
  wrap.id = SVG_ID;
  wrap.setAttribute('aria-hidden', 'true');
  wrap.style.cssText = 'position:fixed;width:0;height:0;overflow:hidden;pointer-events:none;z-index:-1;';
  if ('innerHTML' in wrap) {
    wrap.innerHTML = ${JSON.stringify(svgMarkup)};
  }
  host.appendChild(wrap);
})();`;
}

/**
 * 浏览器端自动折射动态调度器脚本（供 host/wallpaper-inject 使用，零依赖，无 localStorage）
 * 包含真实 4× CPU / 长帧卡顿自动探测：
 *  - PerformanceObserver('longtask') 监听 >50ms 长任务
 *  - requestAnimationFrame 帧间隔监测（连续 3 帧 >55ms 自动降级为 off，连续 8 帧 <32ms 或冷却期自动恢复）
 */
export function buildAutoRefractionRuntimeScript() {
  return `(function(){
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  if (window.__PRISM_REFRACTION_CTRL__ && !window.__PRISM_REFRACTION_CTRL__._stopped) return;
  var state = { mode: 'auto', streaming: false, scrolling: false, blurred: false, cpuThrottled: false };
  var scrollTimer = null;
  var coolTimer = null;
  var slowFrames = 0;
  var smoothFrames = 0;
  var lastFrameTs = 0;
  var rafRunning = false;
  var rafId = 0;
  var po = null;
  var disposed = false;

  function syncAttr() {
    var root = document.documentElement;
    if (!root) return;
    var off = state.mode === 'off' || (state.mode === 'auto' && (state.streaming || state.scrolling || state.blurred || state.cpuThrottled));
    root.setAttribute('data-prism-refraction', off ? 'off' : 'on');
  }

  function scheduleCoolDownRecovery() {
    if (coolTimer) clearTimeout(coolTimer);
    coolTimer = setTimeout(function() {
      slowFrames = 0;
      if (state.cpuThrottled) {
        state.cpuThrottled = false;
        syncAttr();
      }
    }, 1800);
    if (coolTimer && typeof coolTimer.unref === 'function') coolTimer.unref();
  }

  function recordFrameDelta(deltaMs) {
    var d = Number(deltaMs) || 0;
    if (d > 55) {
      slowFrames += 1;
      smoothFrames = 0;
      if (slowFrames >= 3) {
        state.cpuThrottled = true;
        syncAttr();
        scheduleCoolDownRecovery();
      }
    } else if (d > 0 && d < 32) {
      smoothFrames += 1;
      slowFrames = Math.max(0, slowFrames - 1);
      if (state.cpuThrottled && smoothFrames >= 8) {
        state.cpuThrottled = false;
        syncAttr();
      }
    }
  }

  function recordLongTask(durationMs) {
    if (Number(durationMs) >= 50) {
      state.cpuThrottled = true;
      smoothFrames = 0;
      syncAttr();
      scheduleCoolDownRecovery();
      startProbeLoop();
    }
  }

  function stopProbeLoop() {
    rafRunning = false;
    lastFrameTs = 0;
    if (rafId && typeof window.cancelAnimationFrame === 'function') {
      try { window.cancelAnimationFrame(rafId); } catch (_) {}
    }
    rafId = 0;
  }

  function onFrame(ts) {
    var ctrl = window.__PRISM_REFRACTION_CTRL__;
    if (!rafRunning || !ctrl || ctrl._stopped || document.visibilityState === 'hidden') {
      stopProbeLoop();
      return;
    }
    if (lastFrameTs > 0) {
      recordFrameDelta(ts - lastFrameTs);
    }
    lastFrameTs = ts;
    // 空闲收敛：连续 8 帧平稳且非高负载流式/滚屏态 -> 暂停 rAF 实现 0-rAF 空闲功耗
    if (smoothFrames >= 8 && !state.cpuThrottled && !state.streaming && !state.scrolling) {
      stopProbeLoop();
      return;
    }
    rafId = window.requestAnimationFrame(onFrame);
  }

  function startProbeLoop() {
    if (disposed) return;
    if (typeof window.requestAnimationFrame !== 'function') return;
    var ctrl = window.__PRISM_REFRACTION_CTRL__;
    if (ctrl && ctrl._stopped) return;
    if (document.visibilityState === 'hidden') {
      stopProbeLoop();
      return;
    }
    if (rafRunning) return;
    rafRunning = true;
    lastFrameTs = 0;
    smoothFrames = 0;
    rafId = window.requestAnimationFrame(onFrame);
  }

  if (typeof window.PerformanceObserver === 'function') {
    try {
      po = new window.PerformanceObserver(function(list) {
        if (disposed) return;
        var entries = list && typeof list.getEntries === 'function' ? list.getEntries() : [];
        for (var i = 0; i < entries.length; i += 1) {
          recordLongTask(entries[i].duration);
        }
      });
      po.observe({ entryTypes: ['longtask'] });
    } catch (_) {
      po = null;
    }
  }

  var onVisChange = function() {
    if (disposed) return;
    if (document.visibilityState === 'hidden') {
      stopProbeLoop();
    } else {
      startProbeLoop();
    }
  };
  var onScroll = function() {
    if (disposed) return;
    state.scrolling = true;
    syncAttr();
    startProbeLoop();
    if (scrollTimer) clearTimeout(scrollTimer);
    scrollTimer = setTimeout(function() {
      scrollTimer = null;
      if (disposed) return;
      state.scrolling = false;
      syncAttr();
    }, 220);
  };
  var onInputWake = function() {
    if (disposed) return;
    startProbeLoop();
  };
  var onBlur = function() {
    if (disposed) return;
    state.blurred = true;
    syncAttr();
    stopProbeLoop();
  };
  var onFocus = function() {
    if (disposed) return;
    state.blurred = false;
    syncAttr();
    startProbeLoop();
  };

  if (typeof document.addEventListener === 'function') {
    document.addEventListener('visibilitychange', onVisChange);
  }

  if (typeof window.addEventListener === 'function') {
    window.addEventListener('scroll', onScroll, { passive: true, capture: true });
    window.addEventListener('pointerdown', onInputWake, { passive: true, capture: true });
    window.addEventListener('keydown', onInputWake, { passive: true, capture: true });
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', onFocus);
  }

  var ctrlApi = {
    _stopped: false,
    setMode: function(m) { if (disposed) return; state.mode = m || 'auto'; syncAttr(); },
    setStreaming: function(flag) { if (disposed) return; state.streaming = Boolean(flag); syncAttr(); if (state.streaming) startProbeLoop(); },
    setCpuThrottled: function(flag) { if (disposed) return; state.cpuThrottled = Boolean(flag); syncAttr(); },
    recordFrameDelta: recordFrameDelta,
    recordLongTask: recordLongTask,
    startProbeLoop: startProbeLoop,
    stopProbeLoop: stopProbeLoop,
    isProbeRunning: function() { return rafRunning; },
    getState: function() { return Object.assign({}, state); },
    sync: syncAttr,
    destroy: function() {
      if (disposed) return;
      disposed = true;
      this._stopped = true;
      stopProbeLoop();
      if (scrollTimer) { clearTimeout(scrollTimer); scrollTimer = null; }
      if (coolTimer) { clearTimeout(coolTimer); coolTimer = null; }
      if (po) {
        try { po.disconnect(); } catch (_) {}
        po = null;
      }
      if (typeof document.removeEventListener === 'function') {
        try { document.removeEventListener('visibilitychange', onVisChange); } catch (_) {}
      }
      if (typeof window.removeEventListener === 'function') {
        try { window.removeEventListener('scroll', onScroll, true); } catch (_) {}
        try { window.removeEventListener('pointerdown', onInputWake, true); } catch (_) {}
        try { window.removeEventListener('keydown', onInputWake, true); } catch (_) {}
        try { window.removeEventListener('blur', onBlur); } catch (_) {}
        try { window.removeEventListener('focus', onFocus); } catch (_) {}
      }
      try {
        if (document.documentElement) document.documentElement.removeAttribute('data-prism-refraction');
      } catch (_) {}
    }
  };
  window.__PRISM_REFRACTION_CTRL__ = ctrlApi;
  syncAttr();
  startProbeLoop();
})();`;
}
