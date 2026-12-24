// DreamSkin Prism — Windows Standalone Floating Desktop Pet Manager & Route Registrar
// Spawns desktop_pet.ps1 with -ParentPid watchdog, WS_EX_NOACTIVATE, and Local\DreamSkinDesktopPet mutex.
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_PATH = fileURLToPath(new URL('./desktop_pet.ps1', import.meta.url));

export const isConversationId = (value) =>
  typeof value === 'string' && /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(value);

export const isProjectId = (value) =>
  typeof value === 'string' && /^[\w-]{1,128}$/.test(value);

export function desktopPetTurnState(id, snapshot) {
  if (!id) return 'idle';
  const state = snapshot?.turnMetrics?.state;
  if (['queued', 'completed', 'failed', 'interrupted'].includes(state)) return state;
  const q = snapshot?.turnQueue;
  if (q?.hasStreamingPlanner || snapshot?.petPhase === 'streaming') return 'streaming';
  if (q?.hasActiveTool) return 'running';
  if (q?.hasPendingPlanner || snapshot?.petPhase === 'thinking') return 'thinking';
  if (!q?.turnTerminal && q?.waitingSinceMs > 0) return 'waiting';
  if (state === 'running') return 'running';
  if (snapshot?.turnSpeed?.hasActiveStep) return 'running';
  return 'idle';
}

export function createDesktopPet({
  getPrefs = () => ({ showDesktopPet: false, language: 'zh-CN' }),
  getContext = () => ({ projectId: '', conversationId: '' }),
  getTurn = () => null,
  openConversation = async () => false,
  disable = () => {},
  spawnChild = spawn,
  systemRoot = process.env.SystemRoot,
  platform = process.platform,
  log = () => {},
} = {}) {
  let child = null;
  let stopped = false;
  let lastPayloadKey = '';
  let customState = {
    state: 'idle',
    title: '',
    customImagePath: '',
  };

  function write(message) {
    if (child?.stdin?.writable) {
      try {
        child.stdin.write(JSON.stringify(message) + '\n');
      } catch (_) {}
    }
  }

  async function onLine(owner, line) {
    if (child !== owner || stopped || line.length > 40_000) return;
    let data;
    try { data = JSON.parse(line); } catch { return; }
    if (data?.action === 'hide') {
      disable();
      close();
      return;
    }
    if (data?.action === 'open') {
      const id = getContext()?.conversationId;
      if (isConversationId(id)) {
        await openConversation(id).catch(() => false);
      }
    }
  }

  function start() {
    if (stopped || child) return false;
    if (platform !== 'win32' || !systemRoot || !existsSync(SCRIPT_PATH)) return false;
    const powershell = join(systemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
    if (!existsSync(powershell)) return false;
    const env = Object.fromEntries(
      Object.entries(process.env).filter(([key]) =>
        /^(SystemRoot|windir|TEMP|TMP|USERPROFILE|LOCALAPPDATA|APPDATA|PATH|PATHEXT)$/i.test(key),
      ),
    );
    const owner = (child = spawnChild(
      powershell,
      [
        '-NoProfile',
        '-NonInteractive',
        '-Sta',
        '-ExecutionPolicy',
        'Bypass',
        '-File',
        SCRIPT_PATH,
        '-ParentPid',
        String(process.pid),
      ],
      { cwd: systemRoot, env, stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true },
    ));
    const rl = createInterface({ input: owner.stdout });
    rl.on('line', (line) => {
      void onLine(owner, line).catch(() => {});
    });
    owner.stdin?.on('error', () => {});
    owner.stderr?.resume?.();
    owner.once('error', () => {
      if (child === owner) child = null;
      log('[dreamskin-desktop-pet] spawn error');
    });
    owner.once('close', () => {
      rl.close();
      if (child === owner) child = null;
    });
    lastPayloadKey = '';
    return true;
  }

  function close() {
    const owner = child;
    child = null;
    lastPayloadKey = '';
    if (!owner) return;
    try { owner.stdin?.end?.(); } catch (_) {}
    try {
      if (!owner.killed) owner.kill?.();
    } catch (_) {}
  }

  function sync(overrideState = null) {
    if (overrideState && typeof overrideState === 'object') {
      if (overrideState.state !== undefined) customState.state = String(overrideState.state || 'idle');
      if (overrideState.title !== undefined) customState.title = String(overrideState.title || '');
      if (overrideState.customImagePath !== undefined) customState.customImagePath = String(overrideState.customImagePath || '');
    }
    const prefs = getPrefs() || {};
    if (stopped || !prefs.showDesktopPet) {
      close();
      return { running: false, enabled: Boolean(prefs.showDesktopPet), state: customState.state };
    }
    if (!child) start();
    const ctx = getContext() || {};
    const cid = ctx.conversationId || '';
    let turn = null;
    try { if (cid) turn = getTurn(cid); } catch (_) {}
    const resolvedState = overrideState?.state ? customState.state : (cid ? desktopPetTurnState(cid, turn) : customState.state);
    const payload = {
      state: resolvedState || 'idle',
      title: customState.title || '',
      language: prefs.settingsLanguage || prefs.language || 'zh-CN',
      customImagePath: customState.customImagePath || '',
    };
    const key = JSON.stringify(payload);
    if (child && key !== lastPayloadKey) {
      lastPayloadKey = key;
      write(payload);
    }
    return { running: Boolean(child), enabled: true, state: payload.state };
  }

  function status() {
    const prefs = getPrefs() || {};
    return {
      enabled: Boolean(prefs.showDesktopPet),
      running: Boolean(child),
      state: customState.state,
      title: customState.title,
      scriptPath: SCRIPT_PATH,
    };
  }

  function stop() {
    stopped = true;
    close();
  }

  return { sync, status, close, stop };
}

// Service-registry contract for studio-daemon.mjs (Milestone 1 / Milestone 5 decoupling)
export function registerRoutes(ctx = {}) {
  const getStore = () => {
    if (typeof ctx.getV5Store === 'function') return ctx.getV5Store() || {};
    if (typeof ctx.getConfig === 'function') return { global: ctx.getConfig() || {} };
    return {};
  };
  const getGlobal = () => getStore()?.global || {};
  const setCompanionsPatch = (patch) => {
    if (typeof ctx.setV5Store === 'function') {
      const cur = getStore();
      const g = cur.global || {};
      const next = {
        ...cur,
        global: {
          ...g,
          companions: { ...(g.companions || {}), ...patch },
        },
      };
      ctx.setV5Store(next);
      return next.global;
    }
    if (typeof ctx.updateConfig === 'function') {
      return ctx.updateConfig({ companions: patch });
    }
    return getGlobal();
  };

  const pet = createDesktopPet({
    getPrefs: () => {
      const cfg = getGlobal();
      const comp = cfg?.companions || {};
      return {
        showDesktopPet: Boolean(comp.showDesktopPet),
        language: cfg?.language || 'zh-CN',
        settingsLanguage: cfg?.settingsLanguage || cfg?.language || 'zh-CN',
      };
    },
    disable: () => {
      setCompanionsPatch({ showDesktopPet: false });
    },
    spawnChild: ctx.spawnChild || spawn,
  });

  const wrap = (fn) => async (reqOrBody, res, helpers) => {
    if (helpers && typeof helpers.sendJson === 'function') {
      const body = reqOrBody && reqOrBody.method === 'POST' && typeof helpers.readJsonBody === 'function'
        ? await helpers.readJsonBody()
        : {};
      const out = await fn(body);
      helpers.sendJson(out.status || 200, out.body);
      return out;
    }
    return fn(reqOrBody || {});
  };

  const add = (method, path, fn) => {
    const handler = wrap(fn);
    if (typeof ctx.route === 'function') ctx.route(method, path, handler);
    else if (typeof ctx.addRoute === 'function') ctx.addRoute(method, path, handler);
  };

  add('GET', '/api/pet/desktop/status', async () => ({
    status: 200,
    body: { ok: true, ...pet.status() },
  }));

  add('POST', '/api/pet/desktop/toggle', async (reqBody = {}) => {
    const cur = Boolean(getGlobal()?.companions?.showDesktopPet);
    const nextEnabled = typeof reqBody.enabled === 'boolean' ? reqBody.enabled : !cur;
    setCompanionsPatch({ showDesktopPet: nextEnabled });
    const res = pet.sync(reqBody.state ? reqBody : null);
    return {
      status: 200,
      body: { ok: true, ...pet.status(), ...res },
    };
  });

  add('POST', '/api/pet/desktop/state', async (reqBody = {}) => {
    const res = pet.sync(reqBody);
    return {
      status: 200,
      body: { ok: true, ...pet.status(), ...res },
    };
  });

  const dispose = () => pet.stop();
  if (typeof ctx.onClose === 'function') ctx.onClose(dispose);
  process.once('exit', dispose);

  return {
    available: true,
    routes: [
      'GET /api/pet/desktop/status',
      'POST /api/pet/desktop/toggle',
      'POST /api/pet/desktop/state',
    ],
    pet,
    dispose,
  };
}
