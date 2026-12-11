@echo off
rem Starts the React frontend on http://localhost:5173.
rem Works from any folder, terminal or IDE. Installs packages when needed.
setlocal
cd /d "%~dp0..\frontend"

rem 1. Node.js: add the default install folder if npm isn't on PATH yet.
where npm.cmd >nul 2>nul || set "PATH=%ProgramFiles%\nodejs;%PATH%"
where npm.cmd >nul 2>nul || (
  echo.
  echo  [!] Node.js not found. Install the LTS version from https://nodejs.org, then try again.
  echo.
  exit /b 1
)

rem 2. Packages: install the first time, and again whenever package-lock.json changed.
set "NEED_INSTALL="
if not exist "node_modules\.package-lock.json" set "NEED_INSTALL=1"
if not defined NEED_INSTALL (
  powershell -NoProfile -Command "if ((Get-Item 'package-lock.json').LastWriteTime -gt (Get-Item 'node_modules\.package-lock.json').LastWriteTime) { exit 1 }" || set "NEED_INSTALL=1"
)
if defined NEED_INSTALL (
  echo Installing packages...
  call npm.cmd install --no-audit --no-fund || exit /b 1
)

rem npm.cmd (not npm) so PowerShell's script policy can't block it.
call npm.cmd run dev -- %*
