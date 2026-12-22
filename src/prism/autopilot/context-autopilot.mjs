/**
 * @file src/prism/autopilot/context-autopilot.mjs
 * @description DreamSkin Prism v5 — 场景感知「自动驾驶换肤（Context-Aware Auto-Pilot）」纯同构核心状态机。
 *   零 `node:*` 导入，浏览器前端（Studio UI / 宿主通道）与 Node 守护进程 100% 通用。
 *   负责：
 *   - 场景维度配置清洗（Diff 审查 / 终端焦点 / 昼夜节律 / 低电量省电 / 护眼遮罩强度）
 *   - 本地时间 C¹ 连续平滑昼夜节律微暖色温计算（严控色温叠层上限，不破坏代码语法色准确度）
 *   - 场景 + 电量 + 昼夜节律统一调制解算
 *   - 禁用全属性过渡与 `backdrop-filter` 动画，仅单层 `opacity` 过渡并支持 `prefers-reduced-motion: reduce` 与 `motionTier === 'off'`
 */

export const AUTOPILOT_CONTEXTS = Object.freeze(['chat', 'diff', 'terminal', 'power-save']);

export const AUTOPILOT_STATES = Object.freeze(['off', 'chat', 'focus-diff', 'focus-terminal', 'power-save']);

export const DEFAULT_AUTOPILOT = Object.freeze({
  enabled: true,
  focusOnDiff: true,
  focusOnTerminal: true,
  circadianShift: false,
  batterySaver: true,
  focusVeilBoost: 0.34,
});

export const LOW_BATTERY_THRESHOLD = 0.25;
export const FOCUS_REFRACTION_SCALE = 0.35;
export const AUTOPILOT_VEIL_ID = 'ds-autopilot-focus-veil';
export const AUTOPILOT_STYLE_ID = 'ds-autopilot-focus-css';
export const AUTOPILOT_VEIL_EASING = '280ms cubic-bezier(0.22, 1, 0.36, 1)';

export const AUTOPILOT_SELECTORS = Object.freeze({
  diff: '.monaco-diff-editor, .diff-review, [data-diff-editor]',
  terminal: '.xterm, .terminal-wrapper',
});

const FOCUS_VEIL_MIN = 0.10;
const FOCUS_VEIL_MAX = 0.55;
const MAX_COMBINED_VEIL = 0.65;
const POWER_SAVE_BASE_VEIL = 0.14;
const NEUTRAL_WARM_TINT = 'rgba(255, 196, 132, 0)';

function clamp(v, lo, hi, fb) {
  const n = Number(v);
  if (!Number.isFinite(n)) return fb;
  return Math.min(hi, Math.max(lo, n));
}

function round(v, digits = 4) {
  const p = Math.pow(10, digits);
  return Math.round(v * p) / p;
}

function toBool(v, fb) {
  if (typeof v === 'boolean') return v;
  if (v === 'true' || v === 1) return true;
  if (v === 'false' || v === 0) return false;
  return Boolean(fb);
}

function smoothstep(t) {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
}

function formatAlpha(a) {
  const r = round(Math.max(0, Math.min(1, a)), 4);
  if (r <= 0) return '0';
  return String(r);
}

function resolveLocalFractionalHour(dateOrHour) {
  if (typeof dateOrHour === 'number' && Number.isFinite(dateOrHour)) {
    return ((dateOrHour % 24) + 24) % 24;
  }
  if (dateOrHour instanceof Date && Number.isFinite(dateOrHour.getTime())) {
    return dateOrHour.getHours() + dateOrHour.getMinutes() / 60 + dateOrHour.getSeconds() / 3600;
  }
  if (typeof dateOrHour === 'string' && dateOrHour.trim()) {
    const trimmed = dateOrHour.trim();
    const asNum = Number(trimmed);
    if (Number.isFinite(asNum)) {
      return ((asNum % 24) + 24) % 24;
    }
    const parsed = new Date(trimmed);
    if (Number.isFinite(parsed.getTime())) {
      return parsed.getHours() + parsed.getMinutes() / 60 + parsed.getSeconds() / 3600;
    }
  }
  const now = new Date();
  return now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
}

/**
 * 清洗并规范化自动驾驶换肤配置（防越界、防原型污染、默认值回退）。
 * @param {object} [raw]
 * @param {object} [base]
 * @returns {{ enabled: boolean, focusOnDiff: boolean, focusOnTerminal: boolean, circadianShift: boolean, batterySaver: boolean, focusVeilBoost: number }}
 */
export function sanitizeAutopilotConfig(raw = {}, base = DEFAULT_AUTOPILOT) {
  const d = DEFAULT_AUTOPILOT;
  const b = base && typeof base === 'object' ? base : d;
  const r = raw && typeof raw === 'object' ? raw : {};

  const baseEnabled = toBool(b.enabled, d.enabled);
  const baseFocusOnDiff = toBool(b.focusOnDiff, d.focusOnDiff);
  const baseFocusOnTerminal = toBool(b.focusOnTerminal, d.focusOnTerminal);
  const baseCircadianShift = toBool(b.circadianShift, d.circadianShift);
  const baseBatterySaver = toBool(b.batterySaver, d.batterySaver);
  const baseFocusVeilBoost = round(clamp(b.focusVeilBoost, FOCUS_VEIL_MIN, FOCUS_VEIL_MAX, d.focusVeilBoost), 3);

  return {
    enabled: r.enabled !== undefined ? toBool(r.enabled, baseEnabled) : baseEnabled,
    focusOnDiff: r.focusOnDiff !== undefined ? toBool(r.focusOnDiff, baseFocusOnDiff) : baseFocusOnDiff,
    focusOnTerminal: r.focusOnTerminal !== undefined ? toBool(r.focusOnTerminal, baseFocusOnTerminal) : baseFocusOnTerminal,
    circadianShift: r.circadianShift !== undefined ? toBool(r.circadianShift, baseCircadianShift) : baseCircadianShift,
    batterySaver: r.batterySaver !== undefined ? toBool(r.batterySaver, baseBatterySaver) : baseBatterySaver,
    focusVeilBoost: r.focusVeilBoost !== undefined
      ? round(clamp(r.focusVeilBoost, FOCUS_VEIL_MIN, FOCUS_VEIL_MAX, baseFocusVeilBoost), 3)
      : baseFocusVeilBoost,
  };
}

/**
 * 按本地时间计算 C¹ 连续平滑昼夜节律护眼微暖色温状态。
 * - `day`   (08:00 - 17:30): 日间纯中性，warmthScore = 0，零色偏
 * - `dusk`  (17:30 - 21:00): 黄昏缓升微暖，warmthScore: 0.00 -> 0.65
 * - `night` (21:00 - 05:00): 深夜柔和烛光微暖，峰值 1.00（24:00 - 02:30），02:30 后渐退至 0.55
 * - `dawn`  (05:00 - 08:00): 破晓柔顺回退至日间，warmthScore: 0.55 -> 0.00
 * 最大暖色透明度封顶 0.075，保护眼部舒适同时绝不破坏代码语法高亮与红绿 Diff 辨识度。
 *
 * @param {Date|number|string} [dateOrHour]
 * @returns {{ phase: 'dawn'|'day'|'dusk'|'night', warmthScore: number, warmTintRgba: string, veilDelta: number }}
 */
export function computeCircadianState(dateOrHour = new Date()) {
  const h = resolveLocalFractionalHour(dateOrHour);
  let phase = 'day';
  let warmth = 0;

  if (h >= 8 && h < 17.5) {
    phase = 'day';
    warmth = 0;
  } else if (h >= 17.5 && h < 21) {
    phase = 'dusk';
    warmth = 0.65 * smoothstep((h - 17.5) / 3.5);
  } else if (h >= 21) {
    phase = 'night';
    warmth = 0.65 + 0.35 * smoothstep((h - 21) / 3);
  } else if (h < 2.5) {
    phase = 'night';
    warmth = 1;
  } else if (h < 5) {
    phase = 'night';
    warmth = 1 - 0.45 * smoothstep((h - 2.5) / 2.5);
  } else {
    // 05:00 <= h < 08:00
    phase = 'dawn';
    warmth = 0.55 * (1 - smoothstep((h - 5) / 3));
  }

  const warmthScore = round(clamp(warmth, 0, 1, 0), 4);
  const alpha = round(warmthScore * 0.075, 4);
  const g = Math.round(196 - warmthScore * 28);
  const b = Math.round(132 - warmthScore * 52);
  const warmTintRgba = alpha <= 0
    ? NEUTRAL_WARM_TINT
    : `rgba(255, ${g}, ${b}, ${formatAlpha(alpha)})`;
  const veilDelta = round(warmthScore * 0.08, 4);

  return {
    phase,
    warmthScore,
    warmTintRgba,
    veilDelta,
  };
}

/**
 * 根据当前工作场景、电池状态、本地时间与明暗极性解算自动驾驶调制指令。
 * 优先级：关闭 (`off`) > 低电量省电 (`power-save`) > Diff 审查 (`focus-diff`) / 终端焦点 (`focus-terminal`) > 常规对话 (`chat`)。
 *
 * @param {object} [params]
 * @returns {{ activeState: 'off'|'chat'|'focus-diff'|'focus-terminal'|'power-save', veilBoost: number, glassRefractionScale: number, pauseBackgroundShaders: boolean, warmTintRgba: string, reasonZh: string }}
 */
export function resolveAutopilotModulation({
  autopilot = DEFAULT_AUTOPILOT,
  activeContext = 'chat',
  batteryLevel = 1,
  batteryCharging = true,
  date = new Date(),
  isDark = true,
} = {}) {
  const cfg = sanitizeAutopilotConfig(autopilot, DEFAULT_AUTOPILOT);
  const ctx = AUTOPILOT_CONTEXTS.includes(activeContext) ? activeContext : 'chat';

  if (!cfg.enabled) {
    return {
      activeState: 'off',
      veilBoost: 0,
      glassRefractionScale: 1,
      pauseBackgroundShaders: false,
      warmTintRgba: NEUTRAL_WARM_TINT,
      reasonZh: '自动驾驶换肤已关闭，完整保留当前画境与液态玻璃表现。',
    };
  }

  const level = clamp(batteryLevel, 0, 1, 1);
  const charging = batteryCharging !== false;
  const lowBatteryTriggered = cfg.batterySaver && !charging && level < LOW_BATTERY_THRESHOLD;
  const explicitPowerSave = cfg.batterySaver && ctx === 'power-save';

  const circadian = cfg.circadianShift
    ? computeCircadianState(date)
    : { phase: 'day', warmthScore: 0, warmTintRgba: NEUTRAL_WARM_TINT, veilDelta: 0 };

  const darkFlag = isDark !== false;
  const warmTintRgba = circadian.warmTintRgba;
  const circadianNote = circadian.warmthScore > 0.01
    ? (darkFlag ? '，并叠加微暖夜间护眼色温' : '，并叠加柔和纸感暖色温')
    : '';

  if (lowBatteryTriggered || explicitPowerSave) {
    const focusCarry = (ctx === 'diff' && cfg.focusOnDiff) || (ctx === 'terminal' && cfg.focusOnTerminal);
    const baseVeil = focusCarry ? cfg.focusVeilBoost : POWER_SAVE_BASE_VEIL;
    const veilBoost = round(clamp(baseVeil + circadian.veilDelta, 0, MAX_COMBINED_VEIL, baseVeil), 4);
    const pct = Math.round(level * 100);
    const reasonZh = lowBatteryTriggered
      ? `未插电且电量仅 ${pct}%（低于 25%），自动进入省电静默态并暂停动态背景着色器与视频壁纸${circadianNote}。`
      : `已进入省电静默态，暂停动态背景着色器与视频壁纸以降低 GPU 功耗${circadianNote}。`;
    return {
      activeState: 'power-save',
      veilBoost,
      glassRefractionScale: 0,
      pauseBackgroundShaders: true,
      warmTintRgba,
      reasonZh,
    };
  }

  if (ctx === 'diff' && cfg.focusOnDiff) {
    const veilBoost = round(clamp(cfg.focusVeilBoost + circadian.veilDelta, 0, MAX_COMBINED_VEIL, cfg.focusVeilBoost), 4);
    return {
      activeState: 'focus-diff',
      veilBoost,
      glassRefractionScale: FOCUS_REFRACTION_SCALE,
      pauseBackgroundShaders: false,
      warmTintRgba,
      reasonZh: `检测到 Git Diff 代码对比审查，已自动提升阅读保护遮罩并收敛玻璃折射干扰${circadianNote}。`,
    };
  }

  if (ctx === 'terminal' && cfg.focusOnTerminal) {
    const veilBoost = round(clamp(cfg.focusVeilBoost + circadian.veilDelta, 0, MAX_COMBINED_VEIL, cfg.focusVeilBoost), 4);
    return {
      activeState: 'focus-terminal',
      veilBoost,
      glassRefractionScale: FOCUS_REFRACTION_SCALE,
      pauseBackgroundShaders: false,
      warmTintRgba,
      reasonZh: `检测到终端与堆栈排查焦点，已自动提升阅读保护遮罩并收敛玻璃折射干扰${circadianNote}。`,
    };
  }

  const chatVeil = round(clamp(circadian.veilDelta, 0, 0.25, 0), 4);
  return {
    activeState: 'chat',
    veilBoost: chatVeil,
    glassRefractionScale: 1,
    pauseBackgroundShaders: false,
    warmTintRgba,
    reasonZh: circadian.warmthScore > 0.01
      ? `当前处于常规对话场景，柔和恢复原画境${circadianNote}。`
      : '当前处于常规对话场景，完整呈现原始画境与液态玻璃效果。',
  };
}

/**
 * 生成场景感知自动驾驶换肤 CSS 规则。
 * 严格约束：
 * - 单层 `#ds-autopilot-focus-veil` 仅对 `opacity` 执行 `280ms cubic-bezier(0.22, 1, 0.36, 1)` 过渡
 * - 严禁全属性过渡、严禁 `backdrop-filter` 过渡动画、严禁 `:has()` 与外联 URL
 * - `prefers-reduced-motion: reduce` 或 `motionTier === 'off'`（`data-prism-motion="off"` / `data-prism-autopilot-motion="off"`）时 `0ms` 直达终态
 * - 避让 `[data-has-browser-hole="true"]` 浏览器挖洞窗口
 *
 * @param {object} [autopilotCfg]
 * @param {boolean} [isDark]
 * @returns {string}
 */
export function buildAutopilotCss(autopilotCfg = DEFAULT_AUTOPILOT, isDark = true) {
  const cfg = sanitizeAutopilotConfig(autopilotCfg, DEFAULT_AUTOPILOT);
  if (!cfg.enabled) {
    return [
      '/* DreamSkin Prism v5 — Context-Aware Auto-Pilot (disabled) */',
      `#${AUTOPILOT_VEIL_ID} {`,
      '  display: none !important;',
      '  opacity: 0 !important;',
      '  pointer-events: none !important;',
      '  backdrop-filter: none !important;',
      '  -webkit-backdrop-filter: none !important;',
      '}',
    ].join('\n');
  }

  const darkVeilRgb = 'rgb(10, 12, 17)';
  const lightVeilRgb = 'rgb(246, 248, 252)';
  const defaultVeilRgb = isDark === false ? lightVeilRgb : darkVeilRgb;
  const focusBoostStr = String(cfg.focusVeilBoost);
  const powerSaveStr = String(POWER_SAVE_BASE_VEIL);
  const focusScaleStr = String(FOCUS_REFRACTION_SCALE);

  return `/* DreamSkin Prism v5 — Context-Aware Auto-Pilot Focus Veil & Refraction Modulation */
:root {
  --prism-autopilot-veil-base: ${defaultVeilRgb};
  --prism-autopilot-veil-opacity: 0;
  --prism-autopilot-warm-tint: ${NEUTRAL_WARM_TINT};
  --prism-autopilot-refraction-scale: 1;
}

html[data-prism-theme="dark"] {
  --prism-autopilot-veil-base: ${darkVeilRgb};
}

html[data-prism-theme="light"] {
  --prism-autopilot-veil-base: ${lightVeilRgb};
}

html[data-prism-autopilot="off"],
html[data-prism-autopilot="chat"] {
  --prism-autopilot-veil-opacity: var(--prism-autopilot-dynamic-veil, 0);
  --prism-autopilot-refraction-scale: 1;
}

html[data-prism-autopilot="focus-diff"] {
  --prism-autopilot-veil-opacity: var(--prism-autopilot-dynamic-veil, ${focusBoostStr});
  --prism-autopilot-refraction-scale: ${focusScaleStr};
  --lg-glass-bend: calc(var(--prism-lg-base-bend, 0.25) * ${focusScaleStr});
  --lg-glass-dispersion: calc(var(--prism-lg-base-dispersion, 0.2) * ${focusScaleStr});
}

html[data-prism-autopilot="focus-terminal"] {
  --prism-autopilot-veil-opacity: var(--prism-autopilot-dynamic-veil, ${focusBoostStr});
  --prism-autopilot-refraction-scale: ${focusScaleStr};
  --lg-glass-bend: calc(var(--prism-lg-base-bend, 0.25) * ${focusScaleStr});
  --lg-glass-dispersion: calc(var(--prism-lg-base-dispersion, 0.2) * ${focusScaleStr});
}

html[data-prism-autopilot="power-save"] {
  --prism-autopilot-veil-opacity: var(--prism-autopilot-dynamic-veil, ${powerSaveStr});
  --prism-autopilot-refraction-scale: 0;
  --lg-glass-bend: 0;
  --lg-glass-dispersion: 0;
}

#${AUTOPILOT_VEIL_ID} {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none !important;
  background-color: var(--prism-autopilot-veil-base, ${defaultVeilRgb});
  background-image: linear-gradient(var(--prism-autopilot-warm-tint, ${NEUTRAL_WARM_TINT}), var(--prism-autopilot-warm-tint, ${NEUTRAL_WARM_TINT}));
  opacity: var(--prism-autopilot-veil-opacity, 0);
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  transition-property: opacity;
  transition-duration: 280ms;
  transition-timing-function: cubic-bezier(0.22, 1, 0.36, 1);
  will-change: opacity;
  contain: strict;
}

html[data-prism-autopilot="off"] #${AUTOPILOT_VEIL_ID} {
  opacity: 0;
}

html[data-has-browser-hole="true"] #${AUTOPILOT_VEIL_ID},
body[data-has-browser-hole="true"] #${AUTOPILOT_VEIL_ID} {
  display: none !important;
  opacity: 0 !important;
}

html[data-prism-motion="off"] #${AUTOPILOT_VEIL_ID},
html[data-prism-autopilot-motion="off"] #${AUTOPILOT_VEIL_ID} {
  transition-property: none !important;
  transition-duration: 0ms !important;
}

@media (prefers-reduced-motion: reduce) {
  #${AUTOPILOT_VEIL_ID} {
    transition-property: none !important;
    transition-duration: 0ms !important;
  }
}
`;
}

// ---------------------------------------------------------------------------
// 跨端同构 ESM 宿主通道工厂（与 src/prism/host/channels/ch27-context-autopilot.js
// 行为 100% 对齐；按需惰性初始化以支持 Studio UI 打包器完整 tree-shaking，且零 node:* 导入）
// ---------------------------------------------------------------------------
function ch27ContextAutopilotBootstrap(root) {
  'use strict';

  var NS = '__PRISM_CH27_CONTEXT_AUTOPILOT__';
  var CHANNEL_ID = 'ch27-context-autopilot';
  var VEIL_ID = 'ds-autopilot-focus-veil';
  var STYLE_ID = 'ds-autopilot-focus-css';
  var DIFF_SELECTOR = '.monaco-diff-editor, .diff-review, [data-diff-editor]';
  var TERMINAL_SELECTOR = '.xterm, .terminal-wrapper';
  var MUTATION_DEBOUNCE_MS = 180;
  var CIRCADIAN_STEP_MS = 300000;
  var LOW_BATTERY_THRESHOLD = 0.25;
  var FOCUS_REFRACTION_SCALE = 0.35;
  var FOCUS_VEIL_MIN = 0.10;
  var FOCUS_VEIL_MAX = 0.55;
  var MAX_COMBINED_VEIL = 0.65;
  var POWER_SAVE_BASE_VEIL = 0.14;
  var NEUTRAL_WARM_TINT = 'rgba(255, 196, 132, 0)';
  var VALID_CONTEXTS = ['chat', 'diff', 'terminal', 'power-save'];

  var DEFAULT_CFG = {
    enabled: true,
    focusOnDiff: true,
    focusOnTerminal: true,
    circadianShift: false,
    batterySaver: true,
    focusVeilBoost: 0.34,
  };

  function clampVal(v, lo, hi, fb) {
    var n = Number(v);
    if (!Number.isFinite(n)) return fb;
    return Math.min(hi, Math.max(lo, n));
  }

  function roundVal(v, digits) {
    var p = Math.pow(10, digits || 4);
    return Math.round(v * p) / p;
  }

  function asBool(v, fb) {
    if (typeof v === 'boolean') return v;
    if (v === 'true' || v === 1) return true;
    if (v === 'false' || v === 0) return false;
    return Boolean(fb);
  }

  function stepSmooth(t) {
    var x = Math.min(1, Math.max(0, t));
    return x * x * (3 - 2 * x);
  }

  function fmtAlpha(a) {
    var r = roundVal(Math.max(0, Math.min(1, a)), 4);
    return r <= 0 ? '0' : String(r);
  }

  function sanitizeCfg(raw, base) {
    var d = DEFAULT_CFG;
    var b = base && typeof base === 'object' ? base : d;
    var r = raw && typeof raw === 'object' ? raw : {};

    var baseEnabled = asBool(b.enabled, d.enabled);
    var baseFocusOnDiff = asBool(b.focusOnDiff, d.focusOnDiff);
    var baseFocusOnTerminal = asBool(b.focusOnTerminal, d.focusOnTerminal);
    var baseCircadianShift = asBool(b.circadianShift, d.circadianShift);
    var baseBatterySaver = asBool(b.batterySaver, d.batterySaver);
    var baseFocusVeilBoost = roundVal(clampVal(b.focusVeilBoost, FOCUS_VEIL_MIN, FOCUS_VEIL_MAX, d.focusVeilBoost), 3);

    return {
      enabled: r.enabled !== undefined ? asBool(r.enabled, baseEnabled) : baseEnabled,
      focusOnDiff: r.focusOnDiff !== undefined ? asBool(r.focusOnDiff, baseFocusOnDiff) : baseFocusOnDiff,
      focusOnTerminal: r.focusOnTerminal !== undefined ? asBool(r.focusOnTerminal, baseFocusOnTerminal) : baseFocusOnTerminal,
      circadianShift: r.circadianShift !== undefined ? asBool(r.circadianShift, baseCircadianShift) : baseCircadianShift,
      batterySaver: r.batterySaver !== undefined ? asBool(r.batterySaver, baseBatterySaver) : baseBatterySaver,
      focusVeilBoost: r.focusVeilBoost !== undefined
        ? roundVal(clampVal(r.focusVeilBoost, FOCUS_VEIL_MIN, FOCUS_VEIL_MAX, baseFocusVeilBoost), 3)
        : baseFocusVeilBoost,
    };
  }

  function localHourOf(dateOrHour) {
    if (typeof dateOrHour === 'number' && Number.isFinite(dateOrHour)) {
      return ((dateOrHour % 24) + 24) % 24;
    }
    if (dateOrHour instanceof Date && Number.isFinite(dateOrHour.getTime())) {
      return dateOrHour.getHours() + dateOrHour.getMinutes() / 60 + dateOrHour.getSeconds() / 3600;
    }
    if (typeof dateOrHour === 'string' && dateOrHour.trim()) {
      var trimmed = dateOrHour.trim();
      var asNum = Number(trimmed);
      if (Number.isFinite(asNum)) return ((asNum % 24) + 24) % 24;
      var parsed = new Date(trimmed);
      if (Number.isFinite(parsed.getTime())) {
        return parsed.getHours() + parsed.getMinutes() / 60 + parsed.getSeconds() / 3600;
      }
    }
    var now = new Date();
    return now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
  }

  function circadianOf(dateOrHour) {
    var h = localHourOf(dateOrHour === undefined ? new Date() : dateOrHour);
    var phase = 'day';
    var warmth = 0;

    if (h >= 8 && h < 17.5) {
      phase = 'day';
      warmth = 0;
    } else if (h >= 17.5 && h < 21) {
      phase = 'dusk';
      warmth = 0.65 * stepSmooth((h - 17.5) / 3.5);
    } else if (h >= 21) {
      phase = 'night';
      warmth = 0.65 + 0.35 * stepSmooth((h - 21) / 3);
    } else if (h < 2.5) {
      phase = 'night';
      warmth = 1;
    } else if (h < 5) {
      phase = 'night';
      warmth = 1 - 0.45 * stepSmooth((h - 2.5) / 2.5);
    } else {
      phase = 'dawn';
      warmth = 0.55 * (1 - stepSmooth((h - 5) / 3));
    }

    var warmthScore = roundVal(clampVal(warmth, 0, 1, 0), 4);
    var alpha = roundVal(warmthScore * 0.075, 4);
    var g = Math.round(196 - warmthScore * 28);
    var b = Math.round(132 - warmthScore * 52);
    var warmTintRgba = alpha <= 0
      ? NEUTRAL_WARM_TINT
      : 'rgba(255, ' + g + ', ' + b + ', ' + fmtAlpha(alpha) + ')';
    var veilDelta = roundVal(warmthScore * 0.08, 4);

    return {
      phase: phase,
      warmthScore: warmthScore,
      warmTintRgba: warmTintRgba,
      veilDelta: veilDelta,
    };
  }

  function resolveMod(params) {
    var p = params && typeof params === 'object' ? params : {};
    var cfg = sanitizeCfg(p.autopilot, DEFAULT_CFG);
    var ctx = VALID_CONTEXTS.indexOf(p.activeContext) >= 0 ? p.activeContext : 'chat';

    if (!cfg.enabled) {
      return {
        activeState: 'off',
        veilBoost: 0,
        glassRefractionScale: 1,
        pauseBackgroundShaders: false,
        warmTintRgba: NEUTRAL_WARM_TINT,
        reasonZh: '自动驾驶换肤已关闭，完整保留当前画境与液态玻璃表现。',
      };
    }

    var level = clampVal(p.batteryLevel !== undefined ? p.batteryLevel : 1, 0, 1, 1);
    var charging = p.batteryCharging !== false;
    var lowBatteryTriggered = cfg.batterySaver && !charging && level < LOW_BATTERY_THRESHOLD;
    var explicitPowerSave = cfg.batterySaver && ctx === 'power-save';
    var circadian = cfg.circadianShift
      ? circadianOf(p.date !== undefined ? p.date : new Date())
      : { phase: 'day', warmthScore: 0, warmTintRgba: NEUTRAL_WARM_TINT, veilDelta: 0 };
    var darkFlag = p.isDark !== false;
    var circadianNote = circadian.warmthScore > 0.01
      ? (darkFlag ? '，并叠加微暖夜间护眼色温' : '，并叠加柔和纸感暖色温')
      : '';

    if (lowBatteryTriggered || explicitPowerSave) {
      var focusCarry = (ctx === 'diff' && cfg.focusOnDiff) || (ctx === 'terminal' && cfg.focusOnTerminal);
      var baseVeil = focusCarry ? cfg.focusVeilBoost : POWER_SAVE_BASE_VEIL;
      var powerVeil = roundVal(clampVal(baseVeil + circadian.veilDelta, 0, MAX_COMBINED_VEIL, baseVeil), 4);
      var pct = Math.round(level * 100);
      return {
        activeState: 'power-save',
        veilBoost: powerVeil,
        glassRefractionScale: 0,
        pauseBackgroundShaders: true,
        warmTintRgba: circadian.warmTintRgba,
        reasonZh: lowBatteryTriggered
          ? '未插电且电量仅 ' + pct + '%（低于 25%），自动进入省电静默态并暂停动态背景着色器与视频壁纸' + circadianNote + '。'
          : '已进入省电静默态，暂停动态背景着色器与视频壁纸以降低 GPU 功耗' + circadianNote + '。',
      };
    }

    if (ctx === 'diff' && cfg.focusOnDiff) {
      return {
        activeState: 'focus-diff',
        veilBoost: roundVal(clampVal(cfg.focusVeilBoost + circadian.veilDelta, 0, MAX_COMBINED_VEIL, cfg.focusVeilBoost), 4),
        glassRefractionScale: FOCUS_REFRACTION_SCALE,
        pauseBackgroundShaders: false,
        warmTintRgba: circadian.warmTintRgba,
        reasonZh: '检测到 Git Diff 代码对比审查，已自动提升阅读保护遮罩并收敛玻璃折射干扰' + circadianNote + '。',
      };
    }

    if (ctx === 'terminal' && cfg.focusOnTerminal) {
      return {
        activeState: 'focus-terminal',
        veilBoost: roundVal(clampVal(cfg.focusVeilBoost + circadian.veilDelta, 0, MAX_COMBINED_VEIL, cfg.focusVeilBoost), 4),
        glassRefractionScale: FOCUS_REFRACTION_SCALE,
        pauseBackgroundShaders: false,
        warmTintRgba: circadian.warmTintRgba,
        reasonZh: '检测到终端与堆栈排查焦点，已自动提升阅读保护遮罩并收敛玻璃折射干扰' + circadianNote + '。',
      };
    }

    return {
      activeState: 'chat',
      veilBoost: roundVal(clampVal(circadian.veilDelta, 0, 0.25, 0), 4),
      glassRefractionScale: 1,
      pauseBackgroundShaders: false,
      warmTintRgba: circadian.warmTintRgba,
      reasonZh: circadian.warmthScore > 0.01
        ? '当前处于常规对话场景，柔和恢复原画境' + circadianNote + '。'
        : '当前处于常规对话场景，完整呈现原始画境与液态玻璃效果。',
    };
  }

  function buildCss(autopilotCfg, isDark) {
    var cfg = sanitizeCfg(autopilotCfg, DEFAULT_CFG);
    if (!cfg.enabled) {
      return [
        '/* DreamSkin Prism v5 — Context-Aware Auto-Pilot (disabled) */',
        '#' + VEIL_ID + ' {',
        '  display: none !important;',
        '  opacity: 0 !important;',
        '  pointer-events: none !important;',
        '  backdrop-filter: none !important;',
        '  -webkit-backdrop-filter: none !important;',
        '}',
      ].join('\n');
    }

    var darkVeilRgb = 'rgb(10, 12, 17)';
    var lightVeilRgb = 'rgb(246, 248, 252)';
    var defaultVeilRgb = isDark === false ? lightVeilRgb : darkVeilRgb;
    var focusBoostStr = String(cfg.focusVeilBoost);
    var powerSaveStr = String(POWER_SAVE_BASE_VEIL);
    var focusScaleStr = String(FOCUS_REFRACTION_SCALE);

    return [
      '/* DreamSkin Prism v5 — Context-Aware Auto-Pilot Focus Veil & Refraction Modulation */',
      ':root {',
      '  --prism-autopilot-veil-base: ' + defaultVeilRgb + ';',
      '  --prism-autopilot-veil-opacity: 0;',
      '  --prism-autopilot-warm-tint: ' + NEUTRAL_WARM_TINT + ';',
      '  --prism-autopilot-refraction-scale: 1;',
      '}',
      'html[data-prism-theme="dark"] { --prism-autopilot-veil-base: ' + darkVeilRgb + '; }',
      'html[data-prism-theme="light"] { --prism-autopilot-veil-base: ' + lightVeilRgb + '; }',
      'html[data-prism-autopilot="off"], html[data-prism-autopilot="chat"] {',
      '  --prism-autopilot-veil-opacity: var(--prism-autopilot-dynamic-veil, 0);',
      '  --prism-autopilot-refraction-scale: 1;',
      '}',
      'html[data-prism-autopilot="focus-diff"] {',
      '  --prism-autopilot-veil-opacity: var(--prism-autopilot-dynamic-veil, ' + focusBoostStr + ');',
      '  --prism-autopilot-refraction-scale: ' + focusScaleStr + ';',
      '  --lg-glass-bend: calc(var(--prism-lg-base-bend, 0.25) * ' + focusScaleStr + ');',
      '  --lg-glass-dispersion: calc(var(--prism-lg-base-dispersion, 0.2) * ' + focusScaleStr + ');',
      '}',
      'html[data-prism-autopilot="focus-terminal"] {',
      '  --prism-autopilot-veil-opacity: var(--prism-autopilot-dynamic-veil, ' + focusBoostStr + ');',
      '  --prism-autopilot-refraction-scale: ' + focusScaleStr + ';',
      '  --lg-glass-bend: calc(var(--prism-lg-base-bend, 0.25) * ' + focusScaleStr + ');',
      '  --lg-glass-dispersion: calc(var(--prism-lg-base-dispersion, 0.2) * ' + focusScaleStr + ');',
      '}',
      'html[data-prism-autopilot="power-save"] {',
      '  --prism-autopilot-veil-opacity: var(--prism-autopilot-dynamic-veil, ' + powerSaveStr + ');',
      '  --prism-autopilot-refraction-scale: 0;',
      '  --lg-glass-bend: 0;',
      '  --lg-glass-dispersion: 0;',
      '}',
      '#' + VEIL_ID + ' {',
      '  position: fixed;',
      '  inset: 0;',
      '  z-index: 0;',
      '  pointer-events: none !important;',
      '  background-color: var(--prism-autopilot-veil-base, ' + defaultVeilRgb + ');',
      '  background-image: linear-gradient(var(--prism-autopilot-warm-tint, ' + NEUTRAL_WARM_TINT + '), var(--prism-autopilot-warm-tint, ' + NEUTRAL_WARM_TINT + '));',
      '  opacity: var(--prism-autopilot-veil-opacity, 0);',
      '  backdrop-filter: none !important;',
      '  -webkit-backdrop-filter: none !important;',
      '  transition-property: opacity;',
      '  transition-duration: 280ms;',
      '  transition-timing-function: cubic-bezier(0.22, 1, 0.36, 1);',
      '  will-change: opacity;',
      '  contain: strict;',
      '}',
      'html[data-prism-autopilot="off"] #' + VEIL_ID + ' { opacity: 0; }',
      'html[data-has-browser-hole="true"] #' + VEIL_ID + ', body[data-has-browser-hole="true"] #' + VEIL_ID + ' {',
      '  display: none !important;',
      '  opacity: 0 !important;',
      '}',
      'html[data-prism-motion="off"] #' + VEIL_ID + ', html[data-prism-autopilot-motion="off"] #' + VEIL_ID + ' {',
      '  transition-property: none !important;',
      '  transition-duration: 0ms !important;',
      '}',
      '@media (prefers-reduced-motion: reduce) {',
      '  #' + VEIL_ID + ' {',
      '    transition-property: none !important;',
      '    transition-duration: 0ms !important;',
      '  }',
      '}',
    ].join('\n');
  }

  function extractChannelInput(raw) {
    var src = raw && typeof raw === 'object' ? raw : {};
    var wb = (src.workbench && typeof src.workbench === 'object')
      ? src.workbench
      : (src.global && src.global.workbench && typeof src.global.workbench === 'object' ? src.global.workbench : {});
    var nested = (src.autopilot && typeof src.autopilot === 'object')
      ? src.autopilot
      : (src.v5 && src.v5.autopilot && typeof src.v5.autopilot === 'object')
        ? src.v5.autopilot
        : (src.global && src.global.autopilot && typeof src.global.autopilot === 'object')
          ? src.global.autopilot
          : src;

    var autopilotCfg = sanitizeCfg(nested, DEFAULT_CFG);
    if (wb.contextAutopilot === false || wb.contextAutopilot === 'off') {
      autopilotCfg.enabled = false;
    }

    var motionTier = String(
      src.motionTier ||
      (src.global && src.global.motionTier) ||
      (nested && nested.motionTier) ||
      ''
    );

    return {
      autopilot: autopilotCfg,
      motionTier: motionTier,
      themeMode: String(src.themeMode || (src.global && src.global.themeMode) || ''),
      explicitIsDark: typeof src.isDark === 'boolean' ? src.isDark : null,
      now: typeof src.now === 'function' ? src.now : null,
      getBattery: typeof src.getBattery === 'function' ? src.getBattery : null,
      onChange: typeof src.onChange === 'function' ? src.onChange : null,
    };
  }

  function closestMatch(node, selector) {
    if (!node) return null;
    var el = node.nodeType === 3 ? (node.parentElement || node.parentNode) : node;
    if (!el || el.nodeType !== 1) return null;
    if (typeof el.closest === 'function') {
      try { return el.closest(selector); } catch (_) { return null; }
    }
    var cur = el;
    var hops = 0;
    while (cur && cur.nodeType === 1 && hops < 16) {
      if (typeof cur.matches === 'function') {
        try { if (cur.matches(selector)) return cur; } catch (_) {}
      }
      cur = cur.parentNode;
      hops += 1;
    }
    return null;
  }

  function isElementVisible(W, el) {
    if (!el || el.isConnected === false) return false;
    var cur = el;
    var hops = 0;
    while (cur && cur.nodeType === 1 && hops < 8) {
      if (cur.hidden === true) return false;
      if (typeof cur.hasAttribute === 'function' && cur.hasAttribute('hidden')) return false;
      if (typeof cur.getAttribute === 'function' && cur.getAttribute('aria-hidden') === 'true') return false;
      if (cur.style && (cur.style.display === 'none' || cur.style.visibility === 'hidden')) return false;
      try {
        if (W && typeof W.getComputedStyle === 'function') {
          var cs = W.getComputedStyle(cur);
          if (cs && (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0')) {
            return false;
          }
        }
      } catch (_) {}
      cur = cur.parentNode;
      hops += 1;
    }
    return true;
  }

  function setRootDatasetAutopilot(rootEl, stateValue) {
    if (!rootEl) return;
    var val = String(stateValue || 'chat');
    try {
      if (rootEl.dataset && typeof rootEl.dataset === 'object') {
        rootEl.dataset.prismAutopilot = val;
      }
    } catch (_) {}
    try {
      if (typeof rootEl.setAttribute === 'function' && (!rootEl.getAttribute || rootEl.getAttribute('data-prism-autopilot') !== val)) {
        rootEl.setAttribute('data-prism-autopilot', val);
      }
    } catch (_) {}
  }

  function clearRootDatasetAutopilot(rootEl) {
    if (!rootEl) return;
    try {
      if (rootEl.dataset && typeof rootEl.dataset === 'object' && 'prismAutopilot' in rootEl.dataset) {
        delete rootEl.dataset.prismAutopilot;
      }
    } catch (_) {}
    try {
      if (typeof rootEl.removeAttribute === 'function') {
        rootEl.removeAttribute('data-prism-autopilot');
        rootEl.removeAttribute('data-prism-autopilot-motion');
        rootEl.removeAttribute('data-prism-autopilot-pause-shaders');
      }
    } catch (_) {}
  }

  function buildSource() {
    return '(' + ch27ContextAutopilotBootstrap.toString() + ')(typeof window !== "undefined" ? window : globalThis);';
  }

  function mountRuntime(win, initialConfig) {
    var W = win || (typeof window !== 'undefined' ? window : null);
    var doc = W && W.document ? W.document : null;
    var rootEl = doc && doc.documentElement ? doc.documentElement : null;

    if (!W || !doc || !rootEl) {
      return {
        id: CHANNEL_ID,
        mounted: false,
        updateConfig: function () { return null; },
        refresh: function () { return null; },
        getState: function () { return { mounted: false, activeState: 'off' }; },
        destroy: function () {},
      };
    }

    var prevSlot = W.__PRISM_CH27_ACTIVE_CTRL__;
    if (prevSlot && typeof prevSlot.destroy === 'function') {
      try { prevSlot.destroy(); } catch (_) {}
    }

    var input = extractChannelInput(initialConfig);
    var cfg = input.autopilot;
    var motionTier = input.motionTier;
    var themeMode = input.themeMode;
    var explicitIsDark = input.explicitIsDark;
    var nowFn = input.now;
    var customGetBattery = input.getBattery;
    var onChangeFn = input.onChange;

    var disposed = false;
    var mountEpoch = 1;
    var batteryLevel = 1;
    var batteryCharging = true;
    var batteryManager = null;
    var batteryBound = false;
    var activeContext = 'chat';
    var explicitContextOverride = null;
    var lastInteractionTarget = null;
    var explicitChatOverride = false;
    var hadVisibleDiff = false;
    var hadVisibleTerminal = false;
    var lastModulation = null;
    var lastEmitSig = '';
    var lastCssText = '';

    var mutationTimer = null;
    var circadianTimer = null;
    var bodyObserver = null;
    var rootAttrObserver = null;
    var mql = null;
    var veilEl = null;
    var styleEl = null;
    var appliedCpuThrottle = false;
    var lastNotifiedPaused = null;
    var inShaderNotify = false;
    var pausedVideos = [];

    function detectIsDark() {
      if (explicitIsDark !== null) return explicitIsDark;
      try {
        var attr = typeof rootEl.getAttribute === 'function' ? rootEl.getAttribute('data-prism-theme') : '';
        if (attr === 'light') return false;
        if (attr === 'dark') return true;
        if (rootEl.classList && typeof rootEl.classList.contains === 'function') {
          if (rootEl.classList.contains('light')) return false;
          if (rootEl.classList.contains('dark')) return true;
        }
      } catch (_) {}
      if (themeMode === 'light') return false;
      return true;
    }

    function detectReducedMotion() {
      if (motionTier === 'off') return true;
      try {
        if (typeof rootEl.getAttribute === 'function' && rootEl.getAttribute('data-prism-motion') === 'off') {
          return true;
        }
      } catch (_) {}
      if (mql && mql.matches) return true;
      try {
        if (typeof W.matchMedia === 'function') {
          return Boolean(W.matchMedia('(prefers-reduced-motion: reduce)').matches);
        }
      } catch (_) {}
      return false;
    }

    function findVisibleMatch(selector) {
      try {
        if (typeof doc.querySelectorAll === 'function') {
          var list = doc.querySelectorAll(selector);
          for (var i = 0; i < list.length; i += 1) {
            if (isElementVisible(W, list[i])) return list[i];
          }
          return null;
        }
        if (typeof doc.querySelector === 'function') {
          var single = doc.querySelector(selector);
          return single && isElementVisible(W, single) ? single : null;
        }
      } catch (_) {}
      return null;
    }

    function detectActiveContext(hintTarget, fromMutation) {
      if (explicitContextOverride && VALID_CONTEXTS.indexOf(explicitContextOverride) >= 0) {
        return explicitContextOverride;
      }

      var visibleDiff = findVisibleMatch(DIFF_SELECTOR);
      var visibleTerminal = findVisibleMatch(TERMINAL_SELECTOR);
      var diffNewlyAppeared = Boolean(visibleDiff) && !hadVisibleDiff;
      var terminalNewlyAppeared = Boolean(visibleTerminal) && !hadVisibleTerminal;
      hadVisibleDiff = Boolean(visibleDiff);
      hadVisibleTerminal = Boolean(visibleTerminal);

      if (fromMutation && (diffNewlyAppeared || terminalNewlyAppeared)) {
        explicitChatOverride = false;
      }

      var candidate = hintTarget || null;
      if (!candidate && lastInteractionTarget && lastInteractionTarget.isConnected !== false) {
        candidate = lastInteractionTarget;
      }
      if (!candidate && doc.activeElement && doc.activeElement !== doc.body && doc.activeElement !== rootEl) {
        candidate = doc.activeElement;
      }

      if (candidate) {
        var inTerm = closestMatch(candidate, TERMINAL_SELECTOR);
        if (inTerm && isElementVisible(W, inTerm)) {
          explicitChatOverride = false;
          return 'terminal';
        }
        var inDiff = closestMatch(candidate, DIFF_SELECTOR);
        if (inDiff && isElementVisible(W, inDiff)) {
          explicitChatOverride = false;
          return 'diff';
        }
        if (hintTarget) {
          var hintEl = hintTarget.nodeType === 3 ? (hintTarget.parentElement || hintTarget.parentNode) : hintTarget;
          if (hintEl && hintEl.id !== VEIL_ID) {
            explicitChatOverride = true;
            return 'chat';
          }
        }
      }

      if (explicitChatOverride) return 'chat';
      if (visibleDiff) return 'diff';
      if (visibleTerminal) return 'terminal';
      return 'chat';
    }

    function ensureStyleAndVeil(isDark) {
      var nextCss = buildCss(cfg, isDark);
      if (!styleEl || styleEl.isConnected === false) {
        styleEl = typeof doc.getElementById === 'function' ? doc.getElementById(STYLE_ID) : null;
        if (!styleEl) {
          styleEl = doc.createElement('style');
          styleEl.id = STYLE_ID;
          (doc.head || rootEl).appendChild(styleEl);
        }
      }
      if (lastCssText !== nextCss) {
        styleEl.textContent = nextCss;
        lastCssText = nextCss;
      }

      if (!cfg.enabled) {
        if (veilEl && veilEl.parentNode) {
          try { veilEl.parentNode.removeChild(veilEl); } catch (_) {}
        }
        veilEl = null;
        return;
      }

      if (!veilEl || veilEl.isConnected === false) {
        veilEl = typeof doc.getElementById === 'function' ? doc.getElementById(VEIL_ID) : null;
        if (!veilEl) {
          veilEl = doc.createElement('div');
          veilEl.id = VEIL_ID;
          if (typeof veilEl.setAttribute === 'function') {
            veilEl.setAttribute('aria-hidden', 'true');
            veilEl.setAttribute('data-prism-autopilot-layer', 'focus-veil');
          }
          var hostParent = doc.body || rootEl;
          if (hostParent && typeof hostParent.appendChild === 'function') {
            hostParent.appendChild(veilEl);
          }
        }
      }
    }

    function syncSvgRefractionScale(scale) {
      if (typeof doc.getElementById !== 'function') return;
      var ids = ['prism-liquid-glass-filter-r', 'prism-liquid-glass-filter-g', 'prism-liquid-glass-filter-b'];
      for (var i = 0; i < ids.length; i += 1) {
        var node = doc.getElementById(ids[i]);
        if (!node || typeof node.getAttribute !== 'function' || typeof node.setAttribute !== 'function') continue;
        var origRaw = node.getAttribute('data-prism-orig-scale');
        if (origRaw === null || origRaw === '') {
          origRaw = node.getAttribute('scale');
          if (origRaw !== null && origRaw !== '') node.setAttribute('data-prism-orig-scale', origRaw);
        }
        var origNum = Number(origRaw);
        if (!Number.isFinite(origNum)) continue;
        node.setAttribute('scale', scale === 1 ? origRaw : String(roundVal(origNum * scale, 2)));
      }
    }

    function restoreSvgRefractionScale() {
      if (typeof doc.getElementById !== 'function') return;
      var ids = ['prism-liquid-glass-filter-r', 'prism-liquid-glass-filter-g', 'prism-liquid-glass-filter-b'];
      for (var i = 0; i < ids.length; i += 1) {
        var node = doc.getElementById(ids[i]);
        if (!node || typeof node.getAttribute !== 'function') continue;
        var origRaw = node.getAttribute('data-prism-orig-scale');
        if (origRaw !== null && origRaw !== '') {
          try { node.setAttribute('scale', origRaw); } catch (_) {}
          try { node.removeAttribute('data-prism-orig-scale'); } catch (_) {}
        }
      }
    }

    function syncBackgroundShaderPause(wantPaused) {
      var pauseFlag = Boolean(wantPaused);
      try {
        if (pauseFlag) rootEl.setAttribute('data-prism-autopilot-pause-shaders', 'on');
        else rootEl.removeAttribute('data-prism-autopilot-pause-shaders');
      } catch (_) {}

      try {
        if (pauseFlag) {
          var stage = typeof doc.getElementById === 'function' ? doc.getElementById('agy-prism-stage') : null;
          var videos = stage && typeof stage.querySelectorAll === 'function' ? stage.querySelectorAll('video') : [];
          for (var vi = 0; vi < videos.length; vi += 1) {
            var v = videos[vi];
            if (v && !v.paused && typeof v.pause === 'function') {
              v.pause();
              if (pausedVideos.indexOf(v) < 0) pausedVideos.push(v);
            }
          }
        } else if (pausedVideos.length) {
          for (var ri = 0; ri < pausedVideos.length; ri += 1) {
            var rv = pausedVideos[ri];
            if (rv && rv.isConnected !== false && typeof rv.play === 'function') {
              try {
                var pr = rv.play();
                if (pr && typeof pr.catch === 'function') pr.catch(function () {});
              } catch (_) {}
            }
          }
          pausedVideos = [];
        }
      } catch (_) {}

      try {
        var artRt = W.__PRISM_ART_RUNTIME__;
        if (artRt && typeof artRt.setPowerSavePaused === 'function') {
          artRt.setPowerSavePaused(pauseFlag);
        }
      } catch (_) {}

      if (!inShaderNotify && lastNotifiedPaused !== pauseFlag) {
        inShaderNotify = true;
        try {
          if (W.__agyPrism && typeof W.__agyPrism.setPaused === 'function') {
            var hostPaused;
            if (typeof W.__agyPrism.status === 'function') {
              var st = W.__agyPrism.status();
              hostPaused = st && typeof st.paused === 'boolean' ? st.paused : undefined;
            }
            if (hostPaused !== pauseFlag) W.__agyPrism.setPaused(pauseFlag);
          }
          lastNotifiedPaused = pauseFlag;
        } catch (_) {
        } finally {
          inShaderNotify = false;
        }
      }
    }

    function syncRefractionController(mod) {
      var refCtrl = W.__PRISM_REFRACTION_CTRL__;
      if (!refCtrl || typeof refCtrl.setCpuThrottled !== 'function') return;
      if (mod.pauseBackgroundShaders) {
        try {
          refCtrl.setCpuThrottled(true);
          appliedCpuThrottle = true;
        } catch (_) {}
      } else if (appliedCpuThrottle) {
        try { refCtrl.setCpuThrottled(false); } catch (_) {}
        appliedCpuThrottle = false;
      }
    }

    function clearCircadianTimer() {
      if (circadianTimer !== null) {
        try { W.clearTimeout(circadianTimer); } catch (_) {}
        circadianTimer = null;
      }
    }

    function scheduleCircadianCheck() {
      clearCircadianTimer();
      if (disposed || !cfg.enabled || !cfg.circadianShift) return;
      if (doc.visibilityState === 'hidden') return;
      if (typeof W.setTimeout !== 'function') return;
      circadianTimer = W.setTimeout(function () {
        circadianTimer = null;
        if (disposed || doc.visibilityState === 'hidden') return;
        evaluate(null, false);
        scheduleCircadianCheck();
      }, CIRCADIAN_STEP_MS);
      if (circadianTimer && typeof circadianTimer.unref === 'function') {
        try { circadianTimer.unref(); } catch (_) {}
      }
    }

    function evaluate(hintTarget, fromMutation, overrideDate) {
      if (disposed) return null;
      var isDark = detectIsDark();
      var reducedMotion = detectReducedMotion();
      activeContext = detectActiveContext(hintTarget, Boolean(fromMutation));
      var dateVal = overrideDate !== undefined ? overrideDate : (nowFn ? nowFn() : new Date());

      var mod = resolveMod({
        autopilot: cfg,
        activeContext: activeContext,
        batteryLevel: batteryLevel,
        batteryCharging: batteryCharging,
        date: dateVal,
        isDark: isDark,
      });
      lastModulation = mod;

      ensureStyleAndVeil(isDark);
      setRootDatasetAutopilot(rootEl, mod.activeState);

      try {
        if (reducedMotion) rootEl.setAttribute('data-prism-autopilot-motion', 'off');
        else rootEl.removeAttribute('data-prism-autopilot-motion');
      } catch (_) {}

      if (rootEl.style && typeof rootEl.style.setProperty === 'function') {
        rootEl.style.setProperty('--prism-autopilot-dynamic-veil', String(mod.veilBoost));
        rootEl.style.setProperty('--prism-autopilot-refraction-scale', String(mod.glassRefractionScale));
        rootEl.style.setProperty('--prism-autopilot-warm-tint', mod.warmTintRgba);
      }

      syncSvgRefractionScale(mod.glassRefractionScale);
      syncRefractionController(mod);
      syncBackgroundShaderPause(mod.pauseBackgroundShaders);

      var sig = [
        mod.activeState,
        activeContext,
        mod.veilBoost,
        mod.glassRefractionScale,
        mod.pauseBackgroundShaders,
        mod.warmTintRgba,
        reducedMotion,
      ].join('|');

      if (sig !== lastEmitSig) {
        lastEmitSig = sig;
        var detail = {
          activeState: mod.activeState,
          activeContext: activeContext,
          veilBoost: mod.veilBoost,
          glassRefractionScale: mod.glassRefractionScale,
          pauseBackgroundShaders: mod.pauseBackgroundShaders,
          warmTintRgba: mod.warmTintRgba,
          reasonZh: mod.reasonZh,
          batteryLevel: batteryLevel,
          batteryCharging: batteryCharging,
          reducedMotion: reducedMotion,
          isDark: isDark,
        };
        if (typeof onChangeFn === 'function') {
          try { onChangeFn(detail); } catch (_) {}
        }
        try {
          if (typeof W.dispatchEvent === 'function' && typeof W.CustomEvent === 'function') {
            W.dispatchEvent(new W.CustomEvent('prism:autopilot-change', { detail: detail }));
          }
        } catch (_) {}
      }
      return mod;
    }

    function scheduleMutationEvaluate() {
      if (disposed || doc.visibilityState === 'hidden') return;
      if (mutationTimer !== null) {
        try { W.clearTimeout(mutationTimer); } catch (_) {}
        mutationTimer = null;
      }
      if (typeof W.setTimeout === 'function') {
        mutationTimer = W.setTimeout(function () {
          mutationTimer = null;
          if (disposed || doc.visibilityState === 'hidden') return;
          evaluate(null, true);
        }, MUTATION_DEBOUNCE_MS);
        if (mutationTimer && typeof mutationTimer.unref === 'function') {
          try { mutationTimer.unref(); } catch (_) {}
        }
      } else {
        evaluate(null, true);
      }
    }

    function isSelfMutationRecord(rec) {
      if (!rec || !rec.target) return false;
      var t = rec.target;
      if (t === veilEl || t === styleEl || t.id === VEIL_ID || t.id === STYLE_ID) return true;
      if (rec.type === 'childList') {
        var added = rec.addedNodes || [];
        var removed = rec.removedNodes || [];
        var hasExternal = false;
        for (var i = 0; i < added.length; i += 1) {
          if (added[i] !== veilEl && added[i] !== styleEl && added[i].id !== VEIL_ID && added[i].id !== STYLE_ID) {
            hasExternal = true;
            break;
          }
        }
        if (!hasExternal) {
          for (var j = 0; j < removed.length; j += 1) {
            if (removed[j] !== veilEl && removed[j] !== styleEl && removed[j].id !== VEIL_ID && removed[j].id !== STYLE_ID) {
              hasExternal = true;
              break;
            }
          }
        }
        return !hasExternal;
      }
      return false;
    }

    var onFocusIn = function (ev) {
      if (disposed) return;
      var target = ev && ev.target ? ev.target : null;
      lastInteractionTarget = target;
      explicitContextOverride = null;
      evaluate(target, false);
    };

    var onPointerDown = function (ev) {
      if (disposed) return;
      var target = ev && ev.target ? ev.target : null;
      lastInteractionTarget = target;
      explicitContextOverride = null;
      evaluate(target, false);
    };

    var onVisibilityChange = function () {
      if (disposed) return;
      if (doc.visibilityState === 'hidden') {
        if (mutationTimer !== null) {
          try { W.clearTimeout(mutationTimer); } catch (_) {}
          mutationTimer = null;
        }
        clearCircadianTimer();
      } else {
        evaluate(null, false);
        scheduleCircadianCheck();
      }
    };

    var onMotionChange = function () {
      if (disposed) return;
      evaluate(null, false);
    };

    var onBatteryChange = function () {
      if (disposed || !batteryManager) return;
      batteryLevel = clampVal(batteryManager.level, 0, 1, 1);
      batteryCharging = batteryManager.charging !== false;
      evaluate(null, false);
    };

    function bindBatteryIfNeeded() {
      if (disposed || batteryBound) return;
      var getter = customGetBattery
        || (W.navigator && typeof W.navigator.getBattery === 'function'
          ? function () { return W.navigator.getBattery(); }
          : null);
      if (!getter) return;
      batteryBound = true;
      var localEpoch = mountEpoch;
      try {
        var promise = getter();
        if (promise && typeof promise.then === 'function') {
          promise.then(function (bm) {
            if (disposed || localEpoch !== mountEpoch || !bm) return;
            batteryManager = bm;
            batteryLevel = clampVal(bm.level, 0, 1, 1);
            batteryCharging = bm.charging !== false;
            if (typeof bm.addEventListener === 'function') {
              bm.addEventListener('chargingchange', onBatteryChange);
              bm.addEventListener('levelchange', onBatteryChange);
            }
            evaluate(null, false);
          }, function () {});
        }
      } catch (_) {}
    }

    if (typeof doc.addEventListener === 'function') {
      doc.addEventListener('focusin', onFocusIn, true);
      doc.addEventListener('pointerdown', onPointerDown, { capture: true, passive: true });
      doc.addEventListener('visibilitychange', onVisibilityChange);
    }

    try {
      if (typeof W.matchMedia === 'function') {
        var candidateMql = W.matchMedia('(prefers-reduced-motion: reduce)');
        if (candidateMql && typeof candidateMql.addEventListener === 'function') {
          mql = candidateMql;
          mql.addEventListener('change', onMotionChange);
        }
      }
    } catch (_) {
      mql = null;
    }

    var MutationObsCtor = W.MutationObserver || (typeof MutationObserver !== 'undefined' ? MutationObserver : null);
    if (typeof MutationObsCtor === 'function') {
      try {
        bodyObserver = new MutationObsCtor(function (records) {
          if (disposed || doc.visibilityState === 'hidden') return;
          if (records && records.length) {
            var relevant = false;
            for (var i = 0; i < records.length; i += 1) {
              if (!isSelfMutationRecord(records[i])) {
                relevant = true;
                break;
              }
            }
            if (!relevant) return;
          }
          scheduleMutationEvaluate();
        });
        bodyObserver.observe(doc.body || rootEl, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['class', 'hidden', 'aria-hidden', 'data-diff-editor', 'style'],
        });
      } catch (_) {
        bodyObserver = null;
      }

      try {
        rootAttrObserver = new MutationObsCtor(function () {
          if (disposed || doc.visibilityState === 'hidden') return;
          evaluate(null, false);
        });
        rootAttrObserver.observe(rootEl, {
          attributes: true,
          attributeFilter: ['data-prism-theme', 'data-prism-motion', 'class'],
        });
      } catch (_) {
        rootAttrObserver = null;
      }
    }

    bindBatteryIfNeeded();
    evaluate(null, false);
    scheduleCircadianCheck();

    function updateConfig(nextRaw) {
      if (disposed) return null;
      var nextInput = extractChannelInput(nextRaw);
      cfg = nextInput.autopilot;
      if (nextInput.motionTier) motionTier = nextInput.motionTier;
      else if (nextRaw && typeof nextRaw === 'object' && 'motionTier' in nextRaw) motionTier = String(nextRaw.motionTier || '');
      if (nextInput.themeMode) themeMode = nextInput.themeMode;
      if (nextInput.explicitIsDark !== null) explicitIsDark = nextInput.explicitIsDark;
      if (nextInput.now) nowFn = nextInput.now;
      if (nextInput.onChange) onChangeFn = nextInput.onChange;
      lastCssText = '';
      bindBatteryIfNeeded();
      var mod = evaluate(null, false);
      scheduleCircadianCheck();
      return mod;
    }

    function refresh(overrides) {
      if (disposed) return null;
      var ov = overrides && typeof overrides === 'object' ? overrides : null;
      if (ov) {
        if (ov.batteryLevel !== undefined) batteryLevel = clampVal(ov.batteryLevel, 0, 1, batteryLevel);
        if (ov.batteryCharging !== undefined) batteryCharging = ov.batteryCharging !== false;
        if (ov.activeContext !== undefined) {
          explicitContextOverride = ov.activeContext === null ? null : String(ov.activeContext);
        }
      }
      return evaluate(null, false, ov && ov.date !== undefined ? ov.date : undefined);
    }

    function getState() {
      var mod = lastModulation || {
        activeState: 'off',
        veilBoost: 0,
        glassRefractionScale: 1,
        pauseBackgroundShaders: false,
        warmTintRgba: NEUTRAL_WARM_TINT,
        reasonZh: '',
      };
      return {
        mounted: !disposed,
        enabled: cfg.enabled,
        config: Object.assign({}, cfg),
        activeContext: activeContext,
        activeState: mod.activeState,
        veilBoost: mod.veilBoost,
        glassRefractionScale: mod.glassRefractionScale,
        pauseBackgroundShaders: mod.pauseBackgroundShaders,
        warmTintRgba: mod.warmTintRgba,
        reasonZh: mod.reasonZh,
        batteryLevel: batteryLevel,
        batteryCharging: batteryCharging,
        reducedMotion: detectReducedMotion(),
        isDark: detectIsDark(),
      };
    }

    function destroy() {
      if (disposed) return;
      disposed = true;
      mountEpoch += 1;

      if (mutationTimer !== null) {
        try { W.clearTimeout(mutationTimer); } catch (_) {}
        mutationTimer = null;
      }
      clearCircadianTimer();

      if (typeof doc.removeEventListener === 'function') {
        try { doc.removeEventListener('focusin', onFocusIn, true); } catch (_) {}
        try { doc.removeEventListener('pointerdown', onPointerDown, true); } catch (_) {}
        try { doc.removeEventListener('visibilitychange', onVisibilityChange); } catch (_) {}
      }

      if (mql && typeof mql.removeEventListener === 'function') {
        try { mql.removeEventListener('change', onMotionChange); } catch (_) {}
      }
      mql = null;

      if (batteryManager && typeof batteryManager.removeEventListener === 'function') {
        try { batteryManager.removeEventListener('chargingchange', onBatteryChange); } catch (_) {}
        try { batteryManager.removeEventListener('levelchange', onBatteryChange); } catch (_) {}
      }
      batteryManager = null;

      if (bodyObserver) {
        try { bodyObserver.disconnect(); } catch (_) {}
        bodyObserver = null;
      }
      if (rootAttrObserver) {
        try { rootAttrObserver.disconnect(); } catch (_) {}
        rootAttrObserver = null;
      }

      if (appliedCpuThrottle && W.__PRISM_REFRACTION_CTRL__ && typeof W.__PRISM_REFRACTION_CTRL__.setCpuThrottled === 'function') {
        try { W.__PRISM_REFRACTION_CTRL__.setCpuThrottled(false); } catch (_) {}
      }
      appliedCpuThrottle = false;

      if (pausedVideos.length) {
        for (var i = 0; i < pausedVideos.length; i += 1) {
          var v = pausedVideos[i];
          if (v && v.isConnected !== false && typeof v.play === 'function') {
            try {
              var pr = v.play();
              if (pr && typeof pr.catch === 'function') pr.catch(function () {});
            } catch (_) {}
          }
        }
        pausedVideos = [];
      }

      if (lastNotifiedPaused === true) {
        try {
          if (W.__PRISM_ART_RUNTIME__ && typeof W.__PRISM_ART_RUNTIME__.setPowerSavePaused === 'function') {
            W.__PRISM_ART_RUNTIME__.setPowerSavePaused(false);
          }
        } catch (_) {}
        if (!inShaderNotify) {
          inShaderNotify = true;
          try {
            if (W.__agyPrism && typeof W.__agyPrism.setPaused === 'function') {
              W.__agyPrism.setPaused(false);
            }
          } catch (_) {
          } finally {
            inShaderNotify = false;
          }
        }
      }
      lastNotifiedPaused = null;

      restoreSvgRefractionScale();

      var domVeil = veilEl || (typeof doc.getElementById === 'function' ? doc.getElementById(VEIL_ID) : null);
      if (domVeil && domVeil.parentNode) {
        try { domVeil.parentNode.removeChild(domVeil); } catch (_) {}
      }
      veilEl = null;

      var domStyle = styleEl || (typeof doc.getElementById === 'function' ? doc.getElementById(STYLE_ID) : null);
      if (domStyle && domStyle.parentNode) {
        try { domStyle.parentNode.removeChild(domStyle); } catch (_) {}
      }
      styleEl = null;
      lastCssText = '';

      clearRootDatasetAutopilot(rootEl);

      if (rootEl.style && typeof rootEl.style.removeProperty === 'function') {
        try {
          rootEl.style.removeProperty('--prism-autopilot-dynamic-veil');
          rootEl.style.removeProperty('--prism-autopilot-refraction-scale');
          rootEl.style.removeProperty('--prism-autopilot-warm-tint');
        } catch (_) {}
      }

      lastInteractionTarget = null;
      lastModulation = null;
      if (W.__PRISM_CH27_ACTIVE_CTRL__ === controller) {
        try { delete W.__PRISM_CH27_ACTIVE_CTRL__; } catch (_) { W.__PRISM_CH27_ACTIVE_CTRL__ = null; }
      }
    }

    var controller = {
      id: CHANNEL_ID,
      mounted: true,
      updateConfig: updateConfig,
      refresh: refresh,
      getState: getState,
      destroy: destroy,
    };

    W.__PRISM_CH27_ACTIVE_CTRL__ = controller;
    return controller;
  }

  var activeHandle = null;

  function mount(cfg) {
    destroy();
    var input = extractChannelInput(cfg);
    if (!input.autopilot.enabled) return false;
    if (!root || !root.document) return false;
    activeHandle = mountRuntime(root, cfg);
    return Boolean(activeHandle && activeHandle.mounted);
  }

  function destroy() {
    if (activeHandle && typeof activeHandle.destroy === 'function') {
      try { activeHandle.destroy(); } catch (_) {}
    }
    activeHandle = null;
    if (root && root.__PRISM_CH27_ACTIVE_CTRL__ && typeof root.__PRISM_CH27_ACTIVE_CTRL__.destroy === 'function') {
      try { root.__PRISM_CH27_ACTIVE_CTRL__.destroy(); } catch (_) {}
    }
  }

  var channelApi = {
    id: CHANNEL_ID,
    mount: mount,
    destroy: destroy,
    updateConfig: function (cfg) { return activeHandle ? activeHandle.updateConfig(cfg) : null; },
    refresh: function (overrides) { return activeHandle ? activeHandle.refresh(overrides) : null; },
    getState: function () { return activeHandle ? activeHandle.getState() : { mounted: false, activeState: 'off' }; },
    sanitizeAutopilotConfig: sanitizeCfg,
    computeCircadianState: circadianOf,
    resolveAutopilotModulation: resolveMod,
    buildAutopilotCss: buildCss,
    mountCh27ContextAutopilot: mountRuntime,
    buildCh27ContextAutopilotSource: buildSource,
  };

  if (root && typeof root === 'object') {
    if (root[NS] && typeof root[NS].destroy === 'function') {
      try { root[NS].destroy(); } catch (_) {}
    }
    root[NS] = channelApi;
    if (typeof root.document !== 'undefined' && root.__PRISM_CONFIG__) {
      mount(root.__PRISM_CONFIG__);
    }
  }

  if (root && typeof module === 'object' && module.exports) {
    module.exports = channelApi;
  }
  return channelApi;
}

let _cachedCh27Api = null;
function getCh27Api() {
  if (!_cachedCh27Api) {
    _cachedCh27Api = ch27ContextAutopilotBootstrap(null);
  }
  return _cachedCh27Api;
}

/**
 * 在浏览器 / JSDOM 宿主窗口挂载 Ch27 场景感知自动驾驶通道（零轮询、幂等销毁）。
 * @param {Window} win
 * @param {object} [initialConfig]
 */
export function mountCh27ContextAutopilot(win, initialConfig) {
  return getCh27Api().mountCh27ContextAutopilot(win, initialConfig);
}

/**
 * 构建自包含零依赖 Classic IIFE 宿主通道脚本源码（可直接通过 `new vm.Script` / CDP / `new Function` 注入）。
 * @returns {string}
 */
export function buildCh27ContextAutopilotSource() {
  return getCh27Api().buildCh27ContextAutopilotSource();
}

