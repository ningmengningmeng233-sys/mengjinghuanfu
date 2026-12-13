import fs from 'node:fs';
import path from 'node:path';

function stateFilePath(baseDir) {
  return path.join(baseDir, 'activity-state.json');
}

export function loadActivityState(baseDir) {
  const fp = stateFilePath(baseDir);
  try {
    const raw = JSON.parse(fs.readFileSync(fp, 'utf8'));
    return {
      readIds: Array.isArray(raw.readIds) ? raw.readIds : [],
      pinnedIds: Array.isArray(raw.pinnedIds) ? raw.pinnedIds : [],
      order: Array.isArray(raw.order) ? raw.order : [],
      customTitles: raw.customTitles && typeof raw.customTitles === 'object' ? raw.customTitles : {},
    };
  } catch {
    return { readIds: [], pinnedIds: [], order: [], customTitles: {} };
  }
}

export function saveActivityState(baseDir, state) {
  fs.mkdirSync(baseDir, { recursive: true });
  const fp = stateFilePath(baseDir);
  const tmp = `${fp}.tmp.${process.pid}.${Date.now()}`;
  fs.writeFileSync(tmp, JSON.stringify(state, null, 2), 'utf8');
  fs.renameSync(tmp, fp);
  return state;
}

function formatDayLabel(dateStr, now = new Date()) {
  const today = now.toISOString().slice(0, 10);
  const yesterday = new Date(now.getTime() - 86400000).toISOString().slice(0, 10);
  if (dateStr === today) return '今天';
  if (dateStr === yesterday) return '昨天';
  return dateStr;
}

export function buildActivityGroups(items = [], state = { readIds: [], pinnedIds: [], order: [], customTitles: {} }, now = new Date()) {
  const readSet = new Set(state.readIds || []);
  const pinnedSet = new Set(state.pinnedIds || []);
  const orderIdx = new Map((state.order || []).map((id, i) => [id, i]));
  const customTitles = state.customTitles || {};

  const enriched = items.map((item, idx) => {
    const unread = readSet.has(item.id) ? false : (item.unread !== false);
    const pinned = pinnedSet.has(item.id) || Boolean(item.pinned);
    const displayTitle = customTitles[item.id] || item.title || item.id;
    const updatedAt = Number(item.updatedAt || Date.now());
    const dayKey = new Date(updatedAt).toISOString().slice(0, 10);
    return {
      ...item,
      displayTitle,
      unread,
      pinned,
      line1: String(item.line1 || '').slice(0, 120),
      line2: String(item.line2 || '').slice(0, 120),
      dayKey,
      sortRank: orderIdx.has(item.id) ? orderIdx.get(item.id) : 10000 + idx,
    };
  });

  enriched.sort((a, b) => a.sortRank - b.sortRank || b.updatedAt - a.updatedAt);

  const priority = [];
  const byDay = new Map();
  for (const item of enriched) {
    if (item.priority || item.pinned || item.unread) {
      priority.push(item);
    }
    if (!byDay.has(item.dayKey)) byDay.set(item.dayKey, []);
    byDay.get(item.dayKey).push(item);
  }

  const dailyGroups = [...byDay.entries()]
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([day, groupItems]) => ({
      day,
      label: formatDayLabel(day, now),
      items: groupItems,
    }));

  return {
    priority,
    dailyGroups,
    totalUnread: enriched.filter((i) => i.unread).length,
    updatedAt: now.toISOString(),
  };
}

export function applyActivityMutation(baseDir, payload = {}) {
  const state = loadActivityState(baseDir);
  const action = payload.action || 'mark-read';

  if (action === 'mark-read') {
    const ids = Array.isArray(payload.ids) ? payload.ids : (payload.id ? [payload.id] : []);
    const set = new Set(state.readIds);
    for (const id of ids) if (id) set.add(String(id));
    state.readIds = [...set];
  } else if (action === 'mark-unread' && payload.id) {
    state.readIds = state.readIds.filter((id) => id !== String(payload.id));
  } else if (action === 'rename' && payload.id) {
    const title = String(payload.title || '').trim();
    if (title) state.customTitles[String(payload.id)] = title;
    else delete state.customTitles[String(payload.id)];
  } else if (action === 'reorder' && Array.isArray(payload.order)) {
    state.order = payload.order.map(String);
  } else if (action === 'pin' && payload.id) {
    if (!state.pinnedIds.includes(String(payload.id))) state.pinnedIds.push(String(payload.id));
  } else if (action === 'unpin' && payload.id) {
    state.pinnedIds = state.pinnedIds.filter((id) => id !== String(payload.id));
  }

  saveActivityState(baseDir, state);
  return state;
}

export function registerRoutes(ctx) {
  if (!ctx || typeof ctx.addRoute !== 'function') return;
  const baseDir = ctx.v5Dir || ctx.dataDir;

  ctx.addRoute('GET', '/api/activity', async (_req, _res, helpers) => {
    const state = loadActivityState(baseDir);
    const seedItems = Array.isArray(ctx.getActivitySeed?.()) ? ctx.getActivitySeed() : [];
    const grouped = buildActivityGroups(seedItems, state);
    helpers.sendJson(200, { ok: true, ...grouped, state });
  });

  ctx.addRoute('POST', '/api/activity/mark-read', async (_req, _res, helpers) => {
    const body = await helpers.readJsonBody();
    const state = applyActivityMutation(baseDir, body || {});
    helpers.sendJson(200, { ok: true, state });
  });
}
