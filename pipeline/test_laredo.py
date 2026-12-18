import unittest

from laredo.caso import TORRES, historico, evaluar


class CasoLaredo(unittest.TestCase):
    def test_sin_fuga_y_sin_imputar_moviles(self):
        def dia(fecha):
            return [dict(fecha=fecha, municipio="Laredo", puesto=t, afluencia=30)
                    for t in sorted(TORRES)]

        observado = dia("2026-07-24")
        observado[0]["rescates"] = 20
        panel = dia("2026-07-01") + dia("2026-07-02")[:5] + observado
        otros = [dict(fecha="2026-07-01", municipio="Laredo", puesto="Móvil", rescates=1)]
        h = historico(panel, otros)
        self.assertEqual(h["dias_completos"], 1)
        self.assertEqual(h["dias_rescate_torres"], 0)
        self.assertEqual(h["dias_con_moviles"], 1)

    def test_prioridad_requiere_tres_senales(self):
        h = dict(mediana_afluencia=25, dias_positivos_por_torre={"Torre 5": 3})
        m = dict(temperature_2m=[24], cloud_cover=[30], wind_speed_10m=[20])
        self.assertEqual(evaluar(h, m, [0.2])["revisar_antes"], [])
        self.assertEqual(evaluar(h, m, [0.6])["revisar_antes"], ["Torre 5"])
