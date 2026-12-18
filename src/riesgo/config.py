"""Configuración central. Sin rutas absolutas del equipo.

Los CSV originales NO se mueven ni se modifican: se buscan de forma recursiva
bajo DATA_DIR (por defecto, la carpeta del proyecto). Para trabajar con datos
sintéticos (desarrollo, tests, trabajo con IA):  HACKATON_DATA_DIR=data_sintetico
"""
from __future__ import annotations

import os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]

DATA_DIR = Path(os.environ.get("HACKATON_DATA_DIR", str(ROOT))).expanduser()
if not DATA_DIR.is_absolute():
    DATA_DIR = ROOT / DATA_DIR

OUT_DIR = Path(os.environ.get("HACKATON_OUT_DIR", str(ROOT / "outputs"))).expanduser()
OUT_DIR.mkdir(parents=True, exist_ok=True)

SEP = ";"

# Carpetas que se ignoran al buscar CSV (relativas a DATA_DIR)
EXCLUIR_DIRS = {".venv", "venv", "outputs", ".git", "node_modules", "__pycache__",
                "site-packages", "data_sintetico", "tests", "docs"}

# Fragmento (en forma canónica) del nombre de archivo de cada familia
FAMILIAS = {
    "socorrismo": "partes_de_trabajo_de_socorrismo",
    "cura": "partes_de_cura",
    "rescate": "partes_de_salvamento_y_rescate",
}
