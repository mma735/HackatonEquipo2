"""Ensayo cerrado de La Salvé. Ejecutar tras pipeline/ejecutar.py."""
import json
from collections import Counter, defaultdict
from datetime import datetime
from pathlib import Path
from statistics import median

if __package__:
    from .fuentes import UTC, descargar, portus
else:
    from fuentes import UTC, descargar, portus

METEO = "https://single-runs-api.open-meteo.com/v1/forecast?latitude=43.42&longitude=-3.43&run=2026-07-23T00:00&hourly=temperature_2m,wind_speed_10m,cloud_cover&models=ecmwf_ifs025"
CORTE = datetime(2026, 7, 23, 17, 30, tzinfo=UTC)
INICIO = datetime(2026, 7, 24, 10, tzinfo=UTC)
FIN = INICIO.replace(hour=17)
DIA = "2026-07-24"
SALIDA = Path(__file__).resolve().parents[1] / "salida"
TORRES = {"Torre " + str(i) for i in range(1, 9)}


def historico(panel, otros):
    dias = defaultdict(list)
    for r in panel:
        if r["municipio"] == "Laredo" and r["puesto"] in TORRES:
            dias[r["fecha"]].append(r)
    completos = {d: filas for d, filas in dias.items()
                 if d < "2026-07-23" and {r["puesto"] for r in filas} == TORRES}
    positivos = Counter(r["puesto"] for filas in completos.values()
                        for r in filas if r.get("rescates", 0))
    con_rescate = {d for d, filas in completos.items() if any(r.get("rescates") for r in filas)}
    moviles = {r["fecha"] for r in otros if r["municipio"] == "Laredo"
               and r["fecha"] in completos and r.get("rescates")}
    julio = [median(r["afluencia"] for r in filas) for d, filas in completos.items()
             if d[5:7] == "07" and datetime.strptime(d, "%Y-%m-%d").weekday() < 5]
    return dict(dias_completos=len(completos), dias_rescate_torres=len(con_rescate),
                dias_con_moviles=len(con_rescate | moviles), dias_positivos_por_torre=positivos,
                comparables=len(julio), mediana_afluencia=median(julio))


def evaluar(hist, meteo, olas):
    # Hipótesis de revisión, no umbrales de seguridad.
    afluencia = hist["mediana_afluencia"]
    favorable = median(meteo["temperature_2m"]) >= 22 and median(meteo["cloud_cover"]) <= 50
    alta = afluencia >= 40 or (afluencia >= 20 and favorable)
    mar = max(olas) >= 0.50 or max(meteo["wind_speed_10m"]) >= 25
    puntos = {t: int(mar) + int(alta) + int(hist["dias_positivos_por_torre"].get(t, 0) >= 2)
              for t in sorted(TORRES)}
    return dict(afluencia="alta" if alta else "media" if afluencia >= 20 else "baja",
                senal_mar_viento=mar, puntos=puntos, revisar_antes=[t for t in puntos if puntos[t] == 3])


def ejecutar():
    def cargar(nombre):
        return json.loads((SALIDA / (nombre + ".json")).read_text(encoding="utf-8"))

    panel = cargar("panel")
    hist = historico(panel, cargar("sin_contexto"))
    datos = json.loads(descargar(METEO))
    h = datos["hourly"]
    horas = [DIA + "T{:02d}:00".format(k) for k in range(10, 18)]
    if datos["utc_offset_seconds"] != 0:
        raise ValueError("Se requiere UTC")
    clima = {k: [v[h["time"].index(t)] for t in horas] for k, v in h.items()}
    pronostico = {k: portus(k, CORTE, INICIO, FIN) for k in ("oleaje", "nivel")}
    if any(len(v["valores_utc"]) != 8 for v in pronostico.values()):
        raise ValueError("Previsión incompleta")
    decision = evaluar(hist, clima, pronostico["oleaje"]["valores_utc"].values())
    pronostico["meteo"] = dict(fuente=METEO, inicializacion_utc="2026-07-23T00:00Z",
                               unidades=datos["hourly_units"], serie_utc=clima)
    parte = dict(playa="La Salvé", municipio="Laredo", fecha=DIA, corte=CORTE.isoformat(),
                 riesgo="rescate acuático", estado="ensayo retrospectivo, pendiente de validación",
                 historico=hist, pronostico=pronostico, decision=decision,
                 inventario_declarado=dict(torres=8, embarcaciones=2, ambulancias=1),
                 accion="11:30 verificar medios y sectores. 15:30 revisar los sectores priorizados. "
                        "Apoyo solo tras confirmar disponibilidad, tripulación y cobertura.")
    contraste = {k: portus(k, CORTE, INICIO, FIN, posterior=True) for k in ("oleaje", "nivel")}
    filas = [r for r in panel if r["municipio"] == "Laredo" and r["fecha"] == DIA]
    contraste["puestos"] = {r["puesto"]: {k: r.get(k, 0) for k in
                             ("curas", "rescates", "afluencia", "mar")} for r in filas}
    for archivo, obj in (("parte_laredo", parte), ("contraste_laredo", contraste)):
        (SALIDA / (archivo + ".json")).write_text(json.dumps(obj, ensure_ascii=False, indent=2),
                                                  encoding="utf-8")
    print(hist, decision)


if __name__ == "__main__":
    ejecutar()
