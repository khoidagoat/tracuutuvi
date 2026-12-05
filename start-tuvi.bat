@echo off
cd /d "%~dp0"
echo Dang khoi dong Huyen Co Tu Vi tai http://localhost:3000 ...
start "" "http://localhost:3000"
call npm.cmd run dev
pause
