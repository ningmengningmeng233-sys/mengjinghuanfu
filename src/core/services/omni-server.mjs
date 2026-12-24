/**
 * @file src/core/services/omni-server.mjs
 * @description Milestone 3 — Ch2 侧边栏全能文档预览器安全本地服务（仅 127.0.0.1 + Token + UNC/敏感路径拦截）
 *
 * 路由：
 *  - GET  /api/omni/status
 *  - POST /api/omni/preview
 *  - GET  /api/omni/view
 *  - GET  /api/omni/stream
 */

import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import path from 'node:path';

export const SENSITIVE_BASENAME_RE =
  /^(?:\.env(?:\..+)?|id_rsa(?:\.pub)?|id_ed25519(?:\.pub)?|id_ecdsa(?:\.pub)?|id_dsa(?:\.pub)?|\.npmrc|\.pypirc|\.netrc|\.git-credentials|authorized_keys|known_hosts|credentials\.json|secrets?\.(?:json|ya?ml|toml))$/i;

export const SENSITIVE_EXT_RE = /\.(?:pem|key|p12|pfx|kdbx|jks|keystore)$/i;

const MIME_MAP = Object.freeze({
  '.md': 'text/markdown; charset=utf-8',
  '.markdown': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
});

const SUPPORTED_EXTS = new Set(Object.keys(MIME_MAP));

export function isBlockedUncPath(filePath) {
  if (typeof filePath !== 'string') return false;
  const trimmed = filePath.trim();
  return /^(\\\\|\/\/)[^\\/]/.test(trimmed) || /^\\\\\?\\UNC\\/i.test(trimmed);
}

export function isSensitiveFilePath(filePath) {
  if (typeof filePath !== 'string' || !filePath) return true;
  const normalized = filePath.replace(/\\/g, '/');
  const base = path.posix.basename(normalized);
  if (SENSITIVE_BASENAME_RE.test(base) || SENSITIVE_EXT_RE.test(base)) return true;
  if (/\/(?:\.ssh|\.gnupg|\.aws)\//i.test(normalized)) return true;
  return false;
}

export function isSupportedOmniExtension(filePath) {
  const ext = path.extname(String(filePath || '')).toLowerCase();
  return SUPPORTED_EXTS.has(ext);
}

export function safeEqualToken(expected, received) {
  if (typeof expected !== 'string' || typeof received !== 'string' || !expected || !received) return false;
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(received, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function validateSafeLocalPreviewPath(rawPath) {
  if (typeof rawPath !== 'string' || !rawPath.trim()) {
    return { ok: false, status: 400, reason: 'missing-path' };
  }
  const trimmed = rawPath.trim();
  if (isBlockedUncPath(trimmed)) {
    return { ok: false, status: 403, reason: 'unc-path-blocked' };
  }
  if (!path.isAbsolute(trimmed)) {
    return { ok: false, status: 400, reason: 'relative-path-blocked' };
  }
  if (isSensitiveFilePath(trimmed)) {
    return { ok: false, status: 403, reason: 'sensitive-file-blocked' };
  }
  let realPath;
  let stat;
  try {
    realPath = await fs.realpath(trimmed);
    stat = await fs.stat(realPath);
  } catch {
    return { ok: false, status: 404, reason: 'file-not-found' };
  }
  if (!stat.isFile()) {
    return { ok: false, status: 400, reason: 'not-a-regular-file' };
  }
  if (isBlockedUncPath(realPath) || isSensitiveFilePath(realPath)) {
    return { ok: false, status: 403, reason: 'sensitive-target-blocked' };
  }
  const ext = path.extname(realPath).toLowerCase();
  return {
    ok: true,
    status: 200,
    filePath: realPath,
    name: path.basename(realPath),
    ext,
    size: stat.size,
    mime: MIME_MAP[ext] || 'application/octet-stream',
    supported: SUPPORTED_EXTS.has(ext),
  };
}

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderOmniPreviewHtml(meta, textSnippet = '') {
  const title = escapeHtml(meta.name);
  const ext = escapeHtml(meta.ext || '');
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:;" />
  <title>Omni Preview - ${title}</title>
  <style>
    body { margin: 0; font-family: system-ui, sans-serif; background: #0d1117; color: #e6edf3; padding: 16px; }
    header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #30363d; padding-bottom: 10px; margin-bottom: 14px; }
    .badge { font-size: 12px; padding: 2px 8px; border-radius: 999px; background: rgba(56, 189, 248, 0.16); color: #7dd3fc; }
    pre { white-space: pre-wrap; word-break: break-word; background: #161b22; padding: 14px; border-radius: 10px; border: 1px solid #30363d; font-size: 13px; line-height: 1.55; }
  </style>
</head>
<body>
  <header>
    <strong>${title}</strong>
    <span class="badge">${ext || 'file'} · ${meta.size} B</span>
  </header>
  <pre>${escapeHtml(textSnippet)}</pre>
</body>
</html>`;
}

/**
 * 独立可控的 Omni HTTP 服务（严格 bind 127.0.0.1 + Token 校验，供独立挂靠或测试验证）
 */
export function createOmniServer({ token = crypto.randomBytes(24).toString('hex') } = {}) {
  let server = null;
  let boundPort = 0;

  async function handleRequest(req, res) {
    const u = new URL(req.url || '/', 'http://127.0.0.1');
    const authToken = u.searchParams.get('token') || req.headers['x-omni-token'] || '';
    if (!safeEqualToken(token, String(authToken))) {
      res.writeHead(401, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: false, error: 'unauthorized' }));
      return;
    }

    const targetPath = u.searchParams.get('path') || '';
    const check = await validateSafeLocalPreviewPath(targetPath);
    if (!check.ok) {
      res.writeHead(check.status, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: false, reason: check.reason }));
      return;
    }

    if (u.pathname === '/stream') {
      res.writeHead(200, {
        'Content-Type': check.mime,
        'Content-Length': String(check.size),
        'X-Content-Type-Options': 'nosniff',
      });
      createReadStream(check.filePath).pipe(res);
      return;
    }

    const isTextLike = ['.md', '.markdown', '.txt', '.json', '.csv'].includes(check.ext);
    let snippet = '';
    if (isTextLike) {
      const raw = await fs.readFile(check.filePath, 'utf8');
      snippet = raw.slice(0, 64 * 1024);
    } else {
      snippet = `[Binary Document Ready: ${check.name} (${check.size} bytes, ${check.mime})]`;
    }

    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(renderOmniPreviewHtml(check, snippet));
  }

  return {
    token,
    getAddress: () => (boundPort ? `http://127.0.0.1:${boundPort}` : ''),
    async start(port = 0) {
      if (server) return { host: '127.0.0.1', port: boundPort, token };
      server = http.createServer((req, res) => {
        handleRequest(req, res).catch((err) => {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: false, error: err?.message || 'internal error' }));
        });
      });
      await new Promise((resolve, reject) => {
        server.once('error', reject);
        server.listen(port, '127.0.0.1', () => {
          const addr = server.address();
          boundPort = typeof addr === 'object' && addr ? addr.port : port;
          resolve();
        });
      });
      return { host: '127.0.0.1', port: boundPort, token };
    },
    async stop() {
      if (!server) return;
      await new Promise((resolve) => server.close(() => resolve()));
      server = null;
      boundPort = 0;
    },
  };
}

export function isOmniEnabled(ctx, opts = {}) {
  const store = typeof ctx?.getV5Store === 'function' ? ctx.getV5Store() : {};
  const isDsh = opts?.appId === 'dsh' || ctx?.appId === 'dsh' || store?.activeAppId === 'dsh';
  if (isDsh) return false;
  const wb = store?.global?.workbench ?? store?.workbench ?? {};
  return wb.omniViewer === true;
}

export function registerRoutes(ctx) {
  ctx.addRoute('GET', '/api/omni/status', async (_req, _res, { url, sendJson }) => {
    const enabled = isOmniEnabled(ctx, { appId: url.searchParams.get('appId') || '' });
    return sendJson(200, {
      ok: true,
      enabled,
      bindHost: '127.0.0.1',
      supportedExtensions: Array.from(SUPPORTED_EXTS),
    });
  });

  ctx.addRoute('POST', '/api/omni/preview', async (_req, _res, { readJsonBody, sendJson }) => {
    const body = await readJsonBody().catch(() => ({}));
    if (!isOmniEnabled(ctx, { appId: body?.appId || '' })) {
      return sendJson(403, { ok: false, reason: 'omni-disabled-in-current-mode' });
    }
    const check = await validateSafeLocalPreviewPath(body?.path || '');
    if (!check.ok) {
      return sendJson(check.status, { ok: false, reason: check.reason });
    }
    let previewText = '';
    if (['.md', '.markdown', '.txt', '.json', '.csv'].includes(check.ext)) {
      const raw = await fs.readFile(check.filePath, 'utf8');
      previewText = raw.slice(0, 64 * 1024);
    }
    return sendJson(200, {
      ok: true,
      meta: {
        name: check.name,
        ext: check.ext,
        size: check.size,
        mime: check.mime,
        supported: check.supported,
      },
      previewText,
    });
  });

  ctx.addRoute('GET', '/api/omni/view', async (_req, res, { url, sendJson }) => {
    if (!isOmniEnabled(ctx)) {
      return sendJson(403, { ok: false, reason: 'omni-disabled-in-current-mode' });
    }
    const check = await validateSafeLocalPreviewPath(url.searchParams.get('path') || '');
    if (!check.ok) {
      return sendJson(check.status, { ok: false, reason: check.reason });
    }
    const isText = ['.md', '.markdown', '.txt', '.json', '.csv'].includes(check.ext);
    const snippet = isText
      ? (await fs.readFile(check.filePath, 'utf8')).slice(0, 64 * 1024)
      : `[Binary Document: ${check.name} (${check.size} bytes)]`;
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(renderOmniPreviewHtml(check, snippet));
  });

  ctx.addRoute('GET', '/api/omni/stream', async (_req, res, { url, sendJson }) => {
    if (!isOmniEnabled(ctx)) {
      return sendJson(403, { ok: false, reason: 'omni-disabled-in-current-mode' });
    }
    const check = await validateSafeLocalPreviewPath(url.searchParams.get('path') || '');
    if (!check.ok) {
      return sendJson(check.status, { ok: false, reason: check.reason });
    }
    res.writeHead(200, {
      'Content-Type': check.mime,
      'Content-Length': String(check.size),
      'X-Content-Type-Options': 'nosniff',
    });
    createReadStream(check.filePath).pipe(res);
  });
}
