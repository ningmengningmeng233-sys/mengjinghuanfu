/**
 * @file src/core/services/enhancer-service.mjs
 * @description Milestone 3 — Ch23 提示词结构化增强服务（零依赖，DSH 模式下禁止任何外部网络转发）
 *
 * 路由：
 *  - POST /api/prompt-enhance
 */

export function classifyEnhancementTask(prompt = '') {
  const s = String(prompt || '').toLowerCase();
  if (/fix|bug|error|报错|异常|崩溃|修复|排查|trace|stack/.test(s)) return 'debug';
  if (/refactor|重构|拆分|优化|architecture|架构|性能/.test(s)) return 'refactor';
  if (/test|单测|测试|verify|断言|spec/.test(s)) return 'testing';
  if (/ui|css|样式|页面|组件|布局|玻璃|主题/.test(s)) return 'ui';
  return 'implement';
}

export function buildEnhancementSystemPrompt(taskType = 'implement') {
  const hints = {
    debug: 'Prioritize root-cause analysis, reproduction steps, affected boundaries, and regression test verification.',
    refactor: 'Specify scope boundaries, invariants to preserve, interface compatibility, and step-by-step verification.',
    testing: 'Define test matrix, edge cases, mocks/stubs boundaries, and deterministic pass criteria.',
    ui: 'Clarify visual states (loading/empty/error/ready), responsive layout constraints, and accessibility fallbacks.',
    implement: 'Clarify inputs/outputs, architectural constraints, edge cases, and acceptance verification.',
  };
  return `You are a prompt structuring assistant. Task type: ${taskType}. ${hints[taskType] || hints.implement}`;
}

/**
 * 本地确定性结构化增强（无需外网、不泄露代码，作为主算法或远程回退）
 */
export function enhancePromptLocally(rawPrompt = '', { workspaceHint = '' } = {}) {
  const cleaned = String(rawPrompt || '').trim();
  if (!cleaned) {
    return {
      ok: false,
      reason: 'empty-prompt',
      enhancedPrompt: '',
      taskType: 'implement',
      mode: 'local',
    };
  }
  const taskType = classifyEnhancementTask(cleaned);
  const criteriaMap = {
    debug: '- 定位根本原因并说明触发链路\n- 修复同源缺陷而非仅打补丁\n- 补充/运行回归验证命令并给出实测输出',
    refactor: '- 严格保持既有公共接口与调用签名兼容\n- 拆解变更影响面并清理死代码\n- 运行类型检查与核心测试确保零回归',
    testing: '- 覆盖正常路径、边界空值与异常降级路径\n- 避免真实外部网络或宿主机污染\n- 输出可重复运行的自动化测试命令',
    ui: '- 覆盖正常/加载/空态/错误四态及高对比度/降动效降级\n- 保持样式作用域隔离，不破坏宿主结构\n- 检查可读性与交互可达性',
    implement: '- 明确输入输出契约与边界校验\n- 复用现有模块，零重复造轮子\n- 补充最小充分测试并实测通过',
  };

  const parts = [
    `【任务目标】\n${cleaned}`,
    workspaceHint ? `【工作区上下文】\n${String(workspaceHint).trim().slice(0, 200)}` : '',
    `【执行与验收标准 (${taskType})】\n${criteriaMap[taskType] || criteriaMap.implement}`,
  ].filter(Boolean);

  return {
    ok: true,
    taskType,
    mode: 'local',
    enhancedPrompt: parts.join('\n\n'),
  };
}

export function isBlockedSsrfHost(rawUrl = '') {
  try {
    const u = new URL(rawUrl);
    if (!['https:', 'http:'].includes(u.protocol)) return true;
    const host = u.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host === '0.0.0.0' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.') ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
      host.endsWith('.local') ||
      host.endsWith('.internal')
    ) {
      return true;
    }
    return false;
  } catch {
    return true;
  }
}

export function registerRoutes(ctx) {
  ctx.addRoute('POST', '/api/prompt-enhance', async (_req, _res, { readJsonBody, sendJson }) => {
    const store = typeof ctx.getV5Store === 'function' ? ctx.getV5Store() : {};
    const wb = store?.global?.workbench ?? store?.workbench ?? {};
    const body = await readJsonBody().catch(() => ({}));
    const rawPrompt = String(body?.prompt || '');
    const isDsh = body?.appId === 'dsh' || ctx?.appId === 'dsh' || store?.activeAppId === 'dsh';

    // DSH 或默认配置下均采用纯本地零外网结构化增强，确保绝对零数据外泄
    const result = enhancePromptLocally(rawPrompt, {
      workspaceHint: body?.workspaceHint || '',
    });

    if (!result.ok) {
      return sendJson(400, result);
    }

    return sendJson(200, {
      ...result,
      enabledByConfig: wb.promptEnhancer === true,
      dshGuarded: isDsh,
      remoteUsed: false,
    });
  });
}
