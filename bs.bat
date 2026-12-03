@ECHO OFF
SETLOCAL

REM Serve the standalone Modern application from the repository root.
REM No Jekyll dependency is needed for local development.
browser-sync start --server --startPath "/" --files "**/*.html, **/*.css, **/*.js, **/*.json, **/*.md"

ENDLOCAL
