"""Genera datos sintéticos en data_sintetico/ (formato idéntico a los CSV reales)."""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from riesgo.sintetico import generar  # noqa: E402

if __name__ == "__main__":
    print("Generados en:", generar(ROOT / "data_sintetico"))
