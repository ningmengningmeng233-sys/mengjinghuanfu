/**
 * Ch24: Context Guard 上下文占用率实时哨兵（接近阈值提醒 /compact）
 */
(function (root) {
  'use strict';
  if (!root || typeof document === 'undefined') return;
  var NS = '__PRISM_CH24_CONTEXT_GUARD__';
  if (root[NS] && typeof root[NS].destroy === 'function') {
    try { root[NS].destroy(); } catch (_) {}
  }

  var badgeEl = null;

  function evaluateUsage(usedTokens, maxTokens, thresholdPct) {
    var total = Number(maxTokens) > 0 ? Number(maxTokens) : 200000;
    var used = Math.max(0, Number(usedTokens) || 0);
    var pct = Math.round((used / total) * 100);
    var threshold = Math.max(50, Math.min(98, Number(thresholdPct) || 80));
    return { pct: pct, threshold: threshold, shouldCompact: pct >= threshold };
  }

  function updateBadge(usedTokens, maxTokens, thresholdPct) {
    var status = evaluateUsage(usedTokens, maxTokens, thresholdPct);
    if (!badgeEl) return status;
    badgeEl.style.display = status.shouldCompact ? 'inline-flex' : 'none';
    badgeEl.textContent = '上下文 ' + status.pct + '% · 建议 /compact';
    return status;
  }

  function mount(cfg) {
    var wb = (cfg && cfg.workbench) || {};
    if (wb.contextGuard === false) return false;
    badgeEl = document.createElement('span');
    badgeEl.id = 'prism-context-guard-pill';
    badgeEl.className = 'lg-glass-clear';
    badgeEl.setAttribute('data-prism-glass-surface', 'clear');
    badgeEl.style.cssText = 'display:none;position:fixed;bottom:92px;right:18px;padding:4px 10px;border-radius:999px;font-size:11px;z-index:2147482400;color:#fbbf24;';
    (document.body || document.documentElement).appendChild(badgeEl);
    document.documentElement.setAttribute('data-prism-context-guard', 'on');
    return true;
  }

  function destroy() {
    if (badgeEl && badgeEl.parentNode) badgeEl.parentNode.removeChild(badgeEl);
    badgeEl = null;
    if (document.documentElement) document.documentElement.removeAttribute('data-prism-context-guard');
  }

  root[NS] = {
    id: 'ch24-context-guard',
    mount: mount,
    destroy: destroy,
    evaluateUsage: evaluateUsage,
    updateBadge: updateBadge,
  };
  if (root.__PRISM_CONFIG__) mount(root.__PRISM_CONFIG__);
})(typeof window !== 'undefined' ? window : globalThis);
