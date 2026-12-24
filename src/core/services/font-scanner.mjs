/**
 * @file src/core/services/font-scanner.mjs
 * @description Milestone 3 — 系统/用户三区字体扫描后端（SFNT name + post 表零依赖解析）
 *
 * 路由：
 *  - GET /api/fonts (?refresh=1&zone=all|sans|mono)
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { existsSync } from 'node:fs';

const FONT_EXTS = new Set(['.ttf', '.otf', '.ttc', '.otc']);

const ICON_OR_SYMBOL_BLACKLIST = [
  'codicon',
  'lucide',
  'material icons',
  'material symbols',
  'seti',
  'fontawesome',
  'font awesome',
  'wingdings',
  'webdings',
  'symbol',
  'marlett',
  'holomdl2',
  'segoe mdl2',
  'segoe fluent icons',
  'emoji',
];

const MONO_HINTS = ['mono', 'code', 'console', 'consolas', 'courier', 'hack', 'iosevka', 'fira', 'jetbrains', 'cascadia', 'sarasa', 'menlo', 'monaco'];

function isBlacklistedFontName(name) {
  const lower = String(name || '').toLowerCase();
  return ICON_OR_SYMBOL_BLACKLIST.some((kw) => lower.includes(kw));
}

function classifyFontStyle(name, isFixedPitch) {
  if (isFixedPitch) return 'mono';
  const lower = String(name || '').toLowerCase();
  if (MONO_HINTS.some((kw) => lower.includes(kw))) return 'mono';
  return 'sans';
}

function decodeUtf16Be(buf) {
  let out = '';
  for (let i = 0; i + 1 < buf.length; i += 2) {
    const code = (buf[i] << 8) | buf[i + 1];
    if (code === 0) break;
    out += String.fromCharCode(code);
  }
  return out;
}

/**
 * 从单个 SFNT 表偏移处解析字体家族名与等宽标志（纯 Buffer 解析，零第三方库）
 */
export function parseSfntFaceAtOffset(buf, tableStart = 0) {
  if (!Buffer.isBuffer(buf) || tableStart + 12 > buf.length) return null;
  const numTables = buf.readUInt16BE(tableStart + 4);
  if (numTables <= 0 || numTables > 128 || tableStart + 12 + numTables * 16 > buf.length) return null;

  let nameOff = 0;
  let nameLen = 0;
  let postOff = 0;
  let postLen = 0;

  for (let i = 0; i < numTables; i += 1) {
    const rec = tableStart + 12 + i * 16;
    const tag = buf.toString('ascii', rec, rec + 4);
    const offset = buf.readUInt32BE(rec + 8);
    const length = buf.readUInt32BE(rec + 12);
    if (tag === 'name') {
      nameOff = offset;
      nameLen = length;
    } else if (tag === 'post') {
      postOff = offset;
      postLen = length;
    }
  }

  let isFixedPitch = false;
  if (postOff > 0 && postLen >= 16 && postOff + 16 <= buf.length) {
    isFixedPitch = buf.readUInt32BE(postOff + 12) !== 0;
  }

  if (nameOff <= 0 || nameLen < 6 || nameOff + nameLen > buf.length) return null;
  const count = buf.readUInt16BE(nameOff + 2);
  const strStorageOff = nameOff + buf.readUInt16BE(nameOff + 4);
  if (strStorageOff > buf.length) return null;

  let preferredFamily = '';
  let legacyFamily = '';

  const maxRecords = Math.min(count, 256);
  for (let i = 0; i < maxRecords; i += 1) {
    const r = nameOff + 6 + i * 12;
    if (r + 12 > buf.length) break;
    const platformId = buf.readUInt16BE(r);
    const nameId = buf.readUInt16BE(r + 6);
    if (nameId !== 1 && nameId !== 16) continue;
    const strLen = buf.readUInt16BE(r + 8);
    const strOff = buf.readUInt16BE(r + 10);
    const absOff = strStorageOff + strOff;
    if (strLen <= 0 || absOff + strLen > buf.length) continue;
    const slice = buf.subarray(absOff, absOff + strLen);
    const decoded =
      platformId === 3 || platformId === 0
        ? decodeUtf16Be(slice).trim()
        : slice.toString('latin1').replace(/\0/g, '').trim();
    if (!decoded) continue;
    if (nameId === 16 && !preferredFamily) preferredFamily = decoded;
    if (nameId === 1 && !legacyFamily) legacyFamily = decoded;
  }

  const family = preferredFamily || legacyFamily;
  if (!family) return null;
  return { family, isFixedPitch };
}

/**
 * 解析 TTF / OTF / TTC / OTC 字体文件家族元数据
 */
export function parseFontFileBuffer(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 12) return [];
  const tag = buf.toString('ascii', 0, 4);
  const faces = [];

  if (tag === 'ttcf') {
    if (buf.length < 16) return [];
    const numFonts = Math.min(buf.readUInt32BE(8), 64);
    for (let i = 0; i < numFonts; i += 1) {
      const ptr = 12 + i * 4;
      if (ptr + 4 > buf.length) break;
      const offset = buf.readUInt32BE(ptr);
      const parsed = parseSfntFaceAtOffset(buf, offset);
      if (parsed) faces.push(parsed);
    }
  } else {
    const parsed = parseSfntFaceAtOffset(buf, 0);
    if (parsed) faces.push(parsed);
  }
  return faces;
}

export function getDefaultFontScanDirs(platform = process.platform, env = process.env, homeDir = os.homedir()) {
  if (platform === 'win32') {
    const winDir = env.WINDIR || 'C:\\Windows';
    const localApp = env.LOCALAPPDATA || path.join(homeDir, 'AppData', 'Local');
    return [
      path.join(winDir, 'Fonts'),
      path.join(localApp, 'Microsoft', 'Windows', 'Fonts'),
    ];
  }
  if (platform === 'darwin') {
    return [
      '/System/Library/Fonts',
      '/Library/Fonts',
      path.join(homeDir, 'Library', 'Fonts'),
    ];
  }
  return [
    '/usr/share/fonts',
    '/usr/local/share/fonts',
    path.join(homeDir, '.local', 'share', 'fonts'),
  ];
}

async function walkFontFiles(dir, maxDepth = 3, maxFiles = 2500, out = []) {
  if (maxDepth < 0 || out.length >= maxFiles || !existsSync(dir)) return out;
  let entries = [];
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const entry of entries) {
    if (out.length >= maxFiles) break;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await walkFontFiles(full, maxDepth - 1, maxFiles, out);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (FONT_EXTS.has(ext)) out.push(full);
    }
  }
  return out;
}

/**
 * 扫描字体目录并返回去重分类的字体列表
 */
export async function scanSystemFonts({ dirs = getDefaultFontScanDirs(), maxFiles = 2000 } = {}) {
  const byFamily = new Map();
  const files = [];
  for (const dir of dirs) {
    if (files.length >= maxFiles) break;
    await walkFontFiles(dir, 3, maxFiles, files);
  }

  async function readAndParseFont(filePath) {
    try {
      const fh = await fs.open(filePath, 'r');
      let buf;
      try {
        const stat = await fh.stat();
        const fastSize = Math.min(stat.size, 128 * 1024);
        buf = Buffer.allocUnsafe(fastSize);
        const { bytesRead } = await fh.read(buf, 0, fastSize, 0);
        if (bytesRead < fastSize) buf = buf.subarray(0, bytesRead);
        let faces = parseFontFileBuffer(buf);
        if (!faces.length && stat.size > fastSize) {
          const fullSize = Math.min(stat.size, 512 * 1024);
          const buf2 = Buffer.allocUnsafe(fullSize);
          const r2 = await fh.read(buf2, 0, fullSize, 0);
          faces = parseFontFileBuffer(r2.bytesRead < fullSize ? buf2.subarray(0, r2.bytesRead) : buf2);
        }
        return { filePath, faces };
      } finally {
        await fh.close();
      }
    } catch {
      return { filePath, faces: [] };
    }
  }

  const CONCURRENCY = 16;
  for (let i = 0; i < files.length; i += CONCURRENCY) {
    const batch = files.slice(i, i + CONCURRENCY);
    const parsedBatch = await Promise.all(batch.map(readAndParseFont));
    for (const { filePath, faces } of parsedBatch) {
      for (const face of faces) {
        if (!face.family || isBlacklistedFontName(face.family)) continue;
        const category = classifyFontStyle(face.family, face.isFixedPitch);
        const key = face.family.toLowerCase();
        if (!byFamily.has(key)) {
          byFamily.set(key, {
            family: face.family,
            category,
            isFixedPitch: face.isFixedPitch,
            sourceFile: path.basename(filePath),
          });
        }
      }
    }
  }

  const fonts = Array.from(byFamily.values()).sort((a, b) => a.family.localeCompare(b.family));
  return {
    total: fonts.length,
    sans: fonts.filter((f) => f.category === 'sans'),
    mono: fonts.filter((f) => f.category === 'mono'),
    fonts,
    scannedAt: new Date().toISOString(),
  };
}

export function createFontScannerService({ dirs } = {}) {
  let cache = null;
  let pending = null;

  async function getFonts({ refresh = false } = {}) {
    if (!refresh && cache) return cache;
    if (!pending) {
      pending = scanSystemFonts({ dirs })
        .then((res) => {
          cache = res;
          return res;
        })
        .finally(() => {
          pending = null;
        });
    }
    return pending;
  }

  return { getFonts };
}

export function registerRoutes(ctx) {
  const scanner = createFontScannerService();

  ctx.addRoute('GET', '/api/fonts', async (_req, _res, { url, sendJson }) => {
    const refresh = url.searchParams.get('refresh') === '1';
    const zone = url.searchParams.get('zone') || 'all';
    const data = await scanner.getFonts({ refresh });
    if (zone === 'mono') {
      return sendJson(200, { ok: true, zone: 'mono', total: data.mono.length, fonts: data.mono, scannedAt: data.scannedAt });
    }
    if (zone === 'sans') {
      return sendJson(200, { ok: true, zone: 'sans', total: data.sans.length, fonts: data.sans, scannedAt: data.scannedAt });
    }
    return sendJson(200, { ok: true, zone: 'all', ...data });
  });
}
