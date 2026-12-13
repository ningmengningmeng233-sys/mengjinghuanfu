(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.__dsModelPickerEnhanced = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  var PERIODIC_I18N_9LOC = {
    'en': { off: 'Off', minimal: 'Min', low: 'Low', medium: 'Med', high: 'High', xhigh: 'Max', max: 'Max', hidden: 'Hidden', restore: 'Restore' },
    'zh-CN': { off: '关闭', minimal: '极简', low: '轻思', medium: '均衡', high: '深度', xhigh: '极深', max: '极限', hidden: '已隐藏', restore: '恢复显示' },
    'zh-TW': { off: '關閉', minimal: '極簡', low: '輕思', medium: '均衡', high: '深度', xhigh: '極深', max: '極限', hidden: '已隱藏', restore: '恢復顯示' },
    'ja': { off: 'オフ', minimal: '最小', low: '低', medium: '中', high: '高', xhigh: '最高', max: '最大', hidden: '非表示', restore: '復元' },
    'ko': { off: '끔', minimal: '최소', low: '낮음', medium: '보통', high: '높음', xhigh: '최대', max: '최고', hidden: '숨김', restore: '복원' },
    'de': { off: 'Aus', minimal: 'Min', low: 'Niedrig', medium: 'Mittel', high: 'Hoch', xhigh: 'Max', max: 'Max', hidden: 'Versteckt', restore: 'Wiederherstellen' },
    'fr': { off: 'Désact', minimal: 'Min', low: 'Bas', medium: 'Moyen', high: 'Élevé', xhigh: 'Max', max: 'Max', hidden: 'Masqué', restore: 'Restaurer' },
    'es': { off: 'Apagado', minimal: 'Mín', low: 'Bajo', medium: 'Medio', high: 'Alto', xhigh: 'Máx', max: 'Máx', hidden: 'Oculto', restore: 'Restaurar' },
    'ru': { off: 'Выкл', minimal: 'Мин', low: 'Низк', medium: 'Сред', high: 'Выс', xhigh: 'Макс', max: 'Макс', hidden: 'Скрыто', restore: 'Вернуть' },
  };

  var NOISE_BADGE_RE = /^(?:new|notice|beta|preview)$/i;

  function stripPickerBadges(badges) {
    if (!Array.isArray(badges)) return [];
    return badges.filter(function (b) { return !NOISE_BADGE_RE.test(String(b || '').trim()); });
  }

  function classifyModelDotColor(modelId) {
    var lower = String(modelId || '').toLowerCase();
    if (lower.indexOf('claude') >= 0 || lower.indexOf('sonnet') >= 0 || lower.indexOf('opus') >= 0) return '#d97757';
    if (lower.indexOf('gemini') >= 0) return '#4285f4';
    if (lower.indexOf('gpt') >= 0 || lower.indexOf('codex') >= 0) return '#10a37f';
    if (lower.indexOf('deepseek') >= 0) return '#4d6bfe';
    return '#94a3b8';
  }

  function resolveModelEffort(model) {
    if (!model) return 'medium';
    var explicit = String(model.effort || model.effortLevel || '').toLowerCase().trim();
    if (explicit && PERIODIC_I18N_9LOC.en[explicit]) return explicit;
    var text = (String(model.label || '') + ' ' + String(model.id || '')).toLowerCase();
    if (/\b(?:xhigh|extra\s*high|max)\b|极高|超高/.test(text)) return 'xhigh';
    if (/\b(?:high)\b|高思考|深度/.test(text)) return 'high';
    if (/\b(?:medium|med)\b|中等|均衡/.test(text)) return 'medium';
    if (/\b(?:low|flash|mini|haiku)\b|轻思|低思考/.test(text)) return 'low';
    if (/\b(?:minimal|nano)\b|极简/.test(text)) return 'minimal';
    if (/\b(?:off|none)\b|关闭/.test(text)) return 'off';
    if (text.indexOf('opus') >= 0 || text.indexOf('codex') >= 0) return 'xhigh';
    if (text.indexOf('pro') >= 0 || text.indexOf('sonnet') >= 0) return 'high';
    return 'medium';
  }

  function createEnhancedModelPicker(options) {
    var opts = options || {};
    var doc = opts.document || (typeof document !== 'undefined' ? document : null);
    var onChange = typeof opts.onChange === 'function' ? opts.onChange : function () {};
    var locale = PERIODIC_I18N_9LOC[opts.locale] ? opts.locale : 'zh-CN';
    var hiddenSet = new Set(Array.isArray(opts.hiddenModels) ? opts.hiddenModels : []);
    var models = (Array.isArray(opts.models) ? opts.models : []).map(function (m) {
      return Object.assign({}, m, {
        badges: stripPickerBadges(m.badges),
        dotColor: m.dotColor || classifyModelDotColor(m.id),
        effort: resolveModelEffort(m),
      });
    });
    var hoverExpandedId = null;

    function getVisibleModels() {
      return models.filter(function (m) { return !hiddenSet.has(m.id); });
    }

    function hideModel(id) {
      if (id) hiddenSet.add(String(id));
      onChange({ action: 'hide', modelId: id, hiddenModels: Array.from(hiddenSet) });
      render();
    }

    function restoreModel(id) {
      if (id) hiddenSet.delete(String(id));
      onChange({ action: 'restore', modelId: id, hiddenModels: Array.from(hiddenSet) });
      render();
    }

    function restoreAll() {
      hiddenSet.clear();
      onChange({ action: 'restore-all', hiddenModels: [] });
      render();
    }

    function selectModel(id) {
      for (var i = 0; i < models.length; i++) {
        models[i].active = models[i].id === id;
      }
      onChange({ action: 'select', modelId: id });
      render();
    }

    function bindHostEvents(host) {
      if (!host || host.__dsPickerBound || !host.addEventListener) return;
      host.__dsPickerBound = true;
      host.addEventListener('click', function (ev) {
        var tgt = ev && ev.target;
        if (!tgt || !tgt.closest) return;
        var hideBtn = tgt.closest('[data-hide-model]');
        if (hideBtn) {
          hideModel(hideBtn.getAttribute('data-hide-model'));
          return;
        }
        var restoreBtn = tgt.closest('[data-restore-model]');
        if (restoreBtn) {
          restoreModel(restoreBtn.getAttribute('data-restore-model'));
          return;
        }
        if (tgt.closest('[data-restore-all]')) {
          restoreAll();
          return;
        }
        var row = tgt.closest('[data-model-id]');
        if (row) {
          selectModel(row.getAttribute('data-model-id'));
        }
      });
      host.addEventListener('pointerenter', function (ev) {
        var row = ev && ev.target && ev.target.closest ? ev.target.closest('[data-model-id]') : null;
        if (!row) return;
        var id = row.getAttribute('data-model-id');
        if (id && hoverExpandedId !== id) {
          hoverExpandedId = id;
          row.classList?.add?.('is-expanded');
          row.setAttribute?.('data-expanded', 'true');
        }
      });
      host.addEventListener('pointerleave', function (ev) {
        var row = ev && ev.target && ev.target.closest ? ev.target.closest('[data-model-id]') : null;
        if (row) {
          hoverExpandedId = null;
          row.classList?.remove?.('is-expanded');
          row.removeAttribute?.('data-expanded');
        }
      });
    }

    function render() {
      if (!doc || !doc.body) return null;
      var host = doc.getElementById('ds-model-picker-enhanced');
      if (!host) {
        host = doc.createElement('div');
        host.setAttribute('id', 'ds-model-picker-enhanced');
        host.setAttribute('class', 'ds-model-picker-enhanced');
        doc.body.appendChild(host);
      }
      bindHostEvents(host);
      var visible = getVisibleModels();
      var locMap = PERIODIC_I18N_9LOC[locale] || PERIODIC_I18N_9LOC['zh-CN'];
      host.setAttribute('data-locale', locale);
      var rowsHtml = visible.map(function (m) {
        var activeCls = m.active ? ' is-active' : '';
        var expCls = hoverExpandedId === m.id ? ' is-expanded' : '';
        var effKey = m.effort || resolveModelEffort(m);
        var effText = locMap[effKey] || locMap.medium;
        return (
          '<div class="ds-mp-item' + activeCls + expCls + '" data-model-id="' + m.id + '" data-effort="' + effKey + '">' +
          '<span class="ds-mp-dot" style="background:' + m.dotColor + '"></span>' +
          '<span class="ds-mp-label">' + (m.label || m.id) + '</span>' +
          '<span class="ds-mp-periodic">' + effText + '</span>' +
          '<button type="button" class="ds-mp-hide" data-hide-model="' + m.id + '">' + locMap.hidden + '</button>' +
          '</div>'
        );
      }).join('');

      var hiddenIds = Array.from(hiddenSet);
      var restoreHtml = hiddenIds.length
        ? '<div class="ds-mp-hidden-bar">' +
          hiddenIds.map(function (hid) {
            return '<button type="button" class="ds-mp-restore" data-restore-model="' + hid + '">' + locMap.restore + ': ' + hid + '</button>';
          }).join('') +
          '<button type="button" class="ds-mp-restore-all" data-restore-all="1">' + locMap.restore + '</button>' +
          '</div>'
        : '';

      host.innerHTML = rowsHtml + restoreHtml;
      return host;
    }

    return {
      getVisibleModels: getVisibleModels,
      getHiddenModels: function () { return Array.from(hiddenSet); },
      hideModel: hideModel,
      restoreModel: restoreModel,
      restoreAll: restoreAll,
      selectModel: selectModel,
      setHoverModel: function (id) { hoverExpandedId = id || null; render(); },
      setLocale: function (loc) { if (PERIODIC_I18N_9LOC[loc]) locale = loc; render(); },
      render: render,
      destroy: function () {
        var host = doc && doc.getElementById ? doc.getElementById('ds-model-picker-enhanced') : null;
        if (host) host.remove();
      },
    };
  }

  return {
    PERIODIC_I18N_9LOC: PERIODIC_I18N_9LOC,
    stripPickerBadges: stripPickerBadges,
    classifyModelDotColor: classifyModelDotColor,
    resolveModelEffort: resolveModelEffort,
    createEnhancedModelPicker: createEnhancedModelPicker,
  };
});
