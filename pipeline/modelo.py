"""Referencia estacional congelada antes del año objetivo."""
from collections import Counter, defaultdict
from math import ceil

RIESGOS = ("trauma", "medusa", "pez", "patologias", "rescates")

OBJETIVOS = RIESGOS + ("curas",)
PESOS = dict(trauma=20, medusa=20, pez=10, patologias=15, rescates=35)


def entrenar(panel, anio):
    puestos = defaultdict(Counter)
    segmentos = defaultdict(Counter)
    municipio = defaultdict(Counter)
    globales = Counter()
    for (m, p, d), fila in panel.items():
        if d.year >= anio:
            continue
        valores = {k: fila.get(k, 0) for k in OBJETIVOS}
        valores["n"] = 1
        for grupo in (puestos[m, p], segmentos[m, p, d.month, d.weekday() >= 5],
                      municipio[m], globales):
            grupo.update(valores)
    if not globales["n"]:
        raise ValueError("No hay temporadas anteriores")
    tasas = {k: globales[k] / globales["n"] for k in RIESGOS}
    resultado = {}
    for (m, p), hist in sorted(puestos.items()):
        ciudad = municipio[m]
        base = {k: (hist[k] + 10 * ciudad[k] / ciudad["n"]) / (hist["n"] + 10)
                for k in OBJETIVOS}
        puesto = resultado.setdefault(m, {})[p] = dict(dias=hist["n"], base=base, perfiles={})
        if hist["n"] < 20 or not hist["curas"] + hist["rescates"]:
            continue
        for mes in range(6, 10):
            for finde in (0, 1):
                grupo = segmentos[m, p, mes, finde]
                if not grupo["n"]:
                    continue
                y = {k: (grupo[k] + 15 * base[k]) / (grupo["n"] + 15) for k in OBJETIVOS}
                indices = {k: round(100 * y[k] / (y[k] + tasas[k]), 2)
                           for k in RIESGOS if tasas[k]}
                if len(indices) != len(RIESGOS):
                    continue
                puntos = round(sum(PESOS[k] * indices[k] for k in RIESGOS) / 100, 1)
                puesto["perfiles"][str(mes * 10 + finde)] = dict(
                    n=grupo["n"], indice=puntos, tasas=y, indices=indices)
    return dict(municipios=resultado, referencia=tasas)


def validar(panel, modelo, anio):
    errores = defaultdict(list)
    simples = Counter()
    picos = []
    total = 0
    observados = Counter()
    previstos = Counter()
    for (m, p, d), fila in panel.items():
        if d.year != anio:
            continue
        total += 1
        puesto = modelo["municipios"].get(m, {}).get(p, {})
        perfil = puesto.get("perfiles", {}).get(str(d.month * 10 + int(d.weekday() >= 5)))
        if not perfil:
            continue
        for k in OBJETIVOS:
            real = fila.get(k, 0)
            pred = perfil["tasas"][k]
            errores[k].append(abs(real - pred))
            simples[k] += abs(real - puesto["base"][k])
            observados[k] += real
            previstos[k] += pred
        exceso = fila.get("curas", 0) - perfil["tasas"]["curas"]
        if exceso >= 5:
            picos.append(dict(municipio=m, puesto=p, fecha=d.isoformat(),
                              curas=fila["curas"], exceso=round(exceso, 2),
                              medusa=fila.get("medusa", 0)))
    metricas = {}
    for k, valores in errores.items():
        n = len(valores)
        metricas[k] = dict(mae=round(sum(valores) / n, 5), mae_base=round(simples[k] / n, 5),
                           p90_error=round(sorted(valores)[ceil(.9 * n) - 1], 3),
                           media_real=round(observados[k] / n, 5),
                           media_estimada=round(previstos[k] / n, 5))
    return dict(total=total, evaluados=len(errores["curas"]), metricas=metricas,
                picos=sorted(picos, key=lambda x: -x["exceso"])[:20])
