/**
 * Ch28: Hakimi Edition 2.0 Interactive Suite (DreamSkin Prism v5.0 Host Channel)
 *
 * Pure ES2020 zero-dependency classic IIFE + UMD browser module.
 * Compatible with Antigravity/Electron host injection and DSH NEXT native plugin channel.
 *
 * Exposes: window.__dsHakimiSuite = { version: '5.0.0-hakimi', mount, update, destroy, getState, playSplash }
 */
(function ch28HakimiSuiteBootstrap(root) {
  'use strict';

  var VERSION = '5.0.0-hakimi';
  var CHANNEL_ID = 'ch28-hakimi-suite';
  var GLOBAL_KEY = '__dsHakimiSuite';
  var CHANNEL_NS = '__PRISM_CH28_HAKIMI_SUITE__';
  var STYLE_ID = 'ds-hakimi-suite-css';

  var SIDEBAR_ART_WRAP_ID = 'ds-hakimi-sidebar-art-wrap';
  var SIDEBAR_ART_ID = 'ds-hakimi-sidebar-art';
  var PEEK_ID = 'ds-hakimi-composer-peek';
  var CTX_DOCK_ID = 'ds-hakimi-ctx-dock';
  var FILE_MENU_ID = 'ds-hakimi-file-menu';
  var EFFORT_ID = 'ds-hakimi-effort';
  var SPLASH_SCRIPT_ID = 'ds-hakimi-splash-script';

  var DEFAULT_HAKIMI = {
    enabled: false,
    material: 'crystal',
    bgBlurLevel: 1,
    bgDimLevel: 1,
    splashMode: 'off',
    sidebarCrystal: true,
    composerSnow: true,
    peekCat: true,
    petSound: true,
    petVolume: 0.34,
    petLocale: 'zh-CN',
    petPerchPct: 18,
    petSizePx: 240,
    contextCompactBar: true,
    fileRevealMenu: true,
    starlightEffort: false,
    activeGalleryId: 'default',
    activeGalleryVariant: 'auto',
  };

  var WAV_NAMES = ['nya', 'nom', 'land', 'palm', 'bonk', 'alert', 'hiss'];
  var CANONICAL_EFFORTS = ['minimal', 'low', 'medium', 'standard', 'high', 'xhigh', 'max'];
  var NON_TYPING_KEYS = {
    Shift: 1, Control: 1, Alt: 1, Meta: 1, CapsLock: 1, Tab: 1, Escape: 1,
    ArrowUp: 1, ArrowDown: 1, ArrowLeft: 1, ArrowRight: 1, Home: 1, End: 1, PageUp: 1, PageDown: 1,
  };

  var PEEK_SUSTAIN_RANGES = {
    work_tool: [27, 47],
    work_think: [27, 47],
    work_wait: [21, 47],
    work_result: [37, 47],
    act_code: [32, 55],
    act_note: [29, 50],
    txt_deep_think: [30, 42],
  };

  var activeController = null;

  function toBool(v, fb) {
    if (typeof v === 'boolean') return v;
    if (v === 'true' || v === 1) return true;
    if (v === 'false' || v === 0) return false;
    return Boolean(fb);
  }

  function clamp(v, lo, hi, fb) {
    var n = Number(v);
    if (!Number.isFinite(n)) return fb;
    return Math.min(hi, Math.max(lo, n));
  }

  function sanitizeApiBase(raw) {
    var s = String(raw || '').trim();
    if (!s) return '';
    return s.replace(/\/+$/, '');
  }

  function extractInput(input, opts) {
    var src = input && typeof input === 'object' ? input : {};
    var o = opts && typeof opts === 'object' ? opts : {};
    var cfgObj = src.config && typeof src.config === 'object' ? src.config : src;
    var globalObj = cfgObj.global && typeof cfgObj.global === 'object' ? cfgObj.global : null;
    var rawH = (cfgObj.hakimi && typeof cfgObj.hakimi === 'object')
      ? cfgObj.hakimi
      : (globalObj && globalObj.hakimi && typeof globalObj.hakimi === 'object' ? globalObj.hakimi : {});

    var motionTier = String(
      o.motionTier || src.motionTier || cfgObj.motionTier || (globalObj && globalObj.motionTier) || 'standard'
    ).toLowerCase();

    var apiBase = sanitizeApiBase(
      o.apiBase || src.apiBase || cfgObj.apiBase || (src.meta && src.meta.apiBase) || ''
    );
    var onQuickAction = typeof o.onQuickAction === 'function'
      ? o.onQuickAction
      : (typeof src.onQuickAction === 'function' ? src.onQuickAction : null);

    var skinOff = src.skinEnabled === false || cfgObj.skinEnabled === false;
    var enabled = !skinOff && rawH.enabled === true;

    return {
      hakimi: {
        enabled: enabled,
        material: String(rawH.material || DEFAULT_HAKIMI.material),
        bgBlurLevel: Math.round(clamp(rawH.bgBlurLevel, 0, 3, DEFAULT_HAKIMI.bgBlurLevel)),
        bgDimLevel: Math.round(clamp(rawH.bgDimLevel, 0, 3, DEFAULT_HAKIMI.bgDimLevel)),
        splashMode: String(rawH.splashMode || DEFAULT_HAKIMI.splashMode),
        sidebarCrystal: toBool(rawH.sidebarCrystal, DEFAULT_HAKIMI.sidebarCrystal),
        composerSnow: toBool(rawH.composerSnow, DEFAULT_HAKIMI.composerSnow),
        peekCat: toBool(rawH.peekCat, DEFAULT_HAKIMI.peekCat),
        petSound: toBool(rawH.petSound, DEFAULT_HAKIMI.petSound),
        petVolume: clamp(rawH.petVolume, 0, 1, DEFAULT_HAKIMI.petVolume),
        petLocale: String(rawH.petLocale || DEFAULT_HAKIMI.petLocale),
        petPerchPct: clamp(rawH.petPerchPct, 6, 94, DEFAULT_HAKIMI.petPerchPct),
        petSizePx: clamp(rawH.petSizePx, 180, 340, DEFAULT_HAKIMI.petSizePx),
        contextCompactBar: toBool(rawH.contextCompactBar, DEFAULT_HAKIMI.contextCompactBar),
        fileRevealMenu: toBool(rawH.fileRevealMenu, DEFAULT_HAKIMI.fileRevealMenu),
        starlightEffort: toBool(rawH.starlightEffort, DEFAULT_HAKIMI.starlightEffort),
        activeGalleryId: String(rawH.activeGalleryId || DEFAULT_HAKIMI.activeGalleryId),
        activeGalleryVariant: String(rawH.activeGalleryVariant || DEFAULT_HAKIMI.activeGalleryVariant),
      },
      motionTier: motionTier,
      themeMode: String(src.themeMode || cfgObj.themeMode || (globalObj && globalObj.themeMode) || 'dark').toLowerCase(),
      apiBase: apiBase,
      onQuickAction: onQuickAction,
      quotaSnapshot: src.quotaSnapshot || cfgObj.quotaSnapshot || null,
      contextStats: src.contextStats || cfgObj.contextStats || null,
    };
  }

  function buildSuiteCss() {
    return [
      '#' + SIDEBAR_ART_WRAP_ID + '{position:absolute!important;left:0!important;right:0!important;top:0;height:100%;pointer-events:none!important;z-index:0!important;overflow:hidden!important;contain:layout style!important;transition:opacity 0.25s ease!important;}',
      '#' + SIDEBAR_ART_ID + '{display:block!important;width:100%!important;height:100%!important;pointer-events:none!important;}',

      '#' + PEEK_ID + '{position:absolute!important;bottom:calc(100% - 1px)!important;left:clamp(32px,calc(var(--ds-hk-perch-pct,18%) - var(--ds-hk-peek-half,60px)),calc(100% - var(--ds-hk-peek-w,120px) - 32px))!important;width:var(--ds-hk-peek-w,120px)!important;height:var(--ds-hk-peek-h,108px)!important;z-index:32!important;pointer-events:none!important;user-select:none!important;-webkit-user-select:none!important;overflow:visible!important;contain:layout style!important;}',
      '#' + PEEK_ID + ' .ds-hk-peek-bridge{position:absolute!important;left:50%!important;bottom:-4px!important;width:var(--ds-hk-bridge-w,220px)!important;height:var(--ds-hk-bridge-h,174px)!important;transform:translateX(-50%)!important;border-radius:999px 999px 0 0!important;pointer-events:none!important;z-index:1!important;}',
      '#' + PEEK_ID + '.ds-hk-peek-open .ds-hk-peek-bridge,#' + PEEK_ID + ':focus-within .ds-hk-peek-bridge{pointer-events:auto!important;}',
      '#' + PEEK_ID + ' .ds-hk-peek-glow{position:absolute!important;left:50%!important;bottom:0!important;width:calc(var(--ds-hk-peek-w,120px) + 14px)!important;height:3.5px!important;transform:translateX(-50%)!important;border-radius:999px!important;background:linear-gradient(90deg,transparent 0%,rgba(142,206,255,0.72) 28%,rgba(232,186,255,0.78) 54%,rgba(246,170,224,0.66) 76%,transparent 100%)!important;filter:blur(0.9px)!important;pointer-events:none!important;z-index:4!important;opacity:0.84!important;transition:opacity 0.22s ease,width 0.22s ease!important;}',
      '#' + PEEK_ID + '.ds-hk-peek-open .ds-hk-peek-glow{width:calc(var(--ds-hk-peek-w,120px) + 34px)!important;opacity:1!important;}',
      '#' + PEEK_ID + ' .ds-hk-peek-cat{position:relative!important;z-index:3!important;display:block!important;width:var(--ds-hk-peek-w,120px)!important;height:var(--ds-hk-peek-h,108px)!important;padding:0!important;margin:0!important;border:none!important;background:transparent!important;cursor:grab!important;overflow:visible!important;clip-path:inset(-120px -120px 0px -120px)!important;pointer-events:auto!important;outline:none!important;transition:transform 0.16s ease!important;}',
      '#' + PEEK_ID + '.ds-hk-peek-dragging .ds-hk-peek-cat{cursor:grabbing!important;transition:none!important;}',
      '#' + PEEK_ID + '.ds-hk-peek-dragging .ds-hk-peek-orb{opacity:0!important;pointer-events:none!important;}',
      '#' + PEEK_ID + ' .ds-hk-peek-canvas{position:absolute!important;left:50%!important;bottom:0!important;margin-left:var(--ds-hk-cvs-ml,-132px)!important;width:var(--ds-hk-cvs-w,264px)!important;height:var(--ds-hk-cvs-h,156px)!important;pointer-events:none!important;user-select:none!important;filter:drop-shadow(0 0 5px rgba(154,198,255,0.34)) drop-shadow(0 3px 8px rgba(10,8,28,0.46))!important;transition:bottom 0.24s cubic-bezier(0.34,1.56,0.64,1),opacity 0.18s ease!important;}',
      '#' + PEEK_ID + '.ds-hk-peek-open .ds-hk-peek-canvas{bottom:3px!important;}',
      '@keyframes dsHkPeekHop{0%{transform:translateY(0) scale(1,1);}32%{transform:translateY(-13px) scale(0.95,1.06);}68%{transform:translateY(2px) scale(1.04,0.96);}100%{transform:translateY(0) scale(1,1);}}',
      '#' + PEEK_ID + '.ds-hk-peek-hop .ds-hk-peek-canvas{animation:dsHkPeekHop 0.44s cubic-bezier(0.34,1.56,0.64,1)!important;}',
      '#' + PEEK_ID + ' .ds-hk-peek-bubble{position:absolute!important;left:50%!important;bottom:var(--ds-hk-bub-y,122px)!important;transform:translateX(-50%) translateY(4px) scale(0.92)!important;width:max-content!important;max-width:300px!important;white-space:normal!important;text-align:center!important;word-break:break-word!important;padding:6px 13px!important;border-radius:14px!important;border:1px solid rgba(206,198,255,0.36)!important;background:linear-gradient(135deg,rgba(22,20,48,0.94),rgba(38,24,64,0.92))!important;color:rgba(244,246,255,0.96)!important;font-size:11.5px!important;line-height:1.42!important;box-shadow:0 6px 18px rgba(6,5,18,0.58)!important;pointer-events:none!important;opacity:0!important;z-index:8!important;transition:opacity 0.2s ease,transform 0.24s cubic-bezier(0.34,1.56,0.64,1),bottom 0.22s ease!important;}',
      '#' + PEEK_ID + '.ds-hk-peek-open .ds-hk-peek-bubble{bottom:var(--ds-hk-bub-open-y,160px)!important;}',
      '#' + PEEK_ID + ' .ds-hk-peek-bubble.ds-hk-bub-show{opacity:1!important;transform:translateX(-50%) translateY(0px) scale(1)!important;}',
      '#' + PEEK_ID + ' .ds-hk-peek-orb{position:absolute!important;left:50%!important;top:50%!important;width:30px!important;height:30px!important;margin:-15px 0 0 -15px!important;padding:0!important;border-radius:50%!important;border:1px solid rgba(206,198,255,0.36)!important;background:radial-gradient(circle at 32% 28%,rgba(44,38,76,0.90),rgba(16,14,34,0.88))!important;color:rgba(238,242,255,0.92)!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;cursor:pointer!important;z-index:5!important;opacity:0!important;pointer-events:none!important;box-shadow:0 4px 12px rgba(6,5,18,0.56)!important;transform:translate(0px,12px) scale(0.42)!important;transition:transform 0.28s cubic-bezier(0.34,1.56,0.64,1),opacity 0.20s ease,border-color 0.16s ease,color 0.16s ease!important;outline:none!important;font-size:13px!important;}',
      '#' + PEEK_ID + '.ds-hk-peek-open .ds-hk-peek-orb,#' + PEEK_ID + ':focus-within .ds-hk-peek-orb{opacity:1!important;pointer-events:auto!important;transform:translate(var(--ds-hk-ox,0px),var(--ds-hk-oy,-60px)) scale(1)!important;}',
      '#' + PEEK_ID + ' .ds-hk-peek-orb:hover{border-color:rgba(196,220,255,0.85)!important;color:#fff!important;transform:translate(var(--ds-hk-ox,0px),var(--ds-hk-oy,-60px)) scale(1.12)!important;}',
      '#' + PEEK_ID + ' .ds-hk-peek-orb[data-role="mat"]{--ds-hk-ox:var(--ds-hk-orb-1x,-76px);--ds-hk-oy:var(--ds-hk-orb-1y,-28px);transition-delay:0ms!important;}',
      '#' + PEEK_ID + ' .ds-hk-peek-orb[data-role="blur"]{--ds-hk-ox:var(--ds-hk-orb-2x,-46px);--ds-hk-oy:var(--ds-hk-orb-2y,-66px);transition-delay:22ms!important;}',
      '#' + PEEK_ID + ' .ds-hk-peek-orb[data-role="panel"]{--ds-hk-ox:var(--ds-hk-orb-3x,0px);--ds-hk-oy:var(--ds-hk-orb-3y,-81px);transition-delay:44ms!important;}',
      '#' + PEEK_ID + ' .ds-hk-peek-orb[data-role="dim"]{--ds-hk-ox:var(--ds-hk-orb-4x,46px);--ds-hk-oy:var(--ds-hk-orb-4y,-66px);transition-delay:66ms!important;}',
      '#' + PEEK_ID + ' .ds-hk-peek-orb[data-role="splash"]{--ds-hk-ox:var(--ds-hk-orb-5x,76px);--ds-hk-oy:var(--ds-hk-orb-5y,-28px);transition-delay:88ms!important;}',

      '#' + CTX_DOCK_ID + '{display:inline-flex!important;align-items:center!important;gap:6px!important;height:24px!important;padding:0 8px!important;border-radius:999px!important;border:1px solid rgba(196,204,255,0.28)!important;background:rgba(20,18,44,0.72)!important;color:rgba(238,242,255,0.92)!important;font-size:11px!important;line-height:1!important;user-select:none!important;z-index:20!important;}',
      '#' + CTX_DOCK_ID + ' .ds-hk-ctx-meter{display:inline-flex!important;align-items:center!important;gap:5px!important;font-variant-numeric:tabular-nums!important;}',
      '#' + CTX_DOCK_ID + ' .ds-hk-ctx-bar{width:38px!important;height:4px!important;border-radius:999px!important;background:rgba(255,255,255,0.14)!important;overflow:hidden!important;}',
      '#' + CTX_DOCK_ID + ' .ds-hk-ctx-fill{height:100%!important;width:var(--ds-hk-ctx-pct,0%)!important;background:linear-gradient(90deg,#8ec5ff,#d6a8ff)!important;transition:width 0.25s ease!important;}',
      '#' + CTX_DOCK_ID + ' .ds-hk-ctx-cache{opacity:0.78!important;font-size:10.5px!important;}',
      '#' + CTX_DOCK_ID + ' .ds-hk-ctx-compact-btn{display:inline-flex!important;align-items:center!important;gap:3px!important;height:18px!important;padding:0 7px!important;border-radius:999px!important;border:1px solid rgba(176,198,255,0.34)!important;background:rgba(104,132,232,0.24)!important;color:#eef2ff!important;font-size:10.5px!important;cursor:pointer!important;transition:background 0.16s ease,border-color 0.16s ease!important;}',
      '#' + CTX_DOCK_ID + ' .ds-hk-ctx-compact-btn:hover{background:rgba(128,156,248,0.40)!important;border-color:rgba(206,224,255,0.65)!important;}',

      '#' + FILE_MENU_ID + '{position:fixed!important;z-index:2147483646!important;min-width:210px!important;max-width:320px!important;padding:5px!important;border-radius:12px!important;border:1px solid rgba(206,198,255,0.34)!important;background:linear-gradient(155deg,rgba(20,18,44,0.96),rgba(30,22,56,0.95))!important;color:#eef2ff!important;box-shadow:0 12px 32px rgba(4,4,16,0.62)!important;font-size:12px!important;user-select:none!important;}',
      '#' + FILE_MENU_ID + ' .ds-hk-fcm-head{padding:5px 9px 6px!important;margin-bottom:4px!important;border-bottom:1px solid rgba(255,255,255,0.10)!important;font-size:11px!important;color:rgba(216,222,255,0.78)!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;}',
      '#' + FILE_MENU_ID + ' .ds-hk-fcm-item{display:flex!important;align-items:center!important;gap:8px!important;width:100%!important;padding:6px 9px!important;border:none!important;border-radius:8px!important;background:transparent!important;color:#eef2ff!important;font-size:12px!important;text-align:left!important;cursor:pointer!important;transition:background 0.14s ease!important;}',
      '#' + FILE_MENU_ID + ' .ds-hk-fcm-item:hover{background:rgba(156,184,255,0.18)!important;}',

      '#' + EFFORT_ID + '{display:inline-flex!important;align-items:center!important;gap:6px!important;height:24px!important;padding:0 8px!important;margin-left:6px!important;border-radius:999px!important;border:1px solid rgba(196,204,255,0.28)!important;background:rgba(22,20,46,0.66)!important;color:rgba(238,242,255,0.92)!important;font-size:11px!important;user-select:none!important;vertical-align:middle!important;}',
      '#' + EFFORT_ID + '[data-locked="1"]{opacity:0.55!important;cursor:not-allowed!important;}',
      '#' + EFFORT_ID + ' .ds-hk-ce-icon{display:inline-flex!important;align-items:center!important;color:#c8d8ff!important;}',
      '#' + EFFORT_ID + ' .ds-hk-ce-rail-box{position:relative!important;width:var(--ds-hk-ce-w,54px)!important;height:18px!important;cursor:pointer!important;display:inline-flex!important;align-items:center!important;}',
      '#' + EFFORT_ID + ' .ds-hk-ce-rail-bg{position:absolute!important;left:0!important;right:0!important;height:2px!important;border-radius:999px!important;background:rgba(206,214,255,0.24)!important;}',
      '#' + EFFORT_ID + ' .ds-hk-ce-rail-fill{position:absolute!important;left:0!important;width:var(--ds-hk-ce-pct,50%)!important;height:2px!important;border-radius:999px!important;background:linear-gradient(90deg,#9ec4ff,#e2b6ff)!important;}',
      '#' + EFFORT_ID + ' .ds-hk-ce-nodes{position:absolute!important;left:0!important;right:0!important;top:50%!important;height:0!important;pointer-events:none!important;}',
      '#' + EFFORT_ID + ' .ds-hk-ce-node{position:absolute!important;top:-3px!important;width:6px!important;height:6px!important;margin-left:-3px!important;transform:rotate(45deg)!important;border:1px solid rgba(206,214,255,0.45)!important;background:rgba(18,16,38,0.92)!important;}',
      '#' + EFFORT_ID + ' .ds-hk-ce-node.lit{border-color:#eef4ff!important;background:#c4d8ff!important;}',
      '#' + EFFORT_ID + ' .ds-hk-ce-thumb{position:absolute!important;left:var(--ds-hk-ce-pct,50%)!important;top:50%!important;width:9px!important;height:9px!important;margin:-4.5px 0 0 -4.5px!important;transform:rotate(45deg)!important;background:#f4f6ff!important;box-shadow:0 0 8px rgba(176,208,255,0.85)!important;pointer-events:none!important;}',
      '#' + EFFORT_ID + ' .ds-hk-ce-val{min-width:var(--ds-hk-ce-val-w,24px)!important;text-align:center!important;font-size:10.5px!important;font-weight:500!important;color:#dce6ff!important;}',
    ].join('\n');
  }

  // =========================================================================
  // Shared Geometry & Math for Sidebar Tectonic Crystal Monolith (Sub-module 1)
  // =========================================================================
  var AK_DARK = {
    pearl: [244, 242, 255],
    peri: [166, 186, 255],
    lav: [198, 184, 252],
    sakura: [234, 176, 224],
    slate: [118, 124, 182],
    obsA: [24, 18, 54],
    obsB: [13, 12, 34],
  };
  var AK_LIGHT = {
    pearl: [26, 46, 114],
    peri: [48, 120, 244],
    lav: [106, 98, 236],
    sakura: [204, 98, 184],
    slate: [118, 148, 214],
    obsA: [212, 228, 255],
    obsB: [164, 190, 242],
  };

  function rgbaStr(c, a) {
    var cl = Math.max(0, Math.min(1, a));
    return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + cl.toFixed(3) + ')';
  }

  function lerpRgb(c1, c2, t) {
    var k = Math.max(0, Math.min(1, t));
    return [c1[0] + (c2[0] - c1[0]) * k, c1[1] + (c2[1] - c1[1]) * k, c1[2] + (c2[2] - c1[2]) * k];
  }

  function agyOuter(u) {
    var s = Math.abs(u);
    var sgn = u < 0 ? -1 : 1;
    return {
      x: sgn * (0.405 * s - 0.235 * Math.pow(s, 2.2) + 0.315 * Math.pow(s, 4.5)),
      y: -0.50 + 0.96 * Math.pow(s, 1.94) - 0.05 * Math.pow(Math.max(0, s - 0.80), 1.75),
    };
  }

  function agyInner(u) {
    var s = Math.abs(u);
    var sgn = u < 0 ? -1 : 1;
    return {
      x: sgn * (0.225 * s + 0.155 * Math.pow(s, 3.05)),
      y: 0.045 + 0.435 * Math.pow(s, 1.86),
    };
  }

  // Precomputed ribbon LUT (zero Math.pow in render loop)
  var LUT_N = 128;
  var U_LUT = new Float32Array((LUT_N + 1) * 7);
  (function initLut() {
    for (var i = 0; i <= LUT_N; i++) {
      var u = -1 + (2 * i) / LUT_N;
      var sc = Math.abs(u);
      var pIn = agyInner(u);
      var pOut = agyOuter(u);
      var footRound = Math.sqrt(Math.max(0, 1 - Math.pow(sc, 9.2)));
      var capPush = (1 - footRound) * 0.026;
      var o = i * 7;
      U_LUT[o] = pIn.x;
      U_LUT[o + 1] = pIn.y;
      U_LUT[o + 2] = pOut.x;
      U_LUT[o + 3] = pOut.y;
      U_LUT[o + 4] = footRound;
      U_LUT[o + 5] = (u < 0 ? -1 : 1) * capPush;
      U_LUT[o + 6] = capPush * 0.92;
    }
  })();

  function agyLocalFast(u, v) {
    var uc = u < -1 ? -1 : u > 1 ? 1 : u;
    var fi = (uc + 1) * 0.5 * LUT_N;
    var i0 = fi >= LUT_N ? LUT_N - 1 : fi < 0 ? 0 : fi | 0;
    var f = fi - i0;
    var o0 = i0 * 7;
    var o1 = o0 + 7;
    var inX = U_LUT[o0] + (U_LUT[o1] - U_LUT[o0]) * f;
    var inY = U_LUT[o0 + 1] + (U_LUT[o1 + 1] - U_LUT[o0 + 1]) * f;
    var outX = U_LUT[o0 + 2] + (U_LUT[o1 + 2] - U_LUT[o0 + 2]) * f;
    var outY = U_LUT[o0 + 3] + (U_LUT[o1 + 3] - U_LUT[o0 + 3]) * f;
    var fr = U_LUT[o0 + 4] + (U_LUT[o1 + 4] - U_LUT[o0 + 4]) * f;
    var capX = U_LUT[o0 + 5] + (U_LUT[o1 + 5] - U_LUT[o0 + 5]) * f;
    var capY = U_LUT[o0 + 6] + (U_LUT[o1 + 6] - U_LUT[o0 + 6]) * f;
    var vEff = 0.5 + (v - 0.5) * fr;
    var vc = vEff < 0 ? 0 : vEff > 1 ? 1 : vEff;
    return {
      x: inX + (outX - inX) * vEff + capX,
      y: inY + (outY - inY) * vEff + capY,
      z: Math.sin(Math.PI * vc) * 0.07 - uc * uc * 0.045,
    };
  }

  function sampleClosedAgySilhouette(stepsTop, stepsCap) {
    var pts = [];
    var i, u, p, pOut, pIn, mx, my, dx, dy, rLen, tx, ty, a, ca, sa;
    for (i = 0; i <= stepsTop; i++) {
      u = -1 + (2 * i) / stepsTop;
      p = agyOuter(u);
      pts.push({ x: p.x, y: p.y });
    }
    pOut = agyOuter(1); pIn = agyInner(1);
    mx = (pOut.x + pIn.x) * 0.5; my = (pOut.y + pIn.y) * 0.5;
    dx = (pOut.x - pIn.x) * 0.5; dy = (pOut.y - pIn.y) * 0.5;
    rLen = Math.hypot(dx, dy) || 0.04;
    tx = rLen * 0.52; ty = rLen * 0.56;
    for (i = 1; i < stepsCap; i++) {
      a = (i / stepsCap) * Math.PI;
      ca = Math.cos(a); sa = Math.sin(a);
      pts.push({ x: mx + dx * ca + tx * sa, y: my + dy * ca + ty * sa });
    }
    for (i = 0; i <= stepsTop; i++) {
      u = 1 - (2 * i) / stepsTop;
      p = agyInner(u);
      pts.push({ x: p.x, y: p.y });
    }
    pIn = agyInner(-1); pOut = agyOuter(-1);
    mx = (pOut.x + pIn.x) * 0.5; my = (pOut.y + pIn.y) * 0.5;
    dx = (pIn.x - pOut.x) * 0.5; dy = (pIn.y - pOut.y) * 0.5;
    rLen = Math.hypot(dx, dy) || 0.04;
    tx = -rLen * 0.52; ty = rLen * 0.56;
    for (i = 1; i < stepsCap; i++) {
      a = (i / stepsCap) * Math.PI;
      ca = Math.cos(a); sa = Math.sin(a);
      pts.push({ x: mx + dx * ca + tx * sa, y: my + dy * ca + ty * sa });
    }
    return pts;
  }

  // Sutherland-Hodgman half-plane polygon clipper
  function clipPolyHalf(pts, nx, ny, d, sideSign) {
    var out = [];
    var n = pts.length;
    if (n < 3) return out;
    for (var i = 0; i < n; i++) {
      var a = pts[i];
      var b = pts[(i + 1) % n];
      var da = (nx * a.x + ny * a.y - d) * sideSign;
      var db = (nx * b.x + ny * b.y - d) * sideSign;
      if (da >= 0) out.push(a);
      if ((da >= 0 && db < 0) || (da < 0 && db >= 0)) {
        var t = da / (da - db);
        out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
      }
    }
    return out;
  }

  function polyStats(pts) {
    var area = 0, cx0 = 0, cy0 = 0;
    var n = pts.length;
    for (var i = 0; i < n; i++) {
      var a = pts[i], b = pts[(i + 1) % n];
      var cr = a.x * b.y - b.x * a.y;
      area += cr;
      cx0 += (a.x + b.x) * cr;
      cy0 += (a.y + b.y) * cr;
    }
    area *= 0.5;
    var absA = Math.abs(area);
    if (absA < 1e-6) return { area: 0, cx: 0, cy: 0 };
    return { area: absA, cx: cx0 / (6 * area), cy: cy0 / (6 * area) };
  }

  function makePrng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s ^ (s << 13)) >>> 0;
      s = (s ^ (s >>> 17)) >>> 0;
      s = (s ^ (s << 5)) >>> 0;
      return s / 4294967296;
    };
  }

  function buildBspCrystalData() {
    var rand = makePrng(20261209);
    var perm = new Uint8Array(512);
    var p = new Uint8Array(256);
    var i, j, tmp;
    for (i = 0; i < 256; i++) p[i] = i;
    for (i = 255; i > 0; i--) {
      j = Math.floor(rand() * (i + 1));
      tmp = p[i]; p[i] = p[j]; p[j] = tmp;
    }
    for (i = 0; i < 512; i++) perm[i] = p[i & 255];

    var baseA = sampleClosedAgySilhouette(44, 10);
    var faultAngles = [1.50, -0.62, 0.78, -1.08, 1.12, -0.36, 0.44, -0.84];
    var cells = [{ pts: baseA, depth: 0, sideTag: 0 }];

    // Primary oblique value-inversion fault
    var next = [];
    for (i = 0; i < cells.length; i++) {
      var L = clipPolyHalf(cells[i].pts, 0.9977, -0.068, -0.02 - 0.0095, -1);
      var R = clipPolyHalf(cells[i].pts, 0.9977, -0.068, -0.02 + 0.0095, 1);
      if (polyStats(L).area > 0.0012) next.push({ pts: L, depth: 1, sideTag: -1 });
      if (polyStats(R).area > 0.0012) next.push({ pts: R, depth: 1, sideTag: 1 });
    }
    cells = next;

    // Recursive BSP fracturing
    for (var step = 1; step < faultAngles.length; step++) {
      var ang = faultAngles[step];
      var nx = Math.cos(ang), ny = Math.sin(ang);
      var nextCells = [];
      for (i = 0; i < cells.length; i++) {
        var cell = cells[i];
        var st = polyStats(cell.pts);
        var nearCore = Math.hypot(st.cx, st.cy + 0.05) < 0.34;
        var minArea = nearCore ? 0.0062 : 0.0155;
        if (st.area < minArea || (step >= 5 && rand() < 0.45)) {
          nextCells.push(cell);
          continue;
        }
        var dCenter = nx * st.cx + ny * st.cy + (rand() - 0.5) * 0.05;
        var gap = 0.006 + (step < 3 ? 0.0032 : 0.0014);
        var A = clipPolyHalf(cell.pts, nx, ny, dCenter - gap, -1);
        var B = clipPolyHalf(cell.pts, nx, ny, dCenter + gap, 1);
        if (polyStats(A).area > 0.0010 && polyStats(B).area > 0.0010) {
          nextCells.push({ pts: A, depth: cell.depth + 1, sideTag: cell.sideTag });
          nextCells.push({ pts: B, depth: cell.depth + 1, sideTag: cell.sideTag });
        } else {
          nextCells.push(cell);
        }
      }
      cells = nextCells;
    }

    var plates = [];
    for (i = 0; i < cells.length; i++) {
      var c = cells[i];
      var cs = polyStats(c.pts);
      var isLit = c.sideTag < 0 ? (rand() < 0.88) : (rand() < 0.14);
      var fLen = Math.hypot(cs.cx, cs.cy - 0.06) || 1;
      var permShift = cs.area < 0.007 ? (0.008 + rand() * 0.014) : (rand() * 0.0045);
      var fx = cs.cx / fLen + (rand() - 0.5) * 0.32;
      var fy = (cs.cy - 0.06) / fLen + (rand() - 0.5) * 0.32;
      var pts = c.pts.map(function (pt) { return { x: pt.x + fx * permShift, y: pt.y + fy * permShift }; });
      var pcx = cs.cx + fx * permShift;
      var pcy = cs.cy + fy * permShift;
      var insetPts = cs.area > 0.0085
        ? pts.map(function (pt) { return { x: pcx + (pt.x - pcx) * 0.74, y: pcy + (pt.y - pcy) * 0.74 }; })
        : null;
      plates.push({
        pts: pts, insetPts: insetPts, cx: pcx, cy: pcy, area: cs.area,
        z: (isLit ? 0.028 : 0.010) + (rand() - 0.5) * 0.04,
        isLit: isLit,
        bright: isLit ? (0.14 + rand() * 0.20) : (0.56 + rand() * 0.24),
        isMicro: false, fx: fx, fy: fy,
        phase: rand() * Math.PI * 2,
        amp: 0.0025 + rand() * 0.0045,
        ox: 0, oy: 0, vx: 0, vy: 0, geometry: null,
      });
    }

    // Secondary razor-splinter cascade
    for (i = 0; i < 28; i++) {
      var isMicro = i >= 12;
      var u = -0.96 + (1.92 * ((i * 7) % 28)) / 27 + (rand() - 0.5) * 0.12;
      var base = agyLocalFast(u, rand() < 0.76 ? 1.0 : 0.0);
      var side = u < 0 ? -1 : 1;
      var dist = isMicro ? (0.02 + Math.pow(rand(), 1.2) * 0.30) : (0.03 + Math.pow(rand(), 1.4) * 0.18);
      var thrustAng = side < 0 ? (-1.16 + (rand() - 0.5) * 0.36) : (1.16 + (rand() - 0.5) * 0.36);
      var sx = base.x + side * dist * (0.50 + rand() * 0.75);
      var sy = base.y + (rand() - 0.5) * dist * 1.35 - 0.02;
      var len = isMicro ? (0.012 + Math.pow(rand(), 1.8) * 0.036) : (0.026 + Math.pow(rand(), 1.6) * 0.078);
      var wid = len * (0.14 + rand() * 0.20);
      var ca = Math.cos(thrustAng), sa = Math.sin(thrustAng);
      var pnx = -sa, pny = ca;
      var sPts = [
        { x: sx - ca * len * 0.55, y: sy - sa * len * 0.55 },
        { x: sx + ca * len * 0.10 + pnx * wid, y: sy + sa * len * 0.10 + pny * wid },
        { x: sx + ca * len * 0.65, y: sy + sa * len * 0.65 },
        { x: sx - ca * len * 0.12 - pnx * wid * 0.48, y: sy - sa * len * 0.12 - pny * wid * 0.48 },
      ];
      var sLit = sx < (-0.02 + sy * 0.068) ? rand() < 0.76 : rand() < 0.34;
      plates.push({
        pts: sPts, insetPts: null, cx: sx, cy: sy, area: isMicro ? 0.0005 : 0.0018,
        z: (rand() - 0.35) * 0.16, isLit: sLit,
        bright: sLit ? (0.18 + rand() * 0.26) : (0.52 + rand() * 0.24),
        isMicro: isMicro, fx: ca * side + (rand() - 0.5) * 0.28, fy: sa * side - 0.20,
        phase: rand() * Math.PI * 2,
        amp: isMicro ? (0.006 + rand() * 0.011) : (0.004 + rand() * 0.008),
        ox: 0, oy: 0, vx: 0, vy: 0, geometry: null,
      });
    }

    var traceSpecs = [
      { back: false, z: 0.08, w: 0.64, a: 0.50, pulse: true, spd: 0.14, pts: [[-0.045, -1.10], [-0.045, -0.66], [-0.008, -0.623], [-0.008, -0.15], [0.020, -0.122], [0.020, 0.44], [-0.028, 0.488], [-0.028, 1.00]] },
      { back: true, z: -0.04, w: 0.40, a: 0.24, pulse: true, spd: 0.11, pts: [[0.036, -1.14], [0.036, -0.52], [0.094, -0.462], [0.094, 0.18], [0.046, 0.228], [0.046, 1.06]] },
      { back: false, z: 0.10, w: 0.68, a: 0.54, pulse: true, spd: 0.17, pts: [[-0.25, -0.63], [-0.115, -0.495], [-0.115, -0.22], [-0.205, -0.13], [-0.205, 0.11]] },
      { back: false, z: 0.07, w: 0.56, a: 0.42, pulse: true, spd: 0.13, pts: [[0.58, -0.84], [0.58, -0.34], [0.36, -0.12], [0.36, 0.30], [0.49, 0.43], [0.49, 0.90]] },
      { back: true, z: -0.03, w: 0.44, a: 0.28, pulse: true, spd: 0.12, pts: [[-0.76, 0.64], [-0.46, 0.34], [-0.22, 0.34], [0.06, 0.06], [0.28, 0.06], [0.66, -0.32]] },
    ];
    var traces = traceSpecs.map(function (sp) {
      var segLens = [0], total = 0;
      for (var k = 1; k < sp.pts.length; k++) {
        total += Math.hypot(sp.pts[k][0] - sp.pts[k - 1][0], sp.pts[k][1] - sp.pts[k - 1][1]);
        segLens.push(total);
      }
      return {
        back: sp.back, z: sp.z, w: sp.w, a: sp.a, pulse: sp.pulse, spd: sp.spd,
        phase: rand(), pts: sp.pts, segLens: segLens, total: total || 1,
      };
    });

    var dust = [];
    for (i = 0; i < 48; i++) {
      dust.push({
        x: (rand() * 2 - 1) * 0.84, y: (rand() * 2 - 1) * 1.15, z: (rand() - 0.4) * 0.24,
        vy: -(0.012 + rand() * 0.028), vx: (rand() - 0.5) * 0.006,
        r: 0.45 + Math.pow(rand(), 2.2) * 1.35, tw: rand() * Math.PI * 2,
      });
    }

    return { perm: perm, plates: plates, traces: traces, dust: dust };
  }

  var AK_GX = [1, -1, 1, -1, 1, -1, 0, 0];
  var AK_GY = [1, 1, -1, -1, 0, 0, 1, -1];

  function akNoise(perm, x, y) {
    var xi = Math.floor(x), yi = Math.floor(y);
    var xf = x - xi, yf = y - yi;
    var X = xi & 255, Y = yi & 255;
    var u = xf * xf * xf * (xf * (xf * 6 - 15) + 10);
    var v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
    var aa = perm[perm[X] + Y] & 7;
    var ba = perm[perm[X + 1] + Y] & 7;
    var ab = perm[perm[X] + Y + 1] & 7;
    var bb = perm[perm[X + 1] + Y + 1] & 7;
    var x1 = (AK_GX[aa] * xf + AK_GY[aa] * yf) * (1 - u) + (AK_GX[ba] * (xf - 1) + AK_GY[ba] * yf) * u;
    var x2 = (AK_GX[ab] * xf + AK_GY[ab] * (yf - 1)) * (1 - u) + (AK_GX[bb] * (xf - 1) + AK_GY[bb] * (yf - 1)) * u;
    return x1 * (1 - v) + x2 * v;
  }

  function akFbm(perm, x, y) {
    return (
      akNoise(perm, x, y) * 0.56 +
      akNoise(perm, x * 2.07 + 7.3, y * 2.07 - 4.1) * 0.30 +
      akNoise(perm, x * 4.19 - 11.2, y * 4.19 + 9.4) * 0.14
    );
  }

  function createSuiteController(W, initialInput) {
    var doc = W.document;
    var state = {
      mounted: true,
      disposed: false,
      input: initialInput,
      modules: {
        sidebarCrystal: false,
        composerSnow: false,
        peekCat: false,
        contextCompactBar: false,
        fileRevealMenu: false,
        starlightEffort: false,
      },
    };

    var styleEl = null;
    var mutationObserver = null;
    var mutationDebounceTimer = 0;

    function isMotionOff() {
      if (state.input.motionTier === 'off') return true;
      try {
        if (typeof W.matchMedia === 'function' && W.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          return true;
        }
      } catch (_) {}
      return false;
    }

    function isLightMode() {
      if (state.input.hakimi.material === 'daylight') return true;
      if (state.input.themeMode === 'light') return true;
      return false;
    }

    function safeFetch(path, options) {
      var fn = typeof W.fetch === 'function' ? W.fetch : null;
      if (!fn) return Promise.resolve(null);
      var base = state.input.apiBase || '';
      var url = base ? (base + path) : path;
      try {
        return fn.call(W, url, options || {}).catch(function () { return null; });
      } catch (_) {
        return Promise.resolve(null);
      }
    }

    function isVisibleElement(el) {
      if (!el || !el.isConnected) return false;
      try {
        var r = el.getBoundingClientRect();
        if (!r || r.width < 12 || r.height < 12) return false;
        var cs = W.getComputedStyle(el);
        if (cs && (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity || '1') <= 0.02)) {
          return false;
        }
        return true;
      } catch (_) {
        return true;
      }
    }

    function findActiveComposer() {
      var sels = ['.surface-composer', '[data-ds-composer]', '[data-composer-card]', '[data-testid="composer"]'];
      for (var i = 0; i < sels.length; i++) {
        var list = doc.querySelectorAll(sels[i]);
        for (var j = 0; j < list.length; j++) {
          if (isVisibleElement(list[j])) return list[j];
        }
      }
      var ed = doc.querySelector('[data-lexical-editor], textarea, [contenteditable="true"]');
      if (ed && isVisibleElement(ed)) {
        return ed.closest('form, [data-ds-composer], [data-composer-card], .surface-composer') || ed.parentElement || null;
      }
      return null;
    }

    function findComposerEditor(composer) {
      var scope = composer || findActiveComposer() || doc;
      return scope.querySelector('[data-lexical-editor], [contenteditable="true"], textarea');
    }

    function isInsideComposer(target) {
      if (!target || typeof target.closest !== 'function') return false;
      return Boolean(target.closest('.surface-composer, [data-ds-composer], [data-composer-card], [data-lexical-editor], textarea'));
    }

    function ensureStyleInjected() {
      if (styleEl && styleEl.isConnected) return;
      var existing = doc.getElementById(STYLE_ID);
      if (existing) {
        styleEl = existing;
        return;
      }
      styleEl = doc.createElement('style');
      styleEl.id = STYLE_ID;
      styleEl.textContent = buildSuiteCss();
      (doc.head || doc.documentElement).appendChild(styleEl);
    }

    function removeStyle() {
      var el = styleEl || doc.getElementById(STYLE_ID);
      if (el && el.parentNode) {
        try { el.parentNode.removeChild(el); } catch (_) {}
      }
      styleEl = null;
    }

    // =========================================================================
    // Sub-module 1: Sidebar 60fps Fractured Crystal Sculpture (sidebarCrystal)
    // =========================================================================
    var crystal = {
      active: false,
      data: null,
      wrap: null,
      canvas: null,
      ctx: null,
      mistCanvas: null,
      mistKey: '',
      observer: null,
      w: 0,
      h: 0,
      dpr: 2,
      offscreen: false,
      rafId: 0,
      lastTs: 0,
      mouseX: -9999,
      mouseY: -9999,
      mouseActive: false,
      parX: 0,
      parY: 0,
      hoverGlow: 0,
      spinBoost: 0,
      fracPos: 0,
      fracVel: 0,
      waves: [],
      lastWaveRef: null,
      cachedRect: null,
      onMove: null,
      onLeave: null,
      onDown: null,
      onVis: null,
      onResize: null,
    };

    function crystalCancelRaf() {
      if (crystal.rafId) {
        try { W.cancelAnimationFrame(crystal.rafId); } catch (_) {}
        crystal.rafId = 0;
      }
    }

    function crystalThemeCol(pal, ly, mixPearl) {
      var k = Math.max(0, Math.min(1, (ly + 0.85) / 1.7));
      var base = k < 0.52
        ? lerpRgb(pal.peri, pal.lav, k / 0.52)
        : lerpRgb(pal.lav, pal.sakura, (k - 0.52) / 0.48);
      return mixPearl ? lerpRgb(base, pal.pearl, mixPearl) : base;
    }

    function crystalBuildMist(Wpx, Hpx, S, light) {
      var MW = Math.max(48, Math.round(Wpx * 0.5));
      var MH = Math.max(48, Math.round(Hpx * 0.5));
      if (!crystal.mistCanvas) crystal.mistCanvas = doc.createElement('canvas');
      crystal.mistCanvas.width = MW;
      crystal.mistCanvas.height = MH;
      var mc = crystal.mistCanvas.getContext('2d');
      if (!mc) return;
      var img = mc.createImageData(MW, MH);
      var d = img.data;
      var pal = light ? AK_LIGHT : AK_DARK;
      var cxm = MW * 0.5, cym = MH * 0.5, sm = Math.max(20, S * 0.5);
      var perm = crystal.data.perm;
      for (var y = 0; y < MH; y++) {
        var ly = (y - cym) / sm;
        var baseCol = crystalThemeCol(pal, ly, 0);
        for (var x = 0; x < MW; x++) {
          var lx = (x - cxm) / sm;
          var dA = Math.hypot(lx * 1.1, (ly + 0.03) * 0.78);
          var env = Math.exp(-dA * dA * 1.85);
          if (env < 0.03) continue;
          var wx = akFbm(perm, lx * 2.15 + 3.4, ly * 2.15 - 1.8);
          var wy = akFbm(perm, lx * 2.15 - 5.2, ly * 2.15 + 6.1);
          var n = akFbm(perm, lx * 2.4 + wx * 1.1, ly * 2.4 + wy * 1.1);
          var cloud = Math.max(0, Math.min(1, (n + 0.32) * 1.4));
          var density = Math.pow(cloud, 2.3) * env;
          if (density < 0.015) continue;
          var faultGlow = Math.exp(-Math.pow((lx - (-0.02 + ly * 0.068)) / 0.26, 2));
          var col = lerpRgb(pal.slate, baseCol, 0.35 + faultGlow * 0.55);
          var o = (y * MW + x) * 4;
          d[o] = col[0];
          d[o + 1] = col[1];
          d[o + 2] = col[2];
          d[o + 3] = Math.round(Math.min(0.28, density * 0.40) * 255);
        }
      }
      mc.putImageData(img, 0, 0);
    }

    function crystalSyncBounds() {
      if (!crystal.wrap || !crystal.canvas || !crystal.ctx) return;
      var sb = crystal.wrap.parentElement;
      if (!sb || !sb.isConnected) return;
      var rect = sb.getBoundingClientRect();
      var wInt = Math.max(0, Math.round(rect.width));
      var hInt = Math.max(0, Math.round(rect.height));
      if (wInt < 60 || hInt < 100) return;
      var dpr = Math.min(2, W.devicePixelRatio || 1);
      var cw = Math.round(wInt * dpr);
      var ch = Math.round(hInt * dpr);
      if (crystal.w !== wInt || crystal.h !== hInt || crystal.dpr !== dpr || crystal.canvas.width !== cw || crystal.canvas.height !== ch) {
        crystal.w = wInt;
        crystal.h = hInt;
        crystal.dpr = dpr;
        crystal.canvas.width = cw;
        crystal.canvas.height = ch;
        crystal.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      crystal.cachedRect = rect;
    }

    function crystalShouldRun() {
      if (state.disposed || !crystal.active) return false;
      if (doc.hidden || crystal.offscreen || isMotionOff()) return false;
      if (!crystal.canvas || !crystal.canvas.isConnected) return false;
      return true;
    }

    function crystalSchedule() {
      if (!crystalShouldRun()) {
        crystalCancelRaf();
        return;
      }
      if (!crystal.rafId) {
        crystal.rafId = W.requestAnimationFrame(crystalRenderFrame);
      }
    }

    function crystalRenderFrame(now) {
      crystal.rafId = 0;
      if (!crystalShouldRun()) return;
      if (!crystal.ctx || crystal.w < 60 || crystal.h < 100) {
        crystalSyncBounds();
        if (crystal.w < 60 || crystal.h < 100) return;
      }
      var dt = crystal.lastTs ? Math.min(0.06, Math.max(0.004, (now - crystal.lastTs) / 1000)) : 0.016;
      crystal.lastTs = now;
      var t = now / 1000;

      crystal.spinBoost *= Math.exp(-dt * 1.9);
      if (crystal.spinBoost < 1e-6) crystal.spinBoost = 0;
      var bloom = Math.min(1, crystal.spinBoost / 1.6);

      var Wpx = crystal.w, Hpx = crystal.h;
      var cx = Wpx * 0.5, cy = Hpx * 0.56;
      var S = Math.min(Wpx * 0.65, Hpx * 0.42);
      var light = isLightMode();
      var pal = light ? AK_LIGHT : AK_DARK;

      var inside = crystal.mouseActive && crystal.mouseX >= 0 && crystal.mouseX <= Wpx && crystal.mouseY >= 0 && crystal.mouseY <= Hpx;
      var damp = 1 - Math.exp(-dt * 5.0);
      crystal.parX += ((inside ? (crystal.mouseX - cx) / (Wpx * 0.5) : 0) - crystal.parX) * damp;
      crystal.parY += ((inside ? (crystal.mouseY - cy) / (Hpx * 0.5) : 0) - crystal.parY) * damp;
      crystal.hoverGlow += ((inside ? 1 : 0) - crystal.hoverGlow) * damp;
      if (!inside && crystal.hoverGlow < 1e-6) crystal.parX = crystal.parY = crystal.hoverGlow = 0;

      var targetFrac = crystal.hoverGlow * 0.34 + bloom * 1.20;
      var ff = (targetFrac - crystal.fracPos) * 30 - crystal.fracVel * 8.8;
      crystal.fracVel += ff * dt;
      crystal.fracPos += crystal.fracVel * dt;
      var gl = 1 + crystal.hoverGlow * 0.24 + bloom * 0.40;

      function pXY(lx, ly, z) {
        var zs = (z || 0) * (1 + crystal.fracPos * 0.35);
        return {
          x: cx + lx * S + crystal.parX * (zs * 100),
          y: cy + ly * S + crystal.parY * (zs * 74),
        };
      }

      var c = crystal.ctx;
      c.setTransform(crystal.dpr, 0, 0, crystal.dpr, 0, 0);
      c.clearRect(0, 0, Wpx, Hpx);

      // 1. Pre-baked mineral mist
      var mKey = Wpx + 'x' + Hpx + (light ? ':L' : ':D');
      if (crystal.mistKey !== mKey) {
        crystalBuildMist(Wpx, Hpx, S, light);
        crystal.mistKey = mKey;
      }
      if (crystal.mistCanvas) {
        c.save();
        c.globalAlpha = Math.min(0.92, (light ? 0.36 : 0.76) + 0.05 * Math.sin(t * 0.42) + bloom * 0.12);
        c.drawImage(crystal.mistCanvas, -crystal.parX * 6 - 6, -crystal.parY * 4 - 6, Wpx + 12, Hpx + 12);
        c.restore();
      }

      // 2. Seam glow
      var pCore = pXY(-0.02, -0.04, -0.02);
      var rg = c.createRadialGradient(pCore.x, pCore.y, 0, pCore.x, pCore.y, 0.56 * S);
      rg.addColorStop(0, rgbaStr(pal.lav, (light ? 0.16 : 0.12) + crystal.fracPos * 0.06 + bloom * 0.09));
      rg.addColorStop(0.55, rgbaStr(pal.peri, light ? 0.06 : 0.04));
      rg.addColorStop(1, rgbaStr(pal.peri, 0));
      c.fillStyle = rg;
      c.fillRect(0, 0, Wpx, Hpx);

      // 3. BSP fractured crystal slabs
      var newestWave = crystal.waves.length ? crystal.waves[crystal.waves.length - 1] : null;
      var clickX = null, clickY = null;
      if (newestWave && newestWave !== crystal.lastWaveRef) {
        crystal.lastWaveRef = newestWave;
        clickX = newestWave.x;
        clickY = newestWave.y;
      }

      var plates = crystal.data.plates;
      for (var i = 0; i < plates.length; i++) {
        var P = plates[i];
        var levY = Math.sin(t * 0.48 + P.phase) * P.amp;
        var levX = Math.cos(t * 0.36 + P.phase) * P.amp * 0.55;
        var sep = crystal.fracPos * 0.04;
        var pc = pXY(P.cx + levX + P.fx * sep, P.cy + levY + P.fy * sep, P.z);

        var fx = -22 * P.ox - 6.2 * P.vx;
        var fy = -22 * P.oy - 6.2 * P.vy;
        var pGlow = 0;
        if (inside) {
          var dx = pc.x + P.ox - crystal.mouseX;
          var dy = pc.y + P.oy - crystal.mouseY;
          var d2 = dx * dx + dy * dy;
          if (d2 < 5625 && d2 > 0.01) {
            var d = Math.sqrt(d2), inf = 1 - d / 75;
            fx += (dx / d) * 280 * inf * inf;
            fy += (dy / d) * 280 * inf * inf;
            pGlow = inf;
          }
        }
        if (clickX !== null) {
          var cdx = pc.x + P.ox - clickX;
          var cdy = pc.y + P.oy - clickY;
          var cd = Math.sqrt(cdx * cdx + cdy * cdy) + 12;
          var imp = Math.min(165, 4800 / (cd + 25));
          P.vx += (cdx / cd) * imp;
          P.vy += (cdy / cd) * imp;
        }
        P.vx += fx * dt; P.vy += fy * dt;
        P.ox += P.vx * dt; P.oy += P.vy * dt;

        var p0 = pXY(levX + P.fx * sep, levY + P.fy * sep, P.z);
        var tx = p0.x + P.ox, ty = p0.y + P.oy;
        var tint = crystalThemeCol(pal, P.cy, 0);
        var hi = crystalThemeCol(pal, P.cy, light ? 0.32 : 0.58);

        c.beginPath();
        for (var k = 0; k < P.pts.length; k++) {
          var vx = tx + P.pts[k].x * S;
          var vy = ty + P.pts[k].y * S;
          if (k === 0) c.moveTo(vx, vy);
          else c.lineTo(vx, vy);
        }
        c.closePath();
        c.fillStyle = P.isLit
          ? rgbaStr(hi, Math.min(0.74, (P.bright * (light ? 1.7 : 1.25) + pGlow * 0.24 + bloom * 0.14) * gl))
          : rgbaStr(pal.obsA, Math.min(0.88, P.bright + (light ? 0.14 : 0.05)));
        c.fill();
        c.lineWidth = P.isMicro ? 0.35 : 0.55;
        c.strokeStyle = rgbaStr(tint, (P.isLit ? 0.34 : 0.24) * gl + pGlow * 0.28);
        c.stroke();

        if (P.insetPts) {
          c.beginPath();
          for (var m = 0; m < P.insetPts.length; m++) {
            var ix = tx + P.insetPts[m].x * S;
            var iy = ty + P.insetPts[m].y * S;
            if (m === 0) c.moveTo(ix, iy);
            else c.lineTo(ix, iy);
          }
          c.closePath();
          c.lineWidth = 0.35;
          c.strokeStyle = rgbaStr(pal.pearl, 0.22 * gl + pGlow * 0.20);
          c.stroke();
        }
      }

      // 4. Stepped architectural traces & signal pulses
      var traces = crystal.data.traces;
      for (var ti = 0; ti < traces.length; ti++) {
        var T = traces[ti];
        c.beginPath();
        for (var tk = 0; tk < T.pts.length; tk++) {
          var tp = pXY(T.pts[tk][0], T.pts[tk][1], T.z);
          if (tk === 0) c.moveTo(tp.x, tp.y);
          else c.lineTo(tp.x, tp.y);
        }
        c.lineWidth = T.w;
        c.strokeStyle = rgbaStr(crystalThemeCol(pal, 0, T.back ? 0.15 : 0.45), T.a * gl);
        c.stroke();
      }

      // 5. Atmospheric stardust & click fault flash
      var dust = crystal.data.dust;
      for (var di = 0; di < dust.length; di++) {
        var dm = dust[di];
        dm.y += dm.vy * dt * (1 + crystal.spinBoost * 0.7);
        dm.x += dm.vx * dt;
        if (dm.y < -1.18) { dm.y = 1.18; }
        var dp = pXY(dm.x, dm.y, dm.z);
        var tw = 0.45 + 0.55 * Math.sin(t * 1.2 + dm.tw);
        c.fillStyle = rgbaStr(crystalThemeCol(pal, dm.y, 0.42), ((light ? 0.32 : 0.22) + bloom * 0.16) * tw);
        c.fillRect(dp.x, dp.y, dm.r, dm.r);
      }

      for (var wi = crystal.waves.length - 1; wi >= 0; wi--) {
        var wv = crystal.waves[wi];
        wv.r += wv.vr * dt;
        wv.alpha -= dt * 1.45;
        if (wv.alpha <= 0) {
          crystal.waves.splice(wi, 1);
          continue;
        }
        var wlen = wv.r * 0.85;
        c.strokeStyle = rgbaStr(pal.pearl, wv.alpha * 0.48);
        c.lineWidth = 0.7;
        c.beginPath();
        c.moveTo(wv.x - wlen * 0.6, wv.y + wlen * 0.8);
        c.lineTo(wv.x + wlen * 0.6, wv.y - wlen * 0.8);
        c.stroke();
      }

      crystalSchedule();
    }

    function findSidebarHost() {
      var sels = [
        '[data-slot="sidebar"]',
        '[role="navigation"].bg-sidebar',
        '[role="navigation"][aria-label="Sidebar"]',
        '[role="navigation"][aria-label="侧边栏"]',
        'aside',
        '[role="navigation"]',
      ];
      for (var i = 0; i < sels.length; i++) {
        var el = doc.querySelector(sels[i]);
        if (el && isVisibleElement(el)) return el;
      }
      return null;
    }

    function mountSidebarCrystal() {
      if (!state.input.hakimi.sidebarCrystal) {
        destroySidebarCrystal();
        return;
      }
      var sb = findSidebarHost();
      if (!sb) return;
      if (!crystal.data) crystal.data = buildBspCrystalData();

      var existingWrap = doc.getElementById(SIDEBAR_ART_WRAP_ID);
      if (!existingWrap || existingWrap.parentElement !== sb) {
        if (existingWrap && existingWrap.parentNode) existingWrap.parentNode.removeChild(existingWrap);
        var cs = W.getComputedStyle(sb);
        if (cs && cs.position === 'static') {
          sb.setAttribute('data-ds-hk-pos', '1');
          sb.style.position = 'relative';
        }
        crystal.wrap = doc.createElement('div');
        crystal.wrap.id = SIDEBAR_ART_WRAP_ID;
        crystal.canvas = doc.createElement('canvas');
        crystal.canvas.id = SIDEBAR_ART_ID;
        crystal.wrap.appendChild(crystal.canvas);
        sb.insertBefore(crystal.wrap, sb.firstChild);
        crystal.ctx = crystal.canvas.getContext('2d', { alpha: true });
        crystal.offscreen = false;
        if (typeof W.IntersectionObserver === 'function') {
          if (crystal.observer) crystal.observer.disconnect();
          crystal.observer = new W.IntersectionObserver(function (entries) {
            for (var i = 0; i < entries.length; i++) {
              if (entries[i].target !== crystal.canvas) continue;
              crystal.offscreen = !entries[i].isIntersecting;
              if (crystal.offscreen) crystalCancelRaf();
              else crystalSchedule();
            }
          });
          crystal.observer.observe(crystal.canvas);
        }
      } else {
        crystal.wrap = existingWrap;
        crystal.canvas = doc.getElementById(SIDEBAR_ART_ID);
        if (crystal.canvas && (!crystal.ctx || crystal.ctx.canvas !== crystal.canvas)) {
          crystal.ctx = crystal.canvas.getContext('2d', { alpha: true });
        }
      }

      if (!crystal.active) {
        crystal.active = true;
        crystal.onMove = function (ev) {
          if (!crystal.cachedRect || isMotionOff()) return;
          var r = crystal.cachedRect;
          if (ev.clientX < r.left - 32 || ev.clientX > r.right + 32 || ev.clientY < r.top - 32 || ev.clientY > r.bottom + 32) {
            crystal.mouseActive = false;
            return;
          }
          crystal.mouseX = ev.clientX - r.left;
          crystal.mouseY = ev.clientY - r.top;
          crystal.mouseActive = true;
          crystalSchedule();
        };
        crystal.onLeave = function () { crystal.mouseActive = false; };
        crystal.onDown = function (ev) {
          if (!crystal.canvas || isMotionOff()) return;
          if (ev.target && ev.target.closest && ev.target.closest('button, a, input, [role="button"]')) return;
          var r = crystal.canvas.getBoundingClientRect();
          if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) return;
          crystal.spinBoost = Math.min(4.5, crystal.spinBoost + 1.6);
          crystal.waves.push({ x: ev.clientX - r.left, y: ev.clientY - r.top, r: 6, vr: 145, alpha: 0.9 });
          crystalSchedule();
        };
        crystal.onVis = function () {
          if (doc.hidden || isMotionOff()) crystalCancelRaf();
          else { crystal.lastTs = 0; crystalSchedule(); }
        };
        crystal.onResize = function () { crystalSyncBounds(); };

        W.addEventListener('pointermove', crystal.onMove, { passive: true });
        W.addEventListener('pointerleave', crystal.onLeave, { passive: true });
        W.addEventListener('pointerdown', crystal.onDown, true);
        doc.addEventListener('visibilitychange', crystal.onVis);
        W.addEventListener('resize', crystal.onResize, { passive: true });
      }

      state.modules.sidebarCrystal = true;
      crystalSyncBounds();
      if (isMotionOff() || doc.hidden || crystal.offscreen) {
        crystalCancelRaf();
      } else {
        crystal.lastTs = 0;
        crystalSchedule();
      }
    }

    function destroySidebarCrystal() {
      crystalCancelRaf();
      if (crystal.observer) {
        try { crystal.observer.disconnect(); } catch (_) {}
        crystal.observer = null;
      }
      if (crystal.onMove) { W.removeEventListener('pointermove', crystal.onMove, { passive: true }); crystal.onMove = null; }
      if (crystal.onLeave) { W.removeEventListener('pointerleave', crystal.onLeave, { passive: true }); crystal.onLeave = null; }
      if (crystal.onDown) { W.removeEventListener('pointerdown', crystal.onDown, true); crystal.onDown = null; }
      if (crystal.onVis) { doc.removeEventListener('visibilitychange', crystal.onVis); crystal.onVis = null; }
      if (crystal.onResize) { W.removeEventListener('resize', crystal.onResize, { passive: true }); crystal.onResize = null; }

      if (crystal.canvas) {
        try { crystal.canvas.width = 0; crystal.canvas.height = 0; } catch (_) {}
      }
      if (crystal.mistCanvas) {
        try { crystal.mistCanvas.width = 0; crystal.mistCanvas.height = 0; } catch (_) {}
        crystal.mistCanvas = null;
      }
      var wrapEl = crystal.wrap || doc.getElementById(SIDEBAR_ART_WRAP_ID);
      if (wrapEl && wrapEl.parentElement && wrapEl.parentElement.getAttribute('data-ds-hk-pos') === '1') {
        wrapEl.parentElement.removeAttribute('data-ds-hk-pos');
        wrapEl.parentElement.style.position = '';
      }
      if (wrapEl && wrapEl.parentNode) {
        try { wrapEl.parentNode.removeChild(wrapEl); } catch (_) {}
      }
      crystal.wrap = null;
      crystal.canvas = null;
      crystal.ctx = null;
      crystal.mistKey = '';
      crystal.w = 0;
      crystal.h = 0;
      crystal.waves.length = 0;
      crystal.active = false;
      state.modules.sidebarCrystal = false;
    }

    // =========================================================================
    // Sub-module 2: Composer Snow Ridge Melt & Puff Hook (composerSnow)
    // =========================================================================
    var snow = {
      active: false,
      hooks: new Map(),
      heat: 0,
      visual: 1,
      lastStepMs: 0,
      lastTypeMs: 0,
      lastImpulseMs: 0,
      lastPuffMs: 0,
      cachedLen: null,
      onKeyDown: null,
      onInput: null,
    };

    function getComposerCleanLen() {
      var ed = findComposerEditor();
      if (!ed) return 0;
      var raw = typeof ed.value === 'string' ? ed.value : (ed.textContent || '');
      return raw.replace(/[\u200B-\u200D\uFEFF\n\r\s]/g, '').length;
    }

    function nudgeNativeSnowPuff(count) {
      var now = performance.now();
      if (now - snow.lastPuffMs < 75) return;
      snow.lastPuffMs = now;
      try {
        var snowEl = doc.querySelector('[data-testid="holiday-snow-overlay"]');
        if (!snowEl) return;
        var keys = Object.keys(snowEl);
        var fk = '';
        for (var k = 0; k < keys.length; k++) {
          if (keys[k].indexOf('__reactFiber$') === 0) { fk = keys[k]; break; }
        }
        var fib = fk ? snowEl[fk] : null;
        for (var i = 0; i < 6 && fib; i++) {
          var hk = fib.memoizedState;
          for (var j = 0; j < 24 && hk; j++) {
            var cur = hk.memoizedState && hk.memoizedState.current;
            if (cur && typeof cur === 'object' && typeof cur.puff === 'function') {
              cur.puff(count, 0.58);
              return;
            }
            hk = hk.next;
          }
          fib = fib.return;
        }
      } catch (_) {}
    }

    function bumpSnowTyping(deltaHeat, puffCount) {
      var now = performance.now();
      snow.lastTypeMs = now;
      if (now - snow.lastImpulseMs >= 42) {
        snow.lastImpulseMs = now;
        snow.heat = Math.min(1, snow.heat + deltaHeat);
      }
      if (puffCount > 0 && snow.visual > 0.04) {
        nudgeNativeSnowPuff(puffCount);
      }
    }

    function stepSnowRemain() {
      var now = performance.now();
      var rawDt = snow.lastStepMs > 0 ? Math.max(0.001, (now - snow.lastStepMs) / 1000) : 0.016;
      snow.lastStepMs = now;
      if (snow.cachedLen === null) snow.cachedLen = getComposerCleanLen();
      if (snow.heat > 0 && now - snow.lastTypeMs > 2200) {
        var decayWindow = Math.min(rawDt, (now - snow.lastTypeMs - 2200) / 1000);
        snow.heat = Math.max(0, snow.heat - decayWindow * 0.12);
      }
      var lenMelt = snow.cachedLen <= 0 ? 0 : Math.min(1, 0.22 + snow.cachedLen * 0.08);
      var targetMelt = Math.min(1, Math.max(snow.heat, lenMelt));
      var targetRemain = 1 - targetMelt;
      var rate = targetRemain < snow.visual ? 12.0 : 1.6;
      snow.visual += (targetRemain - snow.visual) * (1 - Math.exp(-rawDt * rate));
      if (snow.visual < 0.004) snow.visual = 0;
      if (snow.visual > 0.998) snow.visual = 1;
      return snow.visual;
    }

    function syncSnowCanvases() {
      if (typeof W.Path2D === 'undefined') return;
      if (!state.input.hakimi.composerSnow) {
        restoreAllSnowHooks();
        return;
      }
      snow.hooks.forEach(function (restore, cv) {
        if (!cv.isConnected || !cv.parentElement || cv.parentElement.getAttribute('data-testid') !== 'holiday-snow-overlay') {
          try { restore(); } catch (_) {}
          snow.hooks.delete(cv);
        }
      });
      var canvases = doc.querySelectorAll('[data-testid="holiday-snow-overlay"] > canvas');
      for (var i = 0; i < canvases.length; i++) {
        var cv = canvases[i];
        if (snow.hooks.has(cv)) continue;
        var context = null;
        try { context = cv.getContext('2d'); } catch (_) { continue; }
        if (!context || !Object.isExtensible(context)) continue;
        var undoList = [];
        ['fill', 'stroke'].forEach(function (methodName) {
          var original = context[methodName];
          var ownDesc = Object.getOwnPropertyDescriptor(context, methodName);
          var wrapped = function dsHakimiSnowDraw() {
            if (!(arguments[0] instanceof W.Path2D)) return original.apply(this, arguments);
            var s = methodName === 'fill' ? stepSnowRemain() : snow.visual;
            if (s >= 0.995) return original.apply(this, arguments);
            if (s <= 0.015) return undefined;
            var anchorY = Math.abs(parseFloat(cv.style.top) || -101) - 4.4;
            this.save();
            try {
              this.translate(0, anchorY);
              this.scale(1, s);
              this.translate(0, -anchorY);
              this.globalAlpha *= Math.min(1, s / 0.32);
              return original.apply(this, arguments);
            } finally {
              this.restore();
            }
          };
          context[methodName] = wrapped;
          undoList.push(function () {
            if (context[methodName] !== wrapped) return;
            if (ownDesc) Object.defineProperty(context, methodName, ownDesc);
            else delete context[methodName];
          });
        });
        snow.hooks.set(cv, function () {
          for (var u = 0; u < undoList.length; u++) {
            try { undoList[u](); } catch (_) {}
          }
        });
      }
    }

    function restoreAllSnowHooks() {
      snow.hooks.forEach(function (restore) {
        try { restore(); } catch (_) {}
      });
      snow.hooks.clear();
    }

    function mountComposerSnow() {
      if (!state.input.hakimi.composerSnow) {
        destroyComposerSnow();
        return;
      }
      if (!snow.active) {
        snow.active = true;
        snow.onKeyDown = function (ev) {
          if (!isInsideComposer(ev.target)) return;
          if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
          if (NON_TYPING_KEYS[ev.key]) return;
          if (ev.key === 'Enter' && !ev.shiftKey) {
            if (getComposerCleanLen() > 0) {
              snow.lastTypeMs = performance.now();
              snow.heat = 1;
            }
            return;
          }
          bumpSnowTyping(0.25, 4);
        };
        snow.onInput = function (ev) {
          if (!isInsideComposer(ev.target)) return;
          snow.cachedLen = null;
          bumpSnowTyping(0.25, 3);
        };
        doc.addEventListener('keydown', snow.onKeyDown, true);
        doc.addEventListener('input', snow.onInput, true);
        doc.addEventListener('compositionupdate', snow.onInput, true);
      }
      syncSnowCanvases();
      state.modules.composerSnow = true;
    }

    function destroyComposerSnow() {
      if (snow.onKeyDown) { doc.removeEventListener('keydown', snow.onKeyDown, true); snow.onKeyDown = null; }
      if (snow.onInput) {
        doc.removeEventListener('input', snow.onInput, true);
        doc.removeEventListener('compositionupdate', snow.onInput, true);
        snow.onInput = null;
      }
      restoreAllSnowHooks();
      snow.heat = 0;
      snow.visual = 1;
      snow.cachedLen = null;
      snow.active = false;
      state.modules.composerSnow = false;
    }

    // =========================================================================
    // Sub-module 3: Composer Peek Cat + 5 Hover Orbs + Pat Bubble & Audio (peekCat)
    // =========================================================================
    var peek = {
      active: false,
      wrap: null,
      canvas: null,
      ctx: null,
      cvsW: 264,
      cvsH: 156,
      perchPct: 18,
      patCount: 0,
      activeClip: null,
      clipReqId: 0,
      clipRaf: 0,
      frameTimer: 0,
      blinkTimer: 0,
      blinkStepTimers: [],
      idlePurgeTimer: 0,
      closeHaloTimer: 0,
      hopTimer: 0,
      bubbleTimer: 0,
      orbPulseTimers: [],
      dragCleanup: null,
      slideRaf: 0,
      imgCache: new Map(),
      manifestCache: null,
      manifestPromise: null,
      audioCtx: null,
      wavRawCache: new Map(),
      wavBufCache: new Map(),
      lastAudioAt: new Map(),
      onVis: null,
    };

    function getPeekMetrics(sizePx) {
      var sz = clamp(sizePx, 180, 340, 240);
      var scale = sz / 480;
      var catW = Math.round(236 * scale);
      var catH = Math.round(212 * scale);
      var cvsW = Math.round(528 * scale);
      var cvsH = Math.round(311 * scale);
      var halfW = Math.round(catW * 0.5);
      var halfH = Math.round(catH * 0.5);
      var R = Math.max(halfW + 22, halfH + 24);
      return {
        catW: catW, catH: catH, cvsW: cvsW, cvsH: cvsH, halfW: halfW,
        orb1X: -Math.round(R * 0.94), orb1Y: -Math.round(R * 0.34),
        orb2X: -Math.round(R * 0.57), orb2Y: -Math.round(R * 0.82),
        orb3X: 0, orb3Y: -Math.round(R * 1.00),
        orb4X: Math.round(R * 0.57), orb4Y: -Math.round(R * 0.82),
        orb5X: Math.round(R * 0.94), orb5Y: -Math.round(R * 0.34),
        bridgeW: catW + 124, bridgeH: catH + 80,
        bubY: catH + 14, bubOpenY: catH + 58,
      };
    }

    function applyPeekMetrics(el, resizeCanvas) {
      if (!el) return;
      var m = getPeekMetrics(state.input.hakimi.petSizePx);
      el.style.setProperty('--ds-hk-peek-w', m.catW + 'px');
      el.style.setProperty('--ds-hk-peek-h', m.catH + 'px');
      el.style.setProperty('--ds-hk-peek-half', m.halfW + 'px');
      el.style.setProperty('--ds-hk-cvs-w', m.cvsW + 'px');
      el.style.setProperty('--ds-hk-cvs-h', m.cvsH + 'px');
      el.style.setProperty('--ds-hk-cvs-ml', -Math.round(m.cvsW * 0.5) + 'px');
      el.style.setProperty('--ds-hk-orb-1x', m.orb1X + 'px');
      el.style.setProperty('--ds-hk-orb-1y', m.orb1Y + 'px');
      el.style.setProperty('--ds-hk-orb-2x', m.orb2X + 'px');
      el.style.setProperty('--ds-hk-orb-2y', m.orb2Y + 'px');
      el.style.setProperty('--ds-hk-orb-3x', m.orb3X + 'px');
      el.style.setProperty('--ds-hk-orb-3y', m.orb3Y + 'px');
      el.style.setProperty('--ds-hk-orb-4x', m.orb4X + 'px');
      el.style.setProperty('--ds-hk-orb-4y', m.orb4Y + 'px');
      el.style.setProperty('--ds-hk-orb-5x', m.orb5X + 'px');
      el.style.setProperty('--ds-hk-orb-5y', m.orb5Y + 'px');
      el.style.setProperty('--ds-hk-bridge-w', m.bridgeW + 'px');
      el.style.setProperty('--ds-hk-bridge-h', m.bridgeH + 'px');
      el.style.setProperty('--ds-hk-bub-y', m.bubY + 'px');
      el.style.setProperty('--ds-hk-bub-open-y', m.bubOpenY + 'px');
      if (resizeCanvas && peek.canvas && peek.ctx) {
        peek.cvsW = m.cvsW;
        peek.cvsH = m.cvsH;
        var bw = m.cvsW * 2;
        var bh = m.cvsH * 2;
        if (peek.canvas.width !== bw || peek.canvas.height !== bh) {
          peek.canvas.width = bw;
          peek.canvas.height = bh;
          peek.ctx.setTransform(2, 0, 0, 2, 0, 0);
        }
      }
    }

    function cancelPeekFrame() {
      if (peek.frameTimer) { clearTimeout(peek.frameTimer); peek.frameTimer = 0; }
      if (peek.clipRaf) { try { W.cancelAnimationFrame(peek.clipRaf); } catch (_) {} peek.clipRaf = 0; }
    }

    function clearPeekBlinkTimers() {
      if (peek.blinkTimer) { clearTimeout(peek.blinkTimer); peek.blinkTimer = 0; }
      for (var i = 0; i < peek.blinkStepTimers.length; i++) {
        clearTimeout(peek.blinkStepTimers[i]);
      }
      peek.blinkStepTimers.length = 0;
    }

    function purgePeekWebpSheets(keepList) {
      var keep = Array.isArray(keepList) ? keepList : [];
      peek.imgCache.forEach(function (img, key) {
        if (key.slice(-5) !== '.webp' || keep.indexOf(key) >= 0) return;
        peek.imgCache.delete(key);
        try { img.src = ''; } catch (_) {}
      });
    }

    function peekSheetsBase() {
      var base = state.input.apiBase || '';
      return (base ? base : '') + '/api/hakimi/assets/sheets/';
    }

    function loadPeekAsset(fileName, onLoad, onErr) {
      if (fileName.slice(-5) === '.webp' && peek.idlePurgeTimer) {
        clearTimeout(peek.idlePurgeTimer);
        peek.idlePurgeTimer = 0;
      }
      var cached = peek.imgCache.get(fileName);
      if (cached && cached.complete && cached.naturalWidth > 0) {
        if (onLoad) onLoad(cached);
        return cached;
      }
      if (cached && cached.__failed) {
        if (onErr) onErr();
        return cached;
      }
      if (cached) {
        if (onLoad) cached.addEventListener('load', function () { onLoad(cached); }, { once: true });
        if (onErr) cached.addEventListener('error', function () { onErr(); }, { once: true });
        return cached;
      }
      var im = new W.Image();
      im.decoding = 'async';
      if (onLoad) im.addEventListener('load', function () { onLoad(im); }, { once: true });
      im.addEventListener('error', function () {
        im.__failed = true;
        if (onErr) onErr();
      }, { once: true });
      im.src = peekSheetsBase() + encodeURIComponent(fileName);
      peek.imgCache.set(fileName, im);
      return im;
    }

    function drawPeekFallbackCat() {
      if (!peek.ctx) return;
      var c = peek.ctx;
      var w = peek.cvsW, h = peek.cvsH;
      c.clearRect(0, 0, w, h);
      var cx = w * 0.5, cy = h - 38;
      c.save();
      c.fillStyle = 'rgba(232, 236, 255, 0.92)';
      c.beginPath();
      c.ellipse(cx, cy + 8, 36, 26, 0, Math.PI, 0, false);
      c.fill();
      // Left & right cat ears
      c.beginPath();
      c.moveTo(cx - 28, cy - 8); c.lineTo(cx - 20, cy - 30); c.lineTo(cx - 6, cy - 16);
      c.moveTo(cx + 28, cy - 8); c.lineTo(cx + 20, cy - 30); c.lineTo(cx + 6, cy - 16);
      c.fill();
      c.fillStyle = 'rgba(42, 36, 78, 0.92)';
      c.beginPath();
      c.arc(cx - 12, cy - 2, 3, 0, Math.PI * 2);
      c.arc(cx + 12, cy - 2, 3, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    function drawPeekStill(fileName) {
      if (!peek.ctx) return;
      loadPeekAsset(
        fileName,
        function (loaded) {
          if (!peek.activeClip && peek.ctx && peek.canvas && peek.canvas.isConnected) {
            peek.ctx.clearRect(0, 0, peek.cvsW, peek.cvsH);
            peek.ctx.drawImage(loaded, 96, 4, 528, 311, 0, 0, peek.cvsW, peek.cvsH);
          }
        },
        function () {
          if (!peek.activeClip && fileName === 'rest.png') drawPeekFallbackCat();
        }
      );
    }

    function stopPeekClip(restoreRest) {
      peek.clipReqId += 1;
      cancelPeekFrame();
      peek.activeClip = null;
      if (restoreRest) {
        drawPeekStill('rest.png');
        if (peek.idlePurgeTimer) clearTimeout(peek.idlePurgeTimer);
        peek.idlePurgeTimer = setTimeout(function () {
          peek.idlePurgeTimer = 0;
          if (!peek.activeClip && !state.disposed) purgePeekWebpSheets();
        }, 8000);
      } else {
        if (peek.idlePurgeTimer) { clearTimeout(peek.idlePurgeTimer); peek.idlePurgeTimer = 0; }
        purgePeekWebpSheets();
      }
    }

    function ensurePeekManifest() {
      if (peek.manifestCache) return Promise.resolve(peek.manifestCache);
      if (peek.manifestPromise) return peek.manifestPromise;
      peek.manifestPromise = safeFetch('/api/hakimi/assets/sheets/manifest.json', { cache: 'no-store' })
        .then(function (r) { return r && r.ok ? r.json() : null; })
        .then(function (m) {
          if (m && m.clips) peek.manifestCache = m;
          return peek.manifestCache;
        })
        .catch(function () { return peek.manifestCache; })
        .then(function (res) {
          peek.manifestPromise = null;
          return res;
        });
      return peek.manifestPromise;
    }

    function playPeekClip(clipName, loop) {
      if (!peek.ctx || !peek.canvas || !peek.canvas.isConnected || isMotionOff() || doc.hidden) return;
      var req = ++peek.clipReqId;
      var launch = function () {
        if (req !== peek.clipReqId || state.disposed || !peek.ctx || !peek.canvas || !peek.canvas.isConnected) return;
        var rootMeta = peek.manifestCache || {};
        var meta = (rootMeta.clips && rootMeta.clips[clipName]) || null;
        var sheetFiles = (meta && Array.isArray(meta.files) && meta.files.length > 0)
          ? meta.files
          : [clipName + '_0.webp'];

        loadPeekAsset(
          sheetFiles[0],
          function (sheet0) {
            if (req !== peek.clipReqId || state.disposed || !peek.ctx || !peek.canvas || !peek.canvas.isConnected) return;
            cancelPeekFrame();
            // Compatible with both 8x6 (600x400) and 9x8 (450x300) sprite sheets
            var isCompact = sheet0.naturalWidth > 0 && sheet0.naturalWidth <= 4200;
            var cols = Number(meta && meta.cols) || Number(rootMeta.cols) || (isCompact ? 9 : 8);
            var fw = Number(meta && (meta.frameW || meta.frameWidth)) || Number(rootMeta.frameW) || (isCompact ? 450 : 600);
            var fh = Number(meta && (meta.frameH || meta.frameHeight)) || Number(rootMeta.frameH) || (isCompact ? 300 : 400);
            var framesPerSheet = Number(meta && meta.framesPerSheet) || Number(rootMeta.framesPerSheet) || (isCompact ? 72 : 48);
            var totalFrames = Math.min(
              Number(meta && meta.frames) || Number(rootMeta.frames) || sheetFiles.length * framesPerSheet,
              sheetFiles.length * framesPerSheet
            );
            var fps = Number(meta && meta.fps) || Number(rootMeta.fps) || (isCompact ? 10.5 : 12.13);
            var sxOff = Math.round(fw * (80 / 600));
            var syOff = Math.round(fh * (3 / 400));
            var sw = Math.round(fw * (440 / 600));
            var sh = Math.round(fh * (259 / 400));
            var sustain = loop ? PEEK_SUSTAIN_RANGES[clipName] : null;
            var loopStart = sustain ? Math.min(sustain[0], Math.max(0, totalFrames - 2)) : 0;
            var loopEnd = sustain ? Math.min(sustain[1], Math.max(0, totalFrames - 1)) : Math.max(0, totalFrames - 1);
            var loopSpan = Math.max(1, loopEnd - loopStart + 1);
            var neededFiles = sheetFiles.slice(0, 1 + Math.floor(loopEnd / framesPerSheet));
            purgePeekWebpSheets(neededFiles);
            var sheets = neededFiles.map(function (fn, idx) { return idx === 0 ? sheet0 : loadPeekAsset(fn); });
            var clip = { name: clipName, sheets: sheets, loop: Boolean(loop), startedAt: performance.now(), lastIdx: -1 };
            peek.activeClip = clip;

            var step = function (now) {
              if (peek.activeClip !== clip || state.disposed || !peek.ctx || !peek.canvas || !peek.canvas.isConnected) {
                peek.clipRaf = 0;
                return;
              }
              if (doc.hidden || isMotionOff()) {
                peek.clipRaf = 0;
                if (!clip.loop) peek.activeClip = null;
                return;
              }
              var elapsed = (now - clip.startedAt) / 1000;
              var rawIdx = Math.floor(elapsed * fps);
              if (!clip.loop && rawIdx >= totalFrames) {
                stopPeekClip(true);
                return;
              }
              var idx = !clip.loop
                ? rawIdx
                : (rawIdx <= loopEnd ? rawIdx : loopStart + ((rawIdx - loopStart) % loopSpan));
              if (idx !== clip.lastIdx) {
                var sIdx = Math.min(sheets.length - 1, Math.floor(idx / framesPerSheet));
                var localIdx = idx - sIdx * framesPerSheet;
                var activeImg = sheets[sIdx];
                if (activeImg && activeImg.complete && activeImg.naturalWidth > 0) {
                  clip.lastIdx = idx;
                  var col = localIdx % cols;
                  var row = (localIdx / cols) | 0;
                  peek.ctx.clearRect(0, 0, peek.cvsW, peek.cvsH);
                  peek.ctx.drawImage(activeImg, col * fw + sxOff, row * fh + syOff, sw, sh, 0, 0, peek.cvsW, peek.cvsH);
                }
              }
              var delay = clip.startedAt + ((rawIdx + 1) * 1000) / fps - performance.now() - 16;
              if (idx === clip.lastIdx && delay > 16) {
                peek.clipRaf = 0;
                peek.frameTimer = setTimeout(function () {
                  peek.frameTimer = 0;
                  if (peek.activeClip === clip && !state.disposed) {
                    peek.clipRaf = W.requestAnimationFrame(step);
                  }
                }, delay);
              } else {
                peek.clipRaf = W.requestAnimationFrame(step);
              }
            };
            peek.clipRaf = W.requestAnimationFrame(step);
          },
          function () {
            if (req === peek.clipReqId && clipName !== 'idle') {
              drawPeekStill('rest.png');
            }
          }
        );
      };
      if (peek.manifestCache) launch();
      else ensurePeekManifest().then(launch);
    }

    function schedulePeekBlink() {
      clearPeekBlinkTimers();
      if (state.disposed || !peek.active || isMotionOff()) return;
      peek.blinkTimer = setTimeout(function () {
        peek.blinkTimer = 0;
        if (state.disposed || !peek.active) return;
        if (!peek.activeClip && !doc.hidden && !isMotionOff()) {
          drawPeekStill('drowsy.png');
          peek.blinkStepTimers.push(setTimeout(function () { if (!peek.activeClip) drawPeekStill('sleep.png'); }, 55));
          peek.blinkStepTimers.push(setTimeout(function () { if (!peek.activeClip) drawPeekStill('drowsy.png'); }, 155));
          peek.blinkStepTimers.push(setTimeout(function () { if (!peek.activeClip) drawPeekStill('rest.png'); }, 220));
        }
        schedulePeekBlink();
      }, 3200 + Math.floor(Math.random() * 3200));
    }

    // Strict audio guard: NEVER create AudioContext when petSound === false or petVolume <= 0
    function closePeekAudioCtx() {
      if (peek.audioCtx) {
        try { peek.audioCtx.close(); } catch (_) {}
      }
      peek.audioCtx = null;
      peek.wavBufCache.clear();
    }

    function playPeekWav(wavName) {
      var h = state.input.hakimi;
      if (h.petSound === false || !(Number(h.petVolume) > 0)) return;
      if (!wavName || WAV_NAMES.indexOf(wavName) < 0) return;
      var now = performance.now();
      var prev = peek.lastAudioAt.get(wavName);
      if (typeof prev === 'number' && now - prev < 90) return;
      peek.lastAudioAt.set(wavName, now);

      var Ctx = W.AudioContext || W.webkitAudioContext;
      if (!Ctx) return;
      if (!peek.audioCtx || peek.audioCtx.state === 'closed') {
        try { peek.audioCtx = new Ctx(); } catch (_) { peek.audioCtx = null; return; }
      }
      var ac = peek.audioCtx;
      if (ac.state === 'suspended' && typeof ac.resume === 'function') {
        try { ac.resume().catch(function () {}); } catch (_) {}
      }
      var vol = clamp(h.petVolume, 0.01, 0.9, 0.34);

      var playBuffer = function (buf) {
        if (!buf || !peek.audioCtx || peek.audioCtx.state === 'closed' || state.disposed) return;
        try {
          var src = peek.audioCtx.createBufferSource();
          var gain = peek.audioCtx.createGain();
          src.buffer = buf;
          gain.gain.setValueAtTime(vol, peek.audioCtx.currentTime + 0.01);
          src.connect(gain);
          gain.connect(peek.audioCtx.destination);
          src.start(peek.audioCtx.currentTime + 0.01);
        } catch (_) {}
      };

      var cachedBuf = peek.wavBufCache.get(wavName);
      if (cachedBuf) {
        playBuffer(cachedBuf);
        return;
      }

      var raw = peek.wavRawCache.get(wavName);
      var decodeRaw = function (arrBuf) {
        if (!arrBuf || !peek.audioCtx || peek.audioCtx.state === 'closed') return;
        peek.audioCtx.decodeAudioData(arrBuf.slice(0))
          .then(function (decoded) {
            peek.wavBufCache.set(wavName, decoded);
            playBuffer(decoded);
          })
          .catch(function () {});
      };

      if (raw) {
        decodeRaw(raw);
        return;
      }
      safeFetch('/api/hakimi/assets/sounds/' + encodeURIComponent(wavName) + '.wav')
        .then(function (r) { return r && r.ok ? r.arrayBuffer() : null; })
        .then(function (buf) {
          if (!buf) return;
          peek.wavRawCache.set(wavName, buf);
          decodeRaw(buf);
        });
    }

    function buildPatBubbleMessage() {
      var q = state.input.quotaSnapshot;
      if (peek.patCount % 3 === 1 && q && typeof q.remainingPct === 'number') {
        return '⚡ 套餐剩余 ' + Math.round(q.remainingPct) + '% · 摸头 +1 ♥';
      }
      var now = new Date();
      var mmdd = (now.getMonth() + 1) * 100 + now.getDate();
      var festMap = {
        101: '🎆 元旦快乐！新年第一行代码零 Bug~',
        214: '💝 情人节快乐！哈基米陪你一起写代码~',
        501: '🌿 劳动节快乐！记得适度休息喵~',
        1001: '🏮 国庆快乐！愿灵感像烟花一样绽放~',
        1225: '🎄 圣诞快乐！顶沿积雪已经铺好啦~',
      };
      if (peek.patCount % 3 === 2 && festMap[mmdd]) {
        return festMap[mmdd];
      }
      var hr = now.getHours();
      if (hr >= 6 && hr < 10) return '🥐 早上好喵！吃顿热乎早餐再开工~';
      if (hr >= 11 && hr < 14) return '🍱 午饭时间到！先干饭再冲刺~';
      if (hr >= 17 && hr < 20) return '🍜 晚饭别忘了吃，代码跑得再快也要补充能量~';
      if (hr >= 23 || hr < 5) return '🌙 夜深啦，注意保护眼睛早点休息喵~';
      return '🐾 哈基米正在巡航，悬停我展开 5 枚快捷光球~';
    }

    function showPeekBubble(text, ms) {
      if (!text || !peek.wrap) return;
      var bub = peek.wrap.querySelector('.ds-hk-peek-bubble');
      if (!bub) return;
      bub.textContent = text;
      bub.classList.add('ds-hk-bub-show');
      if (peek.bubbleTimer) clearTimeout(peek.bubbleTimer);
      peek.bubbleTimer = setTimeout(function () {
        peek.bubbleTimer = 0;
        if (bub) bub.classList.remove('ds-hk-bub-show');
      }, ms || 3000);
    }

    function triggerQuickAction(action, payload) {
      var detail = Object.assign({ action: action }, payload || {});
      if (typeof state.input.onQuickAction === 'function') {
        try { state.input.onQuickAction(detail); } catch (_) {}
      }
      try {
        W.dispatchEvent(new W.CustomEvent('dreamskin:hakimi-quick-action', { detail: detail }));
      } catch (_) {}
      safeFetch('/api/hakimi/quick-action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(detail),
      });
    }

    function mountPeekCat() {
      if (!state.input.hakimi.peekCat) {
        destroyPeekCat();
        return;
      }
      var composer = findActiveComposer();
      if (!composer) return;

      var existing = doc.getElementById(PEEK_ID);
      if (existing && existing.parentElement === composer) {
        peek.wrap = existing;
        peek.perchPct = state.input.hakimi.petPerchPct;
        existing.style.setProperty('--ds-hk-perch-pct', peek.perchPct + '%');
        applyPeekMetrics(existing, true);
        if (state.input.hakimi.petSound === false || !(Number(state.input.hakimi.petVolume) > 0)) {
          closePeekAudioCtx();
        }
        state.modules.peekCat = true;
        return;
      }
      if (existing) destroyPeekCat();

      var cs = W.getComputedStyle(composer);
      if (cs && cs.position === 'static') {
        composer.setAttribute('data-ds-hk-cpos', '1');
        composer.style.position = 'relative';
      }

      var wrap = doc.createElement('div');
      wrap.id = PEEK_ID;
      peek.perchPct = state.input.hakimi.petPerchPct;
      wrap.style.setProperty('--ds-hk-perch-pct', peek.perchPct + '%');
      applyPeekMetrics(wrap, false);

      var openHalo = function () {
        if (peek.closeHaloTimer) { clearTimeout(peek.closeHaloTimer); peek.closeHaloTimer = 0; }
        wrap.classList.add('ds-hk-peek-open');
      };
      var scheduleCloseHalo = function () {
        if (peek.closeHaloTimer) clearTimeout(peek.closeHaloTimer);
        peek.closeHaloTimer = setTimeout(function () {
          peek.closeHaloTimer = 0;
          wrap.classList.remove('ds-hk-peek-open');
        }, 240);
      };

      var bridge = doc.createElement('div');
      bridge.className = 'ds-hk-peek-bridge';
      bridge.addEventListener('mouseenter', openHalo);
      bridge.addEventListener('mouseleave', scheduleCloseHalo);

      var glow = doc.createElement('div');
      glow.className = 'ds-hk-peek-glow';

      var bubble = doc.createElement('div');
      bubble.className = 'ds-hk-peek-bubble';

      var catBtn = doc.createElement('button');
      catBtn.type = 'button';
      catBtn.className = 'ds-hk-peek-cat';
      catBtn.setAttribute('aria-label', 'Hakimi');

      var initM = getPeekMetrics(state.input.hakimi.petSizePx);
      peek.cvsW = initM.cvsW;
      peek.cvsH = initM.cvsH;
      var cvs = doc.createElement('canvas');
      cvs.className = 'ds-hk-peek-canvas';
      cvs.width = initM.cvsW * 2;
      cvs.height = initM.cvsH * 2;
      var ctx = cvs.getContext('2d', { alpha: true });
      if (ctx) ctx.setTransform(2, 0, 0, 2, 0, 0);
      peek.canvas = cvs;
      peek.ctx = ctx;
      catBtn.appendChild(cvs);

      // Horizontal drag along composer top edge (--ds-hk-perch-pct)
      var dragging = false;
      var didDrag = false;
      var dragStartX = 0;
      var startRect = null;
      var grabOffX = 0;

      var detachDrag = function () {
        W.removeEventListener('pointermove', onDragMove, true);
        W.removeEventListener('pointerup', onDragEnd, true);
        W.removeEventListener('pointercancel', onDragEnd, true);
        peek.dragCleanup = null;
      };
      var onDragMove = function (ev) {
        if (!dragging || !startRect || startRect.width < 60) return;
        if (Math.abs(ev.clientX - dragStartX) > 4) {
          didDrag = true;
          wrap.classList.remove('ds-hk-peek-open');
          wrap.classList.add('ds-hk-peek-dragging');
        }
        if (!didDrag) return;
        var centerPx = ev.clientX - startRect.left - grabOffX;
        var pct = clamp((centerPx / startRect.width) * 100, 6, 94, peek.perchPct);
        peek.perchPct = Math.round(pct * 10) / 10;
        wrap.style.setProperty('--ds-hk-perch-pct', peek.perchPct + '%');
      };
      var onDragEnd = function () {
        detachDrag();
        if (!dragging) return;
        dragging = false;
        wrap.classList.remove('ds-hk-peek-dragging');
        if (didDrag) {
          triggerQuickAction('perch', { petPerchPct: Math.round(peek.perchPct) });
        }
      };

      catBtn.addEventListener('mouseenter', openHalo);
      catBtn.addEventListener('mouseleave', scheduleCloseHalo);
      catBtn.addEventListener('mousedown', function (e) { if (e.button === 0) e.preventDefault(); });
      catBtn.addEventListener('pointerdown', function (e) {
        if (e.button !== 0) return;
        dragging = true;
        didDrag = false;
        dragStartX = e.clientX;
        startRect = composer.getBoundingClientRect();
        var wrapR = wrap.getBoundingClientRect();
        grabOffX = e.clientX - (wrapR.left + wrapR.width * 0.5);
        detachDrag();
        W.addEventListener('pointermove', onDragMove, true);
        W.addEventListener('pointerup', onDragEnd, true);
        W.addEventListener('pointercancel', onDragEnd, true);
        peek.dragCleanup = detachDrag;
      });

      catBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        if (didDrag) { didDrag = false; return; }
        peek.patCount += 1;
        wrap.classList.remove('ds-hk-peek-hop');
        void wrap.offsetWidth;
        wrap.classList.add('ds-hk-peek-hop');
        if (peek.hopTimer) clearTimeout(peek.hopTimer);
        peek.hopTimer = setTimeout(function () {
          peek.hopTimer = 0;
          wrap.classList.remove('ds-hk-peek-hop');
        }, 460);
        playPeekClip('idle', false);
        showPeekBubble(buildPatBubbleMessage(), 3200);
        var wav = WAV_NAMES[(peek.patCount - 1) % WAV_NAMES.length];
        playPeekWav(wav);
      });

      var makeOrb = function (role, icon, title, onClick) {
        var btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'ds-hk-peek-orb';
        btn.setAttribute('data-role', role);
        btn.setAttribute('title', title);
        btn.setAttribute('aria-label', title);
        btn.textContent = icon;
        btn.addEventListener('mousedown', function (e) { e.preventDefault(); });
        btn.addEventListener('mouseenter', openHalo);
        btn.addEventListener('mouseleave', scheduleCloseHalo);
        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          onClick();
        });
        return btn;
      };

      var matOrder = ['crystal', 'velvet', 'aurora', 'daylight'];
      var matOrb = makeOrb('mat', '💎', '切换材质', function () {
        var idx = matOrder.indexOf(state.input.hakimi.material);
        var nextMat = matOrder[(idx + 1) % matOrder.length];
        state.input.hakimi.material = nextMat;
        showPeekBubble('💎 材质切换：' + nextMat, 2200);
        triggerQuickAction('material', { material: nextMat });
      });

      var blurOrb = makeOrb('blur', '💧', '切换背景模糊', function () {
        var nextBlur = (state.input.hakimi.bgBlurLevel + 1) % 4;
        state.input.hakimi.bgBlurLevel = nextBlur;
        showPeekBubble('💧 背景模糊档位：' + nextBlur, 2200);
        triggerQuickAction('blur', { bgBlurLevel: nextBlur });
      });

      var panelOrb = makeOrb('panel', '🎛️', '打开设置面板', function () {
        showPeekBubble('🎛️ 切换控制面板', 1800);
        triggerQuickAction('panel', {});
      });

      var dimOrb = makeOrb('dim', '🌙', '切换背景亮度', function () {
        var nextDim = (state.input.hakimi.bgDimLevel + 1) % 4;
        state.input.hakimi.bgDimLevel = nextDim;
        showPeekBubble('🌙 背景暗度档位：' + nextDim, 2200);
        triggerQuickAction('dim', { bgDimLevel: nextDim });
      });

      var splashOrb = makeOrb('splash', '✦', '试播晶体断层开屏', function () {
        showPeekBubble('✦ 正在启动晶体断层开屏…', 2200);
        triggerQuickAction('splash', { splashMode: state.input.hakimi.splashMode });
        playSplash({ apiBase: state.input.apiBase });
      });

      wrap.appendChild(bridge);
      wrap.appendChild(catBtn);
      wrap.appendChild(glow);
      wrap.appendChild(bubble);
      wrap.appendChild(matOrb);
      wrap.appendChild(blurOrb);
      wrap.appendChild(panelOrb);
      wrap.appendChild(dimOrb);
      wrap.appendChild(splashOrb);
      composer.appendChild(wrap);

      peek.wrap = wrap;
      peek.active = true;
      state.modules.peekCat = true;

      if (!peek.onVis) {
        peek.onVis = function () {
          if (doc.hidden) {
            cancelPeekFrame();
            clearPeekBlinkTimers();
          } else if (peek.active) {
            schedulePeekBlink();
          }
        };
        doc.addEventListener('visibilitychange', peek.onVis);
      }

      loadPeekAsset('drowsy.png');
      loadPeekAsset('sleep.png');
      drawPeekStill('rest.png');
      schedulePeekBlink();
    }

    function destroyPeekCat() {
      if (typeof peek.dragCleanup === 'function') {
        try { peek.dragCleanup(); } catch (_) {}
        peek.dragCleanup = null;
      }
      if (peek.slideRaf) { try { W.cancelAnimationFrame(peek.slideRaf); } catch (_) {} peek.slideRaf = 0; }
      if (peek.closeHaloTimer) { clearTimeout(peek.closeHaloTimer); peek.closeHaloTimer = 0; }
      if (peek.hopTimer) { clearTimeout(peek.hopTimer); peek.hopTimer = 0; }
      if (peek.bubbleTimer) { clearTimeout(peek.bubbleTimer); peek.bubbleTimer = 0; }
      for (var i = 0; i < peek.orbPulseTimers.length; i++) clearTimeout(peek.orbPulseTimers[i]);
      peek.orbPulseTimers.length = 0;
      clearPeekBlinkTimers();
      stopPeekClip(false);
      closePeekAudioCtx();
      if (peek.onVis) {
        doc.removeEventListener('visibilitychange', peek.onVis);
        peek.onVis = null;
      }
      if (peek.canvas) {
        try { peek.canvas.width = 0; peek.canvas.height = 0; } catch (_) {}
      }
      peek.imgCache.forEach(function (img) { try { img.src = ''; } catch (_) {} });
      peek.imgCache.clear();
      var el = peek.wrap || doc.getElementById(PEEK_ID);
      if (el && el.parentElement && el.parentElement.getAttribute('data-ds-hk-cpos') === '1') {
        el.parentElement.removeAttribute('data-ds-hk-cpos');
        el.parentElement.style.position = '';
      }
      if (el && el.parentNode) {
        try { el.parentNode.removeChild(el); } catch (_) {}
      }
      peek.wrap = null;
      peek.canvas = null;
      peek.ctx = null;
      peek.active = false;
      state.modules.peekCat = false;
    }

    // =========================================================================
    // Sub-module 4: Context Occupancy + One-Click /compact Dock (contextCompactBar)
    // =========================================================================
    var ctxDock = {
      active: false,
      el: null,
      flashTimer: 0,
      inFlight: false,
    };

    function formatTokShort(n) {
      var v = Number(n) || 0;
      if (v >= 1000000) return (v / 1000000).toFixed(v >= 10000000 ? 1 : 2) + 'M';
      if (v >= 100000) return Math.round(v / 1000) + 'K';
      if (v >= 1000) return (v / 1000).toFixed(1) + 'K';
      return String(Math.round(v));
    }

    function writeEditorText(ed, text) {
      if (!ed) return false;
      try {
        try { ed.focus({ preventScroll: true }); } catch (_) { ed.focus(); }
        if (ed.tagName === 'TEXTAREA' || ed.tagName === 'INPUT') {
          var proto = ed.tagName === 'TEXTAREA' ? W.HTMLTextAreaElement.prototype : W.HTMLInputElement.prototype;
          var desc = Object.getOwnPropertyDescriptor(proto, 'value');
          if (desc && desc.set) desc.set.call(ed, text);
          else ed.value = text;
          ed.dispatchEvent(new W.Event('input', { bubbles: true }));
          if (typeof ed.setSelectionRange === 'function') {
            ed.setSelectionRange(text.length, text.length);
          }
          return true;
        }
        var sel = W.getSelection ? W.getSelection() : null;
        if (sel) {
          var range = doc.createRange();
          range.selectNodeContents(ed);
          sel.removeAllRanges();
          sel.addRange(range);
        }
        if (typeof doc.execCommand === 'function') {
          doc.execCommand('insertText', false, text);
        } else {
          ed.textContent = text;
          ed.dispatchEvent(new W.Event('input', { bubbles: true }));
        }
        return true;
      } catch (_) {
        return false;
      }
    }

    function findSendButton(composer) {
      if (!composer) return null;
      return (
        composer.querySelector('[data-testid="input-send-button"]') ||
        composer.querySelector('[data-testid="send-button"]') ||
        composer.querySelector('button.agy-send-button') ||
        composer.querySelector('button[type="submit"]') ||
        null
      );
    }

    function flashCompactBtn(labelText) {
      if (!ctxDock.el) return;
      var btn = ctxDock.el.querySelector('.ds-hk-ctx-compact-btn');
      if (!btn) return;
      btn.textContent = labelText;
      if (ctxDock.flashTimer) clearTimeout(ctxDock.flashTimer);
      ctxDock.flashTimer = setTimeout(function () {
        ctxDock.flashTimer = 0;
        if (btn && btn.isConnected) btn.textContent = '/compact';
      }, 1500);
    }

    function triggerCompactCommand(guideOnly) {
      if (ctxDock.inFlight) return;
      var composer = findActiveComposer();
      var ed = findComposerEditor(composer);
      if (!ed) return;
      ctxDock.inFlight = true;
      try {
        writeEditorText(ed, '/compact');
        if (guideOnly) {
          flashCompactBtn('已填入');
          return;
        }
        var sendBtn = findSendButton(composer);
        if (sendBtn && !sendBtn.disabled && sendBtn.getAttribute('aria-disabled') !== 'true') {
          sendBtn.click();
          flashCompactBtn('已触发');
        } else {
          ed.dispatchEvent(new W.KeyboardEvent('keydown', {
            key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true,
          }));
          flashCompactBtn('已触发');
        }
      } finally {
        ctxDock.inFlight = false;
      }
    }

    function updateContextDockReadout() {
      if (!ctxDock.el) return;
      var cs = state.input.contextStats || {};
      var used = Number(cs.usedTokens || cs.used || 0);
      var limit = Number(cs.limitTokens || cs.limit || 200000);
      var pct = limit > 0 ? clamp((used / limit) * 100, 0, 100, 0) : 0;
      var cacheRate = cs.cacheHitRate !== undefined ? Math.round(clamp(Number(cs.cacheHitRate), 0, 100, 0)) : null;

      ctxDock.el.style.setProperty('--ds-hk-ctx-pct', pct.toFixed(1) + '%');
      var tokNode = ctxDock.el.querySelector('.ds-hk-ctx-tok');
      if (tokNode) {
        tokNode.textContent = used > 0 ? (formatTokShort(used) + '/' + formatTokShort(limit)) : 'CTX';
      }
      var cacheNode = ctxDock.el.querySelector('.ds-hk-ctx-cache');
      if (cacheNode) {
        cacheNode.textContent = cacheRate !== null ? ('缓存 ' + cacheRate + '%') : '';
        cacheNode.style.display = cacheRate !== null ? '' : 'none';
      }
    }

    function mountContextCompactBar() {
      if (!state.input.hakimi.contextCompactBar) {
        destroyContextCompactBar();
        return;
      }
      var composer = findActiveComposer();
      if (!composer) return;

      var existing = doc.getElementById(CTX_DOCK_ID);
      if (existing && composer.contains(existing)) {
        ctxDock.el = existing;
        ctxDock.active = true;
        state.modules.contextCompactBar = true;
        updateContextDockReadout();
        return;
      }
      if (existing) destroyContextCompactBar();

      var dock = doc.createElement('div');
      dock.id = CTX_DOCK_ID;

      var meter = doc.createElement('span');
      meter.className = 'ds-hk-ctx-meter';
      var tokSpan = doc.createElement('span');
      tokSpan.className = 'ds-hk-ctx-tok';
      tokSpan.textContent = 'CTX';
      var bar = doc.createElement('span');
      bar.className = 'ds-hk-ctx-bar';
      var fill = doc.createElement('span');
      fill.className = 'ds-hk-ctx-fill';
      bar.appendChild(fill);
      var cacheSpan = doc.createElement('span');
      cacheSpan.className = 'ds-hk-ctx-cache';
      meter.appendChild(tokSpan);
      meter.appendChild(bar);
      meter.appendChild(cacheSpan);

      var btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'ds-hk-ctx-compact-btn';
      btn.textContent = '/compact';
      btn.setAttribute('title', '左键一键压缩上下文；Shift+左键仅填入不发送');
      btn.addEventListener('mousedown', function (e) { e.preventDefault(); });
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        triggerCompactCommand(Boolean(e.shiftKey));
      });

      dock.appendChild(meter);
      dock.appendChild(btn);

      var toolbar = composer.querySelector('[data-testid="composer-toolbar"], .composer-toolbar, footer');
      if (toolbar) toolbar.appendChild(dock);
      else composer.appendChild(dock);

      ctxDock.el = dock;
      ctxDock.active = true;
      state.modules.contextCompactBar = true;
      updateContextDockReadout();
    }

    function destroyContextCompactBar() {
      if (ctxDock.flashTimer) { clearTimeout(ctxDock.flashTimer); ctxDock.flashTimer = 0; }
      var el = ctxDock.el || doc.getElementById(CTX_DOCK_ID);
      if (el && el.parentNode) {
        try { el.parentNode.removeChild(el); } catch (_) {}
      }
      ctxDock.el = null;
      ctxDock.active = false;
      ctxDock.inFlight = false;
      state.modules.contextCompactBar = false;
    }

    // =========================================================================
    // Sub-module 5: Conversation File Capsule Right-Click Reveal (fileRevealMenu)
    // =========================================================================
    var fileMenu = {
      active: false,
      onCtxMenu: null,
      onDismiss: null,
      onScroll: null,
      onBlur: null,
      closeTimer: 0,
    };

    function looksLikeLocalPath(raw) {
      if (typeof raw !== 'string') return false;
      var s = raw.trim();
      if (s.length < 2 || s.length > 800 || /[\r\n]/.test(s)) return false;
      if (/^file:\/\//i.test(s)) return true;
      if (/^(?:~\/|~\\)/.test(s)) return true;
      if (/^[A-Za-z]:[\\/]/.test(s)) return true;
      if (/^\/(?:Users|home|tmp|var|opt|etc|Volumes|Applications|private|mnt|root|srv|workspace)\//i.test(s)) return true;
      return false;
    }

    function extractFilePathFromNode(startNode) {
      if (!startNode || typeof startNode.closest !== 'function') return '';
      var excludeSel = '.monaco-editor, .xterm, textarea, input, [contenteditable="true"], .surface-composer, #' +
        FILE_MENU_ID + ', #' + PEEK_ID + ', #' + CTX_DOCK_ID + ', #' + EFFORT_ID;
      if (startNode.closest(excludeSel)) return '';

      var el = startNode;
      for (var d = 0; el && el !== doc.body && d < 7; d++, el = el.parentElement) {
        var dataFp = el.getAttribute('data-filepath') ||
          el.getAttribute('data-file-path') ||
          el.getAttribute('data-uri') ||
          el.getAttribute('data-path');
        if (dataFp && looksLikeLocalPath(dataFp)) return dataFp.trim();

        if (el.tagName === 'A') {
          var href = el.getAttribute('href') || '';
          if (/^file:\/\//i.test(href)) return href.trim();
        }

        var titleAttr = el.getAttribute('title') || '';
        if (titleAttr && looksLikeLocalPath(titleAttr)) return titleAttr.trim();

        if (el.classList && el.classList.contains('context-scope-mention')) {
          var inner = el.querySelector('[title], a[href^="file:"]');
          if (inner) {
            var cand = inner.getAttribute('title') || inner.getAttribute('href') || '';
            if (looksLikeLocalPath(cand)) return cand.trim();
          }
        }

        if (el.tagName === 'CODE' && (!el.parentElement || el.parentElement.tagName !== 'PRE')) {
          var txt = (el.textContent || '').trim();
          if (looksLikeLocalPath(txt)) return txt;
        }
      }
      return '';
    }

    function closeFileRevealMenu() {
      if (fileMenu.closeTimer) { clearTimeout(fileMenu.closeTimer); fileMenu.closeTimer = 0; }
      var m = doc.getElementById(FILE_MENU_ID);
      if (m && m.parentNode) {
        try { m.parentNode.removeChild(m); } catch (_) {}
      }
    }

    function mountFileRevealMenu() {
      if (!state.input.hakimi.fileRevealMenu) {
        destroyFileRevealMenu();
        return;
      }
      if (fileMenu.active) return;
      fileMenu.active = true;
      state.modules.fileRevealMenu = true;

      var isMac = typeof W.navigator !== 'undefined' && /Mac/i.test(W.navigator.platform || W.navigator.userAgent || '');
      var isWin = typeof W.navigator !== 'undefined' && /Win/i.test(W.navigator.platform || W.navigator.userAgent || '');

      fileMenu.onCtxMenu = function (ev) {
        if (ev.shiftKey) return;
        var rawPath = extractFilePathFromNode(ev.target);
        if (!rawPath) {
          closeFileRevealMenu();
          return;
        }
        ev.preventDefault();
        ev.stopPropagation();
        closeFileRevealMenu();

        var cleanDisplay = rawPath.replace(/^file:\/\/\/?/i, isWin ? '' : '/');
        try { cleanDisplay = decodeURIComponent(cleanDisplay); } catch (_) {}
        cleanDisplay = cleanDisplay.replace(/#L\d+(?:-L?\d+)?$/i, '');
        var parts = cleanDisplay.split(/[\\/]/).filter(Boolean);
        var baseName = parts.length ? parts[parts.length - 1] : cleanDisplay;

        var menu = doc.createElement('div');
        menu.id = FILE_MENU_ID;
        var head = doc.createElement('div');
        head.className = 'ds-hk-fcm-head';
        head.textContent = baseName;
        head.setAttribute('title', cleanDisplay);
        menu.appendChild(head);

        var addItem = function (ico, label, handler) {
          var b = doc.createElement('button');
          b.type = 'button';
          b.className = 'ds-hk-fcm-item';
          var sIco = doc.createElement('span');
          sIco.textContent = ico;
          var sTxt = doc.createElement('span');
          sTxt.textContent = label;
          b.appendChild(sIco);
          b.appendChild(sTxt);
          b.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            handler(sTxt);
          });
          menu.appendChild(b);
        };

        var callRevealApi = function (action, lblNode) {
          safeFetch('/api/hakimi/reveal-in-explorer', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ filePath: rawPath, action: action }),
          })
            .then(function (r) { return r && r.ok ? r.json() : null; })
            .then(function (d) {
              if (d && d.ok) {
                closeFileRevealMenu();
              } else if (lblNode) {
                lblNode.textContent = '文件不存在或已被移动';
                fileMenu.closeTimer = setTimeout(closeFileRevealMenu, 1000);
              }
            });
        };

        var revealLabel = isMac ? '在访达中显示' : (isWin ? '在资源管理器中显示' : '在文件管理器中显示');
        addItem('📂', revealLabel, function (lbl) { callRevealApi('reveal', lbl); });
        addItem('🚀', '系统默认打开', function (lbl) { callRevealApi('open', lbl); });
        addItem('📋', '复制完整路径', function (lbl) {
          try {
            if (W.navigator && W.navigator.clipboard && W.navigator.clipboard.writeText) {
              W.navigator.clipboard.writeText(cleanDisplay).catch(function () {});
            }
          } catch (_) {}
          lbl.textContent = '✓ 已复制路径';
          fileMenu.closeTimer = setTimeout(closeFileRevealMenu, 420);
        });

        doc.body.appendChild(menu);
        var mr = menu.getBoundingClientRect();
        var x = Math.max(8, Math.min(ev.clientX, (W.innerWidth || 1280) - mr.width - 10));
        var y = Math.max(8, Math.min(ev.clientY, (W.innerHeight || 800) - mr.height - 10));
        menu.style.left = x + 'px';
        menu.style.top = y + 'px';
      };

      fileMenu.onDismiss = function (ev) {
        var m = doc.getElementById(FILE_MENU_ID);
        if (!m) return;
        if (ev.type === 'keydown') {
          if (ev.key === 'Escape') closeFileRevealMenu();
          return;
        }
        if (ev.target && m.contains(ev.target)) return;
        closeFileRevealMenu();
      };
      fileMenu.onScroll = closeFileRevealMenu;
      fileMenu.onBlur = closeFileRevealMenu;

      doc.addEventListener('contextmenu', fileMenu.onCtxMenu, true);
      doc.addEventListener('pointerdown', fileMenu.onDismiss, true);
      doc.addEventListener('keydown', fileMenu.onDismiss, true);
      W.addEventListener('scroll', fileMenu.onScroll, true);
      W.addEventListener('blur', fileMenu.onBlur);
    }

    function destroyFileRevealMenu() {
      closeFileRevealMenu();
      if (fileMenu.onCtxMenu) { doc.removeEventListener('contextmenu', fileMenu.onCtxMenu, true); fileMenu.onCtxMenu = null; }
      if (fileMenu.onDismiss) {
        doc.removeEventListener('pointerdown', fileMenu.onDismiss, true);
        doc.removeEventListener('keydown', fileMenu.onDismiss, true);
        fileMenu.onDismiss = null;
      }
      if (fileMenu.onScroll) { W.removeEventListener('scroll', fileMenu.onScroll, true); fileMenu.onScroll = null; }
      if (fileMenu.onBlur) { W.removeEventListener('blur', fileMenu.onBlur); fileMenu.onBlur = null; }
      fileMenu.active = false;
      state.modules.fileRevealMenu = false;
    }

    // =========================================================================
    // Sub-module 6: Starlight Crystal Effort Slider (starlightEffort)
    // =========================================================================
    var effort = {
      active: false,
      wrap: null,
      dragging: false,
      dragCleanup: null,
      lastSig: '',
    };

    var EFFORT_LABELS = {
      minimal: '极低', low: '低', medium: '中', standard: '标准', high: '高', xhigh: '超高', max: '极限',
    };

    function hasExistingEffortOwner() {
      if (doc.getElementById('ds-effort-slider')) return true;
      if (doc.getElementById('ds-capsule-effort')) return true;
      var owner = doc.querySelector('[data-prism-effort-owner]');
      if (owner && owner.id !== EFFORT_ID) return true;
      return false;
    }

    function readEffortReactContext(btn) {
      if (!btn) return null;
      var keys = Object.keys(btn);
      var fk = '';
      for (var i = 0; i < keys.length; i++) {
        if (keys[i].indexOf('__reactFiber$') === 0 || keys[i].indexOf('__reactInternalInstance$') === 0) {
          fk = keys[i];
          break;
        }
      }
      if (!fk) return null;
      var cur = btn[fk];
      var locked = Boolean(btn.disabled);
      var ctxVal = null;
      for (var d = 0; cur && d < 28; d++) {
        var mp = cur.memoizedProps;
        if (mp && typeof mp === 'object') {
          if (mp.locked === true || mp.disabled === true) locked = true;
          var v = mp.value;
          if (v && typeof v === 'object' && typeof v.setSelectedModel === 'function' && v.effortIndex && typeof v.effortIndex.values === 'function') {
            ctxVal = v;
            break;
          }
        }
        cur = cur.return;
      }
      if (!ctxVal || ctxVal.hideThinkingEffort || !ctxVal.selectedModel) return null;
      var sel = ctxVal.selectedModel;
      var tierMap = null;
      var maps = Array.from(ctxVal.effortIndex.values());
      for (var mi = 0; mi < maps.length; mi++) {
        var m = maps[mi];
        if (!m || typeof m.entries !== 'function') continue;
        var entries = Array.from(m.entries());
        for (var ei = 0; ei < entries.length; ei++) {
          var opt = entries[ei][1];
          if (opt && ((sel.value !== undefined && opt.value === sel.value) || (sel.modelId && opt.modelId === sel.modelId) || (sel.label && opt.label === sel.label))) {
            tierMap = m;
            break;
          }
        }
        if (tierMap) break;
      }
      if (!tierMap || typeof tierMap.entries !== 'function') return null;

      var rawEntries = [];
      tierMap.forEach(function (opt, k) {
        if (opt && typeof k === 'string') rawEntries.push({ key: k.toLowerCase(), rawKey: k, opt: opt });
      });
      if (rawEntries.length < 2) return null;
      rawEntries.sort(function (a, b) {
        var ia = CANONICAL_EFFORTS.indexOf(a.key);
        var ib = CANONICAL_EFFORTS.indexOf(b.key);
        if (ia === -1 && ib === -1) return 0;
        if (ia === -1) return 1;
        if (ib === -1) return -1;
        return ia - ib;
      });
      var activeIdx = 0;
      for (var ai = 0; ai < rawEntries.length; ai++) {
        var eOpt = rawEntries[ai].opt;
        if ((sel.value !== undefined && eOpt.value === sel.value) || (sel.modelId && eOpt.modelId === sel.modelId) || (sel.label && eOpt.label === sel.label)) {
          activeIdx = ai;
          break;
        }
      }
      return { locked: locked, tiers: rawEntries, activeIdx: activeIdx, setSelectedModel: ctxVal.setSelectedModel };
    }

    function mountStarlightEffort() {
      if (!state.input.hakimi.starlightEffort) {
        destroyStarlightEffort();
        return;
      }
      // Single-owner mutex guard: never duplicate if another effort slider already owns this slot
      if (hasExistingEffortOwner()) {
        destroyStarlightEffort();
        return;
      }

      var composer = findActiveComposer();
      var scope = composer || doc;
      var btn = scope.querySelector('[data-testid="model-selector-trigger"], button[aria-label^="Select model"], button[aria-label^="选择模型"]');
      if (!btn) {
        destroyStarlightEffort();
        return;
      }

      var reactState = readEffortReactContext(btn);
      var tiers = reactState ? reactState.tiers : [
        { key: 'low', opt: { value: 'low' } },
        { key: 'medium', opt: { value: 'medium' } },
        { key: 'high', opt: { value: 'high' } },
      ];
      var activeIdx = reactState ? reactState.activeIdx : 1;
      var locked = reactState ? reactState.locked : false;

      var anchor = btn;
      for (var step = 0; step < 6 && anchor && anchor.parentElement; step++) {
        var pcs = W.getComputedStyle(anchor.parentElement);
        if (pcs && (pcs.display === 'flex' || pcs.display === 'inline-flex') && pcs.flexDirection !== 'column' && pcs.flexDirection !== 'column-reverse') {
          break;
        }
        anchor = anchor.parentElement;
      }
      var rowParent = anchor ? anchor.parentElement : null;
      if (!rowParent) return;

      var wrap = doc.getElementById(EFFORT_ID);
      if (!wrap || wrap.parentElement !== rowParent) {
        if (wrap) destroyStarlightEffort();
        wrap = doc.createElement('div');
        wrap.id = EFFORT_ID;
        wrap.setAttribute('data-prism-effort-owner', 'ch28-hakimi');
        var iconSpan = doc.createElement('span');
        iconSpan.className = 'ds-hk-ce-icon';
        iconSpan.textContent = '✦';
        var railBox = doc.createElement('div');
        railBox.className = 'ds-hk-ce-rail-box';
        var railBg = doc.createElement('div');
        railBg.className = 'ds-hk-ce-rail-bg';
        var railFill = doc.createElement('div');
        railFill.className = 'ds-hk-ce-rail-fill';
        var railNodes = doc.createElement('div');
        railNodes.className = 'ds-hk-ce-nodes';
        var railThumb = doc.createElement('div');
        railThumb.className = 'ds-hk-ce-thumb';
        railBox.appendChild(railBg);
        railBox.appendChild(railFill);
        railBox.appendChild(railNodes);
        railBox.appendChild(railThumb);
        var valSpan = doc.createElement('span');
        valSpan.className = 'ds-hk-ce-val';
        wrap.appendChild(iconSpan);
        wrap.appendChild(railBox);
        wrap.appendChild(valSpan);
        anchor.insertAdjacentElement('afterend', wrap);
        wrap.addEventListener('mousedown', function (e) { if (e.button === 0) { e.preventDefault(); e.stopPropagation(); } });
        wrap.addEventListener('click', function (e) { e.stopPropagation(); });
        railBox.addEventListener('pointerdown', function (e) {
          if (e.button !== 0 || wrap.getAttribute('data-locked') === '1') return;
          e.preventDefault();
          e.stopPropagation();
          var live = readEffortReactContext(btn);
          var liveTiers = live ? live.tiers : tiers;
          var maxIdx = Math.max(1, liveTiers.length - 1);
          var startRect = railBox.getBoundingClientRect();
          effort.dragging = true;

          var readRel = function (clientX) {
            if (startRect.width <= 4) return activeIdx / maxIdx;
            return clamp((clientX - startRect.left) / startRect.width, 0, 1, 0.5);
          };

          // Zero re-render during drag: only mutates CSS variable --ds-hk-ce-pct
          var applyVisual = function (rel, snap, commit) {
            var nearest = Math.max(0, Math.min(maxIdx, Math.round(rel * maxIdx)));
            var tier = liveTiers[nearest];
            if (!tier) return;
            var pct = (snap ? (nearest / maxIdx) : rel) * 100;
            wrap.style.setProperty('--ds-hk-ce-pct', pct.toFixed(1) + '%');
            wrap.setAttribute('data-tier', tier.key);
            var valEl = wrap.querySelector('.ds-hk-ce-val');
            if (valEl) valEl.textContent = EFFORT_LABELS[tier.key] || tier.key.toUpperCase();
            var nds = railBox.querySelectorAll('.ds-hk-ce-node');
            for (var ni = 0; ni < nds.length; ni++) nds[ni].classList.toggle('lit', ni <= nearest);
            if (commit) {
              activeIdx = nearest;
              if (live && typeof live.setSelectedModel === 'function') {
                try { live.setSelectedModel(tier.opt); } catch (_) {}
              } else {
                triggerQuickAction('effort', { tier: tier.key });
              }
            }
          };

          applyVisual(readRel(e.clientX), false, false);
          var onMove = function (ev) { applyVisual(readRel(ev.clientX), false, false); };
          var onUp = function (ev) {
            W.removeEventListener('pointermove', onMove, true);
            W.removeEventListener('pointerup', onUp, true);
            W.removeEventListener('pointercancel', onUp, true);
            effort.dragCleanup = null;
            effort.dragging = false;
            applyVisual(readRel(ev.clientX), true, true);
          };
          W.addEventListener('pointermove', onMove, true);
          W.addEventListener('pointerup', onUp, true);
          W.addEventListener('pointercancel', onUp, true);
          effort.dragCleanup = function () {
            W.removeEventListener('pointermove', onMove, true);
            W.removeEventListener('pointerup', onUp, true);
            W.removeEventListener('pointercancel', onUp, true);
          };
        });
        effort.lastSig = '';
      }

      if (effort.dragging) return;
      var maxI = Math.max(1, tiers.length - 1);
      var pctStr = ((activeIdx / maxI) * 100).toFixed(1) + '%';
      var activeTier = tiers[activeIdx] || tiers[0];
      var sig = tiers.map(function (t) { return t.key; }).join(',') + '|' + activeIdx + '|' + (locked ? 1 : 0);
      if (sig !== effort.lastSig) {
        effort.lastSig = sig;
        wrap.style.setProperty('--ds-hk-ce-w', tiers.length >= 4 ? '66px' : '50px');
        wrap.style.setProperty('--ds-hk-ce-pct', pctStr);
        wrap.setAttribute('data-tier', activeTier ? activeTier.key : 'medium');
        wrap.setAttribute('data-locked', locked ? '1' : '0');
        var valNode = wrap.querySelector('.ds-hk-ce-val');
        if (valNode && activeTier) valNode.textContent = EFFORT_LABELS[activeTier.key] || activeTier.key.toUpperCase();
        var nodesBox = wrap.querySelector('.ds-hk-ce-nodes');
        if (nodesBox) {
          while (nodesBox.firstChild) nodesBox.removeChild(nodesBox.firstChild);
          for (var i = 0; i < tiers.length; i++) {
            var nd = doc.createElement('span');
            nd.className = 'ds-hk-ce-node' + (i <= activeIdx ? ' lit' : '');
            nd.style.left = ((i / maxI) * 100).toFixed(1) + '%';
            nodesBox.appendChild(nd);
          }
        }
      }

      effort.wrap = wrap;
      effort.active = true;
      state.modules.starlightEffort = true;
    }

    function destroyStarlightEffort() {
      if (typeof effort.dragCleanup === 'function') {
        try { effort.dragCleanup(); } catch (_) {}
        effort.dragCleanup = null;
      }
      effort.dragging = false;
      effort.lastSig = '';
      var el = effort.wrap || doc.getElementById(EFFORT_ID);
      if (el && el.parentNode) {
        try { el.parentNode.removeChild(el); } catch (_) {}
      }
      effort.wrap = null;
      effort.active = false;
      state.modules.starlightEffort = false;
    }

    // =========================================================================
    // Orchestration: Sync, Debounced MutationObserver, Update & Idempotent Destroy
    // =========================================================================
    function syncAllModules() {
      if (state.disposed) return;
      if (!state.input.hakimi.enabled) {
        destroy();
        return;
      }
      ensureStyleInjected();
      mountSidebarCrystal();
      mountComposerSnow();
      mountPeekCat();
      mountContextCompactBar();
      mountFileRevealMenu();
      mountStarlightEffort();
    }

    function startObserver() {
      if (mutationObserver || typeof W.MutationObserver !== 'function' || !doc.body) return;
      mutationObserver = new W.MutationObserver(function () {
        if (state.disposed || mutationDebounceTimer) return;
        mutationDebounceTimer = setTimeout(function () {
          mutationDebounceTimer = 0;
          if (!state.disposed) syncAllModules();
        }, 180);
      });
      try {
        mutationObserver.observe(doc.body, { childList: true, subtree: true });
      } catch (_) {}
    }

    function stopObserver() {
      if (mutationDebounceTimer) { clearTimeout(mutationDebounceTimer); mutationDebounceTimer = 0; }
      if (mutationObserver) {
        try { mutationObserver.disconnect(); } catch (_) {}
        mutationObserver = null;
      }
    }

    function update(nextCfg, opts) {
      if (state.disposed) return false;
      var parsed = extractInput(nextCfg, opts);
      state.input = parsed;
      if (!parsed.hakimi.enabled) {
        destroy();
        return false;
      }
      syncAllModules();
      return true;
    }

    function destroy() {
      if (state.disposed) return;
      state.disposed = true;
      state.mounted = false;
      stopObserver();
      destroySidebarCrystal();
      destroyComposerSnow();
      destroyPeekCat();
      destroyContextCompactBar();
      destroyFileRevealMenu();
      destroyStarlightEffort();
      removeStyle();
      var splashEl = doc.getElementById(SPLASH_SCRIPT_ID);
      if (splashEl && splashEl.parentNode) {
        try { splashEl.parentNode.removeChild(splashEl); } catch (_) {}
      }
    }

    function getState() {
      return {
        version: VERSION,
        mounted: state.mounted && !state.disposed,
        enabled: Boolean(state.input.hakimi.enabled),
        motionTier: state.input.motionTier,
        modules: Object.assign({}, state.modules),
        snowHooksCount: snow.hooks.size,
        audioContextCreated: Boolean(peek.audioCtx),
      };
    }

    syncAllModules();
    startObserver();

    return {
      update: update,
      destroy: destroy,
      getState: getState,
    };
  }

  function playSplash(opts) {
    var W = root;
    if (!W || !W.document) return Promise.resolve(false);
    var doc = W.document;
    var o = opts && typeof opts === 'object' ? opts : {};
    if (W.__dsHakimiSplash && typeof W.__dsHakimiSplash.replay === 'function') {
      try { W.__dsHakimiSplash.replay(); return Promise.resolve(true); } catch (_) {}
    }
    var apiBase = sanitizeApiBase(o.apiBase || (activeController ? '' : ''));
    var scriptUrl = (apiBase ? apiBase : '') + '/api/hakimi/splash.js';
    return new Promise(function (resolve) {
      var prev = doc.getElementById(SPLASH_SCRIPT_ID);
      if (prev && prev.parentNode) {
        try { prev.parentNode.removeChild(prev); } catch (_) {}
      }
      var sc = doc.createElement('script');
      sc.id = SPLASH_SCRIPT_ID;
      sc.async = true;
      sc.src = scriptUrl;
      sc.onload = function () { resolve(true); };
      sc.onerror = function () { resolve(false); };
      (doc.head || doc.documentElement).appendChild(sc);
    });
  }

  function destroy() {
    if (activeController && typeof activeController.destroy === 'function') {
      try { activeController.destroy(); } catch (_) {}
    }
    activeController = null;
  }

  function mount(cfg, opts) {
    destroy();
    if (!root || !root.document) return false;
    var parsed = extractInput(cfg, opts);
    if (!parsed.hakimi.enabled) return false;
    activeController = createSuiteController(root, parsed);
    return true;
  }

  function update(cfg, opts) {
    var parsed = extractInput(cfg, opts);
    if (!parsed.hakimi.enabled) {
      destroy();
      return false;
    }
    if (!activeController) {
      return mount(cfg, opts);
    }
    return activeController.update(cfg, opts);
  }

  function getState() {
    if (!activeController) {
      return {
        version: VERSION,
        mounted: false,
        enabled: false,
        motionTier: 'standard',
        modules: {
          sidebarCrystal: false,
          composerSnow: false,
          peekCat: false,
          contextCompactBar: false,
          fileRevealMenu: false,
          starlightEffort: false,
        },
        snowHooksCount: 0,
        audioContextCreated: false,
      };
    }
    return activeController.getState();
  }

  var publicApi = {
    version: VERSION,
    id: CHANNEL_ID,
    mount: mount,
    update: update,
    destroy: destroy,
    getState: getState,
    playSplash: playSplash,
  };

  if (root && typeof root === 'object') {
    if (root[GLOBAL_KEY] && typeof root[GLOBAL_KEY].destroy === 'function') {
      try { root[GLOBAL_KEY].destroy(); } catch (_) {}
    }
    root[GLOBAL_KEY] = publicApi;
    root[CHANNEL_NS] = publicApi;

    if (typeof root.document !== 'undefined' && root.__PRISM_CONFIG__) {
      mount(root.__PRISM_CONFIG__);
    }
  }

  if (typeof module === 'object' && module && module.exports) {
    module.exports = publicApi;
  }
  return publicApi;
})(typeof window !== 'undefined' ? window : globalThis);
