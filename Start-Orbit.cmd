@echo off
setlocal
cd /d "%~dp0" || goto :failed
where node.exe >nul 2>&1
if errorlevel 1 goto :neednode
where npm.cmd >nul 2>&1
if errorlevel 1 goto :neednode
node -e "if (Number(process.versions.node.split('.')[0]) < 22) process.exit(1)"
if errorlevel 1 goto :neednode
node -e "require('express');require('express-session');require('bcryptjs');require('better-sqlite3')(':memory:').close()" >nul 2>&1
if not errorlevel 1 goto :launch
echo Installing Orbit dependencies. Keep this window open.
call npm.cmd install --no-audit --no-fund
if errorlevel 1 goto :failed
:launch
echo Open the address printed below in your browser. Keep this window running.
node server.js
if errorlevel 1 goto :failed
exit /b 0

:neednode
echo Install Node.js 22 or newer with npm. Then open Start-Orbit.cmd again.
pause
exit /b 1

:failed
echo Orbit could not start. See the error above and START-HERE.md for help.
pause
exit /b 1
