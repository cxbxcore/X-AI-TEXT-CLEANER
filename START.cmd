@echo off
setlocal enabledelayedexpansion
title X-IA TEXT CLEANER

cd /d "%~dp0"

echo.
echo ============================================================
echo   X-IA TEXT CLEANER
echo ============================================================
echo.

REM -----------------------------------------------------------------
REM  Modo 1 (recomendado): si Node.js esta instalado, se levanta un
REM  servidor local (solo accesible desde este mismo equipo) que
REM  permite pegar/copiar con los botones PASTE / COPIAR RESULTADO
REM  y cargar los archivos de configuracion editables (phrases.json,
REM  watermarks.json).
REM
REM  Modo 2 (alternativo): si no se encuentra Node.js, se abre
REM  index.html directamente en el navegador. La aplicacion funciona
REM  igual, salvo que el boton PASTE puede no funcionar de forma
REM  automatica en algunos navegadores (se puede pegar manualmente
REM  con Ctrl+V dentro del cuadro de texto) y se usan los valores de
REM  configuracion integrados por defecto en vez de los archivos json.
REM -----------------------------------------------------------------

where node >nul 2>nul
if errorlevel 1 goto :modo_sin_node

echo Node.js detectado. Iniciando servidor local...
echo.

if exist ".server-port" del /q ".server-port" >nul 2>nul

start "X-IA TEXT CLEANER - Servidor local" /min cmd /c "node server.js"

REM Espera breve a que el servidor escriba el puerto real utilizado
REM (por si el puerto preferido 8934 estuviera ocupado).
set "PORT=8934"
for /l %%i in (1,1,20) do (
    if exist ".server-port" goto :puerto_listo
    timeout /t 1 /nobreak >nul
)
:puerto_listo
if exist ".server-port" (
    set /p PORT=<".server-port"
)

start "" "http://127.0.0.1:!PORT!/"

echo.
echo La aplicacion se ha abierto en tu navegador predeterminado:
echo   http://127.0.0.1:!PORT!/
echo.
echo El servidor local sigue ejecutandose en segundo plano (ventana
echo minimizada "X-IA TEXT CLEANER - Servidor local"). Cierra esa
echo ventana cuando termines de usar la aplicacion para detenerlo.
echo.
echo Puedes cerrar esta ventana con seguridad.
echo.
pause
exit /b 0

:modo_sin_node
echo Node.js no se encontro en el PATH de este equipo.
echo Abriendo la aplicacion directamente en el navegador...
echo.
echo (Opcional: instala Node.js desde https://nodejs.org para poder
echo  usar los botones PASTE/COPIAR automaticos y editar los archivos
echo  de configuracion config\phrases.json y config\watermarks.json)
echo.
start "" "index.html"
echo.
echo Puedes cerrar esta ventana con seguridad.
echo.
pause
exit /b 0
