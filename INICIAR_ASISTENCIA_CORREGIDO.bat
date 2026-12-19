@echo off
setlocal
title INICIAR SISTEMA DE ASISTENCIA

set "BACKEND=%USERPROFILE%\Desktop\PANEL 2\panel_control_completo-respaldo-diseno-asistencias\backend_final_work-respaldo-antes-del-cambio"
set "PANEL=%USERPROFILE%\Desktop\PANEL 2\panel_control_completo-respaldo-diseno-asistencias\PANEL OPTIMO\public"
set "CLOUDFLARED=C:\Program Files (x86)\cloudflared\cloudflared.exe"

echo ============================================
echo   INICIO DEL SISTEMA DE ASISTENCIA
echo ============================================
echo.

if not exist "%BACKEND%\src\server.ts" (
  echo ERROR: No encuentro el archivo del backend:
  echo "%BACKEND%\src\server.ts"
  echo.
  pause
  exit /b 1
)
if not exist "%PANEL%\servidor-panel.js" (
  echo ERROR: No encuentro el archivo del panel:
  echo "%PANEL%\servidor-panel.js"
  echo.
  pause
  exit /b 1
)
if not exist "%CLOUDFLARED%" (
  echo ERROR: No encuentro cloudflared:
  echo "%CLOUDFLARED%"
  echo.
  pause
  exit /b 1
)

where npm.cmd >nul 2>&1
if errorlevel 1 (
  echo ERROR: No se encuentra npm.cmd. Verifica Node.js.
  pause
  exit /b 1
)
where node.exe >nul 2>&1
if errorlevel 1 (
  echo ERROR: No se encuentra node.exe. Verifica Node.js.
  pause
  exit /b 1
)

start "ASISTENCIA - BACKEND 3000" cmd.exe /k "cd /d ""%BACKEND%"" && npm.cmd run dev"
timeout /t 5 /nobreak >nul
start "ASISTENCIA - PANEL 8080" cmd.exe /k "cd /d ""%PANEL%"" && node servidor-panel.js"
timeout /t 3 /nobreak >nul
start "ASISTENCIA - TUNEL BACKEND" cmd.exe /k ""%CLOUDFLARED%" tunnel --url http://localhost:3000"
start "ASISTENCIA - TUNEL PANEL" cmd.exe /k ""%CLOUDFLARED%" tunnel --url http://localhost:8080"

echo.
echo Se solicitaron cuatro ventanas: backend, panel y dos tuneles.
echo Mantengalas abiertas mientras use el sistema.
echo Las URL Quick Tunnel pueden cambiar al reiniciar.
echo.
pause

