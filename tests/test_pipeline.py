"""Pruebas de humo con datos sintéticos (nunca con los CSV reales)."""
import sys
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from riesgo import config as C  # noqa: E402
from riesgo.indice import indice_retrospectivo  # noqa: E402
from riesgo.load import canon, cargar, clave  # noqa: E402
from riesgo.panel import KEYS, construir_panel  # noqa: E402
from riesgo.sintetico import generar  # noqa: E402


def _preparar(tmp_path, monkeypatch):
    generar(tmp_path / "datos")
    monkeypatch.setattr(C, "DATA_DIR", tmp_path / "datos")


def test_canon_y_clave():
    assert canon("Temp. Agua") == "temp_agua"
    assert canon("Patologías Cadiovasculares") == "patologias_cadiovasculares"
    assert clave("  Ribamontán   al Mar ") == "ribamontan al mar"


def test_carga_cp1252_linea_vacia_y_lista_blanca(tmp_path, monkeypatch):
    _preparar(tmp_path, monkeypatch)
    soc, cur = cargar("socorrismo"), cargar("cura")
    assert {2025, 2026} <= set(soc["anio"].unique())
    assert "Cantabria" not in "".join(soc.columns)
    for prohibida in ("sexo", "edad", "observaciones", "firma", "latitud", "longitud", "provincia"):
        assert prohibida not in cur.columns
    assert "Ribamontán al Mar" in set(soc["municipio"])          # acentos bien decodificados
    assert (cur["puesto"] == cur["puesto"].str.strip()).all()    # espacios finales eliminados


def test_panel_conserva_totales_y_no_duplica(tmp_path, monkeypatch):
    _preparar(tmp_path, monkeypatch)
    panel, enlace, _ = construir_panel()
    assert not panel.duplicated(KEYS).any()
    assert panel["n_curas"].sum() == len(cargar("cura"))
    assert panel["n_rescates"].sum() == len(cargar("rescate"))
    assert (~panel["tiene_contexto"]).any()                      # las atenciones sin contexto se conservan
    assert enlace["pct_exacto"].between(0, 100).all()


def test_indice_en_rango_y_estado_de_datos(tmp_path, monkeypatch):
    _preparar(tmp_path, monkeypatch)
    panel, _, _ = construir_panel()
    p = indice_retrospectivo(panel)
    assert p["indice"].between(0, 100).all()
    assert set(p["tipo_indice"]) == {"retrospectivo"}
    assert (p.loc[~p["tiene_contexto"], "estado_datos"] == "atención sin contexto de socorrismo").all()

def test_prevision_solo_temporada_anterior(tmp_path, monkeypatch):
    import json
    import runpy
    monkeypatch.syspath_prepend(str(ROOT / "pipeline"))
    _preparar(tmp_path, monkeypatch)
    monkeypatch.setattr(C, "OUT_DIR", tmp_path)
    modulo = runpy.run_path(str(ROOT / "pipeline" / "ejecutar.py"))
    modulo["generar"]()
    salida = json.loads((tmp_path / "prevision.json").read_text(encoding="utf8"))
    assert 0 < salida["evaluados"] <= salida["total"]
    assert "mae_base" in salida["metricas"]["rescates"]
    entrenar = modulo["entrenar"]
    panel = {("m", "p", d): {"curas": 1} for d in pd.date_range("2025-07-01", periods=30)}
    base = entrenar(panel, 2026)
    panel["m", "p", pd.Timestamp("2026-07-10")] = {"curas": 100}
    assert entrenar(panel, 2026) == base
