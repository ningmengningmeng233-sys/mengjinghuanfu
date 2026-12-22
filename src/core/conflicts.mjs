// 页面级冲突检测（A-1，方案 §3 共存规则 / §5 / §7.5 V-A10）：换肤工具之间不能双重注入。
// T2-2 的 msix 通道已在「端口」层做第一道检测（段外调试端口 = 疑似其他工具在启动）；
// 本模块补「页面」层：连上主窗口后先清点页面里带 id 的 <style>，认出已知冲突工具注入的
// 样式就停手、提示用户二选一，绝不抢、不叠加注入。
// 页面求值只取 style 元素的 id 清单（元数据，与 probes / verifyExpr 同口径）：
// 不读样式内容、不读页面内容、不碰 Cookie / localStorage、不发网络请求（§4.8）。
//
// 对方标记的实证程度（2026-11-02）：Codex-Dream-Skin 的确切 style id 未能从公开资料核到
// （查过其项目公开说明与官网，均未写明），注册表只登记它的公开品牌标识前缀
// codex-dream-skin（其产品名与本机安装目录 ~/.codex/codex-dream-skin-studio 同此名）；
// 确切 id 待 V-A10 真机验证（把对方实际注入的 style id 读出来）后补进 styleIds 并订正。
// 我们自己的 style id 是 dream-skin-2-<适配器 id>（core/app-runtime.mjs 推导），与对方不同（§3）。
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

export const FOREIGN_SKIN_TOOLS = {
  'codex-dream-skin': {
    name: 'Codex-Dream-Skin',
    styleIds: [],
    styleIdPrefixes: ['codex-dream-skin'],
  },
  'obsidian-prism': {
    name: 'Obsidian Prism 插件',
    pluginDir: 'obsidian-prism',
    styleIds: ['obsidian-prism-css', 'obsidian-prism-style'],
    styleIdPrefixes: ['obsidian-prism'],
  },
  'agy-plugin-wallpaper-engine': {
    name: '旧版 Wallpaper Studio 插件',
    pluginDir: 'agy-plugin-wallpaper-engine',
    styleIds: ['agy-ws-css'],
    styleIdPrefixes: ['agy-ws-'],
  },
};

// profile.conflicts（adapter.json 的 conflicts 字段）-> 注册表里有标记的工具清单。
// 注册表里没有的 id 没有已知页面标记，跳过（页面层检测不到不等于没冲突，端口层兜底）。
export function conflictToolsOf(profile) {
  const ids = (profile && profile.conflicts) || [];
  const out = [];
  for (const id of ids) {
    const t = FOREIGN_SKIN_TOOLS[id];
    if (t) out.push({ id, name: t.name, styleIds: [...t.styleIds], styleIdPrefixes: [...t.styleIdPrefixes] });
  }
  return out;
}

// 页面里全部带 id 的 <style> 的 id 清单（只取 id，不取内容）。
export function pageStyleIdsExpr() {
  return `(() => [...document.querySelectorAll('style[id]')].map((el) => el.id))()`;
}

// 纯函数裁决：pageStyleIds 是页面清单；ownIds 是我们自己的全部样式 id（部件 / 变量 /
// 额外 / live 四层 + 应用自身的 userCssId），先排除自己人再比对方标记。
// 返回 null（无冲突）或 { tool, name, hits }（hits 为命中的对方 style id 清单）。
export function detectForeignStyles(pageStyleIds, { ownIds = [], tools = [] } = {}) {
  const own = new Set((ownIds || []).filter(Boolean));
  const ids = [...new Set((pageStyleIds || []).filter((s) => typeof s === 'string' && s && !own.has(s)))];
  for (const t of tools || []) {
    const hits = ids.filter((id) => (t.styleIds || []).includes(id)
      || (t.styleIdPrefixes || []).some((p) => p && id.startsWith(p)));
    if (hits.length) return { tool: t.id, name: t.name, hits };
  }
  return null;
}

// 二选一提示文案（apply 停手时用，明确说明这次没有注入任何样式）。
export function foreignStyleMessage(appName, hit) {
  return `${appName} 的页面里已经有 ${hit.name} 注入的样式（${hit.hits.join('、')}），两个换肤工具同时注入会互相打架。`
    + `梦境换肤这次没有注入任何样式：请先在 ${hit.name} 里还原或退出，再用梦境换肤；或者继续用 ${hit.name}，二选一。`;
}

export function resolveAntigravityConfigDirs({
  pluginsDir,
  configPath,
  configDirs,
  platform = process.platform,
  env = process.env,
  home = homedir(),
} = {}) {
  const e = env || {};
  const h = home || homedir();
  if (Array.isArray(configDirs) && configDirs.length > 0) {
    return [...new Set(configDirs.filter(Boolean).map((d) => String(d)))].map((cfgDir) => ({
      configDir: cfgDir,
      pluginsDir: join(cfgDir, 'plugins'),
      configPath: join(cfgDir, 'config.json'),
    }));
  }
  if (pluginsDir || configPath) {
    const resolvedPluginsDir = pluginsDir ? resolve(String(pluginsDir)) : '';
    const resolvedConfigPath = configPath ? resolve(String(configPath)) : '';
    const derivedRoot = resolvedPluginsDir
      ? dirname(resolvedPluginsDir)
      : (resolvedConfigPath ? dirname(resolvedConfigPath) : (e.ANTIGRAVITY_CONFIG_DIR || join(h, '.gemini', 'config')));
    return [{
      configDir: derivedRoot,
      pluginsDir: resolvedPluginsDir || join(derivedRoot, 'plugins'),
      configPath: resolvedConfigPath || join(derivedRoot, 'config.json'),
    }];
  }
  if (e.ANTIGRAVITY_CONFIG_DIR) {
    const envRoot = e.ANTIGRAVITY_CONFIG_DIR;
    return [{
      configDir: envRoot,
      pluginsDir: join(envRoot, 'plugins'),
      configPath: join(envRoot, 'config.json'),
    }];
  }
  const roots = [join(h, '.gemini', 'config')];
  if (platform === 'win32') {
    const appData = e.APPDATA || join(h, 'AppData', 'Roaming');
    roots.push(join(appData, 'AGY Lab', 'gemini', 'config'));
  } else if (platform === 'darwin') {
    roots.push(join(h, 'Library', 'Application Support', 'AGY Lab', 'gemini', 'config'));
  }
  return [...new Set(roots)].map((cfgDir) => ({
    configDir: cfgDir,
    pluginsDir: join(cfgDir, 'plugins'),
    configPath: join(cfgDir, 'config.json'),
  }));
}

// 只读检测本机已安装且启用中的冲突插件（如 Antigravity 的 obsidian-prism / 旧版 wallpaper-engine）。
// 绝不修改 ~/.gemini/config/config.json、AGY Lab/gemini/config/config.json 或任何插件目录。
export function detectInstalledPluginConflicts({ app, pluginsDir, configPath, configDirs } = {}) {
  const tools = conflictToolsOf(app);
  if (!tools.length) return [];

  const targets = resolveAntigravityConfigDirs({ pluginsDir, configPath, configDirs });
  const hits = [];
  const seenTools = new Set();

  for (const target of targets) {
    let hostCfg = null;
    try {
      if (existsSync(target.configPath)) {
        hostCfg = JSON.parse(readFileSync(target.configPath, 'utf8').replace(/^\uFEFF/, ''));
      }
    } catch {
      hostCfg = null;
    }

    for (const t of tools) {
      if (seenTools.has(t.id)) continue;
      const def = FOREIGN_SKIN_TOOLS[t.id];
      if (!def || !def.pluginDir) continue;
      const dir = join(target.pluginsDir, def.pluginDir);
      if (!existsSync(dir)) continue;

      let manifestDisabled = false;
      try {
        const mf = join(dir, 'plugin.json');
        if (existsSync(mf)) {
          const parsed = JSON.parse(readFileSync(mf, 'utf8').replace(/^\uFEFF/, ''));
          manifestDisabled = parsed?.disabled === true;
        }
      } catch {
        // treat unreadable manifest as not explicitly disabled
      }

      const cfgEntry = hostCfg?.plugins?.[def.pluginDir];
      let enabled = !manifestDisabled;
      if (cfgEntry && typeof cfgEntry.enabled === 'boolean') {
        enabled = cfgEntry.enabled;
      }
      if (!enabled) continue;

      seenTools.add(t.id);
      hits.push({
        tool: t.id,
        name: def.name,
        pluginDir: def.pluginDir,
        configDir: target.configDir,
        configPath: target.configPath,
        message: `检测到你已经开启了「${def.name}」，它和梦境换肤同时开启可能会让界面样式互相打架。建议先在插件管理里关掉其中一个，再用另一个。`,
      });
    }
  }
  return hits;
}

export function detectObsidianPrismActive({ pluginsDir, configPath, configDirs } = {}) {
  const hits = detectInstalledPluginConflicts({
    app: { conflicts: ['obsidian-prism'] },
    pluginsDir,
    configPath,
    configDirs,
  });
  return {
    active: hits.length > 0,
    hit: hits[0] || null,
  };
}

export function isDshLiquidGlassConflict(cfg = {}) {
  const mods = cfg?.modules && typeof cfg.modules === 'object' ? cfg.modules : {};
  const lg = cfg?.appearance?.liquidGlass && typeof cfg.appearance.liquidGlass === 'object'
    ? cfg.appearance.liquidGlass
    : {};
  const glassMaterial = String(lg.glassMaterial || 'liquid-glass');
  const refraction = String(lg.refraction || 'auto');
  return Boolean(mods.glassLayer) && glassMaterial !== 'classic-frost' && refraction !== 'off';
}

export function buildObsidianTakeoverGuidance({ pluginsDir, configPath, configDirs } = {}) {
  const hasExplicit = Boolean(pluginsDir || configPath || (Array.isArray(configDirs) && configDirs.length > 0));
  const status = hasExplicit
    ? detectObsidianPrismActive({ pluginsDir, configPath, configDirs })
    : detectObsidianPrismActive();
  const fallbackDir = process.env.ANTIGRAVITY_CONFIG_DIR || join(homedir(), '.gemini', 'config');
  const cPath = configPath
    || status.hit?.configPath
    || (status.hit?.configDir ? join(status.hit.configDir, 'config.json') : join(fallbackDir, 'config.json'));
  return {
    ok: true,
    executed: false,
    obsidianPrismActive: status.active,
    effectiveMode: status.active ? 'coexist-yield' : 'standalone',
    configPath: cPath,
    steps: [
      '1. 当前检测到 Obsidian Prism 正在运行，DreamSkin 已自动进入 coexist-yield 零注入避让模式（不会修改 Obsidian Prism 任何文件）。',
      '2. 如需改用 DreamSkin Prism 接管 Antigravity，请在 Antigravity 插件管理中停用 obsidian-prism，或确认执行接管后再启用 Antigravity 换肤开关。',
      '3. 在避让期间，DreamSkin Studio 的 182 天 / 14 天 SQLite 用量分析大屏与其余 12 端（DSH NEXT / Codex / Cherry 等）均可正常使用。',
    ],
  };
}
