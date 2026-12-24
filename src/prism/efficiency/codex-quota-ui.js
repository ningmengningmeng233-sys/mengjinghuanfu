/**
 * DreamSkin Prism — Codex 侧栏 5h/7d 6x6 样式模型额度条（吸收 antigravity-codex-theme 55-quota-ui.js 真源码）
 * 导出 window.__dsCodexQuotaUi，提供标准 mount(cfg) / destroy() 单实例生命周期，卸载后监听器与 DOM 100% 归零。
 */
(function (root, factory) {
  var api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.__dsCodexQuotaUi = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';

  const STYLE_ID = 'ds-codex-quota-style';
  const QUOTA_CSS = "/* ============================================================================\n * core/styles/35-quota.css — Model Quota (Ink): sidebar block and telemetry\n * panel footer. Current pool: segments | bar | rings | gauge | dots | compact.\n * Other pools: lines | text | segments | rings | rows | hidden.\n * ============================================================================ */\n\n/* Light mode — Ink */\n#ag-quota,\n.ag-quota-tt {\n  --ag-q-mut: var(--muted-foreground, #8b8b92);\n  --ag-q-fg: var(--foreground, #18181b);\n  --ag-q-fg-2: var(--secondary-foreground, #3c3c42);\n  --ag-q-card: var(--card, #ffffff);\n  --ag-q-tile: transparent;\n  --ag-q-tile-other: transparent;\n  --ag-q-tile-border: transparent;\n  --ag-q-line: rgba(15, 23, 42, 0.08);\n  --ag-q-badge-bg: #18181b;\n  --ag-q-badge-fg: #ffffff;\n  --ag-q-wl-bg: rgba(0, 0, 0, 0.055);\n  --ag-q-track: rgba(0, 0, 0, 0.085);\n  --ag-q-fill: #2a2a2e;\n  --ag-q-low: #c49a4f;\n  --ag-q-low-text: #a8803a;\n  --ag-q-crit: #c4513f;\n  --ag-q-font: var(--font-sans, Inter, -apple-system, BlinkMacSystemFont, \"PingFang SC\", \"Hiragino Sans GB\", \"Microsoft YaHei UI\", system-ui, sans-serif);\n}\n\n/* Dark mode — Ink */\n:is(html[data-prism-theme=\"dark\"] body, html[data-ag-theme-mode=\"dark\"] body, html.dark:not([data-prism-theme=\"light\"]) body, html:not([data-prism-theme=\"light\"]) body.dark, html:not([data-prism-theme=\"light\"]) body.theme-dark, html:not([data-prism-theme=\"light\"]) body[data-agy-theme].dark) :is(#ag-quota, .ag-quota-tt) {\n  --ag-q-mut: var(--muted-foreground, #84848c);\n  --ag-q-fg: var(--foreground, #ececef);\n  --ag-q-fg-2: var(--secondary-foreground, #c4c4ca);\n  --ag-q-card: var(--card, #202024);\n  --ag-q-tile: transparent;\n  --ag-q-tile-other: transparent;\n  --ag-q-tile-border: transparent;\n  --ag-q-line: rgba(255, 255, 255, 0.08);\n  --ag-q-badge-bg: #e6e6ea;\n  --ag-q-badge-fg: #141417;\n  --ag-q-wl-bg: rgba(255, 255, 255, 0.085);\n  --ag-q-track: rgba(255, 255, 255, 0.1);\n  --ag-q-fill: #e6e6ea;\n  --ag-q-low: #c3a05e;\n  --ag-q-low-text: #d2b273;\n  --ag-q-crit: #d8735f;\n}\n\n#ag-quota *,\n.ag-quota-tt * {\n  box-sizing: border-box;\n}\n\n:is(#ag-quota, .ag-quota-tt) [data-level] {\n  --ag-q-c: var(--ag-q-fill);\n  --ag-q-tc: var(--ag-q-fg);\n  --ag-q-sc: var(--ag-q-mut);\n}\n:is(#ag-quota, .ag-quota-tt) [data-level=\"low\"] {\n  --ag-q-c: var(--ag-q-low);\n  --ag-q-tc: var(--ag-q-low-text);\n  --ag-q-sc: var(--ag-q-low-text);\n}\n:is(#ag-quota, .ag-quota-tt) [data-level=\"crit\"] {\n  --ag-q-c: var(--ag-q-crit);\n  --ag-q-tc: var(--ag-q-crit);\n  --ag-q-sc: var(--ag-q-crit);\n}\n:is(#ag-quota, .ag-quota-tt) [data-level=\"disabled\"] {\n  --ag-q-c: var(--ag-q-mut);\n  --ag-q-tc: var(--ag-q-mut);\n  --ag-q-sc: var(--ag-q-mut);\n}\n:is(#ag-quota, .ag-quota-tt) [data-disabled=\"true\"] {\n  opacity: 0.48;\n}\n\n/* ---------- shared atoms ---------- */\n.ag-quota-wl {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  flex: none;\n  width: 22px;\n  height: 14px;\n  padding: 0 3px;\n  border-radius: 4px;\n  background: var(--ag-q-wl-bg);\n  color: var(--ag-q-fg-2);\n  font-size: 9px;\n  font-weight: 650;\n  line-height: 1;\n  letter-spacing: 0.02em;\n  font-variant-numeric: tabular-nums;\n}\n\n.ag-quota-badge {\n  flex: none;\n  padding: 0 6px;\n  border-radius: 5px;\n  background: var(--ag-q-badge-bg);\n  color: var(--ag-q-badge-fg);\n  font-size: 10px;\n  font-weight: 650;\n  line-height: 16px;\n  letter-spacing: 0.02em;\n}\n\n.ag-quota-hd-dot {\n  flex: none;\n  width: 6px;\n  height: 6px;\n  border-radius: 50%;\n  background: var(--ag-q-c);\n}\n\n.ag-quota-cbar {\n  position: relative;\n  height: 3px;\n  border-radius: 3px;\n  background: var(--ag-q-track);\n  overflow: hidden;\n}\n.ag-quota-cbar-fill {\n  position: absolute;\n  inset: 0 auto 0 0;\n  border-radius: inherit;\n  background: var(--ag-q-c);\n  transition: width 220ms ease, background-color 150ms ease;\n}\n.ag-quota-cbar.ag-quota-cbar-main {\n  height: 4px;\n}\n.ag-quota-cbar.ag-quota-mb {\n  height: 2px;\n  flex: 1;\n  min-width: 14px;\n}\n\n.ag-quota-bar {\n  display: flex;\n  gap: 3px;\n}\n.ag-quota-seg {\n  position: relative;\n  flex: 1;\n  height: 4px;\n  border-radius: 2px;\n  background: var(--ag-q-track);\n  overflow: hidden;\n}\n.ag-quota-seg-fill {\n  position: absolute;\n  inset: 0 auto 0 0;\n  background: var(--ag-q-c);\n  transition: width 220ms ease, background-color 150ms ease;\n}\n\n.ag-quota-dots {\n  display: grid;\n  grid-template-columns: repeat(20, minmax(0, 1fr));\n  gap: 3px;\n}\n.ag-quota-dot {\n  aspect-ratio: 1;\n  max-width: 6px;\n  border-radius: 50%;\n  background: var(--ag-q-track);\n}\n.ag-quota-dot[data-state=\"full\"] {\n  background: var(--ag-q-c);\n}\n\n.ag-quota-ring-svg {\n  flex: none;\n  display: block;\n}\n.ag-quota-ring-svg circle {\n  fill: none;\n  stroke-width: 3.4;\n}\n.ag-quota-ring-track {\n  stroke: var(--ag-q-track);\n}\n.ag-quota-ring-arc {\n  stroke: var(--ag-q-c);\n  stroke-linecap: round;\n  transform: rotate(-90deg);\n  transform-origin: 50% 50%;\n}\n\n.ag-quota-gauge-svg {\n  display: block;\n}\n.ag-quota-gauge-svg path {\n  fill: none;\n  stroke-width: 3.5;\n  stroke-linecap: round;\n}\n.ag-quota-gauge-track {\n  stroke: var(--ag-q-track);\n}\n.ag-quota-gauge-arc {\n  stroke: var(--ag-q-c);\n}\n\n.ag-quota-vticks,\n.ag-quota-mseg {\n  display: flex;\n  gap: 2px;\n}\n.ag-quota-vtick {\n  position: relative;\n  flex: 1;\n  height: 8px;\n  border-radius: 1.5px;\n  background: var(--ag-q-track);\n  overflow: hidden;\n}\n.ag-quota-vtick-fill,\n.ag-quota-ms > span {\n  position: absolute;\n  inset: 0 auto 0 0;\n  background: var(--ag-q-c);\n}\n.ag-quota-mseg {\n  flex: 1;\n  min-width: 24px;\n  gap: 2px;\n}\n.ag-quota-ms {\n  position: relative;\n  flex: 1;\n  height: 5px;\n  border-radius: 1px;\n  background: var(--ag-q-track);\n  overflow: hidden;\n}\n\n/* ---------- sidebar block ---------- */\n#ag-quota {\n  position: relative;\n  display: block;\n  margin: 4px 0 2px;\n  padding: 5px 8px;\n  border-radius: 10px;\n  color: var(--ag-q-mut);\n  font-family: var(--ag-q-font);\n  font-size: 11px;\n  line-height: 1.3;\n  font-variant-numeric: tabular-nums;\n  cursor: pointer;\n  user-select: none;\n}\n#ag-quota em,\n.ag-quota-tt em {\n  font-style: normal !important;\n}\n\n#ag-quota .ag-quota-hd {\n  display: flex;\n  align-items: center;\n  gap: 5px;\n  margin-bottom: 5px;\n  font-size: 11.5px;\n  line-height: 16px;\n  min-width: 0;\n}\n#ag-quota .ag-quota-hd-name {\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  color: var(--ag-q-fg);\n  font-weight: 600;\n  white-space: nowrap;\n}\n#ag-quota .ag-quota-hd-model {\n  margin-left: auto;\n  flex: 0 3 auto;\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  color: var(--ag-q-mut);\n  font-size: 10.5px;\n}\n\n#ag-quota .ag-quota-row + .ag-quota-row {\n  margin-top: 5px;\n}\n#ag-quota .ag-quota-head {\n  display: flex;\n  align-items: center;\n  gap: 5px;\n  margin-bottom: 3px;\n}\n#ag-quota .ag-quota-pct {\n  color: var(--ag-q-tc);\n  font-size: 12px;\n  font-weight: 650;\n}\n#ag-quota .ag-quota-pct small {\n  margin-left: 1px;\n  color: var(--ag-q-mut);\n  font-size: 9.5px;\n  font-weight: 500;\n}\n#ag-quota .ag-quota-time {\n  margin-left: auto;\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  font-size: 10px;\n  color: var(--ag-q-sc);\n  white-space: nowrap;\n}\n\n#ag-quota .ag-quota-tiles {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  gap: 6px;\n}\n#ag-quota .ag-quota-tile {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  min-width: 0;\n  padding: 3px 2px;\n  border-radius: 6px;\n  background: var(--ag-q-tile);\n  border: none;\n}\n#ag-quota .ag-quota-tile-tv {\n  display: flex;\n  flex-direction: column;\n  align-items: flex-start;\n  gap: 2px;\n  min-width: 0;\n  line-height: 1.2;\n}\n#ag-quota .ag-quota-tile-top {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n}\n#ag-quota .ag-quota-tile b {\n  color: var(--ag-q-tc);\n  font-size: 12px;\n  font-weight: 650;\n}\n#ag-quota .ag-quota-tile em {\n  max-width: 100%;\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  font-style: normal;\n  font-size: 9.5px;\n  color: var(--ag-q-sc);\n  white-space: nowrap;\n}\n#ag-quota .ag-quota-gtile {\n  flex-direction: column;\n  gap: 3px;\n  padding: 3px 2px 2px;\n  text-align: center;\n}\n#ag-quota .ag-quota-gauge-dial {\n  position: relative;\n  width: 56px;\n  height: 30px;\n}\n#ag-quota .ag-quota-tile b.ag-quota-gauge-pct {\n  position: absolute;\n  left: 0;\n  right: 0;\n  bottom: 0;\n  font-size: 10.5px;\n  line-height: 1;\n  letter-spacing: -0.02em;\n  text-align: center;\n}\n#ag-quota .ag-quota-gmeta {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 4px;\n  max-width: 100%;\n}\n\n#ag-quota .ag-quota-crow {\n  display: grid;\n  grid-template-columns: 22px minmax(20px, 1fr) minmax(30px, auto) minmax(54px, auto);\n  align-items: center;\n  gap: 6px;\n}\n#ag-quota .ag-quota-crow + .ag-quota-crow {\n  margin-top: 4px;\n}\n#ag-quota .ag-quota-crow b {\n  color: var(--ag-q-tc);\n  font-size: 11px;\n  font-weight: 650;\n  text-align: right;\n  white-space: nowrap;\n}\n#ag-quota .ag-quota-crow em {\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  font-style: normal;\n  font-size: 9.5px;\n  color: var(--ag-q-sc);\n  text-align: right;\n  white-space: nowrap;\n}\n\n#ag-quota .ag-quota-sep {\n  height: 0;\n  margin: 7px 0 0;\n  background: transparent;\n}\n\n/* other pools */\n#ag-quota .ag-quota-o + .ag-quota-o {\n  margin-top: 5px;\n}\n#ag-quota .ag-quota-o {\n  font-size: 10.5px;\n}\n#ag-quota .ag-quota-o-hd {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 6px;\n  min-width: 0;\n  margin-bottom: 3px;\n  line-height: 14px;\n}\n#ag-quota .ag-quota-o-hd em {\n  flex: none;\n  font-style: normal;\n  font-size: 10px;\n  white-space: nowrap;\n}\n#ag-quota .ag-quota-o-name {\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  color: var(--ag-q-fg-2);\n  font-weight: 600;\n  white-space: nowrap;\n}\n#ag-quota .ag-quota-o-grid {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  gap: 8px;\n}\n#ag-quota .ag-quota-o-col {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n  min-width: 0;\n  padding: 2px 0;\n  border-radius: 6px;\n  background: var(--ag-q-tile-other);\n  border: none;\n}\n#ag-quota .ag-quota-o-col .ag-quota-oi {\n  width: 100%;\n}\n#ag-quota .ag-quota-o-col .ag-quota-o-time {\n  text-align: center;\n}\n#ag-quota .ag-quota-o-tcol {\n  display: flex;\n  align-items: center;\n  gap: 3px;\n  min-width: 0;\n  padding: 2px 0;\n  border-radius: 6px;\n  background: var(--ag-q-tile-other);\n  border: none;\n}\n#ag-quota .ag-quota-o-tcol .ag-quota-wl {\n  width: 20px;\n}\n#ag-quota .ag-quota-o-tcol b {\n  flex: 1;\n  text-align: center;\n  color: var(--ag-q-tc);\n  font-size: 10px;\n  font-weight: 600;\n  white-space: nowrap;\n}\n#ag-quota .ag-quota-o-tcol .ag-quota-o-time {\n  flex: none;\n  font-size: 9px;\n}\n#ag-quota .ag-quota-o[data-ostyle=\"lines\"] .ag-quota-o-col .ag-quota-oi b,\n#ag-quota .ag-quota-o[data-ostyle=\"segments\"] .ag-quota-o-col .ag-quota-oi b {\n  min-width: 24px;\n  text-align: right;\n}\n#ag-quota .ag-quota-o-rcol {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  min-width: 0;\n  padding: 2px 0;\n  border-radius: 6px;\n  background: var(--ag-q-tile-other);\n  border: none;\n}\n#ag-quota .ag-quota-o-ring {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  flex: none;\n  width: 24px;\n  height: 24px;\n}\n#ag-quota .ag-quota-o-rtv {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n  min-width: 0;\n  line-height: 1.2;\n}\n#ag-quota .ag-quota-o-time {\n  font-style: normal;\n  font-size: 9.5px;\n  line-height: 1.2;\n  color: var(--ag-q-sc);\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n:is(#ag-quota, .ag-quota-tt) .ag-quota-oi {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  min-width: 0;\n}\n:is(#ag-quota, .ag-quota-tt) .ag-quota-oi b {\n  color: var(--ag-q-tc);\n  font-weight: 600;\n  font-size: 10.5px;\n}\n#ag-quota .ag-quota-orow {\n  display: grid;\n  grid-template-columns: 22px minmax(20px, 1fr) minmax(30px, auto) minmax(54px, auto);\n  align-items: center;\n  gap: 6px;\n  margin-top: 3px;\n}\n#ag-quota .ag-quota-orow b {\n  color: var(--ag-q-tc);\n  font-size: 10.5px;\n  font-weight: 600;\n  text-align: right;\n  white-space: nowrap;\n}\n#ag-quota .ag-quota-orow em {\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  font-style: normal;\n  font-size: 9.5px;\n  color: var(--ag-q-sc);\n  text-align: right;\n  white-space: nowrap;\n}\n\n/* ---------- telemetry panel footer ---------- */\n.ag-quota-tt {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  margin-top: 10px;\n  padding-top: 9px;\n  border-top: 1px dashed var(--ag-q-line);\n  color: var(--ag-q-mut);\n  font-family: var(--ag-q-font);\n  font-size: 10.5px;\n  line-height: 1.3;\n  font-variant-numeric: tabular-nums;\n}\n.ag-quota-tt .ag-quota-tt-name {\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  color: var(--ag-q-fg-2);\n  font-weight: 600;\n  white-space: nowrap;\n}\n.ag-quota-tt .ag-quota-oi {\n  flex: 1;\n}\n.ag-quota-tt .ag-quota-oi em {\n  font-style: normal;\n  color: var(--ag-q-sc);\n  white-space: nowrap;\n}\n.ag-quota-tt .ag-quota-oi em:empty {\n  display: none;\n}\n";
  let activeCleanups = [];
  let mounted = false;

  // ---- Model label helpers from antigravity-codex-theme 30-antigravity-probe.js ----
  function cleanModelLabel(raw) {
    let s = String(raw || '').trim();
    if (!s) return '';
    s = s
      .replace(/^(?:Select model|Model(?:\s+selector)?)(?:,\s*current)?:\s*/i, '')
      .replace(/^模型(?:选择器)?(?:[，,]\s*当前)?[：:]\s*/, '')
      .trim();
    s = s
      .replace(/\.\s+(?:Applies\s+to|Model\s+cannot|Cannot\s+be|Disabled|Locked)[\s\S]*$/i, '')
      .replace(/[。.]\s*(?:适用于|智能体运行期间|会话中途无法)[\s\S]*$/, '')
      .replace(/,\s*(?:Model\s+cannot\s+be\s+changed|Cannot\s+be\s+changed|Disabled|Locked)[\s\S]*$/i, '')
      .replace(
        /\s*[（(]\s*(?:Model\s+cannot\s+be\s+changed|Cannot\s+be\s+changed|智能体运行期间无法切换模型|会话中途无法更改)[^）)]*[）)]\s*$/i,
        ''
      )
      .replace(/\s*,\s*[^,]+$/i, (m) =>
        /(?:cannot|while|running|disabled|locked|unavailable|无法|运行期间)/i.test(m) ? '' : m
      )
      .trim();
    if (/^(?:Select model|选择模型)$/i.test(s)) return '';
    return s;
  }

  function normalizeModelMatchKey(label) {
    return cleanModelLabel(label)
      .toLowerCase()
      .replace(/\(\s*extra[\s_-]*high\s*\)|\bextra[\s_-]*high\b/g, 'extrahigh')
      .replace(/\(\s*x[\s_-]*high\s*\)|\bx[\s_-]*high\b/g, 'extrahigh')
      .replace(/\(\s*extra\s*\)|\bextra\b/g, 'extrahigh')
      .replace(/[^a-z0-9]+/g, '');
  }

  function getSelectedModelLabel(scopeEl) {
    try {
      const el =
        (scopeEl && scopeEl.querySelector ? scopeEl.querySelector('[data-testid="model-selector-trigger"]') : null) ||
        (typeof document !== 'undefined' && document.querySelector
          ? document.querySelector('[data-testid="model-selector-trigger"]')
          : null);
      if (!el) return '';
      // Antigravity 2.36.0+ exposes the raw untranslated model label via data-model-label
      const dataModelLabel = typeof el.getAttribute === 'function' ? el.getAttribute('data-model-label') : '';
      if (dataModelLabel) {
        const cleaned = cleanModelLabel(dataModelLabel);
        if (cleaned) return cleaned;
      }
      const fk = Object.keys(el).find(
        (k) => k.startsWith('__reactFiber$') || k.startsWith('__reactInternalInstance$')
      );
      if (fk && el[fk]) {
        let f = el[fk];
        for (let i = 0; i < 6 && f; i++, f = f.return) {
          const al = f.memoizedProps && f.memoizedProps['aria-label'];
          if (typeof al === 'string' && /^(?:Select model|Model(?:\s+selector)?)(?:,\s*current)?:/i.test(al)) {
            const cleaned = cleanModelLabel(al);
            if (cleaned) return cleaned;
          }
        }
      }
      const origAl = el.getAttribute('data-ag-orig-aria-label');
      if (origAl) {
        const cleaned = cleanModelLabel(origAl);
        if (cleaned) return cleaned;
      }
      const curAl = el.getAttribute('aria-label');
      if (curAl) {
        const cleaned = cleanModelLabel(curAl);
        if (cleaned) return cleaned;
      }
      return cleanModelLabel(el.innerText || '');
    } catch {
      return '';
    }
  }
  // ---- End model label helpers ----

  // ---- Imported true source from antigravity-codex-theme 55-quota-ui.js ----
/**
 * Part 55: Model Quota Display (sidebar block above Settings + telemetry panel footer)
 * Pure helpers (parseQuotaResetMs, parseQuotaSummary, formatShortPoolLabel,
 * formatPoolTitle, matchActiveQuotaGroupIndex, classifyQuotaLevel,
 * computeQuotaSegments, computeQuotaDotLevels, normalizeQuotaStyle, normalizeQuotaOtherStyle,
 * formatQuotaCountdown, formatQuotaResetDetail, formatQuotaCountdownLabel, formatQuotaModelShort,
 * hasExpiredQuotaBucket)
 * have zero DOM dependencies so unit tests can evaluate this file directly.
 */
  const AG_QUOTA_STYLES = ['segments', 'bar', 'rings', 'gauge', 'dots', 'compact'];

  function normalizeQuotaStyle(raw) {
    const s = String(raw || '').trim().toLowerCase();
    return AG_QUOTA_STYLES.includes(s) ? s : 'segments';
  }

  function parseQuotaResetMs(resetTime) {
    if (!resetTime || typeof resetTime !== 'object') return null;
    const rawSec = resetTime.seconds;
    if (rawSec === undefined || rawSec === null || rawSec === '') return null;
    const sec = Number(rawSec);
    if (!Number.isFinite(sec) || sec <= 0) return null;
    const nanos = Number(resetTime.nanos || 0);
    const ms = sec * 1000 + (Number.isFinite(nanos) ? Math.floor(nanos / 1e6) : 0);
    return Number.isFinite(ms) && ms > 0 ? ms : null;
  }

  function formatShortPoolLabel(displayName) {
    const raw = String(displayName || '').trim();
    if (!raw) return 'Quota';
    if (/^gemini(?:\s+models?)?$/i.test(raw)) return 'Gemini';
    if (/claude/i.test(raw) && /gpt/i.test(raw)) return 'Claude·GPT';
    const cleaned = raw
      .replace(/\s+models?$/i, '')
      .replace(/\s*(?:and|&|\/)\s*/gi, '·')
      .replace(/\s+/g, ' ')
      .trim();
    return cleaned.length > 18 ? cleaned.slice(0, 17) + '…' : cleaned || raw;
  }

  function formatPoolTitle(displayName, isZh) {
    const raw = String(displayName || '').trim();
    if (!raw) return isZh ? '模型额度' : 'Model Quota';
    if (!isZh) return raw;
    if (/^gemini\s+models?$/i.test(raw)) return 'Gemini 模型';
    if (/^claude\s+and\s+gpt\s+models?$/i.test(raw)) return 'Claude 与 GPT 模型';
    return raw.replace(/\s+and\s+/gi, ' 与 ').replace(/\s+models?$/i, ' 模型');
  }

  function extractGroupModelNames(description) {
    const desc = String(description || '');
    const m = desc.match(/models\s+within\s+this\s+group\s*:\s*([^\n]+)/i);
    if (!m || !m[1]) return [];
    const body = m[1].replace(/\.\s*$/, '');
    return body
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }

  function parseQuotaBucket(rawBucket) {
    if (!rawBucket || typeof rawBucket !== 'object') return null;
    const win = String(rawBucket.window || '').trim().toLowerCase();
    if (win !== '5h' && win !== 'weekly') return null;
    const rem = rawBucket.remaining;
    if (!rem || rem.case !== 'remainingFraction') return null;
    const frac = Number(rem.value);
    if (!Number.isFinite(frac)) return null;
    const clampedFrac = Math.max(0, Math.min(1, frac));
    const pct = Math.round(clampedFrac * 100);
    const bucket = {
      window: win,
      remainingFraction: clampedFrac,
      pct,
      resetMs: parseQuotaResetMs(rawBucket.resetTime)
    };
    if (rawBucket.disabled === true) {
      bucket.disabled = true;
      const reason = String(rawBucket.description || '').trim();
      if (reason) bucket.disabledReason = reason;
    }
    return bucket;
  }

  function parseQuotaSummary(rawResponse) {
    if (!rawResponse || typeof rawResponse !== 'object') return [];
    const inner =
      rawResponse.response && typeof rawResponse.response === 'object' ? rawResponse.response : rawResponse;
    const rawGroups = Array.isArray(inner.groups) ? inner.groups : [];
    const groups = [];
    for (let i = 0; i < rawGroups.length; i++) {
      const g = rawGroups[i];
      if (!g || typeof g !== 'object') continue;
      const rawBuckets = Array.isArray(g.buckets) ? g.buckets : [];
      let fiveHour = null;
      let weekly = null;
      for (let j = 0; j < rawBuckets.length; j++) {
        const parsed = parseQuotaBucket(rawBuckets[j]);
        if (!parsed) continue;
        if (parsed.window === '5h' && (!fiveHour || (fiveHour.disabled && !parsed.disabled))) fiveHour = parsed;
        if (parsed.window === 'weekly' && (!weekly || (weekly.disabled && !parsed.disabled))) weekly = parsed;
      }
      if (!fiveHour && !weekly) continue;
      const displayName = String(g.displayName || '').trim();
      const description = String(g.description || '').trim();
      groups.push({
        displayName,
        shortLabel: formatShortPoolLabel(displayName),
        description,
        models: extractGroupModelNames(description),
        fiveHour,
        weekly
      });
    }
    return groups;
  }

  function quotaModelMatchKey(label) {
    if (typeof normalizeModelMatchKey === 'function') {
      return normalizeModelMatchKey(label);
    }
    return String(label || '')
      .toLowerCase()
      .replace(/\(\s*extra[\s_-]*high\s*\)|\bextra[\s_-]*high\b/g, 'extrahigh')
      .replace(/\(\s*x[\s_-]*high\s*\)|\bx[\s_-]*high\b/g, 'extrahigh')
      .replace(/[^a-z0-9]+/g, '');
  }

  function stripQuotaEffortSuffix(label) {
    return String(label || '')
      .replace(
        /(?:\s*[（(]?\s*(?:extra[\s_-]*high|x[\s_-]*high|minimal|low|medium|high|max|thinking)\s*[）)]?\s*)+$/i,
        ''
      )
      .trim();
  }

  function scoreQuotaModelMatch(modelKey, modelBaseKey, rawModelTokens, itemName) {
    const itemKey = quotaModelMatchKey(itemName);
    if (!modelKey || !itemKey) return 0;
    if (modelKey === itemKey || (modelBaseKey && modelBaseKey === itemKey)) {
      return 1000 + itemKey.length;
    }
    if (
      modelKey.startsWith(itemKey) ||
      itemKey.startsWith(modelKey) ||
      (modelBaseKey && (modelBaseKey.startsWith(itemKey) || itemKey.startsWith(modelBaseKey)))
    ) {
      return 700 + Math.min((modelBaseKey || modelKey).length, itemKey.length);
    }
    if (
      modelKey.includes(itemKey) ||
      itemKey.includes(modelKey) ||
      (modelBaseKey && (modelBaseKey.includes(itemKey) || itemKey.includes(modelBaseKey)))
    ) {
      return 400 + Math.min((modelBaseKey || modelKey).length, itemKey.length);
    }
    const itemTokens = String(itemName || '')
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((t) => t && t.length >= 2);
    if (rawModelTokens.length > 0 && itemTokens.length > 0) {
      let overlap = 0;
      for (let i = 0; i < rawModelTokens.length; i++) {
        if (itemTokens.includes(rawModelTokens[i])) overlap++;
      }
      if (overlap >= 2) return 150 * overlap;
    }
    return 0;
  }

  const GENERIC_QUOTA_POOL_WORDS = new Set([
    'gemini',
    'claude',
    'gpt',
    'openai',
    'anthropic',
    'google',
    'model',
    'models',
    'pool',
    'quota',
    'group',
    'and',
    'or',
    'other',
    'others',
    'all',
    'default',
    'general',
    'experimental',
    'third',
    'party',
    '3p'
  ]);

  function extractQuotaDisplayNameCandidate(displayName) {
    const cleaned = String(displayName || '')
      .trim()
      .replace(/\s+models?$/i, '')
      .trim();
    if (!cleaned) return '';
    const tokens = cleaned
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter(Boolean);
    if (tokens.length === 0) return '';
    if (!tokens.some((t) => !GENERIC_QUOTA_POOL_WORDS.has(t))) return '';
    return cleaned;
  }

  function matchActiveQuotaGroupIndex(groups, modelLabel) {
    if (!Array.isArray(groups) || groups.length === 0) return -1;
    const rawLabel = String(modelLabel || '').trim();
    if (!rawLabel) return 0;

    const modelKey = quotaModelMatchKey(rawLabel);
    const modelBaseKey = quotaModelMatchKey(stripQuotaEffortSuffix(rawLabel));
    const rawModelTokens = stripQuotaEffortSuffix(rawLabel)
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((t) => t && t.length >= 2);

    let bestIdx = -1;
    let bestScore = 0;
    let bestFromModels = false;
    for (let i = 0; i < groups.length; i++) {
      const g = groups[i];
      const models = Array.isArray(g.models) ? g.models : extractGroupModelNames(g.description);
      let modelBest = 0;
      for (let j = 0; j < models.length; j++) {
        const sc = scoreQuotaModelMatch(modelKey, modelBaseKey, rawModelTokens, models[j]);
        if (sc > modelBest) modelBest = sc;
      }
      const nameCandidate = extractQuotaDisplayNameCandidate(g.displayName);
      const nameScore = nameCandidate
        ? scoreQuotaModelMatch(modelKey, modelBaseKey, rawModelTokens, nameCandidate)
        : 0;
      const groupBest = modelBest >= nameScore ? modelBest : nameScore;
      const groupFromModels = modelBest >= nameScore && modelBest > 0;
      if (
        groupBest > bestScore ||
        (groupBest > 0 && groupBest === bestScore && groupFromModels && !bestFromModels)
      ) {
        bestScore = groupBest;
        bestFromModels = groupFromModels;
        bestIdx = i;
      }
    }
    if (bestIdx >= 0) return bestIdx;

    const genericGeminiIdx = groups.findIndex((g) =>
      /^gemini(?:\s+models?)?$/i.test(String(g.displayName || '').trim())
    );
    const geminiIdx =
      genericGeminiIdx >= 0 ? genericGeminiIdx : groups.findIndex((g) => /gemini/i.test(g.displayName || ''));
    const genericNonGeminiIdx = groups.findIndex((g) => {
      const dn = String(g.displayName || '').trim();
      return dn && !/gemini/i.test(dn) && !extractQuotaDisplayNameCandidate(dn);
    });
    const nonGeminiIdx =
      genericNonGeminiIdx >= 0
        ? genericNonGeminiIdx
        : groups.findIndex((g) => !/gemini/i.test(g.displayName || ''));
    if (/\b(?:claude|gpt)\b/i.test(rawLabel)) {
      return nonGeminiIdx >= 0 ? nonGeminiIdx : 0;
    }
    if (/gemini|orchestrator/i.test(rawLabel)) {
      return geminiIdx >= 0 ? geminiIdx : 0;
    }
    return nonGeminiIdx >= 0 ? nonGeminiIdx : 0;
  }

  function classifyQuotaLevel(pct) {
    const p = Number(pct);
    if (!Number.isFinite(p)) return 'ok';
    if (p <= 10) return 'crit';
    if (p <= 30) return 'low';
    return 'ok';
  }

  function computeQuotaSegments(pct) {
    const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
    const out = [];
    for (let i = 0; i < 5; i++) {
      const w = Math.max(0, Math.min(1, (clamped - i * 20) / 20)) * 100;
      out.push(Math.round(w * 100) / 100);
    }
    return out;
  }

  function computeQuotaDotLevels(pct, count = 10) {
    const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
    const step = 100 / count;
    const out = [];
    for (let i = 0; i < count; i++) {
      const rem = clamped - i * step;
      if (rem >= step * 0.75) out.push('full');
      else if (rem > 0) out.push('part');
      else out.push('empty');
    }
    return out;
  }

  function formatQuotaCountdown(resetMs, remainingFraction, nowMs = Date.now()) {
    const frac = Number(remainingFraction);
    if (Number.isFinite(frac) && frac >= 0.9999) return '—';
    if (!Number.isFinite(resetMs) || resetMs <= 0) return '—';
    const diffMs = resetMs - nowMs;
    if (diffMs <= 0) return '—';
    const totalMinutes = Math.floor(diffMs / 60000);
    if (totalMinutes >= 24 * 60) {
      return Math.floor(totalMinutes / (24 * 60)) + 'd';
    }
    const mins = Math.max(1, totalMinutes);
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return h + ':' + String(m).padStart(2, '0');
  }

  function formatQuotaResetDetail(resetMs, remainingFraction, isZh, nowMs = Date.now()) {
    const frac = Number(remainingFraction);
    if (Number.isFinite(frac) && frac >= 0.9999) return '—';
    if (!Number.isFinite(resetMs) || resetMs <= 0) return '—';
    const diffMs = resetMs - nowMs;
    if (diffMs <= 0) return '—';
    const totalMinutes = Math.floor(diffMs / 60000);
    if (totalMinutes < 24 * 60) {
      const mins = Math.max(1, totalMinutes);
      const h = Math.floor(mins / 60);
      const m = mins % 60;
      if (isZh) {
        if (h > 0 && m > 0) return h + ' 小时 ' + m + ' 分后';
        if (h > 0) return h + ' 小时后';
        return m + ' 分钟后';
      }
      if (h > 0 && m > 0) return 'in ' + h + 'h ' + m + 'm';
      if (h > 0) return 'in ' + h + 'h';
      return 'in ' + m + 'm';
    }
    const d = new Date(resetMs);
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    if (diffMs < 7 * 24 * 3600 * 1000) {
      const zhDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
      const enDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const wd = (isZh ? zhDays : enDays)[d.getDay()];
      return wd + ' ' + hh + ':' + mm;
    }
    return d.getMonth() + 1 + '/' + d.getDate() + ' ' + hh + ':' + mm;
  }

  const AG_QUOTA_OTHER_STYLES = ['lines', 'text', 'segments', 'rings', 'rows', 'hidden'];

  function normalizeQuotaOtherStyle(raw) {
    const s = String(raw || '').trim().toLowerCase();
    return AG_QUOTA_OTHER_STYLES.includes(s) ? s : 'lines';
  }

  function formatQuotaModelShort(modelLabel) {
    let s = typeof cleanModelLabel === 'function' ? cleanModelLabel(modelLabel) : String(modelLabel || '').trim();
    if (!s) return '';
    s = s.replace(/\.\s+[\s\S]*$/, '').replace(/[。，,]\s*[\s\S]*$/, '').trim();
    let isOrchestrator = false;
    if (/^orchestrator\b/i.test(s)) {
      const rest = s.replace(/^orchestrator\b/i, '').trim();
      if (rest) {
        isOrchestrator = true;
        const parenOnly = rest.match(/^[（(]\s*([^）)]+?)\s*[）)]$/);
        s = parenOnly ? parenOnly[1].trim() : rest;
      }
    }
    s = s.replace(/\s*[（(][^）)]*[）)]\s*$/g, '').trim();
    s = s.replace(/^(?:claude|gemini|gpt)\s+/i, '').trim();
    s = stripQuotaEffortSuffix(s) || s;
    if (isOrchestrator && s) {
      s = 'Orch·' + s;
    }
    return s.length > 18 ? s.slice(0, 17) + '…' : s;
  }

  function formatQuotaCountdownLabel(bucket, isZh, nowMs = Date.now(), compact = false) {
    if (!bucket) return '';
    const frac = Number(bucket.remainingFraction);
    if (Number.isFinite(frac) && frac >= 0.9999) {
      return isZh ? '满额' : 'Full';
    }
    if (!Number.isFinite(bucket.resetMs) || bucket.resetMs <= 0) return '—';
    const diffMs = bucket.resetMs - nowMs;
    if (diffMs <= 0) return '—';
    const totalMinutes = Math.floor(diffMs / 60000);
    if (totalMinutes < 24 * 60) {
      const mins = Math.max(1, totalMinutes);
      const h = Math.floor(mins / 60);
      const m = mins % 60;
      const hhmm = h + ':' + String(m).padStart(2, '0');
      if (compact) return isZh ? hhmm + ' 后' : hhmm;
      return isZh ? hhmm + ' 后重置' : 'resets ' + hhmm;
    }
    const detail = formatQuotaResetDetail(bucket.resetMs, bucket.remainingFraction, isZh, nowMs);
    if (detail === '—') return '—';
    if (compact) return detail;
    return isZh ? detail + ' 重置' : 'resets ' + detail;
  }

  function hasExpiredQuotaBucket(groups, nowMs = Date.now()) {
    if (!Array.isArray(groups) || groups.length === 0) return false;
    for (let i = 0; i < groups.length; i++) {
      const g = groups[i];
      if (!g || typeof g !== 'object') continue;
      const buckets = [g.fiveHour, g.weekly];
      for (let j = 0; j < buckets.length; j++) {
        const b = buckets[j];
        if (!b || typeof b !== 'object' || b.disabled) continue;
        const frac = Number(b.remainingFraction);
        if (Number.isFinite(frac) && frac >= 0.9999) continue;
        if (Number.isFinite(b.resetMs) && b.resetMs > 0 && nowMs >= b.resetMs) {
          return true;
        }
      }
    }
    return false;
  }

  function cleanupQuotaDom() {
    try {
      const el = document.getElementById('ag-quota');
      if (el) el.remove();
      const pop = document.getElementById('ag-quota-popover');
      if (pop) pop.remove();
      document.getElementById('ag-quota-analytics-wrap')?.remove();
      const tts = document.querySelectorAll ? document.querySelectorAll('.ag-quota-tt') : [];
      for (let i = 0; i < tts.length; i++) {
        try {
          tts[i].remove();
        } catch {}
      }
    } catch {}
  }

  function mountQuotaUi(boot, MODULES, SELECTORS, ENABLED, IS_SWARM_PLUGIN_FRAME, localCleanups) {
    if (IS_SWARM_PLUGIN_FRAME || !ENABLED) {
      cleanupQuotaDom();
      return;
    }
    if (typeof document === 'undefined' || !document.body) return;
    const SIDEBAR_ON = MODULES.quotaSidebar !== false;
    const PANEL_ON = MODULES.quota !== false && MODULES.metrics !== false;
    const overviewOnly = !SIDEBAR_ON && !PANEL_ON;
    if (overviewOnly && !MODULES.usageAnalytics) {
      cleanupQuotaDom();
      return;
    }
    if (!SIDEBAR_ON) {
      try {
        const staleSide = document.getElementById('ag-quota');
        if (staleSide) staleSide.remove();
        const stalePop = document.getElementById('ag-quota-popover');
        if (stalePop) stalePop.remove();
      } catch {}
    }
    if (!PANEL_ON) {
      try {
        const tts = document.querySelectorAll ? document.querySelectorAll('.ag-quota-tt') : [];
        for (let i = 0; i < tts.length; i++) {
          try {
            tts[i].remove();
          } catch {}
        }
      } catch {}
    }

    (function initQuotaUi() {
      const FETCH_INTERVAL_MS = 60000;
      const TICK_INTERVAL_MS = 30000;
      const FORCE_COOLDOWN_MS = 30000;
      const FORCE_POLL_INTERVAL_MS = 180000;
      const WAKE_CACHE_COOLDOWN_MS = 10000;
      const CLICK_FORCE_COOLDOWN_MS = 5000;

      const bootUserCfg = boot.userConfig && typeof boot.userConfig === 'object' ? boot.userConfig : {};
      let currentStyle = normalizeQuotaStyle(bootUserCfg.quotaStyle || boot.quotaStyle || 'segments');
      let otherStyle = normalizeQuotaOtherStyle(bootUserCfg.quotaOtherStyle || boot.quotaOtherStyle || 'lines');

      let disposed = false;
      let cachedService = null;
      let tappedService = null;
      let tappedOriginal = null;
      let tappedWrapper = null;
      let tappedHadOwnProp = false;
      let internalFetchDepth = 0;
      let fetchInFlight = false;
      let pendingForceRefresh = false;
      let pendingForceManual = false;
      let hasDoneInitialForceRefresh = false;
      let lastFetchAt = 0;
      let lastForceFetchAt = 0;
      let lastGroups = null;
      let snapshotAt = 0;
      let lastModelLabel = '';
      let lastMainEl = null;
      let lastMainGroups = null;
      let lastMainRenderKey = '';
      let lastMainTitle = '';
      window.__ag_get_quota_snapshot = () => ({
        groups: lastGroups || [],
        fetchedAtMs: snapshotAt,
        activeModel: lastModelLabel || readCurrentModelLabel()
      });
      let fetchTimer = null;
      let tickTimer = null;
      let obsTimer = null;
      let clickCheckTimer = null;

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

      function untapCloudCodeService() {
        if (tappedService && tappedOriginal && tappedWrapper) {
          try {
            if (tappedService.retrieveUserQuotaSummary === tappedWrapper) {
              if (tappedHadOwnProp) {
                tappedService.retrieveUserQuotaSummary = tappedOriginal;
              } else {
                delete tappedService.retrieveUserQuotaSummary;
              }
            }
          } catch {}
        }
        tappedService = null;
        tappedOriginal = null;
        tappedWrapper = null;
        tappedHadOwnProp = false;
      }

      function tapCloudCodeService(svc) {
        if (!svc || typeof svc.retrieveUserQuotaSummary !== 'function') return;
        if (svc === tappedService && svc.retrieveUserQuotaSummary === tappedWrapper) return;
        untapCloudCodeService();
        const hadOwnProp = Object.prototype.hasOwnProperty.call(svc, 'retrieveUserQuotaSummary');
        const desc = hadOwnProp ? Object.getOwnPropertyDescriptor(svc, 'retrieveUserQuotaSummary') : null;
        if (desc && (!desc.writable || !desc.configurable)) return;
        if (!hadOwnProp && !Object.isExtensible(svc)) return;
        const orig = svc.retrieveUserQuotaSummary;
        const wrapper = function agQuotaTappedRetrieve(forceRefresh) {
          const p = orig.apply(this, arguments);
          if (!disposed && internalFetchDepth === 0 && p && typeof p.then === 'function') {
            p.then(
              (res) => {
                if (disposed) return;
                const now = Date.now();
                if (forceRefresh === true) {
                  lastForceFetchAt = now;
                  hasDoneInitialForceRefresh = true;
                }
                applyQuotaResponse(res, now);
              },
              () => {}
            );
          }
          return p;
        };
        try {
          svc.retrieveUserQuotaSummary = wrapper;
          tappedService = svc;
          tappedOriginal = orig;
          tappedWrapper = wrapper;
          tappedHadOwnProp = hadOwnProp;
        } catch {}
      }

      function tryExtractCloudCodeServiceFromEl(el) {
        if (!el) return null;
        const fk = Object.keys(el).find(
          (k) => k.startsWith('__reactFiber$') || k.startsWith('__reactInternalInstance$')
        );
        if (!fk) return null;
        let f = el[fk];
        for (let i = 0; f && i < 120; i++, f = f.return) {
          const v = f.memoizedProps && f.memoizedProps.value;
          const c = v && v.core;
          const svc = c && c.cloudCodeService;
          if (svc && typeof svc.retrieveUserQuotaSummary === 'function') {
            cachedService = svc;
            if (!overviewOnly) tapCloudCodeService(svc);
            return svc;
          }
        }
        return null;
      }

      function findCloudCodeService() {
        if (cachedService && typeof cachedService.retrieveUserQuotaSummary === 'function') {
          if (!overviewOnly) tapCloudCodeService(cachedService);
          return cachedService;
        }
        try {
          const probed = new Set();
          const probeWithAncestors = (startEl) => {
            let cur = startEl;
            for (let depth = 0; cur && cur !== document.body && cur !== document.documentElement && depth < 12; depth++) {
              if (!probed.has(cur)) {
                probed.add(cur);
                const svc = tryExtractCloudCodeServiceFromEl(cur);
                if (svc) return svc;
              }
              cur = cur.parentElement;
            }
            return null;
          };

          const anchorSelectors = [
            '[data-testid="settings-button"]',
            '[data-testid="conversation-list-sidebar"]',
            '[data-testid="model-selector-trigger"]',
            '#root',
            '#app'
          ];
          for (let i = 0; i < anchorSelectors.length; i++) {
            const anchor = document.querySelector ? document.querySelector(anchorSelectors[i]) : null;
            if (!anchor) continue;
            const svc = probeWithAncestors(anchor);
            if (svc) return svc;
          }

          // Bounded iterative BFS fallback without querySelectorAll('body *').
          // Keep `enqueued` separate from `probed` so probed root containers (#root/#app) still expand children.
          const rootChildren = document.body && document.body.children ? document.body.children : null;
          if (rootChildren && rootChildren.length > 0) {
            const enqueued = new Set();
            const queue = [];
            for (let i = 0; i < rootChildren.length; i++) {
              const ch = rootChildren[i];
              if (ch && !enqueued.has(ch)) {
                enqueued.add(ch);
                queue.push(ch);
              }
            }
            let scanned = 0;
            for (let head = 0; head < queue.length && scanned < 300; head++) {
              const el = queue[head];
              if (!el) continue;
              if (!probed.has(el)) {
                probed.add(el);
                scanned++;
                const svc = tryExtractCloudCodeServiceFromEl(el);
                if (svc) return svc;
              }
              const kids = el.children;
              if (kids && kids.length > 0 && queue.length < 300) {
                for (let j = 0; j < kids.length && queue.length < 300; j++) {
                  const k = kids[j];
                  if (k && !enqueued.has(k)) {
                    enqueued.add(k);
                    queue.push(k);
                  }
                }
              }
            }
          }
        } catch {}
        return null;
      }

      function readCurrentModelLabel() {
        try {
          return typeof getSelectedModelLabel === 'function' ? getSelectedModelLabel() || '' : '';
        } catch {
          return '';
        }
      }

      function onQuotaClick() {
        if (disposed) return;
        void fetchQuota(true, { manual: true });
        if (MODULES.usageAnalytics && typeof window.__ag_open_usage_analytics === 'function') {
          window.__ag_open_usage_analytics();
        }
      }

      function isHorizontalFlexRow(el) {
        if (!el) return false;
        try {
          if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
            const cs = window.getComputedStyle(el);
            if (cs && cs.display) {
              if (cs.display === 'flex' || cs.display === 'inline-flex') {
                return cs.flexDirection !== 'column' && cs.flexDirection !== 'column-reverse';
              }
              return false;
            }
          }
        } catch {}
        const cls = typeof el.className === 'string' ? el.className : '';
        if (!cls) return false;
        const tokens = cls.trim().split(/\s+/);
        return (
          (tokens.includes('flex') || tokens.includes('inline-flex')) &&
          !tokens.includes('flex-col') &&
          !tokens.includes('flex-col-reverse')
        );
      }

      function resolveQuotaMountTarget(settingsBtn) {
        const directParent = settingsBtn && settingsBtn.parentElement;
        if (!settingsBtn || !directParent) return null;
        let anchor = settingsBtn;
        let parent = directParent;
        for (
          let depth = 0;
          depth < 3 &&
          parent &&
          parent.parentElement &&
          parent.parentElement !== document.body &&
          parent.parentElement !== document.documentElement &&
          isHorizontalFlexRow(parent);
          depth++
        ) {
          anchor = parent;
          parent = parent.parentElement;
        }
        if (parent !== directParent && !isHorizontalFlexRow(parent)) {
          return { parent, anchor };
        }
        return { parent: directParent, anchor: settingsBtn };
      }

      function ensureQuotaMount() {
        if (!SIDEBAR_ON) return null;
        const settingsBtn = document.querySelector('[data-testid="settings-button"]');
        const target = resolveQuotaMountTarget(settingsBtn);
        if (!target) {
          return null;
        }
        const { parent, anchor } = target;
        let el = document.getElementById('ag-quota');
        if (!el) {
          el = document.createElement('div');
          el.id = 'ag-quota';
          el.className = 'ag-quota';
          el.setAttribute('data-style', currentStyle);
        }
        if (!el.__agQuotaClickBound && typeof el.addEventListener === 'function') {
          el.__agQuotaClickBound = true;
          el.addEventListener('click', onQuotaClick);
        }
        if (el.parentElement !== parent || el.nextElementSibling !== anchor) {
          try {
            parent.insertBefore(el, anchor);
          } catch {
            return null;
          }
        }
        return el;
      }

      /* ---------------- primitive builders ---------------- */
      function wl(label) {
        return '<span class="ag-quota-wl">' + escHtml(label) + '</span>';
      }

      function buildFiveSegBarHtml(pct, level) {
        const segs = computeQuotaSegments(pct);
        let segsHtml = '';
        for (let i = 0; i < segs.length; i++) {
          segsHtml +=
            '<span class="ag-quota-seg"><span class="ag-quota-seg-fill" style="width:' + segs[i] + '%"></span></span>';
        }
        return '<div class="ag-quota-bar" data-level="' + level + '">' + segsHtml + '</div>';
      }

      function buildContinuousBarHtml(pct, level, extraClass = '') {
        const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
        return (
          '<div class="ag-quota-cbar' +
          (extraClass ? ' ' + extraClass : '') +
          '" data-level="' +
          level +
          '"><span class="ag-quota-cbar-fill" style="width:' +
          clamped +
          '%"></span></div>'
        );
      }

      function buildDotMatrixHtml(pct, level) {
        const dots = computeQuotaDotLevels(pct, 20);
        let html = '';
        for (let i = 0; i < dots.length; i++) {
          html += '<span class="ag-quota-dot" data-state="' + (dots[i] === 'empty' ? 'empty' : 'full') + '"></span>';
        }
        return '<div class="ag-quota-dots" data-level="' + level + '">' + html + '</div>';
      }

      function buildCompactTicksHtml(pct, level) {
        const segs = computeQuotaSegments(pct);
        let html = '';
        for (let i = 0; i < segs.length; i++) {
          html += '<span class="ag-quota-vtick"><span class="ag-quota-vtick-fill" style="width:' + segs[i] + '%"></span></span>';
        }
        return '<span class="ag-quota-vticks" data-level="' + level + '">' + html + '</span>';
      }

      function buildMiniSegHtml(pct, level) {
        const segs = computeQuotaSegments(pct);
        let html = '';
        for (let i = 0; i < segs.length; i++) {
          html += '<span class="ag-quota-ms"><span style="width:' + segs[i] + '%"></span></span>';
        }
        return '<span class="ag-quota-mseg" data-level="' + level + '">' + html + '</span>';
      }

      function buildRingSvgHtml(pct, level, size = 24) {
        const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
        return (
          '<svg class="ag-quota-ring-svg" data-level="' +
          level +
          '" width="' +
          size +
          '" height="' +
          size +
          '" viewBox="0 0 36 36" aria-hidden="true">' +
          '<circle class="ag-quota-ring-track" cx="18" cy="18" r="14.5"/>' +
          (clamped > 0
            ? '<circle class="ag-quota-ring-arc" cx="18" cy="18" r="14.5" pathLength="100" stroke-dasharray="' +
              clamped +
              ' 100"/>'
            : '') +
          '</svg>'
        );
      }

      function buildGaugeSvgHtml(pct, level) {
        const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
        return (
          '<svg class="ag-quota-gauge-svg" data-level="' +
          level +
          '" width="56" height="30" viewBox="0 0 56 30" aria-hidden="true">' +
          '<path class="ag-quota-gauge-track" d="M4 27 A24 24 0 0 1 52 27"/>' +
          (clamped > 0
            ? '<path class="ag-quota-gauge-arc" pathLength="100" stroke-dasharray="' +
              clamped +
              ' 100" d="M4 27 A24 24 0 0 1 52 27"/>'
            : '') +
          '</svg>'
        );
      }

      function windowEntries(group) {
        const out = [];
        if (group.fiveHour) out.push({ label: '5h', b: group.fiveHour });
        if (group.weekly) out.push({ label: '7d', b: group.weekly });
        return out;
      }

      function bucketLevel(b) {
        return b && b.disabled ? 'disabled' : classifyQuotaLevel(b && b.pct);
      }

      function bucketDisabledAttr(b, isZh) {
        if (!b || !b.disabled) return '';
        const tip = isZh
          ? '周限额已耗尽，当前窗口暂不生效'
          : b.disabledReason || 'Paused while weekly limit is reached';
        return ' data-disabled="true" title="' + escHtml(tip) + '"';
      }

      /* ---------------- current pool ---------------- */
      function buildActiveHeaderHtml(group, modelLabel, isZh) {
        const entries = windowEntries(group);
        const activeEntries = entries.filter((e) => !e.b.disabled);
        const levelEntries = activeEntries.length > 0 ? activeEntries : entries;
        const minPct = levelEntries.reduce((m, e) => Math.min(m, e.b.pct), 100);
        const modelFull =
          typeof cleanModelLabel === 'function' ? cleanModelLabel(modelLabel) : String(modelLabel || '').trim();
        const modelShort = formatQuotaModelShort(modelLabel);
        return (
          '<div class="ag-quota-hd" data-level="' +
          classifyQuotaLevel(minPct) +
          '">' +
          '<span class="ag-quota-hd-dot"></span>' +
          '<span class="ag-quota-hd-name">' +
          escHtml(group.shortLabel) +
          '</span>' +
          '<span class="ag-quota-badge">' +
          (isZh ? '当前' : 'Active') +
          '</span>' +
          (modelShort
            ? '<span class="ag-quota-hd-model"' +
              (modelFull ? ' title="' + escHtml(modelFull) + '"' : '') +
              '>' +
              escHtml(modelShort) +
              '</span>'
            : '') +
          '</div>'
        );
      }

      function buildActiveBodyHtml(group, style, isZh, nowMs) {
        const entries = windowEntries(group);
        if (style === 'rings' || style === 'gauge') {
          const tiles = entries
            .map((e) => {
              const lvl = bucketLevel(e.b);
              const disAttr = bucketDisabledAttr(e.b, isZh);
              const t = formatQuotaCountdownLabel(e.b, isZh, nowMs, true);
              if (style === 'rings') {
                return (
                  '<div class="ag-quota-tile" data-level="' +
                  lvl +
                  '"' +
                  disAttr +
                  '>' +
                  buildRingSvgHtml(e.b.pct, lvl, 24) +
                  '<div class="ag-quota-tile-tv"><span class="ag-quota-tile-top">' +
                  wl(e.label) +
                  '<b>' +
                  e.b.pct +
                  '%</b></span><em>' +
                  escHtml(t) +
                  '</em></div></div>'
                );
              }
              return (
                '<div class="ag-quota-tile ag-quota-gtile" data-level="' +
                lvl +
                '"' +
                disAttr +
                '><div class="ag-quota-gauge-dial">' +
                buildGaugeSvgHtml(e.b.pct, lvl) +
                '<b class="ag-quota-gauge-pct">' +
                e.b.pct +
                '%</b></div><div class="ag-quota-gmeta">' +
                wl(e.label) +
                '<em>' +
                escHtml(t) +
                '</em></div></div>'
              );
            })
            .join('');
          return '<div class="ag-quota-tiles">' + tiles + '</div>';
        }
        if (style === 'compact') {
          return entries
            .map((e) => {
              const lvl = bucketLevel(e.b);
              const disAttr = bucketDisabledAttr(e.b, isZh);
              const shortT = formatQuotaCountdownLabel(e.b, isZh, nowMs, true);
              return (
                '<div class="ag-quota-crow" data-level="' +
                lvl +
                '"' +
                disAttr +
                '>' +
                wl(e.label) +
                buildCompactTicksHtml(e.b.pct, lvl) +
                '<b>' +
                e.b.pct +
                '%</b><em>' +
                escHtml(shortT) +
                '</em></div>'
              );
            })
            .join('');
        }
        const viz =
          style === 'bar'
            ? (p, l) => buildContinuousBarHtml(p, l, 'ag-quota-cbar-main')
            : style === 'dots'
            ? buildDotMatrixHtml
            : buildFiveSegBarHtml;
        return entries
          .map((e) => {
            const lvl = bucketLevel(e.b);
            const disAttr = bucketDisabledAttr(e.b, isZh);
            return (
              '<div class="ag-quota-row" data-level="' +
              lvl +
              '"' +
              disAttr +
              '><div class="ag-quota-head">' +
              wl(e.label) +
              '<b class="ag-quota-pct">' +
              e.b.pct +
              '<small>%</small></b>' +
              '<span class="ag-quota-time">' +
              escHtml(formatQuotaCountdownLabel(e.b, isZh, nowMs, false)) +
              '</span></div>' +
              viz(e.b.pct, lvl) +
              '</div>'
            );
          })
          .join('');
      }

      /* ---------------- other pools ---------------- */
      function buildOtherPoolHtml(group, style, isZh, nowMs) {
        const entries = windowEntries(group);
        const name = '<span class="ag-quota-o-name">' + escHtml(group.shortLabel) + '</span>';
        const idle = '<em>' + (isZh ? '未在使用' : 'Idle') + '</em>';
        if (style === 'rings') {
          const items = entries
            .map((e) => {
              const lvl = bucketLevel(e.b);
              const disAttr = bucketDisabledAttr(e.b, isZh);
              const t = formatQuotaCountdownLabel(e.b, isZh, nowMs, true);
              return (
                '<div class="ag-quota-o-rcol" data-level="' +
                lvl +
                '"' +
                disAttr +
                '><span class="ag-quota-o-ring">' +
                buildRingSvgHtml(e.b.pct, lvl, 18) +
                '</span><div class="ag-quota-o-rtv"><span class="ag-quota-oi">' +
                wl(e.label) +
                '<b>' +
                e.b.pct +
                '%</b></span><em class="ag-quota-o-time">' +
                escHtml(t) +
                '</em></div></div>'
              );
            })
            .join('');
          return (
            '<div class="ag-quota-o" data-ostyle="rings"><div class="ag-quota-o-hd">' +
            name +
            idle +
            '</div><div class="ag-quota-o-grid">' +
            items +
            '</div></div>'
          );
        }
        if (style === 'text') {
          const items = entries
            .map((e) => {
              const lvl = bucketLevel(e.b);
              const disAttr = bucketDisabledAttr(e.b, isZh);
              const tInline = formatQuotaCountdownLabel(e.b, isZh, nowMs, true);
              return (
                '<div class="ag-quota-o-tcol" data-level="' +
                lvl +
                '"' +
                disAttr +
                '>' +
                wl(e.label) +
                '<b>' +
                e.b.pct +
                '%</b><em class="ag-quota-o-time">' +
                escHtml(tInline) +
                '</em></div>'
              );
            })
            .join('');
          return (
            '<div class="ag-quota-o" data-ostyle="text"><div class="ag-quota-o-hd">' +
            name +
            idle +
            '</div><div class="ag-quota-o-grid">' +
            items +
            '</div></div>'
          );
        }
        if (style === 'segments') {
          const items = entries
            .map((e) => {
              const lvl = bucketLevel(e.b);
              const disAttr = bucketDisabledAttr(e.b, isZh);
              const g = buildMiniSegHtml(e.b.pct, lvl);
              const t = formatQuotaCountdownLabel(e.b, isZh, nowMs, true);
              return (
                '<div class="ag-quota-o-col" data-level="' +
                lvl +
                '"' +
                disAttr +
                '><span class="ag-quota-oi">' +
                wl(e.label) +
                g +
                '<b>' +
                e.b.pct +
                '%</b></span><em class="ag-quota-o-time">' +
                escHtml(t) +
                '</em></div>'
              );
            })
            .join('');
          return (
            '<div class="ag-quota-o" data-ostyle="segments"><div class="ag-quota-o-hd">' +
            name +
            idle +
            '</div><div class="ag-quota-o-grid">' +
            items +
            '</div></div>'
          );
        }
        if (style === 'rows') {
          const rows = entries
            .map((e) => {
              const lvl = bucketLevel(e.b);
              const disAttr = bucketDisabledAttr(e.b, isZh);
              const t = formatQuotaCountdownLabel(e.b, isZh, nowMs, true);
              return (
                '<div class="ag-quota-orow" data-level="' +
                lvl +
                '"' +
                disAttr +
                '>' +
                wl(e.label) +
                buildContinuousBarHtml(e.b.pct, lvl, 'ag-quota-mb') +
                '<b>' +
                e.b.pct +
                '%</b><em>' +
                escHtml(t) +
                '</em></div>'
              );
            })
            .join('');
          return '<div class="ag-quota-o" data-ostyle="rows"><div class="ag-quota-o-hd">' + name + idle + '</div>' + rows + '</div>';
        }
        // default: labelled lines
        const items = entries
          .map((e) => {
            const lvl = bucketLevel(e.b);
            const disAttr = bucketDisabledAttr(e.b, isZh);
            const t = formatQuotaCountdownLabel(e.b, isZh, nowMs, true);
            return (
              '<div class="ag-quota-o-col" data-level="' +
              lvl +
              '"' +
              disAttr +
              '><span class="ag-quota-oi">' +
              wl(e.label) +
              buildContinuousBarHtml(e.b.pct, lvl, 'ag-quota-mb') +
              '<b>' +
              e.b.pct +
              '%</b></span><em class="ag-quota-o-time">' +
              escHtml(t) +
              '</em></div>'
            );
          })
          .join('');
        return (
          '<div class="ag-quota-o" data-ostyle="lines"><div class="ag-quota-o-hd">' +
          name +
          idle +
          '</div><div class="ag-quota-o-grid">' +
          items +
          '</div></div>'
        );
      }

      function buildMainQuotaHtml(groups, activeIdx, style, oStyle, modelLabel, isZh, nowMs) {
        const activeGroup = groups[activeIdx];
        let html = buildActiveHeaderHtml(activeGroup, modelLabel, isZh);
        html += '<div class="ag-quota-body">' + buildActiveBodyHtml(activeGroup, style, isZh, nowMs) + '</div>';
        if (oStyle !== 'hidden') {
          let others = '';
          for (let i = 0; i < groups.length; i++) {
            if (i === activeIdx) continue;
            if (!groups[i].fiveHour && !groups[i].weekly) continue;
            others += buildOtherPoolHtml(groups[i], oStyle, isZh, nowMs);
          }
          if (others) html += '<div class="ag-quota-sep"></div>' + others;
        }
        return html;
      }

      /* ---------------- telemetry panel footer ---------------- */
      function buildTelemetryFooterHtml(groups, activeIdx, isZh, nowMs) {
        const active = groups[activeIdx];
        const items = windowEntries(active)
          .map((e) => {
            const lvl = bucketLevel(e.b);
            const disAttr = bucketDisabledAttr(e.b, isZh);
            return (
              '<span class="ag-quota-oi" data-level="' +
              lvl +
              '"' +
              disAttr +
              '>' +
              wl(e.label) +
              buildContinuousBarHtml(e.b.pct, lvl, 'ag-quota-mb') +
              '<b>' +
              e.b.pct +
              '%</b><em>' +
              escHtml(formatQuotaCountdown(e.b.resetMs, e.b.remainingFraction, nowMs) === '—' ? '' : formatQuotaCountdown(e.b.resetMs, e.b.remainingFraction, nowMs)) +
              '</em></span>'
            );
          })
          .join('');
        return (
          '<span class="ag-quota-badge">' +
          (isZh ? '当前' : 'Active') +
          '</span><span class="ag-quota-tt-name">' +
          escHtml(active.shortLabel) +
          '</span>' +
          items
        );
      }

      function resolveTooltipScopeBox(tt, scopeEl) {
        if (scopeEl) return scopeEl;
        try {
          const ownerKey = (tt && tt.getAttribute && tt.getAttribute('data-ag-owner-pane')) || '';
          if (ownerKey) {
            const pills = document.querySelectorAll('.ag-live-metrics-pill');
            for (let i = 0; i < pills.length; i++) {
              if (pills[i].getAttribute('data-ag-pane') === ownerKey) {
                const box = pills[i].closest && pills[i].closest('[id="' + SELECTORS.inputBoxId + '"]');
                if (box) return box;
              }
            }
          }
        } catch {}
        return null;
      }

      function computeQuotaTimeSig(groups, nowMs) {
        let sig = '';
        for (let i = 0; i < groups.length; i++) {
          const g = groups[i];
          const w = g && g.weekly;
          const f = g && g.fiveHour;
          const wm = w && Number.isFinite(w.resetMs) && w.resetMs > 0 ? (w.resetMs - nowMs <= 0 ? -1 : Math.floor((w.resetMs - nowMs) / 60000)) : -2;
          const fm = f && Number.isFinite(f.resetMs) && f.resetMs > 0 ? (f.resetMs - nowMs <= 0 ? -1 : Math.floor((f.resetMs - nowMs) / 60000)) : -2;
          sig += wm + ':' + fm + '|';
        }
        return sig;
      }

      function isDescendantOrSelf(ancestor, node) {
        if (!ancestor || !node) return false;
        if (ancestor === node) return true;
        if (typeof ancestor.contains === 'function') {
          try {
            return ancestor.contains(node);
          } catch {}
        }
        let cur = node;
        for (let depth = 0; cur && depth < 64; depth++) {
          if (cur === ancestor) return true;
          cur = cur.parentElement || cur.parentNode;
        }
        return false;
      }

      function decorateTelemetryTooltip(tt, scopeEl) {
        if (disposed || !PANEL_ON || !tt || !lastGroups || lastGroups.length === 0) return;
        try {
          const isZh = isZhUi();
          const nowMs = Date.now();
          const box = resolveTooltipScopeBox(tt, scopeEl);
          const modelLabel =
            (box && typeof getSelectedModelLabel === 'function' ? getSelectedModelLabel(box) : '') ||
            readCurrentModelLabel();
          const activeIdx = Math.max(0, matchActiveQuotaGroupIndex(lastGroups, modelLabel));
          if (!lastGroups[activeIdx]) return;
          let foot = tt.querySelector ? tt.querySelector('.ag-quota-tt') : null;
          if (!foot) {
            foot = document.createElement('div');
            foot.className = 'ag-quota-tt';
            tt.appendChild(foot);
          } else if (foot.parentElement === tt && tt.lastElementChild !== foot) {
            tt.appendChild(foot);
          }
          const timeSig = computeQuotaTimeSig(lastGroups, nowMs);
          if (
            foot.__agQuotaTtGroups === lastGroups &&
            foot.__agQuotaTtActiveIdx === activeIdx &&
            foot.__agQuotaTtIsZh === isZh &&
            foot.__agQuotaTtTimeSig === timeSig &&
            foot.innerHTML
          ) {
            return;
          }
          const html = buildTelemetryFooterHtml(lastGroups, activeIdx, isZh, nowMs);
          if (foot.innerHTML !== html) foot.innerHTML = html;
          foot.__agQuotaTtGroups = lastGroups;
          foot.__agQuotaTtActiveIdx = activeIdx;
          foot.__agQuotaTtIsZh = isZh;
          foot.__agQuotaTtTimeSig = timeSig;
        } catch {}
      }

      // When only Analytics is enabled, read quota on entry to Overview or explicit refresh.
      if (overviewOnly) {
        window.__ag_load_overview_quota = () => { void fetchQuota(true); };
        const refreshOverview = () => { void fetchQuota(true, { manual: true }); };
        document.addEventListener('ag-quota-refresh', refreshOverview);
        localCleanups.push(() => {
          disposed = true;
          document.removeEventListener('ag-quota-refresh', refreshOverview);
          delete window.__ag_load_overview_quota;
          delete window.__ag_get_quota_snapshot;
        });
        return;
      }

      window.__ag_quota_decorate_tt = decorateTelemetryTooltip;

      function refreshTelemetryFooter() {
        if (!PANEL_ON) return;
        const tt = document.getElementById('ag-live-metrics-tooltip');
        if (tt) decorateTelemetryTooltip(tt);
      }

      function renderQuota() {
        if (disposed) return;
        if (!lastGroups || lastGroups.length === 0) {
          lastMainEl = null;
          lastMainGroups = null;
          lastMainRenderKey = '';
          lastMainTitle = '';
          cleanupQuotaDom();
          return;
        }
        const nowMs = Date.now();
        const isZh = isZhUi();
        const modelLabel = readCurrentModelLabel();
        lastModelLabel = modelLabel;
        const activeIdx = Math.max(0, matchActiveQuotaGroupIndex(lastGroups, modelLabel));
        if (!lastGroups[activeIdx]) {
          lastMainEl = null;
          lastMainGroups = null;
          lastMainRenderKey = '';
          lastMainTitle = '';
          cleanupQuotaDom();
          return;
        }
        refreshTelemetryFooter();

        const el = ensureQuotaMount();
        if (!el) return;
        if (el !== lastMainEl) {
          lastMainEl = el;
          lastMainGroups = null;
          lastMainRenderKey = '';
          lastMainTitle = '';
        }
        if (el.getAttribute('data-style') !== currentStyle) {
          el.setAttribute('data-style', currentStyle);
        }
        if (el.getAttribute('data-ostyle') !== otherStyle) {
          el.setAttribute('data-ostyle', otherStyle);
        }
        const nextTitle = MODULES.usageAnalytics
          ? isZh
            ? '点击打开用量与分析'
            : 'Click to open Usage & Analytics'
          : isZh
          ? '点击立即刷新额度'
          : 'Click to refresh quota';
        if (nextTitle !== lastMainTitle || el.getAttribute('title') !== nextTitle) {
          el.setAttribute('title', nextTitle);
          lastMainTitle = nextTitle;
        }
        const timeSig = computeQuotaTimeSig(lastGroups, nowMs);
        const renderKey =
          activeIdx + '|' + currentStyle + '|' + otherStyle + '|' + modelLabel + '|' + (isZh ? '1' : '0') + '|' + timeSig;
        if (lastMainGroups === lastGroups && renderKey === lastMainRenderKey && el.innerHTML) {
          return;
        }
        const nextHtml = buildMainQuotaHtml(lastGroups, activeIdx, currentStyle, otherStyle, modelLabel, isZh, nowMs);
        if (el.innerHTML !== nextHtml) {
          el.innerHTML = nextHtml;
        }
        lastMainGroups = lastGroups;
        lastMainRenderKey = renderKey;
      }

      window.__ag_set_quota_style = (nextStyle) => {
        if (disposed) return;
        const normalized = normalizeQuotaStyle(nextStyle);
        if (normalized !== currentStyle) {
          currentStyle = normalized;
          renderQuota();
        }
      };

      window.__ag_set_quota_other_style = (nextStyle) => {
        if (disposed) return;
        const normalized = normalizeQuotaOtherStyle(nextStyle);
        if (normalized !== otherStyle) {
          otherStyle = normalized;
          renderQuota();
        }
      };

      function applyQuotaResponse(res, nowMs = Date.now()) {
        if (disposed) return false;
        const groups = parseQuotaSummary(res);
        lastFetchAt = nowMs;
        if (groups.length > 0) {
          lastGroups = groups;
          snapshotAt = nowMs;
          if (MODULES.usageAnalytics && typeof CustomEvent === 'function') {
            document.dispatchEvent(new CustomEvent('ag-quota-updated'));
          }
          if (!overviewOnly) renderQuota();
          return true;
        }
        return false;
      }

      async function fetchQuota(force = false, opts = null) {
        if (disposed || document.hidden) return;
        const manual = Boolean(opts && opts.manual);
        const wantForce = Boolean(force);
        const nowBefore = Date.now();
        if (wantForce && !manual && lastForceFetchAt > 0 && nowBefore - lastForceFetchAt < FORCE_COOLDOWN_MS) {
          if (lastGroups && nowBefore - lastFetchAt < WAKE_CACHE_COOLDOWN_MS) return;
          return fetchQuota(false);
        }
        if (wantForce && manual && lastForceFetchAt > 0 && nowBefore - lastForceFetchAt < CLICK_FORCE_COOLDOWN_MS) {
          return;
        }
        if (fetchInFlight) {
          if (wantForce) {
            pendingForceRefresh = true;
            if (manual) pendingForceManual = true;
          }
          return;
        }
        const svc = findCloudCodeService();
        if (!svc) return;
        fetchInFlight = true;
        let shouldFollowUpForce = false;
        let fetchOk = false;
        try {
          internalFetchDepth++;
          let req;
          try {
            req = svc.retrieveUserQuotaSummary(wantForce);
          } finally {
            internalFetchDepth--;
          }
          const res = await req;
          if (disposed) return;
          fetchOk = true;
          const now = Date.now();
          if (wantForce) {
            lastForceFetchAt = now;
            hasDoneInitialForceRefresh = true;
          }
          applyQuotaResponse(res, now);
          if (!wantForce && !hasDoneInitialForceRefresh) {
            hasDoneInitialForceRefresh = true;
            shouldFollowUpForce = true;
          }
        } catch {
          cachedService = null;
          untapCloudCodeService();
        } finally {
          fetchInFlight = false;
        }
        if (!disposed && !document.hidden) {
          if (pendingForceRefresh) {
            const nextManual = pendingForceManual;
            pendingForceRefresh = false;
            pendingForceManual = false;
            void fetchQuota(true, nextManual ? { manual: true } : null);
          } else if (shouldFollowUpForce && fetchOk) {
            void fetchQuota(true);
          }
        }
      }

      function checkDomAndModel() {
        if (disposed || document.hidden) return;
        if (!lastGroups || lastGroups.length === 0) {
          if (!fetchInFlight && Date.now() - lastFetchAt >= 5000) {
            void fetchQuota(false);
          }
          return;
        }
        let needsRemount = false;
        if (SIDEBAR_ON) {
          const settingsBtn = document.querySelector('[data-testid="settings-button"]');
          const target = resolveQuotaMountTarget(settingsBtn);
          const el = document.getElementById('ag-quota');
          needsRemount = Boolean(
            target &&
              (!el || el.parentElement !== target.parent || el.nextElementSibling !== target.anchor)
          );
        }
        const curModel = readCurrentModelLabel();
        if (needsRemount || (curModel && curModel !== lastModelLabel)) {
          renderQuota();
        } else {
          refreshTelemetryFooter();
        }
      }

      function isQuotaRelevantMutationBatch(records) {
        if (!Array.isArray(records) || records.length === 0) return true;
        if (!lastGroups || lastGroups.length === 0) {
          return !fetchInFlight && Date.now() - lastFetchAt >= 5000;
        }
        let quotaEl = null;
        if (SIDEBAR_ON) {
          quotaEl = lastMainEl && lastMainEl.isConnected ? lastMainEl : document.getElementById('ag-quota');
          if (!quotaEl || !quotaEl.isConnected) return true;
        }
        const curModel = readCurrentModelLabel();
        if (curModel && curModel !== lastModelLabel) return true;

        const quotaParent = quotaEl ? quotaEl.parentElement : null;
        const metricsTt = PANEL_ON ? document.getElementById('ag-live-metrics-tooltip') : null;
        const modelTrigger = document.querySelector ? document.querySelector('[data-testid="model-selector-trigger"]') : null;

        for (let i = 0; i < records.length; i++) {
          const r = records[i];
          if (!r) continue;
          const t = r.target;
          if (!t) return true;
          if (quotaEl && isDescendantOrSelf(quotaEl, t)) continue;
          if (metricsTt && isDescendantOrSelf(metricsTt, t)) {
            const foot = metricsTt.querySelector ? metricsTt.querySelector('.ag-quota-tt') : null;
            if (foot && isDescendantOrSelf(foot, t)) continue;
            return true;
          }
          if (t === document.body) {
            const added = r.addedNodes;
            if (added && added.length > 0) {
              for (let j = 0; j < added.length; j++) {
                const n = added[j];
                if (!n || n.nodeType !== 1) continue;
                if (n.id === 'ag-live-metrics-tooltip') return true;
                if (quotaParent && isDescendantOrSelf(n, quotaParent)) return true;
              }
            }
            const removed = r.removedNodes;
            if (removed && removed.length > 0 && quotaParent) {
              for (let j = 0; j < removed.length; j++) {
                if (isDescendantOrSelf(removed[j], quotaParent)) return true;
              }
            }
            continue;
          }
          if (
            quotaParent &&
            (t === quotaParent || isDescendantOrSelf(quotaParent, t) || isDescendantOrSelf(t, quotaParent))
          ) {
            return true;
          }
          if (modelTrigger && (t === modelTrigger || isDescendantOrSelf(modelTrigger, t))) {
            return true;
          }
        }
        return false;
      }

      function scheduleObsCheck() {
        if (disposed || obsTimer) return;
        let done = false;
        const tid = setTimeout(() => {
          done = true;
          obsTimer = null;
          checkDomAndModel();
        }, 250);
        if (!done) obsTimer = tid;
      }

      const observer =
        typeof MutationObserver !== 'undefined'
          ? new MutationObserver((records) => {
              if (disposed || document.hidden) return;
              if (!isQuotaRelevantMutationBatch(records)) return;
              scheduleObsCheck();
            })
          : null;
      if (observer && document.body) {
        try {
          observer.observe(document.body, { childList: true, subtree: true });
        } catch {}
      }

      const onWake = () => {
        if (disposed || document.hidden) return;
        const now = Date.now();
        if (!lastGroups || hasExpiredQuotaBucket(lastGroups, now)) {
          void fetchQuota(true);
        } else if (now - lastForceFetchAt >= FORCE_COOLDOWN_MS) {
          void fetchQuota(true);
        } else if (now - lastFetchAt >= WAKE_CACHE_COOLDOWN_MS) {
          void fetchQuota(false);
        } else {
          renderQuota();
        }
      };

      const onDocClick = () => {
        if (disposed) return;
        if (clickCheckTimer) clearTimeout(clickCheckTimer);
        clickCheckTimer = setTimeout(() => {
          clickCheckTimer = null;
          checkDomAndModel();
        }, 120);
      };

      const refreshSnapshot = () => { void fetchQuota(true, { manual: true }); };
      if (MODULES.usageAnalytics) document.addEventListener('ag-quota-refresh', refreshSnapshot);
      document.addEventListener('visibilitychange', onWake);
      window.addEventListener('focus', onWake);
      document.addEventListener('click', onDocClick, true);
      window.addEventListener('popstate', onDocClick);

      fetchTimer = setInterval(() => {
        if (disposed || document.hidden) return;
        const now = Date.now();
        const needForce =
          !lastGroups ||
          hasExpiredQuotaBucket(lastGroups, now) ||
          now - lastForceFetchAt >= FORCE_POLL_INTERVAL_MS;
        void fetchQuota(needForce);
      }, FETCH_INTERVAL_MS);

      tickTimer = setInterval(() => {
        if (disposed || document.hidden || !lastGroups || lastGroups.length === 0) return;
        renderQuota();
        const now = Date.now();
        if (hasExpiredQuotaBucket(lastGroups, now) && now - lastForceFetchAt >= FORCE_COOLDOWN_MS) {
          void fetchQuota(true);
        }
      }, TICK_INTERVAL_MS);

      void fetchQuota(false);

      if (Array.isArray(localCleanups)) {
        localCleanups.push(() => {
          disposed = true;
          untapCloudCodeService();
          if (fetchTimer) clearInterval(fetchTimer);
          if (tickTimer) clearInterval(tickTimer);
          if (obsTimer) clearTimeout(obsTimer);
          if (clickCheckTimer) clearTimeout(clickCheckTimer);
          if (observer) {
            try {
              observer.disconnect();
            } catch {}
          }
          if (MODULES.usageAnalytics) document.removeEventListener('ag-quota-refresh', refreshSnapshot);
          document.removeEventListener('visibilitychange', onWake);
          window.removeEventListener('focus', onWake);
          document.removeEventListener('click', onDocClick, true);
          window.removeEventListener('popstate', onDocClick);
          for (const k of ['__ag_get_quota_snapshot', '__ag_set_quota_style', '__ag_set_quota_other_style', '__ag_quota_decorate_tt']) {
            try {
              delete window[k];
            } catch {
              window[k] = null;
            }
          }
          cleanupQuotaDom();
        });
      }
    })();
  }

  // ---- End imported true source ----

  function resolveBootFromCfg(cfg) {
    const c = cfg && typeof cfg === 'object' ? cfg : {};
    const g = c.global && typeof c.global === 'object' ? c.global : c;
    const tel = g.telemetry && typeof g.telemetry === 'object' ? g.telemetry : {};
    const wb = g.workbench && typeof g.workbench === 'object' ? g.workbench : {};
    const mods = c.modules && typeof c.modules === 'object' ? c.modules : {};
    const userCfg = c.userConfig && typeof c.userConfig === 'object' ? c.userConfig : {};

    const enabled = c.enabled !== false && tel.quotaEnabled !== false;
    const quotaStyle = normalizeQuotaStyle(c.quotaStyle || userCfg.quotaStyle || tel.quotaStyle || 'segments');
    const quotaOtherStyle = normalizeQuotaOtherStyle(c.quotaOtherStyle || userCfg.quotaOtherStyle || tel.quotaOtherStyle || 'lines');

    const MODULES = {
      i18n: mods.i18n !== undefined ? Boolean(mods.i18n) : wb.hostLocalization !== false && wb.hostLocalization !== 'off',
      quota: mods.quota !== undefined ? Boolean(mods.quota) : tel.quotaPanel !== false,
      quotaSidebar: mods.quotaSidebar !== undefined ? Boolean(mods.quotaSidebar) : tel.quotaSidebar !== false,
      metrics: mods.metrics !== undefined ? Boolean(mods.metrics) : tel.enabled !== false,
      usageAnalytics: mods.usageAnalytics !== undefined ? Boolean(mods.usageAnalytics) : Boolean(tel.usageAnalytics)
    };
    const SELECTORS = Object.assign(
      { inputBoxId: 'antigravity.agentSidePanelInputBox' },
      c.selectors && typeof c.selectors === 'object' ? c.selectors : {}
    );
    const boot = {
      enabled,
      quotaStyle,
      quotaOtherStyle,
      userConfig: Object.assign({}, userCfg, { quotaStyle, quotaOtherStyle }),
      modules: MODULES,
      selectors: SELECTORS
    };
    const isSwarm = Boolean(
      typeof window !== 'undefined' &&
      window.top !== window &&
      window.location &&
      window.location.protocol === 'plugin:' &&
      /^swarm--/i.test(window.location.hostname || '')
    );
    return { boot, MODULES, SELECTORS, enabled, isSwarm };
  }

  function removeStyleTag() {
    try {
      if (typeof document !== 'undefined' && document.getElementById) {
        const st = document.getElementById(STYLE_ID);
        if (st) st.remove();
      }
    } catch {}
  }

  function destroy() {
    const fns = activeCleanups.splice(0, activeCleanups.length);
    for (let i = 0; i < fns.length; i++) {
      try {
        if (typeof fns[i] === 'function') fns[i]();
      } catch {}
    }
    cleanupQuotaDom();
    removeStyleTag();
    mounted = false;
  }

  function mount(cfg) {
    destroy();
    if (typeof document === 'undefined' || !document.body) return false;
    const { boot, MODULES, SELECTORS, enabled, isSwarm } = resolveBootFromCfg(cfg);
    if (!enabled || isSwarm) return false;
    if (QUOTA_CSS && !document.getElementById(STYLE_ID)) {
      try {
        const st = document.createElement('style');
        st.id = STYLE_ID;
        st.textContent = QUOTA_CSS;
        (document.head || document.documentElement || document.body).appendChild(st);
      } catch {}
    }
    const localCleanups = [];
    mountQuotaUi(boot, MODULES, SELECTORS, enabled, isSwarm, localCleanups);
    activeCleanups = localCleanups;
    mounted = activeCleanups.length > 0;
    return mounted;
  }

  return {
    id: 'codex-quota-ui',
    mount,
    destroy,
    isMounted: () => mounted,
    AG_QUOTA_STYLES,
    AG_QUOTA_OTHER_STYLES,
    normalizeQuotaStyle,
    normalizeQuotaOtherStyle,
    parseQuotaResetMs,
    parseQuotaSummary,
    formatShortPoolLabel,
    formatPoolTitle,
    matchActiveQuotaGroupIndex,
    classifyQuotaLevel,
    computeQuotaSegments,
    computeQuotaDotLevels,
    formatQuotaCountdown,
    formatQuotaResetDetail,
    formatQuotaCountdownLabel,
    formatQuotaModelShort,
    hasExpiredQuotaBucket
  };
});
