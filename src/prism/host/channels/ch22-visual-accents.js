/**
 * Ch22: Visual Accents（输入流光描边 / 微光高光点 / 无障碍降动效敬畏）
 */
(function (root) {
  'use strict';
  if (!root || typeof document === 'undefined') return;
  var NS = '__PRISM_CH22_VISUAL_ACCENTS__';
  if (root[NS] && typeof root[NS].destroy === 'function') {
    try { root[NS].destroy(); } catch (_) {}
  }

  var STYLE_ID = 'prism-ch22-visual-accents-css';
  var styleEl = null;

  function mount(cfg) {
    var mode = (cfg && cfg.skinMode) || 'optical';
    if (mode === 'codex-minimal') return false;
    styleEl = document.getElementById(STYLE_ID);
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = STYLE_ID;
      (document.head || document.documentElement).appendChild(styleEl);
    }
    styleEl.textContent = [
      'html[data-prism-motion="on"] .interactive-input-part:focus-within, html[data-prism-motion="on"] .agy-composer:focus-within {',
      '  box-shadow: 0 0 0 1px rgba(var(--prism-accent-rgb, 56, 189, 248), 0.35), 0 8px 24px -10px rgba(var(--prism-accent-rgb, 56, 189, 248), 0.32) !important;',
      '}',
      '@media (prefers-reduced-motion: reduce) { .interactive-input-part:focus-within, .agy-composer:focus-within { transition: none !important; } }',
    ].join('\n');
    return true;
  }

  function destroy() {
    if (styleEl && styleEl.parentNode) styleEl.parentNode.removeChild(styleEl);
    styleEl = null;
  }

  root[NS] = { id: 'ch22-visual-accents', mount: mount, destroy: destroy };
  if (root.__PRISM_CONFIG__) mount(root.__PRISM_CONFIG__);
})(typeof window !== 'undefined' ? window : globalThis);
