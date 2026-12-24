// dsh-plugin-dreamskin 前端半体（DreamSkin Prism v5.0）：
// 走 DSH NEXT 官方 window.__ModuleLoader__ 协议挂载，无需 CDP、无需重启、零改动 app.asar。
// 支持五起手模式热同步、壁纸底图舞台、通用时间轴/气泡标色、按 active-payload.json mtime 热加载微交互片段、
// glisse Liquid Glass --lg-* 变量透传与流式输出自动设置 data-prism-refraction="off" 防卡顿。
// 严格红线：仅请求同源只读端点 /dsh-plugin-dreamskin/{state,optical.js,micro.js}，
// 零外网请求、零读取会话/凭证/Cookie/浏览器存储，默认关闭 6x6 配额胶囊礼让 dsh-quota-panel。
(() => {
  try {
    if (typeof window === 'undefined' || !window.__ModuleLoader__ || typeof window.__ModuleLoader__.load !== 'function') {
      return;
    }
    window.__ModuleLoader__.load({
      id: 'dsh-plugin-dreamskin',
      factory: (require) => {
        var module = { exports: {} };
        var exports = module.exports;
        Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });

        var react = null;
        try { react = require('react'); } catch (_) {}

        var PLUGIN_VERSION = '{{version}}'.indexOf('{{') === 0 ? '5.0.0' : '{{version}}';
        var STATE_ENDPOINT = '/dsh-plugin-dreamskin/state';
        var OPTICAL_ENDPOINT = '/dsh-plugin-dreamskin/optical.js';
        var MICRO_ENDPOINT = '/dsh-plugin-dreamskin/micro.js';
        var RHINE_ENDPOINT = '/dsh-plugin-dreamskin/rhine.js';
        var ART_ENDPOINT = '/dsh-plugin-dreamskin/art-scene.js';
        var ART_HOOK_ENDPOINT = '/dsh-plugin-dreamskin/art-hook';
        var AUTOPILOT_ENDPOINT = '/dsh-plugin-dreamskin/autopilot.js';
        var HAKIMI_ENDPOINT = '/dsh-plugin-dreamskin/hakimi.js';
        var HAKIMI_SPLASH_ENDPOINT = '/dsh-plugin-dreamskin/hakimi-splash.js';
        var OPTICAL_SCRIPT_ID = 'dsh-dreamskin-optical-script';
        var MICRO_SCRIPT_ID = 'dsh-dreamskin-micro-script';
        var RHINE_SCRIPT_ID = 'dsh-dreamskin-rhine-script';
        var ART_SCRIPT_ID = 'dsh-dreamskin-art-script';
        var AUTOPILOT_SCRIPT_ID = 'dsh-dreamskin-autopilot-script';
        var HAKIMI_SCRIPT_ID = 'dsh-dreamskin-hakimi-script';
        var HAKIMI_SPLASH_SCRIPT_ID = 'ds-hakimi-splash-script';
        var STYLE_IDS = {
          parts: 'dream-skin-2-dsh',
          vars: 'dream-skin-2-dsh-vars',
          extra: 'dream-skin-2-dsh-extra',
          switchFreeze: 'dream-skin-2-dsh-switch-freeze',
        };
        var STAGE_ID = 'agy-prism-dsh-stage';
        var TIMELINE_HOST_ID = 'ds-dsh-timeline-host';
        var QUOTA_CAPSULE_ID = 'ds-dsh-quota-capsule';
        var SWITCH_VEIL_ID = 'ds-dsh-switch-veil';
        var THEME_SWITCH_ATTR = 'data-prism-theme-switching';
        var DSH_SWITCH_FREEZE_CSS =
          'html[data-prism-theme-switching="1"],\n' +
          'html[data-prism-theme-switching="1"] *:not(#ds-dsh-switch-veil):not(#ds-dsh-switch-veil *):not(.ds-art-crossfade-ghost):not(.ds-rhine-calib-ghost),\n' +
          'html[data-prism-theme-switching="1"] *:not(#ds-dsh-switch-veil):not(#ds-dsh-switch-veil *):not(.ds-art-crossfade-ghost):not(.ds-rhine-calib-ghost)::before,\n' +
          'html[data-prism-theme-switching="1"] *:not(#ds-dsh-switch-veil):not(#ds-dsh-switch-veil *):not(.ds-art-crossfade-ghost):not(.ds-rhine-calib-ghost)::after {\n' +
          '  transition-duration: 0ms !important;\n' +
          '  transition-delay: 0ms !important;\n' +
          '}\n';
        var LG_VARS = {
          tint: '--lg-glass',
          blur: '--lg-blur',
          bend: '--lg-glass-bend',
          depth: '--lg-glass-depth',
          dispersion: '--lg-glass-dispersion',
          zoom: '--lg-glass-zoom',
          rimShine: '--lg-rim-shine',
          cornerShape: '--lg-corner-shape',
          pressStretch: '--lg-press-stretch',
        };

        var lastMtime = -1;
        var lastPayloadMtime = -1;
        var lastState = null;
        var opticalLoading = false;
        var opticalPendingApply = null;
        var opticalDesired = false;
        var rhineLoading = false;
        var rhinePendingApply = null;
        var rhineDesired = false;
        var artLoading = false;
        var artPendingApply = null;
        var artDesired = false;
        var autopilotLoading = false;
        var autopilotPendingApply = null;
        var autopilotDesired = false;
        var hakimiLoading = false;
        var hakimiPendingApply = null;
        var hakimiDesired = false;
        var artHookFetchAbort = null;
        var cachedArtHookSig = '';
        var cachedArtHookThemeId = '';
        var cachedArtHookSrc = '';
        var cachedArtHookMeta = null;
        var mountGen = 0;
        var disposed = false;
        var activeFetchAbort = null;
        var domObserver = null;
        var rafSyncPending = false;
        var pendingBodyMount = false;
        var bodyReadyCleanup = null;
        var lastLgValues = Object.create(null);
        var lastRefractionDisabled = null;
        var hasMountedOnce = false;
        var lastAppliedMode = '';
        var lastAppliedTheme = '';
        var lastAppliedScheme = '';
        var switchFreezeRaf1 = 0;
        var switchFreezeRaf2 = 0;
        var switchFreezeTimer = 0;
        var switchVeilEl = null;
        var switchVeilTimer = 0;
        var switchVeilEndFn = null;

        function resolveDshThemeMode(cfg) {
          var raw = String((cfg && cfg.themeMode) || 'auto').toLowerCase();
          if (raw === 'light' || raw === 'dark') return raw;
          var scheme = String((cfg && cfg.colorScheme) || '').toLowerCase();
          if (scheme === 'rhine-warm' || scheme === 'codex-pure-white' || scheme === 'codex-light' || scheme === 'daylight-crystal' || scheme === 'warm-alabaster') {
            return 'light';
          }
          if (scheme === 'codex-dark' || scheme === 'rhine-dark') {
            return 'dark';
          }
          var root = document.documentElement;
          var body = document.body;
          var hostAttr = (root && typeof root.getAttribute === 'function' && (root.getAttribute('data-theme') || root.getAttribute('data-color-scheme'))) || '';
          if (hostAttr === 'light' || hostAttr === 'dark') return hostAttr;
          if (root && root.classList) {
            if (root.classList.contains('light') || root.classList.contains('theme-light')) return 'light';
            if (root.classList.contains('dark') || root.classList.contains('theme-dark')) return 'dark';
          }
          if (body && body.classList) {
            if (body.classList.contains('light') || body.classList.contains('theme-light')) return 'light';
            if (body.classList.contains('dark') || body.classList.contains('theme-dark')) return 'dark';
          }
          try {
            if (typeof window.matchMedia === 'function') {
              if (window.matchMedia('(prefers-color-scheme: light)').matches) return 'light';
              if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
            }
          } catch (_) {}
          return 'dark';
        }

        function removeScriptTag(id) {
          var el = document.getElementById(id);
          if (el) {
            try { el.onload = null; el.onerror = null; } catch (_) {}
            if (el.parentNode) el.parentNode.removeChild(el);
          }
        }

        function ensureRhineRuntimeLoaded(onReady, gen) {
          var loadGen = typeof gen === 'number' ? gen : mountGen;
          if (disposed || loadGen !== mountGen || !rhineDesired) {
            rhinePendingApply = null;
            return;
          }
          if (window.__PRISM_RHINE_RUNTIME__ && typeof window.__PRISM_RHINE_RUNTIME__.applyHostTheme === 'function') {
            rhinePendingApply = null;
            if (onReady) onReady();
            return;
          }
          rhinePendingApply = onReady || null;
          if (rhineLoading) return;
          rhineLoading = true;
          removeScriptTag(RHINE_SCRIPT_ID);
          var sc = document.createElement('script');
          sc.id = RHINE_SCRIPT_ID;
          sc.src = RHINE_ENDPOINT;
          sc.async = true;
          sc.onload = function () {
            rhineLoading = false;
            var fn = rhinePendingApply;
            rhinePendingApply = null;
            if (disposed || loadGen !== mountGen || !lastState || !lastState.active || !rhineDesired) {
              try {
                if (window.__PRISM_RHINE_RUNTIME__ && typeof window.__PRISM_RHINE_RUNTIME__.destroy === 'function') {
                  window.__PRISM_RHINE_RUNTIME__.destroy();
                }
              } catch (_) {}
              removeScriptTag(RHINE_SCRIPT_ID);
              return;
            }
            if (typeof fn === 'function') fn();
          };
          sc.onerror = function () {
            rhineLoading = false;
            rhinePendingApply = null;
          };
          (document.head || document.documentElement).appendChild(sc);
        }

        function syncRhineRuntime(payload, themeMode, rhineOn, rhineCfg) {
          var activeGen = mountGen;
          rhineDesired = Boolean(rhineOn && !disposed);
          if (!rhineDesired) {
            rhinePendingApply = null;
            rhineLoading = false;
            removeScriptTag(RHINE_SCRIPT_ID);
            try {
              if (window.__PRISM_RHINE_RUNTIME__ && typeof window.__PRISM_RHINE_RUNTIME__.destroy === 'function') {
                window.__PRISM_RHINE_RUNTIME__.destroy();
              }
            } catch (_) {}
            return;
          }
          var comp = (payload && payload.composition) || {};
          var cfg = (payload && payload.config) || {};
          var instantEndpoint = Boolean(
            (comp.physicalMutex && comp.physicalMutex.instantMotionEndpoint) ||
            cfg.motionTier === 'off'
          );
          var normalized = Object.assign({}, rhineCfg || {}, {
            enabled: true,
            motionTier: cfg.motionTier || 'standard',
            ignoreReducedMotion: Boolean(cfg.ignoreReducedMotion),
          });
          var applyNow = function () {
            if (disposed || activeGen !== mountGen || !lastState || !lastState.active || !rhineDesired) return;
            try {
              if (window.__PRISM_RHINE_RUNTIME__ && typeof window.__PRISM_RHINE_RUNTIME__.applyHostTheme === 'function') {
                window.__PRISM_RHINE_RUNTIME__.applyHostTheme(normalized, {
                  isDark: themeMode !== 'light',
                  instantMotionEndpoint: instantEndpoint,
                  appName: 'DSH NEXT',
                });
              }
            } catch (_) {}
          };
          if (window.__PRISM_RHINE_RUNTIME__) applyNow();
          else ensureRhineRuntimeLoaded(applyNow, activeGen);
        }

        function ensureArtRuntimeLoaded(onReady, gen) {
          var loadGen = typeof gen === 'number' ? gen : mountGen;
          if (disposed || loadGen !== mountGen || !artDesired) {
            artPendingApply = null;
            return;
          }
          if (window.__PRISM_ART_RUNTIME__ && typeof window.__PRISM_ART_RUNTIME__.applyHostArt === 'function') {
            artPendingApply = null;
            if (onReady) onReady();
            return;
          }
          artPendingApply = onReady || null;
          if (artLoading) return;
          artLoading = true;
          removeScriptTag(ART_SCRIPT_ID);
          var sc = document.createElement('script');
          sc.id = ART_SCRIPT_ID;
          sc.src = ART_ENDPOINT;
          sc.async = true;
          sc.onload = function () {
            artLoading = false;
            var fn = artPendingApply;
            artPendingApply = null;
            if (disposed || loadGen !== mountGen || !lastState || !lastState.active || !artDesired) {
              try {
                if (window.__PRISM_ART_RUNTIME__ && typeof window.__PRISM_ART_RUNTIME__.destroyHostArt === 'function') {
                  window.__PRISM_ART_RUNTIME__.destroyHostArt(document);
                }
              } catch (_) {}
              removeScriptTag(ART_SCRIPT_ID);
              return;
            }
            if (typeof fn === 'function') fn();
          };
          sc.onerror = function () {
            artLoading = false;
            artPendingApply = null;
          };
          (document.head || document.documentElement).appendChild(sc);
        }

        function abortArtHookFetch() {
          if (artHookFetchAbort) {
            try { artHookFetchAbort.abort(); } catch (_) {}
            artHookFetchAbort = null;
          }
        }

        function syncArtRuntime(payload, themeMode, artOn, artCfg, stateData) {
          var activeGen = mountGen;
          artDesired = Boolean(artOn && !disposed);
          if (!artDesired) {
            abortArtHookFetch();
            artPendingApply = null;
            artLoading = false;
            removeScriptTag(ART_SCRIPT_ID);
            try {
              if (window.__PRISM_ART_RUNTIME__ && typeof window.__PRISM_ART_RUNTIME__.destroyHostArt === 'function') {
                window.__PRISM_ART_RUNTIME__.destroyHostArt(document);
              }
            } catch (_) {}
            return;
          }
          var comp = (payload && payload.composition) || {};
          var cfg = (payload && payload.config) || {};
          var isDark = themeMode !== 'light';
          var normalized = Object.assign({}, artCfg || {}, {
            enabled: true,
            motionTier: cfg.motionTier || 'standard',
            instantMotionEndpoint: Boolean(
              (comp.physicalMutex && comp.physicalMutex.instantMotionEndpoint) ||
              cfg.motionTier === 'off'
            ),
          });
          var themeId = String(normalized.themeId || 'washi').trim().toLowerCase();
          var extraCss = payload && payload.v5 ? (isDark ? payload.v5.artSceneCssDark : payload.v5.artSceneCssLight) : '';
          var extHookSrc = payload && payload.v5 ? payload.v5.artSceneHookSource : '';
          var extMeta = payload && payload.v5 ? payload.v5.artSceneMeta : null;
          var remoteHookSig = String((stateData && stateData.artHookSig) || '');
          var needRemoteHook = Boolean(
            !extHookSrc &&
            typeof fetch === 'function' &&
            ((stateData && stateData.artHookAvailable) || (extMeta && extMeta.lazyHook))
          );

          if (!extHookSrc && needRemoteHook && cachedArtHookSrc && cachedArtHookThemeId === themeId && (!remoteHookSig || cachedArtHookSig === remoteHookSig)) {
            extHookSrc = cachedArtHookSrc;
            if (!extMeta && cachedArtHookMeta) extMeta = cachedArtHookMeta;
          }

          var applyWithHook = function (hookSrc, hookMeta) {
            if (disposed || activeGen !== mountGen || !lastState || !lastState.active || !artDesired) return;
            try {
              if (window.__PRISM_ART_RUNTIME__ && typeof window.__PRISM_ART_RUNTIME__.applyHostArt === 'function') {
                if (hookSrc && typeof window.__PRISM_ART_RUNTIME__.registerExternalHookSource === 'function') {
                  window.__PRISM_ART_RUNTIME__.registerExternalHookSource(themeId || 'custom', hookSrc, hookMeta || extMeta);
                }
                window.__PRISM_ART_RUNTIME__.applyHostArt(document, normalized, isDark, extraCss || '');
              }
            } catch (_) {}
          };

          var applyNow = function () {
            applyWithHook(extHookSrc, extMeta);
            if (!extHookSrc && needRemoteHook) {
              abortArtHookFetch();
              var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
              artHookFetchAbort = ctrl;
              var fetchOpts = { cache: 'no-store', credentials: 'same-origin' };
              if (ctrl) fetchOpts.signal = ctrl.signal;
              var hookUrl = ART_HOOK_ENDPOINT + (remoteHookSig ? ('?v=' + encodeURIComponent(remoteHookSig)) : '');
              fetch(hookUrl, fetchOpts)
                .then(function (r) { return r && r.ok ? r.json() : null; })
                .then(function (hookRes) {
                  if (artHookFetchAbort === ctrl) artHookFetchAbort = null;
                  if (disposed || activeGen !== mountGen || !lastState || !lastState.active || !artDesired) return;
                  if (!hookRes || !hookRes.ok || !hookRes.hookSource) return;
                  var fetchedId = String(hookRes.themeId || themeId).trim().toLowerCase();
                  if (fetchedId !== themeId) return;
                  cachedArtHookSig = remoteHookSig;
                  cachedArtHookThemeId = fetchedId;
                  cachedArtHookSrc = hookRes.hookSource;
                  cachedArtHookMeta = hookRes.meta || extMeta || null;
                  applyWithHook(hookRes.hookSource, cachedArtHookMeta);
                })
                .catch(function () {
                  if (artHookFetchAbort === ctrl) artHookFetchAbort = null;
                });
            }
          };
          if (window.__PRISM_ART_RUNTIME__) applyNow();
          else ensureArtRuntimeLoaded(applyNow, activeGen);
        }

        function ensureAutopilotRuntimeLoaded(onReady, gen) {
          var loadGen = typeof gen === 'number' ? gen : mountGen;
          if (disposed || loadGen !== mountGen || !autopilotDesired) {
            autopilotPendingApply = null;
            return;
          }
          if (window.__PRISM_CH27_CONTEXT_AUTOPILOT__ && typeof window.__PRISM_CH27_CONTEXT_AUTOPILOT__.mount === 'function') {
            autopilotPendingApply = null;
            if (onReady) onReady();
            return;
          }
          autopilotPendingApply = onReady || null;
          if (autopilotLoading) return;
          autopilotLoading = true;
          removeScriptTag(AUTOPILOT_SCRIPT_ID);
          var sc = document.createElement('script');
          sc.id = AUTOPILOT_SCRIPT_ID;
          sc.src = AUTOPILOT_ENDPOINT;
          sc.async = true;
          sc.onload = function () {
            autopilotLoading = false;
            var fn = autopilotPendingApply;
            autopilotPendingApply = null;
            if (disposed || loadGen !== mountGen || !lastState || !lastState.active || !autopilotDesired) {
              try {
                if (window.__PRISM_CH27_CONTEXT_AUTOPILOT__ && typeof window.__PRISM_CH27_CONTEXT_AUTOPILOT__.destroy === 'function') {
                  window.__PRISM_CH27_CONTEXT_AUTOPILOT__.destroy();
                }
              } catch (_) {}
              removeScriptTag(AUTOPILOT_SCRIPT_ID);
              return;
            }
            if (typeof fn === 'function') fn();
          };
          sc.onerror = function () {
            autopilotLoading = false;
            autopilotPendingApply = null;
            removeScriptTag(AUTOPILOT_SCRIPT_ID);
          };
          (document.head || document.documentElement).appendChild(sc);
        }

        function syncAutopilotRuntime(payload, themeMode) {
          var activeGen = mountGen;
          var cfg = (payload && payload.config) || {};
          var rawAp = (payload && payload.v5 && payload.v5.autopilot && typeof payload.v5.autopilot === 'object')
            ? payload.v5.autopilot
            : (cfg && cfg.autopilot && typeof cfg.autopilot === 'object' ? cfg.autopilot : null);
          var apOn = Boolean(rawAp && rawAp.enabled !== false && !disposed);
          autopilotDesired = apOn;
          if (!apOn) {
            autopilotPendingApply = null;
            autopilotLoading = false;
            removeScriptTag(AUTOPILOT_SCRIPT_ID);
            try {
              if (window.__PRISM_CH27_CONTEXT_AUTOPILOT__ && typeof window.__PRISM_CH27_CONTEXT_AUTOPILOT__.destroy === 'function') {
                window.__PRISM_CH27_CONTEXT_AUTOPILOT__.destroy();
              }
            } catch (_) {}
            return;
          }
          var apPayload = {
            appId: 'dsh',
            skinEnabled: true,
            themeMode: themeMode,
            motionTier: cfg.motionTier || 'standard',
            ignoreReducedMotion: Boolean(cfg.ignoreReducedMotion),
            autopilot: rawAp,
          };
          var applyNow = function () {
            if (disposed || activeGen !== mountGen || !lastState || !lastState.active || !autopilotDesired) return;
            try {
              if (window.__PRISM_CH27_CONTEXT_AUTOPILOT__ && typeof window.__PRISM_CH27_CONTEXT_AUTOPILOT__.mount === 'function') {
                var ok = window.__PRISM_CH27_CONTEXT_AUTOPILOT__.mount(apPayload);
                if (ok === false && typeof window.__PRISM_CH27_CONTEXT_AUTOPILOT__.destroy === 'function') {
                  window.__PRISM_CH27_CONTEXT_AUTOPILOT__.destroy();
                }
              }
            } catch (_) {}
          };
          if (window.__PRISM_CH27_CONTEXT_AUTOPILOT__ && typeof window.__PRISM_CH27_CONTEXT_AUTOPILOT__.mount === 'function') {
            applyNow();
          } else {
            ensureAutopilotRuntimeLoaded(applyNow, activeGen);
          }
        }

        function isHakimiStateEnabled(st) {
          if (!st || !st.active) return false;
          var p = st.payload || {};
          var h = (p.v5 && p.v5.hakimi && typeof p.v5.hakimi === 'object')
            ? p.v5.hakimi
            : (p.config && p.config.hakimi && typeof p.config.hakimi === 'object' ? p.config.hakimi : null);
          return Boolean(h && h.enabled === true);
        }

        function ensureHakimiRuntimeLoaded(onReady, gen) {
          var loadGen = typeof gen === 'number' ? gen : mountGen;
          if (disposed || loadGen !== mountGen || !hakimiDesired) {
            hakimiPendingApply = null;
            return;
          }
          if (window.__dsHakimiSuite && typeof window.__dsHakimiSuite.update === 'function') {
            hakimiPendingApply = null;
            if (onReady) onReady();
            return;
          }
          hakimiPendingApply = onReady || null;
          if (hakimiLoading) return;
          hakimiLoading = true;
          removeScriptTag(HAKIMI_SCRIPT_ID);
          var sc = document.createElement('script');
          sc.id = HAKIMI_SCRIPT_ID;
          sc.src = HAKIMI_ENDPOINT;
          sc.async = true;
          sc.onload = function () {
            hakimiLoading = false;
            var fn = hakimiPendingApply;
            hakimiPendingApply = null;
            if (disposed || loadGen !== mountGen || !lastState || !lastState.active || !hakimiDesired || !isHakimiStateEnabled(lastState)) {
              try {
                if (window.__dsHakimiSuite && typeof window.__dsHakimiSuite.destroy === 'function') {
                  window.__dsHakimiSuite.destroy();
                }
              } catch (_) {}
              try {
                if (window.__dsHakimiSplash && typeof window.__dsHakimiSplash.dispose === 'function') {
                  window.__dsHakimiSplash.dispose();
                }
              } catch (_) {}
              removeScriptTag(HAKIMI_SCRIPT_ID);
              removeScriptTag(HAKIMI_SPLASH_SCRIPT_ID);
              return;
            }
            if (typeof fn === 'function') fn();
          };
          sc.onerror = function () {
            hakimiLoading = false;
            hakimiPendingApply = null;
            removeScriptTag(HAKIMI_SCRIPT_ID);
          };
          (document.head || document.documentElement).appendChild(sc);
        }

        function syncHakimiRuntime(payload) {
          var activeGen = mountGen;
          var cfg = (payload && payload.config) || {};
          var rawHakimi = (payload && payload.v5 && payload.v5.hakimi && typeof payload.v5.hakimi === 'object')
            ? payload.v5.hakimi
            : (cfg && cfg.hakimi && typeof cfg.hakimi === 'object' ? cfg.hakimi : null);
          var hakimiOn = Boolean(rawHakimi && rawHakimi.enabled === true && !disposed);
          hakimiDesired = hakimiOn;
          if (!hakimiOn) {
            hakimiPendingApply = null;
            hakimiLoading = false;
            removeScriptTag(HAKIMI_SCRIPT_ID);
            removeScriptTag(HAKIMI_SPLASH_SCRIPT_ID);
            try {
              if (window.__dsHakimiSuite && typeof window.__dsHakimiSuite.destroy === 'function') {
                window.__dsHakimiSuite.destroy();
              }
            } catch (_) {}
            try {
              if (window.__dsHakimiSplash && typeof window.__dsHakimiSplash.dispose === 'function') {
                window.__dsHakimiSplash.dispose();
              }
            } catch (_) {}
            return;
          }
          var hakimiPayload = {
            hakimi: rawHakimi,
            skinEnabled: true,
            motionTier: cfg.motionTier || 'standard',
            themeMode: cfg.themeMode || (payload && payload.themeMode) || 'auto',
            contextStats: (payload && payload.contextStats) || (payload && payload.v5 && payload.v5.contextStats) || null,
            quotaSnapshot: (payload && payload.quotaSnapshot) || (payload && payload.v5 && payload.v5.quotaSnapshot) || null,
            apiBase: '',
            splashScriptUrl: HAKIMI_SPLASH_ENDPOINT,
          };
          var applyNow = function () {
            if (disposed || activeGen !== mountGen || !lastState || !lastState.active || !hakimiDesired || !isHakimiStateEnabled(lastState)) return;
            try {
              if (window.__dsHakimiSuite && typeof window.__dsHakimiSuite.update === 'function') {
                window.__dsHakimiSuite.update(hakimiPayload);
              }
            } catch (_) {}
          };
          if (window.__dsHakimiSuite && typeof window.__dsHakimiSuite.update === 'function') {
            applyNow();
          } else {
            ensureHakimiRuntimeLoaded(applyNow, activeGen);
          }
        }

        function setStyleText(id, css) {
          var head = document.head || document.documentElement;
          var el = document.getElementById(id);
          if (!css) {
            if (el && el.parentNode) el.parentNode.removeChild(el);
            return false;
          }
          var created = false;
          if (!el) {
            el = document.createElement('style');
            el.id = id;
            head.appendChild(el);
            created = true;
          }
          if (el.textContent !== css) el.textContent = css;
          return created;
        }

        function applyStyleLayers(layers) {
          var head = document.head || document.documentElement;
          var varsCreated = setStyleText(STYLE_IDS.vars, (layers && layers.vars) || '');
          var partsCreated = setStyleText(STYLE_IDS.parts, (layers && layers.parts) || '');
          setStyleText(STYLE_IDS.extra, (layers && layers.extra) || '');
          if (head && typeof head.appendChild === 'function' && (varsCreated || partsCreated)) {
            var order = [STYLE_IDS.vars, STYLE_IDS.parts, STYLE_IDS.extra];
            for (var i = 0; i < order.length; i += 1) {
              var st = document.getElementById(order[i]);
              if (st) head.appendChild(st);
            }
          }
        }

        function removeNode(id) {
          var el = document.getElementById(id);
          if (el && el.parentNode) el.parentNode.removeChild(el);
        }

        function clearRootAttrs() {
          var root = document.documentElement;
          if (!root) return;
          var attrs = [
            'data-agy-prism-skin',
            'data-agy-prism-glass',
            'data-agy-prism-wallpaper',
            'data-prism-skin-mode',
            'data-prism-theme',
            'data-prism-scheme',
            'data-prism-layout',
            'data-prism-optical-facet',
            'data-prism-motion',
            'data-prism-companion',
            'data-prism-refraction',
            'data-ds-timeline-enabled',
            'data-ds-rhine',
            'data-ds-rhine-mode',
            'data-ds-rhine-accent',
            'data-ds-rhine-base',
            'data-ds-rhine-details',
            'data-ds-art-scene',
            'data-prism-art-scene',
            'data-ag-clean-chat',
            'data-prism-autopilot',
            'data-prism-autopilot-motion',
            THEME_SWITCH_ATTR,
          ];
          for (var i = 0; i < attrs.length; i += 1) root.removeAttribute(attrs[i]);
          if (root.style && typeof root.style.removeProperty === 'function') {
            for (var k in LG_VARS) {
              if (Object.prototype.hasOwnProperty.call(LG_VARS, k)) {
                root.style.removeProperty(LG_VARS[k]);
              }
            }
            root.style.removeProperty('--ds-rl-custom-accent');
            root.style.removeProperty('--theme-crest-strip');
          }
          lastLgValues = Object.create(null);
          lastRefractionDisabled = null;
        }

        function isDshStreaming() {
          if (typeof document === 'undefined') return false;
          if (document.querySelector('[data-streaming="true"], [data-testid="input-cancel-button"], [data-chat-streaming="true"]')) {
            return true;
          }
          var flow = document.querySelector('[data-slot="conversation.chat.flow"][aria-busy="true"]');
          return Boolean(flow);
        }

        function prefersReducedFlag(query) {
          try {
            return typeof window.matchMedia === 'function' && Boolean(window.matchMedia(query).matches);
          } catch (_) {
            return false;
          }
        }

        function getRafFn() {
          if (typeof requestAnimationFrame === 'function') return requestAnimationFrame;
          if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') return window.requestAnimationFrame.bind(window);
          return null;
        }

        function getCafFn() {
          if (typeof cancelAnimationFrame === 'function') return cancelAnimationFrame;
          if (typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') return window.cancelAnimationFrame.bind(window);
          return null;
        }

        function getStoFn() {
          if (typeof setTimeout === 'function') return setTimeout;
          if (typeof window !== 'undefined' && typeof window.setTimeout === 'function') return window.setTimeout.bind(window);
          return null;
        }

        function getCtoFn() {
          if (typeof clearTimeout === 'function') return clearTimeout;
          if (typeof window !== 'undefined' && typeof window.clearTimeout === 'function') return window.clearTimeout.bind(window);
          return null;
        }

        function cancelDshSwitchFreeze() {
          var caf = getCafFn();
          var cto = getCtoFn();
          if (switchFreezeRaf1 && caf) { try { caf(switchFreezeRaf1); } catch (_) {} }
          if (switchFreezeRaf2 && caf) { try { caf(switchFreezeRaf2); } catch (_) {} }
          if (switchFreezeTimer && cto) { try { cto(switchFreezeTimer); } catch (_) {} }
          switchFreezeRaf1 = 0;
          switchFreezeRaf2 = 0;
          switchFreezeTimer = 0;
          if (typeof document !== 'undefined' && document.documentElement && typeof document.documentElement.removeAttribute === 'function') {
            document.documentElement.removeAttribute(THEME_SWITCH_ATTR);
          }
        }

        function clearDshSwitchVeil() {
          var cto = getCtoFn();
          if (switchVeilTimer && cto) { try { cto(switchVeilTimer); } catch (_) {} }
          switchVeilTimer = 0;
          var el = switchVeilEl;
          var endFn = switchVeilEndFn;
          switchVeilEl = null;
          switchVeilEndFn = null;
          if (el) {
            if (endFn && typeof el.removeEventListener === 'function') {
              try { el.removeEventListener('transitionend', endFn); } catch (_) {}
            }
            if (el.parentNode && typeof el.parentNode.removeChild === 'function') {
              try { el.parentNode.removeChild(el); } catch (_) {}
            }
          }
          removeNode(SWITCH_VEIL_ID);
        }

        function isDshSwitchMotionDisabled(payload) {
          if (typeof document !== 'undefined' && Boolean(document.hidden)) return true;
          var comp = (payload && payload.composition) || {};
          var cfg = (payload && payload.config) || {};
          if (cfg.motionTier === 'off') return true;
          if (comp.physicalMutex && comp.physicalMutex.instantMotionEndpoint) return true;
          if (!cfg.ignoreReducedMotion && prefersReducedFlag('(prefers-reduced-motion: reduce)')) return true;
          return false;
        }

        function armDshSwitchFreeze(gen) {
          var activeGen = typeof gen === 'number' ? gen : mountGen;
          if (disposed || activeGen !== mountGen || !lastState || !lastState.active) return;
          var root = typeof document !== 'undefined' ? document.documentElement : null;
          if (!root || typeof root.setAttribute !== 'function') return;

          cancelDshSwitchFreeze();
          root.setAttribute(THEME_SWITCH_ATTR, '1');

          var raf = getRafFn();
          var sto = getStoFn();
          var cto = getCtoFn();
          if (raf) {
            switchFreezeRaf1 = raf(function () {
              switchFreezeRaf1 = 0;
              if (disposed || activeGen !== mountGen || !lastState || !lastState.active) {
                cancelDshSwitchFreeze();
                return;
              }
              switchFreezeRaf2 = raf(function () {
                switchFreezeRaf2 = 0;
                if (switchFreezeTimer && cto) {
                  try { cto(switchFreezeTimer); } catch (_) {}
                }
                switchFreezeTimer = 0;
                if (disposed || activeGen !== mountGen) {
                  cancelDshSwitchFreeze();
                  return;
                }
                if (typeof document !== 'undefined' && document.documentElement && typeof document.documentElement.removeAttribute === 'function') {
                  document.documentElement.removeAttribute(THEME_SWITCH_ATTR);
                }
              });
            });
            if (sto) {
              switchFreezeTimer = sto(function () {
                switchFreezeTimer = 0;
                cancelDshSwitchFreeze();
              }, 180);
            }
          } else if (sto) {
            switchFreezeTimer = sto(function () {
              switchFreezeTimer = 0;
              if (typeof document !== 'undefined' && document.documentElement && typeof document.documentElement.removeAttribute === 'function') {
                document.documentElement.removeAttribute(THEME_SWITCH_ATTR);
              }
            }, 34);
          }
        }

        function spawnDshSwitchVeil(mode, themeMode, payload, gen) {
          var activeGen = typeof gen === 'number' ? gen : mountGen;
          clearDshSwitchVeil();
          if (disposed || activeGen !== mountGen || !lastState || !lastState.active) return;
          if (!document.body || typeof document.createElement !== 'function') return;
          if (isDshSwitchMotionDisabled(payload)) return;

          var isLight = themeMode === 'light';
          var bgCss = '';
          var initTransform = '';
          var endTransform = '';
          if (mode === 'codex-minimal') {
            bgCss = isLight ? 'rgba(255, 255, 255, 0.78)' : 'rgba(24, 24, 24, 0.78)';
          } else if (mode === 'optical' || mode === 'hybrid') {
            bgCss = isLight
              ? 'radial-gradient(110% 48% at 50% 96%, rgba(217, 119, 6, 0.13) 0%, rgba(37, 99, 235, 0.12) 44%, rgba(244, 247, 251, 0) 78%), rgba(255, 255, 255, 0.36)'
              : 'radial-gradient(110% 50% at 50% 96%, rgba(242, 184, 75, 0.16) 0%, rgba(102, 157, 246, 0.16) 44%, rgba(9, 9, 11, 0) 78%), rgba(14, 14, 17, 0.40)';
            initTransform = 'translate3d(0, 4px, 0)';
            endTransform = 'translate3d(0, 0, 0)';
          } else if (mode === 'rhine-lab') {
            var rlAcc = isLight ? 'rgba(228, 111, 36, 0.28)' : 'rgba(240, 137, 62, 0.30)';
            var rlPaper = isLight ? 'rgba(245, 244, 239, 0.68)' : 'rgba(23, 23, 21, 0.70)';
            bgCss = 'linear-gradient(90deg, ' + rlAcc + ' 0%, transparent 64%) 0 0 / 100% 2px no-repeat, ' + rlPaper;
            initTransform = 'scale(0.997)';
            endTransform = 'scale(1)';
          } else if (mode === 'art-canvas') {
            bgCss = isLight ? 'rgba(250, 247, 240, 0.44)' : 'rgba(14, 16, 24, 0.46)';
          } else {
            bgCss = isLight ? 'rgba(244, 247, 251, 0.54)' : 'rgba(14, 14, 17, 0.56)';
          }

          var veil = document.createElement('div');
          veil.id = SWITCH_VEIL_ID;
          if (typeof veil.setAttribute === 'function') {
            veil.setAttribute('aria-hidden', 'true');
            veil.setAttribute('data-veil-mode', String(mode || 'wallpaper'));
          }
          if (veil.style) {
            veil.style.cssText =
              'pointer-events:none;position:fixed;inset:0;z-index:2147483640;contain:strict;overflow:hidden;opacity:1;' +
              (initTransform ? 'transform:' + initTransform + ';' : '');
            veil.style.background = bgCss;
          }
          if (typeof document.body.appendChild === 'function') {
            document.body.appendChild(veil);
          }

          var onEnd = function (ev) {
            if (ev && ev.target && ev.target !== veil) return;
            if (switchVeilEl === veil) clearDshSwitchVeil();
          };
          if (typeof veil.addEventListener === 'function') {
            veil.addEventListener('transitionend', onEnd);
          }
          switchVeilEl = veil;
          switchVeilEndFn = onEnd;

          var sto = getStoFn();
          if (sto) {
            switchVeilTimer = sto(function () {
              switchVeilTimer = 0;
              if (switchVeilEl === veil || disposed || activeGen !== mountGen) {
                clearDshSwitchVeil();
              }
            }, 240);
          }

          void veil.offsetHeight;
          if (veil.style) {
            var transCss = 'opacity 200ms cubic-bezier(0.2, 0, 0, 1)';
            if (initTransform) {
              transCss += ', transform 200ms cubic-bezier(0.2, 0, 0, 1)';
            }
            veil.style.transition = transCss;
            veil.style.opacity = '0';
            if (endTransform) veil.style.transform = endTransform;
          }
        }

        function formatLgValue(key, rawVal) {
          if (rawVal === undefined || rawVal === null || rawVal === '') return '';
          if (key === 'blur') {
            if (typeof rawVal === 'number') return String(rawVal) + 'px';
            var s = String(rawVal).trim();
            return /^-?\d+(?:\.\d+)?$/.test(s) ? (s + 'px') : s;
          }
          if (key === 'pressStretch') {
            if (rawVal === 'none') return '1';
            if (rawVal === 'normal') return '1.018';
          }
          return String(rawVal);
        }

        function syncGlisseOptics(payload) {
          var root = document.documentElement;
          if (!root) return;
          var cfg = (payload && payload.config) || {};
          var lg = (cfg.appearance && cfg.appearance.liquidGlass) || cfg.liquidGlass || {};
          if (root.style && typeof root.style.setProperty === 'function') {
            for (var key in LG_VARS) {
              if (Object.prototype.hasOwnProperty.call(LG_VARS, key)) {
                var propName = LG_VARS[key];
                var formatted = formatLgValue(key, lg[key]);
                var hasCached = Object.prototype.hasOwnProperty.call(lastLgValues, propName);
                var curDomVal = (typeof root.style.getPropertyValue === 'function')
                  ? root.style.getPropertyValue(propName)
                  : undefined;
                if (formatted) {
                  if (!hasCached || lastLgValues[propName] !== formatted || (curDomVal !== undefined && curDomVal !== formatted)) {
                    root.style.setProperty(propName, formatted);
                    lastLgValues[propName] = formatted;
                  }
                } else {
                  if (!hasCached || lastLgValues[propName] !== '' || (curDomVal !== undefined && curDomVal !== '')) {
                    if (typeof root.style.removeProperty === 'function') {
                      root.style.removeProperty(propName);
                    }
                    lastLgValues[propName] = '';
                  }
                }
              }
            }
          }
          var mode = String(lg.refraction || cfg.refraction || 'auto').toLowerCase();
          var streaming = Boolean(cfg.streaming) || isDshStreaming();
          var hidden = typeof document !== 'undefined' && Boolean(document.hidden);
          var reduced = (!cfg.ignoreReducedMotion && prefersReducedFlag('(prefers-reduced-motion: reduce)'))
            || prefersReducedFlag('(prefers-reduced-transparency: reduce)');
          var disableRefraction = mode === 'off' || (mode === 'auto' && (streaming || hidden)) || reduced;
          var curAttr = (typeof root.getAttribute === 'function') ? root.getAttribute('data-prism-refraction') : undefined;
          if (disableRefraction) {
            if (lastRefractionDisabled !== true || (curAttr !== undefined && curAttr !== 'off')) {
              root.setAttribute('data-prism-refraction', 'off');
              lastRefractionDisabled = true;
            }
          } else {
            if (lastRefractionDisabled !== false || (curAttr !== undefined && curAttr !== null)) {
              root.removeAttribute('data-prism-refraction');
              lastRefractionDisabled = false;
            }
          }
        }

        function ensureOpticalSuiteLoaded(onReady, gen) {
          var loadGen = typeof gen === 'number' ? gen : mountGen;
          if (disposed || loadGen !== mountGen || !opticalDesired) {
            opticalPendingApply = null;
            return;
          }
          if (window.__dreamSkinOptical && typeof window.__dreamSkinOptical.apply === 'function') {
            opticalPendingApply = null;
            if (onReady) onReady();
            return;
          }
          opticalPendingApply = onReady || null;
          if (opticalLoading || !document.head) return;
          opticalLoading = true;
          removeScriptTag(OPTICAL_SCRIPT_ID);
          var script = document.createElement('script');
          script.id = OPTICAL_SCRIPT_ID;
          script.src = OPTICAL_ENDPOINT;
          script.async = true;
          script.onload = function () {
            opticalLoading = false;
            var fn = opticalPendingApply;
            opticalPendingApply = null;
            if (disposed || loadGen !== mountGen || !lastState || !lastState.active || !opticalDesired) {
              try {
                if (window.__dreamSkinOptical && typeof window.__dreamSkinOptical.teardown === 'function') {
                  window.__dreamSkinOptical.teardown();
                }
              } catch (_) {}
              removeScriptTag(OPTICAL_SCRIPT_ID);
              return;
            }
            if (typeof fn === 'function') fn();
          };
          script.onerror = function () {
            opticalLoading = false;
            opticalPendingApply = null;
          };
          document.head.appendChild(script);
        }

        function teardownMicroScript() {
          try {
            if (window.__dreamSkinMicro && typeof window.__dreamSkinMicro.teardown === 'function') {
              window.__dreamSkinMicro.teardown();
            }
          } catch (_) {}
          removeNode(MICRO_SCRIPT_ID);
        }

        function syncMicroScript(payload, payloadMtime) {
          var eff = (payload && payload.composition && payload.composition.effectiveModules) || {};
          var cfg = (payload && payload.config) || {};
          var microCfg = cfg.microInteractions || {};
          var enabled = Boolean(eff.microMotion) && microCfg.enabled !== false && cfg.motionTier !== 'off';
          if (!enabled) {
            lastPayloadMtime = -1;
            teardownMicroScript();
            return;
          }
          var ver = Number(payloadMtime) || 0;
          var existing = document.getElementById(MICRO_SCRIPT_ID);
          if (existing && ver === lastPayloadMtime) {
            return;
          }
          lastPayloadMtime = ver;
          if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
          if (!document.head) return;
          var script = document.createElement('script');
          script.id = MICRO_SCRIPT_ID;
          script.src = MICRO_ENDPOINT + '?v=' + encodeURIComponent(String(ver));
          script.async = true;
          document.head.appendChild(script);
        }

        function clearBubbleElement(el) {
          if (!el) return;
          if (typeof el.removeAttribute === 'function') {
            el.removeAttribute('data-ds-bubble-color');
            el.removeAttribute('data-ds-bubble-accent');
          }
          if (el.style && typeof el.style.removeProperty === 'function') {
            el.style.removeProperty('--ds-bubble-accent');
          }
        }

        function clearBubbleStyles() {
          if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
          try {
            var styled = document.querySelectorAll('[data-ds-bubble-color], [data-ds-bubble-accent="1"], [data-chat-flow-kind="user"], [data-chat-group-part="response"]');
            for (var i = 0; i < styled.length; i += 1) {
              clearBubbleElement(styled[i]);
            }
          } catch (_) {}
        }

        function syncTimelineAndBubbles(payload) {
          var cfg = (payload && payload.config) || {};
          var eff = (payload && payload.composition && payload.composition.effectiveModules) || {};
          var timelineCfg = cfg.timeline || {};
          var enabled = Boolean(timelineCfg.enabled || eff.timelineAndBubbles);
          var root = document.documentElement;
          if (!enabled || !document.body) {
            if (root) root.removeAttribute('data-ds-timeline-enabled');
            removeNode(TIMELINE_HOST_ID);
            clearBubbleStyles();
            return;
          }
          root.setAttribute('data-ds-timeline-enabled', 'on');
          var perMsg = cfg.perMessageBubbleColors || {};
          var themeAccent = cfg.bubbleThemeColor || '';
          var bubbles = document.querySelectorAll('[data-chat-flow-kind="user"], [data-chat-group-part="response"]');
          var host = document.getElementById(TIMELINE_HOST_ID);
          if (bubbles.length === 0) {
            if (host && host.parentNode) host.parentNode.removeChild(host);
            clearBubbleStyles();
            return;
          }
          if (!host) {
            host = document.createElement('div');
            host.id = TIMELINE_HOST_ID;
            host.setAttribute('data-ds-timeline-host', '1');
            host.setAttribute('aria-label', '对话时间轴');
            document.body.appendChild(host);
          }
          var frag = document.createDocumentFragment();
          var maxNodes = Math.min(bubbles.length, 60);
          for (var i = 0; i < bubbles.length; i += 1) {
            var nodeEl = bubbles[i];
            if (i >= maxNodes) {
              clearBubbleElement(nodeEl);
              continue;
            }
            var msgId = nodeEl.getAttribute('data-message-id') || nodeEl.getAttribute('data-row-key') || String(i);
            var customColor = perMsg[msgId] || '';
            if (customColor) {
              nodeEl.setAttribute('data-ds-bubble-color', String(customColor));
              nodeEl.setAttribute('data-ds-bubble-accent', '1');
              nodeEl.style.setProperty('--ds-bubble-accent', String(customColor));
            } else if (themeAccent) {
              nodeEl.removeAttribute('data-ds-bubble-color');
              nodeEl.setAttribute('data-ds-bubble-accent', '1');
              nodeEl.style.setProperty('--ds-bubble-accent', String(themeAccent));
            } else {
              clearBubbleElement(nodeEl);
            }
            var dot = document.createElement('button');
            dot.type = 'button';
            dot.setAttribute('data-ds-timeline-node', String(i));
            dot.title = '跳转至消息 #' + (i + 1);
            if (customColor) dot.style.setProperty('--ds-timeline-dot', String(customColor));
            dot.addEventListener('click', (function (target) {
              return function () {
                try { target.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (_) {}
              };
            })(nodeEl), { passive: true });
            frag.appendChild(dot);
          }
          host.textContent = '';
          host.appendChild(frag);
        }

        function syncQuotaCapsuleDeference(payload) {
          var cfg = (payload && payload.config) || {};
          var telemetry = cfg.telemetry || {};
          // 严格礼让 DSH 原生 dsh-quota-panel：仅显式开启且存在本地只读 quotaSnapshot 时才渲染
          var show = telemetry.showQuotaCapsule === true && payload && payload.quotaSnapshot && typeof payload.quotaSnapshot === 'object';
          if (!show || !document.body) {
            removeNode(QUOTA_CAPSULE_ID);
            return;
          }
          var snap = payload.quotaSnapshot;
          var cap = document.getElementById(QUOTA_CAPSULE_ID);
          if (!cap) {
            cap = document.createElement('div');
            cap.id = QUOTA_CAPSULE_ID;
            cap.style.cssText = 'position:fixed;right:14px;bottom:14px;z-index:35;padding:4px 10px;border-radius:999px;font-size:11px;pointer-events:none;background:var(--prism-surface-popover,rgba(22,22,28,0.92));color:var(--prism-fg,#f2f2f5);border:1px solid var(--prism-border-card,rgba(255,255,255,0.12));';
            document.body.appendChild(cap);
          }
          var label = String(snap.label || '配额快照');
          var pct = typeof snap.remainingPct === 'number' ? (' ' + Math.round(snap.remainingPct) + '%') : '';
          cap.textContent = label + pct;
        }

        function syncStage(payload) {
          var eff = payload && payload.composition && payload.composition.effectiveModules;
          var activeItem = payload && payload.activeItem;
          var cfg = (payload && payload.config) || {};
          if (!eff || !eff.wallpaperLayer) {
            removeNode(STAGE_ID);
            document.documentElement.removeAttribute('data-agy-prism-wallpaper');
            return;
          }
          var mediaUrl = activeItem ? (activeItem.mediaUrl || activeItem.thumbUrl || '') : '';
          var isLocalSafe = !mediaUrl || /^(?:data:|blob:|https?:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?\/)/i.test(mediaUrl);
          if (!isLocalSafe) mediaUrl = '';
          if (!document.body) return;
          var stage = document.getElementById(STAGE_ID);
          if (!stage) {
            stage = document.createElement('div');
            stage.id = STAGE_ID;
            stage.setAttribute('data-prism-backdrop', '1');
            stage.style.cssText = 'position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden;contain:strict;background-size:cover;background-position:center;background-repeat:no-repeat;';
            document.body.appendChild(stage);
          }
          if (mediaUrl) {
            var isVideo = activeItem && activeItem.kind === 'video';
            var isWeb = activeItem && activeItem.kind === 'web';
            if (isWeb) {
              var webUrl = activeItem.webUrl || mediaUrl;
              var isWebLoopback = /^https?:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?\//i.test(webUrl);
              if (isWebLoopback) {
                var frm = stage.querySelector('iframe[data-dsh-dyn="1"]');
                if (!frm) {
                  stage.innerHTML = '';
                  frm = document.createElement('iframe');
                  frm.setAttribute('data-dsh-dyn', '1');
                  frm.setAttribute('sandbox', 'allow-scripts allow-same-origin');
                  frm.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;pointer-events:none;';
                  stage.appendChild(frm);
                }
                if (frm.src !== webUrl) frm.src = webUrl;
                stage.style.backgroundImage = '';
              }
            } else if (isVideo) {
              var vid = stage.querySelector('video');
              if (!vid) {
                stage.innerHTML = '';
                vid = document.createElement('video');
                vid.autoplay = !cfg.paused;
                vid.loop = true;
                vid.muted = true;
                vid.playsInline = true;
                vid.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none;';
                stage.appendChild(vid);
              }
              if (vid.src !== mediaUrl) vid.src = mediaUrl;
              if (cfg.paused) { try { vid.pause(); } catch (_) {} } else { try { vid.play(); } catch (_) {} }
              stage.style.backgroundImage = '';
            } else {
              if (stage.querySelector('video, iframe')) stage.innerHTML = '';
              stage.style.backgroundImage = 'url("' + mediaUrl.replace(/"/g, '\\"') + '")';
            }
          } else {
            stage.innerHTML = '';
            stage.style.backgroundImage = 'radial-gradient(ellipse 80% 70% at 22% 24%, rgba(102,157,246,0.28) 0%, transparent 65%), linear-gradient(160deg, #0b0e18 0%, #111827 100%)';
          }
          document.documentElement.setAttribute('data-agy-prism-wallpaper', 'ready');
        }

        function syncOpticalSuite(payload) {
          var activeGen = mountGen;
          var comp = (payload && payload.composition) || {};
          var eff = comp.effectiveModules;
          var cfg = (payload && payload.config) || {};
          var skinMode = comp.skinMode || cfg.skinMode || 'wallpaper';
          var isNonOpticalPresetMode = skinMode === 'codex-minimal' || skinMode === 'rhine-lab' || skinMode === 'art-canvas' || skinMode === 'wallpaper';
          var hasHeavyOpticalModules = Boolean(eff && (eff.opticalFacet || eff.rippleField || eff.pixelCompanion));
          var hasHybridMotion = !isNonOpticalPresetMode && Boolean(eff && eff.microMotion) && String(cfg.motionTier || 'standard') !== 'off';
          var needOptical = Boolean(
            skinMode === 'optical'
            || hasHeavyOpticalModules
            || hasHybridMotion
            || cfg.effortSliderModule === 'on'
          );
          opticalDesired = Boolean(needOptical && !disposed);
          if (!opticalDesired) {
            opticalPendingApply = null;
            opticalLoading = false;
            removeScriptTag(OPTICAL_SCRIPT_ID);
            try { if (window.__dreamSkinOptical && window.__dreamSkinOptical.teardown) window.__dreamSkinOptical.teardown(); } catch (_) {}
            return;
          }
          var applyNow = function () {
            if (disposed || activeGen !== mountGen || !lastState || !lastState.active || !opticalDesired) return;
            try {
              if (window.__dreamSkinOptical && typeof window.__dreamSkinOptical.apply === 'function') {
                var patched = Object.assign({}, payload, {
                  adapterProfile: Object.assign({ appId: 'dsh' }, (payload && payload.adapterProfile) || {}),
                });
                window.__dreamSkinOptical.apply(patched);
              }
            } catch (_) {}
          };
          if (window.__dreamSkinOptical && typeof window.__dreamSkinOptical.apply === 'function') {
            opticalPendingApply = null;
            applyNow();
          } else {
            ensureOpticalSuiteLoaded(applyNow, activeGen);
          }
        }

        function stopDomObserver() {
          if (domObserver) {
            try { domObserver.disconnect(); } catch (_) {}
            domObserver = null;
          }
        }

        function startDomObserver() {
          if (domObserver || typeof MutationObserver !== 'function' || !document.body) return;
          domObserver = new MutationObserver(function () {
            if (rafSyncPending || !lastState || !lastState.active) return;
            rafSyncPending = true;
            var sched = typeof requestAnimationFrame === 'function' ? requestAnimationFrame : function (fn) { setTimeout(fn, 16); };
            sched(function () {
              rafSyncPending = false;
              if (!lastState || !lastState.active) return;
              syncGlisseOptics(lastState.payload || {});
            });
          });
          try {
            domObserver.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-streaming', 'aria-busy'] });
          } catch (_) {
            stopDomObserver();
          }
        }

        function clearBodyReadyWait() {
          if (bodyReadyCleanup) {
            try { bodyReadyCleanup(); } catch (_) {}
            bodyReadyCleanup = null;
          }
        }

        function scheduleBodyReadyApply(gen) {
          if (disposed || gen !== mountGen || bodyReadyCleanup) return;
          var done = false;
          var domObs = null;
          var retryTimer = null;
          var tryApply = function () {
            if (done || disposed || gen !== mountGen) return;
            if (!document.body) return;
            done = true;
            clearBodyReadyWait();
            pendingBodyMount = false;
            if (lastState && lastState.active) {
              applyRemoteState(lastState);
            }
          };
          var onReady = function () {
            tryApply();
          };
          try {
            if (typeof document.addEventListener === 'function') {
              document.addEventListener('DOMContentLoaded', onReady);
            }
          } catch (_) {}
          try {
            if (typeof MutationObserver === 'function' && document.documentElement) {
              domObs = new MutationObserver(tryApply);
              domObs.observe(document.documentElement, { childList: true });
            }
          } catch (_) {
            domObs = null;
          }
          try {
            if (typeof setTimeout === 'function') {
              retryTimer = setTimeout(function () {
                retryTimer = null;
                tryApply();
              }, 60);
            }
          } catch (_) {}
          bodyReadyCleanup = function () {
            done = true;
            try {
              if (typeof document.removeEventListener === 'function') {
                document.removeEventListener('DOMContentLoaded', onReady);
              }
            } catch (_) {}
            if (domObs) {
              try { domObs.disconnect(); } catch (_) {}
              domObs = null;
            }
            if (retryTimer && typeof clearTimeout === 'function') {
              clearTimeout(retryTimer);
              retryTimer = null;
            }
          };
        }

        function teardownAll() {
          cancelDshSwitchFreeze();
          clearDshSwitchVeil();
          hasMountedOnce = false;
          lastAppliedMode = '';
          lastAppliedTheme = '';
          lastAppliedScheme = '';
          stopDomObserver();
          clearBodyReadyWait();
          pendingBodyMount = false;
          rhinePendingApply = null;
          rhineDesired = false;
          rhineLoading = false;
          abortArtHookFetch();
          cachedArtHookSig = '';
          cachedArtHookThemeId = '';
          cachedArtHookSrc = '';
          cachedArtHookMeta = null;
          artPendingApply = null;
          artDesired = false;
          artLoading = false;
          autopilotPendingApply = null;
          autopilotDesired = false;
          autopilotLoading = false;
          hakimiPendingApply = null;
          hakimiDesired = false;
          hakimiLoading = false;
          opticalPendingApply = null;
          opticalDesired = false;
          opticalLoading = false;
          setStyleText(STYLE_IDS.parts, '');
          setStyleText(STYLE_IDS.vars, '');
          setStyleText(STYLE_IDS.extra, '');
          setStyleText(STYLE_IDS.switchFreeze, '');
          removeNode(STAGE_ID);
          removeNode(TIMELINE_HOST_ID);
          removeNode(QUOTA_CAPSULE_ID);
          clearBubbleStyles();
          removeScriptTag(RHINE_SCRIPT_ID);
          removeScriptTag(ART_SCRIPT_ID);
          removeScriptTag(AUTOPILOT_SCRIPT_ID);
          removeScriptTag(HAKIMI_SCRIPT_ID);
          removeScriptTag(HAKIMI_SPLASH_SCRIPT_ID);
          removeScriptTag(OPTICAL_SCRIPT_ID);
          teardownMicroScript();
          try { if (window.__PRISM_RHINE_RUNTIME__ && window.__PRISM_RHINE_RUNTIME__.destroy) window.__PRISM_RHINE_RUNTIME__.destroy(); } catch (_) {}
          try { if (window.__PRISM_ART_RUNTIME__ && window.__PRISM_ART_RUNTIME__.destroyHostArt) window.__PRISM_ART_RUNTIME__.destroyHostArt(document); } catch (_) {}
          try { if (window.__PRISM_CH27_CONTEXT_AUTOPILOT__ && window.__PRISM_CH27_CONTEXT_AUTOPILOT__.destroy) window.__PRISM_CH27_CONTEXT_AUTOPILOT__.destroy(); } catch (_) {}
          try { if (window.__dsHakimiSuite && window.__dsHakimiSuite.destroy) window.__dsHakimiSuite.destroy(); } catch (_) {}
          try { if (window.__dsHakimiSplash && window.__dsHakimiSplash.dispose) window.__dsHakimiSplash.dispose(); } catch (_) {}
          try { if (window.__dreamSkinOptical && window.__dreamSkinOptical.teardown) window.__dreamSkinOptical.teardown(); } catch (_) {}
          clearRootAttrs();
        }

        function applyRemoteState(data) {
          if (disposed) return;
          var activeGen = mountGen;
          lastState = data;
          if (!data || !data.active) {
            teardownAll();
            return;
          }
          if (!document.body) {
            pendingBodyMount = true;
            scheduleBodyReadyApply(mountGen);
          } else {
            pendingBodyMount = false;
            clearBodyReadyWait();
          }
          var layers = data.layers || {};
          var payload = data.payload || {};
          var comp = payload.composition || {};
          var eff = comp.effectiveModules || { wallpaperLayer: true, glassLayer: true, opticalPalette: true };
          var mode = comp.skinMode || (payload.config && payload.config.skinMode) || 'wallpaper';

          var cfg = (payload && payload.config) || {};
          var themeMode = resolveDshThemeMode(cfg);
          var scheme = String(cfg.colorScheme || 'prism-default');
          var root = document.documentElement;

          setStyleText(STYLE_IDS.switchFreeze, DSH_SWITCH_FREEZE_CSS);
          var shouldPlaySwitch = false;
          if (!hasMountedOnce) {
            if (document.body) {
              hasMountedOnce = true;
              lastAppliedMode = mode;
              lastAppliedTheme = themeMode;
              lastAppliedScheme = scheme;
            }
          } else if (
            mode !== lastAppliedMode ||
            themeMode !== lastAppliedTheme ||
            scheme !== lastAppliedScheme
          ) {
            shouldPlaySwitch = true;
            lastAppliedMode = mode;
            lastAppliedTheme = themeMode;
            lastAppliedScheme = scheme;
          }
          if (shouldPlaySwitch) {
            armDshSwitchFreeze(activeGen);
          } else if (isDshSwitchMotionDisabled(payload) && switchVeilEl) {
            clearDshSwitchVeil();
          }

          root.setAttribute('data-agy-prism-skin', PLUGIN_VERSION);
          root.setAttribute('data-agy-prism-glass', 'ready');
          root.setAttribute('data-prism-skin-mode', mode);
          root.setAttribute('data-prism-theme', themeMode);
          root.setAttribute('data-prism-scheme', scheme);
          root.setAttribute('data-prism-layout', String(cfg.layoutMode || 'islands'));
          root.setAttribute('data-prism-optical-facet', eff.opticalFacet ? 'on' : 'off');
          root.setAttribute('data-prism-motion', eff.microMotion ? 'on' : 'off');
          root.setAttribute('data-prism-companion', eff.pixelCompanion ? 'on' : 'off');

          var rhineCfg = (payload && payload.v5 && payload.v5.rhine) || (cfg && cfg.rhine) || null;
          var rhineOn = rhineCfg && typeof rhineCfg.enabled === 'boolean'
            ? rhineCfg.enabled
            : (mode === 'rhine-lab');
          if (rhineOn) {
            root.setAttribute('data-ds-rhine', '1');
            root.setAttribute('data-ds-rhine-mode', themeMode);
            root.setAttribute('data-ds-rhine-accent', String((rhineCfg && rhineCfg.accent) || 'rhine'));
            root.setAttribute('data-ds-rhine-base', String((rhineCfg && rhineCfg.base) || 'warm'));
            root.setAttribute('data-ds-rhine-details', (rhineCfg && rhineCfg.uiDetails === false) ? '0' : '1');
            if (rhineCfg && rhineCfg.accent !== 'custom' && root.style && typeof root.style.removeProperty === 'function') {
              root.style.removeProperty('--ds-rl-custom-accent');
            }
          } else {
            root.removeAttribute('data-ds-rhine');
            root.removeAttribute('data-ds-rhine-mode');
            root.removeAttribute('data-ds-rhine-accent');
            root.removeAttribute('data-ds-rhine-base');
            root.removeAttribute('data-ds-rhine-details');
            if (root.style && typeof root.style.removeProperty === 'function') {
              root.style.removeProperty('--ds-rl-custom-accent');
            }
          }

          applyStyleLayers(layers);
          if (shouldPlaySwitch) {
            spawnDshSwitchVeil(mode, themeMode, payload, activeGen);
          }
          syncGlisseOptics(payload);
          syncStage(payload);
          syncOpticalSuite(payload);
          syncRhineRuntime(payload, themeMode, rhineOn, rhineCfg);
          var artCfg = (payload && payload.v5 && payload.v5.artScene) || (cfg && cfg.artScene) || null;
          var artOn = artCfg && typeof artCfg.enabled === 'boolean'
            ? artCfg.enabled
            : (mode === 'art-canvas');
          syncArtRuntime(payload, themeMode, artOn, artCfg, data);
          syncAutopilotRuntime(payload, themeMode);
          syncHakimiRuntime(payload);
          syncMicroScript(payload, data.payloadMtimeMs || data.mtimeMs || 0);
          syncTimelineAndBubbles(payload);
          syncQuotaCapsuleDeference(payload);
          startDomObserver();
        }

        function syncStagePlayback() {
          var stage = document.getElementById(STAGE_ID);
          if (!stage) return;
          var vid = stage.querySelector('video');
          if (!vid) return;
          var cfg = (lastState && lastState.payload && lastState.payload.config) || {};
          if (document.hidden || cfg.paused) {
            try { vid.pause(); } catch (_) {}
          } else {
            try { vid.play(); } catch (_) {}
          }
        }

        function pollOnce(gen) {
          var pollGen = typeof gen === 'number' ? gen : mountGen;
          if (disposed || pollGen !== mountGen) return;
          if (typeof fetch !== 'function') return;
          if (typeof document !== 'undefined' && document.hidden) return;
          if (activeFetchAbort) {
            try { activeFetchAbort.abort(); } catch (_) {}
            activeFetchAbort = null;
          }
          var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
          activeFetchAbort = ctrl;
          var url = (lastMtime >= 0 && !pendingBodyMount) ? (STATE_ENDPOINT + '?since=' + encodeURIComponent(String(lastMtime))) : STATE_ENDPOINT;
          var fetchOpts = { cache: 'no-store', credentials: 'same-origin' };
          if (ctrl) fetchOpts.signal = ctrl.signal;
          fetch(url, fetchOpts)
            .then(function (r) { return r.ok ? r.json() : null; })
            .then(function (data) {
              if (activeFetchAbort === ctrl) activeFetchAbort = null;
              if (disposed || pollGen !== mountGen) return;
              if (!data || !data.ok) return;
              if (data.unchanged) {
                if (pendingBodyMount && document.body && lastState && lastState.active) {
                  pendingBodyMount = false;
                  clearBodyReadyWait();
                  applyRemoteState(lastState);
                }
                return;
              }
              var curPayloadMtime = data.payloadMtimeMs || data.mtimeMs || 0;
              if (
                !pendingBodyMount
                && data.mtimeMs === lastMtime
                && curPayloadMtime === lastPayloadMtime
                && Boolean(data.active) === Boolean(lastState && lastState.active)
              ) {
                return;
              }
              lastMtime = data.mtimeMs;
              applyRemoteState(data);
            })
            .catch(function () {
              if (activeFetchAbort === ctrl) activeFetchAbort = null;
            });
        }

        exports.name = 'dsh-plugin-dreamskin';
        exports.inject = ['slots'];
        exports.apply = function applyClient(ctx) {
          mountGen += 1;
          var myGen = mountGen;
          disposed = false;
          cancelDshSwitchFreeze();
          clearDshSwitchVeil();
          hasMountedOnce = false;
          lastAppliedMode = '';
          lastAppliedTheme = '';
          lastAppliedScheme = '';
          pollOnce(myGen);
          // 5s 低开销条件轮询（文件未变时服务端零读盘，切回窗口立即同步）
          var timer = setInterval(function () { pollOnce(myGen); }, 5000);
          var onVis = function () {
            if (disposed || myGen !== mountGen) return;
            syncStagePlayback();
            if (lastState && lastState.active) syncGlisseOptics(lastState.payload || {});
            if (typeof document !== 'undefined' && !document.hidden) pollOnce(myGen);
          };
          var onFocus = function () {
            if (disposed || myGen !== mountGen) return;
            pollOnce(myGen);
          };
          try { if (typeof document !== 'undefined') document.addEventListener('visibilitychange', onVis); } catch (_) {}
          try { if (typeof window !== 'undefined') window.addEventListener('focus', onFocus, { passive: true }); } catch (_) {}
          var slotDisp = null;
          try {
            if (react && ctx && ctx.slots && typeof ctx.slots.register === 'function') {
              var h = react.createElement;
              var DreamskinSettingsSection = function DreamskinSettingsSection() {
                var isActive = Boolean(lastState && lastState.active);
                var mode = isActive && lastState.payload && ((lastState.payload.composition && lastState.payload.composition.skinMode) || (lastState.payload.config && lastState.payload.config.skinMode)) || '';
                var modeNames = {
                  optical: '纯黑曜光学',
                  wallpaper: '纯梦境壁纸',
                  hybrid: '自由混搭',
                  'codex-minimal': 'Codex 极简昼夜纯净',
                  'rhine-lab': '莱茵生命终端',
                  'art-canvas': '实时艺术画境',
                };
                var modeLabel = !isActive || !mode ? '未启用' : (modeNames[mode] || mode);
                return h('div', {
                  style: {
                    padding: '14px',
                    borderRadius: '12px',
                    background: 'var(--dsw-alias-settings-card-fill, var(--dsw-alias-card-fill, transparent))',
                    border: '1px solid var(--dsw-alias-settings-card-stroke, var(--dsw-alias-border-l2, rgba(255,255,255,0.12)))',
                    color: 'var(--dsw-alias-label-primary, inherit)',
                  },
                },
                  h('div', { style: { fontWeight: 600, fontSize: '14px', marginBottom: '6px' } }, '梦境换肤 Prism v' + PLUGIN_VERSION),
                  h('div', { style: { fontSize: '12px', color: 'var(--dsw-alias-label-secondary, inherit)', lineHeight: 1.6 } },
                    '当前生效模式：' + modeLabel + ' · 已启用流式防卡顿折射退让、全量 --dsw-* 与 --lg-* 桥接，默认礼让 dsh-quota-panel，零外网、零读取会话与浏览器存储。'
                  ),
                );
              };
              try {
                slotDisp = ctx.slots.register(
                  {
                    name: 'settings.section',
                    id: 'dreamskin-prism',
                    order: 90,
                    label: function () { return '梦境换肤 Prism'; },
                  },
                  DreamskinSettingsSection,
                );
              } catch (_) {
                slotDisp = ctx.slots.register('settings.section', {
                  id: 'dreamskin-prism',
                  title: '梦境换肤 Prism',
                  render: DreamskinSettingsSection,
                });
              }
            }
          } catch (_) {}
          return function disposeClient() {
            disposed = true;
            mountGen += 1;
            if (activeFetchAbort) {
              try { activeFetchAbort.abort(); } catch (_) {}
              activeFetchAbort = null;
            }
            abortArtHookFetch();
            lastState = null;
            lastMtime = -1;
            lastPayloadMtime = -1;
            clearInterval(timer);
            try { if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', onVis); } catch (_) {}
            try { if (typeof window !== 'undefined') window.removeEventListener('focus', onFocus); } catch (_) {}
            try { if (typeof slotDisp === 'function') slotDisp(); } catch (_) {}
            teardownAll();
          };
        };

        return module.exports;
      },
    });
  } catch (_) {}
})();
