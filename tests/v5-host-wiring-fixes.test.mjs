import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

import { getHostSkinScript } from '../src/prism/host/index.mjs';
import { compileDshMicroFragment } from '../src/prism/micro/dsh-micro-compiler.mjs';
import { PLUGIN_FILES, buildPluginFiles, resolveDshDataDir, resolveDefaultDshPluginsDir } from '../src/channels/dsh-plugin.mjs';
import * as dshMain from '../src/channels/dsh-plugin/lib/main.js';
import { collectAppsStatus } from '../src/core/apps-status.mjs';
import { resolveAntigravityConfigDirs } from '../src/core/conflicts.mjs';
import { resolveDefaultAntigravityConversationsDir } from '../src/analytics/usage-aggregator.mjs';
import { resolveDeployTargets } from '../scripts/deploy-local.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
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

test('Antigravity adapter recognizes both Antigravity.exe and Antigravity Lab.exe without personal paths', () => {
  const raw = readFileSync(join(ROOT, 'src', 'adapters', 'antigravity', 'adapter.json'), 'utf8');
  assert.ok(!/Janson|F:\\\\AI/i.test(raw), 'adapter.json must never contain hardcoded personal paths');
  const adapter = JSON.parse(raw);
  assert.ok(adapter.discover.exeNames.includes('Antigravity.exe'));
  assert.ok(adapter.discover.exeNames.includes('Antigravity Lab.exe'));
  assert.ok(adapter.discover.candidates.some((c) => c.includes('Antigravity Lab.exe')));
});

test('Host Micro-Interaction Runtime (host-micro-runtime.js) is bundled in getHostSkinScript and passes privacy & vm audits', () => {
  const src = readFileSync(join(ROOT, 'src', 'prism', 'micro', 'host-micro-runtime.js'), 'utf8');
  assert.doesNotThrow(() => new vm.Script(src, { filename: 'host-micro-runtime.js' }));
  assert.ok(!/https?:\/\/(?!127\.0\.0\.1|localhost)/i.test(src), 'zero external URLs');
  assert.ok(!/document\.cookie|localStorage|sessionStorage|fetch\s*\(|XMLHttpRequest|WebSocket/i.test(src), 'zero storage or network APIs');
  assert.ok(!/transition\s*:\s*all\b/i.test(src), 'zero transition: all');

  const hostBundle = getHostSkinScript({
    includeOptical: false,
    includeArtScene: false,
    includeChannels: false,
    includeAutoRefraction: false,
    includeLiquidGlassSvg: false,
    includeObservability: true,
  });
  assert.ok(hostBundle.includes('m6-host-micro-runtime'), 'getHostSkinScript must include m6-host-micro-runtime');
  assert.ok(hostBundle.includes('__dreamSkinMicro'), 'host bundle must expose window.__dreamSkinMicro');
});

test('DSH compiled active-micro.js renders animated CSS micro-widgets (.ds-mw-glyph) & ripple and passes privacy audit', () => {
  const js = compileDshMicroFragment({
    global: {
      motionTier: 'ultra',
      modules: { microMotion: true },
      microInteractions: {
        enabled: true,
        activeWidgets: ['um-orbit-ring', 'um-wave-bars'],
        widgetPrefs: { size: 'md', speed: 1.2, color: '#669df6' },
      },
    },
  });
  assert.doesNotThrow(() => new vm.Script(js, { filename: 'dsh-active-micro.js' }));
  assert.ok(!/https?:\/\/(?!127\.0\.0\.1|localhost)/i.test(js), 'zero external URLs');
  assert.ok(!/document\.cookie|localStorage|sessionStorage|fetch\s*\(|XMLHttpRequest|WebSocket/i.test(js), 'zero storage or network');
  assert.ok(!/transition\s*:\s*all\b/i.test(js), 'zero transition: all');
  assert.ok(js.includes('ds-mw-glyph'), 'DSH widget dock must render animated CSS micro-widget glyphs');
  assert.ok(js.includes('ds-micro-ripple'), 'DSH micro runtime must include elastic click ripple');
});

test('DSH native plugin bundles ch27-context-autopilot.js and exposes /dsh-plugin-dreamskin/autopilot.js route', () => {
  assert.ok(PLUGIN_FILES.includes('lib/ch27-context-autopilot.js'));
  assert.equal(dshMain.API_AUTOPILOT_PATH, '/dsh-plugin-dreamskin/autopilot.js');
  const files = buildPluginFiles('5.0.0');
  assert.ok(files['lib/ch27-context-autopilot.js'].includes('__PRISM_CH27_CONTEXT_AUTOPILOT__'));
  assert.ok(files['lib/client.js'].includes('/dsh-plugin-dreamskin/autopilot.js'));
});

test('Real Chromium: Host Micro-Interaction Runtime & DSH ch27 Context Autopilot mount, react to Diff/click, and tear down with zero leaks', async (t) => {
  const { pw, executablePath } = loadPlaywrightAndChrome();
  if (!pw) {
    t.skip('Playwright not available');
    return;
  }
  const files = buildPluginFiles('5.0.0');
  const hostScript = getHostSkinScript({
    includeOptical: false,
    includeArtScene: false,
    includeChannels: false,
    includeAutoRefraction: false,
    includeLiquidGlassSvg: false,
    includeObservability: true,
  });

  const browser = await pw.chromium.launch({ executablePath });
  try {
    // Part A: Antigravity/CDP Host Micro-Interaction Runtime real DOM test
    const page1 = await browser.newPage({ serviceWorkers: 'block' });
    await page1.setContent('<!doctype html><html><head></head><body><div data-composer-card><textarea id="inp"></textarea><button id="btn">Send</button></div></body></html>');
    const microRes = await page1.evaluate((scriptSrc) => {
      new Function(scriptSrc)();
      window.__agyPrism.applyPayload({
        skinEnabled: true,
        config: {
          skinMode: 'wallpaper',
          motionTier: 'ultra',
          modules: { microMotion: true },
          microInteractions: {
            enabled: true,
            activeWidgets: ['um-orbit-ring', 'um-wave-bars'],
            widgetPrefs: { size: 'md', speed: 1.2, color: '#669df6' },
          },
        },
      });
      const glyphsCount = document.querySelectorAll('#ds-host-micro-widgets .ds-mw-glyph').length;
      const btn = document.getElementById('btn');
      btn.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 50, clientY: 50 }));
      const statsAfterClick = window.__dreamSkinMicro.getStats();

      window.__agyPrism.applyPayload({ skinEnabled: false });
      const dockAfterOff = Boolean(document.getElementById('ds-host-micro-widgets'));
      const overlayAfterOff = Boolean(document.getElementById('ds-host-micro-overlay'));
      return { glyphsCount, pulseCount: statsAfterClick.pulseCount, widgetCount: statsAfterClick.widgetCount, dockAfterOff, overlayAfterOff };
    }, hostScript);
    assert.equal(microRes.glyphsCount, 2, 'must mount 2 animated CSS micro-widget glyphs');
    assert.equal(microRes.widgetCount, 2);
    assert.ok(microRes.pulseCount >= 1, 'clicking button must trigger slot micro feedback');
    assert.equal(microRes.dockAfterOff, false, 'dock must unmount cleanly when skin turns off');
    assert.equal(microRes.overlayAfterOff, false, 'overlay must unmount cleanly when skin turns off');
    await page1.close();

    // Part B: DSH native plugin ch27-context-autopilot live mount + Diff veil + zero-leak dispose
    const page2 = await browser.newPage({ serviceWorkers: 'block' });
    let autopilotFetched = 0;
    await page2.route('http://dsh-ap.test/**', async (route) => {
      const { pathname } = new URL(route.request().url());
      if (pathname === '/') {
        return route.fulfill({
          contentType: 'text/html',
          body: '<!doctype html><html><head></head><body><div class="monaco-diff-editor" id="diff"><input id="diff-in" /></div></body></html>',
        });
      }
      if (pathname === '/dsh-plugin-dreamskin/state') {
        return route.fulfill({
          json: {
            ok: true,
            active: true,
            mtimeMs: 500,
            payloadMtimeMs: 500,
            microAvailable: false,
            layers: { vars: ':root{}', parts: '', extra: '' },
            payload: {
              composition: { skinMode: 'wallpaper', effectiveModules: { wallpaperLayer: true } },
              config: { skinMode: 'wallpaper', motionTier: 'standard' },
              v5: {
                autopilot: { enabled: true, focusOnDiff: true, focusOnTerminal: true, focusVeilBoost: 0.36 },
              },
            },
          },
        });
      }
      if (pathname === '/dsh-plugin-dreamskin/autopilot.js') {
        autopilotFetched += 1;
        return route.fulfill({ contentType: 'application/javascript', body: files['lib/ch27-context-autopilot.js'] });
      }
      return route.fulfill({ status: 404 });
    });

    await page2.goto('http://dsh-ap.test/');
    const dshRes = await page2.evaluate(async (clientSrc) => {
      let mod = null;
      window.__ModuleLoader__ = { load(def) { mod = def.factory(() => null); } };
      new Function(clientSrc)();
      const dispose = mod.apply({});
      for (let i = 0; i < 40; i++) {
        if (document.getElementById('ds-autopilot-focus-veil')) break;
        await new Promise((r) => setTimeout(r, 40));
      }
      document.getElementById('diff-in').focus();
      await new Promise((r) => setTimeout(r, 60));
      const mountedState = document.documentElement.getAttribute('data-prism-autopilot');
      const hasVeil = Boolean(document.getElementById('ds-autopilot-focus-veil'));
      dispose();
      const afterDisposeVeil = Boolean(document.getElementById('ds-autopilot-focus-veil'));
      const afterDisposeScript = Boolean(document.getElementById('dsh-dreamskin-autopilot-script'));
      const afterDisposeAttr = document.documentElement.getAttribute('data-prism-autopilot');
      return { mountedState, hasVeil, afterDisposeVeil, afterDisposeScript, afterDisposeAttr };
    }, files['lib/client.js']);

    assert.equal(autopilotFetched, 1, 'DSH client must load /dsh-plugin-dreamskin/autopilot.js');
    assert.equal(dshRes.hasVeil, true, 'DSH ch27 must mount #ds-autopilot-focus-veil');
    assert.equal(dshRes.mountedState, 'focus-diff', 'focusing Diff in DSH must activate focus-diff autopilot veil');
    assert.equal(dshRes.afterDisposeVeil, false, 'dispose must remove #ds-autopilot-focus-veil');
    assert.equal(dshRes.afterDisposeScript, false, 'dispose must remove autopilot script tag');
    assert.equal(dshRes.afterDisposeAttr, null, 'dispose must clear data-prism-autopilot');
    await page2.close();
  } finally {
    await browser.close();
  }
});

test('Windows live-machine check: collectAppsStatus detects Antigravity Lab process if currently running', async () => {
  const res = await collectAppsStatus({});
  const rows = Array.isArray(res) ? res : (res?.apps || []);
  const ag = rows.find((r) => r.id === 'antigravity');
  assert.ok(ag, 'antigravity row must exist');
  assert.equal(ag.installed, true, 'antigravity should be detected as installed');
  if (process.platform === 'win32') {
    assert.equal(typeof ag.running, 'boolean');
  }
});

test('macOS (darwin) path alignment: DSH data/plugins, AGY Lab conflicts/conversations, and deploy targets resolve cleanly without touching Windows defaults', () => {
  const fakeMacHome = mkdtempSync(join(tmpdir(), 'ds-mac-paths-'));
  try {
    // 1. DSH data dir matches between dsh-plugin.mjs and dsh-plugin/lib/main.js on darwin
    const macDshData = resolveDshDataDir({ env: {}, home: fakeMacHome, platform: 'darwin' });
    const macMainDshData = dshMain.dshDataDir({}, 'darwin', fakeMacHome);
    assert.equal(macDshData, join(fakeMacHome, 'Library', 'Application Support', 'DreamSkin', 'dsh'));
    assert.equal(macMainDshData, macDshData);

    // 2. DSH plugin-packages discovery on darwin via Library/Application Support/DSH NEXT
    const macDshHomeDir = join(fakeMacHome, 'Library', 'Application Support', 'DSH NEXT', 'home');
    mkdirSync(macDshHomeDir, { recursive: true });
    const customHome = join(fakeMacHome, 'custom-dsh-home');
    writeFileSync(join(macDshHomeDir, 'desktop-next-last-home.json'), JSON.stringify({ home: customHome }), 'utf8');
    const resolvedMacPlugins = resolveDefaultDshPluginsDir({ env: {}, home: fakeMacHome, platform: 'darwin' });
    assert.equal(resolvedMacPlugins, join(customHome, 'plugin-packages'));

    // 3. Conflict detection discovers both ~/.gemini/config and ~/Library/Application Support/AGY Lab/gemini/config
    const macCfgDirs = resolveAntigravityConfigDirs({ env: {}, home: fakeMacHome, platform: 'darwin' });
    assert.equal(macCfgDirs.length, 2);
    assert.equal(macCfgDirs[0].configDir, join(fakeMacHome, '.gemini', 'config'));
    assert.equal(macCfgDirs[1].configDir, join(fakeMacHome, 'Library', 'Application Support', 'AGY Lab', 'gemini', 'config'));

    // 4. Conversations dir falls back cleanly to ~/Library/Application Support/AGY Lab/gemini/agy-lab/conversations on darwin
    const macLabConv = join(fakeMacHome, 'Library', 'Application Support', 'AGY Lab', 'gemini', 'agy-lab', 'conversations');
    mkdirSync(macLabConv, { recursive: true });
    const resolvedConv = resolveDefaultAntigravityConversationsDir({ env: {}, home: fakeMacHome, platform: 'darwin' });
    assert.equal(resolvedConv, macLabConv);

    // 5. deploy-local resolves both ~/.gemini and ~/Library/Application Support/AGY Lab/gemini on darwin when present
    const macAgyLabCfg = join(fakeMacHome, 'Library', 'Application Support', 'AGY Lab', 'gemini', 'config');
    mkdirSync(macAgyLabCfg, { recursive: true });
    const macTargets = resolveDeployTargets({ env: {}, home: fakeMacHome, platform: 'darwin' });
    assert.equal(macTargets.length, 2);
    assert.ok(macTargets.some((t) => t.includes(join('AGY Lab', 'gemini', 'config', 'plugins', 'dreamskin-prism'))));
  } finally {
    rmSync(fakeMacHome, { recursive: true, force: true });
  }
});
