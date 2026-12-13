# DreamSkin Prism v5.0.0 全量吸收与模块化生态升级 · `/lemon-thinking` 实施工单

> **For agentic workers:** 严格按工单边界与独占文件所有权执行 TDD 红绿循环（先写失败测试并观察红灯 -> 最小实现至绿灯 -> 跑本工单测试与全量回归 -> 记录 `.lemon/v5-ledger.json`）。严禁修改所属工单未授权的共享文件。

- **Goal**: 将 `F:\AI\dreamskin-prism-dev`（基线 `v4.1.0` 提交 `46d3121`）全面升级为全模块自由拼装的 `dreamskin-prism v5.0.0` 与 `dsh-plugin-dreamskin v5.0.0`，全量吸收 `obsidian-prism v1.0.9`、`antigravity-codex-theme v1.5.11`、`Lumidarin/agy-capsule`、`ui-moments`（54 款）、`react-bits` · Micro 原生重构（35 款，总计 89 款微交互）及 **`glisse`（Apple Liquid Glass 纯原生零依赖光学规范）**，完成 4× CPU 量化压测与双目录安全实机部署。
- **Architecture**: 单一 `studio-daemon` 总线 + `src/core/service-registry.mjs` 动态服务注册中心 + `v5-store.json` 12 域配置与 `v4-store.v4.bak.json` 无损迁移 + 4 起手模式全松绑与物理互斥表 + 三轨跨端接入（Antigravity 持久双向 CDP / DSH NEXT 原生双半体插件 / 12 端 `gentle-cdp`）+ 自研 `motion-engine.js` 零依赖 89 款微交互双层挂载。
- **Tech Stack**: Node.js `>= 22.13.0` ESM（实测 `v24.19.0`，运行期与测试期**零第三方 npm 依赖**）、`node:test` + `node:assert/strict`、`node:sqlite`（`?mode=ro&immutable=1`）、原生 HTML5 / CSS3 / SVG / Canvas 2D / WebGL2、DSH NEXT Cordis Web/Server 双半体插件、Windows WinForms/WPF PowerShell 独立悬浮桌宠。
- **Design Doc**: `文档/柠檬/设计/2026-12-14-DreamSkin-Prism-v5-全量吸收与模块化生态升级-设计方案.md`
- **Spec**: `SPEC.md`
- **Runtime Ledger**: `.lemon/v5-ledger.json`

---

## Global Constraints & Non-Negotiable Redlines

1. **零第三方前端框架或 npm 运行时依赖**：禁止引入 React、Framer Motion、`glisse` npm 包、`@hugeicons/react`、Three.js、Matter.js、Fluent UI React、Meta Astryx；Apple Liquid Glass (`glisse`) 光学材质体系全部通过纯原生 CSS + SVG `feDisplacementMap`/`feColorMatrix` + `motion-engine.js` 实现。
2. **零 `react-bits` 源码拷贝与导出**：严禁拷贝 JSX/Framer Motion 源码，严禁提供任何组件源码导出或独立组件库再分发功能。
3. **零 `@ZipZipPipe` 美术素材再分发**：严禁打包或分发 `agy-capsule/sidecars/agy_capsule/pet-assets/` 下 Gemini 娘像素猫专有美术资源；默认使用主仓合规矢量/像素精灵。
4. **零修改宿主二进制 / `app.asar`**：严禁写入 Antigravity、Codex、DSH 或任何客户端安装包。
5. **`dual-mascot-rig.js`（`73db54d`）强保护**：必须受控 diff 合并，完整保留 6 项自主剧场（`autoTower`、`butterflyChase`、`teaBreak`、`peekabooHide`、`habitatVisit`、`miniParty`）与 4 项保活参数，并由单测永久锁定。
6. **DSH NEXT 隐私与礼让红线**：`dsh-plugin-dreamskin` 绝对零外网请求、零读会话/凭证/Cookie/`localStorage`/`sessionStorage`，统一读写 `%LOCALAPPDATA%\DreamSkin\dsh\`，且 `telemetry.showQuotaCapsule` 默认 `false` 礼让 `dsh-quota-panel`。
7. **防双 CDP 互殴与零孤儿进程**：仅允许单实例 `studio-daemon`；`cdpAutoRelaunch` 默认 `false`，手动重启必须走 `detached` 子进程；禁止泄露 `agy`/MCP/桌面悬浮窗子进程树；检测到本机启用 `obsidian-prism` 时严禁修改或停用其文件与配置，自动进入 `coexist-yield`。
8. **热更新保护开发仓**：`core.prev/` 热更新引擎检测到 `.git` 或开发仓标记时强制拒绝覆盖。

## Cross-Milestone Decoupled Wiring Contract

1. **`src/core/service-registry.mjs`（M1 独占拥有）**：`studio-daemon.mjs` 与 `multi-app-guardian.mjs` 仅通过 `service-registry.mjs` 安全动态 `import()` 挂载下游服务（`src/core/services/*.mjs`、`src/analytics/*.mjs`、`src/prism/cdp/antigravity-cdp.mjs`、`src/channels/dsh-plugin.mjs`、`sidecars/desktop_pet/desktop_pet.mjs`、`src/prism/micro/dsh-micro-compiler.mjs`）；下游未就绪时返回 `{ available: false, routes: [] }`，M2~M6 绝不回写 M1 文件。
2. **DSH `active-micro.js` 统一通路**：M6 实现 `src/prism/micro/dsh-micro-compiler.mjs` 导出 `compileDshMicroFragment(v5Config)`；M2 升级 `src/channels/dsh-plugin.mjs`、`lib/main.js`（暴露 `GET /dsh-plugin-dreamskin/micro.js`）与 `lib/client.js`（监听 `active-payload.json` mtime 热更新）。
3. **已有单测平滑升级**：M1 拥有 `tests/skin-modes.test.mjs`（升级至 `5.0.0` 与 4 模式松绑语义）；M6 拥有 `tests/studio-daemon-and-ui.test.mjs`（升级断言 `/api/state` 返回 `version: '5.0.0'`、`v5Store`、只读兼容投影 `v4Store` 与 `v4-store.v4.bak.json`）。

---

### Ticket M0: 设计方案补全与 `/lemon-thinking` 工单台账落盘

- **Status**: `completed`
- **Exclusive Files**:
  - `文档/柠檬/设计/2026-12-14-DreamSkin-Prism-v5-全量吸收与模块化生态升级-设计方案.md`
  - `文档/柠檬/工单/2026-12-14-DreamSkin-Prism-v5-全量实施工单.md`
  - `.lemon/v5-ledger.json`
- **Interfaces**:
  - Consumes: `SPEC.md`、`ORIGINAL_REQUEST.md`、`C:\Users\Janson\.gemini\config\plugins\obsidian-prism`、`agy-capsule`、`antigravity-codex-theme`、`ui-moments`、`react-bits`、`C:\Users\Janson\.gemini\config\skills\glisse`
  - Produces: 覆盖六大来源全部能力（含 `glisse` 液态玻璃原生光学引擎）与 89 款微交互清单的设计方案、M0~M7 独占文件所有权工单合同、初始化且同步基线健康状态的 `.lemon/v5-ledger.json`
- **Steps**:
  - [x] **Step 1**: 完整阅读既有设计方案、`SPEC.md` 与参考源目录，盘点 `obsidian-prism v1.0.9`、`agy-capsule` 遗漏项与 `glisse` 液态玻璃规范，并验证当前单测基线（28 用例：27 PASS / 1 FAIL）。
  - [x] **Step 2**: 原地补全 `2026-12-14-DreamSkin-Prism-v5-全量吸收与模块化生态升级-设计方案.md`（零占位符、零省略号）。
  - [x] **Step 3**: 生成 `2026-12-14-DreamSkin-Prism-v5-全量实施工单.md` 与 `.lemon/v5-ledger.json`。
- **Acceptance Criteria**:
  - 三份工件全部落盘且不含未实现占位符或省略号截断；所有 89 款微交互、六大参考源（含 `glisse`）、11 项第三方署名及 M1~M7 文件所有权与 `SPEC.md` 100% 一致。

---

### Ticket M1: 统一核心总线、`v5-store` Schema、无损迁移、安全避让与历史漂移修复

- **Status**: `completed`
- **Dependencies**: `M0`
- **Exclusive Files**:
  - `src/core/version.mjs`
  - `package.json`
  - `plugin.json`
  - `src/prism/shared/schema.mjs`
  - `src/prism/shared/skin-modes.mjs`
  - `src/prism/shared/i18n.mjs`
  - `src/store/migrate-v4.mjs` (Create)
  - `src/store/presets.mjs` (Create)
  - `src/store/compat.mjs`
  - `src/prism/engine/store.mjs`
  - `src/core/conflicts.mjs`
  - `src/core/daemon-lock.mjs`
  - `src/core/service-registry.mjs` (Create)
  - `src/core/services/updater.mjs` (Create)
  - `src/core/app-runtime.mjs`
  - `src/core/adapters.mjs`
  - `src/core/apps-status.mjs`
  - `src/dreamskin.mjs`
  - `src/studio-daemon.mjs`
  - `src/core/multi-app-guardian.mjs`
  - `sidecars/prism_studio/main.mjs`
  - `scripts/build-manifest.mjs` (Create)
  - `tests/agy-dart-hook.test.mjs`
  - `tests/skin-modes.test.mjs`
  - `tests/v5-migration-and-guard.test.mjs` (Create)
- **Interfaces**:
  - Produces:
    - `VERSION = '5.0.0'` 单一版本源（同步 `package.json`、`plugin.json`）
    - `SKIN_MODES = ['optical', 'wallpaper', 'hybrid', 'codex-minimal']`、`applySkinModePreset()`、`resolveSkinComposition()`（全面松绑 + 9 条物理互斥表，含 DSH 启用液态玻璃折射时强制关闭全屏 `rippleField`）
    - `DEFAULT_V5_STORE`、`sanitizeConfigV5()`（含 12 域配置、`appearance.liquidGlass` 11 项光学参数 `glassMaterial`/`tint`/`blur`/`bend`/`depth`/`dispersion`/`zoom`/`rimShine`/`cornerShape`/`pressStretch`/`refraction` 上下界收敛，以及 `cacheWarnMin < cacheColdMin`、`contextWarnPct < contextCriticalPct`）
    - `migrateV4ToV5()`（幂等生成 `v4-store.v4.bak.json`、继承 `%LOCALAPPDATA%\DreamSkin\v4` 媒体/缓存目录、`.tmp` + `renameSync` 原子写 `v5-store.json`）
    - `exportPresetBundle()` / `importPresetBundle()`（`.dreamskin-preset.json` 路径脱敏与防越界注入）
    - `createServiceRegistry()`（按需安全动态 `import()` 挂载下游服务路由与 guardian 钩子）
    - `studio-daemon`（严格优先 `opts.port` 包含 `port: 0`、无参桌面回退 `17420 -> 0`、`GET /api/health`、`GET /api/state` 含 `v5Store` + 只读 `v4Store` 投影、`GET/POST /api/v5/config`、`POST /api/v5/presets/export|import`、`POST /api/v5/takeover/obsidian-prism`、`POST /api/cdp/relaunch`、`coexist-yield` 0 注入保护）
    - `updater.mjs` + `build-manifest.mjs`（生成根 `manifest.json`、校验 `.git` / `.dreamskin-dev-marker` 拒绝覆盖开发仓、`core.prev/` 原子备份与 `rollback()`）
- **TDD Red-Green Steps**:
  - [x] **Step 1 (Red)**: 新建 `tests/v5-migration-and-guard.test.mjs` 并升级 `tests/skin-modes.test.mjs`、`tests/agy-dart-hook.test.mjs`；覆盖：`v4-store.v4.bak.json` 原子备份与幂等、`uploads/` 继承、`appearance.liquidGlass` 11 项参数边界收敛与 DSH 液态玻璃折射 vs `rippleField` 物理互斥、4 模式全松绑 + 物理互斥、预设路径脱敏拦截 `../` 与外网壁纸写入、`coexist-yield` 0 注入、热更新器对 `.git` 开发仓拒覆盖与 `core.prev/` 回滚、`opts.port: 0` 动态端口优先级、`agy-dart-hook.test.mjs` 跨版本退出保护不变量。运行 `node --test tests/skin-modes.test.mjs tests/v5-migration-and-guard.test.mjs tests/agy-dart-hook.test.mjs` 确认红灯。
  - [x] **Step 2 (Green)**: 依次实现 `version.mjs`、`skin-modes.mjs`、`schema.mjs`、`migrate-v4.mjs`、`presets.mjs`、`service-registry.mjs`、`updater.mjs`、`build-manifest.mjs`、`conflicts.mjs`、`studio-daemon.mjs`、`multi-app-guardian.mjs` 及关联核心入口。
  - [x] **Step 3 (Verify)**: 运行 `node --test tests/skin-modes.test.mjs tests/v5-migration-and-guard.test.mjs tests/agy-dart-hook.test.mjs` 全绿，并跑 `node --test tests/*.test.mjs` 确认无回归破坏。
- **Acceptance Criteria**:
  - `VERSION === '5.0.0'`；`v4-store.json` 迁移 100% 无损且保留 `v4-store.v4.bak.json`；热更新器命中 `.git` 时严格拒绝；`coexist-yield` 下 0 CDP 注入；`tests/agy-dart-hook.test.mjs` 与 `tests/skin-modes.test.mjs` 与 `tests/v5-migration-and-guard.test.mjs` 全部通过。

---

### Ticket M2: 14 端跨端适配器（Codex `26.1201` / Antigravity `2.40.0`）、CDP 边界与 DSH v5.0 隐私插件

- **Status**: `completed`
- **Dependencies**: `M1`
- **Exclusive Files**:
  - `src/adapters/codex/adapter.json`
  - `src/adapters/codex/parts-map.json`
  - `src/adapters/codex/extra.css`
  - `src/adapters/antigravity/adapter.json`
  - `src/adapters/antigravity/parts-map.json`
  - `src/adapters/antigravity/extra.css`
  - `src/adapters/dsh/adapter.json`
  - `src/adapters/dsh/parts-map.json`
  - `src/adapters/dsh/extra.css`
  - `src/prism/cdp/antigravity-cdp.mjs` (Create)
  - `src/prism/cdp/gentle-cdp.mjs`
  - `src/channels/dsh-plugin.mjs`
  - `src/channels/dsh-plugin/package.json`
  - `src/channels/dsh-plugin/cordis.patch.yml`
  - `src/channels/dsh-plugin/README.md`
  - `src/channels/dsh-plugin/lib/main.js`
  - `src/channels/dsh-plugin/lib/client.js`
  - `src/channels/dsh-plugin/lib/overlay.js`
  - `THIRD-PARTY-NOTICES.md`
  - `tests/all-adapters.test.mjs`
  - `tests/dsh-next-adapter.test.mjs`
- **Interfaces**:
  - Consumes: `src/core/version.mjs`、`src/prism/shared/skin-modes.mjs`、可选动态调用 `src/prism/micro/dsh-micro-compiler.mjs`（M6 就绪前优雅回退安全占位注释）
  - Produces:
    - Codex `26.1201.5006.0` 修复选择器（`appTopbar`、`appContent`、`chatComposer` 移除失效旧锚点）与 Antigravity `2.40.0` 选择器 + `capabilities` 矩阵
    - `antigravity-cdp.mjs`（`registerRoutes(ctx)`：持久双向 CDP、`Runtime.addBinding`、Electron 原生右键菜单拦截、`cdpAutoRelaunch: false` + 独立 `detached` 重启、非宿主目标冷启动退避、`coexist-yield` 0 连接门控）
    - `dsh-plugin` v5.0.0（统一读写 `%LOCALAPPDATA%\DreamSkin\dsh\` 下的 `active-skin.css`、`active-payload.json` 含 `quotaSnapshot`、`active-micro.js`；Cordis `main.js` 新增只读 `GET /dsh-plugin-dreamskin/micro.js`；`client.js` 监听变更热更新三区字体、Codex 主题、微交互与双猫，默认关闭 `showQuotaCapsule` 礼让 `dsh-quota-panel`）
    - `THIRD-PARTY-NOTICES.md`（完整 11 项署名清单，含第 11 项 `glisse` 设计规范声明零 npm/React 依赖与零代码拷贝）
- **TDD Red-Green Steps**:
  - [x] **Step 1 (Red)**: 在 `tests/all-adapters.test.mjs` 与 `tests/dsh-next-adapter.test.mjs` 增补失败断言：禁止 Codex 旧失效选择器（`header-shell-slot`、`_MainContentSurface_`、`_ComposerLayoutRoot_`）、校验 Antigravity `2.40.0` `capabilities` 与 `detached` 重启契约、校验 DSH 统一路径 `%LOCALAPPDATA%\DreamSkin\dsh\`、`/dsh-plugin-dreamskin/micro.js` 只读路由、静态扫描零外网/零 Cookie/零 `localStorage`、默认礼让 `dsh-quota-panel`，以及 `THIRD-PARTY-NOTICES.md` 11 项署名全覆盖（含 `glisse`）。运行测试确认红灯。
  - [x] **Step 2 (Green)**: 更新 Codex / Antigravity / DSH 适配器、实现 `antigravity-cdp.mjs` 与 `gentle-cdp.mjs`、升级 `dsh-plugin` 双半体至 `5.0.0` 并补全 `THIRD-PARTY-NOTICES.md`。
  - [x] **Step 3 (Verify)**: 运行 `node --test tests/all-adapters.test.mjs tests/dsh-next-adapter.test.mjs` 全绿。
- **Acceptance Criteria**:
  - 14 家适配器零错误加载、无绝对路径、端口无碰撞；DSH 静态扫描零越界访问且默认不抢占 `dsh-quota-panel`；`THIRD-PARTY-NOTICES.md` 11 项全齐。

---

### Ticket M3: `obsidian-prism v1.0.9` 全通道移植、三区字体扫描、下一句预测后端与光学深水区

- **Status**: `completed`
- **Dependencies**: `M1`
- **Exclusive Files**:
  - `src/theme/optics-tokens.mjs` (Create)
  - `src/theme/liquid-glass.mjs` (Create)
  - `src/theme/font-rules.mjs` (Create)
  - `src/theme/palettes.mjs`
  - `src/theme/layers.mjs`
  - `src/theme/prism-bridge.mjs`
  - `src/prism/host/index.mjs`
  - `src/prism/host/panel-inject.js`
  - `src/prism/host/wallpaper-inject.js`
  - `src/prism/host/channels/omni-viewer.js` (Create)
  - `src/prism/host/channels/sidebar-studio.js` (Create)
  - `src/prism/host/channels/i18n-thought.js` (Create)
  - `src/prism/host/channels/inline-diff.js` (Create)
  - `src/prism/host/channels/suggester.js` (Create)
  - `src/prism/host/channels/workbench-enhancer.js` (Create)
  - `src/prism/host/channels/context-menu-btw.js` (Create)
  - `src/prism/host/channels/project-partitions.js` (Create)
  - `src/prism/host/channels/side-panel-vtabs.js` (Create)
  - `src/prism/host/channels/custom-assets.js` (Create)
  - `src/prism/host/channels/visual-accents.js` (Create)
  - `src/prism/host/channels/prompt-enhancer.js` (Create)
  - `src/prism/host/channels/context-guard.js` (Create)
  - `src/prism/host/channels/composer-drafts.js` (Create)
  - `src/prism/host/channels/host-perf.js` (Create)
  - `src/prism/host/channels/conv-aura.js` (Create)
  - `src/prism/host/channels/stream-choreography.js` (Create)
  - `src/core/services/font-scanner.mjs` (Create)
  - `src/core/services/prompt-suggest.mjs` (Create)
  - `src/core/services/omni-server.mjs` (Create)
  - `src/core/services/project-partitions-rpc.mjs` (Create)
  - `src/core/services/enhancer-service.mjs` (Create)
  - `src/core/services/composer-drafts-store.mjs` (Create)
  - `src/core/services/gomemlimit-service.mjs` (Create)
  - `src/core/services/os-memory-probe.mjs` (Create)
  - `tests/host-composition.test.mjs`
  - `tests/obsidian-channels.test.mjs` (Create)
- **Interfaces**:
  - Produces:
    - `optics-tokens.mjs`（13-stop 三次贝塞尔 Scrim、128×128 静态 Blue Noise、`APCA Lc` 求解、Admire 模式、`lmix()` + TPDF）
    - `liquid-glass.mjs`（真光学 Apple Liquid Glass 零依赖引擎：`glassMaterial` 3 档 `'classic-frost' | 'liquid-glass' | 'clear-lens'`、完整 `--lg-*` CSS 变量、SVG `feDisplacementMap`/`feColorMatrix` 折射色散滤镜、`regular`/`clear` 双态语义、单层玻璃不嵌套铁律、Chromium `corner-shape: squircle` 渐进增强且严禁 `clip-path`/`overflow: hidden` 截断高光、`data-prism-refraction="off"` 彻底跳过 SVG 滤镜、三大无障碍 `@media` 降级规则）
    - `wallpaper-inject.js`（对 `#agy-prism-stage` 及背景媒体层统一标记 `data-prism-backdrop` 并保障同源/CORS 就绪）
    - `font-rules.mjs`（`ui` / `chat` / `code` / `terminal` 四区规则，严格豁免 `codicon`、`lucide`、`Material Icons`、`FontAwesome`）
    - `palettes.mjs` & `prism-bridge.mjs`（新增 `codex` 成对昼夜 + `codexNativeGeometry`、`daylight-crystal`、`warm-alabaster`）
    - `Ch2 ~ Ch26`、`conv-aura`、`stream-choreography`、`PR #376` 全模块化通道（关闭态 0 注入；无 `localStorage` 读写）
    - 8 个后台伴生服务导出 `registerRoutes(ctx)` 供 `service-registry.mjs` 自动挂载（`prompt-suggest.mjs` 默认 `false`、支持 `agy models` 二级级联、`--settings` 禁工具、12 轮轮转、12 分钟休眠与 Windows `taskkill /T /F` 树清理，缺 `agy` 时返回 `{ available: false, reason: 'agy-not-found' }`）
- **TDD Red-Green Steps**:
  - [x] **Step 1 (Red)**: 新建 `tests/obsidian-channels.test.mjs` 并扩展 `tests/host-composition.test.mjs`，断言：13-stop Scrim 与 APCA Lc 计算、`liquid-glass.mjs` 生成 `--lg-*` 变量、SVG `feDisplacementMap`/`feColorMatrix` 滤镜、`regular`/`clear` 双态、`corner-shape: squircle` 且无 `clip-path`、`data-prism-refraction="off"` 彻底跳过滤镜、三大无障碍 `@media` 降级、#agy-prism-stage 标记 `data-prism-backdrop`、三区字体规则不污染图标字体、`codex` 昼夜与 `daylight-crystal` / `warm-alabaster` CSS 渲染、`Ch2~Ch26` 开关关闭时 `0 B` 输出、`PR #376` 回底按钮偏移修复、`omni-server` 仅绑定 `127.0.0.1` + Token 校验、`composer-drafts-store` 跨重启持久且零 `localStorage`、`prompt-suggest` 缺失 `agy` 优雅降级与子进程树清理。运行确认红灯。
  - [x] **Step 2 (Green)**: 逐步实现光学令牌、真光学液态玻璃引擎、三区字体、主题桥接、`src/prism/host/channels/*` 17 个通道与 `src/core/services/*` 8 个 Daemon 服务。
  - [x] **Step 3 (Verify)**: 运行 `node --test tests/host-composition.test.mjs tests/obsidian-channels.test.mjs` 全绿。
- **Acceptance Criteria**:
  - 全部 `Ch2~Ch26` 通道按独立开关精准装配/卸载；`liquid-glass.mjs`、`data-prism-backdrop` 与 `data-prism-refraction="off"` 降级全通过；三区字体豁免图标字体；`prompt-suggest` 无 `agy` 不报错且无孤儿进程泄漏；无 `obsidian-prism-css` 冲突与 `localStorage` 使用。

---

### Ticket M4: `codex-theme` + `agy-capsule` 可观测、活动视图、时间轴、启动面板、推理条与 SQLite 分析融合

- **Status**: `completed`
- **Dependencies**: `M1`
- **Exclusive Files**:
  - `src/analytics/sqlite-readonly.mjs` (Create)
  - `src/analytics/ag-protobuf.mjs` (Create)
  - `src/analytics/ag-ls-log.mjs` (Create)
  - `src/analytics/usage-aggregator.mjs` (Create)
  - `src/analytics/activity-previews.mjs` (Create)
  - `src/analytics/ssh-remote.mjs` (Create)
  - `src/prism/telemetry/capsule-engine.mjs` (Create)
  - `src/prism/timeline/conversation-timeline.mjs` (Create)
  - `src/prism/launch/launch-panel.mjs` (Create)
  - `src/prism/efficiency/activity-view.js` (Create)
  - `src/prism/efficiency/ag-settings-ui.js` (Create)
  - `src/prism/efficiency/deadlock-zoom-guards.js` (Create)
  - `src/prism/efficiency/i18n-engine.js` (Create)
  - `src/prism/efficiency/i18n-antigravity.json` (Create)
  - `src/prism/optical/effort-slider.js`
  - `src/prism/optical/slider-coexist.js`
  - `src/prism/optical/crystal-prism-core.js` (Create)
  - `src/prism/optical/model-glyph-crystal.js` (Create)
  - `src/prism/optical/motion-themes-9.js` (Create)
  - `src/prism/optical/model-picker-enhanced.js` (Create)
  - `tests/sqlite-and-telemetry.test.mjs` (Create)
- **Interfaces**:
  - Produces:
    - `sqlite-readonly.mjs`（`?mode=ro&immutable=1`、5000ms 闲置自动闭库、读前/读后 `fileStamp` + DB Header `24..27` + WAL Header `12..23` 双指纹防脏读）
    - `ag-protobuf.mjs` + `usage-aggregator.mjs`（182 天明细、14d/12w/12m 按模型系列堆叠柱图、53 周热力图、7×24 分时、分叉去重、子智能体归并、单轮多模型 `(+N)` 拆分、`quota-export.json`、`registerRoutes(ctx)`）
    - `activity-previews.mjs` + `activity-view.js`（`Ctrl+Alt+U`、优先区+按日分组、两行预览、拖拽排序、内联重命名、已读清理、`registerRoutes(ctx)`）
    - `ssh-remote.mjs`（`sshHosts` 白名单只读脱敏统计、`registerRoutes(ctx)`）
    - `capsule-engine.mjs`（合并 `vial-core`、`⚡` 路由微标、`PR #368`、`6×6` 额度条、周限额 `5h` 暂停态、匀速消耗参考刻度线、4 段上下文明细、三色速度点 + 15s 保持、加权均值±标准差、第三胶囊请求失败+30s首字排队、缓存黄红倒计时、Vertex AI 与空窗隐藏、单一 `#ds-telemetry-bar` 防重容器）
    - `conversation-timeline.mjs`（右侧时间轴 + `bubble_colors` 单条消息独立标色同步，跨端通用语义锚点适配）
    - `launch-panel.mjs`（`home-studio` + `agy-launch` 统一容器，支持 `{时段}/{星期}/{日期}` 轮换、四角图文与 `<640px` 矮窗口自动退让）
    - `model-picker-enhanced.js`（含 `Ch8 periodic-i18n-9loc`、模型隐藏/圆点/去徽章/悬停展开）+ `effort-slider.js` / `motion-themes-9.js`（9 套 3D 推理条 + 右键局部调参 + `slider-coexist.js` 单滑条退让）
    - `i18n-engine.js`（2,400+ 词条 `WeakMap` 原地汉化、跳过代码/Diff/分支/项目/模型名、`user/i18n.override.json` 热覆写）+ `ag-settings-ui.js` + `deadlock-zoom-guards.js`
- **TDD Red-Green Steps**:
  - [x] **Step 1 (Red)**: 新建 `tests/sqlite-and-telemetry.test.mjs`，覆盖：SQLite `?mode=ro&immutable=1` 打开、不生成 `-wal`/`-shm`、并发修改文件指纹触发双指纹重读防脏读、闲置闭库、Protobuf 单轮多模型 `(+N)` 拆分与 `/btw` 切片、14d/12w/12m 堆叠汇总、`ssh-remote` 非白名单拒绝、6×6 配额与 4 段上下文/第三胶囊状态机、时间轴单条标色同步、启动面板 `<640px` 自动退让、推理条与 `slider-coexist` 互斥、`i18n-engine` 跳过 `<code>/<pre>` 与 `WeakMap` 秒切还原。运行确认红灯。
  - [x] **Step 2 (Green)**: 实现上述分析器、遥测、时间轴、启动面板、推理条与效率 UI 模块。
  - [x] **Step 3 (Verify)**: 运行 `node --test tests/sqlite-and-telemetry.test.mjs` 全绿。
- **Acceptance Criteria**:
  - SQLite 无 `-wal/-shm` 残留且并发写防脏读通过；重叠容器均有单容器护栏；`6×6`、`activityView`、时间轴、启动面板与 9 套 3D 推理条功能齐全且开关可控。

---

### Ticket M5: 桌宠生态融合、同目录光学内核 Diff 合并与 `73db54d` 强锁定

- **Status**: `completed`
- **Dependencies**: `M1`
- **Exclusive Files**:
  - `src/prism/optical/dual-mascot-rig.js`
  - `src/prism/optical/motion-engine.js`
  - `src/prism/optical/animated-icons.js`
  - `src/prism/optical/prism-rim-canvas.js`
  - `src/prism/optical/ripple-core.js`
  - `src/prism/optical/smooth-caret.js`
  - `src/prism/optical/mascot-bond-and-season.js` (Create)
  - `src/prism/optical/input-pet.js` (Create)
  - `src/prism/optical/optical-suite.js`
  - `sidecars/desktop_pet/desktop_pet.mjs` (Create)
  - `sidecars/desktop_pet/desktop_pet.ps1` (Create)
  - `scripts/build-optical-bundle.mjs`
  - `src/prism/optical/optical-bundle.js`
  - `src/channels/dsh-plugin/lib/optical-bundle.js`
  - `tests/mascot-73db54d-lock.test.mjs` (Create)
- **Interfaces**:
  - Produces:
    - `dual-mascot-rig.js`（diff 合并 `obsidian-prism v1.0.9` 2.5D 背光与非整数 DPI 对齐，100% 保留 `73db54d` 6 剧场 + 4 保活选项，暴露 `mascotBond` 与 `winterDecor` 挂接点）
    - `motion-engine.js`（导出统一零依赖弹簧/物理原语与 `4× dt` / `prefers-reduced-motion` / `streaming` 节流器供 M6 微交互引擎只读调用）
    - `mascot-bond-and-season.js`（`Ch10.5` 双猫羁绊 + 冬日围巾雪花粒子池）
    - `input-pet.js`（5 态多态输入框桌宠引擎，支持用户自定义静态图/GIF/APNG/WebP 与 40..112px 尺寸，零 `@ZipZipPipe` 美术资源）
    - `sidecars/desktop_pet/desktop_pet.mjs` + `desktop_pet.ps1`（`registerRoutes(ctx)` 管理透明置顶悬浮窗、`WS_EX_NOACTIVATE`、`Local\DreamSkinDesktopPet` 单实例互斥锁与 `-ParentPid` 1.5s 看门狗防孤儿）
    - `build-optical-bundle.mjs`（新增 `--sync` 防覆盖护锁：检测 `dual-mascot-rig.js` 自主待机标记时拒绝直接覆盖；重建双端 `optical-bundle.js`）
- **TDD Red-Green Steps**:
  - [x] **Step 1 (Red)**: 新建 `tests/mascot-73db54d-lock.test.mjs`，断言：`dual-mascot-rig.js` 必须包含 `autoTower`、`butterflyChase`、`teaBreak`、`peekabooHide`、`habitatVisit`、`miniParty` 与 `return options.storage || null;`、`keepAliveWhileVisible`、`dozeAfterMs`、`dozeAfterNightMs`、`firstTheaterDelayMs` 且零直接 `localStorage` 回退；`build-optical-bundle.mjs --sync` 拒覆盖保护生效；`input-pet.js` 5 态流转且包内不含 `@ZipZipPipe` 资产；`desktop_pet.ps1` 含 `Local\DreamSkinDesktopPet` 与 `-ParentPid` 看门狗逻辑（并附真实父进程退出关闭集成验证）；双端 `optical-bundle.js` 静态扫描零外网/零 `localStorage`。运行确认红灯。
  - [x] **Step 2 (Green)**: 逐文件人工 diff 合并 6 个光学内核文件，编写 `mascot-bond-and-season.js`、`input-pet.js`、`desktop_pet.mjs/.ps1`，升级 `build-optical-bundle.mjs` 并重建双端 Bundle。
  - [x] **Step 3 (Verify)**: 运行 `node --test tests/mascot-73db54d-lock.test.mjs tests/host-composition.test.mjs` 全绿。
- **Acceptance Criteria**:
  - `73db54d` 锁死单测全绿；`desktop_pet.ps1` 父进程退出时自动终止无残留；无任何第三方专有 Gemini 娘图片资产。

---

### Ticket M6: 89 款原生微交互引擎（10 槽 + 工坊 + DSH 编译器）、Prism Dock 与 Studio 大屏 UI

- **Status**: `completed`
- **Dependencies**: `M1, M3, M4, M5`
- **Exclusive Files**:
  - `src/prism/micro/catalog.mjs` (Create)
  - `src/prism/micro/engine.mjs` (Create)
  - `src/prism/micro/ui-moments-54.mjs` (Create)
  - `src/prism/micro/native-spring-35.mjs` (Create)
  - `src/prism/micro/host-overlay.mjs` (Create)
  - `src/prism/micro/dsh-micro-compiler.mjs` (Create)
  - `src/prism/host/prism-dock.js` (Create)
  - `src/studio-ui/app.mjs`
  - `src/studio-ui/styles.css`
  - `src/studio-ui/template.html`
  - `src/studio-ui/dist/index.html`
  - `scripts/build-studio-ui.mjs`
  - `scripts/dsh-live-preview-server.mjs`
  - `tests/micro-89-catalog.test.mjs` (Create)
  - `tests/studio-daemon-and-ui.test.mjs`
- **Interfaces**:
  - Consumes: `src/prism/optical/motion-engine.js`（只读导入弹簧与物理原语）
  - Produces:
    - `catalog.mjs`（89 项完整元数据：36 `ui-moments` 控件 + 18 `ui-moments` 加载器 + 35 原生重构 `rb-*`）
    - `engine.mjs` + `ui-moments-54.mjs` + `native-spring-35.mjs`（10 大 `microSlots` 与 `activeWidgets` 原生渲染器，支持尺寸/颜色/速率参数、`IntersectionObserver` 离屏暂停、`document.hidden` 冻结、`destroyAll()` 30ms 内清空）
    - `host-overlay.mjs`（宿主 DOM 严守 `pointer-events: none` 特效层与 `passive` 监听，绝不替换/销毁宿主节点）
    - `dsh-micro-compiler.mjs`（导出 `compileDshMicroFragment(v5Config)` 按需生成极简零依赖 `active-micro.js`）
    - `prism-dock.js`（Shadow DOM 工作台、3 核心 + 3 可隐藏页签、380–560px 拖拽、独立 `settingsLanguage`/`language`、英中双字体、对齐/密度/阴影/动画，以及 `liquid-glass` 材质皮肤与 `--lg-*` 实时调参）
    - `studio-ui` 五大主工作区（「换肤与字体」「AI 效率套件」「用量与分析大屏」「微交互换装与工坊」「客户端与热更新」+ `coexist-yield` 横幅与安全接管引导）：开关 / `SegmentedControl` / `Slider` / 按钮（`pressStretch`/`filled`/`destructive`/`loading`）及底部/侧栏导航支持 `liquid-glass` 材质皮肤与按压拉伸，完整开放 `appearance.liquidGlass`（3 档材质与全部 `--lg-*` 参数）调参且遵守单层玻璃不嵌套铁律，由 `build-studio-ui.mjs` 重建 `dist/index.html`；升级 `dsh-live-preview-server.mjs` 支持 DSH NEXT + Antigravity v2.40 双视图演练
- **TDD Red-Green Steps**:
  - [x] **Step 1 (Red)**: 新建 `tests/micro-89-catalog.test.mjs` 并升级 `tests/studio-daemon-and-ui.test.mjs`，断言：89 项 ID 精准无重（36+18+35=89）、10 大插槽映射与 `activeWidgets` 挂载、零 `react`/`framer-motion`/`glisse` npm 导入且无源码导出接口、宿主层 `pointer-events: none` 校验、`dsh-micro-compiler` 产物零外网/零 `localStorage` 且未选模块 0 字节、`/api/state` 返回 `version: '5.0.0'` + `v5Store` + `v4Store` 投影、Studio `dist/index.html` 含 5 大工作区、89 项工坊交互、`liquid-glass` 材质控件（`pressStretch`）与 `--lg-*` 调参（无 `clip-path` 截断高光且单层玻璃不嵌套）。运行确认红灯。
  - [x] **Step 2 (Green)**: 实现 89 款纯原生微交互全模块、`prism-dock.js`、升级 `studio-ui`（含 `liquid-glass` 皮肤与 `--lg-*` 调参面板）与 `dsh-live-preview-server.mjs`，执行 `node scripts/build-studio-ui.mjs`。
  - [x] **Step 3 (Verify)**: 运行 `node --test tests/micro-89-catalog.test.mjs tests/studio-daemon-and-ui.test.mjs` 全绿。
- **Acceptance Criteria**:
  - 89 款全部可试玩可调参可开关；Studio 与 Prism Dock 控件支持 `liquid-glass` 材质与 `--lg-*` 调参（零 `glisse`/React 依赖）；宿主覆盖层零破坏 DOM；`dist/index.html` 确定性构建无语法错；M2 `dsh-plugin` 实测可消费 `compileDshMicroFragment()` 产物。

---

### Ticket M7: 4× CPU 量化压测、E2E 全链路与本机双目录安全部署验收

- **Status**: `completed`
- **Dependencies**: `M1, M2, M3, M4, M5, M6`
- **Exclusive Files**:
  - `tests/perf-4x-cpu.test.mjs` (Create)
  - `.lemon/e2e-verify.mjs`
  - `scripts/deploy-local.mjs`
- **Interfaces**:
  - Produces:
    - `tests/perf-4x-cpu.test.mjs`（量化性能门禁）
    - 更新后的 `.lemon/e2e-verify.mjs`（v5.0 全链路验证：14 端适配器、`v4-store.v4.bak.json` + `v5-store.json` 迁移、`%LOCALAPPDATA%\DreamSkin\dsh\` 镜像与 `active-micro.js`、`coexist-yield` 保护校验、SQLite 只读大屏接口、89 微交互装载）
    - 更新后的 `scripts/deploy-local.mjs`（含 `--dry-run`、`.git` 保护检测、安全部署至 `C:\Users\Janson\.gemini\config\plugins\dreamskin-prism` 与 `C:\Users\Janson\.dsh\plugin-packages\dsh-plugin-dreamskin`，绝不触碰 `obsidian-prism` 目录与配置）
- **TDD Red-Green Steps**:
  - [x] **Step 1 (Red)**: 编写 `tests/perf-4x-cpu.test.mjs`，验证：`4× dt`（`66.7ms`/帧）下 `motion-engine.js` / `micro/engine.mjs` 自适应降频单步耗时 `<= 16ms` 且活跃弹簧有界；`streaming === true`、`document.hidden === true` 或离屏态下装饰性 `rAF` 调度 `=== 0` 且活跃粒子 `=== 0`；`prefers-reduced-motion` 下 1 步直落终态（`done === true`、挂起定时器 `=== 0`、粒子 `=== 0`）；Liquid Glass `refraction: 'auto'` 在流式输出、滚屏、失焦或 `4× CPU` 降速时自动将根容器属性切换为 `data-prism-refraction="off"`（彻底跳过 SVG 滤镜而非仅设 `--lg-glass-bend: 0`），空闲或悬停恢复，且样式表包含 `@media (prefers-reduced-transparency: reduce)`、`@media (prefers-contrast: more)` 与 `@media (prefers-reduced-motion: reduce)` 降级规则。运行验证。
  - [x] **Step 2 (Green)**: 如 M3/M5/M6 引擎存在越界则回溯对应责任模块修复（严禁篡改测试阈值），更新 `.lemon/e2e-verify.mjs` 与 `scripts/deploy-local.mjs`。
  - [x] **Step 3 (Full Verify & Deploy)**:
    1. 运行 `node --test tests/*.test.mjs`（100% 全绿，0 FAIL）；
    2. 运行 `node .lemon/e2e-verify.mjs`（PASS）；
    3. 运行 `node scripts/deploy-local.mjs` 安全部署至本机双插件目录；
    4. 实机验证：确认 `C:\Users\Janson\.gemini\config\plugins\obsidian-prism` 与 `config.json` 中 `obsidian-prism.enabled` 原封不动；验证 `dreamskin-prism` 在 Antigravity 进入 `coexist-yield` 安全退让、Studio 独立大屏 182 天 / 14d/12w/12m 用量图表与 89 款微交互工坊正常、DSH NEXT 原生双半体插件热加载成功且零外网/凭证违规；
    5. 更新 `.lemon/v5-ledger.json` 所有里程碑为 `completed`。
- **Acceptance Criteria**:
  - 全量单元测试、4× CPU 压测（含 Liquid Glass `refraction: 'auto'` 降级与三大无障碍 `@media` 校验）、`e2e-verify.mjs` 全部通过；双插件目录部署完成且实机 `coexist-yield`、Studio 大屏、DSH NEXT 实机验证通过。
