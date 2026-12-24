// Canonical zero-dependency incremental config patch, sync & feedback semantics (DreamSkin Prism v5.0).
// Shared by studio-daemon, schema.mjs, host/index.mjs, and bundled directly into Studio UI.

export const APP_ENTRY_META_KEYS = Object.freeze([
  'skinEnabled',
  'inheritGlobal',
  'clearOverrides',
  'restoreSavedOverrides',
]);

export const NESTED_CONFIG_GROUPS = Object.freeze([
  'modules',
  'rhine',
  'artScene',
  'autopilot',
  'codeHarmony',
  'hakimi',
  'workbench',
  'telemetry',
  'effortAndPicker',
  'timeline',
  'launchPanel',
  'companions',
  'activityView',
  'sqliteAnalytics',
  'microInteractions',
  'appearance',
  'perMessageBubbleColors',
  'i18nOverrides',
  'userProps',
  'perWallpaperOverrides',
  'frameVariants',
]);

export const SECOND_LEVEL_NESTED_GROUPS = Object.freeze({
  appearance: Object.freeze(['liquidGlass']),
  microInteractions: Object.freeze(['microSlots', 'widgetPrefs', 'categories']),
});

export const RHINE_APPEARANCE_SYNC_KEYS = Object.freeze([
  'enabled',
  'accent',
  'accentColor',
  'base',
  'chatBackground',
  'uiDetails',
  'clickReticle',
]);

export const ART_SCENE_APPEARANCE_SYNC_KEYS = Object.freeze([
  'enabled',
  'themeId',
  'chatBackdrop',
  'dynamic',
  'interactive',
  'quality',
  'resolution',
  'cleanChat',
  'veilOpacity',
]);

export const AUTOPILOT_APPEARANCE_SYNC_KEYS = Object.freeze([
  'enabled',
  'focusOnDiff',
  'focusOnTerminal',
  'circadianShift',
  'batterySaver',
  'focusVeilBoost',
]);

export const CODE_HARMONY_APPEARANCE_SYNC_KEYS = Object.freeze([
  'enabled',
  'strength',
  'minCodeLc',
  'minCommentLc',
  'terminalHarmony',
  'cvdSafeDiff',
]);

export const HAKIMI_APPEARANCE_SYNC_KEYS = Object.freeze([
  'enabled',
  'material',
  'bgBlurLevel',
  'bgDimLevel',
  'sidebarCrystal',
  'composerSnow',
  'peekCat',
  'petLocale',
  'activeGalleryId',
  'activeGalleryVariant',
]);

export const APPEARANCE_SYNC_FIELDS = Object.freeze([
  'skinMode',
  'modules',
  'companionStyle',
  'companionPosition',
  'mascotSpec',
  'prismaticCoat',
  'rimTone',
  'motionTier',
  'ambientIntensity',
  'vividness',
  'fontStyle',
  'textStyle',
  'habitatMode',
  'codeFont',
  'codeLigatures',
  'sidebarCompact',
  'preset',
  'activeWallpaperId',
  'layoutMode',
  'themeMode',
  'colorScheme',
  'accentMode',
  'customAccent',
  'glassSurfaces',
  'glassOpacity',
  'glassBlur',
  'scrimOpacity',
  'cornerStyle',
  'borders',
  'shadows',
  'codeReadabilityMode',
  'vignette',
  'appearance',
  'codexNativeGeometry',
  'lightPreset',
  'darkAuraStyle',
]);

const FORBIDDEN_PROTO_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function isPlainObject(v) {
  return Boolean(v && typeof v === 'object' && !Array.isArray(v));
}

export function cloneJsonSafe(val) {
  if (Array.isArray(val)) return val.map(cloneJsonSafe);
  if (isPlainObject(val)) {
    const out = {};
    for (const k of Object.keys(val)) {
      if (!Object.hasOwn(val, k) || FORBIDDEN_PROTO_KEYS.has(k)) continue;
      if (val[k] !== undefined) out[k] = cloneJsonSafe(val[k]);
    }
    return out;
  }
  return val;
}

/**
 * Pure incremental merge preserving untouched nested siblings, false, 0, and empty strings.
 * Arrays are always replaced as a whole.
 */
export function mergeConfigPatch(baseObj = {}, patchObj = {}) {
  const out = isPlainObject(baseObj) ? cloneJsonSafe(baseObj) : {};
  if (!isPlainObject(patchObj)) return out;

  for (const key of Object.keys(patchObj)) {
    if (!Object.hasOwn(patchObj, key) || FORBIDDEN_PROTO_KEYS.has(key)) continue;
    const val = patchObj[key];
    if (val === undefined) continue;
    if (Array.isArray(val)) {
      out[key] = cloneJsonSafe(val);
      continue;
    }
    if (NESTED_CONFIG_GROUPS.includes(key) && isPlainObject(val)) {
      const prevGroup = isPlainObject(out[key]) ? out[key] : {};
      const nextGroup = cloneJsonSafe(prevGroup);
      const subGroups = SECOND_LEVEL_NESTED_GROUPS[key] || [];
      for (const subKey of Object.keys(val)) {
        if (!Object.hasOwn(val, subKey) || FORBIDDEN_PROTO_KEYS.has(subKey)) continue;
        const subVal = val[subKey];
        if (subVal === undefined) continue;
        if (Array.isArray(subVal)) {
          nextGroup[subKey] = cloneJsonSafe(subVal);
        } else if (subGroups.includes(subKey) && isPlainObject(subVal)) {
          const prevSub = isPlainObject(nextGroup[subKey]) ? nextGroup[subKey] : {};
          nextGroup[subKey] = Object.assign(cloneJsonSafe(prevSub), cloneJsonSafe(subVal));
        } else if (isPlainObject(subVal) && key === 'perWallpaperOverrides') {
          const prevWp = isPlainObject(nextGroup[subKey]) ? nextGroup[subKey] : {};
          nextGroup[subKey] = Object.assign(cloneJsonSafe(prevWp), cloneJsonSafe(subVal));
        } else {
          nextGroup[subKey] = cloneJsonSafe(subVal);
        }
      }
      out[key] = nextGroup;
      continue;
    }
    out[key] = cloneJsonSafe(val);
  }
  return out;
}

/** Strip top-level entry meta flags from sparse app overrides. */
export function stripEntryMetaKeys(raw = {}) {
  if (!isPlainObject(raw)) return {};
  const out = {};
  for (const k of Object.keys(raw)) {
    if (!Object.hasOwn(raw, k) || FORBIDDEN_PROTO_KEYS.has(k)) continue;
    if (APP_ENTRY_META_KEYS.includes(k)) continue;
    if (raw[k] !== undefined) out[k] = cloneJsonSafe(raw[k]);
  }
  return out;
}

/**
 * Canonical single-app entry updater shared by `/api/apps/:id/config`, `/api/v5/config` (appId+patch),
 * and Studio UI optimistic state.
 * - Keeps `skinEnabled` & `inheritGlobal` strictly top-level.
 * - Switching to `inheritGlobal: true` preserves existing `overrides` suspended unless `clearOverrides: true`.
 * - First leaf edit while `inheritGlobal: true` starts a clean sparse override (does NOT silently resurrect old suspended overrides)
 *   unless `restoreSavedOverrides: true` is explicitly passed.
 */
export function applyAppEntryPatch(prevEntry = null, rawPatch = {}) {
  const prev = isPlainObject(prevEntry)
    ? {
        skinEnabled: typeof prevEntry.skinEnabled === 'boolean' ? prevEntry.skinEnabled : true,
        inheritGlobal: typeof prevEntry.inheritGlobal === 'boolean'
          ? prevEntry.inheritGlobal
          : Object.keys(stripEntryMetaKeys(prevEntry.overrides || {})).length === 0,
        overrides: stripEntryMetaKeys(prevEntry.overrides || {}),
      }
    : { skinEnabled: true, inheritGlobal: true, overrides: {} };

  const patch = isPlainObject(rawPatch) ? rawPatch : {};
  const leafPatch = stripEntryMetaKeys(patch);
  const hasLeafChanges = Object.keys(leafPatch).length > 0;
  const clearOverrides = patch.clearOverrides === true;
  const restoreSavedOverrides = patch.restoreSavedOverrides === true;

  const nextSkinEnabled = typeof patch.skinEnabled === 'boolean' ? patch.skinEnabled : prev.skinEnabled;

  let nextInherit = prev.inheritGlobal;
  if (typeof patch.inheritGlobal === 'boolean') {
    nextInherit = patch.inheritGlobal;
  } else if (hasLeafChanges || restoreSavedOverrides) {
    nextInherit = false;
  }

  let nextOverrides;
  if (clearOverrides) {
    nextOverrides = hasLeafChanges && !nextInherit ? mergeConfigPatch({}, leafPatch) : {};
  } else if (nextInherit) {
    // Follow global: keep prior overrides suspended rather than silently deleting them
    nextOverrides = cloneJsonSafe(prev.overrides);
  } else if (prev.inheritGlobal && hasLeafChanges && !restoreSavedOverrides) {
    // First edit while following global: create clean independent sparse override from current appearance
    nextOverrides = mergeConfigPatch({}, leafPatch);
  } else if (hasLeafChanges) {
    nextOverrides = mergeConfigPatch(prev.overrides, leafPatch);
  } else {
    // Switching back to independent plan (restoreSavedOverrides) or toggling skinEnabled only
    nextOverrides = cloneJsonSafe(prev.overrides);
  }

  return {
    skinEnabled: nextSkinEnabled,
    inheritGlobal: nextInherit,
    overrides: stripEntryMetaKeys(nextOverrides),
  };
}

/** Resolve effective merged config view for an app (global + sparse overrides when not inheriting). */
export function resolveMergedAppConfig(store, appId) {
  const g = isPlainObject(store?.global) ? store.global : {};
  const entry = appId && isPlainObject(store?.apps?.[appId]) ? store.apps[appId] : null;
  const base = entry && !entry.inheritGlobal && isPlainObject(entry.overrides)
    ? mergeConfigPatch(g, stripEntryMetaKeys(entry.overrides))
    : cloneJsonSafe(g);
  base.skinEnabled = entry && typeof entry.skinEnabled === 'boolean' ? entry.skinEnabled : true;
  base.inheritGlobal = entry ? Boolean(entry.inheritGlobal) : true;
  return base;
}

/**
 * Unified explicit Rhine enabled resolver across Studio UI, host microkernel, and DSH plugin.
 * Explicit `rhine.enabled === false` is ALWAYS honored even when `skinMode === 'rhine-lab'`.
 */
export function resolveExplicitRhineEnabled(cfg = {}, rawExplicitRhine = null) {
  const explicitObj = isPlainObject(rawExplicitRhine)
    ? rawExplicitRhine
    : (isPlainObject(cfg?.rhine) ? cfg.rhine : null);
  if (explicitObj && typeof explicitObj.enabled === 'boolean') {
    return explicitObj.enabled;
  }
  return Boolean(cfg && cfg.skinMode === 'rhine-lab');
}

/**
 * Unified explicit Art Scene (WebGL2 live canvas) enabled resolver across Studio UI, host microkernel, and DSH plugin.
 * Explicit `artScene.enabled === false` is ALWAYS honored even when `skinMode === 'art-canvas'`.
 */
export function resolveExplicitArtSceneEnabled(cfg = {}, rawExplicitArt = null) {
  const explicitObj = isPlainObject(rawExplicitArt)
    ? rawExplicitArt
    : (isPlainObject(cfg?.artScene) ? cfg.artScene : null);
  if (explicitObj && typeof explicitObj.enabled === 'boolean') {
    return explicitObj.enabled;
  }
  return Boolean(cfg && cfg.skinMode === 'art-canvas');
}

/**
 * Build cross-app appearance sync patch from source effective config.
 * Syncs Rhine appearance fields while preserving target identity, boot/resume behavior, sound, and pause state
 * unless explicitly requested via opts.
 */
export function buildAppearanceSyncPatch(sourceEff = {}, opts = {}) {
  const snap = {};
  for (const k of APPEARANCE_SYNC_FIELDS) {
    if (sourceEff[k] !== undefined) snap[k] = cloneJsonSafe(sourceEff[k]);
  }
  if (isPlainObject(sourceEff.rhine)) {
    const rhSnap = {};
    for (const rk of RHINE_APPEARANCE_SYNC_KEYS) {
      if (sourceEff.rhine[rk] !== undefined) rhSnap[rk] = cloneJsonSafe(sourceEff.rhine[rk]);
    }
    if (opts.includeRhineIdentity) {
      for (const ik of ['identity', 'identityId', 'accessLevel', 'rhineCode', 'rhineTitle', 'rhineSubtitle']) {
        if (sourceEff.rhine[ik] !== undefined) rhSnap[ik] = cloneJsonSafe(sourceEff.rhine[ik]);
      }
    }
    if (opts.includeRhineBoot) {
      for (const bk of ['splashEnabled', 'splashStyle', 'rhineExit', 'rhineDuration', 'resumeEffect', 'sound', 'soundVolume']) {
        if (sourceEff.rhine[bk] !== undefined) rhSnap[bk] = cloneJsonSafe(sourceEff.rhine[bk]);
      }
    }
    snap.rhine = rhSnap;
  }
  if (isPlainObject(sourceEff.artScene)) {
    const artSnap = {};
    for (const ak of ART_SCENE_APPEARANCE_SYNC_KEYS) {
      if (sourceEff.artScene[ak] !== undefined) artSnap[ak] = cloneJsonSafe(sourceEff.artScene[ak]);
    }
    snap.artScene = artSnap;
  }
  if (isPlainObject(sourceEff.autopilot)) {
    const apSnap = {};
    for (const apk of AUTOPILOT_APPEARANCE_SYNC_KEYS) {
      if (sourceEff.autopilot[apk] !== undefined) apSnap[apk] = cloneJsonSafe(sourceEff.autopilot[apk]);
    }
    snap.autopilot = apSnap;
  }
  if (isPlainObject(sourceEff.codeHarmony)) {
    const chSnap = {};
    for (const chk of CODE_HARMONY_APPEARANCE_SYNC_KEYS) {
      if (sourceEff.codeHarmony[chk] !== undefined) chSnap[chk] = cloneJsonSafe(sourceEff.codeHarmony[chk]);
    }
    snap.codeHarmony = chSnap;
  }
  if (isPlainObject(sourceEff.hakimi)) {
    const hkSnap = {};
    for (const hkk of HAKIMI_APPEARANCE_SYNC_KEYS) {
      if (sourceEff.hakimi[hkk] !== undefined) hkSnap[hkk] = cloneJsonSafe(sourceEff.hakimi[hkk]);
    }
    if (opts.includeHakimiBoot) {
      for (const bk of ['splashMode', 'petSound', 'contextCompactBar', 'fileRevealMenu', 'starlightEffort']) {
        if (sourceEff.hakimi[bk] !== undefined) hkSnap[bk] = cloneJsonSafe(sourceEff.hakimi[bk]);
      }
    }
    snap.hakimi = hkSnap;
  }
  return snap;
}

/**
 * Produce unambiguous user-facing feedback distinguishing saved vs applied vs yielded vs paused vs failed.
 * Strict precedence: saveFailed -> yielded -> paused -> notConnected -> applyFailed -> applied.
 */
export function formatApplyFeedback({
  appName = '',
  saveOk = true,
  saveError = '',
  skinEnabled = true,
  applyResult = null,
  applyAttempted = false,
} = {}) {
  const name = String(appName || '当前软件');
  if (!saveOk) {
    return {
      kind: 'save-failed',
      text: saveError ? `保存失败（${saveError}），已恢复上次保存的值` : '保存失败，已恢复上次保存的值',
    };
  }
  if (applyResult && (applyResult.yielded || applyResult.reason === 'external-plugin-conflict' || applyResult.reason === 'coexist-yield')) {
    return {
      kind: 'yielded',
      text: `已保存。${name} 正由其他换肤插件管理`,
    };
  }
  if (skinEnabled === false || (applyResult && applyResult.reason === 'disabled')) {
    return {
      kind: 'paused',
      text: `已保存。${name} 当前仍处于暂停状态`,
    };
  }
  if (!applyAttempted || !applyResult) {
    return {
      kind: 'saved',
      text: `已保存 · ${name}`,
    };
  }
  if (
    applyResult.skipped ||
    applyResult.reason === 'not-debuggable' ||
    applyResult.reason === 'not-running' ||
    applyResult.reason === 'dsh-plugin-disabled'
  ) {
    return {
      kind: 'not-connected',
      text: `已保存。打开 ${name} 后自动生效`,
    };
  }
  if (applyResult.ok === false || applyResult.error) {
    return {
      kind: 'apply-failed',
      text: `设置已保存，应用到 ${name} 失败，可重试`,
    };
  }
  return {
    kind: 'applied',
    text: `已应用到 ${name}`,
  };
}
