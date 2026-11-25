@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required. Install Node.js 20 LTS or newer from https://nodejs.org/
  pause
  exit /b 1
)
for /f "tokens=1 delims=v." %%a in ('node -v') do set NODE_MAJOR=%%a
if %NODE_MAJOR% LSS 20 (
  echo Node.js 20 LTS or newer is required. Current version: & node -v
  pause
  exit /b 1
)
echo Checking and installing project dependencies, including the local MP4 encoder...
call npm install --no-audit --no-fund
if errorlevel 1 (
  echo Dependency installation failed.
  pause
  exit /b 1
)
echo Ensuring the native esbuild binary is installed...
call npm rebuild esbuild
if errorlevel 1 (
  echo esbuild setup failed. Check the allowScripts approval in package.json.
  pause
  exit /b 1
)
if exist node_modules\.vite (
  echo Clearing Vite's stale dependency cache...
  rmdir /s /q node_modules\.vite
)
if exist node_modules\.vite-temp (
  echo Clearing Vite's stale temporary config cache...
  rmdir /s /q node_modules\.vite-temp
)
echo Starting the 3D experience. Close any older Vite terminal first. Keep this window open.
call npm run dev
pause
