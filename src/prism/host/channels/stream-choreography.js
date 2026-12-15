/**
 * Stream Choreography: 流式输出节奏编排 + 自动旁路高耗能折射滤镜
 */
(function (root) {
  'use strict';
  if (!root || typeof document === 'undefined') return;
  var NS = '__PRISM_STREAM_CHOREOGRAPHY__';
  if (root[NS] && typeof root[NS].destroy === 'function') {
    try { root[NS].destroy(); } catch (_) {}
  }

  var observer = null;
  var idleTimer = null;

  function setStreamingActive(active) {
    var flag = Boolean(active);
    if (document.documentElement) {
      document.documentElement.setAttribute('data-prism-streaming', flag ? 'on' : 'off');
    }
    if (root.__PRISM_REFRACTION_CTRL__ && typeof root.__PRISM_REFRACTION_CTRL__.setStreaming === 'function') {
      root.__PRISM_REFRACTION_CTRL__.setStreaming(flag);
    }
  }

  function detectStreamingDom() {
    return Boolean(
      document.querySelector('.codicon-loading, [data-is-streaming="true"], .agy-streaming-indicator, .result-streaming')
    );
  }

  function mount(cfg) {
    destroy();
    if (cfg && cfg.skinMode === 'codex-minimal') return false;
    setStreamingActive(detectStreamingDom());
    if (typeof MutationObserver !== 'undefined') {
      observer = new MutationObserver(function () {
        var active = detectStreamingDom();
        if (active) {
          if (idleTimer) clearTimeout(idleTimer);
          setStreamingActive(true);
          idleTimer = setTimeout(function () {
            if (!detectStreamingDom()) setStreamingActive(false);
          }, 800);
        }
      });
      observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true });
    }
    return true;
  }

  function destroy() {
    if (idleTimer) { clearTimeout(idleTimer); idleTimer = null; }
    if (observer) { observer.disconnect(); observer = null; }
    setStreamingActive(false);
  }

  root[NS] = {
    id: 'stream-choreography',
    mount: mount,
    destroy: destroy,
    setStreamingActive: setStreamingActive,
  };
  if (root.__PRISM_CONFIG__) mount(root.__PRISM_CONFIG__);
})(typeof window !== 'undefined' ? window : globalThis);
