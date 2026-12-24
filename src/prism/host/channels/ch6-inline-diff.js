/**
 * Ch6: Inline Diff 内联差异可视化增强频道
 */
(function (root) {
  'use strict';
  if (!root || typeof document === 'undefined') return;
  var NS = '__PRISM_CH6_INLINE_DIFF__';
  if (root[NS] && typeof root[NS].destroy === 'function') {
    try { root[NS].destroy(); } catch (_) {}
  }

  var STYLE_ID = 'prism-ch6-inline-diff-css';
  var styleEl = null;

  function mount(cfg) {
    var wb = (cfg && cfg.workbench) || {};
    if (wb.inlineDiff === false) return false;
    styleEl = document.getElementById(STYLE_ID);
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = STYLE_ID;
      (document.head || document.documentElement).appendChild(styleEl);
    }
    styleEl.textContent = [
      '.agy-inline-diff-add, .diff-line-add { background: rgba(46, 160, 67, 0.16) !important; border-left: 2px solid #3fb950 !important; }',
      '.agy-inline-diff-del, .diff-line-del { background: rgba(248, 81, 73, 0.14) !important; border-left: 2px solid #f85149 !important; text-decoration: line-through; opacity: 0.85; }',
    ].join('\n');
    document.documentElement.setAttribute('data-prism-inline-diff', 'on');
    return true;
  }

  function destroy() {
    if (styleEl && styleEl.parentNode) styleEl.parentNode.removeChild(styleEl);
    styleEl = null;
    if (document.documentElement) document.documentElement.removeAttribute('data-prism-inline-diff');
  }

  root[NS] = { id: 'ch6-inline-diff', mount: mount, destroy: destroy };
  if (root.__PRISM_CONFIG__) mount(root.__PRISM_CONFIG__);
})(typeof window !== 'undefined' ? window : globalThis);
