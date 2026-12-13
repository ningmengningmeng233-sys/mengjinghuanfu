/**
 * @file src/theme/font-rules.mjs
 * @description Milestone 3 — 三区（UI / Chat / Code）+ 终端字体引擎
 *
 * 严格约束：
 *  - 支持 fontsMode: 'default' | 'global' | 'split'
 *  - 支持内置混排 preset（sourceHan / googleSans / system / custom）与三区独立字体覆盖
 *  - 严格豁免 Codicon / Lucide / Material / Seti / SVG 等所有图标字体，绝不污染图标字形
 *  - 绝不向 `.xterm` 发射 `font-family` CSS（终端字体通过 `terminalFontSync` API 修改 `xterm.options.fontFamily`）
 */

export const FONT_PRESET_STACKS = Object.freeze({
  sourceHan: {
    latin: '"Inter", "Segoe UI", -apple-system, BlinkMacSystemFont',
    cjk: '"Source Han Sans SC", "Noto Sans CJK SC", "PingFang SC", "Microsoft YaHei"',
    mono: '"JetBrains Mono", "Cascadia Code", "Sarasa Mono SC", "Fira Code", Consolas, monospace',
  },
  googleSans: {
    latin: '"Google Sans", "Product Sans", "Inter", -apple-system, BlinkMacSystemFont',
    cjk: '"Noto Sans SC", "PingFang SC", "Microsoft YaHei"',
    mono: '"Roboto Mono", "JetBrains Mono", "Cascadia Mono", Consolas, monospace',
  },
  system: {
    latin: 'system-ui, -apple-system, "Segoe UI", Roboto',
    cjk: '"PingFang SC", "Microsoft YaHei UI", "Microsoft YaHei", "Noto Sans CJK SC"',
    mono: 'ui-monospace, "Cascadia Code", "SF Mono", Consolas, "Liberation Mono", monospace',
  },
  custom: {
    latin: '"Inter", system-ui',
    cjk: '"Noto Sans SC", "Microsoft YaHei"',
    mono: '"JetBrains Mono", Consolas, monospace',
  },
});

export const TERMINAL_FONT_STACKS = Object.freeze({
  auto: '',
  jetbrainsMono: '"JetBrains Mono", "Cascadia Code", "Sarasa Mono SC", Consolas, monospace',
  cascadiaCode: '"Cascadia Code", "Cascadia Mono", "Sarasa Mono SC", Consolas, monospace',
  firaCode: '"Fira Code", "JetBrains Mono", Consolas, monospace',
  sarasaMono: '"Sarasa Mono SC", "JetBrains Mono", "Microsoft YaHei Mono", monospace',
  system: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
});

/**
 * 图标字体豁免选择器片段：保护 Codicon / Lucide / Material / Seti / SVG 不受文字字体规则覆盖
 */
export const ICON_EXEMPTION_CLAUSE =
  ':not(.codicon):not([class*="codicon"]):not([class*="lucide"]):not(.material-icons):not(.material-icons-outlined):not(.material-symbols-outlined):not([class*="seti"]):not([data-icon]):not(svg):not(svg *)';

const ICON_PROTECTION_CSS = `
/* 显式锁回所有图标字体家族，防止任何全局继承污染图标 */
.codicon, [class*="codicon-"] { font-family: codicon !important; }
.material-icons { font-family: 'Material Icons' !important; }
.material-icons-outlined { font-family: 'Material Icons Outlined' !important; }
.material-symbols-outlined { font-family: 'Material Symbols Outlined' !important; }
.seti-icon, [class*="seti-"] { font-family: seti !important; }
`.trim();

function sanitizeCssFontValue(val) {
  if (typeof val !== 'string') return '';
  const cleaned = val
    .replace(/[\r\n;{}<>]/g, '')
    .trim()
    .slice(0, 180);
  if (!cleaned) return '';
  // 若不含逗号或引号且包含空格，自动补引号
  if (!cleaned.includes(',') && !cleaned.includes('"') && !cleaned.includes("'") && /\s/.test(cleaned)) {
    return `"${cleaned}"`;
  }
  return cleaned;
}

function buildCombinedStack(latin, cjk, fallback = 'sans-serif') {
  const parts = [sanitizeCssFontValue(latin), sanitizeCssFontValue(cjk), fallback].filter(Boolean);
  return parts.join(', ');
}

/**
 * 解析三区（UI / Chat / Code）+ 终端有效字体栈
 */
export function resolveFontZones(cfg = {}) {
  const mode = ['default', 'global', 'split'].includes(cfg.fontsMode) ? cfg.fontsMode : 'default';
  const presetKey = Object.prototype.hasOwnProperty.call(FONT_PRESET_STACKS, cfg.fontFamily)
    ? cfg.fontFamily
    : 'sourceHan';
  const basePreset = FONT_PRESET_STACKS[presetKey];

  const customLatin = sanitizeCssFontValue(cfg.customLatinFont);
  const customCjk = sanitizeCssFontValue(cfg.customCjkFont);

  const globalUiStack =
    presetKey === 'custom' && (customLatin || customCjk)
      ? buildCombinedStack(customLatin || basePreset.latin, customCjk || basePreset.cjk, 'sans-serif')
      : buildCombinedStack(customLatin || basePreset.latin, customCjk || basePreset.cjk, 'sans-serif');

  const pickZoneFont = (zoneValue, customValue, defaultFallback) => {
    if (zoneValue === 'custom' || (zoneValue === '' && customValue)) {
      const c = sanitizeCssFontValue(customValue);
      return c ? `${c}, ${defaultFallback}` : defaultFallback;
    }
    if (zoneValue && zoneValue !== 'default' && zoneValue !== 'auto') {
      const cleaned = sanitizeCssFontValue(zoneValue);
      return cleaned ? `${cleaned}, ${defaultFallback}` : defaultFallback;
    }
    return defaultFallback;
  };

  let uiFontStack = '';
  let chatFontStack = '';
  let codeFontStack = '';

  if (mode === 'global') {
    uiFontStack = globalUiStack;
    chatFontStack = globalUiStack;
    codeFontStack = basePreset.mono;
  } else if (mode === 'split') {
    uiFontStack = pickZoneFont(cfg.uiFont, cfg.uiFontCustom, globalUiStack);
    chatFontStack = pickZoneFont(cfg.chatFont, cfg.chatFontCustom, uiFontStack);
    codeFontStack = pickZoneFont(cfg.codeFont, cfg.codeFontCustom, basePreset.mono);
  }

  let terminalFontStack = '';
  if (cfg.terminalFont === 'custom') {
    terminalFontStack = sanitizeCssFontValue(cfg.terminalFontCustom);
  } else if (cfg.terminalFont && cfg.terminalFont !== 'auto') {
    terminalFontStack =
      TERMINAL_FONT_STACKS[cfg.terminalFont] || sanitizeCssFontValue(cfg.terminalFont);
  }

  const uiFontSize = Number.isFinite(Number(cfg.uiFontSize)) && Number(cfg.uiFontSize) > 0
    ? Math.max(11, Math.min(20, Math.round(Number(cfg.uiFontSize))))
    : 0;

  return {
    mode,
    presetKey,
    uiFontStack,
    chatFontStack,
    codeFontStack,
    terminalFontStack,
    uiFontSize,
  };
}

/**
 * 构建三区字体 CSS（绝对不触碰 .xterm，且严格豁免图标字体）
 */
export function buildFontRulesCss(cfg = {}) {
  const z = resolveFontZones(cfg);
  if (z.mode === 'default' && !z.uiFontSize) {
    return '';
  }

  const lines = [
    '/* === DreamSkin Prism M3 Font Rules (3-Zone UI/Chat/Code + Icon Font Exemptions; terminal synced via JS options) === */',
    ':root {',
    z.uiFontStack ? `  --prism-font-ui: ${z.uiFontStack};` : '',
    z.chatFontStack ? `  --prism-font-chat: ${z.chatFontStack};` : '',
    z.codeFontStack ? `  --prism-font-code: ${z.codeFontStack};` : '',
    z.uiFontSize ? `  --prism-ui-font-size: ${z.uiFontSize}px;` : '',
    '}',
  ].filter(Boolean);

  if (z.uiFontStack) {
    lines.push(`
.monaco-workbench .part.sidebar ${ICON_EXEMPTION_CLAUSE},
.monaco-workbench .part.activitybar ${ICON_EXEMPTION_CLAUSE},
.monaco-workbench .part.titlebar ${ICON_EXEMPTION_CLAUSE},
.monaco-workbench .part.statusbar ${ICON_EXEMPTION_CLAUSE},
#agy-prism-panel ${ICON_EXEMPTION_CLAUSE} {
  font-family: var(--prism-font-ui);
  ${z.uiFontSize ? 'font-size: var(--prism-ui-font-size);' : ''}
}`.trim());
  } else if (z.uiFontSize) {
    lines.push(`
.monaco-workbench .part.sidebar,
.monaco-workbench .part.statusbar {
  font-size: var(--prism-ui-font-size);
}`.trim());
  }

  if (z.chatFontStack) {
    lines.push(`
:where(.interactive-session, .chat-markdown-part, [data-testid*="chat"], .agy-chat-message) ${ICON_EXEMPTION_CLAUSE},
:where(.interactive-session, .chat-markdown-part, [data-testid*="chat"], .agy-chat-message) :is(p, li, span, div, h1, h2, h3, blockquote)${ICON_EXEMPTION_CLAUSE} {
  font-family: var(--prism-font-chat);
}`.trim());
  }

  if (z.codeFontStack) {
    lines.push(`
.monaco-editor .view-lines,
.monaco-editor .view-line,
pre code,
.monaco-workbench code${ICON_EXEMPTION_CLAUSE} {
  font-family: var(--prism-font-code);
}`.trim());
  }

  lines.push(ICON_PROTECTION_CSS);
  return lines.join('\n\n');
}
