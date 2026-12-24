/**
 * @file src/theme/data/apca-colab-lut.mjs
 * @description Isomorphic zero-dependency OKLCH × W3C APCA-W3 × Machado-2009 CVD
 *   calibration Lookup Table generated on Google Colab CUDA GPU (`Tesla T4`,
 *   `PyTorch 2.14.1+cu130`, 1,967,188 tensor samples).
 *
 * Pure ES Module — ZERO `node:*` imports (safe for Node daemon & browser Studio UI).
 */

export const COLAB_APCA_LUT = Object.freeze({
  meta: Object.freeze({
    accelerator: 'Tesla T4',
    cudaDeviceCount: 1,
    torchVersion: '2.14.1+cu130',
    totalSamples: 1967188,
    elapsedSeconds: 0.757,
    generatedAt: '2026-12-19T12:43:39Z',
    minCodeLcTarget: 75,
    minAnsiLcTarget: 65,
  }),

  // 21 OKLCH lightness stops: L = 0.00, 0.05, ..., 1.00 comfortable sRGB gamut ceiling
  chromaCeilingByLightness: Object.freeze([
    0.0, 0.0089, 0.0185, 0.0281, 0.0378,
    0.0474, 0.057, 0.0666, 0.0762, 0.0859,
    0.0955, 0.1051, 0.1147, 0.1243, 0.134,
    0.1299, 0.1106, 0.077, 0.0481, 0.0241,
    0.0,
  ]),

  // 12 syntax & terminal semantic anchors optimized across DreamSkin dark & light surfaces
  hueAnchors: Object.freeze({
    keyword: Object.freeze({
      darkHue: 284.0,
      lightHue: 284.0,
      darkChroma: 0.048,
      lightChroma: 0.1213,
      chromaWeight: 0.6046,
      darkMinLc: 85.36,
      lightMinLc: 90.6,
    }),
    string: Object.freeze({
      darkHue: 146.0,
      lightHue: 144.67,
      darkChroma: 0.1314,
      lightChroma: 0.1138,
      chromaWeight: 0.8755,
      darkMinLc: 92.51,
      lightMinLc: 86.52,
    }),
    number: Object.freeze({
      darkHue: 54.0,
      lightHue: 54.0,
      darkChroma: 0.052,
      lightChroma: 0.0961,
      chromaWeight: 0.529,
      darkMinLc: 86.33,
      lightMinLc: 85.88,
    }),
    func: Object.freeze({
      darkHue: 242.56,
      lightHue: 244.0,
      darkChroma: 0.048,
      lightChroma: 0.0887,
      chromaWeight: 0.4883,
      darkMinLc: 87.55,
      lightMinLc: 87.49,
    }),
    type: Object.freeze({
      darkHue: 84.0,
      lightHue: 84.0,
      darkChroma: 0.0724,
      lightChroma: 0.0724,
      chromaWeight: 0.5173,
      darkMinLc: 91.42,
      lightMinLc: 86.24,
    }),
    variable: Object.freeze({
      darkHue: 20.0,
      lightHue: 20.0,
      darkChroma: 0.048,
      lightChroma: 0.1213,
      chromaWeight: 0.6046,
      darkMinLc: 85.24,
      lightMinLc: 88.36,
    }),
    operator: Object.freeze({
      darkHue: 199.11,
      lightHue: 204.0,
      darkChroma: 0.1037,
      lightChroma: 0.0589,
      chromaWeight: 0.5808,
      darkMinLc: 92.1,
      lightMinLc: 87.2,
    }),
    comment: Object.freeze({
      darkHue: 235.0,
      lightHue: 235.0,
      darkChroma: 0.0356,
      lightChroma: 0.0356,
      chromaWeight: 0.2541,
      darkMinLc: 73.9,
      lightMinLc: 79.73,
    }),
    diffAdded: Object.freeze({
      darkHue: 185.0,
      lightHue: 208.0,
      darkChroma: 0.1389,
      lightChroma: 0.0611,
      chromaWeight: 0.7143,
      darkMinLc: 85.82,
      lightMinLc: 75.01,
    }),
    diffRemoved: Object.freeze({
      darkHue: 18.0,
      lightHue: 18.0,
      darkChroma: 0.095,
      lightChroma: 0.12,
      chromaWeight: 0.7679,
      darkMinLc: 77.67,
      lightMinLc: 88.42,
    }),
    ansiCyan: Object.freeze({
      darkHue: 196.0,
      lightHue: 196.0,
      darkChroma: 0.1213,
      lightChroma: 0.0643,
      chromaWeight: 0.6627,
      darkMinLc: 86.15,
      lightMinLc: 85.05,
    }),
    ansiYellow: Object.freeze({
      darkHue: 88.89,
      lightHue: 88.0,
      darkChroma: 0.1226,
      lightChroma: 0.0785,
      chromaWeight: 0.718,
      darkMinLc: 84.89,
      lightMinLc: 84.18,
    }),
  }),
});
