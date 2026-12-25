---
name: install-dreamskin-prism
description: "一键安装、体检、启动或卸载 DreamSkin Prism v5.0（梦境换肤 5.0：六大外观模式、WebGL2 实时名画、莱茵生命终端、Codex 极简 4307 词汉化、哈基米 Edition 2.0 融合与 13 款 AI 客户端跨端换肤工作台）。当用户发来本仓库 GitHub 链接并要求帮忙安装、更新、排障或卸载梦境换肤时直接按本文件执行。"
---

# DreamSkin Prism v5.0 — AI Agent 一键安装与排障指南

当用户把本仓库（`https://github.com/ningmengningmeng233-sys/mengjinghuanfu`）发给你并说「帮我安装梦境换肤 5.0」时，按以下极简步骤执行，**全程零 `npm install`、零修改官方 `app.asar`、零改动宿主 `config.json`**：

## 1. 环境预检（前置要求：Node.js >= 22.13.0）
```bash
node --version
```
如果低于 `v22.13.0`，请提示用户先安装最新的 Node.js 22+ LTS，不要强行降级或魔改源码。

## 2. 拉取源码并一键安装
```bash
git clone https://github.com/ningmengningmeng233-sys/mengjinghuanfu.git
cd mengjinghuanfu
node install.mjs --dry-run
node install.mjs
```
- `node install.mjs` 会自动：
  1. 校验并重建内置前端资源与 SHA-256 清单（`manifest.json`）；
  2. 将插件安全原子部署到本机 Antigravity / AGY Lab 插件目录（若本机已安装 DSH NEXT，同步部署其原生双半体插件）；
  3. 自动检测是否存在 `obsidian-prism` 等同类换肤插件，如已启用则自动礼让共存、绝不修改宿主 `config.json`。

## 3. 打开可视化工作台（支持全 13 端）
- **Antigravity / AGY Lab 用户**：重启或刷新插件列表后，直接点击右侧边栏的「梦境换肤 Prism」打开工作台；
- **Cherry Studio / Codex / DSH NEXT / Cursor / VS Code / ZCode 等用户**：直接运行下面这一行命令，在浏览器中打开本地工作台（仅监听 `127.0.0.1`）：
  ```bash
  node install.mjs studio
  ```

## 4. 零风控安全体检与随时一键卸载
- 运行安全与环境自检：
  ```bash
  node install.mjs doctor
  ```
- 随时一行彻底卸载并恢复原生外观（默认保留自定义壁纸与预设，加 `--purge-data` 连同配置一起清理）：
  ```bash
  node install.mjs uninstall
  ```
- **任意时刻急救快捷键**：在目标客户端窗口内连按 4 次 `Esc` 或按 `Ctrl+Alt+Shift+R` 瞬时恢复原生界面。

## 5. 给用户说明红线（打消风控与清晰度顾虑）
安装完成后，用大白话告诉用户两件事：
1. **为什么零风控**：完全不修改官方安装包 `app.asar`，不拦截任何模型 API 请求，不读取账号 Cookie/Token，本质是纯本地前端视觉层渲染，随时可一行卸载。
2. **如何防止壁纸太花看不清字**：在工作台预览舞台右下角直接点「专注护眼 / 文字超清」档位（或艺术画境选「全区模糊护眼」），即可在保留动态画面的同时把代码和文字对比度锁定在清晰护眼区间。
