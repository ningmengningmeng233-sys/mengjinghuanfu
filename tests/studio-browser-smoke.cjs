// Chromium smoke test. Run after build:ui in a checkout with Playwright available.
// node tests/studio-browser-smoke.cjs
// Optional env:
//   PLAYWRIGHT_PATH     path to playwright package (auto-falls back to local driver if unset)
//   CHROME_PATH         path to Chrome/Edge executable (auto-detected if unset)
//   SMOKE_SCREENSHOT_DIR directory to save 420x850 light/dark verification screenshots
// All HTTP routes use synthetic data. No daemon, accounts, plugin installs or real host writes.
const assert = require('node:assert/strict');
const { existsSync, mkdirSync, readFileSync } = require('node:fs');
const { join } = require('node:path');

const EXPECTED_SKIN_MODES = ['optical', 'wallpaper', 'hybrid', 'codex-minimal', 'rhine-lab', 'art-canvas'];

function loadPlaywright() {
  try {
    return require('playwright');
  } catch (_) {}

  const candidates = [];
  if (process.env.PLAYWRIGHT_PATH) candidates.push(process.env.PLAYWRIGHT_PATH);
  const localAppData = process.env.LOCALAPPDATA || '';
  const userProfile = process.env.USERPROFILE || '';
  const pyRoots = [];
  if (localAppData) {
    for (const ver of ['Python313', 'Python312', 'Python311', 'Python310']) {
      pyRoots.push(join(localAppData, 'Programs', 'Python', ver, 'Lib', 'site-packages', 'playwright', 'driver', 'package'));
    }
  }
  if (userProfile) {
    for (const ver of ['Python313', 'Python312', 'Python311']) {
      pyRoots.push(join(userProfile, 'AppData', 'Local', 'Programs', 'Python', ver, 'Lib', 'site-packages', 'playwright', 'driver', 'package'));
    }
  }
  candidates.push(...pyRoots);

  for (const p of candidates) {
    if (!p || !existsSync(p)) continue;
    try {
      return require(p);
    } catch (_) {}
  }
  throw new Error(
    'Playwright module not found. Install playwright or set PLAYWRIGHT_PATH to a local playwright driver package.',
  );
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

function createFreshState(themeMode = 'dark') {
  const apps = ['Antigravity', 'Codex', 'Cherry Studio'].map((name, i) => ({
    id: ['antigravity', 'codex', 'cherry'][i],
    name,
    installed: true,
    skinEnabled: true,
  }));
  return {
    apps,
    items: [
      {
        id: 'wall-demo-1',
        title: '雾岭晨曦',
        kind: 'image',
        source: 'local',
        thumbUrl: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e293b"/><stop offset="100%" stop-color="#334155"/></linearGradient></defs><rect width="320" height="200" fill="url(#g)"/></svg>'),
        mediaUrl: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e293b"/><stop offset="100%" stop-color="#334155"/></linearGradient></defs><rect width="320" height="200" fill="url(#g)"/></svg>'),
      },
    ],
    v5Store: {
      version: 5,
      global: {
        skinMode: 'wallpaper',
        themeMode,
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
      },
      apps: {},
    },
  };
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

async function main() {
  const { chromium } = loadPlaywright();
  const executablePath = detectBrowserExecutable();
  const html = readFileSync(join(__dirname, '../src/studio-ui/dist/index.html'), 'utf8');
  const screenshotDir = process.env.SMOKE_SCREENSHOT_DIR || '';
  if (screenshotDir) mkdirSync(screenshotDir, { recursive: true });

  const browser = await chromium.launch({ executablePath });
  const errors = [];

  try {
    const page = await browser.newPage({ reducedMotion: 'reduce', serviceWorkers: 'block' });
    page.setDefaultTimeout(6000);
    page.on('pageerror', (error) => errors.push(error.message));

    let state = createFreshState('light');
    const usage = {
      totalTokens: 1000,
      familyTotals: { gemini: 999, claude: 1 },
      stackedSeries: [{ label: '12/14', total: 1000, families: { gemini: 999, claude: 1 } }],
      sourceStats: {},
      recentRequests: [
        { date: '2026-12-14', model: 'gemini-2.5-pro', family: 'gemini', inTok: 600, cacheRead: 200, outTok: 200, speedTps: 68, totDur: 3.1, ttftSec: 0.7, genSec: 2.4, totalSec: 3.1, cacheHitPct: 25.0, contextPct: 12.0 },
      ],
      latencyWaterfall: {
        count: 1,
        avgTtftSec: 0.7,
        avgGenSec: 2.4,
        p95TotalSec: 3.1,
        maxTotalSec: 3.1,
        sessionCacheHitPct: 25.0,
        avgStepCacheHitPct: 25.0,
        highContextSteps: 0,
        steps: [
          { index: 1, cid: 'demo0001', model: 'gemini-2.5-pro', family: 'gemini', ttftSec: 0.7, genSec: 2.4, totalSec: 3.1, ttftBarPct: 22.6, genBarPct: 77.4, cacheHitPct: 25.0, contextPct: 12.0, highContext: false, speedTps: 68, outTok: 200, isSlow: false, hasErr: false },
        ],
      },
    };

    const routeControls = {
      configDelayMs: 0,
      failConfigStatus: 0,
      failNextConfigCount: 0,
      delayNextConfigMs: 0,
      yieldApplyForApp: '',
      requests: [],
    };

    function resetRouteControls() {
      routeControls.configDelayMs = 0;
      routeControls.failConfigStatus = 0;
      routeControls.failNextConfigCount = 0;
      routeControls.delayNextConfigMs = 0;
      routeControls.yieldApplyForApp = '';
      routeControls.requests = [];
    }

    await page.route('**/*', async (route) => {
      const req = route.request();
      const { pathname, origin } = new URL(req.url());
      if (origin !== 'http://studio.test') {
        errors.push('Unexpected external request: ' + req.url());
        return route.abort();
      }
      let reqBody = null;
      if (req.method() === 'POST') {
        try { reqBody = req.postDataJSON(); } catch {}
      }
      routeControls.requests.push({ method: req.method(), pathname, body: reqBody, ts: Date.now() });

      if (req.method() === 'GET') {
        if (pathname === '/') return route.fulfill({ contentType: 'text/html', body: html });
        if (pathname === '/preload.js') return route.fulfill({ contentType: 'text/javascript', body: '' });
        if (pathname.includes('/icon')) return route.fulfill({ status: 404 });
        if (pathname === '/api/state') return route.fulfill({ json: state });
        if (pathname === '/api/analytics/usage') return route.fulfill({ json: { usage } });
        if (pathname === '/api/art-scene/bundle.js') {
          const artBundlePath = join(__dirname, '../src/prism/art-scenes/dist/art-scene-bundle.js');
          const artJs = existsSync(artBundlePath) ? readFileSync(artBundlePath, 'utf8') : '/* mock art bundle */';
          return route.fulfill({ contentType: 'application/javascript', body: artJs });
        }
        if (pathname === '/api/art-scene/themes') return route.fulfill({ json: { ok: true, themesDir: 'C:\\mock\\themes', themes: [], errors: [] } });
        if (pathname === '/api/fonts') return route.fulfill({ json: { ok: true, fonts: [{ family: 'Inter', category: 'sans' }, { family: 'JetBrains Mono', category: 'mono' }] } });
        return route.fulfill({ json: { ok: true } });
      }

      if (req.method() === 'POST') {
        let body = {};
        try { body = req.postDataJSON() || {}; } catch (_) {}

        const cfgMatch = pathname.match(/^\/api\/apps\/([^/]+)\/config$/);
        if (cfgMatch) {
          const appId = decodeURIComponent(cfgMatch[1]);
          if (routeControls.delayNextConfigMs > 0) {
            const d = routeControls.delayNextConfigMs;
            routeControls.delayNextConfigMs = 0;
            await new Promise((r) => setTimeout(r, d));
          } else if (routeControls.configDelayMs > 0) {
            await new Promise((r) => setTimeout(r, routeControls.configDelayMs));
          }
          if (routeControls.failNextConfigCount > 0) {
            routeControls.failNextConfigCount -= 1;
            return route.fulfill({
              status: 500,
              json: { ok: false, error: '模拟瞬时磁盘锁 EPERM' },
            });
          }
          if (routeControls.failConfigStatus) {
            return route.fulfill({
              status: routeControls.failConfigStatus,
              json: { ok: false, error: '模拟保存失败 ' + routeControls.failConfigStatus },
            });
          }
          const prev = state.v5Store.apps[appId] || { skinEnabled: true, inheritGlobal: true, overrides: {} };
          let nextInherit = prev.inheritGlobal;
          if (typeof body.inheritGlobal === 'boolean') nextInherit = body.inheritGlobal;
          else if (Object.keys(body).some((k) => !['skinEnabled', 'inheritGlobal', 'clearOverrides', 'restoreSavedOverrides'].includes(k))) nextInherit = false;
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
          if (routeControls.yieldApplyForApp === appId) {
            return route.fulfill({ json: { ok: true, yielded: true, reason: 'coexist-yield' } });
          }
          return route.fulfill({ json: { ok: true, applied: true, appId } });
        }

        if (pathname === '/api/v5/config') {
          if (body.global) {
            state.v5Store.global = deepMerge(state.v5Store.global, body.global);
          }
          return route.fulfill({ json: { ok: true, v5Store: state.v5Store } });
        }

        return route.fulfill({ json: { ok: true } });
      }

      errors.push('Unexpected method: ' + req.method() + ' ' + pathname);
      return route.abort();
    });

    const $ = (selector) => page.locator(selector);
    const frame = () => page.evaluate(() => new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve(true)))));

    async function checkSearch(selector) {
      const result = await $(selector).evaluate((el) => {
        el.focus();
        el.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
        el.value = 'mo';
        el.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }));
        if (!el.isConnected) return false;
        el.value = '墨';
        el.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: '墨' }));
        return document.activeElement.id === el.id && document.activeElement.value === '墨';
      });
      assert.ok(result, 'IME was interrupted in ' + selector);
      await $(selector).fill('');
    }

    async function checkLayout(label) {
      await frame();
      const overflow = await page.evaluate(() =>
        Array.from(document.querySelectorAll('.ds-shell,.ds-body,.ds-main,.ds-header,.ds-mode-grid,.ds-stage-wrap,.ds-micro-grid,.ds-scheme-dots,.ds-rhine-panel,.ds-rhine-id-grid'))
          .filter((el) => el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 2)
          .map((el) => `${el.className}(${el.scrollWidth}>${el.clientWidth})`));
      assert.deepEqual(overflow, [], `Horizontal overflow detected (${label}): ${overflow.join(', ')}`);
      const badPills = await page.evaluate(() => {
        const body = document.querySelector('.ds-body');
        const bodyRect = body ? body.getBoundingClientRect() : null;
        const out = [];
        for (const el of document.querySelectorAll('.ds-scheme-dot-btn, .ds-chip')) {
          const r = el.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) continue;
          const clipped = bodyRect && r.right > bodyRect.right + 2;
          if (r.height > 44 || clipped || el.scrollWidth > el.clientWidth + 2) {
            out.push(`${(el.textContent || '').trim()}(${Math.round(r.width)}x${Math.round(r.height)})`);
          }
        }
        return out;
      });
      assert.deepEqual(badPills, [], `Crushed or clipped pill detected (${label}): ${badPills.join(', ')}`);
    }

    async function verifyAdvancedDrawerAndSliders(label) {
      const drawer = $('.prism-adv-drawer');
      if (!(await drawer.evaluate((el) => el.open))) {
        await $('.prism-adv-drawer > summary').click();
      }
      await page.waitForSelector('.prism-adv-drawer .ds-adv-body[data-adv-hydrated="1"]', { state: 'attached' });
      const labels = await $('[data-lg-range][aria-label]').evaluateAll((els) =>
        els.map((el) => (el.getAttribute('aria-label') || '').trim()));
      assert.equal(labels.length, 6, `Expected 6 [data-lg-range][aria-label] sliders (${label}), got ${labels.length}`);
      for (const lbl of labels) {
        assert.ok(lbl.length > 0, `Slider aria-label must be non-empty (${label})`);
      }
      await checkLayout(label + ' adv-drawer');
    }

    async function verifyNarrowRhineFlow(width, mode) {
      const tag = `${width}x850 ${mode}`;
      await $('[data-skin-mode="rhine-lab"]').click();
      await $('#ds-rhine-panel').waitFor({ state: 'visible' });
      await checkLayout(tag + ' rhine-panel');

      // 1. Edit identity with Chinese IME (compositionstart -> input -> compositionend)
      const idInput = $('[data-rhine-input="identity"]');
      const imeOk = await idInput.evaluate((el) => {
        el.focus();
        el.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
        el.value = 'laiyin';
        el.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }));
        if (!el.isConnected || document.activeElement !== el) return false;
        el.value = '莱茵生命总控';
        el.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: false }));
        el.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: '莱茵生命总控' }));
        return el.isConnected && document.activeElement === el && el.value === '莱茵生命总控';
      });
      assert.ok(imeOk, `Rhine identity IME failed (${tag})`);

      // 2. Press Tab -> focus MUST land on identityId input (never drop to BODY)
      await page.keyboard.press('Tab');
      const focusedAfterTab = await page.evaluate(() => ({
        tag: document.activeElement ? document.activeElement.tagName : '',
        rhineField: document.activeElement ? document.activeElement.getAttribute('data-rhine-input') : null,
      }));
      assert.equal(focusedAfterTab.rhineField, 'identityId', `Tab must move focus to identityId (${tag}), got ${JSON.stringify(focusedAfterTab)}`);

      // 3. Edit identityId directly and click "舞台试播" without prior blur -> MUST trigger on FIRST click inline inside #ds-stage-wrap
      await $('[data-rhine-input="identityId"]').fill('0742');
      const runBtn = $('[data-rhine-preview="run"]');
      await runBtn.click();
      const inlineSplash = $('#ds-stage-wrap #ds-rhine-splash.is-inline');
      await inlineSplash.waitFor({ state: 'visible' });
      const inlineText = await inlineSplash.textContent();
      assert.ok(inlineText && inlineText.includes('莱茵生命总控'), `Inline splash must render edited identity (${tag})`);

      // Capture 420x850 light screenshot with Rhine Lab inline preview visible
      if (screenshotDir && width === 420 && mode === 'light') {
        await $('#ds-stage-wrap').scrollIntoViewIfNeeded();
        await frame();
        await page.screenshot({ path: join(screenshotDir, 'narrow-420-light-rhine-preview.png'), fullPage: false });
      }

      // Close inline splash with Esc -> focus returns to run button
      await page.keyboard.press('Escape');
      await inlineSplash.waitFor({ state: 'detached' });
      const focusAfterInlineEsc = await page.evaluate(() =>
        document.activeElement ? document.activeElement.getAttribute('data-rhine-preview') : null);
      assert.equal(focusAfterInlineEsc, 'run', `Esc must return focus to inline preview trigger (${tag})`);

      // 4. Click "放大全屏" -> fullscreen splash mounts on body -> Esc closes and returns focus to fullscreen trigger
      const fsBtn = $('[data-rhine-preview="fullscreen"]');
      await fsBtn.click();
      const fsSplash = $('body > #ds-rhine-splash:not(.is-inline)');
      await fsSplash.waitFor({ state: 'visible' });
      await page.keyboard.press('Escape');
      await fsSplash.waitFor({ state: 'detached' });
      const focusAfterFsEsc = await page.evaluate(() =>
        document.activeElement ? document.activeElement.getAttribute('data-rhine-preview') : null);
      assert.equal(focusAfterFsEsc, 'fullscreen', `Esc must return focus to fullscreen trigger (${tag})`);
    }

    // Matrix: original 4 viewports + new 420/520/680 x 850 (both light and dark)
    const viewports = [
      [320, 900, 'light', false],
      [720, 900, 'dark', false],
      [1040, 900, 'light', false],
      [1390, 900, 'dark', false],
      [420, 850, 'light', true],
      [420, 850, 'dark', true],
      [520, 850, 'light', true],
      [520, 850, 'dark', true],
      [680, 850, 'light', true],
      [680, 850, 'dark', true],
    ];

    for (const [width, height, mode, isNarrowBand] of viewports) {
      const label = `${width}x${height} ${mode}`;
      resetRouteControls();
      state = createFreshState(mode);
      await page.setViewportSize({ width, height });
      await page.goto('http://studio.test/');
      await $('.ds-body').waitFor();
      await checkLayout(label + ' initial');

      assert.equal(await $('html').getAttribute('data-prism-theme'), mode);

      // Exact 5 skin modes assertion
      const modeIds = await $('[data-skin-mode]').evaluateAll((els) =>
        els.map((el) => el.getAttribute('data-skin-mode')));
      assert.deepEqual(modeIds, EXPECTED_SKIN_MODES, `Skin modes mismatch (${label})`);
      assert.equal(await $('[data-module-toggle][aria-label]').count(), 12);

      await $('.ds-modules-details summary').click();
      await $('.ds-modules-grid').waitFor();
      await checkLayout(label + ' modules-open');
      await $('.ds-modules-details summary').click();

      await $('#ds-peek-raw-btn').focus();
      await page.keyboard.down('Space');
      assert.equal(await $('#ds-stage-wrap.peek-raw').count(), 1);
      await page.keyboard.up('Space');
      assert.equal(await $('#ds-stage-wrap.peek-raw').count(), 0);

      // Real slider drag (pointerdown -> input -> pointerup + change) -> must update preview & commit only once
      const beforeSliderReqs = routeControls.requests.filter((r) => r.method === 'POST' && r.pathname.endsWith('/config')).length;
      const blurSlider = $('[data-slider="glassBlur"]');
      await blurSlider.scrollIntoViewIfNeeded();
      const sliderBox = await blurSlider.boundingBox();
      assert.ok(sliderBox, `glassBlur slider boundingBox missing (${label})`);
      await page.mouse.move(sliderBox.x + sliderBox.width * 0.25, sliderBox.y + sliderBox.height / 2);
      await page.mouse.down();
      await page.mouse.move(sliderBox.x + sliderBox.width * 0.71, sliderBox.y + sliderBox.height / 2, { steps: 5 });
      await page.mouse.up();
      await frame();
      const draggedVal = await blurSlider.evaluate((el) => Number(el.value));
      const blurText = await $('#ds-mock-blur').textContent();
      assert.equal(blurText, `${draggedVal}px`, `Slider drag preview must exactly match input.value (${label})`);
      assert.notEqual(draggedVal, 8, `Slider drag must change blur value (${label})`);
      await page.waitForFunction(() => {
        const pill = document.getElementById('ds-save-status-pill');
        return pill && (pill.textContent === '已生效' || pill.textContent === '已保存');
      });
      const configPostsAfterDrag = routeControls.requests.filter((r) => r.method === 'POST' && r.pathname.endsWith('/config'));
      assert.equal(configPostsAfterDrag.length - beforeSliderReqs, 1, `Slider drag must submit exactly once without duplicate POST (${label})`);
      assert.equal(
        Number(configPostsAfterDrag[configPostsAfterDrag.length - 1]?.body?.glassBlur),
        draggedVal,
        `Slider POST payload glassBlur must match input.value & preview (${label})`,
      );

      // Deterministic exact 17px input assertion (restores original fixed-value precision)
      await blurSlider.evaluate((el) => {
        el.value = '17';
        el.dispatchEvent(new Event('input', { bubbles: true }));
      });
      await frame();
      assert.equal(await $('#ds-mock-blur').textContent(), '17px', `Deterministic 17px blur preview mismatch (${label})`);

      // Advanced drawer lazy hydration + 6 accessible sliders
      await verifyAdvancedDrawerAndSliders(label);

      // Capture 420x850 dark screenshot with advanced drawer expanded & grouped
      if (screenshotDir && width === 420 && mode === 'dark') {
        await $('.prism-adv-drawer').scrollIntoViewIfNeeded();
        await frame();
        await page.screenshot({ path: join(screenshotDir, 'narrow-420-dark-adv-drawer.png'), fullPage: false });
      }

      // Close drawer before narrow Rhine tests so stage & Rhine panel sit cleanly in viewport
      if (isNarrowBand) {
        await $('.prism-adv-drawer > summary').click();
        await verifyNarrowRhineFlow(width, mode);
        await $('[data-skin-mode="wallpaper"]').click();
      }

      await checkSearch('#ds-search');
      await $('[data-app-id="codex"]').click();
      assert.equal(await $('[data-app-id][aria-pressed="true"]').count(), 1);
      assert.equal(await $('[data-app-id="codex"]').getAttribute('aria-pressed'), 'true');

      await $('[data-tab="micro"]').click();
      await checkLayout(label + ' micro');
      assert.equal(await $('[data-live-micro-id]').count(), 89);
      assert.equal(await $('[data-micro-slot]').count(), 10);

      if (width === 1390) {
        const stages = $('[data-live-micro-id]');
        const initial = await $('[data-live-micro-id] > :not(.ds-micro-placeholder)').count();
        assert(initial < 89, 'Workshop eagerly mounted the full catalog');
        await stages.first().scrollIntoViewIfNeeded();
        await stages.first().locator(':scope > :not(.ds-micro-placeholder)').first().waitFor({ state: 'attached' });
        const first = await stages.first().evaluateHandle((el) => el.querySelector(':scope > :not(.ds-micro-placeholder)'));
        const view = $('.ds-body');
        const step = await view.evaluate((el) => Math.floor(el.clientHeight * 0.65));
        const scrollH = await view.evaluate((el) => el.scrollHeight);
        for (let y = 0; y < scrollH + step; y += step) {
          await view.evaluate((el, yy) => { el.scrollTop = yy; }, y);
          await frame();
        }
        await page.waitForFunction(
          () => [...document.querySelectorAll('[data-live-micro-id]')].every((el) => el.querySelector(':scope > :not(.ds-micro-placeholder)')),
          undefined,
          { timeout: 10000 },
        );
        await stages.first().scrollIntoViewIfNeeded();
        await frame();
        assert(await stages.first().evaluate((el, prev) => el.querySelector(':scope > :not(.ds-micro-placeholder)') === prev, first));
        await first.dispose();
        console.log('Initial preview elements:', initial, 'Mounted after scrolling: 89/89');
      }

      await checkSearch('#ds-micro-search');
      await $('[data-tab="analytics"]').click();
      await $('.ds-chart-seg.claude').waitFor({ state: 'attached' });
      assert.equal(await $('.ds-chart-seg.claude').evaluate((el) => el.style.height), '0.1%');
      await checkSearch('#ds-req-search');
      await checkLayout(label + ' analytics');
      await $('[data-tab="apps"]').click();
      await checkLayout(label + ' apps');
      console.log(label, 'OK');
    }

    // === Dedicated Edge-Case, Race Condition & Single-Click Deduplication Verification (520x850) ===
    resetRouteControls();
    state = createFreshState('dark');
    await page.setViewportSize({ width: 520, height: 850 });
    await page.goto('http://studio.test/');
    await $('.ds-body').waitFor();

    // Case A: Single click submits once (no duplicate POST)
    const beforeClickCfg = routeControls.requests.filter((r) => r.method === 'POST' && r.pathname === '/api/apps/antigravity/config').length;
    await $('[data-skin-mode="rhine-lab"]').click();
    await $('#ds-rhine-panel').waitFor({ state: 'visible' });
    await page.waitForFunction(() => {
      const t = document.getElementById('ds-toast');
      return t && t.textContent.includes('Antigravity');
    });
    const afterClickCfg = routeControls.requests.filter((r) => r.method === 'POST' && r.pathname === '/api/apps/antigravity/config').length;
    assert.equal(afterClickCfg - beforeClickCfg, 1, 'Single mode click must send exactly 1 /config POST');

    // Case B: 360ms delayed response while switching to another app -> toast MUST NOT misreport the new app name
    routeControls.configDelayMs = 360;
    const delayedCfgDone = page.waitForResponse((res) =>
      res.request().method() === 'POST' && new URL(res.url()).pathname === '/api/apps/antigravity/config');
    const delayedApplyDone = page.waitForResponse((res) =>
      res.request().method() === 'POST' && new URL(res.url()).pathname === '/api/apps/antigravity/apply');
    await $('[data-rhine-prop="accent"][data-rhine-val="life"]').click();
    await $('[data-app-id="codex"]').click();
    assert.equal(await $('[data-app-id="codex"]').getAttribute('aria-pressed'), 'true');
    await delayedCfgDone;
    await delayedApplyDone;
    await frame();
    const raceToast = (await $('#ds-toast').textContent()) || '';
    assert.ok(raceToast.includes('Antigravity'), `Delayed toast must name Antigravity, got: ${raceToast}`);
    assert.ok(!raceToast.includes('Codex'), `Delayed toast must NOT misreport switched app Codex, got: ${raceToast}`);
    routeControls.configDelayMs = 0;

    // Switch back to Antigravity for Case C & D
    await $('[data-app-id="antigravity"]').click();
    await $('#ds-rhine-panel').waitFor({ state: 'visible' });
    assert.equal(await $('[data-rhine-prop="accent"][data-rhine-val="life"]').getAttribute('aria-pressed'), 'true');

    // Case C: Simulated HTTP 500 save failure -> visual active state MUST roll back & toast reports failure
    routeControls.failConfigStatus = 500;
    const failCfgDone = page.waitForResponse((res) =>
      res.request().method() === 'POST' && new URL(res.url()).pathname === '/api/apps/antigravity/config' && res.status() === 500);
    await $('[data-rhine-prop="accent"][data-rhine-val="ocean"]').click();
    await failCfgDone;
    await page.waitForFunction(() => {
      const t = document.getElementById('ds-toast');
      return t && /保存失败/.test(t.textContent || '');
    });
    const failToast = (await $('#ds-toast').textContent()) || '';
    assert.match(failToast, /保存失败/, `500 failure must show failure toast, got: ${failToast}`);
    await page.waitForFunction(() => {
      const lifeBtn = document.querySelector('[data-rhine-prop="accent"][data-rhine-val="life"]');
      const oceanBtn = document.querySelector('[data-rhine-prop="accent"][data-rhine-val="ocean"]');
      return lifeBtn && oceanBtn && lifeBtn.getAttribute('aria-pressed') === 'true' && oceanBtn.getAttribute('aria-pressed') === 'false';
    });
    assert.equal(await $('[data-rhine-prop="accent"][data-rhine-val="ocean"]').evaluate((el) => el.classList.contains('active')), false);
    assert.equal(await $('[data-rhine-prop="accent"][data-rhine-val="life"]').evaluate((el) => el.classList.contains('active')), true);
    routeControls.failConfigStatus = 0;

    // Case D: Simulated coexist-yield return -> toast MUST say "已保存。Antigravity 正由其他换肤插件管理" (NOT 已生效)
    routeControls.yieldApplyForApp = 'antigravity';
    const yieldApplyDone = page.waitForResponse((res) =>
      res.request().method() === 'POST' && new URL(res.url()).pathname === '/api/apps/antigravity/apply');
    await $('[data-rhine-prop="accent"][data-rhine-val="crimson"]').click();
    await yieldApplyDone;
    await page.waitForFunction(() => {
      const t = document.getElementById('ds-toast');
      return t && (t.textContent || '').includes('正由其他换肤插件管理');
    });
    const yieldToast = (await $('#ds-toast').textContent()) || '';
    assert.equal(yieldToast, '已保存。Antigravity 正由其他换肤插件管理', `coexist-yield toast mismatch: ${yieldToast}`);
    assert.ok(!yieldToast.includes('已生效') && !yieldToast.includes('已应用'), `coexist-yield must not claim applied: ${yieldToast}`);
    routeControls.yieldApplyForApp = '';

    // Case E (Major-1 regression): Rhine draft clears after commit & follow-global; scope strip updates live
    resetRouteControls();
    state = createFreshState('light');
    state.v5Store.global.skinMode = 'rhine-lab';
    state.v5Store.global.colorScheme = 'rhine-warm';
    state.v5Store.global.rhine.enabled = true;
    await page.goto('http://studio.test/');
    await $('#ds-rhine-panel').waitFor({ state: 'visible' });
    const idCommitDone = page.waitForResponse((res) =>
      res.request().method() === 'POST' && new URL(res.url()).pathname === '/api/apps/antigravity/config');
    await $('[data-rhine-input="identity"]').fill('TEMP-LAB');
    await page.keyboard.press('Tab');
    await idCommitDone;
    await page.waitForFunction(() => {
      const s = document.getElementById('ds-scope-strip');
      return s && (s.textContent || '').includes('独立外观方案');
    });
    const followDone = page.waitForResponse((res) =>
      res.request().method() === 'POST' && new URL(res.url()).pathname === '/api/apps/antigravity/config');
    await $('[data-action="follow-global"]').click();
    await followDone;
    await $('#ds-rhine-panel').waitFor({ state: 'visible' });
    assert.equal(await $('[data-rhine-input="identity"]').inputValue(), 'RHINE LAB', 'follow-global must clear stale Rhine draft and show global identity');
    await $('[data-rhine-preview="run"]').click();
    const followSplash = $('#ds-stage-wrap #ds-rhine-splash.is-inline');
    await followSplash.waitFor({ state: 'visible' });
    const followSplashText = (await followSplash.textContent()) || '';
    assert.ok(followSplashText.includes('RHINE LAB') && !followSplashText.includes('TEMP-LAB'), `Preview after follow-global must use global identity, got: ${followSplashText}`);
    await page.keyboard.press('Escape');
    await followSplash.waitFor({ state: 'detached' });

    // Case F (Major-2 regression): First save fails (500) while second edit is queued -> re-merged & saved without silent loss
    resetRouteControls();
    state = createFreshState('light');
    await page.goto('http://studio.test/');
    await $('.ds-body').waitFor();
    const schemeBtn = $('[data-scheme]:not(.active)').first();
    const schemeId = await schemeBtn.getAttribute('data-scheme');
    const filterBtn = $('[data-filter-preset]:not(.active)').first();
    const filterId = await filterBtn.getAttribute('data-filter-preset');
    routeControls.delayNextConfigMs = 300;
    routeControls.failNextConfigCount = 1;
    const firstFailed = page.waitForResponse((res) =>
      res.request().method() === 'POST' && new URL(res.url()).pathname === '/api/apps/antigravity/config' && res.status() === 500);
    const retrySucceeded = page.waitForResponse((res) =>
      res.request().method() === 'POST' && new URL(res.url()).pathname === '/api/apps/antigravity/config' && res.status() === 200);
    await schemeBtn.click();
    await page.waitForTimeout(120);
    await filterBtn.click();
    await firstFailed;
    await retrySucceeded;
    await frame();
    assert.equal(state.v5Store.apps.antigravity.overrides.colorScheme, schemeId, 'Failed first edit must be merged into queued retry instead of silently dropped');
    assert.equal(state.v5Store.apps.antigravity.overrides.filterPreset, filterId, 'Second queued edit must also be persisted');
    assert.equal(await $(`[data-scheme="${schemeId}"]`).first().evaluate((el) => el.classList.contains('active')), true);
    assert.equal(await $(`[data-filter-preset="${filterId}"]`).first().evaluate((el) => el.classList.contains('active')), true);

    console.log('Edge cases (single-click dedup, 360ms race, 500 rollback, coexist-yield, stale-draft clear, interleave-500 retry) OK');
    assert.deepEqual(errors, [], 'Unexpected browser errors: ' + errors.join(' | '));
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
