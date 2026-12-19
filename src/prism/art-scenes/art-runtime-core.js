/**
 * @file src/prism/art-scenes/art-runtime-core.js
 * @description Cross-host, single-instance, zero-leak WebGL2 Art Scene Runtime for DreamSkin Prism v5.
 *   Adapts Spanless/AgyTheme's MIT-licensed AG_SCENE_GL + washi/eclipse/monolith theme hooks
 *   for Studio live stage previews, all 13 desktop hosts, and DSH NEXT native plugin.
 *
 * Guarantees:
 *   - Single instance per mount container (50 repeated mounts -> <= 1 canvas & <= 1 visibility listener).
 *   - Idempotent destroy() releases all WebGL programs/textures/FBOs/context, rAFs, timers, ResizeObserver,
 *     event listeners, blob URLs, CSS vars, and DOM nodes cleanly.
 *   - Strict 0% GPU idle when dynamic=false, reducedMotion, motionTier=off, hidden tab, streaming, or staticIdle.
 *   - Automatic CSS stageFallback gradient if WebGL2 is unavailable.
 *   - Zero external URLs, zero cookies, zero host storage access, zero `transition: all`.
 */
(function (root) {
  'use strict';
  var G = root || (typeof globalThis !== 'undefined' ? globalThis : window);
  if (!G) return;

  var RUNTIME_VERSION = '5.1.1';
  var LAYER_ID = 'ds-art-scene-layer';
  var STYLE_ID = 'ds-art-scene-style';
  var STAGE_CANVAS_CLASS = 'ds-art-stage-canvas';
  var CROSSFADE_GHOST_CLASS = 'ds-art-crossfade-ghost';
  var HOST_BASE_CSS =
    'html[data-ds-art-scene="on"] body, html[data-prism-art-scene] body { isolation: isolate; background-color: transparent !important; background-image: none !important; }\n' +
    'html[data-ds-art-scene="on"][data-has-browser-hole="true"], html[data-ds-art-scene="on"][data-has-browser-hole="true"] body, html[data-ds-art-scene="on"] body[data-has-browser-hole="true"], ' +
    'html[data-prism-art-scene][data-has-browser-hole="true"], html[data-prism-art-scene][data-has-browser-hole="true"] body, html[data-prism-art-scene] body[data-has-browser-hole="true"] { background-color: transparent !important; background-image: none !important; }\n' +
    '#ds-art-scene-layer { position: fixed; inset: 0; z-index: -1; pointer-events: none; overflow: hidden; clip-path: var(--prism-hole-clip, none); }\n' +
    '#ds-art-scene-layer > canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; pointer-events: none; }\n' +
    '#ds-art-scene-layer > .ds-art-crossfade-ghost { position: absolute; inset: 0; width: 100%; height: 100%; display: block; pointer-events: none; z-index: 1; }\n' +
    '#ds-art-scene-layer > .ds-art-veil { position: absolute; inset: 0; pointer-events: none; z-index: 2; }\n';
  var FULLSCREEN_TRI = new Float32Array([-1, -1, 3, -1, -1, 3]);

  var FALLBACK_GRADIENTS = {
    washi: {
      light: 'linear-gradient(145deg, #F5EFE3 0%, #FAF7F0 52%, #EAE2D1 100%)',
      dark: 'linear-gradient(145deg, #101013 0%, #17161B 52%, #0D0C0F 100%)',
    },
    eclipse: {
      light: 'linear-gradient(180deg, #7E8DC6 0%, #D8CCE4 48%, #F8E2CE 74%, #9598C4 100%)',
      dark: 'linear-gradient(145deg, #06070A 0%, #0E1018 58%, #07080C 100%)',
    },
    monolith: {
      light: 'linear-gradient(145deg, #D6F1EA 0%, #FAFDFE 50%, #FBEED9 100%)',
      dark: 'linear-gradient(145deg, #13221C 0%, #121713 52%, #241928 100%)',
    },
  };

  var THEME_HOOK_REGISTRY = Object.create(null);
  var EXTERNAL_META = Object.create(null);
  var activeInstances = new WeakMap();

  function registerThemeHook(id, fn, meta) {
    if (!id || typeof fn !== 'function') return false;
    var key = String(id).trim().toLowerCase();
    THEME_HOOK_REGISTRY[key] = fn;
    if (meta && typeof meta === 'object') {
      EXTERNAL_META[key] = meta;
    }
    return true;
  }

  function registerExternalHookSource(id, source, meta) {
    if (!id || typeof source !== 'string' || !source.trim()) return false;
    try {
      var fn = new Function('ctx', 'agLiveScene', 'agBlobUrl', source);
      return registerThemeHook(id, fn, meta);
    } catch (_) {
      return false;
    }
  }

  function getFallbackGradient(themeId, mode) {
    var key = String(themeId || 'washi').trim().toLowerCase();
    var m = mode === 'light' ? 'light' : 'dark';
    if (EXTERNAL_META[key] && EXTERNAL_META[key].stageFallback && EXTERNAL_META[key].stageFallback[m]) {
      return EXTERNAL_META[key].stageFallback[m];
    }
    if (FALLBACK_GRADIENTS[key]) return FALLBACK_GRADIENTS[key][m];
    return FALLBACK_GRADIENTS.washi[m];
  }

  function isReducedMotion(win, cfg) {
    if (cfg && (cfg.motionTier === 'off' || cfg.instantMotionEndpoint === true)) return true;
    try {
      return Boolean(win && win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }

  function linkRawProgram(glCore, g, vsSrc, fsSrc) {
    var p = g.createProgram();
    var vs = glCore.compile(g, g.VERTEX_SHADER, vsSrc);
    var fs = glCore.compile(g, g.FRAGMENT_SHADER, fsSrc);
    g.attachShader(p, vs);
    g.attachShader(p, fs);
    g.bindAttribLocation(p, 0, 'p');
    g.linkProgram(p);
    var ok = g.getProgramParameter(p, g.LINK_STATUS);
    g.deleteShader(vs);
    g.deleteShader(fs);
    if (!ok) {
      try { g.deleteProgram(p); } catch (_) {}
      return null;
    }
    return { p: p, loc: Object.create(null), vs: null, fs: null };
  }

  function createSurfaceController(containerEl, opts) {
    var doc = (containerEl && containerEl.ownerDocument) || G.document;
    var win = (doc && doc.defaultView) || G;
    var glCore = G.__AG_LIVE_SCENE_CORE__ || null;
    var isHostMode = Boolean(opts && opts.hostMode);
    var canvas = null;
    var layerEl = null;
    var veilEl = null;
    var gl = null;
    var vao = null;
    var vbo = null;
    var packHolder = { entry: null };
    var kit = glCore && doc ? glCore.createKit(doc) : null;
    var spec = null;
    var disposers = [];
    var blobUrls = [];
    var setVars = [];
    var programs = Object.create(null);
    var gpuBakes = Object.create(null);
    var buildCache = Object.create(null);
    var uploadedTex = [];
    var rafId = 0;
    var timerId = 0;
    var crossfadeGhostEl = null;
    var crossfadeTimerId = 0;
    var destroyed = false;
    var resizeObs = null;
    var onVis = null;
    var onPtrMove = null;
    var onPtrLeave = null;
    var onResize = null;
    var onCtxLost = null;
    var currentCfg = null;
    var currentMode = 'dark';
    var currentThemeId = '';
    var mouseX = 0.5;
    var mouseY = 0.5;
    var mouseAct = 0;
    var lastPointerTs = 0;
    var startTs = Date.now();
    var lastDrawTs = 0;
    var renderedOnceForState = false;
    var ctxLost = false;
    var sigKey = '';
    var listenerCount = 0;

    function clearSchedules() {
      if (rafId && win && typeof win.cancelAnimationFrame === 'function') {
        try { win.cancelAnimationFrame(rafId); } catch (_) {}
      }
      rafId = 0;
      if (timerId && win && typeof win.clearTimeout === 'function') {
        try { win.clearTimeout(timerId); } catch (_) {}
      }
      timerId = 0;
    }

    function clearCrossfade() {
      if (crossfadeTimerId && win && typeof win.clearTimeout === 'function') {
        try { win.clearTimeout(crossfadeTimerId); } catch (_) {}
      }
      crossfadeTimerId = 0;
      if (crossfadeGhostEl) {
        if (crossfadeGhostEl.parentNode && typeof crossfadeGhostEl.parentNode.removeChild === 'function') {
          try { crossfadeGhostEl.parentNode.removeChild(crossfadeGhostEl); } catch (_) {}
        }
        crossfadeGhostEl = null;
      }
      if (layerEl && typeof layerEl.querySelectorAll === 'function') {
        try {
          var ghosts = layerEl.querySelectorAll('.' + CROSSFADE_GHOST_CLASS);
          for (var gi = 0; gi < ghosts.length; gi++) {
            if (ghosts[gi] && ghosts[gi].parentNode && typeof ghosts[gi].parentNode.removeChild === 'function') {
              ghosts[gi].parentNode.removeChild(ghosts[gi]);
            }
          }
        } catch (_) {}
      }
    }

    function mountCrossfadeGhost(prevThemeId, prevMode) {
      clearCrossfade();
      if (!layerEl || !doc || typeof doc.createElement !== 'function') return false;
      var prevGrad = getFallbackGradient(prevThemeId, prevMode);
      var ghost = null;
      if (gl && !ctxLost && canvas && canvas.width > 0 && canvas.height > 0) {
        try {
          if (spec && currentCfg) {
            renderFrame(lastDrawTs || Date.now());
          }
          var ghostCvs = doc.createElement('canvas');
          ghostCvs.width = canvas.width;
          ghostCvs.height = canvas.height;
          var ctx2d = typeof ghostCvs.getContext === 'function' ? ghostCvs.getContext('2d') : null;
          if (ctx2d && typeof ctx2d.drawImage === 'function') {
            ctx2d.drawImage(canvas, 0, 0, ghostCvs.width, ghostCvs.height);
            ghost = ghostCvs;
          }
        } catch (_) {
          ghost = null;
        }
      }
      if (!ghost) {
        ghost = doc.createElement('div');
      }
      ghost.className = CROSSFADE_GHOST_CLASS;
      if (typeof ghost.setAttribute === 'function') {
        ghost.setAttribute('aria-hidden', 'true');
      }
      if (ghost.style) {
        ghost.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;z-index:1;opacity:1;';
        ghost.style.background = prevGrad;
      }
      if (isHostMode && veilEl && veilEl.parentNode === layerEl && typeof layerEl.insertBefore === 'function' && layerEl.insertBefore.length >= 2) {
        layerEl.insertBefore(ghost, veilEl);
      } else if (!isHostMode && canvas && canvas.parentNode === layerEl && canvas.nextSibling && typeof layerEl.insertBefore === 'function' && layerEl.insertBefore.length >= 2) {
        layerEl.insertBefore(ghost, canvas.nextSibling);
      } else if (typeof layerEl.appendChild === 'function') {
        layerEl.appendChild(ghost);
      }
      crossfadeGhostEl = ghost;
      return true;
    }

    function armCrossfadeFadeOut() {
      if (!crossfadeGhostEl) return;
      var targetGhost = crossfadeGhostEl;
      void targetGhost.offsetHeight;
      if (targetGhost.style) {
        targetGhost.style.transition = 'opacity 280ms cubic-bezier(0.2, 0, 0, 1)';
        targetGhost.style.opacity = '0';
      }
      if (win && typeof win.setTimeout === 'function') {
        crossfadeTimerId = win.setTimeout(function () {
          crossfadeTimerId = 0;
          if (crossfadeGhostEl === targetGhost) {
            clearCrossfade();
          } else if (targetGhost && targetGhost.parentNode && typeof targetGhost.parentNode.removeChild === 'function') {
            try { targetGhost.parentNode.removeChild(targetGhost); } catch (_) {}
          }
        }, 300);
      }
    }

    function clearUploadedTex() {
      if (gl && uploadedTex.length) {
        for (var i = 0; i < uploadedTex.length; i++) {
          try { gl.deleteTexture(uploadedTex[i][1]); } catch (_) {}
        }
      }
      uploadedTex = [];
    }

    function clearGpuBakes() {
      if (gl) {
        for (var k in gpuBakes) {
          if (Object.prototype.hasOwnProperty.call(gpuBakes, k)) {
            try { if (gpuBakes[k].tex) gl.deleteTexture(gpuBakes[k].tex); } catch (_) {}
          }
        }
      }
      gpuBakes = Object.create(null);
    }

    function clearPrograms() {
      if (gl && glCore) {
        for (var k in programs) {
          if (Object.prototype.hasOwnProperty.call(programs, k)) {
            glCore.deleteEntry(gl, programs[k]);
          }
        }
        if (packHolder.entry) {
          glCore.deleteEntry(gl, packHolder.entry);
          packHolder.entry = null;
        }
      }
      programs = Object.create(null);
    }

    function releaseSpecResources() {
      clearUploadedTex();
      clearGpuBakes();
      clearPrograms();
      buildCache = Object.create(null);
      if (spec) {
        try { if (typeof spec.release === 'function' && gl) spec.release(gl); } catch (_) {}
        try { if (typeof spec.onUnmount === 'function') spec.onUnmount(); } catch (_) {}
      }
      for (var i = 0; i < disposers.length; i++) {
        try {
          disposers[i]({
            revoke: function (u) {
              try { if (win && win.URL && u) win.URL.revokeObjectURL(u); } catch (_) {}
            },
          });
        } catch (_) {}
      }
      disposers = [];
      for (var b = 0; b < blobUrls.length; b++) {
        try { if (win && win.URL) win.URL.revokeObjectURL(blobUrls[b]); } catch (_) {}
      }
      blobUrls = [];
      var varRoot = isHostMode ? (doc && doc.documentElement) : containerEl;
      if (varRoot && varRoot.style) {
        for (var v = 0; v < setVars.length; v++) {
          try { varRoot.style.removeProperty(setVars[v]); } catch (_) {}
        }
      }
      setVars = [];
      spec = null;
    }

    function ensureCanvasDom() {
      if (!containerEl || !doc) return;
      if (isHostMode) {
        layerEl = doc.getElementById(LAYER_ID);
        if (!layerEl) {
          layerEl = doc.createElement('div');
          layerEl.id = LAYER_ID;
          layerEl.setAttribute('aria-hidden', 'true');
          layerEl.style.cssText = 'position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden;clip-path:var(--prism-hole-clip,none);';
          var hostParent = doc.body || doc.documentElement;
          if (typeof hostParent.insertBefore === 'function' && hostParent.firstChild) {
            hostParent.insertBefore(layerEl, hostParent.firstChild);
          } else {
            hostParent.appendChild(layerEl);
          }
        } else if (layerEl.style) {
          layerEl.style.zIndex = '-1';
        }
        canvas = layerEl.querySelector('canvas.' + STAGE_CANVAS_CLASS);
        if (!canvas) {
          canvas = doc.createElement('canvas');
          canvas.className = STAGE_CANVAS_CLASS;
          canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;';
          layerEl.insertBefore(canvas, layerEl.firstChild);
        }
        veilEl = layerEl.querySelector('.ds-art-veil');
        if (!veilEl) {
          veilEl = doc.createElement('div');
          veilEl.className = 'ds-art-veil';
          layerEl.appendChild(veilEl);
        }
        if (veilEl && veilEl.style) {
          veilEl.style.zIndex = '2';
        }
      } else {
        layerEl = containerEl;
        canvas = containerEl.querySelector('canvas.' + STAGE_CANVAS_CLASS);
        if (!canvas) {
          canvas = doc.createElement('canvas');
          canvas.className = STAGE_CANVAS_CLASS;
          canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;z-index:1;';
          containerEl.insertBefore(canvas, containerEl.firstChild);
        }
      }
    }

    function ensureGl() {
      if (ctxLost || !canvas || !glCore) return false;
      if (gl) return true;
      try {
        gl = canvas.getContext('webgl2', {
          alpha: true,
          antialias: false,
          depth: false,
          stencil: false,
          preserveDrawingBuffer: false,
          powerPreference: 'default',
        });
      } catch (_) {
        gl = null;
      }
      if (!gl) return false;
      try {
        vao = gl.createVertexArray();
        vbo = gl.createBuffer();
        gl.bindVertexArray(vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
        gl.bufferData(gl.ARRAY_BUFFER, FULLSCREEN_TRI, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        gl.bindVertexArray(null);
      } catch (_) {
        gl = null;
        return false;
      }
      if (!onCtxLost) {
        onCtxLost = function (e) {
          if (e && typeof e.preventDefault === 'function') e.preventDefault();
          ctxLost = true;
          clearSchedules();
        };
        canvas.addEventListener('webglcontextlost', onCtxLost, false);
      }
      return true;
    }

    function applyQualityToKit(cfg) {
      if (!kit || !glCore) return { level: 2, resScale: 5 / 6, idleMul: 0.5, activeMs: 33 };
      var qKey = (cfg && cfg.quality) || 'high';
      var rKey = (cfg && cfg.resolution) || 'high';
      var prof = glCore.SCENE_QUALITY_PROFILES[qKey] || glCore.SCENE_QUALITY_PROFILES.high;
      var rScale = glCore.SCENE_RES_SCALES[rKey] || glCore.SCENE_RES_SCALES.high || 0.833;
      kit.quality = prof.level;
      kit.qualityName = qKey;
      kit.resolution = rKey;
      kit.resScale = rScale;
      kit.texScale = prof.texScale;
      kit.texMaxPixels = isHostMode ? prof.texMaxPx : Math.min(prof.texMaxPx, 1600000);
      return { level: prof.level, resScale: rScale, idleMul: prof.idleMul, activeMs: prof.activeMs };
    }

    function instantiateThemeHook(themeId, mode) {
      releaseSpecResources();
      var key = String(themeId || 'washi').trim().toLowerCase();
      var hookFn = THEME_HOOK_REGISTRY[key];
      if (!hookFn) return false;
      var varRoot = isHostMode ? (doc && doc.documentElement) : containerEl;
      var capturedSpec = null;
      var dummyApi = {
        isMounted: function () { return !destroyed; },
        postAux: function () {},
        requestSync: function () {
          if (destroyed) return;
          if (!rafId && win && typeof win.requestAnimationFrame === 'function') {
            rafId = win.requestAnimationFrame(function () {
              rafId = 0;
              if (!destroyed) renderFrame(Date.now());
            });
          }
        },
        rebuild: function () {
          if (destroyed) return;
          buildCache = Object.create(null);
          renderFrame(Date.now());
        },
      };
      var ctx = {
        root: varRoot,
        mode: mode,
        isPluginFrame: !isHostMode,
        blobUrl: function (dataUrl) {
          if (typeof G.__agPrismArtBlobUrl === 'function') {
            var u = G.__agPrismArtBlobUrl(dataUrl, win);
            if (u && u.indexOf('blob:') === 0) blobUrls.push(u);
            return u;
          }
          return dataUrl;
        },
        setVar: function (name, val) {
          if (varRoot && varRoot.style && name) {
            try {
              varRoot.style.setProperty(name, String(val == null ? '' : val));
              if (setVars.indexOf(name) < 0) setVars.push(name);
            } catch (_) {}
          }
        },
        registerDisposer: function (_k, fn) {
          if (typeof fn === 'function') disposers.push(fn);
        },
        createLiveScene: function (_c, s) {
          capturedSpec = s;
          return dummyApi;
        },
      };
      try {
        hookFn(ctx, ctx.createLiveScene, ctx.blobUrl);
      } catch (_) {
        capturedSpec = null;
      }
      if (!capturedSpec) return false;
      spec = capturedSpec;
      if (typeof spec.onMode === 'function') {
        try { spec.onMode(mode, dummyApi); } catch (_) {}
      }
      if (typeof spec.onSync === 'function') {
        try { spec.onSync({ mode: mode, home: true, plugin: !isHostMode, hole: false, main: containerEl }, dummyApi); } catch (_) {}
      }
      return true;
    }

    function resolveRenderSize(qInfo) {
      var rect = layerEl && typeof layerEl.getBoundingClientRect === 'function'
        ? layerEl.getBoundingClientRect()
        : { width: isHostMode ? (win.innerWidth || 960) : 640, height: isHostMode ? (win.innerHeight || 600) : 400 };
      var cssW = Math.max(160, Math.round(rect.width || (isHostMode ? 960 : 480)));
      var cssH = Math.max(100, Math.round(rect.height || (isHostMode ? 600 : 300)));
      var dprCap = isHostMode ? Math.min(win.devicePixelRatio || 1, 2) : Math.min(win.devicePixelRatio || 1, 1.5);
      var scale = Math.max(0.45, Math.min(1, qInfo.resScale || 0.833));
      var maxEdge = isHostMode ? 1920 : 960;
      var rw = Math.min(maxEdge, Math.max(160, Math.round(cssW * dprCap * scale)));
      var rh = Math.min(maxEdge, Math.max(100, Math.round(cssH * dprCap * scale)));
      return { rw: rw, rh: rh, dpr: dprCap * scale };
    }

    function ensureGpuBakes(qLevel) {
      if (!spec || typeof spec.gpuBakes !== 'function' || !gl || !glCore) return null;
      var list = spec.gpuBakes(currentMode, qLevel);
      if (!Array.isArray(list) || !list.length) return null;
      var out = Object.create(null);
      for (var i = 0; i < list.length; i++) {
        var b = list[i];
        if (!b || !b.name || !b.frag) continue;
        var bw = Math.max(1, b.w | 0);
        var bh = Math.max(1, b.h | 0);
        var ck = currentThemeId + ':' + currentMode + ':' + b.name + ':' + bw + 'x' + bh;
        if (gpuBakes[ck] && gpuBakes[ck].tex) {
          out[b.name] = gpuBakes[ck].tex;
          continue;
        }
        var pe = linkRawProgram(glCore, gl, glCore.PACK_VS, b.frag);
        if (!pe) continue;
        var tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, bw, bh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, b.repeatX ? gl.REPEAT : gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, b.repeatY ? gl.REPEAT : gl.CLAMP_TO_EDGE);
        var fbo = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE) {
          gl.viewport(0, 0, bw, bh);
          gl.useProgram(pe.p);
          gl.bindVertexArray(vao);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        try { gl.deleteFramebuffer(fbo); } catch (_) {}
        glCore.deleteEntry(gl, pe);
        gpuBakes[ck] = { tex: tex };
        out[b.name] = tex;
      }
      return out;
    }

    function ensureProgram(qLevel) {
      if (!spec || !gl || !glCore) return null;
      var pk = currentThemeId + ':' + currentMode + ':q' + qLevel;
      if (programs[pk]) return programs[pk];
      var fragSrc = typeof spec.fragment === 'function' ? spec.fragment(currentMode, qLevel) : '';
      if (!fragSrc) return null;
      try {
        var entry = glCore.linkProgram(gl, fragSrc);
        if (!glCore.programReady(gl, entry, null)) return null;
        programs[pk] = entry;
        return entry;
      } catch (_) {
        return null;
      }
    }

    function ensureBuilt(rw, rh, dpr, qLevel) {
      var bk = currentThemeId + ':' + currentMode + ':' + rw + 'x' + rh + ':q' + qLevel;
      if (buildCache[bk]) return buildCache[bk];
      clearUploadedTex();
      var built = { tex: {}, uni: {} };
      if (spec && typeof spec.build === 'function') {
        try {
          var res = spec.build(rw, rh, dpr, currentMode, kit);
          if (res && typeof res === 'object') built = res;
        } catch (_) {}
      }
      var premul = Boolean(spec && spec.premultiplyAlpha);
      var srcTex = built.tex || {};
      for (var k in srcTex) {
        if (Object.prototype.hasOwnProperty.call(srcTex, k) && srcTex[k]) {
          try {
            uploadedTex.push([k, glCore.uploadTo(gl, vao, packHolder, srcTex[k], premul, win)]);
          } catch (_) {}
        }
      }
      buildCache = Object.create(null);
      buildCache[bk] = built;
      return built;
    }

    function renderFrame(nowTs) {
      if (destroyed || !currentCfg) return false;
      if (!spec || !ensureGl()) {
        var fbTarget = isHostMode ? layerEl : canvas;
        if (fbTarget) fbTarget.style.background = getFallbackGradient(currentThemeId, currentMode);
        renderedOnceForState = true;
        return false;
      }
      var qInfo = applyQualityToKit(currentCfg);
      var sz = resolveRenderSize(qInfo);
      if (canvas.width !== sz.rw || canvas.height !== sz.rh) {
        canvas.width = sz.rw;
        canvas.height = sz.rh;
      }
      var entry = ensureProgram(qInfo.level);
      if (!entry) {
        var fbTarget2 = isHostMode ? layerEl : canvas;
        if (fbTarget2) fbTarget2.style.background = getFallbackGradient(currentThemeId, currentMode);
        renderedOnceForState = true;
        return false;
      }

      var hasGpuBakes = typeof spec.gpuBakes === 'function';
      var bakedMap = hasGpuBakes ? ensureGpuBakes(qInfo.level) : null;
      if (!hasGpuBakes && typeof spec.warmup === 'function') {
        try { spec.warmup(gl, currentMode, qInfo.level); } catch (_) {}
      }
      var built = ensureBuilt(sz.rw, sz.rh, sz.dpr, qInfo.level);

      var elapsedSec = (nowTs - startTs) * 0.001;
      var stillFlag = !shouldAnimate();
      var timeVal = stillFlag && typeof spec.artTime === 'number' ? spec.artTime : elapsedSec;
      var ptrRecent = currentCfg.interactive !== false && (nowTs - lastPointerTs) < 1100;
      mouseAct = ptrRecent ? Math.min(1, mouseAct + 0.16) : Math.max(0, mouseAct - 0.08);
      var poetryAlpha = currentThemeId === 'washi' && currentCfg.cleanChat ? 0 : 1;

      var extra = null;
      if (!hasGpuBakes && typeof spec.prepass === 'function') {
        try {
          extra = spec.prepass(gl, {
            mode: currentMode,
            w: sz.rw,
            h: sz.rh,
            dpr: sz.dpr,
            time: timeVal,
            mouse: { x: mouseX, y: mouseY },
            act: mouseAct,
            still: stillFlag,
            offscreen: false,
            quality: qInfo.level,
            poetryAlpha: poetryAlpha,
          });
          gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        } catch (_) {
          extra = null;
        }
      }

      gl.viewport(0, 0, sz.rw, sz.rh);
      gl.useProgram(entry.p);
      gl.bindVertexArray(vao);
      gl.uniform4f(glCore.uniformLoc(gl, entry, 'uView'), 0, 0, 1, 1);
      gl.uniform2f(glCore.uniformLoc(gl, entry, 'uRes'), sz.rw, sz.rh);
      gl.uniform1f(glCore.uniformLoc(gl, entry, 'uTime'), timeVal);
      gl.uniform1f(glCore.uniformLoc(gl, entry, 'uDpr'), sz.dpr);
      gl.uniform2f(glCore.uniformLoc(gl, entry, 'uMouse'), mouseX, mouseY);
      gl.uniform1f(glCore.uniformLoc(gl, entry, 'uAct'), currentCfg.interactive !== false ? mouseAct : 0);
      gl.uniform1f(glCore.uniformLoc(gl, entry, 'uDark'), currentMode === 'dark' ? 1 : 0);
      gl.uniform1f(glCore.uniformLoc(gl, entry, 'uQuality'), qInfo.level);

      var uni = (built && built.uni) || {};
      for (var uk in uni) {
        if (Object.prototype.hasOwnProperty.call(uni, uk)) {
          gl.uniform1f(glCore.uniformLoc(gl, entry, uk), uni[uk]);
        }
      }

      var unit = 0;
      for (var ti = 0; ti < uploadedTex.length; ti++) {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, uploadedTex[ti][1]);
        gl.uniform1i(glCore.uniformLoc(gl, entry, uploadedTex[ti][0]), unit);
        unit++;
      }
      if (bakedMap) {
        for (var bk in bakedMap) {
          if (Object.prototype.hasOwnProperty.call(bakedMap, bk)) {
            gl.activeTexture(gl.TEXTURE0 + unit);
            gl.bindTexture(gl.TEXTURE_2D, bakedMap[bk]);
            gl.uniform1i(glCore.uniformLoc(gl, entry, bk), unit);
            unit++;
          }
        }
      }
      if (extra && typeof extra === 'object') {
        for (var ek in extra) {
          if (Object.prototype.hasOwnProperty.call(extra, ek) && extra[ek]) {
            gl.activeTexture(gl.TEXTURE0 + unit);
            gl.bindTexture(gl.TEXTURE_2D, extra[ek]);
            gl.uniform1i(glCore.uniformLoc(gl, entry, ek), unit);
            unit++;
          }
        }
      }

      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.activeTexture(gl.TEXTURE0);
      lastDrawTs = nowTs;
      renderedOnceForState = true;
      return true;
    }

    function shouldAnimate() {
      if (destroyed || ctxLost || !currentCfg) return false;
      if (currentCfg.dynamic === false) return false;
      if (isReducedMotion(win, currentCfg)) return false;
      if (doc && doc.hidden) return false;
      if (doc && doc.documentElement && doc.documentElement.classList.contains('ds-scrolling')) return false;
      if (doc && doc.documentElement && doc.documentElement.getAttribute('data-prism-streaming') === '1') return false;
      if (spec && spec.staticIdle && mouseAct <= 0.01 && (Date.now() - lastPointerTs) > 1100) {
        return false;
      }
      return true;
    }

    function scheduleNext() {
      clearSchedules();
      if (destroyed || ctxLost) return;
      if (!shouldAnimate()) return;
      var qInfo = applyQualityToKit(currentCfg);
      var ptrRecent = currentCfg && currentCfg.interactive !== false && (Date.now() - lastPointerTs) < 1100;
      var baseIdle = spec && typeof spec.idleMs === 'function'
        ? spec.idleMs(currentMode, qInfo.level)
        : (spec && typeof spec.idleMs === 'number' ? spec.idleMs : 100);
      var delay = ptrRecent ? Math.max(24, qInfo.activeMs || 33) : Math.max(48, Math.round(baseIdle * (qInfo.idleMul || 1)));
      timerId = win.setTimeout(function () {
        timerId = 0;
        if (destroyed || !shouldAnimate()) return;
        rafId = win.requestAnimationFrame(function () {
          rafId = 0;
          if (destroyed) return;
          renderFrame(Date.now());
          scheduleNext();
        });
      }, delay);
    }

    function attachListeners() {
      if (onVis) return;
      onVis = function () {
        if (destroyed) return;
        if (doc && doc.hidden) {
          clearSchedules();
          clearCrossfade();
        } else {
          renderFrame(Date.now());
          scheduleNext();
        }
      };
      if (doc) {
        doc.addEventListener('visibilitychange', onVis, false);
        listenerCount += 1;
      }
      var ptrHost = isHostMode ? win : containerEl;
      onPtrMove = function (e) {
        if (destroyed || !currentCfg || currentCfg.interactive === false) return;
        var rect = layerEl && layerEl.getBoundingClientRect ? layerEl.getBoundingClientRect() : null;
        if (!rect || rect.width <= 0 || rect.height <= 0) return;
        mouseX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        mouseY = Math.max(0, Math.min(1, 1 - (e.clientY - rect.top) / rect.height));
        lastPointerTs = Date.now();
        if (!rafId && !timerId && shouldAnimate()) {
          scheduleNext();
        }
      };
      onPtrLeave = function () {
        mouseAct = 0;
      };
      if (ptrHost && typeof ptrHost.addEventListener === 'function') {
        ptrHost.addEventListener('pointermove', onPtrMove, { passive: true });
        ptrHost.addEventListener('pointerleave', onPtrLeave, { passive: true });
      }
      if (typeof win.ResizeObserver === 'function' && layerEl) {
        resizeObs = new win.ResizeObserver(function () {
          if (destroyed) return;
          renderFrame(Date.now());
        });
        resizeObs.observe(layerEl);
      } else if (win && typeof win.addEventListener === 'function') {
        onResize = function () {
          if (!destroyed) renderFrame(Date.now());
        };
        win.addEventListener('resize', onResize, { passive: true });
      }
    }

    function detachListeners() {
      if (onVis && doc) {
        try { doc.removeEventListener('visibilitychange', onVis, false); } catch (_) {}
        listenerCount = Math.max(0, listenerCount - 1);
      }
      onVis = null;
      var ptrHost = isHostMode ? win : containerEl;
      if (onPtrMove && ptrHost) {
        try { ptrHost.removeEventListener('pointermove', onPtrMove); } catch (_) {}
      }
      if (onPtrLeave && ptrHost) {
        try { ptrHost.removeEventListener('pointerleave', onPtrLeave); } catch (_) {}
      }
      onPtrMove = null;
      onPtrLeave = null;
      if (resizeObs) {
        try { resizeObs.disconnect(); } catch (_) {}
        resizeObs = null;
      }
      if (onResize && win) {
        try { win.removeEventListener('resize', onResize); } catch (_) {}
      }
      onResize = null;
      if (onCtxLost && canvas) {
        try { canvas.removeEventListener('webglcontextlost', onCtxLost, false); } catch (_) {}
      }
      onCtxLost = null;
    }

    function update(cfg, isDark) {
      if (destroyed) return false;
      var nextCfg = cfg && typeof cfg === 'object' ? cfg : {};
      var nextThemeId = String(nextCfg.themeId || 'washi').trim().toLowerCase();
      var nextMode = isDark ? 'dark' : 'light';
      var nextSig = [
        nextThemeId,
        nextMode,
        nextCfg.dynamic !== false ? '1' : '0',
        nextCfg.interactive !== false ? '1' : '0',
        String(nextCfg.quality || 'high'),
        String(nextCfg.resolution || 'high'),
        nextCfg.cleanChat !== false ? '1' : '0',
        String(nextCfg.chatBackdrop || 'edge'),
        String(nextCfg.motionTier || 'standard'),
      ].join('|');

      ensureCanvasDom();
      attachListeners();

      var prevThemeId = currentThemeId;
      var prevMode = currentMode;
      var wasRendered = renderedOnceForState;
      var hookNeedsInit = nextThemeId !== prevThemeId || nextMode !== prevMode || !spec;
      var themeOrModeChanged = Boolean(prevThemeId) && (nextThemeId !== prevThemeId || nextMode !== prevMode);
      var allowCrossfade = Boolean(
        wasRendered === true &&
        themeOrModeChanged === true &&
        nextCfg.instantMotionEndpoint !== true &&
        nextCfg.motionTier !== 'off' &&
        !isReducedMotion(win, nextCfg) &&
        !(doc && doc.hidden)
      );

      if (allowCrossfade) {
        mountCrossfadeGhost(prevThemeId, prevMode);
      } else if (isReducedMotion(win, nextCfg) || (doc && doc.hidden)) {
        clearCrossfade();
      }

      var fbTarget3 = isHostMode ? layerEl : canvas;
      if (fbTarget3) {
        fbTarget3.style.background = getFallbackGradient(nextThemeId, nextMode);
      }
      if (doc && doc.documentElement && isHostMode) {
        doc.documentElement.setAttribute('data-ds-art-scene', 'on');
        doc.documentElement.setAttribute('data-prism-art-scene', nextThemeId);
        if (nextThemeId === 'washi' && nextCfg.cleanChat !== false) {
          doc.documentElement.setAttribute('data-ag-clean-chat', '1');
        } else {
          doc.documentElement.removeAttribute('data-ag-clean-chat');
        }
      }

      currentCfg = Object.assign({}, nextCfg);
      currentThemeId = nextThemeId;
      currentMode = nextMode;

      if (hookNeedsInit) {
        renderedOnceForState = false;
        instantiateThemeHook(nextThemeId, nextMode);
      }

      if (nextSig === sigKey && renderedOnceForState) {
        if (!shouldAnimate()) clearSchedules();
        return true;
      }
      sigKey = nextSig;

      clearSchedules();
      renderFrame(Date.now());
      if (allowCrossfade) {
        armCrossfadeFadeOut();
      }
      scheduleNext();
      return true;
    }

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      clearSchedules();
      clearCrossfade();
      detachListeners();
      releaseSpecResources();
      if (gl) {
        try { if (vao) gl.deleteVertexArray(vao); } catch (_) {}
        try { if (vbo) gl.deleteBuffer(vbo); } catch (_) {}
        try {
          var loseExt = gl.getExtension && gl.getExtension('WEBGL_lose_context');
          if (loseExt && typeof loseExt.loseContext === 'function') loseExt.loseContext();
        } catch (_) {}
      }
      gl = null;
      vao = null;
      vbo = null;
      if (isHostMode) {
        if (layerEl && layerEl.parentNode) {
          try { layerEl.parentNode.removeChild(layerEl); } catch (_) {}
        }
        var st = doc && doc.getElementById(STYLE_ID);
        if (st && st.parentNode) {
          try { st.parentNode.removeChild(st); } catch (_) {}
        }
        if (doc && doc.documentElement) {
          doc.documentElement.removeAttribute('data-ds-art-scene');
          doc.documentElement.removeAttribute('data-prism-art-scene');
          doc.documentElement.removeAttribute('data-ag-clean-chat');
        }
      } else if (canvas && canvas.parentNode) {
        try { canvas.parentNode.removeChild(canvas); } catch (_) {}
      }
      canvas = null;
      layerEl = null;
      veilEl = null;
    }

    return {
      update: update,
      destroy: destroy,
      getStats: function () {
        return {
          themeId: currentThemeId,
          mode: currentMode,
          animating: Boolean(rafId || timerId),
          hasGl: Boolean(gl),
          visibilityListeners: listenerCount,
          destroyed: destroyed,
        };
      },
    };
  }

  function mountStage(containerEl, artCfg, isDark) {
    if (!containerEl) return null;
    var existing = activeInstances.get(containerEl);
    if (!existing) {
      existing = createSurfaceController(containerEl, { hostMode: false });
      activeInstances.set(containerEl, existing);
    }
    existing.update(artCfg || {}, Boolean(isDark));
    return existing;
  }

  function unmountStage(containerEl) {
    if (!containerEl) return;
    var existing = activeInstances.get(containerEl);
    if (existing) {
      existing.destroy();
      activeInstances.delete(containerEl);
    }
  }

  function applyHostArt(doc, artCfg, isDark, extraCss) {
    var d = doc || G.document;
    if (!d || !d.documentElement) return false;
    var enabled = Boolean(artCfg && artCfg.enabled);
    if (!enabled) {
      destroyHostArt(d);
      return false;
    }
    var st = d.getElementById(STYLE_ID);
    var combinedCss = HOST_BASE_CSS + (typeof extraCss === 'string' && extraCss.trim() ? '\n' + extraCss : '');
    if (!st) {
      st = d.createElement('style');
      st.id = STYLE_ID;
      (d.head || d.documentElement).appendChild(st);
    }
    if (st.textContent !== combinedCss) st.textContent = combinedCss;
    var existing = activeInstances.get(d);
    if (!existing) {
      existing = createSurfaceController(d.documentElement, { hostMode: true });
      activeInstances.set(d, existing);
    }
    existing.update(artCfg, Boolean(isDark));
    return true;
  }

  function destroyHostArt(doc) {
    var d = doc || G.document;
    if (!d) return;
    var existing = activeInstances.get(d);
    if (existing) {
      existing.destroy();
      activeInstances.delete(d);
    } else {
      var layer = d.getElementById && d.getElementById(LAYER_ID);
      if (layer && layer.parentNode) {
        try { layer.parentNode.removeChild(layer); } catch (_) {}
      }
      var st = d.getElementById && d.getElementById(STYLE_ID);
      if (st && st.parentNode) {
        try { st.parentNode.removeChild(st); } catch (_) {}
      }
      if (d.documentElement) {
        d.documentElement.removeAttribute('data-ds-art-scene');
        d.documentElement.removeAttribute('data-prism-art-scene');
        d.documentElement.removeAttribute('data-ag-clean-chat');
      }
    }
  }

  function getHostStats(doc) {
    var d = doc || G.document;
    var existing = d ? activeInstances.get(d) : null;
    return existing ? existing.getStats() : { themeId: '', mode: '', animating: false, hasGl: false, visibilityListeners: 0, destroyed: true };
  }

  // Upgrade cleanly if an older runtime version was previously loaded on window
  if (G.__PRISM_ART_RUNTIME__ && G.__PRISM_ART_RUNTIME__.version !== RUNTIME_VERSION) {
    try { G.__PRISM_ART_RUNTIME__.destroyHostArt(G.document); } catch (_) {}
  }

  if (!G.__PRISM_ART_RUNTIME__ || G.__PRISM_ART_RUNTIME__.version !== RUNTIME_VERSION) {
    G.__PRISM_ART_RUNTIME__ = {
      version: RUNTIME_VERSION,
      registerThemeHook: registerThemeHook,
      registerExternalHookSource: registerExternalHookSource,
      listRegisteredThemes: function () { return Object.keys(THEME_HOOK_REGISTRY); },
      getFallbackGradient: getFallbackGradient,
      mountStage: mountStage,
      unmountStage: unmountStage,
      applyHostArt: applyHostArt,
      destroyHostArt: destroyHostArt,
      getHostStats: getHostStats,
    };
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
