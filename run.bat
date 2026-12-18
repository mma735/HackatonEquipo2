@echo off
REM Uso:  run.bat interfaz | laredo | preparar-laredo | inspeccionar | construir | app | test | sintetico | aemet | aemet-local
REM Los CSV reales se buscan de forma recursiva en esta carpeta. Para datos sinteticos:  set HACKATON_DATA_DIR=data_sintetico
cd /d "%~dp0"
if /i "%1"=="interfaz" goto interfaz
if /i "%1"=="laredo" goto interfaz
if /i "%1"=="preparar-laredo" goto interfaz
call .venv\Scripts\activate.bat
if "%1"=="aemet" (python scripts\03_descargar_aemet.py & goto :eof)
if "%1"=="aemet-local" (python scripts\03_descargar_aemet.py --local & goto :eof)
if "%1"=="inspeccionar" (python scripts\01_inspeccionar_esquemas.py & goto :eof)
if "%1"=="construir"    (python scripts\02_construir_panel_e_indice.py & goto :eof)
if "%1"=="app"          (streamlit run app\app.py & goto :eof)
if "%1"=="test"         (set HACKATON_DATA_DIR=data_sintetico& python -m pytest -q tests & goto :eof)
if "%1"=="sintetico"    (python scripts\generar_datos_sinteticos.py & goto :eof)
echo Uso: run.bat interfaz ^| laredo ^| preparar-laredo ^| inspeccionar ^| construir ^| app ^| test ^| sintetico ^| aemet ^| aemet-local
goto :eof

:interfaz
setlocal
if exist "outputs\tools\package\bin\node.exe" set "PATH=%CD%\outputs\tools\package\bin;%PATH%"
if exist "outputs\tools\package\bin\pnpm.cjs" (
  set "PNPM=node outputs\tools\package\bin\pnpm.cjs"
) else (
  where pnpm.cmd >nul 2>nul || (
    echo Instala Node.js 22 y pnpm 10 para preparar la interfaz.
    exit /b 1
  )
  set "PNPM=pnpm.cmd"
)
if /i "%1"=="preparar-laredo" goto preparar
if not exist "outputs\municipios.json" goto preparar
if exist "Interfaz\node_modules\.bin\vite.cmd" goto iniciar
call %PNPM% --dir Interfaz install --frozen-lockfile || exit /b 1
goto iniciar

:preparar
if not exist "data\2025\" goto faltanDatos
if not exist "data\2026\" goto faltanDatos
if not exist ".venv\Scripts\python.exe" (
  echo Ejecuta setup.bat primero con Python 3 instalado.
  exit /b 1
)
set "HACKATON_DATA_DIR=data"
set "HACKATON_OUT_DIR=outputs"
call %PNPM% --dir Interfaz install --frozen-lockfile || exit /b 1
.venv\Scripts\python.exe scripts\02_construir_panel_e_indice.py || exit /b 1
.venv\Scripts\python.exe scripts\04_laredo.py || exit /b 1
echo Perfiles actualizados. Ejecuta run.bat interfaz para abrir la central.
if /i "%1"=="preparar-laredo" exit /b 0

:iniciar
echo Central de coordinacion: http://127.0.0.1:5173/
powershell.exe -NoProfile -Command "try { $r = Invoke-RestMethod -Uri 'http://127.0.0.1:5173/api/municipios' -TimeoutSec 3; if ($r.municipios.Laredo) { exit 0 } } catch {}; exit 1"
if not errorlevel 1 (
  start "" "http://127.0.0.1:5173/"
  exit /b 0
)
call %PNPM% --dir Interfaz dev --host 127.0.0.1 --port 5173 --strictPort --open
exit /b %errorlevel%

:faltanDatos
echo Faltan los datos locales de data\2025 o data\2026. Los CSV no se incluyen en GitHub.
exit /b 1
