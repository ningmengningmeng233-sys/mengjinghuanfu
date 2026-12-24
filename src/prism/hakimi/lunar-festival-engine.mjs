/**
 * DreamSkin Prism v5.0 — Hakimi Lunar Calendar, Festival, Meal, Quota & 5-Locale Engine
 * Zero external npm dependencies.
 * - Uses built-in ICU `Intl.DateTimeFormat('en-u-ca-chinese')` for Chinese Lunar calendar
 * - Detects 10 traditional/solar festivals + 4 seasons
 * - 6-tier quota/balance reaction selector (`bal_full` .. `bal_zero`)
 * - 5-locale UI strings (`zh-CN`, `zh-TW`, `en`, `ja`, `ko`)
 */

export const HAKIMI_LOCALES = Object.freeze(['zh-CN', 'zh-TW', 'en', 'ja', 'ko']);

export const HAKIMI_FESTIVALS = Object.freeze({
  spring_festival: Object.freeze({
    id: 'spring_festival',
    kind: 'festival',
    icon: '🧧',
    names: Object.freeze({ 'zh-CN': '春节', 'zh-TW': '春節', en: 'Spring Festival', ja: '春節', ko: '춘절' }),
    clips: Object.freeze(['sea_lion_dance', 'sea_hongbao', 'sea_fu', 'sea_niangao', 'fireworks', 'sea_dumpling']),
  }),
  lantern: Object.freeze({
    id: 'lantern',
    kind: 'festival',
    icon: '🏮',
    names: Object.freeze({ 'zh-CN': '元宵', 'zh-TW': '元宵', en: 'Lantern Festival', ja: '元宵節', ko: '정월대보름' }),
    clips: Object.freeze(['sea_tangyuan', 'sea_sky_lantern', 'fireworks', 'sea_lion_dance']),
  }),
  qingming: Object.freeze({
    id: 'qingming',
    kind: 'festival',
    icon: '🍡',
    names: Object.freeze({ 'zh-CN': '清明', 'zh-TW': '清明', en: 'Qingming', ja: '清明', ko: '청명' }),
    clips: Object.freeze(['sea_qingtuan', 'play_kite', 'play_butterflies']),
  }),
  dragon_boat: Object.freeze({
    id: 'dragon_boat',
    kind: 'festival',
    icon: '🐉',
    names: Object.freeze({ 'zh-CN': '端午', 'zh-TW': '端午', en: 'Dragon Boat', ja: '端午', ko: '단오' }),
    clips: Object.freeze(['sea_zongzi', 'sea_river_lantern', 'act_fan']),
  }),
  qixi: Object.freeze({
    id: 'qixi',
    kind: 'festival',
    icon: '💖',
    names: Object.freeze({ 'zh-CN': '七夕', 'zh-TW': '七夕', en: 'Qixi', ja: '七夕', ko: '칠석' }),
    clips: Object.freeze(['sea_qixi', 'sea_river_lantern', 'play_gemini_stars', 'play_magic_flower']),
  }),
  mid_autumn: Object.freeze({
    id: 'mid_autumn',
    kind: 'festival',
    icon: '🥮',
    names: Object.freeze({ 'zh-CN': '中秋', 'zh-TW': '中秋', en: 'Mid-Autumn', ja: '中秋', ko: '추석' }),
    clips: Object.freeze(['sea_mooncake', 'sea_sky_lantern', 'play_swing', 'sea_river_lantern']),
  }),
  chongyang: Object.freeze({
    id: 'chongyang',
    kind: 'festival',
    icon: '🌼',
    names: Object.freeze({ 'zh-CN': '重阳', 'zh-TW': '重陽', en: 'Double Ninth', ja: '重陽', ko: '중양절' }),
    clips: Object.freeze(['sea_chongyang', 'sea_chrysanthemum', 'sea_leaves', 'eat_crab']),
  }),
  laba: Object.freeze({
    id: 'laba',
    kind: 'festival',
    icon: '🥣',
    names: Object.freeze({ 'zh-CN': '腊八', 'zh-TW': '臘八', en: 'Laba', ja: '臘八', ko: '납팔절' }),
    clips: Object.freeze(['sea_laba', 'sea_dumpling', 'eat_hotpot', 'sea_snowman']),
  }),
  halloween: Object.freeze({
    id: 'halloween',
    kind: 'festival',
    icon: '🎃',
    names: Object.freeze({ 'zh-CN': '万圣', 'zh-TW': '萬聖', en: 'Halloween', ja: 'ハロウィン', ko: '할로윈' }),
    clips: Object.freeze(['sea_pumpkin', 'sea_ghost', 'play_dove', 'play_cards']),
  }),
  christmas: Object.freeze({
    id: 'christmas',
    kind: 'festival',
    icon: '🎄',
    names: Object.freeze({ 'zh-CN': '圣诞', 'zh-TW': '聖誕', en: 'Christmas', ja: 'クリスマス', ko: '크리스마스' }),
    clips: Object.freeze(['sea_christmas', 'sea_snowman', 'play_gift', 'fireworks']),
  }),
  spring: Object.freeze({
    id: 'spring',
    kind: 'season',
    icon: '🌸',
    names: Object.freeze({ 'zh-CN': '春', 'zh-TW': '春', en: 'Spring', ja: '春', ko: '봄' }),
    clips: Object.freeze(['play_kite', 'play_butterflies', 'play_magic_flower', 'sea_qingtuan']),
  }),
  summer: Object.freeze({
    id: 'summer',
    kind: 'season',
    icon: '🍉',
    names: Object.freeze({ 'zh-CN': '夏', 'zh-TW': '夏', en: 'Summer', ja: '夏', ko: '여름' }),
    clips: Object.freeze(['eat_watermelon', 'eat_icecream', 'play_watergun', 'act_fan']),
  }),
  autumn: Object.freeze({
    id: 'autumn',
    kind: 'season',
    icon: '🍁',
    names: Object.freeze({ 'zh-CN': '秋', 'zh-TW': '秋', en: 'Autumn', ja: '秋', ko: '가을' }),
    clips: Object.freeze(['sea_leaves', 'eat_crab', 'sea_chrysanthemum', 'sea_mooncake']),
  }),
  winter: Object.freeze({
    id: 'winter',
    kind: 'season',
    icon: '⛄',
    names: Object.freeze({ 'zh-CN': '冬', 'zh-TW': '冬', en: 'Winter', ja: '冬', ko: '겨울' }),
    clips: Object.freeze(['sea_snowman', 'eat_hotpot', 'eat_tanghulu', 'sea_dumpling']),
  }),
});

const QUOTA_TIERS = Object.freeze([
  Object.freeze({
    minPct: 85,
    clip: 'bal_full',
    tier: 'full',
    icon: '💰',
    sound: 'palm',
    sfx: null,
    fallback: 'work_success',
    labels: Object.freeze({
      'zh-CN': '余额满溢',
      'zh-TW': '餘額滿溢',
      en: 'Quota Full',
      ja: '残量たっぷり',
      ko: '잔여량 가득',
    }),
    lines: Object.freeze({
      'zh-CN': '💰 额度满到溢出来啦！今天可以放肆思考随便问~',
      'zh-TW': '💰 額度滿到溢出來啦！今天可以放肆思考隨便問~',
      en: '💰 Quota is overflowing! Think big and ask away today~',
      ja: '💰 クォータ満タン！今日は思いっきり質問してね〜',
      ko: '💰 할당량이 넘쳐나요! 오늘 마음껏 질문해 보세요~',
    }),
  }),
  Object.freeze({
    minPct: 65,
    clip: 'bal_jingling',
    tier: 'jingling',
    icon: '🪙',
    sound: 'nya',
    sfx: null,
    fallback: 'click_happy',
    labels: Object.freeze({
      'zh-CN': '金袋叮当',
      'zh-TW': '金袋叮噹',
      en: 'Quota Plenty',
      ja: '残量ゆとり',
      ko: '잔여량 넉넉',
    }),
    lines: Object.freeze({
      'zh-CN': '🪙 钱袋叮当作响，额度还非常充裕哦！',
      'zh-TW': '🪙 錢袋叮噹作響，額度還非常充裕哦！',
      en: '🪙 Coins jingling—plenty of quota left!',
      ja: '🪙 コインがちゃりん♪ 残量はまだまだ余裕だよ！',
      ko: '🪙 동전이 딸랑딸랑~ 할당량이 아직 아주 넉넉해요!',
    }),
  }),
  Object.freeze({
    minPct: 40,
    clip: 'bal_normal',
    tier: 'normal',
    icon: '👛',
    sound: null,
    sfx: 'penguinCoin',
    fallback: 'click_wave',
    labels: Object.freeze({
      'zh-CN': '钱袋如常',
      'zh-TW': '錢袋如常',
      en: 'Quota Steady',
      ja: '残量ふつう',
      ko: '잔여량 안정',
    }),
    lines: Object.freeze({
      'zh-CN': '👛 额度稳健在线，按正常节奏继续推进吧~',
      'zh-TW': '👛 額度穩健在線，按正常節奏繼續推進吧~',
      en: '👛 Quota is steady—keep cruising at your pace~',
      ja: '👛 残量は安定してるよ、いつものペースで進めよう〜',
      ko: '👛 할당량이 안정적이에요, 평소 속도로 이어가요~',
    }),
  }),
  Object.freeze({
    minPct: 20,
    clip: 'bal_frown',
    tier: 'frown',
    icon: '🤨',
    sound: null,
    sfx: 'dizzyWhirl',
    fallback: 'work_think',
    labels: Object.freeze({
      'zh-CN': '数金皱眉',
      'zh-TW': '數金皺眉',
      en: 'Quota Low-ish',
      ja: '残量やや少なめ',
      ko: '잔여량 주의',
    }),
    lines: Object.freeze({
      'zh-CN': '🤨 唔… 数了数额度快见半了，挑重点问题问哦',
      'zh-TW': '🤨 唔… 數了數額度快見半了，挑重點問題問哦',
      en: '🤨 Hmm… quota is running low, focus on key questions!',
      ja: '🤨 うーん… 残量が減ってきたよ、大事な質問に絞ろうね',
      ko: '🤨 음… 할당량이 줄어들고 있어요, 핵심 질문 위주로 가요',
    }),
  }),
  Object.freeze({
    minPct: 1,
    clip: 'bal_empty',
    tier: 'empty',
    icon: '💨',
    sound: 'alert',
    sfx: null,
    fallback: 'work_error',
    labels: Object.freeze({
      'zh-CN': '袋空如洗',
      'zh-TW': '袋空如洗',
      en: 'Quota Critical',
      ja: '残量ピンチ',
      ko: '잔여량 임박',
    }),
    lines: Object.freeze({
      'zh-CN': '💨 袋子快见底啦！精打细算等刷新吧~',
      'zh-TW': '💨 袋子快見底啦！精打細算等重新整理吧~',
      en: '💨 Pouch is nearly empty! Save every token until reset~',
      ja: '💨 もうすぐ空っぽ！回復まで節約していこうね〜',
      ko: '💨 주머니가 거의 비었어요! 초기화까지 아껴 써요~',
    }),
  }),
  Object.freeze({
    minPct: -Infinity,
    clip: 'bal_zero',
    tier: 'zero',
    icon: '👻',
    sound: 'hiss',
    sfx: null,
    fallback: 'work_error',
    labels: Object.freeze({
      'zh-CN': '分文不剩',
      'zh-TW': '分文不剩',
      en: 'Quota Zero',
      ja: '残量ゼロ',
      ko: '잔여량 소진',
    }),
    lines: Object.freeze({
      'zh-CN': '👻 额度彻底清零魂都要飘出来了… 等 CD 恢复吧！',
      'zh-TW': '👻 額度徹底清零魂都要飄出來了… 等 CD 恢復吧！',
      en: '👻 Quota hit zero—my soul is floating out… wait for cooldown!',
      ja: '👻 残量ゼロで魂が抜けそう… クールダウン回復を待とう！',
      ko: '👻 할당량이 0이 되어 영혼이 빠져나가요… 회복을 기다려요!',
    }),
  }),
]);

const I18N_PACK = Object.freeze({
  'zh-CN': Object.freeze({
    locale: 'zh-CN',
    petName: '哈基米',
    docTitle: '哈基米桌宠',
    tabs: Object.freeze({ care: '养成', play: '互动', eggs: '彩蛋', wallpaper: '主题', shortcuts: '快捷', settings: '设置' }),
    materials: Object.freeze({ crystal: '晶曜', velvet: '丝绒', aurora: '极光', daylight: '星昼浅瓷' }),
    dock: Object.freeze({
      menu: '打开控制面板',
      quota: '查看 Token 剩余额度',
      feed: '抛掷星光零食',
      wand: '逗猫星光棒',
      dim: '切换背景亮度',
      perch: '趴在输入框上方',
      dock: '贴回窗口角落',
      close: '隐藏桌宠',
    }),
    greetings: Object.freeze({
      morning: '早安喵~ 今天也要一起写出零 Bug 的代码✦',
      afternoon: '午后星光刚刚好，来口小鱼干继续推进吧~',
      evening: '傍晚微风拂过屏幕，辛苦啦搭档♥',
      night: '夜深星轨安静，本喵陪你守着光标哦🌙',
    }),
    pack106: Object.freeze({
      installed: '106 动作扩展包已就绪',
      missing: '按需下载 106 动作扩展包',
      downloading: '正在下载 106 动作扩展包…',
    }),
  }),
  'zh-TW': Object.freeze({
    locale: 'zh-TW',
    petName: '哈基米',
    docTitle: '哈基米桌寵',
    tabs: Object.freeze({ care: '養成', play: '互動', eggs: '彩蛋', wallpaper: '主題', shortcuts: '快捷', settings: '設定' }),
    materials: Object.freeze({ crystal: '晶曜', velvet: '絲絨', aurora: '極光', daylight: '星晝淺瓷' }),
    dock: Object.freeze({
      menu: '開啟控制面板',
      quota: '檢視 Token 剩餘額度',
      feed: '拋擲星光零食',
      wand: '逗貓星光棒',
      dim: '切換背景亮度',
      perch: '趴在輸入框上方',
      dock: '貼回視窗角落',
      close: '隱藏桌寵',
    }),
    greetings: Object.freeze({
      morning: '早安喵~ 今天也要一起寫出零 Bug 的程式碼✦',
      afternoon: '午後星光剛剛好，來口小魚乾繼續推進吧~',
      evening: '傍晚微風拂過螢幕，辛苦啦搭檔♥',
      night: '夜深星軌安靜，本喵陪你守著游標哦🌙',
    }),
    pack106: Object.freeze({
      installed: '106 動作擴充包已就緒',
      missing: '按需下載 106 動作擴充包',
      downloading: '正在下載 106 動作擴充包…',
    }),
  }),
  en: Object.freeze({
    locale: 'en',
    petName: 'Hakimi',
    docTitle: 'Hakimi Desktop Pet',
    tabs: Object.freeze({ care: 'Care', play: 'Play', eggs: 'Eggs', wallpaper: 'Theme', shortcuts: 'Quick', settings: 'Settings' }),
    materials: Object.freeze({ crystal: 'Crystal', velvet: 'Velvet', aurora: 'Aurora', daylight: 'Daylight' }),
    dock: Object.freeze({
      menu: 'Open control panel',
      quota: 'Check remaining token quota',
      feed: 'Toss starlight snack',
      wand: 'Starlight cat wand',
      dim: 'Cycle backdrop brightness',
      perch: 'Perch above composer',
      dock: 'Dock to corner',
      close: 'Hide pet',
    }),
    greetings: Object.freeze({
      morning: 'Good morning~ Ready to ship bug-free code today✦',
      afternoon: 'Starlight afternoon! Grab a snack and keep rolling~',
      evening: 'Evening breeze across the glass—great work today♥',
      night: 'Quiet midnight orbit—keeping watch by your cursor🌙',
    }),
    pack106: Object.freeze({
      installed: '106-Action Expansion Pack ready',
      missing: 'Download 106-Action Pack on demand',
      downloading: 'Downloading 106-Action Pack…',
    }),
  }),
  ja: Object.freeze({
    locale: 'ja',
    petName: 'ハキミ',
    docTitle: 'ハキミ デスクトップペット',
    tabs: Object.freeze({ care: '育成', play: '交流', eggs: '小ネタ', wallpaper: 'テーマ', shortcuts: '短縮', settings: '設定' }),
    materials: Object.freeze({ crystal: '晶曜', velvet: 'ベルベット', aurora: 'オーロラ', daylight: '星昼セラミック' }),
    dock: Object.freeze({
      menu: 'コントロールパネルを開く',
      quota: 'Token 残量を確認',
      feed: '星光おやつをあげる',
      wand: 'ねこじゃらし光棒',
      dim: '背景の明るさを切替',
      perch: '入力欄の上にちょこんと乗る',
      dock: 'ウィンドウの隅へ戻る',
      close: 'ペットを隠す',
    }),
    greetings: Object.freeze({
      morning: 'おはよう〜 今日もバグゼロ目指してがんばろう✦',
      afternoon: '午後の星明かりがちょうどいいね、おやつ食べつつ進めよう〜',
      evening: '夕方だね、今日もおつかれさま相棒♥',
      night: '静かな深夜の軌道、カーソルのそばで見守ってるよ🌙',
    }),
    pack106: Object.freeze({
      installed: '106アクション拡張パック導入済み',
      missing: '106アクション拡張パックを取得',
      downloading: '106アクション拡張パックをダウンロード中…',
    }),
  }),
  ko: Object.freeze({
    locale: 'ko',
    petName: '하키미',
    docTitle: '하키미 데스크톱 펫',
    tabs: Object.freeze({ care: '육성', play: '교감', eggs: '이스터에그', wallpaper: '테마', shortcuts: '단축키', settings: '설정' }),
    materials: Object.freeze({ crystal: '크리스탈', velvet: '벨벳', aurora: '오로라', daylight: '성주 세라믹' }),
    dock: Object.freeze({
      menu: '제어 패널 열기',
      quota: '남은 토큰 할당량 확인',
      feed: '별빛 간식 던지기',
      wand: '별빛 낚싯대',
      dim: '배경 밝기 전환',
      perch: '입력창 위에 앉기',
      dock: '창 모서리로 복귀',
      close: '펫 숨기기',
    }),
    greetings: Object.freeze({
      morning: '좋은 아침이에요~ 오늘도 버그 없는 코드 써봐요✦',
      afternoon: '오후 별빛이 딱 좋아요, 간식 먹으면서 이어가요~',
      evening: '저녁 바람이 스치는 시간, 오늘도 수고했어요♥',
      night: '고요한 심야 궤도, 커서 곁을 지켜줄게요🌙',
    }),
    pack106: Object.freeze({
      installed: '106 액션 확장팩 설치 완료',
      missing: '106 액션 확장팩 필요 시 다운로드',
      downloading: '106 액션 확장팩 다운로드 중…',
    }),
  }),
});

let cachedLunarFmt;
function getLunarParts(date = new Date()) {
  if (cachedLunarFmt === undefined) {
    try {
      const fmt = new Intl.DateTimeFormat('en-u-ca-chinese', {
        month: 'numeric',
        day: 'numeric',
        year: 'numeric',
      });
      cachedLunarFmt = fmt.resolvedOptions().calendar === 'chinese' ? fmt : null;
    } catch {
      cachedLunarFmt = null;
    }
  }
  if (!cachedLunarFmt) return null;
  try {
    const parts = cachedLunarFmt.formatToParts(date);
    const rawM = parts.find((p) => p.type === 'month')?.value || '';
    const rawD = parts.find((p) => p.type === 'day')?.value || '';
    const m = parseInt(rawM, 10);
    const d = parseInt(rawD, 10);
    if (!Number.isFinite(m) || !Number.isFinite(d)) return null;
    const isLeap = /bis/i.test(rawM);
    return { month: isLeap ? -m : m, day: d, isLeap };
  } catch {
    return null;
  }
}

function normalizeDate(input) {
  if (input instanceof Date && Number.isFinite(input.getTime())) return input;
  const parsed = new Date(input ?? Date.now());
  return Number.isFinite(parsed.getTime()) ? parsed : new Date();
}

export function normalizeHakimiLocale(locale = 'zh-CN') {
  const s = String(locale || 'zh-CN').trim();
  if (HAKIMI_LOCALES.includes(s)) return s;
  const lower = s.toLowerCase();
  if (lower.startsWith('zh-tw') || lower.startsWith('zh-hk') || lower.startsWith('zh-hant')) return 'zh-TW';
  if (lower.startsWith('zh')) return 'zh-CN';
  if (lower.startsWith('ja')) return 'ja';
  if (lower.startsWith('ko')) return 'ko';
  if (lower.startsWith('en')) return 'en';
  return 'zh-CN';
}

export function getHakimiI18nStrings(locale = 'zh-CN') {
  const norm = normalizeHakimiLocale(locale);
  return I18N_PACK[norm] || I18N_PACK['zh-CN'];
}

/**
 * Detects the active Chinese Lunar / Solar festival or current season.
 */
export function detectHakimiFestival(date = new Date()) {
  const dObj = normalizeDate(date);
  const m = dObj.getMonth() + 1;
  const d = dObj.getDate();
  const lunar = getLunarParts(dObj);

  let id = null;
  if (lunar && lunar.month > 0) {
    const lm = lunar.month;
    const ld = lunar.day;
    if ((lm === 12 && ld >= 28) || (lm === 1 && ld <= 7)) id = 'spring_festival';
    else if (lm === 1 && ld >= 13 && ld <= 16) id = 'lantern';
    else if (lm === 5 && ld >= 3 && ld <= 6) id = 'dragon_boat';
    else if (lm === 7 && ld >= 6 && ld <= 8) id = 'qixi';
    else if (lm === 8 && ld >= 13 && ld <= 16) id = 'mid_autumn';
    else if (lm === 9 && ld >= 8 && ld <= 10) id = 'chongyang';
    else if (lm === 12 && ld >= 7 && ld <= 9) id = 'laba';
  }

  if (!id) {
    if (m === 1 && d <= 3) id = 'spring_festival';
    else if (m === 4 && d >= 3 && d <= 6) id = 'qingming';
    else if ((m === 10 && d >= 28) || (m === 11 && d <= 1)) id = 'halloween';
    else if (m === 12 && d >= 21 && d <= 23) id = 'laba';
    else if (m === 12 && d >= 24 && d <= 26) id = 'christmas';
  }

  const seasonId =
    m >= 3 && m <= 5 ? 'spring'
      : m >= 6 && m <= 8 ? 'summer'
        : m >= 9 && m <= 11 ? 'autumn'
          : 'winter';

  const resolvedId = id || seasonId;
  const def = HAKIMI_FESTIVALS[resolvedId];
  return {
    id: def.id,
    kind: def.kind,
    isFestival: def.kind === 'festival',
    season: seasonId,
    icon: def.icon,
    label: def.names['zh-CN'],
    names: def.names,
    clips: [...def.clips],
    lunar: lunar ? { month: Math.abs(lunar.month), day: lunar.day, isLeap: lunar.isLeap } : null,
    solar: { year: dObj.getFullYear(), month: m, day: d },
  };
}

/**
 * Picks a contextual meal clip based on hour-of-day and hunger level.
 */
export function pickHakimiMealClip(date = new Date(), hunger = 60) {
  const dObj = normalizeDate(date);
  const h = dObj.getHours();
  const clampedHunger = Math.max(0, Math.min(100, Number(hunger) || 60));

  let slot = 'snack';
  let candidates;
  if (h >= 6 && h <= 10) {
    slot = 'breakfast';
    candidates = ['eat_breakfast', 'eat_snack', 'eat_token'];
  } else if (h >= 11 && h <= 14) {
    slot = 'lunch';
    candidates = ['eat_lunch', 'eat_rice', 'eat_noodles', 'eat_token'];
  } else if (h >= 17 && h <= 21) {
    slot = 'dinner';
    candidates = ['eat_dinner', 'eat_hotpot', 'eat_noodles', 'eat_rice', 'eat_token'];
  } else {
    slot = 'snack';
    candidates = ['eat_snack', 'eat_tanghulu', 'eat_icecream', 'eat_token'];
  }

  const urgent = clampedHunger < 35;
  return {
    clip: urgent ? candidates[0] : candidates[Math.min(candidates.length - 1, Math.floor((dObj.getMinutes() / 60) * candidates.length))],
    slot,
    urgent,
    hunger: clampedHunger,
    candidates,
    fallback: 'eat_token',
    sound: 'nom',
  };
}

/**
 * Maps a 0..100 remaining quota percentage to one of the 6 Hakimi balance tiers.
 */
export function pickHakimiQuotaClip(pct, locale = 'zh-CN') {
  const normLocale = normalizeHakimiLocale(locale);
  const numeric = Number(pct);
  const clamped = Number.isFinite(numeric) ? Math.max(0, Math.min(100, numeric)) : 100;
  const hit = QUOTA_TIERS.find((t) => clamped >= t.minPct) || QUOTA_TIERS[QUOTA_TIERS.length - 1];
  return {
    clip: hit.clip,
    tier: hit.tier,
    pct: clamped,
    icon: hit.icon,
    sound: hit.sound,
    sfx: hit.sfx,
    fallback: hit.fallback,
    label: hit.labels[normLocale] || hit.labels['zh-CN'],
    line: hit.lines[normLocale] || hit.lines['zh-CN'],
  };
}

/**
 * Aggregated lunar, festival, meal, quota, and i18n status payload for API/UI.
 */
export function getHakimiLunarStatus({ date = new Date(), quotaPct = 100, locale = 'zh-CN', hunger = 60 } = {}) {
  const dObj = normalizeDate(date);
  const normLocale = normalizeHakimiLocale(locale);
  const festival = detectHakimiFestival(dObj);
  const meal = pickHakimiMealClip(dObj, hunger);
  const quota = pickHakimiQuotaClip(quotaPct, normLocale);
  const i18n = getHakimiI18nStrings(normLocale);
  const h = dObj.getHours();
  const greeting =
    h >= 5 && h < 12 ? i18n.greetings.morning
      : h >= 12 && h < 18 ? i18n.greetings.afternoon
        : h >= 18 && h < 23 ? i18n.greetings.evening
          : i18n.greetings.night;

  return {
    locale: normLocale,
    festival: {
      ...festival,
      localizedName: festival.names[normLocale] || festival.label,
    },
    meal,
    quota,
    greeting,
    i18n,
  };
}
