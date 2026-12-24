// 兼容矩阵缓存（T3-3 / v5.0）：每次体检把结果按适配器记到数据根目录的 compat.json。
import { existsSync, mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { rootDir } from '../core/env.mjs';

export function compatFile(baseDir = rootDir()) {
  return join(baseDir, 'compat.json');
}

export function readCompat(baseDir = rootDir()) {
  try {
    const j = JSON.parse(readFileSync(compatFile(baseDir), 'utf8'));
    return j && typeof j === 'object' && !Array.isArray(j) ? j : {};
  } catch {
    return {};
  }
}

export function compatRecordOf(health, { adapterId, appVersion = '', at } = {}) {
  return {
    adapterId,
    appVersion: appVersion || '',
    partsOk: health?.partsOk || [],
    partsMissing: health?.partsMissing || [],
    contrast: health?.contrast ?? null,
    mode: health?.mode || 'full',
    at: at || new Date().toISOString(),
  };
}

export function writeCompatRecord(recordOrBaseDir, baseDirOrId, maybeHealth) {
  let record;
  let baseDir;
  if (typeof recordOrBaseDir === 'string') {
    baseDir = recordOrBaseDir;
    const adapterId = String(baseDirOrId || '');
    const health = maybeHealth && typeof maybeHealth === 'object' ? maybeHealth : {};
    record = compatRecordOf(health, { adapterId, at: health.checkedAt || health.at });
  } else {
    record = recordOrBaseDir;
    baseDir = baseDirOrId || rootDir();
  }
  if (!record || !record.adapterId) return readCompat(baseDir);

  const all = readCompat(baseDir);
  all[record.adapterId] = record;
  mkdirSync(baseDir, { recursive: true });
  const target = compatFile(baseDir);
  const tmp = `${target}.tmp.${process.pid}.${Date.now()}`;
  writeFileSync(tmp, JSON.stringify(all, null, 2), 'utf8');
  try {
    renameSync(tmp, target);
  } catch {
    writeFileSync(target, JSON.stringify(all, null, 2), 'utf8');
    try { if (existsSync(tmp)) unlinkSync(tmp); } catch {}
  }
  return all;
}
