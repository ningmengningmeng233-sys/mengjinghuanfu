/**
 * @file src/prism/host/channels/index.mjs
 * @description Milestone 3 — 宿主前端频道统一清单与按配置条件汇编器
 */

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

export const HOST_CHANNEL_MANIFEST = Object.freeze([
  { id: 'ch2-omni', file: 'ch2-omni.js', flag: 'omniViewer', defaultOff: true, forbidInDsh: true },
  { id: 'ch3-sidebar-studio', file: 'ch3-sidebar-studio.js', flagsAny: ['sidebarStudio', 'sidebarNavFold'], defaultOff: true },
  { id: 'ch4-5-i18n-thought', file: 'ch4-5-i18n-thought.js', flag: 'hostLocalization' },
  { id: 'ch6-inline-diff', file: 'ch6-inline-diff.js', flag: 'inlineDiff' },
  { id: 'ch11-suggester', file: 'ch11-suggester.js', flag: 'promptSuggester', defaultOff: true },
  { id: 'ch15-workbench-enhancer', file: 'ch15-workbench-enhancer.js' },
  { id: 'ch16-context-menu-btw', file: 'ch16-context-menu-btw.js', flag: 'contextMenuBtw' },
  { id: 'ch17-project-partitions', file: 'ch17-project-partitions.js', flag: 'projectPartitions', defaultOff: true },
  { id: 'ch18-side-panel-vtabs', file: 'ch18-side-panel-vtabs.js', flag: 'sidePanelVerticalTabs', defaultOff: true },
  { id: 'ch19-custom-assets', file: 'ch19-custom-assets.js' },
  { id: 'ch22-visual-accents', file: 'ch22-visual-accents.js' },
  { id: 'ch23-prompt-enhancer', file: 'ch23-prompt-enhancer.js', flag: 'promptEnhancer', defaultOff: true, forbidInDsh: true },
  { id: 'ch24-context-guard', file: 'ch24-context-guard.js', flag: 'contextGuard' },
  { id: 'ch25-composer-drafts', file: 'ch25-composer-drafts.js', flag: 'composerDrafts' },
  { id: 'ch26-host-perf', file: 'ch26-host-perf.js', flag: 'hostPerf' },
  { id: 'conv-aura', file: 'conv-aura.js', topFlag: 'convAura', defaultOff: true },
  { id: 'stream-choreography', file: 'stream-choreography.js' },
]);

export const V5_EXPERT_CHANNEL_MANIFEST = Object.freeze([
  { id: 'ch27-context-autopilot', file: 'ch27-context-autopilot.js', nestedGroup: 'autopilot', nestedFlag: 'enabled' },
  { id: 'ch28-hakimi-suite', file: 'ch28-hakimi-suite.js', nestedGroup: 'hakimi', nestedFlag: 'enabled', defaultOff: true },
]);

export const ALL_HOST_CHANNELS = Object.freeze([
  ...HOST_CHANNEL_MANIFEST,
  ...V5_EXPERT_CHANNEL_MANIFEST,
]);

const scriptCache = new Map();

export function readChannelSource(file, { reload = false } = {}) {
  if (!reload && scriptCache.has(file)) return scriptCache.get(file);
  const src = readFileSync(join(__dirname, file), 'utf8');
  scriptCache.set(file, src);
  return src;
}

export function selectActiveChannels(config = {}) {
  const cfg = config && typeof config === 'object' ? config : {};
  const wb = (cfg.global && typeof cfg.global === 'object' && cfg.global.workbench)
    || (cfg.workbench && typeof cfg.workbench === 'object' ? cfg.workbench : {});
  const isDsh = cfg.appId === 'dsh' || cfg.activeAppId === 'dsh';

  return ALL_HOST_CHANNELS.filter((entry) => {
    if (entry.forbidInDsh && isDsh) return false;
    if (entry.nestedGroup) {
      const grp = (cfg[entry.nestedGroup] && typeof cfg[entry.nestedGroup] === 'object')
        ? cfg[entry.nestedGroup]
        : (cfg.global && typeof cfg.global === 'object' && cfg.global[entry.nestedGroup] && typeof cfg.global[entry.nestedGroup] === 'object'
          ? cfg.global[entry.nestedGroup]
          : null);
      if (entry.defaultOff) return Boolean(grp && grp[entry.nestedFlag] === true);
      return !grp || grp[entry.nestedFlag] !== false;
    }
    if (entry.topFlag) {
      return entry.defaultOff ? cfg[entry.topFlag] === true : cfg[entry.topFlag] !== false;
    }
    if (Array.isArray(entry.flagsAny)) {
      return entry.flagsAny.some((f) => wb[f] === true);
    }
    if (entry.defaultOff) return wb[entry.flag] === true;
    if (entry.flag) return wb[entry.flag] !== false && wb[entry.flag] !== 'off';
    return true;
  });
}

export function assembleHostChannelsScript(config = {}, { reload = false } = {}) {
  const active = selectActiveChannels(config);
  const chunks = active.map((entry) => `/* [prism-channel:${entry.id}] */\n${readChannelSource(entry.file, { reload })}`);
  return {
    channelIds: active.map((e) => e.id),
    script: chunks.join('\n\n'),
  };
}
