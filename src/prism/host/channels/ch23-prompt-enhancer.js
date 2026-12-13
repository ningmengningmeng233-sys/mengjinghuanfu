/**
 * Ch23: Prompt Enhancer 提示词结构化一键增强（走 daemon /api/prompt-enhance）
 */
(function (root) {
  'use strict';
  if (!root || typeof document === 'undefined') return;
  var NS = '__PRISM_CH23_PROMPT_ENHANCER__';
  if (root[NS] && typeof root[NS].destroy === 'function') {
    try { root[NS].destroy(); } catch (_) {}
  }

  function enhanceText(rawPrompt) {
    var api = root.__PRISM_DAEMON_API__ || {};
    if (!api.baseUrl || !rawPrompt) return Promise.resolve({ ok: false, reason: 'missing-api-or-prompt' });
    var headers = { 'Content-Type': 'application/json' };
    if (api.token) headers['X-Sidecar-Token'] = api.token;
    return fetch(String(api.baseUrl).replace(/\/+$/, '') + '/api/prompt-enhance', {
      method: 'POST',
      headers: headers,
      body: JSON.stringify({ prompt: String(rawPrompt) }),
    }).then(function (r) { return r.json(); });
  }

  function mount(cfg) {
    if (cfg && cfg.appId === 'dsh') return false;
    var wb = (cfg && cfg.global && cfg.global.workbench) || (cfg && cfg.workbench) || {};
    if (wb.promptEnhancer !== true) return false;
    document.documentElement.setAttribute('data-prism-prompt-enhancer', 'on');
    return true;
  }

  function destroy() {
    if (document.documentElement) document.documentElement.removeAttribute('data-prism-prompt-enhancer');
  }

  root[NS] = { id: 'ch23-prompt-enhancer', mount: mount, destroy: destroy, enhanceText: enhanceText };
  if (root.__PRISM_CONFIG__) mount(root.__PRISM_CONFIG__);
})(typeof window !== 'undefined' ? window : globalThis);
