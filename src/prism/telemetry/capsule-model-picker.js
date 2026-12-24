/* DreamSkin Prism - Capsule Model Picker (browser IIFE)
 * Adapted from agy-capsule model_picker.mjs + agent_entry.mjs.
 * Preserves model grouping, badge sanitization, hide/restore, and 9-language labels.
 * Single-instance idempotent mount(cfg) / destroy(), zero external URLs, zero storage.
 */
(function (root, factory) {
  var api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.__dsCapsuleModelPicker = api;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function (root) {
  'use strict';

  var LABELS_9LOC = Object.freeze({
    'en': Object.freeze({ modelEffortPicker: 'Enhanced model capsule', effortLevel: 'Effort level', modelPickerUnconfirmed: 'Selection unconfirmed. Check the native menu.', off: 'Off', minimal: 'Min', low: 'Low', medium: 'Med', high: 'High', xhigh: 'Max', max: 'Max', hidden: 'Hidden', restore: 'Restore', restoreAll: 'Restore all' }),
    'zh-CN': Object.freeze({ modelEffortPicker: '增强模型胶囊', effortLevel: '推理强度', modelPickerUnconfirmed: '尚未确认切换，请查看原生菜单。', off: '关闭', minimal: '极简', low: '轻思', medium: '均衡', high: '深度', xhigh: '极深', max: '极限', hidden: '已隐藏', restore: '恢复显示', restoreAll: '全部恢复' }),
    'zh-TW': Object.freeze({ modelEffortPicker: '增強模型膠囊', effortLevel: '推理強度', modelPickerUnconfirmed: '尚未確認切換，請查看原生選單。', off: '關閉', minimal: '極簡', low: '輕思', medium: '均衡', high: '深度', xhigh: '極深', max: '極限', hidden: '已隱藏', restore: '恢復顯示', restoreAll: '全部恢復' }),
    'ja': Object.freeze({ modelEffortPicker: '拡張モデルカプセル', effortLevel: '推論レベル', modelPickerUnconfirmed: '切り替え未確認です。ネイティブメニューを確認してください。', off: 'オフ', minimal: '最小', low: '低', medium: '中', high: '高', xhigh: '最高', max: '最大', hidden: '非表示', restore: '復元', restoreAll: 'すべて復元' }),
    'ko': Object.freeze({ modelEffortPicker: '향상된 모델 캡슐', effortLevel: '추론 강도', modelPickerUnconfirmed: '전환이 확인되지 않았습니다. 기본 메뉴를 확인하세요.', off: '끔', minimal: '최소', low: '낮음', medium: '보통', high: '높음', xhigh: '최고', max: '최대', hidden: '숨김', restore: '복원', restoreAll: '모두 복원' }),
    'de': Object.freeze({ modelEffortPicker: 'Erweiterte Modellkapsel', effortLevel: 'Denkaufwand', modelPickerUnconfirmed: 'Auswahl unbestätigt. Prüfen Sie das native Menü.', off: 'Aus', minimal: 'Min', low: 'Niedrig', medium: 'Mittel', high: 'Hoch', xhigh: 'Max', max: 'Max', hidden: 'Ausgeblendet', restore: 'Wiederherstellen', restoreAll: 'Alle wiederherstellen' }),
    'fr': Object.freeze({ modelEffortPicker: 'Capsule modèle avancée', effortLevel: 'Niveau de réflexion', modelPickerUnconfirmed: 'Sélection non confirmée. Vérifiez le menu natif.', off: 'Désactivé', minimal: 'Min', low: 'Bas', medium: 'Moyen', high: 'Élevé', xhigh: 'Max', max: 'Max', hidden: 'Masqué', restore: 'Restaurer', restoreAll: 'Tout restaurer' }),
    'es': Object.freeze({ modelEffortPicker: 'Cápsula de modelo mejorada', effortLevel: 'Nivel de esfuerzo', modelPickerUnconfirmed: 'Selección sin confirmar. Revisa el menú nativo.', off: 'No', minimal: 'Mín', low: 'Bajo', medium: 'Medio', high: 'Alto', xhigh: 'Máx', max: 'Máx', hidden: 'Oculto', restore: 'Restaurar', restoreAll: 'Restaurar todo' }),
    'ru': Object.freeze({ modelEffortPicker: 'Расширенная капсула модели', effortLevel: 'Уровень размышлений', modelPickerUnconfirmed: 'Выбор не подтверждён. Проверьте нативное меню.', off: 'Выкл', minimal: 'Мин', low: 'Низк', medium: 'Средн', high: 'Высок', xhigh: 'Макс', max: 'Макс', hidden: 'Скрыто', restore: 'Восстановить', restoreAll: 'Восстановить все' })
  });

  function getLabels(locale) {
    var raw = String(locale || (typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) || 'en');
    if (LABELS_9LOC[raw]) return LABELS_9LOC[raw];
    var lower = raw.toLowerCase();
    if (lower.indexOf('zh-tw') === 0 || lower.indexOf('zh-hk') === 0 || lower.indexOf('zh-hant') === 0) return LABELS_9LOC['zh-TW'];
    if (lower.indexOf('zh') === 0) return LABELS_9LOC['zh-CN'];
    var shortCode = lower.split('-')[0];
    return LABELS_9LOC[shortCode] || LABELS_9LOC.en;
  }

  function stripPickerBadges(text) {
    return String(text == null ? '' : text)
      .replace(/s*(NEW|BETA|PREVIEW|PRO|FAST|LEGACY|DEPRECATED)s*/gi, ' ')
      .replace(/s{2,}/g, ' ')
      .trim();
  }

  function motionThemes() {
    if (root && root.__dsCapsuleMotionThemes) {
      if (typeof root.__dsCapsuleMotionThemes.motionThemes === 'function') {
        return root.__dsCapsuleMotionThemes.motionThemes();
      }
      return root.__dsCapsuleMotionThemes;
    }
    if (typeof require === 'function') {
      try {
        var mod = require('./capsule-motion-themes.js');
        if (mod && typeof mod.motionThemes === 'function') return mod.motionThemes();
        if (mod) return mod;
      } catch (_) {}
    }
    return {
      dotColorFor: function () { return '#6b94bf'; },
      resolvePalette: function () { return { id: 'codex', accent: '#6b94bf' }; },
      classifyModel: function () { return 'codex'; }
    };
  }

  function resolveEffortModule() {
    if (root && root.__dsCapsuleEffortBar) return root.__dsCapsuleEffortBar;
    if (typeof require === 'function') {
      try { return require('./capsule-effort-bar.js'); } catch (_) {}
    }
    return null;
  }

  function effortEffects() {
    var mod = resolveEffortModule();
    if (mod && typeof mod.effortEffects === 'function') return mod.effortEffects();
    return {
      readSettings: function () { return {}; },
      writeSettings: function () { return {}; },
      onSettingsChange: function () { return function () {}; },
      applySidecarPrefs: function () { return false; },
      valueColorFor: function () { return '#6b94bf'; }
    };
  }

  function mountEffortBar(choose, onVisualChange) {
    var mod = resolveEffortModule();
    if (mod && typeof mod.mountEffortBar === 'function') return mod.mountEffortBar(choose, onVisualChange);
    var el = typeof document !== 'undefined' ? document.createElement('div') : { hidden: true, remove: function () {} };
    el.hidden = true;
    return { element: el, update: function () {}, setOpen: function () {}, dispose: function () {} };
  }

  function mountOrchestratorSwitch(onToggle, onContextMenu) {
    var mod = resolveEffortModule();
    if (mod && typeof mod.mountOrchestratorSwitch === 'function') return mod.mountOrchestratorSwitch(onToggle, onContextMenu);
    var el = typeof document !== 'undefined' ? document.createElement('div') : { hidden: true, remove: function () {} };
    el.hidden = true;
    return { element: el, update: function () {}, setOpen: function () {}, dispose: function () {} };
  }

// Custom-agent entry for the enhanced model capsule.
// The host only passes `agentSelector` to the composer on the new-conversation page;
// an existing conversation keeps the agent it started with, so there is nothing to pick.
// Every function here is injected with fn.toString(), so each one stays self-contained.

function readAgentState(trigger) {
  if (!trigger) return null;
  const key = Object.keys(trigger).find(k => k.startsWith('__reactFiber$'));
  let fiber = key && trigger[key];
  if (!fiber) return null;
  // After a commit the DOM node can still point at the previous fiber; read the current tree.
  if (fiber.alternate) {
    let root = fiber;
    while (root.return) root = root.return;
    if (root.stateNode?.current && root !== root.stateNode.current) fiber = fiber.alternate;
  }
  let selector = null;
  for (let node = fiber; node; node = node.return) {
    const el = node.memoizedProps?.agentSelector;
    const props = el && typeof el === 'object' ? el.props : null;
    if (props && Array.isArray(props.agentCustomizations) && typeof props.setSelectedAgentScriptItem === 'function') {
      selector = props;
      break;
    }
  }
  if (!selector || selector.agentScriptsEnabled === false) return null;
  const entries = selector.agentCustomizations.filter(c => c?.agent && !c.agent.disabled &&
    typeof c.agent.name === 'string' && c.agent.name.trim());
  if (!entries.length) return null;
  const selectedName = typeof selector.selectedAgentScriptItem?.name === 'string' ? selector.selectedAgentScriptItem.name : null;
  const err = selector.agentScriptsError;
  return {
    items: entries.map(c => ({
      name: c.agent.name,
      description: typeof c.agent.description === 'string' ? c.agent.description : '',
      path: typeof c.path === 'string' ? c.path : '',
    })),
    selected: entries.some(c => c.agent.name === selectedName) ? selectedName : null,
    loading: selector.isLoadingAgentScripts === true,
    error: err ? String(err.message || err) : null,
    choose(name) {
      if (name == null) return selector.setSelectedAgentScriptItem(undefined);
      const hit = entries.find(c => c.agent.name === name);
      if (hit) return selector.setSelectedAgentScriptItem(hit.agent, hit.path);
    },
    refresh() {
      if (typeof selector.refreshAgentScripts === 'function') selector.refreshAgentScripts();
    },
  };
}


const AGENT_ENTRY_CSS = `
.dk-agent-slot[hidden] { display: none; }
.dk-ae-trigger {
  display: inline-flex; align-items: center; gap: 4px; max-width: 100%;
  height: 26px; margin: 1px 0 0; padding: 0 4px 0 7px; border: 0; border-radius: 9999px;
  background: transparent; color: var(--secondary-foreground, var(--foreground, CanvasText));
  font: inherit; cursor: pointer; outline: none; white-space: nowrap;
  transition: background 0.1s ease, color 0.1s ease;
}
.dk-ae-trigger:hover, .dk-ae-trigger:focus-visible, .dk-ae-trigger[aria-expanded="true"] {
  background: var(--secondary, rgba(128, 128, 128, 0.12)); color: var(--foreground, CanvasText);
}
.dk-ae-trigger[data-custom="true"] { color: var(--foreground, CanvasText); }
.dk-ae-trigger > .dk-ae-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.dk-ae-ico { width: 14px; height: 14px; flex-shrink: 0; display: block; }
.dk-ae-down { width: 14px; height: 14px; flex-shrink: 0; display: block; opacity: 0.8; transition: transform 0.16s ease; }
.dk-ae-trigger[aria-expanded="true"] .dk-ae-down { transform: rotate(180deg); }
/* The list drops down over the model list (then over Orchestrator and the effort bar) instead of
   growing the panel, which is anchored above the capsule and would otherwise grow upward. */
.dk-ae-list {
  position: absolute; z-index: 4; left: 4px; right: 4px; top: 0;
  overflow-y: auto; overscroll-behavior: contain; scrollbar-width: none;
  background: var(--agy-panel-bg-menu, var(--card, rgb(19, 19, 23)));
  backdrop-filter: var(--agy-panel-blur, none);
  -webkit-backdrop-filter: var(--agy-panel-blur, none);
  opacity: 0; visibility: hidden; transform: translateY(-3px);
  transition: opacity 0.14s ease, transform 0.14s ease, visibility 0s linear 0.14s;
}
.dk-ae-list::-webkit-scrollbar { display: none; }
.dk-ae-list[data-open="true"] {
  opacity: 1; visibility: visible; transform: none;
  transition: opacity 0.14s ease, transform 0.14s ease, visibility 0s;
}
.dk-ae-list > div { display: flex; flex-direction: column; gap: 1px; padding-bottom: 4px; }
/* Closing divider so the agent rows read apart from the model rows left visible below. */
.dk-ae-list > div::after {
  content: ""; flex-shrink: 0; height: 1px; margin: 3px 6px 0;
  background: color-mix(in srgb, var(--foreground, #fff) 9%, transparent);
}
@media (prefers-reduced-motion: reduce) { .dk-ae-list, .dk-ae-list[data-open="true"] { transition: none; transform: none; } }
.dk-ae-list .dk-model-row .dk-mp-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dk-ae-sep { height: 1px; margin: 4px 6px; background: color-mix(in srgb, var(--foreground, #fff) 9%, transparent); }
#deck-metrics-strip .dk-ae-tag {
  display: inline-flex; align-items: center; gap: 3px; flex-shrink: 1; min-width: 0; max-width: 11em;
  height: 24px; margin-right: 6px; padding: 0 8px 0 6px; border: 0; border-radius: 9999px;
  background: color-mix(in srgb, var(--foreground, #fff) 7%, transparent);
  color: var(--secondary-foreground, var(--foreground, CanvasText)); font: inherit; cursor: pointer; outline: none;
  transition: background 0.1s ease, color 0.1s ease;
}
#deck-metrics-strip .dk-ae-tag:hover, #deck-metrics-strip .dk-ae-tag:focus-visible {
  background: var(--secondary, rgba(128, 128, 128, 0.14)); color: var(--foreground, CanvasText);
}
#deck-metrics-strip .dk-ae-tag > span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
#deck-metrics-strip .dk-ae-tag .dk-ae-ico { width: 13px; height: 13px; }
`;

// A capsule at the top of the model panel opens an inline, one-line-per-agent list;
// descriptions only show on hover. A tag right of the footer capsule keeps a custom agent visible.
function renderAgentEntry(slot, agents, ctx) {
  const st = slot._dkAgent ??= {};
  // The host shows its own read-only chip for the chosen agent; ours replaces it while it is shown.
  const composer = ctx?.footer?.closest?.('.agy-composer-footer') || ctx?.footer;
  const clearTag = () => {
    st.tag?.remove();
    st.tag = null;
    if (composer?.dataset) delete composer.dataset.deckAgentTag;
  };
  if (!agents || !Array.isArray(agents.items) || !agents.items.length) {
    st.cleanup?.(); st.cleanup = null; st.sig = null; st.open = false; clearTag();
    slot.replaceChildren();
    return;
  }
  const SVG_BOT = '<svg class="dk-ae-ico" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true"><path d="M160-360q-50 0-85-35t-35-85q0-50 35-85t85-35v-80q0-33 23.5-56.5T240-760h120q0-50 35-85t85-35q50 0 85 35t35 85h120q33 0 56.5 23.5T800-680v80q50 0 85 35t35 85q0 50-35 85t-85 35v160q0 33-23.5 56.5T720-120H240q-33 0-56.5-23.5T160-200v-160Zm200-80q25 0 42.5-17.5T420-500q0-25-17.5-42.5T360-560q-25 0-42.5 17.5T300-500q0 25 17.5 42.5T360-440Zm240 0q25 0 42.5-17.5T660-500q0-25-17.5-42.5T600-560q-25 0-42.5 17.5T540-500q0 25 17.5 42.5T600-440ZM320-280h320v-80H320v80Zm-80 80h480v-480H240v480Zm240-240Z"/></svg>';
  const SVG_DOWN = '<svg class="dk-ae-down" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true"><path d="M480-357.85L253.85-584L296-626.15l184,184l184-184L706.15-584L480-357.85Z"/></svg>';
  const SVG_CHECK = '<svg class="dk-mp-check" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true"><path d="M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z"/></svg>';
  const zh = !!ctx.zh;
  const T = zh
    ? { agent: 'Agent', main: '主 Agent', mainDesc: '默认 Agent，不加载自定义脚本', tag: '当前 Agent' }
    : { agent: 'Agent', main: 'Main Agent', mainDesc: 'Default agent, no custom script', tag: 'Current agent' };
  const choices = [{ name: null, label: T.main, description: T.mainDesc },
    ...agents.items.map(i => ({ name: i.name, label: i.name, description: i.description }))];
  const current = choices.find(c => c.name === agents.selected) || choices[0];
  const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };

  // Footer tag right of the model capsule. The strip is not rebuilt on refresh, so keep one node and update it.
  if (agents.selected != null && ctx.button?.isConnected) {
    if (!st.tag) {
      st.tag = el('button', 'dk-ae-tag', SVG_BOT);
      st.tag.type = 'button';
      st.tag.append(el('span'));
      st.tag.addEventListener('click', () => {
        st.open = true;
        if (!ctx.panel.matches(':popover-open')) ctx.button.click();
        else st.setOpen?.(true);
      });
    }
    if (st.tag.previousElementSibling !== ctx.button) ctx.button.after(st.tag);
    st.tag.lastChild.textContent = agents.selected;
    if (composer?.dataset) composer.dataset.deckAgentTag = 'on';
    st.tag.setAttribute('aria-label', T.tag + ': ' + agents.selected);
    st.tag.title = T.tag + ': ' + agents.selected;
  } else clearTag();

  st.agents = agents;
  const sig = JSON.stringify([zh, agents.items, agents.selected]);
  if (st.sig === sig && slot.firstChild) {
    // The panel may have just opened from the footer tag.
    st.setOpen?.(!!st.open);
    return;
  }
  st.cleanup?.(); st.cleanup = null;
  st.sig = sig;

  const trigger = el('button', 'dk-ae-trigger', SVG_BOT);
  trigger.type = 'button';
  trigger.dataset.custom = String(agents.selected != null);
  trigger.setAttribute('aria-haspopup', 'listbox');
  const name = el('span', 'dk-ae-name');
  name.textContent = current.label;
  trigger.append(name);
  trigger.insertAdjacentHTML('beforeend', SVG_DOWN);
  trigger.setAttribute('aria-label', T.agent + ': ' + current.label);

  const list = el('div', 'dk-ae-list');
  const inner = el('div');
  inner.setAttribute('role', 'listbox');
  inner.setAttribute('aria-label', T.agent);
  list.append(inner);

  const tip = el('div', 'dk-model-tip');
  tip.popover = 'manual';
  tip.setAttribute('role', 'tooltip');
  ctx.panel.append(tip);
  let tipTimer = null;
  const hideTip = () => { clearTimeout(tipTimer); tipTimer = null; if (tip.matches(':popover-open')) tip.hidePopover(); };
  const showTip = (row, text) => {
    clearTimeout(tipTimer);
    if (!text) { hideTip(); return; }
    tipTimer = setTimeout(() => {
      if (!ctx.panel.matches(':popover-open') || !row.isConnected) return;
      tip.textContent = text;
      if (!tip.matches(':popover-open')) tip.showPopover();
      const box = ctx.panel.getBoundingClientRect(), r = row.getBoundingClientRect(), t = tip.getBoundingClientRect();
      const right = box.right + 6, left = box.left - t.width - 6;
      tip.style.left = Math.round(right + t.width <= innerWidth - 6 ? right : Math.max(6, left)) + 'px';
      tip.style.top = Math.round(Math.max(6, Math.min(r.top + r.height / 2 - t.height / 2, innerHeight - t.height - 6))) + 'px';
    }, 280);
  };

  for (const c of choices) {
    const on = c.name === agents.selected;
    const row = el('button', 'dk-model-row');
    row.type = 'button';
    row.setAttribute('role', 'option');
    row.setAttribute('aria-selected', String(on));
    row.setAttribute('aria-pressed', String(on));
    if (c.description) row.setAttribute('aria-description', c.description);
    const main = el('span', 'dk-model-main');
    const n = el('span', 'dk-mp-name');
    n.textContent = c.label;
    main.append(n);
    row.append(main, el('span', 'dk-mp-end', on ? SVG_CHECK : ''));
    row.addEventListener('pointerenter', () => showTip(row, c.description));
    row.addEventListener('pointerleave', hideTip);
    row.addEventListener('focus', () => showTip(row, c.description));
    row.addEventListener('blur', hideTip);
    row.addEventListener('click', () => {
      hideTip();
      setOpen(false);
      if (c.name !== st.agents.selected) st.agents.choose(c.name);
      trigger.focus({ preventScroll: true });
    });
    inner.append(row);
  }

  const sep = el('div', 'dk-ae-sep');
  // Start just under the divider and stop at the panel's inner bottom edge; longer lists scroll inside.
  const placeList = () => {
    const panel = ctx.panel;
    const top = sep.offsetTop + sep.offsetHeight + 1;
    list.style.top = top + 'px';
    list.style.maxHeight = Math.max(48, panel.scrollTop + panel.clientHeight - top - 4) + 'px';
  };
  const setOpen = open => {
    st.open = open;
    if (open) placeList();
    list.dataset.open = String(open);
    trigger.setAttribute('aria-expanded', String(open));
    for (const b of inner.querySelectorAll('button')) b.tabIndex = open ? 0 : -1;
    if (!open) hideTip();
  };
  st.setOpen = setOpen;
  trigger.addEventListener('click', () => {
    setOpen(!st.open);
    if (st.open) inner.querySelector('[aria-selected="true"]')?.focus({ preventScroll: true });
  });
  trigger.addEventListener('keydown', e => {
    if (e.key === 'Escape' && st.open) { setOpen(false); e.preventDefault(); e.stopPropagation(); return; }
    if (e.key !== 'ArrowDown') return;
    setOpen(true);
    inner.querySelector('[aria-selected="true"]')?.focus({ preventScroll: true });
    e.preventDefault(); e.stopPropagation();
  });
  inner.addEventListener('keydown', e => {
    const rows = [...inner.querySelectorAll('button')];
    const i = rows.indexOf(e.target.closest('button'));
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') rows[(i + (e.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length]?.focus();
    else if (e.key === 'Escape') { setOpen(false); trigger.focus(); }
    else return;
    e.preventDefault(); e.stopPropagation();
  });
  // Opening from the footer tag sets st.open first; a refresh may not re-render, so apply it here.
  const onToggle = e => setOpen(e.newState === 'open' && !!st.open);
  ctx.panel.addEventListener('toggle', onToggle);
  st.cleanup = () => {
    hideTip(); tip.remove();
    ctx.panel.removeEventListener('toggle', onToggle);
    st.setOpen = null;
  };
  slot.replaceChildren(trigger, sep, list);
  // During beforetoggle the panel is not open yet: draw it collapsed but keep the intent for onToggle.
  const wantOpen = !!st.open;
  setOpen(wantOpen && ctx.panel.matches(':popover-open'));
  st.open = wantOpen;
}

// The desktop host owns the options and the selection. Re-read both from the
// current button before writing; a retained composer may belong to another chat.
function resolveInheritedLabel(groupItems, selectedLabel) {
  if (!Array.isArray(groupItems) || !groupItems.length) return null;
  if (groupItems.some(item => item.label === selectedLabel)) return selectedLabel;
  const tierRe = /^(.*?)\s*\((off|low|medium|high|extra|xhigh|max|minimal)(?:\s+thinking)?\)$/i;
  const match = typeof selectedLabel === 'string' ? tierRe.exec(selectedLabel) : null;
  const cur = match ? match[2].toLowerCase() : null;
  const byTier = key => groupItems.find(item => item.tier && item.tier.toLowerCase() === key)?.label;
  if (cur) {
    const exact = byTier(cur);
    if (exact) return exact;
    if (cur === 'xhigh' || cur === 'extra' || cur === 'max') {
      const downgraded = byTier('high');
      if (downgraded) return downgraded;
    }
  }
  return byTier('high') || byTier('medium') || byTier('low') || groupItems[0]?.label || null;
}

function readPickerState(trigger) {
  if (!trigger) return null;
  const key = Object.keys(trigger).find(key => key.startsWith('__reactFiber$'));
  let fiber = trigger[key];
  if (!fiber) return null;
  if (fiber.alternate) {
    let root = fiber;
    while (root.return) root = root.return;
    if (root.stateNode?.current && root !== root.stateNode.current) fiber = fiber.alternate;
  }

  let hasOwner = false, conversationId, selector, legacyProvider, options, plannerPreference;
  for (let node = fiber; node; node = node.return) {
    const props = node.memoizedProps;
    if (!props || typeof props !== 'object') continue;
    if (!hasOwner && 'placement' in props && 'conversationId' in props) {
      hasOwner = true;
      conversationId = props.conversationId;
    }
    const candidate = props.value && typeof props.value === 'object' ? props.value : props;
    if (!selector && typeof candidate.setSelectedModel === 'function' &&
        candidate.selectedModel && typeof candidate.selectedModel === 'object' &&
        Array.isArray(candidate.modelOptions)) {
      selector = candidate;
    }
    if (selector?.orchestratorPick && plannerPreference === undefined &&
        typeof props.value?.onDidChange === 'function' && typeof props.value?.getState === 'function') {
      plannerPreference = props.value.getState()?.getPrefValue?.('orchestratorModel');
    }
    if (!options) options = props.modelOptions ?? props.value?.modelOptions;
    if (!legacyProvider && typeof props.value?.getModelConfigForConversation === 'function' &&
        typeof props.value?.setModelConfigByLabelForConversation === 'function') {
      legacyProvider = props.value;
    }
  }

  const usable = list => {
    const map = new Map();
    for (const option of list) {
      if (!option || option.disabled || option.isDisabled || option.isAvailable === false || option.isHidden) continue;
      if (typeof option.label !== 'string' || !option.label.trim()) continue;
      if (!map.has(option.label)) map.set(option.label, option);
    }
    return map;
  };
  const tierRe = /^(.*?)\s*\((off|low|medium|high|extra|xhigh|max|minimal)(?:\s+thinking)?\)$/i;
  const summarize = (byLabel, extraDisabled = []) => {
    const labels = [...byLabel.keys()];
    const items = labels.map(label => {
      const opt = byLabel.get(label);
      return {
        label,
        disabled: false,
        tagTitle: typeof opt?.tagTitle === 'string' ? opt.tagTitle : '',
        tagDescription: typeof opt?.tagDescription === 'string' ? opt.tagDescription : '',
      };
    });
    const seenDisabled = new Set(labels);
    for (const opt of extraDisabled) {
      if (!opt || typeof opt.label !== 'string' || !opt.label.trim() || seenDisabled.has(opt.label)) continue;
      if (typeof opt.tagTitle !== 'string' || !opt.tagTitle.trim()) continue;
      seenDisabled.add(opt.label);
      items.push({
        label: opt.label,
        disabled: true,
        tagTitle: opt.tagTitle,
        tagDescription: typeof opt.tagDescription === 'string' ? opt.tagDescription : '',
      });
    }
    const groups = [];
    const byName = new Map();
    for (const entry of items) {
      const m = !entry.disabled ? tierRe.exec(entry.label) : null;
      const gk = m ? m[1].trim() : '\0' + entry.label;
      let g = byName.get(gk);
      if (!g) {
        g = { name: m ? m[1].trim() : entry.label, count: 0, matched: !!m, firstLabel: entry.label };
        byName.set(gk, g);
        groups.push(g);
      }
      g.count++;
    }
    const families = groups.map(g => (g.matched && g.count >= 2 ? g.name : g.firstLabel));
    return { labels, items, families };
  };

  if (selector) {
    if (!hasOwner) return null;
    const scopeId = typeof conversationId === 'string' && conversationId ? conversationId : '__new__';
    const byLabel = usable(selector.modelOptions);
    let selected = selector.selectedModel?.label;
    if (!byLabel.has(selected)) return null;
    const extraDisabled = [];
    const groupLists = Array.isArray(selector.groups)
      ? selector.groups
      : (Array.isArray(selector.modelSorts?.[0]?.groups) ? selector.modelSorts[0].groups : []);
    for (const grp of groupLists) {
      for (const opt of grp?.options || []) {
        if (opt && (opt.disabled || opt.isDisabled || opt.isAvailable === false)) extraDisabled.push(opt);
      }
    }
    const isOrchestrator = opt => /^(gemini-pro-coordinator|gemini-pro-orchestrator(?:-.+)?)$/.test(opt?.modelId || '');
    const selectedOption = byLabel.get(selected);
    const hostRoot = groupLists.flatMap(group => group?.options || [])
      .find(opt => isOrchestrator(opt) && byLabel.has(opt.label));
    const pick = selector.orchestratorPick;
    const plannerOptions = Array.isArray(selector.orchestratorPlanners) ? usable(selector.orchestratorPlanners) : new Map();
    if (hostRoot && typeof pick?.select === 'function' && plannerOptions.size && !selector.bestOfNConfig?.isBestOfNEnabled) {
      const rootOption = isOrchestrator(selectedOption) ? selectedOption : byLabel.get(hostRoot.label);
      const planners = new Map();
      const plannerChoices = new Map();
      const targets = Object.create(null);
      const defaultPlanner = [...plannerOptions.values()].find(opt => opt.value === plannerPreference)
        ?? plannerOptions.get(selector.orchestratorDefaultPlanner?.label);
      const currentPlanner = [...plannerOptions.values()].find(opt => opt.value === pick.model) ?? defaultPlanner;
      const plannerLabel = opt => 'Orchestrator → ' + opt.label;
      for (const opt of plannerOptions.values()) {
        const match = tierRe.exec(opt.label);
        const name = match?.[1].trim() ?? opt.label;
        const group = planners.get(name) ?? { name, items: [] };
        const label = plannerLabel(opt);
        group.items.push({ label, tier: match?.[2] ?? null });
        planners.set(name, group);
        plannerChoices.set(label, opt);
        const standalone = byLabel.get(opt.label);
        if (standalone && standalone.value === opt.value) targets[opt.label] = label;
      }
      const orchestrator = {
        planners: [...planners.values()],
        current: currentPlanner ? plannerLabel(currentPlanner) : null,
        active: isOrchestrator(selectedOption),
        standalone: targets[currentPlanner?.label] ? currentPlanner.label : null,
        targets,
      };
      // Keep the display row separate from the concrete host options and planner IDs.
      const displayOptions = new Map();
      for (const [label, opt] of byLabel) {
        if (!isOrchestrator(opt)) displayOptions.set(label, opt);
        else if (!displayOptions.has('Orchestrator')) displayOptions.set('Orchestrator', {
          tagTitle: hostRoot.tagTitle,
          tagDescription: 'Offloads routine steps to a faster executor.',
        });
      }
      const { labels, items, families } = summarize(displayOptions, extraDisabled.filter(opt => !isOrchestrator(opt)));
      if (orchestrator.active) selected = orchestrator.current ?? 'Orchestrator';
      return {
        conversationId: scopeId, labels: [...labels, ...plannerChoices.keys()], items, families, selected, orchestrator,
        choose(label) {
          const planner = plannerChoices.get(label);
          if (planner) {
            pick.select(planner.value === defaultPlanner?.value ? 0 : planner.value);
            return selector.setSelectedModel(rootOption);
          }
          const option = label === 'Orchestrator' ? rootOption : displayOptions.get(label);
          if (option) return selector.setSelectedModel(option);
        },
      };
    }
    const { labels, items, families } = summarize(byLabel, extraDisabled);
    return {
      conversationId: scopeId,
      labels,
      items,
      families,
      selected,
      choose(label) {
        const option = byLabel.get(label);
        if (!option) return;
        return selector.setSelectedModel(option);
      },
    };
  }

  if (!legacyProvider || typeof conversationId !== 'string' || !conversationId) return null;
  options ??= legacyProvider.visibleModelConfigs;
  if (!Array.isArray(options)) return null;
  const byLabel = usable(options);
  const selected = legacyProvider.getModelConfigForConversation(conversationId)?.label;
  if (!byLabel.has(selected)) return null;
  const { labels, items, families } = summarize(byLabel);
  return {
    conversationId,
    labels,
    items,
    families,
    selected,
    choose(label) {
      // Legacy 2.32.1 conversation-scoped path.
      return legacyProvider.setModelConfigByLabelForConversation(label, conversationId, false);
    },
  };
}

function syncModelPicker(root, footer, prefsOrEnabled, labels, findFooterLeft, settingsLabels = labels) {
  const enabled = typeof prefsOrEnabled === 'boolean' ? prefsOrEnabled : prefsOrEnabled?.modelEffortPicker === true;
  const hideTags = typeof prefsOrEnabled === 'object' ? prefsOrEnabled?.hideModelTags === true : false;
  const hideDefaultEffort = typeof prefsOrEnabled === 'object' ? prefsOrEnabled?.hideDefaultEffort === true : false;
  const showModelDots = typeof prefsOrEnabled === 'object' ? prefsOrEnabled?.showModelDots !== false : true;
  const effortCaption = prefsOrEnabled?.showEffortBar === true ? (labels?.effortLevel || 'Effort level') : '';
  const effortOptions = effortCaption ? settingsLabels?.effortBarOptions : null;
  const customizeList = typeof prefsOrEnabled === 'object' ? prefsOrEnabled?.customizeModelList === true : false;
  const hiddenList = customizeList && Array.isArray(prefsOrEnabled?.hiddenModels) ? prefsOrEnabled.hiddenModels : [];
  const previous = root._modelPicker;
  if (!enabled && !previous) return;
  const trigger = enabled && footer.querySelector('button[data-testid="model-selector-trigger"]');
  const read = () => {
    let next;
    try { next = readPickerState(trigger); } catch { return null; }
    if (next) {
      try { next.agents = readAgentState(trigger); } catch { next.agents = null; }
    }
    return next;
  };
  const state = trigger && read();
  if (previous && (!state || previous.trigger !== trigger)) {
    previous.dispose();
  }
  if (!state) return;

  const resolveCaption = src => (typeof src === 'string' ? src : src?.modelEffortPicker) || 'Enhanced model capsule';
  const resolveUnconfirmed = src => (typeof src === 'object' && src?.modelPickerUnconfirmed) ||
    (document.documentElement.lang.startsWith('zh') ? '尚未确认切换，请查看原生菜单。' : 'Selection unconfirmed. Check the native menu.');

  const hoverModelMenu = typeof prefsOrEnabled === 'object' ? prefsOrEnabled?.hoverModelMenu === true : false;
  if (root._modelPicker) {
    root._modelPicker.setConfig(hiddenList, hideTags, hideDefaultEffort, effortCaption, effortOptions, showModelDots, hoverModelMenu);
    root._modelPicker.refresh(state, resolveCaption(labels), resolveUnconfirmed(labels));
    return;
  }

  const SVG_INFO = '<svg class="dk-mp-info-svg" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true"><path d="M450-290h60V-520H450v230Zm30-298.46q13.73 0 23.02-9.29t9.29-23.02-9.29-23.02-23.02-9.29-23.02 9.29-9.29 23.02 9.29 23.02 23.02 9.29ZM480-100q-78.84 0-148.2-29.92t-120.69-81.21-81.21-120.69T100-480t29.92-148.2 81.21-120.69 120.69-81.21T480-860t148.2 29.92 120.69 81.21 81.21 120.69T860-480t-29.92 148.2-81.21 120.69-120.69 81.21T480-100Zm0-60q134 0 227-93t93-227-93-227-227-93-227 93-93 227 93 227 227 93Z"/></svg>';
  const SVG_CHECK = '<svg class="dk-mp-check" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true"><path d="M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z"/></svg>';
  const SVG_CHEV = '<svg class="dk-mp-chev" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z"/></svg>';
  const SVG_DOWN = '<svg class="dk-mp-down" width="14" height="14" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true"><path d="M480-357.85L253.85-584L296-626.15l184,184l184-184L706.15-584L480-357.85Z"/></svg>';

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'dk-pill';
  button.dataset.el = 'modelPicker';
  const panel = document.createElement('div');
  panel.className = 'dk-model-options';
  panel.popover = 'auto';
  panel.setAttribute('role', 'menu');
  const options = document.createElement('div');
  options.className = 'dk-model-list';
  let effortBar = null;
  const orchestratorControl = mountOrchestratorSwitch(
    () => void commitSelection(null, 'switch'),
    (x, y, target, tab = 'orch') => effortBar?.openSettings?.(x, y, target, tab),
  );
  const status = document.createElement('div');
  status.setAttribute('role', 'status');
  const sub = document.createElement('div');
  sub.className = 'dk-model-sub';
  sub.popover = 'manual';
  sub.setAttribute('role', 'menu');
  const tiers = document.createElement('div');
  tiers.className = 'dk-model-tiers';
  tiers.popover = 'manual';
  tiers.setAttribute('role', 'menu');
  const tip = document.createElement('div');
  tip.className = 'dk-model-tip';
  tip.popover = 'manual';
  tip.setAttribute('role', 'tooltip');
  const agentSlot = document.createElement('div');
  agentSlot.className = 'dk-agent-slot';
  agentSlot.hidden = true;
  panel.append(agentSlot, options, orchestratorControl.element, status, sub, tiers, tip);
  root.prepend(button, panel);
  button.popoverTargetElement = panel;

  const tierOrder = { off: 0, minimal: 1, low: 2, medium: 3, high: 4, xhigh: 5, extra: 6, max: 7 };
  const tierRe = /^(.*?)\s*\((off|low|medium|high|extra|xhigh|max|minimal)(?:\s+thinking)?\)$/i;
  const displayTier = tier => tier?.toLowerCase() === 'xhigh' ? 'Extra High' : tier;
  const plannerText = (label, showEffort = true) => {
    const name = label?.replace(/^Orchestrator → /, '') ?? '';
    const match = tierRe.exec(name);
    return match ? match[1].trim() + (showEffort ? ' ' + displayTier(match[2]) : '') : name;
  };
  const switchTarget = ({ orchestrator, selected }) => orchestrator?.active
    ? orchestrator.standalone : orchestrator?.targets[selected];
  const resolveOrchPillIcon = type => (type === 'gravity' || type === 'semicircle') ? type : 'prism';
  const orchPillIconSvg = type => {
    const kind = resolveOrchPillIcon(type);
    if (kind === 'gravity') {
      return '<svg class="dk-mp-orch-ico" data-orch-icon="gravity" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="8" r="2.05" fill="currentColor" stroke="none"/><path d="M3.4 4.8A5.6 5.6 0 0 1 11.2 3.4"/><circle cx="11.6" cy="3.8" r="1.1" fill="currentColor" stroke="none"/><path d="M12.6 11.2A5.6 5.6 0 0 1 4.8 12.6"/><circle cx="4.4" cy="12.2" r="1.1" fill="currentColor" stroke="none"/></svg>';
    }
    if (kind === 'semicircle') {
      return '<svg class="dk-mp-orch-ico" data-orch-icon="semicircle" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><circle cx="8" cy="12.2" r="1.8" fill="currentColor" stroke="none"/><circle cx="2.2" cy="8.7" r="1.12" fill="currentColor"/><circle cx="4.5" cy="5.8" r="1.12" fill="currentColor"/><circle cx="8" cy="4.7" r="1.12" fill="currentColor"/><circle cx="11.5" cy="5.8" r="1.12" fill="currentColor"/><circle cx="13.8" cy="8.7" r="1.12" fill="currentColor"/></svg>';
    }
    return '<svg class="dk-mp-orch-ico" data-orch-icon="prism" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.2 8H4.6"/><path d="M7.6 4.4L10.6 8L7.6 11.6L4.6 8Z"/><path d="M11.6 4.8H14.8M11.9 8H14.8M11.6 11.2H14.8"/></svg>';
  };
  let currentOrchIcon = resolveOrchPillIcon(effortEffects().readSettings(window).orchestratorIcon);
  const setFormattedLabel = (el, label, orchestrator) => {
    const match = tierRe.exec(label);
    const textWrap = document.createElement('span');
    textWrap.className = 'dk-mp-text';
    let leadingIcon = '';
    if (orchestrator?.active && orchestrator.current) {
      leadingIcon = orchPillIconSvg(currentOrchIcon);
      const rawPlanner = orchestrator.current.replace(/^Orchestrator → /, '');
      const plannerMatch = tierRe.exec(rawPlanner);
      if (!plannerMatch) {
        const nameEl = document.createElement('span');
        nameEl.className = 'dk-mp-name';
        nameEl.textContent = rawPlanner;
        textWrap.append(nameEl);
      } else {
        const nameEl = document.createElement('span');
        nameEl.className = 'dk-mp-name';
        nameEl.textContent = plannerMatch[1].trim();
        const effortEl = document.createElement('span');
        effortEl.className = 'dk-mp-effort';
        effortEl.textContent = ' ' + displayTier(plannerMatch[2]);
        textWrap.append(nameEl, effortEl);
      }
    } else if (!match) {
      textWrap.textContent = label;
    } else {
      const nameEl = document.createElement('span');
      nameEl.className = 'dk-mp-name';
      nameEl.textContent = match[1].trim();
      const effortEl = document.createElement('span');
      effortEl.className = 'dk-mp-effort';
      effortEl.textContent = ' ' + match[2];
      textWrap.append(nameEl, effortEl);
    }
    if (root.querySelector('.dk-vscode-row')) {
      const name = textWrap.querySelector('.dk-mp-name') || textWrap;
      const prefix = name.textContent.match(/^(?:Gemini|Claude)(?:\s+\d+(?:\.\d+)*)?\s+(?=\S)/i);
      if (prefix) {
        const brand = document.createElement('span');
        brand.className = 'dk-mp-prefix';
        brand.textContent = prefix[0];
        name.replaceChildren(brand, name.textContent.slice(prefix[0].length));
      }
    }
    el.replaceChildren(textWrap);
    if (leadingIcon) el.insertAdjacentHTML('afterbegin', leadingIcon);
    el.insertAdjacentHTML('beforeend', SVG_DOWN);
  };

  let signature, pending = null, expiry;
  let queuedEffort = null;
  let currentCaption = resolveCaption(labels);
  let currentUnconfirmed = resolveUnconfirmed(labels);
  let currentHidden = [...hiddenList];
  let currentHideTags = hideTags;
  let currentHideDefaultEffort = hideDefaultEffort;
  let currentShowModelDots = showModelDots;
  let currentEffortCaption = effortCaption;
  let currentEffortOptions = effortOptions;
  let currentEffortLabels = [];
  const rememberedEffort = new Map();
  let renderedGroups = new Map();
  let currentSelected = state.selected;
  let openSubRow = null;
  let openPlannerRow = null;
  let subCloseTimer = null;

  // Give a diagonal move from the active row to its submenu a short head start
  // over sibling rows. Straight up/down movement still changes rows immediately.
  const menuAim = menu => {
    let origin, hovered, deferred, timer;
    const cancel = () => {
      clearTimeout(timer);
      timer = null;
    };
    return {
      reset() {
        cancel();
        origin = hovered = deferred = null;
      },
      update(event, row, active, activate) {
        const x = event.clientX, y = event.clientY;
        if (row && row === active) {
          cancel();
          origin = { x, y };
          hovered = row;
          return;
        }
        if (active && origin && event.pointerType !== 'touch' && menu.matches(':popover-open')) {
          const box = menu.getBoundingClientRect();
          const anchor = active.getBoundingClientRect();
          const edge = box.left >= anchor.right ? box.left : box.right;
          const progress = (x - origin.x) / (edge - origin.x);
          const minY = origin.y + (box.top - 6 - origin.y) * progress - 4;
          const maxY = origin.y + (box.bottom + 6 - origin.y) * progress + 4;
          if (progress > 0 && progress < 1 && y >= minY && y <= maxY) {
            deferred = row;
            timer ??= setTimeout(() => {
              timer = null;
              const next = deferred;
              activate(next);
              hovered = next;
              origin = null;
            }, 320);
            return;
          }
        }
        cancel();
        if (row === hovered) return;
        activate(row);
        hovered = row;
        origin = { x, y };
      },
    };
  };
  const modelAim = menuAim(sub);
  const plannerAim = menuAim(tiers);

  const hideTip = () => {
    if (tip.matches(':popover-open')) tip.hidePopover();
  };
  const showTipFor = infoEl => {
    const text = infoEl?.dataset?.tip;
    if (!text || !panel.matches(':popover-open')) { hideTip(); return; }
    tip.textContent = text;
    if (!tip.matches(':popover-open')) tip.showPopover();
    const ir = infoEl.getBoundingClientRect();
    const tr = tip.getBoundingClientRect();
    const left = Math.max(6, Math.min(ir.left + ir.width / 2 - tr.width / 2, innerWidth - tr.width - 6));
    let top = ir.top - tr.height - 6;
    if (top < 6) top = Math.min(innerHeight - tr.height - 6, ir.bottom + 6);
    tip.style.left = Math.round(left) + 'px';
    tip.style.top = Math.round(top) + 'px';
  };

  const markBranch = (row, open) => {
    if (open) row.setAttribute('data-sub-open', 'true');
    else row.removeAttribute('data-sub-open');
    if (row.hasAttribute('aria-haspopup')) row.setAttribute('aria-expanded', String(open));
  };
  const hideTiers = () => {
    plannerAim.reset();
    if (openPlannerRow) markBranch(openPlannerRow, false);
    openPlannerRow = null;
    if (tiers.matches(':popover-open')) tiers.hidePopover();
  };
  const hideSub = () => {
    clearTimeout(subCloseTimer);
    subCloseTimer = null;
    modelAim.reset();
    hideTiers();
    if (openSubRow) {
      markBranch(openSubRow, false);
      openSubRow = null;
    }
    if (sub.matches(':popover-open')) sub.hidePopover();
  };
  const scheduleHideSub = () => {
    clearTimeout(subCloseTimer);
    subCloseTimer = setTimeout(hideSub, 260);
  };
  const cancelHideSub = () => {
    clearTimeout(subCloseTimer);
    subCloseTimer = null;
  };
  const showBeside = (menu, parent, row, preferLeft = false) => {
    if (!menu.matches(':popover-open')) menu.showPopover();
    const box = parent.getBoundingClientRect();
    const anchor = row.getBoundingClientRect();
    const size = menu.getBoundingClientRect();
    const right = box.right - 1;
    const left = box.left - size.width + 1;
    const fitsRight = right + size.width <= innerWidth - 6;
    const fitsLeft = left >= 6;
    const x = fitsLeft && (preferLeft || !fitsRight) ? left : fitsRight ? right
      : Math.max(6, Math.min(right, innerWidth - size.width - 6));
    const top = Math.max(6, Math.min(anchor.top - 5, innerHeight - size.height - 6));
    menu.style.left = x + 'px';
    menu.style.top = top + 'px';
  };
  const renderTiers = (menu, group, nativeLabels = false) => {
    menu.replaceChildren();
    menu.setAttribute('aria-label', group.name);
    for (const item of group.items) {
      const choice = document.createElement('button');
      choice.type = 'button';
      choice.className = 'dk-model-sub-item';
      choice.setAttribute('role', 'menuitem');
      choice.dataset.label = item.label;
      choice.setAttribute('aria-label', nativeLabels ? plannerText(item.label) : item.label);
      const isSelected = item.label === currentSelected;
      choice.setAttribute('aria-pressed', String(isSelected));
      choice.disabled = pending !== null;
      const text = document.createElement('span');
      text.textContent = nativeLabels ? displayTier(item.tier) : item.tier;
      choice.append(text);
      if (isSelected) {
        const chk = document.createElement('span');
        chk.className = 'dk-mp-end';
        chk.innerHTML = SVG_CHECK;
        choice.append(chk);
      }
      menu.append(choice);
    }
  };
  const showSubFor = (row, group) => {
    cancelHideSub();
    if (currentEffortCaption || !panel.matches(':popover-open') || !(group?.planners || group?.isMultiTier)) {
      hideSub();
      return false;
    }
    if (openSubRow === row) return true;
    hideSub();
    openSubRow = row;
    markBranch(row, true);
    if (!group.planners) renderTiers(sub, group);
    else {
      sub.replaceChildren();
      sub.setAttribute('aria-label', group.name);
      for (const planner of group.planners) {
        const target = planner.items.find(item => item.label === currentSelected)
          ?? planner.items.find(item => item.tier?.toLowerCase() === 'medium') ?? planner.items[0];
        const choice = document.createElement('button');
        choice.type = 'button';
        choice.className = 'dk-model-sub-item';
        choice.dataset.label = target.label;
        choice.dataset.planner = planner.name;
        choice.setAttribute('role', 'menuitem');
        choice.setAttribute('aria-pressed', String(planner.items.some(item => item.label === currentSelected)));
        choice.disabled = pending !== null;
        if (planner.isMultiTier) {
          choice.setAttribute('aria-haspopup', 'menu');
          choice.setAttribute('aria-expanded', 'false');
        }
        const main = document.createElement('span');
        main.className = 'dk-model-main';
        const name = document.createElement('span');
        name.className = 'dk-mp-name';
        name.textContent = planner.name;
        main.append(name);
        if (target.tier && !currentHideDefaultEffort) {
          const effort = document.createElement('span');
          effort.className = 'dk-mp-effort';
          effort.textContent = displayTier(target.tier);
          main.append(effort);
        }
        choice.append(main);
        const end = document.createElement('span');
        end.className = 'dk-mp-end';
        if (planner.isMultiTier) end.innerHTML = SVG_CHEV;
        else if (target.label === currentSelected) end.innerHTML = SVG_CHECK;
        choice.append(end);
        sub.append(choice);
      }
    }
    showBeside(sub, panel, row);
    return true;
  };
  const showTiersFor = row => {
    cancelHideSub();
    const planner = renderedGroups.get(openSubRow?.dataset.family)?.planners?.find(p => p.name === row?.dataset.planner);
    if (!planner?.isMultiTier) { hideTiers(); return false; }
    if (openPlannerRow === row) return true;
    hideTiers();
    openPlannerRow = row;
    markBranch(row, true);
    renderTiers(tiers, planner, true);
    showBeside(tiers, sub, row, sub.getBoundingClientRect().left < panel.getBoundingClientRect().left);
    return true;
  };

  const applyNativeMode = active => {
    if (!active) {
      close();
      trigger.removeAttribute('data-deck-model-bubble');
      root.style.marginLeft = '6px';
      return;
    }
    if (trigger.getAttribute('data-deck-model-bubble') !== 'hidden') {
      trigger.setAttribute('data-deck-model-bubble', 'hidden');
    }
    // A replaced native button leaves its 0-width wrapper at the exact spot; drop the
    // strip's own left margin so the capsule starts where the native one did.
    root.style.marginLeft = '0px';
  };
  const close = () => {
    hideTip();
    hideSub();
    if (panel.matches(':popover-open')) panel.hidePopover();
  };
  const isCurrent = () => findFooterLeft(footer) === footer && trigger.isConnected &&
    footer.querySelector('button[data-testid="model-selector-trigger"]') === trigger;

  const tintEffort = (node, group, label) => {
    if (!node) return;
    let color = '';
    if (currentEffortCaption && group?.isMultiTier) {
      const idx = group.items.findIndex(item => item.label === label);
      if (idx >= 0) color = effortEffects().valueColorFor(group.items[idx].tier, idx, group.items.length,
        idx === group.items.length - 1, group.items[0].tier.toLowerCase() === 'off', false, group.name);
    }
    node.style.color = color;
    node.style.opacity = color ? '1' : '';
    node.style.fontWeight = color ? '600' : '';
  };

  applyNativeMode(true);
  let lastTintTheme = effortEffects().readSettings(window).theme;
  let lastEffortGroup = null;
  let lastOrchestrator = state.orchestrator;
  const retintAll = () => {
    tintEffort(button.querySelector('.dk-mp-effort'), lastEffortGroup, currentSelected);
    for (const row of options.querySelectorAll('button.dk-model-row')) {
      const grp = renderedGroups.get(row.dataset.family);
      tintEffort(row.querySelector('.dk-mp-effort'), grp, row.dataset.label);
    }
  };
  const offEffortTheme = effortEffects().onSettingsChange(next => {
    const nextOrchIcon = resolveOrchPillIcon(next.orchestratorIcon);
    if (nextOrchIcon !== currentOrchIcon) {
      currentOrchIcon = nextOrchIcon;
      if (lastOrchestrator?.active && lastOrchestrator.current) {
        button.dataset.orchIcon = currentOrchIcon;
        setFormattedLabel(button, currentSelected, lastOrchestrator);
        tintEffort(button.querySelector('.dk-mp-effort'), lastEffortGroup, currentSelected);
      }
    }
    if (next.theme !== lastTintTheme) {
      lastTintTheme = next.theme;
      retintAll();
    }
  }, window);

    let currentHoverOpen = hoverModelMenu;
    let pinnedByClick = false;
    let hoverOpenTimer = 0, hoverCloseTimer = 0;
    const clearHoverTimers = () => { clearTimeout(hoverOpenTimer); clearTimeout(hoverCloseTimer); hoverOpenTimer = 0; hoverCloseTimer = 0; };
    const picker = {
    trigger, id: state.conversationId,
    setConfig(nextHidden, nextHideTags = false, nextHideDefaultEffort = false, nextEffortCaption = '', effortSettings = null, nextShowModelDots = true, nextHoverOpen = false) {
      currentHidden = Array.isArray(nextHidden) ? [...nextHidden] : [];
      currentHideTags = nextHideTags === true;
      currentHideDefaultEffort = nextHideDefaultEffort === true;
      currentShowModelDots = nextShowModelDots !== false;
      currentHoverOpen = nextHoverOpen === true;
      if (!currentHoverOpen) { clearHoverTimers(); pinnedByClick = false; }
      currentEffortCaption = nextEffortCaption;
      currentEffortOptions = effortSettings;
      if (trigger.hasAttribute('data-deck-model-bubble')) applyNativeMode(true);
    },
    setBubble(active) {
      applyNativeMode(active);
    },
    sync() {
      if (root._modelPicker !== picker) return;
      const next = isCurrent() ? read() : null;
      if (next) picker.refresh(next, currentCaption, currentUnconfirmed);
      else picker.dispose();
    },
    dispose() {
      clearTimeout(expiry);
      clearHoverTimers();
      offEffortTheme?.();
      close();
      orchestratorControl.dispose();
      effortBar?.setOpen(false);
      try { renderAgentEntry(agentSlot, null, { panel, button, footer, zh: false }); } catch {}
      button.remove();
      panel.remove();
      trigger.removeAttribute('data-deck-model-bubble');
      root.style.marginLeft = '6px';
      delete root._modelPicker;
    },
    refresh(next, caption, unconfirmed) {
      if (next.conversationId !== picker.id) {
        // The host reused the composer. Keep the button, but discard choices
        // and menu callbacks belonging to the previous conversation.
        clearTimeout(expiry);
        clearHoverTimers();
        close();
        pending = queuedEffort = null;
        rememberedEffort.clear();
        status.textContent = '';
        signature = undefined;
        picker.id = next.conversationId;
      }
      currentCaption = caption || currentCaption;
      currentUnconfirmed = unconfirmed || currentUnconfirmed;
      currentSelected = next.selected;
      lastOrchestrator = next.orchestrator;
      const expectedOrchIcon = next.orchestrator?.active && next.orchestrator.current ? currentOrchIcon : '';
      if (button.dataset.label !== next.selected || (button.dataset.orchIcon || '') !== expectedOrchIcon) {
        button.dataset.label = next.selected;
        button.dataset.orchIcon = expectedOrchIcon;
        setFormattedLabel(button, next.selected, next.orchestrator);
      }
      button.removeAttribute('title');
      button.setAttribute('aria-label', currentCaption + ': ' +
        (next.orchestrator?.active && next.orchestrator.current
          ? 'Orchestrator ' + plannerText(next.orchestrator.current)
          : next.selected));
      panel.setAttribute('aria-label', currentCaption);
      if (pending && (next.selected === pending || (pending === 'Orchestrator' && next.orchestrator?.active))) {
        clearTimeout(expiry);
        pending = null;
        status.textContent = '';
        if (!currentEffortCaption) close();
        const queued = queuedEffort;
        queuedEffort = null;
        if (queued && queued !== next.selected) queueMicrotask(() => {
          if (root._modelPicker === picker && picker.id === next.conversationId) void commitSelection(queued, 'effort');
        });
      }
      const agentKey = next.agents ? [next.agents.items.map(item => [item.name, item.description]), next.agents.selected, currentCaption] : null;
      const key = JSON.stringify([next.items || next.labels, next.selected, next.orchestrator, pending, currentHidden, currentHideTags, currentHideDefaultEffort, currentShowModelDots, currentEffortCaption, currentEffortOptions?.title, agentKey]);
      if (key === signature) return;
      signature = key;
      hideSub();

      // The custom-agent entry sits above the model list and only exists when the host offers custom agents.
      // Follow the plugin's own UI language (the caption is localized), not the host page's.
      const agentCtx = { panel, button, footer, zh: /[\u4e00-\u9fff]/.test(currentCaption) };
      const agents = next.agents && {
        ...next.agents,
        choose(name) {
          const result = next.agents.choose(name);
          setTimeout(() => picker.sync(), 30);
          return result;
        },
      };
      agentSlot.hidden = !agents;
      try {
        renderAgentEntry(agentSlot, agents, agentCtx);
      } catch {
        agentSlot.replaceChildren();
        agentSlot.hidden = true;
      }

      const rawItems = Array.isArray(next.items) && next.items.length
        ? next.items
        : next.labels.map(label => ({ label, disabled: false, tagTitle: '', tagDescription: '' }));

      const groups = [];
      const byName = new Map();
      for (const entry of rawItems) {
        const match = !entry.disabled ? tierRe.exec(entry.label) : null;
        const groupKey = match ? match[1].trim() : '\0' + entry.label;
        let group = byName.get(groupKey);
        if (!group) {
          group = { name: match ? match[1].trim() : entry.label, disabled: !!entry.disabled, items: [], tagTitle: '', tagDescription: '' };
          byName.set(groupKey, group);
          groups.push(group);
        }
        if (!group.tagTitle && entry.tagTitle) group.tagTitle = entry.tagTitle;
        if (!group.tagDescription && entry.tagDescription) group.tagDescription = entry.tagDescription;
        group.items.push({ label: entry.label, tier: match ? match[2] : null });
      }
      const sortTiers = (a, b) => (tierOrder[a.tier?.toLowerCase()] ?? 99) - (tierOrder[b.tier?.toLowerCase()] ?? 99);
      for (const group of groups) {
        group.isMultiTier = !group.disabled && group.items.length >= 2 && group.items.every(item => item.tier !== null);
        group.familyName = group.isMultiTier ? group.name : group.items[0].label;
        if (group.isMultiTier) group.items.sort(sortTiers);
        if (next.orchestrator && group.familyName === 'Orchestrator') {
          group.planner = next.orchestrator.current;
          group.planners = next.orchestrator.planners.map(planner => ({
            name: planner.name,
            items: [...planner.items].sort(sortTiers),
            isMultiTier: planner.items.length > 1 && planner.items.every(item => item.tier !== null),
          }));
        }
      }

      const activePlanner = next.orchestrator?.active && groups.find(group => group.planners)
        ?.planners.find(planner => planner.items.some(item => item.label === next.selected));
      const selectedInList = currentEffortCaption && next.orchestrator?.active ? next.orchestrator.standalone : next.selected;
      const effortGroup = currentEffortCaption && (activePlanner || groups.find(group => group.items.some(item => item.label === next.selected)));
      lastEffortGroup = effortGroup || null;
      if (selectedInList && effortGroup?.isMultiTier) rememberedEffort.set(effortGroup.name, selectedInList);
      tintEffort(button.querySelector('.dk-mp-effort'), effortGroup, next.selected);
      currentEffortLabels = effortGroup ? effortGroup.items.map(item => item.label) : [];
      panel.dataset.effortMode = String(!!currentEffortCaption);
      panel.setAttribute('role', currentEffortCaption ? 'dialog' : 'menu');
      if (currentEffortCaption) {
        button.setAttribute('aria-haspopup', 'dialog');
        options.setAttribute('role', 'menu');
        options.setAttribute('aria-label', currentCaption);
      } else {
        button.removeAttribute('aria-haspopup');
        options.removeAttribute('role');
        options.removeAttribute('aria-label');
      }
      const showOrchestrator = Boolean(currentEffortCaption && next.orchestrator);
      const orchDisabled = !switchTarget(next);
      orchestratorControl.setState({
        visible: showOrchestrator,
        disabled: orchDisabled,
        ariaDisabled: orchDisabled || pending !== null,
        checked: next.orchestrator?.active === true,
        modelName: effortGroup?.name || next.selected,
      });
      if (effortGroup) {
        if (!effortBar) {
          effortBar = mountEffortBar(
            label => void commitSelection(label, 'effort'),
            info => orchestratorControl.setContext?.(info?.baseName, info?.energy),
          );
          orchestratorControl.element.after(effortBar.element);
        }
        effortBar.refresh(effortGroup, next.selected, pending, currentEffortCaption, currentEffortOptions);
        effortBar.setOpen(panel.matches(':popover-open'));
      } else if (effortBar) {
        effortBar.setOpen(false);
        effortBar.element.remove();
        effortBar = null;
      }

      const hiddenSet = new Set(currentHidden);
      const modelGroups = !showOrchestrator ? groups : groups.filter(group => !group.planners);
      const filtered = modelGroups.filter(group => !hiddenSet.has(group.familyName));
      const visibleGroups = filtered.length > 0 ? filtered : modelGroups;

      const appendBadge = (container, group) => {
        if (currentHideTags || !group.tagTitle) return;
        const badge = document.createElement('span');
        badge.className = 'dk-mp-badge';
        const badgeText = document.createElement('span');
        badgeText.textContent = group.tagTitle;
        badge.append(badgeText);
        if (group.tagDescription) {
          const info = document.createElement('span');
          info.className = 'dk-mp-info';
          info.innerHTML = SVG_INFO;
          info.dataset.tip = group.tagDescription;
          badge.append(info);
        }
        container.append(badge);
      };

      const appendModelDot = (container, name) => {
        if (!currentShowModelDots) return;
        const dot = document.createElement('span');
        dot.className = 'dk-mp-dot';
        dot.setAttribute('aria-hidden', 'true');
        dot.style.background = motionThemes().dotColorFor(name);
        container.append(dot);
      };

      renderedGroups = new Map();
      const focusedFamily = currentEffortCaption && options.getRootNode().activeElement?.closest('button.dk-model-row')?.dataset.family;
      options.replaceChildren();
      for (const group of visibleGroups) {
        renderedGroups.set(group.familyName, group);
        if (group.disabled) {
          const row = document.createElement('div');
          row.className = 'dk-model-row dk-model-disabled';
          row.dataset.family = group.familyName;
          row.setAttribute('aria-disabled', 'true');
          const main = document.createElement('span');
          main.className = 'dk-model-main';
          appendModelDot(main, group.name);
          const nameEl = document.createElement('span');
          nameEl.className = 'dk-mp-name';
          nameEl.textContent = group.name;
          main.append(nameEl);
          appendBadge(main, group);
          row.append(main);
          options.append(row);
          continue;
        }
        const row = document.createElement('button');
        row.type = 'button';
        row.className = 'dk-model-row';
        row.setAttribute('role', 'menuitem');
        const isActiveGroup = group.planners ? next.orchestrator.active : group.items.some(item => item.label === selectedInList);
        const targetLabel = !group.isMultiTier ? group.items[0].label : !currentEffortCaption
          ? resolveInheritedLabel(group.items, next.orchestrator?.active ? 'Orchestrator' : next.selected)
          : (group.items.find(item => item.label === selectedInList)
            || group.items.find(item => item.label === rememberedEffort.get(group.name))
            || group.items.find(item => item.tier.toLowerCase() === 'medium') || group.items[0]).label;
        row.dataset.label = targetLabel;
        row.dataset.family = group.familyName;
        row.setAttribute('aria-label', group.planner ? group.name + ' ' + plannerText(group.planner) : targetLabel);
        row.setAttribute('aria-pressed', String(isActiveGroup));
        if (group.planners || (group.isMultiTier && !currentEffortCaption)) {
          row.setAttribute('aria-haspopup', 'menu');
          row.setAttribute('aria-expanded', 'false');
        }
        if (currentEffortCaption) row.setAttribute('aria-disabled', String(pending !== null));
        else row.disabled = pending !== null;

        const main = document.createElement('span');
        main.className = 'dk-model-main';
        if (!group.planners) appendModelDot(main, group.name);
        const nameEl = document.createElement('span');
        nameEl.className = 'dk-mp-name';
        const singleMatch = !group.isMultiTier ? tierRe.exec(group.items[0].label) : null;
        main.append(nameEl);
        if (group.planner) {
          nameEl.textContent = group.name;
          nameEl.classList.add('dk-mp-orchestrator');
          const planner = document.createElement('span');
          planner.className = 'dk-mp-name dk-mp-effort dk-mp-planner';
          planner.textContent = plannerText(group.planner, !currentHideDefaultEffort);
          main.append(planner);
        } else if (group.isMultiTier) {
          nameEl.textContent = group.name;
        } else if (currentHideDefaultEffort && singleMatch) {
          nameEl.textContent = singleMatch[1].trim();
        } else {
          nameEl.textContent = group.items[0].label;
        }
        if (group.isMultiTier) {
          const displayTier = group.items.find(item => item.label === targetLabel)?.tier || '';
          if (displayTier && !currentHideDefaultEffort) {
            const eff = document.createElement('span');
            eff.className = 'dk-mp-effort dk-mp-tier';
            const value = document.createElement('span');
            value.textContent = displayTier;
            eff.append(value);
            // Reserve the widest tier even when a different tier is selected.
            for (const { tier } of group.items) {
              const size = document.createElement('span');
              size.dataset.sizeTier = tier;
              size.setAttribute('aria-hidden', 'true');
              eff.append(size);
            }
            tintEffort(eff, group, targetLabel);
            main.append(eff);
          }
        }

        appendBadge(main, group);

        const end = document.createElement('span');
        end.className = 'dk-mp-end';
        if (isActiveGroup) end.innerHTML = SVG_CHECK;
        else if (group.planners || (group.isMultiTier && !currentEffortCaption)) end.innerHTML = SVG_CHEV;
        row.append(main, end);
        options.append(row);
        if (group.familyName === focusedFamily) row.focus({ preventScroll: true });
      }
      if (panel.matches(':popover-open')) positionPanel();
    },
  };
  root._modelPicker = picker;

  const commitSelection = async (label, source = 'model') => {
    if (!isCurrent()) return;
    const fromEffort = source === 'effort';
    if (fromEffort && (!currentEffortCaption || !currentEffortLabels.includes(label))) return;
    if (pending) {
      // Keep only the newest effort choice while the host confirms the previous one.
      if (fromEffort && currentEffortLabels.includes(pending)) queuedEffort = label === pending ? null : label;
      return;
    }
    const current = read();
    if (!current || current.conversationId !== picker.id) {
      picker.sync();
      return;
    }
    if (source === 'switch') {
      label = currentEffortCaption && switchTarget(current);
      if (!label) return;
    } else if (source === 'model' && currentEffortCaption && current.orchestrator?.active) {
      // Keep routing through Orchestrator only when the chosen model and tier are supported.
      label = current.orchestrator.targets[label] ?? label;
    }
    if (!current.labels.includes(label)) {
      picker.dispose();
      return;
    }
    if (label === current.selected || (label === 'Orchestrator' && current.orchestrator?.active)) {
      if (!currentEffortCaption) close();
      return;
    }
    pending = label;
    status.textContent = '';
    picker.refresh(current, currentCaption, currentUnconfirmed);
    const fail = () => {
      if (root._modelPicker !== picker || picker.id !== current.conversationId || pending !== label) return;
      pending = null;
      queuedEffort = null;
      status.textContent = currentUnconfirmed;
      picker.sync();
    };
    expiry = setTimeout(fail, 3000);
    try {
      await current.choose(label);
      picker.sync();
      if (pending === label) requestAnimationFrame(picker.sync);
    } catch { fail(); }
  };

  let lastPanelWidth = 0;
  function positionPanel() {
    const rect = button.getBoundingClientRect();
    const measured = panel.matches(':popover-open') ? panel.getBoundingClientRect().width : 0;
    if (measured > 0) lastPanelWidth = measured;
    const maxWidth = Math.max(0, innerWidth - 12);
    const panelWidth = Math.min(measured || lastPanelWidth || (panel.dataset.effortMode === 'true' ? 228 : 200), maxWidth);
    const centeredLeft = rect.left + (rect.width - panelWidth) / 2;
    panel.style.left = Math.round(Math.max(6, Math.min(centeredLeft, innerWidth - panelWidth - 6))) + 'px';
    panel.style.bottom = Math.round(Math.max(6, innerHeight - rect.top + 6)) + 'px';
    panel.style.maxHeight = Math.round(Math.max(48, rect.top - 12)) + 'px';
  }

  panel.addEventListener('beforetoggle', event => {
    if (event.newState !== 'open') { hideTip(); hideSub(); orchestratorControl.setOpen(false); effortBar?.setOpen(false); return; }
    picker.sync();
    if (root._modelPicker !== picker) return;
    positionPanel();
    orchestratorControl.setOpen(true);
    effortBar?.setOpen(true);
  });
  panel.addEventListener('toggle', event => {
    if (event.newState !== 'open') { pinnedByClick = false; hideTip(); hideSub(); orchestratorControl.setOpen(false); }
    else {
      positionPanel();
      orchestratorControl.setOpen(true);
    }
  });
  options.addEventListener('pointerover', event => {
    const info = event.target.closest('.dk-mp-info[data-tip]');
    if (info) showTipFor(info);
    else hideTip();
  });
  options.addEventListener('pointermove', event => {
    if (currentEffortCaption) return;
    modelAim.update(event, event.target.closest('button.dk-model-row'), openSubRow,
      row => showSubFor(row, renderedGroups.get(row?.dataset.family)));
  });
  options.addEventListener('pointerout', event => {
    const info = event.target.closest('.dk-mp-info[data-tip]');
    if (info && !info.contains(event.relatedTarget)) hideTip();
  });
  options.addEventListener('focusin', event => {
    const row = event.target.closest('button.dk-model-row');
    if (!row) return;
    const group = renderedGroups.get(row.dataset.family);
    if (group?.planners && openSubRow === row) hideTiers();
    showSubFor(row, group);
  });
  options.addEventListener('pointerenter', cancelHideSub);
  options.addEventListener('pointerleave', () => {
    hideTip();
    modelAim.reset();
    scheduleHideSub();
  });
  sub.addEventListener('pointerenter', () => modelAim.reset());
  sub.addEventListener('pointerleave', () => plannerAim.reset());
  tiers.addEventListener('pointerenter', () => plannerAim.reset());
  for (const menu of [sub, tiers]) {
    menu.addEventListener('pointerenter', cancelHideSub);
    menu.addEventListener('pointerleave', scheduleHideSub);
    menu.addEventListener('click', event => {
      const choice = event.target.closest('button[data-label]');
      if (choice) void commitSelection(choice.dataset.label);
    });
  }
  sub.addEventListener('pointermove', event => {
    plannerAim.update(event, event.target.closest('button[data-planner]'), openPlannerRow, showTiersFor);
  });
  sub.addEventListener('focusin', event => showTiersFor(event.target.closest('button[data-planner]')));
  const focusFirst = menu => menu.querySelector('button:not(:disabled)')?.focus({ preventScroll: true });
  for (const menu of [options, sub, tiers]) {
    menu.addEventListener('keydown', event => {
      const row = event.target.closest('button');
      if (!row) return;
      if (event.key === 'ArrowRight') {
        if (menu === options && showSubFor(row, renderedGroups.get(row.dataset.family))) focusFirst(sub);
        else if (menu === sub && showTiersFor(row)) focusFirst(tiers);
        else return;
      } else if ((event.key === 'ArrowLeft' || event.key === 'Escape') && menu !== options) {
        if (menu === tiers) {
          const parent = openPlannerRow;
          hideTiers();
          parent?.focus({ preventScroll: true });
          hideTiers();
        } else {
          const parent = openSubRow;
          hideSub();
          parent?.focus({ preventScroll: true });
          hideSub();
        }
      } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        const rows = [...menu.querySelectorAll('button:not(:disabled)')];
        const step = event.key === 'ArrowDown' ? 1 : -1;
        rows[(rows.indexOf(row) + step + rows.length) % rows.length]?.focus();
      } else return;
      event.preventDefault();
      event.stopPropagation();
    });
  }
  options.addEventListener('click', event => {
    const choice = event.target.closest('button[data-label]');
    if (choice) void commitSelection(choice.dataset.label);
  });
  button.addEventListener('click', event => {
    if (!currentHoverOpen) return;
    clearHoverTimers();
    if (panel.matches(':popover-open')) {
      if (!pinnedByClick) {
        event.preventDefault();
        pinnedByClick = true;
      } else {
        pinnedByClick = false;
      }
    } else {
      pinnedByClick = true;
    }
  });
  button.addEventListener('mouseenter', () => {
    clearTimeout(hoverCloseTimer);
    if (!currentHoverOpen || panel.matches(':popover-open')) return;
    pinnedByClick = false;
    try { panel.showPopover(); } catch {}
  });
  for (const hoverEl of [button, panel, sub, tiers]) {
    hoverEl.addEventListener('mouseenter', () => clearTimeout(hoverCloseTimer));
    hoverEl.addEventListener('mouseleave', () => {
      clearTimeout(hoverOpenTimer);
      if (!currentHoverOpen || pinnedByClick) return;
      hoverCloseTimer = setTimeout(() => {
        if (!pinnedByClick && ![button, panel, sub, tiers].some(el => el.matches(':hover'))) close();
      }, 180);
    });
  }

  picker.refresh(state, currentCaption, currentUnconfirmed);
}

  var STYLE_ID = 'ds-capsule-model-picker-style';
  var activeState = null;

  function destroy() {
    if (!activeState) return;
    var st = activeState;
    activeState = null;
    st.destroyed = true;
    for (var i = 0; i < st.cleanups.length; i += 1) {
      try { st.cleanups[i](); } catch (_) {}
    }
    st.cleanups.length = 0;
    if (st.rootEl && st.rootEl._modelPicker) {
      try { st.rootEl._modelPicker.dispose(); } catch (_) {}
      st.rootEl._modelPicker = null;
    }
    if (st.styleEl && st.styleEl.parentNode) {
      try { st.styleEl.parentNode.removeChild(st.styleEl); } catch (_) {}
    }
    st.styleEl = null;
  }

  function mount(cfg) {
    destroy();
    var opts = cfg && typeof cfg === 'object' ? cfg : {};
    var doc = opts.document || (typeof document !== 'undefined' ? document : null);
    var hiddenSet = new Set(Array.isArray(opts.hiddenModels) ? opts.hiddenModels.filter(Boolean) : []);
    var prefs = Object.assign({
      modelEffortPicker: true,
      hideModelTags: opts.hideModelTags === true,
      hideDefaultEffort: opts.hideDefaultEffort === true,
      showModelDots: opts.showModelDots !== false,
      showEffortBar: opts.showEffortBar !== false,
      customizeModelList: opts.customizeModelList !== false,
      hoverModelMenu: opts.hoverModelMenu === true,
      hiddenModels: Array.from(hiddenSet)
    }, opts.prefs || {});

    var labels = Object.assign({}, getLabels(opts.locale || opts.language), opts.labels || {});
    var settingsLabels = opts.settingsLabels ? Object.assign({}, labels, opts.settingsLabels) : labels;
    var findFooterLeft = typeof opts.findFooterLeft === 'function' ? opts.findFooterLeft : function (f) { return f ? f.firstElementChild : null; };
    var state = {
      destroyed: false,
      doc: doc,
      rootEl: opts.root || null,
      footerEl: opts.footer || null,
      prefs: prefs,
      hiddenSet: hiddenSet,
      labels: labels,
      settingsLabels: settingsLabels,
      styleEl: null,
      cleanups: []
    };
    activeState = state;

    if (doc && doc.head && typeof AGENT_ENTRY_CSS === 'string' && AGENT_ENTRY_CSS) {
      var existing = doc.getElementById ? doc.getElementById(STYLE_ID) : null;
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
      var styleEl = doc.createElement('style');
      styleEl.id = STYLE_ID;
      styleEl.textContent = AGENT_ENTRY_CSS;
      doc.head.appendChild(styleEl);
      state.styleEl = styleEl;
    }

    function doSync(nextRoot, nextFooter) {
      if (state.destroyed) return false;
      var r = nextRoot || state.rootEl;
      var f = nextFooter || state.footerEl;
      if (!r || !f) return false;
      state.rootEl = r;
      state.footerEl = f;
      state.prefs.hiddenModels = Array.from(state.hiddenSet);
      syncModelPicker(r, f, state.prefs, state.labels, findFooterLeft, state.settingsLabels);
      return true;
    }

    if (state.rootEl && state.footerEl) {
      try { doSync(state.rootEl, state.footerEl); } catch (_) {}
    }

    return {
      sync: doSync,
      setConfig: function (patch) {
        if (state.destroyed) return;
        if (patch && Array.isArray(patch.hiddenModels)) {
          state.hiddenSet = new Set(patch.hiddenModels.filter(Boolean));
        }
        Object.assign(state.prefs, patch || {});
        state.prefs.hiddenModels = Array.from(state.hiddenSet);
        if (state.rootEl && state.footerEl) doSync(state.rootEl, state.footerEl);
      },
      hideModel: function (label) {
        if (state.destroyed || !label) return false;
        state.hiddenSet.add(String(label));
        state.prefs.customizeModelList = true;
        state.prefs.hiddenModels = Array.from(state.hiddenSet);
        if (state.rootEl && state.footerEl) doSync(state.rootEl, state.footerEl);
        return true;
      },
      restoreModel: function (label) {
        if (state.destroyed || !label) return false;
        var deleted = state.hiddenSet.delete(String(label));
        state.prefs.hiddenModels = Array.from(state.hiddenSet);
        if (state.rootEl && state.footerEl) doSync(state.rootEl, state.footerEl);
        return deleted;
      },
      restoreAllModels: function () {
        if (state.destroyed) return;
        state.hiddenSet.clear();
        state.prefs.hiddenModels = [];
        if (state.rootEl && state.footerEl) doSync(state.rootEl, state.footerEl);
      },
      getHiddenModels: function () { return Array.from(state.hiddenSet); },
      getLabels: getLabels,
      destroy: destroy
    };
  }

  return {
    LABELS_9LOC: LABELS_9LOC,
    getLabels: getLabels,
    stripPickerBadges: stripPickerBadges,
    AGENT_ENTRY_CSS: typeof AGENT_ENTRY_CSS === 'string' ? AGENT_ENTRY_CSS : '',
    resolveInheritedLabel: resolveInheritedLabel,
    readPickerState: readPickerState,
    readAgentState: readAgentState,
    renderAgentEntry: renderAgentEntry,
    syncModelPicker: syncModelPicker,
    mount: mount,
    destroy: destroy,
    getState: function () { return activeState ? { mounted: !activeState.destroyed, hiddenModels: Array.from(activeState.hiddenSet) } : null; }
  };
});
