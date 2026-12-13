/**
 * @file src/core/services/composer-drafts-store.mjs
 * @description Milestone 3 — Ch25 输入框跨会话草稿防丢失持久化存储（彻底弃用 localStorage）
 *
 * 路由：
 *  - GET  /api/drafts  (?key=<conversationKey>)
 *  - POST /api/drafts  ({ action: 'upsert'|'delete'|'clear', key, text, meta })
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { dataDir as defaultAppDataDir } from '../env.mjs';

export function resolveDefaultV5Dir(ctx) {
  return ctx?.v5Dir || ctx?.dataDir || defaultAppDataDir('v5');
}

export const MAX_DRAFTS = 80;
export const MAX_DRAFT_CHARS = 32768;

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function sanitizeKey(raw) {
  if (typeof raw !== 'string') return '';
  const cleaned = raw.trim().slice(0, 180);
  if (!cleaned || FORBIDDEN_KEYS.has(cleaned)) return '';
  return cleaned;
}

export function normalizeDraftsPayload(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const entries = [];
  if (src.drafts && typeof src.drafts === 'object') {
    for (const [rawKey, val] of Object.entries(src.drafts)) {
      const key = sanitizeKey(rawKey);
      if (!key || !val || typeof val !== 'object') continue;
      const text = typeof val.text === 'string' ? val.text.slice(0, MAX_DRAFT_CHARS) : '';
      if (!text.trim()) continue;
      const updatedAt = Number.isFinite(Number(val.updatedAt)) ? Number(val.updatedAt) : Date.now();
      entries.push([
        key,
        {
          text,
          updatedAt,
          workspace: typeof val.workspace === 'string' ? val.workspace.slice(0, 180) : '',
        },
      ]);
    }
  }
  entries.sort((a, b) => b[1].updatedAt - a[1].updatedAt);
  const drafts = Object.create(null);
  for (const [k, v] of entries.slice(0, MAX_DRAFTS)) {
    drafts[k] = v;
  }
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    drafts,
  };
}

async function assertNotSymlink(filePath) {
  try {
    const lst = await fs.lstat(filePath);
    if (lst.isSymbolicLink()) {
      throw new Error('Refusing symlink drafts file');
    }
  } catch (err) {
    if (err && err.code !== 'ENOENT') throw err;
  }
}

export function createComposerDraftsStore(filePath) {
  let writeChain = Promise.resolve();

  async function readAll() {
    try {
      await assertNotSymlink(filePath);
      const text = await fs.readFile(filePath, 'utf8');
      return normalizeDraftsPayload(JSON.parse(text));
    } catch {
      return normalizeDraftsPayload({ drafts: {} });
    }
  }

  async function writeAll(payload) {
    const normalized = normalizeDraftsPayload(payload);
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await assertNotSymlink(filePath);
    const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(normalized, null, 2), 'utf8');
    await fs.rename(tmp, filePath);
    return normalized;
  }

  function mutate(fn) {
    const nextTask = writeChain.then(async () => {
      const cur = await readAll();
      const updated = await fn(cur);
      return writeAll(updated);
    });
    writeChain = nextTask.catch(() => {});
    return nextTask;
  }

  return {
    loadAll: readAll,
    get: async (rawKey) => {
      const key = sanitizeKey(rawKey);
      if (!key) return null;
      const store = await readAll();
      return store.drafts[key] || null;
    },
    upsert: (rawKey, text, workspace = '') =>
      mutate((store) => {
        const key = sanitizeKey(rawKey);
        if (!key) return store;
        const body = typeof text === 'string' ? text.slice(0, MAX_DRAFT_CHARS) : '';
        if (!body.trim()) {
          delete store.drafts[key];
        } else {
          store.drafts[key] = {
            text: body,
            updatedAt: Date.now(),
            workspace: typeof workspace === 'string' ? workspace.slice(0, 180) : '',
          };
        }
        return store;
      }),
    remove: (rawKey) =>
      mutate((store) => {
        const key = sanitizeKey(rawKey);
        if (key) delete store.drafts[key];
        return store;
      }),
    clearAll: () => mutate(() => ({ drafts: {} })),
  };
}

export function registerRoutes(ctx) {
  const baseDir = resolveDefaultV5Dir(ctx);
  const store = createComposerDraftsStore(path.join(baseDir, 'composer-drafts.json'));

  ctx.addRoute('GET', '/api/drafts', async (_req, _res, { url, sendJson }) => {
    const key = url.searchParams.get('key') || '';
    if (key) {
      const draft = await store.get(key);
      return sendJson(200, { ok: true, key, draft });
    }
    const all = await store.loadAll();
    return sendJson(200, { ok: true, ...all });
  });

  ctx.addRoute('POST', '/api/drafts', async (_req, _res, { readJsonBody, sendJson }) => {
    const body = await readJsonBody().catch(() => ({}));
    const action = String(body?.action || 'upsert');
    if (action === 'clear') {
      const res = await store.clearAll();
      return sendJson(200, { ok: true, ...res });
    }
    if (action === 'delete') {
      const res = await store.remove(body?.key || '');
      return sendJson(200, { ok: true, ...res });
    }
    const key = sanitizeKey(body?.key || '');
    if (!key) {
      return sendJson(400, { ok: false, reason: 'invalid-draft-key' });
    }
    const res = await store.upsert(key, body?.text || '', body?.workspace || '');
    return sendJson(200, { ok: true, key, ...res });
  });
}
