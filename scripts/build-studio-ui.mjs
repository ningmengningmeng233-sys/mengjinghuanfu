#!/usr/bin/env node
// Zero-dependency deterministic bundler for DreamSkin Prism v5.0 Studio UI.
// Combines src/studio-ui/{template.html,styles.css,app.mjs,icon-128.png},
// BUILTIN_DYNAMIC_THEMES, 89-item micro catalog metadata, live interactive micro runtime
// (motion-engine + ui-moments-54 + native-spring-35), and true Liquid Glass SVG/CSS
// into a single self-contained src/studio-ui/dist/index.html.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { BUILTIN_DYNAMIC_THEMES } from '../src/prism/dynamic-themes/index.mjs';
import {
  LIQUID_GLASS_CONTROL_SKINS,
  MICRO_CATALOG_89,
  MICRO_CATEGORIES,
  MICRO_SLOT_META,
  MICRO_SLOT_NAMES,
  NATIVE_SPRING_35,
  UI_MOMENTS_CONTROLS_36,
  UI_MOMENTS_LOADERS_18,
} from '../src/prism/micro/catalog.mjs';
import { buildAllMicroCss } from '../src/prism/micro/engine.mjs';
import { buildRhineBrowserRuntimeIife, buildRhineThemeCss } from '../src/prism/rhine/rhine-theme-engine.mjs';
import { buildLiquidGlassCss, buildLiquidGlassSvgFilter } from '../src/theme/liquid-glass.mjs';
import { VERSION } from '../src/core/version.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const UI_DIR = join(ROOT, 'src', 'studio-ui');
const DIST_FILE = join(UI_DIR, 'dist', 'index.html');

function stripEsmSyntax(src) {
  return src
    .replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
    .replace(/^\s*import\s+['"][^'"]+['"];?\s*$/gm, '')
    .replace(/^\s*export\s+(?=const|let|var|function|class)/gm, '')
    .replace(/^\s*export\s*\{[\s\S]*?\};?\s*$/gm, '');
}

function buildBrowserMicroRuntimeIife(safeJson) {
  const motionSrc = readFileSync(join(ROOT, 'src', 'prism', 'optical', 'motion-engine.js'), 'utf8');
  const um54Raw = stripEsmSyntax(readFileSync(join(ROOT, 'src', 'prism', 'micro', 'ui-moments-54.mjs'), 'utf8'));
  const ns35Raw = stripEsmSyntax(readFileSync(join(ROOT, 'src', 'prism', 'micro', 'native-spring-35.mjs'), 'utf8'));

  const bundle = `(function initPrismMicroRuntime() {
  'use strict';
  try {
    ${motionSrc}
  } catch (e) {}
  var UI_MOMENTS_CONTROLS_36 = ${safeJson(UI_MOMENTS_CONTROLS_36)};
  var UI_MOMENTS_LOADERS_18 = ${safeJson(UI_MOMENTS_LOADERS_18)};
  var NATIVE_SPRING_35 = ${safeJson(NATIVE_SPRING_35)};
  var __umExports = (function () {
    ${um54Raw}
    return {
      LOADER_PARTS_MAP: LOADER_PARTS_MAP,
      createUiMomentInstance: createUiMomentInstance
    };
  })();
  var __rbExports = (function () {
    ${ns35Raw}
    return {
      createNativeSpringInstance: createNativeSpringInstance
    };
  })();
  window.__PRISM_MICRO_RUNTIME__ = {
    LOADER_PARTS_MAP: __umExports.LOADER_PARTS_MAP,
    createInstance: function (item, container, opts) {
      if (!item) return null;
      if (item.source === 'ui-moments') {
        return __umExports.createUiMomentInstance(item.id, container, opts);
      }
      return __rbExports.createNativeSpringInstance(item.id, container, opts);
    }
  };
})();`;

  // Fail-fast syntax check during build
  new vm.Script(bundle, { filename: 'prism-micro-runtime.iife.js' });
  return bundle;
}

function buildBrowserConfigPatchIife() {
  const patchSrc = stripEsmSyntax(readFileSync(join(ROOT, 'src', 'prism', 'shared', 'config-patch.mjs'), 'utf8'));
  const bundle = `(function initPrismConfigPatch() {
  'use strict';
  ${patchSrc}
  window.__PRISM_CONFIG_PATCH__ = {
    APP_ENTRY_META_KEYS: APP_ENTRY_META_KEYS,
    NESTED_CONFIG_GROUPS: NESTED_CONFIG_GROUPS,
    RHINE_APPEARANCE_SYNC_KEYS: RHINE_APPEARANCE_SYNC_KEYS,
    APPEARANCE_SYNC_FIELDS: APPEARANCE_SYNC_FIELDS,
    cloneJsonSafe: cloneJsonSafe,
    mergeConfigPatch: mergeConfigPatch,
    stripEntryMetaKeys: stripEntryMetaKeys,
    applyAppEntryPatch: applyAppEntryPatch,
    resolveMergedAppConfig: resolveMergedAppConfig,
    resolveExplicitRhineEnabled: resolveExplicitRhineEnabled,
    buildAppearanceSyncPatch: buildAppearanceSyncPatch,
    formatApplyFeedback: formatApplyFeedback
  };
})();`;
  new vm.Script(bundle, { filename: 'prism-config-patch.iife.js' });
  return bundle;
}

export function buildStudioUi() {
  const template = readFileSync(join(UI_DIR, 'template.html'), 'utf8');
  const styles = readFileSync(join(UI_DIR, 'styles.css'), 'utf8');
  const appJs = readFileSync(join(UI_DIR, 'app.mjs'), 'utf8');
  const iconBuf = readFileSync(join(UI_DIR, 'icon-128.png'));
  const iconDataUri = `data:image/png;base64,${iconBuf.toString('base64')}`;

  const microCss = buildAllMicroCss();
  const rhineCss = buildRhineThemeCss();
  const liquidGlassCss = buildLiquidGlassCss({ isDark: true });
  const liquidGlassSvg = buildLiquidGlassSvgFilter({
    filterId: 'prism-liquid-glass-filter',
    bend: 0.45,
    depth: 0.35,
    dispersion: 0.35,
    zoom: 1.0,
  });
  const combinedStyles = `${styles}\n\n${liquidGlassCss}\n\n${microCss}\n\n${rhineCss}`;

  const safeJson = (val) => JSON.stringify(val).replace(/<\/script>/gi, '<\\/script>');
  const microRuntimeIife = buildBrowserMicroRuntimeIife(safeJson);
  const configPatchIife = buildBrowserConfigPatchIife();
  const rhineRuntimeIife = buildRhineBrowserRuntimeIife({ embedCss: false });
  new vm.Script(rhineRuntimeIife, { filename: 'prism-rhine-runtime.iife.js' });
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
    configPatchIife,
    microRuntimeIife,
    rhineRuntimeIife,
    appJs,
    '</script>',
  ].join('\n');

  const html = template
    .split('<!-- PRISM_ICON_DATA_URI -->').join(iconDataUri)
    .split('<!-- PRISM_LIQUID_GLASS_SVG -->').join(liquidGlassSvg)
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
