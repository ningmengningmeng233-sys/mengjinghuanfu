#!/usr/bin/env node
/**
 * Builds the zero-dependency WebGL2 Art Scene runtime bundle (`art-scene-bundle.js`)
 * combining Spanless/AgyTheme's MIT-licensed WebGL2 core (`ag-scene-gl.js`) +
 * built-in living hooks (`washi` 宣墨, `eclipse` 星空, `monolith` 印象厚涂) +
 * DreamSkin's cross-host single-instance runtime (`art-runtime-core.js`).
 *
 * Outputs:
 *   - src/prism/art-scenes/dist/art-scene-bundle.js
 *   - src/channels/dsh-plugin/lib/art-scene-bundle.js
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DEFAULT_ROOT = resolve(__dirname, '..');

export function buildArtScenesBundle({ rootDir = DEFAULT_ROOT } = {}) {
  const absRoot = resolve(rootDir);
  const artDir = join(absRoot, 'src', 'prism', 'art-scenes');
  const vendorDir = join(artDir, 'vendor');
  const outPrimary = join(artDir, 'dist', 'art-scene-bundle.js');
  const outDsh = join(absRoot, 'src', 'channels', 'dsh-plugin', 'lib', 'art-scene-bundle.js');

  const header = `/*!
 * DreamSkin Prism v5.1 — Unified WebGL2 Art Scene Bundle (宣墨 / 星空 / 印象厚涂)
 * Upstream Attribution:
 *   - Spanless / AgyTheme (MIT License, Copyright (c) 2026 Spanless)
 *     WebGL2 scene core (23-live-scene-gl.js) & washi / eclipse / monolith hooks.
 *   - Zhi Mang Xing cursive font subset embedded in washi hook (SIL Open Font License 1.1).
 * Privacy & Safety Contract: zero external runtime URLs, zero cookies/storage, 0% idle GPU when static.
 */
`;

  const agSceneGlSrc = readFileSync(join(vendorDir, 'ag-scene-gl.js'), 'utf8');
  const runtimeCoreSrc = readFileSync(join(artDir, 'art-runtime-core.js'), 'utf8');

  const hookIds = ['washi', 'eclipse', 'monolith'];
  const hookRegistrations = hookIds.map((id) => {
    const raw = readFileSync(join(vendorDir, `${id}.hook.js`), 'utf8');
    return [
      `/* ===== art-theme hook: ${id} (MIT, Spanless/AgyTheme) ===== */`,
      `if (globalThis.__PRISM_ART_RUNTIME__) {`,
      `  globalThis.__PRISM_ART_RUNTIME__.registerThemeHook(${JSON.stringify(id)}, function (ctx, agLiveScene, agBlobUrl) {`,
      raw,
      `  });`,
      `}`,
    ].join('\n');
  });

  const bundle = [
    header,
    '(function (root) {',
    '  "use strict";',
    '  var G = root || (typeof globalThis !== "undefined" ? globalThis : window);',
    '  if (!G.__AG_LIVE_SCENE_CORE__) {',
    agSceneGlSrc,
    '    if (typeof agBlobUrl === "function") G.__agPrismArtBlobUrl = agBlobUrl;',
    '  }',
    '})(typeof globalThis !== "undefined" ? globalThis : window);',
    '',
    runtimeCoreSrc,
    '',
    ...hookRegistrations,
    '',
  ].join('\n');

  // Syntax sanity check via Function constructor before writing
  new Function(bundle);

  mkdirSync(dirname(outPrimary), { recursive: true });
  mkdirSync(dirname(outDsh), { recursive: true });
  writeFileSync(outPrimary, bundle, 'utf8');
  writeFileSync(outDsh, bundle, 'utf8');

  return {
    ok: true,
    bytes: Buffer.byteLength(bundle, 'utf8'),
    hooks: hookIds,
    outputs: [outPrimary, outDsh],
  };
}

const isMain = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isMain) {
  const res = buildArtScenesBundle();
  console.log(JSON.stringify(res));
}
