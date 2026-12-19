/**
 * DreamSkin Prism — Codex 风格活动视图（融合 antigravity-codex-theme 65-activity-view.js 真源码）
 * 保留既有导出接口（__dsActivityView / createActivityView / applyDragReorder）与 Ctrl+Alt+U 切换及完整 destroy() 清理
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.__dsActivityView = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const ACTIVITY_VIEW_CSS = "/* ============================================================================\n * core/styles/38-activity-view.css — Codex Activity View (Sidebar Overlay & Controls)\n * Supports both codex-pure-white (light) and codex-dark (dark) seamlessly.\n * ============================================================================ */\n\nhtml[data-ag-activity-open=\"true\"] [data-testid=\"conversation-list-sidebar\"] {\n  visibility: hidden !important;\n  pointer-events: none !important;\n}\n\n/* Top header Activity View toggle button (placed left of Search button) */\n#ag-activity-toggle-btn {\n  position: relative;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 28px;\n  height: 28px;\n  padding: 0;\n  border: 0;\n  border-radius: 9999px;\n  background: transparent;\n  color: var(--ag-sidebar-header-fg, var(--secondary-foreground, #404040));\n  cursor: pointer;\n  flex-shrink: 0;\n  outline: none;\n  -webkit-app-region: no-drag;\n  app-region: no-drag;\n  transition: background-color 140ms ease, color 140ms ease;\n}\n\n#ag-activity-toggle-btn:hover {\n  background-color: var(--secondary, rgba(0, 0, 0, 0.06));\n  color: var(--foreground, #0D0D0D);\n}\n\n#ag-activity-toggle-btn:focus-visible {\n  box-shadow: 0 0 0 2px rgba(43, 127, 255, 0.45);\n}\n\n#ag-activity-toggle-btn[data-active=\"true\"] {\n  background-color: rgba(43, 127, 255, 0.14);\n  color: #2B7FFF !important;\n}\n\n#ag-activity-toggle-btn[data-active=\"true\"]:hover {\n  background-color: rgba(43, 127, 255, 0.22);\n  color: #1D6FEF !important;\n}\n\n:is(html[data-ag-theme-mode=\"dark\"], body.dark, body.theme-dark) #ag-activity-toggle-btn {\n  color: #B8B8B8 !important;\n}\n\n:is(html[data-ag-theme-mode=\"dark\"], body.dark, body.theme-dark) #ag-activity-toggle-btn:hover {\n  background-color: rgba(255, 255, 255, 0.09);\n  color: #FFFFFF !important;\n}\n\n:is(html[data-ag-theme-mode=\"dark\"], body.dark, body.theme-dark) #ag-activity-toggle-btn[data-active=\"true\"] {\n  background-color: rgba(43, 127, 255, 0.30);\n  color: #60A5FA !important;\n}\n\n:is(html[data-ag-theme-mode=\"dark\"], body.dark, body.theme-dark) #ag-activity-toggle-btn[data-active=\"true\"]:hover {\n  background-color: rgba(43, 127, 255, 0.40);\n  color: #82B9FF !important;\n}\n\n#ag-activity-toggle-btn .ag-av-toggle-dot {\n  position: absolute;\n  top: 4px;\n  right: 4px;\n  width: 6px;\n  height: 6px;\n  border-radius: 9999px;\n  background-color: #2B7FFF;\n  box-shadow: 0 0 0 1.5px var(--sidebar, #F9F9F9);\n  pointer-events: none;\n}\n\n:is(html[data-ag-theme-mode=\"dark\"], body.dark, body.theme-dark) #ag-activity-toggle-btn .ag-av-toggle-dot {\n  background-color: #5EA3FF;\n  box-shadow: 0 0 0 1.5px var(--sidebar, #232323);\n}\n\n/* Floating Codex-style tooltip with shortcut keycap */\n#ag-activity-tooltip {\n  position: fixed;\n  z-index: 99998;\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  padding: 6px 10px;\n  border-radius: 10px;\n  background-color: #1F1F1F;\n  border: 1px solid rgba(255, 255, 255, 0.12);\n  color: #F3F3F3;\n  font-size: 12px;\n  line-height: 16px;\n  font-weight: 500;\n  white-space: nowrap;\n  pointer-events: none;\n  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.32), 0 2px 6px rgba(0, 0, 0, 0.20);\n  opacity: 0;\n  transform: translateY(-2px);\n  transition: opacity 110ms ease, transform 110ms ease;\n}\n\n#ag-activity-tooltip[data-open=\"true\"] {\n  opacity: 1;\n  transform: translateY(0);\n}\n\nhtml:not([data-ag-theme-mode=\"dark\"]):not(:has(> body.dark)):not(:has(> body.theme-dark)) #ag-activity-tooltip {\n  background-color: #181818;\n  border-color: rgba(0, 0, 0, 0.12);\n  color: #FFFFFF;\n}\n\n#ag-activity-tooltip .ag-av-kbd {\n  display: inline-flex;\n  align-items: center;\n  padding: 1px 6px;\n  border-radius: 9999px;\n  background-color: rgba(255, 255, 255, 0.14);\n  color: #E5E5E5;\n  font-size: 11px;\n  line-height: 15px;\n  font-weight: 500;\n  letter-spacing: 0.02em;\n}\n\n/* Main Activity View sidebar overlay container */\n#ag-activity-view {\n  position: absolute;\n  inset: 0;\n  z-index: 20;\n  display: none;\n  flex-direction: column;\n  overflow-y: auto;\n  overscroll-behavior: contain;\n  padding: 6px 8px 16px;\n  background-color: var(--sidebar, #F9F9F9);\n  color: var(--ag-sidebar-fg, var(--foreground, #171717));\n  outline: none;\n}\n\nhtml[data-ag-activity-open=\"true\"] #ag-activity-view {\n  display: flex;\n}\n\n:is(html[data-ag-theme-mode=\"dark\"], body.dark, body.theme-dark) #ag-activity-view {\n  background-color: var(--sidebar, #232323);\n  color: var(--ag-sidebar-fg, #DEDEDE);\n}\n\n#ag-activity-view .ag-av-list {\n  display: flex;\n  flex-direction: column;\n  min-width: 0;\n}\n\n#ag-activity-view .ag-av-section {\n  display: flex;\n  flex-direction: column;\n  min-width: 0;\n}\n\n#ag-activity-view .ag-av-section + .ag-av-section {\n  margin-top: 14px;\n}\n\n/* Section header row (Priority / Pinned / Today / Yesterday / Weekday) */\n#ag-activity-view .ag-av-section-hdr {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  min-height: 28px;\n  padding: 4px 6px 5px 10px;\n  user-select: none;\n}\n\n#ag-activity-view .ag-av-section-title {\n  font-size: 12px;\n  line-height: 16px;\n  font-weight: 500;\n  color: var(--ag-sidebar-muted-fg, var(--muted-foreground, #676767));\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n:is(html[data-ag-theme-mode=\"dark\"], body.dark, body.theme-dark) #ag-activity-view .ag-av-section-title {\n  color: #9A9A9A;\n}\n\n#ag-activity-view .ag-av-hdr-actions {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  flex-shrink: 0;\n}\n\n#ag-activity-view .ag-av-icon-btn {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 24px;\n  height: 24px;\n  padding: 0;\n  border: 0;\n  border-radius: 6px;\n  background: transparent;\n  color: var(--ag-sidebar-muted-fg, #676767) !important;\n  cursor: pointer;\n  transition: background-color 120ms ease, color 120ms ease;\n}\n\n#ag-activity-view .ag-av-icon-btn:hover,\n#ag-activity-view .ag-av-icon-btn[aria-expanded=\"true\"] {\n  background-color: var(--sidebar-muted, rgba(0, 0, 0, 0.06));\n  color: var(--ag-sidebar-selected-fg, #0D0D0D) !important;\n}\n\n:is(html[data-ag-theme-mode=\"dark\"], body.dark, body.theme-dark) #ag-activity-view .ag-av-icon-btn {\n  color: #9A9A9A !important;\n}\n\n:is(html[data-ag-theme-mode=\"dark\"], body.dark, body.theme-dark) #ag-activity-view .ag-av-icon-btn:hover,\n:is(html[data-ag-theme-mode=\"dark\"], body.dark, body.theme-dark) #ag-activity-view .ag-av-icon-btn[aria-expanded=\"true\"] {\n  background-color: rgba(255, 255, 255, 0.08);\n  color: #FFFFFF !important;\n}\n\n#ag-activity-view .ag-av-icon-btn[data-active=\"true\"] {\n  color: #2B7FFF !important;\n  background-color: rgba(43, 127, 255, 0.12);\n}\n\n:is(html[data-ag-theme-mode=\"dark\"], body.dark, body.theme-dark) #ag-activity-view .ag-av-icon-btn[data-active=\"true\"] {\n  color: #60A5FA !important;\n  background-color: rgba(43, 127, 255, 0.22);\n}\n\n/* Conversation card */\n#ag-activity-view .ag-av-card {\n  position: relative;\n  display: flex;\n  flex-direction: column;\n  gap: 3px;\n  width: 100%;\n  padding: 8px 10px;\n  margin-bottom: 2px;\n  border: 0;\n  border-radius: 10px;\n  background-color: transparent;\n  text-align: left;\n  cursor: pointer;\n  user-select: none;\n  outline: none;\n  transition: background-color 110ms ease;\n}\n\n#ag-activity-view .ag-av-card:hover {\n  background-color: var(--sidebar-muted, #F1F1F1);\n}\n\n:is(html[data-ag-theme-mode=\"dark\"], body.dark, body.theme-dark) #ag-activity-view .ag-av-card:hover {\n  background-color: rgba(255, 255, 255, 0.055);\n}\n\n#ag-activity-view .ag-av-card[data-selected=\"true\"] {\n  background-color: #EFEFEF;\n}\n\n:is(html[data-ag-theme-mode=\"dark\"], body.dark, body.theme-dark) #ag-activity-view .ag-av-card[data-selected=\"true\"] {\n  background-color: #353535;\n}\n\n#ag-activity-view .ag-av-card:focus-visible {\n  box-shadow: inset 0 0 0 1.5px rgba(43, 127, 255, 0.55);\n}\n\n/* Card top line: status dot + title + right workspace name (or hover quick action) */\n#ag-activity-view .ag-av-card-top {\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  min-width: 0;\n  min-height: 20px;\n}\n\n#ag-activity-view .ag-av-dot {\n  width: 7px;\n  height: 7px;\n  border-radius: 9999px;\n  flex-shrink: 0;\n  background-color: #2B7FFF;\n}\n\n#ag-activity-view .ag-av-dot[data-state=\"unread\"] {\n  background-color: #2B7FFF;\n}\n\n:is(html[data-ag-theme-mode=\"dark\"], body.dark, body.theme-dark) #ag-activity-view .ag-av-dot[data-state=\"unread\"] {\n  background-color: #5EA3FF;\n}\n\n#ag-activity-view .ag-av-dot[data-state=\"waiting\"] {\n  background-color: #F59E0B;\n}\n\n#ag-activity-view .ag-av-dot[data-state=\"error\"] {\n  background-color: #EF4444;\n}\n\n/* Active / running indicators: neutral gray spinner or terminal icon (never a blue dot) */\n#ag-activity-view .ag-av-indicator {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 14px;\n  height: 14px;\n  flex-shrink: 0;\n  color: var(--ag-sidebar-muted-fg, #676767);\n}\n\n:is(html[data-ag-theme-mode=\"dark\"], body.dark, body.theme-dark) #ag-activity-view .ag-av-indicator {\n  color: #9A9A9A;\n}\n\n#ag-activity-view .ag-av-indicator-working svg {\n  animation: ag-av-spin 1s linear infinite;\n}\n\n#ag-activity-view .ag-av-indicator-task .ag-av-task-caret {\n  animation: ag-av-caret 2.4s ease-in-out infinite;\n}\n\n@keyframes ag-av-spin {\n  from {\n    transform: rotate(0deg);\n  }\n  to {\n    transform: rotate(360deg);\n  }\n}\n\n@keyframes ag-av-caret {\n  0%, 100% {\n    opacity: 1;\n  }\n  50% {\n    opacity: 0.22;\n  }\n}\n\n#ag-activity-view .ag-av-title {\n  flex: 1 1 auto;\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  font-size: 13px;\n  line-height: 19px;\n  font-weight: 500 !important;\n  color: var(--ag-sidebar-row-fg, #262626) !important;\n}\n\n:is(html[data-ag-theme-mode=\"dark\"], body.dark, body.theme-dark) #ag-activity-view .ag-av-title {\n  color: #E2E2E2 !important;\n}\n\n#ag-activity-view .ag-av-card[data-selected=\"true\"] .ag-av-title,\n#ag-activity-view .ag-av-card[data-unread=\"true\"] .ag-av-title {\n  color: var(--ag-sidebar-selected-fg, #0D0D0D) !important;\n  font-weight: 550 !important;\n}\n\n:is(html[data-ag-theme-mode=\"dark\"], body.dark, body.theme-dark) #ag-activity-view .ag-av-card[data-selected=\"true\"] .ag-av-title,\n:is(html[data-ag-theme-mode=\"dark\"], body.dark, body.theme-dark) #ag-activity-view .ag-av-card[data-unread=\"true\"] .ag-av-title {\n  color: #FFFFFF !important;\n}\n\n#ag-activity-view .ag-av-workspace {\n  flex: 0 0 auto;\n  max-width: min(124px, 40%);\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  font-size: 12px;\n  line-height: 18px;\n  font-weight: 400;\n  color: var(--ag-sidebar-muted-fg, #676767);\n}\n\n:is(html[data-ag-theme-mode=\"dark\"], body.dark, body.theme-dark) #ag-activity-view .ag-av-workspace {\n  color: #8E8E8E;\n}\n\n#ag-activity-view .ag-av-card-actions {\n  display: none;\n  align-items: center;\n  gap: 2px;\n  flex-shrink: 0;\n}\n\n#ag-activity-view .ag-av-card:has(.ag-av-card-actions):hover .ag-av-workspace,\n#ag-activity-view .ag-av-card:has(.ag-av-card-actions):focus-within .ag-av-workspace {\n  display: none;\n}\n\n#ag-activity-view .ag-av-card:hover .ag-av-card-actions,\n#ag-activity-view .ag-av-card:focus-within .ag-av-card-actions {\n  display: inline-flex;\n}\n\n#ag-activity-view .ag-av-card-action-btn {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 20px;\n  height: 20px;\n  padding: 0;\n  border: 0;\n  border-radius: 5px;\n  background: transparent;\n  color: var(--ag-sidebar-muted-fg, #676767);\n  cursor: pointer;\n}\n\n#ag-activity-view .ag-av-card-action-btn:hover {\n  background-color: rgba(0, 0, 0, 0.08);\n  color: #0D0D0D;\n}\n\n:is(html[data-ag-theme-mode=\"dark\"], body.dark, body.theme-dark) #ag-activity-view .ag-av-card-action-btn {\n  color: #A0A0A0;\n}\n\n:is(html[data-ag-theme-mode=\"dark\"], body.dark, body.theme-dark) #ag-activity-view .ag-av-card-action-btn:hover {\n  background-color: rgba(255, 255, 255, 0.12);\n  color: #FFFFFF;\n}\n\n/* Card secondary content: 2-line preview or folder fallback (min-height 32px preserves rhythm) */\n#ag-activity-view .ag-av-secondary {\n  min-height: 32px;\n  width: 100%;\n  font-size: 12px;\n  line-height: 16px;\n  color: var(--ag-sidebar-muted-fg, #676767);\n  user-select: none;\n}\n\n:is(html[data-ag-theme-mode=\"dark\"], body.dark, body.theme-dark) #ag-activity-view .ag-av-secondary {\n  color: #969696;\n}\n\n#ag-activity-view .ag-av-preview {\n  display: -webkit-box;\n  -webkit-line-clamp: 2;\n  -webkit-box-orient: vertical;\n  overflow: hidden;\n  word-break: break-word;\n}\n\n#ag-activity-view .ag-av-fallback {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  max-width: 100%;\n  padding-top: 1px;\n  overflow: hidden;\n}\n\n#ag-activity-view .ag-av-fallback svg {\n  flex-shrink: 0;\n  opacity: 0.78;\n}\n\n#ag-activity-view .ag-av-fallback-label {\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n/* Empty state & Show more button */\n#ag-activity-view .ag-av-empty {\n  padding: 6px 10px 8px;\n  font-size: 13px;\n  line-height: 18px;\n  color: var(--ag-sidebar-muted-fg, #676767);\n  opacity: 0.62;\n  user-select: none;\n}\n\n:is(html[data-ag-theme-mode=\"dark\"], body.dark, body.theme-dark) #ag-activity-view .ag-av-empty {\n  color: #8E8E8E;\n}\n\n#ag-activity-view .ag-av-more-btn {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  width: 100%;\n  margin-top: 8px;\n  padding: 6px 10px;\n  border: 0;\n  border-radius: 8px;\n  background: transparent;\n  color: var(--ag-sidebar-muted-fg, #676767);\n  font-size: 12px;\n  line-height: 16px;\n  font-weight: 500;\n  cursor: pointer;\n  transition: background-color 120ms ease, color 120ms ease;\n}\n\n#ag-activity-view .ag-av-more-btn:hover {\n  background-color: var(--sidebar-muted, rgba(0, 0, 0, 0.05));\n  color: var(--ag-sidebar-selected-fg, #0D0D0D);\n}\n\n:is(html[data-ag-theme-mode=\"dark\"], body.dark, body.theme-dark) #ag-activity-view .ag-av-more-btn {\n  color: #9A9A9A;\n}\n\n:is(html[data-ag-theme-mode=\"dark\"], body.dark, body.theme-dark) #ag-activity-view .ag-av-more-btn:hover {\n  background-color: rgba(255, 255, 255, 0.07);\n  color: #FFFFFF;\n}\n\n/* Activity view options popover menu (sliders icon) */\n#ag-activity-options-menu {\n  position: fixed;\n  z-index: 99999;\n  min-width: 212px;\n  padding: 6px;\n  border-radius: 12px;\n  background-color: #FFFFFF;\n  border: 1px solid rgba(0, 0, 0, 0.09);\n  color: #171717;\n  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.14), 0 2px 8px rgba(0, 0, 0, 0.06);\n  user-select: none;\n}\n\n:is(html[data-ag-theme-mode=\"dark\"], body.dark, body.theme-dark) #ag-activity-options-menu {\n  background-color: #2B2B2B;\n  border-color: rgba(255, 255, 255, 0.11);\n  color: #ECECEC;\n  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.45), 0 2px 8px rgba(0, 0, 0, 0.28);\n}\n\n#ag-activity-options-menu[hidden] {\n  display: none !important;\n}\n\n#ag-activity-options-menu .ag-av-menu-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 4px 8px 4px 10px;\n  font-size: 11px;\n  line-height: 16px;\n  font-weight: 500;\n  color: #707070;\n}\n\n#ag-activity-options-menu .ag-av-menu-head > span {\n  font-size: 11px !important;\n  font-weight: 500 !important;\n  color: #707070 !important;\n}\n\n:is(html[data-ag-theme-mode=\"dark\"], body.dark, body.theme-dark) #ag-activity-options-menu .ag-av-menu-head,\n:is(html[data-ag-theme-mode=\"dark\"], body.dark, body.theme-dark) #ag-activity-options-menu .ag-av-menu-head > span {\n  color: #9A9A9A !important;\n}\n\n#ag-activity-options-menu .ag-av-menu-reset {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 22px;\n  height: 22px;\n  padding: 0;\n  border: 0;\n  border-radius: 6px;\n  background: transparent;\n  color: inherit;\n  cursor: pointer;\n}\n\n#ag-activity-options-menu .ag-av-menu-reset:hover {\n  background-color: rgba(0, 0, 0, 0.06);\n  color: #0D0D0D;\n}\n\n:is(html[data-ag-theme-mode=\"dark\"], body.dark, body.theme-dark) #ag-activity-options-menu .ag-av-menu-reset:hover {\n  background-color: rgba(255, 255, 255, 0.09);\n  color: #FFFFFF;\n}\n\n#ag-activity-options-menu .ag-av-menu-item {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n  width: 100%;\n  padding: 7px 10px;\n  border: 0;\n  border-radius: 8px;\n  background: transparent;\n  color: inherit;\n  font-size: 13px;\n  line-height: 18px;\n  text-align: left;\n  cursor: pointer;\n  transition: background-color 100ms ease;\n}\n\n#ag-activity-options-menu .ag-av-menu-item:hover:not(:disabled) {\n  background-color: rgba(0, 0, 0, 0.055);\n}\n\n:is(html[data-ag-theme-mode=\"dark\"], body.dark, body.theme-dark) #ag-activity-options-menu .ag-av-menu-item:hover:not(:disabled) {\n  background-color: rgba(255, 255, 255, 0.08);\n}\n\n#ag-activity-options-menu .ag-av-menu-item:disabled {\n  opacity: 0.42;\n  cursor: default;\n}\n\n#ag-activity-options-menu .ag-av-menu-check {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 15px;\n  height: 15px;\n  flex-shrink: 0;\n  color: #2B7FFF !important;\n}\n\n:is(html[data-ag-theme-mode=\"dark\"], body.dark, body.theme-dark) #ag-activity-options-menu .ag-av-menu-check {\n  color: #60A5FA !important;\n}\n\n#ag-activity-options-menu .ag-av-menu-sep {\n  height: 1px;\n  margin: 5px 6px;\n  background-color: rgba(0, 0, 0, 0.08);\n}\n\n:is(html[data-ag-theme-mode=\"dark\"], body.dark, body.theme-dark) #ag-activity-options-menu .ag-av-menu-sep {\n  background-color: rgba(255, 255, 255, 0.09);\n}\n\n/* Intra-section drag-and-drop reordering */\n#ag-activity-view .ag-av-card[data-dragging=\"true\"] {\n  opacity: 0.42 !important;\n  cursor: grabbing !important;\n}\n\n#ag-activity-view[data-dragging=\"true\"] .ag-av-card:hover .ag-av-card-actions,\n#ag-activity-view[data-dragging=\"true\"] .ag-av-card:focus-within .ag-av-card-actions {\n  display: none !important;\n}\n\n#ag-activity-view[data-dragging=\"true\"] .ag-av-card:hover .ag-av-workspace,\n#ag-activity-view[data-dragging=\"true\"] .ag-av-card:focus-within .ag-av-workspace {\n  display: inline !important;\n}\n\n#ag-activity-view .ag-av-card[data-drop-pos=\"before\"]::before,\n#ag-activity-view .ag-av-card[data-drop-pos=\"after\"]::after {\n  content: '';\n  position: absolute;\n  left: 8px;\n  right: 8px;\n  height: 2px;\n  border-radius: 9999px;\n  background-color: #2B7FFF;\n  pointer-events: none;\n  z-index: 2;\n}\n\n:is(html[data-ag-theme-mode=\"dark\"], body.dark, body.theme-dark) #ag-activity-view .ag-av-card[data-drop-pos=\"before\"]::before,\n:is(html[data-ag-theme-mode=\"dark\"], body.dark, body.theme-dark) #ag-activity-view .ag-av-card[data-drop-pos=\"after\"]::after {\n  background-color: #58A6FF;\n}\n\n#ag-activity-view .ag-av-card[data-drop-pos=\"before\"]::before {\n  top: -1px;\n}\n\n#ag-activity-view .ag-av-card[data-drop-pos=\"after\"]::after {\n  bottom: -1px;\n}\n\n/* Inline rename input inside Activity View card (keeps Activity View open during Rename) */\n#ag-activity-view .ag-av-card[data-renaming=\"true\"] .ag-av-workspace,\n#ag-activity-view .ag-av-card[data-renaming=\"true\"] .ag-av-card-actions {\n  display: none !important;\n}\n\n#ag-activity-view .ag-av-rename-input {\n  flex: 1 1 auto;\n  min-width: 0;\n  width: 100%;\n  height: 22px;\n  padding: 1px 6px;\n  border: 1px solid #2B7FFF !important;\n  border-radius: 5px;\n  background-color: #FFFFFF !important;\n  color: #0D0D0D !important;\n  font-size: 13px;\n  line-height: 18px;\n  font-weight: 500;\n  outline: none;\n  box-shadow: 0 0 0 2px rgba(43, 127, 255, 0.22);\n}\n\n:is(html[data-ag-theme-mode=\"dark\"], body.dark, body.theme-dark) #ag-activity-view .ag-av-rename-input {\n  border-color: #58A6FF !important;\n  background-color: #1F1F1F !important;\n  color: #FFFFFF !important;\n  box-shadow: 0 0 0 2px rgba(88, 166, 255, 0.24);\n}\n";

  // ---- Imported true source from antigravity-codex-theme 65-activity-view.js ----
/**
 * Part 65: Codex-Style Activity View (Sidebar Overlay, Priority/Recent Grouping & Opt+Cmd+U Shortcut)
 * Pure helpers (normalizeActivityPrefs, isDefaultActivityPrefs, parseActivityTimestampMs,
 * isToggleActivityShortcut, extractActivityWorkspaceLabel, classifyConversationAttention,
 * sortActivityPriorityItems, groupActivitySections, formatActivityDayLabel)
 * have zero DOM dependencies so unit tests can evaluate this file directly.
 */
  const AG_ACTIVITY_ATTENTION_RANK = Object.freeze({
    waiting: 0,
    input: 0,
    approval: 0,
    error: 0,
    unread: 1,
    active: 2,
    idle: 3
  });

  const AG_ACTIVITY_DEFAULT_PREFS = Object.freeze({
    showPriority: true,
    showPinned: false,
    showScheduled: false,
    unreadOnly: false
  });

  function normalizeActivityPrefs(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    return {
      showPriority: src.showPriority !== false,
      showPinned: Boolean(src.showPinned),
      showScheduled: Boolean(src.showScheduled),
      unreadOnly: Boolean(src.unreadOnly)
    };
  }

  function isDefaultActivityPrefs(prefs) {
    const p = normalizeActivityPrefs(prefs);
    return (
      p.showPriority === AG_ACTIVITY_DEFAULT_PREFS.showPriority &&
      p.showPinned === AG_ACTIVITY_DEFAULT_PREFS.showPinned &&
      p.showScheduled === AG_ACTIVITY_DEFAULT_PREFS.showScheduled &&
      p.unreadOnly === AG_ACTIVITY_DEFAULT_PREFS.unreadOnly
    );
  }

  function parseActivityTimestampMs(raw) {
    if (raw === null || raw === undefined) return 0;
    if (typeof raw === 'number') {
      if (!Number.isFinite(raw) || raw <= 0) return 0;
      return raw < 1e12 ? Math.round(raw * 1000) : Math.round(raw);
    }
    if (typeof raw === 'bigint') {
      const n = Number(raw);
      if (!Number.isFinite(n) || n <= 0) return 0;
      return n < 1e12 ? Math.round(n * 1000) : Math.round(n);
    }
    if (typeof raw === 'string') {
      const trimmed = raw.trim();
      if (!trimmed) return 0;
      const num = Number(trimmed);
      if (Number.isFinite(num) && num > 0) {
        return num < 1e12 ? Math.round(num * 1000) : Math.round(num);
      }
      const parsed = Date.parse(trimmed);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
    }
    if (typeof raw === 'object') {
      const sec = Number(raw.seconds);
      if (!Number.isFinite(sec) || sec <= 0) return 0;
      const nanos = Number(raw.nanos || 0);
      return Math.round(sec * 1000 + (Number.isFinite(nanos) ? nanos / 1e6 : 0));
    }
    return 0;
  }

  function isToggleActivityShortcut(ev, platform) {
    if (!ev || typeof ev !== 'object') return false;
    const isMac = String(platform || '').toLowerCase().includes('mac') || String(platform || '').toLowerCase() === 'darwin';
    const modsOk = isMac
      ? Boolean(ev.metaKey && ev.altKey && !ev.ctrlKey && !ev.shiftKey)
      : Boolean(ev.ctrlKey && ev.altKey && !ev.metaKey && !ev.shiftKey);
    if (!modsOk) return false;
    // Check ev.code === 'KeyU' first because macOS Option+U emits dead key '¨' in ev.key
    if (ev.code === 'KeyU') return true;
    const k = String(ev.key || '').toLowerCase();
    return k === 'u' || k === '¨';
  }

  function extractWorkspaceBasename(rawUri) {
    let s = String(rawUri || '').trim();
    if (!s) return '';
    try {
      if (/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(s)) {
        const u = new URL(s);
        s = decodeURIComponent(u.pathname || '');
      }
    } catch {}
    s = s.replace(/[\\/]+$/, '');
    if (!s) return '';
    const parts = s.split(/[\\/]/).filter(Boolean);
    return parts.length > 0 ? parts[parts.length - 1] : '';
  }

  function extractActivityWorkspaceLabel(summary, projectNameMap, isZh) {
    if (!summary || typeof summary !== 'object') return '';
    const candidates = [];
    const pushWsList = (arr) => {
      if (!Array.isArray(arr)) return;
      for (let i = 0; i < arr.length; i++) {
        const entry = arr[i];
        if (!entry) continue;
        if (typeof entry === 'string') {
          candidates.push(entry);
        } else if (typeof entry === 'object') {
          if (entry.name) candidates.push(String(entry.name));
          if (entry.workspaceFolderAbsoluteUri) candidates.push(String(entry.workspaceFolderAbsoluteUri));
          if (entry.uri) candidates.push(String(entry.uri));
          if (entry.path) candidates.push(String(entry.path));
        }
      }
    };
    pushWsList(summary.workspaces);
    if (summary.trajectoryMetadata) {
      pushWsList(summary.trajectoryMetadata.workspaces);
      pushWsList(summary.trajectoryMetadata.workspaceUris);
    }
    for (let i = 0; i < candidates.length; i++) {
      const base = extractWorkspaceBasename(candidates[i]) || String(candidates[i]).trim();
      if (base) return base;
    }
    const projectId = String(summary.trajectoryMetadata?.projectId || '').trim();
    if (projectId) {
      if (projectId === 'outside-of-project') {
        return isZh ? '项目外' : 'Outside of Project';
      }
      if (projectNameMap && typeof projectNameMap === 'object' && projectNameMap[projectId]) {
        return String(projectNameMap[projectId]).trim();
      }
      if (projectId === 'default-cli-project') {
        return isZh ? 'CLI 项目' : 'CLI Project';
      }
      if (!/^[0-9a-f-]{36}$/i.test(projectId)) {
        return projectId;
      }
    }
    return '';
  }

  function classifyConversationAttention(item) {
    if (!item || typeof item !== 'object') return 'idle';
    if (item.hasWaiting || Number(item.waitingCount || 0) > 0 || Number(item.openCardCount || 0) > 0) {
      return 'waiting';
    }
    if (item.hasError || item.interrupted) {
      return 'error';
    }
    // Active/working sessions take precedence over unread so running or background-task chats never display the blue completed/unread dot.
    if (item.isActive) {
      return 'active';
    }
    if (item.isUnread) {
      return 'unread';
    }
    return 'idle';
  }

  function sortActivityPriorityItems(items) {
    if (!Array.isArray(items)) return [];
    return items.slice().sort((a, b) => {
      const ra = Object.prototype.hasOwnProperty.call(AG_ACTIVITY_ATTENTION_RANK, a.attentionState)
        ? AG_ACTIVITY_ATTENTION_RANK[a.attentionState]
        : 3;
      const rb = Object.prototype.hasOwnProperty.call(AG_ACTIVITY_ATTENTION_RANK, b.attentionState)
        ? AG_ACTIVITY_ATTENTION_RANK[b.attentionState]
        : 3;
      if (ra !== rb) return ra - rb;
      return (Number(b.recencyMs) || 0) - (Number(a.recencyMs) || 0);
    });
  }

  function startOfLocalDayMs(ms) {
    const d = new Date(ms);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }

  function formatActivityDayLabel(dayStartMs, relativeDay, isZh) {
    if (relativeDay === 'today') return isZh ? '今天' : 'Today';
    if (relativeDay === 'yesterday') return isZh ? '昨天' : 'Yesterday';
    if (relativeDay === 'earlier') return isZh ? '更早' : 'Earlier';
    try {
      const locale = isZh ? 'zh-CN' : 'en-US';
      return new Intl.DateTimeFormat(locale, { weekday: 'long' }).format(new Date(dayStartMs));
    } catch {
      const zhDays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
      const enDays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const wd = new Date(dayStartMs).getDay();
      return (isZh ? zhDays : enDays)[wd] || '';
    }
  }

  function formatLocalDateKey(ms) {
    const d = new Date(ms);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function getActivitySectionKey(sec) {
    if (!sec || typeof sec !== 'object') return 'recent:other';
    if (sec.kind === 'priority') return 'priority';
    if (sec.kind === 'pinned') return 'pinned';
    if (sec.relativeDay === 'earlier' || sec.dayStart === null || sec.dayStart === undefined) {
      return 'recent:earlier';
    }
    if (Number.isFinite(Number(sec.dayStart))) {
      return 'recent:day:' + formatLocalDateKey(Number(sec.dayStart));
    }
    return 'recent:other';
  }

  function applyActivitySectionOrder(items, orderedIds) {
    if (!Array.isArray(items) || items.length <= 1 || !Array.isArray(orderedIds) || orderedIds.length === 0) {
      return items;
    }
    const rankMap = new Map();
    for (let i = 0; i < orderedIds.length; i++) {
      const id = String(orderedIds[i] || '').trim();
      if (id && !rankMap.has(id)) rankMap.set(id, i);
    }
    if (rankMap.size === 0) return items;
    const fresh = [];
    const ranked = [];
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (it && rankMap.has(it.id)) {
        ranked.push(it);
      } else {
        fresh.push(it);
      }
    }
    if (ranked.length <= 1) return fresh.concat(ranked);
    ranked.sort((a, b) => rankMap.get(a.id) - rankMap.get(b.id));
    return fresh.concat(ranked);
  }

  function reorderActivitySectionIds(currentIds, draggedId, targetId, position = 'before') {
    if (!Array.isArray(currentIds) || !draggedId || !targetId || draggedId === targetId) return null;
    const list = [];
    const seen = new Set();
    for (let i = 0; i < currentIds.length; i++) {
      const id = String(currentIds[i] || '').trim();
      if (id && !seen.has(id)) {
        seen.add(id);
        list.push(id);
      }
    }
    const fromIdx = list.indexOf(draggedId);
    if (fromIdx === -1 || list.indexOf(targetId) === -1) return null;
    const next = list.slice();
    next.splice(fromIdx, 1);
    const targetIdx = next.indexOf(targetId);
    if (targetIdx === -1) return null;
    const insertIdx = position === 'after' ? targetIdx + 1 : targetIdx;
    next.splice(insertIdx, 0, draggedId);
    let changed = false;
    for (let i = 0; i < list.length; i++) {
      if (list[i] !== next[i]) {
        changed = true;
        break;
      }
    }
    return changed ? next : null;
  }

  function groupActivitySections({
    items = [],
    heldPriorityIds = null,
    clearedReadIds = null,
    sectionOrderMap = null,
    prefs = AG_ACTIVITY_DEFAULT_PREFS,
    nowMs = Date.now(),
    visibleLimit = 10
  } = {}) {
    const p = normalizeActivityPrefs(prefs);
    const heldSet = heldPriorityIds && typeof heldPriorityIds.has === 'function' ? heldPriorityIds : new Set();
    const clearedSet = clearedReadIds && typeof clearedReadIds.has === 'function' ? clearedReadIds : new Set();
    const limit = Number.isFinite(visibleLimit) && visibleLimit > 0 ? Math.floor(visibleLimit) : 10;

    const eligible = [];
    for (let i = 0; i < items.length; i++) {
      const raw = items[i];
      if (!raw || !raw.id || raw.isArchived) continue;
      if (raw.isScheduled && !p.showScheduled) continue;
      const attentionState = classifyConversationAttention(raw);
      eligible.push(Object.assign({}, raw, { attentionState }));
    }

    let hasAnyAttention = false;
    for (let i = 0; i < eligible.length; i++) {
      const st = eligible[i].attentionState;
      if (st === 'waiting' || st === 'error' || st === 'unread') {
        hasAnyAttention = true;
        break;
      }
    }

    const pinnedSet = new Set();
    const pinnedAll = [];
    for (let i = 0; i < eligible.length; i++) {
      if (eligible[i].isPinned) {
        pinnedSet.add(eligible[i].id);
        pinnedAll.push(eligible[i]);
      }
    }

    const priorityAll = [];
    const priorityIdSet = new Set();
    if (p.showPriority) {
      for (let i = 0; i < eligible.length; i++) {
        const it = eligible[i];
        if (p.showPinned && pinnedSet.has(it.id)) continue;
        const isLivePriority = it.attentionState !== 'idle';
        const isHeldRead = !isLivePriority && heldSet.has(it.id) && !clearedSet.has(it.id);
        if (p.unreadOnly) {
          if (it.attentionState === 'waiting' || it.attentionState === 'error' || it.attentionState === 'unread') {
            priorityAll.push(it);
            priorityIdSet.add(it.id);
          }
        } else if (isLivePriority || isHeldRead) {
          priorityAll.push(it);
          priorityIdSet.add(it.id);
        }
      }
    }
    const sortedPriority = sortActivityPriorityItems(priorityAll);
    const hasHeldReadInPriority =
      p.showPriority && sortedPriority.some((it) => it.attentionState === 'idle');
    const unreadPriorityCount = sortedPriority.filter(
      (it) => it.attentionState === 'unread' || (it.isUnread && it.attentionState !== 'active')
    ).length;
    const eligibleUnreadCount = eligible.filter(
      (it) => it.attentionState === 'unread' || (it.isUnread && it.attentionState !== 'active')
    ).length;

    const pinnedFiltered = p.showPinned
      ? pinnedAll
          .filter(
            (it) =>
              !p.unreadOnly ||
              it.attentionState === 'unread' ||
              it.attentionState === 'waiting' ||
              it.attentionState === 'error'
          )
          .sort((a, b) => (Number(b.recencyMs) || 0) - (Number(a.recencyMs) || 0))
      : [];

    const todayStart = startOfLocalDayMs(nowMs);
    const yesterdayDate = new Date(todayStart);
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterdayStart = yesterdayDate.getTime();
    const weekCutoffDate = new Date(todayStart);
    weekCutoffDate.setDate(weekCutoffDate.getDate() - 6);
    const weekCutoffMs = weekCutoffDate.getTime();

    const recentPool = [];
    for (let i = 0; i < eligible.length; i++) {
      const it = eligible[i];
      if (p.showPriority && priorityIdSet.has(it.id)) continue;
      if (p.showPinned && pinnedSet.has(it.id)) continue;
      if (
        p.unreadOnly &&
        it.attentionState !== 'unread' &&
        it.attentionState !== 'waiting' &&
        it.attentionState !== 'error'
      ) {
        continue;
      }
      recentPool.push(it);
    }
    recentPool.sort((a, b) => (Number(b.recencyMs) || 0) - (Number(a.recencyMs) || 0));

    const recentGroups = [];
    const earlierItems = [];
    for (let i = 0; i < recentPool.length; i++) {
      const it = recentPool[i];
      const rec = Number(it.recencyMs) || 0;
      if (rec < weekCutoffMs) {
        earlierItems.push(it);
        continue;
      }
      const dStart = startOfLocalDayMs(rec);
      const lastGroup = recentGroups.length > 0 ? recentGroups[recentGroups.length - 1] : null;
      if (lastGroup && lastGroup.dayStart === dStart) {
        lastGroup.items.push(it);
      } else {
        const relativeDay =
          dStart === todayStart ? 'today' : dStart === yesterdayStart ? 'yesterday' : 'weekday';
        recentGroups.push({
          kind: 'recent',
          dayStart: dStart,
          relativeDay,
          items: [it]
        });
      }
    }
    if (earlierItems.length > 0) {
      recentGroups.push({
        kind: 'recent',
        dayStart: null,
        relativeDay: 'earlier',
        items: earlierItems
      });
    }

    const sections = [];
    const visibleItems = [];
    const fullSectionIdsByKey = {};
    const orderMap = sectionOrderMap && typeof sectionOrderMap === 'object' ? sectionOrderMap : null;
    const takeSlice = (arr) => {
      const rem = limit - visibleItems.length;
      if (rem <= 0) return [];
      const slice = arr.length <= rem ? arr : arr.slice(0, rem);
      for (let i = 0; i < slice.length; i++) visibleItems.push(slice[i]);
      return slice;
    };

    if (p.showPriority) {
      const priKey = 'priority';
      const orderedPriority = applyActivitySectionOrder(sortedPriority, orderMap && orderMap[priKey]);
      fullSectionIdsByKey[priKey] = orderedPriority.map((it) => it.id);
      sections.push({
        key: priKey,
        kind: 'priority',
        dayStart: null,
        relativeDay: null,
        items: takeSlice(orderedPriority)
      });
    }
    if (p.showPinned && pinnedFiltered.length > 0) {
      const pinKey = 'pinned';
      const orderedPinned = applyActivitySectionOrder(pinnedFiltered, orderMap && orderMap[pinKey]);
      fullSectionIdsByKey[pinKey] = orderedPinned.map((it) => it.id);
      const pSlice = takeSlice(orderedPinned);
      if (pSlice.length > 0) {
        sections.push({
          key: pinKey,
          kind: 'pinned',
          dayStart: null,
          relativeDay: null,
          items: pSlice
        });
      }
    }

    let totalCount = (p.showPriority ? sortedPriority.length : 0) + pinnedFiltered.length;
    for (let i = 0; i < recentGroups.length; i++) {
      const grp = recentGroups[i];
      const grpKey = getActivitySectionKey(grp);
      const orderedGrpItems = applyActivitySectionOrder(grp.items, orderMap && orderMap[grpKey]);
      fullSectionIdsByKey[grpKey] = orderedGrpItems.map((it) => it.id);
      totalCount += orderedGrpItems.length;
      if (visibleItems.length >= limit) continue;
      const slice = takeSlice(orderedGrpItems);
      if (slice.length > 0) {
        sections.push({
          key: grpKey,
          kind: 'recent',
          dayStart: grp.dayStart,
          relativeDay: grp.relativeDay,
          items: slice
        });
      }
    }

    return {
      sections,
      visibleItems,
      fullSectionIdsByKey,
      totalCount,
      hasMore: totalCount > visibleItems.length,
      hasHeldReadInPriority,
      unreadPriorityCount,
      eligibleUnreadCount,
      hasAnyAttention
    };
  }

  function cleanupActivityViewDom() {
    try {
      for (const id of [
        'ag-activity-toggle-btn',
        'ag-activity-view',
        'ag-activity-options-menu',
        'ag-activity-tooltip'
      ]) {
        const el = document.getElementById(id);
        if (el) el.remove();
      }
      if (document.documentElement) {
        document.documentElement.removeAttribute('data-ag-activity-open');
      }
    } catch {}
  }

  function clearActivityViewGlobals(expected = null) {
    const keys = [
      '__ag_toggle_activity_view',
      '__ag_set_activity_view_open',
      '__ag_on_activity_previews',
      '__ag_on_activity_prefs_sync',
      '__ag_get_activity_view_state'
    ];
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (!expected || window[k] === expected[k]) {
        try {
          delete window[k];
        } catch {
          window[k] = undefined;
        }
      }
    }
  }

  function mountCodexActivityView(bootCfg) {
    const boot = Object.assign({ enabled: true, modules: { activityView: true, i18n: true }, platform: (typeof navigator !== "undefined" ? navigator.platform : "win32") }, bootCfg || {});
    const ENABLED = boot.enabled !== false;
    const MODULES = Object.assign({ activityView: true, i18n: true }, boot.modules || {});
    const IS_SWARM_PLUGIN_FRAME = Boolean(typeof window !== "undefined" && window.top !== window && window.location && window.location.protocol === "plugin:" && /^swarm--/i.test(window.location.hostname || ""));
    const localCleanupFns = [];
    if (IS_SWARM_PLUGIN_FRAME || !ENABLED || !MODULES.activityView) {
      window.__ag_activity_open = false;
      clearActivityViewGlobals();
      cleanupActivityViewDom();
      return { toggle: function () { return false; }, setOpen: function () {}, isOpen: function () { return false; }, getState: function () { return { open: false }; }, destroy: function () { cleanupActivityViewDom(); } };
    }
    if (typeof document === 'undefined' || !document.body) return { destroy: function () {} };
    if (ACTIVITY_VIEW_CSS && !document.getElementById('ds-activity-view-style')) {
      try {
        const st = document.createElement('style');
        st.id = 'ds-activity-view-style';
        st.textContent = ACTIVITY_VIEW_CSS;
        (document.head || document.documentElement || document.body).appendChild(st);
      } catch {}
    }

    return (function initActivityView() {
      const PREFS_STORAGE_KEY = 'ag-activity-view-prefs-v1';
      const READ_TIMES_STORAGE_KEY = 'ag-activity-read-times-v1';
      const MANUAL_UNREAD_STORAGE_KEY = 'ag-activity-manual-unread-v1';
      const SECTION_ORDER_STORAGE_KEY = 'ag-activity-section-order-v1';
      const AG_ACTIVITY_UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      const PAGE_STEP = 10;

      const platformStr = String(boot.platform || (typeof navigator !== 'undefined' ? navigator.platform : '') || '');
      const isMac = /mac|darwin/i.test(platformStr);
      const shortcutBadgeText = isMac ? '⌥⌘U' : 'Ctrl+Alt+U';

      let disposed = false;
      let isOpen = Boolean(window.__ag_activity_open);
      let optionsOpen = false;
      let menuMode = '';
      let visibleLimit = PAGE_STEP;
      let heldPriorityIds = new Set();
      let clearedReadIds = new Set();
      let previewCache = new Map();
      let previewInFlight = new Set();
      let previewsUnavailable = false;
      let previewReqSeq = 0;
      const pendingPreviewReqs = new Map();
      const prevServerUnread = new Map();
      let renameWatchCleanup = null;
      let isNativeRenameInProgress = false;
      let revealedContextCid = '';
      let revealSeq = 0;
      let revealRestoreState = null;
      let revealRestoreTimer = null;
      const revealFrames = new Set();

      let cachedStore = null;
      let storeUnsub = null;
      let lastStoreSlices = null;
      let cachedRouter = null;
      let cachedPms = null;
      let renderScheduled = false;
      let renderRafId = null;
      let renderFallbackTimer = null;
      let obsTimer = null;
      let pollTimer = null;
      let tooltipHideTimer = null;
      let lastRenderSig = '';
      let lastToggleSig = '';
      let dragState = null;
      let pendingRenderAfterDrag = false;
      let lastDragEndAt = 0;
      let activeInlineRename = false;
      let pendingRenderAfterRename = false;

      function escHtml(s) {
        return String(s || '')
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;');
      }

      function isZhUi() {
        return Boolean(MODULES.i18n);
      }

      const memoryStore = new Map();
      function readJsonStorage(key, fallback) {
        try {
          if (!memoryStore.has(key)) return fallback;
          const raw = memoryStore.get(key);
          if (!raw) return fallback;
          const parsed = JSON.parse(raw);
          return parsed && typeof parsed === 'object' ? parsed : fallback;
        } catch {
          return fallback;
        }
      }

      function writeJsonStorage(key, obj) {
        try {
          memoryStore.set(key, JSON.stringify(obj));
        } catch {}
      }

      const bootPrefs =
        boot.activityView || (boot.userConfig && boot.userConfig.activityView) || null;
      const storedPrefs = readJsonStorage(PREFS_STORAGE_KEY, null);
      let prefs = normalizeActivityPrefs(
        boot.activityViewConfigured && bootPrefs
          ? bootPrefs
          : Object.assign({}, bootPrefs || {}, storedPrefs || {})
      );
      if (boot.activityViewConfigured && bootPrefs) {
        writeJsonStorage(PREFS_STORAGE_KEY, prefs);
      }
      let localReadTimes = readJsonStorage(READ_TIMES_STORAGE_KEY, {});
      let manualUnreadMap = readJsonStorage(MANUAL_UNREAD_STORAGE_KEY, {});

      function normalizeSectionOrderMap(raw) {
        if (!raw || typeof raw !== 'object') return {};
        const out = {};
        const dayKeys = [];
        for (const [k, v] of Object.entries(raw)) {
          if (!Array.isArray(v) || v.length === 0) continue;
          const clean = [];
          const seen = new Set();
          for (let i = 0; i < v.length; i++) {
            const id = String(v[i] || '').trim();
            if (id && !seen.has(id)) {
              seen.add(id);
              clean.push(id);
            }
          }
          if (clean.length === 0) continue;
          if (k.startsWith('recent:day:')) dayKeys.push(k);
          out[k] = clean;
        }
        if (dayKeys.length > 30) {
          dayKeys.sort();
          for (let i = 0; i < dayKeys.length - 30; i++) {
            delete out[dayKeys[i]];
          }
        }
        return out;
      }

      let sectionOrderMap = normalizeSectionOrderMap(readJsonStorage(SECTION_ORDER_STORAGE_KEY, {}));

      function saveSectionOrderMap(nextMap) {
        sectionOrderMap = normalizeSectionOrderMap(nextMap);
        writeJsonStorage(SECTION_ORDER_STORAGE_KEY, sectionOrderMap);
      }

      function hasCustomSectionOrder() {
        return Object.keys(sectionOrderMap || {}).length > 0;
      }

      function pruneMapToMax(obj, maxEntries) {
        const keys = Object.keys(obj || {});
        if (keys.length <= maxEntries) return obj;
        keys.sort((a, b) => Number(obj[b] || 0) - Number(obj[a] || 0));
        const next = {};
        for (let i = 0; i < maxEntries; i++) {
          next[keys[i]] = obj[keys[i]];
        }
        return next;
      }

      function savePrefs(nextPrefs) {
        prefs = normalizeActivityPrefs(nextPrefs);
        writeJsonStorage(PREFS_STORAGE_KEY, prefs);
        if (typeof window.__agUpdateSettings === 'function') {
          try {
            window.__agUpdateSettings(
              JSON.stringify({ reqId: 'av-pref-' + Date.now(), patch: { activityView: prefs } })
            );
          } catch {}
        }
      }

      function markConversationRead(cid, modSec) {
        if (!cid) return;
        const nowSec = Math.floor(Date.now() / 1000);
        localReadTimes[cid] = Math.max(nowSec, Math.ceil(Number(modSec || 0)) + 1);
        localReadTimes = pruneMapToMax(localReadTimes, 200);
        writeJsonStorage(READ_TIMES_STORAGE_KEY, localReadTimes);
        if (Object.prototype.hasOwnProperty.call(manualUnreadMap, cid)) {
          delete manualUnreadMap[cid];
          writeJsonStorage(MANUAL_UNREAD_STORAGE_KEY, manualUnreadMap);
        }
      }

      function toggleManualUnread(cid, currentlyUnread, modSec) {
        if (!cid) return;
        if (currentlyUnread) {
          markConversationRead(cid, modSec);
        } else {
          manualUnreadMap[cid] = Date.now();
          manualUnreadMap = pruneMapToMax(manualUnreadMap, 120);
          writeJsonStorage(MANUAL_UNREAD_STORAGE_KEY, manualUnreadMap);
          clearedReadIds.delete(cid);
          heldPriorityIds.add(cid);
        }
        lastRenderSig = '';
        scheduleRender();
      }

      function getStrings() {
        if (isZhUi()) {
          return {
            activityView: '活动视图',
            turnOffActivityView: '关闭活动视图',
            priority: '优先',
            pinned: '已置顶',
            optionsLabel: '活动视图选项',
            showSection: '显示',
            restoreDefaults: '恢复默认',
            showPriority: '优先分组',
            unreadOnly: '仅显示未读',
            showPinned: '已置顶',
            showScheduled: '定时任务',
            markAllRead: '全部标为已读',
            resetOrder: '重置自定义排序',
            clearReadChats: '清除已读对话',
            emptyPriority: '暂无需要关注的对话',
            emptyAll: '暂无符合条件的对话',
            showMore: '显示更多',
            markAsRead: '标为已读',
            markAsUnread: '标为未读',
            workingTip: '运行中',
            taskRunningTip: '后台任务运行中',
            waitingTip: '等待处理',
            errorTip: '执行失败',
            unreadTipLabel: '已完成 · 未读',
            untitled: '未命名对话'
          };
        }
        return {
          activityView: 'Activity view',
          turnOffActivityView: 'Turn off activity view',
          priority: 'Priority',
          pinned: 'Pinned',
          optionsLabel: 'Activity view options',
          showSection: 'Show',
          restoreDefaults: 'Restore defaults',
          showPriority: 'Priority section',
          unreadOnly: 'Unread only',
          showPinned: 'Pinned',
          showScheduled: 'Scheduled',
          markAllRead: 'Mark all as read',
          resetOrder: 'Reset custom order',
          clearReadChats: 'Clear read chats',
          emptyPriority: 'Nothing needs attention',
          emptyAll: 'No matching chats',
          showMore: 'Show more',
          markAsRead: 'Mark as read',
          markAsUnread: 'Mark as unread',
          workingTip: 'Working',
          taskRunningTip: 'Background task running',
          waitingTip: 'Needs attention',
          errorTip: 'Task failed',
          unreadTipLabel: 'Unread',
          untitled: 'Untitled chat'
        };
      }

      /* ---------------- React / Redux / Router discovery ---------------- */
      function walkFibersForContext() {
        const anchors = [
          document.querySelector('[data-testid="conversation-list-sidebar"]'),
          document.querySelector('[data-testid="conversation-row-sidebar"]'),
          document.querySelector('[data-testid="sidebar-search-button"]'),
          document.body
        ];
        for (let a = 0; a < anchors.length; a++) {
          const el = anchors[a];
          if (!el) continue;
          let fk = '';
          try {
            fk = Object.keys(el).find(
              (k) => k.startsWith('__reactFiber$') || k.startsWith('__reactInternalInstance$')
            );
          } catch {}
          if (!fk || !el[fk]) continue;
          let f = el[fk];
          for (let i = 0; i < 240 && f; i++, f = f.return) {
            const v = f.memoizedProps && f.memoizedProps.value;
            if (!v || typeof v !== 'object') continue;
            if (!cachedStore && v.store && typeof v.store.getState === 'function') {
              cachedStore = v.store;
            }
            if (!cachedRouter && typeof v.navigate === 'function' && v.routesByPath) {
              cachedRouter = v;
            }
            if (!cachedPms && v.core && v.core.projectManagementService) {
              cachedPms = v.core.projectManagementService;
            }
            if (cachedStore && cachedRouter && cachedPms) return;
          }
        }
      }

      function readRelevantStoreSlices(st) {
        if (!st || typeof st !== 'object') return null;
        return {
          trajectorySummaries: st.trajectorySummaries,
          localLastViewedTimes: st.conversation ? st.conversation.localLastViewedTimes : undefined,
          selectedCascadeId:
            st.conversation && st.conversation.convoState ? st.conversation.convoState.cascadeId : undefined,
          sidebarProjects: st.sidebarProjects,
          sidebarIsOpen: st.sideBar ? st.sideBar.isOpen : undefined
        };
      }

      function didRelevantStoreSlicesChange(st) {
        const next = readRelevantStoreSlices(st);
        if (!next) return true;
        const prev = lastStoreSlices;
        lastStoreSlices = next;
        if (!prev) return true;
        return (
          next.trajectorySummaries !== prev.trajectorySummaries ||
          next.localLastViewedTimes !== prev.localLastViewedTimes ||
          next.selectedCascadeId !== prev.selectedCascadeId ||
          next.sidebarProjects !== prev.sidebarProjects ||
          next.sidebarIsOpen !== prev.sidebarIsOpen
        );
      }

      function ensureStoreSubscription() {
        if (!cachedStore || !cachedRouter) walkFibersForContext();
        if (cachedStore && !storeUnsub && typeof cachedStore.subscribe === 'function') {
          try {
            if (typeof cachedStore.getState === 'function') {
              lastStoreSlices = readRelevantStoreSlices(cachedStore.getState());
            }
            storeUnsub = cachedStore.subscribe(() => {
              if (disposed) return;
              if (cachedStore && typeof cachedStore.getState === 'function') {
                try {
                  if (!didRelevantStoreSlicesChange(cachedStore.getState())) return;
                } catch {}
              }
              scheduleRender();
            });
          } catch {}
        }
      }

      function getCurrentSelectedCascadeId(st) {
        const convoCid = st && st.conversation && st.conversation.convoState && st.conversation.convoState.cascadeId;
        if (typeof convoCid === 'string' && /^[0-9a-f-]{36}$/i.test(convoCid)) {
          return convoCid;
        }
        try {
          const m = String(window.location && window.location.pathname || '').match(/\/c\/([0-9a-f-]{36})/i);
          if (m && m[1]) return m[1];
        } catch {}
        try {
          const sel = document.querySelector('[data-testid="conversation-row-sidebar"][data-selected="true"]');
          if (sel) {
            const cid = sel.getAttribute('data-cascade-id');
            if (cid) return cid;
          }
        } catch {}
        return '';
      }

      function buildProjectNameMap(st) {
        const map = {};
        const sp = st && st.sidebarProjects && Array.isArray(st.sidebarProjects.projects)
          ? st.sidebarProjects.projects
          : [];
        for (let i = 0; i < sp.length; i++) {
          if (sp[i] && sp[i].id && sp[i].name) {
            map[sp[i].id] = sp[i].name;
          }
        }
        if (cachedPms && cachedPms.projectsStateProvider && typeof cachedPms.projectsStateProvider.getState === 'function') {
          try {
            const raw = cachedPms.projectsStateProvider.getState();
            if (Array.isArray(raw)) {
              for (let i = 0; i < raw.length; i++) {
                const proj = raw[i] && raw[i].project;
                if (proj && proj.id && proj.name && !map[proj.id]) {
                  map[proj.id] = proj.name;
                }
              }
            }
          } catch {}
        }
        return map;
      }

      function collectConversations() {
        ensureStoreSubscription();
        const isZh = isZhUi();
        const strings = getStrings();
        if (cachedStore && typeof cachedStore.getState === 'function') {
          try {
            const st = cachedStore.getState() || {};
            const ts = st.trajectorySummaries || {};
            const summaries = ts.summaries || {};
            const idx = ts.indexes || {};
            const topLevelKeys =
              idx.topLevel && typeof idx.topLevel === 'object'
                ? Object.keys(idx.topLevel)
                : Object.keys(summaries);
            const activeMap = idx.active || {};
            const pinnedMap = idx.pinned || {};
            const archivedMap = idx.archived || {};
            const serverUnreadMap = idx.serverUnread || {};
            const waitingMap = idx.hasWaitingSteps || {};
            const localViews = (st.conversation && st.conversation.localLastViewedTimes) || {};
            const selectedCid = getCurrentSelectedCascadeId(st);
            const projectNameMap = buildProjectNameMap(st);

            const list = [];
            let readTimesDirty = false;
            let manualUnreadDirty = false;
            for (let i = 0; i < topLevelKeys.length; i++) {
              const id = topLevelKeys[i];
              const s = summaries[id];
              if (!s || typeof s !== 'object') continue;
              const curSrvUnread = Boolean(serverUnreadMap[id]);
              if (prevServerUnread.has(id)) {
                const wasSrvUnread = prevServerUnread.get(id);
                if (!wasSrvUnread && curSrvUnread && Object.prototype.hasOwnProperty.call(localReadTimes, id)) {
                  // User explicitly triggered native "Mark Unread" -> clear local read suppression
                  delete localReadTimes[id];
                  readTimesDirty = true;
                } else if (wasSrvUnread && !curSrvUnread && Object.prototype.hasOwnProperty.call(manualUnreadMap, id)) {
                  // User explicitly triggered native "Mark Read" -> clear local manual unread
                  delete manualUnreadMap[id];
                  manualUnreadDirty = true;
                }
              }
              prevServerUnread.set(id, curSrvUnread);
              const modMs = parseActivityTimestampMs(s.lastModifiedTime) || parseActivityTimestampMs(s.createdTime);
              const modSec = modMs / 1000;
              const serverViewSec = parseActivityTimestampMs(s.annotations && s.annotations.lastUserViewTime) / 1000;
              const appLocalViewSec = parseActivityTimestampMs(localViews[id]) / 1000;
              const pluginReadSec = Number(localReadTimes[id] || 0);
              const effectiveViewSec = Math.max(serverViewSec, appLocalViewSec, pluginReadSec);
              const isSelected = id === selectedCid;
              const manualUnread = Boolean(manualUnreadMap[id]);
              const locallyMarkedRead =
                pluginReadSec > 0 && (modSec <= 0 || pluginReadSec >= modSec + 0.5);
              const serverUnreadActive = curSrvUnread && !locallyMarkedRead;
              const timestampUnread = modSec > 0 && effectiveViewSec > 0 && modSec > effectiveViewSec + 1;
              const computedUnread =
                manualUnread || (!isSelected && (serverUnreadActive || timestampUnread));

              const backgroundTaskCount = Number(s.backgroundTaskCount || 0);
              const isAgentRunning = Boolean(
                Number(s.status) === 2 || s.hasActiveChildren || s.hasRunningSubagents
              );
              const isActive = Boolean(
                isAgentRunning ||
                  s.notFullyIdle ||
                  s.hasActivity ||
                  backgroundTaskCount > 0 ||
                  activeMap[id]
              );
              const activeKind = isActive
                ? !isAgentRunning && backgroundTaskCount > 0
                  ? 'task'
                  : 'working'
                : '';
              const waitingCount = Array.isArray(s.waitingSteps) ? s.waitingSteps.length : 0;
              const openCardCount = Number(s.openCardCount || 0);
              const previewRec = previewCache.get(id) || null;
              const hasError = Boolean(s.interrupted || (previewRec && previewRec.hasError));
              const isPinned = Boolean(pinnedMap[id] || (s.annotations && s.annotations.pinned));
              const isArchived = Boolean(archivedMap[id]);
              const isScheduled = Boolean(
                Number(s.source) === 2 ||
                  (s.annotations && Array.isArray(s.annotations.tags) && s.annotations.tags.includes('scheduled'))
              );
              const rawTitle = String((s.annotations && s.annotations.title) || s.summary || '').trim();
              const workspaceLabel = extractActivityWorkspaceLabel(s, projectNameMap, isZh);

              list.push({
                id,
                title: rawTitle || strings.untitled,
                workspaceLabel,
                previewText: previewRec ? previewRec.text : '',
                hasWaiting: Boolean(waitingMap[id] || waitingCount > 0 || openCardCount > 0),
                waitingCount,
                openCardCount,
                hasError,
                interrupted: Boolean(s.interrupted),
                isUnread: computedUnread,
                isActive,
                activeKind,
                backgroundTaskCount,
                isPinned,
                isArchived,
                isScheduled,
                isSelected,
                recencyMs: modMs,
                modSec
              });
            }
            if (readTimesDirty) writeJsonStorage(READ_TIMES_STORAGE_KEY, localReadTimes);
            if (manualUnreadDirty) writeJsonStorage(MANUAL_UNREAD_STORAGE_KEY, manualUnreadMap);
            return { items: list, selectedCid };
          } catch {}
        }

        // Fallback: scrape visible native sidebar rows if Redux store isn't ready yet
        const rows = document.querySelectorAll ? document.querySelectorAll('[data-testid="conversation-row-sidebar"]') : [];
        const fallbackList = [];
        let selectedCid = '';
        for (let i = 0; i < rows.length; i++) {
          const row = rows[i];
          const cid = row.getAttribute('data-cascade-id') || '';
          if (!cid) continue;
          const sel = row.getAttribute('data-selected') === 'true';
          if (sel) selectedCid = cid;
          const pinned = row.getAttribute('data-pinned') === 'true';
          const titleEl = row.querySelector('span.truncate, a[aria-label]');
          const title = String(
            (titleEl && (titleEl.getAttribute('aria-label') || titleEl.textContent)) || row.textContent || ''
          )
            .trim()
            .split('\n')[0]
            .trim();
          const previewRec = previewCache.get(cid) || null;
          fallbackList.push({
            id: cid,
            title: title || strings.untitled,
            workspaceLabel: isZh ? '项目外' : 'Outside of Project',
            previewText: previewRec ? previewRec.text : '',
            hasWaiting: false,
            waitingCount: 0,
            openCardCount: 0,
            hasError: Boolean(previewRec && previewRec.hasError),
            interrupted: false,
            isUnread: Boolean(manualUnreadMap[cid]),
            isActive: false,
            isPinned: pinned,
            isArchived: false,
            isScheduled: false,
            isSelected: sel,
            recencyMs: Date.now() - i * 60000,
            modSec: Math.floor((Date.now() - i * 60000) / 1000)
          });
        }
        return { items: fallbackList, selectedCid };
      }

      /* ---------------- Daemon SQLite Preview Bridge ---------------- */
      const onActivityPreviews = (reqId, payload) => {
        if (disposed) return;
        const rec = pendingPreviewReqs.get(reqId);
        if (rec) {
          pendingPreviewReqs.delete(reqId);
          if (rec.timer) clearTimeout(rec.timer);
          rec.cb(payload);
        }
      };
      window.__ag_on_activity_previews = onActivityPreviews;

      function requestDaemonPreviews(cascadeItems, force) {
        if (disposed || previewsUnavailable || typeof window.__agRequestActivityPreviews !== 'function') return;
        const toFetch = [];
        const modSecByCid = new Map();
        for (let i = 0; i < cascadeItems.length; i++) {
          const entry = cascadeItems[i];
          const cid = typeof entry === 'string' ? entry : entry && entry.id;
          const modSec = typeof entry === 'object' && entry ? Number(entry.modSec || 0) : 0;
          if (!cid || previewInFlight.has(cid)) continue;
          const prev = previewCache.get(cid);
          const staleByMod = Boolean(prev && modSec > 0 && modSec > (prev.modSec || 0) + 0.5);
          if (!force && prev && !staleByMod) continue;
          toFetch.push(cid);
          modSecByCid.set(cid, modSec);
          if (toFetch.length >= 36) break;
        }
        if (toFetch.length === 0) return;

        previewReqSeq += 1;
        const reqId = `av-prev-${Date.now()}-${previewReqSeq}`;
        for (let i = 0; i < toFetch.length; i++) previewInFlight.add(toFetch[i]);

        const timer = setTimeout(() => {
          pendingPreviewReqs.delete(reqId);
          for (let i = 0; i < toFetch.length; i++) previewInFlight.delete(toFetch[i]);
        }, 6000);

        const cb = (payload) => {
          for (let i = 0; i < toFetch.length; i++) previewInFlight.delete(toFetch[i]);
          if (disposed || !payload) return;
          if (payload.sqliteAvailable === false) {
            previewsUnavailable = true;
            return;
          }
          if (!payload.previews) return;
          let changed = false;
          const returnedIds = new Set();
          const entries = Object.entries(payload.previews);
          for (let i = 0; i < entries.length; i++) {
            const [cid, data] = entries[i];
            returnedIds.add(cid);
            const prev = previewCache.get(cid);
            const nextText = typeof data?.text === 'string' ? data.text : '';
            const nextErr = Boolean(data?.hasError);
            const nextSig = String(data?.sig || '');
            const nextModSec = Math.max(Number(modSecByCid.get(cid) || 0), Number(prev?.modSec || 0));
            if (!prev || prev.text !== nextText || prev.hasError !== nextErr || prev.sig !== nextSig) {
              previewCache.set(cid, { text: nextText, hasError: nextErr, sig: nextSig, modSec: nextModSec });
              changed = true;
            } else if (nextModSec > (prev.modSec || 0)) {
              previewCache.set(cid, { text: prev.text, hasError: prev.hasError, sig: prev.sig, modSec: nextModSec });
            }
          }
          if (payload.ok === true) {
            for (let i = 0; i < toFetch.length; i++) {
              const cid = toFetch[i];
              if (!returnedIds.has(cid)) {
                const prev = previewCache.get(cid);
                const nextModSec = Math.max(Number(modSecByCid.get(cid) || 0), Number(prev?.modSec || 0));
                if (!prev) {
                  previewCache.set(cid, { text: '', hasError: false, sig: '', modSec: nextModSec });
                } else if (nextModSec > (prev.modSec || 0)) {
                  previewCache.set(cid, { text: prev.text, hasError: prev.hasError, sig: prev.sig, modSec: nextModSec });
                }
              }
            }
          }
          if (changed) {
            lastRenderSig = '';
            scheduleRender();
          }
        };

        pendingPreviewReqs.set(reqId, { cb, timer });

        try {
          window.__agRequestActivityPreviews(JSON.stringify({ reqId, cascadeIds: toFetch }));
        } catch {
          clearTimeout(timer);
          pendingPreviewReqs.delete(reqId);
          for (let i = 0; i < toFetch.length; i++) previewInFlight.delete(toFetch[i]);
        }
      }

      /* ---------------- Navigation ---------------- */
      function navigateToConversation(cid, modSec) {
        if (disposed || !cid) return;
        markConversationRead(cid, modSec);
        ensureStoreSubscription();

        // 1. Prefer Antigravity's TanStack Router SPA navigation
        if (cachedRouter && typeof cachedRouter.navigate === 'function') {
          try {
            cachedRouter.navigate({ to: '/c/$cascadeId', params: { cascadeId: cid } });
            lastRenderSig = '';
            scheduleRender();
            return;
          } catch {}
        }

        // 2. Fallback: click native sidebar row link if present in DOM
        try {
          const nativeRow = findNativeConversationRow(cid);
          const nativeLink = nativeRow && nativeRow.querySelector ? nativeRow.querySelector('a[href]') : null;
          if (nativeLink && typeof nativeLink.click === 'function') {
            nativeLink.click();
            lastRenderSig = '';
            scheduleRender();
            return;
          }
        } catch {}

        // 3. Final fallback: History API pushState
        try {
          if (window.history && typeof window.history.pushState === 'function') {
            window.history.pushState({}, '', '/c/' + cid);
            window.dispatchEvent(new PopStateEvent('popstate'));
          }
        } catch {}
        lastRenderSig = '';
        scheduleRender();
      }

      /* ---------------- Native Context Menu Delegation ---------------- */
      function clearRenameWatch() {
        if (typeof renameWatchCleanup === 'function') {
          try {
            renameWatchCleanup();
          } catch {}
          renameWatchCleanup = null;
        }
      }

      function findActivityCard(panel, cid) {
        if (!panel || !cid || typeof panel.querySelectorAll !== 'function') return null;
        try {
          const cards = panel.querySelectorAll('.ag-av-card[data-cascade-id]');
          for (let i = 0; i < cards.length; i++) {
            if (cards[i].getAttribute && cards[i].getAttribute('data-cascade-id') === cid) {
              return cards[i];
            }
          }
        } catch {}
        return null;
      }

      function watchNativeRenameForRow(nativeRow, cid = '') {
        clearRenameWatch();
        if (disposed || !nativeRow || typeof MutationObserver !== 'function') return;
        let inRenameMode = false;
        let restoreActivityAfterRename = false;
        let idleExpireTimer = null;
        let verifyNativeTimer = null;
        let inlineCleanup = null;
        let cancelInlineNative = null;
        let nativeInpCleanup = null;
        let parentMo = null;

        const stop = (fromFinish = false) => {
          const wasInterrupted = !fromFinish && inRenameMode;
          const hadPending = pendingRenderAfterRename;
          inRenameMode = false;
          isNativeRenameInProgress = false;
          activeInlineRename = false;
          pendingRenderAfterRename = false;
          if (idleExpireTimer) {
            clearTimeout(idleExpireTimer);
            idleExpireTimer = null;
          }
          if (verifyNativeTimer && (!fromFinish || disposed)) {
            clearTimeout(verifyNativeTimer);
            verifyNativeTimer = null;
          }
          if (wasInterrupted && typeof cancelInlineNative === 'function') {
            try {
              cancelInlineNative();
            } catch {}
          }
          cancelInlineNative = null;
          if (inlineCleanup) {
            try {
              inlineCleanup();
            } catch {}
            inlineCleanup = null;
          }
          if (nativeInpCleanup) {
            try {
              nativeInpCleanup();
            } catch {}
            nativeInpCleanup = null;
          }
          try {
            rowMo.disconnect();
          } catch {}
          if (parentMo) {
            try {
              parentMo.disconnect();
            } catch {}
            parentMo = null;
          }
          if (renameWatchCleanup === stop) renameWatchCleanup = null;
          if (wasInterrupted && hadPending && !disposed && isOpen) {
            lastRenderSig = '';
            scheduleRender();
          }
        };

        const finishRename = () => {
          if (!inRenameMode) return;
          const shouldRestore = restoreActivityAfterRename;
          restoreActivityAfterRename = false;
          const hadPending = pendingRenderAfterRename;
          stop(true);
          if (shouldRestore && !disposed && !isOpen) {
            setActivityOpen(true, { preserveSessionState: true });
          } else if (!disposed && isOpen) {
            lastRenderSig = '';
            if (hadPending) {
              renderNow();
            } else {
              scheduleRender();
            }
          }
        };

        const mountInlineRenameProxy = (inp, activityCard, titleEl) => {
          let settled = false;
          const proxyInput = document.createElement('input');
          proxyInput.type = 'text';
          proxyInput.className = 'ag-av-rename-input';
          proxyInput.value = typeof inp.value === 'string' && inp.value ? inp.value : String(titleEl.textContent || '').trim();
          proxyInput.setAttribute('aria-label', isZhUi() ? '重命名对话' : 'Rename conversation');

          const prevDraggable = activityCard.getAttribute ? activityCard.getAttribute('draggable') : null;
          const prevTitleDisplay = titleEl.style ? titleEl.style.display || '' : '';
          if (typeof activityCard.setAttribute === 'function') {
            activityCard.setAttribute('draggable', 'false');
            activityCard.setAttribute('data-renaming', 'true');
          }
          if (titleEl.style) titleEl.style.display = 'none';
          try {
            titleEl.parentElement.insertBefore(proxyInput, titleEl);
          } catch {
            if (titleEl.style) titleEl.style.display = prevTitleDisplay;
            return false;
          }

          const syncToNative = (val) => {
            try {
              const proto = typeof HTMLInputElement !== 'undefined' && HTMLInputElement.prototype;
              const desc = proto ? Object.getOwnPropertyDescriptor(proto, 'value') : null;
              if (desc && typeof desc.set === 'function') {
                desc.set.call(inp, val);
              } else {
                inp.value = val;
              }
              if (typeof inp.dispatchEvent === 'function') {
                const EvCtor = typeof Event === 'function' ? Event : null;
                if (EvCtor) inp.dispatchEvent(new EvCtor('input', { bubbles: true }));
              }
            } catch {}
          };

          const dispatchNativeBlur = () => {
            try {
              if (typeof inp.dispatchEvent === 'function') {
                const FocusCtor = typeof FocusEvent === 'function' ? FocusEvent : Event;
                inp.dispatchEvent(new FocusCtor('focusout', { bubbles: true }));
                inp.dispatchEvent(new FocusCtor('blur', { bubbles: false }));
              }
            } catch {}
          };

          const dispatchNativeEscape = () => {
            try {
              const KbdCtor = typeof KeyboardEvent === 'function' ? KeyboardEvent : Event;
              if (typeof inp.dispatchEvent === 'function') {
                inp.dispatchEvent(new KbdCtor('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true }));
              }
            } catch {}
          };

          const scheduleNativeUnmountCheck = () => {
            if (typeof setTimeout !== 'function') return;
            if (verifyNativeTimer) clearTimeout(verifyNativeTimer);
            verifyNativeTimer = setTimeout(() => {
              verifyNativeTimer = null;
              if (disposed) return;
              try {
                const stillInp =
                  nativeRow.isConnected !== false && nativeRow.querySelector ? nativeRow.querySelector('input') : null;
                if (stillInp === inp) {
                  dispatchNativeBlur();
                }
              } catch {}
            }, 60);
          };

          const commitToNative = (mode) => {
            const nextVal = proxyInput.value;
            const needsSync = inp.value !== nextVal;
            if (needsSync) syncToNative(nextVal);
            const fireCommit = () => {
              if (disposed) return;
              if (mode === 'enter') {
                try {
                  const KbdCtor = typeof KeyboardEvent === 'function' ? KeyboardEvent : Event;
                  if (typeof inp.dispatchEvent === 'function') {
                    inp.dispatchEvent(new KbdCtor('keydown', { key: 'Enter', code: 'Enter', bubbles: true, cancelable: true }));
                  }
                } catch {}
              } else {
                dispatchNativeBlur();
              }
              scheduleNativeUnmountCheck();
            };
            if (needsSync && typeof setTimeout === 'function') {
              setTimeout(fireCommit, 0);
            } else {
              fireCommit();
            }
          };

          cancelInlineNative = () => {
            if (settled) return;
            settled = true;
            dispatchNativeEscape();
            scheduleNativeUnmountCheck();
          };

          const stopBubble = (ev) => {
            if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();
          };
          const onInput = () => {
            if (!settled) syncToNative(proxyInput.value);
          };
          const onKeyDown = (ev) => {
            stopBubble(ev);
            if (!ev || settled) return;
            const isComposing = Boolean(ev.isComposing || ev.keyCode === 229);
            if (ev.key === 'Enter' && !isComposing) {
              if (typeof ev.preventDefault === 'function') ev.preventDefault();
              settled = true;
              commitToNative('enter');
              finishRename();
            } else if (ev.key === 'Escape' && !isComposing) {
              if (typeof ev.preventDefault === 'function') ev.preventDefault();
              settled = true;
              dispatchNativeEscape();
              scheduleNativeUnmountCheck();
              finishRename();
            }
          };
          const onBlur = () => {
            if (settled) return;
            settled = true;
            commitToNative('blur');
            finishRename();
          };

          proxyInput.addEventListener('click', stopBubble);
          proxyInput.addEventListener('mousedown', stopBubble);
          proxyInput.addEventListener('pointerdown', stopBubble);
          proxyInput.addEventListener('input', onInput);
          proxyInput.addEventListener('keydown', onKeyDown);
          proxyInput.addEventListener('blur', onBlur);

          inlineCleanup = () => {
            try {
              proxyInput.removeEventListener('click', stopBubble);
              proxyInput.removeEventListener('mousedown', stopBubble);
              proxyInput.removeEventListener('pointerdown', stopBubble);
              proxyInput.removeEventListener('input', onInput);
              proxyInput.removeEventListener('keydown', onKeyDown);
              proxyInput.removeEventListener('blur', onBlur);
            } catch {}
            try {
              proxyInput.remove();
            } catch {}
            if (titleEl.style) titleEl.style.display = prevTitleDisplay;
            if (typeof activityCard.removeAttribute === 'function') {
              activityCard.removeAttribute('data-renaming');
              if (prevDraggable !== null) activityCard.setAttribute('draggable', prevDraggable);
              else activityCard.removeAttribute('draggable');
            }
          };

          const focusProxy = () => {
            if (disposed || settled) return;
            try {
              if (typeof proxyInput.focus === 'function') proxyInput.focus();
              if (typeof proxyInput.select === 'function') proxyInput.select();
            } catch {}
          };
          if (typeof requestAnimationFrame === 'function') {
            requestAnimationFrame(focusProxy);
          } else {
            focusProxy();
          }
          return true;
        };

        const checkRenameInput = () => {
          if (disposed) {
            stop();
            return;
          }
          const inp = nativeRow.querySelector ? nativeRow.querySelector('input') : null;
          if (inp && !inRenameMode) {
            inRenameMode = true;
            isNativeRenameInProgress = true;
            if (idleExpireTimer) {
              clearTimeout(idleExpireTimer);
              idleExpireTimer = null;
            }
            const panel = document.getElementById('ag-activity-view');
            const targetCid = cid || (nativeRow.getAttribute ? nativeRow.getAttribute('data-cascade-id') : '');
            const activityCard = isOpen && panel && targetCid ? findActivityCard(panel, targetCid) : null;
            const titleEl = activityCard && activityCard.querySelector ? activityCard.querySelector('.ag-av-title') : null;
            if (isOpen && activityCard && titleEl && titleEl.parentElement && mountInlineRenameProxy(inp, activityCard, titleEl)) {
              activeInlineRename = true;
              restoreActivityAfterRename = false;
              return;
            }

            // Fallback when Activity View card is not mounted: temporarily reveal native sidebar and watch robustly for completion
            restoreActivityAfterRename = isOpen;
            if (isOpen) {
              setActivityOpen(false, { preserveSessionState: true });
            }
            if (nativeRow.parentElement && typeof MutationObserver === 'function') {
              try {
                parentMo = new MutationObserver(() => {
                  if (inRenameMode && nativeRow.isConnected === false) finishRename();
                });
                parentMo.observe(nativeRow.parentElement, { childList: true });
              } catch {}
            }
            const onNativeDone = () => {
              setTimeout(() => {
                if (!disposed && inRenameMode) {
                  const stillInp = nativeRow.isConnected !== false && nativeRow.querySelector ? nativeRow.querySelector('input') : null;
                  if (!stillInp) finishRename();
                }
              }, 30);
            };
            const onNativeKeyDown = (ev) => {
              if (ev && (ev.key === 'Enter' || ev.key === 'Escape')) onNativeDone();
            };
            if (typeof inp.addEventListener === 'function') {
              inp.addEventListener('blur', onNativeDone);
              inp.addEventListener('keydown', onNativeKeyDown);
              nativeInpCleanup = () => {
                try {
                  inp.removeEventListener('blur', onNativeDone);
                  inp.removeEventListener('keydown', onNativeKeyDown);
                } catch {}
              };
            }
            const focusRename = () => {
              if (disposed) return;
              try {
                if (typeof nativeRow.scrollIntoView === 'function') {
                  nativeRow.scrollIntoView({ block: 'nearest' });
                }
                if (typeof inp.focus === 'function') inp.focus();
                if (typeof inp.select === 'function') inp.select();
              } catch {}
            };
            if (typeof requestAnimationFrame === 'function') {
              requestAnimationFrame(focusRename);
            } else {
              focusRename();
            }
          } else if ((!inp || nativeRow.isConnected === false) && inRenameMode) {
            finishRename();
          }
        };

        const rowMo = new MutationObserver(checkRenameInput);
        try {
          rowMo.observe(nativeRow, { childList: true, subtree: true });
        } catch {
          return;
        }
        // A revealed row can still enter Rename after the menu has been open for 20s.
        const expireIdleWatch = () => {
          if (inRenameMode) return;
          if (revealRestoreState && isNativeContextInteractionBusy()) {
            idleExpireTimer = setTimeout(expireIdleWatch, 20000);
          } else {
            stop();
          }
        };
        idleExpireTimer = setTimeout(expireIdleWatch, 20000);
        renameWatchCleanup = stop;
      }

      function findNativeConversationRow(cid) {
        if (!cid || typeof document === 'undefined') return null;
        if (AG_ACTIVITY_UUID_RE.test(cid) && typeof document.querySelector === 'function') {
          try {
            const direct = document.querySelector(
              `[data-testid="conversation-row-sidebar"][data-cascade-id="${cid}"]`
            );
            if (direct) return direct;
          } catch {}
        }
        if (typeof document.querySelectorAll === 'function') {
          try {
            const rows = document.querySelectorAll('[data-testid="conversation-row-sidebar"]');
            for (let i = 0; i < rows.length; i++) {
              if (rows[i].getAttribute && rows[i].getAttribute('data-cascade-id') === cid) {
                return rows[i];
              }
            }
          } catch {}
        }
        return null;
      }

      function findSidebarVirtualizer(fiber) {
        let hook = fiber.memoizedState;
        for (let i = 0; hook && i < 80; i++, hook = hook.next) {
          const state = hook.memoizedState;
          for (const candidate of [state, state?.current, Array.isArray(state) && state[0]]) {
            if (typeof candidate?.scrollToIndex === 'function' && typeof candidate.getVirtualItems === 'function') {
              return candidate;
            }
          }
        }
        return null;
      }

      function findNativeSidebarListFiber() {
        const listEl = document.querySelector('[data-testid="conversation-list-sidebar"]');
        if (!listEl) return null;
        const key = Object.keys(listEl).find(k => k.startsWith('__reactFiber$') || k.startsWith('__reactInternalInstance$'));
        let fiber = listEl[key];
        for (let i = 0; fiber && i <= 35; i++, fiber = fiber.return) {
          if (!Array.isArray(fiber.memoizedProps?.items)) continue;
          // React can leave the host node pointing at the previous commit.
          let current = fiber;
          if (fiber.alternate) {
            let root = fiber;
            while (root.return) root = root.return;
            if (root.alternate && root.stateNode?.current === root.alternate) current = fiber.alternate;
          }
          const props = current.memoizedProps;
          if (!Array.isArray(props?.items)) continue;
          const virtualizer = findSidebarVirtualizer(current);
          if (virtualizer || typeof props.onToggleCollapseSection === 'function' ||
              typeof props.onToggleSectionHeader === 'function' || typeof props.onTogglePagination === 'function') {
            return { listEl, fiber: current, props, virtualizer };
          }
        }
        return null;
      }

      function normalizeSidebarUri(uri) {
        if (typeof uri !== 'string') return '';
        let normalized = uri.trim();
        try { normalized = decodeURIComponent(normalized); } catch {}
        return normalized.replace(/\/+$/, '');
      }

      function resolveConversationProjectHints(cid, card) {
        let st;
        try { st = cachedStore?.getState(); } catch {}
        const summaries = st?.trajectorySummaries;
        const summary = summaries?.summaries?.[cid];
        const isPinned = Boolean(summaries?.indexes?.pinned?.[cid] || summary?.annotations?.pinned);
        let projectId = [summary?.trajectoryMetadata?.projectId, summary?.projectId, summary?.annotations?.projectId]
          .map(id => typeof id === 'string' ? id.trim() : '')
          .find(id => id && id !== 'outside-of-project');
        const projects = Array.isArray(st?.sidebarProjects?.projects) ? [...st.sidebarProjects.projects] : [];
        try {
          const entries = cachedPms?.projectsStateProvider?.getState();
          if (Array.isArray(entries)) {
            for (const entry of entries) {
              if (entry?.project) projects.push({ ...entry.project, folderUris: entry.project.folderUris ?? entry.folderUris });
            }
          }
        } catch {}
        if (!projectId && Array.isArray(summary?.workspaces)) {
          const uris = new Set(summary.workspaces.flatMap(ws => [ws?.workspaceFolderAbsoluteUri, ws?.gitRootAbsoluteUri])
            .map(normalizeSidebarUri).filter(Boolean));
          projectId = projects.find(p => p?.id && p.id !== 'outside-of-project' && Array.isArray(p.folderUris) &&
            p.folderUris.some(uri => uris.has(normalizeSidebarUri(uri))))?.id;
        }
        const projectName = projects.find(p => p?.id && p.id === projectId && p.name)?.name || '';
        const label = card.querySelector?.('.ag-av-workspace')?.textContent?.trim();
        const workspaceLabel = label && !['Outside of Project', '项目外'].includes(label) ? label : projectName;
        return { isPinned, projectId, projectName, workspaceLabel, isStandalone: !projectId };
      }

      function ensureRevealRestoreState(listEl) {
        if (!revealRestoreState) {
          revealRestoreState = {
            savedScrollTop: Number(listEl?.scrollTop) || 0,
            expandedSections: new Set(),
            expandedHeaders: new Set(),
            expandedPaginations: new Set()
          };
        }
        return revealRestoreState;
      }

      function clearRevealRestoreTimer() {
        if (revealRestoreTimer !== null) clearInterval(revealRestoreTimer);
        revealRestoreTimer = null;
      }

      function restoreRevealedNativeSidebar() {
        clearRevealRestoreTimer();
        revealedContextCid = '';
        const st = revealRestoreState;
        revealRestoreState = null;
        if (!st) return;
        const info = findNativeSidebarListFiber();
        if (info) {
          const { props } = info;
          const items = props.items;
          const toggleBack = (toggle, key) => {
            // A failed native action must not prevent the remaining cleanup.
            if (typeof toggle === 'function') {
              try { toggle(key); } catch {}
            }
          };
          for (const gid of st.expandedPaginations) {
            if (!items.some(it => it?.type === 'show-more' && it.groupId === gid)) toggleBack(props.onTogglePagination, gid);
          }
          for (const key of st.expandedHeaders) {
            const hdr = items.find(it => it?.type === 'header' && (it.id === 'header-' + key || it.id === key));
            if (hdr && !hdr.isCollapsed) toggleBack(props.onToggleCollapseSection, key);
          }
          for (const key of st.expandedSections) {
            const sec = items.find(it => it?.type === 'section-header' &&
              (it.collapseId === key || it.sectionId === key || it.id === key));
            if (sec && !sec.isCollapsed) toggleBack(props.onToggleSectionHeader, key);
          }
        }
        const listEl = info?.listEl || document.querySelector('[data-testid="conversation-list-sidebar"]');
        if (listEl) listEl.scrollTop = st.savedScrollTop;
      }

      function isElectronNativeMenuOpenForRow(cid) {
        if (!cid) return false;
        const row = findNativeConversationRow(cid);
        if (!row) return false;
        try {
          const fk = Object.keys(row).find(k => k.startsWith('__reactFiber$') || k.startsWith('__reactInternalInstance$'));
          let cur = fk ? row[fk] : null;
          for (let i = 0; cur && i < 10; i++, cur = cur.return) {
            let current = cur;
            if (cur.alternate) {
              let root = cur;
              while (root.return) root = root.return;
              if (root.alternate && root.stateNode?.current === root.alternate) current = cur.alternate;
            }
            if (current.memoizedProps && 'items' in current.memoizedProps) {
              let ch = current.child;
              while (ch) {
                if (ch.memoizedProps && (typeof ch.memoizedProps.endMenuSession === 'function' ||
                    typeof ch.memoizedProps.resolveOpenItems === 'function')) {
                  return true;
                }
                ch = ch.sibling;
              }
              break;
            }
          }
        } catch {}
        return false;
      }

      function isNativeContextInteractionBusy() {
        return Boolean(activeInlineRename || isNativeRenameInProgress ||
          isElectronNativeMenuOpenForRow(revealedContextCid) ||
          document.querySelector('[role="menu"], [data-child-overlay-open], [role="dialog"], [role="alertdialog"]'));
      }

      function armRevealRestore() {
        if (!revealRestoreState) return;
        clearRevealRestoreTimer();
        const now = Date.now();
        const minRestoreAt = now + 500;
        const deadlineAt = now + 120000;
        let idleSince = 0;
        revealRestoreTimer = setInterval(() => {
          const time = Date.now();
          if (disposed) clearRevealRestoreTimer();
          else if (time >= deadlineAt) restoreRevealedNativeSidebar();
          else if (isNativeContextInteractionBusy()) idleSince = 0;
          else if (time >= minRestoreAt) {
            if (!idleSince) idleSince = time;
            else if (time - idleSince >= 450) restoreRevealedNativeSidebar();
          }
        }, 250);
      }

      function openFallbackCardContextMenu(card, ev) {
        const cid = card.getAttribute('data-cascade-id');
        if (!cid) return;
        const modSec = Number(card.getAttribute('data-mod-sec') || 0);
        const isUnr = card.getAttribute('data-unread') === 'true';
        const isActiveCard = card.getAttribute('data-attention') === 'active';
        const titleEl = card.querySelector ? card.querySelector('.ag-av-title') : null;
        const titleText = String((titleEl && titleEl.textContent) || '').trim();
        const s = getStrings();
        const menu = ensureOptionsMenu();
        if (!menu) return;
        hideTooltip();
        optionsOpen = true;
        menuMode = 'context';
        const optBtn = document.getElementById('ag-activity-options-btn');
        if (optBtn) optBtn.setAttribute('aria-expanded', 'false');
        menu.innerHTML =
          '<button type="button" class="ag-av-menu-item" role="menuitem" data-av-act="ctx-open" data-av-cid="' +
          escHtml(cid) +
          '" data-av-mod-sec="' +
          Math.floor(modSec) +
          '"><span>' +
          escHtml(isZhUi() ? '打开对话' : 'Open') +
          '</span></button>' +
          (!isActiveCard
            ? '<button type="button" class="ag-av-menu-item" role="menuitem" data-av-act="ctx-toggle-unread" data-av-cid="' +
              escHtml(cid) +
              '" data-av-is-unread="' +
              (isUnr ? 'true' : 'false') +
              '" data-av-mod-sec="' +
              Math.floor(modSec) +
              '"><span>' +
              escHtml(isUnr ? s.markAsRead : s.markAsUnread) +
              '</span></button>'
            : '') +
          '<div class="ag-av-menu-sep" role="separator"></div>' +
          '<button type="button" class="ag-av-menu-item" role="menuitem" data-av-act="ctx-copy-title" data-av-copy="' +
          escHtml(titleText) +
          '"><span>' +
          escHtml(isZhUi() ? '复制对话名称' : 'Copy Conversation Name') +
          '</span></button>' +
          '<button type="button" class="ag-av-menu-item" role="menuitem" data-av-act="ctx-copy-id" data-av-copy="' +
          escHtml(cid) +
          '"><span>' +
          escHtml(isZhUi() ? '复制对话 ID' : 'Copy Conversation ID') +
          '</span></button>';
        menu.setAttribute('role', 'menu');
        menu.hidden = false;
        try {
          const mRect = menu.getBoundingClientRect();
          const vw = window.innerWidth || 1200;
          const vh = window.innerHeight || 800;
          const x = Math.max(8, Math.min(vw - (mRect.width || 180) - 8, Number(ev.clientX || 0)));
          const y = Math.max(8, Math.min(vh - (mRect.height || 140) - 8, Number(ev.clientY || 0)));
          menu.style.left = Math.round(x) + 'px';
          menu.style.top = Math.round(y) + 'px';
        } catch {}
      }

      function dispatchCardContextMenu(nativeRow, cid, evMeta) {
        try {
          const Ctor = typeof MouseEvent === 'function' ? MouseEvent : Event;
          watchNativeRenameForRow(nativeRow, cid);
          revealedContextCid = cid;
          nativeRow.dispatchEvent(new Ctor('contextmenu', {
            ...evMeta, bubbles: true, cancelable: true, button: 2, buttons: 2, view: window
          }));
          armRevealRestore();
          return true;
        } catch {
          clearRenameWatch();
          return false;
        }
      }

      function cancelRevealFrames() {
        for (const id of revealFrames) {
          try {
            if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(id);
            else clearTimeout(id);
          } catch {}
        }
        revealFrames.clear();
      }

      function afterFrames(count, token, callback) {
        let id;
        let fired = false;
        const run = () => {
          fired = true;
          revealFrames.delete(id);
          if (disposed || token !== revealSeq || !isOpen) return;
          if (count > 1) afterFrames(count - 1, token, callback);
          else callback();
        };
        id = typeof requestAnimationFrame === 'function' ? requestAnimationFrame(run) : setTimeout(run, 16);
        if (!fired) revealFrames.add(id);
      }

      function revealAndForwardCardContextMenu(card, cid, evMeta, token) {
        const hints = resolveConversationProjectHints(cid, card);
        const triedSections = new Set();
        const triedHeaders = new Set();
        const triedPaginations = new Set();
        let steps = 0;

        const fallback = () => {
          openFallbackCardContextMenu(card, evMeta);
          restoreRevealedNativeSidebar();
        };
        const forwardIfMounted = () => {
          const row = findNativeConversationRow(cid);
          if (!row) return false;
          if (!dispatchCardContextMenu(row, cid, evMeta)) fallback();
          return true;
        };
        const waitForMount = (remaining) => afterFrames(1, token, () => {
          if (forwardIfMounted()) return;
          if (remaining > 1) waitForMount(remaining - 1);
          else fallback();
        });
        const step = () => {
          if (disposed || token !== revealSeq || !isOpen || forwardIfMounted()) return;
          const info = findNativeSidebarListFiber();
          if (!info || ++steps > 8) return fallback();
          const { listEl, props, virtualizer } = info;
          const items = props.items;
          const rowIdx = items.findIndex(it => it?.type === 'row' && it.cascadeId === cid);
          if (rowIdx >= 0) {
            ensureRevealRestoreState(listEl);
            const before = listEl.scrollTop;
            try { virtualizer?.scrollToIndex(rowIdx, { align: 'center' }); } catch {}
            if (listEl.scrollTop === before) listEl.scrollTop = Math.max(0, rowIdx * 36 - 200);
            // This branch only waits for mounting. It never retries the scroll.
            return waitForMount(4);
          }

          // A superseded click may have requested the same toggle before React committed it.
          const expand = (key, tried, expanded, toggle) => {
            tried.add(key);
            const saved = ensureRevealRestoreState(listEl)[expanded];
            if (!saved.has(key)) {
              saved.add(key);
              try { toggle(key); } catch { return fallback(); }
            }
            afterFrames(2, token, step);
          };
          const sectionKey = it => it.collapseId || it.sectionId || it.id;
          const sections = items.filter(it => it?.type === 'section-header' && it.isCollapsed &&
            sectionKey(it) && !triedSections.has(sectionKey(it)));
          const section = (hints.isPinned && sections.find(it => sectionKey(it) === 'pinned' || it.id === 'section-pinned')) ||
            (hints.isStandalone
              ? sections.find(it => sectionKey(it) === 'standalone' || it.id === 'section-standalone')
              : sections.find(it => sectionKey(it) === 'main-section-header' || it.id === 'main-section-header'));
          if (section && typeof props.onToggleSectionHeader === 'function') {
            return expand(sectionKey(section), triedSections, 'expandedSections', props.onToggleSectionHeader);
          }

          const headerKey = it => String(it.id || '').replace(/^header-/, '');
          const headers = items.filter(it => it?.type === 'header' && it.isCollapsed && headerKey(it) &&
            !triedHeaders.has(headerKey(it)));
          const header = headers.find(it => headerKey(it) === hints.projectId) ||
            (hints.workspaceLabel && headers.find(it => String(it.label || '').trim().toLowerCase() === hints.workspaceLabel.toLowerCase()));
          if (header && typeof props.onToggleCollapseSection === 'function') {
            return expand(headerKey(header), triedHeaders, 'expandedHeaders', props.onToggleCollapseSection);
          }

          const more = items.filter(it => it?.type === 'show-more' && it.groupId && !triedPaginations.has(it.groupId));
          const page = more.find(it => it.groupId === hints.projectId) ||
            (hints.isStandalone && more.find(it => ['standalone', 'outside-of-project'].includes(it.groupId))) ||
            more.find(it => revealRestoreState?.expandedHeaders.has(it.groupId)) || more[0];
          if (page && typeof props.onTogglePagination === 'function') {
            return expand(page.groupId, triedPaginations, 'expandedPaginations', props.onTogglePagination);
          }
          fallback();
        };
        step();
      }

      function forwardCardContextMenu(card, ev) {
        if (disposed || !card) return false;
        const cid = card.getAttribute('data-cascade-id');
        if (!cid) return false;
        const evMeta = {
          clientX: Number(ev.clientX || 0), clientY: Number(ev.clientY || 0),
          screenX: Number(ev.screenX || 0), screenY: Number(ev.screenY || 0)
        };
        ev.preventDefault();
        ev.stopPropagation();
        const token = ++revealSeq;
        cancelRevealFrames();
        closeOptionsMenu();
        hideTooltip();
        const row = findNativeConversationRow(cid);
        if (row) {
          if (dispatchCardContextMenu(row, cid, evMeta)) return true;
        } else if (findNativeSidebarListFiber()) {
          clearRevealRestoreTimer();
          revealAndForwardCardContextMenu(card, cid, evMeta, token);
          return true;
        }
        openFallbackCardContextMenu(card, evMeta);
        restoreRevealedNativeSidebar();
        return false;
      }

      /* ---------------- SVG Icons ---------------- */
      const SVG_FILTER =
        '<svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">' +
        '<path d="M3.25 5.5H16.75M5.75 10H14.25M8.25 14.5H11.75" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' +
        '</svg>';

      const SVG_SLIDERS =
        '<svg width="15" height="15" viewBox="0 0 20 20" fill="none" aria-hidden="true">' +
        '<path d="M3.5 6.25H7.5M11.5 6.25H16.5M3.5 13.75H10.5M14.5 13.75H16.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>' +
        '<circle cx="9.5" cy="6.25" r="2" stroke="currentColor" stroke-width="1.6"/>' +
        '<circle cx="12.5" cy="13.75" r="2" stroke="currentColor" stroke-width="1.6"/>' +
        '</svg>';

      // Authentic Codex Desktop eraser-badge icon (Clear read chats)
      const SVG_ERASER_BADGE =
        '<svg width="15" height="15" viewBox="0 0 20 20" fill="none" aria-hidden="true">' +
        '<path d="M11.2 4.1L15.9 8.8C16.7 9.6 16.7 10.9 15.9 11.7L11.8 15.8H6.4L4.1 13.5C3.3 12.7 3.3 11.4 4.1 10.6L8.3 4.1C9.1 3.3 10.4 3.3 11.2 4.1Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>' +
        '<path d="M7.2 8.2L11.8 12.8" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>' +
        '<circle cx="15.4" cy="15.2" r="2.7" fill="#3B82F6"/>' +
        '</svg>';

      const SVG_FOLDER =
        '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">' +
        '<path d="M2 4.5C2 3.67 2.67 3 3.5 3H6.15C6.55 3 6.93 3.16 7.21 3.44L8.15 4.38C8.34 4.56 8.59 4.67 8.85 4.67H12.5C13.33 4.67 14 5.34 14 6.17V11.5C14 12.33 13.33 13 12.5 13H3.5C2.67 13 2 12.33 2 11.5V4.5Z" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/>' +
        '</svg>';

      const SVG_CHECK =
        '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5L6.5 11.5L12.5 5"/></svg>';

      const SVG_RESET =
        '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 8A5.5 5.5 0 1 1 4.1 11.9"/><path d="M2.5 4.5V8H6"/></svg>';

      const SVG_MARK_UNREAD =
        '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="3.2" fill="currentColor"/></svg>';

      const SVG_MARK_READ =
        '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="3.4" stroke="currentColor" stroke-width="1.5"/></svg>';

      // Neutral gray rotating arc spinner for active/working sessions (distinct from the blue unread dot)
      const SVG_WORKING_SPINNER =
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
        '<path opacity="0.28" d="M18 12C18 8.68629 15.3137 6 12 6C8.68629 6 6 8.68629 6 12C6 15.3137 8.68629 18 12 18C15.3137 18 18 15.3137 18 12ZM20 12C20 16.4183 16.4183 20 12 20C7.58172 20 4 16.4183 4 12C4 7.58172 7.58172 4 12 4C16.4183 4 20 7.58172 20 12Z" fill="currentColor"/>' +
        '<path d="M12 4C16.4183 4 20 7.58172 20 12C20 16.4183 16.4183 20 12 20C7.58172 20 4 16.4183 4 12H6C6 15.3137 8.68629 18 12 18C15.3137 18 18 15.3137 18 12C18 8.68629 15.3137 6 12 6V4Z" fill="currentColor"/>' +
        '</svg>';

      // Antigravity-native background task running terminal icon (>_ with gently blinking caret)
      const SVG_TASK_RUNNING =
        '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M3.7 5.2L6.7 8L3.7 10.8"/>' +
        '<path class="ag-av-task-caret" d="M8.3 10.8H12.3"/>' +
        '</svg>';

      /* ---------------- Tooltip ---------------- */
      function ensureTooltipEl() {
        let tt = document.getElementById('ag-activity-tooltip');
        if (!tt && document.body) {
          tt = document.createElement('div');
          tt.id = 'ag-activity-tooltip';
          tt.setAttribute('role', 'tooltip');
          document.body.appendChild(tt);
        }
        return tt;
      }

      function showTooltip(anchorEl, labelText, kbdText) {
        if (!anchorEl) return;
        if (tooltipHideTimer) {
          clearTimeout(tooltipHideTimer);
          tooltipHideTimer = null;
        }
        const tt = ensureTooltipEl();
        if (!tt) return;
        tt.innerHTML =
          '<span>' +
          escHtml(labelText) +
          '</span>' +
          (kbdText ? '<span class="ag-av-kbd">' + escHtml(kbdText) + '</span>' : '');
        tt.setAttribute('data-open', 'true');
        try {
          const rect = anchorEl.getBoundingClientRect();
          const ttRect = tt.getBoundingClientRect();
          const vw = window.innerWidth || 1200;
          const left = Math.max(8, Math.min(vw - ttRect.width - 8, rect.left + rect.width / 2 - ttRect.width / 2));
          const top = rect.bottom + 8;
          tt.style.left = Math.round(left) + 'px';
          tt.style.top = Math.round(top) + 'px';
        } catch {}
      }

      function hideTooltip() {
        const tt = document.getElementById('ag-activity-tooltip');
        if (tt) tt.removeAttribute('data-open');
      }

      /* ---------------- Options Popover Menu ---------------- */
      function closeOptionsMenu() {
        optionsOpen = false;
        menuMode = '';
        const menu = document.getElementById('ag-activity-options-menu');
        if (menu) {
          menu.hidden = true;
          menu.removeAttribute('role');
        }
        const btn = document.getElementById('ag-activity-options-btn');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      }

      function ensureOptionsMenu() {
        let menu = document.getElementById('ag-activity-options-menu');
        if (!menu && document.body) {
          menu = document.createElement('div');
          menu.id = 'ag-activity-options-menu';
          menu.hidden = true;
          menu.addEventListener('click', (ev) => {
            const target = ev.target && ev.target.closest ? ev.target.closest('button[data-av-act]') : null;
            if (!target || target.disabled) return;
            ev.preventDefault();
            ev.stopPropagation();
            const act = target.getAttribute('data-av-act');
            if (act === 'toggle-showPriority') {
              savePrefs(Object.assign({}, prefs, { showPriority: !prefs.showPriority }));
            } else if (act === 'toggle-unreadOnly') {
              savePrefs(Object.assign({}, prefs, { unreadOnly: !prefs.unreadOnly }));
            } else if (act === 'toggle-showPinned') {
              savePrefs(Object.assign({}, prefs, { showPinned: !prefs.showPinned }));
            } else if (act === 'toggle-showScheduled') {
              savePrefs(Object.assign({}, prefs, { showScheduled: !prefs.showScheduled }));
            } else if (act === 'restore-defaults') {
              savePrefs(AG_ACTIVITY_DEFAULT_PREFS);
              saveSectionOrderMap({});
              clearReadChatsInPriority();
            } else if (act === 'reset-order') {
              saveSectionOrderMap({});
              closeOptionsMenu();
            } else if (act === 'mark-all-read') {
              markAllPriorityRead();
              closeOptionsMenu();
            } else if (act === 'ctx-open') {
              const cid = target.getAttribute('data-av-cid');
              const modSec = Number(target.getAttribute('data-av-mod-sec') || 0);
              closeOptionsMenu();
              navigateToConversation(cid, modSec);
              return;
            } else if (act === 'ctx-toggle-unread') {
              const cid = target.getAttribute('data-av-cid');
              const isUnr = target.getAttribute('data-av-is-unread') === 'true';
              const modSec = Number(target.getAttribute('data-av-mod-sec') || 0);
              closeOptionsMenu();
              toggleManualUnread(cid, isUnr, modSec);
              return;
            } else if (act === 'ctx-copy-title' || act === 'ctx-copy-id') {
              const val = target.getAttribute('data-av-copy') || '';
              closeOptionsMenu();
              try {
                if (val && typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
                  void navigator.clipboard.writeText(val).catch(() => {});
                }
              } catch {}
              return;
            }
            lastRenderSig = '';
            renderNow();
            if (optionsOpen && menuMode === 'options') renderOptionsMenuContent();
          });
          document.body.appendChild(menu);
        }
        return menu;
      }

      let lastGroupedState = null;

      function renderOptionsMenuContent() {
        const menu = ensureOptionsMenu();
        if (!menu) return;
        const s = getStrings();
        const hasOrder = hasCustomSectionOrder();
        const showReset = !isDefaultActivityPrefs(prefs) || hasOrder;
        const unreadCnt = lastGroupedState ? lastGroupedState.eligibleUnreadCount : 0;

        const mkCheckRow = (act, label, checked) =>
          '<button type="button" class="ag-av-menu-item" role="menuitemcheckbox" aria-checked="' +
          (checked ? 'true' : 'false') +
          '" data-av-act="' +
          act +
          '">' +
          '<span>' +
          escHtml(label) +
          '</span>' +
          '<span class="ag-av-menu-check">' +
          (checked ? SVG_CHECK : '') +
          '</span>' +
          '</button>';

        menu.innerHTML =
          '<div class="ag-av-menu-head">' +
          '<span>' +
          escHtml(s.showSection) +
          '</span>' +
          (showReset
            ? '<button type="button" class="ag-av-menu-reset" data-av-act="restore-defaults" title="' +
              escHtml(s.restoreDefaults) +
              '" aria-label="' +
              escHtml(s.restoreDefaults) +
              '">' +
              SVG_RESET +
              '</button>'
            : '') +
          '</div>' +
          mkCheckRow('toggle-showPriority', s.showPriority, prefs.showPriority) +
          mkCheckRow('toggle-unreadOnly', s.unreadOnly, prefs.unreadOnly) +
          mkCheckRow('toggle-showPinned', s.showPinned, prefs.showPinned) +
          mkCheckRow('toggle-showScheduled', s.showScheduled, prefs.showScheduled) +
          '<div class="ag-av-menu-sep" role="separator"></div>' +
          '<button type="button" class="ag-av-menu-item" role="menuitem" data-av-act="mark-all-read"' +
          (unreadCnt === 0 ? ' disabled' : '') +
          '>' +
          '<span>' +
          escHtml(s.markAllRead) +
          '</span>' +
          '</button>' +
          (hasOrder
            ? '<button type="button" class="ag-av-menu-item" role="menuitem" data-av-act="reset-order">' +
              '<span>' +
              escHtml(s.resetOrder) +
              '</span>' +
              '</button>'
            : '');
      }

      function toggleOptionsMenu(anchorBtn) {
        if (!anchorBtn) return;
        const menu = ensureOptionsMenu();
        if (!menu) return;
        if (optionsOpen && menuMode === 'options' && !menu.hidden) {
          closeOptionsMenu();
          return;
        }
        hideTooltip();
        optionsOpen = true;
        menuMode = 'options';
        renderOptionsMenuContent();
        menu.setAttribute('role', 'menu');
        menu.hidden = false;
        anchorBtn.setAttribute('aria-expanded', 'true');
        try {
          const rect = anchorBtn.getBoundingClientRect();
          const mRect = menu.getBoundingClientRect();
          const vw = window.innerWidth || 1200;
          const vh = window.innerHeight || 800;
          let left = rect.right - mRect.width;
          if (left < 8) left = rect.left;
          left = Math.max(8, Math.min(vw - mRect.width - 8, left));
          let top = rect.bottom + 6;
          if (top + mRect.height > vh - 8) {
            top = Math.max(8, rect.top - mRect.height - 6);
          }
          menu.style.left = Math.round(left) + 'px';
          menu.style.top = Math.round(top) + 'px';
        } catch {}
      }

      /* ---------------- Priority Session Actions ---------------- */
      function clearReadChatsInPriority() {
        if (disposed) return;
        const { items } = collectConversations();
        const nextHeld = new Set();
        for (let i = 0; i < items.length; i++) {
          const st = classifyConversationAttention(items[i]);
          if (st !== 'idle') {
            nextHeld.add(items[i].id);
          } else if (heldPriorityIds.has(items[i].id)) {
            clearedReadIds.add(items[i].id);
          }
        }
        heldPriorityIds = nextHeld;
        lastRenderSig = '';
        renderNow();
      }

      function markAllPriorityRead() {
        if (disposed) return;
        const { items } = collectConversations();
        for (let i = 0; i < items.length; i++) {
          const it = items[i];
          if (!it || !it.id || it.isArchived) continue;
          if (it.isScheduled && !prefs.showScheduled) continue;
          if (it.isUnread && !it.isActive) {
            markConversationRead(it.id, it.modSec);
            if (prefs.showPriority && !(prefs.showPinned && it.isPinned)) {
              heldPriorityIds.add(it.id);
              clearedReadIds.delete(it.id);
            }
          }
        }
        lastRenderSig = '';
        renderNow();
      }

      function isSidebarCollapsed() {
        try {
          const st = cachedStore && cachedStore.getState ? cachedStore.getState() : null;
          if (st && st.sideBar && typeof st.sideBar.isOpen === 'boolean') {
            return st.sideBar.isOpen === false;
          }
        } catch {}
        try {
          const listEl = document.querySelector('[data-testid="conversation-list-sidebar"]');
          if (listEl && typeof listEl.getBoundingClientRect === 'function') {
            const rect = listEl.getBoundingClientRect();
            if (rect && rect.width > 0 && rect.right <= 4) return true;
          }
        } catch {}
        return false;
      }

      function expandSidebarIfCollapsed() {
        if (!isSidebarCollapsed()) return false;
        try {
          const toggleBtn = document.querySelector('[data-testid="sidebar-toggle"]');
          if (toggleBtn && typeof toggleBtn.click === 'function') {
            toggleBtn.click();
            return true;
          }
        } catch {}
        return false;
      }

      function setActivityOpen(nextOpen, opts = null) {
        if (disposed) return;
        const targetOpen = Boolean(nextOpen);
        const preserveSessionState = Boolean(opts && opts.preserveSessionState);
        if (targetOpen && isOpen && isSidebarCollapsed()) {
          expandSidebarIfCollapsed();
          lastRenderSig = '';
          lastToggleSig = '';
          renderNow();
          return;
        }
        if (targetOpen === isOpen) return;
        isOpen = targetOpen;
        window.__ag_activity_open = isOpen;
        closeOptionsMenu();
        hideTooltip();

        if (isOpen) {
          if (!preserveSessionState) {
            visibleLimit = PAGE_STEP;
            clearedReadIds = new Set();
            heldPriorityIds = new Set();
          }
          const { items } = collectConversations();
          for (let i = 0; i < items.length; i++) {
            const st = classifyConversationAttention(items[i]);
            if (st !== 'idle') heldPriorityIds.add(items[i].id);
          }
          // If Antigravity's sidebar is currently collapsed, expand it so Activity View is visible
          expandSidebarIfCollapsed();
        } else {
          dragState = null;
          pendingRenderAfterDrag = false;
          const panel = document.getElementById('ag-activity-view');
          if (panel) {
            try {
              panel.removeAttribute('data-dragging');
              const marked = panel.querySelectorAll
                ? panel.querySelectorAll('.ag-av-card[data-dragging], .ag-av-card[data-drop-pos]')
                : [];
              for (let i = 0; i < marked.length; i++) {
                marked[i].removeAttribute('data-dragging');
                marked[i].removeAttribute('data-drop-pos');
              }
            } catch {}
          }
          if (!preserveSessionState) {
            revealSeq++;
            cancelRevealFrames();
            if (!isNativeContextInteractionBusy()) restoreRevealedNativeSidebar();
            else if (revealRestoreTimer === null) armRevealRestore();
            clearRenameWatch();
            activeInlineRename = false;
            pendingRenderAfterRename = false;
            heldPriorityIds = new Set();
            clearedReadIds = new Set();
          }
        }

        if (document.documentElement) {
          if (isOpen) {
            document.documentElement.setAttribute('data-ag-activity-open', 'true');
          } else {
            document.documentElement.removeAttribute('data-ag-activity-open');
          }
        }
        lastRenderSig = '';
        lastToggleSig = '';
        syncPollTimer();
        renderNow();
      }

      function toggleActivityView() {
        if (disposed) return;
        if (isOpen && isSidebarCollapsed()) {
          setActivityOpen(true);
          return;
        }
        setActivityOpen(!isOpen);
      }

      const onActivityPrefsSync = (nextPrefs) => {
        if (disposed || !nextPrefs || typeof nextPrefs !== 'object') return;
        prefs = normalizeActivityPrefs(nextPrefs);
        writeJsonStorage(PREFS_STORAGE_KEY, prefs);
        lastRenderSig = '';
        scheduleRender();
        if (optionsOpen && menuMode === 'options') renderOptionsMenuContent();
      };
      const getActivityViewState = () => ({
        open: isOpen,
        prefs: Object.assign({}, prefs),
        visibleLimit,
        previewCount: previewCache.size,
        sectionOrder: Object.assign({}, sectionOrderMap)
      });
      const ownedGlobals = {
        __ag_toggle_activity_view: toggleActivityView,
        __ag_set_activity_view_open: setActivityOpen,
        __ag_on_activity_previews: onActivityPreviews,
        __ag_on_activity_prefs_sync: onActivityPrefsSync,
        __ag_get_activity_view_state: getActivityViewState
      };
      window.__ag_toggle_activity_view = toggleActivityView;
      window.__ag_set_activity_view_open = setActivityOpen;
      window.__ag_on_activity_prefs_sync = onActivityPrefsSync;
      window.__ag_get_activity_view_state = getActivityViewState;

      /* ---------------- DOM Mounting (Self-Healing) ---------------- */
      function ensureToggleButton() {
        const searchBtn = document.querySelector('[data-testid="sidebar-search-button"]');
        const toggleSidebarBtn = document.querySelector('[data-testid="sidebar-toggle"]');
        const parent =
          (searchBtn && searchBtn.parentElement) ||
          (toggleSidebarBtn && toggleSidebarBtn.parentElement);
        if (!parent) return null;

        let btn = document.getElementById('ag-activity-toggle-btn');
        if (!btn) {
          btn = document.createElement('button');
          btn.type = 'button';
          btn.id = 'ag-activity-toggle-btn';
          btn.setAttribute('data-testid', 'ag-activity-toggle-button');
          btn.addEventListener('click', (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            toggleActivityView();
          });
          btn.addEventListener('mouseenter', () => {
            const s = getStrings();
            showTooltip(btn, isOpen ? s.turnOffActivityView : s.activityView, shortcutBadgeText);
          });
          btn.addEventListener('mouseleave', hideTooltip);
          btn.addEventListener('focus', () => {
            const s = getStrings();
            showTooltip(btn, isOpen ? s.turnOffActivityView : s.activityView, shortcutBadgeText);
          });
          btn.addEventListener('blur', hideTooltip);
        }

        if (searchBtn && searchBtn.parentElement === parent) {
          if (btn.parentElement !== parent || btn.nextElementSibling !== searchBtn) {
            try {
              parent.insertBefore(btn, searchBtn);
            } catch {
              return null;
            }
          }
        } else if (btn.parentElement !== parent) {
          try {
            parent.appendChild(btn);
          } catch {
            return null;
          }
        }
        return btn;
      }

      function ensurePanelContainer() {
        const listEl = document.querySelector('[data-testid="conversation-list-sidebar"]');
        const parent = listEl && listEl.parentElement;
        if (!listEl || !parent) return null;

        let panel = document.getElementById('ag-activity-view');
        if (!panel) {
          panel = document.createElement('div');
          panel.id = 'ag-activity-view';
          panel.setAttribute('role', 'region');
          panel.setAttribute('aria-label', getStrings().activityView);
          panel.addEventListener('click', (ev) => {
            const optBtn = ev.target && ev.target.closest ? ev.target.closest('#ag-activity-options-btn') : null;
            if (optBtn) {
              ev.preventDefault();
              ev.stopPropagation();
              toggleOptionsMenu(optBtn);
              return;
            }
            const clearBtn = ev.target && ev.target.closest ? ev.target.closest('#ag-activity-clear-read-btn') : null;
            if (clearBtn) {
              ev.preventDefault();
              ev.stopPropagation();
              hideTooltip();
              clearReadChatsInPriority();
              return;
            }
            const moreBtn = ev.target && ev.target.closest ? ev.target.closest('.ag-av-more-btn') : null;
            if (moreBtn) {
              ev.preventDefault();
              ev.stopPropagation();
              visibleLimit += PAGE_STEP;
              lastRenderSig = '';
              renderNow();
              return;
            }
            const toggleUnreadBtn =
              ev.target && ev.target.closest ? ev.target.closest('[data-av-toggle-unread]') : null;
            if (toggleUnreadBtn) {
              ev.preventDefault();
              ev.stopPropagation();
              const cid = toggleUnreadBtn.getAttribute('data-av-toggle-unread');
              const isUnr = toggleUnreadBtn.getAttribute('data-av-is-unread') === 'true';
              const modSec = Number(toggleUnreadBtn.getAttribute('data-av-mod-sec') || 0);
              toggleManualUnread(cid, isUnr, modSec);
              return;
            }
            const card = ev.target && ev.target.closest ? ev.target.closest('.ag-av-card[data-cascade-id]') : null;
            if (card) {
              if (Date.now() - lastDragEndAt < 180) return;
              if (card.getAttribute && card.getAttribute('data-renaming') === 'true') return;
              ev.preventDefault();
              ev.stopPropagation();
              const cid = card.getAttribute('data-cascade-id');
              const modSec = Number(card.getAttribute('data-mod-sec') || 0);
              navigateToConversation(cid, modSec);
            }
          });
          const clearDropIndicators = () => {
            try {
              const marked = panel.querySelectorAll ? panel.querySelectorAll('.ag-av-card[data-drop-pos]') : [];
              for (let i = 0; i < marked.length; i++) {
                marked[i].removeAttribute('data-drop-pos');
              }
            } catch {}
          };
          const finishDrag = (forceRender) => {
            const hadPending = pendingRenderAfterDrag;
            dragState = null;
            pendingRenderAfterDrag = false;
            clearDropIndicators();
            try {
              panel.removeAttribute('data-dragging');
              const draggingCards = panel.querySelectorAll ? panel.querySelectorAll('.ag-av-card[data-dragging]') : [];
              for (let i = 0; i < draggingCards.length; i++) {
                draggingCards[i].removeAttribute('data-dragging');
              }
            } catch {}
            if (forceRender || hadPending) {
              lastRenderSig = '';
              renderNow();
            }
          };
          panel.addEventListener('dragstart', (ev) => {
            if (ev.target && ev.target.closest && ev.target.closest('.ag-av-card-action-btn, button, input, textarea')) {
              if (typeof ev.preventDefault === 'function') ev.preventDefault();
              return;
            }
            const card = ev.target && ev.target.closest ? ev.target.closest('.ag-av-card[data-cascade-id]') : null;
            if (!card || card.getAttribute('data-renaming') === 'true') return;
            const cid = card.getAttribute('data-cascade-id');
            const sectionKey = card.getAttribute('data-section-key');
            const fullIds =
              (lastGroupedState &&
                lastGroupedState.fullSectionIdsByKey &&
                lastGroupedState.fullSectionIdsByKey[sectionKey]) ||
              [];
            if (!cid || !sectionKey || fullIds.length <= 1) {
              if (typeof ev.preventDefault === 'function') ev.preventDefault();
              return;
            }
            hideTooltip();
            closeOptionsMenu();
            dragState = { cid, sectionKey, targetCid: '', position: '' };
            pendingRenderAfterDrag = false;
            panel.setAttribute('data-dragging', 'true');
            card.setAttribute('data-dragging', 'true');
            try {
              if (ev.dataTransfer) {
                ev.dataTransfer.effectAllowed = 'move';
                if (typeof ev.dataTransfer.setData === 'function') {
                  ev.dataTransfer.setData('text/plain', cid);
                }
              }
            } catch {}
          });
          panel.addEventListener('dragover', (ev) => {
            if (!dragState) return;
            const card = ev.target && ev.target.closest ? ev.target.closest('.ag-av-card[data-cascade-id]') : null;
            if (!card) {
              clearDropIndicators();
              dragState.targetCid = '';
              dragState.position = '';
              return;
            }
            const targetCid = card.getAttribute('data-cascade-id');
            const targetSection = card.getAttribute('data-section-key');
            if (!targetCid || targetSection !== dragState.sectionKey || targetCid === dragState.cid) {
              clearDropIndicators();
              dragState.targetCid = '';
              dragState.position = '';
              return;
            }
            if (typeof ev.preventDefault === 'function') ev.preventDefault();
            try {
              if (ev.dataTransfer) ev.dataTransfer.dropEffect = 'move';
            } catch {}
            let pos = 'before';
            try {
              const rect = typeof card.getBoundingClientRect === 'function' ? card.getBoundingClientRect() : null;
              if (rect && Number.isFinite(ev.clientY) && rect.height > 0) {
                pos = ev.clientY >= rect.top + rect.height / 2 ? 'after' : 'before';
              }
            } catch {}
            if (dragState.targetCid !== targetCid || dragState.position !== pos) {
              clearDropIndicators();
              card.setAttribute('data-drop-pos', pos);
              dragState.targetCid = targetCid;
              dragState.position = pos;
            }
          });
          panel.addEventListener('dragleave', (ev) => {
            if (!dragState) return;
            const card = ev.target && ev.target.closest ? ev.target.closest('.ag-av-card[data-drop-pos]') : null;
            if (card && !(ev.relatedTarget && typeof card.contains === 'function' && card.contains(ev.relatedTarget))) {
              card.removeAttribute('data-drop-pos');
            }
          });
          panel.addEventListener('drop', (ev) => {
            if (!dragState) return;
            const card = ev.target && ev.target.closest ? ev.target.closest('.ag-av-card[data-cascade-id]') : null;
            const targetCid = card ? card.getAttribute('data-cascade-id') : dragState.targetCid;
            const targetSection = card ? card.getAttribute('data-section-key') : dragState.sectionKey;
            if (!targetCid || targetSection !== dragState.sectionKey || targetCid === dragState.cid) {
              finishDrag(false);
              return;
            }
            if (typeof ev.preventDefault === 'function') ev.preventDefault();
            if (typeof ev.stopPropagation === 'function') ev.stopPropagation();
            let pos = dragState.position || 'before';
            try {
              const rect = card && typeof card.getBoundingClientRect === 'function' ? card.getBoundingClientRect() : null;
              if (rect && Number.isFinite(ev.clientY) && rect.height > 0) {
                pos = ev.clientY >= rect.top + rect.height / 2 ? 'after' : 'before';
              }
            } catch {}
            const fullIds =
              (lastGroupedState &&
                lastGroupedState.fullSectionIdsByKey &&
                lastGroupedState.fullSectionIdsByKey[dragState.sectionKey]) ||
              [];
            const nextIds = reorderActivitySectionIds(fullIds, dragState.cid, targetCid, pos);
            lastDragEndAt = Date.now();
            if (nextIds) {
              const nextMap = Object.assign({}, sectionOrderMap, { [dragState.sectionKey]: nextIds });
              saveSectionOrderMap(nextMap);
              finishDrag(true);
            } else {
              finishDrag(false);
            }
          });
          panel.addEventListener('dragend', () => {
            if (!dragState) return;
            lastDragEndAt = Date.now();
            finishDrag(false);
          });
          panel.addEventListener('contextmenu', (ev) => {
            const card = ev.target && ev.target.closest ? ev.target.closest('.ag-av-card[data-cascade-id]') : null;
            if (card) {
              forwardCardContextMenu(card, ev);
            }
          });
          panel.addEventListener('mouseover', (ev) => {
            const btn =
              ev.target && ev.target.closest
                ? ev.target.closest('#ag-activity-options-btn, #ag-activity-clear-read-btn')
                : null;
            if (btn) {
              const tip = btn.getAttribute('data-av-tip');
              if (tip) showTooltip(btn, tip, '');
            }
          });
          panel.addEventListener('mouseout', (ev) => {
            const btn =
              ev.target && ev.target.closest
                ? ev.target.closest('#ag-activity-options-btn, #ag-activity-clear-read-btn')
                : null;
            if (btn && !(ev.relatedTarget && typeof btn.contains === 'function' && btn.contains(ev.relatedTarget))) {
              hideTooltip();
            }
          });
        }
        if (panel.parentElement !== parent) {
          try {
            parent.appendChild(panel);
          } catch {
            return null;
          }
        }
        return panel;
      }

      /* ---------------- Lightweight Closed-State Attention Scan ---------------- */
      function computeClosedAttentionFast() {
        ensureStoreSubscription();
        if (cachedStore && typeof cachedStore.getState === 'function') {
          try {
            const st = cachedStore.getState() || {};
            const ts = st.trajectorySummaries || {};
            const summaries = ts.summaries || {};
            const idx = ts.indexes || {};
            const topLevelKeys =
              idx.topLevel && typeof idx.topLevel === 'object'
                ? Object.keys(idx.topLevel)
                : Object.keys(summaries);
            const activeMap = idx.active || {};
            const archivedMap = idx.archived || {};
            const serverUnreadMap = idx.serverUnread || {};
            const waitingMap = idx.hasWaitingSteps || {};
            const localViews = (st.conversation && st.conversation.localLastViewedTimes) || {};
            const selectedCid = getCurrentSelectedCascadeId(st);

            let foundAttention = false;
            let readTimesDirty = false;
            let manualUnreadDirty = false;
            for (let i = 0; i < topLevelKeys.length; i++) {
              const id = topLevelKeys[i];
              const s = summaries[id];
              if (!s || typeof s !== 'object') continue;
              const curSrvUnread = Boolean(serverUnreadMap[id]);
              if (prevServerUnread.has(id)) {
                const wasSrvUnread = prevServerUnread.get(id);
                if (!wasSrvUnread && curSrvUnread && Object.prototype.hasOwnProperty.call(localReadTimes, id)) {
                  delete localReadTimes[id];
                  readTimesDirty = true;
                } else if (wasSrvUnread && !curSrvUnread && Object.prototype.hasOwnProperty.call(manualUnreadMap, id)) {
                  delete manualUnreadMap[id];
                  manualUnreadDirty = true;
                }
              }
              prevServerUnread.set(id, curSrvUnread);
              if (foundAttention) continue;
              if (archivedMap[id]) continue;
              const isScheduled = Boolean(
                Number(s.source) === 2 ||
                  (s.annotations && Array.isArray(s.annotations.tags) && s.annotations.tags.includes('scheduled'))
              );
              if (isScheduled && !prefs.showScheduled) continue;

              const waitingCount = Array.isArray(s.waitingSteps) ? s.waitingSteps.length : 0;
              const openCardCount = Number(s.openCardCount || 0);
              if (waitingMap[id] || waitingCount > 0 || openCardCount > 0) {
                foundAttention = true;
                continue;
              }
              const previewRec = previewCache.get(id) || null;
              if (s.interrupted || (previewRec && previewRec.hasError)) {
                foundAttention = true;
                continue;
              }
              const isActive = Boolean(
                Number(s.status) === 2 ||
                  s.hasActiveChildren ||
                  s.hasRunningSubagents ||
                  s.notFullyIdle ||
                  s.hasActivity ||
                  Number(s.backgroundTaskCount || 0) > 0 ||
                  activeMap[id]
              );
              if (isActive) continue;
              if (manualUnreadMap[id]) {
                foundAttention = true;
                continue;
              }
              if (id === selectedCid) continue;
              const modMs = parseActivityTimestampMs(s.lastModifiedTime) || parseActivityTimestampMs(s.createdTime);
              const modSec = modMs / 1000;
              const pluginReadSec = Number(localReadTimes[id] || 0);
              const locallyMarkedRead = pluginReadSec > 0 && (modSec <= 0 || pluginReadSec >= modSec + 0.5);
              if (curSrvUnread && !locallyMarkedRead) {
                foundAttention = true;
                continue;
              }
              const serverViewSec = parseActivityTimestampMs(s.annotations && s.annotations.lastUserViewTime) / 1000;
              const appLocalViewSec = parseActivityTimestampMs(localViews[id]) / 1000;
              const effectiveViewSec = Math.max(serverViewSec, appLocalViewSec, pluginReadSec);
              if (modSec > 0 && effectiveViewSec > 0 && modSec > effectiveViewSec + 1) {
                foundAttention = true;
              }
            }
            if (readTimesDirty) writeJsonStorage(READ_TIMES_STORAGE_KEY, localReadTimes);
            if (manualUnreadDirty) writeJsonStorage(MANUAL_UNREAD_STORAGE_KEY, manualUnreadMap);
            return foundAttention;
          } catch {}
        }
        return Object.keys(manualUnreadMap || {}).length > 0;
      }

      function updateToggleButton(hasAnyAttention, s, isZh) {
        const toggleBtn = ensureToggleButton();
        if (!toggleBtn) return;
        const toggleSig = `${isOpen}|${hasAnyAttention}|${isZh}`;
        if (toggleSig !== lastToggleSig) {
          lastToggleSig = toggleSig;
          const label = isOpen ? s.turnOffActivityView : s.activityView;
          toggleBtn.setAttribute('aria-label', label);
          toggleBtn.setAttribute('aria-pressed', isOpen ? 'true' : 'false');
          toggleBtn.setAttribute('data-active', isOpen ? 'true' : 'false');
          toggleBtn.innerHTML =
            SVG_FILTER +
            (!isOpen && hasAnyAttention ? '<span class="ag-av-toggle-dot" aria-hidden="true"></span>' : '');
        }
      }

      /* ---------------- Render ---------------- */
      function renderNow() {
        if (disposed) return;
        const s = getStrings();
        const isZh = isZhUi();

        if (document.documentElement) {
          if (isOpen) {
            document.documentElement.setAttribute('data-ag-activity-open', 'true');
          } else {
            document.documentElement.removeAttribute('data-ag-activity-open');
          }
        }

        // Fast path when Activity View is closed: skip full collection, sorting, and daily grouping
        if (!isOpen) {
          const hasAnyAttention = computeClosedAttentionFast();
          updateToggleButton(hasAnyAttention, s, isZh);
          return;
        }

        const { items } = collectConversations();

        // Merge newly arriving non-idle items into heldPriorityIds while open
        for (let i = 0; i < items.length; i++) {
          const st = classifyConversationAttention(items[i]);
          if (st !== 'idle') {
            heldPriorityIds.add(items[i].id);
            clearedReadIds.delete(items[i].id);
          }
        }

        const grouped = groupActivitySections({
          items,
          heldPriorityIds,
          clearedReadIds,
          sectionOrderMap,
          prefs,
          nowMs: Date.now(),
          visibleLimit
        });
        lastGroupedState = grouped;

        updateToggleButton(grouped.hasAnyAttention, s, isZh);

        const panel = ensurePanelContainer();
        if (!panel) return;

        // Pause DOM replacement while user is actively dragging or renaming inline
        if (dragState) {
          pendingRenderAfterDrag = true;
          return;
        }
        if (activeInlineRename) {
          pendingRenderAfterRename = true;
          return;
        }

        // Request previews from daemon for currently visible cards (and immediately refresh if modSec advanced)
        if (grouped.visibleItems.length > 0) {
          requestDaemonPreviews(grouped.visibleItems, false);
        }

        const optionsMenuOpen = Boolean(optionsOpen && menuMode === 'options');
        const renderSig = JSON.stringify({
          isZh,
          prefs,
          optionsMenuOpen,
          hasHeldRead: grouped.hasHeldReadInPriority,
          hasMore: grouped.hasMore,
          sections: grouped.sections.map((sec) => ({
            k: sec.kind,
            d: sec.dayStart,
            r: sec.relativeDay,
            items: sec.items.map((it) => [
              it.id,
              it.title,
              it.workspaceLabel,
              it.previewText,
              it.attentionState,
              it.activeKind || '',
              it.backgroundTaskCount || 0,
              it.isSelected,
              it.isUnread
            ])
          }))
        });

        if (renderSig === lastRenderSig) return;
        lastRenderSig = renderSig;

        const headerActionsHtml =
          '<div class="ag-av-hdr-actions">' +
          '<button type="button" id="ag-activity-options-btn" class="ag-av-icon-btn" aria-haspopup="menu" aria-expanded="' +
          (optionsMenuOpen ? 'true' : 'false') +
          '" aria-label="' +
          escHtml(s.optionsLabel) +
          '" data-av-tip="' +
          escHtml(s.optionsLabel) +
          '" data-active="' +
          (prefs.unreadOnly ? 'true' : 'false') +
          '">' +
          SVG_SLIDERS +
          '</button>' +
          (grouped.hasHeldReadInPriority
            ? '<button type="button" id="ag-activity-clear-read-btn" class="ag-av-icon-btn" aria-label="' +
              escHtml(s.clearReadChats) +
              '" data-av-tip="' +
              escHtml(s.clearReadChats) +
              '">' +
              SVG_ERASER_BADGE +
              '</button>'
            : '') +
          '</div>';

        const renderIndicatorHtml = (it) => {
          if (it.attentionState === 'idle') return '';
          if (it.attentionState === 'active') {
            if (it.activeKind === 'task') {
              const cnt = Number(it.backgroundTaskCount || 0);
              const tip =
                cnt > 0
                  ? isZh
                    ? `${cnt} 个后台任务运行中`
                    : `${cnt} ${cnt === 1 ? 'task' : 'tasks'} running`
                  : s.taskRunningTip;
              return (
                '<span class="ag-av-indicator ag-av-indicator-task" data-state="active" data-active-kind="task" role="status" title="' +
                escHtml(tip) +
                '" aria-label="' +
                escHtml(tip) +
                '">' +
                SVG_TASK_RUNNING +
                '</span>'
              );
            }
            return (
              '<span class="ag-av-indicator ag-av-indicator-working" data-state="active" data-active-kind="working" role="status" title="' +
              escHtml(s.workingTip) +
              '" aria-label="' +
              escHtml(s.workingTip) +
              '">' +
              SVG_WORKING_SPINNER +
              '</span>'
            );
          }
          const dotTip =
            it.attentionState === 'waiting'
              ? s.waitingTip
              : it.attentionState === 'error'
              ? s.errorTip
              : s.unreadTipLabel;
          return (
            '<span class="ag-av-dot" data-state="' +
            escHtml(it.attentionState) +
            '" title="' +
            escHtml(dotTip) +
            '" aria-label="' +
            escHtml(dotTip) +
            '"></span>'
          );
        };

        const renderCardHtml = (it, sectionKey, canDrag) => {
          const isCardUnread = it.attentionState === 'unread';
          const unreadTip = isCardUnread ? s.markAsRead : s.markAsUnread;
          const secondaryHtml = it.previewText
            ? '<div class="ag-av-preview">' + escHtml(it.previewText) + '</div>'
            : '<div class="ag-av-fallback">' +
              SVG_FOLDER +
              '<span class="ag-av-fallback-label">' +
              escHtml(it.workspaceLabel || (isZh ? '项目外' : 'Outside of Project')) +
              '</span></div>';

          return (
            '<div class="ag-av-card" role="listitem" tabindex="0"' +
            (canDrag ? ' draggable="true"' : '') +
            ' data-section-key="' +
            escHtml(sectionKey) +
            '" data-cascade-id="' +
            escHtml(it.id) +
            '" data-selected="' +
            (it.isSelected ? 'true' : 'false') +
            '" data-unread="' +
            (isCardUnread ? 'true' : 'false') +
            '" data-attention="' +
            escHtml(it.attentionState) +
            '" data-mod-sec="' +
            Math.floor(it.modSec || 0) +
            '">' +
            '<div class="ag-av-card-top">' +
            renderIndicatorHtml(it) +
            '<span class="ag-av-title">' +
            escHtml(it.title) +
            '</span>' +
            (it.workspaceLabel
              ? '<span class="ag-av-workspace">' + escHtml(it.workspaceLabel) + '</span>'
              : '') +
            (it.attentionState !== 'active'
              ? '<span class="ag-av-card-actions">' +
                '<button type="button" class="ag-av-card-action-btn" data-av-toggle-unread="' +
                escHtml(it.id) +
                '" data-av-is-unread="' +
                (isCardUnread ? 'true' : 'false') +
                '" data-av-mod-sec="' +
                Math.floor(it.modSec || 0) +
                '" title="' +
                escHtml(unreadTip) +
                '" aria-label="' +
                escHtml(unreadTip) +
                '">' +
                (isCardUnread ? SVG_MARK_READ : SVG_MARK_UNREAD) +
                '</button>' +
                '</span>'
              : '') +
            '</div>' +
            '<div class="ag-av-secondary">' +
            secondaryHtml +
            '</div>' +
            '</div>'
          );
        };

        let sectionsHtml = '';
        if (grouped.sections.length === 0) {
          sectionsHtml =
            '<div class="ag-av-section">' +
            '<div class="ag-av-section-hdr">' +
            '<span class="ag-av-section-title">' +
            escHtml(formatActivityDayLabel(startOfLocalDayMs(Date.now()), 'today', isZh)) +
            '</span>' +
            headerActionsHtml +
            '</div>' +
            '<div class="ag-av-empty">' +
            escHtml(s.emptyAll) +
            '</div>' +
            '</div>';
        } else {
          for (let i = 0; i < grouped.sections.length; i++) {
            const sec = grouped.sections[i];
            const title =
              sec.kind === 'priority'
                ? s.priority
                : sec.kind === 'pinned'
                ? s.pinned
                : formatActivityDayLabel(sec.dayStart, sec.relativeDay, isZh);
            const includeActions = i === 0;
            let bodyHtml = '';
            if (sec.kind === 'priority' && sec.items.length === 0) {
              bodyHtml = '<div class="ag-av-empty">' + escHtml(s.emptyPriority) + '</div>';
            } else {
              const canDrag = sec.items.length > 1;
              for (let j = 0; j < sec.items.length; j++) {
                bodyHtml += renderCardHtml(sec.items[j], sec.key, canDrag);
              }
            }
            sectionsHtml +=
              '<div class="ag-av-section" data-section-kind="' +
              escHtml(sec.kind) +
              '" data-section-key="' +
              escHtml(sec.key) +
              '">' +
              '<div class="ag-av-section-hdr">' +
              '<span class="ag-av-section-title">' +
              escHtml(title) +
              '</span>' +
              (includeActions ? headerActionsHtml : '') +
              '</div>' +
              bodyHtml +
              '</div>';
          }
        }

        const moreHtml = grouped.hasMore
          ? '<button type="button" class="ag-av-more-btn">' + escHtml(s.showMore) + '</button>'
          : '';

        const prevScroll = panel.scrollTop || 0;
        panel.innerHTML = '<div class="ag-av-list" role="list">' + sectionsHtml + moreHtml + '</div>';
        if (prevScroll > 0) panel.scrollTop = prevScroll;
      }

      function scheduleRender() {
        if (disposed || renderScheduled) return;
        renderScheduled = true;
        const run = () => {
          renderRafId = null;
          renderFallbackTimer = null;
          renderScheduled = false;
          if (!disposed) renderNow();
        };
        if (typeof requestAnimationFrame === 'function') {
          renderRafId = requestAnimationFrame(run);
        } else {
          renderFallbackTimer = setTimeout(run, 16);
        }
      }

      /* ---------------- Event Listeners ---------------- */
      function onKeyDown(ev) {
        if (disposed) return;
        if (isToggleActivityShortcut(ev, platformStr)) {
          ev.preventDefault();
          ev.stopPropagation();
          toggleActivityView();
          return;
        }
        if (ev.key === 'Escape' && optionsOpen) {
          ev.preventDefault();
          ev.stopPropagation();
          closeOptionsMenu();
          return;
        }
        if (isOpen && (ev.key === 'Enter' || ev.key === ' ')) {
          const target = ev.target;
          const tag = String((target && target.tagName) || '').toUpperCase();
          if (
            tag === 'INPUT' ||
            tag === 'TEXTAREA' ||
            tag === 'SELECT' ||
            tag === 'BUTTON' ||
            (target &&
              target.closest &&
              target.closest('input, textarea, select, [contenteditable="true"], button'))
          ) {
            return;
          }
          const card = target && target.closest ? target.closest('.ag-av-card[data-cascade-id]') : null;
          if (card && card.getAttribute('data-renaming') !== 'true') {
            ev.preventDefault();
            navigateToConversation(card.getAttribute('data-cascade-id'), Number(card.getAttribute('data-mod-sec') || 0));
          }
        }
      }

      function onDocMouseDown(ev) {
        if (!optionsOpen) return;
        const target = ev.target;
        if (
          target &&
          target.closest &&
          (target.closest('#ag-activity-options-menu') || target.closest('#ag-activity-options-btn'))
        ) {
          return;
        }
        closeOptionsMenu();
      }

      function onWindowResize() {
        if (optionsOpen) closeOptionsMenu();
        hideTooltip();
      }

      window.addEventListener('keydown', onKeyDown, true);
      document.addEventListener('mousedown', onDocMouseDown, true);
      window.addEventListener('resize', onWindowResize, { passive: true });

      let observedRoot = null;

      function findSidebarObserverRoot() {
        try {
          const searchBtn = document.querySelector('[data-testid="sidebar-search-button"]');
          const listEl = document.querySelector('[data-testid="conversation-list-sidebar"]');
          const anchor = searchBtn || listEl;
          if (anchor && typeof anchor.closest === 'function') {
            const root = anchor.closest('aside, .bg-sidebar');
            if (root) return root;
          }
          if (searchBtn && searchBtn.parentElement && listEl && listEl.parentElement) {
            let p = searchBtn.parentElement;
            while (p && p !== document.body && p !== document.documentElement) {
              if (typeof p.contains === 'function' && p.contains(listEl)) return p;
              p = p.parentElement;
            }
          }
        } catch {}
        return null;
      }

      const mo =
        typeof MutationObserver === 'function'
          ? new MutationObserver((records) => {
              if (disposed) return;
              // Re-scope from document.body to sidebar container as soon as sidebar mounts
              if (observedRoot === document.body) {
                const sbRoot = findSidebarObserverRoot();
                if (sbRoot) {
                  ensureObserverTarget();
                } else {
                  if (!document.querySelector('[data-testid="sidebar-search-button"]') && !document.querySelector('[data-testid="conversation-list-sidebar"]')) {
                    return;
                  }
                }
              } else {
                // Zero-cost fast path while Activity View is closed: only react if toggle button vanished or store not yet bound
                if (!isOpen && document.getElementById('ag-activity-toggle-btn') && cachedStore) {
                  return;
                }
                // Ignore mutations generated by our own Activity View renders
                if (isOpen && Array.isArray(records) && records.length > 0) {
                  const av = document.getElementById('ag-activity-view');
                  if (av && typeof av.contains === 'function') {
                    let hasExternal = false;
                    for (let i = 0; i < records.length; i++) {
                      const t = records[i] && records[i].target;
                      if (!t || (t !== av && !av.contains(t))) {
                        hasExternal = true;
                        break;
                      }
                    }
                    if (!hasExternal) return;
                  }
                }
              }
              if (obsTimer) return;
              obsTimer = setTimeout(() => {
                obsTimer = null;
                if (!disposed) scheduleRender();
              }, 150);
            })
          : null;

      function ensureObserverTarget() {
        if (!mo || disposed) return;
        const targetRoot = findSidebarObserverRoot() || document.body;
        if (!targetRoot || targetRoot === observedRoot) return;
        try {
          if (observedRoot) mo.disconnect();
          mo.observe(targetRoot, { childList: true, subtree: true });
          observedRoot = targetRoot;
        } catch {}
      }

      function syncPollTimer() {
        if (disposed || !isOpen) {
          if (pollTimer) {
            clearInterval(pollTimer);
            pollTimer = null;
          }
          return;
        }
        if (!pollTimer) {
          pollTimer = setInterval(() => {
            if (disposed || document.hidden || !isOpen) return;
            if (lastGroupedState && lastGroupedState.visibleItems.length > 0) {
              requestDaemonPreviews(lastGroupedState.visibleItems, true);
            }
            scheduleRender();
          }, 5000);
        }
      }

      ensureObserverTarget();
      renderNow();
      ensureObserverTarget();
      syncPollTimer();

      const cleanupFn = () => {
          disposed = true;
          revealSeq++;
          cancelRevealFrames();
          restoreRevealedNativeSidebar();
          try {
            window.removeEventListener('keydown', onKeyDown, true);
          } catch {}
          try {
            document.removeEventListener('mousedown', onDocMouseDown, true);
          } catch {}
          try {
            window.removeEventListener('resize', onWindowResize);
          } catch {}
          if (mo) {
            try {
              mo.disconnect();
            } catch {}
          }
          if (storeUnsub) {
            try {
              storeUnsub();
            } catch {}
            storeUnsub = null;
          }
          if (obsTimer) {
            clearTimeout(obsTimer);
            obsTimer = null;
          }
          if (pollTimer) {
            clearInterval(pollTimer);
            pollTimer = null;
          }
          if (tooltipHideTimer) {
            clearTimeout(tooltipHideTimer);
            tooltipHideTimer = null;
          }
          if (renderRafId !== null) {
            try {
              if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(renderRafId);
            } catch {}
            renderRafId = null;
          }
          if (renderFallbackTimer !== null) {
            clearTimeout(renderFallbackTimer);
            renderFallbackTimer = null;
          }
          renderScheduled = false;
          dragState = null;
          pendingRenderAfterDrag = false;
          activeInlineRename = false;
          pendingRenderAfterRename = false;
          clearRenameWatch();
          for (const rec of pendingPreviewReqs.values()) {
            if (rec && rec.timer) clearTimeout(rec.timer);
          }
          pendingPreviewReqs.clear();
          previewInFlight.clear();
          lastStoreSlices = null;
          clearActivityViewGlobals(ownedGlobals);
          cleanupActivityViewDom();
          try {
            const st = document.getElementById('ds-activity-view-style');
            if (st) st.remove();
          } catch {}
        };
      localCleanupFns.push(cleanupFn);
      return {
        toggle: toggleActivityView,
        setOpen: setActivityOpen,
        isOpen: () => isOpen,
        getState: getActivityViewState,
        destroy: cleanupFn
      };
    })();
  }

  // ---- End imported true source ----

  function applyDragReorder(ids, draggedId, targetId) {
    var list = Array.isArray(ids) ? ids.slice() : [];
    var fromIdx = list.indexOf(draggedId);
    var toIdx = list.indexOf(targetId);
    if (fromIdx < 0 || toIdx < 0 || fromIdx === toIdx) return list;
    var item = list.splice(fromIdx, 1)[0];
    list.splice(toIdx, 0, item);
    return list;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function createActivityView(options) {
    var opts = options || {};
    var doc = opts.document || (typeof document !== 'undefined' ? document : null);
    var onAction = typeof opts.onAction === 'function' ? opts.onAction : function () {};
    var open = false;
    var state = { priority: [], dailyGroups: [], customOrder: [] };
    var draggedId = null;
    var codexHandle = null;

    // Auto-mount full Codex sidebar Activity View when running inside real Antigravity DOM
    var hasNativeSidebar = Boolean(
      doc &&
      typeof doc.querySelector === 'function' &&
      typeof window !== 'undefined' &&
      doc === window.document &&
      (opts.codexSidebar === true || doc.querySelector('[data-testid="conversation-list-sidebar"], [data-testid="sidebar-search-button"]'))
    );
    if (hasNativeSidebar && !opts.disableCodexSidebar) {
      try {
        codexHandle = mountCodexActivityView({
          enabled: true,
          modules: { activityView: true, i18n: opts.i18n !== false },
          platform: opts.platform || (typeof navigator !== 'undefined' ? navigator.platform : 'win32'),
          activityView: opts.activityView || null,
          activityViewConfigured: Boolean(opts.activityView)
        });
      } catch (e) {
        codexHandle = null;
      }
    }

    function ensureOverlay() {
      if (!doc || !doc.body) return null;
      var el = doc.getElementById('ds-activity-view');
      if (!el) {
        el = doc.createElement('aside');
        el.setAttribute('id', 'ds-activity-view');
        el.setAttribute('class', 'ds-activity-view');
        el.setAttribute('role', 'dialog');
        el.setAttribute('aria-label', '活动视图');
        doc.body.appendChild(el);
      }
      el.style.setProperty('display', open ? 'flex' : 'none');
      el.setAttribute('data-open', open ? 'true' : 'false');
      return el;
    }

    function renderItem(item) {
      var title = escapeHtml(item.displayTitle || item.title || item.id);
      var l1 = escapeHtml(item.line1 || item.previewText || '');
      var l2 = escapeHtml(item.line2 || item.workspaceLabel || '');
      var unreadCls = item.unread || item.isUnread ? ' is-unread' : ' is-read';
      return (
        '<div class="ds-act-row' + unreadCls + '" draggable="true" data-activity-id="' + escapeHtml(item.id) + '">' +
        '<div class="ds-act-head">' +
        '<span class="ds-act-title" data-editable-title="' + escapeHtml(item.id) + '">' + title + '</span>' +
        '<button type="button" class="ds-act-read-btn" data-mark-read="' + escapeHtml(item.id) + '">' + (item.unread || item.isUnread ? '标为已读' : '已读') + '</button>' +
        '</div>' +
        '<div class="ds-act-line1">' + l1 + '</div>' +
        '<div class="ds-act-line2">' + l2 + '</div>' +
        '</div>'
      );
    }

    function render() {
      var el = ensureOverlay();
      if (!el || !open) return;
      var prioHtml = (state.priority || []).map(renderItem).join('');
      var dailyHtml = (state.dailyGroups || []).map(function (grp) {
        return '<div class="ds-act-day-grp"><div class="ds-act-day-lbl">' + escapeHtml(grp.label || grp.day) + '</div>' +
          (grp.items || []).map(renderItem).join('') + '</div>';
      }).join('');
      el.innerHTML =
        '<div class="ds-act-header"><span>活动中心 (Ctrl+Alt+U)</span><button type="button" data-close-activity="1">×</button></div>' +
        '<div class="ds-act-section"><div class="ds-act-sec-lbl">优先关注</div>' + (prioHtml || '<div class="ds-act-empty">暂无优先项</div>') + '</div>' +
        '<div class="ds-act-section">' + dailyHtml + '</div>';
    }

    function toggle(force) {
      open = typeof force === 'boolean' ? force : !open;
      if (codexHandle && typeof codexHandle.setOpen === 'function') {
        codexHandle.setOpen(open);
      }
      ensureOverlay();
      if (open) render();
      return open;
    }

    function handleKeydown(ev) {
      if (!ev) return false;
      var key = String(ev.key || '').toLowerCase();
      if ((ev.ctrlKey && ev.altKey && (key === 'u' || ev.code === 'KeyU')) || isToggleActivityShortcut(ev, opts.platform)) {
        if (typeof ev.preventDefault === 'function') ev.preventDefault();
        toggle();
        return true;
      }
      if (open && key === 'escape') {
        toggle(false);
        return true;
      }
      return false;
    }

    function renameItem(id, nextTitle) {
      var clean = String(nextTitle || '').trim();
      if (!id || !clean) return false;
      var updateList = function (arr) {
        for (var i = 0; i < (arr || []).length; i++) {
          if (arr[i].id === id) arr[i].displayTitle = clean;
        }
      };
      updateList(state.priority);
      for (var g = 0; g < (state.dailyGroups || []).length; g++) {
        updateList(state.dailyGroups[g].items);
      }
      onAction({ action: 'rename', id: id, title: clean });
      if (open) render();
      return true;
    }

    function markRead(id) {
      if (!id) return false;
      var updateList = function (arr) {
        for (var i = 0; i < (arr || []).length; i++) {
          if (arr[i].id === id) { arr[i].unread = false; arr[i].isUnread = false; }
        }
      };
      updateList(state.priority);
      for (var g = 0; g < (state.dailyGroups || []).length; g++) {
        updateList(state.dailyGroups[g].items);
      }
      onAction({ action: 'mark-read', id: id });
      if (open) render();
      return true;
    }

    function reorder(fromId, toId) {
      var baseOrder = state.customOrder.length
        ? state.customOrder
        : (state.priority || []).map(function (i) { return i.id; });
      state.customOrder = applyDragReorder(baseOrder, fromId, toId);
      onAction({ action: 'reorder', order: state.customOrder });
      render();
      return state.customOrder;
    }

    function onDragStart(ev) {
      var row = ev && ev.target && ev.target.closest ? ev.target.closest('[data-activity-id]') : null;
      if (row) draggedId = row.getAttribute('data-activity-id');
    }

    function onDrop(ev) {
      var row = ev && ev.target && ev.target.closest ? ev.target.closest('[data-activity-id]') : null;
      var targetId = row ? row.getAttribute('data-activity-id') : null;
      if (draggedId && targetId && draggedId !== targetId) {
        reorder(draggedId, targetId);
      }
      draggedId = null;
    }

    function onClick(ev) {
      var tgt = ev && ev.target;
      if (!tgt || !tgt.closest) return;
      var closeBtn = tgt.closest('[data-close-activity]');
      if (closeBtn) {
        toggle(false);
        return;
      }
      var readBtn = tgt.closest('[data-mark-read]');
      if (readBtn) {
        markRead(readBtn.getAttribute('data-mark-read'));
        return;
      }
    }

    function onDblClick(ev) {
      var tgt = ev && ev.target;
      if (!tgt || !tgt.closest) return;
      var titleEl = tgt.closest('[data-editable-title]');
      if (!titleEl) return;
      var id = titleEl.getAttribute('data-editable-title');
      if (typeof opts.promptRename === 'function') {
        var next = opts.promptRename(id, titleEl.textContent || '');
        if (next) renameItem(id, next);
      } else if (titleEl.setAttribute) {
        titleEl.setAttribute('contenteditable', 'true');
      }
    }

    function onChange(ev) {
      var tgt = ev && ev.target;
      if (!tgt || !tgt.getAttribute) return;
      var id = tgt.getAttribute('data-rename-input');
      if (id) renameItem(id, tgt.value);
    }

    var bound = false;
    function bindEvents() {
      if (!doc || bound) return;
      bound = true;
      doc.addEventListener('keydown', handleKeydown);
      doc.addEventListener('dragstart', onDragStart);
      doc.addEventListener('drop', onDrop);
      doc.addEventListener('click', onClick);
      doc.addEventListener('dblclick', onDblClick);
      doc.addEventListener('change', onChange);
    }

    function unbindEvents() {
      if (!doc || !bound) return;
      bound = false;
      doc.removeEventListener('keydown', handleKeydown);
      doc.removeEventListener('dragstart', onDragStart);
      doc.removeEventListener('drop', onDrop);
      doc.removeEventListener('click', onClick);
      doc.removeEventListener('dblclick', onDblClick);
      doc.removeEventListener('change', onChange);
    }

    if (!opts.skipAutoBind) bindEvents();

    return {
      isOpen: function () { return open; },
      toggle: toggle,
      setData: function (next) {
        state = Object.assign({ priority: [], dailyGroups: [], customOrder: [] }, next || {});
        if (open) render();
      },
      handleKeydown: handleKeydown,
      renameItem: renameItem,
      reorder: reorder,
      markRead: markRead,
      getCodexHandle: function () { return codexHandle; },
      destroy: function () {
        unbindEvents();
        if (codexHandle && typeof codexHandle.destroy === 'function') {
          try { codexHandle.destroy(); } catch (e) {}
          codexHandle = null;
        }
        var el = doc && doc.getElementById ? doc.getElementById('ds-activity-view') : null;
        if (el) el.remove();
      }
    };
  }

  return {
    createActivityView: createActivityView,
    applyDragReorder: applyDragReorder,
    mountCodexActivityView: mountCodexActivityView,
    normalizeActivityPrefs: normalizeActivityPrefs,
    isDefaultActivityPrefs: isDefaultActivityPrefs,
    parseActivityTimestampMs: parseActivityTimestampMs,
    isToggleActivityShortcut: isToggleActivityShortcut,
    extractActivityWorkspaceLabel: extractActivityWorkspaceLabel,
    classifyConversationAttention: classifyConversationAttention,
    sortActivityPriorityItems: sortActivityPriorityItems,
    groupActivitySections: groupActivitySections,
    formatActivityDayLabel: formatActivityDayLabel,
    reorderActivitySectionIds: reorderActivitySectionIds,
    applyActivitySectionOrder: applyActivitySectionOrder
  };
});
