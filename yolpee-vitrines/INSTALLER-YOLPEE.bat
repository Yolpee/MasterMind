@echo off
rem Installe les 1000 modeles Yolpee dans E:\yolpai (copie uniquement, rien nest supprime).
chcp 65001 >nul
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0windows\installer.ps1"
