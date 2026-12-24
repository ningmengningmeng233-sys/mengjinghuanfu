/**
 * Ch3: Sidebar Studio & 侧栏导航折叠频道（无浏览器本地存储）
 */
(function (root) {
  'use strict';
  if (!root || typeof document === 'undefined') return;
  var NS = '__PRISM_CH3_SIDEBAR_STUDIO__';
  if (root[NS] && typeof root[NS].destroy === 'function') {
    try { root[NS].destroy(); } catch (_) {}
  }

  var styleEl = null;
  var STYLE_ID = 'prism-ch3-sidebar-studio-css';

  function mount(cfg) {
    var wb = (cfg && cfg.global && cfg.global.workbench) || (cfg && cfg.workbench) || {};
    var enabled = wb.sidebarStudio === true || wb.sidebarNavFold === true;
    if (!enabled) return false;
    styleEl = document.getElementById(STYLE_ID);
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = STYLE_ID;
      (document.head || document.documentElement).appendChild(styleEl);
    }
    var foldCss = wb.sidebarNavFold === true
      ? '.monaco-workbench .part.sidebar .pane-header{transition:background-color 160ms ease,border-radius 160ms ease;border-radius:var(--prism-r-ctl,8px);}.monaco-workbench .part.sidebar .pane.collapsed .pane-body{display:none;}'
      : '';
    var studioCss = wb.sidebarStudio === true
      ? '.monaco-workbench .part.sidebar .monaco-list-row{border-radius:var(--prism-r-ctl,8px);margin:1px 4px;transition:background-color 140ms ease,transform 140ms ease;}'
      : '';
    styleEl.textContent = studioCss + '\n' + foldCss;
    document.documentElement.setAttribute('data-prism-sidebar-studio', 'on');
    return true;
  }

  function destroy() {
    if (styleEl && styleEl.parentNode) styleEl.parentNode.removeChild(styleEl);
    styleEl = null;
    if (document.documentElement) document.documentElement.removeAttribute('data-prism-sidebar-studio');
  }

  root[NS] = { id: 'ch3-sidebar-studio', mount: mount, destroy: destroy };
  if (root.__PRISM_CONFIG__) mount(root.__PRISM_CONFIG__);
})(typeof window !== 'undefined' ? window : globalThis);
