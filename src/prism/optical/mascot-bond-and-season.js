// DreamSkin Prism — Mascot Bond & Season Ecosystem (Ch10.5)
// Absorbs RMvdesi/obsidian-prism Ch10.5 (GPL-3.0-only):
//   - Mascot Bond & 18-entry Interaction Codex + 9-language i18n + Codex UI
//   - Clawd Winter Decor (Santa hat, shell/claw snow dust, warm red-gold scarf)
//   - Holiday Snow Enhancer (power/visibility/streaming/motionTier gated, zero 60fps idle spin)
//   - Mascot Hop Transition bridge (cross-pane attention focus & GPU dive/pop)
// Privacy contract: zero host storage or cookie access, zero external URLs.
(function (root, factory) {
  const api = factory(root);
  if (root && typeof root === 'object') {
    root.__agPrismMascotBond = api.bond;
    root.__agPrismMascotBondI18n = api.i18n;
    root.__agPrismMascotCodexUi = api.codexUi;
    root.__agPrismMascotWinterDecor = api.winterDecor;
    root.__agPrismMascotHop = api.hopBridge;
    root.__agPrismHolidaySnow = api.snow;
    root.__dreamSkinMascotSeason = api;
    try {
      if (root.window && root.window !== root) {
        root.window.__agPrismMascotBond = api.bond;
        root.window.__agPrismMascotBondI18n = api.i18n;
        root.window.__agPrismMascotCodexUi = api.codexUi;
        root.window.__agPrismMascotWinterDecor = api.winterDecor;
        root.window.__agPrismMascotHop = api.hopBridge;
        root.window.__agPrismHolidaySnow = api.snow;
        root.window.__dreamSkinMascotSeason = api;
      }
    } catch (_) {}
  }
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this, function (G) {
  'use strict';

  const { isFinite: isFin } = Number;
  const hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const isFn = (v) => typeof v === 'function';

  // Isolated in-memory fallback storage (zero host storage access)
  const MEM_STORE_MAP = Object.create(null);
  const MEM_STORAGE = {
    getItem: (k) => (hasOwn(MEM_STORE_MAP, k) ? MEM_STORE_MAP[k] : null),
    setItem: (k, v) => { MEM_STORE_MAP[k] = String(v); },
    removeItem: (k) => { delete MEM_STORE_MAP[k]; },
  };

  // ── 1. Mascot Bond i18n (9 locales) ────────────────────────────────────────
  const LOCALES = Object.freeze(['zh-CN', 'zh-TW', 'en', 'ja', 'ko', 'es', 'fr', 'de', 'tr']);
  const LOCALE_INDEX = Object.freeze(Object.fromEntries(LOCALES.map((l, i) => [l, i])));
  const I18N_TABLE = Object.freeze({
    mascotCodexBtn: ['羁绊图鉴', '羈絆圖鑑', 'Bond Codex', '絆図鑑', '유대 도감', 'Códice', 'Codex', 'Kodex', 'Bağ Kodeksi'],
    mascotCodexTitle: ['桌宠羁绊与图鉴', '桌寵羈絆與圖鑑', 'Mascot Bond & Codex', 'マスコット絆図鑑', '마스코트 유대 도감', 'Vínculo y códice', 'Lien et codex', 'Bindung & Kodex', 'Maskot Bağı ve Kodeks'],
    mascotCodexClose: ['关闭', '關閉', 'Close', '閉じる', '닫기', 'Cerrar', 'Fermer', 'Schließen', 'Kapat'],
    mascotCodexBack: ['返回舞台', '返回舞台', 'Back to Stage', 'ステージへ戻る', '무대로', 'Volver al escenario', 'Retour scène', 'Zurück zur Bühne', 'Sahneye dön'],
    mascotCodexHint: [
      '在聊天输入框与桌宠互动即可累积羁绊经验并点亮图鉴；点击上方宠物卡片可筛选专属条目',
      '在聊天輸入框與桌寵互動即可累積羈絆經驗並點亮圖鑑；點擊上方寵物卡片可篩選專屬條目',
      'Interact with mascots on the composer to earn bond XP and unlock entries; click a pet card to filter.',
      '入力欄のマスコットと触れ合うと絆XPが貯まり図鑑が解放されます。ペットカードで絞り込みできます。',
      '입력창에서 마스코트와 교감해 유대 XP를 쌓고 도감을 해금하세요. 펫 카드로 필터링할 수 있습니다.',
      'Interactúa con las mascotas en el editor para ganar XP y desbloquear entradas; pulsa una tarjeta para filtrar.',
      'Interagissez avec les mascottes sur la zone de saisie pour gagner de l’XP ; cliquez sur une carte pour filtrer.',
      'Interagiere über dem Eingabefeld mit Maskottchen für Bindungs-XP; klicke auf eine Karte zum Filtern.',
      'Bağ XP kazanmak ve kayıtları açmak için yazma alanında maskotlarla etkileşin; filtrelemek için karta tıklayın.',
    ],
    mascotCodexAllPets: ['全部宠物', '全部寵物', 'All Pets', 'すべて', '전체 펫', 'Todas', 'Toutes', 'Alle', 'Tümü'],
    mascotCodexCatDirect: ['直接互动', '直接互動', 'Direct Touch', '直接ふれあい', '직접 교감', 'Interacción', 'Direct', 'Direkt', 'Doğrudan'],
    mascotCodexCatWorkflow: ['输入与指令', '輸入與指令', 'Typing & Commands', '入力・コマンド', '입력·명령', 'Escritura y comandos', 'Saisie & commandes', 'Eingabe & Befehle', 'Yazım ve Komutlar'],
    mascotCodexCatEcosystem: ['任务与协作', '任務與協作', 'Tasks & Collabs', 'タスク・連携', '작업·협동', 'Tareas y equipo', 'Tâches & duo', 'Aufgaben & Team', 'Görev ve İşbirliği'],
    mascotCodexMax: ['MAX', 'MAX', 'MAX', 'MAX', 'MAX', 'MAX', 'MAX', 'MAX', 'MAX'],
    mascotCodexSecret: ['隐藏彩蛋', '隱藏彩蛋', 'Secret', 'シークレット', '비밀', 'Secreto', 'Secret', 'Geheim', 'Gizli'],
    mascotSpeciesCrab: ['Claude 蟹', 'Claude 蟹', 'Claude Crab', 'Claude カニ', 'Claude 크랩', 'Cangrejo Claude', 'Crabe Claude', 'Claude-Krabbe', 'Claude Yengeci'],
    mascotSpeciesCat: ['Gemini 猫', 'Gemini 貓', 'Gemini Cat', 'Gemini ネコ', 'Gemini 캣', 'Gato Gemini', 'Chat Gemini', 'Gemini-Katze', 'Gemini Kedisi'],
    mascotSpeciesDragon: ['GPT 白龙', 'GPT 白龍', 'GPT Dragon', 'GPT 白龍', 'GPT 드래곤', 'Dragón GPT', 'Dragon GPT', 'GPT-Drache', 'GPT Ejderi'],
    mascotSpeciesWhale: ['DeepSeek 蓝鲸', 'DeepSeek 藍鯨', 'DeepSeek Whale', 'DeepSeek クジラ', 'DeepSeek 고래', 'Ballena DeepSeek', 'Baleine DeepSeek', 'DeepSeek-Wal', 'DeepSeek Balinası'],
    mascotBondLv1: ['初识', '初識', 'Acquainted', '顔なじみ', '첫 만남', 'Conocidos', 'Rencontre', 'Bekannt', 'Tanışık'],
    mascotBondLv2: ['熟络', '熟絡', 'Friendly', '仲良し', '친근', 'Cercanos', 'Complices', 'Vertraut', 'Arkadaş'],
    mascotBondLv3: ['默契', '默契', 'In Sync', '息ぴったり', '찰떡궁합', 'En sintonía', 'En phase', 'Eingespielt', 'Uyumlu'],
    mascotBondLv4: ['挚友', '摯友', 'Besties', '親友', '절친', 'Inseparables', 'Inséparables', 'Beste Freunde', 'Dost'],
    mascotBondLv5: ['灵魂羁绊', '靈魂羈絆', 'Soulbound', '魂の絆', '영혼의 유대', 'Vínculo astral', 'Âmes liées', 'Seelenband', 'Ruh Bağı'],
    mc_poke_t: ['轻戳回应', '輕戳回應', 'Gentle Poke', 'つつき反応', '가볍게 톡', 'Toque suave', 'Petit coup', 'Sanftes Antippen', 'Hafif Dokunuş'],
    mc_poke_h: ['点击任意桌宠即可触发专属反应', '點擊任意桌寵即可觸發專屬反應', 'Click any mascot on the composer stage', 'マスコットをクリックして反応を見る', '무대 위 마스코트를 클릭하세요', 'Haz clic en cualquier mascota', 'Cliquez sur une mascotte', 'Klicke auf ein Maskottchen', 'Herhangi bir maskota tıklayın'],
    mc_pet_t: ['连环抚摸', '連環撫摸', 'Cozy Petting', 'なでなで', '쓰다듬기', 'Mimos', 'Caresses', 'Streicheln', 'Okşama'],
    mc_pet_h: ['鼠标在桌宠身上来回轻扫触发开心呼噜', '滑鼠在桌寵身上來回輕掃觸發開心呼嚕', 'Move cursor back and forth over a mascot', 'マスコットの上でカーソルを往復させる', '마스코트 위에서 커서를 좌우로 움직이세요', 'Mueve el cursor sobre una mascota', 'Passez le curseur d’avant en arrière', 'Fahre mit der Maus hin und her', 'İmleci maskotun üzerinde gezdirin'],
    mc_feed_donut_t: ['甜甜圈加餐', '甜甜圈加餐', 'Donut Treat', 'ドーナツ差し入れ', '도넛 간식', 'Dona dulce', 'Pause donut', 'Donut-Snack', 'Donut İkramı'],
    mc_feed_donut_h: ['通过投喂互动或斜杠指令喂它吃甜甜圈', '透過投餵互動或斜線指令餵牠吃甜甜圈', 'Feed a donut via /donut or treat action', '/donut やおやつ操作でドーナツをあげる', '/donut 또는 간식 상호작용으로 도넛 주기', 'Dale una dona con /donut o interacción', 'Offrez un donut via /donut ou interaction', 'Gib einen Donut per /donut oder Aktion', '/donut veya ikramla donut verin'],
    mc_feed_coffee_t: ['热咖啡续命', '熱咖啡續命', 'Coffee Break', 'ホットコーヒー', '커피 타임', 'Café caliente', 'Pause café', 'Kaffeepause', 'Kahve Molası'],
    mc_feed_coffee_h: ['通过 /coffee 或咖啡互动为桌宠端上热咖啡', '透過 /coffee 或咖啡互動為桌寵端上熱咖啡', 'Serve coffee via /coffee or drink action', '/coffee やドリンク操作でコーヒーを渡す', '/coffee 또는 음료 상호작용으로 커피 주기', 'Sirve café con /coffee o interacción', 'Servez un café via /coffee ou interaction', 'Serviere Kaffee per /coffee oder Aktion', '/coffee veya içecek eylemiyle kahve verin'],
    mc_sleep_wake_t: ['唤醒打盹', '喚醒打盹', 'Sleepy Wake', 'お昼寝起こし', '졸음 깨우기', 'Despertar', 'Réveil doux', 'Sanft wecken', 'Uykudan Uyandır'],
    mc_sleep_wake_h: ['点击正在打盹闭眼的桌宠将它叫醒', '點擊正在打盹閉眼的桌寵將牠叫醒', 'Click a dozing mascot to wake it up', '居眠り中のマスコットをクリックして起こす', '졸고 있는 마스코트를 클릭해 깨우세요', 'Pulsa una mascota dormida para despertarla', 'Cliquez sur une mascotte assoupie', 'Klicke ein dösendes Maskottchen an', 'Uyuklayan bir maskota tıklayıp uyandırın'],
    mc_tower_stack_t: ['叠叠乐高塔', '疊疊樂高塔', 'Mascot Tower', 'おんぶタワー', '마스코트 탑', 'Torre de amigos', 'Tour empilée', 'Maskottchen-Turm', 'Maskot Kulesi'],
    mc_tower_stack_h: ['拖拽一只桌宠落到另一只头顶叠罗汉', '拖曳一隻桌寵落到另一隻頭頂疊羅漢', 'Drag one mascot onto another to stack', '別のマスコットの上にドラッグして重ねる', '한 마스코트를 다른 마스코트 위에 올리세요', 'Arrastra una mascota sobre otra para apilar', 'Glissez une mascotte sur une autre', 'Ziehe ein Maskottchen auf ein anderes', 'Bir maskotu diğerinin üstüne sürükleyin'],
    mc_toss_angry_t: ['连续抛飞', '連續拋飛', 'Dizzy Fling', '連続ジャグリング', '연속 던지기', 'Lanzamiento', 'Lancer en série', 'Mehrfachwurf', 'Üst Üste Fırlat'],
    mc_toss_angry_h: ['短时间内连续甩抛同一只桌宠 3 次以上', '短時間內連續甩拋同一隻桌寵 3 次以上', 'Fling the same mascot 3+ times in a row', '同じマスコットを連続 3 回以上投げる', '같은 마스코트를 연속 3회 이상 던지세요', 'Lanza la misma mascota 3+ veces seguidas', 'Lancez la même mascotte 3+ fois de suite', 'Wirf dasselbe Maskottchen 3+ Mal', 'Aynı maskotu art arda 3+ kez fırlatın'],
    mc_chroma_cat_t: ['七彩星虹猫', '七彩星虹貓', 'Chroma Resonance', '虹色レゾナンス', '크로마 캣', 'Resonancia croma', 'Résonance chroma', 'Chroma-Resonanz', 'Kroma Kedisi'],
    mc_chroma_cat_h: ['快速双击 Gemini 猫切换七彩幻光共振', '快速雙擊 Gemini 貓切換七彩幻光共振', 'Double-click Gemini Cat to toggle Chroma Resonance', 'Gemini ネコを素早くダブルクリックする', 'Gemini 캣을 빠르게 더블클릭하세요', 'Haz doble clic rápido en Gato Gemini', 'Double-cliquez vite sur Chat Gemini', 'Doppelklicke schnell auf die Gemini-Katze', 'Gemini Kedisine hızlıca çift tıklayın'],
    mc_typing_punct_t: ['标点共鸣', '標點共鳴', 'Punctuation Spark', '句読点リアクション', '문장부호 반응', 'Chispa puntual', 'Écho ponctué', 'Satzzeichen-Funke', 'Noktalama Tepkisi'],
    mc_typing_punct_h: ['在输入框敲下以 ? 或 ! 结尾的句子', '在輸入框敲下以 ? 或 ! 結尾的句子', 'Type text ending with ? or ! in the composer', '末尾が ? や ! の文章を入力する', '입력창에 ? 또는 ! 로 끝나는 문장을 입력하세요', 'Escribe una frase terminada en ? o !', 'Saisissez une phrase finissant par ? ou !', 'Tippe einen Satz mit ? oder ! am Ende', 'Sonu ? veya ! ile biten bir cümle yazın'],
    mc_send_salute_t: ['出发敬礼', '出發敬禮', 'Send Salute', '送信敬礼', '전송 경례', 'Saludo de envío', 'Salut d’envoi', 'Sende-Salut', 'Gönderim Selamı'],
    mc_send_salute_h: ['提交问题触发桌宠敬礼护航', '提交問題觸發桌寵敬禮護航', 'Send a prompt so mascots salute', '質問を送信して敬礼を見る', '프롬프트를 전송하세요', 'Envía una consulta', 'Envoyez un message', 'Sende eine Anfrage', 'Bir istem gönderin'],
    mc_slash_theater_t: ['斜杠指令剧场', '斜槓指令劇場', 'Slash Theater', 'スラッシュ劇場', '슬래시 극장', 'Teatro slash', 'Théâtre slash', 'Slash-Theater', 'Slash Tiyatrosu'],
    mc_slash_theater_h: ['使用斜杠命令唤醒隐藏动作', '使用斜線命令喚醒隱藏動作', 'Trigger a slash command pose', 'スラッシュコマンドを試す', '슬래시 명령을 입력하세요', 'Usa un comando slash', 'Utilisez une commande slash', 'Nutze einen Slash-Befehl', 'Slash komutu kullanın'],
    mc_camp_handoff_t: ['阵营交接', '陣營交接', 'Camp Handoff', '陣営交代', '진영 교대', 'Relevo', 'Relais', 'Übergabe', 'Kamp Değişimi'],
    mc_camp_handoff_h: ['切换模型阵营触发主角轮换', '切換模型陣營觸發主角輪換', 'Switch model camp to hand off stage lead', 'モデル陣営を切り替える', '모델 진영을 전환하세요', 'Cambia de modelo', 'Changez de camp', 'Modell-Camp wechseln', 'Model kampını değiştirin'],
    mc_code_copied_t: ['代码打包搬运', '代碼打包搬運', 'Code Copied', 'コードコピー', '코드 복사', 'Código copiado', 'Code copié', 'Code kopiert', 'Kod Kopyalandı'],
    mc_code_copied_h: ['复制代码块触发桌宠点头致意', '複製代碼塊觸發桌寵點頭致意', 'Copy a code block to see mascots nod', 'コードをコピーする', '코드 블록을 복사하세요', 'Copia un bloque de código', 'Copiez un bloc de code', 'Kopiere einen Codeblock', 'Bir kod bloğu kopyalayın'],
    mc_ripple_gaze_t: ['涟漪凝视', '漣漪凝視', 'Ripple Gaze', '波紋の視線', '물결 응시', 'Mirada al pulso', 'Regard sur l’onde', 'Wellenblick', 'Dalga Bakışı'],
    mc_ripple_gaze_h: ['点击背景激起涟漪吸引桌宠转头注视', '點擊背景激起漣漪吸引桌寵轉頭注視', 'Click the backdrop ripple to catch their gaze', '背景波紋をクリックする', '배경 물결을 클릭하세요', 'Pulsa el fondo', 'Cliquez sur l’onde', 'Klicke auf die Welle', 'Arka plan dalgasına tıklayın'],
    mc_task_complete_t: ['凯旋欢呼', '凱旋歡呼', 'Victory Cheer', '完了のお祝い', '완료 축하', 'Celebración', 'Victoire', 'Siegesjubel', 'Zafer Kutlaması'],
    mc_task_complete_h: ['等待一次 AI 任务完成并触发庆祝', '等待一次 AI 任務完成並觸發慶祝', 'Finish a generation turn for victory cheer', '応答完了を待つ', '응답 완료를 기다리세요', 'Completa una respuesta', 'Terminez une réponse', 'Antwort abschließen', 'Bir yanıtı tamamlayın'],
    mc_files_changed_t: ['文件变更巡检', '文件變更巡檢', 'Files Changed', 'ファイル変更確認', '파일 변경 확인', 'Archivos cambiados', 'Fichiers modifiés', 'Geänderte Dateien', 'Değişen Dosyalar'],
    mc_files_changed_h: ['伴随工作区文件变更触发巡检响应', '伴隨工作區文件變更觸發巡檢響應', 'Workspace file changes trigger inspection', 'ファイル変更時に反応', '파일 변경 시 반응', 'Cambios en archivos', 'Modifications de fichiers', 'Dateiänderungen', 'Dosya değişiklikleri'],
    mc_drag_social_t: ['空中相逢', '空中相逢', 'Midair Social', 'すれ違い交流', '공중 교감', 'Cruce social', 'Rencontre', 'Begegnung', 'Sosyal Temas'],
    mc_drag_social_h: ['拖动桌宠彼此擦肩或轻碰互动', '拖動桌寵彼此擦肩或輕碰互動', 'Drag or let mascots pass/bump each other', 'マスコット同士をすれ違わせる', '마스코트를 서로 스치게 하세요', 'Acerca dos mascotas', 'Rapprochez deux mascottes', 'Maskottchen begegnen sich', 'Maskotları buluşturun'],
    mc_mini_crabs_t: ['迷你蟹队列', '迷你蟹隊列', 'Mini Crab Patrol', 'ミニカニ隊', '미니 크랩 대열', 'Patrulla mini', 'Patrouille mini', 'Mini-Krabben', 'Mini Yengeçler'],
    mc_mini_crabs_h: ['启用迷你蟹群并与主宠互动', '啟用迷你蟹群並與主寵互動', 'Enable mini crabs for patrol & rides', 'ミニカニを有効化する', '미니 크랩을 활성화하세요', 'Activa los mini cangrejos', 'Activez les mini crabes', 'Mini-Krabben aktivieren', 'Mini yengeçleri etkinleştirin'],
  });

  function i18nTranslate(lang, key) {
    const row = I18N_TABLE[key];
    if (!row) return key;
    const idx = hasOwn(LOCALE_INDEX, lang) ? LOCALE_INDEX[lang] : 2;
    return row[idx] ?? row[2] ?? key;
  }

  // ── 2. Mascot Bond Core ────────────────────────────────────────────────────
  const STORAGE_KEY = 'ag-prism:mascot-bond-v1';
  const EVENT_NAME = 'ag-prism:mascot-bond-updated';
  const PET_SPECIES = Object.freeze(['clawd', 'cat', 'dragon', 'whale']);
  const PET_SET = new Set(PET_SPECIES);

  const BOND_LEVELS = Object.freeze([
    Object.freeze({ lv: 1, minXp: 0, titleKey: 'mascotBondLv1' }),
    Object.freeze({ lv: 2, minXp: 30, titleKey: 'mascotBondLv2' }),
    Object.freeze({ lv: 3, minXp: 90, titleKey: 'mascotBondLv3' }),
    Object.freeze({ lv: 4, minXp: 200, titleKey: 'mascotBondLv4' }),
    Object.freeze({ lv: 5, minXp: 360, titleKey: 'mascotBondLv5' }),
  ]);

  const mkEntry = (id, cat, xp, cdMs, extra = null) =>
    Object.freeze({ id, cat, xp, cdMs, titleKey: `mc_${id}_t`, hintKey: `mc_${id}_h`, ...(extra || {}) });

  const CODEX_CATALOG = Object.freeze([
    mkEntry('poke', 'direct', 4, 2500),
    mkEntry('pet', 'direct', 6, 4000),
    mkEntry('feed_donut', 'direct', 12, 8000),
    mkEntry('feed_coffee', 'direct', 12, 8000),
    mkEntry('sleep_wake', 'direct', 5, 5000),
    mkEntry('tower_stack', 'direct', 10, 12000),
    mkEntry('toss_angry', 'direct', 3, 10000),
    mkEntry('chroma_cat', 'direct', 15, 30000, { secret: true, species: Object.freeze(['cat']) }),
    mkEntry('typing_punct', 'workflow', 3, 8000),
    mkEntry('send_salute', 'workflow', 4, 5000),
    mkEntry('slash_theater', 'workflow', 8, 10000),
    mkEntry('camp_handoff', 'workflow', 4, 6000),
    mkEntry('code_copied', 'workflow', 5, 8000),
    mkEntry('ripple_gaze', 'workflow', 3, 12000),
    mkEntry('task_complete', 'ecosystem', 8, 15000),
    mkEntry('files_changed', 'ecosystem', 5, 12000),
    mkEntry('drag_social', 'ecosystem', 6, 15000),
    mkEntry('mini_crabs', 'ecosystem', 10, 30000),
  ]);
  const CODEX_BY_ID = Object.fromEntries(CODEX_CATALOG.map((e) => [e.id, e]));

  function normalizeSpecies(sp) {
    if (typeof sp !== 'string') return null;
    if (sp === 'crab') return 'clawd';
    return PET_SET.has(sp) ? sp : null;
  }

  function resolveBondLevel(xp) {
    const val = isFin(Number(xp)) ? Math.max(0, Number(xp)) : 0;
    let idx = 0;
    for (let i = 1; i < BOND_LEVELS.length; i++) if (val >= BOND_LEVELS[i].minXp) idx = i;
    const cur = BOND_LEVELS[idx];
    const nxt = BOND_LEVELS[idx + 1] || null;
    const progress = nxt ? Math.max(0, Math.min(1, (val - cur.minXp) / (nxt.minXp - cur.minXp))) : 1;
    return { lv: cur.lv, titleKey: cur.titleKey, minXp: cur.minXp, nextMinXp: nxt ? nxt.minXp : null, xp: val, progress };
  }

  function resolveStorage(winOrStorage, opts) {
    if (opts && opts.storage !== undefined) return opts.storage || MEM_STORAGE;
    if (winOrStorage && isFn(winOrStorage.getItem)) return winOrStorage;
    return MEM_STORAGE;
  }

  const emptyRaw = () => ({ v: 1, pets: { clawd: { xp: 0 }, cat: { xp: 0 }, dragon: { xp: 0 }, whale: { xp: 0 } }, codex: {} });

  function parseRaw(st) {
    const base = emptyRaw();
    try {
      const raw = st?.getItem?.(STORAGE_KEY);
      if (typeof raw !== 'string' || !raw) return base;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) || parsed.v !== 1) return base;
      for (const sp of PET_SPECIES) {
        const xp = Number(parsed.pets?.[sp]?.xp);
        if (isFin(xp) && xp > 0) base.pets[sp].xp = Math.floor(xp);
      }
      if (parsed.codex && typeof parsed.codex === 'object' && !Array.isArray(parsed.codex)) {
        for (const [id, rec] of Object.entries(parsed.codex)) {
          if (!hasOwn(CODEX_BY_ID, id) || !rec || typeof rec !== 'object' || Array.isArray(rec)) continue;
          const nRaw = Number(rec.n);
          const n = isFin(nRaw) && nRaw > 0 ? Math.floor(nRaw) : 0;
          const allowed = CODEX_BY_ID[id].species;
          const p = [];
          if (Array.isArray(rec.p)) {
            for (const item of rec.p) {
              const sp = normalizeSpecies(item);
              if (sp && (!allowed || allowed.includes(sp)) && !p.includes(sp)) p.push(sp);
            }
          }
          if (n > 0 || p.length > 0) base.codex[id] = { n, p };
        }
      }
    } catch (_) {}
    return base;
  }

  function cloneSnapshot(state) {
    const pets = {};
    const codex = {};
    for (const sp of PET_SPECIES) pets[sp] = { xp: state.pets[sp]?.xp || 0 };
    for (const e of CODEX_CATALOG) {
      const rec = state.codex[e.id];
      if (rec && (rec.n > 0 || rec.p.length > 0)) codex[e.id] = { n: rec.n, p: rec.p.slice() };
    }
    return { v: 1, pets, codex };
  }

  const LIVE_STORES = typeof WeakMap === 'function' ? new WeakMap() : null;

  function mergeDeltasInto(base, deltas) {
    for (const d of deltas) {
      for (const sp of Object.keys(d.pets)) {
        if (base.pets[sp]) base.pets[sp].xp += d.pets[sp];
      }
      for (const id of Object.keys(d.codex)) {
        const c = d.codex[id];
        const tgt = base.codex[id] || (base.codex[id] = { n: 0, p: [] });
        tgt.n += c.n;
        for (const sp of c.p) if (!tgt.p.includes(sp)) tgt.p.push(sp);
      }
    }
    return base;
  }

  function readSnapshot(win, opts) {
    const st = resolveStorage(win, opts);
    const base = parseRaw(st);
    const active = st && LIVE_STORES ? LIVE_STORES.get(st) : null;
    if (active && active.size) mergeDeltasInto(base, [...active].map((s) => s.getDeltas()));
    return cloneSnapshot(base);
  }

  function createBondStore(win, opts = {}) {
    const st = resolveStorage(win, opts);
    const getNow = isFn(opts.nowFn) ? opts.nowFn : () => Date.now();
    const doc = opts.document || win?.document || null;
    let state = parseRaw(st);
    const deltaPets = Object.create(null);
    const deltaCodex = Object.create(null);
    const lastByKey = new Map();
    let dirty = false;
    let saveTimer = 0;
    let disposed = false;

    const resetDeltas = () => {
      for (const k of Object.keys(deltaPets)) delete deltaPets[k];
      for (const k of Object.keys(deltaCodex)) delete deltaCodex[k];
    };
    const getDeltas = () => ({ pets: deltaPets, codex: deltaCodex });
    const regEntry = { getDeltas };
    if (st && LIVE_STORES) {
      let set = LIVE_STORES.get(st);
      if (!set) { set = new Set(); LIVE_STORES.set(st, set); }
      set.add(regEntry);
    }
    const writeNow = () => {
      try {
        const latest = mergeDeltasInto(parseRaw(st), [getDeltas()]);
        state = latest;
        resetDeltas();
        st?.setItem?.(STORAGE_KEY, JSON.stringify({ v: 1, pets: state.pets, codex: state.codex }));
      } catch (_) {}
    };
    const clearT = (id) => {
      if (!id) return 0;
      try { if (typeof clearTimeout === 'function') clearTimeout(id); } catch (_) {}
      return 0;
    };
    const flush = () => {
      saveTimer = clearT(saveTimer);
      if (!dirty) return false;
      dirty = false;
      writeNow();
      return true;
    };
    const scheduleSave = () => {
      dirty = true;
      saveTimer = clearT(saveTimer);
      if (typeof setTimeout === 'function') {
        saveTimer = setTimeout(() => { saveTimer = 0; if (dirty) { dirty = false; writeNow(); } }, 2500);
        if (saveTimer && isFn(saveTimer.unref)) saveTimer.unref();
      }
    };
    const emitUpdate = (detail) => {
      if (isFn(opts.onChange)) try { opts.onChange(detail); } catch (_) {}
      try {
        const CEv = win?.CustomEvent || (typeof CustomEvent === 'function' ? CustomEvent : null);
        if (CEv && isFn(win?.dispatchEvent)) win.dispatchEvent(new CEv(EVENT_NAME, { detail }));
      } catch (_) {}
    };
    const getSnapshot = () => {
      const hasD = Object.keys(deltaPets).length || Object.keys(deltaCodex).length;
      return hasD ? cloneSnapshot(mergeDeltasInto(parseRaw(st), [getDeltas()])) : cloneSnapshot(state);
    };

    const record = (entryId, speciesOrList = [], nowMs) => {
      const item = hasOwn(CODEX_BY_ID, entryId) ? CODEX_BY_ID[entryId] : null;
      if (!item || disposed) return { ok: false, entryId, xpGained: 0, discoveredNew: false, leveledUpSpecies: [], grantedBySpecies: {} };
      const tNow = nowMs !== undefined && isFin(Number(nowMs)) ? Number(nowMs) : getNow();
      const rec = state.codex[entryId] || (state.codex[entryId] = { n: 0, p: [] });
      const dRec = deltaCodex[entryId] || (deltaCodex[entryId] = { n: 0, p: [] });
      const wasDiscovered = rec.n > 0 || rec.p.length > 0;
      rec.n += 1;
      dRec.n += 1;
      const list = Array.isArray(speciesOrList) ? speciesOrList : speciesOrList ? [speciesOrList] : [];
      const uniqueSp = [];
      for (const rawSp of list) {
        const sp = normalizeSpecies(rawSp);
        if (sp && (!item.species || item.species.includes(sp)) && !uniqueSp.includes(sp)) uniqueSp.push(sp);
      }
      let xpGained = 0;
      let discoveredNew = !wasDiscovered;
      const leveledUpSpecies = [];
      const grantedBySpecies = {};
      for (const sp of uniqueSp) {
        const pet = state.pets[sp];
        const prevLv = resolveBondLevel(pet.xp).lv;
        const cdKey = `${entryId}:${sp}`;
        const firstForSp = !rec.p.includes(sp);
        if (firstForSp) { rec.p.push(sp); if (!dRec.p.includes(sp)) dRec.p.push(sp); discoveredNew = true; }
        const lastAt = lastByKey.get(cdKey);
        if (item.xp > 0 && (firstForSp || lastAt === undefined || tNow - lastAt >= item.cdMs)) {
          pet.xp += item.xp;
          deltaPets[sp] = (deltaPets[sp] || 0) + item.xp;
          xpGained += item.xp;
          grantedBySpecies[sp] = item.xp;
          lastByKey.set(cdKey, tNow);
        }
        if (resolveBondLevel(pet.xp).lv > prevLv) leveledUpSpecies.push(sp);
      }
      scheduleSave();
      const res = { ok: true, entryId, xpGained, discoveredNew, leveledUpSpecies, grantedBySpecies };
      emitUpdate({ ...res, snapshot: getSnapshot() });
      return res;
    };

    const onVis = () => { try { if (doc?.hidden) flush(); } catch (_) {} };
    const onHide = () => { flush(); };
    if (doc && isFn(doc.addEventListener)) doc.addEventListener('visibilitychange', onVis);
    if (win && isFn(win.addEventListener)) win.addEventListener('pagehide', onHide);

    const dispose = () => {
      if (disposed) return;
      disposed = true;
      flush();
      if (st && LIVE_STORES) {
        const set = LIVE_STORES.get(st);
        if (set) { set.delete(regEntry); if (!set.size) LIVE_STORES.delete(st); }
      }
      if (doc && isFn(doc.removeEventListener)) try { doc.removeEventListener('visibilitychange', onVis); } catch (_) {}
      if (win && isFn(win.removeEventListener)) try { win.removeEventListener('pagehide', onHide); } catch (_) {}
    };
    return { record, flush, getSnapshot, dispose };
  }

  const INTERACTION_TO_CODEX = {
    chromaAwaken: 'chroma_cat', chromaRest: 'chroma_cat', sleepWakeGrumpy: 'sleep_wake',
    feedCoffee: 'feed_coffee', feedDonut: 'feed_donut', 'aura-complete': 'task_complete',
    crabBump: 'mini_crabs', crabPass: 'mini_crabs', dragBump: 'drag_social',
    dragPass: 'drag_social', ballisticBump: 'drag_social', bump: 'drag_social',
  };

  function pulseStageActors(res, mains, now) {
    if (!res || (!res.discoveredNew && !res.leveledUpSpecies?.length) || !Array.isArray(mains)) return;
    const lvSet = new Set(res.leveledUpSpecies || []);
    const hitSet = new Set(lvSet.size ? res.leveledUpSpecies : Object.keys(res.grantedBySpecies || {}));
    for (const a of mains) {
      if (a && hitSet.has(a.kind) && (!a.sym || now >= a.symUntil)) {
        a.sym = lvSet.has(a.kind) ? 'heart' : 'spark';
        a.symUntil = now + 1100;
      }
    }
  }

  function recordStageInteraction(store, type, pair, now, ctx) {
    if (!store || !type) return null;
    const t = String(type);
    const id = INTERACTION_TO_CODEX[t]
      || (t.startsWith('slash:') ? 'slash_theater'
        : t.startsWith('effort-tier:') ? 'camp_handoff'
        : (t === 'leapfrog' || t === 'autoPerch' || t === 'greetTurn') ? 'drag_social' : null);
    if (!id) return null;
    let sp;
    if (id === 'chroma_cat') sp = 'cat';
    else if (id === 'task_complete' || id === 'mini_crabs') sp = ctx.mK();
    else if (id === 'slash_theater' || id === 'camp_handoff') sp = ctx.wK();
    else if (id === 'drag_social') {
      const parts = String(pair || '').split(/->|-/).map(normalizeSpecies).filter(Boolean);
      if (parts.length < 2) return null;
      sp = parts;
    } else sp = pair;
    const res = store.record(id, sp, now);
    pulseStageActors(res, ctx.mains(), now);
    return res;
  }

  function mountRigBond(win, cfg) {
    const store = createBondStore(win, { storage: cfg.storage, nowFn: cfg.nowFn });
    const mK = () => cfg.mains().map((a) => a.kind);
    const wK = () => { const w = cfg.workers(); return (w.length ? w : cfg.mains()).map((a) => a.kind); };
    const tK = (id) => cfg.tower(id).map(cfg.ent).filter((e) => e && !cfg.isMini(e)).map((e) => e.kind);
    const rb = (id, spMode, now = cfg.nowFn()) => {
      const sp = spMode === 0 || spMode === undefined ? mK()
        : spMode === 1 ? wK()
        : typeof spMode === 'string' && spMode.startsWith('t:') ? tK(spMode.slice(2)) : spMode;
      const res = store.record(id, sp, now);
      pulseStageActors(res, cfg.mains(), now);
      return res;
    };
    const ri = (type, pair, now) => recordStageInteraction(store, type, pair, now, { mK, wK, mains: cfg.mains });
    return { rb, ri, state: store.getSnapshot, flush: store.flush, dispose: store.dispose };
  }

  // ── 3. Mascot Codex UI (0 innerHTML, 0 idle rAF) ───────────────────────────
  const CODEX_STYLE_ID = 'ag-prism-mascot-codex-css';
  const PET_META = Object.freeze([
    { kind: 'clawd', slot: 'c', hex: '#d97757', nameKey: 'mascotSpeciesCrab', fb: 'Claude Crab' },
    { kind: 'cat', slot: 'k', hex: '#947fd6', nameKey: 'mascotSpeciesCat', fb: 'Gemini Cat' },
    { kind: 'dragon', slot: 'd', hex: '#d7dfef', nameKey: 'mascotSpeciesDragon', fb: 'GPT Dragon' },
    { kind: 'whale', slot: 'w', hex: '#4e6fff', nameKey: 'mascotSpeciesWhale', fb: 'DeepSeek Whale' },
  ]);
  const CAT_DEFS = Object.freeze([
    { cat: 'direct', titleKey: 'mascotCodexCatDirect', fb: 'Direct Touch' },
    { cat: 'workflow', titleKey: 'mascotCodexCatWorkflow', fb: 'Typing & Commands' },
    { cat: 'ecosystem', titleKey: 'mascotCodexCatEcosystem', fb: 'Tasks & Collabs' },
  ]);
  const CODEX_CSS = [
    '.ag-cs-codex-panel{display:flex;flex-direction:column;gap:10px;min-width:0;}',
    '.ag-cs-codex-pets{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;}',
    '.ag-cs-codex-pet{display:flex;flex-direction:column;gap:4px;padding:7px 8px;border-radius:9px;border:1px solid rgba(148,163,184,.24);background:rgba(148,163,184,.06);color:inherit;cursor:pointer;text-align:left;}',
    '.ag-cs-codex-pet[data-selected="1"]{border-color:#60a5fa;background:rgba(96,165,250,.14);}',
    '.ag-cs-codex-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;}',
    '.ag-cs-codex-entry{display:flex;flex-direction:column;gap:4px;padding:7px 9px;border-radius:9px;border:1px solid rgba(148,163,184,.2);background:rgba(148,163,184,.05);}',
    '.ag-cs-codex-entry[data-discovered="1"]{border-color:rgba(16,185,129,.42);}',
    '.ag-cs-codex-backdrop{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(9,11,18,.62);}',
    '.ag-cs-codex-dialog{width:min(680px,100%);max-height:min(82vh,740px);display:flex;flex-direction:column;border-radius:14px;border:1px solid rgba(148,163,184,.28);background:#12151f;color:#e5e7eb;overflow:hidden;}',
  ].join('\n');

  const codexActiveInstances = new Set();
  function mountCodexPanel(opts = {}) {
    const doc = opts.doc || (typeof document !== 'undefined' ? document : null);
    const container = opts.container || null;
    if (!doc || !container) return null;
    const lang = opts.lang || 'zh-CN';
    const tr = (k, fb) => i18nTranslate(lang, k) || fb;
    if (!doc.getElementById?.(CODEX_STYLE_ID) && doc.head) {
      const st = doc.createElement('style');
      st.id = CODEX_STYLE_ID;
      st.textContent = CODEX_CSS;
      doc.head.appendChild(st);
    }
    const panel = doc.createElement('div');
    panel.className = 'ag-cs-codex-panel';
    const petsRow = doc.createElement('div');
    petsRow.className = 'ag-cs-codex-pets';
    const snap = readSnapshot(opts.win, { storage: opts.storage });
    for (const meta of PET_META) {
      const card = doc.createElement('div');
      card.className = 'ag-cs-codex-pet';
      const lv = resolveBondLevel(snap.pets[meta.kind]?.xp || 0);
      card.textContent = `${tr(meta.nameKey, meta.fb)} · Lv.${lv.lv} (${lv.xp} XP)`;
      petsRow.appendChild(card);
    }
    panel.appendChild(petsRow);
    const grid = doc.createElement('div');
    grid.className = 'ag-cs-codex-grid';
    for (const e of CODEX_CATALOG) {
      const item = doc.createElement('div');
      item.className = 'ag-cs-codex-entry';
      const rec = snap.codex[e.id];
      const discovered = Boolean(rec && (rec.n > 0 || rec.p.length > 0));
      item.setAttribute('data-discovered', discovered ? '1' : '0');
      item.textContent = `${discovered ? '✓' : '○'} ${tr(e.titleKey, e.id)}`;
      grid.appendChild(item);
    }
    panel.appendChild(grid);
    container.appendChild(panel);
    const record = { doc, dispose() { panel.remove?.(); codexActiveInstances.delete(record); } };
    codexActiveInstances.add(record);
    return { el: panel, dispose: record.dispose };
  }

  function openCodex(opts = {}) {
    const doc = opts.doc || opts.win?.document || (typeof document !== 'undefined' ? document : null);
    if (!doc || !doc.body) return { ok: false, status: 'no-document' };
    const backdrop = doc.createElement('div');
    backdrop.className = 'ag-cs-codex-backdrop';
    backdrop.setAttribute('data-ag-mascot-codex-modal', '1');
    const dlg = doc.createElement('div');
    dlg.className = 'ag-cs-codex-dialog';
    const closeBtn = doc.createElement('button');
    closeBtn.type = 'button';
    closeBtn.textContent = i18nTranslate(opts.lang || 'zh-CN', 'mascotCodexClose');
    const close = () => { backdrop.remove?.(); };
    closeBtn.addEventListener('click', close);
    dlg.appendChild(closeBtn);
    mountCodexPanel({ doc, container: dlg, win: opts.win, storage: opts.storage, lang: opts.lang });
    backdrop.appendChild(dlg);
    doc.body.appendChild(backdrop);
    return { ok: true, mode: 'dialog', el: backdrop, close, dispose: close };
  }

  // ── 4. Clawd Winter Decor (Santa hat, snow dust, red-gold scarf) ───────────
  const STATIC_POSES = new Set(['idle', 'sleep', 'loaf', 'peek', 'flat', 'sulk', 'gaze']);
  const HAT_HIDE_POSES = new Set(['siren', 'onFire', 'slashGoal', 'slashBoost', 'slashGrill', 'slashLearnBulb', 'rickroll']);
  const HAT_ROWS_A = Object.freeze(['....RRRRr....', '...RRrrrrrxV.', '..RRrrrrrxxwV', '.wVwwwwwwwbw.']);
  const HAT_ROWS_B = Object.freeze(['....RRRRr..V.', '...RRrrrrrxwV', '..RRrrrrrxx..', '.wVwwwwwwwbw.']);
  const HAT_CRYSTAL_ROWS = Object.freeze(['..RRr....xwV.', '.wVwwwwwwwbw.']);
  const SHELL_SNOW_STD = Object.freeze(['E..........E']);
  const SHELL_SNOW_FLAT = Object.freeze(['E...aE..E..E']);
  const CLAW_SNOW_L_STUB = Object.freeze({ rows: Object.freeze(['E']), ox: 0, oy: 5 });
  const CLAW_SNOW_R_STUB = Object.freeze({ rows: Object.freeze(['E']), ox: 15, oy: 5 });
  const CLAW_SNOW_L_OPEN = Object.freeze({ rows: Object.freeze(['E']), ox: 0, oy: 4 });
  const CLAW_SNOW_R_OPEN = Object.freeze({ rows: Object.freeze(['E']), ox: 15, oy: 4 });
  const SCARF_STD_A = Object.freeze(['.rrRryrrRrrr.', '..xxxxxxxxR..', '..........rR.', '...........y.']);
  const SCARF_STD_B = Object.freeze(['.rrRryrrRrrr.', '..xxxxxxxxRr.', '...........Ry']);
  const SCARF_SQUASH_A = Object.freeze(['.rrRryrrRrrr.', '..xxxxxxxxRy.']);
  const SCARF_SQUASH_B = Object.freeze(['.rrRryrrRrrr.', '..xxxxxxxxrRy']);

  const LAYER_CACHE = new Map();
  const cachedLayer = (key, rows, ox, oy) => {
    let hit = LAYER_CACHE.get(key);
    if (!hit) { hit = Object.freeze({ rows, ox, oy }); LAYER_CACHE.set(key, hit); }
    return hit;
  };

  function buildWinterLayers(ctx = {}) {
    if (ctx.kind !== 'clawd') return null;
    const poseKey = String(ctx.poseKey || 'idle');
    const bodyKey = String(ctx.bodyKey || 'stand');
    const body = ctx.body || null;
    const bodyTopY = Number.isFinite(body?.oy) ? body.oy : 0;
    const bodyH = Array.isArray(body?.rows) && body.rows.length ? body.rows.length : 8;
    const bodyBottomY = bodyTopY + bodyH - 1;
    const dx = bodyKey === 'leanR' ? 1 : bodyKey === 'leanL' ? -1 : 0;
    const sway = !ctx.reduced && !STATIC_POSES.has(poseKey) ? (Math.floor((Number(ctx.tickIdx) || 0) / 2) & 1) : 0;
    const layers = [];

    if (bodyKey === 'flat') layers.push(cachedLayer(`sf:${bodyTopY}`, SHELL_SNOW_FLAT, 2, bodyTopY));
    else if (bodyKey === 'squash' || bodyKey === 'squash2') layers.push(cachedLayer(`sq:${bodyTopY}`, SHELL_SNOW_STD, 2, bodyTopY));
    else layers.push(cachedLayer(`ss:${dx}:${bodyTopY}`, SHELL_SNOW_STD, 2 + dx, bodyTopY));

    if (ctx.clawLKey === 'stub' || ctx.clawLKey === 'front') layers.push(CLAW_SNOW_L_STUB);
    else if (ctx.clawLKey === 'open') layers.push(CLAW_SNOW_L_OPEN);
    if (ctx.clawRKey === 'stub' || ctx.clawRKey === 'front') layers.push(CLAW_SNOW_R_STUB);
    else if (ctx.clawRKey === 'open') layers.push(CLAW_SNOW_R_OPEN);

    if (bodyKey !== 'flat' && bodyKey !== 'peek' && bodyH >= 6) {
      const scarfY = bodyBottomY - 1;
      if (bodyH >= 8) layers.push(cachedLayer(`sc:${dx}:${scarfY}:${sway}`, sway ? SCARF_STD_B : SCARF_STD_A, 2 + dx, scarfY));
      else layers.push(cachedLayer(`scq:${scarfY}:${sway}`, sway ? SCARF_SQUASH_B : SCARF_SQUASH_A, 2, scarfY));
    }

    if (bodyKey !== 'flat' && !HAT_HIDE_POSES.has(poseKey)) {
      if (ctx.crystal) layers.push(cachedLayer(`hc:${dx}:${bodyTopY - 2}`, HAT_CRYSTAL_ROWS, 2 + dx, bodyTopY - 2));
      else layers.push(cachedLayer(`ht:${dx}:${bodyTopY - 4}:${sway}`, sway ? HAT_ROWS_B : HAT_ROWS_A, 2 + dx, bodyTopY - 4));
    }
    return layers;
  }

  // ── 5. Mascot Hop Transition Bridge ────────────────────────────────────────
  function createMascotHopBridge() {
    let activeStage = null;
    let activePhase = 'idle';
    let gen = 0;

    function resolveHopMotionProfile(opts = {}) {
      const doc = opts.doc || (typeof document !== 'undefined' ? document : null);
      const raw = String(opts.motionLevel || doc?.documentElement?.getAttribute?.('data-ag-cs-motion') || 'standard').toLowerCase();
      if (raw === 'off' || opts.reducedMotion) {
        return { mode: 'off', enabled: false, diveMs: 0, popMs: 0 };
      }
      if (raw === 'subtle') {
        return { mode: 'subtle', enabled: true, diveMs: 140, popMs: 170 };
      }
      return { mode: 'full', enabled: true, diveMs: 220, popMs: 280 };
    }

    function cancelForStage(stageEl) {
      if (stageEl && activeStage === stageEl) {
        gen += 1;
        activeStage = null;
        activePhase = 'idle';
        try { stageEl.removeAttribute?.('data-ag-mascot-hop'); } catch (_) {}
      }
    }

    function runMascotHopTransition(opts = {}) {
      const { stageEl, toAnchor, onCommitAnchor, onComplete } = opts;
      const profile = resolveHopMotionProfile(opts);
      if (!stageEl || !toAnchor) return { animated: false, reason: 'missing-target' };
      if (!profile.enabled) {
        if (isFn(onCommitAnchor)) onCommitAnchor();
        else if (isFn(toAnchor.appendChild)) toAnchor.appendChild(stageEl);
        if (isFn(onComplete)) onComplete({ completed: true, reduced: true });
        return { animated: false, reason: 'motion-disabled' };
      }
      const myGen = ++gen;
      activeStage = stageEl;
      activePhase = 'dive-flip-out';
      try { stageEl.setAttribute?.('data-ag-mascot-hop', 'dive-out'); } catch (_) {}
      setTimeout(() => {
        if (myGen !== gen) return;
        if (isFn(onCommitAnchor)) onCommitAnchor();
        else if (isFn(toAnchor.appendChild)) toAnchor.appendChild(stageEl);
        activePhase = 'hop-pop-in';
        try { stageEl.setAttribute?.('data-ag-mascot-hop', 'pop-in'); } catch (_) {}
        setTimeout(() => {
          if (myGen !== gen) return;
          activePhase = 'idle';
          activeStage = null;
          try { stageEl.removeAttribute?.('data-ag-mascot-hop'); } catch (_) {}
          if (isFn(onComplete)) onComplete({ completed: true, gen: myGen });
        }, profile.popMs);
      }, profile.diveMs);
      return { animated: true, gen: myGen, phase: activePhase, mode: profile.mode };
    }

    return {
      resolveHopMotionProfile,
      runMascotHopTransition,
      cancelForStage,
      getTransitionState: () => ({ gen, phase: activePhase, active: activePhase !== 'idle' }),
      dispose: () => { if (activeStage) cancelForStage(activeStage); },
    };
  }

  // ── 6. Holiday Snow Enhancer (Strictly Power / Streaming / Hidden / Offscreen Gated) ──
  const MAX_SNOW_PARTICLES = 64;
  function mountHolidaySnowEnhancer(opts = {}) {
    const doc = opts.doc || (typeof document !== 'undefined' ? document : null);
    const isHiddenFn = isFn(opts.isHidden) ? opts.isHidden : () => Boolean(doc?.hidden);
    const isStreamingFn = isFn(opts.isStreaming)
      ? opts.isStreaming
      : () => Boolean(doc?.documentElement?.getAttribute?.('data-ag-cs-streaming') === '1');
    const isVisibleFn = isFn(opts.isVisible) ? opts.isVisible : () => true;
    const getMotionTier = isFn(opts.getMotionTier)
      ? opts.getMotionTier
      : () => String(opts.motionTier || doc?.documentElement?.getAttribute?.('data-ag-cs-motion') || 'ultra').toLowerCase();
    const reqFrame = isFn(opts.requestFrame)
      ? opts.requestFrame
      : (cb) => (typeof requestAnimationFrame === 'function' ? requestAnimationFrame(cb) : 0);
    const cancelFrame = isFn(opts.cancelFrame)
      ? opts.cancelFrame
      : (id) => { try { if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(id); } catch (_) {} };

    const particles = [];
    let rafId = 0;
    let rafRequests = 0;
    let disposed = false;
    let lastDrawAt = 0;

    const isGated = () => {
      if (disposed) return true;
      const tier = getMotionTier();
      if (tier === 'off' || opts.reducedMotion === true) return true;
      if (isHiddenFn() || isStreamingFn() || !isVisibleFn()) return true;
      const perf = doc?.documentElement?.getAttribute?.('data-ag-cs-perf-mode') || '';
      if (perf === 'performance' || perf === 'eco') return true;
      return false;
    };

    const clearParticles = () => {
      particles.length = 0;
      if (rafId) {
        cancelFrame(rafId);
        rafId = 0;
      }
    };

    const step = (now) => {
      rafId = 0;
      if (isGated()) {
        clearParticles();
        return;
      }
      if (now - lastDrawAt >= 48) {
        lastDrawAt = now;
        for (let i = particles.length - 1; i >= 0; i -= 1) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.08;
          p.life -= 1;
          if (p.life <= 0) particles.splice(i, 1);
        }
      }
      if (particles.length > 0 && !isGated()) {
        rafRequests += 1;
        rafId = reqFrame(step);
      }
    };

    const triggerShed = (_target, cfg = {}) => {
      if (isGated()) {
        clearParticles();
        return 0;
      }
      const mode = cfg.mode || 'type';
      const count = mode === 'burst' ? 10 : 3;
      const caretRatio = Number.isFinite(Number(cfg.caretRatio)) ? Math.max(0.05, Math.min(0.95, Number(cfg.caretRatio))) : 0.5;
      for (let i = 0; i < count && particles.length < MAX_SNOW_PARTICLES; i += 1) {
        particles.push({
          x: caretRatio + (Math.random() - 0.5) * 0.08,
          y: 0.2,
          vx: (Math.random() - 0.5) * 0.01,
          vy: 0.15 + Math.random() * 0.25,
          life: mode === 'burst' ? 22 : 14,
        });
      }
      if (!rafId && particles.length > 0 && !isGated()) {
        rafRequests += 1;
        rafId = reqFrame(step);
      }
      return particles.length;
    };

    const syncPowerState = () => {
      if (isGated()) clearParticles();
    };

    const dispose = () => {
      disposed = true;
      clearParticles();
    };

    return {
      triggerShed,
      syncPowerState,
      clearParticles,
      dispose,
      getStats() {
        return {
          activeParticles: particles.length,
          rafRequests,
          gated: isGated(),
          disposed,
        };
      },
    };
  }

  const hopBridge = createMascotHopBridge();

  const bondApi = Object.freeze({
    STORAGE_KEY, EVENT_NAME, PET_SPECIES, BOND_LEVELS, CODEX_CATALOG,
    normalizeSpecies, resolveBondLevel, readSnapshot, createBondStore, mountRigBond, openCodex,
  });
  const i18nApi = Object.freeze({ LOCALES, TABLE: I18N_TABLE, t: i18nTranslate });
  const codexUiApi = Object.freeze({ STYLE_ID: CODEX_STYLE_ID, STORAGE_KEY, EVENT_NAME, PET_META, CAT_DEFS, mountCodexPanel, openCodex });
  const winterDecorApi = Object.freeze({ buildWinterLayers, HAT_HIDE_POSES, STATIC_POSES });
  const snowApi = Object.freeze({ mountHolidaySnowEnhancer, MAX_SNOW_PARTICLES });

  return Object.freeze({
    // Flattened exports for convenient Node/require consumption
    STORAGE_KEY, EVENT_NAME, PET_SPECIES, BOND_LEVELS, CODEX_CATALOG,
    normalizeSpecies, resolveBondLevel, readSnapshot, createBondStore, mountRigBond, openCodex,
    buildWinterLayers, HAT_HIDE_POSES, STATIC_POSES,
    createMascotHopBridge, mountHolidaySnowEnhancer,
    // Sub-module namespaces matching obsidian-prism globals
    bond: bondApi,
    i18n: i18nApi,
    codexUi: codexUiApi,
    winterDecor: winterDecorApi,
    hopBridge,
    snow: snowApi,
  });
});
