@echo off
REM Uso:  run.bat inspeccionar | construir | app | test | sintetico
REM Los CSV reales se buscan de forma recursiva en esta carpeta. Para datos sinteticos:  set HACKATON_DATA_DIR=data_sintetico
cd /d "%~dp0"
call .venv\Scripts\activate.bat
if "%1"=="inspeccionar" (python scripts\01_inspeccionar_esquemas.py & goto :eof)
if "%1"=="construir"    (python scripts\02_construir_panel_e_indice.py & goto :eof)
if "%1"=="app"          (streamlit run app\app.py & goto :eof)
if "%1"=="test"         (set HACKATON_DATA_DIR=data_sintetico& python -m pytest -q tests & goto :eof)
if "%1"=="sintetico"    (python scripts\generar_datos_sinteticos.py & goto :eof)
echo Uso: run.bat inspeccionar ^| construir ^| app ^| test ^| sintetico
