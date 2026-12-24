import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const FORBIDDEN_CREDENTIAL_KEYS = new Set([
  'password',
  'passphrase',
  'privatekey',
  'private_key',
  'token',
  'secret',
  'apikey',
  'api_key',
  'credential',
  'credentials',
  'identityfilecontent',
  'cookie',
]);

export function validateSshHost(entry, whitelist = []) {
  const allowedSet = new Set(
    (Array.isArray(whitelist) ? whitelist : [])
      .map((item) => (typeof item === 'string' ? item : item?.host))
      .filter(Boolean)
      .map((h) => String(h).trim().toLowerCase())
  );

  if (entry && typeof entry === 'object') {
    for (const key of Object.keys(entry)) {
      if (FORBIDDEN_CREDENTIAL_KEYS.has(key.toLowerCase())) {
        throw new Error(`Credential field "${key}" is strictly forbidden in SSH host config`);
      }
    }
  }

  const host = typeof entry === 'string' ? entry.trim() : String(entry?.host || '').trim();
  if (!host || !/^[A-Za-z0-9._-]+$/.test(host)) {
    throw new Error('Invalid SSH host identifier');
  }
  let matchedWhitelistEntry = null;
  for (const item of Array.isArray(whitelist) ? whitelist : []) {
    const itemHost = typeof item === 'string' ? item.trim() : String(item?.host || '').trim();
    if (itemHost && itemHost.toLowerCase() === host.toLowerCase()) {
      matchedWhitelistEntry = item;
      break;
    }
  }
  if (!matchedWhitelistEntry) {
    throw new Error(`SSH host "${host}" is not in sshHosts whitelist`);
  }

  const resolvedObj = typeof matchedWhitelistEntry === 'object' ? matchedWhitelistEntry : {};
  if (typeof entry === 'string') {
    for (const key of Object.keys(resolvedObj)) {
      if (FORBIDDEN_CREDENTIAL_KEYS.has(key.toLowerCase())) {
        throw new Error(`Credential field "${key}" is strictly forbidden in SSH host config`);
      }
    }
  }

  const rawPort = typeof entry === 'object' && entry.port ? entry.port : resolvedObj.port;
  const rawUser = typeof entry === 'object' && entry.user ? entry.user : resolvedObj.user;
  const rawLabel = typeof entry === 'object' && entry.label ? entry.label : resolvedObj.label;

  const port = rawPort ? Number(rawPort) : 22;
  const user = rawUser ? String(rawUser).trim() : '';
  if (user && !/^[A-Za-z0-9._-]+$/.test(user)) {
    throw new Error('Invalid SSH user identifier');
  }

  return {
    host,
    user,
    port: Number.isInteger(port) && port > 0 && port <= 65535 ? port : 22,
    label: rawLabel ? String(rawLabel) : host,
  };
}

export function parseRemoteStatsOutput(stdout = '') {
  const out = { conversations: 0, totalBytes: 0, status: 'ok' };
  for (const line of String(stdout).split(/\r?\n/)) {
    const [k, v] = line.split('=');
    if (!k || v === undefined) continue;
    const key = k.trim().toUpperCase();
    const val = v.trim();
    if (key === 'CONVS') out.conversations = Number(val) || 0;
    else if (key === 'BYTES') out.totalBytes = Number(val) || 0;
    else if (key === 'STATUS') out.status = val || 'ok';
  }
  return out;
}

const READONLY_REMOTE_PROBE =
  'echo "CONVS=$(ls -1 ~/.gemini/antigravity/conversations/*.pb 2>/dev/null | wc -l)" && ' +
  'echo "BYTES=$(wc -c ~/.gemini/antigravity/conversations/*.pb 2>/dev/null | tail -n 1 | awk \'{print $1}\')" && ' +
  'echo "STATUS=ok"';

export async function collectSshRemoteUsage(sshHosts = [], options = {}) {
  if (options.sshRemote === false) {
    return { ok: false, error: 'SSH remote analytics is disabled (sshRemote !== true)', hosts: [] };
  }
  const whitelist = Array.isArray(options.whitelist) ? options.whitelist : (Array.isArray(sshHosts) ? sshHosts : []);
  const targets = Array.isArray(sshHosts) ? sshHosts : [];
  const execFn = options.execFn || ((cmd, args) => execFileAsync(cmd, args, { timeout: 6000 }));
  const results = [];

  for (const rawEntry of targets) {
    let validated;
    try {
      validated = validateSshHost(rawEntry, whitelist);
    } catch (err) {
      results.push({ host: String(rawEntry?.host || rawEntry || ''), status: 'rejected', error: err.message });
      continue;
    }

    const target = validated.user ? `${validated.user}@${validated.host}` : validated.host;
    const args = [
      '-o', 'BatchMode=yes',
      '-o', 'ConnectTimeout=5',
      '-o', 'StrictHostKeyChecking=accept-new',
      '-p', String(validated.port),
      target,
      READONLY_REMOTE_PROBE,
    ];

    try {
      const { stdout } = await execFn('ssh', args);
      const parsed = parseRemoteStatsOutput(stdout);
      results.push({
        host: validated.host,
        label: validated.label,
        ...parsed,
      });
    } catch (err) {
      results.push({
        host: validated.host,
        label: validated.label,
        conversations: 0,
        totalBytes: 0,
        status: 'unreachable',
        error: err?.message || 'SSH probe failed',
      });
    }
  }

  return { ok: true, hosts: results, checkedAt: new Date().toISOString() };
}

export function registerRoutes(ctx) {
  if (!ctx || typeof ctx.addRoute !== 'function') return;

  ctx.addRoute('GET', '/api/analytics/ssh', async (_req, _res, helpers) => {
    const store = ctx.getV5Store?.() || {};
    const sqliteCfg = store.global?.sqliteAnalytics ?? store.sqliteAnalytics ?? {};
    if (sqliteCfg.sshRemote !== true) {
      helpers.sendJson(403, { ok: false, error: 'SSH remote analytics disabled (sqliteAnalytics.sshRemote !== true)' });
      return;
    }
    const whitelist = Array.isArray(sqliteCfg.sshHosts) ? sqliteCfg.sshHosts : [];
    const requestedHost = helpers.url?.searchParams?.get('host');

    if (requestedHost) {
      let validated;
      try {
        validated = validateSshHost(requestedHost, whitelist);
      } catch (err) {
        helpers.sendJson(403, { ok: false, error: err.message });
        return;
      }
      const single = await collectSshRemoteUsage([validated], { whitelist, execFn: ctx.sshExecFn });
      helpers.sendJson(200, single);
      return;
    }

    const all = await collectSshRemoteUsage(whitelist, { whitelist, execFn: ctx.sshExecFn });
    helpers.sendJson(200, all);
  });
}
