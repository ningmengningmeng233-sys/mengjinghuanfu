(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.__dsCrystalPrismCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  var PALETTE_PRESETS = {
    prism: { primary: '#60a5fa', secondary: '#c084fc', accent: '#34d399', rim: 'rgba(255,255,255,0.42)' },
    aurora: { primary: '#2dd4bf', secondary: '#818cf8', accent: '#f472b6', rim: 'rgba(167,243,208,0.45)' },
    obsidian: { primary: '#94a3b8', secondary: '#475569', accent: '#38bdf8', rim: 'rgba(148,163,184,0.34)' },
    amber: { primary: '#fbbf24', secondary: '#fb7185', accent: '#38bdf8', rim: 'rgba(253,230,138,0.4)' },
  };

  function clamp01(v) {
    var n = Number(v);
    if (!Number.isFinite(n)) return 0;
    return Math.min(1, Math.max(0, n));
  }

  function computeRefractionMatrix(opts) {
    var o = opts || {};
    var angle = Number(o.angleDeg || 35) % 360;
    var intensity = clamp01(o.intensity !== undefined ? o.intensity : 0.75);
    var rad = (angle * Math.PI) / 180;
    var dx = Number((Math.cos(rad) * intensity).toFixed(4));
    var dy = Number((Math.sin(rad) * intensity).toFixed(4));
    var preset = PALETTE_PRESETS[o.palette] || PALETTE_PRESETS.prism;

    return {
      angleDeg: angle,
      intensity: intensity,
      dx: dx,
      dy: dy,
      palette: preset,
      highlights: [
        { offsetPct: 18, alpha: Number((0.35 * intensity).toFixed(3)), color: preset.primary },
        { offsetPct: 52, alpha: Number((0.28 * intensity).toFixed(3)), color: preset.secondary },
        { offsetPct: 84, alpha: Number((0.24 * intensity).toFixed(3)), color: preset.accent },
      ],
    };
  }

  function createCrystalPrismCore(options) {
    var opts = options || {};
    var doc = opts.document || (typeof document !== 'undefined' ? document : null);
    var state = { palette: opts.palette || 'prism', angleDeg: opts.angleDeg || 35, intensity: opts.intensity || 0.75 };

    function applyToElement(el) {
      if (!el || !el.style) return null;
      var mat = computeRefractionMatrix(state);
      el.style.setProperty('--ds-prism-angle', mat.angleDeg + 'deg');
      el.style.setProperty('--ds-prism-dx', String(mat.dx));
      el.style.setProperty('--ds-prism-dy', String(mat.dy));
      el.style.setProperty('--ds-prism-primary', mat.palette.primary);
      el.style.setProperty('--ds-prism-secondary', mat.palette.secondary);
      el.style.setProperty('--ds-prism-rim', mat.palette.rim);
      return mat;
    }

    return {
      applyToElement: applyToElement,
      setState: function (patch) {
        Object.assign(state, patch || {});
        if (doc && doc.documentElement) applyToElement(doc.documentElement);
      },
      getMatrix: function () { return computeRefractionMatrix(state); },
    };
  }

  return {
    PALETTE_PRESETS: PALETTE_PRESETS,
    computeRefractionMatrix: computeRefractionMatrix,
    createCrystalPrismCore: createCrystalPrismCore,
  };
});
