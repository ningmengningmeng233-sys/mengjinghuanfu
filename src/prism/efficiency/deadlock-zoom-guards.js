(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.__dsDeadlockZoomGuards = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  var MIN_ZOOM = 0.75;
  var MAX_ZOOM = 1.5;

  function clampZoom(val) {
    var num = Number(val);
    if (!Number.isFinite(num)) return 1.0;
    return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number(num.toFixed(2))));
  }

  function installDeadlockZoomGuards(options) {
    var opts = options || {};
    var doc = opts.document || (typeof document !== 'undefined' ? document : null);
    var win = opts.window || (typeof window !== 'undefined' ? window : null);
    var zoom = clampZoom(opts.initialZoom || 1.0);
    var onZoomChange = typeof opts.onZoomChange === 'function' ? opts.onZoomChange : function () {};

    function applyZoom(next) {
      zoom = clampZoom(next);
      if (doc && doc.documentElement && doc.documentElement.style) {
        doc.documentElement.style.setProperty('--ds-ui-zoom', String(zoom));
        doc.documentElement.style.zoom = String(zoom);
      }
      onZoomChange(zoom);
      return zoom;
    }

    function hasOpenModal() {
      if (!doc || !doc.querySelector) return false;
      return Boolean(doc.querySelector('[role="dialog"]:not([hidden]), [data-radix-popper-content-wrapper], .agy-dialog'));
    }

    function recoverDeadlock() {
      if (!doc || !doc.body) return false;
      var fixed = false;
      var body = doc.body;
      var pe = body.style && (body.style.pointerEvents || (body.style.getPropertyValue && body.style.getPropertyValue('pointer-events')));
      var scrollLocked = body.getAttribute && body.getAttribute('data-scroll-locked');
      var ariaHidden = body.getAttribute && body.getAttribute('aria-hidden');

      if (!hasOpenModal() && (pe === 'none' || scrollLocked || ariaHidden === 'true')) {
        if (body.style) {
          body.style.pointerEvents = '';
          if (body.style.removeProperty) body.style.removeProperty('pointer-events');
        }
        if (body.removeAttribute) {
          body.removeAttribute('data-scroll-locked');
          body.removeAttribute('aria-hidden');
        }
        fixed = true;
      }
      return fixed;
    }

    function onKeydown(ev) {
      if (!ev) return;
      if (ev.key === 'Escape') {
        recoverDeadlock();
        return;
      }
      if (!(ev.ctrlKey || ev.metaKey)) return;
      if (ev.key === '=' || ev.key === '+') {
        if (typeof ev.preventDefault === 'function') ev.preventDefault();
        applyZoom(zoom + 0.05);
      } else if (ev.key === '-') {
        if (typeof ev.preventDefault === 'function') ev.preventDefault();
        applyZoom(zoom - 0.05);
      } else if (ev.key === '0') {
        if (typeof ev.preventDefault === 'function') ev.preventDefault();
        applyZoom(1.0);
      }
    }

    if (doc && doc.addEventListener) doc.addEventListener('keydown', onKeydown);
    var watchdog = typeof setInterval === 'function' ? setInterval(recoverDeadlock, 2500) : null;
    if (watchdog && typeof watchdog.unref === 'function') watchdog.unref();

    return {
      recoverDeadlock: recoverDeadlock,
      stepZoom: function (delta) { return applyZoom(zoom + Number(delta || 0)); },
      resetZoom: function () { return applyZoom(1.0); },
      getZoom: function () { return zoom; },
      destroy: function () {
        if (watchdog) clearInterval(watchdog);
        if (doc && doc.removeEventListener) doc.removeEventListener('keydown', onKeydown);
        if (win && win.__dsZoomGuardInstalled) delete win.__dsZoomGuardInstalled;
      },
    };
  }

  return {
    installDeadlockZoomGuards: installDeadlockZoomGuards,
    clampZoom: clampZoom,
    MIN_ZOOM: MIN_ZOOM,
    MAX_ZOOM: MAX_ZOOM,
  };
});
