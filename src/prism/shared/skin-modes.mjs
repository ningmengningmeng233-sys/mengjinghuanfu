// Four-Mode Unshackled Skin Composition & Physical Mutual-Exclusion Resolver (DreamSkin Prism v5.0).
// Single source of truth shared across schema, host microkernel, DSH native plugin, daemon, and Studio UI.

export const SKIN_MODES = Object.freeze(['optical', 'wallpaper', 'hybrid', 'codex-minimal', 'rhine-lab', 'art-canvas']);

export const SKIN_MODE_DEFS = Object.freeze({
  optical: Object.freeze({
    id: 'optical',
    nameZh: '纯黑曜光学',
    nameEn: 'Pure Obsidian Optical',
    badge: '◆',
    summaryZh: '深浅光学配色、切面高光边框、弹簧微交互与桌面像素伙伴；起手不叠加壁纸与液态玻璃，仍可随时自由混搭。',
    summaryEn: 'Optical palettes, faceted bevel borders, micro-motion & pixel companion starter; all modules remain freely toggleable.',
  }),
  wallpaper: Object.freeze({
    id: 'wallpaper',
    nameZh: '纯梦境壁纸',
    nameEn: 'Pure DreamSkin Wallpaper',
    badge: '✦',
    summaryZh: '动静态壁纸、液态玻璃、浮岛画境与护眼暗幕；起手保持纯粹画面，仍可随时按需开启微交互或桌宠。',
    summaryEn: 'Dynamic/static wallpaper, liquid glass & floating islands starter; all extra modules remain freely toggleable.',
  }),
  hybrid: Object.freeze({
    id: 'hybrid',
    nameZh: '自由混搭',
    nameEn: 'Hybrid Custom Mix',
    badge: '❖',
    summaryZh: '全 12 域模块自由开关拼装（壁纸 / 液态玻璃 / 光学配色 / 切面 / 遥测胶囊 / 推理条 / 时间轴 / 桌宠），仅保留物理互斥保护。',
    summaryEn: 'Freely mix all 12 module domains with only physical mutual-exclusion guardrails enforced.',
  }),
  'codex-minimal': Object.freeze({
    id: 'codex-minimal',
    nameZh: 'Codex 极简昼夜纯净',
    nameEn: 'Codex Minimal Dual-Tone',
    badge: '◈',
    summaryZh: 'Codex 纯白/炭灰昼夜配色、20px 输入托盘与原生结构几何，轻量化起手且可随时叠加任意模块。',
    summaryEn: 'Codex clean day/night theme and native geometry starter; any module can be stacked on demand.',
  }),
  'rhine-lab': Object.freeze({
    id: 'rhine-lab',
    nameZh: '莱茵生命终端',
    nameEn: 'Rhine Lab Terminal',
    badge: '⬡',
    summaryZh: '莱茵生命工业美学：暖白纸感/暖炭黑底色、4 种档案坐标图纸背景、双模式开屏动画与 4 种切回动效，仍可自由叠加壁纸与任意模块。',
    summaryEn: 'Rhine Lab industrial minimal aesthetic with warm paper/charcoal palette, archival blueprint canvases, dual boot splash & resume FX.',
  }),
  'art-canvas': Object.freeze({
    id: 'art-canvas',
    nameZh: '实时艺术画境',
    nameEn: 'Live WebGL2 Art Canvas',
    badge: '◐',
    summaryZh: '内置宣墨、星空、印象厚涂三套浅/深色实时 WebGL2 画境，支持外置热插拔自定义主题、聊天底图显隐档位与静置 0% GPU 节能。',
    summaryEn: 'Built-in Washi, Eclipse & Monolith light/dark live WebGL2 art scenes plus external custom themes with 0% idle GPU mode.',
  }),
});

export const COMPANION_STYLES = Object.freeze(['clawd', 'neko', 'crabs', 'orb']);
export const COMPANION_POSITIONS = Object.freeze(['bottom-right', 'bottom-left', 'top-right']);
export const MASCOT_PRESETS = Object.freeze([
  'crab', 'dual', 'minis', 'quad', 'quad-minis', 'all', 'all-minis',
  'whale', 'clawd', 'dragon', 'fox', 'panda', 'neko', 'crabs', 'deepy', 'off',
]);
export const RIM_TONES = Object.freeze(['follow', 'cobalt', 'iris', 'amber', 'mono']);
export const MOTION_TIERS = Object.freeze(['off', 'subtle', 'standard', 'ultra']);
export const CODE_FONTS = Object.freeze(['default', 'jetbrains', 'cascadia', 'sfmono']);

export const MODULE_KEYS = Object.freeze([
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

export const DEFAULT_SKIN_MODULES = Object.freeze({
  wallpaperLayer: true,
  glassLayer: true,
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
});

export const MODE_PRESET_MODULES = Object.freeze({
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

/** Single-host tightly-coupled features metadata (kept for backward compatibility & DSH yield notice). */
export const EXCLUDED_HOST_FEATURES = Object.freeze([
  Object.freeze({
    id: 'context-vial',
    host: 'antigravity',
    nameZh: '512K 上下文试管',
    reasonZh: 'Antigravity 专属深度融合模块（在其余 12 端保持轻量解耦），并可按需单独开关。',
  }),
  Object.freeze({
    id: 'effort-slider',
    host: 'antigravity',
    nameZh: '推理等级滑块',
    reasonZh: 'Antigravity 专属模型菜单与思考强度滑条，按端适配避免破坏其余客户端菜单。',
  }),
  Object.freeze({
    id: 'thought-translator',
    host: 'antigravity',
    nameZh: '思考过程代理转译',
    reasonZh: 'DSH 端严守零外网红线仅启用离线动词词典，完整代理转译仅限 Antigravity。',
  }),
  Object.freeze({
    id: 'dsh-quota-panel',
    host: 'dsh',
    nameZh: 'DSH 额度仪表盘',
    reasonZh: 'DSH NEXT 已有原生独立的 dsh-quota-panel 插件负责，DreamSkin 默认关闭配额胶囊礼让；手动开启仅读取本地只读镜像。',
  }),
]);

function toBool(v, fallback) {
  if (typeof v === 'boolean') return v;
  if (v === 'true' || v === 'on' || v === 1) return true;
  if (v === 'false' || v === 'off' || v === 0) return false;
  return fallback;
}

export function normalizeSkinMode(raw, fallback = 'hybrid') {
  const s = String(raw || '').trim().toLowerCase();
  if (SKIN_MODES.includes(s)) return s;
  return SKIN_MODES.includes(fallback) ? fallback : 'hybrid';
}

export function sanitizeSkinModules(raw = {}, fallback = DEFAULT_SKIN_MODULES) {
  const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const base = fallback && typeof fallback === 'object' ? fallback : DEFAULT_SKIN_MODULES;
  const out = {};
  for (const key of MODULE_KEYS) {
    const baseVal = toBool(base[key], DEFAULT_SKIN_MODULES[key]);
    out[key] = key in src ? toBool(src[key], baseVal) : baseVal;
  }
  return out;
}

export function applySkinModePreset(currentConfig = {}, skinMode = 'hybrid') {
  const mode = normalizeSkinMode(skinMode, 'hybrid');
  const presetMods = MODE_PRESET_MODULES[mode];
  const base = currentConfig && typeof currentConfig === 'object' ? currentConfig : {};
  const next = {
    ...base,
    skinMode: mode,
    modules: { ...presetMods },
  };
  if (mode === 'optical') {
    next.glassSurfaces = false;
  } else if (mode === 'codex-minimal') {
    next.glassSurfaces = false;
    next.colorScheme = 'codex';
    next.codexNativeGeometry = true;
  } else if (mode === 'rhine-lab') {
    next.glassSurfaces = false;
    next.colorScheme = 'rhine-warm';
    next.rhine = {
      ...(base.rhine && typeof base.rhine === 'object' ? base.rhine : {}),
      enabled: true,
      uiDetails: true,
    };
  } else if (mode === 'art-canvas') {
    next.glassSurfaces = false;
    next.artScene = {
      ...(base.artScene && typeof base.artScene === 'object' ? base.artScene : {}),
      enabled: true,
    };
  } else if (mode === 'wallpaper' || mode === 'hybrid') {
    next.glassSurfaces = presetMods.glassLayer;
  }
  return next;
}

/**
 * Deterministic Physical Mutual-Exclusion & Conflict Resolver (v5.0).
 * All 4 starter modes are fully unshackled: any module can be enabled/disabled by the user.
 * Only enforces physical DOM/GPU/host mutual-exclusion guardrails (SPEC §2.4 + Glisse DSH rule).
 */
export function resolveSkinComposition(config = {}, context = {}) {
  const cfg = config && typeof config === 'object' ? config : {};
  const ctx = context && typeof context === 'object' ? context : {};

  const skinMode = normalizeSkinMode(cfg.skinMode, 'hybrid');
  const modeDefaults = MODE_PRESET_MODULES[skinMode];
  const rawModules = {
    ...(cfg.modules && typeof cfg.modules === 'object' ? cfg.modules : {}),
  };

  for (const key of MODULE_KEYS) {
    if (!(key in rawModules) && key in cfg && typeof cfg[key] === 'boolean') {
      rawModules[key] = cfg[key];
    }
  }
  if (!('glassLayer' in rawModules) && typeof cfg.glassSurfaces === 'boolean' && skinMode !== 'optical' && skinMode !== 'codex-minimal' && skinMode !== 'rhine-lab' && skinMode !== 'art-canvas') {
    rawModules.glassLayer = cfg.glassSurfaces;
  }

  const requestedModules = sanitizeSkinModules(rawModules, modeDefaults);
  const effectiveModules = { ...requestedModules };
  const disabledModules = [];
  const conflicts = [];
  const warnings = [];

  const disable = (mod, code, reasonZh) => {
    effectiveModules[mod] = false;
    if (!disabledModules.some((d) => d.module === mod)) {
      disabledModules.push({ module: mod, code, reasonZh });
    }
  };

  const companionsCfg = cfg.companions && typeof cfg.companions === 'object' ? cfg.companions : {};
  const launchCfg = cfg.launchPanel && typeof cfg.launchPanel === 'object' ? cfg.launchPanel : {};
  const pickerCfg = cfg.effortAndPicker && typeof cfg.effortAndPicker === 'object' ? cfg.effortAndPicker : {};
  const telemetryCfg = cfg.telemetry && typeof cfg.telemetry === 'object' ? cfg.telemetry : {};
  const liquidGlassCfg = (cfg.appearance?.liquidGlass && typeof cfg.appearance.liquidGlass === 'object')
    ? cfg.appearance.liquidGlass
    : (cfg.liquidGlass && typeof cfg.liquidGlass === 'object' ? cfg.liquidGlass : {});

  // Rule 0: External skin plugin conflict -> coexist-yield unless forced
  const hasPluginConflict = Boolean(ctx.hasPluginConflict);
  const forceTakeover = Boolean(ctx.forceTakeover);
  if (hasPluginConflict && !forceTakeover) {
    const conflictName = String(ctx.conflictName || '其他换肤插件');
    for (const key of MODULE_KEYS) {
      disable(key, 'external-plugin-conflict', `检测到「${conflictName}」正在接管当前软件，已自动进入 coexist-yield 零注入避让`);
    }
    conflicts.push({
      code: 'external-plugin-conflict',
      severity: 'yield',
      reasonZh: `检测到「${conflictName}」已开启，DreamSkin 已自动进入 coexist-yield 零注入避让；Studio 用量分析大屏仍可正常使用。`,
    });
    return {
      skinMode,
      effectiveMode: 'coexist-yield',
      yielded: true,
      requestedModules,
      effectiveModules,
      disabledModules,
      conflicts,
      warnings,
      physicalMutex: {
        activeInputCompanion: 'off',
        hideDualMascotDom: true,
        desktopPetCoexists: Boolean(companionsCfg.showDesktopPet),
        activeLaunchPanel: 'off',
        activePickerProvider: 'off',
        suppressAgyMenuOverlay: false,
        activeTelemetryProvider: 'off',
        instantMotionEndpoint: true,
        dshQuotaYield: ctx.appId === 'dsh',
        dshLiquidGlassActive: false,
      },
      excludedHostFeatures: EXCLUDED_HOST_FEATURES,
    };
  }

  // Physical Mutex 1: glassLayer requires wallpaperLayer (otherwise translucent glass over opaque host flickers)
  if (effectiveModules.glassLayer && !effectiveModules.wallpaperLayer) {
    disable('glassLayer', 'glass-without-wallpaper', '未开启背景壁纸时液态玻璃没有可透出的底图，已自动关闭以防界面闪烁');
    conflicts.push({
      code: 'glass-without-wallpaper',
      severity: 'auto-disabled',
      reasonZh: '关闭背景壁纸后液态玻璃已自动关闭（无底图可透）。',
    });
  }

  // Compat adapter mode degrades glassLayer safely (missing verified DOM anchors)
  if (ctx.adapterMode === 'compat' && effectiveModules.glassLayer) {
    disable('glassLayer', 'compat-glass-degraded', '当前客户端处于兼容保护模式（缺少部分布局锚点），已自动降级关闭液态玻璃以保可读性');
    warnings.push({
      code: 'compat-glass-degraded',
      reasonZh: '当前软件处于兼容模式，已自动关闭毛玻璃挖空，仅保留安全壁纸与配色变量层。',
    });
  }

  // Physical Mutex 2: motionTier === 'off' or system prefers-reduced-motion (unless ignoreReducedMotion)
  const motionOff = cfg.motionTier === 'off' || (Boolean(ctx.prefersReducedMotion) && !cfg.ignoreReducedMotion);
  if (motionOff) {
    if (effectiveModules.microMotion) {
      disable('microMotion', 'reduced-motion-guard', '当前处于动效关闭 / 减弱动态效果模式，所有微交互已切换至瞬时终点态');
    }
    if (effectiveModules.rippleField) {
      disable('rippleField', 'reduced-motion-guard', '当前处于动效关闭 / 减弱动态效果模式，已关闭高帧率波纹光场');
    }
  }

  // Physical Mutex 3 (Glisse DSH Guard): DSH liquidGlass refraction vs full-screen rippleField
  const glassMaterial = String(liquidGlassCfg.glassMaterial || 'liquid-glass');
  const refraction = String(liquidGlassCfg.refraction || 'auto');
  const dshLiquidGlassActive =
    ctx.appId === 'dsh' &&
    effectiveModules.glassLayer &&
    glassMaterial !== 'classic-frost' &&
    refraction !== 'off';
  if (dshLiquidGlassActive && effectiveModules.rippleField) {
    disable('rippleField', 'dsh-liquid-glass-no-ripple', 'DSH 端已启用 Liquid Glass 实时光学折射，自动禁止同步开启全屏波纹光场以避免双高开销叠加');
    conflicts.push({
      code: 'dsh-liquid-glass-no-ripple',
      severity: 'auto-disabled',
      reasonZh: 'DSH 端 Liquid Glass 折射与全屏 RippleField 互斥，已自动关闭 RippleField。',
    });
  }

  // Physical Mutex 4: companions input anchor (dual-theater vs input-pet; showDesktopPet coexists)
  const rawCompanionMode = companionsCfg.mode || (effectiveModules.pixelCompanion ? 'dual-theater' : 'off');
  const activeInputCompanion = !effectiveModules.pixelCompanion || rawCompanionMode === 'off'
    ? 'off'
    : rawCompanionMode === 'input-pet'
      ? 'input-pet'
      : 'dual-theater';

  // Physical Mutex 5: launchPanel single renderer
  const activeLaunchPanel = !effectiveModules.launchPanel
    ? 'off'
    : launchCfg.provider === 'agy-launch'
      ? 'agy-launch'
      : launchCfg.provider === 'off'
        ? 'off'
        : 'home-studio';

  // Physical Mutex 6: effortAndPicker single popper mount
  const activePickerProvider = !effectiveModules.effortAndPicker
    ? 'off'
    : ['2d-periodic', '3d-periodic', 'agy-menu', 'hybrid'].includes(pickerCfg.pickerProvider)
      ? pickerCfg.pickerProvider
      : '2d-periodic';

  // Physical Mutex 7: telemetry single-slot / unified layout
  const activeTelemetryProvider = !effectiveModules.telemetryCapsules
    ? 'off'
    : ['unified', 'vial', 'codex-bento', 'agy-capsule'].includes(telemetryCfg.provider)
      ? telemetryCfg.provider
      : 'unified';

  const dshQuotaYield = ctx.appId === 'dsh' && telemetryCfg.showQuotaCapsule !== true;

  if (effectiveModules.wallpaperLayer && ctx.hasWallpaper === false) {
    if (effectiveModules.glassLayer) {
      disable('glassLayer', 'no-active-wallpaper', '当前尚未选定有效壁纸底图，已暂停液态玻璃效果（保留你的开关偏好）');
    }
    warnings.push({
      code: 'no-active-wallpaper',
      reasonZh: '尚未选定有效壁纸底图，液态玻璃已暂停；选定壁纸后将自动恢复。',
    });
  }

  return {
    skinMode,
    effectiveMode: 'active',
    yielded: false,
    requestedModules,
    effectiveModules,
    disabledModules,
    conflicts,
    warnings,
    physicalMutex: {
      activeInputCompanion,
      hideDualMascotDom: activeInputCompanion !== 'dual-theater',
      desktopPetCoexists: Boolean(companionsCfg.showDesktopPet),
      activeLaunchPanel,
      activePickerProvider,
      suppressAgyMenuOverlay: activePickerProvider === '3d-periodic',
      activeTelemetryProvider,
      instantMotionEndpoint: motionOff,
      dshQuotaYield,
      dshLiquidGlassActive,
    },
    excludedHostFeatures: EXCLUDED_HOST_FEATURES,
  };
}
