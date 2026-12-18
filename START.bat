@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Please install Node.js LTS first. & pause & exit /b 1)
echo Starting prebuilt CampusFind demo - no npm install required.
node scripts\serve-demo.mjs
pause
