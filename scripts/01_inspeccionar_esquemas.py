"""Inspecciona los CSV SIN mostrar filas: cabeceras, recuentos, rango de fechas, % de vacíos de las
columnas de la lista blanca y recuento de categorías de unas pocas columnas no personales.
Escribe outputs/esquemas.md.   Uso:  python scripts/01_inspeccionar_esquemas.py
"""
import sys
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from riesgo import config as C  # noqa: E402
from riesgo.load import (PATRON_SENSIBLE, canon, descubrir_csv, detectar_encoding, filtro,  # noqa: E402
                         leer_cabecera, leer_csv)

CATEGORICAS = {"estado_mar", "color_band_inicial", "tiempo", "tipo_de_victima", "estado_de_la_victima",
               "problemas_de_la_victima"}


def main():
    archivos = descubrir_csv()
    if not archivos:
        sys.exit(f"No se han encontrado CSV bajo {C.DATA_DIR}")
    md = ["# Esquemas detectados\n"]
    for fam, p in archivos:
        cab = leer_cabecera(p)
        df = leer_csv(p, filtro(fam))
        md.append(f"## {p.name}  ({fam})\n")
        if fam == "socorrismo" and "municipio" in df:
            municipios = sorted(set(df["municipio"].str.strip()) - {""})
            md.append("- Municipios con servicio: " + ", ".join(municipios))
        md.append(f"- Codificación detectada: `{detectar_encoding(p)}`  ·  columnas: {len(cab)}  ·  registros: {len(df)}")
        if "fecha" in df:
            f = df["fecha"].str.strip()
            fe = pd.to_datetime(f, format="%d/%m/%Y", errors="coerce")
            md.append(f"- Fechas: {fe.min():%d/%m/%Y} – {fe.max():%d/%m/%Y}  ·  fechas no interpretables: {int(fe.isna().sum())}")
        if {"municipio", "puesto"} <= set(df.columns):
            md.append(f"- Municipios: {df['municipio'].str.strip().nunique()}  ·  combinaciones municipio+puesto: "
                      f"{df[['municipio', 'puesto']].apply(lambda s: s.str.strip()).drop_duplicates().shape[0]}")
        md.append("\n| Columna original | Canónica | Estado | % vacío |\n|---|---|---|---:|")
        for c in cab:
            k = canon(c)
            if k in df.columns:
                estado, vac = "cargada (lista blanca)", f"{100 * (df[k].str.strip() == '').mean():.1f}"
            elif PATRON_SENSIBLE.search(k):
                estado, vac = "SENSIBLE · no se carga", ""
            else:
                estado, vac = "no cargada", ""
            md.append(f"| {c} | `{k}` | {estado} | {vac} |")
        for k in sorted(CATEGORICAS & set(df.columns)):
            vc = df[k].str.strip().replace("", "(vacío)").value_counts()
            if len(vc) <= 15:
                md.append(f"\n**{k}**: " + ", ".join(f"{a} ({b})" for a, b in vc.items()))
        md.append("")
    out = C.OUT_DIR / "esquemas.md"
    out.write_text("\n".join(md), encoding="utf-8")
    print(f"OK -> {out}  ({len(archivos)} archivos)")


if __name__ == "__main__":
    main()
