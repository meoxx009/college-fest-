@echo off
setlocal
cd /d "%~dp0"

echo Starting ORIENTAL x IIT (BHU) KASHIYATRA '27 LED Studio (100%% Offline)...

where python >nul 2>nul
if %errorlevel%==0 (
  start "KY27 Offline LED Server" /min cmd /c "python -m http.server 8765"
  timeout /t 1 /nobreak >nul
  start "" "http://localhost:8765/index.html"
  goto :eof
)

where py >nul 2>nul
if %errorlevel%==0 (
  start "KY27 Offline LED Server" /min cmd /c "py -m http.server 8765"
  timeout /t 1 /nobreak >nul
  start "" "http://localhost:8765/index.html"
  goto :eof
)

echo Python not found; opening index.html directly in offline file mode...
start "" "%~dp0index.html"
