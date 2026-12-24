// Obsidian Prism v1.1.0-beta.6 — /btw Side Chat (2.41.1+ Tab Scope) & Four-Zone Curated Context Menu (ch16-context-menu-btw.js)
(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
  if (!G) return;

  const NS = 'http:/' + '/www.w3.org/2000/svg';
  const STYLE_ID = 'ag-prism-ctx-menu-css';
  const NO_TR_S = 'translate=no,data-no-translate=true,data-ag-localization-skip=true,data-agy-no-translate=true,data-antigravity-zh-skip=1,data-ag-no-i18n=1,data-agi18n-ignore=true,data-ag-owned=1';
  const CMDS = new Set(['/compact', '/learn', '/grill-me', '/plan']);
  const CONV = '[data-testid="conversation-view"],[data-testid="autoscroll-viewport"],[data-testid="subagent-tab-conversation"]';
  const SIDE_QUESTION_SCOPE = '[data-testid="side-question-panel"],[data-testid="side-question-conversation"],[data-testid="side-question-tab-conversation"],[data-testid="side-question-tab-content"],[data-testid="side-question-tab-composer"]';
  const FLOATING_MAIN = '[data-testid="aux-pane-floating-composer"],.agy-floating-composer-pill';
  const BOX = '[data-testid="agent-input-box"]';
  const CE = '[contenteditable="true"]';
  const SA = '[data-side-panel-focus-scope="true"]';
  const SB = '[data-testid="side-question-panel"]';
  const SIDE = SA + ',[data-side-panel-body],' + SIDE_QUESTION_SCOPE + ',[data-testid="subagent-tab-conversation"],[data-testid="subagent-tab-content"],[data-testid="subagent-tab-composer"]';
  const SIDE_IN = '[data-testid="side-question-tab-composer"] [data-lexical-editor="true"],[data-testid="side-question-tab-composer"] ' + CE + ',' + SB + ' [data-lexical-editor="true"],' + SB + ' ' + CE + ',' + SB + ' textarea,' + SA + ' ' + CE;
  const COMP_CE = BOX + ' [contenteditable],' + BOX + ' textarea,#antigravity\\.agentSidePanelInputBox [contenteditable],.surface-composer-card [contenteditable],[data-testid="subagent-tab-composer"] [contenteditable],[data-testid="side-question-tab-composer"] [contenteditable],[data-testid="side-question-panel"] [contenteditable],[data-testid="subagent-tab-composer"] textarea';
  const COMP_BOX = BOX + ',#antigravity\\.agentSidePanelInputBox,.surface-composer-card,[data-testid="subagent-tab-composer"],[data-testid="side-question-tab-composer"]';
  const SIDEBAR_BOX = '[data-testid="conversation-list-sidebar"],[data-testid="sidebar"],.ag-prism-partitions-root,aside[data-testid*="sidebar"]';
  const AUX_STRIP = '[data-side-panel-strip]';
  const AUX_TAB = '[role="tab"],[data-tab-id],.agy-aux-tab,[data-ag-vtabs-tab="1"]';
  const FILE_SEL = '[data-testid="entity-pill"],.ag-prism-thought-file-pill,.inline-pill[data-uri],.inline-pill[data-path],[data-omni-file],[data-omni-path],a[href^="file:"],a[href^="vscode-file:"],a[href^="antigravity-ide://file"],a[data-uri],[data-testid="attached-context-pill"],[data-testid="user-message-document-chip"],[data-testid="artifact-card"],[data-testid="bubble-artifact-card"],[data-testid="artifact-row"]';
  const YIELD_TARGET_SEL = '[data-ag-prism-ctx-menu="1"],.ag-cs-ctx-menu,.ag-cs-diff-ctx-menu,.ag-omni-menu,.ag-prism-share-backdrop,.ag-pe-root,[data-ag-prism-pe-owned="1"],.ces-ag-effort-row,[data-ces-panel-shell="1"],.ces-set,#ag-prism-settings-sec,#ag-cs-settings-sec,[data-ag-ext-plugin="1"],[role="dialog"],[role="menu"],.agy-overlay,[data-ag-zh-widget],.ag-zh-widget,#ag-zh-panel,[data-testid="host-i18n-widget"],iframe,webview,[data-ag-vtabs-hole="1"],[data-browser-hole]:not([data-browser-hole="false"])';
  const EDIT = BOX + ',' + CE + ',input,textarea,select,[role="textbox"],.monaco-editor,.cm-editor';
  const EXCL_INLINE = 'a[href^="http://"],a[href^="https://"],button,[role="button"],[data-testid="conversation-row-sidebar"],[data-testid="diff-line-count"],[data-ag-diff-chip="1"],img,video,audio,canvas,.agy-selection-pill';
  const SLASH = '[id^="typeahead-item-"][role="option"],[role="listbox"] [role="option"],[data-testid="slash-command-menu"] [role="option"]';
  const SEND = '[data-testid="input-send-button"],[data-testid="send-button"],' + BOX + ' button[type="submit"]';
  const BTW_NATIVE_BTN = '[data-testid="selection-btw-button"]:not([data-testid="model-selector-trigger"]),' + BOX + ' button[aria-label*="/btw" i]:not([data-testid="model-selector-trigger"])';
  const PO_ID = 'ag-prism-overlay-portal';

  // [copy, btw, plan, compact, learn, grill-me, paste, cut, selectAll, clear, closeTab, path]
  const ICONS = [
    'M5 5h8v9H5zM3 11V3h8',
    'M2 3h12v8H6l-3 3v-3H2zM10 3v8',
    'M3 4h1M6 4h7M3 8h1M6 8h7M3 12h1M6 12h5',
    'M3 8h10M8 2v4L6 4m2 2 2-2M8 14v-4l-2 2m2-2 2 2',
    'M8 2l1.5 4.5L14 8l-4.5 1.5L8 14l-1.5-4.5L2 8l4.5-1.5z',
    'M2 3h8v6H5l-2 2V9H2zM10 6h4v6h-1v2l-2-2H7v-1',
    'M5 3h6v2H5zM4 4H3v10h10V4h-1',
    'M4 4l8 8M12 4l-8 8M3.5 12.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM12.5 12.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z',
    'M3 3h10v10H3zM6 8h4M8 6v4',
    'M4 5h8M6 5V3.5h4V5M5 5l.7 8.5h4.6L11 5',
    'M4 4l8 8M12 4l-8 8',
    'M3 4.5h4l1.5 1.5H13v6.5H3z',
  ];

  // [0:copy, 1:copied, 2:btwPlain, 3:btwSel, 4:planSel, 5:compact, 6:learn, 7:grill, 8:draftBusy, 9:noConv, 10:noComposer, 11:hintSuffix, 12:paste, 13:cut, 14:selectAll, 15:clearComposer, 16:copyPath, 17:closeTab, 18:closeOthers, 19:emptyClip]
  const I18N = {
    'zh-CN': '复制|已复制|打开侧边会话|侧边追问选区|基于选区规划|压缩上下文|沉淀经验规则|对齐访谈|主框有草稿，请先发送或清空|请先打开会话|未找到主框|右键：原生菜单|粘贴|剪切|全选|清空输入框|复制文件路径|关闭标签页|关闭其他标签页|剪贴板为空',
    'zh-TW': '複製|已複製|開啟側邊會話|側邊追問選區|依選區規劃|壓縮上下文|沉澱經驗規則|對齊訪談|主框有草稿，請先送出或清空|請先開啟會話|找不到主框|右鍵：原生選單|貼上|剪下|全選|清空輸入框|複製檔案路徑|關閉分頁|關閉其他分頁|剪貼簿為空',
    en: 'Copy|Copied|Open side chat|Ask /btw on selection|Plan selection|Compact context|Capture learnings|Grill-me alignment|Draft in composer; send or clear first|Open a conversation first|Composer not found|Right-click: native|Paste|Cut|Select all|Clear composer|Copy file path|Close tab|Close other tabs|Clipboard is empty',
    ja: 'コピー|コピー済|サイド会話を開く|選択をサイド質問|選択から計画|コンテキスト圧縮|学び・ルール保存|対話アライメント|下書きあり。先に送信か消去を|先に会話を開いてください|入力欄が見つかりません|右クリック：標準|貼り付け|切り取り|すべて選択|入力欄をクリア|ファイルパスをコピー|タブを閉じる|他のタブを閉じる|クリップボードが空です',
    ko: '복사|복사됨|사이드 채팅 열기|선택 영역 /btw 질문|선택 영역 계획|컨텍스트 압축|학습 규칙 저장|인터뷰 정렬|입력창에 초안이 있습니다. 먼저 전송하거나 비우세요|먼저 대화를 여세요|입력창을 찾을 수 없습니다|우클릭: 기본 메뉴|붙여넣기|잘라내기|모두 선택|입력창 비우기|파일 경로 복사|탭 닫기|다른 탭 닫기|클립보드가 비어 있습니다',
    es: 'Copiar|Copiado|Abrir chat lateral|Preguntar /btw sobre selección|Planificar selección|Compactar contexto|Guardar aprendizajes|Alineación grill-me|Hay un borrador; envía o limpia primero|Abre una conversación primero|No se encontró el editor|Clic derecho: menú nativo|Pegar|Cortar|Seleccionar todo|Vaciar editor|Copiar ruta|Cerrar pestaña|Cerrar otras pestañas|Portapapeles vacío',
    fr: 'Copier|Copié|Ouvrir le chat latéral|Demander /btw sur la sélection|Planifier la sélection|Compacter le contexte|Enregistrer les acquis|Alignement grill-me|Brouillon en cours ; envoyez ou effacez d’abord|Ouvrez d’abord une conversation|Zone de saisie introuvable|Clic droit : menu natif|Coller|Couper|Tout sélectionner|Vider la saisie|Copier le chemin|Fermer l’onglet|Fermer les autres|Presse-papiers vide',
    de: 'Kopieren|Kopiert|Seitenchat öffnen|/btw zur Auswahl fragen|Auswahl planen|Kontext komprimieren|Erkenntnisse speichern|Grill-me-Abgleich|Entwurf vorhanden; zuerst senden oder leeren|Bitte zuerst ein Gespräch öffnen|Eingabefeld nicht gefunden|Rechtsklick: Nativ|Einfügen|Ausschneiden|Alles auswählen|Eingabe leeren|Dateipfad kopieren|Tab schließen|Andere Tabs schließen|Zwischenablage leer',
    tr: 'Kopyala|Kopyalandı|Yan sohbeti aç|Seçim için /btw sor|Seçimi planla|Bağlamı sıkıştır|Öğrenimleri kaydet|Grill-me hizalaması|Taslak var; önce gönderin veya temizleyin|Önce bir sohbet açın|Giriş kutusu bulunamadı|Sağ tık: yerel|Yapıştır|Kes|Tümünü seç|Girişi temizle|Dosya yolunu kopyala|Sekmeyi kapat|Diğer sekmeleri kapat|Pano boş',
  };
  for (const k in I18N) I18N[k] = I18N[k].split('|');

  const CTX_CSS = [
    '.ag-cs-ctx-menu{position:fixed;z-index:9995;min-width:214px;max-width:292px;padding:5px;border-radius:11px;pointer-events:auto;background:var(--ag-cs-menu-bg,rgba(16,18,24,.96));color:var(--foreground,#eef1f7);border:1px solid var(--ag-cs-border-1,rgba(218,228,255,.11));box-shadow:0 18px 44px -12px rgba(0,0,0,.66);font-size:12.5px;line-height:1.35;user-select:none}',
    'html[data-prism-theme="light"] .ag-cs-ctx-menu,html[data-ag-cs-theme="light"] .ag-cs-ctx-menu{background:rgba(255,255,255,.97);color:#0f172a;border-color:rgba(15,23,42,.12);box-shadow:0 16px 38px -12px rgba(15,23,42,.22)}',
    '.ag-cs-ctx-rail{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:4px;padding:2px}',
    '.ag-cs-ctx-rail-btn{display:flex;align-items:center;justify-content:center;gap:5px;min-width:0;padding:5px 7px;border:0;border-radius:7px;background:rgba(255,255,255,.04);color:inherit;font:inherit;font-size:11.5px;cursor:pointer}',
    'html[data-prism-theme="light"] .ag-cs-ctx-rail-btn,html[data-ag-cs-theme="light"] .ag-cs-ctx-rail-btn{background:rgba(15,23,42,.045)}',
    '.ag-cs-ctx-rail-btn:hover{background:rgba(102,157,246,.16)}',
    '.ag-cs-ctx-rail-lbl{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.ag-cs-ctx-item{display:flex;align-items:center;gap:8px;width:100%;padding:6px 9px;border:0;border-radius:7px;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}',
    '.ag-cs-ctx-item:is(:hover,[data-active="1"]):not(:disabled){background:rgba(102,157,246,.15)}',
    '.ag-cs-ctx-item:disabled{opacity:.42;cursor:default}',
    '.ag-cs-ctx-item > span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.ag-cs-ctx-item > kbd{font-size:10.5px;opacity:.62;font-family:ui-monospace,Consolas,monospace}',
    '.ag-cs-ctx-menu [role="separator"]{height:1px;margin:4px 3px;background:rgba(148,163,184,.16)}',
    '.ag-cs-ctx-menu [data-ctx-quote="1"]{margin:2px 6px 5px;font-size:11px;opacity:.7;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.ag-cs-ctx-menu footer{margin:4px 7px 2px;font-size:10.5px;opacity:.52}',
    '.ag-cs-ctx-toast{position:fixed;right:18px;bottom:22px;z-index:9998;padding:7px 12px;border-radius:8px;pointer-events:none;background:rgba(16,18,24,.94);color:#eef1f7;border:1px solid rgba(218,228,255,.12);font-size:12px;box-shadow:0 10px 26px rgba(0,0,0,.45)}',
  ].join('\n');

  const safe = (f) => { try { return f(); } catch {} };
  const stop = (e) => { e?.preventDefault?.(); e?.stopPropagation?.(); };
  const isFld = (e) => /^(INPUT|TEXTAREA)$/i.test(e?.tagName || '');
  const str = (v) => (typeof v === 'string' ? v.trim() : '');
  const rLang = (r) => {
    const s = String(r || '').trim().toLowerCase().replace(/_/g, '-');
    if (!s || s === 'auto') return 'en';
    if (s === 'yue' || s.startsWith('yue-') || s === 'zh-yue' || s.includes('cantonese')) return 'zh-CN';
    if (/^zh-(tw|hant|hk|mo)/.test(s) || s === 'tw' || s === 'hant') return 'zh-TW';
    if (/^zh/.test(s)) return 'zh-CN';
    if (/^(ja|jp)/.test(s) || s === 'japanese') return 'ja';
    if (/^(ko|kr)/.test(s) || s === 'korean') return 'ko';
    if (/^es/.test(s) || s === 'spanish') return 'es';
    if (/^fr/.test(s) || s === 'french') return 'fr';
    if (/^de/.test(s) || s === 'german') return 'de';
    if (/^tr/.test(s) || s === 'turkish' || s === 'türkçe' || s === 'turkce') return 'tr';
    return 'en';
  };
  const sa = (el, o) => { if (el?.setAttribute) for (const k in o) el.setAttribute(k, o[k]); return el; };
  const noTr = (el) => {
    if (el?.setAttribute) for (const s of NO_TR_S.split(',')) { const p = s.split('='); el.setAttribute(p[0], p[1]); }
    return el;
  };
  const clip = (r, m = 8000, q) => {
    let t = String(r ?? '').replace(/\r\n?/g, '\n').trim();
    if (q) t = t.replace(/\n{3,}/g, '\n\n');
    return t.length > m ? t.slice(0, q ? m - 3 : m) + (q ? '...' : '') : t;
  };
  const toEl = (n) => (n?.nodeType === 1 || typeof n?.tagName === 'string' ? n : n?.parentElement || null);
  const inSideNode = (el) => Boolean(el && !el.closest?.(FLOATING_MAIN) && el.closest?.(SIDE));
  const inSideQuestionTab = (el) => Boolean(el && !el.closest?.(FLOATING_MAIN) && el.closest?.(SIDE_QUESTION_SCOPE));

  // #49 (9cfd0b2): Decode percent-encoded Windows drive colons (file:///c%3A/...) & strip anchors/queries safely
  function decodeLocalFileUri(rawUri, opts = {}) {
    const input = str(rawUri);
    if (!input || /^(?:\\\\|\/\/)/.test(input) || /(?:^|\/)static\/artifacts\//i.test(input) || /[?&]csrf=/i.test(input)) return '';
    const stripAnchor = (s) => s.replace(/#(?:L?\d+(?::C?\d+)?(?:-L?\d+(?::C?\d+)?)?)$/i, '');
    const platform = opts.platform || 'win32';
    if (/^file:\/\//i.test(input)) {
      const noAnchor = stripAnchor(input);
      const qIdx = noAnchor.indexOf('?');
      const noQuery = qIdx >= 0 ? noAnchor.slice(0, qIdx) : noAnchor;
      let u;
      try { u = new URL(noQuery.replace(/#/g, '%23')); } catch { return ''; }
      if (u.protocol !== 'file:') return '';
      const host = str(u.hostname).toLowerCase();
      if (host && host !== 'localhost' && host !== '127.0.0.1' && host !== '[::1]' && host !== '::1') return '';
      let p = u.pathname || '';
      if (/^\/[a-zA-Z]%3[aA](?:\/|$)/.test(p)) {
        p = p.replace(/^\/([a-zA-Z])%3[aA](\/|$)/, '/$1:$2');
      }
      try { p = decodeURIComponent(p); } catch { return ''; }
      if (/[\x00-\x1f\x7f]/.test(p)) return '';
      if (/^\/[a-zA-Z]:(?:\/|$)/.test(p)) {
        return p.slice(1).replace(/\//g, '\\').replace(/^([a-z]):/, (_, d) => d.toUpperCase() + ':');
      }
      return platform === 'win32' ? p.replace(/\//g, '\\') : p;
    }
    if (/^\/[a-zA-Z]%3[aA](?:\/|$)/.test(input) || /^\/[a-zA-Z]:(?:\/|$)/.test(input)) {
      let p = stripAnchor(input).replace(/^\/([a-zA-Z])%3[aA](\/|$)/, '/$1:$2');
      try { p = decodeURIComponent(p); } catch {}
      if (/[\x00-\x1f\x7f]/.test(p)) return '';
      return p.slice(1).replace(/\//g, '\\').replace(/^([a-z]):/, (_, d) => d.toUpperCase() + ':');
    }
    if (/^[a-zA-Z]:[\\/]/.test(input)) {
      const clean = stripAnchor(input).replace(/\//g, '\\');
      return /[\x00-\x1f\x7f]/.test(clean) ? '' : clean.replace(/^([a-z]):/, (_, d) => d.toUpperCase() + ':');
    }
    if (input.startsWith('/') && !input.startsWith('//')) {
      const clean = stripAnchor(input);
      return /[\x00-\x1f\x7f]/.test(clean) ? '' : clean;
    }
    return '';
  }

  function readFileRef(el) {
    if (!el || typeof el.getAttribute !== 'function') return '';
    for (const a of ['data-omni-file', 'data-omni-path', 'data-ag-diff-uri', 'data-uri', 'data-file-path', 'data-path', 'data-href', 'href', 'title']) {
      const v = str(el.getAttribute(a));
      if (!v) continue;
      const decoded = decodeLocalFileUri(v);
      if (decoded) return decoded;
      if (a === 'data-omni-file' || a === 'data-omni-path') return v;
    }
    return '';
  }

  function isYieldNode(node, doc) {
    if (!node || typeof node.closest !== 'function') return false;
    const tag = String(node.tagName || '').toLowerCase();
    if (tag === 'iframe' || tag === 'webview' || tag === 'object' || tag === 'embed') return true;
    if (node.matches?.(YIELD_TARGET_SEL) || node.closest(YIELD_TARGET_SEL)) return true;
    for (let cur = node; cur; cur = cur.parentElement || cur.parentNode) {
      if (typeof cur.getAttribute === 'function' && str(cur.getAttribute('data-testid')).startsWith('prism-prompt-enhancer-')) return true;
    }
    if (doc && node.ownerDocument && node.ownerDocument !== doc) return true;
    const bodyHole = doc?.body?.getAttribute?.('data-has-browser-hole') === 'true';
    if (bodyHole && node.closest('[data-side-panel-body],[data-side-panel-focus-scope="true"]') && !node.closest(AUX_STRIP)) return true;
    return false;
  }

  function isYieldTarget(target, doc, composedPath) {
    if (isYieldNode(target, doc)) return true;
    if (Array.isArray(composedPath)) {
      for (let i = 0; i < composedPath.length; i++) {
        const n = composedPath[i];
        if (n && n !== target && (n.nodeType === 1 || typeof n.tagName === 'string') && isYieldNode(n, doc)) return true;
      }
    }
    return false;
  }

  function findLexCmd(lex, name) {
    if (!lex || !lex._commands || typeof lex._commands.keys !== 'function') return null;
    for (const k of lex._commands.keys()) { if (k && k.type === name) return k; }
    return null;
  }

  function setFieldVal(win, ed, nv, pos) {
    const pr = ed.tagName === 'TEXTAREA' ? win?.HTMLTextAreaElement?.prototype : win?.HTMLInputElement?.prototype;
    const desc = pr ? Object.getOwnPropertyDescriptor(pr, 'value') : null;
    if (desc && typeof desc.set === 'function') desc.set.call(ed, nv); else ed.value = nv;
    safe(() => { if (typeof ed.setSelectionRange === 'function' && typeof pos === 'number') ed.setSelectionRange(pos, pos); });
    const Ev = win?.InputEvent || win?.Event || (typeof Event === 'function' ? Event : null);
    if (Ev && typeof ed.dispatchEvent === 'function') ed.dispatchEvent(new Ev('input', { bubbles: true, data: nv }));
  }

  function dispatchLexPaste(win, ed, fillFn) {
    const DT = win?.DataTransfer || (typeof DataTransfer === 'function' ? DataTransfer : null);
    const CEv = win?.ClipboardEvent || (typeof ClipboardEvent === 'function' ? ClipboardEvent : null);
    if (!DT || !CEv || !ed?.dispatchEvent) return false;
    const dt = new DT();
    fillFn(dt);
    const ev = new CEv('paste', { bubbles: true, cancelable: true, clipboardData: dt });
    if (!ev.clipboardData) safe(() => Object.defineProperty(ev, 'clipboardData', { value: dt, configurable: true }));
    ed.dispatchEvent(ev);
    return Boolean(ev.defaultPrevented || ed.getAttribute?.('data-lexical-editor') === 'true');
  }

  function pastePlainIntoComposer(editor, text, env = {}, savedRange = null) {
    if (!editor) return false;
    const doc = env.doc || editor.ownerDocument || G.document || null;
    const win = env.win || doc?.defaultView || G;
    const s = String(text ?? '');
    safe(() => editor.focus?.({ preventScroll: true }));
    if (isFld(editor)) {
      const a = typeof editor.selectionStart === 'number' ? editor.selectionStart : String(editor.value || '').length;
      const b = typeof editor.selectionEnd === 'number' ? editor.selectionEnd : a;
      if (typeof editor.setRangeText === 'function') {
        editor.setRangeText(s, a, b, 'end');
        const Ev = win?.InputEvent || win?.Event || (typeof Event === 'function' ? Event : null);
        if (Ev && typeof editor.dispatchEvent === 'function') editor.dispatchEvent(new Ev('input', { bubbles: true, data: s }));
      } else {
        const cur = String(editor.value || '');
        setFieldVal(win, editor, cur.slice(0, a) + s + cur.slice(b), a + s.length);
      }
      return true;
    }
    const sel = doc?.getSelection?.() || win?.getSelection?.();
    if (savedRange && sel?.removeAllRanges && sel?.addRange) {
      safe(() => { if (!editor.contains || editor.contains(savedRange.startContainer)) { sel.removeAllRanges(); sel.addRange(savedRange); } });
    }
    const lex = editor.__lexicalEditor;
    const insCmd = findLexCmd(lex, 'CONTROLLED_TEXT_INSERTION_COMMAND');
    if (lex && typeof lex.dispatchCommand === 'function' && insCmd && lex.dispatchCommand(insCmd, s)) return true;
    if (dispatchLexPaste(win, editor, (dt) => dt.setData?.('text/plain', s))) return true;
    if (safe(() => doc?.execCommand?.('insertText', false, s)) === true) return true;
    editor.textContent = String(editor.textContent || '') + s;
    const Ev = win?.InputEvent || win?.Event || (typeof Event === 'function' ? Event : null);
    if (Ev && typeof editor.dispatchEvent === 'function') editor.dispatchEvent(new Ev('input', { bubbles: true, data: s }));
    return true;
  }

  function clearComposerEditor(editor, env = {}) {
    if (!editor) return false;
    const doc = env.doc || editor.ownerDocument || G.document || null;
    const win = env.win || doc?.defaultView || G;
    safe(() => editor.focus?.({ preventScroll: true }));
    if (isFld(editor)) {
      setFieldVal(win, editor, '', 0);
      return true;
    }
    const lex = editor.__lexicalEditor;
    const selCmd = findLexCmd(lex, 'SELECT_ALL_COMMAND');
    const insCmd = findLexCmd(lex, 'CONTROLLED_TEXT_INSERTION_COMMAND');
    if (lex && typeof lex.dispatchCommand === 'function' && selCmd && insCmd && lex.dispatchCommand(selCmd, null) && lex.dispatchCommand(insCmd, '')) {
      return true;
    }
    if (safe(() => {
      if (typeof doc?.execCommand === 'function') {
        if (doc.createRange && win?.getSelection) {
          const r = doc.createRange(); r.selectNodeContents?.(editor);
          const sel = win.getSelection(); sel?.removeAllRanges?.(); sel?.addRange?.(r);
        }
        return doc.execCommand('delete');
      }
      return false;
    })) return true;
    editor.textContent = '';
    const Ev = win?.InputEvent || win?.Event || (typeof Event === 'function' ? Event : null);
    if (Ev && typeof editor.dispatchEvent === 'function') editor.dispatchEvent(new Ev('input', { bubbles: true, data: '' }));
    return true;
  }

  function detectContextZone(target, selection, env = {}) {
    const doc = env.doc || target?.ownerDocument || G.document || null;
    const win = env.win || doc?.defaultView || G;
    if (!target || typeof target.closest !== 'function' || isYieldTarget(target, doc, env.composedPath)) return null;
    if (target.closest(SIDEBAR_BOX)) return null;

    let selectedText = '';
    if (typeof selection === 'string') selectedText = clip(selection);
    else if (selection && typeof selection.toString === 'function' && selection.isCollapsed !== true) selectedText = clip(selection.toString());
    if (!selectedText && isFld(target) && typeof target.selectionStart === 'number') {
      selectedText = clip(String(target.value || '').slice(target.selectionStart, target.selectionEnd || 0));
    }

    const ce = target.closest(COMP_CE) || (target.matches?.(COMP_BOX) ? target.querySelector?.('[contenteditable], textarea') : null);
    if (ce) {
      const rawVal = isFld(ce) ? (ce.value ?? '') : (ce.textContent ?? '');
      const hasText = Boolean(String(rawVal).replace(/\u200B/g, '').trim());
      return {
        zone: 'composer',
        kind: 'composer',
        target,
        editor: ce,
        selectedText,
        hasSelection: Boolean(selectedText),
        hasText,
        savedRange: env.savedRange || null,
      };
    }

    const strip = target.closest(AUX_STRIP);
    if (strip) {
      const tab = target.closest(AUX_TAB);
      if (!tab) return null;
      return {
        zone: 'aux',
        kind: 'aux-tab',
        target,
        stripEl: strip,
        tabEl: tab,
        filePath: readFileRef(tab),
        selectedText,
      };
    }

    if (target.isContentEditable === true || target.closest(EDIT)) return null;
    const fileEl = target.closest(FILE_SEL);
    const fileUri = fileEl ? readFileRef(fileEl) : '';
    const inSq = inSideQuestionTab(target);
    const inConv = Boolean(target.closest(CONV) || inSq);
    if (!inConv) return null;
    if (!fileUri && target.closest(EXCL_INLINE)) return null;
    if (target.closest('.ag-cs-inline-diff-box') && !selectedText) return null;

    return {
      zone: 'conversation',
      kind: fileUri ? 'file-chip' : (selectedText ? 'selection' : 'plain'),
      target,
      fileUri,
      selectedText,
      allowBtw: !inSq,
    };
  }

  function createContextMenuController(env = {}) {
    const doc = env.doc || G.document || null;
    const win = env.win || G.window || null;
    const nav = env.nav || win?.navigator || G.navigator || null;
    const W = win || G;
    const de = doc?.documentElement;
    const qs = (s, r = doc) => r?.querySelector?.(s) || null;
    const qa = (s, r = doc) => r?.querySelectorAll?.(s) || [];
    const getSel = () => win?.getSelection?.() || doc?.getSelection?.();
    const stepMs = env.stepDelayMs >= 0 ? +env.stepDelayMs : 40;
    const toastMs = env.toastDurationMs >= 100 ? +env.toastDurationMs : 2600;
    const setT = env.setTimeout || ((f, m) => W.setTimeout(f, m));
    const clrT = env.clearTimeout || ((i) => W.clearTimeout(i));
    const reqRaf = env.requestAnimationFrame || (win?.requestAnimationFrame && ((f) => win.requestAnimationFrame(f)));
    const cxlRaf = env.cancelAnimationFrame || (win?.cancelAnimationFrame && ((i) => win.cancelAnimationFrame(i)));

    let enabled = env.enabled !== false;
    let destroyed = false;
    let bound = false;
    let openBound = false;
    let slashBusy = false;
    let styleEl = null;
    const autoLang = (fb = 'en') => {
      const attr = de?.getAttribute?.('data-ag-cs-lang');
      return rLang((attr && attr !== 'auto' ? attr : '') || de?.lang || nav?.language || fb);
    };
    let lang = env.lang && env.lang !== 'auto' ? rLang(env.lang) : autoLang('en');
    let motionLevel = String(env.motionLevel || de?.getAttribute?.('data-ag-cs-motion') || 'ultra');
    let menuEl = null;
    let toastEl = null;
    let toastTid = null;
    let curSel = '';
    let activeZone = 'conversation';
    let items = [];
    let activeIdx = -1;
    let lastPos = null;
    let rawPos = null;
    const clean = new Set();

    const P = () => I18N[lang] || I18N.en;
    const fail = (reason, ex) => ({ ok: false, reason, ...ex });
    const inSide = (el) => inSideNode(el);
    const defer = (fn, ms) => {
      let c;
      const isRaf = ms < 0 && reqRaf;
      const run = () => { clean.delete(c); if (!destroyed) fn(); };
      const id = isRaf ? reqRaf(run) : setT(run, ms < 0 ? Math.min(16, stepMs) : ms);
      clean.add(c = () => (isRaf ? cxlRaf?.(id) : clrT(id)));
      return c;
    };
    const waitStep = () => new Promise((r) => {
      let c;
      const id = setT(() => { clean.delete(c); r(); }, stepMs);
      clean.add(c = () => { clrT(id); r(); });
    });

    const mk = (t, txt) => { const n = doc.createElement(t); if (txt != null) n.textContent = txt; return n; };
    const ensureStyle = () => {
      if (!doc?.createElement) return null;
      let st = doc.getElementById?.(STYLE_ID);
      if (!st) {
        st = noTr(mk('style', CTX_CSS));
        st.id = STYLE_ID;
        (doc.head || de || doc.body)?.appendChild?.(st);
      }
      styleEl = st;
      return st;
    };
    const getPortal = () => {
      const b = doc?.body;
      if (!b) return null;
      let p = doc.getElementById?.(PO_ID) || qs('#' + PO_ID, b);
      if (!p && doc.createElement) {
        p = sa(noTr(mk('div')), { id: PO_ID });
        if (p.style) p.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9990;contain:layout style';
        b.appendChild(p);
      }
      return p || b;
    };

    const clearToast = () => {
      if (toastTid) { safe(toastTid); clean.delete(toastTid); toastTid = null; }
      safe(() => toastEl?.remove());
      toastEl = null;
    };

    const showToast = (msg, tone = 'info') => {
      const host = getPortal();
      if (destroyed || !host || !msg) return;
      clearToast();
      const el = sa(noTr(mk('div', String(msg))), { class: 'ag-cs-ctx-toast', role: 'status', 'aria-live': 'polite', 'data-tone': tone });
      host.appendChild(el);
      toastEl = el;
      toastTid = defer(() => { toastTid = null; if (toastEl === el) { safe(() => el.remove()); toastEl = null; } }, toastMs);
    };

    const findStore = () => safe(() => {
      if (!doc) return null;
      const pick = (f) => [f?.memoizedProps?.value?.store, f?.pendingProps?.value?.store, f?.memoizedProps?.store].find((s) => s?.dispatch && s?.getState);
      const seen = new WeakSet();
      const q = [];
      const add = (x) => { if (x && typeof x === 'object' && !seen.has(x)) { seen.add(x); q.push(x); } };
      for (const r of [qs('[data-testid="conversation-view"]'), doc.getElementById?.('root'), doc.body?.firstElementChild, doc.body]) {
        if (!r) continue;
        for (const k of Object.keys(r)) {
          if (!k.startsWith('__reactFiber$') && !k.startsWith('__reactContainer$')) continue;
          const v = r[k];
          for (const s0 of [v?.current, v?.stateNode?.current, v]) {
            if (!s0 || typeof s0 !== 'object') continue;
            for (let c = s0, d = 0; c && d < 512 && !seen.has(c); c = c.return, d++) {
              seen.add(c);
              const st = pick(c);
              if (st) return st;
              if (c === s0) { add(c.child); add(c.sibling); }
            }
          }
        }
      }
      for (let i = 0; i < q.length && i < 6000; i++) {
        const f = q[i];
        const st = pick(f);
        if (st) return st;
        add(f.child);
        add(f.sibling);
      }
      return null;
    }) || null;

    const getCascadeId = (targetEl = null) => {
      const a = targetEl?.closest?.('[data-cascade-id]') || qs('[data-testid="conversation-view"] [data-cascade-id],[data-testid="conversation-view"][data-cascade-id]');
      const ac = str(a?.getAttribute?.('data-cascade-id') || a?.dataset?.cascadeId);
      if (ac) return ac;
      const m = String((env.loc || win?.location || G.location)?.pathname || '').match(/\/c\/([^/?#]+)/);
      if (m?.[1]) return safe(() => decodeURIComponent(m[1])) || m[1];
      const row = qs('[data-testid="conversation-row-sidebar"][data-selected="true"]');
      return str(row?.getAttribute?.('data-cascade-id') || row?.dataset?.cascadeId);
    };

    const edTxt = (ed) => String(isFld(ed) ? (ed.value ?? '') : (ed.textContent ?? '')).replace(/\u200B/g, '').trim();

    const findEmptyComposer = (ex) => {
      const ed = [
        qs(FLOATING_MAIN + ' ' + CE + ',' + FLOATING_MAIN + ' textarea'),
        qs(BOX + ' ' + CE + ',' + BOX + ' textarea'),
        qs(CE, doc?.getElementById?.('antigravity.agentSidePanelInputBox')),
        safe(() => qs('#antigravity\\.agentSidePanelInputBox ' + CE)),
      ].find((el) => el && !inSide(el));
      if (!ed) { showToast(P()[10], 'warn'); return { err: fail('no-composer', ex) }; }
      if (edTxt(ed)) { showToast(P()[8], 'warn'); return { err: fail('draft-not-empty', ex) }; }
      return { ed };
    };

    const fireEvt = (ed, ctor, type, init) => {
      if (!ed?.dispatchEvent) return;
      const C = win?.[ctor] || G[ctor];
      let ev = C && safe(() => new C(type, init));
      if (!ev) {
        const E = win?.Event || G.Event;
        ev = (E && safe(() => new E(type, init))) || { type };
        for (const k in init) if (!(k in ev)) safe(() => (ev[k] = init[k]));
      }
      safe(() => ed.dispatchEvent(ev));
    };

    const insertText = (ed, text) => {
      if (!ed || !text) return;
      pastePlainIntoComposer(ed, text, { doc, win });
    };

    const triggerBtw = (selectedText = '', targetEl = null) => {
      if (destroyed) return fail('destroyed');
      if (targetEl && inSideQuestionTab(targetEl)) return fail('inside-side-question');
      const text = clip(selectedText);
      const store = findStore();
      // 2.41.1+ guard: NEVER match model-selector-trigger whose tooltip/aria-label says "Applies to /btw..."
      const tryBtn = () => {
        const b = text && qs(BTW_NATIVE_BTN);
        if (!b || b.getAttribute?.('data-testid') === 'model-selector-trigger' || b.closest?.('[data-testid="model-selector-trigger"]')) return null;
        return b.click && safe(() => (b.click(), 1)) ? { ok: true, mode: 'native-button', quoted: true } : null;
      };
      if (store) {
        const cascadeId = getCascadeId(targetEl);
        if (!cascadeId) return tryBtn() || (showToast(P()[9], 'warn'), fail('no-cascade-id', { mode: 'no-conversation' }));
        const ps = { kind: 'cascadeId', cascadeId };
        const pl = { panelScope: ps, content: { type: 'sideQuestionView', sideQuestionView: {} }, tabId: 'side_question__draft' };
        const hasGet = typeof store.getState === 'function';
        const s0 = hasGet ? safe(() => store.getState()) : null;
        let dispatched = 0;
        for (const [type, payload] of [
          ['sidePanelV2/setContent', pl],
          ['sidePanel/setContent', pl],
          ['sidePanel/setSidePanelOpen', { panelScope: ps, isOpen: true }],
          ...(text ? [['sideQuestion/enqueueDraftSideQuestionQuote', { parentCascadeId: cascadeId, text }]] : []),
        ]) if (safe(() => (store.dispatch({ type, payload }), 1))) dispatched++;
        if (dispatched > 0 && (!hasGet || safe(() => store.getState()) !== s0 || qs(SIDE))) {
          const foc = () => { const el = qs(SIDE_IN); return !!(el?.focus && (safe(() => el.focus()), 1)); };
          defer(() => { if (!foc()) defer(foc, -1); }, -1);
          return { ok: true, mode: 'redux', cascadeId, quoted: !!text };
        }
      }
      const nb = tryBtn();
      if (nb) return nb;
      const { ed, err } = findEmptyComposer({ mode: 'fallback-composer' });
      if (err) return err;
      insertText(ed, text ? '/btw ' + clip(text, 1200, 1) : '/btw ');
      return { ok: true, mode: 'fallback-composer', quoted: !!text };
    };

    const triggerSlashCommand = async (cmd, selectedText = '') => {
      if (destroyed) return fail('destroyed');
      const raw = String(cmd || '').trim().toLowerCase();
      const norm = raw.startsWith('/') ? raw : '/' + raw;
      if (norm === '/btw') return triggerBtw(selectedText);
      const cx = { command: norm };
      if (!CMDS.has(norm)) return fail('unsupported-command', cx);
      if (slashBusy) return fail('busy', cx);
      slashBusy = true;
      try {
        const { ed, err } = findEmptyComposer(cx);
        if (err) return err;
        const startCid = getCascadeId();
        const guard = () => (destroyed ? fail('destroyed', cx) : ed.isConnected === false || (startCid && getCascadeId() !== startCid) ? fail('session-changed', cx) : null);

        const quote = norm === '/compact' ? '' : clip(selectedText, 1200, 1);
        insertText(ed, norm);

        const bare = norm.slice(1);
        const re = new RegExp('(?:^|\\s)/?' + bare.replace('-', '\\-') + '(?:\\s|$)', 'i');
        let opt = null, pickEl = null;
        for (let t = 0; t < 10 && !opt; t++) {
          await waitStep();
          const ab = guard();
          if (ab) return ab;
          for (const o of qa(SLASH)) {
            if (o.getAttribute?.('aria-disabled') === 'true' || qs('[data-testid="menu-category-row"],[aria-disabled="true"]', o)) continue;
            const le = qs('[data-testid="menu-option-label"]', o);
            if (le) {
              const lv = String(le.textContent || '').trim().toLowerCase();
              if (lv === bare || lv === norm) { opt = o; pickEl = le; break; }
              continue;
            }
            const lbl = String(o.textContent || o.getAttribute?.('data-value') || '').trim();
            if (re.test(lbl)) { opt = o; break; }
            if (!opt && lbl.toLowerCase().includes(norm)) opt = o;
          }
        }
        pickEl = pickEl || opt;
        const pickedFromMenu = !!pickEl?.click;
        if (pickedFromMenu) safe(() => pickEl.click());
        else {
          const cur = edTxt(ed).toLowerCase();
          if (cur.startsWith(norm) && cur.slice(norm.length).trimStart().startsWith(norm)) return fail('duplicate-command', cx);
        }

        if (quote) {
          if (pickedFromMenu) {
            await waitStep();
            const ab = guard();
            if (ab) return ab;
          }
          insertText(ed, '\n' + quote);
        }

        await waitStep();
        const ab = guard();
        if (ab) return ab;

        let sendBtn = null;
        for (const sc of [ed.closest?.(BOX), doc]) {
          for (const b of qa(SEND, sc)) {
            if (!inSide(b) && !b.disabled && b.getAttribute?.('aria-disabled') !== 'true' && !b.hasAttribute?.('disabled')) { sendBtn = b; break; }
          }
          if (sendBtn) break;
        }
        let submitMethod = 'enter-key';
        if (sendBtn?.click) { safe(() => sendBtn.click()); submitMethod = 'click-send-button'; }
        else fireEvt(ed, 'KeyboardEvent', 'keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true });
        return { ok: true, command: norm, pickedFromMenu, hasQuote: !!quote, submitMethod };
      } finally {
        slashBusy = false;
      }
    };

    const copySelection = async (text) => {
      if (!text) return false;
      const fin = (ok) => (ok && showToast(P()[1], 'ok'), ok);
      if (env.copyText) return fin((await env.copyText(text)) !== false);
      if (nav?.clipboard?.writeText) { try { await nav.clipboard.writeText(text); return fin(true); } catch {} }
      const host = getPortal();
      if (host && doc.execCommand) {
        const ta = sa(mk('textarea'), { readonly: 'true' });
        ta.value = text;
        ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
        host.appendChild(ta);
        try { ta.select?.(); return fin(!!doc.execCommand('copy')); } catch { return false; } finally { safe(() => ta.remove()); }
      }
      return false;
    };

    const pasteIntoEditor = async (ed, savedRange) => {
      if (!ed) return false;
      const cb = nav?.clipboard;
      if (typeof cb?.read === 'function') {
        try {
          const cItems = await cb.read();
          for (const item of cItems || []) {
            const imgTp = (item?.types || []).find((tp) => String(tp).startsWith('image/'));
            if (imgTp && typeof item.getType === 'function') {
              const blob = await item.getType(imgTp);
              if (blob) {
                const ext = (imgTp.split('/')[1] || 'png').replace(/[^a-z0-9]/gi, '') || 'png';
                const FileCtor = win?.File || (typeof File === 'function' ? File : null);
                const file = FileCtor ? new FileCtor([blob], 'paste.' + ext, { type: imgTp }) : blob;
                if (dispatchLexPaste(win, ed, (dt) => dt.items?.add?.(file))) return true;
              }
            }
          }
          for (const item of cItems || []) {
            if (item?.types?.includes?.('text/plain') && typeof item.getType === 'function') {
              const tb = await item.getType('text/plain');
              const s = typeof tb?.text === 'function' ? await tb.text() : '';
              if (s) return pastePlainIntoComposer(ed, s, { doc, win }, savedRange);
            }
          }
        } catch {}
      }
      let txt = '';
      try { txt = String((await cb?.readText?.()) || ''); } catch {}
      if (txt) return pastePlainIntoComposer(ed, txt, { doc, win }, savedRange);
      showToast(P()[19], 'warn');
      return false;
    };

    const closeTabButtonOf = (tabEl) => tabEl?.querySelector?.('button,[role="button"],[aria-label*="close" i],[aria-label*="关闭"],[data-testid*="close"]') || null;

    const setActive = (idx) => {
      if (!items.length) { activeIdx = -1; return; }
      activeIdx = ((idx % items.length) + items.length) % items.length;
      items.forEach((it, i) => {
        if (i === activeIdx) { it.el.setAttribute('data-active', '1'); safe(() => it.el.focus?.()); }
        else it.el.removeAttribute('data-active');
      });
    };

    const onOtherCtxOpen = (ev) => safe(() => { if (ev?.detail?.source !== 'btw') close(); });
    const emitCtxOpen = () => {
      safe(() => W.__agPrismInlineDiff?.closeMenuIfOpen?.());
      safe(() => {
        if (!win?.dispatchEvent) return;
        const CEv = typeof W.CustomEvent === 'function' ? W.CustomEvent : typeof CustomEvent === 'function' ? CustomEvent : null;
        win.dispatchEvent(CEv ? new CEv('ag-prism:ctx-open', { detail: { source: 'btw' } }) : { type: 'ag-prism:ctx-open', detail: { source: 'btw' } });
      });
    };

    const toggleOpen = (on) => {
      if (openBound === on) return;
      openBound = on;
      const m = on ? 'addEventListener' : 'removeEventListener';
      doc?.[m]?.('mousedown', onOutside, true);
      doc?.[m]?.('keydown', onKey, true);
      doc?.[m]?.('scroll', onScroll, { capture: true, passive: true });
      win?.[m]?.('blur', close);
      win?.[m]?.('resize', close);
      win?.[m]?.('ag-prism:ctx-open', onOtherCtxOpen);
    };

    const close = () => {
      toggleOpen(false);
      safe(() => menuEl?.remove());
      menuEl = null;
      items = [];
      activeIdx = -1;
      curSel = '';
      lastPos = null;
      rawPos = null;
    };

    const openAt = (x, y, opts = {}) => {
      if (destroyed || !doc?.body) return null;
      close();
      ensureStyle();
      emitCtxOpen();
      if (opts.lang) lang = opts.lang === 'auto' ? autoLang('en') : rLang(opts.lang);
      const s = getSel();
      const autoSel = !s || s.isCollapsed === true || toEl(s.anchorNode)?.closest?.(EDIT) ? '' : clip(s.toString?.());
      const ctx = opts.ctx || null;
      const sel = opts.selectedText !== undefined ? clip(opts.selectedText) : (ctx?.selectedText !== undefined ? clip(ctx.selectedText) : autoSel);
      const hasSel = !!sel;
      const p = P();
      curSel = sel;
      rawPos = [x, y];
      activeZone = ctx?.zone || 'conversation';

      const mkS = (t) => (doc.createElementNS ? doc.createElementNS(NS, t) : mk(t));
      const mkIcon = (ii) => {
        const svg = sa(mkS('svg'), { width: '14', height: '14', viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.4', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' });
        svg.appendChild(sa(mkS('path'), { d: ICONS[ii] || ICONS[0] }));
        return svg;
      };

      const el = sa(noTr(mk('div')), {
        class: 'ag-cs-ctx-menu',
        role: 'menu',
        tabindex: '-1',
        'data-ag-prism-ctx-menu': '1',
        'data-ag-cs-ctx-zone': activeZone,
        'data-ag-cs-ctx-mode': hasSel ? 'selection' : 'plain',
        'data-ag-cs-ctx-lang': lang,
      });
      el.addEventListener('mousedown', (e) => e.preventDefault?.());

      const railActions = [];
      const rowActions = [];

      if (activeZone === 'composer' && ctx?.editor) {
        const ed = ctx.editor;
        railActions.push({ id: 'pastePlain', label: p[12], icon: 6, run: () => pasteIntoEditor(ed, ctx.savedRange) });
        if (ctx.hasSelection) {
          railActions.push({ id: 'copy', label: p[0], icon: 0, run: () => copySelection(sel) });
          railActions.push({
            id: 'cutSelection', label: p[13], icon: 7,
            run: async () => { await copySelection(sel); pastePlainIntoComposer(ed, '', { doc, win }, ctx.savedRange); },
          });
        }
        if (ctx.hasText) {
          rowActions.push({
            id: 'selectAll', label: p[14], icon: 8,
            run: () => {
              safe(() => ed.focus?.());
              if (isFld(ed)) safe(() => ed.select?.());
              else if (doc.createRange && win?.getSelection) {
                const r = doc.createRange(); r.selectNodeContents?.(ed);
                const gs = win.getSelection(); gs?.removeAllRanges?.(); gs?.addRange?.(r);
              }
            },
          });
        }
        rowActions.push({ id: 'clearComposer', label: p[15], icon: 9, disabled: !ctx.hasText, run: () => clearComposerEditor(ed, { doc, win }) });
      } else if (activeZone === 'aux' && ctx?.tabEl) {
        if (ctx.filePath) {
          rowActions.push({ id: 'copyFilePath', label: p[16], icon: 11, run: () => copySelection(ctx.filePath) });
        }
        rowActions.push({ id: 'closeTab', label: p[17], icon: 10, run: () => closeTabButtonOf(ctx.tabEl)?.click?.() });
        const allTabs = [...(ctx.stripEl?.querySelectorAll?.(AUX_TAB) || [])];
        if (allTabs.length > 1) {
          rowActions.push({
            id: 'closeOtherTabs', label: p[18], icon: 10,
            run: () => allTabs.forEach((tb) => { if (tb !== ctx.tabEl) closeTabButtonOf(tb)?.click?.(); }),
          });
        }
      } else {
        if (hasSel) {
          const f = sel.replace(/\s+/g, ' ');
          el.appendChild(sa(mk('p', '“' + (f.length > 46 ? f.slice(0, 45) + '…' : f) + '”'), { 'data-ctx-quote': '1' }));
          rowActions.push({ id: 'copy', label: p[0], icon: 0, run: () => copySelection(sel) });
        }
        if (ctx?.fileUri) {
          rowActions.push({ id: 'copyFilePath', label: p[16], icon: 11, run: () => copySelection(ctx.fileUri) });
        }
        if (rowActions.length) rowActions.push(null);
        if (ctx?.allowBtw !== false) {
          rowActions.push({ id: 'btw', label: p[hasSel ? 3 : 2], icon: 1, kbd: '/btw', primary: true, run: () => triggerBtw(sel, ctx?.target) });
        }
        if (hasSel) {
          rowActions.push({ id: 'plan', label: p[4], icon: 2, kbd: '/plan', run: () => triggerSlashCommand('/plan', sel) });
        }
        if (ctx?.allowBtw !== false) {
          rowActions.push(null);
          rowActions.push({ id: 'compact', label: p[5], icon: 3, kbd: '/compact', run: () => triggerSlashCommand('/compact', '') });
          rowActions.push({ id: 'learn', label: p[6], icon: 4, kbd: '/learn', run: () => triggerSlashCommand('/learn', sel) });
          rowActions.push({ id: 'grill-me', label: p[7], icon: 5, kbd: '/grill-me', run: () => triggerSlashCommand('/grill-me', sel) });
        }
      }

      if (railActions.length) {
        const rail = sa(mk('div'), { class: 'ag-cs-ctx-rail', role: 'group', 'data-count': String(railActions.length) });
        for (const q of railActions) {
          const qb = sa(mk('button'), { class: 'ag-cs-ctx-rail-btn', role: 'menuitem', 'data-ctx-action': q.id, type: 'button', title: q.label, 'aria-label': q.label });
          qb.appendChild(mkIcon(q.icon));
          qb.appendChild(sa(mk('span', q.label), { class: 'ag-cs-ctx-rail-lbl' }));
          qb.addEventListener('click', (e) => { stop(e); close(); const r = safe(q.run); if (typeof r?.catch === 'function') r.catch(() => {}); });
          rail.appendChild(qb);
        }
        el.appendChild(rail);
        if (rowActions.length) el.appendChild(sa(mk('div'), { role: 'separator' }));
      }

      items = [];
      for (const row of rowActions) {
        if (!row) { el.appendChild(sa(mk('div'), { role: 'separator' })); continue; }
        const btn = sa(mk('button'), { role: 'menuitem', 'data-ctx-action': row.id, type: 'button' });
        if (row.disabled) btn.disabled = true;
        const idx = items.length;
        btn.className = row.primary ? 'ag-cs-ctx-item is-primary' : 'ag-cs-ctx-item';
        btn.appendChild(mkIcon(row.icon));
        btn.appendChild(mk('span', row.label));
        if (row.kbd) btn.appendChild(mk('kbd', row.kbd));
        btn.onmouseenter = () => { if (!row.disabled) setActive(idx); };
        btn.addEventListener('click', (e) => {
          stop(e);
          if (row.disabled) return;
          close();
          const r = safe(row.run);
          if (typeof r?.catch === 'function') r.catch(() => {});
        });
        items.push({ id: row.id, el: btn, disabled: !!row.disabled, run: row.run });
        el.appendChild(btn);
      }
      el.appendChild(mk('footer', 'Shift+' + p[11]));
      (getPortal() || doc.body).appendChild(el);
      menuEl = el;

      const vw = +(win?.innerWidth || de?.clientWidth || 1280);
      const vh = +(win?.innerHeight || de?.clientHeight || 800);
      const rc = el.getBoundingClientRect?.();
      const w = Math.round((rc?.width > 0 ? rc.width : el.offsetWidth) || 248);
      const h = Math.round((rc?.height > 0 ? rc.height : el.offsetHeight) || (hasSel ? 304 : 212));
      const fit = (v, sz, lim) => { const n = +v || 0; const f = n + sz + 8 > lim; return [Math.round(Math.max(8, Math.min(f ? n - sz : n, Math.max(8, lim - sz - 8)))), f]; };
      const [left, flipX] = fit(x, w, vw);
      const [top, flipY] = fit(y, h, vh);
      Object.assign(el.style, { left: left + 'px', top: top + 'px', transformOrigin: (flipX ? '100%' : '0%') + ' ' + (flipY ? '100%' : '0%') });
      lastPos = { left, top, width: w, height: h, flipX, flipY };
      toggleOpen(true);
      return el;
    };

    const captureRange = (s, el) => safe(() => {
      const r = s?.rangeCount > 0 ? s.getRangeAt(0) : null;
      return r && (!el || !el.contains || el.contains(r.startContainer)) ? (r.cloneRange?.() || r) : null;
    }) || null;

    const onCtx = (ev) => {
      try {
        if (destroyed || !enabled || !ev || ev.shiftKey === true || ev.defaultPrevented) return;
        const el = toEl(ev.target);
        if (!el) return;
        const s = getSel();
        const savedRange = captureRange(s, el);
        const ctx = detectContextZone(el, s, {
          doc,
          win,
          savedRange,
          composedPath: safe(() => ev.composedPath?.()) || null,
        });
        if (!ctx) return;
        stop(ev);
        openAt(ev.clientX, ev.clientY, { ctx, selectedText: ctx.selectedText });
      } catch {}
    };
    const onOutside = (ev) => { safe(() => { const t = ev?.target; if (menuEl && !(t && (menuEl.contains?.(t) || toEl(t)?.closest?.('.ag-cs-ctx-menu') === menuEl))) close(); }); };
    const onScroll = (ev) => { safe(() => { if (menuEl && ev?.target !== menuEl) close(); }); };
    const onKey = (ev) => {
      safe(() => {
        if (!isOpen() || !ev) return;
        const k = ev.key;
        const navMap = { Home: 0, End: items.length - 1, ArrowDown: activeIdx < 0 ? 0 : activeIdx + 1, ArrowUp: activeIdx < 0 ? items.length - 1 : activeIdx - 1 };
        if (k === 'Escape') { stop(ev); close(); }
        else if (k in navMap) { ev.preventDefault?.(); setActive(navMap[k]); }
        else if ((k === 'Enter' || k === ' ') && items[activeIdx] && !items[activeIdx].disabled) {
          stop(ev);
          const fn = items[activeIdx].run;
          close();
          const r = safe(fn);
          if (typeof r?.catch === 'function') r.catch(() => {});
        }
      });
    };

    const toggleCtx = (on) => {
      if (bound === on || (on && (destroyed || !doc))) return;
      bound = on;
      doc?.[on ? 'addEventListener' : 'removeEventListener']?.('contextmenu', onCtx, true);
    };

    const isOpen = () => !!(menuEl && menuEl.isConnected !== false);
    const getState = () => ({ enabled, destroyed, open: isOpen(), zone: activeZone, lang, motionLevel, selectedText: curSel, position: lastPos ? { ...lastPos } : null, actions: items.map((it) => it.id), activeIndex: activeIdx, listenerBound: bound });

    const sync = (opts = {}) => {
      if (destroyed) return getState();
      const prev = lang;
      if (opts) {
        if ('enabled' in opts) enabled = opts.enabled !== false && opts.enabled !== 'off';
        if (opts.lang) lang = opts.lang === 'auto' ? autoLang('en') : rLang(opts.lang);
        if (opts.motionLevel) motionLevel = String(opts.motionLevel);
      }
      if (enabled) { ensureStyle(); toggleCtx(true); if (menuEl && rawPos && lang !== prev) openAt(rawPos[0], rawPos[1], { selectedText: curSel }); }
      else { close(); toggleCtx(false); }
      return getState();
    };

    const destroy = () => {
      if (destroyed) return;
      destroyed = true; enabled = false; slashBusy = false;
      close(); clearToast(); toggleCtx(false);
      clean.forEach((f) => safe(f)); clean.clear();
      qa('.ag-cs-ctx-menu,.ag-cs-ctx-toast').forEach((n) => safe(() => n.remove()));
      safe(() => styleEl?.remove?.()); styleEl = null;
      const pr = doc?.getElementById?.(PO_ID) || qs('#' + PO_ID);
      if (pr && !(pr.children && pr.children.length)) safe(() => pr.remove());
    };

    if (doc && enabled) { ensureStyle(); toggleCtx(true); }
    return { sync, destroy, isOpen, getState, openAt, close, triggerBtw, triggerSlashCommand };
  }

  safe(() => G.__agPrismContextMenu?.destroy?.());
  const api = {
    createContextMenuController,
    detectContextZone,
    decodeLocalFileUri,
    pastePlainIntoComposer,
    clearComposerEditor,
  };
  G.__agPrismContextMenu = api;
  if (G.window && G.window !== G) G.window.__agPrismContextMenu = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
;(function (root) {
  'use strict';
  if (!root || typeof document === 'undefined') return;
  var NS = '__PRISM_CH16_BTW__';
  if (root[NS] && typeof root[NS].destroy === 'function') {
    try { root[NS].destroy(); } catch (_) {}
  }
  var btnEl = null;
  var selHandler = null;
  var ctl = null;
  function hideBtn() {
    if (btnEl) btnEl.style.display = 'none';
  }
  function setReactControlledValue(el, nextValue) {
    if (!el) return;
    if ('value' in el) {
      var tag = String(el.tagName || '').toUpperCase();
      var proto = tag === 'INPUT' && typeof root.HTMLInputElement === 'function'
        ? root.HTMLInputElement.prototype
        : typeof root.HTMLTextAreaElement === 'function'
          ? root.HTMLTextAreaElement.prototype
          : null;
      var desc = proto ? Object.getOwnPropertyDescriptor(proto, 'value') : null;
      if (desc && typeof desc.set === 'function') {
        desc.set.call(el, nextValue);
      } else {
        el.value = nextValue;
      }
    } else {
      el.textContent = nextValue;
    }
    if (typeof el.dispatchEvent === 'function' && typeof root.Event === 'function') {
      el.dispatchEvent(new root.Event('input', { bubbles: true }));
      el.dispatchEvent(new root.Event('change', { bubbles: true }));
    }
  }
  function injectBtwPrompt(snippet) {
    var input = document.querySelector && document.querySelector('textarea, [contenteditable="true"][role="textbox"]');
    if (!input) return false;
    var cur = 'value' in input ? input.value : input.textContent;
    var prefix = '/btw 关于「' + String(snippet || '').trim().slice(0, 140) + '」：';
    var nextVal = prefix + (cur ? String.fromCharCode(10) + cur : '');
    setReactControlledValue(input, nextVal);
    if (typeof input.focus === 'function') input.focus();
    hideBtn();
    return true;
  }
  function resolveWorkbench(cfg) {
    if (!cfg || typeof cfg !== 'object') return {};
    if (cfg.global && typeof cfg.global === 'object' && cfg.global.workbench) return cfg.global.workbench;
    if (cfg.workbench && typeof cfg.workbench === 'object') return cfg.workbench;
    return {};
  }
  function mount(cfg) {
    destroy();
    var wb = resolveWorkbench(cfg);
    if (wb.contextMenuBtw === false || wb.contextMenu === 'off' || wb.contextMenu === false) return false;
    var mod = root.__agPrismContextMenu;
    if (mod && typeof mod.createContextMenuController === 'function') {
      try {
        var rawLang = String((cfg && ((cfg.global && cfg.global.language) || cfg.language)) || 'zh-CN');
        ctl = mod.createContextMenuController({
          win: root,
          doc: document,
          enabled: true,
          lang: rawLang,
          motionLevel: String((cfg && cfg.motionTier) || 'ultra'),
        });
      } catch (_) {
        ctl = null;
      }
    }
    btnEl = document.createElement('button');
    btnEl.id = 'prism-btw-chip';
    btnEl.type = 'button';
    btnEl.className = 'lg-glass-clear';
    btnEl.setAttribute('data-prism-glass-surface', 'clear');
    btnEl.textContent = '/btw 追问';
    btnEl.style.cssText = 'position:fixed;display:none;z-index:2147482600;padding:4px 10px;border-radius:999px;font-size:12px;cursor:pointer;';
    btnEl.addEventListener('click', function () {
      var sel = root.getSelection ? String(root.getSelection() || '') : '';
      if (sel.trim()) {
        if (ctl && typeof ctl.triggerBtw === 'function') {
          var res = ctl.triggerBtw(sel);
          if (res && res.ok) { hideBtn(); return; }
        }
        injectBtwPrompt(sel);
      }
    });
    (document.body || document.documentElement).appendChild(btnEl);
    selHandler = function (ev) {
      var target = ev && ev.target;
      if (target && typeof target.closest === 'function' && !target.closest('[data-testid="aux-pane-floating-composer"],.agy-floating-composer-pill') && target.closest('[data-testid="side-question-panel"],[data-testid="side-question-tab-conversation"],[data-testid="side-question-tab-content"],[data-testid="side-question-tab-composer"]')) {
        hideBtn();
        return;
      }
      var sel = root.getSelection ? root.getSelection() : null;
      var text = sel ? String(sel).trim() : '';
      if (!text || text.length < 2 || !sel.rangeCount) { hideBtn(); return; }
      var rect = sel.getRangeAt(0).getBoundingClientRect();
      if (!rect || (rect.width === 0 && rect.height === 0)) { hideBtn(); return; }
      btnEl.style.left = Math.max(8, Math.min(rect.right + 6, (root.innerWidth || 1024) - 100)) + 'px';
      btnEl.style.top = Math.max(8, rect.top - 28) + 'px';
      btnEl.style.display = 'inline-flex';
    };
    document.addEventListener('mouseup', selHandler, true);
    return true;
  }
  function destroy() {
    if (ctl) {
      try { if (typeof ctl.destroy === 'function') ctl.destroy(); } catch (_) {}
      ctl = null;
    }
    if (selHandler) { document.removeEventListener('mouseup', selHandler, true); selHandler = null; }
    if (btnEl && btnEl.parentNode) btnEl.parentNode.removeChild(btnEl);
    btnEl = null;
  }
  root[NS] = {
    id: 'ch16-context-menu-btw',
    mount: mount,
    destroy: destroy,
    injectBtwPrompt: injectBtwPrompt,
    getController: function () { return ctl; },
  };
  if (root.__PRISM_CONFIG__) mount(root.__PRISM_CONFIG__);
})(typeof window !== 'undefined' ? window : globalThis);
