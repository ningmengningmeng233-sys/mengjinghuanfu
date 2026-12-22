import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import {
  PNG_RECIPE_KEYWORD,
  computeCrc32,
  extractShareableRecipe,
  encodeShareCode,
  decodeShareCode,
  embedShareCodeInPng,
  extractShareCodeFromPng,
} from '../src/prism/shared/share-codec.mjs';

const PNG_SIG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const UTF8 = new TextEncoder();

function makePngChunk(typeAscii, dataBytes) {
  const data = dataBytes instanceof Uint8Array ? dataBytes : new Uint8Array(dataBytes || 0);
  const out = new Uint8Array(12 + data.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length, false);
  for (let i = 0; i < 4; i += 1) {
    out[4 + i] = typeAscii.charCodeAt(i);
  }
  out.set(data, 8);
  const crc = computeCrc32(out.subarray(4, 8 + data.length));
  view.setUint32(8 + data.length, crc, false);
  return out;
}

/** Build a genuine RFC 2083 1x1 transparent RGBA PNG with an optional extra chunk before IDAT. */
function buildRealMinimalPng(extraChunks = []) {
  // IHDR: 1x1, 8-bit, RGBA (color type 6), deflate, adaptive filter, no interlace
  const ihdrData = new Uint8Array([
    0x00, 0x00, 0x00, 0x01, // width = 1
    0x00, 0x00, 0x00, 0x01, // height = 1
    0x08, // bit depth = 8
    0x06, // color type = 6 (RGBA)
    0x00, // compression = 0
    0x00, // filter = 0
    0x00, // interlace = 0
  ]);
  // Valid zlib-compressed scanline [0x00, 0x00, 0x00, 0x00, 0x00]
  const idatData = new Uint8Array([
    0x78, 0x9c, 0x63, 0x60, 0x00, 0x02, 0x00, 0x00, 0x05, 0x00, 0x01,
  ]);
  const chunks = [
    makePngChunk('IHDR', ihdrData),
    ...extraChunks,
    makePngChunk('IDAT', idatData),
    makePngChunk('IEND', new Uint8Array(0)),
  ];
  const totalLen = 8 + chunks.reduce((acc, c) => acc + c.length, 0);
  const png = new Uint8Array(totalLen);
  png.set(PNG_SIG, 0);
  let off = 8;
  for (const c of chunks) {
    png.set(c, off);
    off += c.length;
  }
  return png;
}

function listPngChunks(pngBytes) {
  const view = new DataView(pngBytes.buffer, pngBytes.byteOffset, pngBytes.byteLength);
  const chunks = [];
  let off = 8;
  while (off + 12 <= pngBytes.length) {
    const len = view.getUint32(off, false);
    const type = String.fromCharCode(
      pngBytes[off + 4],
      pngBytes[off + 5],
      pngBytes[off + 6],
      pngBytes[off + 7],
    );
    const data = pngBytes.subarray(off + 8, off + 8 + len);
    const crc = view.getUint32(off + 8 + len, false);
    chunks.push({ type, len, data, crc, offset: off });
    off += 12 + len;
    if (type === 'IEND') break;
  }
  return chunks;
}

function craftSignedShareCodeFromRawJson(jsonStr, version = 1) {
  const b64 = Buffer.from(jsonStr, 'utf8')
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
  const body = `DS5-${version}-${b64}`;
  const crc = computeCrc32(UTF8.encode(body)).toString(16).padStart(8, '0');
  return `${body}-${crc}`;
}

test('share-codec.mjs is 100% browser + Node isomorphic with zero node:* imports', () => {
  const srcPath = fileURLToPath(new URL('../src/prism/shared/share-codec.mjs', import.meta.url));
  const source = readFileSync(srcPath, 'utf8');
  assert.doesNotMatch(source, /['"]node:/, 'must not import any node:* builtin');
  assert.doesNotMatch(source, /\brequire\s*\(/, 'must not use CommonJS require()');
  assert.doesNotMatch(source, /\bBuffer\./, 'must not depend on Node Buffer');
  assert.doesNotMatch(source, /\b(?:localStorage|sessionStorage|document\.cookie|fetch\s*\()/, 'must not access storage or network');
  assert.equal(PNG_RECIPE_KEYWORD, 'DreamSkin-Prism-v5');
});

test('IEEE 802.3 CRC-32 matches canonical test vectors (123456789 and PNG IEND)', () => {
  assert.equal(computeCrc32(UTF8.encode('123456789')), 0xcbf43926);
  assert.equal(computeCrc32(UTF8.encode('IEND')), 0xae426082);
});

test('all 6 skinModes round-trip losslessly across full aesthetic config + metadata', () => {
  const modeConfigs = [
    {
      name: 'optical',
      cfg: {
        skinMode: 'optical',
        themeMode: 'dark',
        colorScheme: 'catppuccin',
        accentMode: 'iris',
        customAccent: '#A58AF8',
        prismaticCoat: true,
        rimTone: 'iris',
        motionTier: 'standard',
        ambientIntensity: 0.75,
        vividness: 'vivid',
        codeFont: 'jetbrains',
        codeLigatures: true,
        autopilot: { enabled: true, focusOnDiff: true, focusOnTerminal: false, circadianShift: true, batterySaver: true, focusVeilBoost: 0.42 },
        codeHarmony: { enabled: true, strength: 0.84, minCodeLc: 82, minCommentLc: 60, terminalHarmony: true, cvdSafeDiff: true },
      },
      meta: { title: '猫布奇诺光学切面', author: 'Janson', note: '深色护眼高对比', tags: ['光学', '深色'] },
    },
    {
      name: 'wallpaper',
      cfg: {
        skinMode: 'wallpaper',
        themeMode: 'auto',
        colorScheme: 'nord',
        accentMode: 'custom',
        customAccent: '#88C0D0',
        wallTintMix: 0.12,
        preset: 'crystal',
        layoutMode: 'islands',
        islandGap: 12,
        workspacePad: 10,
        cornerStyle: 'soft',
        borders: 'subtle',
        glassSurfaces: true,
        glassOpacity: 0.42,
        glassBlur: 24,
        glassFidelity: 88,
        chatGlassFidelity: 84,
        codeReadabilityMode: 'frosted',
        scrimOpacity: 0.24,
        grainAlpha: 0.035,
        filterPreset: 'cool',
        appearance: {
          liquidGlass: {
            glassMaterial: 'clear-lens',
            tint: 'rgba(136, 192, 208, 0.22)',
            blur: 22,
            bend: -0.35,
            depth: 0.62,
            dispersion: 0.48,
            zoom: 1.15,
            rimShine: 0.88,
            cornerShape: 'round',
            pressStretch: 'none',
            refraction: 'on',
          },
        },
      },
      meta: { title: '极地清透液态玻璃', author: 'NordFan' },
    },
    {
      name: 'hybrid',
      cfg: {
        skinMode: 'hybrid',
        themeMode: 'dark',
        colorScheme: 'tokyo-night',
        accentMode: 'cobalt',
        modules: {
          wallpaperLayer: true,
          glassLayer: true,
          opticalPalette: true,
          opticalFacet: true,
          rippleField: true,
          microMotion: true,
          pixelCompanion: false,
          telemetryCapsules: true,
          effortAndPicker: true,
          timelineAndBubbles: true,
          launchPanel: false,
          workbenchSuite: true,
        },
        userBubbleStyle: 'aura',
        bubbleThemeColor: '#7AA2F7',
        customBubbleColorEnabled: true,
        scrimCurve: 'linear',
        blueNoiseGrain: false,
        apcaTargetLc: 90,
      },
      meta: { title: '东京夜混搭全能版', createdAt: '2026-12-19' },
    },
    {
      name: 'codex-minimal',
      cfg: {
        skinMode: 'codex-minimal',
        themeMode: 'light',
        colorScheme: 'codex-pure-white',
        accentMode: 'palette',
        codexNativeGeometry: true,
        lightPreset: 'codex',
        darkAuraStyle: 'minimal',
        density: 'spacious',
        sidebarCompact: true,
        glassSurfaces: false,
        codeReadabilityMode: 'solid',
        autopilot: { enabled: false, focusOnDiff: false, focusOnTerminal: false, circadianShift: false, batterySaver: true, focusVeilBoost: 0.1 },
      },
      meta: { title: 'Codex 纯白极简办公' },
    },
    {
      name: 'rhine-lab',
      cfg: {
        skinMode: 'rhine-lab',
        themeMode: 'dark',
        colorScheme: 'rhine-dark',
        accentMode: 'amber',
        rhine: {
          enabled: true,
          accent: 'crimson',
          accentColor: '#e8606f',
          base: 'neutral',
          chatBackground: 'lone-trail',
          uiDetails: true,
          clickReticle: false,
        },
        codeHarmony: { enabled: true, strength: 0.65, minCodeLc: 78, minCommentLc: 56, terminalHarmony: false, cvdSafeDiff: true },
      },
      meta: { title: '莱茵孤星星轨终端', note: '绯红工业风' },
    },
    {
      name: 'art-canvas',
      cfg: {
        skinMode: 'art-canvas',
        themeMode: 'dark',
        colorScheme: 'warm-carbon',
        accentMode: 'rose',
        artScene: {
          enabled: true,
          themeId: 'eclipse',
          chatBackdrop: 'immersed',
          dynamic: true,
          interactive: false,
          quality: 'ultra',
          resolution: 'native',
          cleanChat: false,
          veilOpacity: 0.66,
        },
        autopilot: { enabled: true, focusOnDiff: true, focusOnTerminal: true, circadianShift: true, batterySaver: true, focusVeilBoost: 0.45 },
      },
      meta: { title: '暗蚀深空沉浸画境', tags: ['星空', 'WebGL2'] },
    },
  ];

  for (const item of modeConfigs) {
    const expectedRecipe = extractShareableRecipe(item.cfg, item.meta);
    const code = encodeShareCode(item.cfg, item.meta);

    assert.match(code, /^DS5-1-[A-Za-z0-9_-]+-[0-9a-f]{8}$/, `${item.name} code format valid`);
    assert.ok(code.length < 700, `${item.name} code stays compact (got ${code.length} chars)`);

    const decoded = decodeShareCode(code);
    assert.equal(decoded.ok, true, `${item.name} decode ok: ${decoded.error || ''}`);
    assert.equal(decoded.code, code);
    assert.deepEqual(decoded.recipe, expectedRecipe, `${item.name} recipe exact round-trip`);
    assert.deepEqual(decoded.meta, item.meta, `${item.name} meta exact round-trip`);

    // Deterministic re-encoding check
    assert.equal(encodeShareCode(decoded.recipe, decoded.meta), code);
  }
});

test('explicitly disabling rhine/artScene in their native modes round-trips cleanly', () => {
  const rhDisabled = { skinMode: 'rhine-lab', rhine: { enabled: false } };
  const decRh = decodeShareCode(encodeShareCode(rhDisabled));
  assert.equal(decRh.ok, true);
  assert.equal(decRh.recipe.skinMode, 'rhine-lab');
  assert.equal(decRh.recipe.rhine.enabled, false);

  const artDisabled = { skinMode: 'art-canvas', artScene: { enabled: false, themeId: 'custom_ink-01' } };
  const decArt = decodeShareCode(encodeShareCode(artDisabled));
  assert.equal(decArt.ok, true);
  assert.equal(decArt.recipe.skinMode, 'art-canvas');
  assert.equal(decArt.recipe.artScene.enabled, false);
  assert.equal(decArt.recipe.artScene.themeId, 'custom_ink-01');
});

test('privacy stripping removes all local paths, device IDs, and rhine identity by default', () => {
  const sensitiveConfig = {
    skinMode: 'rhine-lab',
    themeMode: 'dark',
    colorScheme: 'rhine-dark',
    wallpaperPath: 'C:\\Users\\Alice\\Pictures\\private-photo.png',
    customDir: 'D:\\Secret\\Themes',
    uploadDir: 'C:\\Users\\Alice\\AppData\\uploads',
    cacheDir: 'C:\\Users\\Alice\\AppData\\cache',
    customFolders: ['E:\\MyWallpapers'],
    activeWallpaperId: 'local-file-hash-9999',
    wallpaperId: 'local-file-hash-9999',
    panelBgLight: 'C:\\Users\\Alice\\bg-light.jpg',
    panelBgDark: 'C:\\Users\\Alice\\bg-dark.jpg',
    deviceId: 'DESKTOP-ALICE-001',
    machineId: 'uuid-secret-machine',
    hostname: 'alice-workstation',
    debugPort: 9444,
    favorites: ['secret-wp-1'],
    launchPanel: { wallpaper: 'C:\\Users\\Alice\\launch.png' },
    sqliteAnalytics: { sshHosts: ['root@10.0.0.42'] },
    rhine: {
      enabled: true,
      accent: 'ocean',
      base: 'warm',
      chatBackground: 'prism',
      clickReticle: true,
      identityName: 'Alice Secret',
      identity: 'ALICE LAB',
      identityId: 'EMP-9527',
      accessLevel: '5',
      rhineCode: 'SECRET-CODE',
      rhineTitle: 'PRIVATE',
      rhineSubtitle: 'DO NOT SHARE',
    },
  };

  const recipe = extractShareableRecipe(sensitiveConfig);
  const serialized = JSON.stringify(recipe);
  for (const forbidden of [
    'wallpaperPath',
    'customDir',
    'uploadDir',
    'cacheDir',
    'customFolders',
    'activeWallpaperId',
    'panelBgLight',
    'deviceId',
    'machineId',
    'alice-workstation',
    '10.0.0.42',
    'private-photo.png',
    'Alice Secret',
    'ALICE LAB',
    'EMP-9527',
    'SECRET-CODE',
  ]) {
    assert.equal(serialized.includes(forbidden), false, `must strip sensitive token: ${forbidden}`);
  }
  assert.equal('identityName' in recipe.rhine, false);
  assert.equal('identity' in recipe.rhine, false);
  assert.equal('identityId' in recipe.rhine, false);

  const code = encodeShareCode(sensitiveConfig);
  const decoded = decodeShareCode(code);
  assert.equal(decoded.ok, true);
  assert.deepEqual(decoded.recipe, recipe);

  // Explicit opt-in via meta.includeIdentity === true preserves rhine identity fields
  const withIdCode = encodeShareCode(sensitiveConfig, { includeIdentity: true, title: '带身份牌' });
  const decWithId = decodeShareCode(withIdCode);
  assert.equal(decWithId.ok, true);
  assert.equal(decWithId.recipe.rhine.identityName, 'Alice Secret');
  assert.equal(decWithId.recipe.rhine.identity, 'ALICE LAB');
  assert.equal(decWithId.recipe.rhine.identityId, 'EMP-9527');
  assert.equal(decWithId.meta.title, '带身份牌');
  assert.equal('includeIdentity' in decWithId.meta, false);
});

test('extracts DS5-1 share code embedded inside Chinese chat messages & punctuation', () => {
  const cfg = {
    skinMode: 'art-canvas',
    themeMode: 'dark',
    colorScheme: 'rose-pine',
    artScene: { enabled: true, themeId: 'washi', chatBackdrop: 'blur', veilOpacity: 0.72, quality: 'ultra' },
    autopilot: { enabled: true, circadianShift: true, focusVeilBoost: 0.38 },
  };
  const code = encodeShareCode(cfg, { title: '宣墨护眼方案', note: '含中文与符号-测试_123' });

  const chatMessages = [
    `兄弟们这套配色太舒服了：${code} 直接复制进工作台就能一秒抄作业！`,
    `试试这个「${code}」很好看`,
    `推荐配置\n\`\`\`\n${code}\n\`\`\`\n用完告诉我效果`,
    `前文无空格${code}后文紧跟中文`,
    `先说个无效的 DS5-broken 再给真正的 ${code}，应该精准提取后面的！`,
  ];

  for (const msg of chatMessages) {
    const res = decodeShareCode(msg);
    assert.equal(res.ok, true, `failed to extract from message: ${msg} (${res.error || ''})`);
    assert.equal(res.code, code);
    assert.equal(res.recipe.skinMode, 'art-canvas');
    assert.equal(res.recipe.colorScheme, 'rose-pine');
    assert.equal(res.recipe.artScene.veilOpacity, 0.72);
    assert.equal(res.meta.title, '宣墨护眼方案');
  }
});

test('single-character tampering at EVERY position of DS5-1 code is intercepted', () => {
  const code = encodeShareCode({
    skinMode: 'rhine-lab',
    themeMode: 'dark',
    colorScheme: 'rhine-dark',
    rhine: { enabled: true, accent: 'life', base: 'official', chatBackground: 'horizon', clickReticle: false },
  });

  for (let i = 0; i < code.length; i += 1) {
    const orig = code[i];
    const replacement = orig === 'a' ? 'b' : orig === '1' ? '2' : orig === '-' ? '_' : 'a';
    const tampered = code.slice(0, i) + replacement + code.slice(i + 1);
    const res = decodeShareCode(tampered);
    assert.equal(res.ok, false, `tampering index ${i} ('${orig}' -> '${replacement}') must fail`);
    assert.ok(typeof res.error === 'string' && res.error.length > 0, 'must return clear Chinese error');
  }
});

test('decodeShareCode intercepts over-length, malformed, prototype pollution, and illegal field types', () => {
  // Non-string & empty
  for (const bad of [null, undefined, 123, {}, [], '', '   ', '这里没有任何口令']) {
    const r = decodeShareCode(bad);
    assert.equal(r.ok, false);
    assert.ok(r.error.length > 0);
  }

  // Over-length text & over-length token
  const giantText = 'A'.repeat(20000);
  assert.equal(decodeShareCode(giantText).ok, false);
  const giantToken = `DS5-1-${'A'.repeat(4200)}-00000000`;
  assert.equal(decodeShareCode(giantToken).ok, false);

  // Unsupported version with valid CRC
  const v2Code = craftSignedShareCodeFromRawJson('{"m":0}', 2);
  const v2Res = decodeShareCode(v2Code);
  assert.equal(v2Res.ok, false);
  assert.match(v2Res.error, /版本/);

  // Crafted valid-CRC payloads with illegal schema/types/keys
  const illegalPayloads = [
    '[]',
    '"just-a-string"',
    '{}', // missing m
    '{"m":99}', // out-of-range skinMode
    '{"m":"invalid-mode"}',
    '{"m":0,"wallpaperPath":"/etc/passwd"}', // unauthorized key
    '{"m":0,"__proto__":{"polluted":true}}', // prototype pollution
    '{"m":0,"go":"not-a-number"}', // illegal glassOpacity type
    '{"m":0,"go":99.5}', // out-of-range glassOpacity
    '{"m":0,"ca":"javascript:alert(1)"}', // invalid hex color
    '{"m":0,"md":-1}', // invalid bitmask
    '{"m":0,"md":999999}', // bitmask overflow
    '{"m":0,"rh":[]}', // rhine not object
    '{"m":0,"rh":{"evil":1}}', // unknown nested key
    '{"m":0,"ar":{"t":"../etc/passwd"}}', // path traversal in artScene.themeId
    '{"m":0,"ap":{"vb":9.9}}', // out-of-range focusVeilBoost
    '{"m":0,"ch":{"cl":"high"}}', // non-number minCodeLc
    '{"m":0,"lg":{"t":"url(https://evil.com/x.png)"}}', // CSS URL injection in liquidGlass.tint
    '{"m":0,"_":{"t":"<script>alert(1)</script>"}}', // disallowed chars in meta
  ];

  for (const rawJson of illegalPayloads) {
    const forged = craftSignedShareCodeFromRawJson(rawJson, 1);
    const res = decodeShareCode(forged);
    assert.equal(res.ok, false, `forged payload ${rawJson} must be rejected`);
    assert.ok(typeof res.error === 'string' && res.error.length > 0);
  }
  assert.equal(({}).polluted, undefined, 'Object.prototype must never be polluted');
});

test('RFC 2083 PNG tEXt embedding, extraction, preservation of other chunks, and idempotent overwrite', () => {
  const authorChunk = makePngChunk('tEXt', UTF8.encode('Author\0DreamSkin Studio'));
  const basePng = buildRealMinimalPng([authorChunk]);

  const recipe1Cfg = {
    skinMode: 'rhine-lab',
    themeMode: 'dark',
    colorScheme: 'rhine-dark',
    rhine: { enabled: true, accent: 'crimson', base: 'neutral', chatBackground: 'prism', clickReticle: true },
    autopilot: { enabled: true, circadianShift: true, focusVeilBoost: 0.4 },
    codeHarmony: { enabled: true, strength: 0.8, minCodeLc: 80 },
  };
  const code1 = encodeShareCode(recipe1Cfg, { title: '海报配方一', author: 'TestLab' });

  // 1. Embed into PNG
  const embedded1 = embedShareCodeInPng(basePng, code1);
  assert.ok(embedded1 instanceof Uint8Array);
  assert.ok(embedded1.length > basePng.length);

  // Verify chunk ordering: IHDR -> Author tEXt -> IDAT -> DreamSkin-Prism-v5 tEXt -> IEND
  const chunks1 = listPngChunks(embedded1);
  assert.equal(chunks1[0].type, 'IHDR');
  assert.equal(chunks1[chunks1.length - 1].type, 'IEND');
  assert.equal(chunks1[chunks1.length - 2].type, 'tEXt');

  const dsChunks1 = chunks1.filter((c) => {
    if (c.type !== 'tEXt') return false;
    const nul = c.data.indexOf(0);
    const kw = new TextDecoder().decode(c.data.subarray(0, nul));
    return kw === PNG_RECIPE_KEYWORD;
  });
  assert.equal(dsChunks1.length, 1, 'exactly one DreamSkin-Prism-v5 tEXt chunk');

  // Verify unrelated Author tEXt chunk is preserved
  const authorChunks = chunks1.filter((c) => {
    if (c.type !== 'tEXt') return false;
    const nul = c.data.indexOf(0);
    return new TextDecoder().decode(c.data.subarray(0, nul)) === 'Author';
  });
  assert.equal(authorChunks.length, 1, 'existing non-DreamSkin tEXt chunk preserved');

  // Verify PNG chunk CRC-32 of inserted tEXt chunk
  const c = dsChunks1[0];
  const expectedChunkCrc = computeCrc32(embedded1.subarray(c.offset + 4, c.offset + 8 + c.len));
  assert.equal(c.crc, expectedChunkCrc);

  // 2. Extract and verify recipe + meta match (both Uint8Array and ArrayBuffer inputs)
  const extracted1 = extractShareCodeFromPng(embedded1);
  assert.equal(extracted1.ok, true);
  assert.equal(extracted1.shareCode, code1);
  assert.deepEqual(extracted1.recipe, extractShareableRecipe(recipe1Cfg));
  assert.deepEqual(extracted1.meta, { title: '海报配方一', author: 'TestLab' });

  const extractedFromAb = extractShareCodeFromPng(embedded1.buffer.slice(embedded1.byteOffset, embedded1.byteOffset + embedded1.byteLength));
  assert.equal(extractedFromAb.ok, true);
  assert.equal(extractedFromAb.shareCode, code1);

  // 3. Idempotent re-embed of SAME code -> byte-for-byte identical, zero bloat
  const embeddedSameAgain = embedShareCodeInPng(embedded1, code1);
  assert.equal(embeddedSameAgain.length, embedded1.length, 're-embedding same code must not grow PNG');
  assert.deepEqual(embeddedSameAgain, embedded1, 're-embedding same code is byte-for-byte identical');

  // 4. Idempotent overwrite with NEW code -> replaces old chunk cleanly without stacking
  const recipe2Cfg = {
    skinMode: 'art-canvas',
    themeMode: 'light',
    colorScheme: 'warm-alabaster',
    artScene: { enabled: true, themeId: 'monolith', chatBackdrop: 'edge', veilOpacity: 0.85, quality: 'high' },
  };
  const code2 = encodeShareCode(recipe2Cfg, { title: '海报配方二' });
  const embedded2 = embedShareCodeInPng(embedded1, code2);
  const chunks2 = listPngChunks(embedded2);
  const dsChunks2 = chunks2.filter((ch) => {
    if (ch.type !== 'tEXt') return false;
    const nul = ch.data.indexOf(0);
    return new TextDecoder().decode(ch.data.subarray(0, nul)) === PNG_RECIPE_KEYWORD;
  });
  assert.equal(dsChunks2.length, 1, 'overwrite must keep exactly one DreamSkin-Prism-v5 chunk');

  const extracted2 = extractShareCodeFromPng(embedded2);
  assert.equal(extracted2.ok, true);
  assert.equal(extracted2.shareCode, code2);
  assert.deepEqual(extracted2.recipe, extractShareableRecipe(recipe2Cfg));
  assert.deepEqual(extracted2.meta, { title: '海报配方二' });
});

test('extractShareCodeFromPng defends against non-PNG, truncated, out-of-bounds length, and corrupted CRC', () => {
  const basePng = buildRealMinimalPng();
  const validCode = encodeShareCode({ skinMode: 'optical', colorScheme: 'nord' });
  const embedded = embedShareCodeInPng(basePng, validCode);

  // Non-binary / empty / non-PNG
  for (const bad of [null, undefined, '', 42, {}, new Uint8Array(0), UTF8.encode('not a png'), new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10])]) {
    const r = extractShareCodeFromPng(bad);
    assert.equal(r.ok, false);
    assert.ok(r.error.length > 0);
  }

  // Valid PNG without recipe
  const noRecipe = extractShareCodeFromPng(basePng);
  assert.equal(noRecipe.ok, false);
  assert.match(noRecipe.error, /未包含/);

  // Truncated PNG at various cut points
  for (const cut of [4, 8, 12, 20, 32, embedded.length - 1, embedded.length - 12]) {
    const truncated = embedded.slice(0, cut);
    const r = extractShareCodeFromPng(truncated);
    assert.equal(r.ok, false, `truncated PNG at ${cut} bytes must fail cleanly`);
    assert.ok(r.error.length > 0);
  }

  // Adversarial out-of-bounds chunk length bomb (0xFFFFFFFF and 0x7FFFFFFF)
  for (const bombLen of [0xffffffff, 0x7fffffff, 0x00ffffff]) {
    const bomb = basePng.slice();
    const view = new DataView(bomb.buffer);
    // Corrupt IDAT chunk length (right after 8B sig + 25B IHDR = offset 33)
    view.setUint32(33, bombLen, false);
    const r = extractShareCodeFromPng(bomb);
    assert.equal(r.ok, false, `length bomb 0x${bombLen.toString(16)} must fail safely`);
    assert.ok(r.error.length > 0);
  }

  // Byte corruption inside embedded tEXt chunk -> PNG CRC-32 mismatch
  const corruptedText = embedded.slice();
  const chunks = listPngChunks(corruptedText);
  const textChunk = chunks.find((c) => c.type === 'tEXt');
  corruptedText[textChunk.offset + 8 + textChunk.len - 1] ^= 0x01;
  const crcFail = extractShareCodeFromPng(corruptedText);
  assert.equal(crcFail.ok, false);
  assert.match(crcFail.error, /CRC-32/);

  // Valid PNG tEXt CRC, but inner DS5 code tampered -> decodeShareCode intercepts
  const badDsCode = `${validCode.slice(0, -1)}${validCode.endsWith('0') ? '1' : '0'}`;
  const fakeTextChunk = makePngChunk('tEXt', UTF8.encode(`${PNG_RECIPE_KEYWORD}\0${badDsCode}`));
  const pngWithTamperedCode = buildRealMinimalPng([fakeTextChunk]);
  const innerFail = extractShareCodeFromPng(pngWithTamperedCode);
  assert.equal(innerFail.ok, false);
  assert.match(innerFail.error, /CRC-32|校验/);

  // embedShareCodeInPng throws clear errors on invalid PNG or invalid code
  assert.throws(() => embedShareCodeInPng(new Uint8Array([1, 2, 3]), validCode), /PNG/);
  assert.throws(() => embedShareCodeInPng(basePng, 'DS5-1-invalid-00000000'), /分享口令/);
});
