/**
 * Ch17: 项目会话虚拟分区折叠树（严格走 studio-daemon /api/partitions 持久化，禁止浏览器本地存储）
 */
(function (root) {
  'use strict';
  if (!root || typeof document === 'undefined') return;
  var NS = '__PRISM_CH17_PROJECT_PARTITIONS__';
  if (root[NS] && typeof root[NS].destroy === 'function') {
    try { root[NS].destroy(); } catch (_) {}
  }

  var state = { partitions: [], assignments: {} };

  function getDaemonInfo() {
    var api = root.__PRISM_DAEMON_API__ || {};
    return {
      baseUrl: String(api.baseUrl || '').replace(/\/+$/, ''),
      token: String(api.token || ''),
    };
  }

  function loadFromDaemon() {
    var api = getDaemonInfo();
    if (!api.baseUrl) return Promise.resolve(state);
    var headers = api.token ? { 'X-Sidecar-Token': api.token } : {};
    return fetch(api.baseUrl + '/api/partitions', { headers: headers })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (data && data.ok) {
          state = { partitions: data.partitions || [], assignments: data.assignments || {} };
        }
        return state;
      })
      .catch(function () { return state; });
  }

  function dispatchAction(payload) {
    var api = getDaemonInfo();
    if (!api.baseUrl) return Promise.resolve(state);
    var headers = { 'Content-Type': 'application/json' };
    if (api.token) headers['X-Sidecar-Token'] = api.token;
    return fetch(api.baseUrl + '/api/partitions', {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(payload || {}),
    })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (data && data.ok) {
          state = { partitions: data.partitions || [], assignments: data.assignments || {} };
        }
        return state;
      })
      .catch(function () { return state; });
  }

  function mount(cfg) {
    var wb = (cfg && cfg.global && cfg.global.workbench) || (cfg && cfg.workbench) || {};
    if (wb.projectPartitions !== true) return false;
    document.documentElement.setAttribute('data-prism-project-partitions', 'on');
    loadFromDaemon();
    return true;
  }

  function destroy() {
    if (document.documentElement) document.documentElement.removeAttribute('data-prism-project-partitions');
  }

  root[NS] = {
    id: 'ch17-project-partitions',
    mount: mount,
    destroy: destroy,
    loadFromDaemon: loadFromDaemon,
    dispatchAction: dispatchAction,
    getState: function () { return state; },
  };
  if (root.__PRISM_CONFIG__) mount(root.__PRISM_CONFIG__);
})(typeof window !== 'undefined' ? window : globalThis);
