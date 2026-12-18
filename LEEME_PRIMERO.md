# Cómo empezar (5 pasos)

1. Extrae el ZIP **directamente** en `C:\Users\hackaton-ctc\Desktop\Hackaton CTC-CR 18dic2026` (sin crear subcarpeta), junto a los CSV; los originales no se tocan.
   Los CSV se buscan de forma recursiva en esa carpeta; no hace falta moverlos.
2. Doble clic en `setup.bat` (una vez: crea `.venv` e instala dependencias).
3. Abre Codex en esa carpeta y pega el contenido de `PROMPT_CODEX_INICIAL.md`. Codex leerá `AGENTS.md` solo.
4. Sin Codex, a mano: `run.bat inspeccionar` → `run.bat construir` → `run.bat app`.
5. Para trabajar sin tocar datos reales: `run.bat sintetico` y `set HACKATON_DATA_DIR=data_sintetico`.

Aviso: el README (§9) pide no subir los CSV a herramientas de IA sin autorización de la organización. Codex envía al proveedor
lo que lee y ejecuta; confirmad que está autorizado y mantened la regla "solo esquemas y agregados".
