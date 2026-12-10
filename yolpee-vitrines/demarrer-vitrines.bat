@echo off
rem Lance latelier Yolpee (catalogue + comptes) sur http://localhost:3100/exemples/
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js est introuvable. Installez-le depuis https://nodejs.org puis relancez ce fichier.
  pause
  exit /b 1
)
if "%PORT%"=="" set PORT=3100
rem Adresse email du compte administrateur : ecrivez-la dans admin.txt (une seule ligne).
if exist admin.txt set /p YOLPEE_ADMIN=<admin.txt
echo Atelier Yolpee : http://localhost:%PORT%/exemples/  (fermez cette fenetre pour arreter)
node server.js
pause
