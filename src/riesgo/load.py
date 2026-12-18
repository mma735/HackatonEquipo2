"""Lectura robusta de los CSV del hackatón.

Decisiones (README del hackatón, sección 5 y 9):
- Separador ';', codificación Windows-1252 (se detecta; si el archivo fuese UTF-8 también funciona).
- Línea vacía antes de la cabecera (socorrismo 2025): se salta.
- Campos entrecomillados con saltos de línea: se usa el lector CSV de pandas, nunca split manual.
- LISTA BLANCA de columnas: solo se cargan en memoria las necesarias para el índice.
  Nunca se cargan sexo, edad, provincia, nacionalidad, observaciones, firmas, imágenes ni coordenadas.
  Ampliar la lista exige anotarlo en docs/DECISIONES.md.
- Los valores originales se conservan; las claves normalizadas van en columnas aparte (*_k).
"""
from __future__ import annotations

import re
import unicodedata
import warnings

import pandas as pd

from . import config as C


# --------------------------------------------------------------------------- normalización
def sin_acentos(valor) -> str:
    return "".join(ch for ch in unicodedata.normalize("NFKD", str(valor)) if not unicodedata.combining(ch))


def canon(col) -> str:
    """Nombre de columna canónico: sin acentos, minúsculas, snake_case.
    'Temp. Agua' -> 'temp_agua';  'Patologías Cadiovasculares' -> 'patologias_cadiovasculares'."""
    s = sin_acentos(col).lower().strip().strip('"')
    return re.sub(r"[^a-z0-9]+", "_", s).strip("_")


def clave(valor) -> str:
    """Clave de comparación (NO sustituye al valor original): sin acentos, minúsculas, espacios colapsados."""
    s = sin_acentos(valor).casefold().strip().strip('"')
    return re.sub(r"\s+", " ", s)


# --------------------------------------------------------------------------- lista blanca
COLUMNAS = {
    "socorrismo": {
        "municipio", "puesto", "fecha", "estado_mar", "afluencia", "hora_band_inicial",
        "color_band_inicial", "color_cambio_1", "color_cambio_2", "color_cambio_3",
        "tiempo", "temp_agua", "temp_ambiente",
    },
    "cura": {
        "municipio", "puesto", "fecha", "hora", "traumatismos", "picaduras_alergias",
        "quemaduras", "varios", "intoxicaciones",
    },
    "rescate": {
        "municipio", "puesto", "fecha", "hora", "tipo_de_victima", "estado_de_la_victima",
        "problemas_de_la_victima", "distancia_del_puesto_en_m",
    },
}
PREFIJOS = {
    "cura": ("patologias_", "transferido_a_la_victima"),
    "rescate": ("transferido_a_la_victima",),
}


def filtro(familia: str):
    exactas, prefijos = COLUMNAS[familia], PREFIJOS.get(familia, ())
    return lambda c: c in exactas or (bool(prefijos) and c.startswith(prefijos))


# Columnas que NUNCA deben cargarse (se usa solo para etiquetarlas en el informe de esquemas)
PATRON_SENSIBLE = re.compile(
    r"observ|firma|imagen|nombre|dni|documento|svg|sintoma|material_utilizado|usuario|"
    r"latitud|longitud|sexo|edad|provincia|nacionalidad|pulso|respiracion|tension|sat_o|glucosa"
)


# --------------------------------------------------------------------------- lectura
def detectar_encoding(path) -> str:
    with open(path, "rb") as f:
        muestra = f.read(1_000_000)
    if muestra.startswith(b"\xef\xbb\xbf"):
        return "utf-8-sig"
    try:
        muestra.decode("utf-8")
        return "utf-8" if any(b > 127 for b in muestra) else "cp1252"
    except UnicodeDecodeError as e:
        return "utf-8" if e.start >= len(muestra) - 4 else "cp1252"


def leer_cabecera(path) -> list[str]:
    df = pd.read_csv(path, sep=C.SEP, encoding=detectar_encoding(path), encoding_errors="replace",
                     nrows=0, dtype=str)
    return [str(c).strip().strip('"') for c in df.columns]


def leer_csv(path, permitir) -> pd.DataFrame:
    """Lee solo las columnas cuyo nombre canónico cumple `permitir(canon)`. Devuelve columnas canónicas."""
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        df = pd.read_csv(
            path, sep=C.SEP, encoding=detectar_encoding(path), encoding_errors="replace",
            dtype=str, keep_default_na=False, na_filter=False, skip_blank_lines=True,
            usecols=lambda c: permitir(canon(c)), on_bad_lines="warn",
        )
    df.columns = [canon(c) for c in df.columns]
    return df.loc[:, ~pd.Index(df.columns).duplicated()]


def descubrir_csv(familia: str | None = None) -> list[tuple[str, "Path"]]:
    res = []
    for p in sorted(C.DATA_DIR.rglob("*.csv")):
        rel = p.relative_to(C.DATA_DIR).parts
        if any(x in C.EXCLUIR_DIRS for x in rel[:-1]):
            continue
        nombre = canon(p.stem)
        for fam, token in C.FAMILIAS.items():
            if token in nombre and familia in (None, fam):
                res.append((fam, p))
    return res


def cargar(familia: str) -> pd.DataFrame:
    """Carga y concatena todos los CSV de una familia (todos los años), con claves normalizadas."""
    partes = []
    for _, p in descubrir_csv(familia):
        df = leer_csv(p, filtro(familia))
        df["archivo"] = p.name
        partes.append(df)
    if not partes:
        raise FileNotFoundError(
            f"No se encontraron CSV de '{familia}' bajo {C.DATA_DIR}. "
            "Copia el proyecto junto a los CSV o define HACKATON_DATA_DIR.")
    df = pd.concat(partes, ignore_index=True, sort=False)

    texto = df["fecha"].astype("object").where(df["fecha"].notna(), "").astype(str).str.strip()
    f = pd.to_datetime(texto, format="%d/%m/%Y", errors="coerce")
    if f.isna().any():  # respaldo para formatos con hora u otras variantes
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            f = f.fillna(pd.to_datetime(texto, dayfirst=True, errors="coerce"))
    df["fecha"] = f.dt.normalize()
    df["anio"] = df["fecha"].dt.year

    for c in ("municipio", "puesto"):
        df[c] = df[c].astype("object").where(df[c].notna(), "").astype(str).str.strip()
    df["mun_k"] = df["municipio"].map(clave)
    df["pue_k"] = df["puesto"].map(clave)
    df["familia"] = familia
    return df
