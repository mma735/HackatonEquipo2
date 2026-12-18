"""Índice RETROSPECTIVO (describe un día ya observado; NO es una previsión).

Es un andamio para tener la app funcionando desde el minuto uno. Los pesos son SUPUESTOS
a justificar (o sustituir) por el equipo. La previsión (decisión antes de abrir el servicio)
debe construirse aparte con información disponible en el momento de decidir (ver AGENTS.md, Fase 3).

    carga_observada = Σ peso_i · recuento_i      (curas, traslados a ambulancia, rescates, rescates graves)
    indice          = 100 · carga_observada / ref_municipio      (recortado a 100)
    ref_municipio   = máx( P95 de la carga en puesto-días con contexto del municipio , REF_MIN )

La escala es POR MUNICIPIO: el índice sirve para ordenar puestos dentro de un municipio.
No es comparable entre municipios ni implica que los recursos se puedan mover entre ellos.
"""
from __future__ import annotations

import numpy as np
import pandas as pd

PESOS = {"n_curas": 1.0, "n_traslados": 3.0, "n_rescates": 5.0, "n_graves": 10.0}  # SUPUESTOS
REF_MIN = 5.0
ETIQUETAS = {"n_curas": "curas", "n_traslados": "traslados a ambulancia",
             "n_rescates": "rescates", "n_graves": "rescates graves"}


def indice_retrospectivo(panel: pd.DataFrame) -> pd.DataFrame:
    p = panel.copy()
    aportes = []
    for c, w in PESOS.items():
        p[f"aporte_{c}"] = p[c] * w
        aportes.append(f"aporte_{c}")
    p["carga_observada"] = p[aportes].sum(axis=1)

    ref_mask = p["tiene_contexto"] & (p["tipo_puesto"] == "vigilancia")
    ref = p[ref_mask].groupby("mun_k")["carga_observada"].quantile(0.95).clip(lower=REF_MIN)
    p["ref_municipio"] = p["mun_k"].map(ref).fillna(REF_MIN)
    p["indice"] = (100 * p["carga_observada"] / p["ref_municipio"]).clip(upper=100).round(1)

    mejor = p[aportes].idxmax(axis=1).str.replace("aporte_", "", regex=False).map(ETIQUETAS)
    p["factor_principal"] = np.where(p["carga_observada"] > 0, mejor, "sin intervenciones registradas")
    p["estado_datos"] = np.where(p["tiene_contexto"], "con contexto de socorrismo",
                                 "atención sin contexto de socorrismo")
    p["rank_en_municipio_dia"] = p.groupby(["mun_k", "fecha"])["indice"].rank(ascending=False, method="min")
    p["tipo_indice"] = "retrospectivo"
    return p
