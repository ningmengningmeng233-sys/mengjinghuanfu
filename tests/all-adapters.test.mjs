import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import vm from 'node:vm';
import { adapterById, loadAdapters } from '../src/core/adapters.mjs';
import { appRuntimeById, listRuntimeProfiles } from '../src/core/app-runtime.mjs';
import { getFallbackAppIconSvg } from '../src/core/app-icons.mjs';
import {
  CdpSession,
  GENTLE_CDP_APPS,
  defaultPortForApp,
  evaluateTargetEphemeral,
  isGentleCdpOnlyApp,
  probeAppEphemeral,
} from '../src/prism/cdp/gentle-cdp.mjs';
import {
  DEFAULT_CDP_OPTIONS,
  acquireAntigravityCdpLock,
  buildNativeContextMenuI18nScript,
  createAntigravityCdpController,
  onGuardianTick,
  registerRoutes,
  relaunchAntigravityWithCdp,
  syncAntigravityPersistentTarget,
} from '../src/prism/cdp/antigravity-cdp.mjs';
import { compileAdapterPrismCss } from '../src/theme/prism-bridge.mjs';
import { applySkinModePreset, DEFAULT_CONFIG, resolveSkinComposition, SKIN_MODES } from '../src/prism/shared/schema.mjs';
import { findExe } from '../src/core/app-process.mjs';

const EXPECTED_ADAPTERS = [
  'antigravity',
  'cherry',
  'codex',
  'dsh',
  'kiro',
  'minimax-code',
  'opencode',
  'qoder',
  't3code',
  'vscode',
  'windsurf',
  'workbuddy',
  'zcode',
];

test('all 13 cross-platform adapters load with zero validation errors and zero absolute paths', () => {
  const { adapters, errors } = loadAdapters();
  assert.deepEqual(errors, [], `adapter validation errors: ${JSON.stringify(errors)}`);
  const ids = adapters.map((a) => a.id).sort();
  assert.deepEqual(ids, EXPECTED_ADAPTERS);
  assert.equal(ids.includes('minimax-design'), false, 'minimax-design must stay excluded');
});

test('all 13 runtime profiles compile cleanly across all 6 modes (78 combinations) with unique ports & bespoke SVG icons', () => {
  const profiles = listRuntimeProfiles();
  assert.equal(profiles.length, EXPECTED_ADAPTERS.length);
  assert.deepEqual([...SKIN_MODES], ['optical', 'wallpaper', 'hybrid', 'codex-minimal', 'rhine-lab', 'art-canvas']);

  const seenPorts = new Map();
  let compiledCount = 0;
  for (const p of profiles) {
    const port = p.prism?.defaultDebugPort || defaultPortForApp(p.id);
    assert.ok(port >= 9339 && port <= 9399, `port out of range for ${p.id}: ${port}`);
    assert.equal(seenPorts.has(port), false, `port collision ${port} between ${seenPorts.get(port)} and ${p.id}`);
    seenPorts.set(port, p.id);

    const svg = getFallbackAppIconSvg(p.id);
    assert.match(svg, /^<svg\b/, `missing bespoke fallback SVG for ${p.id}`);
    assert.doesNotMatch(svg, /#15192B/, `${p.id} fell back to generic default icon instead of bespoke brand icon`);

    for (const mode of SKIN_MODES) {
      const cfg = applySkinModePreset(DEFAULT_CONFIG, mode);
      const comp = resolveSkinComposition(cfg, { appId: p.id, hasWallpaper: true });
      const res = compileAdapterPrismCss({
        appId: p.id,
        partsMap: p.partsMap,
        extraCss: p.extraCss,
        mode: 'full',
        composition: comp,
        colorScheme: cfg.colorScheme,
        rhine: cfg.rhine,
        artScene: cfg.artScene,
      });
      compiledCount += 1;
      assert.equal(res.skinMode, mode);
      assert.ok(res.adapterCss.length > 80, `compiled CSS too short for ${p.id} (${mode})`);
      assert.ok(res.coveredParts.includes('chat.composer'), `${p.id} must cover chat.composer for unclipped mascot + prism rim`);
      assert.ok(res.coveredParts.includes('app.sidebar'), `${p.id} must cover app.sidebar`);
      if (mode === 'codex-minimal') {
        assert.equal(res.codexNativeGeometry, true, `${p.id} codex-minimal must enable codexNativeGeometry`);
        assert.match(res.adapterCss, /--prism-r-card:\s*20px/, `${p.id} codex-minimal must apply 20px composer radius`);
      }
      if (mode === 'rhine-lab') {
        assert.match(res.adapterCss, /html\[data-ds-rhine="1"\]/, `${p.id} rhine-lab must emit Rhine Lab token overrides`);
        assert.match(res.adapterCss, /--ds-rl-accent/, `${p.id} rhine-lab must emit --ds-rl-accent variable`);
        assert.match(res.adapterCss, /--ds-rl-accent-rhine-light/, `${p.id} rhine-lab must emit Rhine accent palette vars`);
        assert.match(res.adapterCss, /--prism-native-floor:\s*#f5f4ef/, `${p.id} rhine-lab must emit rhine-warm floor variable`);
      }
      if (mode === 'art-canvas') {
        assert.match(res.adapterCss, /#ds-art-scene-layer/, `${p.id} art-canvas must emit Art Scene layer styles`);
        assert.match(res.adapterCss, /--ds-art-bg:/, `${p.id} art-canvas must emit --ds-art-bg token`);
        assert.match(res.adapterCss, /background-color:\s*transparent\s*!important/, `${p.id} art-canvas must keep app.root transparent for Layer-0 WebGL2 canvas`);
      }
    }
  }
  assert.equal(compiledCount, 78, 'expected 13 adapters x 6 modes = 78 compiled combinations');
});

test('real-machine discovery locates installed local Electron clients without hardcoded absolute paths', () => {
  const profiles = new Map(listRuntimeProfiles().map((p) => [p.id, p]));
  const mustFindExe = ['antigravity', 'dsh', 'cherry', 'zcode', 'minimax-code', 'qoder', 'opencode', 'workbuddy', 't3code', 'vscode'];
  for (const id of mustFindExe) {
    const p = profiles.get(id);
    assert.ok(p, `missing profile ${id}`);
    const exe = findExe(p, []);
    assert.ok(exe && exe.toLowerCase().endsWith('.exe'), `expected to auto-discover ${id}, got: "${exe}"`);
  }
  assert.match(findExe(profiles.get('dsh'), []), /DSH NEXT\.exe$/i);
});

test('Codex MSIX 26.1201.5006.0 adapter removes stale selectors and adopts verified selectors + timeline/bubble/footer anchors', () => {
  const codex = adapterById('codex');
  assert.ok(codex.testedVersions.includes('26.1201.5006.0'), 'Codex testedVersions must include 26.1201.5006.0');

  const profile = appRuntimeById('codex');
  const pmText = JSON.stringify(profile.partsMap);
  assert.doesNotMatch(pmText, /header-shell-slot|_MainContentSurface_|_ComposerLayoutRoot_/, 'obsolete Codex selectors must be removed');
  assert.match(profile.partsMap['app.topbar'].selector, /\[data-app-shell-tab-row\]/);
  assert.match(profile.partsMap['app.content'].selector, /\[data-app-shell-focus-area="main"\]/);
  assert.match(profile.partsMap['chat.composer'].selector, /\[data-composer-surface-variant\]/);
  assert.ok(profile.partsMap['app.topbar'].foot, 'Codex app.topbar must expose foot anchor for bottom bar');
  assert.ok(profile.partsMap['chat.messages'].timeline, 'Codex chat.messages must expose timeline anchor');
  assert.ok(profile.partsMap['chat.bubble.user']?.selector, 'Codex must define chat.bubble.user');
  assert.ok(profile.partsMap['chat.bubble.assistant']?.selector, 'Codex must define chat.bubble.assistant');
});

test('Antigravity 2.40.0 adapter absorbs obsidian-prism 2.37~2.40+ selector chains and data-browser-hole guardrails', () => {
  const ag = adapterById('antigravity');
  assert.ok(ag.testedVersions.includes('2.40.0'), 'Antigravity testedVersions must include 2.40.0');
  assert.equal(ag.prism?.browserHoleSupport, true);

  const profile = appRuntimeById('antigravity');
  const pmText = JSON.stringify(profile.partsMap);
  assert.match(profile.partsMap['app.sidebar'].selector, /\[data-testid="sidebar-split"\]/);
  assert.match(profile.partsMap['overlay.panel'].selector, /\[data-testid="model-selector-panel"\]/);
  assert.match(profile.partsMap['chat.composer'].dock, /\.agy-composer-footer/);
  assert.match(profile.partsMap['chat.messages'].list, /\[data-testid="autoscroll-viewport"\]/);
  assert.match(profile.partsMap['overlay.panel'].selector, /\[data-hover-card-popup\]/);
  assert.match(profile.partsMap['overlay.panel'].selector, /\[data-base-ui-portal\]/);
  assert.match(profile.partsMap['app.root'].browserHole, /\[data-browser-hole\]:not\(\[data-browser-hole="false"\]\)/);
  assert.ok(pmText.includes('conversation-view'));
  assert.match(profile.extraCss, /\[data-browser-hole\]:not\(\[data-browser-hole="false"\]\)/);
  assert.match(profile.extraCss, /backdrop-filter:\s*none\s*!important/);
});

test('antigravity-cdp enforces cdpAutoRelaunch=false, detached spawn, coexist-yield backoff, native menu i18n, and single-instance lock', async () => {
  assert.equal(DEFAULT_CDP_OPTIONS.cdpAutoRelaunch, false);
  assert.equal(typeof registerRoutes, 'function');
  assert.equal(typeof onGuardianTick, 'function');

  // 1. Default auto-relaunch disabled unless explicitly requested
  const blocked = relaunchAntigravityWithCdp({ exePath: 'C:\\Antigravity\\Antigravity.exe' });
  assert.equal(blocked.ok, false);
  assert.equal(blocked.reason, 'cdpAutoRelaunch-disabled');

  // 2. coexist-yield blocks relaunch regardless of casing
  for (const variant of ['coexist-yield', 'COEXIST-YIELD', ' Coexist-Yield ']) {
    const yieldedRelaunch = relaunchAntigravityWithCdp({
      exePath: 'C:\\Antigravity\\Antigravity.exe',
      explicit: true,
      coexistMode: variant,
    });
    assert.equal(yieldedRelaunch.ok, false);
    assert.equal(yieldedRelaunch.reason, 'coexist-yield');
  }

  // 3. Explicit relaunch spawns detached process with windowsHide=true, stdio='ignore', and calls unref()
  const spawnCalls = [];
  let unrefCalled = false;
  const okRelaunch = relaunchAntigravityWithCdp({
    exePath: 'C:\\Antigravity\\Antigravity.exe',
    port: 9339,
    explicit: true,
    spawnFn(exe, args, opts) {
      spawnCalls.push({ exe, args, opts });
      return {
        pid: 4242,
        unref() { unrefCalled = true; },
      };
    },
  });
  assert.equal(okRelaunch.ok, true);
  assert.equal(okRelaunch.relaunched, true);
  assert.equal(unrefCalled, true);
  assert.equal(spawnCalls.length, 1);
  assert.deepEqual(spawnCalls[0].args, ['--remote-debugging-port=9339']);
  assert.deepEqual(spawnCalls[0].opts, { detached: true, stdio: 'ignore', windowsHide: true });

  // 4. Native right-click context menu i18n script translates menu items and skips project-/workspace- IDs
  const menuScript = buildNativeContextMenuI18nScript({ enabled: true });
  const fakeWindow = {
    electronNative: {
      showContextMenu(items) { return items; },
    },
    __dsCdpBridge() {},
  };
  const ctx = { window: fakeWindow, Array, Object, JSON };
  vm.runInNewContext(menuScript, ctx);
  const descriptors = [
    { id: 'copy', label: 'Copy', accelerator: 'Ctrl+C', click() {}, enabled: true },
    { id: 'pin', label: 'Pin', accelerator: '', checked: false, disabled: false },
    { id: 'project-alpha', label: 'Copy', accelerator: '', checked: false, disabled: false },
  ];
  const mapped = ctx.Array.prototype.map.call(descriptors, (x) => x);
  assert.equal(mapped[0].label, '复制');
  assert.equal(mapped[1].label, '置顶');
  assert.equal(mapped[2].label, 'Copy', 'project-* dynamic IDs must not be translated');
  fakeWindow.__dsRestoreContextMenuI18n();

  // 5. coexist-yield immediately backs off without calling CDP evaluate or addScriptToEvaluateOnNewDocument
  const tmp = mkdtempSync(join(tmpdir(), 'ds-ag-cdp-'));
  try {
    let connectCount = 0;
    const ctl = createAntigravityCdpController({
      dataDir: tmp,
      detectConflictFn: () => [{ tool: 'obsidian-prism', name: 'Obsidian Prism' }],
      connectFn: async () => {
        connectCount += 1;
        throw new Error('should not connect during coexist-yield');
      },
    });
    const yieldRes = await ctl.syncTarget(
      { id: 't1', webSocketDebuggerUrl: 'ws://127.0.0.1:9339/devtools/page/t1' },
      { port: 9339, prePaintSource: 'window.__test = 1;' },
    );
    assert.equal(yieldRes.yielded, true);
    assert.equal(yieldRes.reason, 'coexist-yield');
    assert.equal(yieldRes.injected, false);
    assert.equal(connectCount, 0);

    // 6. Single-instance lock prevents second controller in same dataDir
    const lock1 = acquireAntigravityCdpLock({ dataDir: tmp, ownerId: 'owner-1' });
    const lock2 = acquireAntigravityCdpLock({ dataDir: tmp, ownerId: 'owner-2' });
    assert.equal(lock1.acquired, true);
    assert.equal(lock2.acquired, false);
    lock1.release();
    const lock3 = acquireAntigravityCdpLock({ dataDir: tmp, ownerId: 'owner-3' });
    assert.equal(lock3.acquired, true);
    lock3.release();

    // 7. Persistent bidirectional CDP Pre-Paint injection + binding callback
    const sent = [];
    const menuEvents = [];
    const mockSocket = new EventEmitter();
    mockSocket.write = () => {};
    mockSocket.end = () => {};
    mockSocket.destroy = () => {};
    const mockSession = new CdpSession(mockSocket);
    mockSession.send = async (method, params) => {
      sent.push({ method, params });
      if (method === 'Page.addScriptToEvaluateOnNewDocument') return { identifier: 'prepaint-1' };
      return {};
    };
    mockSession.evaluate = async (expr) => {
      sent.push({ method: 'Runtime.evaluate', expr });
      if (expr.includes('querySelectorAll')) return [];
      return true;
    };

    const ctlLive = createAntigravityCdpController({
      dataDir: tmp,
      detectConflictFn: () => [],
      onNativeContextMenu: (ev) => menuEvents.push(ev),
      connectFn: async () => mockSession,
      spawnFn: () => ({ pid: 555, unref() {} }),
    });
    const syncRes = await ctlLive.syncTarget(
      { id: 'page-1', webSocketDebuggerUrl: 'ws://127.0.0.1:9339/devtools/page/page-1' },
      { port: 9339, prePaintSource: 'window.__dsPrePaint = true;' },
    );
    assert.equal(syncRes.ok, true);
    assert.equal(syncRes.injected, true);
    assert.equal(syncRes.prePaintIdentifier, 'prepaint-1');
    assert.ok(sent.some((s) => s.method === 'Page.addScriptToEvaluateOnNewDocument'));
    assert.ok(sent.some((s) => s.method === 'Runtime.addBinding'));

    // Trigger binding event -> fires onNativeContextMenu
    mockSession._dispatchMessage(JSON.stringify({
      method: 'Runtime.bindingCalled',
      params: { name: '__dsCdpBridge', payload: JSON.stringify({ type: 'context-menu-i18n', translatedCount: 4 }) },
    }));
    assert.equal(menuEvents.length, 1);
    assert.equal(menuEvents[0].translatedCount, 4);

    // Check route registration compatibility with studio-daemon (req, res, helpers) signature
    const registered = [];
    const reg = ctlLive.registerRoutes({
      addRoute(method, path, handler) {
        registered.push({ method, path, handler });
      },
    });
    assert.equal(reg.available, true);
    assert.ok(reg.routes.some((r) => r.path === '/api/cdp/antigravity/status'));
    assert.ok(reg.routes.some((r) => r.path === '/api/cdp/relaunch'));

    const statusRoute = registered.find((r) => r.path === '/api/cdp/antigravity/status');
    let sentStatus = null;
    await statusRoute.handler({}, {}, {
      sendJson(code, payload) { sentStatus = { code, payload }; },
    });
    assert.equal(sentStatus?.code, 200);
    assert.equal(sentStatus?.payload?.ok, true);
    assert.equal(sentStatus?.payload?.cdpAutoRelaunch, false);

    const relaunchRoute = registered.find((r) => r.path === '/api/cdp/relaunch');
    let sentRelaunch = null;
    await relaunchRoute.handler({}, {}, {
      readJsonBody: async () => ({ exePath: 'C:\\Antigravity\\Antigravity.exe', port: 9339, explicit: true }),
      sendJson(code, payload) { sentRelaunch = { code, payload }; },
    });
    assert.equal(sentRelaunch?.code, 200);
    assert.equal(sentRelaunch?.payload?.relaunched, true);

    assert.equal(typeof syncAntigravityPersistentTarget, 'function');
    const syncYielded = await syncAntigravityPersistentTarget({
      dataDir: tmp,
      target: { id: 'p-yield', webSocketDebuggerUrl: 'ws://127.0.0.1:9339/devtools/page/p-yield' },
      coexistMode: 'COEXIST-YIELD',
    });
    assert.equal(syncYielded.yielded, true);

    await ctlLive.disconnectAll();
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('gentle-cdp keeps remaining 11 clients on short-lived ephemeral probes and releases session immediately on disconnect', async () => {
  assert.equal(GENTLE_CDP_APPS.length, 11);
  assert.equal(isGentleCdpOnlyApp('antigravity'), false);
  assert.equal(isGentleCdpOnlyApp('dsh'), false);
  assert.equal(isGentleCdpOnlyApp('codex'), true);
  assert.equal(isGentleCdpOnlyApp('cherry'), true);

  let closed = false;
  const mockSocket = new EventEmitter();
  mockSocket.write = () => {};
  mockSocket.end = () => { closed = true; };
  mockSocket.destroy = () => { closed = true; };
  const session = new CdpSession(mockSocket);
  session.handlers.set('Runtime.consoleAPICalled', [() => {}]);
  session.evaluate = async () => 'ok-probe';

  const val = await evaluateTargetEphemeral('ws://127.0.0.1:9346/devtools/page/1', '1+1', {
    connectFn: async () => session,
  });
  assert.equal(val, 'ok-probe');
  assert.equal(session.closed, true);
  assert.equal(closed, true);
  assert.equal(session.handlers.size, 0, 'gentle-cdp must clear all handlers on close');

  await assert.rejects(() => probeAppEphemeral('antigravity', 'ws://127.0.0.1:9339/devtools/page/1', '1'), /antigravity-cdp\.mjs/);
});

test('THIRD-PARTY-NOTICES.md includes all 11 required upstream notices and zero-copy/zero-asset declarations', () => {
  const md = readFileSync(new URL('../THIRD-PARTY-NOTICES.md', import.meta.url), 'utf8');
  const requiredTokens = [
    /RMvdesi\/obsidian-prism.*GPL-3\.0-only/i,
    /0DNANCY\/agy-claude-style.*MIT/i,
    /LLYSH-HANNARI\/antigravity-Codex-Claude-effort-slider.*MIT/i,
    /wp3171216237\/dsh-TUI.*MIT/i,
    /antigravity-codex-theme.*MIT/i,
    /ui-moments.*MIT/i,
    /DavidHDev\/react-bits.*MIT \+ Commons Clause/i,
    /未复制任何原版 React/,
    /Lumidarin\/agy-capsule.*MIT/i,
    /@ZipZipPipe/,
    /@小月月horiuchi/,
    /BV1Krs363EAu/,
    /RMvdesi\/prism-periodic-console.*All Rights Reserved/i,
    /glisse/i,
    /未安装\s*`?glisse`?\s*npm\s*包/i,
    /src\/adapters\/antigravity\/parts-map\.json/,
    /src\/prism\/optical\/model-picker-enhanced\.js/,
    /src\/prism\/optical\/model-glyph-crystal\.js/,
  ];
  for (const re of requiredTokens) {
    assert.match(md, re, `THIRD-PARTY-NOTICES.md missing required notice matching ${re}`);
  }
  assert.doesNotMatch(md, /src\/compat\/host-selectors\.cjs|vendor\/periodic-picker\//, 'THIRD-PARTY-NOTICES.md must not cite nonexistent repo paths');
});
