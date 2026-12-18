# Prioridad de vigilancia por municipio, puesto y día

Prototipo local para coordinación. Responde a «¿qué puestos conviene revisar primero para esa fecha y por qué?». El resultado ordena la **demanda registrada esperable** y su composición. No estima el peligro individual de bañarse. La plantilla funciona sin servidor y sin red.

## Arranque en Windows

Desde la raíz de la copia de HackatonEquipo2, con Python 3 (probado localmente en 3.6.6, se recomienda 3.12). Solo biblioteca estándar.

```powershell
py pipeline/ejecutar.py
Start-Process .\pipeline\salida\coordinacion.html
py -m unittest discover -s pipeline -v
```

Por defecto busca los originales en **../data/2025** y **../data/2026**, junto al repositorio, con un CSV por familia y año según la [guía original](../README.md). Si están en otra ubicación usa `py pipeline/ejecutar.py --datos "D:\datos\data"`. En macOS o Linux usa python3 y abre el HTML generado. En GitHub Actions se ejecutan pruebas con ejemplos mínimos sin información real. La prueba adicional de regresión necesita los seis originales en la ruta predeterminada.

**Demo**. Selecciona Santander, 18 de julio de 2027, compara dos puestos y despliega los cinco índices. Cambia la fecha a un lunes y después a 2026 para ver el efecto del corte histórico. Elige el turno, elige el destinatario y simula el acuse. No hay envío ni persistencia. El panel ciudadano está vacío. El HTML se puede reabrir sin ejecutar de nuevo Python.

## Contrato de integración

Cada ejecución reconstruye los siguientes archivos en `pipeline/salida/`. Son locales, contienen agregados potencialmente sensibles y quedan excluidos de Git. No publicar la carpeta ni servirla en una red abierta. Los campos ausentes en **contadores** de partes equivalen a cero registros de ese tipo, únicamente dentro de las claves existentes. Una clave ausente no equivale a cero.

| Archivo | Contenido |
|---|---|
| panel.json | Lista de puesto-días de servicio con contexto, contadores enlazados y uso de recursos declarado. |
| sin_contexto.json | Agregados por la misma clave sin parte de servicio. No se asignan a puestos vecinos. |
| analisis.json | fuentes por año y familia, vacíos de cada columna, distribuciones, tablas de tasas, prueba temporal y mayores excesos. |
| perfiles.json | Pesos y modelos de 2026 y 2027. Es la única entrada de datos de la interfaz. |
| coordinacion.html | Vista autónoma que incorpora los perfiles. |

Para consultar desde otra interfaz, usa `modelos[año].municipios[municipio][puesto].perfiles[mes * 10 + finde]` con claves JSON de texto, mes 1–12 y finde 1 en sábado/domingo, 0 en otro caso. Cada perfil devuelve **n** días similares, **tasas** en partes/día y afluencia en su escala original, **indices** por categoría e **indice** compuesto. Ordenar de mayor a menor dentro del municipio. Si no hay perfil, mostrar «Sin datos suficientes». El catálogo solo contiene puestos con historia previa. Confirmar con coordinación los puestos activos para la fecha.

## Cómo se prepara y calcula

1. **datos.py** lee CP1252, separador punto y coma, cabecera tras líneas vacías y campos multilínea. Recorta espacios exteriores, exige el esquema mínimo, año, clave territorial, escala e identificadores únicos por fichero. Rechaza duplicados de servicio. Conserva los originales. Solo se cuentan vacíos de campos sensibles como observaciones, firmas y coordenadas. Las distribuciones personales son marginales por familia y año y omiten grupos menores de diez. No son una garantía de anonimato.
2. Agrega cada familia antes de unir por municipio, puesto y fecha. No usa identificadores compartidos ni equipara puestos con playas. Socorrismo define el catálogo provisional. Ambulancias y embarcaciones sin enlace permanecen fuera del modelo. El catálogo requiere validación operativa. La guía detalla las variables y los cambios de esquema.
3. **modelo.py** congela el historial al 31 de diciembre del año anterior. Para cada objetivo calcula la media del puesto suavizada con 10 días de la media municipal, B = (suma del puesto + 10 × media municipal)/(días del puesto + 10). Para el mismo mes y tipo de día estima T = (suma del segmento + 15 × B)/(n + 15). Los 10 y 15 días moderan segmentos pequeños y son supuestos. Solo usa junio–septiembre, al menos 20 días previos por puesto, alguna atención histórica enlazada y un día comparable como mínimo. La estimación semanal repite perfiles cuando coincide mes y tipo de día.
4. Cada riesgo k recibe 100 × Tₖ/(Tₖ + media histórica global de k). La escala común sitúa la media en 50 y limita el dominio de picos. El índice es la media ponderada de los cinco indicadores. El mayor aporte se calcula después de ponderar. Los pesos suman 100 y se explican en el [análisis](PROPUESTA.md). Son preferencias para discutir con Cruz Roja. Una tasa de rescates baja puede ser relevante aun cuando predominen las curas.
5. Afluencia y curas totales se estiman por separado. Las categorías pueden solaparse y no se suman para obtener la demanda. Ni la meteorología observada, ni la bandera, ni las intervenciones del día objetivo entran en la predicción. La validación mide tasas y cobertura, no certifica el índice ni el beneficio de recolocar recursos.

Consulta el [análisis de resultados, diseño del piloto y hoja de ruta](PROPUESTA.md).
