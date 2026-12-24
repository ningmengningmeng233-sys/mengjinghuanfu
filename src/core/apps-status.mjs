// 全应用状态聚合（U-1，方案 §4.6 / v5.0 非阻塞异步版）：总控台应用列表与状态点的数据来源。
// 状态点五态（§4.6）：not-installed 未安装 / not-running 未运行 / running 运行中 /
// skin-active 皮肤生效 / compat 兼容模式。
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { listRuntimeProfiles } from './app-runtime.mjs';
import { adapterErrors } from './adapters.mjs';
import { channelFor } from '../channels/index.mjs';
import { profileToChannelAdapter } from '../channels/exe.mjs';
import {
  allUninstallEntriesAsync,
  debugPortOf,
  findExeAsync,
  listProcessesAsync,
  portAlive,
  processSnapshotAsync,
} from './app-process.mjs';
import { fetchCdpJson } from './cdp-core.mjs';
import { dataDir, rootDir } from './env.mjs';
import { readCompat } from '../store/compat.mjs';
import { detectInstalledPluginConflicts } from './conflicts.mjs';

const yieldEventLoop = () => new Promise((r) => setImmediate(r));

// 五态判定，优先级从上到下：未装 > 兼容模式（须皮肤生效或运行中，体检记录才作数）
// > 皮肤生效 > 运行中 > 未运行。
export function appStateOf({ installed = false, running = false, skinActive = false, compatMode = false } = {}) {
  if (!installed) return 'not-installed';
  if (compatMode && (skinActive || running)) return 'compat';
  if (skinActive) return 'skin-active';
  if (running) return 'running';
  return 'not-running';
}

// 皮肤生效的有效口径：应用正在运行、但没有调试端口时（exe / msix 通道），
// 界面里并没有被注入皮肤（换肤靠调试端口注入），此时把「皮肤文件已存」算作
// 「生效中」会与逐应用状态行（要求有调试端口才认生效）自相矛盾。
// 应用没在运行时不套用这条：那时 skinActive 表示「已存皮肤，下次启动带上」。
export function effectiveSkinActive({ running = false, debugPort = 0, channel = '', skinActive = false } = {}) {
  if (!skinActive) return false;
  if (running && !debugPort && (channel === 'exe' || channel === 'msix')) return false;
  return true;
}

// 列表排序（V-U1：已安装优先）：已装的在前、未装的在后，各自保持注册表顺序。
export function sortAppsForList(apps) {
  return [...apps.filter((a) => a.installed), ...apps.filter((a) => !a.installed)];
}

async function defaultStatusOfAsync(profile) {
  const adapter = profileToChannelAdapter(profile, {
    skinActive: () => existsSync(join(dataDir(profile.id), 'active-skin.css')),
  });
  if (profile.channel === 'exe' || profile.channel === 'webview2') {
    const running = await listProcessesAsync(adapter);
    let debugPort = 0;
    for (const p of running) {
      const dp = debugPortOf(p);
      if (dp && await portAlive(dp)) {
        debugPort = dp;
        break;
      }
    }
    const exe = (await findExeAsync(adapter, running)) || '';
    let version = '';
    if (debugPort && adapter.uaToken) {
      try {
        const v = await fetchCdpJson(debugPort, '/json/version', 1500);
        const ua = String((v && (v['User-Agent'] || v.UserAgent)) || '');
        const token = String(adapter.uaToken).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const m = new RegExp(token + '/([\\d.]+)').exec(ua);
        version = m ? m[1] : '';
      } catch {}
    }
    return {
      installed: !!exe,
      running: running.length > 0,
      debugPort,
      skinActive: typeof adapter.skinActive === 'function' ? !!adapter.skinActive() : false,
      exe,
      version,
    };
  }
  const channel = channelFor(profile);
  return channel.status(adapter);
}

function defaultCheckedVersion(id) {
  try { return JSON.parse(readFileSync(join(dataDir(id), 'checked-version.json'), 'utf8')).version || ''; } catch { return ''; }
}

// 异步非阻塞收齐全部适配器状态（供守护进程与 CLI 共用，绝不阻塞事件循环）。
export async function collectAppsStatusAsync(deps = {}) {
  if (!deps.statusOf) {
    await Promise.all([
      processSnapshotAsync().catch(() => []),
      allUninstallEntriesAsync().catch(() => []),
    ]);
  }
  const d = {
    profiles: deps.profiles || listRuntimeProfiles(),
    statusOf: deps.statusOf || defaultStatusOfAsync,
    compatOf: deps.compatOf || ((id) => readCompat(rootDir())[id] || null),
    checkedVersionOf: deps.checkedVersionOf || defaultCheckedVersion,
    skinFileExists: deps.skinFileExists || ((id) => existsSync(join(dataDir(id), 'active-skin.css'))),
    errors: deps.errors || (() => adapterErrors()),
  };
  const rows = [];
  for (const p of d.profiles) {
    const base = { id: p.id, name: p.name, channel: p.channel, testedVersions: p.testedVersions || [] };
    try {
      const s = await d.statusOf(p);
      const compat = d.compatOf(p.id);
      const installed = !!s.installed;
      const running = !!s.running;
      const skinActive = effectiveSkinActive({ running, debugPort: s.debugPort || 0, channel: p.channel, skinActive: typeof s.skinActive === 'boolean' ? s.skinActive : d.skinFileExists(p.id) });
      const pluginConflicts = detectInstalledPluginConflicts({ app: p });
      const coexistYield = pluginConflicts.length > 0;
      rows.push({
        ...base, installed, running, debugPort: s.debugPort || 0, exe: s.exe || '', skinActive,
        coexistYield,
        effectiveMode: coexistYield ? 'coexist-yield' : 'active',
        mode: compat ? compat.mode || 'full' : 'full',
        appVersion: s.version || (compat && compat.appVersion) || d.checkedVersionOf(p.id) || '',
        state: appStateOf({ installed, running, skinActive, compatMode: !!(compat && compat.mode === 'compat') }),
      });
    } catch (e) {
      rows.push({
        ...base, installed: false, running: false, debugPort: 0, exe: '', skinActive: false,
        mode: 'full', appVersion: '', state: 'error', error: String((e && e.message) || e),
      });
    }
    await yieldEventLoop();
  }
  return { apps: sortAppsForList(rows), errors: d.errors() };
}

export async function collectAppsStatus(deps = {}) {
  return collectAppsStatusAsync(deps);
}
