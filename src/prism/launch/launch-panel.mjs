export const LAUNCH_PROVIDERS = ['home-studio', 'agy-launch', 'off'];
export const LAUNCH_CORNERS = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];
export const LAUNCH_ARRANGEMENTS = ['vertical', 'horizontal-compact', 'horizontal-fill'];
export const LAUNCH_STYLES = ['glass', 'dock', 'split'];
export const LAUNCH_HEADER_STYLES = ['poster', 'minimal', 'none'];
export const LAUNCH_IMAGE_EDGES = ['crisp', 'soft', 'fade'];

const WEEKDAYS_ZH = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

function getTimeBucketZh(hour) {
  if (hour < 6) return '凌晨';
  if (hour < 12) return '上午';
  if (hour < 14) return '中午';
  if (hour < 18) return '下午';
  return '晚上';
}

function dayOfYear(date) {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date - start;
  return Math.floor(diff / 86400000);
}

export function formatGreeting(template = '{时段}好，今天写点什么？|{星期} · 保持节奏', now = new Date()) {
  const variants = String(template || '')
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);
  const chosen = variants.length
    ? variants[dayOfYear(now) % variants.length]
    : '{时段}好';

  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');

  return chosen
    .replace(/\{时段\}/g, getTimeBucketZh(now.getHours()))
    .replace(/\{星期\}/g, WEEKDAYS_ZH[now.getDay()])
    .replace(/\{日期\}/g, `${yyyy}-${mm}-${dd}`);
}

export function computeHeatmap53w(days = [], referenceDate = new Date()) {
  const byDate = new Map();
  let maxTokens = 0;
  for (const d of days) {
    if (!d?.date) continue;
    const tok = Number(d.tokens || 0) ||
      ((d.tokensByFamily?.claude || 0) + (d.tokensByFamily?.gemini || 0) + (d.tokensByFamily?.gpt || 0) + (d.tokensByFamily?.other || 0));
    byDate.set(d.date, tok);
    if (tok > maxTokens) maxTokens = tok;
  }

  const weeks = [];
  const totalDays = 53 * 7;
  const start = new Date(referenceDate.getTime() - (totalDays - 1) * 86400000);

  for (let w = 0; w < 53; w++) {
    const col = [];
    for (let d = 0; d < 7; d++) {
      const dt = new Date(start.getTime() + (w * 7 + d) * 86400000);
      const key = dt.toISOString().slice(0, 10);
      const tokens = byDate.get(key) || 0;
      const level = tokens <= 0 ? 0 : maxTokens > 0 ? Math.min(4, Math.ceil((tokens / maxTokens) * 4)) : 1;
      col.push({ date: key, tokens, level });
    }
    weeks.push(col);
  }
  return { weeks, maxTokens };
}

export function resolveLaunchCornerStyles(cfg = {}) {
  const rawCorner = cfg.layout || cfg.corner || 'bottom-right';
  const rawArr = cfg.arrangement || 'horizontal-fill';
  const rawStyle = cfg.style || cfg.material || 'split';
  return {
    layout: LAUNCH_CORNERS.includes(rawCorner) ? rawCorner : 'bottom-right',
    arrangement: LAUNCH_ARRANGEMENTS.includes(rawArr) ? rawArr : 'horizontal-fill',
    style: LAUNCH_STYLES.includes(rawStyle) ? rawStyle : 'split',
    headerStyle: LAUNCH_HEADER_STYLES.includes(cfg.headerStyle) ? cfg.headerStyle : 'poster',
    imageEdge: LAUNCH_IMAGE_EDGES.includes(cfg.imageEdge) ? cfg.imageEdge : 'crisp',
    panelWidth: Number.isFinite(Number(cfg.panelWidth)) && Number(cfg.panelWidth) > 0 ? Number(cfg.panelWidth) : 780,
    panelHeight: Number.isFinite(Number(cfg.panelHeight)) && Number(cfg.panelHeight) >= 0 ? Number(cfg.panelHeight) : 0,
    infoWidth: Math.max(20, Math.min(100, Number(cfg.infoWidth ?? 60))),
    infoTransparency: Math.max(0, Math.min(100, Number(cfg.infoTransparency ?? 40))),
    focusX: Math.max(0, Math.min(100, Number(cfg.focusX ?? 50))),
    focusY: Math.max(0, Math.min(100, Number(cfg.focusY ?? 20))),
    imageZoom: Math.max(50, Math.min(250, Number(cfg.imageZoom ?? 100))),
  };
}

function escapeHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function createLaunchPanel(options = {}) {
  const doc = options.document || (typeof document !== 'undefined' ? document : null);
  const rawProv = options.provider || options.mode || 'home-studio';
  let provider = LAUNCH_PROVIDERS.includes(rawProv) ? rawProv : 'home-studio';
  let layout = resolveLaunchCornerStyles(options);
  let viewportHeight = Number.isFinite(options.viewportHeight) ? options.viewportHeight : 900;
  let yieldOnShortViewport = options.yieldOnShortViewport !== false;
  let greetingTemplate = options.greeting || options.greetingTemplate || '{时段}好|{星期}继续推进';
  let wallpaper = options.wallpaper || options.cardWallpaper || 'none';
  let showQuota = options.showQuota !== false;
  let showUsage = options.showUsage !== false;
  let showHeatmap = options.showHeatmap !== false;
  let showModels = options.showModels !== false;
  let lastData = {};
  let destroyed = false;

  function ensureHost() {
    if (!doc?.body) return null;
    const all = doc.querySelectorAll('#ds-launch-panel');
    for (let i = 1; i < all.length; i++) all[i].remove();
    let host = all[0] || null;
    if (!host) {
      host = doc.createElement('section');
      host.setAttribute('id', 'ds-launch-panel');
      host.setAttribute('class', 'ds-launch-panel');
      doc.body.appendChild(host);
    }
    return host;
  }

  function applyVisibilityAndAttributes(host) {
    host.setAttribute('data-launch-provider', provider);
    host.setAttribute('data-launch-mode', provider);
    host.setAttribute('data-corner', layout.layout);
    host.setAttribute('data-arrangement', layout.arrangement);
    host.setAttribute('data-style', layout.style);
    host.setAttribute('data-header-style', layout.headerStyle);
    host.setAttribute('data-image-edge', layout.imageEdge);

    host.style.setProperty('--ds-lp-width', `${layout.panelWidth}px`);
    if (layout.panelHeight > 0) host.style.setProperty('--ds-lp-height', `${layout.panelHeight}px`);
    host.style.setProperty('--ds-lp-info-width', `${layout.infoWidth}%`);
    host.style.setProperty('--ds-lp-info-alpha', String(layout.infoTransparency / 100));
    host.style.setProperty('--ds-lp-focus', `${layout.focusX}% ${layout.focusY}%`);
    host.style.setProperty('--ds-lp-zoom', `${layout.imageZoom}%`);

    if ((yieldOnShortViewport && viewportHeight < 640) || provider === 'off') {
      host.style.setProperty('display', 'none');
      host.setAttribute('data-yielded', viewportHeight < 640 ? 'compact-height' : 'disabled');
      return false;
    }

    host.style.setProperty('display', 'block');
    host.removeAttribute('data-yielded');
    if (wallpaper && wallpaper !== 'none') {
      host.style.setProperty('--ds-launch-wallpaper', `url("${wallpaper}")`);
    }
    return true;
  }

  function render(data = lastData) {
    if (destroyed) return;
    lastData = { ...lastData, ...data };
    const host = ensureHost();
    if (!host) return;
    if (!applyVisibilityAndAttributes(host)) return;

    const greeting = formatGreeting(greetingTemplate, data.now || new Date());
    const pacePct = Math.max(0, Math.min(100, Number(data.pacePct ?? 50)));
    const todayTokens = Number(data.todayTokens || 0);
    const weekTokens = Number(data.weekTokens || 0);
    const cacheHitRate = Number(data.cacheHitRate || 0);
    const shares = Array.isArray(data.modelShares) ? data.modelShares : [];
    const heatmap = computeHeatmap53w(data.days || [], data.now || new Date());

    const sharesHtml = showModels && shares.length
      ? `<div class="ds-lp-shares">${shares.map((s) => `<span class="ds-lp-share">${escapeHtml(s.model)} ${Math.round(s.pct || 0)}%</span>`).join('')}</div>`
      : '';

    const heatCells = showHeatmap
      ? `<div class="ds-lp-heatmap" data-weeks="53">${heatmap.weeks
          .map((col) => `<div class="ds-lp-hm-col">${col.map((c) => `<span class="ds-lp-hm-cell lv-${c.level}" data-date="${c.date}"></span>`).join('')}</div>`)
          .join('')}</div>`
      : '';

    const usageHtml = showUsage
      ? `<div class="ds-lp-metrics">` +
        `<div class="ds-lp-stat"><span>今日</span><strong>${todayTokens.toLocaleString('en-US')}</strong></div>` +
        `<div class="ds-lp-stat"><span>本周</span><strong>${weekTokens.toLocaleString('en-US')}</strong></div>` +
        `<div class="ds-lp-stat"><span>缓存命中</span><strong>${cacheHitRate}%</strong></div>` +
        `</div>`
      : '';

    const paceHtml = showQuota
      ? `<div class="ds-lp-pace"><div class="ds-lp-pace-fill" style="width:${pacePct}%"></div><span class="ds-lp-pace-tick" style="left:${pacePct}%"></span></div>`
      : '';

    host.innerHTML = [
      layout.headerStyle !== 'none'
        ? `<div class="ds-lp-header"><span class="ds-lp-greeting">${escapeHtml(greeting)}</span><span class="ds-lp-mode-badge">${escapeHtml(provider)}</span></div>`
        : '',
      usageHtml,
      paceHtml,
      sharesHtml,
      heatCells,
    ].filter(Boolean).join('');
  }

  const instance = {
    render,
    setProvider(nextProvider) {
      provider = LAUNCH_PROVIDERS.includes(nextProvider) ? nextProvider : 'off';
      render(lastData);
    },
    setMode(nextMode) {
      provider = LAUNCH_PROVIDERS.includes(nextMode) ? nextMode : 'off';
      render(lastData);
    },
    setViewportHeight(h) {
      viewportHeight = Number(h || 0);
      const host = ensureHost();
      if (host) applyVisibilityAndAttributes(host);
    },
    setLayout(nextLayout = {}) {
      layout = resolveLaunchCornerStyles({ ...layout, ...nextLayout });
      render(lastData);
    },
    destroy() {
      destroyed = true;
      const host = doc?.getElementById?.('ds-launch-panel');
      if (host) host.remove();
      if (globalThis.__dsLaunchPanel === instance) delete globalThis.__dsLaunchPanel;
    },
  };

  globalThis.__dsLaunchPanel = instance;
  return instance;
}
