"""Genera perfiles locales para la pestaña Previsión de React."""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))
from riesgo import config
from riesgo.panel import construir_panel
from modelo import entrenar, validar


def generar():
    panel, _, _ = construir_panel()
    datos = {
        (r.mun_k, r.pue_k, r.fecha.date()): dict(
            trauma=r.n_curas_trauma, medusa=r.n_medusa, pez=r.n_pez,
            patologias=r.n_patologias, rescates=r.n_rescates, curas=r.n_curas)
        for r in panel.itertuples() if r.tiene_contexto
    }
    modelo = entrenar(datos, 2026)
    prueba = validar(datos, modelo, 2026)
    municipios = {}
    for municipio, puestos in modelo["municipios"].items():
        municipios[municipio] = {
            nombre: {clave: dict(n=p["n"], indice=p["indice"])
                     for clave, p in puesto["perfiles"].items()}
            for nombre, puesto in puestos.items()
    }
    salida = dict(municipios=municipios, anio=2026,
                  sintetico=config.DATA_DIR.name == "data_sintetico",
                  evaluados=prueba["evaluados"], total=prueba["total"],
                  metricas=prueba["metricas"])
    ruta = config.OUT_DIR / "prevision.json"
    ruta.write_text(json.dumps(salida, allow_nan=False, ensure_ascii=False), encoding="utf8")
    print("Validación 2026:", prueba["evaluados"], "/", prueba["total"])
    print(ruta)


if __name__ == "__main__":
    generar()
