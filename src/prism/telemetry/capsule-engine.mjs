export const QUOTA_STYLES = ['segments', 'bar', 'rings', 'gauge', 'dots', 'compact'];
export const QUOTA_OTHER_STYLES = ['lines', 'text', 'segments', 'rings', 'rows', 'hidden'];
export const CACHE_STYLES = ['icon', 'ring', 'bar'];
export const CONTEXT_LAYOUTS = ['columns', 'rows'];

function escapeHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fmtTok(n) {
  const num = Number(n || 0);
  if (num >= 1000000) return `${(num / 1000000).toFixed(2)}M`;
  if (num >= 10000) return `${Math.round(num / 1000)}k`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
  return String(Math.round(num));
}

function fmt5hCountdown(sec) {
  const s = Math.max(0, Math.floor(Number(sec || 0)));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (h > 0) return `5h (${h}h${String(m).padStart(2, '0')}m)`;
  return `5h (${m}m)`;
}

export function classifyCacheState({
  ttlRemainingSec = null,
  cacheHitRate = 0,
  cacheWarnMin = 3,
  cacheColdMin = 4,
  cacheTtlWindowMin = 5,
} = {}) {
  if (ttlRemainingSec === null || ttlRemainingSec === undefined) {
    return { level: cacheHitRate >= 50 ? 'warm' : 'neutral', ttlRemainingSec: null, label: `${Math.round(cacheHitRate)}%` };
  }
  const ttl = Math.max(0, Number(ttlRemainingSec));
  const ttlWindow = Math.max(1, Number(cacheTtlWindowMin || 5));
  const warnThresholdSec = Math.max(0, (ttlWindow - Number(cacheWarnMin ?? 3)) * 60);
  const coldThresholdSec = Math.max(0, (ttlWindow - Number(cacheColdMin ?? 4)) * 60);

  if (ttl <= coldThresholdSec) return { level: 'red', ttlRemainingSec: ttl, label: `${ttl}s` };
  if (ttl <= warnThresholdSec) return { level: 'yellow', ttlRemainingSec: ttl, label: `${ttl}s` };
  return { level: 'green', ttlRemainingSec: ttl, label: `${Math.ceil(ttl / 60)}m` };
}

export function classifySpeedDot(tps = 0) {
  const v = Number(tps || 0);
  if (v < 10) return { color: 'red', tier: 'slow', tps: v };
  if (v < 25) return { color: 'yellow', tier: 'medium', tps: v };
  return { color: 'green', tier: 'fast', tps: v };
}

export function computeWeightedSpeedStats(samples = []) {
  const valid = (Array.isArray(samples) ? samples : []).filter((s) => Number(s?.tps) > 0 && Number(s?.tokens) > 0);
  if (!valid.length) return { weightedMean: 0, stdDev: 0, count: 0 };

  let weightSum = 0;
  let weightedSum = 0;
  for (const s of valid) {
    const w = Number(s.tokens);
    weightedSum += Number(s.tps) * w;
    weightSum += w;
  }
  const weightedMean = weightSum > 0 ? weightedSum / weightSum : 0;

  let varianceSum = 0;
  for (const s of valid) {
    const w = Number(s.tokens);
    const diff = Number(s.tps) - weightedMean;
    varianceSum += w * diff * diff;
  }
  const stdDev = weightSum > 0 ? Math.sqrt(varianceSum / weightSum) : 0;
  return {
    weightedMean: Number(weightedMean.toFixed(2)),
    stdDev: Number(stdDev.toFixed(2)),
    count: valid.length,
  };
}

export function classifyThirdCapsuleAlert({ ttftWaitMs = 0, errorText = '', queueWarnSec = 30 } = {}) {
  const wait = Number(ttftWaitMs || 0);
  const thresholdMs = Math.max(1, Number(queueWarnSec ?? 30)) * 1000;
  const queueWarning30s = wait >= thresholdMs;
  const lower = String(errorText || '').toLowerCase();

  let errorCategory = null;
  if (lower) {
    if (lower.includes('429') || lower.includes('rate limit') || lower.includes('rate_limit')) errorCategory = 'rate_limit';
    else if (lower.includes('context') || lower.includes('too long')) errorCategory = 'context_overflow';
    else if (lower.includes('quota') || lower.includes('insufficient')) errorCategory = 'quota_exhausted';
    else if (lower.includes('401') || lower.includes('403') || lower.includes('auth')) errorCategory = 'auth_error';
    else if (lower.includes('timeout') || lower.includes('503') || lower.includes('network')) errorCategory = 'network_timeout';
    else errorCategory = 'provider_error';
  }

  return {
    hasAlert: queueWarning30s || Boolean(errorCategory),
    queueWarning30s,
    queueWarnSec: Number(queueWarnSec ?? 30),
    ttftWaitSec: Number((wait / 1000).toFixed(1)),
    errorCategory,
  };
}

export function renderVialPhysicsHtml({ levelPct = 50, streaming = false, vialPhysics = true } = {}) {
  if (!vialPhysics) return '';
  const clamped = Math.max(5, Math.min(95, Math.round(Number(levelPct || 0))));
  const amp = streaming ? 3.2 : 0.8;
  return (
    `<span class="ds-vial-flask${streaming ? ' is-vibrating' : ''}" data-vial-physics="true" data-vial-amp="${amp}" title="Vial 液面共振">` +
    `<span class="ds-vial-liquid" style="height:${clamped}%"></span>` +
    `<span class="ds-vial-meniscus" style="bottom:${clamped}%"></span>` +
    `</span>`
  );
}

export function renderQuotaBar6x6({
  quota = {},
  quotaStyle = 'segments',
  quotaOtherStyle = 'lines',
  isVertexAi = false,
  hideUnavailableQuota = true,
  showWeeklyExhausted5h = true,
} = {}) {
  if (isVertexAi && hideUnavailableQuota && quota.unavailable && !quota.weeklyExhausted) {
    return '';
  }

  const style = QUOTA_STYLES.includes(quotaStyle) ? quotaStyle : 'segments';
  const otherStyle = QUOTA_OTHER_STYLES.includes(quotaOtherStyle) ? quotaOtherStyle : 'lines';

  if (quota.weeklyExhausted && showWeeklyExhausted5h !== false) {
    return `<span class="ds-quota-pill ds-quota-exhausted" data-quota-style="${style}">已达周限 · ${escapeHtml(fmt5hCountdown(quota.reset5hSec || 18000))}</span>`;
  }

  const pct = Math.max(0, Math.min(100, Number(quota.remainingPct ?? 100)));
  const pacePct = Math.max(0, Math.min(100, Number((quota.paceRatio ?? 0.5) * 100)));
  const primaryHtml = `<span class="ds-quota-primary ds-q-${style}" data-quota-style="${style}" data-pace="${pacePct}">${Math.round(pct)}%<span class="ds-pace-line" style="left:${pacePct}%"></span></span>`;
  const otherHtml = otherStyle === 'hidden'
    ? ''
    : `<span class="ds-quota-other ds-qo-${otherStyle}" data-quota-other="${otherStyle}">${escapeHtml(quota.otherLabel || '5h')}</span>`;
  return `${primaryHtml}${otherHtml}`;
}

export function renderContextSegments({
  segments = { turn0: 0, read: 0, think: 0, write: 0 },
  contextLayout = 'columns',
  fieldOrder = ['label', 'value', 'percent'],
} = {}) {
  const entries = [
    { key: 'turn0', label: '首轮', value: Number(segments.turn0 || 0) },
    { key: 'read', label: '读取', value: Number(segments.read || 0) },
    { key: 'think', label: '思考', value: Number(segments.think || 0) },
    { key: 'write', label: '输出', value: Number(segments.write || 0) },
  ];
  const total = entries.reduce((acc, e) => acc + e.value, 0);
  const order = Array.isArray(fieldOrder) && fieldOrder.length ? fieldOrder : ['label', 'value', 'percent'];
  const layoutCls = contextLayout === 'rows' ? 'rows' : 'columns';

  const itemsHtml = entries.map((e) => {
    const pct = total > 0 ? Math.round((e.value / total) * 100) : 0;
    const parts = {
      label: `<span class="ds-seg-lbl">${e.label}</span>`,
      value: `<span class="ds-seg-val">${fmtTok(e.value)}</span>`,
      percent: `<span class="ds-seg-pct">${pct}%</span>`,
    };
    const inner = order.map((k) => parts[k] || '').join(' ');
    return `<div class="ds-ctx-seg ds-ctx-${e.key}" style="flex:${Math.max(1, pct)}">${inner}</div>`;
  }).join('');

  return `<div class="ds-ctx-breakdown ds-layout-${layoutCls}" data-context-layout="${layoutCls}">${itemsHtml}</div>`;
}

export function shouldHideTelemetryBar(payload = {}, config = {}) {
  if (config.hideWhenEmpty !== false && payload.hasActiveConversation === false) return true;
  return false;
}

export function createCapsuleEngine(options = {}) {
  const doc = options.document || (typeof document !== 'undefined' ? document : null);
  const nowFn = typeof options.now === 'function' ? options.now : () => Date.now();
  const rawCfg = options.config || {};
  const config = {
    provider: 'unified',
    vialPhysics: true,
    quotaStyle: 'segments',
    quotaOtherStyle: 'lines',
    cacheIndicator: 'icon',
    contextLayout: 'columns',
    columnOrder: 'label,value,percent',
    cacheWarnMin: 3,
    cacheColdMin: 4,
    queueWarnSec: 30,
    speedIdleHoldSec: 15,
    hideUnavailableQuota: true,
    hideWhenEmpty: true,
    showWeeklyExhausted5h: true,
    shieldExternalBars: false,
    ...rawCfg,
  };
  if (rawCfg.cacheStyle && !rawCfg.cacheIndicator) config.cacheIndicator = rawCfg.cacheStyle;
  if (rawCfg.contextFieldOrder && !rawCfg.columnOrder) config.columnOrder = rawCfg.contextFieldOrder;

  const holdMs = Number.isFinite(rawCfg.showSpeedDotAfterStopMs)
    ? rawCfg.showSpeedDotAfterStopMs
    : Number(config.speedIdleHoldSec || 15) * 1000;

  const state = {
    lastPayload: {},
    streaming: false,
    lastStreamActiveAt: 0,
    speedDotVisible: false,
    hoverTooltip: null,
    pinnedTooltip: null,
    destroyed: false,
  };

  function ensureHostContainer() {
    if (!doc?.body) return null;
    const existing = doc.querySelectorAll('#ds-telemetry-bar');
    for (let i = 1; i < existing.length; i++) existing[i].remove();
    let host = existing[0] || null;
    if (!host) {
      host = doc.createElement('div');
      host.setAttribute('id', 'ds-telemetry-bar');
      host.setAttribute('class', 'ds-telemetry-bar');
      doc.body.appendChild(host);
    }
    host.setAttribute('data-provider', config.provider);
    host.setAttribute('data-pr368-compat', config.shieldExternalBars ? 'isolated' : 'coexist');
    return host;
  }

  function refreshSpeedDotState() {
    const now = nowFn();
    if (state.streaming) {
      state.lastStreamActiveAt = now;
      state.speedDotVisible = true;
    } else if (state.lastStreamActiveAt > 0 && now - state.lastStreamActiveAt <= holdMs) {
      state.speedDotVisible = true;
    } else {
      state.speedDotVisible = false;
    }
    return state.speedDotVisible;
  }

  function bindCapsuleDomEvents(host) {
    if (!host || !host.querySelectorAll) return;
    const capsules = host.querySelectorAll('[data-capsule]');
    for (const capEl of capsules) {
      const id = capEl.getAttribute?.('data-capsule');
      if (!id || !capEl.addEventListener) continue;
      capEl.addEventListener('pointerenter', () => setHover(id));
      capEl.addEventListener('pointerleave', () => {
        if (state.hoverTooltip === id) setHover(null);
      });
      capEl.addEventListener('click', () => togglePin(id));
    }
  }

  function render() {
    const host = ensureHostContainer();
    if (!host) return;
    const p = state.lastPayload;

    if (shouldHideTelemetryBar(p, config)) {
      host.style.setProperty('display', 'none');
      host.setAttribute('data-hidden-empty', 'true');
      return;
    }

    host.style.setProperty('display', 'flex');
    host.removeAttribute('data-hidden-empty');

    const dotVisible = refreshSpeedDotState();
    const speedInfo = classifySpeedDot(p.tps || 0);
    const speedStats = computeWeightedSpeedStats(p.samples || []);
    const cacheInfo = classifyCacheState({
      ttlRemainingSec: p.cacheTtlSec,
      cacheHitRate: p.cacheHitRate || 0,
      cacheWarnMin: config.cacheWarnMin,
      cacheColdMin: config.cacheColdMin,
    });
    const cacheStyle = CACHE_STYLES.includes(config.cacheIndicator) ? config.cacheIndicator : 'icon';
    const alertInfo = classifyThirdCapsuleAlert({
      ttftWaitMs: p.ttftWaitMs,
      errorText: p.errorText,
      queueWarnSec: config.queueWarnSec,
    });

    const fieldOrder = Array.isArray(config.columnOrder)
      ? config.columnOrder
      : String(config.columnOrder || 'label,value,percent').split(',').map((s) => s.trim()).filter(Boolean);

    const vialHtml = renderVialPhysicsHtml({
      levelPct: p.contextPct ?? (p.quota?.remainingPct ?? 60),
      streaming: state.streaming,
      vialPhysics: config.vialPhysics !== false,
    });
    const routedBadge = p.routedModel && p.routedModel !== p.selectedModel
      ? `<span class="ds-routed-badge" title="路由模型">⚡ ${escapeHtml(p.routedModel)}</span>`
      : '';
    const btwBadge = p.isBtwSlice ? '<span class="ds-btw-chip">/btw</span>' : '';
    const dotHtml = dotVisible
      ? `<span class="ds-speed-dot ds-dot-${speedInfo.color}${state.streaming ? ' is-streaming' : ''}"></span>`
      : '';
    const statsHtml = speedStats.count > 0
      ? `<span class="ds-tps-stats">${speedStats.weightedMean}±${speedStats.stdDev} t/s</span>`
      : `<span class="ds-tps-stats">${Math.round(p.tps || 0)} t/s</span>`;
    const compactHtml = p.compactionCount > 0
      ? `<span class="ds-compact-chip">C${p.compactionCount}</span>`
      : '';
    const cacheHtml = `<span class="ds-cache-chip ds-cache-${cacheStyle} ds-lvl-${cacheInfo.level}" data-cache-style="${cacheStyle}">${escapeHtml(cacheInfo.label)}</span>`;
    const quotaHtml = renderQuotaBar6x6({
      quota: p.quota || {},
      quotaStyle: config.quotaStyle,
      quotaOtherStyle: config.quotaOtherStyle,
      isVertexAi: Boolean(p.isVertexAi),
      hideUnavailableQuota: config.hideUnavailableQuota !== false,
      showWeeklyExhausted5h: config.showWeeklyExhausted5h !== false,
    });
    const alertHtml = alertInfo.hasAlert
      ? `<span class="ds-alert-capsule ds-alert-${escapeHtml(alertInfo.errorCategory || 'queue')}">${alertInfo.queueWarning30s ? `排队 ${alertInfo.ttftWaitSec}s` : escapeHtml(alertInfo.errorCategory)}</span>`
      : '';
    const sideHtml = (Array.isArray(p.sideCapsules) ? p.sideCapsules : [])
      .map((c) => `<span class="ds-side-capsule" data-kind="${escapeHtml(c.kind || 'subagent')}">${escapeHtml(c.label || c.id)}</span>`)
      .join('');
    const cloudHtml = (Array.isArray(p.cloudCapsules) ? p.cloudCapsules : [])
      .map((c) => `<span class="ds-cloud-capsule">${escapeHtml(c.label || c.id)}</span>`)
      .join('');
    const ctxSegHtml = renderContextSegments({
      segments: p.contextSegments,
      contextLayout: config.contextLayout,
      fieldOrder,
    });

    const tooltipActive = state.pinnedTooltip || state.hoverTooltip;
    const tooltipHtml = tooltipActive
      ? `<div class="ds-telemetry-popover" data-pinned="${Boolean(state.pinnedTooltip)}" data-panel="${escapeHtml(tooltipActive)}">${ctxSegHtml}</div>`
      : '';

    host.innerHTML = '';
    const makeCap = (id, html) => {
      const cap = doc.createElement('div');
      cap.setAttribute('class', `ds-capsule ds-capsule-${id}`);
      cap.setAttribute('data-capsule', id);
      cap.innerHTML = html;
      return cap;
    };

    host.appendChild(makeCap('metrics', `${vialHtml}${dotHtml}${routedBadge}${btwBadge}${statsHtml}${compactHtml}${cacheHtml}`));
    if (quotaHtml) host.appendChild(makeCap('quota', quotaHtml));
    if (alertHtml) host.appendChild(makeCap('alert', alertHtml));
    if (sideHtml || cloudHtml || tooltipHtml) {
      const extra = doc.createElement('div');
      extra.setAttribute('class', 'ds-capsule-extras');
      extra.innerHTML = `${sideHtml}${cloudHtml}${tooltipHtml}`;
      host.appendChild(extra);
    }

    bindCapsuleDomEvents(host);
  }

  function setHover(panelId) {
    state.hoverTooltip = panelId || null;
    render();
  }

  function togglePin(panelId) {
    state.pinnedTooltip = state.pinnedTooltip === panelId ? null : (panelId || null);
    render();
  }

  let pendingTimer = null;
  function scheduleTick() {
    if (state.destroyed || pendingTimer) return;
    pendingTimer = setTimeout(() => {
      pendingTimer = null;
      refreshSpeedDotState();
      render();
    }, 16);
    if (typeof pendingTimer.unref === 'function') pendingTimer.unref();
  }

  const instance = {
    update(payload = {}) {
      if (state.destroyed) return;
      state.lastPayload = { ...state.lastPayload, ...payload };
      if (typeof payload.streaming === 'boolean') {
        state.streaming = payload.streaming;
        if (payload.streaming) state.lastStreamActiveAt = nowFn();
      }
      render();
    },
    updateAsync(payload = {}) {
      state.lastPayload = { ...state.lastPayload, ...payload };
      scheduleTick();
    },
    tick() {
      if (state.destroyed) return;
      refreshSpeedDotState();
      render();
    },
    setHover,
    togglePin,
    getState() {
      return { ...state, speedDotVisible: refreshSpeedDotState(), config: { ...config } };
    },
    destroy() {
      state.destroyed = true;
      if (pendingTimer) { clearTimeout(pendingTimer); pendingTimer = null; }
      const host = doc?.getElementById?.('ds-telemetry-bar');
      if (host) host.remove();
      if (globalThis.__dsCapsuleEngine === instance) delete globalThis.__dsCapsuleEngine;
    },
  };

  globalThis.__dsCapsuleEngine = instance;
  return instance;
}
