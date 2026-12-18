"""Pruebas unitarias sin exportaciones del equipo y regresión local opcional."""
import csv
import json
import tempfile
import unittest
from datetime import date
from pathlib import Path

from datos import cargar, clasificar, leer, RIESGOS, TRASLADO
from modelo import entrenar, validar, PESOS

BASE = Path(__file__).resolve().parents[2] / "data"


class Pruebas(unittest.TestCase):
    def test_csv_multilinea_y_duplicado(self):
        with tempfile.TemporaryDirectory() as ruta:
            carpeta = Path(ruta) / "2025"
            carpeta.mkdir()
            archivo = carpeta / "servicio.csv"
            with archivo.open("w", encoding="cp1252", newline="") as f:
                w = csv.writer(f, delimiter=";")
                w.writerow([])
                w.writerow(["Id", "Municipio", "Puesto", "Fecha", "Estado Mar", "Afluencia",
                            "Tiempo", "Color Band. Inicial", "Hora Cambio 1", "Otro"])
                for _ in range(2):
                    w.writerow(["1", " A ", " Peña ", "1/6/2025", "Llana", "0", "", "", "", "a;\nb"])
            filas = leer(archivo, "servicio", {})
            clave, fila = next(filas)
            self.assertEqual(clave, ("A", "Peña", date(2025, 6, 1)))
            self.assertEqual(fila["Otro"], "a;\nb")
            with self.assertRaises(ValueError):
                next(filas)

    def test_solapamiento(self):
        c = clasificar({TRASLADO: "Sí", "Traumatismos": "HERIDAS",
                        "Picaduras/Alergias": "CONTACTO MEDUSA", "Quemaduras": "",
                        "Patologías Digestivas": "X", "Intoxicaciones": "X"}, "curas")
        self.assertEqual((c["curas"], c["trauma"], c["medusa"], c["patologias"]), (1, 1, 1, 1))
        self.assertEqual(c["patologias_traslado"], 1)

    def test_corte_y_cobertura(self):
        panel = {("A", "P", date(2025, 7, i)): dict.fromkeys(RIESGOS, 1) for i in range(1, 25)}
        panel["A", "Q", date(2025, 7, 1)] = dict.fromkeys(RIESGOS, 1)
        original = entrenar(panel, 2026)
        panel["A", "P", date(2026, 7, 1)] = {"curas": 100, "afluencia": 100}
        panel["B", "P", date(2026, 7, 2)] = {}
        modelo = entrenar(panel, 2026)
        self.assertEqual(original, modelo)
        self.assertEqual(sum(PESOS.values()), 100)
        self.assertFalse(modelo["municipios"]["A"]["Q"]["perfiles"])
        self.assertEqual(validar(panel, modelo, 2026)["evaluados"], 1)
        self.assertEqual(modelo["municipios"]["A"]["P"]["perfiles"]["70"]["indice"], 50)

    @unittest.skipUnless((BASE / "2025").exists(), "Regresión opcional con los seis CSV locales")
    def test_exportaciones_locales(self):
        panel, otros, perfiles = cargar(BASE)
        self.assertEqual(len(panel), 13535)
        for k, total, enlaces in [("curas", 7068, 4313), ("rescates", 348, 290)]:
            self.assertEqual(sum(x.get(k, 0) for x in panel.values()), enlaces)
            self.assertEqual(sum(x[k] for x in otros.values()), total - enlaces)
        modelo = entrenar(panel, 2026)
        self.assertEqual(validar(panel, modelo, 2026)["evaluados"], 6470)
        for campo in ("Firma", "Observaciones", "Edad", "Latitud", "Provincia", "<svg"):
            self.assertNotIn(campo, json.dumps(modelo))


if __name__ == "__main__":
    unittest.main()
