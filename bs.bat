@ECHO OFF

::SETLOCAL
REM SETLOCAL ENABLEDELAYEDEXPANSION

browser-sync start --server --files "index.html, assets/css/*.css, assets/js/*.js, content/**/*.json"

::PAUSE 
::ENDLOCAL
EXIT /B 
