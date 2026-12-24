// 页面侧样式与光学属性层（v5.0 插件模板）：纯函数、无宿主依赖，只碰梦境换肤自己的三个 <style> 与根属性。
// 红线：不读取页面里的任何已有内容，不碰 Cookie 与浏览器存储，不发起网络请求。
// 样式 id 与 CDP 路线同一套推导（core/inject.mjs 的 layerStyleIds，应用 id 为 dsh）：
// 部件层 dream-skin-2-dsh、变量层加 -vars、额外层加 -extra，两条路线不会互相认错。

export const STYLE_IDS = { parts: 'dream-skin-2-dsh', vars: 'dream-skin-2-dsh-vars', extra: 'dream-skin-2-dsh-extra' };
const ORDER = [STYLE_IDS.vars, STYLE_IDS.parts, STYLE_IDS.extra];

export const LG_CSS_PROP_MAP = Object.freeze({
  tint: '--lg-glass',
  blur: '--lg-blur',
  bend: '--lg-glass-bend',
  depth: '--lg-glass-depth',
  dispersion: '--lg-glass-dispersion',
  zoom: '--lg-glass-zoom',
  rimShine: '--lg-rim-shine',
  cornerShape: '--lg-corner-shape',
  pressStretch: '--lg-press-stretch',
});

function formatLgCssValue(key, rawVal) {
  if (rawVal === undefined || rawVal === null || rawVal === '') return '';
  if (key === 'blur') {
    if (typeof rawVal === 'number' && Number.isFinite(rawVal)) return `${rawVal}px`;
    const s = String(rawVal).trim();
    return /^-?\d+(?:\.\d+)?$/.test(s) ? `${s}px` : s;
  }
  if (key === 'pressStretch') {
    if (rawVal === 'none') return '1';
    if (rawVal === 'normal') return '1.018';
  }
  return String(rawVal);
}

// 与 theme/layers.mjs 的 parseSkinFile 同一口径：JSON 分层格式取三层；
// 旧的纯 CSS 文本整份当部件层；空文本返回 null（表示没有皮肤）。
export function parseSkinFile(text) {
  if (!text) return null;
  try {
    const j = JSON.parse(text);
    if (
      j
      && (j.format === 'dreamskin-skin/1' || j.format === 'dreamskin-prism/4' || j.format === 'dreamskin-prism/5')
      && j.layers
      && typeof j.layers === 'object'
    ) {
      return { vars: j.layers.vars || '', parts: j.layers.parts || '', extra: j.layers.extra || '' };
    }
  } catch {}
  return { vars: '', parts: String(text), extra: '' };
}

// 传递 glisse Liquid Glass --lg-* 光学变量并控制 data-prism-refraction="off" 防重/无障碍降级属性。
export function applyGlisseAttributes(doc, cfg = {}, runtimeFlags = {}) {
  const root = doc && doc.documentElement;
  if (!root) return false;
  const lg = (cfg && cfg.appearance && cfg.appearance.liquidGlass) || (cfg && cfg.liquidGlass) || {};
  const refractionMode = String(lg.refraction || (cfg && cfg.refraction) || 'auto').toLowerCase();
  const isStreaming = Boolean(runtimeFlags.streaming || (cfg && cfg.streaming));
  const isHidden = Boolean(runtimeFlags.hidden);
  const reducedMotion = Boolean(runtimeFlags.reducedMotion || (cfg && cfg.reducedMotion));
  const reducedTransparency = Boolean(runtimeFlags.reducedTransparency);

  const shouldBypassRefraction = refractionMode === 'off'
    || (refractionMode === 'auto' && (isStreaming || isHidden))
    || reducedMotion
    || reducedTransparency;

  if (shouldBypassRefraction) {
    root.setAttribute('data-prism-refraction', 'off');
  } else {
    root.removeAttribute('data-prism-refraction');
  }

  if (root.style && typeof root.style.setProperty === 'function') {
    for (const [key, cssVar] of Object.entries(LG_CSS_PROP_MAP)) {
      const val = formatLgCssValue(key, lg[key]);
      if (val) root.style.setProperty(cssVar, val);
    }
  }
  return true;
}

export function removeGlisseAttributes(doc) {
  const root = doc && doc.documentElement;
  if (!root) return false;
  if (typeof root.removeAttribute === 'function') {
    root.removeAttribute('data-prism-refraction');
    root.removeAttribute('data-ds-art-scene');
    root.removeAttribute('data-prism-art-scene');
    root.removeAttribute('data-ag-clean-chat');
  }
  if (root.style && typeof root.style.removeProperty === 'function') {
    for (const cssVar of Object.values(LG_CSS_PROP_MAP)) {
      root.style.removeProperty(cssVar);
    }
    root.style.removeProperty('--theme-crest-strip');
  }
  return true;
}

// 把三层写进页面：每层一个 <style>，顺序固定变量 -> 部件 -> 额外；某层为空串 = 撤掉那层。
export function applyLayers(doc, layers) {
  const head = doc.head || doc.documentElement;
  const byId = { [STYLE_IDS.parts]: layers.parts || '', [STYLE_IDS.vars]: layers.vars || '', [STYLE_IDS.extra]: layers.extra || '' };
  let total = 0;
  for (const id of ORDER) {
    const css = byId[id];
    let el = doc.getElementById(id);
    if (!css) { if (el) el.remove(); continue; }
    if (!el) { el = doc.createElement('style'); el.id = id; }
    el.textContent = css;
    head.appendChild(el);
    total += css.length;
  }
  return total;
}

// 撤掉全部三层（皮肤文件被删 / 通道关闭时用）。返回实际移除的个数。
export function removeLayers(doc) {
  let n = 0;
  for (const id of ORDER) {
    const el = doc.getElementById(id);
    if (el) { el.remove(); n++; }
  }
  removeGlisseAttributes(doc);
  return n;
}
