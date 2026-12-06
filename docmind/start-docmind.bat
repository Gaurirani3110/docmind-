@echo off
setlocal
rem Double-click this file to run DocMind locally.
rem Pass options through, e.g.:  start-docmind.bat -Port 8080 -Build
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0start-docmind.ps1" %*
if errorlevel 1 pause
