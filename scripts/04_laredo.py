"""Perfiles agregados para el selector municipal de Interfaz, con Laredo por defecto."""
import json
import sys
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "pipeline"))
sys.path.insert(0, str(ROOT / "src"))
from modelo import entrenar, validar, PESOS
from riesgo.config import OUT_DIR


def resumen_puesto(nombre, puesto):
    perfiles = {}
    for clave, perfil in puesto["perfiles"].items():
        factores = {k: round(perfil["indices"][k] * peso / 100, 1) for k, peso in PESOS.items()}
        perfiles[clave] = dict(n=perfil["n"], indice=perfil["indice"], factores=factores)
    return dict(nombre=nombre, dias=puesto["dias"], perfiles=perfiles)


def preparar(panel):
    panel = panel[panel.anio.isin([2025, 2026])]
    contexto = panel[panel.tiene_contexto & panel.tipo_puesto.eq("vigilancia")].sort_values("fecha")
    historial = {
        (r.mun_k, r.pue_k, r.fecha.date()): dict(
            trauma=r.n_curas_trauma, medusa=r.n_medusa, pez=r.n_pez,
            patologias=r.n_patologias, rescates=r.n_rescates, curas=r.n_curas)
        for r in contexto.itertuples()
    }
    # El modelo utiliza solo temporadas anteriores. La validación queda aparte.
    modelos = {anio: entrenar(historial, anio) for anio in (2026, 2027)}
    municipios = {}
    for clave, grupo in contexto.groupby("mun_k"):
        nombres = grupo.groupby("pue_k").puesto.first()
        local = {k: v for k, v in historial.items() if k[0] == clave}
        prueba = validar(local, modelos[2026], 2026)
        perfiles = {
            anio: [resumen_puesto(nombres[puesto], valores)
                   for puesto, valores in modelo["municipios"].get(clave, {}).items()]
            for anio, modelo in modelos.items()
        }
        # El denominador de cobertura conserva también los partes no enlazados.
        completo = panel[panel.mun_k.eq(clave)]
        enlaces = {}
        for familia in ("curas", "rescates"):
            serie = completo["n_" + familia]
            total = serie.sum()
            enlaces[familia] = round(100 * serie[completo.tiene_contexto].sum() / total, 1) if total else None
        metricas = {k: {m: valores[m] for m in ("mae", "mae_base")}
                    for k, valores in prueba["metricas"].items() if k in ("curas", "rescates")}
        municipios[grupo.municipio.iloc[0]] = dict(
            modelos=perfiles, enlace=enlaces, evaluados=prueba["evaluados"],
            total=prueba["total"], metricas=metricas)
    return dict(municipios=municipios, pesos=PESOS)


if __name__ == "__main__":
    columnas = ["municipio", "puesto", "mun_k", "pue_k", "fecha", "anio", "tipo_puesto",
                "tiene_contexto", "n_curas_trauma", "n_medusa", "n_pez", "n_patologias",
                "n_rescates", "n_curas"]
    panel = pd.read_csv(OUT_DIR / "panel_puesto_dia.csv", parse_dates=["fecha"], usecols=columnas)
    datos = preparar(panel)
    temporal = OUT_DIR / "municipios.tmp"
    temporal.write_text(json.dumps(datos, allow_nan=False, ensure_ascii=False), encoding="utf8")
    temporal.replace(OUT_DIR / "municipios.json")
    print("Municipios con perfiles:", len(datos["municipios"]))
