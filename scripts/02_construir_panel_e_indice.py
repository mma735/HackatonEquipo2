"""Construye el panel municipio+puesto+día y el índice retrospectivo base.
Salidas (solo agregados, sin datos personales) en outputs/:
  panel_puesto_dia.csv · catalogo_puestos.csv · informe_enlace.csv · informe_enlace.md
Uso:  python scripts/02_construir_panel_e_indice.py
"""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from riesgo import config as C  # noqa: E402
from riesgo.indice import PESOS, REF_MIN, indice_retrospectivo  # noqa: E402
from riesgo.panel import catalogo_puestos, construir_panel  # noqa: E402


def md_tabla(df):
    cab = "| " + " | ".join(df.columns) + " |\n|" + "---|" * len(df.columns)
    filas = ["| " + " | ".join(str(v) for v in r) + " |" for r in df.itertuples(index=False)]
    return "\n".join([cab] + filas)


def main():
    panel, enlace, notas = construir_panel()
    panel = indice_retrospectivo(panel)
    cat = catalogo_puestos(panel)

    panel.to_csv(C.OUT_DIR / "panel_puesto_dia.csv", index=False, encoding="utf-8")
    cat.to_csv(C.OUT_DIR / "catalogo_puestos.csv", index=False, encoding="utf-8")
    enlace.to_csv(C.OUT_DIR / "informe_enlace.csv", index=False, encoding="utf-8")
    (C.OUT_DIR / "informe_enlace.md").write_text(
        "# Enlace de partes de atención con el contexto de socorrismo\n\n"
        "`exacto` = municipio + puesto + fecha quitando solo espacios en los extremos (comparable con README §4.4: "
        "curas 54,0 % en 2025 y 65,2 % en 2026; rescates 83,2 % y 83,4 %).\n\n"
        + md_tabla(enlace) + f"\n\nNotas: {notas}\n", encoding="utf-8")

    print(f"Panel: {len(panel)} filas · con contexto: {int(panel.tiene_contexto.sum())} · puestos: {len(cat)}")
    print(f"Tipos de puesto: {cat.tipo_puesto.value_counts().to_dict()}")
    print(f"Índice (pesos supuestos {PESOS}, REF_MIN={REF_MIN}) escrito en panel_puesto_dia.csv")
    print(md_tabla(enlace))
    print(f"Notas: {notas}")


if __name__ == "__main__":
    main()
