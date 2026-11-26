import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { compileAdapterPrismCss } from '../src/theme/prism-bridge.mjs';
import { buildClientSkinPayload, buildStaticCssSheet, getHostSkinScript } from '../src/prism/host/index.mjs';
import { applySkinModePreset, DEFAULT_CONFIG, resolveSkinComposition } from '../src/prism/shared/schema.mjs';

const SAMPLE_PARTS_MAP = {
  'app.root': { selector: '#root', scopeBody: 'body' },
  'app.sidebar': { selector: '[data-slot="sidebar"]' },
  'app.topbar': { selector: '[data-slot="conversation.header"]' },
  'app.content': { selector: '[data-slot="main"]' },
  'chat.messages': { selector: '[data-conversation-scroll]' },
  'chat.bubble.user': { selector: '[data-chat-flow-kind="user"]' },
  'chat.composer': { selector: '[data-composer-card]' },
  'code.block': { selector: '.md-code-block' },
};

test('compileAdapterPrismCss emits solid optical facets without backdrop-filter in optical mode', () => {
  const cfg = applySkinModePreset(DEFAULT_CONFIG, 'optical');
  const composition = resolveSkinComposition(cfg, { appId: 'dsh' });
  const res = compileAdapterPrismCss({
    appId: 'dsh',
    partsMap: SAMPLE_PARTS_MAP,
    extraCss: '/* extra */',
    mode: 'full',
    composition,
  });
  assert.equal(res.skinMode, 'optical');
  assert.match(res.adapterCss, /data-prism-skin-mode="optical"/);
  assert.doesNotMatch(res.adapterCss, /backdrop-filter:\s*blur\(/, 'optical mode must not emit glass backdrop-filter blur');
  assert.match(res.adapterCss, /--prism-surface-sidebar/);
  assert.match(res.adapterCss, /data-prism-optical-facet="on"/);
  assert.match(res.adapterCss, /data-prism-motion="on"/);
});

test('compileAdapterPrismCss preserves liquid glass blur in wallpaper and hybrid modes', () => {
  const cfg = applySkinModePreset(DEFAULT_CONFIG, 'hybrid');
  const composition = resolveSkinComposition(cfg, { appId: 'dsh', hasWallpaper: true });
  const res = compileAdapterPrismCss({
    appId: 'dsh',
    partsMap: SAMPLE_PARTS_MAP,
    mode: 'full',
    composition,
  });
  assert.equal(res.skinMode, 'hybrid');
  assert.match(res.adapterCss, /backdrop-filter:\s*blur\(/);
  assert.match(res.adapterCss, /data-prism-optical-facet="on"/);
  assert.match(res.adapterCss, /data-prism-motion="on"/);
});

test('buildClientSkinPayload attaches resolved composition and version 4.1.0', () => {
  const cfg = applySkinModePreset(DEFAULT_CONFIG, 'optical');
  const payload = buildClientSkinPayload(cfg, null, 'http://127.0.0.1:40000', {
    adapterProfile: { appId: 'dsh', mode: 'full', adapterCss: '' },
  });
  assert.equal(payload.version, '4.1.0');
  assert.equal(payload.composition.skinMode, 'optical');
  assert.equal(payload.composition.effectiveModules.wallpaperLayer, false);
  assert.equal(payload.composition.effectiveModules.pixelCompanion, true);
});

test('buildStaticCssSheet omits wallpaper ::before and keeps solid surfaces in optical mode', () => {
  const cfg = applySkinModePreset(DEFAULT_CONFIG, 'optical');
  const payload = buildClientSkinPayload(cfg, { id: 'w1', kind: 'image', mediaUrl: 'http://127.0.0.1:40000/img.png' }, 'http://127.0.0.1:40000');
  const css = buildStaticCssSheet(payload);
  assert.match(css, /mode=optical/);
  assert.doesNotMatch(css, /url\("http:\/\/127\.0\.0\.1:40000\/img\.png"\)/);
  assert.match(css, /--prism-surface-sidebar/);
});

test('wallpaper-inject.js + optical-bundle.js parse cleanly, expose 4.1.0, and ship real Obsidian Prism optical & mascot rig', () => {
  const src = getHostSkinScript({ reload: true });
  assert.doesNotThrow(() => new vm.Script(src, { filename: 'wallpaper-inject-with-optical.js' }));
  assert.match(src, /var VERSION = '4\.1\.0'/);
  assert.match(src, /__dreamSkinOptical/);
  assert.match(src, /__agDualMascotRig/);
  assert.match(src, /__agPrismRimCanvas/);
  assert.match(src, /__agMotionEngine/);
  assert.match(src, /__agAnimatedIcons/);
  assert.match(src, /__agCsRippleCore/);
  assert.match(src, /__agPrismSmoothCaret/);
  assert.match(src, /targetHost\.appendChild\(stage\)/, 'mascot stage must be appended last so feet are never clipped behind composer border');
  assert.equal(DEFAULT_CONFIG.mascotSpec, 'crab', 'default mascot spec must be clean dual Clawd+Neko without unsolicited mini-crabs');
  assert.match(src, /data-prism-skin-mode/);
  assert.match(src, /data-prism-optical-facet/);
  assert.match(src, /data-prism-motion/);
  const raw = readFileSync(new URL('../src/prism/host/wallpaper-inject.js', import.meta.url), 'utf8');
  assert.doesNotMatch(raw, /octopath-stage-webgl|tavern-atlas-data/);
});
