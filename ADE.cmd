@echo off
rem Launch ADE from its working tree without terminating other Electron apps.
set "PATH=%USERPROFILE%\.bun\bin;%PATH%"
cd /d D:\Projects\ade\apps\desktop
start "ADE" /D "D:\Projects\ade\apps\desktop" bunx electron .
