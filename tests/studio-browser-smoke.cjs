// Optional Chromium smoke test. Run after build:ui in a checkout with Playwright available.
// node tests/studio-browser-smoke.cjs  (CHROME_PATH may point to Chrome or Edge)
// All HTTP routes use synthetic data. No daemon, accounts, plugin installs or writes.
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { chromium } = require('playwright');

async function main() {
  const html = readFileSync(join(__dirname, '../src/studio-ui/dist/index.html'), 'utf8');
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
  const errors = [];
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce', serviceWorkers: 'block' });
    page.setDefaultTimeout(5000);
    page.on('pageerror', (error) => errors.push(error.message));
    const apps = ['Antigravity', 'Codex', 'Cherry Studio'].map((name, i) => ({
      id: ['antigravity', 'codex', 'cherry'][i], name, installed: true, skinEnabled: true,
    }));
    const state = { apps, items: [], v5Store: { global: { skinMode: 'wallpaper' }, apps: {} } };
    const usage = {
      totalTokens: 1000,
      familyTotals: { gemini: 999, claude: 1 },
      stackedSeries: [{ label: '12/14', total: 1000, families: { gemini: 999, claude: 1 } }],
      sourceStats: {},
    };
    await page.route('**/*', (route) => {
      const { pathname, origin } = new URL(route.request().url());
      if (origin !== 'http://studio.test' || route.request().method() !== 'GET') {
        errors.push('Unexpected request: ' + pathname);
        return route.abort();
      }
      if (pathname === '/') return route.fulfill({ contentType: 'text/html', body: html });
      if (pathname === '/preload.js') return route.fulfill({ contentType: 'text/javascript', body: '' });
      if (pathname.includes('/icon')) return route.fulfill({ status: 404 });
      if (pathname === '/api/state') return route.fulfill({ json: state });
      if (pathname === '/api/analytics/usage') return route.fulfill({ json: { usage } });
      return route.fulfill({ json: { ok: true } });
    });
    const $ = (selector) => page.locator(selector);
    const frame = () => page.evaluate(() => new Promise(resolve =>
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
    async function checkLayout() {
      await frame();
      const overflow = await page.evaluate(() =>
        Array.from(document.querySelectorAll('.ds-shell,.ds-body,.ds-main,.ds-header,.ds-mode-grid,.ds-stage-wrap,.ds-micro-grid,.ds-scheme-dots'))
          .filter(el => el.scrollWidth > el.clientWidth + 2)
          .map(el => el.className));
      assert.deepEqual(overflow, []);
    }
    for (const [width, mode] of [[320, 'light'], [720, 'dark'], [1040, 'light'], [1390, 'dark']]) {
      state.v5Store.global.themeMode = mode;
      await page.setViewportSize({ width, height: 900 });
      await page.goto('http://studio.test/');
      await $('.ds-body').waitFor();
      await checkLayout();
      assert.equal(await $('html').getAttribute('data-prism-theme'), mode);
      assert.equal(await $('[data-skin-mode]').count(), 4);
      assert.equal(await $('[data-module-toggle][aria-label]').count(), 12);
      await $('.ds-modules-details summary').click();
      await $('.ds-modules-grid').waitFor();
      await checkLayout();
      await $('.ds-modules-details summary').click();
      await $('#ds-peek-raw-btn').focus();
      await page.keyboard.down('Space');
      assert.equal(await $('#ds-stage-wrap.peek-raw').count(), 1);
      await page.keyboard.up('Space');
      assert.equal(await $('#ds-stage-wrap.peek-raw').count(), 0);
      await $('[data-slider="glassBlur"]').evaluate(el => {
        el.value = 17;
        el.dispatchEvent(new Event('input', { bubbles: true }));
      });
      await frame();
      assert.equal(await $('#ds-mock-blur').textContent(), '17px');
      await $('.prism-adv-drawer summary').click();
      assert.equal(await $('[data-lg-range][aria-label]').count(), 6);
      await checkLayout();
      await checkSearch('#ds-search');
      await $('[data-app-id="codex"]').click();
      assert.equal(await $('[data-app-id][aria-pressed="true"]').count(), 1);
      assert.equal(await $('[data-app-id="codex"]').getAttribute('aria-pressed'), 'true');
      await $('[data-tab="micro"]').click();
      await checkLayout();
      assert.equal(await $('[data-live-micro-id]').count(), 89);
      assert.equal(await $('[data-micro-slot]').count(), 10);
      if (width === 1390) {
        const stages = $('[data-live-micro-id]');
        const initial = await $('[data-live-micro-id] > :not(.ds-micro-placeholder)').count();
        assert(initial < 89, 'Workshop eagerly mounted the full catalog');
        await stages.first().scrollIntoViewIfNeeded();
        await stages.first().locator(':scope > :not(.ds-micro-placeholder)').first().waitFor({ state: 'attached' });
        const first = await stages.first().evaluateHandle(el => el.querySelector(':scope > :not(.ds-micro-placeholder)'));
        const view = $('.ds-body');
        const step = await view.evaluate(el => Math.floor(el.clientHeight * 0.65));
        const height = await view.evaluate(el => el.scrollHeight);
        for (let y = 0; y < height + step; y += step) {
          await view.evaluate((el, y) => { el.scrollTop = y; }, y);
          await frame();
        }
        await page.waitForFunction(
          () => [...document.querySelectorAll('[data-live-micro-id]')].every(el => el.querySelector(':scope > :not(.ds-micro-placeholder)')),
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
      assert.equal(await $('.ds-chart-seg.claude').evaluate(el => el.style.height), '0.1%');
      await checkSearch('#ds-req-search');
      await checkLayout();
      await $('[data-tab="apps"]').click();
      await checkLayout();
      console.log(width, mode, 'OK');
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
