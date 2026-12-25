@echo off
chcp 65001 >nul
title DreamSkin Prism v5.0 一键安装与启动工作台
cd /d "%~dp0"

echo ============================================================
echo   DreamSkin Prism v5.0 (梦境换肤 5.0) 一键安装与启动向导
echo   零修改官方 app.asar · 零 npm 依赖 · 随时可一键还原
echo ============================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [错误] 未检测到 Node.js，请先安装 Node.js 22.13+ LTS：https://nodejs.org
  pause
  exit /b 1
)

echo [1/2] 正在执行安全部署与完整性校验...
node install.mjs
if errorlevel 1 (
  echo.
  echo [提示] 安装未完成，请查看上方提示信息。
  pause
  exit /b 1
)

echo [2/2] 正在启动本地可视化工作台（关闭本窗口即可停止服务）...
node install.mjs studio
pause
