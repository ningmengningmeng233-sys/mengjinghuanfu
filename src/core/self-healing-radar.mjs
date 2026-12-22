// 13 端界面命中率「自愈雷达（Live DOM Hit-Rate Telemetry & Geometric Self-Healing）」
// 与无感接入健康诊断模块（WO-3）。
//
// 设计原则：
// 1. 复用 src/core/health.mjs 的 evaluateHealth 裁决口径，不破坏任何既有导出；
// 2. 浏览器侧探针严格 <2ms、BFS 遍历上限 <= 240 个结构节点、绝不全树暴力调用 getComputedStyle；
// 3. 零外部依赖、零网络外联、零读写 Cookie / localStorage / sessionStorage、不读取页面文本内容；
// 4. 严格豁免 canvas / video / iframe / webview / .monaco-diff-editor / .xterm-screen /
//    [data-has-browser-hole="true"] 及 DreamSkin 自身画布层；
// 5. 所有面向用户的状态均翻译为直观大白话中文徽章与操作建议。

import { evaluateHealth, REQUIRED_MISSING_LIMIT } from './health.mjs';

export const HEAL_PART_ATTR = 'data-prism-healed-part';
export const HEAL_ROLES = Object.freeze(['surface-main', 'surface-side', 'surface-input']);
export const MAX_GEOMETRIC_SCAN_NODES = 240;

export const EXEMPT_SELECTORS = Object.freeze([
  'canvas',
  'video',
  'audio',
  'iframe',
  'webview',
  '.monaco-diff-editor',
  '.xterm-screen',
  '.xterm',
  '[data-has-browser-hole="true"]',
  '[data-browser-hole]:not([data-browser-hole="false"])',
  '#agy-prism-stage',
  '#agy-prism-fx-canvas',
  '#agy-prism-companion',
  '#ds-host-switch-veil',
  '[id^="agy-prism-"]',
  '[id^="dreamskin-"]',
  '[data-agy-prism-stage]',
  '[data-prism-stage]',
  '[data-dreamskin-layer]',
  '.ds-stage-wrap',
  '.ds-stage-bg',
]);

const APP_DISPLAY_NAMES = Object.freeze({
  antigravity: 'Antigravity',
  cherry: 'Cherry Studio',
  codex: 'Codex',
  cursor: 'Cursor',
  dsh: 'DSH',
  kiro: 'Kiro',
  'minimax-code': 'MiniMax Code',
  opencode: 'OpenCode',
  qoder: 'Qoder',
  t3code: 'T3 Code',
  vscode: 'VS Code',
  windsurf: 'Windsurf',
  workbuddy: 'WorkBuddy',
  zcode: 'ZCode',
});

const COEXIST_OWNER_NAMES = Object.freeze({
  'obsidian-prism': 'Obsidian Prism 插件',
  'codex-dream-skin': 'Codex-Dream-Skin',
  'agy-plugin-wallpaper-engine': '旧版 Wallpaper Studio 插件',
});

const ROLE_NAMES_ZH = Object.freeze({
  'surface-main': '主内容区',
  'surface-side': '侧边栏',
  'surface-input': '底部输入区',
});

function appLabelOf(appId) {
  const id = String(appId || '').trim().toLowerCase();
  if (!id) return '当前客户端';
  return APP_DISPLAY_NAMES[id] || String(appId).trim();
}

function ownerLabelOf(owner) {
  const raw = String(owner || '').trim();
  if (!raw) return '其他换肤插件';
  return COEXIST_OWNER_NAMES[raw.toLowerCase()] || raw;
}

function normalizeHealedRoles(geometricHealed) {
  if (!Array.isArray(geometricHealed)) return [];
  const seen = new Set();
  const out = [];
  for (const item of geometricHealed) {
    const role = typeof item === 'string'
      ? item.trim()
      : (item && typeof item === 'object' && typeof item.role === 'string' ? item.role.trim() : '');
    if (!role || !HEAL_ROLES.includes(role) || seen.has(role)) continue;
    seen.add(role);
    out.push(role);
  }
  return out;
}

function round1(num) {
  const n = Number(num);
  if (!Number.isFinite(n)) return 0;
  return Math.round(n * 10) / 10;
}

/**
 * 综合页面探针命中率、health.mjs 必需部件裁决与几何自愈结果，生成结构化雷达报告与通俗中文说明。
 */
export function evaluateRadarReport({
  appId = '',
  partStates = {},
  checks = [],
  geometricHealed = [],
  elapsedMs = 0,
} = {}) {
  const safeAppId = String(appId || '').trim();
  const label = appLabelOf(safeAppId);
  const safeChecks = Array.isArray(checks) ? checks : [];
  const safeStates = partStates && typeof partStates === 'object' ? partStates : {};
  const healedRoles = normalizeHealedRoles(geometricHealed);
  const safeElapsedMs = Number.isFinite(Number(elapsedMs)) && Number(elapsedMs) >= 0
    ? Math.round(Number(elapsedMs) * 100) / 100
    : 0;

  const health = evaluateHealth({ partStates: safeStates, checks: safeChecks, contrast: null });
  const hitCount = health.partsOk.length;
  const totalApplicable = health.partsOk.length + health.partsMissing.length;
  const missingRequired = [];
  for (const c of safeChecks) {
    if (!c || !c.required) continue;
    if (safeStates[c.id] === 'missing') missingRequired.push(c.id);
  }

  let hitRatePct = 100;
  if (safeChecks.length === 0) {
    hitRatePct = 0;
  } else if (totalApplicable > 0) {
    hitRatePct = round1((hitCount / totalApplicable) * 100);
  }

  let status = 'healthy';
  let mode = health.mode;
  let summaryZh = '';
  let actionHintZh = '';

  if (safeChecks.length === 0) {
    status = 'no-checks';
    mode = 'full';
    summaryZh = `${label}暂未配置界面部件探测清单，已保持基础换肤样式。`;
    actionHintZh = '如需更精细的界面贴合，等待后续补充该客户端适配清单即可。';
  } else if (totalApplicable === 0) {
    status = 'healthy';
    mode = 'full';
    summaryZh = `${label}当前页面暂无需要检测的专属部件，基础主题运行正常。`;
    actionHintZh = '切换到主对话或编辑界面后会自动复检。';
  } else if (health.partsMissing.length === 0) {
    status = 'healthy';
    mode = 'full';
    summaryZh = `${label}界面 100% 精准命中（${hitCount}/${totalApplicable} 个区域已识别），皮肤完整生效。`;
    actionHintZh = '无需任何操作，当前界面与主题完全贴合。';
  } else if (healedRoles.length > 0) {
    const healedZh = healedRoles.map((r) => ROLE_NAMES_ZH[r] || r).join('、');
    status = 'healed';
    mode = 'healed';
    summaryZh = `${label}可能刚经历版本更新（原规则命中 ${hitRatePct}%），自愈雷达已自动补全「${healedZh}」的柔和遮罩，避免出现刺眼白块。`;
    actionHintZh = '当前可放心正常使用；若个别按钮边角不够协调，后续更新适配包后会自动恢复原生精调。';
  } else if (health.mode === 'compat' || health.requiredMissingRatio > REQUIRED_MISSING_LIMIT) {
    status = 'degraded';
    mode = 'compat';
    summaryZh = `${label}更新后关键界面结构变动较大（命中率 ${hitRatePct}%，缺少 ${missingRequired.length} 个核心区域），已自动退回安全兼容模式，仅保留背景与基础色调。`;
    actionHintZh = '建议开启「几何自愈」自动兜底修补白块，或等待推送新版适配规则。';
  } else {
    status = 'partial';
    mode = 'full';
    summaryZh = `${label}核心界面已生效（命中率 ${hitRatePct}%），有 ${health.partsMissing.length} 处局部小部件暂未识别，不影响正常使用。`;
    actionHintZh = '若看到局部角落颜色偏亮，可开启「几何自愈」进行柔和兜底。';
  }

  return {
    appId: safeAppId,
    totalApplicable,
    hitCount,
    hitRatePct,
    status,
    mode,
    missingRequired,
    geometricHealed: healedRoles,
    elapsedMs: safeElapsedMs,
    summaryZh,
    actionHintZh,
  };
}

/**
 * 将宿主的底层运行/通道/快捷方式/冲突状态，翻译为普通用户一眼看懂的接入诊断结论。
 */
export function classifyHostAccessHealth({
  appId = '',
  nativePlugin = false,
  running = false,
  cdpReachable = false,
  shortcutPatched = false,
  coexistYield = false,
  coexistOwner = '',
} = {}) {
  const label = appLabelOf(appId);

  if (coexistYield) {
    const ownerZh = ownerLabelOf(coexistOwner);
    return {
      code: 'coexist-yield',
      level: 'info',
      badgeZh: '礼貌退让中',
      detailZh: `检测到${label}已启用 ${ownerZh}，为避免两套皮肤叠加打架，梦境换肤已自动礼貌退让。如需改用梦境换肤，请先在对方插件里关闭或停用。`,
      canAutoFixShortcut: false,
    };
  }

  if (nativePlugin) {
    return {
      code: 'native-ready',
      level: 'ok',
      badgeZh: '原生插件已就绪',
      detailZh: `${label}通过原生插件直接无感接入，不需要改动快捷方式或额外端口，打开软件即可自动换肤。`,
      canAutoFixShortcut: false,
    };
  }

  if (running && cdpReachable) {
    return {
      code: 'connected',
      level: 'ok',
      badgeZh: '已连接生效',
      detailZh: `${label}已实时连通，主题配色、壁纸与透光参数均会即时同步生效。`,
      canAutoFixShortcut: false,
    };
  }

  if (running && !cdpReachable && !shortcutPatched) {
    return {
      code: 'running-unpatched',
      level: 'warn',
      badgeZh: '需一键开通入口',
      detailZh: `${label}正在运行，但本次未从换肤通道启动，暂时无法应用皮肤。点击「一键修补快捷方式」后，重新打开一次${label}即可长期自动生效。`,
      canAutoFixShortcut: true,
    };
  }

  if (running && !cdpReachable && shortcutPatched) {
    return {
      code: 'restart-required',
      level: 'warn',
      badgeZh: '重启软件后生效',
      detailZh: `${label}的换肤启动入口已经配置好了，只需完全关闭并重新打开一次${label}，皮肤就会自动连上。`,
      canAutoFixShortcut: false,
    };
  }

  if (!running && shortcutPatched) {
    return {
      code: 'ready-standby',
      level: 'info',
      badgeZh: '已就绪·待启动',
      detailZh: `${label}的换肤启动入口已配置妥当，下次直接从桌面或开始菜单打开它时就会自动换肤。`,
      canAutoFixShortcut: false,
    };
  }

  return {
    code: 'not-patched',
    level: 'warn',
    badgeZh: '未配置换肤入口',
    detailZh: `${label}尚未运行，且桌面/开始菜单快捷方式还未开通无感换肤入口。点击「一键修补快捷方式」后，以后每次打开都会自动生效。`,
    canAutoFixShortcut: true,
  };
}

/**
 * 为被几何自愈标记的容器生成克制柔和的保底样式：
 * - 复用 --prism-surface-chat / --prism-surface-sidebar / --prism-surface-composer / --prism-fg；
 * - 显式排除 canvas, video, iframe, webview, .monaco-diff-editor, .xterm-screen,
 *   [data-has-browser-hole="true"] 及 DreamSkin 自身画布层；
 * - 零 transition: all、零 backdrop-filter 过渡动画、严格遵守 prefers-reduced-motion。
 */
export function buildGeometricSelfHealCss() {
  const notList = [
    'canvas',
    'video',
    'audio',
    'iframe',
    'webview',
    '.monaco-diff-editor',
    '.xterm-screen',
    '.xterm',
    '[data-has-browser-hole="true"]',
    '[data-browser-hole]:not([data-browser-hole="false"])',
    '#agy-prism-stage',
    '#agy-prism-fx-canvas',
    '#agy-prism-companion',
    '#ds-host-switch-veil',
  ].join(', ');

  const mainSel = `[${HEAL_PART_ATTR}="surface-main"]:not(${notList})`;
  const sideSel = `[${HEAL_PART_ATTR}="surface-side"]:not(${notList})`;
  const inputSel = `[${HEAL_PART_ATTR}="surface-input"]:not(${notList})`;

  return [
    '/* DreamSkin Prism v5 — 几何自愈保底样式（消灭客户端升级后的刺眼白块，禁止全属性过渡） */',
    `${mainSel} {`,
    '  background-color: var(--prism-surface-chat, rgba(18, 20, 26, 0.76)) !important;',
    '  color: var(--prism-fg, #f1f5f9) !important;',
    '  border-color: var(--prism-border-hairline, rgba(255, 255, 255, 0.08)) !important;',
    '  transition: background-color 140ms ease, border-color 140ms ease;',
    '}',
    '',
    `${sideSel} {`,
    '  background-color: var(--prism-surface-sidebar, rgba(14, 16, 22, 0.82)) !important;',
    '  color: var(--prism-fg, #e2e8f0) !important;',
    '  border-color: var(--prism-border-hairline, rgba(255, 255, 255, 0.08)) !important;',
    '  backdrop-filter: blur(var(--prism-heal-side-blur, 10px)) saturate(1.06);',
    '  -webkit-backdrop-filter: blur(var(--prism-heal-side-blur, 10px)) saturate(1.06);',
    '  transition: background-color 140ms ease, border-color 140ms ease;',
    '}',
    '',
    `${inputSel} {`,
    '  background-color: var(--prism-surface-composer, rgba(24, 28, 36, 0.88)) !important;',
    '  color: var(--prism-fg, #f8fafc) !important;',
    '  border-color: var(--prism-border-hairline, rgba(255, 255, 255, 0.12)) !important;',
    '  backdrop-filter: blur(var(--prism-heal-input-blur, 12px)) saturate(1.08);',
    '  -webkit-backdrop-filter: blur(var(--prism-heal-input-blur, 12px)) saturate(1.08);',
    '  transition: background-color 140ms ease, border-color 140ms ease;',
    '}',
    '',
    '/* 浅色模式柔和护眼回退（避免深色默认底色盖住浅色文字） */',
    `html[data-prism-theme="light"] ${mainSel} {`,
    '  background-color: var(--prism-surface-chat, rgba(246, 248, 252, 0.80)) !important;',
    '  color: var(--prism-fg, #0f172a) !important;',
    '  border-color: var(--prism-border-hairline, rgba(15, 23, 42, 0.08)) !important;',
    '}',
    `html[data-prism-theme="light"] ${sideSel} {`,
    '  background-color: var(--prism-surface-sidebar, rgba(240, 244, 250, 0.84)) !important;',
    '  color: var(--prism-fg, #0f172a) !important;',
    '  border-color: var(--prism-border-hairline, rgba(15, 23, 42, 0.08)) !important;',
    '}',
    `html[data-prism-theme="light"] ${inputSel} {`,
    '  background-color: var(--prism-surface-composer, rgba(255, 255, 255, 0.90)) !important;',
    '  color: var(--prism-fg, #0f172a) !important;',
    '  border-color: var(--prism-border-hairline, rgba(15, 23, 42, 0.10)) !important;',
    '}',
    '',
    '/* 纯光学/极简模式与减动效保护：零多余模糊、零动画 */',
    `html[data-prism-skin-mode="optical"] ${sideSel},`,
    `html[data-prism-skin-mode="optical"] ${inputSel},`,
    `html[data-prism-skin-mode="codex-minimal"] ${sideSel},`,
    `html[data-prism-skin-mode="codex-minimal"] ${inputSel} {`,
    '  backdrop-filter: none !important;',
    '  -webkit-backdrop-filter: none !important;',
    '}',
    '@media (prefers-reduced-motion: reduce) {',
    `  ${mainSel}, ${sideSel}, ${inputSel} {`,
    '    transition: none !important;',
    '  }',
    '}',
    '/* 敏感媒体与代码差异视图绝对豁免，禁止被自愈容器样式污染 */',
    `[${HEAL_PART_ATTR}] :is(canvas, video, iframe, webview, .monaco-diff-editor, .xterm-screen, [data-has-browser-hole="true"]) {`,
    '  backdrop-filter: none !important;',
    '  -webkit-backdrop-filter: none !important;',
    '}',
  ].join('\n');
}

/**
 * 生成浏览器端 <2ms 实时命中率探针 + 有界几何容器自愈表达式（最多扫描 240 个结构节点）。
 * - 零外联、零 Cookie / localStorage / sessionStorage、不读取页面文本内容；
 * - 返回值结构：{ partStates, totalApplicable, hitCount, hitRatePct, scannedNodes, budgetCap,
 *   computedStyleCalls, geometricHealed, healedDetails, elapsedMs }。
 */
export function buildLiveRadarAndHealExpr(
  checks = [],
  { enableGeometricHeal = true, maxScanNodes = MAX_GEOMETRIC_SCAN_NODES } = {},
) {
  const safeMax = Math.max(1, Math.min(MAX_GEOMETRIC_SCAN_NODES, Math.floor(Number(maxScanNodes) || MAX_GEOMETRIC_SCAN_NODES)));
  const compact = (Array.isArray(checks) ? checks : []).map((c) => ({
    id: String(c && c.id || ''),
    req: Boolean(c && c.required),
    when: typeof (c && c.requiredWhen) === 'string' ? c.requiredWhen : '',
    sels: Array.isArray(c && c.selectors) ? c.selectors.filter((s) => typeof s === 'string' && s) : [],
  })).filter((c) => c.id);

  const payload = JSON.stringify({
    checks: compact,
    enableHeal: Boolean(enableGeometricHeal),
    maxScan: safeMax,
    attr: HEAL_PART_ATTR,
  });

  return `(() => {
  const cfg = ${payload};
  const now = () => (typeof performance !== 'undefined' && typeof performance.now === 'function' ? performance.now() : Date.now());
  const t0 = now();
  const doc = typeof document !== 'undefined' ? document : null;
  const win = typeof window !== 'undefined' ? window : null;
  if (!doc) {
    return { partStates: {}, totalApplicable: 0, hitCount: 0, hitRatePct: 0, scannedNodes: 0, budgetCap: cfg.maxScan, computedStyleCalls: 0, geometricHealed: [], healedDetails: [], elapsedMs: 0 };
  }

  const has = (q) => {
    try { return !!doc.querySelector(q); } catch { return false; }
  };
  const qAll = (root, q) => {
    try { return Array.from(root.querySelectorAll(q)); } catch { return []; }
  };

  // 1) 选择器命中率探针（与 health.mjs 同口径）
  const partStates = {};
  let totalApplicable = 0;
  let hitCount = 0;
  const presentRoles = { 'surface-main': false, 'surface-side': false, 'surface-input': false };
  const missingRoles = { 'surface-main': false, 'surface-side': false, 'surface-input': false };
  const roleOfPartId = (partId) => {
    const id = String(partId || '').toLowerCase();
    if (id.includes('content') || id.includes('messages') || id.includes('editor') || id.includes('main')) return 'surface-main';
    if (id.includes('sidebar') || id.includes('side') || id.includes('panel')) return 'surface-side';
    if (id.includes('composer') || id.includes('input')) return 'surface-input';
    return '';
  };

  for (let i = 0; i < cfg.checks.length; i++) {
    const c = cfg.checks[i];
    if (c.when && !has(c.when)) {
      partStates[c.id] = 'skip';
      continue;
    }
    totalApplicable++;
    let ok = false;
    for (let j = 0; j < c.sels.length; j++) {
      if (has(c.sels[j])) { ok = true; break; }
    }
    partStates[c.id] = ok ? 'present' : 'missing';
    const rRole = roleOfPartId(c.id);
    if (ok) {
      hitCount++;
      if (rRole) presentRoles[rRole] = true;
    } else if (rRole) {
      missingRoles[rRole] = true;
    }
  }

  const hitRatePct = cfg.checks.length === 0
    ? 0
    : (totalApplicable > 0 ? Math.round((hitCount / totalApplicable) * 1000) / 10 : 100);

  // 若全部命中，清理可能遗留的旧自愈属性后立即返回
  if (!cfg.enableHeal || totalApplicable === 0 || hitRatePct >= 100) {
    if (hitRatePct >= 100) {
      const stale = qAll(doc, '[' + cfg.attr + ']');
      for (let i = 0; i < stale.length; i++) stale[i].removeAttribute(cfg.attr);
    }
    return {
      partStates,
      totalApplicable,
      hitCount,
      hitRatePct,
      scannedNodes: 0,
      budgetCap: cfg.maxScan,
      computedStyleCalls: 0,
      geometricHealed: [],
      healedDetails: [],
      elapsedMs: Math.round((now() - t0) * 100) / 100,
    };
  }

  // 2) 计算需要几何补位的角色集合：
  //    所有尚未处于 present 状态的核心槽位（含直接 missing 以及因版本大改版导致 requiredWhen 失效而 skip 的槽位）
  const needed = {
    'surface-main': !presentRoles['surface-main'] || missingRoles['surface-main'],
    'surface-side': !presentRoles['surface-side'] || missingRoles['surface-side'],
    'surface-input': !presentRoles['surface-input'] || missingRoles['surface-input'],
  };

  // 3) O(1) 快速安全豁免判定与有界样式查询（零重复 CSS 解析、绝不全树暴力 getComputedStyle）
  const EXEMPT_TAGS = {
    CANVAS: 1, VIDEO: 1, AUDIO: 1, IFRAME: 1, WEBVIEW: 1, SVG: 1, IMG: 1,
    SCRIPT: 1, STYLE: 1, LINK: 1, META: 1, NOSCRIPT: 1, TEMPLATE: 1, HEAD: 1, HTML: 1, BODY: 1,
  };
  const STRUCT_TAGS = {
    DIV: 1, SECTION: 1, MAIN: 1, ASIDE: 1, NAV: 1, FOOTER: 1, FORM: 1, ARTICLE: 1, HEADER: 1,
  };
  const vw = Math.max(1, (win && win.innerWidth) || (doc.documentElement && doc.documentElement.clientWidth) || 1280);
  const vh = Math.max(1, (win && win.innerHeight) || (doc.documentElement && doc.documentElement.clientHeight) || 800);
  const vArea = vw * vh;

  let csCalls = 0;
  const MAX_CS_CALLS = 24;

  const hasExemptClass = (cls) => {
    if (!cls || typeof cls !== 'string') return false;
    if (cls.includes('monaco-diff-editor') || cls.includes('ds-stage-wrap') || cls.includes('ds-stage-bg')) return true;
    if (cls.includes('xterm')) {
      return cls.includes('xterm-screen') || /(?:^|\\s)xterm(?:\\s|$)/.test(cls);
    }
    return false;
  };

  const isExemptSelf = (el) => {
    if (!el || el.nodeType !== 1) return true;
    const rawTag = el.tagName || '';
    const tag = (STRUCT_TAGS[rawTag] || EXEMPT_TAGS[rawTag]) ? rawTag : String(rawTag).toUpperCase();
    if (EXEMPT_TAGS[tag]) return true;
    const id = el.id || '';
    if (id && (id === 'ds-host-switch-veil' || id.startsWith('agy-prism-') || id.startsWith('dreamskin-'))) {
      return true;
    }
    if (hasExemptClass(el.className)) return true;
    if (typeof el.getAttribute === 'function') {
      if (el.getAttribute('data-has-browser-hole') === 'true') return true;
      const hole = el.getAttribute('data-browser-hole');
      if (hole !== null && hole !== '' && hole !== 'false') return true;
      if (el.getAttribute('data-agy-prism-stage') !== null
        || el.getAttribute('data-prism-stage') !== null
        || el.getAttribute('data-dreamskin-layer') !== null) {
        return true;
      }
    }
    return false;
  };

  const isExemptNode = (el) => {
    if (isExemptSelf(el)) return true;
    let p = el.parentElement;
    let depth = 0;
    while (p && depth < 16) {
      const pTag = String(p.tagName || '').toUpperCase();
      if (pTag === 'BODY' || pTag === 'HTML') break;
      if (isExemptSelf(p)) return true;
      p = p.parentElement;
      depth++;
    }
    return false;
  };

  const getRect = (el) => {
    if (!el || typeof el.getBoundingClientRect !== 'function') return null;
    const r = el.getBoundingClientRect();
    if (!r || !Number.isFinite(r.width) || !Number.isFinite(r.height)) return null;
    const x1 = Math.max(0, r.left);
    const y1 = Math.max(0, r.top);
    const x2 = Math.min(vw, r.right);
    const y2 = Math.min(vh, r.bottom);
    const w = x2 - x1;
    const h = y2 - y1;
    if (w <= 0 || h <= 0) return null;
    return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, w, h, wr: w / vw, hr: h / vh, ar: (w * h) / vArea };
  };

  const inspectVisual = (el) => {
    if (!win || typeof win.getComputedStyle !== 'function' || csCalls >= MAX_CS_CALLS) {
      return { visible: true, opaque: true };
    }
    csCalls++;
    try {
      const cs = win.getComputedStyle(el);
      if (!cs) return { visible: true, opaque: true };
      if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) {
        return { visible: false, opaque: false };
      }
      const bg = String(cs.backgroundColor || '').trim().toLowerCase();
      if (!bg || bg === 'transparent' || bg === 'rgba(0, 0, 0, 0)') {
        return { visible: true, opaque: false };
      }
      const m = /rgba\\(\\s*\\d+\\s*,\\s*\\d+\\s*,\\s*\\d+\\s*,\\s*([0-9.]+)\\s*\\)/.exec(bg);
      if (m && parseFloat(m[1]) <= 0.05) return { visible: true, opaque: false };
      return { visible: true, opaque: true };
    } catch {
      return { visible: true, opaque: true };
    }
  };

  // 有界查找输入控件（最多探查 24 个后代节点，避免在超长消息容器里全树深搜）
  const hasInputControl = (el) => {
    if (!el || !el.children || el.children.length === 0) return false;
    const stack = [];
    const topLim = Math.min(el.children.length, 16);
    for (let i = 0; i < topLim; i++) stack.push(el.children[i]);
    let visited = 0;
    while (stack.length > 0 && visited < 24) {
      const cur = stack.pop();
      if (!cur || cur.nodeType !== 1) continue;
      visited++;
      const t = cur.tagName;
      if (t === 'TEXTAREA' || t === 'textarea') return true;
      if (typeof cur.getAttribute === 'function') {
        if (cur.getAttribute('contenteditable') === 'true' || cur.getAttribute('role') === 'textbox') return true;
      }
      const ch = cur.children;
      if (ch && ch.length > 0 && visited < 24) {
        const lim = Math.min(ch.length, 8);
        for (let i = 0; i < lim; i++) stack.push(ch[i]);
      }
    }
    return false;
  };

  const picked = { 'surface-side': [], 'surface-main': null, 'surface-input': null };
  const details = [];

  const isSameOrNested = (a, b) => {
    if (!a || !b) return false;
    if (a === b) return true;
    try {
      return (typeof a.contains === 'function' && a.contains(b))
        || (typeof b.contains === 'function' && b.contains(a));
    } catch {
      return false;
    }
  };

  // 角色间排他规则：
  // - 同一节点不可兼任两角；
  // - surface-side 与任何其他角色不可互相嵌套；
  // - surface-main 允许包裹 surface-input（AI 客户端底部输入框通常位于主对话区内部）。
  const conflictsWithPicked = (role, el) => {
    for (let i = 0; i < picked['surface-side'].length; i++) {
      if (isSameOrNested(picked['surface-side'][i].el, el)) return true;
    }
    if (picked['surface-main']) {
      if (picked['surface-main'].el === el) return true;
      if (role !== 'surface-input' && isSameOrNested(picked['surface-main'].el, el)) return true;
    }
    if (picked['surface-input']) {
      if (picked['surface-input'].el === el) return true;
      if (role === 'surface-side' && isSameOrNested(picked['surface-input'].el, el)) return true;
      if (role === 'surface-main') {
        try {
          if (typeof picked['surface-input'].el.contains === 'function' && picked['surface-input'].el.contains(el)) return true;
        } catch {}
      }
    }
    return false;
  };

  // 4) 有界单趟 BFS（上限 <= 240 个结构节点）：
  //    同时清理顶层旧自愈属性、优先捕获语义地标，并顺手收集几何候选，彻底杜绝多次全树遍历！
  let scannedNodes = 0;
  const semSide = [];
  const semMain = [];
  const semInput = [];
  const geoSide = [];
  const geoMain = [];
  const geoInput = [];

  if (doc.body) {
    const queue = [];
    const rootChildren = doc.body.children;
    if (rootChildren) {
      for (let i = 0; i < rootChildren.length; i++) queue.push(rootChildren[i]);
    }

    let head = 0;
    while (head < queue.length && scannedNodes < cfg.maxScan) {
      const el = queue[head++];
      if (!el || el.nodeType !== 1) continue;
      const rawTag = el.tagName || '';
      const tag = (STRUCT_TAGS[rawTag] || EXEMPT_TAGS[rawTag]) ? rawTag : String(rawTag).toUpperCase();
      if (EXEMPT_TAGS[tag]) continue;
      if (typeof el.getAttribute === 'function' && el.getAttribute(cfg.attr) !== null) {
        el.removeAttribute(cfg.attr);
      }
      if (isExemptSelf(el)) continue; // 豁免子树直接剪枝
      if (!STRUCT_TAGS[tag]) continue;

      scannedNodes++;
      const r = getRect(el);
      if (!r) continue;

      // 剪枝：尺寸过小的列表行/叶节点不可能容纳侧栏、主内容区或底部输入区
      const kids = el.children;
      if (kids && kids.length > 0 && r.w >= 140 && r.h >= 36 && queue.length < cfg.maxScan * 2) {
        let skipListFanout = false;
        if (kids.length > 16) {
          const firstR = getRect(kids[0]);
          const midR = getRect(kids[Math.min(kids.length - 1, 8)]);
          const lastR = getRect(kids[kids.length - 1]);
          if (firstR && firstR.h < 34 && midR && midR.h < 34 && lastR && lastR.h < 34) {
            skipListFanout = true;
          }
        }
        if (!skipListFanout) {
          const lim = Math.min(kids.length, 32);
          for (let c = 0; c < lim; c++) {
            const ch = kids[c];
            if (!ch || ch.nodeType !== 1) continue;
            const cTag = ch.tagName || '';
            if (STRUCT_TAGS[cTag] || STRUCT_TAGS[String(cTag).toUpperCase()]) {
              queue.push(ch);
            }
          }
        }
      }

      if (r.w < 140 || r.h < 34) continue;
      const roleAttr = typeof el.getAttribute === 'function' ? String(el.getAttribute('role') || '').toLowerCase() : '';

      // 语义地标桶（优先于几何桶）
      if (needed['surface-side'] && (tag === 'ASIDE' || tag === 'NAV' || roleAttr === 'complementary' || roleAttr === 'navigation')) {
        if (r.wr > 0.08 && r.wr < 0.42 && r.hr >= 0.35) {
          semSide.push({ el, r, prio: (tag === 'ASIDE' || roleAttr === 'complementary') ? 2 : 1 });
        }
      }
      if (needed['surface-main'] && (tag === 'MAIN' || roleAttr === 'main')) {
        if (r.ar >= 0.16 && r.w >= 220 && r.h >= 140) {
          semMain.push({ el, r, prio: tag === 'MAIN' ? 2 : 1 });
        }
      }
      if (needed['surface-input'] && (tag === 'FORM' || tag === 'FOOTER' || roleAttr === 'form')) {
        if (r.w >= 160 && r.h >= 36 && r.hr <= 0.45) {
          const hasCtrl = hasInputControl(el);
          if (hasCtrl || (tag === 'FOOTER' && r.h >= 44 && r.bottom >= vh * 0.7)) {
            semInput.push({ el, r, prio: hasCtrl ? 3 : 1 });
          }
        }
      }

      const isFullViewportShell = r.wr > 0.94 && r.hr > 0.94;
      if (isFullViewportShell) continue;

      // 几何分块桶（当语义地标未覆盖时按视口占比自动补位）
      if (needed['surface-side'] && r.wr > 0.08 && r.wr < 0.36 && r.hr >= 0.45) {
        const nearLeft = r.left <= vw * 0.12;
        const nearRight = (vw - r.right) <= vw * 0.12;
        if (nearLeft || nearRight) {
          geoSide.push({ el, r, edge: nearLeft ? 'left' : 'right', score: r.hr * 100 - r.wr * 10 });
        }
      }
      if (needed['surface-main'] && r.ar >= 0.28 && r.wr >= 0.36 && r.hr >= 0.40) {
        geoMain.push({ el, r, score: r.ar * 100 });
      }
      if (needed['surface-input'] && r.wr >= 0.22 && r.hr >= 0.04 && r.hr <= 0.38 && r.bottom >= vh * 0.55) {
        if (hasInputControl(el)) {
          geoInput.push({ el, r, score: 100 - r.ar * 40 + (r.bottom / vh) * 20 });
        }
      }
    }
  }

  // 5) 先落语义地标，再用几何分块补全缺失角色
  if (needed['surface-side'] && semSide.length > 0) {
    semSide.sort((a, b) => b.prio - a.prio || b.r.hr - a.r.hr);
    for (let i = 0; i < semSide.length && picked['surface-side'].length < 2; i++) {
      const cand = semSide[i];
      if (isExemptNode(cand.el) || conflictsWithPicked('surface-side', cand.el)) continue;
      if (!inspectVisual(cand.el).visible) continue;
      picked['surface-side'].push({ el: cand.el, r: cand.r, strategy: 'semantic' });
    }
  }
  if (needed['surface-main'] && semMain.length > 0) {
    semMain.sort((a, b) => b.prio - a.prio || b.r.ar - a.r.ar);
    for (let i = 0; i < semMain.length; i++) {
      const cand = semMain[i];
      if (isExemptNode(cand.el) || conflictsWithPicked('surface-main', cand.el)) continue;
      if (!inspectVisual(cand.el).visible) continue;
      picked['surface-main'] = { el: cand.el, r: cand.r, strategy: 'semantic' };
      break;
    }
  }
  if (needed['surface-input'] && semInput.length > 0) {
    semInput.sort((a, b) => b.prio - a.prio || b.r.bottom - a.r.bottom);
    for (let i = 0; i < semInput.length; i++) {
      const cand = semInput[i];
      if (isExemptNode(cand.el) || conflictsWithPicked('surface-input', cand.el)) continue;
      if (!inspectVisual(cand.el).visible) continue;
      picked['surface-input'] = { el: cand.el, r: cand.r, strategy: 'semantic' };
      break;
    }
  }

  // 几何补齐：侧栏 -> 主内容区 -> 底部输入区
  if (needed['surface-side'] && picked['surface-side'].length === 0 && geoSide.length > 0) {
    geoSide.sort((a, b) => b.score - a.score);
    const edgesTaken = {};
    for (let i = 0; i < geoSide.length && picked['surface-side'].length < 2; i++) {
      const cand = geoSide[i];
      if (edgesTaken[cand.edge] || isExemptNode(cand.el) || conflictsWithPicked('surface-side', cand.el)) continue;
      const vis = inspectVisual(cand.el);
      if (!vis.visible) continue;
      if (!vis.opaque && geoSide.some((x) => x.edge === cand.edge && x !== cand && !conflictsWithPicked('surface-side', x.el))) {
        continue;
      }
      edgesTaken[cand.edge] = true;
      picked['surface-side'].push({ el: cand.el, r: cand.r, strategy: 'geometric' });
    }
    if (picked['surface-side'].length === 0) {
      for (let i = 0; i < geoSide.length; i++) {
        const cand = geoSide[i];
        if (isExemptNode(cand.el) || conflictsWithPicked('surface-side', cand.el)) continue;
        if (!inspectVisual(cand.el).visible) continue;
        picked['surface-side'].push({ el: cand.el, r: cand.r, strategy: 'geometric' });
        break;
      }
    }
  }

  if (needed['surface-main'] && !picked['surface-main'] && geoMain.length > 0) {
    geoMain.sort((a, b) => b.score - a.score);
    for (let i = 0; i < geoMain.length; i++) {
      const cand = geoMain[i];
      if (isExemptNode(cand.el) || conflictsWithPicked('surface-main', cand.el)) continue;
      if (!inspectVisual(cand.el).visible) continue;
      picked['surface-main'] = { el: cand.el, r: cand.r, strategy: 'geometric' };
      break;
    }
  }

  if (needed['surface-input'] && !picked['surface-input'] && geoInput.length > 0) {
    geoInput.sort((a, b) => b.score - a.score);
    for (let i = 0; i < geoInput.length; i++) {
      const cand = geoInput[i];
      if (isExemptNode(cand.el) || conflictsWithPicked('surface-input', cand.el)) continue;
      if (!inspectVisual(cand.el).visible) continue;
      picked['surface-input'] = { el: cand.el, r: cand.r, strategy: 'geometric' };
      break;
    }
  }

  // 6) 落标前二次安全校验，写入 data-prism-healed-part
  const healedRoles = [];
  const applyMark = (role, entry) => {
    if (!entry || !entry.el || isExemptNode(entry.el)) return;
    entry.el.setAttribute(cfg.attr, role);
    if (!healedRoles.includes(role)) healedRoles.push(role);
    details.push({
      role,
      strategy: entry.strategy,
      tag: String(entry.el.tagName || '').toLowerCase(),
      rect: {
        x: Math.round(entry.r.left),
        y: Math.round(entry.r.top),
        w: Math.round(entry.r.w),
        h: Math.round(entry.r.h),
      },
    });
  };

  if (picked['surface-main']) applyMark('surface-main', picked['surface-main']);
  for (let i = 0; i < picked['surface-side'].length; i++) applyMark('surface-side', picked['surface-side'][i]);
  if (picked['surface-input']) applyMark('surface-input', picked['surface-input']);

  return {
    partStates,
    totalApplicable,
    hitCount,
    hitRatePct,
    scannedNodes,
    budgetCap: cfg.maxScan,
    computedStyleCalls: csCalls,
    geometricHealed: healedRoles,
    healedDetails: details,
    elapsedMs: Math.round((now() - t0) * 100) / 100,
  };
})()`;
}

/**
 * 幂等移除页面中全部 data-prism-healed-part 属性，卸载或礼貌退让时保证零残留。
 */
export function buildCleanupGeometricHealExpr() {
  return `(() => {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') {
    return { cleaned: 0, remaining: 0 };
  }
  const nodes = document.querySelectorAll('[${HEAL_PART_ATTR}]');
  let cleaned = 0;
  for (let i = 0; i < nodes.length; i++) {
    nodes[i].removeAttribute('${HEAL_PART_ATTR}');
    cleaned++;
  }
  return { cleaned, remaining: document.querySelectorAll('[${HEAL_PART_ATTR}]').length };
})()`;
}
