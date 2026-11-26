#!/usr/bin/env node
// Flagship Interactive Live Preview Server for DSH NEXT (2.0.24-next) with DreamSkin Prism v4.1.0.
// Runs the REAL Obsidian Prism cross-platform optical & pixel-mascot suite (motion-engine,
// prism-rim-canvas 300Hz GPU rim, ripple-core WebGL2/2D horizon glow + ASCII matrix,
// dual-mascot-rig Clawd + Neko + GPT Dragon + Deepy Whale + 3 mini crabs, smooth-caret)
// together with the REAL DreamSkin wallpaper-inject.js microkernel & DSH NEXT native adapter.
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { homedir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { appRuntimeById } from '../src/core/app-runtime.mjs';
import { VERSION } from '../src/core/version.mjs';
import { compileAdapterPrismCss } from '../src/theme/prism-bridge.mjs';
import {
  buildClientSkinPayload,
  buildStaticCssSheet,
  getHostOpticalScript,
  getHostSkinScript,
} from '../src/prism/host/index.mjs';
import { BUILTIN_DYNAMIC_THEMES } from '../src/prism/dynamic-themes/index.mjs';
import { dshPluginChannel } from '../src/channels/dsh-plugin.mjs';
import {
  COLOR_SCHEMES,
  DEFAULT_V4_STORE,
  EXCLUDED_HOST_FEATURES,
  resolveAppEffectiveConfig,
  resolveSkinComposition,
  sanitizeConfig,
  sanitizeV4Store,
} from '../src/prism/shared/schema.mjs';

const PORT = Number(process.env.DSH_PREVIEW_PORT || 41739);
const LOCAL_DATA = join(process.env.LOCALAPPDATA || join(homedir(), 'AppData', 'Local'), 'DreamSkin', 'v4');
const UPLOADS_DIR = join(LOCAL_DATA, 'uploads');
const V4_STORE_FILE = join(LOCAL_DATA, 'v4-store.json');

const MIME_MAP = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.html': 'text/html; charset=utf-8',
};

function scanLocalWallpapers() {
  const list = [];
  if (existsSync(UPLOADS_DIR)) {
    try {
      const files = readdirSync(UPLOADS_DIR).slice(0, 24);
      for (const f of files) {
        const ext = extname(f).toLowerCase();
        if (!MIME_MAP[ext] || ext === '.html') continue;
        const full = join(UPLOADS_DIR, f);
        try {
          if (!statSync(full).isFile()) continue;
        } catch {
          continue;
        }
        const isVid = ext === '.mp4' || ext === '.webm';
        list.push({
          id: `upload:${f}`,
          title: f.replace(/\.[^.]+$/, ''),
          kind: isVid ? 'video' : 'image',
          mediaUrl: `/uploads/${encodeURIComponent(f)}`,
          thumbUrl: isVid ? '' : `/uploads/${encodeURIComponent(f)}`,
          badge: isVid ? '本地视频' : '本地壁纸',
        });
      }
    } catch {}
  }
  for (const dyn of BUILTIN_DYNAMIC_THEMES.slice(0, 4)) {
    list.push({
      id: `dyn:${dyn.id}`,
      title: dyn.title,
      kind: 'web',
      webUrl: `/dyn/${encodeURIComponent(dyn.id)}`,
      mediaUrl: `/dyn/${encodeURIComponent(dyn.id)}`,
      thumbUrl: dyn.thumbUrl,
      badge: '动态场景',
    });
  }
  return list;
}

function loadCurrentDshConfig() {
  let store = sanitizeV4Store(DEFAULT_V4_STORE);
  try {
    if (existsSync(V4_STORE_FILE)) {
      store = sanitizeV4Store(JSON.parse(readFileSync(V4_STORE_FILE, 'utf8').replace(/^\uFEFF/, '')));
    }
  } catch {}
  return { store, effective: resolveAppEffectiveConfig(store, 'dsh') };
}

function compileDshPayload(rawCfg, selectedWallpaper, origin) {
  const profile = appRuntimeById('dsh');
  const cleanCfg = sanitizeConfig(rawCfg || {});
  const composition = resolveSkinComposition(cleanCfg, {
    appId: 'dsh',
    adapterMode: 'full',
    hasWallpaper: Boolean(selectedWallpaper),
  });
  const compiled = compileAdapterPrismCss({
    appId: 'dsh',
    partsMap: profile.partsMap,
    extraCss: profile.extraCss,
    mode: 'full',
    composition,
  });
  const payload = buildClientSkinPayload(cleanCfg, selectedWallpaper, origin, {
    skinEnabled: true,
    composition,
    adapterProfile: {
      appId: 'dsh',
      mode: compiled.mode,
      adapterCss: compiled.adapterCss,
      browserHoleSupport: false,
    },
  });
  return { profile, cleanCfg, composition, compiled, payload };
}

function readJsonBody(req) {
  return new Promise((resolvePromise, reject) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      if (!chunks.length) return resolvePromise({});
      try { resolvePromise(JSON.parse(Buffer.concat(chunks).toString('utf8'))); }
      catch (err) { reject(err); }
    });
    req.on('error', reject);
  });
}

function renderPreviewHtml() {
  const palettesMeta = [
    { id: 'obsidian-dark', label: '深空黑曜', sub: 'Deep Obsidian', scheme: 'prism-default', theme: 'dark', bg: '#0E0E11', accent: '#669DF6' },
    { id: 'warm-dark', label: '暖炭玄岩', sub: 'Warm Carbon', scheme: 'warm-carbon', theme: 'dark', bg: '#141413', accent: '#D97757' },
    { id: 'crystal-light', label: '白昼冷晶', sub: 'Daylight Crystal', scheme: 'prism-default', theme: 'light', bg: '#F4F7FB', accent: '#2563EB' },
    { id: 'paper-light', label: '暖白画册', sub: 'Warm Paper', scheme: 'warm-carbon', theme: 'light', bg: '#F6F4EE', accent: '#C25934' },
    { id: 'catppuccin-dark', label: '猫布奇诺', sub: 'Mocha', scheme: 'catppuccin', theme: 'dark', bg: '#1E1E2E', accent: '#CBA6F7' },
    { id: 'nord-dark', label: '极地冰川', sub: 'Nord', scheme: 'nord', theme: 'dark', bg: '#2E3440', accent: '#88C0D0' },
  ];

  const excludedMeta = EXCLUDED_HOST_FEATURES;

  return `<!DOCTYPE html>
<html lang="zh-CN" class="dark" data-theme="dark">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>DSH NEXT · DreamSkin Prism v${VERSION}</title>
<style>
  *, *::before, *::after { box-sizing: border-box; }
  html, body {
    margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden;
    font-family: "Inter", "Segoe UI Variable", "PingFang SC", "Noto Sans SC", "Microsoft YaHei UI", system-ui, sans-serif;
    -webkit-font-smoothing: antialiased;
    background: #0b0b0e; color: #f2f2f5;
  }

  /* ── Full-Viewport Authentic DSH NEXT 2.0.24-next Workspace ── */
  #root {
    width: 100vw; height: 100vh;
    display: grid; grid-template-columns: 260px minmax(0, 1fr);
    padding: 0; gap: 0;
    transition: padding 220ms cubic-bezier(.16,1,.3,1), gap 220ms cubic-bezier(.16,1,.3,1);
  }
  html[data-prism-skin-mode="wallpaper"][data-prism-layout="islands"] #root,
  html[data-prism-skin-mode="hybrid"][data-prism-layout="islands"][data-agy-prism-wallpaper="ready"] #root {
    padding: 10px; gap: 10px;
  }

  /* ── Sidebar (Obsidian Prism Smoked Sidebar + DSH --dsw-alias-* tokens) ── */
  [data-slot="sidebar"] {
    display: flex; flex-direction: column; gap: 8px;
    padding: 14px 10px 12px;
    background: var(--dsw-alias-bg-sidebar, #09090b);
    border-right: 1px solid var(--dsw-alias-border-l1, rgba(218,228,255,0.06));
    color: var(--dsw-alias-label-primary, #f2f2f5);
    overflow: hidden;
    user-select: none;
  }
  .sb-top {
    display: flex; align-items: center; justify-content: space-between;
    padding: 2px 6px 10px;
  }
  .sb-brand {
    display: flex; align-items: center; gap: 8px;
    font-size: 13.5px; font-weight: 600; letter-spacing: -0.01em;
  }
  .sb-mark {
    width: 22px; height: 22px; border-radius: 7px;
    display: inline-flex; align-items: center; justify-content: center;
    background: linear-gradient(135deg, rgba(102,157,246,0.22), rgba(155,114,203,0.18));
    border: 1px solid rgba(102,157,246,0.34);
    box-shadow: inset 0 1px 0 rgba(255,255,255,0.14);
  }
  .sb-ver {
    font-family: "JetBrains Mono", "Cascadia Code", Consolas, monospace;
    font-size: 10px; font-weight: 500; opacity: 0.62;
    padding: 2px 6px; border-radius: 999px;
    border: 1px solid var(--dsw-alias-border-l1, rgba(255,255,255,0.08));
  }
  .sb-new-btn {
    width: 100%; height: 34px; padding: 0 10px;
    border-radius: 8px; border: 1px solid var(--dsw-alias-border-l1, rgba(255,255,255,0.07));
    background: rgba(128,136,156,0.06);
    color: var(--dsw-alias-label-primary, #f2f2f5);
    font-size: 12.5px; font-weight: 500;
    display: flex; align-items: center; justify-content: space-between;
    cursor: pointer; transition: background-color 140ms ease, border-color 140ms ease;
  }
  .sb-new-btn:hover { background: rgba(128,136,156,0.12); border-color: rgba(102,157,246,0.28); }
  .sb-kbd { font-size: 10.5px; opacity: 0.5; font-family: "JetBrains Mono", Consolas, monospace; }
  .sb-sec-lbl {
    font-size: 11px; font-weight: 600; letter-spacing: 0.03em;
    color: var(--dsw-alias-label-secondary, #8a8a98);
    padding: 8px 8px 2px; opacity: 0.8;
  }
  .dsh-session-list {
    flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 2px; padding: 0 2px;
  }
  [data-row-key^="session:"] {
    position: relative; padding: 8px 10px 8px 13px; border-radius: 8px; cursor: pointer;
    display: flex; flex-direction: column; gap: 2px;
    color: var(--dsw-alias-label-secondary, #8a8a98);
    transition: background-color 140ms ease, color 140ms ease;
  }
  [data-row-key^="session:"]:hover {
    background: rgba(128,136,156,0.08);
    color: var(--dsw-alias-label-primary, #f2f2f5);
  }
  [data-row-key^="session:"][aria-selected="true"] {
    background: rgba(128,136,156,0.11);
    color: var(--dsw-alias-label-primary, #f2f2f5);
    box-shadow: inset 0 1px 0 rgba(255,255,255,0.07);
  }
  html[data-prism-theme="light"] [data-row-key^="session:"][aria-selected="true"] {
    background: #ffffff;
    box-shadow: 0 1px 3px rgba(15,23,42,0.06), 0 0 0 1px rgba(15,23,42,0.06);
  }
  .dsh-sess-title { font-size: 12.5px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .dsh-sess-sub { font-size: 11px; opacity: 0.66; }

  /* Coexistence Showcase: Native dsh-quota-panel widget driven purely by --dsw-alias-* */
  .dsh-quota-card {
    position: relative; margin-top: auto; padding: 11px 12px; border-radius: 11px;
    background: var(--dsw-alias-bg-layer-2, rgba(20,20,24,0.86));
    border: 1px solid var(--dsw-alias-border-l1, rgba(218,228,255,0.07));
    box-shadow: inset 0 1px 0 rgba(255,255,255,0.06);
    display: flex; flex-direction: column; gap: 6px;
  }
  .dsh-quota-head { display: flex; justify-content: space-between; align-items: center; font-size: 11.5px; font-weight: 600; }
  .dsh-quota-tag {
    font-size: 10px; font-weight: 500; padding: 1px 6px; border-radius: 999px;
    color: var(--dsw-alias-brand-primary, #669df6);
    background: rgba(var(--prism-accent-rgb, 102,157,246), 0.12);
  }
  .dsh-quota-bar { height: 4px; border-radius: 999px; background: rgba(128,136,156,0.16); overflow: hidden; }
  .dsh-quota-fill {
    width: 68%; height: 100%; border-radius: 999px;
    background: linear-gradient(90deg, var(--dsw-alias-brand-primary, #669df6), #9b72cb);
  }
  .dsh-quota-meta { font-size: 10.5px; color: var(--dsw-alias-label-secondary, #8a8a98); display: flex; justify-content: space-between; }

  /* ── Main Conversation Stage (Hosts WebGL2 Horizon Glow + ASCII Matrix Ripple Field!) ── */
  [data-slot="main"] {
    position: relative; isolation: isolate;
    display: flex; flex-direction: column; min-width: 0; min-height: 0;
    background: var(--dsw-alias-bg-layer-1, #0e0e11);
    overflow: hidden;
  }
  html[data-prism-skin-mode="wallpaper"][data-prism-layout="islands"] [data-slot="main"],
  html[data-prism-skin-mode="hybrid"][data-prism-layout="islands"][data-agy-prism-wallpaper="ready"] [data-slot="main"] {
    border-radius: 14px;
    border: 1px solid var(--dsw-alias-border-l1, rgba(255,255,255,0.1));
  }

  [data-slot="conversation.header"] {
    position: relative; z-index: 8;
    height: 48px; padding: 0 18px;
    display: flex; align-items: center; justify-content: space-between; gap: 12px;
    border-bottom: 1px solid var(--dsw-alias-border-l1, rgba(218,228,255,0.055));
    flex-shrink: 0;
  }
  .hdr-left { display: flex; align-items: center; gap: 10px; min-width: 0; }
  .hdr-title { font-size: 13.5px; font-weight: 600; letter-spacing: -0.01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .hdr-model-pill {
    font-size: 11px; font-weight: 500; padding: 3px 9px; border-radius: 999px;
    color: var(--dsw-alias-label-secondary, #a1a1aa);
    background: rgba(128,136,156,0.09);
    border: 1px solid var(--dsw-alias-border-l1, rgba(255,255,255,0.07));
    display: inline-flex; align-items: center; gap: 5px;
  }
  .hdr-dot { width: 6px; height: 6px; border-radius: 999px; background: #34d399; box-shadow: 0 0 8px rgba(52,211,153,0.7); }

  /* ── Sleek Top-Right Floating Pill (Replaces the ugly 122px top bar!) ── */
  #ds-studio-trigger {
    position: relative; z-index: 30;
    display: inline-flex; align-items: center; gap: 7px;
    height: 30px; padding: 0 12px; border-radius: 999px;
    border: 1px solid rgba(var(--prism-accent-rgb, 102,157,246), 0.30);
    background: rgba(20, 22, 30, 0.72);
    backdrop-filter: blur(14px) saturate(145%);
    color: var(--dsw-alias-label-primary, #f2f2f5);
    font-size: 12px; font-weight: 500; cursor: pointer;
    box-shadow: inset 0 1px 0 rgba(255,255,255,0.12), 0 4px 16px -4px rgba(0,0,0,0.42);
    transition: all 150ms cubic-bezier(.16,1,.3,1);
  }
  html[data-prism-theme="light"] #ds-studio-trigger {
    background: rgba(255,255,255,0.88);
    border-color: rgba(37,99,235,0.22);
    box-shadow: 0 2px 10px rgba(15,23,42,0.08), inset 0 1px 0 #fff;
  }
  #ds-studio-trigger:hover {
    border-color: rgba(var(--prism-accent-rgb, 102,157,246), 0.56);
    transform: translateY(-0.5px);
  }
  .trig-badge {
    width: 7px; height: 7px; border-radius: 999px;
    background: var(--dsw-alias-brand-primary, #669df6);
    box-shadow: 0 0 8px var(--dsw-alias-brand-primary, #669df6);
  }

  /* ── Conversation Flow (Spacious, Editorial Obsidian Prism Typography) ── */
  [data-slot="conversation.view"] {
    position: relative; z-index: 2;
    flex: 1; min-height: 0; display: flex; flex-direction: column;
  }
  [data-conversation-scroll] {
    flex: 1; overflow-y: auto;
    padding: 26px 24px 18px;
    display: flex; flex-direction: column;
  }
  [data-slot="conversation.chat.flow"] {
    width: 100%; max-width: 760px; margin: 0 auto;
    display: flex; flex-direction: column; gap: 20px;
  }
  [data-chat-flow-kind="user"] { display: flex; justify-content: flex-end; }
  [data-chat-flow-kind="user"] > div {
    max-width: 78%; padding: 11px 16px; border-radius: 16px;
    font-size: 13.5px; line-height: 1.65;
    background: var(--dsw-alias-bg-layer-2, #15161c);
    border: 1px solid var(--dsw-alias-border-l1, rgba(218,228,255,0.07));
  }
  [data-chat-group-part="response"] {
    display: flex; flex-direction: column; gap: 12px;
    font-size: 14px; line-height: 1.72;
    color: var(--dsw-alias-label-primary, #f2f2f5);
  }
  .thought-pill {
    display: inline-flex; align-items: center; gap: 7px; width: fit-content;
    font-size: 12px; color: var(--dsw-alias-label-secondary, #8a8a98);
    padding: 3px 2px;
  }
  .thought-spark {
    width: 12px; height: 12px; border-radius: 999px;
    background: conic-gradient(#4285f4, #9b72cb, #ea4335, #fbbc04, #4285f4);
    opacity: 0.85;
  }
  .resp-lead { margin: 0; font-size: 14px; line-height: 1.72; }
  .resp-grid {
    display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px;
  }
  .resp-stat {
    padding: 10px 12px; border-radius: 11px;
    background: rgba(128,136,156,0.055);
    border: 1px solid var(--dsw-alias-border-l1, rgba(218,228,255,0.065));
    box-shadow: inset 0 1px 0 rgba(255,255,255,0.045);
  }
  html[data-prism-theme="light"] .resp-stat {
    background: rgba(255,255,255,0.72);
    border-color: rgba(15,23,42,0.08);
  }
  .resp-stat-k { font-size: 11px; color: var(--dsw-alias-label-secondary, #8a8a98); margin-bottom: 3px; }
  .resp-stat-v { font-size: 13px; font-weight: 600; }

  .md-code-block {
    border-radius: 12px; overflow: hidden;
    border: 1px solid var(--dsw-alias-border-l1, rgba(218,228,255,0.07));
    background: rgba(10, 11, 15, 0.82);
  }
  html[data-prism-theme="light"] .md-code-block {
    background: rgba(255, 255, 255, 0.86);
    border-color: rgba(15, 23, 42, 0.10);
  }
  .code-hdr {
    display: flex; justify-content: space-between; align-items: center;
    padding: 7px 13px; font-size: 11px;
    color: var(--dsw-alias-label-secondary, #8a8a98);
    border-bottom: 1px solid var(--dsw-alias-border-l1, rgba(218,228,255,0.06));
    font-family: "JetBrains Mono", "Cascadia Code", Consolas, monospace;
  }
  .md-code-block pre {
    margin: 0; padding: 12px 14px; overflow-x: auto;
    font-family: "JetBrains Mono", "Cascadia Code", Consolas, monospace;
    font-size: 12.2px; line-height: 1.62;
  }
  .tok-k { color: #9b72cb; }
  .tok-s { color: #50a37b; }
  .tok-p { color: #669df6; }
  .tok-c { opacity: 0.56; font-style: italic; }
  html[data-prism-theme="light"] .tok-k { color: #7c3aed; }
  html[data-prism-theme="light"] .tok-s { color: #059669; }
  html[data-prism-theme="light"] .tok-p { color: #2563eb; }

  /* ── Composer Dock (Leaves 76px headroom above card for REAL Clawd/Neko/3-Crabs Stacking!) ── */
  [data-slot="conversation.composer"] {
    position: relative; z-index: 6;
    width: 100%; max-width: 788px; margin: 0 auto;
    padding: 66px 24px 20px;
    flex-shrink: 0;
  }
  [data-composer-card] {
    position: relative; overflow: visible !important;
    padding: 13px 15px 11px;
    border-radius: 16px;
    background: var(--dsw-alias-bg-layer-2, rgba(20, 21, 26, 0.96));
    border: 1px solid var(--dsw-alias-border-l1, rgba(218,228,255,0.08));
    display: flex; flex-direction: column; gap: 10px;
  }
  [data-composer-input] {
    width: 100%; min-height: 44px; max-height: 120px; resize: none;
    background: transparent; border: none; outline: none;
    color: var(--dsw-alias-label-primary, #f2f2f5);
    font-family: inherit; font-size: 14px; line-height: 1.55;
  }
  [data-composer-input]::placeholder { color: var(--dsw-alias-label-secondary, #71717a); opacity: 0.78; }
  .comp-foot {
    display: flex; align-items: center; justify-content: space-between; gap: 8px;
  }
  .comp-tools { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
  .comp-pill {
    height: 26px; padding: 0 9px; border-radius: 7px;
    border: 1px solid var(--dsw-alias-border-l1, rgba(255,255,255,0.07));
    background: rgba(128,136,156,0.07);
    color: var(--dsw-alias-label-secondary, #a1a1aa);
    font-size: 11.5px; font-weight: 500;
    display: inline-flex; align-items: center; gap: 5px; cursor: pointer;
    transition: background-color 120ms ease, color 120ms ease;
  }
  .comp-pill:hover { background: rgba(128,136,156,0.14); color: var(--dsw-alias-label-primary, #fff); }
  .comp-send {
    height: 30px; padding: 0 14px; border-radius: 999px; border: none;
    background: var(--dsw-alias-brand-primary, #669df6);
    color: #fff; font-size: 12px; font-weight: 600; cursor: pointer;
    box-shadow: 0 2px 10px rgba(var(--prism-accent-rgb, 102,157,246), 0.34);
    transition: transform 140ms cubic-bezier(.34,1.4,.64,1), opacity 140ms ease;
  }
  .comp-send:hover { opacity: 0.94; }

  /* ── Obsidian-Prism-Grade Floating Settings Popover Drawer (Hidden by default until clicked) ── */
  #ds-drawer {
    position: fixed; top: 54px; right: 16px; z-index: 2147483645;
    width: 392px; max-width: calc(100vw - 28px); max-height: calc(100vh - 72px);
    overflow-y: auto;
    padding: 14px; border-radius: 16px;
    background: rgba(14, 15, 20, 0.92);
    backdrop-filter: blur(26px) saturate(160%);
    -webkit-backdrop-filter: blur(26px) saturate(160%);
    border: 1px solid rgba(218, 228, 255, 0.12);
    box-shadow: 0 24px 64px -12px rgba(0, 0, 0, 0.68), inset 0 1px 0 rgba(255,255,255,0.12);
    color: #f2f2f5;
    display: none; flex-direction: column; gap: 13px;
    animation: dsPopIn 180ms cubic-bezier(.16,1,.3,1);
  }
  #ds-drawer.open { display: flex; }
  html[data-prism-theme="light"] #ds-drawer {
    background: rgba(252, 253, 255, 0.94);
    border-color: rgba(15, 23, 42, 0.12);
    box-shadow: 0 24px 60px -14px rgba(15, 23, 42, 0.22), inset 0 1px 0 #fff;
    color: #0f172a;
  }
  @keyframes dsPopIn { from { opacity: 0; transform: translateY(-6px) scale(0.985); } to { opacity: 1; transform: none; } }

  .dr-head { display: flex; align-items: center; justify-content: space-between; }
  .dr-title { font-size: 13px; font-weight: 700; display: flex; align-items: center; gap: 7px; }
  .dr-close {
    width: 26px; height: 26px; border-radius: 7px; border: 1px solid transparent;
    background: rgba(128,136,156,0.12); color: inherit; cursor: pointer; font-size: 13px;
  }
  .dr-sec { display: flex; flex-direction: column; gap: 7px; }
  .dr-lbl { font-size: 11px; font-weight: 600; opacity: 0.65; letter-spacing: 0.02em; display: flex; justify-content: space-between; }

  .dr-seg {
    display: grid; grid-template-columns: repeat(3, 1fr); gap: 3px;
    padding: 3px; border-radius: 10px;
    background: rgba(128,136,156,0.10); border: 1px solid rgba(128,136,156,0.14);
  }
  .dr-seg-btn {
    border: 0; border-radius: 8px; padding: 7px 6px;
    background: transparent; color: inherit; opacity: 0.78;
    font-size: 11.5px; font-weight: 600; cursor: pointer;
    transition: all 140ms ease;
  }
  .dr-seg-btn:hover { opacity: 1; }
  .dr-seg-btn.active {
    opacity: 1; background: var(--dsw-alias-brand-primary, #669df6); color: #fff;
    box-shadow: 0 2px 10px rgba(var(--prism-accent-rgb, 102,157,246), 0.34);
  }

  .dr-pal-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
  .dr-pal {
    display: flex; align-items: center; gap: 7px; padding: 7px 8px;
    border-radius: 9px; border: 1px solid rgba(128,136,156,0.16);
    background: rgba(128,136,156,0.06); color: inherit; cursor: pointer;
    text-align: left; transition: all 130ms ease;
  }
  .dr-pal:hover { border-color: rgba(102,157,246,0.45); }
  .dr-pal.active { border-color: var(--dsw-alias-brand-primary, #669df6); background: rgba(var(--prism-accent-rgb, 102,157,246), 0.14); }
  .dr-swatch {
    width: 18px; height: 18px; border-radius: 6px; flex-shrink: 0;
    border: 1px solid rgba(128,136,156,0.28); position: relative; overflow: hidden;
  }
  .dr-swatch::after {
    content: ""; position: absolute; right: 0; bottom: 0; width: 9px; height: 9px;
    background: var(--sw-ac); border-top-left-radius: 6px;
  }
  .dr-pal-name { font-size: 11.5px; font-weight: 600; line-height: 1.2; }

  .dr-chips { display: flex; flex-wrap: wrap; gap: 5px; }
  .dr-chip {
    padding: 5px 9px; border-radius: 999px; font-size: 11px; font-weight: 500;
    border: 1px solid rgba(128,136,156,0.18); background: rgba(128,136,156,0.07);
    color: inherit; cursor: pointer; transition: all 130ms ease;
    display: inline-flex; align-items: center; gap: 5px;
  }
  .dr-chip.active {
    border-color: var(--dsw-alias-brand-primary, #669df6);
    background: rgba(var(--prism-accent-rgb, 102,157,246), 0.18);
    font-weight: 600;
  }
  .dr-chip.locked { opacity: 0.42; border-style: dashed; cursor: not-allowed; }
  .tone-dot { width: 7px; height: 7px; border-radius: 999px; display: inline-block; }

  .dr-walls { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
  .dr-wall {
    position: relative; height: 54px; border-radius: 9px; overflow: hidden;
    border: 1.5px solid rgba(128,136,156,0.2); cursor: pointer;
    background: linear-gradient(135deg, #161b2e, #24193a); padding: 0;
  }
  .dr-wall.active { border-color: var(--dsw-alias-brand-primary, #669df6); box-shadow: 0 0 0 1px var(--dsw-alias-brand-primary, #669df6); }
  .dr-wall img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .dr-wall-cap {
    position: absolute; left: 0; right: 0; bottom: 0; padding: 3px 5px;
    font-size: 9.5px; color: #fff; background: linear-gradient(transparent, rgba(0,0,0,0.78));
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis; text-align: left;
  }

  .dr-conflict {
    padding: 8px 10px; border-radius: 9px; font-size: 11px; line-height: 1.5;
    background: rgba(245, 158, 11, 0.12); border: 1px solid rgba(245, 158, 11, 0.28);
    color: #f59e0b;
  }
  .dr-save {
    width: 100%; height: 34px; border-radius: 9px; border: none; cursor: pointer;
    background: linear-gradient(135deg, #3b82f6, #6366f1); color: #fff;
    font-size: 12px; font-weight: 600;
    box-shadow: 0 6px 18px -4px rgba(59,130,246,0.45);
  }
  .dr-save:hover { filter: brightness(1.06); }

  .ds-toast {
    position: fixed; bottom: 18px; left: 50%; transform: translateX(-50%);
    z-index: 2147483646; padding: 7px 14px; border-radius: 999px;
    background: rgba(15, 23, 42, 0.94); border: 1px solid rgba(96, 165, 250, 0.45);
    color: #fff; font-size: 12px; display: none;
  }
</style>
</head>
<body>
  <div id="root">
    <!-- Left Sidebar -->
    <aside data-slot="sidebar">
      <div class="sb-top">
        <div class="sb-brand">
          <span class="sb-mark">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L20.5 7V17L12 22L3.5 17V7L12 2Z" stroke="#8AB4F8" stroke-width="2" fill="rgba(102,157,246,0.18)"/>
              <circle cx="12" cy="12" r="3" fill="#E0F2FE"/>
            </svg>
          </span>
          <span>DSH NEXT</span>
        </div>
        <span class="sb-ver">2.0.24-next</span>
      </div>

      <button class="sb-new-btn" id="btn-new-chat">
        <span>＋ 新建对话</span>
        <span class="sb-kbd">Ctrl+N</span>
      </button>

      <div class="sb-sec-lbl">近期对话</div>
      <div class="dsh-session-list">
        <div data-row-key="session:1" aria-selected="true" data-selected="true">
          <div class="dsh-sess-title">DreamSkin Prism 三模式融合</div>
          <div class="dsh-sess-sub">DeepSeek-R1 · 刚刚</div>
        </div>
        <div data-row-key="session:2">
          <div class="dsh-sess-title">DSH NEXT 双半体插件架构</div>
          <div class="dsh-sess-sub">dsh-plugin-dreamskin · 8 分钟前</div>
        </div>
        <div data-row-key="session:3">
          <div class="dsh-sess-title">14 端自适应发现与冲突退让</div>
          <div class="dsh-sess-sub">Velopack + MSIX · 1 小时前</div>
        </div>
        <div data-row-key="session:4">
          <div class="dsh-sess-title">Obsidian 300Hz 棱镜光带移植</div>
          <div class="dsh-sess-sub">GPU Canvas + WebGL2 · 今天</div>
        </div>
      </div>

      <!-- Native dsh-quota-panel coexistence widget -->
      <div class="dsh-quota-card" data-prism-mirror-card="1">
        <div class="dsh-quota-head">
          <span>dsh-quota-panel</span>
          <span class="dsh-quota-tag">原生和平共存</span>
        </div>
        <div class="dsh-quota-bar"><div class="dsh-quota-fill"></div></div>
        <div class="dsh-quota-meta"><span>Token 额度健康 · 68%</span><span>--dsw-alias-*</span></div>
      </div>
    </aside>

    <!-- Main Stage -->
    <main data-slot="main">
      <header data-slot="conversation.header">
        <div class="hdr-left">
          <span class="hdr-title">DreamSkin Prism v${VERSION} · DSH NEXT 实装效果</span>
          <span class="hdr-model-pill"><span class="hdr-dot"></span>DeepSeek-R1</span>
        </div>
        <button id="ds-studio-trigger" data-dreamskin-control-panel="1" title="切换模式、配色、壁纸与像素桌宠">
          <span class="trig-badge"></span>
          <span id="trig-label">◆ 纯黑曜光学 · 调整外观 ▾</span>
        </button>
      </header>

      <section data-slot="conversation.view">
        <div data-conversation-scroll>
          <div data-slot="conversation.chat.flow">
            <div data-chat-flow-kind="user">
              <div data-message-bubble>把 Obsidian Prism 真正的 300Hz 棱镜光带、地平线波纹光场和 Clawd 叠叠乐桌宠直接搬到 DSH NEXT，同时还能和 DreamSkin 壁纸、液态玻璃自由混搭。</div>
            </div>

            <div data-chat-group-part="response">
              <div class="thought-pill">
                <span class="thought-spark"></span>
                <span>已完成跨平台光学套件编译 · 零外网 · 零 app.asar 侵入</span>
              </div>
              <p class="resp-lead">已完整移植 <strong>Obsidian Prism</strong> 核心前端渲染引擎（保留 GPL-3.0 完整署名）并封装为 DSH NEXT 原生双半体插件 <code>dsh-plugin-dreamskin</code>。下方输入卡顶边即运行着真实的像素桌宠叠叠乐与 300Hz GPU 虹彩棱镜边框，移动鼠标或直接在输入框打字即可触发实时物理互动：</p>

              <div class="resp-grid">
                <div class="resp-stat">
                  <div class="resp-stat-k">光学与光场引擎</div>
                  <div class="resp-stat-v">WebGL2 地平线 + 300Hz 棱镜</div>
                </div>
                <div class="resp-stat">
                  <div class="resp-stat-k">像素桌宠物理引擎</div>
                  <div class="resp-stat-v">Clawd · 小紫猫 · Deepy · 3小蟹</div>
                </div>
                <div class="resp-stat">
                  <div class="resp-stat-k">当前生效模式</div>
                  <div class="resp-stat-v" id="live-mode-stat">◆ 纯黑曜光学</div>
                </div>
              </div>

              <div class="md-code-block">
                <div class="code-hdr">
                  <span>dsh-plugin-dreamskin / cordis.patch.yml</span>
                  <span>免重启热更新 · 零外网</span>
                </div>
                <pre><code><span class="tok-c">// 三模式自由组合，冲突模块自动安全禁配（不抢占 dsh-quota-panel）</span>
<span class="tok-k">export const</span> <span class="tok-p">dshSkin</span> = {
  <span class="tok-p">mode</span>: <span class="tok-s">'optical'</span> | <span class="tok-s">'wallpaper'</span> | <span class="tok-s">'hybrid'</span>,
  <span class="tok-p">optical</span>: [<span class="tok-s">'prism-rim-300hz'</span>, <span class="tok-s">'horizon-ripple-webgl2'</span>, <span class="tok-s">'motion-spring-4tier'</span>],
  <span class="tok-p">mascot</span>: <span class="tok-s">'minis'</span>, <span class="tok-c">// Clawd + 小紫猫 + 3只迷你蟹，支持拖拽抛掷与打字点头</span>
};</code></pre>
              </div>
            </div>
          </div>
        </div>

        <!-- Composer Dock: Real Dual/Quad+Mini-Crabs Rig stands directly on top of [data-composer-card]! -->
        <div data-slot="conversation.composer">
          <div data-composer-card>
            <textarea data-composer-input id="dsh-input" placeholder="在这里试试输入文字、问号 ? 或感叹号 ! — 上方像素桌宠会点头歪头互动，移动鼠标看边框 300Hz 虹彩棱镜追光…"></textarea>
            <div class="comp-foot">
              <div class="comp-tools">
                <span class="comp-pill">✦ 深度思考</span>
                <span class="comp-pill">⌘ 联网搜索</span>
                <span class="comp-pill" id="comp-mascot-hint">🦀 桌宠可拖拽 / 点击互动</span>
              </div>
              <button class="comp-send" id="btn-send-demo">发送 ↵</button>
            </div>
          </div>
        </div>
      </section>
    </main>
  </div>

  <!-- Sleek Obsidian-Prism-Style Floating Customization Drawer -->
  <aside id="ds-drawer" data-dreamskin-control-panel="1">
    <div class="dr-head">
      <div class="dr-title">✦ DreamSkin Prism v${VERSION} 外观调校</div>
      <button class="dr-close" id="btn-close-drawer" title="收起">✕</button>
    </div>

    <div class="dr-sec">
      <div class="dr-lbl"><span>三种换肤模式</span><span id="dr-mode-hint">冲突项自动不做</span></div>
      <div class="dr-seg" id="dr-mode-seg">
        <button class="dr-seg-btn" data-mode="optical">◆ 纯黑曜光学</button>
        <button class="dr-seg-btn" data-mode="wallpaper">✦ 纯梦境壁纸</button>
        <button class="dr-seg-btn" data-mode="hybrid">❖ 自由混搭</button>
      </div>
    </div>

    <div class="dr-sec">
      <div class="dr-lbl"><span>黑曜光学配色与深浅</span><span>4套原版 + 经典</span></div>
      <div class="dr-pal-grid" id="dr-pal-grid"></div>
    </div>

    <div class="dr-sec">
      <div class="dr-lbl"><span>棱镜光带色调</span></div>
      <div class="dr-chips" id="dr-rim-chips"></div>
    </div>

    <div class="dr-sec">
      <div class="dr-lbl"><span>像素桌宠阵容（站立于输入卡顶边）</span></div>
      <div class="dr-chips" id="dr-mascot-chips"></div>
    </div>

    <div class="dr-sec">
      <div class="dr-lbl"><span>模块自由开关</span></div>
      <div class="dr-chips" id="dr-mod-chips"></div>
    </div>

    <div class="dr-sec" id="dr-wall-sec">
      <div class="dr-lbl"><span>动态/本地壁纸（壁纸与混搭模式生效）</span></div>
      <div class="dr-walls" id="dr-wall-grid"></div>
    </div>

    <div class="dr-conflict" id="dr-conflict-box" style="display:none"></div>

    <button class="dr-save" id="btn-save-live">✨ 同步应用到本机 DSH NEXT</button>
  </aside>

  <div class="ds-toast" id="ds-toast"></div>

  <!-- Load REAL Obsidian Prism cross-platform optical & mascot suite + REAL DreamSkin microkernel -->
  <script src="/optical-bundle.js"></script>
  <script src="/wallpaper-inject.js"></script>
  <script>
    (function () {
      var PALETTES = ${JSON.stringify(palettesMeta)};
      var EXCLUDED = ${JSON.stringify(excludedMeta)};
      var RIM_TONES = [
        { id: 'follow', name: '随主题棱镜', color: 'linear-gradient(135deg,#4285F4,#9B72CB,#EA4335,#FBBC04)' },
        { id: 'cobalt', name: '极光钴蓝', color: '#4285F4' },
        { id: 'iris', name: '鸢尾紫光', color: '#A58AF8' },
        { id: 'amber', name: '琥珀暖金', color: '#F2B84B' },
        { id: 'mono', name: '极简银辉', color: '#94A3B8' },
      ];
      var MASCOTS = [
        { id: 'minis', name: '🦀 经典叠叠乐 (Clawd+猫+3小蟹)' },
        { id: 'quad-minis', name: '🐉 四宠全家桶 (+Deepy蓝鲸)' },
        { id: 'whale', name: '🐋 Deepy 蓝鲸+小紫猫' },
        { id: 'dual', name: '🐱 Clawd+小紫猫' },
        { id: 'neko', name: '🐾 单宠小紫猫' },
      ];
      var MODS = [
        { key: 'wallpaperLayer', name: '动态/静态壁纸' },
        { key: 'glassLayer', name: '液态玻璃' },
        { key: 'opticalPalette', name: '黑曜光学配色' },
        { key: 'opticalFacet', name: '300Hz 棱镜光带' },
        { key: 'rippleField', name: '地平线波纹光场' },
        { key: 'microMotion', name: '4档弹簧动效' },
        { key: 'pixelCompanion', name: '像素桌宠叠叠乐' },
      ];

      var qs = new URLSearchParams(window.location.search);
      var state = {
        wallpapers: [],
        selectedWallpaperId: '',
        config: {
          skinEnabled: true,
          skinMode: qs.get('mode') || 'optical',
          themeMode: qs.get('theme') || 'dark',
          colorScheme: qs.get('scheme') || 'prism-default',
          mascotSpec: qs.get('mascot') || 'minis',
          rimTone: qs.get('rim') || 'follow',
          motionTier: 'ultra',
          ambientIntensity: 1,
          glassOpacity: 0.62,
          glassBlur: 14,
          scrimOpacity: 0.16,
          layoutMode: 'islands',
          modules: {
            wallpaperLayer: false,
            glassLayer: false,
            opticalPalette: true,
            opticalFacet: true,
            rippleField: true,
            microMotion: true,
            pixelCompanion: true,
          },
        },
        composition: null,
      };

      function toast(msg) {
        var el = document.getElementById('ds-toast');
        el.textContent = msg;
        el.style.display = 'block';
        clearTimeout(el._t);
        el._t = setTimeout(function () { el.style.display = 'none'; }, 2600);
      }

      function applyPresetModulesForMode(mode) {
        if (mode === 'optical') {
          return { wallpaperLayer: false, glassLayer: false, opticalPalette: true, opticalFacet: true, rippleField: true, microMotion: true, pixelCompanion: true };
        }
        if (mode === 'wallpaper') {
          return { wallpaperLayer: true, glassLayer: true, opticalPalette: true, opticalFacet: false, rippleField: false, microMotion: false, pixelCompanion: false };
        }
        return { wallpaperLayer: true, glassLayer: true, opticalPalette: true, opticalFacet: true, rippleField: false, microMotion: true, pixelCompanion: true };
      }

      if (qs.get('mode')) {
        state.config.modules = applyPresetModulesForMode(state.config.skinMode);
      }

      function syncHtmlThemeClass() {
        var isLight = state.config.themeMode === 'light';
        document.documentElement.classList.toggle('light', isLight);
        document.documentElement.classList.toggle('dark', !isLight);
        document.documentElement.setAttribute('data-theme', isLight ? 'light' : 'dark');
      }

      function modeDisplayName(m) {
        return m === 'optical' ? '◆ 纯黑曜光学' : m === 'wallpaper' ? '✦ 纯梦境壁纸' : '❖ 自由混搭';
      }

      function renderDrawer() {
        var mode = state.config.skinMode;
        var eff = (state.composition && state.composition.effectiveModules) || state.config.modules;
        var disabledList = (state.composition && state.composition.disabledModules) || [];
        var lockedSet = {};
        disabledList.forEach(function (d) { lockedSet[d.module] = d.reasonZh; });

        document.getElementById('trig-label').textContent = modeDisplayName(mode) + ' · 调整外观 ▾';
        document.getElementById('live-mode-stat').textContent = modeDisplayName(mode);
        document.getElementById('comp-mascot-hint').textContent = eff.pixelCompanion
          ? '🦀 桌宠可拖拽 / 叠叠乐 / 打字互动'
          : '✦ 当前模式已隐藏桌宠';

        document.querySelectorAll('#dr-mode-seg .dr-seg-btn').forEach(function (b) {
          b.classList.toggle('active', b.getAttribute('data-mode') === mode);
        });

        // Palettes
        var palEl = document.getElementById('dr-pal-grid');
        palEl.innerHTML = PALETTES.map(function (p) {
          var act = state.config.colorScheme === p.scheme && state.config.themeMode === p.theme;
          return '<button class="dr-pal' + (act ? ' active' : '') + '" data-pal="' + p.id + '">' +
            '<span class="dr-swatch" style="background:' + p.bg + ';--sw-ac:' + p.accent + '"></span>' +
            '<span class="dr-pal-name">' + p.label + '</span>' +
          '</button>';
        }).join('');
        palEl.querySelectorAll('.dr-pal').forEach(function (btn) {
          btn.onclick = function () {
            var p = PALETTES.find(function (x) { return x.id === btn.getAttribute('data-pal'); });
            if (!p) return;
            state.config.colorScheme = p.scheme;
            state.config.themeMode = p.theme;
            applyNow();
          };
        });

        // Rim tones
        var rimEl = document.getElementById('dr-rim-chips');
        rimEl.innerHTML = RIM_TONES.map(function (r) {
          var act = (state.config.rimTone || 'follow') === r.id;
          return '<button class="dr-chip' + (act ? ' active' : '') + '" data-rim="' + r.id + '">' +
            '<span class="tone-dot" style="background:' + r.color + '"></span>' + r.name +
          '</button>';
        }).join('');
        rimEl.querySelectorAll('.dr-chip').forEach(function (btn) {
          btn.onclick = function () {
            state.config.rimTone = btn.getAttribute('data-rim');
            applyNow();
          };
        });

        // Mascots
        var masEl = document.getElementById('dr-mascot-chips');
        masEl.innerHTML = MASCOTS.map(function (m) {
          var act = (state.config.mascotSpec || 'minis') === m.id;
          return '<button class="dr-chip' + (act ? ' active' : '') + '" data-mascot="' + m.id + '">' + m.name + '</button>';
        }).join('');
        masEl.querySelectorAll('.dr-chip').forEach(function (btn) {
          btn.onclick = function () {
            state.config.mascotSpec = btn.getAttribute('data-mascot');
            if (!eff.pixelCompanion && state.config.skinMode !== 'wallpaper') {
              state.config.modules.pixelCompanion = true;
            }
            applyNow();
          };
        });

        // Modules
        var modEl = document.getElementById('dr-mod-chips');
        modEl.innerHTML = MODS.map(function (m) {
          var isOn = Boolean(eff[m.key]);
          var lockReason = lockedSet[m.key] || '';
          return '<button class="dr-chip' + (isOn ? ' active' : '') + (lockReason ? ' locked' : '') + '" data-mod="' + m.key + '" title="' + lockReason + '">' +
            (isOn ? '✓ ' : '○ ') + m.name + (lockReason ? ' 🔒' : '') +
          '</button>';
        }).join('');
        modEl.querySelectorAll('.dr-chip').forEach(function (btn) {
          btn.onclick = function () {
            var key = btn.getAttribute('data-mod');
            if (lockedSet[key]) {
              toast('当前模式已自动锁定此项，切到「自由混搭」可任意组合');
              return;
            }
            state.config.modules = Object.assign({}, eff);
            state.config.modules[key] = !eff[key];
            if (key === 'glassLayer') state.config.glassSurfaces = state.config.modules[key];
            applyNow();
          };
        });

        // Wallpapers
        var wallSec = document.getElementById('dr-wall-sec');
        wallSec.style.display = mode === 'optical' ? 'none' : 'flex';
        var wallEl = document.getElementById('dr-wall-grid');
        wallEl.innerHTML = state.wallpapers.slice(0, 6).map(function (w) {
          var act = state.selectedWallpaperId === w.id;
          var thumb = w.thumbUrl ? '<img src="' + w.thumbUrl + '" alt="" />' : '';
          return '<button class="dr-wall' + (act ? ' active' : '') + '" data-wid="' + w.id + '">' +
            thumb + '<span class="dr-wall-cap">' + w.title + '</span>' +
          '</button>';
        }).join('');
        wallEl.querySelectorAll('.dr-wall').forEach(function (btn) {
          btn.onclick = function () {
            state.selectedWallpaperId = btn.getAttribute('data-wid');
            applyNow();
          };
        });

        // Conflict box
        var cBox = document.getElementById('dr-conflict-box');
        var msgs = ((state.composition && state.composition.conflicts) || []).map(function (c) { return c.reasonZh; });
        if (msgs.length) {
          cBox.style.display = 'block';
          cBox.textContent = '⚡ 冲突自动裁决：' + msgs.join(' ');
        } else {
          cBox.style.display = 'none';
        }
      }

      function applyNow() {
        syncHtmlThemeClass();
        var activeWp = state.wallpapers.find(function (w) { return w.id === state.selectedWallpaperId; }) || state.wallpapers[0] || null;
        return fetch('/api/preview/compile', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ config: state.config, activeItem: activeWp }),
        })
          .then(function (r) { return r.json(); })
          .then(function (data) {
            if (!data || !data.ok) return;
            state.composition = data.composition;
            if (window.__agyPrism && typeof window.__agyPrism.applyPayload === 'function') {
              window.__agyPrism.applyPayload(data.payload);
            }
            renderDrawer();
          })
          .catch(function (err) { toast('渲染更新失败：' + err.message); });
      }

      // Bind mode buttons
      document.querySelectorAll('#dr-mode-seg .dr-seg-btn').forEach(function (btn) {
        btn.onclick = function () {
          var mode = btn.getAttribute('data-mode');
          state.config.skinMode = mode;
          state.config.modules = applyPresetModulesForMode(mode);
          state.config.glassSurfaces = Boolean(state.config.modules.glassLayer);
          applyNow();
        };
      });

      // Toggle drawer
      var drawer = document.getElementById('ds-drawer');
      var trigger = document.getElementById('ds-studio-trigger');
      drawer.addEventListener('click', function (ev) { ev.stopPropagation(); });
      trigger.onclick = function (ev) {
        ev.stopPropagation();
        drawer.classList.toggle('open');
      };
      document.getElementById('btn-close-drawer').onclick = function () { drawer.classList.remove('open'); };
      document.addEventListener('click', function (ev) {
        if (drawer.classList.contains('open') && !drawer.contains(ev.target) && !trigger.contains(ev.target)) {
          drawer.classList.remove('open');
        }
      });

      // Sidebar interactive switch
      document.querySelectorAll('[data-row-key^="session:"]').forEach(function (row) {
        row.onclick = function () {
          document.querySelectorAll('[data-row-key^="session:"]').forEach(function (r) {
            r.removeAttribute('aria-selected'); r.removeAttribute('data-selected');
          });
          row.setAttribute('aria-selected', 'true');
          row.setAttribute('data-selected', 'true');
        };
      });

      // Demo send button appends message cleanly
      var sendDemo = function () {
        var inp = document.getElementById('dsh-input');
        var txt = (inp.value || '').trim();
        if (!txt) {
          toast('试试输入内容并发送，上方像素桌宠会跟着互动 🦀');
          return;
        }
        var flow = document.querySelector('[data-slot="conversation.chat.flow"]');
        var u = document.createElement('div');
        u.setAttribute('data-chat-flow-kind', 'user');
        var b = document.createElement('div');
        b.setAttribute('data-message-bubble', '');
        b.textContent = txt;
        u.appendChild(b);
        flow.appendChild(u);
        inp.value = '';
        var sc = document.querySelector('[data-conversation-scroll]');
        sc.scrollTop = sc.scrollHeight;
      };
      document.getElementById('btn-send-demo').onclick = sendDemo;
      document.getElementById('dsh-input').addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); sendDemo(); }
      });

      // Save to live DSH NEXT host plugin
      document.getElementById('btn-save-live').onclick = function () {
        var activeWp = state.wallpapers.find(function (w) { return w.id === state.selectedWallpaperId; }) || state.wallpapers[0] || null;
        fetch('/api/preview/apply-live', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ config: state.config, activeItem: activeWp }),
        })
          .then(function (r) { return r.json(); })
          .then(function (d) {
            if (d && d.ok) toast('已同步写入本机 DSH NEXT（' + modeDisplayName(d.skinMode) + '）');
            else toast('写入失败：' + (d && d.error || '未知错误'));
          })
          .catch(function (e) { toast('同步失败：' + e.message); });
      };

      // Boot
      fetch('/api/preview/bootstrap')
        .then(function (r) { return r.json(); })
        .then(function (boot) {
          state.wallpapers = boot.wallpapers || [];
          if (state.wallpapers.length) state.selectedWallpaperId = state.wallpapers[0].id;
          if (qs.get('panel') === 'open') drawer.classList.add('open');
          return applyNow();
        });
    })();
  </script>
</body>
</html>`;
}

export function startPreviewServer() {
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);
      const p = url.pathname;

      if (p === '/' || p === '/index.html') {
        res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
        res.end(renderPreviewHtml());
        return;
      }

      if (p === '/optical-bundle.js') {
        res.writeHead(200, { 'content-type': 'application/javascript; charset=utf-8', 'cache-control': 'no-store' });
        res.end(getHostOpticalScript({ reload: true }));
        return;
      }

      if (p === '/wallpaper-inject.js') {
        res.writeHead(200, { 'content-type': 'application/javascript; charset=utf-8', 'cache-control': 'no-store' });
        res.end(getHostSkinScript({ reload: true, includeOptical: false }));
        return;
      }

      if (p === '/api/preview/bootstrap') {
        const wallpapers = scanLocalWallpapers();
        const { effective } = loadCurrentDshConfig();
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
        res.end(JSON.stringify({ ok: true, version: VERSION, wallpapers, effective }));
        return;
      }

      if (p === '/api/preview/compile' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const origin = `http://127.0.0.1:${PORT}`;
        const { composition, payload } = compileDshPayload(body.config || {}, body.activeItem || null, origin);
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
        res.end(JSON.stringify({ ok: true, composition, payload }));
        return;
      }

      if (p === '/api/preview/apply-live' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const origin = `http://127.0.0.1:${PORT}`;
        const { profile, cleanCfg, composition, compiled, payload } = compileDshPayload(
          body.config || {},
          body.activeItem || null,
          origin,
        );
        let store = sanitizeV4Store(DEFAULT_V4_STORE);
        if (existsSync(V4_STORE_FILE)) {
          try { store = sanitizeV4Store(JSON.parse(readFileSync(V4_STORE_FILE, 'utf8').replace(/^\uFEFF/, ''))); } catch {}
        }
        const prev = store.apps.dsh || { skinEnabled: true, inheritGlobal: false, overrides: {} };
        store.apps.dsh = {
          skinEnabled: true,
          inheritGlobal: false,
          overrides: {
            ...(prev.overrides || {}),
            skinEnabled: true,
            skinMode: cleanCfg.skinMode,
            modules: cleanCfg.modules,
            colorScheme: cleanCfg.colorScheme,
            themeMode: cleanCfg.themeMode,
            mascotSpec: cleanCfg.mascotSpec,
            rimTone: cleanCfg.rimTone,
            motionTier: cleanCfg.motionTier,
            ambientIntensity: cleanCfg.ambientIntensity,
            glassSurfaces: cleanCfg.glassSurfaces,
          },
        };
        store = sanitizeV4Store(store);
        mkdirSync(LOCAL_DATA, { recursive: true });
        writeFileSync(V4_STORE_FILE, JSON.stringify(store, null, 2) + '\n', 'utf8');

        const st = await dshPluginChannel.status(profile);
        if (!st.installed) await dshPluginChannel.install(profile, { consent: true });
        if (!st.enabled) await dshPluginChannel.setEnabled(profile, true);
        const varsCss = buildStaticCssSheet(payload);
        await dshPluginChannel.launch(profile, {
          layers: { vars: varsCss, parts: compiled.adapterCss, extra: profile.extraCss || '' },
          payload,
        });
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ok: true, skinMode: composition.skinMode }));
        return;
      }

      if (p.startsWith('/dyn/')) {
        const dynId = decodeURIComponent(p.slice('/dyn/'.length));
        const theme = BUILTIN_DYNAMIC_THEMES.find((t) => t.id === dynId);
        if (!theme) { res.writeHead(404); res.end('Not found'); return; }
        res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
        res.end(theme.html);
        return;
      }

      if (p.startsWith('/uploads/')) {
        const fname = decodeURIComponent(p.slice('/uploads/'.length));
        if (fname.includes('..') || fname.includes('/') || fname.includes('\\')) {
          res.writeHead(403); res.end('Forbidden'); return;
        }
        const full = join(UPLOADS_DIR, fname);
        if (!existsSync(full)) { res.writeHead(404); res.end('Not found'); return; }
        const mime = MIME_MAP[extname(fname).toLowerCase()] || 'application/octet-stream';
        res.writeHead(200, { 'content-type': mime, 'cache-control': 'public, max-age=300' });
        res.end(readFileSync(full));
        return;
      }

      res.writeHead(404);
      res.end('Not Found');
    } catch (err) {
      res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: false, error: err?.message || String(err) }));
    }
  });

  server.listen(PORT, '127.0.0.1', () => {
    console.log(`DSH NEXT flagship live preview listening on http://127.0.0.1:${PORT}/`);
  });
  return server;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  startPreviewServer();
}
