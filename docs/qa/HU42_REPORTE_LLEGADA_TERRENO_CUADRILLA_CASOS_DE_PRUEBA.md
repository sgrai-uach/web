# Plan y Reporte de Pruebas QA — HU-42: Seguimiento en Tiempo Real de Llegada a Terreno de Cuadrilla (Frontend / Web)

**Proyecto:** SGRAI — Sistema de Gestión de Recursos para Atención de Incidentes (DGRD Municipalidad de Valdivia)  
**Repositorio:** `sgrai-web`  
**Rama Evaluada:** `feature/H42-reporte-llegada-cuadrilla`  
**Desarrollador Asignado:** Mayra Carrillo (`@MayraCarrillo`)  
**Historia de Usuario:** HU-42 — *Como Delegado de cuadrilla Quiero reportar la llegada a terreno del equipo capturando la hora y coordenadas geográficas actuales Para notificar a la central que la brigada ya se encuentra en el lugar y permitir el cálculo preciso de los tiempos de respuesta del servicio.*  
**Estado de Certificación QA:** `OBSERVADO — CHANGES REQUESTED (7 DEFECTOS ABIERTOS)`  
**Fecha de Auditoría Inicial:** `02/12/2026 20:55`  
**Fecha de Re-Test:** `(Pendiente)`

---

## 1. Resumen Ejecutivo de Auditoría Técnica

La presente auditoría técnica evalúa la implementación de la historia de usuario **HU-42** en el cliente web institucional (`sgrai-web`), orientada a la supervisión en tiempo real en el **Centro de Mando** cuando un delegado de cuadrilla reporta su llegada física a terreno desde la PWA mediante `POST /api/misiones/{id}/llegada`. El alcance en `sgrai-web` comprende la suscripción WebSocket a los eventos `mision:hito_registrado` y `mision:actualizada`, el almacenamiento reactivo en `misionesStore.ts`, la normalización de hitos y estados en `misionHitos.ts`, el despliegue cronológico en `MisionBitacoraSection` dentro de `MisionDetalleModal`, el reflejo de estado en `MisionesTabla`, `IncidenteMisionesSection` e `IncidenteCard`, las notificaciones emergentes (Toast) en `KanbanBoard` / `useIncidentesKanban`, y la conformidad con el contrato OpenAPI de `sgrai-api` y los estándares de CI del repositorio.

Durante la ejecución inicial (`02/12/2026 20:55`), se evaluaron **21 ítems** (**7 defectos reales** y **14 casos de verificación**), arrojando un veredicto de **`CHANGES REQUESTED`** debido a fallas críticas y altas en la sincronización en tiempo real de `cuadrillaEnTerreno`, disparo espurio de toast duplicado al recibir `LLEGADA_TERRENO`, desfase del contrato OpenAPI en `src/types/api-generated.d.ts`, pérdida del responsable real (`registradoPor`) tras recargar desde API, caché de estado en `misionesStore.ts` sobrescribiendo estados finales, errores bloqueantes de análisis estático ESLint (`npm run lint` termina con código `1`), falla de centrado cartográfico en "Ubicar en mapa" y brecha de cobertura unitaria para HU-42.

| Métrica de Calidad | Auditoría Inicial (`02/12/2026 20:55`) | Estado |
| :--- | :--- | :--- |
| **Total de Ítems Evaluados** | 21 (`7` Defectos + `14` Casos de Prueba) | **21 Evaluados** |
| **Casos Aprobados (`APROBADO`)** | 14 / 21 (`66.7%`) | **Parcial** |
| **Defectos Abiertos (`ABIERTO`)** | 7 (`1` Crítico, `3` Altos, `3` Medios) | **Bloquea Merge** |
| **Pruebas Automatizadas Focalizadas HU-42 (`-t "HU-42"`)** | 3 / 3 passing (`130` suites omitidas por filtro) | **Cobertura Insuficiente** |
| **Suites Mando / Misiones / Incidentes (9 archivos)** | 141 / 141 tests passing (`19` warnings `act(...)` en `IncidenteMisionesSection.test.tsx`) | **Con Advertencias** |
| **Suite Global Vitest (`npm test -- --run`)** | 133 / 133 archivos, 983 / 983 tests passing | **Cumple** |
| **Compilación TypeScript (`npx tsc --noEmit`)** | 0 errores | **Cumple** |
| **Análisis Estático ESLint (`npm run lint`)** | 9 errores, 12 advertencias (Exit code `1`) | **Fallido (Bloqueante)** |
| **Build Producción (`npm run build`)** | 49 / 49 rutas compiladas (Webpack, sin `next/font/google`) | **Cumple** |

---

## 2. Registro Técnico de Defectos Detectados

### 2.1. `BUG-H42-WEB-01` (Severidad: Crítica — `ABIERTO`) — Falla de actualización en tiempo real de `cuadrillaEnTerreno` en tarjeta Kanban y disparo falso del toast de aceptación ante `LLEGADA_TERRENO`
- **Archivos afectados:**
  - `src/hooks/useIncidentesKanban.ts` (líneas 859–914)
  - `src/components/mando/IncidenteDetalleDrawer.tsx` (líneas 203–217 y 450–481)
- **Descripción técnica y causa raíz:**
  1. En `sgrai-api`, `notificarHitoMisionRegistrado` emite el evento `mision:hito_registrado` con `{ misionId, codigoMision, hito, descripcion, latitud, longitud, registradoPor, registradoEn, nuevoEstadoMision }`, sin incluir `incidenteId`. En `useIncidentesKanban.ts` (líneas 865–868), `handleMisionHitoRegistrado` intenta obtener el identificador del incidente mediante `(payload as { incidenteId?: string }).incidenteId || getIncidentePorMision(payload.misionId)`. Si el Encargado no abrió previamente `IncidenteDetalleDrawer` para ese incidente en la sesión actual (único flujo que llama a `vincularMisionIncidente` para misiones de cuadrilla, dado que `ModalAsignarCuadrilla` / `handleDespachoExitoso` y `handleMisionActualizada` tampoco registran el vínculo), `getIncidentePorMision` retorna `undefined`. A diferencia de `handleTrazabilidadActualizada` (línea 824), `handleMisionHitoRegistrado` no consulta `obtenerDetalleMision(payload.misionId)` como respaldo, dejando la tarjeta en la columna `EN_ATENCION` atascada en `"Sin llegada a terreno"` (`badge-sin-llegada-terreno`) hasta recargar la página. Adicionalmente, `setColumnas` solo busca en `prev.EN_ATENCION`.
  2. Al mismo tiempo, `reportarLlegadaCuadrillaService` emite `mision:actualizada` con `{ misionId, codigo, estado: 'EN_CURSO', cuadrillaId, hito: { hito: 'LLEGADA_TERRENO', ... } }`. En `useIncidentesKanban.ts` (líneas 896–899), `handleMisionActualizada` evalúa `const esAceptacion = Boolean(hitoConfig?.esAceptacion) || (payload.estado === 'EN_CURSO' && esMisionCuadrilla)`. Al no excluir los hitos distintos de aceptación (`!hitoConfig || hitoConfig.esAceptacion`), todo reporte de llegada dispara falsamente el toast `"Asignación Aceptada por Cuadrilla"` junto al toast `"Llegada a Terreno"` si han transcurrido más de 5 segundos desde la aceptación o tras recargar la vista.
  3. En `IncidenteDetalleDrawer.tsx` (`handleMisionHito`, líneas 450–481), cuando llega `LLEGADA_TERRENO` con el drawer abierto, no se actualiza `detalle.cuadrillaEnTerreno`, `m.fechaInicio` ni la transición de `detalle.estado` a `'EN_ATENCION'` en caso de arribo directo desde `DESPACHADA`.
- **Remediación sugerida:**
  - En `handleMisionActualizada` (`useIncidentesKanban.ts`), restringir `esAceptacion` a `Boolean(hitoConfig?.esAceptacion) || (!hitoConfig && payload.estado === 'EN_CURSO' && esMisionCuadrilla)`, vincular `vincularMisionIncidente(payload.misionId, payload.incidenteId)` cuando venga `incidenteId`, y actualizar `cuadrillaEnTerreno: true` cuando `hitoConfig?.esLlegadaTerreno` sea verdadero.
  - En `handleMisionHitoRegistrado`, resolver `incidenteId` mediante `obtenerDetalleMision(payload.misionId, userId)` cuando `getIncidentePorMision` retorne `undefined`, aplicando la actualización de `cuadrillaEnTerreno: true` sobre la tarjeta correspondiente.
  - En `IncidenteDetalleDrawer.tsx`, vincular `vincularMisionIncidente(resultado.mision.id, resultado.incidente.id)` en `handleDespachoExitoso` y propagar `cuadrillaEnTerreno` / `fechaInicio` en `handleMisionHito`.

---

### 2.2. `BUG-H42-WEB-02` (Severidad: Alta — `ABIERTO`) — Desfase del contrato OpenAPI generado (`src/types/api-generated.d.ts`) respecto a `sgrai-api` (`0.12.0`) y extensión manual de tipos
- **Archivos afectados:**
  - `src/types/api-generated.d.ts`
  - `src/services/incidentesService.ts` (líneas 123–157)
  - `src/types/misiones.ts` (líneas 120–133)
- **Descripción técnica y causa raíz:**
  La especificación en vivo expuesta por `sgrai-api` (`http://localhost:3001/openapi.json`, versión `0.12.0` en `feature/H42-reporte-llegada-cuadrilla`) define el endpoint `POST /api/misiones/{id}/llegada`, la propiedad `cuadrillaEnTerreno` en `ListarIncidentesResponse` / `IncidenteDetalleResponse`, y el objeto `registradoPor` en `MisionBitacoraHitoSchema`. No obstante, `src/types/api-generated.d.ts` no fue regenerado en la rama y perdió definiciones existentes en `develop` tras la fusión intermedia (`eventoAtpId`, `prioridadSugerida`, `justificacionPrioridad`, `totalReportesTerreno`, `dictamenTerreno`, `motivoNoAbordable`, `fechaCierre`). Para suplir el desfase, `src/services/incidentesService.ts` agrega extensiones manuales `& { cuadrillaEnTerreno?: boolean; ... }`, contraviniendo la regla §4 de `GEMINI.md`.
- **Remediación sugerida:**
  Integrar `develop`, ejecutar la regeneración automática de tipos desde el spec OpenAPI vigente de `sgrai-api` (`npx openapi-typescript http://localhost:3001/openapi.json -o src/types/api-generated.d.ts`) y remover las propiedades redundantes extendidas manualmente sobre `IncidenteResumen` e `IncidenteDetalle`.

---

### 2.3. `BUG-H42-WEB-03` (Severidad: Alta — `ABIERTO`) — Pérdida del autor real del hito (`registradoPor`) tras recargar desde API y caché `misionesStore.ts` sobrescribiendo estados finales
- **Archivos afectados:**
  - `src/components/mando/mision/MisionBitacoraSection.tsx` (líneas 97–101)
  - `src/types/misiones.ts` (líneas 120–133)
  - `src/lib/socket/misionesStore.ts` (líneas 13–80)
  - `src/components/mando/mision/MisionDetalleModal.tsx` (líneas 146–156)
  - `src/components/mando/misiones/MisionesTabla.tsx` (líneas 133 y 268)
  - `src/hooks/useEncargadoKanbanSocket.ts` (líneas 468–516)
- **Descripción técnica y causa raíz:**
  1. En las respuestas reales de `GET /api/misiones/{id}` emitidas por `sgrai-api`, los ítems de `bitacoraTiempos` incluyen el campo `registradoPor: { id, nombre, email }` en lugar de `registradoPorNombre`. Dado que `MisionBitacoraHito` en `src/types/misiones.ts` omite `registradoPor` y `MisionBitacoraSection.tsx` (línea 98) evalúa únicamente `hito.registradoPorNombre`, al recargar el detalle desde la API se descarta el autor real (por ejemplo, si un Administrador reportó la llegada conforme a `POST /api/misiones/{id}/llegada`) y se sustituye por `fallbackResponsable` (`cuadrilla.delegado.nombre`). Adicionalmente, `MisionDetalleModal.tsx` no refleja la actualización de `fechaInicio` en `misionConTiempoReal`.
  2. `misionesStore.ts` almacena en `misionEstadoCache` el estado recibido vía socket (`EN_CURSO`), pero ni `handleRechazada` (`useEncargadoKanbanSocket.ts`) actualiza el caché a `RECHAZADA` ni `MisionDetalleModal` / `MisionesTabla` priorizan un estado terminal proveniente de la API REST (`COMPLETADA`, `RECHAZADA`, `CANCELADA`). Si la misión concluye o es rechazada después de haber emitido `EN_CURSO`, la reapertura de `MisionDetalleModal` o la recarga de `MisionesTabla` continúa mostrando `"En Trabajos de Terreno"` debido a `getEstadoTiempoRealMision(misionId) ?? mision.estado`. Además, `MisionesTabla.tsx` (línea 268) evalúa `mision.estado === 'RECHAZADA'` en lugar de `estadoActual`.
- **Remediación sugerida:**
  - Incorporar `registradoPor?: { id: string; nombre: string; email?: string } | null` en `MisionBitacoraHito` y resolver en `MisionBitacoraSection.tsx` mediante `hito.registradoPorNombre || hito.registradoPor?.nombre || ...`.
  - Sincronizar `fechaInicio` en `misionesStore.ts` y `MisionDetalleModal.tsx`, actualizar `misionesStore` en `handleRechazada` / `COMPLETADA`, y no permitir que estados no terminales cacheados en memoria sobrescriban estados terminales (`COMPLETADA`, `RECHAZADA`, `CANCELADA`) retornados por la API REST.

---

### 2.4. `BUG-H42-WEB-04` (Severidad: Alta — `ABIERTO`) — Fallo bloqueante de análisis estático ESLint en CI (`npm run lint`: 9 errores y 12 advertencias)
- **Archivos afectados:**
  - `src/components/mando/KanbanBoard.tsx` (2 errores `react-hooks/immutability` en líneas 225 y 521; 4 warnings en líneas 48, 237, 279 y 367)
  - `src/components/mando/mision/MisionReportesSection.tsx` (3 errores `react-hooks/preserve-manual-memoization` en líneas 403, 408 y 433)
  - `src/components/ui/ToastItem.tsx` (1 error `react-hooks/purity` en línea 48)
  - `src/hooks/__tests__/useIncidentesKanban.test.ts` (3 errores `@typescript-eslint/no-explicit-any` en líneas 20, 21 y 22)
  - `src/components/mando/drawer/IncidenteMisionesSection.tsx` (6 warnings `@typescript-eslint/no-unused-vars` en líneas 20, 75, 122, 134, 144 y 230)
  - `src/components/mando/drawer/IncidenteUltimoReporteSection.tsx` (1 warning en línea 16)
  - `src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx` (1 warning en línea 3)
- **Descripción técnica y causa raíz:**
  La ejecución de `npm run lint` finaliza con código de salida `1` (`21 problems: 9 errors, 12 warnings`), bloqueando la integración en CI. Se detectan accesos anticipados a variables de estado/refs antes de su declaración en `KanbanBoard.tsx`, preservación fallida de `useMemo` en `MisionReportesSection.tsx`, invocación impura de `Date.now()` durante el render en `ToastItem.tsx`, tres declaraciones con tipo `any` explícito en `useIncidentesKanban.test.ts` y símbolos sin uso en `IncidenteMisionesSection.tsx` e `IncidenteUltimoReporteSection.tsx`.
- **Remediación sugerida:**
  Reordenar la declaración de `useIncidentesKanban` y `useIncidentesKpis` en `KanbanBoard.tsx` (o encapsular `setIncidenteSeleccionadoId` vía ref inicializado antes de los callbacks), tipar `socketCallbacks` con `UseEncargadoKanbanSocketOptions` en `useIncidentesKanban.test.ts`, inicializar `startTimeRef` dentro de `useEffect` en `ToastItem.tsx`, corregir las dependencias de `useMemo` en `MisionReportesSection.tsx` y depurar las variables e importaciones no utilizadas hasta alcanzar `0 errores` y `0 warnings`.

---

### 2.5. `BUG-H42-WEB-05` (Severidad: Media — `ABIERTO`) — Acción "Ubicar en mapa" no centra las coordenadas GPS de llegada en `MapaOperativoMando` y se omite al abrir detalle desde `IncidenteDetalleDrawer`
- **Archivos afectados:**
  - `src/components/mando/KanbanBoard.tsx` (líneas 782–789)
  - `src/components/mando/MapaOperativoMando.tsx` (líneas 12–22 y 194–206)
  - `src/components/mando/MapaOperativoMandoInner.tsx` (líneas 11–22 y 101–106)
  - `src/components/mando/IncidenteDetalleDrawer.tsx` (líneas 848–858)
- **Descripción técnica y causa raíz:**
  1. Conforme al manual `docs/manuals/H42-seguimiento-llegada-terreno.md` (§2 paso 3), el botón **Ubicar en mapa** debe centrar la vista cartográfica del Centro de Mando en las coordenadas reportadas. En la implementación actual, `KanbanBoard.tsx` únicamente conmuta `setVistaActiva('mapa')` y muestra una notificación Toast con el texto de las coordenadas, sin transmitir `(lat, lng)` a `MapaOperativoMando` ni `MapaOperativoMandoInner`, los cuales inicializan Leaflet de manera fija en `[-39.8142, -73.2459]`.
  2. Cuando el Encargado abre `MisionDetalleModal` desde `IncidenteDetalleDrawer.tsx` (líneas 848–858, flujo principal desde cualquier tarjeta del Kanban), no se pasa la prop `onUbicarEnMapa`, por lo que el botón "Ubicar en mapa" no se renderiza en la bitácora.
- **Remediación sugerida:**
  Agregar una prop `puntoEnfocado?: { latitud: number; longitud: number; etiqueta?: string } | null` en `MapaOperativoMando` y `MapaOperativoMandoInner` para ejecutar `map.setView([lat, lng], 16)` y dibujar un marcador contextual con popup, propagar `onUbicarEnMapa` desde `KanbanBoard` hacia `IncidenteDetalleDrawer` y al `MisionDetalleModal` hijo.

---

### 2.6. `BUG-H42-WEB-06` (Severidad: Media — `ABIERTO`) — `IncidenteMisionesSection.tsx` ignora `misionesConEstado` al renderizar tarjetas, expone etiqueta inconsistente `"En curso"` y genera warnings `act(...)` en pruebas
- **Archivos afectados:**
  - `src/components/mando/drawer/IncidenteMisionesSection.tsx` (líneas 198–263 y 287–322)
  - `src/components/mando/__tests__/IncidenteMisionesSection.test.tsx` (19 warnings `act(...)` en `stderr`)
- **Descripción técnica y causa raíz:**
  1. `IncidenteMisionesSection.tsx` se suscribe a `misionesStore` (`estadosTiempoReal`) y construye `misionesConEstado` con `estadoActual: estadosTiempoReal[m.id] ?? m.estado` (línea 216), pero luego calcula `tieneCuadrillaActiva` (línea 236), `misionesActivas` (línea 251) y el chip en `renderTarjetaMision` (línea 320) utilizando la prop sin actualizar `misiones` / `mision.estado`, dejando la variable `misionesVigentes` sin uso y omitiendo los cambios en vivo provenientes del store.
  2. El chip de estado en `renderTarjetaMision` (línea 321) muestra `{formatearEstado(mision.estado)}` (`"En curso"`), divergiendo de `MisionDetalleHeader.tsx` y `MisionesTabla.tsx`, que utilizan `obtenerBadgeEstadoMision(estado).label` (`"En Trabajos de Terreno"`).
  3. La llamada a `queueMicrotask(() => setEstadosTiempoReal(...))` en `useEffect` provoca 19 advertencias de `act(...)` en `stderr` durante la ejecución de `IncidenteMisionesSection.test.tsx`.
- **Remediación sugerida:**
  Consumir `misionesConEstado` (`estadoActual`) de forma uniforme en `tieneCuadrillaActiva`, `misionesActivas` y `renderTarjetaMision`, usar `obtenerBadgeEstadoMision(estadoActual).label` para consistencia visual, inicializar `estadosTiempoReal` directamente desde `getSnapshotEstadosMisiones()` (o eliminar la actualización redundante en `useEffect`) y validar la limpieza de `stderr` en Vitest.

---

### 2.7. `BUG-H42-WEB-07` (Severidad: Media — `ABIERTO`) — Brecha crítica de cobertura unitaria de HU-42 en `useIncidentesKanban`, `IncidenteCard`, `misionHitos` y `misionesStore`
- **Archivos afectados:**
  - `src/hooks/__tests__/useIncidentesKanban.test.ts` (sin casos para `LLEGADA_TERRENO` ni `cuadrillaEnTerreno`)
  - `src/components/mando/__tests__/IncidenteCard.test.tsx` (sin casos para `badge-llegada-terreno` y `badge-sin-llegada-terreno`)
  - `src/lib/utils/__tests__/misionHitos.test.ts` (archivo inexistente)
  - `src/lib/socket/__tests__/misionesStore.test.ts` (archivo inexistente)
- **Descripción técnica y causa raíz:**
  El filtro `npm test -- --run -t "HU-42"` ejecuta únicamente **3 pruebas** en todo el repositorio (`useEncargadoKanbanSocket.test.ts`, `MisionDetalleModal.test.tsx` y `MisionesModal.test.tsx`). No existen pruebas unitarias que validen:
  - El procesamiento de `LLEGADA_TERRENO` en `useIncidentesKanban.ts` (actualización de `cuadrillaEnTerreno: true`, emisión del toast `'Llegada a Terreno'` y no duplicación del toast `'Asignación Aceptada por Cuadrilla'`).
  - El renderizado y atributos de los chips `'En terreno'` (`badge-llegada-terreno`) y `'Sin llegada a terreno'` (`badge-sin-llegada-terreno`) en `IncidenteCard.tsx`.
  - La normalización de payloads planos/anidados, deduplicación cronológica y formateo horario en `America/Santiago` dentro de `misionHitos.ts` y `misionesStore.ts`.
- **Remediación sugerida:**
  Incorporar suites unitarias dedicadas en `misionHitos.test.ts`, `misionesStore.test.ts`, `IncidenteCard.test.tsx` y `useIncidentesKanban.test.ts` cubriendo todos los flujos de arribo a terreno, casos de borde de payloads y ausencia de toasts espurios.

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-H42-WEB-01** | Actualización reactiva de `cuadrillaEnTerreno` en tarjeta Kanban y supresión de toast falso de aceptación ante `LLEGADA_TERRENO` | Tiempo Real / Reactividad UI | Hook / Integración | Crítica | Tablero Kanban cargado sin haber abierto el Drawer de detalle del incidente; misión de cuadrilla en estado `DESPACHADA` o `EN_CURSO`. | Evento `mision:hito_registrado` (`hito: 'LLEGADA_TERRENO'`, sin `incidenteId`) seguido de `mision:actualizada` (`estado: 'EN_CURSO'`, `cuadrillaId`, `hito.hito: 'LLEGADA_TERRENO'`) | La tarjeta actualiza el chip a `"En terreno"` (`cuadrillaEnTerreno: true`) resolviendo `incidenteId` si no está cacheado y se muestra únicamente el toast `"Llegada a Terreno"`. | La tarjeta permanece en `"Sin llegada a terreno"` si no se abrió el Drawer previamente, y `handleMisionActualizada` dispara un toast falso `"Asignación Aceptada por Cuadrilla"`. | ABIERTO | 02/12/2026 20:55 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H42-WEB-02** | Sincronización de contrato OpenAPI (`src/types/api-generated.d.ts`) respecto a `sgrai-api` `0.12.0` y eliminación de extensiones manuales | Contrato / Tipos | Estático / Integración | Alta | Backend `sgrai-api` en ejecución exponiendo `GET /openapi.json` (`v0.12.0`). | Endpoints `/api/misiones/{id}/llegada`, `/api/incidentes` (`cuadrillaEnTerreno`) y `/api/misiones/{id}` (`registradoPor`) | `api-generated.d.ts` refleja el spec vigente sin extensiones manuales `& { ... }` en `incidentesService.ts` ni pérdida de campos de `develop`. | `api-generated.d.ts` omite `/api/misiones/{id}/llegada`, `cuadrillaEnTerreno`, `registradoPor` y campos de `develop`; `incidentesService.ts` usa extensiones manuales prohibidas por `GEMINI.md` §4. | ABIERTO | 02/12/2026 20:55 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H42-WEB-03** | Preservación del responsable real (`registradoPor.nombre`) tras recarga desde API y precedencia de estados terminales sobre `misionesStore.ts` | Integridad de Datos / Estado | Componente / Store | Alta | Misión con hito `LLEGADA_TERRENO` registrado por Administrador o misión finalizada (`COMPLETADA` / `RECHAZADA`) tras haber estado `EN_CURSO` en caché. | Respuesta `GET /api/misiones/{id}` con `registradoPor: { id, nombre, email }` y `estado: 'COMPLETADA'` | `MisionBitacoraSection` muestra `hito.registradoPor.nombre`, `MisionDetalleModal` actualiza `fechaInicio`, y estados terminales de API prevalecen sobre caché `EN_CURSO`. | `MisionBitacoraSection` ignora `hito.registradoPor?.nombre` y muestra al delegado de fallback; `MisionDetalleModal` y `MisionesTabla` sobrescriben `COMPLETADA` con `EN_CURSO` cacheado. | ABIERTO | 02/12/2026 20:55 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H42-WEB-04** | Cumplimiento de análisis estático ESLint institucional (`npm run lint`) sin errores ni advertencias | Calidad de Código / CI | Estático | Alta | Repositorio `sgrai-web` en rama `feature/H42-reporte-llegada-cuadrilla`. | Ejecución de `npm run lint` | Código de salida `0` con `0` errores y `0` advertencias bloqueantes en CI. | Falla con código de salida `1` (`9` errores y `12` warnings en `KanbanBoard.tsx`, `MisionReportesSection.tsx`, `ToastItem.tsx`, `useIncidentesKanban.test.ts` e `IncidenteMisionesSection.tsx`). | ABIERTO | 02/12/2026 20:55 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H42-WEB-05** | Centrado cartográfico real en `(lat, lng)` al presionar "Ubicar en mapa" y disponibilidad del botón desde `IncidenteDetalleDrawer` | Funcional / GIS | Componente / Integración | Media | Detalle de misión con hito `LLEGADA_TERRENO` con coordenadas `(-39.81422, -73.24589)` abierto desde Kanban o Drawer. | Clic en botón `"Ubicar en mapa"` dentro de `MisionBitacoraSection` | El botón se renderiza tanto desde `KanbanBoard` como desde `IncidenteDetalleDrawer` y centra `MapaOperativoMando` en `(-39.81422, -73.24589)` con marcador visual. | Desde `IncidenteDetalleDrawer` no se pasa `onUbicarEnMapa` (botón ausente); desde `KanbanBoard` solo cambia la pestaña y muestra un Toast sin centrar el mapa Leaflet. | ABIERTO | 02/12/2026 20:55 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H42-WEB-06** | Consumo de estado reactivo `misionesConEstado`, etiqueta `"En Trabajos de Terreno"` y ausencia de warnings `act(...)` en `IncidenteMisionesSection.tsx` | Reactividad UI / Calidad | Componente / Unitario | Media | Drawer de incidente abierto o montaje de suite `IncidenteMisionesSection.test.tsx`. | Actualización de `misionesStore` a `EN_CURSO` y ejecución de Vitest en `IncidenteMisionesSection.test.tsx` | Las tarjetas de misión reflejan `estadosTiempoReal` con etiqueta `"En Trabajos de Terreno"` y la suite ejecuta con `0` warnings en `stderr`. | `misionesActivas` y `renderTarjetaMision` ignoran `misionesConEstado`, muestran `"En curso"` y la suite emite `19` advertencias `act(...)` en `stderr`. | ABIERTO | 02/12/2026 20:55 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H42-WEB-07** | Cobertura automatizada integral de HU-42 en `useIncidentesKanban.test.ts`, `IncidenteCard.test.tsx`, `misionHitos.test.ts` y `misionesStore.test.ts` | Calidad de Pruebas / Cobertura | Unitario | Media | Ejecución de suites unitarias en Vitest (`npm test -- --run -t "HU-42"`). | Pruebas para `LLEGADA_TERRENO` en Kanban, chips `badge-llegada-terreno` / `badge-sin-llegada-terreno`, `misionHitos` y `misionesStore` | Cobertura unitaria completa para todos los módulos introducidos o modificados por HU-42. | Solo existen `3` pruebas etiquetadas `HU-42` en el repositorio; `useIncidentesKanban.test.ts` e `IncidenteCard.test.tsx` no cubren `LLEGADA_TERRENO` y faltan suites para `misionHitos` y `misionesStore`. | ABIERTO | 02/12/2026 20:55 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **TC-H42-WEB-01** | Suscripción de `useEncargadoKanbanSocket` a `mision:hito_registrado` y `mision:actualizada`, actualización de `misionesStore` y limpieza al desmontar | Tiempo Real / WebSocket | Hook / Unitario | Crítica | Montaje de `useEncargadoKanbanSocket` con cliente Socket.io activo. | Evento `mision:hito_registrado` (`hito: 'LLEGADA_TERRENO'`) y `mision:actualizada` (`estado: 'EN_PROCESO'`) | El hook registra listeners, actualiza `misionesStore`, actualiza `ultimoEvento` y ejecuta `socket.off` al desmontar. | Hook recibe ambos eventos, actualiza `ultimoEvento` a `'Llegada a Terreno: MIS-2026-0042'`, puebla `misionesStore` y limpia listeners al desmontar. | APROBADO | 02/12/2026 20:55 | - | feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42) |
| **TC-H42-WEB-02** | Normalización defensiva de payload WebSocket `mision:hito_registrado` en variantes plana y anidada | Lógica de Dominio / Resiliencia | Utilidad / Unitario | Alta | Inspección y ejecución de `normalizarPayloadHitoMision` y `obtenerConfigHito`. | Payload plano (`hito: 'LLEGADA_TERRENO'`) y anidado (`hito: { hito: 'LLEGADA_TERRENO', creado_en, latitud, longitud }`) | Retorna `MisionHitoRegistradoPayload` tipado o `null` ante entrada inválida; `obtenerConfigHito` resuelve `etiqueta: 'Llegada a Terreno'` y `esLlegadaTerreno: true`. | Ambas variantes se normalizan correctamente y payloads nulos o sin `misionId` son descartados de forma segura. | APROBADO | 02/12/2026 20:55 | - | feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42) |
| **TC-H42-WEB-03** | Inserción reactiva del hito `LLEGADA_TERRENO` en la bitácora vertical de `MisionDetalleModal` sin recargar la página | Reactividad UI / Timeline | Componente | Crítica | `MisionDetalleModal` abierto sobre misión `DESPACHADA` escuchando sala `mision:{id}`. | Evento `registrarHitoMisionTiempoReal` / `mision:hito_registrado` con `hito: 'LLEGADA_TERRENO'` | La sección `MisionBitacoraSection` inserta inmediatamente el bloque `"Llegada a Terreno"` destacando la tarjeta con borde mint. | La bitácora inserta el hito de arribo al instante sin recargar la página (`MisionDetalleModal.test.tsx`). | APROBADO | 02/12/2026 20:55 | - | feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42) |
| **TC-H42-WEB-04** | Despliegue de coordenadas GPS `(latitud, longitud)` y nombre del responsable recibido por WebSocket en la bitácora | Funcional / UI | Componente | Alta | Hito `LLEGADA_TERRENO` recibido vía socket con `latitud: -39.81422`, `longitud: -73.24589` y `registradoPor.nombre: 'Carlos Muñoz'`. | Payload `mision:hito_registrado` con coordenadas numéricas y objeto `registradoPor` | La bitácora renderiza `"-39.81422, -73.24589"` en formato monoespaciado y `"Reportado por: Carlos Muñoz"`. | Coordenadas y responsable provenientes del evento WebSocket se despliegan correctamente en `MisionBitacoraSection`. | APROBADO | 02/12/2026 20:55 | - | feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42) |
| **TC-H42-WEB-05** | Formateo de fecha y hora de llegada a terreno en zona horaria Chile Continental (`America/Santiago`) | Regla de Formato / Localización | Utilidad / Componente | Alta | Timestamp ISO 8601 UTC emitido por el servidor. | `timestamp: '2026-11-17T22:00:00.000Z'` procesado por `formatearFechaHoraChile` | Conversión exacta a horario de Chile Continental (`17-11-2026` y `19:00:00` en formato `es-CL` 24h). | `Intl.DateTimeFormat('es-CL', { timeZone: 'America/Santiago' })` formatea fecha y hora locales sin desfase horario. | APROBADO | 02/12/2026 20:55 | - | feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42) |
| **TC-H42-WEB-06** | Transición reactiva del badge de estado en `MisionDetalleHeader` a `"En Trabajos de Terreno"` | Funcional / UI | Componente | Crítica | Misión abierta en `MisionDetalleModal` en estado `DESPACHADA` recibe `EN_CURSO` / `EN_PROCESO` / `EN_TERRENO`. | Estado `nuevoEstadoMision: 'EN_CURSO'` en `misionesStore` | `normalizarEstadoMision` y `obtenerBadgeEstadoMision` actualizan el chip de cabecera a `"En Trabajos de Terreno"` con variante `warning`. | El badge cambia reactivamente de `"Despachada"` a `"En Trabajos de Terreno"` sin recargar el modal. | APROBADO | 02/12/2026 20:55 | - | feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42) |
| **TC-H42-WEB-07** | Actualización en tiempo real de fila en `MisionesTabla` (`MisionesModal`) de `"Despachada"` a `"En Trabajos de Terreno"` | Reactividad UI / Listado | Componente | Alta | `MisionesModal` abierto mostrando misión `MIS-2026-0042` en estado `DESPACHADA`. | Invocación de `actualizarEstadoMisionTiempoReal({ misionId: 'mis-tabla-h42', estado: 'EN_CURSO' })` | La fila correspondiente en `MisionesTabla` muta su badge a `"En Trabajos de Terreno"` en vivo. | Verificado en `MisionesModal.test.tsx`: el badge transiciona de `"Despachada"` a `"En Trabajos de Terreno"`. | APROBADO | 02/12/2026 20:55 | - | feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42) |
| **TC-H42-WEB-08** | Estandarización de iconografía Lucide (`MapPinCheck`, `Send`, `CheckCircle2`, `FileCheck`), geometría plana (`0px`) y ausencia de emojis | Guía de Estilo / UI | Componente | Media | Inspección visual y pruebas de `MisionBitacoraSection` y `MisionDetalleHeader`. | Renderizado de bitácora con hitos `DESPACHADA`, `MISION_ACEPTADA` y `LLEGADA_TERRENO` | Uso exclusivo de iconos `lucide-react`, bordes rectos (`--radius-none: 0px`) y cero caracteres emoji. | Los hitos renderizan íconos vectoriales estandarizados (`MapPinCheck`, `Send`, `CheckCircle2`) con esquinas rectas y sin emojis. | APROBADO | 02/12/2026 20:55 | - | feat(misiones): estandarizar bitácora cronológica e iconografía entre patrulla y cuadrilla |
| **TC-H42-WEB-09** | Renderizado condicional de chip `"En terreno"` vs `"Sin llegada a terreno"` en `IncidenteCard` según `cuadrillaEnTerreno` | Funcional / UI | Componente | Alta | Tarjeta en columna `EN_ATENCION` con `cuadrillaEnTerreno: false` o `cuadrillaEnTerreno: true`. | Props `incidente={{ estado: 'EN_ATENCION', cuadrillaEnTerreno: true/false }}` | Muestra chip `warning` `"Sin llegada a terreno"` si es `false`, y chip `success` `"En terreno"` con ícono `MapPinCheck` si es `true`. | La lógica en `IncidenteCard.tsx` renderiza ambos chips con variantes `Chip` planas y `data-testid` semánticos. | APROBADO | 02/12/2026 20:55 | - | feat(mando): agregar chip de llegada a terreno de cuadrilla en IncidenteCard |
| **TC-H42-WEB-10** | Deduplicación y ordenamiento cronológico ascendente en `combinarBitacoraConTiempoReal` | Concurrencia / Resiliencia | Utilidad | Media | Bitácora base y buffer en tiempo real contienen el hito `LLEGADA_TERRENO` (con igual o distinto `id`). | Arreglos `baseBitacora` y `hitosTiempoReal` en `combinarBitacoraConTiempoReal` | Evita duplicados de `LLEGADA_TERRENO` y ordena los hitos ascendentemente por `timestamp`. | La función deduplica por `id` o por código único `LLEGADA_TERRENO` y ordena cronológicamente por `timestamp`. | APROBADO | 02/12/2026 20:55 | - | feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42) |
| **TC-H42-WEB-11** | Compilación estricta TypeScript (`tsc --noEmit`), build productivo Webpack (`next build`) y ausencia de `next/font/google` | Build / Tipado / CI | Estático / Build | Crítica | Dependencias instaladas y fuentes locales en `src/fonts/noto-sans/`. | `npx tsc --noEmit`, `npm run build` y `grep -rn "next/font/google" src` | Compilación de TypeScript y Next.js Webpack exitosa (`0` errores) utilizando `next/font/local` (`Noto Sans`). | `tsc --noEmit` termina con exit code `0`, `npm run build` compila `49/49` rutas y `next/font/google` no figura en `src/`. | APROBADO | 02/12/2026 20:55 | - | fix(build): auto-alojar Noto Sans con next/font/local para evitar fallo de Google Fonts en Docker |
| **TC-H42-WEB-12** | Verificación de seguridad RBAC en `POST /api/misiones/{id}/llegada` vía proxy Next.js (`401` sin token y `403` sin permiso `misiones:terreno:ejecutar`) | Seguridad / RBAC | Integración API (cURL) | Crítica | Servicios `sgrai-web` (`:3000`) y `sgrai-api` (`:3001`) activos en entorno local. | `POST /api/misiones/{id}/llegada` sin cabecera `Authorization` y con Bearer JWT de `encargado@valdivia.cl` | `401 Unauthorized` sin JWT; `403 Forbidden` para Encargado por ausencia de permiso `misiones:terreno:ejecutar`. | Respuestas verificadas vía cURL: `401` (`"Se requiere cabecera de autenticación..."`) y `403` (`"No cuenta con el permiso requerido: misiones:terreno:ejecutar"`). | APROBADO | 02/12/2026 20:55 | - | feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42) |
| **TC-H42-WEB-13** | Verificación de proyección de `cuadrillaEnTerreno` y `bitacoraTiempos` en `GET /api/incidentes` y `GET /api/misiones/{id}` vía proxy | Integración API | Integración API (cURL) | Alta | Token JWT válido de `encargado@valdivia.cl` emitido por `POST /api/seguridad/login`. | `GET /api/incidentes?estado=EN_ATENCION&limit=2` y `GET /api/misiones/{id}` con `Authorization: Bearer <token>` | `200 OK` incluyendo campo booleano `cuadrillaEnTerreno` en resumen de incidentes y arreglo `bitacoraTiempos` en detalle de misión. | Ambos endpoints responden `200 OK` vía proxy Next.js retornando `cuadrillaEnTerreno` y `bitacoraTiempos` completos. | APROBADO | 02/12/2026 20:55 | - | feat(mando): agregar chip de llegada a terreno de cuadrilla en IncidenteCard |
| **TC-H42-WEB-14** | Entrega de manual de usuario institucional de seguimiento en `/docs/manuals/H42-seguimiento-llegada-terreno.md` | Documentación / Estándar | Repositorio | Alta | Revisión de `docs/manuals/H42-seguimiento-llegada-terreno.md` respecto a `GEMINI.md` §7. | Inspección de estructura, roles, flujo numerado, casos especiales y relación entre repositorios | Manual en ruta canónica con roles, objetivo, pasos de supervisión, sin emojis y referencia a `sgrai-api` y `sgrai-pwa`. | Archivo presente (`36` líneas) documentando flujo de toast, tabla, bitácora y relación con `sgrai-api` y `sgrai-pwa`. | APROBADO | 02/12/2026 20:55 | - | feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42) |

---

## 4. Bloque TSV

````tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H42-WEB-01	Actualización reactiva de cuadrillaEnTerreno en tarjeta Kanban y supresión de toast falso de aceptación ante LLEGADA_TERRENO	Tiempo Real / Reactividad UI	Hook / Integración	Crítica	Tablero Kanban cargado sin haber abierto el Drawer de detalle del incidente; misión de cuadrilla en estado DESPACHADA o EN_CURSO.	Evento mision:hito_registrado (hito: 'LLEGADA_TERRENO', sin incidenteId) seguido de mision:actualizada (estado: 'EN_CURSO', cuadrillaId, hito.hito: 'LLEGADA_TERRENO')	La tarjeta actualiza el chip a "En terreno" (cuadrillaEnTerreno: true) resolviendo incidenteId si no está cacheado y se muestra únicamente el toast "Llegada a Terreno".	La tarjeta permanece en "Sin llegada a terreno" si no se abrió el Drawer previamente, y handleMisionActualizada dispara un toast falso "Asignación Aceptada por Cuadrilla".	ABIERTO	02/12/2026 20:55	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H42-WEB-02	Sincronización de contrato OpenAPI (src/types/api-generated.d.ts) respecto a sgrai-api 0.12.0 y eliminación de extensiones manuales	Contrato / Tipos	Estático / Integración	Alta	Backend sgrai-api en ejecución exponiendo GET /openapi.json (v0.12.0).	Endpoints /api/misiones/{id}/llegada, /api/incidentes (cuadrillaEnTerreno) y /api/misiones/{id} (registradoPor)	api-generated.d.ts refleja el spec vigente sin extensiones manuales & { ... } en incidentesService.ts ni pérdida de campos de develop.	api-generated.d.ts omite /api/misiones/{id}/llegada, cuadrillaEnTerreno, registradoPor y campos de develop; incidentesService.ts usa extensiones manuales prohibidas por GEMINI.md §4.	ABIERTO	02/12/2026 20:55	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H42-WEB-03	Preservación del responsable real (registradoPor.nombre) tras recarga desde API y precedencia de estados terminales sobre misionesStore.ts	Integridad de Datos / Estado	Componente / Store	Alta	Misión con hito LLEGADA_TERRENO registrado por Administrador o misión finalizada (COMPLETADA / RECHAZADA) tras haber estado EN_CURSO en caché.	Respuesta GET /api/misiones/{id} con registradoPor: { id, nombre, email } y estado: 'COMPLETADA'	MisionBitacoraSection muestra hito.registradoPor.nombre, MisionDetalleModal actualiza fechaInicio, y estados terminales de API prevalecen sobre caché EN_CURSO.	MisionBitacoraSection ignora hito.registradoPor?.nombre y muestra al delegado de fallback; MisionDetalleModal y MisionesTabla sobrescriben COMPLETADA con EN_CURSO cacheado.	ABIERTO	02/12/2026 20:55	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H42-WEB-04	Cumplimiento de análisis estático ESLint institucional (npm run lint) sin errores ni advertencias	Calidad de Código / CI	Estático	Alta	Repositorio sgrai-web en rama feature/H42-reporte-llegada-cuadrilla.	Ejecución de npm run lint	Código de salida 0 con 0 errores y 0 advertencias bloqueantes en CI.	Falla con código de salida 1 (9 errores y 12 warnings en KanbanBoard.tsx, MisionReportesSection.tsx, ToastItem.tsx, useIncidentesKanban.test.ts e IncidenteMisionesSection.tsx).	ABIERTO	02/12/2026 20:55	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H42-WEB-05	Centrado cartográfico real en (lat, lng) al presionar "Ubicar en mapa" y disponibilidad del botón desde IncidenteDetalleDrawer	Funcional / GIS	Componente / Integración	Media	Detalle de misión con hito LLEGADA_TERRENO con coordenadas (-39.81422, -73.24589) abierto desde Kanban o Drawer.	Clic en botón "Ubicar en mapa" dentro de MisionBitacoraSection	El botón se renderiza tanto desde KanbanBoard como desde IncidenteDetalleDrawer y centra MapaOperativoMando en (-39.81422, -73.24589) con marcador visual.	Desde IncidenteDetalleDrawer no se pasa onUbicarEnMapa (botón ausente); desde KanbanBoard solo cambia la pestaña y muestra un Toast sin centrar el mapa Leaflet.	ABIERTO	02/12/2026 20:55	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H42-WEB-06	Consumo de estado reactivo misionesConEstado, etiqueta "En Trabajos de Terreno" y ausencia de warnings act(...) en IncidenteMisionesSection.tsx	Reactividad UI / Calidad	Componente / Unitario	Media	Drawer de incidente abierto o montaje de suite IncidenteMisionesSection.test.tsx.	Actualización de misionesStore a EN_CURSO y ejecución de Vitest en IncidenteMisionesSection.test.tsx	Las tarjetas de misión reflejan estadosTiempoReal con etiqueta "En Trabajos de Terreno" y la suite ejecuta con 0 warnings en stderr.	misionesActivas y renderTarjetaMision ignoran misionesConEstado, muestran "En curso" y la suite emite 19 advertencias act(...) en stderr.	ABIERTO	02/12/2026 20:55	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H42-WEB-07	Cobertura automatizada integral de HU-42 en useIncidentesKanban.test.ts, IncidenteCard.test.tsx, misionHitos.test.ts y misionesStore.test.ts	Calidad de Pruebas / Cobertura	Unitario	Media	Ejecución de suites unitarias en Vitest (npm test -- --run -t "HU-42").	Pruebas para LLEGADA_TERRENO en Kanban, chips badge-llegada-terreno / badge-sin-llegada-terreno, misionHitos y misionesStore	Cobertura unitaria completa para todos los módulos introducidos o modificados por HU-42.	Solo existen 3 pruebas etiquetadas HU-42 en el repositorio; useIncidentesKanban.test.ts e IncidenteCard.test.tsx no cubren LLEGADA_TERRENO y faltan suites para misionHitos y misionesStore.	ABIERTO	02/12/2026 20:55	(Pendiente)	Pendiente (Rechazado en Code Review)
TC-H42-WEB-01	Suscripción de useEncargadoKanbanSocket a mision:hito_registrado y mision:actualizada, actualización de misionesStore y limpieza al desmontar	Tiempo Real / WebSocket	Hook / Unitario	Crítica	Montaje de useEncargadoKanbanSocket con cliente Socket.io activo.	Evento mision:hito_registrado (hito: 'LLEGADA_TERRENO') y mision:actualizada (estado: 'EN_PROCESO')	El hook registra listeners, actualiza misionesStore, actualiza ultimoEvento y ejecuta socket.off al desmontar.	Hook recibe ambos eventos, actualiza ultimoEvento a 'Llegada a Terreno: MIS-2026-0042', puebla misionesStore y limpia listeners al desmontar.	APROBADO	02/12/2026 20:55	-	feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42)
TC-H42-WEB-02	Normalización defensiva de payload WebSocket mision:hito_registrado en variantes plana y anidada	Lógica de Dominio / Resiliencia	Utilidad / Unitario	Alta	Inspección y ejecución de normalizarPayloadHitoMision y obtenerConfigHito.	Payload plano (hito: 'LLEGADA_TERRENO') y anidado (hito: { hito: 'LLEGADA_TERRENO', creado_en, latitud, longitud })	Retorna MisionHitoRegistradoPayload tipado o null ante entrada inválida; obtenerConfigHito resuelve etiqueta: 'Llegada a Terreno' y esLlegadaTerreno: true.	Ambas variantes se normalizan correctamente y payloads nulos o sin misionId son descartados de forma segura.	APROBADO	02/12/2026 20:55	-	feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42)
TC-H42-WEB-03	Inserción reactiva del hito LLEGADA_TERRENO en la bitácora vertical de MisionDetalleModal sin recargar la página	Reactividad UI / Timeline	Componente	Crítica	MisionDetalleModal abierto sobre misión DESPACHADA escuchando sala mision:{id}.	Evento registrarHitoMisionTiempoReal / mision:hito_registrado con hito: 'LLEGADA_TERRENO'	La sección MisionBitacoraSection inserta inmediatamente el bloque "Llegada a Terreno" destacando la tarjeta con borde mint.	La bitácora inserta el hito de arribo al instante sin recargar la página (MisionDetalleModal.test.tsx).	APROBADO	02/12/2026 20:55	-	feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42)
TC-H42-WEB-04	Despliegue de coordenadas GPS (latitud, longitud) y nombre del responsable recibido por WebSocket en la bitácora	Funcional / UI	Componente	Alta	Hito LLEGADA_TERRENO recibido vía socket con latitud: -39.81422, longitud: -73.24589 y registradoPor.nombre: 'Carlos Muñoz'.	Payload mision:hito_registrado con coordenadas numéricas y objeto registradoPor	La bitácora renderiza "-39.81422, -73.24589" en formato monoespaciado y "Reportado por: Carlos Muñoz".	Coordenadas y responsable provenientes del evento WebSocket se despliegan correctamente en MisionBitacoraSection.	APROBADO	02/12/2026 20:55	-	feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42)
TC-H42-WEB-05	Formateo de fecha y hora de llegada a terreno en zona horaria Chile Continental (America/Santiago)	Regla de Formato / Localización	Utilidad / Componente	Alta	Timestamp ISO 8601 UTC emitido por el servidor.	timestamp: '2026-11-17T22:00:00.000Z' procesado por formatearFechaHoraChile	Conversión exacta a horario de Chile Continental (17-11-2026 y 19:00:00 en formato es-CL 24h).	Intl.DateTimeFormat('es-CL', { timeZone: 'America/Santiago' }) formatea fecha y hora locales sin desfase horario.	APROBADO	02/12/2026 20:55	-	feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42)
TC-H42-WEB-06	Transición reactiva del badge de estado en MisionDetalleHeader a "En Trabajos de Terreno"	Funcional / UI	Componente	Crítica	Misión abierta en MisionDetalleModal en estado DESPACHADA recibe EN_CURSO / EN_PROCESO / EN_TERRENO.	Estado nuevoEstadoMision: 'EN_CURSO' en misionesStore	normalizarEstadoMision y obtenerBadgeEstadoMision actualizan el chip de cabecera a "En Trabajos de Terreno" con variante warning.	El badge cambia reactivamente de "Despachada" a "En Trabajos de Terreno" sin recargar el modal.	APROBADO	02/12/2026 20:55	-	feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42)
TC-H42-WEB-07	Actualización en tiempo real de fila en MisionesTabla (MisionesModal) de "Despachada" a "En Trabajos de Terreno"	Reactividad UI / Listado	Componente	Alta	MisionesModal abierto mostrando misión MIS-2026-0042 en estado DESPACHADA.	Invocación de actualizarEstadoMisionTiempoReal({ misionId: 'mis-tabla-h42', estado: 'EN_CURSO' })	La fila correspondiente en MisionesTabla muta su badge a "En Trabajos de Terreno" en vivo.	Verificado en MisionesModal.test.tsx: el badge transiciona de "Despachada" a "En Trabajos de Terreno".	APROBADO	02/12/2026 20:55	-	feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42)
TC-H42-WEB-08	Estandarización de iconografía Lucide (MapPinCheck, Send, CheckCircle2, FileCheck), geometría plana (0px) y ausencia de emojis	Guía de Estilo / UI	Componente	Media	Inspección visual y pruebas de MisionBitacoraSection y MisionDetalleHeader.	Renderizado de bitácora con hitos DESPACHADA, MISION_ACEPTADA y LLEGADA_TERRENO	Uso exclusivo de iconos lucide-react, bordes rectos (--radius-none: 0px) y cero caracteres emoji.	Los hitos renderizan íconos vectoriales estandarizados (MapPinCheck, Send, CheckCircle2) con esquinas rectas y sin emojis.	APROBADO	02/12/2026 20:55	-	feat(misiones): estandarizar bitácora cronológica e iconografía entre patrulla y cuadrilla
TC-H42-WEB-09	Renderizado condicional de chip "En terreno" vs "Sin llegada a terreno" en IncidenteCard según cuadrillaEnTerreno	Funcional / UI	Componente	Alta	Tarjeta en columna EN_ATENCION con cuadrillaEnTerreno: false o cuadrillaEnTerreno: true.	Props incidente={{ estado: 'EN_ATENCION', cuadrillaEnTerreno: true/false }}	Muestra chip warning "Sin llegada a terreno" si es false, y chip success "En terreno" con ícono MapPinCheck si es true.	La lógica en IncidenteCard.tsx renderiza ambos chips con variantes Chip planas y data-testid semánticos.	APROBADO	02/12/2026 20:55	-	feat(mando): agregar chip de llegada a terreno de cuadrilla en IncidenteCard
TC-H42-WEB-10	Deduplicación y ordenamiento cronológico ascendente en combinarBitacoraConTiempoReal	Concurrencia / Resiliencia	Utilidad	Media	Bitácora base y buffer en tiempo real contienen el hito LLEGADA_TERRENO (con igual o distinto id).	Arreglos baseBitacora y hitosTiempoReal en combinarBitacoraConTiempoReal	Evita duplicados de LLEGADA_TERRENO y ordena los hitos ascendentemente por timestamp.	La función deduplica por id o por código único LLEGADA_TERRENO y ordena cronológicamente por timestamp.	APROBADO	02/12/2026 20:55	-	feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42)
TC-H42-WEB-11	Compilación estricta TypeScript (tsc --noEmit), build productivo Webpack (next build) y ausencia de next/font/google	Build / Tipado / CI	Estático / Build	Crítica	Dependencias instaladas y fuentes locales en src/fonts/noto-sans/.	npx tsc --noEmit, npm run build y grep -rn "next/font/google" src	Compilación de TypeScript y Next.js Webpack exitosa (0 errores) utilizando next/font/local (Noto Sans).	tsc --noEmit termina con exit code 0, npm run build compila 49/49 rutas y next/font/google no figura en src/.	APROBADO	02/12/2026 20:55	-	fix(build): auto-alojar Noto Sans con next/font/local para evitar fallo de Google Fonts en Docker
TC-H42-WEB-12	Verificación de seguridad RBAC en POST /api/misiones/{id}/llegada vía proxy Next.js (401 sin token y 403 sin permiso misiones:terreno:ejecutar)	Seguridad / RBAC	Integración API (cURL)	Crítica	Servicios sgrai-web (:3000) y sgrai-api (:3001) activos en entorno local.	POST /api/misiones/{id}/llegada sin cabecera Authorization y con Bearer JWT de encargado@valdivia.cl	401 Unauthorized sin JWT; 403 Forbidden para Encargado por ausencia de permiso misiones:terreno:ejecutar.	Respuestas verificadas vía cURL: 401 ("Se requiere cabecera de autenticación...") y 403 ("No cuenta con el permiso requerido: misiones:terreno:ejecutar").	APROBADO	02/12/2026 20:55	-	feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42)
TC-H42-WEB-13	Verificación de proyección de cuadrillaEnTerreno y bitacoraTiempos en GET /api/incidentes y GET /api/misiones/{id} vía proxy	Integración API	Integración API (cURL)	Alta	Token JWT válido de encargado@valdivia.cl emitido por POST /api/seguridad/login.	GET /api/incidentes?estado=EN_ATENCION&limit=2 y GET /api/misiones/{id} con Authorization: Bearer <token>	200 OK incluyendo campo booleano cuadrillaEnTerreno en resumen de incidentes y arreglo bitacoraTiempos en detalle de misión.	Ambos endpoints responden 200 OK vía proxy Next.js retornando cuadrillaEnTerreno y bitacoraTiempos completos.	APROBADO	02/12/2026 20:55	-	feat(mando): agregar chip de llegada a terreno de cuadrilla en IncidenteCard
TC-H42-WEB-14	Entrega de manual de usuario institucional de seguimiento en /docs/manuals/H42-seguimiento-llegada-terreno.md	Documentación / Estándar	Repositorio	Alta	Revisión de docs/manuals/H42-seguimiento-llegada-terreno.md respecto a GEMINI.md §7.	Inspección de estructura, roles, flujo numerado, casos especiales y relación entre repositorios	Manual en ruta canónica con roles, objetivo, pasos de supervisión, sin emojis y referencia a sgrai-api y sgrai-pwa.	Archivo presente (36 líneas) documentando flujo de toast, tabla, bitácora y relación con sgrai-api y sgrai-pwa.	APROBADO	02/12/2026 20:55	-	feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42)
````

---

## 5. Guía de Ejecución Paso a Paso y Evidencias Técnicas Replicables

### 5.1. Ejecución de Pruebas Automatizadas Focalizadas (Vitest)

#### Comando 1: Filtro específico de pruebas etiquetadas `HU-42` (`BUG-H42-WEB-07`)
```bash
npm test -- --run -t "HU-42"
```

**Resultado obtenido en consola:**
```text
 ✓ src/hooks/__tests__/useEncargadoKanbanSocket.test.ts > ... > HU-42: escucha mision:hito_registrado y mision:actualizada actualizando misionesStore
 ✓ src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx > Componente MisionDetalleModal (HU-17) > HU-42: inserta reactivamente LLEGADA_TERRENO en la bitácora, muestra coordenadas, delegado y actualiza badge a En Trabajos de Terreno 198ms
 ✓ src/components/mando/misiones/__tests__/MisionesModal.test.tsx > MisionesModal y MisionesFiltros > HU-42: actualiza reactivamente el estado de la misión en MisionesTabla a En Trabajos de Terreno ante evento en vivo 18ms

 Test Files  3 passed | 130 skipped (133)
      Tests  3 passed | 980 skipped (983)
   Duration  20.76s
```

#### Comando 2: Ejecución de las 9 suites vinculadas a Centro de Mando, Misiones y Servicios (`BUG-H42-WEB-06`)
```bash
npx vitest run \
  src/hooks/__tests__/useEncargadoKanbanSocket.test.ts \
  src/hooks/__tests__/useIncidentesKanban.test.ts \
  src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx \
  src/components/mando/misiones/__tests__/MisionesModal.test.tsx \
  src/components/mando/__tests__/IncidenteCard.test.tsx \
  src/components/mando/__tests__/IncidenteMisionesSection.test.tsx \
  src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx \
  src/services/__tests__/misionesService.test.ts \
  src/services/__tests__/incidentesService.test.ts
```

**Resultado obtenido en consola:**
```text
stderr | src/components/mando/__tests__/IncidenteMisionesSection.test.tsx (19 advertencias act(...))
An update to IncidenteMisionesSection inside a test was not wrapped in act(...).

 ✓ src/services/__tests__/incidentesService.test.ts (10 tests) 21ms
 ✓ src/services/__tests__/misionesService.test.ts (13 tests) 29ms
 ✓ src/hooks/__tests__/useEncargadoKanbanSocket.test.ts (18 tests) 143ms
 ✓ src/components/mando/__tests__/IncidenteCard.test.tsx (18 tests) 498ms
 ✓ src/components/mando/misiones/__tests__/MisionesModal.test.tsx (4 tests) 465ms
 ✓ src/hooks/__tests__/useIncidentesKanban.test.ts (14 tests) 807ms
 ✓ src/components/mando/__tests__/IncidenteMisionesSection.test.tsx (19 tests) 874ms
 ✓ src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx (23 tests) 1537ms
 ✓ src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx (22 tests) 1654ms

 Test Files  9 passed (9)
      Tests  141 passed (141)
   Duration  4.92s
```

#### Comando 3: Ejecución global del repositorio
```bash
npm test -- --run
```

**Resultado obtenido en consola:**
```text
 Test Files  133 passed (133)
      Tests  983 passed (983)
   Duration  25.00s
```

---

### 5.2. Verificación de Análisis Estático (ESLint), Tipado TypeScript y Build Productivo

#### Comando 4: Análisis estático ESLint (`BUG-H42-WEB-04`)
```bash
npm run lint
```

**Resultado obtenido en consola (Fallido — Exit code `1`):**
```text
/home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/mando/KanbanBoard.tsx
   48:10  warning  'Zap' is defined but never used  @typescript-eslint/no-unused-vars
  225:26  error    `setIncidenteSeleccionadoId` is accessed before it is declared  react-hooks/immutability
  237:5   warning  React Hook React.useCallback has a missing dependency: 'setIncidenteSeleccionadoId'  react-hooks/exhaustive-deps
  279:5   warning  React Hook React.useCallback has a missing dependency: 'setIncidenteSeleccionadoId'  react-hooks/exhaustive-deps
  367:5   warning  React Hook React.useCallback has a missing dependency: 'setIncidenteSeleccionadoId'  react-hooks/exhaustive-deps
  521:5   error    `refrescarKpisRef` cannot be modified  react-hooks/immutability

/home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx
    3:46  warning  'within' is defined but never used  @typescript-eslint/no-unused-vars

/home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/mando/drawer/IncidenteMisionesSection.tsx
   20:8   warning  'Heading' is defined but never used  @typescript-eslint/no-unused-vars
   75:10  warning  'traducirEstadoMision' is defined but never used  @typescript-eslint/no-unused-vars
  122:10  warning  'traducirTipoMision' is defined but never used  @typescript-eslint/no-unused-vars
  134:10  warning  'traducirPrioridad' is defined but never used  @typescript-eslint/no-unused-vars
  144:10  warning  'traducirEstadoEquipo' is defined but never used  @typescript-eslint/no-unused-vars
  230:9   warning  'misionesVigentes' is assigned a value but never used  @typescript-eslint/no-unused-vars

/home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/mando/drawer/IncidenteUltimoReporteSection.tsx
   16:3   warning  'formatearEstado' is defined but never used  @typescript-eslint/no-unused-vars

/home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/mando/mision/MisionReportesSection.tsx
  403:74  error    Existing memoization could not be preserved  react-hooks/preserve-manual-memoization
  408:27  error    Existing memoization could not be preserved  react-hooks/preserve-manual-memoization
  433:26  error    Existing memoization could not be preserved  react-hooks/preserve-manual-memoization

/home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/ui/ToastItem.tsx
   48:39  error    Cannot call impure function during render (`Date.now`)  react-hooks/purity

/home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/hooks/__tests__/useIncidentesKanban.test.ts
   20:27  error    Unexpected any. Specify a different type  @typescript-eslint/no-explicit-any
   21:32  error    Unexpected any. Specify a different type  @typescript-eslint/no-explicit-any
   22:27  error    Unexpected any. Specify a different type  @typescript-eslint/no-explicit-any

✖ 21 problems (9 errors, 12 warnings)
```

#### Comando 5: Verificación de tipos, build Webpack y ausencia de `next/font/google` (`TC-H42-WEB-11`)
```bash
npx tsc --noEmit && npm run build && (grep -rn "next/font/google" src || echo "OK: sin Google Fonts")
```

**Resultado obtenido en consola:**
```text
npx tsc --noEmit -> Exit code: 0
▲ Next.js 16.3.4 (webpack)
✓ Compiled successfully in 6.6s
✓ Finished TypeScript in 6.7s
✓ Generating static pages using 15 workers (49/49) in 794ms
OK: sin Google Fonts
```

---

### 5.3. Verificación cURL de Contratos HTTP, RBAC y OpenAPI (`TC-H42-WEB-12`, `TC-H42-WEB-13`, `BUG-H42-WEB-02`, `BUG-H42-WEB-03`)

#### Escenario A: Rechazo `401 Unauthorized` sin token Bearer en `POST /api/misiones/{id}/llegada`
```bash
curl -i -s -X POST "http://localhost:3001/api/misiones/00000000-0000-4000-8000-000000000001/llegada" \
  -H "Content-Type: application/json" \
  -d '{"latitud": -39.81422, "longitud": -73.24591}'
```

**Respuesta HTTP/JSON obtenida:**
```http
HTTP/1.1 401 Unauthorized
content-type: application/json

{"message":"Se requiere cabecera de autenticación Authorization: Bearer <token>."}
```

#### Escenario B: Autenticación como Encargado y verificación RBAC `403 Forbidden` en `POST /api/misiones/{id}/llegada`
```bash
TOKEN_ENC=$(curl -s -X POST "http://localhost:3000/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"encargado@valdivia.cl","password":"Valdivia2026!"}' \
  | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.data?.token || d.token || '');")

curl -i -s -X POST "http://localhost:3000/api/misiones/f4140000-0000-4000-8000-000000000001/llegada" \
  -H "Authorization: Bearer $TOKEN_ENC" \
  -H "Content-Type: application/json" \
  -d '{"latitud": -39.81422, "longitud": -73.24591}'
```

**Respuesta HTTP/JSON obtenida:**
```http
HTTP/1.1 403 Forbidden
content-type: application/json

{"message":"No cuenta con el permiso requerido: misiones:terreno:ejecutar"}
```

#### Escenario C: Verificación de `cuadrillaEnTerreno` en `GET /api/incidentes` y estructura de `registradoPor` en `GET /api/misiones/{id}` vía proxy
```bash
curl -s "http://localhost:3000/api/incidentes?estado=EN_ATENCION&limit=2" \
  -H "Authorization: Bearer $TOKEN_ENC"

curl -s "http://localhost:3000/api/misiones/f4140000-0000-4000-8000-000000000001" \
  -H "Authorization: Bearer $TOKEN_ENC"
```

**Fragmento de respuestas reales (`200 OK`):**
```json
{
  "id": "f4130000-0000-4000-8000-000000000001",
  "codigo": "INC-H41-QA-001",
  "estado": "EN_ATENCION",
  "tieneMisionDespachada": true,
  "tieneMisionEnCurso": false,
  "cuadrillaEnTerreno": false
}
```
```json
{
  "estado": "DESPACHADA",
  "fechaInicio": null,
  "bitacoraTiempos": [
    {
      "id": "f4180000-0000-4000-8000-000000000002",
      "hito": "CUADRILLA_DESPACHADA",
      "fecha": "2026-11-26",
      "hora": "19:31:19",
      "timestamp": "2026-11-26T19:31:19.601Z",
      "descripcion": "Cuadrilla H41 Beta despachada a terreno para atención táctica del incidente.",
      "registradoPor": {
        "id": "00000000-0000-4000-8000-000000000003",
        "nombre": "Encargado de Operaciones",
        "email": "encargado@valdivia.cl"
      },
      "metadatos": null
    }
  ]
}
```

#### Escenario D: Contraste del contrato OpenAPI en vivo (`http://localhost:3001/openapi.json`) vs `src/types/api-generated.d.ts` (`BUG-H42-WEB-02`)
```bash
curl -s http://localhost:3001/openapi.json | node -e "
const d = JSON.parse(require('fs').readFileSync(0,'utf8'));
console.log('version:', d.info?.version);
console.log('has /api/misiones/{id}/llegada:', Boolean(d.paths?.['/api/misiones/{id}/llegada']));
console.log('incidenteResumenProps:', Object.keys(d.components?.schemas?.ListarIncidentesResponse?.properties?.data?.items?.properties || d.paths?.['/api/incidentes']?.get?.responses?.['200']?.content?.['application/json']?.schema?.properties?.data?.items?.properties || {}));
console.log('misionDetalleBitacoraProps:', Object.keys(d.paths?.['/api/misiones/{id}']?.get?.responses?.['200']?.content?.['application/json']?.schema?.properties?.data?.properties?.bitacoraTiempos?.items?.properties || {}));
"
```

**Resultado obtenido:**
```text
version: 0.12.0
has /api/misiones/{id}/llegada: true
incidenteResumenProps: [ ..., 'tieneMisionDespachada', 'tieneMisionEnCurso', 'cuadrillaEnTerreno', ... ]
misionDetalleBitacoraProps: [ 'id', 'hito', 'fecha', 'hora', 'timestamp', 'descripcion', 'registradoPor', 'metadatos' ]
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (HU-42)

| Criterio de Aceptación (CA) | Alcance en `sgrai-web` | Casos de Prueba Asociados | Estado Inicial | Observación Técnica de QA |
| :--- | :--- | :--- | :---: | :--- |
| **CA-1:** En la pantalla de misión activa de la PWA, debe existir un botón destacado 'Llegada a Terreno'. | Contraparte web: reflejo visual en Centro de Mando al cambiar el estado tras la acción de terreno (`En Trabajos de Terreno` / `En terreno`). | `TC-H42-WEB-06`, `TC-H42-WEB-07`, `TC-H42-WEB-09`, `BUG-H42-WEB-06` | Observado | `MisionDetalleHeader` y `MisionesTabla` muestran `"En Trabajos de Terreno"`, pero `IncidenteMisionesSection` ignora `misionesConEstado` y muestra `"En curso"`. |
| **CA-2:** Al presionar el botón, la aplicación debe solicitar las coordenadas GPS actuales mediante Geolocation API. | Contraparte web: recepción y visualización en bitácora de las coordenadas geográficas `(latitud, longitud)` y acceso a ubicación en mapa. | `TC-H42-WEB-04`, `BUG-H42-WEB-05` | Observado | La bitácora despliega `(lat, lng)` recibidas por socket, pero "Ubicar en mapa" no centra `MapaOperativoMando` ni se pasa desde `IncidenteDetalleDrawer`. |
| **CA-3:** La PWA debe invocar `POST /api/misiones/{id}/llegada` enviando las coordenadas capturadas. | Contraparte web: sincronización de contrato OpenAPI en `src/types/api-generated.d.ts` y manejo de proyección en servicios. | `BUG-H42-WEB-02`, `TC-H42-WEB-13` | Observado | El endpoint existe en `sgrai-api` `0.12.0`, pero `src/types/api-generated.d.ts` no fue regenerado y `incidentesService.ts` usa extensiones manuales. |
| **CA-4:** La API debe registrar un hito de tipo `LLEGADA_TERRENO` en `mision_hito` con fecha/hora actual, latitud, longitud y usuario en sesión. | Contraparte web: formateo en horario Chile Continental, deduplicación cronológica y despliegue de `registradoPor`. | `TC-H42-WEB-02`, `TC-H42-WEB-03`, `TC-H42-WEB-05`, `TC-H42-WEB-10`, `BUG-H42-WEB-03` | Observado | El socket inserta el hito con fecha `America/Santiago`, pero al recargar `GET /api/misiones/{id}` `MisionBitacoraSection` ignora `hito.registradoPor?.nombre`. |
| **CA-5:** Debe actualizar `personal.ultima_ubicacion` y `ultima_actualizacion_ubicacion` de la cuadrilla en base de datos. | Contraparte web: reflejo operativo del arribo en tarjeta Kanban (`cuadrillaEnTerreno: true` -> `"En terreno"`). | `TC-H42-WEB-09`, `TC-H42-WEB-13`, `BUG-H42-WEB-01` | Observado | `GET /api/incidentes` retorna `cuadrillaEnTerreno`, pero `IncidenteCard` no se actualiza vía WebSocket sin apertura previa del Drawer. |
| **CA-6:** El sistema debe emitir `mision:hito_registrado` impactando inmediatamente la línea de tiempo vertical del Encargado (H23). | Alcance directo principal en `sgrai-web` (`useEncargadoKanbanSocket`, `misionesStore`, `useIncidentesKanban`, `MisionDetalleModal`). | `TC-H42-WEB-01`, `TC-H42-WEB-03`, `TC-H42-WEB-07`, `BUG-H42-WEB-01`, `BUG-H42-WEB-03`, `BUG-H42-WEB-07` | Observado | La bitácora del modal reacciona en vivo, pero `mision:actualizada` tras llegada dispara falsamente el toast de aceptación y `misionesStore` retiene estados obsoletos ante cierres/rechazos. |
| **CA-7:** El endpoint debe requerir el permiso RBAC `misiones:terreno:ejecutar`. | Validación de control de acceso perimetral e integración contra proxy `/api/*`. | `TC-H42-WEB-12`, `TC-H42-WEB-11`, `BUG-H42-WEB-04` | Cumple en API / Observado en CI | `POST /api/misiones/{id}/llegada` responde `401` sin JWT y `403` para Encargado (`TC-H42-WEB-12`), aunque `npm run lint` falla en `sgrai-web` (`BUG-H42-WEB-04`). |

