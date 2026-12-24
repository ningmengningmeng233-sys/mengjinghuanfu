// DreamSkin Prism v5.0 — Unified Host Shadow DOM Prism Dock (Ch20 Absorbed).
// Features:
//  - Shadow DOM isolated right-side workbench (`#agy-prism-dock-host`), collapsible & pinnable (`prismDockPinned`)
//  - 3 core tabs (`appearance`, `workspace`, `system`) + 3 hideable extension tabs (`wallpaper`, `mascot`, `ai`) via `hiddenDockTabs`
//  - Independent `settingsLanguage` vs display `language`, dual Latin/CJK font pickers, 3-zone+terminal fonts
//  - Panel layout alignment (`panelLayout`: natural/matched), `density`, `panelShadow`, `panelAnimation`, `panelTransparency`
//  - Live `--lg-*` Liquid Glass controls & 100% native micro-interactions inside Shadow DOM
//  - ZERO direct host web-storage / cookie / external network calls

(function (root, factory) {
  var api = factory(root);
  if (root) root.__agPrismDock = api;
  if (typeof window !== 'undefined' && window && window !== root) window.__agPrismDock = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : window, function (G) {
  'use strict';

  var CORE_TABS = Object.freeze(['appearance', 'workspace', 'system']);
  var OPTIONAL_TABS = Object.freeze(['wallpaper', 'mascot', 'ai']);
  var ALL_TABS = Object.freeze(['appearance', 'wallpaper', 'workspace', 'mascot', 'ai', 'system']);

  var DOCK_COPY = {
    'zh-CN': {
      dockTitle: '梦境棱镜工作台',
      tabAppearance: '外观与液态玻璃',
      tabWallpaper: '壁纸与光学',
      tabWorkspace: '工作区与字体',
      tabMascot: '桌宠与微交互',
      tabAi: '模型与推理条',
      tabSystem: '系统与同步',
      pin: '钉选侧栏',
      unpin: '取消钉选',
      close: '收起 (Esc)',
      searchPlaceholder: '搜索设置项…',
      settingsLanguage: '设置界面语言',
      displayLanguage: '宿主显示语言',
      latinFont: '英文字体',
      cjkFont: '中文字体',
      fontPreset: '混排字体方案',
      panelLayout: '面板高度对齐',
      density: '排版密度',
      panelShadow: '面板投影',
      panelAnimation: '渐显动画',
      panelTransparency: '面板透明度',
      glassMaterial: '玻璃材质风格',
      lgBlur: '模糊半径 (--lg-blur)',
      lgBend: '边缘折射 (--lg-glass-bend)',
      lgDispersion: '边缘色散 (--lg-glass-dispersion)',
      lgRimShine: '边缘亮光 (--lg-rim-shine)',
      cornerShape: '边角形态 (--lg-corner-shape)',
      pressStretch: '按压随动拉伸 (--lg-press-stretch)',
      refraction: '折射性能护栏',
      hiddenTabs: '隐藏拓展页签',
      microSlotPreview: '原生微交互控件（100% 启用）',
      uiFont: '界面字体',
      chatFont: '对话字体',
      codeFont: '代码字体',
      terminalFont: '终端字体',
      wallpaperLayer: '壁纸层渲染',
      admireMode: 'Admire 无遮挡赏图',
      blueNoiseDeband: 'BlueNoise 蓝噪去色带',
      mascotSpec: '桌宠形态',
      mascotSize: '桌宠大小',
      mascotWinterCoat: '冬季毛衣冬装',
      mascotDesktopFloat: '桌面独立悬浮',
      thoughtTranslation: '思考流实时翻译',
      inputPrediction: '输入预测补全',
      promptPolish: '提示词智能润色',
      thoughtBarTheme: '3D 推理条风格',
    },
    en: {
      dockTitle: 'DreamSkin Prism Dock',
      tabAppearance: 'Appearance & Glass',
      tabWallpaper: 'Wallpaper & Optics',
      tabWorkspace: 'Workspace & Fonts',
      tabMascot: 'Mascot & Micro FX',
      tabAi: 'Models & Effort',
      tabSystem: 'System & Sync',
      pin: 'Pin Dock',
      unpin: 'Unpin Dock',
      close: 'Collapse (Esc)',
      searchPlaceholder: 'Search settings…',
      settingsLanguage: 'Settings Language',
      displayLanguage: 'Host Display Language',
      latinFont: 'Latin Font',
      cjkFont: 'CJK Font',
      fontPreset: 'Font Pair Preset',
      panelLayout: 'Panel Alignment',
      density: 'Density',
      panelShadow: 'Panel Shadow',
      panelAnimation: 'Reveal Animation',
      panelTransparency: 'Panel Transparency',
      glassMaterial: 'Glass Material',
      lgBlur: 'Backdrop Blur (--lg-blur)',
      lgBend: 'Rim Bend (--lg-glass-bend)',
      lgDispersion: 'Dispersion (--lg-glass-dispersion)',
      lgRimShine: 'Rim Shine (--lg-rim-shine)',
      cornerShape: 'Corner Shape (--lg-corner-shape)',
      pressStretch: 'Press Stretch (--lg-press-stretch)',
      refraction: 'Refraction Guard',
      hiddenTabs: 'Hidden Extension Tabs',
      microSlotPreview: 'Native Micro Controls (100% Active)',
      uiFont: 'UI Font',
      chatFont: 'Chat Font',
      codeFont: 'Code Font',
      terminalFont: 'Terminal Font',
      wallpaperLayer: 'Wallpaper Layer',
      admireMode: 'Admire View Mode',
      blueNoiseDeband: 'BlueNoise Debanding',
      mascotSpec: 'Mascot Spec',
      mascotSize: 'Mascot Size',
      mascotWinterCoat: 'Winter Sweater',
      mascotDesktopFloat: 'Desktop Floating Pet',
      thoughtTranslation: 'Thought Stream Translate',
      inputPrediction: 'Input Prediction',
      promptPolish: 'Prompt Polish',
      thoughtBarTheme: '3D Thought Bar Style',
    },
  };

  var DEFAULT_DOCK_CONFIG = Object.freeze({
    language: 'zh-CN',
    settingsLanguage: 'zh-CN',
    fontFamily: 'sourceHan',
    customLatinFont: '',
    customCjkFont: '',
    uiFont: 'default',
    chatFont: 'default',
    codeFont: 'default',
    terminalFont: 'default',
    panelLayout: 'natural',
    density: 'compact',
    panelShadow: 'rich',
    panelAnimation: 'fast',
    panelTransparency: 0,
    admireMode: false,
    blueNoiseDeband: true,
    modules: Object.freeze({
      wallpaperLayer: true,
      glassLayer: true,
      pixelCompanion: true,
    }),
    companions: Object.freeze({
      mascotSpec: 'crab',
      mascotSize: 48,
      mascotWinterCoat: false,
      mascotDesktopFloat: false,
    }),
    ai: Object.freeze({
      thoughtTranslation: true,
      inputPrediction: true,
      promptPolish: false,
      thoughtBarTheme: 'prism-aurora',
    }),
    workbench: Object.freeze({
      prismDock: true,
      prismDockPinned: false,
      hiddenDockTabs: [],
    }),
    appearance: Object.freeze({
      liquidGlass: Object.freeze({
        glassMaterial: 'liquid-glass',
        tint: 'auto',
        blur: 14,
        bend: 0.45,
        depth: 0.35,
        dispersion: 0.35,
        zoom: 1.0,
        rimShine: 0.72,
        cornerShape: 'squircle',
        pressStretch: 'normal',
        refraction: 'auto',
      }),
    }),
    microInteractions: Object.freeze({
      enabled: true,
      microSlots: Object.freeze({
        switch: 'ink-switch',
        tabs: 'leaf-tabs',
        slider: 'notch-slider',
        loader: 'tide-ring',
      }),
    }),
  });

  function normalizeLangKey(raw) {
    var s = String(raw || 'zh-CN').toLowerCase();
    return s.indexOf('en') === 0 ? 'en' : 'zh-CN';
  }

  function cloneConfig(src) {
    try { return JSON.parse(JSON.stringify(src || {})); } catch (_) { return {}; }
  }

  function mergeDeep(base, patch) {
    var out = cloneConfig(base);
    if (!patch || typeof patch !== 'object') return out;
    Object.keys(patch).forEach(function (k) {
      var pv = patch[k];
      if (pv && typeof pv === 'object' && !Array.isArray(pv) && out[k] && typeof out[k] === 'object' && !Array.isArray(out[k])) {
        out[k] = mergeDeep(out[k], pv);
      } else {
        out[k] = pv;
      }
    });
    return out;
  }

  function buildDockShadowCss() {
    return [
      ':host {',
      '  position: fixed; top: 0; right: 0; bottom: 0; z-index: 2147483640;',
      '  display: block; font-size: 13px; color: var(--ink-primary, #eef2ff);',
      '  --rail-width: 46px;',
      '  --dock-width: clamp(360px, 410px, 540px);',
      '  --lg-glass: rgba(19, 24, 34, 0.76);',
      '  --lg-blur: 14px;',
      '  --lg-glass-bend: 0.45;',
      '  --lg-glass-dispersion: 0.35;',
      '  --lg-rim-shine: 0.72;',
      '  --lg-corner-shape: squircle;',
      '  --lg-press-stretch: 1.018;',
      '  --lg-on: #58a6ff;',
      '  --lg-off: rgba(255, 255, 255, 0.16);',
      '  --lg-foreground: #f2f5fa;',
      '}',
      ':host([data-dock-open="0"]) { display: none !important; }',
      ':host([data-density="compact"]) .dock-main { gap: 8px; padding: 10px; }',
      ':host([data-density="standard"]) .dock-main { gap: 12px; padding: 14px; }',
      ':host([data-density="spacious"]) .dock-main { gap: 16px; padding: 18px; }',
      ':host([data-panel-shadow="none"]) .prism-dock { box-shadow: none; }',
      ':host([data-panel-shadow="subtle"]) .prism-dock { box-shadow: -8px 0 24px rgba(0, 0, 0, 0.24); }',
      ':host([data-panel-shadow="rich"]) .prism-dock { box-shadow: -14px 0 46px rgba(0, 0, 0, 0.52); }',
      ':host([data-panel-animation="none"]) .prism-dock { transition: none !important; }',
      ':host([data-panel-animation="slow"]) .prism-dock { transition: transform 360ms cubic-bezier(0.22, 1, 0.36, 1), opacity 300ms ease; }',
      ':host([data-panel-animation="fast"]) .prism-dock { transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), opacity 150ms ease; }',
      ':host([data-panel-layout="matched"]) .prism-dock { top: 8px; bottom: 8px; right: 8px; border-radius: 16px; }',
      '.prism-dock {',
      '  position: fixed; top: 0; right: 0; bottom: 0; width: var(--dock-width);',
      '  display: grid; grid-template-columns: 1fr var(--rail-width); grid-template-rows: auto 1fr;',
      '  background: var(--lg-glass);',
      '  backdrop-filter: blur(var(--lg-blur)) saturate(1.25);',
      '  -webkit-backdrop-filter: blur(var(--lg-blur)) saturate(1.25);',
      '  border-left: 1px solid rgba(255, 255, 255, calc(0.10 + var(--lg-rim-shine, 0.5) * 0.25));',
      '}',
      '.dock-head { grid-column: 1 / 2; padding: 12px 14px; border-bottom: 1px solid rgba(255,255,255,0.08); display: flex; flex-direction: column; gap: 8px; }',
      '.dock-head-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }',
      '.dock-title { margin: 0; font-size: 14px; font-weight: 700; }',
      '.dock-head-actions { display: inline-flex; gap: 6px; }',
      '.dock-rail { grid-column: 2 / 3; grid-row: 1 / 3; border-left: 1px solid rgba(255,255,255,0.08); display: flex; flex-direction: column; align-items: center; padding: 10px 4px; gap: 6px; }',
      '.rail-btn { width: 34px; height: 34px; border-radius: 9px; border: 1px solid transparent; background: transparent; color: inherit; cursor: pointer; font-size: 12px; display: grid; place-items: center; }',
      '.rail-btn.is-active { background: rgba(88, 166, 255, 0.2); border-color: rgba(88, 166, 255, 0.48); }',
      '.rail-btn.is-hidden-module { display: none; }',
      '.dock-main { grid-column: 1 / 2; grid-row: 2 / 3; overflow-y: auto; display: flex; flex-direction: column; }',
      '.dock-group { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.09); border-radius: 12px; padding: 11px 12px; display: flex; flex-direction: column; gap: 9px; }',
      '.dock-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }',
      '.dock-btn { padding: 5px 10px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.16); background: rgba(255,255,255,0.08); color: inherit; cursor: pointer; font-size: 12px; transition: transform 140ms cubic-bezier(0.32,0.72,0,1); }',
      '.dock-btn[data-press-stretch="normal"]:active { transform: scale(var(--lg-press-stretch, 1.018)); }',
      '.dock-switch { position: relative; width: 40px; height: 22px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.2); background: var(--lg-off); cursor: pointer; padding: 0; }',
      '.dock-switch[aria-checked="true"] { background: var(--lg-on); }',
      '.dock-switch .thumb { position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 50%; background: #fff; transition: transform 180ms cubic-bezier(0.32,0.72,0,1); }',
      '.dock-switch[aria-checked="true"] .thumb { transform: translateX(18px); }',
      '.dock-seg { display: inline-flex; padding: 2px; border-radius: 9px; background: rgba(0,0,0,0.25); gap: 2px; }',
      '.dock-seg button { border: 0; background: transparent; color: inherit; padding: 4px 8px; border-radius: 7px; font-size: 11px; cursor: pointer; }',
      '.dock-seg button.is-active { background: rgba(88,166,255,0.28); font-weight: 600; }',
      '.dock-input, .dock-select { max-width: 158px; padding: 4px 8px; border-radius: 7px; border: 1px solid rgba(255,255,255,0.16); background: rgba(0,0,0,0.28); color: inherit; font-size: 12px; }',
      '.dock-range { width: 128px; accent-color: var(--lg-on, #58a6ff); }',
      '@media (prefers-reduced-transparency: reduce) { .prism-dock { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; background: #141820 !important; } }',
      '@media (prefers-reduced-motion: reduce) { .prism-dock, .dock-btn, .dock-switch .thumb { transition: none !important; } }',
    ].join('\n');
  }

  function createDockShell(io) {
    io = io || {};
    var W = io.window || (typeof window !== 'undefined' ? window : G);
    var D = io.document || (W && W.document) || (typeof document !== 'undefined' ? document : null);
    var onPatch = typeof io.onPatch === 'function' ? io.onPatch : null;

    var config = mergeDeep(DEFAULT_DOCK_CONFIG, io.config || {});
    var state = {
      open: Boolean(io.open),
      pinned: Boolean(config.workbench && config.workbench.prismDockPinned),
      activeTab: ALL_TABS.indexOf(io.tab) >= 0 ? io.tab : 'appearance',
      lastCoreTab: 'appearance',
      searchQuery: '',
      destroyed: false,
    };

    var host = null;
    var shadow = null;
    var dockEl = null;
    var mainEl = null;
    var titleEl = null;
    var styleEl = null;
    var railButtons = new Map();
    var cleanups = [];

    function t(key) {
      var langKey = normalizeLangKey(config.settingsLanguage || config.language);
      var dict = DOCK_COPY[langKey] || DOCK_COPY['zh-CN'];
      return dict[key] || DOCK_COPY['zh-CN'][key] || key;
    }

    function getHiddenTabs() {
      var raw = (config.workbench && config.workbench.hiddenDockTabs) || [];
      var set = new Set();
      if (Array.isArray(raw)) {
        raw.forEach(function (tab) {
          if (OPTIONAL_TABS.indexOf(tab) >= 0) set.add(tab);
        });
      }
      return set;
    }

    function applyHostTokens() {
      if (!host) return;
      var lg = (config.appearance && config.appearance.liquidGlass) || {};
      var transparency = Math.max(0, Math.min(100, Number(config.panelTransparency || 0)));
      var baseAlpha = Math.max(0.28, Math.min(0.96, 0.88 - transparency * 0.0055));
      var effectiveTint = lg.tint && lg.tint !== 'auto'
        ? lg.tint
        : 'rgba(19, 24, 34, ' + baseAlpha.toFixed(2) + ')';

      host.setAttribute('data-dock-open', state.open ? '1' : '0');
      host.setAttribute('data-dock-pinned', state.pinned ? '1' : '0');
      host.setAttribute('data-panel-layout', String(config.panelLayout || 'natural'));
      host.setAttribute('data-density', String(config.density || 'compact'));
      host.setAttribute('data-panel-shadow', String(config.panelShadow || 'rich'));
      host.setAttribute('data-panel-animation', String(config.panelAnimation || 'fast'));
      host.setAttribute('data-settings-lang', normalizeLangKey(config.settingsLanguage));
      host.setAttribute('data-display-lang', normalizeLangKey(config.language));
      host.setAttribute('data-prism-refraction', lg.refraction === 'off' ? 'off' : 'on');

      if (host.style && typeof host.style.setProperty === 'function') {
        host.style.setProperty('--lg-glass', effectiveTint);
        host.style.setProperty('--lg-blur', String(lg.blur ?? 14) + 'px');
        host.style.setProperty('--lg-glass-bend', String(lg.bend ?? 0.45));
        host.style.setProperty('--lg-glass-depth', String(lg.depth ?? 0.35));
        host.style.setProperty('--lg-glass-dispersion', String(lg.dispersion ?? 0.35));
        host.style.setProperty('--lg-glass-zoom', String(lg.zoom ?? 1.0));
        host.style.setProperty('--lg-rim-shine', String(lg.rimShine ?? 0.72));
        host.style.setProperty('--lg-corner-shape', String(lg.cornerShape || 'squircle'));
        host.style.setProperty('--lg-press-stretch', lg.pressStretch === 'none' ? '1' : '1.018');
        if (config.customLatinFont || config.customCjkFont) {
          var fam = [config.customLatinFont, config.customCjkFont, 'sans-serif'].filter(Boolean).join(', ');
          host.style.setProperty('font-family', fam);
        }
      }
    }

    function patchConfig(patch) {
      config = mergeDeep(config, patch);
      if (config.workbench && typeof config.workbench.prismDockPinned === 'boolean') {
        state.pinned = config.workbench.prismDockPinned;
      }
      var hidden = getHiddenTabs();
      if (hidden.has(state.activeTab) && CORE_TABS.indexOf(state.activeTab) < 0) {
        state.activeTab = state.lastCoreTab || 'appearance';
      }
      applyHostTokens();
      renderMain();
      if (onPatch) {
        try { onPatch(cloneConfig(patch), cloneConfig(config)); } catch (_) {}
      }
      if (W && typeof W.__agPrismSetting === 'function') {
        try { W.__agPrismSetting(JSON.stringify({ action: 'patch-batch', entries: patch })); } catch (_) {}
      }
      return cloneConfig(config);
    }

    function el(tag, attrs, children) {
      if (!D || typeof D.createElement !== 'function') return null;
      var node = D.createElement(tag);
      if (attrs) {
        Object.keys(attrs).forEach(function (k) {
          var v = attrs[k];
          if (k === 'text') node.textContent = String(v);
          else if (k.indexOf('on') === 0 && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
          else if (v !== undefined && v !== null) node.setAttribute(k, String(v));
        });
      }
      if (Array.isArray(children)) {
        children.forEach(function (ch) { if (ch) node.appendChild(ch); });
      }
      return node;
    }

    function makeSeg(items, currentVal, onPick) {
      var lg = (config.appearance && config.appearance.liquidGlass) || {};
      var wrap = el('div', { class: 'dock-seg ds-lg-segment', 'data-skin': 'liquid-glass', 'data-press-stretch': lg.pressStretch === 'none' ? 'none' : 'normal' });
      items.forEach(function (it) {
        var active = it.value === currentVal;
        var btn = el('button', {
          type: 'button',
          class: 'ds-lg-seg-item' + (active ? ' is-active' : ''),
          text: it.label,
          onClick: function () { onPick(it.value); },
        });
        wrap.appendChild(btn);
      });
      return wrap;
    }

    function makeSwitch(checked, label, onToggle) {
      var lg = (config.appearance && config.appearance.liquidGlass) || {};
      var sw = el('button', {
        type: 'button',
        class: 'dock-switch ds-lg-switch',
        role: 'switch',
        'aria-checked': checked ? 'true' : 'false',
        'aria-label': label,
        'data-skin': 'liquid-glass',
        'data-press-stretch': lg.pressStretch === 'none' ? 'none' : 'normal',
        onClick: function () { onToggle(!checked); },
      }, [el('span', { class: 'thumb ds-lg-thumb' })]);
      return sw;
    }

    function makeInput(val, placeholder, fieldName, onCommit) {
      var inp = el('input', {
        type: 'text',
        class: 'dock-input',
        value: val || '',
        placeholder: placeholder || '',
        'data-dock-field': fieldName,
      });
      if (inp) {
        inp.value = val || '';
        inp.addEventListener('change', function () { onCommit(inp.value); });
      }
      return inp;
    }

    function makeSelect(options, currentVal, fieldName, onPick) {
      var sel = el('select', { class: 'dock-select', 'data-dock-field': fieldName });
      if (sel) {
        options.forEach(function (opt) {
          var o = el('option', { value: opt.value, text: opt.label });
          if (opt.value === currentVal) o.setAttribute('selected', 'selected');
          sel.appendChild(o);
        });
        sel.value = currentVal;
        sel.addEventListener('change', function () { onPick(sel.value); });
      }
      return sel;
    }

    function makeRange(min, max, step, val, fieldName, onChange) {
      var r = el('input', {
        type: 'range',
        class: 'dock-range',
        min: String(min),
        max: String(max),
        step: String(step),
        value: String(val),
        'data-dock-field': fieldName,
      });
      if (r) {
        r.value = String(val);
        r.addEventListener('change', function () { onChange(Number(r.value)); });
      }
      return r;
    }

    function renderMain() {
      if (!mainEl || !D) return;
      mainEl.textContent = '';
      var hidden = getHiddenTabs();
      railButtons.forEach(function (btn, id) {
        var isHid = CORE_TABS.indexOf(id) < 0 && hidden.has(id);
        btn.classList?.toggle?.('is-hidden-module', isHid);
        btn.classList?.toggle?.('is-active', id === state.activeTab);
        btn.setAttribute('aria-selected', id === state.activeTab ? 'true' : 'false');
      });
      if (titleEl) {
        var mapKey = 'tab' + state.activeTab.charAt(0).toUpperCase() + state.activeTab.slice(1);
        titleEl.textContent = t(mapKey);
      }

      var lg = (config.appearance && config.appearance.liquidGlass) || {};
      var card = el('div', { class: 'dock-group' });
      if (state.activeTab === 'appearance') {
        card.appendChild(el('div', { class: 'dock-row' }, [
          el('span', { text: t('glassMaterial') }),
          makeSeg([
            { value: 'classic-frost', label: 'Frost' },
            { value: 'liquid-glass', label: 'Liquid' },
            { value: 'clear-lens', label: 'Clear' },
          ], lg.glassMaterial || 'liquid-glass', function (v) {
            patchConfig({ appearance: { liquidGlass: { glassMaterial: v } } });
          }),
        ]));
        card.appendChild(el('div', { class: 'dock-row' }, [
          el('span', { text: t('cornerShape') }),
          makeSeg([
            { value: 'squircle', label: 'Squircle' },
            { value: 'round', label: 'Round' },
          ], lg.cornerShape || 'squircle', function (v) {
            patchConfig({ appearance: { liquidGlass: { cornerShape: v } } });
          }),
        ]));
        card.appendChild(el('div', { class: 'dock-row' }, [
          el('span', { text: t('pressStretch') }),
          makeSwitch(lg.pressStretch !== 'none', t('pressStretch'), function (on) {
            patchConfig({ appearance: { liquidGlass: { pressStretch: on ? 'normal' : 'none' } } });
          }),
        ]));
        card.appendChild(el('div', { class: 'dock-row' }, [
          el('span', { text: t('refraction') }),
          makeSeg([
            { value: 'auto', label: 'Auto' },
            { value: 'on', label: 'On' },
            { value: 'off', label: 'Off' },
          ], lg.refraction || 'auto', function (v) {
            patchConfig({ appearance: { liquidGlass: { refraction: v } } });
          }),
        ]));
        card.appendChild(el('div', { class: 'dock-row' }, [
          el('span', { text: t('lgBlur') }),
          makeRange(0, 32, 1, lg.blur ?? 14, 'liquidGlass.blur', function (v) {
            patchConfig({ appearance: { liquidGlass: { blur: v } } });
          }),
        ]));
        card.appendChild(el('div', { class: 'dock-row' }, [
          el('span', { text: t('lgBend') }),
          makeRange(0, 1, 0.05, lg.bend ?? 0.45, 'liquidGlass.bend', function (v) {
            patchConfig({ appearance: { liquidGlass: { bend: v } } });
          }),
        ]));
        card.appendChild(el('div', { class: 'dock-row' }, [
          el('span', { text: t('lgRimShine') }),
          makeRange(0, 1, 0.05, lg.rimShine ?? 0.72, 'liquidGlass.rimShine', function (v) {
            patchConfig({ appearance: { liquidGlass: { rimShine: v } } });
          }),
        ]));
      } else if (state.activeTab === 'workspace') {
        card.appendChild(el('div', { class: 'dock-row' }, [
          el('span', { text: t('settingsLanguage') }),
          makeSeg([
            { value: 'zh-CN', label: '简体中文' },
            { value: 'en', label: 'English' },
          ], normalizeLangKey(config.settingsLanguage), function (v) {
            patchConfig({ settingsLanguage: v });
          }),
        ]));
        card.appendChild(el('div', { class: 'dock-row' }, [
          el('span', { text: t('displayLanguage') }),
          makeSeg([
            { value: 'zh-CN', label: '中文' },
            { value: 'en', label: 'EN' },
          ], normalizeLangKey(config.language), function (v) {
            patchConfig({ language: v });
          }),
        ]));
        card.appendChild(el('div', { class: 'dock-row' }, [
          el('span', { text: t('panelLayout') }),
          makeSeg([
            { value: 'natural', label: 'Natural' },
            { value: 'matched', label: 'Matched' },
          ], config.panelLayout || 'natural', function (v) {
            patchConfig({ panelLayout: v });
          }),
        ]));
        card.appendChild(el('div', { class: 'dock-row' }, [
          el('span', { text: t('density') }),
          makeSeg([
            { value: 'compact', label: 'Compact' },
            { value: 'standard', label: 'Std' },
            { value: 'spacious', label: 'Wide' },
          ], config.density || 'compact', function (v) {
            patchConfig({ density: v });
          }),
        ]));
        card.appendChild(el('div', { class: 'dock-row' }, [
          el('span', { text: t('panelShadow') }),
          makeSeg([
            { value: 'none', label: 'None' },
            { value: 'subtle', label: 'Subtle' },
            { value: 'rich', label: 'Rich' },
          ], config.panelShadow || 'rich', function (v) {
            patchConfig({ panelShadow: v });
          }),
        ]));
        card.appendChild(el('div', { class: 'dock-row' }, [
          el('span', { text: t('panelAnimation') }),
          makeSeg([
            { value: 'none', label: 'Off' },
            { value: 'slow', label: 'Slow' },
            { value: 'fast', label: 'Fast' },
          ], config.panelAnimation || 'fast', function (v) {
            patchConfig({ panelAnimation: v });
          }),
        ]));
        card.appendChild(el('div', { class: 'dock-row' }, [
          el('span', { text: t('fontPreset') }),
          makeSeg([
            { value: 'sourceHan', label: '思源' },
            { value: 'googleSans', label: 'Google' },
            { value: 'system', label: '系统' },
          ], config.fontFamily || 'sourceHan', function (v) {
            patchConfig({ fontFamily: v });
          }),
        ]));
        card.appendChild(el('div', { class: 'dock-row' }, [
          el('span', { text: t('latinFont') }),
          makeInput(config.customLatinFont || '', 'Inter / JetBrains Mono', 'customLatinFont', function (v) {
            patchConfig({ customLatinFont: v });
          }),
        ]));
        card.appendChild(el('div', { class: 'dock-row' }, [
          el('span', { text: t('cjkFont') }),
          makeInput(config.customCjkFont || '', 'Source Han Sans SC', 'customCjkFont', function (v) {
            patchConfig({ customCjkFont: v });
          }),
        ]));
        var fontChoices = [
          { value: 'default', label: '默认 / Default' },
          { value: 'Inter', label: 'Inter' },
          { value: 'Google Sans', label: 'Google Sans' },
          { value: 'Source Han Sans SC', label: '思源黑体' },
          { value: 'LXGW WenKai', label: '霞鹜文楷' },
          { value: 'JetBrains Mono', label: 'JetBrains Mono' },
          { value: 'Cascadia Code', label: 'Cascadia Code' },
        ];
        card.appendChild(el('div', { class: 'dock-row' }, [
          el('span', { text: t('uiFont') }),
          makeSelect(fontChoices, config.uiFont || 'default', 'uiFont', function (v) { patchConfig({ uiFont: v }); }),
        ]));
        card.appendChild(el('div', { class: 'dock-row' }, [
          el('span', { text: t('chatFont') }),
          makeSelect(fontChoices, config.chatFont || 'default', 'chatFont', function (v) { patchConfig({ chatFont: v }); }),
        ]));
        card.appendChild(el('div', { class: 'dock-row' }, [
          el('span', { text: t('codeFont') }),
          makeSelect(fontChoices, config.codeFont || 'default', 'codeFont', function (v) { patchConfig({ codeFont: v }); }),
        ]));
        card.appendChild(el('div', { class: 'dock-row' }, [
          el('span', { text: t('terminalFont') }),
          makeSelect(fontChoices, config.terminalFont || 'default', 'terminalFont', function (v) { patchConfig({ terminalFont: v }); }),
        ]));
      } else if (state.activeTab === 'wallpaper') {
        var mods = config.modules || {};
        card.appendChild(el('div', { class: 'dock-row' }, [
          el('span', { text: t('wallpaperLayer') }),
          makeSwitch(mods.wallpaperLayer !== false, t('wallpaperLayer'), function (on) {
            patchConfig({ modules: { wallpaperLayer: on } });
          }),
        ]));
        card.appendChild(el('div', { class: 'dock-row' }, [
          el('span', { text: t('admireMode') }),
          makeSwitch(Boolean(config.admireMode), t('admireMode'), function (on) {
            patchConfig({ admireMode: on });
          }),
        ]));
        card.appendChild(el('div', { class: 'dock-row' }, [
          el('span', { text: t('blueNoiseDeband') }),
          makeSwitch(config.blueNoiseDeband !== false, t('blueNoiseDeband'), function (on) {
            patchConfig({ blueNoiseDeband: on });
          }),
        ]));
        card.appendChild(el('div', { class: 'dock-row' }, [
          el('span', { text: t('panelTransparency') }),
          makeRange(0, 80, 2, Number(config.panelTransparency || 0), 'panelTransparency', function (v) {
            patchConfig({ panelTransparency: v });
          }),
        ]));
      } else if (state.activeTab === 'mascot') {
        var comp = config.companions || {};
        card.appendChild(el('div', { class: 'dock-row' }, [
          el('span', { text: t('mascotSpec') }),
          makeSeg([
            { value: 'crab', label: '蟹' },
            { value: 'cat', label: '猫' },
            { value: 'duo', label: '双宠' },
            { value: 'off', label: '关' },
          ], comp.mascotSpec || 'crab', function (v) {
            patchConfig({ companions: { mascotSpec: v } });
          }),
        ]));
        card.appendChild(el('div', { class: 'dock-row' }, [
          el('span', { text: t('mascotSize') }),
          makeRange(24, 88, 2, Number(comp.mascotSize || 48), 'companions.mascotSize', function (v) {
            patchConfig({ companions: { mascotSize: v } });
          }),
        ]));
        card.appendChild(el('div', { class: 'dock-row' }, [
          el('span', { text: t('mascotWinterCoat') }),
          makeSwitch(Boolean(comp.mascotWinterCoat), t('mascotWinterCoat'), function (on) {
            patchConfig({ companions: { mascotWinterCoat: on } });
          }),
        ]));
        card.appendChild(el('div', { class: 'dock-row' }, [
          el('span', { text: t('mascotDesktopFloat') }),
          makeSwitch(Boolean(comp.mascotDesktopFloat), t('mascotDesktopFloat'), function (on) {
            patchConfig({ companions: { mascotDesktopFloat: on } });
          }),
        ]));
      } else if (state.activeTab === 'ai') {
        var aiCfg = config.ai || {};
        card.appendChild(el('div', { class: 'dock-row' }, [
          el('span', { text: t('thoughtTranslation') }),
          makeSwitch(aiCfg.thoughtTranslation !== false, t('thoughtTranslation'), function (on) {
            patchConfig({ ai: { thoughtTranslation: on } });
          }),
        ]));
        card.appendChild(el('div', { class: 'dock-row' }, [
          el('span', { text: t('inputPrediction') }),
          makeSwitch(aiCfg.inputPrediction !== false, t('inputPrediction'), function (on) {
            patchConfig({ ai: { inputPrediction: on } });
          }),
        ]));
        card.appendChild(el('div', { class: 'dock-row' }, [
          el('span', { text: t('promptPolish') }),
          makeSwitch(Boolean(aiCfg.promptPolish), t('promptPolish'), function (on) {
            patchConfig({ ai: { promptPolish: on } });
          }),
        ]));
        card.appendChild(el('div', { class: 'dock-row' }, [
          el('span', { text: t('thoughtBarTheme') }),
          makeSelect([
            { value: 'prism-aurora', label: '棱镜极光' },
            { value: 'prism-crystal', label: '晶透折射' },
            { value: 'prism-pulse', label: '脉冲星轨' },
            { value: 'prism-mercury', label: '液态水银' },
          ], aiCfg.thoughtBarTheme || 'prism-aurora', 'ai.thoughtBarTheme', function (v) {
            patchConfig({ ai: { thoughtBarTheme: v } });
          }),
        ]));
      } else if (state.activeTab === 'system') {
        OPTIONAL_TABS.forEach(function (optTab) {
          var isHidden = hidden.has(optTab);
          card.appendChild(el('div', { class: 'dock-row' }, [
            el('span', { text: t('hiddenTabs') + ': ' + optTab }),
            makeSwitch(isHidden, optTab, function (nextHidden) {
              var nextSet = getHiddenTabs();
              if (nextHidden) nextSet.add(optTab); else nextSet.delete(optTab);
              patchConfig({ workbench: { hiddenDockTabs: Array.from(nextSet) } });
            }),
          ]));
        });
      }
      mainEl.appendChild(card);
    }

    function mountDom() {
      if (!D || !D.body || host) return;
      host = el('div', {
        id: 'agy-prism-dock-host',
        'data-testid': 'ag-prism-dock-host',
        'data-ag-owned': '1',
      });
      shadow = typeof host.attachShadow === 'function' ? host.attachShadow({ mode: 'open' }) : host;
      styleEl = el('style', { text: buildDockShadowCss() });
      shadow.appendChild(styleEl);

      titleEl = el('h2', { class: 'dock-title', text: t('dockTitle') });
      var pinBtn = el('button', {
        type: 'button',
        class: 'dock-btn ds-lg-btn',
        'data-dock-action': 'pin',
        text: state.pinned ? t('unpin') : t('pin'),
        onClick: function () {
          setPinned(!state.pinned);
          pinBtn.textContent = state.pinned ? t('unpin') : t('pin');
        },
      });
      var closeBtn = el('button', {
        type: 'button',
        class: 'dock-btn ds-lg-btn',
        'data-dock-action': 'close',
        text: t('close'),
        onClick: function () { close(); },
      });
      var head = el('div', { class: 'dock-head' }, [
        el('div', { class: 'dock-head-top' }, [
          titleEl,
          el('div', { class: 'dock-head-actions' }, [pinBtn, closeBtn]),
        ]),
      ]);

      mainEl = el('div', { class: 'dock-main', role: 'tabpanel' });
      var rail = el('nav', { class: 'dock-rail', role: 'tablist' });
      ALL_TABS.forEach(function (tabId, idx) {
        var b = el('button', {
          type: 'button',
          class: 'rail-btn',
          role: 'tab',
          'data-tab': tabId,
          text: String(idx + 1),
          onClick: function () { switchTab(tabId); },
        });
        railButtons.set(tabId, b);
        rail.appendChild(b);
      });

      dockEl = el('aside', { class: 'prism-dock', role: 'complementary' }, [head, mainEl, rail]);
      shadow.appendChild(dockEl);
      D.body.appendChild(host);

      if (W && typeof W.addEventListener === 'function') {
        var onKey = function (ev) {
          if (!ev) return;
          if (ev.altKey && ev.shiftKey && String(ev.key || '').toLowerCase() === 'p') {
            toggle();
          } else if (state.open && ev.key === 'Escape') {
            close();
          }
        };
        W.addEventListener('keydown', onKey);
        cleanups.push(function () { W.removeEventListener('keydown', onKey); });
      }
      applyHostTokens();
      renderMain();
    }

    function open(o) {
      if (state.destroyed) return false;
      mountDom();
      if (o && typeof o === 'object' && o.tab && ALL_TABS.indexOf(o.tab) >= 0) {
        switchTab(o.tab);
      }
      state.open = true;
      applyHostTokens();
      renderMain();
      return true;
    }

    function close() {
      state.open = false;
      applyHostTokens();
      return true;
    }

    function toggle(o) {
      return state.open ? close() : open(o);
    }

    function switchTab(tabId) {
      var hidden = getHiddenTabs();
      if (ALL_TABS.indexOf(tabId) < 0) return false;
      if (CORE_TABS.indexOf(tabId) < 0 && hidden.has(tabId)) return false;
      state.activeTab = tabId;
      if (CORE_TABS.indexOf(tabId) >= 0) state.lastCoreTab = tabId;
      renderMain();
      return true;
    }

    function setPinned(nextPinned) {
      state.pinned = Boolean(nextPinned);
      return patchConfig({ workbench: { prismDockPinned: state.pinned } });
    }

    function sync(nextConfig) {
      if (nextConfig && typeof nextConfig === 'object') {
        config = mergeDeep(config, nextConfig);
        if (config.workbench && typeof config.workbench.prismDockPinned === 'boolean') {
          state.pinned = config.workbench.prismDockPinned;
        }
      }
      applyHostTokens();
      renderMain();
      return getState();
    }

    function getState() {
      return {
        open: state.open,
        pinned: state.pinned,
        activeTab: state.activeTab,
        coreTabs: CORE_TABS.slice(),
        optionalTabs: OPTIONAL_TABS.slice(),
        hiddenTabs: Array.from(getHiddenTabs()),
        settingsLanguage: normalizeLangKey(config.settingsLanguage),
        language: normalizeLangKey(config.language),
        panelLayout: config.panelLayout,
        density: config.density,
        panelShadow: config.panelShadow,
        panelAnimation: config.panelAnimation,
        destroyed: state.destroyed,
        config: cloneConfig(config),
      };
    }

    function destroy() {
      state.destroyed = true;
      state.open = false;
      while (cleanups.length) {
        var fn = cleanups.pop();
        try { fn(); } catch (_) {}
      }
      if (host && host.parentNode) {
        try { host.parentNode.removeChild(host); } catch (_) {}
      }
      host = null;
      shadow = null;
      dockEl = null;
      mainEl = null;
    }

    return {
      CORE_TABS: CORE_TABS,
      OPTIONAL_TABS: OPTIONAL_TABS,
      ALL_TABS: ALL_TABS,
      open: open,
      close: close,
      toggle: toggle,
      switchTab: switchTab,
      setPinned: setPinned,
      patchConfig: patchConfig,
      sync: sync,
      getState: getState,
      destroy: destroy,
    };
  }

  return {
    CORE_TABS: CORE_TABS,
    OPTIONAL_TABS: OPTIONAL_TABS,
    ALL_TABS: ALL_TABS,
    DEFAULT_DOCK_CONFIG: DEFAULT_DOCK_CONFIG,
    buildDockShadowCss: buildDockShadowCss,
    createDockShell: createDockShell,
  };
});
