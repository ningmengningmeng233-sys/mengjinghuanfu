/**
 * Ch19: 自定义安全 CSS 注入 + 终端 xterm.options.fontFamily 同步（绝不发射 .xterm CSS）
 */
(function (root) {
  'use strict';
  if (!root || typeof document === 'undefined') return;
  var NS = '__PRISM_CH19_CUSTOM_ASSETS__';
  if (root[NS] && typeof root[NS].destroy === 'function') {
    try { root[NS].destroy(); } catch (_) {}
  }

  var STYLE_ID = 'prism-ch19-custom-css';
  var styleEl = null;

  function sanitizeCustomCss(rawCss) {
    if (typeof rawCss !== 'string' || !rawCss.trim()) return '';
    return rawCss
      .replace(/@import\b[^;]*;?/gi, '')
      .replace(/expression\s*\([^)]*\)/gi, '')
      .replace(/javascript\s*:/gi, '')
      .replace(/url\s*\(\s*(['"]?)\s*https?:\/\//gi, 'url($1blocked://')
      .slice(0, 32768);
  }

  function syncTerminalFont(fontFamily) {
    if (!fontFamily || fontFamily === 'auto') return 0;
    var updated = 0;
    var nodes = document.querySelectorAll('.xterm');
    for (var i = 0; i < nodes.length; i += 1) {
      var term = nodes[i].__xterm || nodes[i]._xterm || (root.__PRISM_XTERM_INSTANCES__ && root.__PRISM_XTERM_INSTANCES__[i]);
      if (term && term.options && term.options.fontFamily !== fontFamily) {
        term.options.fontFamily = fontFamily;
        updated += 1;
      }
    }
    return updated;
  }

  function mount(cfg) {
    var wb = (cfg && cfg.global && cfg.global.workbench) || (cfg && cfg.workbench) || {};
    var rawCustomCss = '';
    if (wb.customCss === true) {
      rawCustomCss = typeof wb.customCssText === 'string' ? wb.customCssText : '';
    } else if (typeof wb.customCss === 'string') {
      rawCustomCss = wb.customCss;
    }
    var customCss = sanitizeCustomCss(rawCustomCss);
    if (customCss) {
      styleEl = document.getElementById(STYLE_ID);
      if (!styleEl) {
        styleEl = document.createElement('style');
        styleEl.id = STYLE_ID;
        (document.head || document.documentElement).appendChild(styleEl);
      }
      styleEl.textContent = customCss;
    }
    var termFont = cfg && cfg.terminalFontCustom && cfg.terminalFont === 'custom'
      ? cfg.terminalFontCustom
      : (cfg && cfg.terminalFont && cfg.terminalFont !== 'auto' ? cfg.terminalFont : '');
    if (termFont) syncTerminalFont(termFont);
    return true;
  }

  function destroy() {
    if (styleEl && styleEl.parentNode) styleEl.parentNode.removeChild(styleEl);
    styleEl = null;
  }

  root[NS] = {
    id: 'ch19-custom-assets',
    mount: mount,
    destroy: destroy,
    sanitizeCustomCss: sanitizeCustomCss,
    syncTerminalFont: syncTerminalFont,
  };
  if (root.__PRISM_CONFIG__) mount(root.__PRISM_CONFIG__);
})(typeof window !== 'undefined' ? window : globalThis);
