(function bootDreamSkinPrismStudio() {
  'use strict';

  var STUDIO_ICONS = {
    'optical': 'M12 3 3 8v8l9 5 9-5V8ZM3 8l9 5 9-5M12 13v8',
    'wallpaper': 'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2ZM3 16l5-5 4 4 3-3 6 6M16 8h.1',
    'hybrid': 'M4 6h4m4 0h8M4 12h10m4 0h2M4 18h3m4 0h9M12 6a2 2 0 1 0-4 0 2 2 0 1 0 4 0M18 12a2 2 0 1 0-4 0 2 2 0 1 0 4 0M11 18a2 2 0 1 0-4 0 2 2 0 1 0 4 0',
    'codex-minimal': 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 0v18m0-9 6-6m-6 11 8-8',
    'rhine-lab': 'M12 2.5 20.2 7.2v9.6L12 21.5 3.8 16.8V7.2L12 2.5m-2.5 7h5v5h-5z',
    'crystal': 'M3 9l4-5h10l4 5-9 11Zm0 0h18M9 9l3 11 3-11-3-5Z',
    'islands': 'm12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5M2 16l10 5 10-5',
    'focus': 'M4 9V5h5m6 0h5v4M4 15v4h5m6 0h5v-4M15 12a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
    'eco': 'M20 3C15 6 4 4 4 13a7 7 0 0 0 7 7c8 0 10-10 9-17ZM3 21l11-11',
    'refresh': 'M20 9A8 8 0 1 0 20 15M20 4v5h-5',
    'shuffle': 'M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3-1 5-3m4-6c2-2 3-3 5-3h2m-3-3 3 3-3 3',
    'eye': 'M2 12Q12-3 22 12 12 27 2 12Zm13 0a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
    'chevron': 'm6 9 6 6 6-6',
    'check': 'm5 12 4 4L19 6',
    'pet': 'M5 10V6l4 2.2a7.5 7.5 0 0 1 6 0L19 6v4a7 7 0 0 1-14 0Zm4.5 2h.01M14.5 12h.01M10 15.2c1 .8 3 .8 4 0',
  };

  function studioIcon(name) {
    return '<svg class="ds-line-icon" aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><path d="' + STUDIO_ICONS[name] + '"/></svg>';
  }

  var SCENE_CARDS = [
    { id: 'crystal', name: '水晶超清', desc: '超清透亮，壁纸锐利', patch: { preset: 'crystal', layoutMode: 'islands', glassOpacity: 0.30, scrimOpacity: 0.04, glassBlur: 0, mediaBlur: 0, glassSurfaces: true, paused: false } },
    { id: 'islands', name: '日常平衡', desc: '壁纸清晰又护眼', patch: { preset: 'islands', layoutMode: 'islands', glassOpacity: 0.56, scrimOpacity: 0.14, glassBlur: 8, mediaBlur: 0, glassSurfaces: true, paused: false } },
    { id: 'focus', name: '专注护眼', desc: '柔焦压暗，看字轻松', patch: { preset: 'focus', layoutMode: 'flush', glassOpacity: 0.76, scrimOpacity: 0.34, glassBlur: 18, mediaBlur: 4, glassSurfaces: true, paused: false } },
    { id: 'eco', name: '省电静音', desc: '暂停动画与玻璃效果', patch: { preset: 'eco', layoutMode: 'flush', glassOpacity: 0.88, scrimOpacity: 0.26, glassBlur: 0, mediaBlur: 0, glassSurfaces: false, paused: true } },
  ];

  var SCHEMES = [
    { id: 'prism-default', name: '深空黑曜', dot: '#68A4FF', accent2: '#A78BFA', panelBg: '16, 20, 34' },
    { id: 'warm-carbon', name: '暖炭玄岩', dot: '#E07B59', accent2: '#F2B84B', panelBg: '28, 22, 20' },
    { id: 'codex', name: 'Codex 昼夜', dot: '#10A37F', accent2: '#34D399', panelBg: '24, 24, 26' },
    { id: 'codex-pure-white', name: 'Codex 纯白', dot: '#0F172A', accent2: '#10A37F', panelBg: '248, 250, 252' },
    { id: 'rhine-warm', name: '莱茵暖白', dot: '#E46F24', accent2: '#3FBFD0', panelBg: '245, 244, 239' },
    { id: 'rhine-dark', name: '莱茵暗夜', dot: '#F0893E', accent2: '#3FBFD0', panelBg: '23, 23, 21' },
    { id: 'daylight-crystal', name: '日光水晶', dot: '#2563EB', accent2: '#60A5FA', panelBg: '244, 248, 253' },
    { id: 'warm-alabaster', name: '暖雪石膏', dot: '#C96A42', accent2: '#E07A5F', panelBg: '250, 246, 240' },
    { id: 'catppuccin', name: '猫布奇诺', dot: '#CBA6F7', accent2: '#F5C2E7', panelBg: '26, 24, 38' },
    { id: 'nord', name: '极地冰川', dot: '#88C0D0', accent2: '#81A1C1', panelBg: '24, 31, 42' },
    { id: 'rose-pine', name: '松间玫瑰', dot: '#EBBCBA', accent2: '#C4A7E7', panelBg: '29, 25, 40' },
    { id: 'tokyo-night', name: '东京夜色', dot: '#7AA2F7', accent2: '#BB9AF7', panelBg: '20, 22, 36' },
    { id: 'gruvbox', name: '复古暖砂', dot: '#FABD2F', accent2: '#FE8019', panelBg: '34, 30, 26' },
    { id: 'host-native', name: '跟随原版', dot: '#3B82F6', accent2: '#60A5FA', panelBg: '18, 20, 28' },
  ];

  var FILTERS = [
    { id: 'none', name: '原画高清', css: '' },
    { id: 'vivid', name: '鲜明通透', css: 'saturate(1.26) contrast(1.06)' },
    { id: 'warm', name: '暖阳胶片', css: 'sepia(0.18) saturate(1.16) brightness(1.03)' },
    { id: 'cool', name: '极光冷调', css: 'hue-rotate(10deg) saturate(1.14) contrast(1.05)' },
    { id: 'contrast', name: '锐利高对比', css: 'contrast(1.16) saturate(1.12)' },
  ];

  var FALLBACK_ICON_DATA = {
    antigravity: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><rect x="4" y="4" width="56" height="56" rx="15" fill="#101526" stroke="#6366F1" stroke-width="2.5"/><path d="M32 14L48 46H39.5L32 30.5L24.5 46H16L32 14Z" fill="#60A5FA"/><circle cx="32" cy="44" r="4.5" fill="#E0F2FE"/></svg>'),
    cherry: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><rect x="4" y="4" width="56" height="56" rx="15" fill="#1E1017" stroke="#FB7185" stroke-width="2"/><path d="M23 36C25 24 33 17 44 15C38 22 36 29 38 38" stroke="#4ADE80" stroke-width="3" stroke-linecap="round"/><circle cx="23" cy="41" r="9" fill="#F43F5E"/><circle cx="40" cy="43" r="9" fill="#E11D48"/></svg>'),
    codex: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><rect x="4" y="4" width="56" height="56" rx="15" fill="#0F171A" stroke="#34D399" stroke-width="2"/><circle cx="32" cy="32" r="14" stroke="#E2E8F0" stroke-width="3"/><path d="M25 28L30 32L25 36M33 36H40" stroke="#34D399" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'),
    dsh: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><rect x="4" y="4" width="56" height="56" rx="15" fill="#0E172A" stroke="#60A5FA" stroke-width="2"/><path d="M16 36C18 24 27 18 37 20C43 21 48 26 49 33C45 31 41 32 38 35C35 39 28 43 20 41C17 40 15.5 38.5 16 36Z" fill="#3B82F6"/></svg>'),
    'minimax-code': 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><rect x="4" y="4" width="56" height="56" rx="15" fill="#1C131C" stroke="#FB923C" stroke-width="2"/><path d="M16 42V22L27 34L37 22V42M43 25L49 32L43 39" stroke="#FB923C" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'),
    zcode: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><rect x="4" y="4" width="56" height="56" rx="15" fill="#131126" stroke="#A78BFA" stroke-width="2"/><path d="M19 20H45L20 44H45" stroke="#A78BFA" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'),
    kiro: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><rect x="4" y="4" width="56" height="56" rx="15" fill="#18122B" stroke="#C084FC" stroke-width="2"/><path d="M20 46V29C20 21 25.5 16 32 16C38.5 16 44 21 44 29V46L38 41.5L32 46L26 41.5L20 46Z" fill="#C084FC"/></svg>'),
    windsurf: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><rect x="4" y="4" width="56" height="56" rx="15" fill="#0D1E22" stroke="#2DD4BF" stroke-width="2"/><path d="M17 42C22 28 31 20 46 18C41 28 37 35 39 44C32 41 25 40 17 42Z" fill="#2DD4BF"/></svg>'),
    qoder: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><rect x="4" y="4" width="56" height="56" rx="15" fill="#101828" stroke="#38BDF8" stroke-width="2"/><circle cx="31" cy="31" r="12" stroke="#38BDF8" stroke-width="4"/><path d="M39 39L47 47" stroke="#818CF8" stroke-width="4.5" stroke-linecap="round"/></svg>'),
    opencode: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><rect x="4" y="4" width="56" height="56" rx="15" fill="#0F172A" stroke="#22D3EE" stroke-width="2"/><path d="M24 22L15 32L24 42M40 22L49 32L40 42M35 18L29 46" stroke="#22D3EE" stroke-width="3.5" stroke-linecap="round"/></svg>'),
    workbuddy: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><rect x="4" y="4" width="56" height="56" rx="15" fill="#0E1D1A" stroke="#34D399" stroke-width="2"/><path d="M16 22L23 42L32 26L41 42L48 22" stroke="#34D399" stroke-width="4" stroke-linecap="round"/></svg>'),
    t3code: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><rect x="4" y="4" width="56" height="56" rx="15" fill="#171226" stroke="#A78BFA" stroke-width="2"/><path d="M16 22H34M25 22V44M37 22H48L41 32H47" stroke="#A78BFA" stroke-width="3.8" stroke-linecap="round"/></svg>'),
    vscode: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><rect x="4" y="4" width="56" height="56" rx="15" fill="#0C192C" stroke="#3B82F6" stroke-width="2"/><path d="M44 16L22 36L16 32L44 48V16Z" fill="#3B82F6"/></svg>'),
  };

  var SKIN_MODE_CARDS = [
    { id: 'optical', name: '纯黑曜光学', desc: '光带、动效与桌宠' },
    { id: 'wallpaper', name: '纯梦境壁纸', desc: '壁纸与液态玻璃' },
    { id: 'hybrid', name: '自由混搭', desc: '自行选择功能模块' },
    { id: 'codex-minimal', name: 'Codex 极简昼夜纯净', desc: '浅色或炭灰，保留原生布局' },
    { id: 'rhine-lab', name: '莱茵生命终端', desc: '暖白暖炭纸感、档案图纸与开屏动效' },
  ];

  var MODE_PRESET_MODULES = {
    optical: { wallpaperLayer: false, glassLayer: false, opticalPalette: true, opticalFacet: true, rippleField: true, microMotion: true, pixelCompanion: true, telemetryCapsules: true, effortAndPicker: true, timelineAndBubbles: false, launchPanel: false, workbenchSuite: true },
    wallpaper: { wallpaperLayer: true, glassLayer: true, opticalPalette: true, opticalFacet: false, rippleField: false, microMotion: false, pixelCompanion: false, telemetryCapsules: true, effortAndPicker: true, timelineAndBubbles: false, launchPanel: false, workbenchSuite: true },
    hybrid: { wallpaperLayer: true, glassLayer: true, opticalPalette: true, opticalFacet: true, rippleField: false, microMotion: true, pixelCompanion: true, telemetryCapsules: true, effortAndPicker: true, timelineAndBubbles: true, launchPanel: true, workbenchSuite: true },
    'codex-minimal': { wallpaperLayer: false, glassLayer: false, opticalPalette: true, opticalFacet: false, rippleField: false, microMotion: false, pixelCompanion: false, telemetryCapsules: true, effortAndPicker: true, timelineAndBubbles: false, launchPanel: false, workbenchSuite: true },
    'rhine-lab': { wallpaperLayer: false, glassLayer: false, opticalPalette: true, opticalFacet: false, rippleField: false, microMotion: true, pixelCompanion: false, telemetryCapsules: true, effortAndPicker: true, timelineAndBubbles: false, launchPanel: false, workbenchSuite: true },
  };

  var DEFAULT_RHINE_UI = {
    enabled: false,
    accent: 'rhine',
    accentColor: '#e46f24',
    base: 'warm',
    uiDetails: true,
    chatBackground: 'grid',
    splashEnabled: false,
    splashStyle: 'rhine',
    rhineExit: 'random',
    rhineDuration: 4200,
    resumeEffect: 'off',
    sound: false,
    soundVolume: 0.45,
    identity: 'RHINE LAB',
    identityId: '0001',
    accessLevel: '3',
    rhineCode: 'RL-DS/5.0',
    rhineTitle: 'ANTIGRAVITY',
    rhineSubtitle: 'RHINE LAB EDITION · AGENTIC TERMINAL',
  };

  var RHINE_ACCENT_OPTIONS = [
    { id: 'rhine', name: '莱茵橙', dot: '#e46f24' },
    { id: 'life', name: '生命绿', dot: '#5f9420' },
    { id: 'ocean', name: '深海蓝', dot: '#2f6bd8' },
    { id: 'crimson', name: '绯红', dot: '#d63a4f' },
  ];

  var RHINE_BASE_OPTIONS = [
    { id: 'warm', name: '暖白 / 暖炭' },
    { id: 'neutral', name: '中性灰' },
    { id: 'official', name: '宿主原色' },
  ];

  var RHINE_BG_OPTIONS = [
    { id: 'grid', name: '档案图纸' },
    { id: 'diagonal', name: '对角板条' },
    { id: 'horizon', name: '地平线测绘' },
    { id: 'plain', name: '素净网格' },
    { id: 'random', name: '每次随机' },
    { id: 'off', name: '关闭' },
  ];

  var MODULE_LABELS = [
    { key: 'wallpaperLayer', name: '动态/静态壁纸' },
    { key: 'glassLayer', name: 'Liquid Glass 透光' },
    { key: 'opticalPalette', name: '黑曜/Codex 配色' },
    { key: 'opticalFacet', name: '300Hz 棱镜光带' },
    { key: 'rippleField', name: '地平线波纹光场' },
    { key: 'microMotion', name: '89款微交互与弹簧' },
    { key: 'pixelCompanion', name: '桌宠剧场/输入框宠' },
    { key: 'telemetryCapsules', name: '6×6 配额与底栏胶囊' },
    { key: 'effortAndPicker', name: '推理条与模型菜单' },
    { key: 'timelineAndBubbles', name: '对话时间轴与标色' },
    { key: 'launchPanel', name: '新对话启动面板' },
    { key: 'workbenchSuite', name: '工作台/汉化/守卫套件' },
  ];

  var COMPANION_OPTIONS = [
    { id: 'crab', name: '双宠经典' },
    { id: 'dual', name: '双猫小剧场' },
    { id: 'fox', name: '小赤狐 + 猫' },
    { id: 'panda', name: '小熊猫 + 猫' },
    { id: 'deepy', name: 'Deepy 蓝鲸' },
    { id: 'quad', name: '四宠同台' },
    { id: 'neko', name: '单宠小紫猫' },
  ];

  var RIM_TONE_OPTIONS = [
    { id: 'follow', name: '随配色光谱' },
    { id: 'cobalt', name: '极光钴蓝' },
    { id: 'iris', name: '鸢尾紫光' },
    { id: 'amber', name: '琥珀暖金' },
    { id: 'mono', name: '极简银辉' },
  ];

  var QUOTA_STYLES = [
    { id: 'segments', name: '分段格' },
    { id: 'bar', name: '细长条' },
    { id: 'rings', name: '双环' },
    { id: 'gauge', name: '仪表盘' },
    { id: 'dots', name: '点阵' },
    { id: 'compact', name: '极简' },
  ];
  var QUOTA_OTHER_STYLES = [
    { id: 'lines', name: '标签细线' },
    { id: 'text', name: '纯文字' },
    { id: 'segments', name: '迷你分段' },
    { id: 'rings', name: '迷你环' },
    { id: 'rows', name: '两行' },
    { id: 'hidden', name: '不显示' },
  ];
  var ORCHESTRATOR_3D_STYLES = [
    { id: 'chamber', name: '指挥舱' },
    { id: 'helix', name: '双螺旋' },
    { id: 'orbital', name: '轨道环' },
    { id: 'c-matrix', name: '晶格矩阵' },
    { id: 'c-louver', name: '百叶光栅' },
    { id: 'c-spark', name: '星火电弧' },
    { id: 'nebula', name: '星云流光' },
    { id: 'beam', name: '光束导轨' },
    { id: 'orb', name: '能量光球' },
  ];
  var MICRO_CAT_LABELS = {
    controls: '物理控件',
    loaders: '加载动效',
    gestures: '手势交互',
    visuals: '视觉特效',
    ambient: '氛围微动',
    'native-spring': '原生弹簧',
  };
  var LIVE_MICRO_INSTANCES = [];
  var LIVE_MICRO_IO = null;
  var LIVE_MICRO_MOUNT_RAF = 0;
  var LIVE_MICRO_HOLD_TIMER = 0;
  var LIVE_MICRO_MOUNT_HOLD_UNTIL = 0;
  var LIVE_MICRO_MOUNT_QUEUE = [];
  var LIVE_MICRO_SCROLL_TIMER = 0;
  var LIVE_MICRO_IS_SCROLLING = false;
  var LAST_BODY_SCROLL_MS = -1000;
  var LIVE_MICRO_SCROLL_END_CB = null;
  var LIVE_MICRO_SCHEDULE_DRAIN = null;
  var THUMB_IO = null;
  var THUMB_PUMP_TIMER = 0;
  var THUMB_SCROLL_END_CB = null;
  var DOWNSCALED_IMG_CACHE = new Map();
  var DOWNSCALED_PENDING = new Map();
  var MICRO_FILTER_CACHE = { grid: null, items: [], counterEl: null, filterBtns: [] };
  var ICON_TONE_CACHE = {};
  var LIVE_LG_STATE = {
    glassMaterial: 'liquid-glass',
    blur: 12,
    bend: 0.45,
    depth: 0.35,
    dispersion: 0.35,
    zoom: 1.0,
    rimShine: 0.72,
    cornerShape: 'squircle',
    pressStretch: 'normal',
    refraction: 'auto',
  };
  var LAST_COMMITTED_LG_JSON = '';
  var LG_SVG_CACHE = { feImageEl: null, elR: null, elG: null, elB: null, lastR: '', lastG: '', lastB: '', lastFieldSig: '' };
  var FONT_OPTS_CACHE = { key: '', norm: '', mono: '' };

  var BUILTIN_DYN = Array.isArray(window.__PRISM_DYNAMIC_THEMES__) ? window.__PRISM_DYNAMIC_THEMES__ : [];
  var MICRO_META = window.__PRISM_MICRO_CATALOG__ || { categories: [], slotNames: [], slotMeta: {}, items: [] };

  var state = {
    version: window.__PRISM_VERSION__ || '5.0.0',
    coexistMode: 'standalone',
    takeoverGuidance: null,
    activeTab: 'home', // 'home' | 'micro' | 'analytics' | 'apps'
    studioMode: 'prism', // 'prism' | 'dynamic' | 'classic'
    selectedAppId: 'antigravity',
    libSource: 'all',
    searchQuery: '',
    importUrlText: '',
    previewDynamicId: '',
    microFilterSource: 'all',
    microFilterCat: 'all',
    microSearch: '',
    microPreviewGlass: true,
    microButtonState: 'glass',
    analyticsRange: '14d',
    analyticsHeatView: '26w', // '26w' | '7x24'
    analyticsDateFilter: '',
    analyticsReqFilter: 'all', // 'all' | 'slow' | 'error'
    analyticsSearch: '',
    analyticsData: null,
    analyticsLoading: false,
    analyticsError: '',
    analyticsReqSeq: 0,
    analyticsRefreshTimer: 0,
    systemFonts: null,
    stateError: '',
    saveStatusByApp: {},
    apps: [],
    v5Store: { version: 5, global: {}, apps: {}, presets: [] },
    v4Store: { version: 4, global: {}, apps: {} },
    items: [],
    dynamicThemes: BUILTIN_DYN,
    excludedHostFeatures: [],
    dshPluginStatus: null,
    galleryItems: [],
    galleryLoading: false,
    galleryError: '',
    shortcutInfo: null,
    updaterStatus: null,
    toast: '',
    toastTimer: 0,
    advOpen: false,
    v5DrawerOpen: false,
    modulesOpen: false,
    showHelp: false,
    showUninstalled: true,
    showTakeoverSteps: false,
    draggingOver: false,
    presetExportJson: '',
  };

  function apiFetch(url, init) {
    if (window.sidecar && typeof window.sidecar.fetch === 'function') {
      return window.sidecar.fetch(url, init);
    }
    var opts = Object.assign({}, init || {});
    var headers = new Headers(opts.headers || {});
    try {
      var tok = new URLSearchParams(window.location.search).get('token') || (window.__SIDECAR_BOOT__ && window.__SIDECAR_BOOT__.token) || '';
      if (tok && !headers.has('X-Sidecar-Token')) headers.set('X-Sidecar-Token', tok);
    } catch (_) {}
    opts.headers = headers;
    return window.fetch(url, opts);
  }

  function apiJson(url, opts) {
    var init = Object.assign({}, opts || {});
    if (init.body && typeof init.body === 'object' && !(init.body instanceof ArrayBuffer) && !(init.body instanceof Blob)) {
      var h = new Headers(init.headers || {});
      if (!h.has('Content-Type')) h.set('Content-Type', 'application/json');
      init.headers = h;
      init.body = JSON.stringify(init.body);
    }
    return apiFetch(url, init).then(function (r) {
      return r.text().then(function (txt) {
        var data = {};
        try { data = txt ? JSON.parse(txt) : {}; } catch (_) {}
        if (!r.ok) {
          var err = new Error(data.error || ('请求失败 ' + r.status));
          err.status = r.status;
          throw err;
        }
        return data;
      });
    });
  }

  function showToast(msg) {
    state.toast = String(msg || '');
    clearTimeout(state.toastTimer);
    renderToastOnly();
    state.toastTimer = setTimeout(function () {
      state.toast = '';
      renderToastOnly();
    }, 3400);
  }

  function renderToastOnly() {
    var old = document.getElementById('ds-toast');
    if (!state.toast) {
      if (old) old.remove();
      return;
    }
    if (!old) {
      old = document.createElement('div');
      old.id = 'ds-toast';
      old.className = 'ds-toast';
      document.body.appendChild(old);
    }
    if (old.textContent !== state.toast) old.textContent = state.toast;
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function resolveDownscaledImage(rawUrl, targetWidth) {
    if (!rawUrl || rawUrl.indexOf('data:') === 0 || typeof createImageBitmap !== 'function') {
      return Promise.resolve(rawUrl);
    }
    var key = rawUrl + '|' + targetWidth;
    if (DOWNSCALED_IMG_CACHE.has(key)) {
      return Promise.resolve(DOWNSCALED_IMG_CACHE.get(key));
    }
    if (DOWNSCALED_PENDING.has(key)) {
      return DOWNSCALED_PENDING.get(key);
    }
    var isSameOrigin = rawUrl.charAt(0) === '/' || rawUrl.indexOf(window.location.origin) === 0;
    var req = isSameOrigin ? apiFetch(rawUrl) : window.fetch(rawUrl);
    var p = req.then(function (resp) {
      if (!resp || !resp.ok) throw new Error('fetch failed');
      return resp.blob();
    }).then(function (blob) {
      return createImageBitmap(blob, { resizeWidth: targetWidth, resizeQuality: 'medium' });
    }).then(function (bmp) {
      var w = bmp.width || targetWidth;
      var h = bmp.height || Math.round(targetWidth * 0.625);
      var canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      var ctx = canvas.getContext('2d');
      if (!ctx) {
        if (typeof bmp.close === 'function') bmp.close();
        return rawUrl;
      }
      ctx.drawImage(bmp, 0, 0, w, h);
      if (typeof bmp.close === 'function') bmp.close();
      return new Promise(function (resolve) {
        if (typeof canvas.toBlob !== 'function') { resolve(rawUrl); return; }
        canvas.toBlob(function (outBlob) {
          if (!outBlob) { resolve(rawUrl); return; }
          var objUrl = URL.createObjectURL(outBlob);
          if (DOWNSCALED_IMG_CACHE.size >= 100) {
            var oldest = DOWNSCALED_IMG_CACHE.keys().next().value;
            if (oldest) {
              var oldUrl = DOWNSCALED_IMG_CACHE.get(oldest);
              DOWNSCALED_IMG_CACHE.delete(oldest);
              if (oldUrl && String(oldUrl).indexOf('blob:') === 0) {
                try { URL.revokeObjectURL(oldUrl); } catch (_) {}
              }
            }
          }
          DOWNSCALED_IMG_CACHE.set(key, objUrl);
          resolve(objUrl);
        }, 'image/jpeg', 0.84);
      });
    }).catch(function () {
      return rawUrl;
    }).finally(function () {
      DOWNSCALED_PENDING.delete(key);
    });
    DOWNSCALED_PENDING.set(key, p);
    return p;
  }

  function thumbImgHtml(thumbUrl) {
    if (!thumbUrl) return '';
    if (thumbUrl.indexOf('data:') === 0) {
      return '<img src="' + esc(thumbUrl) + '" alt="" />';
    }
    var cached = DOWNSCALED_IMG_CACHE.get(thumbUrl + '|340');
    if (cached) {
      return '<img src="' + esc(cached) + '" alt="" />';
    }
    return '<img data-thumb-src="' + esc(thumbUrl) + '" alt="" />';
  }

  function appIconHtml(appId, imgClass) {
    var cls = imgClass || 'ds-app-icon-img';
    var fb = FALLBACK_ICON_DATA[appId] || FALLBACK_ICON_DATA.antigravity;
    return '<img class="' + cls + '" data-app-icon="' + esc(appId) + '" src="/api/apps/' + encodeURIComponent(appId) + '/icon" data-fallback-src="' + esc(fb) + '" alt="" />';
  }

  function detectAndApplyIconTone(img) {
    if (!img) return;
    var appId = img.getAttribute('data-app-icon') || '';
    var src = img.getAttribute('src') || img.src || '';
    if (src.indexOf('data:') === 0) {
      img.setAttribute('data-icon-tone', 'color');
      return;
    }
    if (appId && ICON_TONE_CACHE[appId]) {
      img.setAttribute('data-icon-tone', ICON_TONE_CACHE[appId]);
      return;
    }
    var tone = 'color';
    try {
      var w = 32;
      var h = 32;
      var canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      var ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (ctx) {
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        var data = ctx.getImageData(0, 0, w, h).data;
        var cornersTransparent =
          data[3] < 64 &&
          data[(w - 1) * 4 + 3] < 64 &&
          data[((h - 1) * w) * 4 + 3] < 64 &&
          data[((h - 1) * w + (w - 1)) * 4 + 3] < 64;
        var borderOpaqueCount = 0;
        var borderTotal = w * 2 + h * 2;
        if (cornersTransparent) {
          for (var x = 0; x < w; x += 1) {
            if (data[x * 4 + 3] >= 64) borderOpaqueCount += 1;
            if (data[((h - 1) * w + x) * 4 + 3] >= 64) borderOpaqueCount += 1;
          }
          for (var y = 0; y < h; y += 1) {
            if (data[(y * w) * 4 + 3] >= 64) borderOpaqueCount += 1;
            if (data[(y * w + w - 1) * 4 + 3] >= 64) borderOpaqueCount += 1;
          }
        }
        if (cornersTransparent && (borderOpaqueCount / borderTotal) < 0.35) {
          var total = w * h;
          var transparentCount = 0;
          var solidCount = 0;
          var lightMonoCount = 0;
          var darkMonoCount = 0;
          var minX = w;
          var maxX = -1;
          var minY = h;
          var maxY = -1;
          for (var py = 0; py < h; py += 1) {
            for (var px = 0; px < w; px += 1) {
              var off = (py * w + px) * 4;
              var r = data[off];
              var g = data[off + 1];
              var b = data[off + 2];
              var a = data[off + 3];
              if (a < 32) transparentCount += 1;
              if (a >= 160) {
                solidCount += 1;
                if (px < minX) minX = px;
                if (px > maxX) maxX = px;
                if (py < minY) minY = py;
                if (py > maxY) maxY = py;
                var maxC = Math.max(r, g, b);
                var minC = Math.min(r, g, b);
                if ((maxC - minC) <= 36) {
                  var lum = r * 0.299 + g * 0.587 + b * 0.114;
                  if (lum >= 200) lightMonoCount += 1;
                  else if (lum <= 64) darkMonoCount += 1;
                }
              }
            }
          }
          var transparentRatio = transparentCount / total;
          var solidRatio = solidCount / total;
          if (transparentRatio >= 0.24 && solidRatio <= 0.65 && solidCount > 0 && maxX >= minX && maxY >= minY) {
            var bboxTotal = (maxX - minX + 1) * (maxY - minY + 1);
            var bboxTransparent = 0;
            for (var by = minY; by <= maxY; by += 1) {
              for (var bx = minX; bx <= maxX; bx += 1) {
                if (data[(by * w + bx) * 4 + 3] < 32) bboxTransparent += 1;
              }
            }
            if ((bboxTransparent / bboxTotal) >= 0.14) {
              if ((lightMonoCount / solidCount) >= 0.85) tone = 'mono-light';
              else if ((darkMonoCount / solidCount) >= 0.85) tone = 'mono-dark';
            }
          }
        }
      }
    } catch (_) {
      tone = 'color';
    }
    if (appId) ICON_TONE_CACHE[appId] = tone;
    img.setAttribute('data-icon-tone', tone);
  }

  var CP = window.__PRISM_CONFIG_PATCH__ || null;

  function appNameById(id) {
    var found = (state.apps || []).find(function (a) { return a.id === id; });
    return found ? found.name : (id || '当前软件');
  }

  function currentApp() {
    return state.apps.find(function (a) { return a.id === state.selectedAppId; }) || state.apps[0] || { id: 'antigravity', name: 'Antigravity (反重力)', channel: 'exe', pluginConflicts: [], skinEnabled: true };
  }

  function currentConfig() {
    var store = state.v5Store && state.v5Store.global ? state.v5Store : state.v4Store;
    if (CP && typeof CP.resolveMergedAppConfig === 'function') {
      return CP.resolveMergedAppConfig(store || {}, state.selectedAppId);
    }
    var g = (store && store.global) || {};
    var appEntry = (store && store.apps && store.apps[state.selectedAppId]) || null;
    if (appEntry && !appEntry.inheritGlobal && appEntry.overrides) {
      return Object.assign({}, g, appEntry.overrides, { skinEnabled: appEntry.skinEnabled !== false });
    }
    return Object.assign({}, g, { skinEnabled: appEntry ? appEntry.skinEnabled !== false : true });
  }

  function activeWallpaperOf(cfg) {
    var wid = cfg && cfg.activeWallpaperId;
    if (wid) {
      var found = (state.items || []).find(function (it) { return it.id === wid; });
      if (found) return found;
    }
    return (state.items && state.items[0]) || null;
  }

  function findDynamicTheme(id) {
    return (BUILTIN_DYN || []).find(function (t) { return t.id === id; }) || null;
  }

  function matchedDynamicForItem(item) {
    if (!item) return null;
    return (BUILTIN_DYN || []).find(function (t) { return item.title === t.title; }) || null;
  }

  function schemeInfoOf(id) {
    return SCHEMES.find(function (s) { return s.id === id; }) || SCHEMES[0];
  }

  function filterCssOf(id) {
    var f = FILTERS.find(function (x) { return x.id === id; });
    return f ? f.css : '';
  }

  function buildDisplacementFieldUriClient(bend, depth, zoom) {
    var b = Math.max(0.05, Math.min(1.5, Math.abs(bend) + depth * 0.5));
    var offset = Math.round(Math.min(46, 12 + b * 24) * 10) / 10;
    var scaleTag = Math.round(zoom * 100) / 100;
    var neg = Number(bend) < 0;
    var xStart = neg ? '#008080' : '#ff8080';
    var xEnd = neg ? '#ff8080' : '#008080';
    var yStart = neg ? '#800080' : '#80ff80';
    var yEnd = neg ? '#80ff80' : '#800080';
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" data-zoom="' + scaleTag + '" data-sign="' + (neg ? -1 : 1) + '">' +
      '<defs>' +
      '<linearGradient id="gx" x1="0%" y1="0%" x2="100%" y2="0%">' +
      '<stop offset="0%" stop-color="' + xStart + '"/>' +
      '<stop offset="' + offset + '%" stop-color="#808080"/>' +
      '<stop offset="' + (100 - offset) + '%" stop-color="#808080"/>' +
      '<stop offset="100%" stop-color="' + xEnd + '"/>' +
      '</linearGradient>' +
      '<linearGradient id="gy" x1="0%" y1="0%" x2="0%" y2="100%">' +
      '<stop offset="0%" stop-color="' + yStart + '"/>' +
      '<stop offset="' + offset + '%" stop-color="#808080"/>' +
      '<stop offset="' + (100 - offset) + '%" stop-color="#808080"/>' +
      '<stop offset="100%" stop-color="' + yEnd + '"/>' +
      '</linearGradient>' +
      '</defs>' +
      '<rect width="200" height="200" fill="#808080"/>' +
      '<rect width="200" height="200" fill="url(#gx)" style="mix-blend-mode:screen"/>' +
      '<rect width="200" height="200" fill="url(#gy)" opacity="0.5"/>' +
      '</svg>';
    return {
      sig: (neg ? -1 : 1) + '|' + offset + '|' + scaleTag,
      uri: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg),
    };
  }

  function updateLiveLiquidGlassSvg(lg, opts) {
    var commitField = !opts || opts.commitField !== false;
    var bend = lg && lg.bend != null ? Number(lg.bend) : 0.45;
    var depth = lg && lg.depth != null ? Number(lg.depth) : 0.35;
    var disp = lg && lg.dispersion != null ? Number(lg.dispersion) : 0.35;
    var zoom = lg && lg.zoom != null ? Number(lg.zoom) : 1.0;
    var dir = bend < 0 ? -1 : 1;
    var zoomBoost = Math.min(10, Math.abs(zoom - 1) * 14);
    var mag = Math.max(1.5, Math.min(44, Math.abs(bend) * 26 + depth * 16 + zoomBoost));
    var baseScale = Number((dir * mag).toFixed(2));
    var dispDelta = Number(Math.max(0, Math.min(10, disp * 8)).toFixed(2));
    var rStr = String(Number((baseScale + dir * dispDelta).toFixed(2)));
    var gStr = String(baseScale);
    var bStr = String(Number((baseScale - dir * dispDelta).toFixed(2)));
    if (!LG_SVG_CACHE.elR || !LG_SVG_CACHE.elR.isConnected) {
      LG_SVG_CACHE.elR = document.getElementById('prism-liquid-glass-filter-r');
      LG_SVG_CACHE.elG = document.getElementById('prism-liquid-glass-filter-g');
      LG_SVG_CACHE.elB = document.getElementById('prism-liquid-glass-filter-b');
      LG_SVG_CACHE.feImageEl = document.querySelector('#prism-liquid-glass-filter feImage');
      if (LG_SVG_CACHE.feImageEl && !LG_SVG_CACHE.lastFieldSig && LG_SVG_CACHE.feImageEl.getAttribute('href')) {
        LG_SVG_CACHE.lastFieldSig = '1|27|1';
      }
    }
    if (LG_SVG_CACHE.elR && LG_SVG_CACHE.lastR !== rStr) {
      LG_SVG_CACHE.lastR = rStr;
      LG_SVG_CACHE.elR.setAttribute('scale', rStr);
    }
    if (LG_SVG_CACHE.elG && LG_SVG_CACHE.lastG !== gStr) {
      LG_SVG_CACHE.lastG = gStr;
      LG_SVG_CACHE.elG.setAttribute('scale', gStr);
    }
    if (LG_SVG_CACHE.elB && LG_SVG_CACHE.lastB !== bStr) {
      LG_SVG_CACHE.lastB = bStr;
      LG_SVG_CACHE.elB.setAttribute('scale', bStr);
    }
    if (commitField && LG_SVG_CACHE.feImageEl) {
      var b = Math.max(0.05, Math.min(1.5, Math.abs(bend) + depth * 0.5));
      var offset = Math.round(Math.min(46, 12 + b * 24) * 10) / 10;
      var scaleTag = Math.round(zoom * 100) / 100;
      var fieldSig = (bend < 0 ? -1 : 1) + '|' + offset + '|' + scaleTag;
      if (fieldSig !== LG_SVG_CACHE.lastFieldSig) {
        var built = buildDisplacementFieldUriClient(bend, depth, zoom);
        LG_SVG_CACHE.lastFieldSig = built.sig;
        LG_SVG_CACHE.feImageEl.setAttribute('href', built.uri);
      }
    }
  }

  function syncLiveLgToStore(nextLg) {
    if (!state.v5Store) state.v5Store = { version: 5, global: {}, apps: {} };
    if (!state.v5Store.global) state.v5Store.global = {};
    if (!state.v5Store.global.appearance) state.v5Store.global.appearance = {};
    state.v5Store.global.appearance.liquidGlass = Object.assign({}, nextLg);
  }

  function getEffectiveRhine(cfg) {
    var g = (state.v5Store && state.v5Store.global && state.v5Store.global.rhine) || {};
    var c = (cfg && cfg.rhine) || {};
    var merged = Object.assign({}, DEFAULT_RHINE_UI, g, c);
    if (CP && typeof CP.resolveExplicitRhineEnabled === 'function') {
      merged.enabled = CP.resolveExplicitRhineEnabled(cfg || {}, c);
    } else if (typeof c.enabled === 'boolean') {
      merged.enabled = c.enabled;
    } else if (typeof g.enabled === 'boolean') {
      merged.enabled = g.enabled;
    } else {
      merged.enabled = Boolean(cfg && cfg.skinMode === 'rhine-lab');
    }
    return merged;
  }

  var LAST_AMBIENT_SIG = '';
  var LAST_RHINE_SLOT_SIG = '';

  function applyAmbientAccent(cfg) {
    var s = schemeInfoOf(cfg && cfg.colorScheme);
    var root = document.documentElement;
    var isLightScheme = cfg && (
      cfg.themeMode === 'light' ||
      cfg.colorScheme === 'codex-pure-white' ||
      cfg.colorScheme === 'daylight-crystal' ||
      cfg.colorScheme === 'warm-alabaster' ||
      cfg.colorScheme === 'rhine-warm'
    );
    if (cfg && cfg.colorScheme === 'rhine-dark' && cfg.themeMode !== 'light') {
      isLightScheme = false;
    }
    var lg = (cfg && cfg.appearance && cfg.appearance.liquidGlass) || {};
    var nextLg = Object.assign({
      glassMaterial: 'liquid-glass',
      blur: 12,
      bend: 0.45,
      depth: 0.35,
      dispersion: 0.35,
      zoom: 1.0,
      rimShine: 0.72,
      cornerShape: 'squircle',
      pressStretch: 'normal',
      refraction: 'auto',
    }, lg);
    var nextLgJson = JSON.stringify(nextLg);
    var ambientSig = s.id + '|' + (isLightScheme ? '1' : '0') + '|' + nextLgJson;
    if (ambientSig === LAST_AMBIENT_SIG) return;
    LAST_AMBIENT_SIG = ambientSig;

    root.style.setProperty('--skin-accent', s.dot);
    root.style.setProperty('--skin-accent-2', s.accent2);
    root.setAttribute('data-prism-theme', isLightScheme ? 'light' : 'dark');
    LIVE_LG_STATE = nextLg;
    LAST_COMMITTED_LG_JSON = nextLgJson;
    root.style.setProperty('--lg-foreground', isLightScheme ? '#141820' : '#f2f5fa');
    root.style.setProperty('--lg-fill', isLightScheme ? 'rgba(255, 255, 255, 0.78)' : 'rgba(19, 24, 34, 0.72)');
    root.style.setProperty('--lg-glass', isLightScheme ? 'rgba(255, 255, 255, 0.72)' : (lg.tint || 'rgba(19, 24, 34, 0.72)'));
    root.style.setProperty('--lg-glass-clear', isLightScheme ? 'rgba(15, 23, 42, 0.06)' : 'rgba(22, 28, 40, 0.36)');
    root.style.setProperty('--lg-off', isLightScheme ? 'rgba(15, 23, 42, 0.14)' : 'rgba(255, 255, 255, 0.16)');
    root.style.setProperty('--lg-on', isLightScheme ? '#0969da' : '#58a6ff');
    root.style.setProperty('--lg-blur', (LIVE_LG_STATE.blur != null ? LIVE_LG_STATE.blur : 12) + 'px');
    root.style.setProperty('--lg-rim-shine', String(LIVE_LG_STATE.rimShine != null ? LIVE_LG_STATE.rimShine : 0.72));
    root.style.setProperty('--lg-corner-shape', String(LIVE_LG_STATE.cornerShape || 'squircle'));
    root.style.setProperty('--lg-press-stretch', LIVE_LG_STATE.pressStretch === 'none' ? '1' : '1.018');
    if (LIVE_LG_STATE.refraction === 'off' || LIVE_LG_STATE.glassMaterial === 'classic-frost') {
      root.setAttribute('data-prism-refraction', 'off');
    } else {
      root.setAttribute('data-prism-refraction', 'on');
    }
    updateLiveLiquidGlassSvg(LIVE_LG_STATE, { commitField: true });
  }

  function hasPluginConflict(app) {
    return Boolean(app && app.pluginConflicts && app.pluginConflicts.length > 0);
  }

  function isPeacefulYield(app, cfg) {
    return hasPluginConflict(app) && cfg && cfg.skinEnabled === false;
  }

  function dotClass(app) {
    var store = state.v5Store || state.v4Store;
    var appEntry = (store && store.apps && store.apps[app.id]) || null;
    var enabled = appEntry ? appEntry.skinEnabled !== false : (app.skinEnabled !== false);
    if (hasPluginConflict(app) && !enabled) return 'yielded';
    if (app.canary && app.canary.state === 'tripped') return 'warn';
    if (hasPluginConflict(app) && enabled) return 'warn';
    if (app.attached || app.skinActive) return 'active';
    if (app.running) return 'running';
    return '';
  }

  function appShortName(app) {
    if (!app) return '';
    if (app.id === 'dsh') return 'DSH NEXT';
    if (app.id === 'antigravity') return 'Antigravity';
    return app.name || app.id;
  }

  function appStatusText(app, compact) {
    var store = state.v5Store || state.v4Store;
    var appEntry = (store && store.apps && store.apps[app.id]) || null;
    var enabled = appEntry ? appEntry.skinEnabled !== false : (app.skinEnabled !== false);
    if (hasPluginConflict(app) && !enabled) return compact ? ('已避让 ' + app.pluginConflicts[0].name.split(' ')[0]) : ('已避让 ' + app.pluginConflicts[0].name);
    if (!enabled) return '已暂停';
    if (app.canary && app.canary.state === 'tripped') return '保护暂停';
    if (app.attached || app.skinActive) return '生效中';
    if (hasPluginConflict(app)) return '检测到插件共存';
    if (app.running) return '运行中';
    if (app.installed) return '未打开';
    return '未安装';
  }

  function statusPillClass(app) {
    var d = dotClass(app);
    if (d === 'active') return 'ok';
    if (d === 'warn') return 'warn';
    if (d === 'yielded') return 'yielded';
    return '';
  }

  function filteredLibrary() {
    var q = state.searchQuery.trim().toLowerCase();
    return (state.items || []).filter(function (it) {
      if (state.libSource === 'workshop' && it.source !== 'workshop') return false;
      if (state.libSource === 'local' && it.source === 'workshop') return false;
      if (q) {
        var hay = (String(it.title || '') + ' ' + String(it.id || '')).toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });
  }

  function loadState() {
    state.stateError = '';
    return apiJson('/api/state').then(function (data) {
      state.stateError = '';
      state.version = data.version || '5.0.0';
      state.coexistMode = data.coexistMode || 'standalone';
      state.takeoverGuidance = data.takeoverGuidance || null;
      state.apps = Array.isArray(data.apps) ? data.apps : [];
      state.v5Store = data.v5Store || state.v5Store;
      state.v4Store = data.v4Store || state.v4Store;
      state.items = Array.isArray(data.items) ? data.items : [];
      if (Array.isArray(data.excludedHostFeatures)) state.excludedHostFeatures = data.excludedHostFeatures;
      if (Array.isArray(data.dynamicThemes) && data.dynamicThemes.length && !BUILTIN_DYN.length) {
        state.dynamicThemes = data.dynamicThemes;
      }
      if (state.apps.length && !state.apps.some(function (a) { return a.id === state.selectedAppId; })) {
        state.selectedAppId = state.apps[0].id;
      }
      Object.keys(RHINE_DRAFT_BY_APP).forEach(function (aid) {
        var q = APP_PATCH_QUEUE[aid];
        var hasQueue = Boolean(q && (q.inFlight || q.pendingPatch || q.flushTimer));
        if (hasQueue) return;
        var draft = RHINE_DRAFT_BY_APP[aid];
        if (!draft || !Object.keys(draft).length) {
          delete RHINE_DRAFT_BY_APP[aid];
          return;
        }
        var store = state.v5Store && state.v5Store.global ? state.v5Store : state.v4Store;
        var eff = (CP && typeof CP.resolveMergedAppConfig === 'function')
          ? CP.resolveMergedAppConfig(store || {}, aid)
          : ((store && store.global) || {});
        var serverRhine = Object.assign({}, DEFAULT_RHINE_UI, (store && store.global && store.global.rhine) || {}, (eff && eff.rhine) || {});
        Object.keys(draft).forEach(function (k) {
          if (String(draft[k]) === String(serverRhine[k])) {
            delete draft[k];
          }
        });
        if (!Object.keys(draft).length) {
          delete RHINE_DRAFT_BY_APP[aid];
        }
      });
      syncQueuesFromLoadedStore();
      var appEl = document.getElementById('app');
      if (appEl) appEl.setAttribute('data-prism-ready', 'true');
      render();
      loadShortcutStatus();
      loadDshPluginStatus();
      loadFonts();
    }).catch(function (err) {
      var appEl = document.getElementById('app');
      if (appEl) appEl.setAttribute('data-prism-ready', 'true');
      state.stateError = (err && err.message) ? String(err.message) : String(err || '连接失败');
      showToast('连接管家失败：' + state.stateError);
      render();
    });
  }

  function loadAnalytics(rangeOverride, silent, forceRefresh) {
    var range = rangeOverride || state.analyticsRange || '14d';
    state.analyticsRange = range;
    state.analyticsError = '';
    var seq = (state.analyticsReqSeq || 0) + 1;
    state.analyticsReqSeq = seq;
    if (!silent && !state.analyticsData) {
      state.analyticsLoading = true;
      renderMainOnly({ preserveScroll: true });
    }
    clearTimeout(state.analyticsRefreshTimer);
    var url = '/api/analytics/usage?range=' + encodeURIComponent(range) + (forceRefresh ? '&refresh=1' : '');
    apiJson(url).then(function (res) {
      if (seq !== state.analyticsReqSeq || range !== state.analyticsRange) return;
      state.analyticsLoading = false;
      if (res && res.ok === false) {
        state.analyticsError = res.error || '用量数据读取失败';
        if (state.activeTab === 'analytics') renderMainOnly({ preserveScroll: true });
        return;
      }
      state.analyticsError = '';
      state.analyticsData = res && res.usage ? res.usage : null;
      if (state.activeTab === 'analytics') renderMainOnly({ preserveScroll: true });
      if (state.analyticsData && state.analyticsData.sourceStats && state.analyticsData.sourceStats.scanning) {
        state.analyticsRefreshTimer = setTimeout(function () {
          if (state.activeTab === 'analytics' && state.analyticsRange === range) {
            loadAnalytics(state.analyticsRange, true, false);
          }
        }, 2200);
      }
    }).catch(function (err) {
      if (seq !== state.analyticsReqSeq || range !== state.analyticsRange) return;
      state.analyticsLoading = false;
      state.analyticsError = (err && err.message) ? String(err.message) : '用量数据读取失败';
      if (state.activeTab === 'analytics') renderMainOnly({ preserveScroll: true });
    });
  }

  function loadFonts() {
    if (state.systemFonts) return;
    apiJson('/api/fonts').then(function (res) {
      if (res && res.ok) {
        state.systemFonts = res;
        FONT_OPTS_CACHE.key = '';
        if (state.activeTab === 'home' && state.v5DrawerOpen) renderMainOnly({ preserveScroll: true });
      }
    }).catch(function () {});
  }

  function loadUpdaterStatus() {
    apiJson('/api/updater/status').then(function (res) {
      state.updaterStatus = res;
      if (state.activeTab === 'apps') renderMainOnly({ preserveScroll: true });
    }).catch(function () {});
  }

  function loadDshPluginStatus() {
    if (state.selectedAppId !== 'dsh') return;
    apiJson('/api/apps/dsh/plugin/status').then(function (st) {
      state.dshPluginStatus = st;
      if (state.selectedAppId === 'dsh') renderMainOnly({ preserveScroll: true });
    }).catch(function () {});
  }

  function hasEffectiveWallpaper(cfg) {
    var items = Array.isArray(state.items) ? state.items : [];
    if (!items.length) return false;
    var wid = cfg && cfg.activeWallpaperId;
    var item = wid ? items.find(function (it) { return it.id === wid; }) : items[0];
    return Boolean(item && (item.mediaUrl || item.thumbUrl || item.webUrl || item.filePath || item.id));
  }

  function resolveUiComposition(cfg) {
    var mode = (cfg && MODE_PRESET_MODULES[cfg.skinMode]) ? cfg.skinMode : 'hybrid';
    var def = MODE_PRESET_MODULES[mode];
    var raw = (cfg && cfg.modules) || {};
    var requested = {};
    var eff = {};
    Object.keys(def).forEach(function (k) {
      var val = raw[k] != null ? Boolean(raw[k]) : Boolean(def[k]);
      requested[k] = val;
      eff[k] = val;
    });
    var locked = {};
    var paused = {};
    var notes = [];
    // Five starter modes are unshackled; enforce physical mutual exclusions and active-wallpaper readiness:
    if (!eff.wallpaperLayer && eff.glassLayer) {
      eff.glassLayer = false;
      locked.glassLayer = true;
      notes.push('未开启背景壁纸时液态玻璃无底图可透，已自动关闭以防界面闪烁。');
    } else if (eff.wallpaperLayer && eff.glassLayer && !hasEffectiveWallpaper(cfg)) {
      eff.glassLayer = false;
      paused.glassLayer = '已暂停，添加壁纸后恢复';
      notes.push('液态玻璃已暂停，添加壁纸后恢复（当前无有效底图，已保留你的勾选偏好）。');
    }
    var lg = (cfg && cfg.appearance && cfg.appearance.liquidGlass) || {};
    if (state.selectedAppId === 'dsh' && eff.glassLayer && lg.glassMaterial !== 'classic-frost' && lg.refraction !== 'off' && eff.rippleField) {
      eff.rippleField = false;
      locked.rippleField = true;
      notes.push('DSH 端启用 Liquid Glass 光学折射时，自动禁配全屏 RippleField 以保障核显帧率。');
    }
    return { skinMode: mode, requested: requested, effective: eff, locked: locked, paused: paused, notes: notes };
  }

  function renderFiveModePanel(app, cfg) {
    var comp = resolveUiComposition(cfg);
    var cardsHtml = SKIN_MODE_CARDS.map(function (m) {
      var act = comp.skinMode === m.id ? ' active' : '';
      return '<button class="ds-mode-card' + act + '" data-skin-mode="' + m.id + '">' +
        '<div class="ds-mode-card-head"><span>' + studioIcon(m.id) + ' ' + esc(m.name) + '</span>' + (act ? '<span class="ds-mode-active-tag">' + studioIcon('check') + '</span>' : '') + '</div>' +
        '<div class="ds-mode-card-desc">' + esc(m.desc) + '</div>' +
      '</button>';
    }).join('');

    var modsHtml = MODULE_LABELS.map(function (ml) {
      var isLocked = Boolean(comp.locked[ml.key]);
      var pauseNote = comp.paused[ml.key] || '';
      var checked = pauseNote ? Boolean(comp.requested[ml.key]) : Boolean(comp.effective[ml.key]);
      var suffix = isLocked ? '（锁定）' : (pauseNote ? ('（' + pauseNote + '）') : '');
      return '<div class="ds-mod-pill' + (isLocked ? ' locked' : '') + (pauseNote ? ' paused' : '') + '"' + (pauseNote ? ' data-module-paused="1"' : '') + '>' +
        '<span title="' + esc(ml.name + suffix) + '">' + esc(ml.name + suffix) + '</span>' +
        '<label class="ds-switch"><input type="checkbox" aria-label="' + esc(ml.name) + '" data-module-toggle="' + ml.key + '"' + (checked ? ' checked' : '') + (isLocked ? ' disabled' : '') + ' /><span class="ds-switch-track"></span></label>' +
      '</div>';
    }).join('');

    var petBarHtml = '';
    if (comp.effective.pixelCompanion || comp.effective.opticalFacet || comp.effective.rippleField) {
      var curMascot = (cfg.companions && cfg.companions.mascotSpec) || cfg.mascotSpec || 'crab';
      var curRim = cfg.rimTone || 'follow';
      var parts = [];
      if (comp.effective.pixelCompanion) {
        parts.push('<span class="ds-muted">桌宠阵容：</span>' + COMPANION_OPTIONS.map(function (o) {
          return '<button class="ds-chip' + (curMascot === o.id ? ' active' : '') + '" data-mascot-spec="' + o.id + '">' + esc(o.name) + '</button>';
        }).join(''));
      }
      if (comp.effective.opticalFacet) {
        parts.push('<span class="ds-muted" style="margin-left:6px">棱镜光带：</span>' + RIM_TONE_OPTIONS.map(function (r) {
          return '<button class="ds-chip' + (curRim === r.id ? ' active' : '') + '" data-rim-tone="' + r.id + '">' + esc(r.name) + '</button>';
        }).join(''));
      }
      if (parts.length) {
        petBarHtml = '<div class="ds-toolbar" style="flex-wrap:wrap;gap:6px">' + parts.join('') + '</div>';
      }
    }

    var notesHtml = comp.notes.length
      ? '<div class="ds-conflict-note">模块冲突：' + esc(comp.notes.join(' ')) + '</div>'
      : '';

    var dshBar = '';
    if (app && app.id === 'dsh') {
      var st = state.dshPluginStatus;
      var installed = Boolean(st && st.installed);
      var enabled = Boolean(st && st.enabled);
      dshBar = '<div class="ds-dsh-plugin-bar">' +
        '<div><b>DSH NEXT 本地插件：</b>' +
          (installed ? (enabled ? '已安装并开启（含 active-micro.js，默认礼让 dsh-quota-panel）' : '已安装但已暂停') : '未安装（安装后免 CDP 免重启热生效）') +
        '</div>' +
        '<div class="ds-toolbar" style="gap:6px">' +
          (!installed
            ? '<button class="ds-btn sm primary" data-dsh-plugin-action="install">授权安装原生插件</button>'
            : '<button class="ds-btn sm ' + (enabled ? '' : 'primary') + '" data-dsh-plugin-action="toggle">' + (enabled ? '暂停插件通道' : '开启插件通道') + '</button>' +
              '<button class="ds-btn sm danger" data-dsh-plugin-action="uninstall">卸载插件</button>') +
        '</div>' +
      '</div>';
    }

    var store = state.v5Store && state.v5Store.global ? state.v5Store : state.v4Store;
    var savedPill = (state.saveStatusByApp && app && state.saveStatusByApp[app.id]) || '已同步';
    var scopeBarHtml = '<div class="ds-scope-strip" id="ds-scope-strip">' +
      renderScopeStripInner(app, store, savedPill) +
    '</div>';

    return dshBar +
      '<div class="ds-mode-panel">' +
        '<div class="ds-sec-title" style="margin-bottom:0"><span>外观模式</span>' +
          '<div class="ds-toolbar" style="gap:6px">' +
            '<button class="ds-btn sm" data-action="export-preset">导出预设</button>' +
            '<button class="ds-btn sm" data-action="import-preset">导入预设</button>' +
          '</div>' +
        '</div>' +
        scopeBarHtml +
        '<div class="ds-mode-grid">' + cardsHtml + '</div>' +
        '<details class="ds-modules-details"' + (state.modulesOpen ? ' open' : '') + '>' +
          '<summary>功能模块<span class="ds-muted">已启用 ' +
            MODULE_LABELS.filter(function (m) { return comp.effective[m.key]; }).length + ' / ' + MODULE_LABELS.length +
          '</span>' + studioIcon('chevron') + '</summary>' +
          '<div class="ds-modules-grid">' + modsHtml + '</div>' + petBarHtml +
        '</details>' +
        notesHtml +
      '</div>';
  }

  function renderFontSelectOptions(fonts, selectedVal, monoPreferred) {
    var list = Array.isArray(fonts) ? fonts.slice() : [];
    if (monoPreferred) {
      list.sort(function (a, b) {
        var am = a.category === 'mono' ? 0 : 1;
        var bm = b.category === 'mono' ? 0 : 1;
        return am !== bm ? am - bm : String(a.family || '').localeCompare(String(b.family || ''));
      });
    }
    var cur = String(selectedVal || 'default');
    var seenCur = cur === 'default' || !cur;
    var html = '<option value="default"' + (cur === 'default' || !cur ? ' selected' : '') + '>跟随系统默认</option>';
    list.slice(0, 80).forEach(function (f) {
      var fam = String(f.family || '');
      if (!fam) return;
      if (fam === cur) seenCur = true;
      html += '<option value="' + esc(fam) + '"' + (fam === cur ? ' selected' : '') + '>' + esc(fam) + (f.category === 'mono' ? ' (等宽)' : '') + '</option>';
    });
    if (!seenCur && cur) {
      html += '<option value="' + esc(cur) + '" selected>' + esc(cur) + '</option>';
    }
    return html;
  }

  function renderLiquidGlassDrawerBody(cfg) {
    var lg = (cfg.appearance && cfg.appearance.liquidGlass) || {};
    var gMat = lg.glassMaterial || 'liquid-glass';
    var refract = lg.refraction || 'auto';
    var corner = lg.cornerShape || 'squircle';
    var stretch = lg.pressStretch || 'normal';
    var lgBlur = lg.blur != null ? Number(lg.blur) : 12;
    var lgBend = lg.bend != null ? Number(lg.bend) : 0.45;
    var lgDepth = lg.depth != null ? Number(lg.depth) : 0.35;
    var lgDisp = lg.dispersion != null ? Number(lg.dispersion) : 0.35;
    var lgZoom = lg.zoom != null ? Number(lg.zoom) : 1.0;
    var lgRim = lg.rimShine != null ? Number(lg.rimShine) : 0.72;
    var tel = cfg.telemetry || {};
    var ep = cfg.effortAndPicker || {};
    var lp = cfg.launchPanel || {};
    var comp = cfg.companions || {};
    var tl = cfg.timeline || {};
    var wb = cfg.workbench || {};
    var av = cfg.activityView || {};
    var fonts = (state.systemFonts && state.systemFonts.fonts) || [];
    var uiFontVal = cfg.uiFontCustom || cfg.uiFont || 'default';
    var chatFontVal = cfg.chatFontCustom || cfg.chatFont || 'default';
    var codeFontVal = cfg.codeFontCustom || cfg.codeFont || 'default';
    var pctOf = function (v, lo, hi) { return Math.max(0, Math.min(100, Math.round(((v - lo) / (hi - lo)) * 100))); };

    return '<div class="ds-v5-grid-2">' +
          '<div class="ds-v5-field">' +
            '<label><span>玻璃材质</span><button class="ds-btn sm ghost" data-action="reset-lg">恢复默认</button></label>' +
            '<div class="ds-seg-pill ds-lg-segment" data-skin="liquid-glass">' +
              '<button class="ds-seg-btn ds-lg-seg-item' + (gMat === 'classic-frost' ? ' active is-active' : '') + '" data-lg-prop="glassMaterial" data-lg-val="classic-frost">经典磨砂</button>' +
              '<button class="ds-seg-btn ds-lg-seg-item' + (gMat === 'liquid-glass' ? ' active is-active' : '') + '" data-lg-prop="glassMaterial" data-lg-val="liquid-glass">液态玻璃</button>' +
              '<button class="ds-seg-btn ds-lg-seg-item' + (gMat === 'clear-lens' ? ' active is-active' : '') + '" data-lg-prop="glassMaterial" data-lg-val="clear-lens">晶透透镜</button>' +
            '</div>' +
          '</div>' +
          '<div class="ds-v5-field">' +
            '<label><span>折射与外观</span><span class="ds-muted">' + (refract === 'auto' ? '吐字/滚屏自动降频' : refract === 'on' ? '始终开启折光' : '仅保留磨砂与亮边') + '</span></label>' +
            '<div class="ds-toolbar" style="gap:6px">' +
              '<button class="ds-chip' + (refract === 'auto' ? ' active' : '') + '" data-lg-prop="refraction" data-lg-val="auto">自动</button>' +
              '<button class="ds-chip' + (refract === 'on' ? ' active' : '') + '" data-lg-prop="refraction" data-lg-val="on">常开</button>' +
              '<button class="ds-chip' + (refract === 'off' ? ' active' : '') + '" data-lg-prop="refraction" data-lg-val="off">关闭折光</button>' +
              '<button class="ds-chip' + (corner === 'squircle' ? ' active' : '') + '" data-lg-prop="cornerShape" data-lg-val="' + (corner === 'squircle' ? 'round' : 'squircle') + '">' + (corner === 'squircle' ? '超椭圆圆角' : '标准圆角') + '</button>' +
              '<button class="ds-chip' + (stretch === 'normal' ? ' active' : '') + '" data-lg-prop="pressStretch" data-lg-val="' + (stretch === 'normal' ? 'none' : 'normal') + '">按压弹性: ' + (stretch === 'normal' ? '开' : '关') + '</button>' +
              '<button class="ds-chip' + (cfg.themeMode === 'light' ? ' active' : '') + '" data-action="toggle-light-dark">' + (cfg.themeMode === 'light' ? '浅色模式' : '深色模式') + '</button>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="ds-v5-grid-3">' +
          '<div class="ds-v5-field"><label><span>背景模糊</span><span class="ds-slider-val" id="val-lg-blur">' + lgBlur + 'px</span></label><input class="ds-range" type="range" min="0" max="48" step="1" value="' + lgBlur + '" style="--pct:' + pctOf(lgBlur, 0, 48) + '%" data-lg-range="blur" /></div>' +
          '<div class="ds-v5-field"><label><span>边缘折射</span><span class="ds-slider-val" id="val-lg-bend">' + lgBend.toFixed(2) + '</span></label><input class="ds-range" type="range" min="-1" max="1" step="0.05" value="' + lgBend + '" style="--pct:' + pctOf(lgBend, -1, 1) + '%" data-lg-range="bend" /></div>' +
          '<div class="ds-v5-field"><label><span>折射厚度</span><span class="ds-slider-val" id="val-lg-depth">' + lgDepth.toFixed(2) + '</span></label><input class="ds-range" type="range" min="0" max="1" step="0.05" value="' + lgDepth + '" style="--pct:' + pctOf(lgDepth, 0, 1) + '%" data-lg-range="depth" /></div>' +
          '<div class="ds-v5-field"><label><span>色散强度</span><span class="ds-slider-val" id="val-lg-dispersion">' + lgDisp.toFixed(2) + '</span></label><input class="ds-range" type="range" min="0" max="1" step="0.05" value="' + lgDisp + '" style="--pct:' + pctOf(lgDisp, 0, 1) + '%" data-lg-range="dispersion" /></div>' +
          '<div class="ds-v5-field"><label><span>放大倍率</span><span class="ds-slider-val" id="val-lg-zoom">' + lgZoom.toFixed(2) + '×</span></label><input class="ds-range" type="range" min="0.8" max="1.5" step="0.02" value="' + lgZoom + '" style="--pct:' + pctOf(lgZoom, 0.8, 1.5) + '%" data-lg-range="zoom" /></div>' +
          '<div class="ds-v5-field"><label><span>边缘高光</span><span class="ds-slider-val" id="val-lg-rimShine">' + Math.round(lgRim * 100) + '%</span></label><input class="ds-range" type="range" min="0" max="1" step="0.05" value="' + lgRim + '" style="--pct:' + pctOf(lgRim, 0, 1) + '%" data-lg-range="rimShine" /></div>' +
        '</div>' +

        '<div class="ds-v5-field">' +
          '<label><span>三区字体（已识别 ' + fonts.length + ' 款本机字体）</span><button class="ds-btn sm ghost" data-action="scan-fonts">重新扫描</button></label>' +
          '<div class="ds-v5-grid-3">' +
            '<div><div class="ds-muted" style="margin-bottom:4px">UI 菜单字体</div><select class="ds-select" style="width:100%" data-font-zone="ui">' + renderFontSelectOptions(fonts, uiFontVal, false) + '</select></div>' +
            '<div><div class="ds-muted" style="margin-bottom:4px">对话正文字体</div><select class="ds-select" style="width:100%" data-font-zone="chat">' + renderFontSelectOptions(fonts, chatFontVal, false) + '</select></div>' +
            '<div><div class="ds-muted" style="margin-bottom:4px">代码与对比字体（优先等宽）</div><select class="ds-select" style="width:100%" data-font-zone="code">' + renderFontSelectOptions(fonts, codeFontVal, true) + '</select></div>' +
          '</div>' +
          '<div class="ds-font-preview-strip">' +
            '<span style="font-family:' + (uiFontVal !== 'default' ? ('\'' + esc(uiFontVal) + '\',') : '') + 'inherit;font-weight:700">菜单预览：梦境换肤</span>' +
            '<span style="font-family:' + (chatFontVal !== 'default' ? ('\'' + esc(chatFontVal) + '\',') : '') + 'inherit;opacity:0.86">正文预览：清晰通透、久看不累。</span>' +
            '<code class="ds-font-preview-code" style="font-family:' + (codeFontVal !== 'default' ? ('\'' + esc(codeFontVal) + '\',') : '') + 'ui-monospace,monospace">const prism = 5.0; // 等宽代码</code>' +
          '</div>' +
        '</div>' +

        '<details class="ds-adv-sub">' +
          '<summary><span>更多低频项（汉化、配额条、推理条、启动卡与桌宠）</span>' + studioIcon('chevron') + '</summary>' +
          '<div class="ds-adv-sub-body">' +
        '<div class="ds-v5-grid-3">' +
          '<div class="ds-v5-field"><label><span>界面语言与中文汉化</span></label>' +
            '<div class="ds-toolbar" style="gap:6px">' +
              '<select class="ds-select" data-v5-select="language">' +
                '<option value="zh-CN"' + (cfg.language !== 'en' ? ' selected' : '') + '>面板: 简体中文</option>' +
                '<option value="en"' + (cfg.language === 'en' ? ' selected' : '') + '>面板: English</option>' +
              '</select>' +
              '<select class="ds-select" data-v5-select="settingsLanguage">' +
                '<option value="zh-CN"' + (cfg.settingsLanguage !== 'en' ? ' selected' : '') + '>设置: 简体中文</option>' +
                '<option value="en"' + (cfg.settingsLanguage === 'en' ? ' selected' : '') + '>设置: English</option>' +
              '</select>' +
            '</div>' +
            '<div class="ds-toolbar" style="gap:10px;margin-top:4px">' +
              '<select class="ds-select" data-v5-nested="workbench.hostLocalization">' +
                '<option value="auto"' + (!wb.hostLocalization || wb.hostLocalization === 'auto' ? ' selected' : '') + '>界面汉化: 自动</option>' +
                '<option value="on"' + (wb.hostLocalization === 'on' ? ' selected' : '') + '>界面汉化: 开启</option>' +
                '<option value="off"' + (wb.hostLocalization === 'off' ? ' selected' : '') + '>界面汉化: 英文原版</option>' +
              '</select>' +
              '<label class="ds-switch"><input type="checkbox" data-v5-check="workbench.nativeContextMenuI18n"' + (wb.nativeContextMenuI18n !== false ? ' checked' : '') + ' /><span class="ds-switch-track"></span><span>右键菜单汉化</span></label>' +
            '</div>' +
          '</div>' +
          '<div class="ds-v5-field"><label><span>效率套件与运行提醒</span></label>' +
            '<div class="ds-toolbar" style="gap:10px">' +
              '<label class="ds-switch"><input type="checkbox" data-v5-check="activityView.enabled"' + (av.enabled ? ' checked' : '') + ' /><span class="ds-switch-track"></span><span>活动视图 (Ctrl+Alt+U)</span></label>' +
              '<label class="ds-switch"><input type="checkbox" data-v5-check="workbench.promptSuggester"' + (wb.promptSuggester ? ' checked' : '') + ' /><span class="ds-switch-track"></span><span>下一句预测 (Tab)</span></label>' +
              '<label class="ds-switch"><input type="checkbox" data-v5-check="telemetry.showCacheWarnings"' + (tel.showCacheWarnings !== false ? ' checked' : '') + ' /><span class="ds-switch-track"></span><span>缓存过期提醒</span></label>' +
              '<label class="ds-switch"><input type="checkbox" data-v5-check="telemetry.showQueueWarnings"' + (tel.showQueueWarnings !== false ? ' checked' : '') + ' /><span class="ds-switch-track"></span><span>首字等待提醒</span></label>' +
              '<label class="ds-switch"><input type="checkbox" data-v5-check="telemetry.showRequestErrors"' + (tel.showRequestErrors !== false ? ' checked' : '') + ' /><span class="ds-switch-track"></span><span>请求报错提示</span></label>' +
            '</div>' +
          '</div>' +
          '<div class="ds-v5-field"><label><span>6×6 配额条样式组合</span></label>' +
            '<div class="ds-toolbar" style="gap:6px">' +
              '<select class="ds-select" data-v5-nested="telemetry.quotaStyle">' + QUOTA_STYLES.map(function (q) { return '<option value="' + q.id + '"' + ((tel.quotaStyle || 'segments') === q.id ? ' selected' : '') + '>当前池: ' + esc(q.name) + '</option>'; }).join('') + '</select>' +
              '<select class="ds-select" data-v5-nested="telemetry.quotaOtherStyle">' + QUOTA_OTHER_STYLES.map(function (q) { return '<option value="' + q.id + '"' + ((tel.quotaOtherStyle || 'lines') === q.id ? ' selected' : '') + '>其余池: ' + esc(q.name) + '</option>'; }).join('') + '</select>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="ds-v5-grid-3">' +
          '<div class="ds-v5-field"><label><span>9 套 3D 推理条与模型菜单</span></label>' +
            '<div class="ds-toolbar" style="gap:6px">' +
              '<select class="ds-select" data-v5-nested="effortAndPicker.orchestrator3dStyle">' + ORCHESTRATOR_3D_STYLES.map(function (s) { return '<option value="' + s.id + '"' + ((ep.orchestrator3dStyle || 'chamber') === s.id ? ' selected' : '') + '>推理条: ' + esc(s.name) + '</option>'; }).join('') + '</select>' +
              '<select class="ds-select" data-v5-nested="effortAndPicker.pickerProvider">' +
                '<option value="2d-periodic"' + (ep.pickerProvider === '2d-periodic' ? ' selected' : '') + '>2D 周期表菜单</option>' +
                '<option value="3d-periodic"' + (ep.pickerProvider === '3d-periodic' ? ' selected' : '') + '>3D 键盘菜单</option>' +
                '<option value="agy-menu"' + (ep.pickerProvider === 'agy-menu' ? ' selected' : '') + '>增强原生菜单</option>' +
                '<option value="hybrid"' + (!ep.pickerProvider || ep.pickerProvider === 'hybrid' ? ' selected' : '') + '>混合菜单</option>' +
              '</select>' +
            '</div>' +
          '</div>' +
          '<div class="ds-v5-field"><label><span>新对话启动面板与右侧时间轴</span></label>' +
            '<div class="ds-toolbar" style="gap:6px">' +
              '<select class="ds-select" data-v5-nested="launchPanel.provider">' +
                '<option value="home-studio"' + (lp.provider === 'home-studio' ? ' selected' : '') + '>精简数据面板</option>' +
                '<option value="agy-launch"' + (lp.provider === 'agy-launch' ? ' selected' : '') + '>图文壁纸启动卡</option>' +
                '<option value="off"' + (lp.provider === 'off' ? ' selected' : '') + '>关闭启动面板</option>' +
              '</select>' +
              '<label class="ds-switch"><input type="checkbox" data-v5-check="timeline.syncBubbleColors"' + (tl.syncBubbleColors !== false ? ' checked' : '') + ' /><span class="ds-switch-track"></span><span>气泡同步时间轴</span></label>' +
            '</div>' +
          '</div>' +
          '<div class="ds-v5-field"><label><span>桌宠生态与桌面浮宠</span></label>' +
            '<div class="ds-toolbar" style="gap:6px">' +
              '<select class="ds-select" data-v5-nested="companions.mode">' +
                '<option value="dual-theater"' + (!comp.mode || comp.mode === 'dual-theater' ? ' selected' : '') + '>双猫自主待机剧场</option>' +
                '<option value="input-pet"' + (comp.mode === 'input-pet' ? ' selected' : '') + '>自定义多态输入框宠</option>' +
                '<option value="off"' + (comp.mode === 'off' ? ' selected' : '') + '>关闭输入框宠</option>' +
              '</select>' +
              '<label class="ds-switch"><input type="checkbox" data-v5-check="companions.showDesktopPet"' + (comp.showDesktopPet ? ' checked' : '') + ' /><span class="ds-switch-track"></span><span>独立桌面浮宠</span></label>' +
            '</div>' +
          '</div>' +
          '<div class="ds-v5-field"><label><span>莱茵生命终端混搭（任意模式叠加）</span></label>' +
            '<div class="ds-toolbar" style="gap:8px;flex-wrap:wrap">' +
              '<label class="ds-switch"><input type="checkbox" data-rhine-check="enabled"' + (getEffectiveRhine(cfg).enabled ? ' checked' : '') + ' /><span class="ds-switch-track"></span><span>启用莱茵图纸与开屏/切回效果</span></label>' +
              '<button class="ds-btn sm" data-rhine-preview="run">试播开屏</button>' +
            '</div>' +
          '</div>' +
        '</div></div></details>';
  }

  var RHINE_DRAFT_BY_APP = {};
  var rhinePreviewKindState = 'splash-rhine';
  var LAST_SCOPE_STRIP_SIG = '';

  function clearRhineDraft(appId, submittedRhinePatch) {
    if (!appId) {
      RHINE_DRAFT_BY_APP = {};
      return;
    }
    var draft = RHINE_DRAFT_BY_APP[appId];
    if (!draft) return;
    if (!submittedRhinePatch || typeof submittedRhinePatch !== 'object') {
      delete RHINE_DRAFT_BY_APP[appId];
      return;
    }
    Object.keys(submittedRhinePatch).forEach(function (k) {
      if (Object.prototype.hasOwnProperty.call(draft, k) && String(draft[k]) === String(submittedRhinePatch[k])) {
        delete draft[k];
      }
    });
    if (!Object.keys(draft).length) {
      delete RHINE_DRAFT_BY_APP[appId];
    }
  }

  function renderScopeStripInner(app, store, pillText) {
    var curEntry = (store && store.apps && app && store.apps[app.id]) || null;
    var isFollowing = !curEntry || Boolean(curEntry.inheritGlobal);
    var hasSuspended = Boolean(isFollowing && curEntry && curEntry.overrides && Object.keys(curEntry.overrides).length > 0);
    LAST_SCOPE_STRIP_SIG = (app ? app.id : '') + '|' + (isFollowing ? '1' : '0') + '|' + (hasSuspended ? '1' : '0');
    return '<span class="ds-muted">正在编辑 <b>' + esc(app ? app.name : '') + '</b> · ' + (isFollowing ? '跟随全局默认' : '独立外观方案') + '</span>' +
      '<div class="ds-toolbar" style="gap:6px">' +
        (isFollowing
          ? (hasSuspended ? '<button class="ds-btn sm" data-action="restore-saved-overrides">恢复旧独立方案</button><button class="ds-btn sm ghost" data-action="clear-saved-overrides">清除旧方案</button>' : '')
          : '<button class="ds-btn sm" data-action="follow-global">改回跟随全局</button>') +
        '<span class="ds-save-badge" id="ds-save-status-pill" aria-live="polite">' + esc(pillText || '已同步') + '</span>' +
      '</div>';
  }

  function updateScopeStripInPlace() {
    var stripEl = document.getElementById('ds-scope-strip');
    if (!stripEl) return;
    var app = currentApp();
    var store = state.v5Store && state.v5Store.global ? state.v5Store : state.v4Store;
    var curEntry = (store && store.apps && app && store.apps[app.id]) || null;
    var isFollowing = !curEntry || Boolean(curEntry.inheritGlobal);
    var hasSuspended = Boolean(isFollowing && curEntry && curEntry.overrides && Object.keys(curEntry.overrides).length > 0);
    var nextSig = (app ? app.id : '') + '|' + (isFollowing ? '1' : '0') + '|' + (hasSuspended ? '1' : '0');
    if (nextSig === LAST_SCOPE_STRIP_SIG) return;
    var pillEl = document.getElementById('ds-save-status-pill');
    var curPillText = (pillEl && pillEl.textContent) || '已同步';
    stripEl.innerHTML = renderScopeStripInner(app, store, curPillText);
    bindEvents(stripEl, true);
  }

  function syncQueuesFromLoadedStore() {
    var appsMap = (state.v5Store && state.v5Store.apps) || {};
    Object.keys(APP_PATCH_QUEUE).forEach(function (aid) {
      var q = APP_PATCH_QUEUE[aid];
      if (!q || q.inFlight || q.pendingPatch) return;
      q.lastConfirmedEntry = cloneEntrySafe(appsMap[aid] || null);
      q.hasConfirmed = true;
      q.retryBatchCount = 0;
    });
  }

  function getRhineWithDraft(appId, cfg) {
    var base = getEffectiveRhine(cfg);
    var draft = RHINE_DRAFT_BY_APP[appId];
    return draft ? Object.assign({}, base, draft) : base;
  }

  function renderRhineLabPanel(app, cfg) {
    var appId = (app && app.id) || state.selectedAppId;
    var rh = getRhineWithDraft(appId, cfg);
    var isRhineMode = cfg && (cfg.skinMode === 'rhine-lab' || rh.enabled);
    if (!isRhineMode) return '';

    var accentHtml = RHINE_ACCENT_OPTIONS.map(function (o) {
      var act = rh.accent === o.id ? ' active' : '';
      return '<button class="ds-scheme-dot-btn' + act + '" data-rhine-prop="accent" data-rhine-val="' + o.id + '"><span class="ds-swatch" style="background:' + o.dot + '"></span>' + esc(o.name) + '</button>';
    }).join('');

    var baseHtml = RHINE_BASE_OPTIONS.map(function (o) {
      var act = rh.base === o.id ? ' active' : '';
      return '<button class="ds-chip' + act + '" data-rhine-prop="base" data-rhine-val="' + o.id + '">' + esc(o.name) + '</button>';
    }).join('');

    var bgHtml = RHINE_BG_OPTIONS.map(function (o) {
      var act = rh.chatBackground === o.id ? ' active' : '';
      return '<button class="ds-chip' + act + '" data-rhine-prop="chatBackground" data-rhine-val="' + o.id + '">' + esc(o.name) + '</button>';
    }).join('');

    var isWarmLight = cfg.colorScheme === 'rhine-warm' || (cfg.colorScheme !== 'rhine-dark' && document.documentElement.getAttribute('data-prism-theme') === 'light');

    return '<div class="ds-section ds-rhine-panel" id="ds-rhine-panel">' +
      '<div class="ds-sec-title" style="margin-bottom:6px">' +
        '<span style="display:inline-flex;align-items:center;gap:8px">' + studioIcon('rhine-lab') + '<span>莱茵生命 · Rhine Lab 主题与动效</span></span>' +
        '<div class="ds-toolbar" style="gap:6px">' +
          '<label class="ds-switch" title="开启或关闭莱茵视觉与档案图纸"><input type="checkbox" data-rhine-check="enabled"' + (rh.enabled ? ' checked' : '') + ' /><span class="ds-switch-track"></span><span id="ds-rhine-enabled-label">' + (rh.enabled ? '已启用' : '已关闭') + '</span></label>' +
          '<button class="ds-chip' + (isWarmLight ? ' active' : '') + '" data-scheme="rhine-warm">暖白纸感</button>' +
          '<button class="ds-chip' + (!isWarmLight ? ' active' : '') + '" data-scheme="rhine-dark">暖炭暗夜</button>' +
        '</div>' +
      '</div>' +
      '<div class="ds-rhine-rows">' +
        '<div class="ds-rhine-row"><span class="ds-muted">强调色</span><div class="ds-chips">' + accentHtml + '</div></div>' +
        '<div class="ds-rhine-row"><span class="ds-muted">底色调</span><div class="ds-chips">' + baseHtml + '</div></div>' +
        '<div class="ds-rhine-row"><span class="ds-muted">档案背景</span><div class="ds-chips">' + bgHtml + '</div></div>' +
      '</div>' +
      '<div class="ds-rhine-grid">' +
        '<div class="ds-v5-field"><label><span>启动开屏与退场</span></label>' +
          '<div class="ds-toolbar" style="gap:6px;flex-wrap:wrap">' +
            '<label class="ds-switch"><input type="checkbox" data-rhine-check="splashEnabled"' + (rh.splashEnabled ? ' checked' : '') + ' /><span class="ds-switch-track"></span><span>启动播放</span></label>' +
            '<select class="ds-select" data-rhine-select="splashStyle">' +
              '<option value="rhine"' + (rh.splashStyle !== 'access' ? ' selected' : '') + '>莱茵终端 (4.2s)</option>' +
              '<option value="access"' + (rh.splashStyle === 'access' ? ' selected' : '') + '>交互授权六幕</option>' +
            '</select>' +
            '<select class="ds-select" data-rhine-select="rhineExit">' +
              '<option value="random"' + (rh.rhineExit === 'random' ? ' selected' : '') + '>退场：随机</option>' +
              '<option value="doors"' + (rh.rhineExit === 'doors' ? ' selected' : '') + '>退场：舱门拉开</option>' +
              '<option value="decode"' + (rh.rhineExit === 'decode' ? ' selected' : '') + '>退场：代码消散</option>' +
              '<option value="glitch"' + (rh.rhineExit === 'glitch' ? ' selected' : '') + '>退场：故障撕裂</option>' +
              '<option value="iris"' + (rh.rhineExit === 'iris' ? ' selected' : '') + '>退场：六边形光圈</option>' +
            '</select>' +
          '</div>' +
        '</div>' +
        '<div class="ds-v5-field"><label><span>切回效果、界面细节与合成音效</span></label>' +
          '<div class="ds-toolbar" style="gap:6px;flex-wrap:wrap">' +
            '<select class="ds-select" data-rhine-select="resumeEffect">' +
              '<option value="off"' + (rh.resumeEffect === 'off' ? ' selected' : '') + '>切回效果：关闭</option>' +
              '<option value="scan"' + (rh.resumeEffect === 'scan' ? ' selected' : '') + '>链路扫描</option>' +
              '<option value="iris"' + (rh.resumeEffect === 'iris' ? ' selected' : '') + '>六边形光圈</option>' +
              '<option value="glitch"' + (rh.resumeEffect === 'glitch' ? ' selected' : '') + '>故障闪切</option>' +
              '<option value="rhine"' + (rh.resumeEffect === 'rhine' ? ' selected' : '') + '>莱茵开屏</option>' +
              '<option value="random"' + (rh.resumeEffect === 'random' ? ' selected' : '') + '>每次随机</option>' +
            '</select>' +
            '<label class="ds-switch"><input type="checkbox" data-rhine-check="uiDetails"' + (rh.uiDetails !== false ? ' checked' : '') + ' /><span class="ds-switch-track"></span><span>细节细线/水印</span></label>' +
            '<label class="ds-switch"><input type="checkbox" data-rhine-check="sound"' + (rh.sound ? ' checked' : '') + ' /><span class="ds-switch-track"></span><span>纯合成音效</span></label>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="ds-rhine-id-grid">' +
        '<label class="ds-rhine-mini-field"><span>机构身份</span><input class="ds-input" data-rhine-input="identity" value="' + esc(rh.identity) + '" placeholder="RHINE LAB" /></label>' +
        '<label class="ds-rhine-mini-field"><span>编号</span><input class="ds-input" data-rhine-input="identityId" value="' + esc(rh.identityId) + '" placeholder="0001" /></label>' +
        '<label class="ds-rhine-mini-field"><span>权限等级</span><input class="ds-input" data-rhine-input="accessLevel" value="' + esc(rh.accessLevel) + '" placeholder="3" /></label>' +
        '<label class="ds-rhine-mini-field"><span>终端代号</span><input class="ds-input" data-rhine-input="rhineCode" value="' + esc(rh.rhineCode) + '" placeholder="RL-DS/5.0" /></label>' +
      '</div>' +
      '<div class="ds-rhine-preview-bar">' +
        '<select class="ds-select" id="ds-rhine-preview-kind" aria-label="试播效果">' +
          '<option value="splash-rhine"' + (rhinePreviewKindState === 'splash-rhine' ? ' selected' : '') + '>试播莱茵开屏 (4.2s)</option>' +
          '<option value="splash-access"' + (rhinePreviewKindState === 'splash-access' ? ' selected' : '') + '>试播授权六幕</option>' +
          '<option value="resume-scan"' + (rhinePreviewKindState === 'resume-scan' ? ' selected' : '') + '>切回：链路扫描</option>' +
          '<option value="resume-iris"' + (rhinePreviewKindState === 'resume-iris' ? ' selected' : '') + '>切回：六边形光圈</option>' +
          '<option value="resume-glitch"' + (rhinePreviewKindState === 'resume-glitch' ? ' selected' : '') + '>切回：故障闪切</option>' +
        '</select>' +
        '<button type="button" class="ds-btn sm primary" data-rhine-preview="run">舞台试播</button>' +
        '<button type="button" class="ds-btn sm" data-rhine-preview="fullscreen">放大全屏</button>' +
        '<span class="ds-muted" id="ds-rhine-draft-state">点击画面或按 Esc 关闭</span>' +
      '</div>' +
    '</div>';
  }

  function renderLiquidGlassAndV5Panel(cfg) {
    return '<details class="prism-adv-drawer"' + (state.v5DrawerOpen ? ' open' : '') + '>' +
      '<summary><span>高级设置（全局默认）</span><span class="ds-muted">影响所有跟随全局的软件 · 玻璃、字体、工具与桌宠</span>' + studioIcon('chevron') + '</summary>' +
      '<div class="ds-adv-body"' + (state.v5DrawerOpen ? ' data-adv-hydrated="1"' : ' data-adv-hydrated="0"') + '>' +
        (state.v5DrawerOpen ? renderLiquidGlassDrawerBody(cfg) : '') +
      '</div>' +
    '</details>';
  }

  function disposeHomeThumbObserver() {
    if (THUMB_PUMP_TIMER) {
      clearTimeout(THUMB_PUMP_TIMER);
      THUMB_PUMP_TIMER = 0;
    }
    THUMB_SCROLL_END_CB = null;
    if (THUMB_IO) {
      try { THUMB_IO.disconnect(); } catch (_) {}
      THUMB_IO = null;
    }
  }

  function hydrateHomeMedia(root) {
    disposeHomeThumbObserver();
    if (!root || state.activeTab !== 'home') return;
    var stageBg = document.getElementById('ds-stage-bg');
    if (stageBg) {
      var rawStageUrl = stageBg.getAttribute('data-stage-raw-src');
      if (rawStageUrl) {
        resolveDownscaledImage(rawStageUrl, 840).then(function (scaledUrl) {
          var curBg = document.getElementById('ds-stage-bg');
          if (curBg && curBg.isConnected && curBg.getAttribute('data-stage-raw-src') === rawStageUrl && scaledUrl && scaledUrl !== rawStageUrl) {
            curBg.style.backgroundImage = "url('" + scaledUrl.replace(/'/g, '%27') + "')";
          }
        });
      }
    }
    var thumbImgs = root.querySelectorAll('img[data-thumb-src]');
    if (!thumbImgs.length) return;
    var thumbQueue = [];
    var thumbQueued = new WeakSet();
    var thumbPending = new Set();
    var thumbActive = 0;
    function pumpThumbs() {
      if (state.activeTab !== 'home') return;
      var now = performance.now();
      var waitMs = 120 - (now - LAST_BODY_SCROLL_MS);
      if (LIVE_MICRO_IS_SCROLLING || waitMs > 1) {
        if (thumbQueue.length && !THUMB_PUMP_TIMER) {
          THUMB_PUMP_TIMER = setTimeout(function () {
            THUMB_PUMP_TIMER = 0;
            pumpThumbs();
          }, Math.max(16, Math.ceil(waitMs)));
        }
        return;
      }
      while (thumbActive < 2 && thumbQueue.length) {
        var img = thumbQueue.shift();
        if (!img || !img.isConnected) continue;
        var rawUrl = img.getAttribute('data-thumb-src');
        if (!rawUrl || img.getAttribute('src')) continue;
        thumbActive += 1;
        (function (el, url) {
          resolveDownscaledImage(url, 340).then(function (scaledUrl) {
            if (el && el.isConnected && el.getAttribute('data-thumb-src') === url) {
              el.src = scaledUrl || url;
              el.removeAttribute('data-thumb-src');
            }
          }).finally(function () {
            thumbActive = Math.max(0, thumbActive - 1);
            pumpThumbs();
          });
        })(img, rawUrl);
      }
    }
    THUMB_SCROLL_END_CB = function () {
      if (thumbPending.size) {
        thumbPending.forEach(function (el) {
          if (el && el.isConnected && el.getAttribute('data-thumb-src') && !thumbQueued.has(el)) {
            thumbQueued.add(el);
            thumbQueue.push(el);
          }
        });
        thumbPending.clear();
      }
      pumpThumbs();
    };
    var bodyScrollEl = root.querySelector('.ds-body') || document.querySelector('.ds-body');
    if (typeof IntersectionObserver !== 'function') {
      for (var i = 0; i < thumbImgs.length; i += 1) {
        thumbQueued.add(thumbImgs[i]);
        thumbQueue.push(thumbImgs[i]);
      }
      pumpThumbs();
      return;
    }
    var thumbObserver = new IntersectionObserver(function (entries) {
      if (thumbObserver !== THUMB_IO) return;
      var scrollingNow = LIVE_MICRO_IS_SCROLLING || (performance.now() - LAST_BODY_SCROLL_MS) < 120;
      var added = false;
      for (var j = 0; j < entries.length; j += 1) {
        var ent = entries[j];
        if (!ent.isIntersecting) continue;
        var el = ent.target;
        if (!el.getAttribute('data-thumb-src')) continue;
        if (scrollingNow) {
          thumbPending.add(el);
        } else if (!thumbQueued.has(el)) {
          thumbQueued.add(el);
          thumbQueue.push(el);
          added = true;
        }
      }
      if (added) pumpThumbs();
    }, { root: bodyScrollEl || null, rootMargin: '160px 0px', threshold: 0.01 });
    THUMB_IO = thumbObserver;
    for (var k = 0; k < thumbImgs.length; k += 1) {
      thumbObserver.observe(thumbImgs[k]);
    }
  }

  function resetScrollState() {
    if (LIVE_MICRO_SCROLL_TIMER) {
      clearTimeout(LIVE_MICRO_SCROLL_TIMER);
      LIVE_MICRO_SCROLL_TIMER = 0;
    }
    LIVE_MICRO_IS_SCROLLING = false;
    LAST_BODY_SCROLL_MS = -1000;
    document.documentElement.classList.remove('ds-scrolling');
    var bodies = document.querySelectorAll('.ds-body.is-scrolling');
    for (var i = 0; i < bodies.length; i += 1) {
      bodies[i].classList.remove('is-scrolling');
    }
  }

  function bindBodyScrollListener(root) {
    resetScrollState();
    var bodyEl = (root && root.querySelector('.ds-body')) || document.querySelector('.ds-body');
    if (!bodyEl || bodyEl.__dsScrollBound) return;
    bodyEl.__dsScrollBound = true;
    bodyEl.addEventListener('scroll', function () {
      LAST_BODY_SCROLL_MS = performance.now();
      if (!LIVE_MICRO_IS_SCROLLING) {
        LIVE_MICRO_IS_SCROLLING = true;
        document.documentElement.classList.add('ds-scrolling');
        bodyEl.classList.add('is-scrolling');
      }
      if (LIVE_MICRO_SCROLL_TIMER) clearTimeout(LIVE_MICRO_SCROLL_TIMER);
      LIVE_MICRO_SCROLL_TIMER = setTimeout(function () {
        LIVE_MICRO_SCROLL_TIMER = 0;
        LIVE_MICRO_IS_SCROLLING = false;
        document.documentElement.classList.remove('ds-scrolling');
        bodyEl.classList.remove('is-scrolling');
        if (typeof LIVE_MICRO_SCROLL_END_CB === 'function') {
          LIVE_MICRO_SCROLL_END_CB();
        }
        if (typeof THUMB_SCROLL_END_CB === 'function') {
          THUMB_SCROLL_END_CB();
        }
      }, 110);
    }, { passive: true });
  }

  function disposeLiveMicroStages() {
    disposeHomeThumbObserver();
    if (LIVE_MICRO_MOUNT_RAF) {
      try { cancelAnimationFrame(LIVE_MICRO_MOUNT_RAF); } catch (_) {}
      LIVE_MICRO_MOUNT_RAF = 0;
    }
    if (LIVE_MICRO_HOLD_TIMER) {
      clearTimeout(LIVE_MICRO_HOLD_TIMER);
      LIVE_MICRO_HOLD_TIMER = 0;
    }
    LIVE_MICRO_MOUNT_HOLD_UNTIL = 0;
    LIVE_MICRO_SCROLL_END_CB = null;
    LIVE_MICRO_SCHEDULE_DRAIN = null;
    MICRO_FILTER_CACHE = { grid: null, items: [], counterEl: null, filterBtns: [] };
    resetScrollState();
    LIVE_MICRO_MOUNT_QUEUE.length = 0;
    while (LIVE_MICRO_INSTANCES.length) {
      var inst = LIVE_MICRO_INSTANCES.pop();
      try { if (inst && typeof inst.dispose === 'function') inst.dispose(); } catch (_) {}
    }
    if (LIVE_MICRO_IO) {
      try { LIVE_MICRO_IO.disconnect(); } catch (_) {}
      LIVE_MICRO_IO = null;
    }
  }

  function mountLiveMicroWorkshopStages(root, cfg) {
    disposeLiveMicroStages();
    if (!root || state.activeTab !== 'micro') return;
    var rt = window.__PRISM_MICRO_RUNTIME__;
    if (!rt || typeof rt.createInstance !== 'function') return;
    var micro = (cfg && cfg.microInteractions) || {};
    var wPrefs = micro.widgetPrefs || { size: 'md', color: 'auto', speed: 1.0 };
    var sizePx = wPrefs.size === 'sm' ? 28 : wPrefs.size === 'lg' ? 46 : 36;
    var speed = Number(wPrefs.speed || 1.0);
    var lgSkin = state.microPreviewGlass ? 'liquid-glass' : 'default';
    var itemsById = {};
    (MICRO_META.items || []).forEach(function (it) { itemsById[it.id] = it; });

    var mounted = new WeakSet();
    var queued = new WeakSet();
    var pendingIoStates = new Map();

    function mountStage(stageEl) {
      if (mounted.has(stageEl) || !stageEl.isConnected) return;
      var card = stageEl.parentNode;
      if (card && card.classList && card.classList.contains('is-hidden')) return;
      var id = stageEl.getAttribute('data-live-micro-id');
      var item = itemsById[id];
      if (!item) return;
      stageEl.innerHTML = '';
      try {
        var inst = rt.createInstance(item, stageEl, {
          skin: lgSkin,
          pressStretch: 'normal',
          buttonState: state.microButtonState,
          size: sizePx,
          speed: speed,
          value: 58,
          checked: true,
          active: false,
          label: item.nameZh,
          items: ['极简', '平衡', '通透'],
        });
        if (inst) LIVE_MICRO_INSTANCES.push(inst);
        mounted.add(stageEl);
      } catch (_) {
        stageEl.textContent = '预览暂不可用';
      }
    }

    function flushPendingIoStates() {
      if (!pendingIoStates.size) return;
      var visibleHead = [];
      var seenTail = [];
      pendingIoStates.forEach(function (st, el) {
        if (!el || !el.isConnected) return;
        el.classList.toggle('um-paused', !st.currentIntersecting);
        if (!mounted.has(el) && !queued.has(el) && (st.seenIntersecting || st.currentIntersecting)) {
          var cardEl = el.parentNode;
          if (cardEl && cardEl.classList && cardEl.classList.contains('is-hidden')) return;
          queued.add(el);
          if (st.currentIntersecting) visibleHead.push(el);
          else seenTail.push(el);
        }
      });
      pendingIoStates.clear();
      if (visibleHead.length) {
        LIVE_MICRO_MOUNT_QUEUE = visibleHead.concat(LIVE_MICRO_MOUNT_QUEUE);
      }
      for (var k = 0; k < seenTail.length; k += 1) {
        LIVE_MICRO_MOUNT_QUEUE.push(seenTail[k]);
      }
    }

    function drainMountQueue() {
      LIVE_MICRO_MOUNT_RAF = 0;
      var now = performance.now();
      if (state.activeTab !== 'micro' || LIVE_MICRO_IS_SCROLLING || (now - LAST_BODY_SCROLL_MS) < 120 || now < LIVE_MICRO_MOUNT_HOLD_UNTIL) {
        if (state.activeTab === 'micro' && (LIVE_MICRO_MOUNT_QUEUE.length || pendingIoStates.size) && !LIVE_MICRO_IS_SCROLLING) {
          scheduleDrain();
        }
        return;
      }
      flushPendingIoStates();
      var t0 = now;
      var count = 0;
      while (LIVE_MICRO_MOUNT_QUEUE.length && count < 1 && (performance.now() - t0) < 3) {
        var nextEl = LIVE_MICRO_MOUNT_QUEUE.shift();
        queued.delete(nextEl);
        if (!nextEl || !nextEl.isConnected || mounted.has(nextEl)) continue;
        var cardEl = nextEl.parentNode;
        if (cardEl && cardEl.classList && cardEl.classList.contains('is-hidden')) continue;
        var wasPaused = nextEl.classList.contains('um-paused');
        mountStage(nextEl);
        if (wasPaused) nextEl.classList.add('um-paused');
        count += 1;
      }
      if (LIVE_MICRO_MOUNT_QUEUE.length || pendingIoStates.size) {
        scheduleDrain();
      }
    }

    function scheduleDrain() {
      if (state.activeTab !== 'micro' || LIVE_MICRO_IS_SCROLLING) return;
      if (!LIVE_MICRO_MOUNT_QUEUE.length && !pendingIoStates.size) return;
      var now = performance.now();
      var scrollWaitMs = 120 - (now - LAST_BODY_SCROLL_MS);
      var holdWaitMs = LIVE_MICRO_MOUNT_HOLD_UNTIL - now;
      var waitMs = Math.max(scrollWaitMs, holdWaitMs);
      if (waitMs > 1) {
        if (!LIVE_MICRO_HOLD_TIMER) {
          LIVE_MICRO_HOLD_TIMER = setTimeout(function () {
            LIVE_MICRO_HOLD_TIMER = 0;
            scheduleDrain();
          }, Math.ceil(waitMs));
        }
        return;
      }
      flushPendingIoStates();
      if (!LIVE_MICRO_MOUNT_RAF && LIVE_MICRO_MOUNT_QUEUE.length) {
        LIVE_MICRO_MOUNT_RAF = requestAnimationFrame(drainMountQueue);
      }
    }

    LIVE_MICRO_SCHEDULE_DRAIN = scheduleDrain;
    LIVE_MICRO_SCROLL_END_CB = scheduleDrain;

    var bodyScrollEl = root.querySelector('.ds-body') || document.querySelector('.ds-body');
    var stages = root.querySelectorAll('.ds-micro-stage[data-live-micro-id]');
    if (typeof IntersectionObserver !== 'function') {
      stages.forEach(function (st) { LIVE_MICRO_MOUNT_QUEUE.push(st); });
      scheduleDrain();
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      if (observer !== LIVE_MICRO_IO) return;
      var now = performance.now();
      if (LIVE_MICRO_IS_SCROLLING || (now - LAST_BODY_SCROLL_MS) < 120 || now < LIVE_MICRO_MOUNT_HOLD_UNTIL) {
        for (var i = 0; i < entries.length; i += 1) {
          var ent = entries[i];
          var el = ent.target;
          var prev = pendingIoStates.get(el);
          pendingIoStates.set(el, {
            seenIntersecting: Boolean((prev && prev.seenIntersecting) || ent.isIntersecting),
            currentIntersecting: Boolean(ent.isIntersecting),
          });
        }
        if (!LIVE_MICRO_IS_SCROLLING) scheduleDrain();
        return;
      }
      var hasNew = false;
      for (var j = 0; j < entries.length; j += 1) {
        var entry = entries[j];
        var targetEl = entry.target;
        targetEl.classList.toggle('um-paused', !entry.isIntersecting);
        if (entry.isIntersecting && !mounted.has(targetEl) && !queued.has(targetEl)) {
          queued.add(targetEl);
          LIVE_MICRO_MOUNT_QUEUE.push(targetEl);
          hasNew = true;
        }
      }
      if (hasNew) scheduleDrain();
    }, { root: bodyScrollEl || null, rootMargin: '120px 0px', threshold: 0.01 });
    LIVE_MICRO_IO = observer;
    stages.forEach(function (stage) {
      stage.classList.add('um-paused');
      observer.observe(stage);
    });
  }

  function ensureMicroFilterCache(root) {
    if (MICRO_FILTER_CACHE.grid && MICRO_FILTER_CACHE.grid.isConnected) return MICRO_FILTER_CACHE;
    var scope = root || document;
    var grid = scope.querySelector('.ds-micro-grid');
    if (!grid) return null;
    var cards = grid.querySelectorAll('.ds-micro-card[data-micro-card]');
    var items = new Array(cards.length);
    for (var i = 0; i < cards.length; i += 1) {
      var c = cards[i];
      items[i] = {
        card: c,
        src: c.getAttribute('data-micro-src-val') || '',
        cat: c.getAttribute('data-micro-cat-val') || '',
        hay: c.getAttribute('data-micro-hay') || '',
        hidden: c.classList.contains('is-hidden'),
      };
    }
    var btnNodes = scope.querySelectorAll('[data-micro-filter]');
    var filterBtns = [];
    for (var j = 0; j < btnNodes.length; j += 1) {
      var b = btnNodes[j];
      var parts = String(b.getAttribute('data-micro-filter') || 'all:all').split(':');
      filterBtns.push({
        btn: b,
        src: parts[0] || 'all',
        cat: parts[1] || 'all',
        active: b.classList.contains('active'),
      });
    }
    MICRO_FILTER_CACHE = {
      grid: grid,
      items: items,
      counterEl: scope.querySelector('#ds-micro-count'),
      filterBtns: filterBtns,
    };
    return MICRO_FILTER_CACHE;
  }

  function applyMicroFilterInPlace(root) {
    var cache = ensureMicroFilterCache(root);
    if (!cache) return false;
    var q = state.microSearch.trim().toLowerCase();
    var srcFilter = state.microFilterSource;
    var catFilter = state.microFilterCat;
    var items = cache.items;
    var shown = 0;
    LIVE_MICRO_MOUNT_HOLD_UNTIL = performance.now() + 80;
    if (LIVE_MICRO_HOLD_TIMER) {
      clearTimeout(LIVE_MICRO_HOLD_TIMER);
      LIVE_MICRO_HOLD_TIMER = 0;
    }
    if (LIVE_MICRO_MOUNT_RAF) {
      try { cancelAnimationFrame(LIVE_MICRO_MOUNT_RAF); } catch (_) {}
      LIVE_MICRO_MOUNT_RAF = 0;
    }
    for (var i = 0; i < items.length; i += 1) {
      var it = items[i];
      var ok = (srcFilter === 'all' || it.src === srcFilter) &&
        (catFilter === 'all' || it.cat === catFilter) &&
        (!q || it.hay.indexOf(q) >= 0);
      var nextHidden = !ok;
      if (it.hidden !== nextHidden) {
        it.hidden = nextHidden;
        it.card.classList.toggle('is-hidden', nextHidden);
      }
      if (ok) shown += 1;
    }
    if (cache.counterEl) cache.counterEl.textContent = '显示 ' + shown + ' / ' + items.length;
    var btns = cache.filterBtns;
    for (var j = 0; j < btns.length; j += 1) {
      var fb = btns[j];
      var isAct = fb.src === srcFilter && fb.cat === catFilter;
      if (fb.active !== isAct) {
        fb.active = isAct;
        fb.btn.classList.toggle('active', isAct);
      }
    }
    if (typeof LIVE_MICRO_SCHEDULE_DRAIN === 'function' && LIVE_MICRO_MOUNT_QUEUE.length) {
      LIVE_MICRO_SCHEDULE_DRAIN();
    }
    return true;
  }

  function renderMicroWorkshopTab(cfg) {
    var micro = cfg.microInteractions || {};
    var slots = micro.microSlots || {};
    var cats = micro.categories || {};
    var disabled = Array.isArray(micro.disabledIds) ? micro.disabledIds : [];
    var widgets = Array.isArray(micro.activeWidgets) ? micro.activeWidgets : [];
    var wPrefs = micro.widgetPrefs || { size: 'md', color: 'auto', speed: 1.0 };
    var wSpeed = Number(wPrefs.speed || 1.0);

    var allItems = Array.isArray(MICRO_META.items) ? MICRO_META.items : [];
    var q = state.microSearch.trim().toLowerCase();
    var filtered = allItems.filter(function (it) {
      if (state.microFilterSource !== 'all' && it.source !== state.microFilterSource) return false;
      if (state.microFilterCat !== 'all' && it.category !== state.microFilterCat) return false;
      if (q) {
        var hay = (it.id + ' ' + it.nameZh + ' ' + it.nameEn + ' ' + it.summaryZh).toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });

    var slotCards = (MICRO_META.slotNames || []).map(function (slotKey) {
      var meta = (MICRO_META.slotMeta && MICRO_META.slotMeta[slotKey]) || { labelZh: slotKey };
      var curId = slots[slotKey] || '';
      var exact = allItems.filter(function (it) { return it.slot === slotKey; });
      var extras = allItems.filter(function (it) { return it.slot !== slotKey && it.category === 'controls'; }).slice(0, 8);
      var options = exact.concat(extras);
      var curObj = allItems.find(function (x) { return x.id === curId; });
      return '<div class="ds-v5-field">' +
        '<label><span>' + esc(meta.labelZh) + '</span><span class="ds-muted">' + esc(curObj ? curObj.nameZh : curId) + '</span></label>' +
        '<select class="ds-select" data-micro-slot="' + esc(slotKey) + '">' +
          options.map(function (o) {
            return '<option value="' + esc(o.id) + '"' + (o.id === curId ? ' selected' : '') + '>' + esc(o.nameZh) + ' · ' + (o.source === 'native-spring' ? '弹簧' : '物理') + '</option>';
          }).join('') +
        '</select>' +
      '</div>';
    }).join('');

    var lgSkin = state.microPreviewGlass ? 'liquid-glass' : 'default';
    var demoPlayground = '<div class="ds-section">' +
      '<div class="ds-sec-title"><span>控件预览</span>' +
        '<div class="ds-toolbar" style="gap:6px">' +
          '<button class="ds-chip' + (state.microPreviewGlass ? ' active' : '') + '" data-action="toggle-micro-lg">液态玻璃皮肤: ' + (state.microPreviewGlass ? '开' : '关') + '</button>' +
          '<select class="ds-select" id="ds-micro-btn-state" aria-label="按钮状态">' +
            '<option value="glass"' + (state.microButtonState === 'glass' ? ' selected' : '') + '>玻璃态</option>' +
            '<option value="filled"' + (state.microButtonState === 'filled' ? ' selected' : '') + '>主操作填充</option>' +
            '<option value="destructive"' + (state.microButtonState === 'destructive' ? ' selected' : '') + '>危险警示态</option>' +
            '<option value="loading"' + (state.microButtonState === 'loading' ? ' selected' : '') + '>加载忙碌态</option>' +
          '</select>' +
        '</div>' +
      '</div>' +
      '<div class="ds-toolbar" style="gap:14px;padding:6px 0">' +
        '<button type="button" class="ds-lg-switch is-on" role="switch" aria-label="试用开关" aria-checked="true" data-skin="' + lgSkin + '" data-press-stretch="normal" onclick="var c=this.getAttribute(\'aria-checked\')===\'true\';this.setAttribute(\'aria-checked\',c?\'false\':\'true\');this.classList.toggle(\'is-on\',!c);"><span class="ds-lg-thumb"></span></button>' +
        '<div class="ds-lg-segment" data-skin="' + lgSkin + '" data-press-stretch="normal">' +
          '<button type="button" class="ds-lg-seg-item is-active" onclick="Array.from(this.parentNode.children).forEach(function(b){b.classList.remove(\'is-active\')});this.classList.add(\'is-active\')">极简</button>' +
          '<button type="button" class="ds-lg-seg-item" onclick="Array.from(this.parentNode.children).forEach(function(b){b.classList.remove(\'is-active\')});this.classList.add(\'is-active\')">平衡</button>' +
          '<button type="button" class="ds-lg-seg-item" onclick="Array.from(this.parentNode.children).forEach(function(b){b.classList.remove(\'is-active\')});this.classList.add(\'is-active\')">晶透</button>' +
        '</div>' +
        '<button type="button" class="ds-lg-btn" data-skin="' + lgSkin + '" data-variant="' + esc(state.microButtonState) + '" data-press-stretch="normal"' + (state.microButtonState === 'loading' ? ' data-loading="true"' : '') + (state.microButtonState === 'destructive' ? ' data-destructive="true"' : '') + '>按住感受液态拉伸</button>' +
      '</div>' +
    '</div>';

    var visibleCount = 0;
    var cardsHtml = allItems.map(function (it) {
      var isOff = disabled.indexOf(it.id) >= 0;
      var isWidget = widgets.indexOf(it.id) >= 0;
      var slotLabel = (MICRO_META.slotMeta && MICRO_META.slotMeta[it.slot] && MICRO_META.slotMeta[it.slot].labelZh) || it.slot;
      var hay = (it.id + ' ' + it.nameZh + ' ' + it.nameEn + ' ' + it.summaryZh).toLowerCase();
      var match = true;
      if (state.microFilterSource !== 'all' && it.source !== state.microFilterSource) match = false;
      if (match && state.microFilterCat !== 'all' && it.category !== state.microFilterCat) match = false;
      if (match && q && hay.indexOf(q) < 0) match = false;
      if (match) visibleCount += 1;
      return '<div class="ds-micro-card' + (isOff ? ' is-disabled' : '') + (match ? '' : ' is-hidden') + '" data-micro-card="' + esc(it.id) + '" data-micro-src-val="' + esc(it.source) + '" data-micro-cat-val="' + esc(it.category) + '" data-micro-hay="' + esc(hay) + '">' +
        '<div class="ds-micro-head"><span class="ds-micro-title">' + esc(it.nameZh) + '</span><span class="ds-micro-badge' + (it.source === 'native-spring' ? ' rb' : '') + '">' + (it.source === 'native-spring' ? '原生弹簧' : (it.category === 'loaders' ? '加载动效' : '物理交互')) + '</span></div>' +
        '<div class="ds-micro-stage" data-live-micro-id="' + esc(it.id) + '"><span class="ds-micro-placeholder">' + esc(it.nameZh) + '</span></div>' +
        '<div class="ds-muted ds-micro-desc">' + esc(it.summaryZh) + '</div>' +
        '<div class="ds-toolbar" style="justify-content:space-between;margin-top:auto">' +
          '<button class="ds-chip ds-micro-toggle-btn' + (isOff ? '' : ' is-on') + '" data-toggle-micro-id="' + esc(it.id) + '"><i class="ds-state-dot"></i>' + (isOff ? '已禁用' : '已启用') + '</button>' +
          (it.widgetCapable ? '<button class="ds-chip' + (isWidget ? ' active' : '') + '" data-toggle-widget="' + esc(it.id) + '">' + (isWidget ? '已固定' : '挂到角落') + '</button>' : '<span class="ds-muted">' + esc(slotLabel) + '</span>') +
        '</div>' +
      '</div>';
    }).join('');

    return demoPlayground +
      '<div class="ds-section">' +
        '<div class="ds-sec-title"><span>控件动效</span><span class="ds-muted">已收录 ' + allItems.length + ' 款（54 + 35）</span></div>' +
        '<div class="ds-slot-grid">' + slotCards + '</div>' +
        '<div class="ds-toolbar" style="padding-top:8px;gap:8px">' +
          '<span class="ds-muted">分类开关：</span>' +
          (MICRO_META.categories || []).map(function (c) {
            var on = cats[c] !== false;
            return '<button class="ds-chip' + (on ? ' active' : '') + '" data-toggle-micro-cat="' + esc(c) + '">' + esc(MICRO_CAT_LABELS[c] || c) + ': ' + (on ? '开' : '关') + '</button>';
          }).join('') +
          '<span class="ds-muted" style="margin-left:6px">挂件尺寸：</span>' +
          [{ id: 'sm', lbl: '小' }, { id: 'md', lbl: '中' }, { id: 'lg', lbl: '大' }].map(function (sz) {
            return '<button class="ds-chip' + ((wPrefs.size || 'md') === sz.id ? ' active' : '') + '" data-widget-size="' + sz.id + '">' + sz.lbl + '</button>';
          }).join('') +
          '<span class="ds-muted" style="margin-left:6px">动效速率：<b id="val-widget-speed">' + wSpeed.toFixed(1) + '×</b></span>' +
          '<input class="ds-range" type="range" aria-label="动效速率" min="0.5" max="2.0" step="0.1" value="' + wSpeed + '" style="width:96px;--pct:' + Math.round(((wSpeed - 0.5) / 1.5) * 100) + '%" data-widget-speed />' +
        '</div>' +
      '</div>' +
      '<div class="ds-section">' +
        '<div class="ds-sec-title"><span>试用微交互</span><span class="ds-muted" id="ds-micro-count">显示 ' + visibleCount + ' / ' + allItems.length + '</span></div>' +
        '<div class="ds-toolbar" style="gap:6px">' +
          '<button class="ds-chip' + (state.microFilterSource === 'all' && state.microFilterCat === 'all' ? ' active' : '') + '" data-micro-filter="all:all">全部 (' + allItems.length + ')</button>' +
          '<button class="ds-chip' + (state.microFilterCat === 'controls' ? ' active' : '') + '" data-micro-filter="ui-moments:controls">物理控件 (36)</button>' +
          '<button class="ds-chip' + (state.microFilterCat === 'loaders' ? ' active' : '') + '" data-micro-filter="ui-moments:loaders">加载动效 (18)</button>' +
          '<button class="ds-chip' + (state.microFilterSource === 'native-spring' ? ' active' : '') + '" data-micro-filter="native-spring:all">原生弹簧 (35)</button>' +
          '<input class="ds-input" id="ds-micro-search" placeholder="搜索微交互" value="' + esc(state.microSearch) + '" />' +
        '</div>' +
        '<div class="ds-micro-grid">' + cardsHtml + '</div>' +
      '</div>';
  }

  function fmtCompactTokens(n) {
    var num = Number(n || 0);
    if (num >= 1e8) return (num / 1e8).toFixed(2) + ' 亿';
    if (num >= 1e4) return (num / 1e4).toFixed(1) + ' 万';
    return num.toLocaleString('en-US');
  }

  function buildDonutSvg(familyTotals, totalTokens, isWaitingData) {
    var segs = [
      { key: 'gemini', color: 'var(--series-gemini)', val: Number((familyTotals && familyTotals.gemini) || 0) },
      { key: 'claude', color: 'var(--series-claude)', val: Number((familyTotals && familyTotals.claude) || 0) },
      { key: 'gpt', color: 'var(--series-gpt)', val: Number((familyTotals && familyTotals.gpt) || 0) },
      { key: 'other', color: 'var(--series-other)', val: Number((familyTotals && familyTotals.other) || 0) },
    ];
    var r = 38;
    var c = 2 * Math.PI * r;
    var offset = 0;
    var arcs = '';
    if (totalTokens > 0 && !isWaitingData) {
      segs.forEach(function (s) {
        if (s.val <= 0) return;
        var len = (s.val / totalTokens) * c;
        arcs += '<circle cx="52" cy="52" r="' + r + '" fill="none" stroke="' + s.color + '" stroke-width="11" stroke-dasharray="' + len.toFixed(2) + ' ' + c.toFixed(2) + '" stroke-dashoffset="' + (-offset).toFixed(2) + '" transform="rotate(-90 52 52)"/>';
        offset += len;
      });
    }
    var centerText = isWaitingData ? '等待中' : fmtCompactTokens(totalTokens);
    var subText = isWaitingData ? '写入中' : '182天合计';
    return '<svg class="ds-donut-svg" viewBox="0 0 104 104" aria-hidden="true">' +
      '<circle cx="52" cy="52" r="' + r + '" fill="none" stroke="rgba(148,163,184,0.16)" stroke-width="11"/>' +
      arcs +
      '<text x="52" y="49" text-anchor="middle" fill="currentColor" font-size="11.5" font-weight="800">' + esc(centerText) + '</text>' +
      '<text x="52" y="63" text-anchor="middle" fill="currentColor" opacity="0.58" font-size="9">' + esc(subText) + '</text>' +
    '</svg>';
  }

  function renderAnalyticsTab(cfg) {
    var u = state.analyticsData || {
      historyDays: 182,
      totalTokens: 0,
      todayTokens: 0,
      weekTokens: 0,
      totalCalls: 0,
      errorCalls: 0,
      slowCalls: 0,
      cacheHitRate: 0,
      avgSpeedTps: 0,
      avgTtftSec: 0,
      compactionCount: 0,
      bookMetaphor: {
        metaphorLabel: state.analyticsError
          ? ('加载失败：' + state.analyticsError)
          : (state.analyticsLoading ? '正在安全只读扫描本机对话库…' : '暂无本地对话 Token 记录'),
      },
      stackedSeries: [],
      heatmap26w: [],
      hourly7x24: { max: 0, matrix: [] },
      topModels: [],
      recentRequests: [],
      sourceStats: { totalDbs: 0, parsedDbs: 0, cachedDbs: 0, scanning: false, scanMs: 0 },
      familyTotals: { claude: 0, gemini: 0, gpt: 0, other: 0 },
    };

    var stInfo = u.sourceStats || {};
    var isWaitingData = Boolean(u.waitingForData || stInfo.waitingForData);
    var staleAsOf = u.staleAsOf || stInfo.staleAsOf || '';

    var series = Array.isArray(u.stackedSeries) ? u.stackedSeries : [];
    var maxTotal = series.reduce(function (m, b) { return Math.max(m, Number(b.total || 0)); }, 1);
    // Leave room for full date labels in a compact panel, including the last date.
    var showEvery = Math.max(1, Math.ceil(series.length / 6));
    var barsHtml = series.length && series.some(function (b) { return b.total > 0; })
      ? series.map(function (b, idx) {
          var fam = b.families || {};
          var hPct = function (val) { return maxTotal > 0 && val > 0 ? Math.min(100, val * 100 / maxTotal) : 0; };
          var last = series.length - 1;
          var lbl = (idx === last || (idx % showEvery === 0 && last - idx >= showEvery)) ? b.label : '';
          return '<div class="ds-chart-col" title="' + esc(b.label + '：共 ' + fmtCompactTokens(b.total) + '（Gemini ' + fmtCompactTokens(fam.gemini) + ' · Claude ' + fmtCompactTokens(fam.claude) + ' · GPT ' + fmtCompactTokens(fam.gpt) + '）') + '">' +
            '<div class="ds-chart-stack" style="height:120px">' +
              '<div class="ds-chart-seg gemini" style="height:' + hPct(fam.gemini || 0) + '%"></div>' +
              '<div class="ds-chart-seg claude" style="height:' + hPct(fam.claude || 0) + '%"></div>' +
              '<div class="ds-chart-seg gpt" style="height:' + hPct(fam.gpt || 0) + '%"></div>' +
              '<div class="ds-chart-seg other" style="height:' + hPct(fam.other || 0) + '%"></div>' +
            '</div>' +
            '<span class="ds-chart-lbl">' + esc(lbl) + '</span>' +
          '</div>';
        }).join('')
      : '<div class="ds-muted" style="margin:auto">' + (
          state.analyticsError
            ? ('用量数据加载失败（' + esc(state.analyticsError) + '），请点击重试')
            : state.analyticsLoading
              ? '正在安全只读读取本机历史记录…'
              : (isWaitingData ? '目标数据源正在写入，等待可用统计数据（稍后可点右上角刷新）' : '当前时间范围暂无本地对话用量记录（点右上角刷新即可读取）')
        ) + '</div>';

    var famColors = { gemini: 'var(--series-gemini)', claude: 'var(--series-claude)', gpt: 'var(--series-gpt)', other: 'var(--series-other)' };
    var topModelsHtml = (u.topModels && u.topModels.length)
      ? u.topModels.slice(0, 5).map(function (m) {
          return '<div class="ds-model-row">' +
            '<div class="ds-model-row-top"><span class="ds-model-name" title="' + esc(m.model) + '">' + esc(m.model) + '</span><span>' + m.sharePct + '% · ' + (m.avgSpeedTps || 0) + ' tok/s</span></div>' +
            '<div class="ds-model-bar"><div class="ds-model-bar-fill" style="width:' + Math.max(0, Math.min(100, Number(m.sharePct) || 0)) + '%;background:' + (famColors[m.family] || 'var(--series-gemini)') + '"></div></div>' +
          '</div>';
        }).join('')
      : '<div class="ds-muted">' + (isWaitingData ? '等待可用数据' : '暂无模型明细') + '</div>';

    var heatHtml = '';
    if (state.analyticsHeatView === '7x24') {
      var daysZh = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
      var hMax = (u.hourly7x24 && u.hourly7x24.max) || 1;
      var mat = (u.hourly7x24 && u.hourly7x24.matrix) || [];
      heatHtml = '<div class="ds-heat-7x24">' +
        daysZh.map(function (dName, dIdx) {
          var row = mat[dIdx] || [];
          var cells = '';
          for (var h = 0; h < 24; h++) {
            var v = Number(row[h] || 0);
            var alpha = v > 0 ? Math.max(0.18, Math.min(0.95, v / hMax)) : 0;
            var bg = v > 0 ? ('color-mix(in srgb, var(--accent) ' + Math.round(alpha * 100) + '%, transparent)') : '';
            cells += '<span class="ds-heat-hour-cell" style="' + (bg ? ('background:' + bg) : '') + '" title="' + dName + ' ' + h + ':00 · ' + fmtCompactTokens(v) + '"></span>';
          }
          return '<div class="ds-heat-7x24-row"><span class="ds-heat-7x24-lbl">' + dName + '</span>' + cells + '</div>';
        }).join('') +
      '</div>';
    } else {
      var cells26 = Array.isArray(u.heatmap26w) ? u.heatmap26w : [];
      var activeDays = 0;
      var peakDay = null;
      cells26.forEach(function (c) {
        if (c.total > 0) activeDays += 1;
        if (!peakDay || (c.total || 0) > (peakDay.total || 0)) peakDay = c;
      });
      var avgActive = activeDays > 0 ? Math.round((u.totalTokens || 0) / activeDays) : 0;
      heatHtml = cells26.length
        ? '<div class="ds-heat-26w-layout">' +
            '<div class="ds-heat-26w">' + cells26.map(function (c) {
              var sel = state.analyticsDateFilter === c.date ? ' selected' : '';
              return '<button type="button" class="ds-heat-cell lv' + (c.level || 0) + sel + '" data-heat-date="' + esc(c.date) + '" title="' + esc(c.date + '：' + fmtCompactTokens(c.total) + '（' + (c.calls || 0) + ' 次请求），点击筛选当天') + '"></button>';
            }).join('') + '</div>' +
            '<div class="ds-heat-summary">' +
              '<div class="ds-heat-summary-row"><span class="ds-muted">近 26 周活跃天数</span><b>' + activeDays + ' / ' + cells26.length + ' 天</b></div>' +
              '<div class="ds-heat-summary-row"><span class="ds-muted">活跃日均 Token</span><b>' + fmtCompactTokens(avgActive) + '</b></div>' +
              '<div class="ds-heat-summary-row"><span class="ds-muted">单日峰值</span><b>' + (peakDay && peakDay.total > 0 ? (esc(peakDay.date) + ' · ' + fmtCompactTokens(peakDay.total)) : '—') + '</b></div>' +
              '<div class="ds-heat-summary-row"><span class="ds-muted">热力图例</span><span class="ds-heat-legend">少 <span class="ds-heat-cell lv0"></span><span class="ds-heat-cell lv1"></span><span class="ds-heat-cell lv2"></span><span class="ds-heat-cell lv3"></span><span class="ds-heat-cell lv4"></span> 多</span></div>' +
            '</div>' +
          '</div>'
        : '<div class="ds-muted">暂无 26 周日历数据</div>';
    }

    var reqs = Array.isArray(u.recentRequests) ? u.recentRequests : [];
    var filteredReqs = filterRecentRequests(reqs);
    var reqRowsHtml = renderReqRowsHtml(filteredReqs);

    var scanMeta = isWaitingData
      ? (u.waitingMessage || stInfo.waitingMessage || '等待可用数据（数据源正在写入，请稍后刷新）')
      : staleAsOf
        ? ('部分数据源正在写入，当前展示截止至 ' + staleAsOf.replace('T', ' ').slice(0, 19) + ' 的上次有效统计')
        : (stInfo.totalDbs
          ? ('已读取 ' + stInfo.totalDbs + ' 个本机对话库（缓存命中 ' + (stInfo.cachedDbs || 0) + '，用时 ' + (stInfo.scanMs || 0) + 'ms' + (stInfo.scanning ? ' · 后台补全剩余 ' + stInfo.remainingDbs + ' 个…' : '') + '）')
          : '仅读取本机统计数据');
    var sq = cfg.sqliteAnalytics || {};
    var totalKpiText = isWaitingData ? '等待可用数据' : fmtCompactTokens(u.totalTokens || 0);
    var todayKpiText = isWaitingData ? '等待可用数据' : fmtCompactTokens(u.todayTokens || 0);
    var cacheKpiText = isWaitingData ? '等待可用数据' : (Number(u.cacheHitRate || 0) + '%');
    var cacheKpiSub = isWaitingData ? '待源库写入稳定后统计' : ('自动分叉去重 · 压缩 ' + (u.compactionCount || 0) + ' 次');
    var speedKpiText = isWaitingData ? '等待可用数据' : ((u.avgSpeedTps || 0) + ' tok/s');
    var speedKpiSub = isWaitingData ? '待源库写入稳定后统计' : ('平均首字 ' + (u.avgTtftSec || 0) + 's · 异常 ' + (u.errorCalls || 0) + ' 次');

    var analyticsErrorBar = state.analyticsError
      ? '<div class="ds-compact-bar error" id="ds-analytics-error-banner" style="margin-bottom:12px"><div class="ds-compact-bar-left"><span>用量统计加载失败：' + esc(state.analyticsError) + '</span></div><button type="button" class="ds-btn sm primary" data-action="retry-analytics">重试</button></div>'
      : '';

    return '<div class="ds-section">' +
      analyticsErrorBar +
      '<div class="ds-sec-title">' +
        '<div><span>本机用量</span><div class="ds-muted" id="ds-usage-status-meta" style="font-weight:400;font-size:11px;margin-top:2px">' + esc(scanMeta) + '</div></div>' +
        '<div class="ds-toolbar" style="gap:6px">' +
          [{ id: '14d', lbl: '近 14 天' }, { id: '12w', lbl: '近 12 周' }, { id: '12m', lbl: '近 12 月' }, { id: '182d', lbl: '全部 182 天' }].map(function (r) {
            return '<button class="ds-chip' + (state.analyticsRange === r.id ? ' active' : '') + '" data-analytics-range="' + r.id + '">' + r.lbl + '</button>';
          }).join('') +
          '<button class="ds-btn sm" data-action="refresh-analytics">' + studioIcon('refresh') + ' 刷新</button>' +
          '<button class="ds-btn sm primary" data-action="export-quota-json">导出 JSON</button>' +
        '</div>' +
      '</div>' +

      '<div class="ds-kpi-grid">' +
        '<div class="ds-kpi-card" title="精确值：' + Number(u.totalTokens || 0).toLocaleString('en-US') + '"><span class="ds-kpi-label">182 天累计 Token</span><span class="ds-kpi-value">' + totalKpiText + '</span><span class="ds-kpi-sub">' + esc(isWaitingData ? '待源库写入稳定后自动更新' : ((u.bookMetaphor && u.bookMetaphor.metaphorLabel) || '')) + '</span></div>' +
        '<div class="ds-kpi-card" title="今日精确值：' + Number(u.todayTokens || 0).toLocaleString('en-US') + '"><span class="ds-kpi-label">今日 / 近 7 天用量</span><span class="ds-kpi-value">' + todayKpiText + '</span><span class="ds-kpi-sub">' + (isWaitingData ? '等待可用数据' : ('近 7 天：' + fmtCompactTokens(u.weekTokens || 0) + ' · ' + Number(u.totalCalls || 0).toLocaleString('en-US') + ' 次调用')) + '</span></div>' +
        '<div class="ds-kpi-card"><span class="ds-kpi-label">Prompt 缓存命中率</span><span class="ds-kpi-value">' + cacheKpiText + '</span><span class="ds-kpi-sub">' + esc(cacheKpiSub) + '</span></div>' +
        '<div class="ds-kpi-card"><span class="ds-kpi-label">平均生成速度 / 首字耗时</span><span class="ds-kpi-value">' + speedKpiText + '</span><span class="ds-kpi-sub">' + esc(speedKpiSub) + '</span></div>' +
      '</div>' +

      '<div class="ds-analytics-split">' +
        '<div class="ds-analytics-panel">' +
          '<div class="ds-analytics-subhead">' +
            '<span>Token 趋势分布</span>' +
            '<div class="ds-chart-legend"><span><i style="background:var(--series-gemini)"></i>Gemini</span><span><i style="background:var(--series-claude)"></i>Claude</span><span><i style="background:var(--series-gpt)"></i>GPT</span><span><i class="ds-legend-hatch"></i>其他</span></div>' +
          '</div>' +
          '<div class="ds-chart-bars">' + barsHtml + '</div>' +
        '</div>' +
        '<div class="ds-analytics-panel">' +
          '<div class="ds-analytics-subhead"><span>模型占比与速度</span><span class="ds-muted">Top 5</span></div>' +
          '<div class="ds-donut-wrap">' + buildDonutSvg(u.familyTotals, u.totalTokens, isWaitingData) + '<div class="ds-model-list">' + topModelsHtml + '</div></div>' +
        '</div>' +
      '</div>' +

      '<div class="ds-analytics-panel">' +
        '<div class="ds-analytics-subhead">' +
          '<span>' + (state.analyticsHeatView === '7x24' ? '每周分时活跃度' : '近 26 周活跃度 · 选择日期筛选请求') + (state.analyticsDateFilter ? (' · 已选 ' + esc(state.analyticsDateFilter)) : '') + '</span>' +
          '<div class="ds-toolbar" style="gap:6px">' +
            (state.analyticsDateFilter ? '<button class="ds-chip active" data-heat-date="">清除日期筛选</button>' : '') +
            '<button class="ds-chip' + (state.analyticsHeatView === '26w' ? ' active' : '') + '" data-heat-view="26w">26 周日历</button>' +
            '<button class="ds-chip' + (state.analyticsHeatView === '7x24' ? ' active' : '') + '" data-heat-view="7x24">7×24 分时</button>' +
          '</div>' +
        '</div>' +
        heatHtml +
      '</div>' +

      '<div class="ds-analytics-panel">' +
        '<div class="ds-analytics-subhead">' +
          '<span id="ds-req-count">最近逐次请求明细（' + filteredReqs.length + ' 条）</span>' +
          '<div class="ds-toolbar" style="gap:6px">' +
            '<button class="ds-chip' + (state.analyticsReqFilter === 'all' ? ' active' : '') + '" data-req-filter="all">全部</button>' +
            '<button class="ds-chip' + (state.analyticsReqFilter === 'slow' ? ' active' : '') + '" data-req-filter="slow">慢请求 (>15s)</button>' +
            '<button class="ds-chip' + (state.analyticsReqFilter === 'error' ? ' active' : '') + '" data-req-filter="error">仅异常</button>' +
            '<input class="ds-input" id="ds-req-search" style="width:170px" placeholder="按模型/报错搜索…" value="' + esc(state.analyticsSearch) + '" />' +
          '</div>' +
        '</div>' +
        '<div class="ds-req-table-wrap"><table class="ds-req-table"><thead><tr><th>时间</th><th>模型</th><th>输入+缓存读</th><th>输出</th><th>速度</th><th>耗时</th><th>状态</th></tr></thead><tbody id="ds-req-tbody">' + reqRowsHtml + '</tbody></table></div>' +
      '</div>' +

      '<div class="ds-toolbar" style="justify-content:space-between">' +
        '<label class="ds-switch"><input type="checkbox" data-v5-check="sqliteAnalytics.sshRemote"' + (sq.sshRemote ? ' checked' : '') + ' /><span class="ds-switch-track"></span><span>SSH 远端主机只读统计（需先配置主机白名单）</span></label>' +
        '<span class="ds-muted">只读缓存于 AppData\\Local\\DreamSkin\\v5</span>' +
      '</div>' +
    '</div>';
  }

  function filterRecentRequests(reqs) {
    var rq = state.analyticsSearch.trim().toLowerCase();
    return (Array.isArray(reqs) ? reqs : []).filter(function (r) {
      if (state.analyticsDateFilter && r.date !== state.analyticsDateFilter) return false;
      if (state.analyticsReqFilter === 'slow' && !r.isSlow) return false;
      if (state.analyticsReqFilter === 'error' && !r.errCode && !r.errMsg) return false;
      if (rq) {
        var hay = (String(r.model || '') + ' ' + String(r.date || '') + ' ' + String(r.errMsg || '')).toLowerCase();
        if (hay.indexOf(rq) < 0) return false;
      }
      return true;
    });
  }

  function renderReqRowsHtml(filteredReqs) {
    return filteredReqs.length
      ? filteredReqs.slice(0, 60).map(function (r) {
          var tStr = r.timestampMs ? new Date(r.timestampMs).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }) : (r.date || '—');
          var badge = (r.errCode || r.errMsg)
            ? '<span class="ds-req-tag err" title="' + esc(r.errMsg || ('错误 ' + r.errCode)) + '">异常</span>'
            : r.isSlow
              ? '<span class="ds-req-tag slow">慢请求</span>'
              : '<span class="ds-req-tag ok">正常</span>';
          return '<tr>' +
            '<td>' + esc(tStr) + '</td>' +
            '<td title="' + esc(r.model) + '">' + esc(r.model) + '</td>' +
            '<td>' + fmtCompactTokens((r.inTok || 0) + (r.cacheRead || 0)) + '</td>' +
            '<td>' + fmtCompactTokens(r.outTok || 0) + '</td>' +
            '<td>' + (r.speedTps ? (r.speedTps + ' tok/s') : '—') + '</td>' +
            '<td>' + (r.totDur ? (r.totDur + 's') : '—') + '</td>' +
            '<td>' + badge + '</td>' +
          '</tr>';
        }).join('')
      : '<tr><td colspan="7" class="ds-muted" style="text-align:center;padding:18px">当前筛选条件下暂无请求记录</td></tr>';
  }

  function applyReqFilterInPlace(root) {
    var tbody = (root || document).querySelector('#ds-req-tbody');
    if (!tbody) return false;
    var u = state.analyticsData || {};
    var filtered = filterRecentRequests(u.recentRequests || []);
    tbody.innerHTML = renderReqRowsHtml(filtered);
    var cnt = (root || document).querySelector('#ds-req-count');
    if (cnt) cnt.textContent = '最近逐次请求明细（' + filtered.length + ' 条）';
    (root || document).querySelectorAll('[data-req-filter]').forEach(function (b) {
      b.classList.toggle('active', (b.getAttribute('data-req-filter') || 'all') === state.analyticsReqFilter);
    });
    return true;
  }

  function renderCompatCompactStrip(app, cfg) {
    var globalYield = state.coexistMode === 'coexist-yield' && app && app.id === 'antigravity';
    if (!hasPluginConflict(app) && !globalYield) return '';
    var conflict = (app.pluginConflicts && app.pluginConflicts[0]) || { name: 'Obsidian Prism' };
    var peaceful = globalYield || isPeacefulYield(app, cfg);

    if (peaceful) {
      return '<div class="ds-compact-bar peaceful">' +
        '<div class="ds-compact-bar-left"><span class="ds-dot yielded"></span><span><b>和平共存（coexist-yield）</b> · ' + esc(app.name) + ' 由 ' + esc(conflict.name) + ' 负责外观，用量大屏与其他 12 款软件照常可用</span></div>' +
        '<div class="ds-toolbar" style="gap:6px">' +
          '<button class="ds-btn sm" data-action="toggle-takeover-steps">接管引导</button>' +
          '<button class="ds-btn sm ghost" data-action="recheck-conflict" title="重新检测插件状态">' + studioIcon('refresh') + '</button>' +
        '</div>' +
      '</div>' + (state.showTakeoverSteps ? renderTakeoverSteps(conflict) : '');
    }

    return '<div class="ds-compact-bar">' +
      '<div class="ds-compact-bar-left"><span>检测到 <b>' + esc(conflict.name) + '</b> 开启中，可一键选择共存或切换：</span></div>' +
      '<div class="ds-toolbar" style="gap:6px">' +
        '<button class="ds-btn sm success" data-action="yield-to-conflict">和平共存（只管其他软件）</button>' +
        '<button class="ds-btn sm primary" data-action="toggle-takeover-steps">查看接管引导</button>' +
        '<button class="ds-btn sm ghost" data-action="recheck-conflict" title="重新检测插件状态">' + studioIcon('refresh') + '</button>' +
      '</div>' +
    '</div>' + (state.showTakeoverSteps ? renderTakeoverSteps(conflict) : '');
  }

  function renderTakeoverSteps(conflict) {
    var steps = (state.takeoverGuidance && Array.isArray(state.takeoverGuidance.steps))
      ? state.takeoverGuidance.steps.map(function (s) { return '<div>' + esc(s) + '</div>'; }).join('')
      : '① 在反重力「插件管理」里停用 <b>' + esc(conflict.name) + '</b> → ② 点右侧 <b>重新检测</b> 即可安全接管。';
    return '<div class="ds-compat-steps-box">' + steps +
      '<div class="ds-toolbar" style="margin-top:8px">' +
        '<button class="ds-btn sm primary" data-action="recheck-conflict">我已停用，重新检测</button>' +
      '</div>' +
    '</div>';
  }

  function renderPreviewAndControls(app, cfg) {
    var activeItem = activeWallpaperOf(cfg);
    var previewDyn = state.previewDynamicId ? findDynamicTheme(state.previewDynamicId) : matchedDynamicForItem(activeItem);
    var isVideo = Boolean(!previewDyn && activeItem && activeItem.kind === 'video' && activeItem.mediaUrl);
    var isWebUrl = Boolean(!previewDyn && activeItem && activeItem.kind === 'web' && activeItem.webUrl);
    var previewImgUrl = activeItem ? (activeItem.kind === 'image' ? (activeItem.mediaUrl || activeItem.thumbUrl) : activeItem.thumbUrl) : '';
    var wallTitle = previewDyn ? previewDyn.title : (activeItem ? (activeItem.title || activeItem.id) : '默认背景');
    var wallKind = previewDyn ? '互动动态' : (activeItem ? (activeItem.kind === 'video' ? '视频' : activeItem.kind === 'scene' ? 'Steam场景' : activeItem.kind === 'web' ? '互动网页' : '高清壁纸') : '默认');

    var rawGlassOpacity = Number(cfg.glassOpacity != null ? cfg.glassOpacity : 0.56);
    var clarityPct = Math.max(4, Math.min(80, Math.round((1 - rawGlassOpacity) * 100)));
    var blurPx = cfg.glassSurfaces === false ? 0 : Math.max(0, Math.min(24, Math.round(Number(cfg.glassBlur != null ? cfg.glassBlur : 8))));
    var scrimPct = Math.max(0, Math.min(80, Math.round((Number(cfg.scrimOpacity != null ? cfg.scrimOpacity : 0.14)) * 100)));
    var sch = schemeInfoOf(cfg.colorScheme);
    var isLight = document.documentElement.getAttribute('data-prism-theme') === 'light';
    var baseRgb = isLight ? '248, 250, 255' : sch.panelBg;
    var gAlpha = Math.max(0.16, Math.min(0.96, (100 - clarityPct) / 100));
    var paneAlpha = Math.max(0.14, Math.min(0.88, gAlpha * 0.78));
    var sideAlpha = Math.max(0.18, Math.min(0.92, paneAlpha + 0.06));
    var barAlpha = Math.max(0.22, Math.min(0.94, paneAlpha + 0.10));
    var sAlpha = Math.max(0, Math.min(0.82, scrimPct / 100));
    var bgBlurPx = Number(cfg.mediaBlur || 0);
    var isFlush = cfg.layoutMode === 'flush';

    var extraFilter = filterCssOf(cfg.filterPreset || 'none');
    var combinedFilter = [bgBlurPx > 0 ? ('blur(' + Math.round(bgBlurPx * 0.45) + 'px)') : '', extraFilter].filter(Boolean).join(' ');
    var mediaFilterStyle = (combinedFilter ? ('filter:' + combinedFilter + ';') : '') + (bgBlurPx > 0 ? 'transform:scale(1.04);' : '');

    var bgMediaHtml = '';
    if (previewDyn && previewDyn.html) {
      bgMediaHtml = '<iframe class="ds-stage-iframe" data-prism-backdrop="1" sandbox="allow-scripts" srcdoc="' + esc(previewDyn.html) + '" style="' + mediaFilterStyle + '"></iframe>';
    } else if (isWebUrl) {
      bgMediaHtml = '<iframe class="ds-stage-iframe" data-prism-backdrop="1" sandbox="allow-scripts allow-same-origin" src="' + esc(activeItem.webUrl) + '" style="' + mediaFilterStyle + '"></iframe>';
    } else if (isVideo) {
      bgMediaHtml = '<video class="ds-stage-video" data-prism-backdrop="1" src="' + esc(activeItem.mediaUrl) + '" style="' + mediaFilterStyle + '" ' + (cfg.paused ? '' : 'autoplay ') + 'loop muted playsinline></video>';
    } else {
      var stageBgUrl = previewImgUrl;
      var stageRawAttr = '';
      if (previewImgUrl && previewImgUrl.indexOf('data:') !== 0) {
        var cachedStageUrl = DOWNSCALED_IMG_CACHE.get(previewImgUrl + '|840');
        if (cachedStageUrl) stageBgUrl = cachedStageUrl;
        else stageRawAttr = ' data-stage-raw-src="' + esc(previewImgUrl) + '"';
      }
      bgMediaHtml = '<div class="ds-stage-bg" id="ds-stage-bg" data-prism-backdrop="1"' + stageRawAttr + ' style="' + (stageBgUrl ? ('background-image:url(\'' + esc(stageBgUrl).replace(/'/g, '%27') + '\');' + mediaFilterStyle) : mediaFilterStyle) + '"></div>';
    }

    var scrimBg = isLight
      ? 'rgba(248, 250, 255, ' + (sAlpha * 0.65).toFixed(2) + ')'
      : 'rgba(6, 9, 18, ' + sAlpha.toFixed(2) + ')';
    var blurCss = blurPx > 0
      ? ('backdrop-filter:blur(' + blurPx + 'px) saturate(1.32);-webkit-backdrop-filter:blur(' + blurPx + 'px) saturate(1.32);')
      : 'backdrop-filter:none;-webkit-backdrop-filter:none;';
    var barStyle = 'background:rgba(' + baseRgb + ', ' + barAlpha.toFixed(2) + ');' + blurCss;
    var sideStyle = 'background:rgba(' + baseRgb + ', ' + sideAlpha.toFixed(2) + ');' + blurCss;
    var paneStyle = 'background:rgba(' + baseRgb + ', ' + paneAlpha.toFixed(2) + ');' + blurCss;
    var codeBg = cfg.codeReadabilityMode === 'solid'
      ? ('rgba(' + baseRgb + ', 0.96)')
      : cfg.codeReadabilityMode === 'frosted'
        ? ('rgba(' + baseRgb + ', 0.84)')
        : (isLight ? 'rgba(15, 23, 42, 0.06)' : 'rgba(255, 255, 255, 0.06)');

    var scenesHtml = SCENE_CARDS.map(function (sc) {
      var active = (cfg.preset || 'islands') === sc.id ? ' active' : '';
      return '<button class="ds-scene-card' + active + '" data-scene-preset="' + sc.id + '">' +
        '<div class="ds-scene-top"><span class="ds-scene-name">' + esc(sc.name) + '</span><span class="ds-scene-ico">' + studioIcon(sc.id) + '</span></div>' +
        '<div class="ds-scene-desc">' + esc(sc.desc) + '</div>' +
      '</button>';
    }).join('');

    var schemesHtml = SCHEMES.map(function (s) {
      var act = (cfg.colorScheme || 'prism-default') === s.id ? ' active' : '';
      return '<button class="ds-scheme-dot-btn' + act + '" data-scheme="' + s.id + '"><span class="ds-swatch" style="background:' + s.dot + '"></span>' + esc(s.name) + '</button>';
    }).join('');

    var filtersHtml = FILTERS.map(function (f) {
      var act = (cfg.filterPreset || 'none') === f.id ? ' active' : '';
      return '<button class="ds-chip' + act + '" data-filter-preset="' + f.id + '">' + esc(f.name) + '</button>';
    }).join('');

    var compPreview = resolveUiComposition(cfg);
    var rhineCfg = getEffectiveRhine(cfg);
    var isRhineActive = Boolean(rhineCfg.enabled);
    var rhineStageCls = isRhineActive ? (' rhine-active ' + (isLight ? 'rhine-light' : 'rhine-dark')) : '';
    var rhineOverlayHtml = (isRhineActive && window.__PRISM_RHINE_RUNTIME__ && typeof window.__PRISM_RHINE_RUNTIME__.renderPreviewStageOverlay === 'function')
      ? window.__PRISM_RHINE_RUNTIME__.renderPreviewStageOverlay(rhineCfg, app.name, isLight)
      : '';
    var rhineAccentHex = isRhineActive
      ? (rhineCfg.accent === 'life' ? (isLight ? '#5f9420' : '#7fb23a')
        : rhineCfg.accent === 'ocean' ? (isLight ? '#2f6bd8' : '#5a8ef0')
        : rhineCfg.accent === 'crimson' ? (isLight ? '#d63a4f' : '#e8606f')
        : rhineCfg.accent === 'custom' && rhineCfg.accentColor ? rhineCfg.accentColor
        : (isLight ? '#e46f24' : '#f0893e'))
      : '';
    var rhineStageStyle = rhineAccentHex ? (' style="--ds-rl-accent:' + esc(rhineAccentHex) + '"') : '';
    var opticalOnlyCls = !compPreview.effective.wallpaperLayer ? ' optical-only' : '';
    var petPreviewHtml = compPreview.effective.pixelCompanion ? '<div class="ds-preview-pet" title="像素伙伴预览">' + studioIcon('pet') + '</div>' : '';

    return '<div class="ds-hero-grid">' +
      '<div class="ds-stage-column">' +
        '<div class="ds-stage-wrap' + opticalOnlyCls + rhineStageCls + '" id="ds-stage-wrap" data-prism-backdrop="1"' + rhineStageStyle + '>' +
          bgMediaHtml +
          '<div class="ds-stage-scrim" id="ds-preview-scrim" style="background:' + scrimBg + '"></div>' +
          '<div id="ds-rhine-stage-slot">' + rhineOverlayHtml + '</div>' +
          '<div class="ds-prism-sweep" id="ds-prism-sweep"></div>' +
          petPreviewHtml +
          '<div class="ds-mock-window' + (isFlush ? ' flush' : '') + (isLight ? ' light-preview' : '') + '" id="ds-mock-window">' +
            '<div class="ds-mock-bar lg-glass-regular" id="ds-preview-bar" style="' + barStyle + '">' +
              '<div class="ds-mock-dots"><i></i><i></i><i></i></div>' +
              '<span id="ds-preview-title">' + esc(app.name) + (isRhineActive ? ' · RHINE LAB' : ' · v5 效果预览') + '</span>' +
              '<span id="ds-preview-mode-badge" style="opacity:0.78">' + (isRhineActive ? ('莱茵 · ' + esc(rhineCfg.chatBackground || 'grid')) : (blurPx === 0 ? '0px 原画超清' : ('毛玻璃 ' + blurPx + 'px'))) + '</span>' +
            '</div>' +
            '<div class="ds-mock-body">' +
              '<div class="ds-mock-side lg-glass-regular" id="ds-preview-side" style="' + sideStyle + '">' +
                '<div class="ds-mock-nav-item active">当前对话</div>' +
                '<div class="ds-mock-nav-item">项目文件</div>' +
                '<div class="ds-mock-nav-item">微交互工坊</div>' +
                '<div class="ds-mock-nav-item">用量大屏</div>' +
              '</div>' +
              '<div class="ds-mock-pane lg-glass-regular" id="ds-preview-pane" style="' + paneStyle + '">' +
                '<div class="ds-mock-chat-q">如何让文字更清晰？</div>' +
                '<div class="ds-mock-chat-a">降低玻璃通透度，或加深背景。</div>' +
                '<div class="ds-mock-code-card" id="ds-preview-code" style="background:' + codeBg + '">' +
                  '<span class="ds-mock-code-kw">const</span> prism = { v: <span class="ds-mock-code-kw">"5.0.0"</span>, blur: <span id="ds-mock-blur" class="ds-mock-code-kw">' + blurPx + 'px</span> };' +
                '</div>' +
                '<div class="ds-mock-input-bar"><span>输入消息…</span><span>↵</span></div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="ds-stage-foot ds-stage-foot-below">' +
          '<div class="ds-stage-wall-info">' +
            '<span class="ds-stage-live-tag">' + esc(wallKind) + '</span>' +
            '<span class="ds-stage-wall-name" title="' + esc(wallTitle) + '">' + esc(wallTitle) + '</span>' +
          '</div>' +
          '<div class="ds-toolbar" style="gap:6px">' +
            '<button class="ds-btn sm" id="ds-peek-raw-btn" title="按住鼠标、空格或回车查看原图">' + studioIcon('eye') + ' 按住看原图</button>' +
            '<button class="ds-btn sm" data-action="random-wall">' + studioIcon('shuffle') + ' 随机</button>' +
            '<button class="ds-btn sm" data-action="step-next">换一张</button>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="ds-section ds-preview-controls">' +
        '<div class="ds-scene-grid">' + scenesHtml + '</div>' +
        '<div class="ds-sliders-stack">' +
          '<div class="ds-slider-box"><div class="ds-slider-head"><span>玻璃通透度</span><span class="ds-slider-val" id="val-glass">' + clarityPct + '%</span></div><input class="ds-range" type="range" min="4" max="80" value="' + clarityPct + '" style="--pct:' + Math.round(((clarityPct - 4) / 76) * 100) + '%" data-slider="glassClarity" /></div>' +
          '<div class="ds-slider-box"><div class="ds-slider-head"><span>背景模糊</span><span class="ds-slider-val" id="val-blur">' + blurPx + 'px</span></div><input class="ds-range" type="range" min="0" max="24" value="' + blurPx + '" style="--pct:' + Math.round((blurPx / 24) * 100) + '%" data-slider="glassBlur" /></div>' +
          '<div class="ds-slider-box"><div class="ds-slider-head"><span>背景压暗</span><span class="ds-slider-val" id="val-scrim">' + scrimPct + '%</span></div><input class="ds-range" type="range" min="0" max="80" value="' + scrimPct + '" style="--pct:' + Math.round((scrimPct / 80) * 100) + '%" data-slider="scrimOpacity" /></div>' +
        '</div>' +
      '</div>' +
      '<div class="ds-color-tools">' +
        '<div class="ds-scheme-dots"><span class="ds-muted">配色</span>' + schemesHtml + '</div>' +
        '<div class="ds-filter-bar"><span class="ds-muted">滤镜</span>' + filtersHtml + '</div>' +
      '</div>' +
    '</div>';
  }

  function renderUnifiedLibraryPanel(cfg) {
    var mode = state.studioMode;
    var dynList = state.dynamicThemes || [];
    var headerRow = '<div class="ds-sec-title">' +
      '<div class="ds-seg-pill">' +
        '<button class="ds-seg-btn' + (mode === 'prism' ? ' active' : '') + '" data-studio-mode="prism">我的壁纸（' + (state.items ? state.items.length : 0) + '）</button>' +
        '<button class="ds-seg-btn' + (mode === 'dynamic' ? ' active' : '') + '" data-studio-mode="dynamic">动态主题（' + dynList.length + '）</button>' +
        '<button class="ds-seg-btn' + (mode === 'classic' ? ' active' : '') + '" data-studio-mode="classic">在线壁纸</button>' +
      '</div>' +
      '<div class="ds-toolbar">' +
        (mode === 'prism'
          ? '<button class="ds-btn sm primary" data-action="upload-file">+ 导入图片/视频</button><button class="ds-btn sm" data-action="scan-lib">扫描 Steam</button>'
          : mode === 'dynamic'
            ? '<button class="ds-btn sm primary" data-action="upload-file">+ 导入本地 MP4/网页</button>'
            : '<button class="ds-btn sm primary" data-action="import-dsskin">导入 .dsskin</button><button class="ds-btn sm" data-action="reload-gallery">刷新</button>') +
      '</div>' +
    '</div>';

    if (mode === 'dynamic') {
      var dynCards = dynList.map(function (t) {
        var isSel = state.previewDynamicId === t.id || (activeWallpaperOf(cfg) && activeWallpaperOf(cfg).title === t.title);
        return '<div class="ds-wall-card' + (isSel ? ' active' : '') + '" data-install-dyn="' + esc(t.id) + '">' +
          '<div class="ds-wall-thumb">' + thumbImgHtml(t.thumbUrl) + (isSel ? '<span class="ds-wall-active-badge">● 动态播放中</span>' : '') + '<span class="ds-wall-badge">' + esc(t.category || '动态') + '</span></div>' +
          '<div class="ds-wall-meta"><div class="ds-wall-title">' + esc(t.title) + '</div><div class="ds-dyn-card-sub">' + esc(t.subtitle) + '</div></div>' +
        '</div>';
      }).join('');
      return '<div class="ds-section">' + headerRow + '<div class="ds-url-import-bar"><input class="ds-input" id="ds-import-url" placeholder="粘贴 MP4 / WebM / 高清图直链…" value="' + esc(state.importUrlText) + '" /><button class="ds-btn sm primary" data-action="import-url">下载导入</button></div><div class="ds-wall-grid">' + dynCards + '</div></div>';
    }

    if (mode === 'classic') {
      var galleryBody = state.galleryLoading
        ? '<div class="ds-muted" style="padding:12px 0">正在加载在线主题库…</div>'
        : state.galleryError
          ? '<div class="ds-compact-bar"><span>连接失败：' + esc(state.galleryError) + '</span><button class="ds-btn sm" data-action="reload-gallery">重试</button></div>'
          : !state.galleryItems.length
            ? '<div class="ds-muted" style="padding:12px 0">没有匹配的在线主题</div>'
            : '<div class="ds-wall-grid">' + state.galleryItems.map(function (it) {
                var id = String(it.key || '').replace(/^ds-/, '');
                return '<div class="ds-wall-card" data-gallery-download="' + esc(id) + '"><div class="ds-wall-thumb">' + (it.thumb ? thumbImgHtml(it.thumb) : '在线主题') + '<span class="ds-wall-badge">下载套用</span></div><div class="ds-wall-meta"><div class="ds-wall-title">' + esc(it.name) + '</div></div></div>';
              }).join('') + '</div>';
      return '<div class="ds-section">' + headerRow + galleryBody + '</div>';
    }

    var list = filteredLibrary();
    var wallGridHtml = !list.length
      ? '<div class="ds-muted" style="padding:12px 0">暂无匹配壁纸，点击右上角导入、或拖入图片/MP4</div>'
      : '<div class="ds-wall-grid">' + list.slice(0, 60).map(function (it) {
          var isSel = !state.previewDynamicId && cfg.activeWallpaperId === it.id;
          var kindLabel = it.kind === 'video' ? '视频' : it.kind === 'scene' ? 'Steam' : it.kind === 'web' ? '动态主题' : '图片';
          var dynMatch = matchedDynamicForItem(it);
          var thumb = dynMatch ? dynMatch.thumbUrl : (it.thumbUrl || (it.kind === 'image' ? it.mediaUrl : ''));
          return '<div class="ds-wall-card' + (isSel ? ' active' : '') + '" data-pick-wall="' + esc(it.id) + '"><div class="ds-wall-thumb">' + (thumb ? thumbImgHtml(thumb) : kindLabel) + (isSel ? '<span class="ds-wall-active-badge">使用中</span>' : '') + '<span class="ds-wall-badge">' + kindLabel + '</span></div><div class="ds-wall-meta"><div class="ds-wall-title">' + esc(it.title || it.id) + '</div></div></div>';
        }).join('') + '</div>';

    return '<div class="ds-section">' + headerRow + '<div class="ds-toolbar"><div class="ds-chips">' +
      '<button class="ds-chip' + (state.libSource === 'all' ? ' active' : '') + '" data-lib-src="all">全部</button>' +
      '<button class="ds-chip' + (state.libSource === 'local' ? ' active' : '') + '" data-lib-src="local">本地</button>' +
      '<button class="ds-chip' + (state.libSource === 'workshop' ? ' active' : '') + '" data-lib-src="workshop">Steam 创意工坊</button>' +
      '</div><input class="ds-input" id="ds-search" placeholder="搜索壁纸…" value="' + esc(state.searchQuery) + '" /></div>' + wallGridHtml + '</div>';
  }

  function renderHome(app, cfg) {
    var topStrips = renderCompatCompactStrip(app, cfg);
    if (app.canary && app.canary.state === 'tripped') {
      topStrips += '<div class="ds-compact-bar"><span><b>' + esc(app.name) + '</b> 已进入保护模式</span><button class="ds-btn primary sm" data-action="reset-canary">解除保护</button></div>';
    }
    if (state.shortcutInfo && state.shortcutInfo.supported && !state.shortcutInfo.normalShortcutEnabled && !isPeacefulYield(app, cfg)) {
      topStrips += '<div class="ds-compact-bar accent"><div class="ds-compact-bar-left"><span>开启原图标自动换肤</span></div><button class="ds-btn primary sm" data-action="enable-shortcut">一键开启</button></div>';
    }

    return topStrips +
      renderFiveModePanel(app, cfg) +
      renderPreviewAndControls(app, cfg) +
      renderRhineLabPanel(app, cfg) +
      renderLiquidGlassAndV5Panel(cfg) +
      renderUnifiedLibraryPanel(cfg);
  }

  function renderAppsTab() {
    var rows = state.apps.map(function (a) {
      return '<div class="ds-banner">' +
        '<div style="display:flex;align-items:center;gap:10px;flex:1;min-width:180px">' +
          '<span class="ds-app-icon-wrap">' + appIconHtml(a.id) + '</span>' +
          '<div><b>' + esc(a.name) + '</b> <span class="ds-muted">· ' + esc(appStatusText(a)) + '</span></div>' +
        '</div>' +
        '<div class="ds-toolbar">' +
          '<button class="ds-btn sm" data-app-apply="' + esc(a.id) + '">应用</button>' +
          '<button class="ds-btn sm danger" data-app-restore="' + esc(a.id) + '">还原</button>' +
        '</div>' +
      '</div>';
    }).join('');

    var updText = state.updaterStatus
      ? (state.updaterStatus.allowed ? '可安全热更新（含 core.prev 回滚）' : ('保护中（开发仓不覆盖：' + esc(state.updaterStatus.reason || '.git') + '）'))
      : '检测热更新护栏…';

    var curApp = currentApp();
    var appsPillText = (state.saveStatusByApp && curApp && state.saveStatusByApp[curApp.id]) || '已同步';
    return '<div class="ds-section"><div class="ds-sec-title"><span>软件列表（' + state.apps.length + '）</span><div class="ds-toolbar" style="gap:6px"><span class="ds-save-badge" id="ds-save-status-pill" aria-live="polite">' + esc(appsPillText) + '</span><button class="ds-btn sm" data-action="refresh-apps">' + studioIcon('refresh') + ' 刷新</button></div></div>' + rows + '</div>' +
      '<div class="ds-section"><div class="ds-sec-title"><span>更新与还原</span></div>' +
      '<div class="ds-muted">' + updText + ' · <b>Ctrl+Alt+W</b> 唤出悬浮窗 · 连按 <b>4 下 Esc</b> 秒还原</div>' +
      '<div class="ds-toolbar"><button class="ds-btn sm" data-action="disable-shortcut">恢复当前软件原图标</button><button class="ds-btn sm danger" data-action="restore-all">一键还原全部软件</button></div></div>';
  }

  function renderAppRow(a, curId) {
    var act = a.id === curId ? ' active' : '';
    var uninst = (!a.installed && a.id !== 'antigravity') ? ' uninstalled' : '';
    return '<button class="ds-app-row' + act + uninst + '" data-app-id="' + esc(a.id) + '" title="' + esc(a.name + ' · ' + appStatusText(a, false)) + '">' +
      '<span class="ds-app-icon-wrap">' + appIconHtml(a.id) + '</span>' +
      '<span class="ds-app-info">' +
        '<span class="ds-app-name-line">' + esc(appShortName(a)) + '</span>' +
        '<span class="ds-app-sub-line"><span class="ds-dot ' + dotClass(a) + '"></span><span class="ds-app-sub-txt">' + esc(appStatusText(a, true)) + '</span></span>' +
      '</span>' +
    '</button>';
  }

  function renderMainInner(app, cfg) {
    var bodyHtml = state.activeTab === 'home'
      ? renderHome(app, cfg)
      : state.activeTab === 'micro'
        ? renderMicroWorkshopTab(cfg)
        : state.activeTab === 'analytics'
          ? renderAnalyticsTab(cfg)
          : renderAppsTab();
    var stateErrorBar = state.stateError
      ? '<div class="ds-compact-bar error" id="ds-state-error-banner"><div class="ds-compact-bar-left"><span>连接管家失败：' + esc(state.stateError) + '</span></div><button type="button" class="ds-btn sm primary" data-action="retry-load-state">重试</button></div>'
      : '';

    return '<header class="ds-header">' +
      '<div class="ds-header-left" id="ds-header-left">' +
        appIconHtml(app.id, 'ds-cur-app-icon') +
        '<span class="ds-cur-title">' + esc(app.name) + '</span>' +
        '<span class="ds-status-pill ' + statusPillClass(app) + '"><span class="ds-dot ' + dotClass(app) + '"></span>' + esc(appStatusText(app)) + '</span>' +
      '</div>' +
      '<div class="ds-header-right">' +
        '<label class="ds-switch" title="开启或暂停对此软件的换肤">' +
          '<input type="checkbox" id="ds-app-enabled-toggle"' + (cfg.skinEnabled !== false ? ' checked' : '') + ' />' +
          '<span class="ds-switch-track"></span>' +
          '<span>' + (cfg.skinEnabled !== false ? '开启' : '暂停') + '</span>' +
        '</label>' +
        '<button class="ds-btn primary sm" data-action="apply-cur">应用到当前软件</button>' +
        '<div class="ds-tabs">' +
          '<button class="ds-tab' + (state.activeTab === 'home' ? ' active' : '') + '" data-tab="home">外观</button>' +
          '<button class="ds-tab' + (state.activeTab === 'micro' ? ' active' : '') + '" data-tab="micro">89 微交互</button>' +
          '<button class="ds-tab' + (state.activeTab === 'analytics' ? ' active' : '') + '" data-tab="analytics">用量大屏</button>' +
          '<button class="ds-tab' + (state.activeTab === 'apps' ? ' active' : '') + '" data-tab="apps">软件管理</button>' +
        '</div>' +
      '</div>' +
    '</header>' +
    '<section class="ds-body">' + stateErrorBar + bodyHtml + '</section>';
  }

  function positionSidebarIndicator(animate) {
    var nav = document.getElementById('ds-apps-scroll');
    var ind = document.getElementById('ds-nav-indicator');
    if (!nav || !ind) return;
    var activeBtn = nav.querySelector('.ds-app-row.active');
    if (!activeBtn) { ind.style.opacity = '0'; return; }
    if (nav.scrollWidth > nav.clientWidth && getComputedStyle(nav).flexDirection === 'row') {
      nav.scrollLeft = activeBtn.offsetLeft - (nav.clientWidth - activeBtn.offsetWidth) / 2;
    }
    if (!animate) ind.classList.add('instant');
    ind.style.height = activeBtn.offsetHeight + 'px';
    ind.style.transform = 'translate3d(0, ' + activeBtn.offsetTop + 'px, 0)';
    ind.style.opacity = '1';
    if (!animate) { void ind.offsetWidth; ind.classList.remove('instant'); }
  }

  function renderMainOnly(opts) {
    opts = opts || {};
    var mainEl = document.getElementById('ds-main');
    if (!mainEl) { render(opts); return; }
    var prevBodyScroll = 0;
    if (opts.preserveScroll) {
      var pb = mainEl.querySelector('.ds-body');
      if (pb) prevBodyScroll = pb.scrollTop;
    }
    var app = currentApp();
    var cfg = currentConfig();
    LAST_RHINE_SLOT_SIG = '';
    applyAmbientAccent(cfg);
    mainEl.innerHTML = renderMainInner(app, cfg);
    bindBodyScrollListener(mainEl);
    bindEvents(mainEl, true);
    mountLiveMicroWorkshopStages(mainEl, cfg);
    hydrateHomeMedia(mainEl);
    renderToastOnly();
    if (opts.preserveScroll) {
      var nb = mainEl.querySelector('.ds-body');
      if (nb && prevBodyScroll) nb.scrollTop = prevBodyScroll;
    }
  }

  function render(opts) {
    var root = document.getElementById('app');
    if (!root) return;
    opts = opts || {};
    var app = currentApp();
    var cfg = currentConfig();
    LAST_RHINE_SLOT_SIG = '';
    applyAmbientAccent(cfg);

    var installedApps = state.apps.filter(function (a) { return a.installed || a.id === 'antigravity'; });
    var otherApps = state.apps.filter(function (a) { return !a.installed && a.id !== 'antigravity'; });
    var iconUri = window.__PRISM_ICON_URI__ || '';
    var brandIconHtml = iconUri
      ? '<img class="ds-brand-icon" src="' + iconUri + '" alt="梦境换肤" />'
      : '<span class="ds-app-icon-wrap">' + appIconHtml('antigravity') + '</span>';

    var appListHtml = '<div class="ds-nav-hover" id="ds-nav-hover"></div>' +
      '<div class="ds-nav-indicator" id="ds-nav-indicator"></div>' +
      '<div class="ds-nav-group-label"><span>本机软件（' + installedApps.length + '）</span></div>' +
      installedApps.map(function (a) { return renderAppRow(a, app.id); }).join('');

    if (otherApps.length > 0) {
      appListHtml += '<div class="ds-nav-group-label"><span>未安装（' + otherApps.length + '）</span>' +
        '<button class="ds-uninstalled-toggle" data-action="toggle-uninstalled">' + (state.showUninstalled ? '收起' : '展开') + '</button></div>';
      if (state.showUninstalled) {
        appListHtml += otherApps.map(function (a) { return renderAppRow(a, app.id); }).join('');
      }
    }

    root.innerHTML =
      '<div class="ds-shell">' +
        '<aside class="ds-sidebar">' +
          '<div class="ds-brand">' + brandIconHtml +
            '<div class="ds-brand-text"><div class="ds-brand-title">梦境换肤 <span class="ds-ver-badge">v' + esc(state.version) + '</span></div><div class="ds-brand-sub">DreamSkin Prism</div></div>' +
          '</div>' +
          '<div class="ds-apps-scroll" id="ds-apps-scroll">' + appListHtml + '</div>' +
          '<div class="ds-sidebar-foot">' +
            '<button class="ds-btn primary" data-action="sync-all" title="同步当前软件的外观、配色、模块与莱茵视觉到其余软件（保留各端启停与身份信息）">同步外观到全部软件</button>' +
            '<button class="ds-btn danger" data-action="restore-cur">还原当前软件</button>' +
          '</div>' +
        '</aside>' +
        '<main class="ds-main" id="ds-main">' + renderMainInner(app, cfg) + '</main>' +
      '</div>' +
      '<div class="ds-drop-overlay' + (state.draggingOver ? ' show' : '') + '" id="ds-drop-overlay">' +
        '<div class="ds-drop-box"><b>松开鼠标即可导入壁纸</b><span>支持 PNG / JPG / WebP / MP4 / WebM 与 .dsskin</span></div>' +
      '</div>' +
      '<input type="file" id="ds-file-input" style="display:none" accept="image/*,video/mp4,video/webm,.mov" />' +
      '<input type="file" id="ds-dsskin-input" style="display:none" accept=".dsskin,application/json" />' +
      '<input type="file" id="ds-preset-input" style="display:none" accept=".json,.dreamskin-preset.json,application/json" />';

    bindBodyScrollListener(root);
    bindEvents(root, false);
    mountLiveMicroWorkshopStages(root, cfg);
    hydrateHomeMedia(root);
    renderToastOnly();
    positionSidebarIndicator(false);
  }

  var APP_PATCH_QUEUE = {};

  function getAppQueue(appId) {
    if (!APP_PATCH_QUEUE[appId]) {
      APP_PATCH_QUEUE[appId] = {
        seq: 0,
        inFlight: false,
        inFlightPromise: null,
        flushTimer: 0,
        retryBatchCount: 0,
        pendingPatch: null,
        pendingApply: false,
        lastWriteFailed: false,
        lastWriteError: '',
        lastConfirmedEntry: null,
        hasConfirmed: false,
      };
    }
    return APP_PATCH_QUEUE[appId];
  }

  function cloneEntrySafe(entry) {
    if (!entry || typeof entry !== 'object') return null;
    if (CP && typeof CP.cloneJsonSafe === 'function') return CP.cloneJsonSafe(entry);
    try { return JSON.parse(JSON.stringify(entry)); } catch (_) { return Object.assign({}, entry); }
  }

  var RHINE_ACCENT_DOM_CACHE = { stageEl: null, panelEl: null, btns: null, chatQ: null, navAct: null, topLine: null, b02: null, seal: null };

  function applyOptimisticEntry(appId, patch) {
    if (!state.v5Store) state.v5Store = { version: 5, global: {}, apps: {} };
    if (!state.v5Store.apps) state.v5Store.apps = {};
    var prev = state.v5Store.apps[appId] || null;
    var q = getAppQueue(appId);
    if (!q.hasConfirmed) {
      q.lastConfirmedEntry = cloneEntrySafe(prev);
      q.hasConfirmed = true;
    }
    // O(1) zero-clone fast path for pure Rhine accent switches on an already-independent app entry
    if (
      prev &&
      !prev.inheritGlobal &&
      prev.overrides &&
      prev.overrides.rhine &&
      patch &&
      patch.rhine &&
      typeof patch.rhine.accent === 'string' &&
      Object.keys(patch).length === 1 &&
      Object.keys(patch.rhine).length === 1
    ) {
      prev.overrides.rhine.accent = patch.rhine.accent;
      return prev;
    }
    if (CP && typeof CP.applyAppEntryPatch === 'function') {
      state.v5Store.apps[appId] = CP.applyAppEntryPatch(prev, patch || {});
      return state.v5Store.apps[appId];
    }
    var p = prev || { inheritGlobal: true, skinEnabled: true, overrides: {} };
    var nextOverrides = Object.assign({}, p.inheritGlobal ? {} : (p.overrides || {}), patch);
    delete nextOverrides.skinEnabled;
    delete nextOverrides.inheritGlobal;
    var nextEnabled = patch.skinEnabled != null ? Boolean(patch.skinEnabled) : (p.skinEnabled !== false);
    state.v5Store.apps[appId] = { inheritGlobal: false, skinEnabled: nextEnabled, overrides: nextOverrides };
    return state.v5Store.apps[appId];
  }

  function showApplyFeedbackToast(info) {
    if (CP && typeof CP.formatApplyFeedback === 'function') {
      var fb = CP.formatApplyFeedback(info);
      showToast(fb.text);
      return fb;
    }
    if (!info.saveOk) { showToast('保存失败，已恢复上次保存的值'); return { kind: 'save-failed' }; }
    if (info.applyResult && info.applyResult.yielded) { showToast('已保存。' + info.appName + ' 正由其他换肤插件管理'); return { kind: 'yielded' }; }
    if (info.skinEnabled === false) { showToast('已保存。' + info.appName + ' 当前仍处于暂停状态'); return { kind: 'paused' }; }
    if (info.applyResult && info.applyResult.ok && !info.applyResult.skipped) { showToast('已应用到 ' + info.appName); return { kind: 'applied' }; }
    showToast('已保存 · ' + info.appName);
    return { kind: 'saved' };
  }

  var PARTIAL_UI_RAF = 0;
  var PARTIAL_UI_HINT = '';

  function setSaveStatusPill(text, appId) {
    var aid = appId || state.selectedAppId;
    if (aid && text) {
      if (!state.saveStatusByApp) state.saveStatusByApp = {};
      state.saveStatusByApp[aid] = text;
    }
    if (appId && appId !== state.selectedAppId) return;
    var el = document.getElementById('ds-save-status-pill');
    if (el && text && el.textContent !== text) el.textContent = text;
  }

  function resolveRhineAccentHex(rh, isLight) {
    if (!rh) return isLight ? '#e46f24' : '#f0893e';
    if (rh.accent === 'life') return isLight ? '#5f9420' : '#7fb23a';
    if (rh.accent === 'ocean') return isLight ? '#2f6bd8' : '#5a8ef0';
    if (rh.accent === 'crimson') return isLight ? '#d63a4f' : '#e8606f';
    if (rh.accent === 'custom' && rh.accentColor) return rh.accentColor;
    return isLight ? '#e46f24' : '#f0893e';
  }

  function setBtnActiveState(el, on) {
    var nextStr = on ? 'true' : 'false';
    if (el.classList.contains('active') !== on) el.classList.toggle('active', on);
    if (el.getAttribute('aria-pressed') !== nextStr) el.setAttribute('aria-pressed', nextStr);
  }

  function ensureRhineAccentDomCache() {
    var stageEl = document.getElementById('ds-stage-wrap');
    var panelEl = document.getElementById('ds-rhine-panel');
    if (RHINE_ACCENT_DOM_CACHE.stageEl !== stageEl || (RHINE_ACCENT_DOM_CACHE.topLine && !RHINE_ACCENT_DOM_CACHE.topLine.isConnected)) {
      RHINE_ACCENT_DOM_CACHE.stageEl = stageEl;
      RHINE_ACCENT_DOM_CACHE.chatQ = stageEl ? stageEl.querySelector('.ds-mock-chat-q') : null;
      RHINE_ACCENT_DOM_CACHE.navAct = stageEl ? stageEl.querySelector('.ds-mock-nav-item.active') : null;
      RHINE_ACCENT_DOM_CACHE.topLine = stageEl ? stageEl.querySelector('.rc-top-line') : null;
      RHINE_ACCENT_DOM_CACHE.b02 = stageEl ? stageEl.querySelector('.rc-b02') : null;
      RHINE_ACCENT_DOM_CACHE.seal = stageEl ? stageEl.querySelector('.rc-seal') : null;
    }
    if (RHINE_ACCENT_DOM_CACHE.panelEl !== panelEl) {
      RHINE_ACCENT_DOM_CACHE.panelEl = panelEl;
      RHINE_ACCENT_DOM_CACHE.btns = panelEl ? Array.prototype.slice.call(panelEl.querySelectorAll('[data-rhine-prop="accent"]')) : [];
    }
    return RHINE_ACCENT_DOM_CACHE;
  }

  function applyRhineAccentColorsTargeted(stageEl, rhHex) {
    if (!stageEl || !rhHex) return;
    // Write direct non-inherited leaf properties (zero custom-property cascade, zero color-mix recalc, zero layout)
    var c = ensureRhineAccentDomCache();
    if (c.chatQ && c.chatQ.style.backgroundColor !== rhHex) c.chatQ.style.backgroundColor = rhHex;
    if (c.navAct) {
      if (c.navAct.style.color !== rhHex) c.navAct.style.color = rhHex;
      if (c.navAct.style.borderLeftColor !== rhHex) c.navAct.style.borderLeftColor = rhHex;
    }
    if (c.topLine && c.topLine.style.backgroundColor !== rhHex) c.topLine.style.backgroundColor = rhHex;
    if (c.b02 && c.b02.style.borderColor !== rhHex) c.b02.style.borderColor = rhHex;
    if (c.seal && c.seal.style.color !== rhHex) c.seal.style.color = rhHex;
  }

  function applyRhineAccentFastNow() {
    var isLight = document.documentElement.getAttribute('data-prism-theme') === 'light';
    var store = state.v5Store && state.v5Store.global ? state.v5Store : state.v4Store;
    var gRh = (store && store.global && store.global.rhine) || {};
    var appEntry = (store && store.apps && store.apps[state.selectedAppId]) || null;
    var aRh = (appEntry && !appEntry.inheritGlobal && appEntry.overrides && appEntry.overrides.rhine) || {};
    var draft = RHINE_DRAFT_BY_APP[state.selectedAppId] || null;
    var accent = (draft && draft.accent) || aRh.accent || gRh.accent || 'rhine';
    var accentColor = (draft && draft.accentColor) || aRh.accentColor || gRh.accentColor || '#e46f24';
    var rhHex = resolveRhineAccentHex({ accent: accent, accentColor: accentColor }, isLight);

    var c = ensureRhineAccentDomCache();
    var btns = c.btns || [];
    for (var i = 0; i < btns.length; i++) {
      setBtnActiveState(btns[i], btns[i].getAttribute('data-rhine-val') === accent);
    }
    if (c.stageEl && c.stageEl.classList.contains('rhine-active')) {
      applyRhineAccentColorsTargeted(c.stageEl, rhHex);
    }
  }

  function applyPartialAppearanceUpdateNow() {
    var hint = PARTIAL_UI_HINT;
    PARTIAL_UI_RAF = 0;
    PARTIAL_UI_HINT = '';
    if (hint === 'rhine-accent') {
      applyRhineAccentFastNow();
      return;
    }
    var app = currentApp();
    var cfg = currentConfig();
    applyAmbientAccent(cfg);

    var isLight = document.documentElement.getAttribute('data-prism-theme') === 'light';
    var rh = getRhineWithDraft(app.id, cfg);
    var isRhineActive = Boolean(rh.enabled);
    var rhHex = resolveRhineAccentHex(rh, isLight);
    var sch = schemeInfoOf(cfg.colorScheme);

    // 1. Update active button chips & aria-pressed in-place without redundant DOM mutations
    var modeBtns = document.querySelectorAll('[data-skin-mode]');
    for (var mi = 0; mi < modeBtns.length; mi++) {
      setBtnActiveState(modeBtns[mi], (cfg.skinMode || 'hybrid') === modeBtns[mi].getAttribute('data-skin-mode'));
    }
    var sceneBtns = document.querySelectorAll('[data-scene-preset]');
    for (var sci = 0; sci < sceneBtns.length; sci++) {
      setBtnActiveState(sceneBtns[sci], (cfg.preset || 'islands') === sceneBtns[sci].getAttribute('data-scene-preset'));
    }
    var schemeBtns = document.querySelectorAll('[data-scheme]');
    for (var i = 0; i < schemeBtns.length; i++) {
      setBtnActiveState(schemeBtns[i], (cfg.colorScheme || 'prism-default') === schemeBtns[i].getAttribute('data-scheme'));
    }
    var filterBtns = document.querySelectorAll('[data-filter-preset]');
    for (var fi = 0; fi < filterBtns.length; fi++) {
      setBtnActiveState(filterBtns[fi], (cfg.filterPreset || 'none') === filterBtns[fi].getAttribute('data-filter-preset'));
    }
    var rhBtns = document.querySelectorAll('[data-rhine-prop]');
    for (var ri = 0; ri < rhBtns.length; ri++) {
      var rp = rhBtns[ri].getAttribute('data-rhine-prop');
      var rv = rhBtns[ri].getAttribute('data-rhine-val');
      setBtnActiveState(rhBtns[ri], String(rh[rp] || '') === String(rv || ''));
    }
    var rhLbl = document.getElementById('ds-rhine-enabled-label');
    var nextRhLbl = isRhineActive ? '已启用' : '已关闭';
    if (rhLbl && rhLbl.textContent !== nextRhLbl) rhLbl.textContent = nextRhLbl;

    // 2. Update preview stage in-place (avoid rebuilding archival SVG DOM when only accent changes)
    var stageEl = document.getElementById('ds-stage-wrap');
    if (stageEl) {
      if (stageEl.classList.contains('rhine-active') !== isRhineActive) stageEl.classList.toggle('rhine-active', isRhineActive);
      var wantLightCls = isRhineActive && isLight;
      var wantDarkCls = isRhineActive && !isLight;
      if (stageEl.classList.contains('rhine-light') !== wantLightCls) stageEl.classList.toggle('rhine-light', wantLightCls);
      if (stageEl.classList.contains('rhine-dark') !== wantDarkCls) stageEl.classList.toggle('rhine-dark', wantDarkCls);

      var slotEl = document.getElementById('ds-rhine-stage-slot');
      if (slotEl) {
        var slotSig = isRhineActive
          ? ('1|' + (rh.chatBackground || 'grid') + '|' + (rh.rhineCode || '') + '|' + (rh.rhineTitle || '') + '|' + app.name + '|' + (isLight ? 'L' : 'D'))
          : '0';
        var existingCanvas = slotEl.firstElementChild;
        if (slotSig === LAST_RHINE_SLOT_SIG && isRhineActive && existingCanvas) {
          applyRhineAccentColorsTargeted(stageEl, rhHex);
        } else {
          LAST_RHINE_SLOT_SIG = slotSig;
          if (isRhineActive && window.__PRISM_RHINE_RUNTIME__ && typeof window.__PRISM_RHINE_RUNTIME__.renderPreviewStageOverlay === 'function') {
            slotEl.innerHTML = window.__PRISM_RHINE_RUNTIME__.renderPreviewStageOverlay(rh, app.name, isLight);
            applyRhineAccentColorsTargeted(stageEl, rhHex);
          } else if (slotEl.innerHTML !== '') {
            slotEl.innerHTML = '';
          }
        }
      }
      if (!isRhineActive && stageEl.style.getPropertyValue('--ds-rl-accent')) {
        stageEl.style.removeProperty('--ds-rl-accent');
      }

      var mockWin = document.getElementById('ds-mock-window');
      if (mockWin && mockWin.classList.contains('light-preview') !== isLight) mockWin.classList.toggle('light-preview', isLight);

      var titleEl = document.getElementById('ds-preview-title');
      var nextTitle = app.name + (isRhineActive ? ' · RHINE LAB' : ' · v5 效果预览');
      if (titleEl && titleEl.textContent !== nextTitle) titleEl.textContent = nextTitle;

      var badgeEl = document.getElementById('ds-preview-mode-badge');
      if (badgeEl) {
        var blurPx = cfg.glassSurfaces === false ? 0 : Math.max(0, Math.min(24, Math.round(Number(cfg.glassBlur != null ? cfg.glassBlur : 8))));
        var nextBadge = isRhineActive ? ('莱茵 · ' + (rh.chatBackground || 'grid')) : (blurPx === 0 ? '0px 原画超清' : ('毛玻璃 ' + blurPx + 'px'));
        if (badgeEl.textContent !== nextBadge) badgeEl.textContent = nextBadge;
      }

      var baseRgb = isLight ? '248, 250, 255' : sch.panelBg;
      var rawGlassOpacity = Number(cfg.glassOpacity != null ? cfg.glassOpacity : 0.56);
      var clarityPct = Math.max(4, Math.min(80, Math.round((1 - rawGlassOpacity) * 100)));
      var gAlpha = Math.max(0.16, Math.min(0.96, (100 - clarityPct) / 100));
      var paneAlpha = Math.max(0.14, Math.min(0.88, gAlpha * 0.78));
      var barBg = 'rgba(' + baseRgb + ', ' + Math.min(0.94, paneAlpha + 0.10).toFixed(2) + ')';
      var sideBg = 'rgba(' + baseRgb + ', ' + Math.min(0.92, paneAlpha + 0.06).toFixed(2) + ')';
      var paneBg = 'rgba(' + baseRgb + ', ' + paneAlpha.toFixed(2) + ')';
      var pBar = document.getElementById('ds-preview-bar');
      var pSide = document.getElementById('ds-preview-side');
      var pPane = document.getElementById('ds-preview-pane');
      if (pBar && pBar.style.background !== barBg) pBar.style.background = barBg;
      if (pSide && pSide.style.background !== sideBg) pSide.style.background = sideBg;
      if (pPane && pPane.style.background !== paneBg) pPane.style.background = paneBg;
    }
  }

  function schedulePartialAppearanceUpdate(hint) {
    if (!PARTIAL_UI_RAF) {
      PARTIAL_UI_HINT = hint || '';
      PARTIAL_UI_RAF = requestAnimationFrame(applyPartialAppearanceUpdateNow);
    } else if (!hint || (PARTIAL_UI_HINT && PARTIAL_UI_HINT !== hint)) {
      PARTIAL_UI_HINT = '';
    }
  }

  function flushAppPatchQueue(targetAppId) {
    var q = getAppQueue(targetAppId);
    if (q.inFlight) return q.inFlightPromise || Promise.resolve();
    if (!q.pendingPatch) return Promise.resolve();
    var batchPatch = q.pendingPatch;
    var wantApply = q.pendingApply;
    q.pendingPatch = null;
    q.pendingApply = false;
    q.inFlight = true;
    q.lastWriteFailed = false;
    q.lastWriteError = '';
    var reqSeq = q.seq;
    var targetAppName = appNameById(targetAppId);
    setSaveStatusPill('保存中…', targetAppId);

    var p = apiJson('/api/apps/' + encodeURIComponent(targetAppId) + '/config', {
      method: 'POST',
      body: batchPatch,
    }).then(function (res) {
      q.retryBatchCount = 0;
      q.lastWriteFailed = false;
      q.lastWriteError = '';
      if (!state.v5Store.apps) state.v5Store.apps = {};
      if (batchPatch && (batchPatch.inheritGlobal === true || batchPatch.clearOverrides === true || batchPatch.restoreSavedOverrides === true)) {
        clearRhineDraft(targetAppId);
      } else if (batchPatch && batchPatch.rhine && typeof batchPatch.rhine === 'object') {
        clearRhineDraft(targetAppId, batchPatch.rhine);
      }
      if (res && res.entry) {
        q.lastConfirmedEntry = cloneEntrySafe(res.entry);
        q.hasConfirmed = true;
        if (q.seq === reqSeq && !q.pendingPatch) {
          state.v5Store.apps[targetAppId] = res.entry;
          if (state.selectedAppId === targetAppId) {
            updateScopeStripInPlace();
            schedulePartialAppearanceUpdate();
          }
        }
      }
      var confirmedEnabled = res && res.entry ? res.entry.skinEnabled !== false : true;
      if (wantApply && confirmedEnabled) {
        return apiJson('/api/apps/' + encodeURIComponent(targetAppId) + '/apply', {
          method: 'POST',
          body: {},
        }).then(function (r) {
          var isApplyFail = Boolean(r && (r.applyFailed || (r.ok === false && !r.skipped && r.reason !== 'not-debuggable' && r.reason !== 'not-running' && r.reason !== 'dsh-plugin-disabled' && r.reason !== 'waiting-window')));
          if (q.seq === reqSeq && !q.pendingPatch) {
            var fb = showApplyFeedbackToast({
              appName: targetAppName,
              saveOk: true,
              skinEnabled: confirmedEnabled,
              applyAttempted: true,
              applyResult: r,
            });
            setSaveStatusPill(isApplyFail || fb.kind === 'apply-failed' ? '已保存（应用失败）' : (fb.kind === 'applied' ? '已生效' : '已保存'), targetAppId);
          } else if (isApplyFail) {
            setSaveStatusPill('已保存（应用失败）', targetAppId);
          }
          if (isApplyFail) return loadState();
        }).catch(function (applyErr) {
          if (q.seq === reqSeq && !q.pendingPatch) {
            showApplyFeedbackToast({
              appName: targetAppName,
              saveOk: true,
              skinEnabled: confirmedEnabled,
              applyAttempted: true,
              applyResult: { ok: false, error: applyErr && applyErr.message },
            });
          }
          setSaveStatusPill('已保存（应用失败）', targetAppId);
          return loadState();
        });
      }
      if (q.seq === reqSeq && !q.pendingPatch) {
        if (wantApply && !confirmedEnabled) {
          showApplyFeedbackToast({
            appName: targetAppName,
            saveOk: true,
            skinEnabled: false,
            applyAttempted: false,
          });
          setSaveStatusPill('已保存（暂停中）', targetAppId);
        } else {
          setSaveStatusPill('已保存', targetAppId);
        }
      }
    }).catch(function (err) {
      if (q.pendingPatch) {
        if (q.retryBatchCount < 1) {
          // Re-merge failed batch underneath newer queued patch so transient failures (e.g. disk EPERM) never silently drop earlier edits
          q.pendingPatch = CP && typeof CP.mergeConfigPatch === 'function'
            ? CP.mergeConfigPatch(batchPatch, q.pendingPatch)
            : Object.assign({}, batchPatch, q.pendingPatch);
          q.pendingApply = Boolean(q.pendingApply || wantApply);
          q.retryBatchCount += 1;
          return;
        }
        // Retry budget exhausted while newer edits remain queued: rollback failed batch fields and surface explicit warning
        q.retryBatchCount = 0;
        q.lastWriteFailed = true;
        q.lastWriteError = (err && err.message) ? err.message : '保存失败';
        if (!state.v5Store.apps) state.v5Store.apps = {};
        var baseEntry = q.lastConfirmedEntry ? cloneEntrySafe(q.lastConfirmedEntry) : null;
        state.v5Store.apps[targetAppId] = CP && typeof CP.applyAppEntryPatch === 'function'
          ? CP.applyAppEntryPatch(baseEntry, q.pendingPatch)
          : Object.assign({}, baseEntry || { inheritGlobal: false, skinEnabled: true, overrides: {} }, { overrides: q.pendingPatch });
        clearRhineDraft(targetAppId);
        setSaveStatusPill('部分保存失败', targetAppId);
        if (state.selectedAppId === targetAppId) {
          updateScopeStripInPlace();
          schedulePartialAppearanceUpdate();
          setSaveStatusPill('部分保存失败', targetAppId);
        }
        showToast('部分修改保存失败，已恢复未保存项');
        return;
      }
      if (q.seq === reqSeq && !q.pendingPatch) {
        q.retryBatchCount = 0;
        q.lastWriteFailed = true;
        q.lastWriteError = (err && err.message) ? err.message : '保存失败';
        if (!state.v5Store.apps) state.v5Store.apps = {};
        if (q.lastConfirmedEntry) state.v5Store.apps[targetAppId] = cloneEntrySafe(q.lastConfirmedEntry);
        else delete state.v5Store.apps[targetAppId];
        clearRhineDraft(targetAppId);
        if (state.selectedAppId === targetAppId) {
          var revertedCfg = currentConfig();
          var revertedRh = getEffectiveRhine(revertedCfg);
          var shouldShowRhine = Boolean(revertedCfg && (revertedCfg.skinMode === 'rhine-lab' || revertedRh.enabled));
          var hasRhineDom = Boolean(document.getElementById('ds-rhine-panel'));
          if (shouldShowRhine !== hasRhineDom) {
            renderMainOnly({ preserveScroll: true });
          } else {
            updateScopeStripInPlace();
            schedulePartialAppearanceUpdate();
          }
          setSaveStatusPill('保存失败已恢复', targetAppId);
        } else {
          setSaveStatusPill('保存失败已恢复', targetAppId);
        }
        showApplyFeedbackToast({
          appName: targetAppName,
          saveOk: false,
          saveError: err && err.message ? err.message : '',
        });
      }
    }).finally(function () {
      q.inFlight = false;
      q.inFlightPromise = null;
      if (q.pendingPatch && !q.flushTimer) flushAppPatchQueue(targetAppId);
    });
    q.inFlightPromise = p;
    return p;
  }

  function waitForAppQueueSettled(targetAppId, opts) {
    opts = opts || {};
    var q = getAppQueue(targetAppId);
    function step() {
      if (q.flushTimer) {
        clearTimeout(q.flushTimer);
        q.flushTimer = 0;
        if (opts.clearPendingApply) q.pendingApply = false;
      }
      if (q.inFlight && q.inFlightPromise) {
        return q.inFlightPromise.then(step, step);
      }
      if (q.pendingPatch) {
        if (opts.clearPendingApply) q.pendingApply = false;
        return flushAppPatchQueue(targetAppId).then(step, step);
      }
      return Promise.resolve({
        ok: !q.lastWriteFailed,
        error: q.lastWriteError || '',
        seq: q.seq,
      });
    }
    return step();
  }

  function patchCurrentAppConfig(patch, andApply, opts) {
    opts = opts || {};
    var targetAppId = opts.appId || state.selectedAppId;
    var q = getAppQueue(targetAppId);
    q.seq += 1;
    applyOptimisticEntry(targetAppId, patch);
    if (!opts.skipRender && state.selectedAppId === targetAppId) {
      renderMainOnly({ preserveScroll: true });
    } else if (state.selectedAppId === targetAppId) {
      updateScopeStripInPlace();
    }
    if (q.pendingPatch && q.pendingPatch.rhine && patch && patch.rhine && Object.keys(patch).length === 1 && Object.keys(patch.rhine).length === 1 && typeof patch.rhine.accent === 'string') {
      q.pendingPatch.rhine.accent = patch.rhine.accent;
    } else {
      q.pendingPatch = q.pendingPatch
        ? (CP && typeof CP.mergeConfigPatch === 'function' ? CP.mergeConfigPatch(q.pendingPatch, patch) : Object.assign({}, q.pendingPatch, patch))
        : cloneEntrySafe(patch);
    }
    q.pendingApply = Boolean(q.pendingApply || andApply);
    var coalesceMs = Number(opts.coalesceMs || 0);
    if (coalesceMs > 0) {
      if (q.flushTimer) clearTimeout(q.flushTimer);
      q.flushTimer = setTimeout(function () {
        q.flushTimer = 0;
        flushAppPatchQueue(targetAppId);
      }, coalesceMs);
      return Promise.resolve();
    }
    if (q.flushTimer) {
      clearTimeout(q.flushTimer);
      q.flushTimer = 0;
    }
    return flushAppPatchQueue(targetAppId);
  }

  function patchGlobalV5(patch, opts) {
    opts = opts || {};
    return apiJson('/api/v5/config', { method: 'POST', body: { global: patch } }).then(function (res) {
      if (res && res.v5Store) state.v5Store = res.v5Store;
      if (res && res.v4Store) state.v4Store = res.v4Store;
      if (res && (res.applyFailed || res.ok === false)) {
        setSaveStatusPill('已保存（应用失败）');
        showToast('已保存设置，但应用失败：' + (res.error || '请重试'));
        return loadState();
      }
      state.saveStatusByApp = {};
      if (!opts.silent) renderMainOnly({ preserveScroll: true });
    }).catch(function (err) {
      showToast((err && err.message) || '更新失败');
      return loadState();
    });
  }

  function applyAppNow(appId, opts) {
    var targetId = appId || state.selectedAppId;
    var targetName = appNameById(targetId);
    return waitForAppQueueSettled(targetId, { clearPendingApply: true }).then(function (settled) {
      if (!settled.ok) {
        showToast('「' + targetName + '」保存未成功，请先重试保存后再应用');
        return;
      }
      return apiJson('/api/apps/' + encodeURIComponent(targetId) + '/apply', {
        method: 'POST',
        body: { enable: true, force: Boolean(opts && opts.force) },
      }).then(function (r) {
        var fb = showApplyFeedbackToast({
          appName: targetName,
          saveOk: true,
          skinEnabled: true,
          applyAttempted: true,
          applyResult: r,
        });
        if (state.selectedAppId === targetId) {
          var isApplyFail = Boolean((r && r.applyFailed) || fb.kind === 'apply-failed');
          setSaveStatusPill(isApplyFail ? '已保存（应用失败）' : (fb.kind === 'applied' ? '已生效' : '已保存'), targetId);
        } else {
          setSaveStatusPill((r && r.applyFailed) || fb.kind === 'apply-failed' ? '已保存（应用失败）' : (fb.kind === 'applied' ? '已生效' : '已保存'), targetId);
        }
        return loadState();
      });
    }).catch(function (err) {
      showApplyFeedbackToast({
        appName: targetName,
        saveOk: true,
        skinEnabled: true,
        applyAttempted: true,
        applyResult: { ok: false, error: err && err.message },
      });
      setSaveStatusPill('已保存（应用失败）', targetId);
      return loadState();
    });
  }

  function loadShortcutStatus() {
    var app = currentApp();
    if (!app || app.channel === 'msix') { state.shortcutInfo = null; return; }
    var reqAppId = app.id;
    apiJson('/api/apps/' + encodeURIComponent(reqAppId) + '/shortcuts').then(function (info) {
      if (state.selectedAppId !== reqAppId) return;
      state.shortcutInfo = info;
    }).catch(function () {});
  }

  function loadGallery() {
    state.galleryLoading = true;
    state.galleryError = '';
    renderMainOnly({ preserveScroll: true });
    apiJson('/api/gallery?limit=18&q=' + encodeURIComponent(state.searchQuery.trim())).then(function (data) {
      state.galleryLoading = false;
      state.galleryError = data && data.ok === false ? (data.error || '加载失败') : '';
      state.galleryItems = Array.isArray(data.items) ? data.items : [];
      renderMainOnly({ preserveScroll: true });
    }).catch(function (err) {
      state.galleryLoading = false;
      state.galleryError = err.message || '加载失败';
      renderMainOnly({ preserveScroll: true });
    });
  }

  function uploadLocalFile(f) {
    if (!f) return;
    apiFetch('/api/library/upload?filename=' + encodeURIComponent(f.name), {
      method: 'POST',
      headers: { 'Content-Type': f.type || 'application/octet-stream', 'X-Filename': encodeURIComponent(f.name) },
      body: f,
    }).then(function (r) { return r.json(); }).then(function (res) {
      showToast('壁纸已导入并选中');
      loadState().then(function () {
        if (res && res.item && res.item.id) {
          patchCurrentAppConfig({ activeWallpaperId: res.item.id, wallpaperId: res.item.id, skinEnabled: true }, true);
        }
      });
    }).catch(function (err) { showToast('导入失败：' + err.message); });
  }

  function setNestedPatch(pathStr, value) {
    var parts = pathStr.split('.');
    var out = {};
    var cur = out;
    for (var i = 0; i < parts.length - 1; i += 1) {
      cur[parts[i]] = {};
      cur = cur[parts[i]];
    }
    cur[parts[parts.length - 1]] = value;
    return out;
  }

  // Do not replace a focused input while an IME candidate is being composed.
  function bindSearch(root, selector, key) {
    var el = root.querySelector(selector);
    if (!el) return;
    var composing = false;
    function commit(e) {
      if (composing || (e.type === 'input' && e.isComposing) || !el.isConnected || state[key] === el.value) return;
      var start = el.selectionStart;
      var end = el.selectionEnd;
      state[key] = el.value;
      renderMainOnly({ preserveScroll: true });
      var next = document.querySelector(selector);
      if (!next) return;
      next.focus({ preventScroll: true });
      if (start !== null) next.setSelectionRange(start, end);
    }
    el.addEventListener('compositionstart', function () { composing = true; });
    el.addEventListener('compositionend', function (e) { composing = false; commit(e); });
    el.addEventListener('input', commit);
  }

  function bindEvents(root, mainOnly) {
    root.querySelectorAll('[data-tab], [data-skin-mode], [data-scene-preset], [data-scheme], [data-filter-preset], [data-studio-mode], [data-app-id], [data-rhine-prop]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.classList.contains('active')));
    });
    root.querySelectorAll('input[type="range"],select').forEach(function (control) {
      var field = control.closest('.ds-slider-box, .ds-v5-field');
      var label = field && field.querySelector('.ds-slider-head span, label span');
      if (label && !control.hasAttribute('aria-label')) control.setAttribute('aria-label', label.textContent);
    });
    root.querySelectorAll('.ds-input[placeholder]').forEach(function (input) {
      if (!input.hasAttribute('aria-label')) input.setAttribute('aria-label', input.placeholder);
    });
    root.querySelectorAll('img[data-fallback-src]').forEach(function (img) {
      img.addEventListener('error', function () {
        var fb = img.getAttribute('data-fallback-src');
        if (fb && img.src !== fb) { img.removeAttribute('data-fallback-src'); img.src = fb; }
      });
    });
    root.querySelectorAll('img[data-app-icon]').forEach(function (img) {
      img.addEventListener('load', function () { detectAndApplyIconTone(img); });
      if (img.complete && img.naturalWidth > 0) detectAndApplyIconTone(img);
    });

    if (!mainOnly) {
      var rows = Array.prototype.slice.call(root.querySelectorAll('.ds-app-row[data-app-id]'));
      rows.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var nextId = btn.getAttribute('data-app-id');
          if (nextId === state.selectedAppId) return;
          clearRhineDraft(state.selectedAppId);
          state.selectedAppId = nextId;
          state.shortcutInfo = null;
          rows.forEach(function (r) {
            r.classList.toggle('active', r === btn);
            r.setAttribute('aria-pressed', String(r === btn));
          });
          positionSidebarIndicator(true);
          renderMainOnly({});
          loadShortcutStatus();
          loadDshPluginStatus();
        });
      });
    }

    root.querySelectorAll('[data-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var nextTab = btn.getAttribute('data-tab');
        if (nextTab === state.activeTab) return;
        state.activeTab = nextTab;
        renderMainOnly({});
        var currentTab = document.querySelector('.ds-tab.active');
        if (currentTab) currentTab.focus({ preventScroll: true });
        if (nextTab === 'analytics' && !state.analyticsData) loadAnalytics();
        if (nextTab === 'apps' && !state.updaterStatus) loadUpdaterStatus();
      });
    });

    root.querySelectorAll('[data-studio-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.studioMode = btn.getAttribute('data-studio-mode');
        if (state.studioMode === 'classic' && !state.galleryItems.length) loadGallery();
        else renderMainOnly({ preserveScroll: true });
      });
    });

    root.querySelectorAll('[data-skin-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var mode = btn.getAttribute('data-skin-mode');
        var cur = currentConfig();
        var presetMods = MODE_PRESET_MODULES[mode] || MODE_PRESET_MODULES.hybrid;
        var patch = { skinMode: mode, modules: Object.assign({}, presetMods) };
        if (mode === 'codex-minimal') {
          patch.colorScheme = 'codex';
          patch.codexNativeGeometry = true;
          patch.rhine = { enabled: false };
        } else if (mode === 'rhine-lab') {
          patch.glassSurfaces = false;
          if (cur.colorScheme !== 'rhine-warm' && cur.colorScheme !== 'rhine-dark') {
            patch.colorScheme = 'rhine-warm';
          }
          patch.themeMode = 'auto';
          patch.rhine = { enabled: true, uiDetails: true };
        } else if (cur.skinMode === 'rhine-lab') {
          patch.rhine = { enabled: false };
        }
        patchCurrentAppConfig(patch, true);
      });
    });

    function commitRhineField(fieldPatch, andApply, opts) {
      var o = Object.assign({ skipRender: true }, opts || {});
      patchCurrentAppConfig({ rhine: fieldPatch }, andApply !== false, o);
      if (o.skipRender) schedulePartialAppearanceUpdate(o.uiHint || '');
    }

    root.querySelectorAll('[data-rhine-prop]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var prop = btn.getAttribute('data-rhine-prop');
        var val = btn.getAttribute('data-rhine-val');
        var p = {};
        p[prop] = val;
        commitRhineField(p, true, { skipRender: true, coalesceMs: 55, uiHint: prop === 'accent' ? 'rhine-accent' : '' });
      });
    });

    root.querySelectorAll('[data-rhine-select]').forEach(function (sel) {
      sel.addEventListener('change', function () {
        var p = {};
        p[sel.getAttribute('data-rhine-select')] = sel.value;
        commitRhineField(p, true, { skipRender: true });
      });
    });

    root.querySelectorAll('[data-rhine-check]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var key = cb.getAttribute('data-rhine-check');
        var p = {};
        p[key] = cb.checked;
        var needStructural = key === 'enabled' && !document.getElementById('ds-rhine-panel');
        commitRhineField(p, true, { skipRender: !needStructural });
      });
    });

    root.querySelectorAll('[data-rhine-input]').forEach(function (inp) {
      var field = inp.getAttribute('data-rhine-input');
      var composing = false;
      var lastCommittedVal = inp.value;
      var draftStateEl = document.getElementById('ds-rhine-draft-state');
      function updateDraft(val) {
        var aid = state.selectedAppId;
        if (!RHINE_DRAFT_BY_APP[aid]) RHINE_DRAFT_BY_APP[aid] = {};
        RHINE_DRAFT_BY_APP[aid][field] = val;
        if (draftStateEl) draftStateEl.textContent = '草稿已更新（试播立即生效）';
      }
      function commitIfChanged() {
        if (composing) return;
        var val = inp.value;
        updateDraft(val);
        if (val === lastCommittedVal) return;
        lastCommittedVal = val;
        var p = {};
        p[field] = val;
        commitRhineField(p, true, { skipRender: true });
        if (draftStateEl) draftStateEl.textContent = '已保存 · 点击画面或按 Esc 关闭';
      }
      inp.addEventListener('compositionstart', function () { composing = true; });
      inp.addEventListener('compositionend', function () {
        composing = false;
        commitIfChanged();
      });
      inp.addEventListener('input', function () {
        updateDraft(inp.value);
      });
      inp.addEventListener('change', function () {
        commitIfChanged();
      });
    });

    var previewKindSel = root.querySelector('#ds-rhine-preview-kind');
    if (previewKindSel) {
      previewKindSel.addEventListener('change', function () {
        rhinePreviewKindState = previewKindSel.value || 'splash-rhine';
      });
    }

    root.querySelectorAll('[data-rhine-preview]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var actionKind = btn.getAttribute('data-rhine-preview');
        var rt = window.__PRISM_RHINE_RUNTIME__;
        if (!rt) return;
        var curAppId = state.selectedAppId;
        var curCfg = currentConfig();
        // Flush any live DOM input values into draft before previewing so first click immediately shows edited identity!
        var liveDraft = Object.assign({}, RHINE_DRAFT_BY_APP[curAppId] || {});
        document.querySelectorAll('[data-rhine-input]').forEach(function (el) {
          var fk = el.getAttribute('data-rhine-input');
          if (fk) liveDraft[fk] = el.value;
        });
        var rh = Object.assign({}, getEffectiveRhine(curCfg), liveDraft, {
          enabled: true,
          motionTier: curCfg.motionTier || 'standard',
          ignoreReducedMotion: curCfg.motionTier !== 'off',
        });
        var selEl = document.getElementById('ds-rhine-preview-kind');
        var picked = (actionKind === 'run' || actionKind === 'fullscreen')
          ? ((selEl && selEl.value) || rhinePreviewKindState || 'splash-rhine')
          : actionKind;
        var inlineContainer = actionKind === 'fullscreen' ? document.body : (document.getElementById('ds-stage-wrap') || document.body);
        var playOpts = { container: inlineContainer, returnFocusTo: btn };
        if (picked === 'splash-rhine') rt.playSplash('rhine', rh, playOpts);
        else if (picked === 'splash-access') rt.playSplash('access', rh, playOpts);
        else if (picked === 'resume-scan') rt.playResume('scan', rh, playOpts);
        else if (picked === 'resume-iris') rt.playResume('iris', rh, playOpts);
        else if (picked === 'resume-glitch') rt.playResume('glitch', rh, playOpts);
      });
    });

    root.querySelectorAll('[data-module-toggle]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var key = cb.getAttribute('data-module-toggle');
        var modPatch = {};
        modPatch[key] = cb.checked;
        var nextPatch = { modules: modPatch };
        if (key === 'glassLayer') nextPatch.glassSurfaces = cb.checked;
        patchCurrentAppConfig(nextPatch, true);
      });
    });

    root.querySelectorAll('[data-lg-prop]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var prop = btn.getAttribute('data-lg-prop');
        var val = btn.getAttribute('data-lg-val');
        LIVE_LG_STATE[prop] = val;
        LAST_COMMITTED_LG_JSON = JSON.stringify(LIVE_LG_STATE);
        syncLiveLgToStore(LIVE_LG_STATE);
        patchGlobalV5({ appearance: { liquidGlass: Object.assign({}, LIVE_LG_STATE) } });
      });
    });

    root.querySelectorAll('input[data-lg-range]').forEach(function (inp) {
      var lgRaf = 0;
      var pendingVal = Number(inp.value);
      var prop = inp.getAttribute('data-lg-range');
      var min = Number(inp.min || 0);
      var max = Number(inp.max || 1);
      var stageWrapEl = document.getElementById('ds-stage-wrap');
      var lblEl = document.getElementById('val-lg-' + prop);
      var docRoot = document.documentElement;
      var isOpticalProp = prop === 'bend' || prop === 'depth' || prop === 'dispersion' || prop === 'zoom';
      var isCssReadProp = prop === 'blur' || prop === 'rimShine';
      var isDragging = false;
      var hasPending = false;
      function flushLgRange() {
        lgRaf = 0;
        var val = pendingVal;
        inp.style.setProperty('--pct', Math.max(0, Math.min(100, Math.round(((val - min) / (max - min)) * 100))) + '%');
        if (lblEl) {
          lblEl.textContent = prop === 'blur' ? (val + 'px')
            : prop === 'zoom' ? (val.toFixed(2) + '×')
            : prop === 'rimShine' ? (Math.round(val * 100) + '%')
            : val.toFixed(2);
        }
        if (isCssReadProp) {
          LAST_AMBIENT_SIG = '';
          docRoot.style.setProperty(prop === 'blur' ? '--lg-blur' : '--lg-rim-shine', prop === 'blur' ? (val + 'px') : String(val));
        }
        LIVE_LG_STATE[prop] = val;
        if (isOpticalProp) {
          LAST_AMBIENT_SIG = '';
          updateLiveLiquidGlassSvg(LIVE_LG_STATE, { commitField: false });
        }
      }
      function finishLgDrag(forceCommit) {
        if (stageWrapEl) stageWrapEl.classList.remove('is-dragging');
        if (lgRaf) {
          try { cancelAnimationFrame(lgRaf); } catch (_) {}
          flushLgRange();
        }
        var finalVal = Number(inp.value);
        LIVE_LG_STATE[prop] = finalVal;
        if (isOpticalProp) {
          updateLiveLiquidGlassSvg(LIVE_LG_STATE, { commitField: true });
        }
        if (forceCommit || isDragging || hasPending) {
          isDragging = false;
          hasPending = false;
          var serialized = JSON.stringify(LIVE_LG_STATE);
          if (serialized !== LAST_COMMITTED_LG_JSON) {
            LAST_COMMITTED_LG_JSON = serialized;
            syncLiveLgToStore(LIVE_LG_STATE);
            patchGlobalV5({ appearance: { liquidGlass: Object.assign({}, LIVE_LG_STATE) } }, { silent: true });
          }
        }
      }
      inp.addEventListener('pointerdown', function () {
        isDragging = true;
        if (stageWrapEl) stageWrapEl.classList.add('is-dragging');
      });
      inp.addEventListener('input', function () {
        pendingVal = Number(inp.value);
        hasPending = true;
        if (!lgRaf) lgRaf = requestAnimationFrame(flushLgRange);
      });
      inp.addEventListener('pointerup', function () { finishLgDrag(true); });
      inp.addEventListener('pointercancel', function () { finishLgDrag(false); });
      inp.addEventListener('blur', function () { finishLgDrag(false); });
      inp.addEventListener('change', function () { finishLgDrag(true); });
    });

    var modules = root.querySelector('.ds-modules-details');
    if (modules) modules.addEventListener('toggle', function () {
      if (modules.isConnected) state.modulesOpen = modules.open;
    });

    var advDrawer = root.querySelector('.prism-adv-drawer');
    if (advDrawer) {
      advDrawer.addEventListener('toggle', function () {
        if (!advDrawer.isConnected) return;
        state.v5DrawerOpen = advDrawer.open;
        if (advDrawer.open) {
          var advBody = advDrawer.querySelector('.ds-adv-body');
          if (advBody && advBody.getAttribute('data-adv-hydrated') !== '1') {
            advBody.innerHTML = renderLiquidGlassDrawerBody(currentConfig());
            advBody.setAttribute('data-adv-hydrated', '1');
            bindEvents(advBody, true);
          }
        }
      });
    }

    root.querySelectorAll('[data-font-zone]').forEach(function (sel) {
      sel.addEventListener('change', function () {
        var zone = sel.getAttribute('data-font-zone');
        var val = sel.value || 'default';
        var patch = { fontsMode: 'split' };
        if (zone === 'ui') {
          patch.uiFont = val === 'default' ? 'default' : 'custom';
          patch.uiFontCustom = val === 'default' ? '' : val;
        } else if (zone === 'chat') {
          patch.chatFont = val === 'default' ? 'default' : 'custom';
          patch.chatFontCustom = val === 'default' ? '' : val;
        } else if (zone === 'code') {
          patch.codeFontCustom = val === 'default' ? '' : val;
        }
        patchGlobalV5(patch);
      });
    });

    root.querySelectorAll('[data-v5-select]').forEach(function (sel) {
      sel.addEventListener('change', function () {
        var p = {};
        p[sel.getAttribute('data-v5-select')] = sel.value;
        patchGlobalV5(p);
      });
    });

    root.querySelectorAll('[data-v5-nested]').forEach(function (sel) {
      sel.addEventListener('change', function () {
        patchGlobalV5(setNestedPatch(sel.getAttribute('data-v5-nested'), sel.value));
      });
    });

    root.querySelectorAll('[data-v5-check]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        patchGlobalV5(setNestedPatch(cb.getAttribute('data-v5-check'), cb.checked));
      });
    });

    root.querySelectorAll('[data-micro-slot]').forEach(function (sel) {
      sel.addEventListener('change', function () {
        var slotName = sel.getAttribute('data-micro-slot');
        var curMicro = Object.assign({}, (currentConfig().microInteractions || {}));
        var nextSlots = Object.assign({}, curMicro.microSlots || {});
        nextSlots[slotName] = sel.value;
        patchGlobalV5({ microInteractions: Object.assign({}, curMicro, { microSlots: nextSlots }) });
      });
    });

    root.querySelectorAll('[data-toggle-micro-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-toggle-micro-id');
        var curMicro = Object.assign({}, (currentConfig().microInteractions || {}));
        var list = Array.isArray(curMicro.disabledIds) ? curMicro.disabledIds.slice() : [];
        var idx = list.indexOf(id);
        var nowOff = false;
        if (idx >= 0) { list.splice(idx, 1); nowOff = false; }
        else { list.push(id); nowOff = true; }
        var card = btn.closest('.ds-micro-card');
        if (card) card.classList.toggle('is-disabled', nowOff);
        btn.classList.toggle('is-on', !nowOff);
        btn.innerHTML = '<i class="ds-state-dot"></i>' + (nowOff ? '已禁用' : '已启用');
        patchGlobalV5({ microInteractions: Object.assign({}, curMicro, { disabledIds: list }) }, { silent: true });
      });
    });

    root.querySelectorAll('[data-toggle-widget]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-toggle-widget');
        var curMicro = Object.assign({}, (currentConfig().microInteractions || {}));
        var list = Array.isArray(curMicro.activeWidgets) ? curMicro.activeWidgets.slice() : [];
        var idx = list.indexOf(id);
        var nowPinned = false;
        if (idx >= 0) { list.splice(idx, 1); nowPinned = false; }
        else { list.push(id); nowPinned = true; }
        btn.classList.toggle('active', nowPinned);
        btn.textContent = nowPinned ? '已固定' : '挂到角落';
        patchGlobalV5({ microInteractions: Object.assign({}, curMicro, { activeWidgets: list }) }, { silent: true });
      });
    });

    root.querySelectorAll('[data-toggle-micro-cat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cat = btn.getAttribute('data-toggle-micro-cat');
        var curMicro = Object.assign({}, (currentConfig().microInteractions || {}));
        var cats = Object.assign({}, curMicro.categories || {});
        cats[cat] = cats[cat] === false;
        patchGlobalV5({ microInteractions: Object.assign({}, curMicro, { categories: cats }) });
      });
    });

    root.querySelectorAll('[data-widget-size]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var curMicro = Object.assign({}, (currentConfig().microInteractions || {}));
        var prefs = Object.assign({}, curMicro.widgetPrefs || {}, { size: btn.getAttribute('data-widget-size') });
        patchGlobalV5({ microInteractions: Object.assign({}, curMicro, { widgetPrefs: prefs }) });
      });
    });

    root.querySelectorAll('[data-micro-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var parts = String(btn.getAttribute('data-micro-filter') || 'all:all').split(':');
        state.microFilterSource = parts[0] || 'all';
        state.microFilterCat = parts[1] || 'all';
        if (!applyMicroFilterInPlace(root)) renderMainOnly({ preserveScroll: true });
      });
    });

    root.querySelectorAll('[data-micro-src]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.microFilterSource = btn.getAttribute('data-micro-src');
        if (!applyMicroFilterInPlace(root)) renderMainOnly({ preserveScroll: true });
      });
    });

    var widgetSpeedInp = root.querySelector('input[data-widget-speed]');
    if (widgetSpeedInp) {
      var speedRaf = 0;
      widgetSpeedInp.addEventListener('input', function () {
        if (speedRaf) return;
        speedRaf = requestAnimationFrame(function () {
          speedRaf = 0;
          var v = Number(widgetSpeedInp.value);
          widgetSpeedInp.style.setProperty('--pct', Math.round(((v - 0.5) / 1.5) * 100) + '%');
          var lbl = document.getElementById('val-widget-speed');
          if (lbl) lbl.textContent = v.toFixed(1) + '×';
          root.querySelectorAll('.um-loader').forEach(function (el) { el.style.setProperty('--speed', String(v)); });
        });
      });
      widgetSpeedInp.addEventListener('change', function () {
        var curMicro = Object.assign({}, (currentConfig().microInteractions || {}));
        var prefs = Object.assign({}, curMicro.widgetPrefs || {}, { speed: Number(widgetSpeedInp.value) });
        patchGlobalV5({ microInteractions: Object.assign({}, curMicro, { widgetPrefs: prefs }) }, { silent: true });
      });
    }

    var microSearchEl = root.querySelector('#ds-micro-search');
    if (microSearchEl) {
      var mComposing = false;
      var runMicroSearch = function (e) {
        if (mComposing || (e && e.type === 'input' && e.isComposing)) return;
        state.microSearch = microSearchEl.value;
        applyMicroFilterInPlace(root);
      };
      microSearchEl.addEventListener('compositionstart', function () { mComposing = true; });
      microSearchEl.addEventListener('compositionend', function (e) { mComposing = false; runMicroSearch(e); });
      microSearchEl.addEventListener('input', runMicroSearch);
    }

    root.querySelectorAll('[data-heat-view]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.analyticsHeatView = btn.getAttribute('data-heat-view') || '26w';
        renderMainOnly({ preserveScroll: true });
      });
    });

    root.querySelectorAll('[data-heat-date]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var d = btn.getAttribute('data-heat-date') || '';
        state.analyticsDateFilter = state.analyticsDateFilter === d ? '' : d;
        renderMainOnly({ preserveScroll: true });
      });
    });

    root.querySelectorAll('[data-req-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.analyticsReqFilter = btn.getAttribute('data-req-filter') || 'all';
        if (!applyReqFilterInPlace(root)) renderMainOnly({ preserveScroll: true });
      });
    });

    var reqSearchEl = root.querySelector('#ds-req-search');
    if (reqSearchEl) {
      var rComposing = false;
      var runReqSearch = function (e) {
        if (rComposing || (e && e.isComposing)) return;
        state.analyticsSearch = reqSearchEl.value;
        if (!applyReqFilterInPlace(root)) renderMainOnly({ preserveScroll: true });
      };
      reqSearchEl.addEventListener('compositionstart', function () { rComposing = true; });
      reqSearchEl.addEventListener('compositionend', function (e) { rComposing = false; runReqSearch(e); });
      reqSearchEl.addEventListener('input', runReqSearch);
    }

    var microBtnSel = root.querySelector('#ds-micro-btn-state');
    if (microBtnSel) {
      microBtnSel.addEventListener('change', function () {
        state.microButtonState = microBtnSel.value;
        renderMainOnly({ preserveScroll: true });
      });
    }

    root.querySelectorAll('[data-analytics-range]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        loadAnalytics(btn.getAttribute('data-analytics-range'));
      });
    });

    root.querySelectorAll('[data-dsh-plugin-action]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var act = btn.getAttribute('data-dsh-plugin-action');
        if (act === 'install') {
          apiJson('/api/apps/dsh/plugin/install', { method: 'POST', body: { consent: true, enable: true } }).then(function (r) {
            state.dshPluginStatus = r;
            showToast('DSH 原生插件安装成功');
            return applyAppNow('dsh', { force: false });
          }).catch(function (err) { showToast(err.message || '安装失败'); });
        } else if (act === 'toggle') {
          apiJson('/api/apps/dsh/plugin/toggle', { method: 'POST', body: {} }).then(function (r) {
            state.dshPluginStatus = r;
            renderMainOnly({ preserveScroll: true });
          });
        } else if (act === 'uninstall') {
          apiJson('/api/apps/dsh/plugin/uninstall', { method: 'POST', body: {} }).then(function (r) {
            state.dshPluginStatus = r;
            renderMainOnly({ preserveScroll: true });
          });
        }
      });
    });

    root.querySelectorAll('[data-scene-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var card = SCENE_CARDS.find(function (c) { return c.id === btn.getAttribute('data-scene-preset'); });
        if (card) patchCurrentAppConfig(card.patch, true);
      });
    });

    root.querySelectorAll('input[data-slider]').forEach(function (el) {
      var slRaf = 0;
      var slPending = Number(el.value);
      var key = el.getAttribute('data-slider');
      var min = Number(el.min || 0);
      var max = Number(el.max || 100);
      var stageWrapEl = document.getElementById('ds-stage-wrap');
      var curAtBind = currentConfig();
      var schAtBind = schemeInfoOf(curAtBind.colorScheme);
      var isLight = document.documentElement.getAttribute('data-prism-theme') === 'light';
      var baseRgb = isLight ? '248, 250, 255' : schAtBind.panelBg;
      var gLbl = key === 'glassClarity' ? document.getElementById('val-glass') : null;
      var bLbl = key === 'glassBlur' ? document.getElementById('val-blur') : null;
      var mockBlur = key === 'glassBlur' ? document.getElementById('ds-mock-blur') : null;
      var badgeEl = key === 'glassBlur' ? document.getElementById('ds-preview-mode-badge') : null;
      var pBar = (key === 'glassClarity' || key === 'glassBlur') ? document.getElementById('ds-preview-bar') : null;
      var pSide = (key === 'glassClarity' || key === 'glassBlur') ? document.getElementById('ds-preview-side') : null;
      var pPane = (key === 'glassClarity' || key === 'glassBlur') ? document.getElementById('ds-preview-pane') : null;
      var sLbl = key === 'scrimOpacity' ? document.getElementById('val-scrim') : null;
      var scEl = key === 'scrimOpacity' ? document.getElementById('ds-preview-scrim') : null;
      var lastBlurPx = key === 'glassBlur' ? Math.round(Number(el.value)) : -1;
      var lastCommittedVal = Number(el.value);
      var isDragging = false;
      var hasPending = false;
      var clearedBarSide = false;
      function restoreBlurSaturate(val) {
        var bPx = Math.round(val);
        var bf = bPx > 0 ? ('blur(' + bPx + 'px) saturate(1.32)') : 'none';
        if (pBar) { pBar.style.backdropFilter = bf; pBar.style.webkitBackdropFilter = bf; }
        if (pSide) { pSide.style.backdropFilter = bf; pSide.style.webkitBackdropFilter = bf; }
        if (pPane) { pPane.style.backdropFilter = bf; pPane.style.webkitBackdropFilter = bf; }
      }
      function flushSlider() {
        slRaf = 0;
        var v = slPending;
        if (key === 'glassBlur') {
          var bPx = Math.round(v);
          if (bPx === lastBlurPx) return;
          lastBlurPx = bPx;
          el.style.setProperty('--pct', Math.max(0, Math.min(100, Math.round(((v - min) / (max - min)) * 100))) + '%');
          if (mockBlur) mockBlur.textContent = bPx + 'px';
          if (bLbl) bLbl.textContent = bPx + 'px';
          if (badgeEl) badgeEl.textContent = bPx === 0 ? '0px 原画超清' : ('毛玻璃 ' + bPx + 'px');
          var bf = bPx > 0 ? ('blur(' + bPx + 'px)') : 'none';
          if (!clearedBarSide) {
            clearedBarSide = true;
            if (pBar) { pBar.style.backdropFilter = 'none'; pBar.style.webkitBackdropFilter = 'none'; }
            if (pSide) { pSide.style.backdropFilter = 'none'; pSide.style.webkitBackdropFilter = 'none'; }
          }
          if (pPane) { pPane.style.backdropFilter = bf; pPane.style.webkitBackdropFilter = bf; }
          return;
        }
        el.style.setProperty('--pct', Math.max(0, Math.min(100, Math.round(((v - min) / (max - min)) * 100))) + '%');
        if (key === 'glassClarity') {
          if (gLbl) gLbl.textContent = Math.round(v) + '%';
          var gAlpha = Math.max(0.16, Math.min(0.96, (100 - v) / 100));
          var paneA = Math.max(0.14, Math.min(0.88, gAlpha * 0.78));
          if (pBar) pBar.style.background = 'rgba(' + baseRgb + ', ' + Math.min(0.94, paneA + 0.10).toFixed(2) + ')';
          if (pSide) pSide.style.background = 'rgba(' + baseRgb + ', ' + Math.min(0.92, paneA + 0.06).toFixed(2) + ')';
          if (pPane) pPane.style.background = 'rgba(' + baseRgb + ', ' + paneA.toFixed(2) + ')';
        } else if (key === 'scrimOpacity') {
          if (sLbl) sLbl.textContent = Math.round(v) + '%';
          var sA = Math.max(0, Math.min(0.82, v / 100));
          if (scEl) scEl.style.background = isLight ? ('rgba(248, 250, 255, ' + (sA * 0.65).toFixed(2) + ')') : ('rgba(6, 9, 18, ' + sA.toFixed(2) + ')');
        }
      }
      function finishSliderDrag(forceCommit) {
        if (stageWrapEl) stageWrapEl.classList.remove('is-dragging');
        if (slRaf) {
          try { cancelAnimationFrame(slRaf); } catch (_) {}
          flushSlider();
        }
        var finalVal = Number(el.value);
        if (key === 'glassBlur') {
          clearedBarSide = false;
          restoreBlurSaturate(finalVal);
        }
        var wasActive = isDragging || hasPending;
        isDragging = false;
        hasPending = false;
        if ((forceCommit || wasActive) && finalVal !== lastCommittedVal) {
          lastCommittedVal = finalVal;
          var patch = {};
          if (key === 'glassClarity') patch.glassOpacity = Math.round(100 - finalVal) / 100;
          else if (key === 'glassBlur') { patch.glassBlur = Math.round(finalVal); patch.glassSurfaces = patch.glassBlur > 0; }
          else patch[key] = Math.round(finalVal) / 100;
          patchCurrentAppConfig(patch, true);
        }
      }
      el.addEventListener('pointerdown', function () {
        isDragging = true;
        if (stageWrapEl) stageWrapEl.classList.add('is-dragging');
      });
      el.addEventListener('input', function () {
        slPending = Number(el.value);
        hasPending = true;
        if (!slRaf) slRaf = requestAnimationFrame(flushSlider);
      });
      el.addEventListener('pointerup', function () { finishSliderDrag(true); });
      el.addEventListener('pointercancel', function () { finishSliderDrag(false); });
      el.addEventListener('blur', function () { finishSliderDrag(false); });
      el.addEventListener('change', function () { finishSliderDrag(true); });
    });

    root.querySelectorAll('[data-scheme]').forEach(function (b) {
      b.addEventListener('click', function () {
        var schId = b.getAttribute('data-scheme');
        var patch = { colorScheme: schId };
        if (schId === 'rhine-warm' || schId === 'codex-pure-white' || schId === 'daylight-crystal' || schId === 'warm-alabaster') {
          patch.themeMode = 'light';
        } else if (schId === 'rhine-dark' || schId === 'codex-dark') {
          patch.themeMode = 'dark';
        } else {
          patch.themeMode = 'auto';
        }
        patchCurrentAppConfig(patch, true, { skipRender: true, coalesceMs: 55 });
        schedulePartialAppearanceUpdate();
      });
    });
    root.querySelectorAll('[data-filter-preset]').forEach(function (b) {
      b.addEventListener('click', function () {
        patchCurrentAppConfig({ filterPreset: b.getAttribute('data-filter-preset') }, true, { skipRender: true, coalesceMs: 55 });
        schedulePartialAppearanceUpdate();
      });
    });
    root.querySelectorAll('[data-pick-wall]').forEach(function (c) {
      c.addEventListener('click', function () {
        var wid = c.getAttribute('data-pick-wall');
        patchCurrentAppConfig({ activeWallpaperId: wid, wallpaperId: wid, skinEnabled: true }, true);
      });
    });
    root.querySelectorAll('[data-app-apply]').forEach(function (b) {
      b.addEventListener('click', function () { applyAppNow(b.getAttribute('data-app-apply'), { force: false }); });
    });
    root.querySelectorAll('[data-app-restore]').forEach(function (b) {
      b.addEventListener('click', function () {
        var targetId = b.getAttribute('data-app-restore');
        apiJson('/api/apps/' + encodeURIComponent(targetId) + '/restore', { method: 'POST', body: {} }).then(function (res) {
          if (res && (res.applyFailed || res.ok === false)) {
            setSaveStatusPill('已保存（还原失败）', targetId);
            showToast('已保存暂停状态，但还原失败：' + (res.error || '请重试'));
          } else {
            setSaveStatusPill('已同步', targetId);
            showToast('已还原原貌');
          }
          return loadState();
        }).catch(function (err) {
          showToast((err && err.message) || '还原失败');
          return loadState();
        });
      });
    });

    var appEnabledToggle = root.querySelector('#ds-app-enabled-toggle');
    if (appEnabledToggle) {
      appEnabledToggle.addEventListener('change', function () {
        var nextOn = Boolean(appEnabledToggle.checked);
        if (nextOn) {
          patchCurrentAppConfig({ skinEnabled: true }, true);
        } else {
          var toggleTargetId = state.selectedAppId;
          applyOptimisticEntry(toggleTargetId, { skinEnabled: false });
          apiJson('/api/apps/' + encodeURIComponent(toggleTargetId) + '/restore', { method: 'POST', body: {} }).then(function (res) {
            if (res && (res.applyFailed || res.ok === false)) {
              setSaveStatusPill('已保存（还原失败）', toggleTargetId);
              showToast('已保存暂停状态，但还原失败：' + (res.error || '请重试'));
            } else {
              setSaveStatusPill('已同步', toggleTargetId);
              showToast('已暂停当前软件换肤');
            }
            return loadState();
          }).catch(function (err) {
            setSaveStatusPill('保存失败已恢复', toggleTargetId);
            showToast((err && err.message) || '操作失败');
            return loadState();
          });
        }
      });
    }

    root.querySelectorAll('[data-mascot-spec]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var spec = btn.getAttribute('data-mascot-spec');
        var cur = currentConfig();
        var curComp = Object.assign({}, cur.companions || {});
        curComp.mascotSpec = spec;
        var nextMods = Object.assign({}, resolveUiComposition(cur).effective, { pixelCompanion: spec !== 'off' });
        patchCurrentAppConfig({ mascotSpec: spec, companions: curComp, modules: nextMods }, true);
      });
    });

    root.querySelectorAll('[data-rim-tone]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        patchCurrentAppConfig({ rimTone: btn.getAttribute('data-rim-tone') }, true);
      });
    });

    var peekBtn = root.querySelector('#ds-peek-raw-btn');
    if (peekBtn) {
      var stageWrap = root.querySelector('.ds-stage-wrap');
      var setPeek = function (on) { if (stageWrap) stageWrap.classList.toggle('peek-raw', on); };
      peekBtn.addEventListener('pointerdown', function () { setPeek(true); });
      peekBtn.addEventListener('pointerup', function () { setPeek(false); });
      peekBtn.addEventListener('pointerleave', function () { setPeek(false); });
      peekBtn.addEventListener('pointercancel', function () { setPeek(false); });
      peekBtn.addEventListener('blur', function () { setPeek(false); });
      ['keydown', 'keyup'].forEach(function (type) {
        peekBtn.addEventListener(type, function (e) {
          if (e.key !== ' ' && e.key !== 'Enter') return;
          e.preventDefault();
          setPeek(type === 'keydown');
        });
      });
    }

    root.querySelectorAll('[data-lib-src]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.libSource = btn.getAttribute('data-lib-src') || 'all';
        renderMainOnly({ preserveScroll: true });
      });
    });

    bindSearch(root, '#ds-search', 'searchQuery');

    var importUrlInp = root.querySelector('#ds-import-url');
    if (importUrlInp) {
      importUrlInp.addEventListener('input', function () {
        state.importUrlText = importUrlInp.value;
      });
    }

    root.querySelectorAll('[data-install-dyn]').forEach(function (card) {
      card.addEventListener('click', function () {
        var dynId = card.getAttribute('data-install-dyn');
        state.previewDynamicId = dynId;
        showToast('正在应用动态主题…');
        apiJson('/api/dynamic-themes/' + encodeURIComponent(dynId) + '/install', { method: 'POST', body: {} }).then(function (r) {
          return loadState().then(function () {
            if (r && r.item && r.item.id) {
              return patchCurrentAppConfig({ activeWallpaperId: r.item.id, wallpaperId: r.item.id, skinEnabled: true }, true);
            }
          });
        }).catch(function (err) { showToast(err.message || '安装动态主题失败'); });
      });
    });

    root.querySelectorAll('[data-gallery-download]').forEach(function (card) {
      card.addEventListener('click', function () {
        var gid = card.getAttribute('data-gallery-download');
        showToast('正在下载在线主题…');
        apiJson('/api/gallery/download', { method: 'POST', body: { id: gid } }).then(function (r) {
          showToast('主题已下载导入');
          return loadState().then(function () {
            if (r && r.uploaded && r.uploaded.id) {
              return patchCurrentAppConfig({ activeWallpaperId: r.uploaded.id, wallpaperId: r.uploaded.id, skinEnabled: true }, true);
            }
          });
        }).catch(function (err) { showToast(err.message || '下载失败'); });
      });
    });

    var fileInput = document.getElementById('ds-file-input');
    var presetInput = document.getElementById('ds-preset-input');
    var dsskinInput = document.getElementById('ds-dsskin-input');
    if (!mainOnly && fileInput) {
      fileInput.addEventListener('change', function () {
        var f = fileInput.files && fileInput.files[0];
        fileInput.value = '';
        if (f) uploadLocalFile(f);
      });
    }
    if (!mainOnly && presetInput) {
      presetInput.addEventListener('change', function () {
        var f = presetInput.files && presetInput.files[0];
        presetInput.value = '';
        if (!f) return;
        f.text().then(function (txt) {
          return apiJson('/api/v5/presets/import', { method: 'POST', body: { preset: JSON.parse(txt), apply: true } });
        }).then(function (res) {
          if (res && (res.applyFailed || res.ok === false)) {
            setSaveStatusPill('已保存（应用失败）');
            showToast('已保存预设，但应用失败：' + (res.error || '请重试'));
            return loadState();
          }
          state.saveStatusByApp = {};
          showToast('已导入 v5 预设并应用');
          return loadState();
        }).catch(function (err) { showToast((err && err.message) || '预设导入失败'); });
      });
    }
    if (!mainOnly && dsskinInput) {
      dsskinInput.addEventListener('change', function () {
        var f = dsskinInput.files && dsskinInput.files[0];
        dsskinInput.value = '';
        if (!f) return;
        f.text().then(function (txt) {
          return apiJson('/api/import/dsskin', { method: 'POST', body: { rawText: txt } });
        }).then(function () {
          showToast('已导入 .dsskin 主题包');
          loadState();
        }).catch(function (err) { showToast(err.message || '.dsskin 导入失败'); });
      });
    }

    root.querySelectorAll('[data-action]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var act = btn.getAttribute('data-action');
        if (act === 'retry-load-state') loadState();
        else if (act === 'retry-analytics') loadAnalytics(state.analyticsRange, false, true);
        else if (act === 'upload-file' && fileInput) fileInput.click();
        else if (act === 'import-preset' && presetInput) presetInput.click();
        else if (act === 'import-dsskin' && dsskinInput) dsskinInput.click();
        else if (act === 'export-preset') {
          apiJson('/api/v5/presets/export', { method: 'POST', body: { name: 'DreamSkin v5 Preset' } }).then(function (r) {
            var blob = new Blob([JSON.stringify(r.preset, null, 2)], { type: 'application/json' });
            var objUrl = URL.createObjectURL(blob);
            var a = document.createElement('a');
            a.href = objUrl;
            a.download = 'dreamskin-v5.dreamskin-preset.json';
            a.click();
            setTimeout(function () {
              try { URL.revokeObjectURL(objUrl); } catch (_) {}
            }, 1000);
            showToast('已导出 .dreamskin-preset.json');
          }).catch(function (err) { showToast((err && err.message) || '导出预设失败'); });
        } else if (act === 'export-quota-json') {
          window.open('/api/analytics/quota-export?download=1&range=' + encodeURIComponent(state.analyticsRange), '_blank');
        } else if (act === 'refresh-analytics') {
          loadAnalytics(state.analyticsRange, false, true);
        } else if (act === 'scan-fonts') {
          state.systemFonts = null;
          loadFonts();
          showToast('正在扫描本机字体…');
        } else if (act === 'reset-lg') {
          patchGlobalV5({
            appearance: {
              liquidGlass: {
                glassMaterial: 'liquid-glass',
                blur: 12,
                bend: 0.45,
                depth: 0.35,
                dispersion: 0.35,
                zoom: 1.0,
                rimShine: 0.72,
                cornerShape: 'squircle',
                pressStretch: 'normal',
                refraction: 'auto',
              },
            },
          });
          showToast('已恢复液态玻璃默认光学参数');
        } else if (act === 'toggle-light-dark') {
          var nextTheme = currentConfig().themeMode === 'light' ? 'dark' : 'light';
          patchCurrentAppConfig({ themeMode: nextTheme }, true);
        } else if (act === 'toggle-micro-lg') {
          state.microPreviewGlass = !state.microPreviewGlass;
          renderMainOnly({ preserveScroll: true });
        } else if (act === 'toggle-takeover-steps') {
          apiJson('/api/v5/takeover/obsidian-prism', { method: 'POST', body: { confirm: false } }).then(function (g) {
            state.takeoverGuidance = g;
            state.showTakeoverSteps = !state.showTakeoverSteps;
            renderMainOnly({ preserveScroll: true });
          });
        } else if (act === 'yield-to-conflict') {
          var yieldTargetId = state.selectedAppId;
          apiJson('/api/apps/' + encodeURIComponent(yieldTargetId) + '/restore', { method: 'POST', body: {} }).then(function (res) {
            if (res && (res.applyFailed || res.ok === false)) {
              setSaveStatusPill('已保存（还原失败）', yieldTargetId);
              showToast('已保存暂停状态，但还原失败：' + (res.error || '请重试'));
            } else {
              setSaveStatusPill('已同步', yieldTargetId);
              showToast('已开启和平共存模式，仅管理其他软件');
            }
            return loadState();
          }).catch(function (err) {
            showToast((err && err.message) || '操作失败');
            return loadState();
          });
        } else if (act === 'random-wall') {
          var pool = (state.items && state.items.length) ? state.items : [];
          if (!pool.length) { showToast('壁纸库为空，请先导入壁纸'); return; }
          var curId = currentConfig().activeWallpaperId;
          var candidates = pool.length > 1 ? pool.filter(function (x) { return x.id !== curId; }) : pool;
          var picked = candidates[Math.floor(Math.random() * candidates.length)] || pool[0];
          state.previewDynamicId = null;
          patchCurrentAppConfig({ activeWallpaperId: picked.id, wallpaperId: picked.id, skinEnabled: true }, true);
        } else if (act === 'step-next') {
          state.previewDynamicId = null;
          apiJson('/api/playlists/step', { method: 'POST', body: { dir: 1 } }).then(function (r) {
            if (r && r.wallpaperId) {
              patchCurrentAppConfig({ activeWallpaperId: r.wallpaperId, wallpaperId: r.wallpaperId, skinEnabled: true }, true);
            } else {
              var pool = state.items || [];
              if (pool.length) {
                var curIdx = pool.findIndex(function (x) { return x.id === currentConfig().activeWallpaperId; });
                var nextIt = pool[(curIdx + 1) % pool.length];
                patchCurrentAppConfig({ activeWallpaperId: nextIt.id, wallpaperId: nextIt.id, skinEnabled: true }, true);
              }
            }
          }).catch(function () {
            var pool = state.items || [];
            if (pool.length) {
              var curIdx = pool.findIndex(function (x) { return x.id === currentConfig().activeWallpaperId; });
              var nextIt = pool[(curIdx + 1) % pool.length];
              patchCurrentAppConfig({ activeWallpaperId: nextIt.id, wallpaperId: nextIt.id, skinEnabled: true }, true);
            }
          });
        } else if (act === 'scan-lib') {
          apiJson('/api/library/scan', { method: 'POST', body: {} }).then(function (r) {
            showToast('已重新扫描壁纸库（共 ' + ((r.items && r.items.length) || 0) + ' 项）');
            loadState();
          }).catch(function (err) { showToast(err.message || '扫描失败'); });
        } else if (act === 'reload-gallery') {
          state.galleryError = '';
          loadGallery();
        } else if (act === 'import-url') {
          var urlEl = document.getElementById('ds-import-url');
          var rawUrl = urlEl ? String(urlEl.value || '').trim() : '';
          state.importUrlText = rawUrl;
          if (!rawUrl) { showToast('请先输入图片或视频直链'); return; }
          showToast('正在下载导入直链…');
          apiJson('/api/library/import-url', { method: 'POST', body: { url: rawUrl } }).then(function (r) {
            state.importUrlText = '';
            showToast('直链壁纸导入成功');
            return loadState().then(function () {
              if (r && r.item && r.item.id) {
                return patchCurrentAppConfig({ activeWallpaperId: r.item.id, wallpaperId: r.item.id, skinEnabled: true }, true);
              }
            });
          }).catch(function (err) { showToast(err.message || '直链导入失败'); });
        } else if (act === 'reset-canary') {
          apiJson('/api/apps/' + encodeURIComponent(state.selectedAppId) + '/canary/reset', { method: 'POST', body: {} }).then(function () {
            showToast('已解除保护模式');
            loadState();
          }).catch(function (err) { showToast(err.message || '操作失败'); });
        } else if (act === 'enable-shortcut') {
          apiJson('/api/apps/' + encodeURIComponent(state.selectedAppId) + '/shortcuts/enable', { method: 'POST', body: {} }).then(function () {
            showToast('已开启原图标自动换肤');
            loadShortcutStatus();
            loadState();
          }).catch(function (err) { showToast(err.message || '开启失败'); });
        } else if (act === 'disable-shortcut') {
          apiJson('/api/apps/' + encodeURIComponent(state.selectedAppId) + '/shortcuts/disable', { method: 'POST', body: {} }).then(function () {
            showToast('已恢复当前软件原图标');
            loadShortcutStatus();
            loadState();
          }).catch(function (err) { showToast(err.message || '恢复失败'); });
        } else if (act === 'refresh-apps' || act === 'recheck-conflict') {
          apiJson('/api/apps/refresh', { method: 'POST', body: {} }).then(function () {
            showToast('已刷新软件状态');
            loadState();
          }).catch(function (err) { showToast(err.message || '刷新失败'); });
        } else if (act === 'follow-global') {
          clearRhineDraft(state.selectedAppId);
          patchCurrentAppConfig({ inheritGlobal: true }, true);
        } else if (act === 'restore-saved-overrides') {
          clearRhineDraft(state.selectedAppId);
          patchCurrentAppConfig({ inheritGlobal: false, restoreSavedOverrides: true }, true);
        } else if (act === 'clear-saved-overrides') {
          clearRhineDraft(state.selectedAppId);
          patchCurrentAppConfig({ inheritGlobal: true, clearOverrides: true }, false);
        } else if (act === 'apply-cur') {
          applyAppNow(state.selectedAppId, { force: false });
        } else if (act === 'sync-all') {
          var srcId = state.selectedAppId;
          var srcName = currentApp().name;
          waitForAppQueueSettled(srcId).then(function (settled) {
            if (!settled || !settled.ok) {
              showToast('同步取消：「' + srcName + '」的改动保存失败，请重试保存后再同步');
              return;
            }
            return apiJson('/api/sync', { method: 'POST', body: { from: srcId } }).then(function (r) {
              var s = (r && r.summary) || { synced: (r && r.syncedApps && r.syncedApps.length) || 0, skipped: 0, failed: 0 };
              state.saveStatusByApp = {};
              showToast('已同步「' + srcName + '」的外观：成功 ' + s.synced + ' / 跳过 ' + s.skipped + ' / 失败 ' + s.failed);
              loadState();
            });
          }).catch(function (err) { showToast((err && err.message) || '同步失败'); });
        } else if (act === 'restore-cur') {
          var restoreTargetId = state.selectedAppId;
          clearRhineDraft(restoreTargetId);
          apiJson('/api/apps/' + encodeURIComponent(restoreTargetId) + '/restore', { method: 'POST', body: {} }).then(function (res) {
            if (res && (res.applyFailed || res.ok === false)) {
              setSaveStatusPill('已保存（还原失败）', restoreTargetId);
              showToast('已保存暂停状态，但还原失败：' + (res.error || '请重试'));
            } else {
              setSaveStatusPill('已同步', restoreTargetId);
              showToast('已还原');
            }
            return loadState();
          }).catch(function (err) { showToast((err && err.message) || '还原失败'); });
        } else if (act === 'restore-all') {
          clearRhineDraft();
          apiJson('/api/restore-all', { method: 'POST', body: {} }).then(function (res) {
            if (res && (res.applyFailed || res.ok === false)) {
              setSaveStatusPill('已保存（还原失败）');
              showToast('已保存暂停状态，但还原全部失败：' + (res.error || '请重试'));
            } else {
              state.saveStatusByApp = {};
              showToast('已还原全部软件');
            }
            return loadState();
          }).catch(function (err) { showToast((err && err.message) || '还原全部失败'); });
        } else if (act === 'toggle-uninstalled') {
          state.showUninstalled = !state.showUninstalled;
          render();
        }
      });
    });
  }

  window.addEventListener('resize', function () { positionSidebarIndicator(false); });
  loadState();
})();
