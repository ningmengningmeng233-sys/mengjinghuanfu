/**
 * Ch11: Prompt Suggester 下一句预测（Ghost Text，默认关闭，Tab 采纳）
 */
(function (root) {
  'use strict';
  if (!root || typeof document === 'undefined') return;
  var NS = '__PRISM_CH11_SUGGESTER__';
  if (root[NS] && typeof root[NS].destroy === 'function') {
    try { root[NS].destroy(); } catch (_) {}
  }

  var ghostEl = null;
  var currentSuggestion = '';
  var keyHandler = null;
  var timer = null;

  function isEnabled(cfg) {
    var wb = (cfg && cfg.global && cfg.global.workbench) || (cfg && cfg.workbench) || {};
    return wb.promptSuggester === true;
  }

  function requestSuggestion(cfg, draft) {
    if (!isEnabled(cfg)) return;
    var wb = (cfg && cfg.global && cfg.global.workbench) || (cfg && cfg.workbench) || {};
    var api = root.__PRISM_DAEMON_API__ || {};
    if (!api.baseUrl) return;
    var headers = { 'Content-Type': 'application/json' };
    if (api.token) headers['X-Sidecar-Token'] = api.token;
    return fetch(String(api.baseUrl).replace(/\/+$/, '') + '/api/prompt-suggest', {
      method: 'POST',
      headers: headers,
      body: JSON.stringify({
        draft: String(draft || ''),
        model: wb.promptSuggestionModel || '',
      }),
    })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (data && data.ok && data.enabled && data.suggestion) {
          currentSuggestion = data.suggestion;
          renderGhost(currentSuggestion);
        }
      })
      .catch(function () {});
  }

  function renderGhost(text) {
    if (!ghostEl) {
      ghostEl = document.createElement('div');
      ghostEl.id = 'prism-prompt-ghost';
      ghostEl.style.cssText = 'position:fixed;bottom:14px;left:50%;transform:translateX(-50%);padding:4px 10px;border-radius:8px;font-size:12px;opacity:0.72;pointer-events:none;z-index:2147482500;background:rgba(15,23,42,0.75);color:#cbd5e1;border:1px dashed rgba(148,163,184,0.35);';
      (document.body || document.documentElement).appendChild(ghostEl);
    }
    ghostEl.textContent = text ? ('Tab 采纳建议: ' + text) : '';
    ghostEl.style.display = text ? 'block' : 'none';
  }

  function mount(cfg) {
    destroy();
    if (!isEnabled(cfg)) return false;
    keyHandler = function (ev) {
      var el = ev.target;
      if (!el || (!el.matches('textarea, [contenteditable="true"]'))) return;
      if (ev.key === 'Tab' && currentSuggestion) {
        ev.preventDefault();
        var cur = 'value' in el ? el.value : el.textContent;
        var nextVal = (cur ? cur + ' ' : '') + currentSuggestion;
        if ('value' in el) {
          var proto = String(el.tagName || '').toUpperCase() === 'INPUT' && typeof root.HTMLInputElement === 'function'
            ? root.HTMLInputElement.prototype
            : typeof root.HTMLTextAreaElement === 'function'
              ? root.HTMLTextAreaElement.prototype
              : null;
          var desc = proto ? Object.getOwnPropertyDescriptor(proto, 'value') : null;
          if (desc && typeof desc.set === 'function') desc.set.call(el, nextVal);
          else el.value = nextVal;
        } else {
          el.textContent = nextVal;
        }
        if (typeof el.dispatchEvent === 'function' && typeof root.Event === 'function') {
          el.dispatchEvent(new root.Event('input', { bubbles: true }));
        }
        currentSuggestion = '';
        renderGhost('');
        return;
      }
      if (timer) clearTimeout(timer);
      timer = setTimeout(function () {
        var val = 'value' in el ? el.value : el.textContent;
        requestSuggestion(cfg, val);
      }, 650);
    };
    document.addEventListener('keyup', keyHandler, true);
    document.addEventListener('keydown', keyHandler, true);
    return true;
  }

  function destroy() {
    if (timer) { clearTimeout(timer); timer = null; }
    if (keyHandler) {
      document.removeEventListener('keyup', keyHandler, true);
      document.removeEventListener('keydown', keyHandler, true);
      keyHandler = null;
    }
    currentSuggestion = '';
    if (ghostEl && ghostEl.parentNode) ghostEl.parentNode.removeChild(ghostEl);
    ghostEl = null;
  }

  root[NS] = {
    id: 'ch11-suggester',
    mount: mount,
    destroy: destroy,
    isEnabled: isEnabled,
    requestSuggestion: requestSuggestion,
  };
  if (root.__PRISM_CONFIG__) mount(root.__PRISM_CONFIG__);
})(typeof window !== 'undefined' ? window : globalThis);
