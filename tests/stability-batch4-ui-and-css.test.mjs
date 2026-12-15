import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { resolve, dirname, extname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  applyAppEntryPatch,
  resolveMergedAppConfig,
  resolveExplicitRhineEnabled,
  formatApplyFeedback,
} from '../src/prism/shared/config-patch.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

const TRANSITION_SCAN_TARGETS = [
  'src/prism/host/panel-inject.js',
  'src/prism/optical/effort-slider.js',
  'src/prism/optical/optical-bundle.js',
  'src/channels/dsh-plugin/lib/optical-bundle.js',
  'src/studio-ui/styles.css',
  'src/studio-ui/dist/index.html',
  'scripts/dsh-live-preview-server.mjs',
];

// Matches CSS transition / transition-property declarations containing `all` or `backdrop-filter`
const TRANSITION_ALL_RE = /transition(?:-property)?\s*:\s*[^;}\n'"`]*\ball\b/gi;
const TRANSITION_BACKDROP_RE = /transition(?:-property)?\s*:\s*[^;}\n'"`]*(?:-webkit-)?backdrop-filter/gi;

const SCAN_ROOT_DIRS = ['src', 'scripts', 'sidecars'];
const SCAN_EXTS = new Set(['.css', '.html', '.js', '.mjs', '.cjs']);

function collectRepoRuntimeFiles(dirs = SCAN_ROOT_DIRS) {
  const seen = new Set();
  const out = [];
  for (const rel of TRANSITION_SCAN_TARGETS) {
    const abs = resolve(ROOT, rel);
    const norm = abs.toLowerCase();
    if (!seen.has(norm)) {
      seen.add(norm);
      out.push({ relPath: rel, absPath: abs });
    }
  }
  function walk(dirAbs) {
    for (const name of readdirSync(dirAbs)) {
      if (name === 'node_modules' || name === '.git') continue;
      const abs = resolve(dirAbs, name);
      const st = statSync(abs);
      if (st.isDirectory()) {
        walk(abs);
      } else if (st.isFile() && SCAN_EXTS.has(extname(name).toLowerCase())) {
        const norm = abs.toLowerCase();
        if (!seen.has(norm)) {
          seen.add(norm);
          out.push({ relPath: relative(ROOT, abs).replace(/\\/g, '/'), absPath: abs });
        }
      }
    }
  }
  for (const d of dirs) {
    const abs = resolve(ROOT, d);
    try {
      if (statSync(abs).isDirectory()) walk(abs);
    } catch {}
  }
  return out;
}

// Lexical state-machine comment stripper:
// - Preserves string/template contents (so embedded CSS inside JS strings/templates is scanned and https:// is never mangled)
// - Strips CSS block comments outside quotes
// - Strips JS line and block comments outside strings, templates, and regex literals
// - Strips HTML comments and processes embedded <style> / <script> blocks
function stripCssComments(src) {
  let out = '';
  let state = 'normal'; // normal | sq | dq | comment
  for (let i = 0; i < src.length; i += 1) {
    const ch = src[i];
    const next = src[i + 1] || '';
    if (state === 'comment') {
      if (ch === '*' && next === '/') {
        state = 'normal';
        i += 1;
        out += ' ';
      } else if (ch === '\n') {
        out += '\n';
      }
      continue;
    }
    if (state === 'sq' || state === 'dq') {
      out += ch;
      if (ch === '\\' && i + 1 < src.length) {
        out += src[i + 1];
        i += 1;
        continue;
      }
      if ((state === 'sq' && ch === "'") || (state === 'dq' && ch === '"')) {
        state = 'normal';
      }
      continue;
    }
    if (ch === '/' && next === '*') {
      state = 'comment';
      i += 1;
      continue;
    }
    if (ch === "'") state = 'sq';
    else if (ch === '"') state = 'dq';
    out += ch;
  }
  return out;
}

function stripJsComments(src) {
  let out = '';
  let state = 'normal'; // normal | sq | dq | tpl | line | block | regex | regex_class
  let lastSig = '';
  let lastWord = '';
  const regexPrevKeywords = new Set(['return', 'typeof', 'void', 'delete', 'throw', 'case', 'in', 'of', 'new', 'yield', 'await', 'else']);
  for (let i = 0; i < src.length; i += 1) {
    const ch = src[i];
    const next = src[i + 1] || '';
    if (state === 'line') {
      if (ch === '\n') {
        state = 'normal';
        out += '\n';
      }
      continue;
    }
    if (state === 'block') {
      if (ch === '*' && next === '/') {
        state = 'normal';
        i += 1;
        out += ' ';
      } else if (ch === '\n') {
        out += '\n';
      }
      continue;
    }
    if (state === 'sq' || state === 'dq' || state === 'tpl') {
      out += ch;
      if (ch === '\\' && i + 1 < src.length) {
        out += src[i + 1];
        i += 1;
        continue;
      }
      if ((state === 'sq' && ch === "'") || (state === 'dq' && ch === '"') || (state === 'tpl' && ch === '`')) {
        state = 'normal';
        lastSig = ch;
        lastWord = '';
      }
      continue;
    }
    if (state === 'regex' || state === 'regex_class') {
      out += ch;
      if (ch === '\\' && i + 1 < src.length) {
        out += src[i + 1];
        i += 1;
        continue;
      }
      if (state === 'regex' && ch === '[') {
        state = 'regex_class';
      } else if (state === 'regex_class' && ch === ']') {
        state = 'regex';
      } else if (state === 'regex' && ch === '/') {
        state = 'normal';
        lastSig = '/';
        lastWord = '';
      } else if (ch === '\n') {
        state = 'normal';
      }
      continue;
    }
    if (ch === '/' && next === '/') {
      state = 'line';
      i += 1;
      continue;
    }
    if (ch === '/' && next === '*') {
      state = 'block';
      i += 1;
      continue;
    }
    if (ch === "'") {
      state = 'sq';
      out += ch;
      continue;
    }
    if (ch === '"') {
      state = 'dq';
      out += ch;
      continue;
    }
    if (ch === '`') {
      state = 'tpl';
      out += ch;
      continue;
    }
    if (ch === '/') {
      const canBeRegex = !lastSig || '(,=:[!&|?{};\n+-*%^~<>'.includes(lastSig) || regexPrevKeywords.has(lastWord);
      if (canBeRegex) {
        state = 'regex';
        out += ch;
        continue;
      }
    }
    out += ch;
    if (/[A-Za-z0-9_$]/.test(ch)) {
      lastWord += ch;
      lastSig = ch;
    } else if (!/\s/.test(ch)) {
      lastSig = ch;
      lastWord = '';
    } else if (ch === '\n') {
      lastSig = '\n';
      lastWord = '';
    }
  }
  return out;
}

function stripCommentsForTransitionScan(source, relPath) {
  const ext = extname(relPath).toLowerCase();
  if (ext === '.css') return stripCssComments(source);
  if (ext === '.html') {
    return source
      .replace(/<!--[\s\S]*?-->/g, ' ')
      .replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, (_m, body) => `<style>${stripCssComments(body)}</style>`)
      .replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gi, (_m, body) => `<script>${stripJsComments(body)}</script>`);
  }
  return stripJsComments(source);
}

test('Batch 4 (P1-6): zero transition:all and zero backdrop-filter transitions across entire src/, scripts/, sidecars/ runtime tree', () => {
  // Verify lexical stripper preserves https:// inside strings & CSS url() while stripping actual comments
  const sampleJs = `const url = "https://example.com/a"; /* transition: all 0.2s */ // transition-property: backdrop-filter\nconst css = \`.btn { transition: transform 0.2s; }\`;`;
  const strippedJs = stripCommentsForTransitionScan(sampleJs, 'sample.mjs');
  assert.ok(strippedJs.includes('https://example.com/a'), 'JS lexical stripper must preserve https:// inside strings');
  assert.equal([...strippedJs.matchAll(TRANSITION_ALL_RE)].length, 0);
  assert.equal([...strippedJs.matchAll(TRANSITION_BACKDROP_RE)].length, 0);

  const sampleCss = `.bg { background: url(https://cdn.example.com/x.png); /* transition: all 0.2s; */ transition: opacity 0.2s; }`;
  const strippedCss = stripCommentsForTransitionScan(sampleCss, 'sample.css');
  assert.ok(strippedCss.includes('https://cdn.example.com/x.png'), 'CSS lexical stripper must preserve https:// URLs');
  assert.equal([...strippedCss.matchAll(TRANSITION_ALL_RE)].length, 0);

  const files = collectRepoRuntimeFiles();
  assert.ok(files.length > TRANSITION_SCAN_TARGETS.length, 'recursive scan must cover full src/scripts/sidecars tree');
  for (const { relPath, absPath } of files) {
    const raw = readFileSync(absPath, 'utf8');
    const content = stripCommentsForTransitionScan(raw, relPath);

    const allMatches = [...content.matchAll(TRANSITION_ALL_RE)].map((m) => m[0]);
    const bfMatches = [...content.matchAll(TRANSITION_BACKDROP_RE)].map((m) => m[0]);

    assert.deepEqual(
      allMatches,
      [],
      `${relPath} must contain zero transition: all declarations, found: ${allMatches.slice(0, 5).join(' | ')}`,
    );
    assert.deepEqual(
      bfMatches,
      [],
      `${relPath} must contain zero backdrop-filter transitions, found: ${bfMatches.slice(0, 5).join(' | ')}`,
    );
  }
});

test('Batch 4 (P1-2 & P1-5): Studio UI wires Rhine draft preservation, inline stage preview, partial updates, and explicit feedback', () => {
  const appSrc = readFileSync(resolve(ROOT, 'src/studio-ui/app.mjs'), 'utf8');
  const distHtml = readFileSync(resolve(ROOT, 'src/studio-ui/dist/index.html'), 'utf8');

  // 1. All 5 skin modes present
  for (const modeId of ['optical', 'wallpaper', 'hybrid', 'codex-minimal', 'rhine-lab']) {
    assert.ok(appSrc.includes(`id: '${modeId}'`), `SKIN_MODE_CARDS missing ${modeId}`);
    assert.ok(distHtml.includes(modeId), `dist/index.html missing ${modeId}`);
  }

  // 2. Rhine draft per-app map + IME composition handling + skipRender on Rhine inputs
  assert.match(appSrc, /RHINE_DRAFT_BY_APP/, 'app.mjs must keep per-app Rhine input draft');
  assert.match(appSrc, /compositionstart[\s\S]{0,400}compositionend/, 'app.mjs must handle IME composition events');
  assert.match(appSrc, /data-rhine-input/, 'app.mjs must wire Rhine identity inputs');
  assert.match(appSrc, /data-rhine-preview/, 'app.mjs must wire inline & fullscreen Rhine preview buttons');
  assert.match(appSrc, /returnFocusTo:\s*btn/, 'Rhine preview must restore focus to triggering button on close');

  // 3. Partial DOM update scheduler for narrow-column / 4x CPU responsiveness
  assert.match(appSrc, /function applyPartialAppearanceUpdateNow/, 'app.mjs must expose partial in-place appearance updater');
  assert.match(appSrc, /function schedulePartialAppearanceUpdate/, 'app.mjs must batch partial updates via rAF');
  assert.match(appSrc, /function flushAppPatchQueue/, 'app.mjs must serialize & coalesce per-app config patches');

  // 4. Lazy advanced drawer hydration + scope strip controls
  assert.match(appSrc, /data-adv-hydrated/, 'advanced drawer must support lazy hydration');
  assert.match(appSrc, /data-action="follow-global"/, 'scope strip must expose follow-global action');
  assert.match(appSrc, /data-action="restore-saved-overrides"/, 'scope strip must expose restore-saved-overrides action');
  assert.match(appSrc, /data-action="clear-saved-overrides"/, 'scope strip must expose clear-saved-overrides action');
  assert.match(appSrc, /id="ds-save-status-pill"/, 'scope strip must expose save status indicator');
});

test('Batch 4 (Scope & Feedback Logic): sparse overrides, suspended follow-global, Rhine explicit toggle, and feedback precedence', () => {
  // 1. Follow global suspends saved overrides without wiping them; first edit creates fresh independent override
  let entry = applyAppEntryPatch(null, { skinMode: 'rhine-lab', rhine: { enabled: true, identity: 'RHINE-ALPHA', accent: 'ocean' } });
  assert.equal(entry.inheritGlobal, false);
  assert.equal(entry.overrides.rhine.identity, 'RHINE-ALPHA');

  entry = applyAppEntryPatch(entry, { inheritGlobal: true });
  assert.equal(entry.inheritGlobal, true);
  assert.equal(entry.overrides.rhine.identity, 'RHINE-ALPHA', 'suspended overrides kept for restore');

  const storeFollowing = {
    global: { skinMode: 'wallpaper', colorScheme: 'prism-default', rhine: { enabled: false, identity: 'RHINE LAB' } },
    apps: { antigravity: entry },
  };
  const effFollowing = resolveMergedAppConfig(storeFollowing, 'antigravity');
  assert.equal(effFollowing.skinMode, 'wallpaper');
  assert.equal(effFollowing.rhine.identity, 'RHINE LAB');

  // Explicit restore brings back suspended overrides
  const restored = applyAppEntryPatch(entry, { inheritGlobal: false, restoreSavedOverrides: true });
  assert.equal(restored.inheritGlobal, false);
  assert.equal(restored.overrides.rhine.identity, 'RHINE-ALPHA');

  // Explicit clear wipes suspended overrides
  const cleared = applyAppEntryPatch(entry, { inheritGlobal: true, clearOverrides: true });
  assert.deepEqual(cleared.overrides, {});

  // 2. Explicit rhine.enabled=false honored even under rhine-lab skinMode
  assert.equal(resolveExplicitRhineEnabled({ skinMode: 'rhine-lab', rhine: { enabled: false } }), false);
  assert.equal(resolveExplicitRhineEnabled({ skinMode: 'rhine-lab', rhine: {} }), true);

  // 3. Feedback toast precedence: save-failed > yielded > paused > applied
  assert.equal(
    formatApplyFeedback({ appName: 'Antigravity', saveOk: false, saveError: 'HTTP 500' }).kind,
    'save-failed',
  );
  const yieldedFb = formatApplyFeedback({
    appName: 'Antigravity',
    saveOk: true,
    skinEnabled: true,
    applyAttempted: true,
    applyResult: { ok: true, yielded: true, reason: 'coexist-yield' },
  });
  assert.equal(yieldedFb.kind, 'yielded');
  assert.equal(yieldedFb.text, '已保存。Antigravity 正由其他换肤插件管理');

  const pausedFb = formatApplyFeedback({
    appName: 'Codex',
    saveOk: true,
    skinEnabled: false,
    applyAttempted: false,
  });
  assert.equal(pausedFb.kind, 'paused');
  assert.match(pausedFb.text, /暂停/);
});
