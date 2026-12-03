@ECHO OFF
SETLOCAL

REM Jekyll serves the Original README using the Cayman theme.
REM BrowserSync proxies Jekyll and watches project files for live reload.
start "Jekyll" cmd /k jekyll serve --host 127.0.0.1 --port 4000
timeout /t 4 /nobreak >nul

browser-sync start --proxy "127.0.0.1:4000" --files "**/*.html, **/*.md, **/*.css, **/*.js, **/*.json"

ENDLOCAL
