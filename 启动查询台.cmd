@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"
where.exe node.exe >nul 2>nul
if errorlevel 1 goto nonode
if exist "ready\cli.mjs" (
  node "ready\cli.mjs" web --open
  goto done
)
if exist "dist\cli.js" (
  node "dist\cli.js" web --open
  goto done
)
echo Please run npm ci and npm run build first, or download the ready ZIP.
goto end
:nonode
echo Please install Node.js 22.14+ from https://nodejs.org/
goto end
:done
if not errorlevel 1 exit /b 0
:end
pause
