#!/usr/bin/env node
// Zero-dependency deterministic bundler for DreamSkin Prism v5.0 Studio UI.
// Combines src/studio-ui/{template.html,styles.css,app.mjs,icon-128.png},
// BUILTIN_DYNAMIC_THEMES, 89-item micro catalog metadata, and Liquid Glass / Micro CSS
// into a single self-contained src/studio-ui/dist/index.html.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BUILTIN_DYNAMIC_THEMES } from '../src/prism/dynamic-themes/index.mjs';
import {
  LIQUID_GLASS_CONTROL_SKINS,
  MICRO_CATALOG_89,
  MICRO_CATEGORIES,
  MICRO_SLOT_META,
  MICRO_SLOT_NAMES,
} from '../src/prism/micro/catalog.mjs';
import { buildAllMicroCss } from '../src/prism/micro/engine.mjs';
import { buildLiquidGlassCss } from '../src/theme/liquid-glass.mjs';
import { VERSION } from '../src/core/version.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const UI_DIR = join(ROOT, 'src', 'studio-ui');
const DIST_FILE = join(UI_DIR, 'dist', 'index.html');

export function buildStudioUi() {
  const template = readFileSync(join(UI_DIR, 'template.html'), 'utf8');
  const styles = readFileSync(join(UI_DIR, 'styles.css'), 'utf8');
  const appJs = readFileSync(join(UI_DIR, 'app.mjs'), 'utf8');
  const iconBuf = readFileSync(join(UI_DIR, 'icon-128.png'));
  const iconDataUri = `data:image/png;base64,${iconBuf.toString('base64')}`;

  const microCss = buildAllMicroCss();
  const liquidGlassCss = buildLiquidGlassCss({ isDark: true });
  const combinedStyles = `${styles}\n\n${liquidGlassCss}\n\n${microCss}`;

  const safeJson = (val) => JSON.stringify(val).replace(/<\/script>/gi, '<\\/script>');
  const microBundleMeta = {
    version: VERSION,
    categories: MICRO_CATEGORIES,
    slotNames: MICRO_SLOT_NAMES,
    slotMeta: MICRO_SLOT_META,
    liquidGlassControls: LIQUID_GLASS_CONTROL_SKINS,
    items: MICRO_CATALOG_89,
  };

  const inlineScript = [
    '<script>',
    `window.__PRISM_VERSION__=${safeJson(VERSION)};`,
    `window.__PRISM_ICON_URI__=${safeJson(iconDataUri)};`,
    `window.__PRISM_DYNAMIC_THEMES__=${safeJson(BUILTIN_DYNAMIC_THEMES)};`,
    `window.__PRISM_MICRO_CATALOG__=${safeJson(microBundleMeta)};`,
    appJs,
    '</script>',
  ].join('\n');

  const html = template
    .split('<!-- PRISM_ICON_DATA_URI -->').join(iconDataUri)
    .split('<!-- PRISM_INLINE_STYLE -->').join(`<style>\n${combinedStyles}\n</style>`)
    .split('<!-- PRISM_INLINE_SCRIPT -->').join(inlineScript);

  mkdirSync(dirname(DIST_FILE), { recursive: true });
  writeFileSync(DIST_FILE, html, 'utf8');
  return { distFile: DIST_FILE, bytes: Buffer.byteLength(html, 'utf8') };
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const res = buildStudioUi();
  console.log(`[build-studio-ui] wrote ${res.distFile} (${res.bytes} bytes)`);
}
