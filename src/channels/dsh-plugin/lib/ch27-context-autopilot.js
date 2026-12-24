/**
 * Ch27: Context-Aware Auto-Pilot 场景感知自动驾驶换肤宿主运行时通道
 *
 * 工程保证：
 * - 纯零依赖 Classic IIFE + UMD，直接通过 `new vm.Script` 审计与 `channels/index.mjs` 汇编注入，
 *   并挂载 `window.__PRISM_CH27_CONTEXT_AUTOPILOT__` 与 `module.exports`（含 `mountCh27ContextAutopilot` / `buildCh27ContextAutopilotSource`）。
 * - 零高频 `setInterval` 轮询：仅使用事件委托（`focusin` / `pointerdown` / `visibilitychange`）、
 *   `180ms` 防抖 `MutationObserver` 与事件驱动 `navigator.getBattery?.()`。
 * - 单层 `#ds-autopilot-focus-veil` 仅对 `opacity` 执行 `280ms cubic-bezier(0.22, 1, 0.36, 1)` 过渡；
 *   严禁全属性过渡、严禁 `backdrop-filter` 动画；`prefers-reduced-motion: reduce` 或 `motionTier === 'off'` 时 `0ms` 直达终态。
 * - 100% 幂等 `destroy()`，彻底释放全部事件监听器、观察器、定时器、DOM 节点、CSS 变量与 `dataset` 属性（50 次反复挂载卸载零残留）。
 * - 严禁外联 URL、严禁读写 Cookie / Web Storage。
 */
(function ch27ContextAutopilotBootstrap(root) {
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

  var DEFAULT_AUTOPILOT = {
    enabled: true,
    focusOnDiff: true,
    focusOnTerminal: true,
    circadianShift: false,
    batterySaver: true,
    focusVeilBoost: 0.34,
  };

  function clamp(v, lo, hi, fb) {
    var n = Number(v);
    if (!Number.isFinite(n)) return fb;
    return Math.min(hi, Math.max(lo, n));
  }

  function round(v, digits) {
    var p = Math.pow(10, digits || 4);
    return Math.round(v * p) / p;
  }

  function toBool(v, fb) {
    if (typeof v === 'boolean') return v;
    if (v === 'true' || v === 1) return true;
    if (v === 'false' || v === 0) return false;
    return Boolean(fb);
  }

  function smoothstep(t) {
    var x = Math.min(1, Math.max(0, t));
    return x * x * (3 - 2 * x);
  }

  function formatAlpha(a) {
    var r = round(Math.max(0, Math.min(1, a)), 4);
    return r <= 0 ? '0' : String(r);
  }

  function sanitizeAutopilotConfig(raw, base) {
    var d = DEFAULT_AUTOPILOT;
    var b = base && typeof base === 'object' ? base : d;
    var r = raw && typeof raw === 'object' ? raw : {};

    var baseEnabled = toBool(b.enabled, d.enabled);
    var baseFocusOnDiff = toBool(b.focusOnDiff, d.focusOnDiff);
    var baseFocusOnTerminal = toBool(b.focusOnTerminal, d.focusOnTerminal);
    var baseCircadianShift = toBool(b.circadianShift, d.circadianShift);
    var baseBatterySaver = toBool(b.batterySaver, d.batterySaver);
    var baseFocusVeilBoost = round(clamp(b.focusVeilBoost, FOCUS_VEIL_MIN, FOCUS_VEIL_MAX, d.focusVeilBoost), 3);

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

  function resolveLocalFractionalHour(dateOrHour) {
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

  function computeCircadianState(dateOrHour) {
    var h = resolveLocalFractionalHour(dateOrHour === undefined ? new Date() : dateOrHour);
    var phase = 'day';
    var warmth = 0;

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
      phase = 'dawn';
      warmth = 0.55 * (1 - smoothstep((h - 5) / 3));
    }

    var warmthScore = round(clamp(warmth, 0, 1, 0), 4);
    var alpha = round(warmthScore * 0.075, 4);
    var g = Math.round(196 - warmthScore * 28);
    var b = Math.round(132 - warmthScore * 52);
    var warmTintRgba = alpha <= 0
      ? NEUTRAL_WARM_TINT
      : 'rgba(255, ' + g + ', ' + b + ', ' + formatAlpha(alpha) + ')';
    var veilDelta = round(warmthScore * 0.08, 4);

    return {
      phase: phase,
      warmthScore: warmthScore,
      warmTintRgba: warmTintRgba,
      veilDelta: veilDelta,
    };
  }

  function resolveAutopilotModulation(params) {
    var p = params && typeof params === 'object' ? params : {};
    var cfg = sanitizeAutopilotConfig(p.autopilot, DEFAULT_AUTOPILOT);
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

    var level = clamp(p.batteryLevel !== undefined ? p.batteryLevel : 1, 0, 1, 1);
    var charging = p.batteryCharging !== false;
    var lowBatteryTriggered = cfg.batterySaver && !charging && level < LOW_BATTERY_THRESHOLD;
    var explicitPowerSave = cfg.batterySaver && ctx === 'power-save';
    var circadian = cfg.circadianShift
      ? computeCircadianState(p.date !== undefined ? p.date : new Date())
      : { phase: 'day', warmthScore: 0, warmTintRgba: NEUTRAL_WARM_TINT, veilDelta: 0 };
    var darkFlag = p.isDark !== false;
    var circadianNote = circadian.warmthScore > 0.01
      ? (darkFlag ? '，并叠加微暖夜间护眼色温' : '，并叠加柔和纸感暖色温')
      : '';

    if (lowBatteryTriggered || explicitPowerSave) {
      var focusCarry = (ctx === 'diff' && cfg.focusOnDiff) || (ctx === 'terminal' && cfg.focusOnTerminal);
      var baseVeil = focusCarry ? cfg.focusVeilBoost : POWER_SAVE_BASE_VEIL;
      var powerVeil = round(clamp(baseVeil + circadian.veilDelta, 0, MAX_COMBINED_VEIL, baseVeil), 4);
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
        veilBoost: round(clamp(cfg.focusVeilBoost + circadian.veilDelta, 0, MAX_COMBINED_VEIL, cfg.focusVeilBoost), 4),
        glassRefractionScale: FOCUS_REFRACTION_SCALE,
        pauseBackgroundShaders: false,
        warmTintRgba: circadian.warmTintRgba,
        reasonZh: '检测到 Git Diff 代码对比审查，已自动提升阅读保护遮罩并收敛玻璃折射干扰' + circadianNote + '。',
      };
    }

    if (ctx === 'terminal' && cfg.focusOnTerminal) {
      return {
        activeState: 'focus-terminal',
        veilBoost: round(clamp(cfg.focusVeilBoost + circadian.veilDelta, 0, MAX_COMBINED_VEIL, cfg.focusVeilBoost), 4),
        glassRefractionScale: FOCUS_REFRACTION_SCALE,
        pauseBackgroundShaders: false,
        warmTintRgba: circadian.warmTintRgba,
        reasonZh: '检测到终端与堆栈排查焦点，已自动提升阅读保护遮罩并收敛玻璃折射干扰' + circadianNote + '。',
      };
    }

    return {
      activeState: 'chat',
      veilBoost: round(clamp(circadian.veilDelta, 0, 0.25, 0), 4),
      glassRefractionScale: 1,
      pauseBackgroundShaders: false,
      warmTintRgba: circadian.warmTintRgba,
      reasonZh: circadian.warmthScore > 0.01
        ? '当前处于常规对话场景，柔和恢复原画境' + circadianNote + '。'
        : '当前处于常规对话场景，完整呈现原始画境与液态玻璃效果。',
    };
  }

  function buildAutopilotCss(autopilotCfg, isDark) {
    var cfg = sanitizeAutopilotConfig(autopilotCfg, DEFAULT_AUTOPILOT);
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

    var autopilotCfg = sanitizeAutopilotConfig(nested, DEFAULT_AUTOPILOT);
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

  function buildCh27ContextAutopilotSource() {
    return '(' + ch27ContextAutopilotBootstrap.toString() + ')(typeof window !== "undefined" ? window : globalThis);';
  }

  function mountCh27ContextAutopilot(win, initialConfig) {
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

    // 幂等清理同窗口旧实例，防止重复挂载导致监听器/观察器叠加
    var prevSlot = W.__DS_AUTOPILOT_ACTIVE_CTRL__;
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

      if (explicitChatOverride) {
        return 'chat';
      }
      if (visibleDiff) return 'diff';
      if (visibleTerminal) return 'terminal';
      return 'chat';
    }

    function ensureStyleAndVeil(isDark) {
      var nextCss = buildAutopilotCss(cfg, isDark);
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
      var ids = [
        'prism-liquid-glass-filter-r',
        'prism-liquid-glass-filter-g',
        'prism-liquid-glass-filter-b',
      ];
      for (var i = 0; i < ids.length; i += 1) {
        var node = doc.getElementById(ids[i]);
        if (!node || typeof node.getAttribute !== 'function' || typeof node.setAttribute !== 'function') continue;
        var origRaw = node.getAttribute('data-prism-orig-scale');
        if (origRaw === null || origRaw === '') {
          origRaw = node.getAttribute('scale');
          if (origRaw !== null && origRaw !== '') {
            node.setAttribute('data-prism-orig-scale', origRaw);
          }
        }
        var origNum = Number(origRaw);
        if (!Number.isFinite(origNum)) continue;
        if (scale === 1) {
          node.setAttribute('scale', origRaw);
        } else {
          node.setAttribute('scale', String(round(origNum * scale, 2)));
        }
      }
    }

    function restoreSvgRefractionScale() {
      if (typeof doc.getElementById !== 'function') return;
      var ids = [
        'prism-liquid-glass-filter-r',
        'prism-liquid-glass-filter-g',
        'prism-liquid-glass-filter-b',
      ];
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
        if (pauseFlag) {
          rootEl.setAttribute('data-prism-autopilot-pause-shaders', 'on');
        } else {
          rootEl.removeAttribute('data-prism-autopilot-pause-shaders');
        }
      } catch (_) {}

      // 1. 直接暂停/恢复舞台内视频壁纸（仅恢复由本通道暂停过的视频）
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

      // 2. 通知 WebGL2 画境运行时（如果暴露了暂停钩子）
      try {
        var artRt = W.__PRISM_ART_RUNTIME__;
        if (artRt && typeof artRt.setPowerSavePaused === 'function') {
          artRt.setPowerSavePaused(pauseFlag);
        }
      } catch (_) {}

      // 3. 安全通知宿主内核 __agyPrism.setPaused（严格防重入、仅在状态不一致时通知）
      if (!inShaderNotify && lastNotifiedPaused !== pauseFlag) {
        inShaderNotify = true;
        try {
          if (W.__agyPrism && typeof W.__agyPrism.setPaused === 'function') {
            var hostPaused;
            if (typeof W.__agyPrism.status === 'function') {
              var st = W.__agyPrism.status();
              hostPaused = st && typeof st.paused === 'boolean' ? st.paused : undefined;
            }
            if (hostPaused !== pauseFlag) {
              W.__agyPrism.setPaused(pauseFlag);
            }
          }
          lastNotifiedPaused = pauseFlag;
        } catch (_) {
          // fail-open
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
      var dateVal = overrideDate !== undefined
        ? overrideDate
        : (nowFn ? nowFn() : new Date());

      var mod = resolveAutopilotModulation({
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
        if (reducedMotion) {
          rootEl.setAttribute('data-prism-autopilot-motion', 'off');
        } else {
          rootEl.removeAttribute('data-prism-autopilot-motion');
        }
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
      batteryLevel = clamp(batteryManager.level, 0, 1, 1);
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
            batteryLevel = clamp(bm.level, 0, 1, 1);
            batteryCharging = bm.charging !== false;
            if (typeof bm.addEventListener === 'function') {
              bm.addEventListener('chargingchange', onBatteryChange);
              bm.addEventListener('levelchange', onBatteryChange);
            }
            evaluate(null, false);
          }, function () {
            // fail-open when getBattery rejects
          });
        }
      } catch (_) {
        // fail-open
      }
    }

    // 注册零轮询事件委托
    if (typeof doc.addEventListener === 'function') {
      doc.addEventListener('focusin', onFocusIn, true);
      doc.addEventListener('pointerdown', onPointerDown, { capture: true, passive: true });
      doc.addEventListener('visibilitychange', onVisibilityChange);
    }

    // 监听 prefers-reduced-motion 变更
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

    // 注册 180ms 防抖 MutationObserver（隔离自身遮罩节点防循环触发）
    var MutationObsCtor = W.MutationObserver || (typeof MutationObserver !== 'undefined' ? MutationObserver : null);
    if (typeof MutationObsCtor === 'function') {
      try {
        var observeTarget = doc.body || rootEl;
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
        bodyObserver.observe(observeTarget, {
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
        if (ov.batteryLevel !== undefined) batteryLevel = clamp(ov.batteryLevel, 0, 1, batteryLevel);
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

      // 恢复由本通道暂停的视频壁纸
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

      // 移除 DOM 遮罩与样式表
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
      if (W.__DS_AUTOPILOT_ACTIVE_CTRL__ === controller) {
        try { delete W.__DS_AUTOPILOT_ACTIVE_CTRL__; } catch (_) { W.__DS_AUTOPILOT_ACTIVE_CTRL__ = null; }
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

    W.__DS_AUTOPILOT_ACTIVE_CTRL__ = controller;
    return controller;
  }

  // 宿主频道单例外观（与 ch26-host-perf.js / wallpaper-inject.js 100% 生命周期对齐）
  var activeHandle = null;

  function mount(cfg) {
    destroy();
    var input = extractChannelInput(cfg);
    if (!input.autopilot.enabled) {
      return false;
    }
    if (!root || !root.document) return false;
    activeHandle = mountCh27ContextAutopilot(root, cfg);
    return Boolean(activeHandle && activeHandle.mounted);
  }

  function destroy() {
    if (activeHandle && typeof activeHandle.destroy === 'function') {
      try { activeHandle.destroy(); } catch (_) {}
    }
    activeHandle = null;
    if (root && root.__DS_AUTOPILOT_ACTIVE_CTRL__ && typeof root.__DS_AUTOPILOT_ACTIVE_CTRL__.destroy === 'function') {
      try { root.__DS_AUTOPILOT_ACTIVE_CTRL__.destroy(); } catch (_) {}
    }
  }

  var channelApi = {
    id: CHANNEL_ID,
    mount: mount,
    destroy: destroy,
    updateConfig: function (cfg) {
      return activeHandle ? activeHandle.updateConfig(cfg) : null;
    },
    refresh: function (overrides) {
      return activeHandle ? activeHandle.refresh(overrides) : null;
    },
    getState: function () {
      return activeHandle ? activeHandle.getState() : { mounted: false, activeState: 'off' };
    },
    sanitizeAutopilotConfig: sanitizeAutopilotConfig,
    computeCircadianState: computeCircadianState,
    resolveAutopilotModulation: resolveAutopilotModulation,
    buildAutopilotCss: buildAutopilotCss,
    mountCh27ContextAutopilot: mountCh27ContextAutopilot,
    buildCh27ContextAutopilotSource: buildCh27ContextAutopilotSource,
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
})(typeof window !== 'undefined' ? window : globalThis);
