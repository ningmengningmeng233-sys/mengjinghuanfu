<div align="center">

<br />

# DreamSkin Prism v5.0（梦境换肤 5.0）

### 六大外观模式 · 哈基米 Edition 2.0 融合 · 梵高实时画境 · 液态玻璃面板

一套面向 **Antigravity（含 AGY Lab）、DSH NEXT、Cherry Studio、Codex、Cursor、VS Code 等 13 款 AI 桌面客户端** 的免费开源换肤与交互工作台。<br />
**零修改官方安装包（`app.asar`） · 零 npm 运行时依赖 · 零账号凭据触碰 · 随时一行干净卸载。**

<br />

[![Version](https://img.shields.io/badge/v5.0.1-0f172a?style=flat-square&labelColor=0f172a&color=67e8f9)](https://github.com/ningmengningmeng233-sys/mengjinghuanfu)
&nbsp;
[![License](https://img.shields.io/badge/GPL--3.0--only-0f172a?style=flat-square&labelColor=0f172a&color=a78bfa)](LICENSE)
&nbsp;
[![Node](https://img.shields.io/badge/Node.js-%3E%3D22.13-0f172a?style=flat-square&labelColor=0f172a&color=38bdf8)](https://nodejs.org)
&nbsp;
[![Non-Invasive](https://img.shields.io/badge/app.asar-零侵入零风控-0f172a?style=flat-square&labelColor=0f172a&color=34d399)](#-大家最关心的-2-个问题零风控与不花眼)

<br />

<img src="docs/showcase/01-hero-showcase.jpg" alt="DreamSkin Prism v5.0 实机四联效果：哈基米2.0双画廊、纯代码BSP晶体断层开屏、梵高星月夜实时流动、莱茵生命工业蓝图" width="100%" />

*左上：哈基米 2.0 碎镜星穹/星海回眸画廊 · 右上：纯代码递归 BSP 晶体断层开屏 · 左下：梵高《星月夜》WebGL2 实时流动 · 右下：莱茵生命工业蓝图*

</div>

---

## ⚡ 30 秒极速安装（3 种方式任选）

前置要求：**Node.js >= 22.13.0**（无需 `npm install`，零第三方运行时依赖）。

### 方式 1：把链接发给你的 AI，一句话自动装（最省心）
直接把本仓库地址发给 **Antigravity / Cursor / Codex / Claude Code / Windsurf**，说一句：
> **「帮我按仓库里的 `SKILL.md` 安装梦境换肤 5.0」**

AI 会自动执行预检、安装、校验清单并告诉你怎么打开工作台。

### 方式 2：小白双击启动（Windows / macOS）
1. 点击本页右上角绿色 **`Code → Download ZIP`** 下载并解压；
2. **Windows**：直接双击根目录的 **`一键安装并打开工作台.bat`**（想还原时双击 **`一键卸载还原.bat`**）；
3. **macOS**：双击 **`install-macos.command`**（或在终端执行 `bash install-macos.command`）。

### 方式 3：命令行一行安装 / 启动工作台 / 体检 / 卸载
```bash
git clone https://github.com/ningmengningmeng233-sys/mengjinghuanfu.git
cd mengjinghuanfu

# 1. 一键安装到 Antigravity / AGY Lab / DSH NEXT，并自动打开网页工作台
node install.mjs --open

# 常用管理命令（全部零修改 app.asar）
node install.mjs studio       # 随时启动本地工作台（全 13 端通用，仅监听 127.0.0.1）
node install.mjs doctor       # 运行「零风控安全自检 + 本机客户端体检」
node install.mjs uninstall    # 随时一行干净卸载还原（默认保留自存壁纸，加 --purge-data 连配置一并清理）
```

> **急救快捷键**：任意时刻在目标客户端窗口内连按 **4 次 `Esc`** 或按 **`Ctrl+Alt+Shift+R`** 瞬时恢复原生界面。

---

## 🛡️ 大家最关心的 2 个问题：零风控与不花眼

### 1. 会不会触发官方风控或封号？—— 零侵入本地架构
DreamSkin Prism **绝对不会修改 `app.asar`、不改官方数字签名、不拦截任何模型 API 请求、不读取账号 Cookie/Token**。它本质上是运行在 `127.0.0.1` 本地回环的纯视觉层样式与画布渲染，与打开浏览器开发者工具微调界面 CSS 原理一致：

```mermaid
flowchart LR
  A["本地工作台 Studio\n(127.0.0.1 回环)"] -->|纯前端 CSS / Canvas / WebGL2| B["客户端渲染层\n(视觉美化 · 切后台自动停帧)"]
  A -.->|严禁触碰 0 字节| C["官方 app.asar / 数字签名"]
  A -.->|严禁拦截 0 请求| D["模型 API / 账号凭据 Cookie"]
  E["本地 SQLite 只读分析"] -->|"?mode=ro&immutable=1"| F["本地历史用量统计\n(WAL非空自动避让)"]
```

你随时可以运行 `node install.mjs doctor` 在本地复验全部 270+ 个文件的 SHA-256 与零凭据读取红线。

### 2. 壁纸/名画会不会太花看不清字？—— 内置实时「文字清晰度守卫」与自动护眼
我们在真实用户反馈基础上专门强化了阅读清晰度：
- **预览舞台实时守卫徽标**：工作台右下角实时判断当前背景清晰度（`文字超清` / `清晰均衡` / `偏花 · 一键护眼`），点一下即可在**保留壁纸与名画流动**的前提下瞬间拉满文字与代码对比度；
- **APCA 人眼感知调色 × 自动驾驶护眼**：Antigravity 与 DSH NEXT 切到 Git Diff 或终端时自动柔暗背景、稳住 `APCA Lc >= 75` 正文对比度，并支持色觉无障碍青绯 Diff 与低电量自动停帧省电。

<div align="center">
<img src="docs/showcase/02-readability-showcase.jpg" alt="御窑宣纸浅色护眼画境与 APCA Lc 75.0 自动驾驶护眼 Diff 对比" width="100%" />
*左：御窑宣纸 · 穿云水墨（浅色高对比阅读） · 右：APCA Lc 75.0 自动驾驶护眼 Diff（壁纸自动柔暗，代码与红绿/青绯 Diff 清晰锐利）*
</div>

---

## ✨ v5.0 核心特性一览

### 1. 六大外观模式 × 9 套一键整套预设
- **黑曜光学（Optical）**：300Hz 棱镜流光边框、地平线光场、6 只像素桌宠（含自研双猫待机小剧场）与 22 粒子加速星轨滑块。
- **梦境壁纸（Wallpaper）**：Steam 创意工坊（`431960`）动态壁纸 / Puppet 骨骼场景 / 本地视频 + Apple Liquid Glass 物理色散液态玻璃。
- **自由混搭（Hybrid）**：光学特效与动态壁纸智能仲裁共存，单键切换不冲突。
- **艺术画境（Art Canvas）**：内置 **宣墨、卡西尼星空、印象厚涂、梵高《星月夜》《麦田群鸦》** 4 套零依赖实时 WebGL2 动态名画（切后台/减动效严格 0% GPU 占用），支持一句话或拖图**本地离线锻造**专属画境包。
- **莱茵生命终端（Rhine Lab）**：工业测绘暖白/暖炭双底色、6 种程序化测绘蓝图（含孤星星轨与棱镜光路）、战术开屏与 4 种切回窗口动效。
- **Codex 极简昼夜（Codex Minimal）**：纯白 / `#181818` 炭灰双主题与三区字体分离，反重力端提供 4,307 词防误翻中文界面汉化。
- **9 套内置一键预设**：含全新 **「碎镜星穹 · 晶曜」** 与 **「星昼浅瓷 · 白昼」** 两套哈基米 2.0 招牌预设。

### 2. 哈基米 Edition 2.0 授权深度融合
- **双层按需壁纸画廊 + 自适应转码**：内置「星海回眸」与「碎镜星穹 · 60fps」轻量预览图，4K 动态 / 2K 静态壁纸包按需拉取（不膨胀仓库体积），附带零依赖 MP4 头解析与 `ffmpeg` / WinRT / AVFoundation 三路自适应转码及 LRU 缓存。
- **四套高定磨砂质感**：`晶曜（Crystal）`、`丝绒（Velvet）`、`极光（Aurora）`、`星昼浅瓷（Daylight）`，支持 4 档模糊与 4 档亮度调节。
- **递归 BSP 晶体断层开屏动画**：纯 2D Canvas 零视频依赖（支持完整 5s / 极速 2.6s / 关闭三档与 Studio 现场试播）。
- **宿主互动与效率套件（`ch28-hakimi-suite`）**：侧边栏 60fps 断裂晶簇、聊天框顶沿积雪吹散融化、输入框「趴猫」与悬停 5 枚快捷光环球（材质 / 模糊 / 面板 / 亮度 / 开屏）、106 动作扩展包按需热解锁、零依赖中国农历节日/三餐/6 档额度联动、上下文监控 + 一键 `/compact`、会话文件胶囊右键直达资源管理器/访达及简/繁/EN/日/한 五语适配。

### 3. 实用工程与效率工具集
- **Glisse 液态玻璃配置面板**：静置极简，按住开关化作清透水滴折射轨道，拖动滑块升起 26×18 放大透镜，420~680px 窄侧栏零横向溢出。
- **零文件一秒抄作业**：一键复制 `DS5-1` 短口令或导出内嵌配方的 PNG 隐写配置海报图，拖进工作台 1 秒还原配色（默认剥离本地路径与设备标识）。
- **89 款微交互与宿主轻量动态挂件 · 182 天只读 SQLite 用量大屏 · 13 端界面自愈雷达**：支持延迟瀑布流、26 周热力图与 `< 2ms` 几何自愈。

---

## 🖥️ 支持客户端与平台说明

| 适配层级 | 客户端 | 通道与状态说明 |
| :--- | :--- | :--- |
| **深度适配** | **Antigravity（含 AGY Lab）** | 原生右侧边栏插件 + 温和 CDP 通道、内置浏览器圆角避让、4,307 词汉化、182 天只读 SQLite 用量分析、遇 `obsidian-prism` 礼貌让出共存 |
| **深度适配** | **DSH NEXT** | 原生双半体插件直连（零调试端口依赖），完整接入实时画境（含梵高星月夜）、莱茵终端、自动驾驶护眼、哈基米套件与轻量微挂件 |
| **兼容配置（11 端）** | **Cherry Studio、Codex 桌面版（MSIX）、Cursor、VS Code、ZCode、Windsurf、Kiro、MiniMax Code、Qoder、OpenCode、WorkBuddy / T3Code** | 统一多端适配器配置与界面自愈雷达（欢迎在 Issue 反馈各端新版样式适配） |

- **Windows 10 / 11**：主力实机开发与全量验证平台（支持独立 `.lnk` 快捷方式原图标换肤与 Win32 桌宠）。
- **macOS（`darwin`）**：已补齐核心运行路径、DSH NEXT 发现、AGY Lab 共存检测/会话扫描/部署目标与跨平台 `darwin` 单元测试；因作者手头暂无 Mac 真机，欢迎 Mac 用户实测并提交 Issue / PR。

---

## 🔧 开发者构建与测试

```bash
# 全量重建前端包、艺术画境包、单 HTML 工作台与 SHA-256 清单
npm run build:all

# 运行全量自动化回归测试（230+ 项单测）与真实浏览器 10 视口冒烟
node --disable-warning=ExperimentalWarning --test --test-concurrency=3 tests/*.test.mjs
node tests/studio-browser-smoke.cjs
```

---

## 📜 开源协议与社区致谢

本项目因深度集成并跨平台适配了 `RMvdesi/obsidian-prism`（`GPL-3.0-only`），整体遵循 **GNU General Public License v3.0 (`GPL-3.0-only`)**，完整上游版权与授权清单见 [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md)：

- **[`hillarybeasley8876-dot/antigravity-hakimi-theme`](https://github.com/hillarybeasley8876-dot/antigravity-hakimi-theme)** *(Edition 2.0 / v11.32，已获原作者授权直接使用)* — 双层按需画廊、4 套磨砂材质与贴图、递归 BSP 晶体断层开屏、断裂晶簇/积雪、趴猫光球与效率套件（上游 106 动作与音效致谢 `Chenxuan-Xie/antigravity-gemini-pet`、`oliverpan0755/antigravity-pet`、`PC2005-cloud/dsh-pet`，均为 MIT）。
- **[`Spanless/AgyTheme`](https://github.com/Spanless/AgyTheme)** *(MIT)* — 宣墨/星空/印象厚涂/梵高实时 WebGL2 画境与延迟瀑布流架构。
- **[`RMvdesi/obsidian-prism`](https://github.com/RMvdesi/obsidian-prism)** *(GPL-3.0-only)* — 黑曜光学内核、工作台通道与像素桌宠框架。
- **[`azwosile/agy-wallpaper-prism`](https://github.com/azwosile/agy-wallpaper-prism)** *(MIT，已获原作者授权)* — 动态壁纸、Puppet 骨骼引擎与 6 层液态玻璃底座。
- **[`nkjDSLcvanv/antigravity-codex-theme`](https://github.com/nkjDSLcvanv/antigravity-codex-theme)** *(MIT)* — Codex 昼夜主题、4,307 词汉化与 182 天只读 SQLite 用量分析思路。
- **[`soulunamoonyue/antigravity-rhine-theme`](https://github.com/soulunamoonyue/antigravity-rhine-theme)** *(MIT)* — 莱茵生命终端蓝图与战术开屏美学参考。
- **[`Lumidarin/agy-capsule`](https://github.com/Lumidarin/agy-capsule)** *(MIT)* — 推理胶囊、对话时间轴与启动面板思路。
- 感谢 `0DNANCY/agy-claude-style`、`guanmo-ai/ui-moments`、`React Bits Micro`、`@小月月horiuchi` 等所有开源贡献者。

---

<div align="center">

<br />

*愿每一次打开屏幕，都像推开一扇既通透又不伤眼的窗。*

Crafted by **lemon** · 如果 **DreamSkin Prism** 曾让你的桌面变得更顺眼一点，欢迎点一颗 **Star ⭐** 或提 Issue 反馈！

</div>
