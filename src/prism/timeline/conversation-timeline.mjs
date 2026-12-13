export const DEFAULT_ADAPTER_SELECTORS = {
  antigravity: {
    conversation: '[data-testid="conversation-view"], [data-cascade-id], .agy-conversation',
    scrollViewport: '[data-testid="autoscroll-viewport"], [data-ag-autoscroll="true"], .agy-scroll-viewport',
    userBubble: '[data-testid="user-message-bubble"], .agy-user-bubble',
    assistantBubble: '[data-testid="assistant-message-bubble"], [data-testid="agent-response"]',
  },
  dsh: {
    conversation: '[data-slot="conversation.view"], [data-conversation-scroll]',
    scrollViewport: '[data-slot="conversation.chat.flow"], [data-conversation-scroll]',
    userBubble: '[data-chat-flow-kind="user"] > div, [data-chat-flow-kind="user"] [data-message-bubble]',
    assistantBubble: '[data-chat-group-part="response"]',
  },
};

export function resolveAdapterSelectors(adapter = 'antigravity', overrides = {}) {
  const key = String(adapter || 'antigravity').toLowerCase();
  const base = DEFAULT_ADAPTER_SELECTORS[key] || DEFAULT_ADAPTER_SELECTORS.antigravity;
  return { ...base, ...(overrides && typeof overrides === 'object' ? overrides : {}) };
}

export function syncBubbleColors(doc, {
  bubbleThemeColor = '',
  perMessageBubbleColors = {},
  selectors = DEFAULT_ADAPTER_SELECTORS.antigravity,
} = {}) {
  if (!doc) return { updatedCount: 0 };

  if (doc.documentElement?.style) {
    if (bubbleThemeColor) {
      doc.documentElement.style.setProperty('--ds-bubble-bg', String(bubbleThemeColor));
      doc.documentElement.style.setProperty('--ds-bubble-accent', String(bubbleThemeColor));
      doc.documentElement.style.setProperty('--ds-bubble-theme-color', String(bubbleThemeColor));
    } else {
      doc.documentElement.style.removeProperty('--ds-bubble-bg');
      doc.documentElement.style.removeProperty('--ds-bubble-accent');
      doc.documentElement.style.removeProperty('--ds-bubble-theme-color');
    }
  }

  const combined = [selectors.userBubble, selectors.assistantBubble].filter(Boolean).join(', ');
  const bubbles = combined ? (doc.querySelectorAll?.(combined) || []) : [];
  const colorMap = perMessageBubbleColors && typeof perMessageBubbleColors === 'object'
    ? perMessageBubbleColors
    : {};

  let updatedCount = 0;
  bubbles.forEach((el, idx) => {
    const msgId = el.getAttribute?.('data-message-id') || el.getAttribute?.('data-turn-id') || String(idx);
    const customColor = colorMap[msgId] || colorMap[String(idx)] || '';
    if (customColor) {
      el.style?.setProperty?.('--ds-bubble-bg', String(customColor));
      el.style?.setProperty?.('--ds-bubble-accent', String(customColor));
      el.style?.setProperty?.('--ds-msg-bubble-color', String(customColor));
      el.setAttribute?.('data-ds-msg-color', String(customColor));
      updatedCount += 1;
    } else {
      el.style?.removeProperty?.('--ds-bubble-bg');
      el.style?.removeProperty?.('--ds-bubble-accent');
      el.style?.removeProperty?.('--ds-msg-bubble-color');
      el.removeAttribute?.('data-ds-msg-color');
    }
  });

  return { updatedCount, totalBubbles: bubbles.length };
}

export function createConversationTimeline(options = {}) {
  const doc = options.document || (typeof document !== 'undefined' ? document : null);
  let adapter = options.adapter || 'antigravity';
  let selectors = resolveAdapterSelectors(adapter, options.selectors);
  let bubbleThemeColor = options.bubbleThemeColor || '';
  let perMessageBubbleColors = { ...(options.perMessageBubbleColors || {}) };
  let activeIndex = 0;
  let destroyed = false;

  function ensureTrack() {
    if (!doc?.body) return null;
    let track = doc.getElementById('ds-conversation-timeline');
    if (!track) {
      track = doc.createElement('nav');
      track.setAttribute('id', 'ds-conversation-timeline');
      track.setAttribute('class', 'ds-conversation-timeline');
      track.setAttribute('aria-label', '对话时间轴');
      doc.body.appendChild(track);
    }
    return track;
  }

  function collectTurns() {
    if (!doc?.querySelectorAll) return [];
    const combinedSelector = [selectors.userBubble, selectors.assistantBubble].filter(Boolean).join(', ');
    if (!combinedSelector) return [];
    // Single combined DOM query preserves true document order across user & assistant turns
    const nodes = doc.querySelectorAll(combinedSelector) || [];
    const seen = new Set();
    const turns = [];
    for (const el of nodes) {
      if (seen.has(el)) continue;
      seen.add(el);
      const isUser = typeof el.matches === 'function' ? el.matches(selectors.userBubble) : false;
      const role = isUser ? 'user' : 'assistant';
      const index = turns.length;
      const id = el.getAttribute?.('data-message-id') || `turn-${index}`;
      const snippet = String(el.textContent || '').trim().slice(0, 64);
      turns.push({ index, id, role, snippet, el });
    }
    return turns;
  }

  function sync() {
    if (destroyed || !doc) return { turns: [] };
    syncBubbleColors(doc, { bubbleThemeColor, perMessageBubbleColors, selectors });
    const track = ensureTrack();
    if (!track) return { turns: [] };

    const turns = collectTurns();
    track.innerHTML = '';
    turns.forEach((turn, idx) => {
      const dot = doc.createElement('button');
      dot.setAttribute('type', 'button');
      dot.setAttribute('class', `ds-tl-node ds-tl-${turn.role}${idx === activeIndex ? ' is-active' : ''}`);
      dot.setAttribute('data-turn-index', String(idx));
      dot.setAttribute('data-role', turn.role);
      dot.setAttribute('data-message-id', turn.id);
      dot.setAttribute('title', turn.snippet || `${turn.role} #${idx + 1}`);
      dot.addEventListener?.('click', () => {
        activeIndex = idx;
        turn.el.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
        sync();
      });
      track.appendChild(dot);
    });

    return { turns };
  }

  const instance = {
    sync,
    setAdapter(nextAdapter, nextOverrides) {
      adapter = nextAdapter;
      selectors = resolveAdapterSelectors(adapter, nextOverrides);
      return sync();
    },
    setColors({ bubbleThemeColor: nextTheme, perMessageBubbleColors: nextMap } = {}) {
      if (nextTheme !== undefined) bubbleThemeColor = nextTheme;
      if (nextMap !== undefined) perMessageBubbleColors = { ...nextMap };
      return sync();
    },
    setMessageColor(messageId, color) {
      if (!messageId) return;
      if (color) perMessageBubbleColors[String(messageId)] = String(color);
      else delete perMessageBubbleColors[String(messageId)];
      return sync();
    },
    jumpTo(index) {
      const turns = collectTurns();
      const target = turns[index];
      if (!target) return false;
      activeIndex = index;
      target.el.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
      sync();
      return true;
    },
    destroy() {
      destroyed = true;
      const track = doc?.getElementById?.('ds-conversation-timeline');
      if (track) track.remove();
      if (globalThis.__dsConversationTimeline === instance) delete globalThis.__dsConversationTimeline;
    },
  };

  globalThis.__dsConversationTimeline = instance;
  return instance;
}
