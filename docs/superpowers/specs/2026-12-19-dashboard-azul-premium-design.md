# Dashboard operativo azul oscuro premium — diseño

## Objetivo
Renovar la pantalla principal del panel como centro de control operativo, con jerarquía visual premium azul oscuro y datos reales, conservando páginas, acciones, permisos, API y actualizaciones existentes.

## Alcance
- Rediseñar visualmente el dashboard: encabezado, KPIs, paneles, mapa, actividad reciente y resumen de conductores.
- Mostrar conductores en movimiento y técnicos ubicados solo cuando haya coordenadas reales.
- Resumir recursos disponibles/ocupados y asistencias pendientes con registros ya cargados.
- Colores: verde disponible, azul en movimiento, naranja ocupado/pendiente, rojo alerta y gris sin conexión.
- Diseño adaptable a escritorio, tablet y móvil.

## Restricciones
No cambiar endpoints, payloads, autenticación, permisos, lógica de asignación, rutas GPS ni reglas operativas. No crear datos simulados, no modificar backend/base de datos y no eliminar módulos.

## Enfoques
Se elige una capa de presentación aislada sobre el dashboard actual, reutilizando datos y funciones existentes. Se descarta reescribir la aplicación por el riesgo innecesario para sus módulos operativos.

## Decisiones
Mantener index.html como estructura y app.js como fuente de datos. Derivar KPIs de S.drivers, S.assist, S.resources y ubicaciones ya cargadas. Técnicos solo se cuentan/mapifican si existen coordenadas válidas. El mapa existente y SSE siguen siendo la fuente de ubicación y actualización.
