@echo off
cls
echo ===============================================
echo           🔥 TrueWipe REAL Boot Environment 🔥 
echo      Professional Data Destruction (Node.js)
echo ===============================================
echo.
echo [STATUS] TrueWipe REAL engine starting...
echo.

REM Node.js check
where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js NOT FOUND. Use Linux USB with Node.
    echo Download Node-enabled bootable ISO or install Node.
    pause
    exit /b 1
)
echo [OK] Node.js OK

REM System info
echo [STATUS] System:
systeminfo | findstr /C:"OS Name" /C:"OS Version"

REM Detect drives (for display)
echo [STATUS] Drives:
wmic logicaldisk get size,filesystem,name /format:table

echo [WARNING] C: OS drive protected automatically
echo.

REM Method selection
echo Select method:
echo 1) 1-Pass  2) 3-Pass ^(DoD^)  3) 7-Pass
set /p method=Choice ^(1-3^): 

if "%method%"=="1" set WIPE_METHOD=1-pass
if "%method%"=="2" set WIPE_METHOD=3-pass  
if "%method%"=="3" set WIPE_METHOD=7-pass
if not defined WIPE_METHOD (
    echo Invalid
    exit /b
)

echo [STATUS] %WIPE_METHOD% selected

echo.
echo ^^^^^^ CRITICAL WARNING ^^^^^^
echo This performs REAL PERMANENT destruction!
echo OS safe, all other data LOST FOREVER.
echo.
set /p CONFIRM=Type 'PERMANENT WIPE': 

if "%CONFIRM%" NEQ "PERMANENT WIPE" (
    echo [CANCELLED]
    pause
    exit /b
)

REM Launch REAL engine
cd /d "%~dp0"
echo [EXEC] Running TrueWipe Pro...
call full_truewipe.cmd

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ^^^^^^ SUCCESS ^^^^^^
    echo Wipe complete. Certs in bootable/
    echo Rebooting in 10s...
    timeout /t 10
    shutdown /r /t 0
) else (
    echo [FAILED] Check errors above
)
pause
