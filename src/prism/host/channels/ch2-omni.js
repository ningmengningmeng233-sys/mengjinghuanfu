/**
 * Ch2: Omni Viewer 侧边栏全能文档预览器前端频道（严格禁止浏览器本地存储，DSH 模式下强制禁用）
 */
(function (root) {
  'use strict';
  if (!root || typeof document === 'undefined') return;
  var NS = '__PRISM_CH2_OMNI__';
  if (root[NS] && typeof root[NS].destroy === 'function') {
    try { root[NS].destroy(); } catch (_) {}
  }

  var SUPPORTED_RE = /\.(docx?|xlsx?|pptx?|pdf|csv|md|markdown|png|jpe?g|webp|svg)$/i;
  var drawerEl = null;
  var clickHandler = null;

  function isEnabled(cfg) {
    if (!cfg || cfg.appId === 'dsh') return false;
    var wb = (cfg.global && cfg.global.workbench) || cfg.workbench || {};
    return wb.omniViewer === true;
  }

  function getDaemonInfo() {
    var api = root.__PRISM_DAEMON_API__ || {};
    return {
      baseUrl: String(api.baseUrl || '').replace(/\/+$/, ''),
      token: String(api.token || ''),
    };
  }

  function ensureDrawer() {
    if (drawerEl && drawerEl.isConnected) return drawerEl;
    drawerEl = document.createElement('aside');
    drawerEl.id = 'prism-omni-drawer';
    drawerEl.className = 'lg-glass lg-glass-regular';
    drawerEl.setAttribute('data-prism-glass-surface', 'regular');
    drawerEl.style.cssText = 'position:fixed;right:14px;top:48px;bottom:14px;width:420px;max-width:45vw;z-index:2147483000;border-radius:14px;display:none;flex-direction:column;overflow:hidden;';

    var header = document.createElement('div');
    header.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-bottom:1px solid rgba(255,255,255,0.12);font-size:12px;';
    var title = document.createElement('span');
    title.className = 'prism-omni-title';
    title.textContent = 'Omni 文档预览';
    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.textContent = '关闭';
    closeBtn.style.cssText = 'background:transparent;border:1px solid rgba(255,255,255,0.2);color:inherit;border-radius:6px;padding:2px 8px;cursor:pointer;';
    closeBtn.addEventListener('click', function () {
      if (drawerEl) drawerEl.style.display = 'none';
    });
    header.appendChild(title);
    header.appendChild(closeBtn);

    var frame = document.createElement('iframe');
    frame.className = 'prism-omni-frame';
    frame.setAttribute('sandbox', 'allow-same-origin');
    frame.style.cssText = 'flex:1;width:100%;border:0;background:transparent;';

    drawerEl.appendChild(header);
    drawerEl.appendChild(frame);
    (document.body || document.documentElement).appendChild(drawerEl);
    return drawerEl;
  }

  function openPreview(filePath) {
    var api = getDaemonInfo();
    if (!api.baseUrl || !filePath) return;
    var el = ensureDrawer();
    var title = el.querySelector('.prism-omni-title');
    if (title) title.textContent = 'Omni 预览: ' + filePath.split(/[\\/]/).pop();
    var frame = el.querySelector('.prism-omni-frame');
    if (frame) {
      var headers = api.token ? { 'X-Sidecar-Token': api.token } : {};
      fetch(api.baseUrl + '/api/omni/view?path=' + encodeURIComponent(filePath), { headers: headers })
        .then(function (r) { return r.ok ? r.text() : ''; })
        .then(function (html) {
          if (html && frame) frame.srcdoc = html;
        })
        .catch(function () {});
    }
    el.style.display = 'flex';
  }

  function mount(cfg) {
    destroy();
    if (!isEnabled(cfg)) return false;
    clickHandler = function (ev) {
      var target = ev.target && ev.target.closest ? ev.target.closest('a[data-prism-file-path], [data-file-path]') : null;
      if (!target) return;
      var fp = target.getAttribute('data-prism-file-path') || target.getAttribute('data-file-path') || '';
      if (!fp || !SUPPORTED_RE.test(fp)) return;
      ev.preventDefault();
      openPreview(fp);
    };
    document.addEventListener('click', clickHandler, true);
    return true;
  }

  function destroy() {
    if (clickHandler) {
      document.removeEventListener('click', clickHandler, true);
      clickHandler = null;
    }
    if (drawerEl && drawerEl.parentNode) drawerEl.parentNode.removeChild(drawerEl);
    drawerEl = null;
  }

  root[NS] = { id: 'ch2-omni', mount: mount, destroy: destroy, openPreview: openPreview, isEnabled: isEnabled };
  if (root.__PRISM_CONFIG__) mount(root.__PRISM_CONFIG__);
})(typeof window !== 'undefined' ? window : globalThis);
