/**
 * Ch16: 划词上下文菜单 & `/btw` 侧边快速分支提问频道
 */
(function (root) {
  'use strict';
  if (!root || typeof document === 'undefined') return;
  var NS = '__PRISM_CH16_BTW__';
  if (root[NS] && typeof root[NS].destroy === 'function') {
    try { root[NS].destroy(); } catch (_) {}
  }

  var btnEl = null;
  var selHandler = null;

  function hideBtn() {
    if (btnEl) btnEl.style.display = 'none';
  }

  function setReactControlledValue(el, nextValue) {
    if (!el) return;
    if ('value' in el) {
      var tag = String(el.tagName || '').toUpperCase();
      var proto = tag === 'INPUT' && typeof root.HTMLInputElement === 'function'
        ? root.HTMLInputElement.prototype
        : typeof root.HTMLTextAreaElement === 'function'
          ? root.HTMLTextAreaElement.prototype
          : null;
      var desc = proto ? Object.getOwnPropertyDescriptor(proto, 'value') : null;
      if (desc && typeof desc.set === 'function') {
        desc.set.call(el, nextValue);
      } else {
        el.value = nextValue;
      }
    } else {
      el.textContent = nextValue;
    }
    if (typeof el.dispatchEvent === 'function' && typeof root.Event === 'function') {
      el.dispatchEvent(new root.Event('input', { bubbles: true }));
      el.dispatchEvent(new root.Event('change', { bubbles: true }));
    }
  }

  function injectBtwPrompt(snippet) {
    var input = document.querySelector('textarea, [contenteditable="true"][role="textbox"]');
    if (!input) return false;
    var cur = 'value' in input ? input.value : input.textContent;
    var prefix = '/btw 关于「' + String(snippet || '').trim().slice(0, 140) + '」：';
    var nextVal = prefix + (cur ? '\n' + cur : '');
    setReactControlledValue(input, nextVal);
    if (typeof input.focus === 'function') input.focus();
    hideBtn();
    return true;
  }

  function mount(cfg) {
    destroy();
    var wb = (cfg && cfg.workbench) || {};
    if (wb.contextMenuBtw === false) return false;

    btnEl = document.createElement('button');
    btnEl.id = 'prism-btw-chip';
    btnEl.type = 'button';
    btnEl.className = 'lg-glass-clear';
    btnEl.setAttribute('data-prism-glass-surface', 'clear');
    btnEl.textContent = '/btw 追问';
    btnEl.style.cssText = 'position:fixed;display:none;z-index:2147482600;padding:4px 10px;border-radius:999px;font-size:12px;cursor:pointer;';
    btnEl.addEventListener('click', function () {
      var sel = root.getSelection ? String(root.getSelection() || '') : '';
      if (sel.trim()) injectBtwPrompt(sel);
    });
    (document.body || document.documentElement).appendChild(btnEl);

    selHandler = function () {
      var sel = root.getSelection ? root.getSelection() : null;
      var text = sel ? String(sel).trim() : '';
      if (!text || text.length < 2 || !sel.rangeCount) {
        hideBtn();
        return;
      }
      var rect = sel.getRangeAt(0).getBoundingClientRect();
      if (!rect || (rect.width === 0 && rect.height === 0)) {
        hideBtn();
        return;
      }
      btnEl.style.left = Math.max(8, Math.min(rect.right + 6, (root.innerWidth || 1024) - 100)) + 'px';
      btnEl.style.top = Math.max(8, rect.top - 28) + 'px';
      btnEl.style.display = 'inline-flex';
    };
    document.addEventListener('mouseup', selHandler, true);
    return true;
  }

  function destroy() {
    if (selHandler) { document.removeEventListener('mouseup', selHandler, true); selHandler = null; }
    if (btnEl && btnEl.parentNode) btnEl.parentNode.removeChild(btnEl);
    btnEl = null;
  }

  root[NS] = { id: 'ch16-context-menu-btw', mount: mount, destroy: destroy, injectBtwPrompt: injectBtwPrompt };
  if (root.__PRISM_CONFIG__) mount(root.__PRISM_CONFIG__);
})(typeof window !== 'undefined' ? window : globalThis);
