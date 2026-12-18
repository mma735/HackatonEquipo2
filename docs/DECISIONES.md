# Decisiones y supuestos (rellenar a medida que se decide)

| Fecha/hora | Decisión o supuesto | Motivo | Estado (supuesto / validado) |
|---|---|---|---|
| 18/12 | Unidad = municipio + puesto + día; escala del índice por municipio | README §1, §6 | validado con el reto |
| 18/12 | Pesos del índice retrospectivo: curas 1, traslados 3, rescates 5, graves 10; referencia = P95 municipal (mín. 5) | Andamio inicial | **supuesto**, a justificar |
| 18/12 | Lista blanca de columnas en `load.py` | Minimizar datos personales (README §9) | validado |
| 18/12 | Tipo de puesto: "vigilancia" si aparece en socorrismo; "móvil" por nombre (ambulancia, embarcación...) | README §5.1 | heurística, revisar |
| 18/12 | Vista interactiva esquemática ordenada por prioridad relativa; sin geografía ni relación puesto-playa | Coordenadas no utilizables y correspondencia no validada; evitar representar zonas reales de riesgo | visualización ilustrativa |

### 18/12/2026 — Arranque local
Se usa Python 3.12 para el usuario actual. Se corrige el mensaje con paréntesis que impedía ejecutar setup.bat y se agrupan los comandos de cada opción de run.bat para evitar que goto termine el script antes de ejecutar pytest. Las pruebas generan datos sintéticos en directorios temporales.

### Integración parcial de equipo2/pipeline-riesgo (12bc5c2)
Se conserva el modelo estacional y se sustituye el lector por el panel de lista blanca. Sin afluencia como objetivo. Solo se entrenan días con contexto de 2025 y se evalúa 2026 contra la media suavizada de puesto. Se conservan los no enlazados en el panel. Las categorías de medusa y pez araña usan coincidencias normalizadas, pendientes de validar. Patologías incluye intoxicaciones solo para previsión. Los pesos 35/20/20/15/10, el mínimo de 20 días de historial y el aviso con menos de 10 días comparables son supuestos. El JSON local solo incluye índices estacionales, días y métricas agregadas. La demo retrospectiva de React sigue separada. No se ha validado con datos reales.

### 18/12/2026 · AEMET y demostración local de Laredo
El inspector lista municipios de socorrismo sin incluir rutas del equipo. Las seis cifras del inventario y los cuatro enlaces exactos coinciden con la guía. Ajo se corresponde con la capital de Bareyo (AEMET 39011). Se conserva la etiqueta del servicio. No se asignan playas a puestos. Se guardan XML originales y perfiles separados en outputs. La predicción de diciembre no entra en el verano de 2027.

La vista de Laredo usa el panel agregado real y el modelo estacional existente. Para 2026 solo entrena con 2025 y para 2027 con 2025–2026. La referencia de tasas es regional y la prioridad solo se compara entre las ocho torres del municipio. Dos embarcaciones y una ambulancia son el escenario indicado por el equipo, no una disponibilidad contractual deducida de los partes. El catálogo de partes identifica una embarcación y una ambulancia en Laredo. La simulación conserva las tres unidades y no produce órdenes. El enlace mostrado es normalizado en las dos temporadas. La evaluación compara frecuencia de partes, no calidad de la clasificación ni resultados de una reasignación. No se publican perfiles ni HTML en GitHub.

Para regenerar localmente tras setup.bat, ejecutar run.bat construir con HACKATON_DATA_DIR=data, instalar dependencias en Interfaz con pnpm install --frozen-lockfile y ejecutar pnpm build. Desde la raíz, .venv\Scripts\python scripts/04_laredo.py --html genera outputs/Laredo.html y outputs/laredo.json. Abrir el HTML en el navegador. El archivo incluye recursos locales y solo perfiles agregados.
Se añade run.bat laredo para abrir la copia sin conexión y run.bat preparar-laredo para regenerarla localmente a partir de data. La rama feature/ctc-risk-app solo publica código, dependencias y configuración.
