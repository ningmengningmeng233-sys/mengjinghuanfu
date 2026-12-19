---
name: dreamskin-prism
description: "打开或管理梦境换肤 Prism 5.0（多软件动态壁纸、黑曜光学、莱茵生命终端与 WebGL2 实时艺术画境工作台，支持 Antigravity 及 Cherry/Codex/DSH/ZCode 等 13 端）。"
---

# 梦境换肤 Prism 5.0（侧边栏工作台与自定义主题指南）

- 点击以下药丸可直接打开右侧边栏工作台（零 Token 消耗）：
  [梦境换肤 Prism](sidecar://dreamskin-prism/prism_studio/)
- 管理或停用本插件请点：[梦境换肤 Prism 插件设置](customization://dreamskin-prism)
- **6 种外观模式**：纯黑曜光学、纯梦境壁纸、自由混搭、Codex 极简昼夜、莱茵生命终端、**实时艺术画境（宣墨 / 星空 / 印象厚涂 + 热插拔自定义主题）**。
- **自定义主题扩展**：当用户要求「新增/定制一套新主题或 WebGL2 动态画境」时，阅读并严格遵循同目录的 [theme-authoring.md](./theme-authoring.md)，将合规主题包写入 `%LOCALAPPDATA%\DreamSkin\v5\themes\<id>\` 后点击「刷新主题」即可热加载。
- **共存礼让说明**：如检测到已启用 `obsidian-prism`，DreamSkin 会自动对 Antigravity 进入零注入礼让（其余 12 端与用量/瀑布流大屏照常可用）；请提示用户在插件管理里二选一关闭其中一个，绝不擅自修改宿主 `config.json`。
- **急救快捷键**：任意时刻在窗口内连按 4 次 `Esc` 或按 `Ctrl+Alt+Shift+R` 瞬时恢复原生外观。
