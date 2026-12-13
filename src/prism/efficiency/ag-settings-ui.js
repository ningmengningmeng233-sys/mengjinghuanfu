(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.__dsAgSettingsUi = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  var EMBED_ID = 'ds-settings-embed';

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getByPath(obj, dotPath, fallback) {
    var parts = String(dotPath || '').split('.').filter(Boolean);
    var cur = obj;
    for (var i = 0; i < parts.length; i++) {
      if (!cur || typeof cur !== 'object' || !(parts[i] in cur)) return fallback;
      cur = cur[parts[i]];
    }
    return cur === undefined ? fallback : cur;
  }

  function setByPath(obj, dotPath, value) {
    if (!obj || typeof obj !== 'object') return;
    var parts = String(dotPath || '').split('.').filter(Boolean);
    var cur = obj;
    for (var i = 0; i < parts.length - 1; i++) {
      var k = parts[i];
      if (!cur[k] || typeof cur[k] !== 'object') cur[k] = {};
      cur = cur[k];
    }
    if (parts.length) cur[parts[parts.length - 1]] = value;
  }

  function createAgSettingsUi(options) {
    var opts = options || {};
    var doc = opts.document || (typeof document !== 'undefined' ? document : null);
    var mountTarget = opts.mountTarget || null;
    var store = opts.store || { global: {} };
    if (!store.global || typeof store.global !== 'object') store.global = {};
    var onChange = typeof opts.onChange === 'function' ? opts.onChange : function () {};
    var boundPanel = null;

    function resolveTarget() {
      if (mountTarget) return mountTarget;
      if (!doc) return null;
      return doc.querySelector('[role="dialog"] [data-settings-content], .settings-editor-container, .agy-settings-pane') || doc.body;
    }

    function readField(dotPath, fallback) {
      var gVal = getByPath(store.global, dotPath, undefined);
      if (gVal !== undefined) return gVal;
      return getByPath(store, dotPath, fallback);
    }

    function handleFieldEvent(ev) {
      var tgt = ev && ev.target;
      if (!tgt || !tgt.getAttribute) return;
      var key = tgt.getAttribute('data-ds-setting');
      if (!key) return;
      var val = tgt.type === 'checkbox' ? Boolean(tgt.checked) : tgt.value;
      updateSetting(key, val);
    }

    function mount() {
      if (!doc) return null;
      var target = resolveTarget();
      if (!target) return null;
      var existing = doc.getElementById(EMBED_ID);
      if (existing) return existing;

      var panel = doc.createElement('section');
      panel.setAttribute('id', EMBED_ID);
      panel.setAttribute('class', 'ds-settings-embed');

      var provider = readField('telemetry.provider', 'unified');
      var quotaStyle = readField('telemetry.quotaStyle', 'segments');
      var launchProvider = readField('launchPanel.provider', 'home-studio');
      var hostLoc = readField('workbench.hostLocalization', 'auto');
      var i18nEnabled = hostLoc !== 'off' && hostLoc !== false;

      panel.innerHTML =
        '<h3 class="ds-set-title">DreamSkin Prism 5.0 增强配置</h3>' +
        '<div class="ds-set-grid">' +
        '<label>底栏遥测源 <select data-ds-setting="telemetry.provider">' +
        '<option value="unified"' + (provider === 'unified' ? ' selected' : '') + '>统一融合</option>' +
        '<option value="vial"' + (provider === 'vial' ? ' selected' : '') + '>Vial</option>' +
        '<option value="codex-bento"' + (provider === 'codex-bento' ? ' selected' : '') + '>Codex Bento</option>' +
        '<option value="agy-capsule"' + (provider === 'agy-capsule' ? ' selected' : '') + '>Agy Capsule</option>' +
        '</select></label>' +
        '<label>配额主样式 <input type="text" data-ds-setting="telemetry.quotaStyle" value="' + escapeHtml(quotaStyle) + '" /></label>' +
        '<label>启动面板 <input type="text" data-ds-setting="launchPanel.provider" value="' + escapeHtml(launchProvider) + '" /></label>' +
        '<label><input type="checkbox" data-ds-setting="workbench.hostLocalization"' + (i18nEnabled ? ' checked' : '') + ' /> 启用原地中文汉化</label>' +
        '</div>';

      if (panel.addEventListener) {
        panel.addEventListener('change', handleFieldEvent);
        panel.addEventListener('input', handleFieldEvent);
      }
      boundPanel = panel;
      target.appendChild(panel);
      return panel;
    }

    function updateSetting(key, value) {
      var cleanKey = String(key || '').replace(/^global\./, '');
      var finalVal = cleanKey === 'workbench.hostLocalization' && typeof value === 'boolean'
        ? (value ? 'auto' : 'off')
        : value;
      setByPath(store.global, cleanKey, finalVal);
      onChange({ path: 'global.' + cleanKey, key: cleanKey, value: finalVal, store: store });
    }

    function destroy() {
      if (boundPanel && boundPanel.removeEventListener) {
        boundPanel.removeEventListener('change', handleFieldEvent);
        boundPanel.removeEventListener('input', handleFieldEvent);
      }
      boundPanel = null;
      var el = doc && doc.getElementById ? doc.getElementById(EMBED_ID) : null;
      if (el) el.remove();
    }

    return {
      mount: mount,
      updateSetting: updateSetting,
      getStore: function () { return store; },
      destroy: destroy,
    };
  }

  return { createAgSettingsUi: createAgSettingsUi, EMBED_ID: EMBED_ID };
});
