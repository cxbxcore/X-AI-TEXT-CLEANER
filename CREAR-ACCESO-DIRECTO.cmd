@echo off
setlocal
title X-IA TEXT CLEANER - Crear acceso directo

cd /d "%~dp0"

echo.
echo Creando acceso directo en el escritorio...
echo.

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
    "$ws = New-Object -ComObject WScript.Shell;" ^
    "$desktop = $ws.SpecialFolders('Desktop');" ^
    "$shortcut = $ws.CreateShortcut((Join-Path $desktop 'X-IA TEXT CLEANER.lnk'));" ^
    "$shortcut.TargetPath = (Join-Path '%~dp0' 'START.cmd');" ^
    "$shortcut.WorkingDirectory = '%~dp0';" ^
    "$shortcut.IconLocation = (Join-Path '%~dp0' 'assets\app.ico');" ^
    "$shortcut.WindowStyle = 7;" ^
    "$shortcut.Description = 'X-IA TEXT CLEANER - limpiador de texto local';" ^
    "$shortcut.Save();"

if errorlevel 1 (
    echo.
    echo [ERROR] No se pudo crear el acceso directo.
) else (
    echo.
    echo Acceso directo creado en el escritorio: "X-IA TEXT CLEANER.lnk"
)

echo.
pause
