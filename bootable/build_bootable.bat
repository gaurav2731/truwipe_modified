@echo off
REM TrueWipe Bootable USB Builder - Windows
echo Building TrueWipe REAL Bootable USB...
echo.
set /p USB="Enter USB drive letter ^(e.g. E:^): "
if not defined USB set USB=E:

echo Copying files to %USB%\TrueWipe...
xcopy * %USB%\TrueWipe\ /E /Y /I >nul

echo [OK] Files copied.
echo [INFO] Boot USB: 
echo 1. Format %USB% FAT32 if needed
echo 2. Copy Ubuntu/Alpine+Node ISO familiar
echo 3. Run truewipe.sh or truewipe.bat ^(if WinPE+Node^)
echo.
echo BUILD COMPLETE! Test in VM first.
pause
