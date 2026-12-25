(function bootDreamSkinPrismStudio() {
  'use strict';

  var STUDIO_ICONS = {
    'optical': 'M12 3 3 8v8l9 5 9-5V8ZM3 8l9 5 9-5M12 13v8',
    'wallpaper': 'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2ZM3 16l5-5 4 4 3-3 6 6M16 8h.1',
    'hybrid': 'M4 6h4m4 0h8M4 12h10m4 0h2M4 18h3m4 0h9M12 6a2 2 0 1 0-4 0 2 2 0 1 0 4 0M18 12a2 2 0 1 0-4 0 2 2 0 1 0 4 0M11 18a2 2 0 1 0-4 0 2 2 0 1 0 4 0',
    'codex-minimal': 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 0v18m0-9 6-6m-6 11 8-8',
    'rhine-lab': 'M12 2.5 20.2 7.2v9.6L12 21.5 3.8 16.8V7.2L12 2.5m-2.5 7h5v5h-5z',
    'art-canvas': 'M3 17.5c2.6-4.8 5.2-7.2 8-4.5s4.8-3.5 10-7.5M4 20h16M7.5 8.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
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
    'share': 'M14 4h6v6M20 4l-8.5 8.5M18 13.5V19a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 19V7.5A1.5 1.5 0 0 1 5.5 6H11',
    'close': 'M6 6l12 12M18 6L6 18',
    'copy': 'M9 9h10v11H9zM5 15H4V4h10v1',
    'download': 'M12 4v11m0 0-4-4m4 4 4-4M5 19h14',
    'image': 'M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6Zm0 11 4.5-4.5 3.5 3.5 3-3 5 5M15.5 8.5h.01',
  };

  function studioIcon(name) {
    return '<svg class="ds-line-icon" aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><path d="' + STUDIO_ICONS[name] + '"/></svg>';
  }

  var SCENE_CARDS = [
    { id: 'crystal', name: '水晶超清', desc: '超清透亮，壁纸锐利（偏赏图）', patch: { preset: 'crystal', layoutMode: 'islands', glassOpacity: 0.30, scrimOpacity: 0.04, glassBlur: 0, mediaBlur: 0, glassSurfaces: true, paused: false } },
    { id: 'islands', name: '日常平衡', desc: '推荐默认 · 壁纸清晰又不花眼', patch: { preset: 'islands', layoutMode: 'islands', glassOpacity: 0.56, scrimOpacity: 0.14, glassBlur: 8, mediaBlur: 0, glassSurfaces: true, paused: false } },
    { id: 'focus', name: '专注护眼', desc: '文字超清 · 柔焦压暗久看不累', patch: { preset: 'focus', layoutMode: 'flush', glassOpacity: 0.76, scrimOpacity: 0.34, glassBlur: 18, mediaBlur: 4, glassSurfaces: true, paused: false } },
    { id: 'eco', name: '省电静音', desc: '暂停动画与玻璃效果', patch: { preset: 'eco', layoutMode: 'flush', glassOpacity: 0.88, scrimOpacity: 0.26, glassBlur: 0, mediaBlur: 0, glassSurfaces: false, paused: true } },
  ];

  var SCHEMES = [
    { id: 'prism-default', name: '深空黑曜', dot: '#68A4FF', accent2: '#A78BFA', panelBg: '16, 20, 34' },
    { id: 'warm-carbon', name: '暖炭玄岩', dot: '#E07B59', accent2: '#F2B84B', panelBg: '28, 22, 20' },
    { id: 'codex', name: 'Codex 昼夜', dot: '#2C67C5', accent2: '#2B7FFF', panelBg: '24, 24, 24' },
    { id: 'codex-pure-white', name: 'Codex 纯白', dot: '#2B7FFF', accent2: '#0D0D0D', panelBg: '255, 255, 255' },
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
    { id: 'optical', name: '黑曜光学', desc: '纯黑曜光学 · 光带、动效与桌宠' },
    { id: 'wallpaper', name: '梦境壁纸', desc: '纯梦境壁纸 · 壁纸与液态玻璃' },
    { id: 'hybrid', name: '自由混搭', desc: '自由混搭 · 自行选择功能模块' },
    { id: 'codex-minimal', name: 'Codex 极简', desc: 'Codex 极简昼夜纯净 · 浅色或炭灰，保留原生布局' },
    { id: 'rhine-lab', name: '莱茵生命', desc: '莱茵生命终端 · 暖白暖炭纸感、档案图纸与开屏动效' },
    { id: 'art-canvas', name: '艺术画境', desc: '实时艺术画境 · 宣墨、星空、印象厚涂、梵高画境' },
  ];

  var MODE_PRESET_MODULES = {
    optical: { wallpaperLayer: false, glassLayer: false, opticalPalette: true, opticalFacet: true, rippleField: true, microMotion: true, pixelCompanion: true, telemetryCapsules: true, effortAndPicker: true, timelineAndBubbles: false, launchPanel: false, workbenchSuite: true },
    wallpaper: { wallpaperLayer: true, glassLayer: true, opticalPalette: true, opticalFacet: false, rippleField: false, microMotion: false, pixelCompanion: false, telemetryCapsules: true, effortAndPicker: true, timelineAndBubbles: false, launchPanel: false, workbenchSuite: true },
    hybrid: { wallpaperLayer: true, glassLayer: true, opticalPalette: true, opticalFacet: true, rippleField: false, microMotion: true, pixelCompanion: true, telemetryCapsules: true, effortAndPicker: true, timelineAndBubbles: true, launchPanel: true, workbenchSuite: true },
    'codex-minimal': { wallpaperLayer: false, glassLayer: false, opticalPalette: true, opticalFacet: false, rippleField: false, microMotion: false, pixelCompanion: false, telemetryCapsules: true, effortAndPicker: true, timelineAndBubbles: false, launchPanel: false, workbenchSuite: true },
    'rhine-lab': { wallpaperLayer: false, glassLayer: false, opticalPalette: true, opticalFacet: false, rippleField: false, microMotion: true, pixelCompanion: false, telemetryCapsules: true, effortAndPicker: true, timelineAndBubbles: false, launchPanel: false, workbenchSuite: true },
    'art-canvas': { wallpaperLayer: false, glassLayer: false, opticalPalette: true, opticalFacet: false, rippleField: false, microMotion: true, pixelCompanion: false, telemetryCapsules: true, effortAndPicker: true, timelineAndBubbles: false, launchPanel: false, workbenchSuite: true },
  };

  var DEFAULT_RHINE_UI = {
    enabled: false,
    accent: 'rhine',
    accentColor: '#e46f24',
    base: 'warm',
    uiDetails: true,
    clickReticle: true,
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
    { id: 'lone-trail', name: '孤星星轨' },
    { id: 'prism', name: '棱镜光路' },
    { id: 'plain', name: '素净网格' },
    { id: 'random', name: '每次随机' },
    { id: 'off', name: '关闭' },
  ];

  var DEFAULT_ART_SCENE_UI = {
    enabled: false,
    themeId: 'washi',
    chatBackdrop: 'edge',
    dynamic: true,
    interactive: true,
    quality: 'high',
    resolution: 'high',
    cleanChat: true,
    veilOpacity: 0.78,
  };

  var DEFAULT_HAKIMI_UI = {
    enabled: false,
    material: 'crystal',
    bgBlurLevel: 1,
    bgDimLevel: 1,
    splashMode: 'off',
    sidebarCrystal: true,
    composerSnow: true,
    peekCat: true,
    petSound: true,
    petLocale: 'zh-CN',
    contextCompactBar: true,
    fileRevealMenu: true,
    starlightEffort: false,
    activeGalleryId: 'default',
    activeGalleryVariant: 'auto',
  };

  var HAKIMI_MATERIAL_OPTIONS = [
    { id: 'crystal', name: '晶曜' },
    { id: 'velvet', name: '丝绒' },
    { id: 'aurora', name: '极光' },
    { id: 'daylight', name: '星昼浅瓷' },
  ];

  var HAKIMI_BLUR_OPTIONS = [
    { id: 0, name: '0px' },
    { id: 1, name: '6px' },
    { id: 2, name: '14px' },
    { id: 3, name: '24px' },
  ];

  var HAKIMI_DIM_OPTIONS = [
    { id: 0, name: '通透' },
    { id: 1, name: '标准' },
    { id: 2, name: '沉静' },
    { id: 3, name: '深邃' },
  ];

  var HAKIMI_SPLASH_OPTIONS = [
    { id: 'off', name: '关闭' },
    { id: 'fast', name: '极速 2.6s' },
    { id: 'full', name: '完整 5s' },
  ];

  var HAKIMI_LOCALE_OPTIONS = [
    { id: 'zh-CN', name: '简中' },
    { id: 'zh-TW', name: '繁中' },
    { id: 'en', name: 'EN' },
    { id: 'ja', name: '日本語' },
    { id: 'ko', name: '한국어' },
  ];

  var HAKIMI_FEATURE_SWITCHES = [
    { key: 'sidebarCrystal', name: '侧边栏断裂晶簇' },
    { key: 'composerSnow', name: '聊天框顶沿积雪' },
    { key: 'peekCat', name: '输入框趴猫与快捷光球' },
    { key: 'petSound', name: '趴猫互动音效' },
    { key: 'contextCompactBar', name: '上下文监控与一键 /compact' },
    { key: 'fileRevealMenu', name: '文件胶囊右键定位' },
    { key: 'starlightEffort', name: '星光晶体思考滑块' },
  ];

  var HAKIMI_GALLERY_FALLBACK = [
    {
      id: 'default',
      names: { 'zh-CN': '星海回眸' },
      videoSpecs: '4K · 24fps',
      imageSpecs: '2K 静态',
      videoSizeMB: 29,
      imageSizeKB: 729,
      hasImage: false,
      hasVideo: false,
    },
    {
      id: 'shattered_prism',
      names: { 'zh-CN': '碎镜星穹 · 60fps' },
      videoSpecs: '4K · 60fps',
      imageSpecs: '2K 静态',
      videoSizeMB: 36,
      imageSizeKB: 865,
      hasImage: false,
      hasVideo: false,
    },
  ];

  var HAKIMI_PRESET_FALLBACK = [
    {
      id: 'factory-hakimi-shattered-prism',
      name: '碎镜星穹 · 晶曜',
      description: '哈基米 2.0 晶曜磨砂质感 × 碎镜星穹 60fps 动态画廊 × 断裂晶簇与趴猫四光球',
      builtin: true,
      patch: {
        skinMode: 'wallpaper',
        themeMode: 'dark',
        preset: 'crystal',
        layoutMode: 'islands',
        islandGap: 8,
        workspacePad: 8,
        cornerStyle: 'balanced',
        colorScheme: 'prism-default',
        accentMode: 'dynamic',
        glassSurfaces: true,
        glassOpacity: 0.66,
        glassBlur: 14,
        glassFidelity: 92,
        chatGlassFidelity: 90,
        codeReadabilityMode: 'translucent',
        scrimOpacity: 0.22,
        mediaBlur: 0,
        vignette: true,
        grainAlpha: 0.02,
        hakimi: {
          enabled: true,
          material: 'crystal',
          bgBlurLevel: 1,
          bgDimLevel: 1,
          splashMode: 'fast',
          sidebarCrystal: true,
          composerSnow: true,
          peekCat: true,
          contextCompactBar: true,
          fileRevealMenu: true,
          activeGalleryId: 'shattered_prism',
          activeGalleryVariant: 'auto',
        },
      },
    },
    {
      id: 'factory-hakimi-daylight',
      name: '星昼浅瓷 · 白昼',
      description: '哈基米 2.0 星昼浅色瓷感磨砂 × 柔和日间护眼 × 断裂晶簇与趴猫快捷光球',
      builtin: true,
      patch: {
        skinMode: 'wallpaper',
        themeMode: 'light',
        preset: 'islands',
        layoutMode: 'islands',
        islandGap: 8,
        workspacePad: 8,
        cornerStyle: 'soft',
        colorScheme: 'prism-default',
        accentMode: 'palette',
        glassSurfaces: true,
        glassOpacity: 0.80,
        glassBlur: 18,
        glassFidelity: 96,
        chatGlassFidelity: 95,
        codeReadabilityMode: 'frosted',
        contrastFloor: true,
        scrimOpacity: 0.14,
        mediaBlur: 0,
        vignette: false,
        grainAlpha: 0,
        hakimi: {
          enabled: true,
          material: 'daylight',
          bgBlurLevel: 2,
          bgDimLevel: 0,
          splashMode: 'off',
          sidebarCrystal: true,
          composerSnow: false,
          peekCat: true,
          contextCompactBar: true,
          fileRevealMenu: true,
          activeGalleryId: 'default',
          activeGalleryVariant: 'auto',
        },
      },
    },
  ];

  var HAKIMI_SPLASH_LOAD_PROMISE = null;

  var BUILTIN_ART_THEMES_UI = [
    {
      id: 'washi',
      name: '宣墨',
      subtitle: '松烟墨块 · 御窑宣纸',
      sceneSubtitle: { light: '穿云水墨 · 御窑宣纸', dark: '古卷泼墨 · 松烟流金' },
      cleanChatLabel: '对话区隐藏诗词',
      stageFallback: {
        light: 'linear-gradient(145deg, #F5EFE3 0%, #FAF7F0 52%, #EAE2D1 100%)',
        dark: 'linear-gradient(145deg, #101013 0%, #17161B 52%, #0D0C0F 100%)',
      },
      accentDot: '#B03016',
      accentDotDark: '#D96B43',
      builtin: true,
      hasLiveShader: true,
    },
    {
      id: 'eclipse',
      name: '星空',
      subtitle: '墨曜深空 · 霞光暮韵',
      sceneSubtitle: { light: '镜湖破晓 · 乌尤尼观星', dark: '暗蚀深空 · 卡西尼日冕' },
      stageFallback: {
        light: 'linear-gradient(180deg, #7E8DC6 0%, #D8CCE4 48%, #F8E2CE 74%, #9598C4 100%)',
        dark: 'linear-gradient(145deg, #06070A 0%, #0E1018 58%, #07080C 100%)',
      },
      accentDot: '#236479',
      accentDotDark: '#F2BF4E',
      builtin: true,
      hasLiveShader: true,
    },
    {
      id: 'monolith',
      name: '印象厚涂',
      subtitle: '日光花园 · 橄榄墨画布',
      sceneSubtitle: { light: '日光花园 · 天窗水洗画布', dark: '七彩夜画 · 托斯卡纳橄榄墨' },
      stageFallback: {
        light: 'linear-gradient(145deg, #D6F1EA 0%, #FAFDFE 50%, #FBEED9 100%)',
        dark: 'linear-gradient(145deg, #13221C 0%, #121713 52%, #241928 100%)',
      },
      accentDot: '#B62B5C',
      accentDotDark: '#68C294',
      builtin: true,
      hasLiveShader: true,
    },
    {
      id: 'vangogh',
      name: '梵高',
      subtitle: '星月夜 · 麦田群鸦 — 活的油画',
      sceneSubtitle: { light: '麦田群鸦 (1890) · 鸦群飞起', dark: '星月夜 (1889) · 原作笔触流动' },
      stageFallback: {
        light: 'linear-gradient(180deg, #3F74C2 0%, #7DAEDF 40%, #E2BE45 44%, #C9963A 100%)',
        dark: 'linear-gradient(145deg, #0C1A38 0%, #10182A 54%, #1B2B4B 100%)',
      },
      accentDot: '#A64E12',
      accentDotDark: '#E9BC42',
      builtin: true,
      lazyHook: true,
      hasLiveShader: true,
    },
  ];

  var ART_BACKDROP_OPTIONS = [
    { id: 'off', name: '关闭' },
    { id: 'blur', name: '全区模糊' },
    { id: 'edge', name: '边缘渐透' },
    { id: 'immersed', name: '通透沉浸' },
  ];

  var ART_QUALITY_OPTIONS = [
    { id: 'low', name: '画质：节能' },
    { id: 'medium', name: '画质：均衡' },
    { id: 'high', name: '画质：高清' },
    { id: 'ultra', name: '画质：极致' },
  ];

  var ART_RES_OPTIONS = [
    { id: 'low', name: '清晰度：轻快' },
    { id: 'medium', name: '清晰度：标准' },
    { id: 'high', name: '清晰度：锐利' },
    { id: 'native', name: '清晰度：原生' },
  ];

  var ART_BUNDLE_LOAD_PROMISE = null;
  var ART_EXTERNAL_HOOK_LOADED = {};
  var ART_EXTERNAL_HOOK_INFLIGHT = {};
  var OPTICAL_STAGE_CTL = null;

  var OBSIDIAN_PRESET_THEMES = [
    { id: 'obsidian-dark', name: '深空黑曜', sub: '冷调暗夜 · 极光蓝底光', scheme: 'prism-default', themeMode: 'dark', lightPreset: 'crystal', side: '#09090B', bg: '#0E0E11', glow: '#4285F4' },
    { id: 'warm-charcoal', name: '暖炭玄岩', sub: '护眼暖炭 · 琥珀霞底光', scheme: 'warm-carbon', themeMode: 'dark', lightPreset: 'crystal', side: '#10100F', bg: '#141413', glow: '#D97757' },
    { id: 'daylight-crystal', name: '日光水晶', sub: '青灰瓷白 · 蔚蓝天光', scheme: 'daylight-crystal', themeMode: 'light', lightPreset: 'crystal', side: '#E8EEF6', bg: '#F4F7FB', glow: '#3B82F6' },
    { id: 'warm-alabaster', name: '暖雪石膏', sub: '宣纸暖白 · 赤陶微光', scheme: 'warm-alabaster', themeMode: 'light', lightPreset: 'alabaster', side: '#EBE6DC', bg: '#F6F4EE', glow: '#C25934' },
  ];

  var VIVIDNESS_OPTIONS = [
    { id: 'soft', name: '柔和' },
    { id: 'balanced', name: '均衡' },
    { id: 'vivid', name: '鲜明' },
  ];

  function renderPixelMascotSpritesHtml(cfg) {
    var spec = String((cfg && ((cfg.companions && cfg.companions.mascotSpec) || cfg.mascotSpec)) || 'crab').toLowerCase();
    if (spec === 'off' || spec === 'none') return '';
    var rainbow = Boolean(cfg && cfg.prismaticCoat);
    var catBody = rainbow ? 'url(#ds-neko-rainbow)' : '#9B7BF7';
    var catEar = rainbow ? '#38BDF8' : '#7C5CE8';
    var catBelly = rainbow ? '#FDE047' : '#C4B5FD';
    var crabSvg = '<svg class="ds-px-sprite ds-px-crab" viewBox="0 0 16 12" width="24" height="18" shape-rendering="crispEdges" aria-hidden="true">' +
      '<rect x="3" y="2" width="10" height="6" fill="#E97B56"/>' +
      '<rect x="1" y="4" width="2" height="3" fill="#D96743"/>' +
      '<rect x="13" y="4" width="2" height="3" fill="#D96743"/>' +
      '<rect x="5" y="4" width="2" height="2" fill="#141418"/>' +
      '<rect x="9" y="4" width="2" height="2" fill="#141418"/>' +
      '<rect x="4" y="8" width="2" height="3" fill="#D96743"/>' +
      '<rect x="7" y="8" width="2" height="3" fill="#D96743"/>' +
      '<rect x="10" y="8" width="2" height="3" fill="#D96743"/>' +
    '</svg>';
    var nekoSvg = '<svg class="ds-px-sprite ds-px-neko" viewBox="0 0 16 14" width="24" height="21" shape-rendering="crispEdges" aria-hidden="true">' +
      (rainbow ? '<defs><linearGradient id="ds-neko-rainbow" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38BDF8"/><stop offset="35%" stop-color="#A855F7"/><stop offset="70%" stop-color="#FB7185"/><stop offset="100%" stop-color="#FACC15"/></linearGradient></defs>' : '') +
      '<rect x="3" y="1" width="2" height="3" fill="' + catEar + '"/>' +
      '<rect x="11" y="1" width="2" height="3" fill="' + catEar + '"/>' +
      '<rect x="3" y="3" width="10" height="7" fill="' + catBody + '"/>' +
      '<rect x="5" y="7" width="6" height="3" fill="' + catBelly + '" opacity="0.55"/>' +
      '<rect x="5" y="5" width="2" height="2" fill="#141418"/>' +
      '<rect x="9" y="5" width="2" height="2" fill="#141418"/>' +
      '<rect x="13" y="5" width="2" height="2" fill="' + catEar + '"/>' +
      '<rect x="4" y="10" width="2" height="3" fill="' + catEar + '"/>' +
      '<rect x="10" y="10" width="2" height="3" fill="' + catEar + '"/>' +
    '</svg>';
    var foxSvg = '<svg class="ds-px-sprite ds-px-fox" viewBox="0 0 16 14" width="24" height="21" shape-rendering="crispEdges" aria-hidden="true">' +
      '<rect x="3" y="1" width="2" height="3" fill="#EA580C"/>' +
      '<rect x="11" y="1" width="2" height="3" fill="#EA580C"/>' +
      '<rect x="3" y="3" width="10" height="7" fill="#F97316"/>' +
      '<rect x="5" y="7" width="6" height="3" fill="#FFF7ED"/>' +
      '<rect x="5" y="5" width="2" height="2" fill="#141418"/>' +
      '<rect x="9" y="5" width="2" height="2" fill="#141418"/>' +
      '<rect x="4" y="10" width="2" height="3" fill="#C2410C"/>' +
      '<rect x="10" y="10" width="2" height="3" fill="#C2410C"/>' +
    '</svg>';
    var pandaSvg = '<svg class="ds-px-sprite ds-px-panda" viewBox="0 0 16 14" width="24" height="21" shape-rendering="crispEdges" aria-hidden="true">' +
      '<rect x="3" y="1" width="3" height="2" fill="#18181B"/>' +
      '<rect x="10" y="1" width="3" height="2" fill="#18181B"/>' +
      '<rect x="3" y="3" width="10" height="7" fill="#F4F4F5"/>' +
      '<rect x="4" y="5" width="3" height="2" fill="#18181B"/>' +
      '<rect x="9" y="5" width="3" height="2" fill="#18181B"/>' +
      '<rect x="4" y="10" width="2" height="3" fill="#18181B"/>' +
      '<rect x="10" y="10" width="2" height="3" fill="#18181B"/>' +
    '</svg>';
    var whaleSvg = '<svg class="ds-px-sprite ds-px-whale" viewBox="0 0 18 12" width="27" height="18" shape-rendering="crispEdges" aria-hidden="true">' +
      '<rect x="3" y="3" width="10" height="6" fill="#3B82F6"/>' +
      '<rect x="13" y="5" width="3" height="2" fill="#60A5FA"/>' +
      '<rect x="15" y="3" width="2" height="2" fill="#60A5FA"/>' +
      '<rect x="5" y="7" width="6" height="2" fill="#DBEAFE"/>' +
      '<rect x="5" y="5" width="2" height="1" fill="#0F172A"/>' +
      '<rect x="7" y="1" width="1" height="2" fill="#93C5FD"/>' +
    '</svg>';
    if (spec === 'neko') return nekoSvg;
    if (spec === 'fox') return foxSvg + nekoSvg;
    if (spec === 'panda') return pandaSvg + nekoSvg;
    if (spec === 'deepy' || spec === 'whale') return whaleSvg + nekoSvg;
    if (spec === 'quad') return crabSvg + foxSvg + pandaSvg + nekoSvg;
    return crabSvg + nekoSvg;
  }

  function resolveOpticalRimGradient(cfg) {
    var tone = (cfg && cfg.rimTone) || 'follow';
    var scheme = (cfg && cfg.colorScheme) || 'prism-default';
    if (tone === 'cobalt') return 'linear-gradient(90deg, transparent 4%, #3B82F6 24%, #60A5FA 50%, #38BDF8 76%, transparent 96%)';
    if (tone === 'iris') return 'linear-gradient(90deg, transparent 4%, #8B5CF6 24%, #C084FC 50%, #A78BFA 76%, transparent 96%)';
    if (tone === 'amber') return 'linear-gradient(90deg, transparent 4%, #D97706 22%, #FBBF24 50%, #F59E0B 78%, transparent 96%)';
    if (tone === 'mono') return 'linear-gradient(90deg, transparent 6%, rgba(226,232,240,0.45) 30%, rgba(248,250,252,0.72) 50%, rgba(203,213,225,0.45) 70%, transparent 94%)';
    if (scheme === 'warm-carbon' || scheme === 'warm-alabaster') {
      return 'linear-gradient(90deg, transparent 4%, #D97757 22%, #F0A37E 45%, #F6BD60 68%, #FFF3EA 84%, transparent 96%)';
    }
    return 'linear-gradient(90deg, transparent 2%, rgba(255,255,255,0.88) 16%, #4285F4 34%, #9B72CB 54%, #EA4335 74%, #FBBC04 88%, transparent 98%)';
  }

  function disposeStudioOpticalStage() {
    if (!OPTICAL_STAGE_CTL) return;
    try { OPTICAL_STAGE_CTL.destroy(); } catch (_) {}
    OPTICAL_STAGE_CTL = null;
  }

  function syncStudioOpticalStage() {
    var stageEl = document.getElementById('ds-stage-wrap');
    if (!stageEl || state.activeTab !== 'home') {
      disposeStudioOpticalStage();
      return;
    }
    var cfg = currentConfig();
    var comp = resolveUiComposition(cfg);
    var rh = getEffectiveRhine(cfg);
    var art = getEffectiveArtScene(cfg);
    var isOptical = cfg.skinMode === 'optical' && !comp.effective.wallpaperLayer && !rh.enabled && !art.enabled;
    var showRipple = isOptical && comp.effective.rippleField !== false;
    if (!showRipple) {
      disposeStudioOpticalStage();
      return;
    }
    var isLight = document.documentElement.getAttribute('data-prism-theme') === 'light';
    var scheme = String(cfg.colorScheme || 'prism-default');
    var tone = String(cfg.rimTone || 'follow');
    var vivid = String(cfg.vividness || 'balanced');
    var still = cfg.motionTier === 'off' || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches && !cfg.ignoreReducedMotion);

    if (OPTICAL_STAGE_CTL && OPTICAL_STAGE_CTL.stageEl === stageEl && OPTICAL_STAGE_CTL.canvas && OPTICAL_STAGE_CTL.canvas.isConnected) {
      OPTICAL_STAGE_CTL.update({ isLight: isLight, scheme: scheme, tone: tone, vivid: vivid, still: still });
      return;
    }
    disposeStudioOpticalStage();

    var cv = document.createElement('canvas');
    cv.className = 'ds-optical-canvas';
    cv.id = 'ds-optical-canvas';
    cv.setAttribute('aria-hidden', 'true');
    stageEl.insertBefore(cv, stageEl.firstChild);

    var ctx2d = null;
    try { ctx2d = cv.getContext('2d'); } catch (_) {}
    if (!ctx2d) {
      if (cv.parentNode) cv.parentNode.removeChild(cv);
      return;
    }

    var opts = { isLight: isLight, scheme: scheme, tone: tone, vivid: vivid, still: still };
    var glyphs = '0123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz·:+';
    var rafId = 0;
    var alive = true;
    var ptr = { x: 0.56, y: 0.88, active: false, ts: 0 };
    var ripples = [];
    var lastDraw = 0;

    function paletteFor() {
      var warm = opts.scheme === 'warm-carbon' || opts.scheme === 'warm-alabaster' || opts.scheme === 'gruvbox';
      var t = opts.tone;
      var mul = opts.vivid === 'soft' ? 0.65 : opts.vivid === 'vivid' ? 1.25 : 1.0;
      if (opts.isLight) {
        if (warm) return { bg: '#F6F4EE', c1: 'rgba(194,89,52,' + (0.26 * mul).toFixed(2) + ')', c2: 'rgba(217,119,6,' + (0.20 * mul).toFixed(2) + ')', c3: 'rgba(234,88,12,' + (0.14 * mul).toFixed(2) + ')', ink: 'rgba(102,92,78,', wave: 'rgba(194,89,52,' };
        if (t === 'iris') return { bg: '#F4F7FB', c1: 'rgba(124,58,237,' + (0.24 * mul).toFixed(2) + ')', c2: 'rgba(139,92,246,' + (0.18 * mul).toFixed(2) + ')', c3: 'rgba(56,189,248,' + (0.15 * mul).toFixed(2) + ')', ink: 'rgba(85,102,130,', wave: 'rgba(124,58,237,' };
        if (t === 'amber') return { bg: '#F4F7FB', c1: 'rgba(217,119,6,' + (0.24 * mul).toFixed(2) + ')', c2: 'rgba(245,158,11,' + (0.18 * mul).toFixed(2) + ')', c3: 'rgba(37,99,235,' + (0.12 * mul).toFixed(2) + ')', ink: 'rgba(85,102,130,', wave: 'rgba(217,119,6,' };
        if (t === 'mono') return { bg: '#F4F7FB', c1: 'rgba(100,116,139,' + (0.18 * mul).toFixed(2) + ')', c2: 'rgba(148,163,184,' + (0.14 * mul).toFixed(2) + ')', c3: 'rgba(71,85,105,' + (0.10 * mul).toFixed(2) + ')', ink: 'rgba(100,116,139,', wave: 'rgba(51,65,85,' };
        return { bg: '#F4F7FB', c1: 'rgba(59,130,246,' + (0.26 * mul).toFixed(2) + ')', c2: 'rgba(139,92,246,' + (0.20 * mul).toFixed(2) + ')', c3: 'rgba(56,189,248,' + (0.22 * mul).toFixed(2) + ')', ink: 'rgba(85,102,130,', wave: 'rgba(37,99,235,' };
      }
      if (warm) return { bg: '#141413', c1: 'rgba(217,119,87,' + (0.42 * mul).toFixed(2) + ')', c2: 'rgba(242,184,75,' + (0.28 * mul).toFixed(2) + ')', c3: 'rgba(194,89,52,' + (0.22 * mul).toFixed(2) + ')', ink: 'rgba(180,174,162,', wave: 'rgba(240,163,126,' };
      if (t === 'iris') return { bg: '#0B0B0E', c1: 'rgba(139,92,246,' + (0.46 * mul).toFixed(2) + ')', c2: 'rgba(192,132,252,' + (0.28 * mul).toFixed(2) + ')', c3: 'rgba(66,133,244,' + (0.22 * mul).toFixed(2) + ')', ink: 'rgba(146,148,156,', wave: 'rgba(196,181,253,' };
      if (t === 'amber') return { bg: '#0B0B0E', c1: 'rgba(245,158,11,' + (0.42 * mul).toFixed(2) + ')', c2: 'rgba(251,191,36,' + (0.28 * mul).toFixed(2) + ')', c3: 'rgba(234,88,12,' + (0.22 * mul).toFixed(2) + ')', ink: 'rgba(146,148,156,', wave: 'rgba(252,211,77,' };
      if (t === 'mono') return { bg: '#0B0B0E', c1: 'rgba(203,213,225,' + (0.22 * mul).toFixed(2) + ')', c2: 'rgba(148,163,184,' + (0.16 * mul).toFixed(2) + ')', c3: 'rgba(241,245,249,' + (0.10 * mul).toFixed(2) + ')', ink: 'rgba(146,148,156,', wave: 'rgba(226,232,240,' };
      if (t === 'cobalt') return { bg: '#0B0B0E', c1: 'rgba(49,134,255,' + (0.48 * mul).toFixed(2) + ')', c2: 'rgba(92,198,252,' + (0.36 * mul).toFixed(2) + ')', c3: 'rgba(37,99,235,' + (0.24 * mul).toFixed(2) + ')', ink: 'rgba(146,148,156,', wave: 'rgba(124,226,255,' };
      return { bg: '#0B0B0E', c1: 'rgba(49,134,255,' + (0.48 * mul).toFixed(2) + ')', c2: 'rgba(92,198,252,' + (0.36 * mul).toFixed(2) + ')', c3: 'rgba(155,114,203,' + (0.26 * mul).toFixed(2) + ')', ink: 'rgba(146,148,156,', wave: 'rgba(138,180,248,' };
    }

    function drawFrame(now) {
      if (!alive || !stageEl.isConnected) return;
      var rect = stageEl.getBoundingClientRect();
      var w = Math.max(180, Math.round(rect.width || 420));
      var h = Math.max(120, Math.round(rect.height || 260));
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      var pw = Math.round(w * dpr);
      var ph = Math.round(h * dpr);
      if (cv.width !== pw || cv.height !== ph) {
        cv.width = pw;
        cv.height = ph;
      }
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      var pal = paletteFor();
      ctx2d.fillStyle = pal.bg;
      ctx2d.fillRect(0, 0, w, h);

      var t = opts.still ? 2.4 : (now * 0.00055);
      // 1. Authentic Bottom Horizon Aurora Glow (rising softly from behind the composer!)
      var shift1 = Math.sin(t) * w * 0.12;
      var shift2 = Math.cos(t * 0.78) * w * 0.14;
      var g1 = ctx2d.createRadialGradient(w * 0.56 + shift1, h * 1.04, 4, w * 0.56 + shift1, h * 0.98, w * 0.62);
      g1.addColorStop(0, pal.c2);
      g1.addColorStop(0.45, pal.c1);
      g1.addColorStop(1, 'rgba(0,0,0,0)');
      ctx2d.fillStyle = g1;
      ctx2d.fillRect(0, 0, w, h);

      var g2 = ctx2d.createRadialGradient(w * 0.28 + shift2, h * 1.02, 2, w * 0.28 + shift2, h * 0.96, w * 0.46);
      g2.addColorStop(0, pal.c3);
      g2.addColorStop(1, 'rgba(0,0,0,0)');
      ctx2d.fillStyle = g2;
      ctx2d.fillRect(0, 0, w, h);

      // 2. Authentic Obsidian ASCII Character Matrix Ripple Field
      var cw = 11;
      var ch = 13;
      var cols = Math.ceil(w / cw);
      var rows = Math.ceil(h / ch);
      ctx2d.font = '500 9px ui-monospace, Consolas, monospace';
      ctx2d.textBaseline = 'top';
      var activeRipples = ripples.filter(function (rp) { return (now - rp.ts) < 1600; });
      ripples = activeRipples;

      for (var r = 0; r < rows; r++) {
        var ny = (r * ch) / h;
        var horizonBoost = Math.pow(Math.max(0, ny - 0.34) / 0.66, 2.0);
        for (var c = 0; c < cols; c++) {
          var nx = (c * cw) / w;
          var seed = ((r * 37 + c * 17) ^ (r * 13)) & 63;
          var wave = 0.5 + 0.5 * Math.sin(nx * 5.2 + t * 1.8 - ny * 3.1 + (seed % 5) * 0.2);
          var lift = horizonBoost * (0.28 + 0.24 * wave);
          for (var k = 0; k < activeRipples.length; k++) {
            var rp = activeRipples[k];
            var age = (now - rp.ts) * 0.001;
            var dist = Math.hypot((nx - rp.x) * w, (ny - rp.y) * h);
            var ring = Math.exp(-Math.pow((dist - age * 140) / 26, 2)) * (1 - age / 1.6);
            lift += ring * 0.65;
          }
          if (ptr.active && (now - ptr.ts) < 1500) {
            var pd = Math.hypot((nx - ptr.x) * w, (ny - ptr.y) * h);
            if (pd < 95) lift += (1 - pd / 95) * 0.32;
          }
          var alpha = Math.min(0.72, 0.055 + lift * 0.48);
          if (alpha < 0.06) continue;
          var chIdx = (seed + Math.floor(t * 2 + (lift > 0.32 ? 7 : 0))) % glyphs.length;
          ctx2d.fillStyle = (lift > 0.26 ? pal.wave : pal.ink) + alpha.toFixed(2) + ')';
          ctx2d.fillText(glyphs.charAt(chIdx), c * cw + 1, r * ch + 1);
        }
      }
      lastDraw = now;
    }

    function loop(now) {
      rafId = 0;
      if (!alive || !stageEl.isConnected || document.hidden || opts.still) return;
      if (now - lastDraw >= 66) drawFrame(now);
      rafId = window.requestAnimationFrame(loop);
    }

    function kick() {
      if (!alive) return;
      drawFrame(performance.now());
      if (!opts.still && !document.hidden && !rafId) {
        rafId = window.requestAnimationFrame(loop);
      }
    }

    function onMove(ev) {
      if (!alive || opts.still) return;
      var rect = stageEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      ptr.x = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width));
      ptr.y = Math.max(0, Math.min(1, (ev.clientY - rect.top) / rect.height));
      ptr.active = true;
      ptr.ts = performance.now();
    }
    function onDown(ev) {
      if (!alive || opts.still) return;
      var rect = stageEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      ripples.push({
        x: Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width)),
        y: Math.max(0, Math.min(1, (ev.clientY - rect.top) / rect.height)),
        ts: performance.now(),
      });
      if (ripples.length > 4) ripples.shift();
    }
    function onVis() {
      if (document.hidden && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!document.hidden && !opts.still && !rafId) {
        rafId = window.requestAnimationFrame(loop);
      }
    }

    stageEl.addEventListener('pointermove', onMove, { passive: true });
    stageEl.addEventListener('pointerdown', onDown, { passive: true });
    document.addEventListener('visibilitychange', onVis);

    OPTICAL_STAGE_CTL = {
      stageEl: stageEl,
      canvas: cv,
      update: function (next) {
        opts = next;
        if (opts.still && rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        kick();
      },
      destroy: function () {
        alive = false;
        if (rafId) { window.cancelAnimationFrame(rafId); rafId = 0; }
        try { stageEl.removeEventListener('pointermove', onMove); } catch (_) {}
        try { stageEl.removeEventListener('pointerdown', onDown); } catch (_) {}
        try { document.removeEventListener('visibilitychange', onVis); } catch (_) {}
        if (cv && cv.parentNode) cv.parentNode.removeChild(cv);
      },
    };
    kick();
  }

  function renderOpticalPanel(app, cfg) {
    if ((cfg.skinMode || '') !== 'optical') return '';
    var comp = resolveUiComposition(cfg);
    var curScheme = String(cfg.colorScheme || 'prism-default');
    var isLight = document.documentElement.getAttribute('data-prism-theme') === 'light';
    var curRim = String(cfg.rimTone || 'follow');
    var curMascot = String((cfg.companions && cfg.companions.mascotSpec) || cfg.mascotSpec || 'crab');
    var curVivid = String(cfg.vividness || 'balanced');

    var presetCards = OBSIDIAN_PRESET_THEMES.map(function (t) {
      var act = (curScheme === t.scheme && (t.themeMode === 'light') === isLight) ? ' active' : '';
      return '<button type="button" class="ds-art-theme-card ds-opt-theme-card' + act + '" data-optical-preset="' + t.id + '" aria-pressed="' + (act ? 'true' : 'false') + '">' +
        '<span class="ds-opt-swatch" style="background:linear-gradient(90deg,' + t.side + ' 0%,' + t.side + ' 32%,' + t.bg + ' 32%,' + t.bg + ' 100%);box-shadow:inset 0 -3px 6px ' + t.glow + '66"></span>' +
        '<span class="ds-art-theme-meta">' +
          '<span class="ds-art-theme-name">' + esc(t.name) + '</span>' +
          '<span class="ds-art-theme-sub">' + esc(t.sub) + '</span>' +
        '</span>' +
      '</button>';
    }).join('');

    var rimHtml = RIM_TONE_OPTIONS.map(function (r) {
      var act = curRim === r.id ? ' active' : '';
      return '<button type="button" class="ds-chip' + act + '" data-rim-tone="' + r.id + '" aria-pressed="' + (act ? 'true' : 'false') + '">' + esc(r.name) + '</button>';
    }).join('');

    var mascotOpts = COMPANION_OPTIONS.concat([{ id: 'off', name: '隐藏' }]);
    var mascotHtml = mascotOpts.map(function (o) {
      var act = curMascot === o.id ? ' active' : '';
      return '<button type="button" class="ds-chip' + act + '" data-mascot-spec="' + o.id + '" aria-pressed="' + (act ? 'true' : 'false') + '">' + esc(o.name) + '</button>';
    }).join('');

    var vividHtml = VIVIDNESS_OPTIONS.map(function (v) {
      var act = curVivid === v.id ? ' active' : '';
      return '<button type="button" class="ds-chip' + act + '" data-optical-vivid="' + v.id + '" aria-pressed="' + (act ? 'true' : 'false') + '">' + esc(v.name) + '</button>';
    }).join('');

    return '<div class="ds-section ds-optical-panel" id="ds-optical-panel">' +
      '<div class="ds-sec-title">' +
        '<span class="ds-panel-heading">' + studioIcon('optical') + '<span>黑曜光学</span></span>' +
        '<div class="ds-toolbar" style="gap:8px">' +
          '<label class="ds-switch"><input type="checkbox" data-module-toggle="rippleField"' + (comp.effective.rippleField ? ' checked' : '') + ' /><span class="ds-switch-track"></span><span>字符光场</span></label>' +
          '<label class="ds-switch"><input type="checkbox" data-module-toggle="opticalFacet"' + (comp.effective.opticalFacet ? ' checked' : '') + ' /><span class="ds-switch-track"></span><span>棱镜光带</span></label>' +
        '</div>' +
      '</div>' +
      '<div class="ds-opt-theme-grid">' + presetCards + '</div>' +
      '<div class="ds-rhine-rows">' +
        '<div class="ds-rhine-row"><span class="ds-muted">棱镜光谱</span><div class="ds-chips">' + rimHtml + '</div></div>' +
        '<div class="ds-rhine-row"><span class="ds-muted">像素伙伴</span><div class="ds-chips">' + mascotHtml + '</div></div>' +
        '<div class="ds-rhine-row"><span class="ds-muted">光场鲜明度</span><div class="ds-chips">' + vividHtml +
          '<label class="ds-switch" style="margin-left:8px"><input type="checkbox" data-optical-check="prismaticCoat"' + (cfg.prismaticCoat ? ' checked' : '') + ' /><span class="ds-switch-track"></span><span>小紫猫彩虹披风</span></label>' +
        '</div></div>' +
      '</div>' +
    '</div>';
  }

  function renderCodexPanel(app, cfg) {
    if ((cfg.skinMode || '') !== 'codex-minimal') return '';
    var tel = cfg.telemetry || {};
    var fonts = (state.systemFonts && state.systemFonts.fonts) || [];
    var uiFontVal = cfg.uiFontCustom || cfg.uiFont || 'default';
    var chatFontVal = cfg.chatFontCustom || cfg.chatFont || 'default';
    var codeFontVal = cfg.codeFontCustom || cfg.codeFont || 'default';
    var pol = cfg.themeMode === 'light'
      ? 'light'
      : (cfg.themeMode === 'dark' ? 'dark' : (cfg.colorScheme === 'codex-pure-white' ? 'light' : 'auto'));

    var polOpts = [
      { id: 'auto', name: '跟随系统' },
      { id: 'light', name: '纯白昼间' },
      { id: 'dark', name: '中性炭灰' },
    ];
    var polHtml = polOpts.map(function (o) {
      var act = pol === o.id ? ' active' : '';
      return '<button type="button" class="ds-chip' + act + '" data-codex-polarity="' + o.id + '" aria-pressed="' + (act ? 'true' : 'false') + '">' + esc(o.name) + '</button>';
    }).join('');

    return '<div class="ds-section ds-codex-panel" id="ds-codex-panel">' +
      '<div class="ds-sec-title">' +
        '<span class="ds-panel-heading">' + studioIcon('codex-minimal') + '<span>Codex 极简</span></span>' +
        '<span class="ds-muted">零模糊 · 原生布局</span>' +
      '</div>' +
      '<div class="ds-rhine-rows">' +
        '<div class="ds-rhine-row"><span class="ds-muted">昼夜极净</span><div class="ds-chips">' + polHtml + '</div></div>' +
        '<div class="ds-rhine-row"><span class="ds-muted">额度样式</span><div class="ds-codex-select-pair">' +
          '<select class="ds-select" data-v5-nested="telemetry.quotaStyle" aria-label="主池额度条样式">' + QUOTA_STYLES.map(function (q) { return '<option value="' + q.id + '"' + ((tel.quotaStyle || 'segments') === q.id ? ' selected' : '') + '>主池: ' + esc(q.name) + '</option>'; }).join('') + '</select>' +
          '<select class="ds-select" data-v5-nested="telemetry.quotaOtherStyle" aria-label="其余池额度条样式">' + QUOTA_OTHER_STYLES.map(function (q) { return '<option value="' + q.id + '"' + ((tel.quotaOtherStyle || 'lines') === q.id ? ' selected' : '') + '>其余池: ' + esc(q.name) + '</option>'; }).join('') + '</select>' +
        '</div></div>' +
        '<div class="ds-codex-font-grid">' +
          '<div class="ds-v5-field"><label><span>UI 字体</span></label><select class="ds-select" data-font-zone="ui">' + renderFontSelectOptions(fonts, uiFontVal, false) + '</select></div>' +
          '<div class="ds-v5-field"><label><span>对话字体</span></label><select class="ds-select" data-font-zone="chat">' + renderFontSelectOptions(fonts, chatFontVal, false) + '</select></div>' +
          '<div class="ds-v5-field"><label><span>代码字体</span></label><select class="ds-select" data-font-zone="code">' + renderFontSelectOptions(fonts, codeFontVal, true) + '</select></div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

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
  var CAPSULE_MOTION_THEMES = [
    { id: 'neon', name: '绯红 · Neon', dot: '#e14d67' },
    { id: 'argon', name: '星紫 · Argon', dot: '#7c5ce6' },
    { id: 'hydrogen', name: '深青 · Hydrogen', dot: '#38a3c7' },
    { id: 'helium', name: '冰川蓝 · Helium', dot: '#8cbce6' },
    { id: 'carbon', name: '黑金 · Carbon', dot: '#c78c3c' },
    { id: 'flash', name: '流金 · Flash', dot: '#eab308' },
    { id: 'opus', name: '赤陶 · Opus', dot: '#e07b53' },
    { id: 'sonnet', name: '暖褐 · Sonnet', dot: '#d47c5d' },
    { id: 'haiku', name: '青黛 · Haiku', dot: '#5ea8a0' },
    { id: 'codex', name: '星云 · Codex', dot: '#8b5cf6' },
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
    presets: [],
    items: [],
    dynamicThemes: BUILTIN_DYN,
    artThemes: BUILTIN_ART_THEMES_UI.slice(),
    artThemesDir: '',
    artThemeErrors: [],
    waterfallCompact: false,
    waterfallCacheMode: 'session',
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
    hakimiOpen: null,
    hakimiDataLoaded: false,
    hakimiDataLoading: false,
    hakimiGallery: null,
    hakimiPack106: null,
    hakimiLunar: null,
    hakimiLunarLocale: '',
    hakimiBusyAction: '',
    hakimiProgressText: '',
    hakimiSplashLoading: false,
    showHelp: false,
    showUninstalled: false,
    showTakeoverSteps: false,
    draggingOver: false,
    presetExportJson: '',
    stageScene: 'chat',
    autopilotDetailOpen: false,
    codeHarmonyDetailOpen: false,
    forgePrompt: '',
    forgeImageDataUri: '',
    forgeImageName: '',
    shareSheetOpen: false,
    shareImportText: '',
    shareImportFeedback: '',
    shareImportError: false,
    radarByAppId: {},
    radarSummary: null,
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
  var EXPERT = window.__PRISM_EXPERT_RUNTIME__ || null;
  var SHARE_RETURN_FOCUS_EL = null;

  var DEFAULT_AUTOPILOT_UI = {
    enabled: true,
    focusOnDiff: true,
    focusOnTerminal: true,
    circadianShift: false,
    batterySaver: true,
    focusVeilBoost: 0.34,
  };

  var DEFAULT_CODE_HARMONY_UI = {
    enabled: true,
    strength: 0.72,
    minCodeLc: 75,
    minCommentLc: 58,
    terminalHarmony: true,
    cvdSafeDiff: true,
  };

  function getEffectiveAutopilot(cfg) {
    var raw = (cfg && cfg.autopilot && typeof cfg.autopilot === 'object') ? cfg.autopilot : {};
    if (EXPERT && typeof EXPERT.sanitizeAutopilotConfig === 'function') {
      return EXPERT.sanitizeAutopilotConfig(raw, DEFAULT_AUTOPILOT_UI);
    }
    return Object.assign({}, DEFAULT_AUTOPILOT_UI, raw);
  }

  function getEffectiveCodeHarmony(cfg) {
    var raw = (cfg && cfg.codeHarmony && typeof cfg.codeHarmony === 'object') ? cfg.codeHarmony : {};
    if (EXPERT && typeof EXPERT.sanitizeCodeHarmonyConfig === 'function') {
      return EXPERT.sanitizeCodeHarmonyConfig(raw, DEFAULT_CODE_HARMONY_UI);
    }
    return Object.assign({}, DEFAULT_CODE_HARMONY_UI, raw);
  }

  function rgbTripletToHex(tripletStr, fallbackHex) {
    var parts = String(tripletStr || '').split(',').map(function (s) { return parseInt(s.trim(), 10); });
    if (parts.length < 3 || parts.some(function (n) { return !Number.isFinite(n); })) {
      return fallbackHex || '#15161a';
    }
    var to2 = function (v) { return Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'); };
    return '#' + to2(parts[0]) + to2(parts[1]) + to2(parts[2]);
  }

  function resolveStageSurfaceAndAccentHex(cfg, isLight) {
    var c = cfg || {};
    var sch = schemeInfoOf(c.colorScheme);
    var rh = getEffectiveRhine(c);
    var art = getEffectiveArtScene(c);
    var comp = resolveUiComposition(c);
    var hasWall = Boolean(comp.effective.wallpaperLayer);
    var isRh = Boolean(rh.enabled);
    var isArt = Boolean(art.enabled) && !isRh;
    var isCodex = (c.skinMode === 'codex-minimal') && !hasWall && !isRh && !isArt;

    var bgHex = isLight ? '#f4f7fc' : rgbTripletToHex(sch.panelBg, '#141722');
    var accentHex = (c.accentMode === 'custom' && /^#[0-9a-f]{6}$/i.test(String(c.customAccent || '')))
      ? c.customAccent
      : (sch.dot || '#3b82f6');

    if (isCodex) {
      bgHex = isLight ? '#f6f6f6' : '#181818';
      accentHex = isLight ? '#2b7fff' : '#2c67c5';
    } else if (isRh) {
      bgHex = isLight ? '#f5f4ef' : '#171715';
      accentHex = resolveRhineAccentHex(rh, isLight);
    } else if (isArt) {
      var artMeta = findArtThemeMeta(art.themeId);
      bgHex = isLight ? '#f6f3ec' : '#12141b';
      accentHex = (artMeta && (isLight ? artMeta.accentDot : artMeta.accentDotDark)) || (artMeta && artMeta.accentDot) || accentHex;
    }
    return { bgHex: bgHex, accentHex: accentHex };
  }

  function buildStaticFallbackCodePalette(bgHex, accentHex, isLight) {
    var syntax = isLight
      ? {
          plain: '#1e293b',
          keyword: '#7c3aed',
          string: '#15803d',
          number: '#b45309',
          func: '#2563eb',
          type: '#0f766e',
          variable: '#be123c',
          operator: '#0369a1',
          comment: '#64748b',
          punctuation: '#475569',
          diffAdded: '#16a34a',
          diffRemoved: '#dc2626',
          diffAddedBg: 'rgba(22, 163, 74, 0.12)',
          diffRemovedBg: 'rgba(220, 38, 38, 0.12)',
        }
      : {
          plain: '#e2e8f0',
          keyword: '#c084fc',
          string: '#4ade80',
          number: '#fbbf24',
          func: '#60a5fa',
          type: '#2dd4bf',
          variable: '#fb7185',
          operator: '#38bdf8',
          comment: '#94a3b8',
          punctuation: '#cbd5e1',
          diffAdded: '#22c55e',
          diffRemoved: '#ef4444',
          diffAddedBg: 'rgba(34, 197, 94, 0.14)',
          diffRemovedBg: 'rgba(239, 68, 68, 0.14)',
        };
    var ansi = isLight
      ? ['#1e293b', '#dc2626', '#16a34a', '#ca8a04', '#2563eb', '#9333ea', '#0891b2', '#475569', '#64748b', '#ef4444', '#22c55e', '#eab308', '#3b82f6', '#a855f7', '#06b6d4', '#f8fafc']
      : ['#0f172a', '#ef4444', '#22c55e', '#eab308', '#3b82f6', '#a855f7', '#06b6d4', '#cbd5e1', '#64748b', '#f87171', '#4ade80', '#facc15', '#60a5fa', '#c084fc', '#22d3ee', '#f8fafc'];
    var minSynLc = 68;
    var minAnsiLc = 54;
    if (EXPERT && typeof EXPERT.calcApcaLc === 'function') {
      try {
        minSynLc = Math.round(Math.min(
          Math.abs(EXPERT.calcApcaLc(syntax.keyword, bgHex)),
          Math.abs(EXPERT.calcApcaLc(syntax.diffAdded, bgHex)),
          Math.abs(EXPERT.calcApcaLc(syntax.diffRemoved, bgHex))
        ) * 10) / 10;
        minAnsiLc = Math.round(Math.min.apply(null, ansi.slice(1, 15).map(function (h) {
          return Math.abs(EXPERT.calcApcaLc(h, bgHex));
        })) * 10) / 10;
      } catch (_) {}
    }
    return {
      meta: {
        bg: bgHex,
        accent: accentHex,
        dark: !isLight,
        cvdSafeDiff: false,
        diagnostics: {
          minSyntaxAbsLc: minSynLc,
          minAnsiColorAbsLc: minAnsiLc,
        },
      },
      syntax: syntax,
      ansi: ansi,
    };
  }

  function resolveStageExpertSnapshot(cfg, isLight, sceneOverride) {
    var rawScene = sceneOverride || state.stageScene || 'chat';
    var scene = (rawScene === 'diff' || rawScene === 'terminal') ? rawScene : 'chat';
    var autopilotCfg = getEffectiveAutopilot(cfg);
    var harmonyCfg = getEffectiveCodeHarmony(cfg);
    var surf = resolveStageSurfaceAndAccentHex(cfg, isLight);
    var modulation = (EXPERT && typeof EXPERT.resolveAutopilotModulation === 'function')
      ? EXPERT.resolveAutopilotModulation({
          autopilot: autopilotCfg,
          activeContext: scene,
          isDark: !isLight,
        })
      : {
          activeState: !autopilotCfg.enabled
            ? 'off'
            : (scene === 'diff' && autopilotCfg.focusOnDiff)
              ? 'focus-diff'
              : (scene === 'terminal' && autopilotCfg.focusOnTerminal)
                ? 'focus-terminal'
                : 'chat',
          veilBoost: (!autopilotCfg.enabled || scene === 'chat') ? 0 : (autopilotCfg.focusVeilBoost || 0.34),
          glassRefractionScale: (!autopilotCfg.enabled || scene === 'chat') ? 1 : 0.35,
          pauseBackgroundShaders: false,
          warmTintRgba: 'rgba(255, 196, 132, 0)',
          reasonZh: '',
        };
    var palette = (harmonyCfg.enabled !== false && EXPERT && typeof EXPERT.buildHarmonizedCodePalette === 'function')
      ? EXPERT.buildHarmonizedCodePalette({
          bg: surf.bgHex,
          accent: surf.accentHex,
          dark: !isLight,
          strength: harmonyCfg.strength,
          minCodeLc: harmonyCfg.minCodeLc,
          minCommentLc: harmonyCfg.minCommentLc,
          cvdSafeDiff: harmonyCfg.cvdSafeDiff,
        })
      : buildStaticFallbackCodePalette(surf.bgHex, surf.accentHex, isLight);

    return {
      scene: scene,
      autopilotCfg: autopilotCfg,
      harmonyCfg: harmonyCfg,
      modulation: modulation,
      palette: palette,
      bgHex: surf.bgHex,
      accentHex: surf.accentHex,
    };
  }

  function renderStageMockPaneInner(snap, ctx) {
    var scene = snap.scene;
    var pal = snap.palette;
    var syn = pal.syntax;
    var hCfg = snap.harmonyCfg;
    var mod = snap.modulation;
    var diag = (pal.meta && pal.meta.diagnostics) || {};

    if (scene === 'diff') {
      var minLc = Number(diag.minSyntaxAbsLc || 75).toFixed(1);
      var diffBadge = hCfg.enabled !== false
        ? ('APCA Lc ' + minLc + (hCfg.cvdSafeDiff ? ' · 无障碍青绯' : ''))
        : ('默认配色 · Lc ' + minLc);
      var diffFocusNote = mod.activeState === 'focus-diff'
        ? '专注护眼已激活 · 玻璃折射已收敛'
        : 'Git Diff 语法与色觉对比检视';
      var diffVars = [
        'background:' + ctx.codeBg,
        'color:' + esc(syn.plain),
        '--ds-diff-add:' + esc(syn.diffAdded),
        '--ds-diff-del:' + esc(syn.diffRemoved),
        '--ds-diff-add-bg:' + esc(syn.diffAddedBg),
        '--ds-diff-del-bg:' + esc(syn.diffRemovedBg),
      ].join(';');
      return '<div class="ds-mock-diff-view" id="ds-mock-diff-view" data-harmony-on="' + (hCfg.enabled !== false ? '1' : '0') + '" data-cvd-safe="' + (hCfg.cvdSafeDiff ? '1' : '0') + '" style="' + diffVars + '">' +
        '<div class="ds-mock-diff-head">' +
          '<span class="ds-mock-diff-file">src/theme/apca-harmonizer.mjs</span>' +
          '<span class="ds-mock-diff-stats"><span style="color:' + esc(syn.diffAdded) + '">+2</span><span style="color:' + esc(syn.diffRemoved) + '">-2</span></span>' +
        '</div>' +
        '<div class="ds-mock-diff-lines">' +
          '<div class="ds-mock-diff-line"><span class="ds-mock-diff-ln">18</span><span class="ds-mock-diff-sig"> </span><span class="ds-mock-diff-code"><span style="color:' + esc(syn.keyword) + '">export function</span> <span style="color:' + esc(syn.func) + '">calibrateToken</span>(fg, bg) {</span></div>' +
          '<div class="ds-mock-diff-line is-del"><span class="ds-mock-diff-ln">19</span><span class="ds-mock-diff-sig">-</span><span class="ds-mock-diff-code">  <span style="color:' + esc(syn.keyword) + '">const</span> floor = <span style="color:' + esc(syn.number) + '">48</span>;</span></div>' +
          '<div class="ds-mock-diff-line is-del"><span class="ds-mock-diff-ln">20</span><span class="ds-mock-diff-sig">-</span><span class="ds-mock-diff-code">  <span style="color:' + esc(syn.keyword) + '">return</span> <span style="color:' + esc(syn.func) + '">legacyMix</span>(fg, floor);</span></div>' +
          '<div class="ds-mock-diff-line is-add"><span class="ds-mock-diff-ln">19</span><span class="ds-mock-diff-sig">+</span><span class="ds-mock-diff-code">  <span style="color:' + esc(syn.keyword) + '">const</span> minLc = <span style="color:' + esc(syn.number) + '">75</span>; <span style="color:' + esc(syn.comment) + '">// Colab LUT</span></span></div>' +
          '<div class="ds-mock-diff-line is-add"><span class="ds-mock-diff-ln">20</span><span class="ds-mock-diff-sig">+</span><span class="ds-mock-diff-code">  <span style="color:' + esc(syn.keyword) + '">return</span> <span style="color:' + esc(syn.func) + '">ensureApcaContrast</span>(fg, bg, minLc);</span></div>' +
        '</div>' +
        '<div class="ds-mock-scene-foot">' +
          '<span class="ds-mock-scene-note">' + esc(diffFocusNote) + '</span>' +
          '<span class="ds-mock-lc-badge" id="ds-stage-lc-badge">' + esc(diffBadge) + '</span>' +
        '</div>' +
      '</div>';
    }

    if (scene === 'terminal') {
      var ansi = pal.ansi || [];
      var minAnsi = Number(diag.minAnsiColorAbsLc || 65).toFixed(1);
      var termBadge = hCfg.enabled !== false
        ? ('ANSI 16色 · Lc ' + minAnsi)
        : ('默认终端 · Lc ' + minAnsi);
      var termFocusNote = mod.activeState === 'focus-terminal'
        ? '专注护眼已激活 · 堆栈长文防眩光'
        : 'xterm.js 16 色感知和谐检视';
      var swatchesHtml = '';
      for (var ai = 0; ai < 16; ai += 1) {
        var hex = ansi[ai] || '#64748b';
        swatchesHtml += '<span class="ds-ansi-swatch" data-ansi-idx="' + ai + '" style="background:' + esc(hex) + '" title="ANSI ' + ai + ': ' + esc(hex) + '"></span>';
      }
      return '<div class="ds-mock-term-view" id="ds-mock-term-view" data-harmony-on="' + (hCfg.enabled !== false ? '1' : '0') + '" style="background:' + ctx.codeBg + ';color:' + esc(syn.plain) + '">' +
        '<div class="ds-mock-diff-head">' +
          '<span class="ds-mock-diff-file">pwsh — dreamskin-prism-v5</span>' +
          '<span class="ds-mock-diff-stats" style="color:' + esc(ansi[6] || syn.operator) + '">xterm-256color</span>' +
        '</div>' +
        '<div class="ds-mock-term-rows">' +
          '<div class="ds-mock-term-line"><span style="color:' + esc(ansi[2] || syn.string) + '">PS&gt;</span> <span style="color:' + esc(ansi[4] || syn.func) + '">node</span> scripts/build-studio-ui.mjs</div>' +
          '<div class="ds-mock-term-line"><span style="color:' + esc(ansi[10] || syn.string) + '">[pass]</span> <span style="color:' + esc(ansi[6] || syn.operator) + '">OKLCH + APCA-W3</span> 16-color terminal synced</div>' +
          '<div class="ds-mock-term-line"><span style="color:' + esc(ansi[3] || syn.number) + '">[guard]</span> <span style="color:' + esc(ansi[8] || syn.comment) + '">0 rAF hidden · 0 external deps · CRC32 verified</span></div>' +
        '</div>' +
        '<div class="ds-mock-ansi-strip" id="ds-stage-ansi-strip">' + swatchesHtml + '</div>' +
        '<div class="ds-mock-scene-foot">' +
          '<span class="ds-mock-scene-note">' + esc(termFocusNote) + '</span>' +
          '<span class="ds-mock-lc-badge" id="ds-stage-lc-badge">' + esc(termBadge) + '</span>' +
        '</div>' +
      '</div>';
    }

    var codeTextStyle = hCfg.enabled !== false ? (';color:' + esc(syn.plain)) : '';
    return '<div class="ds-mock-chat-q">' + esc(ctx.chatQText) + '</div>' +
      '<div class="ds-mock-chat-a">' + esc(ctx.chatAText) + '</div>' +
      '<div class="ds-mock-code-card" id="ds-preview-code" style="background:' + ctx.codeBg + codeTextStyle + '">' + ctx.codeCardHtml + '</div>' +
      ctx.codexQuotaInlineHtml +
      '<div class="ds-mock-input-bar' + ctx.composerCls + '" id="ds-mock-input-bar">' + ctx.composerInnerHtml + '</div>';
  }

  var LAST_STAGE_PANE_CTX = null;

  function buildStagePaneContextFallback(cfg, isLight) {
    var sch = schemeInfoOf(cfg && cfg.colorScheme);
    var baseRgb = isLight ? '248, 250, 255' : sch.panelBg;
    var blurPx = (cfg && cfg.glassSurfaces === false) ? 0 : Math.max(0, Math.min(24, Math.round(Number(cfg && cfg.glassBlur != null ? cfg.glassBlur : 8))));
    var codeBg = cfg && cfg.codeReadabilityMode === 'solid'
      ? ('rgba(' + baseRgb + ', 0.96)')
      : cfg && cfg.codeReadabilityMode === 'frosted'
        ? ('rgba(' + baseRgb + ', 0.84)')
        : (isLight ? 'rgba(15, 23, 42, 0.06)' : 'rgba(255, 255, 255, 0.06)');
    return {
      codeBg: codeBg,
      chatQText: '如何让文字在壁纸上更清晰？',
      chatAText: '降低玻璃通透度，或适当提高背景压暗与模糊。',
      codeCardHtml: '<span class="ds-mock-code-kw">const</span> prism = { v: <span class="ds-mock-code-kw">"5.0.0"</span>, blur: <span id="ds-mock-blur" class="ds-mock-code-kw">' + blurPx + 'px</span> };',
      codexQuotaInlineHtml: '',
      composerCls: '',
      composerInnerHtml: '<span>输入消息…</span><span>↵</span>',
    };
  }

  function computeStageReadabilityGuard(cfg, hasWallpaperLayer, isArtActive) {
    var mode = (cfg && cfg.skinMode) || 'hybrid';
    if (isArtActive || mode === 'art-canvas') {
      var art = getEffectiveArtScene(cfg || {});
      var bd = art.chatBackdrop || 'edge';
      if (bd === 'frosted') {
        return { tier: 'crisp', label: '文字超清', title: '全区护眼幕已开启，名画流动不花眼' };
      }
      if (bd === 'edge') {
        return { tier: 'balanced', label: '边缘护眼', title: '边缘渐透模式；觉得画面偏花可点此切到全区护眼' };
      }
      return { tier: 'busy', label: '偏花 · 一键护眼', title: '当前画境透出较高可能影响看字，点此一键切到全区护眼幕（保留名画）' };
    }
    if (!hasWallpaperLayer || mode === 'optical' || mode === 'codex-minimal' || mode === 'rhine-lab') {
      return { tier: 'crisp', label: '文字超清', title: '实色/轻底板高对比阅读体验，久看不累' };
    }
    var gOp = Number(cfg && cfg.glassOpacity != null ? cfg.glassOpacity : 0.56);
    var sOp = Number(cfg && cfg.scrimOpacity != null ? cfg.scrimOpacity : 0.14);
    var blurPx = (cfg && cfg.glassSurfaces === false) ? 0 : Number(cfg && cfg.glassBlur != null ? cfg.glassBlur : 8);
    var score = gOp + sOp * 0.72 + (blurPx >= 8 ? 0.08 : 0);
    if (score >= 0.74) {
      return { tier: 'crisp', label: '文字超清', title: '壁纸美观且正文对比度充足，久看不花眼' };
    }
    if (score >= 0.56) {
      return { tier: 'balanced', label: '清晰均衡', title: '壁纸与文字均衡；想要更极致的看字清晰度可点此一键护眼' };
    }
    return { tier: 'busy', label: '偏花 · 一键护眼', title: '当前壁纸透出较高可能影响看字，点此一键开启专注护眼（保留壁纸）' };
  }

  function syncReadabilityPillInPlace(cfg) {
    var pill = document.getElementById('ds-readability-pill');
    if (!pill || !cfg) return;
    var mode = cfg.skinMode || 'hybrid';
    var art = getEffectiveArtScene(cfg);
    var isArt = mode === 'art-canvas' || Boolean(art && art.enabled);
    var hasWall = mode === 'wallpaper' || mode === 'hybrid';
    var guard = computeStageReadabilityGuard(cfg, hasWall, isArt);
    pill.className = 'ds-readability-pill is-' + guard.tier;
    pill.title = guard.title;
    var spans = pill.querySelectorAll('span');
    if (spans[1]) spans[1].textContent = guard.label;
  }

  function syncStageExpertInPlace(opts) {
    opts = opts || {};
    var cfg = currentConfig();
    syncReadabilityPillInPlace(cfg);
    var isLight = document.documentElement.getAttribute('data-prism-theme') === 'light';
    var snap = resolveStageExpertSnapshot(cfg, isLight, state.stageScene);

    var apChecks = document.querySelectorAll('[data-autopilot-check]');
    for (var ai = 0; ai < apChecks.length; ai += 1) {
      var ak = apChecks[ai].getAttribute('data-autopilot-check');
      var wantAp = Boolean(snap.autopilotCfg[ak]);
      if (apChecks[ai].checked !== wantAp) apChecks[ai].checked = wantAp;
    }
    var chChecks = document.querySelectorAll('[data-harmony-check]');
    for (var hi = 0; hi < chChecks.length; hi += 1) {
      var hk = chChecks[hi].getAttribute('data-harmony-check');
      var wantCh = Boolean(snap.harmonyCfg[hk]);
      if (chChecks[hi].checked !== wantCh) chChecks[hi].checked = wantCh;
    }
    if (!opts.skipRangeSync) {
      var hRange = document.querySelector('input[data-harmony-range="strength"]');
      if (hRange && document.activeElement !== hRange) {
        var pctVal = Math.max(0, Math.min(100, Math.round(Number(snap.harmonyCfg.strength != null ? snap.harmonyCfg.strength : 0.72) * 100)));
        hRange.value = String(pctVal);
        hRange.style.setProperty('--pct', pctVal + '%');
        var hLbl = document.getElementById('val-harmony-strength');
        if (hLbl) hLbl.textContent = pctVal + '%';
      }
    }

    var sceneBtns = document.querySelectorAll('[data-stage-scene]');
    for (var si = 0; si < sceneBtns.length; si += 1) {
      setBtnActiveState(sceneBtns[si], sceneBtns[si].getAttribute('data-stage-scene') === snap.scene);
    }

    var stageEl = document.getElementById('ds-stage-wrap');
    if (!stageEl) return;
    if (stageEl.getAttribute('data-stage-scene') !== snap.scene) {
      stageEl.setAttribute('data-stage-scene', snap.scene);
    }
    if (stageEl.getAttribute('data-stage-autopilot') !== snap.modulation.activeState) {
      stageEl.setAttribute('data-stage-autopilot', snap.modulation.activeState);
    }
    var veilEl = document.getElementById('ds-stage-autopilot-veil');
    if (veilEl) {
      var nextOpacity = String(snap.modulation.veilBoost || 0);
      if (veilEl.style.opacity !== nextOpacity) veilEl.style.opacity = nextOpacity;
      veilEl.style.setProperty('--ds-ap-warm', snap.modulation.warmTintRgba || 'rgba(255, 196, 132, 0)');
    }

    var navItems = stageEl.querySelectorAll('#ds-preview-side .ds-mock-nav-item');
    if (navItems && navItems.length >= 3) {
      var activeNavIdx = snap.scene === 'diff' ? 1 : snap.scene === 'terminal' ? 2 : 0;
      for (var ni = 0; ni < navItems.length; ni += 1) {
        navItems[ni].classList.toggle('active', ni === activeNavIdx);
      }
    }

    var sch = schemeInfoOf(cfg.colorScheme);
    var baseRgb = isLight ? '248, 250, 255' : sch.panelBg;
    var liveCodeBg = cfg.codeReadabilityMode === 'solid'
      ? ('rgba(' + baseRgb + ', 0.96)')
      : cfg.codeReadabilityMode === 'frosted'
        ? ('rgba(' + baseRgb + ', 0.84)')
        : (isLight ? 'rgba(15, 23, 42, 0.06)' : 'rgba(255, 255, 255, 0.06)');

    var pPane = document.getElementById('ds-preview-pane');
    if (!pPane) return;
    var renderedScene = pPane.getAttribute('data-rendered-scene') || 'chat';
    if (renderedScene === 'chat' && snap.scene === 'chat' && !opts.sceneChanged) {
      var codeCardEl = document.getElementById('ds-preview-code');
      if (codeCardEl) {
        codeCardEl.style.background = liveCodeBg;
        codeCardEl.style.color = snap.harmonyCfg.enabled !== false ? snap.palette.syntax.plain : '';
      }
      return;
    }

    var baseCtx = LAST_STAGE_PANE_CTX || buildStagePaneContextFallback(cfg, isLight);
    var blurPxNow = cfg.glassSurfaces === false ? 0 : Math.max(0, Math.min(24, Math.round(Number(cfg.glassBlur != null ? cfg.glassBlur : 8))));
    var patchedCodeHtml = String(baseCtx.codeCardHtml || '').replace(/(id="ds-mock-blur"[^>]*>)\d+px(<\/span>)/, '$1' + blurPxNow + 'px$2');
    var liveCtx = Object.assign({}, baseCtx, {
      codeBg: liveCodeBg,
      codeCardHtml: patchedCodeHtml,
    });
    LAST_STAGE_PANE_CTX = liveCtx;
    pPane.setAttribute('data-rendered-scene', snap.scene);
    pPane.innerHTML = renderStageMockPaneInner(snap, liveCtx);
  }

  function switchStageSceneInPlace(nextScene) {
    var clean = (nextScene === 'diff' || nextScene === 'terminal') ? nextScene : 'chat';
    var prev = state.stageScene || 'chat';
    state.stageScene = clean;
    syncStageExpertInPlace({ sceneChanged: prev !== clean });
    var pill = document.getElementById('ds-stage-scene-pill');
    if (pill) positionSingleSegIndicator(pill, null, true);
  }

  function loadAppsRadar(silent) {
    return apiJson('/api/apps/radar').then(function (res) {
      if (!res || !Array.isArray(res.apps)) return;
      var map = {};
      for (var i = 0; i < res.apps.length; i += 1) {
        var row = res.apps[i];
        if (row && row.id) map[row.id] = row;
      }
      state.radarByAppId = map;
      state.radarSummary = res.summary || null;
      if (state.activeTab === 'apps' && HAS_RENDERED_ONCE) {
        renderMainOnly({ preserveScroll: true });
      }
    }).catch(function (err) {
      if (!silent) showToast((err && err.message) || '读取软件接入雷达失败');
    });
  }

  function renderExpertQuietControls(cfg) {
    var ap = getEffectiveAutopilot(cfg);
    var ch = getEffectiveCodeHarmony(cfg);
    var strengthPct = Math.max(0, Math.min(100, Math.round(Number(ch.strength != null ? ch.strength : 0.72) * 100)));

    return '<div class="ds-expert-quiet-box" id="ds-expert-controls">' +
      '<div class="ds-expert-row-block">' +
        '<div class="ds-expert-row-main">' +
          '<div class="ds-expert-row-copy">' +
            '<span class="ds-expert-row-title">智能专注护航</span>' +
            '<span class="ds-expert-row-sub">审阅 Diff 与终端时自动柔化背景，低电量静默省电</span>' +
          '</div>' +
          '<div class="ds-expert-row-ctl">' +
            '<label class="ds-switch"><input type="checkbox" aria-label="智能专注护航" data-autopilot-check="enabled"' + (ap.enabled ? ' checked' : '') + ' /><span class="ds-switch-track"></span></label>' +
            '<button type="button" class="ds-icon-chevron-btn" data-action="toggle-autopilot-detail" aria-label="展开智能专注护航细项" aria-expanded="' + (state.autopilotDetailOpen ? 'true' : 'false') + '">' + studioIcon('chevron') + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="ds-expert-detail-strip" id="ds-autopilot-detail"' + (state.autopilotDetailOpen ? '' : ' hidden') + '>' +
          '<label class="ds-switch"><input type="checkbox" aria-label="Diff 专注压暗" data-autopilot-check="focusOnDiff"' + (ap.focusOnDiff ? ' checked' : '') + ' /><span class="ds-switch-track"></span><span>Diff 专注压暗</span></label>' +
          '<label class="ds-switch"><input type="checkbox" aria-label="终端专注压暗" data-autopilot-check="focusOnTerminal"' + (ap.focusOnTerminal ? ' checked' : '') + ' /><span class="ds-switch-track"></span><span>终端专注压暗</span></label>' +
          '<label class="ds-switch"><input type="checkbox" aria-label="昼夜护眼色温" data-autopilot-check="circadianShift"' + (ap.circadianShift ? ' checked' : '') + ' /><span class="ds-switch-track"></span><span>昼夜护眼色温</span></label>' +
          '<label class="ds-switch"><input type="checkbox" aria-label="低电省电" data-autopilot-check="batterySaver"' + (ap.batterySaver ? ' checked' : '') + ' /><span class="ds-switch-track"></span><span>低电省电</span></label>' +
        '</div>' +
      '</div>' +
      '<div class="ds-expert-row-block">' +
        '<div class="ds-expert-row-main">' +
          '<div class="ds-expert-row-copy">' +
            '<span class="ds-expert-row-title">代码与终端感知调色</span>' +
            '<span class="ds-expert-row-sub">按壁纸与画境实时校准语法高亮及终端 16 色 APCA 对比度</span>' +
          '</div>' +
          '<div class="ds-expert-row-ctl">' +
            '<label class="ds-switch"><input type="checkbox" aria-label="代码与终端感知调色" data-harmony-check="enabled"' + (ch.enabled ? ' checked' : '') + ' /><span class="ds-switch-track"></span></label>' +
            '<button type="button" class="ds-icon-chevron-btn" data-action="toggle-harmony-detail" aria-label="展开代码感知调色细项" aria-expanded="' + (state.codeHarmonyDetailOpen ? 'true' : 'false') + '">' + studioIcon('chevron') + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="ds-expert-detail-strip" id="ds-harmony-detail"' + (state.codeHarmonyDetailOpen ? '' : ' hidden') + '>' +
          '<label class="ds-switch"><input type="checkbox" aria-label="色觉无障碍 Diff" data-harmony-check="cvdSafeDiff"' + (ch.cvdSafeDiff ? ' checked' : '') + ' /><span class="ds-switch-track"></span><span>色觉无障碍 Diff</span></label>' +
          '<div class="ds-expert-range-inline">' +
            '<span class="ds-muted">柔和度</span>' +
            '<div class="ds-slider-box">' +
              '<input class="ds-range" type="range" min="0" max="100" step="1" value="' + strengthPct + '" aria-label="感知调色柔和度" style="--pct:' + strengthPct + '%" data-harmony-range="strength" />' +
            '</div>' +
            '<span class="ds-slider-val" id="val-harmony-strength">' + strengthPct + '%</span>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function buildCurrentShareCode(cfg) {
    if (EXPERT && typeof EXPERT.encodeShareCode === 'function') {
      try {
        return EXPERT.encodeShareCode(cfg || currentConfig());
      } catch (_) {}
    }
    return '';
  }

  function drawRoundedRectPath(ctx2d, x, y, w, h, r) {
    var rr = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx2d.beginPath();
    ctx2d.moveTo(x + rr, y);
    ctx2d.arcTo(x + w, y, x + w, y + h, rr);
    ctx2d.arcTo(x + w, y + h, x, y + h, rr);
    ctx2d.arcTo(x, y + h, x, y, rr);
    ctx2d.arcTo(x, y, x + w, y, rr);
    ctx2d.closePath();
  }

  function hexToRgbaCss(rawHex, alpha) {
    var s = String(rawHex || '').trim();
    var r = 59;
    var g = 130;
    var b = 246;
    if (/^#[0-9a-f]{3,4}$/i.test(s)) {
      r = parseInt(s[1] + s[1], 16);
      g = parseInt(s[2] + s[2], 16);
      b = parseInt(s[3] + s[3], 16);
    } else if (/^#[0-9a-f]{6,8}$/i.test(s)) {
      r = parseInt(s.slice(1, 3), 16);
      g = parseInt(s.slice(3, 5), 16);
      b = parseInt(s.slice(5, 7), 16);
    }
    var a = Math.max(0, Math.min(1, Number(alpha) || 0));
    return 'rgba(' + r + ', ' + g + ', ' + b + ', ' + a + ')';
  }

  function renderSharePosterCanvas(canvas, cfg, app, shareCode) {
    if (!canvas || typeof canvas.getContext !== 'function') return;
    var w = 640;
    var h = 360;
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    var ctx2d = canvas.getContext('2d');
    if (!ctx2d) return;

    var isLight = resolveStudioIsLight(cfg);
    var snap = resolveStageExpertSnapshot(cfg, isLight, 'diff');
    var sch = schemeInfoOf(cfg && cfg.colorScheme);
    var modeCard = SKIN_MODE_CARDS.find(function (m) { return m.id === (cfg && cfg.skinMode); }) || SKIN_MODE_CARDS[2];
    var art = getEffectiveArtScene(cfg);
    var rh = getEffectiveRhine(cfg);
    var recipeTitle = rh.enabled
      ? ('莱茵生命 · ' + (rh.chatBackground || 'grid'))
      : art.enabled
        ? ('艺术画境 · ' + (findArtThemeMeta(art.themeId).name || '宣墨'))
        : (modeCard.name + ' · ' + sch.name);

    var bgGrad = ctx2d.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, snap.bgHex || (isLight ? '#f4f7fc' : '#131620'));
    bgGrad.addColorStop(1, isLight ? '#e7edf7' : '#0c0e14');
    ctx2d.fillStyle = bgGrad;
    ctx2d.fillRect(0, 0, w, h);

    var glowGrad = ctx2d.createRadialGradient(w * 0.82, h * 0.18, 12, w * 0.82, h * 0.18, 260);
    glowGrad.addColorStop(0, hexToRgbaCss(snap.accentHex || '#3b82f6', isLight ? 0.15 : 0.2));
    glowGrad.addColorStop(1, hexToRgbaCss(snap.accentHex || '#3b82f6', 0));
    ctx2d.fillStyle = glowGrad;
    ctx2d.fillRect(0, 0, w, h);

    drawRoundedRectPath(ctx2d, 24, 24, w - 48, h - 48, 16);
    ctx2d.fillStyle = isLight ? 'rgba(255, 255, 255, 0.76)' : 'rgba(18, 21, 30, 0.76)';
    ctx2d.fill();
    ctx2d.lineWidth = 1;
    ctx2d.strokeStyle = isLight ? 'rgba(15, 23, 42, 0.10)' : 'rgba(255, 255, 255, 0.10)';
    ctx2d.stroke();

    var fgPrimary = isLight ? '#0f172a' : '#f1f5f9';
    var fgMuted = isLight ? '#64748b' : '#94a3b8';
    ctx2d.textBaseline = 'top';
    ctx2d.font = '600 13px "Segoe UI", system-ui, sans-serif';
    ctx2d.fillStyle = snap.accentHex || '#3b82f6';
    ctx2d.fillText('DREAMSKIN PRISM V5 · 隐写配方名片', 48, 48);

    ctx2d.font = '700 26px "Segoe UI", system-ui, sans-serif';
    ctx2d.fillStyle = fgPrimary;
    ctx2d.fillText(recipeTitle, 48, 76);

    var minLc = Number((snap.palette && snap.palette.meta && snap.palette.meta.diagnostics && snap.palette.meta.diagnostics.minSyntaxAbsLc) || 75).toFixed(1);
    ctx2d.font = '500 13px "Segoe UI", system-ui, sans-serif';
    ctx2d.fillStyle = fgMuted;
    ctx2d.fillText((app && app.name ? app.name : 'DreamSkin Studio') + ' · APCA Lc ' + minLc + (snap.harmonyCfg.cvdSafeDiff ? ' · 色觉无障碍青绯' : ''), 48, 116);

    var syn = (snap.palette && snap.palette.syntax) || {};
    var dots = [
      snap.accentHex || '#3b82f6',
      syn.keyword || '#c084fc',
      syn.func || '#60a5fa',
      syn.string || '#4ade80',
      syn.diffAdded || '#2dd4bf',
      syn.diffRemoved || '#fb923c',
    ];
    for (var di = 0; di < dots.length; di += 1) {
      ctx2d.beginPath();
      ctx2d.arc(60 + di * 30, 174, 10, 0, Math.PI * 2);
      ctx2d.fillStyle = dots[di];
      ctx2d.fill();
      ctx2d.lineWidth = 1;
      ctx2d.strokeStyle = isLight ? 'rgba(15, 23, 42, 0.14)' : 'rgba(255, 255, 255, 0.22)';
      ctx2d.stroke();
    }

    drawRoundedRectPath(ctx2d, 48, 224, w - 96, 86, 10);
    ctx2d.fillStyle = isLight ? 'rgba(15, 23, 42, 0.045)' : 'rgba(0, 0, 0, 0.28)';
    ctx2d.fill();
    ctx2d.strokeStyle = isLight ? 'rgba(15, 23, 42, 0.08)' : 'rgba(255, 255, 255, 0.08)';
    ctx2d.stroke();

    ctx2d.font = '500 12px "Segoe UI", system-ui, sans-serif';
    ctx2d.fillStyle = fgMuted;
    ctx2d.fillText('将本 PNG 海报图直接拖入 DreamSkin「分享」窗口即可一秒还原同款外观（零隐私路径）', 64, 242);

    var codePreview = String(shareCode || 'DS5-1-...').slice(0, 58) + (String(shareCode || '').length > 58 ? '…' : '');
    ctx2d.font = '600 12.5px Consolas, ui-monospace, monospace';
    ctx2d.fillStyle = fgPrimary;
    ctx2d.fillText(codePreview, 64, 272);
  }

  function paintSharePosterCanvasIfOpen(app, cfg) {
    if (!state.shareSheetOpen) return;
    var canvas = document.getElementById('ds-share-poster-canvas');
    if (!canvas) return;
    var codeEl = document.getElementById('ds-share-code-output');
    var code = (codeEl && codeEl.value) || buildCurrentShareCode(cfg);
    renderSharePosterCanvas(canvas, cfg, app, code);
  }

  function buildEmbeddedSharePngBytes(cfg, app, shareCode) {
    var code = shareCode || buildCurrentShareCode(cfg);
    if (!code) throw new Error('未能生成有效的 DS5-1 分享口令');
    if (!EXPERT || typeof EXPERT.embedShareCodeInPng !== 'function') {
      throw new Error('内联分享编解码运行时未就绪');
    }
    var off = document.createElement('canvas');
    off.width = 640;
    off.height = 360;
    renderSharePosterCanvas(off, cfg, app, code);
    var dataUrl = off.toDataURL('image/png');
    var commaIdx = dataUrl.indexOf(',');
    if (commaIdx < 0) throw new Error('海报图编码失败');
    var b64 = dataUrl.slice(commaIdx + 1);
    var bin = window.atob(b64);
    var rawBytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i += 1) {
      rawBytes[i] = bin.charCodeAt(i) & 0xff;
    }
    return EXPERT.embedShareCodeInPng(rawBytes, code);
  }

  function renderShareSheetModalHtml(app, cfg) {
    var code = buildCurrentShareCode(cfg);
    var fbHtml = state.shareImportFeedback
      ? '<div class="ds-share-feedback' + (state.shareImportError ? ' is-error' : '') + '" id="ds-share-feedback">' + esc(state.shareImportFeedback) + '</div>'
      : '';
    return '<div class="ds-share-backdrop" id="ds-share-sheet-backdrop">' +
      '<div class="ds-share-sheet" id="ds-share-sheet" role="dialog" aria-modal="true" aria-labelledby="ds-share-sheet-title">' +
        '<div class="ds-share-head">' +
          '<span class="ds-share-title" id="ds-share-sheet-title">分享与导入外观配方</span>' +
          '<button type="button" class="ds-btn sm ghost" data-action="close-share-sheet" aria-label="关闭分享窗口">' + studioIcon('close') + '</button>' +
        '</div>' +
        '<div class="ds-share-block">' +
          '<div class="ds-share-label"><span>当前配方海报与短口令</span><span class="ds-muted">已自动剥离本机壁纸路径与隐私项</span></div>' +
          '<div class="ds-share-poster-wrap"><canvas class="ds-share-poster-canvas" id="ds-share-poster-canvas" width="640" height="360"></canvas></div>' +
          '<div class="ds-share-code-row">' +
            '<input type="text" class="ds-input ds-share-code-input" id="ds-share-code-output" readonly value="' + esc(code) + '" aria-label="当前外观分享口令" />' +
            '<button type="button" class="ds-btn sm" data-action="copy-share-code">' + studioIcon('copy') + ' 复制口令</button>' +
            '<button type="button" class="ds-btn sm primary" data-action="download-share-png">' + studioIcon('download') + ' 下载配置海报图 (PNG)</button>' +
          '</div>' +
        '</div>' +
        '<div class="ds-share-block">' +
          '<div class="ds-share-label"><span>一秒抄作业导入</span><span class="ds-muted">支持口令文本或隐写 PNG 海报</span></div>' +
          '<div class="ds-share-code-row">' +
            '<input type="text" class="ds-input ds-share-code-input" id="ds-share-import-input" placeholder="粘贴含 DS5-1-... 的文本或口令…" value="' + esc(state.shareImportText) + '" />' +
            '<button type="button" class="ds-btn sm primary" data-action="apply-share-code">应用口令</button>' +
          '</div>' +
          '<div class="ds-share-dropzone" id="ds-share-png-dropzone" data-action="pick-share-png" role="button" tabindex="0">' +
            '<span>' + studioIcon('image') + ' 拖入他人分享的 PNG 配置海报图，或点击选择图片</span>' +
            '<span class="ds-muted">毫秒级本地提取</span>' +
          '</div>' +
          '<input type="file" id="ds-share-png-input" style="display:none" accept="image/png" />' +
          fbHtml +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function closeShareSheetAndRestoreFocus() {
    if (!state.shareSheetOpen) return;
    state.shareSheetOpen = false;
    state.shareImportFeedback = '';
    state.shareImportError = false;
    var triggerSelector = '[data-action="open-share-sheet"]';
    renderMainOnly({ preserveScroll: true });
    var targetBtn = (SHARE_RETURN_FOCUS_EL && SHARE_RETURN_FOCUS_EL.isConnected)
      ? SHARE_RETURN_FOCUS_EL
      : document.querySelector(triggerSelector);
    SHARE_RETURN_FOCUS_EL = null;
    if (targetBtn && typeof targetBtn.focus === 'function') {
      targetBtn.focus({ preventScroll: true });
    }
  }

  function applyImportedShareRecipe(recipe, sourceLabel) {
    if (!recipe || typeof recipe !== 'object') return;
    state.shareSheetOpen = false;
    state.shareImportText = '';
    state.shareImportFeedback = '';
    state.shareImportError = false;
    queueStageTransition({ enterMode: recipe.skinMode || '' });
    var patch = Object.assign({}, recipe, { skinEnabled: true });
    patchCurrentAppConfig(patch, true);
    showToast('已导入并应用' + (sourceLabel || '分享配方'));
    var targetBtn = document.querySelector('[data-action="open-share-sheet"]');
    SHARE_RETURN_FOCUS_EL = null;
    if (targetBtn && typeof targetBtn.focus === 'function') {
      targetBtn.focus({ preventScroll: true });
    }
  }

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
  var HAS_RENDERED_ONCE = false;
  var LAST_APPLIED_PRISM_THEME = '';
  var THEME_SWITCH_RAF_1 = 0;
  var THEME_SWITCH_RAF_2 = 0;
  var THEME_SWITCH_TIMER = 0;
  var PENDING_STAGE_TRANSITION = null;
  var STAGE_GHOST_RAF = 0;
  var STAGE_GHOST_TIMER = 0;
  var STAGE_ENTER_TIMER = 0;
  var BODY_ENTER_TIMER = 0;
  var PANEL_ENTER_TIMER = 0;
  var MODE_CHECK_TIMER = 0;
  var APPLIED_PULSE_TIMER = 0;
  var PENDING_APPLIED_PULSE_UNTIL = 0;
  var TAB_IND_RAF = 0;

  function shouldAnimateStudioMotion(cfg) {
    var c = cfg || currentConfig();
    if (c && c.motionTier === 'off') return false;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return true;
  }

  function clearThemeSwitchFreeze(root) {
    if (THEME_SWITCH_RAF_1) {
      try { window.cancelAnimationFrame(THEME_SWITCH_RAF_1); } catch (_) {}
      THEME_SWITCH_RAF_1 = 0;
    }
    if (THEME_SWITCH_RAF_2) {
      try { window.cancelAnimationFrame(THEME_SWITCH_RAF_2); } catch (_) {}
      THEME_SWITCH_RAF_2 = 0;
    }
    if (THEME_SWITCH_TIMER) {
      clearTimeout(THEME_SWITCH_TIMER);
      THEME_SWITCH_TIMER = 0;
    }
    var docRoot = root || document.documentElement;
    if (docRoot && docRoot.hasAttribute('data-ds-theme-switching')) {
      docRoot.removeAttribute('data-ds-theme-switching');
    }
  }

  function cleanupStageGhostAndArrival() {
    if (STAGE_GHOST_RAF) {
      try { window.cancelAnimationFrame(STAGE_GHOST_RAF); } catch (_) {}
      STAGE_GHOST_RAF = 0;
    }
    if (STAGE_GHOST_TIMER) {
      clearTimeout(STAGE_GHOST_TIMER);
      STAGE_GHOST_TIMER = 0;
    }
    if (STAGE_ENTER_TIMER) {
      clearTimeout(STAGE_ENTER_TIMER);
      STAGE_ENTER_TIMER = 0;
    }
    var oldGhosts = document.querySelectorAll('.ds-stage-outgoing-ghost');
    for (var i = 0; i < oldGhosts.length; i += 1) {
      if (oldGhosts[i].parentNode) oldGhosts[i].parentNode.removeChild(oldGhosts[i]);
    }
    var curStage = document.getElementById('ds-stage-wrap');
    if (curStage && curStage.hasAttribute('data-stage-enter')) {
      curStage.removeAttribute('data-stage-enter');
    }
  }

  function lockClonedMockStyles(origRoot, cloneRoot) {
    var selectors = [
      '.ds-mock-window',
      '.ds-mock-bar',
      '.ds-mock-side',
      '.ds-mock-pane',
      '.ds-mock-nav-item.active',
      '.ds-mock-chat-q',
      '.ds-mock-code-card',
      '.ds-mock-input-bar',
    ];
    for (var i = 0; i < selectors.length; i += 1) {
      var origEl = origRoot.querySelector(selectors[i]);
      var cloneEl = cloneRoot.querySelector(selectors[i]);
      if (!origEl || !cloneEl) continue;
      var cs = window.getComputedStyle(origEl);
      if (cs.backgroundColor) cloneEl.style.setProperty('background-color', cs.backgroundColor, 'important');
      if (cs.color) cloneEl.style.setProperty('color', cs.color, 'important');
      if (cs.borderTopColor) cloneEl.style.setProperty('border-color', cs.borderTopColor, 'important');
      if (cs.borderRadius) cloneEl.style.setProperty('border-radius', cs.borderRadius, 'important');
      cloneEl.style.setProperty('backdrop-filter', 'none', 'important');
      cloneEl.style.setProperty('-webkit-backdrop-filter', 'none', 'important');
    }
  }

  function captureOutgoingStageGhost(oldStage) {
    if (!oldStage || !oldStage.isConnected) return null;
    var ghost = document.createElement('div');
    ghost.className = 'ds-stage-outgoing-ghost';
    ghost.setAttribute('aria-hidden', 'true');
    var stageCs = window.getComputedStyle(oldStage);
    if (stageCs.backgroundColor) ghost.style.backgroundColor = stageCs.backgroundColor;
    if (stageCs.backgroundImage && stageCs.backgroundImage !== 'none') {
      ghost.style.backgroundImage = stageCs.backgroundImage;
      ghost.style.backgroundSize = stageCs.backgroundSize || 'cover';
      ghost.style.backgroundPosition = stageCs.backgroundPosition || 'center';
    }

    var canvases = oldStage.querySelectorAll('canvas');
    var capturedCanvasUrl = '';
    for (var ci = 0; ci < canvases.length; ci += 1) {
      var cv = canvases[ci];
      if (!cv || !(cv.width > 0 && cv.height > 0)) continue;
      var cvCs = window.getComputedStyle(cv);
      if (cvCs.display === 'none' || cvCs.visibility === 'hidden' || Number(cvCs.opacity) === 0) continue;
      try {
        var url = cv.toDataURL();
        if (url && url.indexOf('data:image/') === 0 && url.length > 64) {
          capturedCanvasUrl = url;
          break;
        }
      } catch (_) {}
    }

    if (capturedCanvasUrl) {
      ghost.style.backgroundImage = 'url("' + capturedCanvasUrl + '")';
      ghost.style.backgroundSize = '100% 100%';
      ghost.style.backgroundRepeat = 'no-repeat';
      var mockOrig = oldStage.querySelector('.ds-mock-window');
      if (mockOrig) {
        var mockClone = mockOrig.cloneNode(true);
        var wrapTmp = document.createElement('div');
        wrapTmp.appendChild(mockClone);
        lockClonedMockStyles(oldStage, wrapTmp);
        ghost.appendChild(mockClone);
      }
    } else {
      var children = oldStage.children;
      for (var i = 0; i < children.length; i += 1) {
        var ch = children[i];
        var tag = (ch.tagName || '').toUpperCase();
        if (
          tag === 'CANVAS' ||
          tag === 'VIDEO' ||
          tag === 'IFRAME' ||
          ch.id === 'ds-rhine-splash' ||
          ch.classList.contains('ds-rhine-click-reticle') ||
          ch.classList.contains('ds-art-crossfade-ghost') ||
          ch.classList.contains('ds-stage-autopilot-veil') ||
          ch.classList.contains('ds-stage-outgoing-ghost') ||
          ch.classList.contains('ds-stage-arrival-fx') ||
          ch.classList.contains('ds-prism-sweep')
        ) {
          continue;
        }
        var chCs = window.getComputedStyle(ch);
        if (chCs.display === 'none' || Number(chCs.opacity) === 0) continue;
        var clonedChild = ch.cloneNode(true);
        if (ch.classList.contains('ds-stage-bg') && chCs.opacity) {
          clonedChild.style.setProperty('opacity', chCs.opacity, 'important');
        }
        ghost.appendChild(clonedChild);
      }
      lockClonedMockStyles(oldStage, ghost);
    }

    var nestedSplash = ghost.querySelectorAll('#ds-rhine-splash, canvas, video, iframe');
    for (var si = 0; si < nestedSplash.length; si += 1) {
      if (nestedSplash[si].parentNode) nestedSplash[si].parentNode.removeChild(nestedSplash[si]);
    }
    var withIds = ghost.querySelectorAll('[id]');
    for (var k = 0; k < withIds.length; k += 1) {
      withIds[k].removeAttribute('id');
    }
    var backdrops = ghost.querySelectorAll('[data-prism-backdrop]');
    for (var bi = 0; bi < backdrops.length; bi += 1) {
      backdrops[bi].removeAttribute('data-prism-backdrop');
    }
    return ghost;
  }

  function queueStageTransition(opts) {
    opts = opts || {};
    var cfg = currentConfig();
    if (!HAS_RENDERED_ONCE || state.activeTab !== 'home' || !shouldAnimateStudioMotion(cfg)) {
      PENDING_STAGE_TRANSITION = null;
      cleanupStageGhostAndArrival();
      return;
    }
    cleanupStageGhostAndArrival();
    var oldStage = document.getElementById('ds-stage-wrap');
    var ghostEl = captureOutgoingStageGhost(oldStage);
    PENDING_STAGE_TRANSITION = {
      ghostEl: ghostEl,
      enterMode: opts.enterMode || '',
      enterPanel: Boolean(opts.enterPanel),
      checkMode: opts.checkMode || '',
    };
  }

  function triggerStageAppliedPulse() {
    if (!HAS_RENDERED_ONCE || !shouldAnimateStudioMotion()) return;
    PENDING_APPLIED_PULSE_UNTIL = performance.now() + 520;
    applyStagePulseNow();
  }

  function applyStagePulseNow() {
    var stageEl = document.getElementById('ds-stage-wrap');
    if (!stageEl || !shouldAnimateStudioMotion()) return;
    PENDING_APPLIED_PULSE_UNTIL = 0;
    if (APPLIED_PULSE_TIMER) {
      clearTimeout(APPLIED_PULSE_TIMER);
      APPLIED_PULSE_TIMER = 0;
    }
    stageEl.classList.remove('ds-applied-pulse');
    void stageEl.offsetWidth;
    stageEl.classList.add('ds-applied-pulse');
    APPLIED_PULSE_TIMER = setTimeout(function () {
      APPLIED_PULSE_TIMER = 0;
      if (stageEl.isConnected) stageEl.classList.remove('ds-applied-pulse');
    }, 270);
  }

  function isLightColorSchemeId(schemeId) {
    return (
      schemeId === 'codex-pure-white' ||
      schemeId === 'daylight-crystal' ||
      schemeId === 'warm-alabaster' ||
      schemeId === 'rhine-warm'
    );
  }

  function resolveStudioIsLight(cfg) {
    if (!cfg) return false;
    if (cfg.themeMode === 'dark') return false;
    if (cfg.themeMode === 'light') return true;
    return isLightColorSchemeId(cfg.colorScheme);
  }

  function applyAmbientAccent(cfg) {
    var s = schemeInfoOf(cfg && cfg.colorScheme);
    var root = document.documentElement;
    var isMotionOff = Boolean(cfg && cfg.motionTier === 'off');
    if (isMotionOff) {
      if (root.getAttribute('data-ds-motion-off') !== '1') root.setAttribute('data-ds-motion-off', '1');
    } else if (root.hasAttribute('data-ds-motion-off')) {
      root.removeAttribute('data-ds-motion-off');
    }
    var isLightScheme = resolveStudioIsLight(cfg);
    var nextThemeStr = isLightScheme ? 'light' : 'dark';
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

    var isPolaritySwitch = Boolean(HAS_RENDERED_ONCE && LAST_APPLIED_PRISM_THEME && LAST_APPLIED_PRISM_THEME !== nextThemeStr);
    LAST_APPLIED_PRISM_THEME = nextThemeStr;
    if (isPolaritySwitch) {
      clearThemeSwitchFreeze(root);
      root.setAttribute('data-ds-theme-switching', '1');
    }

    root.style.setProperty('--skin-accent', s.dot);
    root.style.setProperty('--skin-accent-2', s.accent2);
    root.setAttribute('data-prism-theme', nextThemeStr);
    root.setAttribute('data-theme', nextThemeStr);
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
      root.setAttribute('data-glisse-refraction', 'off');
    } else {
      root.setAttribute('data-prism-refraction', 'on');
      root.setAttribute('data-glisse-refraction', 'on');
    }
    updateLiveLiquidGlassSvg(LIVE_LG_STATE, { commitField: true });

    if (isPolaritySwitch) {
      void root.offsetHeight;
      THEME_SWITCH_RAF_1 = window.requestAnimationFrame(function () {
        THEME_SWITCH_RAF_1 = 0;
        THEME_SWITCH_RAF_2 = window.requestAnimationFrame(function () {
          THEME_SWITCH_RAF_2 = 0;
          clearThemeSwitchFreeze(root);
        });
      });
      THEME_SWITCH_TIMER = setTimeout(function () {
        clearThemeSwitchFreeze(root);
      }, 180);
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
    if (!app.installed && app.id !== 'antigravity') return '未安装';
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
      state.presets = Array.isArray(data.presets) ? data.presets : state.presets;
      state.items = Array.isArray(data.items) ? data.items : [];
      if (Array.isArray(data.excludedHostFeatures)) state.excludedHostFeatures = data.excludedHostFeatures;
      if (Array.isArray(data.dynamicThemes) && data.dynamicThemes.length && !BUILTIN_DYN.length) {
        state.dynamicThemes = data.dynamicThemes;
      }
      if (Array.isArray(data.artThemes) && data.artThemes.length) {
        state.artThemes = data.artThemes;
      }
      if (typeof data.artThemesDir === 'string') {
        state.artThemesDir = data.artThemesDir;
      }
      state.artThemeErrors = Array.isArray(data.artThemeErrors) ? data.artThemeErrors : [];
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
      function commitLoadedStateRender() {
        var appEl = document.getElementById('app');
        if (appEl) appEl.setAttribute('data-prism-ready', 'true');
        render();
        loadShortcutStatus();
        loadDshPluginStatus();
        loadFonts();
        loadAppsRadar(true);
        if (isHakimiDrawerOpen(currentConfig())) {
          setTimeout(function () { ensureHakimiDataLoaded(false); }, 0);
        }
      }
      if (!HAS_RENDERED_ONCE && !document.hidden && typeof window.requestAnimationFrame === 'function') {
        return new Promise(function (resolve) {
          var done = false;
          function finish() {
            if (done) return;
            done = true;
            commitLoadedStateRender();
            resolve();
          }
          window.requestAnimationFrame(function () {
            window.requestAnimationFrame(function () {
              window.requestAnimationFrame(finish);
            });
          });
          setTimeout(finish, 2400);
        });
      }
      commitLoadedStateRender();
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

  function formatUpdaterStatusText() {
    return state.updaterStatus
      ? (state.updaterStatus.allowed ? '可安全热更新（含 core.prev 回滚）' : ('保护中（开发仓不覆盖：' + esc(state.updaterStatus.reason || '.git') + '）'))
      : '检测热更新护栏…';
  }

  function loadUpdaterStatus() {
    apiJson('/api/updater/status').then(function (res) {
      state.updaterStatus = res;
      if (state.activeTab === 'apps') {
        var updEl = document.getElementById('ds-updater-status-line');
        if (updEl) {
          updEl.innerHTML = formatUpdaterStatusText() + ' · Ctrl+Alt+W 唤出悬浮窗 · 连按 4 下 Esc 秒还原';
        } else {
          renderMainOnly({ preserveScroll: true });
        }
      }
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

  function renderDshPluginStrip(app) {
    if (!app || app.id !== 'dsh') return '';
    var st = state.dshPluginStatus;
    var installed = Boolean(st && st.installed);
    var enabled = Boolean(st && st.enabled);
    return '<div class="ds-dsh-plugin-bar">' +
      '<div><b>DSH NEXT 插件</b> · ' +
        (installed ? (enabled ? '已启用（免重启热生效）' : '已暂停') : '未安装（安装后免重启热生效）') +
      '</div>' +
      '<div class="ds-toolbar" style="gap:8px">' +
        (!installed
          ? '<button type="button" class="ds-btn sm primary" data-dsh-plugin-action="install">安装插件</button>'
          : '<button type="button" class="ds-btn sm ' + (enabled ? '' : 'primary') + '" data-dsh-plugin-action="toggle">' + (enabled ? '暂停通道' : '开启通道') + '</button>' +
            '<button type="button" class="ds-btn sm danger" data-dsh-plugin-action="uninstall">卸载</button>') +
      '</div>' +
    '</div>';
  }

  function renderFiveModePanel(app, cfg) {
    var comp = resolveUiComposition(cfg);
    var cardsHtml = SKIN_MODE_CARDS.map(function (m) {
      var act = comp.skinMode === m.id ? ' active' : '';
      return '<button type="button" class="ds-mode-card' + act + '" data-skin-mode="' + m.id + '" title="' + esc(m.desc) + '">' +
        '<div class="ds-mode-card-head"><span class="ds-mode-card-label">' + studioIcon(m.id) + '<span>' + esc(m.name) + '</span></span>' + (act ? '<span class="ds-mode-active-tag">' + studioIcon('check') + '</span>' : '') + '</div>' +
      '</button>';
    }).join('');
    return '<div class="ds-mode-grid" role="group" aria-label="外观模式">' + cardsHtml + '</div>';
  }

  function getEffectiveHakimi(cfg) {
    var raw = (cfg && cfg.hakimi && typeof cfg.hakimi === 'object') ? cfg.hakimi : {};
    return Object.assign({}, DEFAULT_HAKIMI_UI, raw);
  }

  function isHakimiDrawerOpen(cfg) {
    if (state.hakimiOpen !== null) return Boolean(state.hakimiOpen);
    return Boolean(getEffectiveHakimi(cfg).enabled);
  }

  function hakimiMaterialName(id) {
    for (var i = 0; i < HAKIMI_MATERIAL_OPTIONS.length; i += 1) {
      if (HAKIMI_MATERIAL_OPTIONS[i].id === id) return HAKIMI_MATERIAL_OPTIONS[i].name;
    }
    return '晶曜';
  }

  function stripDecorEmojis(str) {
    return String(str == null ? '' : str)
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]/gu, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  function clonePresetPatchSafe(patch) {
    if (!patch || typeof patch !== 'object') return {};
    try {
      return JSON.parse(JSON.stringify(patch));
    } catch (_) {
      return Object.assign({}, patch);
    }
  }

  function getAvailableFactoryPresets() {
    var list = Array.isArray(state.presets) && state.presets.length ? state.presets.slice() : [];
    HAKIMI_PRESET_FALLBACK.forEach(function (fb) {
      if (!list.some(function (p) { return p && p.id === fb.id; })) {
        list.push(fb);
      }
    });
    return list;
  }

  function isFactoryPresetActive(preset, cfg) {
    if (!preset || !preset.patch || !cfg) return false;
    var p = preset.patch;
    if (p.hakimi && p.hakimi.enabled) {
      var hk = getEffectiveHakimi(cfg);
      return Boolean(
        hk.enabled &&
        hk.material === p.hakimi.material &&
        (!p.hakimi.activeGalleryId || hk.activeGalleryId === p.hakimi.activeGalleryId)
      );
    }
    if (getEffectiveHakimi(cfg).enabled) return false;
    return Boolean(
      p.colorScheme &&
      cfg.colorScheme === p.colorScheme &&
      (!p.preset || cfg.preset === p.preset)
    );
  }

  function refreshHakimiPanelInPlace() {
    if (state.activeTab !== 'home') return;
    var cfg = currentConfig();
    var inner = document.getElementById('ds-hakimi-drawer-inner');
    var badge = document.getElementById('ds-hakimi-summary-status');
    if (badge) {
      var hk = getEffectiveHakimi(cfg);
      badge.textContent = hk.enabled ? ('已启用 · ' + hakimiMaterialName(hk.material)) : '未启用';
    }
    if (!inner) return;
    inner.innerHTML = renderHakimiBodyHtml(cfg);
    bindHakimiPanelEvents(inner);
    syncAllSegIndicators(inner, null, false);
  }

  function ensureHakimiDataLoaded(force, localeOverride) {
    if (!force && (state.hakimiDataLoaded || state.hakimiDataLoading)) return Promise.resolve();
    var cfg = currentConfig();
    var hk = getEffectiveHakimi(cfg);
    var locale = localeOverride || hk.petLocale || 'zh-CN';
    state.hakimiDataLoading = true;
    var galleryReq = apiJson('/api/hakimi/gallery').catch(function () { return null; });
    var packReq = apiJson('/api/hakimi/pack106').catch(function () { return null; });
    var lunarReq = apiJson('/api/hakimi/lunar-status?locale=' + encodeURIComponent(locale)).catch(function () { return null; });
    return Promise.all([galleryReq, packReq, lunarReq]).then(function (results) {
      state.hakimiDataLoading = false;
      state.hakimiDataLoaded = true;
      if (results[0] && results[0].ok !== false) state.hakimiGallery = results[0];
      if (results[1] && results[1].ok !== false) state.hakimiPack106 = results[1];
      if (results[2] && results[2].ok !== false) {
        state.hakimiLunar = results[2];
        state.hakimiLunarLocale = locale;
      }
      refreshHakimiPanelInPlace();
    }).catch(function () {
      state.hakimiDataLoading = false;
    });
  }

  function refreshHakimiLunarForLocale(locale) {
    var loc = locale || 'zh-CN';
    apiJson('/api/hakimi/lunar-status?locale=' + encodeURIComponent(loc)).then(function (res) {
      if (res && res.ok !== false) {
        state.hakimiLunar = res;
        state.hakimiLunarLocale = loc;
        refreshHakimiPanelInPlace();
      }
    }).catch(function () {});
  }

  function loadAndPlayHakimiSplash(cfg) {
    var hk = getEffectiveHakimi(cfg || currentConfig());
    var playMode = hk.splashMode === 'off' ? 'fast' : hk.splashMode;
    var triggerPlay = function () {
      if (!window.__dsHakimiSplash || typeof window.__dsHakimiSplash.play !== 'function') {
        showToast('晶体开屏脚本未就绪');
        return;
      }
      try {
        window.__dsHakimiSplash.play({
          mode: playMode,
          assetBaseUrl: '/api/hakimi/assets',
        });
      } catch (err) {
        showToast((err && err.message) || '试播晶体开屏失败');
      }
    };
    if (window.__dsHakimiSplash && typeof window.__dsHakimiSplash.play === 'function') {
      triggerPlay();
      return;
    }
    if (!HAKIMI_SPLASH_LOAD_PROMISE) {
      state.hakimiSplashLoading = true;
      refreshHakimiPanelInPlace();
      HAKIMI_SPLASH_LOAD_PROMISE = new Promise(function (resolve, reject) {
        var sc = document.createElement('script');
        sc.src = '/api/hakimi/splash.js';
        sc.async = true;
        sc.onload = function () { resolve(); };
        sc.onerror = function () { reject(new Error('加载 /api/hakimi/splash.js 失败')); };
        document.head.appendChild(sc);
      }).finally(function () {
        state.hakimiSplashLoading = false;
        if (!window.__dsHakimiSplash) HAKIMI_SPLASH_LOAD_PROMISE = null;
        refreshHakimiPanelInPlace();
      });
    }
    HAKIMI_SPLASH_LOAD_PROMISE.then(triggerPlay).catch(function (err) {
      showToast((err && err.message) || '加载晶体开屏脚本失败');
    });
  }

  function formatHakimiLunarSummary(lunarData) {
    if (!lunarData || !lunarData.festival) return '时节感知：展开后按需加载';
    var fest = lunarData.festival;
    var name = stripDecorEmojis(fest.localizedName || fest.label || '');
    var parts = [];
    if (name) parts.push((fest.isFestival ? '当前节日：' : '当前时节：') + name);
    if (fest.lunar && fest.lunar.month && fest.lunar.day) {
      parts.push('农历 ' + (fest.lunar.isLeap ? '闰' : '') + fest.lunar.month + '月' + fest.lunar.day + '日');
    }
    var greet = stripDecorEmojis(lunarData.greeting || '');
    if (greet) parts.push(greet);
    return parts.join(' · ') || '时节感知已就绪';
  }

  function renderHakimiBodyHtml(cfg) {
    var hk = getEffectiveHakimi(cfg);
    var galleryWallpapers = (state.hakimiGallery && Array.isArray(state.hakimiGallery.wallpapers) && state.hakimiGallery.wallpapers.length)
      ? state.hakimiGallery.wallpapers
      : HAKIMI_GALLERY_FALLBACK;
    var loc = hk.petLocale || 'zh-CN';

    var localeOptionsHtml = HAKIMI_LOCALE_OPTIONS.map(function (o) {
      return '<option value="' + esc(o.id) + '"' + (loc === o.id ? ' selected' : '') + '>' + esc(o.name) + '</option>';
    }).join('');

    var galleryCardsHtml = galleryWallpapers.map(function (wp) {
      var id = String(wp.id || 'default');
      var title = (wp.names && (wp.names[loc] || wp.names['zh-CN'] || wp.names.en)) || wp.name || id;
      var specText = (wp.videoSpecs ? String(wp.videoSpecs).replace(/\s*·\s*\d+s$/i, '') : '4K 动态') + ' / ' + (wp.imageSpecs ? '2K 静态' : '2K 静态');
      var hasImg = Boolean(wp.hasImage);
      var hasVid = Boolean(wp.hasVideo);
      var statusLabel = (hasImg && hasVid) ? '4K+2K 就绪' : (hasVid ? '4K 就绪' : (hasImg ? '2K 就绪' : '未下载'));
      var statusCls = (hasImg || hasVid) ? ' is-ready' : '';
      var isAct = hk.activeGalleryId === id && hk.enabled;
      var dl2kBusy = state.hakimiBusyAction === ('dl:' + id + ':image');
      var dl4kBusy = state.hakimiBusyAction === ('dl:' + id + ':video');
      var actBusy = state.hakimiBusyAction === ('act:' + id);
      var anyBusy = Boolean(state.hakimiBusyAction);
      return '<div class="ds-hakimi-gal-card' + (isAct ? ' active' : '') + '" data-hakimi-gal-id="' + esc(id) + '">' +
        '<div class="ds-hakimi-gal-thumb">' +
          '<img src="/api/hakimi/assets/gallery/' + encodeURIComponent(id) + '/preview.jpg" alt="' + esc(title) + '" loading="lazy" decoding="async" />' +
          '<span class="ds-hakimi-gal-status' + statusCls + '">' + esc(statusLabel) + '</span>' +
          (isAct ? '<span class="ds-hakimi-gal-active">使用中</span>' : '') +
        '</div>' +
        '<div class="ds-hakimi-gal-meta">' +
          '<div class="ds-hakimi-gal-title" title="' + esc(title) + '">' + esc(title) + '</div>' +
          '<div class="ds-hakimi-gal-spec">' + esc(specText) + '</div>' +
          '<div class="ds-hakimi-gal-actions">' +
            '<button type="button" class="ds-btn sm ghost" data-hakimi-dl="' + esc(id) + '" data-hakimi-scope="image"' + (anyBusy ? ' disabled' : '') + '>' + (dl2kBusy ? '下载中…' : (hasImg ? '重下 2K' : '下载 2K')) + '</button>' +
            '<button type="button" class="ds-btn sm ghost" data-hakimi-dl="' + esc(id) + '" data-hakimi-scope="video"' + (anyBusy ? ' disabled' : '') + '>' + (dl4kBusy ? '下载中…' : (hasVid ? '重下 4K' : '下载 4K')) + '</button>' +
            '<button type="button" class="ds-btn sm' + (isAct ? '' : ' primary') + '" data-hakimi-activate="' + esc(id) + '"' + (anyBusy ? ' disabled' : '') + '>' + (actBusy ? '启用中…' : (isAct ? '当前壁纸' : '启用此壁纸')) + '</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    }).join('');

    var materialHtml = HAKIMI_MATERIAL_OPTIONS.map(function (m) {
      var act = hk.material === m.id ? ' active' : '';
      return '<button type="button" class="ds-chip' + act + '" data-hakimi-prop="material" data-hakimi-val="' + esc(m.id) + '" aria-pressed="' + (act ? 'true' : 'false') + '">' + esc(m.name) + '</button>';
    }).join('');

    var blurHtml = HAKIMI_BLUR_OPTIONS.map(function (b) {
      var act = Number(hk.bgBlurLevel) === b.id ? ' active' : '';
      return '<button type="button" class="ds-seg-btn' + act + '" data-hakimi-num="bgBlurLevel" data-hakimi-val="' + b.id + '" aria-pressed="' + (act ? 'true' : 'false') + '">' + esc(b.name) + '</button>';
    }).join('');

    var dimHtml = HAKIMI_DIM_OPTIONS.map(function (d) {
      var act = Number(hk.bgDimLevel) === d.id ? ' active' : '';
      return '<button type="button" class="ds-seg-btn' + act + '" data-hakimi-num="bgDimLevel" data-hakimi-val="' + d.id + '" aria-pressed="' + (act ? 'true' : 'false') + '">' + esc(d.name) + '</button>';
    }).join('');

    var splashHtml = HAKIMI_SPLASH_OPTIONS.map(function (s) {
      var act = (hk.splashMode || 'off') === s.id ? ' active' : '';
      return '<button type="button" class="ds-seg-btn' + act + '" data-hakimi-prop="splashMode" data-hakimi-val="' + esc(s.id) + '" aria-pressed="' + (act ? 'true' : 'false') + '">' + esc(s.name) + '</button>';
    }).join('');

    var switchesHtml = HAKIMI_FEATURE_SWITCHES.map(function (sw) {
      var on = Boolean(hk[sw.key]);
      return '<div class="ds-hakimi-sw-item">' +
        '<span class="ds-hakimi-sw-label" title="' + esc(sw.name) + '">' + esc(sw.name) + '</span>' +
        '<label class="ds-switch"><input type="checkbox" aria-label="' + esc(sw.name) + '" data-hakimi-check="' + esc(sw.key) + '"' + (on ? ' checked' : '') + ' /><span class="ds-switch-track"></span></label>' +
      '</div>';
    }).join('');

    var p106 = state.hakimiPack106;
    var installedCnt = p106 && Number.isFinite(Number(p106.installedCount)) ? Number(p106.installedCount) : 18;
    var totalCnt = p106 && Number.isFinite(Number(p106.totalCatalogCount)) ? Number(p106.totalCatalogCount) : 106;
    var packUnlocked = Boolean(p106 && p106.pack106Installed);
    var packStatusText = state.hakimiDataLoading && !p106
      ? '正在检测动作包状态…'
      : (packUnlocked ? (totalCnt + ' 全量已解锁') : ('已装 ' + installedCnt + ' / ' + totalCnt));
    var packBusy = state.hakimiBusyAction === 'pack106';
    var lunarText = state.hakimiDataLoading && !state.hakimiLunar
      ? '正在读取农历时节…'
      : formatHakimiLunarSummary(state.hakimiLunar);
    var progressHtml = state.hakimiProgressText
      ? '<div class="ds-hakimi-progress-bar" role="status" aria-live="polite">' + esc(state.hakimiProgressText) + '</div>'
      : '';

    return '<div class="ds-hakimi-top-bar">' +
        '<label class="ds-switch"><input type="checkbox" aria-label="启用哈基米主题 2.0" data-hakimi-check="enabled"' + (hk.enabled ? ' checked' : '') + ' /><span class="ds-switch-track"></span><span>启用哈基米 2.0</span></label>' +
        '<div class="ds-hakimi-locale-wrap">' +
          '<span class="ds-muted">交互语种</span>' +
          '<select class="ds-select ds-hakimi-locale-select" aria-label="哈基米交互语种" data-hakimi-select="petLocale">' + localeOptionsHtml + '</select>' +
        '</div>' +
      '</div>' +
      progressHtml +
      '<div class="ds-hakimi-sub-block">' +
        '<div class="ds-hakimi-sub-head"><span>双层按需壁纸画廊</span><span class="ds-muted">预览内置 · 2K/4K 按需拉取</span></div>' +
        '<div class="ds-hakimi-gallery-grid">' + galleryCardsHtml + '</div>' +
      '</div>' +
      '<div class="ds-hakimi-sub-block">' +
        '<div class="ds-hakimi-row"><span class="ds-hakimi-row-label">磨砂质感</span><div class="ds-chips">' + materialHtml + '</div></div>' +
        '<div class="ds-hakimi-row"><span class="ds-hakimi-row-label">背景模糊</span><div class="ds-seg-pill sm" role="group" aria-label="哈基米背景模糊档位" data-seg-key="hakimi-blur">' + blurHtml + '</div></div>' +
        '<div class="ds-hakimi-row"><span class="ds-hakimi-row-label">背景亮度</span><div class="ds-seg-pill sm" role="group" aria-label="哈基米背景亮度档位" data-seg-key="hakimi-dim">' + dimHtml + '</div></div>' +
        '<div class="ds-hakimi-row"><span class="ds-hakimi-row-label">晶体开屏</span><div class="ds-hakimi-splash-ctl">' +
          '<div class="ds-seg-pill sm" role="group" aria-label="哈基米晶体开屏模式" data-seg-key="hakimi-splash">' + splashHtml + '</div>' +
          '<button type="button" class="ds-btn sm" data-action="hakimi-play-splash"' + (state.hakimiSplashLoading ? ' disabled' : '') + '>' + (state.hakimiSplashLoading ? '加载中…' : '试播晶体开屏') + '</button>' +
        '</div></div>' +
      '</div>' +
      '<div class="ds-hakimi-sub-block">' +
        '<div class="ds-hakimi-sub-head"><span>宿主互动与效率套件</span></div>' +
        '<div class="ds-hakimi-switch-grid">' + switchesHtml + '</div>' +
      '</div>' +
      '<div class="ds-hakimi-pack-bar">' +
        '<div class="ds-hakimi-pack-meta">' +
          '<div class="ds-hakimi-pack-title"><span>106 动作扩展包</span><span class="ds-hakimi-pack-badge' + (packUnlocked ? ' is-ready' : '') + '">' + esc(packStatusText) + '</span></div>' +
          '<div class="ds-hakimi-lunar-line">' + esc(lunarText) + '</div>' +
        '</div>' +
        '<button type="button" class="ds-btn sm' + (packUnlocked ? ' ghost' : ' primary') + '" data-action="hakimi-pack106-dl"' + (state.hakimiBusyAction ? ' disabled' : '') + '>' +
          (packBusy ? '下载解压中…' : (packUnlocked ? '校验动作包' : '按需下载 106 动作包 (101 MB)')) +
        '</button>' +
      '</div>';
  }

  function renderHakimiPanel(app, cfg) {
    var hk = getEffectiveHakimi(cfg);
    var isOpen = isHakimiDrawerOpen(cfg);
    var statusText = hk.enabled ? ('已启用 · ' + hakimiMaterialName(hk.material)) : '未启用';
    return '<details class="ds-hakimi-details" id="ds-hakimi-drawer"' + (isOpen ? ' open' : '') + '>' +
      '<summary><span>哈基米主题 · Edition 2.0</span><span class="ds-muted" id="ds-hakimi-summary-status">' + esc(statusText) + '</span>' + studioIcon('chevron') + '</summary>' +
      '<div class="ds-drawer-clip"><div class="ds-drawer-inner ds-hakimi-body" id="ds-hakimi-drawer-inner">' +
        renderHakimiBodyHtml(cfg) +
      '</div></div>' +
    '</details>';
  }

  function renderHomeQuietBottom(app, cfg) {
    var comp = resolveUiComposition(cfg);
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
        parts.push('<span class="ds-muted">桌宠：</span>' + COMPANION_OPTIONS.map(function (o) {
          return '<button type="button" class="ds-chip' + (curMascot === o.id ? ' active' : '') + '" data-mascot-spec="' + o.id + '">' + esc(o.name) + '</button>';
        }).join(''));
      }
      if (comp.effective.opticalFacet) {
        parts.push('<span class="ds-muted" style="margin-left:6px">光谱：</span>' + RIM_TONE_OPTIONS.map(function (r) {
          return '<button type="button" class="ds-chip' + (curRim === r.id ? ' active' : '') + '" data-rim-tone="' + r.id + '">' + esc(r.name) + '</button>';
        }).join(''));
      }
      if (parts.length) {
        petBarHtml = '<div class="ds-toolbar" style="flex-wrap:wrap;gap:6px">' + parts.join('') + '</div>';
      }
    }

    var notesHtml = comp.notes.length
      ? '<div class="ds-conflict-note">模块提示：' + esc(comp.notes.join(' ')) + '</div>'
      : '';

    var shortcutBtnHtml = (state.shortcutInfo && state.shortcutInfo.supported && !state.shortcutInfo.normalShortcutEnabled && !isPeacefulYield(app, cfg))
      ? '<button type="button" class="ds-btn sm ghost" data-action="enable-shortcut" title="开启原图标启动时自动接管换肤">原图标自动换肤</button>'
      : '';

    var enabledCount = MODULE_LABELS.filter(function (m) { return comp.effective[m.key]; }).length;
    return '<div class="ds-quiet-bottom">' +
      renderExpertQuietControls(cfg) +
      '<div class="ds-quiet-drawers">' +
        renderHakimiPanel(app, cfg) +
        '<details class="ds-modules-details"' + (state.modulesOpen ? ' open' : '') + '>' +
          '<summary><span>功能模块</span><span class="ds-muted">' + enabledCount + ' / ' + MODULE_LABELS.length + '</span>' + studioIcon('chevron') + '</summary>' +
          '<div class="ds-drawer-clip"><div class="ds-drawer-inner"><div class="ds-modules-grid">' + modsHtml + '</div>' + petBarHtml + '</div></div>' +
        '</details>' +
        notesHtml +
        renderLiquidGlassAndV5Panel(cfg) +
      '</div>' +
      '<footer class="ds-home-quiet-foot">' +
        '<div class="ds-quiet-foot-group">' +
          '<button type="button" class="ds-btn sm ghost" data-action="sync-all" title="同步当前软件的外观、配色、模块与莱茵视觉到其余软件">同步到全部软件</button>' +
          '<button type="button" class="ds-btn sm danger" data-action="restore-cur">还原当前软件</button>' +
        '</div>' +
        '<div class="ds-quiet-foot-group">' +
          shortcutBtnHtml +
          '<button type="button" class="ds-btn sm ghost" data-action="import-preset">导入预设</button>' +
          '<button type="button" class="ds-btn sm ghost" data-action="export-preset">导出预设</button>' +
        '</div>' +
      '</footer>' +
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
            '<div class="ds-seg-pill ds-lg-segment" role="group" aria-label="液态玻璃材质" data-skin="liquid-glass">' +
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
              '<button class="ds-chip' + (resolveStudioIsLight(cfg) ? ' active' : '') + '" data-action="toggle-light-dark">' + (resolveStudioIsLight(cfg) ? '浅色模式' : '深色模式') + '</button>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="ds-v5-grid-3">' +
          '<div class="ds-v5-field ds-slider-box"><label><span>背景模糊</span><span class="ds-slider-val" id="val-lg-blur">' + lgBlur + 'px</span></label><input class="ds-range" type="range" min="0" max="48" step="1" value="' + lgBlur + '" style="--pct:' + pctOf(lgBlur, 0, 48) + '%" data-lg-range="blur" /></div>' +
          '<div class="ds-v5-field ds-slider-box"><label><span>边缘折射</span><span class="ds-slider-val" id="val-lg-bend">' + lgBend.toFixed(2) + '</span></label><input class="ds-range" type="range" min="-1" max="1" step="0.05" value="' + lgBend + '" style="--pct:' + pctOf(lgBend, -1, 1) + '%" data-lg-range="bend" /></div>' +
          '<div class="ds-v5-field ds-slider-box"><label><span>折射厚度</span><span class="ds-slider-val" id="val-lg-depth">' + lgDepth.toFixed(2) + '</span></label><input class="ds-range" type="range" min="0" max="1" step="0.05" value="' + lgDepth + '" style="--pct:' + pctOf(lgDepth, 0, 1) + '%" data-lg-range="depth" /></div>' +
          '<div class="ds-v5-field ds-slider-box"><label><span>色散强度</span><span class="ds-slider-val" id="val-lg-dispersion">' + lgDisp.toFixed(2) + '</span></label><input class="ds-range" type="range" min="0" max="1" step="0.05" value="' + lgDisp + '" style="--pct:' + pctOf(lgDisp, 0, 1) + '%" data-lg-range="dispersion" /></div>' +
          '<div class="ds-v5-field ds-slider-box"><label><span>放大倍率</span><span class="ds-slider-val" id="val-lg-zoom">' + lgZoom.toFixed(2) + '×</span></label><input class="ds-range" type="range" min="0.8" max="1.5" step="0.02" value="' + lgZoom + '" style="--pct:' + pctOf(lgZoom, 0.8, 1.5) + '%" data-lg-range="zoom" /></div>' +
          '<div class="ds-v5-field ds-slider-box"><label><span>边缘高光</span><span class="ds-slider-val" id="val-lg-rimShine">' + Math.round(lgRim * 100) + '%</span></label><input class="ds-range" type="range" min="0" max="1" step="0.05" value="' + lgRim + '" style="--pct:' + pctOf(lgRim, 0, 1) + '%" data-lg-range="rimShine" /></div>' +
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
          '<div class="ds-v5-field"><label><span>9 套 3D 推理条与模型菜单</span><span class="ds-capsule-palette-dots" aria-label="10 套胶囊动效主题（含冰川蓝 · Helium）">' + CAPSULE_MOTION_THEMES.map(function (t) { return '<i class="ds-capsule-dot" data-capsule-theme="' + t.id + '" title="' + esc(t.name + ' (' + t.dot + ') · 随模型自动匹配') + '" style="background:' + t.dot + '"></i>'; }).join('') + '</span></label>' +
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
    return '<span class="ds-scope-state' + (isFollowing ? '' : ' is-custom') + '">' + (isFollowing ? '全局方案' : '独立外观方案') + '</span>' +
      (isFollowing
        ? (hasSuspended
            ? '<button type="button" class="ds-link-btn" data-action="restore-saved-overrides">恢复独立</button><button type="button" class="ds-link-btn muted" data-action="clear-saved-overrides">清除</button>'
            : '')
        : '<button type="button" class="ds-link-btn" data-action="follow-global">改回全局</button>') +
      '<span class="ds-scope-sep" aria-hidden="true">·</span>' +
      '<span class="ds-save-badge" id="ds-save-status-pill" aria-live="polite">' + esc(pillText || '已同步') + '</span>';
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
      return '<button type="button" class="ds-chip ds-rhine-accent-chip' + act + '" data-rhine-prop="accent" data-rhine-val="' + o.id + '"><span class="ds-swatch" style="background:' + o.dot + '"></span>' + esc(o.name) + '</button>';
    }).join('');

    var baseHtml = RHINE_BASE_OPTIONS.map(function (o) {
      var act = rh.base === o.id ? ' active' : '';
      return '<button type="button" class="ds-chip' + act + '" data-rhine-prop="base" data-rhine-val="' + o.id + '">' + esc(o.name) + '</button>';
    }).join('');

    var bgHtml = RHINE_BG_OPTIONS.map(function (o) {
      var act = rh.chatBackground === o.id ? ' active' : '';
      return '<button type="button" class="ds-chip' + act + '" data-rhine-prop="chatBackground" data-rhine-val="' + o.id + '" aria-pressed="' + (act ? 'true' : 'false') + '">' + esc(o.name) + '</button>';
    }).join('');

    var isWarmLight = resolveStudioIsLight(cfg);

    return '<div class="ds-section ds-rhine-panel" id="ds-rhine-panel">' +
      '<div class="ds-sec-title">' +
        '<span class="ds-panel-heading">' + studioIcon('rhine-lab') + '<span>莱茵生命</span></span>' +
        '<div class="ds-toolbar" style="gap:8px">' +
          '<label class="ds-switch" title="开启或关闭莱茵视觉与档案图纸"><input type="checkbox" data-rhine-check="enabled"' + (rh.enabled ? ' checked' : '') + ' /><span class="ds-switch-track"></span><span id="ds-rhine-enabled-label">' + (rh.enabled ? '已启用' : '已关闭') + '</span></label>' +
          '<div class="ds-seg-pill sm" role="group" aria-label="莱茵明暗纸感">' +
            '<button type="button" class="ds-seg-btn' + (isWarmLight ? ' active' : '') + '" data-scheme="rhine-warm">暖白</button>' +
            '<button type="button" class="ds-seg-btn' + (!isWarmLight ? ' active' : '') + '" data-scheme="rhine-dark">暗夜</button>' +
          '</div>' +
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
            '<label class="ds-switch"><input type="checkbox" data-rhine-check="clickReticle"' + (rh.clickReticle !== false ? ' checked' : '') + ' /><span class="ds-switch-track"></span><span>点击战术准星</span></label>' +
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

  function getEffectiveArtScene(cfg) {
    var raw = (cfg && cfg.artScene && typeof cfg.artScene === 'object') ? cfg.artScene : {};
    var enabled = typeof raw.enabled === 'boolean' ? raw.enabled : (cfg && cfg.skinMode === 'art-canvas');
    return Object.assign({}, DEFAULT_ART_SCENE_UI, raw, { enabled: Boolean(enabled) });
  }

  function findArtThemeMeta(themeId) {
    var id = String(themeId || 'washi').trim().toLowerCase();
    var list = Array.isArray(state.artThemes) && state.artThemes.length ? state.artThemes : BUILTIN_ART_THEMES_UI;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return list[0] || BUILTIN_ART_THEMES_UI[0];
  }

  function artBackdropLabel(mode) {
    for (var i = 0; i < ART_BACKDROP_OPTIONS.length; i++) {
      if (ART_BACKDROP_OPTIONS[i].id === mode) return ART_BACKDROP_OPTIONS[i].name;
    }
    return '边缘渐透';
  }

  function rimToneLabel(tone) {
    for (var i = 0; i < RIM_TONE_OPTIONS.length; i++) {
      if (RIM_TONE_OPTIONS[i].id === tone) return RIM_TONE_OPTIONS[i].name;
    }
    return '棱镜光带';
  }

  function resolveOpticalRimHex(cfg, sch) {
    var tone = (cfg && cfg.rimTone) || 'follow';
    if (tone === 'cobalt') return '#60A5FA';
    if (tone === 'iris') return '#A78BFA';
    if (tone === 'amber') return '#F59E0B';
    if (tone === 'mono') return '#CBD5E1';
    return (sch && sch.dot) || '#68A4FF';
  }

  function ensureStudioArtRuntime() {
    if (window.__PRISM_ART_RUNTIME__ && typeof window.__PRISM_ART_RUNTIME__.mountStage === 'function') {
      return Promise.resolve(window.__PRISM_ART_RUNTIME__);
    }
    if (ART_BUNDLE_LOAD_PROMISE) return ART_BUNDLE_LOAD_PROMISE;
    ART_BUNDLE_LOAD_PROMISE = apiFetch('/api/art-scene/bundle.js', { cache: 'no-cache' })
      .then(function (r) {
        if (!r || !r.ok) return '';
        return r.text();
      })
      .then(function (src) {
        if (src && !window.__PRISM_ART_RUNTIME__) {
          try {
            (new Function(src))();
          } catch (_) {}
        }
        if (!window.__PRISM_ART_RUNTIME__) ART_BUNDLE_LOAD_PROMISE = null;
        return window.__PRISM_ART_RUNTIME__ || null;
      })
      .catch(function () {
        ART_BUNDLE_LOAD_PROMISE = null;
        return null;
      });
    return ART_BUNDLE_LOAD_PROMISE;
  }

  function ensureExternalArtHook(themeMeta) {
    if (!themeMeta || (themeMeta.builtin && !themeMeta.lazyHook) || !themeMeta.hasLiveShader) return Promise.resolve();
    if (ART_EXTERNAL_HOOK_LOADED[themeMeta.id]) return Promise.resolve();
    if (ART_EXTERNAL_HOOK_INFLIGHT[themeMeta.id]) return ART_EXTERNAL_HOOK_INFLIGHT[themeMeta.id];
    var req = apiJson('/api/art-scene/hook/' + encodeURIComponent(themeMeta.id)).then(function (res) {
      delete ART_EXTERNAL_HOOK_INFLIGHT[themeMeta.id];
      if (res && res.ok && res.hookSource && window.__PRISM_ART_RUNTIME__ && typeof window.__PRISM_ART_RUNTIME__.registerExternalHookSource === 'function') {
        window.__PRISM_ART_RUNTIME__.registerExternalHookSource(themeMeta.id, res.hookSource, {
          id: themeMeta.id,
          name: themeMeta.name,
          stageFallback: themeMeta.stageFallback,
        });
        ART_EXTERNAL_HOOK_LOADED[themeMeta.id] = true;
      }
    }).catch(function () {
      delete ART_EXTERNAL_HOOK_INFLIGHT[themeMeta.id];
    });
    ART_EXTERNAL_HOOK_INFLIGHT[themeMeta.id] = req;
    return req;
  }

  function syncStudioArtStage() {
    var stageEl = document.getElementById('ds-stage-wrap');
    if (!stageEl) return;
    if (state.activeTab !== 'home') {
      if (window.__PRISM_ART_RUNTIME__ && typeof window.__PRISM_ART_RUNTIME__.unmountStage === 'function') {
        try { window.__PRISM_ART_RUNTIME__.unmountStage(stageEl); } catch (_) {}
      }
      return;
    }
    var cfg = currentConfig();
    var artCfg = getEffectiveArtScene(cfg);
    var isLight = document.documentElement.getAttribute('data-prism-theme') === 'light';
    if (!artCfg.enabled) {
      if (window.__PRISM_ART_RUNTIME__ && typeof window.__PRISM_ART_RUNTIME__.unmountStage === 'function') {
        try { window.__PRISM_ART_RUNTIME__.unmountStage(stageEl); } catch (_) {}
      }
      return;
    }
    var themeMeta = findArtThemeMeta(artCfg.themeId);
    var payloadArt = Object.assign({}, artCfg, {
      motionTier: cfg.motionTier || 'standard',
      instantMotionEndpoint: cfg.motionTier === 'off',
    });
    ensureStudioArtRuntime().then(function (rt) {
      if (!rt) return;
      var curStage = document.getElementById('ds-stage-wrap');
      if (!curStage || !curStage.isConnected || state.activeTab !== 'home') return;
      var latestCfg = currentConfig();
      var latestArt = getEffectiveArtScene(latestCfg);
      if (!latestArt.enabled) {
        rt.unmountStage(curStage);
        return;
      }
      var latestLight = document.documentElement.getAttribute('data-prism-theme') === 'light';
      var latestMeta = findArtThemeMeta(latestArt.themeId);
      ensureExternalArtHook(latestMeta).then(function () {
        var st = document.getElementById('ds-stage-wrap');
        if (!st || !st.isConnected || state.activeTab !== 'home') return;
        var lc = currentConfig();
        var la = getEffectiveArtScene(lc);
        if (!la.enabled) { rt.unmountStage(st); return; }
        rt.mountStage(st, Object.assign({}, la, {
          motionTier: lc.motionTier || 'standard',
          instantMotionEndpoint: lc.motionTier === 'off',
        }), document.documentElement.getAttribute('data-prism-theme') !== 'light');
      });
    });
  }

  function renderArtScenePanel(app, cfg) {
    var artCfg = getEffectiveArtScene(cfg);
    var showPanel = cfg.skinMode === 'art-canvas' || artCfg.enabled;
    if (!showPanel) return '';

    var isLight = document.documentElement.getAttribute('data-prism-theme') === 'light';
    var themes = Array.isArray(state.artThemes) && state.artThemes.length ? state.artThemes : BUILTIN_ART_THEMES_UI;
    var activeTheme = findArtThemeMeta(artCfg.themeId);

    var themeCardsHtml = themes.map(function (t) {
      var act = activeTheme.id === t.id ? ' active' : '';
      var grad = (t.stageFallback && (isLight ? t.stageFallback.light : t.stageFallback.dark)) || 'linear-gradient(135deg,#222,#111)';
      var dot = (isLight ? t.accentDot : t.accentDotDark) || t.accentDot || '';
      var glowStyle = dot ? ';box-shadow:inset 0 0 0 1px ' + (isLight ? 'rgba(0,0,0,0.10)' : 'rgba(255,255,255,0.15)') + ',inset 0 -4px 8px ' + esc(dot) + '55' : '';
      var sub = (t.sceneSubtitle && (isLight ? t.sceneSubtitle.light : t.sceneSubtitle.dark)) || t.subtitle || '';
      var extTag = t.builtin ? '' : '<span class="ds-art-ext-tag">自定义</span>';
      return '<button type="button" class="ds-art-theme-card' + act + '" data-art-theme="' + esc(t.id) + '" aria-pressed="' + (act ? 'true' : 'false') + '">' +
        '<span class="ds-art-swatch" style="background:' + esc(grad) + glowStyle + '"></span>' +
        '<span class="ds-art-theme-meta">' +
          '<span class="ds-art-theme-name">' + esc(t.name) + extTag + '</span>' +
          '<span class="ds-art-theme-sub">' + esc(sub) + '</span>' +
        '</span>' +
      '</button>';
    }).join('');

    var backdropHtml = ART_BACKDROP_OPTIONS.map(function (o) {
      var act = artCfg.chatBackdrop === o.id ? ' active' : '';
      return '<button type="button" class="ds-chip' + act + '" data-art-prop="chatBackdrop" data-art-val="' + o.id + '" aria-pressed="' + (act ? 'true' : 'false') + '">' + esc(o.name) + '</button>';
    }).join('');

    var errHtml = (Array.isArray(state.artThemeErrors) && state.artThemeErrors.length)
      ? '<div class="ds-conflict-note" id="ds-art-errors">外置自定义主题拦截：' + state.artThemeErrors.map(function (e) {
          return esc((e.id || '') + '（' + (e.error || '格式错误') + '）');
        }).join('；') + '</div>'
      : '';

    var cleanChatToggle = activeTheme.cleanChatLabel
      ? '<label class="ds-switch"><input type="checkbox" data-art-check="cleanChat"' + (artCfg.cleanChat !== false ? ' checked' : '') + ' /><span class="ds-switch-track"></span><span>' + esc(activeTheme.cleanChatLabel) + '</span></label>'
      : '';

    return '<div class="ds-section ds-art-panel" id="ds-art-panel">' +
      '<div class="ds-sec-title">' +
        '<span class="ds-panel-heading">' + studioIcon('art-canvas') + '<span>艺术画境</span></span>' +
        '<div class="ds-toolbar" style="gap:8px">' +
          '<label class="ds-switch" title="开启或暂停实时艺术画境"><input type="checkbox" data-art-check="enabled"' + (artCfg.enabled ? ' checked' : '') + ' /><span class="ds-switch-track"></span><span id="ds-art-enabled-label">' + (artCfg.enabled ? '已启用' : '已关闭') + '</span></label>' +
          '<div class="ds-seg-pill sm" role="group" aria-label="画境浅深色调">' +
            '<button type="button" class="ds-seg-btn' + (isLight ? ' active' : '') + '" data-art-polarity="light">浅色</button>' +
            '<button type="button" class="ds-seg-btn' + (!isLight ? ' active' : '') + '" data-art-polarity="dark">深色</button>' +
          '</div>' +
          '<button type="button" class="ds-btn sm" data-action="refresh-art-themes">' + studioIcon('refresh') + ' 刷新</button>' +
          '<button type="button" class="ds-btn sm" data-action="open-art-themes-dir" title="打开自定义主题包目录">目录</button>' +
        '</div>' +
      '</div>' +
      '<div class="ds-art-theme-grid">' + themeCardsHtml + '</div>' +
      '<div class="ds-art-forge-bar" id="ds-art-forge-bar">' +
        '<input type="text" class="ds-input ds-art-forge-input" id="ds-art-forge-prompt" placeholder="输入意境生成专属画境，如：赛博雨夜深海玻璃、京都秋叶宣纸…" value="' + esc(state.forgePrompt) + '" />' +
        (state.forgeImageDataUri
          ? '<span class="ds-forge-img-pill" title="' + esc(state.forgeImageName || '已选参考图') + '"><span class="ds-forge-img-name">' + esc(state.forgeImageName || '已选图片') + '</span><button type="button" class="ds-forge-img-clear" data-action="clear-forge-image" aria-label="清除已选参考图">×</button></span>'
          : '') +
        '<input type="file" id="ds-art-forge-file" style="display:none" accept="image/png,image/jpeg,image/webp,image/bmp" />' +
        '<div class="ds-art-forge-actions">' +
          '<button type="button" class="ds-btn sm" data-action="pick-forge-image">' + studioIcon('image') + ' 选图</button>' +
          '<button type="button" class="ds-btn sm primary" id="ds-art-forge-btn" data-action="forge-art-theme">生成画境</button>' +
        '</div>' +
      '</div>' +
      '<div class="ds-rhine-rows">' +
        '<div class="ds-rhine-row"><span class="ds-muted">对话区透出</span><div class="ds-chips">' + backdropHtml + '</div></div>' +
      '</div>' +
      '<div class="ds-art-controls-bar">' +
        '<label class="ds-switch" title="关闭后保留静止画面，GPU 占用归零"><input type="checkbox" data-art-check="dynamic"' + (artCfg.dynamic !== false ? ' checked' : '') + ' /><span class="ds-switch-track"></span><span>动态渲染</span></label>' +
        '<label class="ds-switch"><input type="checkbox" data-art-check="interactive"' + (artCfg.interactive !== false ? ' checked' : '') + ' /><span class="ds-switch-track"></span><span>微动视差</span></label>' +
        cleanChatToggle +
        '<select class="ds-select" data-art-select="quality" aria-label="渲染画质">' +
          ART_QUALITY_OPTIONS.map(function (q) {
            return '<option value="' + q.id + '"' + (artCfg.quality === q.id ? ' selected' : '') + '>' + esc(q.name) + '</option>';
          }).join('') +
        '</select>' +
        '<select class="ds-select" data-art-select="resolution" aria-label="画布清晰度">' +
          ART_RES_OPTIONS.map(function (r) {
            return '<option value="' + r.id + '"' + (artCfg.resolution === r.id ? ' selected' : '') + '>' + esc(r.name) + '</option>';
          }).join('') +
        '</select>' +
      '</div>' +
      errHtml +
    '</div>';
  }

  function renderLiquidGlassAndV5Panel(cfg) {
    return '<details class="prism-adv-drawer"' + (state.v5DrawerOpen ? ' open' : '') + '>' +
      '<summary><span>高级光学与字体</span><span class="ds-muted">玻璃 · 字体 · 效率套件</span>' + studioIcon('chevron') + '</summary>' +
      '<div class="ds-drawer-clip"><div class="ds-drawer-inner">' +
        '<div class="ds-adv-body"' + (state.v5DrawerOpen ? ' data-adv-hydrated="1"' : ' data-adv-hydrated="0"') + '>' +
          (state.v5DrawerOpen ? renderLiquidGlassDrawerBody(cfg) : '') +
        '</div>' +
      '</div></div>' +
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
        '<div class="ds-lg-segment ds-seg-pill" role="group" aria-label="微交互分段试用" data-skin="' + lgSkin + '" data-press-stretch="normal">' +
          '<button type="button" class="ds-lg-seg-item ds-seg-btn is-active active" onclick="Array.from(this.parentNode.querySelectorAll(\'.ds-lg-seg-item\')).forEach(function(b){b.classList.remove(\'is-active\',\'active\')});this.classList.add(\'is-active\',\'active\')">极简</button>' +
          '<button type="button" class="ds-lg-seg-item ds-seg-btn" onclick="Array.from(this.parentNode.querySelectorAll(\'.ds-lg-seg-item\')).forEach(function(b){b.classList.remove(\'is-active\',\'active\')});this.classList.add(\'is-active\',\'active\')">平衡</button>' +
          '<button type="button" class="ds-lg-seg-item ds-seg-btn" onclick="Array.from(this.parentNode.querySelectorAll(\'.ds-lg-seg-item\')).forEach(function(b){b.classList.remove(\'is-active\',\'active\')});this.classList.add(\'is-active\',\'active\')">晶透</button>' +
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
            return '<button class="ds-chip ds-chip-quiet' + (on ? ' active' : '') + '" data-toggle-micro-cat="' + esc(c) + '">' + esc(MICRO_CAT_LABELS[c] || c) + ': ' + (on ? '开' : '关') + '</button>';
          }).join('') +
          '<span class="ds-muted" style="margin-left:6px">挂件尺寸：</span>' +
          [{ id: 'sm', lbl: '小' }, { id: 'md', lbl: '中' }, { id: 'lg', lbl: '大' }].map(function (sz) {
            return '<button class="ds-chip' + ((wPrefs.size || 'md') === sz.id ? ' active' : '') + '" data-widget-size="' + sz.id + '">' + sz.lbl + '</button>';
          }).join('') +
          '<span class="ds-muted" style="margin-left:6px">动效速率：<b id="val-widget-speed">' + wSpeed.toFixed(1) + '×</b></span>' +
          '<span class="ds-slider-box ds-inline-slider-box" style="width:96px"><input class="ds-range" type="range" aria-label="动效速率" min="0.5" max="2.0" step="0.1" value="' + wSpeed + '" style="width:100%;--pct:' + Math.round(((wSpeed - 0.5) / 1.5) * 100) + '%" data-widget-speed /></span>' +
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

    var wfPanelHtml = renderLatencyWaterfallPanel(u, isWaitingData);

    return '<div class="ds-analytics-root">' +
      analyticsErrorBar +
      '<div class="ds-sec-title">' +
        '<div><span>本机用量</span><div class="ds-muted" id="ds-usage-status-meta" style="font-weight:400;font-size:11px;margin-top:2px">' + esc(scanMeta) + '</div></div>' +
        '<div class="ds-toolbar" style="gap:6px">' +
          [{ id: '14d', lbl: '近 14 天' }, { id: '12w', lbl: '近 12 周' }, { id: '12m', lbl: '近 12 月' }, { id: '182d', lbl: '全部 182 天' }].map(function (r) {
            return '<button class="ds-chip' + (state.analyticsRange === r.id ? ' active' : '') + '" data-analytics-range="' + r.id + '">' + r.lbl + '</button>';
          }).join('') +
          '<button class="ds-btn sm" data-action="refresh-analytics">' + studioIcon('refresh') + ' 刷新</button>' +
          '<button class="ds-btn sm" data-action="export-quota-json">导出 JSON</button>' +
        '</div>' +
      '</div>' +

      '<div class="ds-kpi-grid">' +
        '<div class="ds-kpi-card" title="精确值：' + Number(u.totalTokens || 0).toLocaleString('en-US') + '"><span class="ds-kpi-label">182 天累计 Token</span><span class="ds-kpi-value">' + totalKpiText + '</span><span class="ds-kpi-sub">' + esc(isWaitingData ? '待源库写入稳定后自动更新' : ((u.bookMetaphor && u.bookMetaphor.metaphorLabel) || '')) + '</span></div>' +
        '<div class="ds-kpi-card" title="今日精确值：' + Number(u.todayTokens || 0).toLocaleString('en-US') + '"><span class="ds-kpi-label">今日 / 近 7 天用量</span><span class="ds-kpi-value">' + todayKpiText + '</span><span class="ds-kpi-sub">' + (isWaitingData ? '等待可用数据' : ('近 7 天：' + fmtCompactTokens(u.weekTokens || 0) + ' · ' + Number(u.totalCalls || 0).toLocaleString('en-US') + ' 次调用')) + '</span></div>' +
        '<div class="ds-kpi-card"><span class="ds-kpi-label">Prompt 缓存命中率</span><span class="ds-kpi-value">' + cacheKpiText + '</span><span class="ds-kpi-sub">' + esc(cacheKpiSub) + '</span></div>' +
        '<div class="ds-kpi-card"><span class="ds-kpi-label">平均生成速度 / 首字耗时</span><span class="ds-kpi-value">' + speedKpiText + '</span><span class="ds-kpi-sub">' + esc(speedKpiSub) + '</span></div>' +
      '</div>' +

      '<div class="ds-analytics-panel">' +
        '<div class="ds-analytics-subhead">' +
          '<span>' + (state.analyticsHeatView === '7x24' ? '每周分时活跃度' : '近 26 周活跃度') + (state.analyticsDateFilter ? (' · 已选 ' + esc(state.analyticsDateFilter)) : '') + '</span>' +
          '<div class="ds-toolbar" style="gap:6px">' +
            (state.analyticsDateFilter ? '<button class="ds-chip active" data-heat-date="">清除筛选</button>' : '') +
            '<div class="ds-seg-pill sm" role="group" aria-label="活跃度热力视图">' +
              '<button type="button" class="ds-seg-btn' + (state.analyticsHeatView === '26w' ? ' active' : '') + '" data-heat-view="26w">26 周日历</button>' +
              '<button type="button" class="ds-seg-btn' + (state.analyticsHeatView === '7x24' ? ' active' : '') + '" data-heat-view="7x24">7×24 分时</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        heatHtml +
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

      wfPanelHtml +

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

  function renderLatencyWaterfallPanel(u, isWaitingData) {
    var wf = (u && u.latencyWaterfall) || { count: 0, avgTtftSec: 0, avgGenSec: 0, p95TotalSec: 0, sessionCacheHitPct: 0, avgStepCacheHitPct: 0, highContextSteps: 0, steps: [] };
    var steps = Array.isArray(wf.steps) ? wf.steps : [];
    var cachePct = state.waterfallCacheMode === 'step' ? (wf.avgStepCacheHitPct || 0) : (wf.sessionCacheHitPct || 0);
    var cacheLabel = state.waterfallCacheMode === 'step' ? '单步均值' : '会话加权';
    var compactCls = state.waterfallCompact ? ' compact' : '';

    var bodyHtml = (isWaitingData || !steps.length)
      ? '<div class="ds-muted" style="padding:10px 0">' + (isWaitingData ? '等待可用数据后生成延迟瀑布流' : '暂无近期请求瀑布流样本') + '</div>'
      : '<div class="ds-wf-list' + compactCls + '">' + steps.slice(0, state.waterfallCompact ? 8 : 14).map(function (s) {
          var famCls = s.family === 'claude' ? 'claude' : s.family === 'gpt' ? 'gpt' : s.family === 'gemini' ? 'gemini' : 'other';
          var ctxCls = s.highContext ? ' high' : '';
          return '<div class="ds-wf-row">' +
            '<span class="ds-wf-idx">#' + s.index + '</span>' +
            '<span class="ds-wf-model" title="' + esc(s.model) + '">' + esc(String(s.model || 'Unknown').replace(/^models\//, '')) + '</span>' +
            '<div class="ds-wf-track" title="首字等待 ' + s.ttftSec + 's + 生成 ' + s.genSec + 's = ' + s.totalSec + 's">' +
              '<span class="ds-wf-bar ttft" style="width:' + s.ttftBarPct + '%"></span>' +
              '<span class="ds-wf-bar gen ' + famCls + '" style="width:' + s.genBarPct + '%"></span>' +
            '</div>' +
            '<span class="ds-wf-num">' + s.totalSec + 's</span>' +
            '<span class="ds-wf-meta">缓存 ' + s.cacheHitPct + '%</span>' +
            '<span class="ds-wf-ctx' + ctxCls + '" title="上下文占比（≥75% 建议开启新对话）">Ctx ' + s.contextPct + '%</span>' +
          '</div>';
        }).join('') + '</div>';

    return '<div class="ds-analytics-panel" id="ds-latency-waterfall">' +
      '<div class="ds-analytics-subhead">' +
        '<span>延迟瀑布流（首字等待 vs 生成耗时）</span>' +
        '<div class="ds-toolbar" style="gap:6px">' +
          '<button type="button" class="ds-chip' + (state.waterfallCacheMode === 'session' ? ' active' : '') + '" data-wf-cache="session">会话缓存</button>' +
          '<button type="button" class="ds-chip' + (state.waterfallCacheMode === 'step' ? ' active' : '') + '" data-wf-cache="step">单步缓存</button>' +
          '<button type="button" class="ds-chip' + (!state.waterfallCompact ? ' active' : '') + '" data-wf-layout="expanded">展开</button>' +
          '<button type="button" class="ds-chip' + (state.waterfallCompact ? ' active' : '') + '" data-wf-layout="compact">紧凑</button>' +
        '</div>' +
      '</div>' +
      '<div class="ds-wf-summary">' +
        '<span>平均首字 <b>' + (isWaitingData ? '—' : (wf.avgTtftSec + 's')) + '</b></span>' +
        '<span>平均生成 <b>' + (isWaitingData ? '—' : (wf.avgGenSec + 's')) + '</b></span>' +
        '<span>P95 总耗时 <b>' + (isWaitingData ? '—' : (wf.p95TotalSec + 's')) + '</b></span>' +
        '<span>缓存命中（' + cacheLabel + '）<b>' + (isWaitingData ? '—' : (cachePct + '%')) + '</b></span>' +
        (wf.highContextSteps > 0 ? '<span class="ds-wf-alert">≥75% 高上下文步：<b>' + wf.highContextSteps + '</b></span>' : '') +
      '</div>' +
      bodyHtml +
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
        '<div class="ds-compact-bar-left"><span class="ds-dot yielded"></span><span><b>和平共存</b> · 当前由 ' + esc(conflict.name) + ' 接管</span></div>' +
        '<div class="ds-toolbar" style="gap:6px">' +
          '<button class="ds-btn sm ghost" data-action="toggle-takeover-steps">接管引导</button>' +
          '<button class="ds-btn sm ghost" data-action="recheck-conflict" title="重新检测插件状态">' + studioIcon('refresh') + '</button>' +
        '</div>' +
      '</div>' + (state.showTakeoverSteps ? renderTakeoverSteps(conflict) : '');
    }

    return '<div class="ds-compact-bar">' +
      '<div class="ds-compact-bar-left"><span>检测到 <b>' + esc(conflict.name) + '</b> 开启中</span></div>' +
      '<div class="ds-toolbar" style="gap:6px">' +
        '<button class="ds-btn sm" data-action="yield-to-conflict">和平共存</button>' +
        '<button class="ds-btn sm primary" data-action="toggle-takeover-steps">接管引导</button>' +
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

  function renderStageHero(app, cfg) {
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

    var compPreview = resolveUiComposition(cfg);
    var hasWallpaperLayer = Boolean(compPreview.effective.wallpaperLayer);
    var rhineCfg = getEffectiveRhine(cfg);
    var isRhineActive = Boolean(rhineCfg.enabled);
    var artCfg = getEffectiveArtScene(cfg);
    var isArtActive = Boolean(artCfg.enabled) && !isRhineActive;
    var activeArtTheme = isArtActive ? findArtThemeMeta(artCfg.themeId) : null;
    var isOpticalStage = (cfg.skinMode === 'optical') && !hasWallpaperLayer && !isRhineActive && !isArtActive;
    var isCodexStage = (cfg.skinMode === 'codex-minimal') && !hasWallpaperLayer && !isRhineActive && !isArtActive;
    var isHybridStage = (cfg.skinMode === 'hybrid') && !isRhineActive && !isArtActive;
    var enabledModCount = Object.keys(compPreview.effective || {}).filter(function (k) { return compPreview.effective[k]; }).length;

    var rhineStageCls = isRhineActive ? (' rhine-active ' + (isLight ? 'rhine-light' : 'rhine-dark')) : '';
    var artStageCls = isArtActive ? (' art-active art-backdrop-' + esc(artCfg.chatBackdrop || 'edge') + (isLight ? ' art-light' : ' art-dark')) : '';
    var opticalStageCls = isOpticalStage
      ? (' optical-stage' + (isLight ? ' optical-light' : ' optical-dark'))
      : isCodexStage
        ? (' codex-stage' + (isLight ? ' codex-light optical-light' : ' codex-dark optical-dark'))
        : isHybridStage
          ? ' hybrid-stage'
          : '';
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
    var opticalRimHex = resolveOpticalRimHex(cfg, sch);
    var opticalRimGrad = resolveOpticalRimGradient(cfg);
    var stageInlineParts = [];
    if (rhineAccentHex) stageInlineParts.push('--ds-rl-accent:' + esc(rhineAccentHex));
    if (isOpticalStage || isHybridStage) {
      stageInlineParts.push('--ds-optical-rim:' + esc(opticalRimHex));
      stageInlineParts.push('--ds-optical-rim-grad:' + opticalRimGrad);
    }
    if (isArtActive && activeArtTheme && activeArtTheme.stageFallback) {
      stageInlineParts.push('--ds-art-fallback:' + esc(isLight ? activeArtTheme.stageFallback.light : activeArtTheme.stageFallback.dark));
    }
    var rhineStageStyle = stageInlineParts.length ? (' style="' + stageInlineParts.join(';') + '"') : '';
    var opticalOnlyCls = !hasWallpaperLayer ? ' optical-only' : '';
    var optWarmCls = (isOpticalStage && (cfg.colorScheme === 'warm-carbon' || cfg.colorScheme === 'warm-alabaster' || cfg.colorScheme === 'gruvbox')) ? ' optical-warm' : '';
    var optFacetCls = ((isOpticalStage || isHybridStage) && compPreview.effective.opticalFacet !== false) ? ' optical-facet-on' : '';
    var showMascotPerch = (isOpticalStage || isHybridStage) && compPreview.effective.pixelCompanion;
    var petPreviewHtml = (compPreview.effective.pixelCompanion && !isOpticalStage && !isCodexStage && !isHybridStage) ? '<div class="ds-preview-pet" title="像素伙伴预览">' + studioIcon('pet') + '</div>' : '';
    var composerMascotHtml = showMascotPerch
      ? '<div class="ds-mock-mascot-perch" id="ds-mock-mascot-perch" title="像素伙伴 · 蹲守在输入框右上沿">' + renderPixelMascotSpritesHtml(cfg) + '</div>'
      : '';
    var composerCls = isOpticalStage
      ? ' obsidian-composer'
      : isHybridStage
        ? ' hybrid-composer'
        : isCodexStage
          ? ' codex-composer'
          : isRhineActive
            ? ' rhine-composer'
            : '';
    var composerInnerHtml = isOpticalStage
      ? (composerMascotHtml +
          '<div class="ds-mock-composer-top"><span>描述你想构建的东西，@引用文件，/调用工作流…</span></div>' +
          '<div class="ds-mock-composer-foot">' +
            '<span class="ds-mock-model-pill"><i class="ds-mock-spark"></i>Gemini 4 · HIGH</span>' +
            '<span class="ds-mock-vial-strip"><span class="ds-mock-vial-tube"><i style="height:52%"></i></span><span>47%</span><span class="ds-mock-send-btn">↑</span></span>' +
          '</div>')
      : isHybridStage
        ? (composerMascotHtml +
            '<div class="ds-mock-composer-top"><span>壁纸透光 + 棱镜光带 + 桌宠自由混搭…</span></div>' +
            '<div class="ds-mock-composer-foot">' +
              '<span class="ds-mock-model-pill"><i class="ds-mock-spark"></i>自由混搭 · ' + enabledModCount + ' 模块</span>' +
              '<span class="ds-mock-vial-strip"><span class="ds-mock-vial-tube"><i style="height:64%"></i></span><span class="ds-mock-send-btn">↑</span></span>' +
            '</div>')
        : isCodexStage
          ? ('<div class="ds-mock-codex-prompt">输入指令或代码问题，按 Enter 发送…</div>' +
              '<div class="ds-mock-codex-bar">' +
                '<span class="ds-mock-codex-meta">Codex · 原生高密度</span>' +
                '<span class="ds-mock-codex-send">↑</span>' +
              '</div>')
          : isRhineActive
            ? ('<span>RL-TERM // 输入终端指令…</span><span class="ds-mock-rl-enter">EXEC ↵</span>')
            : isArtActive
              ? ('<span>在实时画境中开始对话…</span><span>↵</span>')
              : '<span>输入消息…</span><span>↵</span>';

    var codexQuotaHtml = isCodexStage
      ? ('<div class="ds-codex-quota-mini" aria-label="5h/7d 额度条示意">' +
          '<div class="ds-codex-q-row"><span>5h</span><span class="ds-codex-q-track"><i style="width:78%"></i></span><b>78%</b></div>' +
          '<div class="ds-codex-q-row"><span>7d</span><span class="ds-codex-q-track"><i style="width:62%"></i></span><b>62%</b></div>' +
        '</div>')
      : '';
    var codexQuotaInlineHtml = isCodexStage
      ? ('<div class="ds-codex-quota-inline" id="ds-codex-quota-inline" aria-label="5h/7d 额度条示意">' +
          '<span class="ds-codex-qi-item"><span>5h</span><span class="ds-codex-q-track"><i style="width:78%"></i></span><b>78%</b></span>' +
          '<span class="ds-codex-qi-sep" aria-hidden="true">·</span>' +
          '<span class="ds-codex-qi-item"><span>7d</span><span class="ds-codex-q-track"><i style="width:62%"></i></span><b>62%</b></span>' +
        '</div>')
      : '';

    var chatQText = isOpticalStage
      ? '切换到黑曜光学效果如何？'
      : isCodexStage
        ? '帮我重构 PR 里的类型守卫并补单测'
        : isRhineActive
          ? '校验档案网格与终端链路状态'
          : isArtActive
            ? '当前实时画境如何兼顾阅读对比度？'
            : isHybridStage
              ? '自由混搭下壁纸与棱镜光带能共存吗？'
              : '如何让文字在壁纸上更清晰？';
    var chatAText = isOpticalStage
      ? '底部地平线字符光场、300Hz 虹彩光带与双宠已就绪。'
      : isCodexStage
        ? (isLight ? '已切换极净纯白底板（#FFFFFF / #F9F9F9），零模糊高密度排版。' : '已切换零色偏炭灰底板（#181818 / #232323），1px 极简边框。')
        : isRhineActive
          ? '档案标尺、B-02 网格与莱茵终端字体已对齐。'
          : isArtActive
            ? '通过「边缘渐透 / 全区模糊」护眼幕自动稳住正文对比度。'
            : isHybridStage
              ? '已按模块清单叠加壁纸透光、光带与自定义效率组件。'
              : '降低玻璃通透度，或适当提高背景压暗与模糊。';
    var codeCardHtml = isOpticalStage
      ? '<span class="ds-mock-code-kw">const</span> obsidian = { rim: <span class="ds-mock-code-kw">"300Hz"</span>, aura: <span class="ds-mock-code-kw">"horizon"</span> };'
      : isCodexStage
        ? '<span class="ds-mock-code-kw">export const</span> codex = { bg: <span class="ds-mock-code-kw">"' + (isLight ? '#FFFFFF' : '#181818') + '"</span>, blur: <span id="ds-mock-blur" class="ds-mock-code-kw">0px</span> };'
        : isRhineActive
          ? '<span class="ds-mock-code-kw">RHINE</span> :: grid=<span class="ds-mock-code-kw">"' + esc(rhineCfg.chatBackground || 'grid') + '"</span> code=<span class="ds-mock-code-kw">"' + esc(rhineCfg.rhineCode || 'RL-DS/5.0') + '"</span>'
          : isArtActive
            ? '<span class="ds-mock-code-kw">shader</span> = { scene: <span class="ds-mock-code-kw">"' + esc(artCfg.themeId || 'washi') + '"</span>, veil: <span class="ds-mock-code-kw">"' + esc(artCfg.chatBackdrop || 'edge') + '"</span> };'
            : '<span class="ds-mock-code-kw">const</span> prism = { v: <span class="ds-mock-code-kw">"5.0.0"</span>, blur: <span id="ds-mock-blur" class="ds-mock-code-kw">' + blurPx + 'px</span> };';

    var stageTitleText = isArtActive
      ? (app.name + ' · ' + (activeArtTheme ? activeArtTheme.name : '艺术画境'))
      : isRhineActive
        ? (app.name + ' · RHINE LAB')
        : isOpticalStage
          ? (app.name + ' · 黑曜光学')
          : isCodexStage
            ? (app.name + ' · Codex 极简')
            : isHybridStage
              ? (app.name + ' · 自由混搭')
              : (app.name + ' · 梦境壁纸');
    var stageBadgeText = isArtActive
      ? ('画境 · ' + artBackdropLabel(artCfg.chatBackdrop))
      : isRhineActive
        ? ('莱茵 · ' + (rhineCfg.chatBackground || 'grid'))
        : isOpticalStage
          ? ('黑曜光学 · ' + rimToneLabel(cfg.rimTone))
          : isCodexStage
            ? (isLight ? '纯白昼间 · 0px 零模糊' : '中性炭灰 · 0px 零模糊')
            : isHybridStage
              ? ('混搭 · 已开 ' + enabledModCount + ' 项')
              : (blurPx === 0 ? '0px 原画超清' : ('毛玻璃 ' + blurPx + 'px'));
    if (isArtActive && activeArtTheme) {
      wallKind = '画境';
      wallTitle = activeArtTheme.name + ' · ' + ((activeArtTheme.sceneSubtitle && (isLight ? activeArtTheme.sceneSubtitle.light : activeArtTheme.sceneSubtitle.dark)) || activeArtTheme.subtitle || '');
    } else if (isOpticalStage) {
      wallKind = '光学';
      wallTitle = sch.name + ' · ' + rimToneLabel(cfg.rimTone);
    } else if (isCodexStage) {
      wallKind = '极简';
      wallTitle = isLight ? '极净纯白 #FFFFFF' : '中性炭灰 #181818';
    } else if (isRhineActive) {
      wallKind = '莱茵';
      wallTitle = (rhineCfg.identity || 'RHINE LAB') + ' · ' + (rhineCfg.chatBackground || 'grid');
    } else if (isHybridStage) {
      wallKind = '混搭';
      wallTitle = wallTitle + ' · ' + enabledModCount + ' 项模块';
    }

    var expertSnap = resolveStageExpertSnapshot(cfg, isLight, state.stageScene);
    LAST_STAGE_PANE_CTX = {
      codeBg: codeBg,
      chatQText: chatQText,
      chatAText: chatAText,
      codeCardHtml: codeCardHtml,
      codexQuotaInlineHtml: codexQuotaInlineHtml,
      composerCls: composerCls,
      composerInnerHtml: composerInnerHtml,
    };
    var activeNavIdx = expertSnap.scene === 'diff' ? 1 : expertSnap.scene === 'terminal' ? 2 : 0;
    var readGuard = computeStageReadabilityGuard(cfg, hasWallpaperLayer, isArtActive);
    var readabilityPillHtml = '<button type="button" class="ds-readability-pill is-' + readGuard.tier + '" id="ds-readability-pill" data-action="boost-readability" title="' + esc(readGuard.title) + '"><span class="ds-readability-dot" aria-hidden="true"></span><span>' + esc(readGuard.label) + '</span></button>';
    var scenePillHtml = '<div class="ds-seg-pill sm ds-stage-scene-pill" id="ds-stage-scene-pill" role="group" aria-label="舞台实景场景">' +
      '<button type="button" class="ds-seg-btn' + (expertSnap.scene === 'chat' ? ' active' : '') + '" data-stage-scene="chat" aria-pressed="' + (expertSnap.scene === 'chat' ? 'true' : 'false') + '">对话</button>' +
      '<button type="button" class="ds-seg-btn' + (expertSnap.scene === 'diff' ? ' active' : '') + '" data-stage-scene="diff" aria-pressed="' + (expertSnap.scene === 'diff' ? 'true' : 'false') + '">Diff</button>' +
      '<button type="button" class="ds-seg-btn' + (expertSnap.scene === 'terminal' ? ' active' : '') + '" data-stage-scene="terminal" aria-pressed="' + (expertSnap.scene === 'terminal' ? 'true' : 'false') + '">终端</button>' +
    '</div>';

    return '<div class="ds-hero-grid" id="ds-hero-grid">' +
      '<div class="ds-stage-column">' +
        '<div class="ds-stage-wrap' + opticalOnlyCls + opticalStageCls + optWarmCls + optFacetCls + rhineStageCls + artStageCls + '" id="ds-stage-wrap" data-prism-backdrop="1" data-stage-scene="' + esc(expertSnap.scene) + '" data-stage-autopilot="' + esc(expertSnap.modulation.activeState) + '"' + rhineStageStyle + '>' +
          bgMediaHtml +
          '<div class="ds-art-stage-veil" id="ds-art-stage-veil" aria-hidden="true"></div>' +
          '<div class="ds-optical-horizon" aria-hidden="true"></div>' +
          '<div class="ds-stage-scrim" id="ds-preview-scrim" style="background:' + scrimBg + '"></div>' +
          '<div class="ds-stage-autopilot-veil" id="ds-stage-autopilot-veil" aria-hidden="true" style="opacity:' + esc(String(expertSnap.modulation.veilBoost || 0)) + ';--ds-ap-warm:' + esc(expertSnap.modulation.warmTintRgba || 'rgba(255, 196, 132, 0)') + '"></div>' +
          '<div id="ds-rhine-stage-slot">' + rhineOverlayHtml + '</div>' +
          '<div class="ds-stage-arrival-fx" aria-hidden="true"></div>' +
          '<div class="ds-prism-sweep" id="ds-prism-sweep"></div>' +
          petPreviewHtml +
          '<div class="ds-mock-window' + (isFlush ? ' flush' : '') + (isLight ? ' light-preview' : '') + '" id="ds-mock-window">' +
            '<div class="ds-mock-bar lg-glass-regular" id="ds-preview-bar" style="' + barStyle + '">' +
              '<div class="ds-mock-dots"><i></i><i></i><i></i></div>' +
              '<span id="ds-preview-title">' + esc(stageTitleText) + '</span>' +
              '<span id="ds-preview-mode-badge" style="opacity:0.78">' + esc(stageBadgeText) + '</span>' +
            '</div>' +
            '<div class="ds-mock-body">' +
              '<div class="ds-mock-side lg-glass-regular" id="ds-preview-side" style="' + sideStyle + '">' +
                '<div class="ds-mock-nav-item' + (activeNavIdx === 0 ? ' active' : '') + '">当前对话</div>' +
                '<div class="ds-mock-nav-item' + (activeNavIdx === 1 ? ' active' : '') + '">项目文件</div>' +
                '<div class="ds-mock-nav-item' + (activeNavIdx === 2 ? ' active' : '') + '">微交互工坊</div>' +
                '<div class="ds-mock-nav-item">用量大屏</div>' +
                codexQuotaHtml +
              '</div>' +
              '<div class="ds-mock-pane lg-glass-regular" id="ds-preview-pane" data-rendered-scene="' + esc(expertSnap.scene) + '" style="' + paneStyle + '">' +
                renderStageMockPaneInner(expertSnap, LAST_STAGE_PANE_CTX) +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="ds-stage-foot ds-stage-foot-below">' +
          '<div class="ds-stage-wall-info">' +
            '<span class="ds-stage-live-tag">' + esc(wallKind) + '</span>' +
            '<span class="ds-stage-wall-name" id="ds-stage-wall-name" title="' + esc(wallTitle) + '">' + esc(wallTitle) + '</span>' +
          '</div>' +
          '<div class="ds-stage-foot-right">' +
            readabilityPillHtml +
            scenePillHtml +
            (hasWallpaperLayer
              ? ('<div class="ds-toolbar" id="ds-stage-foot-actions" style="gap:4px">' +
                  '<button type="button" class="ds-btn sm ghost" id="ds-peek-raw-btn" title="按住鼠标、空格或回车查看原图">' + studioIcon('eye') + ' 原图</button>' +
                  '<button type="button" class="ds-btn sm ghost" data-action="random-wall">' + studioIcon('shuffle') + ' 随机</button>' +
                  '<button type="button" class="ds-btn sm ghost" data-action="step-next">换一张</button>' +
                '</div>')
              : isCodexStage
                ? ('<div class="ds-toolbar" id="ds-stage-foot-actions" style="gap:4px">' +
                    '<button type="button" class="ds-btn sm ghost" id="ds-codex-quick-toggle" data-action="codex-quick-toggle">' + (isLight ? '切到中性炭灰' : '切到纯白昼间') + '</button>' +
                  '</div>')
                : ('<span class="ds-stage-foot-hint" id="ds-stage-foot-hint">' +
                    (isOpticalStage ? '纯光学直出'
                      : isRhineActive ? '档案图纸 · 零模糊'
                      : isArtActive ? 'WebGL2 实时渲染'
                      : '无壁纸层') +
                  '</span>')) +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function renderWallpaperGlassControls(cfg, hasWallpaperLayer) {
    var rawGlassOpacity = Number(cfg.glassOpacity != null ? cfg.glassOpacity : 0.56);
    var clarityPct = Math.max(4, Math.min(80, Math.round((1 - rawGlassOpacity) * 100)));
    var blurPx = cfg.glassSurfaces === false ? 0 : Math.max(0, Math.min(24, Math.round(Number(cfg.glassBlur != null ? cfg.glassBlur : 8))));
    var scrimPct = Math.max(0, Math.min(80, Math.round((Number(cfg.scrimOpacity != null ? cfg.scrimOpacity : 0.14)) * 100)));
    var scenesHtml = SCENE_CARDS.map(function (sc) {
      var active = (cfg.preset || 'islands') === sc.id ? ' active' : '';
      return '<button type="button" class="ds-scene-card' + active + '" data-scene-preset="' + sc.id + '" title="' + esc(sc.desc) + '">' +
        '<span class="ds-scene-ico">' + studioIcon(sc.id) + '</span><span class="ds-scene-name">' + esc(sc.name) + '</span>' +
      '</button>';
    }).join('');
    var factoryPresets = getAvailableFactoryPresets();
    var factoryPresetsHtml = factoryPresets.length
      ? '<div class="ds-factory-preset-strip">' +
          '<span class="ds-muted ds-factory-preset-label">整套预设</span>' +
          '<div class="ds-chips ds-factory-preset-list" role="group" aria-label="整套主题预设">' +
            factoryPresets.map(function (p) {
              var act = isFactoryPresetActive(p, cfg) ? ' active' : '';
              return '<button type="button" class="ds-chip' + act + '" data-factory-preset="' + esc(p.id) + '" title="' + esc(p.description || p.name) + '" aria-pressed="' + (act ? 'true' : 'false') + '">' + esc(p.name) + '</button>';
            }).join('') +
          '</div>' +
        '</div>'
      : '';
    return '<div class="ds-section ds-preview-controls" id="ds-preview-controls"' + (hasWallpaperLayer ? '' : ' hidden') + '>' +
      '<div class="ds-scene-grid">' + scenesHtml + '</div>' +
      factoryPresetsHtml +
      '<div class="ds-sliders-stack">' +
        '<div class="ds-slider-box"><div class="ds-slider-head"><span>玻璃通透度</span><span class="ds-slider-val" id="val-glass">' + clarityPct + '%</span></div><input class="ds-range" type="range" min="4" max="80" value="' + clarityPct + '" style="--pct:' + Math.round(((clarityPct - 4) / 76) * 100) + '%" data-slider="glassClarity" /></div>' +
        '<div class="ds-slider-box"><div class="ds-slider-head"><span>背景模糊</span><span class="ds-slider-val" id="val-blur">' + blurPx + 'px</span></div><input class="ds-range" type="range" min="0" max="24" value="' + blurPx + '" style="--pct:' + Math.round((blurPx / 24) * 100) + '%" data-slider="glassBlur" /></div>' +
        '<div class="ds-slider-box"><div class="ds-slider-head"><span>背景压暗</span><span class="ds-slider-val" id="val-scrim">' + scrimPct + '%</span></div><input class="ds-range" type="range" min="0" max="80" value="' + scrimPct + '" style="--pct:' + Math.round((scrimPct / 80) * 100) + '%" data-slider="scrimOpacity" /></div>' +
      '</div>' +
    '</div>';
  }

  function renderColorAndFilterTools(cfg) {
    var curScheme = schemeInfoOf(cfg.colorScheme);
    var schemesHtml = SCHEMES.map(function (s) {
      var act = (cfg.colorScheme || 'prism-default') === s.id ? ' active' : '';
      return '<button type="button" class="ds-scheme-dot-btn' + act + '" data-scheme="' + s.id + '" aria-label="' + esc(s.name) + '" title="' + esc(s.name) + '" aria-pressed="' + (act ? 'true' : 'false') + '"><span class="ds-swatch-fill" style="background:' + s.dot + '"></span></button>';
    }).join('');
    var filtersHtml = FILTERS.map(function (f) {
      var act = (cfg.filterPreset || 'none') === f.id ? ' active' : '';
      return '<button type="button" class="ds-chip' + act + '" data-filter-preset="' + f.id + '">' + esc(f.name) + '</button>';
    }).join('');
    return '<div class="ds-color-tools" id="ds-color-tools">' +
      '<div class="ds-scheme-dots"><div class="ds-color-row-head"><span class="ds-muted ds-color-row-label">配色</span><span class="ds-color-active-name" id="ds-active-scheme-name">· ' + esc(curScheme.name) + '</span></div><div class="ds-scheme-grid" role="group" aria-label="配色方案">' + schemesHtml + '</div></div>' +
      '<div class="ds-filter-bar"><span class="ds-muted ds-color-row-label">滤镜</span><div class="ds-filter-list">' + filtersHtml + '</div></div>' +
    '</div>';
  }

  function renderUnifiedLibraryPanel(cfg) {
    var mode = state.studioMode;
    var dynList = state.dynamicThemes || [];
    var headerRow = '<div class="ds-sec-title">' +
      '<div class="ds-seg-pill" role="group" aria-label="壁纸与主题库来源">' +
        '<button class="ds-seg-btn' + (mode === 'prism' ? ' active' : '') + '" data-studio-mode="prism">壁纸（' + (state.items ? state.items.length : 0) + '）</button>' +
        '<button class="ds-seg-btn' + (mode === 'dynamic' ? ' active' : '') + '" data-studio-mode="dynamic">动态（' + dynList.length + '）</button>' +
        '<button class="ds-seg-btn' + (mode === 'classic' ? ' active' : '') + '" data-studio-mode="classic">在线</button>' +
      '</div>' +
      '<div class="ds-toolbar">' +
        (mode === 'prism'
          ? '<button class="ds-btn sm" data-action="upload-file">导入</button><button class="ds-btn sm ghost" data-action="scan-lib">扫描 Steam</button>'
          : mode === 'dynamic'
            ? '<button class="ds-btn sm" data-action="upload-file">导入媒体</button>'
            : '<button class="ds-btn sm" data-action="import-dsskin">导入 .dsskin</button><button class="ds-btn sm ghost" data-action="reload-gallery">刷新</button>') +
      '</div>' +
    '</div>';

    if (mode === 'dynamic') {
      var dynCards = dynList.map(function (t) {
        var isSel = state.previewDynamicId === t.id || (activeWallpaperOf(cfg) && activeWallpaperOf(cfg).title === t.title);
        return '<div class="ds-wall-card' + (isSel ? ' active' : '') + '" data-install-dyn="' + esc(t.id) + '">' +
          '<div class="ds-wall-thumb">' + thumbImgHtml(t.thumbUrl) + (isSel ? '<span class="ds-wall-active-badge">动态播放中</span>' : '') + '<span class="ds-wall-badge">' + esc(t.category || '动态') + '</span></div>' +
          '<div class="ds-wall-meta"><div class="ds-wall-title">' + esc(t.title) + '</div><div class="ds-dyn-card-sub">' + esc(t.subtitle) + '</div></div>' +
        '</div>';
      }).join('');
      return '<div class="ds-section">' + headerRow + '<div class="ds-url-import-bar"><input class="ds-input" id="ds-import-url" placeholder="粘贴 MP4 / WebM / 高清图直链…" value="' + esc(state.importUrlText) + '" /><button class="ds-btn sm" data-action="import-url">下载导入</button></div><div class="ds-wall-grid">' + dynCards + '</div></div>';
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
    var comp = resolveUiComposition(cfg);
    var hasWallpaperLayer = Boolean(comp.effective.wallpaperLayer);
    var topStrips = renderCompatCompactStrip(app, cfg) + renderDshPluginStrip(app);
    if (app.canary && app.canary.state === 'tripped') {
      topStrips += '<div class="ds-compact-bar"><span><b>' + esc(app.name) + '</b> 已进入保护模式</span><button class="ds-btn primary sm" data-action="reset-canary">解除保护</button></div>';
    }

    return topStrips +
      renderStageHero(app, cfg) +
      renderFiveModePanel(app, cfg) +
      renderWallpaperGlassControls(cfg, hasWallpaperLayer) +
      renderOpticalPanel(app, cfg) +
      renderCodexPanel(app, cfg) +
      renderArtScenePanel(app, cfg) +
      renderRhineLabPanel(app, cfg) +
      (hasWallpaperLayer ? renderColorAndFilterTools(cfg) : '') +
      (hasWallpaperLayer ? renderUnifiedLibraryPanel(cfg) : '') +
      renderHomeQuietBottom(app, cfg);
  }

  function renderAppsTab() {
    var rows = state.apps.map(function (a) {
      var isInstalled = Boolean(a.installed || a.id === 'antigravity');
      var uninstCls = !isInstalled ? ' is-uninstalled' : '';
      var radar = state.radarByAppId && state.radarByAppId[a.id];
      var radarBadgesHtml = '';
      var fixBtnHtml = '';
      if (!isInstalled) {
        radarBadgesHtml = '<span class="ds-app-radar-badges"><span class="ds-radar-badge muted">未安装</span></span>';
      } else if (radar && radar.accessHealth) {
        var ah = radar.accessHealth;
        var rr = radar.radarReport || null;
        var ahCls = ah.level === 'ok' ? 'ok' : ah.level === 'warn' ? 'warn' : ah.code === 'coexist-yield' ? 'healed' : '';
        var hitHtml = '';
        if (ah.code === 'coexist-yield') {
          hitHtml = '<span class="ds-radar-badge healed" data-radar-status="coexist-yield" title="' + esc(ah.detailZh || '') + '">礼貌退让</span>';
        } else if (rr) {
          if (!rr.liveSampled) {
            hitHtml = '<span class="ds-radar-badge muted" data-radar-status="standby" title="' + esc('软件连接并启用皮肤后将实时采样界面锚点命中率') + '">待连接检测</span>';
          } else if (rr.status === 'healed') {
            hitHtml = '<span class="ds-radar-badge healed" data-radar-status="healed" title="' + esc(rr.summaryZh || '') + '">几何自愈保护</span>';
          } else if (rr.status === 'degraded') {
            hitHtml = '<span class="ds-radar-badge warn" data-radar-status="degraded" title="' + esc(rr.summaryZh || '') + '">' + esc(String(rr.hitRatePct != null ? rr.hitRatePct : 0) + '% 兼容降级') + '</span>';
          } else {
            hitHtml = '<span class="ds-radar-badge ok" data-radar-status="' + esc(rr.status || 'healthy') + '" title="' + esc(rr.summaryZh || '') + '">' + esc(String(rr.hitRatePct != null ? rr.hitRatePct : 100) + '% 命中') + '</span>';
          }
        }
        radarBadgesHtml = '<span class="ds-app-radar-badges">' +
          '<span class="ds-radar-badge' + (ahCls ? (' ' + ahCls) : '') + '" data-radar-access="' + esc(ah.code || '') + '" title="' + esc(ah.detailZh || '') + '">' + esc(ah.badgeZh || appStatusText(a)) + '</span>' +
          hitHtml +
        '</span>';
        if (ah.canAutoFixShortcut && a.channel !== 'msix') {
          fixBtnHtml = '<button type="button" class="ds-btn sm ghost" data-app-fix-shortcut="' + esc(a.id) + '" title="' + esc(ah.detailZh || '一键修补快捷方式无感接入') + '">修补接入</button>';
        }
      } else {
        radarBadgesHtml = '<span class="ds-muted">· ' + esc(appStatusText(a)) + '</span>';
      }
      return '<div class="ds-app-list-row' + uninstCls + '" data-radar-app="' + esc(a.id) + '">' +
        '<div class="ds-app-list-main">' +
          '<span class="ds-app-icon-wrap">' + appIconHtml(a.id) + '</span>' +
          '<div class="ds-app-list-meta"><span class="ds-app-list-name">' + esc(a.name) + '</span>' + radarBadgesHtml + '</div>' +
        '</div>' +
        '<div class="ds-toolbar" style="gap:6px">' +
          fixBtnHtml +
          '<button type="button" class="ds-btn sm" data-app-apply="' + esc(a.id) + '">应用</button>' +
          '<button type="button" class="ds-btn sm danger" data-app-restore="' + esc(a.id) + '">还原</button>' +
        '</div>' +
      '</div>';
    }).join('');

    var updText = formatUpdaterStatusText();

    var curApp = currentApp();
    var curCfg = currentConfig();
    var enableShortcutBtn = (state.shortcutInfo && state.shortcutInfo.supported && !state.shortcutInfo.normalShortcutEnabled && !isPeacefulYield(curApp, curCfg))
      ? '<button type="button" class="ds-btn sm" data-action="enable-shortcut">开启原图标自动换肤</button>'
      : '';

    return '<div class="ds-section"><div class="ds-sec-title"><span>软件列表（' + state.apps.length + '）</span><div class="ds-toolbar" style="gap:6px"><button type="button" class="ds-btn sm ghost" data-action="refresh-apps">' + studioIcon('refresh') + ' 刷新</button></div></div><div class="ds-apps-list">' + rows + '</div></div>' +
      '<div class="ds-section"><div class="ds-sec-title"><span>快捷图标与还原</span></div>' +
      '<div class="ds-muted" id="ds-updater-status-line">' + updText + ' · Ctrl+Alt+W 唤出悬浮窗 · 连按 4 下 Esc 秒还原</div>' +
      '<div class="ds-toolbar" style="gap:8px">' + enableShortcutBtn + '<button type="button" class="ds-btn sm" data-action="disable-shortcut">恢复当前软件原图标</button><button type="button" class="ds-btn sm danger" data-action="restore-all">还原全部软件</button></div></div>';
  }

  function renderAppRow(a, curId) {
    var act = a.id === curId ? ' active' : '';
    var uninst = (!a.installed && a.id !== 'antigravity') ? ' uninstalled' : '';
    var dCls = dotClass(a);
    var liveDotHtml = (dCls === 'active' || dCls === 'running' || dCls === 'warn')
      ? '<span class="ds-dot ' + dCls + '" aria-hidden="true"></span>'
      : '';
    return '<button type="button" class="ds-app-row' + act + uninst + '" data-app-id="' + esc(a.id) + '" aria-pressed="' + (act ? 'true' : 'false') + '" title="' + esc(a.name + ' · ' + appStatusText(a, false)) + '">' +
      '<span class="ds-app-icon-wrap">' + appIconHtml(a.id) + '</span>' +
      '<span class="ds-app-name-line">' + esc(appShortName(a)) + '</span>' +
      liveDotHtml +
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
    var store = state.v5Store && state.v5Store.global ? state.v5Store : state.v4Store;
    var pillText = (state.saveStatusByApp && app && state.saveStatusByApp[app.id]) || '已同步';

    return '<header class="ds-header">' +
      '<div class="ds-header-left" id="ds-header-left">' +
        '<span class="ds-cur-title" title="' + esc(app.name + ' · ' + appStatusText(app)) + '">' + esc(appShortName(app)) + '</span>' +
        '<div class="ds-scope-strip" id="ds-scope-strip">' + renderScopeStripInner(app, store, pillText) + '</div>' +
      '</div>' +
      '<div class="ds-header-right">' +
        '<div class="ds-header-actions">' +
          '<label class="ds-switch ds-header-switch" title="' + (cfg.skinEnabled !== false ? '已开启换肤，点击暂停' : '已暂停换肤，点击开启') + '">' +
            '<input type="checkbox" id="ds-app-enabled-toggle" aria-label="开启或暂停对此软件的换肤"' + (cfg.skinEnabled !== false ? ' checked' : '') + ' />' +
            '<span class="ds-switch-track"></span>' +
          '</label>' +
          '<button type="button" class="ds-btn sm ds-share-trigger-btn" data-action="open-share-sheet" aria-haspopup="dialog" aria-expanded="' + (state.shareSheetOpen ? 'true' : 'false') + '">分享</button>' +
          '<button type="button" class="ds-btn primary sm ds-apply-btn" data-action="apply-cur">应用</button>' +
        '</div>' +
        '<div class="ds-tabs" id="ds-tabs">' +
          '<div class="ds-tab-indicator" id="ds-tab-indicator" aria-hidden="true"></div>' +
          '<button type="button" class="ds-tab' + (state.activeTab === 'home' ? ' active' : '') + '" data-tab="home">外观</button>' +
          '<button type="button" class="ds-tab' + (state.activeTab === 'micro' ? ' active' : '') + '" data-tab="micro" title="89 微交互">微交互</button>' +
          '<button type="button" class="ds-tab' + (state.activeTab === 'analytics' ? ' active' : '') + '" data-tab="analytics" title="用量大屏">用量</button>' +
          '<button type="button" class="ds-tab' + (state.activeTab === 'apps' ? ' active' : '') + '" data-tab="apps" title="软件管理">软件</button>' +
        '</div>' +
      '</div>' +
    '</header>' +
    '<section class="ds-body">' + stateErrorBar + bodyHtml + '</section>' +
    (state.shareSheetOpen ? renderShareSheetModalHtml(app, cfg) : '');
  }

  function markIndicatorGliding(indEl, durationMs) {
    if (!indEl || !shouldAnimateStudioMotion()) return;
    if (indEl.__dsGlideTimer) {
      clearTimeout(indEl.__dsGlideTimer);
      indEl.__dsGlideTimer = 0;
    }
    indEl.classList.add('is-gliding');
    indEl.__dsGlideTimer = setTimeout(function () {
      indEl.__dsGlideTimer = 0;
      if (indEl.isConnected) indEl.classList.remove('is-gliding');
    }, durationMs || 235);
  }

  function segKeyOf(pillEl, idx) {
    if (!pillEl) return 'seg-' + (idx || 0);
    var explicit = pillEl.id || pillEl.getAttribute('data-seg-key') || pillEl.getAttribute('aria-label');
    if (explicit) return explicit;
    var firstBtn = pillEl.querySelector('.ds-seg-btn, .ds-lg-seg-item');
    if (firstBtn) {
      if (firstBtn.hasAttribute('data-studio-mode')) return 'studio-mode';
      if (firstBtn.hasAttribute('data-stage-scene')) return 'stage-scene';
      if (firstBtn.hasAttribute('data-art-polarity')) return 'art-polarity';
      if (firstBtn.hasAttribute('data-heat-view')) return 'heat-view';
      if (firstBtn.hasAttribute('data-lg-prop')) return 'lg-' + firstBtn.getAttribute('data-lg-prop');
      if (firstBtn.hasAttribute('data-scheme')) return 'seg-scheme';
      var txt = (firstBtn.textContent || '').trim();
      if (txt) return 'seg-txt-' + txt;
    }
    return 'seg-' + (idx || 0);
  }

  function ensureSegIndicatorEl(pillEl) {
    if (!pillEl) return null;
    var children = pillEl.children;
    for (var i = 0; i < children.length; i += 1) {
      if (children[i].classList && children[i].classList.contains('ds-seg-indicator')) {
        return children[i];
      }
    }
    var ind = document.createElement('div');
    ind.className = 'ds-seg-indicator';
    ind.setAttribute('aria-hidden', 'true');
    pillEl.insertBefore(ind, pillEl.firstChild);
    return ind;
  }

  function measureSegPillIndicatorRect(pillEl) {
    if (!pillEl) return null;
    var indEl = null;
    var children = pillEl.children;
    for (var i = 0; i < children.length; i += 1) {
      if (children[i].classList && children[i].classList.contains('ds-seg-indicator')) {
        indEl = children[i];
        break;
      }
    }
    if (indEl && indEl.style.opacity === '1') {
      var pillRect = pillEl.getBoundingClientRect();
      var indRect = indEl.getBoundingClientRect();
      if (indRect.width > 0 && indRect.height > 0 && pillRect.width > 0) {
        return {
          x: indRect.left - pillRect.left - (pillEl.clientLeft || 0),
          y: indRect.top - pillRect.top - (pillEl.clientTop || 0),
          w: indRect.width,
          h: indRect.height,
        };
      }
    }
    var activeBtn = pillEl.querySelector('.ds-seg-btn.active, .ds-lg-seg-item.is-active');
    if (!activeBtn || !(activeBtn.offsetWidth > 0 && activeBtn.offsetHeight > 0)) return null;
    return {
      x: activeBtn.offsetLeft,
      y: activeBtn.offsetTop,
      w: activeBtn.offsetWidth,
      h: activeBtn.offsetHeight,
    };
  }

  function captureCurrentSegIndicatorRects(scopeRoot) {
    var rootEl = scopeRoot || document;
    var pills = rootEl.querySelectorAll('.ds-seg-pill');
    var map = {};
    for (var i = 0; i < pills.length; i += 1) {
      var rect = measureSegPillIndicatorRect(pills[i]);
      if (rect) map[segKeyOf(pills[i], i)] = rect;
    }
    return map;
  }

  function positionSingleSegIndicator(pillEl, prevRect, animate) {
    if (!pillEl) return;
    var ind = ensureSegIndicatorEl(pillEl);
    if (!ind) return;
    var activeBtn = pillEl.querySelector('.ds-seg-btn.active, .ds-lg-seg-item.is-active');
    if (!activeBtn) {
      ind.style.opacity = '0';
      pillEl.classList.remove('has-indicator');
      return;
    }
    var targetW = activeBtn.offsetWidth;
    var targetH = activeBtn.offsetHeight;
    var targetX = activeBtn.offsetLeft;
    var targetY = activeBtn.offsetTop;
    if (!(targetW > 0 && targetH > 0)) {
      ind.style.opacity = '0';
      pillEl.classList.remove('has-indicator');
      return;
    }
    var fromRect = prevRect;
    if (!fromRect && ind.style.opacity === '1') {
      fromRect = measureSegPillIndicatorRect(pillEl);
    }
    pillEl.classList.add('has-indicator');
    var moved = Boolean(
      fromRect &&
      fromRect.w > 0 &&
      fromRect.h > 0 &&
      (Math.abs(fromRect.x - targetX) > 0.75 ||
        Math.abs(fromRect.y - targetY) > 0.75 ||
        Math.abs(fromRect.w - targetW) > 0.75 ||
        Math.abs(fromRect.h - targetH) > 0.75)
    );
    var canGlide = Boolean(moved && (animate !== false) && shouldAnimateStudioMotion());
    if (!canGlide) {
      ind.classList.add('instant');
      ind.classList.remove('is-gliding');
      ind.style.width = targetW + 'px';
      ind.style.height = targetH + 'px';
      ind.style.transform = 'translate3d(' + targetX + 'px, ' + targetY + 'px, 0)';
      ind.style.opacity = '1';
      void ind.offsetWidth;
      ind.classList.remove('instant');
      return;
    }
    ind.classList.add('instant');
    ind.style.width = fromRect.w + 'px';
    ind.style.height = fromRect.h + 'px';
    ind.style.transform = 'translate3d(' + fromRect.x + 'px, ' + fromRect.y + 'px, 0)';
    ind.style.opacity = '1';
    void ind.offsetWidth;
    void window.getComputedStyle(ind).transform;
    ind.classList.remove('instant');
    void ind.offsetWidth;
    void window.getComputedStyle(ind).transform;
    ind.style.width = targetW + 'px';
    ind.style.height = targetH + 'px';
    ind.style.transform = 'translate3d(' + targetX + 'px, ' + targetY + 'px, 0)';
    markIndicatorGliding(ind, 225);
  }

  function syncAllSegIndicators(scopeRoot, prevMap, animate) {
    var rootEl = scopeRoot || document;
    var pills = rootEl.querySelectorAll('.ds-seg-pill');
    for (var i = 0; i < pills.length; i += 1) {
      var key = segKeyOf(pills[i], i);
      var prev = prevMap && prevMap[key] ? prevMap[key] : null;
      positionSingleSegIndicator(pills[i], prev, animate);
    }
  }

  function positionSidebarIndicator(animate) {
    var nav = document.getElementById('ds-apps-scroll');
    var ind = document.getElementById('ds-nav-indicator');
    if (!nav || !ind) return;
    var activeBtn = nav.querySelector('.ds-app-row.active');
    if (!activeBtn) {
      ind.style.opacity = '0';
      nav.classList.remove('has-indicator');
      return;
    }
    var w = activeBtn.offsetWidth;
    var h = activeBtn.offsetHeight;
    var x = activeBtn.offsetLeft;
    var y = activeBtn.offsetTop;
    if (!(w > 0 && h > 0)) {
      ind.style.opacity = '0';
      nav.classList.remove('has-indicator');
      return;
    }
    var prevTf = ind.style.transform || '';
    var nextTf = 'translate3d(' + x + 'px, ' + y + 'px, 0)';
    nav.classList.add('has-indicator');
    var shouldAnim = Boolean(animate && shouldAnimateStudioMotion());
    if (nav.scrollWidth > nav.clientWidth && window.getComputedStyle(nav).flexDirection === 'row') {
      var targetLeft = Math.max(0, Math.min(nav.scrollWidth - nav.clientWidth, x - (nav.clientWidth - w) / 2));
      if (shouldAnim && typeof nav.scrollTo === 'function') {
        try { nav.scrollTo({ left: targetLeft, behavior: 'smooth' }); } catch (_) { nav.scrollLeft = targetLeft; }
      } else {
        nav.scrollLeft = targetLeft;
      }
    }
    if (!shouldAnim) ind.classList.add('instant');
    ind.style.width = w + 'px';
    ind.style.height = h + 'px';
    ind.style.transform = nextTf;
    ind.style.opacity = '1';
    if (!shouldAnim) {
      ind.classList.remove('is-gliding');
      void ind.offsetWidth;
      ind.classList.remove('instant');
    } else if (prevTf && prevTf !== nextTf) {
      markIndicatorGliding(ind, 250);
    }
  }

  function captureCurrentTabIndicatorRect() {
    var tabsEl = document.getElementById('ds-tabs');
    if (!tabsEl) return null;
    var indEl = document.getElementById('ds-tab-indicator');
    if (indEl && indEl.style.opacity === '1') {
      var tabsRect = tabsEl.getBoundingClientRect();
      var indRect = indEl.getBoundingClientRect();
      if (indRect.width > 0 && indRect.height > 0 && tabsRect.width > 0) {
        return {
          x: indRect.left - tabsRect.left - (tabsEl.clientLeft || 0),
          y: indRect.top - tabsRect.top - (tabsEl.clientTop || 0),
          w: indRect.width,
          h: indRect.height,
        };
      }
    }
    var activeBtn = tabsEl.querySelector('.ds-tab.active');
    if (!activeBtn || !(activeBtn.offsetWidth > 0 && activeBtn.offsetHeight > 0)) return null;
    return {
      x: activeBtn.offsetLeft,
      y: activeBtn.offsetTop,
      w: activeBtn.offsetWidth,
      h: activeBtn.offsetHeight,
    };
  }

  function positionTabIndicator(animate, prevRect) {
    if (TAB_IND_RAF) {
      try { window.cancelAnimationFrame(TAB_IND_RAF); } catch (_) {}
      TAB_IND_RAF = 0;
    }
    var tabsEl = document.getElementById('ds-tabs');
    var ind = document.getElementById('ds-tab-indicator');
    if (!tabsEl || !ind) return;
    var activeBtn = tabsEl.querySelector('.ds-tab.active');
    if (!activeBtn) {
      ind.style.opacity = '0';
      tabsEl.classList.remove('has-indicator');
      return;
    }
    var targetW = activeBtn.offsetWidth;
    var targetH = activeBtn.offsetHeight;
    var targetX = activeBtn.offsetLeft;
    var targetY = activeBtn.offsetTop;
    if (!(targetW > 0 && targetH > 0)) {
      ind.style.opacity = '0';
      tabsEl.classList.remove('has-indicator');
      return;
    }
    tabsEl.classList.add('has-indicator');
    var moved = Boolean(
      prevRect &&
      prevRect.w > 0 &&
      prevRect.h > 0 &&
      (Math.abs(prevRect.x - targetX) > 1 ||
        Math.abs(prevRect.y - targetY) > 1 ||
        Math.abs(prevRect.w - targetW) > 1 ||
        Math.abs(prevRect.h - targetH) > 1)
    );
    var canGlide = Boolean((animate || moved) && prevRect && prevRect.w > 0 && prevRect.h > 0 && shouldAnimateStudioMotion());
    if (!canGlide) {
      ind.classList.add('instant');
      ind.classList.remove('is-gliding');
      ind.style.width = targetW + 'px';
      ind.style.height = targetH + 'px';
      ind.style.transform = 'translate3d(' + targetX + 'px, ' + targetY + 'px, 0)';
      ind.style.opacity = '1';
      void ind.offsetWidth;
      ind.classList.remove('instant');
      return;
    }
    ind.classList.add('instant');
    ind.style.width = prevRect.w + 'px';
    ind.style.height = prevRect.h + 'px';
    ind.style.transform = 'translate3d(' + prevRect.x + 'px, ' + prevRect.y + 'px, 0)';
    ind.style.opacity = '1';
    void window.getComputedStyle(ind).transform;
    ind.classList.remove('instant');
    void window.getComputedStyle(ind).transform;
    ind.style.width = targetW + 'px';
    ind.style.height = targetH + 'px';
    ind.style.transform = 'translate3d(' + targetX + 'px, ' + targetY + 'px, 0)';
    markIndicatorGliding(ind, 250);
  }

  function commitPostRenderMotion(scopeRoot, cfg, opts) {
    opts = opts || {};
    var tx = PENDING_STAGE_TRANSITION;
    PENDING_STAGE_TRANSITION = null;
    var motionOk = shouldAnimateStudioMotion(cfg);

    if (tx && motionOk && state.activeTab === 'home') {
      var newStage = document.getElementById('ds-stage-wrap');
      if (newStage) {
        if (tx.ghostEl) {
          var ghostEl = tx.ghostEl;
          if (tx.enterMode === 'codex-minimal') ghostEl.classList.add('is-codex-dissolve');
          newStage.appendChild(ghostEl);
          var removed = false;
          var removeGhost = function () {
            if (removed) return;
            removed = true;
            if (STAGE_GHOST_TIMER) {
              clearTimeout(STAGE_GHOST_TIMER);
              STAGE_GHOST_TIMER = 0;
            }
            if (ghostEl.parentNode) ghostEl.parentNode.removeChild(ghostEl);
          };
          ghostEl.addEventListener('transitionend', removeGhost, { once: true });
          STAGE_GHOST_RAF = window.requestAnimationFrame(function () {
            STAGE_GHOST_RAF = 0;
            if (!ghostEl.isConnected) return;
            ghostEl.classList.add('is-fading');
          });
          STAGE_GHOST_TIMER = setTimeout(removeGhost, 270);
        }
        if (tx.enterMode) {
          newStage.setAttribute('data-stage-enter', tx.enterMode);
          STAGE_ENTER_TIMER = setTimeout(function () {
            STAGE_ENTER_TIMER = 0;
            if (newStage.isConnected) newStage.removeAttribute('data-stage-enter');
          }, 320);
        }
      }
      if (tx.checkMode) {
        if (MODE_CHECK_TIMER) { clearTimeout(MODE_CHECK_TIMER); MODE_CHECK_TIMER = 0; }
        var activeModeCard = scopeRoot.querySelector('.ds-mode-card.active');
        if (activeModeCard) {
          activeModeCard.classList.add('ds-check-enter');
          MODE_CHECK_TIMER = setTimeout(function () {
            MODE_CHECK_TIMER = 0;
            if (activeModeCard.isConnected) activeModeCard.classList.remove('ds-check-enter');
          }, 240);
        }
      }
      if (tx.enterPanel) {
        if (PANEL_ENTER_TIMER) { clearTimeout(PANEL_ENTER_TIMER); PANEL_ENTER_TIMER = 0; }
        var modePanels = scopeRoot.querySelectorAll('#ds-optical-panel, #ds-codex-panel, #ds-rhine-panel, #ds-art-panel');
        for (var pi = 0; pi < modePanels.length; pi += 1) {
          modePanels[pi].classList.add('ds-panel-enter');
        }
        if (modePanels.length) {
          PANEL_ENTER_TIMER = setTimeout(function () {
            PANEL_ENTER_TIMER = 0;
            for (var pj = 0; pj < modePanels.length; pj += 1) {
              if (modePanels[pj].isConnected) modePanels[pj].classList.remove('ds-panel-enter');
            }
          }, 200);
        }
      }
    }

    if (opts.enterBody && HAS_RENDERED_ONCE && motionOk) {
      if (BODY_ENTER_TIMER) { clearTimeout(BODY_ENTER_TIMER); BODY_ENTER_TIMER = 0; }
      var bodyEl = scopeRoot.querySelector('.ds-body');
      var subPanels = scopeRoot.querySelectorAll('#ds-optical-panel, #ds-codex-panel, #ds-rhine-panel, #ds-art-panel');
      if (bodyEl) bodyEl.classList.add('ds-view-enter');
      for (var si = 0; si < subPanels.length; si += 1) {
        subPanels[si].classList.add('ds-panel-enter');
      }
      BODY_ENTER_TIMER = setTimeout(function () {
        BODY_ENTER_TIMER = 0;
        if (bodyEl && bodyEl.isConnected) bodyEl.classList.remove('ds-view-enter');
        for (var sj = 0; sj < subPanels.length; sj += 1) {
          if (subPanels[sj].isConnected) subPanels[sj].classList.remove('ds-panel-enter');
        }
      }, 200);
    }

    if (PENDING_APPLIED_PULSE_UNTIL > performance.now()) {
      applyStagePulseNow();
    }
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
    var prevTabRect = HAS_RENDERED_ONCE ? captureCurrentTabIndicatorRect() : null;
    var prevSegRects = HAS_RENDERED_ONCE ? captureCurrentSegIndicatorRects(mainEl) : null;
    var app = currentApp();
    var cfg = currentConfig();
    LAST_RHINE_SLOT_SIG = '';
    applyAmbientAccent(cfg);
    mainEl.innerHTML = renderMainInner(app, cfg);
    bindBodyScrollListener(mainEl);
    bindEvents(mainEl, true);
    mountLiveMicroWorkshopStages(mainEl, cfg);
    hydrateHomeMedia(mainEl);
    syncStudioArtStage();
    syncStudioOpticalStage();
    paintSharePosterCanvasIfOpen(app, cfg);
    renderToastOnly();
    positionTabIndicator(Boolean(opts.animateTab), prevTabRect);
    syncAllSegIndicators(mainEl, prevSegRects, HAS_RENDERED_ONCE);
    syncPostRenderSwitchGlide(mainEl);
    commitPostRenderMotion(mainEl, cfg, opts);
    if (opts.preserveScroll) {
      var nb = mainEl.querySelector('.ds-body');
      if (nb && prevBodyScroll) nb.scrollTop = prevBodyScroll;
    }
    HAS_RENDERED_ONCE = true;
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

    var visibleOtherApps = state.showUninstalled
      ? otherApps
      : otherApps.filter(function (a) { return a.id === app.id; });
    var hiddenOtherCount = Math.max(0, otherApps.length - visibleOtherApps.length);
    var appListHtml = '<div class="ds-nav-hover" id="ds-nav-hover"></div>' +
      '<div class="ds-nav-indicator" id="ds-nav-indicator"></div>' +
      installedApps.map(function (a) { return renderAppRow(a, app.id); }).join('') +
      visibleOtherApps.map(function (a) { return renderAppRow(a, app.id); }).join('');

    if (otherApps.length > 0) {
      appListHtml += '<button type="button" class="ds-uninstalled-toggle" data-action="toggle-uninstalled" title="' + (state.showUninstalled ? '收起未安装软件' : ('展开其余 ' + hiddenOtherCount + ' 款未安装软件')) + '">' +
        (state.showUninstalled ? '收起' : ('+' + hiddenOtherCount)) +
      '</button>';
    }

    root.innerHTML =
      '<div class="ds-shell">' +
        '<aside class="ds-sidebar">' +
          '<div class="ds-brand">' + brandIconHtml +
            '<div class="ds-brand-text"><div class="ds-brand-title">梦境换肤 <span class="ds-ver-badge">v' + esc(state.version) + '</span></div><div class="ds-brand-sub">DreamSkin Prism</div></div>' +
          '</div>' +
          '<div class="ds-apps-scroll" id="ds-apps-scroll">' + appListHtml + '</div>' +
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
    syncStudioArtStage();
    syncStudioOpticalStage();
    paintSharePosterCanvasIfOpen(app, cfg);
    renderToastOnly();
    positionSidebarIndicator(false);
    positionTabIndicator(false);
    syncAllSegIndicators(root, null, false);
    commitPostRenderMotion(root, cfg, opts);
    HAS_RENDERED_ONCE = true;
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
    var changed = el.classList.contains('active') !== on;
    if (changed) el.classList.toggle('active', on);
    if (el.getAttribute('aria-pressed') !== nextStr) el.setAttribute('aria-pressed', nextStr);
    if (changed && on && el.classList.contains('ds-seg-btn')) {
      var pill = el.closest('.ds-seg-pill');
      if (pill) positionSingleSegIndicator(pill, null, true);
    }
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
      var modeBtn = modeBtns[mi];
      var isModeAct = (cfg.skinMode || 'hybrid') === modeBtn.getAttribute('data-skin-mode');
      var wasModeAct = modeBtn.classList.contains('active');
      setBtnActiveState(modeBtn, isModeAct);
      if (isModeAct !== wasModeAct) {
        var headEl = modeBtn.querySelector('.ds-mode-card-head');
        var existingTag = headEl ? headEl.querySelector('.ds-mode-active-tag') : null;
        if (isModeAct && headEl && !existingTag) {
          var tagSpan = document.createElement('span');
          tagSpan.className = 'ds-mode-active-tag';
          tagSpan.innerHTML = studioIcon('check');
          headEl.appendChild(tagSpan);
          if (shouldAnimateStudioMotion(cfg)) {
            modeBtn.classList.add('ds-check-enter');
            (function (el) {
              setTimeout(function () { if (el.isConnected) el.classList.remove('ds-check-enter'); }, 240);
            })(modeBtn);
          }
        } else if (!isModeAct && existingTag && existingTag.parentNode) {
          existingTag.parentNode.removeChild(existingTag);
          modeBtn.classList.remove('ds-check-enter');
        }
      }
    }
    var sceneBtns = document.querySelectorAll('[data-scene-preset]');
    for (var sci = 0; sci < sceneBtns.length; sci++) {
      setBtnActiveState(sceneBtns[sci], (cfg.preset || 'islands') === sceneBtns[sci].getAttribute('data-scene-preset'));
    }
    var schemeBtns = document.querySelectorAll('[data-scheme]');
    for (var i = 0; i < schemeBtns.length; i++) {
      setBtnActiveState(schemeBtns[i], (cfg.colorScheme || 'prism-default') === schemeBtns[i].getAttribute('data-scheme'));
    }
    var activeSchemeNameEl = document.getElementById('ds-active-scheme-name');
    if (activeSchemeNameEl) {
      var nextSchemeTxt = '· ' + sch.name;
      if (activeSchemeNameEl.textContent !== nextSchemeTxt) activeSchemeNameEl.textContent = nextSchemeTxt;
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
    var rhChecks = document.querySelectorAll('[data-rhine-check]');
    for (var rci = 0; rci < rhChecks.length; rci++) {
      var rk = rhChecks[rci].getAttribute('data-rhine-check');
      var wantRhChk = (rk === 'uiDetails' || rk === 'clickReticle') ? (rh[rk] !== false) : Boolean(rh[rk]);
      if (rhChecks[rci].checked !== wantRhChk) rhChecks[rci].checked = wantRhChk;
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
      if (!isRhineActive || rh.clickReticle === false || cfg.motionTier === 'off') {
        var strayReticles = stageEl.querySelectorAll('.ds-rhine-click-reticle');
        for (var sri = 0; sri < strayReticles.length; sri++) {
          if (strayReticles[sri].parentNode) strayReticles[sri].parentNode.removeChild(strayReticles[sri]);
        }
      }

      var mockWin = document.getElementById('ds-mock-window');
      if (mockWin && mockWin.classList.contains('light-preview') !== isLight) mockWin.classList.toggle('light-preview', isLight);

      var titleEl = document.getElementById('ds-preview-title');
      var artCfgNow = getEffectiveArtScene(cfg);
      var isArtNow = Boolean(artCfgNow.enabled) && !isRhineActive;
      var artMetaNow = isArtNow ? findArtThemeMeta(artCfgNow.themeId) : null;
      var compNow = resolveUiComposition(cfg);
      var hasWallNow = Boolean(compNow.effective.wallpaperLayer);
      var isOpticalNow = (cfg.skinMode === 'optical') && !hasWallNow && !isRhineActive && !isArtNow;
      var isCodexNow = (cfg.skinMode === 'codex-minimal') && !hasWallNow && !isRhineActive && !isArtNow;
      var isHybridNow = (cfg.skinMode === 'hybrid') && !isRhineActive && !isArtNow;
      var previewControlsEl = document.getElementById('ds-preview-controls');
      if (previewControlsEl) previewControlsEl.hidden = !hasWallNow;
      var heroGridEl = document.getElementById('ds-hero-grid');
      if (heroGridEl) heroGridEl.classList.toggle('no-wall-controls', !hasWallNow);

      if (stageEl.classList.contains('optical-only') !== !hasWallNow) stageEl.classList.toggle('optical-only', !hasWallNow);
      if (stageEl.classList.contains('art-active') !== isArtNow) stageEl.classList.toggle('art-active', isArtNow);
      if (stageEl.classList.contains('art-light') !== (isArtNow && isLight)) stageEl.classList.toggle('art-light', isArtNow && isLight);
      if (stageEl.classList.contains('art-dark') !== (isArtNow && !isLight)) stageEl.classList.toggle('art-dark', isArtNow && !isLight);
      if (stageEl.classList.contains('optical-stage') !== isOpticalNow) stageEl.classList.toggle('optical-stage', isOpticalNow);
      var wantOptLight = (isOpticalNow || isCodexNow) && isLight;
      var wantOptDark = (isOpticalNow || isCodexNow) && !isLight;
      if (stageEl.classList.contains('optical-light') !== wantOptLight) stageEl.classList.toggle('optical-light', wantOptLight);
      if (stageEl.classList.contains('optical-dark') !== wantOptDark) stageEl.classList.toggle('optical-dark', wantOptDark);
      if (stageEl.classList.contains('codex-stage') !== isCodexNow) stageEl.classList.toggle('codex-stage', isCodexNow);
      if (stageEl.classList.contains('codex-light') !== (isCodexNow && isLight)) stageEl.classList.toggle('codex-light', isCodexNow && isLight);
      if (stageEl.classList.contains('codex-dark') !== (isCodexNow && !isLight)) stageEl.classList.toggle('codex-dark', isCodexNow && !isLight);
      if (stageEl.classList.contains('hybrid-stage') !== isHybridNow) stageEl.classList.toggle('hybrid-stage', isHybridNow);
      var codexPolNow = cfg.themeMode === 'light'
        ? 'light'
        : (cfg.themeMode === 'dark' ? 'dark' : (cfg.colorScheme === 'codex-pure-white' ? 'light' : 'auto'));
      var codexPolBtns = document.querySelectorAll('[data-codex-polarity]');
      for (var cpi = 0; cpi < codexPolBtns.length; cpi++) {
        setBtnActiveState(codexPolBtns[cpi], codexPolBtns[cpi].getAttribute('data-codex-polarity') === codexPolNow);
      }
      var codexQuickBtn = document.getElementById('ds-codex-quick-toggle');
      if (codexQuickBtn) {
        var nextQuickTxt = isLight ? '切到中性炭灰' : '切到纯白昼间';
        if (codexQuickBtn.textContent !== nextQuickTxt) codexQuickBtn.textContent = nextQuickTxt;
      }
      var artPolBtns = document.querySelectorAll('[data-art-polarity]');
      for (var apli = 0; apli < artPolBtns.length; apli++) {
        var apv = artPolBtns[apli].getAttribute('data-art-polarity');
        setBtnActiveState(artPolBtns[apli], (apv === 'light' && isLight) || (apv === 'dark' && !isLight));
      }
      var optPresetBtns = document.querySelectorAll('[data-optical-preset]');
      for (var opi = 0; opi < optPresetBtns.length; opi++) {
        var opId = optPresetBtns[opi].getAttribute('data-optical-preset');
        var matchedOpt = false;
        for (var optk = 0; optk < OBSIDIAN_PRESET_THEMES.length; optk++) {
          var ot = OBSIDIAN_PRESET_THEMES[optk];
          if (ot.id === opId) {
            matchedOpt = (cfg.colorScheme || 'prism-default') === ot.scheme && (ot.themeMode === 'light') === isLight;
            break;
          }
        }
        setBtnActiveState(optPresetBtns[opi], matchedOpt);
      }
      stageEl.classList.remove('art-backdrop-off', 'art-backdrop-blur', 'art-backdrop-edge', 'art-backdrop-immersed');
      if (isArtNow) {
        stageEl.classList.add('art-backdrop-' + (artCfgNow.chatBackdrop || 'edge'));
        if (artMetaNow && artMetaNow.stageFallback) {
          stageEl.style.setProperty('--ds-art-fallback', isLight ? artMetaNow.stageFallback.light : artMetaNow.stageFallback.dark);
        }
      } else {
        stageEl.style.removeProperty('--ds-art-fallback');
      }
      var wantOpticalRim = isOpticalNow || isHybridNow;
      var wantFacetOn = wantOpticalRim && compNow.effective.opticalFacet !== false;
      if (wantOpticalRim) {
        stageEl.style.setProperty('--ds-optical-rim', resolveOpticalRimHex(cfg, sch));
        stageEl.style.setProperty('--ds-optical-rim-grad', resolveOpticalRimGradient(cfg));
        var wantWarm = isOpticalNow && (cfg.colorScheme === 'warm-carbon' || cfg.colorScheme === 'warm-alabaster' || cfg.colorScheme === 'gruvbox');
        stageEl.classList.toggle('optical-warm', wantWarm);
        stageEl.classList.toggle('optical-facet-on', wantFacetOn);
        var perchEl = document.getElementById('ds-mock-mascot-perch');
        if (perchEl) perchEl.innerHTML = compNow.effective.pixelCompanion ? renderPixelMascotSpritesHtml(cfg) : '';
      } else {
        stageEl.style.removeProperty('--ds-optical-rim');
        stageEl.style.removeProperty('--ds-optical-rim-grad');
        stageEl.classList.remove('optical-warm', 'optical-facet-on');
      }

      var artThemeBtns = document.querySelectorAll('[data-art-theme]');
      for (var ati = 0; ati < artThemeBtns.length; ati++) {
        setBtnActiveState(artThemeBtns[ati], artCfgNow.themeId === artThemeBtns[ati].getAttribute('data-art-theme'));
      }
      var artPropBtns = document.querySelectorAll('[data-art-prop]');
      for (var api = 0; api < artPropBtns.length; api++) {
        var ap = artPropBtns[api].getAttribute('data-art-prop');
        var av = artPropBtns[api].getAttribute('data-art-val');
        setBtnActiveState(artPropBtns[api], String(artCfgNow[ap] || '') === String(av || ''));
      }
      var artLbl = document.getElementById('ds-art-enabled-label');
      var nextArtLbl = artCfgNow.enabled ? '已启用' : '已关闭';
      if (artLbl && artLbl.textContent !== nextArtLbl) artLbl.textContent = nextArtLbl;
      syncStudioArtStage();
      syncStudioOpticalStage();

      var nextTitle = isArtNow
        ? (app.name + ' · ' + (artMetaNow ? artMetaNow.name : '艺术画境'))
        : isRhineActive
          ? (app.name + ' · RHINE LAB')
          : isOpticalNow
            ? (app.name + ' · 黑曜光学')
            : isCodexNow
              ? (app.name + ' · Codex 极简纯净')
              : isHybridNow
                ? (app.name + ' · 自由混搭')
                : (app.name + ' · 梦境壁纸');
      if (titleEl && titleEl.textContent !== nextTitle) titleEl.textContent = nextTitle;

      var badgeEl = document.getElementById('ds-preview-mode-badge');
      if (badgeEl) {
        var blurPx = cfg.glassSurfaces === false ? 0 : Math.max(0, Math.min(24, Math.round(Number(cfg.glassBlur != null ? cfg.glassBlur : 8))));
        var enabledCnt = Object.keys(compNow.effective || {}).filter(function (k) { return compNow.effective[k]; }).length;
        var nextBadge = isArtNow
          ? ('画境 · ' + artBackdropLabel(artCfgNow.chatBackdrop))
          : isRhineActive
            ? ('莱茵 · ' + (rh.chatBackground || 'grid'))
            : isOpticalNow
              ? ('黑曜光学 · ' + rimToneLabel(cfg.rimTone))
              : isCodexNow
                ? (isLight ? '纯白昼间 · 0px 零模糊' : '中性炭灰 · 0px 零模糊')
                : isHybridNow
                  ? ('混搭 · 已开 ' + enabledCnt + ' 项')
                  : (blurPx === 0 ? '0px 原画超清' : ('毛玻璃 ' + blurPx + 'px'));
        if (badgeEl.textContent !== nextBadge) badgeEl.textContent = nextBadge;
      }

      var wallNameEl = document.getElementById('ds-stage-wall-name');
      if (wallNameEl) {
        var nextWallName = isArtNow && artMetaNow
          ? (artMetaNow.name + ' · ' + ((artMetaNow.sceneSubtitle && (isLight ? artMetaNow.sceneSubtitle.light : artMetaNow.sceneSubtitle.dark)) || artMetaNow.subtitle || ''))
          : isOpticalNow
            ? (sch.name + ' · ' + rimToneLabel(cfg.rimTone))
            : isCodexNow
              ? (isLight ? '极净纯白 #FFFFFF · 10px 胶囊' : '中性炭灰 #181818 · 零色偏')
              : isRhineActive
                ? ((rh.identity || 'RHINE LAB') + ' · ' + (rh.chatBackground || 'grid'))
                : null;
        if (nextWallName !== null && wallNameEl.textContent !== nextWallName) {
          wallNameEl.textContent = nextWallName;
          wallNameEl.setAttribute('title', nextWallName);
        }
      }

      var blurPxNow = cfg.glassSurfaces === false ? 0 : Math.max(0, Math.min(24, Math.round(Number(cfg.glassBlur != null ? cfg.glassBlur : 8))));
      var bfNow = blurPxNow > 0 ? ('blur(' + blurPxNow + 'px) saturate(1.32)') : 'none';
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
      if (pBar) {
        if (pBar.style.background !== barBg) pBar.style.background = barBg;
        if (pBar.style.backdropFilter !== bfNow) { pBar.style.backdropFilter = bfNow; pBar.style.webkitBackdropFilter = bfNow; }
      }
      if (pSide) {
        if (pSide.style.background !== sideBg) pSide.style.background = sideBg;
        if (pSide.style.backdropFilter !== bfNow) { pSide.style.backdropFilter = bfNow; pSide.style.webkitBackdropFilter = bfNow; }
      }
      if (pPane) {
        if (pPane.style.background !== paneBg) pPane.style.background = paneBg;
        if (pPane.style.backdropFilter !== bfNow) { pPane.style.backdropFilter = bfNow; pPane.style.webkitBackdropFilter = bfNow; }
      }
      syncStageExpertInPlace();
    }
    paintSharePosterCanvasIfOpen(app, cfg);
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
            if (!isApplyFail && fb && fb.kind === 'applied' && state.selectedAppId === targetAppId) {
              triggerStageAppliedPulse();
            }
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
          var revertedComp = resolveUiComposition(revertedCfg);
          var shouldShowRhine = Boolean(revertedCfg && (revertedCfg.skinMode === 'rhine-lab' || revertedRh.enabled));
          var hasRhineDom = Boolean(document.getElementById('ds-rhine-panel'));
          var shouldShowWallTools = Boolean(revertedComp.effective.wallpaperLayer);
          var hasWallToolsDom = Boolean(document.getElementById('ds-color-tools'));
          if (shouldShowRhine !== hasRhineDom || shouldShowWallTools !== hasWallToolsDom) {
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
          if (!isApplyFail && fb && fb.kind === 'applied') {
            triggerStageAppliedPulse();
          }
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
    return apiJson('/api/gallery?limit=18&q=' + encodeURIComponent(state.searchQuery.trim())).then(function (data) {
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

  function bindHakimiPanelEvents(container) {
    if (!container) return;
    container.querySelectorAll('[data-hakimi-check]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var key = cb.getAttribute('data-hakimi-check');
        if (!key) return;
        var hkPatch = {};
        hkPatch[key] = Boolean(cb.checked);
        if (key === 'enabled' && cb.checked) {
          state.hakimiOpen = true;
          ensureHakimiDataLoaded(false);
        }
        patchCurrentAppConfig({ hakimi: hkPatch }, true, { skipRender: true, coalesceMs: 50 });
        var badge = document.getElementById('ds-hakimi-summary-status');
        if (badge) {
          var hkNow = getEffectiveHakimi(currentConfig());
          badge.textContent = hkNow.enabled ? ('已启用 · ' + hakimiMaterialName(hkNow.material)) : '未启用';
        }
      });
    });

    container.querySelectorAll('[data-hakimi-select]').forEach(function (sel) {
      sel.addEventListener('change', function () {
        var key = sel.getAttribute('data-hakimi-select');
        if (!key) return;
        var val = sel.value;
        var hkPatch = {};
        hkPatch[key] = val;
        patchCurrentAppConfig({ hakimi: hkPatch }, true, { skipRender: true, coalesceMs: 50 });
        if (key === 'petLocale') {
          refreshHakimiLunarForLocale(val);
        }
      });
    });

    container.querySelectorAll('[data-hakimi-prop]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var prop = btn.getAttribute('data-hakimi-prop');
        var val = btn.getAttribute('data-hakimi-val');
        if (!prop) return;
        var hkPatch = {};
        hkPatch[prop] = val;
        patchCurrentAppConfig({ hakimi: hkPatch }, true, { skipRender: true, coalesceMs: 50 });
        container.querySelectorAll('[data-hakimi-prop="' + prop + '"]').forEach(function (other) {
          setBtnActiveState(other, other === btn);
        });
        if (prop === 'material') {
          var badge = document.getElementById('ds-hakimi-summary-status');
          if (badge) {
            var hkNow = getEffectiveHakimi(currentConfig());
            badge.textContent = hkNow.enabled ? ('已启用 · ' + hakimiMaterialName(val)) : '未启用';
          }
        }
      });
    });

    container.querySelectorAll('[data-hakimi-num]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var prop = btn.getAttribute('data-hakimi-num');
        var numVal = Number(btn.getAttribute('data-hakimi-val'));
        if (!prop || !Number.isFinite(numVal)) return;
        var hkPatch = {};
        hkPatch[prop] = numVal;
        patchCurrentAppConfig({ hakimi: hkPatch }, true, { skipRender: true, coalesceMs: 50 });
        container.querySelectorAll('[data-hakimi-num="' + prop + '"]').forEach(function (other) {
          setBtnActiveState(other, other === btn);
        });
      });
    });

    container.querySelectorAll('[data-hakimi-dl]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (state.hakimiBusyAction) return;
        var gid = btn.getAttribute('data-hakimi-dl');
        var scope = btn.getAttribute('data-hakimi-scope') || 'image';
        if (!gid) return;
        var label = scope === 'video' ? '4K 动态壁纸' : '2K 静态壁纸';
        state.hakimiBusyAction = 'dl:' + gid + ':' + scope;
        state.hakimiProgressText = '正在按需下载 ' + label + '…';
        refreshHakimiPanelInPlace();
        apiJson('/api/hakimi/gallery/download', { method: 'POST', body: { id: gid, scope: scope } }).then(function (res) {
          state.hakimiBusyAction = '';
          state.hakimiProgressText = '';
          if (res && res.gallery) state.hakimiGallery = Object.assign({ ok: true }, res.gallery);
          showToast(label + ' 下载完成');
          refreshHakimiPanelInPlace();
        }).catch(function (err) {
          state.hakimiBusyAction = '';
          state.hakimiProgressText = '';
          showToast((err && err.message) || (label + '下载失败'));
          refreshHakimiPanelInPlace();
        });
      });
    });

    container.querySelectorAll('[data-hakimi-activate]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (state.hakimiBusyAction) return;
        var gid = btn.getAttribute('data-hakimi-activate');
        if (!gid) return;
        state.hakimiBusyAction = 'act:' + gid;
        state.hakimiProgressText = '正在启用壁纸并同步配置…';
        refreshHakimiPanelInPlace();
        apiJson('/api/hakimi/gallery/activate', {
          method: 'POST',
          body: { id: gid, variant: 'auto', appId: state.selectedAppId },
        }).then(function (res) {
          state.hakimiBusyAction = '';
          state.hakimiProgressText = '';
          if (res && res.ok === false) {
            showToast(res.error || '启用壁纸失败');
            refreshHakimiPanelInPlace();
            return;
          }
          showToast('已启用哈基米壁纸');
          return loadState().then(function () {
            return applyAppNow(state.selectedAppId, { force: false });
          });
        }).catch(function (err) {
          state.hakimiBusyAction = '';
          state.hakimiProgressText = '';
          showToast((err && err.message) || '启用壁纸失败');
          refreshHakimiPanelInPlace();
        });
      });
    });

    var splashBtn = container.querySelector('[data-action="hakimi-play-splash"]');
    if (splashBtn) {
      splashBtn.addEventListener('click', function () {
        loadAndPlayHakimiSplash(currentConfig());
      });
    }

    var packBtn = container.querySelector('[data-action="hakimi-pack106-dl"]');
    if (packBtn) {
      packBtn.addEventListener('click', function () {
        if (state.hakimiBusyAction) return;
        state.hakimiBusyAction = 'pack106';
        state.hakimiProgressText = '正在下载并解压 106 动作扩展包 (101 MB)，请稍候…';
        refreshHakimiPanelInPlace();
        apiJson('/api/hakimi/pack106/download', { method: 'POST', body: {} }).then(function (res) {
          state.hakimiBusyAction = '';
          state.hakimiProgressText = '';
          if (res && res.ok !== false) state.hakimiPack106 = res;
          showToast('106 动作扩展包已就绪');
          refreshHakimiPanelInPlace();
        }).catch(function (err) {
          state.hakimiBusyAction = '';
          state.hakimiProgressText = '';
          showToast((err && err.message) || '106 动作扩展包下载失败');
          refreshHakimiPanelInPlace();
        });
      });
    }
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
    ensureRangeLensesInScope(root);
    syncBusyActionButtons(root);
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
          renderMainOnly({ enterBody: true });
          loadShortcutStatus();
          loadDshPluginStatus();
        });
      });
    }

    root.querySelectorAll('[data-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var nextTab = btn.getAttribute('data-tab');
        if (nextTab === state.activeTab) return;
        cleanupStageGhostAndArrival();
        state.activeTab = nextTab;
        renderMainOnly({ animateTab: true, enterBody: true });
        var currentTab = document.querySelector('.ds-tab.active');
        if (currentTab) currentTab.focus({ preventScroll: true });
        if (nextTab === 'analytics' && !state.analyticsData) loadAnalytics();
        if (nextTab === 'apps') {
          if (!state.updaterStatus) loadUpdaterStatus();
          loadAppsRadar(true);
        }
      });
    });

    root.querySelectorAll('[data-stage-scene]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchStageSceneInPlace(btn.getAttribute('data-stage-scene') || 'chat');
      });
    });

    root.querySelectorAll('[data-autopilot-check]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var k = cb.getAttribute('data-autopilot-check');
        if (!k) return;
        var p = {};
        p[k] = cb.checked;
        patchCurrentAppConfig({ autopilot: p }, true, { skipRender: true, coalesceMs: 55 });
        schedulePartialAppearanceUpdate();
      });
    });

    root.querySelectorAll('[data-harmony-check]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var k = cb.getAttribute('data-harmony-check');
        if (!k) return;
        var p = {};
        p[k] = cb.checked;
        patchCurrentAppConfig({ codeHarmony: p }, true, { skipRender: true, coalesceMs: 55 });
        schedulePartialAppearanceUpdate();
      });
    });

    root.querySelectorAll('input[data-harmony-range="strength"]').forEach(function (inp) {
      var hRaf = 0;
      var pendingPct = Number(inp.value);
      var lastCommitted = Number((Number(inp.value) / 100).toFixed(2));
      var isDragging = false;
      var hasPending = false;
      function flushHarmonyRange() {
        hRaf = 0;
        var pct = Math.max(0, Math.min(100, Math.round(pendingPct)));
        inp.style.setProperty('--pct', pct + '%');
        var lbl = document.getElementById('val-harmony-strength');
        if (lbl) lbl.textContent = pct + '%';
        var strengthNum = Number((pct / 100).toFixed(2));
        applyOptimisticEntry(state.selectedAppId, { codeHarmony: { strength: strengthNum } });
        syncStageExpertInPlace({ skipRangeSync: true });
      }
      function finishHarmonyDrag(forceCommit) {
        if (hRaf) {
          try { cancelAnimationFrame(hRaf); } catch (_) {}
          flushHarmonyRange();
        }
        var pct = Math.max(0, Math.min(100, Math.round(Number(inp.value))));
        var finalStrength = Number((pct / 100).toFixed(2));
        var wasActive = isDragging || hasPending;
        isDragging = false;
        hasPending = false;
        if ((forceCommit || wasActive) && finalStrength !== lastCommitted) {
          lastCommitted = finalStrength;
          patchCurrentAppConfig({ codeHarmony: { strength: finalStrength } }, true, { skipRender: true, coalesceMs: 55 });
          schedulePartialAppearanceUpdate();
        }
      }
      inp.addEventListener('pointerdown', function () { isDragging = true; });
      inp.addEventListener('input', function () {
        pendingPct = Number(inp.value);
        hasPending = true;
        if (!hRaf) hRaf = requestAnimationFrame(flushHarmonyRange);
      });
      inp.addEventListener('pointerup', function () { finishHarmonyDrag(true); });
      inp.addEventListener('pointercancel', function () { finishHarmonyDrag(false); });
      inp.addEventListener('blur', function () { finishHarmonyDrag(false); });
      inp.addEventListener('change', function () { finishHarmonyDrag(true); });
    });

    function loadForgeImageFile(file) {
      if (!file) return;
      var okType = /^image\/(png|jpeg|jpg|webp|bmp)$/i.test(String(file.type || '')) || /\.(png|jpe?g|webp|bmp)$/i.test(String(file.name || ''));
      if (!okType) {
        showToast('仅支持 PNG / JPG / WebP / BMP 参考图片');
        return;
      }
      if (file.size > 8 * 1024 * 1024) {
        showToast('参考图片不能超过 8MB');
        return;
      }
      var reader = new FileReader();
      reader.onload = function () {
        var uri = String(reader.result || '');
        if (uri.indexOf('data:image/') !== 0) {
          showToast('读取参考图片失败');
          return;
        }
        state.forgeImageDataUri = uri;
        state.forgeImageName = file.name || 'reference.png';
        renderMainOnly({ preserveScroll: true });
        var forgeInp = document.getElementById('ds-art-forge-prompt');
        if (forgeInp) forgeInp.focus({ preventScroll: true });
      };
      reader.onerror = function () { showToast('读取参考图片失败'); };
      reader.readAsDataURL(file);
    }

    var forgePromptEl = root.querySelector('#ds-art-forge-prompt');
    if (forgePromptEl) {
      var forgeComposing = false;
      forgePromptEl.addEventListener('compositionstart', function () { forgeComposing = true; });
      forgePromptEl.addEventListener('compositionend', function () {
        forgeComposing = false;
        state.forgePrompt = forgePromptEl.value;
      });
      forgePromptEl.addEventListener('input', function () {
        state.forgePrompt = forgePromptEl.value;
      });
      forgePromptEl.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' && !forgeComposing && !ev.isComposing) {
          ev.preventDefault();
          var forgeBtn = document.getElementById('ds-art-forge-btn');
          if (forgeBtn) forgeBtn.click();
        }
      });
    }

    var forgeFileInp = root.querySelector('#ds-art-forge-file');
    if (forgeFileInp) {
      forgeFileInp.addEventListener('change', function () {
        var f = forgeFileInp.files && forgeFileInp.files[0];
        forgeFileInp.value = '';
        if (f) loadForgeImageFile(f);
      });
    }

    var forgeBarEl = root.querySelector('#ds-art-forge-bar');
    if (forgeBarEl) {
      forgeBarEl.addEventListener('dragover', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        forgeBarEl.classList.add('is-dragover');
      });
      forgeBarEl.addEventListener('dragleave', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        if (!forgeBarEl.contains(ev.relatedTarget)) forgeBarEl.classList.remove('is-dragover');
      });
      forgeBarEl.addEventListener('drop', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        forgeBarEl.classList.remove('is-dragover');
        var f = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
        if (f) loadForgeImageFile(f);
      });
    }

    function importSharePngFile(file) {
      if (!file) return;
      file.arrayBuffer().then(function (ab) {
        var bytes = new Uint8Array(ab);
        if (EXPERT && typeof EXPERT.extractShareCodeFromPng === 'function') {
          var extracted = EXPERT.extractShareCodeFromPng(bytes);
          if (!extracted || !extracted.ok) {
            state.shareImportFeedback = (extracted && extracted.error) || '该 PNG 图片中未包含 DreamSkin Prism v5 配置配方';
            state.shareImportError = true;
            renderMainOnly({ preserveScroll: true });
            return;
          }
          applyImportedShareRecipe(extracted.recipe, ' PNG 海报配方');
          return;
        }
        state.shareImportFeedback = '内联 PNG 提取运行时未就绪';
        state.shareImportError = true;
        renderMainOnly({ preserveScroll: true });
      }).catch(function (err) {
        state.shareImportFeedback = (err && err.message) || '读取 PNG 海报失败';
        state.shareImportError = true;
        renderMainOnly({ preserveScroll: true });
      });
    }

    var shareBackdropEl = root.querySelector('#ds-share-sheet-backdrop');
    if (shareBackdropEl) {
      shareBackdropEl.addEventListener('click', function (ev) {
        if (ev.target === shareBackdropEl) closeShareSheetAndRestoreFocus();
      });
    }

    var shareImportInp = root.querySelector('#ds-share-import-input');
    if (shareImportInp) {
      shareImportInp.addEventListener('input', function () {
        state.shareImportText = shareImportInp.value;
      });
      shareImportInp.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' && !ev.isComposing) {
          ev.preventDefault();
          var applyCodeBtn = root.querySelector('[data-action="apply-share-code"]');
          if (applyCodeBtn) applyCodeBtn.click();
        }
      });
    }

    var sharePngInp = root.querySelector('#ds-share-png-input');
    if (sharePngInp) {
      sharePngInp.addEventListener('change', function () {
        var f = sharePngInp.files && sharePngInp.files[0];
        sharePngInp.value = '';
        if (f) importSharePngFile(f);
      });
    }

    var shareDropEl = root.querySelector('#ds-share-png-dropzone');
    if (shareDropEl) {
      shareDropEl.addEventListener('dragover', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        shareDropEl.classList.add('is-dragover');
      });
      shareDropEl.addEventListener('dragleave', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        if (!shareDropEl.contains(ev.relatedTarget)) shareDropEl.classList.remove('is-dragover');
      });
      shareDropEl.addEventListener('drop', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        shareDropEl.classList.remove('is-dragover');
        var f = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
        if (f) importSharePngFile(f);
      });
      shareDropEl.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          shareDropEl.click();
        }
      });
    }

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
        var prevMode = cur.skinMode || 'hybrid';
        var prevRh = Boolean(getEffectiveRhine(cur).enabled);
        var prevArt = Boolean(getEffectiveArtScene(cur).enabled);
        var isModeChanged = (prevMode !== mode) || (prevRh !== (mode === 'rhine-lab')) || (prevArt !== (mode === 'art-canvas'));
        if (isModeChanged) {
          queueStageTransition({ enterMode: mode, enterPanel: true, checkMode: mode });
        }
        var isCurLight = resolveStudioIsLight(cur);
        var presetMods = MODE_PRESET_MODULES[mode] || MODE_PRESET_MODULES.hybrid;
        var patch = { skinMode: mode, modules: Object.assign({}, presetMods) };
        var isModeLockedScheme = (
          cur.colorScheme === 'rhine-warm' ||
          cur.colorScheme === 'rhine-dark' ||
          cur.colorScheme === 'codex' ||
          cur.colorScheme === 'codex-pure-white'
        );
        if (mode === 'optical') {
          patch.colorScheme = 'prism-default';
          patch.themeMode = 'dark';
          patch.codexNativeGeometry = false;
          patch.glassSurfaces = false;
          patch.rhine = { enabled: false };
          patch.artScene = { enabled: false };
        } else if (mode === 'codex-minimal') {
          patch.colorScheme = isCurLight ? 'codex-pure-white' : 'codex';
          patch.themeMode = isCurLight ? 'light' : 'dark';
          patch.codexNativeGeometry = true;
          patch.glassSurfaces = false;
          patch.rhine = { enabled: false };
          patch.artScene = { enabled: false };
        } else if (mode === 'wallpaper') {
          patch.glassSurfaces = true;
          if (!(Number(cur.glassBlur) > 0)) patch.glassBlur = 8;
          patch.codexNativeGeometry = false;
          patch.rhine = { enabled: false };
          patch.artScene = { enabled: false };
          if (isModeLockedScheme) {
            patch.colorScheme = isCurLight ? 'daylight-crystal' : 'prism-default';
            if (isCurLight && cur.themeMode === 'auto') patch.themeMode = 'light';
            else if (!isCurLight && cur.themeMode === 'light') patch.themeMode = 'dark';
          }
        } else if (mode === 'hybrid') {
          patch.glassSurfaces = true;
          if (!(Number(cur.glassBlur) > 0)) patch.glassBlur = 8;
          patch.codexNativeGeometry = false;
          patch.rhine = { enabled: false };
          patch.artScene = { enabled: false };
          if (isModeLockedScheme) {
            patch.colorScheme = 'prism-default';
            if (cur.themeMode === 'light') patch.themeMode = 'dark';
          }
        } else if (mode === 'rhine-lab') {
          patch.glassSurfaces = false;
          patch.codexNativeGeometry = false;
          if (cur.colorScheme !== 'rhine-warm' && cur.colorScheme !== 'rhine-dark') {
            patch.colorScheme = 'rhine-warm';
          }
          patch.themeMode = 'auto';
          patch.rhine = { enabled: true, uiDetails: true };
          patch.artScene = { enabled: false };
        } else if (mode === 'art-canvas') {
          patch.glassSurfaces = false;
          patch.codexNativeGeometry = false;
          patch.rhine = { enabled: false };
          patch.artScene = { enabled: true };
          if (isModeLockedScheme || isLightColorSchemeId(cur.colorScheme)) {
            patch.colorScheme = 'prism-default';
          }
        } else {
          patch.codexNativeGeometry = false;
          patch.rhine = { enabled: false };
          patch.artScene = { enabled: false };
        }
        patchCurrentAppConfig(patch, true);
      });
    });

    function commitArtField(fieldPatch, andApply, opts) {
      var o = Object.assign({ skipRender: true }, opts || {});
      patchCurrentAppConfig({ artScene: fieldPatch }, andApply !== false, o);
      if (o.skipRender) schedulePartialAppearanceUpdate();
    }

    root.querySelectorAll('[data-art-theme]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var tid = btn.getAttribute('data-art-theme');
        if (!tid) return;
        var prevClean = Boolean(document.querySelector('[data-art-check="cleanChat"]'));
        var nextMeta = findArtThemeMeta(tid);
        var needStructural = prevClean !== Boolean(nextMeta && nextMeta.cleanChatLabel);
        if (needStructural) queueStageTransition({ enterMode: '' });
        commitArtField({ enabled: true, themeId: tid }, true, { skipRender: !needStructural, coalesceMs: 55 });
      });
    });

    root.querySelectorAll('[data-art-prop]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var prop = btn.getAttribute('data-art-prop');
        var val = btn.getAttribute('data-art-val');
        var p = {};
        p[prop] = val;
        commitArtField(p, true, { skipRender: true, coalesceMs: 55 });
      });
    });

    root.querySelectorAll('[data-art-check]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var key = cb.getAttribute('data-art-check');
        var p = {};
        p[key] = cb.checked;
        var needStructural = key === 'enabled' && !document.getElementById('ds-art-panel');
        commitArtField(p, true, { skipRender: !needStructural });
      });
    });

    root.querySelectorAll('[data-art-select]').forEach(function (sel) {
      sel.addEventListener('change', function () {
        var p = {};
        p[sel.getAttribute('data-art-select')] = sel.value;
        commitArtField(p, true, { skipRender: true });
      });
    });

    root.querySelectorAll('[data-art-polarity]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pol = btn.getAttribute('data-art-polarity');
        if (pol !== 'light' && pol !== 'dark') return;
        queueStageTransition({ enterMode: 'art-canvas' });
        patchCurrentAppConfig({ themeMode: pol }, true);
      });
    });

    root.querySelectorAll('[data-wf-layout]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.waterfallCompact = btn.getAttribute('data-wf-layout') === 'compact';
        renderMainOnly({ preserveScroll: true });
      });
    });

    root.querySelectorAll('[data-wf-cache]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.waterfallCacheMode = btn.getAttribute('data-wf-cache') === 'step' ? 'step' : 'session';
        renderMainOnly({ preserveScroll: true });
      });
    });

    root.querySelectorAll('[data-optical-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pid = btn.getAttribute('data-optical-preset');
        var found = null;
        for (var i = 0; i < OBSIDIAN_PRESET_THEMES.length; i++) {
          if (OBSIDIAN_PRESET_THEMES[i].id === pid) { found = OBSIDIAN_PRESET_THEMES[i]; break; }
        }
        if (!found) return;
        queueStageTransition({ enterMode: '' });
        patchCurrentAppConfig({
          skinMode: 'optical',
          colorScheme: found.scheme,
          themeMode: found.themeMode,
          lightPreset: found.lightPreset,
        }, true);
      });
    });

    root.querySelectorAll('[data-optical-vivid]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var v = btn.getAttribute('data-optical-vivid');
        if (!v) return;
        patchCurrentAppConfig({ vividness: v }, true);
      });
    });

    root.querySelectorAll('[data-optical-check]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var k = cb.getAttribute('data-optical-check');
        var p = {};
        p[k] = cb.checked;
        patchCurrentAppConfig(p, true);
      });
    });

    root.querySelectorAll('[data-codex-polarity]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pol = btn.getAttribute('data-codex-polarity');
        queueStageTransition({ enterMode: 'codex-minimal' });
        if (pol === 'light') {
          patchCurrentAppConfig({ themeMode: 'light', colorScheme: 'codex-pure-white' }, true);
        } else if (pol === 'dark') {
          patchCurrentAppConfig({ themeMode: 'dark', colorScheme: 'codex' }, true);
        } else {
          patchCurrentAppConfig({ themeMode: 'auto', colorScheme: 'codex' }, true);
        }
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

    function hydrateAdvDrawerIfNeeded(drawerEl) {
      if (!drawerEl) return;
      var advBody = drawerEl.querySelector('.ds-adv-body');
      if (advBody && advBody.getAttribute('data-adv-hydrated') !== '1') {
        advBody.innerHTML = renderLiquidGlassDrawerBody(currentConfig());
        advBody.setAttribute('data-adv-hydrated', '1');
        bindEvents(advBody, true);
      }
      if (advBody) {
        syncAllSegIndicators(advBody, null, false);
      }
    }

    function bindAnimatedDetailsDrawer(detailsEl, drawerOpts) {
      if (!detailsEl || detailsEl.__dsDrawerBound) return;
      var summaryEl = detailsEl.querySelector(':scope > summary');
      var clipEl = detailsEl.querySelector(':scope > .ds-drawer-clip');
      var innerEl = clipEl ? clipEl.querySelector(':scope > .ds-drawer-inner') : null;
      if (!summaryEl || !clipEl || !innerEl) return;
      detailsEl.__dsDrawerBound = true;
      var ctl = { phase: 'idle', timerId: 0, onEnd: null };

      function cancelFlight() {
        if (ctl.timerId) {
          clearTimeout(ctl.timerId);
          ctl.timerId = 0;
        }
        if (ctl.onEnd) {
          clipEl.removeEventListener('transitionend', ctl.onEnd);
          ctl.onEnd = null;
        }
      }

      function clearInlineClip() {
        clipEl.style.transition = '';
        clipEl.style.height = '';
        clipEl.style.overflow = '';
      }

      summaryEl.addEventListener('click', function (e) {
        e.preventDefault();
        var isEffectivelyOpen = detailsEl.open && ctl.phase !== 'closing';
        var animateOk = shouldAnimateStudioMotion();

        if (!animateOk) {
          cancelFlight();
          ctl.phase = 'idle';
          detailsEl.removeAttribute('data-drawer-closing');
          clearInlineClip();
          if (!isEffectivelyOpen) {
            detailsEl.open = true;
            if (drawerOpts && typeof drawerOpts.onBeforeExpand === 'function') drawerOpts.onBeforeExpand();
            if (drawerOpts && typeof drawerOpts.onSyncState === 'function') drawerOpts.onSyncState(true);
          } else {
            detailsEl.open = false;
            if (drawerOpts && typeof drawerOpts.onSyncState === 'function') drawerOpts.onSyncState(false);
          }
          return;
        }

        if (!isEffectivelyOpen) {
          var startH = ctl.phase === 'closing' ? clipEl.getBoundingClientRect().height : 0;
          cancelFlight();
          detailsEl.removeAttribute('data-drawer-closing');
          // Iron rule: synchronously open & hydrate on the exact click frame so all inner DOM controls are immediately accessible!
          detailsEl.open = true;
          if (drawerOpts && typeof drawerOpts.onBeforeExpand === 'function') drawerOpts.onBeforeExpand();
          if (drawerOpts && typeof drawerOpts.onSyncState === 'function') drawerOpts.onSyncState(true);
          clearInlineClip();
          var targetH = innerEl.offsetHeight;
          if (!(targetH > 0)) {
            ctl.phase = 'idle';
            return;
          }
          ctl.phase = 'opening';
          clipEl.style.transition = 'none';
          clipEl.style.overflow = 'hidden';
          clipEl.style.height = startH + 'px';
          void clipEl.offsetHeight;
          clipEl.style.transition = 'height 240ms cubic-bezier(0.2, 0, 0, 1)';
          clipEl.style.height = targetH + 'px';

          var finishOpen = function (ev) {
            if (ev && (ev.target !== clipEl || ev.propertyName !== 'height')) return;
            if (ctl.phase !== 'opening') return;
            cancelFlight();
            ctl.phase = 'idle';
            clearInlineClip();
          };
          ctl.onEnd = finishOpen;
          clipEl.addEventListener('transitionend', finishOpen);
          ctl.timerId = setTimeout(function () { finishOpen(null); }, 260);
        } else {
          var curH = clipEl.getBoundingClientRect().height || innerEl.offsetHeight;
          cancelFlight();
          if (drawerOpts && typeof drawerOpts.onSyncState === 'function') drawerOpts.onSyncState(false);
          if (!(curH > 0)) {
            ctl.phase = 'idle';
            detailsEl.removeAttribute('data-drawer-closing');
            detailsEl.open = false;
            clearInlineClip();
            return;
          }
          ctl.phase = 'closing';
          detailsEl.setAttribute('data-drawer-closing', '1');
          clipEl.style.transition = 'none';
          clipEl.style.overflow = 'hidden';
          clipEl.style.height = curH + 'px';
          void clipEl.offsetHeight;
          clipEl.style.transition = 'height 160ms cubic-bezier(0.2, 0, 0, 1)';
          clipEl.style.height = '0px';

          var finishClose = function (ev) {
            if (ev && (ev.target !== clipEl || ev.propertyName !== 'height')) return;
            if (ctl.phase !== 'closing') return;
            cancelFlight();
            ctl.phase = 'idle';
            detailsEl.removeAttribute('data-drawer-closing');
            detailsEl.open = false;
            clearInlineClip();
          };
          ctl.onEnd = finishClose;
          clipEl.addEventListener('transitionend', finishClose);
          ctl.timerId = setTimeout(function () { finishClose(null); }, 180);
        }
      });

      detailsEl.addEventListener('toggle', function () {
        if (!detailsEl.isConnected) return;
        if (detailsEl.open && drawerOpts && typeof drawerOpts.onBeforeExpand === 'function') {
          drawerOpts.onBeforeExpand();
        }
        if (ctl.phase === 'idle' && drawerOpts && typeof drawerOpts.onSyncState === 'function') {
          drawerOpts.onSyncState(detailsEl.open);
        }
      });
    }

    var hakimiDrawer = root.querySelector('.ds-hakimi-details');
    if (hakimiDrawer) {
      bindAnimatedDetailsDrawer(hakimiDrawer, {
        onBeforeExpand: function () { ensureHakimiDataLoaded(false); },
        onSyncState: function (isOpen) { state.hakimiOpen = Boolean(isOpen); },
      });
      var hakimiInner = hakimiDrawer.querySelector('#ds-hakimi-drawer-inner');
      if (hakimiInner) bindHakimiPanelEvents(hakimiInner);
    }

    var modules = root.querySelector('.ds-modules-details');
    if (modules) {
      bindAnimatedDetailsDrawer(modules, {
        onSyncState: function (isOpen) { state.modulesOpen = Boolean(isOpen); },
      });
    }

    var advDrawer = root.querySelector('.prism-adv-drawer');
    if (advDrawer) {
      bindAnimatedDetailsDrawer(advDrawer, {
        onBeforeExpand: function () { hydrateAdvDrawerIfNeeded(advDrawer); },
        onSyncState: function (isOpen) { state.v5DrawerOpen = Boolean(isOpen); },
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
        if (card) {
          queueStageTransition({ enterMode: '' });
          patchCurrentAppConfig(card.patch, true);
        }
      });
    });

    root.querySelectorAll('[data-factory-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pid = btn.getAttribute('data-factory-preset');
        var list = getAvailableFactoryPresets();
        var preset = list.find(function (p) { return p && p.id === pid; });
        if (!preset || !preset.patch) return;
        var patch = clonePresetPatchSafe(preset.patch);
        queueStageTransition({ enterMode: patch.skinMode || '' });
        if (patch.hakimi && patch.hakimi.enabled) {
          state.hakimiOpen = true;
          setTimeout(function () { ensureHakimiDataLoaded(false); }, 0);
        }
        patchCurrentAppConfig(patch, true);
        showToast('已套用预设：' + (preset.name || pid));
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
          var liveMockBlur = (mockBlur && mockBlur.isConnected) ? mockBlur : document.getElementById('ds-mock-blur');
          if (liveMockBlur) liveMockBlur.textContent = bPx + 'px';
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
        if (wid !== currentConfig().activeWallpaperId || state.previewDynamicId) {
          queueStageTransition({ enterMode: 'wallpaper' });
        }
        patchCurrentAppConfig({ activeWallpaperId: wid, wallpaperId: wid, skinEnabled: true }, true);
      });
    });
    root.querySelectorAll('[data-app-fix-shortcut]').forEach(function (b) {
      b.addEventListener('click', function () {
        var targetId = b.getAttribute('data-app-fix-shortcut');
        runWithButtonLoading(b, 'app-fix:' + targetId, '[data-app-fix-shortcut="' + targetId + '"]', function () {
          return apiJson('/api/apps/' + encodeURIComponent(targetId) + '/shortcuts/enable', { method: 'POST', body: {} }).then(function () {
            showToast('已修补快捷方式无感接入');
            if (targetId === state.selectedAppId) loadShortcutStatus();
            return loadState();
          }).catch(function (err) {
            showToast((err && err.message) || '修补快捷方式失败');
          });
        });
      });
    });
    root.querySelectorAll('[data-app-apply]').forEach(function (b) {
      b.addEventListener('click', function () {
        var targetId = b.getAttribute('data-app-apply');
        runWithButtonLoading(b, 'app-apply:' + targetId, '[data-app-apply="' + targetId + '"]', function () {
          return applyAppNow(targetId, { force: false });
        });
      });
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

    var stageForReticle = root.querySelector('#ds-stage-wrap');
    if (stageForReticle && !stageForReticle.__dsRhineReticleBound) {
      stageForReticle.__dsRhineReticleBound = true;
      stageForReticle.addEventListener('pointerdown', function (ev) {
        if (!ev || (typeof ev.button === 'number' && ev.button !== 0)) return;
        if (ev.target && ev.target.closest && ev.target.closest('#ds-rhine-splash')) return;
        var rt = window.__PRISM_RHINE_RUNTIME__;
        if (!rt || typeof rt.spawnClickReticle !== 'function') return;
        var curCfg = currentConfig();
        var rh = getRhineWithDraft(state.selectedAppId, curCfg);
        if (!rh.enabled || rh.clickReticle === false || curCfg.motionTier === 'off') return;
        rt.spawnClickReticle(ev.clientX, ev.clientY, Object.assign({}, rh, {
          enabled: true,
          motionTier: curCfg.motionTier || 'standard',
        }), { container: stageForReticle });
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
        } else if (act === 'refresh-art-themes') {
          runWithActionLoading(act, btn, function () {
            return apiJson('/api/art-scene/themes').then(function (r) {
              if (r && r.ok) {
                if (Array.isArray(r.themes) && r.themes.length) state.artThemes = r.themes;
                if (typeof r.themesDir === 'string') state.artThemesDir = r.themesDir;
                state.artThemeErrors = Array.isArray(r.errors) ? r.errors : [];
                ART_EXTERNAL_HOOK_LOADED = {};
                ART_EXTERNAL_HOOK_INFLIGHT = {};
                renderMainOnly({ preserveScroll: true });
                showToast('已刷新画境主题列表（共 ' + state.artThemes.length + ' 套）');
              }
            }).catch(function () {
              showToast('刷新主题目录失败');
            });
          });
        } else if (act === 'open-art-themes-dir') {
          apiJson('/api/art-scene/open-themes-dir', { method: 'POST', body: {} }).then(function (r) {
            if (r && r.ok) {
              state.artThemesDir = r.themesDir || state.artThemesDir;
              showToast('已打开自定义主题目录：' + (r.themesDir || ''));
            }
          }).catch(function () {
            showToast('打开主题目录失败');
          });
        } else if (act === 'toggle-light-dark') {
          var nextTheme = resolveStudioIsLight(currentConfig()) ? 'dark' : 'light';
          queueStageTransition({ enterMode: '' });
          patchCurrentAppConfig({ themeMode: nextTheme }, true);
        } else if (act === 'codex-quick-toggle') {
          var curCodexLight = resolveStudioIsLight(currentConfig());
          queueStageTransition({ enterMode: 'codex-minimal' });
          if (curCodexLight) {
            patchCurrentAppConfig({ themeMode: 'dark', colorScheme: 'codex' }, true);
          } else {
            patchCurrentAppConfig({ themeMode: 'light', colorScheme: 'codex-pure-white' }, true);
          }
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
        } else if (act === 'boost-readability') {
          var curCfg = currentConfig();
          var artEnabledNow = curCfg.skinMode === 'art-canvas' || (curCfg.artScene && curCfg.artScene.enabled);
          var hasWallNow = curCfg.skinMode === 'wallpaper' || curCfg.skinMode === 'hybrid';
          var guardNow = computeStageReadabilityGuard(curCfg, hasWallNow, artEnabledNow);
          if (guardNow.tier === 'crisp') {
            showToast('当前已处于「文字超清护眼」状态，正文与代码对比度充足');
            return;
          }
          if (artEnabledNow) {
            patchCurrentAppConfig({ artScene: { chatBackdrop: 'frosted', veilOpacity: 0.84, cleanChat: true } }, true);
            showToast('已开启全区护眼幕：名画继续流动，文字清晰不花眼');
          } else {
            patchCurrentAppConfig({ preset: 'focus', layoutMode: 'flush', glassOpacity: 0.78, scrimOpacity: 0.34, glassBlur: 14, glassSurfaces: true }, true);
            showToast('已一键开启文字超清护眼：保留壁纸同时拉满阅读清晰度');
          }
          return;
        } else if (act === 'random-wall') {
          var pool = (state.items && state.items.length) ? state.items : [];
          if (!pool.length) { showToast('壁纸库为空，请先导入壁纸'); return; }
          var curId = currentConfig().activeWallpaperId;
          var candidates = pool.length > 1 ? pool.filter(function (x) { return x.id !== curId; }) : pool;
          var picked = candidates[Math.floor(Math.random() * candidates.length)] || pool[0];
          state.previewDynamicId = null;
          queueStageTransition({ enterMode: 'wallpaper' });
          patchCurrentAppConfig({ activeWallpaperId: picked.id, wallpaperId: picked.id, skinEnabled: true }, true);
        } else if (act === 'step-next') {
          state.previewDynamicId = null;
          apiJson('/api/playlists/step', { method: 'POST', body: { dir: 1 } }).then(function (r) {
            if (r && r.wallpaperId) {
              queueStageTransition({ enterMode: 'wallpaper' });
              patchCurrentAppConfig({ activeWallpaperId: r.wallpaperId, wallpaperId: r.wallpaperId, skinEnabled: true }, true);
            } else {
              var pool = state.items || [];
              if (pool.length) {
                var curIdx = pool.findIndex(function (x) { return x.id === currentConfig().activeWallpaperId; });
                var nextIt = pool[(curIdx + 1) % pool.length];
                queueStageTransition({ enterMode: 'wallpaper' });
                patchCurrentAppConfig({ activeWallpaperId: nextIt.id, wallpaperId: nextIt.id, skinEnabled: true }, true);
              }
            }
          }).catch(function () {
            var pool = state.items || [];
            if (pool.length) {
              var curIdx = pool.findIndex(function (x) { return x.id === currentConfig().activeWallpaperId; });
              var nextIt = pool[(curIdx + 1) % pool.length];
              queueStageTransition({ enterMode: 'wallpaper' });
              patchCurrentAppConfig({ activeWallpaperId: nextIt.id, wallpaperId: nextIt.id, skinEnabled: true }, true);
            }
          });
        } else if (act === 'scan-lib') {
          runWithActionLoading(act, btn, function () {
            return apiJson('/api/library/scan', { method: 'POST', body: {} }).then(function (r) {
              showToast('已重新扫描壁纸库（共 ' + ((r.items && r.items.length) || 0) + ' 项）');
              return loadState();
            }).catch(function (err) { showToast(err.message || '扫描失败'); });
          });
        } else if (act === 'reload-gallery') {
          runWithActionLoading(act, btn, function () {
            state.galleryError = '';
            return loadGallery();
          });
        } else if (act === 'import-url') {
          var urlEl = document.getElementById('ds-import-url');
          var rawUrl = urlEl ? String(urlEl.value || '').trim() : '';
          state.importUrlText = rawUrl;
          if (!rawUrl) { showToast('请先输入图片或视频直链'); return; }
          runWithActionLoading(act, btn, function () {
            showToast('正在下载导入直链…');
            return apiJson('/api/library/import-url', { method: 'POST', body: { url: rawUrl } }).then(function (r) {
              state.importUrlText = '';
              showToast('直链壁纸导入成功');
              return loadState().then(function () {
                if (r && r.item && r.item.id) {
                  return patchCurrentAppConfig({ activeWallpaperId: r.item.id, wallpaperId: r.item.id, skinEnabled: true }, true);
                }
              });
            }).catch(function (err) { showToast(err.message || '直链导入失败'); });
          });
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
          var runRefreshApps = function () {
            return apiJson('/api/apps/refresh', { method: 'POST', body: {} }).then(function () {
              showToast('已刷新软件状态');
              return loadState();
            }).catch(function (err) { showToast(err.message || '刷新失败'); });
          };
          if (act === 'refresh-apps') runWithActionLoading(act, btn, runRefreshApps);
          else runRefreshApps();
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
          runWithActionLoading(act, btn, function () {
            return applyAppNow(state.selectedAppId, { force: false });
          });
        } else if (act === 'sync-all') {
          runWithActionLoading(act, btn, function () {
            var srcId = state.selectedAppId;
            var srcName = currentApp().name;
            return waitForAppQueueSettled(srcId).then(function (settled) {
              if (!settled || !settled.ok) {
                showToast('同步取消：「' + srcName + '」的改动保存失败，请重试保存后再同步');
                return;
              }
              return apiJson('/api/sync', { method: 'POST', body: { from: srcId } }).then(function (r) {
                var s = (r && r.summary) || { synced: (r && r.syncedApps && r.syncedApps.length) || 0, skipped: 0, failed: 0 };
                state.saveStatusByApp = {};
                showToast('已同步「' + srcName + '」的外观：成功 ' + s.synced + ' / 跳过 ' + s.skipped + ' / 失败 ' + s.failed);
                return loadState();
              });
            }).catch(function (err) { showToast((err && err.message) || '同步失败'); });
          });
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
        } else if (act === 'toggle-autopilot-detail') {
          state.autopilotDetailOpen = !state.autopilotDetailOpen;
          var apDet = document.getElementById('ds-autopilot-detail');
          if (apDet) apDet.hidden = !state.autopilotDetailOpen;
          btn.setAttribute('aria-expanded', state.autopilotDetailOpen ? 'true' : 'false');
        } else if (act === 'toggle-harmony-detail') {
          state.codeHarmonyDetailOpen = !state.codeHarmonyDetailOpen;
          var hmDet = document.getElementById('ds-harmony-detail');
          if (hmDet) {
            hmDet.hidden = !state.codeHarmonyDetailOpen;
            if (state.codeHarmonyDetailOpen) ensureRangeLensesInScope(hmDet);
          }
          btn.setAttribute('aria-expanded', state.codeHarmonyDetailOpen ? 'true' : 'false');
        } else if (act === 'pick-forge-image') {
          var forgeFileTarget = document.getElementById('ds-art-forge-file');
          if (forgeFileTarget) forgeFileTarget.click();
        } else if (act === 'clear-forge-image') {
          state.forgeImageDataUri = '';
          state.forgeImageName = '';
          renderMainOnly({ preserveScroll: true });
        } else if (act === 'forge-art-theme') {
          var fPromptEl = document.getElementById('ds-art-forge-prompt');
          var rawPrompt = String((fPromptEl && fPromptEl.value != null) ? fPromptEl.value : state.forgePrompt).trim();
          state.forgePrompt = rawPrompt;
          if (!rawPrompt && !state.forgeImageDataUri) {
            showToast('请输入画境意境描述或选择一张参考图片');
            if (fPromptEl) fPromptEl.focus();
            return;
          }
          runWithActionLoading('forge-art-theme', btn, function () {
            var forgeBody = { prompt: rawPrompt };
            if (state.forgeImageDataUri) forgeBody.imageDataUri = state.forgeImageDataUri;
            return apiJson('/api/themes/forge', { method: 'POST', body: forgeBody }).then(function (forgedRes) {
              if (!forgedRes || !forgedRes.ok || !forgedRes.id) {
                throw new Error((forgedRes && forgedRes.error) || '生成画境失败');
              }
              var newId = forgedRes.id;
              state.forgePrompt = '';
              state.forgeImageDataUri = '';
              state.forgeImageName = '';
              delete ART_EXTERNAL_HOOK_LOADED[newId];
              delete ART_EXTERNAL_HOOK_INFLIGHT[newId];
              return apiJson('/api/art-scene/themes').catch(function () { return null; }).then(function (listRes) {
                if (listRes && listRes.ok && Array.isArray(listRes.themes) && listRes.themes.length) {
                  state.artThemes = listRes.themes;
                  if (typeof listRes.themesDir === 'string') state.artThemesDir = listRes.themesDir;
                  state.artThemeErrors = Array.isArray(listRes.errors) ? listRes.errors : [];
                }
                if (forgedRes.theme && !state.artThemes.some(function (t) { return t.id === newId; })) {
                  state.artThemes = state.artThemes.concat([forgedRes.theme]);
                }
                queueStageTransition({ enterMode: 'art-canvas' });
                var sugArt = (forgedRes.suggestedConfig && forgedRes.suggestedConfig.artScene) || {};
                var forgePatch = {
                  skinMode: 'art-canvas',
                  glassSurfaces: false,
                  codexNativeGeometry: false,
                  rhine: { enabled: false },
                  artScene: Object.assign({}, sugArt, {
                    enabled: true,
                    themeId: newId,
                    dynamic: true,
                  }),
                };
                if (forgedRes.suggestedConfig && forgedRes.suggestedConfig.themeMode) {
                  forgePatch.themeMode = forgedRes.suggestedConfig.themeMode;
                }
                return patchCurrentAppConfig(forgePatch, true).then(function () {
                  showToast('已生成专属画境：' + ((forgedRes.theme && forgedRes.theme.name) || newId));
                });
              });
            }).catch(function (err) {
              showToast((err && err.message) || '生成画境失败');
            });
          });
        } else if (act === 'open-share-sheet') {
          SHARE_RETURN_FOCUS_EL = btn;
          state.shareSheetOpen = true;
          state.shareImportFeedback = '';
          state.shareImportError = false;
          renderMainOnly({ preserveScroll: true });
          var closeShareBtn = document.querySelector('#ds-share-sheet [data-action="close-share-sheet"]');
          if (closeShareBtn) closeShareBtn.focus({ preventScroll: true });
        } else if (act === 'close-share-sheet') {
          closeShareSheetAndRestoreFocus();
        } else if (act === 'copy-share-code') {
          var codeOutEl = document.getElementById('ds-share-code-output');
          var codeTxt = (codeOutEl && codeOutEl.value) || buildCurrentShareCode(currentConfig());
          if (!codeTxt) { showToast('未能生成分享口令'); return; }
          if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            navigator.clipboard.writeText(codeTxt).then(function () {
              showToast('已复制 DS5-1 外观分享口令');
            }).catch(function () {
              if (codeOutEl) { codeOutEl.select(); try { document.execCommand('copy'); } catch (_) {} }
              showToast('已复制 DS5-1 外观分享口令');
            });
          } else {
            if (codeOutEl) { codeOutEl.select(); try { document.execCommand('copy'); } catch (_) {} }
            showToast('已复制 DS5-1 外观分享口令');
          }
        } else if (act === 'download-share-png') {
          try {
            var curCfgForPng = currentConfig();
            var curAppForPng = currentApp();
            var curCodeForPng = buildCurrentShareCode(curCfgForPng);
            var embeddedBytes = buildEmbeddedSharePngBytes(curCfgForPng, curAppForPng, curCodeForPng);
            var pngBlob = new Blob([embeddedBytes], { type: 'image/png' });
            var pngUrl = URL.createObjectURL(pngBlob);
            var dlLink = document.createElement('a');
            dlLink.href = pngUrl;
            dlLink.download = 'dreamskin-prism-' + (curCfgForPng.skinMode || 'recipe') + '.png';
            dlLink.click();
            setTimeout(function () {
              try { URL.revokeObjectURL(pngUrl); } catch (_) {}
            }, 1200);
            showToast('已下载含隐写配方的 PNG 海报图');
          } catch (pngErr) {
            showToast((pngErr && pngErr.message) || '生成 PNG 海报图失败');
          }
        } else if (act === 'apply-share-code') {
          var shareImpEl = document.getElementById('ds-share-import-input');
          var rawShareTxt = String((shareImpEl && shareImpEl.value != null) ? shareImpEl.value : state.shareImportText).trim();
          state.shareImportText = rawShareTxt;
          if (!rawShareTxt) {
            state.shareImportFeedback = '请先粘贴 DS5-1-... 分享口令';
            state.shareImportError = true;
            renderMainOnly({ preserveScroll: true });
            return;
          }
          if (!EXPERT || typeof EXPERT.decodeShareCode !== 'function') {
            state.shareImportFeedback = '内联口令解码运行时未就绪';
            state.shareImportError = true;
            renderMainOnly({ preserveScroll: true });
            return;
          }
          var decoded = EXPERT.decodeShareCode(rawShareTxt);
          if (!decoded || !decoded.ok) {
            state.shareImportFeedback = (decoded && decoded.error) || '未识别到有效的 DS5-1 分享口令';
            state.shareImportError = true;
            renderMainOnly({ preserveScroll: true });
            return;
          }
          applyImportedShareRecipe(decoded.recipe, '口令配方');
        } else if (act === 'pick-share-png') {
          var shareFileTarget = document.getElementById('ds-share-png-input');
          if (shareFileTarget) shareFileTarget.click();
        }
      });
    });
  }

  var BUSY_ACTION_SELECTORS = {};
  var LAST_SWITCH_GLIDE = null;

  function syncBusyActionButtons(scopeRoot) {
    var rootEl = scopeRoot || document;
    var keys = Object.keys(BUSY_ACTION_SELECTORS);
    for (var i = 0; i < keys.length; i += 1) {
      var sel = BUSY_ACTION_SELECTORS[keys[i]];
      if (!sel) continue;
      var matches = rootEl.querySelectorAll(sel);
      for (var j = 0; j < matches.length; j += 1) {
        matches[j].setAttribute('data-loading', 'true');
        matches[j].setAttribute('aria-busy', 'true');
      }
    }
  }

  function runWithButtonLoading(triggerBtn, busyKey, selector, taskFn) {
    if (BUSY_ACTION_SELECTORS[busyKey]) return Promise.resolve();
    var p;
    try {
      p = taskFn();
    } catch (err) {
      return Promise.reject(err);
    }
    if (!p || typeof p.then !== 'function') return Promise.resolve(p);
    BUSY_ACTION_SELECTORS[busyKey] = selector;
    var applyDomLoading = function (on) {
      var list = document.querySelectorAll(selector);
      for (var i = 0; i < list.length; i += 1) {
        var el = list[i];
        if (on) {
          el.setAttribute('data-loading', 'true');
          el.setAttribute('aria-busy', 'true');
        } else {
          el.removeAttribute('data-loading');
          el.removeAttribute('aria-busy');
          if (shouldAnimateStudioMotion()) {
            el.classList.remove('is-load-done');
            void el.offsetWidth;
            el.classList.add('is-load-done');
            (function (targetEl) {
              setTimeout(function () {
                if (targetEl.isConnected) targetEl.classList.remove('is-load-done');
              }, 380);
            })(el);
          }
        }
      }
    };
    if (triggerBtn && triggerBtn.isConnected) {
      triggerBtn.setAttribute('data-loading', 'true');
      triggerBtn.setAttribute('aria-busy', 'true');
    }
    applyDomLoading(true);
    return Promise.resolve(p).finally(function () {
      delete BUSY_ACTION_SELECTORS[busyKey];
      applyDomLoading(false);
    });
  }

  function runWithActionLoading(act, triggerBtn, taskFn) {
    return runWithButtonLoading(triggerBtn, 'action:' + act, '[data-action="' + act + '"]', taskFn);
  }

  function switchKeyOf(swEl) {
    if (!swEl) return '';
    var inp = swEl.querySelector('input[type="checkbox"]');
    if (!inp) return '';
    return (
      inp.id ||
      inp.getAttribute('data-module-toggle') ||
      inp.getAttribute('data-autopilot-check') ||
      inp.getAttribute('data-harmony-check') ||
      inp.getAttribute('data-art-check') ||
      inp.getAttribute('data-rhine-check') ||
      inp.getAttribute('data-v5-check') ||
      inp.getAttribute('data-optical-check') ||
      inp.getAttribute('aria-label') ||
      (swEl.textContent || '').trim()
    );
  }

  function armSwitchGliding(swEl, durationMs) {
    if (!swEl || !shouldAnimateStudioMotion()) return;
    if (swEl.__dsSwGlideTimer) {
      clearTimeout(swEl.__dsSwGlideTimer);
      swEl.__dsSwGlideTimer = 0;
    }
    swEl.classList.add('is-gliding');
    swEl.__dsSwGlideTimer = setTimeout(function () {
      swEl.__dsSwGlideTimer = 0;
      if (swEl.isConnected) swEl.classList.remove('is-gliding');
    }, durationMs || 215);
  }

  function syncPostRenderSwitchGlide(scopeRoot) {
    var rec = LAST_SWITCH_GLIDE;
    LAST_SWITCH_GLIDE = null;
    if (!rec || !rec.key || (performance.now() - rec.ts) > 110 || !shouldAnimateStudioMotion()) return;
    var switches = (scopeRoot || document).querySelectorAll('.ds-switch');
    for (var i = 0; i < switches.length; i += 1) {
      var sw = switches[i];
      if (switchKeyOf(sw) !== rec.key) continue;
      var inp = sw.querySelector('input[type="checkbox"]');
      if (!inp || inp.disabled) return;
      var startX = rec.fromDragX != null ? rec.fromDragX : (rec.wasChecked ? 9 : -1);
      var targetX = inp.checked ? 9 : -1;
      if (Math.abs(startX - targetX) < 0.5) return;
      sw.classList.add('is-instant', 'is-dragging');
      sw.style.setProperty('--sw-drag-x', startX.toFixed(2) + 'px');
      void sw.offsetWidth;
      sw.classList.remove('is-instant', 'is-dragging');
      sw.style.removeProperty('--sw-drag-x');
      armSwitchGliding(sw, 215);
      return;
    }
  }

  function isPressStretchAllowed(el) {
    if (!shouldAnimateStudioMotion()) return false;
    if (typeof LIVE_LG_STATE === 'object' && LIVE_LG_STATE && LIVE_LG_STATE.pressStretch === 'none') return false;
    var rootVal = document.documentElement.style.getPropertyValue('--lg-press-stretch').trim();
    if (rootVal === 'none' || rootVal === '1') return false;
    if (el && el.isConnected) {
      var csVal = window.getComputedStyle(el).getPropertyValue('--lg-press-stretch').trim();
      if (csVal === 'none' || csVal === '1') return false;
    }
    return true;
  }

  function ensureRangeLensesInScope(scopeRoot) {
    var rootEl = scopeRoot || document;
    var ranges = rootEl.querySelectorAll('input.ds-range');
    for (var i = 0; i < ranges.length; i += 1) {
      var inp = ranges[i];
      var box = inp.closest('.ds-slider-box');
      if (!box) {
        var field = inp.closest('.ds-v5-field');
        if (field) {
          field.classList.add('ds-slider-box');
          box = field;
        }
      }
      if (!box) continue;
      var hasLens = false;
      var ch = box.children;
      for (var j = 0; j < ch.length; j += 1) {
        if (ch[j].classList && ch[j].classList.contains('ds-range-lens')) {
          hasLens = true;
          break;
        }
      }
      if (!hasLens) {
        var lens = document.createElement('span');
        lens.className = 'ds-range-lens';
        lens.setAttribute('aria-hidden', 'true');
        box.appendChild(lens);
      }
    }
  }

  function updateRangeLensPosition(inp, box, stretchX) {
    if (!inp || !box) return;
    var min = Number(inp.min !== '' ? inp.min : 0);
    var max = Number(inp.max !== '' ? inp.max : 100);
    var val = Number(inp.value);
    var span = (max - min) || 1;
    var pct = Math.max(0, Math.min(1, (val - min) / span));
    var trackW = Math.max(0, inp.offsetWidth - 14);
    var lx = inp.offsetLeft + 7 + pct * trackW;
    var ly = inp.offsetTop + inp.offsetHeight / 2;
    var cutPct = Math.max(6, Math.min(94, Math.round(((10.5 + 7 * (2 * pct - 1)) / 21) * 100)));
    box.style.setProperty('--lens-x', lx.toFixed(1) + 'px');
    box.style.setProperty('--lens-y', ly.toFixed(1) + 'px');
    box.style.setProperty('--lens-cut', cutPct + '%');
    var sx = (stretchX && stretchX !== 1 && isPressStretchAllowed(inp)) ? stretchX : 1;
    var sy = sx === 1 ? 1 : Number((2 - sx).toFixed(3));
    box.style.setProperty('--lg-stretch-x', String(sx));
    box.style.setProperty('--lg-stretch-y', String(sy));
  }

  function initGlisseDynamicControlsOnce() {
    if (window.__dsGlisseControlsBound) return;
    window.__dsGlisseControlsBound = true;

    var SHEEN_SEL = '.ds-btn, .ds-mode-card, .ds-chip, .ds-art-theme-card, .ds-opt-theme-card, .ds-scheme-dot-btn';
    var cachedSheenEl = null;
    var cachedSheenRect = null;
    var cachedSheenTs = 0;
    var activeBtnDrag = null;
    var activeSwitchDrag = null;
    var suppressSwitchClickUntil = 0;
    var suppressSwitchClearTimer = 0;
    var activeRangeDrag = null;
    var activePressedIndicator = null;

    function isCtlDisabled(el) {
      return Boolean(
        !el ||
        el.disabled ||
        el.getAttribute('aria-disabled') === 'true' ||
        el.getAttribute('data-loading') === 'true'
      );
    }

    function updateElementSheenCoords(el, clientX, clientY, forceRect) {
      if (!el || isCtlDisabled(el)) return;
      var now = performance.now();
      if (forceRect || cachedSheenEl !== el || !cachedSheenRect || (now - cachedSheenTs) > 140) {
        cachedSheenEl = el;
        cachedSheenRect = el.getBoundingClientRect();
        cachedSheenTs = now;
      }
      var r = cachedSheenRect;
      if (!(r.width > 0 && r.height > 0)) return;
      var px = Math.round(clientX - r.left);
      var py = Math.round(clientY - r.top);
      el.style.setProperty('--lg-px', px + 'px');
      el.style.setProperty('--lg-py', py + 'px');
    }

    function clearActiveBtnDrag() {
      if (!activeBtnDrag) return;
      var el = activeBtnDrag.el;
      activeBtnDrag = null;
      if (el) {
        el.classList.remove('is-lg-stretching');
        el.style.removeProperty('--lg-drag-x');
        el.style.removeProperty('--lg-drag-y');
        el.style.removeProperty('--lg-stretch-sx');
        el.style.removeProperty('--lg-stretch-sy');
      }
    }

    function clearActiveRangeDrag() {
      if (!activeRangeDrag) return;
      var st = activeRangeDrag;
      activeRangeDrag = null;
      if (st.settleTimer) clearTimeout(st.settleTimer);
      if (st.box) {
        st.box.classList.remove('is-dragging');
        st.box.style.setProperty('--lg-stretch-x', '1');
        st.box.style.setProperty('--lg-stretch-y', '1');
      }
    }

    function clearActivePressedIndicator() {
      if (!activePressedIndicator) return;
      activePressedIndicator.classList.remove('is-pressing');
      activePressedIndicator = null;
    }

    function finishActiveSwitchDrag(isCancel) {
      if (!activeSwitchDrag) return;
      var st = activeSwitchDrag;
      activeSwitchDrag = null;
      var sw = st.sw;
      var inp = st.inp;
      var fromDragPx = st.hasDragged ? (-1 + st.lastProg * 10) : null;
      var prevChecked = Boolean(inp && inp.checked);
      if (sw) {
        sw.classList.remove('is-pressing', 'is-dragging');
        sw.style.removeProperty('--sw-drag-x');
        sw.style.removeProperty('--sw-fill-pct');
      }
      if (!inp || inp.disabled) return;
      LAST_SWITCH_GLIDE = {
        key: switchKeyOf(sw),
        wasChecked: prevChecked,
        fromDragX: fromDragPx,
        ts: performance.now(),
      };
      armSwitchGliding(sw, 215);
      if (st.hasDragged && !isCancel) {
        suppressSwitchClickUntil = performance.now() + 260;
        if (suppressSwitchClearTimer) clearTimeout(suppressSwitchClearTimer);
        suppressSwitchClearTimer = setTimeout(function () {
          suppressSwitchClearTimer = 0;
          suppressSwitchClickUntil = 0;
        }, 64);
        var nextChecked = st.lastProg >= 0.5;
        if (nextChecked !== prevChecked) {
          inp.checked = nextChecked;
          inp.dispatchEvent(new Event('input', { bubbles: true }));
          inp.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }
    }

    document.addEventListener('pointerdown', function (ev) {
      if (!ev || (typeof ev.button === 'number' && ev.button !== 0)) return;
      var t = ev.target;
      if (!t || !t.closest) return;

      if (suppressSwitchClickUntil) {
        suppressSwitchClickUntil = 0;
        if (suppressSwitchClearTimer) {
          clearTimeout(suppressSwitchClearTimer);
          suppressSwitchClearTimer = 0;
        }
      }

      // 1. Range slider magnifying lens
      var rangeInp = t.matches && t.matches('input.ds-range') ? t : null;
      if (rangeInp && !rangeInp.disabled) {
        ensureRangeLensesInScope(rangeInp.parentNode || document);
        var rangeBox = rangeInp.closest('.ds-slider-box');
        if (rangeBox) {
          updateRangeLensPosition(rangeInp, rangeBox, 1);
          rangeBox.classList.add('is-dragging');
          activeRangeDrag = {
            inp: rangeInp,
            box: rangeBox,
            lastX: ev.clientX,
            lastTs: performance.now(),
            settleTimer: 0,
          };
        }
        return;
      }

      // 2. Liquid Glass Switch press & drag
      var sw = t.closest('.ds-switch');
      if (sw) {
        var swInp = sw.querySelector('input[type="checkbox"]');
        var swTrack = sw.querySelector('.ds-switch-track');
        if (swInp && swTrack && !swInp.disabled) {
          var trackRect = swTrack.getBoundingClientRect();
          var swRect = sw.getBoundingClientRect();
          sw.classList.add('is-pressing');
          activeSwitchDrag = {
            sw: sw,
            inp: swInp,
            trackRect: trackRect,
            swRect: swRect,
            useSwBox: ev.clientX > trackRect.right + 4,
            startX: ev.clientX,
            hasDragged: false,
            lastProg: swInp.checked ? 1 : 0,
          };
        }
        return;
      }

      // 3. SegmentedControl / TabBar / Sidebar Nav indicator lens lift while held
      var segPill = t.closest('.ds-seg-pill');
      if (segPill) {
        var segInd = ensureSegIndicatorEl(segPill);
        if (segInd && shouldAnimateStudioMotion()) {
          segInd.classList.add('is-pressing');
          activePressedIndicator = segInd;
        }
      } else if (t.closest('#ds-tabs .ds-tab')) {
        var tabInd = document.getElementById('ds-tab-indicator');
        if (tabInd && shouldAnimateStudioMotion()) {
          tabInd.classList.add('is-pressing');
          activePressedIndicator = tabInd;
        }
      } else if (t.closest('#ds-apps-scroll .ds-app-row')) {
        var navInd = document.getElementById('ds-nav-indicator');
        if (navInd && shouldAnimateStudioMotion()) {
          navInd.classList.add('is-pressing');
          activePressedIndicator = navInd;
        }
      }

      // 4. Button / Card / Chip Fresnel sheen + press-stretch seed (<= 3px stays pure scale(0.965)!)
      var btnEl = t.closest(SHEEN_SEL);
      if (btnEl && !isCtlDisabled(btnEl)) {
        if (!btnEl.style.getPropertyValue('--lg-px')) {
          updateElementSheenCoords(btnEl, ev.clientX, ev.clientY, true);
        }
        activeBtnDrag = {
          el: btnEl,
          startX: ev.clientX,
          startY: ev.clientY,
        };
      }
    }, { passive: true });

    document.addEventListener('pointermove', function (ev) {
      if (!ev) return;

      if (activeRangeDrag) {
        var now = performance.now();
        var dt = Math.max(8, now - activeRangeDrag.lastTs);
        var vx = Math.abs(ev.clientX - activeRangeDrag.lastX) / dt;
        activeRangeDrag.lastX = ev.clientX;
        activeRangeDrag.lastTs = now;
        var stretchX = Number(Math.min(1.14, 1 + vx * 0.085).toFixed(3));
        updateRangeLensPosition(activeRangeDrag.inp, activeRangeDrag.box, stretchX);
        if (activeRangeDrag.settleTimer) clearTimeout(activeRangeDrag.settleTimer);
        activeRangeDrag.settleTimer = setTimeout(function () {
          if (activeRangeDrag && activeRangeDrag.box) {
            updateRangeLensPosition(activeRangeDrag.inp, activeRangeDrag.box, 1);
          }
        }, 72);
      }

      if (activeSwitchDrag) {
        var sdx = ev.clientX - activeSwitchDrag.startX;
        if (!activeSwitchDrag.hasDragged && Math.abs(sdx) > 4) {
          activeSwitchDrag.hasDragged = true;
          activeSwitchDrag.sw.classList.add('is-dragging');
        }
        if (activeSwitchDrag.hasDragged) {
          var ref = activeSwitchDrag.useSwBox ? activeSwitchDrag.swRect : activeSwitchDrag.trackRect;
          var prog = Math.max(0, Math.min(1, (ev.clientX - (ref.left + 7)) / Math.max(12, ref.width - 14)));
          activeSwitchDrag.lastProg = prog;
          var dragPx = shouldAnimateStudioMotion() ? (-1 + prog * 10) : (prog * 16);
          activeSwitchDrag.sw.style.setProperty('--sw-drag-x', dragPx.toFixed(2) + 'px');
          activeSwitchDrag.sw.style.setProperty('--sw-fill-pct', Math.round(18 + prog * 64) + '%');
        }
      }

      if (activeBtnDrag) {
        var el = activeBtnDrag.el;
        if (!el || !el.isConnected || isCtlDisabled(el)) {
          clearActiveBtnDrag();
        } else {
          updateElementSheenCoords(el, ev.clientX, ev.clientY, false);
          var bdx = ev.clientX - activeBtnDrag.startX;
          var bdy = ev.clientY - activeBtnDrag.startY;
          var dist = Math.hypot(bdx, bdy);
          if (dist > 3 && isPressStretchAllowed(el)) {
            var ox = Math.max(-3, Math.min(3, bdx * 0.12));
            var oy = Math.max(-3, Math.min(3, bdy * 0.12));
            var amt = Math.min(0.032, (dist - 3) * 0.0012);
            var sx = Math.abs(bdx) >= Math.abs(bdy) ? (0.965 + amt) : (0.965 - amt * 0.82);
            var sy = Math.abs(bdx) >= Math.abs(bdy) ? (0.965 - amt * 0.82) : (0.965 + amt);
            el.style.setProperty('--lg-drag-x', ox.toFixed(2) + 'px');
            el.style.setProperty('--lg-drag-y', oy.toFixed(2) + 'px');
            el.style.setProperty('--lg-stretch-sx', sx.toFixed(4));
            el.style.setProperty('--lg-stretch-sy', sy.toFixed(4));
            el.classList.add('is-lg-stretching');
          } else if (dist <= 3 && el.classList.contains('is-lg-stretching')) {
            el.classList.remove('is-lg-stretching');
          }
        }
        return;
      }

      if (LIVE_MICRO_IS_SCROLLING) return;
      var hoverEl = ev.target && ev.target.closest ? ev.target.closest(SHEEN_SEL) : null;
      if (hoverEl) {
        updateElementSheenCoords(hoverEl, ev.clientX, ev.clientY, false);
      }
    }, { passive: true });

    document.addEventListener('input', function (ev) {
      if (activeRangeDrag && ev && ev.target === activeRangeDrag.inp) {
        var curSx = parseFloat(activeRangeDrag.box.style.getPropertyValue('--lg-stretch-x')) || 1;
        updateRangeLensPosition(activeRangeDrag.inp, activeRangeDrag.box, curSx);
      }
    }, true);

    document.addEventListener('change', function (ev) {
      var cb = ev && ev.target;
      if (!cb || cb.tagName !== 'INPUT' || cb.type !== 'checkbox') return;
      var sw = cb.closest ? cb.closest('.ds-switch') : null;
      if (!sw) return;
      if (!LAST_SWITCH_GLIDE || (performance.now() - LAST_SWITCH_GLIDE.ts) > 80) {
        LAST_SWITCH_GLIDE = {
          key: switchKeyOf(sw),
          wasChecked: !cb.checked,
          fromDragX: null,
          ts: performance.now(),
        };
      }
      armSwitchGliding(sw, 215);
    }, true);

    window.addEventListener('pointerup', function () {
      clearActiveRangeDrag();
      finishActiveSwitchDrag(false);
      clearActivePressedIndicator();
      clearActiveBtnDrag();
    }, { passive: true });

    window.addEventListener('pointercancel', function () {
      clearActiveRangeDrag();
      finishActiveSwitchDrag(true);
      clearActivePressedIndicator();
      clearActiveBtnDrag();
    }, { passive: true });

    window.addEventListener('blur', function () {
      clearActiveRangeDrag();
      finishActiveSwitchDrag(true);
      clearActivePressedIndicator();
      clearActiveBtnDrag();
    });

    document.addEventListener('click', function (ev) {
      if (suppressSwitchClickUntil > performance.now()) {
        var hitSw = ev.target && ev.target.closest ? ev.target.closest('.ds-switch') : null;
        if (hitSw) {
          suppressSwitchClickUntil = 0;
          if (suppressSwitchClearTimer) {
            clearTimeout(suppressSwitchClearTimer);
            suppressSwitchClearTimer = 0;
          }
          ev.preventDefault();
          ev.stopPropagation();
          if (typeof ev.stopImmediatePropagation === 'function') ev.stopImmediatePropagation();
          return;
        }
      }
    }, true);

    document.addEventListener('click', function (ev) {
      var segBtn = ev.target && ev.target.closest ? ev.target.closest('.ds-seg-pill .ds-seg-btn, .ds-seg-pill .ds-lg-seg-item') : null;
      if (segBtn && segBtn.isConnected) {
        var pill = segBtn.closest('.ds-seg-pill');
        if (pill && pill.isConnected) {
          var ind = pill.querySelector(':scope > .ds-seg-indicator');
          if (!ind || !ind.classList.contains('is-gliding')) {
            positionSingleSegIndicator(pill, null, true);
          }
        }
      }
    });
  }

  initGlisseDynamicControlsOnce();

  document.addEventListener('keydown', function (ev) {
    if (ev && ev.key === 'Escape' && state.shareSheetOpen) {
      ev.preventDefault();
      ev.stopPropagation();
      closeShareSheetAndRestoreFocus();
    }
  });

  window.addEventListener('resize', function () {
    positionSidebarIndicator(false);
    positionTabIndicator(false);
    syncAllSegIndicators(document, null, false);
  });
  loadState();
})();
