// Canonical 89-Item Native Micro-Interaction Catalog & 10-Slot Registry (DreamSkin Prism v5.0).
// Pure metadata + slot/widget/category resolution — zero JSX, zero Framer Motion, zero source-code export.

export const MICRO_CATEGORIES = Object.freeze(['controls', 'loaders', 'gestures', 'visuals', 'ambient']);

export const MICRO_SLOT_NAMES = Object.freeze([
  'switch',
  'tabs',
  'slider',
  'loader',
  'thoughtBar',
  'gauge',
  'actionFx',
  'statusMark',
  'overlayFx',
  'inputFx',
]);

export const MICRO_SLOT_META = Object.freeze({
  switch: Object.freeze({ id: 'switch', labelZh: '开关控件', labelEn: 'Switch Control', acceptCategories: ['controls', 'gestures'] }),
  tabs: Object.freeze({ id: 'tabs', labelZh: '分段标签', labelEn: 'Segmented Tabs', acceptCategories: ['controls'] }),
  slider: Object.freeze({ id: 'slider', labelZh: '滑块刻度', labelEn: 'Slider & Dial', acceptCategories: ['controls', 'gestures'] }),
  loader: Object.freeze({ id: 'loader', labelZh: '加载指示', labelEn: 'Loader Motion', acceptCategories: ['loaders'] }),
  thoughtBar: Object.freeze({ id: 'thoughtBar', labelZh: '思考流条', labelEn: 'Thought Stream Bar', acceptCategories: ['ambient', 'visuals', 'controls'] }),
  gauge: Object.freeze({ id: 'gauge', labelZh: '进度仪表', labelEn: 'Progress Gauge', acceptCategories: ['controls', 'visuals'] }),
  actionFx: Object.freeze({ id: 'actionFx', labelZh: '动作反馈', labelEn: 'Action Feedback', acceptCategories: ['controls', 'gestures'] }),
  statusMark: Object.freeze({ id: 'statusMark', labelZh: '状态徽标', labelEn: 'Status Mark', acceptCategories: ['ambient', 'visuals'] }),
  overlayFx: Object.freeze({ id: 'overlayFx', labelZh: '浮层提示', labelEn: 'Overlay & Tooltip', acceptCategories: ['visuals', 'ambient'] }),
  inputFx: Object.freeze({ id: 'inputFx', labelZh: '输入框动效', labelEn: 'Composer Input FX', acceptCategories: ['controls', 'ambient'] }),
});

/**
 * Glisse-inspired Liquid Glass control skin specifications (zero React / zero npm package).
 * Maps to CSS `--lg-*` custom properties and native spring physics in `motion-engine.js`.
 */
export const LIQUID_GLASS_CONTROL_SKINS = Object.freeze({
  switch: Object.freeze({
    control: 'Switch',
    variants: Object.freeze(['default', 'liquid-glass']),
    tokens: Object.freeze(['--lg-on', '--lg-off', '--lg-glass', '--lg-rim-shine', '--lg-spring-ease']),
    pressStretch: true,
  }),
  segmentedControl: Object.freeze({
    control: 'SegmentedControl',
    variants: Object.freeze(['default', 'liquid-glass']),
    tokens: Object.freeze(['--lg-glass', '--lg-blur', '--lg-rim-shine', '--lg-fill', '--lg-corner-shape']),
    pressStretch: true,
  }),
  slider: Object.freeze({
    control: 'Slider',
    variants: Object.freeze(['default', 'liquid-glass']),
    tokens: Object.freeze(['--lg-fill', '--lg-glass', '--lg-glass-bend', '--lg-rim-shine', '--lg-press-stretch']),
    pressStretch: true,
  }),
  button: Object.freeze({
    control: 'Button',
    variants: Object.freeze(['default', 'liquid-glass']),
    states: Object.freeze(['glass', 'filled', 'destructive', 'loading']),
    tokens: Object.freeze(['--lg-glass', '--lg-fill', '--lg-destructive', '--lg-foreground', '--lg-press-stretch']),
    pressStretch: true,
  }),
  navigation: Object.freeze({
    control: 'Navigation',
    surfaces: Object.freeze(['bottom-bar', 'sidebar-rail']),
    variants: Object.freeze(['default', 'liquid-glass']),
    tokens: Object.freeze(['--lg-sidebar-glass', '--lg-sidebar-selection', '--lg-blur', '--lg-rim-shine']),
    pressStretch: true,
  }),
});

function item(id, nameZh, nameEn, source, category, slot, extra = {}) {
  return Object.freeze({
    id,
    nameZh,
    nameEn,
    source,
    category,
    slot,
    supportsLiquidGlass: Boolean(extra.supportsLiquidGlass ?? (category === 'controls' || category === 'gestures')),
    widgetCapable: Boolean(extra.widgetCapable ?? (category === 'loaders' || category === 'ambient' || category === 'visuals')),
    hostMode: extra.hostMode || 'pointer-overlay',
    summaryZh: extra.summaryZh || nameZh,
    summaryEn: extra.summaryEn || nameEn,
  });
}

// 1. ui-moments 原创控件（36 项：6 核心 + 6 表单 + 6 操作 + 8 视觉 + 10 手势）
export const UI_MOMENTS_CONTROLS_36 = Object.freeze([
  // 核心控件 (6)
  item('ink-switch', '墨滴开关', 'Ink Switch', 'ui-moments', 'controls', 'switch', { supportsLiquidGlass: true, summaryZh: '打开时墨色从滑块铺满轨道，关闭时收回滑块' }),
  item('detent-dial', '刻度旋钮', 'Detent Dial', 'ui-moments', 'controls', 'slider', { supportsLiquidGlass: true, summaryZh: '指针吸附最近刻度，越过刻度数字翻动' }),
  item('hold-confirm', '长按确认', 'Hold Confirm', 'ui-moments', 'controls', 'actionFx', { supportsLiquidGlass: true, summaryZh: '按住完成高危动作，提前松手回弹重置' }),
  item('odometer-stepper', '滚轮步进器', 'Odometer Stepper', 'ui-moments', 'controls', 'inputFx', { supportsLiquidGlass: true, summaryZh: '数字沿变化方向滚动，长按加速并支持边界回弹' }),
  item('leaf-tabs', '翻页标签', 'Leaf Tabs', 'ui-moments', 'controls', 'tabs', { supportsLiquidGlass: true, summaryZh: '选中指示器像翻页一样顺着切换方向落定' }),
  item('tide-progress', '潮汐进度', 'Tide Progress', 'ui-moments', 'controls', 'gauge', { widgetCapable: true, summaryZh: '弹簧驱动液面起伏，跨水面自动切换文字对比色' }),

  // 表单控件 (6)
  item('stroke-checklist', '划线清单', 'Stroke Checklist', 'ui-moments', 'controls', 'actionFx', { summaryZh: '对勾逐笔绘制，删除线从左向右划过任务' }),
  item('pebble-rating', '石子评分', 'Pebble Rating', 'ui-moments', 'controls', 'actionFx', { summaryZh: '悬停预览石子，选定后五颗石子依次弹跳' }),
  item('notch-slider', '档位滑块', 'Notch Slider', 'ui-moments', 'controls', 'slider', { supportsLiquidGlass: true, summaryZh: '拖动时滑块变宽，当前档位标签轻盈抬起' }),
  item('strength-meter', '强度分段条', 'Strength Meter', 'ui-moments', 'controls', 'gauge', { summaryZh: '四段强度随输入填充变色，显隐图标眨眼响应' }),
  item('chip-input', '标签输入', 'Chip Input', 'ui-moments', 'controls', 'inputFx', { summaryZh: '回车生成胶囊标签，重复输入横向弹性抖动' }),
  item('plan-picker', '方案卡片', 'Plan Picker', 'ui-moments', 'controls', 'tabs', { supportsLiquidGlass: true, summaryZh: '高亮外框在方案卡片间滑动并在到达时轻微压缩' }),

  // 操作反馈 (6)
  item('copy-morph', '复制变对勾', 'Copy Morph', 'ui-moments', 'controls', 'actionFx', { supportsLiquidGlass: true, summaryZh: '复制图标变形为对勾，标签滚动提示已复制' }),
  item('like-burst', '点赞爆发', 'Like Burst', 'ui-moments', 'controls', 'actionFx', { summaryZh: '图标先压扁再回弹，迸出环形波纹与微粒火花' }),
  item('paper-plane', '纸飞机发送', 'Paper Plane', 'ui-moments', 'controls', 'actionFx', { supportsLiquidGlass: true, summaryZh: '纸飞机先向后蓄力再起飞发送，随后从左侧滑回' }),
  item('download-ring', '下载进度环', 'Download Ring', 'ui-moments', 'controls', 'actionFx', { supportsLiquidGlass: true, summaryZh: '按钮变形为环形进度指示，完成后转为对勾' }),
  item('code-shake', '校验码抖动', 'Code Shake', 'ui-moments', 'controls', 'inputFx', { summaryZh: '四格校验自动步进，错误抖动清空，正确逐格点亮' }),
  item('bell-toggle', '通知铃开关', 'Bell Toggle', 'ui-moments', 'controls', 'switch', { supportsLiquidGlass: true, summaryZh: '开启时铃铛摇摆并弹出角标，关闭时斜线划过' }),

  // 图形视觉 (8)
  item('magnet-grid', '磁吸点阵', 'Magnet Grid', 'ui-moments', 'visuals', 'overlayFx', { widgetCapable: true, summaryZh: '点阵随指针距离放大靠拢，离开后弹簧复位' }),
  item('jelly-pad', '果冻方块', 'Jelly Pad', 'ui-moments', 'visuals', 'overlayFx', { widgetCapable: true, supportsLiquidGlass: true, summaryZh: '沿拖动方向拉伸挤压，松手回弹回中央' }),
  item('hue-orbit', '色环选色', 'Hue Orbit', 'ui-moments', 'visuals', 'slider', { widgetCapable: true, summaryZh: '沿色环拖动拾色，选中色点放大并同步中心色块' }),
  item('merge-drops', '融合水滴', 'Merge Drops', 'ui-moments', 'visuals', 'overlayFx', { widgetCapable: true, summaryZh: '小水滴靠近大水滴时黏性融合，松手拉丝弹回' }),
  item('pull-cord', '拉绳灯开关', 'Pull Cord', 'ui-moments', 'visuals', 'switch', { widgetCapable: true, summaryZh: '下拉灯绳开关暖光束，松手弹簧回振' }),
  item('flip-coin', '翻转硬币', 'Flip Coin', 'ui-moments', 'visuals', 'actionFx', { widgetCapable: true, summaryZh: '硬币翻转落入日月双面，投影随高度缩放' }),
  item('ripple-pad', '涟漪画板', 'Ripple Pad', 'ui-moments', 'visuals', 'overlayFx', { widgetCapable: true, summaryZh: '按下泛起三重水波纹，长按扩大水滴与扩散半径' }),
  item('bloom-toggle', '花朵开关', 'Bloom Toggle', 'ui-moments', 'visuals', 'switch', { widgetCapable: true, summaryZh: '六片花瓣依次舒展点亮花心，再按收拢' }),

  // 手势节律 (10)
  item('swipe-confirm', '滑动确认', 'Swipe Confirm', 'ui-moments', 'gestures', 'actionFx', { supportsLiquidGlass: true, summaryZh: '拖至终点确认执行，半途松手弹簧回位' }),
  item('pull-refresh', '下拉刷新', 'Pull Refresh', 'ui-moments', 'gestures', 'loader', { summaryZh: '下拉绘制圆环，超过阈值松手触发列表落入刷新' }),
  item('elastic-string', '弹弦振动', 'Elastic String', 'ui-moments', 'gestures', 'overlayFx', { widgetCapable: true, summaryZh: '拉动弦线任意一点，松手后阻尼余振渐停' }),
  item('domino-row', '多米诺骨牌', 'Domino Row', 'ui-moments', 'gestures', 'statusMark', { widgetCapable: true, summaryZh: '七块骨牌依次倾倒，再按逆序直立回位' }),
  item('rocker-switch', '翘板开关', 'Rocker Switch', 'ui-moments', 'gestures', 'switch', { supportsLiquidGlass: true, summaryZh: '3D 透视翘板随按压倾转，按压侧渐深' }),
  item('scrub-wave', '波形拖动', 'Scrub Wave', 'ui-moments', 'gestures', 'slider', { summaryZh: '波形柱随播放头或拖动实时点亮高度' }),
  item('snap-grid', '吸附网格', 'Snap Grid', 'ui-moments', 'gestures', 'overlayFx', { summaryZh: '拖动滑块松手后弹簧吸附至最近网格单元' }),
  item('radial-menu', '扇形菜单', 'Radial Menu', 'ui-moments', 'gestures', 'overlayFx', { supportsLiquidGlass: true, summaryZh: '加号旋转为关闭符，四个操作沿圆弧扇形展开' }),
  item('step-track', '步骤轨道', 'Step Track', 'ui-moments', 'gestures', 'gauge', { summaryZh: '进度轨延伸至下一节点并触发节点轻跃' }),
  item('breath-orb', '呼吸节律球', 'Breath Orb', 'ui-moments', 'ambient', 'statusMark', { widgetCapable: true, supportsLiquidGlass: true, summaryZh: '4 秒吸呼节律起伏，外环阻尼滞后伴随' }),
]);

// 2. ui-moments 加载动效（18 项：2 原创 + 16 主题动效）
export const UI_MOMENTS_LOADERS_18 = Object.freeze([
  item('paper-fold', '纸张折叠', 'Paper Fold', 'ui-moments', 'loaders', 'loader', { widgetCapable: true, summaryZh: '三层折纸沿对角折痕依次掀起并柔和回落' }),
  item('signal-return', '信号回转', 'Signal Return', 'ui-moments', 'loaders', 'loader', { widgetCapable: true, summaryZh: '光点沿折线脉冲传至远端再沿下轨折返' }),
  item('tide-ring', '潮环加载', 'Tide Ring', 'ui-moments', 'loaders', 'loader', { widgetCapable: true, summaryZh: '旋转圆弧如潮汐涨落伸缩' }),
  item('stack-blocks', '叠块加载', 'Stack Blocks', 'ui-moments', 'loaders', 'loader', { widgetCapable: true, summaryZh: '三块方块依次落下压实，再整体右滑退场' }),
  item('metronome-dot', '节拍弹跳', 'Metronome Dot', 'ui-moments', 'loaders', 'loader', { widgetCapable: true, summaryZh: '圆点在双壁间来回撞击并产生挤压形变' }),
  item('rising-words', '浮字加载', 'Rising Words', 'ui-moments', 'loaders', 'loader', { widgetCapable: true, summaryZh: 'Loading 字母逐个错峰抬起与回落' }),
  item('dot-field', '点阵波', 'Dot Field', 'ui-moments', 'loaders', 'loader', { widgetCapable: true, summaryZh: '3×3 点阵沿对角线起伏波动' }),
  item('sand-turn', '翻转沙漏', 'Sand Turn', 'ui-moments', 'loaders', 'loader', { widgetCapable: true, summaryZh: '细沙落尽后沙漏顺滑翻转半圈' }),
  item('draft-card', '文稿骨架', 'Draft Card', 'ui-moments', 'loaders', 'loader', { widgetCapable: true, summaryZh: '高光光束扫过头像与三行文稿骨架' }),
  item('clock-hands', '时钟指针', 'Clock Hands', 'ui-moments', 'loaders', 'loader', { widgetCapable: true, summaryZh: '分针连续旋转带动时针步进与四象限刻度点亮' }),
  item('orbit-pair', '双星绕行', 'Orbit Pair', 'ui-moments', 'loaders', 'loader', { widgetCapable: true, summaryZh: '双星逆向公转，交汇瞬间收缩避让' }),
  item('level-bars', '音频电平', 'Level Bars', 'ui-moments', 'loaders', 'loader', { widgetCapable: true, summaryZh: '五根声波柱交错伸缩如实时频谱' }),
  item('square-lap', '绕方轨道', 'Square Lap', 'ui-moments', 'loaders', 'loader', { widgetCapable: true, summaryZh: '小方块沿方形边框绕行并在四角短暂停顿' }),
  item('pendulum', '物理摆锤', 'Pendulum', 'ui-moments', 'loaders', 'loader', { widgetCapable: true, summaryZh: '单摆左右荡起并在最高点优雅减速' }),
  item('nested-squares', '回字扩张', 'Nested Squares', 'ui-moments', 'loaders', 'loader', { widgetCapable: true, summaryZh: '三层同心方框由中心旋转扩张并淡出' }),
  item('gap-ring', '缺环呼吸', 'Gap Ring', 'ui-moments', 'loaders', 'loader', { widgetCapable: true, summaryZh: '虚线环旋转同时缺口呼吸式开合' }),
  item('pixel-snake', '方阵贪吃蛇', 'Pixel Snake', 'ui-moments', 'loaders', 'loader', { widgetCapable: true, summaryZh: '亮点序列在 4×4 方阵蛇形巡游' }),
  item('flip-tile', '翻滚方块', 'Flip Tile', 'ui-moments', 'loaders', 'loader', { widgetCapable: true, summaryZh: '方块先绕 X 轴再绕 Y 轴立体翻转' }),
]);

// 3. 原生零依赖弹簧重构的 35 款 Micro 微交互（命名加 rb- 前缀，零 JSX / 零 Framer Motion / 零源码导出）
export const NATIVE_SPRING_35 = Object.freeze([
  item('rb-bell-toggle', '响铃微震', 'Spring Bell Toggle', 'native-spring', 'controls', 'switch', { supportsLiquidGlass: true, summaryZh: '物理弹簧驱动铃舌摆动与角标弹跳' }),
  item('rb-branched-menu', '分支弹层菜单', 'Branched Menu', 'native-spring', 'gestures', 'overlayFx', { supportsLiquidGlass: true, summaryZh: '主触发器向子项分支平滑展开的物理菜单' }),
  item('rb-call-chip', '通话状态胶囊', 'Call Chip', 'native-spring', 'ambient', 'statusMark', { widgetCapable: true, supportsLiquidGlass: true, summaryZh: '自适应收缩/展开的语音通话声波胶囊' }),
  item('rb-code-slots', '滚轮校验格', 'Code Slots', 'native-spring', 'controls', 'inputFx', { summaryZh: '数字输入弹入与整组错误微震反馈' }),
  item('rb-comet-dial', '彗星刻度盘', 'Comet Dial', 'native-spring', 'controls', 'slider', { supportsLiquidGlass: true, summaryZh: '带拖尾光弧的阻尼旋转刻度盘' }),
  item('rb-dodge-field', '磁斥微粒场', 'Dodge Field', 'native-spring', 'visuals', 'overlayFx', { widgetCapable: true, summaryZh: '指针靠近时粒子弹性避让散开并缓步归位' }),
  item('rb-flip-card', '立体翻面卡', 'Flip Card', 'native-spring', 'visuals', 'overlayFx', { supportsLiquidGlass: true, summaryZh: '弹簧驱动 3D 翻面与高光倾斜角映射' }),
  item('rb-flying-button', '起飞发送钮', 'Flying Button', 'native-spring', 'controls', 'actionFx', { supportsLiquidGlass: true, summaryZh: '点击后矢量图标沿抛物线飞出并回落就绪' }),
  item('rb-folder-float', '悬浮文件夹', 'Folder Float', 'native-spring', 'visuals', 'overlayFx', { widgetCapable: true, supportsLiquidGlass: true, summaryZh: '悬停时文件夹封面微启并扇形浮出内部纸片' }),
  item('rb-fuse-button', '熔断确认钮', 'Fuse Button', 'native-spring', 'controls', 'actionFx', { supportsLiquidGlass: true, summaryZh: '安全双步熔断倒计时按钮与张力进度' }),
  item('rb-glide-select', '滑行选择器', 'Glide Select', 'native-spring', 'controls', 'tabs', { supportsLiquidGlass: true, summaryZh: '高亮胶囊跨选项弹性滑行与宽高自适应' }),
  item('rb-hold-button', '蓄力按压钮', 'Hold Button', 'native-spring', 'gestures', 'actionFx', { supportsLiquidGlass: true, summaryZh: '长按蓄力填充液体环，释放取消回弹' }),
  item('rb-jelly-radio', '果冻单选框', 'Jelly Radio', 'native-spring', 'controls', 'switch', { supportsLiquidGlass: true, summaryZh: '圆点切换时产生挤压-拉长-回弹果冻波形' }),
  item('rb-lattice-loader', '晶格加载器', 'Lattice Loader', 'native-spring', 'loaders', 'loader', { widgetCapable: true, summaryZh: '4×4 晶格点阵以相位差弹簧脉冲闪烁' }),
  item('rb-paper-crumple', '纸团揉皱清除', 'Paper Crumple', 'native-spring', 'gestures', 'actionFx', { summaryZh: '删除或清空时卡片沿阻尼折角向内坍缩' }),
  item('rb-peek-rating', '探头评分', 'Peek Rating', 'native-spring', 'controls', 'actionFx', { summaryZh: '悬停星级时下方表情指示器探头迎合倾斜' }),
  item('rb-prompt-bar', '灵动提示词栏', 'Prompt Bar', 'native-spring', 'ambient', 'inputFx', { supportsLiquidGlass: true, summaryZh: '聚焦时输入框边界亮起物理跟随光晕并轻柔扩张' }),
  item('rb-pulse-heart', '脉动红心', 'Pulse Heart', 'native-spring', 'visuals', 'actionFx', { widgetCapable: true, summaryZh: '双段心跳回弹与轻雾扩散圈' }),
  item('rb-refine-frame', '聚焦选框', 'Refine Frame', 'native-spring', 'visuals', 'overlayFx', { supportsLiquidGlass: true, summaryZh: '四角 L 型瞄准线随目标切换自动收缩锁定' }),
  item('rb-rubber-segment', '橡皮筋分段器', 'Rubber Segment', 'native-spring', 'controls', 'tabs', { supportsLiquidGlass: true, summaryZh: '拖动或点击时滑块先向目标拉伸再回缩归位' }),
  item('rb-scrub-field', '阻尼数值擦洗', 'Scrub Field', 'native-spring', 'gestures', 'slider', { supportsLiquidGlass: true, summaryZh: '左右拖拽标签连续调参，松手自动微阻尼停稳' }),
  item('rb-shredder', '碎纸机删除', 'Shredder', 'native-spring', 'gestures', 'actionFx', { summaryZh: '确认清理时条目切片下落退场' }),
  item('rb-slide-commit', '滑轨提交条', 'Slide Commit', 'native-spring', 'gestures', 'actionFx', { supportsLiquidGlass: true, summaryZh: '末端吸附提交胶囊，带拉伸阈值回弹' }),
  item('rb-sling-button', '弹弓发射钮', 'Sling Button', 'native-spring', 'gestures', 'actionFx', { supportsLiquidGlass: true, summaryZh: '向后拉动蓄力松手即弹射执行' }),
  item('rb-slosh-gauge', '晃动液位计', 'Slosh Gauge', 'native-spring', 'visuals', 'gauge', { widgetCapable: true, supportsLiquidGlass: true, summaryZh: '数值变化时液面倾斜晃动并伴随正弦衰减' }),
  item('rb-spring-check', '弹簧勾选框', 'Spring Check', 'native-spring', 'controls', 'switch', { supportsLiquidGlass: true, summaryZh: '外框内收与路径笔画同步弹性弹出' }),
  item('rb-squish-switch', '挤压切换开关', 'Squish Switch', 'native-spring', 'controls', 'switch', { supportsLiquidGlass: true, summaryZh: '切换瞬间滑块横纵比挤压并弹出反光高光' }),
  item('rb-status-mark', '四态状态徽章', 'Status Mark', 'native-spring', 'ambient', 'statusMark', { widgetCapable: true, supportsLiquidGlass: true, summaryZh: '成功/警告/运行/失败四态 SVG 平滑形变' }),
  item('rb-swipe-row', '左滑操作行', 'Swipe Row', 'native-spring', 'gestures', 'actionFx', { summaryZh: '列表行横向轻扫露出操作按钮与边界阻尼' }),
  item('rb-swipe-toast', '可滑走通知条', 'Swipe Toast', 'native-spring', 'ambient', 'overlayFx', { supportsLiquidGlass: true, summaryZh: '堆叠浮层通知支持上推/侧滑惯性关闭' }),
  item('rb-tear-ticket', '撕票确认卡', 'Tear Ticket', 'native-spring', 'gestures', 'actionFx', { summaryZh: '沿虚线拖动撕开票根完成确认' }),
  item('rb-thought-line', '思考流脉冲线', 'Thought Line', 'native-spring', 'ambient', 'thoughtBar', { widgetCapable: true, summaryZh: '推理思考过程中的呼吸光丝与节点节拍' }),
  item('rb-voice-pill', '声纹胶囊', 'Voice Pill', 'native-spring', 'ambient', 'statusMark', { widgetCapable: true, supportsLiquidGlass: true, summaryZh: '多频段竖条随语音强度自适应弹性伸缩' }),
  item('rb-wake-slider', '唤醒阻尼滑条', 'Wake Slider', 'native-spring', 'controls', 'slider', { supportsLiquidGlass: true, summaryZh: '指针靠近即轻柔唤醒加粗轨道并跟随手指微拉伸' }),
  item('rb-warm-tooltip', '温润浮标提示', 'Warm Tooltip', 'native-spring', 'visuals', 'overlayFx', { supportsLiquidGlass: true, summaryZh: '带轻度指向偏移与弹簧阻尼淡入的提示卡' }),
]);

export const MICRO_CATALOG_89 = Object.freeze([
  ...UI_MOMENTS_CONTROLS_36,
  ...UI_MOMENTS_LOADERS_18,
  ...NATIVE_SPRING_35,
]);

const BY_ID = new Map(MICRO_CATALOG_89.map((entry) => [entry.id, entry]));

export function getMicroById(id) {
  return BY_ID.get(String(id || '').trim()) || null;
}

export function listMicroCatalog({ source = '', category = '', slot = '', search = '', widgetOnly = false } = {}) {
  const q = String(search || '').trim().toLowerCase();
  return MICRO_CATALOG_89.filter((entry) => {
    if (source && entry.source !== source) return false;
    if (category && entry.category !== category) return false;
    if (slot && entry.slot !== slot) return false;
    if (widgetOnly && !entry.widgetCapable) return false;
    if (q) {
      const hay = `${entry.id} ${entry.nameZh} ${entry.nameEn} ${entry.summaryZh} ${entry.summaryEn}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function listSlotOptions(slotName) {
  const meta = MICRO_SLOT_META[slotName];
  if (!meta) return [];
  const exact = MICRO_CATALOG_89.filter((entry) => entry.slot === slotName);
  const byCat = MICRO_CATALOG_89.filter((entry) => entry.slot !== slotName && meta.acceptCategories.includes(entry.category));
  return [...exact, ...byCat];
}

export function listWidgetCatalog() {
  return MICRO_CATALOG_89.filter((entry) => entry.widgetCapable);
}

export function isMicroItemEnabled(id, microConfig = {}) {
  const entry = getMicroById(id);
  if (!entry) return false;
  const cfg = microConfig && typeof microConfig === 'object' ? microConfig : {};
  if (cfg.enabled === false) return false;
  const cats = cfg.categories && typeof cfg.categories === 'object' ? cfg.categories : {};
  if (cats[entry.category] === false) return false;
  const disabled = Array.isArray(cfg.disabledIds) ? cfg.disabledIds : [];
  if (disabled.includes(entry.id)) return false;
  return true;
}

export function resolveSlotAssignments(microConfig = {}) {
  const cfg = microConfig && typeof microConfig === 'object' ? microConfig : {};
  const rawSlots = cfg.microSlots && typeof cfg.microSlots === 'object' ? cfg.microSlots : {};
  const resolved = {};
  for (const slotName of MICRO_SLOT_NAMES) {
    const requestedId = String(rawSlots[slotName] || '').trim();
    const candidate = getMicroById(requestedId);
    const fallback = MICRO_CATALOG_89.find((e) => e.slot === slotName) || MICRO_CATALOG_89[0];
    const activeEntry = candidate || fallback;
    resolved[slotName] = {
      slot: slotName,
      id: activeEntry.id,
      entry: activeEntry,
      enabled: isMicroItemEnabled(activeEntry.id, cfg),
    };
  }
  return resolved;
}

export function resolveActiveWidgets(microConfig = {}) {
  const cfg = microConfig && typeof microConfig === 'object' ? microConfig : {};
  const list = Array.isArray(cfg.activeWidgets) ? cfg.activeWidgets : [];
  const prefs = cfg.widgetPrefs && typeof cfg.widgetPrefs === 'object' ? cfg.widgetPrefs : {};
  return list
    .map((id) => getMicroById(id))
    .filter((entry) => entry && isMicroItemEnabled(entry.id, cfg))
    .map((entry) => ({
      id: entry.id,
      entry,
      size: ['sm', 'md', 'lg'].includes(prefs.size) ? prefs.size : 'md',
      color: typeof prefs.color === 'string' && prefs.color ? prefs.color : 'auto',
      speed: Number.isFinite(Number(prefs.speed)) ? Math.max(0.25, Math.min(3.0, Number(prefs.speed))) : 1.0,
    }));
}

export const CATALOG_SUMMARY = Object.freeze({
  total: MICRO_CATALOG_89.length,
  uiMomentsControls: UI_MOMENTS_CONTROLS_36.length,
  uiMomentsLoaders: UI_MOMENTS_LOADERS_18.length,
  nativeSpring: NATIVE_SPRING_35.length,
  slotsCount: MICRO_SLOT_NAMES.length,
  sourceExportSupported: false,
});
