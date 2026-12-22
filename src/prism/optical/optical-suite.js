// DreamSkin Prism — Cross-Platform Obsidian Optical & Pixel Companion Runtime Orchestrator
// Runs the authentic Obsidian Prism engines (motion-engine, animated-icons, prism-rim-canvas,
// ripple-core, dual-mascot-rig, smooth-caret) across all 14 desktop clients (DSH NEXT, Antigravity,
// Cherry, Codex, ZCode, Kiro, Windsurf, Qoder, OpenCode, WorkBuddy, T3Code, VS Code, etc.).
// License: GPL-3.0-only (preserves full attribution to RMvdesi/obsidian-prism & 0DNANCY/agy-claude-style).
(function (root) {
  'use strict';
  var G = root || (typeof globalThis !== 'undefined' ? globalThis : window);
  if (!G || !G.document) return;
  var D = G.document;

  var OPTICAL_STYLE_ID = 'dreamskin-optical-suite-css';
  var MASCOT_STAGE_ATTR = 'data-dreamskin-mascot-stage';
  var RIPPLE_HOST_ATTR = 'data-dreamskin-ripple-host';
  var FALLBACK_ANCHOR_ID = 'dreamskin-mascot-fallback-anchor';

  // Full 14-client binary-verified selector coverage (DSH NEXT 2.0.24, ZCode 4.0, Codex 26.1117,
  // Cherry Studio 2.1.6/2.2.3, MiniMax Code 3.1/Design 3.0, WorkBuddy 5.5.6, OpenCode 1.18/2.x,
  // T3 Code 0.1.11, Antigravity, VS Code, Qoder, Kiro, Windsurf)
  var COMPOSER_SELECTORS = [
    '[data-composer-card]',
    '#antigravity\\.agentSidePanelInputBox > .surface-composer-card',
    '.surface-composer-card',
    '[data-testid="agent-input-box"]',
    '[data-ui="chat.composer"]',
    '[data-ui="chat.composer-floating-capsule"]',
    '#inputbar',
    '.inputbar-container',
    '[data-composer-surface-variant]',
    '[data-composer-layout]',
    '[class*="_ComposerLayoutRoot_"]',
    '[data-testid="v4-composer"] .chat-composer-input-surface > form > div:not(.absolute)',
    '[data-v4-composer-dock]',
    '[data-message-input-root]',
    '[data-testid="conversation-input-area"]',
    '[data-chat-composer-surface="true"]',
    '[data-composer-prompt-surface="true"]',
    '[data-component="session-followup-dock"]',
    '.interactive-input-part',
    '.chat-input-container',
    '[class*="composer"]:has(textarea, [contenteditable="true"])',
    '[class*="prompt"]:has(textarea, [contenteditable="true"])',
    '.composer-card',
    'form:has(textarea)',
    'form:has([contenteditable="true"])',
  ];

  var MAIN_STAGE_SELECTORS = [
    '[data-slot="main"]',
    '.agy-home',
    '[data-testid="conversation-view"]',
    '[data-main-content-body]',
    '[data-ui="chat.view"]',
    '[data-ui="agents.agent-chat-main"]',
    '[data-app-shell-focus-area="main"]',
    'main[class*="_MainContentSurface_"]',
    '[data-workspace-conversation-frame]',
    '[data-testid="chat-view"]',
    '[data-testid="conversation-shell"]',
    '[data-workspace-pane="chat"]',
    '[data-slot="sidebar-inset"]',
    '[data-panel]',
    '.part.editor',
    '#content-container',
    'main',
    '[class*="workspace"]',
  ];

  var MIRROR_CARD_SELECTORS = [
    '.dsh-quota-card',
    '[data-prism-mirror-card]',
    '[data-testid="step-plan"]',
  ];

  function resolvePaletteAttr(scheme) {
    if (scheme === 'warm-carbon' || scheme === 'gruvbox' || scheme === 'warm-alabaster') return 'warm';
    if (scheme === 'host-native') return 'host';
    return 'obsidian';
  }

  function resolveLightPresetAttr(cfg) {
    var scheme = String((cfg && cfg.colorScheme) || '');
    if (scheme === 'warm-alabaster' || (cfg && cfg.lightPreset === 'alabaster')) return 'alabaster';
    return 'crystal';
  }

  function resolveAccentAttr(cfg) {
    var rim = cfg && (cfg.rimTone || cfg.accentMode);
    if (rim === 'cobalt' || rim === 'iris' || rim === 'amber' || rim === 'mono') return rim;
    var scheme = cfg && cfg.colorScheme;
    if (scheme === 'rose-pine' || scheme === 'catppuccin') return 'iris';
    if (scheme === 'tokyo-night' || scheme === 'nord') return 'cobalt';
    return 'follow';
  }

  // Authentic Obsidian Prism default: 'crab' = clean Clawd (left) + Purple Neko (right) matching ui-runtime.js:616 (camp: 'gemini')
  function resolveMascotConfig(cfg, appId) {
    var raw = cfg && (cfg.mascotSpec !== undefined && cfg.mascotSpec !== '' ? cfg.mascotSpec : cfg.companionStyle);
    var style = String(raw || 'crab').trim().toLowerCase();
    var defaultCamp = appId === 'codex' ? 'gpt' : 'gemini';
    if (style === 'off' || style === 'none') {
      return { mascot: 'off', camp: defaultCamp, miniPileEnabled: false };
    }
    if (style.indexOf('r:') === 0) {
      return { mascot: style, camp: defaultCamp, miniPileEnabled: style.indexOf('+m') >= 0 };
    }
    switch (style) {
      case 'crab':
      case 'dual':
      case 'clawd':
        return { mascot: 'crab', camp: 'gemini', miniPileEnabled: false };
      case 'minis':
        return { mascot: 'minis', camp: 'gemini', miniPileEnabled: true };
      case 'quad':
        return { mascot: 'quad', camp: 'gemini', miniPileEnabled: false };
      case 'quad-minis':
        return { mascot: 'quad-minis', camp: 'gemini', miniPileEnabled: true };
      case 'all':
        return { mascot: 'all', camp: 'gemini', miniPileEnabled: false };
      case 'all-minis':
        return { mascot: 'all-minis', camp: 'gemini', miniPileEnabled: true };
      case 'fox':
        return { mascot: 'r:f1,k1', camp: 'kimi', miniPileEnabled: false };
      case 'panda':
        return { mascot: 'r:p1,k1', camp: 'panda', miniPileEnabled: false };
      case 'whale':
      case 'deepy':
        return { mascot: 'r:w1,k1', camp: 'deepseek', miniPileEnabled: false };
      case 'dragon':
        return { mascot: 'r:d1,c1', camp: 'gpt', miniPileEnabled: false };
      case 'neko':
        return { mascot: 'r:k1', camp: 'gemini', miniPileEnabled: false };
      case 'crabs':
        return { mascot: 'r:c1+m', camp: 'claude', miniPileEnabled: true };
      case 'orb':
        return { mascot: 'r:k1,w1', camp: 'deepseek', miniPileEnabled: false };
      default:
        return { mascot: 'crab', camp: 'gemini', miniPileEnabled: false };
    }
  }

  var UPSTREAM_REFINED_CSS = "html[data-ag-cs-style]{\n--ag-ease-out:cubic-bezier(.16,1,.3,1);--ag-ease-standard:cubic-bezier(.2,0,0,1);\n--ag-ease-spring:cubic-bezier(.34,1.4,.64,1);--ag-spring-sidebar:cubic-bezier(.22,1.08,.36,1);--_t1:background-color .12s ease,color .12s ease;--_t2:background-color .12s ease,border-color .12s ease,color .12s ease;--_t3:background-color .14s,border-color .14s,color .14s;--_t4:background-color .13s,border-color .13s,color .13s;--_ts:transform .12s var(--ag-ease-spring);\n--ag-cs-r-sm:4px;--ag-cs-r-md:6px;--ag-cs-r-lg:10px;\n--font-sans:'Google Sans Flex','Google Sans','Google Sans Text','Inter','Segoe UI Variable','PingFang SC','Noto Sans SC','Microsoft YaHei UI',system-ui,sans-serif;\n--ag-cs-mono-stack:var(--editor-font-family,'Google Sans Code','Cascadia Code',Consolas,ui-monospace,monospace);\n--ag-cs-tonal-0:#08090C;--ag-cs-tonal-1:#0D0F14;--ag-cs-tonal-2:#13161E;--ag-cs-tonal-3:#1A1E29;--ag-cs-tonal-4:#202534;\n--_tw:color-mix(in srgb,var(--primary,#669DF6) 8%,#0000);--ag-prism-b38:color-mix(in srgb,var(--primary) 38%,var(--ag-cs-border-2));--ag-prism-b42:color-mix(in srgb,var(--primary) 42%,var(--ag-cs-border-2));--ag-prism-g42:color-mix(in srgb,var(--primary) 42%,#0000);--ag-stream-f0:#F2F2F52E;--ag-stream-f1:#F2F2F56B;--ag-stream-f2:#F2F2F5A8;--ag-stream-f3:#F2F2F5D9;--ag-stream-f4:#F2F2F5F0;\n--_fh2:0 0 0 2px var(--_fr),0 0 0 4px var(--_fh);\n--_al:#34A8531F;--_aw2:#34A85338;\n--_dl:#EA43351F;--_dw2:#EA433538;\n--_gs:0 16px 40px -12px #00000094,0 2px 8px -2px #00000061;--_cp:0 4px 14px -4px #0000007A,0 1px 2px #00000047;\n--ag-prism-cobalt:#4285F4;--ag-prism-iris:#9B72CB;--ag-prism-coral:#EA4335;--ag-prism-amber:#FBBC04;--ag-ambient-mul:1;--ag-accent-prism-mul:1;--ag-prism-strength:calc(var(--ag-ambient-mul,1) * var(--ag-accent-prism-mul,1));--_lm:1;--_ps:#FFFFFFF0,var(--ag-prism-cobalt) 24%,var(--ag-prism-iris) 50%,var(--ag-prism-coral) 75%,var(--ag-prism-amber) 92%,#0000;\n--ag-cs-specular:#FFFFFF18;--_sp:inset 0 1px 0 #FFFFFF18;--_sh:linear-gradient(172deg,#FFFFFF0C,#A0B9F504 36%,#0A0B1033);\n--_sv:#FFFFFF0E;--_sr:#FFFFFF0B;--ag-cs-accent:var(--primary,#669DF6);--_ss:rgba(255,255,255,.068);--_sy:inset 0 1px 0 rgba(255,255,255,.15),inset 0 0 0 1px rgba(255,255,255,.085),0 2px 10px -4px rgba(0,0,0,.52);--_sb:linear-gradient(#5CC6FC,#3186FF);--_sg:0 0 9px #5CC6FCA6,0 0 3px #FFFFFF59;\n--_g0:#F2F3F7;--_g1:#0E0F14;--_g2:#FFFFFFAD;--_g3:inset 0 1px 0 #FFF,0 2px 8px #0000006B,0 0 0 1px #FFFFFF1F;--_g4:#FFFFFF12;--_g5:#F2F3F747;\n--_x0:#121319;--_kc:radial-gradient(120% 120% at 50% 0,#1C1E28,#101117);--_x1:#F4F5F8;--_x2:#FFF;--_x3:0 0 6px #FFFFFF52;--_x4:conic-gradient(#4285F4,#9B72CB 95deg,#EA4335 185deg,#FBBC04 275deg,#34A853 325deg,#4285F4);\n--_ks:0 0 12px -2px #4285F46B,0 2px 6px #00000066;--ag-cs-run-core:#0F131D;--ag-cs-run-star:#DCEEFF;--_rs:0 0 5px #5CC6FCC7;--ag-cs-run-wash:linear-gradient(90deg,#3186FF13,#5CC6FC06 55%,#0000);--_rb:linear-gradient(#FBBC04,#EA4335 16%,#9B72CB 34%,#5CC6FC 58%,#3186FF);--_rr:conic-gradient(#1B49B2,#3186FF 150deg,#5CC6FC 232deg,#9B72CB 276deg,#EA4335 308deg,#FBBC04 334deg,#EAF4FF 350deg,#1B49B2);--_ro:0 0 7px #3186FF4D;\n--_fs:#FFFFFF24;--_wh:#FFFFFF08;--ag-cs-thought-rule:#5CC6FC42;--_tf:color-mix(in srgb,var(--secondary-foreground) 72%,#0000);--_cb:#7CE2FF;--_cs:0 0 8px #5CC6FCD9;\n--_nd:color-mix(in srgb,#8AB4F8 28%,var(--muted-foreground));--_na:#5CC6FC;--_ng:0 0 7px #5CC6FC8C;\n--_s1:#5CC6FC6B;--_s2:#5CC6FC38;--_s3:#5CC6FC0B;\n--_h1:#58C4F6;--_h2:#8CE0FF;\n--_cw:color-mix(in srgb,var(--background,#0B0B0E) 74%,var(--card,#141418));\n--ag-cs-surface-sh:inset 0 1px 0 var(--ag-cs-specular),0 12px 32px -8px #0000005C;--_bs:inset 0 1px 0 var(--ag-cs-specular);\n--_d0:#4F8BFF;--_d1:#58C4F6;--_d2:#4CC39A;--_d3:#8E84F5;--_d4:#7AA2D4;\n--_d5:#E2B354;--_d6:#3B9EE8;--_d7:#6B93D6;--_d8:#5BC4BE;--_d9:#8C99B0;\n--_cm:max(30vw,var(--max-conversation-width,48rem));\n--_k0:#131418;--_k1:#090A0D;--_k2:#22232A;--_kh:#18191E;--_kb:#FFFFFF0D;--_kd:#FFFFFF10;--_ks2:inset 0 1px 0 #FFFFFF16,0 1px 4px #00000073;--_kw:inset 0 1px 2px #00000075;--ag-cs-menu-sheen:linear-gradient(#B6CEFF0C,#FFFFFF03 22%,#0000 52%);--ag-cs-menu-bd:#DCE6FF1B;--_fvl:none;--_ffs:\"calt\" 0,\"liga\" 0;\n&[data-ag-cs-theme=\"light\"]{--_fl:linear-gradient(#FFFFFFEB,#FFFFFF52 32%,#0000 60%);--_fs2:inset 0 1px 0 #FFFFFFF5,0 0 0 1px #0F172A0F,0 18px 38px -12px #0F172A24;--_ps:var(--ag-prism-cobalt),var(--ag-prism-iris) 32%,var(--ag-prism-coral) 65%,var(--ag-prism-amber) 89%,#0000;--_k0:#FFF;--_k1:#0F172A0D;--_k2:#FFF;--_kh:#FAFBFD;--_kb:#0F172A18;--_kd:#0F172A12;--_ks2:0 1px 3px #0F172A1A,0 0 0 1px #0F172A0D;--_kw:inset 0 1px 2px #0F172A0F;--_gs:0 12px 32px -10px #0F172A24,0 2px 6px -2px #0F172A0F;--_cp:0 4px 12px -4px #0F172A26,0 1px 2px #0F172A0F;--ag-cs-specular:#FFFFFFF0;--_sp:inset 0 1px 0 #FFFFFFF0;--_fs:#2563EB24;--_wh:#0F172A0C;--ag-cs-thought-rule:rgba(37,99,235,.45);--_tf:color-mix(in srgb,var(--foreground) 82%,#0000);--_cb:#2563EB;--_cs:0 0 8px #2563EBA6;--_sh:linear-gradient(176deg,#FFFFFFF5,#F1F6FF8C);--_sv:#0F172A0F;--_sr:#0F172A0C;--_ss:#FFF;--_sy:inset 0 1px 0 #FFF,inset 0 0 0 1px #0F172A1C,0 3px 10px -4px #0F172A22;--_sb:linear-gradient(#2563EB,#4F46E5);--_sg:0 0 8px #2563EB7A;--_g0:#0F172A;--_g1:#F8FAFC;--_g2:#FFFFFF2E;--_g3:inset 0 1px 0 #FFFFFF2E,0 2px 8px #0F172A38,0 0 0 1px #0F172A1F;--_g4:#0F172A11;--_g5:#0F172A4D;--_x0:#FFF;--_kc:radial-gradient(120% 120% at 50% 0,#FFF,#EEF3FA);--_x1:#0F172A;--_x2:#1E293B;--_x3:0 1px 2px #0F172A3D;--_ks:0 0 12px -2px #2563EB57,0 2px 6px #0F172A2E;--ag-cs-run-core:#FFFFFF;--_si:#000;--ag-cs-run-star:#2563EB;--_rs:0 0 6px #2563EBA6;--ag-cs-run-wash:linear-gradient(90deg,#D9770616,#7C3AED09 55%,#0000);--_rb:linear-gradient(#D97706,#EA4335 28%,#7C3AED 62%,#2563EB);--_rr:conic-gradient(#2563EB,#7C3AED 108deg,#EA4335 212deg,#D97706 304deg,#2563EB);--_ro:0 1px 3px #0F172A1A,0 0 8px #2563EB3D;--_nd:color-mix(in srgb,#2563EB 38%,var(--muted-foreground));--_na:#2563EB;--_ng:0 0 0 2px #2563EB33,0 0 8px #2563EB7A;--_s1:#2563EB7A;--_s2:#2563EB2E;--_s3:rgba(37,99,235,.065);--_h1:#38BDF8;--_h2:#60A5FA;--_cw:color-mix(in srgb,var(--muted,#ECF1F9) 68%,#FFF);--_s8:#0F172A30;--_s9:#0F172A52;--ag-cs-surface-sh:0 1px 3px #0F172A0F,0 10px 28px -6px #1E3A8A1A,0 0 0 1px #0F172A0F;--_bs:0 1px 2px #0F172A0B,inset 0 1px 0 #FFFFFFD1;--_d0:#2563EB;--_d1:#0284C7;--_d2:#059669;--_d3:#7C3AED;--_d4:#3B66A8;--_d5:#D97706;--_d6:#1D4ED8;--_d7:#4361EE;--_d8:#0D9488;--_d9:#475569;--ag-stream-f0:#0F172A2E;--ag-stream-f1:#0F172A6B;--ag-stream-f2:#0F172AA8;--ag-stream-f3:#0F172AD9;--ag-stream-f4:#0F172AF0}\n&[data-ag-cs-palette=\"obsidian\"]:not([data-ag-cs-theme=\"light\"]){\ncolor-scheme:dark!important;--background:#0B0B0E!important;--content:#0E0E11!important;--shell:#0B0B0E!important;--body-background:#0B0B0E!important;\n--sidebar:#09090B!important;--sidebar-muted:#FFFFFF0B!important;--sidebar-secondary:#FFFFFF12!important;\n--card:#141418!important;--card-border:#DAE4FF11!important;--border:#DAE4FF0D!important;\n--secondary:#1C1C22!important;--muted:#141418!important;--foreground:#F2F2F5!important;--secondary-foreground:#C4C4CE!important;\n--muted-foreground:#8A8A98!important;--placeholder:#626270!important;--primary:#669DF6!important;--primary-foreground:#FFF!important;\n--link:#8AB4F8!important;--error:#E5534B!important;--warning:#F2B84B!important;--success:#50A37B!important;--scrim:#09090BBD!important;\n--_cg:#14151AF7;--ag-cs-panel-bg:#131419F6;--ag-cs-popover-bg:#17181EED;--ag-cs-pill-bg:#1C1D24C7;--ag-cs-menu-bg:rgba(13,14,18,.94);\n--ag-cs-bubble:#FFFFFF0D;--ag-cs-ripple-ink:#92949C;--ag-cs-ripple-wave:#D6DAE4;--_cx:0 1px 2px #00000070,0 8px 20px -6px #0000007A,0 20px 44px -14px #0000009E;\n}\n&:is([data-ag-cs-palette=\"obsidian\"],[data-ag-cs-palette=\"warm\"]):not([data-ag-cs-light-preset=\"alabaster\"])[data-ag-cs-theme=\"light\"]{\ncolor-scheme:light!important;--background:#F4F7FB !important;--content:#F4F7FB!important;--shell:#F4F7FB!important;--body-background:#F4F7FB!important;\n--sidebar:#E8EEF6 !important;--sidebar-muted:#0F172A0D!important;--sidebar-secondary:#0F172A16!important;\n--card:#FFF!important;--card-border:#0F172A26!important;--border:#0F172A1C!important;\n--ag-cs-tonal-0:#E6EDF7;--ag-cs-tonal-1:#F4F7FB;--ag-cs-tonal-2:#FFF;--ag-cs-tonal-3:#EDF3FB;--ag-cs-tonal-4:#FFF;\n--_al:#34A8531C;--_dl:#EA43351A;--_dw2:#EA433533;\n--secondary:#E9EFF8!important;--muted:#ECF1F9!important;--foreground:#0F172A!important;--secondary-foreground:#334155!important;\n--muted-foreground:#4B5B73 !important;--placeholder:#596880!important;--primary:#2563EB!important;--primary-foreground:#FFF!important;\n--link:#1D4ED8!important;--error:#DC2626!important;--warning:#D97706!important;--success:#059669!important;--scrim:#0F172A5C!important;\n--_cg:#FFF;--ag-cs-panel-bg:#FFFFFFF9;--ag-cs-popover-bg:#FFFFFFF5;--ag-cs-pill-bg:#EEF3FA;--ag-cs-menu-bg-l:rgba(252,253,254,.975);\n--ag-cs-bubble:#EAF1FB;--ag-cs-ripple-ink:#556682;--ag-cs-ripple-wave:#2563EB;--_cx:0 1px 3px #0F172A0F,0 10px 28px -6px #1E3A8A1A,0 0 0 1px #0F172A14;\n}\n&[data-ag-cs-palette=\"warm\"]{\n&:not([data-ag-cs-theme=\"light\"]){\ncolor-scheme:dark!important;--background:#141413!important;--content:#141413!important;--shell:#141413!important;--body-background:#141413!important;\n--sidebar:#10100F!important;--sidebar-muted:#F5F0E60B!important;--sidebar-secondary:#F5F0E613!important;\n--card:#1B1A18!important;--card-border:#F5F0E614!important;--border:#F5F0E60E!important;\n--ag-cs-tonal-0:#0E0D0C;--ag-cs-tonal-1:#141312;--ag-cs-tonal-2:#1B1917;--ag-cs-tonal-3:#23201D;--ag-cs-tonal-4:#2B2723;\n--secondary:#22201D!important;--muted:#1B1A18!important;--foreground:#F2EFE9!important;--secondary-foreground:#CEC8BC!important;\n--muted-foreground:#A39E93!important;--placeholder:#6E6A61!important;--primary:#D97757!important;--primary-foreground:#FFF!important;--link:#E59377!important;\n--error:#E5534B!important;--warning:#E5A93B!important;--success:#56A87E!important;--scrim:#000000A3!important;\n--_sh:linear-gradient(172deg,#FFF8EC0B,#D9775704 38%,#100F0D33);\n--_sb:linear-gradient(#F0A37E,#D97757);--_sg:0 0 9px #D977579E,0 0 3px #FFFFFF47;\n--ag-cs-thought-rule:#E593775C;--_cb:#F0A37E;--_cs:0 0 8px #D97757CC;\n--_x0:#191715;--_kc:radial-gradient(120% 120% at 50% 0,#24211E,#151412);--_ks:0 0 12px -2px #D9775761,0 2px 6px #0000006B;\n--ag-cs-run-core:#191715;--ag-cs-run-star:#FCE8DC;--_rs:0 0 5px #F0A37EC7;--ag-cs-run-wash:linear-gradient(90deg,#D9775714,#F0A37E06 55%,#0000);--_rb:linear-gradient(#F6BD60,#E59377 45%,#D97757);--_rr:conic-gradient(#8C3F27,#D97757 150deg,#F0A37E 240deg,#F6BD60 315deg,#FFF3EA 348deg,#8C3F27);--_ro:0 0 7px #D977574D;\n--_nd:color-mix(in srgb,#E59377 32%,var(--muted-foreground));--_na:#E59377;--_ng:0 0 7px #D9775785;\n--_s1:#E5937773;--_s2:#D977573D;--_s3:#D977570D;\n--_h1:#EE9B7A;--_h2:#F6C2A8;--_cw:color-mix(in srgb,#0F0E0D 72%,#1B1A18);\n--_cg:#1C1B19F7;--ag-cs-panel-bg:#1A1917F6;--ag-cs-popover-bg:#191816ED;--ag-cs-pill-bg:#23211ECC;\n--ag-cs-menu-bg:#181614F2;--ag-cs-menu-sheen:linear-gradient(#F0B48C0E,#FFF8EC03 24%,#0000 52%);--ag-cs-menu-bd:#F5EBDC1C;--ag-cs-dlg-bg:#151412;--ag-cs-dlg-nav-bg:#100F0D;--ag-cs-dlg-nav-hov:#1D1B18;--ag-cs-dlg-nav-act:#24211D;\n--ag-cs-bubble:#F5F0E60E;--ag-cs-ripple-ink:#B4AEA2;--ag-cs-ripple-wave:#D97757;--_cx:0 1px 2px #00000070,0 10px 28px -6px #00000080;--ag-stream-f0:#F2EFE92E;--ag-stream-f1:#F2EFE96B;--ag-stream-f2:#F2EFE9A8;--ag-stream-f3:#F2EFE9D9;--ag-stream-f4:#F2EFE9F0;--_k0:#1F1D1A;--_kb:#F5EBDA1B;\n}\n}\n&:is([data-ag-cs-palette=\"obsidian\"],[data-ag-cs-palette=\"warm\"])[data-ag-cs-light-preset=\"alabaster\"][data-ag-cs-theme=\"light\"]{\ncolor-scheme:light!important;--background:#F6F4EE !important;--content:#F6F4EE!important;--shell:#F6F4EE!important;--body-background:#F6F4EE!important;\n--sidebar:#EBE6DC !important;--sidebar-muted:#2A20140E!important;--sidebar-secondary:#2A201416!important;\n--card:#FFF!important;--card-border:#2A201428!important;--border:#2A20141D!important;\n--ag-cs-tonal-0:#EAE4D8;--ag-cs-tonal-1:#F6F4EE;--ag-cs-tonal-2:#FFF;--ag-cs-tonal-3:#F1ECE2;--ag-cs-tonal-4:#FFF;\n--_al:#34A8531C;--_dl:#EA43351A;--_dw2:#EA433533;\n--secondary:#EFECE3!important;--muted:#F1EEE6!important;--foreground:#1C1814!important;--secondary-foreground:#3F3830!important;\n--muted-foreground:#574F45 !important;--placeholder:#645B50!important;--primary:#C25934!important;--primary-foreground:#FFF!important;--link:#B54D28!important;--error:#DC2626!important;--warning:#D97706!important;--success:#15803D!important;--scrim:#20181057!important;\n--_sh:linear-gradient(176deg,#FFFFFFF7,#FAF6EE94);\n--_fs:#C2593424;--_sv:#2A20140F;--_sr:#2A20140C;--_ss:#FFFDF9;--_sy:inset 0 1px 0 #FFFDF9,inset 0 0 0 1px #2A20141D,0 3px 10px -4px #2A201420;--_s8:#2A201430;--_s9:#2A201452;\n--_sb:linear-gradient(#D97757,#B54D28);--_sg:0 0 8px #C2593475;\n--ag-cs-thought-rule:#C259346B;--_cb:#C25934;--_cs:0 0 8px #C2593494;\n--_g0:#1C1814;--_g1:#FAF8F5;--_x0:#FFF;--_kc:radial-gradient(120% 120% at 50% 0,#FFF,#F4EFE6);--_x1:#1C1814;--_x2:#2F2821;--_ks:0 0 12px -2px #C2593452,0 2px 6px #2A201429;\n--ag-cs-run-core:#FFF;--ag-cs-run-star:#C25934;--_rs:0 0 6px #C2593494;--ag-cs-run-wash:linear-gradient(90deg,#C2593413,#D9770608 55%,#0000);--_rb:linear-gradient(#D97706,#C25934 55%,#9A3412);--_rr:conic-gradient(#C25934,#EA580C 120deg,#D97706 245deg,#9A3412 325deg,#C25934);--_ro:0 1px 3px #2A20141A,0 0 8px #C2593438;\n--_nd:color-mix(in srgb,#C25934 38%,var(--muted-foreground));--_na:#C25934;--_ng:0 0 0 2px #C2593433,0 0 8px #C259346B;\n--_s1:#C2593475;--_s2:#C259342E;--_s3:#C259340F;\n--_h1:#E07A56;--_h2:#EA9A78;--_cw:color-mix(in srgb,#EDE8DD 68%,#FFF);\n--_cg:#FFF;--ag-cs-panel-bg:#FFFFFFF9;--ag-cs-popover-bg:#FFFFFFF5;--ag-cs-pill-bg:#F2EFE7;\n--ag-cs-menu-bg-l:#FDFBF7F9;--ag-cs-dlg-bg:#F5F2EA;--ag-cs-dlg-nav-bg:#ECE7DC;--ag-cs-dlg-nav-hov:#2A20140D;--ag-cs-dlg-nav-act:#FFF;\n--ag-cs-bubble:#EFECE2;--ag-cs-ripple-ink:#665C4E;--ag-cs-ripple-wave:#C25934;--_cx:0 1px 3px #2A20140F,0 10px 26px -6px #4434201A,0 0 0 1px #2A201413;\n--ag-cs-surface-sh:0 1px 3px #2A20140F,0 10px 26px -6px #4434201A,0 0 0 1px #2A201411;--_bs:0 1px 2px #2A20140D,inset 0 1px 0 #FFFFFFD6;--ag-stream-f0:#1C18142E;--ag-stream-f1:#1C18146B;--ag-stream-f2:#1C1814A8;--ag-stream-f3:#1C1814D9;--ag-stream-f4:#1C1814F0;--_k0:#FFFDF9;--_kb:#3E302021;\n}\n&:is([data-ag-cs-palette=\"obsidian\"],[data-ag-cs-palette=\"warm\"]),&:is([data-ag-cs-palette=\"obsidian\"],[data-ag-cs-palette=\"warm\"])>body{\n--glass:var(--ag-cs-popover-bg,var(--card))!important;--glass-border:var(--card-border)!important;--home-glow:#0000!important;--glass-highlight:var(--ag-cs-specular) !important;--glass-shadow:var(--_gs)!important;--nux-chip-shadow:var(--_cp)!important;\n--onyx-frame:var(--sidebar)!important;--onyx-well:var(--content)!important;--onyx-raised:var(--card)!important;--onyx-selected:var(--_ss)!important;--onyx-key:var(--ag-cs-tonal-3)!important;--shell-canvas:var(--sidebar)!important;--card-edge:var(--card-border)!important;\n--fg-cursor:var(--primary)!important;--focus-ring-color:var(--ag-prism-g42)!important;--nux-focus-ring:color-mix(in srgb,var(--primary) 52%,#0000)!important;--focus-ring-offset-color:var(--background)!important;--bg-selection:color-mix(in srgb,var(--primary) 24%,#0000)!important;\n--rt-color-dark:var(--ag-cs-tonal-4)!important;--rt-color-white:var(--foreground)!important;--rt-color-info:#4285F4!important;--rt-color-success:#34A853!important;--rt-color-warning:#FBBC04!important;--rt-color-error:#EA4335!important;\n--_cv:var(--content);--ag-cs-sidebar:var(--sidebar);--_tb:color-mix(in srgb,var(--foreground) 3.4%,var(--card));--_td:color-mix(in srgb,var(--foreground) 9.5%,#0000);\n--_pd:var(--card-border);--ag-cs-border-1:var(--border);--ag-cs-border-2:var(--card-border);\n--ag-cs-hover-wash:var(--_sv);--_aw:var(--_td);\n--_fr:color-mix(in srgb,var(--primary) 38%,#0000);--_fh:color-mix(in srgb,var(--primary) 14%,#0000);\n--ag-cs-accent:var(--primary);--_di:var(--primary);--_he:color-mix(in srgb,var(--foreground) 5.5%,#0000);\n--_tg:var(--foreground);--_tc:var(--background);--_s8:color-mix(in srgb,var(--foreground) 16%,#0000);--_s9:color-mix(in srgb,var(--foreground) 30%,#0000);\n--vscode-editor-background:var(--content)!important;--vscode-editorGutter-background:var(--content)!important;--vscode-sideBar-background:var(--sidebar)!important;\n--vscode-panel-background:var(--background)!important;--vscode-titleBar-activeBackground:var(--sidebar)!important;--vscode-button-background:var(--primary)!important;--vscode-textLink-foreground:var(--link)!important;\n--editor-diff-inserted-line-background:var(--_al)!important;--editor-diff-inserted-text-background:var(--_aw2)!important;--editor-diff-removed-line-background:var(--_dl)!important;--editor-diff-removed-text-background:var(--_dw2)!important;\n--vscode-diffEditor-insertedLineBackground:var(--_al)!important;--vscode-diffEditor-insertedTextBackground:var(--_aw2)!important;--vscode-diffEditor-removedLineBackground:var(--_dl)!important;--vscode-diffEditor-removedTextBackground:var(--_dw2)!important;--vscode-diffEditor-diagonalFill:#94A3B81A!important;\n--sash-line:var(--ag-cs-border-1)!important;--sash-glow:var(--ag-prism-g42)!important;\n--sdk-color-surface:var(--ag-cs-tonal-2)!important;--sdk-color-canvas:var(--ag-cs-tonal-0)!important;--sdk-toolbar-bg:var(--ag-cs-tonal-2)!important;--sdk-sidebar-bg:var(--sidebar)!important;--sdk-primary:var(--primary)!important;--sdk-border:var(--ag-cs-border-1)!important;\n}\n&:is([data-ag-cs-palette=\"obsidian\"],[data-ag-cs-palette=\"warm\"])>body:not([data-has-browser-hole=\"true\"]){background:var(--body-background,var(--background))!important;color:var(--foreground)!important;font-family:var(--font-sans)!important}\n&>body[data-has-browser-hole=\"true\"],&:is([data-ag-cs-palette=\"obsidian\"],[data-ag-cs-palette=\"warm\"])>body[data-has-browser-hole=\"true\"]{--body-background:0 0!important;background:0 0!important;color:var(--foreground)!important}\n&[data-ag-cs-home=\"off\"],&[data-ag-cs-home=\"off\"]>body{--home-glow:color-mix(in srgb,var(--primary,#669DF6) 11%,#0000)!important}\n&[data-ag-cs-palette=\"host\"],&[data-ag-cs-palette=\"host\"]>body{\n--_cv:var(--background,#0E0E11);--ag-cs-sidebar:var(--sidebar,#09090B);\n--ag-cs-tonal-0:color-mix(in srgb,var(--background,#0E0E11) 88%,#000);--ag-cs-tonal-1:var(--background,#0E0E11);--ag-cs-tonal-2:var(--card,#141418);--ag-cs-tonal-3:color-mix(in srgb,var(--foreground,#FFF) 6%,var(--card,#141418));--ag-cs-tonal-4:color-mix(in srgb,var(--foreground,#FFF) 9%,var(--card,#18181D));\n--onyx-key:var(--ag-cs-tonal-3);--nux-focus-ring:color-mix(in srgb,var(--primary,#669DF6) 52%,#0000);\n--editor-diff-inserted-line-background:var(--_al);--editor-diff-inserted-text-background:var(--_aw2);--editor-diff-removed-line-background:var(--_dl);--editor-diff-removed-text-background:var(--_dw2);\n--vscode-diffEditor-insertedLineBackground:var(--_al);--vscode-diffEditor-insertedTextBackground:var(--_aw2);--vscode-diffEditor-removedLineBackground:var(--_dl);--vscode-diffEditor-removedTextBackground:var(--_dw2);\n--_cg:color-mix(in srgb,var(--vscode-editorWidget-background,var(--card,#141418)) 97%,#0000);\n--ag-cs-panel-bg:color-mix(in srgb,var(--vscode-editorWidget-background,var(--card,#141418)) 96%,#0000);\n--ag-cs-popover-bg:color-mix(in srgb,var(--vscode-editorWidget-background,var(--card,#18181D)) 94%,#0000);\n--_tb:color-mix(in srgb,var(--foreground,#FFF) 3.8%,#0000);--_td:color-mix(in srgb,var(--foreground,#FFF) 9.5%,#0000);\n--ag-cs-pill-bg:color-mix(in srgb,var(--foreground,#FFF) 5.5%,#0000);--_pd:color-mix(in srgb,var(--foreground,#FFF) 10.5%,#0000);\n--ag-cs-bubble:color-mix(in srgb,var(--foreground,#FFF) 5.8%,#0000);\n--ag-cs-border-1:color-mix(in srgb,var(--foreground,#FFF) 9%,#0000);--ag-cs-border-2:color-mix(in srgb,var(--foreground,#FFF) 13.5%,#0000);\n--ag-cs-hover-wash:var(--ag-cs-pill-bg);--_aw:var(--_td);\n--_fr:color-mix(in srgb,var(--primary,#669DF6) 38%,#0000);--_fh:color-mix(in srgb,var(--primary,#669DF6) 14%,#0000);\n--_cx:0 8px 24px -6px #0000003D;--ag-cs-accent:var(--primary,#669DF6);--_di:var(--primary,#669DF6);--_he:var(--ag-cs-pill-bg);\n--_sb:linear-gradient(color-mix(in srgb,var(--primary,#669DF6) 82%,#FFF),var(--primary,#669DF6));--_sg:0 0 6px color-mix(in srgb,var(--primary,#669DF6) 40%,#0000);\n--ag-cs-thought-rule:color-mix(in srgb,var(--primary,#669DF6) 36%,#0000);--_cb:var(--primary,#669DF6);--_cs:0 0 8px color-mix(in srgb,var(--primary,#669DF6) 68%,#0000);\n--_nd:color-mix(in srgb,var(--primary,#669DF6) 30%,var(--muted-foreground));--_na:var(--primary,#669DF6);--_ng:0 0 7px color-mix(in srgb,var(--primary,#669DF6) 48%,#0000);\n--_s1:color-mix(in srgb,var(--primary,#669DF6) 44%,#0000);--_s2:color-mix(in srgb,var(--primary,#669DF6) 20%,#0000);--_s3:color-mix(in srgb,var(--primary,#669DF6) 5%,#0000);\n--_h1:color-mix(in srgb,var(--primary,#669DF6) 78%,#FFF);--_h2:color-mix(in srgb,var(--primary,#669DF6) 56%,#FFF);\n--ag-cs-ripple-ink:var(--muted-foreground,#92949C);--ag-cs-ripple-wave:var(--primary,#8AB4F8);--_tg:var(--foreground,#F2F2F5);--_tc:var(--background,#0B0B0E);\n--_s8:#80808847;--_s9:#8080887A;\n--sash-line:var(--ag-cs-border-1);--sash-glow:color-mix(in srgb,var(--primary,#669DF6) 42%,#0000);\n--sdk-color-surface:var(--ag-cs-tonal-2);--sdk-color-canvas:var(--ag-cs-tonal-0);--sdk-toolbar-bg:var(--ag-cs-tonal-2);--sdk-sidebar-bg:var(--ag-cs-sidebar);--sdk-primary:var(--primary,#669DF6);--sdk-border:var(--ag-cs-border-1);--ag-stream-f0:color-mix(in srgb,var(--foreground,currentColor) 18%,#0000);--ag-stream-f1:color-mix(in srgb,var(--foreground,currentColor) 42%,#0000);--ag-stream-f2:color-mix(in srgb,var(--foreground,currentColor) 66%,#0000);--ag-stream-f3:color-mix(in srgb,var(--foreground,currentColor) 85%,#0000);--ag-stream-f4:color-mix(in srgb,var(--foreground,currentColor) 94%,#0000);\n}\n&[data-ag-cs-palette=\"host\"]{color-scheme:dark;&[data-ag-cs-theme=\"light\"]{color-scheme:light;--ag-cs-tonal-0:color-mix(in srgb,var(--background,#F8FAFC) 94%,#FFF);--ag-cs-tonal-1:var(--background,#F8FAFC);--ag-cs-tonal-2:var(--card,#FFF);--ag-cs-tonal-3:color-mix(in srgb,var(--foreground,#0F172A) 4%,var(--card,#FFF));--ag-cs-tonal-4:color-mix(in srgb,var(--foreground,#0F172A) 6%,var(--card,#FFF));--ag-cs-panel-bg:color-mix(in srgb,var(--vscode-editorWidget-background,var(--card,#FFF)) 96%,transparent);--ag-cs-popover-bg:color-mix(in srgb,var(--vscode-editorWidget-background,var(--card,#FCFDFF)) 94%,transparent)}}\n&[data-ag-cs-style]{\n&[data-ag-cs-accent]:not([data-ag-cs-accent=\"follow\"]),&[data-ag-cs-accent]:not([data-ag-cs-accent=\"follow\"])>body{--_di:var(--ag-cs-accent);--ag-cs-ripple-wave:var(--ag-cs-accent);--ag-cs-thought-rule:color-mix(in srgb,var(--ag-cs-accent) 36%,#0000);--_nd:color-mix(in srgb,var(--ag-cs-accent) 34%,var(--muted-foreground));--_s1:color-mix(in srgb,var(--ag-cs-accent) 46%,#0000);--_s2:color-mix(in srgb,var(--ag-cs-accent) 22%,#0000);--_s3:color-mix(in srgb,var(--ag-cs-accent) 5%,#0000)}\n&[data-ag-cs-accent]:not([data-ag-cs-accent=\"follow\"]):not([data-ag-cs-accent=\"mono\"]){--ag-cs-run-star:var(--ag-cs-accent);--_rs:var(--_sg);--ag-cs-run-wash:linear-gradient(90deg,var(--_s3),#0000);--_rb:var(--_sb);--_ro:0 0 7px var(--_s2)}\n&[data-ag-cs-accent=\"cobalt\"],&[data-ag-cs-accent=\"cobalt\"]>body{--primary:#669DF6!important;--link:#8AB4F8!important;--ag-prism-cobalt:#3B82F6;--ag-prism-iris:#60A5FA;--ag-prism-coral:#38BDF8;--ag-prism-amber:#93C5FD;--ag-cs-accent:#669DF6;--_sb:linear-gradient(#5CC6FC,#3186FF);--_sg:0 0 6px #5CC6FC6B;--_cb:#7CE2FF;--_cs:0 0 8px #5CC6FCD1;--_na:#5CC6FC;--_ng:0 0 7px #5CC6FC8C;--_h1:#58C4F6;--_h2:#8CE0FF}\n&[data-ag-cs-accent=\"iris\"],&[data-ag-cs-accent=\"iris\"]>body{--primary:#A58AF8!important;--link:#BBA6FF!important;--ag-prism-cobalt:#8B5CF6;--ag-prism-iris:#A78BFA;--ag-prism-coral:#C084FC;--ag-prism-amber:#DDD6FE;--ag-cs-accent:#A58AF8;--_sb:linear-gradient(#C4B5FD,#8B5CF6);--_sg:0 0 6px #A58AF870;--_cb:#C4B5FD;--_cs:0 0 8px #A58AF8CC;--_na:#B79DFB;--_ng:0 0 7px #A58AF88C;--_h1:#B79DFB;--_h2:#DDD6FE}\n&[data-ag-cs-accent=\"amber\"],&[data-ag-cs-accent=\"amber\"]>body{--primary:#F2B84B!important;--primary-foreground:#14120E!important;--link:#F6CB75!important;--ag-prism-cobalt:#F59E0B;--ag-prism-iris:#FBBF24;--ag-prism-coral:#EA580C;--ag-prism-amber:#FDE68A;--ag-cs-accent:#F2B84B;--_sb:linear-gradient(#FDE68A,#F59E0B);--_sg:0 0 6px #F2B84B6B;--_cb:#FCD34D;--_cs:0 0 8px #F2B84BC7;--_na:#FBBF24;--_ng:0 0 7px #F2B84B85;--_h1:#FBBF24;--_h2:#FDE68A}\n&[data-ag-cs-accent=\"mono\"],&[data-ag-cs-accent=\"mono\"]>body{--primary:#D4D7E0!important;--primary-foreground:#0E0F14!important;--link:#E2E5EE!important;--ag-accent-prism-mul:.32;--ag-prism-cobalt:#E2E8F0;--ag-prism-iris:#94A3B8;--ag-prism-coral:#CBD5E1;--ag-prism-amber:#F8FAFC;--ag-cs-accent:#D4D7E0;--_di:#B8BECB;--ag-cs-ripple-wave:#CBD5E1;--_sb:linear-gradient(#F2F4F8,#9BA3B4);--_sg:0 0 5px #D4D7E047;--_cb:#E5E7EB;--_cs:0 0 6px #E5E7EB8C;--_x4:conic-gradient(#525866,#9BA3B4 120deg,#F2F4F8 220deg,#7A8294 310deg,#525866);--_ks:0 0 10px -2px #D4D7E047,0 2px 6px #00000066;--ag-cs-run-star:#F2F4F8;--_rs:0 0 5px #F2F4F899;--ag-cs-run-wash:linear-gradient(90deg,#D4D7E017,#D4D7E008 55%,#0000);--_rb:var(--_sb);--_rr:var(--_x4);--_ro:0 0 6px #D4D7E038;--_na:#E2E5EE;--_ng:0 0 6px #E2E5EE73;--_h1:#CBD5E1;--_h2:#F1F5F9}\n}\n&[data-ag-cs-theme=\"light\"]{\n&[data-ag-cs-accent]:not([data-ag-cs-accent=\"follow\"]){--ag-cs-run-star:var(--ag-cs-accent);--_ro:0 1px 3px #0F172A1A,0 0 8px var(--_s2)}\n&[data-ag-cs-accent=\"cobalt\"],&[data-ag-cs-accent=\"cobalt\"]>body{--primary:#2563EB!important;--link:#1D4ED8!important;--ag-prism-cobalt:#2563EB;--ag-prism-iris:#3B82F6;--ag-prism-coral:#0284C7;--ag-prism-amber:#60A5FA;--ag-cs-accent:#2563EB;--_sb:linear-gradient(#2563EB,#4F46E5);--_sg:0 0 6px #2563EB57;--_cb:#2563EB;--_cs:0 0 8px #2563EB9E;--_na:#2563EB;--_ng:0 0 0 2px #2563EB33,0 0 8px #2563EB7A;--_h1:#38BDF8;--_h2:#60A5FA}\n&[data-ag-cs-accent=\"iris\"],&[data-ag-cs-accent=\"iris\"]>body{--primary:#7C3AED!important;--link:#6D28D9!important;--ag-prism-cobalt:#7C3AED;--ag-prism-iris:#8B5CF6;--ag-prism-coral:#9333EA;--ag-prism-amber:#A78BFA;--ag-cs-accent:#7C3AED;--_sb:linear-gradient(#8B5CF6,#6D28D9);--_sg:0 0 6px #7C3AED52;--_cb:#7C3AED;--_cs:0 0 8px #7C3AED94;--_na:#7C3AED;--_ng:0 0 0 2px #7C3AED33,0 0 8px #7C3AED70;--_h1:#8B5CF6;--_h2:#A78BFA}\n&[data-ag-cs-accent=\"amber\"],&[data-ag-cs-accent=\"amber\"]>body{--primary:#D97706!important;--primary-foreground:#FFF!important;--link:#B45309!important;--ag-prism-cobalt:#D97706;--ag-prism-iris:#F59E0B;--ag-prism-coral:#EA580C;--ag-prism-amber:#B45309;--ag-cs-accent:#D97706;--_sb:linear-gradient(#F59E0B,#B45309);--_sg:0 0 6px #D9770652;--_cb:#D97706;--_cs:0 0 8px #D977068F;--_na:#D97706;--_ng:0 0 0 2px #D9770633,0 0 8px #D977066B;--_h1:#F59E0B;--_h2:#FBBF24}\n&[data-ag-cs-accent=\"mono\"],&[data-ag-cs-accent=\"mono\"]>body{--primary:#334155!important;--primary-foreground:#F8FAFC!important;--link:#1E293B!important;--ag-prism-cobalt:#334155;--ag-prism-iris:#64748B;--ag-prism-coral:#475569;--ag-prism-amber:#0F172A;--ag-cs-accent:#334155;--_di:#475569;--_sb:linear-gradient(#475569,#0F172A);--_sg:0 0 5px #3341553D;--_cb:#334155;--_cs:0 0 6px #3341556B;--_x4:conic-gradient(#94A3B8,#475569 140deg,#0F172A 240deg,#64748B 320deg,#94A3B8);--_rs:var(--_sg);--ag-cs-run-wash:linear-gradient(90deg,#33415514,#0000);--_rb:var(--_sb);--_rr:var(--_x4);--_na:#1E293B;--_ng:0 0 0 2px #1E293B29,0 0 6px #1E293B52;--_h1:#64748B;--_h2:#334155}\n}\n&[data-ag-cs-corners=\"sharp\"],&[data-ag-cs-corners=\"sharp\"]>body{--ag-cs-r-sm:2px;--ag-cs-r-md:4px;--ag-cs-r-lg:6px;--nux-radius-md:8px!important;--nux-radius-lg:10px!important;--nux-radius-xl:14px!important;--nux-radius-2xl:16px!important;--nux-overlay-inset:4px!important}\n&[data-ag-cs-corners=\"balanced\"],&[data-ag-cs-corners=\"balanced\"]>body{--ag-cs-r-sm:4px;--ag-cs-r-md:6px;--ag-cs-r-lg:10px;--nux-radius-md:10px!important;--nux-radius-lg:13px!important;--nux-radius-xl:16px!important;--nux-radius-2xl:18px!important;--nux-overlay-inset:4px!important}\n&[data-ag-cs-corners=\"soft\"],&[data-ag-cs-corners=\"soft\"]>body{--ag-cs-r-sm:6px;--ag-cs-r-md:10px;--ag-cs-r-lg:14px;--nux-radius-md:12px!important;--nux-radius-lg:16px!important;--nux-radius-xl:20px!important;--nux-radius-2xl:22px!important;--nux-overlay-inset:5px!important}\n&:is([data-ag-cs-code-font=\"default\"],:not([data-ag-cs-code-font]))[data-ag-cs-ligatures=\"1\"]{--ag-cs-mono-stack:'JetBrains Mono','Cascadia Code','Fira Code','Google Sans Code',Consolas,ui-monospace,monospace}\n&[data-ag-cs-code-font=\"jetbrains\"]{--ag-cs-mono-stack:'JetBrains Mono','Cascadia Code','Fira Code',Consolas,ui-monospace,monospace}\n&[data-ag-cs-code-font=\"cascadia\"]{--ag-cs-mono-stack:'Cascadia Code','Cascadia Mono','Fira Code',Consolas,ui-monospace,monospace}\n&[data-ag-cs-code-font=\"sfmono\"]{--ag-cs-mono-stack:'SF Mono',SFMono-Regular,Menlo,Monaco,Consolas,ui-monospace,monospace}\n&:is([data-ag-cs-code-font=\"jetbrains\"],[data-ag-cs-code-font=\"cascadia\"],[data-ag-cs-code-font=\"sfmono\"],:is([data-ag-cs-code-font=\"default\"],:not([data-ag-cs-code-font]))[data-ag-cs-ligatures=\"1\"]){--font-mono:var(--ag-cs-mono-stack)!important;--editor-font-family:var(--ag-cs-mono-stack)!important}\n&[data-ag-cs-ligatures=\"1\"]{--_fvl:contextual common-ligatures;--_ffs:\"calt\" 1,\"liga\" 1}\n& :is(pre,code,.code-block,.code-line,kbd,[data-lexical-editor=\"true\"] code,.monaco-editor .view-lines,[data-testid=\"background-task-command\"],.ag-prism-thought-code,.ag-prism-thought-pre){font-family:var(--ag-cs-mono-stack) !important;tab-size:2;font-variant-ligatures:var(--_fvl) !important;font-feature-settings:var(--_ffs) !important;}\n&[data-ag-cs-telemetry=\"off\"] :is(#ag-prism-pulse-bar,[data-ag-prism-pulse-bar],[data-ag-prism-fallback=\"1\"]),&[data-ag-cs-telemetry=\"off\"] :is(#ag-pulse-status-bar,[data-ag-pulse-bar=\"true\"]){display:none !important;}\n&[data-ag-cs-ambient=\"0\"]{--ag-ambient-mul:0;--ag-prism-strength:0;& :is(.ag-cs-conv-aura-host,.ag-cs-brand-glow,.ag-cs-ripple-canvas,.ag-cs-prism-rim-cv,.ag-cs-orch-canvas){opacity:0!important;visibility:hidden!important}& :is([data-ag-overview-running=\"1\"],[data-ag-sp-running=\"1\"])::after{opacity:0!important}}\n&[data-ag-cs-ambient=\"0.35\"]{--ag-ambient-mul:.45;& :is(.ag-cs-conv-aura-host,.ag-cs-brand-glow,.ag-cs-ripple-canvas,.ag-cs-orch-canvas){opacity:.38}}\n&[data-ag-cs-ambient=\"0.7\"]{--ag-ambient-mul:.78;& :is(.ag-cs-conv-aura-host,.ag-cs-brand-glow,.ag-cs-ripple-canvas,.ag-cs-orch-canvas){opacity:.72}}\n&[data-ag-cs-ambient=\"1\"]{--ag-ambient-mul:1}\n&[data-ag-cs-cjk=\"1\"] :is([data-testid=\"planner-response-text\"],[data-testid=\"agent-response\"],[data-testid=\"artifact-view\"]) :is(p,li,blockquote){line-height:1.7;letter-spacing:.005em}\n& ::selection{background:var(--bg-selection,color-mix(in srgb,var(--primary,#669DF6) 25%,#0000))}\n&:not([data-ag-cs-palette=\"host\"]){& :is(.agy-sheet,.agy-shell,[data-ag-cs-home-sheet=\"1\"]):not([data-has-browser-hole=\"true\"]){background:var(--_cv)!important;--shell-canvas:var(--ag-cs-tonal-0,var(--sidebar))!important}& .agy-shell :is(div,aside).bg-sidebar{background-color:var(--sidebar)!important}}\n& .browser-hole-ancestor[data-has-browser-hole=\"true\"],&[data-ag-cs-palette] .browser-hole-ancestor[data-has-browser-hole=\"true\"],& :is([data-pane-id],[data-main-content-body],[data-side-panel-body])[data-has-browser-hole=\"true\"],&>body[data-has-drawer-browser-hole=\"true\"] :is([data-testid=\"mobile-layout\"].browser-hole-ancestor,[data-testid=\"mobile-layout\"] .browser-hole-ancestor,.aux-drawer-backdrop){background-color:transparent!important;background-image:none!important}\n& .agy-sheet[data-sheet-inset]:not([data-has-browser-hole=\"true\"]) [data-main-content-body]:not([data-has-browser-hole=\"true\"]),& .agy-inset-shell:not([data-has-browser-hole=\"true\"]) [data-side-panel-body]:not([data-has-browser-hole=\"true\"]){--card-gap:0!important;--card-gap-right:0!important;margin:0!important;border-radius:0!important;&::after{display:none!important;box-shadow:none!important}}\n& :is([data-testid=\"sidecar-iframe-slot\"],iframe[data-testid=\"sidecar-iframe\"]):not([data-has-browser-hole=\"true\"]){background:var(--_cv,var(--background,#0B0B0E))!important;color-scheme:inherit}\n& iframe[src^=\"plugin://\"]{contain:strict;&:is([hidden],[aria-hidden=\"true\"]){content-visibility:hidden}}\n& :is([data-testid=\"sidebar-split\"],[data-testid=\"aux-pane-split\"][data-ag-cs-aux-dual=\"1\"])>div:nth-child(2):not([data-sash-handle]){background:var(--border,var(--ag-cs-border-1))!important;width:1px!important;opacity:.82}\n& [data-testid=\"aux-pane-split\"][data-ag-cs-aux-dual=\"1\"]{&>div:first-child:not([data-split-overlaid=\"true\"]){min-width:min(332px,46%)!important}&>div:last-child:not([data-split-overlaid=\"true\"]){max-width:calc(100% - min(332px,46%) - 1px)!important}&>div:last-child>[data-split-sized]{max-width:100%!important}}\n& :is(pre,aside,[role=\"dialog\"],.agy-overlay,.aux-drawer-popup,.pdf-sidebar,.ag-cs-home-panel-body,.ag-cs-thought-textarea,[data-lexical-editor=\"true\"],.md-table-scroll,.md-math-display,.ag-cs-nav-outline-list){&::-webkit-scrollbar{width:6px;height:6px;display:block}&::-webkit-scrollbar-track{background:#0000}&::-webkit-scrollbar-thumb{background:var(--_s8);border-radius:999px;&:hover{background:var(--_s9)}}}\n& :is([data-testid=\"overlay-scrollbar-thumb\"],[data-testid=\"vertical-scrollbar-thumb\"],[data-testid=\"horizontal-scrollbar-thumb\"]){background:var(--_s8)!important;border-radius:999px!important;transition:background-color .14s ease,width .14s ease,opacity .14s ease!important}\n& :is([data-testid=\"overlay-scrollbar\"]:hover [data-testid=\"overlay-scrollbar-thumb\"],[data-testid=\"overlay-scrollbar\"][data-expanded=\"true\"] [data-testid=\"overlay-scrollbar-thumb\"],[data-testid=\"vertical-scrollbar-thumb\"]:hover,[data-testid=\"horizontal-scrollbar-thumb\"]:hover){background:var(--_s9)!important}\n& pre{&::-webkit-scrollbar{width:4px;height:4px;}&::-webkit-scrollbar-thumb{background:transparent;}&:hover::-webkit-scrollbar-thumb{background:var(--_s8);&:hover{background:var(--_s9);}}}\n& [data-testid=\"overlay-scrollbar\"].fixed[data-orientation=\"vertical\"]{width:9px!important;&:not(:hover):not([data-hovered=\"true\"]):not([data-dragging=\"true\"]):not([data-expanded=\"true\"]) [data-testid=\"overlay-scrollbar-thumb\"]{width:3.5px!important;opacity:.38!important}&:is(:hover,[data-hovered=\"true\"],[data-dragging=\"true\"],[data-expanded=\"true\"]) [data-testid=\"overlay-scrollbar-thumb\"]{width:4.5px!important;opacity:.95!important;background:var(--_s9)!important}}\n& :is([data-testid=\"horizontal-scrollbar-thumb\"],[data-orientation=\"horizontal\"] [data-testid=\"overlay-scrollbar-thumb\"]){min-width:28px;height:3.5px!important}\n& [data-testid=\"overlay-scrollbar\"][data-orientation=\"horizontal\"]{height:9px!important;&:is(:hover,[data-hovered=\"true\"],[data-dragging=\"true\"],[data-expanded=\"true\"]) [data-testid=\"overlay-scrollbar-thumb\"]{height:4.5px!important;opacity:.95!important;background:var(--_s9)!important}}\n& [data-testid=\"autoscroll-viewport\"] .bleed-contain{&.overflow-y-auto{margin-right:10px!important;padding-right:8px!important;overscroll-behavior-y:auto!important}& .overflow-y-auto{margin-right:14px!important;padding-right:8px!important;overscroll-behavior-y:auto!important;& :is(.overflow-y-auto,pre){margin-right:12px!important;overscroll-behavior-y:auto!important}}}\n& :is([data-testid=\"pane-titlebar-toolbar\"] button,[data-testid=\"toggle-aux-sidebar\"],[data-testid=\"toggle-maximize-pane\"],[data-testid=\"title-menu-bar\"] button,.agy-aux-tab){border-radius:var(--ag-cs-r-sm)!important}&[data-ag-custom-win-controls=\"1\"]{& :is([data-testid=\"custom-window-controls\"] button,[data-testid=\"window-controls\"] button,[data-testid^=\"window-control-\"],.agy-window-controls button){color:var(--secondary-foreground);background:0 0;border-radius:4px;&:hover{background:var(--ag-cs-hover-wash);color:var(--foreground)}}& :is([data-testid=\"window-control-close\"],[data-testid=\"pane-titlebar-toolbar\"] [aria-label*=\"Close\" i]):hover{background:#EA433529;color:#F28B82}}\n&:not([data-ag-cs-home=\"off\"]) .agy-home{position:relative!important;isolation:isolate!important;background:0 0!important}\n&[data-ag-cs-palette=obsidian][data-ag-cs-home=classic]:not([data-ag-prism-wallpaper=on]){\n&>body:not([data-has-browser-hole=true]):not([data-has-drawer-browser-hole=true]) .agy-home:not([data-has-browser-hole=true]){background-color:var(--_cv)!important}\n& .agy-home>img[data-testid=plugin-theme-home-wallpaper]{display:none!important}\n}\n&:not([data-ag-cs-home=\"off\"]) .agy-home::before,&:not([data-ag-cs-home=\"off\"]) .agy-home::after{background:none!important}\n& .agy-home>div:not(.ag-cs-ripple-host):not([data-testid*=\"home-wallpaper\"]):not(.home-wallpaper):not(.plugin-theme-home-wallpaper){position:relative;z-index:1}\n&:not([data-ag-cs-palette=\"host\"]) [data-ag-cs-conv-seat=\"1\"]:not([data-has-browser-hole=\"true\"]){background:var(--background,#0B0B0E)!important}\n& [data-ag-cs-conv-seat=\"1\"]{position:relative!important;isolation:isolate!important}\n& [data-testid=\"conversation-view\"]{position:relative!important;z-index:1!important;background:0 0!important;&>div.self-stretch.min-h-0{display:flex!important;flex-flow:column!important}}\n& :is([data-testid=\"overview-panel-host\"],[data-testid=\"conversation-view\"],[data-testid=\"autoscroll-viewport\"]):not(#_){&:is(:focus,:focus-visible){outline:none !important;box-shadow:none !important;}}\n& :is([data-testid=\"conversation-view\"],[data-side-panel-body]) div.pointer-events-none.bottom-0:not([data-testid=\"conversation-navigator\"]):not(.inset-y-0):not(.top-0),& [data-testid=\"conversation-view\"] :is([data-testid=\"autoscroll-viewport\"],[data-ag-cs-vp-wrap=\"1\"])~div.pointer-events-none.bottom-0:not([data-testid=\"conversation-navigator\"]):not(.inset-y-0):not(.top-0){background:0 0!important;opacity:0!important}\n& [data-testid=\"conversation-view\"]::before{content:\"\";position:absolute;inset:0 6px auto 0;height:22px;z-index:2;pointer-events:none;background:linear-gradient(var(--background,#0B0B0E),#0000)}\n&:is([data-ag-cs-palette=\"host\"],[data-astra-engine=\"on\"]) [data-testid=\"conversation-view\"]::before{content:none!important;display:none!important}\n&[data-ag-cs-conv-ripple=\"1\"]:not([data-ag-prism-wallpaper=\"on\"]):not([data-has-browser-hole=\"true\"]):not([data-has-drawer-browser-hole=\"true\"])>body:not([data-has-browser-hole=\"true\"]):not([data-has-drawer-browser-hole=\"true\"]){\n& [data-ag-cs-conv-ripple-host=\"1\"]:not([data-has-browser-hole=\"true\"]){position:relative!important;isolation:isolate!important;&>:is(div.flex-1.min-h-0,div.flex-1.min-w-0.h-full),& :is([data-split-panes],[data-split-root],[data-tiling-pane],[data-pane-id],[data-testid=\"overview-panel-host\"]):not([data-has-browser-hole=\"true\"]),& [data-testid=\"overview-panel-host\"]>div.flex-1.min-w-0.h-full:not([data-has-browser-hole=\"true\"]){background:0 0!important}}\n& :is(.agy-inset-shell,.agy-sheet,[data-ag-cs-conv-ripple-host=\"1\"]):not([data-has-browser-hole=\"true\"])>div.flex-1.min-h-0.flex.flex-col{background:0 0!important;&>div.flex-1.min-w-0.h-full{background:0 0!important}}\n& :is([data-tiling-pane]>div.flex-1,[data-ag-cs-conv-seat=\"1\"]):not([data-has-browser-hole=\"true\"]){background:0 0!important}\n& [data-testid=\"conversation-view\"]::before{background:none!important;opacity:0!important}\n}\n&>body:is([data-has-browser-hole=\"true\"],[data-has-drawer-browser-hole=\"true\"]) .ag-cs-ripple-host[data-ripple-mode=\"conv\"],&[data-ag-prism-wallpaper=\"on\"] .ag-cs-ripple-host[data-ripple-mode=\"conv\"]{display:none!important;visibility:hidden!important;opacity:0!important}\n& [data-testid=\"conversation-view\"] [data-testid=\"autoscroll-viewport\"]{-webkit-mask-image:none !important;mask-image:none !important;}\n&[data-ag-cs-has-crab=\"1\"] [data-testid=\"conversation-view\"] [data-testid=\"autoscroll-viewport\"]>div.mx-auto.w-full{padding-bottom:76px !important;}\n&[data-ag-cs-has-crab=\"1\"]:not([data-ag-prism-mode=\"chat\"]) [data-testid=\"conversation-view\"] [data-testid=\"autoscroll-viewport\"] .relative.flex.flex-col+.h-px+div:not([data-testid])[style*=\"height: 48px\"]{height:0 !important;}\n&[data-ag-cs-has-crab=\"1\"]:not([data-ag-prism-mode=\"chat\"]) [data-testid=\"conversation-view\"] [data-testid=\"autoscroll-viewport\"] .relative.flex.flex-col>div.flex.items-start[style*=\"75cqh\"]{min-height:max(0px,calc(75cqh - 77px)) !important;}\n& [data-testid=\"user-input-step\"]{--card:var(--ag-cs-bubble)!important;--color-card:var(--ag-cs-bubble)!important;--card-border:#0000!important;--color-card-border:#0000!important}\n& .agy-user-bubble-frame{background:0 0!important;border:0!important;padding:0!important;box-shadow:none!important;border-radius:16px!important}\n& :is([data-testid=\"user-message-bubble\"],.agy-user-bubble){border-radius:16px!important;padding:10px 15px!important;background-color:var(--_k0)!important;background-image:linear-gradient(#FFFFFF06,#0000 55%)!important;border:1px solid var(--_kb)!important;box-shadow:inset 0 1px 0 #FFFFFF0F,0 6px 20px -10px #00000070!important}\n& [data-testid=\"user-message-media-scroll\"]{&>:is(div,button,a){border-radius:12px!important;border:1px solid var(--_kb)!important;box-shadow:0 6px 18px -8px #00000073!important;overflow:hidden!important}& :is(img,video){border-radius:12px!important}}\n& :is([data-testid=\"changed-files-card\"],[data-testid=\"changed-files-card-header\"]){background:0 0!important;border:0!important;box-shadow:none!important;border-radius:0!important;padding-inline:2px!important}\n& [data-testid=\"changed-files-card\"]{overflow:visible}\n& [data-testid=\"changed-files-card-header\"]{font-variant-numeric:tabular-nums!important;font-weight:500;&+div>div{border-radius:10px!important;border:1px solid var(--_kb)!important;background:var(--_k0)!important}}\n& [data-testid=\"changed-files-card-review\"]{height:26px!important;min-height:26px!important;padding:0 9px!important;border-radius:7px!important;font-size:11.5px!important;font-weight:500!important;background:0 0!important;border:1px solid #0000!important;box-shadow:none!important;color:var(--secondary-foreground)!important;transition:var(--_t4)!important;&:hover{background:#FFFFFF0F!important;border-color:#FFFFFF16!important;color:var(--foreground)!important}&:active{transform:scale(.97)!important}}\n& :is([data-testid=\"worked-for-collapsible\"],[data-testid=\"thinking-collapsible-trigger\"],[data-testid=\"tool-group-collapsible\"]){background:0 0!important;border:0!important;box-shadow:none!important;min-height:24px!important;padding:2px 6px!important;border-radius:var(--ag-cs-r-sm)!important;font-size:12.5px!important;line-height:18px!important;font-weight:450!important;color:color-mix(in srgb,var(--muted-foreground) 90%,#0000)!important;display:inline-flex!important;align-items:center!important;gap:6px!important;font-variant-numeric:tabular-nums;transition:var(--_t1),var(--_ts)!important;& span:not(.ag-cs-thinking-spark){font-size:12.5px!important;line-height:18px!important}&:hover{background:var(--_wh)!important;color:var(--foreground)!important}&:active{transform:scale(.97)!important}}\n& [data-testid=\"thinking-collapsible-trigger\"]:is([data-op-thought-state=\"streaming\"],[data-ag-cs-spark-streaming=\"1\"]){color:var(--secondary-foreground)!important}\n&[data-ag-cs-style][data-ag-cs-style] [data-testid=\"thinking-collapsible-trigger\"]+div{background:0 0!important;border:0!important;border-radius:0!important;box-shadow:none!important;font-size:12.5px!important;line-height:1.56!important;color:var(--_tf)!important;& :is(div,p,li,.ag-prism-thought-overlay,span.ag-prism-thought-body){font-size:12.5px!important;line-height:1.56!important;color:var(--_tf)!important}& div{background:0 0!important;border-left:0!important;box-shadow:none!important;padding-left:0!important;margin-left:0!important}& p{margin-block:0!important}& :is(p+p,ul+p,p+ul,ol+p,p+ol,li+li){margin-top:5px!important}& :is(ul,ol){margin:4px 0!important;padding-left:16px!important}}\n&[data-ag-cs-style][data-ag-cs-style] [data-testid=\"thinking-collapsible-trigger\"][aria-expanded=\"true\"]+div{\nborder-left:1px solid var(--ag-cs-thought-rule)!important;padding:2px 0 2px 11px!important;margin:2px 0 6px 8px!important;contain:layout style;\n&[data-op-thought-panel=\"1\"]>div,&[data-op-thought-panel=\"1\"]>.ag-prism-thought-overlay{max-height:none!important;height:auto!important;overflow:visible!important}\n&[data-op-zh-ready=\"1\"]:not([data-op-show-raw=\"1\"]):not([data-op-zh-failed=\"1\"]):not([data-op-bilingual=\"1\"])>:not(.ag-prism-thought-overlay){display:none!important}\n&[data-op-zh-failed=\"1\"]>:not(.ag-prism-thought-overlay){display:block!important;opacity:.92;margin-top:6px!important}\n&[data-op-zh-pending=\"1\"] .ag-prism-thought-raw-toggle{display:none!important}\n}\n&[data-ag-cs-style][data-ag-cs-style] [data-testid=\"thinking-collapsible-trigger\"][aria-expanded=\"true\"]+div[data-op-zh-ready=\"1\"]:is([data-op-show-raw=\"1\"],[data-op-bilingual=\"1\"]),&[data-ag-prism-thought-view=\"bilingual\"][data-ag-cs-style] [data-testid=\"thinking-collapsible-trigger\"][aria-expanded=\"true\"]+div[data-op-zh-ready=\"1\"]:not([data-op-manual-raw=\"0\"]){&>:not(.ag-prism-thought-overlay){display:block!important;opacity:.68}&>.ag-prism-thought-overlay+:not(.ag-prism-thought-overlay){margin-top:8px!important;padding-top:7px!important;border-top:1px dashed var(--ag-cs-border-2)!important}}\n& .ag-prism-thought-overlay{display:block;position:relative;contain:layout style}\n& .ag-prism-thought-body{display:inline}\n& .ag-prism-thought-body>p.ag-prism-thought-p:first-child:last-child{display:inline}\n& :is(.ag-prism-thought-pending-hint,.ag-prism-thought-fallback-badge,.ag-prism-thought-retranslate-btn,.ag-prism-thought-error-bar)[hidden]{display:none!important}\n& .ag-prism-thought-code{font-family:var(--ag-cs-mono-stack);font-size:11.5px!important;padding:1px 5px;border-radius:var(--ag-cs-r-sm);background:color-mix(in srgb,var(--foreground) 6.5%,#0000);border:1px solid var(--ag-cs-border-1);color:var(--foreground)!important}\n& .ag-prism-thought-file-pill{display:inline-flex;align-items:center;gap:3px;font-family:var(--ag-cs-mono-stack);font-size:11.5px!important;line-height:17px!important;padding:0 6px;margin:0 1px;border-radius:var(--ag-cs-r-sm);background:var(--ag-cs-pill-bg);border:1px solid var(--ag-cs-border-1);color:var(--foreground)!important;text-decoration:none!important;cursor:pointer;transition:var(--_t2);&:hover{background:var(--ag-cs-hover-wash);border-color:var(--ag-prism-b42);color:var(--primary)!important}}\n& .ag-prism-thought-pre{margin:6px 0!important;padding:8px 10px!important;border-radius:var(--ag-cs-r-md)!important;border:1px solid var(--ag-cs-border-1)!important;background:var(--_cw)!important;font-family:var(--ag-cs-mono-stack);font-size:11.5px!important;line-height:1.5!important;overflow-x:auto;white-space:pre-wrap;word-break:break-word}\n& .ag-prism-thought-fallback-badge:not([hidden]){display:inline-flex;align-items:center;padding:1px 7px;margin-left:6px;border-radius:999px;font-size:10.5px!important;line-height:16px!important;font-weight:500;color:var(--warning,#E5A93B)!important;background:color-mix(in srgb,var(--warning,#E5A93B) 12%,var(--ag-cs-pill-bg));border:1px solid color-mix(in srgb,var(--warning,#E5A93B) 34%,var(--ag-cs-border-1));vertical-align:baseline}\n& .ag-prism-thought-retranslate-btn:not([hidden]){appearance:none;display:inline-flex;align-items:center;justify-content:center;padding:1px 6px;margin-left:5px;border-radius:999px;border:1px solid #0000;background:0 0;color:var(--muted-foreground);font-size:11px!important;line-height:16px!important;cursor:pointer;opacity:.58;vertical-align:baseline;box-shadow:none!important;animation:none!important;transform:none!important;transition:var(--_t2),opacity .12s;&:hover:not(:disabled){opacity:1;background:var(--ag-cs-hover-wash);border-color:var(--ag-cs-border-1);color:var(--foreground)}&:disabled{opacity:.35;cursor:progress}}\n& .ag-prism-thought-error-bar:not([hidden]){display:inline-flex;align-items:center;gap:8px;padding:2px 9px;border-radius:999px;background:color-mix(in srgb,var(--warning,#E5A93B) 10%,var(--ag-cs-pill-bg));border:1px solid color-mix(in srgb,var(--warning,#E5A93B) 28%,var(--ag-cs-border-1));font-size:11.5px!important;line-height:17px!important;color:var(--secondary-foreground)!important}\n& .ag-prism-thought-retry-btn{appearance:none;padding:0 6px;border-radius:999px;border:1px solid var(--ag-cs-border-2);background:var(--ag-cs-pill-bg);color:var(--foreground);font-size:11px!important;line-height:16px!important;font-weight:500;text-decoration:none!important;cursor:pointer;animation:none!important;transform:none!important;transition:var(--_t2);&:hover{background:var(--ag-cs-hover-wash);border-color:var(--ag-prism-b42)}}\n& .ag-prism-thought-raw-toggle{appearance:none;display:inline-flex;align-items:center;justify-content:center;padding:1px 7px;margin-left:6px;border-radius:999px;border:1px solid var(--ag-cs-border-1);background:var(--ag-cs-pill-bg);color:var(--secondary-foreground);font-size:11px!important;line-height:16px!important;font-weight:500;cursor:pointer;vertical-align:baseline;box-shadow:none!important;animation:none!important;filter:none!important;transform:none!important;transition:var(--_t2);&:hover{background:var(--ag-cs-hover-wash);border-color:var(--ag-cs-border-2);color:var(--foreground)}}\n& :is([data-testid=\"tool-group-collapsible\"],[data-testid=\"worked-for-collapsible\"])+div{background:0 0!important;border:0!important;box-shadow:none!important;& :is(div[aria-expanded],button[aria-expanded]:not([data-testid])){background:0 0!important;border:0!important;box-shadow:none!important;border-radius:var(--ag-cs-r-sm)!important;min-height:22px!important;padding:1.5px 6px!important;font-size:12.5px!important;line-height:18px!important;font-weight:400!important;color:color-mix(in srgb,var(--muted-foreground) 88%,#0000)!important;transition:var(--_t1)!important;&>:is(span,div){font-size:12.5px!important;line-height:18px!important}&:hover{background:var(--_wh)!important;color:var(--secondary-foreground)!important}}& .flex.flex-row{min-width:0;max-width:100%}}\n& [data-testid=\"conversation-row-history\"]:not([data-ag-cs-bleed=\"1\"]){content-visibility:auto;contain-intrinsic-size:auto 44px;}\n& [data-testid=\"changed-files-card\"] [role=\"listitem\"]:not([data-ag-cs-bleed=\"1\"]){content-visibility:auto;contain-intrinsic-size:auto 32px}\n& [data-testid=\"worked-for-collapsible\"]+div{padding-left:2px!important;margin-left:0!important}\n& :is([data-testid=\"planner-response-text\"],[data-testid=\"agent-response\"],[data-testid=\"artifact-view\"]){\n& pre{background:0 0!important;border:0!important;box-shadow:none!important;padding:0;overflow:visible}\n& :is(pre:not([data-ag-cs-rich-pre=\"1\"]),pre>div:is(.border,.bg-muted)){border-radius:var(--ag-cs-r-md)!important;border:1px solid var(--ag-cs-border-1)!important;background:var(--_cw)!important;box-shadow:var(--_bs)!important}& pre:not([data-ag-cs-rich-pre=\"1\"]){padding:10px 12px!important;overflow-x:auto}& pre>div:is(.border,.bg-muted){overflow:visible}\n& :is(pre:not([data-ag-cs-rich-pre=\"1\"]),pre>div:is(.border,.bg-muted)>div:nth-child(2),.agy-md-table.md-table-frame){contain:layout style}\n& pre>div>:is([data-ag-cs-code-sticky=\"1\"],div.border-b:first-child){position:sticky;top:0;z-index:3;border-radius:calc(var(--ag-cs-r-md) - 1px) calc(var(--ag-cs-r-md) - 1px) 0 0;border-bottom:1px solid var(--ag-cs-border-1)!important;background:color-mix(in srgb,var(--card,#141418) 90%,var(--background,#0B0B0E))}\n& .agy-md-table.md-table-frame,& .md-table-host>.md-table-scroll{border-radius:var(--ag-cs-r-md)!important;border:1px solid var(--ag-cs-border-1)!important;background:color-mix(in srgb,var(--card,#141418) 65%,#0000);box-shadow:var(--_bs)!important}\n& table.md-table-el{border:0!important;border-radius:0!important;box-shadow:none!important}\n& table:not(.md-table-el){border-collapse:separate!important;border-spacing:0!important;border:1px solid var(--ag-cs-border-1)!important;border-radius:var(--ag-cs-r-md)!important;overflow:visible}\n& :is(th,td){font-variant-numeric:tabular-nums}\n& thead th{background:var(--ag-cs-tonal-3)!important;border-bottom:1px solid var(--ag-cs-border-2)!important;font-weight:500;color:var(--foreground)}\n& tbody tr+tr td{border-top:1px solid var(--ag-cs-border-1)}\n& tbody tr:hover td{background:var(--_tw)!important;transition:background-color .1s ease}\n& .task-list-item{& input[type=\"checkbox\"]{appearance:none;width:14px;height:14px;margin:0 6px 0 0;vertical-align:-2px;border-radius:4px;border:1.25px solid color-mix(in srgb,var(--foreground) 28%,#0000);background:var(--ag-cs-tonal-2);box-shadow:inset 0 1px 2px #00000038;position:relative;cursor:default;transition:var(--_t2);&:checked{background:color-mix(in srgb,var(--primary) 86%,#FFF);border-color:var(--primary);box-shadow:inset 0 1px 0 #FFFFFF52;&::after{content:\"\";position:absolute;left:3.8px;top:1.2px;width:3.5px;height:7px;border:solid var(--primary-foreground,#FFF);border-width:0 1.6px 1.6px 0;transform:rotate(42deg)}}}}\n& li.task-list-item.task-checked>.task-checked-content{opacity:.56!important;text-decoration:line-through;text-decoration-color:color-mix(in srgb,var(--muted-foreground) 60%,#0000)}\n& .context-scope-mention{display:inline;padding:0!important;border:0!important;background:0 0!important;box-shadow:none!important}\n& .md-divider-spacing hr{border:0!important;height:1px!important;background:linear-gradient(90deg,#0000,var(--ag-cs-border-2) 16%,var(--ag-cs-border-2) 84%,#0000)!important}\n& :is(blockquote,.markdown-alert){position:relative;margin:10px 0!important;border-radius:2px 0 0 2px!important;border:0!important;background:0 0!important;box-shadow:none!important;&::before{content:\"\";position:absolute;inset:2px auto 2px 0;width:1.5px;border-radius:999px;pointer-events:none}}\n& blockquote{padding:7px 16px 7px 15px!important;background-image:linear-gradient(90deg,color-mix(in srgb,var(--primary,#7AA2F7) 3.5%,#FFFFFF07) 0,#FFFFFF06 76%,transparent 98%)!important;color:var(--secondary-foreground);& code{background:#FFFFFF0B!important;border-color:#FFFFFF11!important}&::before{background:linear-gradient(color-mix(in srgb,var(--primary,#8AB4F8) 68%,#FFFFFF47),color-mix(in srgb,var(--primary,#669DF6) 42%,#A78BFA7A));box-shadow:0 0 4px color-mix(in srgb,var(--primary,#669DF6) 24%,#0000)}}\n& .markdown-alert{padding:8px 16px 8px 15px!important;background-image:linear-gradient(90deg,color-mix(in srgb,var(--_ma) 4.2%,#FFFFFF07),color-mix(in srgb,var(--_ma) 1.5%,#FFFFFF05) 76%,#0000 98%)!important;&::before{background:linear-gradient(color-mix(in srgb,var(--_ma) 68%,#FFFFFF3D),color-mix(in srgb,var(--_ma) 52%,#0000));box-shadow:0 0 4px color-mix(in srgb,var(--_ma) 24%,#0000)}&>.markdown-alert-title{color:var(--_ma)!important}}\n& a:not([data-testid=\"entity-pill\"]):not(.inline-pill):not([data-testid=\"resource-link\"]):not(.ag-prism-thought-file-pill){color:var(--link)!important;text-decoration:underline;text-decoration-color:color-mix(in srgb,var(--link) 55%,#0000);text-underline-offset:2px}\n}& .markdown-alert{--_ma:#60A5FA}& .markdown-alert-tip{--_ma:#4ADE80}& .markdown-alert-important{--_ma:#A78BFA}& .markdown-alert-warning{--_ma:#FBBF24}& .markdown-alert-caution{--_ma:#F87171}\n& :is(.ag-cs-code-fold-btn,.ag-cs-nav-fold-steps-btn){appearance:none;padding:0 7px;border-radius:999px;border:1px solid var(--ag-cs-border-1);background:var(--ag-cs-pill-bg);color:var(--secondary-foreground);font-weight:500;cursor:pointer;white-space:nowrap;transition:var(--_t2);&:hover{background:var(--ag-cs-hover-wash);border-color:var(--ag-prism-b38);color:var(--foreground)}}& .ag-cs-code-fold-btn{display:inline-flex;align-items:center;height:20px;font-family:var(--font-sans);font-size:11px;line-height:1;font-variant-numeric:tabular-nums}\n& pre>div[data-ag-cs-code-folded=\"1\"]>div:nth-child(2){max-height:156px!important;overflow:hidden!important;mask-image:linear-gradient(#000 56%,#0000)}\n& .md-math-display{padding:6px 4px;border-radius:var(--ag-cs-r-sm)}\n& :is([data-testid=\"entity-pill\"],.inline-pill){text-decoration:none!important;color:var(--foreground)!important;background:#FFFFFF0B!important;border:1px solid var(--_kb)!important;border-radius:6px!important;padding:1.5px 6px!important;max-width:100%!important;min-width:0!important;overflow:hidden!important;text-overflow:ellipsis!important;white-space:nowrap;vertical-align:middle;box-shadow:inset 0 1px 0 #FFFFFF0A!important;transition:var(--_t2)!important;&>:is(span,a,div){min-width:0;overflow:hidden;text-overflow:ellipsis}& :is(svg,img){flex-shrink:0}&:hover{background:#FFFFFF14!important;border-color:#FFFFFF21!important}}\n& :is([data-testid=\"attached-context-pill\"],[data-testid=\"input-attachment\"],[data-testid=\"user-message-document-chip\"]){border-radius:var(--ag-cs-r-sm)!important;background:var(--ag-cs-pill-bg)!important;border:1px solid var(--ag-cs-border-1)!important;box-shadow:var(--_sp)!important}\n& [data-testid=\"running-items-panel\"]{border-radius:var(--ag-cs-r-md)!important;background-color:var(--ag-cs-panel-bg)!important;background-image:var(--_sh)!important;border:1px solid var(--ag-cs-border-1)!important;box-shadow:var(--_bs)!important;font-variant-numeric:tabular-nums}\n& :is([data-testid=\"conversation-view\"],[data-testid=\"running-items-panel\"]) [data-ag-cs-bg-cmd-wrap=\"1\"]{background:var(--_cw)!important;border-bottom:1px solid var(--ag-cs-border-1)!important}\n& [data-testid=\"background-task-command\"]{font-family:var(--ag-cs-mono-stack)!important;font-size:12px!important;line-height:1.5!important;color:var(--foreground)!important}\n& [data-testid=\"bottom-terminal-panel\"]{background:var(--ag-cs-tonal-0)!important;border-top:1px solid var(--ag-cs-border-1)!important}\n& [data-testid=\"bottom-terminal-panel-resize-handle\"]{background:0 0;&:hover{background:color-mix(in srgb,var(--primary) 38%,#0000)!important}}\n& :is([data-testid=\"artifact-card\"],[data-testid=\"bubble-artifact-card\"],.artifact-card,[data-testid=\"cleared-step-notice\"]){border-radius:var(--ag-cs-r-lg)!important;background-color:var(--_k0)!important;border:1px solid var(--_kb)!important;box-shadow:var(--_ks2)!important;transition:var(--_t3),box-shadow .14s ease!important}\n& [data-testid=\"artifact-card\"]{border-radius:14px!important;padding:10px 12px!important;gap:6px!important}\n& [data-testid=\"bubble-artifact-card\"]{border-radius:16px!important}\n& :is([data-testid=\"artifact-card\"],[data-testid=\"bubble-artifact-card\"],.artifact-card):hover{background-color:var(--_kh,#FFFFFF06)!important;border-color:#FFFFFF16!important}\n& :is([data-testid=\"artifact-card\"],[data-testid=\"bubble-artifact-card\"]) button:not(.proceed-button){background:0 0!important;border-color:transparent!important;box-shadow:none!important;color:var(--muted-foreground)!important;border-radius:8px!important;height:27px!important;transition:var(--_t1)!important;&:hover{background:#FFFFFF0E!important;color:var(--foreground)!important}}\n& [data-testid=\"artifact-card-header\"]{height:auto!important;background:0 0!important;border:0!important;box-shadow:none!important}\n& [data-testid=\"artifact-card-header\"]>:first-child,& [data-testid=\"artifact-card-header\"]>:first-child :is(a,button,span,div){background:0 0!important;border-color:transparent!important;box-shadow:none!important;padding-inline:0!important;border-radius:0!important;height:auto!important;font-weight:500!important;color:var(--foreground)!important;font-size:13.5px!important}\n& [data-testid=\"artifact-card-header\"]>span.line-clamp-3{font-size:13px!important;line-height:1.52!important;color:var(--muted-foreground)!important}\n& [data-testid=\"artifact-card\"]>div.mt-1{position:relative!important;width:100%!important;margin-top:4px!important;padding-top:8px!important;&::before{content:\"\";position:absolute;inset:0 2px auto;height:1px;background:linear-gradient(90deg,transparent,var(--_kd) 12%,var(--_kd) 88%,transparent);pointer-events:none}}\n& [data-testid=\"artifact-editor-header\"]{border-bottom:1px solid var(--ag-cs-border-1)!important;background:var(--ag-cs-tonal-3)!important}\n& [data-ag-cs-overview-shell=\"1\"]{height:auto!important;bottom:auto!important;align-self:flex-start!important;max-height:calc(100% - 54px)!important;isolation:isolate;contain:layout style;transform-origin:top right!important;transition:opacity .22s var(--ag-ease-out),transform .22s var(--ag-ease-out),border-color .26s ease,box-shadow .26s ease!important;&:is([data-starting-style],[data-ending-style]){opacity:0!important;transform:translate3d(0,-6px,0) scale(.965)!important}&[data-ag-overview-running=\"1\"]{border-color:#7EC4FF38!important;box-shadow:inset 0 1px 0 #A4DCFF57,inset 0 2px 10px -4px #48AEFF38,0 22px 48px -14px #000000B8!important;&::before{background-image:radial-gradient(114% 76px at 50% 0,#38B0FF26 0,#9168EC15 48%,#0000 80%),linear-gradient(#C4E2FF0B,#0000 38%)!important}}}\n& [data-ag-cs-overview-shell=\"1\"][data-ag-overview-running=\"1\"]::after,& [data-testid=\"step-plan\"][data-ag-sp-running=\"1\"]::after{content:\"\";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:1;contain:paint;transform:translateZ(0);will-change:opacity;background:radial-gradient(96% 64px at 50% 0,#5CCCFF24,#A78BFA13 50%,#0000 82%);animation:ag-ov-br 4s ease-in-out infinite}\n& [data-ag-cs-prism-mirror=\"1\"]>.ag-cs-prism-rim-cv,& [data-testid=\"step-plan\"]>.ag-cs-prism-rim-cv,& .ag-cs-home-panel>.ag-cs-prism-rim-cv{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;box-sizing:border-box!important;border-radius:inherit!important;pointer-events:none!important;z-index:20!important;contain:strict;transform:translateZ(0);opacity:calc(var(--ag-prism-strength) * var(--_lm));transition:opacity .22s ease}\n& [data-ag-cs-prism-mirror=\"1\"]:not([data-ag-cs-prism-cv=\"1\"]):not(.agy-overlay):not([data-testid=\"permissions-menu\"]):not([data-ag-cs-overview-shell=\"1\"]):not(.animate-overview-panel)::before{content:\"\";position:absolute;inset:0;border-radius:inherit;padding:1px;pointer-events:none;z-index:7;opacity:calc(var(--ag-prism-strength) * var(--_lm));background:radial-gradient(220px circle at var(--ag-px,-9999px) var(--ag-py,-9999px),#FFFFFFEB,#E2ECFA7A 28%,#B0C2DE24 60%,#0000);mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}\n& [data-testid=\"overview-panel\"]{flex:0 1 auto!important;height:auto!important;contain:layout style;padding:3px 2px 4px!important;background:0 0!important;border:0!important;box-shadow:none!important;&>div:first-child{padding:4px 5px 3px!important}& .divide-y{flex:0 1 auto!important;height:auto!important}& .divide-y>div:not([hidden])~div:not([hidden]){position:relative;border-top:0!important;margin-top:2px!important;padding-top:5px!important;&::before{content:\"\";position:absolute;left:10px;right:10px;top:0;height:1px;background:linear-gradient(90deg,#0000,#D6E2FF13 14%,#D6E2FF13 86%,#0000);pointer-events:none}}& .p-1>button{position:relative;min-height:30px!important;padding:4px 8px!important;border-radius:8px!important;gap:6px!important;transition:var(--_t4)!important;&:hover{background:#BAD2FF0F!important;box-shadow:inset 0 1px 0 #EEF5FF0D!important}&[data-ag-sub-sec-running=\"1\"]{background-image:radial-gradient(80px 140% at 14px 50%,#4C98FF11,#0000)!important;&>span:first-child{color:var(--foreground)!important;opacity:.92!important}&>span.rounded-full{opacity:.88!important;text-shadow:0 0 4px #FFFFFF29}}&>span.rounded-full{border-radius:0!important;opacity:.76!important}&:hover>span.rounded-full{color:var(--foreground)!important;opacity:.96!important}&>svg{width:13px!important;height:13px!important;opacity:.42!important;flex-shrink:0}&:hover>svg{opacity:.82!important}}}\n& [data-testid=\"overview-panel\"] [data-ag-ov-sec-anim=\"open\"]{animation:ag-cs-diff-unfold .155s var(--ag-ease-out) both;transform-origin:50% 0}\n& [data-testid=\"overview-panel\"] [data-ag-ov-sec-anim=\"closing\"]{animation:ag-cs-diff-fold .125s cubic-bezier(.32,0,.67,0) forwards;transform-origin:50% 0;pointer-events:none}\n& :is([data-testid^=\"overview-panel-row-\"],[data-testid=\"subagent-node\"],[data-testid=\"artifact-row\"]){contain:layout style;border-radius:8px!important;padding-inline:9px!important;gap:8px!important;font-variant-numeric:tabular-nums!important;transition:var(--_t4),box-shadow .13s ease!important;&>svg:first-child{opacity:.68;transition:opacity .13s ease}&:hover{background:#BAD2FF11!important;box-shadow:inset 0 1px 0 #EEF5FF0E!important;&>svg:first-child{opacity:.96}}}& :is([data-testid=\"overview-panel\"] .p-1>button>span.rounded-full,:is([data-testid^=\"overview-panel-row-\"],[data-testid=\"subagent-node\"],[data-testid=\"artifact-row\"]) .rounded-full:not([data-agent-state-dot]):not([data-testid=\"status-loading-spinner\"])){margin-left:auto!important;background:0 0!important;border:0!important;box-shadow:none!important;padding:0 2px!important;min-width:0!important;height:auto!important;font-family:var(--ag-cs-mono-stack)!important;font-size:11.5px!important;font-weight:500!important;font-variant-numeric:tabular-nums!important;color:var(--muted-foreground)!important}\n& :is([data-testid=\"subagent-node\"],[data-testid=\"running-row\"],[data-testid=\"background-task-row\"])[data-ag-sub-running=\"1\"]{position:relative!important;contain:layout style;color:var(--foreground)!important;background-image:radial-gradient(92px 150% at 18px 50%,#4898FF1B,#9B72CB0D 48%,#0000),linear-gradient(90deg,#4285F40C,#9B72CB05 56%,#0000)!important;box-shadow:inset 0 1px 0 #C4E0FF0E!important;& [data-testid=\"status-loading-spinner\"]{box-shadow:0 0 6px #428EFF42,0 0 12px -2px #9B72CB2E!important}&::before{content:\"\";position:absolute;left:2px;top:6px;bottom:6px;width:1.5px;border-radius:999px;contain:paint;transform:translateZ(0);will-change:opacity;background:linear-gradient(#0000,#5CC6FC9E 30%,#A78BFA8F 70%,#0000);box-shadow:none;animation:ag-cs-pulse 2.8s ease-in-out infinite;pointer-events:none}}\n& [data-testid=\"conversation-navigator\"]{pointer-events:auto !important;}\n& :is([data-testid=\"conversation-navigator-turn\"],[data-testid=\"conversation-navigator-group\"])>span{border-radius:999px!important;background:var(--_nd)!important;opacity:.58;transition:background-color .15s ease,box-shadow .15s ease,opacity .15s ease,transform .15s var(--ag-ease-spring)!important}\n& [data-testid=\"conversation-navigator-group\"]>span{width:4.5px!important;opacity:.68}\n& :is([data-testid=\"conversation-navigator-turn\"],[data-testid=\"conversation-navigator-group\"]):is(:hover,[aria-current=\"true\"],[data-active=\"true\"],[data-selected=\"true\"],[data-state=\"active\"])>span,& :is([data-testid=\"conversation-navigator-turn\"],[data-testid=\"conversation-navigator-group\"])>span:is([data-active=\"true\"],.bg-primary,.bg-foreground){background:var(--_na)!important;opacity:1!important;box-shadow:var(--_ng)!important}\n& .ag-cs-nav-outline-trigger{appearance:none;position:absolute;top:10px;left:4px;z-index:20;width:20px;height:20px;padding:0;display:flex;align-items:center;justify-content:center;border-radius:6px;border:1px solid var(--ag-cs-border-1);background:var(--ag-cs-pill-bg);color:var(--muted-foreground);font-size:11px;line-height:1;pointer-events:auto;cursor:pointer;opacity:.76;transition:var(--_t2),opacity .12s;&:hover{opacity:1;background:var(--ag-cs-hover-wash);color:var(--foreground);border-color:var(--ag-cs-border-2)}}\n& .ag-cs-nav-outline-popover{position:absolute;left:30px;top:10px;z-index:35;width:268px;max-height:min(368px,calc(100% - 28px));display:flex;flex-direction:column;gap:6px;padding:8px;box-sizing:border-box;border-radius:var(--ag-cs-r-lg);background-color:var(--ag-cs-popover-bg,var(--ag-cs-panel-bg));background-image:var(--_sh);backdrop-filter:blur(16px) saturate(135%);border:1px solid var(--ag-cs-border-2);box-shadow:var(--ag-cs-surface-sh);pointer-events:auto;user-select:none;font-family:var(--font-sans)}\n& .ag-cs-nav-outline-popover::before{content:\"\";position:absolute;left:-6px;top:0;bottom:0;width:8px;background:0 0}\n& :is([data-ag-cs-caret-host=\"1\"],[data-ag-cs-crab-anchor=\"composer\"]){position:relative!important}\n& [data-ag-cs-crab-anchor=\"queued\"]{position:relative !important;overflow:visible !important;}\n& [contenteditable=\"true\"][data-ag-cs-smooth-caret=\"1\"]{caret-color:#0000!important}\n& :is(.ag-cs-home-ws-select,.ag-cs-thought-select){color-scheme:inherit;& :is(option,optgroup){background-color:color-mix(in srgb,var(--background,#141418) 68%,var(--card,#141418));color:var(--foreground,#F2F2F5)}}\n&[data-ag-cs-home=\"studio\"] .agy-home{\n&>div:not(.ag-cs-ripple-host)>div:first-child{justify-content:flex-start!important;padding-block:68px 16px!important;gap:10px!important}\n&>div:not(.ag-cs-ripple-host)>div:first-child>div[style*=\"flex-basis\"]{display:none!important}\n&>div:not(.ag-cs-ripple-host)>div:first-child>div.mt-auto{width:100%!important;max-width:var(--_cm)!important;margin-inline:auto!important}\n& [data-testid=\"home-greeting\"]{width:100%!important;max-width:var(--_cm)!important;flex-direction:row!important;align-items:center!important;justify-content:flex-start!important;gap:10px!important;margin:0 auto!important;padding:4px 0 0!important}\n& [data-testid=\"home-greeting\"] .home-greeting-mark{display:block!important;width:22px!important;height:22px!important;min-width:22px!important;min-height:22px!important;opacity:1!important;mask-image:none!important;flex-shrink:0!important;transition:color .15s ease!important}\n& [data-testid=\"home-greeting\"] .home-greeting-title{margin-top:0!important;font-family:'Newsreader','Noto Serif SC',var(--font-sans)!important;font-size:21px!important;line-height:28px!important;font-weight:450!important;letter-spacing:-.016em!important;text-align:left!important;color:var(--foreground)!important}\n}\n&[data-ag-cs-home=\"studio\"][data-ag-cs-has-crab=\"1\"] .agy-home>div:not(.ag-cs-ripple-host)>div:first-child{padding-bottom:72px !important;}\n&[data-ag-cs-home=\"classic\"] .agy-home [data-testid=\"home-greeting\"] .home-greeting-mark{width:44px!important;height:44px!important;opacity:.92!important;mask-image:none!important}\n&[data-ag-cs-logo-ink=\"accent\"] :is(.agy-home [data-testid=\"home-greeting\"] .home-greeting-mark,[data-testid=\"app-icon-new-conversation-button\"]){color:var(--ag-cs-accent)!important;opacity:.95!important}\n&[data-ag-cs-logo-ink=\"foreground\"] :is(.agy-home [data-testid=\"home-greeting\"] .home-greeting-mark,[data-testid=\"app-icon-new-conversation-button\"]){color:var(--foreground)!important;opacity:.9!important}\n}\n.ag-cs-ripple-host{position:absolute;inset:0;z-index:0;overflow:hidden;pointer-events:none}\n.ag-cs-ripple-host[data-ripple-mode=\"conv\"]{z-index:-1}\n.ag-cs-brand-glow{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;z-index:0}\n.ag-cs-ripple-canvas{position:relative;display:block;pointer-events:none;z-index:1}\n.ag-cs-conv-aura-host{position:absolute;inset:auto 0 0;height:32%;z-index:0;overflow:hidden;pointer-events:none}\n.ag-cs-conv-glow{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}\n.ag-cs-nav-outline-popover[hidden]{display:none!important}\n.ag-cs-nav-outline-head{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:0 2px}\n.ag-cs-nav-outline-title{font-size:11.5px;font-weight:600;color:var(--secondary-foreground);font-variant-numeric:tabular-nums;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.ag-cs-nav-fold-steps-btn{height:21px;font-size:10.5px}\n.ag-cs-nav-outline-search{box-sizing:border-box;width:100%;height:26px;padding:0 8px;border-radius:var(--ag-cs-r-sm);border:1px solid var(--ag-cs-border-1);background:color-mix(in srgb,var(--background) 62%,var(--card));color:var(--foreground);font-size:11.5px;outline:0!important;transition:border-color .12s ease;&::placeholder{color:var(--placeholder)}&:focus{border-color:color-mix(in srgb,var(--primary) 52%,var(--ag-cs-border-2))}}\n.ag-cs-nav-outline-list{display:flex;flex-direction:column;gap:2px;overflow:hidden auto;min-height:0;max-height:276px}\n:is(.ag-cs-nav-outline-item,.ag-cs-nav-outline-chapter){appearance:none;width:100%;box-sizing:border-box;display:flex;align-items:center;gap:6px;padding:5px 6px;border:0;border-radius:var(--ag-cs-r-sm);background:0 0;color:var(--secondary-foreground);font-size:11.5px;line-height:16px;text-align:left;cursor:pointer;transition:var(--_t1);&:hover{background:var(--ag-cs-hover-wash);color:var(--foreground)}}\n.ag-cs-nav-outline-item[data-active=\"1\"]{background:var(--_ss);color:var(--foreground);font-weight:500}\n.ag-cs-nav-outline-num{flex:none;font-family:var(--ag-cs-mono-stack);font-size:10.5px;color:var(--muted-foreground);font-variant-numeric:tabular-nums}\n.ag-cs-nav-outline-item[data-active=\"1\"] .ag-cs-nav-outline-num{color:var(--primary)}\n.ag-cs-nav-outline-badge{flex:none;padding:0 5px;border-radius:999px;font-size:10px;line-height:15px;background:var(--ag-cs-pill-bg);border:1px solid var(--ag-cs-border-1);color:var(--muted-foreground)}\n.ag-cs-nav-outline-text{flex:auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.ag-cs-nav-outline-empty{padding:10px 4px;font-size:11.5px;color:var(--muted-foreground);text-align:center}\n.ag-cs-home-panel-seat{width:100%;max-width:var(--_cm);margin:0 auto;display:flex;flex-direction:column;align-items:flex-start;flex:0 1 auto;min-height:0}\n.ag-cs-home-panel{position:relative;isolation:isolate;contain:layout style;display:flex;flex-direction:column;box-sizing:border-box;width:520px;max-width:100%;margin-right:auto;border-radius:13px;border:1px solid var(--ag-cs-menu-bd);background-color:var(--ag-cs-menu-bg,var(--ag-cs-panel-bg,#0E1016F0));background-image:radial-gradient(108% 52px at 50% 0,#A8C8FF0C,#0000 74%),var(--ag-cs-menu-sheen);backdrop-filter:none;box-shadow:inset 0 1px 0 #EBF3FF24,inset 0 0 0 1px #FFFFFF05,0 20px 46px -14px #000000B3,0 2px 8px -2px #00000066;overflow:hidden;user-select:none;font-family:var(--font-sans)}\nhtml[data-ag-cs-style][data-ag-cs-accent=\"mono\"] :is(.ag-cs-settings-brand-svg,.ag-cs-settings-brand-mark svg){filter:grayscale(1);}\n.ag-cs-home-panel-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;row-gap:8px}\n.ag-cs-home-head-left,.ag-cs-home-head-right{display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap}\n.ag-cs-home-tab,.ag-cs-home-range,.ag-cs-home-models-more{appearance:none;margin:0;border:1px solid #0000;background:0 0;color:var(--muted-foreground);font-family:inherit;font-size:12px;line-height:18px;cursor:pointer;transition:var(--_t2),box-shadow .12s ease}\n.ag-cs-home-tab,.ag-cs-home-range{padding:2px 9px;border-radius:999px;white-space:nowrap}\n:is(.ag-cs-home-tab,.ag-cs-home-range):hover:not([data-active]){background:var(--ag-cs-hover-wash);color:var(--foreground)}\n:is(.ag-cs-home-tab,.ag-cs-home-range)[data-active]{background:var(--_k2);border-color:var(--_td);box-shadow:var(--_ks2);color:var(--foreground);font-weight:600}\n.ag-cs-home-stat{display:flex;flex-direction:column;gap:3px;box-sizing:border-box;min-width:0;padding:9px 11px;border-radius:var(--ag-cs-r-md);background:var(--_tb);border:1px solid var(--_kb);box-shadow:var(--_sp);transition:var(--_t3),box-shadow .14s ease;&:hover{border-color:var(--ag-cs-border-2);background:color-mix(in srgb,var(--foreground) 4.8%,var(--card));box-shadow:var(--_sp),0 2px 8px -4px #0000003D}}\n.ag-cs-home-stat-value{color:var(--foreground);font-family:var(--ag-cs-mono-stack);font-size:14.5px;font-weight:600;line-height:20px;letter-spacing:-.025em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}\n.ag-cs-home-stat[data-stat=\"model\"] .ag-cs-home-stat-value{font-family:var(--font-sans);font-size:12.5px;font-weight:500;letter-spacing:-.005em}\n.ag-cs-home-heat{display:grid;grid-auto-flow:column;grid-template-rows:repeat(7,1fr);grid-auto-columns:1fr;gap:3px;align-content:start;position:relative;contain:layout style}\n.ag-cs-home-heat-cell{position:relative;aspect-ratio:1;border-radius:2px;background:var(--_he);transition:background-color .2s ease}\n.ag-cs-home-heat-cell[data-level=\"1\"]{background:color-mix(in srgb,var(--_di) 22%,var(--_he))}\n.ag-cs-home-heat-cell[data-level=\"2\"]{background:color-mix(in srgb,var(--_di) 42%,var(--_he))}\n.ag-cs-home-heat-cell[data-level=\"3\"]{background:color-mix(in srgb,var(--_di) 64%,var(--_he))}\n.ag-cs-home-heat-cell[data-level=\"4\"]{background:color-mix(in srgb,var(--_h1) 34%,color-mix(in srgb,var(--_di) 86%,var(--_he)))}\n.ag-cs-home-heat-cell[data-level=\"5\"]{background:color-mix(in srgb,var(--_h2) 38%,var(--_di))}\n.ag-cs-home-heat-hint{position:absolute;inset:0 auto auto 0;z-index:4;pointer-events:none;padding:3px 8px;border-radius:999px;border:1px solid var(--ag-cs-border-1);background:var(--_tg);color:var(--_tc);font-size:11.5px;font-weight:500;line-height:16px;white-space:nowrap;font-variant-numeric:tabular-nums;box-shadow:0 4px 12px #00000047;opacity:0;transition:opacity .1s ease}\n.ag-cs-home-heat-hint[data-shown=\"true\"]{opacity:1;will-change:transform,opacity}\n@supports (anchor-name:--a){.ag-cs-home-heat-hint[data-ag-anchor=\"1\"]{position:fixed;inset:auto;margin:0;transform:none;position-anchor:--ag-heat-cell;bottom:anchor(top);left:anchor(center);translate:-50% -6px;position-try-fallbacks:flip-block,flip-inline}}\n.ag-cs-home-stat[data-skeleton] .ag-cs-home-stat-value{display:block;width:44px;height:14px;margin:2px 0;border-radius:2px;background:var(--ag-cs-hover-wash);animation:ag-cs-pulse 1.5s ease-in-out infinite}\n.ag-cs-home-heat[data-skeleton]{animation:ag-cs-pulse 1.5s ease-in-out infinite}\n@keyframes ag-cs-pulse{0%,to{opacity:1}50%{opacity:.45}}\n.ag-cs-home-chart{--_ax:36px;display:flex;flex-direction:column;gap:6px;contain:layout style}\n.ag-cs-home-chart-svg{position:absolute;inset:0;z-index:3;width:100%;height:100%;pointer-events:none;overflow:visible;color:var(--ag-cs-accent)}\n.ag-cs-home-chart-grid{stroke:var(--_kd);stroke-width:1;stroke-dasharray:2 4}\n.ag-cs-home-chart-line{stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}\n.ag-cs-home-chart-peak{position:absolute;z-index:4;width:7px;height:7px;margin:0 0 -3.5px -3.5px;border-radius:999px;background:var(--ag-cs-accent);box-shadow:0 0 0 2px var(--ag-cs-panel-bg),0 0 0 3.5px color-mix(in srgb,var(--ag-cs-accent) 34%,#0000);pointer-events:none}\n.ag-cs-home-chart-seg{display:block;width:100%}\n:is(.ag-cs-home-chart-seg,.ag-cs-home-model-swatch){&[data-color=\"0\"]{background:var(--_d0)}&[data-color=\"1\"]{background:var(--_d1)}&[data-color=\"2\"]{background:var(--_d2)}&[data-color=\"3\"]{background:var(--_d3)}&[data-color=\"4\"]{background:var(--_d4)}&[data-color=\"5\"]{background:var(--_d5)}&[data-color=\"6\"]{background:var(--_d6)}&[data-color=\"7\"]{background:var(--_d7)}&[data-color=\"8\"]{background:var(--_d8)}&[data-color=\"9\"]{background:var(--_d9)}}\n.ag-cs-home-models{display:flex;flex-direction:column;gap:0}\n.ag-cs-home-model{position:relative;display:flex;align-items:center;gap:8px;min-width:0;padding:5px 4px;border-radius:var(--ag-cs-r-sm);transition:background-color .12s ease;&:hover{background:var(--ag-cs-hover-wash)}&+.ag-cs-home-model::before{content:\"\";position:absolute;left:4px;right:4px;top:0;height:1px;background:linear-gradient(90deg,#0000,var(--_kd) 10%,var(--_kd) 90%,#0000);pointer-events:none}}\n.ag-cs-home-model-swatch{flex:none;width:8px;height:8px;border-radius:2px}\n.ag-cs-home-models-empty{padding:18px 0;color:var(--muted-foreground);font-size:12px;text-align:center}\n.ag-cs-home-scope-badge,.ag-cs-home-stat-sub{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.ag-cs-home-scope-badge,.ag-cs-quota-pace,.ag-cs-quota-bar,.ag-cs-qbar-solid{border-radius:999px}\n.ag-cs-home-ws-select,.ag-cs-quota-refresh,.ag-cs-quota-card{border:1px solid var(--_kb);background:var(--_tb);box-shadow:var(--_sp)}\n.ag-cs-home-ws-select,.ag-cs-quota-refresh{border-radius:var(--ag-cs-r-sm);cursor:pointer;color:var(--foreground);font-size:11px;transition:var(--_t2);&:hover{border-color:var(--ag-cs-border-2);background:var(--ag-cs-hover-wash)}}\n.ag-cs-home-ws-select{height:24px;max-width:156px;padding:0 20px 0 8px;color-scheme:inherit;font-weight:500;outline:0;text-overflow:ellipsis}\n.ag-cs-home-scope-badge{display:inline-flex;align-items:center;height:20px;max-width:168px;padding:0 7px;font-size:10.5px;font-weight:600;color:var(--ag-cs-accent);border:1px solid color-mix(in srgb,currentColor 26%,var(--_kb));background:color-mix(in srgb,currentColor 9%,#0000)}\n.ag-cs-home-stat-sub,.ag-cs-quota-foot{font-size:10px;color:var(--muted-foreground);opacity:.82;font-variant-numeric:tabular-nums}\n.ag-cs-home-stat-sub{display:block;margin-top:2px;line-height:1.25}\n.ag-cs-quota-wrap,.ag-cs-quota-card,.ag-cs-quota-win{display:flex;flex-direction:column}\n.ag-cs-quota-refresh{height:23px;padding:0 9px}\n.ag-cs-quota-card{padding:11px 12px;border-radius:var(--ag-cs-r-md);gap:8px;font-variant-numeric:tabular-nums;transition:border-color .14s ease;&:hover{border-color:var(--ag-cs-border-2)}}\n[data-ag-cs-prism-box=\"1\"]{--ag-px:-9999px;--ag-py:-9999px}\nhtml[data-ag-cs-style][data-ag-cs-composer=\"on\"]{\n& [data-testid=\"agent-input-box\"]{background:0 0!important;border:0!important;outline:0!important;box-shadow:none!important;&:is(:focus,:focus-within,:focus-visible){border:0!important;outline:0!important;box-shadow:none!important}}\n& #antigravity\\.agentSidePanelInputBox{\nbackground:0 0!important;border:0!important;outline:0!important;box-shadow:none!important;padding:0!important;border-radius:0!important;overflow:visible!important;&:is(:focus,:focus-within,:focus-visible){border:0!important;outline:0!important;box-shadow:none!important}\n& [data-testid=\"holiday-snow-overlay\"]{top:var(--ag-cs-snow-top,0px)!important;&>canvas{contain:strict;transform:translateY(4px) translateZ(0)!important}& [data-testid=\"holiday-snow-ridge-hit\"]{transform:translateY(4px)!important}& [data-testid=\"holiday-frost-dismiss-button\"]{top:-30px!important;left:8px!important;right:auto!important;border-color:var(--ag-cs-border-1)!important;background:var(--ag-cs-pill-bg)!important;backdrop-filter:blur(10px)!important}}&[data-ag-cs-snow-off=\"1\"] [data-testid=\"holiday-snow-overlay\"] [data-testid=\"holiday-frost-dismiss-button\"]{top:-72px!important}\n& [data-testid=\"input-box-bottom-toolbar\"]{padding:0 0 12px!important;gap:8px!important;justify-content:flex-start!important;& .ml-auto{margin-left:0!important}&>div>div>div{gap:8px!important}& button{box-sizing:border-box!important;height:28px!important;padding:0 11px!important;font-size:12.5px!important;font-weight:450!important;gap:6px!important;transition:var(--_t3),var(--_ts)!important;&:active{transform:scale(.96)!important}}}\n}\n& .surface-composer-card{\nposition:relative!important;z-index:auto!important;contain:style;display:flex!important;flex-direction:column!important;gap:6px!important;padding:10px 8px 7px!important;border-radius:var(--ag-cs-r-lg)!important;background-color:var(--_cg)!important;background-image:var(--_sh)!important;backdrop-filter:none !important;border:1px solid var(--border,var(--ag-cs-border-2))!important;box-shadow:var(--_sp),var(--_cx)!important;overflow:visible!important;transition:border-color .18s ease,box-shadow .18s ease!important;\n&>[data-testid=\"holiday-frost-overlay\"]{z-index:0!important;border-radius:inherit!important;overflow:hidden!important;opacity:1!important;filter:brightness(1.22) contrast(1.14);contain:layout style;transform:translateZ(0)}\n&:focus-within{border-color:var(--ag-prism-b38) !important;box-shadow:inset 0 1px 0 var(--_fs),var(--_cx)!important}\n&>div.relative.w-full{position:relative!important;background:0 0!important;backdrop-filter:none!important;border:0!important;padding:2px 0!important;box-sizing:border-box!important;box-shadow:none!important;& :is([data-lexical-editor=\"true\"],p.pointer-events-none){padding-inline:6px!important}& p.pointer-events-none{inset-inline:0!important}}\n& p[data-ag-cs-placeholder]{font-size:0!important;line-height:0!important;color:transparent!important;text-shadow:none!important;opacity:1!important}\n& p[data-ag-cs-placeholder]::before{display:block;font-size:14px;line-height:24px;content:attr(data-ag-cs-placeholder);color:var(--placeholder);font-family:var(--font-sans)}\n& [data-lexical-editor=\"true\"]{min-height:40px!important;font-size:14px!important;line-height:22px!important;transition:none!important}\n& :is([data-testid=\"send-button\"],[data-testid=\"input-cancel-button\"]){position:relative!important;inset:auto!important;width:28px!important;height:28px!important;min-width:28px!important;padding:0!important;border-radius:999px!important;border:0!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;flex-shrink:0!important;cursor:pointer!important;transition:transform .14s var(--ag-ease-spring),background-color .16s ease,box-shadow .16s ease,opacity .12s ease!important}\n& [data-testid=\"send-button\"]:not(:disabled){background-color:var(--_g0)!important;background-image:linear-gradient(var(--_g2),#0000 58%)!important;box-shadow:var(--_g3)!important;color:var(--_g1)!important}\n& [data-testid=\"send-button\"] svg{display:none!important}\n& [data-testid=\"send-button\"]::after{content:\"\"!important;display:block!important;position:static!important;width:15px!important;height:15px!important;flex-shrink:0!important;border:0!important;border-radius:0!important;background:currentColor!important;mask:url(\"data:image/svg+xml,%3Csvg xmlns='http:/" + "/www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.25' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 19V5.5M6 11.5l6-6 6 6'/%3E%3C/svg%3E\") center/contain no-repeat!important;pointer-events:none!important}\n& [data-testid=\"send-button\"]:disabled{background:var(--_g4)!important;color:var(--_g5)!important;box-shadow:none!important;opacity:1!important;cursor:default!important}\n& [data-testid=\"input-cancel-button\"]{overflow:hidden!important;background-color:var(--_x0)!important;background-image:none!important;box-shadow:var(--_ks)!important;&::before{content:\"\";position:absolute;inset:-38%;background:var(--_x4);will-change:transform;animation:ag-cs-orbit-spin 1.9s linear infinite;pointer-events:none}&::after{content:\"\";position:absolute;inset:2px;border-radius:999px;background:var(--_kc);z-index:1;pointer-events:none}&>:is(div,span){position:relative!important;z-index:2!important;width:8.5px!important;height:8.5px!important;border-radius:2.2px!important;background-color:var(--_x1)!important;box-shadow:var(--_x3)!important;transition:transform .14s var(--ag-ease-spring),background-color .14s ease,box-shadow .14s ease!important}&:hover>:is(div,span){transform:scale(1.08);background-color:var(--_x2)!important}}\n& :is([data-testid=\"send-button\"]:not(:disabled),[data-testid=\"input-cancel-button\"]){&:hover{transform:translateY(-1px)}&:active{transform:scale(.92)!important}}\n}\n& .agy-floating-composer-pill{border-radius:22px!important;&[data-has-status=\"true\"]{border-radius:18px!important}&>.surface-composer-card{flex-direction:row!important;align-items:center!important;gap:8px!important;padding:0 14px!important;border-radius:21px!important;box-shadow:var(--_sp)!important;&.pr-1\\.5{padding-right:6px!important}}&[data-has-status=\"true\"]>.surface-composer-card{border-radius:17px!important}}\n& :is([data-ag-cs-prism-box=\"1\"]:not([data-ag-cs-prism-mirror=\"1\"],[data-ag-cs-prism-reflect=\"bottom\"],[data-ag-cs-prism-reflect=\"top\"]),[data-ag-cs-prism-box=\"1\"]:not([data-ag-cs-prism-mirror=\"1\"],[data-ag-cs-prism-reflect=\"bottom\"],[data-ag-cs-prism-reflect=\"top\"]) .surface-composer-card):not([data-ag-cs-prism-cv=\"1\"])::before{content:\"\";position:absolute;inset:-1px;border-radius:inherit;padding:1px;pointer-events:none;z-index:7;opacity:calc(var(--ag-prism-strength) * var(--_lm));background:radial-gradient(240px circle at var(--ag-px,-9999px) var(--ag-py,-9999px),var(--_ps));mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);transition:opacity .22s ease}\n& [data-ag-cs-prism-reflect]:not([data-ag-cs-prism-cv=\"1\"])::before{content:\"\";position:absolute;inset:-1px;border-radius:inherit;padding:1px;pointer-events:none;z-index:7;opacity:calc(var(--ag-prism-strength) * var(--_lm) * .45);mask-clip:border-box,content-box,border-box;mask-composite:intersect,exclude;transition:opacity .22s ease}& [data-ag-cs-prism-reflect=\"bottom\"]:not([data-ag-cs-prism-cv=\"1\"])::before{clip-path:inset(52% 0 0 0);background:radial-gradient(240px circle at var(--ag-px,-9999px) calc(100% + 16px),var(--_ps));mask-image:linear-gradient(0deg,#000,#000000AD 22%,#0000 48%),linear-gradient(#000 0 0),linear-gradient(#000 0 0)}\n& [data-ag-cs-prism-reflect=\"top\"]:not([data-ag-cs-prism-cv=\"1\"])::before{clip-path:inset(0 0 52% 0);background:radial-gradient(240px circle at var(--ag-px,-9999px) -16px,var(--_ps));mask-image:linear-gradient(180deg,#000,#000000AD 22%,#0000 48%),linear-gradient(#000 0 0),linear-gradient(#000 0 0)}\n& .agy-composer-footer{\nmin-height:30px!important;height:auto!important;padding:0 2px!important;gap:6px!important;background:0 0!important;display:flex!important;align-items:center!important;justify-content:space-between!important;flex-wrap:nowrap!important;transition:opacity .17s ease-out,transform .22s var(--ag-ease-out)!important;\n&>div:nth-child(1){display:inline-flex!important;align-items:center!important;gap:6px!important;flex:auto!important;min-width:0!important;overflow:hidden!important;transition:opacity .17s ease-out,transform .22s var(--ag-ease-out)!important}\n&>div:nth-child(1)>div.flex,&>div:nth-child(1)>div.flex>div.flex{display:inline-flex!important;align-items:center!important;gap:6px!important;flex:0 1 auto !important;min-width:0!important;max-width:100%!important}\n&>div:not(:first-child):not(#ag-prism-pulse-bar):not([data-ag-prism-pulse-bar]):not(#ag-pulse-status-bar):not(#ag-usage-monitor-capsule):not(#ag-usage-monitor-portal){display:inline-flex!important;align-items:center!important;gap:6px!important;flex:0 0 auto!important}\n& [data-testid=\"model-selector-trigger\"]{height:28px!important;min-height:28px!important;padding:0 10px 0 8px!important;flex:0 1 auto !important;max-width:100%!important;min-width:28px!important;overflow:hidden!important;border-radius:999px!important;border:1px solid var(--_pd)!important;background:var(--ag-cs-pill-bg)!important;box-shadow:var(--_sp)!important;color:var(--secondary-foreground)!important;font-size:12.5px!important;font-weight:500!important;display:flex!important;align-items:center!important;gap:6px!important;white-space:nowrap!important;transition:background-color .14s var(--ag-ease-standard),border-color .14s ease,color .14s ease,opacity .17s ease-out,var(--_ts)!important;&>svg,&>[data-testid=\"model-selector-icon\"]{flex-shrink:0!important}&:not(:disabled,[aria-disabled=\"true\"],[data-disabled=\"\"],[data-disabled=\"true\"]):hover{background:var(--ag-cs-hover-wash)!important;border-color:var(--ag-cs-border-2)!important;color:var(--foreground)!important}&[aria-expanded=\"true\"]{background:var(--_aw)!important;border-color:var(--ag-cs-border-2)!important;color:var(--foreground)!important}&:active{transform:scale(.95)!important}}\n& [data-testid=\"permissions-selector-trigger\"]{height:28px!important;min-height:28px!important;padding:0 9px!important;border-radius:8px!important;border:1px solid #0000!important;background:0 0!important;box-shadow:none!important;color:var(--muted-foreground)!important;font-size:12.5px!important;font-weight:450!important;display:inline-flex!important;align-items:center!important;gap:5px!important;flex-shrink:0!important;white-space:nowrap!important;transition:var(--_t3),box-shadow .14s,opacity .17s ease-out,var(--_ts)!important;& svg{color:currentColor!important;opacity:.72;transition:opacity .14s}&:not(:disabled,[aria-disabled=\"true\"],[data-disabled=\"\"],[data-disabled=\"true\"]):is(:hover,[aria-expanded=\"true\"]){background:#BAD2FF11!important;border-color:#D6E2FF18!important;box-shadow:inset 0 1px 0 #EEF5FF1A!important;color:var(--foreground)!important;& svg{opacity:.96}}&:active{transform:scale(.96)!important}}\n& :is([data-testid=\"model-selector-trigger\"],[data-testid=\"permissions-selector-trigger\"]):is(:disabled,[aria-disabled=\"true\"],[data-disabled]:not([data-disabled=\"false\"])){opacity:.58!important;cursor:not-allowed!important;transform:none!important}\n&>div:nth-child(1)>button[aria-haspopup=\"menu\"]{width:28px!important;height:28px!important;min-width:28px!important;padding:0!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;flex-shrink:0!important;transition:var(--_t3),var(--_ts)!important;&:active{transform:scale(.94)!important}}\n&>div:nth-child(1)>div.flex>div.flex>div.no-focus-agent-input{flex:0 1 auto !important;min-width:0 !important;max-width:100% !important;overflow:hidden !important;}\n& [data-testid=\"model-selector-trigger\"]>span:not([data-testid=\"model-selector-icon\"]):not(.ag-pp-mini-keycap){flex:0 1 auto !important;max-width:100% !important;min-width:0 !important;overflow:hidden !important;text-overflow:ellipsis !important;white-space:nowrap!important;opacity:1;transform-origin:right;transition:opacity .17s ease-out,transform .22s cubic-bezier(.22,1,.36,1)!important}\n& [data-testid=\"permissions-selector-trigger\"]>span{max-width:128px;color:inherit!important;overflow:hidden;white-space:nowrap;opacity:1;transform-origin:right;transition:opacity .17s ease-out,transform .22s cubic-bezier(.22,1,.36,1)!important}\n&[data-t~=\"1\"] [data-testid=\"model-selector-trigger\"]{gap:4px!important;padding:0 7px!important}\n&[data-t~=\"2\"] [data-testid=\"model-selector-trigger\"]{gap:3px!important;padding:0 6px!important;&>svg:last-of-type{display:none!important}}\n&[data-t~=\"2\"] [data-testid=\"permissions-selector-trigger\"]{gap:0!important;width:28px!important;min-width:28px!important;padding:0!important;justify-content:center!important}\n&[data-t~=\"1\"] [data-testid=\"model-selector-trigger\"]>span:not([data-testid=\"model-selector-icon\"]):not(.ag-pp-mini-keycap),&[data-t~=\"2\"] [data-testid=\"permissions-selector-trigger\"]>span{max-width:0!important;opacity:0!important;margin:0!important;transform:scale(.9) translateX(4px)!important;pointer-events:none!important}\n&[data-t~=\"1\"] [data-testid=\"model-selector-trigger\"]>span:not([data-testid=\"model-selector-icon\"]):not(.ag-pp-mini-keycap){margin-inline:-2px!important}\n&[data-t~=\"2\"] [data-testid=\"model-selector-trigger\"]{min-width:28px!important;padding:0 4px!important;justify-content:center!important;&>span:not([data-testid=\"model-selector-icon\"]):not(.ag-pp-mini-keycap){display:none!important;margin:0!important}&>.ag-pp-mini-keycap{margin-right:0!important}}\n& [data-testid=\"side-question-toolbar-button\"]{flex:0 0 auto !important;height:26px !important;min-height:26px!important;max-width:100%!important;display:inline-flex!important;align-items:center!important;gap:4px!important;white-space:nowrap!important}\n&[data-t~=\"2\"] [data-testid=\"side-question-toolbar-button\"]{gap:0!important;padding-inline:6px!important;&>span{max-width:0!important;opacity:0!important;margin:0!important;overflow:hidden!important;pointer-events:none!important}}\n&[data-t~=\"2\"]{gap:4px!important;&>div,&>div>div.flex{gap:4px!important}}\n&>div:not(:first-child):not(#ag-prism-pulse-bar):not([data-ag-prism-pulse-bar]):not(#ag-pulse-status-bar):not(#ag-usage-monitor-capsule):not(#ag-usage-monitor-portal)>div.flex{display:inline-flex!important;align-items:center!important;gap:7px!important}\n& :is([data-testid=\"voice-live-pill\"],[data-tooltip-id=\"input-send-button-record-tooltip\"]){display:inline-flex!important;align-items:center!important;justify-content:center!important;flex-shrink:0!important;height:28px!important;width:28px!important;border-radius:999px!important;transition:var(--_t1),var(--_ts)!important;&:not(.bg-red-500,.bg-red-600){background:0 0!important;color:var(--muted-foreground)!important;&:hover{background:var(--ag-cs-hover-wash)!important;color:var(--foreground)!important}}}\n& [data-testid=\"voice-live-pill\"].bg-red-600{width:auto!important}\n& :is([data-testid=\"voice-live-pill\"]:not(.bg-red-600)>span:nth-child(2),[data-testid=\"voice-start-button\"]){width:28px!important;height:28px!important}\n&:not(#_) :is([data-testid=\"model-selector-trigger\"],[data-testid=\"permissions-selector-trigger\"],button[aria-haspopup=\"menu\"],[data-testid=\"voice-live-pill\"],[data-testid=\"send-button\"],[data-testid=\"input-cancel-button\"]):focus-visible{outline:none !important;box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--primary) 62%,#0000)!important}\n}\n& :is(#antigravity\\.agentSidePanelInputBox [data-testid=\"input-box-bottom-toolbar\"] button,.agy-composer-footer>div:nth-child(1)>button[aria-haspopup=\"menu\"]){border-radius:999px!important;border:1px solid var(--_pd)!important;background:var(--ag-cs-pill-bg)!important;box-shadow:var(--_sp)!important;color:var(--secondary-foreground)!important;&:hover{background:var(--ag-cs-hover-wash)!important;border-color:var(--ag-cs-border-2)!important;color:var(--foreground)!important}}\n}\nhtml[data-ag-cs-style]{& .z-10[data-ag-cs-input-layer=\"1\"]{z-index:25!important}& .surface-composer-card{z-index:auto!important}& :is(.agy-composer-footer,[data-testid=\"input-box-bottom-toolbar\"]){position:relative !important;z-index:32 !important;}& [data-testid=\"input-box-bottom-toolbar\"]{pointer-events:none !important;& :is(button,[role=\"button\"],a,input,select,[tabindex],[role=\"menu\"],[role=\"listbox\"]){pointer-events:auto!important}}& :is(#ag-prism-pulse-bar,[data-ag-prism-pulse-bar],#ag-pulse-status-bar):not([data-layout=\"blocked\"]){z-index:36 !important;}& [data-ag-prism-hidden=\"1\"],& .agy-composer-footer>div:nth-child(1)>input[type=\"file\"],& [data-ag-sb-more-hidden=\"1\"],& .agy-home:not(#_) :is(#ag-prism-pulse-bar,[data-ag-prism-pulse-bar],[data-ag-prism-fallback=\"1\"]),&[data-ag-cs-telemetry=\"on\"] .agy-home:not(#_) :is(#ag-pulse-status-bar,[data-ag-pulse-bar]){display:none!important}&[data-ag-cs-palette=\"warm\"] .surface-composer-card>[data-testid=\"holiday-frost-overlay\"]{opacity:.92!important;filter:brightness(1.14) contrast(1.08) saturate(.84) sepia(.1)}&[data-ag-cs-composer=\"off\"] [data-testid=\"holiday-snow-overlay\"]>canvas{contain:strict;transform:translateZ(0)}&[data-ag-cs-composer=\"off\"] .surface-composer-card>[data-testid=\"holiday-frost-overlay\"]{opacity:1!important;contain:layout style;transform:translateZ(0)}& .ag-cs-snow-shed-cv{position:absolute!important;left:0!important;top:var(--ag-cs-snow-top,0px)!important;margin-top:-16px!important;width:100%!important;height:112px!important;pointer-events:none!important;z-index:6!important;contain:strict;transform:translateZ(0)}}\nhtml[data-ag-cs-style][data-ag-cs-composer=\"on\"]:not([data-ag-cs-telemetry=\"off\"]) .agy-composer-footer>:is(#ag-pulse-status-bar,:is(#ag-prism-pulse-bar,[data-ag-prism-pulse-bar]):not([hidden]):not([data-ag-prism-hidden=\"1\"])){display:inline-flex!important;align-items:center!important;flex:0 0 auto!important;min-width:0!important;margin-left:auto!important;overflow:visible!important}\nhtml[data-ag-cs-style][data-ag-cs-composer=\"off\"] [data-ag-cs-prism-reflect=\"bottom\"]>.ag-cs-prism-rim-cv,html[data-ag-cs-style][data-ag-cs-composer=\"off\"] [data-ag-cs-prism-reflect=\"top\"]>.ag-cs-prism-rim-cv,html[data-ag-cs-style][data-ag-cs-composer=\"off\"] .agy-scroll-bottom>.ag-cs-prism-rim-cv,html[data-ag-cs-style][data-ag-cs-composer=\"off\"] .surface-composer-card>.ag-cs-prism-rim-cv{display:none !important;opacity:0!important}\nhtml[data-ag-cs-style]{\n&:not([data-ag-cs-palette=\"host\"]) :is(.agy-overlay:not([data-hover-card-popup]):not([data-testid=\"model-selector-panel\"]),.surface-glass:not([data-hover-card-popup]),[role=\"menu\"]:not([data-testid=\"model-selector-panel\"]):not(.ag-cs-ctx-menu):not(.ag-cs-diff-ctx-menu),[data-testid=\"permissions-menu\"],[data-testid=\"context-menu-popup\"],[data-testid=\"context-menu-submenu-popup\"],[data-ag-cs-overview-shell=\"1\"],.animate-overview-panel,.aux-drawer-popup,.agy-toast,.toast-root){border-radius:var(--nux-radius-lg,13px)!important;background-color:var(--ag-cs-menu-bg,#0E1016F0)!important;background-image:var(--ag-cs-menu-sheen)!important;backdrop-filter:blur(16px) saturate(140%)!important;border:1px solid var(--ag-cs-menu-bd)!important;box-shadow:inset 0 1px 0 #EBF3FF1D,0 20px 46px -14px #000000B3!important}\n& .agy-overlay:not([data-hover-card-popup]):not(.absolute):not(.fixed){position:relative}\n&:not([data-ag-cs-palette=\"host\"]) :is([data-ag-cs-overview-shell=\"1\"],.animate-overview-panel){background:0 0!important;backdrop-filter:none!important;isolation:isolate;&::before{content:\"\";position:absolute;inset:0;z-index:-1;border-radius:inherit;pointer-events:none;contain:layout style paint;transform:translateZ(0);background-color:var(--ag-cs-menu-bg,rgba(14,16,22,.94))!important;background-image:var(--ag-cs-menu-sheen)!important;backdrop-filter:blur(16px) saturate(140%)!important}}&:not([data-ag-cs-palette=\"host\"]) :is(.agy-overlay:not([data-hover-card-popup]):not([data-testid=\"model-selector-panel\"]),[data-testid=\"permissions-menu\"],[data-testid=\"context-menu-popup\"],[data-testid=\"context-menu-submenu-popup\"]){background:0 0!important;backdrop-filter:none!important;isolation:isolate;&::before{content:\"\";position:absolute;inset:0;z-index:-1;border-radius:inherit;pointer-events:none;contain:layout style paint;transform:translateZ(0);background-color:var(--ag-cs-menu-bg,rgba(14,16,22,.94))!important;background-image:var(--ag-cs-menu-sheen)!important;backdrop-filter:blur(16px) saturate(140%)!important}}\n& :is(.agy-overlay:not([data-hover-card-popup]):not([data-testid=\"model-selector-panel\"]),[data-testid=\"context-menu-popup\"],[data-testid=\"context-menu-submenu-popup\"]){padding:5px!important;transition:opacity .18s var(--ag-ease-out),transform .18s var(--ag-ease-out)!important;&:is([data-starting-style],[data-ending-style]){opacity:0!important;transform:scale(.965)!important;animation:none!important}}\n&:not([data-ag-cs-palette=\"host\"]) .agy-overlay:not([data-hover-card-popup]):not([data-testid=\"model-selector-panel\"]):not([data-ag-cs-model-overlay=\"1\"],[data-testid=\"permissions-menu\"]):not([data-testid=\"agy-context-popup\"]):not([data-testid=\"agy-subagent-popover\"]):not([data-testid=\"agy-stats-popup\"]){& :is(.agy-overlay-item,[role=\"menuitem\"],[role=\"menuitemcheckbox\"],[role=\"menuitemradio\"],button:not(.ces-knob):not([data-testid^=\"permissions-\"]):not([data-testid^=\"agy-subagent-ctx-\"]):not([data-testid=\"agy-subagent-open-btn\"]):not([role=\"switch\"]):not([role=\"checkbox\"],[aria-checked],[data-state],.rounded-full)):not(.ag-cs-ctx-item):not(.ag-cs-diff-ctx-item):not([data-ces-orch-row=\"1\"]):not([data-testid=\"orchestrator-picker-row\"]):not(:is([data-testid=\"agy-context-popup\"],[data-testid=\"agy-subagent-popover\"],[data-testid=\"agy-stats-popup\"]) :is(.agy-overlay-item,[role],button)){font-size:13px!important;line-height:18px!important;min-height:30px!important;padding:4px 9px!important;border-radius:calc(var(--nux-radius-lg,13px) - 5px)!important;gap:8px!important}& .divide-y>:not([hidden])~:not([hidden]){border-color:#0000!important}}\n& .agy-overlay [role=\"menu\"]:not(.agy-overlay):not(.ag-cs-ctx-menu):not(.ag-cs-diff-ctx-menu){background:transparent!important;backdrop-filter:none!important;border:0!important;box-shadow:none!important;&::before{display:none!important}}\n& :is(.agy-dialog,div[role=\"dialog\"]:not(.agy-overlay):not(.ces-set)){border-radius:16px!important;background-color:var(--ag-cs-panel-bg,var(--card))!important;background-image:radial-gradient(120% 72px at 50% 0,#FFFFFF08,#0000 74%),linear-gradient(#FFFFFF04,#0000 36%)!important;border:1px solid var(--_kb)!important;box-shadow:inset 0 1px 0 #FFFFFF14,0 24px 60px -16px #000000B8!important}\n&:not([data-ag-cs-palette=\"host\"]) div[role=\"dialog\"][data-ag-cs-settings-dlg=\"1\"]{background:var(--ag-cs-dlg-bg,#0C0D10)!important;border:1px solid var(--_kb)!important;& [data-ag-cs-settings-nav=\"1\"]{background:var(--ag-cs-dlg-nav-bg,#07080A)!important;border-right:1px solid var(--_kd)!important;& :is(button,[role=\"tab\"],a,[data-ag-cs-nav-active=\"1\"]){border-radius:8px!important;color:var(--foreground)!important}& :is(button,[role=\"tab\"],a){transition:var(--_t1)!important;&:hover:not([data-ag-cs-nav-active=\"1\"]){background:var(--ag-cs-dlg-nav-hov,#121318)!important}}& [data-ag-cs-nav-active=\"1\"]{background:var(--ag-cs-dlg-nav-act,#16171C)!important;box-shadow:inset 0 1px 0 #FFFFFF0F!important;font-weight:500!important}}}\n& div[role=\"dialog\"][data-ag-cs-settings-dlg=\"1\"] select{color-scheme:inherit;& :is(option,optgroup){background:var(--_k0);color:var(--foreground)}}\n& [data-testid=\"side-question-panel\"]{border-radius:14px!important;background-color:#0E1016EB!important;background-image:linear-gradient(#FFFFFF08,#0000 32%)!important;backdrop-filter:blur(16px) saturate(135%)!important;border:1px solid #DAE4FF17!important;box-shadow:inset 0 1px 0 #FFFFFF16,0 18px 42px -16px #00000094!important;& .agy-card{background:#FFFFFF05!important;border-color:#DAE4FF0F!important;box-shadow:none!important}}\n& :is([data-testid=\"ask-question-option\"],label[for$=\"-__write_in__\"]){--_q0:var(--primary,#669DF6);--_q5:color-mix(in srgb,var(--_q0) 17%,var(--_k0));position:relative;padding-left:11px!important;border-radius:9px!important;background:color-mix(in srgb,var(--foreground) 2%,#0000)!important;border:1px solid color-mix(in srgb,var(--foreground) 8%,#0000)!important;color:var(--secondary-foreground)!important;box-shadow:none!important;transition:var(--_t4)!important;&:hover:where(:not(.cursor-not-allowed)){background:color-mix(in srgb,var(--foreground) 6%,#0000)!important;border-color:color-mix(in srgb,var(--foreground) 16%,#0000)!important;color:var(--foreground)!important}&:is(.bg-secondary.border-border,[aria-selected=\"true\"],[aria-checked=\"true\"],[data-selected=\"true\"],[data-pressed]){background:var(--_q5)!important;border-color:color-mix(in srgb,var(--_q0) 56%,var(--_kb))!important;color:var(--foreground)!important;box-shadow:var(--_sp),inset 0 0 0 1px color-mix(in srgb,var(--_q0) 20%,#0000),0 2px 12px -4px color-mix(in srgb,var(--_q0) 34%,#0000)!important;&::before{content:\"\";position:absolute;left:3.5px;top:6px;bottom:6px;width:2.5px;border-radius:999px;background:var(--_q0);box-shadow:0 0 8px color-mix(in srgb,var(--_q0) 64%,#0000);pointer-events:none}}}& [data-testid=\"ask-question-option\"]{& [data-testid$=\"-option-text\"]{color:inherit!important;opacity:.82}& [data-testid$=\"-shortcut-badge\"]{background:color-mix(in srgb,var(--foreground) 6%,#0000)!important;border:1px solid color-mix(in srgb,var(--foreground) 10%,#0000)!important;color:var(--muted-foreground)!important;& span{color:inherit!important;font-weight:inherit!important}}&:hover:where(:not(.cursor-not-allowed)) [data-testid$=\"-option-text\"]{opacity:.95}&:is(.bg-secondary.border-border,[aria-selected=\"true\"],[aria-checked=\"true\"],[data-selected=\"true\"],[data-pressed]){& [data-testid$=\"-option-text\"]{opacity:1!important;font-weight:500}& [data-testid$=\"-shortcut-badge\"]{background:var(--_q0)!important;border-color:var(--_q0)!important;color:var(--primary-foreground,#FFF)!important;box-shadow:0 0 7px color-mix(in srgb,var(--_q0) 46%,#0000)!important;font-weight:600!important}}}\n& [data-testid=\"model-selector-panel\"] :is(.agy-overlay-item,[role=\"menuitem\"]) .rounded-full:not(:empty):not([role=\"switch\"]):not([role=\"switch\"] .rounded-full){height:18px!important;min-height:18px!important;padding:0 6px!important;border-radius:999px!important;font-size:10.5px!important;line-height:16px!important;font-weight:500!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;background:#FFFFFF0B!important;border:1px solid #FFFFFF14!important;color:var(--secondary-foreground)!important;box-shadow:none!important}\n& [data-testid=\"model-selector-panel\"]{\nbackground:0 0!important;border:0!important;box-shadow:none!important;backdrop-filter:none!important;\n&>[role=\"separator\"]{background:var(--ag-cs-border-1)!important}\n& [role=\"menuitem\"]:not([data-testid=\"orchestrator-picker-row\"]):not([data-ces-orch-row=\"1\"]){min-height:30px!important;padding:4px 9px!important;border-radius:8px!important;gap:8px!important}\n& [data-row-hidden=\"true\"],&[data-ag-cs-orch-active=\"1\"] .ces-ag-effort-row:not([data-testid=\"orchestrator-effort-bar\"]){display:none!important}\n& [data-testid=\"orchestrator-effort-bar\"]{box-sizing:border-box;min-height:64px;padding:8px 10px 9px;border-radius:var(--ag-cs-r-md);display:flex;flex-direction:column;justify-content:space-between;gap:6px;background:linear-gradient(112deg,#FFFFFF09,#D8E2F506 55%,#FFFFFF05)!important;box-shadow:inset 0 1px 0 #FFFFFF17,inset 0 0 0 1px #B0C0E438!important;animation:ag-cs-subtle-in .15s var(--ag-ease-out)}\n}}\n[data-testid=\"orchestrator-effort-bar\"] .ag-cs-orch-head{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px;line-height:16px;color:var(--secondary-foreground)}\n.ag-cs-orch-value,.ces-ag-effort-row[data-ag-orch-p] .ces-ag-effort-value{font-family:var(--font-mono,ui-monospace,Consolas,monospace);font-size:11.5px;font-weight:600;letter-spacing:.03em;background:linear-gradient(90deg,#E7EDF8,#C8D6EE 52%,#AEBFD8);background-clip:text;color:#0000!important}\n.ces-ag-effort-row[data-ag-orch-p]{background:0 0!important;box-shadow:none!important;border:0!important;& :is(.ces-fill,.ces-energy,.ces-stars,.ces-claude-canvas,.ces-knob-notch){display:none!important}& .ces-track{cursor:pointer!important;overflow:hidden!important}& .ces-ticks{z-index:4}& .ces-tick{width:2px!important;height:8px!important;margin:-4px 0 0 -1px!important;border-radius:999px!important;background:#D6E4FCAD!important;box-shadow:0 0 4px #96BEFF4D,0 0 0 .5px #080C1673!important}& .ces-tick.is-on{background:#0F172A4D!important;box-shadow:0 0 0 .5px #FFFFFF7A!important}& .ces-knob{z-index:5;width:26px!important;height:26px!important;margin:-13px 0 0 -13px!important;border-radius:999px!important;overflow:visible!important;background:linear-gradient(#3B465E,#2A3346 54%,#202738)!important;box-shadow:0 2px 7px #0000008C,0 0 0 1px #0A0E1894,inset 0 1px 0 #FFFFFF42!important;&::after{content:\"\";position:absolute;inset:0;border-radius:inherit;padding:1.6px;pointer-events:none;background:radial-gradient(32px circle at var(--knob-px,-9999px) var(--knob-py,-9999px),#FFFFFFF0,var(--ag-prism-cobalt) 26%,var(--ag-prism-iris) 52%,var(--ag-prism-coral) 76%,var(--ag-prism-amber) 94%,#0000),linear-gradient(#E2ECFF85,#94A3C43D);mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}}}\n.ag-cs-orch-track{--orch-px:-9999px;--orch-py:-9999px;position:relative;isolation:isolate;width:100%;height:28px;border-radius:999px;overflow:hidden;cursor:default;box-sizing:border-box;background:radial-gradient(120% 140% at 50% 0,#1C212EF0,#0B0D14FA);box-shadow:inset 0 1px 2px #0000009E,inset 0 0 0 1px #D4E0F81A,0 1px 6px #00000057}\n.ag-cs-orch-track:not([data-ag-cs-prism-cv=\"1\"])::after{content:\"\";position:absolute;inset:0;border-radius:inherit;padding:1px;pointer-events:none;z-index:3;contain:paint;transform:translateZ(0);opacity:calc(var(--ag-prism-strength) * var(--_lm));background:radial-gradient(96px circle at var(--orch-px,-9999px) var(--orch-py,-9999px),var(--_ps));mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}\n.ag-cs-orch-track>.ag-cs-prism-rim-cv{position:absolute;inset:0;width:100%;height:100%;box-sizing:border-box;border-radius:inherit;pointer-events:none;z-index:3;opacity:calc(var(--ag-prism-strength) * var(--_lm))}\n.ag-cs-orch-canvas,.ag-cs-orch-track canvas{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;z-index:2}\n.ag-cs-crab{position:absolute;right:6px;bottom:100%;z-index:8;width:104px;height:72px;pointer-events:none;user-select:none;transition:opacity .15s ease}\n.ag-cs-crab:not(.ag-cs-dual-stage,[data-ready]){visibility:hidden}\n.ag-cs-dual-stage{\nposition:absolute;inset-inline:0;width:auto;bottom:calc(100% - 9px);height:84px;z-index:22;visibility:visible;pointer-events:none;user-select:none;overflow:visible;\n& .ag-v2-mascot-actor{position:absolute;inset:auto auto 0 0;width:96px;height:84px;pointer-events:auto;cursor:grab;touch-action:none;transition:transform .22s cubic-bezier(.22,1,.36,1);outline:0;&:is(:focus,:focus-visible){outline:none !important;box-shadow:none !important;}&::after{content:\"\";position:absolute;left:50%;bottom:5px;width:44px;height:8px;transform:translateX(-50%);border-radius:999px;background:radial-gradient(50% 50% at 50% 50%,#0000006B,#00000029 58%,#0000);pointer-events:none;z-index:0}}\n& .ag-v2-mascot-canvas{position:relative;z-index:1;width:96px;height:84px;display:block;image-rendering:pixelated;pointer-events:none}\n& .ag-v2-mini-pile{position:absolute;left:12px;bottom:1px;height:32px;display:none;align-items:flex-end;pointer-events:none;z-index:20}\n& .ag-v2-mini-crab-canvas{position:absolute;inset:auto auto 0 0;width:40px;height:32px;image-rendering:pixelated;pointer-events:none;transition:transform .1s linear;}& :is(.ag-v2-mascot-actor,.ag-v2-mini-crab-canvas){&:is(:active,[data-direct=\"1\"]){transition:none!important;will-change:transform}&:is(:active,[data-dragging=\"1\"]){cursor:grabbing!important}}\n}\n.ag-cs-crab[data-ag-mascot-peek=\"1\"],[data-testid=\"agent-input-box\"][data-ag-cs-menu-open=\"1\"] .ag-cs-crab,html[data-ag-cs-model-menu=\"1\"] .ag-cs-crab,html[data-ag-pp-open=\"1\"] .ag-cs-crab,html[data-ag-cs-takeover-open=\"1\"] .ag-cs-crab{z-index:8 !important;pointer-events:none !important;user-select:none !important;clip-path:inset(-48px -24px 8px -24px)!important;& :is(.ag-v2-mascot-actor,.ag-v2-mini-pile,.ag-v2-mini-crab-canvas,canvas){pointer-events:none !important;cursor:default !important;}}\n.ag-cs-crab[data-ag-mascot-peek=\"1\"] .ag-v2-mascot-actor::after{opacity:0 !important;}\n.ag-cs-crab[data-ag-mascot-sb-yield=\"1\"]{z-index:8!important;pointer-events:none!important;opacity:.34!important;& :is(.ag-v2-mascot-actor,.ag-v2-mini-pile,.ag-v2-mini-crab-canvas,canvas){pointer-events:none!important;cursor:default!important}}\n.agy-overlay[data-ag-cs-model-overlay=\"1\"]{z-index:60!important;contain:layout style}\nhtml[data-ag-cs-model-menu=\"1\"] :is([data-ag-cs-model-submenu=\"1\"],[data-testid=\"context-menu-submenu-popup\"]){z-index:65 !important;}\nhtml[data-ag-cs-model-menu=\"1\"] :is([role=\"presentation\"],[data-nested],[data-side]):is([data-ag-cs-model-submenu=\"1\"],[data-testid=\"context-menu-submenu-popup\"]){z-index:6010 !important;}\nhtml[data-ag-cs-style][data-ag-cs-model-menu=\"1\"] :is([data-ag-cs-model-submenu=\"1\"],[data-ag-cs-model-submenu=\"1\"] .agy-overlay,[data-ag-cs-orch-l2=\"1\"],[data-testid=\"context-menu-submenu-popup\"]):not(#_){animation:none !important;transition:opacity 100ms ease-out !important;&:is([data-starting-style],[data-ending-style]){opacity:0 !important;transform:none !important;}}\nhtml[data-ag-cs-style]{\n&[data-ag-cs-has-crab=\"1\"] :is([data-testid=\"interaction-takeover-card\"],[data-testid=\"side-question-panel\"],.agy-takeover-frame){position:relative!important;z-index:12!important}\n& [data-ag-cs-queued=\"1\"]{margin-bottom:46px!important;position:relative!important;z-index:12!important}\n&[data-ag-cs-has-crab=\"1\"] [data-ag-cs-top-toolbar=\"1\"]{position:relative!important;z-index:26!important;pointer-events:none!important;& :is(button,[role=\"button\"],a){pointer-events:auto!important}}\n&[data-ag-cs-has-crab=\"1\"] :is([data-ag-cs-top-toolbar=\"1\"] [data-testid=\"input-box-bottom-toolbar\"],[data-testid=\"input-box-bottom-toolbar\"][data-ag-cs-top-toolbar=\"1\"]){z-index:26!important}\n& [data-testid=\"agent-input-box\"]>div[data-ag-cs-queued=\"1\"]{padding-bottom:14px !important;}\n& [data-ag-cs-takeover=\"1\"]{margin-bottom:52px !important;position:relative !important;z-index:12 !important;&:not([data-testid=\"interaction-takeover-card\"]):not([data-testid=\"side-question-panel\"]){padding-bottom:6px !important;}}\n& [data-ag-cs-prism-reflect=\"top\"]>.ag-cs-prism-rim-cv,& .surface-composer-card>.ag-cs-prism-rim-cv,& [data-ag-cs-prism-reflect=\"bottom\"]>.ag-cs-prism-rim-cv{position:absolute!important;inset:-1px!important;width:calc(100% + 2px)!important;height:calc(100% + 2px)!important;box-sizing:border-box!important;border-radius:inherit!important;pointer-events:none!important;z-index:7 !important;contain:strict;transform:translateZ(0);opacity:calc(var(--ag-prism-strength) * var(--_lm));transition:opacity .22s ease}\n& [data-ag-cs-top-card=\"1\"],& :is([data-testid=\"queued-messages-card\"],[data-testid=\"interaction-takeover-card\"],.agy-takeover-frame){position:relative!important;overflow:visible!important;border-radius:var(--ag-cs-r-lg)!important;background-color:var(--_k0)!important;background-image:linear-gradient(#FFFFFF05,#0000 48%)!important;border:1px solid var(--_kb)!important;box-shadow:var(--_sp),0 10px 26px -12px #0000008F!important;backdrop-filter:none!important;transform-origin:50% 100%;animation:ag-cs-queued-in .26s cubic-bezier(.22,1,.36,1) both!important}\n& :is([data-testid=\"interaction-takeover-card\"],.agy-takeover-frame){border-color:var(--border,var(--ag-cs-border-2))!important}& :is([data-testid=\"interaction-takeover-card\"],.agy-takeover-frame){padding:0!important}\n& [data-testid=\"queued-messages-card\"]{padding:9px 12px!important;& span.rounded-full{display:inline-flex!important;align-items:center!important;justify-content:center!important;min-width:19px!important;height:19px!important;padding:0 6px!important;border-radius:7px!important;background:#FFFFFF0F!important;border:1px solid #FFFFFF17!important;box-shadow:inset 0 1px 0 #FFFFFF14!important;color:var(--foreground)!important;font-family:var(--ag-cs-mono-stack)!important;font-size:11px!important;font-weight:500!important;font-variant-numeric:tabular-nums!important}& button{border-radius:7px!important;border:1px solid #0000!important;background:0 0!important;color:var(--muted-foreground)!important;transition:var(--_t4),var(--_ts)!important;&:hover{background:#FFFFFF13!important;border-color:#FFFFFF1A!important;box-shadow:inset 0 1px 0 #FFFFFF17!important;color:var(--foreground)!important}&:active{transform:scale(.94)!important}}& .grid{transition:grid-template-rows .24s cubic-bezier(.22,1,.36,1),opacity .19s ease-out,transform .24s cubic-bezier(.22,1,.36,1)!important}& [data-ag-queued-act=\"1\"]{pointer-events:none!important;animation:ag-q-o .18s cubic-bezier(.32,0,.67,0) forwards!important}}\n& .agy-takeover-card{background:0 0!important;border:0!important;box-shadow:none!important;backdrop-filter:none!important;border-radius:calc(var(--ag-cs-r-lg) - 1px)!important}\n&[data-ag-cs-sidebar=\"on\"]{\n& [data-testid=\"app-icon-new-conversation-button\"] svg{width:17px!important;height:17px!important;background:currentColor!important;-webkit-mask:url(\"data:image/svg+xml,%3Csvg xmlns='http:/" + "/www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 1c0 7 4 11 11 11-7 0-11 4-11 11 0-7-4-11-11-11 7 0 11-4 11-11Z'/%3E%3C/svg%3E\") center/contain no-repeat!important;&>:is(path,g,circle,rect,line,polyline,polygon){display:none!important}}\n& [data-testid=\"sidebar-split\"]>div:first-child{contain:style;background:var(--sidebar,var(--ag-cs-sidebar))!important;transition:width .28s var(--ag-spring-sidebar),min-width .28s var(--ag-spring-sidebar),max-width .28s var(--ag-spring-sidebar),flex-basis .28s var(--ag-spring-sidebar),padding .22s var(--ag-ease-out)}\n& :is([data-testid=\"new-conversation-button\"],[data-testid=\"automations-button\"],[data-testid=\"sidebar-navigation-items\"] :is(button,a):not(.ag-cs-sb-more-btn)){height:31px!important;min-height:31px!important;border:0!important;background:0 0!important;box-shadow:none!important;outline:none!important;border-radius:var(--ag-cs-r-md)!important;font-size:13px!important;font-weight:450!important;color:var(--secondary-foreground)!important;transition:var(--_t1),var(--_ts)!important;&:hover{background:var(--_sv)!important;color:var(--foreground)!important}&:active{transform:scale(.985)!important}}\n& [data-testid=\"conversation-row-sidebar\"]{min-height:30px!important;height:auto!important;padding-block:4px!important;padding-left:30px!important;border:0!important;background:0 0!important;box-shadow:none!important;border-radius:var(--ag-cs-r-sm)!important;font-size:13px!important;font-weight:400!important;color:var(--muted-foreground)!important;transition:background-color .15s cubic-bezier(.22,1,.36,1),color .14s ease,box-shadow .16s ease!important;&:hover:not([data-selected=\"true\"]){background-color:var(--_sr)!important;color:var(--foreground)!important}}\n& .pl-5 [data-testid=\"conversation-row-sidebar\"]{padding-left:10px!important}\n& :is([data-testid=\"conversation-row-sidebar\"],.agy-sidebar-row){&::before{content:none!important;display:none!important}&[data-selected=\"true\"]{position:relative!important;border-radius:var(--ag-cs-r-md)!important;background-color:var(--_ss)!important;background-image:radial-gradient(58% 130% at 0% 50%,color-mix(in srgb,var(--ag-cs-accent) 13%,#0000),#0000 68%)!important;box-shadow:var(--_sy)!important;color:var(--foreground)!important;font-weight:500!important;&:not([data-ag-cs-row-running=\"1\"])::after{content:\"\"!important;display:block!important;position:absolute!important;inset:6px auto 6px 4px!important;width:2.5px!important;border-radius:999px!important;background:var(--_sb)!important;box-shadow:var(--_sg)!important;pointer-events:none!important}}&[data-ag-cs-row-running=\"1\"]{color:var(--foreground)!important;font-weight:500!important;& .truncate{color:var(--foreground)!important;font-weight:500!important}&[data-selected=\"true\"]{background-image:radial-gradient(58% 130% at 0% 50%,color-mix(in srgb,var(--ag-cs-accent) 13%,transparent),transparent 68%),var(--ag-cs-run-wash)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.18),inset 0 0 0 1px rgba(255,255,255,.11),0 4px 12px -4px rgba(0,0,0,.58)!important}&[data-selected=\"true\"]::before{content:\"\"!important;display:block!important;position:absolute!important;inset:6px auto 6px 4px!important;width:2.5px!important;border-radius:999px!important;background:var(--_rb) !important;box-shadow:0 0 8px #3186FF73!important;pointer-events:none!important}}}\n& button[data-testid=\"project-header\"]{min-height:28px!important;height:28px!important;border:0!important;background:0 0!important;box-shadow:none!important;border-radius:var(--ag-cs-r-sm)!important;font-size:12.5px!important;font-weight:500!important;color:var(--secondary-foreground)!important;transition:var(--_t1)!important;&:hover{background:var(--_sr)!important;color:var(--foreground)!important}}\n& [data-testid=\"pinned-section-header\"]{background:0 0!important}\n& :is([data-testid=\"section-header\"],[data-testid=\"pinned-section-header\"],[data-testid=\"coordinator-section-header\"]){opacity:1!important;color:color-mix(in srgb,var(--foreground) 72%,#0000)!important;& :is(h2,button){font-size:11.5px!important;font-weight:600!important;letter-spacing:.02em!important;text-transform:none!important;color:color-mix(in srgb,var(--foreground) 74%,#0000)!important;opacity:1!important;transition:color .14s ease!important}& button:hover{color:var(--foreground)!important}}\n}\n&[data-ag-cs-sidebar=\"on\"][data-ag-cs-sidebar-compact=\"on\"]{\n& [data-testid=\"conversation-row-sidebar\"]{min-height:24px!important;height:auto!important;padding-block:1.5px!important;font-size:12.5px!important;line-height:16px!important;& .truncate{line-height:16px!important}& span.text-sm{font-size:11px!important;line-height:13px!important;gap:3px!important}& svg[data-project-glyph]{width:12px!important;height:12px!important}}\n& button[data-testid=\"project-header\"]{min-height:24px!important;height:24px!important;padding-block:1px!important}\n& :is([data-testid=\"section-header\"],[data-testid=\"pinned-section-header\"]){min-height:20px!important;padding-block:2px 1px!important}\n}\n&[data-ag-cs-sidebar=\"on\"][data-ag-cs-sidebar-collapsed=\"1\"] [data-testid=\"sidebar-split\"]{\n&>div:first-child{width:52px!important;min-width:52px!important;max-width:52px!important;flex:0 0 52px!important;overflow-x:hidden!important}\n& :is([data-testid=\"new-conversation-button\"],[data-testid=\"automations-button\"],[data-testid=\"sidebar-navigation-items\"] :is(button,a,.ag-cs-sb-more-btn)){width:36px!important;min-width:36px!important;max-width:36px!important;height:36px!important;min-height:36px!important;margin-inline:auto!important;padding:0!important;justify-content:center!important;gap:0!important;font-size:0!important;overflow:hidden!important;& svg{width:16px!important;height:16px!important;flex-shrink:0!important}& :is(span:not(.ag-cs-sb-more-lead),kbd,.ag-cs-sb-more-lbl,.ag-cs-sb-more-chev){display:none !important;}}\n& .ag-cs-sb-more-btn .ag-cs-sb-more-lead{gap:0!important;justify-content:center!important}\n& [data-ag-sb-more-item=\"1\"]{margin-left:0!important;padding-left:0!important;&::before{display:none!important}}\n& [data-testid=\"sidebar-navigation-items\"] :is(button,a,.ag-cs-sb-more-btn)[data-ag-sb-more-item=\"1\"]{margin-inline:auto!important}\n& :is([data-testid=\"section-header\"],[data-testid=\"project-header\"],[data-testid=\"conversation-row-sidebar\"]){opacity:0!important;visibility:hidden!important;pointer-events:none!important}\n& [data-testid=\"status-loading-spinner\"]{&::before,& [data-agent-state-dot]{animation-play-state:paused!important}}\n}\n}\n.ag-cs-thinking-spark{\ndisplay:inline-flex;align-items:center;justify-content:center;width:14px;height:14px;flex-shrink:0;color:var(--muted-foreground);opacity:.82;transition:color .18s,opacity .18s,transform .18s;\n&[data-brand=\"gemini\"]{color:#669DF6}&[data-brand=\"claude\"]{color:#E07D5B}&[data-brand=\"antigravity\"]{color:#78A9FF}&[data-brand=\"openai\"]{color:#74AA9C}&[data-brand=\"deepseek\"]{color:#4D6BFE}&[data-brand=\"zcode\"]{color:#5B7CFF}\n&[data-state=\"streaming\"]{opacity:1;animation:ag-cs-spark-orbit 2.4s ease-in-out infinite}\n& .ag-cs-thought-cache-badge{height:22px;padding:0 8px;line-height:1;white-space:nowrap}\n}\n.ag-cs-smooth-caret{position:absolute;inset:0 auto auto 0;width:2px;height:20px;border-radius:1px;contain:layout style;will-change:transform,opacity;background:var(--ag-cs-accent,#669DF6);box-shadow:0 0 6px color-mix(in srgb,var(--ag-cs-accent,#669DF6) 55%,#0000);pointer-events:none;z-index:12;opacity:0;visibility:hidden;transition:transform 55ms cubic-bezier(.22,1,.36,1),opacity 70ms ease}\n.ag-cs-smooth-caret[data-ag-cs-caret-visible=\"1\"]{opacity:1;visibility:visible;animation:ag-cs-caret-blink 1.05s step-end infinite}\n.ag-cs-smooth-caret[data-ag-cs-caret-visible=\"1\"][data-ag-cs-caret-typing=\"1\"]{animation:none;opacity:1}\nhtml[data-ag-cs-style] [data-testid=\"status-loading-spinner\"]{contain:strict;width:16px!important;height:16px!important;min-width:16px!important;border-radius:999px!important;position:relative!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;opacity:1!important;overflow:hidden!important;background:var(--ag-cs-run-core)!important;box-shadow:var(--_ro)!important;flex-shrink:0!important;&::before{content:\"\";position:absolute;inset:-38%;background:var(--_rr);will-change:transform;animation:ag-cs-orbit-spin 2.4s linear infinite;pointer-events:none}&::after{content:\"\";position:absolute;inset:1.75px;border-radius:999px;background:var(--ag-cs-run-core);z-index:1;pointer-events:none}& [data-agent-state-dot]:nth-child(n+2){display:none !important;animation:none !important;}& [data-agent-state-dot]:first-child{display:block !important;position:relative !important;z-index:2 !important;width:4px !important;height:4px !important;min-width:4px !important;min-height:4px !important;margin:0 !important;border-radius:999px !important;background:var(--ag-cs-run-star) !important;box-shadow:var(--_rs) !important;opacity:1;will-change:transform,opacity;animation:ag-st-p 2.2s ease-in-out infinite !important;}}\nhtml[data-ag-cs-style] :is([data-testid=\"subagent-node\"],[data-testid=\"running-row\"],[data-testid=\"background-task-row\"],[data-ag-sub-running=\"1\"]) [data-testid=\"status-loading-spinner\"] [data-agent-state-dot]:first-child{width:7px !important;height:2px !important;min-width:7px !important;min-height:2px !important;border-radius:999px !important;}\nhtml[data-ag-cs-style]{& [data-testid=\"step-plan\"]{position:relative!important;isolation:isolate;margin:8px 0!important;padding:10px 12px!important;border-radius:13px!important;background-color:var(--ag-cs-menu-bg,var(--ag-cs-panel-bg,rgba(14,16,22,.94)))!important;background-image:radial-gradient(108% 52px at 50% 0,rgba(168,200,255,.048),transparent 74%),var(--ag-cs-menu-sheen)!important;border:1px solid var(--ag-cs-menu-bd)!important;box-shadow:inset 0 1px 0 rgba(235,243,255,.14),0 4px 12px -6px #00000061,0 1px 2px #00000038!important;&[data-ag-sp-running=\"1\"]{border-color:#7EC4FF38!important;background-image:radial-gradient(114% 76px at 50% 0,rgba(56,176,255,.15),#9168EC15 48%,#0000 80%),linear-gradient(#C4E2FF0B,#0000 38%)!important;box-shadow:inset 0 1px 0 #A4DCFF57,0 4px 12px -6px #00000061,0 1px 2px #00000038!important}}& [data-testid=\"step-plan-item\"]{gap:10px!important;&>:first-child{position:relative;display:inline-flex!important;align-items:center!important;justify-content:center!important;width:16px!important;height:16px!important;min-width:16px!important;flex-shrink:0!important;box-sizing:border-box!important;border-radius:999px!important;border:1.5px solid var(--_sb2,color-mix(in srgb,var(--_sc,var(--muted-foreground)) 72%,#0000))!important;background:var(--_bg2,var(--ag-cs-run-core))!important;box-shadow:var(--_sh2,none)!important;color:var(--muted-foreground);&>svg{display:none!important}&::before,&::after{position:absolute;top:50%;left:50%;translate:-50% -50%}}&>:last-child{font-weight:var(--_fw,400)!important;color:var(--_st,var(--muted-foreground))!important}&:is([data-status=\"done\"],[data-status=\"failed\"])>:first-child,&[data-status=\"in_progress\"]>:first-child>:is([data-testid=\"status-loading-spinner\"],svg){color:color-mix(in srgb,var(--_sc) 82%,var(--_si,#FFF))!important;animation:var(--_sa,ag-sp-in .2s var(--ag-ease-out) both)}&[data-status=\"in_progress\"]{--_sc:var(--warning);--_st:var(--foreground);--_fw:500;&>:first-child{border:0!important;background:0 0!important;box-shadow:none!important;&>svg{display:block!important;width:16px!important;height:16px!important;padding:0!important;border-radius:999px!important;border:1.5px solid color-mix(in srgb,var(--_sc) 80%,#0000)!important;background:radial-gradient(circle,color-mix(in srgb,var(--_sc) 80%,var(--_si,#FFF)) 0 2px,color-mix(in srgb,var(--_sc) 40%,#0000) 2.2px 3.6px,#0000 4.5px),var(--ag-cs-run-core)!important;box-shadow:0 0 7px color-mix(in srgb,var(--_sc) 36%,#0000),inset 0 0 3px color-mix(in srgb,var(--_sc) 20%,#0000)!important;& :is(path,circle,rect,line,polyline,polygon){display:none!important}}}}&:is([data-status=\"done\"],[data-status=\"failed\"]){--_bg2:radial-gradient(circle,color-mix(in srgb,var(--_sc) 14%,#0000),#0000 72%),var(--ag-cs-run-core);--_sh2:0 0 7px color-mix(in srgb,var(--_sc) 34%,#0000)}&[data-status=\"done\"]{--_sc:var(--success);--_st:color-mix(in srgb,var(--foreground) 32%,var(--muted-foreground));&>:first-child::after{content:\"\";top:45%;width:3.8px;height:6.8px;border:solid color-mix(in srgb,var(--_sc) 88%,var(--_si,#FFF));border-width:0 1.6px 1.6px 0;rotate:45deg;box-shadow:1px 1px 0 color-mix(in srgb,var(--_sc) 24%,#0000)}}&[data-status=\"pending\"]{--_st:var(--secondary-foreground);--_sb2:color-mix(in srgb,var(--muted-foreground) 44%,#0000);--_sh2:inset 0 1px 2px color-mix(in srgb,var(--foreground) 12%,#0000);&>:first-child{border-width:1.25px!important;&::after{content:\"\";width:3.5px;height:3.5px;border-radius:999px;background:color-mix(in srgb,var(--muted-foreground) 68%,var(--_si,#FFF));box-shadow:0 0 3px color-mix(in srgb,var(--muted-foreground) 32%,#0000)}}}&[data-status=\"failed\"]{--_sc:var(--error);--_st:color-mix(in srgb,var(--_sc) 82%,var(--_si,#FFF));--_fw:500;&>:first-child{&::before,&::after{content:\"\";width:7px;height:1.5px;border-radius:999px;background:currentColor;box-shadow:0 0 3px color-mix(in srgb,var(--_sc) 55%,#0000)}&::before{rotate:45deg}&::after{rotate:-45deg}}}&[data-status=\"skipped\"]{--_sb2:color-mix(in srgb,var(--muted-foreground) 46%,#0000);--_bg2:color-mix(in srgb,var(--ag-cs-run-core) 65%,#0000);&>:last-child{text-decoration:line-through}&>:first-child{border-width:1.25px!important;border-style:dashed!important;&::after{content:\"\";width:6px;height:1.5px;border-radius:999px;background:color-mix(in srgb,var(--muted-foreground) 68%,#0000)}}}}& [data-testid=\"step-plan-chip\"]{border-radius:var(--ag-cs-r-sm)!important}}\n@keyframes ag-sp-in{0%{opacity:0;scale:.72}}@keyframes ag-cs-orbit-spin{0%{transform:rotate(0deg)}to{transform:rotate(360deg)}}@keyframes ag-st-p{0%,to{transform:scale(.82);opacity:.78}50%{transform:scale(1.16);opacity:1}}@keyframes ag-ov-br{0%,to{opacity:.35}50%{opacity:1}}@keyframes ag-cs-caret-blink{0%,to{opacity:1}50%{opacity:0}}\n@media (forced-colors:active){[data-testid=\"step-plan-item\"]>:first-child{&>svg{display:block!important;border:0!important;background:0 0!important;box-shadow:none!important;& :is(path,circle,rect,line,polyline,polygon){display:revert!important}}&::before,&::after{display:none!important}}}\nhtml[data-ag-cs-style]:not(#_):is([data-ag-cs-perf-mode=\"performance\"],[data-ag-cs-motion=\"off\"]){:is(.agy-overlay,.surface-glass,[data-ag-cs-overview-shell=\"1\"],.animate-overview-panel,.ag-cs-nav-outline-popover,.ag-cs-ctx-menu,.ag-cs-ctx-toast,[data-testid=\"context-menu-popup\"],[data-testid=\"context-menu-submenu-popup\"],[data-testid=\"conversation-navigator-group-card\"],.aux-drawer-popup,.floating-comment-card,.agy-toast,.toast-root,[data-hover-card-popup],[data-peek-surface],[data-testid=\"side-question-panel\"],[role=\"menu\"],[role=\"listbox\"],[role=\"tooltip\"],div[role=\"dialog\"],.agy-fastpick,[data-testid=\"fastpick\"],[data-testid=\"slash-command-menu\"],.quick-input-widget,.agy-scroll-bottom,.agy-selection-pill){backdrop-filter:none!important}& :is(.agy-overlay,[data-testid=\"permissions-menu\"],[data-testid=\"context-menu-popup\"],[data-testid=\"context-menu-submenu-popup\"])::before,& :is([data-ag-cs-overview-shell=\"1\"],.animate-overview-panel)::before{backdrop-filter:none!important}& :is([data-testid=\"holiday-snow-overlay\"],.ag-cs-snow-shed-cv){display:none!important}}html[data-ag-cs-style]:is([data-ag-cs-perf-mode=\"performance\"],[data-ag-cs-motion=\"off\"]){--ag-cs-panel-bg:color-mix(in srgb,var(--vscode-editorWidget-background,var(--card,#18181D)) 96%,var(--background,#0D0F14));--ag-cs-popover-bg:color-mix(in srgb,var(--vscode-editorWidget-background,var(--card,#18181D)) 98%,var(--background,#0D0F14))}html[data-ag-cs-style][data-ag-cs-perf-mode=\"performance\"]{& :is([data-ag-overview-running=\"1\"],[data-ag-sp-running=\"1\"],[data-ag-cs-caustic=\"1\"],[data-ag-cs-fiber-camp])::after{animation:none!important}& [data-ag-cs-sonar=\"1\"]::after{animation:none!important}& [data-testid=\"conversation-view\"]::before{animation:none!important;animation-timeline:auto!important;opacity:0!important}& [data-ag-cs-sonar=\"1\"]{filter:none!important;animation:none!important}& .ag-cs-liftoff-veil{display:none!important}}\nhtml[data-ag-cs-style][data-ag-cs-blur-p=\"1\"]{& [data-testid=\"status-loading-spinner\"]::before,& [data-testid=\"input-cancel-button\"]::before,& [data-ag-cs-thought-streaming=\"1\"]::after,& [data-ag-cs-row-running=\"1\"]::before,& [data-ag-sub-running=\"1\"]::before,& [data-ag-overview-running=\"1\"]::after,& [data-ag-sp-running=\"1\"]::after,& [data-ag-cs-sonar=\"1\"]::after,& :is([data-agent-state-dot],[data-agent-state-caret],.agentStateCaret,.shimmer-text-mask,.shimmer-text-track,.shimmer-text-content,.skeleton-shimmer,.animate-spin,.animate-pulse,.animate-bounce,[data-ag-cs-sonar=\"1\"],.ag-cs-thinking-spark,.ag-cs-smooth-caret,[data-skeleton],[data-skeleton] .ag-cs-home-stat-value,[data-ag-cs-row-running=\"1\"]){animation-play-state:paused !important;}}\nhtml[data-ag-cs-style][data-ag-cs-doc-hidden=\"1\"] :is([data-testid=\"holiday-snow-overlay\"],[data-testid=\"holiday-frost-overlay\"],.ag-cs-snow-shed-cv){display:none!important}\nhtml[data-ag-cs-style] [data-ag-offscreen=\"1\"]{&,&::before,&::after,& [data-testid=\"status-loading-spinner\"]::before,& [data-agent-state-dot]:first-child{animation-play-state:paused!important}}\n@property --ag-origin-x{syntax:\"<length-percentage>\";inherits:false;initial-value:50%}@property --ag-origin-y{syntax:\"<length-percentage>\";inherits:false;initial-value:0%}@property --ag-row-i{syntax:\"<number>\";inherits:false;initial-value:0}@keyframes ag-cs-top-fade{0%{opacity:0}to{opacity:1}}@supports (animation-timeline:scroll()){html[data-ag-cs-style] [data-testid=\"conversation-view\"]::before{opacity:0;animation:ag-cs-top-fade linear both;animation-timeline:scroll(nearest block);animation-range:0px 28px}}\nhtml[data-ag-cs-style]{\n& svg[data-ag-cs-orig-svg]{display:none!important}\n& .ag-anim-icon{display:inline-block;flex-shrink:0;overflow:visible;vertical-align:middle;pointer-events:none;transform-origin:50% 50%;& :is(g,path,circle,rect,ellipse,line,polyline){transform-box:view-box}&.ag-icon-copy-check[data-icon-state=\"check\"] .ai-part-check{stroke:var(--success,#50A37B)}}\n&[data-ag-cs-composer=\"on\"] .surface-composer-card [data-testid=\"send-button\"][data-ag-cs-icon-injected]{& svg.ag-anim-icon{display:block!important}&::after{display:none!important}}\n&[data-ag-cs-motion=\"off\"]{\n--ag-ease-spring:linear;--ag-spring-sidebar:linear;--_sa:none;\n& .ag-cs-smooth-caret[data-ag-cs-caret-visible=\"1\"]{opacity:1!important;animation:none!important}\n& [data-testid=\"status-loading-spinner\"] [data-agent-state-dot]:first-child{opacity:.92!important;transform:none!important}\n& :is(.ag-cs-liftoff-veil,.ag-cs-sidebar-glide-pill),& :is([data-ag-cs-caustic=\"1\"],[data-ag-cs-fiber-camp],[data-ag-cs-sonar=\"1\"],[data-ag-cs-thought-streaming=\"1\"])::after{display:none!important}\n& .ag-prism-thought-chunk{opacity:1!important;filter:none!important}\n& [data-ag-sub-running=\"1\"]::before,& :is([data-ag-overview-running=\"1\"],[data-ag-sp-running=\"1\"])::after,& :is([data-testid=\"queued-messages-card\"],[data-testid=\"interaction-takeover-card\"],.agy-takeover-frame,[data-ag-cs-top-card=\"1\"],[data-testid=\"queued-messages-card\"] [data-ag-queued-act=\"1\"],[data-testid=\"overview-panel\"] [data-ag-ov-sec-anim],[data-ag-cs-overview-shell=\"1\"],.agy-overlay){animation:none!important;transition:none!important}\n}\n&[data-ag-cs-motion=\"subtle\"]{\n--ag-ease-spring:ease-out;--ag-spring-sidebar:ease-out;--ag-ease-out:ease-out;\n& :is(.ag-cs-liftoff-veil,.ag-cs-sidebar-glide-pill),& :is([data-ag-cs-caustic=\"1\"],[data-ag-cs-fiber-camp],[data-ag-cs-sonar=\"1\"],[data-ag-cs-thought-streaming=\"1\"])::after{display:none!important;animation:none!important}\n& :is(.ag-cs-thinking-spark,.ag-cs-home-chart-col,:is([data-testid=\"conversation-row-sidebar\"],.agy-sidebar-row)[data-ag-cs-row-running=\"1\"],[data-ag-cs-sonar=\"1\"],[data-ag-cs-liftoff-bubble=\"1\"],.ag-cs-stream-chunk,.ag-cs-code-scan,.ag-cs-thought-chunk,[data-testid=\"status-loading-spinner\"] [data-agent-state-dot]:first-child),& :is([data-testid=\"conversation-row-sidebar\"][data-ag-cs-row-running=\"1\"],.agy-sidebar-row[data-ag-cs-row-running=\"1\"],[data-ag-sub-running=\"1\"],[data-testid=\"input-cancel-button\"],[data-testid=\"status-loading-spinner\"])::before,& :is([data-ag-overview-running=\"1\"],[data-ag-sp-running=\"1\"])::after{animation:none!important;filter:none!important}\n& .ag-prism-thought-chunk{animation:ag-cs-subtle-in .18s ease-out both;filter:none!important}\n& :is(button,[role=\"button\"]:not(.ag-v2-mascot-actor):not([data-no-press-spring=\"1\"]),[role=\"menuitem\"],[role=\"option\"],.agy-overlay-item,.surface-composer-card,.ag-cs-thinking-spark,[data-testid=\"conversation-row-sidebar\"],[data-testid^=\"overview-panel-row-\"],[data-testid=\"sidebar-split\"]>div:first-child,.ag-cs-smooth-caret){transition-property:color,background-color,border-color,opacity!important;transition-duration:.12s!important;transition-timing-function:ease-out!important}\n& :is(button:not(.agy-scroll-bottom),[role=\"button\"]:not(.ag-v2-mascot-actor):not([data-no-press-spring=\"1\"])):is(:hover,:active){transform:none!important}\n& :is(.agy-overlay:not([data-hover-card-popup]),div[role=\"dialog\"]){animation:ag-cs-subtle-in .12s ease-out backwards}& :is([data-testid=\"queued-messages-card\"],[data-testid=\"interaction-takeover-card\"],.agy-takeover-frame,[data-ag-cs-top-card=\"1\"]){animation:ag-cs-subtle-in .15s ease-out both!important}\n}\n&:is([data-ag-cs-motion=\"standard\"],[data-ag-cs-motion=\"ultra\"],:not([data-ag-cs-motion])){\n--ag-ease-spring:cubic-bezier(.34,1.4,.64,1);\n& .ag-cs-sidebar-glide-pill{position:absolute;z-index:2;box-sizing:border-box;border-radius:var(--ag-cs-r-md);background-color:var(--_ss);box-shadow:var(--_sy);pointer-events:none;will-change:transform,opacity;animation:ag-cs-glide-fade .25s cubic-bezier(.22,1,.36,1) forwards}\n& .ag-cs-sidebar-glide-pill[data-ag-cs-glide-running=\"1\"]{background-image:var(--ag-cs-run-wash)}\n&[data-ag-cs-sidebar=\"off\"] .ag-cs-sidebar-glide-pill{display:none!important}\n& .ag-cs-sidebar-glide-pill::after{content:\"\";position:absolute;inset:6px auto 6px 4px;width:2.5px;border-radius:999px;background:var(--_sb);box-shadow:var(--_sg)}\n& .ag-cs-sidebar-glide-pill[data-ag-cs-glide-running=\"1\"]::after{background:var(--_rb);box-shadow:0 0 6px rgba(49,134,255,.35)}\n& .ag-cs-sidebar-glide-pill[data-ag-cs-glide-from-running=\"1\"]::before{content:\"\";position:absolute;inset:7px auto 7px 4px;width:2px;border-radius:999px;background:var(--_rb);box-shadow:0 0 6px #3186FF59;z-index:1;pointer-events:none;animation:ag-cs-glide-run-out .18s ease-out forwards}\n& .agy-overlay:not([data-hover-card-popup]){transform-origin:var(--ag-origin-x,50%) var(--ag-origin-y,0%);animation:ag-cs-lens-in .17s var(--ag-ease-out) backwards}\n& div[role=\"dialog\"]:not(.agy-overlay){animation:ag-cs-subtle-in .12s var(--ag-ease-out) backwards}\n& [data-ag-row-stagger=\"1\"]{animation:ag-cs-row-stagger .18s var(--ag-ease-out) clamp(0s,calc(var(--ag-row-i,0) * 16ms),.16s) backwards}\n& .ag-cs-stream-chunk{animation:ag-cs-stream-chunk .3s cubic-bezier(.22,1,.36,1) both}\n& .ag-cs-code-scan{filter:none!important;animation:ag-cs-code-scan .18s cubic-bezier(.2,.9,.3,1) both}\n& .ag-cs-thought-chunk{animation:ag-cs-stream-chunk .28s cubic-bezier(.22,1,.36,1) both}\n& .ag-prism-thought-chunk{animation:ag-prism-thought-chunk-in .32s cubic-bezier(.22,1,.36,1) both}\n& :is([data-testid=\"thinking-collapsible-trigger\"][aria-expanded=\"true\"]+div[data-ag-cs-thought-streaming=\"1\"],[data-ag-cs-thought-streaming=\"1\"]){position:relative!important;&::after{content:\"\"!important;position:absolute!important;left:-1.5px!important;bottom:2px!important;width:4px!important;height:10px!important;border-radius:999px!important;background:var(--_cb)!important;box-shadow:var(--_cs)!important;pointer-events:none!important;animation:ag-cs-comet-tip 1.1s ease-in-out infinite}}\n& [data-testid=\"thinking-collapsible-trigger\"][aria-expanded=\"false\"]+div[data-ag-cs-thought-streaming=\"1\"]::after{display:none!important}\n}\n&:is([data-ag-cs-motion=\"ultra\"],:not([data-ag-cs-motion])){\n& .ag-cs-liftoff-veil{position:fixed;inset:0;z-index:45;pointer-events:none;overflow:hidden}\n& .ag-cs-liftoff-ring,& .ag-cs-liftoff-veil:empty::before{--_m:radial-gradient(closest-side,#0000 60%,#000000F2 78%,#00000061 90%,#0000);content:\"\";position:absolute;left:var(--ag-lift-x,50%);top:var(--ag-lift-y,62%);width:300px;height:300px;margin:-150px 0 0 -150px;border-radius:50%;pointer-events:none;background:conic-gradient(from 180deg,#4285F4AD,#9B72CB9E,#EA43358F,#FBBC0499,#5CC6FCB3,#4285F4AD);mask-image:var(--_m);will-change:transform,opacity;animation:ag-cs-liftoff-ring .52s var(--ag-ease-out) forwards}\n& .ag-cs-liftoff-ring::after{content:\"\";position:absolute;inset:14%;border-radius:50%;border:1.25px solid #8CE0FF94;box-shadow:0 0 24px #4285F457}\n& [data-ag-cs-liftoff-bubble=\"1\"]{animation:ag-cs-liftoff-bubble .42s cubic-bezier(.18,1,.32,1) both}\n& :is([data-ag-cs-caustic=\"1\"],[data-ag-cs-fiber-camp]){position:relative}\n& [data-ag-cs-caustic=\"1\"]::after{content:\"\";position:absolute;inset:0 auto 0 0;width:38%;border-radius:inherit;pointer-events:none;z-index:6;opacity:0;background:linear-gradient(90deg,#0000,#8CE0FFCC 38%,#FFFFFFF5 50%,#FBBC04B3 62%,#0000) 0 0/100% 1px no-repeat,linear-gradient(115deg,#0000 8%,#4285F42E 28%,#9B72CB33 40%,#FFFFFF3D 50%,#EA433529 62%,#FBBC042E 74%,#0000 92%) 0 0/100% no-repeat;animation:ag-c-sw .88s cubic-bezier(.22,1,.36,1) forwards}\n& [data-ag-cs-fiber-camp]::after{content:\"\";position:absolute;inset:-1px;padding:1.5px;border-radius:inherit;pointer-events:none;z-index:8;contain:paint;opacity:0;transform:translateZ(0);mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);animation:ag-f-ob .45s cubic-bezier(.24,.82,.32,1) forwards}\n& [data-ag-cs-fiber-camp=\"antigravity\"]::after{background:conic-gradient(from 225deg,#4285F452,#4285F4 68deg,#9B72CB 138deg,#EA4335 208deg,#FBBC04 274deg,#FFF 326deg,#4285F452)}\n& [data-ag-cs-fiber-camp=\"gemini\"]::after{background:conic-gradient(from 225deg,#4285F438,#4285F4 96deg,#5CC6FC 204deg,#E8F8FF 304deg,#4285F438)}\n& [data-ag-cs-fiber-camp=\"claude\"]::after{background:conic-gradient(from 225deg,#E07D5B38,#E07D5B 96deg,#F6BD60 204deg,#FFF6E5 304deg,#E07D5B38)}\n& [data-ag-cs-fiber-camp=\"openai\"]::after{background:conic-gradient(from 225deg,#94A3B83D,#94A3B8 96deg,#E2E8F0 204deg,#FFF 304deg,#94A3B83D)}\n&[data-ag-cs-theme=\"light\"]{\n& .ag-cs-liftoff-ring,& .ag-cs-liftoff-veil:empty::before{background:conic-gradient(from 180deg,#2563EBDB,#7C3AEDD1,#DC2626C7,#D97706D1,#2563EBDB)}\n& .ag-cs-liftoff-ring::after{border:1.5px solid #2563EBA3;box-shadow:0 0 22px #7C3AED47}\n& [data-ag-cs-caustic=\"1\"]::after{background:linear-gradient(90deg,#0000,#2563EBE0 32%,#7C3AEDEB 46%,#EA4335E0 60%,#D97706E0 72%,#0000) 0 0/100% 1.5px no-repeat,linear-gradient(115deg,#0000 8%,#2563EB38 28%,#7C3AED3D 44%,#EA433533 60%,#D9770638 74%,#0000 92%) 0 0/100% no-repeat}\n& [data-ag-cs-fiber-camp=\"antigravity\"]::after{background:conic-gradient(from 225deg,#2563EB57,#2563EB 72deg,#7C3AED 152deg,#DC2626 232deg,#D97706 308deg,#2563EB57)}\n& [data-ag-cs-fiber-camp=\"gemini\"]::after{background:conic-gradient(from 225deg,#2563EB42,#2563EB 104deg,#7C3AED 216deg,#0284C7 308deg,#2563EB42)}\n& [data-ag-cs-fiber-camp=\"claude\"]::after{background:conic-gradient(from 225deg,#D9770640,#DC2626 104deg,#D97706 216deg,#B45309 308deg,#D9770640)}\n& [data-ag-cs-fiber-camp=\"openai\"]::after{background:conic-gradient(from 225deg,#4755693D,#475569 104deg,#1E293B 216deg,#2563EB 308deg,#4755693D)}\n& [data-ag-cs-sonar=\"1\"]::after{box-shadow:0 0 0 1.5px var(--_s1),0 4px 18px var(--_s2);animation-name:ag-cs-sonar-pulse-light}\n}\n&[data-ag-cs-accent=\"mono\"]{& .ag-cs-liftoff-ring,& .ag-cs-liftoff-veil:empty::before{background:conic-gradient(from 180deg,#CBD5E199,#94A3B885,#F1F5F9B8,#CBD5E199)!important}& .ag-cs-liftoff-ring::after{border-color:#E2E8F080!important;box-shadow:0 0 18px #CBD5E13D!important}& [data-ag-cs-caustic=\"1\"]::after{background:linear-gradient(90deg,#0000,#CBD5E1BF 42%,#F8FAFCEB 50%,#0000) 0 0/100% 1px no-repeat!important}& [data-ag-cs-fiber-camp]::after{background:conic-gradient(from 225deg,#94A3B83D,#E2E8F0 180deg,#94A3B83D)!important}}\n& [data-ag-cs-sonar=\"1\"]{position:relative;border-radius:var(--ag-cs-r-md)!important;&::after{content:\"\";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:2;opacity:0;box-shadow:0 0 0 1.25px var(--_s1),0 0 22px -4px var(--_s2);background:var(--_s3);animation:ag-cs-sonar-pulse .7s ease-out forwards}}\n&:is([data-ag-cs-palette=\"warm\"],[data-ag-cs-palette=\"host\"],[data-ag-cs-light-preset=\"alabaster\"],[data-ag-cs-accent=\"cobalt\"],[data-ag-cs-accent=\"iris\"],[data-ag-cs-accent=\"amber\"],[data-ag-cs-accent=\"mono\"]) [data-ag-cs-sonar=\"1\"]::after{animation-name:ag-sp-t}\n}}\nhtml[data-ag-cs-style] [data-ag-cs-rz=\"1\"]{transition:none !important;}\nhtml.ag-th-sw:not(#_):not(#_) :is(div,span,p,a,button,svg,section,article,main,aside,header,footer,nav,ul,ol,li,pre,code,input,textarea,canvas){transition:none!important;view-transition-name:none!important}\nhtml[data-ag-cs-style]:not(#_) :is(.no-transitions,.no-transitions :is(div,span,p,a,button,svg,path,circle,section,article,aside,header,footer,main,nav,ul,ol,li,pre,code,input,textarea,select,label,img,canvas,table,tr,td,th,kbd)){transition:none!important;animation:none!important}\n:root::highlight(ag-stream-f0){color:var(--ag-stream-f0)}:root::highlight(ag-stream-f1){color:var(--ag-stream-f1)}:root::highlight(ag-stream-f2){color:var(--ag-stream-f2)}:root::highlight(ag-stream-f3){color:var(--ag-stream-f3)}:root::highlight(ag-stream-f4){color:var(--ag-stream-f4)}\n@keyframes ag-cs-subtle-in{0%{opacity:0}to{opacity:1}}@keyframes ag-f-in{0%{opacity:0;transform:translate3d(0,-4px,0)}to{opacity:1;transform:none}}@keyframes ag-cs-lens-in{0%{opacity:0;transform:translate3d(0,4px,0) scale(.985)}to{opacity:1;transform:none}}@keyframes ag-cs-row-stagger{0%{opacity:0;transform:translate3d(0,4px,0)}to{opacity:1;transform:none}}@keyframes ag-cs-liftoff-ring{0%{opacity:0;transform:translate3d(0,4px,0) scale(.28)}22%{opacity:.94}to{opacity:0;transform:translate3d(0,-14px,0) scale(2.35)}}\n@keyframes ag-cs-liftoff-bubble{0%{opacity:0;transform:translate3d(0,18px,0) scale(.985)}to{opacity:1;transform:none}}@keyframes ag-c-sw{0%{opacity:0;transform:translate3d(162%,0,0)}14%{opacity:1}82%{opacity:.92}to{opacity:0;transform:none}}@keyframes ag-f-ob{0%{opacity:0;transform:scale(.988)}18%{opacity:1;transform:scale(1.004)}78%{opacity:.92;transform:scale(1)}to{opacity:0;transform:scale(1.008)}}\n@keyframes ag-sp-t{0%{opacity:0;transform:scale(.992)}24%{opacity:1;transform:scale(1)}to{opacity:0;transform:scale(1.008)}}\n@keyframes ag-cs-sonar-pulse{0%{opacity:0;transform:scale(.992)}24%{opacity:1;transform:scale(1)}to{opacity:0;transform:scale(1.008)}}\n@keyframes ag-cs-sonar-pulse-light{0%{opacity:0;transform:scale(.992)}24%{opacity:1;transform:scale(1)}to{opacity:0;transform:scale(1.008)}}\n@keyframes ag-cs-stream-chunk{0%{opacity:0;transform:translate3d(0,2.5px,0)}to{opacity:1;transform:translate3d(0,0,0)}}@keyframes ag-cs-code-scan{0%{opacity:0;transform:translate3d(-3px,0,0)}to{opacity:1;transform:translate3d(0,0,0)}}@keyframes ag-prism-thought-chunk-in{0%{opacity:.08}68%{opacity:.94}100%{opacity:1}}@keyframes ag-cs-comet-tip{0%,to{opacity:.78;transform:scaleY(.92)}50%{opacity:1;transform:scaleY(1.12)}}@keyframes ag-cs-diff-unfold{0%{opacity:0;transform:translate3d(0,-5px,0) scaleY(.97)}to{opacity:1;transform:translate3d(0,0,0) scaleY(1)}}@keyframes ag-cs-diff-fold{0%{opacity:1;transform:translate3d(0,0,0) scaleY(1)}to{opacity:0;transform:translate3d(0,-4px,0) scaleY(.97)}}\n@keyframes ag-cs-queued-in{0%{opacity:0;transform:translate3d(0,12px,0) scale(.96,.88)}62%{opacity:1;transform:translate3d(0,-2px,0) scale(1.01,1.02)}to{opacity:1;transform:translate3d(0,0,0) scale(1,1)}}@keyframes ag-q-o{0%{opacity:1;transform:translate3d(0,0,0) scale(1,1)}35%{opacity:.9;transform:translate3d(0,-2px,0) scale(1.01,.98)}to{opacity:0;transform:translate3d(0,8px,0) scale(.96,.88)}}@keyframes ag-cs-glide-fade{0%{opacity:.96}72%{opacity:.92}to{opacity:0}}@keyframes ag-cs-glide-run-out{0%{opacity:1}to{opacity:0}}\n#ag-prism-overlay-portal{position:fixed;inset:0;pointer-events:none;z-index:9990;contain:layout style}\n:is(.ag-cs-ctx-menu,.ag-cs-ctx-toast){position:fixed;box-sizing:border-box;border-radius:var(--ag-cs-r-lg);background:var(--ag-cs-popover-bg,var(--card)) var(--_sh);border:1px solid var(--ag-cs-border-2);box-shadow:inset 0 1px 0 var(--ag-cs-specular),var(--_cx);color:var(--foreground);font:12.5px/1.35 var(--font-sans,system-ui,sans-serif)}\n.ag-cs-ctx-menu{\n--_sc:color-mix(in srgb,var(--primary,#669DF6) 11%,#0000);z-index:9990;min-width:228px;max-width:296px;padding:6px;backdrop-filter:blur(16px) saturate(140%);user-select:none;outline:0;pointer-events:auto;contain:layout style;animation:ag-cs-lens-in .13s var(--ag-ease-spring) both;\n& :is(p,span,footer){white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n&>p{margin:0 2px 5px;padding:5px 8px;border-radius:var(--ag-cs-r-md);background:var(--ag-cs-hover-wash);border-left:2px solid var(--primary);color:var(--secondary-foreground);font-size:11.5px}\n&>:is(hr,[role=\"separator\"]){height:1px;border:0;margin:4px 6px;background:linear-gradient(90deg,#0000,var(--_kd) 12%,var(--_kd) 88%,#0000)}\n&>button{appearance:none;width:100%;height:30px;padding:0 8px;border:0;border-radius:var(--ag-cs-r-md);background:0 0;color:inherit;font:inherit;font-weight:500;text-align:left;display:flex;align-items:center;gap:8px;cursor:pointer;outline:0;transition:var(--_t1);&:is(:hover,[data-active=\"1\"],:focus-visible){background:var(--ag-cs-hover-wash)}&.is-primary{background:var(--_sc);box-shadow:inset 0 0 0 1px var(--_s2);&:is(:hover,[data-active=\"1\"],:focus-visible){background:var(--_s2);box-shadow:inset 0 0 0 1px var(--_s1)}& kbd{color:var(--primary);background:var(--_sc);border-color:var(--_s2)}}&:is(.is-primary,:hover,[data-active=\"1\"]) svg{color:var(--primary)}}\n& svg{width:14px;height:14px;flex:none;fill:none;stroke:currentColor;stroke-width:1.45;stroke-linecap:round;stroke-linejoin:round;color:var(--muted-foreground);transition:color .11s}\n& span{flex:1;min-width:0}\n& kbd{flex:none;height:18px;padding:0 6px;border-radius:999px;display:inline-flex;align-items:center;font:500 10.5px/1 var(--ag-cs-mono-stack);color:var(--secondary-foreground);background:var(--ag-cs-pill-bg);border:1px solid var(--ag-cs-border-1)}\n&>footer{margin-top:4px;padding:4px 8px 2px;border-top:1px solid var(--ag-cs-border-1);color:var(--muted-foreground);font-size:10.5px;opacity:.78}\n}\n.ag-cs-ctx-toast{left:50%;bottom:24px;transform:translateX(-50%);z-index:9995;max-width:min(420px,calc(100vw - 32px));padding:8px 14px;font-weight:500;pointer-events:none;animation:ag-cs-subtle-in .15s var(--ag-ease-out) both;&[data-tone=\"warn\"]{border-color:var(--warning,#F2B84B)}&[data-tone=\"ok\"]{border-color:var(--success,#50A37B)}}\nhtml[data-ag-cs-style][data-ag-cs-motion=\"off\"] :is(.ag-cs-ctx-menu,.ag-cs-ctx-toast,.ag-cs-ctx-menu :is(button,svg)){animation:none!important;transition:none!important;backdrop-filter:none!important}\n@media (prefers-reduced-motion:reduce){:root:not([data-ag-cs-ignore-rm=\"1\"]){&[data-ag-cs-style]{--_sa:none}&[data-ag-cs-style][data-ag-cs-composer=\"on\"] :is([data-ag-cs-prism-box=\"1\"]:not([data-ag-cs-prism-reflect=\"bottom\"],[data-ag-cs-prism-reflect=\"top\"]),[data-ag-cs-prism-box=\"1\"] .surface-composer-card)::before{background:linear-gradient(135deg,#4285F46B,#9B72CB52,#EA433538,#0000 68%)}& .ag-cs-orch-track::after{background:linear-gradient(120deg,#FFFFFF61,#4285F440 45%,#0000 80%)}& :is(.ag-cs-thinking-spark,.ag-cs-home-chart-col,.ag-cs-settings-fold-body,[data-testid=\"status-loading-spinner\"] [data-agent-state-dot]:first-child,:is([data-testid=\"conversation-row-sidebar\"],.agy-sidebar-row)[data-ag-cs-row-running=\"1\"]),& :is([data-testid=\"input-cancel-button\"],[data-testid=\"status-loading-spinner\"],[data-testid=\"conversation-row-sidebar\"][data-ag-cs-row-running=\"1\"],.agy-sidebar-row[data-ag-cs-row-running=\"1\"],[data-ag-sub-running=\"1\"])::before,& :is([data-ag-overview-running=\"1\"],[data-ag-sp-running=\"1\"])::after{animation:none!important}& :is(.ag-cs-ctx-menu,.ag-cs-ctx-toast){animation:none!important;transition:none!important}&:not([data-ag-cs-motion=\"ultra\"],[data-ag-cs-motion=\"standard\"]){& :is(.ag-cs-liftoff-ring,.ag-cs-sidebar-glide-pill,[data-ag-cs-liftoff-bubble=\"1\"],[data-ag-cs-sonar=\"1\"],.ag-cs-stream-chunk,.ag-cs-code-scan,.ag-cs-thought-chunk,.ag-prism-thought-chunk,.agy-overlay,[data-ag-cs-overview-shell=\"1\"],div[role=\"dialog\"],[data-ag-row-stagger=\"1\"],[data-testid=\"queued-messages-card\"],[data-testid=\"interaction-takeover-card\"],[data-ag-cs-top-card=\"1\"],[data-ag-queued-act=\"1\"],[data-ag-ov-sec-anim]),& :is(.ag-cs-liftoff-veil:empty,.ag-cs-sidebar-glide-pill[data-ag-cs-glide-from-running=\"1\"])::before,& :is([data-ag-cs-caustic=\"1\"],[data-ag-cs-fiber-camp],[data-ag-cs-sonar=\"1\"],[data-ag-cs-thought-streaming=\"1\"])::after{animation:none!important;filter:none!important}}}}\nhtml[data-ag-cs-style]{\n& :is(.agy-fastpick,[data-testid=\"fastpick\"],[data-testid=\"slash-command-menu\"],.quick-input-widget){border-radius:var(--nux-radius-lg,var(--ag-cs-r-lg))!important;background-color:var(--ag-cs-tonal-4)!important;background-image:var(--_sh)!important;backdrop-filter:blur(16px) saturate(140%)!important;border:1px solid var(--ag-cs-border-2)!important;box-shadow:var(--_sp),var(--_gs)!important;overflow:hidden}\n& :is(.agy-fastpick,[data-testid=\"slash-command-menu\"],.quick-input-widget) :is(input[type=\"text\"],input[type=\"search\"],input:not([type])){border-radius:var(--ag-cs-r-md)!important;background:var(--ag-cs-tonal-0)!important;border:1px solid var(--ag-cs-border-1)!important;box-shadow:inset 0 1px 2px #00000038!important;color:var(--foreground)!important;padding-inline:10px!important;outline:0!important;transition:box-shadow .14s ease,border-color .14s ease!important;&:is(:focus,:focus-within){border-color:color-mix(in srgb,var(--primary) 52%,#0000)!important;box-shadow:var(--_fh2)!important}}\n& :is(kbd,.agy-shortcut-keycap){display:inline-flex;align-items:center;justify-content:center;border:1px solid var(--ag-cs-border-1)!important;border-radius:var(--ag-cs-r-sm)!important;background:var(--onyx-key,var(--ag-cs-tonal-3))!important;color:var(--secondary-foreground)!important;font-family:var(--ag-cs-mono-stack);font-weight:500;font-variant-numeric:tabular-nums;box-shadow:var(--_sp)!important}\n& kbd{min-width:19px;height:19px;padding:0 5px;font-size:10.5px;line-height:1}\n& .surface-opaque{background-color:var(--ag-cs-tonal-3)!important;background-image:var(--_sh)!important;border:1px solid var(--ag-cs-border-1)!important;box-shadow:var(--_bs)!important;color:var(--foreground);transition:var(--_t2)!important}\n& :is(button.surface-opaque:hover,.reactTooltipComponentarrow){background:var(--ag-cs-tonal-4)!important;border-color:var(--ag-cs-border-2)!important}\n& :is(.agy-overlay-item,[role=\"menuitem\"],[role=\"menuitemcheckbox\"],[role=\"menuitemradio\"],[data-testid=\"slash-command-menu\"] [role=\"option\"],.agy-fastpick [role=\"option\"]):not(.ag-cs-ctx-item):not(.ag-cs-diff-ctx-item):not([data-ces-orch-row=\"1\"]):not([data-testid=\"orchestrator-picker-row\"]){position:relative;border-radius:8px!important;transition:var(--_t1),box-shadow .12s ease,var(--_ts)!important;&:is(:hover,[data-highlighted]){background:#DAE4FF0F!important;box-shadow:inset 0 0 0 1px #E2ECFF11,inset 0 1px 0 #FFFFFF0E!important;color:var(--foreground)!important}&:not([role=\"menuitemcheckbox\"]):is([data-selected=\"true\"],[data-selected=\"\"],.selected,[aria-selected=\"true\"],[aria-checked=\"true\"]){background:#9CC0FF18!important;color:var(--foreground)!important;font-weight:500;box-shadow:inset 0 0 0 1px #C4DAFF17,inset 0 1px 0 #EEF5FF14!important;&::before{content:\"\";position:absolute;left:3px;top:6px;bottom:6px;width:2px;border-radius:999px;background:var(--_sb);pointer-events:none}}&:active:not(.ces-knob){transform:scale(.99)!important}}\n& .agy-overlay .agy-overlay-item{min-height:30px!important;padding:4px 9px!important;border-radius:8px!important;gap:8px!important}\n& .agy-overlay [role=\"menuitemcheckbox\"]:not(.ag-cs-ctx-item):not(.ag-cs-diff-ctx-item):not([data-ces-orch-row=\"1\"]):not([data-testid=\"orchestrator-picker-row\"]){background:0 0!important;box-shadow:none!important;color:var(--muted-foreground)!important;&::before{display:none!important}&:is([aria-checked=\"true\"],[data-checked]){color:var(--foreground)!important;font-weight:500;& svg{opacity:.92!important}}}\n& :is(.agy-overlay,[role=\"menu\"]:not(.ag-cs-ctx-menu):not(.ag-cs-diff-ctx-menu)) [role=\"separator\"]{height:1px!important;margin:4px 8px!important;border:0!important;background:linear-gradient(90deg,#0000,#DCE8FF18 14%,#DCE8FF18 86%,#0000)!important}\n& .bg-diffEditor-insertedLineBackground,& :is(.monaco-diff-editor,[data-testid=\"changed-files-card\"]) :is(.line-insert,.diff-line-add,[data-diff=\"add\"]){background:var(--_al)!important;box-shadow:inset 1.5px 0 0 #34A853!important}\n& .bg-diffEditor-insertedTextBackground,& :is(.monaco-diff-editor,[data-testid=\"changed-files-card\"]) :is(.char-insert,.diff-word-add){background:var(--_aw2)!important;border-radius:2px}\n& .bg-diffEditor-removedLineBackground,& :is(.monaco-diff-editor,[data-testid=\"changed-files-card\"]) :is(.line-delete,.diff-line-del,[data-diff=\"del\"]){background:var(--_dl)!important;box-shadow:inset 1.5px 0 0 #EA4335!important}\n& .bg-diffEditor-removedTextBackground,& :is(.monaco-diff-editor,[data-testid=\"changed-files-card\"]) :is(.char-delete,.diff-word-del){background:var(--_dw2)!important;border-radius:2px}\n& :is(.monaco-diff-editor,[data-testid=\"changed-files-card\"]){& button:is([data-diff-action=\"accept\"],[aria-label*=\"Accept\" i]:not(.ces-knob),[data-diff-action=\"reject\"],[aria-label*=\"Reject\" i]:not(.ces-knob)){height:24px!important;min-height:24px!important;padding:0 9px!important;border-radius:var(--ag-cs-r-sm)!important;font-size:11.5px!important;font-weight:500!important;box-shadow:var(--_sp)!important;transition:background-color .12s ease,var(--_ts)!important;&:active{transform:scale(.97)!important}}& button:is([data-diff-action=\"accept\"],[aria-label*=\"Accept\" i]:not(.ces-knob)){background:#34A85321!important;border:1px solid #34A85352!important;color:#46B969!important;&:hover{background:#34A85338!important}}& button:is([data-diff-action=\"reject\"],[aria-label*=\"Reject\" i]:not(.ces-knob)){background:#EA43351C!important;border:1px solid #EA43354D!important;color:#EF6B60!important;&:hover{background:#EA433533!important}}}\n& [data-testid=\"permissions-menu\"]{padding:5px!important;min-width:240px!important;& :is([data-testid=\"permissions-project-options\"],[data-testid^=\"permissions-preset-option-\"]){border:0!important;box-shadow:none!important}& [data-testid=\"permissions-project-options\"]{background:0 0!important;padding:0!important;display:flex;flex-direction:column;gap:2px;&>div:first-child{padding:4px 9px 5px!important;font-size:11px!important;letter-spacing:.02em;color:var(--secondary-foreground)!important;opacity:.72}}& [data-testid^=\"permissions-preset-option-\"]{position:relative;border-radius:8px!important;padding:8px 10px!important;transition:var(--_t4)!important;&::before{display:none!important}&:is(:hover,[data-highlighted]){background:#DAE4FF0D!important}&[data-ag-perm-selected=\"1\"]{background:#9CC0FF16!important;box-shadow:inset 0 0 0 1px #C4DAFF16!important}}& [data-testid=\"permissions-default-tag\"]>:is(span,button){background:#FFFFFF0B!important;border:1px solid #DAE4FF14!important;border-radius:999px!important;padding:0 6px!important;height:17px!important;color:var(--muted-foreground)!important;font-size:10px!important}& [data-testid=\"permissions-sandbox-hint\"],& [data-ag-perm-sandbox-sep=\"1\"]{display:none!important}}\n& [data-testid=\"title-menu-bar-item\"]{border-radius:var(--ag-cs-r-sm)!important;border:1px solid #0000!important;color:var(--secondary-foreground)!important;transition:var(--_t2),box-shadow .12s ease,transform .11s var(--ag-ease-spring)!important;&:is(:hover,[data-popup-open]){background:var(--ag-cs-hover-wash)!important;border-color:var(--_kb)!important;box-shadow:var(--_sp)!important;color:var(--foreground)!important}&:active{transform:scale(.97)!important}}\n& [data-testid=\"breadcrumb-segment\"]{padding:2px 6px;border-radius:var(--ag-cs-r-sm);color:var(--muted-foreground);transition:var(--_t1);&:last-of-type{color:var(--foreground);font-weight:500}&:hover{background:var(--ag-cs-hover-wash);color:var(--foreground)}}\n& .ag-cs-sb-more-wrap{display:flex;flex-direction:column;gap:2px;margin-top:1px}\n& .ag-cs-sb-more-btn{appearance:none;width:100%;height:30px;min-height:30px;padding:0 8px;border:0;border-radius:var(--ag-cs-r-md);background:0 0;color:var(--muted-foreground);font-family:var(--font-sans);font-size:12.5px;font-weight:450;display:flex;align-items:center;justify-content:space-between;gap:8px;cursor:pointer;transition:var(--_t1);&:hover{background:var(--_sv);color:var(--foreground)}& .ag-cs-sb-more-lead{display:inline-flex;align-items:center;gap:8px;min-width:0}& svg{width:14px;height:14px;flex-shrink:0;opacity:.76}& .ag-cs-sb-more-chev{display:inline-flex;transition:transform .18s var(--ag-ease-out),opacity .14s ease;opacity:.62}&[aria-expanded=\"true\"] .ag-cs-sb-more-chev{transform:rotate(180deg);opacity:.95}}\n& [data-ag-sb-more-item=\"1\"]{position:relative;margin-left:6px;animation:ag-cs-subtle-in .15s var(--ag-ease-out);&::before{content:\"\";position:absolute;left:2px;top:4px;bottom:4px;width:1px;background:linear-gradient(#0000,var(--ag-cs-border-2) 25%,var(--ag-cs-border-2) 75%,#0000);pointer-events:none}}\n& [data-testid=\"conversation-row-history\"]{position:relative;border-radius:var(--ag-cs-r-md)!important;border:0!important;border-bottom:1px solid color-mix(in srgb,var(--foreground) 5%,#0000)!important;padding:10px 10px 10px 14px!important;transition:var(--_t1)!important;&:last-child{border-bottom-color:#0000!important}&::before{content:\"\";position:absolute;left:3px;top:9px;bottom:9px;width:1.5px;border-radius:999px;background:0 0;opacity:0;transition:opacity .14s ease,background-color .14s ease;pointer-events:none}&:hover{background:var(--ag-cs-tonal-2)!important;color:var(--foreground)!important;--row-bg:var(--ag-cs-tonal-2);&::before{opacity:.58;background:linear-gradient(#0000,var(--primary) 30%,var(--primary) 70%,#0000)}}&[data-selected=\"true\"]{background:var(--ag-cs-tonal-3)!important;color:var(--foreground)!important;box-shadow:var(--_sp)!important;--row-bg:var(--ag-cs-tonal-3);&::before{opacity:1;width:2px;background:var(--_sb);box-shadow:var(--_sg)}}& .agy-row-actions{background:linear-gradient(90deg,#0000,var(--row-bg,var(--background)) 30%,var(--row-bg,var(--background)))!important}}\n& .agy-status-overflow{border-radius:var(--ag-cs-r-sm)!important;border:1px solid var(--ag-cs-border-1)!important;background:var(--ag-cs-tonal-2)!important;color:var(--muted-foreground)!important;font-family:var(--ag-cs-mono-stack);font-size:11px;font-variant-numeric:tabular-nums}\n& :is(.agy-card,.agy-callout,.agy-tip-card,.comment-card,.agy-sidebar-raised){border-radius:var(--ag-cs-r-md)!important;background:var(--ag-cs-tonal-2)!important;border:1px solid var(--ag-cs-border-1)!important;box-shadow:var(--_bs)!important}\n& div[role=\"dialog\"] :is(.agy-card,.rounded-xl.bg-card),& #ag-cs-settings-sec .divide-y{border-radius:12px!important;background:var(--_k0)!important;border:1px solid var(--_kb)!important;box-shadow:inset 0 1px 0 #FFFFFF0D!important;--border:var(--_kd);--card-border:var(--_kb);&.divide-y{&>:not([hidden]){transition:background-color .12s ease;&:hover{background:#FFFFFF04}}&>:not([hidden])~:not([hidden]){border-top:0!important;position:relative;&::before{content:\"\";position:absolute;left:14px;right:14px;top:0;height:1px;background:linear-gradient(90deg,#0000,var(--_kd) 6%,var(--_kd) 94%,#0000);pointer-events:none}}}}\n& :is(.agy-callout,.agy-tip-card){position:relative;padding-left:13px!important;&::before{content:\"\";position:absolute;left:0;top:5px;bottom:5px;width:2px;border-radius:999px;background:var(--_sb);pointer-events:none}}\n& [data-testid=\"ask-question-writein\"]{background:0 0!important;border:0!important;box-shadow:none!important;color:var(--foreground)!important;outline:0!important}\n& :is([data-testid=\"permission-target-editor\"],.agy-field,.agy-textarea),& [data-ag-cs-settings-dlg=\"1\"] :is(input:not([type=\"checkbox\"],[type=\"radio\"],[type=\"range\"]),select,textarea):not(:where(#ag-cs-settings-sec :is(input,select,textarea))){border-radius:var(--ag-cs-r-md)!important;background:var(--ag-cs-tonal-0)!important;border:1px solid var(--ag-cs-border-1)!important;color:var(--foreground)!important;outline:0!important;transition:border-color .12s ease,box-shadow .12s ease!important;&:is(:focus,:focus-within){border-color:color-mix(in srgb,var(--primary) 54%,var(--ag-cs-border-2))!important;box-shadow:var(--_fh2)!important}}\n& .agy-select-trigger,& :is(.agy-dialog,div[role=\"dialog\"]) :is(.agy-select-trigger,input.agy-field){border-radius:8px!important;background:var(--_k1)!important;border:1px solid #FFFFFF0D!important;color:var(--foreground)!important;box-shadow:var(--_kw)!important;transition:var(--_t2),box-shadow .12s ease!important;&:is(:hover,:focus){background:#18191F!important;border-color:#FFFFFF1C!important}&:focus-visible{box-shadow:var(--_fh2)!important}}\n& [data-slot=\"toggle-group\"],& #ag-cs-settings-sec [role=\"group\"]:not([data-ui-kind=\"switch\"]){padding:2.5px!important;border-radius:8px!important;background:var(--_k1)!important;border:1px solid #FFFFFF0C!important;box-shadow:var(--_kw)!important;&>button{position:relative;border-radius:6px!important;padding:0 10px!important;color:var(--secondary-foreground);transition:var(--_t3),box-shadow .14s ease!important;&:hover:not([data-pressed]){background:#FFFFFF0B!important;color:var(--foreground)}}&>button:not([data-pressed])+button:not([data-pressed])::before{content:\"\";position:absolute;left:-1px;top:6px;bottom:6px;width:1px;background:#FFFFFF12;pointer-events:none}&>button[data-pressed]{background:var(--_k2)!important;color:var(--foreground)!important;box-shadow:var(--_ks2)!important;font-weight:500}}\n& :is([data-testid=\"running-row\"],[data-testid=\"background-task-row\"]){border-radius:var(--ag-cs-r-sm)!important;font-variant-numeric:tabular-nums;transition:background-color .12s ease;&:hover{background:var(--ag-cs-hover-wash)!important}}\n& :is([data-testid=\"subagent-stop\"],[data-testid=\"revert-button\"]){border-radius:var(--ag-cs-r-sm)!important;border:1px solid #0000!important;color:var(--muted-foreground)!important;transition:var(--_t2)!important;&:hover{color:#F28B82!important}}\n& [data-testid=\"subagent-stop\"]:hover{background:#EA43351F!important;border-color:#EA433547!important}\n& .code-block{border-radius:var(--ag-cs-r-sm)}\n& .code-line.selected{background:var(--_tw)!important}\n& .code-line.active-commenting{background:color-mix(in srgb,var(--primary) 12%,#0000)!important;box-shadow:inset 2px 0 0 var(--primary)!important}\n& .xterm{background:var(--ag-cs-tonal-0)!important}&[data-ag-prism-wallpaper=\"on\"] .xterm{background:#0B0B0ED9!important;color:#F2F2F5!important}\n& .xterm-scrollable-element>.scrollbar{background:0 0!important;&>.slider{background:var(--_s8)!important;border-radius:999px!important;transition:background-color .12s ease!important;&:hover{background:var(--_s9)!important}}}\n& .proceed-button{background-color:var(--_k2)!important;border:1px solid #FFFFFF18!important;border-radius:8px!important;color:var(--foreground)!important;box-shadow:inset 0 1px 0 #FFFFFF17,0 1px 2px #00000047!important;height:27px!important;padding-inline:10px!important;font-size:12.5px!important;font-weight:500!important;transition:var(--_t4),box-shadow .14s ease,var(--_ts)!important;&:hover{background-color:#2A2C35!important;border-color:#FFFFFF26!important;box-shadow:inset 0 1px 0 #FFFFFF21,inset 0 -1px 0 color-mix(in srgb,var(--primary) 42%,#FFFFFF2E),0 3px 10px -3px color-mix(in srgb,var(--primary) 26%,#0000006B)!important}&:active{transform:scale(.97)!important}}\n& .agy-aux-tab{position:relative;color:var(--muted-foreground)!important;transition:var(--_t1)!important;&:is([aria-selected=\"true\"],[data-active=\"true\"],[data-state=\"active\"]){color:var(--foreground)!important;font-weight:500;&::after{content:\"\";position:absolute;inset:auto 8px 1px;height:2px;border-radius:999px;background:var(--_sb);box-shadow:var(--_sg);pointer-events:none}}}\n& [data-testid=\"empty-file-open-button\"]{border-radius:var(--ag-cs-r-md)!important;background:var(--ag-cs-tonal-2)!important;border:1px solid var(--ag-cs-border-1)!important;color:var(--secondary-foreground)!important;box-shadow:var(--_bs)!important;transition:var(--_t2)!important;&:hover{background:var(--_tw)!important;border-color:var(--ag-prism-b38)!important;color:var(--foreground)!important}}\n& :is(.agy-inset-shell,[data-tiling-pane],[data-side-panel-strip]):not([data-has-browser-hole=\"true\"]){border-color:var(--ag-cs-border-1)!important;--sash-line:var(--ag-cs-border-1)!important}\n& :is([data-peek-surface]:not([data-has-browser-hole=\"true\"]),.floating-comment-card){border-radius:var(--ag-cs-r-lg)!important;background-color:var(--ag-cs-popover-bg,var(--card))!important;background-image:var(--_sh)!important;backdrop-filter:blur(16px) saturate(135%)!important;border:1px solid var(--ag-cs-border-2)!important;box-shadow:var(--ag-cs-surface-sh)!important}\n& [data-testid=\"tiling-splitter\"]{position:relative!important;background:transparent!important;box-shadow:none!important;&::before{content:\"\";position:absolute;inset-block:0;left:50%;width:1px;transform:translateX(-50%);pointer-events:none;background-color:var(--ag-cs-border-1);opacity:.72;transition:background-color .14s ease,box-shadow .14s ease,opacity .14s ease,width .14s ease,height .14s ease}&:is([data-orientation=\"horizontal\"],[aria-orientation=\"horizontal\"],.cursor-row-resize)::before{top:50%;bottom:auto;inset-inline:0;width:auto;height:1px;transform:translateY(-50%)}&:is(:hover,:active,[data-dragging]:not([data-dragging=\"false\"])){background:0 0!important;box-shadow:none!important;&::before{width:2px;opacity:1;background-color:var(--sash-glow,var(--ag-prism-g42));box-shadow:0 0 8px var(--sash-glow,color-mix(in srgb,var(--primary) 36%,#0000))}}&:is([data-orientation=\"horizontal\"],[aria-orientation=\"horizontal\"],.cursor-row-resize):is(:hover,:active,[data-dragging]:not([data-dragging=\"false\"]))::before{width:auto;height:2px}}\n& [data-sash-handle]{background:0 0!important;box-shadow:none!important;& .bg-border{width:1px!important;opacity:0!important;background:var(--sash-glow,var(--ag-prism-g42))!important;transition:opacity .14s ease,box-shadow .14s ease!important}&:is(:hover,:active) .bg-border{width:1.5px!important;opacity:.72!important;box-shadow:0 0 8px var(--sash-glow,color-mix(in srgb,var(--primary) 36%,#0000))!important}}\n& .pdf-toolbar{background:var(--sdk-toolbar-bg,var(--ag-cs-tonal-2))!important;background-image:var(--_sh)!important;border-bottom:1px solid var(--sdk-border,var(--ag-cs-border-1))!important;color:var(--foreground)!important}\n& .pdf-sidebar{background:var(--sdk-sidebar-bg,var(--sidebar))!important;border-color:var(--sdk-border,var(--ag-cs-border-1))!important}\n& .floating-comment-card{border-radius:var(--ag-cs-r-md)!important;color:var(--foreground)!important}\n& .agy-user-bubble-header{padding:4px 10px;border-bottom:1px solid var(--ag-cs-border-1);background:color-mix(in srgb,var(--foreground) 3%,#0000);color:var(--secondary-foreground);font-size:11.5px;font-weight:500}\n& [data-testid=\"user-message-actions\"]{gap:4px;transition:opacity .14s}\n& [data-testid=\"revert-button\"]:hover{background:#EA43351A!important;border-color:#EA43353D!important}\n& [data-testid=\"cascade-system-message-toolbar\"]{gap:2px;& button{border-radius:var(--ag-cs-r-sm)!important;color:var(--muted-foreground)!important;transition:var(--_t1)!important}}& :is(.agy-aux-tab,[data-testid=\"cascade-system-message-toolbar\"] button):hover{background:var(--ag-cs-hover-wash)!important;color:var(--foreground)!important}\n& .agy-scroll-bottom{contain:layout style paint;z-index:24!important;border-radius:9px!important;background-color:var(--ag-cs-popover-bg,#14161CEB)!important;background-image:var(--_sh)!important;backdrop-filter:blur(16px) saturate(140%)!important;border:0!important;color:var(--secondary-foreground)!important;box-shadow:var(--_sp),inset 0 0 0 1px var(--ag-cs-border-2),var(--_gs)!important;transition:opacity .3s var(--ease-expo-out),transform .3s var(--ease-expo-out),translate .16s var(--ag-ease-spring),scale .12s var(--ag-ease-spring),var(--_t3)!important;&::before{inset:0!important}&::after{content:\"\";position:absolute;inset:0;border-radius:inherit;padding:1px;pointer-events:none;opacity:0;background:linear-gradient(135deg,#7CB4FF8C,#9B72CB61,#FFFFFF29);mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);transition:opacity .18s ease}&[data-ag-cs-prism-cv=\"1\"]::after{display:none!important}& svg{transition:transform .18s var(--ag-ease-spring)}&:hover{translate:0 -1.5px!important;color:var(--foreground)!important;&::after{opacity:.52}& svg{transform:translateY(1.5px)}}&:active{translate:0 0!important;scale:.95!important}&[data-ag-scrolling=\"1\"]{color:var(--foreground)!important;&::after{opacity:.78}& svg{transform:translateY(2.5px)}}}& .agy-scroll-bottom>.ag-cs-prism-rim-cv{inset:0!important;width:100%!important;height:100%!important}\n& .agy-selection-pill{border-radius:var(--ag-cs-r-md)!important;background-color:var(--ag-cs-popover-bg,var(--ag-cs-tonal-4))!important;background-image:var(--_sh)!important;backdrop-filter:blur(16px) saturate(140%)!important;border:1px solid var(--ag-cs-border-2)!important;color:var(--foreground)!important;box-shadow:var(--_sp),var(--_cp)!important;transition:var(--_t3)!important;&:hover{border-color:var(--ag-prism-b42)!important}}\n& :is(.compact-tooltip,.reactTooltipComponenttooltip){border-radius:var(--ag-cs-r-md)!important;background:var(--ag-cs-tonal-4) var(--_sh)!important;border:1px solid var(--ag-cs-border-2)!important;color:var(--foreground)!important;font-size:11.5px!important;line-height:1.4!important;box-shadow:var(--_sp),var(--_cp)!important}\n& :is([data-testid=\"best-of-n-inline\"],[data-testid=\"best-of-n-forks\"],[data-testid=\"live-docked\"],.agy-live-dock-slot,[data-testid=\"autonomous-mode-inline\"],[data-testid=\"load-older-messages-button\"]){border-radius:var(--ag-cs-r-md)!important;background:var(--ag-cs-pill-bg)!important;border:1px solid var(--ag-cs-border-1)!important;color:var(--secondary-foreground)!important;box-shadow:var(--_sp)!important;transition:var(--_t2)!important;&:hover{background:var(--ag-cs-hover-wash)!important;border-color:color-mix(in srgb,var(--primary) 36%,var(--ag-cs-border-2))!important;color:var(--foreground)!important}}\n& .agy-sheet [role=\"switch\"]{border-radius:999px!important;transition:background-color .14s,box-shadow .14s!important;&:focus-visible{box-shadow:var(--_fh2)!important}}\n& :is(.agy-toast,.toast-root){padding-left:14px!important;border-radius:var(--nux-radius-lg,var(--ag-cs-r-lg))!important;background:var(--ag-cs-tonal-4)!important;border:1px solid var(--ag-cs-border-2)!important;box-shadow:var(--_sp),var(--_gs)!important;&::before{content:\"\";position:absolute;inset:12px auto 12px 0;width:3px;border-radius:0 3px 3px 0;background:#4285F4;pointer-events:none}}\n& :is([data-testid^=\"ask-\"][data-testid$=\"-entry-readonly\"],.agy-sheet .rounded-xl.bg-card:not([data-ag-cs-overview-shell=\"1\"],.animate-overview-panel)){border:1px solid var(--_kb)!important;border-radius:12px!important;background:var(--_k0)!important;box-shadow:var(--_sp)!important}& [data-testid=\"step-plan-chip\"]{border:1px solid var(--_kb)!important;&:is(:hover,[aria-expanded=\"true\"],[data-state=\"open\"]){background:var(--ag-cs-tonal-3)!important;border-color:var(--ag-cs-border-2)!important;box-shadow:var(--_sp)!important}}& :is([data-testid=\"overview-decorator-row\"],[data-testid=\"overview-panel-row-review-detail\"]){border-radius:8px!important;transition:var(--_t4)!important;&:hover{background:#BAD2FF11!important}}& [data-testid=\"load-older-messages-button\"]{border-radius:999px!important}& [data-testid=\"system-message-row\"]{border:1px solid var(--_kb)!important;border-radius:var(--ag-cs-r-md)!important;background:#DAE4FF0A!important;color:var(--muted-foreground)!important}\n}\nhtml[data-ag-cs-style][data-ag-cs-theme=\"light\"]{\n& :is([data-testid=\"conversation-navigator-turn\"],[data-testid=\"conversation-navigator-group\"])>span{opacity:.68}\n& .surface-composer-card>[data-testid=\"holiday-frost-overlay\"]{opacity:1!important;filter:contrast(1.12) saturate(1.1)}\n& .ag-cs-dual-stage .ag-v2-mascot-actor::after{background:radial-gradient(50% 50% at 50% 50%,#0F172A33,#0F172A12 58%,#0000)}\n& .ag-cs-thinking-spark{&:is([data-brand=\"gemini\"],[data-brand=\"antigravity\"],[data-brand=\"deepseek\"],[data-brand=\"zcode\"]){color:#2563EB}&[data-brand=\"claude\"]{color:#C25934}&[data-brand=\"openai\"]{color:#0D9488}}\n& :is([data-ag-cs-pane-camp=\"gemini\"],[data-ag-cs-pane-camp=\"antigravity\"],[data-ag-cs-pane-camp=\"deepseek\"]) .ag-cs-thinking-spark:not([data-state=\"error\"]){color:#2563EB}\n& [data-ag-cs-pane-camp=\"claude\"] .ag-cs-thinking-spark:not([data-state=\"error\"]){color:#C25934}\n& [data-ag-cs-pane-camp=\"openai\"] .ag-cs-thinking-spark:not([data-state=\"error\"]){color:#0D9488}\n& [data-testid=\"model-selector-panel\"] :is(.agy-overlay-item,[role=\"menuitem\"]) .rounded-full:not(:empty):not([role=\"switch\"]):not([role=\"switch\"] .rounded-full){background:color-mix(in srgb,var(--primary,#2563EB) 9%,#FFF)!important;border-color:color-mix(in srgb,var(--primary,#2563EB) 22%,#0000)!important;color:var(--primary,#2563EB)!important}\n& [data-testid=\"model-selector-panel\"] :is([role=\"menuitem\"],[data-ces-orch-row=\"1\"])[data-ces-model-selected=\"true\"]{background:color-mix(in srgb,var(--primary,#2563EB) 10%,#FFF)!important;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--primary,#2563EB) 20%,#0000)!important}\n& [data-testid=\"model-selector-panel\"] [data-testid=\"orchestrator-effort-bar\"]{background:linear-gradient(112deg,#F4F7FC,#EBF1FA 55%,#F6F8FC)!important;box-shadow:inset 0 1px 0 #FFFFFFF2,inset 0 0 0 1px #1E3A8A24!important}\n& :is(.ag-cs-orch-value,.ces-ag-effort-row[data-ag-orch-p] .ces-ag-effort-value){background:linear-gradient(90deg,#1E3A8A,#2563EB 52%,#6D28D9);background-clip:text}\n& .ag-cs-orch-track{background:linear-gradient(#E2E9F5,#D3DDEC);box-shadow:inset 0 1px 2px #0F172A29,inset 0 0 0 1px #1E3A8A38,0 1px 3px #0F172A14}\n& .ces-ag-effort-row[data-ag-orch-p]{background:0 0!important;box-shadow:none!important;& .ces-tick{background:#F1F5FFD1!important;box-shadow:0 0 0 .5px #0F172A5C!important}& .ces-tick.is-on{background:#1E293B61!important;box-shadow:0 0 0 .5px #FFFFFFB8!important}& .ces-knob{background:linear-gradient(#52617A,#3B4860)!important;box-shadow:0 2px 6px #0F172A4D,0 0 0 1px #0F172A47,inset 0 1px 0 #FFFFFF4D!important;&::after{background:radial-gradient(32px circle at var(--knob-px,-9999px) var(--knob-py,-9999px),#FFF,var(--ag-prism-cobalt) 26%,var(--ag-prism-iris) 52%,var(--ag-prism-coral) 76%,var(--ag-prism-amber) 94%,#0000),linear-gradient(#FFFFFFAD,#94A3B84D)}}}\n& :is(.agy-fastpick,[data-testid=\"slash-command-menu\"],.quick-input-widget,.agy-toast,.toast-root,.agy-scroll-bottom,.agy-selection-pill,.compact-tooltip,.reactTooltipComponenttooltip,[data-peek-surface],.floating-comment-card){box-shadow:0 1px 3px #0F172A14,0 14px 32px -10px #0F172A24,0 0 0 1px #0F172A14!important}\n& :is(kbd,.agy-shortcut-keycap){background:#FFF!important;border-color:#0F172A24!important;box-shadow:inset 0 -1px 0 #0F172A1F,0 1px 2px #0F172A0A!important}\n&:not([data-ag-cs-palette=\"host\"]) :is(.agy-overlay[data-hover-card-popup],.agy-overlay:not([data-hover-card-popup]):not([data-testid=\"model-selector-panel\"]),.surface-glass,[role=\"menu\"]:not([data-testid=\"model-selector-panel\"]):not(.ag-cs-ctx-menu):not(.ag-cs-diff-ctx-menu),[data-testid=\"permissions-menu\"],[data-testid=\"context-menu-popup\"],[data-testid=\"context-menu-submenu-popup\"],[data-ag-cs-overview-shell=\"1\"],.animate-overview-panel,.aux-drawer-popup,.agy-toast,.toast-root,[data-testid=\"side-question-panel\"]){background:var(--ag-cs-menu-bg-l,rgba(252,253,255,.95))!important;border-color:#0F172A1A!important;box-shadow:var(--_fs2)!important}\n&:not([data-ag-cs-palette=\"host\"]) :is([data-ag-cs-overview-shell=\"1\"],.animate-overview-panel){background:0 0!important;&::before{background-color:var(--ag-cs-menu-bg-l,rgba(252,253,255,.95))!important;background-image:none!important}}&:not([data-ag-cs-palette=\"host\"]) :is(.agy-overlay:not([data-hover-card-popup]):not([data-testid=\"model-selector-panel\"]),[data-testid=\"permissions-menu\"],[data-testid=\"context-menu-popup\"],[data-testid=\"context-menu-submenu-popup\"]){background:0 0!important;border:0!important;&::before{background-color:var(--ag-cs-menu-bg-l,rgba(252,253,255,.95))!important;background-image:none!important}}&:not([data-ag-cs-palette=\"host\"]) .agy-overlay [role=\"menu\"]:not(.agy-overlay):not(.ag-cs-ctx-menu):not(.ag-cs-diff-ctx-menu){background:0 0!important;border:0!important;box-shadow:none!important;&::before{display:none!important}}\n&[data-ag-cs-palette=\"host\"] :is([data-testid=\"permissions-menu\"],[data-testid=\"side-question-panel\"]){background:var(--ag-cs-popover-bg,#FCFDFFF5)!important;border-color:#0F172A1A!important;box-shadow:var(--_fs2)!important}\n& :is(.agy-overlay,[role=\"menu\"]:not(.ag-cs-ctx-menu):not(.ag-cs-diff-ctx-menu)) [role=\"separator\"]{background:linear-gradient(90deg,#0000,#0F172A17 14%,#0F172A17 86%,#0000)!important}\n& :is(.agy-overlay-item,[role=\"menuitem\"],[role=\"menuitemcheckbox\"],[role=\"menuitemradio\"]):not(.ag-cs-ctx-item):not(.ag-cs-diff-ctx-item):not([data-ces-orch-row=\"1\"]):not([data-testid=\"orchestrator-picker-row\"]):is(:hover,[data-highlighted]){background:#0F172A0C!important;box-shadow:inset 0 0 0 1px #0F172A11!important}\n& .ag-cs-home-panel{background-color:var(--ag-cs-menu-bg-l,var(--ag-cs-panel-bg,#FCFDFFF2));background-image:radial-gradient(108% 52px at 50% 0,#3B82F60B,#0000 74%),var(--_fl);border-color:#0F172A1A;box-shadow:var(--_fs2)}\n& .ag-cs-home-stat:hover{box-shadow:inset 0 1px 0 #FFFFFFF5,0 2px 6px -2px #0F172A14}\n& .ag-cs-quota-pace{&[data-pace=\"tight\"]{color:#D97706}&[data-pace=\"low\"]{color:#DC2626}}\n& :is(.agy-dialog,div[role=\"dialog\"]:not(.agy-overlay):not(.ces-set)){background:var(--ag-cs-panel-bg,#FFFFFFF9)!important;box-shadow:0 2px 6px #0F172A0F,0 24px 56px -14px #0F172A33!important}\n&:not([data-ag-cs-palette=\"host\"]) div[role=\"dialog\"][data-ag-cs-settings-dlg=\"1\"]{background:var(--ag-cs-dlg-bg,#F6F7FA)!important;border-color:#0F172A1A!important;& [data-ag-cs-settings-nav=\"1\"]{background:var(--ag-cs-dlg-nav-bg,#ECEFF5)!important;border-right-color:#0F172A14!important;& :is(button,[role=\"tab\"],a):hover:not([data-ag-cs-nav-active=\"1\"]){background:var(--ag-cs-dlg-nav-hov,#0F172A0B)!important}& [data-ag-cs-nav-active=\"1\"]{background:var(--ag-cs-dlg-nav-act,#FFF)!important;box-shadow:0 1px 3px #0F172A14,0 0 0 1px #0F172A0D!important}}}\n& div[role=\"dialog\"] :is(.agy-card,.rounded-xl.bg-card),& #ag-cs-settings-sec .divide-y{box-shadow:0 1px 2px #0F172A0A!important;&.divide-y>:not([hidden]):hover{background:#0F172A05}}\n& .agy-select-trigger,& :is(.agy-dialog,div[role=\"dialog\"]) :is(.agy-select-trigger,input.agy-field){border-color:var(--_kb)!important;&:is(:hover,:focus){background:#FFF!important;border-color:#0F172A2E!important}}\n& [data-slot=\"toggle-group\"],& #ag-cs-settings-sec [role=\"group\"]:not([data-ui-kind=\"switch\"]){border-color:var(--_kb)!important;&>button:hover:not([data-pressed]){background:#0F172A0D!important}&>button:not([data-pressed])+button:not([data-pressed])::before{background:#0F172A17}}\n& #ag-cs-settings-sec{& .ag-cs-settings-fold-head{background-image:none;box-shadow:0 1px 3px #0F172A0F}& [role=\"group\"][data-ui-kind=\"switch\"]{border-color:#0F172A1F;&[data-switch-on=\"1\"]{background:color-mix(in srgb,var(--primary,#2563EB) 84%,#FFF);border-color:color-mix(in srgb,var(--primary,#2563EB) 88%,#0F172A1F)}& .ag-cs-switch-thumb{background:#FFF;box-shadow:0 1px 3px #0F172A47}}}\n& :is([data-testid=\"user-message-bubble\"],.agy-user-bubble){background-image:linear-gradient(180deg,#FFFFFF52,#0F172A07)!important;background-color:color-mix(in srgb,var(--ag-cs-bubble,#EAF1FB) 72%,#FFF)!important;border-color:color-mix(in srgb,var(--primary,#2563EB) 16%,var(--_kb))!important;box-shadow:inset 0 1px 0 #FFF,0 2px 6px -2px #0F172A12,0 8px 20px -12px #0F172A1C!important}\n& :is([data-testid=\"planner-response-text\"],[data-testid=\"agent-response\"],[data-testid=\"artifact-view\"]) :not(pre)>code{background:color-mix(in srgb,var(--foreground) 6.5%,#0000)!important;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--foreground) 11%,#0000)!important;border-radius:5px!important;color:var(--foreground)!important}\n& :is([data-testid=\"planner-response-text\"],[data-testid=\"agent-response\"],[data-testid=\"artifact-view\"]) :is(pre:not([data-ag-cs-rich-pre=\"1\"]),pre>div:is(.border,.bg-muted)){border-color:color-mix(in srgb,var(--foreground) 13%,#0000)!important;box-shadow:inset 0 1px 0 #FFFFFFD9,0 1px 3px #0F172A0B!important}\n& .ag-prism-thought-raw-toggle{background:#FFFFFFD6;border-color:color-mix(in srgb,var(--foreground) 15%,#0000);box-shadow:0 1px 2px #0F172A0A}\n& [data-testid=\"side-question-panel\"] .agy-card{background:color-mix(in srgb,var(--foreground) 3%,#FFF)!important;border-color:color-mix(in srgb,var(--foreground) 11%,#0000)!important}\n& .agy-composer-footer>div:nth-child(1)>button[aria-haspopup=\"menu\"]{background:#FFFFFFD9!important;border-color:color-mix(in srgb,var(--foreground) 14%,#0000)!important;box-shadow:0 1px 2px #0F172A0A,inset 0 1px 0 #FFF!important}\n& [data-testid=\"user-message-media-scroll\"]>:is(div,button,a){box-shadow:0 6px 16px -8px #0F172A2E!important}\n& [data-testid=\"changed-files-card-review\"]:hover{background:#0F172A0E!important;border-color:#0F172A1A!important}\n& [data-testid=\"step-plan\"]{background-color:var(--ag-cs-menu-bg-l,var(--ag-cs-panel-bg,#FCFDFFF2))!important;background-image:radial-gradient(108% 52px at 50% 0,#3B82F608,#0000 74%),var(--_fl)!important;border-color:#0F172A17!important;--ag-prism-sps:0 1px 2px #0F172A0D,0 4px 10px -6px #0F172A17;box-shadow:var(--_sp),var(--ag-prism-sps)!important}\n& :is([data-testid=\"queued-messages-card\"],[data-testid=\"interaction-takeover-card\"],.agy-takeover-frame,[data-ag-cs-top-card=\"1\"]){background-image:none!important;border-color:rgba(15,23,42,.11)!important;box-shadow:var(--_sp),0 1px 3px rgba(15,23,42,.06),0 8px 20px -10px #0F172A1F!important}\n& [data-testid=\"queued-messages-card\"] :is(span.rounded-full,button:hover){background:#0F172A0F!important;border-color:#0F172A1A!important;box-shadow:none!important}\n& :is([data-testid=\"entity-pill\"],.inline-pill){background:#0F172A0B!important;border-color:#0F172A17!important;box-shadow:none!important;&:hover{background:#0F172A13!important;border-color:#0F172A26!important}}\n& :is([data-testid=\"artifact-card\"],[data-testid=\"bubble-artifact-card\"],.artifact-card):hover{border-color:#0F172A24!important}\n& :is([data-testid=\"artifact-card\"],[data-testid=\"bubble-artifact-card\"]) button:not(.proceed-button):hover{background:#0F172A0E!important}\n& .proceed-button{background:#FFF!important;border-color:#0F172A1F!important;box-shadow:inset 0 1px 0 #FFF,0 1px 2px #0F172A14!important;&:hover{background:#F8FAFC!important;border-color:#0F172A2E!important;box-shadow:inset 0 1px 0 #FFF,inset 0 -1px 0 color-mix(in srgb,var(--primary) 38%,#0F172A1F),0 3px 10px -3px color-mix(in srgb,var(--primary) 20%,#0F172A29)!important}}\n& :is([data-ag-cs-overview-shell=\"1\"][data-ag-overview-running=\"1\"],[data-testid=\"step-plan\"][data-ag-sp-running=\"1\"]){border-color:#2563EB2E!important;box-shadow:inset 0 1px 0 #93C5FD85,var(--ag-prism-sps,var(--_fs2))!important}\n& [data-ag-cs-overview-shell=\"1\"][data-ag-overview-running=\"1\"]::before,& [data-testid=\"step-plan\"][data-ag-sp-running=\"1\"]{background-image:radial-gradient(114% 76px at 50% 0,#2563EB11,#7C3AED09 48%,#0000 80%),var(--_fl)!important}\n& [data-ag-cs-overview-shell=\"1\"][data-ag-overview-running=\"1\"]::after,& [data-testid=\"step-plan\"][data-ag-sp-running=\"1\"]::after{background:radial-gradient(96% 64px at 50% 0,#2563EB0E,#7C3AED07 50%,#0000 82%)}\n& :is([data-testid=\"planner-response-text\"],[data-testid=\"agent-response\"],[data-testid=\"artifact-view\"]) :is(blockquote,.markdown-alert){background:0 0!important;border:0!important;box-shadow:none!important;background-image:linear-gradient(90deg,color-mix(in srgb,var(--primary,#2563EB) 4%,#0F172A07) 0%,#0F172A05 76%,#0000 98%)!important;& code{background:#0F172A0B!important;border-color:#0F172A14!important}}\n& :is([data-testid=\"planner-response-text\"],[data-testid=\"agent-response\"],[data-testid=\"artifact-view\"]) .markdown-alert{--_ma:#1D4ED8;&.markdown-alert-tip{--_ma:#15803D}&.markdown-alert-important{--_ma:#6D28D9}&.markdown-alert-warning{--_ma:#B45309}&.markdown-alert-caution{--_ma:#B91C1C}}\n& [data-testid=\"permissions-selector-trigger\"]:not(:disabled,[aria-disabled=\"true\"],[data-disabled=\"\"],[data-disabled=\"true\"]):is(:hover,[aria-expanded=\"true\"]){background:#0F172A0D!important;border-color:#0F172A17!important;box-shadow:none!important}\n& :is([data-testid=\"ask-question-option\"],label[for$=\"-__write_in__\"]){--_q0:var(--primary,#2563EB);--_q5:color-mix(in srgb,var(--_q0) 13%,#FFF)}\n& [data-testid=\"permissions-menu\"] [data-testid^=\"permissions-preset-option-\"][data-ag-perm-selected=\"1\"]{background:#0F172A0E!important;box-shadow:none!important}\n& :is([data-testid=\"revert-button\"],[data-testid=\"subagent-stop\"]):hover{color:#B91C1C!important;background:#EA43351A!important}\n& :is(.monaco-diff-editor,[data-testid=\"changed-files-card\"]) :is(button[data-diff-action=\"accept\"],button[aria-label*=\"Accept\" i]:not(.ces-knob)){color:#15803D!important;background:#34A85324!important}\n& :is(.monaco-diff-editor,[data-testid=\"changed-files-card\"]) :is(button[data-diff-action=\"reject\"],button[aria-label*=\"Reject\" i]:not(.ces-knob)){color:#B91C1C!important;background:#EA43351F!important}\n& :is([data-testid=\"conversation-row-sidebar\"],.agy-sidebar-row)[data-selected=\"true\"]{background-image:radial-gradient(54% 130% at 0% 50%,color-mix(in srgb,var(--ag-cs-accent) 8%,#0000),#0000 66%)!important;&[data-ag-cs-row-running=\"1\"]{background-image:radial-gradient(54% 130% at 0% 50%,color-mix(in srgb,var(--ag-cs-accent) 9%,#0000),#0000 66%),var(--ag-cs-run-wash)!important;box-shadow:inset 0 1px 0 #FFF,inset 0 0 0 1px #0F172A21,0 3px 10px -4px #0F172A24!important}}\n& :is([data-testid^=\"ask-\"][data-testid$=\"-entry-readonly\"],.agy-sheet .rounded-xl.bg-card:not([data-ag-cs-overview-shell=\"1\"]):not(.animate-overview-panel)){box-shadow:0 1px 2px #0F172A0A!important}& :is([data-testid=\"overview-decorator-row\"],[data-testid=\"overview-panel-row-review-detail\"]):hover{background:#0F172A0C!important}& :is([data-testid=\"step-plan-chip\"]:is(:hover,[aria-expanded=\"true\"],[data-state=\"open\"]),[data-testid=\"load-older-messages-button\"]:hover){border-color:#0F172A24!important}& [data-testid=\"system-message-row\"]{background:#0F172A08!important}\n}\n#ag-cs-settings-sec{& [data-ag-cs-hi-warn=\"1\"]{color:#D97706!important;font-weight:500!important}& [data-ag-cs-hi-warn=\"ext\"]{display:inline-block;margin-top:4px;padding:3px 8px;border-radius:6px;color:#B45309!important;background:#F59E0B1F;border:1px solid #F59E0B57;font-weight:500!important}}\nhtml[data-ag-cs-theme=\"dark\"] #ag-cs-settings-sec{& [data-ag-cs-hi-warn=\"1\"]{color:#FBBF24!important}& [data-ag-cs-hi-warn=\"ext\"]{color:#FCD34D!important;background:#F59E0B24;border-color:#FBBF2452}}\n::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}::view-transition-new(root){z-index:2147483646}\n[data-testid=\"pane-titlebar-toolbar\"]{gap:4px!important}\n#ag-prism-theme-toggle{appearance:none;display:inline-grid;place-items:center;width:28px;height:28px;padding:0;margin:0;border:0;border-radius:6px!important;background:0 0!important;color:var(--secondary-foreground,var(--muted-foreground));cursor:pointer;flex:none;outline:0;-webkit-app-region:no-drag;app-region:no-drag;transition:var(--_t1),transform .12s;&:hover{background:#FFFFFF1A!important;color:var(--foreground)}&:active{transform:scale(.94)}&:focus-visible{outline:2px solid var(--primary,#669DF6);outline-offset:1px}& svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}& .ag-th-sun{display:none}}\nhtml[data-ag-cs-theme=\"light\"] #ag-prism-theme-toggle{&:hover{background:#0F172A14!important}& .ag-th-sun{display:inline}& .ag-th-moon{display:none}}";

  function buildOpticalCss() {
    return [
      '/* DreamSkin Prism — Authentic Obsidian Prism Optical & Mascot CSS (GPL-3.0-only) */',
      'html[data-ag-cs-style="1"] {',
      '  --ag-ease-out: cubic-bezier(.16,1,.3,1);',
      '  --ag-ease-standard: cubic-bezier(.2,0,0,1);',
      '  --ag-ease-spring: cubic-bezier(.34,1.4,.64,1);',
      '  --ag-cs-r-sm: 4px; --ag-cs-r-md: 6px; --ag-cs-r-lg: 12px; --ag-cs-r-pill: 999px;',
      '  --ag-prism-cobalt: #4285F4; --ag-prism-iris: #9B72CB; --ag-prism-coral: #EA4335; --ag-prism-amber: #FBBC04;',
      '  --ag-ambient-mul: 1; --ag-accent-prism-mul: 1;',
      '  --ag-prism-strength: calc(var(--ag-ambient-mul, 1) * var(--ag-accent-prism-mul, 1));',
      '  --_lm: 1;',
      '  --ag-cs-specular: rgba(255,255,255,.105);',
      '  --ag-cs-accent: #669DF6;',
      '  --ag-cs-ripple-ink: #A4B2CC;',
      '  --ag-cs-ripple-wave: #62CAFF;',
      '  --ag-cs-sb-bar: linear-gradient(#5CC6FC 0%, #3186FF 100%);',
      '  --ag-cs-sb-glow: 0 0 6px rgba(92,198,252,.42);',
      '  --ag-cs-composer-sheen: linear-gradient(172deg, rgba(255,255,255,.046) 0%, rgba(160,185,245,.014) 36%, rgba(10,11,16,.2) 100%);',
      '  --ag-cs-composer-shadow: 0 1px 2px rgba(0,0,0,.44), 0 8px 20px -6px rgba(0,0,0,.48), 0 20px 44px -14px rgba(0,0,0,.62);',
      '  --ag-cs-mono-stack: "Google Sans Code","JetBrains Mono","Cascadia Code",Consolas,ui-monospace,monospace;',
      '  --ag-cs-fvl: none; --ag-cs-ffs: "calt" 0, "liga" 0;',
      '}',
      'html[data-ag-cs-style="1"][data-ag-cs-palette="obsidian"][data-ag-cs-theme="dark"] {',
      '  --background: #0B0B0E; --content: #0E0E11; --sidebar: #09090B; --card: #141418;',
      '  --card-border: rgba(218, 228, 255, 0.08); --border: rgba(218, 228, 255, 0.06);',
      '  --ag-cs-bubble-bg: #131418; --ag-cs-bubble-bd: rgba(255, 255, 255, 0.075);',
      '  --ag-cs-scroll-thumb: rgba(242, 242, 245, 0.16); --ag-cs-scroll-thumb-hi: rgba(242, 242, 245, 0.30);',
      '  --ag-cs-thought-rule: rgba(92, 198, 252, 0.28);',
      '  --ag-cs-ripple-ink: #92949C; --ag-cs-ripple-wave: #D6DAE4;',
      '}',
      'html[data-ag-cs-style="1"][data-ag-cs-palette="obsidian"][data-ag-cs-theme="light"] {',
      '  --background: #F4F7FB; --content: #F4F7FB; --sidebar: #E8EEF6; --card: #FFFFFF;',
      '  --ag-cs-bubble-bg: #FFFFFF; --ag-cs-bubble-bd: rgba(15, 23, 42, 0.10);',
      '  --ag-cs-scroll-thumb: rgba(15, 23, 42, 0.18); --ag-cs-scroll-thumb-hi: rgba(15, 23, 42, 0.32);',
      '  --ag-cs-thought-rule: rgba(37, 99, 235, 0.36);',
      '  --ag-cs-specular: rgba(255,255,255,.94);',
      '  --ag-cs-accent: #2563EB;',
      '  --ag-cs-ripple-ink: #556682;',
      '  --ag-cs-ripple-wave: #2563EB;',
      '  --ag-cs-sb-bar: linear-gradient(#2563EB 0%, #4F46E5 100%);',
      '  --ag-cs-sb-glow: 0 0 6px rgba(37,99,235,.36);',
      '  --ag-cs-composer-sheen: linear-gradient(176deg, rgba(255,255,255,.96) 0%, rgba(241,246,255,.55) 100%);',
      '  --ag-cs-composer-shadow: 0 1px 3px rgba(15,23,42,.06), 0 10px 28px -6px rgba(30,58,138,.10), 0 0 0 1px rgba(15,23,42,.08);',
      '}',
      'html[data-ag-cs-style="1"][data-ag-cs-palette="warm"][data-ag-cs-theme="dark"] {',
      '  --background: #141413; --content: #141413; --sidebar: #10100F; --card: #1B1A18;',
      '  --ag-cs-bubble-bg: #1F1D1A; --ag-cs-bubble-bd: rgba(245, 235, 218, 0.105);',
      '  --ag-cs-scroll-thumb: rgba(242, 239, 233, 0.16); --ag-cs-scroll-thumb-hi: rgba(242, 239, 233, 0.30);',
      '  --ag-cs-thought-rule: rgba(229, 147, 119, 0.36);',
      '  --ag-cs-accent: #D97757;',
      '  --ag-cs-ripple-ink: #B4AEA2;',
      '  --ag-cs-ripple-wave: #D97757;',
      '  --ag-cs-sb-bar: linear-gradient(#F0A37E 0%, #D97757 100%);',
      '  --ag-cs-sb-glow: 0 0 6px rgba(217,119,87,.42);',
      '  --ag-cs-composer-sheen: linear-gradient(172deg, rgba(255,248,236,.042) 0%, rgba(217,119,87,.014) 38%, rgba(16,15,13,.2) 100%);',
      '  --ag-cs-composer-shadow: 0 1px 2px rgba(0,0,0,.44), 0 10px 28px -6px rgba(0,0,0,.50);',
      '}',
      'html[data-ag-cs-style="1"][data-ag-cs-light-preset="alabaster"][data-ag-cs-theme="light"], html[data-ag-cs-style="1"][data-ag-cs-palette="warm"][data-ag-cs-theme="light"] {',
      '  --background: #F6F4EE; --content: #F6F4EE; --sidebar: #EBE6DC; --card: #FFFFFF;',
      '  --ag-cs-bubble-bg: #FFFDF9; --ag-cs-bubble-bd: rgba(62, 48, 32, 0.13);',
      '  --ag-cs-scroll-thumb: rgba(42, 32, 20, 0.19); --ag-cs-scroll-thumb-hi: rgba(42, 32, 20, 0.34);',
      '  --ag-cs-thought-rule: rgba(194, 89, 52, 0.42);',
      '  --ag-cs-specular: rgba(255,255,255,.94);',
      '  --ag-cs-accent: #C25934;',
      '  --ag-cs-ripple-ink: #665C4E;',
      '  --ag-cs-ripple-wave: #C25934;',
      '  --ag-cs-sb-bar: linear-gradient(#D97757 0%, #B54D28 100%);',
      '  --ag-cs-sb-glow: 0 0 6px rgba(194,89,52,.32);',
      '  --ag-cs-composer-sheen: linear-gradient(176deg, rgba(255,255,255,.97) 0%, rgba(250,246,238,.58) 100%);',
      '  --ag-cs-composer-shadow: 0 1px 3px rgba(42,32,20,.06), 0 10px 26px -6px rgba(68,52,32,.10), 0 0 0 1px rgba(42,32,20,.075);',
      '}',
      'html[data-ag-cs-style="1"][data-ag-cs-accent="cobalt"] { --ag-cs-accent: #669DF6; --ag-cs-ripple-wave: #669DF6; }',
      'html[data-ag-cs-style="1"][data-ag-cs-accent="iris"] { --ag-cs-accent: #A58AF8; --ag-cs-ripple-wave: #A58AF8; }',
      'html[data-ag-cs-style="1"][data-ag-cs-accent="amber"] { --ag-cs-accent: #F2B84B; --ag-cs-ripple-wave: #F2B84B; }',
      'html[data-ag-cs-style="1"][data-ag-cs-accent="mono"] { --ag-accent-prism-mul: .36; --ag-cs-accent: #D4D7E0; --ag-cs-ripple-wave: #CBD5E1; }',
      'html[data-ag-cs-style="1"][data-ag-cs-corners="sharp"] { --ag-cs-r-sm: 2px; --ag-cs-r-md: 4px; --ag-cs-r-lg: 8px; }',
      'html[data-ag-cs-style="1"][data-ag-cs-corners="balanced"] { --ag-cs-r-sm: 4px; --ag-cs-r-md: 6px; --ag-cs-r-lg: 12px; }',
      'html[data-ag-cs-style="1"][data-ag-cs-corners="soft"] { --ag-cs-r-sm: 6px; --ag-cs-r-md: 10px; --ag-cs-r-lg: 18px; }',
      'html[data-ag-cs-style="1"][data-ag-cs-code-font="jetbrains"] { --ag-cs-mono-stack: "JetBrains Mono","Cascadia Code",Consolas,ui-monospace,monospace; }',
      'html[data-ag-cs-style="1"][data-ag-cs-code-font="cascadia"] { --ag-cs-mono-stack: "Cascadia Code","Cascadia Mono",Consolas,ui-monospace,monospace; }',
      'html[data-ag-cs-style="1"][data-ag-cs-code-font="sfmono"] { --ag-cs-mono-stack: "SF Mono",SFMono-Regular,Menlo,Monaco,Consolas,ui-monospace,monospace; }',
      'html[data-ag-cs-style="1"][data-ag-cs-font-style="editorial"] body { font-family: "Newsreader","Songti SC","Noto Serif SC",Georgia,serif; }',
      'html[data-ag-cs-style="1"][data-ag-cs-font-style="mono"] body { font-family: var(--ag-cs-mono-stack); }',
      'html[data-ag-cs-style="1"][data-ag-cs-ligatures="1"] { --ag-cs-fvl: contextual common-ligatures; --ag-cs-ffs: "calt" 1, "liga" 1; }',
      'html[data-ag-cs-style="1"] :is(pre, code, .md-code-block) { font-family: var(--ag-cs-mono-stack) !important; font-variant-ligatures: var(--ag-cs-fvl); font-feature-settings: var(--ag-cs-ffs); }',
      'html[data-ag-cs-style="1"][data-ag-cs-ambient="0"] { --ag-ambient-mul: 0; --ag-prism-strength: 0; }',
      'html[data-ag-cs-style="1"][data-ag-cs-ambient="0"] :is(.ag-cs-brand-glow, .ag-cs-ripple-canvas, .ag-cs-prism-rim-cv) { opacity: 0 !important; visibility: hidden !important; }',
      'html[data-ag-cs-style="1"][data-ag-cs-ambient="0.35"] { --ag-ambient-mul: .45; }',
      'html[data-ag-cs-style="1"][data-ag-cs-ambient="0.35"] :is(.ag-cs-brand-glow, .ag-cs-ripple-canvas) { opacity: .42; }',
      'html[data-ag-cs-style="1"][data-ag-cs-ambient="0.7"] { --ag-ambient-mul: .78; }',
      'html[data-ag-cs-style="1"][data-ag-cs-ambient="0.7"] :is(.ag-cs-brand-glow, .ag-cs-ripple-canvas) { opacity: .75; }',
      '',
      '/* Full-Viewport WebGL2 Brand Horizon Glow + Interactive ASCII Character Matrix Field (Refined Obsidian Atmosphere) */',
      '.ag-cs-ripple-host {',
      '  position: absolute !important; inset: 0 !important; z-index: 0 !important;',
      '  overflow: hidden !important; pointer-events: none !important; contain: layout style paint;',
      '  border-radius: inherit;',
      '  transition: opacity 260ms ease;',
      '}',
      '.ag-cs-brand-glow {',
      '  position: absolute !important; inset: 0 !important; width: 100% !important; height: 100% !important;',
      '  display: block !important; pointer-events: none !important; z-index: 0 !important;',
      '  transition: filter 220ms ease, opacity 220ms ease;',
      '}',
      '.ag-cs-ripple-canvas {',
      '  position: relative !important; display: block !important; pointer-events: none !important; z-index: 1 !important;',
      '  transition: filter 220ms ease, opacity 220ms ease;',
      '}',
      'html[data-ag-cs-style="1"][data-ag-cs-vividness="soft"] :is(.ag-cs-brand-glow, .ag-cs-ripple-canvas) {',
      '  opacity: 0.72; filter: saturate(0.92);',
      '}',
      'html[data-ag-cs-style="1"][data-ag-cs-vividness="balanced"] .ag-cs-brand-glow {',
      '  filter: saturate(1.06);',
      '}',
      'html[data-ag-cs-style="1"][data-ag-cs-vividness="vivid"] .ag-cs-brand-glow {',
      '  filter: saturate(1.30) contrast(1.04) brightness(1.08);',
      '}',
      'html[data-ag-cs-style="1"][data-ag-cs-vividness="vivid"] .ag-cs-ripple-canvas {',
      '  filter: saturate(1.22) brightness(1.06);',
      '}',
      '[data-dreamskin-ripple-parent="1"] {',
      '  position: relative !important; isolation: isolate !important;',
      '}',
      '[data-dreamskin-ripple-parent="1"] > :not(.ag-cs-ripple-host):not([role="dialog"]):not([role="menu"]):not([data-radix-popper-content-wrapper]):not(.agy-overlay):not([data-dreamskin-control-panel]):not([data-sidebar-right-panel]):not([data-sidebar-drawer]):not([data-conversation-composer-overlay]):not([data-plugin-detail]):not([data-slot="shell.overlay"]) {',
      '  position: relative; z-index: 1;',
      '}',
      'html[data-ag-cs-style="1"]:not([data-agy-prism-wallpaper="on"]) [data-dreamskin-ripple-parent="1"]:not([data-has-browser-hole="true"]) > :is(div.flex-1, main, [data-testid="conversation-view"], [data-main-content-body], [data-ui="chat.view"], [data-testid="chat-view"]) {',
      '  background-color: transparent !important;',
      '  background-image: none !important;',
      '}',
      'html[data-ag-cs-style="1"]:not([data-agy-prism-wallpaper="on"]) [data-dreamskin-ripple-parent="1"]:not([data-has-browser-hole="true"]) [data-testid="conversation-view"] {',
      '  background-color: transparent !important;',
      '}',
      '',
      '/* 300Hz GPU Canvas Prism Rim Light Layer */',
      '[data-ag-cs-prism-box="1"] { position: relative !important; }',
      '.surface-composer-card[data-ag-cs-prism-box="1"], [data-composer-card][data-ag-cs-prism-box="1"] {',
      '  position: relative !important; overflow: visible !important;',
      '  border-radius: var(--ag-cs-r-lg, 12px) !important;',
      '  box-shadow: inset 0 1px 0 var(--ag-cs-specular), var(--ag-cs-composer-shadow) !important;',
      '}',
      '.surface-composer-card > .ag-cs-prism-rim-cv, [data-composer-card] > .ag-cs-prism-rim-cv, [data-ag-cs-prism-box="1"] > .ag-cs-prism-rim-cv {',
      '  position: absolute !important; inset: -1px !important;',
      '  width: calc(100% + 2px) !important; height: calc(100% + 2px) !important;',
      '  box-sizing: border-box !important; border-radius: inherit !important;',
      '  pointer-events: none !important; z-index: 7 !important;',
      '  opacity: calc(var(--ag-prism-strength, 1) * var(--_lm, 1));',
      '  transition: opacity 220ms ease;',
      '}',
      '[data-ag-cs-prism-mirror="1"] > .ag-cs-prism-rim-cv {',
      '  inset: 0 !important; width: 100% !important; height: 100% !important; z-index: 4 !important;',
      '}',
      '',
      '/* Authentic Obsidian Prism Dual/Quad + Mini-Crab Mascot Stage (APPENDED LAST, z-index 30 above composer border!) */',
      '.ag-cs-crab.ag-cs-dual-stage, .ag-cs-dual-stage {',
      '  position: absolute !important; left: 0 !important; right: 0 !important; width: auto !important;',
      '  bottom: calc(100% - 9px) !important; height: 84px !important; z-index: 30 !important; contain: layout style;',
      '  visibility: visible !important; pointer-events: none !important; user-select: none !important; overflow: visible !important;',
      '}',
      '.ag-cs-dual-stage .ag-v2-mascot-actor {',
      '  position: absolute; left: 0; bottom: 0; width: 96px; height: 84px;',
      '  pointer-events: auto; cursor: grab; touch-action: none;',
      '  transition: transform 220ms cubic-bezier(.22,1,.36,1); outline: none;',
      '}',
      '.ag-cs-dual-stage .ag-v2-mascot-actor::after {',
      '  content: ""; position: absolute; left: 50%; bottom: 5px; width: 44px; height: 8px;',
      '  transform: translateX(-50%); border-radius: 999px;',
      '  background: radial-gradient(50% 50% at 50% 50%, rgba(0,0,0,.42) 0%, rgba(0,0,0,.16) 58%, transparent);',
      '  pointer-events: none; z-index: 0;',
      '}',
      'html[data-ag-cs-theme="light"] .ag-cs-dual-stage .ag-v2-mascot-actor::after {',
      '  background: radial-gradient(50% 50% at 50% 50%, rgba(15,23,42,.20) 0%, rgba(15,23,42,.07) 58%, transparent);',
      '}',
      '.ag-cs-dual-stage .ag-v2-mascot-actor:active, .ag-cs-dual-stage .ag-v2-mascot-actor[data-direct="1"] {',
      '  transition: none !important; will-change: transform;',
      '}',
      '.ag-cs-dual-stage .ag-v2-mascot-actor:active, .ag-cs-dual-stage .ag-v2-mascot-actor[data-dragging="1"] {',
      '  cursor: grabbing !important;',
      '}',
      '.ag-cs-dual-stage .ag-v2-mascot-canvas {',
      '  position: relative; z-index: 1; width: 96px; height: 84px; display: block;',
      '  image-rendering: pixelated; pointer-events: none;',
      '}',
      '.ag-cs-dual-stage .ag-v2-mini-pile {',
      '  position: absolute; left: 12px; bottom: 3px; height: 32px;',
      '  display: none; align-items: flex-end; pointer-events: none; z-index: 25;',
      '}',
      '.ag-cs-dual-stage .ag-v2-mini-crab-canvas {',
      '  position: absolute; left: 0; bottom: 0; width: 40px; height: 32px;',
      '  image-rendering: pixelated; pointer-events: auto; cursor: grab;',
      '  transition: transform 160ms steps(2,end);',
      '}',
      '.ag-cs-dual-stage .ag-v2-mini-crab-canvas:active, .ag-cs-dual-stage .ag-v2-mini-crab-canvas[data-direct="1"] {',
      '  transition: none !important; will-change: transform;',
      '}',
      '.ag-cs-dual-stage .ag-v2-mini-crab-canvas:active, .ag-cs-dual-stage .ag-v2-mini-crab-canvas[data-dragging="1"] {',
      '  cursor: grabbing !important;',
      '}',
      '#' + FALLBACK_ANCHOR_ID + ' {',
      '  position: fixed; left: 50%; bottom: 10px; transform: translateX(-50%);',
      '  width: min(560px, 72vw); height: 2px; z-index: 2147483000; pointer-events: none; overflow: visible;',
      '}',
      '',
      '/* Smooth Fluid Typing Caret */',
      '.ag-cs-smooth-caret {',
      '  position: absolute; top: 0; left: 0; width: 2px; height: 20px; border-radius: 1px;',
      '  background: var(--ag-cs-accent, #669DF6);',
      '  box-shadow: 0 0 8px color-mix(in srgb, var(--ag-cs-accent, #669DF6) 60%, transparent);',
      '  pointer-events: none; z-index: 12; opacity: 0; visibility: hidden;',
      '  transition: transform 55ms cubic-bezier(.22,1,.36,1), opacity 70ms ease;',
      '}',
      '.ag-cs-smooth-caret[data-ag-cs-caret-visible="1"] {',
      '  opacity: 1; visibility: visible; will-change: transform;',
      '  animation: ag-cs-caret-blink 1.05s step-end infinite;',
      '}',
      '.ag-cs-smooth-caret[data-ag-cs-caret-visible="1"][data-ag-cs-caret-typing="1"] { animation: none; opacity: 1; }',
      '[contenteditable="true"][data-ag-cs-smooth-caret="1"] { caret-color: transparent !important; }',
      '@keyframes ag-cs-caret-blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }',
      '',
      '/* Task Running / AI Streaming State (1:1 Obsidian Prism Sidebar Orbit, Rainbow Bar, Cancel Ring, Thought Comet & Sonar) */',
      '@keyframes ag-stream-shimmer { 0% { background-position: 0% 50%; opacity: 0.72; } 50% { background-position: 100% 50%; opacity: 1; } 100% { background-position: 0% 50%; opacity: 0.72; } }',
      '@keyframes ag-cs-orbit-spin { to { transform: rotate(360deg); } }',
      '@keyframes ag-st-p { 0%, 100% { transform: scale(.82); opacity: .78; } 50% { transform: scale(1.16); opacity: 1; } }',
      '@keyframes ag-cs-comet-tip { 0%, 100% { opacity: .76; transform: scaleY(.92); } 50% { opacity: 1; transform: scaleY(1.14); } }',
      '@keyframes ag-cs-stream-chunk { from { opacity: 0; transform: translate3d(0, 3px, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }',
      '@keyframes ag-cs-sonar-pulse { 0% { box-shadow: 0 0 0 0 rgba(92,198,252,0); background-color: rgba(92,198,252,0); } 24% { box-shadow: 0 0 0 1.2px rgba(92,198,252,.52), 0 0 22px -4px rgba(92,198,252,.28); background-color: rgba(92,198,252,.07); } 100% { box-shadow: 0 0 0 1.2px rgba(92,198,252,0); background-color: rgba(92,198,252,0); } }',
      '@keyframes ag-cs-liftoff-ring { 0% { opacity: 0; transform: translate3d(0,4px,0) scale(.28); } 22% { opacity: .9; } 100% { opacity: 0; transform: translate3d(0,-14px,0) scale(2.2); } }',
      'html[data-ag-cs-style="1"] {',
      '  --ag-cs-run-core: #0F131D; --ag-cs-run-star: #DCEEFF; --ag-cs-run-rs: 0 0 5px rgba(92,198,252,.78);',
      '  --ag-cs-run-wash: linear-gradient(90deg, rgba(49,134,255,.13) 0%, rgba(92,198,252,.045) 55%, transparent);',
      '  --ag-cs-run-rb: linear-gradient(#FBBC04 0%, #EA4335 16%, #9B72CB 34%, #5CC6FC 58%, #3186FF 100%);',
      '  --ag-cs-run-rr: conic-gradient(#1B49B2 0deg, #3186FF 150deg, #5CC6FC 232deg, #9B72CB 276deg, #EA4335 308deg, #FBBC04 334deg, #EAF4FF 350deg, #1B49B2 360deg);',
      '  --ag-cs-run-ro: 0 0 7px rgba(49,134,255,.32);',
      '  --ag-cs-cancel-bg: #121319; --ag-cs-cancel-core: radial-gradient(120% 120% at 50% 0%, #1C1E28 0%, #101117 100%);',
      '  --ag-cs-cancel-sq: #F4F5F8; --ag-cs-cancel-ring: conic-gradient(#4285F4 0deg, #9B72CB 95deg, #EA4335 185deg, #FBBC04 275deg, #34A853 325deg, #4285F4 360deg);',
      '}',
      'html[data-ag-cs-style="1"][data-ag-cs-theme="light"] {',
      '  --ag-cs-run-core: #FFFFFF; --ag-cs-run-star: #2563EB; --ag-cs-run-rs: 0 0 6px rgba(37,99,235,.65);',
      '  --ag-cs-run-wash: linear-gradient(90deg, rgba(37,99,235,.10) 0%, rgba(124,58,237,.045) 55%, transparent);',
      '  --ag-cs-run-rb: linear-gradient(#D97706 0%, #EA4335 28%, #7C3AED 62%, #2563EB 100%);',
      '  --ag-cs-run-rr: conic-gradient(#2563EB 0deg, #7C3AED 108deg, #EA4335 212deg, #D97706 304deg, #2563EB 360deg);',
      '  --ag-cs-run-ro: 0 1px 3px rgba(15,23,42,.10), 0 0 8px rgba(37,99,235,.24);',
      '  --ag-cs-cancel-bg: #FFFFFF; --ag-cs-cancel-core: radial-gradient(120% 120% at 50% 0%, #FFFFFF 0%, #EEF3FA 100%);',
      '  --ag-cs-cancel-sq: #0F172A;',
      '}',
      '/* Original 16x16 Orbital Prism Spinner (sidebar & task rows) */',
      'html[data-ag-cs-style="1"] :is([data-testid="status-loading-spinner"], .ag-cs-orbit-spinner) {',
      '  contain: strict; width: 16px !important; height: 16px !important; min-width: 16px !important;',
      '  border-radius: 999px !important; position: relative !important;',
      '  display: inline-flex !important; align-items: center !important; justify-content: center !important;',
      '  overflow: hidden !important; background: var(--ag-cs-run-core) !important;',
      '  box-shadow: var(--ag-cs-run-ro) !important; flex-shrink: 0 !important;',
      '}',
      'html[data-ag-cs-style="1"] [data-ag-cs-row-running="1"] > .ag-cs-orbit-spinner {',
      '  position: absolute !important; right: 10px !important; top: 50% !important; margin-top: -8px !important;',
      '  z-index: 4 !important; pointer-events: none !important;',
      '}',
      'html[data-ag-cs-style="1"] :is([data-testid="status-loading-spinner"], .ag-cs-orbit-spinner)::before {',
      '  content: ""; position: absolute; inset: -38%; background: var(--ag-cs-run-rr);',
      '  will-change: transform; animation: ag-cs-orbit-spin 2.4s steps(36) infinite; pointer-events: none;',
      '}',
      'html[data-ag-cs-style="1"] :is([data-testid="status-loading-spinner"], .ag-cs-orbit-spinner)::after {',
      '  content: ""; position: absolute; inset: 1.75px; border-radius: 999px;',
      '  background: var(--ag-cs-run-core); z-index: 1; pointer-events: none;',
      '}',
      'html[data-ag-cs-style="1"] :is([data-testid="status-loading-spinner"], .ag-cs-orbit-spinner) [data-agent-state-dot]:first-child {',
      '  display: block !important; position: relative !important; z-index: 2 !important;',
      '  width: 4px !important; height: 4px !important; border-radius: 999px !important;',
      '  background: var(--ag-cs-run-star) !important; box-shadow: var(--ag-cs-run-rs) !important;',
      '  will-change: transform, opacity; animation: ag-st-p 2.2s steps(22) infinite !important;',
      '}',
      '/* Original Sidebar Running Row: Rainbow Vertical Bar + Soft Blue Wash */',
      'html[data-ag-cs-style="1"] [data-ag-cs-row-running="1"] {',
      '  position: relative !important; border-radius: var(--ag-cs-r-md, 7px) !important;',
      '  background-image: var(--ag-cs-run-wash) !important;',
      '  padding-right: 34px !important;',
      '}',
      'html[data-ag-cs-style="1"] [data-ag-cs-row-running="1"]::before {',
      '  content: "" !important; display: block !important; position: absolute !important;',
      '  left: 3px !important; top: 7px !important; bottom: 7px !important; width: 2.5px !important;',
      '  border-radius: 999px !important; background: var(--ag-cs-run-rb) !important;',
      '  box-shadow: 0 0 8px rgba(49,134,255,.45) !important; pointer-events: none !important;',
      '}',
      'html[data-ag-cs-style="1"] [data-ag-cs-row-running="1"]::after { display: none !important; }',
      'html[data-ag-cs-style="1"] [data-ag-cs-sonar="1"] { animation: ag-cs-sonar-pulse 720ms ease-out forwards !important; }',
      '/* Original Rotating Prism Cancel / Stop Orb Button */',
      'html[data-ag-cs-style="1"] :is([data-testid="input-cancel-button"], .comp-send[data-streaming="1"]) {',
      '  position: relative !important; overflow: hidden !important;',
      '  background-color: var(--ag-cs-cancel-bg) !important; background-image: none !important;',
      '  box-shadow: 0 0 12px -2px rgba(66,133,244,.44), 0 2px 6px rgba(0,0,0,.4) !important;',
      '}',
      'html[data-ag-cs-style="1"] :is([data-testid="input-cancel-button"], .comp-send[data-streaming="1"])::before {',
      '  content: ""; position: absolute; inset: -38%; background: var(--ag-cs-cancel-ring);',
      '  will-change: transform; animation: ag-cs-orbit-spin 1.9s steps(38) infinite; pointer-events: none;',
      '}',
      'html[data-ag-cs-style="1"] :is([data-testid="input-cancel-button"], .comp-send[data-streaming="1"])::after {',
      '  content: ""; position: absolute; inset: 2px; border-radius: 999px;',
      '  background: var(--ag-cs-cancel-core); z-index: 1; pointer-events: none;',
      '}',
      'html[data-ag-cs-style="1"] :is([data-testid="input-cancel-button"], .comp-send[data-streaming="1"]) > :is(div, span) {',
      '  position: relative !important; z-index: 2 !important; display: block !important;',
      '  width: 8.5px !important; height: 8.5px !important; border-radius: 2.2px !important;',
      '  background-color: var(--ag-cs-cancel-sq) !important;',
      '  box-shadow: 0 0 6px rgba(255,255,255,.32) !important;',
      '}',
      '/* Streaming Composer Top Prism Shimmer + Thought Comet Tip + Stream Chunk */',
      'html[data-ag-cs-style="1"][data-ag-cs-streaming="1"] :is([data-composer-card], .surface-composer-card, [data-testid="agent-input-box"]) {',
      '  box-shadow: 0 0 0 1px color-mix(in srgb, var(--ag-cs-accent, #669DF6) 46%, transparent), 0 10px 34px -8px color-mix(in srgb, var(--ag-cs-accent, #669DF6) 32%, transparent) !important;',
      '}',
      'html[data-ag-cs-style="1"][data-ag-cs-streaming="1"][data-ag-cs-motion!="off"] :is([data-composer-card], .surface-composer-card, [data-testid="agent-input-box"])::before {',
      '  content: ""; position: absolute; left: 14px; right: 14px; top: 0; height: 2px; border-radius: 999px; pointer-events: none; z-index: 26;',
      '  background: linear-gradient(90deg, transparent 0%, #64D2FF 22%, #6EA8FF 48%, #A78BFA 74%, transparent 100%);',
      '  background-size: 220% 100%; animation: ag-stream-shimmer 2.1s linear infinite;',
      '}',
      'html[data-ag-cs-style="1"] [data-ag-cs-thought-streaming="1"] {',
      '  position: relative !important; padding-left: 12px !important;',
      '  border-left: 1.5px solid rgba(92,198,252,.28) !important;',
      '}',
      'html[data-ag-cs-style="1"] [data-ag-cs-thought-streaming="1"]::after {',
      '  content: "" !important; position: absolute !important; left: -2.25px !important; bottom: 2px !important;',
      '  width: 3.5px !important; height: 11px !important; border-radius: 999px !important;',
      '  background: #7CE2FF !important; box-shadow: 0 0 8px rgba(92,198,252,.85) !important;',
      '  animation: ag-cs-comet-tip 1.1s steps(18) infinite; pointer-events: none;',
      '}',
      'html[data-ag-cs-style="1"][data-ag-cs-theme="light"] [data-ag-cs-thought-streaming="1"] {',
      '  border-left-color: rgba(37,99,235,.32) !important;',
      '}',
      'html[data-ag-cs-style="1"][data-ag-cs-theme="light"] [data-ag-cs-thought-streaming="1"]::after {',
      '  background: #2563EB !important; box-shadow: 0 0 8px rgba(37,99,235,.55) !important;',
      '}',
      '.ag-cs-stream-chunk { animation: ag-cs-stream-chunk 280ms cubic-bezier(.22,1,.36,1) both; }',
      '.ag-cs-liftoff-ring {',
      '  position: fixed; width: 240px; height: 240px; margin: -120px 0 0 -120px; border-radius: 50%; pointer-events: none; z-index: 90;',
      '  background: conic-gradient(from 180deg, rgba(66,133,244,.65), rgba(155,114,203,.58), rgba(234,67,53,.50), rgba(251,188,4,.56), rgba(92,198,252,.66), rgba(66,133,244,.65));',
      '  -webkit-mask-image: radial-gradient(closest-side, transparent 62%, rgba(0,0,0,.95) 78%, transparent 94%);',
      '  mask-image: radial-gradient(closest-side, transparent 62%, rgba(0,0,0,.95) 78%, transparent 94%);',
      '  animation: ag-cs-liftoff-ring 520ms cubic-bezier(.16,1,.3,1) forwards;',
      '}',
      '',
      '/* Smoked Obsidian Silky Sidebar Rows & Active Bar (All 14 Clients — binary-verified 2026 selectors) */',
      'html[data-ag-cs-style="1"] :is([data-row-key^="session:"], [data-testid="conversation-row-sidebar"], [data-app-action-sidebar-thread-row], [data-testid="agent-session-row"], [data-purpose-section-list], [data-thread-item], [data-sidebar-row], .monaco-list-row) {',
      '  transition: background-color 180ms cubic-bezier(.22,1,.36,1), color 150ms ease, transform 160ms cubic-bezier(.22,1,.36,1), box-shadow 180ms ease;',
      '}',
      'html[data-ag-cs-style="1"][data-ag-cs-motion!="off"] :is([data-row-key^="session:"], [data-testid="conversation-row-sidebar"], [data-app-action-sidebar-thread-row], [data-testid="agent-session-row"], [data-thread-item]):active {',
      '  transform: scale(0.985);',
      '}',
      '@keyframes ag-sb-bar-in { from { transform: scaleY(0.25); opacity: 0; } to { transform: scaleY(1); opacity: 1; } }',
      'html[data-ag-cs-style="1"][data-prism-optical-facet="on"] :is([data-row-key^="session:"][aria-selected="true"], [data-row-key^="session:"][data-selected="true"], [data-testid="conversation-row-sidebar"][data-selected="true"], [data-testid="conversation-row-sidebar"][aria-selected="true"], [data-testid="conversation-row-sidebar"][data-active="true"], [data-app-action-sidebar-thread-row][aria-selected="true"], [data-app-action-sidebar-thread-row][data-app-action-sidebar-thread-selected="true"], [data-app-action-sidebar-thread-row][data-app-action-sidebar-thread-active="true"], .monaco-list-row.selected, #app-sidebar [aria-selected="true"], [data-testid="agent-session-row"][aria-selected="true"], .topic-list-item.active, [data-purpose-section-list][data-active="true"], [data-thread-item][data-active="true"], [data-testid="sidebar-base-card"] [aria-selected="true"], aside a[aria-current="page"]) {',
      '  position: relative !important;',
      '}',
      'html[data-ag-cs-style="1"][data-prism-optical-facet="on"] :is([data-row-key^="session:"][aria-selected="true"], [data-row-key^="session:"][data-selected="true"], [data-testid="conversation-row-sidebar"][data-selected="true"], [data-testid="conversation-row-sidebar"][aria-selected="true"], [data-testid="conversation-row-sidebar"][data-active="true"], [data-app-action-sidebar-thread-row][aria-selected="true"], [data-app-action-sidebar-thread-row][data-app-action-sidebar-thread-selected="true"], [data-app-action-sidebar-thread-row][data-app-action-sidebar-thread-active="true"], .monaco-list-row.selected, #app-sidebar [aria-selected="true"], [data-testid="agent-session-row"][aria-selected="true"], .topic-list-item.active, [data-purpose-section-list][data-active="true"], [data-thread-item][data-active="true"], [data-testid="sidebar-base-card"] [aria-selected="true"], aside a[aria-current="page"])::after {',
      '  content: ""; position: absolute; left: 4px; top: 7px; bottom: 7px; width: 2px; border-radius: 999px;',
      '  background: var(--ag-cs-sb-bar); box-shadow: var(--ag-cs-sb-glow); pointer-events: none;',
      '  transform-origin: center; animation: ag-sb-bar-in 210ms cubic-bezier(.22,1.25,.36,1) both;',
      '}',
      'html[data-ag-cs-style="1"][data-ag-cs-sidebar-compact="on"] :is([data-row-key^="session:"], [data-testid="conversation-row-sidebar"]) {',
      '  padding-top: 5px !important; padding-bottom: 5px !important;',
      '}',
      '/* 2.40.1+ ~ 2.41.1+ Hovered Sidebar Automation Overlay Badge Mask, Model Selector Ellipsis & Mascot Menu Yield */',
      'html[data-ag-cs-style="1"] .group\\/headerbtn:hover [data-testid="sidecar-workspace-overlay"] {',
      '  background-color: var(--ag-cs-surface-2, #1A1B22) !important;',
      '}',
      'html[data-ag-cs-style="1"][data-ag-cs-theme="light"] .group\\/headerbtn:hover [data-testid="sidecar-workspace-overlay"] {',
      '  background-color: var(--ag-cs-surface-2, #F1F5F9) !important;',
      '}',
      'html[data-ag-cs-style="1"] [data-testid="model-selector-trigger"] > span:not([data-testid="model-selector-icon"]):not(.ag-pp-mini-keycap) {',
      '  overflow: hidden !important; text-overflow: ellipsis !important; white-space: nowrap !important;',
      '}',
      'html[data-ag-cs-style="1"][data-ag-cs-model-menu="1"] .ag-cs-crab, html[data-ag-cs-style="1"] .ag-cs-crab[data-peek="1"] {',
      '  user-select: none !important; -webkit-user-select: none !important; pointer-events: none !important;',
      '}',
      'html[data-ag-cs-style="1"] .is-stacked > :is(.dock-badge, .micro-badge) {',
      '  max-width: 100% !important; height: auto !important; min-height: 20px !important; padding-top: 2px !important; padding-bottom: 2px !important;',
      '  line-height: 1.3 !important; white-space: normal !important; overflow-wrap: anywhere !important; word-break: break-word !important;',
      '}',
      'html[data-ag-cs-style="1"] .ag-cs-ext-star svg { pointer-events: none !important; }',
      '/* Restrained Original Obsidian Prism Effort Slider & Luminous Quota Bars Beautification */',
      '@keyframes ag-cs-star-drift { from { background-position: 0 0, 12px 6px; } to { background-position: -42px 0, -30px 6px; } }',
      '@keyframes ag-cs-bar-gleam { 0% { transform: translateX(-100%); } 100% { transform: translateX(260%); } }',
      'html[data-ag-cs-style="1"] :is([data-effort-slider], [data-reasoning-effort], [aria-label*="思考"], [aria-label*="推理"], [aria-label*="Effort" i], [aria-label*="Thinking" i]) input[type="range"] {',
      '  -webkit-appearance: none !important; appearance: none !important; height: 8px !important; border-radius: 999px !important;',
      '  background: linear-gradient(90deg, rgba(77,147,248,.68) 0%, rgba(109,40,217,.74) 70%, rgba(168,85,247,.84) 100%) !important;',
      '  box-shadow: inset 0 1px 2px rgba(0,0,0,.32), inset 0 0 0 1px rgba(255,255,255,.06) !important; cursor: pointer !important;',
      '}',
      'html[data-ag-cs-style="1"] :is([data-effort-slider], [data-reasoning-effort], [aria-label*="思考"], [aria-label*="推理"], [aria-label*="Effort" i], [aria-label*="Thinking" i]) input[type="range"]::-webkit-slider-thumb {',
      '  -webkit-appearance: none !important; appearance: none !important; width: 16px !important; height: 16px !important; border-radius: 999px !important;',
      '  background: #FFFFFF !important; border: 0 !important;',
      '  box-shadow: 0 1px 5px rgba(0,0,0,.34), 0 0 0 0.5px rgba(0,0,0,.06) !important;',
      '  transition: transform 120ms cubic-bezier(.2,0,0,1) !important;',
      '}',
      'html[data-ag-cs-style="1"] :is([data-effort-slider], [data-reasoning-effort], [aria-label*="思考"], [aria-label*="推理"], [aria-label*="Effort" i], [aria-label*="Thinking" i]) input[type="range"]::-webkit-slider-thumb:hover {',
      '  transform: scale(1.08) !important;',
      '}',
      'html[data-ag-cs-style="1"] :is([data-slot*="quota"], [class*="quota" i], .dsh-quota-card) :is([role="progressbar"], progress, .mq-bar) {',
      '  border-radius: 999px !important; box-shadow: inset 0 1px 2px rgba(0,0,0,.48), inset 0 0 0 1px rgba(255,255,255,.07) !important;',
      '}',
      '/* Authentic Obsidian Prism Smoked-Glass Permissions / Execution Mode Menu (Antigravity + Cross-Host) */',
      'html[data-ag-cs-style="1"] [data-testid="permissions-menu"] {',
      '  padding: 6px !important; min-width: 248px !important; border-radius: 13px !important;',
      '  background-color: var(--ag-cs-menu-bg, rgba(13,14,18,.95)) !important;',
      '  border: 1px solid var(--ag-cs-border-1, rgba(218,228,255,.09)) !important;',
      '  box-shadow: inset 0 1px 0 rgba(235,243,255,.12), 0 22px 54px -14px rgba(0,0,0,.76) !important;',
      '}',
      'html[data-ag-cs-style="1"] [data-testid="permissions-menu"] [data-testid^="permissions-preset-option-"] {',
      '  position: relative; border-radius: 8px !important; padding: 8px 10px !important; border: 0 !important;',
      '  transition: background-color 130ms ease, box-shadow 130ms ease, color 130ms ease !important;',
      '}',
      'html[data-ag-cs-style="1"] [data-testid="permissions-menu"] [data-testid^="permissions-preset-option-"]:is(:hover, [data-highlighted]) {',
      '  background-color: rgba(218,228,255,.052) !important; box-shadow: inset 0 0 0 1px rgba(226,236,255,.06) !important;',
      '}',
      'html[data-ag-cs-style="1"] [data-testid="permissions-menu"] [data-testid^="permissions-preset-option-"][data-ag-perm-selected="1"] {',
      '  background-color: rgba(156,192,255,.088) !important;',
      '  box-shadow: inset 0 0 0 1px rgba(196,218,255,.10), inset 0 1px 0 rgba(236,244,255,.08) !important;',
      '}',
      'html[data-ag-cs-style="1"][data-ag-cs-theme="light"] [data-testid="permissions-menu"] [data-testid^="permissions-preset-option-"][data-ag-perm-selected="1"] {',
      '  background-color: rgba(15,23,42,.06) !important; box-shadow: inset 0 0 0 1px rgba(15,23,42,.10) !important;',
      '}',
      'html[data-ag-cs-style="1"] [data-testid="permissions-menu"] [data-testid="permissions-default-tag"] > :is(span, button) {',
      '  background: rgba(255,255,255,.045) !important; border: 1px solid rgba(218,228,255,.09) !important;',
      '  border-radius: 999px !important; padding: 0 6px !important; height: 17px !important; font-size: 10px !important;',
      '}',
      'html[data-ag-cs-style="1"] [data-testid="permissions-menu"] :is([data-testid="permissions-sandbox-hint"], [data-ag-perm-sandbox-sep="1"]) {',
      '  display: none !important;',
      '}',
      '/* Authentic Obsidian Prism Smoked Faceted Bubbles, Collapsible Thoughts, Artifact Cards, Ultra-Thin Scrollbars & Mascot Clearance */',
      'html[data-ag-cs-style="1"][data-ag-cs-has-crab="1"] [data-testid="conversation-view"] [data-testid="autoscroll-viewport"] > div.mx-auto.w-full {',
      '  padding-bottom: 76px !important;',
      '}',
      'html[data-ag-cs-style="1"]:not([data-ag-cs-palette="host"]) :is([data-testid="user-message-bubble"], .agy-user-bubble) {',
      '  border-radius: 16px !important;',
      '  background-color: var(--ag-cs-bubble-bg, #131418) !important;',
      '  background-image: linear-gradient(rgba(255,255,255,.028), transparent 55%) !important;',
      '  border: 1px solid var(--ag-cs-bubble-bd, rgba(255,255,255,.075)) !important;',
      '  box-shadow: inset 0 1px 0 rgba(255,255,255,.06), 0 6px 20px -10px rgba(0,0,0,.44) !important;',
      '}',
      'html[data-ag-cs-style="1"][data-ag-cs-theme="light"]:not([data-ag-cs-palette="host"]) :is([data-testid="user-message-bubble"], .agy-user-bubble) {',
      '  background-image: linear-gradient(rgba(255,255,255,.94), rgba(244,248,255,.42) 60%) !important;',
      '  box-shadow: inset 0 1px 0 #FFFFFF, 0 4px 14px -6px rgba(15,23,42,.12) !important;',
      '}',
      'html[data-ag-cs-style="1"] :is([data-testid="worked-for-collapsible"], [data-testid="thinking-collapsible-trigger"], [data-testid="tool-group-collapsible"]) {',
      '  border-radius: var(--ag-cs-r-sm, 4px) !important;',
      '  font-variant-numeric: tabular-nums;',
      '  transition: background-color 120ms ease, color 120ms ease, transform 120ms var(--ag-ease-spring) !important;',
      '}',
      'html[data-ag-cs-style="1"] :is([data-testid="worked-for-collapsible"], [data-testid="thinking-collapsible-trigger"], [data-testid="tool-group-collapsible"]):active {',
      '  transform: scale(0.97);',
      '}',
      'html[data-ag-cs-style="1"] [data-testid="thinking-collapsible-trigger"][aria-expanded="true"] + div {',
      '  border-left: 1px solid var(--ag-cs-thought-rule, rgba(92,198,252,.28)) !important;',
      '  padding: 2px 0 2px 11px !important;',
      '  margin: 2px 0 6px 8px !important;',
      '}',
      'html[data-ag-cs-style="1"] :is([data-testid="artifact-card"], [data-testid="bubble-artifact-card"], .artifact-card) {',
      '  border-radius: var(--ag-cs-r-lg, 12px) !important;',
      '  border: 1px solid var(--ag-cs-bubble-bd, rgba(255,255,255,.08)) !important;',
      '  box-shadow: inset 0 1px 0 rgba(255,255,255,.07), 0 4px 14px -6px rgba(0,0,0,.38) !important;',
      '  transition: background-color 140ms ease, border-color 140ms ease, box-shadow 140ms ease !important;',
      '}',
      'html[data-ag-cs-style="1"] [data-testid="changed-files-card-header"] + div > div {',
      '  border-radius: 10px !important;',
      '  border: 1px solid var(--ag-cs-bubble-bd, rgba(255,255,255,.08)) !important;',
      '}',
      'html[data-ag-cs-style="1"] :is([data-testid="entity-pill"], .inline-pill) {',
      '  border-radius: 6px !important;',
      '  border: 1px solid var(--ag-cs-bubble-bd, rgba(255,255,255,.08)) !important;',
      '  box-shadow: inset 0 1px 0 rgba(255,255,255,.05) !important;',
      '  transition: background-color 120ms ease, border-color 120ms ease !important;',
      '}',
      'html[data-ag-cs-style="1"] :is([data-testid="planner-response-text"], [data-testid="agent-response"], .markdown-body) blockquote {',
      '  position: relative;',
      '  border-left: 2px solid color-mix(in srgb, var(--ag-cs-accent, #669DF6) 62%, transparent) !important;',
      '  padding: 6px 14px !important;',
      '  border-radius: 2px 6px 6px 2px !important;',
      '}',
      'html[data-ag-cs-style="1"] .surface-composer-card:focus-within {',
      '  border-color: color-mix(in srgb, var(--ag-cs-accent, #669DF6) 38%, rgba(218,228,255,.16)) !important;',
      '}',
      'html[data-ag-cs-style="1"] :is(pre, aside, [role="dialog"], .md-table-scroll)::-webkit-scrollbar {',
      '  width: 6px; height: 6px;',
      '}',
      'html[data-ag-cs-style="1"] :is(pre, aside, [role="dialog"], .md-table-scroll)::-webkit-scrollbar-track {',
      '  background: transparent;',
      '}',
      'html[data-ag-cs-style="1"] :is(pre, aside, [role="dialog"], .md-table-scroll)::-webkit-scrollbar-thumb {',
      '  background: var(--ag-cs-scroll-thumb, rgba(242,242,245,.16)); border-radius: 999px;',
      '}',
      'html[data-ag-cs-style="1"] :is(pre, aside, [role="dialog"], .md-table-scroll)::-webkit-scrollbar-thumb:hover {',
      '  background: var(--ag-cs-scroll-thumb-hi, rgba(242,242,245,.30));',
      '}',
      'html[data-ag-cs-style="1"] :is([data-testid="overlay-scrollbar-thumb"], [data-testid="vertical-scrollbar-thumb"], [data-testid="horizontal-scrollbar-thumb"]) {',
      '  background: var(--ag-cs-scroll-thumb, rgba(242,242,245,.18)) !important; border-radius: 999px !important;',
      '  transition: background-color 140ms ease, width 140ms ease, opacity 140ms ease !important;',
      '}',
      'html[data-ag-cs-style="1"] :is([data-testid="overlay-scrollbar"]:hover [data-testid="overlay-scrollbar-thumb"], [data-testid="vertical-scrollbar-thumb"]:hover, [data-testid="horizontal-scrollbar-thumb"]:hover) {',
      '  background: var(--ag-cs-scroll-thumb-hi, rgba(242,242,245,.34)) !important;',
      '}',
      'html[data-ag-cs-style="1"][data-ag-cs-motion="off"] * {',
      '  transition-duration: 0.01ms !important; animation-duration: 0.01ms !important;',
      '}',
      UPSTREAM_REFINED_CSS,
    ].join('\n');
  }

  // In-memory storage adapter for dual-mascot-rig (satisfies zero-host-storage privacy contract)
  var memoryStoreMap = Object.create(null);
  var memoryStorage = {
    getItem: function (k) { return Object.prototype.hasOwnProperty.call(memoryStoreMap, k) ? memoryStoreMap[k] : null; },
    setItem: function (k, v) { memoryStoreMap[k] = String(v); },
    removeItem: function (k) { delete memoryStoreMap[k]; },
  };

  function setAttrIfChanged(el, k, v) {
    if (!el || !el.setAttribute) return;
    if (el.getAttribute(k) !== String(v)) el.setAttribute(k, String(v));
  }

  function queryFirst(selectors) {
    for (var i = 0; i < selectors.length; i += 1) {
      try {
        var found = D.querySelector(selectors[i]);
        if (found) return found;
      } catch (_) {}
    }
    return null;
  }

  function createOpticalSuiteController() {
    var destroyed = false;
    var active = false;
    var obsidianStyleMounted = false;
    var currentSkinMode = 'wallpaper';
    var lastPayload = null;
    var isDark = true;
    var motionTier = 'ultra';
    var ambientScale = 1;
    var vividness = 'balanced';
    var accentTone = 'follow';
    var paletteKey = 'obsidian';
    var lastMascotActAt = 0;
    var spaMo = null;
    var spaRescanTimer = 0;
    var lastBusyAt = 0;
    var glassOverlayActive = false;
    var scrollThrottleBound = false;
    var isStreaming = false;
    var manualStreamingOverride = null;
    var streamPollTimer = 0;
    var onScrollBusy = function () { lastBusyAt = Date.now(); };
    function isPerfBusy() { return isStreaming || (Date.now() - lastBusyAt) < 420; }

    var STREAM_DETECT_SEL = [
      'button[data-streaming="1"]',
      'button[data-testid="input-cancel-button"]',
      'button[data-testid*="stop" i]',
      'button[aria-label*="停止"]',
      'button[aria-label*="中止"]',
      'button[aria-label*="Stop generating" i]',
      'button[aria-label*="Stop response" i]',
      'button[aria-label*="Cancel generation" i]',
      '[data-testid="agent-loading"]',
      '[data-chat-streaming="1"]',
      '[data-streaming="true"]',
    ].join(', ');

    function detectHostStreaming() {
      if (manualStreamingOverride !== null) return manualStreamingOverride;
      if (D.documentElement && D.documentElement.getAttribute('data-dreamskin-streaming') === '1') return true;
      try {
        var el = D.querySelector(STREAM_DETECT_SEL);
        if (el && el.offsetParent !== null && !el.disabled) return true;
      } catch (_) {}
      return false;
    }

    var ACTIVE_SIDEBAR_ROW_SEL = [
      '[data-row-key^="session:"][aria-selected="true"]',
      '[data-row-key^="session:"][data-selected="true"]',
      '[data-testid="conversation-row-sidebar"][data-selected="true"]',
      '[data-testid="conversation-row-sidebar"][aria-selected="true"]',
      '[data-testid="conversation-row-sidebar"][data-active="true"]',
      '[data-app-action-sidebar-thread-row][aria-selected="true"]',
      '[data-app-action-sidebar-thread-row][data-app-action-sidebar-thread-selected="true"]',
      '[data-app-action-sidebar-thread-row][data-app-action-sidebar-thread-active="true"]',
      '[data-testid="agent-session-row"][aria-selected="true"]',
      '.topic-list-item.active',
      '[data-purpose-section-list][data-active="true"]',
      '[data-thread-item][data-active="true"]',
      '.monaco-list-row.selected',
      '#app-sidebar [aria-selected="true"]',
    ].join(', ');

    function syncSidebarRunningRow(running, completed) {
      if (running) {
        var activeRow = null;
        try { activeRow = D.querySelector(ACTIVE_SIDEBAR_ROW_SEL); } catch (_) {}
        if (!activeRow) return;
        activeRow.setAttribute('data-ag-cs-row-running', '1');
        activeRow.removeAttribute('data-ag-cs-sonar');
        if (!activeRow.querySelector('.ag-cs-orbit-spinner, [data-testid="status-loading-spinner"]')) {
          var sp = D.createElement('span');
          sp.className = 'ag-cs-orbit-spinner';
          sp.setAttribute('data-testid', 'status-loading-spinner');
          sp.setAttribute('data-dreamskin-injected', '1');
          sp.setAttribute('aria-hidden', 'true');
          var dot = D.createElement('span');
          dot.setAttribute('data-agent-state-dot', '1');
          sp.appendChild(dot);
          activeRow.appendChild(sp);
        }
      } else {
        var rows = D.querySelectorAll('[data-ag-cs-row-running="1"]');
        for (var i = 0; i < rows.length; i += 1) {
          rows[i].removeAttribute('data-ag-cs-row-running');
          var oldSp = rows[i].querySelector('.ag-cs-orbit-spinner[data-dreamskin-injected="1"]');
          if (oldSp && oldSp.parentNode) oldSp.parentNode.removeChild(oldSp);
          if (completed) {
            rows[i].setAttribute('data-ag-cs-sonar', '1');
            (function (rEl) {
              setTimeout(function () { try { rEl.removeAttribute('data-ag-cs-sonar'); } catch (_) {} }, 760);
            })(rows[i]);
          }
        }
      }
    }

    function setStreamingState(nextRunning, opts) {
      var o = opts && typeof opts === 'object' ? opts : {};
      if (o.manual === true) manualStreamingOverride = Boolean(nextRunning);
      else if (o.manual === false) manualStreamingOverride = null;
      var next = Boolean(nextRunning);
      var prev = isStreaming;
      isStreaming = next;
      if (D.documentElement) {
        if (next) setAttrIfChanged(D.documentElement, 'data-ag-cs-streaming', '1');
        else if (D.documentElement.hasAttribute('data-ag-cs-streaming')) D.documentElement.removeAttribute('data-ag-cs-streaming');
      }
      syncSidebarRunningRow(next, prev && !next && !o.hasError && !o.silent);
      if (next) {
        lastBusyAt = Date.now();
        if (!prev) {
          notifyMascotSafe('activity', {});
          notifyMascotSafe('send', {});
        }
      }
      if (mascotRig && typeof mascotRig.setState === 'function') {
        try {
          mascotRig.setState({
            streaming: next,
            streamTier: Number(o.tier || 2),
            hasError: Boolean(o.hasError),
          });
        } catch (_) {}
      }
      if (inputPetCtl && typeof inputPetCtl.setState === 'function') {
        try {
          inputPetCtl.setState(next ? 'running' : o.hasError ? 'failed' : (prev && !next && !o.silent ? 'completed' : 'idle'), { streaming: next });
        } catch (_) {}
      }
      if (snowCtl && typeof snowCtl.syncPowerState === 'function') {
        try { snowCtl.syncPowerState(); } catch (_) {}
      }
      if (prev && !next && !o.hasError && !o.silent) {
        notifyMascotSafe('complete', {});
      }
      return isStreaming;
    }

    function resolveCampFromModel(name) {
      var s = String(name || '').toLowerCase();
      if (!s) return null;
      if (s.indexOf('claude') >= 0 || s.indexOf('sonnet') >= 0 || s.indexOf('opus') >= 0 || s.indexOf('haiku') >= 0) return 'claude';
      if (s.indexOf('deepseek') >= 0) return 'deepseek';
      if (s.indexOf('kimi') >= 0 || s.indexOf('qwen') >= 0 || s.indexOf('moonshot') >= 0) return 'kimi';
      if (s.indexOf('glm') >= 0 || s.indexOf('minimax') >= 0 || s.indexOf('doubao') >= 0 || s.indexOf('panda') >= 0) return 'panda';
      if (s.indexOf('gpt') >= 0 || s.indexOf('codex') >= 0 || s.indexOf('o1') >= 0 || s.indexOf('o3') >= 0) return 'gpt';
      if (s.indexOf('gemini') >= 0) return 'gemini';
      return null;
    }

    function setCamp(modelOrCamp) {
      var c = resolveCampFromModel(modelOrCamp) || String(modelOrCamp || '').toLowerCase();
      if (!c || !mascotRig || typeof mascotRig.setState !== 'function') return false;
      try {
        mascotRig.setState({ camp: c });
        notifyMascotSafe('campSwitch', { camp: c });
        return true;
      } catch (_) { return false; }
    }

    function pollStreamingState() {
      if (destroyed || !active || D.hidden) return;
      var detected = detectHostStreaming();
      if (detected !== isStreaming) {
        setStreamingState(detected, {});
      }
    }

    function notifyMascotSafe(eventName, payload) {
      if (!mascotRig || typeof mascotRig.notify !== 'function') return;
      try {
        mascotRig.notify(eventName, payload || {});
        if (eventName === 'activity' && typeof mascotRig.syncPowerState === 'function') {
          mascotRig.syncPowerState();
        }
      } catch (_) {}
    }

    var rimCtl = null;
    var rimPointerBound = false;
    var userMovedPointer = false;
    var idleRimTimer = 0;

    var mascotRig = null;
    var mascotStageEl = null;
    var mascotHostEl = null;
    var mascotStyledHostEl = null;
    var mascotOrigStyle = null;
    var mascotSig = '';
    var inputCleanup = null;
    var inputPetCtl = null;
    var snowCtl = null;

    var motionBinding = null;
    var caretCtl = null;
    var caretBoundCleanups = [];
    var iconCtl = null;
    var modelGlyphCtl = null;
    var pulseVialBridgeCtl = null;
    var iconRescanTimer = 0;
    var svgCloneCache = Object.create(null);

    var rippleHostEl = null;
    var rippleParentEl = null;
    var rippleGlow = null;
    var rippleField = null;
    var rippleWaves = null;
    var rippleCanvas = null;
    var rippleGlowCanvas = null;
    var rippleRaf = 0;
    var rippleRo = null;
    var rippleCleanups = [];
    var rippleEnsureAnim = null;
    var rippleState = {
      width: 0,
      height: 0,
      dpr: 1,
      aura: { x: 0, y: 0, active: false },
      lastMoveAt: 0,
      prevMs: 0,
      lx: null,
      ly: null,
      carry: 0,
      opacity: 1,
    };

    var domRescanTimer = 0;

    function ensureOpticalStyle() {
      var head = D.head || D.documentElement;
      if (!head) return;
      var el = D.getElementById(OPTICAL_STYLE_ID);
      if (!el) {
        el = D.createElement('style');
        el.id = OPTICAL_STYLE_ID;
        head.appendChild(el);
      }
      var css = buildOpticalCss();
      if (el.textContent !== css) el.textContent = css;
    }

    function removeOpticalStyle() {
      var el = D.getElementById(OPTICAL_STYLE_ID);
      if (el && el.parentNode) el.parentNode.removeChild(el);
    }

    // ── 1. Prism Rim 300Hz GPU Canvas Controller ────────────────────────────
    var onGlobalPointerMove = function (ev) {
      if (!rimCtl) return;
      userMovedPointer = true;
      rimCtl.onPointerMove(ev);
    };

    function tagPrismBoxes(enable) {
      var composer = queryFirst(COMPOSER_SELECTORS);
      var mirrors = [];
      for (var i = 0; i < MIRROR_CARD_SELECTORS.length; i += 1) {
        try {
          var found = D.querySelectorAll(MIRROR_CARD_SELECTORS[i]);
          for (var j = 0; j < found.length; j += 1) mirrors.push(found[j]);
        } catch (_) {}
      }

      if (!enable) {
        var tagged = D.querySelectorAll('[data-dreamskin-prism-tagged="1"]');
        for (var k = 0; k < tagged.length; k += 1) {
          tagged[k].removeAttribute('data-ag-cs-prism-box');
          tagged[k].removeAttribute('data-ag-cs-prism-mirror');
          tagged[k].removeAttribute('data-dreamskin-prism-tagged');
          if (tagged[k].getAttribute('data-dreamskin-added-composer-cls') === '1') {
            if (tagged[k].classList) tagged[k].classList.remove('surface-composer-card');
            tagged[k].removeAttribute('data-dreamskin-added-composer-cls');
          }
        }
        var addedCls = D.querySelectorAll('[data-dreamskin-added-composer-cls="1"]');
        for (var a = 0; a < addedCls.length; a += 1) {
          if (addedCls[a].classList) addedCls[a].classList.remove('surface-composer-card');
          addedCls[a].removeAttribute('data-dreamskin-added-composer-cls');
        }
        return null;
      }

      if (composer) {
        setAttrIfChanged(composer, 'data-ag-cs-prism-box', '1');
        setAttrIfChanged(composer, 'data-dreamskin-prism-tagged', '1');
        if (composer.classList && !composer.classList.contains('surface-composer-card')) {
          composer.classList.add('surface-composer-card');
          setAttrIfChanged(composer, 'data-dreamskin-added-composer-cls', '1');
        }
      }
      for (var m = 0; m < mirrors.length; m += 1) {
        setAttrIfChanged(mirrors[m], 'data-ag-cs-prism-box', '1');
        setAttrIfChanged(mirrors[m], 'data-ag-cs-prism-mirror', '1');
        setAttrIfChanged(mirrors[m], 'data-dreamskin-prism-tagged', '1');
      }
      return composer;
    }

    function seedAmbientComposerRim(composer) {
      if (!rimCtl || !composer || userMovedPointer) return;
      try {
        var r = composer.getBoundingClientRect();
        if (r && r.width > 40 && r.height > 20) {
          rimCtl.onPointerMove({ clientX: r.left + r.width * 0.28, clientY: r.top + 2 });
        }
      } catch (_) {}
    }

    function teardownRim() {
      if (idleRimTimer) { clearTimeout(idleRimTimer); idleRimTimer = 0; }
      if (rimPointerBound) {
        G.removeEventListener('pointermove', onGlobalPointerMove);
        rimPointerBound = false;
      }
      if (rimCtl) {
        try { rimCtl.teardown(); } catch (_) {}
        rimCtl = null;
      }
      tagPrismBoxes(false);
    }

    function syncRim(enable) {
      var mod = G.__agPrismRimCanvas;
      if (!enable || !mod || typeof mod.createPrismRimCanvasController !== 'function') {
        teardownRim();
        return;
      }
      var composer = tagPrismBoxes(true);
      if (!rimCtl) {
        rimCtl = mod.createPrismRimCanvasController({
          isDestroyed: function () { return destroyed || !active; },
          isDarkTheme: function () { return isDark; },
          motionReduced: function () { return motionTier === 'off'; },
          getMinFrameGapMs: function () { return isPerfBusy() ? 80 : 16; },
          getAmbientIntensity: function () { return ambientScale; },
          getAccentTone: function () { return accentTone; },
          canMountRealCanvas: function (el) { return Boolean(el && el.isConnected !== false); },
          setAttrIfChanged: setAttrIfChanged,
          runGuardedMut: function (fn) { try { fn(); } catch (_) {} },
          getActiveCrystalTrack: function () { return modelGlyphCtl && typeof modelGlyphCtl.getActiveCrystalTrack === 'function' ? modelGlyphCtl.getActiveCrystalTrack() : null; },
          setCrystalPointerClient: function (x, y) { if (modelGlyphCtl && typeof modelGlyphCtl.setCrystalPointerClient === 'function') modelGlyphCtl.setCrystalPointerClient(x, y); },
          onPointerActivity: function () {
            var now = Date.now();
            if (now - lastMascotActAt >= 2400) {
              lastMascotActAt = now;
              notifyMascotSafe('activity', {});
            }
          },
          onComposerRimUpdate: function (info) {
            try { if (mascotRig && mascotRig.setRimLight) mascotRig.setRimLight(info); } catch (_) {}
          },
        });
      }
      if (!rimPointerBound) {
        G.addEventListener('pointermove', onGlobalPointerMove, { passive: true });
        rimPointerBound = true;
      }
      rimCtl.markDirty();
      rimCtl.invalidateMetrics();
      if (!userMovedPointer && composer) {
        if (idleRimTimer) clearTimeout(idleRimTimer);
        idleRimTimer = setTimeout(function () {
          idleRimTimer = 0;
          seedAmbientComposerRim(composer);
        }, 120);
      }
    }

    // ── 2. Real Obsidian Prism Pixel Mascot Stage (dual-mascot-rig.js) ──────
    function unbindComposerInput() {
      if (inputCleanup) {
        try { inputCleanup(); } catch (_) {}
        inputCleanup = null;
      }
    }

    function bindComposerInput(host) {
      unbindComposerInput();
      if (!host) return;
      var input = host.querySelector('textarea, [data-composer-input], [contenteditable="true"], input[type="text"]');
      if (!input) return;
      var onInput = function () {
        if (!mascotRig || !mascotRig.onUserType) return;
        var val = typeof input.value === 'string' ? input.value : (input.textContent || '');
        try { mascotRig.onUserType(val); } catch (_) {}
      };
      var onGlobalAct = function () {
        var now = Date.now();
        if (now - lastMascotActAt >= 2400) {
          lastMascotActAt = now;
          notifyMascotSafe('activity', {});
        }
      };
      input.addEventListener('input', onInput, { passive: true });
      D.addEventListener('pointerdown', onGlobalAct, { passive: true });
      D.addEventListener('keydown', onGlobalAct, { passive: true });
      inputCleanup = function () {
        try { input.removeEventListener('input', onInput); } catch (_) {}
        try { D.removeEventListener('pointerdown', onGlobalAct); } catch (_) {}
        try { D.removeEventListener('keydown', onGlobalAct); } catch (_) {}
      };
    }

    function restoreMascotHostStyle() {
      var host = mascotStyledHostEl;
      var orig = mascotOrigStyle;
      mascotStyledHostEl = null;
      mascotOrigStyle = null;
      if (!host) return;
      try {
        if (host.style) {
          if (orig && orig.changedPos) {
            if (orig.position) host.style.position = orig.position;
            else if (typeof host.style.removeProperty === 'function') host.style.removeProperty('position');
            else host.style.position = '';
          }
          if (orig) {
            if (orig.overflow) host.style.overflow = orig.overflow;
            else if (typeof host.style.removeProperty === 'function') host.style.removeProperty('overflow');
            else host.style.overflow = '';
          }
        }
        if (typeof host.removeAttribute === 'function') {
          host.removeAttribute('data-ds-orig-position');
          host.removeAttribute('data-ds-orig-overflow');
        }
      } catch (_) {}
    }

    function teardownMascot() {
      unbindComposerInput();
      if (mascotRig) {
        try { mascotRig.dispose(); } catch (_) {}
        mascotRig = null;
      }
      if (inputPetCtl) {
        try { inputPetCtl.dispose(); } catch (_) {}
        inputPetCtl = null;
      }
      if (snowCtl) {
        try { snowCtl.dispose(); } catch (_) {}
        snowCtl = null;
      }
      if (mascotStageEl && mascotStageEl.parentNode) {
        mascotStageEl.parentNode.removeChild(mascotStageEl);
      }
      restoreMascotHostStyle();
      var fallback = D.getElementById(FALLBACK_ANCHOR_ID);
      if (fallback && fallback.parentNode) fallback.parentNode.removeChild(fallback);
      mascotStageEl = null;
      mascotHostEl = null;
      mascotSig = '';
      if (D.documentElement) D.documentElement.removeAttribute('data-ag-cs-has-crab');
    }

    function resolveMascotAnchor() {
      var composer = queryFirst(COMPOSER_SELECTORS);
      if (composer) return { host: composer, isFallback: false };
      if (!D.body) return null;
      var fb = D.getElementById(FALLBACK_ANCHOR_ID);
      if (!fb) {
        fb = D.createElement('div');
        fb.id = FALLBACK_ANCHOR_ID;
        D.body.appendChild(fb);
      }
      return { host: fb, isFallback: true };
    }

    function syncMascot(enable, cfg, appId) {
      var companions = (cfg && cfg.companions && typeof cfg.companions === 'object') ? cfg.companions : {};
      var compMode = String(companions.mode || cfg?.companionMode || 'dual-theater').toLowerCase();
      var seasonalOn = companions.seasonalDecor !== false && cfg?.seasonalDecor !== false;

      if (!enable || compMode === 'off') {
        teardownMascot();
        return;
      }

      if (compMode === 'input-pet') {
        if (mascotRig) {
          unbindComposerInput();
          try { mascotRig.dispose(); } catch (_) {}
          mascotRig = null;
          if (mascotStageEl && mascotStageEl.parentNode) mascotStageEl.parentNode.removeChild(mascotStageEl);
          restoreMascotHostStyle();
          mascotStageEl = null;
          mascotHostEl = null;
          mascotSig = '';
        }
        var ipMod = G.__dreamSkinInputPet;
        var ipAnchor = resolveMascotAnchor();
        if (!ipMod || !ipAnchor || !ipAnchor.host) {
          teardownMascot();
          return;
        }
        if (!inputPetCtl) {
          inputPetCtl = ipMod.createInputPetRuntime({
            doc: D,
            config: {
              inputPetKind: companions.inputPetKind || cfg?.inputPetKind || 'sprite',
              inputPetSize: companions.inputPetSize || cfg?.inputPetSize || 64,
              inputPetImages: companions.inputPetImages || cfg?.inputPetImages || {},
              language: cfg?.language || 'zh-CN',
            },
          });
        } else {
          inputPetCtl.updateConfig({
            inputPetKind: companions.inputPetKind || cfg?.inputPetKind || 'sprite',
            inputPetSize: companions.inputPetSize || cfg?.inputPetSize || 64,
            inputPetImages: companions.inputPetImages || cfg?.inputPetImages || {},
            language: cfg?.language || 'zh-CN',
          });
        }
        inputPetCtl.mount(ipAnchor.host);
        setAttrIfChanged(D.documentElement, 'data-ag-cs-has-crab', '1');
        return;
      }

      if (inputPetCtl) {
        try { inputPetCtl.dispose(); } catch (_) {}
        inputPetCtl = null;
      }

      var rigMod = G.__agDualMascotRig;
      var mCfg = resolveMascotConfig(cfg, appId);
      if (mCfg.mascot === 'off' || !rigMod || typeof rigMod.mountDualMascotStage !== 'function') {
        teardownMascot();
        return;
      }
      var anchor = resolveMascotAnchor();
      if (!anchor || !anchor.host) return;
      var targetHost = anchor.host;
      var chromaOn = Boolean(cfg && cfg.prismaticCoat);
      var nextSig = mCfg.mascot + '|' + mCfg.camp + '|' + (mCfg.miniPileEnabled ? '1' : '0') + '|ch:' + (chromaOn ? '1' : '0') + '|w:' + (seasonalOn ? '1' : '0');

      // Sync rainbow chroma coat easter-egg state via in-memory storage before mount
      if (chromaOn) memoryStorage.setItem('__op_chroma_v1', '1');
      else memoryStorage.removeItem('__op_chroma_v1');

      if (mascotRig && mascotHostEl === targetHost && mascotStageEl && mascotStageEl.isConnected) {
        if (mascotSig !== nextSig) {
          teardownMascot();
        } else {
          if (typeof mascotRig.setState === 'function') {
            try { mascotRig.setState({ winter: seasonalOn }); } catch (_) {}
          }
          if (cfg && cfg.habitatMode && typeof mascotRig.setHabitatPreview === 'function') {
            try { mascotRig.setHabitatPreview(cfg.habitatMode); } catch (_) {}
          }
          setAttrIfChanged(D.documentElement, 'data-ag-cs-has-crab', '1');
          return;
        }
      } else if (mascotRig) {
        teardownMascot();
      }

      if (!anchor.isFallback && targetHost.style) {
        var origPos = targetHost.style.position || '';
        var origOv = targetHost.style.overflow || '';
        var changedPos = false;
        var cs = typeof G.getComputedStyle === 'function' ? G.getComputedStyle(targetHost) : null;
        if (cs && cs.position === 'static') {
          targetHost.style.position = 'relative';
          changedPos = true;
        }
        targetHost.style.overflow = 'visible';
        mascotStyledHostEl = targetHost;
        mascotOrigStyle = { changedPos: changedPos, position: origPos, overflow: origOv };
        setAttrIfChanged(targetHost, 'data-ds-orig-position', origPos);
        setAttrIfChanged(targetHost, 'data-ds-orig-overflow', origOv);
      }

      // CRITICAL: appendChild (EXACT match to Obsidian Prism ui-runtime.js line 605) so mascots' feet
      // sit crisply IN FRONT of the composer top border — NEVER clipped behind composer background!
      var stage = D.createElement('div');
      stage.className = 'ag-cs-crab ag-cs-dual-stage';
      stage.setAttribute(MASCOT_STAGE_ATTR, '1');
      stage.setAttribute('data-mascot-stage', 'true');
      targetHost.appendChild(stage);

      mascotHostEl = targetHost;
      mascotStageEl = stage;
      mascotSig = nextSig;
      setAttrIfChanged(D.documentElement, 'data-ag-cs-has-crab', '1');

      try {
        mascotRig = rigMod.mountDualMascotStage(stage, {
          mascot: mCfg.mascot,
          camp: mCfg.camp,
          streaming: isStreaming,
          streamTier: 2,
          hasError: false,
          yieldMode: 'none',
          leapOffsetY: 0,
          popoverRightWidth: 0,
          miniPileEnabled: mCfg.miniPileEnabled,
          orchestrator: false,
          winter: seasonalOn,
          storage: memoryStorage,
          reducedMotion: motionTier === 'off',
          keepAliveWhileVisible: true,
          dozeAfterMs: 180000,
          dozeAfterNightMs: 120000,
          firstTheaterDelayMs: 2200,
        });
        if (seasonalOn && G.__agPrismHolidaySnow && typeof G.__agPrismHolidaySnow.mountHolidaySnowEnhancer === 'function' && !snowCtl) {
          snowCtl = G.__agPrismHolidaySnow.mountHolidaySnowEnhancer({
            doc: D,
            getMotionTier: function () { return motionTier; },
            isStreaming: function () { return isStreaming; },
          });
        } else if (!seasonalOn && snowCtl) {
          try { snowCtl.dispose(); } catch (_) {}
          snowCtl = null;
        }
        bindComposerInput(targetHost);
        if (cfg && cfg.habitatMode && typeof mascotRig.setHabitatPreview === 'function') {
          try { mascotRig.setHabitatPreview(cfg.habitatMode); } catch (_) {}
        }
        // Kick off authentic idle theater & wake out of night-time doze immediately upon mount
        setTimeout(function () {
          if (!destroyed && active && mascotRig) {
            notifyMascotSafe('activity', {});
            if (rimCtl && !userMovedPointer && !anchor.isFallback) {
              seedAmbientComposerRim(targetHost);
            }
          }
        }, 140);
      } catch (_) {
        teardownMascot();
      }
    }

    // ── 3. Authentic WebGL2 Brand Horizon Glow + Interactive ASCII Character Matrix (ripple-core.js) ──
    function teardownRipple() {
      if (rippleRaf && typeof G.cancelAnimationFrame === 'function') {
        G.cancelAnimationFrame(rippleRaf);
        rippleRaf = 0;
      }
      if (rippleRo) {
        try { rippleRo.disconnect(); } catch (_) {}
        rippleRo = null;
      }
      for (var i = 0; i < rippleCleanups.length; i += 1) {
        try { rippleCleanups[i](); } catch (_) {}
      }
      rippleCleanups = [];
      try { if (rippleField && rippleField.dispose) rippleField.dispose(true); } catch (_) {}
      try { if (rippleGlow && rippleGlow.dispose) rippleGlow.dispose(true); } catch (_) {}
      if (rippleHostEl && rippleHostEl.parentNode) {
        rippleHostEl.parentNode.removeChild(rippleHostEl);
      }
      if (rippleParentEl) {
        rippleParentEl.removeAttribute('data-dreamskin-ripple-parent');
      }
      rippleHostEl = null;
      rippleParentEl = null;
      rippleGlow = null;
      rippleField = null;
      rippleWaves = null;
      rippleCanvas = null;
      rippleGlowCanvas = null;
      rippleEnsureAnim = null;
      rippleState.width = 0;
      rippleState.height = 0;
    }

    function resolveSpectrumName() {
      if (accentTone === 'cobalt' || accentTone === 'iris' || accentTone === 'amber' || accentTone === 'mono') return accentTone;
      return paletteKey === 'warm' ? 'warm' : 'default';
    }

    function syncRipple(enable, opacity) {
      // CRITICAL FIX: ripple-core.js registers on G.__agCsRippleCore!
      var rc = G.__agCsRippleCore || G.__agPrismRipple;
      if (!enable || !rc || ambientScale <= 0.01) {
        teardownRipple();
        return;
      }
      var parent = queryFirst(MAIN_STAGE_SELECTORS) || D.body;
      if (!parent) return;

      rippleState.opacity = Math.max(0.15, Math.min(1, Number(opacity || 1)));

      if (rippleHostEl && rippleParentEl === parent && rippleHostEl.isConnected) {
        rippleHostEl.style.opacity = String(rippleState.opacity);
        if (rippleField && rippleField.invalidate) rippleField.invalidate();
        if (rippleGlow && rippleGlow.invalidate) rippleGlow.invalidate();
        if (typeof rippleEnsureAnim === 'function') rippleEnsureAnim();
        return;
      }

      teardownRipple();
      rippleParentEl = parent;
      setAttrIfChanged(parent, 'data-dreamskin-ripple-parent', '1');

      var host = D.createElement('div');
      host.className = 'ag-cs-ripple-host';
      host.setAttribute(RIPPLE_HOST_ATTR, '1');
      host.setAttribute('aria-hidden', 'true');
      host.style.opacity = String(rippleState.opacity);

      var glowCv = D.createElement('canvas');
      glowCv.className = 'ag-cs-brand-glow';
      glowCv.setAttribute('aria-hidden', 'true');

      var fieldCv = D.createElement('canvas');
      fieldCv.className = 'ag-cs-ripple-canvas';
      fieldCv.setAttribute('aria-hidden', 'true');

      host.appendChild(glowCv);
      host.appendChild(fieldCv);
      parent.insertBefore(host, parent.firstChild);

      rippleHostEl = host;
      rippleGlowCanvas = glowCv;
      rippleCanvas = fieldCv;

      function layoutRipple() {
        if (!rippleParentEl || !rippleCanvas || !rippleGlowCanvas) return;
        var w = Math.max(120, rippleParentEl.clientWidth || G.innerWidth || 960);
        var h = Math.max(120, rippleParentEl.clientHeight || G.innerHeight || 680);
        // Cap DPR at 1.25 (1.0 when liquid glass blur is layered above) to cut HiDPI GPU fill-rate by 60-75%
        var maxDpr = glassOverlayActive ? 1.0 : 1.25;
        var dpr = Math.min(G.devicePixelRatio || 1, maxDpr);
        if (w === rippleState.width && h === rippleState.height && dpr === rippleState.dpr && rippleField) return;
        rippleState.width = w;
        rippleState.height = h;
        rippleState.dpr = dpr;

        var cw = rc.RIPPLE.cellWidth;
        var ch = rc.RIPPLE.cellHeight;
        var cols = Math.ceil(w / cw);
        var rows = Math.ceil(h / ch);

        rippleCanvas.width = Math.round(cols * cw * dpr);
        rippleCanvas.height = Math.round(rows * ch * dpr);
        rippleCanvas.style.width = (cols * cw) + 'px';
        rippleCanvas.style.height = (rows * ch) + 'px';

        try { if (rippleField && rippleField.dispose) rippleField.dispose(true); } catch (_) {}
        rippleWaves = rc.createWaveField(cols, rows);
        rippleField = rc.createGlyphField(rippleCanvas, cols, rows, rippleWaves, {});
        if (!rippleField || rippleField.mode === 'none') {
          rippleField = rc.createGlyphField(rippleCanvas, cols, rows, rippleWaves, { prefer2D: true });
        }

        if (!rippleGlow && typeof rc.mountBrandHorizonGlow === 'function') {
          rippleGlow = rc.mountBrandHorizonGlow(rippleGlowCanvas, {});
          if (!rippleGlow || rippleGlow.mode === 'none') {
            rippleGlow = rc.mountBrandHorizonGlow(rippleGlowCanvas, { prefer2D: true });
          }
        }
        if (rippleGlow && rippleGlow.resize) {
          rippleGlow.resize(w, h, 0.65);
        }
      }

      function readPaletteTokens() {
        var cs = typeof G.getComputedStyle === 'function' ? G.getComputedStyle(rippleCanvas) : null;
        var sp = resolveSpectrumName();
        var defWave = isDark
          ? (sp === 'warm' ? [217, 119, 87] : [214, 218, 228])
          : (sp === 'warm' ? [194, 89, 52] : [37, 99, 235]);
        var defInk = isDark ? [146, 148, 156] : [104, 114, 134];
        var ink = (cs && rc.parseCssColorToRgb(cs.getPropertyValue('--ag-cs-ripple-ink'))) || defInk;
        var wave = (cs && rc.parseCssColorToRgb(cs.getPropertyValue('--ag-cs-ripple-wave'))) || defWave;
        return { ink: ink, wave: wave, spectrum: sp };
      }

      var lastDrawAt = 0;
      function drawRippleFrame(now) {
        var dt = rippleState.prevMs ? Math.min(0.05, Math.max(0, (now - rippleState.prevMs) / 1000)) : 0.016;
        rippleState.prevMs = now;
        var still = motionTier === 'off';
        if (rippleWaves) rippleWaves.advance(still ? 0 : dt);
        var tok = readPaletteTokens();
        var auraOn = rippleState.aura.active && !still && (now - rippleState.lastMoveAt < 1800);
        if (rippleGlow && rippleGlow.draw) {
          var isMono = tok.spectrum === 'mono';
          var vPrism = vividness === 'soft' ? 0.22 : vividness === 'vivid' ? 0.78 : 0.44;
          var vReach = vividness === 'soft' ? 0.44 : vividness === 'vivid' ? 0.58 : 0.48;
          var vSpeed = vividness === 'soft' ? 0.9 : vividness === 'vivid' ? 1.25 : 1.05;
          var breathSurge = still || isMono || vividness !== 'vivid'
            ? 0
            : 0.08 + 0.08 * Math.sin(now * 0.0005);
          var horizonPrism = isMono ? 0.18 : vPrism;
          rippleGlow.draw(now, {
            dark: isDark,
            still: still,
            strength: 1,
            reach: vReach,
            prism: horizonPrism,
            surge: breathSurge,
            speed: vSpeed,
            ambientIntensity: ambientScale,
            spectrum: tok.spectrum,
          });
        }
        if (rippleField && rippleField.draw) {
          var pGain = vividness === 'soft' ? 0.78 : vividness === 'vivid' ? 1.2 : 1.0;
          rippleField.draw(now, {
            ink: tok.ink,
            wave: tok.wave,
            dark: isDark,
            fontFamily: 'ui-monospace, Consolas, monospace',
            conv: false,
            alphaScale: vividness === 'soft' ? 0.85 : 1.0,
            nebulaLiftScale: vividness === 'vivid' ? 1.16 : 1.0,
            auraLiftScale: vividness === 'vivid' ? 1.14 : 1.0,
            prismStrength: Math.min(1.25, ambientScale * (tok.spectrum === 'mono' ? 0.45 : pGain)),
            ambientIntensity: ambientScale,
            spectrum: tok.spectrum,
            aura: auraOn
              ? { x: rippleState.aura.x, y: rippleState.aura.y, radius: 230, strength: ambientScale, active: true }
              : { x: 0, y: 0, radius: 230, strength: 0, active: false },
            auraPhase: now * 0.0006,
          }, still);
        }
      }

      function tick(now) {
        rippleRaf = 0;
        if (destroyed || !active || !rippleHostEl || !rippleHostEl.isConnected) return;
        if (D.hidden || motionTier === 'off') return;
        // Streaming / scroll / glass adaptive frame pacing: silky 30fps on pointer interaction,
        // 12fps calm breathing when idle, and immediate yield during rapid scroll or AI token streaming bursts!
        var pointerActive = (now - rippleState.lastMoveAt) < 1600;
        var minGap = isPerfBusy()
          ? 240
          : glassOverlayActive
            ? (pointerActive ? 55 : 140)
            : (pointerActive ? 32 : 84);
        if (now - lastDrawAt >= minGap) {
          lastDrawAt = now;
          drawRippleFrame(now);
        }
        if (motionTier !== 'off' && !D.hidden && typeof G.requestAnimationFrame === 'function') {
          rippleRaf = G.requestAnimationFrame(tick);
        }
      }

      function syncRippleAnim() {
        if (destroyed || !active || !rippleHostEl || !rippleHostEl.isConnected) return;
        if (motionTier === 'off') {
          if (rippleRaf && typeof G.cancelAnimationFrame === 'function') {
            G.cancelAnimationFrame(rippleRaf);
            rippleRaf = 0;
          }
          if (!D.hidden) {
            var nowOff = (G.performance && typeof G.performance.now === 'function') ? G.performance.now() : Date.now();
            drawRippleFrame(nowOff);
          }
          return;
        }
        if (D.hidden) {
          if (rippleRaf && typeof G.cancelAnimationFrame === 'function') {
            G.cancelAnimationFrame(rippleRaf);
            rippleRaf = 0;
          }
          return;
        }
        if (!rippleRaf && typeof G.requestAnimationFrame === 'function') {
          rippleState.prevMs = (G.performance && typeof G.performance.now === 'function') ? G.performance.now() : Date.now();
          rippleRaf = G.requestAnimationFrame(tick);
        }
      }
      rippleEnsureAnim = syncRippleAnim;

      var onMove = function (ev) {
        if (!rippleCanvas || motionTier === 'off') return;
        var r = rippleCanvas.getBoundingClientRect();
        var x = ev.clientX - r.left;
        var y = ev.clientY - r.top;
        if (x < 0 || y < 0 || x > r.width || y > r.height) return;
        var now = performance.now();
        if (rippleState.lx !== null && rippleState.ly !== null && rippleWaves) {
          var dist = Math.hypot(x - rippleState.lx, y - rippleState.ly);
          var spd = dist / Math.max(0.006, (now - rippleState.lastMoveAt) / 1000);
          if (spd >= 220) {
            rippleState.carry += dist;
            if (rippleState.carry >= 42) {
              rippleState.carry = 0;
              rippleWaves.skimmer(
                Math.floor(x / rc.RIPPLE.cellWidth),
                Math.floor(y / rc.RIPPLE.cellHeight),
                Math.min(1, Math.max(0.08, (spd - 220) / 1800))
              );
            }
          }
        }
        rippleState.lx = x;
        rippleState.ly = y;
        rippleState.aura.x = x;
        rippleState.aura.y = y;
        rippleState.aura.active = true;
        rippleState.lastMoveAt = now;
        if (rippleField && rippleField.invalidate) rippleField.invalidate();
      };

      var onPress = function (ev) {
        if (ev.button !== 0 || !rippleCanvas || !rippleWaves || motionTier === 'off') return;
        var tgt = ev.target;
        if (tgt && tgt.closest && tgt.closest('button, input, textarea, select, [data-dreamskin-control-panel]')) return;
        var r = rippleCanvas.getBoundingClientRect();
        var x = ev.clientX - r.left;
        var y = ev.clientY - r.top;
        if (x < 0 || y < 0 || x > r.width || y > r.height) return;
        rippleWaves.disturb(Math.floor(x / rc.RIPPLE.cellWidth), Math.floor(y / rc.RIPPLE.cellHeight));
        if (rippleField && rippleField.invalidate) rippleField.invalidate();
        if (mascotRig && mascotHostEl) {
          try {
            var mr = mascotHostEl.getBoundingClientRect();
            notifyMascotSafe('ripple', { x: ev.clientX - mr.left });
          } catch (_) {}
        }
      };

      var onVisibilityChange = function () {
        syncRippleAnim();
      };
      parent.addEventListener('pointermove', onMove, { passive: true });
      parent.addEventListener('pointerdown', onPress, { passive: true });
      D.addEventListener('visibilitychange', onVisibilityChange);
      rippleCleanups.push(function () {
        parent.removeEventListener('pointermove', onMove);
        parent.removeEventListener('pointerdown', onPress);
        D.removeEventListener('visibilitychange', onVisibilityChange);
      });

      if (typeof G.ResizeObserver === 'function') {
        rippleRo = new G.ResizeObserver(function () {
          layoutRipple();
        });
        rippleRo.observe(parent);
      }

      layoutRipple();
      if (rippleField && typeof rippleField.triggerTideSwell === 'function' && motionTier !== 'off') {
        try { rippleField.triggerTideSwell(); } catch (_) {}
      }
      if (rippleWaves && motionTier !== 'off') {
        try {
          rippleWaves.disturb(
            Math.floor((rippleState.width * 0.48) / rc.RIPPLE.cellWidth),
            Math.floor((rippleState.height * 0.72) / rc.RIPPLE.cellHeight),
            { amplitudeScale: 0.9, radiusScale: 1.15 }
          );
        } catch (_) {}
      }
      syncRippleAnim();
    }

    // ── 4. 4-Tier Spring Motion Engine, Animated Lucide Icons & Smooth Caret ──
    function cloneCachedSvgElement(cacheKey, svgMarkup) {
      if (!svgMarkup || !D || typeof D.createElement !== 'function') return null;
      var tpl = svgCloneCache[cacheKey];
      if (!tpl) {
        try {
          var box = D.createElement('div');
          box.innerHTML = svgMarkup;
          var firstSvg = box.querySelector ? box.querySelector('svg') : box.firstChild;
          if (!firstSvg) return null;
          tpl = firstSvg;
          svgCloneCache[cacheKey] = tpl;
        } catch (_) {
          return null;
        }
      }
      try {
        return typeof tpl.cloneNode === 'function' ? tpl.cloneNode(true) : null;
      } catch (_) {
        return null;
      }
    }

    function teardownMotionAndCaret() {
      if (iconRescanTimer) {
        clearTimeout(iconRescanTimer);
        iconRescanTimer = 0;
      }
      if (iconCtl && typeof iconCtl.restoreAll === 'function') {
        try { iconCtl.restoreAll(); } catch (_) {}
      }
      iconCtl = null;
      if (motionBinding && motionBinding.unbind) {
        try { motionBinding.unbind(); } catch (_) {}
      }
      motionBinding = null;
      for (var i = 0; i < caretBoundCleanups.length; i += 1) {
        try { caretBoundCleanups[i](); } catch (_) {}
      }
      caretBoundCleanups = [];
      if (caretCtl && caretCtl.teardown) {
        try { caretCtl.teardown(); } catch (_) {}
      }
      caretCtl = null;
    }

    function syncMotionAndCaret(enable) {
      if (!enable || motionTier === 'off') {
        teardownMotionAndCaret();
        return;
      }
      var me = G.__agMotionEngine;
      if (me && typeof me.bindMicroInteractions === 'function' && !motionBinding) {
        motionBinding = me.bindMicroInteractions(D, { motionTier: motionTier });
      }
      var ai = G.__agAnimatedIcons;
      if (ai && typeof ai.createHostIconController === 'function') {
        if (!iconCtl) {
          iconCtl = ai.createHostIconController({
            doc: D,
            win: G,
            isMotionStandardOrUltra: function () {
              return active && !destroyed && (motionTier === 'standard' || motionTier === 'ultra');
            },
            cloneCachedSvgElement: cloneCachedSvgElement,
          });
        }
        try { iconCtl.sync(); } catch (_) {}
      }
      var sc = G.__agPrismSmoothCaret;
      if (sc && typeof sc.createSmoothCaretController === 'function' && !caretCtl) {
        caretCtl = sc.createSmoothCaretController({
          isDestroyed: function () { return destroyed || !active; },
          isEnabled: function () { return active && motionTier !== 'off'; },
          setAttrIfChanged: setAttrIfChanged,
          runGuardedMut: function (fn) { try { fn(); } catch (_) {} },
        });
        var onSel = function () { if (caretCtl) caretCtl.queue(false, false, false, false); };
        var onType = function () { if (caretCtl) caretCtl.queue(true, false, false, false); };
        D.addEventListener('selectionchange', onSel, { passive: true });
        D.addEventListener('input', onType, { passive: true });
        D.addEventListener('focusin', onSel, { passive: true });
        D.addEventListener('focusout', onSel, { passive: true });
        caretBoundCleanups.push(function () {
          D.removeEventListener('selectionchange', onSel);
          D.removeEventListener('input', onType);
          D.removeEventListener('focusin', onSel);
          D.removeEventListener('focusout', onSel);
        });
      }
    }


    function teardownModelGlyph() {
      if (modelGlyphCtl && typeof modelGlyphCtl.teardownCrystalMount === 'function') {
        try { modelGlyphCtl.teardownCrystalMount(); } catch (_) {}
      }
      modelGlyphCtl = null;
    }

    function syncModelGlyph(enable, cfg) {
      var mod = G.__agPrismModelGlyphCrystal || G.__dsModelGlyphCrystal;
      if (!enable || !mod || typeof mod.createModelGlyphCrystalController !== 'function') {
        teardownModelGlyph();
        return;
      }
      if (!modelGlyphCtl) {
        modelGlyphCtl = mod.createModelGlyphCrystalController({
          animatedIcons: G.__agAnimatedIcons || null,
          getCrystalPrismCore: function () { return G.__agCrystalPrismCore || G.__dsCrystalPrismCore || null; },
          isComposerRestyleEnabled: function () { return active && !destroyed; },
          isZh: function () { return String((cfg && cfg.language) || 'zh-CN').toLowerCase().indexOf('zh') === 0; },
          setAttrIfChanged: setAttrIfChanged,
          getLastPointerPos: function () { return rimCtl && typeof rimCtl.getLastPointerPos === 'function' ? rimCtl.getLastPointerPos() : { x: -9999, y: -9999 }; },
          getCfg: function () { return cfg || {}; },
        });
      }
      try {
        var btn = D.querySelector('[data-testid="model-selector-trigger"]');
        var info = btn && typeof modelGlyphCtl.syncModelGlyphOnButton === 'function' ? modelGlyphCtl.syncModelGlyphOnButton(btn) : null;
        if (typeof modelGlyphCtl.syncModelSelectorPanel === 'function') modelGlyphCtl.syncModelSelectorPanel(info);
      } catch (_) {}
    }

    function teardownPulseVialBridge() {
      if (pulseVialBridgeCtl && typeof pulseVialBridgeCtl.destroy === 'function') {
        try { pulseVialBridgeCtl.destroy(); } catch (_) {}
      }
      pulseVialBridgeCtl = null;
      if (G.__agPrismSetting && G.__agPrismSetting.__dsFallback) {
        try { delete G.__agPrismSetting; } catch (_) {}
      }
    }

    function resolveVialModeAttr(cfg) {
      var direct = cfg && (cfg.telemetryVialMode || (cfg.telemetry && cfg.telemetry.vialMode));
      if (direct === 'bar' || direct === 'vial') return direct;
      var saved = memoryStorage.getItem('agCs.pulseVialMode.v1');
      if (saved === 'bar' || saved === 'vial') return saved;
      if (cfg && cfg.telemetry && cfg.telemetry.vialPhysics === false) return 'bar';
      return '';
    }

    function syncPulseVialBridge(enable, cfg) {
      var mod = G.__agCsPulseVialBridge;
      if (!enable || !mod || typeof mod.mountPulseVialBridge !== 'function') {
        teardownPulseVialBridge();
        return;
      }
      var vmAttr = resolveVialModeAttr(cfg);
      if (vmAttr && D.documentElement) {
        setAttrIfChanged(D.documentElement, 'data-ag-cs-telemetry-vial-mode', vmAttr);
      }
      if (typeof G.__agPrismSetting !== 'function') {
        var fbSetting = function (rawJson) {
          try {
            var p = typeof rawJson === 'string' ? JSON.parse(rawJson) : rawJson;
            if (p && p.key === 'telemetryVialMode' && (p.value === 'vial' || p.value === 'bar')) {
              memoryStorage.setItem('agCs.pulseVialMode.v1', p.value);
              if (D.documentElement) setAttrIfChanged(D.documentElement, 'data-ag-cs-telemetry-vial-mode', p.value);
            }
          } catch (_) {}
        };
        fbSetting.__dsFallback = true;
        G.__agPrismSetting = fbSetting;
      }
      if (!pulseVialBridgeCtl) {
        try {
          pulseVialBridgeCtl = mod.mountPulseVialBridge({ win: G, doc: D, storage: memoryStorage }) || null;
        } catch (_) {
          pulseVialBridgeCtl = null;
        }
      } else if (typeof pulseVialBridgeCtl.sync === 'function') {
        try { pulseVialBridgeCtl.sync(); } catch (_) {}
      }
    }

    function clearRootAttrs() {
      var html = D.documentElement;
      if (!html) return;
      var keys = [
        'data-ag-cs-style',
        'data-ag-cs-theme',
        'data-ag-cs-palette',
        'data-ag-cs-light-preset',
        'data-ag-cs-dark-aura-style',
        'data-ag-cs-accent',
        'data-ag-cs-motion',
        'data-ag-cs-ambient',
        'data-ag-cs-vividness',
        'data-ag-cs-font-style',
        'data-ag-cs-text-style',
        'data-ag-cs-corners',
        'data-ag-cs-code-font',
        'data-ag-cs-ligatures',
        'data-ag-cs-sidebar-compact',
        'data-ag-cs-has-crab',
        'data-ag-cs-streaming',
        'data-ag-cs-model-menu',
        'data-ag-cs-orch-active',
        'data-ag-cs-telemetry-vial-mode',
      ];
      for (var i = 0; i < keys.length; i += 1) html.removeAttribute(keys[i]);
      if (html.attributes && html.attributes.length) {
        var extra = [];
        for (var j = 0; j < html.attributes.length; j += 1) {
          var attr = html.attributes[j];
          if (attr && attr.name && attr.name.indexOf('data-ag-cs-') === 0) extra.push(attr.name);
        }
        for (var k = 0; k < extra.length; k += 1) html.removeAttribute(extra[k]);
      }
    }

    function teardownObsidianGlobalLayer() {
      obsidianStyleMounted = false;
      if (domRescanTimer) { clearTimeout(domRescanTimer); domRescanTimer = 0; }
      if (spaRescanTimer) { clearTimeout(spaRescanTimer); spaRescanTimer = 0; }
      if (streamPollTimer) { clearInterval(streamPollTimer); streamPollTimer = 0; }
      isStreaming = false;
      manualStreamingOverride = null;
      syncSidebarRunningRow(false, false);
      if (spaMo) { try { spaMo.disconnect(); } catch (_) {} spaMo = null; }
      if (scrollThrottleBound) {
        try { G.removeEventListener('wheel', onScrollBusy, true); } catch (_) {}
        try { D.removeEventListener('scroll', onScrollBusy, true); } catch (_) {}
        scrollThrottleBound = false;
      }
      teardownRim();
      teardownMascot();
      teardownRipple();
      teardownModelGlyph();
      teardownPulseVialBridge();
      removeOpticalStyle();
      clearRootAttrs();
    }

    function syncEffortSlider(enable, cfg, appId) {
      try {
        var isAntigravityHost = appId === 'antigravity' || Boolean(D.querySelector('[data-testid="model-selector-trigger"], [data-testid="model-selector-panel"], [data-testid="agent-input-box"]'));
        if (enable && isAntigravityHost && G.__agPrismEffortSlider && typeof G.__agPrismEffortSlider.sync === 'function') {
          G.__agPrismEffortSlider.sync({
            effortSliderModule: cfg.effortSliderModule === 'off' ? 'off' : 'auto',
            effortMemory: cfg.effortMemory === 'off' ? 'off' : 'on',
          });
        } else if (G.__agPrismEffortSlider && typeof G.__agPrismEffortSlider.destroy === 'function') {
          G.__agPrismEffortSlider.destroy();
        }
      } catch (_) {}
    }

    function shouldMountObsidianGlobalStyle(skinMode, eff) {
      if (skinMode === 'optical') return true;
      if (skinMode === 'hybrid') {
        return Boolean(eff.opticalFacet || eff.rippleField || eff.pixelCompanion);
      }
      return false;
    }

    function detectTheme(cfg) {
      var tm = cfg && cfg.themeMode;
      if (tm === 'light') return 'light';
      if (tm === 'dark') return 'dark';
      var html = D.documentElement;
      if (html && (html.classList.contains('light') || html.getAttribute('data-theme') === 'light')) return 'light';
      return 'dark';
    }

    function apply(payload) {
      if (destroyed) return;
      lastPayload = payload || {};
      var p = lastPayload;
      if (p.skinEnabled === false) {
        teardownAll();
        return;
      }

      var cfg = (p.config && typeof p.config === 'object') ? p.config : {};
      var comp = (p.composition && typeof p.composition === 'object') ? p.composition : {};
      var eff = (comp.effectiveModules && typeof comp.effectiveModules === 'object') ? comp.effectiveModules : {};
      var skinMode = comp.skinMode || cfg.skinMode || 'wallpaper';
      var appId = (p.adapterProfile && p.adapterProfile.appId) || cfg.appId || '';
      currentSkinMode = skinMode;

      var allowObsidianGlobal = shouldMountObsidianGlobalStyle(skinMode, eff);
      if (!allowObsidianGlobal) {
        teardownObsidianGlobalLayer();
        var wantLightMotion = Boolean(eff.microMotion) && String(cfg.motionTier || 'ultra') !== 'off';
        var wantLightEffort = eff.effortAndPicker !== false && cfg.effortSliderModule !== 'off';
        motionTier = wantLightMotion ? String(cfg.motionTier || 'ultra') : 'off';
        if (wantLightMotion) {
          active = true;
          var me = G.__agMotionEngine;
          if (me && typeof me.bindMicroInteractions === 'function' && !motionBinding) {
            motionBinding = me.bindMicroInteractions(D, { motionTier: motionTier });
          }
          if (iconCtl && typeof iconCtl.restoreAll === 'function') {
            try { iconCtl.restoreAll(); } catch (_) {}
            iconCtl = null;
          }
          if (caretCtl && typeof caretCtl.teardown === 'function') {
            try { caretCtl.teardown(); } catch (_) {}
            caretCtl = null;
          }
          for (var ci = 0; ci < caretBoundCleanups.length; ci += 1) {
            try { caretBoundCleanups[ci](); } catch (_) {}
          }
          caretBoundCleanups = [];
        } else {
          teardownMotionAndCaret();
          active = false;
        }
        syncEffortSlider(wantLightEffort, cfg, appId);
        return;
      }

      active = true;
      obsidianStyleMounted = true;
      var theme = detectTheme(cfg);
      isDark = theme !== 'light';
      paletteKey = resolvePaletteAttr(cfg.colorScheme || 'prism-default');
      accentTone = resolveAccentAttr(cfg);
      motionTier = eff.microMotion ? String(cfg.motionTier || 'ultra') : 'off';
      ambientScale = Number.isFinite(Number(cfg.ambientIntensity)) ? Math.max(0, Math.min(1, Number(cfg.ambientIntensity))) : 1;
      vividness = ['soft', 'balanced', 'vivid'].indexOf(String(cfg.vividness || '')) >= 0 ? String(cfg.vividness) : 'balanced';

      var html = D.documentElement;
      setAttrIfChanged(html, 'data-ag-cs-style', '1');
      setAttrIfChanged(html, 'data-ag-cs-theme', theme);
      setAttrIfChanged(html, 'data-ag-cs-palette', paletteKey);
      setAttrIfChanged(html, 'data-ag-cs-light-preset', resolveLightPresetAttr(cfg));
      setAttrIfChanged(html, 'data-ag-cs-dark-aura-style', String(cfg.darkAuraStyle || 'prism'));
      setAttrIfChanged(html, 'data-ag-cs-accent', accentTone);
      setAttrIfChanged(html, 'data-ag-cs-motion', motionTier);
      setAttrIfChanged(html, 'data-ag-cs-ambient', String(ambientScale));
      setAttrIfChanged(html, 'data-ag-cs-vividness', vividness);
      setAttrIfChanged(html, 'data-ag-cs-font-style', cfg.fontStyle || 'modern');
      setAttrIfChanged(html, 'data-ag-cs-text-style', cfg.textStyle || 'stylized');
      setAttrIfChanged(html, 'data-ag-cs-corners', cfg.cornerStyle || 'balanced');
      setAttrIfChanged(html, 'data-ag-cs-code-font', cfg.codeFont || 'default');
      setAttrIfChanged(html, 'data-ag-cs-ligatures', cfg.codeLigatures ? '1' : '0');
      setAttrIfChanged(html, 'data-ag-cs-sidebar-compact', cfg.sidebarCompact ? 'on' : 'off');

      ensureOpticalStyle();

      // 1. 300Hz GPU Canvas Prism Rim
      syncRim(Boolean(eff.opticalFacet));

      // 2. Real Pixel Mascot Stage on Composer top edge (appended last so legs are NEVER clipped!)
      syncMascot(Boolean(eff.pixelCompanion), cfg, appId);

      // 3. WebGL2 Brand Horizon Glow + Interactive ASCII Character Matrix Ripple Field
      glassOverlayActive = Boolean(eff.glassLayer && eff.wallpaperLayer);
      if (!scrollThrottleBound) {
        G.addEventListener('wheel', onScrollBusy, { passive: true, capture: true });
        D.addEventListener('scroll', onScrollBusy, { passive: true, capture: true });
        scrollThrottleBound = true;
      }
      var wantRipple = Boolean(eff.rippleField !== undefined ? eff.rippleField : (skinMode === 'optical' && eff.opticalFacet));
      var rippleOpacity = eff.wallpaperLayer ? 0.45 : 1.0;
      syncRipple(wantRipple, rippleOpacity);

      // 4. 4-Tier Spring Motion Engine + Smooth Caret
      syncMotionAndCaret(Boolean(eff.microMotion));

      // 4a. Authentic Model Glyph Crystal & Pulse Vial Bridge
      syncModelGlyph(Boolean(eff.opticalFacet), cfg);
      syncPulseVialBridge(Boolean(eff.opticalFacet && cfg.pulseVialBridge !== false && skinMode !== 'codex-minimal'), cfg);

      // 4b. Native Antigravity Starfield Reasoning Effort Slider (auto-yields if standalone obsidian-prism / effort-slider exists)
      syncEffortSlider(eff.effortAndPicker !== false && cfg.effortSliderModule !== 'off', cfg, appId);

      // 5. Streaming-safe SPA remount observer (zero layout thrash during AI token streaming!)
      if (typeof G.MutationObserver === 'function' && D.body && !spaMo) {
        spaMo = new G.MutationObserver(function (records) {
          if (!active || destroyed) return;
          if (records && records.length) {
            var hasForeignMut = false;
            var seenTargets = typeof Set === 'function' ? new Set() : null;
            for (var mi = 0; mi < records.length; mi += 1) {
              var mt = records[mi] && records[mi].target;
              if (!mt || (seenTargets && seenTargets.has(mt))) continue;
              if (seenTargets) seenTargets.add(mt);
              if (mt.getAttribute && (mt.getAttribute('data-ag-owned') === '1' || mt.id === 'ag-prism-overlay-portal' || (typeof mt.className === 'string' && mt.className.indexOf('ds-rhine-click-reticle') >= 0))) continue;
              hasForeignMut = true;
              break;
            }
            if (!hasForeignMut) return;
          }
          lastBusyAt = Date.now();
          if (iconCtl && (motionTier === 'standard' || motionTier === 'ultra') && !iconRescanTimer) {
            iconRescanTimer = setTimeout(function () {
              iconRescanTimer = 0;
              if (!active || destroyed || !iconCtl || isPerfBusy()) return;
              try { iconCtl.sync(); } catch (_) {}
            }, 720);
          }
          if (spaRescanTimer) return;
          var needMascotRe = Boolean(eff.pixelCompanion) && (!mascotHostEl || !mascotHostEl.isConnected || !mascotStageEl || !mascotStageEl.isConnected || mascotHostEl.id === FALLBACK_ANCHOR_ID);
          var needRippleRe = wantRipple && (!rippleParentEl || !rippleParentEl.isConnected || !rippleHostEl || !rippleHostEl.isConnected);
          if (!needMascotRe && !needRippleRe) return;
          spaRescanTimer = setTimeout(function () {
            spaRescanTimer = 0;
            if (!active || destroyed || !lastPayload) return;
            var lp = lastPayload;
            var lc = (lp.config && typeof lp.config === 'object') ? lp.config : {};
            var le = (lp.composition && lp.composition.effectiveModules) || {};
            var la = (lp.adapterProfile && lp.adapterProfile.appId) || lc.appId || '';
            if (le.pixelCompanion && (!mascotHostEl || !mascotHostEl.isConnected || !mascotStageEl || !mascotStageEl.isConnected || mascotHostEl.id === FALLBACK_ANCHOR_ID)) {
              syncMascot(true, lc, la);
              if (le.opticalFacet) syncRim(true);
            }
            if ((le.rippleField !== undefined ? le.rippleField : false) && (!rippleParentEl || !rippleParentEl.isConnected || !rippleHostEl || !rippleHostEl.isConnected)) {
              syncRipple(true, le.wallpaperLayer ? 0.45 : 1.0);
            }
          }, 650);
        });
        try { spaMo.observe(D.body, { childList: true, subtree: true }); } catch (_) {}
      }

      if (!streamPollTimer) {
        streamPollTimer = setInterval(pollStreamingState, 600);
      }
      pollStreamingState();
      if (domRescanTimer) clearTimeout(domRescanTimer);
      domRescanTimer = setTimeout(function () {
        domRescanTimer = 0;
        if (!active || destroyed) return;
        if (eff.opticalFacet) syncRim(true);
        if (eff.pixelCompanion && (!mascotHostEl || mascotHostEl.id === FALLBACK_ANCHOR_ID)) {
          syncMascot(true, cfg, appId);
        }
      }, 650);
    }

    function teardownAll() {
      active = false;
      teardownObsidianGlobalLayer();
      teardownMotionAndCaret();
      try {
        if (G.__agPrismEffortSlider && typeof G.__agPrismEffortSlider.destroy === 'function') {
          G.__agPrismEffortSlider.destroy();
        }
      } catch (_) {}
    }

    function destroy() {
      destroyed = true;
      teardownAll();
    }

    function status() {
      return {
        active: active,
        skinMode: currentSkinMode,
        obsidianStyleMounted: obsidianStyleMounted,
        palette: paletteKey,
        theme: isDark ? 'dark' : 'light',
        accentTone: accentTone,
        motionTier: motionTier,
        rimMounted: Boolean(rimCtl),
        mascotMounted: Boolean(mascotRig || inputPetCtl),
        inputPetMounted: Boolean(inputPetCtl),
        snowMounted: Boolean(snowCtl),
        mascotSpec: mascotSig,
        streaming: isStreaming,
        rippleMounted: Boolean(rippleField),
        rippleMode: rippleField ? rippleField.mode : 'none',
        glowMode: rippleGlow ? rippleGlow.mode : 'none',
        motionMounted: Boolean(motionBinding),
        iconsMounted: Boolean(iconCtl),
        modelGlyphMounted: Boolean(modelGlyphCtl),
        pulseVialMounted: Boolean(pulseVialBridgeCtl),
      };
    }

    function playMascotDemo(kind) {
      if (!mascotRig) return false;
      notifyMascotSafe('activity', {});
      try {
        if (typeof mascotRig.playDemo === 'function') {
          mascotRig.playDemo(kind);
          return true;
        }
      } catch (_) {}
      return false;
    }

    function feedMascot(id, item) {
      if (!mascotRig) return false;
      notifyMascotSafe('activity', {});
      try {
        if (typeof mascotRig.feed === 'function') return Boolean(mascotRig.feed(id || 'cat', item || 'donut'));
      } catch (_) {}
      return false;
    }

    function pokeMascot(id) {
      if (!mascotRig) return false;
      notifyMascotSafe('activity', {});
      try {
        if (typeof mascotRig.poke === 'function') { mascotRig.poke(id || 'cat'); return true; }
      } catch (_) {}
      return false;
    }

    function setHabitatMode(mode) {
      if (!mascotRig || typeof mascotRig.setHabitatPreview !== 'function') return 'auto';
      try {
        return mascotRig.setHabitatPreview(mode || 'auto');
      } catch (_) { return 'auto'; }
    }

    function getMascotSnapshot() {
      if (!mascotRig || typeof mascotRig.getLayoutSnapshot !== 'function') return null;
      try { return mascotRig.getLayoutSnapshot(); } catch (_) { return null; }
    }

    return {
      apply: apply,
      teardown: teardownAll,
      destroy: destroy,
      status: status,
      notifyMascot: notifyMascotSafe,
      playMascotDemo: playMascotDemo,
      feedMascot: feedMascot,
      pokeMascot: pokeMascot,
      setCamp: setCamp,
      setHabitatMode: setHabitatMode,
      setStreaming: setStreamingState,
      getMascotSnapshot: getMascotSnapshot,
    };
  }

  var existing = G.__dreamSkinOptical;
  if (existing && typeof existing.destroy === 'function') {
    try { existing.destroy(); } catch (_) {}
  }
  G.__dreamSkinOptical = createOpticalSuiteController();
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this);
