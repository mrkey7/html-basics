@ECHO OFF
SETLOCAL

REM Serve the static Modern application with BrowserSync.
REM No Jekyll dependency is needed for local development.
browser-sync start --server --startPath "modern/" --files "**/*.html, **/*.css, **/*.js, **/*.json, **/*.md"

ENDLOCAL
