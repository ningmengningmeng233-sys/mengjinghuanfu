#!/usr/bin/env node
// Build checksum manifest.json for safe v5.0.0 hot-update & integrity verification.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { VERSION } from '../src/core/version.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DEFAULT_ROOT = resolve(__dirname, '..');

const RUNTIME_ENTRIES = [
  'plugin.json',
  'package.json',
  'LICENSE',
  'README.md',
  'THIRD-PARTY-NOTICES.md',
  'assets',
  'sidecars',
  'skills',
  'src',
];

function walkFiles(baseRoot, absPath, out) {
  if (!existsSync(absPath)) return;
  const st = statSync(absPath);
  if (st.isFile()) {
    const rel = relative(baseRoot, absPath).replace(/\\/g, '/');
    const buf = readFileSync(absPath);
    out.push({
      path: rel,
      size: buf.length,
      sha256: createHash('sha256').update(buf).digest('hex'),
    });
    return;
  }
  if (st.isDirectory()) {
    for (const name of readdirSync(absPath).sort()) {
      if (name === '.git' || name === 'node_modules' || name === 'core.prev' || name === 'core.next') continue;
      walkFiles(baseRoot, join(absPath, name), out);
    }
  }
}

export function buildManifest({ rootDir = DEFAULT_ROOT, outPath = '' } = {}) {
  const absRoot = resolve(rootDir);
  const files = [];
  for (const entry of RUNTIME_ENTRIES) {
    walkFiles(absRoot, join(absRoot, entry), files);
  }
  const manifest = {
    schema: 'dreamskin-prism-manifest/v5',
    version: VERSION,
    generatedAt: new Date().toISOString(),
    fileCount: files.length,
    files,
  };
  const target = outPath ? resolve(outPath) : join(absRoot, 'manifest.json');
  writeFileSync(target, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  return { outPath: target, manifest };
}

const isMain = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isMain) {
  const args = process.argv.slice(2);
  const outIdx = args.indexOf('--out');
  const outPath = outIdx >= 0 ? args[outIdx + 1] : '';
  const res = buildManifest({ outPath });
  console.log(JSON.stringify({ ok: true, version: res.manifest.version, fileCount: res.manifest.fileCount, outPath: res.outPath }));
}
