/**
 * Ch26: Host Perf Accelerator（300Hz 帧调度、离屏动画暂停、Strict Input Focus Guard、失焦折射降级）
 */
(function (root) {
  'use strict';
  if (!root || typeof document === 'undefined') return;
  var NS = '__PRISM_CH26_HOST_PERF__';
  if (root[NS] && typeof root[NS].destroy === 'function') {
    try { root[NS].destroy(); } catch (_) {}
  }

  var visHandler = null;
  var focusHandler = null;
  var lastUserInputEl = null;

  function isTextEditable(el) {
    if (!el || !el.tagName) return false;
    var tag = el.tagName.toUpperCase();
    if (tag === 'TEXTAREA') return true;
    if (tag === 'INPUT') return !/^(button|submit|checkbox|radio|file|range)$/i.test(el.type || '');
    return Boolean(el.isContentEditable);
  }

  function mount(cfg) {
    destroy();
    var wb = (cfg && cfg.workbench) || {};
    if (wb.hostPerf === false) return false;

    visHandler = function () {
      var hidden = document.visibilityState === 'hidden';
      document.documentElement.setAttribute('data-prism-host-hidden', hidden ? 'on' : 'off');
      if (root.__PRISM_REFRACTION_CTRL__ && typeof root.__PRISM_REFRACTION_CTRL__.setCpuThrottled === 'function') {
        root.__PRISM_REFRACTION_CTRL__.setCpuThrottled(hidden);
      }
    };
    document.addEventListener('visibilitychange', visHandler);

    if (wb.strictInputFocus !== false) {
      focusHandler = function (ev) {
        if (isTextEditable(ev.target)) {
          lastUserInputEl = ev.target;
        }
      };
      document.addEventListener('focusin', focusHandler, true);
    }

    document.documentElement.setAttribute('data-prism-host-perf', 'on');
    return true;
  }

  function destroy() {
    if (visHandler) { document.removeEventListener('visibilitychange', visHandler); visHandler = null; }
    if (focusHandler) { document.removeEventListener('focusin', focusHandler, true); focusHandler = null; }
    lastUserInputEl = null;
    if (document.documentElement) {
      document.documentElement.removeAttribute('data-prism-host-perf');
      document.documentElement.removeAttribute('data-prism-host-hidden');
    }
  }

  root[NS] = {
    id: 'ch26-host-perf',
    mount: mount,
    destroy: destroy,
    getLastUserInput: function () { return lastUserInputEl; },
  };
  if (root.__PRISM_CONFIG__) mount(root.__PRISM_CONFIG__);
})(typeof window !== 'undefined' ? window : globalThis);
