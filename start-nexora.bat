@echo off
setlocal enabledelayedexpansion
title Nexora Bookstore - React Frontend

echo ============================================
echo   Nexora Bookstore - React Frontend Launcher
echo ============================================
echo.

rem --- Check Node.js ---
where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js was not found on this computer.
  echo         Install Node.js 20+ from https://nodejs.org and run this file again.
  echo.
  pause
  exit /b 1
)
for /f "delims=" %%v in ('node --version') do set NODEV=%%v
echo Node.js detected: %NODEV%
echo.

rem --- Move to the frontend folder next to this script ---
cd /d "%~dp0frontend"
if errorlevel 1 (
  echo [ERROR] Could not find the "frontend" folder next to this script.
  echo         Keep start-nexora.bat in the repository root.
  echo.
  pause
  exit /b 1
)

rem --- Check / install dependencies ---
if not exist "node_modules" (
  echo [INFO] Frontend dependencies are not installed yet.
  echo        Installing them now. To do this manually later, run:
  echo            cd frontend
  echo            npm install
  echo.
  call npm install
  if errorlevel 1 (
    echo.
    echo [ERROR] "npm install" failed. Check your internet connection and retry.
    echo.
    pause
    exit /b 1
  )
) else (
  echo Dependencies already installed.
)

echo.
echo Starting the Vite development server...
echo The app will open at http://localhost:5173 once it is ready.
echo Keep this window open. Press Ctrl+C to stop the server.
echo.

rem --- Open the browser shortly after the server starts ---
start "" cmd /c "timeout /t 5 >nul & start http://localhost:5173"

rem --- Run the dev server (blocks; logs stay visible) ---
call npm run dev

echo.
echo [ERROR] The dev server exited unexpectedly. See the messages above.
echo         Common fixes:
echo           - Run "npm install" in the frontend folder.
echo           - Make sure port 5173 is free.
echo.
pause
exit /b 1