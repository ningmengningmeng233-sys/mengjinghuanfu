<div align="center">

<br />

# DreamSkin Prism v5.0.0

### 六大模式 · 实时名画 · 液态玻璃面板 · 哈基米 Edition 2.0 融合

一套面向 **13 款主流 AI 桌面客户端** 的跨端换肤与交互增强工作台。<br />
零修改官方安装包（`app.asar`）、零新增 npm 运行时依赖、本地只读零外联、遇同类插件礼貌退让和平共存。

<br />

[![Version](https://img.shields.io/badge/v5.0.0-0f172a?style=flat-square&labelColor=0f172a&color=67e8f9)](https://github.com/ningmengningmeng233-sys/mengjinghuanfu)
&nbsp;
[![Author](https://img.shields.io/badge/Author-lemon-0f172a?style=flat-square&labelColor=0f172a&color=f9a8d4)](https://github.com/ningmengningmeng233-sys/mengjinghuanfu)
&nbsp;
[![License](https://img.shields.io/badge/GPL--3.0--only-0f172a?style=flat-square&labelColor=0f172a&color=a78bfa)](LICENSE)
&nbsp;
[![Non-Invasive](https://img.shields.io/badge/app.asar-零侵入-0f172a?style=flat-square&labelColor=0f172a&color=34d399)](#五工程红线与克制的边界)

</div>

---

## 一、v5.0.0 核心特性一览

### 1. 六大外观模式 × 9 套一键整套预设
- **黑曜光学（Optical）**：300Hz 棱镜流光边框、地平线光场、6 只像素桌宠（含自研双猫待机小剧场）与 22 粒子加速星轨滑块。
- **梦境壁纸（Wallpaper）**：Steam 创意工坊（`431960`）动态壁纸 / Puppet 骨骼场景 / 本地视频 + Apple Liquid Glass 物理色散液态玻璃。
- **自由混搭（Hybrid）**：光学特效与动态壁纸智能仲裁共存，单键切换不冲突。
- **艺术画境（Art Canvas）**：内置 **宣墨、卡西尼星空、印象厚涂、梵高《星月夜》《麦田群鸦》** 4 套零依赖实时 WebGL2 动态名画（切后台/减动效严格 0% GPU 占用），支持一句话或拖图**本地离线锻造**专属画境包。
- **莱茵生命终端（Rhine Lab）**：工业测绘暖白/暖炭双底色、6 种程序化测绘蓝图（含孤星星轨与棱镜光路）、战术开屏与 4 种切回窗口动效。
- **Codex 极简昼夜（Codex Minimal）**：纯白 / `#181818` 炭灰双主题与三区字体分离，反重力端提供 4,307 词防误翻中文界面汉化。
- **9 套内置一键预设**：含全新 **「碎镜星穹 · 晶曜」** 与 **「星昼浅瓷 · 白昼」** 两套哈基米 2.0 招牌预设。

### 2. 哈基米 Edition 2.0 全量深度融合（已获原作者授权）
- **双层按需壁纸画廊 + 自适应转码**：内置「星海回眸」与「碎镜星穹 · 60fps」轻量预览图，4K 动态 / 2K 静态壁纸包走 Releases 按需下载（不膨胀仓库体积），附带零依赖 MP4 头解析与 `ffmpeg` / WinRT / AVFoundation 三路自适应转码及 LRU 缓存。
- **四套高定磨砂质感与微纹理贴图**：`晶曜（Crystal）`、`丝绒（Velvet）`、`极光（Aurora）`、`星昼浅瓷（Daylight）`，支持 4 档模糊（含半/四分之一分辨率 GPU 填充率优化）与 4 档亮度调节。
- **递归 BSP 晶体断层开屏动画**：纯 2D Canvas 零视频依赖（支持完整 5s / 极速 2.6s / 关闭三档与 Studio 现场试播）。
- **宿主互动与效率套件（`ch28-hakimi-suite`）**：侧边栏 60fps 断裂晶簇、聊天框顶沿积雪吹散融化、输入框「趴猫」与悬停 5 枚快捷光环球（材质 / 模糊 / 面板 / 亮度 / 开屏）、106 动作扩展包按需下载热解锁、零依赖中国农历节日/三餐/6 档额度联动、7 个互动音效、上下文监控 + 一键 `/compact`、会话文件胶囊右键直达资源管理器/访达、星光晶体思考强度滑块及简/繁/EN/日/한 五语适配。

### 3. 生产级质感与实用工程工具
- **Glisse 液态玻璃配置面板**：静置极简，按住开关化作清透水滴折射轨道，拖动滑块升起 26×18 放大透镜，支持 420~680px 窄侧栏零横向溢出。
- **APCA 人眼感知调色 × 自动驾驶护眼**：反重力与 DSH 看 Git Diff / 终端自动柔暗背景，支持 APCA Lc 对比度保底、色觉无障碍青绯 Diff 与低电量省电模式。
- **零文件一秒抄作业**：一键复制 `DS5-1` 短口令或导出内嵌配方的 PNG 隐写配置海报图，拖进工作台 1 秒还原配色（默认剥离本地路径与设备标识）。
- **89 款微交互与宿主轻量动态挂件 · 182 天只读 SQLite 用量大屏 · 13 端界面自愈雷达**：只读 `?mode=ro&immutable=1` + 双指纹 WAL 守护，内置延迟瀑布流、26 周热力图与 `< 2ms` BFS 几何自愈。

---

## 二、支持客户端矩阵（13 端）

| 适配层级 | 客户端 | 核心通道与说明 |
| :--- | :--- | :--- |
| **深度适配** | **Antigravity（含 AGY Lab）** | 原生右侧边栏插件 + 温和 CDP 通道、内置浏览器圆角避让、4,307 词汉化、182 天只读 SQLite 用量分析、遇 `obsidian-prism` 礼貌让出共存 |
| **深度适配** | **DSH NEXT** | 原生双半体插件直连（零调试端口依赖），完整接入实时画境、莱茵终端、自动驾驶护眼、哈基米套件与轻量动态微挂件 |
| **兼容配置（11 端）** | **Cherry Studio、Codex 桌面版（MSIX）、Cursor、VS Code、ZCode、Windsurf、Kiro、MiniMax Code、Qoder、OpenCode、WorkBuddy / T3Code** | 统一多端适配器配置与界面自愈雷达支持（遇小众客户端版本变化欢迎提 Issue 反馈） |

---

## 三、平台说明

- **Windows 10 / 11**：主力实机开发与全量验证平台（含独立 `.lnk` 快捷方式原图标换肤与 Win32 桌宠支持）。
- **macOS（`darwin`）**：已补齐核心运行路径、DSH NEXT 数据/插件发现、AGY Lab 冲突检测/会话扫描/部署目标与跨平台 `darwin` 单元测试覆盖；因作者手头暂无 Mac 设备，尚未进行真机逐端验收，欢迎 Mac 用户实测并提交 Issue / PR。

---

## 四、从源码安装、构建与测试

前置要求：**Node.js >= 22.13.0**（零额外 `npm install` 运行时依赖）。

```bash
# 1. 克隆仓库
git clone https://github.com/ningmengningmeng233-sys/mengjinghuanfu.git
cd mengjinghuanfu

# 2. 重建前端光学包、艺术画境包、单 HTML Studio 面板与校验清单
node scripts/build-optical-bundle.mjs
node scripts/build-art-scenes-bundle.mjs
node scripts/build-studio-ui.mjs
node scripts/build-manifest.mjs

# 3. 本机部署至 Antigravity / AGY Lab 插件目录（可先 --dry-run 演练）
node scripts/deploy-local.mjs --dry-run
node scripts/deploy-local.mjs

# 4. 运行自动化回归测试与真实浏览器冒烟
node --disable-warning=ExperimentalWarning --test --test-concurrency=3 tests/*.test.mjs
node tests/studio-browser-smoke.cjs
```

---

## 五、工程红线与克制的边界

- **零字节修改安装包**：绝不改动目标客户端的 `app.asar`、数字签名或原生配置文件，随时一键还原无残留。
- **严格零隐私侵入**：宿主注入脚本零 `localStorage` / `sessionStorage` / `document.cookie` / 账号凭据读取；SQLite 用量分析严格采用 `?mode=ro&immutable=1` + WAL 非空避让。
- **切后台自动停帧降载**：`document.hidden` / 离屏 / 系统减弱动效时自动暂停 WebGL2、Canvas 晶簇与微交互动画，全仓零 `transition: all` 与零 `backdrop-filter` 过渡动画。
- **遇同类插件礼貌退让**：检测到 `obsidian-prism` 等同类外观插件启用时自动让出，绝不篡改对方配置。

---

## 六、开源协议与社区致谢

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

*愿每一次打开屏幕，都像推开一扇通透的窗。*

Crafted by **lemon** · 如果 **DreamSkin Prism** 曾让你的桌面变得更顺眼一点，欢迎点一颗 Star 或提交 Issue 反馈。

</div>
