# AGENTS.md — Hackatón CTC × Cruz Roja Cantabria (18/12/2026)

## Objetivo
App **local** que calcula y muestra un **índice de riesgo por municipio + puesto + día** para que Cruz Roja
planifique el socorrismo. Usuario: quien coordina el servicio (la "central"). Después, un asistente (chatbot)
para la central y, más adelante, uno público.
La fuente de verdad del reto es `docs/README_hackaton.md`: léelo entero antes de decidir nada.
Hoy es el día del hackatón: **prioriza tener siempre una demo ejecutable** sobre la sofisticación.

## Reglas innegociables
### Datos personales (README §9)
- Los CSV reales contienen datos sanitarios **no anonimizados** (texto libre, firmas SVG).
- **Nunca** abras, imprimas ni pegues filas de los CSV reales: nada de `head`, `cat`, `type`, `df.head()`,
  `df.sample()`, `display(df)` sobre datos reales. Inspecciona solo con `scripts/01_inspeccionar_esquemas.py`
  (cabeceras, recuentos, categorías) y trabaja con los agregados de `outputs/`.
- Solo se cargan las columnas de la lista blanca de `src/riesgo/load.py` (`COLUMNAS`). No cargar sexo, edad,
  provincia, nacionalidad, observaciones, firmas, imágenes ni coordenadas. Ampliar la lista exige anotarlo
  y justificarlo en `docs/DECISIONES.md`.
- Desarrolla y prueba con **datos sintéticos**: `python scripts/generar_datos_sinteticos.py` y `HACKATON_DATA_DIR=data_sintetico`.
- No subas CSV a ningún servicio ni repositorio. Sin claves en el código (usa variables de entorno / `.env`, ignorado por git).
- La app, las capturas y la presentación no muestran nombres, documentos, firmas ni textos libres; cuidado con grupos muy pequeños.
- No modifiques ni muevas los CSV originales. Todo lo derivado va a `outputs/`.

### Metodología (README §5–§6)
- Unidad de análisis: **municipio + puesto + fecha**. La playa no es la unidad (no hay correspondencia validada puesto↔playa).
- Priorización **dentro de cada municipio**; nunca "bolsa común" de recursos entre municipios. Las dotaciones reales no existen
  para nosotros: si simulas redistribución, usa cantidades ficticias, etiquetadas como supuestos y totales constantes por municipio.
- Agrega curas y rescates **por separado** a municipio-puesto-fecha antes de unirlos al contexto. Conserva los no enlazados e informa del % de enlace.
- **Sin datos ≠ riesgo bajo.** Distingue "cero partes con servicio" (hay contexto) de "no hay datos".
- **Retrospectivo ≠ previsión.** Una previsión solo usa información disponible *al decidir* (antes de abrir el servicio):
  nada del mismo día (curas, rescates, bandera, estado del mar observado, afluencia registrada).
- Validación temporal: desarrollar con 2025 y evaluar con 2026 (tras armonizar columnas), comparando con una regla simple.
  Hay muy pocos rescates graves (11 y 7): sé honesto con la incertidumbre.
- Las columnas cambian entre 2025 y 2026: una columna ausente no significa "todo correcto".
- Coordenadas inutilizables (formato roto): no mapas; tabla por municipio y puesto.
- Fuentes externas: registra cada una en `docs/FUENTES_EXTERNAS.md` (proveedor, fecha de consulta, variable, unidad, resolución,
  correspondencia territorial, observación/previsión/calendario, ¿disponible al decidir?). Guarda una **copia local** para la demo sin conexión.
- Supervisión humana: la herramienta apoya; no decide cierres ni reducciones de cobertura.

## Estructura
```
src/riesgo/  config.py load.py panel.py indice.py calendario.py sintetico.py
scripts/     01_inspeccionar_esquemas.py  02_construir_panel_e_indice.py  generar_datos_sinteticos.py
app/app.py   (Streamlit)        tests/   (pytest, solo sintéticos)        outputs/  (agregados; ignorado por git)
docs/        README_hackaton.md  FUENTES_EXTERNAS.md  DECISIONES.md
```
Comandos (Windows): `setup.bat` (una vez) · `run.bat inspeccionar` · `run.bat construir` · `run.bat app` · `run.bat test`.
Python 3, pandas (2.x o 3.x), Streamlit. Código y comentarios en español; sin rutas absolutas del equipo.

## Plan por fases (cada fase deja la app ejecutable)
0. **Hecho en este starter:** carga robusta, panel puesto-día, índice *retrospectivo* con pesos supuestos, app, tests sintéticos.
1. **Validar con los datos reales** (sin mostrar filas): `run.bat inspeccionar` → leer `outputs/esquemas.md`; `run.bat construir`.
   Comprobar contra el README: registros (§3: 7.057 / 2.613 / 161 / 6.478 / 4.455 / 187) y enlace exacto (§4.4: curas 54,0 % y 65,2 %;
   rescates 83,2 % y 83,4 %). Si no coinciden, investigar antes de seguir. Revisar qué columnas de 2026 no cubre la lista blanca.
2. **Catálogo de puestos** (vigilancia vs. móviles) revisado a mano con el informe de enlace; documentar equivalencias en `docs/DECISIONES.md`.
3. **Índice de previsión** (decisión antes de abrir el servicio): features conocidas de antemano (histórico del puesto hasta el día anterior,
   calendario, día de la semana/mes, mareas, previsión meteorológica) × sensibilidad del puesto. Entrenar 2025 → evaluar 2026; comparar con una regla simple;
   mostrar factores principales e incertidumbre. Las variables comunes a todo el municipio cambian el nivel del día, **no el orden entre puestos**:
   para ordenar puestos hacen falta variables propias del puesto (histórico, exposición, marea…).
4. **Fuentes externas** (por orden): previsión AEMET por playa / Open-Meteo marino (comprobar licencia: gratis solo no comercial), mareas,
   calendario (ya hay festivos autonómicos; faltan fiestas locales), eventos, ocupación. Cada una con registro y caché local.
5. **App**: selección de fecha y municipio, puestos, índice, cómo se calcula, calidad/cobertura y límites. Modo demo sin conexión.
6. **Asistente (chatbot) para la central**: el LLM NO lee CSV ni calcula el índice; llama a funciones sobre las tablas agregadas
   (`indice(municipio, fecha)`, `factores(puesto, fecha)`, `cobertura(...)`, `comparar(...)`) y cita fecha, puesto, factores, cobertura y si es previsión o retrospectivo.
   Proveedor y clave por variable de entorno; usar solo el servicio autorizado por la organización; respuesta de plantilla si no hay conexión.
   No inventa dotaciones ni propone traslados entre municipios. La versión pública (más adelante) es otro producto: información preventiva, sin priorización interna ni datos de partes.
7. **Entrega**: presentación solo **HTML o PDF (nunca PPTX)**; instrucciones exactas de arranque; probar arrancando desde cero siguiendo solo ellas.

## Definición de "hecho" para cada cambio
`run.bat test` en verde · la app arranca · sin datos personales en pantalla ni en `outputs/` · decisiones y supuestos anotados en `docs/DECISIONES.md`.
