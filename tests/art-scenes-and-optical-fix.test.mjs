// Tests for:
// 1) Obsidian Optical Antigravity compiled.adapterCss fix
// 2) WebGL2 Art Scenes (washi/eclipse/monolith) bundle integrity, security redlines & external theme validator
// 3) Sparse artScene config patch, explicit enabled=false & cross-app appearance sync
// 4) Latency Waterfall metrics (TTFT vs gen, session/step cache hit, 75% high context alert)
// 5) 3,800+ merged Antigravity 2.39.0 Chinese i18n dictionary & attribution/skill files
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import vm from 'node:vm';

import { appRuntimeById } from '../src/core/app-runtime.mjs';
import { compileAdapterPrismCss } from '../src/theme/prism-bridge.mjs';
import {
  DEFAULT_ART_SCENE,
  DEFAULT_CONFIG,
  applyAppEntryPatch,
  applySkinModePreset,
  buildAppearanceSyncPatch,
  resolveExplicitArtSceneEnabled,
  resolveSkinComposition,
  sanitizeArtSceneConfig,
} from '../src/prism/shared/schema.mjs';
import {
  ART_BUNDLE_DIST_PATH,
  BUILTIN_ART_THEMES,
  buildArtSceneThemeCss,
  listAllArtThemes,
  loadUserArtThemes,
  resolveArtTheme,
  validateExternalThemeDir,
} from '../src/prism/art-scenes/catalog.mjs';
import { aggregateUsage, computeLatencyWaterfall } from '../src/analytics/usage-aggregator.mjs';

const ROOT = process.cwd();

test('Obsidian Optical fix: multi-app-guardian passes compiled adapterCss (not raw extraCss) for Antigravity & all hosts', () => {
  const src = readFileSync(join(ROOT, 'src', 'core', 'multi-app-guardian.mjs'), 'utf8');
  assert.doesNotMatch(src, /adapterCss:\s*profile\.extraCss/, 'multi-app-guardian must not discard compiled adapterCss');
  assert.match(src, /adapterCss:\s*agCompiled\.adapterCss/);
  assert.match(src, /adapterCss:\s*compiled\.adapterCss/);

  const ag = appRuntimeById('antigravity');
  const opticalCfg = applySkinModePreset(DEFAULT_CONFIG, 'optical');
  const comp = resolveSkinComposition(opticalCfg, { appId: 'antigravity', hasWallpaper: false });
  const compiled = compileAdapterPrismCss({
    appId: 'antigravity',
    partsMap: ag.partsMap,
    extraCss: ag.extraCss,
    mode: 'full',
    composition: comp,
    colorScheme: opticalCfg.colorScheme,
    isDark: true,
  });
  assert.equal(compiled.skinMode, 'optical');
  assert.ok(compiled.adapterCss.length > 3000, 'Antigravity optical compiled CSS must include full adapter bridge rules');
  assert.match(compiled.adapterCss, /data-prism-skin-mode="optical"/);
  assert.match(compiled.adapterCss, /data-prism-optical-facet="on"/);
});

test('WebGL2 Art Scenes bundle exists, matches DSH copy byte-for-byte, and enforces zero external URL / zero storage / zero transition:all redlines', () => {
  const dshBundlePath = join(ROOT, 'src', 'channels', 'dsh-plugin', 'lib', 'art-scene-bundle.js');
  assert.ok(existsSync(ART_BUNDLE_DIST_PATH), 'primary art-scene-bundle.js must exist');
  assert.ok(existsSync(dshBundlePath), 'DSH art-scene-bundle.js copy must exist');

  const primaryBuf = readFileSync(ART_BUNDLE_DIST_PATH);
  const dshBuf = readFileSync(dshBundlePath);
  const h1 = createHash('sha256').update(primaryBuf).digest('hex');
  const h2 = createHash('sha256').update(dshBuf).digest('hex');
  assert.equal(h1, h2, 'primary and DSH art-scene-bundle.js must be byte-identical');

  const text = primaryBuf.toString('utf8');
  // Syntax check
  new Function(text);
  // Strip comments before checking runtime URLs/storage
  const codeOnly = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
  assert.doesNotMatch(codeOnly, /https?:\/\//i, 'art-scene-bundle must contain zero external HTTP/HTTPS URLs');
  assert.doesNotMatch(codeOnly, /\b(localStorage|sessionStorage|indexedDB|document\.cookie)\b/, 'art-scene-bundle must not touch host storage or cookies');
  assert.doesNotMatch(codeOnly, /transition\s*:\s*all\b/i, 'art-scene-bundle must not use transition: all');
  assert.equal(BUILTIN_ART_THEMES.length, 4);
  assert.deepEqual(BUILTIN_ART_THEMES.map((t) => t.id), ['washi', 'eclipse', 'monolith', 'vangogh']);
  const builtinList = listAllArtThemes();
  assert.equal(builtinList.themes.length, 4);
  assert.ok(builtinList.themes.every((t) => !t.hookSource), 'listAllArtThemes() must not inline 1.9MB hookSource');
  assert.ok(JSON.stringify(builtinList).length < 30000, 'listAllArtThemes() payload must stay lightweight (<30KB)');
  const resolvedVangogh = resolveArtTheme('vangogh');
  assert.ok(resolvedVangogh && typeof resolvedVangogh.hookSource === 'string' && resolvedVangogh.hookSource.length > 1000000, 'resolveArtTheme("vangogh").hookSource must lazily load on demand');
});

test('External user art theme validator accepts safe packs and strictly rejects unsafe CSS, external URLs, storage access, oversize & symlinks', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-art-ext-'));
  try {
    // 1. Valid external custom theme
    const okDir = join(tmp, 'mist-jade');
    mkdirSync(okDir, { recursive: true });
    writeFileSync(join(okDir, 'theme.json'), JSON.stringify({
      id: 'mist-jade',
      name: '烟雨青瓷',
      subtitle: '青灰宣雾',
      stageFallback: { light: '#f4f8f7', dark: '#0d1413' },
    }), 'utf8');
    writeFileSync(join(okDir, 'palette.json'), JSON.stringify({
      light: { bg: '#F4F8F7', shell: '#E5EEEC', accent: '#1E6F64' },
      dark: { bg: '#111A18', shell: '#0B1110', accent: '#5AC2B0' },
    }), 'utf8');
    writeFileSync(join(okDir, 'base.css'), '.ds-custom-accent { color: var(--ds-art-accent); }\n', 'utf8');
    writeFileSync(join(okDir, 'hook.js'), 'return agLiveScene(ctx, { id: "mist-jade", fragment: function () { return "void main(){ o = vec4(0.1,0.2,0.2,1.0); }"; } });', 'utf8');

    const okRes = validateExternalThemeDir(okDir, 'mist-jade');
    assert.equal(okRes.ok, true);
    assert.equal(okRes.theme.name, '烟雨青瓷');
    assert.equal(okRes.theme.hasLiveShader, true);
    const compiledCss = buildArtSceneThemeCss(okRes.theme, false, { chatBackdrop: 'edge' });
    assert.match(compiledCss, /data-prism-art-scene="mist-jade"/);
    assert.match(compiledCss, /--ds-art-accent:\s*#1E6F64/);

    // 2. Rejects @import / external URL in base.css
    const badCssDir = join(tmp, 'bad-css');
    mkdirSync(badCssDir, { recursive: true });
    writeFileSync(join(badCssDir, 'theme.json'), JSON.stringify({ id: 'bad-css', name: 'Bad' }), 'utf8');
    writeFileSync(join(badCssDir, 'base.css'), '@import url("https://evil.example/a.css");', 'utf8');
    const badCssRes = validateExternalThemeDir(badCssDir, 'bad-css');
    assert.equal(badCssRes.ok, false);
    assert.match(badCssRes.error, /css-import|external/i);

    // 3. Rejects :has() in base.css
    const badHasDir = join(tmp, 'bad-has');
    mkdirSync(badHasDir, { recursive: true });
    writeFileSync(join(badHasDir, 'theme.json'), JSON.stringify({ id: 'bad-has', name: 'Has' }), 'utf8');
    writeFileSync(join(badHasDir, 'base.css'), 'div:has(> span) { color: red; }', 'utf8');
    assert.equal(validateExternalThemeDir(badHasDir, 'bad-has').ok, false);

    // 4. Rejects localStorage & https:// in hook.js
    const badHookDir = join(tmp, 'bad-hook');
    mkdirSync(badHookDir, { recursive: true });
    writeFileSync(join(badHookDir, 'theme.json'), JSON.stringify({ id: 'bad-hook', name: 'Hook' }), 'utf8');
    writeFileSync(join(badHookDir, 'hook.js'), 'localStorage.setItem("x", "1");', 'utf8');
    assert.equal(validateExternalThemeDir(badHookDir, 'bad-hook').ok, false);

    // 5. Rejects > 2MB file
    const bigDir = join(tmp, 'too-big');
    mkdirSync(bigDir, { recursive: true });
    writeFileSync(join(bigDir, 'theme.json'), JSON.stringify({ id: 'too-big', name: 'Big' }), 'utf8');
    writeFileSync(join(bigDir, 'base.css'), '/* ' + 'a'.repeat(2 * 1024 * 1024 + 64) + ' */', 'utf8');
    assert.equal(validateExternalThemeDir(bigDir, 'too-big').ok, false);

    // 6. Rejects symlink directory (skip gracefully only if OS denies symlink privilege)
    const linkDir = join(tmp, 'sym-theme');
    let symlinkCreated = false;
    try {
      symlinkSync(okDir, linkDir, 'junction');
      symlinkCreated = true;
    } catch {}
    if (symlinkCreated) {
      assert.equal(validateExternalThemeDir(linkDir, 'sym-theme').ok, false);
    }

    // 7. loadUserArtThemes & listAllArtThemes isolate bad packs without breaking valid ones
    const scan = loadUserArtThemes(tmp);
    assert.equal(scan.themes.length, 1);
    assert.equal(scan.themes[0].id, 'mist-jade');
    assert.ok(scan.errors.length >= 4);
    const all = listAllArtThemes(tmp);
    assert.equal(all.themes.length, 5); // 4 builtin + 1 valid custom
    assert.ok(all.themes.filter((t) => t.builtin).every((t) => !t.hookSource), 'builtin themes in listAllArtThemes() must not inline hookSource');
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('Sparse artScene config merge, explicit enabled=false, and cross-app sync preserve untouched siblings', () => {
  let entry = applyAppEntryPatch(null, {
    skinMode: 'art-canvas',
    artScene: { enabled: true, themeId: 'eclipse', chatBackdrop: 'immersed', dynamic: false, quality: 'ultra' },
  });
  // Update only chatBackdrop -> themeId, dynamic, quality must remain untouched
  entry = applyAppEntryPatch(entry, { artScene: { chatBackdrop: 'blur' } });
  assert.equal(entry.overrides.artScene.themeId, 'eclipse');
  assert.equal(entry.overrides.artScene.chatBackdrop, 'blur');
  assert.equal(entry.overrides.artScene.dynamic, false);
  assert.equal(entry.overrides.artScene.quality, 'ultra');

  // Explicit enabled=false honored even when skinMode === 'art-canvas'
  assert.equal(resolveExplicitArtSceneEnabled({ skinMode: 'art-canvas', artScene: { enabled: false } }), false);
  assert.equal(resolveExplicitArtSceneEnabled({ skinMode: 'art-canvas', artScene: {} }), true);

  // Sanitizer clamps & rejects invalid theme IDs
  const clean = sanitizeArtSceneConfig({ themeId: '../evil', chatBackdrop: 'bogus', veilOpacity: 5 }, DEFAULT_ART_SCENE);
  assert.equal(clean.themeId, 'washi');
  assert.equal(clean.chatBackdrop, 'edge');
  assert.equal(clean.veilOpacity, 0.96);

  // Cross-app sync copies artScene appearance cleanly
  const syncSnap = buildAppearanceSyncPatch({
    skinMode: 'art-canvas',
    artScene: { enabled: true, themeId: 'monolith', chatBackdrop: 'edge', dynamic: true, quality: 'high' },
  });
  assert.equal(syncSnap.skinMode, 'art-canvas');
  assert.equal(syncSnap.artScene.themeId, 'monolith');
  assert.equal(syncSnap.artScene.enabled, true);
});

test('Latency Waterfall computes TTFT vs generation, P95, session/step cache hit & 75% high-context count', () => {
  const sampleReqs = [
    { cid: 'a1', date: '2026-12-15', model: 'claude-sonnet-4-5', family: 'claude', inTok: 40000, cacheRead: 120000, cacheWrite: 0, outTok: 900, totDur: 6.0, ttft: 1.5, stream: 4.5, speedTps: 200 },
    { cid: 'a2', date: '2026-12-15', model: 'gemini-2.5-pro', family: 'gemini', inTok: 10000, cacheRead: 30000, cacheWrite: 0, outTok: 400, totDur: 2.0, ttft: 0.5, stream: 1.5, speedTps: 266.7 },
  ];
  const agg = aggregateUsage({ recentRequests: sampleReqs });
  const wf = agg.latencyWaterfall;
  assert.equal(wf.count, 2);
  assert.equal(wf.avgTtftSec, 1);
  assert.equal(wf.avgGenSec, 3);
  assert.equal(wf.p95TotalSec, 6);
  assert.equal(wf.sessionCacheHitPct, 75);
  assert.equal(wf.avgStepCacheHitPct, 75);
  assert.equal(wf.highContextSteps, 1, '160k / 200k = 80% on Claude must trigger >=75% highContext alert');
  assert.equal(wf.steps[0].highContext, true);
  assert.equal(wf.steps[1].highContext, false);
  assert.equal(computeLatencyWaterfall([]).count, 0);
});

test('Merged i18n dictionary has >= 3,800 entries and skill/attribution docs are complete', () => {
  const src = readFileSync(join(ROOT, 'src', 'prism', 'efficiency', 'i18n-engine.js'), 'utf8');
  const sb = { window: {}, globalThis: {}, document: null, console, module: { exports: {} } };
  sb.window = sb;
  sb.globalThis = sb;
  vm.runInNewContext(src, sb);
  const mod = sb.module.exports && sb.module.exports.BUILTIN_DICT ? sb.module.exports : null;
  const count = mod ? Object.keys(mod.BUILTIN_DICT).length : 0;
  assert.ok(count >= 3800, `Expected >= 3800 merged Chinese UI translations, got ${count}`);

  const skillGuide = readFileSync(join(ROOT, 'skills', 'dreamskin-prism', 'theme-authoring.md'), 'utf8');
  assert.match(skillGuide, /theme\.json/);
  assert.match(skillGuide, /palette\.json/);
  assert.match(skillGuide, /hook\.js/);

  const notices = readFileSync(join(ROOT, 'THIRD-PARTY-NOTICES.md'), 'utf8');
  assert.match(notices, /Spanless\/AgyTheme/);
  assert.match(notices, /SIL Open Font License 1\.1/);
});

test('Optical suite wires animated-icons & Smoked Obsidian CSS, and ch4-5 wires 4,169-entry i18n with clean restore', () => {
  const optSrc = readFileSync(join(ROOT, 'src', 'prism', 'optical', 'optical-suite.js'), 'utf8');
  assert.match(optSrc, /createHostIconController/);
  assert.match(optSrc, /iconsMounted/);
  assert.match(optSrc, /\[data-testid="user-message-bubble"\]/);
  assert.match(optSrc, /overlay-scrollbar-thumb/);
  assert.match(optSrc, /padding-bottom:\s*76px/);
  assert.doesNotMatch(optSrc, /transition\s*:\s*all\b/i, 'optical-suite must never use transition: all');

  const ch45Src = readFileSync(join(ROOT, 'src', 'prism', 'host', 'channels', 'ch4-5-i18n-thought.js'), 'utf8');
  assert.match(ch45Src, /__dsI18nEngine/);
  assert.match(ch45Src, /restoreAll/);
  assert.match(ch45Src, /\[data-testid="agent-response"\]/);

  const wjSrc = readFileSync(join(ROOT, 'src', 'prism', 'host', 'wallpaper-inject.js'), 'utf8');
  assert.match(wjSrc, /syncEfficiencyModules/);
  assert.match(wjSrc, /destroyEfficiencyModules/);
  assert.match(wjSrc, /__PRISM_DAEMON_API__/);
});

test('Optical suite enforces strict mode boundary: tears down Obsidian CSS/attrs on non-optical modes and restores on optical', () => {
  const bundle = readFileSync(join(ROOT, 'src', 'prism', 'optical', 'optical-bundle.js'), 'utf8');
  const rootAttrs = new Map();
  const head = [];
  const body = [];

  function makeEl(tag) {
    const a = new Map();
    const cls = new Set();
    const el = {
      tagName: String(tag || 'div').toUpperCase(),
      id: '', className: '', textContent: '', value: '',
      clientWidth: 1280, clientHeight: 800,
      style: { cssText: '', setProperty: () => {}, removeProperty: () => {} },
      classList: {
        contains: (c) => cls.has(c),
        add: (c) => cls.add(c),
        remove: (c) => cls.delete(c),
      },
      children: [], parentNode: null, isConnected: true,
      get firstChild() { return el.children[0] || null; },
      setAttribute: (k, v) => a.set(k, String(v)),
      getAttribute: (k) => a.get(k) ?? null,
      hasAttribute: (k) => a.has(k),
      removeAttribute: (k) => a.delete(k),
      appendChild(c) { c.parentNode = el; el.children.push(c); return c; },
      insertBefore(c) { c.parentNode = el; el.children.unshift(c); return c; },
      removeChild(c) { const i = el.children.indexOf(c); if (i >= 0) el.children.splice(i, 1); c.parentNode = null; },
      remove() { if (el.parentNode && el.parentNode.removeChild) el.parentNode.removeChild(el); },
      querySelector: () => null, querySelectorAll: () => [],
      addEventListener: () => {}, removeEventListener: () => {},
      getBoundingClientRect: () => ({ left: 0, top: 0, width: 600, height: 120 }),
      getContext: () => null,
    };
    return el;
  }

  const htmlEl = {
    classList: { contains: () => false, add: () => {}, remove: () => {} },
    setAttribute: (k, v) => rootAttrs.set(k, String(v)),
    getAttribute: (k) => rootAttrs.get(k) ?? null,
    hasAttribute: (k) => rootAttrs.has(k),
    removeAttribute: (k) => rootAttrs.delete(k),
    get attributes() { return [...rootAttrs.keys()].map((name) => ({ name })); },
  };

  const bodyAttrs = new Map();
  const doc = {
    documentElement: htmlEl,
    hidden: false,
    head: {
      appendChild(c) { c.parentNode = doc.head; head.push(c); return c; },
      removeChild(c) { const i = head.indexOf(c); if (i >= 0) head.splice(i, 1); c.parentNode = null; },
    },
    body: {
      clientWidth: 1280, clientHeight: 800, isConnected: true,
      get firstChild() { return body[0] || null; },
      setAttribute: (k, v) => bodyAttrs.set(k, String(v)),
      getAttribute: (k) => bodyAttrs.get(k) ?? null,
      hasAttribute: (k) => bodyAttrs.has(k),
      removeAttribute: (k) => bodyAttrs.delete(k),
      addEventListener: () => {}, removeEventListener: () => {},
      appendChild(c) { c.parentNode = doc.body; body.push(c); return c; },
      removeChild(c) { const i = body.indexOf(c); if (i >= 0) body.splice(i, 1); c.parentNode = null; },
      insertBefore(c) { c.parentNode = doc.body; body.unshift(c); return c; },
    },
    createElement: makeEl,
    getElementById: (id) => [...head, ...body].find((e) => e.id === id) || null,
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener: () => {},
    removeEventListener: () => {},
  };

  const win = {
    document: doc, innerWidth: 1280, innerHeight: 800, devicePixelRatio: 1,
    performance: { now: () => Date.now() },
    addEventListener: () => {}, removeEventListener: () => {},
    setTimeout: () => 1, clearTimeout: () => {}, setInterval: () => 1, clearInterval: () => {},
    requestAnimationFrame: () => 1, cancelAnimationFrame: () => {},
    Math, Date, Number, String, Array, Object, Map, Set, WeakMap, WeakSet, Promise, Error, RegExp, JSON, console,
  };
  win.window = win; win.globalThis = win;
  vm.runInNewContext(bundle, win, { filename: 'optical-bundle.js' });
  const opt = win.__dreamSkinOptical;
  assert.ok(opt, '__dreamSkinOptical must exist');

  opt.apply({
    skinEnabled: true,
    config: { skinMode: 'optical', themeMode: 'dark', colorScheme: 'prism-default', motionTier: 'ultra' },
    composition: { skinMode: 'optical', effectiveModules: { opticalPalette: true, opticalFacet: true, rippleField: true, microMotion: true, pixelCompanion: true } },
  });
  assert.equal(rootAttrs.get('data-ag-cs-style'), '1');
  assert.equal(rootAttrs.get('data-ag-cs-palette'), 'obsidian');
  assert.ok(doc.getElementById('dreamskin-optical-suite-css'));
  assert.equal(opt.status().obsidianStyleMounted, true);

  for (const mode of ['codex-minimal', 'rhine-lab', 'art-canvas', 'wallpaper']) {
    opt.apply({
      skinEnabled: true,
      config: { skinMode: mode, themeMode: 'dark', motionTier: mode === 'rhine-lab' || mode === 'art-canvas' ? 'ultra' : 'off' },
      composition: { skinMode: mode, effectiveModules: { opticalPalette: true, opticalFacet: false, rippleField: false, microMotion: mode === 'rhine-lab' || mode === 'art-canvas', pixelCompanion: false } },
    });
    const remainingAgAttrs = [...rootAttrs.keys()].filter((k) => k.startsWith('data-ag-cs-'));
    assert.deepEqual(remainingAgAttrs, [], `${mode} must have zero data-ag-cs-* attrs`);
    assert.equal(doc.getElementById('dreamskin-optical-suite-css'), null, `${mode} must remove dreamskin-optical-suite-css`);
    assert.equal(opt.status().obsidianStyleMounted, false, `${mode} obsidianStyleMounted must be false`);
  }

  opt.apply({
    skinEnabled: true,
    config: { skinMode: 'hybrid', themeMode: 'dark', motionTier: 'ultra' },
    composition: { skinMode: 'hybrid', effectiveModules: { opticalPalette: true, opticalFacet: false, rippleField: false, microMotion: true, pixelCompanion: false } },
  });
  assert.equal(doc.getElementById('dreamskin-optical-suite-css'), null);
  assert.equal(rootAttrs.has('data-ag-cs-style'), false);

  opt.apply({
    skinEnabled: true,
    config: { skinMode: 'hybrid', themeMode: 'dark', motionTier: 'ultra' },
    composition: { skinMode: 'hybrid', effectiveModules: { opticalPalette: true, opticalFacet: true, rippleField: false, microMotion: true, pixelCompanion: false } },
  });
  assert.equal(rootAttrs.get('data-ag-cs-style'), '1');
  assert.ok(doc.getElementById('dreamskin-optical-suite-css'));
  assert.equal(opt.status().obsidianStyleMounted, true);

  opt.apply({
    skinEnabled: true,
    config: { skinMode: 'codex-minimal' },
    composition: { skinMode: 'codex-minimal', effectiveModules: { opticalPalette: true, opticalFacet: false, rippleField: false, microMotion: false, pixelCompanion: false } },
  });
  assert.equal(doc.getElementById('dreamskin-optical-suite-css'), null);

  opt.apply({
    skinEnabled: true,
    config: { skinMode: 'optical', themeMode: 'dark', motionTier: 'ultra' },
    composition: { skinMode: 'optical', effectiveModules: { opticalPalette: true, opticalFacet: true, rippleField: true, microMotion: true, pixelCompanion: true } },
  });
  assert.equal(rootAttrs.get('data-ag-cs-style'), '1');
  assert.equal(rootAttrs.get('data-ag-cs-palette'), 'obsidian');
  assert.ok(doc.getElementById('dreamskin-optical-suite-css'));
  assert.equal(opt.status().obsidianStyleMounted, true);
  assert.equal(opt.status().modelGlyphMounted, true);
  assert.equal(opt.status().motionMounted, true);
  opt.destroy();
});
