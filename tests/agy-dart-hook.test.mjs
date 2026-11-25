import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';

const PRE_INV_PATH = 'C:\\Users\\Janson\\.gemini\\config\\plugins\\agy-dart\\hooks\\pre-invocation.mjs';
const HOOKS_JSON_PATH = 'C:\\Users\\Janson\\.gemini\\config\\plugins\\agy-dart\\hooks.json';

function runHookProcess(args, { stdinPayload = '', closeStdin = true, timeoutMs = 4000 } = {}) {
  return new Promise((resolve) => {
    const start = Date.now();
    const child = spawn(process.execPath, args, {
      stdio: ['pipe', 'pipe', 'pipe'],
      windowsHide: true,
    });
    let stdout = '';
    let stderr = '';
    let timedOut = false;

    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdout.on('data', (d) => { stdout += d; });
    child.stderr.on('data', (d) => { stderr += d; });

    const timer = setTimeout(() => {
      timedOut = true;
      try { child.kill('SIGKILL'); } catch {}
    }, timeoutMs);

    child.on('close', (code) => {
      clearTimeout(timer);
      resolve({
        code,
        stdout,
        stderr,
        timedOut,
        elapsedMs: Date.now() - start,
      });
    });

    if (stdinPayload) child.stdin.write(stdinPayload);
    if (closeStdin) child.stdin.end();
  });
}

test('pre-invocation.mjs exits cleanly via explicit process.exit guard when stdin stays open', async () => {
  const src = readFileSync(PRE_INV_PATH, 'utf8');
  assert.match(src, /function\s+finishAndExit\s*\(/, 'expected explicit finishAndExit guard to avoid Windows WaitDelay pipe hang');

  const res = await runHookProcess([PRE_INV_PATH], {
    stdinPayload: '{"conversationId":"test-open-stdin"}',
    closeStdin: false,
    timeoutMs: 8000,
  });
  assert.equal(res.timedOut, false, `hook hung past timeout (${res.elapsedMs}ms)`);
  assert.equal(res.code, 0, `expected exit 0, got ${res.code}, stderr=${res.stderr}`);
  assert.equal(res.stderr.trim(), '', `unexpected stderr: ${res.stderr}`);
  assert.doesNotThrow(() => JSON.parse(res.stdout.trim()), `stdout must be valid JSON: ${res.stdout}`);
});

test('pre-invocation.mjs handles malformed JSON, empty input, and 8 concurrent runs cleanly', async () => {
  const cases = [
    '',
    '{not-json',
    '{"conversationId":"576105cc-c865-4a05-bd5b-ddef035a967b"}',
    '{"conversationId":"conv-a","invocationNum":2}',
    '{"conversationId":"conv-b","isBackgroundWakeup":true}',
    '{"conversationId":"conv-c"}',
    '{"conversationId":"conv-d"}',
    '{"conversationId":"conv-e"}',
  ];
  const results = await Promise.all(
    cases.map((payload) => runHookProcess([PRE_INV_PATH], { stdinPayload: payload, closeStdin: true, timeoutMs: 8000 })),
  );
  for (let i = 0; i < results.length; i++) {
    const r = results[i];
    assert.equal(r.timedOut, false, `case ${i} timed out`);
    assert.equal(r.code, 0, `case ${i} exit=${r.code} stderr=${r.stderr}`);
    assert.equal(r.stderr.trim(), '', `case ${i} stderr=${r.stderr}`);
    assert.doesNotThrow(() => JSON.parse(r.stdout.trim()), `case ${i} invalid JSON: ${r.stdout}`);
  }
});

test('agy-dart hooks.json parses cleanly and PreInvocation launcher exits 0', async () => {
  const hooks = JSON.parse(readFileSync(HOOKS_JSON_PATH, 'utf8'));
  const cmd = hooks['agy-dart-lifecycle']?.PreInvocation?.[0]?.command;
  assert.ok(typeof cmd === 'string' && cmd.includes('pre-invocation.mjs'));

  const res = await new Promise((resolve) => {
    const child = spawn('cmd.exe', ['/d', '/s', '/c', cmd], {
      stdio: ['pipe', 'pipe', 'pipe'],
      windowsHide: true,
    });
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => { try { child.kill('SIGKILL'); } catch {} }, 5000);
    child.stdout.on('data', (d) => { stdout += d; });
    child.stderr.on('data', (d) => { stderr += d; });
    child.on('close', (code) => {
      clearTimeout(timer);
      resolve({ code, stdout: stdout.trim(), stderr: stderr.trim() });
    });
    child.stdin.end('{"conversationId":"test-hooks-json"}');
  });

  assert.equal(res.code, 0, `hooks.json launcher failed: stderr=${res.stderr}`);
  assert.equal(res.stderr, '');
  assert.doesNotThrow(() => JSON.parse(res.stdout));
});
