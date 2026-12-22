/**
 * @file tests/wave2-studio-expert-e2e.test.mjs
 * @description End-to-end real daemon + real Chromium browser integration test for DreamSkin Prism v5 Wave 2:
 *   1) 16:10 live stage 3-state viewer (`对话` / `Diff` / `终端`), Colab-calibrated APCA code/ANSI-16 harmony & autopilot focus veil;
 *   2) `autopilot.enabled` and `codeHarmony.enabled` persistence while preserving sibling sparse settings;
 *   3) `艺术画境` mode prompt + real PNG `imageDataUri` theme forging, sandboxed disk persistence, hot list refresh & live stage mount;
 *   4) Top `分享` modal: `DS5-1-...` code export, PNG poster steganography download, `Esc` focus restoration & 1-second lossless PNG import;
 *   5) `软件` tab 13-app list rendering `accessHealth` & `radarReport` badges (0 `minimax-design`).
 */

import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { deflateSync } from 'node:zlib';
import { startStudioDaemon } from '../src/studio-daemon.mjs';
import { decodeShareCode, extractShareCodeFromPng } from '../src/prism/shared/share-codec.mjs';

const require = createRequire(import.meta.url);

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

function makePngChunk(typeAscii, dataBuf) {
  const typeBuf = Buffer.from(typeAscii, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(dataBuf.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, dataBuf])), 0);
  return Buffer.concat([lenBuf, typeBuf, dataBuf, crcBuf]);
}

function buildRealRgbaPngBuffer(width, height, pixelFn) {
  const stride = width * 4;
  const raw = Buffer.alloc(height * (1 + stride));
  for (let y = 0; y < height; y += 1) {
    const rowOff = y * (1 + stride);
    raw[rowOff] = 0; // Filter 0 (None)
    for (let x = 0; x < width; x += 1) {
      const [r, g, b, a = 255] = pixelFn(x, y);
      const px = rowOff + 1 + x * 4;
      raw[px] = r & 0xff;
      raw[px + 1] = g & 0xff;
      raw[px + 2] = b & 0xff;
      raw[px + 3] = a & 0xff;
    }
  }
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const idat = deflateSync(raw);
  return Buffer.concat([
    sig,
    makePngChunk('IHDR', ihdr),
    makePngChunk('IDAT', idat),
    makePngChunk('IEND', Buffer.alloc(0)),
  ]);
}

async function fetchDaemonJson(baseUrl, path, { method = 'GET', token = '', body } = {}) {
  const headers = {};
  if (token) headers['X-Sidecar-Token'] = token;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  return { status: res.status, data: text ? JSON.parse(text) : {} };
}

async function waitForCondition(checkFn, { timeoutMs = 6000, intervalMs = 60, label = 'condition' } = {}) {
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

async function setGlisseSwitch(page, inputSelector, wantChecked) {
  const cur = await page.evaluate((sel) => Boolean(document.querySelector(sel)?.checked), inputSelector);
  if (cur !== Boolean(wantChecked)) {
    const trackLoc = page.locator(`label.ds-switch:has(${inputSelector}) .ds-switch-track`);
    await trackLoc.scrollIntoViewIfNeeded();
    await trackLoc.click();
  }
  const afterVal = await page.evaluate((sel) => Boolean(document.querySelector(sel)?.checked), inputSelector);
  assert.equal(afterVal, Boolean(wantChecked), `Expected ${inputSelector} checked=${wantChecked}, got ${afterVal}`);
}

let sharedBrowser = null;
async function getSharedBrowser() {
  if (sharedBrowser) return sharedBrowser;
  const { pw, executablePath } = loadPlaywrightAndChrome();
  assert.ok(pw, 'Playwright is required for wave2-studio-expert-e2e browser verification');
  sharedBrowser = await pw.chromium.launch({ executablePath });
  return sharedBrowser;
}

after(async () => {
  if (sharedBrowser) {
    await sharedBrowser.close();
    sharedBrowser = null;
  }
});

test('Wave 2 Studio Expert E2E (real startStudioDaemon + Chromium): 3-state stage, sparse autopilot/harmony persistence, theme forge, PNG share roundtrip & 13-app radar', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-wave2-e2e-'));
  const v4Dir = join(tmp, 'v4');
  const v5Dir = join(tmp, 'v5');
  const fakeDshPluginsDir = join(tmp, 'dsh-plugins');
  const prevDshEnv = process.env.DREAMSKIN_DSH_PLUGINS_DIR;
  process.env.DREAMSKIN_DSH_PLUGINS_DIR = fakeDshPluginsDir;
  mkdirSync(v4Dir, { recursive: true });
  mkdirSync(v5Dir, { recursive: true });
  mkdirSync(fakeDshPluginsDir, { recursive: true });

  const daemon = await startStudioDaemon({
    port: 0,
    dataDir: v4Dir,
    v5DataDir: v5Dir,
    legacyRoot: join(tmp, 'legacy'),
    skipV3Migration: true,
    skipStartupScan: true,
    disableDeferredScan: true,
    skipInitialAppsScan: true,
    autoPoll: false,
  });

  const browser = await getSharedBrowser();
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    acceptDownloads: true,
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
  });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  const pageErrors = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));

  // Isolate live host CDP apply/restore during automated E2E while keeping 100% real daemon config/forge/share/radar routes
  await page.route('**/api/apps/*/apply', (route) =>
    route.fulfill({ json: { ok: true, applied: true, status: 'applied' } }),
  );
  await page.route('**/api/apps/*/restore', (route) =>
    route.fulfill({ json: { ok: true, restored: true, status: 'restored' } }),
  );

  const base = `http://127.0.0.1:${daemon.port}`;

  try {
    await page.goto(daemon.url, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#ds-stage-wrap');
    await page.waitForSelector('#ds-stage-scene-pill');
    await page.waitForSelector('#ds-expert-controls');

    // Verify isomorphic expert runtime is active in browser
    const hasExpertRuntime = await page.evaluate(() => Boolean(
      window.__PRISM_EXPERT_RUNTIME__ &&
      typeof window.__PRISM_EXPERT_RUNTIME__.buildHarmonizedCodePalette === 'function' &&
      typeof window.__PRISM_EXPERT_RUNTIME__.resolveAutopilotModulation === 'function' &&
      typeof window.__PRISM_EXPERT_RUNTIME__.encodeShareCode === 'function' &&
      typeof window.__PRISM_EXPERT_RUNTIME__.embedShareCodeInPng === 'function' &&
      typeof window.__PRISM_EXPERT_RUNTIME__.extractShareCodeFromPng === 'function',
    ));
    assert.equal(hasExpertRuntime, true, 'window.__PRISM_EXPERT_RUNTIME__ must expose all isomorphic expert modules');

    // =========================================================================
    // 1. 16:10 Stage 3-State Live Viewer (Chat / Diff / Terminal) + APCA + Autopilot Veil
    // =========================================================================
    const initialStage = await page.evaluate(() => ({
      scene: document.getElementById('ds-stage-wrap')?.getAttribute('data-stage-scene'),
      autopilot: document.getElementById('ds-stage-wrap')?.getAttribute('data-stage-autopilot'),
      veilOpacity: Number(document.getElementById('ds-stage-autopilot-veil')?.style.opacity || 0),
    }));
    assert.equal(initialStage.scene, 'chat');
    assert.equal(initialStage.autopilot, 'chat');
    assert.equal(initialStage.veilOpacity, 0);

    // Switch to Diff scene
    await page.click('[data-stage-scene="diff"]');
    const diffSnap = await page.evaluate(() => {
      const stage = document.getElementById('ds-stage-wrap');
      const veil = document.getElementById('ds-stage-autopilot-veil');
      const diffView = document.getElementById('ds-mock-diff-view');
      const lcBadge = document.getElementById('ds-stage-lc-badge');
      return {
        scene: stage?.getAttribute('data-stage-scene'),
        autopilot: stage?.getAttribute('data-stage-autopilot'),
        veilOpacity: Number(veil?.style.opacity || 0),
        harmonyOn: diffView?.getAttribute('data-harmony-on'),
        cvdSafe: diffView?.getAttribute('data-cvd-safe'),
        diffAdd: diffView?.style.getPropertyValue('--ds-diff-add')?.trim(),
        diffDel: diffView?.style.getPropertyValue('--ds-diff-del')?.trim(),
        badgeText: lcBadge?.textContent || '',
      };
    });
    assert.equal(diffSnap.scene, 'diff');
    assert.equal(diffSnap.autopilot, 'focus-diff');
    assert.ok(diffSnap.veilOpacity >= 0.2, `Expected focus-diff veil opacity >= 0.2, got ${diffSnap.veilOpacity}`);
    assert.equal(diffSnap.harmonyOn, '1');
    assert.equal(diffSnap.cvdSafe, '1');
    assert.match(diffSnap.diffAdd, /^#[0-9a-f]{6}$/i);
    assert.match(diffSnap.diffDel, /^#[0-9a-f]{6}$/i);
    assert.match(diffSnap.badgeText, /APCA Lc (\d+\.\d+) · 无障碍青绯/);
    const diffLcVal = Number(diffSnap.badgeText.match(/APCA Lc (\d+\.\d+)/)[1]);
    assert.ok(diffLcVal >= 75, `Expected calibrated Diff syntax |Lc| >= 75, got ${diffLcVal}`);

    // Switch to Terminal scene
    await page.click('[data-stage-scene="terminal"]');
    const termSnap = await page.evaluate(() => {
      const stage = document.getElementById('ds-stage-wrap');
      const veil = document.getElementById('ds-stage-autopilot-veil');
      const termView = document.getElementById('ds-mock-term-view');
      const swatches = Array.from(document.querySelectorAll('#ds-stage-ansi-strip .ds-ansi-swatch'));
      const lcBadge = document.getElementById('ds-stage-lc-badge');
      return {
        scene: stage?.getAttribute('data-stage-scene'),
        autopilot: stage?.getAttribute('data-stage-autopilot'),
        veilOpacity: Number(veil?.style.opacity || 0),
        harmonyOn: termView?.getAttribute('data-harmony-on'),
        swatchCount: swatches.length,
        swatchBgs: swatches.map((s) => getComputedStyle(s).backgroundColor),
        badgeText: lcBadge?.textContent || '',
      };
    });
    assert.equal(termSnap.scene, 'terminal');
    assert.equal(termSnap.autopilot, 'focus-terminal');
    assert.ok(termSnap.veilOpacity >= 0.2, `Expected focus-terminal veil opacity >= 0.2, got ${termSnap.veilOpacity}`);
    assert.equal(termSnap.harmonyOn, '1');
    assert.equal(termSnap.swatchCount, 16, 'Terminal preview must render all 16 harmonized ANSI swatches');
    assert.ok(termSnap.swatchBgs.every((c) => /^rgb/i.test(c) && c !== 'rgba(0, 0, 0, 0)'));
    assert.match(termSnap.badgeText, /ANSI 16色 · Lc (\d+\.\d+)/);
    const ansiLcVal = Number(termSnap.badgeText.match(/Lc (\d+\.\d+)/)[1]);
    assert.ok(ansiLcVal >= 65, `Expected calibrated ANSI 16-color |Lc| >= 65, got ${ansiLcVal}`);

    // Switch back to Chat scene -> veil smoothly resets
    await page.click('[data-stage-scene="chat"]');
    const backChatSnap = await page.evaluate(() => ({
      scene: document.getElementById('ds-stage-wrap')?.getAttribute('data-stage-scene'),
      autopilot: document.getElementById('ds-stage-wrap')?.getAttribute('data-stage-autopilot'),
      veilOpacity: Number(document.getElementById('ds-stage-autopilot-veil')?.style.opacity || 0),
      hasCodeCard: Boolean(document.getElementById('ds-preview-code')),
    }));
    assert.equal(backChatSnap.scene, 'chat');
    assert.equal(backChatSnap.autopilot, 'chat');
    assert.equal(backChatSnap.veilOpacity, 0);
    assert.equal(backChatSnap.hasCodeCard, true);

    // =========================================================================
    // 2. Sparse Persistence of autopilot.enabled & codeHarmony.enabled + Sibling Leaf Preservation
    // =========================================================================
    await page.click('[data-stage-scene="diff"]');
    await page.click('[data-action="toggle-autopilot-detail"]');
    await page.click('[data-action="toggle-harmony-detail"]');

    // Customize sibling sparse fields first: batterySaver=false, circadianShift=true, cvdSafeDiff=false, strength=86%
    await setGlisseSwitch(page, 'input[data-autopilot-check="batterySaver"]', false);
    await setGlisseSwitch(page, 'input[data-autopilot-check="circadianShift"]', true);
    await setGlisseSwitch(page, 'input[data-harmony-check="cvdSafeDiff"]', false);
    await page.evaluate(() => {
      const r = document.querySelector('input[data-harmony-range="strength"]');
      r.value = '86';
      r.dispatchEvent(new Event('input', { bubbles: true }));
      r.dispatchEvent(new Event('change', { bubbles: true }));
    });

    await waitForCondition(async () => {
      const st = await fetchDaemonJson(base, '/api/state', { token: daemon.token });
      const ov = st.data?.v5Store?.apps?.antigravity?.overrides || {};
      return (
        ov.autopilot?.batterySaver === false &&
        ov.autopilot?.circadianShift === true &&
        ov.codeHarmony?.cvdSafeDiff === false &&
        ov.codeHarmony?.strength === 0.86
      );
    }, { label: 'sparse sibling settings persisted to daemon v5Store' });

    // Now toggle top-level autopilot.enabled = false and codeHarmony.enabled = false
    await setGlisseSwitch(page, 'input[data-autopilot-check="enabled"]', false);
    await setGlisseSwitch(page, 'input[data-harmony-check="enabled"]', false);

    await waitForCondition(async () => {
      const st = await fetchDaemonJson(base, '/api/state', { token: daemon.token });
      const ov = st.data?.v5Store?.apps?.antigravity?.overrides || {};
      return ov.autopilot?.enabled === false && ov.codeHarmony?.enabled === false;
    }, { label: 'autopilot.enabled=false and codeHarmony.enabled=false persisted' });

    // Verify stage immediately reflects disabled autopilot veil & fallback harmony off
    const disabledStage = await page.evaluate(() => ({
      autopilotState: document.getElementById('ds-stage-wrap')?.getAttribute('data-stage-autopilot'),
      veilOpacity: Number(document.getElementById('ds-stage-autopilot-veil')?.style.opacity || 0),
      harmonyOn: document.getElementById('ds-mock-diff-view')?.getAttribute('data-harmony-on'),
    }));
    assert.equal(disabledStage.autopilotState, 'off');
    assert.equal(disabledStage.veilOpacity, 0);
    assert.equal(disabledStage.harmonyOn, '0');

    // Verify daemon store preserved every sibling sparse leaf without clobbering!
    const persistedAfterDisable = await fetchDaemonJson(base, '/api/state', { token: daemon.token });
    const agOv1 = persistedAfterDisable.data.v5Store.apps.antigravity.overrides;
    assert.equal(agOv1.autopilot.enabled, false);
    assert.equal(agOv1.autopilot.batterySaver, false, 'autopilot.batterySaver sparse leaf must be preserved');
    assert.equal(agOv1.autopilot.circadianShift, true, 'autopilot.circadianShift sparse leaf must be preserved');
    assert.equal(agOv1.codeHarmony.enabled, false);
    assert.equal(agOv1.codeHarmony.cvdSafeDiff, false, 'codeHarmony.cvdSafeDiff sparse leaf must be preserved');
    assert.equal(agOv1.codeHarmony.strength, 0.86, 'codeHarmony.strength sparse leaf must be preserved');

    // Reload browser page and verify UI hydrates persisted disabled states + re-enable preserves siblings too
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#ds-expert-controls');
    const reloadedChecks = await page.evaluate(() => ({
      apOn: document.querySelector('input[data-autopilot-check="enabled"]')?.checked,
      apBat: document.querySelector('input[data-autopilot-check="batterySaver"]')?.checked,
      apCirc: document.querySelector('input[data-autopilot-check="circadianShift"]')?.checked,
      chOn: document.querySelector('input[data-harmony-check="enabled"]')?.checked,
      chCvd: document.querySelector('input[data-harmony-check="cvdSafeDiff"]')?.checked,
      chStrength: document.querySelector('input[data-harmony-range="strength"]')?.value,
    }));
    assert.deepEqual(reloadedChecks, {
      apOn: false,
      apBat: false,
      apCirc: true,
      chOn: false,
      chCvd: false,
      chStrength: '86',
    });

    // Re-enable both top-level switches and confirm siblings remain intact
    await setGlisseSwitch(page, 'input[data-autopilot-check="enabled"]', true);
    await setGlisseSwitch(page, 'input[data-harmony-check="enabled"]', true);
    await waitForCondition(async () => {
      const st = await fetchDaemonJson(base, '/api/state', { token: daemon.token });
      const ov = st.data?.v5Store?.apps?.antigravity?.overrides || {};
      return ov.autopilot?.enabled === true && ov.codeHarmony?.enabled === true;
    }, { label: 're-enabled autopilot & codeHarmony persisted' });
    const agOv2 = (await fetchDaemonJson(base, '/api/state', { token: daemon.token })).data.v5Store.apps.antigravity.overrides;
    assert.equal(agOv2.autopilot.batterySaver, false);
    assert.equal(agOv2.autopilot.circadianShift, true);
    assert.equal(agOv2.codeHarmony.cvdSafeDiff, false);
    assert.equal(agOv2.codeHarmony.strength, 0.86);

    // =========================================================================
    // 3. Art Scene Mode: Chinese Prompt + Real PNG imageDataUri Forging, Hot Refresh & Stage Mount
    // =========================================================================
    // Progressive disclosure: #ds-art-forge-bar must NOT be visible in wallpaper mode
    assert.equal(await page.locator('#ds-art-forge-bar').count(), 0);

    await page.click('[data-skin-mode="art-canvas"]');
    await page.waitForSelector('#ds-art-forge-bar');

    // 3a) Forge from natural Chinese prompt
    await page.fill('#ds-art-forge-prompt', '赛博雨夜深海玻璃');
    await page.click('#ds-art-forge-btn');

    const forgedId1 = await waitForCondition(async () => {
      const st = await fetchDaemonJson(base, '/api/state', { token: daemon.token });
      const tid = st.data?.v5Store?.apps?.antigravity?.overrides?.artScene?.themeId || '';
      return tid.startsWith('forge-') ? tid : '';
    }, { timeoutMs: 8000, label: 'prompt-forged themeId saved to store' });

    assert.equal(existsSync(join(v5Dir, 'themes', forgedId1, 'theme.json')), true, 'forged theme.json must exist on disk');
    assert.equal(existsSync(join(v5Dir, 'themes', forgedId1, 'hook.js')), true, 'forged hook.js must exist on disk');

    // Wait for theme card hot-refresh active state AND live forged Canvas2D mount + painted pixels on #ds-stage-wrap
    await waitForCondition(async () => {
      return page.evaluate((expectedId) => {
        const card = document.querySelector(`[data-art-theme="${expectedId}"]`);
        const rt = window.__PRISM_ART_RUNTIME__;
        const forgedCanvas = document.querySelector(`#ds-stage-wrap canvas.ds-forged-art-canvas[data-forged-theme="${expectedId}"]`);
        const registered = rt && typeof rt.listRegisteredThemes === 'function' && rt.listRegisteredThemes().includes(expectedId);
        let hasPaintedPixel = false;
        if (forgedCanvas && forgedCanvas.width > 4 && forgedCanvas.height > 4) {
          const ctx2d = forgedCanvas.getContext('2d');
          const px = ctx2d ? ctx2d.getImageData(Math.floor(forgedCanvas.width / 2), Math.floor(forgedCanvas.height / 2), 1, 1).data : null;
          hasPaintedPixel = Boolean(px && px[3] > 0);
        }
        return Boolean(card && card.classList.contains('active') && registered && hasPaintedPixel);
      }, forgedId1);
    }, { timeoutMs: 8000, label: 'forged theme #1 card active and canvas mounted with live pixels on stage' });

    // 3b) Forge with a real RFC-compliant RGBA PNG uploaded via #ds-art-forge-file (imageDataUri) + prompt
    const refPngBuf = buildRealRgbaPngBuffer(20, 20, (x, y) => (
      x + y < 20 ? [214, 118, 42, 255] : [36, 26, 22, 255]
    ));
    let capturedForgeBody = null;
    page.on('request', (req) => {
      if (req.method() === 'POST' && req.url().includes('/api/themes/forge')) {
        try { capturedForgeBody = req.postDataJSON(); } catch {}
      }
    });

    await page.setInputFiles('#ds-art-forge-file', {
      name: 'kyoto-autumn-ref.png',
      mimeType: 'image/png',
      buffer: refPngBuf,
    });
    // Wait for FileReader -> data:image/png;base64,... chip render
    await waitForCondition(
      () => page.evaluate(() => Boolean(document.querySelector('[data-action="clear-forge-image"]'))),
      { label: 'forge reference image chip rendered' },
    );
    await page.fill('#ds-art-forge-prompt', '京都秋叶琥珀宣纸');
    await page.click('#ds-art-forge-btn');

    const forgedId2 = await waitForCondition(async () => {
      const st = await fetchDaemonJson(base, '/api/state', { token: daemon.token });
      const tid = st.data?.v5Store?.apps?.antigravity?.overrides?.artScene?.themeId || '';
      return (tid.startsWith('forge-') && tid !== forgedId1) ? tid : '';
    }, { timeoutMs: 8000, label: 'PNG-assisted forged themeId #2 saved to store' });

    assert.ok(capturedForgeBody && typeof capturedForgeBody.imageDataUri === 'string');
    assert.match(capturedForgeBody.imageDataUri, /^data:image\/png;base64,/);
    assert.equal(existsSync(join(v5Dir, 'themes', forgedId2, 'theme.json')), true);
    assert.equal(existsSync(join(v5Dir, 'themes', forgedId2, 'hook.js')), true);

    await waitForCondition(async () => {
      return page.evaluate((expectedId) => {
        const card = document.querySelector(`[data-art-theme="${expectedId}"]`);
        const rt = window.__PRISM_ART_RUNTIME__;
        const forgedCanvas = document.querySelector(`#ds-stage-wrap canvas.ds-forged-art-canvas[data-forged-theme="${expectedId}"]`);
        const registered = rt && typeof rt.listRegisteredThemes === 'function' && rt.listRegisteredThemes().includes(expectedId);
        let hasPaintedPixel = false;
        if (forgedCanvas && forgedCanvas.width > 4 && forgedCanvas.height > 4) {
          const ctx2d = forgedCanvas.getContext('2d');
          const px = ctx2d ? ctx2d.getImageData(Math.floor(forgedCanvas.width / 2), Math.floor(forgedCanvas.height / 2), 1, 1).data : null;
          hasPaintedPixel = Boolean(px && px[3] > 0);
        }
        return Boolean(card && card.classList.contains('active') && registered && hasPaintedPixel);
      }, forgedId2);
    }, { timeoutMs: 8000, label: 'forged theme #2 active and canvas mounted with live pixels on stage' });

    // =========================================================================
    // 4. Share Modal: DS5-1 Code Export, Steganographic PNG Poster Download, Esc Focus & 1s PNG Import
    // =========================================================================
    // Configure a distinctive recipe (Codex Minimal + Daylight Light + specific Harmony/Autopilot)
    await page.click('[data-skin-mode="codex-minimal"]');
    await page.waitForSelector('[data-codex-polarity="light"]');
    await page.click('[data-codex-polarity="light"]');
    await waitForCondition(async () => {
      const st = await fetchDaemonJson(base, '/api/state', { token: daemon.token });
      const ov = st.data?.v5Store?.apps?.antigravity?.overrides || {};
      return ov.skinMode === 'codex-minimal' && ov.themeMode === 'light';
    }, { label: 'codex-minimal light recipe saved' });

    // Open share modal & test Esc focus return
    await page.click('[data-action="open-share-sheet"]');
    await page.waitForSelector('#ds-share-sheet');

    const exportedCode = await page.inputValue('#ds-share-code-output');
    assert.match(exportedCode, /^DS5-1-[A-Za-z0-9_-]+$/);
    const decodedFromCode = decodeShareCode(exportedCode);
    assert.equal(decodedFromCode.ok, true);
    assert.equal(decodedFromCode.recipe.skinMode, 'codex-minimal');
    assert.equal(decodedFromCode.recipe.themeMode, 'light');
    assert.equal(decodedFromCode.recipe.codeHarmony.strength, 0.86);
    assert.equal(decodedFromCode.recipe.autopilot.batterySaver, false);

    // Press Escape -> modal closes and focus returns to [data-action="open-share-sheet"]
    await page.keyboard.press('Escape');
    await assert.doesNotReject(() => page.waitForSelector('#ds-share-sheet', { state: 'detached' }));
    const focusReturnedOnEsc = await page.evaluate(
      () => document.activeElement?.getAttribute('data-action') === 'open-share-sheet',
    );
    assert.equal(focusReturnedOnEsc, true, 'Escape must restore focus to [data-action="open-share-sheet"]');

    // Re-open share modal and trigger real PNG poster download
    await page.click('[data-action="open-share-sheet"]');
    await page.waitForSelector('#ds-share-poster-canvas');
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.click('[data-action="download-share-png"]'),
    ]);
    const downloadedPath = await download.path();
    assert.ok(downloadedPath && existsSync(downloadedPath), 'Downloaded steganographic PNG file must exist');
    const posterPngBytes = new Uint8Array(readFileSync(downloadedPath));
    // Check PNG magic header 89 50 4E 47
    assert.deepEqual(Array.from(posterPngBytes.slice(0, 4)), [0x89, 0x50, 0x4e, 0x47]);
    const extractedFromNode = extractShareCodeFromPng(posterPngBytes);
    assert.equal(extractedFromNode.ok, true, 'Node share-codec must extract embedded DS5-1 recipe from downloaded PNG');
    assert.equal(extractedFromNode.shareCode, exportedCode);
    assert.equal(extractedFromNode.recipe.skinMode, 'codex-minimal');

    await page.click('[data-action="close-share-sheet"]');

    // Deliberately mutate current config to something completely different (Optical Dark + different harmony/autopilot)
    await page.click('[data-skin-mode="optical"]');
    await setGlisseSwitch(page, 'input[data-harmony-check="enabled"]', false);
    await setGlisseSwitch(page, 'input[data-autopilot-check="enabled"]', false);
    await waitForCondition(async () => {
      const st = await fetchDaemonJson(base, '/api/state', { token: daemon.token });
      const ov = st.data?.v5Store?.apps?.antigravity?.overrides || {};
      return ov.skinMode === 'optical' && ov.codeHarmony?.enabled === false && ov.autopilot?.enabled === false;
    }, { label: 'mutated away from codex-minimal to optical' });

    // Feed the downloaded steganographic PNG poster right back into #ds-share-png-input -> 1s lossless restore!
    await page.click('[data-action="open-share-sheet"]');
    await page.waitForSelector('#ds-share-png-input', { state: 'attached' });
    const restoreT0 = Date.now();
    await page.setInputFiles('#ds-share-png-input', {
      name: 'dreamskin-poster.png',
      mimeType: 'image/png',
      buffer: Buffer.from(posterPngBytes),
    });

    await waitForCondition(async () => {
      const st = await fetchDaemonJson(base, '/api/state', { token: daemon.token });
      const ov = st.data?.v5Store?.apps?.antigravity?.overrides || {};
      return (
        ov.skinMode === 'codex-minimal' &&
        ov.themeMode === 'light' &&
        ov.codeHarmony?.enabled === true &&
        ov.codeHarmony?.strength === 0.86 &&
        ov.autopilot?.enabled === true &&
        ov.autopilot?.batterySaver === false
      );
    }, { timeoutMs: 2500, label: 'PNG poster import restored full recipe' });
    const restoreElapsedMs = Date.now() - restoreT0;
    assert.ok(restoreElapsedMs < 2000, `PNG poster import should restore immediately (<2s), took ${restoreElapsedMs}ms`);
    assert.equal(await page.locator('#ds-share-sheet').count(), 0, 'Share modal must auto-close upon successful PNG import');

    // Also verify text DS5-1-... code paste & apply roundtrip
    await page.click('[data-skin-mode="hybrid"]');
    await waitForCondition(async () => {
      const st = await fetchDaemonJson(base, '/api/state', { token: daemon.token });
      return st.data?.v5Store?.apps?.antigravity?.overrides?.skinMode === 'hybrid';
    }, { label: 'switched to hybrid before text share code import' });
    await page.click('[data-action="open-share-sheet"]');
    await page.fill('#ds-share-import-input', `分享给你的同款配方：${exportedCode}`);
    await page.click('[data-action="apply-share-code"]');
    await waitForCondition(async () => {
      const st = await fetchDaemonJson(base, '/api/state', { token: daemon.token });
      return st.data?.v5Store?.apps?.antigravity?.overrides?.skinMode === 'codex-minimal';
    }, { timeoutMs: 2500, label: 'text DS5-1 code import restored codex-minimal' });
    assert.equal(await page.locator('#ds-share-sheet').count(), 0);

    // =========================================================================
    // 5. Apps Tab: 13-App List Rendering accessHealth & radarReport Statuses
    // =========================================================================
    const radarApi = await fetchDaemonJson(base, '/api/apps/radar', { token: daemon.token });
    assert.equal(radarApi.status, 200);
    assert.equal(radarApi.data.ok, true);
    assert.equal(radarApi.data.apps.length, 13);
    assert.equal(radarApi.data.apps.some((a) => a.id === 'minimax-design'), false);
    for (const row of radarApi.data.apps) {
      assert.ok(row.accessHealth && typeof row.accessHealth.badgeZh === 'string', `missing accessHealth on ${row.id}`);
      assert.ok(row.radarReport && typeof row.radarReport.hitRatePct === 'number', `missing radarReport on ${row.id}`);
    }

    await page.click('[data-tab="apps"]');
    await page.waitForSelector('.ds-app-list-row[data-radar-app]');

    // Wait for loadAppsRadar() to hydrate installed app badges
    await waitForCondition(async () => {
      return page.evaluate(() => document.querySelectorAll('.ds-app-list-row [data-radar-access]').length >= 1);
    }, { label: 'Apps tab hydrated accessHealth & radarReport badges' });

    const appsDomSummary = await page.evaluate(() => {
      const rows = Array.from(document.querySelectorAll('.ds-app-list-row[data-radar-app]'));
      const ids = rows.map((r) => r.getAttribute('data-radar-app'));
      const accessBadges = Array.from(document.querySelectorAll('.ds-app-list-row [data-radar-access]')).map((el) => ({
        code: el.getAttribute('data-radar-access'),
        text: el.textContent.trim(),
      }));
      const statusBadges = Array.from(document.querySelectorAll('.ds-app-list-row [data-radar-status]')).map((el) => ({
        status: el.getAttribute('data-radar-status'),
        text: el.textContent.trim(),
      }));
      return { count: rows.length, ids, accessBadges, statusBadges };
    });

    assert.equal(appsDomSummary.count, 13, 'Apps tab must render all 13 target apps');
    assert.equal(appsDomSummary.ids.includes('minimax-design'), false);
    assert.ok(appsDomSummary.accessBadges.length >= 1, 'Installed apps must render accessHealth badgeZh');
    assert.ok(appsDomSummary.accessBadges.every((b) => b.text.length > 0));
    assert.ok(appsDomSummary.statusBadges.length >= 1, 'Installed apps must render radarReport status capsule');
    assert.ok(
      appsDomSummary.statusBadges.every((b) =>
        ['standby', 'healthy', 'healed', 'degraded', 'coexist-yield'].includes(b.status) && b.text.length > 0,
      ),
    );

    assert.deepEqual(pageErrors, [], `Unexpected browser page errors: ${pageErrors.join(' | ')}`);
  } finally {
    await context.close();
    await daemon.close();
    if (prevDshEnv === undefined) delete process.env.DREAMSKIN_DSH_PLUGINS_DIR;
    else process.env.DREAMSKIN_DSH_PLUGINS_DIR = prevDshEnv;
    rmSync(tmp, { recursive: true, force: true });
  }
});
