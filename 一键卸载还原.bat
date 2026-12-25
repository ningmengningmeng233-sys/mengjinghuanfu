@echo off
chcp 65001 >nul
title DreamSkin Prism v5.0 一键卸载还原
cd /d "%~dp0"

echo ============================================================
echo   DreamSkin Prism v5.0 (梦境换肤 5.0) 一键干净卸载工具
echo   保留你的自定义壁纸与预设，零触碰官方安装包
echo ============================================================
echo.

node install.mjs uninstall
echo.
pause
