import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createRequire } from 'node:module';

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

async function mountSyntheticStudioPage(page, html, stateRef, hooks = {}) {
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
    if (origin !== 'http://studio.glisse.test') return route.abort();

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
        const matchedApp = state.apps.find((a) => a.id === appId);
        if (matchedApp && typeof body.skinEnabled === 'boolean') matchedApp.skinEnabled = body.skinEnabled;
        return route.fulfill({ json: { ok: true, entry } });
      }

      const applyMatch = pathname.match(/^\/api\/apps\/([^/]+)\/apply$/);
      if (applyMatch) {
        const appId = decodeURIComponent(applyMatch[1]);
        if (typeof hooks.onApply === 'function') {
          await hooks.onApply(appId);
        }
        return route.fulfill({ json: { ok: true, applied: true, status: 'applied', appId } });
      }

      const restoreMatch = pathname.match(/^\/api\/apps\/([^/]+)\/restore$/);
      if (restoreMatch) {
        const appId = decodeURIComponent(restoreMatch[1]);
        const prev = state.v5Store.apps[appId] || { skinEnabled: false, inheritGlobal: true, overrides: {} };
        state.v5Store.apps[appId] = Object.assign({}, prev, { skinEnabled: false });
        const matchedApp = state.apps.find((a) => a.id === appId);
        if (matchedApp) matchedApp.skinEnabled = false;
        return route.fulfill({ json: { ok: true, restored: true, appId } });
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

function parseTransformScaleAndTranslate(transformStr) {
  const s = String(transformStr || '').trim();
  if (!s || s === 'none') return { sx: 1, sy: 1, tx: 0, ty: 0 };
  const mat3d = s.match(/^matrix3d\(([^)]+)\)/i);
  if (mat3d) {
    const nums = mat3d[1].split(',').map((v) => Number(v.trim()));
    if (nums.length === 16) {
      return { sx: nums[0], sy: nums[5], tx: nums[12], ty: nums[13] };
    }
  }
  const mat = s.match(/^matrix\(([^)]+)\)/i);
  if (mat) {
    const nums = mat[1].split(',').map((v) => Number(v.trim()));
    if (nums.length === 6) {
      return { sx: nums[0], sy: nums[3], tx: nums[4], ty: nums[5] };
    }
  }
  return { sx: 1, sy: 1, tx: 0, ty: 0 };
}

function parseRgbaAlpha(colorStr) {
  const m = String(colorStr || '').match(/rgba\(\s*[\d.]+\s*,\s*[\d.]+\s*,\s*[\d.]+\s*,\s*([\d.]+)\s*\)/i);
  if (m) return Number(m[1]);
  if (/^rgb\(/i.test(String(colorStr || ''))) return 1;
  return 1;
}

let sharedBrowser = null;
async function getSharedBrowser() {
  if (sharedBrowser) return sharedBrowser;
  const { pw, executablePath } = loadPlaywrightAndChrome();
  assert.ok(pw, 'Playwright required for real Chromium Glisse dynamic controls test');
  sharedBrowser = await pw.chromium.launch({ executablePath });
  return sharedBrowser;
}

after(async () => {
  if (sharedBrowser) {
    await sharedBrowser.close();
    sharedBrowser = null;
  }
});

test('Glisse CSS hygiene: zero transition:all and zero backdrop-filter transitions in studio-ui', () => {
  const css = readFileSync(resolve('src/studio-ui/styles.css'), 'utf8');
  assert.equal(/\btransition\s*:\s*[^;{}]*\ball\b/i.test(css), false, 'styles.css must never use transition: all');
  assert.equal(/\btransition(?:-property)?\s*:[^;{}]*backdrop-filter/i.test(css), false, 'styles.css must never animate backdrop-filter');
});

test('Glisse Switch (.ds-switch): clear liquid droplet morph on pointerdown, midline drag toggle without double-flip, click & Space', async () => {
  const html = readFileSync(resolve('src/studio-ui/dist/index.html'), 'utf8');
  const browser = await getSharedBrowser();
  const context = await browser.newContext({
    viewport: { width: 960, height: 840 },
    reducedMotion: 'no-preference',
    serviceWorkers: 'block',
  });
  try {
    const page = await context.newPage();
    const pageErrors = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    const stateRef = { current: createSyntheticStudioState('dark', 'standard') };
    await mountSyntheticStudioPage(page, html, stateRef);
    await page.goto('http://studio.glisse.test/');
    await page.waitForSelector('.ds-header-switch #ds-app-enabled-toggle');

    // 1. Resting matte thumb metrics
    const restingMetrics = await page.evaluate(() => {
      const sw = document.querySelector('.ds-header-switch');
      const track = sw.querySelector('.ds-switch-track');
      const inp = sw.querySelector('input[type="checkbox"]');
      const thumbCs = window.getComputedStyle(track, '::after');
      return {
        checked: inp.checked,
        width: parseFloat(thumbCs.width),
        height: parseFloat(thumbCs.height),
        bgColor: thumbCs.backgroundColor,
      };
    });
    assert.equal(restingMetrics.checked, true, 'Header switch starts checked');
    assert.equal(restingMetrics.width, 14, 'Resting switch thumb width is 14px');
    assert.equal(restingMetrics.height, 14, 'Resting switch thumb height is 14px');
    assert.equal(parseRgbaAlpha(restingMetrics.bgColor), 1, 'Resting switch thumb is opaque matte white');

    // 2. Press & hold -> transforms into 22x16px clear liquid glass droplet with Fresnel highlights & meniscus track
    const trackBox = await page.locator('.ds-header-switch .ds-switch-track').boundingBox();
    assert.ok(trackBox && trackBox.width >= 30);
    const rightThumbX = trackBox.x + trackBox.width - 7;
    const centerY = trackBox.y + trackBox.height / 2;

    await page.mouse.move(rightThumbX, centerY);
    await page.mouse.down();
    await page.waitForTimeout(190);

    const heldMetrics = await page.evaluate(() => {
      const sw = document.querySelector('.ds-header-switch');
      const track = sw.querySelector('.ds-switch-track');
      const trackCs = window.getComputedStyle(track);
      const thumbCs = window.getComputedStyle(track, '::after');
      return {
        isPressing: sw.classList.contains('is-pressing'),
        width: parseFloat(thumbCs.width),
        height: parseFloat(thumbCs.height),
        bgColor: thumbCs.backgroundColor,
        bgImage: thumbCs.backgroundImage,
        boxShadow: thumbCs.boxShadow,
        trackBgImage: trackCs.backgroundImage,
      };
    });
    assert.equal(heldMetrics.isPressing, true, '.ds-switch must carry .is-pressing while held');
    assert.ok(heldMetrics.width >= 21, `Held droplet width should morph to ~22px, got ${heldMetrics.width}`);
    assert.ok(heldMetrics.height >= 15.5, `Held droplet height should morph to ~16px, got ${heldMetrics.height}`);
    assert.ok(parseRgbaAlpha(heldMetrics.bgColor) < 0.45, `Held droplet background should be clear translucent glass, got ${heldMetrics.bgColor}`);
    assert.ok(heldMetrics.bgImage.includes('radial-gradient'), 'Held droplet must render Fresnel radial-gradient highlight');
    assert.ok(heldMetrics.boxShadow.includes('inset'), 'Held droplet must carry inset Fresnel specular edge highlights');
    assert.ok(heldMetrics.trackBgImage.includes('linear-gradient'), 'Underlying track must render liquid meniscus boundary gradient');

    // 3. Drag across midline (right -> left) and release -> toggles checked to false WITHOUT trailing click double-flip
    const leftEndX = trackBox.x + 4;
    await page.mouse.move(leftEndX, centerY, { steps: 10 });

    const draggingState = await page.evaluate(() => {
      const sw = document.querySelector('.ds-header-switch');
      return {
        isDragging: sw.classList.contains('is-dragging'),
        dragX: sw.style.getPropertyValue('--sw-drag-x'),
        fillPct: sw.style.getPropertyValue('--sw-fill-pct'),
      };
    });
    assert.equal(draggingState.isDragging, true, '.ds-switch must enter .is-dragging during horizontal drag');
    assert.ok(draggingState.dragX.endsWith('px'), '--sw-drag-x must track pointer drag');
    assert.ok(draggingState.fillPct.endsWith('%'), '--sw-fill-pct must track meniscus fill');

    await page.mouse.up();
    // Simulate any browser trailing click on the label right after pointerup at the release spot
    await page.waitForTimeout(90);

    const afterLeftDrag = await page.evaluate(() => {
      const inp = document.getElementById('ds-app-enabled-toggle');
      const sw = document.querySelector('.ds-header-switch');
      return {
        checked: inp.checked,
        isDragging: sw.classList.contains('is-dragging'),
        isPressing: sw.classList.contains('is-pressing'),
      };
    });
    assert.equal(afterLeftDrag.checked, false, 'Dragging across midline from checked->left must toggle checked to false once (no double-flip)');
    assert.equal(afterLeftDrag.isDragging, false, '.is-dragging must clean up after pointerup');
    assert.equal(afterLeftDrag.isPressing, false, '.is-pressing must clean up after pointerup');

    // 4. Drag back across midline (left -> right) and release -> toggles checked back to true
    const trackBox2 = await page.locator('.ds-header-switch .ds-switch-track').boundingBox();
    await page.mouse.move(trackBox2.x + 5, trackBox2.y + trackBox2.height / 2);
    await page.mouse.down();
    await page.mouse.move(trackBox2.x + trackBox2.width - 4, trackBox2.y + trackBox2.height / 2, { steps: 10 });
    await page.mouse.up();
    await page.waitForTimeout(90);
    assert.equal(await page.locator('#ds-app-enabled-toggle').isChecked(), true, 'Dragging left->right across midline must toggle checked back to true');

    // 5. Ordinary click & Keyboard Space both toggle normally with zero regression
    await page.locator('.ds-header-switch').click();
    await page.waitForTimeout(60);
    assert.equal(await page.locator('#ds-app-enabled-toggle').isChecked(), false, 'Normal click toggles switch to false');

    await page.locator('#ds-app-enabled-toggle').focus();
    await page.keyboard.press('Space');
    await page.waitForTimeout(60);
    assert.equal(await page.locator('#ds-app-enabled-toggle').isChecked(), true, 'Keyboard Space toggles switch back to true');

    assert.deepEqual(pageErrors, [], 'Zero page runtime errors during Switch interactions');
  } finally {
    await context.close();
  }
});

test('Glisse Slider (input.ds-range) & SegmentedControl (.ds-seg-pill): magnifying capsule lens & damped gliding indicator', async () => {
  const html = readFileSync(resolve('src/studio-ui/dist/index.html'), 'utf8');
  const browser = await getSharedBrowser();
  const context = await browser.newContext({
    viewport: { width: 960, height: 840 },
    reducedMotion: 'no-preference',
    serviceWorkers: 'block',
  });
  try {
    const page = await context.newPage();
    const pageErrors = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    const stateRef = { current: createSyntheticStudioState('light', 'standard') };
    await mountSyntheticStudioPage(page, html, stateRef);
    await page.goto('http://studio.glisse.test/');
    await page.waitForSelector('input.ds-range[data-slider="glassBlur"]');

    // --- Part A: Magnifying Liquid Lens Slider ---
    const restingLens = await page.evaluate(() => {
      const inp = document.querySelector('input.ds-range[data-slider="glassBlur"]');
      const box = inp.closest('.ds-slider-box');
      const lens = box.querySelector('.ds-range-lens');
      const cs = window.getComputedStyle(lens);
      return {
        hasLens: Boolean(lens),
        ariaHidden: lens?.getAttribute('aria-hidden'),
        isDragging: box.classList.contains('is-dragging'),
        opacity: parseFloat(cs.opacity),
        width: parseFloat(cs.width),
        height: parseFloat(cs.height),
      };
    });
    assert.equal(restingLens.hasLens, true, '.ds-slider-box must mount .ds-range-lens');
    assert.equal(restingLens.ariaHidden, 'true', '.ds-range-lens must carry aria-hidden="true"');
    assert.equal(restingLens.isDragging, false);
    assert.equal(restingLens.opacity, 0, 'Resting .ds-range-lens must be hidden (opacity 0)');
    assert.equal(restingLens.width, 26, '.ds-range-lens capsule width is 26px');
    assert.equal(restingLens.height, 18, '.ds-range-lens capsule height is 18px');

    const rangeBox = await page.locator('input.ds-range[data-slider="glassBlur"]').boundingBox();
    assert.ok(rangeBox && rangeBox.width > 80);
    const startX = rangeBox.x + rangeBox.width * 0.35;
    const midY = rangeBox.y + rangeBox.height / 2;

    await page.mouse.move(startX, midY);
    await page.mouse.down();
    await page.mouse.move(startX + 78, midY, { steps: 6 });

    const activeLens = await page.evaluate(() => {
      const inp = document.querySelector('input.ds-range[data-slider="glassBlur"]');
      const box = inp.closest('.ds-slider-box');
      const lens = box.querySelector('.ds-range-lens');
      const cs = window.getComputedStyle(lens);
      const beforeCs = window.getComputedStyle(lens, '::before');
      return {
        isDragging: box.classList.contains('is-dragging'),
        opacity: parseFloat(cs.opacity),
        lensX: box.style.getPropertyValue('--lens-x'),
        lensCut: box.style.getPropertyValue('--lens-cut'),
        stretchX: parseFloat(box.style.getPropertyValue('--lg-stretch-x') || '1'),
        refractedBarHeight: parseFloat(beforeCs.height),
      };
    });
    assert.equal(activeLens.isDragging, true, '.ds-slider-box.is-dragging must activate on pointerdown/drag');
    assert.ok(activeLens.opacity > 0.95, `Active .ds-range-lens opacity must be > 0, got ${activeLens.opacity}`);
    assert.ok(parseFloat(activeLens.lensX) > 20, `--lens-x must follow thumb coordinate, got ${activeLens.lensX}`);
    assert.ok(activeLens.lensCut.endsWith('%'), '--lens-cut tangent percentage must be populated');
    assert.ok(activeLens.stretchX >= 1, `--lg-stretch-x velocity stretch should be >= 1, got ${activeLens.stretchX}`);
    assert.ok(activeLens.refractedBarHeight >= 6, '::before must render magnified 6.5px track tangent inside lens');

    await page.mouse.up();
    await page.waitForTimeout(210);

    const releasedLens = await page.evaluate(() => {
      const inp = document.querySelector('input.ds-range[data-slider="glassBlur"]');
      const box = inp.closest('.ds-slider-box');
      const lens = box.querySelector('.ds-range-lens');
      return {
        isDragging: box.classList.contains('is-dragging'),
        opacity: parseFloat(window.getComputedStyle(lens).opacity),
      };
    });
    assert.equal(releasedLens.isDragging, false, '.is-dragging must clear on pointerup');
    assert.equal(releasedLens.opacity, 0, '.ds-range-lens must cleanly retract to opacity 0 after release');

    // --- Part B: SegmentedControl (.ds-seg-pill / .ds-seg-indicator) Damped Glide & Lens Lift ---
    const segSelector = '.ds-seg-pill[aria-label="壁纸与主题库来源"]';
    await page.locator(segSelector).scrollIntoViewIfNeeded();
    const initialSeg = await page.evaluate((sel) => {
      const pill = document.querySelector(sel);
      const ind = pill?.querySelector(':scope > .ds-seg-indicator');
      const activeBtn = pill?.querySelector('.ds-seg-btn.active');
      const indCs = ind ? window.getComputedStyle(ind) : null;
      return {
        hasIndicatorClass: pill?.classList.contains('has-indicator'),
        hasIndEl: Boolean(ind),
        opacity: indCs ? parseFloat(indCs.opacity) : 0,
        indTransform: indCs ? indCs.transform : 'none',
        activeLeft: activeBtn ? activeBtn.offsetLeft : -1,
      };
    }, segSelector);
    assert.equal(initialSeg.hasIndicatorClass, true, '.ds-seg-pill must gain .has-indicator');
    assert.equal(initialSeg.hasIndEl, true, '.ds-seg-pill must mount .ds-seg-indicator');
    assert.equal(initialSeg.opacity, 1, '.ds-seg-indicator must be visible');
    const startSegPos = parseTransformScaleAndTranslate(initialSeg.indTransform);
    assert.ok(Math.abs(startSegPos.tx - initialSeg.activeLeft) <= 1.5, 'Initial indicator aligns with first active button');

    // Press & hold on the 2nd segment ("动态") -> verify .is-pressing & ::after lifted lens sheen
    const targetBtnBox = await page.locator(`${segSelector} .ds-seg-btn[data-studio-mode="dynamic"]`).boundingBox();
    assert.ok(targetBtnBox);
    await page.mouse.move(targetBtnBox.x + targetBtnBox.width / 2, targetBtnBox.y + targetBtnBox.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(80);

    const pressedSeg = await page.evaluate((sel) => {
      const ind = document.querySelector(`${sel} > .ds-seg-indicator`);
      const afterCs = window.getComputedStyle(ind, '::after');
      return {
        isPressing: ind.classList.contains('is-pressing'),
        lensOpacity: parseFloat(afterCs.opacity),
        lensTransform: afterCs.transform,
      };
    }, segSelector);
    assert.equal(pressedSeg.isPressing, true, '.ds-seg-indicator must enter .is-pressing on pointerdown');
    assert.ok(pressedSeg.lensOpacity > 0.25, `Pressed segment lens ::after must lift (opacity > 0), got ${pressedSeg.lensOpacity}`);

    // Release -> click switches to "dynamic", indicator smoothly glides with .is-gliding and lifted ::after lens
    const glideTrace = await page.evaluate(async (sel) => {
      const beforePill = document.querySelector(sel);
      const startLeft = beforePill.querySelector(':scope > .ds-seg-indicator').getBoundingClientRect().left;
      const dynBtn = beforePill.querySelector('.ds-seg-btn[data-studio-mode="dynamic"]');
      dynBtn.click();

      const pill = document.querySelector(sel);
      const ind = pill.querySelector(':scope > .ds-seg-indicator');
      const activeBtn = pill.querySelector('.ds-seg-btn.active');
      const targetLeft = activeBtn.getBoundingClientRect().left;
      const isGlidingSync = ind.classList.contains('is-gliding');
      const activeTransitions = typeof ind.getAnimations === 'function'
        ? ind.getAnimations().map((a) => a.transitionProperty || a.animationName || 'anim')
        : [];

      const xSamples = [];
      let maxLensOpacity = 0;
      const t0 = performance.now();
      while (performance.now() - t0 < 420) {
        await new Promise((r) => setTimeout(r, 22));
        const curInd = document.querySelector(`${sel} > .ds-seg-indicator`);
        if (!curInd) break;
        xSamples.push(Number(curInd.getBoundingClientRect().left.toFixed(2)));
        const op = parseFloat(window.getComputedStyle(curInd, '::after').opacity || '0');
        if (op > maxLensOpacity) maxLensOpacity = op;
        const running = typeof curInd.getAnimations === 'function' ? curInd.getAnimations().length : 0;
        if (running === 0 && !curInd.classList.contains('is-gliding') && performance.now() - t0 > 240) break;
      }

      const finalInd = document.querySelector(`${sel} > .ds-seg-indicator`);
      const finalBtn = document.querySelector(`${sel} .ds-seg-btn.active`);
      return {
        startLeft,
        targetLeft,
        isGlidingSync,
        activeTransitions,
        xSamples,
        maxLensOpacity,
        settledGliding: finalInd.classList.contains('is-gliding'),
        settledLensOpacity: parseFloat(window.getComputedStyle(finalInd, '::after').opacity || '0'),
        endDx: Math.abs(finalInd.getBoundingClientRect().left - finalBtn.getBoundingClientRect().left),
      };
    }, segSelector);
    await page.mouse.up();

    assert.equal(glideTrace.isGlidingSync, true, '.ds-seg-indicator must carry .is-gliding during switch');
    assert.ok(glideTrace.activeTransitions.includes('transform'), '.ds-seg-indicator must run CSS transform transition');
    const midSamples = glideTrace.xSamples.filter((x) => x > glideTrace.startLeft + 2 && x < glideTrace.targetLeft - 2);
    assert.ok(
      midSamples.length >= 1,
      `Expected smooth mid-flight frames between ${glideTrace.startLeft} and ${glideTrace.targetLeft}, got ${JSON.stringify(glideTrace.xSamples)}`,
    );
    assert.ok(glideTrace.maxLensOpacity > 0.2, `Gliding segment indicator ::after lens must lift, got ${glideTrace.maxLensOpacity}`);
    assert.equal(glideTrace.settledGliding, false, '.is-gliding must settle back to matte rest');
    assert.ok(glideTrace.endDx <= 1.5, `Settled indicator lands accurately on new segment (dx=${glideTrace.endDx})`);
    assert.equal(glideTrace.settledLensOpacity, 0, 'Settled indicator ::after lens returns to opacity 0');

    assert.deepEqual(pageErrors, [], 'Zero page errors during Slider & SegmentedControl interactions');
  } finally {
    await context.close();
  }
});

test('Glisse Button (.ds-btn): pointer-lit --lg-px/--lg-py sheen, exact scale(0.965) press, disabled no-scale, micro-drag stretch & async apply-cur data-loading', async () => {
  const html = readFileSync(resolve('src/studio-ui/dist/index.html'), 'utf8');
  const browser = await getSharedBrowser();
  const context = await browser.newContext({
    viewport: { width: 960, height: 840 },
    reducedMotion: 'no-preference',
    serviceWorkers: 'block',
  });
  try {
    const page = await context.newPage();
    const pageErrors = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    let releaseApply = null;
    const stateRef = { current: createSyntheticStudioState('dark', 'standard') };
    await mountSyntheticStudioPage(page, html, stateRef, {
      onApply: () => new Promise((res) => { releaseApply = res; }),
    });
    await page.goto('http://studio.glisse.test/');
    await page.waitForSelector('.ds-btn[data-action="apply-cur"]');

    // 1. Pointer-lit Fresnel sheen updates --lg-px / --lg-py (wait for scroll idle guard to clear first)
    const scanBtn = page.locator('.ds-btn[data-action="scan-lib"]');
    await scanBtn.scrollIntoViewIfNeeded();
    await page.waitForTimeout(240);
    const scanBox = await scanBtn.boundingBox();
    assert.ok(scanBox);
    const hoverX = Math.round(scanBox.x + scanBox.width * 0.72);
    const hoverY = Math.round(scanBox.y + scanBox.height * 0.45);
    await page.mouse.move(hoverX, hoverY, { steps: 3 });

    const sheenState = await page.evaluate(() => {
      const btn = document.querySelector('.ds-btn[data-action="scan-lib"]');
      const cs = window.getComputedStyle(btn);
      return {
        px: btn.style.getPropertyValue('--lg-px'),
        py: btn.style.getPropertyValue('--lg-py'),
        bgImage: cs.backgroundImage,
      };
    });
    assert.ok(sheenState.px.endsWith('px') && parseFloat(sheenState.px) > 0, `--lg-px must update on pointermove, got ${sheenState.px}`);
    assert.ok(sheenState.py.endsWith('px') && parseFloat(sheenState.py) > 0, `--lg-py must update on pointermove, got ${sheenState.py}`);
    assert.ok(sheenState.bgImage.includes('radial-gradient'), 'Hovered .ds-btn must display radial-gradient Fresnel pointer sheen');

    // 2. Pure press (<= 3px) keeps exact scale(0.965), then drag > 3px activates bounded elastic press-stretch
    const freshScanBox = await scanBtn.boundingBox();
    const pressX = Math.round(freshScanBox.x + freshScanBox.width * 0.5);
    const pressY = Math.round(freshScanBox.y + freshScanBox.height * 0.5);
    await page.mouse.move(pressX, pressY);
    await page.mouse.down();
    await page.waitForTimeout(120);

    const purePress = await page.evaluate(() => {
      const btn = document.querySelector('.ds-btn[data-action="scan-lib"]');
      return {
        stretching: btn.classList.contains('is-lg-stretching'),
        transform: window.getComputedStyle(btn).transform,
      };
    });
    const pureScale = parseTransformScaleAndTranslate(purePress.transform);
    assert.equal(purePress.stretching, false, 'Pure press (0px displacement) must not trigger .is-lg-stretching');
    assert.ok(Math.abs(pureScale.sx - 0.965) <= 0.005, `Pure press scaleX must stay 0.965 ± 0.005, got ${pureScale.sx} (${purePress.transform})`);
    assert.ok(Math.abs(pureScale.sy - 0.965) <= 0.005, `Pure press scaleY must stay 0.965 ± 0.005, got ${pureScale.sy} (${purePress.transform})`);

    // Micro-drag > 3px while held
    await page.mouse.move(pressX + 22, pressY + 4, { steps: 4 });
    await page.waitForTimeout(90);

    const stretchPress = await page.evaluate(() => {
      const btn = document.querySelector('.ds-btn[data-action="scan-lib"]');
      return {
        stretching: btn.classList.contains('is-lg-stretching'),
        dragX: parseFloat(btn.style.getPropertyValue('--lg-drag-x') || '0'),
        sx: parseFloat(btn.style.getPropertyValue('--lg-stretch-sx') || '0.965'),
        sy: parseFloat(btn.style.getPropertyValue('--lg-stretch-sy') || '0.965'),
      };
    });
    assert.equal(stretchPress.stretching, true, 'Dragging > 3px while held must activate .is-lg-stretching');
    assert.ok(stretchPress.dragX > 0 && stretchPress.dragX <= 3, `Elastic drag offset must stay bounded within <= 3px, got ${stretchPress.dragX}`);
    assert.ok(stretchPress.sx > 0.965 && stretchPress.sy < 0.965, 'Horizontal pull stretches sx and slightly compresses sy');

    // Move away before releasing so we don't trigger scan-lib click
    await page.mouse.move(8, 8);
    await page.mouse.up();
    await page.waitForTimeout(40);
    assert.equal(await page.evaluate(() => document.querySelector('.ds-btn[data-action="scan-lib"]').classList.contains('is-lg-stretching')), false);

    // 3. Disabled button never scales on :active press
    await page.evaluate(() => {
      const btn = document.createElement('button');
      btn.id = 'test-disabled-glisse-btn';
      btn.className = 'ds-btn sm';
      btn.disabled = true;
      btn.textContent = '禁用按钮';
      document.querySelector('.ds-header-actions').appendChild(btn);
    });
    const disBox = await page.locator('#test-disabled-glisse-btn').boundingBox();
    await page.mouse.move(disBox.x + disBox.width / 2, disBox.y + disBox.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(70);
    const disabledTransform = await page.evaluate(() => window.getComputedStyle(document.getElementById('test-disabled-glisse-btn')).transform);
    assert.equal(disabledTransform, 'none', 'Disabled .ds-btn must never scale on :active');
    await page.mouse.up();
    await page.evaluate(() => document.getElementById('test-disabled-glisse-btn')?.remove());

    // 4. Async apply-cur shows data-loading="true" & 13px glass spinner while in-flight, then recovers cleanly
    const applyBtn = page.locator('.ds-btn[data-action="apply-cur"]');
    await applyBtn.click();
    await page.waitForFunction(() => document.querySelector('.ds-btn[data-action="apply-cur"]')?.getAttribute('data-loading') === 'true');

    const inFlightLoading = await page.evaluate(() => {
      const btn = document.querySelector('.ds-btn[data-action="apply-cur"]');
      const cs = window.getComputedStyle(btn);
      const spinnerCs = window.getComputedStyle(btn, '::before');
      return {
        dataLoading: btn.getAttribute('data-loading'),
        ariaBusy: btn.getAttribute('aria-busy'),
        pointerEvents: cs.pointerEvents,
        spinnerWidth: parseFloat(spinnerCs.width),
        spinnerHeight: parseFloat(spinnerCs.height),
      };
    });
    assert.equal(inFlightLoading.dataLoading, 'true', 'apply-cur must carry data-loading="true" during delayed async response');
    assert.equal(inFlightLoading.ariaBusy, 'true', 'apply-cur must carry aria-busy="true" while loading');
    assert.equal(inFlightLoading.pointerEvents, 'none', 'Loading button blocks duplicate clicks via pointer-events: none');
    assert.equal(inFlightLoading.spinnerWidth, 13, '::before glass spinner width must be 13px');
    assert.equal(inFlightLoading.spinnerHeight, 13, '::before glass spinner height must be 13px');

    assert.equal(typeof releaseApply, 'function', 'Deferred apply route handler should be pending');
    releaseApply();

    await page.waitForFunction(() => !document.querySelector('.ds-btn[data-action="apply-cur"]')?.hasAttribute('data-loading'));
    const recoveredBtn = await page.evaluate(() => {
      const btn = document.querySelector('.ds-btn[data-action="apply-cur"]');
      return {
        hasLoading: btn.hasAttribute('data-loading'),
        hasBusy: btn.hasAttribute('aria-busy'),
        hasLoadDoneFlash: btn.classList.contains('is-load-done'),
        pointerEvents: window.getComputedStyle(btn).pointerEvents,
      };
    });
    assert.equal(recoveredBtn.hasLoading, false, 'data-loading must clear once response finishes');
    assert.equal(recoveredBtn.hasBusy, false, 'aria-busy must clear once response finishes');
    assert.equal(recoveredBtn.hasLoadDoneFlash, true, 'Completion flash .is-load-done appears briefly on recovery');
    assert.notEqual(recoveredBtn.pointerEvents, 'none', 'Button interactivity is restored');

    assert.deepEqual(pageErrors, [], 'Zero page errors during Button interactions');
  } finally {
    await context.close();
  }
});

test('Glisse accessibility & motionTier="off": prefers-reduced-motion: reduce and motionTier: "off" skip elastic morph directly to final state', async () => {
  const html = readFileSync(resolve('src/studio-ui/dist/index.html'), 'utf8');
  const browser = await getSharedBrowser();

  // Case A: prefers-reduced-motion: reduce
  {
    const context = await browser.newContext({
      viewport: { width: 960, height: 840 },
      reducedMotion: 'reduce',
      serviceWorkers: 'block',
    });
    try {
      const page = await context.newPage();
      const stateRef = { current: createSyntheticStudioState('dark', 'standard') };
      await mountSyntheticStudioPage(page, html, stateRef);
      await page.goto('http://studio.glisse.test/');
      await page.waitForSelector('.ds-header-switch #ds-app-enabled-toggle');

      const trackBox = await page.locator('.ds-header-switch .ds-switch-track').boundingBox();
      await page.mouse.move(trackBox.x + trackBox.width / 2, trackBox.y + trackBox.height / 2);
      await page.mouse.down();
      await page.waitForTimeout(60);

      const reducedSwitch = await page.evaluate(() => {
        const track = document.querySelector('.ds-header-switch .ds-switch-track');
        const thumbCs = window.getComputedStyle(track, '::after');
        return {
          width: parseFloat(thumbCs.width),
          height: parseFloat(thumbCs.height),
          transitionDuration: thumbCs.transitionDuration,
        };
      });
      assert.equal(reducedSwitch.width, 14, 'prefers-reduced-motion skips 22px elastic droplet stretch');
      assert.equal(reducedSwitch.height, 14, 'prefers-reduced-motion keeps 14px thumb height');
      assert.ok(reducedSwitch.transitionDuration.split(',').every((d) => parseFloat(d) === 0), 'Zero transition duration under reduced-motion');
      await page.mouse.move(2, 2);
      await page.mouse.up();

      // SegmentedControl jumps immediately to target without .is-gliding
      const segSel = '.ds-seg-pill[aria-label="壁纸与主题库来源"]';
      await page.locator(`${segSel} .ds-seg-btn[data-studio-mode="dynamic"]`).click();
      const reducedSeg = await page.evaluate((sel) => {
        const pill = document.querySelector(sel);
        const ind = pill.querySelector(':scope > .ds-seg-indicator');
        const activeBtn = pill.querySelector('.ds-seg-btn.active');
        return {
          isGliding: ind.classList.contains('is-gliding'),
          indTransform: window.getComputedStyle(ind).transform,
          targetLeft: activeBtn.offsetLeft,
        };
      }, segSel);
      const pos = parseTransformScaleAndTranslate(reducedSeg.indTransform);
      assert.equal(reducedSeg.isGliding, false, 'prefers-reduced-motion skips .is-gliding');
      assert.ok(Math.abs(pos.tx - reducedSeg.targetLeft) <= 1.5, 'prefers-reduced-motion reaches final segment position immediately');
    } finally {
      await context.close();
    }
  }

  // Case B: motionTier: 'off' (with reducedMotion: 'no-preference')
  {
    const context = await browser.newContext({
      viewport: { width: 960, height: 840 },
      reducedMotion: 'no-preference',
      serviceWorkers: 'block',
    });
    try {
      const page = await context.newPage();
      const stateRef = { current: createSyntheticStudioState('dark', 'off') };
      await mountSyntheticStudioPage(page, html, stateRef);
      await page.goto('http://studio.glisse.test/');
      await page.waitForSelector('.ds-header-switch #ds-app-enabled-toggle');

      const motionOffAttr = await page.evaluate(() => document.documentElement.getAttribute('data-ds-motion-off'));
      assert.equal(motionOffAttr, '1', 'motionTier="off" must stamp data-ds-motion-off="1" on <html>');

      // Button drag > 3px under motionTier='off' must skip elastic stretch
      const applyBox = await page.locator('.ds-btn[data-action="apply-cur"]').boundingBox();
      assert.ok(applyBox);
      await page.mouse.move(applyBox.x + 12, applyBox.y + 10);
      await page.mouse.down();
      await page.mouse.move(applyBox.x + 32, applyBox.y + 12, { steps: 4 });
      const offStretch = await page.evaluate(() => document.querySelector('.ds-btn[data-action="apply-cur"]').classList.contains('is-lg-stretching'));
      assert.equal(offStretch, false, 'motionTier="off" skips .is-lg-stretching on button drag');
      await page.mouse.move(5, 5);
      await page.mouse.up();

      const trackBox = await page.locator('.ds-header-switch .ds-switch-track').boundingBox();
      await page.mouse.move(trackBox.x + trackBox.width / 2, trackBox.y + trackBox.height / 2);
      await page.mouse.down();
      await page.waitForTimeout(60);

      const offSwitch = await page.evaluate(() => {
        const track = document.querySelector('.ds-header-switch .ds-switch-track');
        const thumbCs = window.getComputedStyle(track, '::after');
        return {
          width: parseFloat(thumbCs.width),
          height: parseFloat(thumbCs.height),
          transitionDuration: thumbCs.transitionDuration,
        };
      });
      assert.equal(offSwitch.width, 14, 'motionTier="off" skips 22px elastic droplet stretch');
      assert.equal(offSwitch.height, 14, 'motionTier="off" keeps 14px thumb height');
      assert.ok(offSwitch.transitionDuration.split(',').every((d) => parseFloat(d) === 0), 'Zero transition duration under motionTier="off"');
      await page.mouse.up();

      // SegmentedControl jumps immediately to final state
      const segSel = '.ds-seg-pill[aria-label="壁纸与主题库来源"]';
      await page.locator(`${segSel} .ds-seg-btn[data-studio-mode="dynamic"]`).click();
      const offSeg = await page.evaluate((sel) => {
        const pill = document.querySelector(sel);
        const ind = pill.querySelector(':scope > .ds-seg-indicator');
        const activeBtn = pill.querySelector('.ds-seg-btn.active');
        return {
          isGliding: ind.classList.contains('is-gliding'),
          indTransform: window.getComputedStyle(ind).transform,
          targetLeft: activeBtn.offsetLeft,
        };
      }, segSel);
      const offPos = parseTransformScaleAndTranslate(offSeg.indTransform);
      assert.equal(offSeg.isGliding, false, 'motionTier="off" skips .is-gliding');
      assert.ok(Math.abs(offPos.tx - offSeg.targetLeft) <= 1.5, 'motionTier="off" reaches final segment position immediately');
    } finally {
      await context.close();
    }
  }
});
