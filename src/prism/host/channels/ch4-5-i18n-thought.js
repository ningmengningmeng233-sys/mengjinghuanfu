/**
 * Ch4/5: 宿主中文化与 Thought 思考链本地词典翻译（DSH 模式强制降级为仅动词/本地词典，绝不发外网）
 */
(function (root) {
  'use strict';
  if (!root || typeof document === 'undefined') return;
  var NS = '__PRISM_CH4_5_I18N__';
  if (root[NS] && typeof root[NS].destroy === 'function') {
    try { root[NS].destroy(); } catch (_) {}
  }

  var VERB_DICT = {
    'Thinking': '思考中',
    'Thinking...': '正在思考…',
    'Thought for': '已思考',
    'Reading': '正在读取',
    'Searching': '正在检索',
    'Editing': '正在修改',
    'Running': '正在运行',
    'Verifying': '正在验证',
    'Analyzing': '正在分析',
    'Planning': '正在规划',
    'Writing': '正在编写',
  };

  var UI_DICT = {
    'New Chat': '新建对话',
    'Settings': '设置',
    'Copy': '复制',
    'Paste': '粘贴',
    'Cut': '剪切',
    'Forked from': '派生自',
    'Clear': '清空',
  };

  var observer = null;
  var i18nEngineInst = null;
  var scanTimer = 0;
  var inScan = false;
  var CHAT_PROTECT_SKIP_SEL =
    '[data-testid="planner-response-text"], [data-testid="agent-response"], ' +
    '[data-testid="user-message-bubble"], .agy-user-bubble, [data-testid="artifact-view"], ' +
    '[data-dreamskin-control-panel], #ds-activity-view, .markdown-body';

  function translateTextNodesOnly(el, dict) {
    if (!el || !el.childNodes) return false;
    var changed = false;
    for (var i = 0; i < el.childNodes.length; i += 1) {
      var node = el.childNodes[i];
      if (!node) continue;
      if (node.nodeType === 3) {
        var rawVal = String(node.nodeValue || '');
        var trimmed = rawVal.trim();
        if (trimmed && trimmed.length <= 64 && Object.prototype.hasOwnProperty.call(dict, trimmed)) {
          var lead = rawVal.match(/^\s*/)[0] || '';
          var trail = rawVal.match(/\s*$/)[0] || '';
          node.nodeValue = lead + dict[trimmed] + trail;
          if (el.setAttribute && !el.getAttribute('data-prism-i18n-orig')) {
            el.setAttribute('data-prism-i18n-orig', trimmed);
          }
          changed = true;
        }
      } else if (node.nodeType === 1) {
        // 递归仅处理子元素内部的 TextNode，绝不覆写父容器 textContent 破坏图标/按钮子节点
        if (translateTextNodesOnly(node, dict)) changed = true;
      }
    }
    return changed;
  }

  function scanOnce(cfg) {
    if (inScan) return;
    inScan = true;
    try {
      var wb = (cfg && cfg.global && cfg.global.workbench) || (cfg && cfg.workbench) || {};
      var isDsh = Boolean(cfg && cfg.appId === 'dsh');
      var rawThought = wb.thoughtTranslate || 'off';
      var thoughtMode = isDsh && rawThought === 'full' ? 'verbs-only' : rawThought;
      if (wb.hostLocalization !== false && wb.hostLocalization !== 'off') {
        if (i18nEngineInst && document.body && typeof i18nEngineInst.translateTree === 'function') {
          i18nEngineInst.translateTree(document.body);
        }
        var uiNodes = document.querySelectorAll('.monaco-workbench button, .monaco-menu .action-label');
        for (var i = 0; i < uiNodes.length; i += 1) translateTextNodesOnly(uiNodes[i], UI_DICT);
      }
      if (thoughtMode && thoughtMode !== 'off') {
        var thoughtNodes = document.querySelectorAll('[data-testid*="thought"], .agy-thought-header, .thought-process-summary');
        for (var j = 0; j < thoughtNodes.length; j += 1) {
          translateTextNodesOnly(thoughtNodes[j], VERB_DICT);
        }
      }
    } finally {
      inScan = false;
    }
  }

  function mount(cfg) {
    destroy();
    var wb = (cfg && cfg.global && cfg.global.workbench) || (cfg && cfg.workbench) || {};
    var uiOn = wb.hostLocalization !== false && wb.hostLocalization !== 'off';
    var thoughtOn = Boolean(wb.thoughtTranslate && wb.thoughtTranslate !== 'off');
    if (!uiOn && !thoughtOn) return false;
    if (uiOn && root.__dsI18nEngine && typeof root.__dsI18nEngine.createI18nEngine === 'function') {
      try {
        i18nEngineInst = root.__dsI18nEngine.createI18nEngine({
          document: document,
          enabled: true,
          skipSelectors: CHAT_PROTECT_SKIP_SEL,
        });
      } catch (_) {
        i18nEngineInst = null;
      }
    }
    scanOnce(cfg);
    if (typeof MutationObserver !== 'undefined') {
      observer = new MutationObserver(function () {
        if (inScan || scanTimer) return;
        scanTimer = setTimeout(function () {
          scanTimer = 0;
          scanOnce(cfg);
        }, 220);
      });
      observer.observe(document.documentElement, { childList: true, subtree: true });
    }
    return true;
  }

  function destroy() {
    if (scanTimer) { clearTimeout(scanTimer); scanTimer = 0; }
    if (observer) { observer.disconnect(); observer = null; }
    if (i18nEngineInst && typeof i18nEngineInst.restoreAll === 'function') {
      try { i18nEngineInst.restoreAll(); } catch (_) {}
    }
    i18nEngineInst = null;
  }

  root[NS] = {
    id: 'ch4-5-i18n-thought',
    mount: mount,
    destroy: destroy,
    translateTextNodesOnly: translateTextNodesOnly,
    getDictSize: function () {
      return (i18nEngineInst && typeof i18nEngineInst.dictSize === 'function') ? i18nEngineInst.dictSize() : Object.keys(UI_DICT).length;
    },
    VERB_DICT: VERB_DICT,
    UI_DICT: UI_DICT,
  };
  if (root.__PRISM_CONFIG__) mount(root.__PRISM_CONFIG__);
})(typeof window !== 'undefined' ? window : globalThis);
