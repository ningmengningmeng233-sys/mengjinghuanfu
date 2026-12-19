/* DreamSkin Prism - Conversation Timeline & Bubble Colors (browser IIFE)
 * Adapted from agy-capsule conversation_timeline.mjs + bubble_colors.mjs.
 * Single-instance idempotent mount(cfg) / destroy(), zero external URLs, zero storage.
 */
(function (root, factory) {
  var api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.__dsConversationTimeline = api;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function (root) {
  'use strict';

const TIMELINE_CSS = `
.agy-tl-rail {
  position: fixed;
  z-index: 45;
  width: 28px;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  padding: 8px 6px 8px 8px;
  box-sizing: border-box;
  pointer-events: auto;
  opacity: 0.18;
  transition: opacity 0.18s ease;
  overflow: hidden !important;
  scrollbar-width: none !important;
  color: var(--foreground, var(--vscode-editor-foreground, #9ca3af));
}
.agy-tl-rail::-webkit-scrollbar {
  display: none !important;
  width: 0 !important;
  height: 0 !important;
}
.agy-tl-rail:hover,
.agy-tl-rail:focus-within {
  opacity: 1;
}
.agy-tl-list {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 5px;
  margin-top: auto;
  margin-bottom: auto;
  width: 100%;
}
.agy-tl-item {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  width: 22px;
  height: 10px;
  padding: 0;
  margin: 0;
  border: none;
  background: transparent;
  cursor: pointer;
  flex: none;
  outline: none;
}
.agy-tl-bar {
  display: block;
  width: 10px;
  height: 2px;
  border-radius: 999px;
  background: var(--agy-tl-bar-color, currentColor);
  opacity: 0.52;
  transform-origin: right center;
  transform: scaleX(1);
  transition: transform 0.15s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.15s ease, background-color 0.15s ease;
  will-change: transform;
}
.agy-tl-item[data-colored="true"] .agy-tl-bar {
  opacity: 0.82;
}
.agy-tl-item[data-active="true"] .agy-tl-bar {
  opacity: 0.95;
  transform: scaleX(1.45);
  background: var(--agy-tl-active-color, #3b82f6);
}
.agy-tl-item[data-near="1"] .agy-tl-bar {
  opacity: 0.85;
  transform: scaleX(1.45);
}
.agy-tl-item:hover .agy-tl-bar,
.agy-tl-item:focus-visible .agy-tl-bar {
  opacity: 1;
  transform: scaleX(2.15);
  background: var(--agy-tl-active-color, #3b82f6);
}
.agy-tl-tip {
  position: fixed;
  z-index: 2147483647;
  pointer-events: none;
  max-width: 260px;
  padding: 7px 10px;
  border-radius: 9px;
  background: var(--agy-panel-bg, var(--card, var(--vscode-editorWidget-background, rgba(24, 24, 28, 0.95))));
  color: var(--agy-panel-fg, var(--foreground, var(--vscode-editorWidget-foreground, #e5e7eb)));
  border: 1px solid color-mix(in srgb, currentColor 13%, transparent);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.18);
  backdrop-filter: var(--agy-panel-blur, blur(10px));
  -webkit-backdrop-filter: var(--agy-panel-blur, blur(10px));
  font-size: 12px;
  line-height: 1.35;
  opacity: 0;
  transform: translateX(4px);
  transition: opacity 0.12s ease, transform 0.12s ease;
}
.agy-tl-tip[data-open="true"] {
  opacity: 1;
  transform: translateX(0);
}
.agy-tl-tip-summary {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-weight: 500;
}
.agy-tl-tip-time {
  margin-top: 2px;
  font-size: 11px;
  opacity: 0.66;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
@keyframes agy-tl-flash-ring {
  0% { box-shadow: 0 0 0 2px var(--agy-tl-flash-color, #3b82f6); }
  100% { box-shadow: 0 0 0 0 transparent; }
}
[data-agy-tl-flash="true"] [data-testid="user-message-bubble"] {
  animation: agy-tl-flash-ring 0.85s ease-out;
}
`;

// Self-contained so it can be serialized into the Antigravity renderer via .toString().
function createTimelineRuntime(cssText) {
  const serverTurns = new Map(); // convId -> [{ idx, createdAtMs }]
  const panes = new Map(); // viewEl -> { convId, railEl, listEl, sig, items, io, activeIdx, visibleSet }
  let enabled = false;
  let themeAccent = '#3b82f6';
  let styleEl = null;
  let tipEl = null;
  let tipSummaryEl = null;
  let tipTimeEl = null;
  let hoveredItem = null;
  let hoveredPane = null;
  let observer = null;
  let resizeObserver = null;
  let rafId = 0;
  let posRafId = 0;

  const pad2 = n => (n < 10 ? '0' + n : String(n));

  const formatTimestamp = (ms, idx) => {
    const num = `#${idx + 1}`;
    if (!Number.isFinite(ms) || ms <= 0) return num;
    const d = new Date(ms);
    if (Number.isNaN(d.getTime())) return num;
    const now = new Date();
    const hm = `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
    const sameYear = d.getFullYear() === now.getFullYear();
    const sameDay = sameYear && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
    if (sameDay) return `${num} · ${hm}:${pad2(d.getSeconds())}`;
    if (sameYear) return `${num} · ${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${hm}`;
    return `${num} · ${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${hm}`;
  };

  const firstLineSummary = (userMsg, idx) => {
    const bubble = userMsg.querySelector('[data-testid="user-message-bubble"]') || userMsg;
    const raw = (bubble.innerText ?? bubble.textContent ?? '').replace(/\r/g, '\n');
    for (const part of raw.split('\n')) {
      const line = part.replace(/\s+/g, ' ').trim();
      if (line) return line.length > 64 ? line.slice(0, 63) + '…' : line;
    }
    return `#${idx + 1}`;
  };

  const readTurnKey = (turnWrap, fallbackIdx) => {
    try {
      const fk = Object.keys(turnWrap).find(k => k.startsWith('__reactFiber$'));
      for (let f = fk ? turnWrap[fk] : null, d = 0; f && d < 6; f = f.return, d++) {
        if (f.key !== null && f.key !== undefined && String(f.key) !== '') {
          return String(f.key);
        }
      }
    } catch {}
    return `idx:${fallbackIdx}`;
  };

  const readFiberTimestamp = (turnWrap) => {
    try {
      const fk = Object.keys(turnWrap).find(k => k.startsWith('__reactFiber$'));
      for (let f = fk ? turnWrap[fk] : null, d = 0; f && d < 8; f = f.return, d++) {
        const p = f.memoizedProps;
        const ts = p?.step?.metadata?.createdAt || p?.turn?.createdAt || p?.message?.createdAt;
        if (ts && typeof ts === 'object') {
          const sec = Number(ts.seconds || 0);
          const nano = Number(ts.nanos || 0);
          if (Number.isFinite(sec) && sec > 0) return Math.round(sec * 1000 + (Number.isFinite(nano) ? nano / 1e6 : 0));
        }
        if (typeof ts === 'number' && ts > 1e12) return ts;
      }
    } catch {}
    return 0;
  };

  const ensureStyle = () => {
    if (styleEl && styleEl.isConnected) return;
    styleEl = document.getElementById('agy-timeline-style') || document.createElement('style');
    styleEl.id = 'agy-timeline-style';
    styleEl.textContent = cssText;
    (document.head || document.documentElement).appendChild(styleEl);
  };

  const ensureTip = () => {
    if (tipEl && tipEl.isConnected) return tipEl;
    tipEl = document.createElement('div');
    tipEl.className = 'agy-tl-tip';
    tipEl.setAttribute('translate', 'no');
    tipSummaryEl = document.createElement('div');
    tipSummaryEl.className = 'agy-tl-tip-summary';
    tipTimeEl = document.createElement('div');
    tipTimeEl.className = 'agy-tl-tip-time';
    tipEl.appendChild(tipSummaryEl);
    tipEl.appendChild(tipTimeEl);
    document.body.appendChild(tipEl);
    return tipEl;
  };

  const clearNeighbors = (pane) => {
    if (!pane) return;
    for (const item of pane.items) {
      if (item.btn.hasAttribute('data-near')) item.btn.removeAttribute('data-near');
    }
  };

  const hideTip = () => {
    clearNeighbors(hoveredPane);
    hoveredItem = null;
    hoveredPane = null;
    if (tipEl) tipEl.removeAttribute('data-open');
  };

  const showTip = (pane, item) => {
    if (!pane || !item) return;
    if (hoveredPane && hoveredPane !== pane) clearNeighbors(hoveredPane);
    clearNeighbors(pane);
    hoveredPane = pane;
    hoveredItem = item;
    const prev = pane.items[item.index - 1];
    const next = pane.items[item.index + 1];
    if (prev) prev.btn.setAttribute('data-near', '1');
    if (next) next.btn.setAttribute('data-near', '1');

    const tip = ensureTip();
    tipSummaryEl.textContent = item.summary;
    tipTimeEl.textContent = formatTimestamp(item.createdAtMs, item.index);
    tip.setAttribute('data-open', 'true');

    const btnRect = item.btn.getBoundingClientRect();
    const tipRect = tip.getBoundingClientRect();
    const top = Math.min(
      Math.max(8, btnRect.top + btnRect.height / 2 - tipRect.height / 2),
      Math.max(8, innerHeight - tipRect.height - 8),
    );
    const left = Math.max(8, btnRect.left - tipRect.width - 10);
    tip.style.top = `${Math.round(top)}px`;
    tip.style.left = `${Math.round(left)}px`;
  };

  const keepActiveTickVisible = (pane) => {
    if (!pane || hoveredPane === pane) return;
    const rail = pane.railEl;
    if (!rail || rail.scrollHeight <= rail.clientHeight + 2) return;
    const activeBtn = pane.items[pane.activeIdx]?.btn;
    if (!activeBtn) return;
    const pad = 24;
    const top = activeBtn.offsetTop;
    const bottom = top + activeBtn.offsetHeight;
    if (top < rail.scrollTop + pad) {
      rail.scrollTop = Math.max(0, top - pad);
    } else if (bottom > rail.scrollTop + rail.clientHeight - pad) {
      rail.scrollTop = Math.min(rail.scrollHeight - rail.clientHeight, bottom - rail.clientHeight + pad);
    }
  };

  const updateActiveVisual = (pane) => {
    let best = -1;
    for (const idx of pane.visibleSet) {
      if (best < 0 || idx < best) best = idx;
    }
    const prevActive = pane.activeIdx;
    if (best >= 0) pane.activeIdx = best;
    for (let i = 0; i < pane.items.length; i++) {
      const active = i === pane.activeIdx;
      const btn = pane.items[i].btn;
      if (active) {
        if (btn.getAttribute('data-active') !== 'true') btn.setAttribute('data-active', 'true');
      } else if (btn.hasAttribute('data-active')) {
        btn.removeAttribute('data-active');
      }
    }
    if (pane.activeIdx !== prevActive || pane.needsScrollSync) {
      pane.needsScrollSync = false;
      keepActiveTickVisible(pane);
    }
  };

  const positionRail = (view, pane) => {
    const visible = typeof view.checkVisibility === 'function'
      ? view.checkVisibility({ opacityProperty: true, visibilityProperty: true })
      : true;
    if (!visible) {
      pane.railEl.style.display = 'none';
      return;
    }
    const r = view.getBoundingClientRect();
    if (r.width < 120 || r.height < 160 || r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth) {
      pane.railEl.style.display = 'none';
      return;
    }
    const availTop = Math.max(8, Math.round(r.top + 52));
    const composerTop = view.querySelector('[data-testid="agent-input-box"]')?.getBoundingClientRect?.().top;
    const availBottom = Math.min(
      innerHeight - 8,
      Math.round(Number.isFinite(composerTop) && composerTop > availTop + 72 ? composerTop - 12 : r.bottom - 110),
    );
    const availHeight = Math.max(64, availBottom - availTop);
    const height = Math.max(64, Math.round(availHeight * 0.618));
    const top = Math.round(availTop + (availHeight - height) / 2);
    pane.railEl.style.display = 'flex';
    pane.railEl.style.top = `${top}px`;
    pane.railEl.style.height = `${height}px`;
    pane.railEl.style.left = `${Math.round(r.right - 42)}px`;
  };

  const positionAllRails = () => {
    posRafId = 0;
    for (const [view, pane] of panes) {
      if (!view.isConnected) continue;
      positionRail(view, pane);
    }
  };

  const schedulePosition = () => {
    if (posRafId || typeof requestAnimationFrame !== 'function') return;
    posRafId = requestAnimationFrame(positionAllRails);
  };

  const destroyPane = (view, pane) => {
    if (hoveredPane === pane) hideTip();
    try { pane.io?.disconnect(); } catch {}
    try { resizeObserver?.unobserve(view); } catch {}
    pane.railEl?.remove();
    panes.delete(view);
  };

  const destroyAll = () => {
    hideTip();
    for (const [view, pane] of [...panes.entries()]) destroyPane(view, pane);
    tipEl?.remove();
    tipEl = null;
    tipSummaryEl = null;
    tipTimeEl = null;
  };

  const jumpToTurn = (userMsg) => {
    if (!userMsg || !userMsg.isConnected) return;
    try {
      userMsg.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch {
      try { userMsg.scrollIntoView(); } catch {}
    }
    const accent = userMsg.parentElement?.style?.getPropertyValue('--agy-turn-accent')?.trim() || themeAccent;
    userMsg.style.setProperty('--agy-tl-flash-color', accent);
    userMsg.removeAttribute('data-agy-tl-flash');
    void userMsg.offsetWidth;
    userMsg.setAttribute('data-agy-tl-flash', 'true');
    setTimeout(() => {
      if (userMsg.isConnected) userMsg.removeAttribute('data-agy-tl-flash');
    }, 900);
  };

  const findScrollContainer = (view, sampleMsg) => {
    for (let el = sampleMsg?.parentElement; el && el !== view && el !== document.body; el = el.parentElement) {
      const style = getComputedStyle(el);
      if (/(auto|scroll)/.test(style.overflowY) && el.scrollHeight > el.clientHeight + 4) return el;
    }
    return null;
  };

  let jumpToken = 0;
  const navigateToItem = (view, pane, targetIndex) => {
    const token = ++jumpToken;
    const target = pane.items[targetIndex];
    if (!target) return;
    if (target.userMsg && target.userMsg.isConnected) {
      jumpToTurn(target.userMsg);
      return;
    }
    // Target turn is in an earlier lazy-loaded page: trigger upward pagination until it mounts.
    let attempts = 0;
    let stagnant = 0;
    let lastCount = view.querySelectorAll('[data-testid="user-message"]').length;
    const stepLoad = () => {
      if (token !== jumpToken || !view.isConnected || !enabled) return;
      sync();
      const latestPane = panes.get(view);
      const current = latestPane?.items?.[targetIndex];
      if (current?.userMsg && current.userMsg.isConnected) {
        latestPane.activeIdx = targetIndex;
        updateActiveVisual(latestPane);
        jumpToTurn(current.userMsg);
        return;
      }
      const msgs = view.querySelectorAll('[data-testid="user-message"]');
      if (msgs.length > lastCount) {
        lastCount = msgs.length;
        stagnant = 0;
      } else {
        stagnant++;
      }
      if (attempts >= 18 || stagnant >= 4) return;
      attempts++;
      const scroller = findScrollContainer(view, msgs[0]);
      if (scroller) {
        scroller.scrollTop = 0;
      } else if (msgs[0]) {
        try { msgs[0].scrollIntoView({ behavior: 'instant', block: 'start' }); } catch {}
      }
      setTimeout(stepLoad, 220);
    };
    stepLoad();
  };

  const buildDescriptors = (userMsgs, turnList) => {
    const domNodes = [];
    for (let i = 0; i < userMsgs.length; i++) {
      const userMsg = userMsgs[i];
      const turnWrap = userMsg.parentElement || userMsg;
      const turnKey = readTurnKey(turnWrap, i);
      const accent = turnWrap.getAttribute?.('data-agy-turn-mark')?.trim() || '';
      domNodes.push({ userMsg, turnWrap, turnKey, accent });
    }

    if (Array.isArray(turnList) && turnList.length >= domNodes.length && turnList.length > 0) {
      const matched = new Array(turnList.length).fill(null);
      const usedDom = new Set();
      // 1. Exact step index match via React fiber key when available.
      const idxToSlot = new Map(turnList.map((t, slot) => [t.idx, slot]));
      for (let d = 0; d < domNodes.length; d++) {
        const key = domNodes[d].turnKey;
        if (/^\d+$/.test(key)) {
          const slot = idxToSlot.get(Number(key));
          if (slot !== undefined && !matched[slot]) {
            matched[slot] = domNodes[d];
            usedDom.add(d);
          }
        }
      }
      // 2. Align remaining DOM nodes from the tail (Antigravity lazily loads older turns upward).
      const remainingDom = domNodes.filter((_, d) => !usedDom.has(d));
      const freeSlots = [];
      for (let s = 0; s < turnList.length; s++) {
        if (!matched[s]) freeSlots.push(s);
      }
      const tailOffset = Math.max(0, freeSlots.length - remainingDom.length);
      for (let k = 0; k < remainingDom.length && tailOffset + k < freeSlots.length; k++) {
        matched[freeSlots[tailOffset + k]] = remainingDom[k];
      }

      return turnList.map((t, i) => {
        const dom = matched[i];
        const summary = dom
          ? firstLineSummary(dom.userMsg, i)
          : (t.summary || `#${i + 1}`);
        const createdAtMs = t.createdAtMs > 0 ? t.createdAtMs : (dom ? readFiberTimestamp(dom.turnWrap) : 0);
        return {
          index: i,
          userMsg: dom?.userMsg || null,
          turnKey: String(t.idx),
          accent: dom ? dom.accent : (t.accent || ''),
          createdAtMs,
          summary,
        };
      });
    }

    return domNodes.map((dom, i) => {
      const createdAtMs = (turnList?.[i]?.createdAtMs > 0 ? turnList[i].createdAtMs : 0) || readFiberTimestamp(dom.turnWrap);
      return {
        index: i,
        userMsg: dom.userMsg,
        turnKey: dom.turnKey,
        accent: dom.accent,
        createdAtMs,
        summary: firstLineSummary(dom.userMsg, i),
      };
    });
  };

  const sync = () => {
    if (typeof document.querySelectorAll !== 'function') return;
    if (!enabled) {
      if (panes.size > 0 || tipEl) destroyAll();
      return;
    }
    ensureStyle();
    if (!resizeObserver && typeof ResizeObserver === 'function') {
      resizeObserver = new ResizeObserver(schedulePosition);
    }

    const activeViews = new Set();
    const views = document.querySelectorAll('[data-testid="conversation-view"][data-cascade-id]');
    for (const view of views) {
      const convId = view.getAttribute('data-cascade-id') || '';
      if (!/^[0-9a-f-]{36}$/i.test(convId)) continue;
      const userMsgs = view.querySelectorAll('[data-testid="user-message"]');
      const turnList = serverTurns.get(convId) || null;
      if (!userMsgs.length && !(turnList && turnList.length)) continue;

      activeViews.add(view);
      const descriptors = buildDescriptors(userMsgs, turnList);
      let sigParts = `${convId}|${descriptors.length}|${userMsgs.length}|${themeAccent}`;
      for (const d of descriptors) {
        sigParts += `|${d.turnKey}:${d.accent}:${d.createdAtMs}:${d.userMsg ? 1 : 0}`;
      }

      let pane = panes.get(view);
      if (!pane) {
        const railEl = document.createElement('nav');
        railEl.className = 'agy-tl-rail';
        railEl.setAttribute('data-agy-timeline', 'true');
        railEl.setAttribute('aria-label', 'Conversation timeline');
        railEl.setAttribute('translate', 'no');
        const listEl = document.createElement('div');
        listEl.className = 'agy-tl-list';
        railEl.appendChild(listEl);
        railEl.addEventListener('mouseleave', () => {
          if (hoveredPane === pane) hideTip();
        });
        railEl.addEventListener('wheel', (e) => {
          if (railEl.scrollHeight <= railEl.clientHeight + 2) return;
          e.preventDefault();
          e.stopPropagation();
          railEl.scrollTop += e.deltaY;
        }, { passive: false });
        document.body.appendChild(railEl);
        pane = { convId, railEl, listEl, sig: '', items: [], io: null, activeIdx: descriptors.length - 1, visibleSet: new Set() };
        panes.set(view, pane);
        try { resizeObserver?.observe(view); } catch {}
      }

      positionRail(view, pane);
      if (pane.sig === sigParts) continue;

      pane.convId = convId;
      pane.sig = sigParts;
      pane.visibleSet.clear();
      try { pane.io?.disconnect(); } catch {}
      pane.io = null;
      if (hoveredPane === pane) hideTip();

      const frag = document.createDocumentFragment();
      const nextItems = [];
      for (const desc of descriptors) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'agy-tl-item';
        btn.setAttribute('data-tl-index', String(desc.index));
        btn.style.setProperty('--agy-tl-active-color', desc.accent || themeAccent);
        if (desc.accent) {
          btn.style.setProperty('--agy-tl-bar-color', desc.accent);
          btn.setAttribute('data-colored', 'true');
        }
        const bar = document.createElement('span');
        bar.className = 'agy-tl-bar';
        bar.setAttribute('aria-hidden', 'true');
        btn.appendChild(bar);

        const item = {
          index: desc.index,
          btn,
          userMsg: desc.userMsg,
          createdAtMs: desc.createdAtMs,
          summary: desc.summary,
        };
        btn.setAttribute('aria-label', item.summary);
        btn.addEventListener('mouseenter', () => showTip(pane, item));
        btn.addEventListener('focus', () => showTip(pane, item));
        btn.addEventListener('blur', () => {
          if (hoveredItem === item) hideTip();
        });
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          pane.activeIdx = item.index;
          updateActiveVisual(pane);
          navigateToItem(view, pane, item.index);
        });
        nextItems.push(item);
        frag.appendChild(btn);
      }

      pane.listEl.textContent = '';
      pane.listEl.appendChild(frag);
      pane.items = nextItems;
      if (pane.activeIdx >= nextItems.length) pane.activeIdx = nextItems.length - 1;
      pane.needsScrollSync = true;
      updateActiveVisual(pane);

      if (typeof IntersectionObserver === 'function') {
        const indexByEl = new Map();
        for (const it of nextItems) {
          if (it.userMsg) indexByEl.set(it.userMsg, it.index);
        }
        if (indexByEl.size > 0) {
          pane.io = new IntersectionObserver((entries) => {
            for (const entry of entries) {
              const idx = indexByEl.get(entry.target);
              if (idx === undefined) continue;
              if (entry.isIntersecting) pane.visibleSet.add(idx);
              else pane.visibleSet.delete(idx);
            }
            updateActiveVisual(pane);
          }, { threshold: 0.1 });
          for (const el of indexByEl.keys()) pane.io.observe(el);
        }
      }
    }

    for (const [view, pane] of [...panes.entries()]) {
      if (!activeViews.has(view) || !view.isConnected) destroyPane(view, pane);
    }
  };

  let syncTimer = 0;
  let lastSyncAt = 0;
  const SYNC_THROTTLE_MS = 150;

  const runScheduledSync = () => {
    rafId = 0;
    lastSyncAt = Date.now();
    sync();
  };

  const scheduleSync = () => {
    if (!enabled || rafId || syncTimer) return;
    const elapsed = Date.now() - lastSyncAt;
    const trigger = () => {
      if (!enabled) return;
      if (typeof requestAnimationFrame === 'function') {
        rafId = requestAnimationFrame(runScheduledSync);
      } else {
        runScheduledSync();
      }
    };
    if (elapsed >= SYNC_THROTTLE_MS || typeof setTimeout !== 'function') {
      trigger();
    } else {
      syncTimer = setTimeout(() => {
        syncTimer = 0;
        trigger();
      }, SYNC_THROTTLE_MS - elapsed);
    }
  };

  const RELEVANT_SELECTOR = '[data-testid="conversation-view"], [data-testid="user-message"]';
  const IGNORED_SELECTOR = '[data-agy-timeline], .agy-tl-tip, .agy-turn-color-btn, .agy-turn-color-pop, .agy-turn-pill-tip';
  const isRelevantNode = (node) => {
    if (!node || node.nodeType !== 1) return false;
    if (node.matches?.(IGNORED_SELECTOR)) return false;
    if (node.matches?.(RELEVANT_SELECTOR)) return true;
    return Boolean(node.querySelector?.(RELEVANT_SELECTOR));
  };

  if (typeof MutationObserver === 'function' && document.body) {
    observer = new MutationObserver((mutations) => {
      if (!enabled) return;
      for (const m of mutations) {
        if (m.target?.closest?.(IGNORED_SELECTOR)) continue;
        if (m.type === 'attributes' && m.attributeName === 'data-agy-turn-mark') {
          scheduleSync();
          return;
        }
        if (m.type === 'childList') {
          for (const n of m.addedNodes) {
            if (isRelevantNode(n)) {
              scheduleSync();
              return;
            }
          }
          for (const n of m.removedNodes) {
            if (isRelevantNode(n)) {
              scheduleSync();
              return;
            }
          }
        }
      }
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-agy-turn-mark'],
    });
  }

  const onWindowResize = () => schedulePosition();
  window.addEventListener?.('resize', onWindowResize, { passive: true });

  const applyServerTimeline = (convId, turns, nextEnabled, accentHex) => {
    if (typeof nextEnabled === 'boolean') enabled = nextEnabled;
    if (typeof accentHex === 'string' && accentHex) themeAccent = accentHex;
    if (typeof convId === 'string' && convId && Array.isArray(turns)) {
      serverTurns.set(convId, turns);
    }
    sync();
    return true;
  };

  const dispose = () => {
    if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId);
    if (posRafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(posRafId);
    if (syncTimer && typeof clearTimeout === 'function') clearTimeout(syncTimer);
    rafId = 0;
    posRafId = 0;
    syncTimer = 0;
    observer?.disconnect();
    observer = null;
    resizeObserver?.disconnect();
    resizeObserver = null;
    window.removeEventListener?.('resize', onWindowResize);
    destroyAll();
    styleEl?.remove();
    styleEl = null;
  };

  return { sync, applyServerTimeline, dispose };
}

const BUBBLE_COLOR_PRESETS = Object.freeze([
  { id: 'blue', hex: '#3b82f6', label: '主线 / 提问' },
  { id: 'green', hex: '#22c55e', label: '已解决 / 确认' },
  { id: 'amber', hex: '#f59e0b', label: '待确认 / 待办' },
  { id: 'rose', hex: '#ef4444', label: '重点 / 排查' },
  { id: 'violet', hex: '#a855f7', label: '分支 / 思路' },
  { id: 'teal', hex: '#14b8a6', label: '参考 / 补充' },
]);

const VALID_COLOR_IDS = new Set(BUBBLE_COLOR_PRESETS.map(p => p.id));

const BUBBLE_COLOR_CSS = `
[data-agy-turn-color] [data-testid="user-message-bubble"] {
  background-color: color-mix(in srgb, var(--agy-turn-accent) 13%, transparent) !important;
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--agy-turn-accent) 34%, transparent);
  transition: background-color 0.18s ease, box-shadow 0.18s ease;
}
[data-agy-turn-color] > [data-testid="agent-response"]:not([data-agy-no-rail]) {
  border-left: 2.5px solid color-mix(in srgb, var(--agy-turn-accent) 55%, transparent);
  padding-left: 10px;
  border-radius: 2px;
  transition: border-color 0.18s ease;
}
.agy-turn-color-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  cursor: pointer;
}
.agy-turn-color-dot {
  display: block;
  width: 12px;
  height: 12px;
  transition: transform 0.12s ease;
}
.agy-turn-color-dot circle {
  fill: transparent;
  stroke: currentColor;
  stroke-width: 1.4;
  transition: fill 0.15s ease, stroke 0.15s ease;
}
.agy-turn-color-btn[data-colored="true"] .agy-turn-color-dot circle {
  fill: var(--agy-btn-accent);
  stroke: color-mix(in srgb, var(--agy-btn-accent) 72%, #000);
}
.agy-turn-pill-tip {
  position: fixed;
  z-index: 2147483647;
  pointer-events: none;
  padding: 5px 11px;
  border-radius: 999px;
  background: var(--agy-panel-bg, var(--card, #ffffff));
  color: var(--agy-panel-fg, var(--secondary-foreground, var(--foreground, #374151)));
  border: 1px solid color-mix(in srgb, currentColor 10%, transparent);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.12);
  backdrop-filter: var(--agy-panel-blur, none);
  -webkit-backdrop-filter: var(--agy-panel-blur, none);
  font-size: 12px;
  font-weight: 500;
  line-height: 1.25;
  white-space: nowrap;
}
.agy-turn-color-pop {
  position: fixed;
  z-index: 2147483647;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 8px;
  border-radius: 10px;
  background: var(--agy-panel-bg, var(--popover, var(--card, var(--vscode-editorWidget-background, rgba(28, 28, 32, 0.94)))));
  color: var(--agy-panel-fg, var(--popover-foreground, var(--foreground, var(--vscode-editorWidget-foreground, #e5e7eb))));
  border: 1px solid var(--border, color-mix(in srgb, currentColor 14%, transparent));
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.14);
  backdrop-filter: var(--agy-panel-blur, blur(10px));
  -webkit-backdrop-filter: var(--agy-panel-blur, blur(10px));
}
.agy-turn-swatch {
  width: 16px;
  height: 16px;
  border-radius: 999px;
  border: 1.5px solid color-mix(in srgb, currentColor 18%, transparent);
  padding: 0;
  cursor: pointer;
  transition: transform 0.12s ease, box-shadow 0.12s ease;
}
.agy-turn-swatch:hover {
  transform: scale(1.18);
}
.agy-turn-swatch[data-active="true"] {
  box-shadow: 0 0 0 2px currentColor;
}
.agy-turn-clear {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  margin-left: 2px;
  padding: 0;
  border: none;
  border-radius: 999px;
  background: color-mix(in srgb, currentColor 10%, transparent);
  color: inherit;
  font-size: 11px;
  line-height: 1;
  cursor: pointer;
  opacity: 0.78;
}
.agy-turn-clear:hover {
  opacity: 1;
}
`;

function createBubbleColorRuntime(presets, cssText) {
  const presetMap = new Map(presets.map(p => [p.id, p]));
  const store = new Map(); // convId -> Map(turnKey -> colorId)
  const pending = [];
  let defaultColor = 'none';
  let rev = 0;
  let activePop = null; // { popEl, btnEl, convId, turnKey }
  let activeTip = null; // { tipEl, anchorEl }
  let styleEl = null;
  let observer = null;
  let railResizeObserver = null;
  const observedResponses = new Set();
  let rafId = 0;

  const getVisibleTableLeft = (table, boundary) => {
    const tr = table.getBoundingClientRect?.();
    if (!tr || tr.width <= 0 || tr.height <= 0) return Infinity;
    let visibleLeft = tr.left;
    for (let el = table.parentElement; el && el !== boundary; el = el.parentElement) {
      const ox = typeof getComputedStyle === 'function' ? getComputedStyle(el)?.overflowX : '';
      if (ox === 'auto' || ox === 'scroll' || ox === 'hidden' || ox === 'clip') {
        const er = el.getBoundingClientRect?.();
        if (er && er.width > 0) visibleLeft = Math.max(visibleLeft, er.left);
      }
    }
    return visibleLeft;
  };

  const hasBreakoutTable = (responseEl) => {
    const tables = responseEl.querySelectorAll?.('table');
    if (!tables || tables.length === 0) return false;
    const rr = responseEl.getBoundingClientRect?.();
    if (!rr || rr.width <= 0) return false;
    const threshold = rr.left - 1;
    for (const table of tables) {
      if (getVisibleTableLeft(table, responseEl) < threshold) return true;
    }
    return false;
  };

  const getDirectAgentResponses = (turnWrap) => {
    const out = [];
    for (const child of turnWrap.children || []) {
      if (child?.getAttribute?.('data-testid') === 'agent-response') out.push(child);
    }
    return out;
  };

  const syncObservedResponses = (nextObserved) => {
    if (typeof ResizeObserver !== 'function') {
      observedResponses.clear();
      for (const el of nextObserved) observedResponses.add(el);
      return;
    }
    if (nextObserved.size > 0 && !railResizeObserver) {
      railResizeObserver = new ResizeObserver(() => scheduleSync());
    }
    for (const el of observedResponses) {
      if (!nextObserved.has(el)) {
        railResizeObserver?.unobserve(el);
        observedResponses.delete(el);
      }
    }
    for (const el of nextObserved) {
      if (!observedResponses.has(el)) {
        railResizeObserver?.observe(el);
        observedResponses.add(el);
      }
    }
    if (observedResponses.size === 0 && railResizeObserver) {
      railResizeObserver.disconnect();
      railResizeObserver = null;
    }
  };

  const ensureStyle = () => {
    if (styleEl && styleEl.isConnected) return;
    styleEl = document.getElementById('agy-bubble-color-style') || document.createElement('style');
    styleEl.id = 'agy-bubble-color-style';
    styleEl.textContent = cssText;
    (document.head || document.documentElement).appendChild(styleEl);
  };

  const getConvMap = (convId) => {
    let m = store.get(convId);
    if (!m) { m = new Map(); store.set(convId, m); }
    return m;
  };

  const readTurnKey = (turnWrap, fallbackIdx) => {
    try {
      const fk = Object.keys(turnWrap).find(k => k.startsWith('__reactFiber$'));
      for (let f = fk ? turnWrap[fk] : null, d = 0; f && d < 6; f = f.return, d++) {
        if (f.key !== null && f.key !== undefined && String(f.key) !== '') {
          return String(f.key);
        }
      }
    } catch {}
    return `idx:${fallbackIdx}`;
  };

  const hideTip = () => {
    if (!activeTip) return;
    activeTip.tipEl?.remove();
    activeTip = null;
  };

  const showTip = (anchorEl, text) => {
    hideTip();
    if (!text || activePop?.btnEl === anchorEl) return;
    const tipEl = document.createElement('div');
    tipEl.className = 'agy-turn-pill-tip';
    tipEl.textContent = text;
    document.body.appendChild(tipEl);
    const rect = anchorEl.getBoundingClientRect();
    const tipRect = tipEl.getBoundingClientRect();
    const top = rect.top - tipRect.height - 8 >= 8 ? rect.top - tipRect.height - 8 : rect.bottom + 8;
    const left = Math.min(Math.max(8, rect.right - tipRect.width), Math.max(8, innerWidth - tipRect.width - 8));
    tipEl.style.top = `${Math.round(top)}px`;
    tipEl.style.left = `${Math.round(left)}px`;
    activeTip = { tipEl, anchorEl };
  };

  const closePopover = () => {
    hideTip();
    if (!activePop) return;
    activePop.btnEl?.removeAttribute('data-open');
    activePop.popEl?.remove();
    activePop = null;
  };

  const setTurnColor = (convId, turnKey, colorId) => {
    const convMap = getConvMap(convId);
    if (!colorId) convMap.delete(turnKey);
    else convMap.set(turnKey, colorId);
    rev++;
    pending.push({ rev, convId, turnKey, colorId: colorId || '' });
    sync();
  };

  const openPopover = (btnEl, convId, turnKey) => {
    if (activePop?.btnEl === btnEl) { closePopover(); return; }
    closePopover();
    const current = getConvMap(convId).get(turnKey) || '';
    const popEl = document.createElement('div');
    popEl.className = 'agy-turn-color-pop';
    popEl.setAttribute('data-agy-bubble-popover', 'true');
    for (const preset of presets) {
      const sw = document.createElement('button');
      sw.type = 'button';
      sw.className = 'agy-turn-swatch';
      sw.title = preset.label;
      sw.style.backgroundColor = preset.hex;
      if (current === preset.id) sw.setAttribute('data-active', 'true');
      sw.addEventListener('click', (e) => {
        e.stopPropagation();
        setTurnColor(convId, turnKey, current === preset.id ? '' : preset.id);
        closePopover();
      });
      popEl.appendChild(sw);
    }
    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'agy-turn-clear';
    clearBtn.title = '清除颜色';
    clearBtn.textContent = '×';
    clearBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setTurnColor(convId, turnKey, '');
      closePopover();
    });
    popEl.appendChild(clearBtn);
    document.body.appendChild(popEl);
    const rect = btnEl.getBoundingClientRect();
    const popRect = popEl.getBoundingClientRect();
    const top = rect.top - popRect.height - 6 >= 8 ? rect.top - popRect.height - 6 : rect.bottom + 6;
    const left = Math.min(Math.max(8, rect.right - popRect.width), Math.max(8, innerWidth - popRect.width - 8));
    popEl.style.top = `${Math.round(top)}px`;
    popEl.style.left = `${Math.round(left)}px`;
    btnEl.setAttribute('data-open', 'true');
    activePop = { popEl, btnEl, convId, turnKey };
  };

  const onDocClick = (e) => {
    if (!activePop) return;
    if (activePop.popEl.contains(e.target) || activePop.btnEl.contains(e.target)) return;
    closePopover();
  };
  const onDocKey = (e) => {
    if (e.key === 'Escape') closePopover();
  };
  const onResize = () => {
    if (observedResponses.size > 0 || document.querySelector?.('[data-agy-turn-color] > [data-testid="agent-response"] table')) {
      scheduleSync();
    }
  };
  document.addEventListener?.('click', onDocClick, true);
  document.addEventListener?.('keydown', onDocKey, true);
  globalThis.addEventListener?.('resize', onResize, { passive: true });

  const sync = () => {
    if (typeof document.querySelectorAll !== 'function') return;
    ensureStyle();
    const nextObserved = new Set();
    const views = document.querySelectorAll('[data-testid="conversation-view"][data-cascade-id]');
    for (const view of views) {
      const convId = view.getAttribute('data-cascade-id') || '';
      if (!/^[0-9a-f-]{36}$/i.test(convId)) continue;
      const convMap = getConvMap(convId);
      const userMsgs = view.querySelectorAll('[data-testid="user-message"]');
      let idx = 0;
      for (const userMsg of userMsgs) {
        const turnWrap = userMsg.parentElement;
        if (!turnWrap) { idx++; continue; }
        const turnKey = readTurnKey(turnWrap, idx++);
        const overrideId = convMap.get(turnKey) || '';
        const overridePreset = overrideId ? presetMap.get(overrideId) : null;
        const effectiveId = overrideId || (defaultColor !== 'none' ? defaultColor : '');
        const preset = effectiveId ? presetMap.get(effectiveId) : null;
        if (overridePreset) {
          if (turnWrap.getAttribute('data-agy-turn-mark') !== overridePreset.hex) {
            turnWrap.setAttribute('data-agy-turn-mark', overridePreset.hex);
          }
        } else if (turnWrap.hasAttribute('data-agy-turn-mark')) {
          turnWrap.removeAttribute('data-agy-turn-mark');
        }
        if (preset) {
          if (turnWrap.getAttribute('data-agy-turn-color') !== preset.id) {
            turnWrap.setAttribute('data-agy-turn-color', preset.id);
          }
          if (turnWrap.style.getPropertyValue('--agy-turn-accent') !== preset.hex) {
            turnWrap.style.setProperty('--agy-turn-accent', preset.hex);
          }
        } else {
          if (turnWrap.hasAttribute('data-agy-turn-color')) turnWrap.removeAttribute('data-agy-turn-color');
          if (turnWrap.style.getPropertyValue('--agy-turn-accent')) turnWrap.style.removeProperty('--agy-turn-accent');
        }
        for (const responseEl of getDirectAgentResponses(turnWrap)) {
          if (preset) {
            const tables = responseEl.querySelectorAll?.('table');
            if (tables && tables.length > 0) nextObserved.add(responseEl);
            if (hasBreakoutTable(responseEl)) {
              if (responseEl.getAttribute('data-agy-no-rail') !== 'true') {
                responseEl.setAttribute('data-agy-no-rail', 'true');
              }
            } else if (responseEl.hasAttribute?.('data-agy-no-rail')) {
              responseEl.removeAttribute('data-agy-no-rail');
            }
          } else if (responseEl.hasAttribute?.('data-agy-no-rail')) {
            responseEl.removeAttribute('data-agy-no-rail');
          }
        }
        const actions = userMsg.querySelector('[data-testid="user-message-actions"]');
        const actionGroup = actions?.querySelector('div') || actions;
        if (actionGroup) {
          let btn = actionGroup.querySelector('.agy-turn-color-btn');
          if (!btn) {
            btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'agy-turn-color-btn text-muted-foreground hover:text-secondary-foreground transition-opacity pointer-events-auto p-1 cursor-pointer';
            btn.setAttribute('aria-label', '标记颜色');
            const svgNs = ['http:', '', 'www.w3.org', '2000', 'svg'].join('/');
            const dot = document.createElementNS(svgNs, 'svg');
            dot.setAttribute('viewBox', '0 0 12 12');
            dot.setAttribute('width', '12');
            dot.setAttribute('height', '12');
            dot.setAttribute('class', 'agy-turn-color-dot');
            dot.setAttribute('aria-hidden', 'true');
            const circle = document.createElementNS(svgNs, 'circle');
            circle.setAttribute('cx', '6');
            circle.setAttribute('cy', '6');
            circle.setAttribute('r', '4.2');
            dot.appendChild(circle);
            btn.appendChild(dot);
            btn.addEventListener('mouseenter', () => showTip(btn, '标记颜色'));
            btn.addEventListener('mouseleave', hideTip);
            btn.addEventListener('focus', () => showTip(btn, '标记颜色'));
            btn.addEventListener('blur', hideTip);
            btn.addEventListener('click', (e) => {
              e.stopPropagation();
              hideTip();
              openPopover(btn, btn._agyConvId, btn._agyTurnKey);
            });
            actionGroup.appendChild(btn);
          }
          btn._agyConvId = convId;
          btn._agyTurnKey = turnKey;
          const btnPreset = overrideId ? presetMap.get(overrideId) : null;
          if (btnPreset) {
            btn.setAttribute('data-colored', 'true');
            btn.style.setProperty('--agy-btn-accent', btnPreset.hex);
          } else {
            btn.removeAttribute('data-colored');
            btn.style.removeProperty('--agy-btn-accent');
          }
        }
      }
    }
    syncObservedResponses(nextObserved);
  };

  let syncTimer = 0;
  let lastSyncAt = 0;
  const SYNC_THROTTLE_MS = 150;

  const runScheduledSync = () => {
    rafId = 0;
    lastSyncAt = Date.now();
    sync();
  };

  const scheduleSync = () => {
    if (rafId || syncTimer) return;
    const elapsed = Date.now() - lastSyncAt;
    const trigger = () => {
      if (typeof requestAnimationFrame === 'function') {
        rafId = requestAnimationFrame(runScheduledSync);
      } else {
        runScheduledSync();
      }
    };
    if (elapsed >= SYNC_THROTTLE_MS || typeof setTimeout !== 'function') {
      trigger();
    } else {
      syncTimer = setTimeout(() => {
        syncTimer = 0;
        trigger();
      }, SYNC_THROTTLE_MS - elapsed);
    }
  };

  const RELEVANT_SELECTOR = '[data-testid="conversation-view"], [data-testid="user-message"], [data-testid="user-message-actions"]';
  const SELF_SELECTOR = '.agy-turn-color-btn, .agy-turn-color-pop, .agy-turn-pill-tip';
  const isRelevantNode = (node) => {
    if (!node || node.nodeType !== 1) return false;
    if (node.matches?.(SELF_SELECTOR)) return false;
    if (node.matches?.(RELEVANT_SELECTOR)) return true;
    return Boolean(node.querySelector?.(RELEVANT_SELECTOR));
  };
  const hasRelevantMutation = (mutations) => {
    for (const m of mutations) {
      if (m.type !== 'childList') continue;
      if (m.target?.closest?.(SELF_SELECTOR)) continue;
      if (m.target?.closest?.('[data-testid="user-message"]')) {
        for (const n of m.addedNodes) {
          if (n?.nodeType === 1 && !n.matches?.(SELF_SELECTOR)) return true;
        }
        for (const n of m.removedNodes) {
          if (n?.nodeType === 1 && !n.matches?.(SELF_SELECTOR)) return true;
        }
        continue;
      }
      if (m.target?.closest?.('[data-agy-turn-color]')) {
        if (m.target.closest?.('table')) return true;
        for (const n of m.addedNodes) {
          if (n?.nodeType === 1 && (n.tagName === 'TABLE' || n.querySelector?.('table'))) return true;
        }
        for (const n of m.removedNodes) {
          if (n?.nodeType === 1 && (n.tagName === 'TABLE' || n.querySelector?.('table'))) return true;
        }
      }
      for (const n of m.addedNodes) {
        if (isRelevantNode(n)) return true;
      }
      for (const n of m.removedNodes) {
        if (isRelevantNode(n)) return true;
      }
    }
    return false;
  };

  if (document.body) {
    observer = new MutationObserver((mutations) => {
      if (hasRelevantMutation(mutations)) scheduleSync();
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  return {
    sync,
    applyServerColors(convId, colorObj, nextDefaultColor = 'none') {
      defaultColor = presetMap.has(nextDefaultColor) ? nextDefaultColor : 'none';
      if (convId && colorObj && typeof colorObj === 'object') {
        const convMap = getConvMap(convId);
        const pendingKeys = new Set(pending.filter(p => p.convId === convId).map(p => p.turnKey));
        for (const k of [...convMap.keys()]) {
          if (!pendingKeys.has(k) && !(k in colorObj)) convMap.delete(k);
        }
        for (const [k, v] of Object.entries(colorObj)) {
          if (!pendingKeys.has(k) && presetMap.has(v)) convMap.set(k, v);
        }
      }
      sync();
    },
    readPendingPatches() {
      if (pending.length === 0) return null;
      return { rev, patches: pending.map(({ convId, turnKey, colorId }) => ({ convId, turnKey, colorId })) };
    },
    ackPendingPatches(ackedRev) {
      while (pending.length > 0 && pending[0].rev <= ackedRev) pending.shift();
    },
    dispose() {
      hideTip();
      closePopover();
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      if (syncTimer) { clearTimeout(syncTimer); syncTimer = 0; }
      observer?.disconnect();
      observer = null;
      railResizeObserver?.disconnect();
      railResizeObserver = null;
      observedResponses.clear();
      document.removeEventListener?.('click', onDocClick, true);
      document.removeEventListener?.('keydown', onDocKey, true);
      globalThis.removeEventListener?.('resize', onResize);
      for (const btn of document.querySelectorAll?.('.agy-turn-color-btn') || []) btn.remove();
      for (const el of document.querySelectorAll?.('[data-agy-turn-color], [data-agy-turn-mark]') || []) {
        el.removeAttribute('data-agy-turn-color');
        el.removeAttribute('data-agy-turn-mark');
        el.style.removeProperty('--agy-turn-accent');
      }
      for (const el of document.querySelectorAll?.('[data-agy-no-rail]') || []) {
        el.removeAttribute('data-agy-no-rail');
      }
      styleEl?.remove();
      styleEl = null;
    },
  };
}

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
    if (st.timeline) {
      try { st.timeline.dispose(); } catch (_) {}
      st.timeline = null;
    }
    if (st.bubbleColors) {
      try { st.bubbleColors.dispose(); } catch (_) {}
      st.bubbleColors = null;
    }
  }

  function mount(cfg) {
    destroy();
    var opts = cfg && typeof cfg === 'object' ? cfg : {};
    var doc = opts.document || (typeof document !== 'undefined' ? document : null);
    var timeline = createTimelineRuntime(TIMELINE_CSS);
    var bubbleColors = createBubbleColorRuntime(BUBBLE_COLOR_PRESETS, BUBBLE_COLOR_CSS);
    var state = {
      destroyed: false,
      doc: doc,
      enabled: opts.enabled !== false,
      enableBubbleColors: opts.bubbleColors !== false,
      timeline: timeline,
      bubbleColors: bubbleColors,
      cleanups: []
    };
    activeState = state;

    if (typeof opts.defaultColor === 'string' && typeof bubbleColors.setDefaultColor === 'function') {
      try { bubbleColors.setDefaultColor(opts.defaultColor); } catch (_) {}
    }
    if (opts.serverColors && typeof bubbleColors.applyServerColors === 'function') {
      try { bubbleColors.applyServerColors(opts.serverColors, opts.defaultColor); } catch (_) {}
    }
    if (opts.conversationId || typeof opts.enabled === 'boolean' || typeof opts.themeAccent === 'string') {
      try {
        timeline.applyServerTimeline(
          opts.conversationId || '',
          Array.isArray(opts.turns) ? opts.turns : null,
          state.enabled,
          opts.themeAccent || ''
        );
      } catch (_) {}
    }
    if (state.enableBubbleColors && (!doc || !doc.hidden)) {
      try { bubbleColors.sync(); } catch (_) {}
    }

    if (doc && typeof doc.addEventListener === 'function') {
      var onVisibility = function () {
        if (state.destroyed || doc.hidden) return;
        try { if (state.enabled) timeline.sync(); } catch (_) {}
        try { if (state.enableBubbleColors) bubbleColors.sync(); } catch (_) {}
      };
      doc.addEventListener('visibilitychange', onVisibility);
      state.cleanups.push(function () { doc.removeEventListener('visibilitychange', onVisibility); });
    }

    return {
      timeline: timeline,
      bubbleColors: bubbleColors,
      sync: function () {
        if (state.destroyed || (doc && doc.hidden)) return;
        if (state.enabled) timeline.sync();
        if (state.enableBubbleColors) bubbleColors.sync();
      },
      applyServerTimeline: function (convId, turns, nextEnabled, accentHex) {
        if (state.destroyed) return false;
        if (typeof nextEnabled === 'boolean') state.enabled = nextEnabled;
        return timeline.applyServerTimeline(convId, turns, nextEnabled, accentHex);
      },
      applyServerColors: function (colorsMap, nextDefault) {
        if (state.destroyed) return false;
        if (typeof bubbleColors.applyServerColors === 'function') {
          return bubbleColors.applyServerColors(colorsMap, nextDefault);
        }
        return false;
      },
      readPendingPatches: function () {
        if (state.destroyed || typeof bubbleColors.readPendingPatches !== 'function') return null;
        return bubbleColors.readPendingPatches();
      },
      ackPendingPatches: function (rev) {
        if (state.destroyed || typeof bubbleColors.ackPendingPatches !== 'function') return;
        bubbleColors.ackPendingPatches(rev);
      },
      destroy: destroy
    };
  }

  return {
    TIMELINE_CSS: TIMELINE_CSS,
    BUBBLE_COLOR_PRESETS: BUBBLE_COLOR_PRESETS,
    BUBBLE_COLOR_CSS: BUBBLE_COLOR_CSS,
    createTimelineRuntime: createTimelineRuntime,
    createBubbleColorRuntime: createBubbleColorRuntime,
    mount: mount,
    destroy: destroy,
    getState: function () { return activeState ? { mounted: !activeState.destroyed, enabled: activeState.enabled } : null; }
  };
});
