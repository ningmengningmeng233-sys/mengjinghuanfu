import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

import { partChecksOf } from '../src/core/health.mjs';
import {
  HEAL_PART_ATTR,
  MAX_GEOMETRIC_SCAN_NODES,
  evaluateRadarReport,
  classifyHostAccessHealth,
  buildGeometricSelfHealCss,
  buildLiveRadarAndHealExpr,
  buildCleanupGeometricHealExpr,
} from '../src/core/self-healing-radar.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');

// ---------- 轻量高拟真 DOM 模拟器（零外部依赖，支持真实 VM 执行表达式） ----------

function splitTopLevel(text, sep) {
  const out = [];
  let depth = 0;
  let bracket = 0;
  let quote = '';
  let cur = '';
  for (const ch of String(text)) {
    if (quote) { cur += ch; if (ch === quote) quote = ''; continue; }
    if (ch === '"' || ch === "'") { quote = ch; cur += ch; continue; }
    if (ch === '(') depth++;
    else if (ch === ')') depth--;
    else if (ch === '[') bracket++;
    else if (ch === ']') bracket--;
    if (ch === sep && depth === 0 && bracket === 0) { out.push(cur.trim()); cur = ''; continue; }
    cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

function readBalanced(text, i, open, close) {
  let depth = 0;
  let quote = '';
  for (let j = i; j < text.length; j++) {
    const ch = text[j];
    if (quote) { if (ch === quote) quote = ''; continue; }
    if (ch === '"' || ch === "'") { quote = ch; continue; }
    if (ch === open) depth++;
    else if (ch === close) {
      depth--;
      if (depth === 0) return [text.slice(i + 1, j), j + 1];
    }
  }
  throw new Error('Unbalanced selector: ' + text);
}

function matchCompound(el, compound) {
  let i = 0;
  const s = compound.trim();
  if (!s) return false;
  while (i < s.length) {
    const ch = s[i];
    if (ch === '*') { i++; continue; }
    if (ch === '#') {
      const m = /^#([A-Za-z0-9_-]+)/.exec(s.slice(i));
      if (!m) return false;
      if (el.id !== m[1]) return false;
      i += m[0].length;
      continue;
    }
    if (ch === '.') {
      const m = /^\.([A-Za-z0-9_-]+)/.exec(s.slice(i));
      if (!m) return false;
      const cls = String(el.className || '').split(/\s+/).filter(Boolean);
      if (!cls.includes(m[1])) return false;
      i += m[0].length;
      continue;
    }
    if (ch === '[') {
      const [inner, next] = readBalanced(s, i, '[', ']');
      const m = /^\s*([^\s~|^$*!=]+)\s*(?:(~=|\|=|\^=|\$=|\*=|=)\s*(?:"([^"]*)"|'([^']*)'|([^\s\]]+)))?\s*$/.exec(inner);
      if (!m) return false;
      const name = m[1];
      const op = m[2] || '';
      const val = m[3] ?? m[4] ?? m[5] ?? '';
      const actual = el.getAttribute(name);
      if (actual === null) return false;
      if (op === '=' && actual !== val) return false;
      if (op === '^=' && !actual.startsWith(val)) return false;
      if (op === '$=' && !actual.endsWith(val)) return false;
      if (op === '*=' && !actual.includes(val)) return false;
      if (op === '~=' && !actual.split(/\s+/).includes(val)) return false;
      if (op === '|=' && actual !== val && !actual.startsWith(val + '-')) return false;
      i = next;
      continue;
    }
    if (ch === ':') {
      const m = /^:([a-zA-Z-]+)/.exec(s.slice(i));
      if (!m) return false;
      const pseudo = m[1];
      let next = i + m[0].length;
      if (s[next] === '(') {
        const [arg, after] = readBalanced(s, next, '(', ')');
        next = after;
        if (pseudo === 'not') {
          if (matchesSelectorList(el, arg)) return false;
        } else if (pseudo === 'has') {
          const subs = splitTopLevel(arg, ',');
          const ok = subs.some((sub) => {
            if (sub.startsWith('>')) {
              const tail = sub.slice(1).trim();
              return el.children.some((c) => matchesSelectorList(c, tail));
            }
            return el.querySelector(sub) !== null;
          });
          if (!ok) return false;
        }
      }
      i = next;
      continue;
    }
    const m = /^([A-Za-z][A-Za-z0-9-]*)/.exec(s.slice(i));
    if (!m) return false;
    if (el.tagName !== m[1].toUpperCase()) return false;
    i += m[0].length;
  }
  return true;
}

function splitComplex(selector) {
  const parts = [];
  let depth = 0;
  let bracket = 0;
  let quote = '';
  let cur = '';
  let comb = null;
  const text = selector.trim();
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quote) { cur += ch; if (ch === quote) quote = ''; continue; }
    if (ch === '"' || ch === "'") { quote = ch; cur += ch; continue; }
    if (ch === '(') depth++;
    else if (ch === ')') depth--;
    else if (ch === '[') bracket++;
    else if (ch === ']') bracket--;
    if (depth === 0 && bracket === 0) {
      if (ch === '>') {
        if (cur.trim()) { parts.push({ comb, compound: cur.trim() }); cur = ''; }
        comb = '>';
        continue;
      }
      if (/\s/.test(ch)) {
        if (cur.trim()) {
          parts.push({ comb, compound: cur.trim() });
          cur = '';
          comb = ' ';
        }
        continue;
      }
    }
    cur += ch;
  }
  if (cur.trim()) parts.push({ comb, compound: cur.trim() });
  return parts;
}

function matchesComplex(el, parts, idx) {
  if (!el || idx < 0) return false;
  if (!matchCompound(el, parts[idx].compound)) return false;
  if (idx === 0) return true;
  const comb = parts[idx].comb || ' ';
  if (comb === '>') {
    return el.parentElement ? matchesComplex(el.parentElement, parts, idx - 1) : false;
  }
  let p = el.parentElement;
  while (p) {
    if (matchesComplex(p, parts, idx - 1)) return true;
    p = p.parentElement;
  }
  return false;
}

const SELECTOR_CACHE = new Map();

function compileSelectorList(selector) {
  let compiled = SELECTOR_CACHE.get(selector);
  if (compiled) return compiled;
  compiled = splitTopLevel(selector, ',').map((item) => splitComplex(item)).filter((p) => p.length > 0);
  SELECTOR_CACHE.set(selector, compiled);
  return compiled;
}

function matchesSelectorList(el, selector) {
  if (!selector || typeof selector !== 'string') return false;
  // 极简类/ID 快速通道（模拟浏览器原生 C++ 选择器索引）
  if (/^\.[A-Za-z0-9_-]+$/.test(selector)) {
    return el._classSet ? el._classSet.has(selector.slice(1)) : false;
  }
  if (/^#[A-Za-z0-9_-]+$/.test(selector)) {
    return el.id === selector.slice(1);
  }
  const list = compileSelectorList(selector);
  for (let i = 0; i < list.length; i++) {
    const parts = list[i];
    if (matchesComplex(el, parts, parts.length - 1)) return true;
  }
  return false;
}

class MockElement {
  constructor(tag, { id = '', className = '', attrs = {}, rect = null, style = {} } = {}) {
    this.nodeType = 1;
    this.tagName = String(tag).toUpperCase();
    this.attributes = new Map();
    this._classSet = new Set();
    if (id) this.attributes.set('id', id);
    if (className) {
      this.attributes.set('class', className);
      for (const c of String(className).split(/\s+/).filter(Boolean)) this._classSet.add(c);
    }
    for (const [k, v] of Object.entries(attrs)) {
      if (v !== null && v !== undefined) this.attributes.set(k, String(v));
    }
    this.children = [];
    this.parentElement = null;
    this._rect = rect || { left: 0, top: 0, width: 0, height: 0 };
    this._style = {
      display: 'block',
      visibility: 'visible',
      opacity: '1',
      backgroundColor: 'rgb(255, 255, 255)',
      ...style,
    };
  }

  get id() { return this.attributes.get('id') || ''; }
  set id(v) { this.attributes.set('id', String(v)); }

  get className() { return this.attributes.get('class') || ''; }
  set className(v) { this.attributes.set('class', String(v)); }

  getAttribute(name) {
    return this.attributes.has(name) ? this.attributes.get(name) : null;
  }

  setAttribute(name, value) {
    this.attributes.set(name, String(value));
  }

  removeAttribute(name) {
    this.attributes.delete(name);
  }

  append(...nodes) {
    for (const n of nodes) {
      n.parentElement = this;
      this.children.push(n);
      if (this._rootIndex) this._rootIndex.registerSubtree(n);
    }
    return this;
  }

  getBoundingClientRect() {
    const r = this._rect;
    return {
      left: r.left,
      top: r.top,
      width: r.width,
      height: r.height,
      right: r.left + r.width,
      bottom: r.top + r.height,
    };
  }

  matches(selector) {
    return matchesSelectorList(this, selector);
  }

  closest(selector) {
    let cur = this;
    while (cur) {
      if (cur.matches(selector)) return cur;
      cur = cur.parentElement;
    }
    return null;
  }

  contains(other) {
    let cur = other;
    while (cur) {
      if (cur === this) return true;
      cur = cur.parentElement;
    }
    return false;
  }

  querySelectorAll(selector) {
    const isSimpleClass = /^\.[A-Za-z0-9_-]+$/.test(selector);
    const clsName = isSimpleClass ? selector.slice(1) : '';
    const isSimpleId = !isSimpleClass && /^#[A-Za-z0-9_-]+$/.test(selector);
    const idName = isSimpleId ? selector.slice(1) : '';
    const out = [];
    const walk = (node) => {
      const ch = node.children;
      for (let i = 0; i < ch.length; i++) {
        const c = ch[i];
        const hit = isSimpleClass ? c._classSet.has(clsName) : (isSimpleId ? c.id === idName : c.matches(selector));
        if (hit) out.push(c);
        if (c.children.length) walk(c);
      }
    };
    walk(this);
    return out;
  }

  querySelector(selector) {
    const isSimpleClass = /^\.[A-Za-z0-9_-]+$/.test(selector);
    const clsName = isSimpleClass ? selector.slice(1) : '';
    const isSimpleId = !isSimpleClass && /^#[A-Za-z0-9_-]+$/.test(selector);
    const idName = isSimpleId ? selector.slice(1) : '';
    const walk = (node) => {
      const ch = node.children;
      for (let i = 0; i < ch.length; i++) {
        const c = ch[i];
        const hit = isSimpleClass ? c._classSet.has(clsName) : (isSimpleId ? c.id === idName : c.matches(selector));
        if (hit) return c;
        if (c.children.length) {
          const found = walk(c);
          if (found) return found;
        }
      }
      return null;
    };
    return walk(this);
  }
}

function createMockEnv({ width = 1280, height = 800 } = {}) {
  const byId = new Map();
  const byClass = new Map();
  const rootIndex = {
    registerNode(node) {
      node._rootIndex = rootIndex;
      if (node.id && !byId.has(node.id)) byId.set(node.id, node);
      if (node._classSet) {
        for (const c of node._classSet) {
          let list = byClass.get(c);
          if (!list) { list = []; byClass.set(c, list); }
          list.push(node);
        }
      }
    },
    registerSubtree(node) {
      rootIndex.registerNode(node);
      for (let i = 0; i < node.children.length; i++) rootIndex.registerSubtree(node.children[i]);
    },
  };

  const html = new MockElement('html', { rect: { left: 0, top: 0, width, height } });
  const body = new MockElement('body', { rect: { left: 0, top: 0, width, height } });
  rootIndex.registerNode(html);
  html.append(body);
  html.clientWidth = width;
  html.clientHeight = height;

  let getComputedStyleCount = 0;
  const document = {
    documentElement: html,
    body,
    querySelector: (sel) => {
      if (typeof sel === 'string') {
        if (/^#[A-Za-z0-9_-]+$/.test(sel)) return byId.get(sel.slice(1)) || null;
        if (/^\.[A-Za-z0-9_-]+$/.test(sel)) {
          const list = byClass.get(sel.slice(1));
          return list && list.length ? list[0] : null;
        }
      }
      return html.matches(sel) ? html : html.querySelector(sel);
    },
    querySelectorAll: (sel) => {
      const list = html.querySelectorAll(sel);
      if (html.matches(sel)) list.unshift(html);
      return list;
    },
  };
  const window = {
    document,
    innerWidth: width,
    innerHeight: height,
    getComputedStyle: (el) => {
      getComputedStyleCount++;
      return el._style;
    },
  };
  const context = vm.createContext({ window, document, performance });
  return {
    html,
    body,
    document,
    window,
    getComputedStyleCalls: () => getComputedStyleCount,
    run(expr) {
      return vm.runInContext(expr, context);
    },
    compile(expr) {
      const script = new vm.Script(expr);
      return () => script.runInContext(context);
    },
  };
}

// ---------- 测试用例 ----------

test('正常版本 100% 命中时：不触发几何自愈，且自动清理遗留自愈属性', () => {
  const cherryPartsMap = JSON.parse(readFileSync(join(ROOT, 'src/adapters/cherry/parts-map.json'), 'utf8'));
  const checks = partChecksOf(cherryPartsMap);
  const env = createMockEnv();

  const root = new MockElement('div', { id: 'root', rect: { left: 0, top: 0, width: 1280, height: 800 } });
  const appMain = new MockElement('div', { attrs: { 'data-ui': 'app.main' }, rect: { left: 0, top: 0, width: 1280, height: 800 } });
  const tabBar = new MockElement('div', { attrs: { 'data-ui': 'app.tab-bar' }, rect: { left: 0, top: 0, width: 1280, height: 36 } });
  const sidebar = new MockElement('div', { id: 'app-sidebar', attrs: { 'data-ui': 'app.sidebar', [HEAL_PART_ATTR]: 'surface-side' }, rect: { left: 0, top: 36, width: 260, height: 764 } });
  const sideItem = new MockElement('div', { attrs: { role: 'listitem' }, rect: { left: 8, top: 48, width: 240, height: 36 } });
  sidebar.append(sideItem);

  const chatView = new MockElement('div', { attrs: { 'data-ui': 'chat.view' }, rect: { left: 260, top: 36, width: 1020, height: 764 } });
  const msgList = new MockElement('div', { attrs: { 'data-ui': 'chat.message-list' }, rect: { left: 260, top: 36, width: 1020, height: 620 } });
  const userMsg = new MockElement('div', { className: 'message-user', rect: { left: 280, top: 60, width: 600, height: 80 } });
  userMsg.append(new MockElement('div', { className: 'message-content-container', rect: { left: 280, top: 60, width: 500, height: 60 } }));
  msgList.append(userMsg, new MockElement('pre', { attrs: { 'data-ui': 'part:code-block' }, rect: { left: 280, top: 160, width: 500, height: 100 } }));
  const composer = new MockElement('div', { id: 'inputbar', rect: { left: 280, top: 680, width: 960, height: 100 } });
  const dialog = new MockElement('div', { attrs: { role: 'dialog' }, rect: { left: 400, top: 200, width: 400, height: 300 } });
  chatView.append(msgList, composer, dialog);
  appMain.append(tabBar, sidebar, chatView);
  root.append(appMain);
  env.body.append(root);

  const expr = buildLiveRadarAndHealExpr(checks, { enableGeometricHeal: true });
  const probe = env.run(expr);

  assert.equal(probe.hitRatePct, 100);
  assert.equal(probe.geometricHealed.length, 0);
  assert.equal(sidebar.getAttribute(HEAL_PART_ATTR), null, '100% 命中后应清除旧自愈属性');

  const report = evaluateRadarReport({ appId: 'cherry', checks, ...probe });
  assert.equal(report.status, 'healthy');
  assert.equal(report.mode, 'full');
  assert.equal(report.hitRatePct, 100);
  assert.equal(report.missingRequired.length, 0);
  assert.match(report.summaryZh, /Cherry Studio.*100%/);
});

test('Cherry Studio 升级改类名（语义地标路径）：精准自愈主区、侧栏与嵌套底部输入区', () => {
  const cherryPartsMap = JSON.parse(readFileSync(join(ROOT, 'src/adapters/cherry/parts-map.json'), 'utf8'));
  const checks = partChecksOf(cherryPartsMap);
  const env = createMockEnv();

  // 升级后旧 data-ui 全部改名，只保留 HTML 语义地标，且 <form> 嵌套在 <main> 内
  const shell = new MockElement('div', { className: 'cs-v9-shell', rect: { left: 0, top: 0, width: 1280, height: 800 } });
  const aside = new MockElement('aside', { className: 'cs-v9-nav', rect: { left: 0, top: 0, width: 260, height: 800 } });
  const main = new MockElement('main', { className: 'cs-v9-stage', rect: { left: 260, top: 0, width: 1020, height: 800 } });
  const form = new MockElement('form', { className: 'cs-v9-composer', rect: { left: 300, top: 660, width: 920, height: 110 } });
  form.append(new MockElement('textarea', { rect: { left: 316, top: 676, width: 880, height: 70 } }));
  main.append(form);
  shell.append(aside, main);
  env.body.append(shell);

  const probe = env.run(buildLiveRadarAndHealExpr(checks, { enableGeometricHeal: true }));
  assert.ok(probe.hitRatePct < 100);
  assert.equal(aside.getAttribute(HEAL_PART_ATTR), 'surface-side');
  assert.equal(main.getAttribute(HEAL_PART_ATTR), 'surface-main');
  assert.equal(form.getAttribute(HEAL_PART_ATTR), 'surface-input');
  assert.deepEqual([...probe.geometricHealed].sort(), ['surface-input', 'surface-main', 'surface-side']);
  assert.ok(probe.healedDetails.every((d) => d.strategy === 'semantic'));

  const report = evaluateRadarReport({ appId: 'cherry', checks, ...probe });
  assert.equal(report.status, 'healed');
  assert.equal(report.mode, 'healed');
  assert.ok(report.missingRequired.includes('app.content'));
  assert.match(report.summaryZh, /自愈雷达/);
  assert.match(report.summaryZh, /主内容区/);
});

test('Cursor / VSCode 升级改为纯无语义混淆 div（几何分块自愈路径）：识别双侧栏 + 主内容区 + 底部输入区', () => {
  const vscodePartsMap = JSON.parse(readFileSync(join(ROOT, 'src/adapters/vscode-base/parts-map.json'), 'utf8'));
  const checks = partChecksOf(vscodePartsMap);
  const env = createMockEnv({ width: 1440, height: 900 });

  const root = new MockElement('div', { id: 'app-shell-v99', rect: { left: 0, top: 0, width: 1440, height: 900 }, style: { backgroundColor: 'transparent' } });
  const leftSide = new MockElement('div', { className: 'obf-a1', rect: { left: 0, top: 32, width: 260, height: 840 }, style: { backgroundColor: 'rgb(245, 245, 245)' } });
  const centerMain = new MockElement('div', { className: 'obf-b2', rect: { left: 260, top: 32, width: 880, height: 840 }, style: { backgroundColor: 'rgb(255, 255, 255)' } });
  const composerBox = new MockElement('div', { className: 'obf-c3', rect: { left: 290, top: 730, width: 820, height: 110 }, style: { backgroundColor: 'rgb(250, 250, 250)' } });
  composerBox.append(new MockElement('textarea', { rect: { left: 300, top: 740, width: 790, height: 70 } }));
  centerMain.append(composerBox);
  const rightSide = new MockElement('div', { className: 'obf-d4', rect: { left: 1140, top: 32, width: 300, height: 840 }, style: { backgroundColor: 'rgb(242, 242, 242)' } });
  root.append(leftSide, centerMain, rightSide);
  env.body.append(root);

  const probe = env.run(buildLiveRadarAndHealExpr(checks, { enableGeometricHeal: true }));

  assert.equal(root.getAttribute(HEAL_PART_ATTR), null, '全屏外壳不应被误标');
  assert.equal(leftSide.getAttribute(HEAL_PART_ATTR), 'surface-side');
  assert.equal(rightSide.getAttribute(HEAL_PART_ATTR), 'surface-side');
  assert.equal(centerMain.getAttribute(HEAL_PART_ATTR), 'surface-main');
  assert.equal(composerBox.getAttribute(HEAL_PART_ATTR), 'surface-input');
  assert.ok(probe.healedDetails.every((d) => d.strategy === 'geometric'));

  const report = evaluateRadarReport({ appId: 'cursor', checks, ...probe });
  assert.equal(report.status, 'healed');
  assert.equal(report.geometricHealed.length, 3);
  assert.match(report.summaryZh, /Cursor/);
});

test('安全豁免铁律：canvas / video / iframe / webview / monaco-diff / xterm / browser-hole / DreamSkin 画布层绝对免疫', () => {
  const checks = [
    { id: 'app.sidebar', required: true, requiredWhen: '', selectors: ['.missing-sidebar'] },
    { id: 'app.content', required: true, requiredWhen: '', selectors: ['.missing-content'] },
    { id: 'chat.composer', required: true, requiredWhen: '', selectors: ['.missing-composer'] },
  ];
  const env = createMockEnv({ width: 1280, height: 800 });

  // 全部是大尺寸、满足主内容区/侧栏几何条件的敏感元素与嵌套子容器
  const stage = new MockElement('div', { id: 'agy-prism-stage', rect: { left: 0, top: 0, width: 1000, height: 760 } });
  const stageChild = new MockElement('div', { rect: { left: 0, top: 0, width: 900, height: 700 } });
  stage.append(stageChild);

  const fxCanvas = new MockElement('canvas', { id: 'agy-prism-fx-canvas', rect: { left: 260, top: 0, width: 980, height: 760 } });
  const video = new MockElement('video', { rect: { left: 260, top: 0, width: 980, height: 760 } });
  const iframe = new MockElement('iframe', { rect: { left: 260, top: 0, width: 980, height: 760 } });
  const webview = new MockElement('webview', { rect: { left: 260, top: 0, width: 980, height: 760 } });

  const diffEditor = new MockElement('div', { className: 'monaco-diff-editor', rect: { left: 260, top: 0, width: 980, height: 760 } });
  const diffInner = new MockElement('div', { rect: { left: 260, top: 0, width: 960, height: 740 } });
  diffEditor.append(diffInner);

  const xterm = new MockElement('div', { className: 'xterm-screen', rect: { left: 0, top: 0, width: 260, height: 760 } });
  const xtermInner = new MockElement('div', { rect: { left: 0, top: 0, width: 250, height: 750 } });
  xterm.append(xtermInner);

  const browserHole = new MockElement('div', { attrs: { 'data-has-browser-hole': 'true' }, rect: { left: 260, top: 0, width: 980, height: 760 } });
  const holeChild = new MockElement('div', { rect: { left: 260, top: 0, width: 960, height: 740 } });
  browserHole.append(holeChild);

  env.body.append(stage, fxCanvas, video, iframe, webview, diffEditor, xterm, browserHole);

  const probe = env.run(buildLiveRadarAndHealExpr(checks, { enableGeometricHeal: true }));
  assert.equal(probe.geometricHealed.length, 0);

  for (const el of [stage, stageChild, fxCanvas, video, iframe, webview, diffEditor, diffInner, xterm, xtermInner, browserHole, holeChild]) {
    assert.equal(el.getAttribute(HEAL_PART_ATTR), null, `豁免节点 ${el.tagName}#${el.id}.${el.className} 绝不能被打自愈属性`);
  }
});

test('性能红线压测：3000+ 节点重型 DOM 上扫描 <= 240、getComputedStyle 有界且耗时 < 2ms', () => {
  const checks = [
    { id: 'app.sidebar', required: true, requiredWhen: '', selectors: ['.old-side'] },
    { id: 'app.content', required: true, requiredWhen: '', selectors: ['.old-main'] },
  ];
  const env = createMockEnv({ width: 1280, height: 800 });

  const shell = new MockElement('div', { id: 'root', rect: { left: 0, top: 0, width: 1280, height: 800 } });
  const side = new MockElement('div', { className: 'v2-side', rect: { left: 0, top: 0, width: 260, height: 800 } });
  const main = new MockElement('div', { className: 'v2-main', rect: { left: 260, top: 0, width: 1020, height: 800 } });

  // 在侧栏与主区里塞入 3,200 个深层子节点，测试 BFS 不会陷入子树死循环且 <2ms
  let cursor = side;
  for (let i = 0; i < 40; i++) {
    const folder = new MockElement('div', { className: 'tree-folder', rect: { left: 8, top: i * 18, width: 240, height: 18 } });
    for (let j = 0; j < 40; j++) {
      folder.append(new MockElement('div', { className: 'tree-row', rect: { left: 16, top: i * 18, width: 220, height: 16 } }));
    }
    cursor.append(folder);
  }
  for (let i = 0; i < 1600; i++) {
    main.append(new MockElement('div', { className: 'msg-row', rect: { left: 280, top: 20, width: 700, height: 24 } }));
  }

  shell.append(side, main);
  env.body.append(shell);

  const expr = buildLiveRadarAndHealExpr(checks, { enableGeometricHeal: true });
  // 同 realm 执行模拟真实页面内注入（剥离 Node vm 跨 realm 代理开销），并用 vm 验证沙盒无外部依赖
  const vmSanity = env.run(expr);
  assert.ok(vmSanity.scannedNodes <= MAX_GEOMETRIC_SCAN_NODES);
  const runProbe = new Function('window', 'document', 'performance', 'return ' + expr);
  // 预热 V8 JIT（模拟真实页面常驻运行环境）
  for (let i = 0; i < 5; i++) runProbe(env.window, env.document, performance);

  const runs = [];
  let lastProbe = null;
  for (let i = 0; i < 7; i++) {
    lastProbe = runProbe(env.window, env.document, performance);
    runs.push(lastProbe.elapsedMs);
  }
  runs.sort((a, b) => a - b);
  const medianMs = runs[Math.floor(runs.length / 2)];

  assert.ok(lastProbe.scannedNodes <= MAX_GEOMETRIC_SCAN_NODES, `扫描节点 ${lastProbe.scannedNodes} 超出上限 ${MAX_GEOMETRIC_SCAN_NODES}`);
  assert.ok(lastProbe.computedStyleCalls <= 24, `getComputedStyle 调用次数 ${lastProbe.computedStyleCalls} 必须严格有界`);
  assert.ok(medianMs < 2, `中位耗时 ${medianMs}ms 超过 2ms 红线（各次：${runs.join(', ')}ms）`);
  assert.equal(side.getAttribute(HEAL_PART_ATTR), 'surface-side');
  assert.equal(main.getAttribute(HEAL_PART_ATTR), 'surface-main');
});

test('卸载与退让零残留（buildCleanupGeometricHealExpr）：100% 干净清除且完全幂等', () => {
  const checks = [
    { id: 'app.sidebar', required: true, requiredWhen: '', selectors: ['.missing-a'] },
    { id: 'app.content', required: true, requiredWhen: '', selectors: ['.missing-b'] },
    { id: 'chat.composer', required: true, requiredWhen: '', selectors: ['.missing-c'] },
  ];
  const env = createMockEnv();
  const aside = new MockElement('aside', { rect: { left: 0, top: 0, width: 250, height: 800 } });
  const main = new MockElement('main', { rect: { left: 250, top: 0, width: 1030, height: 800 } });
  const form = new MockElement('form', { rect: { left: 280, top: 670, width: 960, height: 100 } });
  form.append(new MockElement('textarea', { rect: { left: 290, top: 680, width: 940, height: 60 } }));
  main.append(form);
  env.body.append(aside, main);

  const probe = env.run(buildLiveRadarAndHealExpr(checks, { enableGeometricHeal: true }));
  assert.equal(probe.geometricHealed.length, 3);
  assert.equal(env.document.querySelectorAll(`[${HEAL_PART_ATTR}]`).length, 3);

  const cleanupExpr = buildCleanupGeometricHealExpr();
  const firstClean = env.run(cleanupExpr);
  assert.equal(firstClean.cleaned, 3);
  assert.equal(firstClean.remaining, 0);
  assert.equal(env.document.querySelectorAll(`[${HEAL_PART_ATTR}]`).length, 0);

  // 幂等复跑
  const secondClean = env.run(cleanupExpr);
  assert.equal(secondClean.cleaned, 0);
  assert.equal(secondClean.remaining, 0);
});

test('几何保底 CSS 与探针安全合规：零 transition: all、零外联、零隐私存储访问', () => {
  const css = buildGeometricSelfHealCss();

  assert.match(css, /\[data-prism-healed-part="surface-main"\]/);
  assert.match(css, /\[data-prism-healed-part="surface-side"\]/);
  assert.match(css, /\[data-prism-healed-part="surface-input"\]/);
  assert.match(css, /--prism-surface-chat/);
  assert.match(css, /--prism-surface-sidebar/);
  assert.match(css, /--prism-surface-composer/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);

  // 显式豁免敏感节点
  for (const token of ['canvas', 'video', 'iframe', 'webview', '.monaco-diff-editor', '.xterm-screen', '[data-has-browser-hole="true"]']) {
    assert.ok(css.includes(token), `保底 CSS 必须显式排除 ${token}`);
  }

  // 安全与性能红线
  assert.doesNotMatch(css, /transition\s*:\s*all/i, '严禁出现 transition: all');
  assert.doesNotMatch(css, /transition\s*:[^;]*backdrop-filter/i, '严禁对 backdrop-filter 做过渡动画');
  assert.doesNotMatch(css, /https?:\/\//i, '严禁外联 URL');

  const expr = buildLiveRadarAndHealExpr([{ id: 'app.content', required: true, selectors: ['.x'] }]);
  for (const forbidden of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'innerText', 'textContent']) {
    assert.ok(!expr.includes(forbidden), `探针表达式严禁包含 ${forbidden}`);
  }
});

test('关闭几何自愈或大面积缺失时：与 health.mjs 同口径自动降级为 compat 安全兼容模式', () => {
  const checks = [
    { id: 'app.root', required: true, requiredWhen: '', selectors: ['#root'] },
    { id: 'app.sidebar', required: true, requiredWhen: '', selectors: ['.missing-side'] },
    { id: 'app.content', required: true, requiredWhen: '', selectors: ['.missing-main'] },
    { id: 'chat.composer', required: false, requiredWhen: '', selectors: ['.missing-input'] },
  ];
  const env = createMockEnv();
  env.body.append(new MockElement('div', { id: 'root', rect: { left: 0, top: 0, width: 1280, height: 800 } }));

  const probe = env.run(buildLiveRadarAndHealExpr(checks, { enableGeometricHeal: false }));
  assert.equal(probe.geometricHealed.length, 0);
  assert.equal(probe.hitRatePct, 25);

  const report = evaluateRadarReport({ appId: 'windsurf', checks, ...probe });
  assert.equal(report.status, 'degraded');
  assert.equal(report.mode, 'compat');
  assert.deepEqual(report.missingRequired, ['app.sidebar', 'app.content']);
  assert.match(report.summaryZh, /安全兼容模式/);

  // 仅非必需小部件缺失时保持 full + partial
  const partialReport = evaluateRadarReport({
    appId: 'codex',
    checks,
    partStates: { 'app.root': 'present', 'app.sidebar': 'present', 'app.content': 'present', 'chat.composer': 'missing' },
    geometricHealed: [],
    elapsedMs: 0.4,
  });
  assert.equal(partialReport.status, 'partial');
  assert.equal(partialReport.mode, 'full');
  assert.equal(partialReport.hitRatePct, 75);
});

test('7 种无感接入健康状态分类（classifyHostAccessHealth）：全覆盖且全部通俗中文无晦涩术语', () => {
  const cases = [
    {
      name: '同源插件礼貌退让（obsidian-prism）',
      input: { appId: 'antigravity', running: true, cdpReachable: true, coexistYield: true, coexistOwner: 'obsidian-prism' },
      expect: { code: 'coexist-yield', level: 'info', canAutoFixShortcut: false, badgeRe: /退让/, detailRe: /Obsidian Prism/ },
    },
    {
      name: '原生插件已就绪（DSH）',
      input: { appId: 'dsh', nativePlugin: true, running: false, cdpReachable: false },
      expect: { code: 'native-ready', level: 'ok', canAutoFixShortcut: false, badgeRe: /原生插件/, detailRe: /无感接入/ },
    },
    {
      name: '运行中且已实时连通',
      input: { appId: 'cherry', running: true, cdpReachable: true, shortcutPatched: true },
      expect: { code: 'connected', level: 'ok', canAutoFixShortcut: false, badgeRe: /已连接/, detailRe: /Cherry Studio/ },
    },
    {
      name: '运行中但未补丁快捷方式（支持一键修补）',
      input: { appId: 'cursor', running: true, cdpReachable: false, shortcutPatched: false },
      expect: { code: 'running-unpatched', level: 'warn', canAutoFixShortcut: true, badgeRe: /开通/, detailRe: /一键修补快捷方式/ },
    },
    {
      name: '运行中且已补丁但需重启生效',
      input: { appId: 'vscode', running: true, cdpReachable: false, shortcutPatched: true },
      expect: { code: 'restart-required', level: 'warn', canAutoFixShortcut: false, badgeRe: /重启/, detailRe: /重新打开/ },
    },
    {
      name: '未启动且快捷方式已就绪待命',
      input: { appId: 'windsurf', running: false, cdpReachable: false, shortcutPatched: true },
      expect: { code: 'ready-standby', level: 'info', canAutoFixShortcut: false, badgeRe: /就绪/, detailRe: /自动换肤/ },
    },
    {
      name: '未启动且尚未修补快捷方式（支持一键修补）',
      input: { appId: 'kiro', running: false, cdpReachable: false, shortcutPatched: false },
      expect: { code: 'not-patched', level: 'warn', canAutoFixShortcut: true, badgeRe: /未配置/, detailRe: /一键修补快捷方式/ },
    },
  ];

  for (const tc of cases) {
    const res = classifyHostAccessHealth(tc.input);
    assert.equal(res.code, tc.expect.code, tc.name);
    assert.equal(res.level, tc.expect.level, tc.name);
    assert.equal(res.canAutoFixShortcut, tc.expect.canAutoFixShortcut, tc.name);
    assert.match(res.badgeZh, tc.expect.badgeRe, tc.name);
    assert.match(res.detailZh, tc.expect.detailRe, tc.name);
    assert.doesNotMatch(res.badgeZh + res.detailZh, /\bCDP\b|--remote-debugging-port/i, `${tc.name} 不应暴露晦涩底层术语`);
  }
});
