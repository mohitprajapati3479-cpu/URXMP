@echo off
title URXMP Local Launcher
set "APP_DIR=%~dp0"
set "URL=http://127.0.0.1:8765/"

REM Check if local server on port 8765 is already running
powershell -NoProfile -Command "try { $c = New-Object Net.Sockets.TcpClient('127.0.0.1', 8765); $c.Close(); exit 0 } catch { exit 1 }" >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo Starting URXMP local server on %URL% ...
    start "URXMP Local Server" /min python -m http.server 8765 --bind 127.0.0.1 --directory "%APP_DIR%"
    timeout /t 1 /nobreak >nul
)

echo Opening URXMP in your browser...
start "" "%URL%"
exit /b 0
