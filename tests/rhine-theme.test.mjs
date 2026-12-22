import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import {
  DEFAULT_RHINE_CONFIG,
  RHINE_ACCENTS,
  RHINE_ACCENT_IDS,
  RHINE_BASES,
  RHINE_CHAT_BACKGROUNDS,
  RHINE_EXITS,
  RHINE_RESUME_EFFECTS,
  RHINE_SPLASH_STYLES,
  buildRhineBrowserRuntimeIife,
  buildRhineThemeCss,
  resolveRhineAccent,
  sanitizeRhineConfig,
} from '../src/prism/rhine/rhine-theme-engine.mjs';
import {
  COLOR_SCHEMES,
  DEFAULT_CONFIG,
  applySkinModePreset,
  sanitizeConfig,
  sanitizeV5Store,
} from '../src/prism/shared/schema.mjs';
import {
  buildClientSkinPayload,
  buildStaticCssSheet,
  getHostSkinScript,
} from '../src/prism/host/index.mjs';
import { compileAdapterPrismCss } from '../src/theme/prism-bridge.mjs';
import { buildStudioUi } from '../scripts/build-studio-ui.mjs';

test('Rhine Lab config sanitizer clamps bounds, strips unsafe HTML, and preserves defaults', () => {
  assert.deepEqual(RHINE_ACCENT_IDS, ['rhine', 'life', 'ocean', 'crimson', 'custom']);
  assert.deepEqual(RHINE_BASES, ['warm', 'neutral', 'official']);
  assert.deepEqual(RHINE_CHAT_BACKGROUNDS, ['grid', 'diagonal', 'horizon', 'lone-trail', 'prism', 'plain', 'random', 'off']);
  assert.deepEqual(RHINE_SPLASH_STYLES, ['rhine', 'access']);
  assert.deepEqual(RHINE_EXITS, ['random', 'doors', 'decode', 'glitch', 'iris']);
  assert.deepEqual(RHINE_RESUME_EFFECTS, ['off', 'scan', 'iris', 'glitch', 'rhine', 'random']);
  assert.equal(RHINE_ACCENTS.rhine.light, '#e46f24');

  const clean = sanitizeRhineConfig({
    enabled: true,
    accent: 'invalid-accent',
    accentColor: 'javascript:alert(1)',
    base: 'unknown',
    chatBackground: 'horizon',
    splashEnabled: true,
    splashStyle: 'access',
    rhineExit: 'iris',
    rhineDuration: 999999,
    resumeEffect: 'scan',
    sound: true,
    soundVolume: 2.5,
    identity: '<script>RHINE LAB</script>',
    identityId: '0042',
    accessLevel: '5',
    rhineCode: 'RL-07/TEST',
  });

  assert.equal(clean.enabled, true);
  assert.equal(clean.accent, 'rhine');
  assert.equal(clean.accentColor, DEFAULT_RHINE_CONFIG.accentColor);
  assert.equal(clean.base, 'warm');
  assert.equal(clean.chatBackground, 'horizon');
  assert.equal(clean.splashEnabled, true);
  assert.equal(clean.splashStyle, 'access');
  assert.equal(clean.rhineExit, 'iris');
  assert.equal(clean.rhineDuration, 12000);
  assert.equal(clean.resumeEffect, 'scan');
  assert.equal(clean.sound, true);
  assert.equal(clean.soundVolume, 1);
  assert.doesNotMatch(clean.identity, /[<>]/);
  assert.equal(clean.identityId, '0042');

  const customAcc = resolveRhineAccent({ accent: 'custom', accentColor: '#2596a8' });
  assert.deepEqual(customAcc, { light: '#2596a8', dark: '#2596a8' });
});

test('Rhine Lab CSS & browser runtime pass syntax, zero-storage, zero-network, and zero-jank guards', () => {
  const css = buildRhineThemeCss();
  assert.match(css, /html\[data-ds-rhine="1"\]/);
  assert.match(css, /\.ds-rhine-canvas/);
  assert.match(css, /\.ds-rl-resume/);
  assert.match(css, /#ds-rhine-splash/);
  assert.doesNotMatch(css, /transition\s*:[^;]*\ball\b/i, 'Rhine CSS must never use transition: all');
  assert.doesNotMatch(css, /backdrop-filter/i, 'Rhine CSS must stay crisp without backdrop-filter blur');
  assert.doesNotMatch(css, /https?:\/\//i, 'Rhine CSS must contain zero external URLs');

  for (const embedCss of [false, true]) {
    const iife = buildRhineBrowserRuntimeIife({ embedCss });
    assert.doesNotThrow(() => new vm.Script(iife, { filename: `rhine-embed-${embedCss}.js` }));
    assert.doesNotMatch(iife, /\blocalStorage\b|\bsessionStorage\b|document\.cookie/i, 'Rhine runtime must never touch storage/cookies');
    assert.doesNotMatch(iife, /https?:\/\//i, 'Rhine runtime must contain zero external URLs');
    assert.doesNotMatch(iife, /\.mp3\b|\.jpg\b/i, 'Rhine runtime must not reference third-party MP3/JPG assets');
  }
});

test('Rhine Lab integrates cleanly across schema, host payload, static CSS, DSH bridge, and Studio UI bundle', () => {
  assert.ok(COLOR_SCHEMES['rhine-warm']);
  assert.ok(COLOR_SCHEMES['rhine-dark']);

  const preset = applySkinModePreset(DEFAULT_CONFIG, 'rhine-lab');
  const cleanCfg = sanitizeConfig(preset);
  assert.equal(cleanCfg.skinMode, 'rhine-lab');
  assert.equal(cleanCfg.colorScheme, 'rhine-warm');
  assert.equal(cleanCfg.rhine.enabled, true);

  const store = sanitizeV5Store({ version: 5, global: { skinMode: 'rhine-lab', rhine: { enabled: true, chatBackground: 'diagonal', resumeEffect: 'iris' } } });
  assert.equal(store.global.rhine.enabled, true);
  assert.equal(store.global.rhine.chatBackground, 'diagonal');
  assert.equal(store.global.rhine.resumeEffect, 'iris');

  const payload = buildClientSkinPayload(cleanCfg, null, 'http://127.0.0.1:17211');
  assert.equal(payload.v5.rhine.enabled, true);

  const staticCss = buildStaticCssSheet(payload);
  assert.match(staticCss, /html\[data-ds-rhine="1"\]/);

  const hostScript = getHostSkinScript({ config: cleanCfg });
  assert.match(hostScript, /window\.__PRISM_RHINE_RUNTIME__/);
  assert.doesNotThrow(() => new vm.Script(hostScript, { filename: 'host-skin-rhine.js' }));

  const bridged = compileAdapterPrismCss({
    appId: 'dsh',
    partsMap: {},
    composition: payload.composition,
    rhine: payload.v5.rhine,
    isDark: false,
  });
  assert.match(bridged.adapterCss, /html\[data-ds-rhine="1"\]/);

  const built = buildStudioUi();
  const distHtml = readFileSync(built.distFile, 'utf8');
  assert.match(distHtml, /莱茵生命终端/);
  assert.match(distHtml, /window\.__PRISM_RHINE_RUNTIME__/);
  assert.match(distHtml, /data-rhine-preview/);
  assert.match(distHtml, /试播莱茵开屏/);
  assert.match(distHtml, /试播授权六幕/);

  const notices = readFileSync(new URL('../THIRD-PARTY-NOTICES.md', import.meta.url), 'utf8');
  assert.match(notices, /antigravity-rhine-theme/);
  assert.match(notices, /dsh-startup-screen/);
  assert.match(notices, /dsh-rhine-splash/);
});
