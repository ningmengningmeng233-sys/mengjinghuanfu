// Dynamic Service Registry for Studio Daemon & Multi-App Guardian (DreamSkin Prism v5.0).
// Decouples M1 core bus from M2~M6 optional modules via existsSync + dynamic import().
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DEFAULT_PROJECT_ROOT = resolve(__dirname, '..', '..');

export const SERVICE_MANIFEST = Object.freeze([
  Object.freeze({ id: 'font-scanner', relPath: 'src/core/services/font-scanner.mjs' }),
  Object.freeze({ id: 'prompt-suggest', relPath: 'src/core/services/prompt-suggest.mjs' }),
  Object.freeze({ id: 'omni-server', relPath: 'src/core/services/omni-server.mjs' }),
  Object.freeze({ id: 'project-partitions-rpc', relPath: 'src/core/services/project-partitions-rpc.mjs' }),
  Object.freeze({ id: 'enhancer-service', relPath: 'src/core/services/enhancer-service.mjs' }),
  Object.freeze({ id: 'composer-drafts-store', relPath: 'src/core/services/composer-drafts-store.mjs' }),
  Object.freeze({ id: 'gomemlimit-service', relPath: 'src/core/services/gomemlimit-service.mjs' }),
  Object.freeze({ id: 'os-memory-probe', relPath: 'src/core/services/os-memory-probe.mjs' }),
  Object.freeze({ id: 'usage-aggregator', relPath: 'src/analytics/usage-aggregator.mjs' }),
  Object.freeze({ id: 'activity-previews', relPath: 'src/analytics/activity-previews.mjs' }),
  Object.freeze({ id: 'ssh-remote', relPath: 'src/analytics/ssh-remote.mjs' }),
  Object.freeze({ id: 'antigravity-cdp', relPath: 'src/prism/cdp/antigravity-cdp.mjs' }),
  Object.freeze({ id: 'dsh-plugin', relPath: 'src/channels/dsh-plugin.mjs' }),
  Object.freeze({ id: 'dsh-micro-compiler', relPath: 'src/prism/micro/dsh-micro-compiler.mjs' }),
  Object.freeze({ id: 'desktop-pet', relPath: 'sidecars/desktop_pet/desktop_pet.mjs' }),
]);

export async function loadServiceRegistry({ rootDir = DEFAULT_PROJECT_ROOT, ctx = {} } = {}) {
  const absRoot = resolve(rootDir);
  const loaded = [];
  const missing = [];
  const routeMap = new Map();
  const guardianHooks = [];
  const services = {};
  const shutdownHooks = new Set();

  const addRoute = (method, path, handler) => {
    if (!path || typeof handler !== 'function') return;
    const normMethod = String(method || 'GET').toUpperCase();
    const normPath = String(path);
    routeMap.set(`${normMethod} ${normPath}`, {
      method: normMethod,
      path: normPath,
      handler,
    });
  };

  const onClose = (fn) => {
    if (typeof fn === 'function') {
      shutdownHooks.add(fn);
      if (typeof ctx.onClose === 'function') {
        try { ctx.onClose(fn); } catch {}
      }
    }
  };

  const registryCtx = {
    ...ctx,
    rootDir: absRoot,
    addRoute,
    route: addRoute,
    onClose,
  };

  for (const entry of SERVICE_MANIFEST) {
    const absPath = join(absRoot, entry.relPath);
    if (!existsSync(absPath)) {
      missing.push(entry.id);
      continue;
    }
    try {
      const mod = await import(pathToFileURL(absPath).href);
      services[entry.id] = mod;
      loaded.push(entry.id);
      if (typeof mod.shutdown === 'function') {
        shutdownHooks.add(mod.shutdown);
      }
      if (typeof mod.registerRoutes === 'function') {
        const res = await mod.registerRoutes(registryCtx);
        if (Array.isArray(res)) {
          for (const r of res) {
            if (r && r.path && typeof r.handler === 'function') {
              addRoute(r.method || 'GET', r.path, r.handler);
            }
          }
        } else if (res && typeof res === 'object') {
          if (Array.isArray(res.routes)) {
            for (const r of res.routes) {
              if (r && r.path && typeof r.handler === 'function') {
                addRoute(r.method || 'GET', r.path, r.handler);
              }
            }
          }
          if (typeof res.shutdown === 'function') shutdownHooks.add(res.shutdown);
          if (typeof res.dispose === 'function') shutdownHooks.add(res.dispose);
        }
      }
      if (typeof mod.onGuardianTick === 'function') {
        guardianHooks.push({ id: entry.id, fn: mod.onGuardianTick });
      }
    } catch (err) {
      missing.push(entry.id);
      registryCtx.logger?.warn?.(`[service-registry] failed loading ${entry.id}: ${err?.message || err}`);
    }
  }

  async function shutdownAll() {
    for (const fn of [...shutdownHooks].reverse()) {
      try {
        await fn();
      } catch {
        // non-fatal cleanup
      }
    }
  }

  return {
    ok: true,
    loaded,
    missing,
    missingCount: missing.length,
    routes: [...routeMap.values()],
    guardianHooks,
    services,
    shutdownHooksCount: shutdownHooks.size,
    shutdownAll,
    available: loaded.length > 0,
  };
}
