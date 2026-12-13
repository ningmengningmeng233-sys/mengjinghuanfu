/**
 * @file src/core/services/prompt-suggest.mjs
 * @description Milestone 3 — 下一句预测（Prompt Suggester）零依赖后端
 *
 * 硬性规范：
 *  - 默认严格关闭（workbench.promptSuggester === false），未开启时绝不触发 CLI 进程
 *  - GET /api/agy/models 支持读取 `agy models`，缺失 `agy` 二进制时优雅降级返回 `{ available: false, reason: 'agy-not-found', models: DEFAULT_MODEL_FAMILIES }`
 *  - Windows 退出/超时/轮换清理整棵进程树时必须通过 `taskkill /PID <pid> /T /F`，绝不泄露孤儿进程
 *  - 12 轮 worker 轮换 + 12 分钟空闲休眠 + `<independent_dialogue_snapshot>` 跨会话防串味标签
 */

import { spawn } from 'node:child_process';

export const DEFAULT_MODEL_FAMILIES = Object.freeze([
  'gemini-2.5-flash',
  'gemini-2.5-pro',
  'claude-sonnet-4',
  'gpt-4.1-mini',
]);

export const MAX_CONSECUTIVE_TURNS = 12;
export const IDLE_SLEEP_MS = 12 * 60 * 1000;

/**
 * 解析 `agy models` 纯文本输出为模型列表（去重、过滤空行与标题行）
 */
export function parseAgyModelsOutput(stdoutText = '') {
  const seen = new Set();
  const models = [];
  for (const rawLine of String(stdoutText || '').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || /^[-=]+$/.test(line) || /^(id|model|available)/i.test(line)) continue;
    const token = line.replace(/^[•*-]\s*/, '').split(/\s+/)[0]?.trim();
    if (token && /^[a-z0-9._:/-]+$/i.test(token) && !seen.has(token)) {
      seen.add(token);
      models.push(token);
    }
  }
  return models;
}

/**
 * 构建带跨会话隔离标签 `<independent_dialogue_snapshot>` 的安全提示词
 */
export function buildSuggestPrompt({ contextTurns = [], draft = '', workspaceHint = '' } = {}) {
  const safeTurns = Array.isArray(contextTurns) ? contextTurns.slice(-4) : [];
  const transcript = safeTurns
    .map((t) => `[${t?.role === 'assistant' ? 'assistant' : 'user'}]: ${String(t?.text || '').slice(0, 500)}`)
    .join('\n');

  return [
    'Predict one concise, actionable next user follow-up prompt (max 1 sentence, match user language). Output ONLY the suggested prompt text without quotes or explanations.',
    '<independent_dialogue_snapshot>',
    workspaceHint ? `workspace=${String(workspaceHint).slice(0, 120)}` : '',
    transcript || '(empty history)',
    draft ? `current_draft=${String(draft).slice(0, 300)}` : '',
    '</independent_dialogue_snapshot>',
  ]
    .filter(Boolean)
    .join('\n');
}

/**
 * 彻底清理子进程树：Windows 下必须走 taskkill /PID <pid> /T /F；POSIX 下发 SIGKILL/SIGTERM
 */
export function killChildProcessTree(child, { platform = process.platform, spawnFn = spawn } = {}) {
  if (!child || !child.pid) return false;
  const pid = Number(child.pid);
  if (!Number.isInteger(pid) || pid <= 0) return false;

  if (platform === 'win32') {
    try {
      const killer = spawnFn('taskkill', ['/PID', String(pid), '/T', '/F'], {
        stdio: 'ignore',
        windowsHide: true,
      });
      if (killer && typeof killer.unref === 'function') killer.unref();
      return true;
    } catch {
      try {
        child.kill('SIGKILL');
      } catch {}
      return false;
    }
  }

  try {
    process.kill(-pid, 'SIGKILL');
    return true;
  } catch {
    try {
      child.kill('SIGKILL');
      return true;
    } catch {
      return false;
    }
  }
}

export function createPromptSuggestService({
  agyBin = 'agy',
  platform = process.platform,
  spawnImpl = spawn,
  winTreeKillImpl = null,
  maxTurns = MAX_CONSECUTIVE_TURNS,
  idleSleepMs = IDLE_SLEEP_MS,
  timeoutMs = 12000,
} = {}) {
  let turnsSinceRotation = 0;
  let lastUsedAt = 0;
  const activeChildren = new Set();

  function terminateChild(child) {
    if (!child) return;
    activeChildren.delete(child);
    if (typeof winTreeKillImpl === 'function' && platform === 'win32') {
      winTreeKillImpl(child.pid);
      return;
    }
    killChildProcessTree(child, { platform, spawnFn: spawnImpl });
  }

  function runCli(args, stdinText = '') {
    return new Promise((resolve) => {
      let child;
      let stdout = '';
      let stderr = '';
      let settled = false;
      let timer = null;

      const finish = (result) => {
        if (settled) return;
        settled = true;
        if (timer) clearTimeout(timer);
        if (child) activeChildren.delete(child);
        resolve(result);
      };

      try {
        const isWinCmdShim = platform === 'win32' && /\.(cmd|bat)$/i.test(String(agyBin || ''));
        const cmd = isWinCmdShim ? (process.env.ComSpec || 'cmd.exe') : agyBin;
        const cmdArgs = isWinCmdShim ? ['/d', '/c', agyBin, ...args] : args;
        child = spawnImpl(cmd, cmdArgs, {
          stdio: ['pipe', 'pipe', 'pipe'],
          windowsHide: true,
          detached: platform !== 'win32',
        });
      } catch (err) {
        return finish({
          ok: false,
          notFound: err?.code === 'ENOENT',
          code: -1,
          stdout: '',
          stderr: err?.message || 'spawn failed',
        });
      }

      activeChildren.add(child);

      timer = setTimeout(() => {
        terminateChild(child);
        finish({ ok: false, notFound: false, timedOut: true, code: -1, stdout, stderr: 'timeout' });
      }, timeoutMs);
      if (typeof timer.unref === 'function') timer.unref();

      child.stdout?.on('data', (chunk) => {
        if (stdout.length < 65536) stdout += String(chunk);
      });
      child.stderr?.on('data', (chunk) => {
        if (stderr.length < 32768) stderr += String(chunk);
      });
      child.on('error', (err) => {
        finish({
          ok: false,
          notFound: err?.code === 'ENOENT',
          code: -1,
          stdout,
          stderr: err?.message || 'error',
        });
      });
      child.on('close', (code) => {
        finish({
          ok: code === 0,
          notFound: false,
          code: code ?? -1,
          stdout,
          stderr,
        });
      });

      if (stdinText && child.stdin) {
        try {
          child.stdin.write(stdinText);
          child.stdin.end();
        } catch {}
      } else if (child.stdin) {
        try {
          child.stdin.end();
        } catch {}
      }
    });
  }

  async function listModels() {
    const res = await runCli(['models']);
    if (!res.ok) {
      const reason = res.notFound ? 'agy-not-found' : res.timedOut ? 'agy-timeout' : 'agy-error';
      return {
        ok: false,
        available: false,
        reason,
        models: [...DEFAULT_MODEL_FAMILIES],
        error: res.stderr || reason,
      };
    }
    const parsed = parseAgyModelsOutput(res.stdout);
    return {
      ok: true,
      available: true,
      reason: 'ok',
      models: parsed.length > 0 ? parsed : [...DEFAULT_MODEL_FAMILIES],
    };
  }

  async function suggest({ enabled = false, model = '', contextTurns = [], draft = '', workspaceHint = '', isFirstSuggestion = false } = {}) {
    if (!enabled) {
      return {
        ok: true,
        enabled: false,
        suggestion: '',
        reason: 'disabled-by-default',
      };
    }

    const now = Date.now();
    let rotated = false;
    if (turnsSinceRotation >= maxTurns || (lastUsedAt > 0 && now - lastUsedAt > idleSleepMs)) {
      turnsSinceRotation = 0;
      rotated = true;
    }

    const prompt = buildSuggestPrompt({ contextTurns, draft, workspaceHint });
    const chosenModel = typeof model === 'string' && model.trim() ? model.trim() : DEFAULT_MODEL_FAMILIES[0];
    const args = ['ask', '--model', chosenModel, '--no-history'];
    const res = await runCli(args, prompt);

    if (!res.ok) {
      return {
        ok: false,
        enabled: true,
        available: !res.notFound,
        reason: res.notFound ? 'agy-not-found' : res.timedOut ? 'agy-timeout' : 'agy-error',
        suggestion: '',
        rotated,
      };
    }

    turnsSinceRotation += 1;
    lastUsedAt = Date.now();
    const cleaned = String(res.stdout || '')
      .trim()
      .replace(/^["'`]|["'`]$/g, '')
      .split(/\r?\n/)[0]
      .slice(0, 260);

    return {
      ok: true,
      enabled: true,
      available: true,
      suggestion: cleaned,
      model: chosenModel,
      isFirstSuggestion: Boolean(isFirstSuggestion),
      turnsSinceRotation,
      rotated,
    };
  }

  function shutdown() {
    for (const child of Array.from(activeChildren)) {
      terminateChild(child);
    }
  }

  return {
    listModels,
    suggest,
    shutdown,
    getStats: () => ({ turnsSinceRotation, lastUsedAt, activeCount: activeChildren.size }),
  };
}

export function registerRoutes(ctx) {
  const service = createPromptSuggestService();

  ctx.addRoute('GET', '/api/agy/models', async (_req, _res, { sendJson }) => {
    const result = await service.listModels();
    return sendJson(200, result);
  });

  ctx.addRoute('POST', '/api/prompt-suggest', async (_req, _res, { readJsonBody, sendJson }) => {
    const store = typeof ctx.getV5Store === 'function' ? ctx.getV5Store() : {};
    const wb = store?.global?.workbench ?? store?.workbench ?? {};
    const enabled = wb.promptSuggester === true;
    if (!enabled) {
      return sendJson(200, {
        ok: true,
        enabled: false,
        suggestion: '',
        reason: 'disabled-by-default',
      });
    }
    const body = await readJsonBody().catch(() => ({}));
    const model = body?.model || wb.promptSuggestionModel || '';
    const result = await service.suggest({
      enabled: true,
      model,
      contextTurns: body?.contextTurns || [],
      draft: body?.draft || '',
      workspaceHint: body?.workspaceHint || '',
      isFirstSuggestion: Boolean(body?.isFirstSuggestion),
    });
    return sendJson(200, result);
  });

  return { shutdown: service.shutdown };
}
