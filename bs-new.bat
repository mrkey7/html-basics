@echo off

set "p[1]=--no-online"
set "p[2]=--no-notify"
set "p[3]=--no-ui"
set "p[4]=--no-ghost-mode"


cd /d "%~dp0"
browser-sync start -s -f "*" %p[2]% %p[3]% %p[4]%
::browser-sync start --server --files "css/*.css"



::ENDLOCAL