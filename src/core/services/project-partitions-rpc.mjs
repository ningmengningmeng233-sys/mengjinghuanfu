/**
 * @file src/core/services/project-partitions-rpc.mjs
 * @description Milestone 3 — Ch17 项目会话虚拟分区持久化 RPC（零 localStorage 依赖）
 *
 * 路由：
 *  - GET  /api/partitions
 *  - POST /api/partitions  (action: 'save' | 'create' | 'rename' | 'delete' | 'toggle' | 'assign' | 'unassign')
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { dataDir as defaultAppDataDir } from '../env.mjs';

export function resolveDefaultV5Dir(ctx) {
  return ctx?.v5Dir || ctx?.dataDir || defaultAppDataDir('v5');
}

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function sanitizeString(v, maxLen = 120) {
  return typeof v === 'string' ? v.trim().slice(0, maxLen) : '';
}

export function normalizePartitionsState(raw) {
  const input = raw && typeof raw === 'object' ? raw : {};
  const partitions = [];
  const seenIds = new Set();

  if (Array.isArray(input.partitions)) {
    for (const item of input.partitions.slice(0, 64)) {
      if (!item || typeof item !== 'object') continue;
      const id = sanitizeString(item.id, 64) || crypto.randomUUID();
      if (FORBIDDEN_KEYS.has(id) || seenIds.has(id)) continue;
      seenIds.add(id);
      partitions.push({
        id,
        name: sanitizeString(item.name, 80) || '未命名分区',
        color: sanitizeString(item.color, 32) || '#38bdf8',
        collapsed: Boolean(item.collapsed),
        order: Number.isFinite(Number(item.order)) ? Number(item.order) : partitions.length,
      });
    }
  }

  const assignments = Object.create(null);
  if (input.assignments && typeof input.assignments === 'object') {
    for (const [convId, partId] of Object.entries(input.assignments).slice(0, 1000)) {
      const c = sanitizeString(convId, 160);
      const p = sanitizeString(partId, 64);
      if (!c || FORBIDDEN_KEYS.has(c) || !seenIds.has(p)) continue;
      assignments[c] = p;
    }
  }

  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    partitions,
    assignments,
  };
}

export function createProjectPartitionsStore(filePath) {
  let writeChain = Promise.resolve();

  async function readState() {
    try {
      const raw = await fs.readFile(filePath, 'utf8');
      return normalizePartitionsState(JSON.parse(raw));
    } catch {
      return normalizePartitionsState({ partitions: [], assignments: {} });
    }
  }

  async function writeState(state) {
    const normalized = normalizePartitionsState(state);
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(normalized, null, 2), 'utf8');
    await fs.rename(tmp, filePath);
    return normalized;
  }

  function mutate(mutator) {
    const task = writeChain.then(async () => {
      const cur = await readState();
      const next = await mutator(cur);
      return writeState(next);
    });
    writeChain = task.catch(() => {});
    return task;
  }

  return {
    load: readState,
    save: (nextState) => mutate(() => nextState),
    applyAction: (body = {}) =>
      mutate((state) => {
        const action = sanitizeString(body.action, 32) || 'save';
        if (action === 'save' && body.state) {
          return body.state;
        }
        if (action === 'create') {
          const id = sanitizeString(body.id, 64) || crypto.randomUUID();
          state.partitions.push({
            id,
            name: sanitizeString(body.name, 80) || '新分区',
            color: sanitizeString(body.color, 32) || '#38bdf8',
            collapsed: false,
            order: state.partitions.length,
          });
          return state;
        }
        if (action === 'rename') {
          const id = sanitizeString(body.id, 64);
          const target = state.partitions.find((p) => p.id === id);
          if (target && sanitizeString(body.name, 80)) {
            target.name = sanitizeString(body.name, 80);
          }
          return state;
        }
        if (action === 'toggle') {
          const id = sanitizeString(body.id, 64);
          const target = state.partitions.find((p) => p.id === id);
          if (target) target.collapsed = body.collapsed !== undefined ? Boolean(body.collapsed) : !target.collapsed;
          return state;
        }
        if (action === 'delete') {
          const id = sanitizeString(body.id, 64);
          state.partitions = state.partitions.filter((p) => p.id !== id);
          for (const [k, v] of Object.entries(state.assignments)) {
            if (v === id) delete state.assignments[k];
          }
          return state;
        }
        if (action === 'assign') {
          const convId = sanitizeString(body.conversationId, 160);
          const partId = sanitizeString(body.partitionId, 64);
          if (convId && !FORBIDDEN_KEYS.has(convId) && state.partitions.some((p) => p.id === partId)) {
            state.assignments[convId] = partId;
          }
          return state;
        }
        if (action === 'unassign') {
          const convId = sanitizeString(body.conversationId, 160);
          if (convId) delete state.assignments[convId];
          return state;
        }
        return state;
      }),
  };
}

export function registerRoutes(ctx) {
  const baseDir = resolveDefaultV5Dir(ctx);
  const store = createProjectPartitionsStore(path.join(baseDir, 'project-partitions.json'));

  ctx.addRoute('GET', '/api/partitions', async (_req, _res, { sendJson }) => {
    const state = await store.load();
    return sendJson(200, { ok: true, ...state });
  });

  ctx.addRoute('POST', '/api/partitions', async (_req, _res, { readJsonBody, sendJson }) => {
    const body = await readJsonBody().catch(() => ({}));
    const next = await store.applyAction(body);
    return sendJson(200, { ok: true, ...next });
  });
}
