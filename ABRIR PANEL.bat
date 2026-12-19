@echo off
setlocal
title Iniciar Panel de Asistencias

cd /d "%~dp0"

if not exist "%~dp0servidor-panel.js" (
    echo ERROR: No existe servidor-panel.js en esta carpeta.
    pause
    exit /b 1
)

netstat -ano | findstr ":8080" | findstr "LISTENING" >nul

if errorlevel 1 (
    echo Iniciando servidor del panel...
    start "Servidor Panel" /min node "%~dp0servidor-panel.js"
    timeout /t 3 /nobreak >nul
)

start "" "http://localhost:8080"
exit /b 0
