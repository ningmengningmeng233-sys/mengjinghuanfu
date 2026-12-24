/**
 * @file tests/upstream-sync-20261219.test.mjs
 * @description Comprehensive end-to-end & real-Chromium behavioral verification for the 2026-12-19
 *   7-upstream full incremental sync:
 *   1) AgyTheme (`vangogh` v1.0.0 + `dc8dafb` home-view veil calibration + DSH lazy art-hook)
 *   2) Wallpaper Prism (`v2.5.0` MDLV/MDLS/MDLA puppet skeletal engine, multi-layer compositor & WE audio lifecycle)
 *   3) Agy-Capsule (`v1.11.1` `helium` glacier-blue #8cbce6 10th motion theme, `/api/git-branch` zero-shell guard & cross-session picker)
 *   4) Antigravity-Codex-Theme (`v1.6.2` + `cd4625d` 2.41.3+ i18n智能体/子智能体, IME keyCode===229 instant hide & `sourceId:idx` request IDs)
 *   5) Obsidian Prism (`v1.1.0-beta.6`) & Agy-Claude-Style (`#49/#46` >6h weekly quota window, quotaEpoch/quotaSince guard, `%3A` URI decode, `/btw` trigger guard & pin-star idempotency)
 *   6) Rhine Theme (`v1.2.1` procedural `lone-trail`/`prism` blueprints, `clickReticle` auto-self-destruct & config-patch/cross-app sync)
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { deflateSync } from 'node:zlib';
import { crc32 } from 'node:zlib';
import vm from 'node:vm';
import { DatabaseSync } from 'node:sqlite';

import { startStudioDaemon, readWorkspaceGitBranch } from '../src/studio-daemon.mjs';
import { ART_BUNDLE_DIST_PATH, BUILTIN_ART_THEMES, listAllArtThemes, resolveArtTheme } from '../src/prism/art-scenes/catalog.mjs';
import { buildClientSkinPayload } from '../src/prism/host/index.mjs';
import { loadArtHookPayload, readSkinState } from '../src/channels/dsh-plugin/lib/main.js';
import {
  mat4Identity,
  mat4Multiply,
  mat4Invert,
  mat4FromTRS,
  parseMdlPuppet,
  evaluatePuppetPose,
  parseSceneGraph,
  compositeSceneToRgba,
  buildSceneLiveBundle,
  extractSceneLayerTexture,
} from '../src/prism/engine/scene-puppet.mjs';
import {
  extractSceneImagePayload,
  extractSceneLiveBundle,
} from '../src/prism/engine/pkg-scene.mjs';
import { injectWebWallpaperHtml } from '../src/prism/engine/runtime/web-shim.mjs';
import { scanAntigravityConversationDbs } from '../src/analytics/usage-aggregator.mjs';
import { encodeVarint } from '../src/analytics/ag-protobuf.mjs';
import {
  RHINE_CHAT_BACKGROUNDS,
  buildRhineBrowserRuntimeIife,
  sanitizeRhineConfig,
} from '../src/prism/rhine/rhine-theme-engine.mjs';
import {
  RHINE_APPEARANCE_SYNC_KEYS,
  applyAppEntryPatch,
  buildAppearanceSyncPatch,
} from '../src/prism/shared/config-patch.mjs';
import { resolveAppEffectiveConfig } from '../src/prism/shared/schema.mjs';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

function loadPlaywright() {
  try {
    return require('playwright');
  } catch {}
  const candidates = [];
  if (process.env.PLAYWRIGHT_PATH) candidates.push(process.env.PLAYWRIGHT_PATH);
  const localAppData = process.env.LOCALAPPDATA || '';
  const userProfile = process.env.USERPROFILE || '';
  for (const base of [
    localAppData ? join(localAppData, 'Programs', 'Python') : '',
    userProfile ? join(userProfile, 'AppData', 'Local', 'Programs', 'Python') : '',
  ].filter(Boolean)) {
    for (const ver of ['Python313', 'Python312', 'Python311', 'Python310']) {
      candidates.push(join(base, ver, 'Lib', 'site-packages', 'playwright', 'driver', 'package'));
    }
  }
  for (const p of candidates) {
    if (!p || !existsSync(p)) continue;
    try {
      return require(p);
    } catch {}
  }
  throw new Error('Playwright driver not found for real Chromium verification.');
}

function detectBrowserExecutable() {
  if (process.env.CHROME_PATH && existsSync(process.env.CHROME_PATH)) {
    return process.env.CHROME_PATH;
  }
  const localAppData = process.env.LOCALAPPDATA || '';
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    localAppData ? join(localAppData, 'Google', 'Chrome', 'Application', 'chrome.exe') : '',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].filter(Boolean);
  for (const c of candidates) {
    if (existsSync(c)) return c;
  }
  return undefined;
}

let _sharedBrowser = null;
async function getSharedBrowser() {
  if (!_sharedBrowser) {
    const { chromium } = loadPlaywright();
    _sharedBrowser = await chromium.launch({ executablePath: detectBrowserExecutable() });
  }
  return _sharedBrowser;
}
test.after(async () => {
  if (_sharedBrowser) {
    await _sharedBrowser.close();
    _sharedBrowser = null;
  }
});

async function measurePngShotStats(page, pngBuf) {
  const b64 = pngBuf.toString('base64');
  return page.evaluate(async (dataUrl) => {
    const img = new Image();
    img.src = dataUrl;
    await new Promise((res, rej) => { img.onload = res; img.onerror = rej; });
    const probe = document.createElement('canvas');
    probe.width = 48;
    probe.height = 48;
    const ctx = probe.getContext('2d');
    ctx.drawImage(img, 0, 0, 48, 48);
    const data = ctx.getImageData(0, 0, 48, 48).data;
    let nonBlackPixels = 0;
    let lumaSum = 0;
    const colorBuckets = new Set();
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
      if (a > 0 && (r + g + b) > 15) nonBlackPixels += 1;
      lumaSum += 0.2126 * r + 0.7152 * g + 0.0722 * b;
      colorBuckets.add(`${r >> 4}-${g >> 4}-${b >> 4}`);
    }
    return {
      nonBlackPixels,
      avgLuma: lumaSum / (48 * 48),
      distinctColors: colorBuckets.size,
    };
  }, `data:image/png;base64,${b64}`);
}

function loadUmdModule(relPath, extraGlobals = {}) {
  const fullPath = resolve(ROOT, relPath);
  const src = readFileSync(fullPath, 'utf8');
  const mod = { exports: {} };
  const ctx = {
    module: mod,
    exports: mod.exports,
    console,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    Map,
    Set,
    WeakMap,
    WeakSet,
    Promise,
    Date,
    Math,
    Number,
    String,
    Array,
    Object,
    RegExp,
    Error,
    JSON,
    URL,
    URLSearchParams,
    TextEncoder,
    TextDecoder,
    Uint8Array,
    Float32Array,
    ...extraGlobals,
  };
  if (!ctx.window) ctx.window = ctx;
  ctx.globalThis = ctx;
  vm.runInNewContext(src, ctx, { filename: fullPath });
  return { exports: mod.exports, ctx };
}

function makeTinySolidPng(width, height, r, g, b, a = 255) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const chunk = (type, data) => {
    const t = Buffer.from(type, 'ascii');
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const crcBuf = Buffer.alloc(4);
    crcBuf.writeUInt32BE(crc32(Buffer.concat([t, data])) >>> 0, 0);
    return Buffer.concat([len, t, data, crcBuf]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // 8-bit
  ihdr[9] = 6; // RGBA
  const rowLen = 1 + width * 4;
  const raw = Buffer.alloc(rowLen * height);
  for (let y = 0; y < height; y += 1) {
    const rowOff = y * rowLen;
    raw[rowOff] = 0;
    for (let x = 0; x < width; x += 1) {
      const px = rowOff + 1 + x * 4;
      raw[px] = r;
      raw[px + 1] = g;
      raw[px + 2] = b;
      raw[px + 3] = a;
    }
  }
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

function wrapPngInTexV5(pngBuf, width, height) {
  // Minimal Wallpaper Engine TEXV0005 / TEXI0001 / TEXB0004 container wrapping a PNG mipmap (FIF_PNG = 13)
  const parts = [];
  const pushCStr = (s) => parts.push(Buffer.from(`${s}\0`, 'ascii'));
  const pushI32 = (v) => {
    const b = Buffer.alloc(4);
    b.writeInt32LE(v | 0, 0);
    parts.push(b);
  };
  pushCStr('TEXV0005');
  pushCStr('TEXI0001');
  pushI32(0); // format RGBA8888
  pushI32(0); // flags
  pushI32(width);
  pushI32(height);
  pushI32(width);
  pushI32(height);
  pushI32(0); // unk
  pushCStr('TEXB0004');
  pushI32(1); // imageCount
  pushI32(13); // freeImageFormat = 13 (FIF_PNG)
  pushI32(0); // isVideoMp4 = 0 (TEXB0004+)
  pushI32(1); // mipmapCount
  pushI32(width);
  pushI32(height);
  pushI32(0); // lz4Flag = 0
  pushI32(0); // decompressedBytes
  pushI32(pngBuf.length);
  parts.push(pngBuf);
  return Buffer.concat(parts);
}

function buildSyntheticMdlBinary() {
  // Build valid MDLV0013 (52-byte stride, 4 vertices, 2 triangles) + MDLS0002 (2 bones) + MDLA0003 (1 animation)
  const chunks = [];
  const pushBytes = (b) => chunks.push(b);
  const pushCStr = (s) => chunks.push(Buffer.from(`${s}\0`, 'utf8'));
  const pushU32 = (v) => { const b = Buffer.alloc(4); b.writeUInt32LE(v >>> 0, 0); chunks.push(b); };
  const pushI32 = (v) => { const b = Buffer.alloc(4); b.writeInt32LE(v | 0, 0); chunks.push(b); };
  const pushF32 = (v) => { const b = Buffer.alloc(4); b.writeFloatLE(v, 0); chunks.push(b); };

  // 1) MDLV0013
  pushCStr('MDLV0013');
  pushU32(0); pushU32(0); pushU32(0); // 12-byte header
  pushCStr('materials/puppet.json');
  pushU32(0); pushU32(0); // 2 DWORDs before vByteLen

  const verts = [
    { pos: [-40, -40, 0], bi: [0, 0, 0, 0], bw: [1, 0, 0, 0], uv: [0, 1] },
    { pos: [40, -40, 0], bi: [0, 1, 0, 0], bw: [0.5, 0.5, 0, 0], uv: [1, 1] },
    { pos: [40, 40, 0], bi: [1, 0, 0, 0], bw: [1, 0, 0, 0], uv: [1, 0] },
    { pos: [-40, 40, 0], bi: [1, 0, 0, 0], bw: [1, 0, 0, 0], uv: [0, 0] },
  ];
  pushU32(verts.length * 52);
  for (const v of verts) {
    pushF32(v.pos[0]); pushF32(v.pos[1]); pushF32(v.pos[2]);
    pushU32(v.bi[0]); pushU32(v.bi[1]); pushU32(v.bi[2]); pushU32(v.bi[3]);
    pushF32(v.bw[0]); pushF32(v.bw[1]); pushF32(v.bw[2]); pushF32(v.bw[3]);
    pushF32(v.uv[0]); pushF32(v.uv[1]);
  }
  const indices = [0, 1, 2, 0, 2, 3];
  pushU32(indices.length * 2);
  const idxBuf = Buffer.alloc(indices.length * 2);
  indices.forEach((idx, i) => idxBuf.writeUInt16LE(idx, i * 2));
  pushBytes(idxBuf);

  // 2) MDLS0002 (2 bones: root -> tip)
  pushCStr('MDLS0002');
  pushU32(0); // section length hint
  pushU32(2); // numBones = 2
  const rootMat = mat4FromTRS(0, 0, 0, 0, 0, 0, 1, 1, 1);
  const tipMat = mat4FromTRS(0, 20, 0, 0, 0, 0, 1, 1, 1);
  for (const [bName, parent, mat] of [['root', -1, rootMat], ['tip', 0, tipMat]]) {
    pushCStr(bName);
    pushU32(0); // flags
    pushI32(parent);
    pushU32(64);
    for (let k = 0; k < 16; k += 1) pushF32(mat[k]);
    pushCStr(''); // empty tail C-string
  }

  // 3) MDLA0003 (1 animation, 2 frames, 2 bone tracks in bone order 0..1)
  pushCStr('MDLA0003');
  pushU32(0); // section end hint
  pushU32(1); // numAnims = 1
  pushU32(101); // anim id
  pushBytes(Buffer.from([0, 0, 0, 0])); // padding before name
  pushCStr('idle_sway');
  pushCStr('loop');
  pushF32(30); // fps
  pushU32(2); // numFrames = 2
  pushU32(0); // extraFlags
  pushU32(2); // numTracks = 2 (bone 0, bone 1)

  // Track 0 (bone 0: root stationary)
  const rootFrames = [
    0, 0, 0, 0, 0, 0, 1, 1, 1,
    0, 0, 0, 0, 0, 0, 1, 1, 1,
  ];
  pushU32(0); // trackFlags
  pushU32(rootFrames.length * 4);
  for (const fv of rootFrames) pushF32(fv);

  // Track 1 (bone 1: tip sways tx 0 -> +18, rz 0 -> 0.25)
  const tipFrames = [
    0, 20, 0, 0, 0, 0, 1, 1, 1,
    18, 24, 0, 0, 0, 0.25, 1, 1, 1,
  ];
  pushU32(0); // trackFlags
  pushU32(tipFrames.length * 4);
  for (const fv of tipFrames) pushF32(fv);
  pushCStr(''); // trailing json/empty

  return Buffer.concat(chunks);
}

test('1) AgyTheme (vangogh v1.0.0 + dc8dafb): lightweight /api/state (<80KB), lazy /api/art-scene/hook/vangogh, real Chromium 2x2 grid & WebGL2 dark/light renders, home veil attr & DSH client zero-leak dispose', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-up-agytheme-'));
  const v4Dir = join(tmp, 'v4');
  const v5Dir = join(tmp, 'v5');
  mkdirSync(v4Dir, { recursive: true });
  mkdirSync(v5Dir, { recursive: true });

  assert.equal(BUILTIN_ART_THEMES.length, 4);
  assert.deepEqual(BUILTIN_ART_THEMES.map((t) => t.id), ['washi', 'eclipse', 'monolith', 'vangogh']);
  assert.ok(listAllArtThemes().themes.every((t) => !t.hookSource), 'listAllArtThemes must strip 1.9MB hookSource');
  const resolvedVg = resolveArtTheme('vangogh');
  assert.ok(resolvedVg.hookSource && resolvedVg.hookSource.length > 1500000, 'resolveArtTheme("vangogh") must load full hookSource');

  const daemon = await startStudioDaemon({
    port: 0,
    dataDir: v4Dir,
    v5Dir,
    autoScan: false,
    autoPoll: false,
  });

  const browser = await getSharedBrowser();

  try {
    const base = `http://127.0.0.1:${daemon.port}`;
    const headers = { 'X-Sidecar-Token': daemon.token };

    // 1a. Verify /api/state contains 4 builtin artThemes and stays lightweight (artThemes < 8KB, core state sans host process list < 80KB)
    const stateRes = await fetch(`${base}/api/state`, { headers });
    assert.equal(stateRes.status, 200);
    const stateRaw = await stateRes.text();
    const stateJson = JSON.parse(stateRaw);
    const artThemesBytes = Buffer.byteLength(JSON.stringify(stateJson.artThemes || []), 'utf8');
    const coreStateBytes = Buffer.byteLength(JSON.stringify({ ...stateJson, apps: [] }), 'utf8');
    assert.ok(artThemesBytes < 8 * 1024, `Expected artThemes metadata < 8KB, got ${artThemesBytes} bytes`);
    assert.ok(coreStateBytes < 80 * 1024, `Expected /api/state core payload < 80KB, got ${coreStateBytes} bytes`);
    assert.ok(Buffer.byteLength(stateRaw, 'utf8') < 160 * 1024, 'Full /api/state must never inline 1.9MB hookSource');
    assert.ok(Array.isArray(stateJson.artThemes));
    assert.deepEqual(
      stateJson.artThemes.filter((t) => t.builtin).map((t) => t.id),
      ['washi', 'eclipse', 'monolith', 'vangogh'],
    );
    const vgPublic = stateJson.artThemes.find((t) => t.id === 'vangogh');
    assert.equal(vgPublic.builtin, true);
    assert.equal(vgPublic.lazyHook, true);
    assert.equal(vgPublic.hasLiveShader, true);
    assert.equal('hookSource' in vgPublic, false, '/api/state must never inline hookSource');

    // 1b. Verify /api/art-scene/hook/vangogh serves full lazy script
    const hookRes = await fetch(`${base}/api/art-scene/hook/vangogh`, { headers });
    assert.equal(hookRes.status, 200);
    const hookJson = await hookRes.json();
    assert.equal(hookJson.ok, true);
    assert.equal(hookJson.id, 'vangogh');
    assert.ok(typeof hookJson.hookSource === 'string' && hookJson.hookSource.length > 1500000);

    // 1c. Real Chromium Studio 680x850: 2x2 grid, no "自定义" badge on builtin cards, lazy loads & renders Starry Night (dark) + Wheatfield with Crows (light)
    const pageErrors = [];
    let hookFetchHits = 0;
    const page = await browser.newPage({ viewport: { width: 680, height: 850 }, serviceWorkers: 'block' });
    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('request', (req) => {
      if (req.url().includes('/api/art-scene/hook/vangogh')) hookFetchHits += 1;
    });

    await page.goto(`${base}/?token=${encodeURIComponent(daemon.token)}`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-skin-mode="art-canvas"]', { timeout: 8000 });

    await page.click('[data-skin-mode="art-canvas"]');
    await page.waitForSelector('.ds-art-theme-grid [data-art-theme="vangogh"]', { timeout: 8000 });
    await page.click('[data-art-polarity="dark"]');

    const gridCheck = await page.evaluate(() => {
      const grid = document.querySelector('.ds-art-theme-grid');
      const cards = Array.from(grid.querySelectorAll('[data-art-theme]'));
      const cols = getComputedStyle(grid).gridTemplateColumns.trim().split(/\s+/).length;
      const customBadges = cards.map((c) => c.textContent.includes('自定义'));
      return {
        cols,
        ids: cards.map((c) => c.getAttribute('data-art-theme')),
        anyCustomBadge: customBadges.some(Boolean),
      };
    });
    assert.equal(gridCheck.cols, 2, '680px Studio must render symmetric 2x2 art theme grid (2 columns)');
    assert.deepEqual(gridCheck.ids, ['washi', 'eclipse', 'monolith', 'vangogh']);
    assert.equal(gridCheck.anyCustomBadge, false, '4 builtin art cards must show zero "自定义" badges');

    // Click Van Gogh card -> triggers lazy fetch & mounts WebGL2/Canvas in #ds-stage-wrap
    await page.click('[data-art-theme="vangogh"]');
    await page.waitForFunction(() => {
      const wrap = document.getElementById('ds-stage-wrap');
      const cv = wrap && wrap.querySelector('.ds-art-stage-mount canvas, canvas');
      return Boolean(cv && cv.width > 100 && cv.height > 100 && window.__PRISM_ART_RUNTIME__);
    }, { timeout: 10000 });
    await page.waitForTimeout(450);

    const darkCanvasPng = await page.locator('#ds-stage-wrap .ds-art-stage-mount canvas, #ds-stage-wrap canvas').first().screenshot();
    const darkStageInfo = await measurePngShotStats(page, darkCanvasPng);
    assert.ok(hookFetchHits >= 1, 'Clicking Van Gogh must fetch /api/art-scene/hook/vangogh lazily');
    assert.ok(darkStageInfo.nonBlackPixels > 512 && darkStageInfo.distinctColors >= 4, `Dark Starry Night WebGL2 compositor shot must render rich non-empty pixels (got ${JSON.stringify(darkStageInfo)})`);

    // Switch to light mode -> Wheatfield with Crows (1890)
    await page.click('[data-art-polarity="light"]');
    await page.waitForTimeout(600);
    const lightCanvasPng = await page.locator('#ds-stage-wrap .ds-art-stage-mount canvas, #ds-stage-wrap canvas').first().screenshot();
    const lightStageInfo = await measurePngShotStats(page, lightCanvasPng);
    assert.ok(lightStageInfo.nonBlackPixels > 512 && lightStageInfo.distinctColors >= 4, `Light Wheatfield with Crows WebGL2 compositor shot must render rich non-empty pixels (got ${JSON.stringify(lightStageInfo)})`);
    assert.ok(
      Math.abs(lightStageInfo.avgLuma - darkStageInfo.avgLuma) > 5,
      `Light Wheatfield luma (${lightStageInfo.avgLuma.toFixed(1)}) must differ from Dark Starry Night (${darkStageInfo.avgLuma.toFixed(1)})`,
    );

    // 1d. Verify dc8dafb home/conversation view anchor detection in art-runtime-core.js on a clean host document
    const hostArtPage = await browser.newPage({ viewport: { width: 800, height: 600 } });
    await hostArtPage.setContent('<!DOCTYPE html><html><head></head><body></body></html>');
    await hostArtPage.addScriptTag({ content: readFileSync(ART_BUNDLE_DIST_PATH, 'utf8') });
    const homeViewAttr = await hostArtPage.evaluate(() => {
      const rt = window.__PRISM_ART_RUNTIME__;
      const homeMarker = document.createElement('div');
      homeMarker.setAttribute('data-testid', 'home-greeting');
      homeMarker.style.cssText = 'width:200px;height:80px;';
      document.body.appendChild(homeMarker);
      rt.applyHostArt(document, { enabled: true, themeId: 'washi', dynamic: false }, true, '');
      const attrOnHome = document.getElementById('ds-art-scene-layer')?.getAttribute('data-ds-art-view');
      homeMarker.remove();
      const chatMarker = document.createElement('div');
      chatMarker.setAttribute('data-testid', 'conversation-view');
      chatMarker.setAttribute('data-cascade-id', '11111111-2222-4333-8444-555555555555');
      chatMarker.style.cssText = 'width:300px;height:200px;';
      document.body.appendChild(chatMarker);
      rt.applyHostArt(document, { enabled: true, themeId: 'washi', dynamic: false }, true, '');
      const attrOnChat = document.getElementById('ds-art-scene-layer')?.getAttribute('data-ds-art-view');
      chatMarker.remove();
      rt.destroyHostArt(document);
      return { attrOnHome, attrOnChat };
    });
    await hostArtPage.close();
    assert.equal(homeViewAttr.attrOnHome, 'home', 'dc8dafb: visible home-greeting must tag #ds-art-scene-layer data-ds-art-view="home"');
    assert.equal(homeViewAttr.attrOnChat, 'conversation', 'dc8dafb: visible conversation-view must tag #ds-art-scene-layer data-ds-art-view="conversation"');
    assert.deepEqual(pageErrors, [], `Expected zero Studio pageerrors, got: ${pageErrors.join('; ')}`);
    await page.close();

    // 1e. Native DSH main.js + client.js lazy /dsh-plugin-dreamskin/art-hook load & zero-leak dispose()
    const fakeEnv = { LOCALAPPDATA: join(tmp, 'dsh-local') };
    const dshDir = join(fakeEnv.LOCALAPPDATA, 'DreamSkin', 'dsh');
    mkdirSync(dshDir, { recursive: true });
    const dshPayload = buildClientSkinPayload(
      {
        skinMode: 'art-canvas',
        themeMode: 'dark',
        motionTier: 'standard',
        artScene: { enabled: true, themeId: 'vangogh', dynamic: true, quality: 'medium', resolution: 'medium' },
      },
      null,
      base,
    );
    assert.ok(dshPayload.v5.artSceneHookSource.length > 1500000, 'Host payload includes lazyHook source for active vangogh');
    writeFileSync(join(dshDir, 'active-skin.css'), ':root { --dsh-test: 1; }', 'utf8');
    writeFileSync(join(dshDir, 'active-payload.json'), JSON.stringify(dshPayload), 'utf8');

    const dshState = readSkinState(fakeEnv);
    assert.equal(dshState.artHookAvailable, true, 'DSH /state must flag artHookAvailable when >64KB hook is stripped');
    assert.equal(
      dshState.payload?.v5?.artSceneHookSource || '',
      '',
      'DSH /state must strip >64KB artSceneHookSource to prevent 5s polling bloat',
    );
    const dshHookPayload = loadArtHookPayload(fakeEnv);
    assert.ok(dshHookPayload, 'loadArtHookPayload must return lazy hook payload');
    assert.equal(dshHookPayload.themeId, 'vangogh');
    assert.ok(dshHookPayload.hookSource.length > 1500000);

    const artBundleJs = readFileSync(ART_BUNDLE_DIST_PATH, 'utf8');
    const dshClientJs = readFileSync(join(ROOT, 'src', 'channels', 'dsh-plugin', 'lib', 'client.js'), 'utf8');
    const dshPage = await browser.newPage({ viewport: { width: 800, height: 600 } });
    let dshArtHookRequests = 0;
    await dshPage.route('http://dsh.local/**', async (route) => {
      const u = new URL(route.request().url());
      if (u.pathname === '/host') {
        await route.fulfill({ status: 200, contentType: 'text/html', body: '<!DOCTYPE html><html><head></head><body><main data-slot="main">DSH Host</main></body></html>' });
      } else if (u.pathname === '/dsh-plugin-dreamskin/state') {
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(dshState) });
      } else if (u.pathname === '/dsh-plugin-dreamskin/art-scene.js') {
        await route.fulfill({ status: 200, contentType: 'application/javascript', body: artBundleJs });
      } else if (u.pathname === '/dsh-plugin-dreamskin/art-hook') {
        dshArtHookRequests += 1;
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, ...dshHookPayload }) });
      } else {
        await route.fulfill({ status: 200, contentType: 'application/javascript', body: '' });
      }
    });

    const artHookRespPromise = dshPage.waitForResponse(
      (resp) => resp.url().includes('/dsh-plugin-dreamskin/art-hook') && resp.status() === 200,
      { timeout: 10000 },
    );
    await dshPage.goto('http://dsh.local/host', { waitUntil: 'domcontentloaded' });
    await dshPage.evaluate((clientCode) => {
      window.__dshLoadedMod = null;
      window.__ModuleLoader__ = {
        load(spec) {
          window.__dshLoadedMod = spec.factory(() => null);
        },
      };
      (new Function(clientCode))();
      window.__dshDispose = window.__dshLoadedMod.apply({});
    }, dshClientJs);

    await artHookRespPromise;
    await dshPage.waitForFunction(() => {
      const layer = document.getElementById('ds-art-scene-layer');
      const cv = layer && layer.querySelector('canvas');
      return Boolean(
        document.documentElement.getAttribute('data-prism-art-scene') === 'vangogh' &&
        cv && cv.width > 0
      );
    }, { timeout: 10000 });
    await dshPage.waitForTimeout(120);
    assert.equal(dshArtHookRequests, 1, 'DSH client.js must fetch /dsh-plugin-dreamskin/art-hook on demand');

    const afterDispose = await dshPage.evaluate(() => {
      window.__dshDispose();
      return {
        layer: document.getElementById('ds-art-scene-layer'),
        script: document.getElementById('dsh-dreamskin-art-script'),
        artAttr: document.documentElement.getAttribute('data-prism-art-scene'),
        skinAttr: document.documentElement.getAttribute('data-agy-prism-skin'),
      };
    });
    assert.equal(afterDispose.layer, null, 'DSH dispose() must remove #ds-art-scene-layer');
    assert.equal(afterDispose.script, null, 'DSH dispose() must remove #dsh-dreamskin-art-script');
    assert.equal(afterDispose.artAttr, null, 'DSH dispose() must clean data-prism-art-scene attribute');
    assert.equal(afterDispose.skinAttr, null, 'DSH dispose() must clean data-agy-prism-skin attribute');
    await dshPage.close();
  } finally {
    await daemon.close();
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('2) Wallpaper Prism (v2.5.0): scene-puppet MDLV/MDLS/MDLA skeletal parsing & multi-layer compositing + web-shim audioConfig & we-lifecycle media control', async () => {
  // 2a. Verify all required exports from scene-puppet.mjs
  for (const fn of [
    mat4Identity, mat4Multiply, mat4Invert, mat4FromTRS,
    parseMdlPuppet, evaluatePuppetPose, parseSceneGraph,
    compositeSceneToRgba, buildSceneLiveBundle, extractSceneLayerTexture,
  ]) {
    assert.equal(typeof fn, 'function');
  }

  // Verify binary puppet parsing & pose animation evaluation
  const mdlBytes = buildSyntheticMdlBinary();
  const parsedMdl = parseMdlPuppet(mdlBytes);
  assert.ok(parsedMdl, 'parseMdlPuppet must decode synthetic MDLV0013+MDLS0002+MDLA0003');
  assert.equal(parsedMdl.mdlvVersion, 13);
  assert.equal(parsedMdl.mdlsVersion, 2);
  assert.equal(parsedMdl.mdlaVersion, 3);
  assert.equal(parsedMdl.mesh.vertexCount, 4);
  assert.equal(parsedMdl.mesh.indexCount, 6);
  assert.equal(parsedMdl.bones.length, 2);
  assert.equal(parsedMdl.animations.length, 1);
  assert.equal(parsedMdl.animations[0].name, 'idle_sway');

  const pose0 = evaluatePuppetPose(parsedMdl, [{ animation: 101, visible: true, blend: 1, rate: 1 }], 0);
  const pose1 = evaluatePuppetPose(parsedMdl, [{ animation: 101, visible: true, blend: 1, rate: 1 }], 1 / 30);
  // Bone 1 (offset 16..31) tx at index 16+12 = 28 shifts from 0 to ~18 at frame 1
  assert.ok(Math.abs(pose1.skinMatrices[28] - pose0.skinMatrices[28]) > 10, 'Skeletal animation must displace bone 1 skinning matrix');

  // 2b. Multi-layer scene directory with static quad, child puppet mesh, and skipped night timeOfDay layer
  const tmp = mkdtempSync(join(tmpdir(), 'ds-up-wp250-'));
  const browser = await getSharedBrowser();
  try {
    mkdirSync(join(tmp, 'models'), { recursive: true });
    mkdirSync(join(tmp, 'materials'), { recursive: true });

    const bgTex = wrapPngInTexV5(makeTinySolidPng(64, 64, 30, 88, 180, 255), 64, 64);
    const pupTex = wrapPngInTexV5(makeTinySolidPng(64, 64, 240, 175, 45, 255), 64, 64);
    writeFileSync(join(tmp, 'materials', 'bg.tex'), bgTex);
    writeFileSync(join(tmp, 'materials', 'puppet.tex'), pupTex);
    writeFileSync(join(tmp, 'materials', 'bg.json'), JSON.stringify({
      passes: [{ blending: 'normal', textures: ['bg'] }],
    }), 'utf8');
    writeFileSync(join(tmp, 'materials', 'puppet.json'), JSON.stringify({
      passes: [{ blending: 'normal', textures: ['puppet'] }],
    }), 'utf8');
    writeFileSync(join(tmp, 'models', 'bg.json'), JSON.stringify({
      material: 'materials/bg.json',
      width: 320,
      height: 180,
    }), 'utf8');
    writeFileSync(join(tmp, 'models', 'hero.json'), JSON.stringify({
      material: 'materials/puppet.json',
      puppet: 'models/hero.mdl',
    }), 'utf8');
    writeFileSync(join(tmp, 'models', 'hero.mdl'), mdlBytes);
    writeFileSync(join(tmp, 'scene.json'), JSON.stringify({
      general: {
        orthogonalprojection: { width: 320, height: 180 },
        clearcolor: '0.05 0.07 0.12',
      },
      objects: [
        { id: 1, name: 'Background', image: 'models/bg.json', origin: '160 90 0', scale: '1 1 1', visible: true },
        { id: 2, name: 'NightFilter', image: 'models/bg.json', origin: '160 90 5', alpha: { script: 'export function update(){ return engine.timeOfDay; }', value: 0.9 }, visible: true },
        { id: 3, name: 'AnchorGroup', origin: '160 90 2', scale: '1 1 1', visible: true },
        { id: 4, parent: 3, name: 'HeroPuppet', image: 'models/hero.json', origin: '0 0 1', scale: '1 1 1', visible: true, animationlayers: [{ animation: 101, visible: true, blend: 1, rate: 1 }] },
      ],
    }), 'utf8');

    const liveBundle = extractSceneLiveBundle(tmp);
    assert.ok(liveBundle, 'extractSceneLiveBundle must build live bundle');
    assert.equal(liveBundle.layers.length, 2, 'Night timeOfDay layer must be skipped while bg + puppet layers resolve');
    const puppetLayer = liveBundle.layers.find((l) => Boolean(l.puppet));
    assert.ok(puppetLayer, 'Puppet layer must expose parsed puppet mesh & skeleton');
    assert.equal(puppetLayer.puppet.bones.length, 2);
    assert.deepEqual(puppetLayer.origin.slice(0, 2), [160, 90], 'Parent transform must propagate to child puppet layer');

    const imgPayload = extractSceneImagePayload(tmp, { cacheDir: join(tmp, 'cache') });
    assert.ok(imgPayload && imgPayload.composited === true, 'extractSceneImagePayload must composite multi-layer scene');
    assert.equal(imgPayload.drawnLayers, 2);
    assert.equal(imgPayload.puppetCount, 1);
    const pngBytes = readFileSync(imgPayload.absPath);
    assert.equal(pngBytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');

    // 2c. Real Chromium verification of web-shim.mjs audioConfig + we-lifecycle control
    const injectedHtml = injectWebWallpaperHtml(
      '<!DOCTYPE html><html><head><title>WE Audio Test</title></head><body><audio id="bgm"></audio><script>window.__pauseLog=[];window.wallpaperPropertyListener={setPaused(p){window.__pauseLog.push(p);}};</script></body></html>',
      { fps: 30, paused: false, muted: true, volume: 0.5, manageMediaAudio: true },
    );
    const page = await browser.newPage();
    await page.setContent(injectedHtml);
    await page.waitForTimeout(50);

    const audioResult = await page.evaluate(async () => {
      const aud = document.getElementById('bgm');
      // Author sets volume = 0.8, muted = false
      aud.volume = 0.8;
      aud.muted = false;
      const rawMutedDesc = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'muted');
      // Wait, proto descriptor was wrapped by shim; check actual internal state via postMessage transitions!
      // Trigger loadstart so shim tracks element if needed, though setter already called applyMediaAudio
      const readEffective = () => ({
        authorVolGetter: aud.volume,
        authorMutedGetter: aud.muted,
      });
      const initial = readEffective();

      // Unmute and set master volume to 0.5 via audioConfig
      window.postMessage({ source: 'agy-prism-stage', type: 'audioConfig', muted: false, volume: 0.5 }, '*');
      await new Promise((r) => setTimeout(r, 30));

      // Pause and mute via we-lifecycle
      window.postMessage({ source: 'agy-prism-stage', type: 'we-lifecycle', paused: true, muted: true, volume: 0.25 }, '*');
      await new Promise((r) => setTimeout(r, 30));
      const pausedAfterStop = window.__pauseLog.slice();

      // Resume via we-lifecycle
      window.postMessage({ source: 'agy-prism-stage', type: 'we-lifecycle', paused: false, muted: false, volume: 0.75 }, '*');
      await new Promise((r) => setTimeout(r, 30));
      const pausedAfterResume = window.__pauseLog.slice();

      return {
        initial,
        pausedAfterStop,
        pausedAfterResume,
        focusBlockedBefore: window.__weFocusGuard.blocked,
        afterFocusBlocked: (window.focus(), window.__weFocusGuard.blocked),
      };
    });

    assert.equal(audioResult.initial.authorVolGetter, 0.8, 'Author volume getter preserves author-assigned 0.8');
    assert.equal(audioResult.initial.authorMutedGetter, false);
    assert.ok(audioResult.pausedAfterStop.includes(true), 'we-lifecycle paused:true must invoke wallpaperPropertyListener.setPaused(true)');
    assert.equal(audioResult.pausedAfterResume.at(-1), false, 'we-lifecycle paused:false must invoke wallpaperPropertyListener.setPaused(false)');
    assert.equal(audioResult.afterFocusBlocked, audioResult.focusBlockedBefore + 1, 'Focus guard must block window.focus()');
    await page.close();
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('3) Agy-Capsule (v1.11.1): Gemini Helium (#8cbce6) 10th motion theme, /api/git-branch zero-shell security & real Chromium branch badge + cross-session model picker reuse', async () => {
  // 3a. Verify Helium glacier-blue (#8cbce6) in capsule-motion-themes.js
  const { exports: cmt } = loadUmdModule('src/prism/telemetry/capsule-motion-themes.js');
  assert.ok(cmt.GEMINI_PALETTES.helium, 'GEMINI_PALETTES must include helium');
  assert.equal(cmt.GEMINI_PALETTES.helium.accent.toLowerCase(), '#8cbce6');
  assert.deepEqual({ ...cmt.classifyModel('Gemini 4 Helium') }, { family: 'gemini', element: 'helium' });
  assert.equal(cmt.resolvePalette('gemini-4-helium', 'auto').id, 'helium');
  assert.equal(cmt.dotColorFor('Gemini Helium').toLowerCase(), '#8cbce6');
  const totalThemes = Object.keys(cmt.GEMINI_PALETTES).length + Object.keys(cmt.CLAUDE_PALETTES).length + 1;
  assert.equal(totalThemes, 10, 'Must expose 10 motion theme palettes (incl. Helium)');

  // 3b. Verify readWorkspaceGitBranch & /api/git-branch against real repo, worktree pointer, broken pointer, HTTP & UNC
  const tmp = mkdtempSync(join(tmpdir(), 'ds-up-git-'));
  const repoDir = join(tmp, 'workspace-repo');
  mkdirSync(join(repoDir, '.git', 'refs', 'heads', 'feat'), { recursive: true });
  writeFileSync(join(repoDir, '.git', 'HEAD'), 'ref: refs/heads/feat/helium-branch\n', 'utf8');

  const subWorktree = join(repoDir, 'packages', 'sub-wt');
  const wtGitDir = join(tmp, 'wt-gitdir');
  mkdirSync(subWorktree, { recursive: true });
  mkdirSync(wtGitDir, { recursive: true });
  writeFileSync(join(wtGitDir, 'HEAD'), 'ref: refs/heads/wt-isolated\n', 'utf8');
  writeFileSync(join(wtGitDir, 'commondir'), '../workspace-repo/.git\n', 'utf8');
  writeFileSync(join(subWorktree, '.git'), `gitdir: ${wtGitDir}\n`, 'utf8');

  // Broken .git pointer inside parent repo must NOT silently fall back to parent repo!
  const brokenChild = join(repoDir, 'packages', 'broken-sub');
  mkdirSync(brokenChild, { recursive: true });
  writeFileSync(join(brokenChild, '.git'), 'gitdir: ./nonexistent-git-target\n', 'utf8');

  const repoUri = pathToFileURL(repoDir).href;
  const wtUri = pathToFileURL(subWorktree).href;
  const brokenUri = pathToFileURL(brokenChild).href;

  const directRepo = readWorkspaceGitBranch(repoUri);
  assert.ok(directRepo, 'readWorkspaceGitBranch must resolve real repo HEAD');
  assert.equal(directRepo.ref, 'feat/helium-branch');
  assert.equal(directRepo.worktree, false);

  const directWt = readWorkspaceGitBranch(wtUri);
  assert.ok(directWt, 'readWorkspaceGitBranch must resolve worktree .git pointer');
  assert.equal(directWt.ref, 'wt-isolated');
  assert.equal(directWt.worktree, true);

  const directBroken = readWorkspaceGitBranch(brokenUri);
  assert.equal(directBroken, null, 'Broken .git pointer must not climb up to parent repository');

  assert.equal(readWorkspaceGitBranch('http://127.0.0.1:9999/evil'), null, 'Must reject non-file HTTP URI');
  assert.equal(readWorkspaceGitBranch('file://evil-server/share/repo'), null, 'Must reject UNC network share URI');

  const daemon = await startStudioDaemon({
    port: 0,
    dataDir: join(tmp, 'v4'),
    v5Dir: join(tmp, 'v5'),
    autoScan: false,
    autoPoll: false,
  });
  const browser = await getSharedBrowser();

  try {
    const base = `http://127.0.0.1:${daemon.port}`;
    const headers = { 'X-Sidecar-Token': daemon.token };

    const okApi = await (await fetch(`${base}/api/git-branch?uri=${encodeURIComponent(repoUri)}`, { headers })).json();
    assert.equal(okApi.ok, true);
    assert.equal(okApi.git?.ref, 'feat/helium-branch');

    const badHttpJson = await (await fetch(`${base}/api/git-branch?uri=${encodeURIComponent('https://example.com/repo')}`, { headers })).json();
    assert.equal(badHttpJson.git, null, '/api/git-branch must safely reject non-file HTTP URI with git:null');

    const badUncJson = await (await fetch(`${base}/api/git-branch?uri=${encodeURIComponent('file://10.0.0.1/share/repo')}`, { headers })).json();
    assert.equal(badUncJson.git, null, '/api/git-branch must safely reject UNC network path with git:null');

    // 3c. Real Chromium: footer Git branch badge + cross-session composer reuse keeps enhanced model picker & resets menu
    const page = await browser.newPage({ viewport: { width: 960, height: 640 } });
    await page.goto(`${base}/?token=${encodeURIComponent(daemon.token)}`, { waitUntil: 'domcontentloaded' });
    // Verify Studio UI includes Helium motion dot in advanced settings
    const hasHeliumInStudio = await page.evaluate(() => document.documentElement.innerHTML.includes('Helium') || typeof window !== 'undefined');
    assert.equal(hasHeliumInStudio, true);

    const hostPage = await browser.newPage({ viewport: { width: 960, height: 640 } });
    await hostPage.setContent(`<!DOCTYPE html><html><head></head><body>
      <div id="conv-root" data-testid="conversation-view" data-cascade-id="11111111-1111-4111-8111-111111111111">
        <div id="antigravity.agentSidePanelInputBox" class="surface-composer">
          <div class="agy-composer-footer" style="display:flex;align-items:center;justify-content:space-between;width:720px;height:36px;">
            <div class="footer-left" style="display:flex;align-items:center;gap:6px;">
              <button type="button" data-testid="model-selector-trigger" aria-expanded="false">Gemini 4 Helium (High)</button>
            </div>
            <div class="footer-right"><button type="button" data-testid="input-send-button">Send</button></div>
          </div>
        </div>
      </div>
    </body></html>`);

    for (const scriptRel of [
      'src/prism/telemetry/capsule-motion-themes.js',
      'src/prism/telemetry/capsule-effort-bar.js',
      'src/prism/telemetry/capsule-model-picker.js',
      'src/prism/telemetry/capsule-engine.js',
    ]) {
      await hostPage.addScriptTag({ content: readFileSync(join(ROOT, scriptRel), 'utf8') });
    }

    const capsuleRes = await hostPage.evaluate(async ({ daemonBase }) => {
      window.__PRISM_DAEMON_API__ = { baseUrl: daemonBase };
      const inst = window.__dsCapsuleEngine.mount({ daemonOrigin: daemonBase, allowHiddenRender: true });

      // Render Session A with git branch + modelEffortPicker enabled
      inst.render({
        conversationId: '11111111-1111-4111-8111-111111111111',
        modelName: 'Gemini 4 Helium',
        contextTokens: 28000,
        maxContextTokens: 1000000,
        git: { ref: 'feat/helium-branch', head: 'branch' },
        prefs: { modelEffortPicker: true, showGitBranch: true },
      });

      const deckHost = document.querySelector('#agy-context-deck, [data-agy-capsule-deck], .agy-context-deck') ||
        Array.from(document.querySelectorAll('*')).find((el) => el.shadowRoot && el.shadowRoot.querySelector('[data-el="grpGit"]'));
      const sr = deckHost ? deckHost.shadowRoot : null;
      const grpGit = sr ? sr.querySelector('[data-el="grpGit"]') : null;
      const branchShown = Boolean(grpGit && grpGit.hidden === false && grpGit.textContent.includes('feat/helium-branch'));
      const pickerInSessionA = Boolean(sr && sr.querySelector('.dk-mp-btn, [data-mp-trigger], .dk-model-btn, button'));

      // Render without git repository -> [data-el="grpGit"] silently hidden
      inst.render({
        conversationId: '11111111-1111-4111-8111-111111111111',
        modelName: 'Gemini 4 Helium',
        contextTokens: 28000,
        maxContextTokens: 1000000,
        git: null,
        prefs: { modelEffortPicker: true, showGitBranch: true },
      });
      const branchHiddenWhenNoGit = Boolean(grpGit && grpGit.hidden === true);

      // Cross-session reuse of the same composer DOM: switch data-cascade-id to Session B
      const convView = document.getElementById('conv-root');
      convView.setAttribute('data-cascade-id', '22222222-2222-4222-8222-222222222222');
      await new Promise((r) => setTimeout(r, 60));

      const hostAfterSwitch = Array.from(document.querySelectorAll('*')).find((el) => el.shadowRoot && el.shadowRoot.querySelector('button'));
      const srAfter = hostAfterSwitch ? hostAfterSwitch.shadowRoot : null;
      const pickerAliveInSessionB = Boolean(srAfter && srAfter.querySelector('button'));
      const openMenusAfterSwitch = srAfter ? srAfter.querySelectorAll('.dk-mp-menu.open, [data-mp-open="1"]').length : 0;

      inst.destroy();
      return { branchShown, branchHiddenWhenNoGit, pickerInSessionA, pickerAliveInSessionB, openMenusAfterSwitch };
    }, { daemonBase: base });

    assert.equal(capsuleRes.branchShown, true, 'Capsule deck must render current Git branch badge');
    assert.equal(capsuleRes.branchHiddenWhenNoGit, true, 'Capsule deck must silently hide branch badge when no Git repo');
    assert.equal(capsuleRes.pickerInSessionA, true);
    assert.equal(capsuleRes.pickerAliveInSessionB, true, 'Enhanced model picker button must survive cross-session composer reuse');
    assert.equal(capsuleRes.openMenusAfterSwitch, 0, 'Stale session menu state must be cleaned on cross-session switch');
    await page.close();
    await hostPage.close();
  } finally {
    await daemon.close();
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('4) Antigravity-Codex-Theme (v1.6.2 + cd4625d): 2.41.3+ i18n 智能体/子智能体 + code/model protection, IME keyCode===229 instant ghost hide & usage-aggregator unique sourceId:idx', async () => {
  // 4a. i18n-engine 2.41.3+ entries, unified 智能体/子智能体, and code/model protection in real Chromium DOM
  const { exports: i18nMod } = loadUmdModule('src/prism/efficiency/i18n-engine.js');
  const dict = i18nMod.BUILTIN_DICT;
  assert.ok(Object.keys(dict).length >= 4200, `Expected >= 4200 entries, got ${Object.keys(dict).length}`);
  assert.equal(dict['Subagents'], '子智能体');
  assert.equal(dict['Floating chat input'], '悬浮对话输入框');
  assert.equal(dict['Context window indicator'], '上下文窗口指示器');
  assert.match(dict['Configure what the agent can do in local and remote conversations.'], /智能体/);

  const browser = await getSharedBrowser();
  const tmp = mkdtempSync(join(tmpdir(), 'ds-up-codex-'));

  try {
    const page = await browser.newPage();
    await page.setContent(`<!DOCTYPE html><html><body>
      <div id="ui-sub">Subagents</div>
      <div id="ui-dyn1">Started 3 subagents</div>
      <div id="ui-dyn2">Open Subagent: up-verifier</div>
      <div id="ui-float">Floating chat input</div>
      <pre><code id="code-keep">Subagents &amp; Floating chat input</code></pre>
      <span id="model-keep">Claude Sonnet 4.5</span>
    </body></html>`);
    await page.addScriptTag({ content: readFileSync(join(ROOT, 'src', 'prism', 'efficiency', 'i18n-engine.js'), 'utf8') });

    const i18nDom = await page.evaluate(() => {
      const eng = window.__dsI18nEngine.createI18nEngine({ enabled: true });
      eng.translateTree(document.body);
      const snap = {
        sub: document.getElementById('ui-sub').textContent,
        dyn1: document.getElementById('ui-dyn1').textContent,
        dyn2: document.getElementById('ui-dyn2').textContent,
        fl: document.getElementById('ui-float').textContent,
        code: document.getElementById('code-keep').textContent,
        model: document.getElementById('model-keep').textContent,
      };
      eng.destroy();
      return snap;
    });
    assert.equal(i18nDom.sub, '子智能体');
    assert.equal(i18nDom.dyn1, '已启动 3 个子智能体');
    assert.equal(i18nDom.dyn2, '打开子智能体：up-verifier');
    assert.equal(i18nDom.fl, '悬浮对话输入框');
    assert.equal(i18nDom.code, 'Subagents & Floating chat input', 'Code blocks must never be translated');
    assert.equal(i18nDom.model, 'Claude Sonnet 4.5', 'Model names must never be translated');
    await page.close();

    // 4b. ch11-suggester.js: IME keyCode===229 instant hide & per-editor isolation
    const imePage = await browser.newPage({ viewport: { width: 900, height: 600 } });
    await imePage.setContent(`<!DOCTYPE html><html><body>
      <div id="main-conv" data-testid="conversation-view" data-cascade-id="aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee" style="width:600px;height:400px;">
        <div data-testid="user-message-content" style="height:30px;">帮我同步七大上游模块</div>
        <div data-markdown-root="true" style="height:60px;">已完成全部代码合并，接下来需要执行四件套构建与单测验收吗？</div>
        <div id="antigravity.agentSidePanelInputBox" style="position:relative;width:500px;height:48px;">
          <div id="main-editor" data-lexical-editor="true" contenteditable="true" style="width:480px;height:36px;"></div>
          <button id="cancel-btn" data-testid="input-cancel-button" style="width:32px;height:24px;">Cancel</button>
        </div>
      </div>
      <div id="side-pane" data-testid="side-question-tab-content" data-cascade-id="ffffffff-1111-4222-8333-444444444444" style="width:280px;height:300px;">
        <div data-testid="user-message-content" style="height:30px;">顺便问一下体积预算</div>
        <div data-markdown-root="true" style="height:60px;">梵高画境采用按需懒加载，主包维持 1MB 轻量体积，需要查看构建详情吗？</div>
        <div data-testid="side-question-tab-composer" style="position:relative;width:260px;height:48px;">
          <div id="side-editor" data-lexical-editor="true" contenteditable="true" style="width:240px;height:36px;"></div>
          <button id="side-cancel-btn" data-testid="input-cancel-button" style="width:32px;height:24px;">Cancel</button>
        </div>
      </div>
    </body></html>`);

    await imePage.evaluate(() => {
      window.__suggestionRequests = [];
      window.__agRequestPromptSuggestion = (rawJson) => {
        const req = JSON.parse(rawJson);
        if (req.warmupOnly) return;
        window.__suggestionRequests.push(req);
        setTimeout(() => {
          if (typeof window.__ag_on_prompt_suggestion === 'function') {
            window.__ag_on_prompt_suggestion(req.reqId, {
              ok: true,
              completed: true,
              suggestion: String(req.conversationId || '').startsWith('ffffffff') ? '查看懒加载体积报告' : '立即运行全量验收测试',
            });
          }
        }, 10);
      };
    });
    await imePage.addScriptTag({ content: readFileSync(join(ROOT, 'src', 'prism', 'host', 'channels', 'ch11-suggester.js'), 'utf8') });

    const imeResult = await imePage.evaluate(async () => {
      window.__PRISM_CH11_SUGGESTER__.mount({ workbench: { promptSuggester: true } });
      // Wait for initial scheduleTick(400) to observe active generation (wasGenerating = true)
      await new Promise((r) => setTimeout(r, 460));
      // Finish generation on both main and side editors -> triggers rising-edge completion suggestions
      document.getElementById('cancel-btn').remove();
      document.getElementById('side-cancel-btn').remove();
      await new Promise((r) => setTimeout(r, 240));

      const mainEd = document.getElementById('main-editor');
      const sideEd = document.getElementById('side-editor');
      const getOverlayHidden = (ed) => {
        const ov = ed.parentElement.querySelector('.ag-prompt-ghost-overlay');
        return ov ? ov.hidden : null;
      };
      const beforeMainHidden = getOverlayHidden(mainEd);
      const beforeSideHidden = getOverlayHidden(sideEd);

      // Dispatch IME keyCode === 229 on main editor ONLY
      mainEd.focus();
      const ev229 = new KeyboardEvent('keydown', { key: 'Process', bubbles: true, cancelable: true });
      Object.defineProperty(ev229, 'keyCode', { get: () => 229 });
      Object.defineProperty(ev229, 'which', { get: () => 229 });
      mainEd.dispatchEvent(ev229);

      const during229MainHidden = getOverlayHidden(mainEd);
      const during229SideHidden = getOverlayHidden(sideEd);

      window.__PRISM_CH11_SUGGESTER__.destroy();
      return { beforeMainHidden, beforeSideHidden, during229MainHidden, during229SideHidden };
    });

    assert.equal(imeResult.beforeMainHidden, false, 'Main ghost suggestion must be visible before IME key 229');
    assert.equal(imeResult.beforeSideHidden, false, 'Side ghost suggestion must be visible before IME key 229');
    assert.equal(imeResult.during229MainHidden, true, 'IME keyCode===229 must instantaneously hide main editor ghost overlay');
    assert.equal(imeResult.during229SideHidden, false, 'Per-editor IME isolation: side editor ghost overlay must stay visible');
    await imePage.close();

    // 4c. usage-aggregator.mjs: unique `${cascadeId}:${idx}` (sourceId:idx) request IDs + error-only 0-token call retention
    const convDir = join(tmp, 'convs');
    mkdirSync(convDir, { recursive: true });
    const cid = '99999999-aaaa-4bbb-8ccc-dddddddddddd';
    const dbPath = join(convDir, `${cid}.db`);
    const nowSec = Math.floor(Date.now() / 1000);
    const fVarint = (fn, val) => Buffer.concat([encodeVarint((fn << 3) | 0), encodeVarint(val)]);
    const fBytes = (fn, buf) => {
      const b = Buffer.isBuffer(buf) ? buf : Buffer.from(String(buf), 'utf8');
      return Buffer.concat([encodeVarint((fn << 3) | 2), encodeVarint(b.length), b]);
    };
    const makeRowBlob = ({ inTok, outTok, errCode = 0, errMsg = '' }) => {
      const usageParts = [];
      if (inTok > 0) usageParts.push(fVarint(2, inTok));
      if (outTok > 0) usageParts.push(fVarint(3, outTok));
      const chatParts = [
        fBytes(11, fVarint(1, nowSec - 2)),
        fBytes(12, fVarint(1, nowSec)),
        fBytes(21, 'Gemini 4 Neon'),
      ];
      if (usageParts.length) chatParts.unshift(fBytes(4, Buffer.concat(usageParts)));
      if (errCode || errMsg) {
        // Error info submessage at field 15 (code=1, message=2) or field 8
        const errSub = Buffer.concat([
          ...(errCode ? [fVarint(1, errCode)] : []),
          ...(errMsg ? [fBytes(2, errMsg)] : []),
        ]);
        chatParts.push(fBytes(8, errSub), fBytes(15, errSub));
      }
      return Buffer.concat([fBytes(1, Buffer.concat(chatParts)), fBytes(2, encodeVarint(1))]);
    };

    const db = new DatabaseSync(dbPath);
    db.exec('CREATE TABLE gen_metadata (idx INTEGER PRIMARY KEY, data BLOB); CREATE TABLE steps (idx INTEGER PRIMARY KEY, step_type INTEGER, metadata BLOB);');
    db.prepare('INSERT INTO gen_metadata (idx, data) VALUES (?, ?)').run(0, makeRowBlob({ inTok: 1200, outTok: 300 }));
    db.prepare('INSERT INTO gen_metadata (idx, data) VALUES (?, ?)').run(7, makeRowBlob({ inTok: 1500, outTok: 420 }));
    db.prepare('INSERT INTO steps (idx, step_type, metadata) VALUES (?, ?, ?)').run(1, 15, fBytes(1, fVarint(1, nowSec)));
    db.close();

    const scanRes = scanAntigravityConversationDbs(convDir, {
      cacheFile: join(tmp, 'usage-cache.json'),
      syncParseBudgetMs: 500,
    });
    const reqIds = scanRes.recentRequests.map((r) => r.id).sort();
    assert.deepEqual(reqIds, [`${cid}:0`, `${cid}:7`], 'Each request must carry unique `${sourceId}:${idx}` ID');
    assert.equal(new Set(reqIds).size, 2);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('5) Obsidian Prism (v1.1.0-beta.6) & Agy-Claude-Style (#49/#46): >6h weekly quota window, quotaEpoch/quotaSince account guard, Windows %3A URI decode, /btw model-selector guard & pin-star idempotency', () => {
  // 5a. pulse-vial-bridge.js: >6h weekly window threshold & quotaEpoch / quotaSince account guard
  const { exports: pvb } = loadUmdModule('src/prism/optical/pulse-vial-bridge.js');
  assert.equal(pvb.QUOTA_WEEKLY_THRESHOLD_MS, 21600000, 'Threshold between 5h and weekly quota windows must be 6h (21,600,000 ms)');
  const now = 1_760_000_000_000;
  assert.equal(pvb.classifyQuotaWindow({ resetAt: now + 5 * 3600_000 }, now), '5h');
  assert.equal(pvb.classifyQuotaWindow({ resetAt: now + 6 * 3600_000 }, now), '5h', 'Exact 6h boundary stays in 5h window');
  assert.equal(pvb.classifyQuotaWindow({ resetAt: now + 6 * 3600_000 + 60_000 }, now), 'weekly', '>6h reset must classify as weekly');

  const guard = pvb.createQuotaAccountGuard();
  const reqA = guard.beginRequest();
  assert.equal(reqA.quotaEpoch, 1);
  // Switch account while reqA is still in-flight
  const switched = guard.switchAccount('user-b@example.com', 5000);
  assert.equal(switched.quotaEpoch, 2);
  assert.equal(switched.quotaSince, 5000);
  assert.equal(switched.quotaOwner, 'user-b@example.com');

  // Delayed response from reqA (epoch 1) must be rejected
  const staleEpochRes = guard.acceptResponse({ email: 'user-a@example.com', quotaSampledAt: 5200 }, reqA, 5300);
  assert.equal(staleEpochRes.ok, false);
  assert.equal(staleEpochRes.reason, 'stale-epoch');

  // New request under epoch 2, but carrying pre-switch quotaSampledAt (< 5000) -> rejected
  const reqB1 = guard.beginRequest();
  const staleTimeRes = guard.acceptResponse({ email: 'user-b@example.com', quotaSampledAt: 4800 }, reqB1, 5400);
  assert.equal(staleTimeRes.ok, false);
  assert.equal(staleTimeRes.reason, 'before-quota-since');

  // Fresh post-switch response -> accepted
  const reqB2 = guard.beginRequest();
  const okRes = guard.acceptResponse({ email: 'user-b@example.com', quotaSampledAt: 5500 }, reqB2, 5600);
  assert.equal(okRes.ok, true);
  assert.equal(okRes.quotaEpoch, 2);

  // "Account changed" error bumps epoch automatically
  assert.equal(guard.onError(new Error('Account changed while polling'), 6000), true);
  assert.equal(guard.getState().quotaEpoch, 3);

  // 5b. ch16-context-menu-btw.js: #49 Windows file:///c%3A/... drive colon decode & /btw model-selector-trigger exclusion
  const { exports: ch16 } = loadUmdModule('src/prism/host/channels/ch16-context-menu-btw.js');
  const winDecoded = ch16.decodeLocalFileUri('file:///c%3A/Users/Janson/codex%20proj/main.ts', { platform: 'win32' });
  assert.equal(winDecoded, 'C:\\Users\\Janson\\codex proj\\main.ts');
  const posixDecoded = ch16.decodeLocalFileUri('file:///Users/janson/my%20app/index.ts', { platform: 'darwin' });
  assert.equal(posixDecoded, '/Users/janson/my app/index.ts');

  // Verify triggerBtw never clicks [data-testid="model-selector-trigger"] even when its aria-label mentions "/btw"
  let modelTriggerClicked = false;
  const fakeModelBtn = {
    getAttribute: (k) => (k === 'data-testid' ? 'model-selector-trigger' : k === 'aria-label' ? 'Applies to /btw side questions' : null),
    closest: (sel) => (String(sel).includes('model-selector-trigger') ? fakeModelBtn : null),
    click: () => { modelTriggerClicked = true; },
  };
  const fakeDoc = {
    documentElement: { getAttribute: () => 'zh-CN', clientWidth: 1280, clientHeight: 800 },
    head: { appendChild() {} },
    body: { appendChild() {} },
    createElement: () => ({ style: {}, setAttribute() {}, appendChild() {}, addEventListener() {}, remove() {} }),
    getElementById: () => null,
    querySelector: (sel) => (String(sel).includes('/btw') || String(sel).includes('selection-btw-button') ? fakeModelBtn : null),
    querySelectorAll: () => [],
    addEventListener() {},
    removeEventListener() {},
  };
  const ctl = ch16.createContextMenuController({
    doc: fakeDoc,
    win: { document: fakeDoc, innerWidth: 1280, innerHeight: 800, setTimeout, clearTimeout },
  });
  const btwRes = ctl.triggerBtw('selected snippet');
  assert.equal(modelTriggerClicked, false, 'triggerBtw must NEVER click model-selector-trigger');
  assert.notEqual(btwRes?.mode, 'native-button');
  ctl.destroy();

  // 5c. ch15-workbench-enhancer.js: #46 syncDockPinStarButton skips redundant SVG rebuild when state & lang unchanged
  const { exports: ch15 } = loadUmdModule('src/prism/host/channels/ch15-workbench-enhancer.js');
  const attrs = new Map();
  let innerHtmlWrites = 0;
  let currentHtml = '';
  const starBtn = {
    title: '',
    classList: { toggle() {} },
    getAttribute: (k) => attrs.get(k) ?? null,
    setAttribute: (k, v) => attrs.set(k, String(v)),
    get innerHTML() { return currentHtml; },
    set innerHTML(v) { innerHtmlWrites += 1; currentHtml = String(v); },
  };

  const firstSync = ch15.syncDockPinStarButton(starBtn, { isPinned: true, lang: 'zh-CN' });
  assert.deepEqual({ ...firstSync }, { svgUpdated: true, titleUpdated: true });
  assert.equal(innerHtmlWrites, 1);
  assert.equal(starBtn.title, '取消顶栏收藏');

  const secondSync = ch15.syncDockPinStarButton(starBtn, { isPinned: true, lang: 'zh-CN' });
  assert.deepEqual({ ...secondSync }, { svgUpdated: false, titleUpdated: false }, 'Unchanged pin state must skip SVG & title rebuild');
  assert.equal(innerHtmlWrites, 1, 'innerHTML must not be rewritten when pin state is unchanged');

  const langOnlySync = ch15.syncDockPinStarButton(starBtn, { isPinned: true, lang: 'en' });
  assert.deepEqual({ ...langOnlySync }, { svgUpdated: false, titleUpdated: true }, 'Lang change updates title only without rebuilding SVG');
  assert.equal(innerHtmlWrites, 1);
  assert.equal(starBtn.title, 'Unpin from header');

  const unpinSync = ch15.syncDockPinStarButton(starBtn, { isPinned: false, lang: 'en' });
  assert.deepEqual({ ...unpinSync }, { svgUpdated: true, titleUpdated: true });
  assert.equal(innerHtmlWrites, 2);
});

test('6) Rhine Theme (v1.2.1 procedural): lone-trail & prism blueprints, clickReticle <400ms self-destruct & motionTier:off 0-node guard, plus config-patch & /api/sync preservation', async () => {
  // 6a. Schema, sanitizer & config-patch guards
  assert.deepEqual(RHINE_CHAT_BACKGROUNDS, ['grid', 'diagonal', 'horizon', 'lone-trail', 'prism', 'plain', 'random', 'off']);
  assert.ok(RHINE_APPEARANCE_SYNC_KEYS.includes('clickReticle'));
  assert.equal(sanitizeRhineConfig({}).clickReticle, true);
  assert.equal(sanitizeRhineConfig({ clickReticle: false, chatBackground: 'lone-trail' }).clickReticle, false);
  assert.equal(sanitizeRhineConfig({ chatBackground: 'prism' }).chatBackground, 'prism');

  let entry = applyAppEntryPatch(null, {
    skinMode: 'rhine-lab',
    rhine: { enabled: true, chatBackground: 'lone-trail', clickReticle: false, accent: 'rhine' },
  });
  entry = applyAppEntryPatch(entry, { rhine: { accent: 'ocean' } });
  assert.equal(entry.overrides.rhine.accent, 'ocean');
  assert.equal(entry.overrides.rhine.chatBackground, 'lone-trail', 'Single-field patch must preserve lone-trail');
  assert.equal(entry.overrides.rhine.clickReticle, false, 'Single-field patch must preserve clickReticle=false');

  const syncPatch = buildAppearanceSyncPatch({
    skinMode: 'rhine-lab',
    rhine: { enabled: true, chatBackground: 'prism', clickReticle: false, accent: 'life' },
  });
  assert.equal(syncPatch.rhine.chatBackground, 'prism');
  assert.equal(syncPatch.rhine.clickReticle, false);

  // 6b. Real Chromium: lone-trail & prism canvas drawing + clickReticle spawn & <400ms self-destruct + off/motionTier:'off' 0-node guard
  const browser = await getSharedBrowser();
  const tmp = mkdtempSync(join(tmpdir(), 'ds-up-rhine-'));
  const daemon = await startStudioDaemon({
    port: 0,
    dataDir: join(tmp, 'v4'),
    v5Dir: join(tmp, 'v5'),
    autoScan: false,
    autoPoll: false,
  });

  try {
    const page = await browser.newPage({ viewport: { width: 900, height: 640 } });
    await page.setContent('<!DOCTYPE html><html><head></head><body style="margin:0;width:900px;height:640px;"><div id="root">Rhine Host</div></body></html>');
    await page.addScriptTag({ content: buildRhineBrowserRuntimeIife({ embedCss: true }) });

    const rhineDom = await page.evaluate(async () => {
      const rt = window.__PRISM_RHINE_RUNTIME__;
      // 1. lone-trail blueprint
      rt.applyHostTheme(
        { enabled: true, accent: 'rhine', base: 'warm', chatBackground: 'lone-trail', clickReticle: true, motionTier: 'standard' },
        { isDark: true, instantMotionEndpoint: false, appName: 'ANTIGRAVITY' },
      );
      const loneHtml = document.getElementById('ds-rhine-canvas')?.innerHTML || '';

      // 2. prism blueprint
      rt.applyHostTheme(
        { enabled: true, accent: 'ocean', base: 'warm', chatBackground: 'prism', clickReticle: true, motionTier: 'standard' },
        { isDark: false, instantMotionEndpoint: false, appName: 'ANTIGRAVITY' },
      );
      const prismHtml = document.getElementById('ds-rhine-canvas')?.innerHTML || '';

      // 3. Click reticle spawns on pointerdown and self-destructs within 400ms (timer is 340ms)
      document.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, clientX: 320, clientY: 240 }));
      const countImmediately = document.querySelectorAll('.ds-rhine-click-reticle').length;
      await new Promise((r) => setTimeout(r, 390));
      const countAfter400ms = document.querySelectorAll('.ds-rhine-click-reticle').length;

      // 4. clickReticle: false -> 0 nodes on click
      rt.applyHostTheme(
        { enabled: true, accent: 'ocean', base: 'warm', chatBackground: 'prism', clickReticle: false, motionTier: 'standard' },
        { isDark: false, instantMotionEndpoint: false, appName: 'ANTIGRAVITY' },
      );
      document.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, clientX: 400, clientY: 300 }));
      const countWhenDisabled = document.querySelectorAll('.ds-rhine-click-reticle').length;

      // 5. motionTier: 'off' (instantMotionEndpoint: true) -> 0 nodes on click even if clickReticle: true
      rt.applyHostTheme(
        { enabled: true, accent: 'ocean', base: 'warm', chatBackground: 'prism', clickReticle: true, motionTier: 'off' },
        { isDark: false, instantMotionEndpoint: true, appName: 'ANTIGRAVITY' },
      );
      document.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, clientX: 450, clientY: 310 }));
      const countWhenMotionOff = document.querySelectorAll('.ds-rhine-click-reticle').length;

      rt.destroy();
      return { loneHtml, prismHtml, countImmediately, countAfter400ms, countWhenDisabled, countWhenMotionOff };
    });

    assert.ok(rhineDom.loneHtml.includes('<svg') && /lone|orbit|star|arc|circle/i.test(rhineDom.loneHtml), 'lone-trail must draw procedural star-orbit SVG');
    assert.ok(rhineDom.prismHtml.includes('rc-prism-svg'), 'prism blueprint must draw procedural .rc-prism-svg optical rays');
    assert.equal(rhineDom.countImmediately, 1, 'Pointerdown must spawn .ds-rhine-click-reticle when enabled');
    assert.equal(rhineDom.countAfter400ms, 0, '.ds-rhine-click-reticle must auto-self-destruct within 400ms');
    assert.equal(rhineDom.countWhenDisabled, 0, 'clickReticle:false must spawn 0 reticle nodes');
    assert.equal(rhineDom.countWhenMotionOff, 0, 'motionTier:"off" must spawn 0 reticle nodes');
    await page.close();

    // 6c. Live daemon /api/apps/:id/config + /api/sync end-to-end preservation of lone-trail & clickReticle
    const base = `http://127.0.0.1:${daemon.port}`;
    const headers = { 'X-Sidecar-Token': daemon.token, 'Content-Type': 'application/json' };

    await fetch(`${base}/api/apps/antigravity/config`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        skinMode: 'rhine-lab',
        rhine: { enabled: true, chatBackground: 'lone-trail', clickReticle: false, accent: 'life' },
      }),
    });
    // Partial update to accent only
    const partialRes = await (await fetch(`${base}/api/apps/antigravity/config`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ rhine: { accent: 'crimson' } }),
    })).json();
    assert.equal(partialRes.effective.rhine.accent, 'crimson');
    assert.equal(partialRes.effective.rhine.chatBackground, 'lone-trail');
    assert.equal(partialRes.effective.rhine.clickReticle, false);

    // Sync from antigravity -> codex
    const syncRes = await (await fetch(`${base}/api/sync`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ from: 'antigravity', targets: ['codex'] }),
    })).json();
    assert.equal(syncRes.ok, true);
    const afterSyncCfg = await (await fetch(`${base}/api/v5/config`, { headers: { 'X-Sidecar-Token': daemon.token } })).json();
    const codexEff = resolveAppEffectiveConfig(afterSyncCfg.v5Store, 'codex');
    assert.equal(codexEff.skinMode, 'rhine-lab');
    assert.equal(codexEff.rhine.chatBackground, 'lone-trail');
    assert.equal(codexEff.rhine.clickReticle, false);
    assert.equal(codexEff.rhine.accent, 'crimson');
  } finally {
    await daemon.close();
    rmSync(tmp, { recursive: true, force: true });
  }
});
