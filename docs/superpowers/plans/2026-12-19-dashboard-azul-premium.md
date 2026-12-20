# Dashboard operativo azul oscuro premium Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Renovar el dashboard administrativo como centro de control premium con datos operativos reales y sin cambiar funciones existentes.

**Architecture:** Se conserva el dashboard y se mejora su estructura/estilos con una capa aislada. Los indicadores se derivan de arrays ya cargados; el mapa existente y SSE mantienen la actualización.

**Tech Stack:** HTML, CSS, JavaScript vanilla, Leaflet existente, Railway.

**Spec:** `docs/superpowers/specs/2026-12-19-dashboard-azul-premium-design.md`

## Global Constraints
- No cambiar endpoints, payloads, autenticación, permisos ni lógica operativa.
- No modificar backend ni base de datos.
- No fabricar ubicaciones, métricas o actividad.
- Conservar páginas, botones y flujos existentes.
- Estilos nuevos limitados a `#page-dashboard`.

## Review Focus
- Array vacío o fallido: estado sin datos, no cifras inventadas.
- Coordenadas ausentes/no numéricas: no dibujar técnico.
- Estados desconocidos: estilo neutral.
- Datos actualizados por SSE: KPIs deben refrescar.
- Móvil: tarjetas/mapa adaptables sin ocultar acciones.

### Task 1: Dashboard markup and visual system
**Files:** Modify `index.html`.
**Interfaces:** Conserva IDs `metrics`, `recent`, `dashMap`, `dashboardDriverMetrics`, `driverSummary`.
- [ ] Add a command-center header, status legend and summary regions without replacing existing controls.
- [ ] Add responsive navy CSS scoped to `#page-dashboard`.
- [ ] Preserve existing map, table, controls and IDs.
- [ ] Verify HTML structure and responsive selectors.

### Task 2: Live operational metrics
**Files:** Modify `app.js`.
**Interfaces:** Consumes `S.drivers`, `S.assist`, `S.resources`, `S.assistanceLocations`; produces `renderDashboardCommandCenter()`.
- [ ] Derive route/movement, pending-assistance and resource counts from explicit existing fields.
- [ ] Show unavailable when source data is missing; don't invent values.
- [ ] Invoke after driver, assistance and resource refresh so SSE updates are reflected.
- [ ] Parse JavaScript and verify fixture-based counts.

### Task 3: Technician map integration
**Files:** Modify `app.js`.
**Interfaces:** Existing Leaflet dashboard map `S.maps.dash` and loaded records.
- [ ] Identify technician coordinates in existing record fields.
- [ ] Validate coordinate ranges and identity before adding markers.
- [ ] Prevent duplicate markers across refreshes and preserve driver markers/interactions.
- [ ] Show an empty state when no valid technician coordinates exist.

### Final verification
- Parse `app.js`` with Node.
- Validate new IDs are unique and existing dashboard IDs remain.
- Check no API route, payload, or non-dashboard page changed.
- Deploy only after source checks pass and verify Railway deployment status.
