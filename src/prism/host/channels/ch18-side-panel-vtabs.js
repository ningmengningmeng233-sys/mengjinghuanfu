/**
 * Ch18: 右侧副栏竖向 Tab 导航（Vertical Tabs）
 */
(function (root) {
  'use strict';
  if (!root || typeof document === 'undefined') return;
  var NS = '__PRISM_CH18_VTABS__';
  if (root[NS] && typeof root[NS].destroy === 'function') {
    try { root[NS].destroy(); } catch (_) {}
  }

  var STYLE_ID = 'prism-ch18-vtabs-css';
  var styleEl = null;

  function mount(cfg) {
    var wb = (cfg && cfg.global && cfg.global.workbench) || (cfg && cfg.workbench) || {};
    if (wb.sidePanelVerticalTabs !== true) return false;
    styleEl = document.getElementById(STYLE_ID);
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = STYLE_ID;
      (document.head || document.documentElement).appendChild(styleEl);
    }
    styleEl.textContent = [
      'html[data-prism-vtabs="on"] .monaco-workbench .part.auxiliarybar > .composite.title {',
      '  flex-direction: column !important;',
      '  align-items: stretch !important;',
      '  padding: 6px 4px !important;',
      '  gap: 4px !important;',
      '}',
      'html[data-prism-vtabs="on"] .monaco-workbench .part.auxiliarybar .composite-bar .actions-container {',
      '  flex-direction: column !important;',
      '  gap: 2px !important;',
      '}',
    ].join('\n');
    document.documentElement.setAttribute('data-prism-vtabs', 'on');
    return true;
  }

  function destroy() {
    if (styleEl && styleEl.parentNode) styleEl.parentNode.removeChild(styleEl);
    styleEl = null;
    if (document.documentElement) document.documentElement.removeAttribute('data-prism-vtabs');
  }

  root[NS] = { id: 'ch18-side-panel-vtabs', mount: mount, destroy: destroy };
  if (root.__PRISM_CONFIG__) mount(root.__PRISM_CONFIG__);
})(typeof window !== 'undefined' ? window : globalThis);
