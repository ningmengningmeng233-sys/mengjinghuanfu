/**
 * @file tests/theme-forge.test.mjs
 * @description Comprehensive test suite for WO-4 (`theme-forge.mjs`):
 *   1) 6 distinct natural-language Chinese aesthetic prompts + deterministic free-text fallback
 *   2) Dynamically constructed real multi-filter PNG (None/Sub/Up/Average/Paeth) + BMP/JPEG/WebP extraction
 *   3) Sandboxed disk persistence + `loadUserArtThemes` (0 errors) + `resolveArtTheme` + `scanUnsafeCssText`
 *   4) Path traversal, symlink directory, invalid ID, and corrupted image buffer interception
 *   5) Procedural Canvas2D `hook.js` lifecycle (`mount`/`setTheme`/`setDynamic`/`pause`/`resume`/`destroy`),
 *      all 5 mood families, `art-runtime-core.js` integration, and strict `0 rAF` idle guarantees.
 */

import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { deflateSync } from 'node:zlib';

import {
  ART_THEME_ID_RE,
  buildArtSceneThemeCss,
  listAllArtThemes,
  loadUserArtThemes,
  resolveArtTheme,
  scanUnsafeCssText,
} from '../src/prism/art-scenes/catalog.mjs';
import {
  MOOD_FAMILIES,
  extractPaletteFromImageBuffer,
  forgeThemePackage,
  parsePromptAesthetics,
  writeForgedThemeToDir,
} from '../src/prism/art-scenes/theme-forge.mjs';

// ---------------------------------------------------------------------------
// Test Helpers: Real RFC 2083 PNG Encoder (Applying All 5 Scanline Filters!)
// ---------------------------------------------------------------------------

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC32_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makePngChunk(typeAscii, dataBuf) {
  const typeBuf = Buffer.from(typeAscii, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(dataBuf.length, 0);
  const crcInput = Buffer.concat([typeBuf, dataBuf]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([lenBuf, typeBuf, dataBuf, crcBuf]);
}

function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

/**
 * Dynamically encodes a real valid PNG Buffer from a pixel callback `(x, y) => [r, g, b, a]`,
 * cycling through all 5 PNG row filters (`0: None`, `1: Sub`, `2: Up`, `3: Average`, `4: Paeth`).
 */
function buildRealPngBuffer(width, height, pixelFn, { colorType = 6, cycleAllFilters = true } = {}) {
  const channels = colorType === 6 ? 4 : 3;
  const stride = width * channels;
  const rawScanlines = Buffer.alloc(height * (1 + stride));
  let prevRow = new Uint8Array(stride);
  let curRow = new Uint8Array(stride);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const [r, g, b, a = 255] = pixelFn(x, y);
      const o = x * channels;
      curRow[o] = r & 0xff;
      curRow[o + 1] = g & 0xff;
      curRow[o + 2] = b & 0xff;
      if (channels === 4) curRow[o + 3] = a & 0xff;
    }

    const filterType = cycleAllFilters ? (y % 5) : 0;
    const rowOutOff = y * (1 + stride);
    rawScanlines[rowOutOff] = filterType;

    for (let i = 0; i < stride; i++) {
      const rawByte = curRow[i];
      const left = i >= channels ? curRow[i - channels] : 0;
      const up = prevRow[i];
      const upLeft = i >= channels ? prevRow[i - channels] : 0;
      let filtered = rawByte;
      if (filterType === 1) filtered = (rawByte - left) & 0xff;
      else if (filterType === 2) filtered = (rawByte - up) & 0xff;
      else if (filterType === 3) filtered = (rawByte - ((left + up) >> 1)) & 0xff;
      else if (filterType === 4) filtered = (rawByte - paeth(left, up, upLeft)) & 0xff;
      rawScanlines[rowOutOff + 1 + i] = filtered;
    }

    const tmp = prevRow;
    prevRow = curRow;
    curRow = tmp;
  }

  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // 8-bit depth
  ihdr[9] = colorType;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const compressedIdat = deflateSync(rawScanlines);
  return Buffer.concat([
    signature,
    makePngChunk('IHDR', ihdr),
    makePngChunk('IDAT', compressedIdat),
    makePngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function buildReal24BitBmpBuffer(width, height, pixelFn) {
  const rowStride = Math.floor((24 * width + 31) / 32) * 4;
  const pixelBytes = rowStride * height;
  const buf = Buffer.alloc(54 + pixelBytes);
  buf[0] = 0x42; // 'B'
  buf[1] = 0x4d; // 'M'
  buf.writeUInt32LE(buf.length, 2);
  buf.writeUInt32LE(54, 10);
  buf.writeUInt32LE(40, 14);
  buf.writeInt32LE(width, 18);
  buf.writeInt32LE(height, 22);
  buf.writeUInt16LE(1, 26);
  buf.writeUInt16LE(24, 28);
  buf.writeUInt32LE(0, 30);
  buf.writeUInt32LE(pixelBytes, 34);

  for (let y = 0; y < height; y++) {
    const bmpRow = height - 1 - y;
    const rowOff = 54 + bmpRow * rowStride;
    for (let x = 0; x < width; x++) {
      const [r, g, b] = pixelFn(x, y);
      const o = rowOff + x * 3;
      buf[o] = b & 0xff;
      buf[o + 1] = g & 0xff;
      buf[o + 2] = r & 0xff;
    }
  }
  return buf;
}

function wcagRatio(hexA, hexB) {
  const parse = (h) => [
    parseInt(h.slice(1, 3), 16),
    parseInt(h.slice(3, 5), 16),
    parseInt(h.slice(5, 7), 16),
  ];
  const lin = (c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  const l1 = lum(parse(hexA));
  const l2 = lum(parse(hexB));
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

// ---------------------------------------------------------------------------
// Mock DOM + Canvas2D Sandbox for Lifecycle & 0-rAF Verification
// ---------------------------------------------------------------------------

function createCanvasMockEnv({ hidden = false, reducedMotion = false } = {}) {
  const docListeners = new Map();
  const winListeners = new Map();
  const mqlListeners = new Set();
  const rafQueue = new Map();
  let nextRafId = 1;
  let rafCallCount = 0;
  let cancelRafCount = 0;
  const drawCalls = [];

  const mql = {
    matches: Boolean(reducedMotion),
    addEventListener(ev, fn) {
      if (ev === 'change') mqlListeners.add(fn);
    },
    removeEventListener(ev, fn) {
      if (ev === 'change') mqlListeners.delete(fn);
    },
  };

  function makeCtx2d() {
    return {
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 1,
      clearRect: (...args) => drawCalls.push(['clearRect', ...args]),
      fillRect: (...args) => drawCalls.push(['fillRect', ...args]),
      beginPath: () => drawCalls.push(['beginPath']),
      closePath: () => drawCalls.push(['closePath']),
      moveTo: (...args) => drawCalls.push(['moveTo', ...args]),
      lineTo: (...args) => drawCalls.push(['lineTo', ...args]),
      arc: (...args) => drawCalls.push(['arc', ...args]),
      fill: () => drawCalls.push(['fill']),
      stroke: () => drawCalls.push(['stroke']),
      createLinearGradient: () => ({ addColorStop: () => {} }),
      createRadialGradient: () => ({ addColorStop: () => {} }),
    };
  }

  let docRef = null;
  function makeElement(tag) {
    const attrs = new Map();
    const el = {
      tagName: String(tag || 'div').toUpperCase(),
      className: '',
      width: 300,
      height: 150,
      clientWidth: 800,
      clientHeight: 480,
      style: { cssText: '' },
      children: [],
      parentNode: null,
      ownerDocument: docRef,
      setAttribute: (k, v) => attrs.set(k, String(v)),
      getAttribute: (k) => attrs.get(k) ?? null,
      appendChild(child) {
        child.parentNode = el;
        el.children.push(child);
        return child;
      },
      insertBefore(child, refNode) {
        child.parentNode = el;
        const idx = refNode ? el.children.indexOf(refNode) : -1;
        if (idx >= 0) el.children.splice(idx, 0, child);
        else el.children.unshift(child);
        return child;
      },
      removeChild(child) {
        const idx = el.children.indexOf(child);
        if (idx >= 0) el.children.splice(idx, 1);
        child.parentNode = null;
        return child;
      },
      querySelector(sel) {
        if (sel === 'canvas.ds-art-stage-canvas') {
          return el.children.find((c) => c.tagName === 'CANVAS' && c.className === 'ds-art-stage-canvas') || null;
        }
        return null;
      },
      querySelectorAll() {
        return [];
      },
      addEventListener() {},
      removeEventListener() {},
      getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 480 }),
      getContext: (kind) => (kind === '2d' ? makeCtx2d() : null),
    };
    return el;
  }

  const win = {
    innerWidth: 1280,
    innerHeight: 720,
    devicePixelRatio: 1,
    matchMedia: () => mql,
    requestAnimationFrame(cb) {
      rafCallCount += 1;
      const id = nextRafId++;
      rafQueue.set(id, cb);
      return id;
    },
    cancelAnimationFrame(id) {
      cancelRafCount += 1;
      rafQueue.delete(id);
    },
    addEventListener(ev, fn) {
      if (!winListeners.has(ev)) winListeners.set(ev, new Set());
      winListeners.get(ev).add(fn);
    },
    removeEventListener(ev, fn) {
      winListeners.get(ev)?.delete(fn);
    },
  };

  const doc = {
    hidden: Boolean(hidden),
    defaultView: win,
    createElement: (tag) => makeElement(tag),
    getElementById: () => null,
    addEventListener(ev, fn) {
      if (!docListeners.has(ev)) docListeners.set(ev, new Set());
      docListeners.get(ev).add(fn);
    },
    removeEventListener(ev, fn) {
      docListeners.get(ev)?.delete(fn);
    },
  };
  docRef = doc;
  win.document = doc;

  const container = makeElement('div');

  return {
    doc,
    win,
    container,
    drawCalls,
    get rafCallCount() { return rafCallCount; },
    get cancelRafCount() { return cancelRafCount; },
    get pendingRafCount() { return rafQueue.size; },
    resetCounters() {
      rafCallCount = 0;
      cancelRafCount = 0;
      drawCalls.length = 0;
    },
    stepNextRaf(nowMs = 1000) {
      const first = rafQueue.entries().next();
      if (first.done) return false;
      const [id, cb] = first.value;
      rafQueue.delete(id);
      cb(nowMs);
      return true;
    },
    setHidden(flag) {
      doc.hidden = Boolean(flag);
      for (const fn of docListeners.get('visibilitychange') || []) {
        fn();
      }
    },
    setReducedMotion(flag) {
      mql.matches = Boolean(flag);
      for (const fn of mqlListeners) {
        fn({ matches: mql.matches });
      }
    },
    getListenerCount() {
      let total = mqlListeners.size;
      for (const set of docListeners.values()) total += set.size;
      for (const set of winListeners.values()) total += set.size;
      return total;
    },
  };
}

// ---------------------------------------------------------------------------
// 1. Natural Language Aesthetics & 6 Distinct Chinese Prompts
// ---------------------------------------------------------------------------

test('WO-4.1: parsePromptAesthetics & forgeThemePackage synthesize 6 distinct Chinese prompts with accessible palettes and 0 unsafe CSS', () => {
  const cases = [
    { prompt: '雨夜赛博霓虹深海街灯', expectedMood: 'rain-neon', expectedDark: true },
    { prompt: '宣纸水墨宋瓷天青烟雨', expectedMood: 'ink-mist', expectedDark: false },
    { prompt: '北极光雪夜冷冽星河', expectedMood: 'aurora-silk', expectedDark: true },
    { prompt: '落日琥珀暖砂秋叶晚霞', expectedMood: 'ember-dust', expectedDark: true },
    { prompt: '樱花薄雾清晨通透琉璃波光', expectedMood: 'prism-tide', expectedDark: false },
    { prompt: '森林青苔夏夜流萤低饱和高对比写代码护眼', expectedMood: 'ember-dust', expectedDark: true },
  ];

  const seenSlugs = new Set();
  const seenMoods = new Set();

  for (const item of cases) {
    const parsed = parsePromptAesthetics(item.prompt);
    assert.match(parsed.slug, ART_THEME_ID_RE, `slug "${parsed.slug}" must match ART_THEME_ID_RE`);
    assert.equal(parsed.moodFamily, item.expectedMood, `prompt "${item.prompt}" mood mismatch`);
    assert.equal(parsed.darkPreferred, item.expectedDark, `prompt "${item.prompt}" polarity mismatch`);
    assert.ok(parsed.displayName.length >= 2 && parsed.displayName.length <= 16);
    assert.ok(parsed.subtitle.length >= 4);
    assert.ok(parsed.baseHue >= 0 && parsed.baseHue < 360);
    assert.ok(!seenSlugs.has(parsed.slug), `slug "${parsed.slug}" should be distinct per prompt`);
    seenSlugs.add(parsed.slug);
    seenMoods.add(parsed.moodFamily);

    const forged = forgeThemePackage({ prompt: item.prompt });
    assert.equal(forged.ok, true);
    assert.equal(forged.id, parsed.slug);
    assert.equal(forged.moodFamily, item.expectedMood);
    assert.equal(forged.suggestedConfig.skinMode, 'art-canvas');
    assert.equal(forged.suggestedConfig.themeMode, item.expectedDark ? 'dark' : 'light');

    // Required sandbox files
    for (const reqFile of ['theme.json', 'palette.json', 'base.css', 'light.css', 'dark.css', 'hook.js']) {
      assert.equal(typeof forged.files[reqFile], 'string', `missing generated file ${reqFile}`);
      assert.ok(forged.files[reqFile].length > 30, `generated file ${reqFile} must be non-empty`);
    }

    // Readability contrast guarantee (crisp primary/secondary ink on both light & dark)
    assert.ok(wcagRatio(forged.palette.dark.fg, forged.palette.dark.bg) >= 10.0, 'dark fg must have >= 10:1 WCAG contrast');
    assert.ok(wcagRatio(forged.palette.dark.fg2, forged.palette.dark.bg) >= 6.5, 'dark fg2 must not be washed-out gray');
    assert.ok(wcagRatio(forged.palette.dark.muted, forged.palette.dark.bg) >= 4.5, 'dark muted must remain legible');
    assert.ok(wcagRatio(forged.palette.light.fg, forged.palette.light.bg) >= 10.0, 'light fg must have >= 10:1 WCAG contrast');
    assert.ok(wcagRatio(forged.palette.light.fg2, forged.palette.light.bg) >= 6.5, 'light fg2 must not be washed-out gray');
    assert.ok(wcagRatio(forged.palette.light.muted, forged.palette.light.bg) >= 4.5, 'light muted must remain legible');

    // Strict CSS sandbox safety checks
    for (const cssName of ['base.css', 'light.css', 'dark.css']) {
      const css = forged.files[cssName];
      assert.deepEqual(scanUnsafeCssText(css), [], `${cssName} must pass scanUnsafeCssText with 0 hits`);
      assert.doesNotMatch(css, /transition\s*:\s*all\b/i, `${cssName} must never contain transition: all`);
      assert.doesNotMatch(css, /https?:\/\//i, `${cssName} must never contain external http(s) URLs`);
      assert.doesNotMatch(css, /@import\b/i, `${cssName} must never contain @import`);
      assert.doesNotMatch(css, /:has\s*\(/i, `${cssName} must never contain :has()`);
    }

    // Hook security scan
    const hookCode = forged.files['hook.js'];
    assert.doesNotMatch(hookCode, /https?:\/\//i, 'hook.js must contain zero external URLs');
    assert.doesNotMatch(hookCode, /\b(localStorage|sessionStorage|indexedDB|document\.cookie)\b/, 'hook.js must not touch browser storage/cookies');
  }

  // Verify all 5 mood families were exercised across the 6 prompts
  assert.deepEqual([...seenMoods].sort(), [...MOOD_FAMILIES].sort());

  // Verify modifier tuning on prompt #6 ('低饱和高对比写代码护眼')
  const codingPrompt = parsePromptAesthetics('森林青苔夏夜流萤低饱和高对比写代码护眼');
  assert.equal(codingPrompt.contrastMode, 'high');
  assert.ok(codingPrompt.saturationScale < 0.75, `expected damped saturationScale, got ${codingPrompt.saturationScale}`);

  // Deterministic semantic hash fallback for arbitrary unknown text
  const freeA1 = parsePromptAesthetics('宇宙尽头的橘猫面包房 2099');
  const freeA2 = parsePromptAesthetics('宇宙尽头的橘猫面包房 2099');
  const freeB = parsePromptAesthetics('巴洛克发条天文台与黄铜星盘');
  assert.deepEqual(freeA1, freeA2, 'free-text fallback must be 100% deterministic');
  assert.notEqual(freeA1.slug, freeB.slug, 'distinct free-text inputs must yield distinct slugs');
  assert.match(freeA1.slug, ART_THEME_ID_RE);
});

// ---------------------------------------------------------------------------
// 2. Pure Local Image Buffer Extraction (PNG 5-Filter + BMP + JPEG + WebP)
// ---------------------------------------------------------------------------

test('WO-4.2: extractPaletteFromImageBuffer accurately defilters 5-filter PNG & BMP pixels and forges image-driven themes', () => {
  // 1) Dark 48x48 RGBA PNG cycling through all 5 scanline filters (None, Sub, Up, Average, Paeth)
  //    70% Deep Navy (#0d1829), 20% Vivid Coral Amber (#f56e28), 10% Jade Teal (#18b89a)
  const darkPng = buildRealPngBuffer(48, 48, (x, y) => {
    const idx = y * 48 + x;
    if (idx < Math.floor(48 * 48 * 0.70)) return [0x0d, 0x18, 0x29, 255];
    if (idx < Math.floor(48 * 48 * 0.90)) return [0xf5, 0x6e, 0x28, 255];
    return [0x18, 0xb8, 0x9a, 255];
  }, { colorType: 6, cycleAllFilters: true });

  const darkPal = extractPaletteFromImageBuffer(darkPng);
  assert.equal(darkPal.ok, true);
  assert.equal(darkPal.format, 'png');
  assert.equal(darkPal.width, 48);
  assert.equal(darkPal.height, 48);
  assert.equal(darkPal.dominantHex, '#0d1829', '5-filter PNG defiltering must recover exact dominant RGB');
  assert.equal(darkPal.accentHex, '#f56e28', '5-filter PNG defiltering must isolate high-chroma accent RGB');
  assert.equal(darkPal.secondaryHex, '#18b89a', '5-filter PNG defiltering must isolate 3rd cluster secondary RGB');
  assert.equal(darkPal.isDarkSuggested, true);

  // 2) Light 40x30 RGB (colorType=2) PNG: 78% Warm Washi Cream (#faf5eb) + 22% Cinnabar Crimson (#c93248)
  const lightPng = buildRealPngBuffer(40, 30, (x, y) => {
    return (x + y * 40) < Math.floor(40 * 30 * 0.78)
      ? [0xfa, 0xf5, 0xeb]
      : [0xc9, 0x32, 0x48];
  }, { colorType: 2, cycleAllFilters: true });

  const lightPal = extractPaletteFromImageBuffer(lightPng);
  assert.equal(lightPal.ok, true);
  assert.equal(lightPal.format, 'png');
  assert.equal(lightPal.width, 40);
  assert.equal(lightPal.height, 30);
  assert.equal(lightPal.dominantHex, '#faf5eb');
  assert.equal(lightPal.accentHex, '#c93248');
  assert.equal(lightPal.isDarkSuggested, false);

  // 3) Real 24-bit BMP pixel extraction
  const bmpBuf = buildReal24BitBmpBuffer(32, 24, (x) => (x < 24 ? [0x12, 0x1e, 0x2c] : [0x38, 0xd9, 0xa9]));
  const bmpPal = extractPaletteFromImageBuffer(bmpBuf);
  assert.equal(bmpPal.ok, true);
  assert.equal(bmpPal.format, 'bmp');
  assert.equal(bmpPal.width, 32);
  assert.equal(bmpPal.height, 24);
  assert.equal(bmpPal.dominantHex, '#121e2c');
  assert.equal(bmpPal.accentHex, '#38d9a9');
  assert.equal(bmpPal.isDarkSuggested, true);

  // 4) Valid JPEG header (SOI + SOF0 320x180 + SOS payload + EOI)
  const jpegBuf = Buffer.from([
    0xff, 0xd8, // SOI
    0xff, 0xc0, 0x00, 0x0b, 0x08, 0x00, 0xb4, 0x01, 0x40, 0x01, 0x01, 0x11, 0x00, // SOF0: 320x180
    0xff, 0xda, 0x00, 0x08, 0x01, 0x01, 0x00, 0x00, 0x3f, 0x00, // SOS
    0x24, 0x62, 0xb8, 0x30, 0x58, 0xc4, 0x90, 0x44, 0xd2, 0x28, 0x66, 0xb0, // entropy stream
    0xff, 0xd9, // EOI
  ]);
  const jpegPal = extractPaletteFromImageBuffer(jpegBuf);
  assert.equal(jpegPal.ok, true);
  assert.equal(jpegPal.format, 'jpeg');
  assert.equal(jpegPal.width, 320);
  assert.equal(jpegPal.height, 180);

  // 5) Valid WebP VP8L header (RIFF....WEBPVP8L, 256x144)
  const webpPayload = Buffer.alloc(24, 0);
  webpPayload[0] = 0x2f; // VP8L signature
  const packedDims = ((256 - 1) & 0x3fff) | (((144 - 1) & 0x3fff) << 14);
  webpPayload.writeUInt32LE(packedDims >>> 0, 1);
  for (let i = 5; i < webpPayload.length; i++) webpPayload[i] = (i * 47) & 0xff;
  const webpHeader = Buffer.alloc(20);
  webpHeader.write('RIFF', 0, 'ascii');
  webpHeader.writeUInt32LE(12 + webpPayload.length, 4);
  webpHeader.write('WEBP', 8, 'ascii');
  webpHeader.write('VP8L', 12, 'ascii');
  webpHeader.writeUInt32LE(webpPayload.length, 16);
  const webpPal = extractPaletteFromImageBuffer(Buffer.concat([webpHeader, webpPayload]));
  assert.equal(webpPal.ok, true);
  assert.equal(webpPal.format, 'webp');
  assert.equal(webpPal.width, 256);
  assert.equal(webpPal.height, 144);

  // 6) Image-only & Image+Prompt theme forging
  const imgOnlyForged = forgeThemePackage({ imageBuffer: darkPng });
  assert.equal(imgOnlyForged.ok, true);
  assert.match(imgOnlyForged.id, ART_THEME_ID_RE);
  assert.equal(imgOnlyForged.suggestedConfig.themeMode, 'dark');
  assert.ok(MOOD_FAMILIES.includes(imgOnlyForged.moodFamily));

  const hybridForged = forgeThemePackage({ prompt: '极光雪夜', imageBuffer: lightPng, title: '绯雪画卷' });
  assert.equal(hybridForged.ok, true);
  assert.equal(hybridForged.name, '绯雪画卷');
  assert.equal(hybridForged.moodFamily, 'aurora-silk');
});

// ---------------------------------------------------------------------------
// 3. Sandboxed Disk Persistence & Zero-Error Catalog Loading
// ---------------------------------------------------------------------------

test('WO-4.3: writeForgedThemeToDir persists all sandbox files and loads cleanly via loadUserArtThemes & resolveArtTheme', () => {
  const tmpRoot = mkdtempSync(join(tmpdir(), 'ds-theme-forge-'));
  try {
    const promptForged = forgeThemePackage({ prompt: '宋瓷烟雨宣纸护眼', id: 'celadon-rain-v5' });
    assert.equal(promptForged.ok, true);

    const pngBuf = buildRealPngBuffer(24, 24, (x) => (x < 18 ? [0x0f, 0x17, 0x2a, 255] : [0x38, 0xbd, 0xf8, 255]));
    const imageForged = forgeThemePackage({ imageBuffer: pngBuf, id: 'ocean-spark-v5', title: '沧海星芒' });
    assert.equal(imageForged.ok, true);

    const w1 = writeForgedThemeToDir(tmpRoot, promptForged);
    assert.equal(w1.ok, true, w1.error);
    assert.equal(w1.id, 'celadon-rain-v5');

    const w2 = writeForgedThemeToDir(tmpRoot, imageForged);
    assert.equal(w2.ok, true, w2.error);
    assert.equal(w2.id, 'ocean-spark-v5');

    for (const fileName of ['theme.json', 'palette.json', 'base.css', 'light.css', 'dark.css', 'hook.js']) {
      assert.ok(existsSync(join(w1.dir, fileName)), `expected ${fileName} on disk in ${w1.dir}`);
      assert.ok(existsSync(join(w2.dir, fileName)), `expected ${fileName} on disk in ${w2.dir}`);
    }

    const loaded = loadUserArtThemes(tmpRoot);
    assert.deepEqual(loaded.errors, [], 'loadUserArtThemes must report 0 errors');
    assert.equal(loaded.themes.length, 2);

    const all = listAllArtThemes(tmpRoot);
    assert.equal(all.errors.length, 0);
    assert.equal(all.themes.length, 6); // 4 built-in + 2 forged

    const resolved = resolveArtTheme('ocean-spark-v5', tmpRoot);
    assert.equal(resolved.id, 'ocean-spark-v5');
    assert.equal(resolved.name, '沧海星芒');
    assert.equal(resolved.builtin, false);
    assert.equal(resolved.hasLiveShader, true);
    assert.equal(resolved.palette.dark.bg, imageForged.palette.dark.bg);

    const compiledDarkCss = buildArtSceneThemeCss(resolved, true, { chatBackdrop: 'edge' });
    const compiledLightCss = buildArtSceneThemeCss(resolved, false, { chatBackdrop: 'blur' });
    assert.deepEqual(scanUnsafeCssText(compiledDarkCss), []);
    assert.deepEqual(scanUnsafeCssText(compiledLightCss), []);
    assert.doesNotMatch(compiledDarkCss, /transition\s*:\s*all\b/i);
  } finally {
    rmSync(tmpRoot, { recursive: true, force: true });
  }
});

// ---------------------------------------------------------------------------
// 4. Security Interception: Malicious Paths, Symlinks & Corrupted Images
// ---------------------------------------------------------------------------

test('WO-4.4: rejects path traversal, invalid theme IDs, symlink directories, empty inputs & corrupted images', () => {
  const tmpRoot = mkdtempSync(join(tmpdir(), 'ds-forge-sec-'));
  try {
    // Empty forge input
    assert.equal(forgeThemePackage({}).ok, false);

    // Malicious / invalid explicit IDs
    const badIds = ['../escape', '..\\escape', 'nested/id', 'UPPER_ID', '-leading-dash', 'bad space', 'null\0byte'];
    const validBase = forgeThemePackage({ prompt: '极光冰川' });
    assert.equal(validBase.ok, true);

    for (const badId of badIds) {
      const fRes = forgeThemePackage({ prompt: '极光冰川', id: badId });
      assert.equal(fRes.ok, false, `forgeThemePackage must reject bad id "${badId}"`);

      const tampered = { ...validBase, id: badId };
      const wRes = writeForgedThemeToDir(tmpRoot, tampered);
      assert.equal(wRes.ok, false, `writeForgedThemeToDir must reject bad id "${badId}"`);
    }
    assert.equal(existsSync(join(tmpRoot, '..', 'escape')), false, 'must never write outside userThemesDir');

    // Reject unlisted arbitrary file injection in forgeResult.files
    const injectedFiles = {
      ...validBase,
      id: 'safe-id',
      files: { ...validBase.files, 'evil.exe': 'MZ...' },
    };
    assert.equal(writeForgedThemeToDir(tmpRoot, injectedFiles).ok, false);

    // Reject symlink root & symlink theme target directory
    const realTarget = join(tmpRoot, 'real-outside');
    mkdirSync(realTarget, { recursive: true });
    const symRoot = join(tmpRoot, 'sym-root');
    let junctionOk = false;
    try {
      symlinkSync(realTarget, symRoot, 'junction');
      junctionOk = true;
    } catch {}
    if (junctionOk) {
      const symRootWrite = writeForgedThemeToDir(symRoot, validBase);
      assert.equal(symRootWrite.ok, false, 'must refuse writing into symlinked userThemesDir');

      const cleanThemesDir = join(tmpRoot, 'themes');
      mkdirSync(cleanThemesDir, { recursive: true });
      const symSub = join(cleanThemesDir, validBase.id);
      symlinkSync(realTarget, symSub, 'junction');
      const symSubWrite = writeForgedThemeToDir(cleanThemesDir, validBase);
      assert.equal(symSubWrite.ok, false, 'must refuse overwriting symlinked theme subdirectory');
    }

    // Corrupted / truncated image buffers
    const corruptCases = [
      null,
      Buffer.alloc(0),
      Buffer.from('not-an-image-at-all-1234567890'),
      // Truncated PNG
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00]),
      // PNG with corrupted zlib stream in IDAT
      (() => {
        const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
        const ihdr = Buffer.alloc(13);
        ihdr.writeUInt32BE(16, 0);
        ihdr.writeUInt32BE(16, 4);
        ihdr[8] = 8;
        ihdr[9] = 6;
        return Buffer.concat([sig, makePngChunk('IHDR', ihdr), makePngChunk('IDAT', Buffer.from([0xff, 0x00, 0x12, 0x34]))]);
      })(),
      // PNG with illegal scanline filter byte (99)
      (() => {
        const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
        const ihdr = Buffer.alloc(13);
        ihdr.writeUInt32BE(4, 0);
        ihdr.writeUInt32BE(4, 4);
        ihdr[8] = 8;
        ihdr[9] = 2;
        const badRaw = Buffer.alloc(4 * (1 + 12), 0);
        badRaw[0] = 99; // invalid filter type
        return Buffer.concat([sig, makePngChunk('IHDR', ihdr), makePngChunk('IDAT', deflateSync(badRaw))]);
      })(),
      // Truncated BMP
      Buffer.concat([Buffer.from('BM'), Buffer.alloc(60, 1)]),
      // Corrupted JPEG without SOF frame dimensions
      Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x04, 0x00, 0x00, 0xff, 0xd9]),
      // Corrupted WebP with bad VP8L signature byte
      Buffer.from('RIFF\x18\x00\x00\x00WEBPVP8L\x0c\x00\x00\x00\x00badpayload!!', 'binary'),
    ];

    for (let i = 0; i < corruptCases.length; i++) {
      const res = extractPaletteFromImageBuffer(corruptCases[i]);
      assert.equal(res.ok, false, `corrupt image case #${i} must return ok:false`);
      assert.equal(typeof res.error, 'string');
      if (corruptCases[i] !== null) {
        assert.equal(forgeThemePackage({ imageBuffer: corruptCases[i] }).ok, false);
      }
    }
  } finally {
    rmSync(tmpRoot, { recursive: true, force: true });
  }
});

// ---------------------------------------------------------------------------
// 5. Procedural Canvas2D `hook.js` Lifecycle, 5 Moods & Strict 0-rAF Idle
// ---------------------------------------------------------------------------

test('WO-4.5: generated hook.js renders all 5 mood families, obeys full lifecycle, integrates with art-runtime-core, and guarantees 0 rAF when static/hidden/reduced-motion', () => {
  const moodPrompts = [
    ['rain-neon', '赛博霓虹雨夜'],
    ['ink-mist', '宋瓷水墨宣纸'],
    ['aurora-silk', '极光雪夜星河'],
    ['ember-dust', '落日琥珀流金'],
    ['prism-tide', '冰川波光琉璃'],
  ];

  for (const [expectedMood, prompt] of moodPrompts) {
    const forged = forgeThemePackage({ prompt });
    assert.equal(forged.ok, true);
    assert.equal(forged.moodFamily, expectedMood);

    const env = createCanvasMockEnv({ hidden: false, reducedMotion: false });
    const hookFactory = new Function('ctx', 'agLiveScene', 'agBlobUrl', forged.files['hook.js']);
    const controller = hookFactory(null, null, null);

    assert.equal(controller.moodFamily, expectedMood);
    controller.mount(env.container, {
      theme: 'dark',
      dynamic: true,
      document: env.doc,
      window: env.win,
    });

    assert.equal(env.container.children.length, 1, 'mount must attach 1 canvas');
    assert.equal(controller.getStatus().mounted, true);
    assert.equal(controller.getStatus().animating, true);
    assert.equal(env.pendingRafCount, 1, 'dynamic active mount must schedule exactly 1 rAF');
    assert.ok(env.drawCalls.length > 5, `mood ${expectedMood} must execute Canvas2D draw primitives`);

    // Step 2 animation frames
    env.stepNextRaf(1016);
    env.stepNextRaf(1033);
    assert.ok(controller.getStatus().frameCount >= 3);

    // setTheme switches polarity cleanly
    controller.setTheme('light');
    assert.equal(controller.getStatus().mode, 'light');

    // pause() -> immediate cancelAnimationFrame & 0 pending rAF
    controller.pause();
    assert.equal(controller.getStatus().paused, true);
    assert.equal(controller.getStatus().animating, false);
    assert.equal(env.pendingRafCount, 0);
    env.resetCounters();
    assert.equal(env.stepNextRaf(1050), false);
    assert.equal(env.rafCallCount, 0, 'paused state must issue 0 rAF');

    // resume() -> restores animation
    controller.resume();
    assert.equal(controller.getStatus().animating, true);
    assert.equal(env.pendingRafCount, 1);

    // setDynamic(false) -> immediate 0 rAF
    controller.setDynamic(false);
    assert.equal(controller.getStatus().dynamic, false);
    assert.equal(controller.getStatus().animating, false);
    assert.equal(env.pendingRafCount, 0);
    env.resetCounters();
    assert.equal(env.rafCallCount, 0, 'dynamic:false must issue 0 rAF');

    // setDynamic(true) -> resumes
    controller.setDynamic(true);
    assert.equal(env.pendingRafCount, 1);

    // document.hidden = true -> immediate 0 rAF
    env.setHidden(true);
    assert.equal(controller.getStatus().animating, false);
    assert.equal(env.pendingRafCount, 0);
    env.resetCounters();
    assert.equal(env.rafCallCount, 0, 'hidden document must issue 0 rAF');

    // document.hidden = false -> auto-recovers
    env.setHidden(false);
    assert.equal(env.pendingRafCount, 1);

    // prefers-reduced-motion: reduce -> immediate 0 rAF
    env.setReducedMotion(true);
    assert.equal(controller.getStatus().animating, false);
    assert.equal(env.pendingRafCount, 0);
    env.resetCounters();
    assert.equal(env.rafCallCount, 0, 'prefers-reduced-motion must issue 0 rAF');

    // destroy() cleans up DOM & all listeners idempotently
    controller.destroy();
    controller.destroy();
    assert.equal(controller.getStatus().mounted, false);
    assert.equal(env.container.children.length, 0, 'destroy must remove canvas from container');
    assert.equal(env.getListenerCount(), 0, 'destroy must detach all event listeners');
    assert.equal(env.pendingRafCount, 0);
  }

  // Strict 0-rAF from initial mount under static, hidden, and reduced-motion conditions
  const sampleHook = forgeThemePackage({ prompt: '极光冰川' }).files['hook.js'];
  for (const [label, envOpts, mountOpts] of [
    ['dynamic=false', { hidden: false, reducedMotion: false }, { dynamic: false }],
    ['document.hidden=true', { hidden: true, reducedMotion: false }, { dynamic: true }],
    ['prefers-reduced-motion', { hidden: false, reducedMotion: true }, { dynamic: true }],
  ]) {
    const idleEnv = createCanvasMockEnv(envOpts);
    const ctrl = new Function(sampleHook)();
    ctrl.mount(idleEnv.container, { ...mountOpts, document: idleEnv.doc, window: idleEnv.win });
    assert.equal(idleEnv.rafCallCount, 0, `initial mount with ${label} must call requestAnimationFrame 0 times`);
    assert.equal(idleEnv.pendingRafCount, 0);
    ctrl.destroy();
  }

  // Verify direct compatibility with art-runtime-core.js `registerExternalHookSource`
  const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const runtimeSrc = readFileSync(join(projectRoot, 'src', 'prism', 'art-scenes', 'art-runtime-core.js'), 'utf8');
  const rtEnv = createCanvasMockEnv({ hidden: false, reducedMotion: true });
  const sandbox = {
    window: rtEnv.win,
    globalThis: null,
    document: rtEnv.doc,
    Math, Date, Number, String, Array, Object, WeakMap, Float32Array, Function, console,
  };
  sandbox.globalThis = sandbox;
  sandbox.window.window = rtEnv.win;
  vm.runInNewContext(runtimeSrc, sandbox, { filename: 'art-runtime-core.js' });
  const rt = sandbox.__PRISM_ART_RUNTIME__;
  assert.ok(rt, '__PRISM_ART_RUNTIME__ must initialize');
  const regOk = rt.registerExternalHookSource('forged-aurora-test', sampleHook, {});
  assert.equal(regOk, true, 'art-runtime-core must accept forged hookSource');
  const stageCtrl = rt.mountStage(rtEnv.container, { enabled: true, themeId: 'forged-aurora-test', dynamic: false }, true);
  assert.ok(stageCtrl);
  assert.equal(rtEnv.container.children.some((c) => c.className === 'ds-forged-art-canvas'), true);
  rt.unmountStage(rtEnv.container);
  assert.equal(rtEnv.container.children.some((c) => c.className === 'ds-forged-art-canvas'), false);
});
