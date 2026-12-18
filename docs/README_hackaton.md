# Hackatón CTC × Cruz Roja Cantabria

## Guía de consulta para los equipos · 18 de diciembre de 2026

**El reto:** construir una aplicación que calcule y muestre un **índice de riesgo por municipio, puesto y día**, para ayudar a Cruz Roja a planificar el servicio de socorrismo y distribuir mejor sus recursos.

La unidad de trabajo es el **puesto**, no la playa: los datos identifican municipios y puestos, pero no incluyen una columna de playa ni una correspondencia validada entre playas y puestos. Una playa puede ser una agrupación de visualización si se justifica esa correspondencia; no debe sustituir a la unidad mínima del análisis.

**La planificación de recursos está limitada por municipio.** Las licitaciones se establecen a nivel municipal y fijan una dotación de recursos. **Las dotaciones reales y las condiciones concretas de cada licitación no se facilitan a los equipos en este hackatón; Cruz Roja sí dispone de esa información para gestionar el servicio.** El índice debe ayudar a priorizar puestos **dentro del mismo municipio**, sin tratar los recursos de distintos municipios como una bolsa común. No se exige calcular movimientos reales de personal o material. Si un equipo incluye una simulación de redistribución, debe identificar las cantidades y restricciones utilizadas como supuestos demostrativos, pendientes de validación por Cruz Roja.

> **Requisitos de esta edición:** la aplicación debe poder ejecutarse en el ordenador del equipo y demostrarse allí. La presentación final se entrega exclusivamente en **HTML o PDF**. **No se utilizará PPTX para crear ni entregar la presentación del equipo.** No basta con entregar únicamente una maqueta o capturas: debe poder demostrarse el funcionamiento de la aplicación.

## 1. Qué vamos a construir y para quién

Un hackatón es una jornada de trabajo intensivo para pasar de un problema real a una solución demostrable. Participan cuatro equipos multidisciplinares; no se espera un producto terminado para uso operativo, sino una propuesta útil, razonada y ejecutable.

El usuario de referencia es quien coordina el servicio de socorrismo. La aplicación debería ayudarle a responder:

- ¿Qué puestos requieren más atención en una fecha determinada y por qué?
- ¿Cómo cambia la prioridad entre los puestos de un mismo municipio?
- ¿Qué puestos convendría priorizar para que Cruz Roja valore una redistribución con sus datos de dotación y restricciones, no disponibles para los equipos?
- ¿Qué datos faltan o qué incertidumbre debe conocer antes de decidir?

El punto de partida son los partes históricos de socorrismo, curas y rescates de 2025 y 2026. Se pueden explorar fuentes adicionales de meteorología y estado del mar, documentando su procedencia y sus limitaciones. No se exige una tecnología concreta ni un modelo de aprendizaje automático: un índice sencillo y explicable es una solución válida si responde al reto y se demuestra su funcionamiento.

**Importante:** distinguir entre describir el riesgo de un día ya observado y anticipar el de un día futuro. Un indicador retrospectivo no es una predicción. Si la aplicación pretende anticiparse, debe usar únicamente información disponible en el momento de tomar la decisión.

## 2. Cómo usar esta carpeta

El material inicial de cada equipo consta únicamente de este [README](README.md) y la carpeta [data](data/). Esta guía contiene el contexto, los requisitos de la solución, los entregables y la información necesaria para empezar; no requiere consultar documentos adicionales.

| Ubicación | Contenido y uso |
|---|---|
| [README.md](README.md) | Guía de consulta del hackatón: reto, datos, análisis exploratorio, entregas y evaluación. |
| [data/2025](data/2025/) | Tres exportaciones de la temporada 2025: socorrismo, curas y rescates. |
| [data/2026](data/2026/) | Tres exportaciones de la temporada 2026. Los esquemas no son idénticos a los de 2025. |

Leed primero el reto y los entregables; después, el inventario y las advertencias de calidad. Conservad los CSV originales sin modificar y guardad las transformaciones y resultados en otra ubicación.

## 3. Qué datos hay: inventario y unidad de registro

Las cifras siguientes se han calculado sobre los seis CSV incluidos en esta carpeta. Se cuentan **registros lógicos del CSV**, no líneas físicas: hay campos entrecomillados con saltos de línea internos. Las fechas son los mínimos y máximos observados en `Fecha`, no una garantía de cobertura completa del servicio.

| Año | Familia y archivo | Registros | Columnas | Fechas observadas | Municipios | Puestos¹ |
|---|---|---:|---:|---|---:|---:|
| 2025 | [Socorrismo](data/2025/Partes_de_Trabajo_de_Socorrismo_20251028_132837.csv) | 7.057 | 61 | 31/05–28/09/2025 | 14 | 70 |
| 2025 | [Curas](data/2025/Partes_de_Cura_20251028_132834.csv) | 2.613 | 26 | 31/05–28/09/2025 | 14 | 85 |
| 2025 | [Salvamento y rescate](data/2025/Partes_de_Salvamento_y_Rescate_20251028_132831.csv) | 161 | 19 | 31/05–20/09/2025 | 12 | 49 |
| 2026 | [Socorrismo](data/2026/DATOS_Partes_de_Trabajo_de_Socorrismo_2026.csv) | 6.478 | 20 | 06/06–27/09/2026 | 14 | 69 |
| 2026 | [Curas](data/2026/DATOS_Partes_de_Cura_2026.csv) | 4.455 | 43 | 06/06–27/09/2026 | 14 | 81 |
| 2026 | [Salvamento y rescate](data/2026/DATOS_Partes_de_Salvamento_y_Rescate_2026.csv) | 187 | 32 | 13/06–20/09/2026 | 13 | 50 |

¹ Combinaciones distintas de `Municipio` + `Puesto`, tras quitar espacios en los extremos. No son un censo de playas ni necesariamente puestos fijos de vigilancia: en los partes de atención aparecen también ambulancias y embarcaciones.

### A. Partes de trabajo de socorrismo: contexto del servicio

Cada fila aporta el contexto de un puesto en una fecha. En los dos archivos suministrados no se repite la combinación `Municipio` + `Puesto` + `Fecha`; es la base más directa para construir el panel puesto-día.

| Campos | Qué contienen / cómo usarlos |
|---|---|
| `Id` | Identificador del parte, no del puesto ni de una persona. |
| `Municipio`, `Puesto`, `Fecha` | Clave de contexto territorial y temporal. Usar los tres campos juntos. |
| `Estado Mar` | Categorías observadas: Llana, Rizada, Marejadilla y Marejada. |
| `Afluencia` | Valores 0, 10, 20…100. **La escala y su significado no están documentados**: no asumir que sean personas ni porcentajes de ocupación. |
| `Hora Band. Inicial`, `Color Band. Inicial` | Hora y bandera inicial: Verde, Amarilla o Roja. No describe necesariamente toda la jornada. |
| `Hora Cambio 1/2/3`, `Color Cambio 1/2/3`, `Motivo Cambio 1/2/3` | Hasta tres cambios de bandera. Los huecos no implican por sí mismos un fallo: puede no haber habido cambio. |
| `Tiempo` | Categorías como Soleado, Nublado, Nublado/Sol y Nublado/Lluvia. |
| `Temp. Agua`, `Temp. Ambiente` | Temperaturas registradas; confirmar unidad y condiciones de medición antes de fijar umbrales operativos. |

**Diferencia entre años:** 2025 añade controles de material e instalaciones (vestuario, silbato, rescate, botiquín, silla, comunicaciones, prismáticos, material sanitario, banderas, torre y DESA), sus observaciones, incidencias, usuario y fecha de creación. Esas columnas **no existen** en la exportación de socorrismo de 2026; no se pueden comparar como si un campo ausente equivaliera a “todo correcto”.

### B. Partes de cura: atención sanitaria registrada

Cada fila es un parte de atención. No representa necesariamente a una persona distinta a lo largo de la temporada, ni puede sumarse sin más a los rescates para obtener “personas atendidas únicas”.

| Campos | Qué contienen / precaución |
|---|---|
| `Id parte de Cura` | Identificador del parte, sin una clave compartida explícita con rescates. |
| `Municipio`, `Puesto`, `Fecha`, `Hora` | Localización administrativa, puesto que registra la atención y momento del parte. |
| `Sexo`, `Edad`, `Provincia`, `Nacionalidad` | Datos de la persona atendida. Hay vacíos y etiquetas no normalizadas; no inferir por ellos el perfil de todos los usuarios de la playa. |
| `Traumatismos`, `Picaduras/Alergias`, `Quemaduras`, `Varios` y familias de patologías | Columnas con categorías o textos, no indicadores numéricos ya preparados. Un parte puede tener más de una columna informada. Se conserva la errata original `Patologías Cadiovasculares`. |
| `Latitud`, `Longitud` | Coordenadas exportadas con problemas de formato y plausibilidad; ver sección de calidad. |
| `Transferido a la víctima a una ambulancia`, `Hora transferencia a ambulancia`, `Ambulancia: tipo de cierre` | Información de transferencia y cierre, no necesariamente tiempo de respuesta ni diagnóstico de gravedad. |

**En 2026** aparecen además síntomas, pulso, respiración, tensión arterial, saturación, glucosa, material utilizado, alergias, distancia al puesto, ambulancia, observaciones, firma, imágenes, observaciones de ambulancia y metadatos de creación. El encabezado de saturación figura como `SAT O? (Saturación de oxígeno, en %)`. La glucosa admite unidades alternativas según el encabezado: no mezclar cifras sin confirmar su unidad. Los textos deben revisarse antes de atribuirles un significado clínico automático.

### C. Partes de salvamento y rescate: intervenciones registradas

Cada fila recoge un parte con datos de una víctima e intervención. No hay un identificador de incidente común que permita asegurar si varias filas pertenecen al mismo suceso.

| Campos | Qué contienen / precaución |
|---|---|
| `Nº Registro` y campos territoriales, temporales y demográficos | Identificador del parte y contexto, con precauciones equivalentes a las de curas. |
| `Tipo de víctima` | Bañista con/sin objeto flotante, surfista, otras actividades u otros. |
| `Estado de la víctima` | Activa, Distrés, Pasiva; en 2026 también aparece Traumática. |
| `Problemas de la víctima` | Categorías Leves y Graves. No confundir con el estado de la víctima. |
| `Latitud`, `Longitud`, `Distancia del puesto en m.` | Localización y distancia declarada; requieren validación. |
| Transferencia, ambulancia, hora de transferencia y tipo de cierre | Seguimiento posterior de la intervención. |

**En 2026** se añaden indicadores Sí/No de recursos humanos desde tierra y mar, y de materiales de rescate (DFR —lata/tubo—, tablón, alcance e improvisados), además de observaciones, firma, imágenes y metadatos. Los indicadores describen uso registrado: **no son cantidades de personal ni un inventario de recursos disponibles por municipio**.

## 4. Pequeño análisis exploratorio: qué sugieren los datos

Este resumen es descriptivo. Se han eliminado espacios en los extremos para contar categorías; no se han reparado coordenadas ni imputado datos. Los porcentajes se redondean a una cifra decimal. Los recuentos de categorías clínicas miden campos informados, no diagnósticos validados.

### 4.1. El volumen de curas y el de rescates cuentan cosas diferentes

| Indicador | 2025 | 2026 |
|---|---:|---:|
| Partes de cura | 2.613 | 4.455 |
| Curas con `Traumatismos` informado | 1.348 (51,6 %) | 1.665 (37,4 %) |
| Curas con `Picaduras/Alergias` informado | 1.050 (40,2 %) | 2.570 (57,7 %) |
| Curas con transferencia a ambulancia = Sí | 196 (7,5 %) | 183 (4,1 %) |
| Partes de rescate | 161 | 187 |
| Rescates con problemas = Graves | 11 (6,8 %) | 7 (3,7 %) |
| Rescates de bañistas sin objeto flotante | 122 (75,8 %) | 121 (64,7 %) |

**Lectura útil:** en 2026 aumenta mucho el volumen registrado de curas y cambia el peso de sus categorías, mientras los rescates graves son escasos. Un índice basado solo en el total de curas podría medir carga asistencial más que riesgo de rescate. Es razonable distinguir ambas dimensiones y explicar cómo se combinan. Las categorías clínicas pueden solaparse y sus porcentajes no tienen por qué sumar 100 %.

**Lo que no se puede concluir:** que el riesgo real haya crecido en la misma proporción que los partes. Cambian los periodos, los puestos cubiertos y los campos disponibles; también podría cambiar la forma de registrar. No hay una medida validada de exposición de bañistas para calcular tasas individuales de riesgo.

### 4.2. Hay estacionalidad y concentración territorial

- Julio y agosto concentran **2.075 curas en 2025 (79,4 %)** y **3.845 en 2026 (86,3 %)**. Esto justifica explorar fecha, mes y día de la semana, pero no atribuir causalidad al calendario ni ignorar la cobertura del servicio.
- Santander registra el mayor número de curas en ambos años: **673** y **1.074**. En rescates, el mayor volumen corresponde a Ribamontán al Mar en 2025 (**42**) y a San Vicente de la Barquera en 2026 (**39**).
- Un municipio con más registros puede tener más puestos, más días de servicio o más afluencia. Los totales no bastan para declarar qué puesto es más peligroso ni justifican trasladar recursos entre municipios.

**Aplicación al reto:** mostrar tanto la carga observada como la cobertura de datos por puesto. Comparar prioridades entre puestos del mismo municipio, de modo que Cruz Roja pueda valorar ajustes con la información de recursos y condiciones del servicio que no se incluye en el hackatón.

### 4.3. La bandera y el contexto del mar aportan información, con límites

| Bandera inicial en los partes de socorrismo | 2025 | 2026 |
|---|---:|---:|
| Verde | 4.952 (70,2 %) | 4.851 (74,9 %) |
| Amarilla | 1.350 (19,1 %) | 1.242 (19,2 %) |
| Roja | 755 (10,7 %) | 384 (5,9 %) |
| Sin dato | 0 | 1 |

Las medianas registradas de temperatura del agua son 20 en ambos años; las de ambiente, 22 y 23. El máximo de ambiente es 45 en ambos archivos: conviene revisarlo antes de utilizarlo en reglas o modelos.

**Lectura útil:** hay contexto para explorar asociaciones entre mar, tiempo, afluencia e intervenciones. Pero la bandera es también una decisión preventiva: puede reducir la exposición al baño. Pocos rescates con bandera roja no demostrarían que el rojo es “seguro”. La bandera inicial tampoco puede aplicarse automáticamente a una atención posterior si hubo cambios durante el día.

### 4.4. El cruce entre fuentes no es completo

Cruce exacto de cada parte de atención con socorrismo mediante `Municipio` + `Puesto` + `Fecha`, quitando únicamente espacios en los extremos:

| Partes con contexto de socorrismo encontrado | 2025 | 2026 |
|---|---:|---:|
| Curas | 1.410 / 2.613 (54,0 %) | 2.903 / 4.455 (65,2 %) |
| Rescates | 134 / 161 (83,2 %) | 156 / 187 (83,4 %) |

**Implicación:** una unión interna descartaría una parte relevante de las atenciones. Hay registros de unidades móviles y posibles diferencias de denominación o cobertura. No asignar una ambulancia a un puesto fijo por intuición. Mantener los no enlazados, informar del porcentaje de enlace y documentar cualquier tabla de equivalencias.

## 5. Preparación y calidad: qué revisar antes de calcular el índice

### Lectura de los archivos

- Separador **punto y coma (`;`)**. Los caracteres se leen correctamente con **Windows-1252 (`cp1252`)**; no asumir UTF-8 en origen.
- Fechas en formato **día/mes/año**. Las horas pueden no tener dos dígitos en la hora; deben interpretarse como horas, no ordenarse como texto.
- El CSV de socorrismo de 2025 tiene una línea vacía antes de la cabecera.
- Hay campos entrecomillados con saltos de línea y, en rescates de 2026, contenido SVG de firmas. Utilizar un lector CSV, no dividir el archivo manualmente por líneas o por `;`.
- Para cargar en Excel, importar desde texto/CSV y elegir el separador y la codificación. Revisar la detección automática de fechas, identificadores y coordenadas.
- No se han encontrado identificadores de parte duplicados **dentro de cada archivo**. Esto no los convierte en claves compartidas entre familias ni identifica personas únicas.

### Faltantes y categorías

| Campo / familia | Vacíos en 2025 | Vacíos en 2026 |
|---|---:|---:|
| Provincia / curas | 752 (28,8 %) | 1.560 (35,0 %) |
| Nacionalidad / curas | 1.257 (48,1 %) | 2.185 (49,0 %) |
| Provincia / rescates | 43 (26,7 %) | 56 (29,9 %) |
| Nacionalidad / rescates | 51 (31,7 %) | 64 (34,2 %) |
| Síntomas / curas | Columna no disponible | 2.376 (53,3 %) |

Un vacío puede significar desconocido, no cumplimentado o no aplicable. No convertir todos los vacíos en cero, “No” o ausencia de patología. Tampoco confundir una columna inexistente en un año con una columna existente pero vacía.

Normalizad espacios y categorías conservando el valor original. `Provincia` contiene denominaciones de distinto nivel territorial; no tratarla como un catálogo oficial limpio. Hay edades cero: podrían corresponder a menores de un año o a una convención de registro, y necesitan validación.

### Coordenadas: no están listas para un mapa

En rescates de 2025 y en curas y rescates de 2026, **todas las latitudes y longitudes** fallan una lectura numérica decimal directa con validación de rango. Aparecen múltiples puntos y escalas inconsistentes. En curas de 2025 los valores sí se convierten a números dentro de los rangos mundiales, pero hay longitudes no plausibles para Cantabria: pasar una validación de rango no garantiza una posición correcta.

No basta con eliminar puntos o dividir por una constante sin comprobar el resultado. Si se necesita un mapa, validar coordenadas y correspondencias con una fuente contrastada; si no es posible, utilizar una tabla por municipio y puesto. Los puntos inválidos deben quedar marcados, no recolocados silenciosamente.

### Relación entre tablas

1. Definir el catálogo de puestos de vigilancia tomando socorrismo como base y separar unidades móviles u otros tipos de puesto.
2. Normalizar municipio y puesto; cualquier equivalencia adicional debe estar justificada.
3. Agregar curas y rescates **por separado** a municipio–puesto–fecha antes de unirlos al contexto. Unir primero las filas de ambas familias puede multiplicar los registros y falsear los totales.
4. Conservar el año y la procedencia. No relacionar tablas por `Id` o `Nº Registro` como si fueran claves comunes.
5. Distinguir “cero intervenciones registradas en un puesto-día con contexto” de “no hay datos del puesto-día”. La ausencia de partes no demuestra por sí sola ausencia de servicio ni de incidentes.

## 6. Orientación para diseñar una solución útil

No existe una fórmula oficial de riesgo en esta carpeta. Cada equipo debe proponer y justificar la suya.

- **Definir qué se mide:** carga asistencial, probabilidad de rescate, severidad u otra dimensión. Si se combinan varias, explicar pesos y escala.
- **Explicar el resultado:** junto al índice, mostrar sus factores principales, fecha, puesto, municipio y calidad/cobertura de datos. “Sin datos suficientes” no debe aparecer como “riesgo bajo”.
- **Definir el momento de decisión:** si se planifica antes de abrir el servicio, las curas, rescates o cambios de bandera de ese mismo día todavía no se conocen. Usarlos para predecir ese día sería una fuga de información.
- **Respetar el ámbito municipal:** la priorización para planificar recursos debe hacerse entre puestos del mismo municipio. Un ranking global puede servir para consulta, pero no implica que los recursos puedan compartirse entre municipios.
- **No inventar capacidad disponible:** los equipos no disponen de las dotaciones contractuales, turnos, coberturas mínimas ni tiempos de desplazamiento reales. La solución puede limitarse a señalar prioridades. Si se simula una redistribución, usar cantidades y restricciones explícitamente ficticias, mantener constante el total supuesto de cada municipio y no presentar el resultado como un plan operativo validado.
- **Validar sin mezclar el futuro:** si se entrena un modelo, separar entrenamiento y evaluación temporalmente; por ejemplo, desarrollar con 2025 y evaluar con 2026, armonizando antes las columnas y la cobertura. Comparar con una regla sencilla y explicar la escasez de casos graves.
- **Documentar fuentes externas:** proveedor, fecha de consulta, variable, unidad, resolución temporal y correspondencia territorial. Distinguir predicción meteorológica de observación histórica y datos descargados de datos simulados.
- **Mantener supervisión humana:** la herramienta apoya a la coordinación; no sustituye los procedimientos del servicio ni decide automáticamente cierres o reducciones de cobertura.

Estas orientaciones no añaden criterios de puntuación: ayudan a que la propuesta sea coherente y defendible.

## 7. Entregables y ejecución en el ordenador

### A. Aplicación ejecutable y demostrable

La entrega debe incluir una **aplicación que se pueda ejecutar en el ordenador del equipo**, no únicamente capturas, un diseño o una explicación. Puede ser una aplicación de escritorio o una aplicación web local abierta en el navegador; **no se exige un archivo `.exe` ni un lenguaje concreto**.

La demostración debe permitir seleccionar una fecha y un municipio, consultar sus puestos, ver el índice y comprender cómo se ha calculado. Es suficiente mostrar prioridades: no se exige una redistribución cuantificada, ya que las dotaciones reales no están disponibles en el hackatón. Si se añade esa funcionalidad, será una simulación dentro del municipio, con cantidades y restricciones de ejemplo claramente identificadas.

Incluid junto a la aplicación:

- Código y archivos necesarios; dependencias y versiones, si las hay.
- Instrucciones breves y exactas de instalación y arranque: comando o archivo de inicio, ubicación de los datos y forma de abrir la aplicación.
- Explicación del índice, transformaciones, supuestos, limitaciones y modo de demostración.
- Identificación de conexiones externas, claves o servicios necesarios. No incluir contraseñas ni claves en el código o en la presentación.

**Verificación antes de entregar:** cerrar y volver a arrancar la aplicación en el ordenador de la demo, siguiendo solo esas instrucciones. Evitad rutas absolutas propias del equipo. Si hay APIs o servicios de internet, es recomendable disponer de una muestra local o modo de demostración claramente identificado para poder presentar si falla la conexión.

### B. Presentación: solo HTML o PDF

Entregar la versión final en **HTML o PDF exclusivamente**. No crear ni entregar una presentación PPTX.

- **HTML:** incluir todos los recursos necesarios; comprobar la apertura en el navegador del ordenador de exposición. Evitar dependencias remotas para elementos esenciales.
- **PDF:** comprobar legibilidad y orden de páginas; las interacciones se muestran en la aplicación, no se presuponen dentro del PDF.
- Estructura orientativa: problema, usuario, solución, demostración, valor para Cruz Roja, implantación y coste aproximado, y cierre. La presentación debe explicar la propuesta de forma autónoma y diferenciar resultados observados de beneficios esperados.
- Identificar qué funciona, qué está simulado y qué quedaría para un piloto. Presentar los ahorros o mejoras esperadas como hipótesis si todavía no se han medido.

### C. Lienzo de la idea

Preparar en papel o cartulina con seis bloques: **problema concreto, usuario, solución, valor para Cruz Roja, requisitos de implantación y dudas que resolver**.

## 8. Cómo se evaluará

Cada miembro del jurado puntúa individualmente seis criterios de **1 a 5**, todos con el mismo peso: máximo **30 puntos por miembro y equipo**.

| Criterio | Qué debe quedar claro en la entrega |
|---|---|
| C1. Innovación | Qué diferencia la propuesta de lo existente. |
| C2. Adecuación al reto | Cómo responde al servicio real y a sus restricciones, incluida la planificación por puesto dentro de cada municipio. |
| C3. Valor para Cruz Roja | Qué beneficio aporta, a quién y cómo podría medirse. |
| C4. Solución tecnológica | Coherencia técnica y demostración funcional de la parte principal. |
| C5. Implantación | Medios, esfuerzo, coste aproximado y viabilidad de un piloto. |
| C6. Presentación | Claridad, orden, apoyo visual y capacidad para comunicar la utilidad de la propuesta. |

Gana la mayor suma de puntuaciones. En caso de empate: mayor suma en C2, después en C1 y, por último, votación de los miembros de Cruz Roja.

## 9. Uso responsable de los datos

Los archivos contienen información sanitaria y **no deben considerarse anonimizados**: se han observado datos identificativos en texto libre y firmas SVG en rescates de 2026.

- Utilizar solo los campos necesarios para el reto. Para el índice suele bastar una vista agregada por municipio, puesto y día.
- No mostrar nombres, documentos de identidad, firmas, imágenes ni textos identificativos en la aplicación, capturas o presentación. Revisar también los grupos muy pequeños que puedan facilitar una identificación.
- No publicar los CSV ni subirlos íntegros a repositorios públicos o herramientas de IA. Para trabajar con IA, preferir código, esquema, agregados o ejemplos sintéticos sin datos personales; seguir las indicaciones de la organización sobre los servicios autorizados.
- Tratar observaciones y contenido SVG como datos, no como HTML o código que deba ejecutarse en el navegador.
- No modificar ni sobrescribir los originales. Explicar qué se ha limpiado, excluido o simulado para que el resultado sea trazable.

## 10. Lista de comprobación final

- [ ] Hemos concretado el problema, el usuario y el valor que aporta la solución.
- [ ] El índice tiene como unidad **municipio + puesto + día**, con fórmula, escala y factores explicables.
- [ ] Diferenciamos puestos de vigilancia y unidades móviles, y medimos qué registros conseguimos enlazar.
- [ ] La priorización para planificar recursos se hace **dentro de cada municipio**; no planteamos traslados entre municipios.
- [ ] No presentamos como conocidas las dotaciones reales, que no se facilitan en el hackatón. Si simulamos movimientos, las cantidades, coberturas y desplazamientos supuestos están identificados como ejemplos sin validar.
- [ ] No confundimos falta de datos con riesgo bajo ni análisis retrospectivo con predicción.
- [ ] La aplicación arranca y funciona en el ordenador de demostración siguiendo las instrucciones entregadas.
- [ ] Hemos preparado la presentación en **HTML o PDF, sin PPTX**, y comprobado que se abre correctamente y explica la propuesta con claridad.
- [ ] No mostramos datos personales ni dependemos de credenciales que no estén disponibles en la demo.
- [ ] La entrega incluye dependencias, fuentes externas, limitaciones y próximos pasos para un piloto.

---

**Nota sobre el contenido:** esta guía recoge las indicaciones de la organización y un análisis descriptivo de los seis CSV incluidos en [data](data/), revisados el 17 de diciembre de 2026. Cada equipo debe justificar su fórmula de riesgo. Las dotaciones contractuales reales no se facilitan en el hackatón; las correspondencias de puestos con playas tampoco vienen definidas en los datos. No deben darse por conocidas ni sustituirse por supuestos sin identificarlos.
