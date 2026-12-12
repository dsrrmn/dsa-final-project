@echo off
setlocal
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0start-local-weather.ps1" %*
exit /b %ERRORLEVEL%
