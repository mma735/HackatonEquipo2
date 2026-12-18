# Qué podemos anticipar con dos temporadas

**Recomendación**. Empezar por una lista municipal explicable de puestos a revisar y un circuito de avisos. El principal fallo observado es el cambio de volumen de medusas entre años. Un calendario por sí solo sirve de referencia, pero no detecta una llegada súbita de medusas. La prioridad del piloto es medir ese cambio antes de intentar optimizar dotaciones.

## Evidencia reproducible

Los resultados proceden de los seis CSV locales. [Ejecución y diccionario de salidas](README.md). En analisis.json, fuentes contiene inventario, distribuciones y vacíos. tablas distingue totales de atención y tasas por puesto-día con servicio. prueba contiene la validación y los episodios. El [diccionario de origen](../README.md) describe las columnas de cada parte.

| Familia | 2025 · registros / campos / puestos | 2026 · registros / campos / puestos | Cobertura y enlace |
|---|---:|---:|---|
| Servicio | 7.057 / 61 / 70 | 6.478 / 20 / 69 | 14 municipios. 31 mayo–28 septiembre y 6 junio–27 septiembre. Una fila por puesto-día observado. |
| Curas | 2.613 / 26 / 85 | 4.455 / 43 / 81 | Mismos intervalos y 14 municipios. Enlazan 54,0 % y 65,2 %. |
| Rescates | 161 / 19 / 49 | 187 / 32 / 50 | 12 y 13 municipios. 31 mayo–20 septiembre y 13 junio–20 septiembre. Enlazan 83,2 % y 83,4 %. |

Hay **13.535 puesto-días** y 1.087 claves adicionales con atenciones sin contexto. El cambio de cobertura o de práctica de registro puede alterar las tasas. Faltan 2.312 provincias y 3.442 nacionalidades en curas. No se utilizan coordenadas por problemas de formato y plausibilidad. Una columna ausente en un año se distingue de una vacía. La falta de un cambio de bandera puede ser normal.

- **Cuándo**. Julio y agosto reúnen 2.075 y 3.845 curas. El máximo horario de curas pasa de las 18 h (431) a las 13 h (761). Entran en 11:30–19:30 un total de 6.902 curas y 337 rescates, usando intervalos cerrados al inicio y abiertos al final. Ampliar a 10–20 h incorpora 138 registros de cura más. No mide la demanda desatendida fuera de turno.
- **Dónde**. En Santander durante 2026, La Concha suma 154 curas enlazadas en 100 días y 1ª Sardinero 101 en 98. Bikinis II tiene 98 días y ninguna cura enlazada. Revisar dónde registra la atención cada equipo antes de interpretar diferencias. No hay correspondencia fiable con playas.
- **Entorno**. En 2026, de la banda de afluencia 0–20 a 70–100 se pasa de 22,19 a 91,99 curas y de 1,77 a 4,16 rescates por 100 puesto-días. Con mar llana se registran 1,33 rescates por 100 días frente a 6,20 con marejadilla. Asociaciones descriptivas con exposición desconocida. Las banderas son también medidas preventivas y pueden cambiar. No inferir causalidad ni aplicar la bandera inicial a toda la jornada.
- **Demografía**. En curas hay 2.974 partes de 1–17 años, 3.059 de 18–64, 687 de 65 o más y 348 edades cero o sin validar. Los códigos H y M aparecen 3.871 y 3.197 veces. Se registran 3.199 nacionalidades españolas. En rescates hay 97 registros de 1–17 años y 243 bañistas sin objeto flotante. Son partes, con posibles repeticiones. No usar perfiles individuales para asignar cobertura.
- **Procedencia**. Tras ignorar mayúsculas y usar equivalencias provisionales Santander→Cantabria y Bilbao/Vizcaya→Bizkaia, las curas suman 1.333 de Cantabria, 1.043 de Madrid, 377 de Bizkaia y 707 entre Valladolid, Burgos y Palencia. En rescates destacan Cantabria (60) y Madrid (58). Priorizar calendarios de Cantabria, Madrid, Castilla y León y País Vasco. Contrastar con movilidad agregada porque la muestra de atendidos no representa a los visitantes.

## Cinco dimensiones prioritarias

Riesgo es una posibilidad futura. Un incidente materializado puede generar varios partes y no existe una clave común de suceso. Curas y rescates son actuaciones. Una transferencia o un medio utilizado describe movilización. Ninguno acredita la dotación disponible.

| Indicador y peso de prueba | Partes 2025 → 2026, incluidos los no enlazados | Razón y límite |
|---|---:|---|
| Rescates · 35 % | 161 → 187 | Potencial gravedad, 18 partes graves entre ambos años. Mantener visibilidad propia. Escasos para predecir gravedad por puesto. |
| Traumatismos · 20 % | 1.348 → 1.665 | Gran volumen y 163 transferencias en estos partes. Útil para prever carga de curas y material. |
| Contacto con medusa · 20 % | 417 → 1.817 | Concentración episódica, 76 transferencias. Priorizar detección intradía y revisión humana. |
| Patologías e intoxicaciones · 15 % | 129 → 147 | Al menos un campo informado, 80 transferencias. Grupo heterogéneo, con escaso enlace. Revisar con personal sanitario. |
| Pez araña · 10 % | 507 → 509 | Volumen anual estable, pocas transferencias y prevención específica. Evaluar por separado de medusas. |

Una transferencia no equivale a gravedad clínica. Las etiquetas pueden coexistir. Quemaduras suma 51 partes y los demás tipos de picadura o alergia son heterogéneos. Se conservan para seguimiento. Los pesos expresan prioridades propuestas, sin calibración profesional. Contrastar cambios de orden al variar pesos y pedir a coordinación que valore los primeros puestos a ciegas.

## Validación temporal y anomalías

Se entrena con 2025 y se prueba sobre los **6.470 de 6.478** puesto-días de 2026 con perfil. Las ocho abstenciones quedan fuera de ambas métricas. Error absoluto medio en partes/día, salvo afluencia en puntos de la escala. B es la referencia suavizada sin segmentación. P90 es el percentil empírico del error absoluto en 2026, no un intervalo predictivo para 2027.

| Objetivo | MAE B | MAE estacional | Media prevista | Media real | P90 error |
|---|---:|---:|---:|---:|---:|
| Afluencia | 18,612 | 18,450 | 26,651 | 32,090 | 39,416 |
| Curas | 0,5474 | 0,5384 | 0,2122 | 0,4487 | 1,126 |
| Traumatismos | 0,2398 | 0,2366 | 0,1068 | 0,1733 | 0,806 |
| Medusas | 0,2239 | 0,2221 | 0,0411 | 0,1930 | 0,228 |
| Pez araña | 0,1045 | 0,1048 | 0,0544 | 0,0584 | 0,178 |
| Patologías | 0,0143 | 0,0143 | 0,0047 | 0,0097 | 0,012 |
| Rescates | 0,0424 | 0,0426 | 0,0199 | 0,0241 | 0,064 |

La leve mejora en curas coexiste con una subestimación importante del total. En sucesos raros el MAE puede favorecer predicciones cercanas a cero. No hay ventaja demostrada para rescates ni pez araña. El índice ponderado queda pendiente de evaluar con resultados de priorización municipal. El análisis de 2026 ha informado el diseño, por lo que la siguiente campaña debe quedar como prueba prospectiva.

**Detección retrospectiva**. El informe ordena excesos de al menos cinco curas respecto a la media prevista por puesto, umbral exploratorio. Mataleñas el 18 de julio de 2026 registra 29 curas, 28 por medusas. Berria - Centro el 20 de julio registra 25, con 16 por medusas. Son señales observadas después del servicio. **Anticipación**. Estimar la probabilidad de superar un cuantil histórico condicionado por puesto y fecha con pronósticos emitidos antes del corte. Evaluar alarmas falsas por turno, cobertura de episodios y antelación. Durante la jornada comparar acumulados contra el perfil horario hasta ese minuto, con corrección por retrasos de registro.

## Arquitectura y fases

| Módulo | Entrada → salida | Estado |
|---|---|---|
| Integración local | Seis exportaciones → controles, contexto, no enlazados y agregados | MVP ejecutable |
| Referencia temporal | Panel previo + calendario → afluencia, carga y cinco tasas en paralelo → prioridad explicada | MVP ejecutable |
| Coordinación | Perfiles → semana, selección diaria, detalle y borrador por puesto | MVP local, acuse simulado y QR vacío |
| Fuentes fechadas | Pronósticos, agenda y partes en curso → señales versionadas por puesto y hora | Piloto con acceso y catálogo |
| Servicio de avisos | Señal → validación, entrega, acuse y resultado | Piloto con usuarios y canal autorizado |
| Asignación | Cuantiles de demanda + dotación real → alternativas factibles por municipio | Posterior, sujeto a contratos |

En el piloto usar tareas Python de ingestión y una base relacional con catálogo de puestos, intervalos de servicio, emisiones, vigencias y versiones. Una API autenticada sirve agregados por municipio y recibe acuses. Roles separados para coordinación y socorrismo. Aislar el canal público con moderación y límites de frecuencia. Separar tablas identificativas, restringir accesos y acordar conservación con Cruz Roja.

**Modelo siguiente**. Confirmar la escala de afluencia antes de probar regresión ordinal. Solo encadenarla a la demanda si la afluencia **pronosticada fuera de muestra** mejora la validación. Comparar Poisson con efectos de puesto y binomial negativa si hay sobredispersión. Para rescates agrupar parcialmente puestos, evaluar probabilidad de al menos uno con Brier, calibración y precisión entre los primeros puestos municipales. Usar exposición como offset únicamente si se valida. Contrastar árboles de boosting con regularización cuando existan pronósticos archivados. Dos veranos separados limitan series largas y redes profundas. Validar por semanas sucesivas y campaña completa, sin partición aleatoria. Medir desviancia, sesgo, cobertura de intervalos y estabilidad por municipio. Obtener bandas con cuantiles predictivos y remuestreo por semanas. Registrar fecha de disponibilidad, no solo fecha del suceso.

## Fuentes adicionales y dependencias

Referencias consultadas el 18 de diciembre de 2026. Ninguna API alimenta el MVP. Registrar proveedor, licencia, emisión, recepción, intervalo de validez, unidad, resolución, zona horaria Europe/Madrid y correspondencia estación–puesto. Conservar versiones de pronósticos. Marcar las fuentes caducadas y no sustituir previsiones históricas por observaciones posteriores.

- [AEMET OpenData](https://opendata.aemet.es/dist/) ofrece predicción por playa y avisos CAP. Requiere clave. Evaluar viento, temperatura, UV y avisos por zona según disponibilidad. Revisar archivo de emisiones y resolución antes de entrenar.
- [Puertos del Estado](https://www.puertos.es/servicios/oceanografia) y [PORTUS](https://portus.puertos.es/) son candidatos para oleaje, nivel, mareas y corrientes. Validar cobertura costera, acceso automatizado, referencia vertical y representatividad local. Un punto de mar abierto no caracteriza por sí solo las corrientes de baño.
- [BOE, fiestas laborales de 2026](https://www.boe.es/buscar/doc.php?id=BOE-A-2025-21667), boletines locales y calendarios escolares autonómicos por curso. Añadir puentes y vacaciones conocidos a la fecha. La agenda municipal y federaciones deportivas aportarían localización, horario, asistencia estimada y cancelaciones. Empezar con carga manual validada.
- Pedir movilidad turística agregada por zona y día. Evaluar latencia, cobertura y sesgos antes de usarla como señal semanal. Evitar seguimiento individual.
- **Redes**. Probar [búsqueda de publicaciones de Bluesky](https://docs.bsky.app/docs/api/app-bsky-feed-search-posts) si el proveedor permite el uso previsto. Confirmar autenticación, cuotas, licencias y alcance histórico en cada red. Alta prioridad para detectar eventos, extraer topónimos contra el catálogo y clasificar deporte, ocio o peligro. Media-alta para desviaciones de menciones frente al mismo día y hora. Deduplicar republicaciones, descartar ubicaciones ambiguas y conservar conteos. Validar contra agenda, medir precisión y ganancia sobre el modelo sin redes. No usar sentimiento ni menciones aisladas para generar instrucciones.
- **Internas**. Solicitar partes horarios con hora efectiva y de carga, mediciones, cambios de bandera y motivo, inventario y ocupación real. En 2026 hay 117 rescates con personal desde tierra y 41 desde mar. Son indicadores de uso que pueden coexistir. Mantener alergias, patologías e información demográfica solo en agregados justificados. Excluir firmas e imágenes.

## Flujo coordinador–socorrista y optimización

**Semana**. Revisar eventos confirmados, previsión y puestos con poca historia. Solicitar refuerzo extraordinario si procede. **Víspera**. Comparar puestos activos del municipio, incertidumbre y recursos disponibles para el turno 11:30–19:30 o ampliado de 10–20 h. **Intradía**. Recalcular ante partes, cambios relevantes de marea, avisos oficiales o incrementos previstos. Umbrales, tiempos de revisión y cualquier propuesta sobre baño o bandera requieren aprobación profesional.

Cada aviso futuro guarda ID, versión, fuente, motivo y evidencia, ámbito, emisor, destinatario, fecha de emisión, vigencia y estado. Flujo propuesto de borrador a validado por coordinación, enviado, recibido, confirmado y cerrado o caducado. Actualizar con nueva versión y pedir nuevo acuse si cambia la instrucción. Escalar al canal alternativo acordado si falta confirmación. Registrar acción y resultado. El QR permitiría comunicar o reconfirmar un peligro por zona y hora. El socorrista comprueba, valida o descarta y fija caducidad. Ningún reporte ciudadano cambia una bandera automáticamente.

**Recursos**. Una vez conocidas las restricciones, resolver por municipio y franja un programa lineal entero con cantidades de socorristas, ambulancias, embarcaciones y lotes de curas. Minimizar demanda ponderada sin cubrir, tiempos de llegada y cambios de ubicación. Respetar inventario, capacidades, habilitaciones, descansos, bases permitidas, cobertura mínima y ocupación durante viaje y servicio. Evitar asignar un medio simultáneamente a dos puestos. Descontar consumibles y modelar reposición. Contrastar escenarios de picos simultáneos con el plan actual. Mostrar inviabilidad y pedir revisión si no existe solución. Sin datos contractuales se ofrecen solo prioridades.

## Hoja de ruta y preguntas de decisión

1. **Antes de pilotar**. Cruz Roja debe validar el catálogo de puestos, móviles y playas, qué mide la afluencia, edades cero, horas de apertura, días sin servicio y criterios de registro. ¿Dónde se imputa una cura atendida por ambulancia? ¿Hay clave de incidente para evitar doble conteo?
2. **Piloto en sombra en un municipio**. Conseguir pronósticos fechados y agenda. Medir si mejoran sesgo, anticipación de picos y cobertura de los puestos críticos frente al plan habitual. ¿Qué errores son más costosos y qué umbrales acepta coordinación?
3. **Comunicación controlada**. Acordar quién valida, plazo de acuse, canal de respaldo y caducidad. Medir tiempos y falsas alarmas. Ensayar después el QR moderado y comprobar carga para el equipo.
4. **Distribución asistida**. Solicitar pliegos, mínimos, dotaciones, tiempos de viaje y reglas de sustitución. Comparar alternativas sin ejecutarlas automáticamente. Decidir la transferencia según utilidad observada, coste de mantenimiento y revisión de privacidad.
