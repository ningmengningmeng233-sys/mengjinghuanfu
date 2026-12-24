/**
 * DreamSkin Prism v5.0 — Hakimi Tactile Materials CSS Generator
 * Zero external npm dependencies.
 * - 4 materials: `crystal` (晶曜), `velvet` (丝绒), `aurora` (极光), `daylight` (星昼浅瓷)
 * - Binds `grain-tile.png`, `silk-weave-tile.png`, `bubble-plate.png`, `composer-plate.png`
 *   (auto-yields on `[data-testid="holiday-frost-overlay"]`), `card-plate.png`
 * - Supports Nyquist downsampled blur (`data-ds-hk-blur-half` / `data-ds-hk-blur-quarter`)
 * - Strict performance guardrails: ZERO `transition: all`, ZERO `backdrop-filter` transitions
 */

export const HAKIMI_DIM_LEVELS = Object.freeze([0.38, 0.52, 0.68, 0.78]);
export const HAKIMI_BLUR_LEVELS = Object.freeze([0, 6, 14, 24]);

export const HAKIMI_MATERIALS = Object.freeze({
  crystal: Object.freeze({
    id: 'crystal',
    name: '晶曜',
    en: 'Crystal',
    tone: 'dark',
    grainFile: 'grain-tile.png',
    grainSize: '128px 128px',
    tokens: Object.freeze({
      specCore: 'rgba(220, 234, 255, 0.13)',
      specMid: 'rgba(246, 182, 228, 0.055)',
      blurPanel: '30px',
      satPanel: '185%',
      blurCard: '22px',
      satCard: '165%',
      topSheen: 'rgba(226, 238, 255, 0.095)',
      rimCool: 'rgba(154, 198, 255, 0.62)',
      rimGold: 'rgba(244, 222, 174, 0.42)',
      rimWarm: 'rgba(248, 170, 222, 0.58)',
      bevelBorder: 'rgba(212, 222, 255, 0.25)',
      bevelInnerDark: 'rgba(10, 14, 34, 0.26)',
      bevelInnerLight: 'rgba(228, 238, 255, 0.085)',
      glassA: 'rgba(15, 27, 64, 0.68)',
      glassB: 'rgba(28, 22, 58, 0.64)',
      glassC: 'rgba(48, 22, 58, 0.66)',
      sidebarA: 'rgba(13, 24, 58, 0.66)',
      sidebarB: 'rgba(24, 20, 56, 0.62)',
      sidebarC: 'rgba(44, 20, 56, 0.66)',
      bubbleA: 'rgba(21, 37, 84, 0.64)',
      bubbleB: 'rgba(39, 27, 74, 0.60)',
      bubbleC: 'rgba(64, 27, 68, 0.60)',
      codeBg: 'rgba(7, 11, 28, 0.74)',
      backdropBg: 'rgba(7, 9, 24, 0.60)',
      modalA: 'rgba(15, 22, 50, 0.94)',
      modalB: 'rgba(24, 20, 48, 0.93)',
      modalC: 'rgba(38, 20, 50, 0.92)',
      modalSolid: 'rgba(18, 21, 46, 0.95)',
      modalCard: 'rgba(30, 34, 68, 0.80)',
      linkInk: '#92dcff',
      linkHoverInk: '#d4f2ff',
      strongInk: '#fff1d4',
      codeInk: '#f4f7ff',
    }),
  }),
  velvet: Object.freeze({
    id: 'velvet',
    name: '丝绒',
    en: 'Velvet',
    tone: 'dark',
    grainFile: 'silk-weave-tile.png',
    grainSize: '64px 64px',
    tokens: Object.freeze({
      specCore: 'rgba(252, 232, 192, 0.11)',
      specMid: 'rgba(196, 178, 255, 0.045)',
      blurPanel: '36px',
      satPanel: '148%',
      blurCard: '26px',
      satCard: '142%',
      topSheen: 'rgba(246, 228, 194, 0.075)',
      rimCool: 'rgba(166, 188, 244, 0.48)',
      rimGold: 'rgba(248, 222, 162, 0.60)',
      rimWarm: 'rgba(232, 166, 208, 0.48)',
      bevelBorder: 'rgba(236, 218, 180, 0.24)',
      bevelInnerDark: 'rgba(6, 8, 22, 0.40)',
      bevelInnerLight: 'rgba(246, 226, 184, 0.09)',
      glassA: 'rgba(12, 18, 42, 0.78)',
      glassB: 'rgba(20, 16, 40, 0.76)',
      glassC: 'rgba(34, 16, 42, 0.77)',
      sidebarA: 'rgba(10, 16, 38, 0.76)',
      sidebarB: 'rgba(18, 15, 38, 0.74)',
      sidebarC: 'rgba(30, 15, 40, 0.76)',
      bubbleA: 'rgba(18, 28, 62, 0.74)',
      bubbleB: 'rgba(30, 22, 56, 0.72)',
      bubbleC: 'rgba(48, 22, 54, 0.72)',
      codeBg: 'rgba(5, 8, 20, 0.84)',
      backdropBg: 'rgba(5, 7, 18, 0.66)',
      modalA: 'rgba(13, 18, 40, 0.96)',
      modalB: 'rgba(20, 17, 38, 0.95)',
      modalC: 'rgba(30, 16, 40, 0.94)',
      modalSolid: 'rgba(15, 18, 38, 0.96)',
      modalCard: 'rgba(26, 28, 56, 0.84)',
      linkInk: '#a6deff',
      linkHoverInk: '#dff3ff',
      strongInk: '#ffe7b8',
      codeInk: '#faf3ff',
    }),
  }),
  aurora: Object.freeze({
    id: 'aurora',
    name: '极光',
    en: 'Aurora',
    tone: 'dark',
    grainFile: 'grain-tile.png',
    grainSize: '128px 128px',
    tokens: Object.freeze({
      specCore: 'rgba(190, 230, 255, 0.17)',
      specMid: 'rgba(255, 174, 232, 0.085)',
      blurPanel: '26px',
      satPanel: '215%',
      blurCard: '20px',
      satCard: '195%',
      topSheen: 'rgba(212, 238, 255, 0.13)',
      rimCool: 'rgba(124, 208, 255, 0.74)',
      rimGold: 'rgba(255, 228, 168, 0.56)',
      rimWarm: 'rgba(255, 158, 226, 0.72)',
      bevelBorder: 'rgba(210, 226, 255, 0.32)',
      bevelInnerDark: 'rgba(14, 16, 44, 0.18)',
      bevelInnerLight: 'rgba(226, 240, 255, 0.13)',
      glassA: 'rgba(16, 32, 76, 0.56)',
      glassB: 'rgba(34, 24, 72, 0.52)',
      glassC: 'rgba(62, 24, 72, 0.54)',
      sidebarA: 'rgba(14, 28, 70, 0.54)',
      sidebarB: 'rgba(28, 22, 66, 0.50)',
      sidebarC: 'rgba(54, 22, 66, 0.54)',
      bubbleA: 'rgba(22, 42, 96, 0.54)',
      bubbleB: 'rgba(44, 30, 86, 0.50)',
      bubbleC: 'rgba(74, 30, 78, 0.50)',
      codeBg: 'rgba(9, 14, 36, 0.66)',
      backdropBg: 'rgba(8, 10, 28, 0.58)',
      modalA: 'rgba(16, 25, 58, 0.93)',
      modalB: 'rgba(28, 21, 56, 0.92)',
      modalC: 'rgba(46, 21, 58, 0.91)',
      modalSolid: 'rgba(20, 22, 52, 0.94)',
      modalCard: 'rgba(34, 36, 74, 0.78)',
      linkInk: '#80e8ff',
      linkHoverInk: '#ccf8ff',
      strongInk: '#ffecf8',
      codeInk: '#f2faff',
    }),
  }),
  daylight: Object.freeze({
    id: 'daylight',
    name: '星昼浅瓷',
    en: 'Daylight',
    tone: 'light',
    grainFile: null,
    grainGradient:
      'linear-gradient(125deg, rgba(255, 255, 255, 0.36) 0%, rgba(255, 255, 255, 0) 42%, rgba(164, 212, 255, 0.08) 72%, rgba(255, 255, 255, 0.24) 100%)',
    grainSize: '100% 100%',
    tokens: Object.freeze({
      specCore: 'rgba(255, 255, 255, 0.80)',
      specMid: 'rgba(146, 198, 255, 0.16)',
      blurPanel: '28px',
      satPanel: '180%',
      blurCard: '22px',
      satCard: '168%',
      topSheen: 'rgba(255, 255, 255, 0.86)',
      rimCool: 'rgba(82, 162, 255, 0.56)',
      rimGold: 'rgba(245, 194, 96, 0.44)',
      rimWarm: 'rgba(232, 146, 206, 0.48)',
      bevelBorder: 'rgba(108, 142, 214, 0.24)',
      bevelInnerDark: 'rgba(112, 142, 212, 0.10)',
      bevelInnerLight: 'rgba(255, 255, 255, 0.90)',
      glassA: 'rgba(248, 251, 255, 0.74)',
      glassB: 'rgba(252, 252, 255, 0.70)',
      glassC: 'rgba(254, 247, 253, 0.72)',
      sidebarA: 'rgba(242, 248, 255, 0.74)',
      sidebarB: 'rgba(247, 249, 255, 0.70)',
      sidebarC: 'rgba(247, 245, 255, 0.74)',
      bubbleA: 'rgba(236, 246, 255, 0.78)',
      bubbleB: 'rgba(246, 248, 255, 0.75)',
      bubbleC: 'rgba(253, 245, 252, 0.76)',
      codeBg: 'rgba(241, 246, 254, 0.84)',
      backdropBg: 'rgba(226, 234, 248, 0.48)',
      modalA: 'rgba(249, 251, 255, 0.94)',
      modalB: 'rgba(252, 252, 255, 0.93)',
      modalC: 'rgba(254, 248, 254, 0.93)',
      modalSolid: 'rgba(250, 252, 255, 0.95)',
      modalCard: 'rgba(242, 247, 255, 0.86)',
      linkInk: '#1752c4',
      linkHoverInk: '#0f3ea6',
      strongInk: '#553cc6',
      codeInk: '#27408f',
    }),
  }),
});

export function bgScaleForBlur(px) {
  const b = Number(px) || 0;
  if (b <= 0) return 1;
  if (b <= 6) return 1.03;
  if (b <= 14) return 1.06;
  return 1.09;
}

function clampIndex(val, arr, fallbackIdx = 1) {
  const n = Math.round(Number(val));
  if (!Number.isFinite(n)) return arr[fallbackIdx];
  return arr[Math.max(0, Math.min(arr.length - 1, n))];
}

function formatVarsBlock(mat, plateBase) {
  const t = mat.tokens;
  const grainImg = mat.grainFile
    ? `url("${plateBase}/${mat.grainFile}")`
    : mat.grainGradient;
  return [
    `  --ds-hk-grain-img: ${grainImg};`,
    `  --ds-hk-grain-size: ${mat.grainSize};`,
    `  --ds-hk-spec-core: ${t.specCore};`,
    `  --ds-hk-spec-mid: ${t.specMid};`,
    `  --ds-hk-blur-panel: ${t.blurPanel};`,
    `  --ds-hk-sat-panel: ${t.satPanel};`,
    `  --ds-hk-blur-card: ${t.blurCard};`,
    `  --ds-hk-sat-card: ${t.satCard};`,
    `  --ds-hk-top-sheen: ${t.topSheen};`,
    `  --ds-hk-rim-cool: ${t.rimCool};`,
    `  --ds-hk-rim-gold: ${t.rimGold};`,
    `  --ds-hk-rim-warm: ${t.rimWarm};`,
    `  --ds-hk-bevel-border: ${t.bevelBorder};`,
    `  --ds-hk-bevel-inner-dark: ${t.bevelInnerDark};`,
    `  --ds-hk-bevel-inner-light: ${t.bevelInnerLight};`,
    `  --ds-hk-glass-a: ${t.glassA};`,
    `  --ds-hk-glass-b: ${t.glassB};`,
    `  --ds-hk-glass-c: ${t.glassC};`,
    `  --ds-hk-sidebar-a: ${t.sidebarA};`,
    `  --ds-hk-sidebar-b: ${t.sidebarB};`,
    `  --ds-hk-sidebar-c: ${t.sidebarC};`,
    `  --ds-hk-bubble-a: ${t.bubbleA};`,
    `  --ds-hk-bubble-b: ${t.bubbleB};`,
    `  --ds-hk-bubble-c: ${t.bubbleC};`,
    `  --ds-hk-code-bg: ${t.codeBg};`,
    `  --ds-hk-backdrop-bg: ${t.backdropBg};`,
    `  --ds-hk-modal-a: ${t.modalA};`,
    `  --ds-hk-modal-b: ${t.modalB};`,
    `  --ds-hk-modal-c: ${t.modalC};`,
    `  --ds-hk-modal-solid: ${t.modalSolid};`,
    `  --ds-hk-modal-card: ${t.modalCard};`,
    `  --ds-hk-link-ink: ${t.linkInk};`,
    `  --ds-hk-link-hover-ink: ${t.linkHoverInk};`,
    `  --ds-hk-strong-ink: ${t.strongInk};`,
    `  --ds-hk-code-ink: ${t.codeInk};`,
  ].join('\n');
}

/**
 * Generates the Hakimi tactile materials CSS stylesheet for the active `hakimiCfg`.
 * Guaranteed free of `transition: all` and `backdrop-filter` transitions.
 */
export function buildHakimiMaterialsCss(hakimiCfg = {}, { assetBaseUrl = '/api/hakimi/assets' } = {}) {
  const cfg = hakimiCfg && typeof hakimiCfg === 'object' ? hakimiCfg : {};
  const activeId = Object.prototype.hasOwnProperty.call(HAKIMI_MATERIALS, cfg.material)
    ? cfg.material
    : 'crystal';
  const dim = clampIndex(cfg.bgDimLevel, HAKIMI_DIM_LEVELS, 1);
  const blurPx = clampIndex(cfg.bgBlurLevel, HAKIMI_BLUR_LEVELS, 1);
  const bgScale = bgScaleForBlur(blurPx);
  const base = String(assetBaseUrl || '/api/hakimi/assets').replace(/\/+$/, '');
  const plateBase = `${base}/plates`;

  const bubblePlateUrl = `${plateBase}/bubble-plate.png`;
  const composerPlateUrl = `${plateBase}/composer-plate.png`;
  const cardPlateUrl = `${plateBase}/card-plate.png`;

  return `/* DreamSkin Prism v5.0 — Hakimi Tactile Materials (${activeId}) */
:root {
  --ds-hk-bg-dim: ${dim};
  --ds-hk-bg-blur: ${blurPx}px;
  --ds-hk-bg-scale: ${bgScale};
${formatVarsBlock(HAKIMI_MATERIALS[activeId], plateBase)}
}

html[data-ds-hk-material="crystal"] {
${formatVarsBlock(HAKIMI_MATERIALS.crystal, plateBase)}
}

html[data-ds-hk-material="velvet"] {
${formatVarsBlock(HAKIMI_MATERIALS.velvet, plateBase)}
}

html[data-ds-hk-material="aurora"] {
${formatVarsBlock(HAKIMI_MATERIALS.aurora, plateBase)}
}

html[data-ds-hk-material="daylight"] {
${formatVarsBlock(HAKIMI_MATERIALS.daylight, plateBase)}
}

/* Nyquist 0.5x & 0.25x background blur downsampling (saves GPU fill-rate with zero visual loss) */
html[data-ds-hk-blur-half="1"] .ds-hk-bg-media-stage {
  inset: auto;
  left: -32px;
  top: -32px;
  width: calc(50% + 32px);
  height: calc(50% + 32px);
  transform-origin: 0 0;
  transform: scale(2) translateZ(0);
  filter: brightness(var(--ds-hk-bg-dim, 0.52)) contrast(1.04) saturate(1.02) blur(calc(var(--ds-hk-bg-blur, 0px) * 0.5));
}

html[data-ds-hk-blur-quarter="1"] .ds-hk-bg-media-stage {
  inset: auto;
  left: -32px;
  top: -32px;
  width: calc(25% + 16px);
  height: calc(25% + 16px);
  transform-origin: 0 0;
  transform: scale(4) translateZ(0);
  filter: brightness(var(--ds-hk-bg-dim, 0.52)) contrast(1.04) saturate(1.02) blur(calc(var(--ds-hk-bg-blur, 0px) * 0.25));
}

/* User Bubble Plate + Micro-Grain + Cursor Specular */
html[data-ds-hakimi="1"] .agy-user-bubble {
  background-color: transparent !important;
  background-image:
    radial-gradient(240px circle at var(--ds-hk-mx, -999px) var(--ds-hk-my, -999px), var(--ds-hk-spec-core), var(--ds-hk-spec-mid) 44%, transparent 72%),
    var(--ds-hk-grain-img),
    linear-gradient(90deg, transparent 8%, rgba(226, 238, 255, 0.44) 34%, rgba(255, 232, 184, 0.42) 50%, rgba(248, 180, 228, 0.38) 68%, transparent 92%),
    linear-gradient(180deg, var(--ds-hk-top-sheen) 0%, transparent 32%),
    url("${bubblePlateUrl}"),
    radial-gradient(ellipse 75% 80% at 8% 0%, rgba(124, 176, 255, 0.28), transparent 72%),
    radial-gradient(ellipse 70% 80% at 96% 100%, rgba(248, 158, 218, 0.26), transparent 72%),
    linear-gradient(135deg, var(--ds-hk-bubble-a) 0%, var(--ds-hk-bubble-b) 54%, var(--ds-hk-bubble-c) 100%) !important;
  background-size: 100% 100%, var(--ds-hk-grain-size), 100% 1px, 100% 100%, 200px 80px, 100% 100%, 100% 100%, 100% 100% !important;
  background-repeat: no-repeat, repeat, no-repeat, no-repeat, no-repeat, no-repeat, no-repeat, no-repeat !important;
  background-position: 0 0, 0 0, top center, 0 0, right center, 0 0, 0 0, 0 0 !important;
  box-shadow:
    inset 0 -1px 0 rgba(248, 176, 224, 0.22),
    inset 0 0 0 1px var(--ds-hk-bevel-inner-light),
    inset 0 -10px 18px rgba(8, 10, 28, 0.24) !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
  contain: paint;
  backface-visibility: hidden;
}

/* Composer Deck + Plate (yields cleanly to native holiday-frost-overlay) */
html[data-ds-hakimi="1"] .surface-composer {
  background: linear-gradient(128deg, var(--ds-hk-rim-cool) 0%, var(--ds-hk-rim-gold) 32%, rgba(202, 166, 255, 0.42) 62%, var(--ds-hk-rim-warm) 100%) !important;
  transition: box-shadow 0.24s ease, border-color 0.24s ease;
}

html[data-ds-hakimi="1"] .surface-composer-card {
  --ds-hk-composer-plate-layer: url("${composerPlateUrl}");
  background-color: transparent !important;
  background-image:
    radial-gradient(290px circle at var(--ds-hk-mx, -999px) var(--ds-hk-my, -999px), var(--ds-hk-spec-core), var(--ds-hk-spec-mid) 44%, transparent 72%),
    var(--ds-hk-grain-img),
    linear-gradient(90deg, transparent 8%, rgba(186, 220, 255, 0.50) 34%, rgba(248, 228, 180, 0.52) 50%, rgba(250, 178, 226, 0.46) 66%, transparent 92%),
    linear-gradient(180deg, var(--ds-hk-top-sheen) 0%, transparent 28%),
    var(--ds-hk-composer-plate-layer),
    radial-gradient(ellipse 48% 95% at 6% 0%, rgba(122, 174, 255, 0.22), transparent 72%),
    radial-gradient(ellipse 48% 95% at 94% 100%, rgba(246, 156, 216, 0.20), transparent 72%),
    linear-gradient(135deg, var(--ds-hk-glass-a) 0%, var(--ds-hk-glass-b) 54%, var(--ds-hk-glass-c) 100%) !important;
  background-size: 100% 100%, var(--ds-hk-grain-size), 100% 1px, 100% 100%, 320px 86px, 100% 100%, 100% 100%, 100% 100% !important;
  background-repeat: no-repeat, repeat, no-repeat, no-repeat, no-repeat, no-repeat, no-repeat, no-repeat !important;
  background-position: 0 0, 0 0, top center, 0 0, right center, 0 0, 0 0, 0 0 !important;
  box-shadow:
    inset 0 -14px 24px rgba(6, 8, 26, 0.34),
    inset 0 -1px 0 rgba(248, 176, 224, 0.16),
    inset 0 0 0 3px var(--ds-hk-bevel-inner-dark),
    inset 0 0 0 4px var(--ds-hk-bevel-inner-light) !important;
  -webkit-backdrop-filter: blur(var(--ds-hk-blur-panel)) saturate(var(--ds-hk-sat-panel));
  backdrop-filter: blur(var(--ds-hk-blur-panel)) saturate(var(--ds-hk-sat-panel));
}

html[data-ds-hakimi="1"] .surface-composer-card:has([data-testid="holiday-frost-overlay"]) {
  --ds-hk-composer-plate-layer: linear-gradient(transparent, transparent);
}

/* Overview / Side Card Plate */
html[data-ds-hakimi="1"] .animate-overview-panel {
  background-color: transparent !important;
  background-image:
    radial-gradient(280px circle at var(--ds-hk-mx, -999px) var(--ds-hk-my, -999px), var(--ds-hk-spec-core), var(--ds-hk-spec-mid) 44%, transparent 72%),
    var(--ds-hk-grain-img),
    linear-gradient(90deg, transparent 10%, rgba(182, 218, 255, 0.44) 36%, rgba(248, 226, 178, 0.46) 50%, rgba(250, 176, 226, 0.42) 66%, transparent 90%),
    linear-gradient(180deg, var(--ds-hk-top-sheen) 0%, transparent 20%),
    url("${cardPlateUrl}"),
    radial-gradient(ellipse 72% 55% at 6% 0%, rgba(122, 174, 255, 0.22), transparent 70%),
    radial-gradient(ellipse 70% 55% at 94% 100%, rgba(246, 156, 216, 0.20), transparent 70%),
    linear-gradient(148deg, var(--ds-hk-glass-a) 0%, var(--ds-hk-glass-b) 54%, var(--ds-hk-glass-c) 100%) !important;
  background-size: 100% 100%, var(--ds-hk-grain-size), 100% 1px, 100% 100%, 320px 220px, 100% 100%, 100% 100%, 100% 100% !important;
  background-repeat: no-repeat, repeat, no-repeat, no-repeat, no-repeat, no-repeat, no-repeat, no-repeat !important;
  background-position: 0 0, 0 0, top center, 0 0, right center, 0 0, 0 0, 0 0 !important;
  border: 1px solid var(--ds-hk-bevel-border) !important;
  -webkit-backdrop-filter: blur(var(--ds-hk-blur-card)) saturate(var(--ds-hk-sat-card));
  backdrop-filter: blur(var(--ds-hk-blur-card)) saturate(var(--ds-hk-sat-card));
}
`;
}
