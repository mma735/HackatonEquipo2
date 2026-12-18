"""Lectura local, controles de calidad y agregación. Nunca serializar filas originales."""
import csv
from collections import Counter, defaultdict
from datetime import datetime
from itertools import chain

CAMPOS = {
    "servicio": ("Trabajo_de_Socorrismo", "Id", "Estado Mar", "Afluencia",
                 "Tiempo", "Color Band. Inicial", "Hora Cambio 1"),
    "curas": ("Partes_de_Cura", "Id parte de Cura", "Traumatismos",
              "Picaduras/Alergias", "Quemaduras", "Intoxicaciones"),
    "rescates": ("Salvamento_y_Rescate", "Nº Registro", "Problemas de la víctima",
                 "Tipo de víctima", "Estado de la víctima"),
}
TRASLADO = "Transferido a la víctima a una ambulancia"
RIESGOS = ("trauma", "medusa", "pez", "patologias", "rescates")
ORIGEN = {"cantabria": "Cantabria", "santander": "Cantabria", "madrid": "Madrid",
          "vizcaya": "Bizkaia", "bizkaia": "Bizkaia", "bilbao": "Bizkaia",
          "valladolid": "Valladolid", "burgos": "Burgos", "palencia": "Palencia",
          "barcelona": "Barcelona", "zaragoza": "Zaragoza"}


def leer(ruta, familia, perfil):
    _, identificador, *campos = CAMPOS[familia]
    obligatorios = {identificador, "Municipio", "Puesto", "Fecha", *campos}
    if familia != "servicio":
        obligatorios.update(["Hora", "Edad", "Provincia", "Sexo", "Nacionalidad", TRASLADO])
    if familia == "curas":
        obligatorios.update("Patologías " + nombre for nombre in (
            "Psiquiátricas", "Oftalmológicas/Otorrinolaringológicas", "Térmicas",
            "Cadiovasculares", "Respiratorias", "Neurológicas", "Digestivas"))
    with ruta.open(encoding="cp1252", newline="") as archivo:
        lector = csv.reader(archivo, delimiter=";", strict=True)
        cabecera = next((fila for fila in lector if fila), [])
        if len(set(cabecera)) != len(cabecera) or not obligatorios.issubset(cabecera):
            raise ValueError("Revisar esquema de " + ruta.name)
        vistos = set()
        vacios = dict.fromkeys(cabecera, 0)
        perfil.update(archivo=ruta.name, vacios=vacios, columnas=len(cabecera))
        for fila in lector:
            if not fila:
                continue
            if len(fila) != len(cabecera):
                raise ValueError("Número de columnas incorrecto en " + ruta.name)
            r = dict(zip(cabecera, map(str.strip, fila)))
            for campo, valor in r.items():
                if not valor:
                    vacios[campo] += 1
            if not r[identificador] or r[identificador] in vistos:
                raise ValueError("Identificador vacío o duplicado en " + ruta.name)
            vistos.add(r[identificador])
            dia = datetime.strptime(r["Fecha"], "%d/%m/%Y").date()
            if str(dia.year) != ruta.parent.name or not r["Municipio"] or not r["Puesto"]:
                raise ValueError("Clave territorial o año incorrecto en " + ruta.name)
            yield (r["Municipio"], r["Puesto"], dia), r


def edad(valor):
    if not valor.isdigit() or not 1 <= int(valor) <= 110:
        return "cero o sin validar"
    n = int(valor)
    return "1-17" if n < 18 else "18-64" if n < 65 else "65+"


def clasificar(r, familia):
    c = Counter({familia: 1})
    transferencia = r[TRASLADO].casefold() == "sí"
    if transferencia:
        c["traslado"] += 1
    if familia == "rescates":
        if r["Problemas de la víctima"] == "Graves":
            c["graves"] += 1
        for campo, valor in r.items():
            if campo.startswith("RR.") and valor.casefold() == "sí":
                c[campo] += 1
    else:
        picadura = r["Picaduras/Alergias"].upper()
        for nombre, presente in (
            ("trauma", r["Traumatismos"]),
            ("medusa", picadura == "CONTACTO MEDUSA"),
            ("pez", picadura == "PICADURA PEZ ARAÑA"),
            ("patologias", any(v for k, v in r.items()
                              if k.startswith("Patologías") or k == "Intoxicaciones")),
            ("quemaduras", r["Quemaduras"]),
            ("picaduras_alergias", picadura),
        ):
            if presente:
                c[nombre] += 1
                if transferencia:
                    c[nombre + "_traslado"] += 1
    return c


def describir_persona(r, grupos):
    try:
        hora = datetime.strptime(r["Hora"], "%H:%M")
        minuto = hora.hour * 60 + hora.minute
        turno = ("habitual" if 690 <= minuto < 1170 else
                 "solo ampliado" if 600 <= minuto < 1200 else "fuera")
        hora = hora.strftime("%H")
    except ValueError:
        hora = turno = "sin validar"
    provincia = r["Provincia"].casefold()
    nac = r["Nacionalidad"].casefold()
    grupos["hora"][hora] += 1
    grupos["turno"][turno] += 1
    grupos["edad"][edad(r["Edad"])] += 1
    grupos["sexo"][r["Sexo"] if r["Sexo"] in ("H", "M") else "otros"] += 1
    grupos["origen"][ORIGEN.get(provincia, "otros" if provincia else "vacío")] += 1
    grupos["nacionalidad"][nac if nac in ("española", "francesa", "alemana", "italiana")
                           else "otras" if nac else "vacío"] += 1
    for campo in ("Tipo de víctima", "Estado de la víctima"):
        if campo in r:
            grupos[campo][r[campo]] += 1


def cargar(base):
    panel = {}
    perfiles = {}
    sueltos = defaultdict(Counter)
    for anio in ("2025", "2026"):
        for familia, campos in CAMPOS.items():
            rutas = list((base / anio).glob("*" + campos[0] + "*.csv"))
            if len(rutas) != 1:
                raise ValueError("Se necesita un único CSV de {} en {}".format(familia, base / anio))
            perfil = perfiles[anio + "_" + familia] = {}
            grupos = defaultdict(Counter)
            agregados = defaultdict(Counter)
            total = Counter()
            for clave, r in leer(rutas[0], familia, perfil):
                if familia == "servicio":
                    if clave in panel:
                        raise ValueError("Puesto-día duplicado en socorrismo")
                    af = int(r["Afluencia"])
                    if af not in range(0, 101, 10):
                        raise ValueError("Revisar escala de afluencia")
                    panel[clave] = dict(afluencia=af, mar=r["Estado Mar"], tiempo=r["Tiempo"],
                                        bandera=r["Color Band. Inicial"], cambios=int(bool(r["Hora Cambio 1"])))
                    c = Counter(servicio=1)
                else:
                    describir_persona(r, grupos)
                    c = clasificar(r, familia)
                agregados[clave].update(c)
                total.update(c)
            if not agregados:
                raise ValueError("CSV sin registros en " + rutas[0].name)
            for clave, c in agregados.items():
                if clave in panel:
                    panel[clave].update(c)
                else:
                    sueltos[clave].update(c)
            fechas = [k[2] for k in agregados]
            perfil.update(total=total, inicio=min(fechas).isoformat(), fin=max(fechas).isoformat(),
                          municipios=len({k[0] for k in agregados}),
                          puestos=len({k[:2] for k in agregados}),
                          enlazados=sum(c[familia] for k, c in agregados.items() if k in panel),
                          distribuciones={g: {v: n for v, n in valores.items() if n >= 10}
                                          for g, valores in grupos.items()})
    return panel, sueltos, perfiles


def explorar(panel, sueltos):
    tablas = defaultdict(lambda: defaultdict(Counter))
    for (m, p, d), fila in panel.items():
        conteos = Counter({k: fila.get(k, 0) for k in RIESGOS + ("curas", "servicio", "cambios")})
        banda = "0-20" if fila["afluencia"] <= 20 else "30-60" if fila["afluencia"] <= 60 else "70-100"
        for campo, valor in [("puesto", m + " / " + p), ("mes", d.strftime("%m")),
                             ("afluencia", banda)] + [(k, fila[k]) for k in ("mar", "tiempo", "bandera")]:
            tablas[campo][str(d.year) + " / " + (valor or "sin dato")].update(conteos)
    for tabla in tablas.values():
        for c in tabla.values():
            for tipo in ("curas", "rescates"):
                c[tipo + "_por_100_dias"] = round(100 * c[tipo] / c["servicio"], 2)
    for (m, p, d), fila in chain(panel.items(), sueltos.items()):
        for grupo, valor in [("totales_mes", d.strftime("%Y-%m")),
                             ("totales_municipio", str(d.year) + " / " + m)]:
            tablas[grupo][valor].update({k: fila.get(k, 0) for k in RIESGOS + ("curas",)})
    return tablas
