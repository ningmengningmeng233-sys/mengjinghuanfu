// DreamSkin Prism — Universal Polymorphic Input Pet Engine
// Architecture inspired by Lumidarin/agy-capsule (MIT) with 100% original DreamSkin compliant vector sprite.
// Strict compliance: 100% original vector mascot, zero external URLs, zero host storage access.
(function (root, factory) {
  const api = factory(root);
  if (root && typeof root === 'object') {
    root.__dreamSkinInputPet = api;
    try {
      if (root.window && root.window !== root) root.window.__dreamSkinInputPet = api;
    } catch (_) {}
  }
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this, function (G) {
  'use strict';

  const PET_STATES = Object.freeze(['idle', 'queued', 'running', 'completed', 'failed']);
  const PET_IMAGE_MAX_BYTES = 2 * 1024 * 1024;
  const ALLOWED_IMAGE_MIME_RE = /^data:image\/(png|jpeg|jpg|webp|gif|apng);base64,([A-Za-z0-9+/=]+)$/i;

  const LABELS = Object.freeze({
    'zh-CN': { idle: '空闲待机', queued: '排队等待', running: '思考执行中', completed: '已完成', failed: '执行受阻' },
    'zh-TW': { idle: '閒置待機', queued: '排隊等待', running: '思考執行中', completed: '已完成', failed: '執行受阻' },
    en: { idle: 'Idle', queued: 'Queued', running: 'Working', completed: 'Completed', failed: 'Interrupted / Failed' },
  });

  function sanitizeInputPetSize(rawSize) {
    const n = Number(rawSize);
    if (!Number.isFinite(n)) return 64;
    return Math.max(40, Math.min(112, Math.round(n)));
  }

  function normalizePetState(rawState, opts = {}) {
    if (opts.hasActiveStep || opts.streaming) return 'running';
    const s = String(rawState || '').trim().toLowerCase();
    if (s === 'running' || s === 'streaming' || s === 'working') return 'running';
    if (s === 'queued' || s === 'thinking' || s === 'waiting' || s === 'pending') return 'queued';
    if (s === 'completed' || s === 'done' || s === 'success') return 'completed';
    if (s === 'failed' || s === 'error' || s === 'interrupted' || s === 'cancelled') return 'failed';
    return 'idle';
  }

  function validatePetImageDataUrl(dataUrl) {
    if (typeof dataUrl !== 'string') return { ok: false, error: 'invalid-type' };
    const trimmed = dataUrl.trim();
    if (!trimmed) return { ok: false, error: 'empty' };
    if (/^https?:\/\//i.test(trimmed)) return { ok: false, error: 'external-url-forbidden' };
    const m = ALLOWED_IMAGE_MIME_RE.exec(trimmed);
    if (!m) return { ok: false, error: 'unsupported-mime' };
    const approxBytes = Math.floor((m[2].length * 3) / 4);
    if (approxBytes > PET_IMAGE_MAX_BYTES) return { ok: false, error: 'exceeds-2mb-limit' };
    return { ok: true, mime: `image/${m[1].toLowerCase()}`, approxBytes };
  }

  function sanitizePetImagesMap(rawImages) {
    const clean = {};
    if (!rawImages || typeof rawImages !== 'object') return clean;
    for (const st of PET_STATES) {
      const val = rawImages[st];
      if (typeof val === 'string' && validatePetImageDataUrl(val).ok) {
        clean[st] = val.trim();
      }
    }
    if (typeof rawImages.interrupted === 'string' && !clean.failed && validatePetImageDataUrl(rawImages.interrupted).ok) {
      clean.failed = rawImages.interrupted.trim();
    }
    return clean;
  }

  // Original compliant DreamSkin Prism geometric crystal-fox vector sprite (zero third-party pixel assets)
  const COMPLIANT_SPRITE_SVG =
    '<svg viewBox="0 0 64 48" shape-rendering="crispEdges" aria-hidden="true">' +
    '<g class="zz" fill="#669DF6"><rect x="40" y="3" width="6" height="2"/><rect x="43" y="5" width="2" height="2"/><rect x="40" y="7" width="6" height="2"/></g>' +
    '<g class="heart" fill="#F472B6"><rect x="24" y="2" width="4" height="3"/><rect x="30" y="2" width="4" height="3"/><rect x="24" y="5" width="10" height="3"/><rect x="27" y="8" width="4" height="2"/></g>' +
    '<g class="spark" fill="#FBBF24"><rect x="8" y="14" width="4" height="2"/><rect x="9" y="13" width="2" height="4"/><rect x="50" y="10" width="4" height="2"/><rect x="51" y="9" width="2" height="4"/></g>' +
    '<g class="head">' +
    // Ears & crystal crest
    '<polygon points="18,16 22,5 28,14" fill="#3B82F6"/>' +
    '<polygon points="46,16 42,5 36,14" fill="#6366F1"/>' +
    '<polygon points="21,15 23,8 27,14" fill="#93C5FD"/>' +
    '<polygon points="43,15 41,8 37,14" fill="#C4B5FD"/>' +
    // Head & body silhouette
    '<rect x="18" y="14" width="28" height="20" rx="7" fill="#1E293B" stroke="#60A5FA" stroke-width="2"/>' +
    '<rect x="21" y="26" width="22" height="14" rx="5" fill="#0F172A" stroke="#60A5FA" stroke-width="1.5"/>' +
    '<polygon points="28,28 36,28 32,35" fill="#38BDF8" opacity="0.85"/>' +
    // Eyes by mood
    '<g class="eyes">' +
    '<g class="open"><rect x="24" y="20" width="4" height="5" rx="1.5" fill="#38BDF8"/><rect x="36" y="20" width="4" height="5" rx="1.5" fill="#38BDF8"/></g>' +
    '<g class="happy"><path d="M23 23 Q26 19 29 23" stroke="#34D399" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M35 23 Q38 19 41 23" stroke="#34D399" stroke-width="2.2" fill="none" stroke-linecap="round"/></g>' +
    '<g class="shut"><rect x="23" y="22" width="6" height="2" rx="1" fill="#94A3B8"/><rect x="35" y="22" width="6" height="2" rx="1" fill="#94A3B8"/></g>' +
    '<g class="half"><rect x="23" y="21" width="5" height="3" rx="1" fill="#F87171"/><rect x="36" y="21" width="5" height="3" rx="1" fill="#F87171"/></g>' +
    '</g>' +
    '<g class="mouth"><rect x="30" y="27" width="4" height="2" rx="1" fill="#CBD5E1"/></g>' +
    '<g class="frown"><path d="M29 29 Q32 26 35 29" stroke="#F87171" stroke-width="2" fill="none" stroke-linecap="round"/></g>' +
    '<g class="drop" fill="#60A5FA"><ellipse cx="43" cy="18" rx="2" ry="3"/></g>' +
    '<g class="hands" fill="#38BDF8"><rect x="22" y="38" width="6" height="4" rx="2"/><rect x="36" y="38" width="6" height="4" rx="2"/></g>' +
    '</g></svg>';

  const INPUT_PET_CSS = [
    ':host{all:initial;position:absolute;z-index:28;display:block;pointer-events:none}',
    '.pet{position:relative;width:100%;pointer-events:auto;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '.pet svg{display:block;width:100%;height:auto;overflow:visible}',
    '.pet img{display:block;width:100%;height:auto;object-fit:contain;transform-origin:50% 100%;border-radius:10px}',
    '.head,.eyes,.zz,.drop,.heart,.spark,.img{transform-box:fill-box}',
    '.head{transform-origin:50% 100%}',
    '.open,.happy,.shut,.half,.zz,.drop,.heart,.frown,.spark{opacity:0}',
    '.st-running .spark{opacity:1}',
    '.st-queued .spark{opacity:.65}',
    '.st-failed .mouth{opacity:0}.st-failed .frown{opacity:1}',
    '.st-idle .open,.st-running .open,.st-queued .open{opacity:1}',
    '.st-completed .happy{opacity:1}',
    '.st-failed .half,.st-failed .drop{opacity:1}',
    '.tip{position:absolute;right:0;bottom:calc(100% + 4px);white-space:nowrap;font:11px/1.4 system-ui,sans-serif;padding:3px 9px;border-radius:999px;background:var(--tip-bg,#1e293b);color:var(--tip-fg,#f8fafc);box-shadow:0 2px 10px rgba(0,0,0,.22);opacity:0;transform:translateY(3px);transition:opacity .15s,transform .15s;pointer-events:none}',
    '.pet:hover .tip,.pet:focus-visible .tip{opacity:1;transform:none}',
    '@media (prefers-reduced-motion:no-preference){',
    '  .st-idle .head,.st-idle .img{animation:ds-pet-breathe 3.6s ease-in-out infinite}',
    '  .st-queued .head,.st-queued .img{animation:ds-pet-breathe 2.0s ease-in-out infinite}',
    '  .st-running .head,.st-running .img{animation:ds-pet-bob .64s ease-in-out infinite}',
    '  .st-running .spark{animation:ds-pet-twinkle .5s steps(2) infinite}',
    '  .st-completed .head,.st-completed .img{animation:ds-pet-hop .5s ease-out 2}',
    '  .st-failed .drop{animation:ds-pet-drip 1.8s ease-in infinite}',
    '  .poke .head,.poke .img{animation:ds-pet-hop .4s ease-out 1}',
    '  .poke .heart{animation:ds-pet-heart .9s ease-out 1}',
    '}',
    '@keyframes ds-pet-breathe{0%,100%{transform:scale(1)}50%{transform:scale(1.03,.98)}}',
    '@keyframes ds-pet-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}',
    '@keyframes ds-pet-hop{0%,100%{transform:translateY(0)}40%{transform:translateY(-7px)}}',
    '@keyframes ds-pet-twinkle{0%{opacity:1}100%{opacity:.2}}',
    '@keyframes ds-pet-drip{0%{transform:translateY(-2px);opacity:0}30%{opacity:1}100%{transform:translateY(5px);opacity:0}}',
    '@keyframes ds-pet-heart{0%{transform:translateY(2px) scale(.6);opacity:0}30%{opacity:1}100%{transform:translateY(-9px) scale(1);opacity:0}}',
  ].join('\n');

  function buildInputPetView(cfg = {}) {
    const lang = LABELS[cfg.language] ? cfg.language : 'zh-CN';
    const dict = LABELS[lang];
    const kind = cfg.inputPetKind === 'custom' ? 'custom' : 'sprite';
    const size = sanitizeInputPetSize(cfg.inputPetSize);
    const images = kind === 'custom' ? sanitizePetImagesMap(cfg.inputPetImages || cfg.images) : {};
    return {
      kind,
      size,
      sprite: { width: 64, height: 48, edge: 42 },
      spriteSvg: COMPLIANT_SPRITE_SVG,
      images,
      labels: { ...dict },
    };
  }

  function createInputPetRuntime(opts = {}) {
    const doc = opts.doc || (typeof document !== 'undefined' ? document : null);
    let view = buildInputPetView(opts.config || {});
    let currentState = 'idle';
    let host = null;
    let shadow = null;
    let container = null;
    let resizeObs = null;
    let pokeTimer = 0;
    let renderedKey = '';

    const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    const teardown = () => {
      if (pokeTimer) { clearTimeout(pokeTimer); pokeTimer = 0; }
      try { resizeObs?.disconnect?.(); } catch (_) {}
      resizeObs = null;
      host?.remove?.();
      host = null;
      shadow = null;
      container = null;
      renderedKey = '';
    };

    const place = () => {
      if (!host || !container || !host.isConnected) return;
      const size = view.size;
      const height = (size * view.sprite.height) / view.sprite.width;
      const topOffset = Math.round(-(height * view.sprite.edge) / view.sprite.height);
      host.style.width = `${size}px`;
      host.style.right = '22px';
      host.style.top = `${topOffset}px`;
    };

    const render = (state) => {
      if (!shadow) return;
      const st = normalizePetState(state);
      const label = view.labels[st] || st;
      const customSrc = view.kind === 'custom' ? (view.images[st] || view.images.idle || '') : '';
      const key = `${view.kind}|${view.size}|${st}|${Boolean(customSrc)}`;
      if (key === renderedKey) return;
      renderedKey = key;

      if (typeof shadow.replaceChildren === 'function' && doc) {
        const styleEl = doc.createElement('style');
        styleEl.textContent = INPUT_PET_CSS;
        const wrap = doc.createElement('div');
        wrap.className = `pet st-${st}`;
        wrap.setAttribute('tabindex', '0');
        wrap.setAttribute('role', 'img');
        wrap.setAttribute('aria-label', label);
        const tip = doc.createElement('span');
        tip.className = 'tip';
        tip.textContent = label;
        wrap.appendChild(tip);
        if (customSrc) {
          const img = doc.createElement('img');
          img.className = 'img';
          img.alt = '';
          img.src = customSrc;
          wrap.appendChild(img);
        } else {
          const tpl = doc.createElement('template');
          tpl.innerHTML = view.spriteSvg;
          wrap.appendChild(tpl.content.cloneNode(true));
        }
        shadow.replaceChildren(styleEl, wrap);
      } else {
        const body = customSrc ? `<img class="img" alt="" src="${esc(customSrc)}">` : view.spriteSvg;
        shadow.innerHTML = `<style>${INPUT_PET_CSS}</style><div class="pet st-${st}" tabindex="0" role="img" aria-label="${esc(label)}"><span class="tip">${esc(label)}</span>${body}</div>`;
      }
      place();
    };

    const mount = (composerEl, nextCfg) => {
      if (nextCfg) view = buildInputPetView(nextCfg);
      if (!doc || !composerEl) { teardown(); return false; }
      if (container !== composerEl) {
        teardown();
        container = composerEl;
      }
      if (!host || !host.isConnected) {
        host = doc.createElement('div');
        host.setAttribute('data-dreamskin-input-pet', '1');
        host.setAttribute('data-ag-no-i18n', '');
        shadow = typeof host.attachShadow === 'function' ? host.attachShadow({ mode: 'open' }) : host;
        shadow.addEventListener?.('click', () => {
          const pet = shadow.querySelector?.('.pet');
          if (!pet) return;
          pet.classList?.remove?.('poke');
          pet.classList?.add?.('poke');
          clearTimeout(pokeTimer);
          pokeTimer = setTimeout(() => {
            try { shadow?.querySelector?.('.pet')?.classList?.remove?.('poke'); } catch (_) {}
          }, 900);
        });
        composerEl.appendChild(host);
        if (typeof G?.ResizeObserver === 'function') {
          resizeObs = new G.ResizeObserver(place);
          resizeObs.observe(composerEl);
        }
      }
      render(currentState);
      return true;
    };

    const setState = (nextState, opts2 = {}) => {
      currentState = normalizePetState(nextState, opts2);
      if (host && host.isConnected) render(currentState);
      return currentState;
    };

    const updateConfig = (nextCfg) => {
      view = buildInputPetView(nextCfg || {});
      renderedKey = '';
      if (host && host.isConnected) render(currentState);
      return view;
    };

    return {
      mount,
      setState,
      updateConfig,
      teardown,
      dispose: teardown,
      getState: () => ({ state: currentState, kind: view.kind, size: view.size, mounted: Boolean(host && host.isConnected) }),
    };
  }

  return Object.freeze({
    PET_STATES,
    PET_IMAGE_MAX_BYTES,
    COMPLIANT_SPRITE_SVG,
    INPUT_PET_CSS,
    sanitizeInputPetSize,
    normalizePetState,
    validatePetImageDataUrl,
    sanitizePetImagesMap,
    buildInputPetView,
    createInputPetRuntime,
  });
});
