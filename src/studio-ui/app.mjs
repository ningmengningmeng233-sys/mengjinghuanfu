(function bootDreamSkinPrismStudio() {
  'use strict';

  var SCENE_CARDS = [
    { id: 'crystal', icon: '✦', name: '水晶超清', desc: '超清透亮，壁纸锐利', patch: { preset: 'crystal', layoutMode: 'islands', glassOpacity: 0.30, scrimOpacity: 0.04, glassBlur: 0, mediaBlur: 0, glassSurfaces: true, paused: false } },
    { id: 'islands', icon: '◈', name: '日常平衡', desc: '壁纸清晰又护眼', patch: { preset: 'islands', layoutMode: 'islands', glassOpacity: 0.56, scrimOpacity: 0.14, glassBlur: 8, mediaBlur: 0, glassSurfaces: true, paused: false } },
    { id: 'focus', icon: '◐', name: '专注护眼', desc: '柔焦压暗，看字轻松', patch: { preset: 'focus', layoutMode: 'flush', glassOpacity: 0.76, scrimOpacity: 0.34, glassBlur: 18, mediaBlur: 4, glassSurfaces: true, paused: false } },
    { id: 'eco', icon: '🍃', name: '省电静音', desc: '极简定格，几乎不耗电', patch: { preset: 'eco', layoutMode: 'flush', glassOpacity: 0.88, scrimOpacity: 0.26, glassBlur: 0, mediaBlur: 0, glassSurfaces: false, paused: true } },
  ];

  var SCHEMES = [
    { id: 'prism-default', name: '深空黑曜', dot: '#68A4FF', accent2: '#A78BFA', panelBg: '16, 20, 34' },
    { id: 'warm-carbon', name: '暖炭玄岩', dot: '#E07B59', accent2: '#F2B84B', panelBg: '28, 22, 20' },
    { id: 'codex', name: 'Codex 昼夜', dot: '#10A37F', accent2: '#34D399', panelBg: '24, 24, 26' },
    { id: 'codex-pure-white', name: 'Codex 纯白', dot: '#0F172A', accent2: '#10A37F', panelBg: '248, 250, 252' },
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
    'minimax-design': 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><rect x="4" y="4" width="56" height="56" rx="15" fill="#1A1224" stroke="#F472B6" stroke-width="2"/><circle cx="28" cy="30" r="10" fill="#F472B6"/><circle cx="38" cy="36" r="9" fill="#60A5FA" fill-opacity=".8"/></svg>'),
    qoder: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><rect x="4" y="4" width="56" height="56" rx="15" fill="#101828" stroke="#38BDF8" stroke-width="2"/><circle cx="31" cy="31" r="12" stroke="#38BDF8" stroke-width="4"/><path d="M39 39L47 47" stroke="#818CF8" stroke-width="4.5" stroke-linecap="round"/></svg>'),
    opencode: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><rect x="4" y="4" width="56" height="56" rx="15" fill="#0F172A" stroke="#22D3EE" stroke-width="2"/><path d="M24 22L15 32L24 42M40 22L49 32L40 42M35 18L29 46" stroke="#22D3EE" stroke-width="3.5" stroke-linecap="round"/></svg>'),
    workbuddy: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><rect x="4" y="4" width="56" height="56" rx="15" fill="#0E1D1A" stroke="#34D399" stroke-width="2"/><path d="M16 22L23 42L32 26L41 42L48 22" stroke="#34D399" stroke-width="4" stroke-linecap="round"/></svg>'),
    t3code: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><rect x="4" y="4" width="56" height="56" rx="15" fill="#171226" stroke="#A78BFA" stroke-width="2"/><path d="M16 22H34M25 22V44M37 22H48L41 32H47" stroke="#A78BFA" stroke-width="3.8" stroke-linecap="round"/></svg>'),
    vscode: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><rect x="4" y="4" width="56" height="56" rx="15" fill="#0C192C" stroke="#3B82F6" stroke-width="2"/><path d="M44 16L22 36L16 32L44 48V16Z" fill="#3B82F6"/></svg>'),
  };

  var SKIN_MODE_CARDS = [
    { id: 'optical', badge: '◆', name: '纯黑曜光学', desc: '深浅光学配色 + 切面边框 + 微交互 + 像素伙伴（起手推荐，仍可任意叠加）' },
    { id: 'wallpaper', badge: '✦', name: '纯梦境壁纸', desc: '动静态壁纸 + Liquid Glass + 浮岛透光（起手推荐，仍可任意叠加）' },
    { id: 'hybrid', badge: '❖', name: '自由混搭', desc: '全 12 域模块自由拼装（仅保留物理互斥护栏）' },
    { id: 'codex-minimal', badge: '◈', name: 'Codex 极简昼夜纯净', desc: 'Codex 纯白/炭灰昼夜配色 + 原生几何，轻量化起手且可随时叠加任意模块' },
  ];

  var MODE_PRESET_MODULES = {
    optical: { wallpaperLayer: false, glassLayer: false, opticalPalette: true, opticalFacet: true, rippleField: true, microMotion: true, pixelCompanion: true, telemetryCapsules: true, effortAndPicker: true, timelineAndBubbles: false, launchPanel: false, workbenchSuite: true },
    wallpaper: { wallpaperLayer: true, glassLayer: true, opticalPalette: true, opticalFacet: false, rippleField: false, microMotion: false, pixelCompanion: false, telemetryCapsules: true, effortAndPicker: true, timelineAndBubbles: false, launchPanel: false, workbenchSuite: true },
    hybrid: { wallpaperLayer: true, glassLayer: true, opticalPalette: true, opticalFacet: true, rippleField: false, microMotion: true, pixelCompanion: true, telemetryCapsules: true, effortAndPicker: true, timelineAndBubbles: true, launchPanel: true, workbenchSuite: true },
    'codex-minimal': { wallpaperLayer: false, glassLayer: false, opticalPalette: true, opticalFacet: false, rippleField: false, microMotion: false, pixelCompanion: false, telemetryCapsules: true, effortAndPicker: true, timelineAndBubbles: false, launchPanel: false, workbenchSuite: true },
  };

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

  var QUOTA_STYLES = ['segments', 'bar', 'rings', 'gauge', 'dots', 'compact'];
  var QUOTA_OTHER_STYLES = ['lines', 'text', 'segments', 'rings', 'rows', 'hidden'];
  var ORCHESTRATOR_3D_STYLES = ['chamber', 'helix', 'orbital', 'c-matrix', 'c-louver', 'c-spark', 'nebula', 'beam', 'orb'];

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
    analyticsData: null,
    analyticsLoading: false,
    systemFonts: null,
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
    v5DrawerOpen: true,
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
    old.textContent = state.toast;
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function appIconHtml(appId, imgClass) {
    var cls = imgClass || 'ds-app-icon-img';
    var fb = FALLBACK_ICON_DATA[appId] || FALLBACK_ICON_DATA.antigravity;
    return '<img class="' + cls + '" src="/api/apps/' + encodeURIComponent(appId) + '/icon" data-fallback-src="' + esc(fb) + '" alt="" />';
  }

  function currentApp() {
    return state.apps.find(function (a) { return a.id === state.selectedAppId; }) || state.apps[0] || { id: 'antigravity', name: 'Antigravity (反重力)', channel: 'exe', pluginConflicts: [], skinEnabled: true };
  }

  function currentConfig() {
    var store = state.v5Store && state.v5Store.global ? state.v5Store : state.v4Store;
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

  function applyAmbientAccent(cfg) {
    var s = schemeInfoOf(cfg && cfg.colorScheme);
    var root = document.documentElement;
    root.style.setProperty('--accent', s.dot);
    root.style.setProperty('--accent-2', s.accent2);
    root.setAttribute('data-prism-theme', (cfg && cfg.themeMode === 'light') ? 'light' : 'dark');
    var lg = (cfg && cfg.appearance && cfg.appearance.liquidGlass) || {};
    root.style.setProperty('--lg-blur', (lg.blur != null ? lg.blur : 12) + 'px');
    root.style.setProperty('--lg-glass-bend', String(lg.bend != null ? lg.bend : 0.45));
    root.style.setProperty('--lg-glass-depth', String(lg.depth != null ? lg.depth : 0.35));
    root.style.setProperty('--lg-glass-dispersion', String(lg.dispersion != null ? lg.dispersion : 0.35));
    root.style.setProperty('--lg-glass-zoom', String(lg.zoom != null ? lg.zoom : 1.0));
    root.style.setProperty('--lg-rim-shine', String(lg.rimShine != null ? lg.rimShine : 0.72));
    root.style.setProperty('--lg-corner-shape', String(lg.cornerShape || 'squircle'));
    root.style.setProperty('--lg-press-stretch', lg.pressStretch === 'none' ? '1' : '1.018');
    if (lg.refraction === 'off' || lg.glassMaterial === 'classic-frost') {
      root.setAttribute('data-prism-refraction', 'off');
    } else {
      root.setAttribute('data-prism-refraction', 'on');
    }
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

  function appStatusText(app) {
    var store = state.v5Store || state.v4Store;
    var appEntry = (store && store.apps && store.apps[app.id]) || null;
    var enabled = appEntry ? appEntry.skinEnabled !== false : (app.skinEnabled !== false);
    if (hasPluginConflict(app) && !enabled) return 'coexist-yield · 已避让 ' + app.pluginConflicts[0].name;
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
    return apiJson('/api/state').then(function (data) {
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
      var appEl = document.getElementById('app');
      if (appEl) appEl.setAttribute('data-prism-ready', 'true');
      render();
      loadShortcutStatus();
      loadDshPluginStatus();
    }).catch(function (err) {
      var appEl = document.getElementById('app');
      if (appEl) appEl.setAttribute('data-prism-ready', 'true');
      showToast('连接管家失败：' + (err && err.message ? err.message : err));
      render();
    });
  }

  function loadAnalytics(rangeOverride) {
    var range = rangeOverride || state.analyticsRange || '14d';
    state.analyticsRange = range;
    state.analyticsLoading = true;
    renderMainOnly({ preserveScroll: true });
    apiJson('/api/analytics/usage?range=' + encodeURIComponent(range)).then(function (res) {
      state.analyticsLoading = false;
      state.analyticsData = res && res.usage ? res.usage : null;
      if (state.activeTab === 'analytics') renderMainOnly({ preserveScroll: true });
    }).catch(function () {
      state.analyticsLoading = false;
      if (state.activeTab === 'analytics') renderMainOnly({ preserveScroll: true });
    });
  }

  function loadFonts() {
    if (state.systemFonts) return;
    apiJson('/api/fonts').then(function (res) {
      if (res && res.ok) {
        state.systemFonts = res;
        if (state.activeTab === 'home') renderMainOnly({ preserveScroll: true });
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

  function resolveUiComposition(cfg) {
    var mode = (cfg && MODE_PRESET_MODULES[cfg.skinMode]) ? cfg.skinMode : 'hybrid';
    var def = MODE_PRESET_MODULES[mode];
    var raw = (cfg && cfg.modules) || {};
    var eff = {};
    Object.keys(def).forEach(function (k) {
      eff[k] = raw[k] != null ? Boolean(raw[k]) : Boolean(def[k]);
    });
    var locked = {};
    var notes = [];
    // Four starter modes are unshackled; only physical mutual exclusions are enforced:
    if (!eff.wallpaperLayer && eff.glassLayer) {
      eff.glassLayer = false;
      locked.glassLayer = true;
      notes.push('未开启背景壁纸时液态玻璃无底图可透，已自动关闭以防界面闪烁。');
    }
    var lg = (cfg && cfg.appearance && cfg.appearance.liquidGlass) || {};
    if (state.selectedAppId === 'dsh' && eff.glassLayer && lg.glassMaterial !== 'classic-frost' && lg.refraction !== 'off' && eff.rippleField) {
      eff.rippleField = false;
      locked.rippleField = true;
      notes.push('DSH 端启用 Liquid Glass 光学折射时，自动禁配全屏 RippleField 以保障核显帧率。');
    }
    return { skinMode: mode, effective: eff, locked: locked, notes: notes };
  }

  function renderFourModePanel(app, cfg) {
    var comp = resolveUiComposition(cfg);
    var cardsHtml = SKIN_MODE_CARDS.map(function (m) {
      var act = comp.skinMode === m.id ? ' active' : '';
      return '<button class="ds-mode-card' + act + '" data-skin-mode="' + m.id + '">' +
        '<div class="ds-mode-card-head"><span>' + m.badge + ' ' + esc(m.name) + '</span>' + (act ? '<span class="ds-muted">使用中</span>' : '') + '</div>' +
        '<div class="ds-mode-card-desc">' + esc(m.desc) + '</div>' +
      '</button>';
    }).join('');

    var modsHtml = MODULE_LABELS.map(function (ml) {
      var isLocked = Boolean(comp.locked[ml.key]);
      var checked = Boolean(comp.effective[ml.key]);
      return '<div class="ds-mod-pill' + (isLocked ? ' locked' : '') + '">' +
        '<span>' + esc(ml.name) + (isLocked ? ' ⚡' : '') + '</span>' +
        '<label class="ds-switch"><input type="checkbox" data-module-toggle="' + ml.key + '"' + (checked ? ' checked' : '') + (isLocked ? ' disabled' : '') + ' /><span class="ds-switch-track"></span></label>' +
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
      ? '<div class="ds-conflict-note">⚡ 物理互斥护栏：' + esc(comp.notes.join(' ')) + '</div>'
      : '';

    var dshBar = '';
    if (app && app.id === 'dsh') {
      var st = state.dshPluginStatus;
      var installed = Boolean(st && st.installed);
      var enabled = Boolean(st && st.enabled);
      dshBar = '<div class="ds-dsh-plugin-bar">' +
        '<div><b>🧩 DSH NEXT 原生双半体插件通道 (v5.0 零外网)：</b>' +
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

    return dshBar +
      '<div class="ds-mode-panel">' +
        '<div class="ds-sec-title" style="margin-bottom:0"><span>四种起手模式 × 12 域自由模块拼装（完全松绑 · 仅保留物理互斥）</span>' +
          '<div class="ds-toolbar" style="gap:6px">' +
            '<button class="ds-btn sm" data-action="export-preset">导出预设</button>' +
            '<button class="ds-btn sm" data-action="import-preset">导入预设</button>' +
            '<span class="ds-muted">v' + esc(state.version) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="ds-mode-grid">' + cardsHtml + '</div>' +
        '<div class="ds-modules-grid">' + modsHtml + '</div>' +
        petBarHtml +
        notesHtml +
      '</div>';
  }

  function renderLiquidGlassAndV5Panel(cfg) {
    var lg = (cfg.appearance && cfg.appearance.liquidGlass) || {};
    var gMat = lg.glassMaterial || 'liquid-glass';
    var refract = lg.refraction || 'auto';
    var corner = lg.cornerShape || 'squircle';
    var stretch = lg.pressStretch || 'normal';
    var lgBlur = lg.blur != null ? Number(lg.blur) : 12;
    var lgBend = lg.bend != null ? Number(lg.bend) : 0.45;
    var lgDisp = lg.dispersion != null ? Number(lg.dispersion) : 0.35;
    var lgRim = lg.rimShine != null ? Number(lg.rimShine) : 0.72;
    var tel = cfg.telemetry || {};
    var ep = cfg.effortAndPicker || {};
    var lp = cfg.launchPanel || {};
    var comp = cfg.companions || {};
    var tl = cfg.timeline || {};
    var fonts = (state.systemFonts && state.systemFonts.fonts) || [];
    var fontOpts = '<option value="default">跟随默认</option>' + fonts.slice(0, 60).map(function (f) {
      return '<option value="' + esc(f.family) + '">' + esc(f.family) + (f.category === 'mono' ? ' (等宽)' : '') + '</option>';
    }).join('');

    return '<details class="prism-adv-drawer"' + (state.v5DrawerOpen ? ' open' : '') + '>' +
      '<summary><span>✨ v5.0 全量调校：Liquid Glass 液态玻璃 / 双字体 / 6×6 胶囊 / 推理条 / 时间轴 / 桌宠</span><span class="ds-muted">' + (state.v5DrawerOpen ? '收起 ▲' : '展开 ▼') + '</span></summary>' +
      '<div class="ds-adv-body">' +
        '<div class="ds-v5-grid-2">' +
          '<div class="ds-v5-field">' +
            '<label><span>Liquid Glass 材质风格</span><span class="ds-muted">' + esc(gMat) + '</span></label>' +
            '<div class="ds-seg-pill ds-lg-segment" data-skin="liquid-glass">' +
              '<button class="ds-seg-btn ds-lg-seg-item' + (gMat === 'classic-frost' ? ' active is-active' : '') + '" data-lg-prop="glassMaterial" data-lg-val="classic-frost">经典磨砂</button>' +
              '<button class="ds-seg-btn ds-lg-seg-item' + (gMat === 'liquid-glass' ? ' active is-active' : '') + '" data-lg-prop="glassMaterial" data-lg-val="liquid-glass">Liquid Glass</button>' +
              '<button class="ds-seg-btn ds-lg-seg-item' + (gMat === 'clear-lens' ? ' active is-active' : '') + '" data-lg-prop="glassMaterial" data-lg-val="clear-lens">Clear 透镜</button>' +
            '</div>' +
          '</div>' +
          '<div class="ds-v5-field">' +
            '<label><span>折射护栏 & 边角形态 & 按压拉伸</span><span class="ds-muted">data-prism-refraction="' + esc(refraction) + '"</span></label>' +
            '<div class="ds-toolbar" style="gap:6px">' +
              '<button class="ds-chip' + (refraction === 'auto' ? ' active' : '') + '" data-lg-prop="refraction" data-lg-val="auto">折射: 自动</button>' +
              '<button class="ds-chip' + (refraction === 'on' ? ' active' : '') + '" data-lg-prop="refraction" data-lg-val="on">常开</button>' +
              '<button class="ds-chip' + (refraction === 'off' ? ' active' : '') + '" data-lg-prop="refraction" data-lg-val="off">旁路关闭</button>' +
              '<button class="ds-chip' + (corner === 'squircle' ? ' active' : '') + '" data-lg-prop="cornerShape" data-lg-val="' + (corner === 'squircle' ? 'round' : 'squircle') + '">边角: ' + esc(corner) + '</button>' +
              '<button class="ds-chip' + (stretch === 'normal' ? ' active' : '') + '" data-lg-prop="pressStretch" data-lg-val="' + (stretch === 'normal' ? 'none' : 'normal') + '">按压拉伸: ' + (stretch === 'normal' ? '开' : '关') + '</button>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="ds-v5-grid-3">' +
          '<div class="ds-v5-field"><label><span>--lg-blur 磨砂半径</span><span>' + lgBlur + 'px</span></label><input class="ds-range" type="range" min="0" max="48" step="1" value="' + lgBlur + '" data-lg-range="blur" /></div>' +
          '<div class="ds-v5-field"><label><span>--lg-glass-bend 折射弯曲</span><span>' + lgBend.toFixed(2) + '</span></label><input class="ds-range" type="range" min="-1" max="1" step="0.05" value="' + lgBend + '" data-lg-range="bend" /></div>' +
          '<div class="ds-v5-field"><label><span>--lg-glass-dispersion 色散 / --lg-rim-shine 亮边</span><span>' + lgDisp.toFixed(2) + ' / ' + lgRim.toFixed(2) + '</span></label><input class="ds-range" type="range" min="0" max="1" step="0.05" value="' + lgRim + '" data-lg-range="rimShine" /></div>' +
        '</div>' +

        '<div class="ds-v5-grid-3">' +
          '<div class="ds-v5-field"><label><span>显示语言 / 设置界面语言</span></label>' +
            '<div class="ds-toolbar"><select class="ds-select" data-v5-select="language">' +
              '<option value="zh-CN"' + (cfg.language === 'zh-CN' ? ' selected' : '') + '>显示: 简体中文</option>' +
              '<option value="en"' + (cfg.language === 'en' ? ' selected' : '') + '>显示: English</option>' +
            '</select><select class="ds-select" data-v5-select="settingsLanguage">' +
              '<option value="zh-CN"' + (cfg.settingsLanguage === 'zh-CN' ? ' selected' : '') + '>设置: 简体中文</option>' +
              '<option value="en"' + (cfg.settingsLanguage === 'en' ? ' selected' : '') + '>设置: English</option>' +
            '</select></div>' +
          '</div>' +
          '<div class="ds-v5-field"><label><span>三区字体 (UI / 对话 / 代码)</span><button class="ds-btn sm ghost" data-action="scan-fonts">扫描系统字体</button></label>' +
            '<div class="ds-toolbar"><select class="ds-select" data-v5-select="fontFamily">' +
              '<option value="sourceHan"' + (cfg.fontFamily === 'sourceHan' ? ' selected' : '') + '>思源混排</option>' +
              '<option value="googleSans"' + (cfg.fontFamily === 'googleSans' ? ' selected' : '') + '>Google Sans</option>' +
              '<option value="system"' + (cfg.fontFamily === 'system' ? ' selected' : '') + '>系统原生</option>' +
              '<option value="custom"' + (cfg.fontFamily === 'custom' ? ' selected' : '') + '>自定义双字体</option>' +
            '</select><select class="ds-select" data-v5-select="codeFont">' + fontOpts + '</select></div>' +
          '</div>' +
          '<div class="ds-v5-field"><label><span>6×6 配额样式 & 遥测源</span></label>' +
            '<div class="ds-toolbar">' +
              '<select class="ds-select" data-v5-nested="telemetry.quotaStyle">' + QUOTA_STYLES.map(function (q) { return '<option value="' + q + '"' + (tel.quotaStyle === q ? ' selected' : '') + '>主样式: ' + q + '</option>'; }).join('') + '</select>' +
              '<select class="ds-select" data-v5-nested="telemetry.quotaOtherStyle">' + QUOTA_OTHER_STYLES.map(function (q) { return '<option value="' + q + '"' + (tel.quotaOtherStyle === q ? ' selected' : '') + '>副样式: ' + q + '</option>'; }).join('') + '</select>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="ds-v5-grid-3">' +
          '<div class="ds-v5-field"><label><span>9 套 3D 推理条 & 模型菜单</span></label>' +
            '<div class="ds-toolbar">' +
              '<select class="ds-select" data-v5-nested="effortAndPicker.orchestrator3dStyle">' + ORCHESTRATOR_3D_STYLES.map(function (s) { return '<option value="' + s + '"' + (ep.orchestrator3dStyle === s ? ' selected' : '') + '>3D: ' + s + '</option>'; }).join('') + '</select>' +
              '<select class="ds-select" data-v5-nested="effortAndPicker.pickerProvider">' +
                '<option value="2d-periodic"' + (ep.pickerProvider === '2d-periodic' ? ' selected' : '') + '>2D 周期表</option>' +
                '<option value="3d-periodic"' + (ep.pickerProvider === '3d-periodic' ? ' selected' : '') + '>3D 键盘</option>' +
                '<option value="agy-menu"' + (ep.pickerProvider === 'agy-menu' ? ' selected' : '') + '>增强原生菜单</option>' +
                '<option value="hybrid"' + (ep.pickerProvider === 'hybrid' ? ' selected' : '') + '>混合模式</option>' +
              '</select>' +
            '</div>' +
          '</div>' +
          '<div class="ds-v5-field"><label><span>新对话启动面板 & 时间轴</span></label>' +
            '<div class="ds-toolbar">' +
              '<select class="ds-select" data-v5-nested="launchPanel.provider">' +
                '<option value="home-studio"' + (lp.provider === 'home-studio' ? ' selected' : '') + '>Home Studio</option>' +
                '<option value="agy-launch"' + (lp.provider === 'agy-launch' ? ' selected' : '') + '>Agy Launch 图文</option>' +
                '<option value="off"' + (lp.provider === 'off' ? ' selected' : '') + '>关闭</option>' +
              '</select>' +
              '<label class="ds-switch"><input type="checkbox" data-v5-check="timeline.syncBubbleColors"' + (tl.syncBubbleColors !== false ? ' checked' : '') + ' /><span class="ds-switch-track"></span><span>气泡同步时间轴</span></label>' +
            '</div>' +
          '</div>' +
          '<div class="ds-v5-field"><label><span>桌宠形态 & Windows 桌面浮宠</span></label>' +
            '<div class="ds-toolbar">' +
              '<select class="ds-select" data-v5-nested="companions.mode">' +
                '<option value="dual-theater"' + (comp.mode === 'dual-theater' ? ' selected' : '') + '>双猫自主剧场 (73db54d)</option>' +
                '<option value="input-pet"' + (comp.mode === 'input-pet' ? ' selected' : '') + '>自定义多态输入框宠</option>' +
                '<option value="off"' + (comp.mode === 'off' ? ' selected' : '') + '>关闭输入框宠</option>' +
              '</select>' +
              '<label class="ds-switch"><input type="checkbox" data-v5-check="companions.showDesktopPet"' + (comp.showDesktopPet ? ' checked' : '') + ' /><span class="ds-switch-track"></span><span>独立悬浮桌宠</span></label>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</details>';
  }

  function renderMicroWorkshopTab(cfg) {
    var micro = cfg.microInteractions || {};
    var slots = micro.microSlots || {};
    var cats = micro.categories || {};
    var disabled = Array.isArray(micro.disabledIds) ? micro.disabledIds : [];
    var widgets = Array.isArray(micro.activeWidgets) ? micro.activeWidgets : [];
    var wPrefs = micro.widgetPrefs || { size: 'md', color: 'auto', speed: 1.0 };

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
      var options = allItems.filter(function (it) { return it.slot === slotKey || it.category === 'controls'; }).slice(0, 30);
      return '<div class="ds-v5-field">' +
        '<label><span>' + esc(meta.labelZh) + ' (' + esc(slotKey) + ')</span><span class="ds-muted">' + esc(curId) + '</span></label>' +
        '<select class="ds-select" data-micro-slot="' + esc(slotKey) + '">' +
          options.map(function (o) {
            return '<option value="' + esc(o.id) + '"' + (o.id === curId ? ' selected' : '') + '>' + esc(o.nameZh) + ' (' + esc(o.id) + ')</option>';
          }).join('') +
        '</select>' +
      '</div>';
    }).join('');

    var lgSkin = state.microPreviewGlass ? 'liquid-glass' : 'default';
    var demoPlayground = '<div class="ds-section">' +
      '<div class="ds-sec-title"><span>Glisse 液态玻璃控件皮肤实测区（纯零依赖原生 CSS + motion-engine.js）</span>' +
        '<div class="ds-toolbar" style="gap:6px">' +
          '<button class="ds-chip' + (state.microPreviewGlass ? ' active' : '') + '" data-action="toggle-micro-lg">液态玻璃皮肤: ' + (state.microPreviewGlass ? '开启' : '默认') + '</button>' +
          '<select class="ds-select" id="ds-micro-btn-state">' +
            '<option value="glass"' + (state.microButtonState === 'glass' ? ' selected' : '') + '>按钮态: glass</option>' +
            '<option value="filled"' + (state.microButtonState === 'filled' ? ' selected' : '') + '>按钮态: filled</option>' +
            '<option value="destructive"' + (state.microButtonState === 'destructive' ? ' selected' : '') + '>按钮态: destructive</option>' +
            '<option value="loading"' + (state.microButtonState === 'loading' ? ' selected' : '') + '>按钮态: loading</option>' +
          '</select>' +
        '</div>' +
      '</div>' +
      '<div class="ds-toolbar" style="gap:14px;padding:6px 0">' +
        '<button type="button" class="ds-lg-switch is-on" role="switch" aria-checked="true" data-skin="' + lgSkin + '" data-press-stretch="normal" onclick="var c=this.getAttribute(\'aria-checked\')===\'true\';this.setAttribute(\'aria-checked\',c?\'false\':\'true\');this.classList.toggle(\'is-on\',!c);"><span class="ds-lg-thumb"></span></button>' +
        '<div class="ds-lg-segment" data-skin="' + lgSkin + '" data-press-stretch="normal">' +
          '<button type="button" class="ds-lg-seg-item is-active" onclick="Array.from(this.parentNode.children).forEach(function(b){b.classList.remove(\'is-active\')});this.classList.add(\'is-active\')">分段 A</button>' +
          '<button type="button" class="ds-lg-seg-item" onclick="Array.from(this.parentNode.children).forEach(function(b){b.classList.remove(\'is-active\')});this.classList.add(\'is-active\')">分段 B</button>' +
          '<button type="button" class="ds-lg-seg-item" onclick="Array.from(this.parentNode.children).forEach(function(b){b.classList.remove(\'is-active\')});this.classList.add(\'is-active\')">分段 C</button>' +
        '</div>' +
        '<button type="button" class="ds-lg-btn" data-skin="' + lgSkin + '" data-variant="' + esc(state.microButtonState) + '" data-press-stretch="normal"' + (state.microButtonState === 'loading' ? ' data-loading="true"' : '') + (state.microButtonState === 'destructive' ? ' data-destructive="true"' : '') + '>按压拉伸测试按钮</button>' +
      '</div>' +
    '</div>';

    var cardsHtml = filtered.map(function (it) {
      var isOff = disabled.indexOf(it.id) >= 0;
      var isWidget = widgets.indexOf(it.id) >= 0;
      var stagePreview = it.category === 'loaders'
        ? '<span class="um-loader um-' + esc(it.id) + '" style="--size:36px;--speed:' + esc(wPrefs.speed || 1) + '"><span class="track"></span><span class="arc"></span><span class="block block-1"></span><span class="block block-2"></span><span class="dot"></span><span class="ring"></span><span class="tile"></span></span>'
        : '<button type="button" class="ds-lg-btn" data-skin="' + lgSkin + '" data-press-stretch="normal">' + esc(it.nameZh) + '</button>';

      return '<div class="ds-micro-card' + (isOff ? ' is-disabled' : '') + '" data-micro-card="' + esc(it.id) + '">' +
        '<div class="ds-micro-head"><span class="ds-micro-title">' + esc(it.nameZh) + '</span><span class="ds-micro-badge' + (it.source === 'native-spring' ? ' rb' : '') + '">' + (it.source === 'native-spring' ? '原生弹簧' : 'UI Moments') + '</span></div>' +
        '<div class="ds-micro-stage">' + stagePreview + '</div>' +
        '<div class="ds-muted" style="font-size:11px;line-height:1.4">' + esc(it.summaryZh) + '</div>' +
        '<div class="ds-toolbar" style="justify-content:space-between;margin-top:auto">' +
          '<button class="ds-chip' + (isOff ? '' : ' active') + '" data-toggle-micro-id="' + esc(it.id) + '">' + (isOff ? '已禁用' : '已启用') + '</button>' +
          (it.widgetCapable ? '<button class="ds-chip' + (isWidget ? ' active' : '') + '" data-toggle-widget="' + esc(it.id) + '">' + (isWidget ? '📌 已挂件' : '挂到角落') + '</button>' : '<span class="ds-muted">' + esc(it.slot) + '</span>') +
        '</div>' +
      '</div>';
    }).join('');

    return demoPlayground +
      '<div class="ds-section">' +
        '<div class="ds-sec-title"><span>10 大微交互插槽选款（microSlots）& 小挂件偏好</span><span class="ds-muted">共注册 ' + allItems.length + ' 款（54 + 35 = 89）</span></div>' +
        '<div class="ds-slot-grid">' + slotCards + '</div>' +
        '<div class="ds-toolbar" style="padding-top:6px">' +
          '<span class="ds-muted">分类总开关：</span>' +
          (MICRO_META.categories || []).map(function (c) {
            var on = cats[c] !== false;
            return '<button class="ds-chip' + (on ? ' active' : '') + '" data-toggle-micro-cat="' + esc(c) + '">' + esc(c) + ': ' + (on ? '开' : '关') + '</button>';
          }).join('') +
          '<span class="ds-muted" style="margin-left:8px">挂件尺寸：</span>' +
          ['sm', 'md', 'lg'].map(function (sz) {
            return '<button class="ds-chip' + ((wPrefs.size || 'md') === sz ? ' active' : '') + '" data-widget-size="' + sz + '">' + sz.toUpperCase() + '</button>';
          }).join('') +
        '</div>' +
      '</div>' +
      '<div class="ds-section">' +
        '<div class="ds-sec-title"><span>89 款原生微交互工坊（仅实时交互体验 · 不提供源码导出）</span><span class="ds-muted">当前显示 ' + filtered.length + ' / ' + allItems.length + '</span></div>' +
        '<div class="ds-toolbar">' +
          '<button class="ds-chip' + (state.microFilterSource === 'all' ? ' active' : '') + '" data-micro-src="all">全部 (' + allItems.length + ')</button>' +
          '<button class="ds-chip' + (state.microFilterSource === 'ui-moments' ? ' active' : '') + '" data-micro-src="ui-moments">UI Moments (54)</button>' +
          '<button class="ds-chip' + (state.microFilterSource === 'native-spring' ? ' active' : '') + '" data-micro-src="native-spring">原生弹簧重构 (35)</button>' +
          '<input class="ds-input" id="ds-micro-search" placeholder="搜索微交互名称或 ID…" value="' + esc(state.microSearch) + '" />' +
        '</div>' +
        '<div class="ds-micro-grid">' + cardsHtml + '</div>' +
      '</div>';
  }

  function renderAnalyticsTab(cfg) {
    var u = state.analyticsData || {
      historyDays: 182,
      totalTokens: 0,
      todayTokens: 0,
      weekTokens: 0,
      cacheHitRate: 0,
      bookMetaphor: { metaphorLabel: '暂无本地对话 Token 记录' },
      stackedSeries: [],
      familyTotals: { claude: 0, gemini: 0, gpt: 0, other: 0 },
    };
    var series = Array.isArray(u.stackedSeries) ? u.stackedSeries : [];
    var maxTotal = series.reduce(function (m, b) { return Math.max(m, Number(b.total || 0)); }, 1);
    var barsHtml = series.length
      ? series.map(function (b) {
          var fam = b.families || {};
          var hPct = function (val) { return Math.max(val > 0 ? 4 : 0, Math.round((val / maxTotal) * 100)); };
          return '<div class="ds-chart-col" title="' + esc(b.label + ': ' + (b.total || 0) + ' tokens') + '">' +
            '<div class="ds-chart-stack" style="height:110px">' +
              '<div class="ds-chart-seg claude" style="height:' + hPct(fam.claude || 0) + '%"></div>' +
              '<div class="ds-chart-seg gemini" style="height:' + hPct(fam.gemini || 0) + '%"></div>' +
              '<div class="ds-chart-seg gpt" style="height:' + hPct(fam.gpt || 0) + '%"></div>' +
              '<div class="ds-chart-seg other" style="height:' + hPct(fam.other || 0) + '%"></div>' +
            '</div>' +
            '<span class="ds-chart-lbl">' + esc(b.label || '') + '</span>' +
          '</div>';
        }).join('')
      : '<div class="ds-muted" style="margin:auto">当前窗口暂无本地 SQLite/PB 用量记录（在共存避让模式下依然可随时只读查询本机历史）</div>';

    var sq = cfg.sqliteAnalytics || {};
    return '<div class="ds-section">' +
      '<div class="ds-sec-title">' +
        '<span>182 天 & 14d/12w/12m 只读 SQLite 用量分析大屏（?mode=ro&immutable=1 双指纹防脏读）</span>' +
        '<div class="ds-toolbar" style="gap:6px">' +
          ['14d', '12w', '12m', '182d'].map(function (r) {
            return '<button class="ds-chip' + (state.analyticsRange === r ? ' active' : '') + '" data-analytics-range="' + r + '">' + r + '</button>';
          }).join('') +
          '<button class="ds-btn sm primary" data-action="export-quota-json">导出 quota-export.json</button>' +
        '</div>' +
      '</div>' +
      '<div class="ds-kpi-grid">' +
        '<div class="ds-kpi-card"><span class="ds-kpi-label">182 天累计 Token</span><span class="ds-kpi-value">' + Number(u.totalTokens || 0).toLocaleString('en-US') + '</span><span class="ds-kpi-sub">' + esc((u.bookMetaphor && u.bookMetaphor.metaphorLabel) || '') + '</span></div>' +
        '<div class="ds-kpi-card"><span class="ds-kpi-label">今日 / 本周用量</span><span class="ds-kpi-value">' + Number(u.todayTokens || 0).toLocaleString('en-US') + '</span><span class="ds-kpi-sub">近 7 天：' + Number(u.weekTokens || 0).toLocaleString('en-US') + '</span></div>' +
        '<div class="ds-kpi-card"><span class="ds-kpi-label">Prompt 缓存命中率</span><span class="ds-kpi-value">' + Number(u.cacheHitRate || 0) + '%</span><span class="ds-kpi-sub">分支去重 & 子代理归并</span></div>' +
        '<div class="ds-kpi-card"><span class="ds-kpi-label">模型系列分布</span><span class="ds-kpi-value">' + Object.keys(u.familyTotals || {}).length + ' 系列</span><span class="ds-kpi-sub">Claude / Gemini / GPT / Other</span></div>' +
      '</div>' +
      '<div class="ds-chart-bars">' + barsHtml + '</div>' +
      '<div class="ds-toolbar">' +
        '<label class="ds-switch"><input type="checkbox" data-v5-check="sqliteAnalytics.sshRemote"' + (sq.sshRemote ? ' checked' : '') + ' /><span class="ds-switch-track"></span><span>SSH Remote 远端只读聚合</span></label>' +
        '<button class="ds-btn sm" data-action="refresh-analytics">🔄 刷新用量快照</button>' +
      '</div>' +
    '</div>';
  }

  function renderCompatCompactStrip(app, cfg) {
    var globalYield = state.coexistMode === 'coexist-yield' && app && app.id === 'antigravity';
    if (!hasPluginConflict(app) && !globalYield) return '';
    var conflict = (app.pluginConflicts && app.pluginConflicts[0]) || { name: 'Obsidian Prism' };
    var peaceful = globalYield || isPeacefulYield(app, cfg);

    if (peaceful) {
      return '<div class="ds-compact-bar peaceful">' +
        '<div class="ds-compact-bar-left"><span>🟣</span><span><b>coexist-yield 安全避让中：</b>' + esc(app.name) + ' 交给 ' + esc(conflict.name) + '（0 CDP 注入，不修改原插件），182 天用量分析与其余 13 端正常可用</span></div>' +
        '<div class="ds-toolbar" style="gap:6px">' +
          '<button class="ds-btn sm" data-action="toggle-takeover-steps">查看一键接管引导</button>' +
          '<button class="ds-btn sm ghost" data-action="recheck-conflict" title="重新检测插件状态">🔄</button>' +
        '</div>' +
      '</div>' + (state.showTakeoverSteps ? renderTakeoverSteps(conflict) : '');
    }

    return '<div class="ds-compact-bar">' +
      '<div class="ds-compact-bar-left"><span>⚡</span><span>检测到 <b>' + esc(conflict.name) + '</b> 开启中，可一键选择共存或切换：</span></div>' +
      '<div class="ds-toolbar" style="gap:6px">' +
        '<button class="ds-btn sm success" data-action="yield-to-conflict">和平共存（只管其他软件）</button>' +
        '<button class="ds-btn sm primary" data-action="toggle-takeover-steps">查看接管引导</button>' +
        '<button class="ds-btn sm ghost" data-action="recheck-conflict" title="重新检测插件状态">🔄</button>' +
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
    var wallTitle = previewDyn ? previewDyn.title : (activeItem ? (activeItem.title || activeItem.id) : '默认极光画布');
    var wallKind = previewDyn ? '互动动态' : (activeItem ? (activeItem.kind === 'video' ? '视频' : activeItem.kind === 'scene' ? 'Steam场景' : activeItem.kind === 'web' ? '互动网页' : '高清壁纸') : '默认');

    var rawGlassOpacity = Number(cfg.glassOpacity != null ? cfg.glassOpacity : 0.56);
    var clarityPct = Math.max(4, Math.min(80, Math.round((1 - rawGlassOpacity) * 100)));
    var blurPx = cfg.glassSurfaces === false ? 0 : Math.max(0, Math.min(24, Math.round(Number(cfg.glassBlur != null ? cfg.glassBlur : 8))));
    var scrimPct = Math.max(0, Math.min(80, Math.round((Number(cfg.scrimOpacity != null ? cfg.scrimOpacity : 0.14)) * 100)));
    var sch = schemeInfoOf(cfg.colorScheme);
    var isLight = cfg.themeMode === 'light';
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
      bgMediaHtml = '<div class="ds-stage-bg" data-prism-backdrop="1" style="' + (previewImgUrl ? ('background-image:url(\'' + esc(previewImgUrl).replace(/'/g, '%27') + '\');' + mediaFilterStyle) : mediaFilterStyle) + '"></div>';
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
        '<div class="ds-scene-top"><span class="ds-scene-name">' + esc(sc.name) + '</span><span class="ds-scene-ico">' + sc.icon + '</span></div>' +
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
    var opticalOnlyCls = !compPreview.effective.wallpaperLayer ? ' optical-only' : '';
    var petEmoji = cfg.companionStyle === 'neko' ? '🐱' : cfg.companionStyle === 'crabs' ? '🦞' : cfg.companionStyle === 'orb' ? '🔮' : '🦀';
    var petPreviewHtml = compPreview.effective.pixelCompanion ? '<div class="ds-preview-pet" title="像素伙伴预览">' + petEmoji + '</div>' : '';

    return '<div class="ds-hero-grid">' +
      '<div class="ds-stage-wrap' + opticalOnlyCls + '" id="ds-stage-wrap" data-prism-backdrop="1">' +
        bgMediaHtml +
        '<div class="ds-stage-scrim" id="ds-preview-scrim" style="background:' + scrimBg + '"></div>' +
        '<div class="ds-prism-sweep" id="ds-prism-sweep"></div>' +
        petPreviewHtml +
        '<div class="ds-mock-window' + (isFlush ? ' flush' : '') + (isLight ? ' light-preview' : '') + '">' +
          '<div class="ds-mock-bar lg-glass-regular" id="ds-preview-bar" style="' + barStyle + '">' +
            '<div class="ds-mock-dots"><i></i><i></i><i></i></div>' +
            '<span>' + esc(app.name) + ' · v5 效果预览</span>' +
            '<span id="ds-preview-mode-badge" style="opacity:0.78">' + (blurPx === 0 ? '0px 原画超清' : ('毛玻璃 ' + blurPx + 'px')) + '</span>' +
          '</div>' +
          '<div class="ds-mock-body">' +
            '<div class="ds-mock-side lg-glass-regular" id="ds-preview-side" style="' + sideStyle + '">' +
              '<div class="ds-mock-nav-item active">当前对话</div>' +
              '<div class="ds-mock-nav-item">项目文件</div>' +
              '<div class="ds-mock-nav-item">微交互工坊</div>' +
              '<div class="ds-mock-nav-item">用量大屏</div>' +
            '</div>' +
            '<div class="ds-mock-pane lg-glass-regular" id="ds-preview-pane" style="' + paneStyle + '">' +
              '<div class="ds-mock-chat-q">Liquid Glass + 89 款微交互已就绪</div>' +
              '<div class="ds-mock-chat-a">流式输出时自动切换 data-prism-refraction="off"，保持零卡顿。</div>' +
              '<div class="ds-mock-code-card" id="ds-preview-code" style="background:' + codeBg + '">' +
                '<span class="ds-mock-code-kw">const</span> prism = { v: <span class="ds-mock-code-kw">"5.0.0"</span>, blur: <span class="ds-mock-code-kw">' + blurPx + 'px</span> };' +
              '</div>' +
              '<div class="ds-mock-input-bar"><span>输入消息…</span><span>↵</span></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="ds-stage-foot lg-glass-clear">' +
          '<div class="ds-stage-wall-info">' +
            '<span class="ds-stage-live-tag">' + esc(wallKind) + '</span>' +
            '<span class="ds-stage-wall-name" title="' + esc(wallTitle) + '">' + esc(wallTitle) + '</span>' +
          '</div>' +
          '<div class="ds-toolbar" style="gap:6px">' +
            '<button class="ds-btn sm" id="ds-peek-raw-btn" title="按住隐藏玻璃，直接看无遮挡高清原图">👀 按住看原图</button>' +
            '<button class="ds-btn sm" data-action="random-wall">🎲 随机</button>' +
            '<button class="ds-btn sm" data-action="step-next">换一张</button>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="ds-section">' +
        '<div class="ds-scene-grid">' + scenesHtml + '</div>' +
        '<div class="ds-sliders-stack">' +
          '<div class="ds-slider-box"><div class="ds-slider-head"><span>玻璃通透感</span><span class="ds-slider-val" id="val-glass">' + clarityPct + '%</span></div><input class="ds-range" type="range" min="4" max="80" value="' + clarityPct + '" style="--pct:' + Math.round(((clarityPct - 4) / 76) * 100) + '%" data-slider="glassClarity" /></div>' +
          '<div class="ds-slider-box"><div class="ds-slider-head"><span>毛玻璃模糊（0 = 原画超清）</span><span class="ds-slider-val" id="val-blur">' + blurPx + 'px</span></div><input class="ds-range" type="range" min="0" max="24" value="' + blurPx + '" style="--pct:' + Math.round((blurPx / 24) * 100) + '%" data-slider="glassBlur" /></div>' +
          '<div class="ds-slider-box"><div class="ds-slider-head"><span>背景压暗护眼</span><span class="ds-slider-val" id="val-scrim">' + scrimPct + '%</span></div><input class="ds-range" type="range" min="0" max="80" value="' + scrimPct + '" style="--pct:' + Math.round((scrimPct / 80) * 100) + '%" data-slider="scrimOpacity" /></div>' +
        '</div>' +
        '<div class="ds-scheme-dots">' + schemesHtml + '</div>' +
        '<div class="ds-filter-bar"><span class="ds-muted">画质氛围：</span>' + filtersHtml + '</div>' +
      '</div>' +
    '</div>';
  }

  function renderUnifiedLibraryPanel(cfg) {
    var mode = state.studioMode;
    var dynList = state.dynamicThemes || [];
    var headerRow = '<div class="ds-sec-title">' +
      '<div class="ds-seg-pill">' +
        '<button class="ds-seg-btn' + (mode === 'prism' ? ' active' : '') + '" data-studio-mode="prism">✦ 我的壁纸（' + (state.items ? state.items.length : 0) + '）</button>' +
        '<button class="ds-seg-btn' + (mode === 'dynamic' ? ' active' : '') + '" data-studio-mode="dynamic">🌊 动态主题库（' + dynList.length + '）</button>' +
        '<button class="ds-seg-btn' + (mode === 'classic' ? ' active' : '') + '" data-studio-mode="classic">🎨 经典在线库</button>' +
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
          '<div class="ds-wall-thumb"><img src="' + esc(t.thumbUrl) + '" alt="" />' + (isSel ? '<span class="ds-wall-active-badge">● 动态播放中</span>' : '') + '<span class="ds-wall-badge">' + esc(t.category || '动态') + '</span></div>' +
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
                return '<div class="ds-wall-card" data-gallery-download="' + esc(id) + '"><div class="ds-wall-thumb">' + (it.thumb ? '<img src="' + esc(it.thumb) + '" loading="lazy" alt="" />' : '在线主题') + '<span class="ds-wall-badge">下载套用</span></div><div class="ds-wall-meta"><div class="ds-wall-title">' + esc(it.name) + '</div></div></div>';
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
          return '<div class="ds-wall-card' + (isSel ? ' active' : '') + '" data-pick-wall="' + esc(it.id) + '"><div class="ds-wall-thumb">' + (thumb ? '<img src="' + esc(thumb) + '" loading="lazy" alt="" />' : kindLabel) + (isSel ? '<span class="ds-wall-active-badge">✓ 使用中</span>' : '') + '<span class="ds-wall-badge">' + kindLabel + '</span></div><div class="ds-wall-meta"><div class="ds-wall-title">' + esc(it.title || it.id) + '</div></div></div>';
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
      topStrips += '<div class="ds-compact-bar"><span>🛡 <b>' + esc(app.name) + '</b> 已进入保护模式</span><button class="ds-btn primary sm" data-action="reset-canary">解除保护</button></div>';
    }
    if (state.shortcutInfo && state.shortcutInfo.supported && !state.shortcutInfo.normalShortcutEnabled && !isPeacefulYield(app, cfg)) {
      topStrips += '<div class="ds-compact-bar accent"><div class="ds-compact-bar-left"><span>✨</span><span>开启原图标自动换肤</span></div><button class="ds-btn primary sm" data-action="enable-shortcut">一键开启</button></div>';
    }

    return topStrips +
      renderFourModePanel(app, cfg) +
      renderPreviewAndControls(app, cfg) +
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
          '<button class="ds-btn sm primary" data-app-apply="' + esc(a.id) + '">应用</button>' +
          '<button class="ds-btn sm danger" data-app-restore="' + esc(a.id) + '">还原</button>' +
        '</div>' +
      '</div>';
    }).join('');

    var updText = state.updaterStatus
      ? (state.updaterStatus.allowed ? '可安全热更新（含 core.prev 回滚）' : ('保护中（开发仓不覆盖：' + esc(state.updaterStatus.reason || '.git') + '）'))
      : '检测热更新护栏…';

    return '<div class="ds-section"><div class="ds-sec-title"><span>已适配软件（' + state.apps.length + ' 端 · Antigravity 持久 CDP / DSH 双半体 / 12 端 gentle-cdp）</span><button class="ds-btn sm" data-action="refresh-apps">🔄 刷新</button></div>' + rows + '</div>' +
      '<div class="ds-section"><div class="ds-sec-title"><span>热更新护栏 & 快捷撤回</span></div>' +
      '<div class="ds-muted">' + updText + ' · <b>Ctrl+Alt+W</b> 唤出悬浮窗 · 连按 <b>4 下 Esc</b> 秒还原</div>' +
      '<div class="ds-toolbar"><button class="ds-btn sm" data-action="disable-shortcut">恢复当前软件原图标</button><button class="ds-btn sm danger" data-action="restore-all">一键还原全部软件</button></div></div>';
  }

  function renderAppRow(a, curId) {
    var act = a.id === curId ? ' active' : '';
    var uninst = (!a.installed && a.id !== 'antigravity') ? ' uninstalled' : '';
    return '<button class="ds-app-row' + act + uninst + '" data-app-id="' + esc(a.id) + '">' +
      '<span class="ds-app-icon-wrap">' + appIconHtml(a.id) + '</span>' +
      '<span class="ds-app-info">' +
        '<span class="ds-app-name-line">' + esc(a.name) + '</span>' +
        '<span class="ds-app-sub-line"><span class="ds-dot ' + dotClass(a) + '"></span>' + esc(appStatusText(a)) + '</span>' +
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
        '<button class="ds-btn primary sm" data-action="apply-cur">✦ 应用到软件</button>' +
        '<div class="ds-tabs">' +
          '<button class="ds-tab' + (state.activeTab === 'home' ? ' active' : '') + '" data-tab="home">外观拼装</button>' +
          '<button class="ds-tab' + (state.activeTab === 'micro' ? ' active' : '') + '" data-tab="micro">89 微交互</button>' +
          '<button class="ds-tab' + (state.activeTab === 'analytics' ? ' active' : '') + '" data-tab="analytics">用量大屏</button>' +
          '<button class="ds-tab' + (state.activeTab === 'apps' ? ' active' : '') + '" data-tab="apps">14 端管理</button>' +
        '</div>' +
      '</div>' +
    '</header>' +
    '<section class="ds-body">' + bodyHtml + '</section>';
  }

  function positionSidebarIndicator(animate) {
    var nav = document.getElementById('ds-apps-scroll');
    var ind = document.getElementById('ds-nav-indicator');
    if (!nav || !ind) return;
    var activeBtn = nav.querySelector('.ds-app-row.active');
    if (!activeBtn) { ind.style.opacity = '0'; return; }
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
    applyAmbientAccent(cfg);
    mainEl.innerHTML = renderMainInner(app, cfg);
    bindEvents(mainEl, true);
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
            '<div class="ds-brand-text"><div class="ds-brand-title">梦境换肤 <span class="ds-ver-badge">v' + esc(state.version) + '</span></div><div class="ds-brand-sub">Prism v5 · Liquid Glass</div></div>' +
          '</div>' +
          '<div class="ds-apps-scroll" id="ds-apps-scroll">' + appListHtml + '</div>' +
          '<div class="ds-sidebar-foot">' +
            '<button class="ds-btn primary" data-action="sync-all">同步外观到全部</button>' +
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

    bindEvents(root, false);
    renderToastOnly();
    positionSidebarIndicator(false);
  }

  function applyOptimisticEntry(appId, patch) {
    if (!state.v5Store) state.v5Store = { version: 5, global: {}, apps: {} };
    if (!state.v5Store.apps) state.v5Store.apps = {};
    var prev = state.v5Store.apps[appId] || { inheritGlobal: false, skinEnabled: true, overrides: {} };
    var nextOverrides = Object.assign({}, prev.inheritGlobal ? (state.v5Store.global || {}) : (prev.overrides || {}), patch);
    var nextEnabled = patch.skinEnabled != null ? Boolean(patch.skinEnabled) : (prev.skinEnabled !== false);
    state.v5Store.apps[appId] = Object.assign({}, prev, { inheritGlobal: false, skinEnabled: nextEnabled, overrides: nextOverrides });
  }

  function patchCurrentAppConfig(patch, andApply) {
    var appId = state.selectedAppId;
    applyOptimisticEntry(appId, patch);
    renderMainOnly({ preserveScroll: true });
    return apiJson('/api/apps/' + encodeURIComponent(appId) + '/config', {
      method: 'POST',
      body: patch,
    }).then(function (res) {
      if (!state.v5Store.apps) state.v5Store.apps = {};
      if (res && res.entry) state.v5Store.apps[appId] = res.entry;
      if (andApply) {
        return apiJson('/api/apps/' + encodeURIComponent(appId) + '/apply', { method: 'POST', body: {} }).then(function (r) {
          if (r && r.ok && !r.skipped) showToast('已生效 · ' + currentApp().name);
          else if (r && r.reason === 'not-debuggable') showToast('已保存（打开目标软件后自动生效）');
        });
      }
    }).catch(function (err) {
      showToast(err.message || '保存失败');
    });
  }

  function patchGlobalV5(patch) {
    return apiJson('/api/v5/config', { method: 'POST', body: { global: patch } }).then(function (res) {
      if (res && res.v5Store) state.v5Store = res.v5Store;
      if (res && res.v4Store) state.v4Store = res.v4Store;
      renderMainOnly({ preserveScroll: true });
    }).catch(function (err) { showToast(err.message || '更新失败'); });
  }

  function applyAppNow(appId, opts) {
    return apiJson('/api/apps/' + encodeURIComponent(appId) + '/apply', {
      method: 'POST',
      body: { force: Boolean(opts && opts.force) },
    }).then(function (r) {
      if (r && r.ok && !r.skipped) showToast('已生效：' + currentApp().name);
      else if (r && r.message) showToast(r.message);
      return loadState();
    });
  }

  function loadShortcutStatus() {
    var app = currentApp();
    if (!app || app.channel === 'msix') { state.shortcutInfo = null; return; }
    apiJson('/api/apps/' + encodeURIComponent(app.id) + '/shortcuts').then(function (info) {
      state.shortcutInfo = info;
    }).catch(function () {});
  }

  function loadGallery() {
    state.galleryLoading = true;
    renderMainOnly({ preserveScroll: true });
    apiJson('/api/gallery?limit=18&q=' + encodeURIComponent(state.searchQuery.trim())).then(function (data) {
      state.galleryLoading = false;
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

  function bindEvents(root, mainOnly) {
    root.querySelectorAll('img[data-fallback-src]').forEach(function (img) {
      img.addEventListener('error', function () {
        var fb = img.getAttribute('data-fallback-src');
        if (fb && img.src !== fb) { img.removeAttribute('data-fallback-src'); img.src = fb; }
      });
    });

    if (!mainOnly) {
      var rows = Array.prototype.slice.call(root.querySelectorAll('.ds-app-row[data-app-id]'));
      rows.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var nextId = btn.getAttribute('data-app-id');
          if (nextId === state.selectedAppId) return;
          state.selectedAppId = nextId;
          rows.forEach(function (r) { r.classList.toggle('active', r === btn); });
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
        var presetMods = MODE_PRESET_MODULES[mode] || MODE_PRESET_MODULES.hybrid;
        var patch = { skinMode: mode, modules: Object.assign({}, presetMods), skinEnabled: true };
        if (mode === 'codex-minimal') { patch.colorScheme = 'codex'; patch.codexNativeGeometry = true; }
        patchCurrentAppConfig(patch, true);
      });
    });

    root.querySelectorAll('[data-module-toggle]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var key = cb.getAttribute('data-module-toggle');
        var cur = currentConfig();
        var nextMods = Object.assign({}, resolveUiComposition(cur).effective);
        nextMods[key] = cb.checked;
        var nextPatch = { modules: nextMods, skinEnabled: true };
        if (key === 'glassLayer') nextPatch.glassSurfaces = cb.checked;
        patchCurrentAppConfig(nextPatch, true);
      });
    });

    root.querySelectorAll('[data-lg-prop]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var prop = btn.getAttribute('data-lg-prop');
        var val = btn.getAttribute('data-lg-val');
        var curLg = Object.assign({}, ((currentConfig().appearance && currentConfig().appearance.liquidGlass) || {}));
        curLg[prop] = val;
        patchGlobalV5({ appearance: { liquidGlass: curLg } });
      });
    });

    root.querySelectorAll('input[data-lg-range]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        var prop = inp.getAttribute('data-lg-range');
        var curLg = Object.assign({}, ((currentConfig().appearance && currentConfig().appearance.liquidGlass) || {}));
        curLg[prop] = Number(inp.value);
        patchGlobalV5({ appearance: { liquidGlass: curLg } });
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
        if (idx >= 0) list.splice(idx, 1); else list.push(id);
        patchGlobalV5({ microInteractions: Object.assign({}, curMicro, { disabledIds: list }) });
      });
    });

    root.querySelectorAll('[data-toggle-widget]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-toggle-widget');
        var curMicro = Object.assign({}, (currentConfig().microInteractions || {}));
        var list = Array.isArray(curMicro.activeWidgets) ? curMicro.activeWidgets.slice() : [];
        var idx = list.indexOf(id);
        if (idx >= 0) list.splice(idx, 1); else list.push(id);
        patchGlobalV5({ microInteractions: Object.assign({}, curMicro, { activeWidgets: list }) });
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

    root.querySelectorAll('[data-micro-src]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.microFilterSource = btn.getAttribute('data-micro-src');
        renderMainOnly({ preserveScroll: true });
      });
    });

    var microSearch = root.querySelector('#ds-micro-search');
    if (microSearch) {
      microSearch.addEventListener('input', function () {
        state.microSearch = microSearch.value;
        renderMainOnly({ preserveScroll: true });
      });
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
            showToast('DSH 原生双半体插件安装成功');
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
      el.addEventListener('change', function () {
        var key = el.getAttribute('data-slider');
        var patch = {};
        if (key === 'glassClarity') patch.glassOpacity = Math.round(100 - Number(el.value)) / 100;
        else if (key === 'glassBlur') { patch.glassBlur = Math.round(Number(el.value)); patch.glassSurfaces = patch.glassBlur > 0; }
        else patch[key] = Math.round(Number(el.value)) / 100;
        patchCurrentAppConfig(patch, true);
      });
    });

    root.querySelectorAll('[data-scheme]').forEach(function (b) {
      b.addEventListener('click', function () { patchCurrentAppConfig({ colorScheme: b.getAttribute('data-scheme') }, true); });
    });
    root.querySelectorAll('[data-filter-preset]').forEach(function (b) {
      b.addEventListener('click', function () { patchCurrentAppConfig({ filterPreset: b.getAttribute('data-filter-preset') }, true); });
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
        apiJson('/api/apps/' + encodeURIComponent(b.getAttribute('data-app-restore')) + '/restore', { method: 'POST', body: {} }).then(function () {
          showToast('已还原原貌');
          loadState();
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
          applyOptimisticEntry(state.selectedAppId, { skinEnabled: false });
          apiJson('/api/apps/' + encodeURIComponent(state.selectedAppId) + '/restore', { method: 'POST', body: {} }).then(function () {
            showToast('已暂停当前软件换肤');
            loadState();
          }).catch(function (err) { showToast(err.message || '操作失败'); });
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
    }

    root.querySelectorAll('[data-lib-src]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.libSource = btn.getAttribute('data-lib-src') || 'all';
        renderMainOnly({ preserveScroll: true });
      });
    });

    var libSearch = root.querySelector('#ds-search');
    if (libSearch) {
      libSearch.addEventListener('input', function () {
        var pos = libSearch.selectionStart;
        state.searchQuery = libSearch.value;
        renderMainOnly({ preserveScroll: true });
        var nextSearch = document.getElementById('ds-search');
        if (nextSearch) {
          nextSearch.focus();
          if (typeof pos === 'number') try { nextSearch.setSelectionRange(pos, pos); } catch (_) {}
        }
      });
    }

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
    if (!mainOnly && fileInput) fileInput.addEventListener('change', function () { if (fileInput.files && fileInput.files[0]) uploadLocalFile(fileInput.files[0]); });
    if (!mainOnly && presetInput) {
      presetInput.addEventListener('change', function () {
        var f = presetInput.files && presetInput.files[0];
        if (!f) return;
        f.text().then(function (txt) {
          return apiJson('/api/v5/presets/import', { method: 'POST', body: { preset: JSON.parse(txt), apply: true } });
        }).then(function () {
          showToast('已导入 v5 预设并应用');
          loadState();
        }).catch(function (err) { showToast(err.message || '预设导入失败'); });
      });
    }
    if (!mainOnly && dsskinInput) {
      dsskinInput.addEventListener('change', function () {
        var f = dsskinInput.files && dsskinInput.files[0];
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
        if (act === 'upload-file' && fileInput) fileInput.click();
        else if (act === 'import-preset' && presetInput) presetInput.click();
        else if (act === 'import-dsskin' && dsskinInput) dsskinInput.click();
        else if (act === 'export-preset') {
          apiJson('/api/v5/presets/export', { method: 'POST', body: { name: 'DreamSkin v5 Preset' } }).then(function (r) {
            var blob = new Blob([JSON.stringify(r.preset, null, 2)], { type: 'application/json' });
            var a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = 'dreamskin-v5.dreamskin-preset.json';
            a.click();
            showToast('已导出 .dreamskin-preset.json');
          });
        } else if (act === 'export-quota-json') {
          window.open('/api/analytics/quota-export?download=1&range=' + encodeURIComponent(state.analyticsRange), '_blank');
        } else if (act === 'refresh-analytics') {
          loadAnalytics(state.analyticsRange);
        } else if (act === 'scan-fonts') {
          state.systemFonts = null;
          loadFonts();
          showToast('正在扫描系统字体…');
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
          apiJson('/api/apps/' + encodeURIComponent(state.selectedAppId) + '/restore', { method: 'POST', body: {} }).then(function () {
            showToast('已开启和平共存模式，仅管理其他软件');
            loadState();
          }).catch(function (err) { showToast(err.message || '操作失败'); });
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
        } else if (act === 'apply-cur') {
          applyAppNow(state.selectedAppId, { force: false });
        } else if (act === 'sync-all') {
          apiJson('/api/sync', { method: 'POST', body: { from: state.selectedAppId } }).then(function () { showToast('已同步外观到全部'); loadState(); });
        } else if (act === 'restore-cur') {
          apiJson('/api/apps/' + encodeURIComponent(state.selectedAppId) + '/restore', { method: 'POST', body: {} }).then(function () { showToast('已还原'); loadState(); });
        } else if (act === 'restore-all') {
          apiJson('/api/restore-all', { method: 'POST', body: {} }).then(function () { showToast('已还原全部软件'); loadState(); });
        } else if (act === 'toggle-uninstalled') {
          state.showUninstalled = !state.showUninstalled;
          render();
        }
      });
    });
  }

  loadState();
})();
