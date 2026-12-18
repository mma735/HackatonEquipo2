"""Exporta únicamente perfiles agregados de Laredo. --html requiere compilar Interfaz."""
import argparse
import base64
import json
import re
import sys
from pathlib import Path

import pandas as pd
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "pipeline"))
sys.path.insert(0, str(ROOT / "src"))
from modelo import entrenar, validar, PESOS
from riesgo.config import OUT_DIR


def preparar(panel):
    historial = {
        (r.mun_k, r.pue_k, r.fecha.date()): dict(
            trauma=r.n_curas_trauma, medusa=r.n_medusa, pez=r.n_pez,
            patologias=r.n_patologias, rescates=r.n_rescates, curas=r.n_curas)
        for r in panel.itertuples() if r.tiene_contexto and r.anio in (2025, 2026)
    }
    local = {k: v for k, v in historial.items() if k[0] == "laredo"}
    prueba = validar(local, entrenar(historial, 2026), 2026)
    modelos = {}
    for anio in (2026, 2027):
        puestos = entrenar(historial, anio)["municipios"].get("laredo", {})
        torres = []
        for num in range(1, 9):
            puesto = puestos.get(f"torre {num}", {})
            perfiles = {}
            for clave, perfil in puesto.get("perfiles", {}).items():
                perfiles[clave] = dict(n=perfil["n"], indice=perfil["indice"], factores={
                    k: round(perfil["indices"][k] * peso / 100, 1) for k, peso in PESOS.items()})
            torres.append(dict(num=num, dias=puesto.get("dias", 0), perfiles=perfiles))
        modelos[anio] = torres
    if not prueba["evaluados"] or not any(t["perfiles"] for t in modelos[2027]):
        raise ValueError("No hay cobertura suficiente de las torres de Laredo")
    laredo = panel[panel.mun_k.eq("laredo") & panel.anio.isin([2025, 2026])]
    enlaces = {}
    for familia in ("curas", "rescates"):
        serie = laredo["n_" + familia]
        enlaces[familia] = round(100 * serie[laredo.tiene_contexto].sum() / serie.sum(), 1) if serie.sum() else None
    return dict(modelos=modelos, pesos=PESOS, enlace=enlaces, evaluados=prueba["evaluados"],
                total=prueba["total"], metricas={k: prueba["metricas"][k] for k in ("curas", "rescates")})


def empaquetar(datos):
    dist = ROOT / "Interfaz" / "dist"
    pagina = BeautifulSoup((dist / "index.html").read_text(encoding="utf8"), "html.parser")
    pagina.title.string = "Laredo · Previsión de socorrismo"
    pagina.select_one('link[rel="icon"]').decompose()
    estilo = pagina.select_one('link[rel="stylesheet"]')
    css = (dist / estilo["href"].lstrip("/")).read_text(encoding="utf8")
    def fuente(m):
        contenido = base64.b64encode((dist / m[1]).read_bytes()).decode()
        return "url(data:font/woff2;base64," + contenido + ")"
    tag = pagina.new_tag("style")
    tag.string = re.sub(r'url\(["\']?/(assets/[^)"\']+\.woff2)["\']?\)', fuente, css)
    estilo.replace_with(tag)
    perfil = pagina.new_tag("script", id="laredo", type="application/json")
    perfil.string = datos.replace("<", "\\u003c")
    pagina.body.append(perfil)
    js = pagina.select_one("script[src]")
    contenido = (dist / js["src"].lstrip("/")).read_text(encoding="utf8")
    js.attrs = {"type": "module"}
    js.string = contenido.replace("</script", "<\\/script")
    licencia = ROOT / "Interfaz/node_modules/@fontsource-variable/manrope/LICENSE"
    (OUT_DIR / "Laredo.html").write_text(str(pagina) + "\n<!-- " + licencia.read_text(encoding="utf8")
                                         + " -->", encoding="utf8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--html", action="store_true")
    args = parser.parse_args()
    panel = pd.read_csv(OUT_DIR / "panel_puesto_dia.csv", parse_dates=["fecha"])
    datos = json.dumps(preparar(panel), allow_nan=False, ensure_ascii=False)
    (OUT_DIR / "laredo.json").write_text(datos, encoding="utf8")
    if args.html:
        empaquetar(datos)
    print("Perfiles de Laredo en", OUT_DIR)
