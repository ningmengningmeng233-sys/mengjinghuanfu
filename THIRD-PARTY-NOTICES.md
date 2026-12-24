# Third-Party Notices

本项目（DreamSkin Prism v5.0+）复用了以下开源项目的代码、数据或设计理念。由于合并并跨平台适配了 **Obsidian Prism**（`GPL-3.0-only`）的光学渲染、工作台通道与像素桌宠引擎，本项目整体及派生分发遵循 **GNU General Public License v3.0 (`GPL-3.0-only`)**（见根目录 [`LICENSE`](./LICENSE)），并完整保留以下全部上游版权与许可声明。

## 1. RMvdesi/obsidian-prism（v1.1.0-beta.6, GPL-3.0-only, Copyright (C) 2026 RMvdesi）
https://github.com/RMvdesi/obsidian-prism
- DreamSkin Prism v5.0+ 全量吸收并模块化跨平台适配了 `obsidian-prism`（同步至 `v1.1.0-beta.6`）核心能力：
  - 光学与渲染内核：`motion-engine.js`（4 档弹簧物理编排）、`prism-rim-canvas.js`（300Hz GPU Canvas 虹彩棱镜流光边框）、`ripple-core.js`（WebGL2 / 2D 地平线氛围光晕与交互字符矩阵波纹场）、`smooth-caret.js`、`animated-icons.js`、`optics-tokens`（13-stop 三次贝塞尔熔融 Scrim、128×128 0fps 静态蓝噪声 Blue Noise、APCA Lc 动态阅读护眼透明度、Admire 欣赏模式）
  - 主题与桌面生态：`Daylight Crystal`（日光水晶）与 `Warm Alabaster`（暖雪花石膏）双浅色瓷感主题、`dual-mascot-rig.js`（保留提交 `73db54d` 自研双猫自主待机小剧场增强并移除 `localStorage` 读写）、`mascot-bond` / `mascot-winter-decor` / `holiday-snow`
  - 全工作台通道（`Ch2~Ch26`）：Omni 文件浏览器、Sidebar Studio、Thought Stream Translator、Inline Diff、Vial Core & `⚡` 路由徽章（含 `PR #449` 被动配额重置圆点对齐与 `telemetryVialMode` 状态保持、`#443` `>6h` 周额度重置时间窗口分界校准、`#406` 切号 `quotaEpoch / quotaSince` 延迟回包隔离防串号）、水晶推理条（`crystal-prism-core.js`）、Workbench 增强（含 `PR #368` / `PR #376` / `PR #445` Prism Dock 堆叠徽标自动换行防裁切、Context Guard 实时重采样与嵌套 `restoredFromHistory` 拦截、`visual-accents` 零强制回流防护与双色调权限图标自愈）、`/btw` 旁路对话与四分区精选右键菜单（含 Antigravity `2.41.1+` `/btw` 标签页作用域收敛与独立输入框粘贴/清空动作）、Project Partitions、Side Panel Vertical Tabs、Custom Assets & 终端字体同步、Unified Prism Dock、Prompt Enhancer、Composer Drafts、Host Perf & `GOMEMLIMIT` 守护、`conv-aura`、`stream-choreography`、`usage-core`、以及 Antigravity `2.37~2.41+` 弹性回退选择器链、侧栏自动化徽标悬停遮罩、`"Instructions and tools"` 上下文项适配与 `data-browser-hole` 避让（落地于 `src/adapters/antigravity/parts-map.json` 与 `src/adapters/antigravity/extra.css`）。

## 2. 0DNANCY/agy-claude-style（v5.0.2+ #49/#46, MIT, Copyright (c) 2026 0DNANCY）
https://github.com/0DNANCY/agy-claude-style
- 光学主题基础、4 档弹簧基础、WebGL2 地平线光场与像素桌宠基础，以及 `v5.0.2+` 最新修复同步（`#49` Windows `file:///c%3A/...` 百分号编码盘符冒号解码修复、`#46` 扩展快捷栏固定星标 SVG 未变化时跳过重复重建）。

## 3. LLYSH-HANNARI/antigravity-Codex-Claude-effort-slider（MIT）
- 推理强度滑条（Effort Slider）样式与交互基础（同步承接自 `obsidian-prism` 与 `agy-capsule` 上游致谢）。

## 4. wp3171216237/dsh-TUI（MIT, Copyright (c) 2026 chimney / @wp3171216237）
- Deepy 蓝鲸桌宠配色与喷水形态参考。

## 5. nkjDSLcvanv/antigravity-codex-theme（v1.6.2, MIT）
https://github.com/nkjDSLcvanv/antigravity-codex-theme
- 全量吸收其 `v1.6.2` 核心模块架构与实现理念：Codex 昼夜纯白/炭灰主题（`10-light-codex.css` / `20-dark-codex.css`）与三区系统字体扫描、2,400+ 词条及 Electron 原生右键菜单 `WeakMap` 原地汉化拦截架构（`60-i18n-engine.js`）、侧栏与面板 `5h/7d` 6×6 模型额度条、182 天只读 SQLite 用量分析大屏（含分叉去重、子代理归并、SSH Remote 只读脱敏采集）、实时四态状态栏与分屏多模型拆分、侧栏活动视图（`Ctrl+Alt+U` 两行预览）、`agy` CLI 输入框下一句预测与防子进程泄漏清理、防死锁/缩放快捷键/原生设置页嵌入及 `core.prev/` 安全热更新回滚。

## 6. ui-moments（MIT）
- 吸收其 36 款零依赖原创物理交互控件与 18 款原创可调参加载动效设计实现（跳过外围展示壳与第三方 UI 库），并吸收其 `4× CPU` 降速压测与离屏暂停性能标准。

## 7. DavidHDev/react-bits · Micro（MIT + Commons Clause v1.0）
- **仅作 35 种微交互（`rb-*`）UX 与弹簧动效灵感原型参考**。
- **零源码拷贝与零再分发声明**：本项目**未复制任何原版 React / Framer Motion JSX 源码**，**不提供**任何组件源码导出或独立组件库再分发功能；全部 35 种微交互体验均基于主仓自有零依赖物理弹簧内核 `src/prism/optical/motion-engine.js` 独立原生重构。

## 8. Lumidarin/agy-capsule（v1.11.1, MIT）
https://github.com/Lumidarin/agy-capsule
- 模块化解耦吸收其 `v1.11.1` 核心能力：右侧对话时间轴（`conversation_timeline`）与单条气泡标色同步（`bubble_colors`）、新对话启动面板（`launch_panel`，含按天轮换问候语、匀速消耗参考刻度线、53 周活动图与四角图文分割）、底栏精细可观测胶囊（缓存过期黄红倒计时、四段上下文明细、三色速度动效点、全对话加权均值±标准差、第三胶囊请求失败与首字排队分段告警）、增强模型菜单、只读 `?mode=ro&immutable=1` + 闲置闭库 + 读前/读后 DB/WAL 双指纹 SQLite 策略、14 天/12 周/12 月模型堆叠柱状图、双语/双字体分离与面板交互规范、多态输入框桌宠引擎与 Windows 独立透明桌面悬浮桌宠架构。
- **美术版权与零素材再分发声明**：原帖明确注明其 Gemini 娘像素猫美术形象版权归原作者 `@ZipZipPipe`（https://space.bilibili.com/4168597 ）所有。本项目**严禁且未打包、未分发任何 `@ZipZipPipe` 的专有像素猫美术素材**，多态桌宠引擎默认仅展示主仓已有合规自绘/开源精灵形象，并支持用户自行绑定本地图片/GIF/APNG/WebP。

## 9. @小月月horiuchi（推理条样式与 3D 动效引擎致谢）
- 感谢 `@小月月horiuchi` 开源的推理条样式与 3D 动效引擎（Bilibili: `BV1Krs363EAu`），用于本项目的推理滑条多模型系专属主题与 9 种指挥舱 3D 动效风格实现参考。

## 10. RMvdesi/prism-periodic-console（All Rights Reserved，视觉设计出处声明）
- 3D 元素周期表键盘模型选择器（`periodic-picker`）的视觉与交互设计出处归属 `RMvdesi/prism-periodic-console`（`All Rights Reserved`），本项目按上游 `RMvdesi/obsidian-prism`（`GPL-3.0-only`）协议口径在 `src/prism/optical/model-picker-enhanced.js` 与 `src/prism/optical/model-glyph-crystal.js` 中集成实现并保留完整出处声明。

## 11. glisse（Apple Liquid Glass 光学材质规范参考，零依赖独立原生实现）
- 仅作 Apple Liquid Glass 光学材质语义（`--lg-*` 变量命名规范、`regular`/`clear` 双态透光层级、`refraction` 折射旁路机制及 `prefers-reduced-transparency` / `prefers-contrast` / `prefers-reduced-motion` 无障碍降级规范）的参考。
- **零依赖与零源码拷贝声明**：本项目**未安装 `glisse` npm 包、未引入 React、未拷贝任何 `glisse` 源码**，全部能力均通过纯原生 CSS + SVG 滤镜（`feDisplacementMap` / `feColorMatrix`）+ 自研 `motion-engine.js` 独立实现。

## 12. soulunamoonyue/antigravity-rhine-theme（v1.2.1） · 6shenhonghong9/dsh-startup-screen · Respawn-ID/dsh-rhine-splash（MIT，纯程序化特性、非商业化与零第三方素材再分发声明）
https://github.com/soulunamoonyue/antigravity-rhine-theme
- 致谢与吸收：`antigravity-rhine-theme`（`v1.2.1`, MIT, soulunamoonyue）及其上游 `dsh-startup-screen`（MIT, 沈宏宏 / 6shenhonghong9）与 `dsh-rhine-splash`（MIT, ArtemisFowl / Respawn-ID）的莱茵生命（Rhine Lab）工业极简美学设计理念——暖白纸感/暖炭黑双色调、4 种强调色、6 种纯程序化测绘背景图纸（`grid` 档案坐标网格、`diagonal` 对角结构板条、`horizon` 地平线测绘、`lone-trail` 孤星星轨测绘、`prism` 光学折线测绘、`plain` 纯净纸面）、可选战术准星点击微脉冲反馈（`clickReticle`，340ms 自动销毁零残留）、冷启动画布纹理就绪校准、双模式全屏启动动画（莱茵终端 4.2s / 交互式授权六幕）及 4 种切回窗口动效（链路扫描 / 六边形光圈 / 故障闪切 / 莱茵开屏）。
- **零 `app.asar` 侵入与零第三方媒体素材再分发声明**：本项目通过零修改应用安装包的跨宿主运行时内核 `src/prism/rhine/rhine-theme-engine.mjs` 原生重实现上述全部纯程序化视觉与交互特性，**严格遵守上游 `LICENSE` 排他条款——未修改 `app.asar`，未引入、未下载、未打包、未再分发任何明日方舟图片/CG/音频（`.mp3` / `.jpg`）素材或外部链接**；所有图形徽标、星轨/折线图纸与准星均为纯程序化 CSS/SVG 实时绘制，音效由浏览器原生 `Web Audio API` 实时合成，仅供个人非商业化定制使用。

## 13. Spanless/AgyTheme（v0.4.1+, MIT License, Copyright (c) 2026 Spanless）
https://github.com/Spanless/AgyTheme
- 致谢与全量模块化吸收（同步至 `v0.4.1+`）：
  - **实时 WebGL2 画境引擎与内置艺术画境（含 `vangogh v1.0.0` 公有领域名画流场包）**：吸收 `core/runtime/23-live-scene-gl.js` 及 `washi`（宣墨）、`eclipse`（星空）、`monolith`（印象厚涂）实时 WebGL2 着色器脚本，以及 `vangogh v1.0.0` 公有领域名画流场包（基于梵高公有领域名画衍生流场渲染，落地于 `src/prism/art-scenes/`，经由单实例、零泄漏跨宿主内核 `src/prism/art-scenes/art-runtime-core.js` 适配全 13 桌面端、DSH NEXT 原生插件与 Studio 舞台，静置/关闭动态/减弱动效时严格 0% GPU 占用）。
  - **外置热加载自定义主题契约与创作技能**：参考其 `theme.json` + `palette.json` + `base.css` + `hook.js` 扩展目录规范（落地于 `src/prism/art-scenes/catalog.mjs` 与 `skills/dreamskin-prism/theme-authoring.md`），附带严格安全校验（拦截符号链接、超 2 MB、外链、`@import`、`:has()` 与浏览器存储读取）。
  - **Antigravity 2.39.0+ 中文界面汉化词典**：无损合并 `core/i18n.json` 3,847+ 条最新中文词条至 `src/prism/efficiency/i18n-engine.js`。
  - **实时延迟瀑布流（TTFT vs 生成耗时 / 缓存命中率 / 75% 上下文预警）**：在 `src/analytics/usage-aggregator.mjs` 与 Studio 用量大屏原生实现零依赖延迟瀑布流分析面板。
- **公有领域素材与嵌入字体子集声明**：`vangogh v1.0.0` 流场包基于公有领域（Public Domain）梵高画作衍生；`washi`（宣墨）内置行书诗列字体子集来源于开源字体 **Zhi Mang Xing（芝麻星体）**，遵循 **SIL Open Font License 1.1**，随着色器离线内联，零外部网络加载。

## 14. hillarybeasley8876-dot/antigravity-hakimi-theme（Edition 2.0 / v11.32，已获原作者授权直接使用）
https://github.com/hillarybeasley8876-dot/antigravity-hakimi-theme
- 致谢与全量模块化吸收（经原作者明确授权，并按本仓红线脱敏移除浏览器存储读写与硬编码外联）：
  - **双层按需壁纸画廊与自适应转码器**：内置「星海回眸」与「碎镜星穹 60fps」轻量预览图与元数据，4K 动态 / 2K 静态壁纸包走 Releases 按需下载落盘至用户本机目录，配合 `src/prism/hakimi/wallpaper-transcoder.mjs`（零依赖 MP4 头解析 + `ffmpeg` / WinRT / AVFoundation 三路回退 + LRU 缓存）。
  - **四套高定磨砂玻璃质感与 7 张微纹理贴图**：`晶曜（Crystal）`、`丝绒（Velvet）`、`极光（Aurora）`、`星昼浅瓷（Daylight）` 及 `plates/*.png`、4 档模糊降采样（半/四分之一分辨率 GPU 填充率优化）与 4 档亮度调节，同时扩展 2 套全新一键整套预设（`碎镜星穹 · 晶曜` 与 `星昼浅瓷 · 白昼`）。
  - **递归 BSP 晶体断层开屏动画**：`src/prism/hakimi/splash-choreography.js`（纯 2D Canvas 零外部视频依赖，支持完整 / 极速 / 关闭三模式与减动效停帧）。
  - **宿主互动套件（`ch28-hakimi-suite.js`）**：侧边栏 60fps 断裂晶簇几何交互、聊天框顶沿积雪吹散融化、输入框「趴猫」与悬停 5 枚快捷光环球（材质 / 模糊 / 面板 / 亮度 / 开屏）、上下文监控与一键 `/compact`、文件胶囊右键直达资源管理器/访达、星光晶体思考强度滑块及简/繁/EN/日/한 五语词条。
  - **哈基米互动桌宠与 106 动作按需包上游 MIT 致谢**：
    - `Chenxuan-Xie/antigravity-gemini-pet`（MIT）：106 动作扩展包架构与零依赖 `Intl` 中国农历节日引擎；
    - `oliverpan0755/antigravity-pet`（MIT）：核心静帧/眨眼/待机精灵与 7 个互动 `.wav` 音效（`alert`/`bonk`/`hiss`/`land`/`nom`/`nya`/`palm`）；
    - `PC2005-cloud/dsh-pet`（MIT）：106 动作分类与三餐/额度联动触发理念。
    - 101 MB 的 106 动作扩展雪碧图包默认不打包进主仓，支持用户在面板中按需下载热解锁。

---

## 其他延续保留的上游致谢与数据声明

### azwosile/agy-wallpaper-prism（v2.5.0, MIT，已获原作者授权直接使用）
https://github.com/azwosile/agy-wallpaper-prism
- 梦境换肤 4.0~5.0+ 吸收其 `v2.5.0` 核心能力：多层动态壁纸场景合成与 WebGL2 木偶（Puppet）骨骼网格变形合成引擎（`src/prism/engine/`）、Obsidian Prism 6 层液态玻璃光学皮肤内核（`src/prism/host/`、`src/prism/shared/`）、温和 Fail-Open CDP 桥、两阶段 Boot Canary、纯 Node `[MS-SHLLINK]` 快捷方式补丁与 Antigravity `2.34.0+` `[data-browser-hole]` GPU 挖洞机制。

### Fei-Away/Codex-Dream-Skin（MIT, Copyright (c) 2026 Codex Dream Skin Studio contributors）
https://github.com/Fei-Away/Codex-Dream-Skin
- `src/adapters/zcode/`、`src/core/cdp-core.mjs`、`src/core/app-process.mjs` 启动流程及 `src/theme/cherry-skin-css.mjs` 遮罩强度的早期基础参考。

### boilcy/CherryCSS（MIT, Copyright (c) 2025 Caiyun Liu） & CherryHQ/cherry-studio（AGPL-3.0，仅参考，未复制代码）
https://github.com/boilcy/CherryCSS · https://github.com/CherryHQ/cherry-studio
- Cherry Studio 语义锚点、主窗口路径与调试参数核对参考。

### Nwflower/dsh-claude-style
- 极简排版与输入卡美学参考。

### tinted-theming/schemes（MIT, Copyright (c) 2022 Tinted Theming）
https://github.com/tinted-theming/schemes
- `src/theme/data/base16-palettes.json` 由其 `base16/*.yaml`（360 套配色）在开发期转换生成（生成工具不随包发布）。

### material-foundation/material-color-utilities（Apache-2.0, Copyright 2021 Google LLC）
https://github.com/material-foundation/material-color-utilities
- `src/theme/mcu-palette.bundle.mjs` 由 `@material/material-color-utilities` 0.4.0 在开发期打包用于本地壁纸动态取色，文件内保留原许可证头。

### obsidian-community/obsidian-style-settings（MIT，仅借用声明格式，未复制代码）
https://github.com/obsidian-community/obsidian-style-settings
- `cherry-skin-css.mjs` 的 `SETTINGS` 使用其字段格式生成调节控件。

### DreamSkin 主题库（dreamskin.cc）
- 来源：https://dreamskin.cc （公开 API `api.dreamskin.cc/v1/themes`），仅在用户主动浏览下载时写入本机 `%LOCALAPPDATA%\DreamSkin\gallery\`，仓库不包含也不分发任何主题库图片或配色。

### Node.js（随包发布的便携运行时）
- 发布包的 payload 内置便携 Node.js 运行时（`runtime/node.exe` 及同目录 `LICENSE`），未做修改。

### 预设配色灵感（仅配色数值，未复制代码）
- Catppuccin、Rosé Pine、Tokyo Night、Nord、Kanagawa、Everforest、Gruvbox Material、Dracula、Ayu、Oxocarbon（均为 MIT）。

### 主题库风格分类（开发期工具，不随程序分发）
- `src/theme/data/gallery-styles.json` 在开发期用 OpenCLIP（MIT，https://github.com/mlfoundations/open_clip ）ViT-B-32 零样本分类得到，只含主题 id 与风格名，不含图片。
