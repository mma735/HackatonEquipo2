@echo off
REM Instala dependencias en un entorno virtual local (.venv). Ejecutar una sola vez.
cd /d "%~dp0"
python -m venv .venv || (echo No se encontro Python 3. Instalalo desde python.org & exit /b 1)
call .venv\Scripts\activate.bat
python -m pip install --upgrade pip
pip install -r requirements.txt
echo.
echo Listo. Siguiente paso: run.bat inspeccionar   (o)   run.bat construir   (o)   run.bat app
