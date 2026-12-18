@echo off
cd /d "%~dp0"
where npm >nul 2>nul || (echo Please install Node.js LTS first. & pause & exit /b 1)
if not exist node_modules\.bin\expo.cmd (
  call npm ci
  if errorlevel 1 goto :error
)
call npm start
if errorlevel 1 goto :error
exit /b
:error
echo CampusFind could not start. Check the terminal output.
pause
exit /b 1
