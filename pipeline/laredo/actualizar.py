"""Captura municipal pública para integración. Repetir para refrescar."""
import html
import json
import re
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta
from pathlib import Path

from fuentes import UTC, descargar, playa, portus

METEO = ("https://api.open-meteo.com/v1/forecast?latitude=43.42&longitude=-3.43"
         "&current=temperature_2m,wind_speed_10m,wind_direction_10m,relative_humidity_2m,"
         "precipitation,cloud_cover&hourly=temperature_2m,wind_speed_10m,precipitation_probability"
         "&daily=sunrise,sunset&forecast_days=3&timezone=GMT")


def meteo():
    datos = json.loads(descargar(METEO))
    datos.update(fuente="Open-Meteo · estimación de modelo", url=METEO)
    return datos


def agenda(hoy):
    url = "https://www.laredo.es/09/agenda.php?ano={}&mes={}&pagina=".format(hoy.year, hoy.month)
    eventos = []
    for pagina in range(1, 11):
        fuente = url + str(pagina)
        texto = descargar(fuente).decode("latin1")
        for bloque in texto.split('class="evento_foto_')[1:]:
            limpio = html.unescape(re.sub(r"<[^>]*>", " ", bloque.split("</span>")[0]))
            campos = re.search(r'^[^>]+>(.*?)Día: (\S+)(?: hasta (\S+))? Lugar: (.*?) Horario:(.*)',
                               " ".join(limpio.split()))
            if not campos:
                continue
            titulo, desde, hasta, lugar, hora = campos.groups()
            inicio, fin = [datetime.strptime(d, "%d/%m/%Y").date() for d in (desde, hasta or desde)]
            if fin >= hoy:
                eventos.append(dict(titulo=titulo.strip(), inicio=str(inicio), fin=str(fin),
                                    lugar=lugar, horario=hora.strip(), url=fuente))
        if "pagina={}&".format(pagina + 1) not in texto:
            break
    return dict(fuente="Ayuntamiento de Laredo", url=url+"1", mes=hoy.strftime("%Y-%m"),
                eventos=eventos, nota="Sin atribución automática de afluencia a La Salvé")


def actualizar():
    ahora = datetime.now(UTC)
    inicio = ahora.replace(minute=0, second=0, microsecond=0)
    fin = inicio + timedelta(hours=24)
    datos = dict(municipio="Laredo", playa="La Salvé", captura_utc=ahora.isoformat(),
                 zona="Europe/Madrid", afluencia_actual=None, bandera_actual=None,
                 recursos_disponibles=None, prioridad_operativa=None, errores={})
    with ThreadPoolExecutor(5) as pool:
        tareas = {"aemet": pool.submit(playa), "meteo": pool.submit(meteo),
                  "agenda": pool.submit(agenda, ahora.astimezone().date())}
        for tipo in ("oleaje", "nivel"):
            tareas[tipo] = pool.submit(portus, tipo, ahora, inicio, fin)
        for nombre, tarea in tareas.items():
            try:
                datos[nombre] = tarea.result()
            except Exception as error:
                datos[nombre] = None
                datos["errores"][nombre] = type(error).__name__
    if not any(datos[n] for n in tareas):
        raise RuntimeError("Sin fuentes disponibles")
    destino = Path(__file__).with_name("laredo_actual.json")
    tmp = destino.with_suffix(".tmp")
    tmp.write_text(json.dumps(datos, ensure_ascii=False, indent=2), encoding="utf-8")
    tmp.replace(destino)
    print(destino, datos["errores"])


if __name__ == "__main__":
    actualizar()
