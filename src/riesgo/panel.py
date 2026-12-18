"""Panel municipio + puesto + día (README sección 5, 'Relación entre tablas').

Reglas:
- Curas y rescates se agregan POR SEPARADO a municipio-puesto-fecha antes de unirse al contexto.
- Se conservan las atenciones sin contexto de socorrismo (tiene_contexto = False); no se descartan.
- Un recuento 0 significa 'cero partes registrados'. Solo es 'cero con servicio' si tiene_contexto = True.
  Un puesto-día que no aparece en el panel es 'sin datos', nunca 'riesgo bajo'.
- No se usan coordenadas ni campos personales.
"""
from __future__ import annotations

import re

import numpy as np
import pandas as pd

from .load import cargar, clave

KEYS = ["mun_k", "pue_k", "fecha"]
MOVIL = re.compile(r"ambulancia|embarcacion|lancha|moto|todoterreno|vehiculo|4x4|quad")


# --------------------------------------------------------------------------- utilidades
def _col(df: pd.DataFrame, nombre: str, prefijo: bool = False) -> pd.Series:
    if nombre in df.columns:
        return df[nombre]
    if prefijo:
        for c in df.columns:
            if c.startswith(nombre):
                return df[c]
    return pd.Series(np.nan, index=df.index, dtype="object")


def _txt(s: pd.Series) -> pd.Series:
    return s.astype("object").where(s.notna(), "").astype(str).str.strip()


def _lleno(s: pd.Series) -> pd.Series:
    return _txt(s).ne("")


def _es_si(s: pd.Series) -> pd.Series:
    return _txt(s).map(clave).isin({"si", "s"})


def _num(s: pd.Series) -> pd.Series:
    return pd.to_numeric(_txt(s).str.replace(",", ".", regex=False), errors="coerce")


# --------------------------------------------------------------------------- agregaciones
def contexto_socorrismo(soc: pd.DataFrame) -> tuple[pd.DataFrame, int]:
    d = soc.dropna(subset=["fecha"]).copy()
    d["tiene_contexto"] = True
    d["afluencia"] = _num(_col(d, "afluencia"))
    d["temp_agua"] = _num(_col(d, "temp_agua"))
    d["temp_ambiente"] = _num(_col(d, "temp_ambiente"))
    d["bandera_inicial"] = _txt(_col(d, "color_band_inicial")).map(clave).replace("", np.nan)
    d["estado_mar"] = _txt(_col(d, "estado_mar")).replace("", np.nan)
    d["tiempo"] = _txt(_col(d, "tiempo")).replace("", np.nan)
    d["n_cambios_bandera"] = sum(_lleno(_col(d, f"color_cambio_{i}")).astype(int) for i in (1, 2, 3))
    n_dup = int(d.duplicated(KEYS).sum())
    d = d.drop_duplicates(KEYS)
    cols = KEYS + ["municipio", "puesto", "anio", "tiene_contexto", "afluencia", "estado_mar",
                   "bandera_inicial", "n_cambios_bandera", "tiempo", "temp_agua", "temp_ambiente"]
    return d[cols], n_dup


def agregar_curas(cur: pd.DataFrame) -> pd.DataFrame:
    d = cur.dropna(subset=["fecha"]).copy()
    d["traslado"] = _es_si(_col(d, "transferido_a_la_victima", prefijo=True))
    d["trauma"] = _lleno(_col(d, "traumatismos"))
    d["picadura"] = _lleno(_col(d, "picaduras_alergias"))
    categoria = _txt(_col(d, "picaduras_alergias")).map(clave)
    d["medusa"] = categoria.eq("contacto medusa")
    d["pez"] = categoria.eq("picadura pez arana")
    patol = [c for c in d.columns if c.startswith("patologias_")]
    d["patologia"] = pd.concat([_lleno(d[c]) for c in patol], axis=1).any(axis=1) if patol else False
    d["patologia_ampliada"] = d["patologia"] | _lleno(_col(d, "intoxicaciones"))
    return d.groupby(KEYS, as_index=False).agg(
        n_medusa=("medusa", "sum"), n_pez=("pez", "sum"),
        n_patologias=("patologia_ampliada", "sum"),
        municipio=("municipio", "first"), puesto=("puesto", "first"),
        n_curas=("traslado", "size"), n_traslados=("traslado", "sum"),
        n_curas_trauma=("trauma", "sum"), n_curas_picadura=("picadura", "sum"),
        n_curas_patologia=("patologia", "sum"))


def agregar_rescates(res: pd.DataFrame) -> pd.DataFrame:
    d = res.dropna(subset=["fecha"]).copy()
    d["grave"] = _txt(_col(d, "problemas_de_la_victima")).map(clave).str.startswith("grave")
    d["estado_critico"] = _txt(_col(d, "estado_de_la_victima")).map(clave).isin({"distres", "pasiva", "traumatica"})
    return d.groupby(KEYS, as_index=False).agg(
        municipio=("municipio", "first"), puesto=("puesto", "first"),
        n_rescates=("grave", "size"), n_graves=("grave", "sum"),
        n_rescates_estado_critico=("estado_critico", "sum"))


# --------------------------------------------------------------------------- enlace
def informe_enlace(soc, cur, res) -> pd.DataFrame:
    """% de partes con contexto de socorrismo. 'exacto' = solo se quitan espacios en los extremos
    (es la cifra comparable con la sección 4.4 del README); 'normalizado' = sin acentos/mayúsculas."""
    s_ex = set(zip(soc.municipio, soc.puesto, soc.fecha))
    s_nm = set(zip(soc.mun_k, soc.pue_k, soc.fecha))
    filas = []
    for nombre, df in (("curas", cur), ("rescates", res)):
        for anio in sorted(df["anio"].dropna().unique()):
            d = df[df["anio"] == anio]
            ex = np.array([k in s_ex for k in zip(d.municipio, d.puesto, d.fecha)], dtype=bool)
            nm = np.array([k in s_nm for k in zip(d.mun_k, d.pue_k, d.fecha)], dtype=bool)
            movil = d["pue_k"].map(lambda x: bool(MOVIL.search(x))).to_numpy()
            n = len(d)
            filas.append({
                "familia": nombre, "anio": int(anio), "partes": n,
                "con_contexto_exacto": int(ex.sum()), "pct_exacto": round(100 * ex.mean(), 1) if n else np.nan,
                "con_contexto_normalizado": int(nm.sum()), "pct_normalizado": round(100 * nm.mean(), 1) if n else np.nan,
                "sin_enlace": int((~nm).sum()), "sin_enlace_de_unidad_movil": int((~nm & movil).sum()),
            })
    return pd.DataFrame(filas)


# --------------------------------------------------------------------------- panel
def construir_panel(con_calendario: bool = True):
    soc, cur, res = cargar("socorrismo"), cargar("cura"), cargar("rescate")
    ctx, n_dup = contexto_socorrismo(soc)
    ca, ra = agregar_curas(cur), agregar_rescates(res)

    nombres = pd.concat([x[KEYS + ["municipio", "puesto"]] for x in (ctx, ca, ra)]).drop_duplicates(KEYS)
    p = (nombres
         .merge(ctx.drop(columns=["municipio", "puesto"]), on=KEYS, how="left")
         .merge(ca.drop(columns=["municipio", "puesto"]), on=KEYS, how="left")
         .merge(ra.drop(columns=["municipio", "puesto"]), on=KEYS, how="left"))
    p["tiene_contexto"] = p["tiene_contexto"].eq(True)
    cuentas = ["n_medusa", "n_pez", "n_patologias", "n_curas", "n_traslados", "n_curas_trauma", "n_curas_picadura", "n_curas_patologia",
               "n_rescates", "n_graves", "n_rescates_estado_critico"]
    p[cuentas] = p[cuentas].fillna(0).astype(int)
    p["anio"] = p["fecha"].dt.year

    vig = set(zip(ctx.mun_k, ctx.pue_k))
    def tipo(m, q):
        if (m, q) in vig:
            return "vigilancia"
        return "movil" if MOVIL.search(q) else "sin_clasificar"
    p["tipo_puesto"] = [tipo(m, q) for m, q in zip(p.mun_k, p.pue_k)]

    if con_calendario:
        from .calendario import tabla_calendario
        p = p.merge(tabla_calendario(p["fecha"]), on="fecha", how="left")

    p = p.sort_values(["mun_k", "pue_k", "fecha"]).reset_index(drop=True)
    notas = {"duplicados_contexto_descartados": n_dup,
             "filas_sin_fecha": {"socorrismo": int(soc.fecha.isna().sum()),
                                 "cura": int(cur.fecha.isna().sum()),
                                 "rescate": int(res.fecha.isna().sum())}}
    return p, informe_enlace(soc, cur, res), notas


def catalogo_puestos(p: pd.DataFrame) -> pd.DataFrame:
    g = p.groupby(["mun_k", "pue_k"], as_index=False).agg(
        municipio=("municipio", "first"), puesto=("puesto", "first"), tipo_puesto=("tipo_puesto", "first"),
        dias_con_contexto=("tiene_contexto", "sum"),
        dias_con_partes=("n_curas", lambda s: 0),  # se rellena abajo
        primera_fecha=("fecha", "min"), ultima_fecha=("fecha", "max"))
    con_partes = (p["n_curas"] + p["n_rescates"] > 0).groupby([p["mun_k"], p["pue_k"]]).sum()
    g["dias_con_partes"] = [int(con_partes.loc[(m, q)]) for m, q in zip(g.mun_k, g.pue_k)]
    return g.sort_values(["municipio", "puesto"]).reset_index(drop=True)
