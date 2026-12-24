import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { startStudioDaemon } from '../src/studio-daemon.mjs';
import { buildStudioUi } from '../scripts/build-studio-ui.mjs';

async function fetchJson(baseUrl, path, { method = 'GET', token = '', body } = {}) {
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

test('studio daemon v5.0.0 migrates v4-store with backup, exposes v5Store + v4Store, unshackled 4 modes, micro catalog, and DSH active-micro.js', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ds-studio-v5-'));
  const v4Dir = join(tmp, 'v4');
  const v5Dir = join(tmp, 'v5');
  const fakeDshPluginsDir = join(tmp, 'dsh-plugin-packages');
  const prevEnv = process.env.DREAMSKIN_DSH_PLUGINS_DIR;
  process.env.DREAMSKIN_DSH_PLUGINS_DIR = fakeDshPluginsDir;
  mkdirSync(v4Dir, { recursive: true });
  mkdirSync(v5Dir, { recursive: true });
  mkdirSync(fakeDshPluginsDir, { recursive: true });

  // Seed legacy v4-store.json to verify v4-store.v4.bak.json backup & lossless migration
  writeFileSync(
    join(v4Dir, 'v4-store.json'),
    JSON.stringify({
      version: 4,
      global: { skinEnabled: true, skinMode: 'hybrid', activeWallpaperId: 'wp-v4-keep', glassOpacity: 0.68 },
      apps: { antigravity: { skinEnabled: false, inheritGlobal: false, overrides: { skinEnabled: false } } },
    }),
    'utf8',
  );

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

  try {
    assert.equal(existsSync(join(v4Dir, 'v4-store.v4.bak.json')), true, 'v4-store.v4.bak.json backup must be created');
    assert.equal(existsSync(join(v5Dir, 'v5-store.json')), true, 'v5-store.json must be created');

    const base = `http://127.0.0.1:${daemon.port}`;
    const stateRes = await fetchJson(base, '/api/state', { token: daemon.token });
    assert.equal(stateRes.status, 200);
    assert.equal(stateRes.data.version, '5.0.0');
    assert.equal(stateRes.data.v5Store.version, 5);
    assert.equal(stateRes.data.v5Store.global.activeWallpaperId, 'wp-v4-keep');
    assert.equal(stateRes.data.v4Store.version, 4, 'read-only v4Store projection must stay compatible');
    assert.equal(stateRes.data.v4Store.global.activeWallpaperId, 'wp-v4-keep');
    assert.ok(
      stateRes.data.skinModes &&
      stateRes.data.skinModes.optical &&
      stateRes.data.skinModes.wallpaper &&
      stateRes.data.skinModes.hybrid &&
      stateRes.data.skinModes['codex-minimal'],
    );
    assert.ok(Array.isArray(stateRes.data.excludedHostFeatures) && stateRes.data.excludedHostFeatures.length >= 3);
    assert.equal(stateRes.data.apps.length, 13);
    assert.equal(stateRes.data.apps.some((a) => a.id === 'minimax-design'), false);
    assert.ok(stateRes.data.loadedServices.includes('dsh-micro-compiler'));

    // Verify /api/micro/catalog & /api/analytics/usage
    const microCat = await fetchJson(base, '/api/micro/catalog');
    assert.equal(microCat.status, 200);
    assert.equal(microCat.data.summary.total, 89);

    // Verify /api/apps/:id/icon exposes X-Prism-Icon-Tone header
    const iconResp = await fetch(`${base}/api/apps/codex/icon`, { headers: { 'X-Sidecar-Token': daemon.token } });
    assert.equal(iconResp.status, 200);
    assert.ok(['mono-light', 'mono-dark', 'color'].includes(iconResp.headers.get('x-prism-icon-tone')));
    await iconResp.arrayBuffer();

    const usageRes = await fetchJson(base, '/api/analytics/usage?range=14d');
    assert.equal(usageRes.status, 200);
    assert.equal(usageRes.data.usage.historyDays, 182);

    // 1. Switch DSH to optical mode + custom micro slot via API
    const cfgRes = await fetchJson(base, '/api/apps/dsh/config', {
      method: 'POST',
      token: daemon.token,
      body: { skinMode: 'optical', companionStyle: 'neko', companionPosition: 'bottom-left' },
    });
    assert.equal(cfgRes.status, 200);
    assert.equal(cfgRes.data.effective.skinMode, 'optical');
    assert.equal(cfgRes.data.composition.effectiveModules.wallpaperLayer, false);
    assert.equal(cfgRes.data.composition.effectiveModules.pixelCompanion, true);

    // 2. Unshackled starter mode: wallpaper mode allows user to enable pixelCompanion + microMotion
    const freeRes = await fetchJson(base, '/api/apps/dsh/config', {
      method: 'POST',
      token: daemon.token,
      body: { skinMode: 'wallpaper', modules: { wallpaperLayer: true, glassLayer: true, pixelCompanion: true, microMotion: true } },
    });
    assert.equal(freeRes.status, 200);
    assert.equal(freeRes.data.composition.effectiveModules.pixelCompanion, true);
    assert.equal(freeRes.data.composition.effectiveModules.microMotion, true);

    // 3. Install & enable DSH native plugin via API (requires consent=true)
    const denyIns = await fetchJson(base, '/api/apps/dsh/plugin/install', {
      method: 'POST',
      token: daemon.token,
      body: { consent: false },
    });
    assert.equal(denyIns.status, 400);

    const okIns = await fetchJson(base, '/api/apps/dsh/plugin/install', {
      method: 'POST',
      token: daemon.token,
      body: { consent: true, enable: true },
    });
    assert.equal(okIns.status, 200);
    assert.equal(okIns.data.ok, true);
    assert.equal(okIns.data.installed, true);
    assert.equal(existsSync(join(fakeDshPluginsDir, 'dsh-plugin-dreamskin', 'lib', 'client.js')), true);

    const plugSt = await fetchJson(base, '/api/apps/dsh/plugin/status', { token: daemon.token });
    assert.equal(plugSt.status, 200);
    assert.equal(plugSt.data.installed, true);
    assert.equal(plugSt.data.enabled, true);

    // 4. Apply DSH without CDP port -> succeeds via dsh-plugin native channel and compiles active-micro.js!
    const applyRes = await fetchJson(base, '/api/apps/dsh/apply', {
      method: 'POST',
      token: daemon.token,
      body: {},
    });
    assert.equal(applyRes.status, 200);
    assert.equal(applyRes.data.ok, true);
    assert.equal(applyRes.data.via, 'dsh-plugin');

    const dshDataDir = join(tmp, 'legacy', 'dsh');
    assert.equal(existsSync(join(dshDataDir, 'active-micro.js')), true);
    const activeMicroSrc = readFileSync(join(dshDataDir, 'active-micro.js'), 'utf8');
    assert.match(activeMicroSrc, /__dreamSkinMicro/);
    assert.doesNotMatch(activeMicroSrc, /https?:\/\//i);

    // 5. Physical mutual exclusion: wallpaperLayer=false & glassLayer=true -> auto-disabled with conflict notice
    const mixRes = await fetchJson(base, '/api/apps/dsh/config', {
      method: 'POST',
      token: daemon.token,
      body: { skinMode: 'hybrid', modules: { wallpaperLayer: false, glassLayer: true, opticalFacet: true, pixelCompanion: true } },
    });
    assert.equal(mixRes.status, 200);
    assert.equal(mixRes.data.composition.effectiveModules.glassLayer, false);
    assert.ok(mixRes.data.composition.conflicts.some((c) => c.code === 'glass-without-wallpaper'));

    // 6. Restore DSH removes active skin via plugin channel
    const restRes = await fetchJson(base, '/api/apps/dsh/restore', {
      method: 'POST',
      token: daemon.token,
      body: {},
    });
    assert.equal(restRes.status, 200);
    assert.equal(restRes.data.ok, true);
  } finally {
    await daemon.close();
    if (prevEnv === undefined) delete process.env.DREAMSKIN_DSH_PLUGINS_DIR;
    else process.env.DREAMSKIN_DSH_PLUGINS_DIR = prevEnv;
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('Studio UI dist/index.html matches build-studio-ui.mjs output with 4 modes, 12 modules, 89 micro workshop, Liquid Glass, and 182d analytics', () => {
  const builtBefore = readFileSync(new URL('../src/studio-ui/dist/index.html', import.meta.url), 'utf8');
  const buildInfo = buildStudioUi();
  const builtAfter = readFileSync(buildInfo.distFile, 'utf8');
  assert.equal(builtBefore, builtAfter, 'committed dist/index.html must be up-to-date with build-studio-ui.mjs');

  assert.ok(builtAfter.length > 100000);
  assert.match(builtAfter, /纯黑曜光学/);
  assert.match(builtAfter, /纯梦境壁纸/);
  assert.match(builtAfter, /自由混搭/);
  assert.match(builtAfter, /Codex 极简昼夜纯净/);
  assert.match(builtAfter, /data-skin-mode/);
  assert.match(builtAfter, /data-module-toggle/);
  assert.match(builtAfter, /data-dsh-plugin-action/);
  assert.match(builtAfter, /89 微交互/);
  assert.match(builtAfter, /用量大屏/);
  assert.match(builtAfter, /--lg-blur/);
  assert.match(builtAfter, /coexist-yield/);
  assert.doesNotMatch(builtAfter, /<!-- PRISM_INLINE_STYLE -->|<!-- PRISM_INLINE_SCRIPT -->/);

  // Verify bindEvents() wires all 20 rendered controls/actions
  const appSrc = readFileSync(new URL('../src/studio-ui/app.mjs', import.meta.url), 'utf8');
  const bindIdx = appSrc.indexOf('function bindEvents(');
  assert.ok(bindIdx > 0);
  const bindBody = appSrc.slice(bindIdx);
  for (const token of [
    '#ds-app-enabled-toggle',
    'yield-to-conflict',
    'data-mascot-spec',
    'data-rim-tone',
    'random-wall',
    'step-next',
    '#ds-peek-raw-btn',
    'data-lib-src',
    '#ds-search',
    'data-install-dyn',
    'data-gallery-download',
    'scan-lib',
    'import-dsskin',
    'ds-dsskin-input',
    'reload-gallery',
    'import-url',
    'reset-canary',
    'enable-shortcut',
    'refresh-apps',
    'disable-shortcut',
    'data-font-zone',
    'data-heat-view',
    'data-req-filter',
    '#ds-req-search',
    'reset-lg',
    'toggle-light-dark',
  ]) {
    assert.ok(bindBody.includes(token), `bindEvents() must bind listener for ${token}`);
  }

  // Verify v5 detail polish contracts: live micro runtime, true RGB dispersion SVG, 6 LG sliders, 4-chart analytics
  assert.match(builtAfter, /window\.__PRISM_MICRO_RUNTIME__/);
  assert.match(builtAfter, /prism-liquid-glass-filter-r/);
  assert.doesNotMatch(builtAfter, /<feTurbulence/);
  for (const prop of ['blur', 'bend', 'depth', 'dispersion', 'zoom', 'rimShine']) {
    assert.match(builtAfter, new RegExp(`data-lg-range="${prop}"`), `must render LG range slider for ${prop}`);
  }
  assert.match(builtAfter, /ds-donut-svg/);
  assert.match(builtAfter, /ds-heat-26w/);
  assert.match(builtAfter, /ds-heat-7x24/);
  assert.match(builtAfter, /ds-req-table/);
  assert.match(builtAfter, /ds-font-preview-strip/);
});

test('v5 detail polish: negative Liquid Glass bend reverses SVG scale, partial v5 config preserves siblings, and Antigravity SQLite scan builds 26w/7x24/recent', async () => {
  const { buildLiquidGlassSvgFilter } = await import('../src/theme/liquid-glass.mjs');
  const negSvg = buildLiquidGlassSvgFilter({ bend: -0.6, depth: 0.35, dispersion: 0.4, zoom: 1.1 });
  assert.match(negSvg, /id="prism-liquid-glass-filter-g"[^>]*scale="-/);
  assert.match(negSvg, /data-sign%3D%22-1%22/);
  assert.match(negSvg, /operator="in" result="lgRefracted"/);

  const tmp = mkdtempSync(join(tmpdir(), 'ds-polish-v5-'));
  const v4Dir = join(tmp, 'v4');
  const v5Dir = join(tmp, 'v5');
  const agConvDir = join(tmp, 'ag-convs');
  mkdirSync(v4Dir, { recursive: true });
  mkdirSync(v5Dir, { recursive: true });
  mkdirSync(agConvDir, { recursive: true });

  // Build a real Antigravity-shaped SQLite DB to verify gen_metadata + steps PK lookup + cache hit
  const { DatabaseSync } = await import('node:sqlite');
  const { encodeVarint } = await import('../src/analytics/ag-protobuf.mjs');
  const fVarint = (fn, val) => Buffer.concat([encodeVarint((fn << 3) | 0), encodeVarint(val)]);
  const fBytes = (fn, buf) => {
    const b = Buffer.isBuffer(buf) ? buf : Buffer.from(String(buf), 'utf8');
    return Buffer.concat([encodeVarint((fn << 3) | 2), encodeVarint(b.length), b]);
  };
  const usageBuf = Buffer.concat([fVarint(2, 1200), fVarint(3, 450), fVarint(4, 300), fVarint(5, 8500), fVarint(9, 120), fVarint(10, 330)]);
  const ttftBuf = fVarint(1, 2);
  const streamBuf = fVarint(1, 3);
  const chatBuf = Buffer.concat([fBytes(4, usageBuf), fBytes(11, ttftBuf), fBytes(12, streamBuf), fBytes(21, 'Gemini 4 Neon (High)')]);
  const genData = Buffer.concat([fBytes(1, chatBuf), fBytes(2, encodeVarint(5))]);
  const nowSec = Math.floor(Date.now() / 1000);
  const stepMeta = fBytes(1, fVarint(1, nowSec));

  const cid = '11111111-2222-3333-4444-555555555555';
  const dbFile = join(agConvDir, `${cid}.db`);
  const db = new DatabaseSync(dbFile);
  db.exec('CREATE TABLE gen_metadata (idx INTEGER PRIMARY KEY, data BLOB); CREATE TABLE steps (idx INTEGER PRIMARY KEY, step_type INTEGER, metadata BLOB);');
  db.prepare('INSERT INTO gen_metadata (idx, data) VALUES (?, ?)').run(0, genData);
  db.prepare('INSERT INTO steps (idx, step_type, metadata) VALUES (?, ?, ?)').run(5, 15, stepMeta);
  db.prepare('INSERT INTO steps (idx, step_type, metadata) VALUES (?, ?, ?)').run(6, 23, stepMeta);
  db.close();

  const { scanAntigravityConversationDbs, aggregateUsage } = await import('../src/analytics/usage-aggregator.mjs');
  const cacheFile = join(v5Dir, 'usage-cache-v1.json');
  const r1 = scanAntigravityConversationDbs(agConvDir, { cacheFile });
  assert.equal(r1.sourceStats.parsedDbs, 1);
  assert.equal(r1.compactionCount, 1);
  const agg = aggregateUsage({
    days182: r1.days182,
    hourlyMap: r1.hourlyMap,
    modelMap: r1.modelMap,
    recentRequests: r1.recentRequests,
    extraCompactions: r1.compactionCount,
    sourceStats: r1.sourceStats,
  });
  assert.equal(agg.totalTokens, 10450);
  assert.equal(agg.totalCalls, 1);
  assert.equal(agg.avgSpeedTps, 150);
  assert.equal(agg.avgTtftSec, 2);
  assert.equal(agg.heatmap26w.length, 182);
  assert.equal(agg.hourly7x24.matrix.length, 7);
  assert.equal(agg.topModels[0].model, 'Gemini 4 Neon');
  assert.equal(agg.recentRequests.length, 1);

  const r2 = scanAntigravityConversationDbs(agConvDir, { cacheFile });
  assert.equal(r2.sourceStats.cachedDbs, 1);
  assert.equal(r2.sourceStats.parsedDbs, 0);

  // Verify partial POST /api/v5/config preserves sibling fields for fonts, workbench, telemetry, and liquidGlass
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
  try {
    const base = `http://127.0.0.1:${daemon.port}`;
    const p1 = await fetchJson(base, '/api/v5/config', {
      method: 'POST',
      token: daemon.token,
      body: { global: { fontsMode: 'split', uiFont: 'custom', uiFontCustom: 'Microsoft YaHei UI', codeFontCustom: 'Cascadia Code' } },
    });
    assert.equal(p1.status, 200);
    assert.equal(p1.data.v5Store.global.uiFontCustom, 'Microsoft YaHei UI');
    assert.equal(p1.data.v5Store.global.codeFontCustom, 'Cascadia Code');

    const p2 = await fetchJson(base, '/api/v5/config', {
      method: 'POST',
      token: daemon.token,
      body: { global: { workbench: { hostLocalization: 'on', promptSuggester: true }, activityView: { enabled: true }, telemetry: { showCacheWarnings: false }, appearance: { liquidGlass: { bend: -0.5, dispersion: 0.7 } } } },
    });
    assert.equal(p2.status, 200);
    const g = p2.data.v5Store.global;
    assert.equal(g.uiFontCustom, 'Microsoft YaHei UI');
    assert.equal(g.workbench.hostLocalization, 'on');
    assert.equal(g.workbench.promptSuggester, true);
    assert.equal(g.workbench.nativeContextMenuI18n, true);
    assert.equal(g.activityView.enabled, true);
    assert.equal(g.telemetry.showCacheWarnings, false);
    assert.equal(g.telemetry.showQueueWarnings, true);
    assert.equal(g.appearance.liquidGlass.bend, -0.5);
    assert.equal(g.appearance.liquidGlass.dispersion, 0.7);
  } finally {
    await daemon.close();
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('Studio UI smoothness & de-AI guards: zero backdrop-filter/all transitions, zero decorative emojis, strict micro card containment', () => {
  const cssSrc = readFileSync(new URL('../src/studio-ui/styles.css', import.meta.url), 'utf8');
  const appSrc = readFileSync(new URL('../src/studio-ui/app.mjs', import.meta.url), 'utf8');

  // Smoothness guards: no animated backdrop-filter, no transition: all, strict containment on micro cards
  assert.doesNotMatch(cssSrc, /transition:[^\n;]*backdrop-filter/i, 'styles.css must never animate backdrop-filter');
  assert.doesNotMatch(cssSrc, /transition:\s*all\b/i, 'styles.css must never use transition: all');
  assert.doesNotMatch(cssSrc, /\.ds-wall-badge[\s\S]{0,300}backdrop-filter:\s*blur/i, '.ds-wall-badge must not stack blur layers');
  assert.doesNotMatch(cssSrc, /\.ds-stage-foot[\s\S]{0,300}backdrop-filter:\s*blur/i, '.ds-stage-foot must not stack blur layers');
  assert.match(cssSrc, /\.ds-micro-card[\s\S]{0,400}content-visibility:\s*auto/);
  assert.match(cssSrc, /\.ds-micro-card\.is-hidden/);
  assert.match(cssSrc, /\.ds-body\.is-scrolling/);
  assert.match(cssSrc, /\.ds-stage-wrap\.is-dragging/);

  // De-AI visual craft guards: zero decorative emojis in Studio UI chrome, tabular-nums, 45deg chart hatch
  assert.doesNotMatch(appSrc, /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u, 'Studio UI app.mjs must contain zero decorative emojis');
  assert.match(cssSrc, /font-variant-numeric:\s*tabular-nums/);
  assert.match(cssSrc, /repeating-linear-gradient\(\s*-45deg/);

  // In-place filtering & rAF sliced mount queue present
  assert.match(appSrc, /function applyMicroFilterInPlace\(/);
  assert.match(appSrc, /function applyReqFilterInPlace\(/);
  assert.match(appSrc, /LIVE_MICRO_MOUNT_QUEUE/);
});

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c ^= buf[i];
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

async function makeSyntheticPng({ width = 16, height = 16, colorType = 6, pixelAt }) {
  const { deflateSync } = await import('node:zlib');
  const bpp = colorType === 6 ? 4 : 2;
  const raw = Buffer.alloc(height * (1 + width * bpp));
  for (let y = 0; y < height; y += 1) {
    const rowOff = y * (1 + width * bpp);
    raw[rowOff] = 0; // filter None
    for (let x = 0; x < width; x += 1) {
      const pOff = rowOff + 1 + x * bpp;
      const px = pixelAt(x, y);
      if (colorType === 6) {
        raw[pOff] = px[0];
        raw[pOff + 1] = px[1];
        raw[pOff + 2] = px[2];
        raw[pOff + 3] = px[3];
      } else {
        raw[pOff] = px[0];
        raw[pOff + 1] = px[1];
      }
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = colorType;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk('IHDR', ihdr),
    pngChunk('tEXt', Buffer.from('Software\0DreamSkinPrismTestSyntheticPngIcon', 'ascii')),
    pngChunk('IDAT', deflateSync(raw)),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

test('R1+R2+R4 UI regression guards: micro card fixed geometry, cross-tab ds-scrolling, LG slider commitField/dedup/saturate, and light-theme icon contrast', () => {
  const cssSrc = readFileSync(new URL('../src/studio-ui/styles.css', import.meta.url), 'utf8');
  const appSrc = readFileSync(new URL('../src/studio-ui/app.mjs', import.meta.url), 'utf8');

  // R1: Fixed 200px micro card height, explicit 224px 200px intrinsic size (no auto), 2-line clamp, cross-tab 110ms scroll debounce
  assert.match(cssSrc, /\.ds-micro-card\s*\{[\s\S]{0,400}height:\s*200px;/);
  assert.match(cssSrc, /\.ds-shell\s+\.ds-section\s+\.ds-micro-card\s*\{[\s\S]{0,400}height:\s*200px;/);
  assert.match(cssSrc, /\.ds-micro-card\s*\{[\s\S]{0,400}content-visibility:\s*auto;/);
  assert.match(cssSrc, /\.ds-micro-card\s*\{[\s\S]{0,400}contain-intrinsic-size:\s*224px 200px;/);
  assert.match(cssSrc, /\.ds-shell\s+\.ds-section\s+\.ds-micro-card\s*\{[\s\S]{0,400}contain-intrinsic-size:\s*224px 200px;/);
  const microCardBlocks = cssSrc.match(/\.ds-micro-card\s*\{[^}]*\}/g) || [];
  assert.ok(microCardBlocks.length >= 2, 'must define .ds-micro-card rules');
  for (const blk of microCardBlocks) {
    assert.doesNotMatch(blk, /contain-intrinsic-size:\s*auto\b/i, '.ds-micro-card contain-intrinsic-size must not use auto');
  }
  assert.match(cssSrc, /\.ds-micro-desc\s*\{[\s\S]{0,300}-webkit-line-clamp:\s*2;/);
  assert.match(cssSrc, /\.ds-micro-stage\s*\{[\s\S]{0,300}flex-shrink:\s*0;/);
  assert.match(cssSrc, /\.ds-micro-card\.is-hidden\s*\{[\s\S]{0,120}display:\s*none\s*!important;/);
  assert.match(cssSrc, /html\.ds-scrolling\s+\.ds-micro-grid\s*\{[\s\S]{0,120}pointer-events:\s*none\s*!important;/);
  assert.match(cssSrc, /\.ds-stage-wrap\s+\.lg-glass-regular\s*\{[\s\S]{0,120}corner-shape:\s*round\s*!important;/);
  assert.match(cssSrc, /\.ds-body\s*\{[\s\S]{0,300}will-change:\s*scroll-position;/);
  assert.match(cssSrc, /\.ds-body\s*\{[\s\S]{0,300}transform:\s*translateZ\(0\);/);
  assert.match(cssSrc, /html\.ds-scrolling\s+\.ds-body\s+\[data-skin="liquid-glass"\][\s\S]{0,200}backdrop-filter:\s*none\s*!important/);
  assert.match(appSrc, /function resolveDownscaledImage\(/);
  assert.match(appSrc, /function hydrateHomeMedia\(/);
  assert.match(appSrc, /function flushPendingIoStates\(/);
  assert.match(appSrc, /LIVE_MICRO_IS_SCROLLING \|\| \(now - LAST_BODY_SCROLL_MS\) < 120 \|\| now < LIVE_MICRO_MOUNT_HOLD_UNTIL/);

  const scrollListenerFn = appSrc.match(/function bindBodyScrollListener\([\s\S]*?\n  \}/);
  assert.ok(scrollListenerFn, 'bindBodyScrollListener must exist');
  assert.match(scrollListenerFn[0], /document\.documentElement\.classList\.add\('ds-scrolling'\)/);
  assert.match(scrollListenerFn[0], /document\.documentElement\.classList\.remove\('ds-scrolling'\)/);
  assert.match(scrollListenerFn[0], /bodyEl\.classList\.add\('is-scrolling'\)/);
  assert.match(scrollListenerFn[0], /bodyEl\.classList\.remove\('is-scrolling'\)/);
  assert.match(scrollListenerFn[0], /,\s*110\s*\)/);
  const renderMainFn = appSrc.match(/function renderMainOnly\([\s\S]*?\n  \}/);
  const renderFn = appSrc.match(/function render\([\s\S]*?\n  \}/);
  assert.ok(renderMainFn && renderFn, 'renderMainOnly and render must exist');
  assert.match(renderMainFn[0], /bindBodyScrollListener\(/);
  assert.match(renderFn[0], /bindBodyScrollListener\(/);
  assert.match(appSrc, /pendingIoStates/);
  assert.match(appSrc, /count < 1 && \(performance\.now\(\) - t0\) < 3/);

  // R2: commitField control, shared LIVE_LG_STATE without stale snapshot overwrite, commit dedup, and saturate(1.32) restore
  const updateFn = appSrc.match(/function updateLiveLiquidGlassSvg\([\s\S]*?\n  \}/);
  assert.ok(updateFn, 'updateLiveLiquidGlassSvg must exist');
  assert.match(updateFn[0], /commitField = !opts \|\| opts\.commitField !== false/);
  assert.match(updateFn[0], /if \(commitField && LG_SVG_CACHE\.feImageEl\)/);
  assert.match(appSrc, /updateLiveLiquidGlassSvg\(LIVE_LG_STATE,\s*\{\s*commitField:\s*false\s*\}\)/);
  assert.match(appSrc, /updateLiveLiquidGlassSvg\(LIVE_LG_STATE,\s*\{\s*commitField:\s*true\s*\}\)/);

  const lgRangeBlock = appSrc.match(/root\.querySelectorAll\('input\[data-lg-range\]'\)\.forEach\([\s\S]*?\n    \}\);/);
  assert.ok(lgRangeBlock, 'input[data-lg-range] handler block must exist');
  assert.match(lgRangeBlock[0], /LIVE_LG_STATE\[prop\]\s*=/);
  assert.doesNotMatch(lgRangeBlock[0], /currentConfig\(\)/, 'LG slider drag must share LIVE_LG_STATE instead of stale currentConfig snapshots');
  assert.match(lgRangeBlock[0], /serialized !== LAST_COMMITTED_LG_JSON/);
  for (const ev of ['pointerup', 'pointercancel', 'blur', 'change']) {
    assert.match(lgRangeBlock[0], new RegExp(`addEventListener\\('${ev}'`), `LG slider must handle ${ev}`);
  }

  const sliderBlock = appSrc.match(/root\.querySelectorAll\('input\[data-slider\]'\)\.forEach\([\s\S]*?\n    \}\);/);
  assert.ok(sliderBlock, 'input[data-slider] handler block must exist');
  assert.match(sliderBlock[0], /function restoreBlurSaturate\([\s\S]{0,200}saturate\(1\.32\)/);
  assert.match(sliderBlock[0], /finalVal !== lastCommittedVal/);
  for (const ev of ['pointerup', 'pointercancel', 'blur', 'change']) {
    assert.match(sliderBlock[0], new RegExp(`addEventListener\\('${ev}'[\\s\\S]{0,60}finishSliderDrag`), `slider must restore saturate(1.32) on ${ev}`);
  }

  // R4: Light-theme contrast rules, 4-corner + border-ratio + transparent/solid thresholds in canvas detector, X-Prism-Icon-Tone header, and --lg-foreground sync
  assert.match(cssSrc, /html\[data-prism-theme="light"\]\s+\.ds-app-icon-wrap/);
  assert.match(cssSrc, /html\[data-prism-theme="light"\]\s+img\[data-icon-tone="mono-light"\][\s\S]{0,120}brightness\(0\)/);
  assert.match(cssSrc, /html\[data-prism-theme="dark"\]\s+img\[data-icon-tone="mono-dark"\][\s\S]{0,120}invert\(1\)/);
  assert.match(cssSrc, /html\[data-prism-theme="light"\]\s+\.ds-btn\.success[\s\S]{0,120}color:\s*#ffffff;/);

  const daemonSrc = readFileSync(new URL('../src/studio-daemon.mjs', import.meta.url), 'utf8');
  assert.match(daemonSrc, /Access-Control-Expose-Headers':\s*'X-Prism-Icon-Tone'/);
  assert.match(daemonSrc, /'X-Prism-Icon-Tone':\s*iconRes\.tone/);

  const iconToneFn = appSrc.match(/function detectAndApplyIconTone\([\s\S]*?\n  \}/);
  assert.ok(iconToneFn, 'detectAndApplyIconTone must exist');
  assert.match(iconToneFn[0], /cornersTransparent/);
  assert.match(iconToneFn[0], /\(borderOpaqueCount \/ borderTotal\) < 0\.35/);
  assert.match(iconToneFn[0], /transparentRatio >= 0\.24 && solidRatio <= 0\.65/);
  assert.match(iconToneFn[0], /\(bboxTransparent \/ bboxTotal\) >= 0\.14/);

  const ambientFn = appSrc.match(/function applyAmbientAccent\([\s\S]*?\n  \}/);
  assert.ok(ambientFn, 'applyAmbientAccent must exist');
  assert.match(ambientFn[0], /--lg-foreground',\s*isLightScheme\s*\?\s*'#141820'\s*:\s*'#f2f5fa'/);
});

test('R3+R4 runtime contracts: getDbFileSig size, large-DB deferred async idx=0 parse, 0-dirty reconcile exits scanning, route cache + onClose rmSync, and PNG monochrome detection', async () => {
  const {
    getDbFileSig,
    scanAntigravityConversationDbs,
    aggregateUsage,
    registerRoutes,
  } = await import('../src/analytics/usage-aggregator.mjs');
  const { detectPngMonochromeTone, resolveAppIcon } = await import('../src/core/app-icons.mjs');
  const { DatabaseSync } = await import('node:sqlite');
  const { encodeVarint } = await import('../src/analytics/ag-protobuf.mjs');

  // R3/R4 Part A: detectPngMonochromeTone across RGBA (6), Grayscale+Alpha (4), dark, color, and opaque/card-backdrop PNGs
  // Hollow monochrome glyph inside 16x16 (has >= 14% transparent gaps within its tight bounding box, like real line icons)
  const inGlyph = (x, y) => x >= 3 && x <= 12 && y >= 3 && y <= 12 && !(x >= 5 && x <= 10 && y >= 5 && y <= 10);
  const rgbaLight = await makeSyntheticPng({
    colorType: 6,
    pixelAt: (x, y) => (inGlyph(x, y) ? [255, 255, 255, 255] : [0, 0, 0, 0]),
  });
  const grayLight = await makeSyntheticPng({
    colorType: 4,
    pixelAt: (x, y) => (inGlyph(x, y) ? [255, 255] : [0, 0]),
  });
  const rgbaDark = await makeSyntheticPng({
    colorType: 6,
    pixelAt: (x, y) => (inGlyph(x, y) ? [10, 12, 14, 255] : [0, 0, 0, 0]),
  });
  const grayDark = await makeSyntheticPng({
    colorType: 4,
    pixelAt: (x, y) => (inGlyph(x, y) ? [16, 255] : [0, 0]),
  });
  const rgbaColor = await makeSyntheticPng({
    colorType: 6,
    pixelAt: (x, y) => (!inGlyph(x, y) ? [0, 0, 0, 0] : (x < 8 ? [240, 40, 40, 255] : [40, 180, 255, 255])),
  });
  const opaqueBackdrop = await makeSyntheticPng({
    colorType: 6,
    pixelAt: (x, y) => (inGlyph(x, y) ? [255, 255, 255, 255] : [15, 23, 42, 255]),
  });
  // Dark rounded-rect card (transparent corners, but solidRatio > 0.65) must stay 'color'
  const roundedDarkCard = await makeSyntheticPng({
    colorType: 6,
    pixelAt: (x, y) => {
      const corner = (x <= 1 || x >= 14) && (y <= 1 || y >= 14);
      if (corner) return [0, 0, 0, 0];
      return inGlyph(x, y) ? [220, 230, 240, 255] : [15, 23, 42, 255];
    },
  });

  // 32x32 dark rounded card with 4px transparent margin (90% dark backdrop + 10% white glyph) must stay 'color'
  const paddedDarkCard = await makeSyntheticPng({
    width: 32,
    height: 32,
    colorType: 6,
    pixelAt: (x, y) => {
      if (x < 4 || x >= 28 || y < 4 || y >= 28) return [0, 0, 0, 0];
      const corner = (x <= 5 || x >= 26) && (y <= 5 || y >= 26);
      if (corner) return [0, 0, 0, 0];
      const glyph = x >= 13 && x <= 18 && y >= 11 && y <= 20;
      return glyph ? [255, 255, 255, 255] : [15, 23, 42, 255];
    },
  });

  assert.equal(detectPngMonochromeTone(rgbaLight), 'mono-light');
  assert.equal(detectPngMonochromeTone(grayLight), 'mono-light');
  assert.equal(detectPngMonochromeTone(rgbaDark), 'mono-dark');
  assert.equal(detectPngMonochromeTone(grayDark), 'mono-dark');
  assert.equal(detectPngMonochromeTone(rgbaColor), 'color');
  assert.equal(detectPngMonochromeTone(opaqueBackdrop), 'color');
  assert.equal(detectPngMonochromeTone(roundedDarkCard), 'color');
  assert.equal(detectPngMonochromeTone(paddedDarkCard), 'color');
  assert.equal(detectPngMonochromeTone(Buffer.from('not-a-png')), 'color');

  // Cross-midnight timezone guard: 2026-12-15T00:05:00+08:00 (UTC 2026-12-14) must NOT attribute yesterday to todayTokens or last bucket
  const midnightRef = new Date('2026-12-15T00:05:00+08:00');
  const localYmd = `${midnightRef.getFullYear()}-${String(midnightRef.getMonth() + 1).padStart(2, '0')}-${String(midnightRef.getDate()).padStart(2, '0')}`;
  const prevLocalDt = new Date(midnightRef.getTime() - 86400000);
  const prevLocalYmd = `${prevLocalDt.getFullYear()}-${String(prevLocalDt.getMonth() + 1).padStart(2, '0')}-${String(prevLocalDt.getDate()).padStart(2, '0')}`;
  const targetYesterday = localYmd !== '2026-12-14' ? '2026-12-14' : prevLocalYmd;
  const midnightUsage = aggregateUsage({
    days182: [{ date: targetYesterday, tokensByFamily: { claude: 4200, gemini: 1800, gpt: 0, other: 0 }, cacheRead: 1000, promptTokens: 5000, calls: 3 }],
    stackedRange: '14d',
    referenceDate: midnightRef,
  });
  assert.equal(midnightUsage.todayTokens, 0, 'cross-midnight local date must not misattribute yesterday as todayTokens');
  assert.equal(midnightUsage.stackedSeries[midnightUsage.stackedSeries.length - 1].total, 0, 'last stackedSeries bucket must be 0');

  const tmp = mkdtempSync(join(tmpdir(), 'ds-r3-r4-'));
  try {
    // Verify resolveAppIcon propagates tone from cached native PNG and defaults fallback SVG to 'color'
    const iconDataDir = join(tmp, 'icon-data');
    mkdirSync(join(iconDataDir, 'app-icons'), { recursive: true });
    writeFileSync(join(iconDataDir, 'app-icons', 'codex-synth.png'), rgbaLight);
    const resolvedPng = await resolveAppIcon({ app: { id: 'codex-synth' }, dataDir: iconDataDir });
    assert.equal(resolvedPng.source, 'native-png');
    assert.equal(resolvedPng.tone, 'mono-light');
    const resolvedSvg = await resolveAppIcon({ app: { id: 'codex' }, dataDir: iconDataDir });
    assert.equal(resolvedSvg.source, 'fallback-svg');
    assert.equal(resolvedSvg.tone, 'color');

    // Helper to build Antigravity-compatible SQLite DBs
    const fVarint = (fn, val) => Buffer.concat([encodeVarint((fn << 3) | 0), encodeVarint(val)]);
    const fBytes = (fn, buf) => {
      const b = Buffer.isBuffer(buf) ? buf : Buffer.from(String(buf), 'utf8');
      return Buffer.concat([encodeVarint((fn << 3) | 2), encodeVarint(b.length), b]);
    };
    const nowSec = Math.floor(Date.now() / 1000);
    const makeGenBlob = (inTok, outTok) => {
      const usageBuf = Buffer.concat([fVarint(2, inTok), fVarint(3, outTok)]);
      const chatBuf = Buffer.concat([fBytes(4, usageBuf), fBytes(11, fVarint(1, 1)), fBytes(12, fVarint(1, 2)), fBytes(21, 'Gemini 4 Neon')]);
      return Buffer.concat([fBytes(1, chatBuf), fBytes(2, encodeVarint(1))]);
    };
    const stepMeta = fBytes(1, fVarint(1, nowSec));

    // R3 Part B: getDbFileSig returns valid size & WAL signal
    const sigDir = join(tmp, 'sig');
    mkdirSync(sigDir, { recursive: true });
    const sigDbPath = join(sigDir, 'sample.db');
    writeFileSync(sigDbPath, Buffer.alloc(2048, 0x41));
    const sigNoWal = getDbFileSig(sigDbPath);
    assert.ok(sigNoWal && sigNoWal.size === 2048);
    assert.equal(sigNoWal.hasNonEmptyWal, false);
    writeFileSync(`${sigDbPath}-wal`, Buffer.alloc(512, 0x42));
    assert.equal(getDbFileSig(sigDbPath, true).hasNonEmptyWal, true);
    assert.equal(getDbFileSig(sigDbPath, false).hasNonEmptyWal, false);
    assert.equal(getDbFileSig(join(sigDir, 'missing.db')), null);

    // R3 Part C: 0-dirty-DB reconciliation exits scanning: true -> scanning: false
    const cleanConvDir = join(tmp, 'clean-convs');
    const cleanV5Dir = join(tmp, 'clean-v5');
    mkdirSync(cleanConvDir, { recursive: true });
    mkdirSync(cleanV5Dir, { recursive: true });
    const cleanCid = 'aaaaaaaa-1111-2222-3333-444444444444';
    const cleanDb = new DatabaseSync(join(cleanConvDir, `${cleanCid}.db`));
    cleanDb.exec('CREATE TABLE gen_metadata (idx INTEGER PRIMARY KEY, data BLOB); CREATE TABLE steps (idx INTEGER PRIMARY KEY, step_type INTEGER, metadata BLOB);');
    cleanDb.prepare('INSERT INTO gen_metadata (idx, data) VALUES (?, ?)').run(0, makeGenBlob(500, 100));
    cleanDb.prepare('INSERT INTO steps (idx, step_type, metadata) VALUES (?, ?, ?)').run(1, 15, stepMeta);
    cleanDb.close();
    const cleanCacheFile = join(cleanV5Dir, 'usage-cache-v1.json');
    // Populate disk cache without populating _dirWorklistCache (syncParseBudgetMs: 0)
    const warm0 = scanAntigravityConversationDbs(cleanConvDir, { cacheFile: cleanCacheFile, syncParseBudgetMs: 0 });
    assert.equal(warm0.sourceStats.parsedDbs, 1);

    const cleanLifecycle = { aborted: false, timers: new Set(), cancelWaiters: new Set(), activeTasks: new Set() };
    const firstBudgetScan = scanAntigravityConversationDbs(cleanConvDir, { cacheFile: cleanCacheFile, syncParseBudgetMs: 45, lifecycle: cleanLifecycle });
    assert.equal(firstBudgetScan.sourceStats.scanning, true, 'initial un-reconciled scan starts with scanning: true');
    let settledClean = firstBudgetScan;
    for (let i = 0; i < 40 && settledClean.sourceStats.scanning; i += 1) {
      await new Promise((r) => setTimeout(r, 25));
      settledClean = scanAntigravityConversationDbs(cleanConvDir, { cacheFile: cleanCacheFile, syncParseBudgetMs: 45, lifecycle: cleanLifecycle });
    }
    assert.equal(settledClean.sourceStats.scanning, false, '0-dirty-DB reconciliation must exit scanning: true');
    cleanLifecycle.aborted = true;

    // R3 Part D: Large DB (>= 8MB) skips sync parse on first-paint budget & async pagination reads idx=0
    const largeConvDir = join(tmp, 'large-convs');
    const largeV5Dir = join(tmp, 'large-v5');
    mkdirSync(largeConvDir, { recursive: true });
    mkdirSync(largeV5Dir, { recursive: true });
    const smallCid = 'bbbbbbbb-1111-2222-3333-444444444444';
    const smallDb = new DatabaseSync(join(largeConvDir, `${smallCid}.db`));
    smallDb.exec('CREATE TABLE gen_metadata (idx INTEGER PRIMARY KEY, data BLOB); CREATE TABLE steps (idx INTEGER PRIMARY KEY, step_type INTEGER, metadata BLOB);');
    smallDb.prepare('INSERT INTO gen_metadata (idx, data) VALUES (?, ?)').run(0, makeGenBlob(300, 100));
    smallDb.prepare('INSERT INTO steps (idx, step_type, metadata) VALUES (?, ?, ?)').run(1, 15, stepMeta);
    smallDb.close();
    const largeCacheFile = join(largeV5Dir, 'usage-cache-v1.json');
    scanAntigravityConversationDbs(largeConvDir, { cacheFile: largeCacheFile, syncParseBudgetMs: 0 });

    const bigCid = 'cccccccc-1111-2222-3333-444444444444';
    const bigDbPath = join(largeConvDir, `${bigCid}.db`);
    const bigDb = new DatabaseSync(bigDbPath);
    bigDb.exec('CREATE TABLE gen_metadata (idx INTEGER PRIMARY KEY, data BLOB); CREATE TABLE steps (idx INTEGER PRIMARY KEY, step_type INTEGER, metadata BLOB); CREATE TABLE pad (id INTEGER PRIMARY KEY, b BLOB);');
    bigDb.prepare('INSERT INTO gen_metadata (idx, data) VALUES (?, ?)').run(0, makeGenBlob(2000, 500));
    bigDb.prepare('INSERT INTO steps (idx, step_type, metadata) VALUES (?, ?, ?)').run(1, 15, stepMeta);
    bigDb.prepare('INSERT INTO pad (id, b) VALUES (?, zeroblob(?))').run(1, 8600000);
    bigDb.close();
    assert.ok(getDbFileSig(bigDbPath).size >= 8 * 1024 * 1024);

    const routeDir = join(tmp, 'route-v4');
    mkdirSync(routeDir, { recursive: true });
    const routes = [];
    const closeHandlers = [];
    registerRoutes({
      dataDir: routeDir,
      v5Dir: largeV5Dir,
      rootDir: tmp,
      antigravityConversationsDir: largeConvDir,
      getV5Store: () => ({}),
      addRoute: (method, routePath, handler) => routes.push({ method, path: routePath, handler }),
      onClose: (fn) => closeHandlers.push(fn),
    });
    const getUsage = routes.find((r) => r.method === 'GET' && r.path === '/api/analytics/usage');
    assert.ok(getUsage);

    const callUsage = async (query = '') => {
      let payload = null;
      const t0 = performance.now();
      await getUsage.handler(null, null, {
        url: new URL(`http://127.0.0.1/api/analytics/usage${query}`),
        sendJson: (_s, p) => { payload = p; },
      });
      return { payload, ms: performance.now() - t0 };
    };

    const first = await callUsage('?range=14d');
    assert.equal(first.payload.usage.sourceStats.parsedDbs, 0, 'large dirty DB must skip sync parse on first-paint budget');
    assert.equal(first.payload.usage.sourceStats.scanning, true);
    assert.ok(first.payload.usage.sourceStats.remainingDbs >= 1);

    let polled = first.payload.usage;
    for (let i = 0; i < 60 && polled.sourceStats.scanning; i += 1) {
      await new Promise((r) => setTimeout(r, 30));
      polled = (await callUsage('?range=14d')).payload.usage;
    }
    assert.equal(polled.sourceStats.scanning, false, 'background async parser must finish large DB');
    assert.equal(polled.sourceStats.cachedDbs, 2);
    // smallDb (300+100=400) + bigDb idx=0 (2000+500=2500) = 2900 tokens
    assert.equal(polled.totalTokens, 2900, 'async paginated parser must include idx=0 row');

    // Route-level _aggregateCache warm hit should be very fast
    const warm1 = await callUsage('?range=14d');
    const warm2 = await callUsage('?range=14d');
    assert.equal(warm2.payload.usage.totalTokens, 2900);
    assert.ok(warm2.ms < 30, `route warm hit took ${warm2.ms.toFixed(2)}ms (expected < 30ms)`);
    assert.equal(warm1.payload.usage.totalCalls, 2);

    // Ensure onClose aborts/waits cleanly and frees all SQLite handles so Windows rmSync has zero EBUSY
    for (const fn of closeHandlers) await fn();

    // R3 Part E: Pure cold start (no existing cacheFile) with >= 8MB DB skips sync parse and cleans up via lifecycle
    const pureColdConvDir = join(tmp, 'pure-cold-convs');
    const pureColdV5Dir = join(tmp, 'pure-cold-v5');
    mkdirSync(pureColdConvDir, { recursive: true });
    mkdirSync(pureColdV5Dir, { recursive: true });
    const pureColdCid = 'dddddddd-1111-2222-3333-444444444444';
    const pureColdDb = new DatabaseSync(join(pureColdConvDir, `${pureColdCid}.db`));
    pureColdDb.exec('CREATE TABLE gen_metadata (idx INTEGER PRIMARY KEY, data BLOB); CREATE TABLE steps (idx INTEGER PRIMARY KEY, step_type INTEGER, metadata BLOB); CREATE TABLE pad (id INTEGER PRIMARY KEY, b BLOB);');
    pureColdDb.prepare('INSERT INTO gen_metadata (idx, data) VALUES (?, ?)').run(0, makeGenBlob(1500, 300));
    pureColdDb.prepare('INSERT INTO steps (idx, step_type, metadata) VALUES (?, ?, ?)').run(1, 15, stepMeta);
    pureColdDb.prepare('INSERT INTO pad (id, b) VALUES (?, zeroblob(?))').run(1, 8600000);
    pureColdDb.close();
    const pureColdCacheFile = join(pureColdV5Dir, 'usage-cache-v1.json');
    assert.equal(existsSync(pureColdCacheFile), false);
    const coldLifecycle = { aborted: false, timers: new Set(), cancelWaiters: new Set(), activeTasks: new Set() };
    const coldFirst = scanAntigravityConversationDbs(pureColdConvDir, { cacheFile: pureColdCacheFile, syncParseBudgetMs: 45, lifecycle: coldLifecycle });
    assert.equal(coldFirst.sourceStats.parsedDbs, 0, 'pure cold start >= 8MB DB must skip sync parse');
    assert.equal(coldFirst.sourceStats.scanning, true);
    assert.equal(coldFirst.sourceStats.remainingDbs, 1);
    let coldSettled = coldFirst;
    for (let i = 0; i < 60 && coldSettled.sourceStats.scanning; i += 1) {
      await new Promise((r) => setTimeout(r, 30));
      coldSettled = scanAntigravityConversationDbs(pureColdConvDir, { cacheFile: pureColdCacheFile, syncParseBudgetMs: 45, lifecycle: coldLifecycle });
    }
    assert.equal(coldSettled.sourceStats.scanning, false);
    assert.equal(coldSettled.sourceStats.cachedDbs, 1);
    coldLifecycle.aborted = true;
    for (const t of coldLifecycle.timers) clearTimeout(t);
    for (const w of coldLifecycle.cancelWaiters) { try { w(); } catch {} }
    if (coldLifecycle.activeTasks.size > 0) await Promise.allSettled([...coldLifecycle.activeTasks]);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});
