// dsh-plugin-dreamskin 前端半体（DreamSkin Prism v5.0）：
// 走 DSH NEXT 官方 window.__ModuleLoader__ 协议挂载，无需 CDP、无需重启、零改动 app.asar。
// 支持四起手模式热同步、壁纸底图舞台、通用时间轴/气泡标色、按 active-payload.json mtime 热加载微交互片段、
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
        var OPTICAL_SCRIPT_ID = 'dsh-dreamskin-optical-script';
        var MICRO_SCRIPT_ID = 'dsh-dreamskin-micro-script';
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
        var domObserver = null;
        var rafSyncPending = false;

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
          }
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
                var formatted = formatLgValue(key, lg[key]);
                if (formatted) {
                  root.style.setProperty(LG_VARS[key], formatted);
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
          if (disableRefraction) {
            root.setAttribute('data-prism-refraction', 'off');
          } else {
            root.removeAttribute('data-prism-refraction');
          }
        }

        function ensureOpticalSuiteLoaded(onReady) {
          if (window.__dreamSkinOptical && typeof window.__dreamSkinOptical.apply === 'function') {
            if (onReady) onReady();
            return;
          }
          if (opticalLoading || !document.head) return;
          opticalLoading = true;
          var script = document.getElementById(OPTICAL_SCRIPT_ID);
          if (!script) {
            script = document.createElement('script');
            script.id = OPTICAL_SCRIPT_ID;
            script.src = OPTICAL_ENDPOINT;
            script.async = true;
            script.onload = function () {
              opticalLoading = false;
              if (onReady) onReady();
            };
            script.onerror = function () {
              opticalLoading = false;
            };
            document.head.appendChild(script);
          } else {
            opticalLoading = false;
          }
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

        function syncTimelineAndBubbles(payload) {
          var cfg = (payload && payload.config) || {};
          var eff = (payload && payload.composition && payload.composition.effectiveModules) || {};
          var timelineCfg = cfg.timeline || {};
          var enabled = Boolean(timelineCfg.enabled || eff.timelineAndBubbles);
          var root = document.documentElement;
          if (!enabled || !document.body) {
            if (root) root.removeAttribute('data-ds-timeline-enabled');
            removeNode(TIMELINE_HOST_ID);
            return;
          }
          root.setAttribute('data-ds-timeline-enabled', 'on');
          var perMsg = cfg.perMessageBubbleColors || {};
          var themeAccent = cfg.bubbleThemeColor || '';
          var bubbles = document.querySelectorAll('[data-chat-flow-kind="user"], [data-chat-group-part="response"]');
          var host = document.getElementById(TIMELINE_HOST_ID);
          if (bubbles.length === 0) {
            if (host && host.parentNode) host.parentNode.removeChild(host);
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
          for (var i = 0; i < maxNodes; i += 1) {
            var nodeEl = bubbles[i];
            var msgId = nodeEl.getAttribute('data-message-id') || nodeEl.getAttribute('data-row-key') || String(i);
            var customColor = perMsg[msgId] || '';
            if (customColor) {
              nodeEl.setAttribute('data-ds-bubble-color', String(customColor));
              nodeEl.style.setProperty('--ds-bubble-accent', String(customColor));
            } else if (themeAccent) {
              nodeEl.style.setProperty('--ds-bubble-accent', String(themeAccent));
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
          var eff = payload && payload.composition && payload.composition.effectiveModules;
          var needOptical = Boolean(eff && (eff.opticalPalette || eff.opticalFacet || eff.rippleField || eff.microMotion || eff.pixelCompanion));
          if (!needOptical) {
            try { if (window.__dreamSkinOptical && window.__dreamSkinOptical.teardown) window.__dreamSkinOptical.teardown(); } catch (_) {}
            return;
          }
          var applyNow = function () {
            try {
              if (window.__dreamSkinOptical && typeof window.__dreamSkinOptical.apply === 'function') {
                var patched = Object.assign({}, payload, {
                  adapterProfile: Object.assign({ appId: 'dsh' }, (payload && payload.adapterProfile) || {}),
                });
                window.__dreamSkinOptical.apply(patched);
              }
            } catch (_) {}
          };
          if (window.__dreamSkinOptical) applyNow();
          else ensureOpticalSuiteLoaded(applyNow);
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

        function teardownAll() {
          stopDomObserver();
          setStyleText(STYLE_IDS.parts, '');
          setStyleText(STYLE_IDS.vars, '');
          setStyleText(STYLE_IDS.extra, '');
          removeNode(STAGE_ID);
          removeNode(TIMELINE_HOST_ID);
          removeNode(QUOTA_CAPSULE_ID);
          teardownMicroScript();
          try { if (window.__dreamSkinOptical && window.__dreamSkinOptical.teardown) window.__dreamSkinOptical.teardown(); } catch (_) {}
          clearRootAttrs();
        }

        function applyRemoteState(data) {
          lastState = data;
          if (!data || !data.active) {
            teardownAll();
            return;
          }
          var layers = data.layers || {};
          var payload = data.payload || {};
          var comp = payload.composition || {};
          var eff = comp.effectiveModules || { wallpaperLayer: true, glassLayer: true, opticalPalette: true };
          var mode = comp.skinMode || (payload.config && payload.config.skinMode) || 'wallpaper';

          var cfg = (payload && payload.config) || {};
          var themeMode = cfg.themeMode === 'light' ? 'light' : 'dark';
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
          var rhineOn = Boolean((rhineCfg && rhineCfg.enabled) || (mode === 'rhine-lab' && (!rhineCfg || rhineCfg.enabled !== false)));
          if (rhineOn) {
            root.setAttribute('data-ds-rhine', '1');
            root.setAttribute('data-ds-rhine-mode', themeMode);
            root.setAttribute('data-ds-rhine-accent', String((rhineCfg && rhineCfg.accent) || 'rhine'));
            root.setAttribute('data-ds-rhine-base', String((rhineCfg && rhineCfg.base) || 'warm'));
            root.setAttribute('data-ds-rhine-details', (rhineCfg && rhineCfg.uiDetails === false) ? '0' : '1');
            if (rhineCfg && rhineCfg.accent === 'custom' && rhineCfg.accentColor) {
              root.style.setProperty('--ds-rl-custom-accent', String(rhineCfg.accentColor));
            }
          } else {
            root.removeAttribute('data-ds-rhine');
            root.removeAttribute('data-ds-rhine-mode');
            root.removeAttribute('data-ds-rhine-accent');
            root.removeAttribute('data-ds-rhine-base');
            root.removeAttribute('data-ds-rhine-details');
          }

          setStyleText(STYLE_IDS.parts, layers.parts || '');
          setStyleText(STYLE_IDS.vars, layers.vars || '');
          setStyleText(STYLE_IDS.extra, layers.extra || '');
          syncGlisseOptics(payload);
          syncStage(payload);
          syncOpticalSuite(payload);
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

        function pollOnce() {
          if (typeof fetch !== 'function') return;
          if (typeof document !== 'undefined' && document.hidden) return;
          var url = lastMtime >= 0 ? (STATE_ENDPOINT + '?since=' + encodeURIComponent(String(lastMtime))) : STATE_ENDPOINT;
          fetch(url, { cache: 'no-store', credentials: 'same-origin' })
            .then(function (r) { return r.ok ? r.json() : null; })
            .then(function (data) {
              if (!data || !data.ok || data.unchanged) return;
              var curPayloadMtime = data.payloadMtimeMs || data.mtimeMs || 0;
              if (
                data.mtimeMs === lastMtime
                && curPayloadMtime === lastPayloadMtime
                && Boolean(data.active) === Boolean(lastState && lastState.active)
              ) {
                return;
              }
              lastMtime = data.mtimeMs;
              applyRemoteState(data);
            })
            .catch(function () {});
        }

        exports.name = 'dsh-plugin-dreamskin';
        exports.inject = ['slots'];
        exports.apply = function applyClient(ctx) {
          pollOnce();
          // 5s 低开销条件轮询（文件未变时服务端零读盘，切回窗口立即同步）
          var timer = setInterval(pollOnce, 5000);
          var onVis = function () {
            syncStagePlayback();
            if (lastState && lastState.active) syncGlisseOptics(lastState.payload || {});
            if (typeof document !== 'undefined' && !document.hidden) pollOnce();
          };
          var onFocus = function () { pollOnce(); };
          try { if (typeof document !== 'undefined') document.addEventListener('visibilitychange', onVis); } catch (_) {}
          try { if (typeof window !== 'undefined') window.addEventListener('focus', onFocus, { passive: true }); } catch (_) {}
          var slotDisp = null;
          try {
            if (react && ctx && ctx.slots && typeof ctx.slots.register === 'function') {
              var h = react.createElement;
              var DreamskinSettingsSection = function DreamskinSettingsSection() {
                var mode = (lastState && lastState.payload && lastState.payload.composition && lastState.payload.composition.skinMode) || '未启用';
                var modeLabel = mode === 'optical'
                  ? '纯黑曜光学'
                  : mode === 'wallpaper'
                    ? '纯梦境壁纸'
                    : mode === 'hybrid'
                      ? '自由混搭'
                      : mode === 'codex-minimal'
                        ? 'Codex 极简'
                        : '未启用';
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
