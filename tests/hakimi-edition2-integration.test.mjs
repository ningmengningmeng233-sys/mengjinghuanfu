/**
 * @file tests/hakimi-edition2-integration.test.mjs
 * @description DreamSkin Prism v5.0 — Hakimi Edition 2.0 comprehensive real-behavior & real-Chromium E2E test suite.
 * Covers:
 *   1) Schema, 9 factory presets (`factory-hakimi-shattered-prism` & `factory-hakimi-daylight`), and lossless incremental patch/sync;
 *   2) MP4 box dimension reader & validator, adaptive target calculator, LRU cache pruning, gallery catalog & resolver,
 *      atomic download with whitelist/redirect enforcement, 106-pack zip extraction with CORE_16 protection, safe local reveal;
 *   3) Chinese lunar festival & 4-season engine, breakfast/lunch/dinner/snack meal picker, 6 quota tiers, 5 locales;
 *   4) 4 frosted material CSS generator (plates + Nyquist blur downsampling) & repo-wide privacy/perf/notices audit;
 *   5) Isolated Studio Daemon `/api/state < 80KB` & all 10 `/api/hakimi/*` routes + persistence across restart;
 *   6) Real Chromium (Playwright) E2E: Studio UI (420/520/680px zero overflow, preset -> drawer -> previews -> 106 -> splash -> dispose),
 *      Host `ch28-hakimi-suite.js` (`getHostSkinScript`) & DSH native `client.js` (including R6 late-arrival callback zero-leak).
 */

import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  utimesSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

import {
  DEFAULT_HAKIMI,
  FACTORY_PRESETS,
  HAKIMI_GALLERY_VARIANTS,
  HAKIMI_LOCALES as SCHEMA_HAKIMI_LOCALES,
  HAKIMI_MATERIAL_IDS,
  HAKIMI_SPLASH_MODES,
  sanitizeHakimiConfig,
} from '../src/prism/shared/schema.mjs';
import {
  HAKIMI_APPEARANCE_SYNC_KEYS,
  applyAppEntryPatch,
  buildAppearanceSyncPatch,
  mergeConfigPatch,
} from '../src/prism/shared/config-patch.mjs';
import {
  cleanupVideoCache,
  computeAdaptiveVideoTarget,
  isValidMp4File,
  readMp4Dimensions,
} from '../src/prism/hakimi/wallpaper-transcoder.mjs';
import {
  CORE_16_CLIPS,
  PACK106_DOWNLOAD_URL,
  buildDynamicHakimiSheetsManifest,
  downloadHakimiPack106,
  downloadHakimiWallpaper,
  getHakimiGalleryStatus,
  getHakimiPack106Status,
  loadHakimiGalleryCatalog,
  resolveHakimiAssetFile,
  revealLocalPathInFileManager,
} from '../src/prism/hakimi/gallery-and-pack-manager.mjs';
import {
  HAKIMI_FESTIVALS,
  HAKIMI_LOCALES,
  detectHakimiFestival,
  getHakimiI18nStrings,
  getHakimiLunarStatus,
  pickHakimiMealClip,
  pickHakimiQuotaClip,
} from '../src/prism/hakimi/lunar-festival-engine.mjs';
import {
  HAKIMI_BLUR_LEVELS,
  HAKIMI_DIM_LEVELS,
  HAKIMI_MATERIALS,
  bgScaleForBlur,
  buildHakimiMaterialsCss,
} from '../src/prism/hakimi/hakimi-materials-css.mjs';
import { startStudioDaemon } from '../src/studio-daemon.mjs';
import { getHostSkinScript } from '../src/prism/host/index.mjs';
import { buildPluginFiles } from '../src/channels/dsh-plugin.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const require = createRequire(import.meta.url);

// ── Helpers ──────────────────────────────────────────────────────────────────

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c = CRC32_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

/** Build a valid ISO BMFF box `[size(4 BE)][type(4)][payload]`. */
function makeMp4Box(typeAscii, payload) {
  const len = 8 + payload.length;
  const header = Buffer.alloc(8);
  header.writeUInt32BE(len, 0);
  header.write(typeAscii, 4, 4, 'ascii');
  return Buffer.concat([header, payload]);
}

/** Build a minimal valid MP4 (`ftyp` + `mdat` >= 32KiB + `moov/trak/tkhd`) with exact width/height. */
function buildSyntheticMp4Buffer(width = 3840, height = 2160, mdatPayloadBytes = 34 * 1024) {
  const ftypPayload = Buffer.alloc(16);
  ftypPayload.write('isom', 0, 4, 'ascii');
  ftypPayload.writeUInt32BE(512, 4);
  ftypPayload.write('isom', 8, 4, 'ascii');
  ftypPayload.write('mp41', 12, 4, 'ascii');
  const ftyp = makeMp4Box('ftyp', ftypPayload);

  const mdat = makeMp4Box('mdat', Buffer.alloc(mdatPayloadBytes, 0xaa));

  // tkhd version 0 payload must be >= 84 bytes (width at offset 76, height at offset 80 in 16.16 fixed-point)
  const tkhdPayload = Buffer.alloc(84);
  tkhdPayload[0] = 0; // version 0
  tkhdPayload[3] = 3; // flags
  tkhdPayload.writeUInt32BE(1, 12); // track_ID
  tkhdPayload.writeUInt32BE((width * 65536) >>> 0, 76);
  tkhdPayload.writeUInt32BE((height * 65536) >>> 0, 80);
  const tkhd = makeMp4Box('tkhd', tkhdPayload);
  const trak = makeMp4Box('trak', tkhd);
  const moov = makeMp4Box('moov', trak);

  return Buffer.concat([ftyp, mdat, moov]);
}

/** Pure-Node Store (method 0) ZIP builder compatible with Expand-Archive / unzip / tar. */
function buildStoreZipBuffer(entries) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name, 'utf8');
    const dataBuf = Buffer.isBuffer(entry.data) ? entry.data : Buffer.from(String(entry.data), 'utf8');
    const crc = crc32(dataBuf);

    const localHdr = Buffer.alloc(30);
    localHdr.writeUInt32LE(0x04034b50, 0);
    localHdr.writeUInt16LE(20, 4); // version needed
    localHdr.writeUInt16LE(0x0800, 6); // UTF-8 flag
    localHdr.writeUInt16LE(0, 8); // compression: Store
    localHdr.writeUInt16LE(0, 10); // mod time
    localHdr.writeUInt16LE(0x5421, 12); // mod date
    localHdr.writeUInt32LE(crc, 14);
    localHdr.writeUInt32LE(dataBuf.length, 18);
    localHdr.writeUInt32LE(dataBuf.length, 22);
    localHdr.writeUInt16LE(nameBuf.length, 26);
    localHdr.writeUInt16LE(0, 28); // extra len

    localParts.push(localHdr, nameBuf, dataBuf);

    const centralHdr = Buffer.alloc(46);
    centralHdr.writeUInt32LE(0x02014b50, 0);
    centralHdr.writeUInt16LE(20, 4);
    centralHdr.writeUInt16LE(20, 6);
    centralHdr.writeUInt16LE(0x0800, 8);
    centralHdr.writeUInt16LE(0, 10);
    centralHdr.writeUInt16LE(0, 12);
    centralHdr.writeUInt16LE(0x5421, 14);
    centralHdr.writeUInt32LE(crc, 16);
    centralHdr.writeUInt32LE(dataBuf.length, 20);
    centralHdr.writeUInt32LE(dataBuf.length, 24);
    centralHdr.writeUInt16LE(nameBuf.length, 28);
    centralHdr.writeUInt16LE(0, 30);
    centralHdr.writeUInt16LE(0, 32);
    centralHdr.writeUInt16LE(0, 34);
    centralHdr.writeUInt16LE(0, 36);
    centralHdr.writeUInt32LE(0, 38);
    centralHdr.writeUInt32LE(offset, 42);

    centralParts.push(centralHdr, nameBuf);
    offset += localHdr.length + nameBuf.length + dataBuf.length;
  }

  const centralBuf = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralBuf, eocd]);
}

async function fetchDaemon(baseUrl, path, { method = 'GET', token = '', body } = {}) {
  const headers = {};
  if (token) headers['X-Sidecar-Token'] = token;
  if (body !== undefined) headers['Content-Type'] = typeof body === 'string' ? 'application/json' : 'application/json';
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined,
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {}
  return { status: res.status, headers: res.headers, text, json };
}

async function waitForCondition(checkFn, { timeoutMs = 8000, intervalMs = 50, label = 'condition' } = {}) {
  const deadline = Date.now() + timeoutMs;
  let lastErr = null;
  while (Date.now() < deadline) {
    try {
      const val = await checkFn();
      if (val) return val;
    } catch (err) {
      lastErr = err;
    }
    await new Promise((r) => setTimeout(r, intervalMs));
  }
  if (lastErr) throw lastErr;
  throw new Error(`Timed out waiting for ${label} after ${timeoutMs}ms`);
}

function loadPlaywrightAndChrome() {
  let pw = null;
  const localAppData = process.env.LOCALAPPDATA || '';
  const userProfile = process.env.USERPROFILE || '';
  const pwCandidates = [
    process.env.PLAYWRIGHT_PATH,
    'playwright',
    localAppData ? join(localAppData, 'Programs', 'Python', 'Python313', 'Lib', 'site-packages', 'playwright', 'driver', 'package') : '',
    localAppData ? join(localAppData, 'Programs', 'Python', 'Python312', 'Lib', 'site-packages', 'playwright', 'driver', 'package') : '',
    localAppData ? join(localAppData, 'Programs', 'Python', 'Python311', 'Lib', 'site-packages', 'playwright', 'driver', 'package') : '',
    userProfile ? join(userProfile, 'AppData', 'Local', 'Programs', 'Python', 'Python312', 'Lib', 'site-packages', 'playwright', 'driver', 'package') : '',
  ].filter(Boolean);
  for (const cand of pwCandidates) {
    try {
      pw = require(cand);
      if (pw?.chromium?.launch) break;
    } catch {}
  }
  const chromeCandidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    localAppData ? join(localAppData, 'Google', 'Chrome', 'Application', 'chrome.exe') : '',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ].filter(Boolean);
  const executablePath = chromeCandidates.find((p) => existsSync(p)) || undefined;
  return { pw, executablePath };
}

let sharedBrowser = null;
async function getSharedBrowser() {
  if (sharedBrowser) return sharedBrowser;
  const { pw, executablePath } = loadPlaywrightAndChrome();
  assert.ok(pw, 'Playwright is required for real Chromium E2E tests');
  sharedBrowser = await pw.chromium.launch({ executablePath });
  return sharedBrowser;
}

after(async () => {
  if (sharedBrowser) {
    await sharedBrowser.close();
    sharedBrowser = null;
  }
});

// ── 1. Schema, 9 Presets & Cross-App Patch Merging ───────────────────────────

test('1. Schema & 9 FACTORY_PRESETS include Hakimi Shattered Prism & Daylight, and incremental patches preserve sibling hakimi fields', () => {
  assert.equal(FACTORY_PRESETS.length, 9, 'FACTORY_PRESETS must have 9 presets');

  const shattered = FACTORY_PRESETS.find((p) => p.id === 'factory-hakimi-shattered-prism');
  const daylight = FACTORY_PRESETS.find((p) => p.id === 'factory-hakimi-daylight');
  assert.ok(shattered, 'must include factory-hakimi-shattered-prism');
  assert.ok(daylight, 'must include factory-hakimi-daylight');
  assert.match(shattered.name, /晶曜/);
  assert.equal(shattered.patch.themeMode, 'dark');
  assert.equal(shattered.patch.hakimi.enabled, true);
  assert.equal(shattered.patch.hakimi.material, 'crystal');
  assert.equal(shattered.patch.hakimi.activeGalleryId, 'shattered_prism');

  assert.match(daylight.name, /星昼浅瓷/);
  assert.equal(daylight.patch.themeMode, 'light');
  assert.equal(daylight.patch.hakimi.enabled, true);
  assert.equal(daylight.patch.hakimi.material, 'daylight');

  // Verify sanitizeHakimiConfig bounds & validation
  assert.deepEqual(HAKIMI_MATERIAL_IDS, ['crystal', 'velvet', 'aurora', 'daylight']);
  assert.deepEqual(HAKIMI_SPLASH_MODES, ['off', 'fast', 'full']);
  assert.deepEqual(HAKIMI_GALLERY_VARIANTS, ['auto', 'video', 'image']);
  assert.deepEqual(SCHEMA_HAKIMI_LOCALES, ['zh-CN', 'zh-TW', 'en', 'ja', 'ko']);
  const sanitized = sanitizeHakimiConfig({
    enabled: true,
    material: 'invalid-mat',
    bgBlurLevel: 99,
    bgDimLevel: -5,
    splashMode: 'full',
    peekCat: false,
    activeGalleryId: '../evil',
  }, DEFAULT_HAKIMI);
  assert.equal(sanitized.material, 'crystal');
  assert.equal(sanitized.bgBlurLevel, 3);
  assert.equal(sanitized.bgDimLevel, 0);
  assert.equal(sanitized.splashMode, 'full');
  assert.equal(sanitized.peekCat, false);
  assert.equal(sanitized.activeGalleryId, 'default');

  // mergeConfigPatch preserves sibling hakimi keys & false/0
  const baseCfg = {
    skinMode: 'wallpaper',
    hakimi: {
      enabled: true,
      material: 'crystal',
      bgBlurLevel: 2,
      bgDimLevel: 1,
      peekCat: false,
      splashMode: 'full',
      activeGalleryId: 'shattered_prism',
      petLocale: 'ja',
    },
  };
  const mergedMat = mergeConfigPatch(baseCfg, { hakimi: { material: 'velvet' } });
  assert.equal(mergedMat.hakimi.material, 'velvet');
  assert.equal(mergedMat.hakimi.peekCat, false);
  assert.equal(mergedMat.hakimi.splashMode, 'full');
  assert.equal(mergedMat.hakimi.activeGalleryId, 'shattered_prism');
  assert.equal(mergedMat.hakimi.petLocale, 'ja');

  const mergedBlurZero = mergeConfigPatch(mergedMat, { hakimi: { bgBlurLevel: 0 } });
  assert.equal(mergedBlurZero.hakimi.bgBlurLevel, 0);
  assert.equal(mergedBlurZero.hakimi.material, 'velvet');
  assert.equal(mergedBlurZero.hakimi.splashMode, 'full');

  // applyAppEntryPatch preserves sibling hakimi overrides
  const entry0 = {
    skinEnabled: true,
    inheritGlobal: false,
    overrides: {
      hakimi: {
        enabled: true,
        material: 'crystal',
        bgBlurLevel: 2,
        peekCat: false,
        splashMode: 'fast',
        activeGalleryId: 'shattered_prism',
      },
    },
  };
  const entry1 = applyAppEntryPatch(entry0, { hakimi: { bgBlurLevel: 3 } });
  assert.equal(entry1.inheritGlobal, false);
  assert.equal(entry1.overrides.hakimi.bgBlurLevel, 3);
  assert.equal(entry1.overrides.hakimi.material, 'crystal');
  assert.equal(entry1.overrides.hakimi.peekCat, false);
  assert.equal(entry1.overrides.hakimi.splashMode, 'fast');
  assert.equal(entry1.overrides.hakimi.activeGalleryId, 'shattered_prism');

  // buildAppearanceSyncPatch keeps appearance keys & excludes boot/behavior unless includeHakimiBoot=true
  const sourceEff = {
    skinMode: 'wallpaper',
    hakimi: {
      enabled: true,
      material: 'aurora',
      bgBlurLevel: 2,
      bgDimLevel: 3,
      sidebarCrystal: true,
      composerSnow: false,
      peekCat: true,
      petLocale: 'ko',
      activeGalleryId: 'shattered_prism',
      activeGalleryVariant: 'video',
      splashMode: 'full',
      petSound: false,
      contextCompactBar: false,
      fileRevealMenu: false,
      starlightEffort: true,
    },
  };
  const syncDefault = buildAppearanceSyncPatch(sourceEff);
  for (const k of HAKIMI_APPEARANCE_SYNC_KEYS) {
    assert.equal(syncDefault.hakimi[k], sourceEff.hakimi[k], `sync patch must include ${k}`);
  }
  assert.equal('splashMode' in syncDefault.hakimi, false, 'splashMode must not sync without includeHakimiBoot');
  assert.equal('petSound' in syncDefault.hakimi, false, 'petSound must not sync without includeHakimiBoot');

  const targetWithBoot = applyAppEntryPatch(entry1, syncDefault);
  assert.equal(targetWithBoot.overrides.hakimi.material, 'aurora');
  assert.equal(targetWithBoot.overrides.hakimi.splashMode, 'fast', 'target splashMode preserved across appearance sync');

  const syncWithBoot = buildAppearanceSyncPatch(sourceEff, { includeHakimiBoot: true });
  assert.equal(syncWithBoot.hakimi.splashMode, 'full');
  assert.equal(syncWithBoot.hakimi.petSound, false);
  assert.equal(syncWithBoot.hakimi.starlightEffort, true);
});

// ── 2. MP4 Transcoder, Gallery, 106-Pack & Safe Local Reveal ─────────────────

test('2a. MP4 transcoder reads moov/trak/tkhd dimensions, validates ftyp, computes adaptive targets & prunes LRU cache', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-hk-mp4-'));
  try {
    const validMp4 = join(tmp, 'sample-4k.mp4');
    writeFileSync(validMp4, buildSyntheticMp4Buffer(3840, 2160));
    assert.equal(isValidMp4File(validMp4), true);
    assert.deepEqual(readMp4Dimensions(validMp4), { width: 3840, height: 2160 });

    const tooSmallMp4 = join(tmp, 'tiny.mp4');
    writeFileSync(tooSmallMp4, buildSyntheticMp4Buffer(1920, 1080, 128));
    assert.equal(isValidMp4File(tooSmallMp4), false, 'files < 32KiB must fail isValidMp4File');

    const badHeaderFile = join(tmp, 'not-mp4.mp4');
    writeFileSync(badHeaderFile, Buffer.alloc(40 * 1024, 0x41));
    assert.equal(isValidMp4File(badHeaderFile), false, 'non-ftyp header must fail');
    assert.equal(readMp4Dimensions(badHeaderFile), null);

    // computeAdaptiveVideoTarget
    const t1080 = computeAdaptiveVideoTarget(3840, 2160, 60, '1080p');
    assert.equal(t1080.needTranscode, true);
    assert.equal(t1080.targetW, 1920);
    assert.equal(t1080.targetH, 1080);
    assert.equal(t1080.targetFps, 30);
    assert.equal(t1080.reason, 'downscale');

    const t1440 = computeAdaptiveVideoTarget(3840, 2160, 60, '1440p');
    assert.equal(t1440.needTranscode, true);
    assert.equal(t1440.targetW, 2560);
    assert.equal(t1440.targetH, 1440);
    assert.equal(t1440.targetFps, 30);

    const tOrig = computeAdaptiveVideoTarget(3840, 2160, 60, 'original');
    assert.equal(tOrig.needTranscode, false);
    assert.equal(tOrig.targetW, 3840);
    assert.equal(tOrig.targetH, 2160);

    const tAuto = computeAdaptiveVideoTarget({ srcW: 3840, srcH: 2160, srcFps: 60, screenW: 1920, screenH: 1080, resMode: 'auto' });
    assert.equal(tAuto.needTranscode, true);
    assert.equal(tAuto.targetW, 1920);
    assert.equal(tAuto.targetH, 1080);
    assert.equal(tAuto.targetFps, 30);

    const tNoUpscale = computeAdaptiveVideoTarget(1280, 720, 24, '1080p');
    assert.equal(tNoUpscale.needTranscode, false);
    assert.equal(tNoUpscale.targetW, 1280);
    assert.equal(tNoUpscale.targetH, 720);
    assert.equal(tNoUpscale.reason, 'already-native');

    // LRU cache cleanup
    const cacheDir = join(tmp, 'cache');
    mkdirSync(cacheDir, { recursive: true });
    const baseSec = 1700000000;
    const mp4Files = ['a.mp4', 'b.mp4', 'c.mp4', 'd.mp4', 'e.mp4'].map((name, idx) => {
      const p = join(cacheDir, name);
      writeFileSync(p, Buffer.from(`mp4-${name}`));
      const t = new Date((baseSec + idx * 60) * 1000);
      utimesSync(p, t, t);
      return p;
    });
    const orphanTmp = join(cacheDir, 'broken.mp4.tmp-1234');
    writeFileSync(orphanTmp, Buffer.from('tmp'));

    const pruned = cleanupVideoCache(cacheDir, 3, mp4Files[0]);
    assert.equal(existsSync(orphanTmp), false, 'orphan .tmp- file must be deleted');
    assert.equal(existsSync(mp4Files[0]), true, 'explicit keepFile must survive LRU prune');
    assert.equal(existsSync(mp4Files[1]), false, 'second-oldest unpinned file must be pruned');
    assert.equal(existsSync(mp4Files[2]), true);
    assert.equal(existsSync(mp4Files[3]), true);
    assert.equal(existsSync(mp4Files[4]), true);
    assert.equal(pruned.kept, 4);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('2b. Gallery catalog, asset resolver (plates/sounds/sheets/previews & traversal block), atomic download & 106-pack zip whitelist + local reveal', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-hk-pack-'));
  try {
    const storageDir = join(tmp, 'hakimi-storage');
    mkdirSync(storageDir, { recursive: true });

    // Catalog check
    const catalog = loadHakimiGalleryCatalog();
    assert.equal(catalog.version, 2);
    const wpDefault = catalog.wallpapers.find((w) => w.id === 'default');
    const wpPrism = catalog.wallpapers.find((w) => w.id === 'shattered_prism');
    assert.ok(wpDefault && /星海回眸/.test(wpDefault.names['zh-CN']));
    assert.ok(wpPrism && /碎镜星穹/.test(wpPrism.names['zh-CN']));

    // Traversal rejections
    for (const bad of [
      { folder: 'plates', file: '../package.json' },
      { folder: 'plates', file: '..\\secret.png' },
      { folder: 'gallery', file: 'shattered_prism/../../secret.jpg' },
      { folder: 'sheets', file: 'evil.js' },
      { folder: 'unknown', file: 'grain-tile.png' },
    ]) {
      assert.equal(resolveHakimiAssetFile({ ...bad, storageDir }), null, `must block ${JSON.stringify(bad)}`);
    }

    // All 7 bundled plates
    for (const plate of [
      'bubble-plate.png',
      'card-plate.png',
      'composer-plate.png',
      'grain-tile.png',
      'panel-plate.png',
      'sidebar-plate.png',
      'silk-weave-tile.png',
    ]) {
      const p = resolveHakimiAssetFile({ folder: 'plates', file: plate, storageDir });
      assert.ok(p && existsSync(p), `plate must resolve: ${plate}`);
    }

    // All 7 bundled sounds
    for (const snd of ['alert.wav', 'bonk.wav', 'hiss.wav', 'land.wav', 'nom.wav', 'nya.wav', 'palm.wav']) {
      const p = resolveHakimiAssetFile({ folder: 'sounds', file: snd, storageDir });
      assert.ok(p && existsSync(p), `sound must resolve: ${snd}`);
    }

    // 2 gallery previews + sheets
    for (const gf of ['default/preview.jpg', 'shattered_prism/preview.jpg']) {
      const p = resolveHakimiAssetFile({ folder: 'gallery', file: gf, storageDir });
      assert.ok(p && existsSync(p), `gallery preview must resolve: ${gf}`);
    }
    for (const sf of ['rest.png', 'drowsy.png', 'sleep.png', 'idle_0.webp', 'manifest.json']) {
      const p = resolveHakimiAssetFile({ folder: 'sheets', file: sf, storageDir });
      assert.ok(p && existsSync(p), `sheet asset must resolve: ${sf}`);
    }

    // Before download: shattered_prism image not installed
    const statusBefore = getHakimiGalleryStatus({ storageDir });
    const prismBefore = statusBefore.wallpapers.find((w) => w.id === 'shattered_prism');
    assert.equal(prismBefore.hasPreview, true);
    assert.equal(prismBefore.hasImage, false);

    // Mocked fetchImpl atomic download (follows allowed GitHub CDN redirect)
    const fakeJpg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(12 * 1024, 0x42)]);
    const mockFetch = async (url) => {
      if (url.startsWith('https://github.com/')) {
        return {
          status: 302,
          ok: false,
          headers: new Map([['location', 'https://objects.githubusercontent.com/cdn/shattered_prism_2k.jpg']]),
        };
      }
      return {
        status: 200,
        ok: true,
        headers: new Map([['content-length', String(fakeJpg.length)]]),
        async arrayBuffer() {
          return fakeJpg.buffer.slice(fakeJpg.byteOffset, fakeJpg.byteOffset + fakeJpg.byteLength);
        },
      };
    };
    const dlRes = await downloadHakimiWallpaper({
      id: 'shattered_prism',
      scope: 'image',
      storageDir,
      fetchImpl: mockFetch,
    });
    assert.equal(dlRes.ok, true);
    assert.equal(dlRes.results.image.bytes, fakeJpg.length);

    const statusAfter = getHakimiGalleryStatus({ storageDir });
    const prismAfter = statusAfter.wallpapers.find((w) => w.id === 'shattered_prism');
    assert.equal(prismAfter.hasImage, true);
    assert.ok(prismAfter.imagePath && prismAfter.imagePath.startsWith(storageDir));

    // Reject non-whitelisted redirect host
    await assert.rejects(
      () =>
        downloadHakimiWallpaper({
          id: 'shattered_prism',
          scope: 'image',
          storageDir,
          fetchImpl: async () => ({
            status: 302,
            ok: false,
            headers: new Map([['location', 'https://evil.example.com/bad.jpg']]),
          }),
        }),
      /disallowed-redirect-host/,
    );

    // Reject non-whitelisted initial URL when no custom fetchImpl bypasses allowlist
    await assert.rejects(
      () => downloadHakimiPack106({ storageDir, url: 'https://evil.example.com/pack106.zip' }),
      /disallowed-download-url/,
    );

    // Build local test zip with expansion-manifest.json + valid play_demo_0.webp + CORE_16 idle_0.webp + disallowed file
    assert.ok(CORE_16_CLIPS.includes('idle'));
    assert.ok(PACK106_DOWNLOAD_URL.startsWith('https://github.com/hillarybeasley8876-dot/antigravity-hakimi-theme/releases/'));
    const beforePackStatus = getHakimiPack106Status({ storageDir });

    const testZipPath = join(tmp, 'test-pack106.zip');
    const expManifest = {
      clips: {
        play_demo: {
          files: ['play_demo_0.webp'],
          duration: 6.5,
          fps: 11,
          pack: 'ext106',
        },
      },
    };
    const zipBuf = buildStoreZipBuffer([
      { name: 'expansion-manifest.json', data: JSON.stringify(expManifest) },
      { name: 'sheets/play_demo_0.webp', data: Buffer.from('RIFFdemoWEBP') },
      { name: 'sheets/idle_0.webp', data: Buffer.from('MALICIOUS_CORE_OVERWRITE') },
      { name: 'notes.txt', data: Buffer.from('not-allowed') },
    ]);
    writeFileSync(testZipPath, zipBuf);

    const packRes = await downloadHakimiPack106({ storageDir, url: testZipPath });
    assert.equal(packRes.ok, true);
    assert.equal(packRes.copied, 2, 'only expansion-manifest.json and play_demo_0.webp should be copied');
    assert.equal(packRes.skippedCore, 1, 'idle_0.webp must be blocked by CORE_16 protection');
    assert.equal(packRes.skippedDisallowed, 1, 'notes.txt must be skipped');
    assert.equal(existsSync(join(storageDir, 'sheets', 'play_demo_0.webp')), true);
    assert.equal(existsSync(join(storageDir, 'sheets', 'idle_0.webp')), false, 'core clip must never be written to user sheets');

    const dynManifest = buildDynamicHakimiSheetsManifest({ storageDir });
    assert.ok(dynManifest.availableClips.play_demo, 'play_demo clip should become available');
    assert.equal(dynManifest.installedCount, beforePackStatus.installedCount + 1);

    // revealLocalPathInFileManager({ action: 'check' })
    const existingReveal = await revealLocalPathInFileManager({
      targetPath: join(storageDir, 'sheets', 'play_demo_0.webp'),
      action: 'check',
    });
    assert.equal(existingReveal.ok, true);
    assert.equal(existingReveal.exists, true);
    assert.equal(existingReveal.isDirectory, false);

    const missingReveal = await revealLocalPathInFileManager({
      targetPath: join(storageDir, 'sheets', 'missing-file.webp'),
      action: 'check',
    });
    assert.equal(missingReveal.ok, false);
    assert.equal(missingReveal.exists, false);
    assert.equal(missingReveal.error, 'not_found');

    const invalidReveal = await revealLocalPathInFileManager({
      targetPath: 'bad\0path',
      action: 'check',
    });
    assert.equal(invalidReveal.ok, false);
    assert.equal(invalidReveal.error, 'invalid_path');
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

// ── 3. Lunar Festival Engine, Meals, 6 Quota Tiers & 5 Locales ───────────────

test('3. Lunar festival engine detects festivals & 4 seasons, 3 meals, 6 quota tiers, and 5 locales', () => {
  assert.equal(detectHakimiFestival(new Date('2025-01-29T12:00:00')).id, 'spring_festival');
  assert.equal(detectHakimiFestival(new Date('2025-10-06T12:00:00')).id, 'mid_autumn');
  assert.equal(detectHakimiFestival(new Date('2025-12-25T12:00:00')).id, 'christmas');

  assert.equal(detectHakimiFestival(new Date('2025-03-15T12:00:00')).id, 'spring');
  assert.equal(detectHakimiFestival(new Date('2025-07-15T12:00:00')).id, 'summer');
  assert.equal(detectHakimiFestival(new Date('2025-09-20T12:00:00')).id, 'autumn');
  assert.equal(detectHakimiFestival(new Date('2025-02-20T12:00:00')).id, 'winter');
  assert.ok(Object.keys(HAKIMI_FESTIVALS).length >= 14);

  // Meals
  const bf = pickHakimiMealClip(new Date('2025-03-15T08:15:00'), 60);
  const ln = pickHakimiMealClip(new Date('2025-03-15T12:20:00'), 60);
  const dn = pickHakimiMealClip(new Date('2025-03-15T19:10:00'), 60);
  const sn = pickHakimiMealClip(new Date('2025-03-15T23:30:00'), 20);
  assert.equal(bf.slot, 'breakfast');
  assert.equal(ln.slot, 'lunch');
  assert.equal(dn.slot, 'dinner');
  assert.equal(sn.slot, 'snack');
  assert.equal(sn.urgent, true);

  // 6 quota tiers
  const expectedTiers = [
    [95, 'bal_full'],
    [75, 'bal_jingling'],
    [50, 'bal_normal'],
    [20, 'bal_frown'],
    [5, 'bal_empty'],
    [0, 'bal_zero'],
  ];
  for (const [pct, clip] of expectedTiers) {
    assert.equal(pickHakimiQuotaClip(pct, 'zh-CN').clip, clip, `pct=${pct} must map to ${clip}`);
  }

  // 5 locales non-empty
  assert.deepEqual(HAKIMI_LOCALES, ['zh-CN', 'zh-TW', 'en', 'ja', 'ko']);
  for (const loc of HAKIMI_LOCALES) {
    const str = getHakimiI18nStrings(loc);
    assert.ok(str.petName && str.docTitle);
    assert.ok(str.tabs.care && str.materials.crystal && str.dock.menu && str.greetings.morning && str.pack106.installed);
    const st = getHakimiLunarStatus({ date: new Date('2025-03-15T09:00:00'), quotaPct: 75, locale: loc });
    assert.equal(st.locale, loc);
    assert.ok(st.greeting.length > 0);
    assert.ok(st.festival.localizedName.length > 0);
    assert.ok(st.quota.label.length > 0 && st.quota.line.length > 0);
  }
});

// ── 4. Materials CSS + Repo Privacy/Performance/Notices Audit ────────────────

test('4. buildHakimiMaterialsCss emits 4 materials + Nyquist downsampling, and static privacy/perf/notices audit passes', () => {
  assert.equal(HAKIMI_DIM_LEVELS.length, 4);
  assert.equal(HAKIMI_BLUR_LEVELS.length, 4);
  assert.equal(bgScaleForBlur(0), 1);
  assert.equal(bgScaleForBlur(24), 1.09);

  for (const matId of Object.keys(HAKIMI_MATERIALS)) {
    const css = buildHakimiMaterialsCss({ material: matId, bgBlurLevel: 2, bgDimLevel: 1 });
    assert.ok(css.includes('bubble-plate.png'));
    assert.ok(css.includes('composer-plate.png'));
    assert.ok(css.includes('card-plate.png'));
    assert.ok(css.includes('data-ds-hk-blur-half="1"') && css.includes('scale(2)'));
    assert.ok(css.includes('data-ds-hk-blur-quarter="1"') && css.includes('scale(4)'));
    if (matId === 'velvet') {
      assert.ok(css.includes('silk-weave-tile.png'));
    } else if (matId === 'daylight') {
      assert.ok(css.includes('linear-gradient(125deg'));
    } else {
      assert.ok(css.includes('grain-tile.png'));
    }
  }

  const auditTargets = [
    'src/prism/hakimi/splash-choreography.js',
    'src/prism/host/channels/ch28-hakimi-suite.js',
    'src/channels/dsh-plugin/lib/ch28-hakimi-suite.js',
    'src/channels/dsh-plugin/lib/hakimi-splash.js',
    'src/prism/hakimi/hakimi-materials-css.mjs',
  ];
  for (const rel of auditTargets) {
    const src = readFileSync(join(ROOT, rel), 'utf8');
    // Strip JS/CSS comments so JSDoc guardrail notes (e.g. "ZERO transition: all") are not flagged as code
    const codeOnly = src
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/^\s*\/\/.*$/gm, '');
    assert.equal(/\blocalStorage\b/.test(codeOnly), false, `${rel} must not use localStorage`);
    assert.equal(/\bsessionStorage\b/.test(codeOnly), false, `${rel} must not use sessionStorage`);
    assert.equal(/\bdocument\.cookie\b/.test(codeOnly), false, `${rel} must not use document.cookie`);
    assert.equal(/transition\s*:\s*all\b/i.test(codeOnly), false, `${rel} must not use transition: all`);
    assert.equal(
      /transition(?:-property)?\s*:[^;\n{}]*backdrop-filter/i.test(codeOnly),
      false,
      `${rel} must not transition backdrop-filter`,
    );
    if (rel.endsWith('.js')) {
      assert.doesNotThrow(() => new vm.Script(src, { filename: rel }), `${rel} must parse cleanly as JS`);
    }
  }
  const generatedCssCode = buildHakimiMaterialsCss({ material: 'crystal', bgBlurLevel: 2, bgDimLevel: 1 })
    .replace(/\/\*[\s\S]*?\*\//g, '');
  assert.equal(/transition\s*:\s*all\b/i.test(generatedCssCode), false, 'generated CSS must not contain transition: all');
  assert.equal(
    /transition(?:-property)?\s*:[^;\n{}]*backdrop-filter/i.test(generatedCssCode),
    false,
    'generated CSS must not transition backdrop-filter',
  );

  const notices = readFileSync(join(ROOT, 'THIRD-PARTY-NOTICES.md'), 'utf8');
  for (const upstream of [
    'antigravity-hakimi-theme',
    'antigravity-gemini-pet',
    'antigravity-pet',
    'dsh-pet',
  ]) {
    assert.ok(notices.includes(upstream), `THIRD-PARTY-NOTICES.md must credit ${upstream}`);
  }
});

// ── 5. Isolated Daemon 10 /api/hakimi/* Routes + /api/state < 80KB ───────────

test('5. Isolated Studio Daemon keeps /api/state < 80KB and serves all 10 /api/hakimi/* routes with persisted quick-actions', async (t) => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-hk-daemon-'));
  const v4Dir = join(tmp, 'v4');
  const v5Dir = join(tmp, 'v5');
  const dshPluginsDir = join(tmp, 'dsh-plugins');
  mkdirSync(v4Dir, { recursive: true });
  mkdirSync(v5Dir, { recursive: true });
  mkdirSync(dshPluginsDir, { recursive: true });

  const prevDshEnv = process.env.DREAMSKIN_DSH_PLUGINS_DIR;
  const prevNoOpen = process.env.DREAMSKIN_NO_OPEN;
  process.env.DREAMSKIN_DSH_PLUGINS_DIR = dshPluginsDir;
  process.env.DREAMSKIN_NO_OPEN = '1';

  let daemon = await startStudioDaemon({
    port: 0,
    dataDir: v4Dir,
    v5DataDir: v5Dir,
    legacyRoot: join(tmp, 'legacy'),
    skipV3Migration: true,
    skipV4Migration: true,
    skipStartupScan: true,
    disableDeferredScan: true,
    skipInitialAppsScan: true,
    autoScan: false,
    autoPoll: false,
    noOpenExplorer: true,
  });

  try {
    const base = `http://127.0.0.1:${daemon.port}`;
    const tok = daemon.token;

    await t.test('5a. /api/state core payload < 80KB (full < 160KB, zero Hakimi splash/gallery/pack106 bloat)', async () => {
      const stateRes = await fetchDaemon(base, '/api/state', { token: tok });
      assert.equal(stateRes.status, 200);
      const stateJson = stateRes.json;
      const coreBytes = Buffer.byteLength(JSON.stringify({ ...stateJson, apps: [] }), 'utf8');
      const fullBytes = Buffer.byteLength(stateRes.text, 'utf8');
      assert.ok(coreBytes < 80 * 1024, `/api/state core payload (sans apps) must be < 80KB, got ${coreBytes} bytes`);
      assert.ok(fullBytes < 160 * 1024, `Full /api/state payload must be < 160KB, got ${fullBytes} bytes`);
      assert.equal(stateRes.text.includes('installAntigravityHakimiSplash'), false, '/api/state must never inline splash-choreography.js');
      assert.equal(stateRes.text.includes('antigravity-hakimi-106-pack-v3.zip'), false, '/api/state must never inline pack106 catalog');
    });

    await t.test('5b. all 10 /api/hakimi/* routes and quick-action persistence across daemon restart', async () => {
      // 1. GET /api/hakimi/assets/... (200 & traversal 400/404)
      const grainRes = await fetch(`${base}/api/hakimi/assets/plates/grain-tile.png`);
      assert.equal(grainRes.status, 200);
      assert.equal(grainRes.headers.get('content-type'), 'image/png');
      const grainBuf = Buffer.from(await grainRes.arrayBuffer());
      assert.ok(grainBuf.length > 100);

      const badAsset1 = await fetch(`${base}/api/hakimi/assets/plates/..%2F..%2Fpackage.json`);
      assert.ok(badAsset1.status === 400 || badAsset1.status === 404);
      const badAsset2 = await fetch(`${base}/api/hakimi/assets/plates/nonexistent.png`);
      assert.equal(badAsset2.status, 404);

      // 2. GET /api/hakimi/splash.js
      const splashRes = await fetchDaemon(base, '/api/hakimi/splash.js');
      assert.equal(splashRes.status, 200);
      assert.match(splashRes.headers.get('content-type') || '', /javascript/);
      assert.ok(splashRes.text.includes('__dsHakimiSplash'));

      // 3. GET /api/hakimi/gallery
      const galRes = await fetchDaemon(base, '/api/hakimi/gallery', { token: tok });
      assert.equal(galRes.status, 200);
      assert.equal(galRes.json.ok, true);
      assert.ok(galRes.json.wallpapers.some((w) => w.id === 'default'));
      assert.ok(galRes.json.wallpapers.some((w) => w.id === 'shattered_prism'));

      // 4. POST /api/hakimi/gallery/download (offline input validation)
      const badDl = await fetchDaemon(base, '/api/hakimi/gallery/download', {
        method: 'POST',
        token: tok,
        body: { id: '../bad', scope: 'image' },
      });
      assert.equal(badDl.status, 400);

      // 5. POST /api/hakimi/gallery/activate (default gallery preview/fallback)
      const actRes = await fetchDaemon(base, '/api/hakimi/gallery/activate', {
        method: 'POST',
        token: tok,
        body: { id: 'default', variant: 'image' },
      });
      assert.equal(actRes.status, 200);
      assert.equal(actRes.json.ok, true);
      assert.equal(actRes.json.hakimi.activeGalleryId, 'default');

      // 6. GET /api/hakimi/pack106
      const p106Res = await fetchDaemon(base, '/api/hakimi/pack106', { token: tok });
      assert.equal(p106Res.status, 200);
      assert.equal(p106Res.json.ok, true);
      assert.ok(p106Res.json.totalCatalogCount >= 100);

      // 7. POST /api/hakimi/pack106/download (offline body validation)
      const badPackDl = await fetchDaemon(base, '/api/hakimi/pack106/download', {
        method: 'POST',
        token: tok,
        body: 'null',
      });
      assert.equal(badPackDl.status, 400);

      // 8. GET /api/hakimi/lunar-status
      const lunarRes = await fetchDaemon(base, '/api/hakimi/lunar-status?locale=en&quotaPct=50', { token: tok });
      assert.equal(lunarRes.status, 200);
      assert.equal(lunarRes.json.ok, true);
      assert.equal(lunarRes.json.locale, 'en');
      assert.equal(lunarRes.json.quota.clip, 'bal_normal');

      // 9. POST /api/hakimi/reveal-in-explorer (check)
      const probeFile = join(tmp, 'reveal-probe.txt');
      writeFileSync(probeFile, 'ok', 'utf8');
      const revOk = await fetchDaemon(base, '/api/hakimi/reveal-in-explorer', {
        method: 'POST',
        token: tok,
        body: { path: probeFile, action: 'check' },
      });
      assert.equal(revOk.status, 200);
      assert.equal(revOk.json.ok, true);
      assert.equal(revOk.json.exists, true);

      const revMiss = await fetchDaemon(base, '/api/hakimi/reveal-in-explorer', {
        method: 'POST',
        token: tok,
        body: { path: join(tmp, 'missing.txt'), action: 'check' },
      });
      assert.equal(revMiss.status, 404);

      // 10. POST /api/hakimi/quick-action (cycle material / blur / dim / splash + persist across restart)
      const qaMat = await fetchDaemon(base, '/api/hakimi/quick-action', {
        method: 'POST',
        token: tok,
        body: { action: 'material' },
      });
      assert.equal(qaMat.status, 200);
      assert.equal(qaMat.json.hakimi.material, 'velvet');

      const qaBlur = await fetchDaemon(base, '/api/hakimi/quick-action', {
        method: 'POST',
        token: tok,
        body: { action: 'blur' },
      });
      assert.equal(qaBlur.status, 200);
      assert.equal(qaBlur.json.hakimi.bgBlurLevel, 2);

      const qaDim = await fetchDaemon(base, '/api/hakimi/quick-action', {
        method: 'POST',
        token: tok,
        body: { action: 'dim' },
      });
      assert.equal(qaDim.status, 200);
      assert.equal(qaDim.json.hakimi.bgDimLevel, 2);

      const qaSplash = await fetchDaemon(base, '/api/hakimi/quick-action', {
        method: 'POST',
        token: tok,
        body: { action: 'splash' },
      });
      assert.equal(qaSplash.status, 200);
      assert.equal(qaSplash.json.hakimi.splashMode, 'full');

      // Restart daemon against same v5DataDir to verify real disk persistence
      await daemon.close();
      daemon = await startStudioDaemon({
        port: 0,
        dataDir: v4Dir,
        v5DataDir: v5Dir,
        legacyRoot: join(tmp, 'legacy'),
        skipV3Migration: true,
        skipV4Migration: true,
        skipStartupScan: true,
        disableDeferredScan: true,
        skipInitialAppsScan: true,
        autoScan: false,
        autoPoll: false,
        noOpenExplorer: true,
      });
      const base2 = `http://127.0.0.1:${daemon.port}`;
      const afterRestart = await fetchDaemon(base2, '/api/state', { token: daemon.token });
      assert.equal(afterRestart.status, 200);
      assert.equal(afterRestart.json.v5Store.global.hakimi.material, 'velvet');
      assert.equal(afterRestart.json.v5Store.global.hakimi.bgBlurLevel, 2);
      assert.equal(afterRestart.json.v5Store.global.hakimi.bgDimLevel, 2);
      assert.equal(afterRestart.json.v5Store.global.hakimi.splashMode, 'full');
    });
  } finally {
    await daemon.close();
    if (prevDshEnv === undefined) delete process.env.DREAMSKIN_DSH_PLUGINS_DIR;
    else process.env.DREAMSKIN_DSH_PLUGINS_DIR = prevDshEnv;
    if (prevNoOpen === undefined) delete process.env.DREAMSKIN_NO_OPEN;
    else process.env.DREAMSKIN_NO_OPEN = prevNoOpen;
    rmSync(tmp, { recursive: true, force: true });
  }
});

// ── 6. Real Chromium (Playwright) E2E Tests ──────────────────────────────────

test('6a. Real Chromium Studio UI (420/520/680px): zero overflow, Shattered Prism preset opens drawer + previews + pack106, splash plays & disposes cleanly', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-hk-studio-e2e-'));
  const v4Dir = join(tmp, 'v4');
  const v5Dir = join(tmp, 'v5');
  const dshPluginsDir = join(tmp, 'dsh-plugins');
  mkdirSync(v4Dir, { recursive: true });
  mkdirSync(v5Dir, { recursive: true });
  mkdirSync(dshPluginsDir, { recursive: true });

  const prevDshEnv = process.env.DREAMSKIN_DSH_PLUGINS_DIR;
  const prevNoOpen = process.env.DREAMSKIN_NO_OPEN;
  process.env.DREAMSKIN_DSH_PLUGINS_DIR = dshPluginsDir;
  process.env.DREAMSKIN_NO_OPEN = '1';

  const daemon = await startStudioDaemon({
    port: 0,
    dataDir: v4Dir,
    v5DataDir: v5Dir,
    legacyRoot: join(tmp, 'legacy'),
    skipV3Migration: true,
    skipV4Migration: true,
    skipStartupScan: true,
    disableDeferredScan: true,
    skipInitialAppsScan: true,
    autoScan: false,
    autoPoll: false,
    noOpenExplorer: true,
  });

  const browser = await getSharedBrowser();
  const page = await browser.newPage({ viewport: { width: 420, height: 860 }, serviceWorkers: 'block' });
  const pageErrors = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));

  try {
    await page.goto(daemon.url, { waitUntil: 'domcontentloaded' });
    await page.locator('[data-factory-preset="factory-hakimi-shattered-prism"]').waitFor({ state: 'visible', timeout: 10000 });

    // Check zero horizontal overflow at 420px / 520px / 680px before expanding
    for (const width of [420, 520, 680]) {
      await page.setViewportSize({ width, height: 860 });
      const overflow = await page.evaluate(() => ({
        scrollW: document.documentElement.scrollWidth,
        innerW: window.innerWidth,
      }));
      assert.ok(
        overflow.scrollW <= overflow.innerW,
        `Studio UI must have zero horizontal overflow at ${width}px (scrollWidth=${overflow.scrollW}, innerWidth=${overflow.innerW})`,
      );
    }

    // Switch back to 420px and click "碎镜星穹 · 晶曜" preset
    await page.setViewportSize({ width: 420, height: 860 });
    await page.locator('[data-factory-preset="factory-hakimi-shattered-prism"]').click();

    await waitForCondition(
      () => page.evaluate(() => Boolean(document.querySelector('#ds-hakimi-drawer[open]'))),
      { label: 'Hakimi drawer auto-open' },
    );

    // Wait for both gallery preview images and 106 pack status badge
    await waitForCondition(
      () =>
        page.evaluate(() => {
          const imgs = Array.from(document.querySelectorAll('#ds-hakimi-drawer img'));
          const badge = document.querySelector('#ds-hakimi-drawer .ds-hakimi-pack-badge');
          const hasDefault = imgs.some((i) => i.getAttribute('src')?.includes('/gallery/default/preview.jpg') && i.complete && i.naturalWidth > 0);
          const hasPrism = imgs.some((i) => i.getAttribute('src')?.includes('/gallery/shattered_prism/preview.jpg') && i.complete && i.naturalWidth > 0);
          return hasDefault && hasPrism && badge && /106/.test(badge.textContent || '');
        }),
      { timeoutMs: 8000, label: 'dual gallery previews and 106 pack badge' },
    );

    // Re-verify zero horizontal overflow with Hakimi drawer expanded across 420 / 520 / 680px
    for (const width of [420, 520, 680]) {
      await page.setViewportSize({ width, height: 860 });
      const overflow = await page.evaluate(() => ({
        scrollW: document.documentElement.scrollWidth,
        innerW: window.innerWidth,
      }));
      assert.ok(
        overflow.scrollW <= overflow.innerW,
        `Expanded Hakimi drawer must have zero horizontal overflow at ${width}px (scrollWidth=${overflow.scrollW}, innerWidth=${overflow.innerW})`,
      );
    }

    // Click "试播晶体开屏" and verify on-demand /api/hakimi/splash.js + #gh-splash-host + clean dispose()
    const splashBtn = page.locator('[data-action="hakimi-play-splash"]');
    await splashBtn.scrollIntoViewIfNeeded();
    await splashBtn.click();

    await waitForCondition(
      () =>
        page.evaluate(() => Boolean(window.__dsHakimiSplash && document.getElementById('gh-splash-host'))),
      { timeoutMs: 8000, label: '#gh-splash-host mounted after splash preview click' },
    );

    const afterDispose = await page.evaluate(() => {
      const playingBefore = window.__dsHakimiSplash.isPlaying();
      window.__dsHakimiSplash.dispose();
      return {
        playingBefore,
        playingAfter: window.__dsHakimiSplash.isPlaying(),
        hasHost: Boolean(document.getElementById('gh-splash-host')),
        hasOverlay: Boolean(document.getElementById('gh-splash-overlay')),
        hasStyle: Boolean(document.getElementById('gh-splash-style')),
      };
    });
    assert.equal(afterDispose.playingBefore, true);
    assert.equal(afterDispose.playingAfter, false);
    assert.equal(afterDispose.hasHost, false);
    assert.equal(afterDispose.hasOverlay, false);
    assert.equal(afterDispose.hasStyle, false);
    assert.deepEqual(pageErrors, [], `Unexpected page errors in Studio UI: ${pageErrors.join('; ')}`);
  } finally {
    await page.close();
    await daemon.close();
    if (prevDshEnv === undefined) delete process.env.DREAMSKIN_DSH_PLUGINS_DIR;
    else process.env.DREAMSKIN_DSH_PLUGINS_DIR = prevDshEnv;
    if (prevNoOpen === undefined) delete process.env.DREAMSKIN_NO_OPEN;
    else process.env.DREAMSKIN_NO_OPEN = prevNoOpen;
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('6b. Real Chromium Host ch28-hakimi-suite & DSH native channel (including R6 late-arrival callback) mount & dispose with zero leaks', async (t) => {
  const browser = await getSharedBrowser();
  const files = buildPluginFiles('5.0.0');
  const hostScript = getHostSkinScript({
    includeOptical: false,
    includeArtScene: false,
    includeChannels: true,
    includeAutoRefraction: false,
    includeLiquidGlassSvg: false,
    includeObservability: false,
    config: { hakimi: { enabled: true } },
  });

  const manifestJson = readFileSync(join(ROOT, 'src', 'prism', 'hakimi', 'assets', 'sheets', 'manifest.json'), 'utf8');
  const restPng = readFileSync(join(ROOT, 'src', 'prism', 'hakimi', 'assets', 'sheets', 'rest.png'));
  const drowsyPng = readFileSync(join(ROOT, 'src', 'prism', 'hakimi', 'assets', 'sheets', 'drowsy.png'));
  const sleepPng = readFileSync(join(ROOT, 'src', 'prism', 'hakimi', 'assets', 'sheets', 'sleep.png'));
  const nyaWav = readFileSync(join(ROOT, 'src', 'prism', 'hakimi', 'assets', 'sounds', 'nya.wav'));
  const splashJs = readFileSync(join(ROOT, 'src', 'prism', 'hakimi', 'splash-choreography.js'), 'utf8');

  const hostHtml = `<!doctype html><html><head></head><body style="margin:0;padding:0;">
    <div style="display:flex;height:720px;width:1200px;">
      <aside id="sidebar" style="width:240px;height:720px;">Sidebar</aside>
      <main style="flex:1;padding:24px;position:relative;">
        <div id="chat-msg">
          <span class="context-scope-mention" id="file-capsule"><a href="file:///C:/temp/demo.txt" title="C:/temp/demo.txt">demo.txt</a></span>
        </div>
        <div class="surface-composer" style="position:relative;width:620px;height:140px;margin-top:260px;">
          <textarea id="composer-input"></textarea>
          <div data-testid="composer-toolbar"></div>
          <button type="button" data-testid="input-send-button">Send</button>
        </div>
      </main>
    </div>
  </body></html>`;

  const fulfillHakimiAssets = async (route, pathname) => {
    if (pathname === '/api/hakimi/assets/sheets/manifest.json') {
      await route.fulfill({ contentType: 'application/json', body: manifestJson });
      return true;
    }
    if (pathname === '/api/hakimi/assets/sheets/rest.png') {
      await route.fulfill({ contentType: 'image/png', body: restPng });
      return true;
    }
    if (pathname === '/api/hakimi/assets/sheets/drowsy.png') {
      await route.fulfill({ contentType: 'image/png', body: drowsyPng });
      return true;
    }
    if (pathname === '/api/hakimi/assets/sheets/sleep.png') {
      await route.fulfill({ contentType: 'image/png', body: sleepPng });
      return true;
    }
    if (pathname.startsWith('/api/hakimi/assets/sounds/')) {
      await route.fulfill({ contentType: 'audio/wav', body: nyaWav });
      return true;
    }
    if (pathname === '/api/hakimi/splash.js' || pathname === '/dsh-plugin-dreamskin/hakimi-splash.js') {
      await route.fulfill({ contentType: 'application/javascript', body: splashJs });
      return true;
    }
    if (pathname === '/api/hakimi/quick-action') {
      await route.fulfill({ json: { ok: true } });
      return true;
    }
    if (pathname === '/api/hakimi/reveal-in-explorer') {
      await route.fulfill({ json: { ok: true, exists: true } });
      return true;
    }
    return false;
  };

  await t.test('Part A1: Host getHostSkinScript mounts sidebar crystal, peek cat + 5 orbs, /compact, file menu & tears down cleanly', async () => {
    const pageHost = await browser.newPage({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
    await pageHost.route('http://host-hakimi.test/**', async (route) => {
      const { pathname } = new URL(route.request().url());
      if (pathname === '/') {
        return route.fulfill({ contentType: 'text/html', body: hostHtml });
      }
      const handled = await fulfillHakimiAssets(route, pathname);
      if (handled) return handled;
      return route.fulfill({ status: 404 });
    });

    try {
      await pageHost.goto('http://host-hakimi.test/');
      const hostRes = await pageHost.evaluate((src) => {
        new Function(src)();
        window.__agyPrism.applyPayload({
          skinEnabled: true,
          config: {
            skinMode: 'wallpaper',
            motionTier: 'standard',
            hakimi: {
              enabled: true,
              material: 'crystal',
              sidebarCrystal: true,
              composerSnow: true,
              peekCat: true,
              contextCompactBar: true,
              fileRevealMenu: true,
            },
          },
          contextStats: { usedTokens: 42000, limitTokens: 200000, cacheHitRate: 88 },
        });

        const hasSidebarCanvas = Boolean(document.getElementById('ds-hakimi-sidebar-art'));
        const peekEl = document.getElementById('ds-hakimi-composer-peek');
        const orbRoles = peekEl
          ? Array.from(peekEl.querySelectorAll('.ds-hk-peek-orb')).map((b) => b.getAttribute('data-role'))
          : [];
        const compactBtn = document.querySelector('#ds-hakimi-ctx-dock .ds-hk-ctx-compact-btn');
        const ctxTokText = document.querySelector('#ds-hakimi-ctx-dock .ds-hk-ctx-tok')?.textContent || '';

        let sendClicked = false;
        const sendBtn = document.querySelector('[data-testid="input-send-button"]');
        sendBtn.addEventListener('click', () => { sendClicked = true; });
        compactBtn.click();
        const inputAfterCompact = document.getElementById('composer-input').value;

        // Trigger file context menu on right-click
        const capsule = document.getElementById('file-capsule');
        capsule.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 180, clientY: 120 }));
        const hasFileMenu = Boolean(document.getElementById('ds-hakimi-file-menu'));

        const stateBeforeDestroy = window.__dsHakimiSuite.getState();

        // Destroy cleanly
        window.__agyPrism.applyPayload({ skinEnabled: false });

        // Ensure right-click listener is completely detached after destroy
        capsule.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 180, clientY: 120 }));
        const fileMenuAfterDestroy = Boolean(document.getElementById('ds-hakimi-file-menu'));

        return {
          hasSidebarCanvas,
          orbRoles,
          ctxTokText,
          sendClicked,
          inputAfterCompact,
          hasFileMenu,
          mountedBefore: stateBeforeDestroy.mounted,
          mountedAfter: window.__dsHakimiSuite.getState().mounted,
          sidebarWrapAfter: Boolean(document.getElementById('ds-hakimi-sidebar-art-wrap')),
          peekAfter: Boolean(document.getElementById('ds-hakimi-composer-peek')),
          ctxDockAfter: Boolean(document.getElementById('ds-hakimi-ctx-dock')),
          fileMenuAfterDestroy,
          styleAfter: Boolean(document.getElementById('ds-hakimi-suite-css')),
        };
      }, hostScript);

      assert.equal(hostRes.hasSidebarCanvas, true);
      assert.deepEqual(hostRes.orbRoles, ['mat', 'blur', 'panel', 'dim', 'splash']);
      assert.equal(hostRes.inputAfterCompact, '/compact');
      assert.equal(hostRes.sendClicked, true);
      assert.equal(hostRes.hasFileMenu, true);
      assert.equal(hostRes.mountedBefore, true);
      assert.equal(hostRes.mountedAfter, false);
      assert.equal(hostRes.sidebarWrapAfter, false);
      assert.equal(hostRes.peekAfter, false);
      assert.equal(hostRes.ctxDockAfter, false);
      assert.equal(hostRes.fileMenuAfterDestroy, false);
      assert.equal(hostRes.styleAfter, false);
    } finally {
      await pageHost.unrouteAll({ behavior: 'ignoreErrors' });
      await pageHost.close();
    }
  });

  await t.test('Part A2: Host wallpaper-inject forwards payload.contextStats to __dsHakimiSuite', async () => {
    const pageCtx = await browser.newPage({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
    await pageCtx.route('http://host-ctx.test/**', async (route) => {
      const { pathname } = new URL(route.request().url());
      if (pathname === '/') return route.fulfill({ contentType: 'text/html', body: hostHtml });
      const handled = await fulfillHakimiAssets(route, pathname);
      if (handled) return handled;
      return route.fulfill({ status: 404 });
    });
    try {
      await pageCtx.goto('http://host-ctx.test/');
      const ctxTokText = await pageCtx.evaluate((src) => {
        new Function(src)();
        window.__agyPrism.applyPayload({
          skinEnabled: true,
          config: { skinMode: 'wallpaper', hakimi: { enabled: true, contextCompactBar: true } },
          contextStats: { usedTokens: 42000, limitTokens: 200000, cacheHitRate: 88 },
        });
        return document.querySelector('#ds-hakimi-ctx-dock .ds-hk-ctx-tok')?.textContent || '';
      }, hostScript);
      assert.match(ctxTokText, /42\.0K\/200K/);
    } finally {
      await pageCtx.unrouteAll({ behavior: 'ignoreErrors' });
      await pageCtx.close();
    }
  });

  await t.test('Part B: DSH native plugin channel (client.js + /dsh-plugin-dreamskin/hakimi.js + dispose)', async () => {
    const pageDsh = await browser.newPage({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
    let hakimiFetched = 0;
    await pageDsh.route('http://dsh-hakimi.test/**', async (route) => {
      const { pathname } = new URL(route.request().url());
      if (pathname === '/') {
        return route.fulfill({ contentType: 'text/html', body: hostHtml });
      }
      if (pathname === '/dsh-plugin-dreamskin/state') {
        return route.fulfill({
          json: {
            ok: true,
            active: true,
            mtimeMs: 1001,
            payloadMtimeMs: 1001,
            microAvailable: false,
            layers: { vars: ':root{}', parts: '', extra: '' },
            payload: {
              composition: { skinMode: 'wallpaper', effectiveModules: { wallpaperLayer: true } },
              config: { skinMode: 'wallpaper', motionTier: 'standard' },
              v5: {
                hakimi: {
                  enabled: true,
                  material: 'crystal',
                  sidebarCrystal: true,
                  composerSnow: true,
                  peekCat: true,
                  contextCompactBar: true,
                  fileRevealMenu: true,
                },
              },
            },
          },
        });
      }
      if (pathname === '/dsh-plugin-dreamskin/hakimi.js') {
        hakimiFetched += 1;
        return route.fulfill({ contentType: 'application/javascript', body: files['lib/ch28-hakimi-suite.js'] });
      }
      const handled = await fulfillHakimiAssets(route, pathname);
      if (handled) return handled;
      return route.fulfill({ status: 404 });
    });

    try {
      await pageDsh.goto('http://dsh-hakimi.test/');
      const dshRes = await pageDsh.evaluate(async (clientSrc) => {
        let mod = null;
        window.__ModuleLoader__ = { load(def) { mod = def.factory(() => null); } };
        new Function(clientSrc)();
        const dispose = mod.apply({});

        for (let i = 0; i < 60; i += 1) {
          if (
            document.getElementById('ds-hakimi-sidebar-art') &&
            document.getElementById('ds-hakimi-composer-peek') &&
            document.getElementById('ds-hakimi-ctx-dock')
          ) {
            break;
          }
          await new Promise((r) => setTimeout(r, 40));
        }

        const orbCount = document.querySelectorAll('#ds-hakimi-composer-peek .ds-hk-peek-orb').length;
        const hasSidebar = Boolean(document.getElementById('ds-hakimi-sidebar-art'));
        const hasCompact = Boolean(document.querySelector('#ds-hakimi-ctx-dock .ds-hk-ctx-compact-btn'));

        const capsule = document.getElementById('file-capsule');
        capsule.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 160, clientY: 110 }));
        const hasFileMenu = Boolean(document.getElementById('ds-hakimi-file-menu'));

        dispose();

        // Verify zero residual nodes & zero contextmenu listener leak after dispose()
        capsule.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 160, clientY: 110 }));
        return {
          orbCount,
          hasSidebar,
          hasCompact,
          hasFileMenu,
          afterSidebar: Boolean(document.getElementById('ds-hakimi-sidebar-art-wrap')),
          afterPeek: Boolean(document.getElementById('ds-hakimi-composer-peek')),
          afterDock: Boolean(document.getElementById('ds-hakimi-ctx-dock')),
          afterFileMenu: Boolean(document.getElementById('ds-hakimi-file-menu')),
          afterScript: Boolean(document.getElementById('dsh-dreamskin-hakimi-script')),
          afterStyle: Boolean(document.getElementById('ds-hakimi-suite-css')),
        };
      }, files['lib/client.js']);

      assert.equal(hakimiFetched, 1);
      assert.equal(dshRes.hasSidebar, true);
      assert.equal(dshRes.orbCount, 5);
      assert.equal(dshRes.hasCompact, true);
      assert.equal(dshRes.hasFileMenu, true);
      assert.equal(dshRes.afterSidebar, false);
      assert.equal(dshRes.afterPeek, false);
      assert.equal(dshRes.afterDock, false);
      assert.equal(dshRes.afterFileMenu, false);
      assert.equal(dshRes.afterScript, false);
      assert.equal(dshRes.afterStyle, false);
    } finally {
      await pageDsh.unrouteAll({ behavior: 'ignoreErrors' });
      await pageDsh.close();
    }
  });

  await t.test('Part C: DSH R6 late-arrival callback guard (dispose before hakimi.js loads)', async () => {
    const pageR6 = await browser.newPage({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
    let releaseHakimiRoute = null;
    const hakimiRouteHit = new Promise((resolve) => {
      pageR6.__notifyHit = resolve;
    });

    await pageR6.route('http://dsh-r6.test/**', async (route) => {
      const { pathname } = new URL(route.request().url());
      if (pathname === '/') {
        return route.fulfill({ contentType: 'text/html', body: hostHtml });
      }
      if (pathname === '/dsh-plugin-dreamskin/state') {
        return route.fulfill({
          json: {
            ok: true,
            active: true,
            mtimeMs: 2002,
            payloadMtimeMs: 2002,
            microAvailable: false,
            layers: { vars: ':root{}', parts: '', extra: '' },
            payload: {
              composition: { skinMode: 'wallpaper', effectiveModules: { wallpaperLayer: true } },
              config: { skinMode: 'wallpaper', motionTier: 'standard' },
              v5: { hakimi: { enabled: true, material: 'crystal' } },
            },
          },
        });
      }
      if (pathname === '/dsh-plugin-dreamskin/hakimi.js') {
        pageR6.__notifyHit();
        await new Promise((resolve) => {
          releaseHakimiRoute = resolve;
        });
        return route.fulfill({ contentType: 'application/javascript', body: files['lib/ch28-hakimi-suite.js'] });
      }
      return route.fulfill({ status: 404 });
    });

    try {
      await pageR6.goto('http://dsh-r6.test/');
      await pageR6.evaluate((clientSrc) => {
        let mod = null;
        window.__ModuleLoader__ = { load(def) { mod = def.factory(() => null); } };
        new Function(clientSrc)();
        window.__r6Dispose = mod.apply({});
      }, files['lib/client.js']);

      await hakimiRouteHit;
      await pageR6.evaluate(() => {
        window.__r6Dispose();
      });
      // Now release the late-arriving /dsh-plugin-dreamskin/hakimi.js script
      releaseHakimiRoute();
      await new Promise((r) => setTimeout(r, 180));

      const r6After = await pageR6.evaluate(() => ({
        hasSidebar: Boolean(document.getElementById('ds-hakimi-sidebar-art-wrap')),
        hasPeek: Boolean(document.getElementById('ds-hakimi-composer-peek')),
        hasDock: Boolean(document.getElementById('ds-hakimi-ctx-dock')),
        hasScript: Boolean(document.getElementById('dsh-dreamskin-hakimi-script')),
        hasStyle: Boolean(document.getElementById('ds-hakimi-suite-css')),
        mounted: Boolean(window.__dsHakimiSuite && window.__dsHakimiSuite.getState().mounted),
      }));

      assert.equal(r6After.hasSidebar, false, 'R6 late hakimi.js must not leave sidebar art mounted');
      assert.equal(r6After.hasPeek, false, 'R6 late hakimi.js must not leave peek cat mounted');
      assert.equal(r6After.hasDock, false, 'R6 late hakimi.js must not leave ctx dock mounted');
      assert.equal(r6After.hasScript, false, 'R6 late hakimi.js script tag must be removed');
      assert.equal(r6After.hasStyle, false, 'R6 late hakimi.js style tag must not remain');
      assert.equal(r6After.mounted, false, 'R6 late hakimi.js must report mounted=false');
    } finally {
      await pageR6.unrouteAll({ behavior: 'ignoreErrors' });
      await pageR6.close();
    }
  });
});
