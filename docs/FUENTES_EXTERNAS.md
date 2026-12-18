# Registro de fuentes externas

Rellenar una fila por fuente realmente usada. "Disponible al decidir": ¿se conoce antes de abrir el servicio (calendario, mareas, previsión)
o solo después (observaciones del propio día)? Una previsión no es una observación histórica; si se entrena con datos observados,
documentarlo como limitación.

| Fuente | Variables | Unidad / resolución | Territorio (municipio/puesto) | Tipo | Disponible al decidir | Licencia / atribución | Fecha de consulta | Copia local |
|---|---|---|---|---|---|---|---|---|
| Calendario (`holidays`) | festivos autonómicos CB, AS, PV, CL, MD, NC, GA, RI | día | autonómico (no local) | calendario | sí | open source | | integrado en `calendario.py` |
| AEMET predicción por playa | cielo, viento, oleaje, Tª máx., sensación térmica, Tª agua, UV, avisos, mareas (Cantábrico) | diaria por playa | playa → hay que mapear a municipio | previsión | sí | citar a AEMET | | |
| Open-Meteo (marino + archivo de previsiones desde 2021) | oleaje, periodo, viento... | horaria | coordenada → municipio | previsión / reanálisis | sí (previsión) | CC BY 4.0; gratis solo no comercial | | |
| Eventos de masas (fiestas, conciertos, competiciones, cruceros) | lista manual | día | municipio | calendario | sí | n/a | | |
| Ocupación hotelera/camping/apartamentos (INE y otras) | ocupación | mensual (INE) | provincia/zona | observación | no, con retraso | | | |

No usar: scraping de Google Maps ni de Airbnb (condiciones de uso). Mapeo playa↔puesto: no validado; no asumirlo.

### Captura local de 18/12/2026
Fuente meteorológica © AEMET. [Condiciones de reutilización](https://www.aemet.es/es/nota_legal). La última emisión consta en cada objeto y en el XML. `run.bat aemet` descarga las previsiones públicas sin claves y `run.bat aemet-local` comprueba la última copia completa. Archivos en `outputs/aemet/<captura UTC>/`, última copia en `outputs/aemet/prevision.json`. La fecha de consulta en UTC se conserva por producto. Solo sería utilizable una captura disponible antes de la decisión y válida para la fecha objetivo. No se usa en el modelo histórico ni en la proyección de verano.

| Producto | Variables, unidades y resolución | Ámbito y vigencia |
|---|---|---|
| [AEMET municipal](https://www.aemet.es/xml/municipios/localidad_39035.xml) | Tª mínima y máxima en °C, UV diario, precipitación en %, cielo, viento y racha en km/h por intervalo | 14 capitales municipales, 18–24 diciembre, emisión 18/12 a las 08:53:08 |
| [AEMET playas](https://www.aemet.es/xml/playas/play_v2_3903502.xml) | Cielo, viento y oleaje cualitativos mañana y tarde. Tª máxima y del agua en °C, sensación y UV diarios | 15 playas en 13 municipios, 18–20 diciembre, emisión 18/12 a las 08:51:21. Camargo sin playa en este catálogo |
| [AEMET costa](https://www.aemet.es/xml/maritima/FQXX41MM.xml) | Boletín de viento y mar, aviso regional separado, texto original | Aguas costeras de Cantabria 8063910. Emisión 17/12 a las 20:00, vigencia hasta el 18/12 a las 20:00 |
| [Instituto Hidrográfico de la Marina, Ministerio de Defensa, vía AEMET](https://www.aemet.es/es/eltiempo/prediccion/playas?l=3903502) | Predicción astronómica, pleamar y bajamar en HH:MM tal como se publican, sin convertir huso ni estimar altura | 15 playas, 18–20 diciembre. Horas y enlace por playa en el JSON. No se presupone que una torre corresponda a esa playa |
