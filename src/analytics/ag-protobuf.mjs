export function decodeVarint(buf, offset = 0) {
  let result = 0n;
  let shift = 0n;
  let pos = offset;
  while (pos < buf.length) {
    const byte = buf[pos++];
    result |= BigInt(byte & 0x7f) << shift;
    if ((byte & 0x80) === 0) {
      return { value: Number(result <= BigInt(Number.MAX_SAFE_INTEGER) ? result : result), bigValue: result, nextOffset: pos };
    }
    shift += 7n;
    if (shift > 63n) break;
  }
  return { value: 0, bigValue: 0n, nextOffset: pos };
}

export function encodeVarint(num) {
  let n = BigInt(Math.max(0, Math.trunc(num)));
  const out = [];
  while (n >= 0x80n) {
    out.push(Number((n & 0x7fn) | 0x80n));
    n >>= 7n;
  }
  out.push(Number(n));
  return Buffer.from(out);
}

export function decodeFields(buf, start = 0, end = buf.length) {
  const fields = [];
  let pos = start;
  while (pos < end) {
    const tagRes = decodeVarint(buf, pos);
    if (tagRes.nextOffset === pos) break;
    pos = tagRes.nextOffset;
    const tag = tagRes.value;
    const fieldNumber = tag >>> 3;
    const wireType = tag & 0x07;
    if (fieldNumber <= 0) break;

    if (wireType === 0) {
      const valRes = decodeVarint(buf, pos);
      pos = valRes.nextOffset;
      fields.push({ fieldNumber, wireType, value: valRes.value, bigValue: valRes.bigValue });
    } else if (wireType === 1) {
      if (pos + 8 > end) break;
      const raw = buf.subarray(pos, pos + 8);
      pos += 8;
      fields.push({ fieldNumber, wireType, value: raw.readDoubleLE(0), raw });
    } else if (wireType === 2) {
      const lenRes = decodeVarint(buf, pos);
      pos = lenRes.nextOffset;
      const len = Math.max(0, Math.min(lenRes.value, end - pos));
      const raw = buf.subarray(pos, pos + len);
      pos += len;
      fields.push({ fieldNumber, wireType, value: raw, raw });
    } else if (wireType === 5) {
      if (pos + 4 > end) break;
      const raw = buf.subarray(pos, pos + 4);
      pos += 4;
      fields.push({ fieldNumber, wireType, value: raw.readFloatLE(0), raw });
    } else {
      break;
    }
  }
  return fields;
}

export function decodeString(raw) {
  if (!Buffer.isBuffer(raw) && !(raw instanceof Uint8Array)) return '';
  return Buffer.from(raw).toString('utf8');
}

function encodeFieldVarint(fieldNumber, val) {
  return Buffer.concat([encodeVarint((fieldNumber << 3) | 0), encodeVarint(val)]);
}

function encodeFieldDouble(fieldNumber, val) {
  const buf = Buffer.alloc(8);
  buf.writeDoubleLE(Number(val || 0), 0);
  return Buffer.concat([encodeVarint((fieldNumber << 3) | 1), buf]);
}

function encodeFieldBytes(fieldNumber, data) {
  const raw = Buffer.isBuffer(data) ? data : Buffer.from(String(data || ''), 'utf8');
  return Buffer.concat([encodeVarint((fieldNumber << 3) | 2), encodeVarint(raw.length), raw]);
}

export function encodeTestConversation({ cascadeId = '', steps = [] } = {}) {
  const parts = [];
  if (cascadeId) parts.push(encodeFieldBytes(1, cascadeId));
  for (const s of steps) {
    const sp = [];
    if (s.stepId) sp.push(encodeFieldBytes(1, s.stepId));
    if (s.role) sp.push(encodeFieldBytes(2, s.role));
    if (s.model) sp.push(encodeFieldBytes(3, s.model));
    if (s.inputTokens) sp.push(encodeFieldVarint(4, s.inputTokens));
    if (s.outputTokens) sp.push(encodeFieldVarint(5, s.outputTokens));
    if (s.thinkTokens) sp.push(encodeFieldVarint(6, s.thinkTokens));
    if (s.respTokens) sp.push(encodeFieldVarint(7, s.respTokens));
    if (s.cacheReadTokens) sp.push(encodeFieldVarint(8, s.cacheReadTokens));
    if (s.cacheWriteTokens) sp.push(encodeFieldVarint(9, s.cacheWriteTokens));
    if (s.contextTokens) sp.push(encodeFieldVarint(10, s.contextTokens));
    if (s.ttftSec) sp.push(encodeFieldDouble(11, s.ttftSec));
    if (s.streamSec) sp.push(encodeFieldDouble(12, s.streamSec));
    if (s.timestampMs) sp.push(encodeFieldVarint(13, s.timestampMs));
    if (s.forkId) sp.push(encodeFieldBytes(14, s.forkId));
    if (s.subagentId) sp.push(encodeFieldBytes(15, s.subagentId));
    if (s.compacted) sp.push(encodeFieldVarint(16, 1));
    if (s.compactSummaryBytes) sp.push(encodeFieldVarint(17, s.compactSummaryBytes));
    if (s.text) sp.push(encodeFieldBytes(18, s.text));
    parts.push(encodeFieldBytes(2, Buffer.concat(sp)));
  }
  return Buffer.concat(parts);
}

function decodeStepMessage(raw) {
  const fields = decodeFields(raw);
  const step = {
    stepId: '',
    role: 'assistant',
    model: '',
    inputTokens: 0,
    outputTokens: 0,
    thinkTokens: 0,
    respTokens: 0,
    cacheReadTokens: 0,
    cacheWriteTokens: 0,
    contextTokens: 0,
    ttftSec: 0,
    streamSec: 0,
    timestampMs: 0,
    forkId: '',
    subagentId: '',
    compacted: false,
    compactSummaryBytes: 0,
    text: '',
  };
  for (const f of fields) {
    switch (f.fieldNumber) {
      case 1: step.stepId = decodeString(f.value); break;
      case 2: step.role = decodeString(f.value) || 'assistant'; break;
      case 3: step.model = decodeString(f.value); break;
      case 4: step.inputTokens = Number(f.value || 0); break;
      case 5: step.outputTokens = Number(f.value || 0); break;
      case 6: step.thinkTokens = Number(f.value || 0); break;
      case 7: step.respTokens = Number(f.value || 0); break;
      case 8: step.cacheReadTokens = Number(f.value || 0); break;
      case 9: step.cacheWriteTokens = Number(f.value || 0); break;
      case 10: step.contextTokens = Number(f.value || 0); break;
      case 11: step.ttftSec = Number(f.value || 0); break;
      case 12: step.streamSec = Number(f.value || 0); break;
      case 13: step.timestampMs = Number(f.value || 0); break;
      case 14: step.forkId = decodeString(f.value); break;
      case 15: step.subagentId = decodeString(f.value); break;
      case 16: step.compacted = Boolean(f.value); break;
      case 17: step.compactSummaryBytes = Number(f.value || 0); break;
      case 18: step.text = decodeString(f.value); break;
      default: break;
    }
  }
  return step;
}

export function extractConversationMetrics(buf) {
  if (!buf || (!Buffer.isBuffer(buf) && !(buf instanceof Uint8Array))) {
    return { cascadeId: '', steps: [] };
  }
  const buffer = Buffer.isBuffer(buf) ? buf : Buffer.from(buf);
  const topFields = decodeFields(buffer);
  let cascadeId = '';
  const steps = [];
  for (const f of topFields) {
    if (f.fieldNumber === 1 && f.wireType === 2) {
      cascadeId = decodeString(f.value);
    } else if (f.fieldNumber === 2 && f.wireType === 2) {
      steps.push(decodeStepMessage(f.value));
    }
  }
  return { cascadeId, steps };
}

export function normalizeModelFamily(modelName = '') {
  const lower = String(modelName || '').toLowerCase();
  if (lower.includes('claude') || lower.includes('sonnet') || lower.includes('opus') || lower.includes('haiku')) return 'claude';
  if (lower.includes('gemini')) return 'gemini';
  if (lower.includes('gpt') || lower.includes('codex') || /\bo[134]\b/.test(lower)) return 'gpt';
  return 'other';
}

export function splitMultiModelSteps(steps = []) {
  const map = {};
  for (const s of steps) {
    if (!s || s.role === 'user' || !s.model) continue;
    const key = s.model;
    if (!map[key]) {
      map[key] = {
        model: key,
        family: normalizeModelFamily(key),
        steps: 0,
        inputTokens: 0,
        outputTokens: 0,
        thinkTokens: 0,
        respTokens: 0,
        cacheReadTokens: 0,
        cacheWriteTokens: 0,
        totalDurationSec: 0,
      };
    }
    const bucket = map[key];
    bucket.steps += 1;
    bucket.inputTokens += s.inputTokens || 0;
    bucket.outputTokens += s.outputTokens || 0;
    bucket.thinkTokens += s.thinkTokens || 0;
    bucket.respTokens += s.respTokens || 0;
    bucket.cacheReadTokens += s.cacheReadTokens || 0;
    bucket.cacheWriteTokens += s.cacheWriteTokens || 0;
    bucket.totalDurationSec += (s.ttftSec || 0) + (s.streamSec || 0);
  }
  return map;
}

export function dedupForksAndMergeSubagents(conversations = []) {
  const seenStepKeys = new Set();
  const dedupedSteps = [];
  const totals = {
    conversations: 0,
    userTurns: 0,
    assistantSteps: 0,
    inputTokens: 0,
    outputTokens: 0,
    cacheReadTokens: 0,
    cacheWriteTokens: 0,
    subagentSteps: 0,
    subagentOutputTokens: 0,
    compactionCount: 0,
  };
  const uniqueCascades = new Set();

  for (const conv of conversations) {
    if (!conv) continue;
    const cid = conv.cascadeId || 'default';
    if (!uniqueCascades.has(cid)) {
      uniqueCascades.add(cid);
      totals.conversations += 1;
    }
    const steps = Array.isArray(conv.steps) ? conv.steps : [];
    for (let idx = 0; idx < steps.length; idx++) {
      const s = steps[idx];
      if (!s || typeof s !== 'object') continue;
      const stepIdentity = s.stepId
        ? `${cid}::${s.stepId}`
        : `${cid}::${s.role}:${s.model}:${s.timestampMs}:${s.inputTokens}:${s.outputTokens}:${idx}`;
      if (seenStepKeys.has(stepIdentity)) continue;
      seenStepKeys.add(stepIdentity);
      dedupedSteps.push(s);

      if (s.role === 'user') {
        if (!s.subagentId) totals.userTurns += 1;
      } else {
        totals.assistantSteps += 1;
      }
      totals.inputTokens += s.inputTokens || 0;
      totals.outputTokens += s.outputTokens || 0;
      totals.cacheReadTokens += s.cacheReadTokens || 0;
      totals.cacheWriteTokens += s.cacheWriteTokens || 0;
      if (s.compacted) totals.compactionCount += 1;
      if (s.subagentId) {
        totals.subagentSteps += 1;
        totals.subagentOutputTokens += s.outputTokens || 0;
      }
    }
  }

  return {
    steps: dedupedSteps,
    byModel: splitMultiModelSteps(dedupedSteps),
    totals,
  };
}
