@echo off
rem lab++ : starts a local web server and opens the site in the browser
cd /d "%~dp0"
set PORT=5173

python --version >nul 2>nul
if %errorlevel%==0 (
  echo lab++ is running at http://localhost:%PORT%  ^(close this window to stop^)
  start "" "http://localhost:%PORT%"
  python -m http.server %PORT%
  goto :eof
)

py --version >nul 2>nul
if %errorlevel%==0 (
  echo lab++ is running at http://localhost:%PORT%  ^(close this window to stop^)
  start "" "http://localhost:%PORT%"
  py -m http.server %PORT%
  goto :eof
)

rem Python not found - open the page directly from disk
start "" "%~dp0index.html"
