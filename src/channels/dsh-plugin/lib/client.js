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
        var OPTICAL_SCRIPT_ID = 'dsh-dreamskin-optical-script';
        var MICRO_SCRIPT_ID = 'dsh-dreamskin-micro-script';
        var RHINE_SCRIPT_ID = 'dsh-dreamskin-rhine-script';
        var STYLE_IDS = {
          parts: 'dream-skin-2-dsh',
          vars: 'dream-skin-2-dsh-vars',
          extra: 'dream-skin-2-dsh-extra',
        };
        var STAGE_ID = 'agy-prism-dsh-stage';
        var TIMELINE_HOST_ID = 'ds-dsh-timeline-host';
        var QUOTA_CAPSULE_ID = 'ds-dsh-quota-capsule';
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
        var mountGen = 0;
        var disposed = false;
        var activeFetchAbort = null;
        var domObserver = null;
        var rafSyncPending = false;
        var pendingBodyMount = false;
        var bodyReadyCleanup = null;
        var lastLgValues = Object.create(null);
        var lastRefractionDisabled = null;

        function resolveDshThemeMode(cfg) {
          var raw = String((cfg && cfg.themeMode) || 'auto').toLowerCase();
          if (raw === 'light' || raw === 'dark') return raw;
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
          var scheme = String((cfg && cfg.colorScheme) || '');
          if (scheme === 'rhine-warm' || scheme === 'codex-pure-white' || scheme === 'daylight-crystal' || scheme === 'warm-alabaster') {
            return 'light';
          }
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

        function setStyleText(id, css) {
          var head = document.head || document.documentElement;
          var el = document.getElementById(id);
          if (!css) {
            if (el && el.parentNode) el.parentNode.removeChild(el);
            return;
          }
          if (!el) {
            el = document.createElement('style');
            el.id = id;
            head.appendChild(el);
          }
          if (el.textContent !== css) el.textContent = css;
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
          ];
          for (var i = 0; i < attrs.length; i += 1) root.removeAttribute(attrs[i]);
          if (root.style && typeof root.style.removeProperty === 'function') {
            for (var k in LG_VARS) {
              if (Object.prototype.hasOwnProperty.call(LG_VARS, k)) {
                root.style.removeProperty(LG_VARS[k]);
              }
            }
            root.style.removeProperty('--ds-rl-custom-accent');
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
          var eff = payload && payload.composition && payload.composition.effectiveModules;
          var needOptical = Boolean(eff && (eff.opticalPalette || eff.opticalFacet || eff.rippleField || eff.microMotion || eff.pixelCompanion));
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
          stopDomObserver();
          clearBodyReadyWait();
          pendingBodyMount = false;
          rhinePendingApply = null;
          rhineDesired = false;
          rhineLoading = false;
          opticalPendingApply = null;
          opticalDesired = false;
          opticalLoading = false;
          setStyleText(STYLE_IDS.parts, '');
          setStyleText(STYLE_IDS.vars, '');
          setStyleText(STYLE_IDS.extra, '');
          removeNode(STAGE_ID);
          removeNode(TIMELINE_HOST_ID);
          removeNode(QUOTA_CAPSULE_ID);
          clearBubbleStyles();
          removeScriptTag(RHINE_SCRIPT_ID);
          removeScriptTag(OPTICAL_SCRIPT_ID);
          teardownMicroScript();
          try { if (window.__PRISM_RHINE_RUNTIME__ && window.__PRISM_RHINE_RUNTIME__.destroy) window.__PRISM_RHINE_RUNTIME__.destroy(); } catch (_) {}
          try { if (window.__dreamSkinOptical && window.__dreamSkinOptical.teardown) window.__dreamSkinOptical.teardown(); } catch (_) {}
          clearRootAttrs();
        }

        function applyRemoteState(data) {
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
          var root = document.documentElement;
          root.setAttribute('data-agy-prism-skin', PLUGIN_VERSION);
          root.setAttribute('data-agy-prism-glass', 'ready');
          root.setAttribute('data-prism-skin-mode', mode);
          root.setAttribute('data-prism-theme', themeMode);
          root.setAttribute('data-prism-scheme', String(cfg.colorScheme || 'prism-default'));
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

          setStyleText(STYLE_IDS.parts, layers.parts || '');
          setStyleText(STYLE_IDS.vars, layers.vars || '');
          setStyleText(STYLE_IDS.extra, layers.extra || '');
          syncGlisseOptics(payload);
          syncStage(payload);
          syncOpticalSuite(payload);
          syncRhineRuntime(payload, themeMode, rhineOn, rhineCfg);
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
