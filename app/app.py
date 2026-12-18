"""App local (Streamlit). Arranque:  run.bat   (o:  streamlit run app/app.py)
Lee solo outputs/*.csv (agregados, sin datos personales). Genera esos archivos con
scripts/02_construir_panel_e_indice.py.
"""
import sys
from pathlib import Path

import pandas as pd
import plotly.express as px
import streamlit as st

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))
from riesgo import config as C  # noqa: E402
from riesgo.indice import ETIQUETAS, PESOS, REF_MIN  # noqa: E402

st.set_page_config(page_title="Índice de riesgo · Cruz Roja Cantabria", layout="wide")


@st.cache_data
def leer(nombre: str, firma: float):
    ruta = C.OUT_DIR / nombre
    df = pd.read_csv(ruta)
    if "fecha" in df:
        df["fecha"] = pd.to_datetime(df["fecha"])
    return df


ruta_panel = C.OUT_DIR / "panel_puesto_dia.csv"
if not ruta_panel.exists():
    st.error("Falta outputs/panel_puesto_dia.csv. Ejecuta primero: python scripts/02_construir_panel_e_indice.py")
    st.stop()

panel = leer("panel_puesto_dia.csv", ruta_panel.stat().st_mtime)
catalogo = leer("catalogo_puestos.csv", (C.OUT_DIR / "catalogo_puestos.csv").stat().st_mtime)

st.title("Índice de riesgo por municipio, puesto y día")
st.warning("**Índice RETROSPECTIVO** (describe un día ya observado; no es una previsión). "
           "Pesos supuestos pendientes de justificar. Herramienta de apoyo: la decisión es de la coordinación.")

tab_idx, tab_calidad, tab_chat = st.tabs(["Prioridad por municipio", "Calidad y cobertura de datos", "Asistente (pendiente)"])

with tab_idx:
    c1, c2 = st.columns(2)
    municipios = sorted(panel["municipio"].unique())
    mun = c1.selectbox("Municipio", municipios)
    pm = panel[panel["municipio"] == mun]
    dias = pm.groupby("fecha")["carga_observada"].sum()
    fecha = c2.date_input("Fecha", value=dias.idxmax().date(), min_value=pm["fecha"].min().date(),
                          max_value=pm["fecha"].max().date())
    dia = pm[pm["fecha"] == pd.Timestamp(fecha)].sort_values(["indice", "carga_observada"], ascending=False)

    if dia.empty:
        st.info("Sin ningún parte para este municipio y fecha: **sin datos** (no equivale a riesgo bajo).")
    else:
        st.subheader(f"{mun} · {pd.Timestamp(fecha):%d/%m/%Y}")
        cols = ["puesto", "indice", "factor_principal", "n_curas", "n_traslados", "n_rescates", "n_graves",
                "bandera_inicial", "estado_mar", "afluencia", "estado_datos", "tipo_puesto"]
        st.dataframe(dia[cols].rename(columns={"indice": "índice (0-100)"}), hide_index=True, width="stretch")

        aportes = dia[["puesto"] + [f"aporte_{c}" for c in PESOS]].melt("puesto", var_name="factor", value_name="aporte")
        aportes["factor"] = aportes["factor"].str.replace("aporte_", "", regex=False).map(ETIQUETAS)
        fig = px.bar(aportes, x="aporte", y="puesto", color="factor", orientation="h",
                     title="Qué factores explican la carga de cada puesto")
        fig.update_layout(yaxis={"categoryorder": "total ascending"}, height=320 + 28 * len(dia))
        st.plotly_chart(fig, width="stretch")

        vig = catalogo[(catalogo["municipio"] == mun) & (catalogo["tipo_puesto"] == "vigilancia")]
        sin = sorted(set(vig["puesto"]) - set(dia["puesto"]))
        if sin:
            st.markdown("**Sin datos ese día** (no es 'riesgo bajo'): " + ", ".join(sin))

    with st.expander("Cómo se calcula"):
        st.markdown(
            "`carga = " + " + ".join(f"{w:g}·{ETIQUETAS[c]}" for c, w in PESOS.items()) + "`  \n"
            f"`índice = 100 · carga / referencia del municipio` (referencia = máx(P95 de la carga en el municipio, {REF_MIN:g}); recortado a 100).  \n"
            "La escala es **por municipio**: sirve para ordenar puestos dentro de un municipio, no para compararlos entre municipios "
            "ni para mover recursos entre ellos. Pesos = supuestos; sin dotaciones reales de Cruz Roja.")

with tab_calidad:
    st.markdown("**Enlace de atenciones con el contexto de socorrismo** (cruce exacto vs. normalizado)")
    if (C.OUT_DIR / "informe_enlace.csv").exists():
        st.dataframe(pd.read_csv(C.OUT_DIR / "informe_enlace.csv"), hide_index=True, width="stretch")
    st.markdown("**Catálogo de puestos** (vigilancia = aparece en partes de socorrismo; móvil = ambulancia/embarcación...)")
    st.dataframe(catalogo.drop(columns=["mun_k", "pue_k"]), hide_index=True, width="stretch")

with tab_chat:
    st.info("Aquí irá el asistente para la central (ver AGENTS.md, Fase 6). Trabajará sobre las tablas agregadas, nunca sobre los CSV.")
