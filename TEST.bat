@echo off
cd /d "%~dp0"
where npm >nul 2>nul || (echo Please install Node.js LTS first. & pause & exit /b 1)
if not exist node_modules\.bin\jest.cmd (
  call npm ci
  if errorlevel 1 goto :error
)
call npm test -- --watchAll=false --runInBand
if errorlevel 1 goto :error
pause
exit /b
:error
echo Test or installation failure. Review output.
pause
exit /b 1
