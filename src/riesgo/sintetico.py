"""Datos SINTÉTICOS con el mismo formato que los CSV reales (';', cp1252, línea vacía previa,
campos con saltos de línea, esquemas distintos 2025/2026, coordenadas rotas, texto libre y firma SVG).

No contienen ninguna persona real. Sirven para desarrollar, probar y trabajar con herramientas de IA
sin exponer los partes reales:    python scripts/generar_datos_sinteticos.py
y después:                        set HACKATON_DATA_DIR=data_sintetico
"""
from __future__ import annotations

import csv
import random
from datetime import date, timedelta
from pathlib import Path

MUNICIPIOS = {
    "Santander": ["La Maruca", "Sardinero 1", "Sardinero 2", "Los Peligros"],
    "Laredo": ["Torre 2", "Salve 1"],
    "Ribamontán al Mar": ["Loredo 1", "Somo 2"],
    "Ajo": ["Cuberris"],
}
MOVILES = {"Santander": "AMBULANCIA 2 (alfa 39.2)", "Ajo": "EMBARCACIÓN (rescate 14.1)"}
TEMPORADAS = {2025: (date(2025, 5, 31), date(2025, 9, 28)), 2026: (date(2026, 6, 6), date(2026, 9, 27))}

CAB_SOC_BASE = (["Id", "Municipio", "Puesto", "Fecha", "Estado Mar", "Afluencia", "Hora Band. Inicial", "Color Band. Inicial"]
                + [f"{x} Cambio {i}" for i in (1, 2, 3) for x in ("Hora", "Color", "Motivo")]
                + ["Tiempo", "Temp. Agua", "Temp. Ambiente"])
CAB_SOC_2025 = CAB_SOC_BASE + ["Vestuario", "Obs. Vestuario", "Silbato", "Obs. Silbato", "Incidencias", "Usuario", "Fecha Creación"]
CAB_CURA = ["Id parte de Cura", "Municipio", "Puesto", "Fecha", "Hora", "Sexo", "Edad", "Provincia", "Nacionalidad",
            "Traumatismos", "Patologías Psiquiátricas", "Patologías Oftalmológicas/Otorrinolaringológicas", "Varios",
            "Picaduras/Alergias", "Quemaduras", "Patologías Térmicas", "Patologías Cadiovasculares",
            "Patologías Respiratorias", "Intoxicaciones", "Patologías Neurológicas", "Patologías Digestivas",
            "Latitud", "Longitud", "Transferido a la víctima a una ambulancia", "Hora transferencia a ambulancia",
            "Ambulancia: tipo de cierre"]
CAB_CURA_2026 = CAB_CURA + ["Síntomas", "Pulso", "Respiración", "SAT O? (Saturación de oxígeno, en %)", "Observaciones", "Firma"]
CAB_RES = ["Nº Registro", "Municipio", "Puesto", "Fecha", "Hora", "Sexo", "Edad", "Provincia", "Nacionalidad",
           "Tipo de víctima", "Estado de la víctima", "Problemas de la víctima", "Latitud", "Longitud",
           "Distancia del puesto en m.", "Transferido a la víctima a una ambulancia", "Ambulancia",
           "Hora transferencia a ambulancia", "Ambulancia: tipo de cierre"]
CAB_RES_2026 = CAB_RES + ["Observaciones", "Firma"]
SVG = '<svg xmlns="http://www.w3.org/2000/svg"><path d="M0 0L10 10"/></svg>'


def _escribir(path: Path, cab, filas, linea_vacia=False):
    with open(path, "w", encoding="cp1252", errors="replace", newline="") as f:
        if linea_vacia:
            f.write("\r\n")
        w = csv.writer(f, delimiter=";", lineterminator="\r\n")
        w.writerow(cab)
        w.writerows(filas)


def _dias(ini, fin):
    d = ini
    while d <= fin:
        yield d
        d += timedelta(days=1)


def generar(destino, semilla: int = 7) -> Path:
    rnd = random.Random(semilla)
    destino = Path(destino)
    for anio, (ini, fin) in TEMPORADAS.items():
        carpeta = destino / str(anio)
        carpeta.mkdir(parents=True, exist_ok=True)
        soc, cur, res = [], [], []
        for d in _dias(ini, fin):
            pico, finde = d.month in (7, 8), d.weekday() >= 5
            fecha = d.strftime("%d/%m/%Y")
            for mun, puestos in MUNICIPIOS.items():
                for pu in puestos:
                    if rnd.random() < 0.05:
                        continue  # día sin parte de socorrismo
                    afl = int(min(100, max(0, rnd.gauss(40 + 25 * pico + 15 * finde, 20))) // 10 * 10)
                    mar = rnd.choices(["Llana", "Rizada", "Marejadilla", "Marejada"], [5, 4, 2, 1])[0]
                    band = {"Llana": "Verde", "Rizada": "Verde", "Marejadilla": "Amarilla", "Marejada": "Roja"}[mar]
                    cambio = ["13:00", "Roja", "Oleaje"] if rnd.random() < 0.1 else ["", "", ""]
                    fila = [len(soc) + 1, mun, pu, fecha, mar, afl, "11:30", band] + cambio + [""] * 6 + [
                        rnd.choice(["Soleado", "Nublado", "Nublado/Sol", "Nublado/Lluvia"]),
                        rnd.randint(16, 22), rnd.randint(18, 30)]
                    if anio == 2025:
                        fila += ["bien", "", "bien", "", "", f"USU{rnd.randint(1, 99):03d}", fecha]
                    soc.append(fila)
                    pu_txt = pu + (" " if rnd.random() < 0.05 else "")  # espacios finales, como en los datos reales
                    lam = afl / 100 * 1.6 + (mar != "Llana") * 0.3 + 0.05
                    for _ in range(min(8, int(rnd.expovariate(1 / lam)))):
                        tras = rnd.random() < 0.06
                        fila_c = [len(cur) + 1, mun, pu_txt, fecha, f"{rnd.randint(10, 19)}:{rnd.randint(0, 59):02d}",
                                  rnd.choice("MH"), rnd.randint(1, 80), "Cantabria ", "", 
                                  rnd.choice(["", "HERIDA", "CONTUSION"]), "", "", rnd.choice(["", "MAREOS"]),
                                  rnd.choice(["", "CONTACTO MEDUSA", "PICADURA PEZ ARAÑA"]), "", "", "", "", "", "", rnd.choice(["", "EJEMPLO"]),
                                  "4.349.999.358.101.430", "-36.143.834.978.429.300",
                                  "Sí" if tras else "No", "12:10" if tras else "", "Alta" if tras else ""]
                        if anio == 2026:
                            fila_c += ["", "", "", "", "TEXTO LIBRE SINTÉTICO\nsegunda línea", SVG]
                        cur.append(fila_c)
                    if rnd.random() < 0.015 * (1 + 2 * pico) * (1 + (mar != "Llana")):
                        grave = rnd.random() < 0.06
                        fila_r = [len(res) + 1, mun, pu_txt, fecha, "16:20", rnd.choice("MH"), rnd.randint(8, 70),
                                  "Madrid", "Española", rnd.choice(["BAÑISTA SIN OBJETO FLOTANTE", "SURFISTA", "BAÑISTA CON OBJETO FLOTANTE"]),
                                  rnd.choice(["Activa", "Distrés", "Pasiva"]), "Graves" if grave else "Leves",
                                  "43.463.198.020.571.000", "-3.730.491.254.391.380", rnd.randint(50, 500),
                                  "No", "", "", ""]
                        if anio == 2026:
                            fila_r += ["Observación sintética", SVG]
                        res.append(fila_r)
            for mun, mov in MOVILES.items():  # unidades móviles: atenciones sin contexto de socorrismo
                if rnd.random() < 0.3:
                    c = [len(cur) + 1, mun, mov, fecha, "12:00", "H", 50, "Madrid", "Española", "", "", "", "MAREOS", "", "", "", "", "", "", "",
                         "", "43.47814149430130", "-37.885648230985600", "No", "", ""]
                    cur.append(c + (["", "", "", "", "texto", ""] if anio == 2026 else []))
        pre = "DATOS_" if anio == 2026 else ""
        suf = {"soc": "2026" if anio == 2026 else "20251028_132837",
               "cur": "2026" if anio == 2026 else "20251028_132834",
               "res": "2026" if anio == 2026 else "20251028_132831"}
        _escribir(carpeta / f"{pre}Partes_de_Trabajo_de_Socorrismo_{suf['soc']}.csv",
                  CAB_SOC_2025 if anio == 2025 else CAB_SOC_BASE, soc, linea_vacia=(anio == 2025))
        _escribir(carpeta / f"{pre}Partes_de_Cura_{suf['cur']}.csv", CAB_CURA if anio == 2025 else CAB_CURA_2026, cur)
        _escribir(carpeta / f"{pre}Partes_de_Salvamento_y_Rescate_{suf['res']}.csv",
                  CAB_RES if anio == 2025 else CAB_RES_2026, res)
    return destino
