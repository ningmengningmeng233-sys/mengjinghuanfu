import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createRequire } from 'node:module';

import { buildClientSkinPayload, getHostSkinScript } from '../src/prism/host/index.mjs';
import { buildRhineBrowserRuntimeIife } from '../src/prism/rhine/rhine-theme-engine.mjs';
import { DEFAULT_CONFIG, applySkinModePreset } from '../src/prism/shared/schema.mjs';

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

function deepMerge(target, patch) {
  const out = JSON.parse(JSON.stringify(target || {}));
  for (const [k, v] of Object.entries(patch || {})) {
    if (v && typeof v === 'object' && !Array.isArray(v) && out[k] && typeof out[k] === 'object' && !Array.isArray(out[k])) {
      out[k] = deepMerge(out[k], v);
    } else {
      out[k] = v;
    }
  }
  return out;
}

function createSyntheticStudioState(themeMode = 'dark', motionTier = 'standard') {
  const apps = ['Antigravity', 'Codex', 'Cherry Studio'].map((name, i) => ({
    id: ['antigravity', 'codex', 'cherry'][i],
    name,
    installed: true,
    skinEnabled: true,
  }));
  const svgA = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><rect width="320" height="200" fill="#1e293b"/></svg>',
  );
  const svgB = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><rect width="320" height="200" fill="#334155"/></svg>',
  );
  return {
    apps,
    items: [
      { id: 'wall-demo-1', title: '雾岭晨曦', kind: 'image', source: 'local', thumbUrl: svgA, mediaUrl: svgA },
      { id: 'wall-demo-2', title: '松烟暮雪', kind: 'image', source: 'local', thumbUrl: svgB, mediaUrl: svgB },
    ],
    v5Store: {
      version: 5,
      global: {
        skinMode: 'wallpaper',
        activeWallpaperId: 'wall-demo-1',
        wallpaperId: 'wall-demo-1',
        themeMode,
        motionTier,
        colorScheme: themeMode === 'light' ? 'daylight-crystal' : 'prism-default',
        glassBlur: 8,
        glassOpacity: 0.56,
        scrimOpacity: 0.14,
        rhine: {
          enabled: false,
          accent: 'rhine',
          base: 'warm',
          chatBackground: 'grid',
          identity: 'RHINE LAB',
          identityId: '0001',
          accessLevel: '3',
          rhineCode: 'RL-DS/5.0',
        },
        artScene: {
          enabled: false,
          themeId: 'washi',
          chatBackdrop: 'edge',
          dynamic: false,
          quality: 'high',
        },
      },
      apps: {},
    },
  };
}

async function mountSyntheticStudioPage(page, html, stateRef) {
  const artBundlePath = resolve('src/prism/art-scenes/dist/art-scene-bundle.js');
  const artJs = existsSync(artBundlePath) ? readFileSync(artBundlePath, 'utf8') : '';
  const usage = {
    totalTokens: 1200,
    familyTotals: { gemini: 1000, claude: 200 },
    stackedSeries: [{ label: '12/18', total: 1200, families: { gemini: 1000, claude: 200 } }],
    sourceStats: {},
    recentRequests: [],
    latencyWaterfall: { count: 0, steps: [] },
  };

  await page.route('**/*', async (route) => {
    const req = route.request();
    const { pathname, origin } = new URL(req.url());
    if (origin !== 'http://studio.motion.test') return route.abort();

    if (req.method() === 'GET') {
      if (pathname === '/') return route.fulfill({ contentType: 'text/html', body: html });
      if (pathname === '/preload.js') return route.fulfill({ contentType: 'text/javascript', body: '' });
      if (pathname.includes('/icon')) return route.fulfill({ status: 404 });
      if (pathname === '/api/state') return route.fulfill({ json: stateRef.current });
      if (pathname === '/api/analytics/usage') return route.fulfill({ json: { usage } });
      if (pathname === '/api/art-scene/bundle.js') return route.fulfill({ contentType: 'application/javascript', body: artJs });
      if (pathname === '/api/art-scene/themes') return route.fulfill({ json: { ok: true, themesDir: 'C:\\mock\\themes', themes: [], errors: [] } });
      if (pathname === '/api/fonts') return route.fulfill({ json: { ok: true, fonts: [{ family: 'Inter', category: 'sans' }] } });
      return route.fulfill({ json: { ok: true } });
    }

    if (req.method() === 'POST') {
      let body = {};
      try { body = req.postDataJSON() || {}; } catch {}
      const state = stateRef.current;

      const cfgMatch = pathname.match(/^\/api\/apps\/([^/]+)\/config$/);
      if (cfgMatch) {
        const appId = decodeURIComponent(cfgMatch[1]);
        const prev = state.v5Store.apps[appId] || { skinEnabled: true, inheritGlobal: true, overrides: {} };
        let nextInherit = prev.inheritGlobal;
        if (typeof body.inheritGlobal === 'boolean') nextInherit = body.inheritGlobal;
        else if (Object.keys(body).some((k) => !['skinEnabled', 'inheritGlobal', 'clearOverrides', 'restoreSavedOverrides'].includes(k))) {
          nextInherit = false;
        }
        const cleanBody = Object.assign({}, body);
        delete cleanBody.skinEnabled;
        delete cleanBody.inheritGlobal;
        delete cleanBody.clearOverrides;
        delete cleanBody.restoreSavedOverrides;
        const nextOverrides = body.clearOverrides
          ? {}
          : nextInherit
            ? (prev.overrides || {})
            : (prev.inheritGlobal && !body.restoreSavedOverrides ? deepMerge({}, cleanBody) : deepMerge(prev.overrides || {}, cleanBody));
        const entry = {
          skinEnabled: typeof body.skinEnabled === 'boolean' ? body.skinEnabled : prev.skinEnabled,
          inheritGlobal: nextInherit,
          overrides: nextOverrides,
        };
        state.v5Store.apps[appId] = entry;
        return route.fulfill({ json: { ok: true, entry } });
      }

      const applyMatch = pathname.match(/^\/api\/apps\/([^/]+)\/apply$/);
      if (applyMatch) {
        const appId = decodeURIComponent(applyMatch[1]);
        return route.fulfill({ json: { ok: true, applied: true, status: 'applied', appId } });
      }

      if (pathname === '/api/v5/config') {
        if (body.global) {
          state.v5Store.global = deepMerge(state.v5Store.global, body.global);
        }
        return route.fulfill({ json: { ok: true, v5Store: state.v5Store } });
      }

      return route.fulfill({ json: { ok: true } });
    }

    return route.abort();
  });
}

function parseTransformXY(transformStr) {
  const m3d = String(transformStr || '').match(/translate3d\(\s*([-\d.]+)px\s*,\s*([-\d.]+)px/i);
  if (m3d) return { x: Number(m3d[1]), y: Number(m3d[2]) };
  const mat = String(transformStr || '').match(/matrix\(\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*\)/i);
  if (mat) return { x: Number(mat[5]), y: Number(mat[6]) };
  return null;
}

test('Studio UI silky motion: tab indicator instant mount & damped glide (desktop + 420px grid) and <=720px 2D sidebar nav indicator', async () => {
  const { pw, executablePath } = loadPlaywrightAndChrome();
  assert.ok(pw, 'Playwright required for real Chromium Studio motion test');
  const html = readFileSync(resolve('src/studio-ui/dist/index.html'), 'utf8');
  const browser = await pw.chromium.launch({ executablePath });

  try {
    const context = await browser.newContext({
      viewport: { width: 960, height: 820 },
      reducedMotion: 'no-preference',
      serviceWorkers: 'block',
    });
    const page = await context.newPage();
    const pageErrors = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.addInitScript(() => {
      window.__tabIndFirstMountSawInstant = false;
      const origAdd = DOMTokenList.prototype.add;
      DOMTokenList.prototype.add = function (...tokens) {
        if (tokens.includes('instant')) {
          const ind = document.getElementById('ds-tab-indicator');
          if (ind && ind.classList === this) {
            window.__tabIndFirstMountSawInstant = true;
          }
        }
        return origAdd.apply(this, tokens);
      };
    });

    const stateRef = { current: createSyntheticStudioState('dark', 'standard') };
    await mountSyntheticStudioPage(page, html, stateRef);
    await page.goto('http://studio.motion.test/');
    await page.waitForSelector('#ds-tab-indicator');
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

    // 1. First mount: positioned immediately on active tab without flying from (0,0)
    const initialTabSnap = await page.evaluate(() => {
      const ind = document.getElementById('ds-tab-indicator');
      const activeTab = document.querySelector('.ds-tab.active');
      const indRect = ind.getBoundingClientRect();
      const tabRect = activeTab.getBoundingClientRect();
      return {
        sawInstant: Boolean(window.__tabIndFirstMountSawInstant),
        hasInstantAfterMount: ind.classList.contains('instant'),
        opacity: ind.style.opacity,
        transitionDuration: getComputedStyle(ind).transitionDuration,
        dx: Math.abs(indRect.left - tabRect.left),
        dy: Math.abs(indRect.top - tabRect.top),
        dw: Math.abs(indRect.width - tabRect.width),
        dh: Math.abs(indRect.height - tabRect.height),
      };
    });
    assert.equal(initialTabSnap.sawInstant, true, 'initial tab indicator placement must apply .instant to prevent wild fly-in');
    assert.equal(initialTabSnap.hasInstantAfterMount, false, '.instant must be cleared after synchronous initial placement');
    assert.equal(initialTabSnap.opacity, '1');
    assert.match(initialTabSnap.transitionDuration, /0\.24s/);
    assert.ok(initialTabSnap.dx <= 1.5 && initialTabSnap.dy <= 1.5 && initialTabSnap.dw <= 1.5 && initialTabSnap.dh <= 1.5);

    // 2. Switching [data-tab] produces smooth damped translation across frames (monotone, zero overshoot)
    const glideSnap = await page.evaluate(async () => {
      const homeBefore = document.querySelector('[data-tab="home"]').getBoundingClientRect();
      const appsBtn = document.querySelector('[data-tab="apps"]');
      const appsBefore = appsBtn.getBoundingClientRect();
      appsBtn.click();

      const indNow = document.getElementById('ds-tab-indicator');
      const activeTransitions = typeof indNow.getAnimations === 'function'
        ? indNow.getAnimations().map((a) => a.transitionProperty || a.animationName || 'anim')
        : [];

      const xSamples = [];
      const tStart = performance.now();
      while (performance.now() - tStart < 1500) {
        await new Promise((r) => requestAnimationFrame(r));
        const cur = document.getElementById('ds-tab-indicator');
        if (!cur) continue;
        xSamples.push(Number(cur.getBoundingClientRect().left.toFixed(2)));
        const running = typeof cur.getAnimations === 'function' ? cur.getAnimations().length : 0;
        if (running === 0 && xSamples.length >= 4 && performance.now() - tStart > 240) {
          break;
        }
      }
      const settleEl = document.getElementById('ds-tab-indicator');
      if (settleEl && typeof settleEl.getAnimations === 'function') {
        await Promise.all(settleEl.getAnimations().map((a) => a.finished.catch(() => {})));
      }

      const endInd = document.getElementById('ds-tab-indicator').getBoundingClientRect();
      const endTab = document.querySelector('.ds-tab.active').getBoundingClientRect();
      return {
        homeLeft: homeBefore.left,
        appsLeft: appsBefore.left,
        activeTransitions,
        xSamples,
        endDx: Math.abs(endInd.left - endTab.left),
        endDw: Math.abs(endInd.width - endTab.width),
      };
    });
    assert.ok(glideSnap.activeTransitions.includes('transform'), 'tab indicator glide must start CSS transform transition');
    const midSamples = glideSnap.xSamples.filter(
      (x) => x > glideSnap.homeLeft + 2 && x < glideSnap.appsLeft - 2,
    );
    const maxSample = Math.max(...glideSnap.xSamples);
    assert.ok(
      midSamples.length >= 1,
      `expected smooth mid-flight frames between ${glideSnap.homeLeft} and ${glideSnap.appsLeft}, got samples=${JSON.stringify(glideSnap.xSamples)}`,
    );
    assert.ok(
      maxSample <= glideSnap.appsLeft + 1.5,
      `damped cubic-bezier(0.2,0,0,1) must have zero spring overshoot beyond ${glideSnap.appsLeft}, got max=${maxSample}`,
    );
    assert.ok(glideSnap.endDx <= 1.5 && glideSnap.endDw <= 1.5, `tab indicator did not settle cleanly on target tab: ${JSON.stringify(glideSnap)}`);

    // Switch back to home before testing 420px narrow layout
    await page.click('[data-tab="home"]');
    await page.waitForTimeout(280);

    // 3. Narrow 420x850 viewport: 4-column grid tab indicator + visible 2D #ds-nav-indicator tracking [data-app-id]
    await page.setViewportSize({ width: 420, height: 850 });
    await page.waitForTimeout(120);

    const narrowTabAndNav = await page.evaluate(async () => {
      const tabsDisplay = getComputedStyle(document.getElementById('ds-tabs')).display;
      document.querySelector('[data-tab="micro"]').click();
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      await new Promise((r) => setTimeout(r, 360));
      const tabIndRect = document.getElementById('ds-tab-indicator').getBoundingClientRect();
      const microTabRect = document.querySelector('[data-tab="micro"]').getBoundingClientRect();
      document.querySelector('[data-tab="home"]').click();
      await new Promise((r) => setTimeout(r, 320));

      const navInd = document.getElementById('ds-nav-indicator');
      const navCs = getComputedStyle(navInd);
      const agBtn = document.querySelector('[data-app-id="antigravity"]');
      const beforePos = {
        transform: navInd.style.transform,
        w: parseFloat(navInd.style.width),
        h: parseFloat(navInd.style.height),
        btnX: agBtn.offsetLeft,
        btnY: agBtn.offsetTop,
      };

      const codexBtn = document.querySelector('[data-app-id="codex"]');
      codexBtn.click();
      await new Promise((r) => setTimeout(r, 60));
      const codexActive = document.querySelector('.ds-app-row.active');
      const afterCodex = {
        transform: navInd.style.transform,
        w: parseFloat(navInd.style.width),
        h: parseFloat(navInd.style.height),
        btnX: codexActive.offsetLeft,
        btnY: codexActive.offsetTop,
        btnW: codexActive.offsetWidth,
        btnH: codexActive.offsetHeight,
      };

      const cherryBtn = document.querySelector('[data-app-id="cherry"]');
      cherryBtn.click();
      await new Promise((r) => setTimeout(r, 60));
      const cherryActive = document.querySelector('.ds-app-row.active');
      const afterCherry = {
        transform: navInd.style.transform,
        w: parseFloat(navInd.style.width),
        h: parseFloat(navInd.style.height),
        btnX: cherryActive.offsetLeft,
        btnY: cherryActive.offsetTop,
        btnW: cherryActive.offsetWidth,
        btnH: cherryActive.offsetHeight,
      };

      return {
        tabsDisplay,
        tabDx: Math.abs(tabIndRect.left - microTabRect.left),
        tabDy: Math.abs(tabIndRect.top - microTabRect.top),
        navDisplay: navCs.display,
        navOpacity: navInd.style.opacity,
        beforePos,
        afterCodex,
        afterCherry,
      };
    });

    assert.equal(narrowTabAndNav.tabsDisplay, 'grid', '420px viewport must render .ds-tabs as 4-column grid');
    assert.ok(narrowTabAndNav.tabDx <= 1.5 && narrowTabAndNav.tabDy <= 1.5, 'tab indicator must align accurately inside 420px grid');
    assert.notEqual(narrowTabAndNav.navDisplay, 'none', '#ds-nav-indicator must remain visible under <=720px narrow sidebar');
    assert.equal(narrowTabAndNav.navOpacity, '1');

    const codexXY = parseTransformXY(narrowTabAndNav.afterCodex.transform);
    const cherryXY = parseTransformXY(narrowTabAndNav.afterCherry.transform);
    assert.ok(codexXY && cherryXY, 'nav indicator transform must encode 2D translate3d coordinates');
    assert.equal(codexXY.x, narrowTabAndNav.afterCodex.btnX);
    assert.equal(codexXY.y, narrowTabAndNav.afterCodex.btnY);
    assert.equal(narrowTabAndNav.afterCodex.w, narrowTabAndNav.afterCodex.btnW);
    assert.equal(narrowTabAndNav.afterCodex.h, narrowTabAndNav.afterCodex.btnH);
    assert.equal(cherryXY.x, narrowTabAndNav.afterCherry.btnX);
    assert.equal(cherryXY.y, narrowTabAndNav.afterCherry.btnY);
    assert.notEqual(codexXY.x, cherryXY.x, 'switching apps in 420px horizontal bar must shift X coordinate');
    assert.deepEqual(pageErrors, []);
  } finally {
    await browser.close();
  }
});

test('Studio UI silky motion: 6 skinModes + polarity ghosts, 2x-rAF theme freeze, measured drawers, 0.965 press scale, and applied pulse', async () => {
  const { pw, executablePath } = loadPlaywrightAndChrome();
  assert.ok(pw, 'Playwright required for real Chromium Studio behavior test');
  const html = readFileSync(resolve('src/studio-ui/dist/index.html'), 'utf8');
  const browser = await pw.chromium.launch({ executablePath });

  try {
    const context = await browser.newContext({
      viewport: { width: 520, height: 850 },
      reducedMotion: 'no-preference',
      serviceWorkers: 'block',
    });
    const page = await context.newPage();
    const pageErrors = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    const stateRef = { current: createSyntheticStudioState('dark', 'standard') };
    await mountSyntheticStudioPage(page, html, stateRef);
    await page.goto('http://studio.motion.test/');
    await page.waitForSelector('#ds-stage-wrap');

    // 1. Switch across all 6 skinModes -> synchronous outgoing ghost + data-stage-enter, 0 residue after 400ms
    const modeOrder = ['optical', 'wallpaper', 'hybrid', 'codex-minimal', 'rhine-lab', 'art-canvas'];
    for (const mode of modeOrder) {
      const snap = await page.evaluate(async (targetMode) => {
        const card = document.querySelector(`[data-skin-mode="${targetMode}"]`);
        card.click();
        const stage = document.getElementById('ds-stage-wrap');
        const ghostsNow = stage.querySelectorAll('.ds-stage-outgoing-ghost');
        const duplicateIdsInGhost = ghostsNow.length ? ghostsNow[0].querySelectorAll('[id]').length : 0;
        const enterAttrNow = stage.getAttribute('data-stage-enter');

        await new Promise((r) => setTimeout(r, 400));
        const stageAfter = document.getElementById('ds-stage-wrap');
        return {
          ghostCountNow: ghostsNow.length,
          duplicateIdsInGhost,
          enterAttrNow,
          ghostCountAfter400: document.querySelectorAll('.ds-stage-outgoing-ghost').length,
          hasEnterAfter400: stageAfter ? stageAfter.hasAttribute('data-stage-enter') : false,
        };
      }, mode);

      assert.equal(snap.ghostCountNow, 1, `switching to ${mode} must synchronously mount 1 .ds-stage-outgoing-ghost`);
      assert.equal(snap.duplicateIdsInGhost, 0, `.ds-stage-outgoing-ghost in ${mode} must strip all inner [id] attributes`);
      assert.equal(snap.enterAttrNow, mode, `switching to ${mode} must set data-stage-enter="${mode}"`);
      assert.equal(snap.ghostCountAfter400, 0, `${mode}: .ds-stage-outgoing-ghost must self-destruct to 0 within 400ms`);
      assert.equal(snap.hasEnterAfter400, false, `${mode}: data-stage-enter must clear within 400ms`);
    }

    // 2. Polarity toggles (Codex quick toggle & Art polarity) + html[data-ds-theme-switching="1"] released after 2x rAF
    const codexPolarity = await page.evaluate(async () => {
      document.querySelector('[data-skin-mode="codex-minimal"]').click();
      await new Promise((r) => setTimeout(r, 400));

      const toggleBtn = document.getElementById('ds-codex-quick-toggle');
      toggleBtn.click();
      const root = document.documentElement;
      const switchingSync = root.getAttribute('data-ds-theme-switching');
      const frozenBtnDur = getComputedStyle(document.querySelector('[data-action="apply-cur"]')).transitionDuration;
      const stage = document.getElementById('ds-stage-wrap');
      const ghostSync = stage.querySelectorAll('.ds-stage-outgoing-ghost').length;
      const enterSync = stage.getAttribute('data-stage-enter');

      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 0))));
      const switchingAfter2Raf = root.hasAttribute('data-ds-theme-switching');

      await new Promise((r) => setTimeout(r, 400));
      return {
        switchingSync,
        frozenBtnDur,
        ghostSync,
        enterSync,
        switchingAfter2Raf,
        ghostAfter400: document.querySelectorAll('.ds-stage-outgoing-ghost').length,
        hasEnterAfter400: document.getElementById('ds-stage-wrap').hasAttribute('data-stage-enter'),
      };
    });
    assert.equal(codexPolarity.switchingSync, '1', 'dark <-> light polarity swap must set html[data-ds-theme-switching="1"]');
    assert.equal(codexPolarity.frozenBtnDur, '0s', 'theme switching freeze must clamp control transition-duration to 0s');
    assert.equal(codexPolarity.ghostSync, 1);
    assert.equal(codexPolarity.enterSync, 'codex-minimal');
    assert.equal(codexPolarity.switchingAfter2Raf, false, 'data-ds-theme-switching must release automatically after 2x rAF');
    assert.equal(codexPolarity.ghostAfter400, 0);
    assert.equal(codexPolarity.hasEnterAfter400, false);

    const artPolarity = await page.evaluate(async () => {
      document.querySelector('[data-skin-mode="art-canvas"]').click();
      await new Promise((r) => setTimeout(r, 400));

      const curTheme = document.documentElement.getAttribute('data-prism-theme');
      const nextTarget = curTheme === 'light' ? 'dark' : 'light';
      document.querySelector(`[data-art-polarity="${nextTarget}"]`).click();

      const switchingSync = document.documentElement.getAttribute('data-ds-theme-switching');
      const stage = document.getElementById('ds-stage-wrap');
      const ghostSync = stage.querySelectorAll('.ds-stage-outgoing-ghost').length;
      const enterSync = stage.getAttribute('data-stage-enter');

      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 0))));
      const switchingAfter2Raf = document.documentElement.hasAttribute('data-ds-theme-switching');

      await new Promise((r) => setTimeout(r, 400));
      return {
        switchingSync,
        ghostSync,
        enterSync,
        switchingAfter2Raf,
        ghostAfter400: document.querySelectorAll('.ds-stage-outgoing-ghost').length,
      };
    });
    assert.equal(artPolarity.switchingSync, '1');
    assert.equal(artPolarity.ghostSync, 1);
    assert.equal(artPolarity.enterSync, 'art-canvas');
    assert.equal(artPolarity.switchingAfter2Raf, false);
    assert.equal(artPolarity.ghostAfter400, 0);

    // 3. Measured height drawers: <details.ds-modules-details> & <details.prism-adv-drawer>
    for (const sel of ['details.ds-modules-details', 'details.prism-adv-drawer']) {
      const drawerCheck = await page.evaluate(async (selector) => {
        const det = document.querySelector(selector);
        const sum = det.querySelector('summary');
        const clip = det.querySelector('.ds-drawer-clip');
        if (det.open) {
          sum.click();
          await new Promise((r) => setTimeout(r, 230));
        }

        // Click to expand: MUST synchronously set open === true & hydrate 6 sliders on click frame
        sum.click();
        const syncOpen = det.open;
        const syncSliderCount = det.querySelectorAll('[data-lg-range]').length;
        const syncClipHeight = clip ? clip.style.height : '';

        await new Promise((r) => setTimeout(r, 300));
        const openSettled = det.open;
        const openInlineHeight = clip ? clip.style.height : '';
        const openInlineOverflow = clip ? clip.style.overflow : '';

        // Click to collapse: animates height -> 0px while keeping open=true, then sets open=false & cleans inline height
        sum.click();
        const closingFrameOpen = det.open;
        const closingAttr = det.getAttribute('data-drawer-closing');
        const closingTargetHeight = clip ? clip.style.height : '';

        await new Promise((r) => setTimeout(r, 230));
        const closedFinalOpen = det.open;
        const closedHasAttr = det.hasAttribute('data-drawer-closing');
        const closedInlineHeight = clip ? clip.style.height : '';
        const closedInlineOverflow = clip ? clip.style.overflow : '';

        return {
          syncOpen,
          syncSliderCount,
          syncClipHeight,
          openSettled,
          openInlineHeight,
          openInlineOverflow,
          closingFrameOpen,
          closingAttr,
          closingTargetHeight,
          closedFinalOpen,
          closedHasAttr,
          closedInlineHeight,
          closedInlineOverflow,
        };
      }, sel);

      assert.equal(drawerCheck.syncOpen, true, `${sel}: clicking summary must synchronously set open === true on click frame`);
      if (sel.includes('prism-adv-drawer')) {
        assert.equal(drawerCheck.syncSliderCount, 6, 'prism-adv-drawer must synchronously expose all 6 Liquid Glass sliders on click frame');
      }
      assert.match(drawerCheck.syncClipHeight, /^\d+(\.\d+)?px$/, `${sel}: expand must animate measured px height`);
      assert.equal(drawerCheck.openSettled, true);
      assert.equal(drawerCheck.openInlineHeight, '', `${sel}: inline height must be cleared after expand finishes`);
      assert.equal(drawerCheck.openInlineOverflow, '', `${sel}: inline overflow must be cleared after expand finishes`);
      assert.equal(drawerCheck.closingFrameOpen, true, `${sel}: open stays true while collapse height animation runs`);
      assert.equal(drawerCheck.closingAttr, '1');
      assert.equal(drawerCheck.closingTargetHeight, '0px');
      assert.equal(drawerCheck.closedFinalOpen, false, `${sel}: open must become false after collapse finishes`);
      assert.equal(drawerCheck.closedHasAttr, false);
      assert.equal(drawerCheck.closedInlineHeight, '', `${sel}: zero residual inline height after collapse`);
      assert.equal(drawerCheck.closedInlineOverflow, '', `${sel}: zero residual inline overflow after collapse`);
    }

    // 4. Physical press feedback scale(0.965) on enabled btn / mode card / art theme card, NEVER on :disabled / [aria-disabled="true"]
    async function measureActivePressScale(selector) {
      const loc = page.locator(selector).first();
      await loc.scrollIntoViewIfNeeded();
      await page.waitForTimeout(200);
      const box = await loc.boundingBox();
      assert.ok(box && box.width > 4 && box.height > 4, `target ${selector} must have visible bounding box`);
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      const tf = await loc.evaluate(async (el) => {
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        if (typeof el.getAnimations === 'function') {
          await Promise.all(
            el.getAnimations()
              .filter((a) => a.transitionProperty === 'transform')
              .map((a) => a.finished.catch(() => {})),
          );
        }
        await new Promise((r) => requestAnimationFrame(r));
        return getComputedStyle(el).transform;
      });
      // Move pointer away before mouseup so clicking does not trigger unwanted navigation
      await page.mouse.move(2, 2);
      await page.mouse.up();
      await page.waitForTimeout(40);
      return tf;
    }

    function extractScaleX(tf) {
      if (!tf || tf === 'none') return 1;
      const m = tf.match(/matrix\(\s*([-\d.]+)/);
      return m ? Number(m[1]) : 1;
    }

    const btnTf = await measureActivePressScale('.ds-btn[data-action="refresh-art-themes"]');
    const modeCardTf = await measureActivePressScale('.ds-mode-card[data-skin-mode="optical"]');
    const artCardTf = await measureActivePressScale('.ds-art-theme-card[data-art-theme="eclipse"]');
    assert.ok(Math.abs(extractScaleX(btnTf) - 0.965) <= 0.005, `enabled .ds-btn active scale expected ~0.965, got ${btnTf}`);
    assert.ok(Math.abs(extractScaleX(modeCardTf) - 0.965) <= 0.005, `enabled .ds-mode-card active scale expected ~0.965, got ${modeCardTf}`);
    assert.ok(Math.abs(extractScaleX(artCardTf) - 0.965) <= 0.005, `enabled .ds-art-theme-card active scale expected ~0.965, got ${artCardTf}`);

    await page.evaluate(() => {
      const host = document.querySelector('.ds-body');
      const b1 = document.createElement('button');
      b1.id = 'test-disabled-native';
      b1.className = 'ds-btn sm';
      b1.disabled = true;
      b1.textContent = '禁用按钮';
      const b2 = document.createElement('button');
      b2.id = 'test-disabled-aria';
      b2.className = 'ds-btn sm';
      b2.setAttribute('aria-disabled', 'true');
      b2.textContent = 'ARIA禁用';
      host.insertBefore(b2, host.firstChild);
      host.insertBefore(b1, host.firstChild);
    });
    const disabledNativeTf = await measureActivePressScale('#test-disabled-native');
    const disabledAriaTf = await measureActivePressScale('#test-disabled-aria');
    assert.equal(disabledNativeTf, 'none', ':disabled button must never scale on press');
    assert.equal(disabledAriaTf, 'none', '[aria-disabled="true"] button must never scale on press');
    await page.evaluate(() => {
      document.getElementById('test-disabled-native')?.remove();
      document.getElementById('test-disabled-aria')?.remove();
    });

    // 5. Applied status triggers #ds-stage-wrap confirmation pulse and auto-cleans
    const pulseCheck = await page.evaluate(async () => {
      document.querySelector('[data-action="apply-cur"]').click();
      let sawPulseClass = false;
      let pulseAnimName = 'none';
      const deadline = performance.now() + 1500;
      while (performance.now() < deadline) {
        const st = document.getElementById('ds-stage-wrap');
        if (st && st.classList.contains('ds-applied-pulse')) {
          sawPulseClass = true;
          pulseAnimName = getComputedStyle(st, '::before').animationName;
          break;
        }
        await new Promise((r) => requestAnimationFrame(r));
      }
      await new Promise((r) => setTimeout(r, 360));
      const pulseCleaned = !document.getElementById('ds-stage-wrap').classList.contains('ds-applied-pulse');
      return { sawPulseClass, pulseAnimName, pulseCleaned };
    });
    assert.equal(pulseCheck.sawPulseClass, true, 'applied status must add .ds-applied-pulse to #ds-stage-wrap');
    assert.notEqual(pulseCheck.pulseAnimName, 'none', '#ds-stage-wrap.ds-applied-pulse::before must run accent confirmation pulse');
    assert.equal(pulseCheck.pulseCleaned, true, '.ds-applied-pulse must auto-clean after pulse completes');
    assert.deepEqual(pageErrors, []);
  } finally {
    await browser.close();
  }
});

test('Host wallpaper-inject & DSH client: skip veil on first mount, 2x-rAF freeze + veil on switch, 350ms cleanup, and zero-leak mid-transition destroy/dispose', async () => {
  const { pw, executablePath } = loadPlaywrightAndChrome();
  assert.ok(pw, 'Playwright required for real Chromium host & DSH test');
  const hostScript = getHostSkinScript({ includeOptical: false });
  const dshClientSrc = readFileSync(resolve('src/channels/dsh-plugin/lib/client.js'), 'utf8');

  const pOpticalDark = buildClientSkinPayload(
    Object.assign(applySkinModePreset(DEFAULT_CONFIG, 'optical'), { themeMode: 'dark', colorScheme: 'prism-default' }),
  );
  const pRhineLight = buildClientSkinPayload(
    Object.assign(applySkinModePreset(DEFAULT_CONFIG, 'rhine-lab'), { themeMode: 'light', colorScheme: 'rhine-warm' }),
  );
  const pCodexDark = buildClientSkinPayload(
    Object.assign(applySkinModePreset(DEFAULT_CONFIG, 'codex-minimal'), { themeMode: 'dark', colorScheme: 'codex' }),
  );

  const browser = await pw.chromium.launch({ executablePath });
  try {
    // Part A: Standard host wallpaper-inject.js
    const hostPage = await browser.newPage({ reducedMotion: 'no-preference', serviceWorkers: 'block' });
    await hostPage.setContent('<!doctype html><html><head></head><body><main id="app">Host</main></body></html>');

    const hostResult = await hostPage.evaluate(async ({ scriptSrc, p1, p2, p3 }) => {
      window.__AGY_PRISM_BOOT_PAYLOAD__ = p1;
      new Function(scriptSrc)();
      const api = window.__agyPrism;

      const firstMountHasVeil = Boolean(document.getElementById('ds-host-switch-veil'));
      const firstMountHasSwitchAttr = document.documentElement.hasAttribute('data-prism-theme-switching');

      // Switch mode + polarity -> optical/dark to rhine-lab/light
      api.applyPayload(p2);
      const veilEl = document.getElementById('ds-host-switch-veil');
      const switchHasVeil = Boolean(veilEl);
      const switchVeilMode = veilEl ? veilEl.getAttribute('data-veil-mode') : '';
      const switchVeilBackdrop = veilEl ? getComputedStyle(veilEl).backdropFilter : '';
      const switchFreezeSync = document.documentElement.getAttribute('data-prism-theme-switching');
      const appFrozenDur = getComputedStyle(document.getElementById('app')).transitionDuration;

      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 0))));
      const freezeAfter2Raf = document.documentElement.hasAttribute('data-prism-theme-switching');

      await new Promise((r) => setTimeout(r, 350));
      const veilAfter350 = Boolean(document.getElementById('ds-host-switch-veil'));

      // Mid-transition destroy() -> immediate zero-leak teardown
      api.applyPayload(p3);
      const midHasVeilBeforeDestroy = Boolean(document.getElementById('ds-host-switch-veil'));
      const midHasFreezeBeforeDestroy = document.documentElement.hasAttribute('data-prism-theme-switching');
      api.destroy();
      const afterDestroyVeil = Boolean(document.getElementById('ds-host-switch-veil'));
      const afterDestroyFreeze = document.documentElement.hasAttribute('data-prism-theme-switching');

      await new Promise((r) => setTimeout(r, 350));
      const lateAfterDestroyVeil = Boolean(document.getElementById('ds-host-switch-veil'));
      const lateAfterDestroyFreeze = document.documentElement.hasAttribute('data-prism-theme-switching');

      return {
        firstMountHasVeil,
        firstMountHasSwitchAttr,
        switchHasVeil,
        switchVeilMode,
        switchVeilBackdrop,
        switchFreezeSync,
        appFrozenDur,
        freezeAfter2Raf,
        veilAfter350,
        midHasVeilBeforeDestroy,
        midHasFreezeBeforeDestroy,
        afterDestroyVeil,
        afterDestroyFreeze,
        lateAfterDestroyVeil,
        lateAfterDestroyFreeze,
      };
    }, { scriptSrc: hostScript, p1: pOpticalDark, p2: pRhineLight, p3: pCodexDark });

    assert.equal(hostResult.firstMountHasVeil, false, 'wallpaper-inject first mount must NOT spawn #ds-host-switch-veil');
    assert.equal(hostResult.firstMountHasSwitchAttr, false, 'wallpaper-inject first mount must NOT set data-prism-theme-switching');
    assert.equal(hostResult.switchHasVeil, true, 'subsequent mode/polarity switch must spawn #ds-host-switch-veil');
    assert.equal(hostResult.switchVeilMode, 'rhine-lab');
    assert.equal(hostResult.switchVeilBackdrop, 'none', '#ds-host-switch-veil must never use backdrop-filter');
    assert.equal(hostResult.switchFreezeSync, '1');
    assert.equal(hostResult.appFrozenDur, '0s');
    assert.equal(hostResult.freezeAfter2Raf, false, 'host data-prism-theme-switching must release after 2x rAF');
    assert.equal(hostResult.veilAfter350, false, '#ds-host-switch-veil must disappear from DOM within 350ms');
    assert.equal(hostResult.midHasVeilBeforeDestroy, true);
    assert.equal(hostResult.midHasFreezeBeforeDestroy, true);
    assert.equal(hostResult.afterDestroyVeil, false, 'destroy() mid-transition must immediately remove #ds-host-switch-veil');
    assert.equal(hostResult.afterDestroyFreeze, false, 'destroy() mid-transition must immediately clear data-prism-theme-switching');
    assert.equal(hostResult.lateAfterDestroyVeil, false);
    assert.equal(hostResult.lateAfterDestroyFreeze, false);

    // Part B: Native DSH NEXT client.js
    const dshPage = await browser.newPage({ reducedMotion: 'no-preference', serviceWorkers: 'block' });
    let currentDshState = {
      ok: true,
      active: true,
      mtimeMs: 1001,
      payloadMtimeMs: 1001,
      layers: { vars: '', parts: '', extra: '' },
      payload: {
        config: { skinMode: 'wallpaper', themeMode: 'dark', colorScheme: 'prism-default' },
        composition: {
          skinMode: 'wallpaper',
          effectiveModules: { wallpaperLayer: true, glassLayer: true, opticalPalette: true, opticalFacet: false, microMotion: false, pixelCompanion: false },
        },
      },
    };

    await dshPage.route('**/*', async (route) => {
      const { pathname, origin } = new URL(route.request().url());
      if (origin !== 'http://dsh.motion.test') return route.abort();
      if (pathname === '/') {
        return route.fulfill({ contentType: 'text/html', body: '<!doctype html><html><head></head><body><div id="root">DSH</div></body></html>' });
      }
      if (pathname === '/dsh-plugin-dreamskin/state') {
        return route.fulfill({ json: currentDshState });
      }
      return route.fulfill({ contentType: 'application/javascript', body: '/* stub */' });
    });

    await dshPage.goto('http://dsh.motion.test/');
    await dshPage.evaluate((src) => {
      window.__dshSawVeilCount = 0;
      window.__dshSawFreezeCount = 0;
      const obs = new MutationObserver((list) => {
        for (const m of list) {
          if (m.type === 'attributes' && m.attributeName === 'data-prism-theme-switching') {
            if (document.documentElement.getAttribute('data-prism-theme-switching') === '1') {
              window.__dshSawFreezeCount += 1;
            }
          }
          if (m.type === 'childList') {
            for (const n of m.addedNodes) {
              if (n && n.id === 'ds-dsh-switch-veil') window.__dshSawVeilCount += 1;
            }
          }
        }
      });
      obs.observe(document.documentElement, { attributes: true, childList: true, subtree: true });

      window.__ModuleLoader__ = {
        load(def) { window.__dshMod = def.factory(() => null); },
      };
      new Function(src)();
      window.__disposeDsh = window.__dshMod.apply({ slots: null });
    }, dshClientSrc);

    await dshPage.waitForFunction(() => document.documentElement.getAttribute('data-prism-skin-mode') === 'wallpaper');
    const dshFirstMount = await dshPage.evaluate(() => ({
      veilCount: window.__dshSawVeilCount,
      freezeCount: window.__dshSawFreezeCount,
      hasVeilNow: Boolean(document.getElementById('ds-dsh-switch-veil')),
    }));
    assert.equal(dshFirstMount.veilCount, 0, 'DSH client first mount must NOT spawn #ds-dsh-switch-veil');
    assert.equal(dshFirstMount.freezeCount, 0, 'DSH client first mount must NOT set data-prism-theme-switching');
    assert.equal(dshFirstMount.hasVeilNow, false);

    // Switch DSH state -> codex-minimal / light
    currentDshState = {
      ok: true,
      active: true,
      mtimeMs: 2002,
      payloadMtimeMs: 2002,
      layers: { vars: '', parts: '', extra: '' },
      payload: {
        config: { skinMode: 'codex-minimal', themeMode: 'light', colorScheme: 'codex-pure-white' },
        composition: {
          skinMode: 'codex-minimal',
          effectiveModules: { wallpaperLayer: false, glassLayer: false, opticalPalette: false, opticalFacet: false, microMotion: false, pixelCompanion: false },
        },
      },
    };
    const dshSwitchImmediate = await dshPage.evaluate(async () => {
      window.dispatchEvent(new Event('focus'));
      const deadline = performance.now() + 1500;
      while (performance.now() < deadline) {
        if (document.documentElement.getAttribute('data-prism-skin-mode') === 'codex-minimal') break;
        await new Promise((r) => setTimeout(r, 5));
      }
      const sawVeil = window.__dshSawVeilCount;
      const sawFreeze = window.__dshSawFreezeCount;
      const veilPresentMid = Boolean(document.getElementById('ds-dsh-switch-veil'));
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 0))));
      const freezeAfter2Raf = document.documentElement.hasAttribute('data-prism-theme-switching');
      await new Promise((r) => setTimeout(r, 350));
      const veilAfter350 = Boolean(document.getElementById('ds-dsh-switch-veil'));
      return { sawVeil, sawFreeze, veilPresentMid, freezeAfter2Raf, veilAfter350 };
    });
    assert.equal(dshSwitchImmediate.sawVeil, 1, 'DSH mode/polarity switch must mount #ds-dsh-switch-veil');
    assert.equal(dshSwitchImmediate.sawFreeze, 1, 'DSH mode/polarity switch must set data-prism-theme-switching="1"');
    assert.equal(dshSwitchImmediate.veilPresentMid, true);
    assert.equal(dshSwitchImmediate.freezeAfter2Raf, false, 'DSH data-prism-theme-switching must release after 2x rAF');
    assert.equal(dshSwitchImmediate.veilAfter350, false, '#ds-dsh-switch-veil must disappear from DOM within 350ms');

    // Mid-transition dispose() on next switch
    currentDshState = {
      ok: true,
      active: true,
      mtimeMs: 3003,
      payloadMtimeMs: 3003,
      layers: { vars: '', parts: '', extra: '' },
      payload: {
        config: { skinMode: 'wallpaper', themeMode: 'dark', colorScheme: 'prism-default' },
        composition: {
          skinMode: 'wallpaper',
          effectiveModules: { wallpaperLayer: true, glassLayer: true, opticalPalette: true, opticalFacet: false, microMotion: false, pixelCompanion: false },
        },
      },
    };
    const dshDisposeCheck = await dshPage.evaluate(async () => {
      window.dispatchEvent(new Event('focus'));
      const deadline = performance.now() + 1500;
      while (performance.now() < deadline) {
        if (document.getElementById('ds-dsh-switch-veil')) break;
        await new Promise((r) => setTimeout(r, 5));
      }
      const hadVeilBeforeDispose = Boolean(document.getElementById('ds-dsh-switch-veil'));
      window.__disposeDsh();
      const veilRightAfterDispose = Boolean(document.getElementById('ds-dsh-switch-veil'));
      const freezeRightAfterDispose = document.documentElement.hasAttribute('data-prism-theme-switching');
      await new Promise((r) => setTimeout(r, 350));
      return {
        hadVeilBeforeDispose,
        veilRightAfterDispose,
        freezeRightAfterDispose,
        veilLate: Boolean(document.getElementById('ds-dsh-switch-veil')),
        freezeLate: document.documentElement.hasAttribute('data-prism-theme-switching'),
      };
    });
    assert.equal(dshDisposeCheck.hadVeilBeforeDispose, true);
    assert.equal(dshDisposeCheck.veilRightAfterDispose, false, 'dispose() mid-transition must immediately remove #ds-dsh-switch-veil');
    assert.equal(dshDisposeCheck.freezeRightAfterDispose, false, 'dispose() mid-transition must immediately clear data-prism-theme-switching');
    assert.equal(dshDisposeCheck.veilLate, false);
    assert.equal(dshDisposeCheck.freezeLate, false);
  } finally {
    await browser.close();
  }
});

test('WebGL2 art-runtime-core & Rhine theme engine: crossfade/calibration ghosts clean up cleanly and keep dynamic:false animating === false', async () => {
  const { pw, executablePath } = loadPlaywrightAndChrome();
  assert.ok(pw, 'Playwright required for WebGL2 art & Rhine runtime test');
  const artBundleSrc = readFileSync(resolve('src/prism/art-scenes/dist/art-scene-bundle.js'), 'utf8');
  const rhineRuntimeSrc = buildRhineBrowserRuntimeIife();
  const browser = await pw.chromium.launch({ executablePath });

  try {
    const page = await browser.newPage({ reducedMotion: 'no-preference', serviceWorkers: 'block' });
    await page.setContent('<!doctype html><html><head></head><body><div id="art-box" style="position:relative;width:360px;height:220px;"></div></body></html>');

    const res = await page.evaluate(async ({ artSrc, rhineSrc }) => {
      new Function(artSrc)();
      new Function(rhineSrc)();

      const artApi = window.__PRISM_ART_RUNTIME__;
      const box = document.getElementById('art-box');
      const ctrl = artApi.mountStage(box, { enabled: true, themeId: 'washi', dynamic: false, motionTier: 'standard' }, true);
      const firstGhostCount = box.querySelectorAll('.ds-art-crossfade-ghost').length;
      const firstAnimating = ctrl.getStats().animating;

      const steps = [
        { themeId: 'eclipse', isDark: true },
        { themeId: 'monolith', isDark: true },
        { themeId: 'monolith', isDark: false },
      ];
      const artTransitions = [];
      for (const st of steps) {
        ctrl.update({ enabled: true, themeId: st.themeId, dynamic: false, motionTier: 'standard' }, st.isDark);
        const ghostSync = box.querySelectorAll('.ds-art-crossfade-ghost').length;
        const animSync = ctrl.getStats().animating;
        await new Promise((r) => setTimeout(r, 350));
        const ghostAfter350 = box.querySelectorAll('.ds-art-crossfade-ghost').length;
        const animAfter350 = ctrl.getStats().animating;
        artTransitions.push({ label: `${st.themeId}:${st.isDark ? 'dark' : 'light'}`, ghostSync, animSync, ghostAfter350, animAfter350 });
      }
      artApi.unmountStage(box);

      // Rhine theme engine calibration ghost (220ms) on accent & chatBackground switch
      const rhApi = window.__PRISM_RHINE_RUNTIME__;
      rhApi.applyHostTheme(
        { enabled: true, accent: 'rhine', base: 'warm', chatBackground: 'grid', splashEnabled: false },
        { isDark: false },
      );
      const rhFirstGhost = document.querySelectorAll('.ds-rhine-calib-ghost').length;

      // Switch accent: rhine -> ocean
      rhApi.applyHostTheme(
        { enabled: true, accent: 'ocean', base: 'warm', chatBackground: 'grid', splashEnabled: false },
        { isDark: false },
      );
      const rhAccentGhostSync = document.querySelectorAll('.ds-rhine-calib-ghost').length;
      const rhAccentCalibAttrSync = document.documentElement.getAttribute('data-ds-rhine-calibrating');
      await new Promise((r) => setTimeout(r, 260));
      const rhAccentGhostAfter = document.querySelectorAll('.ds-rhine-calib-ghost').length;
      const rhAccentCalibAttrAfter = document.documentElement.hasAttribute('data-ds-rhine-calibrating');

      // Switch blueprint: grid -> topo
      rhApi.applyHostTheme(
        { enabled: true, accent: 'ocean', base: 'warm', chatBackground: 'topo', splashEnabled: false },
        { isDark: false },
      );
      const rhBgGhostSync = document.querySelectorAll('.ds-rhine-calib-ghost').length;
      await new Promise((r) => setTimeout(r, 260));
      const rhBgGhostAfter = document.querySelectorAll('.ds-rhine-calib-ghost').length;

      rhApi.destroy();
      const rhAfterDestroyGhosts = document.querySelectorAll('.ds-rhine-calib-ghost, #ds-rhine-canvas').length;

      return {
        firstGhostCount,
        firstAnimating,
        artTransitions,
        rhFirstGhost,
        rhAccentGhostSync,
        rhAccentCalibAttrSync,
        rhAccentGhostAfter,
        rhAccentCalibAttrAfter,
        rhBgGhostSync,
        rhBgGhostAfter,
        rhAfterDestroyGhosts,
      };
    }, { artSrc: artBundleSrc, rhineSrc: rhineRuntimeSrc });

    assert.equal(res.firstGhostCount, 0, 'first art mount must not spawn .ds-art-crossfade-ghost');
    assert.equal(res.firstAnimating, false, 'dynamic:false first mount must report getStats().animating === false');
    for (const tr of res.artTransitions) {
      assert.equal(tr.ghostSync, 1, `${tr.label}: switching art theme/polarity must spawn .ds-art-crossfade-ghost`);
      assert.equal(tr.animSync, false, `${tr.label}: crossfade timer must NEVER set dynamic:false getStats().animating to true`);
      assert.equal(tr.ghostAfter350, 0, `${tr.label}: .ds-art-crossfade-ghost must clear completely within 350ms`);
      assert.equal(tr.animAfter350, false);
    }

    assert.equal(res.rhFirstGhost, 0, 'first Rhine mount must not spawn .ds-rhine-calib-ghost');
    assert.equal(res.rhAccentGhostSync, 1, 'Rhine accent switch must spawn .ds-rhine-calib-ghost');
    assert.equal(res.rhAccentCalibAttrSync, '1');
    assert.equal(res.rhAccentGhostAfter, 0, 'Rhine accent .ds-rhine-calib-ghost must self-destruct cleanly after 220ms');
    assert.equal(res.rhAccentCalibAttrAfter, false);
    assert.equal(res.rhBgGhostSync, 1, 'Rhine blueprint switch must spawn .ds-rhine-calib-ghost');
    assert.equal(res.rhBgGhostAfter, 0, 'Rhine blueprint .ds-rhine-calib-ghost must self-destruct cleanly after 220ms');
    assert.equal(res.rhAfterDestroyGhosts, 0);
  } finally {
    await browser.close();
  }
});

test('Reduced-motion (prefers-reduced-motion: reduce) & motionTier="off" skip all glides, veils, and crossfade/calibration ghosts straight to final state', async () => {
  const { pw, executablePath } = loadPlaywrightAndChrome();
  assert.ok(pw, 'Playwright required for reduced-motion & motionTier=off test');
  const html = readFileSync(resolve('src/studio-ui/dist/index.html'), 'utf8');
  const hostScript = getHostSkinScript({ includeOptical: false });
  const dshClientSrc = readFileSync(resolve('src/channels/dsh-plugin/lib/client.js'), 'utf8');
  const artBundleSrc = readFileSync(resolve('src/prism/art-scenes/dist/art-scene-bundle.js'), 'utf8');
  const rhineRuntimeSrc = buildRhineBrowserRuntimeIife();

  const browser = await pw.chromium.launch({ executablePath });
  try {
    for (const gateMode of ['prefers-reduced-motion', 'motionTier-off']) {
      const isOsReduced = gateMode === 'prefers-reduced-motion';
      const tier = isOsReduced ? 'standard' : 'off';

      // 1. Studio UI check
      const studioCtx = await browser.newContext({
        viewport: { width: 480, height: 820 },
        reducedMotion: isOsReduced ? 'reduce' : 'no-preference',
        serviceWorkers: 'block',
      });
      const studioPage = await studioCtx.newPage();
      const stateRef = { current: createSyntheticStudioState('dark', tier) };
      await mountSyntheticStudioPage(studioPage, html, stateRef);
      await studioPage.goto('http://studio.motion.test/');
      await studioPage.waitForSelector('#ds-stage-wrap');

      const studioSnap = await studioPage.evaluate(() => {
        document.querySelector('[data-skin-mode="optical"]').click();
        const stage = document.getElementById('ds-stage-wrap');
        const ghostCount = document.querySelectorAll('.ds-stage-outgoing-ghost').length;
        const hasEnterAttr = stage.hasAttribute('data-stage-enter');

        // Drawer toggles straight to final open/closed state with zero inline height transition
        const det = document.querySelector('details.prism-adv-drawer');
        const sum = det.querySelector('summary');
        const clip = det.querySelector('.ds-drawer-clip');
        if (det.open) sum.click();
        sum.click();
        const openNow = det.open;
        const expandInlineH = clip ? clip.style.height : '';
        sum.click();
        const closedImmediately = det.open === false;
        const closeInlineH = clip ? clip.style.height : '';

        return { ghostCount, hasEnterAttr, openNow, expandInlineH, closedImmediately, closeInlineH };
      });
      assert.equal(studioSnap.ghostCount, 0, `${gateMode}: Studio must skip .ds-stage-outgoing-ghost`);
      assert.equal(studioSnap.hasEnterAttr, false, `${gateMode}: Studio must skip data-stage-enter`);
      assert.equal(studioSnap.openNow, true);
      assert.equal(studioSnap.expandInlineH, '', `${gateMode}: drawer expand must skip height animation`);
      assert.equal(studioSnap.closedImmediately, true, `${gateMode}: drawer collapse must immediately reach open=false`);
      assert.equal(studioSnap.closeInlineH, '');
      await studioCtx.close();

      // 2. Host, Art, Rhine & DSH check
      const runtimePage = await browser.newPage({
        reducedMotion: isOsReduced ? 'reduce' : 'no-preference',
        serviceWorkers: 'block',
      });
      let dshState = {
        ok: true,
        active: true,
        mtimeMs: 10,
        payloadMtimeMs: 10,
        layers: { vars: '', parts: '', extra: '' },
        payload: {
          config: { skinMode: 'wallpaper', themeMode: 'dark', colorScheme: 'prism-default', motionTier: tier },
          composition: { skinMode: 'wallpaper', effectiveModules: { wallpaperLayer: true } },
        },
      };
      await runtimePage.route('**/*', async (route) => {
        const { pathname, origin } = new URL(route.request().url());
        if (origin !== 'http://gate.motion.test') return route.abort();
        if (pathname === '/') return route.fulfill({ contentType: 'text/html', body: '<!doctype html><html><head></head><body><div id="art-b" style="width:200px;height:120px;"></div></body></html>' });
        if (pathname === '/dsh-plugin-dreamskin/state') return route.fulfill({ json: dshState });
        return route.fulfill({ contentType: 'application/javascript', body: '' });
      });
      await runtimePage.goto('http://gate.motion.test/');

      const pA = buildClientSkinPayload(
        Object.assign(applySkinModePreset(DEFAULT_CONFIG, 'optical'), { themeMode: 'dark', motionTier: tier }),
      );
      const pB = buildClientSkinPayload(
        Object.assign(applySkinModePreset(DEFAULT_CONFIG, 'codex-minimal'), { themeMode: 'light', colorScheme: 'codex-pure-white', motionTier: tier }),
      );

      const rtSnap = await runtimePage.evaluate(({ hostSrc, artSrc, rhineSrc, p1, p2, mTier }) => {
        // Host
        window.__AGY_PRISM_BOOT_PAYLOAD__ = p1;
        new Function(hostSrc)();
        window.__agyPrism.applyPayload(p2);
        const hostVeil = Boolean(document.getElementById('ds-host-switch-veil'));
        const hostFinalMode = document.documentElement.getAttribute('data-prism-skin-mode');
        window.__agyPrism.destroy();

        // Art
        new Function(artSrc)();
        const box = document.getElementById('art-b');
        const ctrl = window.__PRISM_ART_RUNTIME__.mountStage(box, { enabled: true, themeId: 'washi', dynamic: false, motionTier: mTier }, true);
        ctrl.update({ enabled: true, themeId: 'eclipse', dynamic: false, motionTier: mTier }, false);
        const artGhost = box.querySelectorAll('.ds-art-crossfade-ghost').length;
        const artFinalTheme = ctrl.getStats().themeId;
        window.__PRISM_ART_RUNTIME__.unmountStage(box);

        // Rhine
        new Function(rhineSrc)();
        window.__PRISM_RHINE_RUNTIME__.applyHostTheme({ enabled: true, accent: 'rhine', chatBackground: 'grid', splashEnabled: false }, { isDark: false, instantMotionEndpoint: mTier === 'off' });
        window.__PRISM_RHINE_RUNTIME__.applyHostTheme({ enabled: true, accent: 'crimson', chatBackground: 'topo', splashEnabled: false }, { isDark: false, instantMotionEndpoint: mTier === 'off' });
        const rhineGhost = document.querySelectorAll('.ds-rhine-calib-ghost').length;
        const rhineFinalAccent = document.documentElement.getAttribute('data-ds-rhine-accent');
        window.__PRISM_RHINE_RUNTIME__.destroy();

        return { hostVeil, hostFinalMode, artGhost, artFinalTheme, rhineGhost, rhineFinalAccent };
      }, { hostSrc: hostScript, artSrc: artBundleSrc, rhineSrc: rhineRuntimeSrc, p1: pA, p2: pB, mTier: tier });

      assert.equal(rtSnap.hostVeil, false, `${gateMode}: host must skip #ds-host-switch-veil`);
      assert.equal(rtSnap.hostFinalMode, 'codex-minimal');
      assert.equal(rtSnap.artGhost, 0, `${gateMode}: art runtime must skip .ds-art-crossfade-ghost`);
      assert.equal(rtSnap.artFinalTheme, 'eclipse');
      assert.equal(rtSnap.rhineGhost, 0, `${gateMode}: Rhine engine must skip .ds-rhine-calib-ghost`);
      assert.equal(rtSnap.rhineFinalAccent, 'crimson');

      // DSH gate check
      await runtimePage.evaluate((src) => {
        window.__dshVeilSeen = 0;
        const obs = new MutationObserver((list) => {
          for (const m of list) {
            for (const n of m.addedNodes) {
              if (n && n.id === 'ds-dsh-switch-veil') window.__dshVeilSeen += 1;
            }
          }
        });
        obs.observe(document.documentElement, { childList: true, subtree: true });
        window.__ModuleLoader__ = { load(def) { window.__dshMod = def.factory(() => null); } };
        new Function(src)();
        window.__disposeDsh = window.__dshMod.apply({ slots: null });
      }, dshClientSrc);
      await runtimePage.waitForFunction(() => document.documentElement.getAttribute('data-prism-skin-mode') === 'wallpaper');

      dshState = {
        ok: true,
        active: true,
        mtimeMs: 20,
        payloadMtimeMs: 20,
        layers: { vars: '', parts: '', extra: '' },
        payload: {
          config: { skinMode: 'optical', themeMode: 'light', colorScheme: 'daylight-crystal', motionTier: tier },
          composition: { skinMode: 'optical', effectiveModules: { wallpaperLayer: false, opticalFacet: true } },
        },
      };
      await runtimePage.evaluate(() => window.dispatchEvent(new Event('focus')));
      await runtimePage.waitForFunction(() => document.documentElement.getAttribute('data-prism-skin-mode') === 'optical');
      const dshVeilSeen = await runtimePage.evaluate(() => {
        const c = window.__dshVeilSeen;
        window.__disposeDsh();
        return c;
      });
      assert.equal(dshVeilSeen, 0, `${gateMode}: DSH client must skip #ds-dsh-switch-veil`);
      await runtimePage.close();
    }
  } finally {
    await browser.close();
  }
});
