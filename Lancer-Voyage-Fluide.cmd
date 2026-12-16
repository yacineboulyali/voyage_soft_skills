@echo off
cd /d "%~dp0"
if not exist build\voyage-fluide\index.html (
  call npm.cmd run build:local
  if errorlevel 1 exit /b 1
)
call npm.cmd run preview:local -- --open
