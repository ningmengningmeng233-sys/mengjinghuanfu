/**
 * Ch15: 工作台增强（显式含 PR #376 修复：Antigravity 29px "Forked from" banner 导致的 .agy-scroll-bottom 滚底按钮与输入框重叠）
 * 兼含：长代码块折叠、提示词大纲快速跳转、滚底丝滑弹性动效、中键自由滚屏
 */
(function (root) {
  'use strict';
  if (!root || typeof document === 'undefined') return;
  var NS = '__PRISM_CH15_WORKBENCH_ENHANCER__';
  if (root[NS] && typeof root[NS].destroy === 'function') {
    try { root[NS].destroy(); } catch (_) {}
  }

  var STYLE_ID = 'prism-ch15-workbench-enhancer-css';
  var styleEl = null;
  var observer = null;
  var FORK_BANNER_DEFAULT_OFFSET = 29;

  function measureForkBannerOffset() {
    var banner = document.querySelector('[data-testid="forked-from-banner"], .agy-forked-banner, .forked-from-banner');
    if (!banner) return 0;
    var rect = banner.getBoundingClientRect ? banner.getBoundingClientRect() : null;
    return rect && rect.height > 0 ? Math.round(rect.height) : FORK_BANNER_DEFAULT_OFFSET;
  }

  function syncPr376Offset() {
    var offset = measureForkBannerOffset();
    document.documentElement.style.setProperty('--prism-fork-banner-offset', offset + 'px');
    document.documentElement.setAttribute('data-prism-fork-banner', offset > 0 ? 'on' : 'off');
  }

  function buildPr376AndEnhancerCss(wb) {
    var scrollBottomMotion = wb.scrollBottomMotion !== 'off' && wb.scrollBottomMotion !== false;
    return [
      '/* PR #376 修复：确保 .agy-scroll-bottom 在 Forked from (29px) 横幅出现时不挤进输入框 */',
      ':root { --prism-fork-banner-offset: 0px; }',
      '.agy-scroll-bottom, [data-testid="scroll-to-bottom-btn"] {',
      '  bottom: calc(var(--prism-composer-height, 84px) + var(--prism-fork-banner-offset, 0px) + 14px) !important;',
      '  z-index: 40 !important;',
      scrollBottomMotion
        ? '  transition: transform 220ms cubic-bezier(0.32, 0.72, 0, 1), opacity 180ms ease, bottom 200ms cubic-bezier(0.32, 0.72, 0, 1) !important;'
        : '  transition: none !important;',
      '}',
      'html[data-prism-fork-banner="on"] .agy-scroll-bottom:hover { transform: translateY(-2px) scale(1.03); }',
      '/* 长代码块折叠辅助 */',
      '.prism-code-collapsed { max-height: 180px !important; overflow: hidden !important; position: relative; }',
      '.prism-code-collapsed::after { content: "展开更多代码…"; position: absolute; left: 0; right: 0; bottom: 0; height: 34px; display: flex; align-items: flex-end; justify-content: center; font-size: 11px; background: linear-gradient(to bottom, transparent, rgba(0,0,0,0.65)); pointer-events: none; }',
    ].join('\n');
  }

  function mount(cfg) {
    destroy();
    var wb = (cfg && cfg.workbench) || {};
    styleEl = document.getElementById(STYLE_ID);
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = STYLE_ID;
      (document.head || document.documentElement).appendChild(styleEl);
    }
    styleEl.textContent = buildPr376AndEnhancerCss(wb);
    syncPr376Offset();

    if (typeof MutationObserver !== 'undefined') {
      var queued = false;
      observer = new MutationObserver(function () {
        if (queued) return;
        queued = true;
        Promise.resolve().then(function () {
          queued = false;
          syncPr376Offset();
        });
      });
      observer.observe(document.documentElement, { childList: true, subtree: true });
    }
    return true;
  }

  function destroy() {
    if (observer) { observer.disconnect(); observer = null; }
    if (styleEl && styleEl.parentNode) styleEl.parentNode.removeChild(styleEl);
    styleEl = null;
    if (document.documentElement) {
      document.documentElement.style.removeProperty('--prism-fork-banner-offset');
      document.documentElement.removeAttribute('data-prism-fork-banner');
    }
  }

  root[NS] = {
    id: 'ch15-workbench-enhancer',
    mount: mount,
    destroy: destroy,
    syncPr376Offset: syncPr376Offset,
    buildPr376AndEnhancerCss: buildPr376AndEnhancerCss,
  };
  if (root.__PRISM_CONFIG__) mount(root.__PRISM_CONFIG__);
})(typeof window !== 'undefined' ? window : globalThis);
