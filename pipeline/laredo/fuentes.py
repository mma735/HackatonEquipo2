"""Series públicas. Solo lectura, sin claves ni acceso a los partes."""
import re
from datetime import datetime, timedelta, timezone
from urllib.request import urlopen
from xml.etree import ElementTree as ET

UTC = timezone.utc
ROOT = "https://opendap.puertos.es/thredds/"
AEMET = "https://www.aemet.es/xml/playas/play_v2_3903502.xml"
VARIABLES = {
    "oleaje": ("wave_coast_s20a", "HW-", "VHM0", 62, 102, 0.01, [43.430553, -3.430554]),
    "nivel": ("circulation_coastal_bil", "BILCST-PdE-hm-", "ssh", 40, 24, 0.001, [43.430622, -3.432704]),
}


def descargar(url):
    with urlopen(url, timeout=16) as respuesta:
        return respuesta.read()


def portus(tipo, corte, inicio, fin, posterior=False):
    carpeta, prefijo, campo, y, x, factor, punto = VARIABLES[tipo]
    catalogo = ROOT + "catalog/" + carpeta + inicio.strftime("/%Y/%m/catalog.xml")
    archivos = ET.fromstring(descargar(catalogo))
    opciones = []
    for nodo in archivos.iter():
        nombre = nodo.get("name", "")
        if not nombre.startswith(prefijo):
            continue
        mod = next(
            (v.text for v in nodo if v.tag.endswith("}date")), None)
        if not mod:
            continue
        if posterior:
            if nombre != prefijo + inicio.strftime("%Y%m%d-HC.nc"):
                continue
            base = None
        else:
            m = re.search(r"B(\d{10})-FC.nc$", nombre)
            if not m or mod[:19] > corte.strftime("%Y-%m-%dT%H:%M:%S"):
                continue
            base = datetime.strptime(
                m[1], "%Y%m%d%H").replace(tzinfo=UTC).isoformat()
        opciones.append((base, mod, nodo.get("urlPath")))
    if not opciones:
        raise ValueError("Sin archivo para el corte")
    base, mod, ruta = max(opciones)
    origen = ROOT + "dodsC/" + ruta
    # Los dos productos usan horas desde 1950 y enteros escalados.
    meta = descargar(origen + ".das").decode("latin1")
    ficha = meta.split("    " + campo + " {", 1)[1].split("}", 1)[0]
    if float(re.search(r"scale_factor ([^;]+)", ficha)[1]) != factor or "hours since 1950" not in meta:
        raise ValueError("Revisar escala de Portus")
    query = campo + "[0:23]" if posterior else campo + "[0:71]"
    url = origen + ".ascii?" + (query + "[{}][{}]".format(y, x)).replace("[", "%5B").replace("]", "%5D")
    if tipo == "oleaje":
        url = url.replace(".ascii?", ".ascii?time,")
    texto = descargar(url).decode("ascii")
    horas = re.search(r"time\[\d+\]\n([^\n]+)", texto)[1].split(", ")
    valores = re.findall(r"^\[\d+\]\[0\], (-?\d+)", texto, re.M)
    if len(horas) != len(valores):
        raise ValueError("Serie incompleta")
    serie = {}
    for hora, v in zip(horas, valores):
        t = datetime(1950, 1, 1, tzinfo=UTC) + timedelta(hours=float(hora))
        if inicio <= t <= fin and int(v) not in (-9999, -32767):
            serie[t.isoformat()] = round(int(v) * factor, 3)
    if not serie:
        raise ValueError("Sin vigencia")
    return dict(fuente="Puertos del Estado · " + carpeta, url=url, catalogo=catalogo,
                inicializacion=base, modificado=mod, punto_lat_lon=punto,
                tipo="reconstrucción" if posterior else "pronóstico",
                variable=campo, unidad="m", valores_utc=serie)


def playa():
    raiz = ET.fromstring(descargar(AEMET))
    if raiz.get("id") != "3903502":
        raise ValueError("Playa incorrecta")
    dias = []
    for dia in raiz.findall("prediccion/dia"):
        datos = {"fecha": datetime.strptime(dia.get("fecha"), "%Y%m%d").date().isoformat()}
        for campo in ("estado_cielo", "viento", "oleaje"):
            datos[campo] = [dia.find(campo).get("descripcion" + i) for i in ("1", "2")]
        for campo in ("t_maxima", "t_agua", "uv_max"):
            valor = dia.find(campo)
            datos[campo] = valor.get("valor1") if valor is not None else None
        dias.append(datos)
    return dict(fuente="AEMET", url=AEMET, elaborado=raiz.findtext("elaborado"), dias=dias)
