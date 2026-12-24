// Multi-App Silent Guardian & Gentle CDP Orchestrator (DreamSkin Prism v4).
// Handles cached fast app-status, background slow-app polling, conflict gating,
// semantic parts health check + compat degrade, gentle CDP injection/restore, and focus-freeze push.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { listRuntimeProfiles, appRuntimeById } from './app-runtime.mjs';
import { collectAppsStatusAsync } from './apps-status.mjs';
import { debugPortOf, listProcessesAsync } from './app-process.mjs';
import { conflictToolsOf, detectForeignStyles, detectInstalledPluginConflicts, pageStyleIdsExpr } from './conflicts.mjs';
import { evaluateHealth, partChecksOf, partsProbeExpr } from './health.mjs';
import {
  buildCleanupGeometricHealExpr,
  buildLiveRadarAndHealExpr,
  classifyHostAccessHealth,
  evaluateRadarReport,
} from './self-healing-radar.mjs';
import { compatRecordOf, writeCompatRecord } from '../store/compat.mjs';
import { compileAdapterPrismCss } from '../theme/prism-bridge.mjs';
import { buildClientSkinPayload, buildStaticCssSheet, getHostPanelScript, getHostSkinScript } from '../prism/host/index.mjs';
import { createDshPluginChannel, dshPluginChannel } from '../channels/dsh-plugin.mjs';
import {
  defaultPortForApp,
  evaluateTargetEphemeral,
  listCdpTargets,
  probeCdpPort,
  readDevToolsActivePort,
  selectHubTargets,
} from '../prism/cdp/gentle-cdp.mjs';
import { createMultiAppCanary } from '../prism/cdp/canary.mjs';
import { resolveAppEffectiveConfig, resolveSkinComposition } from '../prism/shared/schema.mjs';

const EXPLICIT_LIGHT_SCHEMES = new Set([
  'codex-pure-white',
  'codex-light',
  'daylight-crystal',
  'warm-alabaster',
  'rhine-warm',
]);
const EXPLICIT_DARK_SCHEMES = new Set([
  'codex-dark',
  'rhine-dark',
]);

function resolveCompiledIsDark(cfg) {
  const mode = String(cfg?.themeMode || 'auto').toLowerCase();
  if (mode === 'light') return false;
  if (mode === 'dark') return true;
  const scheme = String(cfg?.colorScheme || '').toLowerCase();
  if (EXPLICIT_LIGHT_SCHEMES.has(scheme)) return false;
  if (EXPLICIT_DARK_SCHEMES.has(scheme)) return true;
  return true;
}

export function createMultiAppGuardian({
  dataDir,
  v5Dir = '',
  legacyRootDir = '',
  dshPlugin = null,
  antigravityCdp = null,
  getV4Store,
  getV5Store,
  getActiveItemForApp,
  getMediaOrigin,
  focusArbiter,
  guardianHooks = [],
  skipInitialScan = false,
} = {}) {
  const readStore = typeof getV5Store === 'function' ? getV5Store : getV4Store;
  const effectiveV5Dir = v5Dir || dataDir;
  const hasValidWallpaperItem = (item) => Boolean(
    item && (item.mediaUrl || item.thumbUrl || item.webUrl || item.filePath || item.dataUrl || item.url),
  );
  let cachedAgCdp = antigravityCdp;
  async function getAntigravityCdp() {
    if (cachedAgCdp) return cachedAgCdp;
    try {
      const mod = await import('../prism/cdp/antigravity-cdp.mjs');
      if (typeof mod.createAntigravityCdpController === 'function') {
        cachedAgCdp = mod.createAntigravityCdpController({ dataDir: effectiveV5Dir });
      } else {
        cachedAgCdp = mod;
      }
    } catch {
      cachedAgCdp = null;
    }
    return cachedAgCdp;
  }
  const dshChannel =
    dshPlugin ||
    (legacyRootDir
      ? createDshPluginChannel({
          dataDir: (id) => {
            const dir = join(legacyRootDir, id);
            mkdirSync(dir, { recursive: true });
            return dir;
          },
        })
      : dshPluginChannel);
  const cacheFile = join(dataDir, 'apps-status-cache.json');
  const canary = createMultiAppCanary({ dataDir });
  const profiles = listRuntimeProfiles();
  const profileById = new Map(profiles.map((p) => [p.id, p]));
  const attachedTargets = new Map(); // appId -> { port, wsUrl, sessionId, lastAppliedSig, dynamic }
  const radarReports = new Map(); // appId -> latest radarReport
  const shortcutPatchedCache = new Map(); // appId -> boolean
  let appsCache = loadInitialCache();
  let refreshing = null;
  let pollingInFlight = null;
  let pollTimer = null;
  let stopped = false;

  function loadInitialCache() {
    try {
      if (existsSync(cacheFile)) {
        const parsed = JSON.parse(readFileSync(cacheFile, 'utf8'));
        if (Array.isArray(parsed?.apps) && parsed.apps.length > 0) {
          return mergeProfilesWithCached(parsed.apps);
        }
      }
    } catch {}
    return mergeProfilesWithCached([]);
  }

  function mergeProfilesWithCached(cachedRows) {
    const byId = new Map((cachedRows || []).map((r) => [r.id, r]));
    return profiles.map((p) => {
      const prev = byId.get(p.id) || {};
      const pluginConflicts = detectInstalledPluginConflicts({ app: p });
      return {
        id: p.id,
        name: p.name,
        channel: p.channel,
        testedVersions: p.testedVersions || [],
        defaultPort: p.prism?.defaultDebugPort || defaultPortForApp(p.id),
        browserHoleSupport: Boolean(p.prism?.browserHoleSupport),
        installed: Boolean(prev.installed),
        running: Boolean(prev.running),
        debugPort: Number(prev.debugPort) || 0,
        exe: String(prev.exe || ''),
        skinActive: Boolean(prev.skinActive),
        mode: prev.mode || 'full',
        appVersion: String(prev.appVersion || ''),
        state: prev.state || 'not-running',
        pluginConflicts,
        canary: canary.status(p.id),
        attached: attachedTargets.has(p.id),
      };
    });
  }

  function listAppsFast() {
    const store = readStore();
    return appsCache.map((row) => {
      const appCfg = store.apps?.[row.id];
      const eff = resolveAppEffectiveConfig(store, row.id);
      const skinEnabled = appCfg ? appCfg.skinEnabled !== false : true;
      const profile = profileById.get(row.id);
      const pluginConflicts = profile && Array.isArray(profile.conflicts) && profile.conflicts.length > 0
        ? detectInstalledPluginConflicts({ app: profile })
        : (row.pluginConflicts || []);
      const hasPluginConflict = pluginConflicts.length > 0;
      const activeItem = typeof getActiveItemForApp === 'function' ? getActiveItemForApp(row.id, eff) : null;
      const hasValidWallpaper = hasValidWallpaperItem(activeItem);
      const composition = resolveSkinComposition(eff, {
        appId: row.id,
        adapterMode: row.mode || 'full',
        hasWallpaper: hasValidWallpaper,
        hasPluginConflict,
        forceTakeover: false,
      });
      const attached = attachedTargets.has(row.id);
      const shortcutPatched = shortcutPatchedCache.has(row.id)
        ? Boolean(shortcutPatchedCache.get(row.id))
        : Boolean(row.shortcutPatched);
      const accessHealth = classifyHostAccessHealth({
        appId: row.id,
        nativePlugin: row.id === 'dsh' && Boolean(row.pluginInstalled || row.channel === 'dsh-plugin'),
        running: Boolean(row.running),
        cdpReachable: Boolean(row.debugPort > 0 || attached),
        shortcutPatched,
        coexistYield: Boolean(composition.yielded),
        coexistOwner: pluginConflicts[0]?.id || '',
      });
      return {
        ...row,
        pluginConflicts,
        skinEnabled,
        inheritGlobal: appCfg ? appCfg.inheritGlobal !== false : true,
        activeWallpaperId: eff.activeWallpaperId || '',
        colorScheme: eff.colorScheme,
        preset: eff.preset,
        skinMode: eff.skinMode || 'hybrid',
        effectiveMode: composition.effectiveMode || (hasPluginConflict ? 'coexist-yield' : 'active'),
        coexistYield: Boolean(composition.yielded),
        modules: eff.modules,
        composition,
        canary: canary.status(row.id),
        attached,
        shortcutPatched,
        accessHealth,
        radarReport: radarReports.get(row.id) || null,
      };
    });
  }

  async function refreshAppsStatus() {
    if (refreshing) return refreshing;
    refreshing = (async () => {
      try {
        const res = await collectAppsStatusAsync();
        appsCache = mergeProfilesWithCached(res.apps || []);
        try {
          mkdirSync(dataDir, { recursive: true });
          writeFileSync(cacheFile, JSON.stringify({ updatedAt: new Date().toISOString(), apps: appsCache }, null, 2) + '\n', 'utf8');
        } catch {}
      } catch {
        // non-fatal, keep existing cache
      }
      return listAppsFast();
    })().finally(() => {
      refreshing = null;
    });
    return refreshing;
  }

  async function resolveDebugPortForApp(profile) {
    const cached = appsCache.find((r) => r.id === profile.id);
    if (cached && cached.debugPort > 0) {
      const p = await probeCdpPort(cached.debugPort, '', 600);
      if (p.ok) return p;
    }
    if (profile.id === 'antigravity') {
      const dt = readDevToolsActivePort();
      if (dt?.port) {
        const p = await probeCdpPort(dt.port, '', 700);
        if (p.ok) return p;
      }
    }
    try {
      const running = await listProcessesAsync(profile);
      for (const proc of running) {
        const dp = debugPortOf(proc);
        if (dp > 0) {
          const p = await probeCdpPort(dp, '', 600);
          if (p.ok) return p;
        }
      }
    } catch {}
    const defPort = profile.prism?.defaultDebugPort || defaultPortForApp(profile.id);
    const p = await probeCdpPort(defPort, '', 700);
    if (p.ok) return p;
    return null;
  }

  async function findMainTargets(profile, port, host) {
    const all = await listCdpTargets(port, host);
    if (profile.id === 'antigravity') {
      const hub = selectHubTargets(all);
      if (hub.length > 0) return hub;
    }
    return all.filter((t) => profile.isMainTarget(t, port));
  }

  async function yieldOwnResourcesForConflict(appId) {
    const wasAttached = attachedTargets.has(appId);
    attachedTargets.delete(appId);
    radarReports.delete(appId);
    if (appId === 'antigravity') {
      try {
        const agCdp = await getAntigravityCdp();
        if (agCdp && typeof agCdp.disconnectAll === 'function') {
          await agCdp.disconnectAll();
        }
      } catch {}
    }
    if (wasAttached) {
      try { await restoreApp(appId); } catch {}
    }
  }

  async function applyApp(appId, { force = false, forceReconnect = false, allowPaused = false } = {}) {
    let profile;
    try {
      profile = appRuntimeById(appId);
    } catch (err) {
      return { ok: false, appId, reason: 'unknown-app', message: err.message };
    }

    const store = readStore();
    const entry = store.apps?.[appId];
    const skinEnabled = entry ? entry.skinEnabled !== false : true;
    const allowReconnect = Boolean(forceReconnect || force);
    const allowConflictBypass = false;
    if (!skinEnabled && !allowPaused) {
      return { ok: true, appId, skipped: true, reason: 'disabled-by-user' };
    }

    const pluginConflicts = detectInstalledPluginConflicts({ app: profile });
    if (pluginConflicts.length > 0) {
      await yieldOwnResourcesForConflict(appId);
      return {
        ok: true,
        appId,
        yielded: true,
        effectiveMode: 'coexist-yield',
        reason: 'coexist-yield',
        conflicts: pluginConflicts,
        message: pluginConflicts[0].message,
      };
    }

    const effCfgPre = resolveAppEffectiveConfig(store, appId);
    const activeItemPre = getActiveItemForApp(appId, effCfgPre);
    const mediaOriginPre = getMediaOrigin();

    // Antigravity: persistent bidirectional CDP strictly via antigravity-cdp.mjs (never gentle-cdp)
    if (appId === 'antigravity') {
      const agCdp = await getAntigravityCdp();
      if (!agCdp || typeof agCdp.onGuardianTick !== 'function') {
        return { ok: false, appId, reason: 'antigravity-cdp-unavailable', message: 'Antigravity CDP 控制器未就绪' };
      }
      const agComp = resolveSkinComposition(effCfgPre, {
        appId: 'antigravity',
        adapterMode: 'full',
        hasWallpaper: hasValidWallpaperItem(activeItemPre),
        hasPluginConflict: pluginConflicts.length > 0,
        forceTakeover: allowConflictBypass,
      });
      const agUserThemesDir = effectiveV5Dir ? join(effectiveV5Dir, 'themes') : '';
      const agCompiled = compileAdapterPrismCss({
        appId: 'antigravity',
        partsMap: profile.partsMap,
        extraCss: profile.extraCss,
        mode: 'full',
        composition: agComp,
        codexNativeGeometry: Boolean(effCfgPre.codexNativeGeometry),
        colorScheme: effCfgPre.colorScheme,
        rhine: effCfgPre.rhine,
        artScene: effCfgPre.artScene,
        codeHarmony: effCfgPre.codeHarmony,
        autopilot: effCfgPre.autopilot,
        config: effCfgPre,
        userThemesDir: agUserThemesDir,
        isDark: resolveCompiledIsDark(effCfgPre),
      });
      const agPayload = buildClientSkinPayload(effCfgPre, activeItemPre, mediaOriginPre, {
        skinEnabled: true,
        composition: agComp,
        userThemesDir: agUserThemesDir,
        adapterProfile: {
          appId: 'antigravity',
          mode: agCompiled.mode,
          adapterCss: agCompiled.adapterCss,
          browserHoleSupport: Boolean(profile.prism?.browserHoleSupport),
        },
      });
      const prePaintSource = [
        getHostSkinScript({
          includeChannels: true,
          includeAutoRefraction: true,
          includeObservability: true,
          config: effCfgPre,
        }),
        getHostPanelScript(),
      ].filter(Boolean).join('\n;\n');
      const payloadExpr = `window.__agyPrism ? window.__agyPrism.applyPayload(${JSON.stringify(agPayload)}) : null`;
      const res = await agCdp.onGuardianTick({
        store,
        dataDir: effectiveV5Dir,
        prePaintSource,
        payloadExpr,
        attachedTargets,
        forceTakeover: allowConflictBypass,
        coexistMode: store?.global?.startupMode === 'coexist-yield' ? 'coexist-yield' : 'standalone',
        radarChecks: partChecksOf(profile.partsMap),
        enableGeometricHeal: true,
      });
      if (res?.attached) {
        const isDynamic = ['video', 'web', 'scene', 'slideshow'].includes(String(activeItemPre?.kind || ''));
        attachedTargets.set('antigravity', { port: 0, host: '127.0.0.1', wsUrl: '', sessionId: 'antigravity-persistent', dynamic: isDynamic });
        if (res.radarReport) {
          radarReports.set('antigravity', res.radarReport);
        }
      } else {
        attachedTargets.delete('antigravity');
        if (res?.yielded) radarReports.delete('antigravity');
      }
      return {
        ok: Boolean(res?.ok !== false),
        appId: 'antigravity',
        via: 'antigravity-cdp',
        yielded: Boolean(res?.yielded),
        attached: Boolean(res?.attached),
        reason: res?.reason || '',
        radarReport: res?.radarReport || radarReports.get('antigravity') || null,
      };
    }

    // DSH NEXT native dual-half plugin channel: hot-apply without requiring CDP debug port
    let dshPluginApplied = false;
    let dshPluginComposition = null;
    if (appId === 'dsh') {
      try {
        const pst = await dshChannel.status(profile);
        if (pst.installed && pst.enabled) {
          dshPluginComposition = resolveSkinComposition(effCfgPre, {
            appId: 'dsh',
            adapterMode: 'full',
            hasWallpaper: hasValidWallpaperItem(activeItemPre),
          });
          const dshUserThemesDir = effectiveV5Dir ? join(effectiveV5Dir, 'themes') : '';
          const compiledForPlugin = compileAdapterPrismCss({
            appId: 'dsh',
            partsMap: profile.partsMap,
            extraCss: profile.extraCss,
            mode: 'full',
            composition: dshPluginComposition,
            codexNativeGeometry: Boolean(effCfgPre.codexNativeGeometry),
            colorScheme: effCfgPre.colorScheme,
            rhine: effCfgPre.rhine,
            artScene: effCfgPre.artScene,
            codeHarmony: effCfgPre.codeHarmony,
            autopilot: effCfgPre.autopilot,
            config: effCfgPre,
            userThemesDir: dshUserThemesDir,
            isDark: resolveCompiledIsDark(effCfgPre),
          });
          const pluginPayload = buildClientSkinPayload(effCfgPre, activeItemPre, mediaOriginPre, {
            skinEnabled: true,
            composition: dshPluginComposition,
            userThemesDir: dshUserThemesDir,
            adapterProfile: {
              appId: 'dsh',
              mode: compiledForPlugin.mode,
              adapterCss: compiledForPlugin.adapterCss,
              browserHoleSupport: false,
            },
          });
          const varsCss = buildStaticCssSheet(pluginPayload);
          await dshChannel.launch(profile, {
            layers: {
              vars: varsCss,
              parts: compiledForPlugin.adapterCss,
              extra: profile.extraCss || '',
            },
            payload: pluginPayload,
          });
          dshPluginApplied = true;
        }
      } catch {
        dshPluginApplied = false;
      }
    }

    const probe = await resolveDebugPortForApp(profile);
    if (!probe) {
      attachedTargets.delete(appId);
      if (dshPluginApplied) {
        return {
          ok: true,
          appId,
          via: 'dsh-plugin',
          mode: 'full',
          skinMode: dshPluginComposition?.skinMode || effCfgPre.skinMode || 'wallpaper',
          composition: dshPluginComposition,
          port: 0,
        };
      }
      return { ok: false, appId, reason: 'not-debuggable', message: '未检测到可连接窗口，请开启原图标自动生效后重新打开该软件' };
    }

    const targets = await findMainTargets(profile, probe.port, probe.host);
    if (!targets.length) {
      return { ok: false, appId, reason: 'waiting-window', message: '软件正在启动中，将在主界面就绪后自动上肤' };
    }

    const target = targets[0];
    const wsUrl = target.webSocketDebuggerUrl;
    const sessionId = `${probe.port}:${target.id}`;

    // Boot Canary gate
    const gate = canary.evaluateBoot(appId, sessionId);
    if (!gate.allowInject && !force) {
      return { ok: false, appId, reason: 'canary-tripped', canary: gate.entry, message: gate.reason };
    }

    // Page-level conflict check
    const conflictTools = conflictToolsOf(profile);
    if (conflictTools.length > 0 && !force) {
      try {
        const styleIds = await evaluateTargetEphemeral(wsUrl, pageStyleIdsExpr(), { timeoutMs: 2500 });
        const hit = detectForeignStyles(styleIds, {
          ownIds: ['agy-prism-css', 'agy-prism-adapter-css', 'agy-prism-static-css', 'agy-prism-popover-css', profile.styleId],
          tools: conflictTools,
        });
        if (hit) {
          return { ok: false, appId, reason: 'page-conflict', hit, message: `页面已有 ${hit.name} 样式，已暂停注入以防打架` };
        }
      } catch {
        // non-fatal during probe
      }
    }

    // Semantic parts health check -> full or compat degrade
    let mode = 'full';
    const partChecks = partChecksOf(profile.partsMap);
    try {
      if (partChecks.length > 0) {
        const hits = await evaluateTargetEphemeral(wsUrl, partsProbeExpr(partChecks), { timeoutMs: 2500 });
        const verdict = evaluateHealth({ partStates: hits || {}, checks: partChecks, contrast: null });
        mode = verdict.mode === 'compat' ? 'compat' : 'full';
        if (legacyRootDir) {
          try {
            writeCompatRecord(compatRecordOf(verdict, { adapterId: appId }), legacyRootDir);
          } catch {}
        }
      }
    } catch {
      mode = 'full';
    }

    const effCfg = resolveAppEffectiveConfig(store, appId);
    const activeItem = getActiveItemForApp(appId, effCfg);
    const mediaOrigin = getMediaOrigin();
    const composition = resolveSkinComposition(effCfg, {
      appId,
      adapterMode: mode,
      hasWallpaper: hasValidWallpaperItem(activeItem),
      hasPluginConflict: pluginConflicts.length > 0,
      forceTakeover: allowConflictBypass,
    });
    const appUserThemesDir = effectiveV5Dir ? join(effectiveV5Dir, 'themes') : '';
    const compiled = compileAdapterPrismCss({
      appId,
      partsMap: profile.partsMap,
      extraCss: profile.extraCss,
      mode,
      composition,
      codexNativeGeometry: Boolean(effCfg.codexNativeGeometry),
      colorScheme: effCfg.colorScheme,
      rhine: effCfg.rhine,
      artScene: effCfg.artScene,
      codeHarmony: effCfg.codeHarmony,
      autopilot: effCfg.autopilot,
      config: effCfg,
      userThemesDir: appUserThemesDir,
      isDark: resolveCompiledIsDark(effCfg),
    });
    const payload = buildClientSkinPayload(effCfg, activeItem, mediaOrigin, {
      skinEnabled: true,
      composition,
      userThemesDir: appUserThemesDir,
      adapterProfile: {
        appId,
        mode: compiled.mode,
        adapterCss: compiled.adapterCss,
        browserHoleSupport: Boolean(profile.prism?.browserHoleSupport),
      },
    });

    canary.arm(appId, sessionId);
    try {
      // 1. Ensure microkernel mounted
      const hasKernel = await evaluateTargetEphemeral(wsUrl, `Boolean(window.__agyPrism && window.__agyPrism.alive && window.__agyPrism.alive())`, { timeoutMs: 2500 });
      if (!hasKernel) {
        await evaluateTargetEphemeral(
          wsUrl,
          getHostSkinScript({
            includeChannels: true,
            includeAutoRefraction: true,
            includeObservability: true,
            config: effCfg,
          }),
          { timeoutMs: 6000 },
        );
      }
      // 2. Apply payload
      const status = await evaluateTargetEphemeral(
        wsUrl,
        `window.__agyPrism ? window.__agyPrism.applyPayload(${JSON.stringify(payload)}) : null`,
        { timeoutMs: 4500 },
      );
      // 3. Lazy-mount Quick Popover (Ctrl+Alt+W)
      const hasPanel = await evaluateTargetEphemeral(wsUrl, `Boolean(window.__agyPrismPanel && window.__agyPrismPanel.alive && window.__agyPrismPanel.alive())`, { timeoutMs: 2000 });
      if (!hasPanel) {
        await evaluateTargetEphemeral(wsUrl, getHostPanelScript(), { timeoutMs: 5000 }).catch(() => {});
      }
      // 4. Lightweight <2ms live DOM hit-rate radar & bounded geometric self-healing
      let radarReport = null;
      if (partChecks.length > 0) {
        try {
          const rawRadar = await evaluateTargetEphemeral(
            wsUrl,
            buildLiveRadarAndHealExpr(partChecks, { enableGeometricHeal: true }),
            { timeoutMs: 2200 },
          );
          if (rawRadar && typeof rawRadar === 'object') {
            radarReport = evaluateRadarReport({
              appId,
              partStates: rawRadar.partStates || {},
              checks: partChecks,
              geometricHealed: rawRadar.geometricHealed || [],
              elapsedMs: Number(rawRadar.elapsedMs) || 0,
            });
            radarReports.set(appId, radarReport);
          }
        } catch {}
      }
      canary.markHealthy(appId, sessionId);

      const isDynamic = ['video', 'web', 'scene', 'slideshow'].includes(String(activeItem?.kind || ''));
      attachedTargets.set(appId, { port: probe.port, host: probe.host, wsUrl, sessionId, dynamic: isDynamic });
      focusArbiter?.registerWindow(appId, { dynamic: isDynamic, visible: true });

      return { ok: true, appId, mode, port: probe.port, status, radarReport };
    } catch (err) {
      return { ok: false, appId, reason: 'inject-error', message: err?.message || String(err) };
    }
  }

  async function restoreApp(appId) {
    attachedTargets.delete(appId);
    radarReports.delete(appId);
    focusArbiter?.unregisterWindow(appId);
    if (appId === 'antigravity') {
      const agCdp = await getAntigravityCdp();
      if (agCdp && typeof agCdp.disconnectAll === 'function') {
        await agCdp.disconnectAll().catch(() => {});
      }
      return { ok: true, appId, detached: true };
    }
    let profile;
    try {
      profile = appRuntimeById(appId);
    } catch {
      return { ok: true, appId, detached: false };
    }
    let pluginStopped = false;
    if (appId === 'dsh') {
      try {
        const res = await dshChannel.stop(profile);
        pluginStopped = Boolean(res?.stopped);
      } catch {}
    }
    const probe = await resolveDebugPortForApp(profile);
    if (!probe) return { ok: true, appId, detached: pluginStopped, pluginStopped };
    const targets = await findMainTargets(profile, probe.port, probe.host);
    const cleanupHealExpr = buildCleanupGeometricHealExpr();
    for (const t of targets) {
      try {
        await evaluateTargetEphemeral(
          t.webSocketDebuggerUrl,
          `(() => { try { ${cleanupHealExpr}; } catch {} try { window.__agyPrismPanel && window.__agyPrismPanel.destroy(); } catch {} try { window.__agyPrism && window.__agyPrism.destroy(); } catch {} return true; })()`,
          { timeoutMs: 2500 },
        );
      } catch {}
    }
    return { ok: true, appId, detached: targets.length > 0 };
  }

  async function pushFocusDirectives() {
    if (!focusArbiter) return {};
    const directives = focusArbiter.computePauseDirectives();
    for (const [appId, dir] of Object.entries(directives)) {
      const att = attachedTargets.get(appId);
      if (!att || !att.wsUrl) continue;
      try {
        await evaluateTargetEphemeral(
          att.wsUrl,
          `window.__agyPrism && window.__agyPrism.setPaused(${Boolean(dir.paused)})`,
          { timeoutMs: 1800 },
        );
      } catch {
        // target may have closed
      }
    }
    return directives;
  }

  async function pollOnce() {
    if (stopped) return;
    if (pollingInFlight) return pollingInFlight;
    pollingInFlight = (async () => {
      const store = readStore();
      for (const p of profiles) {
        if (stopped) return;
        const entry = store.apps?.[p.id];
        const enabled = entry ? entry.skinEnabled !== false : false;
        if (!enabled) continue;
        if (detectInstalledPluginConflicts({ app: p }).length > 0) {
          await yieldOwnResourcesForConflict(p.id);
          continue;
        }
        // Antigravity uses persistent antigravity-cdp controller only (never gentle-cdp)
        if (p.id === 'antigravity') {
          await applyApp('antigravity').catch(() => {});
          continue;
        }
        // Only silently attach if port is already reachable (never force-restart user's app)
        const probe = await resolveDebugPortForApp(p);
        if (!probe) {
          attachedTargets.delete(p.id);
          continue;
        }
        if (!attachedTargets.has(p.id)) {
          await applyApp(p.id).catch(() => {});
        }
        await new Promise((r) => setImmediate(r));
      }
      for (const hook of guardianHooks || []) {
        if (stopped) return;
        // Avoid running antigravity-cdp's onGuardianTick twice in the same pollOnce tick
        if (hook.id === 'antigravity-cdp') continue;
        try {
          await hook.fn({ store, dataDir: effectiveV5Dir, attachedTargets });
        } catch {}
      }
    })().finally(() => {
      pollingInFlight = null;
    });
    return pollingInFlight;
  }

  function startPolling(intervalMs = 4500) {
    if (pollTimer || stopped) return;
    pollTimer = setInterval(() => {
      pollOnce().catch(() => {});
    }, intervalMs);
    if (typeof pollTimer.unref === 'function') pollTimer.unref();
  }

  function stopPolling() {
    stopped = true;
    if (pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
  }

  if (!skipInitialScan) {
    setTimeout(() => {
      if (!stopped) refreshAppsStatus().catch(() => {});
    }, 5000).unref?.();
  }

  return {
    canary,
    listAppsFast,
    refreshAppsStatus,
    applyApp,
    restoreApp,
    pushFocusDirectives,
    pollOnce,
    startPolling,
    stopPolling,
    resetCanary: (appId) => canary.reset(appId),
    getRadarReport: (appId) => radarReports.get(appId) || null,
    listRadarReports: () => Object.fromEntries(radarReports.entries()),
    setShortcutPatched: (appId, patched) => {
      if (appId) shortcutPatchedCache.set(String(appId), Boolean(patched));
    },
  };
}
