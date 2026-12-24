/**
 * @file src/core/services/prompt-suggest.mjs
 * @description Milestone 3 — 下一句预测（Prompt Suggester）零依赖后端（融合 antigravity-codex-theme core/daemon/prompt-suggest.mjs 核心能力）
 *
 * 硬性规范：
 *  - 默认严格关闭（workbench.promptSuggester === false），未开启时绝不触发 CLI 进程
 *  - GET /api/agy/models 支持读取 `agy models`，缺失 `agy` 二进制时优雅降级返回 `{ available: false, reason: 'agy-not-found', models: DEFAULT_MODEL_FAMILIES }`
 *  - Windows 退出/超时/轮换清理整棵进程树时必须通过 `taskkill /PID <pid> /T /F`，绝不泄露孤儿进程
 *  - 12 轮 worker 轮换 + 12 分钟空闲休眠 + `<independent_dialogue_snapshot>` 跨会话防串味标签与标签转义 + LRU 指纹缓存
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile, spawn, spawnSync } from 'node:child_process';
import { StringDecoder } from 'node:string_decoder';
import { promisify } from 'node:util';
import { decodeFields, decodeString } from '../../analytics/ag-protobuf.mjs';
import { openImmutableReadonlyDb } from '../../analytics/sqlite-readonly.mjs';

const execFileAsync = promisify(execFile);

export const DEFAULT_MODEL_FAMILIES = Object.freeze([
  'gemini-2.5-flash',
  'gemini-2.5-pro',
  'claude-sonnet-4',
  'gpt-4.1-mini',
]);

export const DEFAULT_PROMPT_SUGGESTION_MODEL = 'gemini-4-hydrogen-low';

export const PROMPT_SUGGEST_AGY_SETTINGS = Object.freeze({
  agentMode: '',
  toolPermission: 'strict',
  allowNonWorkspaceAccess: false,
  permissions: Object.freeze({
    deny: Object.freeze([
      'command(*)',
      'read_file(*)',
      'write_file(*)',
      'read_url(*)',
      'execute_url(*)',
      'mcp(*)',
    ]),
  }),
});

export const DEFAULT_MODEL_FAMILY_GROUPS = Object.freeze([
  {
    key: 'gemini-4-hydrogen',
    name: 'Gemini 4 Hydrogen',
    recommended: true,
    defaultEffort: 'Low',
    efforts: [
      { label: 'Low', id: 'gemini-4-hydrogen-low' },
      { label: 'Medium', id: 'gemini-4-hydrogen-medium' },
      { label: 'High', id: 'gemini-4-hydrogen-high' },
      { label: 'Extra High', id: 'gemini-4-hydrogen-xhigh' },
    ],
  },
  {
    key: 'gemini-4-carbon',
    name: 'Gemini 4 Carbon',
    recommended: false,
    defaultEffort: 'Medium',
    efforts: [
      { label: 'Low', id: 'gemini-4-carbon-low' },
      { label: 'Medium', id: 'gemini-4-carbon-medium' },
      { label: 'High', id: 'gemini-4-carbon-high' },
    ],
  },
  {
    key: 'claude-sonnet-5-5',
    name: 'Claude Sonnet 5.5',
    recommended: false,
    defaultEffort: 'Medium',
    efforts: [
      { label: 'Low', id: 'claude-sonnet-5-5-low' },
      { label: 'Medium', id: 'claude-sonnet-5-5-medium' },
      { label: 'High', id: 'claude-sonnet-5-5-high' },
    ],
  },
]);

export const MAX_CONSECUTIVE_TURNS = 12;
export const IDLE_SLEEP_MS = 12 * 60 * 1000;
const CACHE_LIMIT = 100;
const CLEAN_CONVERSATION_TIMEOUT_MS = 10000;
const CJK_CHAR_RE = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uac00-\ud7af]/;
const SAFE_CONVERSATION_ID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ORPHAN_PROMPT_SUGGEST_HEADER_RE = /^你是一个(?:无状态的)?聊天输入框(?:的)?「下一句(?:提示词|用户消息)预测器」/;
const PROMPT_SUGGEST_WORKDIR_NAME = 'ag-codex-prompt-suggest';
const MAX_BRAIN_TRANSCRIPT_PROBE_BYTES = 16384;

const EFFORT_RANK = Object.freeze({
  minimal: 1,
  low: 2,
  medium: 3,
  high: 4,
  xhigh: 5,
  max: 6,
});

const EFFORT_DISPLAY = Object.freeze({
  minimal: 'Minimal',
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  xhigh: 'Extra High',
  max: 'Max',
});

export const PROMPT_SUGGEST_SYSTEM_INSTRUCTION = [
  '你是一个无状态的聊天输入框「下一句提示词预测器」（类似 Claude Code 的 Prompt Suggestions）。',
  '每条消息仅包含一个独立的 <independent_dialogue_snapshot> 对话快照；请彻底忽略本进程之前所有轮次的内容、路径与任务，严禁跨会话带入信息。',
  '请站在快照中「用户」对 AI 下达指令的第一人称视角，预测用户下一步最自然、最具体的一句后续指令或拍板回复：',
  '1. 【按任务推进预测】围绕快照中尚未完成的自然下一步预测（切勿重复助手刚执行完的动作）：如刚定位问题或给出方案待拍板、刚改完代码待测试或本地生效、刚验证通过待收尾或关联检查、或助手正等待用户确认选项；即便助手以陈述句结尾，只要存在明确高把握的下一步，就应给出具体指令。',
  '2. 【宁缺毋滥与禁万金油】若闲聊致谢已收尾、独立问答已完整解答且无后续动作、或仅凭当前快照没有高把握的具体下一步，直接输出 NONE；若只能想到「继续」「好的」「谢谢」「还有其他问题吗」这类空洞套话，也直接输出 NONE。',
  '3. 【用户口吻与纯文本格式】必须写成用户发给助手的话，严禁反串成助手口吻反问或提供服务（如「需要我帮你…吗？」）；只输出预测的那一句话本身，不要前缀、引号、解释、编号、Markdown 或换行，保持与当前快照用户语言一致（中文控制在 4~28 字以内，英文控制在 3~14 词以内），且绝对不要调用任何工具。',
].join('\n');

export function deriveEffortFromModelId(modelId) {
  const m = String(modelId || '').trim().toLowerCase().match(/-(low|medium|high|xhigh|max)$/);
  return m ? m[1] : 'low';
}

function normalizeEffortKey(raw) {
  const low = String(raw || '').trim().toLowerCase().replace(/\s+/g, '');
  if (low === 'minimal') return 'minimal';
  if (low === 'low') return 'low';
  if (low === 'medium') return 'medium';
  if (low === 'high') return 'high';
  if (low === 'xhigh' || low === 'extrahigh' || low === 'extra') return 'xhigh';
  if (low === 'max') return 'max';
  return '';
}

/**
 * 解析 `agy models` 纯文本输出为模型 ID 列表（去重、去 ANSI、过滤空行与标题行）
 */
export function parseAgyModelsOutput(stdoutText = '') {
  const seen = new Set();
  const models = [];
  const stripped = String(stdoutText || '').replace(/\x1b\[[0-9;?]*[ -/]*[@-~]/g, '');
  for (const rawLine of stripped.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || /^[-=]+$/.test(line) || /^(id|model|available)\b/i.test(line)) continue;
    const token = line.replace(/^[•*-]\s*/, '').split(/\s+/)[0]?.trim();
    if (token && /^[a-z0-9._:/-]+$/i.test(token) && !seen.has(token)) {
      seen.add(token);
      models.push(token);
    }
  }
  return models;
}

/**
 * 解析 `agy models` 输出为按模型族与思考力度分组的结构化列表
 */
export function parseAgyModelFamilies(rawOutput = '', { includeOrchestrator = false } = {}) {
  const cleaned = String(rawOutput || '')
    .replace(/\x1b\[[0-9;?]*[ -/]*[@-~]/g, '')
    .split('\n')
    .map((line) => {
      const parts = line.split('\r');
      return parts[parts.length - 1].trim();
    })
    .filter(Boolean);

  const familyMap = new Map();
  const seenIds = new Set();

  for (const line of cleaned) {
    const m = line.match(/^([a-zA-Z0-9][a-zA-Z0-9._:/-]{2,80})(?:[ \t]*\t+|\s{2,})(.+)$/);
    if (!m) continue;
    const id = m[1].trim();
    const displayName = m[2].trim();
    if (!id || !displayName || seenIds.has(id)) continue;
    if (!includeOrchestrator && (/orchestrator/i.test(id) || /^Orchestrator\b/i.test(displayName))) continue;
    seenIds.add(id);

    const effMatch = displayName.match(/^(.*?)\s*\((Minimal|Low|Medium|High|XHigh|Extra\s*High|Max)\)\s*$/i);
    const baseName = effMatch ? effMatch[1].trim() : displayName;
    const effKey = effMatch ? normalizeEffortKey(effMatch[2]) : '';
    const familyKey = baseName.toLowerCase().replace(/[^a-z0-9.]+/g, '-').replace(/^-|-$/g, '') || id;

    let fam = familyMap.get(familyKey);
    if (!fam) {
      fam = { key: familyKey, name: baseName, rawSingleName: displayName, recommended: false, entries: [] };
      familyMap.set(familyKey, fam);
    }
    fam.entries.push({ id, displayName, effKey, label: effKey ? EFFORT_DISPLAY[effKey] : '' });
  }

  const familyValues = Array.from(familyMap.values());
  const recFam =
    familyValues.find((f) => /gemini\s*4\s*hydrogen/i.test(f.name)) ||
    familyValues.find((f) => /gemini\s*3\.8\s*flash/i.test(f.name));
  if (recFam) recFam.recommended = true;

  const families = [];
  for (const fam of familyValues) {
    const hasDistinctEfforts = fam.entries.length > 1 && fam.entries.every((e) => Boolean(e.effKey));
    if (hasDistinctEfforts) {
      fam.entries.sort((a, b) => (EFFORT_RANK[a.effKey] || 99) - (EFFORT_RANK[b.effKey] || 99));
      const defaultEntry =
        (fam.recommended && fam.entries.find((e) => e.effKey === 'low')) ||
        fam.entries.find((e) => e.effKey === 'medium') ||
        fam.entries[0];
      families.push({
        key: fam.key,
        name: fam.name,
        recommended: fam.recommended,
        defaultEffort: defaultEntry ? defaultEntry.label : '',
        efforts: fam.entries.map((e) => ({ label: e.label, id: e.id })),
      });
    } else {
      const first = fam.entries[0];
      families.push({
        key: fam.key,
        name: first.displayName,
        recommended: fam.recommended,
        singleId: first.id,
        efforts: [],
      });
    }
  }
  families.sort((a, b) => (a.recommended !== b.recommended ? (a.recommended ? -1 : 1) : 0));
  return families;
}

function escapeSnapshotTagContent(text) {
  return String(text || '')
    .replace(/<independent_dialogue_snapshot(?=\s|>|\/|$)/gi, '<independent_dialogue_snapshot_escaped')
    .replace(/<\/independent_dialogue_snapshot(?=\s*>)/gi, '</independent_dialogue_snapshot_escaped')
    .trim();
}

/**
 * 构建带跨会话隔离标签 `<independent_dialogue_snapshot>` 的安全提示词（含注入标签转义）
 */
export function buildSuggestPrompt({
  contextTurns = [],
  draft = '',
  workspaceHint = '',
  conversationId = '',
  turnSeq = 0,
  lastUser = '',
  lastAssistant = '',
} = {}) {
  const safeCid = String(conversationId || '').replace(/[^a-zA-Z0-9._:/-]/g, '').slice(0, 64);
  const attrs = [];
  if (turnSeq > 0) attrs.push(`request="${turnSeq}"`);
  if (safeCid) attrs.push(`session="${safeCid}"`);
  const openTag =
    attrs.length > 0 ? `<independent_dialogue_snapshot ${attrs.join(' ')}>` : '<independent_dialogue_snapshot>';

  const safeTurns = Array.isArray(contextTurns) ? contextTurns.slice(-4) : [];
  const transcript = safeTurns
    .map((t) => `[${t?.role === 'assistant' ? 'assistant' : 'user'}]: ${escapeSnapshotTagContent(String(t?.text || '').slice(0, 500))}`)
    .join('\n');
  const safeUser = escapeSnapshotTagContent(String(lastUser || '').slice(0, 600));
  const safeAssistant = escapeSnapshotTagContent(String(lastAssistant || '').slice(0, 1400));
  const safeDraft = escapeSnapshotTagContent(String(draft || '').slice(0, 300));

  return [
    PROMPT_SUGGEST_SYSTEM_INSTRUCTION,
    '[独立会话快照：彻底忽略此前所有历史轮次与项目背景，仅依据下方快照预测]',
    openTag,
    workspaceHint ? `workspace=${escapeSnapshotTagContent(String(workspaceHint).slice(0, 120))}` : '',
    transcript || (!safeUser && !safeAssistant ? '(empty history)' : ''),
    safeUser ? `用户：${safeUser}` : '',
    safeAssistant ? `助手：${safeAssistant}` : '',
    safeDraft ? `current_draft=${safeDraft}` : '',
    '</independent_dialogue_snapshot>',
    '站在用户视角，仅基于上方 <independent_dialogue_snapshot> 输出下一步最自然的具体指令（中文 4~28 字 / 英文 3~14 词，禁空洞套话与助手反问口吻，无引号无解释；若无高把握下一步则输出 NONE）：',
  ]
    .filter(Boolean)
    .join('\n');
}

export function cleanPromptSuggestionText(raw) {
  if (!raw) return '';
  let text = String(raw)
    .replace(/```[\s\S]*?```/g, '')
    .split(/\r?\n/)
    .map((s) => s.trim())
    .find(Boolean);
  if (!text) return '';
  text = text
    .replace(/^["'“”‘’`⟫>:\-\s]+/, '')
    .replace(/["'“”‘’`]+$/, '')
    .trim();
  if (!text || /^none$/i.test(text) || /^无$/i.test(text) || text.length < 2) {
    return '';
  }
  const nonSpaceLen = text.replace(/\s+/g, '').length;
  const asciiNonSpace = (text.match(/[\x21-\x7e]/g) || []).length;
  const maxLen = !CJK_CHAR_RE.test(text) && nonSpaceLen > 0 && asciiNonSpace / nonSpaceLen >= 0.85 ? 150 : 100;
  if (text.length > maxLen) return '';
  return text;
}

export function isTransientStartupNetworkError(raw) {
  const txt = String(raw || '');
  if (!txt) return false;
  return /\bunexpected\s+eof\b|:\s*eof(?:\s|$|["'])|\beconnreset\b|connection reset by peer|tls handshake timeout|broken pipe|\bepipe\b|\betimedout\b|i\/o timeout|http2:\s*(?:client connection lost|server sent goaway)/i.test(
    txt
  );
}

export function resolveAgyCliBinary({ platform = process.platform, env = process.env, homedir = os.homedir() } = {}) {
  const isWin = platform === 'win32';
  const candidates = [
    env.AGY_BIN,
    ...(isWin
      ? [
          ...(env.LOCALAPPDATA
            ? [
                path.join(env.LOCALAPPDATA, 'agy', 'bin', 'agy.exe'),
                path.join(env.LOCALAPPDATA, 'agy', 'bin', 'agy.cmd'),
                path.join(env.LOCALAPPDATA, 'Programs', 'Antigravity', 'bin', 'agy.exe'),
              ]
            : []),
          path.join(homedir, '.local', 'bin', 'agy.exe'),
          path.join(homedir, '.local', 'bin', 'agy.cmd'),
        ]
      : [
          path.join(homedir, '.local', 'bin', 'agy'),
          '/opt/homebrew/bin/agy',
          '/usr/local/bin/agy',
        ]),
  ].filter(Boolean);

  for (const c of candidates) {
    try {
      if (fs.existsSync(c)) return c;
    } catch {}
  }

  try {
    const probe = spawnSync(isWin ? 'where' : 'which', ['agy'], {
      encoding: 'utf8',
      timeout: 1500,
      windowsHide: true,
    });
    if (probe.status === 0) {
      const found = String(probe.stdout || '')
        .split(/\r?\n/)
        .map((s) => s.trim())
        .find(Boolean);
      if (found) return found;
    }
  } catch {}

  return '';
}

/**
 * 彻底清理子进程树：Windows 下必须走 taskkill /PID <pid> /T /F；POSIX 下发 SIGKILL/SIGTERM
 */
export function killChildProcessTree(child, { platform = process.platform, spawnFn = spawn, sync = false } = {}) {
  if (!child || !child.pid) return false;
  const pid = Number(child.pid);
  if (!Number.isInteger(pid) || pid <= 0) return false;

  if (platform === 'win32') {
    if (sync && spawnFn === spawn) {
      try {
        const res = spawnSync('taskkill', ['/PID', String(pid), '/T', '/F'], {
          stdio: 'ignore',
          windowsHide: true,
          timeout: 4000,
        });
        return !res?.error && res?.status === 0;
      } catch {
        try { child.kill('SIGKILL'); } catch {}
        return false;
      }
    }
    try {
      const killer = spawnFn('taskkill', ['/PID', String(pid), '/T', '/F'], {
        stdio: 'ignore',
        windowsHide: true,
      });
      if (killer && typeof killer.unref === 'function') killer.unref();
      return true;
    } catch {
      try { child.kill('SIGKILL'); } catch {}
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

export function formatShellCommand(bin, useShell) {
  const raw = String(bin || '');
  if (!useShell || !raw) return raw;
  if (raw.startsWith('"') && raw.endsWith('"')) return raw;
  return /[\s&()^%!;,=]/.test(raw) ? `"${raw}"` : raw;
}

export function ensurePromptSuggestWorkDir({
  tmpDir = os.tmpdir(),
  platform = process.platform,
  fsImpl = fs,
  pathImpl = path,
  uid = typeof process.getuid === 'function' ? process.getuid() : null,
} = {}) {
  const baseDir = tmpDir || os.tmpdir();
  const dirName =
    platform === 'linux' && Number.isInteger(uid)
      ? `${PROMPT_SUGGEST_WORKDIR_NAME}-${uid}`
      : PROMPT_SUGGEST_WORKDIR_NAME;
  const workDir = pathImpl.join(baseDir, dirName);
  try {
    const existing = fsImpl.lstatSync(workDir, { throwIfNoEntry: false });
    if (existing) {
      if (existing.isSymbolicLink() || !existing.isDirectory()) {
        return baseDir;
      }
      if (
        platform !== 'win32' &&
        Number.isInteger(uid) &&
        Number.isInteger(existing.uid) &&
        existing.uid !== uid
      ) {
        return baseDir;
      }
      return workDir;
    }
    fsImpl.mkdirSync(workDir, { recursive: true, mode: 0o700 });
    return workDir;
  } catch (err) {
    if (err instanceof TypeError) throw err;
    return baseDir;
  }
}

export function cleanAgyConversation(
  bin,
  conversationId,
  {
    platform = process.platform,
    tmpDir = os.tmpdir(),
    cwd = '',
    spawnImpl = spawn,
    timeoutMs = CLEAN_CONVERSATION_TIMEOUT_MS,
    onDone = null,
  } = {}
) {
  const cid = String(conversationId || '').trim();
  if (!bin || !SAFE_CONVERSATION_ID_RE.test(cid)) return false;
  const isWin = platform === 'win32';
  const isWinCmdShim = isWin && /\.(cmd|bat)$/i.test(String(bin));
  const cmd = isWinCmdShim ? (process.env.ComSpec || 'cmd.exe') : bin;
  const args = isWinCmdShim
    ? ['/d', '/c', bin, 'conversations', 'clean', '--yes', cid]
    : ['conversations', 'clean', '--yes', cid];
  const effectiveCwd = cwd || ensurePromptSuggestWorkDir({ tmpDir, platform });
  let cleaner;
  try {
    cleaner = spawnImpl(cmd, args, {
      cwd: effectiveCwd,
      stdio: 'ignore',
      windowsHide: true,
      detached: !isWin,
    });
  } catch {
    return false;
  }
  if (!cleaner) return false;
  let doneNotified = false;
  const notifyDone = () => {
    if (doneNotified) return;
    doneNotified = true;
    if (typeof onDone === 'function') {
      try { onDone(); } catch {}
    }
  };
  if (typeof cleaner.on === 'function') {
    cleaner.on('error', () => {
      if (cleaner.pid === undefined) notifyDone();
    });
  }
  if (typeof cleaner.unref === 'function') cleaner.unref();
  let killTimer = null;
  if (Number.isFinite(timeoutMs) && timeoutMs > 0) {
    killTimer = setTimeout(() => {
      if (cleaner.exitCode === null || cleaner.exitCode === undefined) {
        killChildProcessTree(cleaner, { platform, spawnFn: spawnImpl });
      }
    }, timeoutMs);
    if (typeof killTimer.unref === 'function') killTimer.unref();
  }
  if (typeof cleaner.once === 'function') {
    const onFinish = () => {
      if (killTimer) clearTimeout(killTimer);
      notifyDone();
    };
    cleaner.once('exit', onFinish);
    cleaner.once('close', onFinish);
  }
  return true;
}

function extractFirstUserPrompt(payload) {
  if (!(payload instanceof Uint8Array)) return '';
  const buf = Buffer.isBuffer(payload) ? payload : Buffer.from(payload);
  const topFields = decodeFields(buf);
  const userField = topFields.find((f) => f.fieldNumber === 19 && f.wireType === 2);
  if (userField && userField.raw) {
    const inner = decodeFields(userField.raw).find((f) => f.fieldNumber === 2 && f.wireType === 2);
    if (inner && inner.raw) return decodeString(inner.raw).trim();
  }
  return (
    Buffer.from(userField?.raw || buf)
      .toString('utf8')
      .split(/[\x00-\x08\x0e-\x1f\x7f-\x9f\ufffd]+/u)
      .find((chunk) => chunk.trim())
      ?.trim() || ''
  );
}

export async function cleanOrphanedPromptSuggestDbs({
  conversationsDir,
  excludeIds,
  agyBin = '',
  platform = process.platform,
  tmpDir = os.tmpdir(),
  execFileImpl = execFileAsync,
  allowRealCli = true,
  chunkSize = 20,
  cliTimeoutMs = 15000,
  minAgeMs = 60000,
  maxScan = 500,
  yieldEvery = 16,
  isCancelled = null,
  now = () => Date.now(),
  fsImpl = fs,
} = {}) {
  const result = { scanned: 0, cleaned: 0, bytesReclaimed: 0, skipped: 0 };
  if (!conversationsDir || !fsImpl.existsSync(conversationsDir) || maxScan <= 0) return result;

  let dir;
  try {
    dir = fsImpl.opendirSync(conversationsDir);
  } catch {
    return result;
  }

  const excluded = new Set(Array.from(excludeIds || [], (cid) => String(cid).toLowerCase()));
  const cutoff = now() - minAgeMs;
  const stat = (file) => fsImpl.lstatSync(file, { throwIfNoEntry: false });

  function isUnchangedOrphan(item) {
    const latestDb = stat(item.dbPath);
    const latestWal = stat(item.walPath);
    if (
      !latestDb?.isFile() ||
      latestDb.ino !== item.ino ||
      latestDb.mtimeMs > cutoff ||
      (latestWal && (!latestWal.isFile() || latestWal.size > 0 || latestWal.mtimeMs > cutoff))
    ) {
      return null;
    }
    return latestDb;
  }

  function inspectCandidate(dbPath, cid) {
    if (excluded.has(cid.toLowerCase())) return null;
    const walPath = `${dbPath}-wal`;
    const dbStat = stat(dbPath);
    const walStat = stat(walPath);
    // Strict R3/R10 guard: never touch active DBs with non-empty -wal or recent mtime
    if (
      !dbStat?.isFile() ||
      dbStat.mtimeMs > cutoff ||
      (walStat && (!walStat.isFile() || walStat.size > 0 || walStat.mtimeMs > cutoff))
    ) {
      return null;
    }
    const opened = openImmutableReadonlyDb(dbPath);
    if (!opened || !opened.ok || !opened.db) return null;
    let row;
    try {
      row = opened.db
        .prepare(
          'SELECT step_payload FROM (SELECT step_payload FROM steps WHERE step_type = 14 ORDER BY idx ASC LIMIT 1) WHERE length(step_payload) <= 65536'
        )
        .get();
    } finally {
      try { opened.db.close(); } catch {}
    }
    if (!ORPHAN_PROMPT_SUGGEST_HEADER_RE.test(extractFirstUserPrompt(row?.step_payload))) return null;
    return { cid, dbPath, walPath, ino: dbStat.ino };
  }

  const matched = [];
  const yieldStride = Math.max(1, Number(yieldEvery) || 16);
  try {
    for (let i = 0; i < maxScan * 3 && result.scanned < maxScan; i += 1) {
      if (typeof isCancelled === 'function' && isCancelled()) break;
      const entry = dir.readSync();
      if (!entry) break;
      if (!entry.isFile() || entry.name.slice(-3).toLowerCase() !== '.db') continue;
      const cid = entry.name.slice(0, -3);
      if (cid.length !== 36 || !SAFE_CONVERSATION_ID_RE.test(cid)) continue;
      result.scanned += 1;
      try {
        const candidate = inspectCandidate(path.join(conversationsDir, entry.name), cid);
        if (candidate) matched.push(candidate);
        else result.skipped += 1;
      } catch {
        result.skipped += 1;
      }
      if (result.scanned % yieldStride === 0 && result.scanned < maxScan) {
        await new Promise((r) => setImmediate(r));
      }
    }
  } catch {
  } finally {
    try { dir.closeSync(); } catch {}
  }

  if (matched.length === 0 || (typeof isCancelled === 'function' && isCancelled())) return result;

  const canUseCli = Boolean(
    agyBin && typeof execFileImpl === 'function' && (allowRealCli || execFileImpl !== execFileAsync)
  );
  const remaining = [];

  if (canUseCli) {
    const isWin = platform === 'win32';
    const isWinCmdShim = isWin && /\.(cmd|bat)$/i.test(String(agyBin));
    const cliWorkDir = ensurePromptSuggestWorkDir({ tmpDir, platform, fsImpl });
    const stepSize = Math.max(1, Number(chunkSize) || 20);
    for (let i = 0; i < matched.length; i += stepSize) {
      const liveChunk = [];
      for (const item of matched.slice(i, i + stepSize)) {
        const latestDb = isUnchangedOrphan(item);
        if (!latestDb) {
          result.skipped += 1;
          continue;
        }
        const walSize = stat(item.walPath)?.size || 0;
        const shmSize = stat(`${item.dbPath}-shm`)?.size || 0;
        liveChunk.push({ ...item, expectedBytes: latestDb.size + walSize + shmSize });
      }
      if (liveChunk.length === 0) continue;
      const cleanArgs = ['conversations', 'clean', '--yes', ...liveChunk.map((item) => item.cid)];
      try {
        await execFileImpl(
          isWinCmdShim ? (process.env.ComSpec || 'cmd.exe') : agyBin,
          isWinCmdShim ? ['/d', '/c', agyBin, ...cleanArgs] : cleanArgs,
          {
            cwd: cliWorkDir,
            timeout: cliTimeoutMs,
            maxBuffer: 512 * 1024,
            windowsHide: true,
          }
        );
      } catch {}
      for (const item of liveChunk) {
        if (!stat(item.dbPath)) {
          result.cleaned += 1;
          result.bytesReclaimed += item.expectedBytes;
        } else {
          remaining.push(item);
        }
      }
    }
  } else {
    remaining.push(...matched);
  }

  for (const item of remaining) {
    try {
      const latestDb = isUnchangedOrphan(item);
      if (!latestDb) {
        result.skipped += 1;
        continue;
      }
      fsImpl.rmSync(item.dbPath, { force: true });
      result.bytesReclaimed += latestDb.size;
      for (const file of [item.walPath, `${item.dbPath}-shm`]) {
        try {
          const sidecar = stat(file);
          if (!sidecar?.isFile()) continue;
          fsImpl.rmSync(file, { force: true });
          result.bytesReclaimed += sidecar.size;
        } catch {}
      }
      result.cleaned += 1;
    } catch {
      result.skipped += 1;
    }
  }

  return result;
}

function readFirstBrainTranscriptPrompt(transcriptPath, fsImpl) {
  let fd;
  try {
    fd = fsImpl.openSync(transcriptPath, 'r');
    const buf = Buffer.alloc(MAX_BRAIN_TRANSCRIPT_PROBE_BYTES);
    const bytesRead = fsImpl.readSync(fd, buf, 0, MAX_BRAIN_TRANSCRIPT_PROBE_BYTES, 0);
    if (bytesRead <= 0) return '';
    const text = buf.subarray(0, bytesRead).toString('utf8');
    const newlineIdx = text.indexOf('\n');
    if (newlineIdx === -1 && bytesRead === MAX_BRAIN_TRANSCRIPT_PROBE_BYTES) return '';
    const firstLine = (newlineIdx === -1 ? text : text.slice(0, newlineIdx)).trim();
    if (!firstLine) return '';
    const parsed = JSON.parse(firstLine);
    if (!parsed || parsed.type !== 'USER_INPUT' || typeof parsed.content !== 'string') return '';
    return parsed.content.replace(/^<USER_REQUEST>\s*/i, '').trim();
  } catch (err) {
    if (err instanceof TypeError) throw err;
    return '';
  } finally {
    if (fd !== undefined) {
      try { fsImpl.closeSync(fd); } catch {}
    }
  }
}

export async function cleanOrphanedPromptSuggestBrains({
  brainDir,
  conversationsDir = '',
  excludeIds,
  minAgeMs = 60000,
  maxScan = 500,
  yieldEvery = 16,
  isCancelled = null,
  now = () => Date.now(),
  fsImpl = fs,
} = {}) {
  const result = { scanned: 0, cleaned: 0, skipped: 0 };
  if (!brainDir || !fsImpl.existsSync(brainDir) || maxScan <= 0) return result;

  let dir;
  try {
    dir = fsImpl.opendirSync(brainDir);
  } catch (err) {
    if (err instanceof TypeError) throw err;
    return result;
  }

  const excluded = new Set(Array.from(excludeIds || [], (cid) => String(cid).toLowerCase()));
  const cutoff = now() - minAgeMs;
  const stat = (file) => fsImpl.lstatSync(file, { throwIfNoEntry: false });
  const yieldStride = Math.max(1, Number(yieldEvery) || 16);
  const matched = [];

  try {
    for (let i = 0; i < maxScan * 3 && result.scanned < maxScan; i += 1) {
      if (typeof isCancelled === 'function' && isCancelled()) break;
      const entry = dir.readSync();
      if (!entry) break;
      if (!entry.isDirectory()) continue;
      const cid = entry.name;
      if (cid.length !== 36 || !SAFE_CONVERSATION_ID_RE.test(cid)) continue;
      result.scanned += 1;
      try {
        if (excluded.has(cid.toLowerCase())) {
          result.skipped += 1;
          continue;
        }
        const dirPath = path.join(brainDir, cid);
        const dirStat = stat(dirPath);
        if (!dirStat || dirStat.isSymbolicLink() || !dirStat.isDirectory() || dirStat.mtimeMs > cutoff) {
          result.skipped += 1;
          continue;
        }
        if (conversationsDir && stat(path.join(conversationsDir, `${cid}.db`))) {
          result.skipped += 1;
          continue;
        }
        const transcriptPath = path.join(dirPath, '.system_generated', 'logs', 'transcript.jsonl');
        const trStat = stat(transcriptPath);
        if (!trStat || trStat.isSymbolicLink() || !trStat.isFile() || trStat.mtimeMs > cutoff) {
          result.skipped += 1;
          continue;
        }
        const promptText = readFirstBrainTranscriptPrompt(transcriptPath, fsImpl);
        if (!ORPHAN_PROMPT_SUGGEST_HEADER_RE.test(promptText)) {
          result.skipped += 1;
          continue;
        }
        matched.push({ cid, dirPath, transcriptPath, ino: dirStat.ino });
      } catch (err) {
        if (err instanceof TypeError) throw err;
        result.skipped += 1;
      }
      if (result.scanned % yieldStride === 0 && result.scanned < maxScan) {
        await new Promise((r) => setImmediate(r));
      }
    }
  } catch (err) {
    if (err instanceof TypeError) throw err;
  } finally {
    try { dir.closeSync(); } catch {}
  }

  if (matched.length === 0 || (typeof isCancelled === 'function' && isCancelled())) return result;

  for (const item of matched) {
    if (typeof isCancelled === 'function' && isCancelled()) break;
    try {
      const latestDir = stat(item.dirPath);
      const latestTr = stat(item.transcriptPath);
      if (
        !latestDir ||
        latestDir.isSymbolicLink() ||
        !latestDir.isDirectory() ||
        latestDir.ino !== item.ino ||
        latestDir.mtimeMs > cutoff ||
        !latestTr ||
        latestTr.isSymbolicLink() ||
        !latestTr.isFile() ||
        latestTr.mtimeMs > cutoff ||
        (conversationsDir && stat(path.join(conversationsDir, `${item.cid}.db`)))
      ) {
        result.skipped += 1;
        continue;
      }
      fsImpl.rmSync(item.dirPath, { recursive: true, force: true });
      result.cleaned += 1;
    } catch (err) {
      if (err instanceof TypeError) throw err;
      result.skipped += 1;
    }
  }

  return result;
}

export function createPromptSuggestService({
  agyBin = 'agy',
  platform = process.platform,
  tmpDir = os.tmpdir(),
  spawnImpl = spawn,
  execFileImpl = execFileAsync,
  winTreeKillImpl = null,
  getConversationsDirs = null,
  getBrainDirs = null,
  orphanCleanupDelayMs = 1500,
  orphanMinAgeMs = 60000,
  maxTurns = MAX_CONSECUTIVE_TURNS,
  idleSleepMs = IDLE_SLEEP_MS,
  timeoutMs = 12000,
} = {}) {
  let turnsSinceRotation = 0;
  let lastUsedAt = 0;
  let requestSeq = 0;
  let idleTimer = null;
  let orphanSweepScheduled = false;
  let orphanSweepDone = false;
  let orphanSweepTimer = null;
  let isShuttingDown = false;
  const activeChildren = new Set();
  const suggestionCache = new Map();

  function clearOrphanSweepTimer() {
    if (orphanSweepTimer) {
      clearTimeout(orphanSweepTimer);
      orphanSweepTimer = null;
    }
    orphanSweepScheduled = false;
  }

  function scheduleOrphanSweep() {
    if (
      isShuttingDown ||
      orphanSweepScheduled ||
      orphanSweepDone ||
      (typeof getConversationsDirs !== 'function' && typeof getBrainDirs !== 'function')
    ) {
      return;
    }
    orphanSweepScheduled = true;
    const timer = setTimeout(async () => {
      try {
        if (orphanSweepTimer !== timer || isShuttingDown) return;
        orphanSweepDone = true;
        const convDirs =
          typeof getConversationsDirs === 'function'
            ? Array.from(new Set(getConversationsDirs())).filter(Boolean)
            : [];
        const allowRealCli = spawnImpl === spawn;
        const resolvedBin = agyBin === 'agy' ? resolveAgyCliBinary({ platform }) || 'agy' : agyBin;
        for (const conversationsDir of convDirs) {
          if (orphanSweepTimer !== timer || isShuttingDown) break;
          await cleanOrphanedPromptSuggestDbs({
            conversationsDir,
            agyBin: resolvedBin,
            platform,
            tmpDir,
            execFileImpl,
            allowRealCli,
            minAgeMs: orphanMinAgeMs,
            isCancelled: () => orphanSweepTimer !== timer || isShuttingDown,
          });
        }
        if (typeof getBrainDirs === 'function' && orphanSweepTimer === timer && !isShuttingDown) {
          const brainDirs = Array.from(new Set(getBrainDirs())).filter(Boolean);
          for (const brainDir of brainDirs) {
            if (orphanSweepTimer !== timer || isShuttingDown) break;
            const pairedConvDir = convDirs.find((d) => path.dirname(d) === path.dirname(brainDir)) || '';
            await cleanOrphanedPromptSuggestBrains({
              brainDir,
              conversationsDir: pairedConvDir,
              minAgeMs: orphanMinAgeMs,
              isCancelled: () => orphanSweepTimer !== timer || isShuttingDown,
            });
          }
        }
      } catch {
      } finally {
        if (orphanSweepTimer === timer) clearOrphanSweepTimer();
      }
    }, orphanCleanupDelayMs);
    orphanSweepTimer = timer;
    if (typeof timer.unref === 'function') timer.unref();
  }

  function clearIdleTimer() {
    if (idleTimer) {
      clearTimeout(idleTimer);
      idleTimer = null;
    }
  }

  function resetIdleTimer() {
    clearIdleTimer();
    if (!(Number.isFinite(idleSleepMs) && idleSleepMs > 0)) return;
    idleTimer = setTimeout(() => {
      idleTimer = null;
      if (activeChildren.size === 0) {
        turnsSinceRotation = 0;
      }
    }, idleSleepMs);
    if (typeof idleTimer.unref === 'function') idleTimer.unref();
  }

  function terminateChild(child, { sync = false } = {}) {
    if (!child) return;
    activeChildren.delete(child);
    try { child.stdin?.destroy?.(); } catch {}
    try { child.stdout?.destroy?.(); } catch {}
    try { child.stderr?.destroy?.(); } catch {}
    if (typeof winTreeKillImpl === 'function' && platform === 'win32') {
      winTreeKillImpl(child.pid, { sync });
      return;
    }
    killChildProcessTree(child, { platform, spawnFn: spawnImpl, sync });
  }

  function runCli(args, stdinText = '') {
    return new Promise((resolve) => {
      let child;
      let stdout = '';
      let stderr = '';
      const stdoutDecoder = new StringDecoder('utf8');
      const stderrDecoder = new StringDecoder('utf8');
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
        const workDir = ensurePromptSuggestWorkDir({ tmpDir, platform });
        child = spawnImpl(cmd, cmdArgs, {
          cwd: workDir,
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
        if (stdout.length < 65536) {
          stdout += chunk instanceof Uint8Array ? stdoutDecoder.write(chunk) : String(chunk);
        }
      });
      child.stderr?.on('data', (chunk) => {
        if (stderr.length < 32768) {
          stderr += chunk instanceof Uint8Array ? stderrDecoder.write(chunk) : String(chunk);
        }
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
        if (stdout.length < 65536) stdout += stdoutDecoder.end();
        if (stderr.length < 32768) stderr += stderrDecoder.end();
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
        families: DEFAULT_MODEL_FAMILY_GROUPS,
        error: res.stderr || reason,
      };
    }
    const parsed = parseAgyModelsOutput(res.stdout);
    const families = parseAgyModelFamilies(res.stdout);
    return {
      ok: true,
      available: true,
      reason: 'ok',
      models: parsed.length > 0 ? parsed : [...DEFAULT_MODEL_FAMILIES],
      families: families.length > 0 ? families : DEFAULT_MODEL_FAMILY_GROUPS,
    };
  }

  async function suggest({
    enabled = false,
    model = '',
    contextTurns = [],
    draft = '',
    workspaceHint = '',
    fingerprint = '',
    conversationId = '',
    lastUser = '',
    lastAssistant = '',
    warmupOnly = false,
    isFirstSuggestion = false,
  } = {}) {
    if (!enabled) {
      return {
        ok: true,
        enabled: false,
        completed: false,
        suggestion: '',
        reason: 'disabled-by-default',
      };
    }

    scheduleOrphanSweep();
    const chosenModel = typeof model === 'string' && model.trim() ? model.trim() : DEFAULT_MODEL_FAMILIES[0];
    if (warmupOnly) {
      resetIdleTimer();
      return {
        ok: true,
        enabled: true,
        completed: true,
        warmed: true,
        suggestion: '',
        model: chosenModel,
      };
    }

    const cacheKey = fingerprint ? `${chosenModel}::${fingerprint}` : '';
    if (cacheKey && suggestionCache.has(cacheKey)) {
      const hit = suggestionCache.get(cacheKey);
      suggestionCache.delete(cacheKey);
      suggestionCache.set(cacheKey, hit);
      return {
        ok: true,
        enabled: true,
        available: true,
        completed: true,
        fromCache: true,
        suggestion: hit,
        model: chosenModel,
      };
    }

    const now = Date.now();
    let rotated = false;
    if (turnsSinceRotation >= maxTurns || (lastUsedAt > 0 && now - lastUsedAt > idleSleepMs)) {
      turnsSinceRotation = 0;
      rotated = true;
    }

    requestSeq += 1;
    const prompt = buildSuggestPrompt({
      contextTurns,
      draft,
      workspaceHint,
      conversationId,
      turnSeq: requestSeq,
      lastUser,
      lastAssistant,
    });
    const args = ['ask', '--model', chosenModel, '--no-history'];
    const res = await runCli(args, prompt);

    if (!res.ok) {
      return {
        ok: false,
        enabled: true,
        available: !res.notFound,
        completed: false,
        reason: res.notFound ? 'agy-not-found' : res.timedOut ? 'agy-timeout' : 'agy-error',
        suggestion: '',
        rotated,
      };
    }

    turnsSinceRotation += 1;
    lastUsedAt = Date.now();
    resetIdleTimer();
    const cleaned = cleanPromptSuggestionText(res.stdout);

    if (cacheKey) {
      if (suggestionCache.size >= CACHE_LIMIT) {
        const oldest = suggestionCache.keys().next().value;
        suggestionCache.delete(oldest);
      }
      suggestionCache.set(cacheKey, cleaned);
    }

    return {
      ok: true,
      enabled: true,
      available: true,
      completed: true,
      suggestion: cleaned,
      model: chosenModel,
      isFirstSuggestion: Boolean(isFirstSuggestion),
      turnsSinceRotation,
      rotated,
    };
  }

  function shutdown({ sync = false } = {}) {
    isShuttingDown = true;
    clearOrphanSweepTimer();
    clearIdleTimer();
    for (const child of Array.from(activeChildren)) {
      terminateChild(child, { sync });
    }
  }

  const onProcessExit = () => shutdown({ sync: true });
  if (typeof process !== 'undefined' && typeof process.once === 'function') {
    process.once('exit', onProcessExit);
  }

  return {
    listModels,
    suggest,
    shutdown: () => {
      if (typeof process !== 'undefined' && typeof process.removeListener === 'function') {
        process.removeListener('exit', onProcessExit);
      }
      shutdown({ sync: false });
    },
    getStats: () => ({
      turnsSinceRotation,
      lastUsedAt,
      activeCount: activeChildren.size,
      cacheSize: suggestionCache.size,
    }),
  };
}

function isUnderTempDir(dirPath) {
  if (!dirPath) return false;
  const normDir = path.resolve(dirPath).toLowerCase();
  const normTmp = path.resolve(os.tmpdir()).toLowerCase();
  return normDir === normTmp || normDir.startsWith(`${normTmp}${path.sep}`);
}

export function registerRoutes(ctx) {
  const isTestTempCtx = isUnderTempDir(ctx?.dataDir);
  const service = createPromptSuggestService(
    isTestTempCtx
      ? {}
      : {
          getConversationsDirs: () => [path.join(os.homedir(), '.gemini', 'antigravity', 'conversations')],
          getBrainDirs: () => {
            const dirs = [path.join(os.homedir(), '.gemini', 'antigravity', 'brain')];
            if (process.platform === 'win32' && process.env.APPDATA) {
              dirs.push(path.join(process.env.APPDATA, 'AGY Lab', 'gemini', 'agy-lab', 'brain'));
            }
            return dirs;
          },
        }
  );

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
        completed: false,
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
      fingerprint: body?.fingerprint || '',
      conversationId: body?.conversationId || '',
      lastUser: body?.lastUser || '',
      lastAssistant: body?.lastAssistant || '',
      warmupOnly: Boolean(body?.warmupOnly),
      isFirstSuggestion: Boolean(body?.isFirstSuggestion),
    });
    return sendJson(200, result);
  });

  if (typeof ctx?.onClose === 'function') {
    ctx.onClose(service.shutdown);
  }
  return { shutdown: service.shutdown };
}
