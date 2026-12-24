/* DreamSkin Prism - Launch Panel (browser IIFE)
 * Adapted from agy-capsule launch_panel.mjs + usage_ui.mjs.
 * Includes daily-rotating greetings, even-pace quota marker, 53-week activity heatmap, and model share breakdown.
 * Single-instance idempotent mount(cfg) / destroy(), zero external URLs, zero storage.
 */
(function (root, factory) {
  var api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.__dsLaunchPanel = api;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function (root) {
  'use strict';

  function createMotionThemes() {
    if (root && root.__dsCapsuleMotionThemes) {
      if (typeof root.__dsCapsuleMotionThemes.motionThemes === 'function') {
        return root.__dsCapsuleMotionThemes.motionThemes();
      }
      return root.__dsCapsuleMotionThemes;
    }
    if (typeof require === 'function') {
      try {
        var mod = require('../telemetry/capsule-motion-themes.js');
        if (mod && typeof mod.motionThemes === 'function') return mod.motionThemes();
        if (mod) return mod;
      } catch (_) {}
    }
    return {
      dotColorFor: function (name) {
        var n = String(name || '').toLowerCase();
        if (/\bhelium\b/.test(n)) return '#8cbce6';
        if (n.indexOf('gemini') >= 0) return '#4f86e8';
        if (n.indexOf('claude') >= 0) return '#e07b53';
        return '#3aa67c';
      }
    };
  }

// Sidebar usage history: token activity summary and heatmap.
// Kept self-contained so the sidebar script can embed it directly beside presentation helpers.
function createUsagePresentation(formatTokens, escapeHtml) {
  const dictionaries = {
    en: {
      usageActivity: 'Token activity',
      usageScopeTip: 'Local conversations in this product folder: uncached input, cache reads, cache writes and output. Totals include cache reads (no direct conversion to quota), exclude deleted chats and are not a bill. Days follow local time; weeks start Monday.',
      usageDaily: 'Daily', usageWeekly: 'Weekly',
      usageToday: 'Today', usageThisWeek: 'This week', usageThisMonth: 'This month', usageAllTime: 'All time',
      usageAllTimeNote: 'Current local conversations only (deleted chats are excluded).',
      usageUncached: 'Uncached', usageCacheRead: 'Cache read', usageCacheWrite: 'Cache write', usageOutput: 'Output',
      usageLess: 'Less', usageMore: 'More', usageRequests: '{n} request(s)', usageSince: 'Since {date}',
      usageLoading: 'Reading local conversations…', usageEmpty: 'No usage recorded yet.', usageUnread: '{n} conversation file(s) could not be read.',
      usageByModel: 'Usage by model', usageDay: 'Day', usageWeek: 'Week', usageMonth: 'Month', usageOlder: 'Older', usageNewer: 'Newer',
      usageUnknownModel: 'Unknown model', usageOtherModels: 'Other models', usageDefaultTier: 'Default', usageNoneInRange: 'No usage in this period.',
      usagePickDate: 'Pick date', usagePrevMonth: 'Previous month', usageNextMonth: 'Next month',
      usagePrevYear: 'Previous year', usageNextYear: 'Next year', usageJumpLatest: 'Latest', usageHasData: 'Has usage',
      usageWeekdays: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
    },
    'zh-CN': {
      usageActivity: 'Token 活动',
      usageScopeTip: '汇总当前产品目录的本机对话：非缓存输入、缓存读取、缓存写入和输出。合计包含缓存读取（与额度消耗无直接换算），不含已删对话，不等于账单。按本机时区划分日期，每周从周一开始。',
      usageDaily: '每日', usageWeekly: '每周',
      usageToday: '今日', usageThisWeek: '本周', usageThisMonth: '本月', usageAllTime: '累计',
      usageAllTimeNote: '仅统计现存本机对话（删除对话后数字会相应减少）。',
      usageUncached: '非缓存输入', usageCacheRead: '缓存读取', usageCacheWrite: '缓存写入', usageOutput: '输出',
      usageLess: '少', usageMore: '多', usageRequests: '{n} 次请求', usageSince: '始于 {date}',
      usageLoading: '正在读取本机对话…', usageEmpty: '暂无用量记录。', usageUnread: '{n} 个对话文件未能读取。',
      usageByModel: '按模型统计', usageDay: '日', usageWeek: '周', usageMonth: '月', usageOlder: '更早', usageNewer: '更晚',
      usageUnknownModel: '未知模型', usageOtherModels: '其他模型', usageDefaultTier: '默认', usageNoneInRange: '这段时间没有用量。',
      usagePickDate: '选择日期', usagePrevMonth: '上个月', usageNextMonth: '下个月',
      usagePrevYear: '上一年', usageNextYear: '下一年', usageJumpLatest: '回到最新', usageHasData: '有用量',
      usageWeekdays: ['一', '二', '三', '四', '五', '六', '日'],
    },
    'zh-TW': {
      usageActivity: 'Token 活動',
      usageScopeTip: '彙總目前產品目錄的本機對話：非快取輸入、快取讀取、快取寫入和輸出。合計包含快取讀取（與額度消耗無直接換算），不含已刪對話，不等於帳單。依本機時區劃分日期，每週從週一開始。',
      usageDaily: '每日', usageWeekly: '每週',
      usageToday: '今日', usageThisWeek: '本週', usageThisMonth: '本月', usageAllTime: '累計',
      usageAllTimeNote: '僅統計現存本機對話（刪除對話後數字會相應減少）。',
      usageUncached: '非快取輸入', usageCacheRead: '快取讀取', usageCacheWrite: '快取寫入', usageOutput: '輸出',
      usageLess: '少', usageMore: '多', usageRequests: '{n} 次請求', usageSince: '始於 {date}',
      usageLoading: '正在讀取本機對話…', usageEmpty: '尚無用量記錄。', usageUnread: '{n} 個對話檔案未能讀取。',
      usageByModel: '按模型統計', usageDay: '日', usageWeek: '週', usageMonth: '月', usageOlder: '更早', usageNewer: '更晚',
      usageUnknownModel: '未知模型', usageOtherModels: '其他模型', usageDefaultTier: '預設', usageNoneInRange: '這段時間沒有用量。',
      usagePickDate: '選擇日期', usagePrevMonth: '上個月', usageNextMonth: '下個月',
      usagePrevYear: '上一年', usageNextYear: '下一年', usageJumpLatest: '回到最新', usageHasData: '有用量',
      usageWeekdays: ['一', '二', '三', '四', '五', '六', '日'],
    },
  };
  const WEEKS = 53;
  const COUNTERS = ['uncached', 'cacheRead', 'cacheWrite', 'output'];
  const pad = value => String(value).padStart(2, '0');
  // Calendar days are moved around as UTC dates, so a daylight-saving change never shifts one.
  const toDate = day => new Date(Date.UTC(Number(day.slice(0, 4)), Number(day.slice(5, 7)) - 1, Number(day.slice(8, 10))));
  const toDay = date => `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
  const addDays = (day, count) => {
    const date = toDate(day);
    date.setUTCDate(date.getUTCDate() + count);
    return toDay(date);
  };
  const weekStart = day => addDays(day, -((toDate(day).getUTCDay() + 6) % 7)); // weeks start on Monday
  function localDay(epochMs = Date.now()) {
    const date = new Date(epochMs);
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }
  const emptyParts = () => ({ requests: 0, uncached: 0, cacheRead: 0, cacheWrite: 0, output: 0 });
  const addParts = (target, source = {}) => {
    target.requests += source.requests || 0;
    for (const key of COUNTERS) target[key] += source[key] || 0;
  };
  const tokensOf = (bucket = {}) => (bucket.uncached || 0) + (bucket.cacheRead || 0) + (bucket.cacheWrite || 0) + (bucket.output || 0);
  const exact = value => Number(value || 0).toLocaleString('en-US');
  const requestsText = (count, t) => t.usageRequests.replace('{n}', exact(count));
  const breakdownRows = (bucket, t) => [
    { label: t.usageUncached, value: exact(bucket.uncached) },
    { label: t.usageCacheRead, value: exact(bucket.cacheRead) },
    ...(bucket.cacheWrite > 0 ? [{ label: t.usageCacheWrite, value: exact(bucket.cacheWrite) }] : []),
    { label: t.usageOutput, value: exact(bucket.output) },
  ];
  const tipAttr = spec => ` data-usage-tip="${escapeHtml(JSON.stringify(spec))}"`;

  function usageTotals(data = {}, today = localDay()) {
    const week = weekStart(today);
    const month = today.slice(0, 7);
    const parts = { today: emptyParts(), week: emptyParts(), month: emptyParts(), all: emptyParts() };
    if (data.undated) addParts(parts.all, data.undated);
    let since = '';
    for (const day of data.days || []) {
      addParts(parts.all, day);
      since ||= day.date;
      if (day.date > today) continue;
      if (day.date === today) addParts(parts.today, day);
      if (day.date >= week) addParts(parts.week, day);
      if (day.date.slice(0, 7) === month) addParts(parts.month, day);
    }
    return {
      today: tokensOf(parts.today),
      week: tokensOf(parts.week),
      month: tokensOf(parts.month),
      all: tokensOf(parts.all),
      requests: parts.all.requests,
      since,
      parts,
    };
  }
  // Four steps on a square-root scale, so that one heavy day does not flatten all the others.
  const heatLevel = (tokens, max) => (tokens > 0 && max > 0 ? Math.max(1, Math.ceil(Math.sqrt(tokens / max) * 4)) : 0);
  // The last weeks as columns, oldest first; the weekly view has one cell per column.
  function activityView(data = {}, { today = localDay(), scale = 'day', weeks = WEEKS } = {}) {
    const byDate = new Map((data.days || []).map(day => [day.date, day]));
    const first = addDays(weekStart(today), -7 * (weeks - 1));
    const columns = [];
    let max = 0;
    for (let week = 0; week < weeks; week++) {
      const from = addDays(first, week * 7);
      const days = Array.from({ length: 7 }, (_, offset) => {
        const date = addDays(from, offset);
        const day = byDate.get(date);
        return {
          from: date, to: date,
          tokens: tokensOf(day),
          requests: day?.requests || 0,
          uncached: day?.uncached || 0,
          cacheRead: day?.cacheRead || 0,
          cacheWrite: day?.cacheWrite || 0,
          output: day?.output || 0,
          future: date > today,
        };
      });
      const sum = key => days.reduce((total, day) => total + day[key], 0);
      const cells = scale === 'week'
        ? [{
          from, to: addDays(from, 6),
          tokens: sum('tokens'), requests: sum('requests'),
          uncached: sum('uncached'), cacheRead: sum('cacheRead'), cacheWrite: sum('cacheWrite'), output: sum('output'),
          future: false,
        }]
        : days;
      for (const cell of cells) max = Math.max(max, cell.tokens);
      // A column is labelled with a month when its week is the first to start in it.
      columns.push({ month: week > 0 && from.slice(0, 7) !== addDays(from, -7).slice(0, 7) ? from.slice(0, 7) : '', cells });
    }
    for (const column of columns) for (const cell of column.cells) cell.level = heatLevel(cell.tokens, max);
    return { scale: scale === 'week' ? 'week' : 'day', columns };
  }
  function activityHtml(data, { today = localDay(), scale = 'day', language = 'en' } = {}) {
    const t = dictionaries[language] || dictionaries.en;
    const head = `<div class="usage-head"><span class="usage-title"${tipAttr({ prose: t.usageScopeTip })}>${escapeHtml(t.usageActivity)}</span><span class="usage-seg" role="group">`
      + [['day', t.usageDaily], ['week', t.usageWeekly]].map(([value, label]) => `<button type="button" data-usage-scale="${value}" aria-pressed="${value === scale}">${escapeHtml(label)}</button>`).join('')
      + '</span></div>';
    if (!data) return head + `<div class="usage-note">${escapeHtml(t.usageLoading)}</div>`;
    // Totals are incomplete while a conversation could not be read; say so instead of hiding it.
    const unread = data.unread > 0 ? `<div class="usage-note">${escapeHtml(t.usageUnread.replace('{n}', exact(data.unread)))}</div>` : '';
    const totals = usageTotals(data, today);
    if (!totals.requests) return head + `<div class="usage-note">${escapeHtml(t.usageEmpty)}</div>` + unread;
    const view = activityView(data, { today, scale });
    const monthName = new Intl.DateTimeFormat(language, { month: 'short', timeZone: 'UTC' });
    const totalTip = (value, part, extra = '') => {
      if (value > 0) {
        return {
          title: `${exact(value)} tokens`,
          meta: requestsText(part.requests, t),
          groups: [breakdownRows(part, t)],
          ...(extra ? { notes: [extra] } : {}),
        };
      }
      return extra ? { title: '0 tokens', notes: [extra] } : { prose: '0 tokens' };
    };
    const total = (key, value, part, extra = '') => `<div class="usage-total"${tipAttr(totalTip(value, part, extra))}><span>${escapeHtml(t[key])}</span><b>${formatTokens(value)}</b></div>`;
    const span = item => (item.from === item.to ? item.from : `${item.from} – ${item.to}`);
    const cellTip = item => (item.tokens
      ? { title: span(item), meta: requestsText(item.requests, t), total: `${exact(item.tokens)} tokens`, groups: [breakdownRows(item, t)] }
      : { prose: span(item) });
    const cell = item => (item.future ? '<i class="usage-cell" data-future></i>'
      : `<i class="usage-cell" data-level="${item.level}"${tipAttr(cellTip(item))}></i>`);
    const since = [totals.since && t.usageSince.replace('{date}', totals.since), requestsText(totals.requests, t)].filter(Boolean).join(' · ');
    return head
      + `<div class="usage-totals">${total('usageToday', totals.today, totals.parts.today)}${total('usageThisWeek', totals.week, totals.parts.week)}${total('usageThisMonth', totals.month, totals.parts.month)}${total('usageAllTime', totals.all, totals.parts.all, t.usageAllTimeNote)}</div>`
      + `<div class="usage-heat" data-scale="${view.scale}" role="img" aria-label="${escapeHtml(t.usageActivity)}">`
      + view.columns.map(column => `<div class="usage-heat-col">${column.month ? `<span class="usage-heat-month">${escapeHtml(monthName.format(toDate(column.month + '-01')))}</span>` : ''}${column.cells.map(cell).join('')}</div>`).join('')
      + '</div>'
      + `<div class="usage-foot"><span>${escapeHtml(since)}</span><span class="usage-legend">${escapeHtml(t.usageLess)}${[0, 1, 2, 3, 4].map(level => `<i class="usage-cell" data-level="${level}"></i>`).join('')}${escapeHtml(t.usageMore)}</span></div>`
      + unread;
  }

  const PALETTE = ['#388bfd', '#e86a24', '#00b386', '#d4940a', '#a371f7', '#e06c75'];
  const SPANS = { day: 14, week: 12, month: 12 };
  const TIER_LABEL = { off: 'Off', minimal: 'Minimal', low: 'Low', medium: 'Medium', high: 'High', xhigh: 'XHigh', extra: 'Extra', max: 'Max', thinking: 'Thinking' };
  const PAREN_TIER_RE = /^(.*?)\s*\((?:thinking[\s,/-]+)?(off|minimal|low|medium|high|xhigh|extra|max)(?:\s+thinking)?\)$/i;
  const PAREN_THINK_RE = /^(.*?)\s*\((thinking)\)$/i;
  const SLUG_TIER_RE = /^([^\s()]+?)(?:-thinking)?-(off|minimal|low|medium|high|xhigh|extra|max)(?:-thinking)?$/i;
  const SLUG_THINK_RE = /^([^\s()]+)-(thinking)$/i;

  // Groups effort variants under their model family while keeping the tier for hover details.
  // Also strips trailing effort tiers from fallback response_model slugs and aligns their key
  // with display names when both appear in the history.
  function splitModelName(raw) {
    const trimmed = String(raw || '').trim().replace(/^models\//i, '').trim();
    if (!trimmed) return { key: '', family: '', tier: '', isDisplay: false };
    let family = trimmed;
    let tier = '';
    let match = PAREN_TIER_RE.exec(trimmed) || PAREN_THINK_RE.exec(trimmed);
    if (match && match[1].trim()) {
      family = match[1].trim();
      tier = TIER_LABEL[match[2].toLowerCase()] || match[2];
    } else if (!/\s/.test(trimmed)) {
      match = SLUG_TIER_RE.exec(trimmed) || SLUG_THINK_RE.exec(trimmed);
      if (match && match[1].length >= 2) {
        family = match[1];
        tier = TIER_LABEL[match[2].toLowerCase()] || match[2];
      }
    }
    const key = family.toLowerCase().replace(/[\s._-]+/g, '-');
    const isDisplay = /\s|[A-Z]/.test(family);
    return { key, family, tier, isDisplay };
  }

  const MIN_DAY = '2000-01-01';
  const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
  const MONTH_RE = /^\d{4}-\d{2}$/;
  const addMonths = (month, count) => {
    const date = toDate(month + '-01');
    date.setUTCMonth(date.getUTCMonth() + count);
    return toDay(date).slice(0, 7);
  };
  const monthEnd = month => addDays(addMonths(month, 1) + '-01', -1);
  function clampAnchor(anchor, today = localDay()) {
    if (!DAY_RE.test(String(anchor || ''))) return today;
    if (anchor > today) return today;
    if (anchor < MIN_DAY) return MIN_DAY;
    return anchor;
  }
  function stepAnchor(anchor, period, delta, today = localDay()) {
    const unit = SPANS[period] ? period : 'day';
    const count = SPANS[unit];
    const base = clampAnchor(anchor, today);
    const dir = Number(delta) || 0;
    if (!dir) return base;
    if (unit === 'month') {
      const target = addMonths(base.slice(0, 7), count * dir);
      if (target >= today.slice(0, 7)) return today;
      const end = monthEnd(target);
      return end < MIN_DAY ? MIN_DAY : end;
    }
    const step = unit === 'week' ? 7 : 1;
    const next = addDays(base, step * count * dir);
    if (unit === 'week' && weekStart(next) >= weekStart(today)) return today;
    return clampAnchor(next, today);
  }
  // One page of bars, oldest first: 14 days, 12 weeks or 12 months, ending at `anchor` (or `shift` pages before it).
  function usagePeriods(today, period, shift = 0, anchor = null) {
    const unit = SPANS[period] ? period : 'day';
    const count = SPANS[unit];
    const effective = clampAnchor(anchor, today);
    const pageShift = Math.min(0, shift || 0);
    if (unit === 'month') {
      const last = addMonths(effective.slice(0, 7), count * pageShift);
      return Array.from({ length: count }, (_, index) => {
        const month = addMonths(last, index - count + 1);
        return { from: month + '-01', to: monthEnd(month), name: month, label: String(Number(month.slice(5))) };
      });
    }
    const step = unit === 'week' ? 7 : 1;
    const last = addDays(unit === 'week' ? weekStart(effective) : effective, step * count * pageShift);
    return Array.from({ length: count }, (_, index) => {
      const from = addDays(last, step * (index - count + 1));
      const to = addDays(from, step - 1);
      return { from, to, name: from === to ? from : `${from} – ${to}`, label: unit === 'week' ? `${Number(from.slice(5, 7))}/${Number(from.slice(8))}` : String(Number(from.slice(8))) };
    });
  }
  // Stacked bars for one page and the model families behind them. A family's colour follows its
  // all-time rank so it stays the same from page to page; families beyond the palette share the
  // last slot, while effort tiers stay available for hover details.
  function modelView(data = {}, { today = localDay(), period = 'day', shift = 0, anchor = null } = {}) {
    const unit = SPANS[period] ? period : 'day';
    const days = (data.days || []).filter(day => !(day.date > today));
    const allTime = new Map();
    const familyLabel = new Map();
    for (const day of days) {
      for (const model of day.models || []) {
        const parsed = splitModelName(model.name);
        allTime.set(parsed.key, (allTime.get(parsed.key) || 0) + tokensOf(model));
        const existing = familyLabel.get(parsed.key);
        if (!existing || (parsed.isDisplay && !existing.isDisplay) || (parsed.isDisplay === existing.isDisplay && parsed.family < existing.family)) {
          familyLabel.set(parsed.key, { name: parsed.family, isDisplay: parsed.isDisplay });
        }
      }
    }
    const ranked = [...allTime].sort(([a, x], [b, y]) => y - x || (a < b ? -1 : 1)).map(([key]) => key);
    const slotOf = new Map(ranked.map((key, index) => [key, Math.min(index, PALETTE.length)]));
    const series = [...PALETTE, 'rgba(142, 142, 147, 0.55)'].map((color, index) => {
      const key = index < PALETTE.length ? ranked[index] : null;
      return {
        key,
        name: key === null ? null : (key === undefined ? undefined : familyLabel.get(key)?.name ?? ''),
        color,
        ...emptyParts(),
        tiersMap: new Map(),
        familiesMap: new Map(),
      };
    });
    const bars = usagePeriods(today, unit, Math.min(0, shift), anchor).map(span => ({ ...span, tokens: 0, requests: 0, parts: series.map(() => 0) }));
    const pageParts = emptyParts();
    for (const day of days) {
      const bar = bars.find(span => span.from <= day.date && day.date <= span.to);
      if (!bar) continue;
      for (const model of day.models || []) {
        const parsed = splitModelName(model.name);
        const slot = slotOf.get(parsed.key);
        const tokens = tokensOf(model);
        bar.parts[slot] += tokens;
        bar.tokens += tokens;
        bar.requests += model.requests || 0;
        addParts(pageParts, model);
        const entry = series[slot];
        addParts(entry, model);
        if (slot < PALETTE.length) {
          const tierBucket = entry.tiersMap.get(parsed.tier) ?? entry.tiersMap.set(parsed.tier, emptyParts()).get(parsed.tier);
          addParts(tierBucket, model);
        } else {
          const famName = familyLabel.get(parsed.key)?.name ?? '';
          const famBucket = entry.familiesMap.get(parsed.key) ?? entry.familiesMap.set(parsed.key, { name: famName, ...emptyParts() }).get(parsed.key);
          addParts(famBucket, model);
        }
      }
    }
    const finalize = entry => {
      const tiers = [...entry.tiersMap.entries()]
        .map(([tier, bucket]) => ({ tier, tokens: tokensOf(bucket), ...bucket }))
        .filter(item => item.tokens > 0)
        .sort((a, b) => b.tokens - a.tokens || (a.tier < b.tier ? -1 : a.tier > b.tier ? 1 : 0));
      const families = [...entry.familiesMap.values()]
        .map(bucket => ({ ...bucket, tokens: tokensOf(bucket) }))
        .filter(item => item.tokens > 0)
        .sort((a, b) => b.tokens - a.tokens || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
      return {
        key: entry.key, name: entry.name, color: entry.color,
        requests: entry.requests, uncached: entry.uncached, cacheRead: entry.cacheRead, cacheWrite: entry.cacheWrite, output: entry.output,
        tokens: tokensOf(entry),
        tiers,
        families,
      };
    };
    const [first, last] = [bars[0], bars.at(-1)];
    const [start, end] = unit === 'month' ? [first.name, last.name] : [first.from, last.to];
    const range = unit === 'month' && start.slice(0, 4) === end.slice(0, 4) && start.endsWith('-01') && end.endsWith('-12')
      ? start.slice(0, 4)
      : `${start} – ${end.slice(0, 4) === start.slice(0, 4) ? end.slice(5) : end}`;
    const finalized = series.map(finalize);
    const newer = unit === 'month'
      ? last.name < today.slice(0, 7)
      : unit === 'week'
        ? last.from < weekStart(today)
        : last.to < today;
    return {
      bars,
      series: finalized,
      max: Math.max(...bars.map(bar => bar.tokens)),
      tokens: tokensOf(pageParts),
      requests: pageParts.requests,
      parts: pageParts,
      models: finalized
        .filter(entry => entry.tokens > 0)
        .sort((a, b) => (a.name === null) - (b.name === null) || b.tokens - a.tokens),
      range,
      startDate: first.from,
      endDate: last.to,
      anchor: newer ? clampAnchor(last.to, today) : today,
      older: days.length > 0 && first.from > days[0].date,
      newer,
    };
  }
  function modelsHtml(data, { today = localDay(), period = 'day', shift = 0, anchor = null, calendarOpen = false, language = 'en', showUnread = true } = {}) {
    const unit = SPANS[period] ? period : 'day';
    const t = dictionaries[language] || dictionaries.en;
    const head = `<div class="usage-head"><span class="usage-title"${tipAttr({ prose: t.usageScopeTip })}>${escapeHtml(t.usageByModel)}</span><span class="usage-seg" role="group">`
      + [['day', t.usageDay], ['week', t.usageWeek], ['month', t.usageMonth]].map(([value, label]) => `<button type="button" data-usage-period="${value}" aria-pressed="${value === unit}">${escapeHtml(label)}</button>`).join('')
      + '</span></div>';
    const note = text => `<div class="usage-note">${escapeHtml(text)}</div>`;
    if (!data) return head + note(t.usageLoading);
    const unread = showUnread && data.unread > 0 ? note(t.usageUnread.replace('{n}', exact(data.unread))) : '';
    if (!(data.days || []).length) return head + note(t.usageEmpty) + unread;
    const view = modelView(data, { today, period: unit, shift, anchor });
    const nameOf = entry => (entry.name === null ? t.usageOtherModels : entry.name || t.usageUnknownModel);
    const step = (delta, label, enabled) => `<button type="button" data-usage-shift="${delta}" aria-label="${escapeHtml(label)}"${enabled ? '' : ' disabled'}>${delta < 0 ? '‹' : '›'}</button>`;
    // Week labels are wider than a bar, so every other one is left out.
    const stride = unit === 'week' ? 2 : 1;
    const bar = (item, index) => {
      const weight = view.max > 0 ? Math.round(item.tokens / view.max * 1000) : 0;
      const barTip = item.tokens
        ? {
          title: item.name,
          meta: requestsText(item.requests, t),
          total: `${exact(item.tokens)} tokens`,
          groups: [item.parts.map((tokens, slot) => (tokens
            ? { label: nameOf(view.series[slot]), value: exact(tokens), color: view.series[slot].color }
            : null)).filter(Boolean)],
        }
        : { prose: item.name };
      return `<div class="usage-bar"${tipAttr(barTip)}><span style="flex:${1000 - weight} 0 0"></span>`
        + (item.tokens ? `<span class="usage-bar-stack" style="flex:${weight} 0 0">${item.parts.map((tokens, slot) => (tokens ? `<i style="flex:${Math.max(1, Math.round(tokens / item.tokens * 1000))} 0 0;background:${view.series[slot].color}"></i>` : '')).join('')}</span>` : '')
        + ((view.bars.length - 1 - index) % stride === 0 ? `<span class="usage-bar-x">${escapeHtml(item.label)}</span>` : '')
        + '</div>';
    };
    const rowTip = entry => {
      const groups = [breakdownRows(entry, t)];
      if (entry.name === null && entry.families.length) {
        groups.push(entry.families.map(fam => ({
          label: fam.name || t.usageUnknownModel,
          value: `${exact(fam.tokens)} (${Math.round(fam.tokens / entry.tokens * 100)}%) · ${requestsText(fam.requests, t)}`,
        })));
      } else if (entry.tiers.some(item => item.tier)) {
        groups.push(entry.tiers.map(item => ({
          label: item.tier || t.usageDefaultTier,
          value: `${exact(item.tokens)} (${Math.round(item.tokens / entry.tokens * 100)}%) · ${requestsText(item.requests, t)}`,
        })));
      }
      return { meta: requestsText(entry.requests, t), groups };
    };
    const row = entry => `<div class="usage-model"${tipAttr(rowTip(entry))}>`
      + `<span class="usage-dot" style="background:${entry.color}"></span><span class="usage-model-name">${escapeHtml(nameOf(entry))}</span>`
      + `<span class="usage-model-share">${Math.round(entry.tokens / view.tokens * 100)}%</span><span class="usage-model-tokens">${formatTokens(entry.tokens)}</span></div>`;
    const totalTip = view.tokens > 0
      ? { title: `${exact(view.tokens)} tokens`, meta: requestsText(view.requests, t), groups: [breakdownRows(view.parts, t)] }
      : { prose: '0 tokens' };
    const rangeControl = unit === 'month'
      ? `<span class="usage-range" title="${escapeHtml(view.range)}">${escapeHtml(view.range)}</span>`
      : `<button type="button" class="usage-range" data-usage-calendar-toggle aria-haspopup="dialog" aria-expanded="${calendarOpen ? 'true' : 'false'}" title="${escapeHtml(`${t.usagePickDate} · ${view.range}`)}"><span class="usage-range-text">${escapeHtml(view.range)}</span><span class="usage-range-caret" aria-hidden="true">▾</span></button>`;
    return head
      + `<div class="usage-nav">${step(-1, t.usageOlder, view.older)}${rangeControl}${step(1, t.usageNewer, view.newer)}`
      + `<span class="usage-nav-total"${tipAttr(totalTip)}>${formatTokens(view.tokens)} · ${escapeHtml(requestsText(view.requests, t))}</span></div>`
      + `<div class="usage-bars" role="img" aria-label="${escapeHtml(t.usageByModel)}">${view.bars.map(bar).join('')}</div>`
      + (view.models.length ? `<div class="usage-models">${view.models.map(row).join('')}</div>` : note(t.usageNoneInRange))
      + unread;
  }
  function calendarHtml(data, { today = localDay(), period = 'day', anchor = null, cursor = null, language = 'en' } = {}) {
    const unit = SPANS[period] ? period : 'day';
    if (unit === 'month') return '';
    const t = dictionaries[language] || dictionaries.en;
    const effective = clampAnchor(anchor, today);
    const bars = usagePeriods(today, unit, 0, effective);
    const [first, last] = [bars[0], bars.at(-1)];
    const isLatest = unit === 'week' ? last.from >= weekStart(today) : last.to >= today;
    const activeDays = new Set();
    const activeMonths = new Set();
    let earliestDay = '';
    for (const day of data?.days || []) {
      if (!day?.date || day.date > today) continue;
      if (!earliestDay || day.date < earliestDay) earliestDay = day.date;
      if (tokensOf(day) <= 0) continue;
      activeDays.add(day.date);
      activeMonths.add(day.date.slice(0, 7));
    }
    const footer = `<div class="usage-cal-foot"><span class="usage-cal-legend"><i class="usage-cal-dot" aria-hidden="true"></i>${escapeHtml(t.usageHasData)}</span>`
      + `<button type="button" class="usage-cal-today" data-usage-cal-today${isLatest ? ' disabled' : ''}>${escapeHtml(t.usageJumpLatest)}</button></div>`;
    if (unit === 'week') {
      const maxYear = Number(today.slice(0, 4));
      const minYear = Math.min(maxYear, Number((earliestDay || MIN_DAY).slice(0, 4)));
      const rawYear = Number(String(cursor || effective.slice(0, 4)).slice(0, 4));
      const year = Math.max(minYear, Math.min(maxYear, Number.isFinite(rawYear) ? rawYear : maxYear));
      const monthFmt = new Intl.DateTimeFormat(language, { month: 'short', timeZone: 'UTC' });
      const head = `<div class="usage-cal-head">`
        + `<button type="button" class="usage-cal-nav" data-usage-cal-nav="-1" aria-label="${escapeHtml(t.usagePrevYear)}"${year <= minYear ? ' disabled' : ''}>‹</button>`
        + `<span class="usage-cal-title">${year}</span>`
        + `<button type="button" class="usage-cal-nav" data-usage-cal-nav="1" aria-label="${escapeHtml(t.usageNextYear)}"${year >= maxYear ? ' disabled' : ''}>›</button>`
        + `</div>`;
      const rangeStartYm = first.from.slice(0, 7);
      const rangeEndYm = last.to.slice(0, 7);
      const selectedYm = effective.slice(0, 7);
      const cells = Array.from({ length: 12 }, (_, index) => {
        const ym = `${year}-${pad(index + 1)}`;
        const future = ym > today.slice(0, 7);
        const inRange = ym >= rangeStartYm && ym <= rangeEndYm;
        const selected = ym === selectedYm;
        const isCurrent = ym === today.slice(0, 7);
        const hasData = activeMonths.has(ym);
        const pick = isCurrent ? today : monthEnd(ym);
        const label = monthFmt.format(toDate(ym + '-01'));
        return `<button type="button" class="usage-cal-cell usage-cal-month" data-usage-cal-pick="${pick}"`
          + `${inRange ? ' data-in-range' : ''}${selected ? ' data-selected' : ''}${isCurrent ? ' data-today' : ''}${hasData ? ' data-has-data' : ''}${future ? ' disabled' : ''}>`
          + `<span>${escapeHtml(label)}</span>${hasData ? '<i class="usage-cal-dot" aria-hidden="true"></i>' : ''}</button>`;
      }).join('');
      return head + `<div class="usage-cal-months">${cells}</div>` + footer;
    }
    const maxYm = today.slice(0, 7);
    const minYm = earliestDay ? (earliestDay.slice(0, 7) < maxYm ? earliestDay.slice(0, 7) : maxYm) : MIN_DAY.slice(0, 7);
    let ym = MONTH_RE.test(String(cursor || '')) ? String(cursor) : effective.slice(0, 7);
    if (ym > maxYm) ym = maxYm;
    if (ym < minYm) ym = minYm;
    const titleFmt = new Intl.DateTimeFormat(language, { year: 'numeric', month: 'short', timeZone: 'UTC' });
    const head = `<div class="usage-cal-head">`
      + `<button type="button" class="usage-cal-nav" data-usage-cal-nav="-1" aria-label="${escapeHtml(t.usagePrevMonth)}"${ym <= minYm ? ' disabled' : ''}>‹</button>`
      + `<span class="usage-cal-title">${escapeHtml(titleFmt.format(toDate(ym + '-01')))}</span>`
      + `<button type="button" class="usage-cal-nav" data-usage-cal-nav="1" aria-label="${escapeHtml(t.usageNextMonth)}"${ym >= maxYm ? ' disabled' : ''}>›</button>`
      + `</div>`;
    const weekdays = `<div class="usage-cal-weekdays">${t.usageWeekdays.map(label => `<span>${escapeHtml(label)}</span>`).join('')}</div>`;
    const gridStart = weekStart(ym + '-01');
    const lastOfMonth = monthEnd(ym);
    const totalDays = Math.round((toDate(lastOfMonth) - toDate(gridStart)) / 86_400_000) + 1;
    const cellCount = Math.ceil(totalDays / 7) * 7;
    const cells = Array.from({ length: cellCount }, (_, index) => {
      const date = addDays(gridStart, index);
      const outside = date.slice(0, 7) !== ym;
      const future = date > today;
      const inRange = date >= first.from && date <= last.to;
      const selected = date === effective;
      const isToday = date === today;
      const hasData = activeDays.has(date);
      return `<button type="button" class="usage-cal-cell" data-usage-cal-pick="${date}"`
        + `${outside ? ' data-outside' : ''}${inRange ? ' data-in-range' : ''}${selected ? ' data-selected' : ''}${isToday ? ' data-today' : ''}${hasData ? ' data-has-data' : ''}${future ? ' disabled' : ''}>`
        + `<span>${Number(date.slice(8))}</span>${hasData ? '<i class="usage-cal-dot" aria-hidden="true"></i>' : ''}</button>`;
    }).join('');
    return head + weekdays + `<div class="usage-cal-days">${cells}</div>` + footer;
  }
  const SAFE_COLOR_RE = /^(?:#[0-9a-f]{3,8}|rgba?\([\d.,\s%]+\))$/i;
  function parseTooltipSpec(input) {
    if (!input) return null;
    if (typeof input === 'object') return input;
    const raw = String(input).trim();
    if (!raw) return null;
    if (raw.startsWith('{')) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed;
      } catch {}
    }
    return { prose: raw };
  }
  function tooltipHtml(input) {
    const spec = parseTooltipSpec(input);
    if (!spec) return '';
    const chunks = [];
    const renderRows = rows => `<div class="usage-tip-rows">${rows.map(row => {
      const color = row?.color && SAFE_COLOR_RE.test(String(row.color).trim()) ? String(row.color).trim() : '';
      return `<div class="usage-tip-row"><span class="usage-tip-k">${color ? `<i class="usage-tip-dot" style="background:${color}"></i>` : ''}${escapeHtml(row?.label ?? '')}</span><span class="usage-tip-v">${escapeHtml(row?.value ?? '')}</span></div>`;
    }).join('')}</div>`;
    const groups = Array.isArray(spec.groups) ? spec.groups.filter(g => Array.isArray(g) && g.length) : [];
    const notes = Array.isArray(spec.notes) ? spec.notes.filter(Boolean) : [];
    if (spec.prose && !spec.title && !spec.meta && !spec.total && !groups.length && !notes.length) {
      return `<div class="usage-tip-prose">${escapeHtml(spec.prose)}</div>`;
    }
    if (spec.title || spec.meta) {
      chunks.push(`<div class="usage-tip-head">${spec.title ? `<span class="usage-tip-title">${escapeHtml(spec.title)}</span>` : ''}${spec.meta ? `<span class="usage-tip-meta">${escapeHtml(spec.meta)}</span>` : ''}</div>`);
    }
    if (spec.total) chunks.push(`<div class="usage-tip-total">${escapeHtml(spec.total)}</div>`);
    if (spec.prose) chunks.push(`<div class="usage-tip-prose">${escapeHtml(spec.prose)}</div>`);
    for (const group of groups) chunks.push(renderRows(group));
    for (const note of notes) chunks.push(`<div class="usage-tip-foot">${escapeHtml(note)}</div>`);
    return chunks.join('');
  }
  return { dictionaries, localDay, addMonths, stepAnchor, usageTotals, activityView, activityHtml, splitModelName, modelView, modelsHtml, calendarHtml, tooltipHtml };
}

const WINDOW_MS = { '5h': 5 * 3600_000, weekly: 7 * 86400_000 };

// Share of the window still ahead: at this point, spending evenly would leave this much quota.
function quotaPace(bucket = {}, now = Date.now()) {
  const length = WINDOW_MS[bucket.window];
  const reset = Date.parse(bucket.resetTime);
  if (!length || !Number.isFinite(reset)) return null;
  return Math.max(0, Math.min(1, (reset - now) / length));
}

const PERIODS = {
  en: ['late night', 'morning', 'afternoon', 'afternoon', 'evening'],
  zh: ['夜深了', '早上', '中午', '下午', '晚上'],
};
const periodIndex = hour => (hour < 5 ? 0 : hour < 11 ? 1 : hour < 13 ? 2 : hour < 18 ? 3 : 4);

// Lines are separated by "|" and rotate once a day, so a day keeps one greeting.
function launchGreeting(template = '', now = new Date(), language = 'en') {
  const zh = String(language).startsWith('zh');
  const index = periodIndex(now.getHours());
  const period = (zh ? PERIODS.zh : PERIODS.en)[index];
  const auto = zh ? (index === 0 ? period : period + '好') : (index === 0 ? 'Working late' : 'Good ' + period);
  const lines = String(template || '').split('|').map(line => line.trim()).filter(Boolean);
  if (!lines.length) return auto;
  const dayOfYear = Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(now.getFullYear(), 0, 0)) / 86400_000);
  const weekday = now.toLocaleDateString(zh ? (language === 'zh-TW' ? 'zh-TW' : 'zh-CN') : 'en', { weekday: 'long' });
  const date = now.toLocaleDateString(zh ? (language === 'zh-TW' ? 'zh-TW' : 'zh-CN') : 'en', { month: 'long', day: 'numeric' });
  return lines[dayOfYear % lines.length]
    .replace(/\{(?:时段|時段|period)\}/g, index === 0 && zh ? '深夜' : period)
    .replace(/\{(?:星期|weekday)\}/g, weekday)
    .replace(/\{(?:日期|date)\}/g, date)
    .slice(0, 120);
}

const poolTone = name => (/gemini/i.test(name) ? 'gem' : /claude/i.test(name) ? 'cla' : 'oth');
const ACCENTS = { blue: '#3b82f6', green: '#22c55e', amber: '#f59e0b', rose: '#ef4444', violet: '#a855f7', teal: '#14b8a6' };
const HEAT_WEEKS = 53;
const SHARE_SLOTS = 4;

// Token share by model family for this week, this month and all time. Each model uses the same dot
// colour as in the model picker; models that share one are told apart by lighter shades, in all-time order.
function modelShares(usage, today, view, formatTokens, otherLabel = 'Other') {
  const weekStart = (() => { const d = new Date(today + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return d.toISOString().slice(0, 10); })();
  const month = today.slice(0, 7);
  const sums = { week: new Map(), month: new Map(), all: new Map() };
  const names = new Map();
  const tokensOf = m => (m.uncached || 0) + (m.cacheRead || 0) + (m.cacheWrite || 0) + (m.output || 0);
  for (const day of usage?.days || []) {
    if (day.date > today) continue;
    for (const model of day.models || []) {
      const parsed = view.splitModelName(model.name);
      const key = parsed.key || 'unknown';
      if (!names.has(key) || (parsed.isDisplay && !names.get(key).isDisplay)) names.set(key, { name: parsed.family || otherLabel, isDisplay: parsed.isDisplay });
      const tokens = tokensOf(model);
      const add = map => map.set(key, (map.get(key) || 0) + tokens);
      add(sums.all);
      if (day.date.slice(0, 7) === month) add(sums.month);
      if (day.date >= weekStart) add(sums.week);
    }
  }
  const themes = createMotionThemes();
  const shade = new Map(), seen = new Map();
  for (const [key] of [...sums.all].sort((a, b) => b[1] - a[1])) {
    const color = themes.dotColorFor(names.get(key)?.name || key);
    shade.set(key, [color, Math.min(2, seen.get(color) || 0)]);
    seen.set(color, (seen.get(color) || 0) + 1);
  }
  const shape = map => {
    const total = [...map.values()].reduce((a, b) => a + b, 0);
    if (!total) return [];
    const ranked = [...map].filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
    const rows = ranked.slice(0, SHARE_SLOTS).map(([key, v]) => ({ name: names.get(key)?.name || key, color: shade.get(key)[0], shade: shade.get(key)[1], tokens: formatTokens(v), share: v / total }));
    const rest = ranked.slice(SHARE_SLOTS).reduce((a, [, v]) => a + v, 0);
    if (rest > 0) rows.push({ name: otherLabel, color: '', shade: 0, tokens: formatTokens(rest), share: rest / total });
    return rows.map(row => ({ ...row, pct: row.share >= 0.1 ? Math.round(row.share * 100) + '%' : (Math.round(row.share * 1000) / 10) + '%', share: Math.round(row.share * 1000) / 10 }));
  };
  return { week: shape(sums.week), month: shape(sums.month), all: shape(sums.all) };
}

// Everything the page shows, already worded and rounded. Missing sources leave their block out.
function buildLaunchView({ prefs = {}, quotaGroups = [], usage = null, wallpaperKey = '', presentation, now = Date.now() }) {
  const language = prefs.language || 'en';
  const t = presentation.dictionaries[language] || presentation.dictionaries.en;
  const label = key => t[key] ?? presentation.dictionaries.en[key] ?? key;
  const pools = prefs.launchShowQuota === false ? [] : (Array.isArray(quotaGroups) ? quotaGroups : []).map(group => {
    const name = presentation.formatGroupTitle(group.displayName);
    const buckets = (group.buckets || []).filter(b => (b.window === '5h' || b.window === 'weekly') && Number.isFinite(b.remainingFraction))
      .sort((a, b) => (a.window === '5h' ? 0 : 1) - (b.window === '5h' ? 0 : 1));
    const fiveHour = buckets.find(b => b.window === '5h');
    const reset = fiveHour ? presentation.formatReset(fiveHour.resetTime, prefs, now) : '';
    const resetCompact = fiveHour ? presentation.formatReset(fiveHour.resetTime, { ...prefs, resetFormat: 'compact' }, now) : '';
    return {
      name, tone: poolTone(name),
      reset: reset ? label('lpResetsIn').replace('{t}', reset) : '',
      resetShort: resetCompact || '',
      rows: buckets.map(b => {
        const pace = quotaPace(b, now);
        return { label: b.window === '5h' ? label('lpFiveHours') : label('lpWeekly'),
          remaining: Math.max(0, Math.min(100, Math.round(b.remainingFraction * 100))),
          pace: pace === null ? null : Math.round(pace * 1000) / 10 };
      }),
    };
  }).filter(pool => pool.rows.length);
  const wantUsage = prefs.launchShowUsage !== false, wantHeat = prefs.launchShowHeatmap !== false, wantModels = prefs.launchShowModels !== false;
  let totals = null, heat = null, models = null;
  if (usage && (wantUsage || wantHeat || wantModels)) {
    const view = createUsagePresentation(presentation.formatTokens, presentation.escapeHtml);
    const today = view.localDay(now);
    if (wantUsage) {
      const sums = view.usageTotals(usage, today);
      const week = sums.parts.week;
      const input = week.cacheRead + week.uncached + week.cacheWrite;
      totals = { today: presentation.formatTokens(sums.today), week: presentation.formatTokens(sums.week),
        cache: input > 0 ? (Math.round(week.cacheRead / input * 1000) / 10).toFixed(1) + '%' : '—' };
    }
    if (wantModels) models = modelShares(usage, today, view, presentation.formatTokens, label('lpOtherModels'));
    if (wantHeat) {
      const columns = view.activityView(usage, { today, weeks: HEAT_WEEKS }).columns;
      heat = columns.map(column => column.cells.map(cell => (cell.future ? null
        : [cell.level, `${cell.from} · ${cell.tokens ? presentation.formatTokens(cell.tokens) : '0'}`])));
    }
  }
  const width = Number(prefs.launchPanelWidth) || 780;
  const layout = ['top-left', 'bottom-left', 'top-right', 'bottom-right'].includes(prefs.launchLayout) ? prefs.launchLayout : 'bottom-right';
  const arrangement = ['vertical', 'horizontal-compact', 'horizontal-fill'].includes(prefs.launchArrangement) ? prefs.launchArrangement : 'horizontal-fill';
  const style = ['glass', 'dock', 'split'].includes(prefs.launchStyle) ? prefs.launchStyle : 'split';
  const headerStyle = ['poster', 'poster-bottom', 'pill'].includes(prefs.launchHeaderStyle) ? prefs.launchHeaderStyle : 'poster';
  const imageEdge = prefs.launchImageEdge === 'frame' ? 'frame' : 'crisp';
  const modelsStyle = prefs.launchModelsStyle === 'horizontal' ? 'horizontal' : 'vertical';
  const infoTransparency = Number.isFinite(Number(prefs.launchInfoTransparency)) ? Math.max(0, Math.min(100, Math.round(Number(prefs.launchInfoTransparency)))) : 40;
  const panelTransparency = Number.isFinite(Number(prefs.panelTransparency)) ? Math.max(0, Math.min(100, Math.round(Number(prefs.panelTransparency)))) : 0;
  const cleanHex = v => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v.trim()) ? v.trim().toLowerCase() : '');
  const panelBgLight = cleanHex(prefs.panelBgLight);
  const panelBgDark = cleanHex(prefs.panelBgDark);
  return {
    language,
    greeting: launchGreeting(prefs.launchGreeting, new Date(now), language),
    layout, arrangement, style, headerStyle, imageEdge, modelsStyle,
    width, height: Number(prefs.launchPanelHeight) || 0,
    infoWidth: Number(prefs.launchInfoWidth) || 60,
    infoTransparency, panelTransparency, panelBgLight, panelBgDark,
    focusX: Number.isFinite(prefs.launchFocusX) ? prefs.launchFocusX : 50,
    focusY: Number.isFinite(prefs.launchFocusY) ? prefs.launchFocusY : 20,
    imageZoom: Number.isFinite(prefs.launchImageZoom) ? prefs.launchImageZoom : 100,
    accent: ACCENTS[prefs.themeColor] || ACCENTS.blue,
    wallpaperKey,
    labels: { models: label('lpModels'), other: label('lpOtherModels'), week: label('lpWeek'), periods: { week: label('lpPeriodWeek'), month: label('lpPeriodMonth'), all: label('lpPeriodAll') }, noUsage: label('lpNoUsage'), today: label('lpToday'), week: label('lpWeek'), cache: label('lpCache'), weeks: label('lpWeeks'), active: label('lpActive'),
      ahead: label('lpPaceAhead'), behind: label('lpPaceBehind') },
    pools, totals, heat, models,
  };
}

function launchSignature(view) {
  var str = JSON.stringify(view) || '';
  var h1 = 0xdeadbeef ^ str.length;
  var h2 = 0x41c6ce57 ^ str.length;
  for (var i = 0; i < str.length; i += 1) {
    var ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return ((h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0')).slice(0, 16);
}

const LAUNCH_PANEL_CSS = `
:host{all:initial;position:absolute;z-index:0;display:block;font-family:inherit;color:var(--lp-fg);pointer-events:none}
*{box-sizing:border-box}
.lp{--lp-gem:#4f86e8;--lp-cla:#d0843f;--lp-oth:#3aa67c;--lp-track:rgba(20,24,32,.08);--lp-muted:rgba(34,37,43,.66);--lp-line:rgba(20,24,32,.1);
  position:relative;display:grid;border-radius:20px;overflow:hidden;color:var(--lp-fg);font-size:12.5px;line-height:1.45;pointer-events:auto;
  background:var(--lp-bg);
  box-shadow:var(--lp-shadow,0 18px 50px -24px rgba(40,30,90,.35),0 0 0 1px var(--lp-line));
  animation:lp-in .16s cubic-bezier(.16,1,.3,1)}
@keyframes lp-in{from{opacity:0;transform:translate3d(0,4px,0)}to{opacity:1;transform:translate3d(0,0,0)}}
@media(prefers-reduced-motion:reduce){.lp{animation:none}.img-html{transition:none}}
.lp.dark{--lp-gem:#7fa8f5;--lp-cla:#e39c5c;--lp-oth:#5cc09a;--lp-track:rgba(255,255,255,.1);--lp-muted:rgba(230,232,236,.64);--lp-line:rgba(255,255,255,.09)}
.lp.st-glass,.lp.st-dock{grid-template-columns:1fr}
.lp.st-split.dir-right{grid-template-columns:minmax(0,1fr) var(--lp-infow)}
.lp.st-split.dir-left{grid-template-columns:var(--lp-infow) minmax(0,1fr)}
.lp.st-split.dir-bottom{grid-template-columns:1fr;grid-template-rows:minmax(148px,1fr) auto}
.lp.st-split.dir-top{grid-template-columns:1fr;grid-template-rows:auto minmax(148px,1fr)}
.lp.bare{grid-template-columns:1fr;width:fit-content;max-width:100%;margin:0 auto;background:var(--lp-bare-bg,transparent);backdrop-filter:var(--lp-info-blur,none);-webkit-backdrop-filter:var(--lp-info-blur,none)}
.lp.bare.arr-fill.has-heat{width:100%}
.lp.bare.arr-fill:not(.has-heat) .row3>.sbox{min-width:170px}
.lp.bare .hm{width:var(--lp-hm-w,auto);max-width:100%}
.img{position:relative;overflow:hidden}
.img-box{position:absolute;inset:0;overflow:hidden}
.img-in{position:absolute;inset:0;background-repeat:no-repeat;background-size:cover;will-change:transform}
.img-html{position:absolute;inset:0;width:100%;height:100%;border:0;pointer-events:none;display:block;opacity:0;transition:opacity .16s ease-out}
.img-html.is-ready{opacity:1}
.img-overlay{position:absolute;inset:0;pointer-events:none;z-index:2}
.img-scrim{position:absolute;inset:0;pointer-events:none;z-index:1}
.img-poster{position:absolute;left:14px;right:14px;z-index:2;pointer-events:none;display:flex;flex-direction:column;align-items:flex-start}
.lp>[hidden]{display:none!important}
.h-left .img-poster{align-items:flex-end;text-align:right}
.img-poster.is-top{top:12px}
.img-poster.is-bottom{bottom:12px}
.st-glass .img,.st-dock .img{position:absolute;inset:0;z-index:0}
.st-split{background:var(--lp-split-bg,var(--lp-bg));backdrop-filter:var(--lp-info-blur,none);-webkit-backdrop-filter:var(--lp-info-blur,none)}
.st-split.edge-crisp.dir-right .img-box{border-right:1px solid var(--lp-line)}
.st-split.edge-crisp.dir-left .img-box{border-left:1px solid var(--lp-line)}
.st-split.edge-crisp.dir-bottom .img-box{border-bottom:1px solid var(--lp-line)}
.st-split.edge-crisp.dir-top .img-box{border-top:1px solid var(--lp-line)}
.st-split.edge-frame{background:var(--lp-split-bg,var(--lp-bg))}
.st-split.edge-frame .img{overflow:visible;background:transparent;z-index:2}
.st-split.edge-frame .img-box{border-radius:12px;box-shadow:0 6px 18px -8px rgba(20,16,45,.26),0 0 0 1px var(--lp-line)}
.dark.st-split.edge-frame .img-box{box-shadow:0 6px 18px -8px rgba(0,0,0,.55),0 0 0 1px rgba(255,255,255,.14)}
.st-split.edge-frame.dir-right .img-box{inset:12px 4px 12px 12px}
.st-split.edge-frame.dir-left .img-box{inset:12px 12px 12px 4px}
.st-split.edge-frame.dir-bottom .img-box{inset:12px 12px 4px 12px}
.st-split.edge-frame.dir-top .img-box{inset:4px 12px 12px 12px}
.scrim{position:absolute;inset:0;z-index:1;pointer-events:none}
.stage{position:relative;z-index:2;display:flex;flex-direction:column;min-width:0;min-height:0}
.st-glass.arr-fill .stage,.st-dock.arr-fill .stage,.st-glass.arr-compact .stage,.st-dock.arr-compact .stage{justify-content:space-between;padding:16px;gap:10px}
.st-glass.arr-vertical .stage,.st-dock.arr-vertical .stage{display:grid;padding:14px;gap:12px;align-items:stretch}
.st-glass.arr-vertical.h-right .stage,.st-dock.arr-vertical.h-right .stage{grid-template-columns:minmax(0,1fr) var(--lp-infow)}
.st-glass.arr-vertical.h-left .stage,.st-dock.arr-vertical.h-left .stage{grid-template-columns:var(--lp-infow) minmax(0,1fr)}
.poster-slot{display:flex;flex-direction:column;justify-content:flex-start;min-width:0;pointer-events:none}
.poster-slot.is-bottom{justify-content:flex-end}
.h-left.arr-vertical .poster-slot{align-items:flex-end;text-align:right}
.poster{padding:2px 4px;max-width:100%}
.poster .greet{font-size:24px;line-height:1.18;font-weight:600;color:#fffaf0;text-shadow:0 1px 6px rgba(14,10,28,.42),0 1px 2px rgba(14,10,28,.32)}
.poster .meta{margin-top:4px;color:rgba(255,248,236,.9);text-shadow:0 1px 5px rgba(14,10,28,.45)}
.info{position:relative;z-index:2;display:flex;flex-direction:column;justify-content:flex-end;gap:10px;min-width:0}
.v-top .info{justify-content:flex-start}
.v-bottom .info{justify-content:flex-end}
.arr-compact .info{width:fit-content;max-width:100%}
.arr-compact.h-left .info{align-self:flex-start}
.arr-compact.h-right .info{align-self:flex-end}
.arr-compact.h-right .lp-pill,.arr-fill.h-right .lp-pill{align-self:flex-end}
.arr-compact.h-right .info>.poster,.arr-fill.h-right .info>.poster{align-self:flex-end;text-align:right}
.st-split.dir-right .info{padding:18px 22px 18px 18px;background:transparent}
.st-split.dir-left .info{padding:18px 18px 18px 22px;background:transparent}
.st-split.dir-bottom .info,.st-split.dir-top .info{padding:14px 18px 16px;gap:10px;background:transparent}
.st-split.edge-frame .info{background:transparent}
.bare .info{width:fit-content;max-width:100%;align-self:stretch;padding:18px 22px 20px;gap:12px;background:transparent}
.bare.arr-fill .info{width:100%}
.glass{background:var(--lp-glass-bg,rgba(255,255,255,.64));backdrop-filter:var(--lp-glass-blur,blur(18px) saturate(140%));-webkit-backdrop-filter:var(--lp-glass-blur,blur(18px) saturate(140%));border:1px solid var(--lp-glass-border,rgba(255,255,255,.68));border-radius:14px;box-shadow:var(--lp-glass-shadow,0 6px 20px -10px rgba(20,24,40,.14))}
.dark .glass{background:var(--lp-glass-bg,rgba(18,20,28,.54));border-color:var(--lp-glass-border,rgba(255,255,255,.14));box-shadow:var(--lp-glass-shadow,0 6px 20px -10px rgba(0,0,0,.38))}
.dock{background:var(--lp-dock-bg,rgba(248,246,252,.78));backdrop-filter:var(--lp-dock-blur,blur(16px) saturate(135%));-webkit-backdrop-filter:var(--lp-dock-blur,blur(16px) saturate(135%));border:1px solid var(--lp-dock-border,rgba(255,255,255,.66));border-radius:14px;box-shadow:var(--lp-dock-shadow,0 8px 22px -12px rgba(20,24,40,.18));padding:12px 14px;display:flex;flex-direction:column;gap:12px;min-width:0}
.dark .dock{background:var(--lp-dock-bg,rgba(18,20,28,.72));border-color:var(--lp-dock-border,rgba(255,255,255,.13));box-shadow:var(--lp-dock-shadow,0 8px 22px -12px rgba(0,0,0,.44))}
.lp-pill{display:inline-flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px;align-self:flex-start;max-width:100%;padding:6px 12px}
.lp-pill .greet{font-size:16px;font-weight:600;color:var(--lp-fg)}
.lp-pill .meta{margin-top:0;white-space:nowrap}
.lp-shead{display:flex;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:wrap}
.lp-shead .greet{font-size:21px;font-weight:600}
.lp-shead .meta{margin-top:0;white-space:nowrap}
.row3{display:grid;gap:10px;align-items:stretch}
.row2{display:grid;gap:10px;align-items:stretch}
.st-split .row2,.st-dock .row2{gap:16px}
.st-split .row2.stacked,.st-dock .row2.stacked{gap:10px}
.st-split .row3{gap:0}
.st-split .lp-shead+.row3{border-top:1px solid var(--lp-line);padding-top:10px}
.st-dock .row3{gap:0}
.st-split .row3>.sbox,.st-dock .row3>.sbox{padding:0 14px;min-width:0}
.st-split .row3>.sbox:first-child,.st-dock .row3>.sbox:first-child{padding-left:0}
.st-split .row3>.sbox:last-child,.st-dock .row3>.sbox:last-child{padding-right:0}
.st-split .row3>.sbox+.sbox,.st-dock .row3>.sbox+.sbox{border-left:1px solid var(--lp-line)}
.st-split .row2>.sbox,.st-dock .row2>.sbox{min-width:0}
.st-split .row2:not(.stacked)>.sbox+.sbox,.st-dock .row2:not(.stacked)>.sbox+.sbox{border-left:1px solid var(--lp-line);padding-left:16px}
.st-split .row2.stacked>.sbox+.sbox,.st-dock .row2.stacked>.sbox+.sbox{border-top:1px solid var(--lp-line);padding-top:10px}
.st-dock .dock-sep{border-top:1px solid var(--lp-line);padding-top:10px}
.gbox{padding:11px 12px;display:flex;flex-direction:column;gap:8px;min-width:0}
.sbox{display:flex;flex-direction:column;gap:8px;min-width:0}
.greet{font-size:24px;line-height:1.2;font-weight:500;letter-spacing:.02em;color:var(--lp-acc);overflow-wrap:anywhere}
.meta{font-size:12px;color:var(--lp-muted);margin-top:5px;font-variant-numeric:tabular-nums}
.cap{font-size:11px;color:var(--lp-muted);letter-spacing:.04em}
.pools{display:grid;grid-template-columns:1fr;gap:8px;justify-content:flex-start;flex:1}
.pl{display:flex;flex-direction:column;gap:3px;min-width:0}
.pl-h{display:flex;justify-content:space-between;align-items:center;gap:8px;white-space:nowrap;font-size:12px;font-weight:500}
.dot{display:inline-block;width:6.5px;height:6.5px;border-radius:50%;margin-right:5px;vertical-align:1px}
.row{display:grid;grid-template-columns:26px 1fr 32px;gap:6px;align-items:center;font-size:11px;min-width:0}
.row .cap{font-size:10.5px;white-space:nowrap}
.row .pct{text-align:right;font-weight:500;font-variant-numeric:tabular-nums;font-size:11px;white-space:nowrap}
.barw{position:relative;height:4px}
.bar{height:4px;border-radius:4px;background:var(--lp-track);overflow:hidden}
.bar i{display:block;height:100%;border-radius:4px}
.tick{position:absolute;top:0;width:2px;height:100%;transform:translateX(-50%)}
.hm{display:flex;flex-direction:column;gap:6px;flex:1;justify-content:space-between}
.hm-cap{display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap}
.urow{display:inline-flex;gap:12px;white-space:nowrap}
.arr-fill .urow,.arr-compact .urow{display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 6px;font-size:11px}
.urow b{font-weight:500;font-variant-numeric:tabular-nums;margin-left:4px;color:var(--lp-fg)}
.kpi-strip{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.kpi-strip>div{display:flex;flex-direction:column;gap:1px;min-width:0}
.kpi-strip b{font-size:12.5px;line-height:1.2;font-weight:600;font-variant-numeric:tabular-nums;color:var(--lp-fg);white-space:nowrap}
.kpi-strip .cap{font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.kpi-top{border-bottom:1px solid var(--lp-line);padding-bottom:7px;margin-bottom:1px}
.ufoot{border-top:1px solid var(--lp-line);padding-top:8px;margin-top:2px}
.uonly{display:flex;align-items:center}
.uonly .kpi-strip{width:100%}
.ms{display:flex;flex-direction:column;gap:7px;flex:1}
.ms-h{display:flex;justify-content:space-between;align-items:center;gap:4px}
.ms-h .cap{white-space:nowrap;min-width:0;overflow:hidden;text-overflow:ellipsis}
.seg{display:inline-flex;padding:2px;border-radius:999px;border:1px solid var(--lp-line);background:color-mix(in srgb,var(--lp-bg) 55%,transparent);flex-shrink:0}
.seg button{all:unset;cursor:pointer;font-size:10.5px;line-height:1;padding:3px 7px;border-radius:999px;color:var(--lp-muted);white-space:nowrap}
.seg button[aria-pressed="true"]{background:var(--lp-bg);color:var(--lp-fg);box-shadow:0 1px 2px rgba(0,0,0,.08),0 0 0 1px var(--lp-line)}
.seg button:focus-visible{outline:2px solid var(--lp-acc);outline-offset:1px}
.ms-vwrap{display:flex;align-items:stretch;flex:1;min-height:80px}
.ms-vbar{width:9px;border-radius:5px;overflow:hidden;display:flex;flex-direction:column;gap:2px;background:var(--lp-track);flex-shrink:0}
.ms-vbar i{display:block;width:100%;border-radius:2px}
.ms-links{width:16px;align-self:stretch;flex-shrink:0;display:block}
.ms-vlegend{display:flex;flex-direction:column;flex:1;min-width:0}
.ms-vrow{flex:1;display:flex;align-items:center;gap:5px;min-width:0;font-size:11px}
.ms-vrow em{font-style:normal;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0}
.ms-vrow b{font-weight:500;font-variant-numeric:tabular-nums}
.ms-bar{display:flex;gap:2px;height:6px;border-radius:4px;overflow:hidden;background:var(--lp-track)}
.ms-bar i{display:block;height:100%}
.ms-inline{display:flex;flex-direction:column;gap:3px;height:35px;overflow:hidden}
.ms-inline span{display:flex;align-items:center;gap:5px;min-width:0;font-size:11px;line-height:16px}
.ms-inline em{font-style:normal;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0}
.ms-inline b{font-weight:500;font-variant-numeric:tabular-nums;color:var(--lp-fg);white-space:nowrap;flex-shrink:0;display:inline-flex;align-items:center;gap:6px}
.ms-inline .ms-tok{color:var(--lp-muted);font-weight:400;font-style:normal;text-align:right}
.ms-inline .ms-pct{font-style:normal;display:inline-block;min-width:26px;text-align:right;font-variant-numeric:tabular-nums}
.ms-empty{color:var(--lp-muted)}
.grid{display:grid;grid-template-rows:repeat(7,auto);grid-auto-flow:column;gap:2.5px}
.grid i{display:block;aspect-ratio:1;border-radius:max(2.5px,18%)}
.lp-tip{position:fixed;top:0;left:0;z-index:9999;pointer-events:none;box-sizing:border-box;width:max-content;max-width:min(320px,calc(100vw - 16px));padding:6px 8px;border-radius:7px;border:1px solid var(--lp-tip-border,rgba(20,24,32,.14));background:var(--lp-tip-bg,rgba(255,255,255,.95));color:var(--lp-tip-fg,#1f2229);box-shadow:0 4px 14px rgba(20,24,40,.16),0 1px 2px rgba(20,24,40,.08);font-size:11px;line-height:1.4;font-variant-numeric:tabular-nums;backdrop-filter:var(--lp-tip-blur,blur(10px));-webkit-backdrop-filter:var(--lp-tip-blur,blur(10px))}
.lp-tip.dark{border-color:var(--lp-tip-border,rgba(255,255,255,.16));background:var(--lp-tip-bg,rgba(26,28,36,.95));color:var(--lp-tip-fg,#ebebeb);box-shadow:0 4px 14px rgba(0,0,0,.42),0 1px 2px rgba(0,0,0,.24)}
.lp-tip[hidden]{display:none}
.lp-tip-head{display:flex;align-items:baseline;justify-content:space-between;gap:10px}
.lp-tip-title{font-weight:500;white-space:nowrap}
.lp-tip-title.muted{font-weight:400;opacity:.72}
.lp-tip-meta{font-size:11px;opacity:.72;white-space:nowrap}
.lp-tip-meta.bold{font-weight:600;opacity:1}
.lp-tip-rows{display:flex;flex-direction:column;gap:3px;margin-top:5px;padding-top:5px;border-top:1px solid rgba(128,128,140,.2)}
.lp-tip-row{display:flex;align-items:center;justify-content:space-between;gap:12px;min-width:0}
.lp-tip-k{display:inline-flex;align-items:center;gap:5px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;opacity:.82}
.lp-tip-dot{width:6px;height:6px;border-radius:50%;flex:none}
.lp-tip-v{flex:none;display:inline-flex;align-items:center;gap:6px;font-weight:500;white-space:nowrap;font-variant-numeric:tabular-nums}
.lp-tip-sub{font-weight:400;opacity:.68;text-align:right}
.lp-tip-pct{display:inline-block;min-width:26px;text-align:right}
`;

// Runs in the host page. It is serialized into the deck bundle, so it uses no imports.
function createLaunchPanelRuntime(cssText, findFooters = () => []) {
  let view = null, sig = '', wallpaper = { key: '', kind: '', url: '' };
  let host = null, scope = null, restorePosition = null, rendered = '', footers = [], resize = null;
  let pageObserver = null, checkQueued = false, hiddenNative = [], modelPeriod = 'week';
  let rootLp = null, imgEl = null, imgInEl = null, imgOverlayEl = null, scrimEl = null, uiWrapEl = null, tipEl = null, tipTarget = null;
  let htmlFrame = null, htmlFrameKey = '', htmlRevealTimer = 0;
  let htmlSrcdocCache = { key: '', html: '' };
  let settleRaf = 0, settleTries = 0;
  const tints = new Map();
  let analyzing = '';
  const tipAttr = spec => ` data-lp-tip="${esc(JSON.stringify(spec))}"`;
  const renderTipHtml = raw => {
    try {
      const spec = JSON.parse(raw);
      if (!spec || typeof spec !== 'object') return '';
      if (spec.plain) return `<div>${esc(spec.plain)}</div>`;
      let out = '';
      if (spec.title || spec.meta) {
        out += `<div class="lp-tip-head">${spec.title ? `<span class="lp-tip-title${spec.boldMeta ? ' muted' : ''}">${esc(spec.title)}</span>` : ''}${spec.meta ? `<span class="lp-tip-meta${spec.boldMeta ? ' bold' : ''}">${esc(spec.meta)}</span>` : ''}</div>`;
      }
      if (Array.isArray(spec.rows) && spec.rows.length) {
        out += `<div class="lp-tip-rows">${spec.rows.map(r => `<div class="lp-tip-row"><span class="lp-tip-k">${r.color ? `<span class="lp-tip-dot" style="background:${esc(r.color)}"></span>` : ''}${esc(r.label)}</span>${(r.sub || r.value) ? `<span class="lp-tip-v">${r.sub ? `<span class="lp-tip-sub">${esc(r.sub)}</span>` : ''}${r.value ? `<span class="lp-tip-pct">${esc(r.value)}</span>` : ''}</span>` : ''}</div>`).join('')}</div>`;
      }
      return out;
    } catch { return ''; }
  };
  const hideTip = () => { tipTarget = null; if (tipEl) tipEl.hidden = true; };
  const placeTipAtCursor = (event, target) => {
    if (!tipEl || tipEl.hidden) return;
    const tw = tipEl.offsetWidth || 160, th = tipEl.offsetHeight || 32, pad = 8;
    let left, top;
    if (event && Number.isFinite(event.clientX) && Number.isFinite(event.clientY)) {
      left = event.clientX + 12;
      top = event.clientY + 14;
      if (left + tw + pad > window.innerWidth) left = Math.max(pad, event.clientX - tw - 10);
      if (top + th + pad > window.innerHeight) top = Math.max(pad, event.clientY - th - 10);
    } else {
      const tr = target.getBoundingClientRect();
      left = Math.max(pad, Math.min(window.innerWidth - tw - pad, tr.left));
      top = Math.min(window.innerHeight - th - pad, tr.bottom + 6);
    }
    tipEl.style.left = Math.round(left) + 'px';
    tipEl.style.top = Math.round(top) + 'px';
  };
  const showTip = (target, event) => {
    if (!tipEl || !target) return;
    const raw = target.getAttribute('data-lp-tip');
    if (!raw) { hideTip(); return; }
    if (tipTarget !== target) {
      tipTarget = target;
      const html = renderTipHtml(raw);
      if (!html) { hideTip(); return; }
      tipEl.innerHTML = html;
      const tipDark = Boolean(rootLp?.classList.contains('dark'));
      tipEl.classList.toggle('dark', tipDark);
      if (view) {
        const popOp = 100 - clamp(Number.isFinite(Number(view.panelTransparency)) ? Number(view.panelTransparency) : 0, 0, 100);
        const popAlphaNum = popOp / 100;
        const popAlpha = popAlphaNum.toFixed(2);
        const rawBg = tipDark ? view.panelBgDark : view.panelBgLight;
        let tipBase = tipDark ? [26, 28, 36] : [255, 255, 255];
        let effTipDark = tipDark;
        const hasCustomBg = typeof rawBg === 'string' && /^#[0-9a-f]{6}$/i.test(rawBg);
        if (hasCustomBg) {
          tipBase = hexRgb(rawBg);
          const bgBase = tipDark ? [26, 27, 30] : [255, 255, 255];
          const compR = tipBase[0] * popAlphaNum + bgBase[0] * (1 - popAlphaNum);
          const compG = tipBase[1] * popAlphaNum + bgBase[1] * (1 - popAlphaNum);
          const compB = tipBase[2] * popAlphaNum + bgBase[2] * (1 - popAlphaNum);
          const compDark = (0.2126 * compR + 0.7152 * compG + 0.0722 * compB) / 255 < 0.5;
          if (popOp >= 35 && compDark !== tipDark) effTipDark = compDark;
          else if (popOp >= 65) effTipDark = compDark;
        }
        const tipBg = popOp === 0 ? 'transparent' : (popOp === 100 && !hasCustomBg ? '' : `rgba(${tipBase.join(',')},${popAlpha})`);
        tipEl.style.setProperty('--lp-tip-bg', tipBg || '');
        tipEl.style.setProperty('--lp-tip-fg', effTipDark ? '#ebebeb' : '#1f2229');
        tipEl.style.setProperty('--lp-tip-border', effTipDark ? 'rgba(255,255,255,.16)' : 'rgba(20,24,32,.14)');
        tipEl.style.setProperty('--lp-tip-blur', popOp === 0 ? 'none' : 'blur(10px)');
      } else {
        for (const prop of ['--lp-tip-bg', '--lp-tip-fg', '--lp-tip-border', '--lp-tip-blur']) tipEl.style.removeProperty(prop);
      }
    }
    tipEl.hidden = false;
    placeTipAtCursor(event, target);
  };
  const decodeBase64Utf8 = b64 => {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder('utf-8').decode(bytes);
  };
  const decodedHtmlFor = (key, url) => {
    if (htmlSrcdocCache.key === key) return htmlSrcdocCache.html;
    const comma = url.indexOf(',');
    const html = comma >= 0 ? decodeBase64Utf8(url.slice(comma + 1)) : '';
    htmlSrcdocCache = { key, html };
    return html;
  };
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const mix = (a, b, t) => a.map((v, i) => Math.round(v * (1 - t) + b[i] * t));
  const rgb = a => `rgb(${a.join(',')})`;
  const saturate = (a, k) => { const m = (a[0] + a[1] + a[2]) / 3; return a.map(v => clamp(m + (v - m) * k, 0, 255)); };
  const hexRgb = hex => { const n = parseInt(String(hex).slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // The host's own logo and greeting sit above the input box. Hide what is purely decorative there
  // (no buttons, links or fields), keeping its space so nothing else moves.
  const showNative = (keep = new Set()) => {
    for (const [el, previous] of hiddenNative) if (!keep.has(el)) el.style.visibility = previous;
    hiddenNative = hiddenNative.filter(([el]) => keep.has(el));
  };
  const hideNative = (box, owner) => {
    const limit = box.getBoundingClientRect().top + 1;
    const found = new Set();
    for (let node = box; node && node !== owner; node = node.parentElement) {
      for (const sibling of node.parentElement?.children || []) {
        if (sibling === node || sibling === host || sibling.contains(box) || sibling.matches('script,style,template')) continue;
        const rect = sibling.getBoundingClientRect();
        if (!rect.height || rect.bottom > limit) continue;
        const control = 'button,input,textarea,select,a[href],[role="button"],[role="link"],[role="listbox"],[role="menu"],[role="option"],[role="menuitem"],[role="dialog"],[contenteditable="true"],[tabindex]:not([tabindex="-1"])';
        if (sibling.matches(control) || sibling.querySelector(control)) continue;
        found.add(sibling);
      }
    }
    showNative(found);
    const known = new Set(hiddenNative.map(([el]) => el));
    for (const el of found) {
      if (known.has(el)) continue;
      hiddenNative.push([el, el.style.visibility]);
      el.style.visibility = 'hidden';
    }
  };
  let htmlFrameVisible = true;
  const syncHtmlFrameVisibility = visible => {
    htmlFrameVisible = Boolean(visible);
    try {
      htmlFrame?.contentWindow?.postMessage({ type: 'agy-wp-visibility', visible: htmlFrameVisible && !document.hidden }, '*');
    } catch {}
  };
  const clearHtmlReveal = () => {
    if (htmlRevealTimer) { clearTimeout(htmlRevealTimer); htmlRevealTimer = 0; }
  };
  const cancelSettle = () => {
    if (settleRaf) { cancelAnimationFrame(settleRaf); settleRaf = 0; }
    settleTries = 0;
  };
  const scheduleSettle = () => {
    if (settleRaf || settleTries >= 8) return;
    settleTries += 1;
    settleRaf = requestAnimationFrame(() => {
      settleRaf = 0;
      if (!view) return;
      try { footers = findFooters(); } catch { footers = []; }
      render();
    });
  };
  // Park the panel in-place while leaving New Conversation on the same scope so
  // live HTML5 wallpapers stay decoded and resume instantaneously on return.
  const hide = (keepSettle = false) => {
    if (!keepSettle) cancelSettle();
    hideTip();
    if (host) host.style.display = 'none';
    syncHtmlFrameVisibility(false);
    showNative();
  };
  const remove = () => {
    cancelSettle();
    clearHtmlReveal();
    showNative();
    resize?.disconnect();
    resize = null;
    htmlFrame?.remove();
    htmlFrame = null;
    htmlFrameKey = '';
    htmlFrameVisible = true;
    rootLp = imgEl = imgInEl = imgOverlayEl = scrimEl = uiWrapEl = tipEl = tipTarget = null;
    host?.remove();
    host = null;
    if (scope && restorePosition !== null) scope.style.position = restorePosition;
    scope = null;
    restorePosition = null;
    rendered = '';
  };
  // Dominant saturated colour of the picture; transparent and near-white or near-black pixels are ignored.
  const analyze = (key, url) => {
    if (!key || tints.has(key) || analyzing === key) return;
    analyzing = key;
    const img = new Image();
    img.onload = () => {
      let color = null;
      try {
        const w = 48, h = Math.max(8, Math.round(48 * img.naturalHeight / img.naturalWidth));
        const canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const d = ctx.getImageData(0, 0, w, h).data;
        const sample = (x0, x1, y0, y1) => {
          let r = 0, g = 0, b = 0, weight = 0;
          for (let y = y0; y < y1; y++) {
            for (let x = x0; x < x1; x++) {
              const p = (y * w + x) * 4;
              if (d[p + 3] < 128) continue;
              const max = Math.max(d[p], d[p + 1], d[p + 2]), min = Math.min(d[p], d[p + 1], d[p + 2]);
              const light = (0.2126 * d[p] + 0.7152 * d[p + 1] + 0.0722 * d[p + 2]) / 255;
              if (light < 0.12 || light > 0.92) continue;
              const sat = max ? (max - min) / max : 0;
              const wt = sat * sat + 0.02;
              r += d[p] * wt; g += d[p + 1] * wt; b += d[p + 2] * wt; weight += wt;
            }
          }
          return weight ? [r / weight, g / weight, b / weight] : null;
        };
        const main = sample(0, w, 0, h);
        if (main) color = {
          main,
          right: sample(Math.floor(w * 0.7), w, 0, h) || main,
          left: sample(0, Math.max(1, Math.ceil(w * 0.3)), 0, h) || main,
          bottom: sample(0, w, Math.floor(h * 0.7), h) || main,
        };
      } catch {}
      tints.set(key, color);
      if (analyzing === key) analyzing = '';
      render();
    };
    img.onerror = () => { tints.set(key, null); if (analyzing === key) analyzing = ''; render(); };
    img.src = url;
  };
  const backgroundOf = el => {
    for (let node = el; node && node !== document.documentElement; node = node.parentElement) {
      const match = getComputedStyle(node).backgroundColor.match(/rgba?\(([^)]+)\)/);
      if (!match) continue;
      const [r, g, b, a = 1] = match[1].split(/[ ,/]+/).filter(Boolean).map(Number);
      if (a > 0.5) return [r, g, b];
    }
    return matchMedia('(prefers-color-scheme: dark)').matches ? [26, 27, 30] : [255, 255, 255];
  };
  const newConversationBox = () => {
    for (const box of document.querySelectorAll('[data-testid="agent-input-box"]')) {
      if (box.closest('[data-testid="conversation-view"], [data-side-panel-composer], [data-testid="subagent-tab-composer"], [data-testid="side-question-tab-content"], [data-testid="voice-dock-composer"]')) continue;
      if (box.closest('[data-media-drop-scope]')) return box;
    }
    return null;
  };
  const surface = () => {
    const item = footers.find(entry => !entry.hasView && entry.primary) || footers.find(entry => !entry.hasView);
    const box = item?.footer.closest('[data-testid="agent-input-box"]') || newConversationBox();
    const owner = box?.closest('[data-media-drop-scope]');
    return box && owner ? { box, owner } : null;
  };
  const paint = (v, layout, arrangement, styleMode, dark, bg, minHeight, fitWeeks = 0) => {
    const hasImage = Boolean(v.wallpaperKey && wallpaper.key === v.wallpaperKey && wallpaper.url);
    const isHtml = hasImage && wallpaper.kind === 'html';
    const isLeft = layout === 'top-left' || layout === 'bottom-left';
    const isTop = layout === 'top-left' || layout === 'top-right';
    const isFill = arrangement === 'horizontal-fill';
    const isCompactH = arrangement === 'horizontal-compact';
    const isVertical = arrangement === 'vertical';
    const isRowBand = isFill || (hasImage && isCompactH && (styleMode === 'glass' || styleMode === 'dock'));
    const splitDir = isFill ? (isTop ? 'top' : 'bottom') : (isLeft ? 'left' : 'right');
    const palette = hasImage && !isHtml ? tints.get(wallpaper.key) : null;
    const mainColor = palette?.main || (Array.isArray(palette) ? palette : null);
    const edgeColor = styleMode === 'split'
      ? (splitDir === 'right' ? palette?.right : splitDir === 'left' ? palette?.left : palette?.bottom) || mainColor
      : mainColor;
    const base = saturate(mainColor || hexRgb(v.accent), 1.18);
    const edge = saturate(edgeColor || hexRgb(v.accent), 1.18);
    const infoAlpha = (100 - clamp(Number.isFinite(v.infoTransparency) ? v.infoTransparency : 40, 0, 100)) / 100;
    const tint = mix(edge, bg, dark ? 0.52 : 0.56), tint2 = mix(base, bg, dark ? 0.78 : 0.80);
    const acc = dark ? mix(base, [255, 255, 255], 0.25) : mix(base, [0, 0, 0], 0.22);
    const fg = dark ? [230, 232, 236] : [34, 37, 43];
    const deep = mix(base, [0, 0, 0], dark ? 0 : 0.1);
    const ramp = [0.62, 0.42, 0.22, 0.02].map(t => rgb(mix(deep, bg, t)));
    const empty = dark ? 'rgba(255,255,255,.07)' : 'rgba(40,30,80,.07)';
    const now = new Date();
    const locale = v.language === 'zh-TW' ? 'zh-TW' : String(v.language).startsWith('zh') ? 'zh-CN' : 'en';
    const time = now.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', hour12: false });
    const date = now.toLocaleDateString(locale, { month: 'long', day: 'numeric', weekday: 'long' });
    const isGlass = hasImage && styleMode === 'glass';
    const isDock = hasImage && styleMode === 'dock';
    const isOverlayStyle = isGlass || isDock;
    const isSplit = hasImage && styleMode === 'split';
    const headerStyle = ['poster', 'poster-bottom', 'pill'].includes(v.headerStyle) ? v.headerStyle : 'poster';
    const imageEdge = v.imageEdge === 'frame' ? 'frame' : 'crisp';
    const infoW = clamp(v.infoWidth, 18, 76);
    const fx = clamp(Number.isFinite(v.focusX) ? v.focusX : 50, 0, 100);
    const fy = clamp(Number.isFinite(v.focusY) ? v.focusY : 20, 0, 100);
    const zoom = clamp(Number.isFinite(v.imageZoom) ? v.imageZoom : 100, 100, 300) / 100;
    const arrCls = isFill ? 'arr-fill' : isCompactH ? 'arr-compact' : 'arr-vertical';
    const cornerCls = `${isLeft ? 'h-left' : 'h-right'} ${isTop ? 'v-top' : 'v-bottom'} ${arrCls}`;
    const cls = hasImage ? `st-${styleMode} ${cornerCls}${isSplit ? ` dir-${splitDir} edge-${imageEdge}` : ''}` : `bare ${cornerCls}${v.heat?.length ? ' has-heat' : ''}`;
    const glassRgb = dark ? '18,20,28' : '255,255,255';
    const dockRgb = dark ? '18,20,28' : '248,246,252';
    const bareBgCss = infoAlpha === 0 ? 'transparent' : infoAlpha === 1 ? rgb(bg) : `rgba(${bg.join(',')},${infoAlpha.toFixed(2)})`;
    const splitBgCss = bareBgCss;
    const infoBlurCss = infoAlpha > 0 && infoAlpha < 1 ? 'blur(16px) saturate(135%)' : 'none';
    const glassBgCss = infoAlpha === 0 ? 'transparent' : `rgba(${glassRgb},${infoAlpha.toFixed(2)})`;
    const glassBorderCss = infoAlpha === 0 ? 'transparent' : (dark ? `rgba(255,255,255,${(0.14 * Math.min(1, infoAlpha * 1.4)).toFixed(2)})` : `rgba(255,255,255,${(0.68 * Math.min(1, infoAlpha * 1.3)).toFixed(2)})`);
    const glassShadowCss = infoAlpha === 0 ? 'none' : (dark ? `0 6px 20px -10px rgba(0,0,0,${(0.38 * infoAlpha).toFixed(2)})` : `0 6px 20px -10px rgba(20,24,40,${(0.14 * infoAlpha).toFixed(2)})`);
    const glassBlurCss = infoAlpha > 0 && infoAlpha < 1 ? 'blur(18px) saturate(140%)' : 'none';
    const dockBgCss = infoAlpha === 0 ? 'transparent' : `rgba(${dockRgb},${infoAlpha.toFixed(2)})`;
    const dockBorderCss = infoAlpha === 0 ? 'transparent' : (dark ? `rgba(255,255,255,${(0.13 * Math.min(1, infoAlpha * 1.4)).toFixed(2)})` : `rgba(255,255,255,${(0.66 * Math.min(1, infoAlpha * 1.3)).toFixed(2)})`);
    const dockShadowCss = infoAlpha === 0 ? 'none' : (dark ? `0 8px 22px -12px rgba(0,0,0,${(0.44 * infoAlpha).toFixed(2)})` : `0 8px 22px -12px rgba(20,24,40,${(0.18 * infoAlpha).toFixed(2)})`);
    const dockBlurCss = infoAlpha > 0 && infoAlpha < 1 ? 'blur(16px) saturate(135%)' : 'none';
    const lpShadowCss = !hasImage
      ? (infoAlpha === 0 ? 'none' : `0 12px 32px -16px rgba(20,24,40,${(0.24 * infoAlpha).toFixed(2)}),0 0 0 1px rgba(${dark ? '255,255,255' : '20,24,32'},${(0.10 * infoAlpha).toFixed(2)})`)
      : '0 18px 50px -24px rgba(40,30,90,.35),0 0 0 1px var(--lp-line)';
    const minHeightProp = minHeight > 0 ? `;min-height:${minHeight}px` : '';
    const lpStyle = `--lp-bg:${rgb(bg)};--lp-fg:${rgb(fg)};--lp-tint:${rgb(tint)};--lp-tint2:${rgb(tint2)};--lp-acc:${rgb(acc)};--lp-veil:${rgb(mix(base, bg, dark ? 0.82 : 0.86))};--lp-infow:${infoW}%;--lp-bare-bg:${bareBgCss};--lp-split-bg:${splitBgCss};--lp-info-blur:${infoBlurCss};--lp-glass-bg:${glassBgCss};--lp-glass-border:${glassBorderCss};--lp-glass-shadow:${glassShadowCss};--lp-glass-blur:${glassBlurCss};--lp-dock-bg:${dockBgCss};--lp-dock-border:${dockBorderCss};--lp-dock-shadow:${dockShadowCss};--lp-dock-blur:${dockBlurCss};--lp-shadow:${lpShadowCss}${minHeightProp}`;

    const posterHtml = `<div class="poster"><div class="greet">${esc(v.greeting)}</div><div class="meta">${esc(time)} · ${esc(date)}</div></div>`;
    const pillHtml = `<div class="glass lp-pill"><div class="greet">${esc(v.greeting)}</div><div class="meta">${esc(time)} · ${esc(date)}</div></div>`;
    const splitHeadHtml = `<div class="lp-shead"><div class="greet">${esc(v.greeting)}</div><div class="meta">${esc(time)} · ${esc(date)}</div></div>`;

    let poolsHtml = '';
    if (v.pools.length) {
      poolsHtml += `<div class="pools">`;
      for (const pool of v.pools) {
        const color = `var(--lp-${pool.tone})`;
        poolsHtml += `<div class="pl"><div class="pl-h"><span><span class="dot" style="background:${color}"></span>${esc(pool.name)}</span><span class="cap">${esc(pool.resetShort || pool.reset)}</span></div>`;
        for (const row of pool.rows) {
          let marker = '', paceText = '';
          if (row.pace !== null) {
            const diff = Math.round(row.remaining - row.pace);
            paceText = (diff >= 0 ? v.labels.ahead : v.labels.behind).replace('{n}', String(Math.abs(diff)));
            if (row.pace >= row.remaining) marker = `<i class="tick" style="left:${row.pace}%;background:${color}"></i>`;
          }
          const gap = row.pace !== null && row.pace < row.remaining
            ? `-webkit-mask-image:linear-gradient(90deg,#000 calc(${row.pace}% - 1px),transparent calc(${row.pace}% - 1px),transparent calc(${row.pace}% + 1px),#000 calc(${row.pace}% + 1px));mask-image:linear-gradient(90deg,#000 calc(${row.pace}% - 1px),transparent calc(${row.pace}% - 1px),transparent calc(${row.pace}% + 1px),#000 calc(${row.pace}% + 1px))` : '';
          const rowTip = paceText ? tipAttr({ plain: paceText }) : '';
          poolsHtml += `<div class="row"${rowTip}><span class="cap">${esc(row.label)}</span><div class="barw"><div class="bar" style="${gap}"><i style="width:${row.remaining}%;background:${color}"></i></div>${marker}</div><span class="pct">${row.remaining}%</span></div>`;
        }
        poolsHtml += `</div>`;
      }
      poolsHtml += `</div>`;
    }
    let modelsHtml = '';
    if (v.models) {
      const colorOf = row => !row.color ? (dark ? 'rgba(255,255,255,.22)' : 'rgba(40,30,80,.18)') : rgb(mix(hexRgb(row.color), bg, row.shade * 0.32));
      const rows = v.models[modelPeriod] || [];
      const periodSeg = `<span class="seg" role="group" aria-label="${esc(v.labels.models)}">${['week', 'month', 'all'].map(period => `<button type="button" data-period="${period}" aria-pressed="${period === modelPeriod}">${esc(v.labels.periods[period])}</button>`).join('')}</span>`;
      modelsHtml += `<div class="ms">`;
      if (rows.length) {
        const shortName = raw => String(raw || '').replace(/^(?:Gemini\s+[\d.]+\s+|Claude\s+|GPT-[\d.]+\s+)/i, '').trim() || raw;
        const intPct = row => `${Math.round(Number(row.share) || 0)}%`;
        const periodLabel = v.labels.periods[modelPeriod] || '';
        const tipTitle = String(v.language).startsWith('zh') ? `${v.labels.models}（${periodLabel}）` : `${v.labels.models} (${periodLabel})`;
        const allModelRows = rows.map(row => ({ color: colorOf(row), label: shortName(row.name), sub: row.tokens, value: intPct(row) }));
        const barTip = tipAttr({ title: tipTitle, rows: allModelRows });
        if (v.modelsStyle === 'horizontal') {
          const bar = `<div class="ms-bar"${barTip}>${rows.map(row => `<i style="flex:${Math.max(row.share, 0.6)};background:${colorOf(row)}"></i>`).join('')}</div>`;
          const nonZero = rows.filter(r => r.share >= 0.5);
          const shown = nonZero.length ? nonZero : rows;
          modelsHtml += `<div class="ms-h"><span class="cap">${esc(v.labels.models)}</span>${periodSeg}</div>${bar}<div class="ms-inline">${shown.map(row => `<span class="cap"><span class="dot" style="background:${colorOf(row)};margin:0"></span><em>${esc(shortName(row.name))}</em><b><i class="ms-tok">${esc(row.tokens)}</i><i class="ms-pct">${esc(intPct(row))}</i></b></span>`).join('')}</div>`;
        } else {
          modelsHtml += `<div class="ms-h"><span class="cap">${esc(v.labels.models)}</span>${periodSeg}</div>`;
          const weights = rows.map(row => Math.max(row.share, 3));
          const totalW = weights.reduce((a, b) => a + b, 0) || 1;
          let cum = 0;
          const paths = rows.map((row, i) => {
            const w = weights[i];
            const y1 = ((cum + w / 2) / totalW) * 100;
            cum += w;
            const y2 = ((i + 0.5) / rows.length) * 100;
            return `<path d="M 0 ${y1.toFixed(2)} C 9 ${y1.toFixed(2)}, 9 ${y2.toFixed(2)}, 18 ${y2.toFixed(2)}" fill="none" stroke="${colorOf(row)}" stroke-opacity="0.55" stroke-width="1" vector-effect="non-scaling-stroke"/>`;
          }).join('');
          modelsHtml += `<div class="ms-vwrap"><div class="ms-vbar"${barTip}>${rows.map((row, i) => `<i style="flex:${weights[i]};background:${colorOf(row)}"></i>`).join('')}</div><svg class="ms-links" viewBox="0 0 18 100" preserveAspectRatio="none" aria-hidden="true">${paths}</svg><div class="ms-vlegend">${rows.map(row => `<span class="ms-vrow cap"><span class="dot" style="background:${colorOf(row)};margin:0"></span><em>${esc(row.name)}</em><b>${esc(row.pct)}</b></span>`).join('')}</div></div>`;
        }
      } else modelsHtml += `<div class="ms-h"><span class="cap">${esc(v.labels.models)}</span>${periodSeg}</div><div class="cap ms-empty">${esc(v.labels.noUsage)}</div>`;
      modelsHtml += `</div>`;
    }
    const usageRow = v.totals ? `<span class="urow cap"><span>${esc(v.labels.today)}<b>${esc(v.totals.today)}</b></span><span>${esc(v.labels.week)}<b>${esc(v.totals.week)}</b></span><span>${esc(v.labels.cache)}<b>${esc(v.totals.cache)}</b></span></span>` : '';
    const kpiHtml = v.totals ? `<div class="kpi-strip"><div><b>${esc(v.totals.today)}</b><span class="cap">${esc(v.labels.today)}</span></div><div><b>${esc(v.totals.week)}</b><span class="cap">${esc(v.labels.week)}</span></div><div><b>${esc(v.totals.cache)}</b><span class="cap">${esc(v.labels.cache)}</span></div></div>` : '';
    let heatHtml = '';
    const cardW = host?.offsetWidth || v.width;
    const sideInfoWidth = hasImage
      ? Math.max(120, Math.round(cardW * infoW / 100) - 36)
      : Math.min(Math.max(120, cardW - 36), isVertical ? 360 : 440);
    if (v.heat?.length) {
      const infoWidth = isRowBand
        ? (isCompactH ? Math.min(240, Math.max(140, Math.round(cardW * 0.34))) : Math.max(120, Math.round(cardW * 0.42) - 24))
        : sideInfoWidth;
      const weeks = clamp(fitWeeks || Math.round((infoWidth + 3) / (isRowBand ? 12.5 : 13.5)), 8, v.heat.length);
      const columns = v.heat.slice(-weeks);
      const active = columns.flat().filter(cell => cell && cell[0] > 0).length;
      const caption = (usageRow && infoWidth < 420 ? v.labels.weeks : v.labels.weeks + ' · ' + v.labels.active).replace('{n}', String(weeks)).replace('{d}', String(active));
      const gridHtml = `<div class="grid" style="grid-template-columns:repeat(${weeks},minmax(0,1fr))">${columns.map(column => column.map(cell => {
        if (!cell) return '<i style="visibility:hidden"></i>';
        const parts = String(cell[1] || '').split(' · ');
        const cellTip = tipAttr({ plain: parts.filter(Boolean).join('  ') });
        return `<i${cellTip} style="background:${cell[0] ? ramp[cell[0] - 1] : empty}"></i>`;
      }).join('')).join('')}</div>`;
      if (isRowBand) {
        heatHtml += `<div class="hm">${usageRow}${gridHtml}<span class="cap">${esc(caption)}</span></div>`;
      } else {
        const hmW = !hasImage ? ` style="--lp-hm-w:${Math.min(Math.max(220, weeks * 13), 420)}px"` : '';
        heatHtml += `<div class="hm"${hmW}><div class="hm-cap"><span class="cap">${esc(caption)}</span>${usageRow}</div>${gridHtml}</div>`;
      }
    } else if (kpiHtml) {
      // No heatmap: place 3-column KPI strip at top of model share (preferred), bottom of quota, or alone.
      if (modelsHtml) {
        modelsHtml = `<div class="kpi-top">${kpiHtml}</div>` + modelsHtml;
      } else if (poolsHtml) {
        poolsHtml += `<div class="ufoot">${kpiHtml}</div>`;
      } else {
        heatHtml += `<div class="uonly">${kpiHtml}</div>`;
      }
    }
    const boxCls = isGlass ? 'glass gbox' : 'sbox';
    let bodyHtml = '';
    if (isRowBand) {
      const blocks = isCompactH ? [
        poolsHtml && ['minmax(160px,195px)', `<div class="${boxCls}">${poolsHtml}</div>`],
        modelsHtml && ['minmax(145px,175px)', `<div class="${boxCls}">${modelsHtml}</div>`],
        heatHtml && ['minmax(190px,240px)', `<div class="${boxCls}">${heatHtml}</div>`],
      ].filter(Boolean) : [
        poolsHtml && ['minmax(0,1fr)', `<div class="${boxCls}">${poolsHtml}</div>`],
        modelsHtml && ['minmax(0,.78fr)', `<div class="${boxCls}">${modelsHtml}</div>`],
        heatHtml && ['minmax(0,1.37fr)', `<div class="${boxCls}">${heatHtml}</div>`],
      ].filter(Boolean);
      if (blocks.length) {
        const cols = cardW < 460 ? '1fr' : blocks.map(([w]) => w).join(' ');
        bodyHtml = `<div class="row3" style="grid-template-columns:${cols}">${blocks.map(([, b]) => b).join('')}</div>`;
      }
    } else {
      const topBlocks = [
        poolsHtml && ['minmax(0,1.08fr)', `<div class="${boxCls}">${poolsHtml}</div>`],
        modelsHtml && ['minmax(0,.92fr)', `<div class="${boxCls}">${modelsHtml}</div>`],
      ].filter(Boolean);
      if (topBlocks.length) {
        const stackSide = topBlocks.length === 2 && (isVertical || sideInfoWidth < 330);
        const cols = topBlocks.length === 2 && !stackSide ? topBlocks.map(([w]) => w).join(' ') : '1fr';
        bodyHtml += `<div class="row2${stackSide ? ' stacked' : ''}" style="grid-template-columns:${cols}">${topBlocks.map(([, b]) => b).join('')}</div>`;
      }
      if (heatHtml) bodyHtml += `<div class="${boxCls}${isDock && topBlocks.length ? ' dock-sep' : ''}">${heatHtml}</div>`;
    }

    rootLp.className = `lp ${cls}${dark ? ' dark' : ''}`;
    rootLp.style.cssText = lpStyle;

    // Persistent media layer: keeps live HTML5 iframe running at 60fps across quota/clock updates.
    if (hasImage) {
      imgEl.hidden = false;
      imgEl.style.order = isSplit && (splitDir === 'left' || splitDir === 'top') ? '2' : '0';
      if (isHtml) {
        imgInEl.style.backgroundImage = '';
        imgInEl.style.backgroundPosition = '';
        imgInEl.style.transform = zoom !== 1 ? `scale(${zoom.toFixed(3)})` : '';
        imgInEl.style.transformOrigin = `${fx}% ${fy}%`;
        if (htmlFrameKey !== wallpaper.key) {
          clearHtmlReveal();
          htmlFrame?.remove();
          htmlFrame = document.createElement('iframe');
          htmlFrame.className = 'img-html';
          htmlFrame.setAttribute('sandbox', 'allow-scripts');
          htmlFrame.setAttribute('referrerpolicy', 'no-referrer');
          const frame = htmlFrame;
          const reveal = () => {
            if (frame !== htmlFrame) return;
            clearHtmlReveal();
            frame.classList.add('is-ready');
          };
          frame.addEventListener('load', () => {
            syncHtmlFrameVisibility(htmlFrameVisible);
            requestAnimationFrame(() => requestAnimationFrame(reveal));
          }, { once: true });
          htmlRevealTimer = setTimeout(reveal, 600);
          frame.srcdoc = decodedHtmlFor(wallpaper.key, wallpaper.url);
          imgInEl.appendChild(frame);
          htmlFrameKey = wallpaper.key;
        }
      } else {
        clearHtmlReveal();
        if (htmlFrame) { htmlFrame.remove(); htmlFrame = null; htmlFrameKey = ''; }
        imgInEl.style.backgroundImage = `url(${wallpaper.url})`;
        imgInEl.style.backgroundPosition = `${fx}% ${fy}%`;
        imgInEl.style.transform = `scale(${zoom.toFixed(3)})`;
        imgInEl.style.transformOrigin = `${fx}% ${fy}%`;
      }
      if (isSplit && (headerStyle === 'poster' || headerStyle === 'poster-bottom')) {
        const isTopPoster = headerStyle === 'poster';
        const grad = isTopPoster
          ? 'linear-gradient(180deg,rgba(14,12,24,.22) 0%,rgba(14,12,24,.04) 36%,transparent 62%)'
          : 'linear-gradient(0deg,rgba(14,12,24,.24) 0%,rgba(14,12,24,.05) 36%,transparent 62%)';
        imgOverlayEl.innerHTML = `<div class="img-scrim" style="background:${grad}"></div><div class="img-poster ${isTopPoster ? 'is-top' : 'is-bottom'}">${posterHtml}</div>`;
      } else {
        imgOverlayEl.innerHTML = '';
      }
    } else {
      imgEl.hidden = true;
      clearHtmlReveal();
      if (htmlFrame) { htmlFrame.remove(); htmlFrame = null; htmlFrameKey = ''; }
      imgOverlayEl.innerHTML = '';
    }

    if (isOverlayStyle) {
      const contentHtml = isDock && bodyHtml ? `<div class="dock">${bodyHtml}</div>` : bodyHtml;
      const isBottomPoster = headerStyle === 'poster-bottom';
      const scrimBg = headerStyle === 'poster'
        ? (isRowBand
          ? 'linear-gradient(180deg,rgba(14,12,24,.22) 0%,rgba(14,12,24,.03) 34%,transparent 58%,rgba(14,12,24,.14) 100%)'
          : isLeft
            ? 'linear-gradient(225deg,rgba(14,12,24,.24) 0%,rgba(14,12,24,.04) 36%,transparent 64%)'
            : 'linear-gradient(135deg,rgba(14,12,24,.24) 0%,rgba(14,12,24,.04) 36%,transparent 64%)')
        : isBottomPoster
          ? (isRowBand
            ? 'linear-gradient(0deg,rgba(14,12,24,.24) 0%,rgba(14,12,24,.08) 40%,transparent 66%)'
            : isLeft
              ? 'linear-gradient(315deg,rgba(14,12,24,.24) 0%,rgba(14,12,24,.04) 36%,transparent 64%)'
              : 'linear-gradient(45deg,rgba(14,12,24,.24) 0%,rgba(14,12,24,.04) 36%,transparent 64%)')
          : (dark
            ? 'linear-gradient(180deg,rgba(12,14,22,.06) 0%,rgba(12,14,22,.04) 45%,rgba(12,14,22,.24) 100%)'
            : 'linear-gradient(180deg,rgba(255,255,255,.04) 0%,rgba(255,255,255,.02) 45%,rgba(255,255,255,.18) 100%)');
      scrimEl.hidden = false;
      scrimEl.style.background = scrimBg;
      uiWrapEl.className = 'stage';
      uiWrapEl.style.order = '1';
      if (isRowBand) {
        if (isTop) {
          const infoPart = `<div class="info">${headerStyle === 'pill' ? pillHtml : ''}${contentHtml}${headerStyle === 'poster' ? posterHtml : ''}</div>`;
          const openPart = `<div class="poster-slot is-bottom">${isBottomPoster ? posterHtml : ''}</div>`;
          uiWrapEl.innerHTML = infoPart + openPart;
        } else {
          const openPart = `<div class="poster-slot">${headerStyle === 'poster' ? posterHtml : ''}</div>`;
          const infoPart = `<div class="info">${isBottomPoster ? posterHtml : headerStyle === 'pill' ? pillHtml : ''}${contentHtml}</div>`;
          uiWrapEl.innerHTML = openPart + infoPart;
        }
      } else {
        const posterSlot = `<div class="poster-slot${isBottomPoster ? ' is-bottom' : ''}">${headerStyle === 'poster' || isBottomPoster ? posterHtml : ''}</div>`;
        const infoCol = `<div class="info">${headerStyle === 'pill' ? pillHtml : ''}${contentHtml}</div>`;
        uiWrapEl.innerHTML = isLeft ? infoCol + posterSlot : posterSlot + infoCol;
      }
    } else if (isSplit) {
      scrimEl.hidden = true;
      uiWrapEl.className = 'info';
      uiWrapEl.style.order = '1';
      const infoHead = headerStyle === 'pill' ? splitHeadHtml : '';
      uiWrapEl.innerHTML = `${infoHead}${bodyHtml}`;
    } else {
      scrimEl.hidden = true;
      uiWrapEl.className = 'info';
      uiWrapEl.style.order = '1';
      uiWrapEl.innerHTML = `${splitHeadHtml}${bodyHtml}`;
    }
  };
  function render() {
    const place = view ? surface() : null;
    if (!place) {
      if (view && host?.isConnected && scope?.isConnected) hide();
      else remove();
      return;
    }
    // Wait until the expected wallpaper and its extracted tint are ready before
    // mounting so the panel never flashes a bare layout or wrong theme color.
    if (view.wallpaperKey) {
      if (wallpaper.key !== view.wallpaperKey) return;
      if (wallpaper.kind === 'image' && wallpaper.url && !tints.has(wallpaper.key)) {
        analyze(wallpaper.key, wallpaper.url);
        return;
      }
    }
    if (scope !== place.owner) {
      remove();
      scope = place.owner;
      if (getComputedStyle(scope).position === 'static') { restorePosition = scope.style.position; scope.style.position = 'relative'; }
    }
    let anchor = place.box;
    while (anchor && anchor.parentElement !== scope) anchor = anchor.parentElement;
    if (!host?.isConnected) {
      host = document.createElement('div');
      host.setAttribute('data-agy-launch-panel', '');
      host.attachShadow({ mode: 'open' });
      host.shadowRoot.innerHTML = `<style>${cssText}</style><div class="lp"><div class="img" hidden><div class="img-box"><div class="img-in"></div><div class="img-overlay"></div></div></div><div class="scrim" hidden></div><div class="info"></div></div><div class="lp-tip" hidden></div>`;
      rootLp = host.shadowRoot.querySelector('.lp');
      imgEl = rootLp.querySelector('.img');
      imgInEl = imgEl.querySelector('.img-in');
      imgOverlayEl = imgEl.querySelector('.img-overlay');
      scrimEl = rootLp.querySelector('.scrim');
      uiWrapEl = rootLp.lastElementChild;
      tipEl = host.shadowRoot.querySelector('.lp-tip');
      tipTarget = null;
      htmlFrame = null;
      htmlFrameKey = '';
      host.shadowRoot.addEventListener('pointerover', event => {
        const target = event.target?.closest?.('[data-lp-tip]');
        if (target) showTip(target, event);
        else hideTip();
      });
      host.shadowRoot.addEventListener('pointermove', event => {
        if (tipTarget) placeTipAtCursor(event, tipTarget);
      });
      host.shadowRoot.addEventListener('pointerleave', hideTip);
      host.shadowRoot.addEventListener('click', event => {
        const button = event.target.closest?.('.seg button[data-period]');
        if (!button || button.dataset.period === modelPeriod) return;
        hideTip();
        modelPeriod = button.dataset.period;
        render();
      });
      // Mount before the composer branch at z-index: 0 so native slash/skill popups
      // opened from the input box always paint above the launch card.
      scope.insertBefore(host, anchor || scope.firstChild);
      rendered = '';
      resize?.disconnect();
      resize = new ResizeObserver(() => render());
      resize.observe(scope);
    } else if (anchor && host.parentElement === scope && !(host.compareDocumentPosition(anchor) & Node.DOCUMENT_POSITION_FOLLOWING)) {
      if (typeof scope.moveBefore === 'function') scope.moveBefore(host, anchor);
      else scope.insertBefore(host, anchor);
    }
    const area = scope.getBoundingClientRect(), input = place.box.getBoundingClientRect();
    const width = Math.round(Math.min(view.width, area.width - 48));
    const free = input.top - area.top;
    const layout = ['top-left', 'bottom-left', 'top-right', 'bottom-right'].includes(view.layout) ? view.layout : 'bottom-right';
    const arrangement = width < 520 ? 'horizontal-fill' : (['vertical', 'horizontal-compact', 'horizontal-fill'].includes(view.arrangement) ? view.arrangement : 'horizontal-fill');
    const styleMode = ['glass', 'dock', 'split'].includes(view.style) ? view.style : 'split';
    if (width < 320 || free < 200) { hide(true); scheduleSettle(); return; }
    host.style.display = 'block';
    host.style.width = width + 'px';
    const bg = backgroundOf(scope);
    const dark = (0.2126 * bg[0] + 0.7152 * bg[1] + 0.0722 * bg[2]) / 255 < 0.5;
    if (view.wallpaperKey && wallpaper.key === view.wallpaperKey && wallpaper.kind === 'image') analyze(wallpaper.key, wallpaper.url);
    const minute = new Date().toDateString() + new Date().getHours() + ':' + new Date().getMinutes();
    const hasWallpaper = Boolean(view.wallpaperKey && wallpaper.key === view.wallpaperKey && wallpaper.url);
    // A chosen height is a minimum: content never gets cut, and the card stays inside the free space.
    const minHeight = hasWallpaper && view.height ? Math.max(0, Math.min(view.height, free - 32)) : 0;
    const key = [modelPeriod, minHeight, sig, wallpaper.key, tints.get(wallpaper.key) ? 1 : 0, width, layout, arrangement, styleMode, dark, bg.join(), minute].join('|');
    if (key !== rendered) {
      paint(view, layout, arrangement, styleMode, dark, bg, minHeight);
      // In side split/bare mode, give spare height to the heatmap so cells grow instead of floating.
      const isExpandable = minHeight && arrangement !== 'horizontal-fill' && !host.shadowRoot.querySelector('.lp.st-glass, .lp.st-dock');
      const info = isExpandable ? host.shadowRoot.querySelector('.info') : null;
      const grid = info?.querySelector('.grid');
      if (grid) {
        const style = getComputedStyle(info);
        const inner = info.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
        const first = info.firstElementChild.getBoundingClientRect(), last = info.lastElementChild.getBoundingClientRect();
        const spare = inner - (last.bottom - first.top);
        if (spare > 24) {
          const gap = 2.5, cell = Math.min(20, (grid.clientHeight + spare - 6 * gap) / 7);
          const weeks = clamp(Math.ceil((grid.clientWidth + gap) / (cell + gap)), 8, view.heat.length);
          if (weeks < grid.style.gridTemplateColumns.split(',')[0].replace(/\D/g, '')) paint(view, layout, arrangement, styleMode, dark, bg, minHeight, weeks);
        }
      }
      const column = isExpandable ? host.shadowRoot.querySelector('.info') : null;
      if (column?.children.length > 1) {
        const style = getComputedStyle(column);
        const inner = column.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
        const span = column.lastElementChild.getBoundingClientRect().bottom - column.firstElementChild.getBoundingClientRect().top;
        const rest = inner - span;
        if (rest > 24) {
          const greet = column.querySelector('.greet');
          if (greet && rest > 120) greet.style.fontSize = '28px';
          column.style.gap = Math.round(12 + Math.min(22, rest / (column.children.length + 1))) + 'px';
        }
      }
      rendered = key;
    }
    const height = host.offsetHeight;
    // Centred in the free space above the composer; hidden when it would not fit.
    if (height + 32 > free) { hide(true); scheduleSettle(); return; }
    cancelSettle();
    syncHtmlFrameVisibility(true);
    hideNative(place.box, scope);
    host.style.left = Math.round(input.left - area.left + (input.width - width) / 2) + 'px';
    host.style.left = Math.round(clamp(parseFloat(host.style.left), 24, area.width - width - 24)) + 'px';
    host.style.top = Math.round((free - height) / 2) + 'px';
  }
  // Mount in the same frame the New Conversation page appears, instead of waiting for the next
  // one-second sync: the data is already here, so the host's own greeting never flashes.
  const check = () => {
    checkQueued = false;
    if (!view) return;
    const box = newConversationBox();
    if (box) {
      if (!host?.isConnected || host.style.display === 'none') {
        try { footers = findFooters(); } catch { footers = []; }
        render();
      } else if (scope && box.closest('[data-media-drop-scope]') === scope) {
        hideNative(box, scope);
      }
    } else if (host) {
      if (host.isConnected && scope?.isConnected) hide();
      else remove();
    }
  };
  const watchPage = () => {
    if (view && !pageObserver && document.body) {
      pageObserver = new MutationObserver(() => {
        if (checkQueued) return;
        checkQueued = true;
        queueMicrotask(check);
      });
      pageObserver.observe(document.body, { childList: true, subtree: true });
    } else if (!view && pageObserver) {
      pageObserver.disconnect();
      pageObserver = null;
    }
  };
  return {
    sync(nextFooters) { footers = nextFooters || []; render(); },
    apply(next, nextSig) { view = next && typeof next === 'object' ? next : null; sig = view ? String(nextSig || '') : ''; rendered = ''; watchPage(); render(); return true; },
    applyWallpaper(key, url) {
      const nextUrl = typeof url === 'string' && (url.startsWith('data:image/') || url.startsWith('data:text/html;base64,')) ? url : '';
      const kind = nextUrl.startsWith('data:text/html;base64,') ? 'html' : (nextUrl ? 'image' : '');
      wallpaper = { key: String(key || ''), kind, url: nextUrl };
      if (kind !== 'html' || htmlSrcdocCache.key !== wallpaper.key) htmlSrcdocCache = { key: '', html: '' };
      if (kind === 'image' && nextUrl && wallpaper.key) analyze(wallpaper.key, nextUrl);
      rendered = '';
      render();
      return true;
    },
    state() { return { sig, wallpaperKey: wallpaper.key }; },
    dispose() { view = null; htmlSrcdocCache = { key: '', html: '' }; watchPage(); remove(); },
  };
}

  var DEFAULT_PRESENTATION = (function () {
    var dictionaries = {
      en: {
        lpModels: 'Models', lpOtherModels: 'Other', lpWeek: '7d', lpToday: 'Today', lpCache: 'Cache',
        lpWeeks: '53 weeks', lpActive: 'Active', lpNoUsage: 'No usage yet',
        lpPeriodWeek: 'Wk', lpPeriodMonth: 'Mo', lpPeriodAll: 'All',
        lpPaceAhead: 'Ahead of pace', lpPaceBehind: 'Behind pace',
        lpResetsIn: 'Resets in {t}', lpFiveHours: '5h', lpWeekly: 'Weekly'
      },
      'zh-CN': {
        lpModels: '模型占比', lpOtherModels: '其他', lpWeek: '本周', lpToday: '今日', lpCache: '缓存',
        lpWeeks: '53 周', lpActive: '活跃', lpNoUsage: '暂无用量记录',
        lpPeriodWeek: '本周', lpPeriodMonth: '本月', lpPeriodAll: '累计',
        lpPaceAhead: '消耗偏快', lpPaceBehind: '余量充裕',
        lpResetsIn: '{t}后重置', lpFiveHours: '5小时', lpWeekly: '每周'
      },
      'zh-TW': {
        lpModels: '模型佔比', lpOtherModels: '其他', lpWeek: '本週', lpToday: '今日', lpCache: '快取',
        lpWeeks: '53 週', lpActive: '活躍', lpNoUsage: '暫無用量記錄',
        lpPeriodWeek: '本週', lpPeriodMonth: '本月', lpPeriodAll: '累計',
        lpPaceAhead: '消耗偏快', lpPaceBehind: '餘量充裕',
        lpResetsIn: '{t}後重置', lpFiveHours: '5小時', lpWeekly: '每週'
      }
    };
    function escapeHtml(value) {
      return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    }
    function formatTokens(n) {
      var num = Number(n || 0);
      if (!Number.isFinite(num) || num <= 0) return '0';
      if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B';
      if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
      if (num >= 1e4) return Math.round(num / 1e3) + 'k';
      if (num >= 1e3) return (num / 1e3).toFixed(1) + 'k';
      return String(Math.round(num));
    }
    function formatGroupTitle(name) {
      return String(name || '').trim() || 'Quota';
    }
    function formatReset(resetTime, prefs, now) {
      var ts = Date.parse(resetTime);
      if (!Number.isFinite(ts)) return '';
      var diffMs = Math.max(0, ts - (Number.isFinite(now) ? now : Date.now()));
      var totalMin = Math.floor(diffMs / 60000);
      var d = Math.floor(totalMin / 1440);
      var h = Math.floor((totalMin % 1440) / 60);
      var m = totalMin % 60;
      if (d > 0) return d + 'd ' + String(h).padStart(2, '0') + 'h';
      if (h > 0) return h + 'h ' + String(m).padStart(2, '0') + 'm';
      return Math.max(1, m) + 'm';
    }
    return {
      dictionaries: dictionaries,
      escapeHtml: escapeHtml,
      formatTokens: formatTokens,
      formatGroupTitle: formatGroupTitle,
      formatReset: formatReset
    };
  })();

  var activeState = null;

  function destroy() {
    if (!activeState) return;
    var st = activeState;
    activeState = null;
    st.destroyed = true;
    for (var i = 0; i < st.cleanups.length; i += 1) {
      try { st.cleanups[i](); } catch (_) {}
    }
    st.cleanups.length = 0;
    if (st.runtime) {
      try { st.runtime.dispose(); } catch (_) {}
      st.runtime = null;
    }
  }

  function mount(cfg) {
    destroy();
    var opts = cfg && typeof cfg === 'object' ? cfg : {};
    var findFooters = typeof opts.findFooters === 'function' ? opts.findFooters : function () { return []; };
    var runtime = createLaunchPanelRuntime(LAUNCH_PANEL_CSS, findFooters);
    var state = {
      destroyed: false,
      runtime: runtime,
      cleanups: []
    };
    activeState = state;

    var presentation = opts.presentation || DEFAULT_PRESENTATION;
    if (opts.view && typeof opts.view === 'object') {
      var sig = opts.sig || launchSignature(opts.view);
      runtime.apply(opts.view, sig);
    } else if (opts.prefs || opts.quotaGroups || opts.usage) {
      var built = buildLaunchView({
        prefs: opts.prefs || {},
        quotaGroups: opts.quotaGroups || [],
        usage: opts.usage || null,
        wallpaperKey: opts.wallpaperKey || '',
        presentation: presentation,
        now: opts.now || Date.now()
      });
      runtime.apply(built, launchSignature(built));
    }

    if (opts.wallpaperUrl) {
      runtime.applyWallpaper(opts.wallpaperKey || 'default', opts.wallpaperUrl);
    }

    return {
      sync: function (nextFooters) {
        if (state.destroyed) return;
        runtime.sync(nextFooters);
      },
      apply: function (nextView, nextSig) {
        if (state.destroyed) return false;
        var sig = nextSig || (nextView ? launchSignature(nextView) : '');
        return runtime.apply(nextView, sig);
      },
      update: function (input) {
        if (state.destroyed) return false;
        var src = input && typeof input === 'object' ? input : {};
        var built = buildLaunchView({
          prefs: src.prefs || {},
          quotaGroups: src.quotaGroups || [],
          usage: src.usage || null,
          wallpaperKey: src.wallpaperKey || '',
          presentation: src.presentation || presentation,
          now: src.now || Date.now()
        });
        return runtime.apply(built, launchSignature(built));
      },
      applyWallpaper: function (key, url) {
        if (state.destroyed) return false;
        return runtime.applyWallpaper(key, url);
      },
      state: function () { return state.destroyed ? null : runtime.state(); },
      destroy: destroy
    };
  }

  return {
    LAUNCH_PANEL_CSS: LAUNCH_PANEL_CSS,
    DEFAULT_PRESENTATION: DEFAULT_PRESENTATION,
    quotaPace: quotaPace,
    launchGreeting: launchGreeting,
    modelShares: modelShares,
    buildLaunchView: buildLaunchView,
    launchSignature: launchSignature,
    createUsagePresentation: createUsagePresentation,
    createLaunchPanelRuntime: createLaunchPanelRuntime,
    mount: mount,
    destroy: destroy,
    getState: function () { return activeState && activeState.runtime ? activeState.runtime.state() : null; }
  };
});
