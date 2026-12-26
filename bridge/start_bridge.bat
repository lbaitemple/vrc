@echo off
cd /d "%~dp0.."
where py >nul 2>nul
if %errorlevel%==0 (
  py -3 bridge\serve.py %*
) else (
  python bridge\serve.py %*
)
pause
