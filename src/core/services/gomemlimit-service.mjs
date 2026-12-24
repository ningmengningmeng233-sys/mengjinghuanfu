/**
 * @file src/core/services/gomemlimit-service.mjs
 * @description Milestone 3 — Ch26 安全用户级 GOMEMLIMIT 内存上限配置服务（零 shell 拼接注入）
 *
 * 路由：
 *  - GET  /api/perf/gomemlimit
 *  - POST /api/perf/gomemlimit  ({ preset: '2GiB'|'2500MiB'|'3GiB'|'4GiB'|'clear' })
 */

import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

export const VALID_GOMEMLIMIT_PRESETS = Object.freeze(['2GiB', '2500MiB', '3GiB', '4GiB']);
const WIN_ENV_REG_KEY = 'HKCU\\Environment';

export function isValidGoMemLimitPreset(val) {
  return VALID_GOMEMLIMIT_PRESETS.includes(String(val || '').trim());
}

export function createGoMemLimitService({
  platform = process.platform,
  homeDir = os.homedir(),
  execImpl = execFileAsync,
  env = process.env,
} = {}) {
  const linuxEnvFile = path.join(homeDir, '.config', 'environment.d', '99-dreamskin-gomemlimit.conf');
  const macPlistFile = path.join(homeDir, 'Library', 'LaunchAgents', 'com.dreamskin.prism.gomemlimit.plist');

  async function readStatus() {
    let configured = '';
    if (platform === 'win32') {
      try {
        const { stdout } = await execImpl('reg', ['query', WIN_ENV_REG_KEY, '/v', 'GOMEMLIMIT'], {
          windowsHide: true,
        });
        const m = String(stdout || '').match(/GOMEMLIMIT\s+REG_(?:SZ|EXPAND_SZ)\s+([^\r\n]+)/i);
        if (m) configured = m[1].trim();
      } catch {
        configured = '';
      }
    } else if (platform === 'linux') {
      try {
        const text = await fs.readFile(linuxEnvFile, 'utf8');
        const m = text.match(/^GOMEMLIMIT=(.+)$/m);
        if (m) configured = m[1].trim();
      } catch {
        configured = '';
      }
    } else if (platform === 'darwin') {
      try {
        const text = await fs.readFile(macPlistFile, 'utf8');
        const m = text.match(/<string>GOMEMLIMIT<\/string>\s*<string>([^<]+)<\/string>/);
        if (m) configured = m[1].trim();
      } catch {
        configured = '';
      }
    }

    return {
      ok: true,
      platform,
      configured: configured || null,
      processEnv: env.GOMEMLIMIT || null,
      presets: [...VALID_GOMEMLIMIT_PRESETS],
    };
  }

  async function applyPreset(preset) {
    const val = String(preset || '').trim();
    if (!isValidGoMemLimitPreset(val)) {
      return {
        ok: false,
        reason: 'invalid-preset',
        presets: [...VALID_GOMEMLIMIT_PRESETS],
      };
    }

    if (platform === 'win32') {
      await execImpl('reg', ['add', WIN_ENV_REG_KEY, '/v', 'GOMEMLIMIT', '/t', 'REG_SZ', '/d', val, '/f'], {
        windowsHide: true,
      });
    } else if (platform === 'linux') {
      await fs.mkdir(path.dirname(linuxEnvFile), { recursive: true });
      await fs.writeFile(linuxEnvFile, `GOMEMLIMIT=${val}\n`, 'utf8');
    } else if (platform === 'darwin') {
      await fs.mkdir(path.dirname(macPlistFile), { recursive: true });
      const plist = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>com.dreamskin.prism.gomemlimit</string>
  <key>ProgramArguments</key><array><string>/bin/launchctl</string><string>setenv</string><string>GOMEMLIMIT</string><string>${val}</string></array>
  <key>RunAtLoad</key><true/>
</dict></plist>\n`;
      await fs.writeFile(macPlistFile, plist, 'utf8');
      await execImpl('launchctl', ['setenv', 'GOMEMLIMIT', val]).catch(() => {});
    }

    return { ok: true, applied: val, platform, restartRecommended: true };
  }

  async function clearPreset() {
    if (platform === 'win32') {
      await execImpl('reg', ['delete', WIN_ENV_REG_KEY, '/v', 'GOMEMLIMIT', '/f'], {
        windowsHide: true,
      }).catch(() => {});
    } else if (platform === 'linux') {
      await fs.unlink(linuxEnvFile).catch(() => {});
    } else if (platform === 'darwin') {
      await fs.unlink(macPlistFile).catch(() => {});
      await execImpl('launchctl', ['unsetenv', 'GOMEMLIMIT']).catch(() => {});
    }
    return { ok: true, cleared: true, platform };
  }

  return { readStatus, applyPreset, clearPreset };
}

export function registerRoutes(ctx) {
  const svc = createGoMemLimitService();

  ctx.addRoute('GET', '/api/perf/gomemlimit', async (_req, _res, { sendJson }) => {
    const status = await svc.readStatus();
    return sendJson(200, status);
  });

  ctx.addRoute('POST', '/api/perf/gomemlimit', async (_req, _res, { readJsonBody, sendJson }) => {
    const body = await readJsonBody().catch(() => ({}));
    if (body?.action === 'clear' || body?.preset === 'clear' || body?.preset === '') {
      const res = await svc.clearPreset();
      return sendJson(200, res);
    }
    const res = await svc.applyPreset(body?.preset || '');
    return sendJson(res.ok ? 200 : 400, res);
  });
}
