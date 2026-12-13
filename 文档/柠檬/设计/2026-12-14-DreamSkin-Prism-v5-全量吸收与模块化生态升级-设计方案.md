# DreamSkin Prism v5.0 — 六源全量吸收与全模块自由自定义生态升级 · 设计方案

- **日期**：2026-12-14
- **升级目标**：`dreamskin-prism` v5.0.0 + `dsh-plugin-dreamskin` v5.0.0（单一版本源 `src/core/version.mjs` -> `VERSION = '5.0.0'`）
- **开发仓库**：`F:\AI\dreamskin-prism-dev`（基线提交 `46d3121`，当前 `v4.1.0`）
- **运行环境基线**：Windows（Node.js `>= 22.13.0`，实测 `v24.19.0`；运行期与测试期**零第三方 npm 依赖**）、Google Antigravity `2.40.0`、DSH NEXT `2.0.24-next ~ 2.0.28`、Codex MSIX `26.1201.5006.0`、本地 `agy` CLI（`C:\Users\Janson\AppData\Local\agy\bin\agy.exe`）、本机参考基准 `obsidian-prism v1.0.9`
- **规格契约锚点**：`SPEC.md`（已批准技术规格书）

---

## 1. 意图与背景（Intent & Why）

DreamSkin Prism v4.1.0 已经实现了跨 14 款桌面 AI 客户端的三模式换肤（纯黑曜光学 / 纯梦境壁纸 / 自由混搭）、DSH NEXT 原生双半体插件与 45+ `--dsw-*` 变量协同、流式防卡顿优化，以及提交 `73db54d` 自研双猫自主待机小剧场。

在真实使用中，用户期望获得一套**像拼装积木一样全模块自由自定义、所有组件均可独立开关、同类重叠功能零冲突且可自由切换**的一站式桌面 AI 界面与可观测生态平台：
- 想用极简 Codex 昼夜纯白/炭灰配色 + 本机三区独立字体（UI / 对话 / 代码与终端，严格保护图标字体），可以只开极简模板；
- 想增强 Antigravity 工作流效率，可以独立开启 2,400+ 中文与右键菜单汉化、0ms 思考流预翻译、Omni 内置文件浏览、Inline Diff、Side Panel 垂直标签、项目三级分区、`/btw` 旁路对话、草稿跨重启保护、`Ctrl+Alt+U` 活动视图、182 天与 14d/12w/12m 用量分析大屏（含 SSH Remote）、`5h/7d` 6×6 配额与匀速消耗参考刻度线、右侧对话时间轴与单条消息标色同步、新对话启动面板、3D/2D 周期表与 9 套 3D 推理条、输入框下一句预测；
- 想玩外观与桌宠，可以自由混搭动态壁纸与 `13-stop` 三次贝塞尔 Scrim / `128×128` 静态蓝噪声 / `APCA Lc` 自适应护眼、双浅色瓷感主题（`Daylight Crystal` / `Warm Alabaster`）、`73db54d` 双猫自主剧场与冬装雪花、通用多态输入框桌宠（支持用户自带静态图/GIF/APNG/WebP）、Windows 独立悬浮桌宠，以及 **89 款零依赖微交互与 10 大插槽**；
- 所有模块支持全局默认、14 端按客户端独立覆写、`v4-store.json` 无损升级迁移与预设 JSON 导出/导入，同时继续严守零改 `app.asar`、DSH 零外网零凭证读取、零双 CDP 互殴与 4× CPU 低核显流畅运行红线。

为此，v5.0 一次性统筹吸收 **6 大参考源** 的全部核心能力并完成模块化重构：
1. **DreamSkin Prism v4.1.0 底座 + `obsidian-prism v1.0.9`（GPL-3.0-only）**：安全 diff 合并并补齐 `Ch2 ~ Ch26` 全量通道、`conv-aura`、`stream-choreography`、`usage-core`、双浅色瓷感主题、`PR #368/#376` 与 Antigravity `2.37~2.40` 兼容层，同时 100% 锁死 `73db54d` 自研双猫自主待机生态；
2. **`nkjDSLcvanv/antigravity-codex-theme v1.5.11`（MIT）**：8 大模块（Codex 昼夜纯白炭灰主题与结构几何、系统字体扫描、2,400+ 词条 `WeakMap` 汉化与原生右键菜单、6×6 额度条、182 天用量大屏与 SSH Remote、四态状态栏与分屏多 UUID + 单轮多模型拆分、`Ctrl+Alt+U` 活动视图、`agy` 下一句预测与进程树清理、`core.prev/` 安全热更新与防死锁缩放）；
3. **`Lumidarin/agy-capsule`（MIT，含 `@小月月horiuchi` 推理条引擎与 `LLYSH-HANNARI` MIT 署名）**：6 大核心模块（右侧对话时间轴与单条气泡标色同步、新对话启动面板与匀速刻度线、底栏精细可观测胶囊与 `quota-export.json`、增强模型菜单与 9 套 3D 推理条、多态输入框桌宠引擎与 Windows `desktop_pet.ps1`、只读 `immutable=1` 双指纹 SQLite 与 14d/12w/12m 堆叠图及双语言双字体交互）；**严格遵守 `@ZipZipPipe` 专有像素猫美术素材零再分发红线**；
4. **`guanmo-ai/ui-moments`（MIT）**：全量 36 款原创零依赖物理交互控件 + 18 款原创可调参加载动效 = **54 款**，并吸收其 4× CPU 降速与离屏暂停工程标准；
5. **`DavidHDev/react-bits` · Micro（MIT + Commons Clause v1.0，仅作交互灵感原型）**：基于主仓自有 `src/prism/optical/motion-engine.js` 原生独立重构全部 **35 种**微交互体验（共 **89 款**），零拷贝 JSX / Framer Motion 源码、零源码导出；
6. **`glisse`（Apple Liquid Glass 液态玻璃原生零依赖光学规范）**：仅作光学材质语义与 `--lg-*` 参数映射参考，**严禁安装 `glisse` 或 React 依赖**，完全通过纯原生 CSS + SVG `feDisplacementMap`/`feColorMatrix` 滤镜 + `motion-engine.js` 实现 `classic-frost` / `liquid-glass` / `clear-lens` 三档材质、双态分工、无障碍降级与按压弹性交互。

---

## 2. 目标、非目标与绝对红线

### 2.1 核心目标（Goals）
1. **单进程统一服务总线与 `v5-store.json` 12 域自由拼装**：
   - 合并为单一 `studio-daemon` 守护进程，由 `src/core/service-registry.mjs` 按需动态挂载各下游服务路由，杜绝双守护进程与双 CDP 互殴。
   - 扩展 `SKIN_MODES` 为 `['optical', 'wallpaper', 'hybrid', 'codex-minimal']`：4 种起手模式全面松绑（仅施加初始模板快照与真实物理互斥护栏，不再硬锁模块）。
   - 启动升级自动执行 `v4-store.json` -> `v4-store.v4.bak.json` 原子备份与 `v5-store.json` 无损迁移，并完整继承 `%LOCALAPPDATA%\DreamSkin\v4` 下的壁纸库、曲库与缓存目录。
   - 支持 `.dreamskin-preset.json` 个人搭配预设导出/校验/导入（剥离本地绝对路径与隐私信息）。
2. **六大参考源全量盘点、融合与无冲突裁决**：
   - 将 `obsidian-prism v1.0.9`、`antigravity-codex-theme v1.5.11`、`agy-capsule`、`ui-moments`（54 款）、`react-bits` Micro（35 款原生重构）与 `glisse`（Apple Liquid Glass 纯原生零依赖光学规范）全部纳入可独立开关体系，并建立 **9 领域重叠功能裁决矩阵**，确保同位置仅渲染唯一选定容器、绝不重复挂载。
   - `src/prism/optical/dual-mascot-rig.js` 严格采用受控 diff 合并，永久保留提交 `73db54d` 的 6 大自主小剧场（`autoTower`、`butterflyChase`、`teaBreak`、`peekabooHide`、`habitatVisit`、`miniParty`）与 4 项保活参数，并由单测锁定。
3. **跨端接入分级、DSH NEXT v5.0 隐私红线与实时可观测**：
   - 仅 `antigravity` 走完整持久双向 CDP（`cdpAutoRelaunch` 默认 `false`，手动触发走 `detached` 子进程防 Sidecar 杀父自杀；若检测到 `obsidian-prism` 启用则自动进入 `coexist-yield` 0 注入安全避让，Studio 大屏仍可只读 SQLite）；
   - `dsh`（DSH NEXT）走原生双半体插件 `v5.0.0`，统一通过 **`%LOCALAPPDATA%\DreamSkin\dsh\`**（`active-skin.css`、`active-payload.json`、`active-micro.js`）本地只读镜像联动，绝对零外网请求、零读 DSH 会话/Cookie/`localStorage`，`telemetry.showQuotaCapsule` 默认 `false` 礼让 `dsh-quota-panel`；
   - 其余 12 端保持轻量短连接 `gentle-cdp` + 通用语义锚点渐进增强，并可共享时间轴、气泡标色、三区字体、Codex 主题与通用微交互叠加。
4. **89 款零依赖微交互与 4× CPU 量化性能门槛**：
   - 全部 89 款微交互（54 `ui-moments` + 35 原生重构 `rb-*`）统一注册于 `src/prism/micro/catalog.mjs`，依托 `motion-engine.js` 原生弹簧内核在自有 UI 100% 原生可用，在宿主 DOM 上严守 `pointer-events: none` 特效层与 `passive` 监听边界；
   - 必须通过 `4× dt`（`66.7ms`/帧）自适应降频、流式/失焦/离屏 `0 RAF` 与 `prefers-reduced-motion` 1 步落定终点态的量化压测。
5. **历史漂移清零与合规闭环**：
   - 复核并更新 Codex MSIX（`26.1201.5006.0`）与 Antigravity（`2.40.0`）选择器；
   - 修复 `tests/agy-dart-hook.test.mjs` 对外部 `agy-dart v1.20` 私有函数名 `finishAndExit` 的过时耦合；
   - 补齐 `THIRD-PARTY-NOTICES.md` 全部 11 项上游版权与致谢署名。

### 2.2 绝对红线（Must Not）
1. **零第三方前端框架与 npm 运行时依赖**：禁止引入 React、Framer Motion、`glisse` npm 包、`@hugeicons/react`、Three.js、Matter.js、Fluent UI React、Meta Astryx 或任何第三方 npm 包；Apple Liquid Glass (`glisse`) 光学材质体系全部通过纯原生 CSS + SVG `feDisplacementMap`/`feColorMatrix` + `motion-engine.js` 实现。
2. **零 `react-bits` 源码拷贝与导出**：严禁复制 `DavidHDev/react-bits` JSX/Framer Motion 源码，严禁提供任何组件源码导出功能。
3. **零 `@ZipZipPipe` 美术素材再分发**：严禁打包或分发 `agy-capsule/sidecars/agy_capsule/pet-assets/` 下的 Gemini 娘像素猫美术资源，只吸收引擎与桌面宠物架构并默认渲染主仓合规精灵。
4. **严禁修改任何宿主 `app.asar` 或二进制文件**。
5. **严禁直接覆盖 `src/prism/optical/dual-mascot-rig.js`（`73db54d`）**。
6. **DSH NEXT 插件严禁外网请求、严禁读取 DSH 会话/凭证/Cookie/`localStorage`**。
7. **严禁产生双 CDP 守护进程互殴或泄露 Windows `agy`/MCP/桌面桌宠孤儿进程**；**严禁擅自改动或停用用户当前启用中的 `obsidian-prism`**。
8. **热更新器（`core.prev/`）严禁覆盖包含 `.git` 的开发仓库目录**。

---

## 3. 六大参考源全量能力盘点与模块吸收矩阵

### 3.1 `obsidian-prism v1.0.9` 全通道与增强模块全量盘点

对本机 `C:\Users\Janson\.gemini\config\plugins\obsidian-prism` 进行逐目录盘点后，将此前设计文档未展开的通道与模块全部纳入 v5.0 模块化清单（关闭态保持 `0 B` 驻留）：

| 通道 / 模块 | 上游参考文件（`obsidian-prism`） | 核心能力与技术细节 | v5.0 落位与独立开关 |
| :--- | :--- | :--- | :--- |
| **`Ch2` Omni 文件浏览器** | `vendor/omni-viewer/omni-client.js`, `omni-server.mjs`, `workbench-page.mjs`, `workbench-i18n-tr.mjs` | 对话内工作区文件/Markdown 链接内置站内打开预览（`linkTarget: 'builtin'`），仅监听 `127.0.0.1` 并强制 Bearer Token 鉴权与路径沙箱 | `workbench.omniViewer`（DSH 端默认禁启用） + `src/core/services/omni-server.mjs` + `src/prism/host/channels/omni-viewer.js` |
| **`Ch3` Sidebar Studio** | `vendor/sidebar-studio/sidebar-client.js`, `sidebar-service.mjs`, `state-machine.mjs`, `live-host-adapter.mjs`, `greetings-tr.mjs` | 侧边栏状态机驱动、问候语胶囊、紧凑排布与顺滑折叠过渡 | `workbench.sidebarStudio` + `src/prism/host/channels/sidebar-studio.js` |
| **`Ch4/4.5/5` 宿主汉化 & 0ms 思考流翻译** | `vendor/thought-translator/thought-client.js`, `sse-delta-scanner.mjs`, `machine-translate-client.mjs`, `tool-step-verbs.js`, `translator-service.mjs`, `thought-settings-ui.js` | 零正则同步 `sse-delta-scanner`（56ms 合并 + `noThink` 缓存）、`thought-fast-cache` 微任务 `<=1.5ms` Paint 前预翻译、三池 LRU、工具步骤动词词典、`thoughtTrigger: 'preload'`、`thoughtView: 'immersive'` | `workbench.hostLocalization`、`workbench.thoughtTranslate`（`off`/`verbs-only`/`full`；DSH 端严格禁远端机翻，仅允许本地动词词典） |
| **`Ch6` Inline Diff 预览** | `vendor/inline-diff/inline-diff-client.js`, `src/daemon/inline-diff-service.mjs`, `inline-diff-filter.mjs` | 对话内修改代码块的内联 Diff 差异着色、折叠过滤与行号对齐 | `workbench.inlineDiff` + `src/prism/host/channels/inline-diff.js` |
| **`Ch7` Wallpaper Optics 深化** | `vendor/wallpaper/optics-tokens.js`, `optics-color.js`, `optics-vision.js`, `optics-dna.js`, `wallpaper-admire.js`, `live-scene-stage.js`, `master-shaders.js` | **13-stop 三次贝塞尔熔融 Scrim**、`y=0..70` 双段顶栏护栏、12 格眩光云、**128×128 0fps 静态蓝噪声 (Blue Noise)**、**`APCA Lc`（`targetApcaLc=85`）** 动态阅读护眼透明度求解、**Admire 欣赏模式**、Daylight Blinds 材质阶段、`lmix()` 线性光 + TPDF 消色带 | `src/theme/optics-tokens.mjs` + `global.scrimCurve` / `blueNoiseGrain` / `apcaTargetLc` / `admireMode` |
| **`Ch8` 周期表模型选择器 (2D/3D)** | `vendor/periodic-picker/periodic-i18n-9loc.js`, `periodic-2d-*.js`, `periodic-picker.js`, `keyboard-3d-gl.js`, `model-glyph-crystal.js` | 默认 2D 扁平周期表（0 常驻 WebGL2，Payload 降 80%+）+ 可选 3D WebGL 键盘模式、9 语种周期表词条（`periodic-i18n-9loc.js`）、`model-glyph-crystal` 水晶图腾映射与 `Orchestrator` 子模型徽标 | `effortAndPicker.pickerProvider`（`2d-periodic` / `3d-periodic` / `agy-menu` / `hybrid`） + `src/prism/optical/model-picker-enhanced.js` |
| **`Ch9` 双浅色瓷感主题 & 字体** | `src/runtime/theme-toggle.js`, `vendor/prism-dock/dock-tokens.css`, `settings-panel.js` | **Daylight Crystal（日光水晶）** 与 **Warm Alabaster（暖雪花石膏）** 多阶瓷白表面、无边框竖直上下文槽、消除浅色+`soft` 双重边框、`lightPreset`、`darkAuraStyle`、`uiFontSize` | `global.colorScheme`（`daylight-crystal` / `warm-alabaster`）、`global.lightPreset`、`global.darkAuraStyle` |
| **`Ch10.5` Mascot Bond & 节日冬装** | `src/runtime/mascot-bond-core.js`, `mascot-bond-i18n.js`, `mascot-codex-ui.js`, `mascot-winter-decor.js`, `holiday-snow-enhancer.js`, `mascot-hop-transition.js` | 双猫羁绊图鉴与 Codex 联动、Clawd 红白针织帽与红金围巾冬装、128 粒子环形池打字落雪（兼容 CJK IME `compositionend`）及跨态跳跃过渡 | `companions.mascotBond`、`companions.seasonalDecor` + `src/prism/optical/mascot-bond-and-season.js` |
| **`Ch13` Vial Core & `⚡` 路由徽章** | `vial-core.js`, `pulse-vial-bridge.js`, `vendor/pulse-dashboard/side-question-cid.js`, `telemetry-speed-card.js` | 物理液面微振瓶（Vial）、`routedModel` `⚡` 灰路由微标（消除 `used_claude` 误报粘滞）、`telemetrySpeedCard`、`/btw`（`ephemeralFork`）独立 `cid` 切片、`daemon/*.json` + PID-端口严格校验（消除 7.2s `GetCascadeTrajectory` 假死）、**`PR #368` 解除第三方遥测栏误屏蔽** | `telemetry.vialPhysics`、`telemetry.routedModelBadge` + `src/prism/telemetry/capsule-engine.mjs` |
| **`Ch14` 水晶推理条核心** | `crystal-prism-core.js`, `src/runtime/orch-crystal-panel.js`, `effort-slider.js`, `slider-coexist.js` | Orchestrator 26px 水晶旋钮与滑条、首次挂载即时同步（`_syP()`）、WebGL2 零新增 uniform 分区着色、`slider-coexist.js` 宿主互斥退让 | `effortAndPicker.showEffortBar` + `src/prism/optical/crystal-prism-core.js` |
| **`Ch15` Workbench Deep-Surface** | `host-workbench-enhancer.js`, `src/runtime/host-style-index.js`, `sidebar-motion.js`, `middle-autoscroll.js` | 侧栏导航折叠（`sidebarNavFold`）、Windows 鼠标中键双模自动滚屏（`middleAutoscroll`）、平滑置底滚动（`scrollBottomMotion`）、**`PR #376` 修复 `Forked from` 29px 横幅把回底按钮顶入输入框** | `workbench.sidebarNavFold`、`workbench.middleAutoscroll`、`workbench.scrollBottomMotion` + `src/prism/host/channels/workbench-enhancer.js` |
| **`Ch16` Context Menu & `/btw`** | `context-menu-btw.js` | 选中文本右键菜单增强与不污染主对话上下文的 `/btw` 侧边轻对话 | `workbench.contextMenuBtw` + `src/prism/host/channels/context-menu-btw.js` |
| **`Ch17` Project Partitions** | `vendor/project-partitions/partitions-ui.js`, `partitions-host.js`, `partitions-client.js`, `src/daemon/project-partitions-rpc.mjs` | 侧栏工作区项目三级分组（Group -> Workspace -> Session）、自定义分区 CRUD、`Object.create(null)` 原型安全与原子持久化 | `workbench.projectPartitions` + `src/core/services/project-partitions-rpc.mjs` |
| **`Ch18` Side Panel Vertical Tabs** | `vendor/side-panel-vtabs/vtabs-controller.js`, `vtabs-sash.js`, `vtabs-fiber.js`, `vtabs-motion.js` | 右侧面板纵向标签轨、Sash 拖拽分隔条、折叠语义图标与悬浮 UX（默认 `off`） | `workbench.sidePanelVerticalTabs` + `src/prism/host/channels/side-panel-vtabs.js` |
| **`Ch19` Custom Assets & Terminal Font** | `vendor/custom-assets/custom-assets-client.js`, `terminal-font-sync.js` | 用户自定义 CSS 沙箱热加载（路径安全校验）与**全局 UI / 终端字体（`terminalFont` / `terminalFontCustom`）同步** | `workbench.customCss`、`global.terminalFont` / `terminalFontCustom` + `src/prism/host/channels/custom-assets.js` |
| **`Ch20` Unified Prism Dock** | `vendor/prism-dock/dock-shell.js`, `dock-store.js`, `dock-tab-*.js` | 宿主右侧 Shadow DOM 工作台（380–560px 拖拽、`1-6` 快捷键、`.agy-sheet` Flex-Yield 避让、3 核心页签 + 3 可隐藏扩展页签、6s 撤销 Toast） | `workbench.prismDock`、`prismDockPinned`、`hiddenDockTabs` + `src/prism/host/prism-dock.js` |
| **`Ch22` Visual Accents** | `src/runtime/visual-accents.js` | 按需用户消息气泡质感（`userBubbleStyle`：`classic/prism/aura/crystal/tinted/capsule-accent`）与双色扁平权限图标（`permissionIconTone`） | `global.userBubbleStyle`、`global.permissionIconTone` + `src/prism/host/channels/visual-accents.js` |
| **`Ch23` Prompt Enhancer** | `vendor/prompt-enhancer/prompt-enhancer-client.js`, `enhancer-service.mjs`, `prompt-enhancer-panel.js` | 一键润色/结构化输入草稿（DSH 端仅允许本地模板重构，严禁外网调用） | `workbench.promptEnhancer` + `src/core/services/enhancer-service.mjs` |
| **`Ch24` Context Guard** | `vendor/context-guard/context-guard-client.js`, `context-guard-shield.js` | 上下文容量监控盾与达到阈值（默认 `compactThreshold: 80%`）自动触发 `/compact` 保护 | `workbench.contextGuard`、`workbench.compactThreshold` + `src/prism/host/channels/context-guard.js` |
| **`Ch25` Composer Drafts** | `vendor/composer-drafts/composer-drafts-client.js`, `composer-drafts-dom.js`, `src/daemon/composer-drafts-store.mjs` | 跨会话/跨重启 Lexical 输入框草稿自动保存（按 `conversationId` 索引存储于本地 `studio-daemon` 存储，绝不依赖宿主易失状态） | `workbench.composerDrafts` + `src/core/services/composer-drafts-store.mjs` |
| **`Ch26` Host Perf & Memory Guard** | `src/runtime/host-perf-accelerator.js`, `host-media-reclaim.js`, `battery-power-guard.js`, `reduced-motion-guard.js`, `strict-input-focus.js`, `sidecars/daemon/gomemlimit-service.mjs`, `os-memory-probe.mjs` | 300Hz 主线程节流（展开 `:is()`、消除 `:has()` 与 `*`、leaf `[data-ag-cs-rz]` 解耦）、后台媒体回收、低电/OS 内存探测与 `GOMEMLIMIT` 语言服务内存上限治理、`strictInputFocus` 防抢焦 | `workbench.hostPerf`、`workbench.strictInputFocus`、`workbench.batterySaver` + `src/core/services/gomemlimit-service.mjs` + `os-memory-probe.mjs` |
| **流式编排、氛围微光与书页隐喻** | `conv-aura.js`, `stream-choreography.js`, `usage-core.js` | `convAura` 对话边界低频双谐波空闲微光（失焦 `0fps`）、`streamChoreography` 流式吐字节律编排、`usage-core` Token 等效书页/字数隐喻 | `global.convAura`、`global.streamChoreography`、`telemetry.bookWordMetaphor` |
| **Antigravity 2.37~2.40 兼容层** | `src/compat/host-selectors.cjs`, `host-settings-bridge.cjs` | 集中式多版本降级选择器、`data-browser-hole` 避让、React Fiber `WeakMap` 隔离读取 `retrieveUserQuotaSummary`、标题栏 `no-drag` 修复与 `>12h` 周配额回退 | `src/adapters/antigravity/adapter.json` & `parts-map.json` + `src/prism/cdp/antigravity-cdp.mjs` |

### 3.2 `Lumidarin/agy-capsule`（MIT）全 6 大核心模块融合设计

将 `agy-capsule` 单一 sidecar 彻底拆解为 6 个可独立开关、零重复挂载、跨端泛化的模块化组件：

1. **右侧对话时间轴 & 单条消息标色同步（`src/prism/timeline/conversation-timeline.mjs`）**：
   - 在对话右侧边缘挂载极简时间轴刻度线，悬停显示消息首行摘要与时间戳，点击平滑定位跳转；
   - 支持预设气泡主题色（`bubbleThemeColor`）与通过消息旁圆点设置**单条消息独立标色与标记**（`perMessageBubbleColors`），标色变化实时写入 `studio-daemon` 并同步至右侧时间轴圆点与连线；
   - **跨端通用泛化**：通过各适配器 `parts-map.json` 中的 `chatMessages` / `chatBubbleUser` 语义锚点抽象绑定，除 Antigravity 外，DSH NEXT 及其他客户端均可按需启用时间轴与气泡同步标色。
2. **新对话启动面板（`src/prism/launch/launch-panel.mjs`）**：
   - **按天轮换问候语**：`launchPanel.greeting` 支持 `{时段}`、`{星期}`、`{日期}` 动态变量与 `|` 分隔多组文案按天轮换；
   - **配额匀速消耗参考刻度线**：根据各额度池重置周期计算当前时刻的理论匀速余量刻度线（落在色条内呈缺口表示慢于匀速、落在色条外呈同色竖线表示快于匀速）；
   - **统计与活动图**：整合今日/本周 Token 与本周缓存命中率、模型占比（`modelsStyle: 'vertical' | 'horizontal'`）与近一年（53 周）每日/每周活动热力图；
   - **卡片壁纸与自由排版**：支持 `layout` 四角定位（`top-left` / `bottom-left` / `top-right` / `bottom-right`）、`arrangement` 三式排列（`vertical` / `horizontal-compact` / `horizontal-fill`）、`style` 三式材质（`glass` / `dock` / `split`）、`headerStyle`（`poster` / `poster-bottom` / `pill`）、`imageEdge`（`crisp` / `frame`）、宽高与信息区透明度/焦点缩放调节（`panelWidth` 560..1440、`panelHeight` 0..960、`infoWidth` 18..76、`infoTransparency` 0..100、`focusX/Y`、`imageZoom` 100..300）；**窗口高度低于退让阈值（`<640px`）时自动折叠隐藏并恢复宿主原生标题**。
3. **底栏胶囊精细可观测能力（`src/prism/telemetry/capsule-engine.mjs`）**：
   - **缓存过期倒计时提醒**：依据距上一轮对话间隔，支持自定义变黄/变红分钟阈值（`cacheWarnMin: 3`, `cacheColdMin: 4`，范围 `1..998` / `2..999`）与 `icon` / `ring` / `bar` 3 种进度指示器；
   - **四段上下文明细**：拆解 `turn0`（首轮）/ `read`（读取）/ `think`（思考）/ `write`（写入），支持横条/竖列切换（`contextLayout: 'columns' | 'rows'`）、方/圆标记（`contextMarker: 'square' | 'dot'`）以及 `label`/`value`/`percent` 6 种列组合排序（`columnOrder`）；
   - **速度动效与统计学指标**：三色闪烁动效点（`<10` tok/s 红、`10~25` 黄、`>=25` 绿，停答后保留高亮 `speedIdleHoldSec: 15` 秒变灰）、全对话加权均值 ± 标准差（`showAvgTps`）、上下文压缩轮数（`showCompactionCount`）、单轮统计（`showTurnMetrics`）；
   - **第三胶囊复合告警（请求失败优先 + 首字等待分段）**：整合请求失败分类（超时、断连、额度耗尽、429 限流、验证异常、服务繁忙、未知原因）与首字排队等待分段提示（`queueWarnSec: 30` 秒可调，支持 `等待×N Ts` 多段累计）；
   - **交互与拓展**：悬停即时预览 + 点击固定面板（原生 `popover="auto"` / 焦点安全定位）、侧边聊天/子 Agent/云端项目胶囊（`showSideChatCapsules`）、`quota-export.json` 导出（`exportQuotaJson`）、Vertex AI 按量计费与不可用窗口自动隐藏（`hideUnavailableQuota`）及空窗口退让。
4. **增强模型菜单与 9 套 3D 推理条引擎（`model-picker-enhanced.js` + `effort-slider.js` + `motion-themes-9.js`）**：
   - 增强模型菜单：支持自定义按模型隐藏/恢复（`customizeModelList` + `hiddenModels`，至少保留 1 项防空）、隐藏 `New`/`Notice` 徽章（`hideModelTags`）、模型彩色圆点（`showModelDots`）、悬停展开菜单（`hoverModelMenu`）、高亮当前激活模型（`highlightActiveModel`）及选择自定义 Agent；
   - 推理条引擎（致谢 `@小月月horiuchi` `BV1Krs363EAu` 与 `LLYSH-HANNARI` MIT）：支持 `modelEffortPicker`、`showEffortBar`、`hideDefaultEffort`、`effortMotion: 'fast' | 'full'`、`effortTicks: 'highlight' | 'dim' | 'hidden'`；Gemini/Claude/Codex 多主题色系 + Orchestrator 指挥舱胶囊（`follow` / `dock` / `custom3d`、**9 套 3D 动效** `chamber` / `helix` / `orbital` / `c-matrix` / `c-louver` / `c-spark` / `nebula` / `beam` / `orb`、4 种图标 `prism` / `gravity` / `semicircle` / `none`）；**右键滑条直接唤出局部微调面板**调整动画、刻度与 3D 样式。
5. **多态输入框桌宠 & Windows 独立桌面悬浮桌宠（`input-pet.js` + `sidecars/desktop_pet/desktop_pet.ps1`）**：
   - `input-pet.js`：独立可切换的多态状态桌宠（`idle` / `queued` / `running` / `completed` / `failed` + `interrupted` + 10 分钟休眠），支持 `inputPetKind: 'sprite' | 'custom'`，尺寸 `40..112px` 可调，支持用户上传/绑定本地 PNG/JPG/WebP/GIF/APNG；**严守红线：绝不打包或分发 `@ZipZipPipe` Gemini 娘像素猫美术资源**，默认渲染主仓合规矢量/像素精灵；
   - `desktop_pet.mjs` + `desktop_pet.ps1`：Windows 独立透明置顶悬浮窗口（`WS_EX_NOACTIVATE` 不抢焦点），内置 `Local\DreamSkinDesktopPet` 单实例互斥锁与 `-ParentPid` 1.5s 看门狗心跳检测，宿主 `studio-daemon` 停止或异常退出时 1.5 秒内自动优雅销毁，零孤儿进程与零残留窗口。
6. **高性能只读 SQLite 与独立双语言/双字体/面板交互（`src/analytics/sqlite-readonly.mjs` + `prism-dock.js`）**：
   - **防锁死零残留只读 SQLite**：对闲置闭库文件采用 `?mode=ro&immutable=1` 打开以消除宿主目录 `-wal`/`-shm` 生成；读前与读后核对 **`fileStamp`（`ino:size:mtimeNs`）+ DB Header (`offset 24..27` change counter) + WAL Header (`offset 12..23` checkpoint+salts) 双指纹**，如探测到并发写入冲突立即丢弃当前结果并返回缓存快照或下轮重读；所有句柄闲置 `5000ms` 自动 `db.close()`；
   - **14 天 / 12 周 / 12 月模型系列堆叠柱图**：与 `antigravity-codex-theme` 的 182 天明细与 7×24 热力图无缝合一；
   - **双语言双字体与面板细调**：`language`（显示语言）与 `settingsLanguage`（设置面板语言）独立解耦；`customLatinFont` 与 `customCjkFont` 分开指定；面板支持高度对齐（`panelLayout: 'natural' | 'matched'`）、间距密度（`compact` / `standard` / `spacious`）、阴影（`none` / `subtle` / `rich`）、渐显动画（`none` / `slow` / `fast`）、透明度与区块折叠记忆。

### 3.3 `antigravity-codex-theme v1.5.11`（MIT）8 大模块融合设计

1. **Codex 纯白/炭灰昼夜主题 + 原生几何**：将 `10-light-codex.css`（`#FFFFFF / #F9F9F9`）与 `20-dark-codex.css`（`#181818 / #232323`）合并为成对昼夜 `COLOR_SCHEMES['codex']`（兼容 `codex-pure-white` / `codex-light` / `codex-dark` 别名），随 `themeMode` 自动响应；通过 `codexNativeGeometry` 独立控制 Antigravity 专属 20px 输入托盘、10px 侧栏选中胶囊与原生标题栏色。
2. **本机字体扫描与三区独立字体**：`src/core/services/font-scanner.mjs` 扫描系统与用户 `.ttf/.otf/.ttc` 字体并区分等宽体；`src/theme/font-rules.mjs` 生成全 14 端通用 `ui` / `chat` / `code` / `terminal` 四区规则，精确豁免 `codicon`、`lucide`、`Material Icons`、`FontAwesome` 与图标字体容器。
3. **2,400+ 中文界面与原生右键菜单汉化**：`i18n-engine.js` 内置全量词典并通过 `WeakMap` 原地替换节点文本（支持秒级切回英文与 `user/i18n.override.json` 热覆写），严格跳过 `<pre>`、`<code>`、编辑器、Diff、分支名、项目名与英文模型名；通过 `antigravity-cdp.mjs` 拦截 Electron 原生右键菜单本地化。
4. **6×6 模型额度条**：当前池 6 选 1（`segments | bar | rings | gauge | dots | compact`）× 其他池 6 选 1（`lines | text | segments | rings | rows | hidden`），支持周限额耗尽暂停态展示 5h 恢复倒计时，并与 `agy-capsule` 匀速消耗线融合。
5. **182 天用量大屏 + SSH Remote**：`usage-analytics-ui.js` 双入口挂载（Antigravity 原生设置页 + Studio 独立大屏），支持分叉去重、子智能体归并、多维筛选与 `sshRemote` 显式白名单只读远端采集。
6. **四态实时状态栏 + 分屏多 UUID + 单轮多模型拆分**：四态圆点、宽窄自适应、分屏各自跟踪独立 UUID、每轮左下角统计与超过 2 模型追加 `(+N)` 悬浮详情卡。
7. **侧栏活动视图（`activityView`，`Ctrl+Alt+U` / `⌥⌘U`，默认关闭）**：优先区（待处理/失败/未读/运行/后台）+ 按日分组、SQLite 两行预览、悬停已读/未读、拖拽排序（可重置）、右键内联重命名与顶栏蓝点。
8. **输入框下一句预测（`promptSuggester`，默认关闭）+ 稳定性护栏**：复用 `agy` CLI 与 `agy models` 二级级联菜单（默认 `gemini-4-hydrogen-low`），`--settings` 禁工具、12 轮轮转、12 分钟休眠并强制执行 Windows `taskkill /T /F` 进程树防泄漏（无 `agy` 时优雅降级）；同时集成设置路由 `deadlockHealer`、`zoomShortcuts`（`Ctrl/Cmd + -/=/0`）、原生设置页嵌入与 `core.prev/` 安全热更新回滚。

### 3.4 `glisse`（Apple Liquid Glass 液态玻璃原生零依赖光学引擎）

参考 `C:\Users\Janson\.gemini\config\skills\glisse\`（`SKILL.md` / `theming.md` / `rules/glass.md`）光学材质与交互规范，**严禁安装 `glisse` npm 包或引入 React**，全部由 `src/theme/liquid-glass.mjs` 以纯原生 CSS + SVG `feDisplacementMap`/`feColorMatrix` 滤镜 + `motion-engine.js` 独立实现：

1. **3 档玻璃材质与 `appearance.liquidGlass` 全参数映射**：
   - `glassMaterial` 3 档切换：`classic-frost`（经典毛玻璃，默认兼容态） | `liquid-glass`（真光学折射液态玻璃） | `clear-lens`（高透高折透镜）；
   - `v5-store.json` `global.appearance.liquidGlass` 完整映射全部 `--lg-*` 光学与语义变量：
     - `tint`（默认 `'auto'`）-> `--lg-glass`（着色透明度，无 raw `background` 覆盖）
     - `blur`（默认 `12` px）-> `--lg-blur`
     - `bend`（`-1..1`，默认 `0.45`，支持负值反向放大折射弯曲）-> `--lg-glass-bend`
     - `depth`（`0..1`，默认 `0.35`，倒角带宽比例）-> `--lg-glass-depth`
     - `dispersion`（`0..1`，默认 `0.4`，边缘色散强度，`0` 关闭色散）-> `--lg-glass-dispersion`
     - `zoom`（默认 `1.0`，背景放大倍率）-> `--lg-glass-zoom`
     - `rimShine`（`0..1`，默认 `0.72`，边缘亮光强度）-> `--lg-rim-shine`
     - `cornerShape`（`'round' | 'squircle'`，默认 `'squircle'`）-> `--lg-corner-shape`
     - `pressStretch`（`'normal' | 'none'`，默认 `'normal'`）-> `--lg-press-stretch`
     - `refraction`（`'auto' | 'on' | 'off'`，默认 `'auto'`）-> 根容器 `data-prism-refraction` 属性
     - 控件语义色与侧栏令牌同步输出：`--lg-fill`、`--lg-on`、`--lg-off`、`--lg-destructive`、`--lg-foreground`，以及 `--lg-sidebar-width`、`--lg-sidebar-width-icon`、`--lg-sidebar-glass`、`--lg-sidebar-selection`。
2. **`regular` / `clear` 双态语义分工与单层玻璃不嵌套铁律**：
   - **`regular`（磨砂可读态）**：用于侧栏、卡片、设置面板、Prism Dock、用量大屏与浮岛正文，保证花哨或动态壁纸下文字 100% 清晰可读；
   - **`clear`（通透高折态）**：用于悬浮状态胶囊、底栏配额/上下文胶囊、角标按钮与启动面板短标签，透出背景并在边缘强折射弯曲；
   - **单层玻璃不嵌套铁律（Don't wrap controls in Glass）**：已具备玻璃材质的按钮、开关、导航栏、分段控件外严禁再套第二层玻璃容器，杜绝发灰与双重模糊开销；
   - **`corner-shape: squircle` 渐进增强（严禁 `clip-path`）**：在支持的 Chromium 139+ 原生启用 `corner-shape: squircle`，其余环境平滑回退标准 `border-radius`；**严禁使用 `clip-path` 或父级 `overflow: hidden` 伪造圆角/超椭圆**，防止截断边缘高光（`--lg-rim-shine`）与阴影；
   - **`data-prism-backdrop` 背景感知标识**：`wallpaper-inject.js` 为壁纸舞台 `#agy-prism-stage` 及图片/视频/Canvas 背景层统一附加 `data-prism-backdrop`（确保同源或本地媒体服务器 CORS 就绪），供折射引擎精确读取底层像素。
3. **性能旁路、流式/4× CPU 自动降级与无障碍降级护栏**：
   - **彻底跳过 SVG 位移滤镜（`data-prism-refraction="off"`）**：当用户关闭折射或触发性能保护时，在根容器写入 `data-prism-refraction="off"` **彻底跳过 SVG `feDisplacementMap` / `feColorMatrix` 滤镜管线**（**绝不只把 `--lg-glass-bend` 设为 `0`**，避免 Chromium 空跑位图采样），同时完整保留霜化毛玻璃（`backdrop-filter`）、着色与亮边高光；
   - **`refraction: 'auto'` 多信号联动降级**：当检测到 AI **流式输出（`streaming`）**、**滚屏（`scrolling`）**、**窗口失焦（`!focused` / `document.hidden`）** 或 **`4× CPU` 压测降速** 时，自动切换为 `data-prism-refraction="off"`；空闲稳定或鼠标悬停于胶囊表面时恢复折射；
   - **三大无障碍 `@media` 全自动降级**：`liquid-glass.mjs` 生成的样式表内置 `@media (prefers-reduced-transparency: reduce)` 与 `@media (prefers-contrast: more)` 自动退化为高可读不透明实底；`@media (prefers-reduced-motion: reduce)` 立即关闭 `pressStretch` 按压拉伸形变与弹簧过渡，直接落定终点态。
4. **自有与悬浮控件 `liquid-glass` 材质皮肤与 `pressStretch` 交互**：
   - Studio 工作台、Prism Dock 及悬浮面板中的开关（Switch）、分段选择器（SegmentedControl）、滑条（Slider）、按钮（含 `pressStretch` 拖拽拉伸挤压、`filled` 主操作、`destructive` 危险态、`loading` 忙态）及底部/侧栏导航条统一支持 `liquid-glass` 材质皮肤变体；
   - Studio「换肤与字体」区与 Prism Dock 完整开放 `appearance.liquidGlass`（3 档材质与全部 `--lg-*` 光学参数）可视化调节。

### 3.5 重叠能力统一裁决矩阵（防重复渲染与冲突铁律）

| 能力领域 | 涉及来源 | 默认主方案 | 可切换配置键 | 防重复渲染 / 冲突护栏 |
| :--- | :--- | :--- | :--- | :--- |
| **宿主汉化 & 思考流翻译** | `obsidian-prism` (`Ch4/4.5/5`), `codex-theme` (`60-i18n`), `agy-capsule` | 静态文案用 `obsidian` + `codex` 合并 `WeakMap` 引擎；设置面板用独立 `settingsLanguage` | `workbench.hostLocalization`, `workbench.thoughtTranslate`, `language`, `settingsLanguage` | 每层注入挂唯一 `data-ds-i18n-owner` 标识；`thought-translator` 仅修改文本节点 `textContent`，不重建宿主 React fiber |
| **额度条 & 配额状态** | `obsidian` (`Ch13`), `codex-theme` (`55-quota-ui`), `agy-capsule` | `unified` 聚合源 + `6×6` 样式 + `agy-capsule` 匀速参考线 & 环/条指示 | `telemetry.quotaStyle`, `quotaOtherStyle`, `quotaIndicator`, `quotaPaceMarker`, `hideUnavailableQuota`, DSH `showQuotaCapsule` | 单一 QuotaStore 计算并分发给底栏与启动面板；DSH 默认 `false` 礼让 `dsh-quota-panel` |
| **底栏状态栏 & 遥测胶囊** | `obsidian` (`Ch13` + `vial-core`), `codex-theme` (`50-telemetry-ui`), `agy-capsule` | `unified` 槽位融合：左侧会话 -> 中部 Vial 微振瓶/速度点 -> 右侧 4 段上下文/配额/第三告警胶囊 | `telemetry.provider` (`unified`/`vial`/`codex-bento`/`agy-capsule`), `vialPhysics`, `contextLayout`, `columnOrder`, `cacheWarnMin/ColdMin` | 底栏宿主严格只挂唯一 `#ds-telemetry-bar` Scoped 容器，绝不并排插入多套状态栏 |
| **输入预测 / 润色 / 菜单 / 草稿** | `obsidian` (`Ch11/16/23/25`), `codex-theme` | 去重后的 Ghost Text 预测 + 独立 `/btw` 菜单 + 本地草稿持久化 | `workbench.promptSuggester`, `promptEnhancer`, `contextMenuBtw`, `composerDrafts` | 同一 `[contenteditable="true"]` 使用 `WeakSet` 锁定唯一观察者，禁止双预测阴影叠加 |
| **主题色 & 消息气泡** | `obsidian` (`Ch9/Ch22`), `codex-theme`, `agy-capsule` (`bubble_colors`) | `prism-default` 动态取色，可选切 `Daylight Crystal` / `Warm Alabaster` / `Codex`；气泡材质由 `userBubbleStyle` 控制，单条标色由 `bubble_colors` 驱动 | `colorScheme`, `lightPreset`, `userBubbleStyle`, `bubbleThemeColor`, `perMessageBubbleColors` | 所有气泡色统一映射至 `--ds-bubble-bg` / `--ds-bubble-accent` CSS 变量，时间轴读取同一 Map |
| **推理条 & 模型菜单** | `obsidian` (`Ch8/Ch14`), `agy-capsule` (`model_picker/effort_bar/motion_themes`) | 默认 2D 周期表/原生增强菜单 + `effort_bar`（9 套 3D `motion_themes` + 右键调节） | `effortAndPicker.pickerProvider`, `effortTheme`, `orchestrator3dStyle`, `customizeModelList`, `hiddenModels` | `slider-coexist.js` 检测已挂载推理条锚点时互斥退让，绝不注入双滑条 |
| **新对话启动面板** | `obsidian` (`Ch12 home-studio`), `agy-capsule` (`launch_panel`) | 默认 `home-studio`（书页隐喻与 6-KPI）；一键可切 `agy-launch`（日轮问候 + 匀速线 + 53w 热力图 + 四角图文分割） | `launchPanel.provider` (`home-studio`/`agy-launch`/`off`), `layout`, `style` | 同一空对话画布仅允许渲染唯一 `data-ds-launch-host`；窗口高度 `<640px` 自动退出让位 |
| **桌宠与挂件生态** | `obsidian` (`Ch10/10.5`), `dreamskin 73db54d`, `agy-capsule` (`input_pet/desktop_pet`) | 默认 `dual-theater`（保留 `73db54d` 6 剧场 + `mascotBond` + 冬装雪花）；可选切 `input-pet` 并可独立叠加 `desktop_pet.ps1` | `companions.mode` (`dual-theater`/`input-pet`/`off`), `showDesktopPet`, `inputPetKind` | 输入框锚点盒互斥单选；`desktop_pet.ps1` 独立透明窗不占输入框锚点且受 `-ParentPid` 看门狗看管 |
| **SQLite 只读分析** | `codex-theme` (`sqlite-metrics/usage-analytics`), `agy-capsule` (`sqlite_cache/usage_history`) | `codex-theme` 182 天索引 + `agy-capsule` `?mode=ro&immutable=1`、5000ms 闲置闭库、双指纹防脏读与 14d/12w/12m 堆叠图 | `sqliteAnalytics.defaultWindow`, `readOnlyImmutable`, `doubleFingerprint` | 由 `studio-daemon` 内唯一 `SqliteReader` 调度，彻底防止多连接锁宿主 DB 或生成 `-wal/-shm` |

---

## 4. 89 款零依赖微交互全清单与宿主无侵入边界

### 4.1 89 款完整清单与 10 大插槽映射（零占位符）

全部 89 款微交互统一注册于 `src/prism/micro/catalog.mjs`，完全基于主仓 `src/prism/optical/motion-engine.js` 的 WAAPI / 物理弹簧 `linear()` 求解器实现（零 React / 零 Framer Motion / 零源码导出）：

1. **`ui-moments` 原创交互控件（36 项，MIT）**：
   - **核心控件（6 项）**：`ink-switch`、`detent-dial`、`hold-confirm`、`odometer-stepper`、`leaf-tabs`、`tide-progress`
   - **表单控件（6 项）**：`stroke-checklist`、`pebble-rating`、`notch-slider`、`strength-meter`、`chip-input`、`plan-picker`
   - **操作反馈（6 项）**：`copy-morph`、`like-burst`、`paper-plane`、`download-ring`、`code-shake`、`bell-toggle`
   - **图形视觉（8 项）**：`magnet-grid`、`jelly-pad`、`hue-orbit`、`merge-drops`、`pull-cord`、`flip-coin`、`ripple-pad`、`bloom-toggle`
   - **手势节律（10 项）**：`swipe-confirm`、`pull-refresh`、`elastic-string`、`domino-row`、`rocker-switch`、`scrub-wave`、`snap-grid`、`radial-menu`、`step-track`、`breath-orb`
2. **`ui-moments` 原创可调参加载动效（18 项，MIT）**：
   - **结构原创（2 项）**：`paper-fold`、`signal-return`
   - **主题加载动效（16 项）**：`tide-ring`、`stack-blocks`、`metronome-dot`、`rising-words`、`dot-field`、`sand-turn`、`draft-card`、`clock-hands`、`orbit-pair`、`level-bars`、`square-lap`、`pendulum`、`nested-squares`、`gap-ring`、`pixel-snake`、`flip-tile`
3. **`react-bits` · Micro 原生弹簧重构交互（35 项，以 `rb-` 前缀命名防冲突）**：
   - 全部 35 项清单：`rb-bell-toggle`、`rb-branched-menu`、`rb-call-chip`、`rb-code-slots`、`rb-comet-dial`、`rb-dodge-field`、`rb-flip-card`、`rb-flying-button`、`rb-folder-float`、`rb-fuse-button`、`rb-glide-select`、`rb-hold-button`、`rb-jelly-radio`、`rb-lattice-loader`、`rb-paper-crumple`、`rb-peek-rating`、`rb-prompt-bar`、`rb-pulse-heart`、`rb-refine-frame`、`rb-rubber-segment`、`rb-scrub-field`、`rb-shredder`、`rb-slide-commit`、`rb-sling-button`、`rb-slosh-gauge`、`rb-spring-check`、`rb-squish-switch`、`rb-status-mark`、`rb-swipe-row`、`rb-swipe-toast`、`rb-tear-ticket`、`rb-thought-line`、`rb-voice-pill`、`rb-wake-slider`、`rb-warm-tooltip`
4. **10 大 `microSlots` 插槽与小挂件分配**：
   - `switch`：`native` | `ink-switch` | `rocker-switch` | `bloom-toggle` | `pull-cord` | `rb-squish-switch`
   - `tabs`：`native` | `leaf-tabs` | `plan-picker` | `rb-rubber-segment`
   - `slider`：`native` | `notch-slider` | `detent-dial` | `scrub-wave` | `rb-wake-slider` | `rb-comet-dial` | `rb-scrub-field`
   - `loader`：`native` | 全部 18 款 `ui-moments` 加载器 | `rb-lattice-loader`（共 19 款可调尺寸/颜色/速率）
   - `thoughtBar`：`native` | `step-track` | `rb-thought-line` | `rb-refine-frame`
   - `gauge`：`native` | `tide-progress` | `download-ring` | `strength-meter` | `rb-slosh-gauge`
   - `actionFx`：`native` | `copy-morph` | `paper-plane` | `hold-confirm` | `like-burst` | `bell-toggle` | `rb-flying-button` | `rb-sling-button` | `rb-hold-button` | `rb-fuse-button` | `rb-slide-commit` | `rb-pulse-heart` | `rb-bell-toggle`
   - `statusMark`：`native` | `breath-orb` | `rb-status-mark` | `rb-call-chip`
   - `overlayFx`：`native` | `radial-menu` | `pull-refresh` | `swipe-confirm` | `rb-warm-tooltip` | `rb-swipe-toast` | `rb-branched-menu` | `rb-glide-select` | `rb-swipe-row`
   - `inputFx`：`native` | `stroke-checklist` | `odometer-stepper` | `chip-input` | `code-shake` | `pebble-rating` | `rb-prompt-bar` | `rb-voice-pill` | `rb-spring-check` | `rb-jelly-radio` | `rb-code-slots` | `rb-peek-rating`
   - `activeWidgets`（工坊与桌面/侧栏轻挂件）：`magnet-grid`、`jelly-pad`、`hue-orbit`、`merge-drops`、`flip-coin`、`ripple-pad`、`elastic-string`、`domino-row`、`snap-grid`、`rb-flip-card`、`rb-dodge-field`、`rb-folder-float`、`rb-paper-crumple`、`rb-shredder`、`rb-tear-ticket`

### 4.2 自有界面 100% 原生 & 宿主 `pointer-events: none` 无侵入边界
- **DreamSkin 自有界面**（Studio 工作台、Prism Dock、Antigravity 内嵌设置页、用量大屏、活动视图、微交互工坊与浮窗）：100% 原生挂载全部 89 款微交互控件，支持实时调参（尺寸 `sm/md/lg`、配色、速率）及勾选写入 `activeWidgets`。
- **宿主软件 DOM**（`hostNonInvasiveMode: 'pointer-overlay'`）：
  - **绝不替换、销毁、移动宿主 React/Vue 真实节点**；
  - 仅通过同级/Portal 挂载的 **`pointer-events: none` 悬浮特效层**、`data-ds-micro-slot` CSS 变量属性与 `passive` 事件监听完成高频锚点增强；
  - **Antigravity 与 DSH NEXT** 精细适配输入框微光、发送/复制/反馈按钮、AI 思考折叠流光线、19 款加载器覆盖层、Tab 跟随指示条、角标扇形快捷菜单及自绘状态胶囊；
  - **其余 12 端**通过 `parts-map.json` 通用语义锚点（`chatComposer`、`codeBlock` 复制、`[role="tablist"]`、`[aria-busy="true"]`）自动渐进增强；
  - **DSH 按需编译下发**：`src/prism/micro/dsh-micro-compiler.mjs` 仅按用户激活的 `microSlots` 与 `activeWidgets` 编译最小零依赖 `active-micro.js` 写入 `%LOCALAPPDATA%\DreamSkin\dsh\active-micro.js`，未选中的微交互 **0 字节下发**。

---

## 5. 统一服务总线、`v5-store.json` 迁移与跨端保护架构

### 5.1 单一 `studio-daemon` 与 `service-registry.mjs` 解耦总线
- **单实例与端口契约**：复用 `src/core/daemon-lock.mjs` 锁文件（存放在 `dataDir/daemon.lock.json`，继承 `resolveDefaultPrismDataDir()`），携带启动随机 Auth Token；**严格优先尊重调用方传入的 `opts.port`**（包含测试及 Sidecar `sidecars/prism_studio/main.mjs` 传入的 `port: 0` 动态空闲端口），独立无参桌面启动依次读取 `--port` / `DREAMSKIN_STUDIO_PORT` / `DREAMSKIN_PORT` / 默认 `17420`（`EADDRINUSE` 自动回退 `0`）。
- **解耦注册中心（`src/core/service-registry.mjs`）**：`studio-daemon.mjs` 与 `multi-app-guardian.mjs` 仅依赖 `service-registry.mjs` 动态探测并挂载下游服务模块（`src/core/services/*`、`src/analytics/*`、`src/prism/cdp/antigravity-cdp.mjs`、`src/channels/dsh-plugin.mjs`、`sidecars/desktop_pet/desktop_pet.mjs`、`src/prism/micro/dsh-micro-compiler.mjs`）；某服务模块尚未安装或关闭时优雅返回 `{ available: false, routes: [] }`，确保零交叉修改冲突。
- **核心 HTTP API 路由集**：
  - `GET /api/health`（返回 `pid`、`version: '5.0.0'`、`coexistMode`、`cpuThrottleMode`）与 `GET /api/state`（返回 `version: '5.0.0'`、主字段 `v5Store` 及向后兼容只读投影字段 `v4Store`）；
  - `GET /api/v5/config`、`POST /api/v5/config`、`POST /api/v5/presets/export`、`POST /api/v5/presets/import`；
  - `POST /api/v5/takeover/obsidian-prism`（仅在用户主动确认后执行或输出指引，自动化绝不擅自改写 `~/.gemini/config/config.json`）；
  - `GET /api/analytics/usage`（支持 `182d` / `14d` / `12w` / `12m` 与 `quota-export.json`）、`GET /api/analytics/ssh`；
  - `GET /api/fonts`、`GET /api/activity`、`POST /api/activity/mark-read`、`POST /api/prompt-suggest`、`GET /api/agy/models`、`GET/POST /api/i18n/override`；
  - `obsidian-prism` 伴生服务路由：`/api/omni/*`、`/api/partitions`、`/api/prompt-enhance`、`/api/drafts`、`/api/perf/memory`、`/api/updater/*`；
  - `POST /api/cdp/relaunch`（独立 `detached` 子进程，附 15s 活跃会话保护）、`GET /api/mirror/active-payload`、`POST /api/pet/desktop/toggle`。

### 5.2 `v5-store.json` 12 域 Schema、无损迁移与 4 模式全面松绑
- **12 域完整顶层结构**：`version: 5`、`migratedFromV4At`、`global`（含 `skinEnabled`、`skinMode`、`startupMode`、`cdpAutoRelaunch: false` + 12 独立 `modules` 开关 + 光学配色、`appearance.liquidGlass`（11 项液态玻璃 `--lg-*` 参数）与气泡/氛围 + 壁纸光学 `Ch7` + 双语言四区字体与面板参数 + 89 款微交互与 10 大 `microSlots` + `telemetry` + `effortAndPicker` + `timeline` + `launchPanel` + `companions` + `workbench` + `activityView` + `sqliteAnalytics`）、`apps`、`syncTargets`、`presets`。
- **无损迁移（`src/store/migrate-v4.mjs`）**：
  1. 检测到 `v5-store.json` 不存在而 `v4-store.json`（`%LOCALAPPDATA%\DreamSkin\v4\v4-store.json`）存在时触发；
  2. 先使用 `copyFileSync` 幂等生成 `v4-store.v4.bak.json`（若原文件 SHA-256 变更则追加带时间戳备份）；
  3. 继续继承 `%LOCALAPPDATA%\DreamSkin\v4` 作为默认 `mediaRoot`（`uploads/`、`library.json`、`apps-status-cache.json`、`canary/`、`wall-cache/` 零丢失）；
  4. 100% 保留原有 `global`、`apps[id]`、`syncTargets`，补齐 v5 新增键并通过 `sanitizeConfigV5()` 强制收敛数值边界（`cacheWarnMin < cacheColdMin`、`contextWarnPct < contextCriticalPct` 等），先写 `.tmp` 校验再 `renameSync` 原子落盘。
- **4 种起手模式全面松绑 & 物理互斥表**：
  - `SKIN_MODES = ['optical', 'wallpaper', 'hybrid', 'codex-minimal']`：选择模式只调用 `applySkinModePreset()` 应用推荐初始开关，不再硬锁禁止用户手动开启/关闭任意模块；
  - `resolveSkinComposition()` 仅执行真实物理互斥护栏：
    1. `coexist-yield` 检测到启用的外部插件冲突（且未确认接管）时，Antigravity 0 注入退让；
    2. `glassLayer && !wallpaperLayer` 时自动禁用 `glassLayer` 防闪烁；
    3. `companions.mode` 在 `dual-theater` 与 `input-pet` 间互斥（`showDesktopPet` 独立窗口可叠加共存）；
    4. `launchPanel.provider` 在 `home-studio` 与 `agy-launch` 间单选互斥；
    5. `effortAndPicker.pickerProvider` 在 `3d-periodic` 与 `2d-periodic` 间单选互斥；
    6. `telemetry.provider` 在单一模式与 `unified` 间互斥渲染唯一底栏容器；
    7. `motionTier === 'off'` 或 `prefers-reduced-motion`（且 `!ignoreReducedMotion`）时强制关闭动态粒子/波纹并直落终态；
    8. `dsh` 插件端 `telemetry.showQuotaCapsule` 默认 `false` 礼让 `dsh-quota-panel`；
    9. **DSH 液态玻璃折射与全屏 `rippleField` 物理互斥**：在 `dsh` 端启用液态玻璃折射（`glassMaterial !== 'classic-frost' && refraction !== 'off'`）时，`resolveSkinComposition()` 强制关闭全屏 `rippleField`，防止 SVG 位移滤镜与全屏波纹双模糊叠加导致 Chromium 核显帧耗时翻倍。

### 5.3 跨端接入、`DreamSkin\dsh\` 镜像与 `core.prev/` 安全热更新
- **14 端三轨接入边界**：
  - **完整持久双向 CDP（1 端）**：`antigravity`（`cdpAutoRelaunch: false`、Electron 原生右键菜单拦截、`obsidian-prism` 启用时 `coexist-yield` 0 注入）；
  - **原生双半体插件（1 端）**：`dsh`（DSH NEXT），统一读写 **`%LOCALAPPDATA%\DreamSkin\dsh\`** 下的 `active-skin.css`、`active-payload.json`（含只读 `quotaSnapshot`）、`active-micro.js`（由 `/dsh-plugin-dreamskin/micro.js` 与 `/state` 暴露），严守零外网、零读 DSH 会话/Cookie/`localStorage`、保留 45+ `--dsw-*` 变量桥接；
  - **轻量短连接 `gentle-cdp`（12 端）**：`cherry`, `codex`, `kiro`, `minimax-code`, `minimax-design`, `opencode`, `qoder`, `t3code`, `vscode`, `windsurf`, `workbuddy`, `zcode`，断连即回收，按 `parts-map.json` 通用语义锚点渐进增强。
- **`core.prev/` 安全热更新契约（`src/core/services/updater.mjs` + `scripts/build-manifest.mjs`）**：
  - 递归向上检查目标安装目录，**一旦命中 `.git` 目录/文件或 `.dreamskin-dev-marker` 开发仓标记立即拒绝覆盖并报错返回**；
  - 仅允许对非 Git 插件部署目录（如 `~/.gemini/config/plugins/dreamskin-prism`）执行 SHA-256 清单校验 -> 原文件原子移入 `core.prev/` -> 写入 `core.next/` 并通过 `node --check` 验证关键入口 -> 原子切换；失败则毫秒级从 `core.prev/` 回滚，全程保留用户配置与覆写文件。

---

## 6. 实机兼容性核验与历史漂移清零

1. **Codex MSIX（`26.1201.5006.0`）选择器修复**：
   - 只读实测 `webview.asar` 确认失效选择器为 `header-shell-slot`、`_MainContentSurface_`、`_ComposerLayoutRoot_`；
   - 更新 `src/adapters/codex/parts-map.json`：`appTopbar` 改用 `[data-app-shell-tab-row], .app-shell-header, header[class*="app-shell"]`；`appContent` 改用 `[data-app-shell-focus-area="main"], main`；`chatComposer` 改用 `[data-composer-surface-variant], [data-composer-layout], form:has([data-composer-input])`；并同步更新 `testedVersions`。
2. **Antigravity（`2.40.0`）选择器与兼容链**：
   - 实测 `Antigravity.exe 2.40.0.0` 确认 `data-browser-hole` 保留有效；合并 `obsidian-prism v1.0.9` `src/compat/host-selectors.cjs` 回退链覆盖 `2.37 ~ 2.40+`。
3. **`src/prism/optical/dual-mascot-rig.js`（`73db54d`）Diff 保护契约**：
   - 保留当前仓 259,296 B 中的 6 项自主小剧场（`autoTower`、`butterflyChase`、`teaBreak`、`peekabooHide`、`habitatVisit`、`miniParty`）与 4 项保活参数（`return options.storage || null;`、`keepAliveWhileVisible`、`dozeAfterMs`、`dozeAfterNightMs`、`firstTheaterDelayMs`），仅以受控补丁挂接 `mascot-hop-transition` 与 `mascot-winter-decor`，禁止 `build-optical-bundle.mjs --sync` 整文件覆盖。
4. **`tests/agy-dart-hook.test.mjs` 历史漂移修复**：
   - 移除对外部 `agy-dart` v1.20 已废弃私有函数名 `/function\s+finishAndExit\s*\(/` 的硬编码断言，改为检查跨版本退出保护不变量（`finishAndExit|readStdin|stdin\.unref|process\.exit`）与 `< 2000ms` 实际执行退出超时行为，无外部插件环境时优雅 `t.skip`。
5. **`THIRD-PARTY-NOTICES.md` 11 项全量署名**：
   - 保留既有署名并补全：`RMvdesi/obsidian-prism`（GPL-3.0-only）、`0DNANCY/agy-claude-style`（MIT）、`LLYSH-HANNARI/antigravity-Codex-Claude-effort-slider`（MIT）、`wp3171216237/dsh-TUI`（MIT）、`antigravity-codex-theme v1.5.11`（MIT）、`guanmo-ai/ui-moments`（MIT）、`DavidHDev/react-bits` Micro（MIT + Commons Clause v1.0，声明零 JSX 源码拷贝与零源码导出）、`Lumidarin/agy-capsule`（MIT，声明零 `@ZipZipPipe` 像素猫美术资源再分发）、`@小月月horiuchi`（`BV1Krs363EAu` 推理条致谢）、`RMvdesi/prism-periodic-console`（`All Rights Reserved` 设计出处声明）、**`glisse`（Apple Liquid Glass 设计规范参考，仅作光学材质语义与 `--lg-*` 参数映射参考，明确声明未安装 `glisse` npm 包、未引入 React、未拷贝任何代码，全部通过纯原生 CSS + SVG 滤镜 + `motion-engine.js` 独立实现）**。

---

## 7. 全里程碑交付路线图（M0 ~ M7）与量化验收门禁

1. **Milestone 0**：设计方案全面补全（含 `glisse` 液态玻璃光学引擎）、`/lemon-thinking` 实施工单拆分与 `.lemon/v5-ledger.json` 台账落盘。
2. **Milestone 1**：`studio-daemon` 统一总线、`service-registry.mjs`、`v5-store.json` Schema（含 `appearance.liquidGlass` 11 项参数上下界校验与 DSH 液态玻璃折射 vs `rippleField` 物理互斥）+ `v4-store.v4.bak.json` 无损迁移、4 起手模式全松绑与物理互斥表、预设导出/导入、`coexist-yield` 0 注入、`core.prev/` 护 `.git` 热更新器与 `agy-dart-hook.test.mjs` 修复。
3. **Milestone 2**：14 端适配器同步（Codex `26.1201.5006.0` / Antigravity `2.40.0`）、持久双向 CDP（`antigravity-cdp.mjs`，`cdpAutoRelaunch: false` + `detached`）与 `gentle-cdp` 双轨边界、`dsh-plugin-dreamskin v5.0.0` 统一 `%LOCALAPPDATA%\DreamSkin\dsh\` 读写与静态零外网红线、`THIRD-PARTY-NOTICES.md` 11 项署名补齐。
4. **Milestone 3**：`obsidian-prism v1.0.9` 全通道移植（`Ch2~Ch26`、`conv-aura`、`stream-choreography`、`PR #376`、`13-stop` / `Blue Noise` / `APCA Lc` / `Admire`）、**`src/theme/liquid-glass.mjs`（3 档玻璃、`--lg-*`、SVG 折射色散滤镜、`regular`/`clear`、单层不嵌套、`corner-shape: squircle` 禁 `clip-path`、`data-prism-backdrop`、`data-prism-refraction="off"` 旁路、三大无障碍 `@media` 降级）**、`font-scanner.mjs` + 三区及终端字体规则（豁免图标字体）、`Daylight Crystal` / `Warm Alabaster` / `Codex` 主题、守护进程伴生服务（`prompt-suggest` 默认关闭且含 `taskkill /T /F` 进程树防泄漏）。
5. **Milestone 4**：`codex-theme` + `agy-capsule` 可观测与交互大融合——只读 `immutable=1` 双指纹 SQLite 引擎、182 天与 `14d/12w/12m` 堆叠图、SSH Remote 白名单采集、`vial-core` + `6×6` 额度 + `agy-capsule` 底栏（4 段上下文/三色速度点/加权均值±标准差/第三胶囊错误与 30s 排队告警/缓存倒计时/`quota-export.json`）、右侧时间轴与单条标色同步、新对话启动面板、`Ctrl+Alt+U` 活动视图、增强模型菜单与 9 套 3D 推理条、`i18n-engine.js` + `ag-settings-ui.js`。
6. **Milestone 5**：`src/prism/optical/` 同目录 5 文件 diff 合并与 `dual-mascot-rig.js`（`73db54d`）强锁死单测、`mascotBond` + 冬装雪花、多态 `input-pet.js`（零 `@ZipZipPipe` 素材）、Windows 独立悬浮窗 `desktop_pet.ps1`（`Local\DreamSkinDesktopPet` 互斥锁 + `-ParentPid` 1.5s 看门狗）、`build-optical-bundle.mjs` 生成双端运行包。
7. **Milestone 6**：89 款纯原生微交互引擎（`catalog.mjs`、`ui-moments-54.mjs`、`native-spring-35.mjs`、`host-overlay.mjs`、`dsh-micro-compiler.mjs`）、宿主 Shadow DOM `prism-dock.js`（双语言、英中双字体、对齐/密度/阴影/动画）与 Studio 五大主工作区 UI 重建（`scripts/build-studio-ui.mjs`，含控件 `liquid-glass` 材质皮肤、`pressStretch` 与全套 `--lg-*` 调参）及实时预览工作台升级。
8. **Milestone 7**：**4× CPU 量化压测（`tests/perf-4x-cpu.test.mjs`：`4× dt` 单步 `<= 16ms`、流式/失焦/离屏 `0 RAF` 且活跃粒子 `=== 0`、`prefers-reduced-motion` 1 步落定终态、以及 `refraction: 'auto'` 在流式/滚屏/失焦/4× CPU 下切换 `data-prism-refraction="off"` 与三大 `@media` 无障碍降级规则校验）**、全量 `node --test tests/*.test.mjs` 与 `node .lemon/e2e-verify.mjs` 全绿、执行 `node scripts/deploy-local.mjs` 安全部署至本机双插件目录，并在保持本机 `obsidian-prism` 原封不动运行的条件下完成 `coexist-yield`、Studio 大屏与 DSH NEXT 实机验收。
