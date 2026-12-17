@echo off
cd /d "%~dp0"
where node >nul 2>nul || (
 echo Bitte zuerst Node.js 22 oder neuer installieren.
 pause
 exit /b 1
)
node server/main.js --open
pause
