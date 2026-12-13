(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.__dsActivityView = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function applyDragReorder(ids, draggedId, targetId) {
    var list = Array.isArray(ids) ? ids.slice() : [];
    var fromIdx = list.indexOf(draggedId);
    var toIdx = list.indexOf(targetId);
    if (fromIdx < 0 || toIdx < 0 || fromIdx === toIdx) return list;
    var item = list.splice(fromIdx, 1)[0];
    list.splice(toIdx, 0, item);
    return list;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function createActivityView(options) {
    var opts = options || {};
    var doc = opts.document || (typeof document !== 'undefined' ? document : null);
    var onAction = typeof opts.onAction === 'function' ? opts.onAction : function () {};
    var open = false;
    var state = { priority: [], dailyGroups: [], customOrder: [] };
    var draggedId = null;

    function ensureOverlay() {
      if (!doc || !doc.body) return null;
      var el = doc.getElementById('ds-activity-view');
      if (!el) {
        el = doc.createElement('aside');
        el.setAttribute('id', 'ds-activity-view');
        el.setAttribute('class', 'ds-activity-view');
        el.setAttribute('role', 'dialog');
        el.setAttribute('aria-label', '活动视图');
        doc.body.appendChild(el);
      }
      el.style.setProperty('display', open ? 'flex' : 'none');
      el.setAttribute('data-open', open ? 'true' : 'false');
      return el;
    }

    function renderItem(item) {
      var title = escapeHtml(item.displayTitle || item.title || item.id);
      var l1 = escapeHtml(item.line1 || '');
      var l2 = escapeHtml(item.line2 || '');
      var unreadCls = item.unread ? ' is-unread' : ' is-read';
      return (
        '<div class="ds-act-row' + unreadCls + '" draggable="true" data-activity-id="' + escapeHtml(item.id) + '">' +
        '<div class="ds-act-head">' +
        '<span class="ds-act-title" data-editable-title="' + escapeHtml(item.id) + '">' + title + '</span>' +
        '<button type="button" class="ds-act-read-btn" data-mark-read="' + escapeHtml(item.id) + '">' + (item.unread ? '标为已读' : '已读') + '</button>' +
        '</div>' +
        '<div class="ds-act-line1">' + l1 + '</div>' +
        '<div class="ds-act-line2">' + l2 + '</div>' +
        '</div>'
      );
    }

    function render() {
      var el = ensureOverlay();
      if (!el || !open) return;
      var prioHtml = (state.priority || []).map(renderItem).join('');
      var dailyHtml = (state.dailyGroups || []).map(function (grp) {
        return '<div class="ds-act-day-grp"><div class="ds-act-day-lbl">' + escapeHtml(grp.label || grp.day) + '</div>' +
          (grp.items || []).map(renderItem).join('') + '</div>';
      }).join('');
      el.innerHTML =
        '<div class="ds-act-header"><span>活动中心 (Ctrl+Alt+U)</span><button type="button" data-close-activity="1">×</button></div>' +
        '<div class="ds-act-section"><div class="ds-act-sec-lbl">优先关注</div>' + (prioHtml || '<div class="ds-act-empty">暂无优先项</div>') + '</div>' +
        '<div class="ds-act-section">' + dailyHtml + '</div>';
    }

    function toggle(force) {
      open = typeof force === 'boolean' ? force : !open;
      ensureOverlay();
      if (open) render();
      return open;
    }

    function handleKeydown(ev) {
      if (!ev) return false;
      var key = String(ev.key || '').toLowerCase();
      if (ev.ctrlKey && ev.altKey && key === 'u') {
        if (typeof ev.preventDefault === 'function') ev.preventDefault();
        toggle();
        return true;
      }
      if (open && key === 'escape') {
        toggle(false);
        return true;
      }
      return false;
    }

    function renameItem(id, nextTitle) {
      var clean = String(nextTitle || '').trim();
      if (!id || !clean) return false;
      var updateList = function (arr) {
        for (var i = 0; i < (arr || []).length; i++) {
          if (arr[i].id === id) arr[i].displayTitle = clean;
        }
      };
      updateList(state.priority);
      for (var g = 0; g < (state.dailyGroups || []).length; g++) {
        updateList(state.dailyGroups[g].items);
      }
      onAction({ action: 'rename', id: id, title: clean });
      if (open) render();
      return true;
    }

    function markRead(id) {
      if (!id) return false;
      var updateList = function (arr) {
        for (var i = 0; i < (arr || []).length; i++) {
          if (arr[i].id === id) arr[i].unread = false;
        }
      };
      updateList(state.priority);
      for (var g = 0; g < (state.dailyGroups || []).length; g++) {
        updateList(state.dailyGroups[g].items);
      }
      onAction({ action: 'mark-read', id: id });
      if (open) render();
      return true;
    }

    function reorder(fromId, toId) {
      var baseOrder = state.customOrder.length
        ? state.customOrder
        : (state.priority || []).map(function (i) { return i.id; });
      state.customOrder = applyDragReorder(baseOrder, fromId, toId);
      onAction({ action: 'reorder', order: state.customOrder });
      render();
      return state.customOrder;
    }

    function onDragStart(ev) {
      var row = ev && ev.target && ev.target.closest ? ev.target.closest('[data-activity-id]') : null;
      if (row) draggedId = row.getAttribute('data-activity-id');
    }

    function onDrop(ev) {
      var row = ev && ev.target && ev.target.closest ? ev.target.closest('[data-activity-id]') : null;
      var targetId = row ? row.getAttribute('data-activity-id') : null;
      if (draggedId && targetId && draggedId !== targetId) {
        reorder(draggedId, targetId);
      }
      draggedId = null;
    }

    function onClick(ev) {
      var tgt = ev && ev.target;
      if (!tgt || !tgt.closest) return;
      var closeBtn = tgt.closest('[data-close-activity]');
      if (closeBtn) {
        toggle(false);
        return;
      }
      var readBtn = tgt.closest('[data-mark-read]');
      if (readBtn) {
        markRead(readBtn.getAttribute('data-mark-read'));
        return;
      }
    }

    function onDblClick(ev) {
      var tgt = ev && ev.target;
      if (!tgt || !tgt.closest) return;
      var titleEl = tgt.closest('[data-editable-title]');
      if (!titleEl) return;
      var id = titleEl.getAttribute('data-editable-title');
      if (typeof opts.promptRename === 'function') {
        var next = opts.promptRename(id, titleEl.textContent || '');
        if (next) renameItem(id, next);
      } else if (titleEl.setAttribute) {
        titleEl.setAttribute('contenteditable', 'true');
      }
    }

    function onChange(ev) {
      var tgt = ev && ev.target;
      if (!tgt || !tgt.getAttribute) return;
      var id = tgt.getAttribute('data-rename-input');
      if (id) renameItem(id, tgt.value);
    }

    var bound = false;
    function bindEvents() {
      if (!doc || bound) return;
      bound = true;
      doc.addEventListener('keydown', handleKeydown);
      doc.addEventListener('dragstart', onDragStart);
      doc.addEventListener('drop', onDrop);
      doc.addEventListener('click', onClick);
      doc.addEventListener('dblclick', onDblClick);
      doc.addEventListener('change', onChange);
    }

    function unbindEvents() {
      if (!doc || !bound) return;
      bound = false;
      doc.removeEventListener('keydown', handleKeydown);
      doc.removeEventListener('dragstart', onDragStart);
      doc.removeEventListener('drop', onDrop);
      doc.removeEventListener('click', onClick);
      doc.removeEventListener('dblclick', onDblClick);
      doc.removeEventListener('change', onChange);
    }

    if (!opts.skipAutoBind) bindEvents();

    return {
      isOpen: function () { return open; },
      toggle: toggle,
      setData: function (next) {
        state = Object.assign({ priority: [], dailyGroups: [], customOrder: [] }, next || {});
        if (open) render();
      },
      handleKeydown: handleKeydown,
      renameItem: renameItem,
      reorder: reorder,
      markRead: markRead,
      destroy: function () {
        unbindEvents();
        var el = doc && doc.getElementById ? doc.getElementById('ds-activity-view') : null;
        if (el) el.remove();
      },
    };
  }

  return { createActivityView: createActivityView, applyDragReorder: applyDragReorder };
});
