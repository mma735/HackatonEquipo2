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

## Contraste posterior al servicio

Los ocho puestos Torre 1 a Torre 8 tienen parte diario. Dos partes de salvamento se registraron en Torre 5 y una cura en Torre 1. No es posible vincular la cura a los rescates ni afirmar que hubiera dos sucesos independientes. El puesto de registro no identifica por sí solo el lugar del incidente. Siete torres anotaron mar llana y una marejada. No usar estos resultados para elegir la torre la víspera.

## Decisión de coordinación

El inventario comunicado consta de 8 torres, 2 embarcaciones y 1 ambulancia. Confirmar al abrir la cobertura por sector, la tripulación y la disponibilidad efectiva de apoyo. No asignar recursos automáticamente. Pendiente de validar con el técnico el punto marítimo y el criterio de prioridad.

El [XML de AEMET](https://www.aemet.es/xml/playas/play_v2_3903502.xml) consultado el 18 de diciembre cubre del 18 al 20 de diciembre. Se excluye de la reconstrucción de julio. La [agenda municipal](https://www.laredo.es/09/agenda.php?ano=2026&mes=7&pagina=3) recoge la feria de cerveza artesana en Alameda Miramar desde las 18 h. No acredita afluencia a la playa.
