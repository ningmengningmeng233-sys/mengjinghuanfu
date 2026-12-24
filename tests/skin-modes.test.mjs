import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  SKIN_MODES,
  COMPANION_STYLES,
  COMPANION_POSITIONS,
  DEFAULT_SKIN_MODULES,
  EXCLUDED_HOST_FEATURES,
  MODULE_KEYS,
  sanitizeSkinModules,
  resolveSkinComposition,
  applySkinModePreset,
} from '../src/prism/shared/skin-modes.mjs';
import {
  COLOR_SCHEMES,
  DEFAULT_CONFIG,
  DEFAULT_V5_STORE,
  PLUGIN_VERSION,
  sanitizeConfig,
  sanitizeV4Store,
  sanitizeV5Store,
  resolveAppEffectiveConfig,
} from '../src/prism/shared/schema.mjs';
import { VERSION } from '../src/core/version.mjs';

test('version single source of truth is 5.0.0 across version.mjs, schema.mjs, package.json, and plugin.json', () => {
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  const manifest = JSON.parse(readFileSync(new URL('../plugin.json', import.meta.url), 'utf8'));
  assert.equal(VERSION, '5.0.0');
  assert.equal(PLUGIN_VERSION, '5.0.0');
  assert.equal(pkg.version, '5.0.0');
  assert.equal(manifest.version, '5.0.0');
});

test('skin mode constants, 12 module keys, and color schemes are well defined for v5.0.0', () => {
  assert.deepEqual(SKIN_MODES, ['optical', 'wallpaper', 'hybrid', 'codex-minimal', 'rhine-lab', 'art-canvas']);
  assert.deepEqual(MODULE_KEYS, [
    'wallpaperLayer',
    'glassLayer',
    'opticalPalette',
    'opticalFacet',
    'rippleField',
    'microMotion',
    'pixelCompanion',
    'telemetryCapsules',
    'effortAndPicker',
    'timelineAndBubbles',
    'launchPanel',
    'workbenchSuite',
  ]);
  assert.deepEqual(COMPANION_STYLES, ['clawd', 'neko', 'crabs', 'orb']);
  assert.deepEqual(COMPANION_POSITIONS, ['bottom-right', 'bottom-left', 'top-right']);
  assert.equal(typeof DEFAULT_SKIN_MODULES.wallpaperLayer, 'boolean');
  assert.ok(Array.isArray(EXCLUDED_HOST_FEATURES) && EXCLUDED_HOST_FEATURES.length >= 3);
  assert.ok(COLOR_SCHEMES.codex, 'must include paired codex color scheme');
  assert.ok(COLOR_SCHEMES['daylight-crystal'], 'must include Daylight Crystal light scheme');
  assert.ok(COLOR_SCHEMES['warm-alabaster'], 'must include Warm Alabaster light scheme');
  assert.ok(COLOR_SCHEMES['rhine-warm'], 'must include Rhine Lab Warm Paper scheme');
  assert.ok(COLOR_SCHEMES['rhine-dark'], 'must include Rhine Lab Warm Charcoal scheme');
});

test('all 4 starter modes are fully unshackled: user can freely enable/disable any module in any mode', () => {
  const optPreset = applySkinModePreset(DEFAULT_CONFIG, 'optical');
  assert.equal(optPreset.modules.wallpaperLayer, false);
  assert.equal(optPreset.modules.opticalPalette, true);

  // User in optical mode manually turns ON wallpaperLayer + glassLayer -> allowed!
  const optWithWall = sanitizeConfig({
    skinMode: 'optical',
    modules: {
      wallpaperLayer: true,
      glassLayer: true,
      opticalPalette: true,
      opticalFacet: true,
      microMotion: true,
      pixelCompanion: true,
    },
  });
  const compOptWall = resolveSkinComposition(optWithWall, { appId: 'dsh', hasWallpaper: true });
  assert.equal(compOptWall.skinMode, 'optical');
  assert.equal(compOptWall.effectiveModules.wallpaperLayer, true);
  assert.equal(compOptWall.effectiveModules.glassLayer, true);
  assert.equal(compOptWall.effectiveModules.opticalFacet, true);

  // User in wallpaper mode manually turns ON opticalFacet, microMotion, pixelCompanion, rippleField -> allowed!
  const wallWithFx = sanitizeConfig({
    skinMode: 'wallpaper',
    modules: {
      wallpaperLayer: true,
      glassLayer: true,
      opticalFacet: true,
      rippleField: true,
      microMotion: true,
      pixelCompanion: true,
    },
  });
  const compWallFx = resolveSkinComposition(wallWithFx, { appId: 'cherry', hasWallpaper: true });
  assert.equal(compWallFx.skinMode, 'wallpaper');
  assert.equal(compWallFx.effectiveModules.opticalFacet, true);
  assert.equal(compWallFx.effectiveModules.rippleField, true);
  assert.equal(compWallFx.effectiveModules.microMotion, true);
  assert.equal(compWallFx.effectiveModules.pixelCompanion, true);

  // codex-minimal starter preset enables codex scheme + native geometry and disables heavy decor by default,
  // while still allowing user to stack wallpaper/glass/telemetry manually
  const codexPreset = applySkinModePreset(DEFAULT_CONFIG, 'codex-minimal');
  assert.equal(codexPreset.skinMode, 'codex-minimal');
  assert.equal(codexPreset.colorScheme, 'codex');
  assert.equal(codexPreset.codexNativeGeometry, true);
  assert.equal(codexPreset.modules.wallpaperLayer, false);
  assert.equal(codexPreset.modules.glassLayer, false);

  const codexStacked = sanitizeConfig({
    skinMode: 'codex-minimal',
    modules: { wallpaperLayer: true, glassLayer: true, telemetryCapsules: true },
  });
  const compCodexStacked = resolveSkinComposition(codexStacked, { appId: 'antigravity', hasWallpaper: true });
  assert.equal(compCodexStacked.effectiveModules.wallpaperLayer, true);
  assert.equal(compCodexStacked.effectiveModules.glassLayer, true);
  assert.equal(compCodexStacked.effectiveModules.telemetryCapsules, true);

  // rhine-lab starter preset enables Rhine Lab theme + warm paper palette cleanly,
  // while remaining unshackled so user can still stack wallpaper/glass/companions freely
  const rhinePreset = applySkinModePreset(DEFAULT_CONFIG, 'rhine-lab');
  assert.equal(rhinePreset.skinMode, 'rhine-lab');
  assert.equal(rhinePreset.colorScheme, 'rhine-warm');
  assert.equal(rhinePreset.glassSurfaces, false);
  assert.equal(rhinePreset.rhine.enabled, true);
  assert.equal(rhinePreset.modules.wallpaperLayer, false);
  assert.equal(rhinePreset.modules.microMotion, true);
});

test('physical mutual exclusion guardrails enforce SPEC §2.4 and DSH liquidGlass vs rippleField', () => {
  // 1. glassLayer requires wallpaperLayer
  const noWall = sanitizeConfig({
    skinMode: 'hybrid',
    modules: { wallpaperLayer: false, glassLayer: true, opticalFacet: true },
  });
  const compNoWall = resolveSkinComposition(noWall, { appId: 'dsh', hasWallpaper: true });
  assert.equal(compNoWall.effectiveModules.glassLayer, false);
  assert.ok(compNoWall.conflicts.some((c) => c.code === 'glass-without-wallpaper'));

  // 2. companions.mode dual-theater vs input-pet (while showDesktopPet coexists)
  const petCfg = sanitizeConfig({
    skinMode: 'hybrid',
    companions: { mode: 'input-pet', showDesktopPet: true },
  });
  const compPet = resolveSkinComposition(petCfg, { appId: 'antigravity' });
  assert.equal(compPet.physicalMutex.activeInputCompanion, 'input-pet');
  assert.equal(compPet.physicalMutex.hideDualMascotDom, true);
  assert.equal(compPet.physicalMutex.desktopPetCoexists, true);

  // 3. launchPanel.provider single active renderer
  const launchCfg = sanitizeConfig({
    skinMode: 'hybrid',
    launchPanel: { provider: 'agy-launch' },
  });
  const compLaunch = resolveSkinComposition(launchCfg, { appId: 'antigravity' });
  assert.equal(compLaunch.physicalMutex.activeLaunchPanel, 'agy-launch');

  // 4. effortAndPicker.pickerProvider 3d-periodic suppresses agy-menu
  const pickerCfg = sanitizeConfig({
    skinMode: 'hybrid',
    effortAndPicker: { pickerProvider: '3d-periodic' },
  });
  const compPicker = resolveSkinComposition(pickerCfg, { appId: 'antigravity' });
  assert.equal(compPicker.physicalMutex.activePickerProvider, '3d-periodic');
  assert.equal(compPicker.physicalMutex.suppressAgyMenuOverlay, true);

  // 5. motionTier === 'off' or prefersReducedMotion forces motion/ripple/seasonal/convAura off
  const offMotion = sanitizeConfig({
    skinMode: 'hybrid',
    motionTier: 'off',
    convAura: true,
    modules: { microMotion: true, rippleField: true },
  });
  const compOffMotion = resolveSkinComposition(offMotion, { appId: 'antigravity' });
  assert.equal(compOffMotion.effectiveModules.microMotion, false);
  assert.equal(compOffMotion.effectiveModules.rippleField, false);
  assert.equal(compOffMotion.physicalMutex.instantMotionEndpoint, true);

  // 6. DSH liquid glass refraction + rippleField mutual exclusion
  const dshGlassRipple = sanitizeConfig({
    skinMode: 'hybrid',
    modules: { wallpaperLayer: true, glassLayer: true, rippleField: true },
    appearance: {
      liquidGlass: { glassMaterial: 'liquid-glass', refraction: 'auto' },
    },
  });
  const compDshGlass = resolveSkinComposition(dshGlassRipple, { appId: 'dsh', hasWallpaper: true });
  assert.equal(compDshGlass.effectiveModules.glassLayer, true);
  assert.equal(compDshGlass.effectiveModules.rippleField, false);
  assert.ok(compDshGlass.conflicts.some((c) => c.code === 'dsh-liquid-glass-no-ripple'));

  // If top-level liquidGlass (without appearance wrapper) is passed on DSH, guard still triggers
  const dshTopLevelGlass = resolveSkinComposition({
    skinMode: 'hybrid',
    modules: { wallpaperLayer: true, glassLayer: true, rippleField: true },
    liquidGlass: { glassMaterial: 'clear-lens', refraction: 'on' },
  }, { appId: 'dsh', hasWallpaper: true });
  assert.equal(dshTopLevelGlass.effectiveModules.rippleField, false);
  assert.ok(dshTopLevelGlass.conflicts.some((c) => c.code === 'dsh-liquid-glass-no-ripple'));

  // If classic-frost or refraction === 'off' on DSH, rippleField is allowed
  const dshClassicFrost = sanitizeConfig({
    skinMode: 'hybrid',
    modules: { wallpaperLayer: true, glassLayer: true, rippleField: true },
    appearance: {
      liquidGlass: { glassMaterial: 'classic-frost', refraction: 'off' },
    },
  });
  const compDshClassic = resolveSkinComposition(dshClassicFrost, { appId: 'dsh', hasWallpaper: true });
  assert.equal(compDshClassic.effectiveModules.rippleField, true);
});

test('compat adapter mode degrades glassLayer safely with warning', () => {
  const cfg = sanitizeConfig({ skinMode: 'hybrid', modules: { wallpaperLayer: true, glassLayer: true, opticalPalette: true } });
  const comp = resolveSkinComposition(cfg, { appId: 'codex', adapterMode: 'compat', hasWallpaper: true });
  assert.equal(comp.effectiveModules.glassLayer, false);
  assert.ok(comp.warnings.some((w) => w.code === 'compat-glass-degraded'));
});

test('external plugin conflict yields peacefully in coexist-yield unless forceTakeover is true', () => {
  const cfg = sanitizeConfig({ skinMode: 'hybrid' });
  const yielded = resolveSkinComposition(cfg, { appId: 'antigravity', hasPluginConflict: true, conflictName: 'Obsidian Prism' });
  assert.equal(yielded.yielded, true);
  assert.equal(yielded.effectiveMode, 'coexist-yield');
  assert.equal(yielded.effectiveModules.wallpaperLayer, false);
  assert.equal(yielded.effectiveModules.opticalFacet, false);
  assert.ok(yielded.conflicts.some((c) => c.code === 'external-plugin-conflict'));

  const forced = resolveSkinComposition(cfg, { appId: 'antigravity', hasPluginConflict: true, forceTakeover: true });
  assert.equal(forced.yielded, false);
  assert.equal(forced.effectiveModules.wallpaperLayer, true);
});

test('appearance.liquidGlass clamps parameters and v4 store migrates cleanly', () => {
  const clamped = sanitizeV5Store({
    version: 5,
    global: {
      appearance: {
        liquidGlass: {
          glassMaterial: 'clear-lens',
          blur: 999,
          bend: 5.0,
          depth: -1,
          dispersion: 2.5,
          zoom: 0.1,
          rimShine: 9,
          cornerShape: 'squircle',
          pressStretch: 'none',
          refraction: 'on',
        },
      },
    },
  });
  const lg = clamped.global.appearance.liquidGlass;
  assert.equal(lg.glassMaterial, 'clear-lens');
  assert.equal(lg.blur, 48);
  assert.equal(lg.bend, 1.0);
  assert.equal(lg.depth, 0);
  assert.equal(lg.dispersion, 1);
  assert.equal(lg.zoom, 0.8);
  assert.equal(lg.rimShine, 1);
  assert.equal(lg.cornerShape, 'squircle');
  assert.equal(lg.pressStretch, 'none');
  assert.equal(lg.refraction, 'on');
  assert.equal(DEFAULT_V5_STORE.global.cdpAutoRelaunch, false);
  assert.equal(DEFAULT_V5_STORE.global.workbench.promptSuggester, false);

  const legacyStore = {
    version: 4,
    global: {
      skinEnabled: true,
      activeWallpaperId: 'up-dir-62188827ed',
      glassOpacity: 0.76,
      glassBlur: 16,
      colorScheme: 'prism-default',
    },
    apps: {
      dsh: {
        skinEnabled: true,
        inheritGlobal: false,
        overrides: {
          activeWallpaperId: 'up-dir-a2d674ae98',
          skinEnabled: true,
        },
      },
    },
  };
  const clean = sanitizeV4Store(legacyStore);
  assert.equal(clean.global.skinMode, 'wallpaper');
  assert.equal(clean.global.activeWallpaperId, 'up-dir-62188827ed');
  assert.equal(clean.global.glassOpacity, 0.76);

  const dshEff = resolveAppEffectiveConfig(clean, 'dsh');
  assert.equal(dshEff.activeWallpaperId, 'up-dir-a2d674ae98');
  assert.equal(dshEff.skinMode, 'wallpaper');
  assert.equal(dshEff.companionStyle, 'clawd');
  assert.equal(sanitizeSkinModules({ pixelCompanion: 'true' }).pixelCompanion, true);
});
