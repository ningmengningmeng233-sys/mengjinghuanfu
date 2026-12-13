/**
 * Conv Aura: 会话情感氛围光环（零 GPU 轮询，按流式状态静态/低开销过渡）
 */
(function (root) {
  'use strict';
  if (!root || typeof document === 'undefined') return;
  var NS = '__PRISM_CONV_AURA__';
  if (root[NS] && typeof root[NS].destroy === 'function') {
    try { root[NS].destroy(); } catch (_) {}
  }

  var STYLE_ID = 'prism-conv-aura-css';
  var styleEl = null;

  function mount(cfg) {
    if (!cfg || cfg.skinMode === 'codex-minimal' || cfg.convAura !== true) return false;
    styleEl = document.getElementById(STYLE_ID);
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = STYLE_ID;
      (document.head || document.documentElement).appendChild(styleEl);
    }
    styleEl.textContent = [
      'html[data-prism-streaming="on"] .interactive-session::before {',
      '  content: ""; position: fixed; inset: 0; pointer-events: none; z-index: 0;',
      '  background: radial-gradient(60% 40% at 50% 0%, rgba(var(--prism-accent-rgb, 56, 189, 248), 0.08), transparent 70%);',
      '  transition: opacity 380ms ease;',
      '}',
    ].join('\n');
    document.documentElement.setAttribute('data-prism-conv-aura', 'on');
    return true;
  }

  function destroy() {
    if (styleEl && styleEl.parentNode) styleEl.parentNode.removeChild(styleEl);
    styleEl = null;
    if (document.documentElement) document.documentElement.removeAttribute('data-prism-conv-aura');
  }

  root[NS] = { id: 'conv-aura', mount: mount, destroy: destroy };
  if (root.__PRISM_CONFIG__) mount(root.__PRISM_CONFIG__);
})(typeof window !== 'undefined' ? window : globalThis);
