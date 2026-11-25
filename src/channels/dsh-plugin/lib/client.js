// dsh-plugin-dreamskin 前端半体（DreamSkin Prism v4.1）：
// 走 DSH NEXT 官方 window.__ModuleLoader__ 协议挂载，无需 CDP、无需重启、零改动 app.asar。
// 严格红线：仅轮询同源只读端点 /dsh-plugin-dreamskin/state，零外网、不碰 Cookie 与业务存储。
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

        var PLUGIN_VERSION = '{{version}}';
        var STATE_ENDPOINT = '/dsh-plugin-dreamskin/state';
        var STYLE_IDS = {
          parts: 'dream-skin-2-dsh',
          vars: 'dream-skin-2-dsh-vars',
          extra: 'dream-skin-2-dsh-extra',
        };
        var STAGE_ID = 'agy-prism-dsh-stage';
        var COMPANION_ID = 'agy-prism-dsh-companion';
        var COMPANION_CSS_ID = 'agy-prism-dsh-companion-css';

        var lastMtime = -1;
        var lastState = null;

        function buildCompanionSvg(styleKey) {
          if (styleKey === 'neko') {
            return '<svg viewBox="0 0 32 32" width="26" height="26" shape-rendering="crispEdges"><rect x="6" y="6" width="4" height="4" fill="#c084fc"/><rect x="22" y="6" width="4" height="4" fill="#c084fc"/><rect x="6" y="10" width="20" height="14" rx="2" fill="#a855f7"/><rect x="10" y="14" width="3" height="3" fill="#0f172a"/><rect x="19" y="14" width="3" height="3" fill="#0f172a"/><rect x="14" y="18" width="4" height="2" fill="#f9a8d4"/></svg>';
          }
          if (styleKey === 'crabs') {
            return '<svg viewBox="0 0 32 32" width="26" height="26" shape-rendering="crispEdges"><rect x="5" y="10" width="4" height="5" fill="#fb7185"/><rect x="23" y="10" width="4" height="5" fill="#fb7185"/><rect x="8" y="13" width="16" height="9" fill="#f43f5e"/><rect x="11" y="15" width="3" height="3" fill="#fff"/><rect x="18" y="15" width="3" height="3" fill="#fff"/><rect x="12" y="16" width="2" height="2" fill="#0f172a"/><rect x="19" y="16" width="2" height="2" fill="#0f172a"/></svg>';
          }
          if (styleKey === 'orb') {
            return '<svg viewBox="0 0 32 32" width="26" height="26"><circle cx="16" cy="16" r="11" fill="#60a5fa"/><polygon points="16,7 22,16 16,25 10,16" fill="rgba(255,255,255,0.35)"/></svg>';
          }
          return '<svg viewBox="0 0 32 32" width="26" height="26" shape-rendering="crispEdges"><rect x="7" y="9" width="18" height="12" fill="#f97316"/><rect x="4" y="12" width="3" height="6" fill="#ea580c"/><rect x="25" y="12" width="3" height="6" fill="#ea580c"/><rect x="11" y="13" width="3" height="3" fill="#0f172a"/><rect x="18" y="13" width="3" height="3" fill="#0f172a"/><rect x="9" y="21" width="3" height="4" fill="#ea580c"/><rect x="14" y="21" width="4" height="4" fill="#ea580c"/><rect x="20" y="21" width="3" height="4" fill="#ea580c"/></svg>';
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
            'data-prism-optical-facet',
            'data-prism-motion',
            'data-prism-companion',
          ];
          for (var i = 0; i < attrs.length; i += 1) root.removeAttribute(attrs[i]);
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
            stage.style.cssText = 'position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden;background-size:cover;background-position:center;background-repeat:no-repeat;';
            document.body.appendChild(stage);
          }
          if (mediaUrl) {
            var isVideo = activeItem && activeItem.kind === 'video';
            if (isVideo) {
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
              if (stage.querySelector('video')) stage.innerHTML = '';
              stage.style.backgroundImage = 'url("' + mediaUrl.replace(/"/g, '\\"') + '")';
            }
          } else {
            stage.innerHTML = '';
            stage.style.backgroundImage = 'radial-gradient(ellipse 80% 70% at 22% 24%, rgba(102,157,246,0.22) 0%, transparent 65%), linear-gradient(160deg, #0b0e18 0%, #111827 100%)';
          }
          document.documentElement.setAttribute('data-agy-prism-wallpaper', 'ready');
        }

        function syncCompanion(payload) {
          var eff = payload && payload.composition && payload.composition.effectiveModules;
          var cfg = (payload && payload.config) || {};
          if (!eff || !eff.pixelCompanion || !document.body) {
            removeNode(COMPANION_ID);
            removeNode(COMPANION_CSS_ID);
            return;
          }
          setStyleText(
            COMPANION_CSS_ID,
            '@keyframes dshPrismFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}' +
            '#' + COMPANION_ID + '{position:fixed;z-index:2147483000;pointer-events:none;display:flex;align-items:flex-end;gap:6px;user-select:none;}' +
            '#' + COMPANION_ID + ' .dsh-pet-btn{pointer-events:auto;cursor:pointer;width:42px;height:42px;border-radius:13px;display:flex;align-items:center;justify-content:center;background:rgba(16,20,32,0.82);border:1px solid rgba(102,157,246,0.38);box-shadow:0 8px 20px rgba(0,0,0,0.35);animation:dshPrismFloat 3.2s ease-in-out infinite;}' +
            '#' + COMPANION_ID + ' .dsh-pet-tip{pointer-events:none;padding:4px 9px;border-radius:999px;font-size:11px;color:#f2f2f5;background:rgba(16,20,32,0.92);border:1px solid rgba(102,157,246,0.34);opacity:0;transition:opacity 180ms ease;white-space:nowrap;}' +
            '#' + COMPANION_ID + ' .dsh-pet-tip.show{opacity:1;}'
          );
          var el = document.getElementById(COMPANION_ID);
          if (!el) {
            el = document.createElement('div');
            el.id = COMPANION_ID;
            var tip = document.createElement('div');
            tip.className = 'dsh-pet-tip';
            tip.textContent = 'DSH Prism 伙伴在线';
            var btn = document.createElement('div');
            btn.className = 'dsh-pet-btn';
            btn.addEventListener('click', function () {
              var lines = ['DSH NEXT 三模式就绪 ✦', '视觉与额度面板零冲突 ◆', '可在反重力侧栏随时切模式'];
              tip.textContent = lines[Math.floor(Math.random() * lines.length)];
              tip.classList.add('show');
              clearTimeout(el._t);
              el._t = setTimeout(function () { tip.classList.remove('show'); }, 2200);
            });
            el.appendChild(tip);
            el.appendChild(btn);
            document.body.appendChild(el);
          }
          var styleKey = cfg.companionStyle || 'clawd';
          var pos = cfg.companionPosition || 'bottom-right';
          var btnEl = el.querySelector('.dsh-pet-btn');
          if (btnEl && el.getAttribute('data-style') !== styleKey) {
            btnEl.innerHTML = buildCompanionSvg(styleKey);
            el.setAttribute('data-style', styleKey);
          }
          el.style.top = pos === 'top-right' ? '56px' : '';
          el.style.bottom = pos === 'top-right' ? '' : '20px';
          el.style.left = pos === 'bottom-left' ? '20px' : '';
          el.style.right = pos === 'bottom-left' ? '' : '20px';
        }

        function teardownAll() {
          setStyleText(STYLE_IDS.parts, '');
          setStyleText(STYLE_IDS.vars, '');
          setStyleText(STYLE_IDS.extra, '');
          removeNode(STAGE_ID);
          removeNode(COMPANION_ID);
          removeNode(COMPANION_CSS_ID);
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

          var root = document.documentElement;
          root.setAttribute('data-agy-prism-skin', PLUGIN_VERSION);
          root.setAttribute('data-agy-prism-glass', 'ready');
          root.setAttribute('data-prism-skin-mode', mode);
          root.setAttribute('data-prism-optical-facet', eff.opticalFacet ? 'on' : 'off');
          root.setAttribute('data-prism-motion', eff.microMotion ? 'on' : 'off');
          root.setAttribute('data-prism-companion', eff.pixelCompanion ? 'on' : 'off');

          setStyleText(STYLE_IDS.parts, layers.parts || '');
          setStyleText(STYLE_IDS.vars, layers.vars || '');
          setStyleText(STYLE_IDS.extra, layers.extra || '');
          syncStage(payload);
          syncCompanion(payload);
        }

        function pollOnce() {
          if (typeof fetch !== 'function') return;
          fetch(STATE_ENDPOINT, { cache: 'no-store', credentials: 'same-origin' })
            .then(function (r) { return r.ok ? r.json() : null; })
            .then(function (data) {
              if (!data || !data.ok) return;
              if (data.mtimeMs === lastMtime && Boolean(data.active) === Boolean(lastState && lastState.active)) {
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
          var timer = setInterval(pollOnce, 2500);
          var slotDisp = null;
          try {
            if (react && ctx && ctx.slots && typeof ctx.slots.register === 'function') {
              var h = react.createElement;
              slotDisp = ctx.slots.register('settings.section', {
                id: 'dreamskin-prism',
                title: '梦境换肤 Prism',
                render: function () {
                  var mode = (lastState && lastState.payload && lastState.payload.composition && lastState.payload.composition.skinMode) || '未启用';
                  var modeLabel = mode === 'optical' ? '纯黑曜光学' : mode === 'wallpaper' ? '纯梦境壁纸' : mode === 'hybrid' ? '自由混搭' : '未启用';
                  return h('div', { style: { padding: '12px', borderRadius: '10px', border: '1px solid var(--dsw-alias-border-l1, rgba(255,255,255,0.12))' } },
                    h('div', { style: { fontWeight: 600, marginBottom: '6px' } }, '梦境换肤 Prism v' + PLUGIN_VERSION),
                    h('div', { style: { fontSize: '12px', opacity: 0.8 } }, '当前生效模式：' + modeLabel + '（在梦境换肤工作台切换后自动热更新，无需重启 DSH）'),
                  );
                },
              });
            }
          } catch (_) {}

          return function dispose() {
            clearInterval(timer);
            try {
              if (typeof slotDisp === 'function') slotDisp();
              else if (slotDisp && typeof slotDisp.dispose === 'function') slotDisp.dispose();
            } catch (_) {}
            teardownAll();
          };
        };

        return module.exports;
      },
    });
  } catch (_) {}
})();
