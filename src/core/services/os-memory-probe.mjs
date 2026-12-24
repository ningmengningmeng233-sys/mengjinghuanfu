/**
 * @file src/core/services/os-memory-probe.mjs
 * @description Milestone 3 — Ch26 跨平台物理内存与压力探测服务
 *
 * 路由：
 *  - GET /api/perf/memory
 */

import os from 'node:os';
import fs from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

export function classifyMemoryPressure(freeRatio) {
  const r = Number(freeRatio);
  if (!Number.isFinite(r)) return 'unknown';
  if (r <= 0.12) return 'critical';
  if (r <= 0.22) return 'high';
  if (r <= 0.36) return 'elevated';
  return 'normal';
}

export function parseLinuxProcMeminfo(text = '') {
  const totalMatch = String(text).match(/^MemTotal:\s+(\d+)\s+kB/m);
  const availMatch = String(text).match(/^MemAvailable:\s+(\d+)\s+kB/m);
  if (!totalMatch || !availMatch) return null;
  const totalBytes = Number(totalMatch[1]) * 1024;
  const availableBytes = Number(availMatch[1]) * 1024;
  return { totalBytes, availableBytes };
}

export function parseDarwinVmStat(text = '') {
  const pageSizeMatch = String(text).match(/page size of (\d+) bytes/i);
  const pageSize = pageSizeMatch ? Number(pageSizeMatch[1]) : 16384;
  const readPages = (label) => {
    const m = String(text).match(new RegExp(`Pages ${label}:\\s+(\\d+)\\.`));
    return m ? Number(m[1]) : 0;
  };
  const free = readPages('free');
  const inactive = readPages('inactive');
  const speculative = readPages('speculative');
  const purgeable = readPages('purgeable');
  const availableBytes = (free + inactive + speculative + purgeable) * pageSize;
  return { pageSize, availableBytes };
}

export async function probeOsMemory({
  platform = process.platform,
  totalmemFn = os.totalmem,
  freememFn = os.freemem,
  execImpl = execFileAsync,
  readFileFn = fs.readFile,
} = {}) {
  const totalBytes = Number(totalmemFn()) || 0;
  let availableBytes = Number(freememFn()) || 0;
  let source = 'os.freemem';

  if (platform === 'linux') {
    try {
      const raw = await readFileFn('/proc/meminfo', 'utf8');
      const parsed = parseLinuxProcMeminfo(raw);
      if (parsed && parsed.availableBytes > 0) {
        availableBytes = parsed.availableBytes;
        source = '/proc/meminfo';
      }
    } catch {}
  } else if (platform === 'darwin') {
    try {
      const { stdout } = await execImpl('vm_stat', []);
      const parsed = parseDarwinVmStat(stdout);
      if (parsed.availableBytes > 0) {
        availableBytes = Math.min(totalBytes || parsed.availableBytes, parsed.availableBytes);
        source = 'vm_stat';
      }
    } catch {}
  }

  const usedBytes = Math.max(0, totalBytes - availableBytes);
  const freeRatio = totalBytes > 0 ? Math.round((availableBytes / totalBytes) * 1000) / 1000 : 0;
  const pressure = classifyMemoryPressure(freeRatio);

  return {
    ok: true,
    platform,
    source,
    totalMB: Math.round(totalBytes / (1024 * 1024)),
    availableMB: Math.round(availableBytes / (1024 * 1024)),
    usedMB: Math.round(usedBytes / (1024 * 1024)),
    freeRatio,
    pressure,
    recommendDegradeRefraction: pressure === 'critical' || pressure === 'high',
    timestamp: Date.now(),
  };
}

export async function onGuardianTick(ctx) {
  const snapshot = await probeOsMemory();
  if (ctx && typeof ctx === 'object') {
    ctx.latestMemoryProbe = snapshot;
  }
  return snapshot;
}

export function registerRoutes(ctx) {
  let latestSnapshot = null;

  ctx.addRoute('GET', '/api/perf/memory', async (_req, _res, { sendJson }) => {
    const snapshot = await probeOsMemory();
    latestSnapshot = snapshot;
    return sendJson(200, snapshot);
  });

  return {
    onGuardianTick: async () => {
      latestSnapshot = await onGuardianTick(ctx);
      return latestSnapshot;
    },
    getLatestSnapshot: () => latestSnapshot,
  };
}
