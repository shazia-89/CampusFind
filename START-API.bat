@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Please install Node.js LTS first. & pause & exit /b 1)
echo Starting optional LOCAL reports REST API on port 4000.
node server\index.mjs
pause
