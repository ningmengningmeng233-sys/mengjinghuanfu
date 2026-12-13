(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.__dsMotionThemes9 = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  var CREDIT_NOTICE = '致谢 @小月月horiuchi（9 套 3D 动效风格与推理调参灵感）';

  var MOTION_THEMES_9 = [
    { id: 'chamber', label: '棱镜密室', perspective: 920, tiltDeg: 10, tension: 260, damping: 24, glow: 0.72 },
    { id: 'helix', label: '双螺旋链', perspective: 880, tiltDeg: 12, tension: 290, damping: 22, glow: 0.78 },
    { id: 'orbital', label: '轨道星环', perspective: 960, tiltDeg: 11, tension: 240, damping: 25, glow: 0.68 },
    { id: 'c-matrix', label: '晶体矩阵', perspective: 1040, tiltDeg: 8, tension: 320, damping: 28, glow: 0.64 },
    { id: 'c-louver', label: '百叶折光', perspective: 1100, tiltDeg: 9, tension: 270, damping: 26, glow: 0.55 },
    { id: 'c-spark', label: '晶火花簇', perspective: 820, tiltDeg: 14, tension: 350, damping: 20, glow: 0.90 },
    { id: 'nebula', label: '星云弥散', perspective: 840, tiltDeg: 13, tension: 210, damping: 21, glow: 0.86 },
    { id: 'beam', label: '光束折射', perspective: 1000, tiltDeg: 7, tension: 300, damping: 27, glow: 0.75 },
    { id: 'orb', label: '聚能晶球', perspective: 900, tiltDeg: 15, tension: 250, damping: 19, glow: 0.82 },
  ];

  var MODEL_FAMILY_THEMES = {
    gemini: 'physical',
    claude: 'matrix',
    codex: 'nebula',
  };

  function getMotionTheme(id) {
    for (var i = 0; i < MOTION_THEMES_9.length; i++) {
      if (MOTION_THEMES_9[i].id === id) return MOTION_THEMES_9[i];
    }
    return MOTION_THEMES_9[1]; // default 'helix'
  }

  function createOrchestratorDock(options) {
    var opts = options || {};
    var doc = opts.document || (typeof document !== 'undefined' ? document : null);
    var onChange = typeof opts.onChange === 'function' ? opts.onChange : function () {};
    var activeThemeId = getMotionTheme(opts.themeId || 'helix').id;
    var familyThemes = Object.assign({}, MODEL_FAMILY_THEMES, opts.familyThemes || {});
    var params = Object.assign({}, getMotionTheme(activeThemeId), opts.params || {});

    function applyThemeCss() {
      if (!doc || !doc.documentElement || !doc.documentElement.style) return;
      var s = doc.documentElement.style;
      s.setProperty('--ds-3d-perspective', params.perspective + 'px');
      s.setProperty('--ds-3d-tilt', params.tiltDeg + 'deg');
      s.setProperty('--ds-3d-tension', String(params.tension));
      s.setProperty('--ds-3d-damping', String(params.damping));
      s.setProperty('--ds-3d-glow', String(params.glow));
      doc.documentElement.setAttribute('data-ds-motion-theme', activeThemeId);
      doc.documentElement.setAttribute('data-ds-gemini-theme', familyThemes.gemini);
      doc.documentElement.setAttribute('data-ds-claude-theme', familyThemes.claude);
      doc.documentElement.setAttribute('data-ds-codex-theme', familyThemes.codex);
    }

    function setTheme(id, overrides) {
      activeThemeId = getMotionTheme(id).id;
      params = Object.assign({}, getMotionTheme(activeThemeId), overrides || {});
      applyThemeCss();
      onChange({ orchestrator3dStyle: activeThemeId, params: Object.assign({}, params), familyThemes: Object.assign({}, familyThemes) });
      return params;
    }

    function setParam(paramName, val) {
      if (!paramName) return params;
      params[paramName] = Number(val);
      applyThemeCss();
      onChange({ orchestrator3dStyle: activeThemeId, params: Object.assign({}, params), familyThemes: Object.assign({}, familyThemes) });
      return params;
    }

    function openThemePopover(anchorEl, popoverOnChange) {
      if (!doc || !doc.body) return null;
      var old = doc.getElementById('ds-motion-theme-popover');
      if (old) old.remove();
      var pop = doc.createElement('div');
      pop.setAttribute('id', 'ds-motion-theme-popover');
      pop.setAttribute('class', 'ds-motion-theme-popover');

      function renderPopoverInner() {
        var optionsHtml = MOTION_THEMES_9.map(function (t) {
          return '<button type="button" data-theme-id="' + t.id + '"' + (t.id === activeThemeId ? ' data-active="true"' : '') + '>' + t.label + '</button>';
        }).join('');
        pop.innerHTML =
          '<div class="ds-mtp-hdr"><span>3D 推理条风格</span><span class="ds-mtp-credit">' + CREDIT_NOTICE + '</span></div>' +
          '<div class="ds-mtp-list">' + optionsHtml + '</div>' +
          '<div class="ds-mtp-sliders">' +
          '<label>张力 <input type="range" min="120" max="420" value="' + params.tension + '" data-param="tension" /></label>' +
          '<label>阻尼 <input type="range" min="12" max="40" value="' + params.damping + '" data-param="damping" /></label>' +
          '<label>辉光 <input type="range" min="0" max="1" step="0.05" value="' + params.glow + '" data-param="glow" /></label>' +
          '</div>';
      }

      renderPopoverInner();

      function notify(payload) {
        if (typeof popoverOnChange === 'function') popoverOnChange(payload);
      }

      if (pop.addEventListener) {
        pop.addEventListener('click', function (ev) {
          var btn = ev && ev.target && ev.target.closest ? ev.target.closest('[data-theme-id]') : null;
          if (!btn) return;
          var nextId = btn.getAttribute('data-theme-id');
          var nextParams = setTheme(nextId);
          renderPopoverInner();
          notify({ orchestrator3dStyle: activeThemeId, params: nextParams });
        });
        var handleSlider = function (ev) {
          var tgt = ev && ev.target;
          if (!tgt || !tgt.getAttribute) return;
          var pKey = tgt.getAttribute('data-param');
          if (!pKey) return;
          var nextParams = setParam(pKey, tgt.value);
          notify({ orchestrator3dStyle: activeThemeId, params: nextParams });
        };
        pop.addEventListener('input', handleSlider);
        pop.addEventListener('change', handleSlider);
      }

      if (anchorEl && anchorEl.appendChild) anchorEl.appendChild(pop);
      else doc.body.appendChild(pop);
      return pop;
    }

    function renderDock(capsules) {
      if (!doc || !doc.body) return null;
      var dock = doc.getElementById('ds-orchestrator-dock');
      if (!dock) {
        dock = doc.createElement('div');
        dock.setAttribute('id', 'ds-orchestrator-dock');
        dock.setAttribute('class', 'ds-orchestrator-dock');
        doc.body.appendChild(dock);
      }
      var list = Array.isArray(capsules) ? capsules : [];
      dock.innerHTML = list.map(function (c) {
        return '<span class="ds-orch-capsule" data-orch-id="' + String(c.id || '') + '">' + String(c.label || c.id || 'Agent') + '</span>';
      }).join('');
      applyThemeCss();
      return dock;
    }

    return {
      renderDock: renderDock,
      openThemePopover: openThemePopover,
      setTheme: setTheme,
      setParam: setParam,
      setFamilyThemes: function (next) {
        familyThemes = Object.assign({}, familyThemes, next || {});
        applyThemeCss();
        return familyThemes;
      },
      getParams: function () { return Object.assign({ themeId: activeThemeId, familyThemes: Object.assign({}, familyThemes) }, params); },
      destroy: function () {
        if (!doc) return;
        var dock = doc.getElementById('ds-orchestrator-dock');
        if (dock) dock.remove();
        var pop = doc.getElementById('ds-motion-theme-popover');
        if (pop) pop.remove();
      },
    };
  }

  return {
    CREDIT_NOTICE: CREDIT_NOTICE,
    MOTION_THEMES_9: MOTION_THEMES_9,
    MODEL_FAMILY_THEMES: MODEL_FAMILY_THEMES,
    getMotionTheme: getMotionTheme,
    createOrchestratorDock: createOrchestratorDock,
  };
});
