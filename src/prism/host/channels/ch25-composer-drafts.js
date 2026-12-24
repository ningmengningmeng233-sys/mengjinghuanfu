/**
 * Ch25: Composer Drafts 跨会话草稿防丢失（严格经由 daemon /api/drafts 持久化）
 */
(function (root) {
  'use strict';
  if (!root || typeof document === 'undefined') return;
  var NS = '__PRISM_CH25_COMPOSER_DRAFTS__';
  if (root[NS] && typeof root[NS].destroy === 'function') {
    try { root[NS].destroy(); } catch (_) {}
  }

  var inputHandler = null;
  var timer = null;

  function getDaemonInfo() {
    var api = root.__PRISM_DAEMON_API__ || {};
    return {
      baseUrl: String(api.baseUrl || '').replace(/\/+$/, ''),
      token: String(api.token || ''),
    };
  }

  function resolveDraftKey() {
    var loc = root.location ? (root.location.pathname + root.location.hash) : 'default';
    return 'conv:' + String(loc || 'default').slice(0, 120);
  }

  function saveDraft(key, text) {
    var api = getDaemonInfo();
    if (!api.baseUrl || !key) return Promise.resolve(false);
    var headers = { 'Content-Type': 'application/json' };
    if (api.token) headers['X-Sidecar-Token'] = api.token;
    return fetch(api.baseUrl + '/api/drafts', {
      method: 'POST',
      headers: headers,
      body: JSON.stringify({ action: 'upsert', key: key, text: String(text || '') }),
    })
      .then(function (r) { return r.ok; })
      .catch(function () { return false; });
  }

  function loadDraft(key) {
    var api = getDaemonInfo();
    if (!api.baseUrl || !key) return Promise.resolve(null);
    var headers = api.token ? { 'X-Sidecar-Token': api.token } : {};
    return fetch(api.baseUrl + '/api/drafts?key=' + encodeURIComponent(key), { headers: headers })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { return d && d.ok ? d.draft : null; })
      .catch(function () { return null; });
  }

  function mount(cfg) {
    destroy();
    var wb = (cfg && cfg.workbench) || {};
    if (wb.composerDrafts === false) return false;
    inputHandler = function (ev) {
      var target = ev.target;
      if (!target || !target.matches || !target.matches('textarea, [contenteditable="true"]')) return;
      var text = 'value' in target ? target.value : target.textContent;
      if (timer) clearTimeout(timer);
      timer = setTimeout(function () {
        saveDraft(resolveDraftKey(), text || '');
      }, 450);
    };
    document.addEventListener('input', inputHandler, true);
    document.documentElement.setAttribute('data-prism-composer-drafts', 'on');
    return true;
  }

  function destroy() {
    if (timer) { clearTimeout(timer); timer = null; }
    if (inputHandler) { document.removeEventListener('input', inputHandler, true); inputHandler = null; }
    if (document.documentElement) document.documentElement.removeAttribute('data-prism-composer-drafts');
  }

  root[NS] = {
    id: 'ch25-composer-drafts',
    mount: mount,
    destroy: destroy,
    saveDraft: saveDraft,
    loadDraft: loadDraft,
    resolveDraftKey: resolveDraftKey,
  };
  if (root.__PRISM_CONFIG__) mount(root.__PRISM_CONFIG__);
})(typeof window !== 'undefined' ? window : globalThis);
