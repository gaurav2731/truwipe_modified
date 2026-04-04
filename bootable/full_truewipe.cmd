@echo off
echo 🛡️ TrueWipe Pro - FULL WIPE - Windows Bootable 🛡️
echo.

REM Check Node.js
where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js required. Use bootable Linux USB with Node.
    pause
    exit /b 1
)
echo [OK] Node.js detected.

REM Locate engine
cd /d "%~dp0.."
if not exist "truewipe.js" (
    echo [ERROR] truewipe.js not found.
    pause
    exit /b 1
)

REM Install deps if missing
if not exist "node_modules" (
    echo [INFO] Installing dependencies...
    npm install --omit=dev
)

REM Confirm
set /p confirm="Type 'PERMANENT WIPE': "
if not "%confirm%"=="PERMANENT WIPE" exit /b 0

REM Execute
node truewipe.js --bootable --method 3-pass

if %ERRORLEVEL% EQU 0 (
    echo [SUCCESS] Wipe complete!
) else (
    echo [ERROR] Failed!
)
pause
