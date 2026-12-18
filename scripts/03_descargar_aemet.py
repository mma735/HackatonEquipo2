"""Descarga la previsión de AEMET o comprueba la última copia sin red."""
import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))
from riesgo.aemet import descargar
from riesgo.config import OUT_DIR


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--local", action="store_true", help="Usar la última captura completa")
    destino = OUT_DIR / "aemet"
    ruta = destino / "prevision.json" if parser.parse_args().local else descargar(destino)
    if not ruta.exists():
        sys.exit("Sin copia completa. Ejecuta run.bat aemet con conexión.")
    datos = json.loads(ruta.read_text(encoding="utf8"))
    print("Fuente: AEMET. Mareas: Instituto Hidrográfico de la Marina. Captura UTC:", datos["captura"])
    print("Archivo:", ruta)
    for tipo in ("municipios", "playas"):
        registros = datos[tipo]
        fechas = [f for r in registros for f in r["dias"]]
        if fechas:
            print(tipo, len(registros), "| días acumulados:", len(fechas), "|", min(fechas), "-", max(fechas),
                  "| última emisión:", max(r["elaborado"] for r in registros))
    print("Playas con mareas:", sum("mareas" in p for p in datos["playas"]))
    for zona in datos["costa"]:
        print(zona["zona"], "|", zona["inicio"], "-", zona["fin"])
    errores = datos["errores"] + datos["errores_mareas"]
    if errores:
        for error in errores:
            print(error["url"], error["motivo"])
        sys.exit("Captura parcial. La última copia completa se conserva.")


if __name__ == "__main__":
    main()
