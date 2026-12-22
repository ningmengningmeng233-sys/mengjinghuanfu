// Semantic Parts -> Three-Mode Optical & Liquid Glass Bridge (DreamSkin Prism v4.1).
// Compiles any DreamSkin adapter's parts-map.json into a scoped CSS layer supporting:
// - optical: solid optical palettes + faceted bevel borders + micro-motion (zero backdrop-filter blur)
// - wallpaper: transparent hollow canvas + liquid glass islands over #agy-prism-stage
// - hybrid: user-picked combination respecting deterministic conflict resolution

import { resolveSkinComposition } from '../prism/shared/skin-modes.mjs';
import { resolveExplicitArtSceneEnabled, resolveExplicitRhineEnabled } from '../prism/shared/config-patch.mjs';
import { resolveSchemeTokens } from '../prism/shared/schema.mjs';
import { buildLiquidGlassCss } from './liquid-glass.mjs';
import { buildOpticsTokensCss } from './optics-tokens.mjs';
import { buildFontRulesCss } from './font-rules.mjs';
import { buildRhineThemeCss, resolveRhineAccent } from '../prism/rhine/rhine-theme-engine.mjs';
import { buildArtSceneThemeCss, resolveArtTheme } from '../prism/art-scenes/catalog.mjs';
import {
  DEFAULT_CODE_HARMONY,
  buildHarmonizedCodeCss,
  buildHarmonizedCodePalette,
  sanitizeCodeHarmonyConfig,
} from './apca-harmonizer.mjs';
import {
  DEFAULT_AUTOPILOT,
  buildAutopilotCss,
  sanitizeAutopilotConfig,
} from '../prism/autopilot/context-autopilot.mjs';
import { buildGeometricSelfHealCss } from '../core/self-healing-radar.mjs';

/**
 * Codex 原厂几何参数（20px 输入托盘 + 10px 侧栏激活胶囊 + 原厂 1px 极简边框）
 */
export const CODEX_NATIVE_GEOMETRY = Object.freeze({
  composerRadius: '20px',
  sidebarActiveRadius: '10px',
  cardRadius: '14px',
  bubbleRadius: '16px',
  hairlineWidth: '1px',
});

export const V5_PORCELAIN_BRIDGE_THEMES = Object.freeze({
  'daylight-crystal': {
    dark: {
      floor: '#10141c',
      chat: '#10141c',
      sidebar: 'rgba(12, 16, 24, 0.88)',
      composer: 'rgba(24, 30, 42, 0.92)',
      fg: '#f1f5f9',
      border: 'rgba(255, 255, 255, 0.09)',
    },
    light: {
      floor: '#eef4fb',
      chat: '#eef4fb',
      sidebar: 'rgba(255, 255, 255, 0.78)',
      composer: 'rgba(255, 255, 255, 0.88)',
      fg: '#0f172a',
      border: 'rgba(15, 23, 42, 0.08)',
    },
  },
  'warm-alabaster': {
    dark: {
      floor: '#1a1613',
      chat: '#1a1613',
      sidebar: 'rgba(20, 17, 14, 0.88)',
      composer: 'rgba(35, 30, 26, 0.94)',
      fg: '#f5efe6',
      border: 'rgba(255, 248, 240, 0.09)',
    },
    light: {
      floor: '#f7f3ec',
      chat: '#f7f3ec',
      sidebar: 'rgba(253, 251, 247, 0.86)',
      composer: 'rgba(255, 253, 249, 0.94)',
      fg: '#29221a',
      border: 'rgba(41, 34, 26, 0.09)',
    },
  },
  codex: {
    dark: {
      floor: '#181818',
      chat: '#181818',
      sidebar: '#232323',
      composer: '#363636',
      fg: '#FFFFFF',
      border: 'rgba(255, 255, 255, 0.08)',
    },
    light: {
      floor: '#FFFFFF',
      chat: '#FFFFFF',
      sidebar: '#F9F9F9',
      composer: '#FFFFFF',
      fg: '#0D0D0D',
      border: 'rgba(0, 0, 0, 0.08)',
    },
  },
  'codex-pure-white': {
    dark: {
      floor: '#181818',
      chat: '#181818',
      sidebar: '#232323',
      composer: '#363636',
      fg: '#FFFFFF',
      border: 'rgba(255, 255, 255, 0.08)',
    },
    light: {
      floor: '#FFFFFF',
      chat: '#FFFFFF',
      sidebar: '#F9F9F9',
      composer: '#FFFFFF',
      fg: '#0D0D0D',
      border: 'rgba(0, 0, 0, 0.08)',
    },
  },
  'codex-dark': {
    dark: {
      floor: '#181818',
      chat: '#181818',
      sidebar: '#232323',
      composer: '#363636',
      fg: '#FFFFFF',
      border: 'rgba(255, 255, 255, 0.08)',
    },
    light: {
      floor: '#FFFFFF',
      chat: '#FFFFFF',
      sidebar: '#F9F9F9',
      composer: '#FFFFFF',
      fg: '#0D0D0D',
      border: 'rgba(0, 0, 0, 0.08)',
    },
  },
  'codex-light': {
    dark: {
      floor: '#181818',
      chat: '#181818',
      sidebar: '#232323',
      composer: '#363636',
      fg: '#FFFFFF',
      border: 'rgba(255, 255, 255, 0.08)',
    },
    light: {
      floor: '#FFFFFF',
      chat: '#FFFFFF',
      sidebar: '#F9F9F9',
      composer: '#FFFFFF',
      fg: '#0D0D0D',
      border: 'rgba(0, 0, 0, 0.08)',
    },
  },
  'rhine-warm': {
    dark: {
      floor: '#171715',
      chat: '#171715',
      sidebar: '#12110f',
      composer: '#1f1e1b',
      fg: '#eceae4',
      border: '#282723',
    },
    light: {
      floor: '#f5f4ef',
      chat: '#f5f4ef',
      sidebar: '#eeece5',
      composer: '#fbfaf7',
      fg: '#181715',
      border: '#dfdcd3',
    },
  },
  'rhine-dark': {
    dark: {
      floor: '#171715',
      chat: '#171715',
      sidebar: '#12110f',
      composer: '#1f1e1b',
      fg: '#eceae4',
      border: '#282723',
    },
    light: {
      floor: '#f5f4ef',
      chat: '#f5f4ef',
      sidebar: '#eeece5',
      composer: '#fbfaf7',
      fg: '#181715',
      border: '#dfdcd3',
    },
  },
});

function formatPorcelainVars(theme, includeSolidChat) {
  const lines = [
    `  --prism-native-floor: ${theme.floor};`,
    `  --prism-surface-sidebar: ${theme.sidebar};`,
    `  --prism-surface-composer: ${theme.composer};`,
    `  --prism-fg: ${theme.fg};`,
    `  --prism-border-hairline: ${theme.border};`,
  ];
  if (includeSolidChat && (theme.chat || theme.floor)) {
    lines.splice(1, 0, `  --prism-surface-chat: ${theme.chat || theme.floor};`);
  }
  return lines.join('\n');
}

function buildPorcelainBridgeCss(rootPrefix, colorScheme, isDark, { includeSolidChat = false } = {}) {
  const entry = colorScheme ? V5_PORCELAIN_BRIDGE_THEMES[colorScheme] : null;
  if (!entry) return '';
  if (entry.dark && entry.light) {
    const fallback = isDark ? entry.dark : entry.light;
    return [
      `/* v5 porcelain scheme: ${colorScheme} (dynamic [data-prism-theme] scoping) */`,
      `${rootPrefix} {\n${formatPorcelainVars(fallback, includeSolidChat)}\n}`,
      `${rootPrefix}[data-prism-theme="dark"] {\n${formatPorcelainVars(entry.dark, includeSolidChat)}\n}`,
      `${rootPrefix}[data-prism-theme="light"] {\n${formatPorcelainVars(entry.light, includeSolidChat)}\n}`,
    ].join('\n');
  }
  return `/* v5 porcelain scheme: ${colorScheme} */\n${rootPrefix} {\n${formatPorcelainVars(entry, includeSolidChat)}\n}`;
}

function extractArtVarsBlock(artCss, themeId, polarity) {
  const escapedId = String(themeId || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`html\\[data-agy-prism-skin\\]\\[data-prism-art-scene="${escapedId}"\\]\\s*\\{([\\s\\S]*?)\\}`);
  const m = String(artCss || '').match(re);
  if (!m || !m[1]) return '';
  return `html[data-agy-prism-skin][data-prism-theme="${polarity}"][data-prism-art-scene="${themeId}"] {${m[1]}}`;
}

/**
 * Codex 极简昼夜纯净样式（源自 antigravity-codex-theme 00-base / 10-light-codex / 20-dark-codex）
 * 同时按 [data-prism-theme="dark"] 与 [data-prism-theme="light"] 动态分流，
 * 保留 data-has-browser-hole="true" 避让，零模糊、零霓虹、零外链、零全属性过渡。
 */
export function buildCodexMinimalCss({
  isDark = true,
  rootPrefix = 'html[data-agy-prism-skin][data-prism-skin-mode="codex-minimal"]',
} = {}) {
  const p = rootPrefix;
  const pDark = `${p}[data-prism-theme="dark"]`;
  const pLight = `${p}[data-prism-theme="light"]`;
  const darkPaletteVars = [
    '  --background: #181818 !important;',
    '  --content: #181818 !important;',
    '  --foreground: #FFFFFF !important;',
    '  --primary: #2C67C5 !important;',
    '  --primary-foreground: #FFFFFF !important;',
    '  --editor-selection-background: rgba(44, 103, 197, 0.38) !important;',
    '  --shell: #232323 !important;',
    '  --sidebar: #232323 !important;',
    '  --vscode-sideBar-background: #232323 !important;',
    '  --sidebar-secondary: #353535 !important;',
    '  --sidebar-muted: rgba(255, 255, 255, 0.06) !important;',
    '  --sidebar-border: rgba(255, 255, 255, 0.08) !important;',
    '  --secondary: rgba(255, 255, 255, 0.08) !important;',
    '  --secondary-foreground: #DEDEDE !important;',
    '  --muted: rgba(255, 255, 255, 0.05) !important;',
    '  --muted-foreground: #959595 !important;',
    '  --placeholder: #787878 !important;',
    '  --card: #232323 !important;',
    '  --card-border: rgba(255, 255, 255, 0.09) !important;',
    '  --card-edge: rgba(255, 255, 255, 0.08) !important;',
    '  --sash-line: rgba(255, 255, 255, 0.09) !important;',
    '  --border: rgba(255, 255, 255, 0.08) !important;',
    '  --glass: #282828 !important;',
    '  --glass-border: rgba(255, 255, 255, 0.09) !important;',
    '  --glass-highlight: rgba(255, 255, 255, 0.06) !important;',
    '  --onyx-frame: #282828 !important;',
    '  --onyx-well: #232323 !important;',
    '  --onyx-raised: #363636 !important;',
    '  --onyx-selected: #353535 !important;',
    '  --onyx-key: #303030 !important;',
    '  --home-glow: transparent !important;',
    '  --link: #60A5FA !important;',
    '  --code-foreground: #ECECEC !important;',
    '  --prism-native-floor: #181818 !important;',
    '  --prism-surface-chat: #181818 !important;',
    '  --prism-surface-sidebar: #232323 !important;',
    '  --prism-surface-composer: #363636 !important;',
    '  --prism-surface-card: #232323 !important;',
    '  --prism-surface-editor: #212121 !important;',
    '  --prism-surface-code-block: #212121 !important;',
    '  --prism-surface-popover: #282828 !important;',
    '  --prism-muted-bg: rgba(255, 255, 255, 0.06) !important;',
    '  --prism-fg: #FFFFFF !important;',
    '  --prism-fg-2: #ECECEC !important;',
    '  --prism-fg-muted: #959595 !important;',
    '  --prism-fg-faint: #787878 !important;',
    '  --prism-accent: #2C67C5 !important;',
    '  --prism-accent-rgb: 44, 103, 197 !important;',
    '  --prism-accent-fg: #FFFFFF !important;',
    '  --prism-link: #60A5FA !important;',
    '  --prism-border-hairline: rgba(255, 255, 255, 0.08) !important;',
    '  --prism-border-island: rgba(255, 255, 255, 0.08) !important;',
    '  --prism-border-card: rgba(255, 255, 255, 0.09) !important;',
    '  --prism-border-popover: rgba(255, 255, 255, 0.12) !important;',
    '  --ag-composer-tray-bg: #262626;',
    '  --ag-composer-card-bg: #363636;',
    '  --ag-composer-card-border: rgba(255, 255, 255, 0.07);',
    '  --ag-composer-card-shadow: 0 3px 12px rgba(0, 0, 0, 0.24), 0 1px 3px rgba(0, 0, 0, 0.18);',
    '  --ag-composer-card-focus-border: rgba(255, 255, 255, 0.12);',
    '  --ag-composer-card-focus-shadow: 0 5px 18px rgba(0, 0, 0, 0.34), 0 2px 5px rgba(0, 0, 0, 0.22);',
    '  --ag-composer-top-fg: #D4D4D4;',
    '  --ag-composer-top-hover-bg: rgba(255, 255, 255, 0.08);',
    '  --ag-composer-top-hover-fg: #FFFFFF;',
    '  --ag-composer-ctrl-fg: #DEDEDE;',
    '  --ag-send-btn-bg: #2C67C5;',
    '  --ag-send-btn-hover-bg: #3774D6;',
    '  --ag-send-btn-border: rgba(255, 255, 255, 0.12);',
    '  --ag-send-btn-shadow: 0 2px 6px rgba(0, 0, 0, 0.28);',
    '  --ag-cancel-btn-bg: rgba(255, 255, 255, 0.11);',
    '  --ag-cancel-btn-fg: #EAEAEA;',
    '  --ag-cancel-btn-hover-bg: rgba(255, 255, 255, 0.18);',
    '  --ag-cancel-btn-hover-fg: #FFFFFF;',
    '  --ag-sidebar-fg: #DEDEDE;',
    '  --ag-sidebar-row-fg: #CFCFCF;',
    '  --ag-sidebar-header-fg: #B8B8B8;',
    '  --ag-sidebar-header-title-fg: #EAEAEA;',
    '  --ag-sidebar-selected-bg: #353535;',
    '  --ag-sidebar-selected-fg: #FFFFFF;',
    '  --ag-sidebar-muted-fg: #8E8E8E;',
    '  --ag-menu-item-fg: #E8E8E8;',
    '  --ag-menu-header-fg: #959595;',
    '  --ag-dialog-title-fg: #FFFFFF;',
    '  --ag-dialog-item-fg: #E8E8E8;',
  ].join('\n');

  const lightPaletteVars = [
    '  --primary: #2B7FFF !important;',
    '  --primary-foreground: #FFFFFF !important;',
    '  --editor-selection-background: rgba(43, 127, 255, 0.22) !important;',
    '  --background: #FFFFFF !important;',
    '  --content: #FFFFFF !important;',
    '  --foreground: #0D0D0D !important;',
    '  --secondary-foreground: #171717 !important;',
    '  --muted-foreground: #676767 !important;',
    '  --placeholder: #8C8C8C !important;',
    '  --sidebar: #F9F9F9 !important;',
    '  --shell: #F9F9F9 !important;',
    '  --vscode-sideBar-background: #F9F9F9 !important;',
    '  --sidebar-secondary: #EFEFEF !important;',
    '  --sidebar-muted: #F4F4F4 !important;',
    '  --sidebar-border: rgba(0, 0, 0, 0.06) !important;',
    '  --border: rgba(0, 0, 0, 0.08) !important;',
    '  --card: #FFFFFF !important;',
    '  --card-border: rgba(0, 0, 0, 0.08) !important;',
    '  --card-edge: rgba(0, 0, 0, 0.06) !important;',
    '  --sash-line: rgba(0, 0, 0, 0.06) !important;',
    '  --onyx-frame: #EFEFEF !important;',
    '  --onyx-well: #F9F9F9 !important;',
    '  --onyx-raised: #FFFFFF !important;',
    '  --onyx-selected: #EFEFEF !important;',
    '  --onyx-key: #FFFFFF !important;',
    '  --glass: #FFFFFF !important;',
    '  --glass-border: rgba(0, 0, 0, 0.08) !important;',
    '  --glass-highlight: transparent !important;',
    '  --home-glow: transparent !important;',
    '  --link: #1D6FEF !important;',
    '  --code-foreground: #171717 !important;',
    '  --prism-native-floor: #FFFFFF !important;',
    '  --prism-surface-chat: #FFFFFF !important;',
    '  --prism-surface-sidebar: #F9F9F9 !important;',
    '  --prism-surface-composer: #FFFFFF !important;',
    '  --prism-surface-card: #FFFFFF !important;',
    '  --prism-surface-editor: #F6F6F6 !important;',
    '  --prism-surface-code-block: #F6F6F6 !important;',
    '  --prism-surface-popover: #FFFFFF !important;',
    '  --prism-muted-bg: rgba(0, 0, 0, 0.05) !important;',
    '  --prism-fg: #0D0D0D !important;',
    '  --prism-fg-2: #171717 !important;',
    '  --prism-fg-muted: #676767 !important;',
    '  --prism-fg-faint: #8C8C8C !important;',
    '  --prism-accent: #2B7FFF !important;',
    '  --prism-accent-rgb: 43, 127, 255 !important;',
    '  --prism-accent-fg: #FFFFFF !important;',
    '  --prism-link: #1D6FEF !important;',
    '  --prism-border-hairline: rgba(0, 0, 0, 0.08) !important;',
    '  --prism-border-island: rgba(0, 0, 0, 0.08) !important;',
    '  --prism-border-card: rgba(0, 0, 0, 0.08) !important;',
    '  --prism-border-popover: rgba(0, 0, 0, 0.12) !important;',
    '  --ag-composer-tray-bg: #F7F7F8;',
    '  --ag-composer-card-bg: #FFFFFF;',
    '  --ag-composer-card-border: rgba(0, 0, 0, 0.07);',
    '  --ag-composer-card-shadow: 0 2px 10px rgba(0, 0, 0, 0.035), 0 1px 2px rgba(0, 0, 0, 0.02);',
    '  --ag-composer-card-focus-border: rgba(0, 0, 0, 0.10);',
    '  --ag-composer-card-focus-shadow: 0 4px 16px rgba(0, 0, 0, 0.05), 0 1px 3px rgba(0, 0, 0, 0.03);',
    '  --ag-composer-top-fg: #171717;',
    '  --ag-composer-top-hover-bg: rgba(0, 0, 0, 0.06);',
    '  --ag-composer-top-hover-fg: #0D0D0D;',
    '  --ag-composer-ctrl-fg: #171717;',
    '  --ag-send-btn-bg: #2B7FFF;',
    '  --ag-send-btn-hover-bg: #1D6FEF;',
    '  --ag-send-btn-border: #2B7FFF;',
    '  --ag-send-btn-shadow: 0 2px 6px rgba(43, 127, 255, 0.28);',
    '  --ag-cancel-btn-bg: rgba(0, 0, 0, 0.07);',
    '  --ag-cancel-btn-fg: #171717;',
    '  --ag-cancel-btn-hover-bg: rgba(0, 0, 0, 0.12);',
    '  --ag-cancel-btn-hover-fg: #0D0D0D;',
    '  --ag-sidebar-fg: #171717;',
    '  --ag-sidebar-row-fg: #262626;',
    '  --ag-sidebar-header-fg: #404040;',
    '  --ag-sidebar-header-title-fg: #171717;',
    '  --ag-sidebar-selected-bg: #EFEFEF;',
    '  --ag-sidebar-selected-fg: #0D0D0D;',
    '  --ag-sidebar-muted-fg: #676767;',
    '  --ag-menu-item-fg: #171717;',
    '  --ag-menu-header-fg: #171717;',
    '  --ag-dialog-title-fg: #0D0D0D;',
    '  --ag-dialog-item-fg: #171717;',
  ].join('\n');

  const fallbackPaletteVars = isDark ? darkPaletteVars : lightPaletteVars;

  const darkScopedOverrides = `
${pDark} :is([data-markdown-root], [data-testid="user-message-content"], .prose, .markdown) {
  color: #ECECEC;
}
${pDark} :is([data-markdown-root], [data-testid="user-message-content"], .select-text, .prose, .markdown) :is(h1, h2, h3, h4, h5, h6, strong, b) {
  color: #FFFFFF;
}
${pDark} :is([data-markdown-root], .select-text, .prose, .markdown) :not(pre) > code {
  background-color: rgba(255, 255, 255, 0.085);
  border: 1px solid rgba(255, 255, 255, 0.10);
  border-radius: 5px;
  padding: 0.12em 0.36em;
  color: #EAEAEA !important;
}
${pDark} :is([data-testid="conversation-row-sidebar"], .agy-sidebar-row, [data-row-key^="session:"]):not([data-selected="true"]):not([aria-selected="true"]):hover span.truncate {
  color: #FFFFFF !important;
}
${pDark} .bg-border {
  background-color: rgba(255, 255, 255, 0.08) !important;
}`;

  const lightScopedOverrides = `
${pLight} :is([data-markdown-root], [data-testid="user-message-content"], .prose, .markdown) {
  color: #171717;
}
${pLight} :is([data-markdown-root], [data-testid="user-message-content"], .select-text, .prose, .markdown) :is(h1, h2, h3, h4, h5, h6, strong, b) {
  color: #0D0D0D;
}
${pLight} :is([data-markdown-root], .select-text, .prose, .markdown) :not(pre) > code {
  background-color: rgba(0, 0, 0, 0.055);
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 5px;
  padding: 0.12em 0.36em;
  color: #171717 !important;
}
${pLight} .bg-border {
  background-color: rgba(0, 0, 0, 0.08) !important;
}`;

  return [
    `/* codex-minimal native dual-polarity (default=${isDark ? 'dark' : 'light'}, dynamic [data-prism-theme]) */`,
    `${p},`,
    `${p} body {`,
    fallbackPaletteVars,
    '}',
    `${pDark},`,
    `${pDark} body {`,
    darkPaletteVars,
    '}',
    `${pLight},`,
    `${pLight} body {`,
    lightPaletteVars,
    '}',
    `${p} body:not([data-has-browser-hole="true"]),`,
    `${p} body[data-agy-font]:not([data-has-browser-hole="true"]) {`,
    '  background-color: var(--background) !important;',
    '  color: var(--foreground) !important;',
    '}',
    `${p} :is(.bg-sidebar, [data-slot="sidebar"]):not([data-has-browser-hole="true"]) {`,
    '  background-color: var(--sidebar) !important;',
    '}',
    `${p} :is(pre, .md-code-block, .code-block) {`,
    '  background-color: var(--prism-surface-code-block) !important;',
    '  color: var(--code-foreground) !important;',
    '  border: 1px solid var(--card-border) !important;',
    '}',
    `${p} :is(.surface-glass, .agy-fastpick.surface-glass, .quick-input-widget.surface-glass, .agy-user-bubble) {`,
    '  backdrop-filter: none !important;',
    '  -webkit-backdrop-filter: none !important;',
    '}',
    `${p} .agy-inset-shell {`,
    '  --card-edge: var(--card-border) !important;',
    '  --sash-line: var(--card-border) !important;',
    '}',
    `${p} .agy-sheet[data-sheet-inset] [data-main-content-body]::after,`,
    `${p} .agy-inset-shell [data-side-panel-body]::after {`,
    '  box-shadow: inset 0 0 0 1px var(--card-edge) !important;',
    '}',
    `${p} :is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer, .surface-composer.bg-card-border) {`,
    '  --nux-composer-frame-radius: 21px;',
    '  --nux-composer-radius: 20px;',
    '  padding: 1px !important;',
    '  background-color: var(--ag-composer-tray-bg) !important;',
    '  border: 0 !important;',
    '  border-radius: 21px !important;',
    '  box-shadow: none !important;',
    '  outline: none !important;',
    '  transition: border-color 180ms ease, box-shadow 180ms ease !important;',
    '}',
    `${p} :is(.surface-composer > .surface-composer-card, .surface-composer-card.bg-card, [id="antigravity.agentSidePanelInputBox"] .surface-composer-card, [id="antigravity.agentSidePanelInputBox"] > div.bg-card, [data-composer-card]) {`,
    '  background-color: var(--ag-composer-card-bg) !important;',
    '  border: 1px solid var(--ag-composer-card-border) !important;',
    '  border-radius: 20px !important;',
    '  box-shadow: var(--ag-composer-card-shadow) !important;',
    '  outline: none !important;',
    '  transition: box-shadow 220ms cubic-bezier(0.16, 1, 0.3, 1), border-color 220ms ease !important;',
    '}',
    `${p} :is(.surface-composer:focus-within > .surface-composer-card, .surface-composer-card:focus-within, [id="antigravity.agentSidePanelInputBox"]:focus-within .surface-composer-card, [data-composer-card]:focus-within) {`,
    '  border-color: var(--ag-composer-card-focus-border) !important;',
    '  box-shadow: var(--ag-composer-card-focus-shadow) !important;',
    '}',
    `${p} :is([data-testid="voice-live-pill"], button[data-testid="send-button"], .agy-send-button) {`,
    '  background-color: var(--ag-send-btn-bg) !important;',
    '  color: #FFFFFF !important;',
    '  border: 1px solid var(--ag-send-btn-border) !important;',
    '  box-shadow: var(--ag-send-btn-shadow) !important;',
    '}',
    `${p} :is([data-testid="voice-live-pill"], button[data-testid="send-button"], .agy-send-button):hover {`,
    '  background-color: var(--ag-send-btn-hover-bg) !important;',
    '}',
    `${p} #antigravity\\.agentSidePanelInputBox button[data-testid="input-cancel-button"] {`,
    '  background-color: var(--ag-cancel-btn-bg) !important;',
    '  color: var(--ag-cancel-btn-fg) !important;',
    '}',
    `${p} #antigravity\\.agentSidePanelInputBox button[data-testid="input-cancel-button"]:hover {`,
    '  background-color: var(--ag-cancel-btn-hover-bg) !important;',
    '  color: var(--ag-cancel-btn-hover-fg) !important;',
    '}',
    `${p} :is([data-testid="conversation-row-sidebar"][data-selected="true"], .agy-sidebar-row[data-selected="true"], [data-row-key^="session:"][data-selected="true"], [data-row-key^="session:"][aria-selected="true"], [data-row-key^="session:"][data-active="true"]) {`,
    '  background-color: var(--ag-sidebar-selected-bg) !important;',
    '  --row-bg: var(--ag-sidebar-selected-bg) !important;',
    '  border-radius: 10px !important;',
    '  box-shadow: none !important;',
    '  color: var(--ag-sidebar-selected-fg) !important;',
    '}',
    `${p} :is([data-testid="conversation-row-sidebar"][data-selected="true"] span, [data-row-key^="session:"][data-selected="true"] span, [data-row-key^="session:"][aria-selected="true"] span, [data-row-key^="session:"][data-active="true"] span, .bg-sidebar [data-active="true"], .bg-sidebar [aria-selected="true"], [data-slot="sidebar"] [data-active="true"], [data-slot="sidebar"] [aria-selected="true"]) {`,
    '  color: var(--ag-sidebar-selected-fg) !important;',
    '}',
    `${p} :is(.bg-sidebar, [data-slot="sidebar"]) :is(a, button, [class*="truncate"], [class*="text-sm"], [class*="text-xs"]) {`,
    '  color: var(--ag-sidebar-fg) !important;',
    '}',
    `${p} :is(.bg-sidebar, [data-slot="sidebar"]) :is([class*="text-muted"], [class*="text-[11px]"], [class*="uppercase"]) {`,
    '  color: var(--ag-sidebar-muted-fg) !important;',
    '}',
    darkScopedOverrides,
    lightScopedOverrides,
  ]
    .filter(Boolean)
    .join('\n');
}

function splitSelectors(sel) {
  return String(sel || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function scopeSelectors(sel, attrPrefix = 'html[data-agy-prism-skin]') {
  const parts = splitSelectors(sel);
  if (parts.length === 0) return '';
  return parts
    .map((s) => {
      if (s.startsWith('html')) return s.replace(/^html\b/, attrPrefix);
      return `${attrPrefix} ${s}`;
    })
    .join(',\n');
}

function collectPartSelectors(entry, keys = ['selector']) {
  if (!entry || typeof entry !== 'object') return [];
  const out = [];
  for (const k of keys) {
    if (typeof entry[k] === 'string' && entry[k].trim()) {
      out.push(...splitSelectors(entry[k]));
    }
  }
  return [...new Set(out)];
}

function rgbTripletToHex(triplet, fallback = '#15161a') {
  const m = /^(\d+)\s*,\s*(\d+)\s*,\s*(\d+)$/.exec(String(triplet || '').trim());
  if (!m) return fallback;
  const to2 = (v) => Math.max(0, Math.min(255, Number(v) || 0)).toString(16).padStart(2, '0');
  return `#${to2(m[1])}${to2(m[2])}${to2(m[3])}`;
}

function isSimpleHexColor(s) {
  return typeof s === 'string' && /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(s.trim());
}

function resolveBridgeHarmonizerAnchor({
  skinMode = 'wallpaper',
  colorScheme = '',
  isDark = true,
  rhine = null,
  useRhine = false,
  useArtScene = false,
  artTheme = null,
  config = null,
  bgColor = '',
  accentColor = '',
} = {}) {
  const polarity = isDark ? 'dark' : 'light';
  const tok = resolveSchemeTokens(
    config && typeof config === 'object'
      ? { ...config, ...(colorScheme ? { colorScheme } : {}) }
      : { colorScheme: colorScheme || 'prism-default' },
    polarity,
  );
  let bg = isSimpleHexColor(bgColor) ? bgColor.trim() : '';
  let accent = isSimpleHexColor(accentColor) ? accentColor.trim() : '';

  if (useArtScene && artTheme && artTheme.palette) {
    const artPol = isDark ? artTheme.palette.dark : artTheme.palette.light;
    if (!bg && artPol && isSimpleHexColor(artPol.bg)) bg = artPol.bg.trim();
    if (!accent && artPol && isSimpleHexColor(artPol.accent)) accent = artPol.accent.trim();
  }
  if (useRhine || skinMode === 'rhine-lab') {
    if (!bg) bg = isDark ? '#171715' : '#f5f4ef';
    if (!accent) {
      const rhAcc = resolveRhineAccent(rhine || {});
      accent = isDark ? rhAcc.dark : rhAcc.light;
    }
  }
  if (skinMode === 'codex-minimal') {
    if (!bg) bg = isDark ? '#181818' : '#ffffff';
    if (!accent) accent = isDark ? '#2c67c5' : '#2b7fff';
  }
  if (!bg) {
    const porcelain = colorScheme ? V5_PORCELAIN_BRIDGE_THEMES[colorScheme] : null;
    const pTone = porcelain && (porcelain.dark && porcelain.light ? porcelain[polarity] : porcelain);
    if (pTone && isSimpleHexColor(pTone.floor)) {
      bg = pTone.floor.trim();
    } else {
      bg = rgbTripletToHex(tok.baseRgb, isDark ? '#0e0e11' : '#f4f7fb');
    }
  }
  if (!accent) {
    accent = isSimpleHexColor(tok.accent) ? tok.accent.trim() : (isDark ? '#669df6' : '#2563eb');
  }
  return { bg, accent };
}

function appendV5ExpertBridgeBlocks({
  blocks,
  rootPrefix,
  isDark,
  codeHarmony,
  autopilot,
  bg,
  accent,
  enableGeometricSelfHeal = true,
  allowHealBlur = true,
}) {
  const cleanCodeHarmony = sanitizeCodeHarmonyConfig(codeHarmony || {}, DEFAULT_CODE_HARMONY);
  const cleanAutopilot = sanitizeAutopilotConfig(autopilot || {}, DEFAULT_AUTOPILOT);
  let codeHarmonySummary = { enabled: false };

  if (cleanCodeHarmony.enabled !== false) {
    const palette = buildHarmonizedCodePalette({
      bg,
      accent,
      dark: isDark,
      strength: cleanCodeHarmony.strength,
      minCodeLc: cleanCodeHarmony.minCodeLc,
      minCommentLc: cleanCodeHarmony.minCommentLc,
      cvdSafeDiff: cleanCodeHarmony.cvdSafeDiff,
    });
    blocks.push(
      buildHarmonizedCodeCss(palette, {
        selector: rootPrefix,
        includeTerminal: cleanCodeHarmony.terminalHarmony !== false,
        includeMonaco: true,
      }),
    );
    codeHarmonySummary = {
      enabled: true,
      bg: palette.meta.bg,
      accent: palette.meta.accent,
      dark: palette.meta.dark,
      strength: palette.meta.strength,
      minCodeLc: palette.meta.minCodeLc,
      minCommentLc: palette.meta.minCommentLc,
      terminalHarmony: cleanCodeHarmony.terminalHarmony !== false,
      cvdSafeDiff: cleanCodeHarmony.cvdSafeDiff !== false,
      lutAccelerator: palette.meta.lutAccelerator,
      diagnostics: palette.meta.diagnostics,
    };
  }

  if (cleanAutopilot.enabled !== false) {
    blocks.push(buildAutopilotCss(cleanAutopilot, isDark));
  }

  if (enableGeometricSelfHeal !== false) {
    let healCss = buildGeometricSelfHealCss();
    if (!allowHealBlur) {
      healCss = healCss
        .replace(/backdrop-filter:\s*blur\([^;]*\)\s*saturate\([^;]*\);/gi, 'backdrop-filter: none;')
        .replace(/-webkit-backdrop-filter:\s*blur\([^;]*\)\s*saturate\([^;]*\);/gi, '-webkit-backdrop-filter: none;');
    }
    blocks.push(healCss);
  }

  return codeHarmonySummary;
}

export function compileAdapterPrismCss({
  appId = '',
  partsMap = {},
  extraCss = '',
  mode = 'full',
  composition = null,
  codexNativeGeometry = false,
  colorScheme = '',
  liquidGlass = null,
  optics = null,
  fonts = null,
  rhine = null,
  artScene = null,
  codeHarmony = null,
  autopilot = null,
  config = null,
  bgColor = '',
  accentColor = '',
  enableGeometricSelfHeal = true,
  userThemesDir = '',
  isDark = true,
} = {}) {
  const map = partsMap && typeof partsMap === 'object' ? partsMap : {};
  const isCompat = mode === 'compat';
  const comp =
    composition && typeof composition === 'object' && composition.effectiveModules
      ? composition
      : resolveSkinComposition({ skinMode: 'wallpaper' }, { appId, adapterMode: mode, hasWallpaper: true });
  const skinMode = comp.skinMode || 'wallpaper';
  const eff = comp.effectiveModules || {};
  const isCodexMinimal = skinMode === 'codex-minimal';
  const useCodexGeo = isCodexMinimal || (skinMode === 'hybrid' && codexNativeGeometry === true);
  const useRhine = resolveExplicitRhineEnabled({ skinMode }, rhine);
  const useArtScene = resolveExplicitArtSceneEnabled({ skinMode }, artScene);
  const resolvedArtTheme = useArtScene ? resolveArtTheme(artScene?.themeId || 'washi', userThemesDir) : null;
  const resolvedCodeHarmonyInput = codeHarmony || (config && config.codeHarmony) || null;
  const resolvedAutopilotInput = autopilot || (config && config.autopilot) || null;
  const harmonizerAnchor = resolveBridgeHarmonizerAnchor({
    skinMode,
    colorScheme,
    isDark,
    rhine,
    useRhine,
    useArtScene,
    artTheme: resolvedArtTheme,
    config,
    bgColor,
    accentColor,
  });
  const useWallpaper = Boolean(eff.wallpaperLayer) && !isCodexMinimal;
  const useTransparentCanvas = useWallpaper || useArtScene;
  const useGlass = Boolean(eff.glassLayer) && useWallpaper && !isCompat;
  const useOpticalFacet = Boolean(eff.opticalFacet);
  const useRippleField = Boolean(eff.rippleField);
  const useMicroMotion = Boolean(eff.microMotion);

  const rootPrefix = `html[data-agy-prism-skin][data-prism-skin-mode="${skinMode}"]`;
  const blocks = [
    `/* DreamSkin Prism v5.0 Adapter Bridge (${appId || 'generic'}, mode=${isCompat ? 'compat' : 'full'}, skinMode=${skinMode}, codexGeo=${useCodexGeo}) */`,
  ];
  const coveredParts = [];

  const porcelainCss = buildPorcelainBridgeCss(rootPrefix, colorScheme, isDark, {
    includeSolidChat: !useTransparentCanvas,
  });
  if (porcelainCss) {
    blocks.push(porcelainCss);
  }

  if (useCodexGeo) {
    blocks.push(
      `/* codexNativeGeometry */\n${rootPrefix} {\n  --prism-r-card: ${CODEX_NATIVE_GEOMETRY.composerRadius} !important;\n  --prism-r-ctl: ${CODEX_NATIVE_GEOMETRY.sidebarActiveRadius} !important;\n  --prism-r-island: ${CODEX_NATIVE_GEOMETRY.cardRadius} !important;\n}`,
    );
  }

  // 1. app.root
  const rootEntry = map['app.root'];
  const rootSels = collectPartSelectors(rootEntry, ['selector', 'scopeBody']);
  if (rootSels.length > 0) {
    coveredParts.push('app.root');
    const scoped = scopeSelectors(rootSels.join(', '), rootPrefix);
    blocks.push(
      useTransparentCanvas
        ? `/* part: app.root (${useArtScene ? 'art-canvas' : 'wallpaper canvas'}) */\n${scoped} {\n  background-color: transparent !important;\n  background-image: none !important;\n}`
        : `/* part: app.root (solid optical surface) */\n${scoped} {\n  background-color: var(--prism-native-floor, var(--prism-surface-chat)) !important;\n  color: var(--prism-fg) !important;\n}`,
    );
  } else {
    blocks.push(
      useTransparentCanvas
        ? `/* part: app.root (fallback) */\n${rootPrefix} body, ${rootPrefix} #root {\n  background-color: transparent !important;\n}`
        : `/* part: app.root (optical fallback) */\n${rootPrefix} body, ${rootPrefix} #root {\n  background-color: var(--prism-native-floor, #0e0e11) !important;\n  color: var(--prism-fg) !important;\n}`,
    );
  }

  if (isCompat && useWallpaper) {
    if (isCodexMinimal) {
      blocks.push(buildCodexMinimalCss({ isDark, rootPrefix }));
    }

    if (extraCss && String(extraCss).trim()) {
      blocks.push(`/* adapter extra css */\n${String(extraCss).trim()}`);
    }
    const compatCodeHarmony = appendV5ExpertBridgeBlocks({
      blocks,
      rootPrefix,
      isDark,
      codeHarmony: resolvedCodeHarmonyInput,
      autopilot: resolvedAutopilotInput,
      bg: harmonizerAnchor.bg,
      accent: harmonizerAnchor.accent,
      enableGeometricSelfHeal,
      allowHealBlur: useGlass,
    });
    return {
      mode: 'compat',
      skinMode,
      codexNativeGeometry: useCodexGeo,
      coveredParts,
      codeHarmony: compatCodeHarmony,
      adapterCss: blocks.join('\n\n') + '\n',
    };
  }

  const glassBlurMd = useGlass
    ? '  backdrop-filter: blur(var(--prism-blur-md, 16px)) saturate(140%) !important;\n  -webkit-backdrop-filter: blur(var(--prism-blur-md, 16px)) saturate(140%) !important;\n'
    : '  backdrop-filter: none !important;\n  -webkit-backdrop-filter: none !important;\n';
  const glassBlurLg = useGlass
    ? '  backdrop-filter: blur(var(--prism-blur-lg, 20px)) saturate(145%) !important;\n  -webkit-backdrop-filter: blur(var(--prism-blur-lg, 20px)) saturate(145%) !important;\n'
    : '  backdrop-filter: none !important;\n  -webkit-backdrop-filter: none !important;\n';
  const glassBlurXl = useGlass
    ? '  backdrop-filter: blur(var(--prism-blur-xl, 26px)) saturate(155%) !important;\n  -webkit-backdrop-filter: blur(var(--prism-blur-xl, 26px)) saturate(155%) !important;\n'
    : '  backdrop-filter: none !important;\n  -webkit-backdrop-filter: none !important;\n';

  // 2. app.content (transparent when wallpaper OR Obsidian rippleField is active so Bottom Horizon Glow + ASCII matrix shine through!)
  const contentSels = collectPartSelectors(map['app.content'], ['selector', 'wrap', 'card']);
  if (contentSels.length > 0) {
    coveredParts.push('app.content');
    const contentBg = useWallpaper
      ? 'var(--prism-surface-canvas, transparent)'
      : useRippleField
        ? 'transparent'
        : 'var(--prism-surface-chat)';
    blocks.push(
      `/* part: app.content */\n${scopeSelectors(contentSels.join(', '), rootPrefix)} {\n  background-color: ${contentBg} !important;\n  color: var(--prism-fg) !important;\n}`,
    );
  }

  // 3. app.sidebar
  const sidebarSels = collectPartSelectors(map['app.sidebar'], ['selector', 'pane']);
  if (sidebarSels.length > 0) {
    coveredParts.push('app.sidebar');
    const sbExtra = useWallpaper
      ? `  border-radius: var(--prism-r-island, 12px) !important;\n  box-shadow: inset 0 1px 0 var(--prism-specular-top), var(--prism-shadow-island) !important;\n`
      : `  border-right: 1px solid var(--prism-border-hairline) !important;\n  box-shadow: none !important;\n`;
    blocks.push(
      `/* part: app.sidebar */\n${scopeSelectors(sidebarSels.join(', '), rootPrefix)} {\n  background: ${useWallpaper ? 'var(--prism-sheen, none), ' : ''}var(--prism-surface-sidebar) !important;\n${glassBlurMd}  border-color: var(--prism-border-island) !important;\n${sbExtra}  color: var(--prism-fg) !important;\n}`,
    );
  }

  // 4. app.sidebar.item
  const itemSels = collectPartSelectors(map['app.sidebar.item'], ['selector', 'active']);
  if (itemSels.length > 0) {
    coveredParts.push('app.sidebar.item');
    blocks.push(
      `/* part: app.sidebar.item */\n${scopeSelectors(itemSels.join(', '), rootPrefix)} {\n  border-radius: var(--prism-r-ctl, 8px) !important;\n  transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease;\n}`,
    );
  }

  // 5. app.topbar
  const topbarSels = collectPartSelectors(map['app.topbar'], ['selector']);
  if (topbarSels.length > 0) {
    coveredParts.push('app.topbar');
    blocks.push(
      `/* part: app.topbar */\n${scopeSelectors(topbarSels.join(', '), rootPrefix)} {\n  background: ${useWallpaper ? 'var(--prism-surface-sidebar)' : 'transparent'} !important;\n${glassBlurMd}  border-bottom: 1px solid var(--prism-border-hairline) !important;\n}`,
    );
  }

  // 6. chat.messages (transparent over main canvas so Horizon Glow & Ripple Field or Wallpaper shine cleanly)
  const msgSels = collectPartSelectors(map['chat.messages'], ['selector', 'list', 'shell']);
  if (msgSels.length > 0) {
    coveredParts.push('chat.messages');
    blocks.push(
      `/* part: chat.messages */\n${scopeSelectors(msgSels.join(', '), rootPrefix)} {\n  background-color: transparent !important;\n  color: var(--prism-fg) !important;\n}`,
    );
  }

  // 7. chat.bubble.user
  const bubbleSels = collectPartSelectors(map['chat.bubble.user'], ['selector']);
  if (bubbleSels.length > 0) {
    coveredParts.push('chat.bubble.user');
    blocks.push(
      `/* part: chat.bubble.user */\n${scopeSelectors(bubbleSels.join(', '), rootPrefix)} {\n  background-color: var(--prism-surface-card) !important;\n  background-image: linear-gradient(rgba(255, 255, 255, 0.024) 0%, transparent 56%) !important;\n  border: 1px solid var(--prism-border-card) !important;\n  border-radius: 16px !important;\n  box-shadow: inset 0 1px 0 var(--prism-specular-top), 0 6px 20px -10px rgba(0, 0, 0, 0.36) !important;\n  color: var(--prism-fg) !important;\n}`,
    );
  }

  // 8. chat.composer (Smoked Obsidian floating card; overflow: visible preserves mascot stage on top edge!)
  const compSels = collectPartSelectors(map['chat.composer'], ['selector', 'dock']);
  const compCardSels = collectPartSelectors(map['chat.composer'], ['selector']);
  if (compCardSels.length > 0) {
    coveredParts.push('chat.composer');
    blocks.push(
      `/* part: chat.composer */\n${scopeSelectors(compCardSels.join(', '), rootPrefix)} {\n  position: relative !important;\n  overflow: visible !important;\n  background: ${useWallpaper ? 'var(--prism-sheen, none), ' : ''}var(--prism-surface-composer) !important;\n${glassBlurLg}  border: 1px solid var(--prism-border-card) !important;\n  border-radius: var(--prism-r-card, 14px) !important;\n  box-shadow: inset 0 1px 0 var(--prism-specular-top), var(--prism-shadow-island) !important;\n}`,
    );
  } else if (compSels.length > 0) {
    coveredParts.push('chat.composer');
    blocks.push(
      `/* part: chat.composer */\n${scopeSelectors(compSels.join(', '), rootPrefix)} {\n  background: var(--prism-sheen, none), var(--prism-surface-composer) !important;\n${glassBlurLg}  border: 1px solid var(--prism-border-card) !important;\n  border-radius: var(--prism-r-card, 14px) !important;\n  box-shadow: inset 0 1px 0 var(--prism-specular-top) !important;\n}`,
    );
  }

  // 9. code.block
  const codeSels = collectPartSelectors(map['code.block'], ['selector']);
  if (codeSels.length > 0) {
    coveredParts.push('code.block');
    blocks.push(
      `/* part: code.block */\n${scopeSelectors(codeSels.join(', '), rootPrefix)} {\n  background-color: var(--prism-surface-editor) !important;\n  border: 1px solid var(--prism-border-hairline) !important;\n  border-radius: var(--prism-r-card, 12px) !important;\n}`,
    );
  }

  // 10. overlay.panel
  const overlaySels = collectPartSelectors(map['overlay.panel'], ['selector']);
  if (overlaySels.length > 0) {
    coveredParts.push('overlay.panel');
    blocks.push(
      `/* part: overlay.panel */\n${scopeSelectors(overlaySels.join(', '), rootPrefix)} {\n  background: var(--prism-surface-popover) !important;\n${glassBlurXl}  border: 1px solid var(--prism-border-popover) !important;\n  border-radius: var(--prism-r-sheet, 14px) !important;\n  box-shadow: var(--prism-shadow-popover) !important;\n}`,
    );
  }

  // 11. Smoked Obsidian Optical Facet & Specular Hairlines (subtle, refined — real rainbow rim drawn by 300Hz GPU Canvas!)
  if (useOpticalFacet) {
    const facetPrefix = 'html[data-agy-prism-skin][data-prism-optical-facet="on"]';
    const facetTargets = [...compCardSels, ...bubbleSels, ...codeSels];
    if (facetTargets.length > 0) {
      blocks.push(
        `/* module: opticalFacet (Smoked Obsidian hairline + top specular bevel) */\n${scopeSelectors(facetTargets.join(', '), facetPrefix)} {\n  border: 1px solid var(--prism-border-card) !important;\n  box-shadow: inset 0 1px 0 var(--prism-specular-top, rgba(255, 255, 255, 0.085)), 0 10px 28px -12px rgba(0, 0, 0, 0.44) !important;\n}`,
      );
    }
  }

  // 12. Micro-motion spring hover & composer focus halo (respects prefers-reduced-motion)
  if (useMicroMotion) {
    const motionPrefix = 'html[data-agy-prism-skin][data-prism-motion="on"]';
    const motionLines = [];
    if (itemSels.length > 0) {
      motionLines.push(
        `${scopeSelectors(itemSels.join(', '), motionPrefix)}:hover {\n  background-color: var(--prism-muted-bg) !important;\n}`,
      );
    }
    if (compCardSels.length > 0) {
      motionLines.push(
        `${scopeSelectors(compCardSels.join(', '), motionPrefix)}:focus-within {\n  border-color: rgba(var(--prism-accent-rgb, 102, 157, 246), 0.34) !important;\n  box-shadow: inset 0 1px 0 var(--prism-specular-top, rgba(255, 255, 255, 0.1)), 0 0 0 1px rgba(var(--prism-accent-rgb, 102, 157, 246), 0.14), 0 14px 36px -12px rgba(0, 0, 0, 0.52) !important;\n}`,
      );
    }
    if (motionLines.length > 0) {
      blocks.push(
        `/* module: microMotion */\n${motionLines.join('\n')}\n@media (prefers-reduced-motion: reduce) {\n  ${motionPrefix} * { transition-duration: 0.01ms !important; animation-duration: 0.01ms !important; }\n}`,
      );
    }
  }

  if (isCodexMinimal) {
    blocks.push(buildCodexMinimalCss({ isDark, rootPrefix }));
  }

  if (extraCss && String(extraCss).trim()) {
    blocks.push(`/* adapter extra css */\n${String(extraCss).trim()}`);
  }

  if (liquidGlass) {
    blocks.push(buildLiquidGlassCss({ appearance: liquidGlass, isDark }));
  }
  if (optics) {
    blocks.push(buildOpticsTokensCss({ isDark, ...(typeof optics === 'object' ? optics : {}) }));
  }
  if (fonts) {
    const fCss = buildFontRulesCss(fonts);
    if (fCss) blocks.push(fCss);
  }
  if (useRhine) {
    blocks.push(buildRhineThemeCss());
  }
  if (useArtScene) {
    const artTheme = resolvedArtTheme || resolveArtTheme(artScene?.themeId || 'washi', userThemesDir);
    const artBaseCss = buildArtSceneThemeCss(artTheme, isDark, artScene || {});
    const artLightVars = extractArtVarsBlock(buildArtSceneThemeCss(artTheme, false, artScene || {}), artTheme.id, 'light');
    const artDarkVars = extractArtVarsBlock(buildArtSceneThemeCss(artTheme, true, artScene || {}), artTheme.id, 'dark');
    blocks.push([artBaseCss, artDarkVars, artLightVars].filter(Boolean).join('\n'));
  }

  const codeHarmonySummary = appendV5ExpertBridgeBlocks({
    blocks,
    rootPrefix,
    isDark,
    codeHarmony: resolvedCodeHarmonyInput,
    autopilot: resolvedAutopilotInput,
    bg: harmonizerAnchor.bg,
    accent: harmonizerAnchor.accent,
    enableGeometricSelfHeal,
    allowHealBlur: useGlass,
  });

  return {
    mode: isCompat ? 'compat' : 'full',
    skinMode,
    codexNativeGeometry: useCodexGeo,
    coveredParts,
    codeHarmony: codeHarmonySummary,
    adapterCss: blocks.join('\n\n') + '\n',
  };
}
