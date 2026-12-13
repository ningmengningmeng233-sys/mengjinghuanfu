const QUEUE_WARNING_THRESHOLD_MS = 30000;

export function classifyLogEvent(line) {
  const raw = String(line || '').trim();
  if (!raw) return null;

  const tsMatch = raw.match(/^(\d{4}-\d{2}-\d{2}[T\s]\d{2}:\d{2}:\d{2}(?:\.\d+)?Z?)/);
  const timestamp = tsMatch ? tsMatch[1] : null;
  const modelMatch = raw.match(/\bmodel=([A-Za-z0-9._:/-]+)/i);
  const statusMatch = raw.match(/\bstatus=(\d{3})\b/i);
  const attemptMatch = raw.match(/\battempt=(\d+)\b/i);
  const backoffMatch = raw.match(/\bbackoffMs=(\d+)\b/i);
  const queueMatch = raw.match(/\b(?:ttft_queue_ms|queue_wait_ms)=(\d+)\b/i);

  const lower = raw.toLowerCase();
  let category = 'info';
  if (lower.includes('429') || lower.includes('rate_limit') || lower.includes('too many requests')) {
    category = 'rate_limit';
  } else if (lower.includes('context_length_exceeded') || lower.includes('context overflow') || lower.includes('prompt is too long')) {
    category = 'context_overflow';
  } else if (lower.includes('quota_exhausted') || lower.includes('insufficient_quota')) {
    category = 'quota_exhausted';
  } else if (lower.includes('401') || lower.includes('403') || lower.includes('unauthorized') || lower.includes('auth_error')) {
    category = 'auth_error';
  } else if (lower.includes('etimedout') || lower.includes('econnreset') || lower.includes('network_timeout') || lower.includes('503')) {
    category = 'network_timeout';
  } else if (lower.includes('error') || lower.includes('failed')) {
    category = 'provider_error';
  }

  const queueWaitMs = queueMatch ? Number(queueMatch[1]) : 0;
  const retryAttempt = attemptMatch ? Number(attemptMatch[1]) : 0;
  const isRetry = lower.includes('retry') || retryAttempt > 0;

  return {
    timestamp,
    model: modelMatch ? modelMatch[1] : null,
    statusCode: statusMatch ? Number(statusMatch[1]) : null,
    retryAttempt,
    isRetry,
    backoffMs: backoffMatch ? Number(backoffMatch[1]) : 0,
    queueWaitMs,
    queueWarning30s: queueWaitMs >= QUEUE_WARNING_THRESHOLD_MS,
    category,
    raw,
  };
}

export function parseLsLogs(logText) {
  const lines = String(logText || '').split(/\r?\n/);
  const events = [];
  const summary = {
    totalLines: lines.length,
    retries: 0,
    queueWarnings30s: 0,
    byCategory: {},
  };

  for (const line of lines) {
    const evt = classifyLogEvent(line);
    if (!evt) continue;
    events.push(evt);
    if (evt.isRetry) summary.retries += 1;
    if (evt.queueWarning30s) summary.queueWarnings30s += 1;
    summary.byCategory[evt.category] = (summary.byCategory[evt.category] || 0) + 1;
  }

  return { events, summary };
}
