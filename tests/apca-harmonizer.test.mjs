import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

import {
  BUILTIN_APCA_LUT,
  COLAB_APCA_LUT,
  DEFAULT_CODE_HARMONY,
  buildHarmonizedCodeCss,
  buildHarmonizedCodePalette,
  calcApcaLc,
  ensureApcaContrast,
  evaluateCvdSeparability,
  oklchToHex,
  sanitizeCodeHarmonyConfig,
  srgbToOklch,
} from '../src/theme/apca-harmonizer.mjs';
import { CHERRY_PRESETS } from '../src/theme/cherry-skin-css.mjs';
import { V5_CODEX_PORCELAIN_PRESETS } from '../src/theme/palettes.mjs';
import { BUILTIN_ART_THEMES, UNSAFE_CSS_PATTERNS } from '../src/prism/art-scenes/catalog.mjs';

const MODULE_PATH = join(process.cwd(), 'src', 'theme', 'apca-harmonizer.mjs');

function angularDistance(h1, h2) {
  const diff = Math.abs((((h1 - h2) % 360) + 540) % 360 - 180);
  return diff;
}

test('WO-1 architecture & isomorphic redlines: zero node:* imports and frozen contract defaults', () => {
  const src = readFileSync(MODULE_PATH, 'utf8');
  // Strip comments before checking import/require statements
  const codeOnly = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  assert.equal(/\bnode:[a-z0-9_-]+/i.test(codeOnly), false, 'apca-harmonizer.mjs must have zero node:* imports');
  assert.equal(/\brequire\s*\(/.test(codeOnly), false, 'apca-harmonizer.mjs must be pure ESM');
  assert.equal(/transition\s*:\s*all\b/i.test(src), false, 'must never emit transition: all');

  assert.equal(Object.isFrozen(DEFAULT_CODE_HARMONY), true);
  assert.equal(Object.isFrozen(COLAB_APCA_LUT), true);
  assert.ok(COLAB_APCA_LUT.meta.totalSamples >= 120000);
  assert.equal(COLAB_APCA_LUT.chromaCeilingByLightness.length, 21);

  const defaultPal = buildHarmonizedCodePalette({ bg: '#15161a', accent: '#3b82f6', dark: true });
  assert.equal(defaultPal.meta.lutAccelerator, COLAB_APCA_LUT.meta.accelerator);
  assert.deepEqual(DEFAULT_CODE_HARMONY, {
    enabled: true,
    strength: 0.72,
    minCodeLc: 75,
    minCommentLc: 58,
    terminalHarmony: true,
    cvdSafeDiff: true,
  });
});

test('sanitizeCodeHarmonyConfig clamps out-of-range numbers and handles malformed inputs safely', () => {
  assert.deepEqual(sanitizeCodeHarmonyConfig(), { ...DEFAULT_CODE_HARMONY });
  assert.deepEqual(sanitizeCodeHarmonyConfig(null, null), { ...DEFAULT_CODE_HARMONY });
  assert.deepEqual(sanitizeCodeHarmonyConfig(['bad']), { ...DEFAULT_CODE_HARMONY });

  const clamped = sanitizeCodeHarmonyConfig({
    enabled: false,
    strength: 4.5,
    minCodeLc: 130,
    minCommentLc: 10,
    terminalHarmony: false,
    cvdSafeDiff: false,
  });
  assert.equal(clamped.enabled, false);
  assert.equal(clamped.strength, 1);
  assert.equal(clamped.minCodeLc, 96);
  assert.equal(clamped.minCommentLc, 35);
  assert.equal(clamped.terminalHarmony, false);
  assert.equal(clamped.cvdSafeDiff, false);

  const customBase = sanitizeCodeHarmonyConfig(
    { strength: 'not-a-number', minCodeLc: NaN },
    { enabled: true, strength: 0.45, minCodeLc: 80, minCommentLc: 62, terminalHarmony: true, cvdSafeDiff: true },
  );
  assert.equal(customBase.strength, 0.45);
  assert.equal(customBase.minCodeLc, 80);
  assert.equal(customBase.minCommentLc, 62);
});

test('srgbToOklch & oklchToHex: exact Ottosson math, lossless round-trip, and gamut binary clipping without false hue shift', () => {
  assert.deepEqual(srgbToOklch('#000000'), { l: 0, c: 0, h: 0 });
  assert.deepEqual(srgbToOklch('#fff'), { l: 1, c: 0, h: 0 });

  const midGray = srgbToOklch('#808080');
  assert.equal(midGray.c, 0);
  assert.equal(midGray.h, 0);
  assert.ok(Math.abs(midGray.l - 0.5999) < 0.002);

  // Björn Ottosson primary sRGB reference checks
  const red = srgbToOklch('#ff0000');
  assert.ok(Math.abs(red.l - 0.62796) < 0.001);
  assert.ok(Math.abs(red.c - 0.25768) < 0.001);
  assert.ok(Math.abs(red.h - 29.23) < 0.15);

  const green = srgbToOklch('#00ff00');
  assert.ok(Math.abs(green.l - 0.86644) < 0.001);
  assert.ok(Math.abs(green.c - 0.29483) < 0.001);
  assert.ok(Math.abs(green.h - 142.5) < 0.15);

  const blue = srgbToOklch('#0000ff');
  assert.ok(Math.abs(blue.l - 0.45201) < 0.001);
  assert.ok(Math.abs(blue.c - 0.31321) < 0.001);
  assert.ok(Math.abs(blue.h - 264.05) < 0.15);

  // Round-trip across diverse sRGB samples (max 1/255 quantization delta per channel)
  const samples = [
    '#15161a', '#3b82f6', '#faf7f0', '#b03016', '#0e1018', '#f2bf4e',
    '#121713', '#68c294', '#10182a', '#e9bc42', '#cba6f7', '#ebbcba',
    '#88c0d0', '#a7c080', '#e78a4e', '#ff79c6', '#3ddbd9', '#4cc9f0',
  ];
  for (const hex of samples) {
    const rt = oklchToHex(srgbToOklch(hex));
    assert.match(rt, /^#[0-9a-f]{6}$/);
    const a = [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
    const b = [parseInt(rt.slice(1, 3), 16), parseInt(rt.slice(3, 5), 16), parseInt(rt.slice(5, 7), 16)];
    assert.ok(Math.abs(a[0] - b[0]) <= 1 && Math.abs(a[1] - b[1]) <= 1 && Math.abs(a[2] - b[2]) <= 1, `round-trip drift on ${hex} -> ${rt}`);
  }

  // Out-of-gamut high-chroma inputs must binary-converge without hue distortion
  for (const targetH of [24, 95, 168, 256, 318]) {
    const mappedHex = oklchToHex({ l: 0.72, c: 0.42, h: targetH });
    assert.match(mappedHex, /^#[0-9a-f]{6}$/);
    const back = srgbToOklch(mappedHex);
    assert.ok(
      angularDistance(back.h, targetH) < 2.6,
      `out-of-gamut hue ${targetH} shifted excessively to ${back.h.toFixed(2)} (${mappedHex})`,
    );
  }

  assert.throws(() => srgbToOklch('not-a-color'), TypeError);
});

test('calcApcaLc: matches W3C APCA-W3 (0.0.98G-4g) golden polarity benchmarks & soft black clamp', () => {
  const bowMax = calcApcaLc('#000000', '#ffffff');
  const wobMax = calcApcaLc('#ffffff', '#000000');

  assert.ok(Math.abs(bowMax - 106.04) < 0.06, `expected ~+106.04 Lc for black on white, got ${bowMax}`);
  assert.ok(Math.abs(wobMax - -107.89) < 0.06, `expected ~-107.89 Lc for white on black, got ${wobMax}`);

  // Polarity asymmetry check
  const darkOnMid = calcApcaLc('#1e1e2e', '#94a3b8');
  const midOnDark = calcApcaLc('#94a3b8', '#1e1e2e');
  assert.ok(darkOnMid > 0, 'dark fg on light bg must yield positive Lc');
  assert.ok(midOnDark < 0, 'light fg on dark bg must yield negative Lc');
  assert.ok(Math.abs(Math.abs(darkOnMid) - Math.abs(midOnDark)) > 1.0, 'APCA must preserve polarity asymmetry');

  // Identical or sub-threshold colors clamp cleanly to 0
  assert.equal(calcApcaLc('#24283b', '#24283b'), 0);
  assert.equal(calcApcaLc('#050505', '#060606'), 0);
});

test('ensureApcaContrast: fixes muddy dark-blue/low-contrast colors while preserving hue, and handles mid-grey physical ceilings', () => {
  // Classic terminal deep blue (#0000aa) on dark charcoal (#15161a) is unreadable (~ -14 Lc)
  const muddyBlue = '#0000aa';
  assert.ok(Math.abs(calcApcaLc(muddyBlue, '#15161a')) < 25);

  const fixedBlue = ensureApcaContrast(muddyBlue, '#15161a', 75);
  const fixedBlueLc = calcApcaLc(fixedBlue, '#15161a');
  assert.ok(Math.abs(fixedBlueLc) >= 75, `expected |Lc| >= 75, got ${fixedBlueLc}`);
  assert.ok(
    angularDistance(srgbToOklch(fixedBlue).h, srgbToOklch(muddyBlue).h) < 3.0,
    'hue must remain locked during lightness binary search',
  );

  // Pale yellow (#fde68a) on warm washi light paper (#faf7f0) is unreadable (~ +16 Lc)
  const paleYellow = '#fde68a';
  const fixedAmber = ensureApcaContrast(paleYellow, '#faf7f0', 75);
  const fixedAmberLc = calcApcaLc(fixedAmber, '#faf7f0');
  assert.ok(fixedAmberLc >= 75, `expected +Lc >= 75 on light paper, got ${fixedAmberLc}`);
  assert.ok(angularDistance(srgbToOklch(fixedAmber).h, srgbToOklch(paleYellow).h) < 3.0);

  // Already compliant foreground stays untouched
  assert.equal(ensureApcaContrast('#f8fafc', '#0f172a', 75), '#f8fafc');

  // Extreme mid-grey background (#808080) cannot physically reach Lc 95 even with pure black/white:
  // solver must cleanly return maximum achievable pole (#ffffff) without throwing or looping.
  const extremeMid = ensureApcaContrast('#7a8899', '#808080', 95);
  const maxPossible = Math.max(
    Math.abs(calcApcaLc('#ffffff', '#808080')),
    Math.abs(calcApcaLc('#000000', '#808080')),
  );
  assert.ok(Math.abs(Math.abs(calcApcaLc(extremeMid, '#808080')) - maxPossible) < 0.01);
});

test('buildHarmonizedCodePalette: passes 100% APCA code/comment/ANSI contrast & CVD diff separability across 24 built-in palettes + 8 Art Scene surfaces (32 themes)', () => {
  const surfaces = [];

  // 18 CHERRY_PRESETS (12 dark + 6 light)
  for (const [key, p] of Object.entries(CHERRY_PRESETS)) {
    surfaces.push({ id: `cherry:${key}`, bg: p.bg, accent: p.accent, dark: p.dark });
  }
  // 6 V5_CODEX_PORCELAIN_PRESETS
  for (const [key, p] of Object.entries(V5_CODEX_PORCELAIN_PRESETS)) {
    surfaces.push({ id: `v5:${key}`, bg: p.bg, accent: p.accent, dark: p.dark });
  }
  // 4 Built-in WebGL2 Art Scenes x (dark + light) = 8 surfaces (washi, eclipse, monolith, vangogh)
  for (const theme of BUILTIN_ART_THEMES) {
    surfaces.push({
      id: `art:${theme.id}:dark`,
      bg: theme.palette.dark.bg,
      accent: theme.palette.dark.accent,
      dark: true,
    });
    surfaces.push({
      id: `art:${theme.id}:light`,
      bg: theme.palette.light.bg,
      accent: theme.palette.light.accent,
      dark: false,
    });
  }

  assert.ok(surfaces.length >= 32, `expected >= 32 surfaces, got ${surfaces.length}`);

  const codeRoles = [
    'plain', 'keyword', 'string', 'number', 'func', 'type',
    'variable', 'operator', 'punctuation', 'diffAdded', 'diffRemoved',
  ];
  const expectedAnsiKeys = [
    'black', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white',
    'brightBlack', 'brightRed', 'brightGreen', 'brightYellow',
    'brightBlue', 'brightMagenta', 'brightCyan', 'brightWhite',
  ];

  for (const surface of surfaces) {
    const pal = buildHarmonizedCodePalette({
      bg: surface.bg,
      accent: surface.accent,
      dark: surface.dark,
      strength: 0.72,
      minCodeLc: 75,
      minCommentLc: 58,
      cvdSafeDiff: true,
    });

    // 1) Syntax foreground tokens >= 75 |Lc|
    for (const role of codeRoles) {
      const hex = pal.syntax[role];
      assert.match(hex, /^#[0-9a-f]{6}$/, `${surface.id} syntax.${role} must be #rrggbb`);
      const absLc = Math.abs(calcApcaLc(hex, surface.bg));
      assert.ok(
        absLc >= 75,
        `[${surface.id}] syntax.${role} (${hex} on ${surface.bg}) failed minCodeLc 75: got ${absLc.toFixed(2)}`,
      );
    }

    // 2) Comment >= 58 |Lc|
    const commentLc = Math.abs(calcApcaLc(pal.syntax.comment, surface.bg));
    assert.ok(
      commentLc >= 58,
      `[${surface.id}] syntax.comment (${pal.syntax.comment} on ${surface.bg}) failed minCommentLc 58: got ${commentLc.toFixed(2)}`,
    );

    // 3) Soft diff backgrounds present
    assert.match(pal.syntax.diffAddedBg, /^rgba\(/);
    assert.match(pal.syntax.diffRemovedBg, /^rgba\(/);

    // 4) 16 ANSI colors present & ansi[1..14] ALL >= 65 |Lc|
    assert.equal(pal.ansi.length, 16);
    assert.deepEqual(Object.keys(pal.ansiNamed), expectedAnsiKeys);
    for (let i = 0; i < 16; i += 1) {
      assert.match(pal.ansi[i], /^#[0-9a-f]{6}$/);
      assert.equal(pal.ansiNamed[expectedAnsiKeys[i]], pal.ansi[i]);
    }
    for (let i = 1; i <= 14; i += 1) {
      const ansiLc = Math.abs(calcApcaLc(pal.ansi[i], surface.bg));
      assert.ok(
        ansiLc >= 65,
        `[${surface.id}] ansi[${i}] (${expectedAnsiKeys[i]}: ${pal.ansi[i]} on ${surface.bg}) failed |Lc| >= 65: got ${ansiLc.toFixed(2)}`,
      );
    }

    // 5) Machado-2009 Protanopia / Deuteranopia / Tritanopia diff separability (`deltaE_ok >= 0.14`)
    const cvd = evaluateCvdSeparability(pal.syntax.diffAdded, pal.syntax.diffRemoved);
    assert.ok(
      cvd.worstCaseMin >= 0.14,
      `[${surface.id}] CVD diff separability too low (${pal.syntax.diffAdded} vs ${pal.syntax.diffRemoved}): ${JSON.stringify(cvd)}`,
    );
  }
});

test('buildHarmonizedCodePalette: mood harmony strength modulation, extreme high/low contrast floors & custom LUT injection', () => {
  // Strength = 0 yields neutral unpulled hues; strength = 1 shifts comment/syntax subtly toward mood hue
  const warmZero = buildHarmonizedCodePalette({ bg: '#1c1410', accent: '#f59e0b', dark: true, strength: 0 });
  const warmFull = buildHarmonizedCodePalette({ bg: '#1c1410', accent: '#f59e0b', dark: true, strength: 1 });
  const coolFull = buildHarmonizedCodePalette({ bg: '#0c1824', accent: '#06b6d4', dark: true, strength: 1 });

  assert.notEqual(warmZero.syntax.comment, warmFull.syntax.comment, 'strength=1 must harmonize comment hue vs strength=0');
  assert.notEqual(warmFull.syntax.keyword, coolFull.syntax.keyword, 'warm amber vs cool cyan mood must produce distinct harmonized keywords');

  // Extreme high contrast floor (minCodeLc = 90, minCommentLc = 72)
  const highContrast = buildHarmonizedCodePalette({
    bg: '#101216',
    accent: '#60a5fa',
    dark: true,
    minCodeLc: 90,
    minCommentLc: 72,
  });
  assert.ok(Math.abs(calcApcaLc(highContrast.syntax.keyword, '#101216')) >= 90);
  assert.ok(Math.abs(calcApcaLc(highContrast.syntax.comment, '#101216')) >= 72);

  // Custom LUT injection overrides anchor hue deterministically
  const customLut = {
    ...BUILTIN_APCA_LUT,
    meta: { accelerator: 'NVIDIA L4-test', totalSamples: 150000 },
    hueAnchors: {
      ...BUILTIN_APCA_LUT.hueAnchors,
      keyword: { darkHue: 315, lightHue: 312, darkChroma: 0.15, lightChroma: 0.15, chromaWeight: 1.05 },
    },
  };
  const withCustomLut = buildHarmonizedCodePalette({
    bg: '#15161a',
    accent: '#3b82f6',
    dark: true,
    strength: 0,
    lut: customLut,
  });
  assert.equal(withCustomLut.meta.lutAccelerator, 'NVIDIA L4-test');
  assert.ok(angularDistance(srgbToOklch(withCustomLut.syntax.keyword).h, 315) < 3.0);
});

test('buildHarmonizedCodeCss: emits clean --prism-code-*, --prism-term-ansi-0..15, --vscode-terminal-ansi* & passes unsafe CSS checks', () => {
  const pal = buildHarmonizedCodePalette({ bg: '#10182a', accent: '#e9bc42', dark: true });
  const css = buildHarmonizedCodeCss(pal, {
    selector: 'html[data-prism-skin]',
    includeTerminal: true,
    includeMonaco: true,
  });

  assert.ok(css.includes('html[data-prism-skin] {'));
  assert.ok(css.includes('--prism-code-plain:'));
  assert.ok(css.includes('--prism-code-keyword:'));
  assert.ok(css.includes('--prism-code-diff-added-bg:'));
  assert.ok(css.includes('--prism-term-ansi-0:'));
  assert.ok(css.includes('--prism-term-ansi-15:'));
  assert.ok(css.includes('--vscode-terminal-ansiBlue:'));
  assert.ok(css.includes('--vscode-terminal-ansiBrightCyan:'));
  assert.ok(css.includes('--vscode-diffEditor-insertedLineBackground:'));

  // Security & performance redlines
  assert.equal(/transition\s*:\s*all\b/i.test(css), false, 'zero transition: all');
  assert.equal(/backdrop-filter/i.test(css), false, 'zero backdrop-filter transitions');
  for (const rule of UNSAFE_CSS_PATTERNS) {
    assert.equal(rule.re.test(css), false, `CSS violated security pattern: ${rule.name}`);
  }

  // Toggle flags (`includeTerminal: false`, `includeMonaco: false`)
  const minimalCss = buildHarmonizedCodeCss(pal, { includeTerminal: false, includeMonaco: false });
  assert.equal(minimalCss.includes('--prism-term-ansi-0:'), false);
  assert.equal(minimalCss.includes('--vscode-terminal-ansiBlue:'), false);
  assert.equal(minimalCss.includes('--vscode-diffEditor-insertedLineBackground:'), false);
  assert.ok(minimalCss.includes('--prism-code-keyword:'));
});
