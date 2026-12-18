# La Salvé · Laredo

## Datos actuales para integración

[laredo_actual.json](laredo_actual.json) es una captura pública. Actualizar con `py pipeline/laredo/actualizar.py` desde la raíz en un equipo con hora local Europe/Madrid. Requiere internet. No se refresca por sí sola. Comprobar captura_utc, la vigencia de cada serie y errores antes de presentar valores. Un campo nulo es desconocido.

| Clave | Uso |
|---|---|
| meteo | Open-Meteo. current contiene estimación de modelo con hora UTC e intervalo en segundos. hourly incluye temperatura, viento y probabilidad de precipitación. daily aporta amanecer y ocaso UTC. Las unidades acompañan cada grupo. |
| aemet | AEMET, playa 3903502. Predicción por día y franja en el orden del XML, máximas y agua en °C, UV máximo. elaborado conserva la hora original sin zona explícita. |
| oleaje, nivel | Puertos del Estado, valores_utc por hora en metros, puntos de modelo provisionales. VHM0 es altura significativa. SSH es nivel relativo del modelo, no una tabla de mareas ni profundidad navegable. No usar para maniobras. |
| agenda | Eventos del mes en curso aún vigentes o próximos publicados por el Ayuntamiento, con hora local. Tratar textos como texto plano. |

Conservar la atribución a [AEMET](https://www.aemet.es/es/eltiempo/prediccion/playas/la-salve-3903502), [Open-Meteo](https://open-meteo.com/en/docs), [Puertos del Estado](https://portuscopia.puertos.es/) y [Ayuntamiento de Laredo](https://www.laredo.es/09/agenda.php). Diciembre queda fuera de las campañas históricas. No hay conteo de personas, bandera ni disponibilidad confirmados en directo.

## Viernes 24 de julio de 2026

**Caso de trabajo para integración.** Riesgo único de rescate acuático. Corte propuesto el 23 de julio a las 19:30 CEST. Turno de 11:30 a 19:30. El [bando municipal de 2026](https://www.laredo.es/09/archivos/bando-temporada-de-bano-playas-de-laredo-202617800.pdf) sitúa el servicio de ese verano únicamente en La Salvé.

### Parte preventivo · Ensayo retrospectivo

**Rescate acuático. Revisar primero la cobertura asociada a Torre 5.** A las 11:30, coordinación confirma qué sector cubre, tripulación, operatividad de ambas embarcaciones y cobertura restante si una presta apoyo. A las 15:30, antes del máximo de viento previsto a las 18:00, pedir al responsable de ese sector que contraste condiciones de baño, concentración de bañistas y disponibilidad de apoyo. Si la torre es solo un punto de registro, revisar el conjunto de la playa. La hora propuesta y la regla están pendientes de acuerdo profesional. No se ordena movilización ni cambio de bandera.

| Señal | Información para el turno del 24 de julio, horas CEST |
|---|---|
| Atmósfera | Entre las 12 y las 19 h, 23,9–25 °C, nubes 27–52 %, viento a 10 m de 23,6 a 30,7 km/h. [ECMWF IFS 0,25° vía Open-Meteo](https://open-meteo.com/en/docs/single-runs-api), ciclo 23 julio 00 UTC, celda 43,5 N y 3,5 O. La hora de inicialización no acredita la hora exacta de publicación. |
| Oleaje | Altura significativa prevista 0,28–0,38 m. [Puertos del Estado S20a](https://opendap.puertos.es/thredds/catalog/wave_coast_s20a/2026/07/catalog.html), 43,430553 N y 3,430554 O, ciclo 22 julio 12 UTC, archivo modificado 23 julio 01:00 UTC. |
| Nivel del mar | [Modelo costero de Bilbao](https://opendap.puertos.es/thredds/catalog/circulation_coastal_bil/2026/07/catalog.html), 43,430622 N y 3,432704 O, ciclo 23 julio 00 UTC, archivo modificado 06:32 UTC. Predice descenso relativo de 1,21 m de 14 a 19 h. Verificar localmente, sin inferir horas de marea ni corrientes. |
| Afluencia | Alta según la regla exploratoria, confianza limitada. Viernes sin incremento por [festivo autonómico](https://www.boe.es/buscar/doc.php?id=BOE-A-2025-21667) ni [local](https://castropuntoradio.es/wordpress/wp-content/uploads/2025/12/CALENDARIO-LABORAL-CANTABRIA-Y-MUNICIPIOS-2026.pdf). En 39 días de julio de lunes a viernes con ocho torres la mediana de las medianas es 25 en la escala original. No son personas ni porcentajes. Temperatura y nubosidad elevan la categoría. No se aumenta por la feria, cuya difusión previa al corte no se ha verificado. |

**Regla de prueba**. Un punto por viento máximo ≥25 km/h o altura significativa ≥0,50 m, otro por afluencia alta y otro por al menos dos días anteriores con rescates registrados en esa torre. Afluencia alta si la referencia es ≥40, o ≥20 con temperatura mediana ≥22 °C y nubosidad mediana ≤50 %. Torre 5 suma 3 de 3 por viento, afluencia e historial. Las demás suman 2. Son umbrales de ensayo escogidos con el caso conocido. No son límites de seguridad. Incluso sin el componente atmosférico, el historial ordenaría primero la misma torre.

**Referencia**. Antes del 23 de julio hay 141 jornadas con las ocho torres, 4 con rescates de torre (2,84 %) y 137 con cero registrados por torres. Una jornada más tiene parte de embarcación sin torre asignable. Torre 5 registra rescates en tres jornadas y Torre 8 en una. Se excluyen tres días con cobertura parcial y cualquier día sin constancia. Se asume continuidad de numeración desde [la campaña 2025](https://www.laredo.es/09/noticia_ampliada.php?id_Noticia=4435). Con tan pocos positivos no puede validarse la regla frente a la referencia. La fecha se eligió conociendo el desenlace.

### Contraste posterior al servicio

Los ocho puestos Torre 1 a Torre 8 tienen parte diario. Dos partes de salvamento se registraron en Torre 5 y una cura en Torre 1. No es posible vincular la cura a los rescates ni afirmar que hubiera dos sucesos independientes. El puesto de registro no identifica por sí solo el lugar del incidente. Siete torres anotaron mar llana y una marejada. No usar estos resultados para elegir la torre la víspera.

Los dos registros son de bañistas con objeto flotante en la franja 18–19 h. Ambos consignan intervención desde tierra y material DFR, sin intervención desde mar en esos partes. La mediana registrada de afluencia fue 40. La reconstrucción de oleaje S20a fue 0,37–0,47 m. El nivel reconstruido por el modelo desciende por la tarde, mientras las muestras de [Santander](https://opendap.puertos.es/thredds/catalog/tidegauge_san2/2026/07/catalog.html) y [Bilbao](https://opendap.puertos.es/thredds/catalog/tidegauge_bil3/2026/07/catalog.html) suben entre 14 y 19 h. Fuentes regionales NivMarHF/SOPRANO y Puertos del Estado. No se comparan cotas absolutas entre estaciones. Se excluye el nivel del cálculo. Sin cámara ni sensores locales acreditados.

### Reproducción y aceptación

Ejecutar `py pipeline/ejecutar.py` y después `py pipeline/laredo/caso.py` con conexión. Se generan en pipeline/salida los archivos privados parte_laredo.json con la propuesta y contraste_laredo.json con los datos posteriores. Los valores horarios están en UTC y las salidas incluyen las URLs exactas. No se requiere interfaz. Falta que el técnico valide los puntos, el sector y el criterio de anticipación y que coordinación compruebe medios y cobertura.

El inventario comunicado consta de 8 torres, 2 embarcaciones y 1 ambulancia. Confirmar al abrir la cobertura por sector, la tripulación y la disponibilidad efectiva de apoyo. No asignar recursos automáticamente. Pendiente de validar con el técnico el punto marítimo y el criterio de prioridad.

El [XML de AEMET](https://www.aemet.es/xml/playas/play_v2_3903502.xml) consultado el 18 de diciembre cubre del 18 al 20 de diciembre. Se excluye de la reconstrucción de julio. La [agenda municipal](https://www.laredo.es/09/agenda.php?ano=2026&mes=7&pagina=3) recoge la feria de cerveza artesana en Alameda Miramar desde las 18 h. No acredita afluencia a la playa.
