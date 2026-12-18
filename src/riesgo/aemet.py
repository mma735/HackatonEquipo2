"""Previsiones públicas de AEMET. No requiere partes ni credenciales."""
from datetime import date, datetime, timezone
import json
import time
import xml.etree.ElementTree as ET

import requests
from bs4 import BeautifulSoup

BASE = "https://www.aemet.es/xml/"
# Etiqueta del servicio, código municipal de AEMET y sufijos de playas del catálogo.
# Ajo es la capital de Bareyo. No se asignan playas a puestos.
MUNICIPIOS = {
    "Ajo": ("39011", ("02",)),
    "Alfoz de Lloredo": ("39001", ("01",)),
    "Camargo": ("39016", ()),
    "Comillas": ("39024", ("01",)),
    "Laredo": ("39035", ("02",)),
    "Miengo": ("39044", ("01", "05")),
    "Noja": ("39047", ("01",)),
    "Piélagos": ("39052", ("01",)),
    "Ribamontán al Mar": ("39061", ("02",)),
    "San Vicente de la Barquera": ("39080", ("04",)),
    "Santa Cruz de Bezana": ("39073", ("02",)),
    "Santander": ("39075", ("06", "11")),
    "Santoña": ("39079", ("02",)),
    "Suances": ("39085", ("03",)),
}


def fuentes():
    for municipio, (codigo, playas) in MUNICIPIOS.items():
        yield "municipios", municipio, codigo, f"{BASE}municipios/localidad_{codigo}.xml"
        for sufijo in playas:
            playa = codigo + sufijo
            yield "playas", municipio, playa, f"{BASE}playas/play_v2_{playa}.xml"
    yield "costa", None, "FQXX41", BASE + "maritima/FQXX41MM.xml"


def numero(valor):
    return int(valor) if valor and valor.strip().lstrip("-").isdigit() else None


def dia_municipal(dia):
    # Se conservan las ventanas originales, que cambian según el horizonte.
    periodos = {}
    for etiqueta, campo in [("prob_precipitacion", "precipitacion_pct"),
                            ("racha_max", "racha_kmh"), ("estado_cielo", "cielo"),
                            ("viento", "viento_kmh")]:
        for nodo in dia.findall(etiqueta):
            tramo = periodos.setdefault(nodo.get("periodo") or "00-24", {})
            if etiqueta == "viento":
                tramo[campo] = numero(nodo.findtext("velocidad"))
                tramo["direccion"] = nodo.findtext("direccion") or None
            elif etiqueta == "estado_cielo":
                tramo[campo] = nodo.get("descripcion") or None
            else:
                tramo[campo] = numero(nodo.text)
    return dict(maxima_c=numero(dia.findtext("temperatura/maxima")),
                minima_c=numero(dia.findtext("temperatura/minima")),
                uv=numero(dia.findtext("uv_max")), periodos=periodos)


def dia_playa(dia):
    def atributo(campo, nombre):
        nodo = dia.find(campo)
        return (nodo.get(nombre) or None) if nodo is not None else None

    return dict(maxima_c=numero(atributo("t_maxima", "valor1")),
                agua_c=numero(atributo("t_agua", "valor1")),
                uv=numero(atributo("uv_max", "valor1")),
                sensacion=atributo("s_termica", "descripcion1"),
                periodos={tramo: {k: atributo(k, f"descripcion{i}")
                                  for k in ("estado_cielo", "viento", "oleaje")}
                          for i, tramo in enumerate(("manana", "tarde"), 1)})


def interpretar(xml, tipo, codigo):
    raiz = ET.fromstring(xml)
    if raiz.get("id") != codigo:
        raise ValueError("Identificador de AEMET inesperado")
    if tipo == "costa":
        zona = raiz.find("prediccion/zona[@id='8063910']")
        texto = " ".join(zona.itertext()).strip() if zona is not None else ""
        if not texto:
            raise ValueError("Falta la zona marítima de Cantabria")
        return dict(elaborado=raiz.findtext("origen/elaborado"),
                    inicio=raiz.findtext("prediccion/inicio"), fin=raiz.findtext("prediccion/fin"),
                    zona=zona.get("nombre"), prediccion=texto,
                    aviso_regional=raiz.findtext("aviso/texto") or None)
    if tipo == "playas" and raiz.findtext("localidad") != codigo[:5]:
        raise ValueError("Playa sin correspondencia municipal")
    convertir = dia_playa if tipo == "playas" else dia_municipal
    dias = {}
    for dia in raiz.findall("prediccion/dia"):
        fecha = datetime.strptime(dia.get("fecha", ""), "%Y%m%d" if tipo == "playas" else "%Y-%m-%d")
        dias[fecha.date().isoformat()] = convertir(dia)
    if not dias or not raiz.findtext("elaborado"):
        raise ValueError("Falta la predicción o su emisión")
    nombre = raiz.findtext("nombre", "")
    # Algunos XML municipales contienen solo el topónimo en UTF-8 dentro de ISO-8859-15.
    if "Ã" in nombre:
        nombre = nombre.encode("iso8859-15").decode("utf8")
    return dict(nombre=nombre, elaborado=raiz.findtext("elaborado"), dias=dias)


def extraer_mareas(html, playa):
    """Tabla pública del IHM incluida en la página, ausente en el XML de playas."""
    pagina = BeautifulSoup(html, "html.parser")
    tabla = pagina.select_one("#tabla_mareas")
    if tabla is None or f"play_v2_{playa['codigo']}.xml" not in html:
        raise ValueError("No se encontró la tabla para esta playa")
    fechas = sorted(playa["dias"])
    dias = [int(c.get_text(strip=True).split()[-1]) for c in tabla.select("thead th[colspan='2']")]
    if dias != [date.fromisoformat(f).day for f in fechas]:
        raise ValueError("Las fechas de mareas y del XML no coinciden")
    resultado = {f: {} for f in fechas}
    for fila in tabla.select("tbody tr"):
        cabecera = fila.find("th")
        nombre = cabecera.get_text(strip=True).lower() if cabecera else ""
        horas = [c.get_text(strip=True) for c in fila.select("td")]
        if nombre not in ("pleamar", "bajamar") or len(horas) != 2 * len(fechas):
            raise ValueError("Formato de mareas inesperado")
        for i, fecha in enumerate(fechas):
            resultado[fecha][nombre] = [
                datetime.strptime(h, "%H:%M").strftime("%H:%M") if h not in ("--.--", "--:--", "") else None
                for h in horas[2*i:2*i+2]]
    if any(len(d) != 2 for d in resultado.values()):
        raise ValueError("Tabla incompleta de mareas")
    return resultado


def descargar(destino):
    """Archiva cada consulta. Un fallo parcial no sustituye la última copia completa."""
    carpeta = destino / datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%S%fZ")
    carpeta.mkdir(parents=True)
    datos = dict(fuente="© AEMET", licencia="https://www.aemet.es/es/nota_legal",
                 tipo="previsión", zona_horaria="Europe/Madrid", captura=carpeta.name,
                 municipios=[], playas=[], costa=[], errores=[], errores_mareas=[])
    with requests.Session() as sesion:
        for tipo, municipio, codigo, url in fuentes():
            try:
                respuesta = sesion.get(url, timeout=(5, 15))
                respuesta.raise_for_status()
                consulta = datetime.now(timezone.utc).isoformat()
                contenido = interpretar(respuesta.content, tipo, codigo)
                (carpeta / f"{codigo}.xml").write_bytes(respuesta.content)
                datos[tipo].append(dict(codigo=codigo, municipio=municipio, url=url,
                                        consulta_utc=consulta, **contenido))
            except (requests.RequestException, ET.ParseError, ValueError, LookupError) as exc:
                datos["errores"].append(dict(url=url, motivo=str(exc)))
            time.sleep(0.35)
        for playa in datos["playas"]:
            url = "https://www.aemet.es/es/eltiempo/prediccion/playas?l=" + playa["codigo"]
            try:
                pagina = sesion.get(url, timeout=(5, 15))
                pagina.raise_for_status()
                playa["mareas"] = dict(fuente="Instituto Hidrográfico de la Marina vía AEMET",
                                       consulta_utc=datetime.now(timezone.utc).isoformat(),
                                       url=url, dias=extraer_mareas(pagina.text, playa))
            except (requests.RequestException, ValueError, IndexError) as exc:
                datos["errores_mareas"].append(dict(url=url, motivo=str(exc)))
            time.sleep(0.35)
    salida = carpeta / "prevision.json"
    salida.write_text(json.dumps(datos, ensure_ascii=False, indent=2), encoding="utf8")
    if not datos["errores"] and not datos["errores_mareas"]:
        temporal = carpeta / "actual.tmp"
        temporal.write_bytes(salida.read_bytes())
        temporal.replace(destino / "prevision.json")
    return salida
