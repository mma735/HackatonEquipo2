"""Calendario: fin de semana y festivos autonómicos (se conocen con antelación → sin fuga de información).

Cubre Cantabria y comunidades de origen habitual de visitantes. NO incluye fiestas locales municipales
(habría que completarlas a mano desde el BOC o los ayuntamientos; ver docs/FUENTES_EXTERNAS.md).
Requiere el paquete `holidays`; si no está instalado, solo devuelve las columnas básicas.
"""
from __future__ import annotations

import pandas as pd

CCAA = {"CB": "Cantabria", "AS": "Asturias", "PV": "País Vasco", "CL": "Castilla y León",
        "MD": "Madrid", "NC": "Navarra", "GA": "Galicia", "RI": "La Rioja"}


def tabla_calendario(fechas) -> pd.DataFrame:
    idx = pd.DatetimeIndex(pd.to_datetime(pd.Series(fechas).dropna().unique())).sort_values()
    out = pd.DataFrame({"fecha": idx})
    out["dia_semana"] = idx.dayofweek
    out["es_finde"] = out["dia_semana"] >= 5
    out["mes"] = idx.month
    try:
        import holidays
    except ImportError:
        return out
    anios = sorted(set(idx.year))
    cols = []
    for code in CCAA:
        try:
            h = holidays.country_holidays("ES", subdiv=code, years=anios)
        except Exception:
            continue
        col = f"festivo_{code}"
        out[col] = [d.date() in h for d in idx]
        cols.append(col)
    out["n_ccaa_festivas"] = out[cols].sum(axis=1) if cols else 0
    return out
