"""Ejecutar desde cualquier directorio con Python 3.6+."""
import argparse
import json
from pathlib import Path

from datos import cargar, explorar
from modelo import entrenar, validar, PESOS

AQUI = Path(__file__).resolve().parent
SALIDA = AQUI / "salida"


def guardar(nombre, valor):
    (SALIDA / nombre).write_text(json.dumps(valor, ensure_ascii=False, indent=2), encoding="utf-8")


def ejecutar(base):
    panel, sueltos, fuentes = cargar(base)
    modelos = {anio: entrenar(panel, anio) for anio in (2026, 2027)}
    prueba = validar(panel, modelos[2026], 2026)
    if not prueba["evaluados"]:
        raise ValueError("Sin cobertura para validar el modelo en 2026")
    SALIDA.mkdir(exist_ok=True)
    guardar("analisis.json", dict(fuentes=fuentes, tablas=explorar(panel, sueltos), prueba=prueba))
    for nombre, tabla in [("panel", panel), ("sin_contexto", sueltos)]:
        guardar(nombre + ".json", [dict(municipio=m, puesto=p, fecha=d.isoformat(), **fila)
                                  for (m, p, d), fila in sorted(tabla.items())])
    predicciones = dict(modelos=modelos, pesos=PESOS)
    guardar("perfiles.json", predicciones)
    html = (AQUI / "plantilla.html").read_text(encoding="utf-8")
    payload = json.dumps(predicciones, ensure_ascii=False).replace("<", "\\u003c")
    destino = SALIDA / "coordinacion.html"
    destino.write_text(html.replace("__PERFILES__", payload), encoding="utf-8")
    print("Puesto-días con contexto:", len(panel))
    print("Validación 2026: {evaluados}/{total}".format(**prueba))
    print(destino)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--datos", type=Path, default=AQUI.parents[1] / "data")
    ejecutar(parser.parse_args().datos)
