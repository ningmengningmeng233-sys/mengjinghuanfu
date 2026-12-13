(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.__dsModelGlyphCrystal = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  var MODEL_GLYPH_PALETTES = {
    claude: { fill: '#D97757', stroke: '#F5B895', badge: 'C' },
    gemini: { fill: '#4285F4', stroke: '#A8C7FA', badge: 'G' },
    gpt: { fill: '#10A37F', stroke: '#8CE6CF', badge: 'O' },
    deepseek: { fill: '#4D6BFE', stroke: '#A5B4FC', badge: 'D' },
    qwen: { fill: '#7C3AED', stroke: '#C4B5FD', badge: 'Q' },
    grok: { fill: '#E2E8F0', stroke: '#94A3B8', badge: 'X' },
    default: { fill: '#64748B', stroke: '#CBD5E1', badge: '*' },
  };

  function resolveModelFamily(modelId) {
    var lower = String(modelId || '').toLowerCase();
    if (lower.indexOf('claude') >= 0 || lower.indexOf('sonnet') >= 0 || lower.indexOf('opus') >= 0 || lower.indexOf('haiku') >= 0) return 'claude';
    if (lower.indexOf('gemini') >= 0) return 'gemini';
    if (lower.indexOf('gpt') >= 0 || lower.indexOf('codex') >= 0 || /\bo[134]\b/.test(lower)) return 'gpt';
    if (lower.indexOf('deepseek') >= 0) return 'deepseek';
    if (lower.indexOf('qwen') >= 0) return 'qwen';
    if (lower.indexOf('grok') >= 0) return 'grok';
    return 'default';
  }

  function renderModelGlyphSvg(modelId, size) {
    var px = Number(size || 16);
    var fam = resolveModelFamily(modelId);
    var pal = MODEL_GLYPH_PALETTES[fam] || MODEL_GLYPH_PALETTES.default;
    return (
      '<svg class="ds-model-glyph ds-glyph-' + fam + '" width="' + px + '" height="' + px + '" viewBox="0 0 24 24" aria-hidden="true">' +
      '<polygon points="12,2 21,8 21,16 12,22 3,16 3,8" fill="' + pal.fill + '" fill-opacity="0.22" stroke="' + pal.stroke + '" stroke-width="1.75"/>' +
      '<polygon points="12,5 18,9 18,15 12,19 6,15 6,9" fill="' + pal.fill + '" fill-opacity="0.55"/>' +
      '</svg>'
    );
  }

  return {
    MODEL_GLYPH_PALETTES: MODEL_GLYPH_PALETTES,
    resolveModelFamily: resolveModelFamily,
    renderModelGlyphSvg: renderModelGlyphSvg,
  };
});
