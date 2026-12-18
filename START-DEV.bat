@echo off
cd /d "%~dp0"
where npm >nul 2>nul || (echo Please install Node.js LTS first. & pause & exit /b 1)
if not exist node_modules\.bin\expo.cmd (
  call npm ci
  if errorlevel 1 goto :error
)
call npm run web
if errorlevel 1 goto :error
exit /b
:error
echo CampusFind could not start. Copy the error into ChatGPT for assistance.
pause
exit /b 1
