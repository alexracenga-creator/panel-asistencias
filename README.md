# Panel web de Asistencias

Código vigente del panel web. Punto de entrada: `index.html`.

## Estructura
- `index.html`: interfaz.
- `app.js`: lógica del panel.
- `redisenio.css` y `hover-effects.css`: estilos.
- `leaflet/`: biblioteca de mapas utilizada por la interfaz.

No subir secretos, archivos `.env`, claves privadas ni dependencias locales. El panel consume la API del backend; no debe conectarse directamente a PostgreSQL/Neon.
