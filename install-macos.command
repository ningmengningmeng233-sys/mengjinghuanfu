#!/bin/bash
set -e
cd "$(dirname "$0")"
echo "============================================================"
echo "  DreamSkin Prism v5.0 (macOS) 一键安装与启动工作台"
echo "  零修改官方 app.asar · 零 npm 依赖 · 随时一行还原"
echo "============================================================"
if ! command -v node >/dev/null 2>&1; then
  echo "[错误] 未检测到 Node.js，请先安装 Node.js 22.13+ LTS (https://nodejs.org)"
  exit 1
fi
node install.mjs
node install.mjs studio
