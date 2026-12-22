(function initPrismRhineRuntime() {
  'use strict';
  var RUNTIME_VERSION = "5.1.0";
  if (window.__PRISM_RHINE_RUNTIME__) {
    if (window.__PRISM_RHINE_RUNTIME__.version === RUNTIME_VERSION) {
      return;
    }
    try {
      if (typeof window.__PRISM_RHINE_RUNTIME__.destroy === 'function') {
        window.__PRISM_RHINE_RUNTIME__.destroy();
      }
    } catch (_) {}
  }
  var EMBEDDED_RHINE_CSS = "\n/* === DreamSkin Prism v5 — Rhine Lab (莱茵生命) Theme, Canvas, Splash & Resume FX === */\nhtml {\n  --ds-rl-accent-rhine-light: #e46f24;\n  --ds-rl-accent-rhine-dark: #f0893e;\n  --ds-rl-accent-life-light: #5f9420;\n  --ds-rl-accent-life-dark: #7fb23a;\n  --ds-rl-accent-ocean-light: #2f6bd8;\n  --ds-rl-accent-ocean-dark: #5a8ef0;\n  --ds-rl-accent-crimson-light: #d63a4f;\n  --ds-rl-accent-crimson-dark: #e8606f;\n  --ds-rl-mono: \"Cascadia Mono\", \"JetBrains Mono\", Consolas, ui-monospace, monospace;\n  --ds-rl-sans: \"Bahnschrift\", \"DIN Alternate\", \"Plus Jakarta Sans\", \"PingFang SC\", \"Microsoft YaHei UI\", sans-serif;\n}\n\n/* Token-first Rhine Lab override (activates only when html[data-ds-rhine=\"1\"]) */\nhtml[data-ds-rhine=\"1\"] {\n  --ds-rl-accent: var(--ds-rl-accent-rhine-light);\n  --rl-accent: var(--ds-rl-accent);\n  --ds-rl-accent-soft: color-mix(in oklab, var(--ds-rl-accent) 14%, transparent);\n  --ds-rl-accent-line: color-mix(in oklab, var(--ds-rl-accent) 45%, transparent);\n  --primary: var(--ds-rl-accent) !important;\n  --color-primary: var(--ds-rl-accent) !important;\n  --primary-foreground: #fbfaf7 !important;\n  --prism-accent: var(--ds-rl-accent) !important;\n  --prism-accent-fg: var(--primary-foreground) !important;\n  --dsw-alias-brand-primary: var(--ds-rl-accent) !important;\n  --dsw-alias-button-primary-fill: var(--ds-rl-accent) !important;\n  --link: var(--ds-rl-accent) !important;\n  --warning: #d97a26 !important;\n  --success: #5f9420 !important;\n  --error: #cf3d3d !important;\n  --radius-xs: 2px !important;\n  --radius-sm: 3px !important;\n  --radius-md: 4px !important;\n  --radius-lg: 6px !important;\n  --radius-xl: 8px !important;\n  --radius-2xl: 10px !important;\n}\nhtml[data-ds-rhine=\"1\"][data-ds-rhine-mode=\"dark\"] {\n  --ds-rl-accent: var(--ds-rl-accent-rhine-dark);\n  --primary-foreground: #12110f !important;\n  --prism-accent-fg: #12110f !important;\n  --success: #82b841 !important;\n  --warning: #f09546 !important;\n  --error: #e65c5c !important;\n  --code-foreground: #e5c07b !important;\n}\nhtml[data-ds-rhine=\"1\"][data-ds-rhine-accent=\"life\"] { --ds-rl-accent: var(--ds-rl-accent-life-light); }\nhtml[data-ds-rhine=\"1\"][data-ds-rhine-accent=\"life\"][data-ds-rhine-mode=\"dark\"] { --ds-rl-accent: var(--ds-rl-accent-life-dark); }\nhtml[data-ds-rhine=\"1\"][data-ds-rhine-accent=\"ocean\"] { --ds-rl-accent: var(--ds-rl-accent-ocean-light); }\nhtml[data-ds-rhine=\"1\"][data-ds-rhine-accent=\"ocean\"][data-ds-rhine-mode=\"dark\"] { --ds-rl-accent: var(--ds-rl-accent-ocean-dark); }\nhtml[data-ds-rhine=\"1\"][data-ds-rhine-accent=\"crimson\"] { --ds-rl-accent: var(--ds-rl-accent-crimson-light); }\nhtml[data-ds-rhine=\"1\"][data-ds-rhine-accent=\"crimson\"][data-ds-rhine-mode=\"dark\"] { --ds-rl-accent: var(--ds-rl-accent-crimson-dark); }\nhtml[data-ds-rhine=\"1\"][data-ds-rhine-accent=\"custom\"] { --ds-rl-accent: var(--ds-rl-custom-accent, #e46f24); }\n\nhtml[data-ds-rhine=\"1\"][data-ds-rhine-base=\"warm\"][data-ds-rhine-mode=\"light\"] {\n  --background: #f5f4ef !important;\n  --content: #f5f4ef !important;\n  --foreground: #181715 !important;\n  --sidebar: #eeece5 !important;\n  --sidebar-secondary: #e5e2d9 !important;\n  --sidebar-muted: #e9e6de !important;\n  --card: #fbfaf7 !important;\n  --card-border: #dcd8ce !important;\n  --border: #dfdcd3 !important;\n  --secondary: #e8e5dc !important;\n  --secondary-foreground: #3f3d38 !important;\n  --muted: #eceae2 !important;\n  --muted-foreground: #6f6b63 !important;\n  --placeholder: #9b968c !important;\n  --code-foreground: #8f4714 !important;\n  --vscode-editor-background: #f5f4ef !important;\n  --vscode-sideBar-background: #eeece5 !important;\n  --vscode-activityBar-background: #eeece5 !important;\n  --vscode-panel-background: #fbfaf7 !important;\n  --vscode-foreground: #181715 !important;\n  --vscode-editor-foreground: #181715 !important;\n  --vscode-focusBorder: var(--ds-rl-accent) !important;\n  --vscode-sideBar-border: #dfdcd3 !important;\n}\nhtml[data-ds-rhine=\"1\"][data-ds-rhine-base=\"warm\"][data-ds-rhine-mode=\"dark\"] {\n  --background: #171715 !important;\n  --content: #171715 !important;\n  --foreground: #eceae4 !important;\n  --sidebar: #12110f !important;\n  --sidebar-secondary: #1e1d1a !important;\n  --sidebar-muted: #171614 !important;\n  --card: #1f1e1b !important;\n  --card-border: #2e2d28 !important;\n  --border: #282723 !important;\n  --secondary: #262521 !important;\n  --secondary-foreground: #b8b4aa !important;\n  --muted: #1c1b19 !important;\n  --muted-foreground: #8a867d !important;\n  --placeholder: #5c5952 !important;\n  --vscode-editor-background: #171715 !important;\n  --vscode-sideBar-background: #12110f !important;\n  --vscode-activityBar-background: #12110f !important;\n  --vscode-panel-background: #1f1e1b !important;\n  --vscode-foreground: #eceae4 !important;\n  --vscode-editor-foreground: #eceae4 !important;\n  --vscode-focusBorder: var(--ds-rl-accent) !important;\n  --vscode-sideBar-border: #282723 !important;\n}\nhtml[data-ds-rhine=\"1\"][data-ds-rhine-base=\"neutral\"][data-ds-rhine-mode=\"light\"] {\n  --background: #f5f5f5 !important;\n  --content: #f5f5f5 !important;\n  --foreground: #161616 !important;\n  --sidebar: #ececec !important;\n  --sidebar-secondary: #e2e2e2 !important;\n  --sidebar-muted: #e7e7e7 !important;\n  --card: #fafafa !important;\n  --card-border: #dadada !important;\n  --border: #dedede !important;\n  --secondary: #e6e6e6 !important;\n  --secondary-foreground: #3c3c3c !important;\n  --muted: #ebebeb !important;\n  --muted-foreground: #6d6d6d !important;\n  --placeholder: #969696 !important;\n  --vscode-editor-background: #f5f5f5 !important;\n  --vscode-sideBar-background: #ececec !important;\n  --vscode-activityBar-background: #ececec !important;\n  --vscode-panel-background: #fafafa !important;\n  --vscode-foreground: #161616 !important;\n  --vscode-focusBorder: var(--ds-rl-accent) !important;\n}\nhtml[data-ds-rhine=\"1\"][data-ds-rhine-base=\"neutral\"][data-ds-rhine-mode=\"dark\"] {\n  --background: #161616 !important;\n  --content: #161616 !important;\n  --foreground: #ebebeb !important;\n  --sidebar: #111111 !important;\n  --sidebar-secondary: #1e1e1e !important;\n  --sidebar-muted: #161616 !important;\n  --card: #1d1d1d !important;\n  --card-border: #2d2d2d !important;\n  --border: #262626 !important;\n  --secondary: #252525 !important;\n  --secondary-foreground: #b3b3b3 !important;\n  --muted: #1b1b1b !important;\n  --muted-foreground: #858585 !important;\n  --placeholder: #5a5a5a !important;\n  --vscode-editor-background: #161616 !important;\n  --vscode-sideBar-background: #111111 !important;\n  --vscode-activityBar-background: #111111 !important;\n  --vscode-panel-background: #1d1d1d !important;\n  --vscode-foreground: #ebebeb !important;\n  --vscode-focusBorder: var(--ds-rl-accent) !important;\n}\n\n/* Subtle Rhine Lab industrial details: selection, 2px top telemetry hairline, slim technical scrollbars, accent focus ring */\nhtml[data-ds-rhine=\"1\"] ::selection {\n  background: color-mix(in srgb, var(--ds-rl-accent) 28%, transparent);\n}\nhtml[data-ds-rhine=\"1\"][data-ds-rhine-details=\"1\"]::before {\n  content: \"\";\n  position: fixed;\n  top: 0;\n  left: 0;\n  right: 0;\n  height: 2px;\n  z-index: 2147482000;\n  pointer-events: none;\n  background: linear-gradient(90deg, var(--ds-rl-accent) 0%, color-mix(in srgb, var(--ds-rl-accent) 55%, transparent) 34%, transparent 72%);\n  opacity: 0.9;\n}\nhtml[data-ds-rhine=\"1\"][data-ds-rhine-details=\"1\"] ::-webkit-scrollbar {\n  width: 6px;\n  height: 6px;\n}\nhtml[data-ds-rhine=\"1\"][data-ds-rhine-details=\"1\"] ::-webkit-scrollbar-track {\n  background: transparent;\n}\nhtml[data-ds-rhine=\"1\"][data-ds-rhine-details=\"1\"] ::-webkit-scrollbar-thumb {\n  background: color-mix(in srgb, var(--foreground, #888) 16%, transparent);\n  border-radius: 1px;\n}\nhtml[data-ds-rhine=\"1\"][data-ds-rhine-details=\"1\"] ::-webkit-scrollbar-thumb:hover {\n  background: color-mix(in srgb, var(--ds-rl-accent) 60%, transparent);\n}\nhtml[data-ds-rhine=\"1\"][data-ds-rhine-details=\"1\"] textarea:focus-visible,\nhtml[data-ds-rhine=\"1\"][data-ds-rhine-details=\"1\"] input:focus-visible {\n  outline-color: var(--ds-rl-accent);\n}\n/* Rhine Lab primary send/submit action buttons & active session hairline follow --rl-accent consistently */\nhtml[data-ds-rhine=\"1\"] :is(\n  [data-testid=\"send-button\"],\n  button[data-testid=\"send-button\"],\n  .agy-send-button,\n  [data-testid=\"composer-send-button\"],\n  [data-testid=\"chat-send-button\"],\n  [data-composer-send],\n  [data-testid=\"voice-live-pill\"],\n  button[type=\"submit\"],\n  [data-slot=\"conversation.composer\"] button[type=\"submit\"],\n  [data-composer-card] button[type=\"submit\"],\n  button.bg-primary,\n  [role=\"button\"].bg-primary\n):not(:disabled):not([aria-disabled=\"true\"]) {\n  background-color: var(--rl-accent, var(--ds-rl-accent)) !important;\n  background-image: none !important;\n  border-color: var(--rl-accent, var(--ds-rl-accent)) !important;\n  color: var(--primary-foreground, #fbfaf7) !important;\n}\nhtml[data-ds-rhine=\"1\"] :is(\n  [data-testid=\"send-button\"],\n  button[data-testid=\"send-button\"],\n  .agy-send-button,\n  [data-testid=\"composer-send-button\"],\n  [data-testid=\"chat-send-button\"],\n  [data-composer-send],\n  [data-testid=\"voice-live-pill\"],\n  button[type=\"submit\"],\n  [data-slot=\"conversation.composer\"] button[type=\"submit\"],\n  [data-composer-card] button[type=\"submit\"],\n  button.bg-primary,\n  [role=\"button\"].bg-primary\n):not(:disabled):not([aria-disabled=\"true\"]):hover {\n  background-color: color-mix(in srgb, var(--rl-accent, var(--ds-rl-accent)) 88%, #000) !important;\n  border-color: color-mix(in srgb, var(--rl-accent, var(--ds-rl-accent)) 88%, #000) !important;\n}\nhtml[data-ds-rhine=\"1\"][data-ds-rhine-mode=\"dark\"] :is(\n  [data-testid=\"send-button\"],\n  button[data-testid=\"send-button\"],\n  .agy-send-button,\n  [data-testid=\"composer-send-button\"],\n  [data-testid=\"chat-send-button\"],\n  [data-composer-send],\n  [data-testid=\"voice-live-pill\"],\n  button[type=\"submit\"],\n  [data-slot=\"conversation.composer\"] button[type=\"submit\"],\n  [data-composer-card] button[type=\"submit\"],\n  button.bg-primary,\n  [role=\"button\"].bg-primary\n):not(:disabled):not([aria-disabled=\"true\"]):hover {\n  background-color: color-mix(in srgb, var(--rl-accent, var(--ds-rl-accent)) 88%, #fff) !important;\n  border-color: color-mix(in srgb, var(--rl-accent, var(--ds-rl-accent)) 88%, #fff) !important;\n}\nhtml[data-ds-rhine=\"1\"] :is(\n  [data-testid=\"conversation-row-sidebar\"][data-selected=\"true\"],\n  [data-testid=\"conversation-row-sidebar\"][aria-selected=\"true\"],\n  .agy-sidebar-row[data-selected=\"true\"],\n  [data-row-key^=\"session:\"][data-selected=\"true\"],\n  [data-row-key^=\"session:\"][aria-selected=\"true\"]\n) {\n  background-color: var(--ds-rl-accent-soft) !important;\n  box-shadow: inset 2px 0 0 var(--rl-accent, var(--ds-rl-accent)) !important;\n}\n/* Isolate body stacking context so host #ds-rhine-canvas & #ds-rhine-watermark stay strictly behind sidebar/text/composer */\nhtml[data-ds-rhine=\"1\"][data-ds-rhine-canvas=\"1\"]:not([data-has-browser-hole=\"true\"]):not(:has(> body[data-has-browser-hole=\"true\"])) {\n  background-color: var(--background, var(--prism-native-floor, #f5f4ef)) !important;\n}\nhtml[data-ds-rhine=\"1\"][data-ds-rhine-mode=\"dark\"][data-ds-rhine-canvas=\"1\"]:not([data-has-browser-hole=\"true\"]):not(:has(> body[data-has-browser-hole=\"true\"])) {\n  background-color: var(--background, var(--prism-native-floor, #171715)) !important;\n}\nhtml[data-ds-rhine=\"1\"][data-ds-rhine-canvas=\"1\"] body,\nhtml[data-agy-prism-skin][data-ds-rhine=\"1\"][data-ds-rhine-canvas=\"1\"] body:has(#root),\nhtml[data-agy-prism-skin][data-ds-rhine=\"1\"][data-ds-rhine-canvas=\"1\"] body:has(.agy-shell),\nhtml[data-agy-prism-skin][data-ds-rhine=\"1\"][data-ds-rhine-canvas=\"1\"] body:has(.monaco-workbench) {\n  isolation: isolate;\n  background-color: transparent !important;\n  background-image: none !important;\n}\nhtml[data-ds-rhine=\"1\"][data-has-browser-hole=\"true\"],\nhtml[data-ds-rhine=\"1\"][data-has-browser-hole=\"true\"] body,\nhtml[data-ds-rhine=\"1\"] body[data-has-browser-hole=\"true\"] {\n  background-color: transparent !important;\n  background-image: none !important;\n}\nhtml[data-ds-rhine=\"1\"][data-ds-rhine-canvas=\"1\"] :is(#root, .agy-shell, .agy-inset-shell, [data-testid=\"chat-backdrop-root\"], .monaco-workbench, [data-testid=\"main-content-body\"], [data-main-content-body=\"true\"], [data-testid=\"conversation-view\"], [data-slot=\"main\"], [data-slot=\"conversation.view\"]),\nhtml[data-agy-prism-skin][data-ds-rhine=\"1\"][data-ds-rhine-canvas=\"1\"] :is(#root, .agy-shell, .agy-inset-shell, [data-testid=\"chat-backdrop-root\"], .monaco-workbench, [data-testid=\"main-content-body\"], [data-main-content-body=\"true\"], [data-testid=\"conversation-view\"], [data-slot=\"main\"], [data-slot=\"conversation.view\"]) {\n  background-color: transparent !important;\n}\n#ds-rhine-watermark {\n  position: fixed;\n  right: 20px;\n  bottom: 8px;\n  z-index: 0;\n  pointer-events: none;\n  user-select: none;\n  font: 600 9px/1 var(--ds-rl-mono);\n  letter-spacing: 0.22em;\n  color: color-mix(in srgb, var(--foreground, #eceae4) 26%, transparent);\n  display: flex;\n  align-items: center;\n  gap: 6px;\n}\nhtml[data-ds-rhine=\"1\"][data-ds-rhine-canvas=\"1\"] #ds-rhine-watermark { z-index: -1; }\n#ds-rhine-watermark i { width: 5px; height: 5px; display: inline-block; background: var(--ds-rl-accent, #e46f24); }\n\n/* Archival Chat Canvas Layer (also reusable inside Studio 16:10 preview stage via .ds-rhine-canvas) */\n.ds-rhine-canvas {\n  position: absolute;\n  inset: 0;\n  z-index: 1;\n  pointer-events: none;\n  user-select: none;\n  overflow: hidden;\n  --rc-ink: color-mix(in srgb, var(--rc-fg, #181715) 16%, transparent);\n  --rc-ink-strong: color-mix(in srgb, var(--rc-fg, #181715) 28%, transparent);\n  --rc-ink-faint: color-mix(in srgb, var(--rc-fg, #181715) 7%, transparent);\n  --rc-accent: var(--ds-rl-accent, #e46f24);\n  --rc-accent-glow: color-mix(in srgb, var(--rc-accent) 10%, transparent);\n}\n#ds-rhine-canvas.ds-rhine-canvas { position: fixed; inset: 0; z-index: -1; opacity: 0.78; clip-path: var(--prism-hole-clip, none); }\n#ds-rhine-canvas.ds-rhine-canvas.is-dark { opacity: 0.72; }\n#ds-rhine-canvas.ds-rhine-canvas.is-calibrating { animation: ds-rl-calib-in 220ms cubic-bezier(0.2, 0, 0, 1) both; }\n.ds-rhine-canvas.ds-rhine-calib-ghost {\n  position: fixed;\n  inset: 0;\n  z-index: -1;\n  pointer-events: none;\n  clip-path: var(--prism-hole-clip, none);\n  animation: ds-rl-calib-out 220ms cubic-bezier(0.2, 0, 0, 1) forwards;\n}\n.ds-rhine-canvas.ds-rhine-calib-ghost.is-dark { animation-name: ds-rl-calib-out-dark; }\nhtml[data-ds-rhine=\"1\"][data-ds-rhine-calibrating=\"1\"] #ds-rhine-watermark i {\n  transition: background-color 220ms cubic-bezier(0.2, 0, 0, 1), transform 220ms cubic-bezier(0.2, 0, 0, 1);\n  transform: scale(1.25);\n}\n@keyframes ds-rl-calib-in {\n  from { opacity: 0.22; transform: scale(0.995); }\n}\n@keyframes ds-rl-calib-out {\n  from { opacity: 0.78; transform: scale(1); }\n  to { opacity: 0; transform: scale(1.003); }\n}\n@keyframes ds-rl-calib-out-dark {\n  from { opacity: 0.72; transform: scale(1); }\n  to { opacity: 0; transform: scale(1.003); }\n}\n#ds-rhine-canvas.ds-rhine-canvas .rc-cols { left: 280px; top: 52px; opacity: 0.56; }\n#ds-rhine-canvas.ds-rhine-canvas .rc-rows { left: 268px; top: 96px; opacity: 0.46; }\n#ds-rhine-canvas.ds-rhine-canvas .rc-b02 {\n  top: auto;\n  bottom: 168px;\n  left: clamp(292px, 26vw, 376px);\n  border-color: color-mix(in srgb, var(--rc-accent) 36%, transparent);\n  background: repeating-linear-gradient(-45deg, color-mix(in srgb, var(--rc-accent) 10%, transparent) 0 1px, transparent 1px 8px);\n  opacity: 0.46;\n}\n#ds-rhine-canvas.ds-rhine-canvas .rc-b02::after { color: color-mix(in srgb, var(--rc-accent) 68%, transparent); }\n#ds-rhine-canvas.ds-rhine-canvas .rc-archive-hdr { top: 56px; right: 24px; opacity: 0.40; }\n#ds-rhine-canvas.ds-rhine-canvas .rc-wordmark { right: 24px; bottom: 148px; opacity: 0.14; -webkit-text-stroke: 1px var(--rc-ink-strong); }\n.ds-rhine-canvas.is-dark { --rc-fg: #eceae4; }\n.ds-rhine-canvas.is-light { --rc-fg: #181715; }\n.ds-rhine-canvas i, .ds-rhine-canvas b { position: absolute; display: block; font-style: normal; }\n.ds-rhine-canvas .rc-top-line {\n  top: 0; left: 0; right: 0; height: 2px;\n  background: linear-gradient(90deg, var(--rc-accent) 0%, color-mix(in srgb, var(--rc-accent) 55%, transparent) 38%, transparent 76%);\n}\n.ds-rhine-canvas .rc-halo {\n  inset: 0;\n  background:\n    radial-gradient(540px 210px at 56% 72%, var(--rc-accent-glow) 0%, transparent 72%),\n    radial-gradient(120% 100% at 50% 48%, transparent 62%, color-mix(in srgb, var(--rc-fg, #000) 4%, transparent) 100%);\n}\n.ds-rhine-canvas .rc-grid {\n  inset: 0;\n  background-image:\n    radial-gradient(var(--rc-ink) 1px, transparent 1.25px),\n    linear-gradient(to right, var(--rc-ink-faint) 1px, transparent 1px),\n    linear-gradient(to bottom, var(--rc-ink-faint) 1px, transparent 1px);\n  background-size: 20px 20px, 96px 96px, 96px 96px;\n  background-position: 10px 10px, 10px 10px, 10px 10px;\n}\n.ds-rhine-canvas .rc-corner { width: 14px; height: 14px; border: 0 solid var(--rc-ink-strong); }\n.ds-rhine-canvas .rc-c-tl { top: 14px; left: 14px; border-top-width: 1px; border-left-width: 1px; }\n.ds-rhine-canvas .rc-c-tl::after { content: \"\"; position: absolute; top: -2px; left: -2px; width: 4px; height: 4px; background: var(--rc-accent); }\n.ds-rhine-canvas .rc-c-tr { top: 14px; right: 14px; border-top-width: 1px; border-right-width: 1px; }\n.ds-rhine-canvas .rc-c-bl { bottom: 14px; left: 14px; border-bottom-width: 1px; border-left-width: 1px; }\n.ds-rhine-canvas .rc-c-br { bottom: 14px; right: 14px; border-bottom-width: 1px; border-right-width: 1px; }\n.ds-rhine-canvas .rc-ruler {\n  top: 42px; bottom: 42px; right: 8px; width: 7px;\n  background:\n    repeating-linear-gradient(to bottom, var(--rc-ink-strong) 0 1px, transparent 1px 36px),\n    repeating-linear-gradient(to bottom, var(--rc-ink) 0 1px, transparent 1px 9px);\n  background-size: 7px 100%, 4px 100%;\n  background-position: right top, right top;\n  background-repeat: no-repeat;\n  opacity: 0.72;\n}\n.ds-rhine-canvas .rc-cols {\n  position: absolute; top: 18px; left: 32px; right: 28px; display: flex;\n  font: 600 8.5px/1 var(--ds-rl-mono); letter-spacing: 0.14em; color: var(--rc-ink-strong);\n}\n.ds-rhine-canvas .rc-cols span { width: 96px; flex: none; padding-left: 8px; }\n.ds-rhine-canvas .rc-rows {\n  position: absolute; top: 68px; left: 16px; display: flex; flex-direction: column;\n  font: 600 8.5px/1 var(--ds-rl-mono); color: var(--rc-ink-strong);\n}\n.ds-rhine-canvas .rc-rows span { height: 96px; display: flex; align-items: center; }\n.ds-rhine-canvas .rc-b02 {\n  position: absolute; top: 68px; left: 106px; width: 96px; height: 96px;\n  border: 1px solid color-mix(in srgb, var(--rc-accent) 62%, transparent);\n  background: repeating-linear-gradient(-45deg, color-mix(in srgb, var(--rc-accent) 20%, transparent) 0 1px, transparent 1px 7px);\n}\n.ds-rhine-canvas .rc-b02::before { content: \"\"; position: absolute; top: -2px; left: -2px; width: 4px; height: 4px; background: var(--rc-accent); }\n.ds-rhine-canvas .rc-b02::after {\n  content: \"B-02\"; position: absolute; top: 5px; left: 6px;\n  font: 600 8.5px/1 var(--ds-rl-mono); letter-spacing: 0.12em; color: color-mix(in srgb, var(--rc-accent) 84%, transparent);\n}\n.ds-rhine-canvas .rc-archive-hdr {\n  position: absolute; top: 22px; right: 26px; display: flex; align-items: center; gap: 12px; color: var(--rc-ink-strong);\n}\n.ds-rhine-canvas .rc-seal { width: 52px; height: 52px; color: color-mix(in srgb, var(--rc-accent) 76%, transparent); opacity: 0.78; }\n.ds-rhine-canvas .rc-meta-blk {\n  text-align: right; font: 500 8px/1.55 var(--ds-rl-mono); letter-spacing: 0.14em;\n  border-top: 1px solid var(--rc-ink); padding-top: 5px;\n}\n.ds-rhine-canvas .rc-meta-barcode {\n  margin-top: 4px; display: inline-block; width: 78px; height: 11px;\n  background: repeating-linear-gradient(90deg, var(--rc-ink-strong) 0 1px, transparent 1px 3px, var(--rc-ink-strong) 3px 5px, transparent 5px 6px, var(--rc-ink-strong) 6px 7px, transparent 7px 10px);\n  opacity: 0.7;\n}\n.ds-rhine-canvas .rc-wordmark {\n  position: absolute; right: 6px; bottom: 10px;\n  font: 800 clamp(38px, 6.5vw, 96px)/0.84 var(--ds-rl-sans); letter-spacing: -0.02em;\n  color: transparent; -webkit-text-stroke: 1.25px var(--rc-ink-strong); opacity: 0.34; white-space: nowrap;\n}\n.ds-rhine-canvas .rc-slats {\n  inset: 0 0 0 38%;\n  background: repeating-linear-gradient(\n    -62deg,\n    transparent 0 10px,\n    color-mix(in srgb, var(--rc-fg, #181715) 7%, transparent) 10px 12px,\n    transparent 12px 22px,\n    color-mix(in srgb, var(--rc-accent) 8%, transparent) 22px 23px\n  );\n  -webkit-mask-image: linear-gradient(108deg, transparent 18%, #000 58%);\n  mask-image: linear-gradient(108deg, transparent 18%, #000 58%);\n}\n.ds-rhine-canvas .rc-diag-svg,\n.ds-rhine-canvas .rc-horizon-svg,\n.ds-rhine-canvas .rc-lonetrail-svg,\n.ds-rhine-canvas .rc-prism-svg {\n  position: absolute; inset: 0; width: 100%; height: 100%;\n}\n.ds-rhine-canvas .rc-lt-glow {\n  inset: 0;\n  background:\n    radial-gradient(640px 320px at 68% 24%, color-mix(in srgb, var(--rc-accent) 9%, transparent) 0%, color-mix(in srgb, #3fbfd0 5%, transparent) 48%, transparent 76%),\n    radial-gradient(420px 180px at 32% 84%, color-mix(in srgb, var(--rc-fg, #181715) 5%, transparent) 0%, transparent 72%);\n}\n.ds-rhine-canvas .rc-prism-wash {\n  inset: 0;\n  background:\n    radial-gradient(500px 240px at 58% 46%, color-mix(in srgb, var(--rc-accent) 8.5%, transparent) 0%, color-mix(in srgb, #3fbfd0 4.5%, transparent) 44%, transparent 74%);\n}\n.ds-rhine-canvas .rc-panel-tag {\n  position: absolute; top: 24px; right: 28px;\n  font: 600 8.5px/1 var(--ds-rl-mono); letter-spacing: 0.2em; color: var(--rc-ink-strong);\n}\n\n/* === Tactical Click Reticle Micro-Pulse (340ms pure CSS/SVG, zero residue) === */\n.ds-rhine-click-reticle {\n  position: fixed;\n  left: 0;\n  top: 0;\n  width: 36px;\n  height: 36px;\n  margin-left: -18px;\n  margin-top: -18px;\n  z-index: 2147482500;\n  pointer-events: none;\n  user-select: none;\n  contain: layout style size;\n  color: color-mix(in srgb, var(--foreground, #eceae4) 64%, transparent);\n  will-change: transform, opacity;\n  animation: ds-rl-click-reticle 340ms cubic-bezier(0.16, 1, 0.3, 1) forwards;\n}\n.ds-rhine-click-reticle.is-light {\n  color: color-mix(in srgb, var(--foreground, #181715) 56%, transparent);\n}\n.ds-rhine-click-reticle.is-inline {\n  position: absolute;\n}\n.ds-rhine-click-reticle svg {\n  display: block;\n  width: 100%;\n  height: 100%;\n}\n@keyframes ds-rl-click-reticle {\n  0% {\n    opacity: 0.92;\n    transform: translate3d(var(--rl-cx, 0px), var(--rl-cy, 0px), 0) scale(0.44) rotate(-14deg);\n  }\n  52% {\n    opacity: 0.74;\n    transform: translate3d(var(--rl-cx, 0px), var(--rl-cy, 0px), 0) scale(1) rotate(0deg);\n  }\n  100% {\n    opacity: 0;\n    transform: translate3d(var(--rl-cx, 0px), var(--rl-cy, 0px), 0) scale(1.24) rotate(0deg);\n  }\n}\n@media (prefers-reduced-motion: reduce) {\n  .ds-rhine-click-reticle {\n    display: none !important;\n    animation: none !important;\n  }\n}\n\n/* === Window Resume Effects (scan / iris / glitch) === */\n.ds-rl-resume {\n  position: fixed; inset: 0; z-index: 2147483600; pointer-events: none; overflow: hidden; contain: strict;\n  --rl-rs-accent: var(--ds-rl-accent, #e46f24);\n  --rl-rs-ink: #eceae4;\n  --rl-rs-bg: #171715;\n  --rl-rs-cyan: #3fbfd0;\n  --rl-rs-io: cubic-bezier(.65, 0, .35, 1);\n  --rl-rs-out: cubic-bezier(.16, 1, .3, 1);\n}\n.ds-rl-resume.is-light { --rl-rs-ink: #181715; --rl-rs-bg: #f5f4ef; }\n.ds-rl-resume i, .ds-rl-resume b { position: absolute; display: block; font-style: normal; }\n.ds-rl-resume .rl-rs-label {\n  position: absolute; display: flex; align-items: center; gap: 9px;\n  font: 600 10px/1 var(--ds-rl-mono); letter-spacing: .26em;\n  color: color-mix(in srgb, var(--rl-rs-ink) 78%, transparent); white-space: nowrap;\n}\n.ds-rl-resume .rl-rs-label > b { position: static; width: 6px; height: 6px; flex: none; background: var(--rl-rs-accent); }\n.ds-rl-resume .rl-rs-rule {\n  left: 15px; right: 0; bottom: -8px; height: 1px;\n  background: linear-gradient(90deg, var(--rl-rs-accent), transparent);\n  transform-origin: left; animation: ds-rl-rule .56s var(--rl-rs-out) .16s both;\n}\n@keyframes ds-rl-rule { from { transform: scaleX(0); } }\n@property --ds-rl-n { syntax: '<integer>'; inherits: true; initial-value: 0; }\n.ds-rl-resume .rl-rs-grid {\n  inset: 0;\n  background: radial-gradient(circle, color-mix(in srgb, var(--rl-rs-accent) 70%, transparent) 1px, transparent 1.5px) 0 0 / 18px 18px, color-mix(in srgb, var(--rl-rs-accent) 6%, transparent);\n  -webkit-mask: linear-gradient(to bottom, transparent 34%, #000 49.6%, transparent 50%) 0 100% / 100% 200% no-repeat;\n  mask: linear-gradient(to bottom, transparent 34%, #000 49.6%, transparent 50%) 0 100% / 100% 200% no-repeat;\n  animation: ds-rl-reveal .76s var(--rl-rs-io) both;\n}\n.ds-rl-resume .rl-rs-line {\n  left: 0; right: 0; top: 0; height: 1px;\n  background: linear-gradient(90deg, transparent, var(--rl-rs-accent) 8%, var(--rl-rs-accent) 92%, transparent);\n  box-shadow: 0 0 12px 1px color-mix(in srgb, var(--rl-rs-accent) 55%, transparent);\n  animation: ds-rl-sweep .76s var(--rl-rs-io) both, ds-rl-count .76s var(--rl-rs-io) both;\n}\n.ds-rl-resume .rl-rs-line::after {\n  content: 'SYNC ' counter(ds-rl-n, decimal-leading-zero) '%';\n  counter-reset: ds-rl-n var(--ds-rl-n);\n  position: absolute; right: 28px; bottom: 7px;\n  font: 600 9px/1 var(--ds-rl-mono); letter-spacing: .28em; color: var(--rl-rs-accent);\n}\n.ds-rl-resume .rl-rs-c { width: 22px; height: 22px; border: 0 solid var(--rl-rs-accent); animation: ds-rl-corner .9s var(--rl-rs-out) both; }\n.ds-rl-resume .rl-rs-c::after { content: ''; position: absolute; width: 4px; height: 4px; background: var(--rl-rs-accent); }\n.ds-rl-resume .rl-rs-c--tl { top: 16px; left: 16px; border-top-width: 1px; border-left-width: 1px; --dx: -14px; --dy: -14px; }\n.ds-rl-resume .rl-rs-c--tr { top: 16px; right: 16px; border-top-width: 1px; border-right-width: 1px; --dx: 14px; --dy: -14px; }\n.ds-rl-resume .rl-rs-c--bl { bottom: 16px; left: 16px; border-bottom-width: 1px; border-left-width: 1px; --dx: -14px; --dy: 14px; }\n.ds-rl-resume .rl-rs-c--br { bottom: 16px; right: 16px; border-bottom-width: 1px; border-right-width: 1px; --dx: 14px; --dy: 14px; }\n.ds-rl-resume .rl-rs-c--tl::after, .ds-rl-resume .rl-rs-c--tr::after { top: -2.5px; }\n.ds-rl-resume .rl-rs-c--bl::after, .ds-rl-resume .rl-rs-c--br::after { bottom: -2.5px; }\n.ds-rl-resume .rl-rs-c--tl::after, .ds-rl-resume .rl-rs-c--bl::after { left: -2.5px; }\n.ds-rl-resume .rl-rs-c--tr::after, .ds-rl-resume .rl-rs-c--br::after { right: -2.5px; }\n.ds-rl-resume .rl-rs-tag { right: 46px; bottom: 26px; animation: ds-rl-tag .9s var(--rl-rs-out) .06s both; }\n.ds-rl-resume .rl-rs-tag > b { animation: ds-rl-blink .18s steps(1, end) .22s 3 both; }\n@keyframes ds-rl-reveal { 0% { -webkit-mask-position: 0 100%; mask-position: 0 100%; } 80% { opacity: 1; } 100% { -webkit-mask-position: 0 0; mask-position: 0 0; opacity: 0; } }\n@keyframes ds-rl-sweep { 0% { transform: translateY(0); opacity: 0; } 6%, 88% { opacity: 1; } 100% { transform: translateY(100vh); opacity: 0; } }\n@keyframes ds-rl-count { to { --ds-rl-n: 100; } }\n@keyframes ds-rl-corner { 0% { opacity: 0; transform: translate(var(--dx), var(--dy)); } 28%, 74% { opacity: 1; transform: none; } 100% { opacity: 0; transform: none; } }\n@keyframes ds-rl-tag { 0% { opacity: 0; transform: translateX(12px); } 22%, 76% { opacity: 1; transform: none; } 100% { opacity: 0; transform: none; } }\n@keyframes ds-rl-blink { 50% { opacity: 0; } }\n\n@property --ds-ri-s { syntax: '<number>'; inherits: true; initial-value: 0; }\n.ds-rl-resume .rl-ri-veil {\n  inset: 0;\n  background: radial-gradient(color-mix(in srgb, var(--rl-rs-ink) 11%, transparent) 1px, transparent 1.3px) 11px 11px / 22px 22px, color-mix(in srgb, var(--rl-rs-bg) 94%, transparent);\n  clip-path: polygon(\n    evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0,\n    50% calc(50% - var(--ds-ri-s) * 100px),\n    calc(50% + var(--ds-ri-s) * 86.6px) calc(50% - var(--ds-ri-s) * 50px),\n    calc(50% + var(--ds-ri-s) * 86.6px) calc(50% + var(--ds-ri-s) * 50px),\n    50% calc(50% + var(--ds-ri-s) * 100px),\n    calc(50% - var(--ds-ri-s) * 86.6px) calc(50% + var(--ds-ri-s) * 50px),\n    calc(50% - var(--ds-ri-s) * 86.6px) calc(50% - var(--ds-ri-s) * 50px),\n    50% calc(50% - var(--ds-ri-s) * 100px), 0 0\n  );\n  animation: ds-ri-in .18s ease-out both, ds-ri-open .68s var(--rl-rs-io) .5s both;\n}\n.ds-rl-resume .rl-ri-emblem {\n  position: absolute; left: 50%; top: 50%; width: 150px; height: 150px; margin: -75px 0 0 -75px; overflow: visible; fill: none;\n  animation: ds-ri-pop .5s cubic-bezier(.34, 1.56, .64, 1) .04s both;\n}\n.ds-rl-resume .rl-ri-ticks { stroke: var(--rl-rs-accent); stroke-width: 5; stroke-dasharray: 1.2 9.69; opacity: .6; transform-origin: 110px 110px; animation: ds-ri-spin .9s var(--rl-rs-out) both; }\n.ds-rl-resume .rl-ri-disc { stroke: var(--rl-rs-ink); stroke-width: 1.2; stroke-dasharray: 1; animation: ds-ri-draw .36s var(--rl-rs-out) .06s both; }\n.ds-rl-resume .rl-ri-hex, .ds-rl-resume .rl-ri-seal { stroke: var(--rl-rs-ink); stroke-width: 6; stroke-linejoin: miter; stroke-dasharray: 1; }\n.ds-rl-resume .rl-ri-hex { animation: ds-ri-charge .12s linear .34s both; }\n.ds-rl-resume .rl-ri-seal { stroke: var(--rl-rs-accent); animation: ds-ri-draw .16s var(--rl-rs-io) .3s both; }\n.ds-rl-resume .rl-ri-emblem rect { fill: var(--rl-rs-accent); }\n.ds-rl-resume .rl-ri-cap { left: 50%; top: calc(50% + 106px); transform: translateX(-50%); animation: ds-ri-cap .5s var(--rl-rs-out) .14s both; }\n.ds-rl-resume .rl-ri-ring {\n  position: absolute; left: 50%; top: 50%; width: calc(var(--ds-ri-s) * 200px); height: calc(var(--ds-ri-s) * 200px);\n  overflow: visible; fill: none; stroke: var(--rl-rs-accent); stroke-width: 1.5;\n  filter: drop-shadow(0 0 4px color-mix(in srgb, var(--rl-rs-accent) 45%, transparent));\n  transform: translate(-50%, -50%);\n  animation: ds-ri-open .68s var(--rl-rs-io) .5s both, ds-ri-fade .24s ease-in .96s both;\n}\n.ds-rl-resume .rl-ri-ring polygon { vector-effect: non-scaling-stroke; }\n.ds-rl-resume .rl-ri-ring .rl-ri-inner { stroke-width: 1; opacity: .35; }\n@keyframes ds-ri-in { from { opacity: 0; } }\n@keyframes ds-ri-open { 0% { --ds-ri-s: 0; } 1% { --ds-ri-s: .33; } 100% { --ds-ri-s: var(--ds-ri-max, 20); } }\n@keyframes ds-ri-pop { from { opacity: 0; transform: scale(.82); } }\n@keyframes ds-ri-spin { from { opacity: 0; transform: rotate(-48deg); } }\n@keyframes ds-ri-cap { from { opacity: 0; letter-spacing: .6em; } }\n@keyframes ds-ri-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }\n@keyframes ds-ri-charge { to { stroke: var(--rl-rs-accent); filter: drop-shadow(0 0 3px var(--rl-rs-accent)); } }\n@keyframes ds-ri-fade { to { opacity: 0; } }\n\n.ds-rl-resume .rl-rg-lines {\n  inset: 0; background: repeating-linear-gradient(to bottom, color-mix(in srgb, var(--rl-rs-ink) 6%, transparent) 0 1px, transparent 1px 3px);\n  animation: ds-rg-flick .42s steps(1, end) both;\n}\n.ds-rl-resume .rl-rg-s { left: var(--x, 0); width: var(--w, 100%); top: var(--y); height: var(--h); animation: ds-rg-jit .42s steps(1, end) var(--d, 0s) both; }\n.ds-rl-resume .rl-rg-s--hi {\n  background: color-mix(in srgb, var(--rl-rs-accent) 16%, transparent);\n  box-shadow: inset 0 1px color-mix(in srgb, var(--rl-rs-accent) 62%, transparent), inset 0 -1px color-mix(in srgb, var(--rl-rs-accent) 26%, transparent);\n}\n.ds-rl-resume .rl-rg-s--dim {\n  background: color-mix(in srgb, var(--rl-rs-bg) 54%, transparent);\n  box-shadow: inset 0 1px color-mix(in srgb, var(--rl-rs-ink) 14%, transparent);\n}\n.ds-rl-resume .rl-rg-s--tint {\n  background: color-mix(in srgb, var(--rl-rs-cyan) 16%, transparent);\n  box-shadow: inset 0 -1px color-mix(in srgb, var(--rl-rs-cyan) 55%, transparent);\n}\n.ds-rl-resume .rl-rg-l { left: var(--x, 0); width: var(--w, 60%); top: var(--y); height: 1px; background: var(--rl-rs-accent); box-shadow: 0 2px 0 var(--rl-rs-cyan); animation: ds-rg-jit .36s steps(1, end) var(--d, 0s) both; }\n.ds-rl-resume .rl-rg-tag { right: 46px; bottom: 26px; animation: ds-rl-tag .56s var(--rl-rs-out) both; }\n@keyframes ds-rg-flick { 0%, 100% { opacity: 0; } 12%, 45%, 78% { opacity: 1; } 30%, 62% { opacity: .25; } }\n@keyframes ds-rg-jit {\n  0% { opacity: 0; transform: translateX(0); }\n  12% { opacity: 1; transform: translateX(var(--a, 14px)); }\n  36% { opacity: .9; transform: translateX(var(--b, -12px)); }\n  64% { opacity: .85; transform: translateX(var(--c, 6px)); }\n  90% { opacity: .5; transform: translateX(0); }\n  100% { opacity: 0; transform: translateX(0); }\n}\n\n/* === Fullscreen Dual Boot Splash (Mode 1: Rhine Terminal 4.2s & Mode 2: Access Six-Act) === */\n#ds-rhine-splash {\n  --rl-k: 1; --t: calc(var(--rl-k) * 1ms); --rl-p: 0; --rl-q: 0;\n  --B: 1600; --G: 1250; --R: 3300; --beat: 1.2s;\n  --e-out: cubic-bezier(.16, 1, .3, 1); --e-io: cubic-bezier(.65, 0, .35, 1); --e-in: cubic-bezier(.7, 0, .84, 0); --e-pop: cubic-bezier(.34, 1.56, .64, 1);\n  --rl-bg: #151517; --rl-card: #1f1e1b; --rl-ink: #ecebe7; --rl-muted: #8a8986;\n  --rl-line: rgba(236, 235, 231, 0.11); --rl-line-strong: rgba(236, 235, 231, 0.36);\n  --rl-dot: rgba(236, 235, 231, 0.06); --rl-glass: rgba(21, 21, 23, 0.90);\n  --rl-accent: #f0893e; --rl-accent-ink: var(--rl-accent); --rl-signal: #c8e639; --rl-cyan: #3fbfd0;\n  --rl-vignette: rgba(0, 0, 0, 0.35);\n  --rl-cond: \"DIN Condensed\", \"Bahnschrift\", \"Roboto Condensed\", \"Arial Narrow\", sans-serif;\n  position: fixed; inset: 0; z-index: 2147483640; overflow: hidden; user-select: none; cursor: pointer;\n  font-family: var(--ds-rl-sans); color: var(--rl-ink); line-height: 1.2;\n  transition: opacity 280ms ease;\n}\n#ds-rhine-splash[data-theme=\"light\"] {\n  --rl-bg: #edece8; --rl-card: #fbfaf7; --rl-ink: #141414; --rl-muted: #8b8a85;\n  --rl-line: rgba(20, 20, 20, 0.13); --rl-line-strong: rgba(20, 20, 20, 0.4);\n  --rl-dot: rgba(20, 20, 20, 0.09); --rl-glass: rgba(245, 244, 239, 0.92);\n  --rl-accent: #e46f24; --rl-accent-ink: color-mix(in srgb, var(--rl-accent) 78%, #000);\n  --rl-signal: #a5c22a; --rl-vignette: rgba(20, 20, 20, 0.045);\n}\n#ds-rhine-splash *, #ds-rhine-splash *::before, #ds-rhine-splash *::after { box-sizing: border-box; }\n#ds-rhine-splash i { display: block; font-style: normal; }\n#ds-rhine-splash .rl-door {\n  position: absolute; left: 0; right: 0; height: 50%; overflow: hidden; will-change: transform;\n}\n#ds-rhine-splash .rl-door--top { top: 0; }\n#ds-rhine-splash .rl-door--bottom { bottom: 0; }\n#ds-rhine-splash .rl-door::before {\n  content: \"\"; position: absolute; left: 0; right: 0; height: 200%; background-color: var(--rl-bg);\n  background-image:\n    radial-gradient(ellipse at 50% 46%, transparent 52%, var(--rl-vignette) 100%),\n    radial-gradient(var(--rl-dot) 1px, transparent 1.3px);\n  background-size: 100% 100%, 22px 22px; background-position: 0 0, 11px 11px;\n}\n#ds-rhine-splash .rl-door--top::before { top: 0; }\n#ds-rhine-splash .rl-door--bottom::before { bottom: 0; }\n#ds-rhine-splash .rl-door::after { content: \"\"; position: absolute; left: 0; right: 0; height: 2px; background: var(--rl-accent); opacity: 0; }\n#ds-rhine-splash .rl-door--top::after { bottom: 0; }\n#ds-rhine-splash .rl-door--bottom::after { top: 0; }\n#ds-rhine-splash .rl-seam {\n  position: absolute; left: 0; right: 0; top: calc(50% - 1px); height: 2px;\n  background: var(--rl-accent); box-shadow: 0 0 14px 1px var(--rl-accent);\n  transform: scaleX(0); opacity: 0; pointer-events: none; z-index: 4;\n}\n#ds-rhine-splash .rl-stage { position: absolute; inset: 0; z-index: 2; }\n#ds-rhine-splash:not(.is-playing) .rl-stage { visibility: hidden; }\n#ds-rhine-splash .rl-field {\n  position: absolute; top: 0; right: 0; bottom: 0; width: 68vw; pointer-events: none;\n  background: repeating-linear-gradient(-62deg, transparent 0 11px, color-mix(in srgb, var(--rl-ink) 6%, transparent) 11px 13px, transparent 13px 24px, color-mix(in srgb, var(--rl-accent) 7%, transparent) 24px 25px);\n  -webkit-mask-image: linear-gradient(to right, transparent, #000 38%);\n  mask-image: linear-gradient(to right, transparent, #000 38%);\n}\n#ds-rhine-splash .rl-watermark {\n  position: absolute; right: -1vw; bottom: 1vh;\n  font: 800 12vw/0.8 var(--ds-rl-sans); letter-spacing: -0.02em;\n  color: transparent; -webkit-text-stroke: 1px var(--rl-line-strong); opacity: 0.28; white-space: nowrap; pointer-events: none;\n}\n#ds-rhine-splash .rl-orbit { position: absolute; border-radius: 50%; pointer-events: none; }\n#ds-rhine-splash .rl-orbit--1 { width: 112vmin; height: 112vmin; right: -44vmin; top: -34vmin; border: 1px solid var(--rl-line); }\n#ds-rhine-splash .rl-orbit--2 { width: 72vmin; height: 72vmin; right: -20vmin; top: 10vmin; border: 1.5px solid transparent; border-top-color: var(--rl-line-strong); border-left-color: var(--rl-line-strong); }\n#ds-rhine-splash .rl-orbit--2::after { content: \"\"; position: absolute; left: 50%; top: -4.5px; width: 8px; height: 8px; margin-left: -4px; border-radius: 50%; background: var(--rl-accent); }\n#ds-rhine-splash .rl-corner { position: absolute; width: 22px; height: 22px; border: 0 solid var(--rl-line-strong); pointer-events: none; }\n#ds-rhine-splash .rl-corner--tl { top: 52px; left: 24px; border-top-width: 1px; border-left-width: 1px; --dx: -8px; --dy: -8px; }\n#ds-rhine-splash .rl-corner--tr { top: 52px; right: 24px; border-top-width: 1px; border-right-width: 1px; --dx: 8px; --dy: -8px; }\n#ds-rhine-splash .rl-corner--bl { bottom: 24px; left: 24px; border-bottom-width: 1px; border-left-width: 1px; --dx: -8px; --dy: 8px; }\n#ds-rhine-splash .rl-corner--br { bottom: 24px; right: 24px; border-bottom-width: 1px; border-right-width: 1px; --dx: 8px; --dy: 8px; }\n#ds-rhine-splash .rl-reg { position: absolute; width: 13px; height: 13px; pointer-events: none; }\n#ds-rhine-splash .rl-reg::before, #ds-rhine-splash .rl-reg::after { content: \"\"; position: absolute; background: var(--rl-line-strong); }\n#ds-rhine-splash .rl-reg::before { left: 6px; top: 0; width: 1px; height: 13px; }\n#ds-rhine-splash .rl-reg::after { top: 6px; left: 0; height: 1px; width: 13px; }\n#ds-rhine-splash .rl-reg--a { top: 58px; left: 50%; }\n#ds-rhine-splash .rl-reg--b { bottom: 30px; left: 34%; }\n#ds-rhine-splash .rl-reg--c { top: 50%; right: 18px; }\n#ds-rhine-splash .rl-top {\n  position: absolute; top: 0; left: 0; right: 0; height: 44px; padding: 0 24px;\n  display: flex; justify-content: space-between; align-items: center; gap: 12px;\n  font: 500 10px/1 var(--ds-rl-mono); letter-spacing: 0.18em; color: var(--rl-muted);\n  border-bottom: 1px solid var(--rl-line); white-space: nowrap;\n}\n#ds-rhine-splash .rl-top-l, #ds-rhine-splash .rl-top-r { display: flex; align-items: center; gap: 10px; }\n#ds-rhine-splash .rl-status { display: inline-grid; color: var(--rl-ink); }\n#ds-rhine-splash .rl-status > span { grid-area: 1 / 1; }\n#ds-rhine-splash .rl-status-a, #ds-rhine-splash .rl-status-b { opacity: 0; }\n#ds-rhine-splash .rl-dim { opacity: 0.7; letter-spacing: 0.08em; }\n#ds-rhine-splash .rl-code { color: var(--rl-ink); }\n#ds-rhine-splash .rl-clock { font-variant-numeric: tabular-nums; }\n#ds-rhine-splash .rl-sq { width: 6px; height: 6px; background: var(--rl-accent); display: inline-block; flex: none; }\n#ds-rhine-splash .rl-live { color: var(--rl-ink); display: inline-flex; align-items: center; gap: 6px; }\n#ds-rhine-splash .rl-live > i { width: 6px; height: 6px; border-radius: 50%; background: var(--rl-signal); box-shadow: 0 0 6px var(--rl-signal); display: inline-block; }\n#ds-rhine-splash .rl-lockup { position: absolute; top: 60px; left: 68px; color: var(--rl-ink); white-space: nowrap; }\n#ds-rhine-splash .rl-lk-1 { font: 800 14px/1.05 var(--ds-rl-sans); letter-spacing: 0.02em; }\n#ds-rhine-splash .rl-lk-2 { margin-top: 3px; font: 600 6.5px/1.2 var(--ds-rl-sans); letter-spacing: 0.08em; opacity: 0.78; }\n#ds-rhine-splash .rl-lk-3 { margin-top: 2px; font: 300 14px/1.05 var(--ds-rl-sans); letter-spacing: 0.04em; }\n#ds-rhine-splash .rl-rail { position: absolute; left: 36px; top: 144px; bottom: 168px; width: 1px; }\n#ds-rhine-splash .rl-rail-line { position: absolute; inset: 0; background: var(--rl-line-strong); transform-origin: center top; }\n#ds-rhine-splash .rl-rail-sig { position: absolute; left: -2.5px; top: -14px; width: 6px; height: 6px; border-radius: 50%; background: var(--rl-signal); }\n#ds-rhine-splash .rl-rail-item { position: absolute; left: 0; top: calc(var(--i) * 25%); transform: translateY(-50%); padding-left: 12px; font: 500 8.5px/1 var(--ds-rl-mono); letter-spacing: 0.14em; color: var(--rl-ink); white-space: nowrap; }\n#ds-rhine-splash .rl-rail-mk { position: absolute; left: -3px; top: 0; width: 7px; height: 7px; background: var(--rl-ink); }\n#ds-rhine-splash .rl-rail-no { margin-right: 6px; color: var(--rl-muted); }\n#ds-rhine-splash .rl-rail-bar { width: 56px; height: 2px; margin-top: 5px; background: var(--rl-ink); transform-origin: left center; }\n#ds-rhine-splash .rl-access { position: absolute; inset: 44px 0 0; padding-bottom: 40px; display: grid; place-items: center; opacity: 0; pointer-events: none; }\n#ds-rhine-splash .rl-access-ring { position: absolute; left: 50%; top: calc(50% - 20px); width: 220px; height: 220px; margin: -110px 0 0 -110px; overflow: visible; fill: none; }\n#ds-rhine-splash .rl-ar-faint { stroke: var(--rl-line); stroke-width: 1; }\n#ds-rhine-splash .rl-ar-arcs { transform-box: view-box; transform-origin: 120px 120px; }\n#ds-rhine-splash .rl-ar-arcs circle { stroke: var(--rl-ink); stroke-width: 1.3; }\n#ds-rhine-splash .rl-access-text { position: relative; margin-right: -0.45em; font: 300 clamp(14px, 1.6vw, 19px)/1 var(--ds-rl-sans); letter-spacing: 0.45em; color: var(--rl-ink); white-space: nowrap; }\n#ds-rhine-splash .rl-ac { display: inline-block; min-width: 0.55em; text-align: center; }\n#ds-rhine-splash .rl-ac.is-raw { color: var(--rl-muted); }\n#ds-rhine-splash .rl-access-dot { position: absolute; left: 50%; width: 6px; height: 6px; margin-left: -3px; border-radius: 50%; background: var(--rl-accent); }\n#ds-rhine-splash .rl-access-dot--t { top: calc(50% - 68px); }\n#ds-rhine-splash .rl-access-dot--b { top: calc(50% + 22px); }\n#ds-rhine-splash .rl-access-sub { position: absolute; left: 50%; top: calc(50% + 52px); transform: translateX(-50%); display: flex; align-items: center; gap: 8px; font: 500 9px/1 var(--ds-rl-mono); letter-spacing: 0.22em; color: var(--rl-muted); white-space: nowrap; }\n#ds-rhine-splash .rl-access-sub > i { width: 5px; height: 5px; border-radius: 50%; background: var(--rl-ink); }\n#ds-rhine-splash .rl-center { position: absolute; inset: 44px 0 0; display: flex; align-items: center; justify-content: center; gap: 40px; padding: 0 32px 40px; }\n#ds-rhine-splash .rl-handoff { position: absolute; left: 0; right: 0; top: calc(50% - 20px); height: 1px; background: var(--rl-accent); box-shadow: 0 0 8px var(--rl-accent); transform: scaleX(0); opacity: 0; pointer-events: none; }\n#ds-rhine-splash .rl-emblem { position: relative; flex: none; width: 176px; height: 176px; color: var(--rl-accent); }\n#ds-rhine-splash .rl-e { position: relative; display: block; width: 100%; height: 100%; overflow: visible; fill: none; stroke-linecap: butt; }\n#ds-rhine-splash .rl-e-bezel, #ds-rhine-splash .rl-e-orbit, #ds-rhine-splash .rl-e-mech { transform-box: view-box; transform-origin: 110px 110px; }\n#ds-rhine-splash .rl-e-ring { stroke: var(--rl-ink); stroke-width: 1.2; stroke-dasharray: 1; stroke-dashoffset: 0; }\n#ds-rhine-splash .rl-e-ticks { stroke: var(--rl-ink); stroke-width: 1.2; }\n#ds-rhine-splash .rl-e-bezel { stroke: var(--rl-line-strong); stroke-width: 1; }\n#ds-rhine-splash .rl-e-lead { fill: var(--rl-accent); opacity: 0; }\n#ds-rhine-splash .rl-e-arc { stroke: var(--rl-accent); stroke-width: 3.6; }\n#ds-rhine-splash .rl-e-hex, #ds-rhine-splash .rl-e-seal { stroke: var(--rl-ink); stroke-width: 6; stroke-linejoin: miter; stroke-dasharray: 1; stroke-dashoffset: 0; }\n#ds-rhine-splash .rl-e-seal { stroke: var(--rl-accent); stroke-dashoffset: 1; }\n#ds-rhine-splash .rl-e-core { fill: var(--rl-accent); transform-box: fill-box; transform-origin: center; }\n#ds-rhine-splash .rl-gl { position: absolute; background: var(--rl-line); }\n#ds-rhine-splash .rl-gl--h { top: 50%; right: calc(100% + 16px); width: 100vw; height: 1px; transform-origin: right center; }\n#ds-rhine-splash .rl-gl--v1, #ds-rhine-splash .rl-gl--v2 { left: 50%; width: 1px; height: 100vh; }\n#ds-rhine-splash .rl-gl--v1 { bottom: calc(100% + 16px); transform-origin: center bottom; }\n#ds-rhine-splash .rl-gl--v2 { top: calc(100% + 16px); transform-origin: center top; }\n#ds-rhine-splash .rl-divider { flex: none; width: 1px; height: 162px; background: var(--rl-line-strong); }\n#ds-rhine-splash .rl-text { position: relative; isolation: isolate; display: flex; flex-direction: column; align-items: flex-start; min-width: 0; }\n#ds-rhine-splash .rl-panel { position: absolute; inset: -24px -28px -22px -24px; z-index: -1; background: var(--rl-glass); border: 1px solid var(--rl-line); box-shadow: inset 0 1px 0 var(--rl-line); }\n#ds-rhine-splash .rl-panel > i { position: absolute; width: 5px; height: 5px; border: 1px solid var(--rl-line-strong); border-radius: 50%; }\n#ds-rhine-splash .rl-panel > i:nth-child(1) { top: 7px; left: 7px; }\n#ds-rhine-splash .rl-panel > i:nth-child(2) { top: 7px; right: 7px; }\n#ds-rhine-splash .rl-panel > i:nth-child(3) { bottom: 7px; left: 7px; }\n#ds-rhine-splash .rl-panel > i:nth-child(4) { bottom: 7px; right: 7px; }\n#ds-rhine-splash .rl-panel-id { position: absolute; top: 8px; right: 16px; font: 500 7px/1 var(--ds-rl-mono); letter-spacing: 0.22em; color: var(--rl-muted); }\n#ds-rhine-splash .rl-over { display: flex; align-items: center; gap: 10px; font: 500 9.5px/1 var(--ds-rl-mono); letter-spacing: 0.22em; color: var(--rl-accent-ink); }\n#ds-rhine-splash .rl-w { font: 800 clamp(13px, 1.4vw, 18px)/1 var(--ds-rl-sans); letter-spacing: 0.08em; color: var(--rl-ink); }\n#ds-rhine-splash .rl-w1 { margin: 12px 0 6px; }\n#ds-rhine-splash .rl-w2 { margin: 6px 0 0; }\n#ds-rhine-splash .rl-title { display: inline-flex; padding: 0.2em 0.34em 0.16em 0.4em; background: var(--rl-ink); color: var(--rl-bg); font: 800 clamp(22px, 2.8vw, 38px)/1 var(--ds-rl-sans); letter-spacing: 0.06em; white-space: nowrap; }\n#ds-rhine-splash .rl-ch { display: inline-block; will-change: transform, opacity; }\n#ds-rhine-splash .rl-bar { position: relative; width: 100%; height: 2px; margin-top: 14px; background: var(--rl-line); }\n#ds-rhine-splash .rl-bar::before { content: \"\"; position: absolute; left: 0; right: 0; top: 5px; height: 4px; background: repeating-linear-gradient(90deg, var(--rl-line-strong) 0 1px, transparent 1px 8px); -webkit-mask-image: linear-gradient(90deg, #000 55%, transparent); mask-image: linear-gradient(90deg, #000 55%, transparent); }\n#ds-rhine-splash .rl-bar::after { content: \"\"; position: absolute; right: 0; top: -4px; width: 1px; height: 10px; background: var(--rl-ink); }\n#ds-rhine-splash .rl-bar-fill { position: absolute; left: 0; top: 0; bottom: 0; width: calc(var(--rl-q, 0) * 100%); background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--rl-accent) 30%, #fff), transparent) no-repeat, var(--rl-accent); background-size: 56px 100%, auto; background-position: -56px 0, 0 0; }\n#ds-rhine-splash .rl-bar-head { position: absolute; top: -3px; left: calc(var(--rl-q, 0) * 100%); width: 6px; height: 8px; margin-left: -3px; background: var(--rl-ink); }\n#ds-rhine-splash .rl-bar-head::before { content: \"\"; position: absolute; left: 2.5px; bottom: calc(100% + 2px); width: 1px; height: 6px; background: var(--rl-accent); }\n#ds-rhine-splash .rl-bar-head::after { content: \"LINK\"; position: absolute; left: 7px; bottom: calc(100% + 3px); font: 600 6.5px/1 var(--ds-rl-mono); letter-spacing: 0.16em; color: var(--rl-accent-ink); }\n#ds-rhine-splash .rl-sub { margin-top: 13px; font: 400 10px/1.4 var(--ds-rl-mono); letter-spacing: 0.16em; color: var(--rl-muted); white-space: nowrap; }\n#ds-rhine-splash .rl-caret { display: inline-block; width: 0.62em; height: 1.05em; margin-left: 4px; vertical-align: -0.18em; background: var(--rl-accent); }\n#ds-rhine-splash .rl-tiles { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; perspective: 600px; }\n#ds-rhine-splash .rl-tile { position: relative; display: flex; flex-direction: column; justify-content: space-between; width: 62px; height: 62px; padding: 6px 6px 6px 7px; background: var(--rl-ink); color: var(--rl-bg); overflow: hidden; transform-origin: left center; opacity: 0.48; transition: opacity 220ms ease; }\n#ds-rhine-splash .rl-tile.is-lit { opacity: 1; }\n#ds-rhine-splash .rl-tile-no { font: 500 6px/1 var(--ds-rl-mono); letter-spacing: 0.08em; opacity: 0.65; }\n#ds-rhine-splash .rl-tile-ab { margin-top: 2px; font: 700 24px/0.86 var(--rl-cond); font-stretch: condensed; letter-spacing: 0.02em; }\n#ds-rhine-splash .rl-tile-cap { font: 700 7px/1.05 var(--rl-cond); font-stretch: condensed; letter-spacing: 0.05em; opacity: 0.82; }\n#ds-rhine-splash .rl-tile--hot::after { content: \"\"; position: absolute; top: 0; right: 0; width: 12px; height: 12px; background: var(--rl-accent); clip-path: polygon(0 0, 100% 0, 100% 100%); }\n#ds-rhine-splash .rl-specimen { position: absolute; top: 68px; right: 52px; display: grid; grid-template-columns: auto 30px 104px; align-items: start; color: var(--rl-ink); }\n#ds-rhine-splash .rl-spec-label { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; margin-top: 2px; white-space: nowrap; }\n#ds-rhine-splash .rl-spec-label b { font: 800 12px/1 var(--ds-rl-sans); letter-spacing: 0.04em; }\n#ds-rhine-splash .rl-spec-label span { font: 500 7px/1 var(--ds-rl-mono); letter-spacing: 0.16em; color: var(--rl-muted); }\n#ds-rhine-splash .rl-spec-lead { position: relative; height: 1px; margin: 7px 4px 0 6px; background: var(--rl-line-strong); transform-origin: left center; }\n#ds-rhine-splash .rl-spec-lead::before { content: \"\"; position: absolute; left: -3px; top: -2px; width: 5px; height: 5px; background: var(--rl-ink); }\n#ds-rhine-splash .rl-spec-view { position: relative; width: 104px; height: 104px; border-radius: 50%; overflow: hidden; border: 1px solid var(--rl-line-strong); outline: 1px dashed var(--rl-line-strong); outline-offset: 5px; background: radial-gradient(circle at 32% 36%, color-mix(in srgb, var(--rl-accent) 32%, transparent) 0 14%, transparent 15%), radial-gradient(circle at 66% 58%, color-mix(in srgb, var(--rl-ink) 28%, transparent) 0 18%, transparent 19%), color-mix(in srgb, var(--rl-ink) 12%, var(--rl-bg)); }\n#ds-rhine-splash .rl-spec-view::before, #ds-rhine-splash .rl-spec-view::after { content: \"\"; position: absolute; background: color-mix(in srgb, var(--rl-ink) 45%, transparent); }\n#ds-rhine-splash .rl-spec-view::before { left: 50%; top: 18%; bottom: 18%; width: 1px; }\n#ds-rhine-splash .rl-spec-view::after { top: 50%; left: 18%; right: 18%; height: 1px; }\n#ds-rhine-splash .rl-spec-scan { position: absolute; left: 0; right: 0; top: 0; height: 2px; background: var(--rl-accent); box-shadow: 0 0 8px var(--rl-accent); opacity: 0; }\n#ds-rhine-splash .rl-spec-data { grid-column: 1 / -1; justify-self: end; display: flex; gap: 10px; margin-top: 10px; padding-top: 5px; border-top: 1px solid var(--rl-line-strong); font: 500 7.5px/1 var(--ds-rl-mono); letter-spacing: 0.1em; color: var(--rl-muted); white-space: nowrap; }\n#ds-rhine-splash .rl-spec-scale { grid-column: 1 / -1; justify-self: end; display: flex; align-items: center; gap: 6px; margin-top: 6px; font: 500 7.5px/1 var(--ds-rl-mono); color: var(--rl-ink); }\n#ds-rhine-splash .rl-spec-scale > i { width: 34px; height: 4px; border: 1px solid var(--rl-ink); border-top: 0; }\n#ds-rhine-splash .rl-file { position: absolute; left: 68px; bottom: 44px; width: 224px; }\n#ds-rhine-splash .rl-file-lead { position: absolute; right: calc(100% + 6px); top: 9px; width: 60px; height: 1px; background: var(--rl-line-strong); transform-origin: left center; }\n#ds-rhine-splash .rl-file-lead::after { content: \"\"; position: absolute; right: -2px; top: -2px; width: 5px; height: 5px; background: var(--rl-ink); }\n#ds-rhine-splash .rl-file-box { padding: 1px 0 1px 10px; border-left: 3px solid var(--rl-ink); font: 500 8.5px/1.7 var(--ds-rl-mono); letter-spacing: 0.12em; color: var(--rl-muted); white-space: nowrap; }\n#ds-rhine-splash .rl-file-box b { color: var(--rl-ink); font-weight: 700; }\n#ds-rhine-splash .rl-redact { display: grid; gap: 4px; margin-top: 8px; }\n#ds-rhine-splash .rl-redact > i { width: var(--w); height: 6px; background: var(--rl-ink); transform-origin: left center; }\n#ds-rhine-splash .rl-redact > i.rl-redact--h { background: repeating-linear-gradient(-45deg, var(--rl-ink) 0 2px, transparent 2px 5px); }\n#ds-rhine-splash .rl-code-row { display: flex; align-items: flex-end; gap: 8px; margin-top: 8px; }\n#ds-rhine-splash .rl-barcode { display: block; width: 138px; height: 18px; fill: var(--rl-ink); }\n#ds-rhine-splash .rl-code-tx { font: 500 7.5px/1 var(--ds-rl-mono); letter-spacing: 0.12em; color: var(--rl-muted); }\n#ds-rhine-splash .rl-foot-r { position: absolute; right: 52px; bottom: 38px; width: 232px; display: flex; flex-direction: column; align-items: stretch; gap: 10px; }\n#ds-rhine-splash .rl-caution { display: flex; align-items: center; gap: 8px; font: 600 7.5px/1 var(--ds-rl-mono); letter-spacing: 0.14em; color: var(--rl-ink); white-space: nowrap; }\n#ds-rhine-splash .rl-caution > i { flex: none; width: 30px; height: 10px; background: repeating-linear-gradient(-45deg, var(--rl-accent) 0 4px, var(--rl-ink) 4px 8px); }\n#ds-rhine-splash .rl-prog-head { display: flex; align-items: baseline; gap: 6px; font-family: var(--ds-rl-mono); color: var(--rl-muted); }\n#ds-rhine-splash .rl-prog-label { flex: 1; font-size: 10px; letter-spacing: 0.22em; }\n#ds-rhine-splash .rl-pct { font: 200 28px/1 var(--ds-rl-sans); letter-spacing: 0.04em; font-variant-numeric: tabular-nums; color: var(--rl-ink); }\n#ds-rhine-splash .rl-pct-unit { font-size: 11px; }\n#ds-rhine-splash .rl-prog-bar { position: relative; height: 2px; margin-top: 8px; background: var(--rl-line); }\n#ds-rhine-splash .rl-prog-bar > i { position: absolute; inset: 0; background: var(--rl-accent); transform: scaleX(var(--rl-p)); transform-origin: left center; }\n#ds-rhine-splash .rl-prog-ticks { height: 5px; margin-top: 4px; background-image: repeating-linear-gradient(90deg, var(--rl-line-strong) 0 1px, transparent 1px 11.5px); opacity: 0.7; }\n#ds-rhine-splash .rl-powered { display: flex; align-items: center; justify-content: flex-end; gap: 4px; font: 600 8px/1 var(--ds-rl-sans); letter-spacing: 0.12em; color: var(--rl-muted); }\n#ds-rhine-splash .rl-powered b { color: var(--rl-ink); }\n#ds-rhine-splash .rl-powered > i { width: 22px; height: 2px; margin-left: 6px; background: var(--rl-ink); }\n#ds-rhine-splash .rl-hint { position: absolute; left: 50%; bottom: 14px; transform: translateX(-50%); font: 400 9.5px/1 var(--ds-rl-mono); letter-spacing: 0.2em; color: var(--rl-muted); white-space: nowrap; opacity: 0.75; }\n\n/* Mode 1 Rhine Terminal Timeline Beats */\n#ds-rhine-splash.is-playing .rl-field { animation: ds-rl-field-in calc(2600 * var(--t)) var(--e-out) both; }\n#ds-rhine-splash.is-playing .rl-watermark { animation: ds-rl-drift calc(1800 * var(--t)) var(--e-out) calc(400 * var(--t)) both; }\n#ds-rhine-splash.is-playing .rl-orbit--1 { animation: ds-rl-fade calc(900 * var(--t)) var(--e-out) calc(200 * var(--t)) both; }\n#ds-rhine-splash.is-playing .rl-orbit--2 { animation: ds-rl-orbit-in calc(1600 * var(--t)) var(--e-out) calc(200 * var(--t)) both, ds-rl-spin calc(var(--beat) * 80) linear calc(1800 * var(--t)) infinite; }\n#ds-rhine-splash.is-playing .rl-top { animation: ds-rl-drop calc(420 * var(--t)) var(--e-out) calc(100 * var(--t)) both; }\n#ds-rhine-splash.is-playing .rl-status-a { animation: ds-rl-in calc(200 * var(--t)) linear calc(150 * var(--t)) both, ds-rl-out calc(160 * var(--t)) linear calc(var(--G) * var(--t)) forwards; }\n#ds-rhine-splash.is-playing .rl-status-b { animation: ds-rl-in calc(200 * var(--t)) linear calc((var(--G) + 40) * var(--t)) both, ds-rl-out calc(160 * var(--t)) linear calc(var(--R) * var(--t)) forwards; }\n#ds-rhine-splash.is-playing .rl-status-c { animation: ds-rl-fade calc(200 * var(--t)) linear calc((var(--R) + 40) * var(--t)) both; }\n#ds-rhine-splash.is-playing .rl-live > i { animation: ds-rl-pulse calc(var(--beat) * 2) ease-in-out infinite; }\n#ds-rhine-splash.is-playing .rl-corner { animation: ds-rl-corner-in calc(520 * var(--t)) var(--e-out) calc(160 * var(--t)) both, ds-rl-lock calc(700 * var(--t)) var(--e-out) calc(var(--R) * var(--t)); }\n#ds-rhine-splash.is-playing .rl-rail-line { animation: ds-rl-grow-y calc(900 * var(--t)) var(--e-io) calc(250 * var(--t)) both; }\n#ds-rhine-splash.is-playing .rl-rail-item { animation: ds-rl-dim-in calc(420 * var(--t)) var(--e-out) calc((350 + var(--i) * 70) * var(--t)) both; }\n#ds-rhine-splash.is-playing .rl-rail-mk { animation: ds-rl-mk-hot calc(900 * var(--t)) var(--e-out) calc(var(--at) * var(--t)) both; }\n#ds-rhine-splash.is-playing .rl-rail-bar { animation: ds-rl-grow-x calc(420 * var(--t)) var(--e-io) calc(var(--at) * var(--t)) both; }\n#ds-rhine-splash.is-playing .rl-access { animation: ds-rl-in calc(300 * var(--t)) var(--e-out) calc(250 * var(--t)) both, ds-rl-out calc(240 * var(--t)) var(--e-in) calc(1450 * var(--t)) forwards; }\n#ds-rhine-splash.is-playing .rl-access-text { animation: ds-rl-spread calc(280 * var(--t)) var(--e-in) calc(1420 * var(--t)) both; }\n#ds-rhine-splash.is-playing .rl-handoff { animation: ds-rl-handoff calc(760 * var(--t)) var(--e-io) calc(1400 * var(--t)) both; }\n#ds-rhine-splash.is-playing .rl-ar-arcs { animation: ds-rl-arc-turn calc(1500 * var(--t)) var(--e-io) calc(250 * var(--t)) both; }\n#ds-rhine-splash.is-playing .rl-access-dot { animation: ds-rl-pop calc(360 * var(--t)) var(--e-pop) calc(480 * var(--t)) both, ds-rl-ping calc(520 * var(--t)) var(--e-out) calc(var(--G) * var(--t)); }\n#ds-rhine-splash.is-playing .rl-access-dot--b { animation-delay: calc(540 * var(--t)), calc((var(--G) + 60) * var(--t)); }\n#ds-rhine-splash.is-playing .rl-access-sub { animation: ds-rl-rise calc(320 * var(--t)) var(--e-out) calc(var(--G) * var(--t)) both; }\n#ds-rhine-splash.is-playing .rl-spec-scan { animation: ds-rl-scan calc(var(--beat) * 2) var(--e-io) calc(900 * var(--t)) infinite; }\n#ds-rhine-splash.is-playing .rl-caution > i { animation: ds-rl-hazard var(--beat) linear infinite; }\n#ds-rhine-splash.is-playing .rl-e-ring { animation: ds-rl-draw calc(760 * var(--t)) var(--e-io) calc(var(--B) * var(--t)) both; }\n#ds-rhine-splash.is-playing .rl-e-orbit { animation: ds-rl-spin calc(760 * var(--t)) var(--e-io) calc(var(--B) * var(--t)) both; }\n#ds-rhine-splash.is-playing .rl-e-lead { animation: ds-rl-e-lead calc(760 * var(--t)) linear calc(var(--B) * var(--t)) both; }\n#ds-rhine-splash.is-playing .rl-e-bezel { animation: ds-rl-e-bezel-in calc(900 * var(--t)) var(--e-out) calc((var(--B) + 100) * var(--t)) both, ds-rl-spin-rev calc(var(--beat) * 30) linear calc((var(--B) + 1000) * var(--t)) infinite; }\n#ds-rhine-splash.is-playing .rl-e-mech { animation: ds-rl-e-mech-in calc(1000 * var(--t)) var(--e-out) calc((var(--B) + 150) * var(--t)) both, ds-rl-e-step calc(var(--beat) * 6) var(--e-io) calc((var(--B) + 1400) * var(--t)) infinite; }\n#ds-rhine-splash.is-playing .rl-e-hex { animation: ds-rl-draw calc(800 * var(--t)) var(--e-io) calc((var(--B) + 150) * var(--t)) both; }\n#ds-rhine-splash.is-playing .rl-e-arc { animation: ds-rl-arc calc(600 * var(--t)) var(--e-io) calc((var(--B) + 450) * var(--t)) both; }\n#ds-rhine-splash.is-playing .rl-e-core { animation: ds-rl-e-core-in calc(420 * var(--t)) var(--e-pop) calc((var(--B) + 800) * var(--t)) both, ds-rl-pulse calc(var(--beat) * 2) ease-in-out calc((var(--B) + 1400) * var(--t)) infinite; }\n#ds-rhine-splash.is-playing .rl-gl--h { animation: ds-rl-grow-x calc(900 * var(--t)) var(--e-io) calc((var(--B) + 150) * var(--t)) both; }\n#ds-rhine-splash.is-playing .rl-gl--v1, #ds-rhine-splash.is-playing .rl-gl--v2 { animation: ds-rl-grow-y calc(900 * var(--t)) var(--e-io) calc((var(--B) + 230) * var(--t)) both; }\n#ds-rhine-splash.is-playing .rl-divider { animation: ds-rl-grow-y calc(600 * var(--t)) var(--e-io) calc((var(--B) + 500) * var(--t)) both; }\n#ds-rhine-splash.is-playing .rl-panel { animation: ds-rl-panel-in calc(520 * var(--t)) var(--e-io) calc((var(--B) + 200) * var(--t)) both; }\n#ds-rhine-splash.is-playing .rl-title { animation: ds-rl-wipe calc(380 * var(--t)) var(--e-io) calc((var(--B) + 420) * var(--t)) both; }\n#ds-rhine-splash.is-playing .rl-ch { animation: ds-rl-char calc(420 * var(--t)) var(--e-out) calc((var(--B) + 600 + var(--i) * 28) * var(--t)) both; }\n#ds-rhine-splash.is-playing .rl-bar-fill { animation: ds-rl-glint calc(var(--beat) * 2) var(--e-io) calc((var(--B) + 950) * var(--t)) infinite; }\n#ds-rhine-splash.is-playing .rl-tile { animation: ds-rl-tile-in calc(460 * var(--t)) var(--e-out) calc((var(--B) + 950 + var(--i) * 110) * var(--t)) both; }\n\n/* Mode 1 Exits (doors / decode / glitch slices / iris hex aperture) */\n#ds-rhine-splash.is-leaving { pointer-events: none; }\n#ds-rhine-splash[data-exit=\"doors\"].is-leaving .rl-stage { animation: ds-rl-stage-out 220ms var(--e-in) both; }\n#ds-rhine-splash[data-exit=\"doors\"].is-leaving .rl-seam { animation: ds-rl-seam 380ms var(--e-io) 80ms both; }\n#ds-rhine-splash[data-exit=\"doors\"].is-leaving .rl-door::after { opacity: 1; }\n#ds-rhine-splash[data-exit=\"doors\"].is-leaving .rl-door--top { animation: ds-rl-door-up 540ms var(--e-io) 280ms both; }\n#ds-rhine-splash[data-exit=\"doors\"].is-leaving .rl-door--bottom { animation: ds-rl-door-down 540ms var(--e-io) 280ms both; }\n#ds-rhine-splash[data-exit=\"fade\"].is-leaving { animation: ds-rl-out 320ms var(--e-out) both; }\n#ds-rhine-splash .rl-decode { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 5; pointer-events: none; }\n#ds-rhine-splash .rl-slice { position: absolute; inset: 0; z-index: 5; background: var(--rl-bg); overflow: hidden; pointer-events: none; }\n#ds-rhine-splash .rl-slice, #ds-rhine-splash .rl-slice * { animation: none !important; transition: none !important; }\n#ds-rhine-splash .rl-slice .rl-stage { visibility: visible; }\n#ds-rhine-splash[data-exit=\"glitch\"].is-leaving .rl-slice { text-shadow: 2px 0 rgba(255, 40, 90, .75), -2px 0 rgba(0, 210, 255, .75); }\n#ds-rhine-splash[data-exit=\"glitch\"].is-leaving .rl-slice .rl-watermark { text-shadow: none; }\n@property --ds-sp-iris-s { syntax: '<number>'; inherits: true; initial-value: 0; }\n#ds-rhine-splash[data-exit=\"iris\"].is-leaving {\n  clip-path: polygon(evenodd,\n    0 0, 100% 0, 100% 100%, 0 100%, 0 0,\n    var(--rl-cx, 50%) calc(var(--rl-cy, 50%) - var(--ds-sp-iris-s) * 100px),\n    calc(var(--rl-cx, 50%) + var(--ds-sp-iris-s) * 86.6px) calc(var(--rl-cy, 50%) - var(--ds-sp-iris-s) * 50px),\n    calc(var(--rl-cx, 50%) + var(--ds-sp-iris-s) * 86.6px) calc(var(--rl-cy, 50%) + var(--ds-sp-iris-s) * 50px),\n    var(--rl-cx, 50%) calc(var(--rl-cy, 50%) + var(--ds-sp-iris-s) * 100px),\n    calc(var(--rl-cx, 50%) - var(--ds-sp-iris-s) * 86.6px) calc(var(--rl-cy, 50%) + var(--ds-sp-iris-s) * 50px),\n    calc(var(--rl-cx, 50%) - var(--ds-sp-iris-s) * 86.6px) calc(var(--rl-cy, 50%) - var(--ds-sp-iris-s) * 50px),\n    var(--rl-cx, 50%) calc(var(--rl-cy, 50%) - var(--ds-sp-iris-s) * 100px), 0 0);\n  animation: ds-sp-iris 760ms var(--e-io) 300ms both;\n}\n#ds-rhine-splash .rl-iris-spot { position: absolute; inset: 0; z-index: 4; background: radial-gradient(circle at var(--rl-cx, 50%) var(--rl-cy, 50%), transparent 0, transparent 118px, color-mix(in srgb, var(--rl-bg) 80%, transparent) 250px); pointer-events: none; animation: ds-rl-fade 260ms var(--e-out) both; }\n#ds-rhine-splash .rl-iris-ring { position: absolute; left: var(--rl-cx, 50%); top: var(--rl-cy, 50%); width: 200px; height: 200px; margin: -100px 0 0 -100px; z-index: 6; overflow: visible; fill: none; stroke: var(--rl-accent); stroke-width: 2; filter: drop-shadow(0 0 6px var(--rl-accent)); pointer-events: none; transform: scale(var(--ds-sp-iris-s)); }\n#ds-rhine-splash .rl-iris-ring polygon, #ds-rhine-splash .rl-iris-ping polygon { vector-effect: non-scaling-stroke; }\n#ds-rhine-splash .rl-iris-ring--b { stroke-width: 1; opacity: .6; animation: ds-sp-iris 760ms var(--e-io) 360ms both; }\n#ds-rhine-splash .rl-iris-ping { position: absolute; left: var(--rl-cx, 50%); top: var(--rl-cy, 50%); width: 200px; height: 200px; margin: -100px 0 0 -100px; z-index: 6; overflow: visible; fill: none; stroke: var(--rl-accent); stroke-width: 1.5; pointer-events: none; opacity: 0; animation: ds-rl-iris-ping 460ms var(--e-out) both; }\n\n@keyframes ds-rl-fade { from { opacity: 0; } }\n@keyframes ds-rl-in { from { opacity: 0; } to { opacity: 1; } }\n@keyframes ds-rl-out { to { opacity: 0; } }\n@keyframes ds-rl-drop { from { opacity: 0; transform: translateY(-10px); } }\n@keyframes ds-rl-corner-in { from { opacity: 0; transform: translate(var(--dx), var(--dy)); } }\n@keyframes ds-rl-draw { from { stroke-dashoffset: 1; } }\n@keyframes ds-rl-arc { from { stroke-dasharray: 0 360; } }\n@keyframes ds-rl-spin { to { transform: rotate(360deg); } }\n@keyframes ds-rl-spin-rev { to { transform: rotate(-360deg); } }\n@keyframes ds-rl-handoff { 0% { opacity: 1; transform: scaleX(0); } 50% { opacity: 1; transform: scaleX(1); } 100% { opacity: 0; transform: scaleX(1); } }\n@keyframes ds-rl-lock { 0% { border-color: var(--rl-accent); } }\n@keyframes ds-rl-ping { 35% { transform: scale(2.2); box-shadow: 0 0 0 3px color-mix(in srgb, var(--rl-accent) 30%, transparent); } }\n@keyframes ds-rl-rise { from { opacity: 0; transform: translate(-50%, 6px); } }\n@keyframes ds-rl-pop { from { transform: scale(0); } }\n@keyframes ds-rl-pulse { 50% { opacity: 0.45; } }\n@keyframes ds-rl-grow-x { from { transform: scaleX(0); } }\n@keyframes ds-rl-grow-y { from { transform: scaleY(0); } }\n@keyframes ds-rl-char { from { opacity: 0; transform: translateY(0.3em); filter: blur(4px); } }\n@keyframes ds-rl-field-in { from { opacity: 0; transform: scale(1.06) translateX(2%); } }\n@keyframes ds-rl-drift { from { opacity: 0; transform: translateX(4vw); } }\n@keyframes ds-rl-orbit-in { from { opacity: 0; transform: rotate(-140deg); } }\n@keyframes ds-rl-arc-turn { from { transform: rotate(-90deg); } to { transform: rotate(90deg); } }\n@keyframes ds-rl-spread { to { opacity: 0; letter-spacing: 0.9em; } }\n@keyframes ds-rl-dim-in { from { opacity: 0; transform: translate(-6px, -50%); } }\n@keyframes ds-rl-mk-hot { 0% { opacity: 0.3; } 1% { opacity: 1; background: var(--rl-accent); transform: scale(1.6); } 40% { background: var(--rl-accent); transform: none; } }\n@keyframes ds-rl-panel-in { from { opacity: 0; clip-path: inset(0 0 100% 0); } to { opacity: 1; clip-path: inset(0); } }\n@keyframes ds-rl-wipe { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0); } }\n@keyframes ds-rl-glint { from { background-position: -56px 0, 0 0; } 70%, to { background-position: calc(100% + 56px) 0, 0 0; } }\n@keyframes ds-rl-tile-in { from { opacity: 0; transform: rotateY(-80deg) translateX(-6px); } }\n@keyframes ds-rl-scan { 0% { top: 0; opacity: 0; } 15% { opacity: 1; } 85% { opacity: 1; } 100% { top: 100%; opacity: 0; } }\n@keyframes ds-rl-hazard { to { background-position: 11.3px 0; } }\n@keyframes ds-rl-stage-out { to { opacity: 0; transform: scale(1.015); } }\n@keyframes ds-rl-seam { 0% { opacity: 1; transform: scaleX(0); } 65% { opacity: 1; transform: scaleX(1); } 100% { opacity: 0; transform: scaleX(1); } }\n@keyframes ds-rl-door-up { to { transform: translateY(-101%); } }\n@keyframes ds-rl-door-down { to { transform: translateY(101%); } }\n@keyframes ds-sp-iris { from { --ds-sp-iris-s: 0; } to { --ds-sp-iris-s: var(--rl-iris-max, 18); } }\n@keyframes ds-rl-iris-ping { 0% { opacity: 1; transform: scale(0.12); } 100% { opacity: 0; transform: scale(1.15); } }\n@keyframes ds-rl-e-lead { 0% { opacity: 0; } 6%, 82% { opacity: 1; } 100% { opacity: 0; } }\n@keyframes ds-rl-e-bezel-in { from { opacity: 0; transform: rotate(60deg); } }\n@keyframes ds-rl-e-mech-in { from { transform: rotate(-180deg); } }\n@keyframes ds-rl-e-core-in { from { transform: scale(0) rotate(-90deg); } }\n@keyframes ds-rl-e-step {\n  0% { transform: rotate(0deg); } 6.667%, 16.667% { transform: rotate(60deg); } 23.333%, 33.333% { transform: rotate(120deg); }\n  40%, 50% { transform: rotate(180deg); } 56.667%, 66.667% { transform: rotate(240deg); } 73.333%, 83.333% { transform: rotate(300deg); } 90%, 100% { transform: rotate(360deg); }\n}\n\n/* Mode 2: Interactive Access Six-Act Sequence (.dsu-* scoped inside #ds-rhine-splash) */\n#ds-rhine-splash.dsu-mode {\n  --dsu-bg: #0b0b0c; --dsu-bg-2: #131315; --dsu-ink: #f2f1ee; --dsu-ink-soft: #cfcecb; --dsu-muted: #85847f;\n  --dsu-hair: rgba(255, 255, 255, 0.18); --dsu-hair-soft: rgba(255, 255, 255, 0.07);\n  --dsu-box-bg: #f2f1ee; --dsu-box-ink: #0b0b0c; --dsu-glitch-a: #ff3b30; --dsu-glitch-b: #2971b8;\n  background: #000; color: var(--dsu-ink); cursor: default;\n}\n#ds-rhine-splash.dsu-mode[data-theme=\"light\"] {\n  --dsu-bg: #e5e3df; --dsu-bg-2: #eceae6; --dsu-ink: #0a0a0a; --dsu-ink-soft: #3a3936; --dsu-muted: #7a7873;\n  --dsu-hair: rgba(10, 10, 10, 0.16); --dsu-hair-soft: rgba(10, 10, 10, 0.07);\n  --dsu-box-bg: #0a0a0a; --dsu-box-ink: #ffffff;\n}\n#ds-rhine-splash .dsu-plate {\n  position: absolute; inset: 0; opacity: 0; transition: opacity 680ms ease;\n  background: radial-gradient(120% 90% at 78% 12%, rgba(255,255,255,0.08) 0%, transparent 55%), linear-gradient(168deg, var(--dsu-bg-2) 0%, var(--dsu-bg) 42%, var(--dsu-bg) 100%);\n}\n#ds-rhine-splash[data-theme=\"light\"] .dsu-plate {\n  background: radial-gradient(120% 90% at 78% 12%, rgba(255,255,255,0.82) 0%, transparent 55%), linear-gradient(168deg, var(--dsu-bg-2) 0%, var(--dsu-bg) 42%, var(--dsu-bg) 100%);\n}\n#ds-rhine-splash .dsu-plate.dsu-in { opacity: 1; }\n#ds-rhine-splash .dsu-black { position: absolute; inset: 0; background: #000; display: grid; place-items: center; z-index: 16; opacity: 1; transition: opacity 520ms ease; }\n#ds-rhine-splash .dsu-black.dsu-off { opacity: 0; pointer-events: none; }\n#ds-rhine-splash .dsu-black-inner { display: flex; flex-direction: column; align-items: center; gap: 4px; opacity: 0; transform: translateY(6px); transition: opacity 420ms ease, transform 420ms ease; color: #fff; }\n#ds-rhine-splash .dsu-black-inner.dsu-in { opacity: 1; transform: none; }\n#ds-rhine-splash .dsu-black-inner.dsu-out { opacity: 0; transform: scale(1.04); }\n#ds-rhine-splash .dsu-black-en { font: 700 24px/1.1 var(--ds-rl-sans); letter-spacing: 0.56em; text-indent: 0.56em; transition: letter-spacing 900ms cubic-bezier(.16,.84,.24,1); }\n#ds-rhine-splash .dsu-black-en.dsu-tighten { letter-spacing: 0.2em; text-indent: 0.2em; }\n#ds-rhine-splash .dsu-black-sub { font: 500 10px/1 var(--ds-rl-mono); letter-spacing: 0.36em; color: rgba(255,255,255,0.56); margin-top: 6px; }\n#ds-rhine-splash .dsu-sweep { position: absolute; top: 0; bottom: 0; width: 42%; left: -50%; background: linear-gradient(100deg, transparent 0%, rgba(255,255,255,0.12) 50%, transparent 100%); pointer-events: none; }\n#ds-rhine-splash .dsu-sweep.dsu-go { animation: ds-dsu-sweep 920ms cubic-bezier(.32,0,.2,1) forwards; }\n@keyframes ds-dsu-sweep { from { left: -50%; } to { left: 118%; } }\n#ds-rhine-splash .dsu-wash { position: absolute; inset: 0; background: #8b8a88; opacity: 0; z-index: 15; pointer-events: none; transition: opacity 320ms ease; }\n#ds-rhine-splash .dsu-frame { position: absolute; inset: 0; z-index: 6; pointer-events: none; }\n#ds-rhine-splash .dsu-scanline { position: absolute; left: 0; right: 0; top: -14%; height: 84px; opacity: 0; background: linear-gradient(180deg, transparent, color-mix(in srgb, var(--dsu-ink) 14%, transparent) 92%, transparent); }\n#ds-rhine-splash .dsu-scanline.dsu-go { animation: ds-dsu-scan 2200ms cubic-bezier(.42,0,.58,1) 1; }\n@keyframes ds-dsu-scan { 0% { top: -14%; opacity: 0; } 12%, 86% { opacity: 1; } 100% { top: 102%; opacity: 0; } }\n#ds-rhine-splash .dsu-brand { position: absolute; left: 40px; top: 34px; z-index: 10; color: var(--dsu-ink); }\n#ds-rhine-splash .dsu-brand-1 { font: 700 24px/1 var(--ds-rl-sans); letter-spacing: 0.04em; }\n#ds-rhine-splash .dsu-brand-2 { font: 600 10px/1.2 var(--ds-rl-mono); letter-spacing: 0.16em; opacity: 0.72; margin-top: 3px; }\n#ds-rhine-splash .dsu-slats { position: absolute; left: 40px; top: 88px; z-index: 10; display: flex; align-items: center; gap: 5px; }\n#ds-rhine-splash .dsu-slat { width: 18px; height: 2px; background: var(--dsu-hair); transition: width 360ms ease, background-color 260ms ease; }\n#ds-rhine-splash .dsu-slat.dsu-past { background: var(--dsu-ink); opacity: 0.35; }\n#ds-rhine-splash .dsu-slat.dsu-on { width: 32px; background: var(--rl-accent); }\n#ds-rhine-splash .dsu-stepcount { position: absolute; left: 40px; bottom: 42px; z-index: 10; font: 500 11px/1 var(--ds-rl-mono); letter-spacing: 0.2em; color: var(--dsu-muted); }\n#ds-rhine-splash .dsu-idline { position: absolute; right: 40px; bottom: 72px; z-index: 10; font: 500 11px/1 var(--ds-rl-mono); letter-spacing: 0.18em; color: var(--dsu-ink-soft); }\n#ds-rhine-splash .dsu-voice { position: absolute; left: 40px; bottom: 72px; z-index: 10; display: flex; align-items: flex-end; gap: 3px; height: 14px; }\n#ds-rhine-splash .dsu-voice i { width: 2px; height: 22%; background: var(--dsu-hair); }\n#ds-rhine-splash .dsu-voice.dsu-on i { background: var(--rl-accent); animation: ds-dsu-voice 560ms ease-in-out infinite; }\n#ds-rhine-splash .dsu-voice i:nth-child(2) { animation-delay: 90ms; }\n#ds-rhine-splash .dsu-voice i:nth-child(3) { animation-delay: 180ms; }\n#ds-rhine-splash .dsu-voice i:nth-child(4) { animation-delay: 60ms; }\n#ds-rhine-splash .dsu-voice i:nth-child(5) { animation-delay: 140ms; }\n@keyframes ds-dsu-voice { 0%, 100% { height: 22%; } 50% { height: 100%; } }\n#ds-rhine-splash .dsu-reticle { position: absolute; left: 50%; top: 46%; width: min(50vw, 72vh, 520px); height: min(50vw, 72vh, 520px); transform: translate(-50%, -50%); z-index: 7; opacity: 0; transition: opacity 420ms ease; pointer-events: none; }\n#ds-rhine-splash .dsu-reticle.dsu-in { opacity: 1; }\n#ds-rhine-splash .dsu-reticle svg { width: 100%; height: 100%; overflow: visible; }\n#ds-rhine-splash .dsu-ret-rot-a { transform-origin: 200px 200px; animation: ds-rl-spin 9s linear infinite; }\n#ds-rhine-splash .dsu-ret-rot-b { transform-origin: 200px 200px; animation: ds-rl-spin-rev 5.4s linear infinite; }\n#ds-rhine-splash .dsu-hex { position: absolute; right: 40px; top: 20%; width: 210px; height: 132px; overflow: hidden; z-index: 8; font: 500 9.5px/1.55 var(--ds-rl-mono); color: var(--dsu-ink-soft); text-align: right; opacity: 0; transition: opacity 280ms ease; pointer-events: none; }\n#ds-rhine-splash .dsu-hex.dsu-in { opacity: 0.65; }\n#ds-rhine-splash .dsu-center { position: absolute; left: 0; right: 0; top: 44%; transform: translateY(-50%); z-index: 12; display: flex; flex-direction: column; align-items: center; gap: 10px; text-align: center; padding: 0 24px; }\n#ds-rhine-splash .dsu-status { font: 600 clamp(22px, 3vw, 36px)/1.2 var(--ds-rl-sans); letter-spacing: 0.18em; color: var(--dsu-ink); }\n#ds-rhine-splash .dsu-sub-en { font: 500 11px/1 var(--ds-rl-mono); letter-spacing: 0.34em; color: var(--rl-accent); }\n#ds-rhine-splash .dsu-rule { width: min(440px, 46vw); height: 1px; background: var(--dsu-hair); margin-top: 6px; }\n#ds-rhine-splash .dsu-card { display: flex; flex-direction: column; min-width: 280px; border-top: 1px solid var(--dsu-hair); border-bottom: 1px solid var(--dsu-hair); margin-top: 6px; }\n#ds-rhine-splash .dsu-card[hidden] { display: none; }\n#ds-rhine-splash .dsu-card-row { display: flex; justify-content: space-between; gap: 28px; padding: 7px 2px; font: 500 12px/1.2 var(--ds-rl-mono); color: var(--dsu-muted); }\n#ds-rhine-splash .dsu-card-row + .dsu-card-row { border-top: 1px solid var(--dsu-hair-soft); }\n#ds-rhine-splash .dsu-card-row b { color: var(--dsu-ink); font-weight: 700; }\n#ds-rhine-splash .rl-ac-btn { border: 1.5px solid var(--dsu-ink); background: transparent; color: var(--dsu-ink); padding: 10px 22px; font: 700 12.5px/1 var(--ds-rl-sans); letter-spacing: 0.12em; cursor: pointer; margin-top: 8px; transition: background-color 200ms ease, color 200ms ease, border-color 200ms ease; }\n#ds-rhine-splash .rl-ac-btn:hover { background: var(--rl-accent); border-color: var(--rl-accent); color: #fff; }\n#ds-rhine-splash .dsu-welcome { display: flex; flex-direction: column; align-items: center; gap: 10px; }\n#ds-rhine-splash .dsu-w1 { font: 700 32px/1 var(--ds-rl-sans); letter-spacing: 0.2em; color: var(--dsu-ink); }\n#ds-rhine-splash .dsu-w2 { background: var(--dsu-box-bg); color: var(--dsu-box-ink); padding: 6px 16px; font: 700 22px/1.1 var(--ds-rl-sans); letter-spacing: 0.12em; }\n#ds-rhine-splash .dsu-w4 { font: 500 13px/1 var(--ds-rl-sans); letter-spacing: 0.24em; color: var(--dsu-ink-soft); }\n#ds-rhine-splash .dsu-glitch { position: relative; }\n#ds-rhine-splash .dsu-glitch[data-text]::before, #ds-rhine-splash .dsu-glitch[data-text]::after { content: attr(data-text); position: absolute; left: 0; top: 0; width: 100%; opacity: 0; pointer-events: none; }\n#ds-rhine-splash .dsu-glitch[data-text]::before { color: var(--dsu-glitch-a); animation: ds-dsu-gx 420ms steps(3, end) 2 both; }\n#ds-rhine-splash .dsu-glitch[data-text]::after { color: var(--dsu-glitch-b); animation: ds-dsu-gy 420ms steps(3, end) 2 both; }\n@keyframes ds-dsu-gx { 0%, 100% { opacity: 0; transform: none; } 25% { opacity: 0.7; transform: translateX(-3px); } 60% { opacity: 0.5; transform: translateX(2px); } }\n@keyframes ds-dsu-gy { 0%, 100% { opacity: 0; transform: none; } 25% { opacity: 0.7; transform: translateX(3px); } 60% { opacity: 0.5; transform: translateX(-2px); } }\n#ds-rhine-splash .dsu-bloom { position: absolute; left: 50%; top: 45%; width: 110vmax; height: 110vmax; margin: -55vmax 0 0 -55vmax; border-radius: 50%; z-index: 20; opacity: 0; pointer-events: none; background: radial-gradient(circle, rgba(255,255,255,0.94) 0%, rgba(255,255,255,0.42) 40%, transparent 74%); }\n#ds-rhine-splash .dsu-bloom.dsu-go { animation: ds-dsu-bloom 960ms cubic-bezier(.22,.68,.2,1) forwards; }\n@keyframes ds-dsu-bloom { 0% { opacity: 0; transform: scale(0.08); } 22% { opacity: 0.95; transform: scale(0.48); } 100% { opacity: 0; transform: scale(1.35); } }\n#ds-rhine-splash .dsu-streak { position: absolute; left: 50%; top: 45%; height: 2px; width: 0; z-index: 21; opacity: 0; pointer-events: none; transform: translate(-50%, -50%); background: linear-gradient(90deg, transparent, rgba(255,255,255,0.95) 50%, transparent); }\n#ds-rhine-splash .dsu-streak.dsu-go { animation: ds-dsu-streak 820ms cubic-bezier(.2,.78,.2,1) forwards; }\n@keyframes ds-dsu-streak { 0% { opacity: 0; width: 0; } 28% { opacity: 1; width: 64vw; } 100% { opacity: 0; width: 120vw; } }\n#ds-rhine-splash .dsu-subtitle { position: absolute; left: 0; right: 0; bottom: 40px; z-index: 10; display: flex; flex-direction: column; align-items: center; gap: 4px; pointer-events: none; }\n#ds-rhine-splash .dsu-sub-zh { font: 500 13px/1.2 var(--ds-rl-sans); letter-spacing: 0.1em; color: var(--dsu-ink-soft); }\n#ds-rhine-splash .dsu-sub-en2 { font: 500 9px/1 var(--ds-rl-mono); letter-spacing: 0.28em; color: var(--dsu-muted); }\n#ds-rhine-splash .dsu-progress { position: absolute; left: 50%; bottom: 12px; width: min(380px, 44vw); height: 3px; transform: translateX(-50%); z-index: 11; background: var(--dsu-hair-soft); }\n#ds-rhine-splash .dsu-progress > i { display: block; height: 100%; width: 0%; background: var(--rl-accent); transition: width 360ms cubic-bezier(.3,.9,.25,1); }\n#ds-rhine-splash .dsu-top-actions { position: absolute; right: 32px; top: 32px; z-index: 24; display: flex; align-items: center; gap: 10px; }\n.ds-rl-resume.is-inline { position: absolute; z-index: 26; }\n#ds-rhine-splash.is-inline { position: absolute; z-index: 28; }\n#ds-rhine-splash.is-inline .rl-specimen, #ds-rhine-splash.is-inline .rl-file, #ds-rhine-splash.is-inline .rl-rail, #ds-rhine-splash.is-inline .rl-lockup, #ds-rhine-splash.is-inline .dsu-hex { display: none; }\n#ds-rhine-splash.is-inline .rl-center { gap: 16px; padding: 0 14px 20px; }\n#ds-rhine-splash.is-inline .rl-emblem { width: 76px; height: 76px; }\n#ds-rhine-splash.is-inline .rl-divider { height: 72px; }\n#ds-rhine-splash.is-inline .rl-title { font-size: clamp(15px, 2.8vw, 22px); }\n#ds-rhine-splash.is-inline .rl-tiles { gap: 4px; margin-top: 8px; }\n#ds-rhine-splash.is-inline .rl-tile { width: 44px; height: 44px; padding: 3px 4px; }\n#ds-rhine-splash.is-inline .rl-tile-ab { font-size: 15px; }\n#ds-rhine-splash.is-inline .rl-foot-r { right: 16px; bottom: 14px; width: 170px; }\n#ds-rhine-splash.is-inline .dsu-brand { left: 16px; top: 14px; }\n#ds-rhine-splash.is-inline .dsu-brand-1 { font-size: 16px; }\n#ds-rhine-splash.is-inline .dsu-slats { left: 16px; top: 54px; }\n#ds-rhine-splash.is-inline .dsu-status { font-size: 18px; }\n#ds-rhine-splash.is-inline .dsu-card { min-width: 210px; }\n#ds-rhine-splash .rl-close-btn {\n  border: 1px solid var(--rl-line-strong); background: var(--rl-card); color: var(--rl-ink);\n  font: 600 10px/1 var(--ds-rl-mono); padding: 4px 8px; cursor: pointer; letter-spacing: 0.08em;\n}\n#ds-rhine-splash .rl-close-btn:hover { border-color: var(--rl-accent); color: var(--rl-accent); }\n@media (max-width: 1099px), (max-height: 719px) { #ds-rhine-splash .rl-specimen { display: none; } }\n@media (max-width: 899px) { #ds-rhine-splash .rl-rail, #ds-rhine-splash .rl-file { display: none; } }\n@media (prefers-reduced-motion: reduce) {\n  .ds-rl-resume, .ds-rl-resume *, #ds-rhine-splash, #ds-rhine-splash *, #ds-rhine-canvas.is-calibrating, .ds-rhine-calib-ghost { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }\n}\n";
  var RHINE_STYLE_ID = 'ds-rhine-theme-css';
  var ACCENTS = {
    rhine: { light: '#e46f24', dark: '#f0893e' },
    life: { light: '#5f9420', dark: '#7fb23a' },
    ocean: { light: '#2f6bd8', dark: '#5a8ef0' },
    crimson: { light: '#d63a4f', dark: '#e8606f' }
  };
  var activeSplashCleanup = null;
  var activeResumeEl = null;
  var activeResumeTimer = 0;
  var activeAudioContexts = [];
  var lastResumeKind = '';
  var lastHostCfg = null;
  var lastHostOpts = null;
  var lastAppliedSig = '';
  var hiddenSinceMs = 0;
  var visBound = false;
  var savedCustomAccent = null;
  var hasSavedCustomAccent = false;
  var activeSplashMode = '';
  var activeSplashFreeze = null;
  var activeCalibGhost = null;
  var activeCalibTimer = 0;
  var lastCalibSig = '';
  var reticleBound = false;
  var activeReticleEls = [];
  var activeReticleTimers = [];
  var canvasResizeObserver = null;
  var canvasReadyRaf = 0;
  var lastCanvasHadSize = false;

  var CLICK_RETICLE_SVG =
    '<svg viewBox="0 0 36 36" fill="none" aria-hidden="true">' +
      '<polygon points="18,4.2 29.95,11.1 29.95,24.9 18,31.8 6.05,24.9 6.05,11.1" stroke="var(--ds-rl-accent, #e46f24)" stroke-width="1.2" opacity="0.88"/>' +
      '<path d="M18 1v4.4M18 30.6V35M1 18h4.4M30.6 18H35" stroke="currentColor" stroke-width="1.05" stroke-linecap="square"/>' +
      '<rect x="17" y="17" width="2" height="2" fill="var(--ds-rl-accent, #e46f24)"/>' +
    '</svg>';

  function resolveSoundVolume(cfg) {
    if (!cfg || !cfg.sound) return 0;
    var raw = cfg.soundVolume;
    if (raw === undefined || raw === null || raw === '') return 0.45;
    var n = Number(raw);
    if (!Number.isFinite(n) || n <= 0) return 0;
    return Math.min(1, n);
  }

  function isInstantMotion(cfg, opts) {
    if (opts && opts.instantMotionEndpoint === true) return true;
    if (cfg && cfg.motionTier === 'off') return true;
    if (cfg && cfg.ignoreReducedMotion) return false;
    try {
      if (typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return true;
      }
    } catch (_) {}
    return false;
  }

  function closeAllAudio() {
    while (activeAudioContexts.length) {
      var ctx = activeAudioContexts.pop();
      try { if (ctx && typeof ctx.close === 'function') ctx.close(); } catch (_) {}
    }
  }

  function clearActiveResume() {
    if (activeResumeTimer) {
      clearTimeout(activeResumeTimer);
      activeResumeTimer = 0;
    }
    if (activeResumeEl) {
      try { if (activeResumeEl.parentNode) activeResumeEl.parentNode.removeChild(activeResumeEl); } catch (_) {}
      activeResumeEl = null;
    }
    try {
      var leftovers = document.querySelectorAll('.ds-rl-resume');
      for (var i = 0; i < leftovers.length; i++) {
        if (leftovers[i] && leftovers[i].parentNode) leftovers[i].parentNode.removeChild(leftovers[i]);
      }
    } catch (_) {}
  }

  function clearActiveCalibration() {
    if (activeCalibTimer) {
      clearTimeout(activeCalibTimer);
      activeCalibTimer = 0;
    }
    if (activeCalibGhost) {
      try { if (activeCalibGhost.parentNode) activeCalibGhost.parentNode.removeChild(activeCalibGhost); } catch (_) {}
      activeCalibGhost = null;
    }
    try {
      var ghosts = document.querySelectorAll('.ds-rhine-calib-ghost');
      for (var i = 0; i < ghosts.length; i++) {
        if (ghosts[i] && ghosts[i].parentNode) ghosts[i].parentNode.removeChild(ghosts[i]);
      }
      var cv = document.getElementById('ds-rhine-canvas');
      if (cv && cv.classList) cv.classList.remove('is-calibrating');
      if (document.documentElement) document.documentElement.removeAttribute('data-ds-rhine-calibrating');
    } catch (_) {}
  }

  function clearActiveSplash() {
    activeSplashMode = '';
    activeSplashFreeze = null;
    if (activeSplashCleanup) {
      try { activeSplashCleanup(); } catch (_) {}
      activeSplashCleanup = null;
    }
    try {
      var oldSp = document.getElementById('ds-rhine-splash');
      if (oldSp && oldSp.parentNode) oldSp.parentNode.removeChild(oldSp);
    } catch (_) {}
  }

  function shouldEnableClickReticle(cfg, opts) {
    if (!cfg || !cfg.enabled || cfg.clickReticle === false) return false;
    if (opts && opts.bindReticle === false) return false;
    if (isInstantMotion(cfg, opts)) return false;
    return true;
  }

  function clearAllClickReticles() {
    while (activeReticleTimers.length) {
      var tid = activeReticleTimers.pop();
      if (tid) clearTimeout(tid);
    }
    while (activeReticleEls.length) {
      var el = activeReticleEls.pop();
      try { if (el && el.parentNode) el.parentNode.removeChild(el); } catch (_) {}
    }
    try {
      var stray = document.querySelectorAll('.ds-rhine-click-reticle');
      for (var i = 0; i < stray.length; i++) {
        if (stray[i] && stray[i].parentNode) stray[i].parentNode.removeChild(stray[i]);
      }
    } catch (_) {}
  }

  function unbindClickReticle() {
    if (reticleBound) {
      try { document.removeEventListener('pointerdown', onHostPointerDown, true); } catch (_) {}
      reticleBound = false;
    }
    clearAllClickReticles();
  }

  function spawnClickReticle(clientX, clientY, cfg, opts) {
    var activeCfg = cfg || lastHostCfg;
    var activeOpts = opts || lastHostOpts || {};
    if (!shouldEnableClickReticle(activeCfg, activeOpts)) return null;
    var doc = document;
    if (doc.hidden) return null;
    var x = Number(clientX);
    var y = Number(clientY);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    var container = (activeOpts && activeOpts.container) || doc.body;
    if (!container) return null;
    var isInline = Boolean(activeOpts && activeOpts.container && activeOpts.container !== doc.body);
    if (isInline && typeof container.getBoundingClientRect === 'function') {
      var rect = container.getBoundingClientRect();
      if (rect) {
        x = x - (rect.left || 0);
        y = y - (rect.top || 0);
      }
    }
    while (activeReticleEls.length >= 6) {
      var oldest = activeReticleEls.shift();
      try { if (oldest && oldest.parentNode) oldest.parentNode.removeChild(oldest); } catch (_) {}
    }
    var html = doc.documentElement;
    var isLight = html
      ? (html.getAttribute('data-ds-rhine-mode') === 'light' || html.getAttribute('data-prism-theme') === 'light')
      : false;
    var accent = resolveAccent(activeCfg, !isLight);
    var node = doc.createElement('div');
    node.className = 'ds-rhine-click-reticle ' + (isLight ? 'is-light' : 'is-dark') + (isInline ? ' is-inline' : '');
    node.setAttribute('aria-hidden', 'true');
    node.setAttribute('data-ag-owned', '1');
    node.style.setProperty('--rl-cx', Math.round(x) + 'px');
    node.style.setProperty('--rl-cy', Math.round(y) + 'px');
    node.style.setProperty('--ds-rl-accent', accent);
    node.innerHTML = CLICK_RETICLE_SVG;
    container.appendChild(node);
    activeReticleEls.push(node);

    var removeSelf = function () {
      var idx = activeReticleEls.indexOf(node);
      if (idx >= 0) activeReticleEls.splice(idx, 1);
      try { if (node.parentNode) node.parentNode.removeChild(node); } catch (_) {}
    };
    var tid = setTimeout(function () {
      var tIdx = activeReticleTimers.indexOf(tid);
      if (tIdx >= 0) activeReticleTimers.splice(tIdx, 1);
      removeSelf();
    }, 340);
    activeReticleTimers.push(tid);
    if (typeof node.addEventListener === 'function') {
      node.addEventListener('animationend', removeSelf, { once: true });
    }
    return node;
  }

  function onHostPointerDown(ev) {
    if (!ev || (typeof ev.button === 'number' && ev.button !== 0)) return;
    if (!shouldEnableClickReticle(lastHostCfg, lastHostOpts)) {
      unbindClickReticle();
      return;
    }
    if (document.getElementById('ds-rhine-splash')) return;
    spawnClickReticle(ev.clientX, ev.clientY, lastHostCfg, lastHostOpts);
  }

  function syncClickReticleBinding(cfg, opts) {
    if (!shouldEnableClickReticle(cfg, opts)) {
      unbindClickReticle();
      return;
    }
    if (!reticleBound) {
      document.addEventListener('pointerdown', onHostPointerDown, true);
      reticleBound = true;
    }
  }

  function readCanvasHasSize(cv) {
    if (!cv) return false;
    var w = Number(cv.clientWidth || 0);
    var h = Number(cv.clientHeight || 0);
    if (w > 0 && h > 0) return true;
    if (typeof cv.getBoundingClientRect === 'function') {
      var r = cv.getBoundingClientRect();
      if (r && r.width > 0 && r.height > 0) return true;
    }
    var de = document.documentElement;
    if (de && Number(de.clientWidth || 0) > 0 && Number(de.clientHeight || 0) > 0 && cv.offsetParent !== null) {
      return true;
    }
    return false;
  }

  function disconnectCanvasReadyMonitors() {
    if (canvasReadyRaf && typeof cancelAnimationFrame === 'function') {
      try { cancelAnimationFrame(canvasReadyRaf); } catch (_) {}
    }
    canvasReadyRaf = 0;
    if (canvasResizeObserver) {
      try { canvasResizeObserver.disconnect(); } catch (_) {}
      canvasResizeObserver = null;
    }
    lastCanvasHadSize = false;
  }

  function repopulateCanvasIfNeeded(cv, forceRepaint) {
    if (!cv || !lastHostCfg || !lastHostCfg.enabled || lastHostCfg.chatBackground === 'off') return false;
    var html = document.documentElement;
    var dark = lastHostOpts && lastHostOpts.isDark !== undefined
      ? Boolean(lastHostOpts.isDark)
      : (!html || html.getAttribute('data-prism-theme') !== 'light');
    cv.style.setProperty('--ds-rl-accent', resolveAccent(lastHostCfg, dark));
    var hasSizeNow = readCanvasHasSize(cv);
    var emptyMarkup = !cv.innerHTML || cv.innerHTML.trim() === '';
    if (forceRepaint || emptyMarkup || (!lastCanvasHadSize && hasSizeNow)) {
      cv.className = 'ds-rhine-canvas ' + (dark ? 'is-dark' : 'is-light');
      cv.innerHTML = buildCanvasInnerHtml(lastHostCfg, (lastHostOpts && lastHostOpts.appName) || 'ANTIGRAVITY');
      lastCanvasHadSize = hasSizeNow;
      return true;
    }
    lastCanvasHadSize = hasSizeNow;
    return false;
  }

  function bindCanvasReadyMonitors(cv) {
    if (!cv || !lastHostCfg || !lastHostCfg.enabled || lastHostCfg.chatBackground === 'off') {
      disconnectCanvasReadyMonitors();
      return;
    }
    lastCanvasHadSize = readCanvasHasSize(cv);
    if (canvasReadyRaf && typeof cancelAnimationFrame === 'function') {
      try { cancelAnimationFrame(canvasReadyRaf); } catch (_) {}
      canvasReadyRaf = 0;
    }
    var instantNow = isInstantMotion(lastHostCfg, lastHostOpts);
    if (!instantNow && (!lastCanvasHadSize || !cv.innerHTML) && typeof requestAnimationFrame === 'function') {
      canvasReadyRaf = requestAnimationFrame(function () {
        canvasReadyRaf = 0;
        var liveCv = document.getElementById('ds-rhine-canvas');
        if (liveCv) repopulateCanvasIfNeeded(liveCv, false);
      });
    }
    if (typeof ResizeObserver === 'function' && !canvasResizeObserver) {
      try {
        canvasResizeObserver = new ResizeObserver(function (entries) {
          var liveCv = document.getElementById('ds-rhine-canvas');
          if (!liveCv) return;
          var gainedSize = false;
          if (entries && entries.length) {
            for (var i = 0; i < entries.length; i++) {
              var cr = entries[i] && entries[i].contentRect;
              if (cr && cr.width > 0 && cr.height > 0) { gainedSize = true; break; }
            }
          }
          if (gainedSize || readCanvasHasSize(liveCv)) {
            repopulateCanvasIfNeeded(liveCv, !lastCanvasHadSize);
          }
        });
        canvasResizeObserver.observe(cv);
        if (document.documentElement && document.documentElement !== cv) {
          canvasResizeObserver.observe(document.documentElement);
        }
      } catch (_) {
        canvasResizeObserver = null;
      }
    }
  }

  function onHostVisibilityChange() {
    if (!lastHostCfg || !lastHostCfg.enabled) return;
    if (document.hidden) {
      clearActiveCalibration();
      hiddenSinceMs = Date.now();
      return;
    }
    var awayMs = hiddenSinceMs > 0 ? (Date.now() - hiddenSinceMs) : 0;
    hiddenSinceMs = 0;
    if (awayMs >= 1200 && lastHostCfg.resumeEffect && lastHostCfg.resumeEffect !== 'off') {
      playResume(lastHostCfg.resumeEffect, lastHostCfg, lastHostOpts || {});
    }
  }

  function resolveAccent(cfg, dark) {
    cfg = cfg || {};
    if (cfg.accent === 'custom' && /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(cfg.accentColor || '')) return cfg.accentColor;
    var p = ACCENTS[cfg.accent] || ACCENTS.rhine;
    return dark ? p.dark : p.light;
  }

  function escHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return c === '&' ? '&amp;' : c === '<' ? '&lt;' : c === '>' ? '&gt;' : c === '"' ? '&quot;' : '&#39;';
    });
  }

  function playSynthTone(freq, dur, vol, type) {
    var safeVol = Number(vol);
    if (!Number.isFinite(safeVol) || safeVol <= 0) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      var ctx = new AC();
      activeAudioContexts.push(ctx);
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(Math.max(0.001, Math.min(0.35, safeVol)), ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0008, ctx.currentTime + (dur || 0.18));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + (dur || 0.18) + 0.02);
      setTimeout(function () {
        var idx = activeAudioContexts.indexOf(ctx);
        if (idx >= 0) activeAudioContexts.splice(idx, 1);
        try { ctx.close(); } catch (_) {}
      }, Math.round(((dur || 0.18) + 0.1) * 1000));
    } catch (_) {}
  }

  function toggleClass(el, cls, on) {
    if (!el || !el.classList) return;
    if (on) el.classList.add(cls);
    else el.classList.remove(cls);
  }

  function prng(seed) {
    var s = 2166136261;
    var str = String(seed || 'RL');
    for (var i = 0; i < str.length; i++) s = Math.imul(s ^ str.charCodeAt(i), 16777619) >>> 0;
    return function () { return (s = (Math.imul(s, 1103515245) + 12345) >>> 0); };
  }

  function buildBarcodeSvg(seed, width, height) {
    width = width || 138; height = height || 18;
    var next = prng(seed);
    var x = 0, rects = '';
    while (x < width) {
      var r = next();
      var bar = 1 + ((r >>> 27) % 3);
      if (x + bar > width) break;
      rects += '<rect x="' + x + '" width="' + bar + '" height="' + height + '"/>';
      x += bar + 1 + ((r >>> 23) % 3);
    }
    return '<svg class="rl-barcode" viewBox="0 0 ' + width + ' ' + height + '" preserveAspectRatio="none" aria-hidden="true">' + rects + '</svg>';
  }

  function buildBezelPath() {
    var out = '';
    var starts = [-30, 150];
    for (var s = 0; s < starts.length; s++) {
      for (var i = 0; i < 13; i++) {
        var a = ((starts[s] + i * 5) * Math.PI) / 180;
        var r0 = (i % 12) ? 94 : 91;
        var x0 = (110 + r0 * Math.cos(a)).toFixed(2), y0 = (110 + r0 * Math.sin(a)).toFixed(2);
        var x1 = (110 + 98 * Math.cos(a)).toFixed(2), y1 = (110 + 98 * Math.sin(a)).toFixed(2);
        out += 'M' + x0 + ' ' + y0 + 'L' + x1 + ' ' + y1;
      }
    }
    return out;
  }

  function buildReticleSvg() {
    function arc(cx, cy, r, a0, a1, cls) {
      var rad = function (d) { return (d - 90) * Math.PI / 180; };
      var x0 = cx + r * Math.cos(rad(a0)), y0 = cy + r * Math.sin(rad(a0));
      var x1 = cx + r * Math.cos(rad(a1)), y1 = cy + r * Math.sin(rad(a1));
      var large = (a1 - a0) > 180 ? 1 : 0;
      return {
        d: 'M' + x0.toFixed(2) + ' ' + y0.toFixed(2) + ' A' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x1.toFixed(2) + ' ' + y1.toFixed(2),
        x: x1.toFixed(2), y: y1.toFixed(2), x0: x0.toFixed(2), y0: y0.toFixed(2), cls: cls
      };
    }
    var a = arc(200, 200, 150, 215, 505, 'dsu-ring-a');
    var b = arc(200, 200, 104, 200, 490, 'dsu-ring-b');
    var c1 = arc(200, 200, 62, 118, 242, 'dsu-bracket');
    var c2 = arc(200, 200, 62, 298, 422, 'dsu-bracket');
    return '<svg viewBox="0 0 400 400" fill="none" aria-hidden="true">' +
      '<g class="dsu-ret-rot-a"><path d="' + a.d + '" stroke="var(--dsu-ink)" stroke-width="5.5" stroke-linecap="round"/><circle cx="' + a.x + '" cy="' + a.y + '" r="6.5" fill="var(--dsu-ink)"/></g>' +
      '<g class="dsu-ret-rot-b"><path d="' + b.d + '" stroke="var(--rl-accent)" stroke-width="2.2" stroke-linecap="round" opacity="0.9"/><circle cx="' + b.x0 + '" cy="' + b.y0 + '" r="4" fill="var(--rl-accent)"/></g>' +
      '<g><path d="' + c1.d + '" stroke="var(--dsu-ink)" stroke-width="1.5" stroke-linecap="round" opacity="0.78"/><path d="' + c2.d + '" stroke="var(--dsu-ink)" stroke-width="1.5" stroke-linecap="round" opacity="0.78"/></g>' +
      '<circle cx="152" cy="132" r="2.8" fill="var(--rl-accent)"/><circle cx="252" cy="268" r="2.8" fill="var(--rl-accent)"/><circle cx="278" cy="150" r="2.8" fill="var(--rl-accent)"/>' +
    '</svg>';
  }

  function buildCanvasInnerHtml(cfg, appName) {
    cfg = cfg || {};
    var mode = cfg.chatBackground || 'grid';
    if (mode === 'off') return '';
    if (mode === 'random') {
      var opts = ['grid', 'diagonal', 'horizon', 'lone-trail', 'prism', 'plain'];
      mode = opts[Math.floor(Math.random() * opts.length)];
    }
    var code = escHtml(cfg.rhineCode || 'RL-DS/5.0');
    var word = escHtml(String(cfg.rhineTitle || appName || 'ANTIGRAVITY').split(/s+/)[0].toUpperCase());
    var baseFrame =
      '<i class="rc-top-line"></i>' +
      '<i class="rc-halo"></i>' +
      '<i class="rc-grid"></i>' +
      '<i class="rc-corner rc-c-tl"></i><i class="rc-corner rc-c-tr"></i>' +
      '<i class="rc-corner rc-c-bl"></i><i class="rc-corner rc-c-br"></i>' +
      '<i class="rc-ruler"></i>';

    if (mode === 'grid') {
      var cols = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'].map(function (c) { return '<span>' + c + '</span>'; }).join('');
      var rows = ['02', '03', '04', '05', '06', '07'].map(function (r) { return '<span>' + r + '</span>'; }).join('');
      var sealSvg =
        '<svg class="rc-seal" viewBox="0 0 120 120" fill="none">' +
          '<circle cx="60" cy="60" r="52" stroke="currentColor" stroke-width="1.2"/>' +
          '<circle cx="60" cy="60" r="44" stroke="currentColor" stroke-width="0.9" stroke-dasharray="3 3"/>' +
          '<path d="M78 49.5V70.5L60 81L42 70.5V49.5L60 39" stroke="currentColor" stroke-width="2.4" stroke-linejoin="miter"/>' +
          '<rect x="56" y="56" width="8" height="8" fill="currentColor"/>' +
        '</svg>';
      return baseFrame +
        '<div class="rc-cols">' + cols + '</div>' +
        '<div class="rc-rows">' + rows + '</div>' +
        '<div class="rc-b02"></div>' +
        '<div class="rc-archive-hdr">' +
          sealSvg +
          '<div class="rc-meta-blk">' +
            '<div>RHINE LAB · ARCHIVE GRID</div>' +
            '<div>FILE RL-07 · SHEET 01/01</div>' +
            '<div>CLASS OPEN · REV A</div>' +
            '<div class="rc-meta-barcode"></div>' +
            '<div>' + code + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="rc-wordmark">' + word + '</div>';
    }
    if (mode === 'diagonal') {
      return baseFrame +
        '<i class="rc-slats"></i>' +
        '<svg class="rc-diag-svg" viewBox="0 0 1600 900" preserveAspectRatio="none" fill="none">' +
          '<line x1="1040" y1="0" x2="770" y2="900" stroke="var(--rc-accent)" stroke-width="1.4" opacity="0.72"/>' +
          '<line x1="1040" y1="0" x2="1600" y2="340" stroke="var(--rc-ink-strong)" stroke-width="0.9" opacity="0.55"/>' +
          '<rect x="899" y="468" width="6" height="6" fill="var(--rc-accent)" opacity="0.85"/>' +
        '</svg>' +
        '<div class="rc-panel-tag">PANEL 07 · STRUCTURE // SLOPE 0.30</div>' +
        '<div class="rc-wordmark">' + word + '</div>';
    }
    if (mode === 'horizon') {
      return baseFrame +
        '<svg class="rc-horizon-svg" viewBox="0 0 1600 900" preserveAspectRatio="none" fill="none">' +
          '<line x1="140" y1="620" x2="1520" y2="620" stroke="var(--rc-accent)" stroke-width="1.3" opacity="0.75"/>' +
          '<circle cx="480" cy="620" r="48" stroke="var(--rc-accent)" stroke-width="1.1" opacity="0.6"/>' +
          '<circle cx="480" cy="620" r="72" stroke="var(--rc-ink-strong)" stroke-width="0.85" stroke-dasharray="4 4" opacity="0.5"/>' +
          '<path d="M452 620 A28 28 0 0 1 508 620 Z" fill="var(--rc-accent)" opacity="0.24"/>' +
          '<line x1="480" y1="620" x2="200" y2="880" stroke="var(--rc-ink)" stroke-width="0.9"/>' +
          '<line x1="480" y1="620" x2="480" y2="900" stroke="var(--rc-ink)" stroke-width="0.9"/>' +
          '<line x1="480" y1="620" x2="820" y2="900" stroke="var(--rc-ink)" stroke-width="0.9"/>' +
          '<line x1="480" y1="620" x2="1220" y2="900" stroke="var(--rc-ink)" stroke-width="0.9"/>' +
          '<line x1="480" y1="620" x2="1540" y2="820" stroke="var(--rc-ink)" stroke-width="0.9"/>' +
          '<line x1="140" y1="690" x2="1520" y2="690" stroke="var(--rc-ink-faint)" stroke-width="1"/>' +
          '<line x1="140" y1="760" x2="1520" y2="760" stroke="var(--rc-ink-faint)" stroke-width="1"/>' +
          '<line x1="140" y1="840" x2="1520" y2="840" stroke="var(--rc-ink-faint)" stroke-width="1"/>' +
        '</svg>' +
        '<div class="rc-panel-tag">PANEL 07 · HORIZON // AZ 248.4°</div>' +
        '<div class="rc-wordmark">' + word + '</div>';
    }
    if (mode === 'lone-trail') {
      var ticks = '';
      for (var deg = 120; deg <= 250; deg += 10) {
        var rad = (deg * Math.PI) / 180;
        var isMaj = (deg % 30) === 0;
        var rIn = isMaj ? 196 : 202;
        var rOut = 210;
        var tx0 = (1080 + rIn * Math.cos(rad)).toFixed(1);
        var ty0 = (224 + rIn * Math.sin(rad)).toFixed(1);
        var tx1 = (1080 + rOut * Math.cos(rad)).toFixed(1);
        var ty1 = (224 + rOut * Math.sin(rad)).toFixed(1);
        ticks += '<line x1="' + tx0 + '" y1="' + ty0 + '" x2="' + tx1 + '" y2="' + ty1 + '" stroke="' + (isMaj ? 'var(--rc-accent)' : 'var(--rc-ink-strong)') + '" stroke-width="' + (isMaj ? '1.2' : '0.8') + '" opacity="' + (isMaj ? '0.82' : '0.52') + '"/>';
      }
      return baseFrame +
        '<i class="rc-lt-glow"></i>' +
        '<svg class="rc-lonetrail-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" fill="none">' +
          '<path d="M 160 790 A 980 620 0 0 1 1480 176" stroke="var(--rc-ink)" stroke-width="0.9"/>' +
          '<path d="M 76 648 A 1180 760 0 0 1 1420 76" stroke="var(--rc-ink-faint)" stroke-width="0.85" stroke-dasharray="6 5"/>' +
          '<path d="M 332 864 A 840 520 0 0 1 1544 308" stroke="var(--rc-ink-faint)" stroke-width="0.85"/>' +
          '<line x1="1080" y1="224" x2="220" y2="694" stroke="var(--rc-ink-faint)" stroke-width="0.8" stroke-dasharray="3 6"/>' +
          '<line x1="1080" y1="224" x2="540" y2="860" stroke="var(--rc-ink-faint)" stroke-width="0.8"/>' +
          '<line x1="1080" y1="224" x2="1080" y2="860" stroke="var(--rc-ink-faint)" stroke-width="0.8" stroke-dasharray="4 4"/>' +
          '<circle cx="1080" cy="224" r="118" stroke="var(--rc-ink)" stroke-width="0.9"/>' +
          '<circle cx="1080" cy="224" r="210" stroke="var(--rc-ink-strong)" stroke-width="0.9" stroke-dasharray="5 4" opacity="0.65"/>' +
          '<circle cx="1080" cy="224" r="324" stroke="var(--rc-ink)" stroke-width="0.85" opacity="0.6"/>' +
          '<circle cx="1080" cy="224" r="452" stroke="var(--rc-ink-faint)" stroke-width="0.85" stroke-dasharray="2 7"/>' +
          '<path d="M 656 382 A 452 452 0 0 1 1396 546" stroke="var(--rc-accent)" stroke-width="1.35" opacity="0.82"/>' +
          '<path d="M 776 342 A 324 324 0 0 1 1296 465" stroke="#3fbfd0" stroke-width="0.95" stroke-dasharray="7 4" opacity="0.48"/>' +
          ticks +
          '<circle cx="1080" cy="224" r="4.5" fill="var(--rc-accent)" opacity="0.88"/>' +
          '<circle cx="656" cy="382" r="3.5" stroke="var(--rc-accent)" stroke-width="1.2"/>' +
          '<rect x="928" y="646" width="6" height="6" fill="var(--rc-accent)" opacity="0.84"/>' +
          '<line x1="180" y1="772" x2="1480" y2="772" stroke="var(--rc-ink)" stroke-width="0.85"/>' +
        '</svg>' +
        '<div class="rc-panel-tag">LONE TRAIL // ORBITAL TELEMETRY · INCL 23.4° · ' + code + '</div>' +
        '<div class="rc-wordmark">' + word + '</div>';
    }
    if (mode === 'prism') {
      var benchTicks = '';
      for (var bx = 220; bx <= 1460; bx += 20) {
        var bMaj = ((bx - 220) % 80) === 0;
        var bh = bMaj ? 12 : 6;
        benchTicks += '<line x1="' + bx + '" y1="748" x2="' + bx + '" y2="' + (748 - bh) + '" stroke="' + (bMaj ? 'var(--rc-ink-strong)' : 'var(--rc-ink)') + '" stroke-width="' + (bMaj ? '1' : '0.75') + '" opacity="' + (bMaj ? '0.72' : '0.45') + '"/>';
      }
      return baseFrame +
        '<i class="rc-prism-wash"></i>' +
        '<svg class="rc-prism-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" fill="none">' +
          '<line x1="160" y1="470" x2="1500" y2="470" stroke="var(--rc-ink-faint)" stroke-width="0.9" stroke-dasharray="8 6"/>' +
          '<line x1="860" y1="180" x2="860" y2="748" stroke="var(--rc-ink-faint)" stroke-width="0.85" stroke-dasharray="3 5"/>' +
          '<circle cx="860" cy="462" r="172" stroke="var(--rc-ink)" stroke-width="0.85" stroke-dasharray="4 4" opacity="0.58"/>' +
          '<circle cx="860" cy="462" r="228" stroke="var(--rc-ink-faint)" stroke-width="0.75"/>' +
          '<polygon points="860,294 714,548 1006,548" stroke="var(--rc-ink-strong)" stroke-width="1.35" opacity="0.82"/>' +
          '<polygon points="860,316 734,536 986,536" stroke="var(--rc-ink-faint)" stroke-width="0.85"/>' +
          '<line x1="180" y1="566" x2="783" y2="428" stroke="var(--rc-ink-strong)" stroke-width="1.3" opacity="0.78"/>' +
          '<line x1="364" y1="504" x2="364" y2="544" stroke="var(--rc-accent)" stroke-width="1.2" opacity="0.75"/>' +
          '<line x1="783" y1="428" x2="932" y2="420" stroke="var(--rc-accent)" stroke-width="1.15" opacity="0.72"/>' +
          '<line x1="783" y1="428" x2="942" y2="439" stroke="#3fbfd0" stroke-width="0.95" opacity="0.55"/>' +
          '<line x1="783" y1="428" x2="953" y2="458" stroke="var(--rc-ink-strong)" stroke-width="0.95" opacity="0.6"/>' +
          '<line x1="932" y1="420" x2="1490" y2="334" stroke="var(--rc-accent)" stroke-width="1.45" opacity="0.88"/>' +
          '<line x1="942" y1="439" x2="1490" y2="418" stroke="#3fbfd0" stroke-width="1.1" opacity="0.56"/>' +
          '<line x1="953" y1="458" x2="1490" y2="506" stroke="var(--rc-ink-strong)" stroke-width="1.05" opacity="0.64"/>' +
          '<line x1="1360" y1="290" x2="1360" y2="560" stroke="var(--rc-ink)" stroke-width="0.9" stroke-dasharray="3 3"/>' +
          '<rect x="1357" y="351" width="6" height="6" fill="var(--rc-accent)" opacity="0.88"/>' +
          '<circle cx="783" cy="428" r="3.5" fill="var(--rc-accent)" opacity="0.9"/>' +
          '<line x1="200" y1="748" x2="1480" y2="748" stroke="var(--rc-ink)" stroke-width="0.9"/>' +
          benchTicks +
        '</svg>' +
        '<div class="rc-panel-tag">PANEL 08 · OPTICAL DISPERSION // PRISM BENCH · ' + code + '</div>' +
        '<div class="rc-wordmark">' + word + '</div>';
    }
    return baseFrame + '<div class="rc-wordmark">' + word + '</div>';
  }

  function renderPreviewStageOverlay(cfg, appName, isLight) {
    if (!cfg || !cfg.enabled || cfg.chatBackground === 'off') return '';
    var accent = resolveAccent(cfg, !isLight);
    return '<div class="ds-rhine-canvas ' + (isLight ? 'is-light' : 'is-dark') + '" style="--ds-rl-accent:' + accent + '">' +
      buildCanvasInnerHtml(cfg, appName) +
    '</div>';
  }

  function playResume(kind, cfg, opts) {
    cfg = cfg || {};
    opts = opts || {};
    var doc = document;
    var mountTarget = opts.container || doc.body;
    if (!mountTarget) return;
    if (isInstantMotion(cfg, opts)) {
      clearActiveResume();
      return;
    }
    if (kind === 'rhine') {
      playSplash('rhine', Object.assign({}, cfg, { rhineDuration: Math.min(Number(cfg.rhineDuration) || 4200, 3800) }), opts);
      return;
    }
    var kinds = ['scan', 'iris', 'glitch'];
    var picked = kinds.indexOf(kind) >= 0 ? kind : kinds.filter(function (k) { return k !== lastResumeKind; })[Math.floor(Math.random() * 2)];
    lastResumeKind = picked;
    clearActiveResume();
    var isLight = doc.documentElement.getAttribute('data-prism-theme') === 'light';
    var accent = resolveAccent(cfg, !isLight);
    var vol = resolveSoundVolume(cfg);
    var isInline = Boolean(opts.container && opts.container !== doc.body);
    var root = doc.createElement('div');
    root.className = 'ds-rl-resume rl-resume--' + picked + ' ' + (isLight ? 'is-light' : 'is-dark') + (isInline ? ' is-inline' : '');
    root.style.setProperty('--ds-rl-accent', accent);
    root.setAttribute('aria-hidden', 'true');

    if (picked === 'scan') {
      root.innerHTML =
        '<i class="rl-rs-grid"></i><i class="rl-rs-line"></i>' +
        '<i class="rl-rs-c rl-rs-c--tl"></i><i class="rl-rs-c rl-rs-c--tr"></i><i class="rl-rs-c rl-rs-c--bl"></i><i class="rl-rs-c rl-rs-c--br"></i>' +
        '<span class="rl-rs-label rl-rs-tag"><b></b>LINK RESTORED<i class="rl-rs-rule"></i></span>';
      if (vol > 0) playSynthTone(640, 0.14, vol * 0.25, 'triangle');
    } else if (picked === 'iris') {
      var rw = isInline && mountTarget.clientWidth ? mountTarget.clientWidth : (window.innerWidth || 1400);
      var rh = isInline && mountTarget.clientHeight ? mountTarget.clientHeight : (window.innerHeight || 900);
      var reach = Math.hypot(rw / 2, rh / 2);
      root.style.setProperty('--ds-ri-max', String(reach / 0.866 / 100 + 0.3));
      root.innerHTML =
        '<i class="rl-ri-veil">' +
          '<svg class="rl-ri-emblem" viewBox="0 0 220 220">' +
            '<circle class="rl-ri-ticks" cx="110" cy="110" r="104"/>' +
            '<circle class="rl-ri-disc" cx="110" cy="110" r="90" pathLength="1" transform="rotate(-90 110 110)"/>' +
            '<path class="rl-ri-hex" pathLength="1" d="M151.57 86V134L110 158L68.43 134V86L110 62"/>' +
            '<path class="rl-ri-seal" pathLength="1" d="M110 62L151.57 86"/><rect x="102" y="102" width="16" height="16"/>' +
          '</svg>' +
          '<span class="rl-rs-label rl-ri-cap"><b></b>RHINE LAB · RESUMING<i class="rl-rs-rule"></i></span>' +
        '</i>' +
        '<svg class="rl-ri-ring" viewBox="-100 -100 200 200">' +
          '<polygon points="0,-100 86.6,-50 86.6,50 0,100 -86.6,50 -86.6,-50"/>' +
          '<polygon class="rl-ri-inner" points="0,-93 80.5,-46.5 80.5,46.5 0,93 -80.5,46.5 -80.5,-46.5"/>' +
        '</svg>';
      if (vol > 0) playSynthTone(523.25, 0.22, vol * 0.28, 'sine');
    } else {
      root.innerHTML =
        '<i class="rl-rg-lines"></i>' +
        '<i class="rl-rg-s rl-rg-s--hi" style="--y:14%;--h:3.2%;--x:0%;--w:100%;--a:18px;--b:-10px;--c:4px;--d:0s"></i>' +
        '<i class="rl-rg-s rl-rg-s--dim" style="--y:27%;--h:6%;--x:18%;--w:82%;--a:-26px;--b:12px;--c:-4px;--d:.04s"></i>' +
        '<i class="rl-rg-s rl-rg-s--tint" style="--y:41%;--h:1.4%;--x:0%;--w:62%;--a:34px;--b:-16px;--c:8px;--d:.02s"></i>' +
        '<i class="rl-rg-s rl-rg-s--hi" style="--y:56%;--h:2.2%;--x:30%;--w:70%;--a:-22px;--b:14px;--c:-6px;--d:.06s"></i>' +
        '<i class="rl-rg-s rl-rg-s--dim" style="--y:68%;--h:4.5%;--x:0%;--w:74%;--a:16px;--b:-24px;--c:6px;--d:.03s"></i>' +
        '<i class="rl-rg-s rl-rg-s--tint" style="--y:83%;--h:1%;--x:40%;--w:60%;--a:-30px;--b:18px;--c:-10px;--d:.08s"></i>' +
        '<b class="rl-rg-l" style="--y:22%;--x:0%;--w:58%;--a:-30px;--b:20px;--c:0px;--d:0s"></b>' +
        '<b class="rl-rg-l" style="--y:49%;--x:36%;--w:64%;--a:24px;--b:-14px;--c:0px;--d:.05s"></b>' +
        '<b class="rl-rg-l" style="--y:77%;--x:6%;--w:48%;--a:-12px;--b:26px;--c:0px;--d:.09s"></b>' +
        '<span class="rl-rs-label rl-rg-tag"><b></b>SIGNAL RESYNC</span>';
      if (vol > 0) playSynthTone(220, 0.12, vol * 0.22, 'sawtooth');
    }
    mountTarget.appendChild(root);
    activeResumeEl = root;
    var ms = picked === 'iris' ? 1240 : picked === 'scan' ? 980 : 620;
    activeResumeTimer = setTimeout(function () {
      activeResumeTimer = 0;
      if (activeResumeEl === root) activeResumeEl = null;
      if (root.parentNode) root.remove();
    }, ms);
  }

  function playSplash(style, cfg, opts) {
    clearActiveSplash();
    cfg = cfg || {};
    opts = opts || {};
    var doc = document;
    var mountTarget = opts.container || doc.body;
    if (!mountTarget) return null;
    var mode = style || cfg.splashStyle || 'rhine';
    var reduced = isInstantMotion(cfg, opts);
    // Decorative Rhine boot splash skips rAF/timers completely when reduced-motion / motionTier=off is active
    if (reduced && mode !== 'access') {
      return null;
    }

    var isLight = doc.documentElement.getAttribute('data-prism-theme') === 'light';
    var accent = resolveAccent(cfg, !isLight);
    var vol = resolveSoundVolume(cfg);
    var isInline = Boolean(opts.container && opts.container !== doc.body);
    var exits = ['doors', 'decode', 'glitch', 'iris'];
    var exitMode = exits.indexOf(cfg.rhineExit) >= 0 ? cfg.rhineExit : exits[Math.floor(Math.random() * exits.length)];
    var rawTitle = String(cfg.rhineTitle || 'ANTIGRAVITY').trim() || 'ANTIGRAVITY';
    var title = escHtml(rawTitle);
    var rawSub = String(cfg.rhineSubtitle || 'RHINE LAB EDITION · AGENTIC TERMINAL').trim();
    var sub = escHtml(rawSub);
    var rawCode = String(cfg.rhineCode || 'RL-DS/5.0').trim() || 'RL-DS/5.0';
    var code = escHtml(rawCode);
    var returnFocusEl = opts.returnFocusTo || (doc.activeElement && doc.activeElement !== doc.body ? doc.activeElement : null);

    var root = doc.createElement('div');
    root.id = 'ds-rhine-splash';
    root.className = (mode === 'access' ? 'dsu-mode' : 'rl-root') + (isInline ? ' is-inline' : '');
    root.setAttribute('data-theme', isLight ? 'light' : 'dark');
    root.setAttribute('data-exit', reduced ? 'fade' : exitMode);
    root.style.setProperty('--rl-accent', accent);

    var timers = [];
    var rafId = 0;
    var exitRafId = 0;
    var leaving = false;
    var closed = false;
    var later = function (fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; };
    var pad = function (n, w) { return String(n).padStart(w || 2, '0'); };

    function cleanup() {
      if (closed) return;
      closed = true;
      timers.forEach(clearTimeout);
      timers.length = 0;
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      if (exitRafId) { cancelAnimationFrame(exitRafId); exitRafId = 0; }
      window.removeEventListener('keydown', onKey, true);
      if (root.parentNode) root.remove();
      if (activeSplashCleanup === cleanup) {
        activeSplashCleanup = null;
        activeSplashMode = '';
        activeSplashFreeze = null;
      }
      if (returnFocusEl && typeof returnFocusEl.focus === 'function' && returnFocusEl.isConnected !== false) {
        try { returnFocusEl.focus({ preventScroll: true }); } catch (_) {}
      }
      if (typeof opts.onClose === 'function') {
        try { opts.onClose(); } catch (_) {}
      }
    }
    function runDecodeCanvas() {
      var cvs = doc.createElement('canvas');
      cvs.className = 'rl-decode';
      root.appendChild(cvs);
      var w = (isInline && mountTarget.clientWidth) ? mountTarget.clientWidth : (window.innerWidth || 1280);
      var h = (isInline && mountTarget.clientHeight) ? mountTarget.clientHeight : (window.innerHeight || 720);
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      cvs.width = Math.round(w * dpr); cvs.height = Math.round(h * dpr);
      var ctx = typeof cvs.getContext === 'function' ? cvs.getContext('2d') : null;
      if (!ctx) return;
      ctx.scale(dpr, dpr);
      ctx.font = '500 11px "Cascadia Mono", Consolas, monospace';
      var glyphs = '0123456789ABCDEF<>/{}[]=+*#';
      var bg = isLight ? '#edece8' : '#151517';
      var ink = isLight ? '#141414' : '#ecebe7';
      var cols = Math.ceil(w / 16), rows = Math.ceil(h / 20);
      var t0 = performance.now();
      function step(now) {
        if (closed) return;
        var dt = now - t0;
        ctx.clearRect(0, 0, w, h);
        if (dt > 280) {
          var st = root.querySelector('.rl-stage');
          if (st && st.style) st.style.opacity = '0';
          var doors = root.querySelectorAll('.rl-door');
          for (var di = 0; di < doors.length; di++) if (doors[di] && doors[di].style) doors[di].style.opacity = '0';
        }
        if (dt > 980) return;
        for (var r = 0; r < rows; r++) {
          for (var c = 0; c < cols; c++) {
            var xNorm = c / Math.max(1, cols);
            var wobble = 42 * Math.sin(r * 0.32) + 14 * Math.sin(r * 1.9);
            var startAt = xNorm * 240;
            var endAt = Math.max(300, Math.min(960, 320 + xNorm * 520 + wobble));
            if (dt < startAt || dt >= endAt) continue;
            ctx.fillStyle = bg; ctx.fillRect(c * 16, r * 20, 16, 20);
            var edge = endAt - dt < 65;
            ctx.fillStyle = edge ? accent : ink;
            ctx.globalAlpha = edge ? 1 : 0.58;
            ctx.fillText(glyphs[(r * 13 + c * 7 + Math.floor(dt / 65)) % glyphs.length], c * 16 + 4, r * 20 + 13);
          }
        }
        ctx.globalAlpha = 1;
        exitRafId = requestAnimationFrame(step);
      }
      exitRafId = requestAnimationFrame(step);
    }
    function runGlitchSlices() {
      var stage = root.querySelector('.rl-stage');
      if (!stage || typeof stage.cloneNode !== 'function') return;
      var h = (isInline && mountTarget.clientHeight) ? mountTarget.clientHeight : (window.innerHeight || 800);
      var weights = [0.11, 0.16, 0.12, 0.19, 0.14, 0.13, 0.15];
      var slices = [], top = 0;
      for (var i = 0; i < weights.length; i++) {
        var bottom = i === weights.length - 1 ? h : Math.round(top + h * weights[i]);
        var slice = doc.createElement('div');
        slice.className = 'rl-slice';
        if (slice.style) slice.style.clipPath = 'inset(' + top + 'px 0 ' + Math.max(0, h - bottom) + 'px 0)';
        var clone = stage.cloneNode(true);
        slice.appendChild(clone);
        root.appendChild(slice);
        slices.push(slice);
        top = bottom;
      }
      if (stage.style) stage.style.opacity = '0';
      var doors = root.querySelectorAll('.rl-door');
      for (var d = 0; d < doors.length; d++) if (doors[d] && doors[d].style) doors[d].style.opacity = '0';
      var offset = function (lo, hi) { return Math.round((lo + Math.random() * (hi - lo)) * (Math.random() < 0.5 ? -1 : 1)); };
      [0, 90, 180].forEach(function (t) {
        later(function () {
          slices.forEach(function (s) { if (s.style) s.style.transform = 'translateX(' + offset(8, 44) + 'px)'; });
        }, t);
      });
      later(function () {
        slices.forEach(function (s) { if (s.style) s.style.transform = 'translateX(0)'; });
      }, 270);
      slices.forEach(function (s, idx) {
        var t = 340 + idx * 36;
        later(function () { if (s.style) s.style.opacity = '0'; }, t);
        later(function () { if (s.style) s.style.opacity = '1'; }, t + 40);
        later(function () { if (s.style) s.style.opacity = '0'; }, t + 80);
      });
    }
    function runIrisExit() {
      var rw = (isInline && mountTarget.clientWidth) ? mountTarget.clientWidth : (window.innerWidth || 1280);
      var rh = (isInline && mountTarget.clientHeight) ? mountTarget.clientHeight : (window.innerHeight || 800);
      var cx = rw / 2, cy = rh / 2;
      var emb = root.querySelector('.rl-emblem');
      if (emb && typeof emb.getBoundingClientRect === 'function') {
        var r = emb.getBoundingClientRect();
        if (r && r.width && r.height) { cx = r.left + r.width / 2; cy = r.top + r.height / 2; }
      }
      var reach = Math.max(Math.hypot(cx, cy), Math.hypot(rw - cx, cy), Math.hypot(cx, rh - cy), Math.hypot(rw - cx, rh - cy));
      root.style.setProperty('--rl-cx', cx + 'px');
      root.style.setProperty('--rl-cy', cy + 'px');
      root.style.setProperty('--rl-iris-max', String((reach / 0.866) / 100 + 0.3));
      var spot = doc.createElement('i');
      spot.className = 'rl-iris-spot';
      var stage = root.querySelector('.rl-stage');
      if (stage) stage.appendChild(spot);
      var hexWrap = doc.createElement('div');
      hexWrap.innerHTML =
        '<svg class="rl-iris-ping" viewBox="-100 -100 200 200" style="animation-delay:0ms"><polygon points="0,-100 86.6,-50 86.6,50 0,100 -86.6,50 -86.6,-50"/></svg>' +
        '<svg class="rl-iris-ping" viewBox="-100 -100 200 200" style="animation-delay:90ms"><polygon points="0,-100 86.6,-50 86.6,50 0,100 -86.6,50 -86.6,-50"/></svg>' +
        '<svg class="rl-iris-ring" viewBox="-100 -100 200 200"><polygon points="0,-100 86.6,-50 86.6,50 0,100 -86.6,50 -86.6,-50"/></svg>' +
        '<svg class="rl-iris-ring rl-iris-ring--b" viewBox="-100 -100 200 200"><polygon points="0,-100 86.6,-50 86.6,50 0,100 -86.6,50 -86.6,-50"/></svg>';
      root.appendChild(hexWrap);
    }
    function leave(instant) {
      if (leaving || closed) return;
      leaving = true;
      if (instant || reduced) {
        cleanup();
        return;
      }
      if (mode === 'rhine' && exitMode === 'decode') {
        runDecodeCanvas();
        root.classList.add('is-leaving');
        later(cleanup, 1020);
      } else if (mode === 'rhine' && exitMode === 'glitch') {
        runGlitchSlices();
        root.classList.add('is-leaving');
        later(cleanup, 720);
      } else if (mode === 'rhine' && exitMode === 'iris') {
        runIrisExit();
        root.classList.add('is-leaving');
        later(cleanup, 1060);
      } else {
        root.classList.add('is-leaving');
        later(cleanup, mode === 'rhine' ? 840 : 480);
      }
    }
    function onKey(e) {
      if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        leave(true);
      }
    }
    window.addEventListener('keydown', onKey, true);
    activeSplashCleanup = cleanup;
    activeSplashMode = mode;

    if (mode === 'access') {
      var steps = [
        { zh: '需要访问许可', en: 'ACCESS PERMISSION REQUIRED', log: '等待用户授权…', logEn: 'AWAITING OPERATOR CONSENT', badge: 'AUTHORIZATION', btn: '授予访问权限 · GRANT ACCESS', pct: 34, manual: true },
        { zh: '身份资料确认', en: 'IDENTITY VERIFICATION', log: '核对身份资料…', logEn: 'MATCHING OPERATOR RECORD', badge: 'IDENTITY', btn: '确认身份 · CONFIRM IDENTITY', pct: 50, manual: true, showCard: true },
        { zh: '接收访问需求', en: 'ACCESS REQUEST RECEIVED', log: '接收访问需求，建立终端链路…', logEn: 'HANDSHAKE ESTABLISHED', badge: 'REQUEST', pct: 66, manual: false },
        { zh: '开始读取权限', en: 'PERMISSION READ STARTED', log: '开始读取权限，加载工作区与智能体环境…', logEn: 'READING PERMISSION SET', badge: 'READ', pct: 80, manual: false, hex: true },
        { zh: '读取完毕 · 核验通过', en: 'READ COMPLETE · VERIFIED', log: '读取完毕，核验通过，访问权限已授予', logEn: 'PERMISSION AUTHORIZED', badge: 'VERIFY', pct: 93, manual: false, reticle: true }
      ];
      var slatsHtml = '<i class="dsu-slat"></i><i class="dsu-slat"></i><i class="dsu-slat"></i><i class="dsu-slat"></i><i class="dsu-slat"></i><i class="dsu-slat"></i>';
      var idClean = escHtml(String(cfg.identityId || cfg.identity || '0001').toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 16) || '0001');
      root.innerHTML =
        '<div class="dsu-plate" id="ds-dsu-plate"></div>' +
        '<div class="dsu-black" id="ds-dsu-black">' +
          '<div class="dsu-black-inner" id="ds-dsu-bi">' +
            '<div class="dsu-black-en" id="ds-dsu-ben">' + title + '</div>' +
            '<div class="dsu-black-sub">RHINE LAB EDITION · ACCESS PROTOCOL</div>' +
          '</div>' +
          '<div class="dsu-sweep" id="ds-dsu-sweep"></div>' +
        '</div>' +
        '<div class="dsu-wash" id="ds-dsu-wash"></div>' +
        '<div class="dsu-frame"><div class="dsu-scanline" id="ds-dsu-scan"></div></div>' +
        '<div class="dsu-brand"><div class="dsu-brand-1">' + title + '</div><div class="dsu-brand-2">SYNTHESIZE INTELLIGENCE · RHINE OS</div></div>' +
        '<div class="dsu-slats" id="ds-dsu-slats">' + slatsHtml + '</div>' +
        '<div class="dsu-top-actions"><span style="font:600 10px/1 var(--ds-rl-mono);color:var(--dsu-muted);letter-spacing:0.16em">' + code + '</span><button type="button" class="rl-close-btn" id="ds-rl-close-btn" aria-label="关闭试播">SKIP ESC</button></div>' +
        '<div class="dsu-reticle" id="ds-dsu-reticle">' + buildReticleSvg() + '</div>' +
        '<div class="dsu-hex" id="ds-dsu-hex"></div>' +
        '<div class="dsu-center" id="ds-rl-ac-card">' +
          '<div class="dsu-sub-en" id="ds-rl-ac-en">ACCESS PERMISSION REQUIRED</div>' +
          '<div class="dsu-status" id="ds-rl-ac-zh">需要访问许可</div>' +
          '<div class="dsu-rule"></div>' +
          '<div class="dsu-card" id="ds-dsu-card" hidden>' +
            '<div class="dsu-card-row"><span>身份名称</span><b>' + escHtml(cfg.identity || 'RHINE LAB') + '</b></div>' +
            '<div class="dsu-card-row"><span>身份编号</span><b>' + idClean + '</b></div>' +
            '<div class="dsu-card-row"><span>权限等级</span><b>LV.' + escHtml(cfg.accessLevel || '3') + '</b></div>' +
          '</div>' +
          '<div id="ds-rl-ac-action"></div>' +
        '</div>' +
        '<div class="dsu-voice" id="ds-dsu-voice"><i></i><i></i><i></i><i></i><i></i></div>' +
        '<div class="dsu-stepcount" id="ds-rl-ac-badge">[ 00 / 06 ] BOOT</div>' +
        '<div class="dsu-idline">· ID CONFIRMED : ' + idClean + '</div>' +
        '<div class="dsu-subtitle"><span class="dsu-sub-zh" id="ds-dsu-subzh">系统自检中…</span><span class="dsu-sub-en2" id="ds-dsu-suben">SYSTEM SELF-CHECK</span></div>' +
        '<div class="dsu-progress"><i id="ds-rl-fill"></i></div>' +
        '<div class="dsu-bloom" id="ds-dsu-bloom"></div>' +
        '<div class="dsu-streak" id="ds-dsu-streak"></div>';
      mountTarget.appendChild(root);
      var idx = 0;
      var hexRunning = false;
      function pumpHex() {
        if (closed || !hexRunning) return;
        var hx = root.querySelector('#ds-dsu-hex');
        if (hx) {
          var rows = [];
          for (var r = 0; r < 8; r++) {
            var line = '';
            for (var c = 0; c < 18; c++) {
              line += '0123456789ABCDEF'.charAt(Math.floor(Math.random() * 16));
              if (c % 2 === 1) line += ' ';
            }
            rows.push(line);
          }
          hx.innerHTML = rows.join('<br>');
        }
        later(pumpHex, 120);
      }
      activeSplashFreeze = function () {
        reduced = true;
        hexRunning = false;
        timers.forEach(clearTimeout);
        timers.length = 0;
        if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
        closeAllAudio();
        var bk = root.querySelector('#ds-dsu-black');
        var pl = root.querySelector('#ds-dsu-plate');
        if (bk) bk.classList.add('dsu-off');
        if (pl) pl.classList.add('dsu-in');
        if (!steps[idx] || !steps[idx].manual) {
          leave(true);
        } else if (!root.querySelector('#ds-rl-ac-btn')) {
          renderStep(idx);
        }
      };
      var card = root.querySelector('#ds-rl-ac-card');
      if (card) card.addEventListener('click', function (e) { e.stopPropagation(); });
      var closeBtn = root.querySelector('#ds-rl-close-btn');
      if (closeBtn) closeBtn.addEventListener('click', function (e) { e.stopPropagation(); leave(true); });
      root.addEventListener('click', function () { leave(false); });
      function setSlats(activeIdx) {
        var sl = root.querySelector('#ds-dsu-slats');
        if (!sl || !sl.children) return;
        for (var k = 0; k < sl.children.length; k++) {
          var n = k + 1;
          toggleClass(sl.children[k], 'dsu-on', n === activeIdx);
          toggleClass(sl.children[k], 'dsu-past', n < activeIdx);
        }
      }
      function renderStep(i) {
        if (closed) return;
        idx = i;
        var bEl = root.querySelector('#ds-rl-ac-badge');
        var en = root.querySelector('#ds-rl-ac-en');
        var zh = root.querySelector('#ds-rl-ac-zh');
        var fEl = root.querySelector('#ds-rl-fill');
        var act = root.querySelector('#ds-rl-ac-action');
        var subZh = root.querySelector('#ds-dsu-subzh');
        var subEn = root.querySelector('#ds-dsu-suben');
        var idCard = root.querySelector('#ds-dsu-card');
        var retEl = root.querySelector('#ds-dsu-reticle');
        var hexEl = root.querySelector('#ds-dsu-hex');
        var voiceEl = root.querySelector('#ds-dsu-voice');
        if (i >= steps.length) {
          hexRunning = false;
          if (hexEl) hexEl.classList.remove('dsu-in');
          if (retEl) retEl.classList.remove('dsu-in');
          if (idCard) idCard.hidden = true;
          if (bEl) bEl.textContent = '[ 06 / 06 ] WELCOME';
          setSlats(6);
          if (fEl && fEl.style) fEl.style.width = '100%';
          if (subZh) subZh.textContent = '身份验证完成，会话已建立';
          if (subEn) subEn.textContent = 'IDENTITY VERIFIED · SESSION ESTABLISHED';
          if (en) en.textContent = 'WELCOME TO TERMINAL';
          if (zh) {
            zh.innerHTML = '<div class="dsu-welcome"><div class="dsu-w1 dsu-glitch" data-text="WELCOME TO">WELCOME TO</div><div class="dsu-w2 dsu-glitch" data-text="' + title + '">' + title + '</div><div class="dsu-w4">欢迎 ' + escHtml(cfg.identity || 'RHINE LAB') + ' 访问</div></div>';
          }
          if (act) act.innerHTML = '';
          if (vol > 0) {
            playSynthTone(659.25, 0.35, vol * 0.24, 'sine');
            later(function () { playSynthTone(830.61, 0.38, vol * 0.2, 'sine'); }, 90);
            later(function () { playSynthTone(987.77, 0.48, vol * 0.22, 'sine'); }, 180);
          }
          if (reduced) { leave(true); return; }
          later(function () {
            var bl = root.querySelector('#ds-dsu-bloom');
            var st = root.querySelector('#ds-dsu-streak');
            if (bl) bl.classList.add('dsu-go');
            if (st) st.classList.add('dsu-go');
          }, 360);
          later(function () { leave(false); }, 1180);
          return;
        }
        var s = steps[i];
        if (bEl) bEl.textContent = '[ STEP 0' + (i + 1) + ' / 06 ] ' + s.badge;
        setSlats(i + 1);
        if (en) en.textContent = s.en;
        if (zh) zh.textContent = s.zh;
        if (subZh) subZh.textContent = s.log;
        if (subEn) subEn.textContent = s.logEn;
        if (fEl && fEl.style) fEl.style.width = s.pct + '%';
        if (idCard) idCard.hidden = !s.showCard;
        if (retEl) toggleClass(retEl, 'dsu-in', Boolean(s.reticle));
        hexRunning = Boolean(s.hex && !reduced);
        if (hexEl) toggleClass(hexEl, 'dsu-in', hexRunning);
        if (hexRunning) pumpHex();
        if (voiceEl) toggleClass(voiceEl, 'dsu-on', !reduced);
        if (vol > 0) playSynthTone(440 + i * 85, 0.1, vol * 0.2, 'triangle');
        if (s.manual && act) {
          act.innerHTML = '<button type="button" class="rl-ac-btn" id="ds-rl-ac-btn">' + escHtml(s.btn) + '</button>';
          var btn = root.querySelector('#ds-rl-ac-btn');
          if (btn) btn.addEventListener('click', function () {
            if (vol > 0) playSynthTone(660, 0.09, vol * 0.22, 'triangle');
            renderStep(i + 1);
          });
        } else if (reduced) {
          renderStep(i + 1);
        } else {
          if (act) act.innerHTML = '<span style="font:600 10px/1 var(--ds-rl-mono);color:var(--dsu-muted);letter-spacing:0.2em">VERIFYING STREAM…</span>';
          later(function () { renderStep(i + 1); }, 720);
        }
      }
      var blackEl = root.querySelector('#ds-dsu-black');
      var plateEl = root.querySelector('#ds-dsu-plate');
      var scanEl = root.querySelector('#ds-dsu-scan');
      renderStep(0);
      if (reduced) {
        if (blackEl) blackEl.classList.add('dsu-off');
        if (plateEl) plateEl.classList.add('dsu-in');
      } else {
        var biEl = root.querySelector('#ds-dsu-bi');
        var benEl = root.querySelector('#ds-dsu-ben');
        var swEl = root.querySelector('#ds-dsu-sweep');
        if (biEl) biEl.classList.add('dsu-in');
        later(function () { if (benEl) benEl.classList.add('dsu-tighten'); }, 120);
        later(function () { if (swEl) swEl.classList.add('dsu-go'); }, 260);
        later(function () {
          if (biEl) biEl.classList.add('dsu-out');
          if (plateEl) plateEl.classList.add('dsu-in');
          if (blackEl) blackEl.classList.add('dsu-off');
          if (scanEl) scanEl.classList.add('dsu-go');
        }, 620);
      }
      return cleanup;
    }

    // Mode 1: Rhine Lab Terminal 4.2s Boot Splash (Act A Access -> Handoff -> Act B Emblem/Lockup/Tiles -> 4 Exits)
    var dur = Math.max(1600, Math.min(12000, Number(cfg.rhineDuration) || 4200));
    var speed = Math.max(0.45, Math.min(2, dur / 4500));
    root.style.setProperty('--rl-k', String(speed));
    var railNames = ['ACCESS', 'IDENTITY', 'MODULES', 'SESSION', 'TERMINAL'];
    var railAt = [500, 1250, 2550, 2950, 3300];
    var railHtml = railNames.map(function (lb, i) {
      return '<div class="rl-rail-item" style="--i:' + i + ';--at:' + railAt[i] + '"><span class="rl-rail-mk"></span><span class="rl-rail-no">0' + (i + 1) + '</span><span class="rl-rail-tx">' + lb + '</span><i class="rl-rail-bar"></i></div>';
    }).join('');
    var tiles = [['GEM', 'GEMINI CORE'], ['MCP', 'CONNECTOR BUS'], ['SBX', 'SANDBOX'], ['CTX', 'CONTEXT STORE'], ['AGT', 'AGENT ENGINE']];
    var tilesHtml = tiles.map(function (t, i) {
      return '<div class="rl-tile' + (i === 0 ? ' rl-tile--hot' : '') + '" data-rl-tile="' + i + '" style="--i:' + i + '"><span class="rl-tile-no">M-0' + (i + 1) + '</span><span class="rl-tile-ab">' + t[0] + '</span><span class="rl-tile-cap">' + t[1] + '</span></div>';
    }).join('');
    var titleSpans = Array.from(rawTitle).map(function (ch, i) {
      return '<span class="rl-ch" style="--i:' + i + '">' + (ch === ' ' ? '&nbsp;' : escHtml(ch)) + '</span>';
    }).join('');
    var wordMark = escHtml(rawTitle.split(/s+/)[0]);
    var fileNo = 'AGY-' + (rawCode.replace(/[^0-9A-Z]/gi, '').slice(-4).toUpperCase() || '0001');
    var emblemSvg =
      '<svg class="rl-e" viewBox="0 0 220 220" aria-hidden="true">' +
        '<path class="rl-e-ticks" d="M110 10V2M110 210V218M10 110H2M210 110H218"/>' +
        '<path class="rl-e-bezel" d="' + buildBezelPath() + '"/>' +
        '<circle class="rl-e-ring" cx="110" cy="110" r="90" pathLength="1" transform="rotate(-90 110 110)"/>' +
        '<g class="rl-e-orbit"><rect class="rl-e-lead" x="107" y="17" width="6" height="6"/></g>' +
        '<g class="rl-e-mech">' +
          '<circle class="rl-e-arc" cx="110" cy="110" r="90" pathLength="360" stroke-dasharray="40 320" transform="rotate(-80 110 110)"/>' +
          '<path class="rl-e-hex" pathLength="1" d="M151.57 86V134L110 158L68.43 134V86L110 62"/>' +
          '<path class="rl-e-seal" pathLength="1" d="M110 62L151.57 86"/>' +
        '</g>' +
        '<rect class="rl-e-core" x="102" y="102" width="16" height="16"/>' +
      '</svg>';
    var accessRingSvg =
      '<svg class="rl-access-ring" viewBox="0 0 240 240" aria-hidden="true">' +
        '<circle class="rl-ar-faint" cx="120" cy="120" r="104"/>' +
        '<g class="rl-ar-arcs">' +
          '<circle cx="120" cy="120" r="104" pathLength="360" stroke-dasharray="46 314" transform="rotate(200 120 120)"/>' +
          '<circle cx="120" cy="120" r="104" pathLength="360" stroke-dasharray="46 314" transform="rotate(20 120 120)"/>' +
        '</g>' +
      '</svg>';

    root.innerHTML =
      '<div class="rl-door rl-door--top"></div><div class="rl-door rl-door--bottom"></div><div class="rl-seam"></div>' +
      '<div class="rl-stage">' +
        '<div class="rl-field"></div><div class="rl-watermark">' + wordMark + '</div>' +
        '<i class="rl-orbit rl-orbit--1"></i><i class="rl-orbit rl-orbit--2"></i>' +
        '<i class="rl-corner rl-corner--tl"></i><i class="rl-corner rl-corner--tr"></i><i class="rl-corner rl-corner--bl"></i><i class="rl-corner rl-corner--br"></i>' +
        '<i class="rl-reg rl-reg--a"></i><i class="rl-reg rl-reg--b"></i><i class="rl-reg rl-reg--c"></i>' +
        '<div class="rl-top">' +
          '<div class="rl-top-l"><span class="rl-sq"></span><span class="rl-status"><span class="rl-status-a">REQUESTING ACCESS</span><span class="rl-status-b">ACCESS GRANTED</span><span class="rl-status-c">TERMINAL READY</span></span><span class="rl-dim">// 启动序列</span></div>' +
          '<div class="rl-top-r"><span class="rl-live"><i></i>LIVE</span><span class="rl-code">' + code + '</span><span class="rl-clock" id="ds-rl-clock"></span><button type="button" class="rl-close-btn" id="ds-rl-close-btn" aria-label="关闭试播">关闭 ESC</button></div>' +
        '</div>' +
        '<div class="rl-lockup"><div class="rl-lk-1">' + title + '</div><div class="rl-lk-2">SYNTHESIZE INTELLIGENCE</div><div class="rl-lk-3">AGENT <b>OS</b></div></div>' +
        '<div class="rl-rail"><i class="rl-rail-line"></i><i class="rl-rail-sig"></i>' + railHtml + '</div>' +
        '<div class="rl-access">' + accessRingSvg + '<i class="rl-access-dot rl-access-dot--t"></i><i class="rl-access-dot rl-access-dot--b"></i><div class="rl-access-text" id="ds-rl-scramble">REQUESTING ACCESS...</div><div class="rl-access-sub"><i></i>ID CONFIRMED</div></div>' +
        '<div class="rl-center">' +
          '<i class="rl-handoff"></i>' +
          '<div class="rl-emblem"><i class="rl-gl rl-gl--h"></i><i class="rl-gl rl-gl--v1"></i><i class="rl-gl rl-gl--v2"></i>' + emblemSvg + '</div>' +
          '<div class="rl-divider"></div>' +
          '<div class="rl-text">' +
            '<div class="rl-panel"><i></i><i></i><i></i><i></i><span class="rl-panel-id">PANEL-A1</span></div>' +
            '<div class="rl-over"><span class="rl-sq"></span><span>ACCESS LEVEL // ' + escHtml(cfg.identity || 'RHINE LAB') + ' · LV.' + escHtml(cfg.accessLevel || '3') + '</span></div>' +
            '<div class="rl-w rl-w1">WELCOME TO</div>' +
            '<div class="rl-title">' + titleSpans + '</div>' +
            '<div class="rl-w rl-w2">INTERNAL TERMINAL</div>' +
            '<div class="rl-bar"><i class="rl-bar-fill"></i><i class="rl-bar-head"></i></div>' +
            '<div class="rl-sub">' + sub + '<span class="rl-caret"></span></div>' +
            '<div class="rl-tiles">' + tilesHtml + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="rl-specimen">' +
          '<div class="rl-spec-label"><b>LAB-01</b><span>SPECIMEN · CELL CULTURE</span></div><i class="rl-spec-lead"></i>' +
          '<div class="rl-spec-view"><i class="rl-spec-scan"></i></div>' +
          '<div class="rl-spec-data"><span>MAG ×4.0K</span><span>HV 12.0 kV</span><span>WD 8.2 mm</span></div>' +
          '<div class="rl-spec-scale"><i></i>50 µm</div>' +
        '</div>' +
        '<div class="rl-file">' +
          '<i class="rl-file-lead"></i>' +
          '<div class="rl-file-box"><div>FILE NUMBER: <b>' + fileNo + '</b></div><div>CONFIDENTIALITY: <b>INTERNAL</b></div></div>' +
          '<div class="rl-redact"><i style="--w:92%"></i><i style="--w:68%"></i><i class="rl-redact--h" style="--w:80%"></i></div>' +
          '<div class="rl-code-row">' + buildBarcodeSvg(rawCode) + '<span class="rl-code-tx">' + code + '</span></div>' +
        '</div>' +
        '<div class="rl-foot-r">' +
          '<div class="rl-caution"><i></i><span>CAUTION · AUTHORIZED PERSONNEL ONLY</span></div>' +
          '<div class="rl-prog"><div class="rl-prog-head"><span class="rl-prog-label">LOADING</span><span class="rl-pct" id="ds-rl-pct">000</span><span class="rl-pct-unit">%</span></div><div class="rl-prog-bar"><i></i></div><div class="rl-prog-ticks"></div></div>' +
          '<div class="rl-powered">POWERED BY <b>GEMINI</b><i></i></div>' +
        '</div>' +
        '<div class="rl-hint">点击任意处或按 ESC 跳过 · EXIT: ' + exitMode.toUpperCase() + '</div>' +
      '</div>';
    mountTarget.appendChild(root);
    root.classList.add('is-playing');
    var closeBtn2 = root.querySelector('#ds-rl-close-btn');
    if (closeBtn2) closeBtn2.addEventListener('click', function (e) { e.stopPropagation(); leave(true); });
    root.addEventListener('click', function () { leave(false); });

    var clockEl = root.querySelector('#ds-rl-clock');
    function renderClock() {
      if (closed || !clockEl) return;
      var d = new Date();
      clockEl.textContent = d.getFullYear() + '.' + pad(d.getMonth() + 1) + '.' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
      later(renderClock, 1000);
    }
    renderClock();

    var tStart = performance.now();
    var targetTxt = 'PERMISSION AUTHORIZED';
    var glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&/+=';
    var scEl = root.querySelector('#ds-rl-scramble');
    var pEl = root.querySelector('#ds-rl-pct');
    var tileEls = root.querySelectorAll('.rl-tile');
    var granted = false;
    var progStops = [[0, 0], [300, 0.05], [1250, 0.24], [2550, 0.56], [2950, 0.8], [3300, 0.97]];
    var linkStops = [[2550, 0], [2950, 0.55], [3300, 0.97]];
    var easeIO = function (x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
    var along = function (stops, msVal) {
      if (msVal <= stops[0][0]) return stops[0][1];
      for (var s = 1; s < stops.length; s++) {
        if (msVal <= stops[s][0]) return stops[s - 1][1] + (stops[s][1] - stops[s - 1][1]) * easeIO((msVal - stops[s - 1][0]) / (stops[s][0] - stops[s - 1][0]));
      }
      return stops[stops.length - 1][1];
    };

    if (vol > 0) playSynthTone(440, 0.14, vol * 0.2, 'triangle');

    activeSplashFreeze = function () {
      reduced = true;
      leave(true);
    };
    function frame(now) {
      if (closed || leaving || reduced) {
        if (!closed && reduced) leave(true);
        return;
      }
      var elapsed = now - tStart;
      var msVal = elapsed / speed;
      var p = msVal < 3300 ? along(progStops, msVal) : Math.min(0.99, 0.97 + (msVal - 3300) / 60000);
      var q = msVal < 3300 ? along(linkStops, msVal) : p;
      root.style.setProperty('--rl-p', p.toFixed(4));
      root.style.setProperty('--rl-q', q.toFixed(4));
      if (pEl) pEl.textContent = pad(Math.round(p * 100), 3);
      if (msVal >= 600 && scEl) {
        if (!granted && msVal >= 1250) {
          granted = true;
          if (vol > 0) playSynthTone(587.33, 0.22, vol * 0.24, 'sine');
        }
        var revealN = Math.floor(((msVal - 600) / 680) * targetTxt.length);
        var out = '';
        for (var i = 0; i < targetTxt.length; i++) {
          if (targetTxt[i] === ' ' || i < revealN) out += targetTxt[i];
          else out += glyphs[(i * 7 + Math.floor(now / 45)) % glyphs.length];
        }
        scEl.textContent = out;
      }
      var litCount = Math.floor(p * (tileEls.length + 1));
      for (var k = 0; k < tileEls.length; k++) {
        if (k < litCount) tileEls[k].classList.add('is-lit');
      }
      if (elapsed >= Math.max(600, dur - 840)) { leave(false); return; }
      rafId = requestAnimationFrame(frame);
    }
    rafId = requestAnimationFrame(frame);
    return cleanup;
  }

  function teardownAllRhineResources() {
    clearActiveSplash();
    clearActiveResume();
    clearActiveCalibration();
    unbindClickReticle();
    disconnectCanvasReadyMonitors();
    closeAllAudio();
    lastHostCfg = null;
    lastHostOpts = null;
    lastAppliedSig = '';
    lastCalibSig = '';
    hiddenSinceMs = 0;
    var doc = document;
    var html = doc.documentElement;
    if (visBound) {
      doc.removeEventListener('visibilitychange', onHostVisibilityChange);
      visBound = false;
    }
    if (html) {
      html.removeAttribute('data-ds-rhine');
      html.removeAttribute('data-ds-rhine-mode');
      html.removeAttribute('data-ds-rhine-accent');
      html.removeAttribute('data-ds-rhine-base');
      html.removeAttribute('data-ds-rhine-details');
      html.removeAttribute('data-ds-rhine-canvas');
      html.removeAttribute('data-ds-rhine-calibrating');
      if (hasSavedCustomAccent) {
        if (savedCustomAccent) html.style.setProperty('--ds-rl-custom-accent', savedCustomAccent);
        else html.style.removeProperty('--ds-rl-custom-accent');
        savedCustomAccent = null;
        hasSavedCustomAccent = false;
      } else {
        html.style.removeProperty('--ds-rl-custom-accent');
      }
    }
    var oldC = doc.getElementById('ds-rhine-canvas');
    if (oldC) oldC.remove();
    var oldW = doc.getElementById('ds-rhine-watermark');
    if (oldW) oldW.remove();
    var oldS = doc.getElementById(RHINE_STYLE_ID);
    if (oldS) oldS.remove();
  }

  function applyHostTheme(cfg, opts) {
    cfg = cfg || {};
    opts = opts || {};
    var doc = document;
    var html = doc.documentElement;
    if (!cfg.enabled) {
      teardownAllRhineResources();
      return;
    }
    var instantNow = isInstantMotion(cfg, opts);
    if (instantNow) {
      clearActiveCalibration();
      clearActiveResume();
      unbindClickReticle();
      closeAllAudio();
      if (typeof activeSplashFreeze === 'function') {
        try { activeSplashFreeze(); } catch (_) {}
      } else if (activeSplashMode && activeSplashMode !== 'access') {
        clearActiveSplash();
      }
    }
    var dark = opts.isDark !== undefined ? Boolean(opts.isDark) : (html.getAttribute('data-prism-theme') !== 'light');
    var prevCfgSnapshot = lastHostCfg;
    var prevOptsSnapshot = lastHostOpts;
    var prevDark = prevOptsSnapshot && prevOptsSnapshot.isDark !== undefined
      ? Boolean(prevOptsSnapshot.isDark)
      : (html.getAttribute('data-ds-rhine-mode') === 'dark');
    var nextCalibSig = JSON.stringify({
      accent: cfg.accent || 'rhine',
      accentColor: (cfg.accent || 'rhine') === 'custom' ? (cfg.accentColor || '') : '',
      base: cfg.base || 'warm',
      chatBackground: cfg.chatBackground || 'grid',
    });
    var wasMountedRhine = Boolean(lastCalibSig && html.getAttribute('data-ds-rhine') === '1');
    var shouldCalibrate = Boolean(
      wasMountedRhine &&
      nextCalibSig !== lastCalibSig &&
      !instantNow &&
      !doc.hidden &&
      doc.body &&
      opts.mountCanvas !== false &&
      !doc.getElementById('ds-rhine-splash')
    );
    var nextSig = JSON.stringify({
      dark: dark,
      instantMotion: instantNow,
      accent: cfg.accent || 'rhine',
      accentColor: cfg.accentColor || '',
      base: cfg.base || 'warm',
      uiDetails: cfg.uiDetails !== false,
      clickReticle: cfg.clickReticle !== false,
      chatBackground: cfg.chatBackground || 'grid',
      rhineCode: cfg.rhineCode || 'RL-DS/5.0',
      rhineTitle: cfg.rhineTitle || '',
      resumeEffect: cfg.resumeEffect || 'off',
      sound: Boolean(cfg.sound),
      soundVolume: resolveSoundVolume(cfg),
      appName: opts.appName || 'ANTIGRAVITY',
    });

    lastHostCfg = cfg;
    lastHostOpts = opts;
    if (!visBound && opts.bindVisibility !== false) {
      doc.addEventListener('visibilitychange', onHostVisibilityChange);
      visBound = true;
    }
    syncClickReticleBinding(cfg, opts);
    if (EMBEDDED_RHINE_CSS && !doc.getElementById(RHINE_STYLE_ID)) {
      var stEl = doc.createElement('style');
      stEl.id = RHINE_STYLE_ID;
      stEl.textContent = EMBEDDED_RHINE_CSS;
      (doc.head || html).appendChild(stEl);
    }

    var existingCv = doc.getElementById('ds-rhine-canvas');
    var missingDom = Boolean(
      doc.body && opts.mountCanvas !== false && (
        (cfg.chatBackground !== 'off' && (!existingCv || !existingCv.innerHTML)) ||
        (cfg.uiDetails !== false && !doc.getElementById('ds-rhine-watermark'))
      )
    );
    if (nextSig !== lastAppliedSig || missingDom) {
      lastAppliedSig = nextSig;
      lastCalibSig = nextCalibSig;
      if (shouldCalibrate) {
        clearActiveCalibration();
        var oldCvForGhost = doc.getElementById('ds-rhine-canvas');
        var ghostEl = doc.createElement('div');
        ghostEl.className = 'ds-rhine-canvas ds-rhine-calib-ghost ' + (prevDark ? 'is-dark' : 'is-light');
        ghostEl.setAttribute('aria-hidden', 'true');
        ghostEl.style.setProperty('--ds-rl-accent', resolveAccent(prevCfgSnapshot || cfg, prevDark));
        ghostEl.innerHTML = (oldCvForGhost && oldCvForGhost.innerHTML)
          ? oldCvForGhost.innerHTML
          : '<i class="rc-top-line"></i><i class="rc-halo"></i>';
        if (typeof doc.body.insertBefore === 'function' && doc.body.firstChild) {
          doc.body.insertBefore(ghostEl, doc.body.firstChild);
        } else {
          doc.body.appendChild(ghostEl);
        }
        activeCalibGhost = ghostEl;
        html.setAttribute('data-ds-rhine-calibrating', '1');
      }
      html.setAttribute('data-ds-rhine', '1');
      html.setAttribute('data-ds-rhine-mode', dark ? 'dark' : 'light');
      html.setAttribute('data-ds-rhine-accent', cfg.accent || 'rhine');
      html.setAttribute('data-ds-rhine-base', cfg.base || 'warm');
      html.setAttribute('data-ds-rhine-details', cfg.uiDetails !== false ? '1' : '0');
      if (cfg.accent === 'custom' && cfg.accentColor) {
        if (!hasSavedCustomAccent) {
          savedCustomAccent = html.style.getPropertyValue('--ds-rl-custom-accent') || '';
          hasSavedCustomAccent = true;
        }
        html.style.setProperty('--ds-rl-custom-accent', cfg.accentColor);
      } else if (hasSavedCustomAccent) {
        if (savedCustomAccent) html.style.setProperty('--ds-rl-custom-accent', savedCustomAccent);
        else html.style.removeProperty('--ds-rl-custom-accent');
        savedCustomAccent = null;
        hasSavedCustomAccent = false;
      } else {
        html.style.removeProperty('--ds-rl-custom-accent');
      }
      if (doc.body && opts.mountCanvas !== false) {
        var cv = doc.getElementById('ds-rhine-canvas');
        if (cfg.chatBackground === 'off') {
          disconnectCanvasReadyMonitors();
          html.removeAttribute('data-ds-rhine-canvas');
          if (cv) cv.remove();
        } else {
          html.setAttribute('data-ds-rhine-canvas', '1');
          if (!cv) {
            cv = doc.createElement('div');
            cv.id = 'ds-rhine-canvas';
            cv.setAttribute('aria-hidden', 'true');
            if (typeof doc.body.insertBefore === 'function' && doc.body.firstChild) {
              doc.body.insertBefore(cv, doc.body.firstChild);
            } else {
              doc.body.appendChild(cv);
            }
          }
          cv.className = 'ds-rhine-canvas ' + (dark ? 'is-dark' : 'is-light') + (shouldCalibrate ? ' is-calibrating' : '');
          cv.style.setProperty('--ds-rl-accent', resolveAccent(cfg, dark));
          cv.innerHTML = buildCanvasInnerHtml(cfg, opts.appName || 'ANTIGRAVITY');
          bindCanvasReadyMonitors(cv);
        }
        if (shouldCalibrate) {
          activeCalibTimer = setTimeout(clearActiveCalibration, 225);
        }
        if (cfg.uiDetails !== false) {
          var wm = doc.getElementById('ds-rhine-watermark');
          if (!wm) {
            wm = doc.createElement('div');
            wm.id = 'ds-rhine-watermark';
            wm.setAttribute('aria-hidden', 'true');
            if (typeof doc.body.insertBefore === 'function' && doc.body.firstChild) {
              doc.body.insertBefore(wm, doc.body.firstChild);
            } else {
              doc.body.appendChild(wm);
            }
          }
          wm.innerHTML = '<i></i><span>' + escHtml(cfg.rhineCode || 'RL-DS/5.0') + ' · TERMINAL READY</span>';
        } else {
          var oldWm = doc.getElementById('ds-rhine-watermark');
          if (oldWm) oldWm.remove();
        }
      } else {
        disconnectCanvasReadyMonitors();
        html.removeAttribute('data-ds-rhine-canvas');
      }
    } else if (existingCv && cfg.chatBackground !== 'off') {
      bindCanvasReadyMonitors(existingCv);
    }

    if (doc.body && opts.mountCanvas !== false && cfg.splashEnabled && opts.allowBootSplash !== false && !window.__PRISM_RHINE_SPLASH_PLAYED__) {
      window.__PRISM_RHINE_SPLASH_PLAYED__ = true;
      playSplash(cfg.splashStyle || 'rhine', cfg, opts);
    }
  }

  window.__PRISM_RHINE_RUNTIME__ = {
    version: RUNTIME_VERSION,
    applyHostTheme: applyHostTheme,
    renderPreviewStageOverlay: renderPreviewStageOverlay,
    spawnClickReticle: spawnClickReticle,
    playSplash: playSplash,
    playResume: playResume,
    getDebugState: function () {
      return {
        visBound: visBound,
        reticleBound: reticleBound,
        activeReticleCount: activeReticleEls.length,
        canvasResizeObserved: Boolean(canvasResizeObserver),
        lastCanvasHadSize: lastCanvasHadSize,
      };
    },
    closeActivePreview: function () {
      clearActiveSplash();
      clearActiveResume();
      clearAllClickReticles();
    },
    destroy: teardownAllRhineResources
  };
})();