# Informe de Auditoría Técnica y Casos de Prueba QA — HU-19: Mapa Interactivo Territorial del Encargado (Frontend / Web)

> **Documento Oficial de Aseguramiento de Calidad (QA) — Frontend Web**  
> **Proyecto:** Sistema de Gestión de Recursos para Atención de Incidentes (SGRAI) — Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia.  
> **Módulo:** Centro de Mando / Gestión de Incidentes (`/gestion/centro-incidentes`).  
> **Historia de Usuario:** HU-19 — *"Como Encargado Quiero tener una visión cartográfica interactiva con capas conmutables de incidentes, patrullas, cuadrillas y asistentes sociales en terreno Para obtener conciencia situacional territorial completa y asignar de forma óptima cada emergencia según la proximidad geográfica de los recursos."*  
> **Repositorio Auditado:** `sgrai-web` (`feature/H19-mapa-interactivo-encargado`).  
> **Desarrollador Asignado:** Mayra Carrillo (`@MayraCarrillo`).  
> **Auditor Técnico:** Aseguramiento de Calidad SGRAI.  
> **Stack Evaluado:** Next.js 16.3.4 (App Router, Webpack) + React 19.2.8 + TypeScript 5 + Leaflet + OpenStreetMap + `lucide-react` + `openapi-fetch` + Socket.io Client + CSS Modules + Vitest v3.2.7 + Testing Library.  
> **Commit Evaluado en Rama:** `feat(mapa): implementar mapa interactivo territorial para encargado (H19)`  
> **Fecha de Ejecución Inicial:** `13/12/2026 22:32`  
> **Fecha de Re-Test:** `(Pendiente)`  
> **Estado de Certificación QA:** `OBSERVADO — NO APTO PARA MERGE (5 DEFECTOS ABIERTOS: 2 CRÍTICOS, 2 ALTOS, 1 MEDIO)`

---

## 1. Resumen Ejecutivo de Auditoría Técnica

Se realizó la auditoría forense de código, verificación contractual OpenAPI, análisis estático, compilación de producción, ejecución de pruebas automatizadas en Vitest y validación de endpoints backend contra PostgreSQL/PostGIS y Redis para la historia de usuario **HU-19** en la rama `feature/H19-mapa-interactivo-encargado`.

La implementación entrega la carga dinámica SSR-safe de Leaflet (`MapaOperativoMando` / `MapaOperativoMandoInner`), el cliente tipado `mapaService` sobre los endpoints GeoJSON `GET /api/incidentes/mapa` y `GET /api/recursos/terreno/mapa`, los 5 controles de capas conmutables, el filtro por delegación territorial, el botón `"Centrar en Valdivia"` (`-39.8142, -73.2459`), la sanitización XSS de popups, el componente lateral `UnidadTerrenoDrawer`, el permiso RBAC `usePuedeVerMapaEncargado` (`incidentes:kanban`), la compilación limpia en TypeScript/Next.js y el manual de usuario con capturas en `docs/manuals/H19-mapa-interactivo-encargado.md`.

No obstante, la inspección técnica detectó **5 defectos reales bloqueantes (`2` Críticos, `2` Altos y `1` Medio)** que impiden la aprobación e integración hacia `develop`:

1. **Regresión funcional de HU-25 y carga inicial de cuadrillas + colisión contractual con `origin/develop` (`BUG-H19-WEB-01`, Crítica):** El commit de la rama suprimió de `src/components/mando/KanbanBoard.tsx` la derivación a Asistencia Social post-incidente (`ModalDerivarAsistenciaSocial`, `usePuedeDerivarAsistenciaSocial`, `handleAsistenciaSocialCreadaSocket`, `marcarIncidenteDerivadoSocial` y props de derivación en `<KanbanColumn>`), eliminó el `useEffect` incondicional de `cargarCuadrillas()`, dejó `onUbicarEnMapa` sin implementar en `IncidenteDetalleDrawer` y `MisionDetalleModal`, y presenta `7` conflictos de fusión contra `develop` (`MERGE_EXIT=1`), incluyendo una colisión de esquema en `/api/incidentes/mapa` frente a HU-49 (`FeatureCollection` GeoJSON vs `{ message, data }`).
2. **Ruptura de la suite global Vitest (`6` tests fallidos), regresión de controles HU-70 y marcadores duplicados (`BUG-H19-WEB-02`, Crítica):** `npm test` falla en `KanbanBoard.rechazo.test.tsx` (`1/1`) y `MapaOperativoMando.telemetria.test.tsx` (`5/5`) por omisión de `usePuedeVerMapaEncargado` en mocks de `@/hooks/usePermisosMando` y eliminación en `MapaOperativoMando.tsx` de los controles/testids de telemetría en vivo de HU-70. Adicionalmente, `MapaOperativoMandoInner.tsx` renderiza simultáneamente `recursosTerrenoLayer` y `telemetriaLayer` para patrullas y cuadrillas activas (duplicando marcadores en las mismas coordenadas y bloqueando la apertura de `UnidadTerrenoDrawer`), y los hooks `useMapaEncargado` / `useMapaTelemetria` descoordinan la membresía de la sala `'mapa'`.
3. **Violación de regla de negocio ICS en `'Asignar patrulla'` desde el mapa (`BUG-H19-WEB-03`, Alta):** `createIncidenteMapaPopupHtml` habilita el botón `'Asignar patrulla'` en estado `VERIFICANDO` e ignora `misionActivaId !== null` en `REPORTADO`, permitiendo despachos duplicados. Además, `onAsignarPatrullaIncidente` en `KanbanBoard.tsx` busca únicamente dentro de `todosLosIncidentes` paginados/filtrados y redirige al Drawer si el incidente del mapa no está cargado en el tablero.
4. **Falta de diferenciación de color por prioridad, ausencia de atenuación `ubicacionReciente === false` y exposición de enums crudos (`BUG-H19-WEB-04`, Alta):** `PRIORITY_VISUAL_MAP` asigna `#D32F2F` a todas las prioridades (`CRITICA`, `ALTA`, `MEDIA`, `BAJA`); `createUnidadTerrenoIconHtml` fija `opacity: 1` sin atenuación ni borde discontinuo para señales `> 30 min` (con aserción falsa positiva `opacity: 1` en `MapaOperativoMando.test.tsx`); y tanto `createRecursoTerrenoPopupHtml` como `UnidadTerrenoDrawer` muestran enums crudos (`DISPONIBLE`, `en_mision`) sin pasar por `formatearEstado`.
5. **Desfase de parámetro URL en manual (`?tab=mapa` vs `?vista=mapa`), filtrado territorial parcial y brechas de cobertura de pruebas (`BUG-H19-WEB-05`, Media):** El manual documenta `?tab=mapa` mientras `KanbanBoard.tsx` solo lee `?vista=mapa`; el filtro de delegación en `MapaOperativoMando` no acota `eventosPrevencion`, `eventosRecuperacion` ni `unidadesTelemetria`; `useMapaEncargado.ts` carece de suite unitaria; y no existen pruebas automatizadas para conmutación individual de las 5 capas ni rendimiento con `> 100` marcadores simultáneos.

| Métrica de Calidad | Auditoría Inicial (`13/12/2026 22:32`) | Observaciones |
| :--- | :--- | :--- |
| **Total de Ítems Evaluados en Matriz** | **19** (`5` Defectos + `14` Casos) | `5` Defectos Abiertos (`ABIERTO`), `14` Casos Aprobados (`APROBADO`) |
| **Defectos Abiertos (`ABIERTO`)** | **5** (`2` Críticos, `2` Altos, `1` Medio) | Bloqueantes para aprobación de PR e integración a `develop` |
| **Casos Aprobados (`APROBADO`)** | **14 / 19 (`73.7%`)** | Cobertura funcional base de arquitectura, OpenAPI, RBAC, XSS y build |
| **Suite Filtrada Vitest (`npm test -- -t "H19"`)** | `2 passed \| 174 skipped (176)` (`8/8` tests H19) | Incluye aserción falso positiva `opacity: 1` en `MapaOperativoMando.test.tsx` |
| **Suite Global `sgrai-web` (`npm test`)** | **`2 failed \| 174 passed (176)`** (`6 failed \| 1345 passed`) | Fallos en `KanbanBoard.rechazo.test.tsx` (`1`) y `MapaOperativoMando.telemetria.test.tsx` (`5`) |
| **Análisis Estático ESLint (`npx eslint` módulos H19)** | **`0` errores, `0` warnings** (`Exit code: 0`) | `npm run lint` global: `0` errores, `5` warnings previos en `IncidenteMisionesSection.tsx` y `useIncidentesKanban.test.ts` |
| **Chequeo TypeScript (`npx next typegen && npx tsc --noEmit`)** | **`0` errores (`Exit code: 0`)** | Ejecutado tras limpiar `.next/types` obsoletos |
| **Compilación Producción (`npm run build`)** | **Exitosa (`BUILD_EXIT=0`)** | Next.js 16.3.4 compila `51` rutas sin errores SSR de Leaflet |
| **Compatibilidad Merge vs `develop`** | **Conflicto (`MERGE_EXIT=1`)** | `7` archivos en conflicto + divergencia de contrato `/api/incidentes/mapa` vs HU-49 |
| **Pruebas Backend H19 (`sgrai-api` Vitest + DB)** | **`12/12` tests passing (`3` suites)** + Handlers en vivo OK | `401`/`403`/`400`/`200` GeoJSON verificados contra PostGIS + Redis |

---

## 2. Registro Técnico de Defectos Detectados

| ID Defecto | Descripción Resumida del Defecto | Severidad | Módulo / Archivo Afectado | Fecha Hallazgo | Estado | Solución / Commit | Fecha Re-Test | Dictamen QA |
|---|---|:---:|---|:---:|:---:|---|:---:|---|
| `BUG-H19-WEB-01` | **Regresión de HU-25 y carga de cuadrillas en `KanbanBoard.tsx`, props huérfanas `onUbicarEnMapa` y conflictos de merge con `develop` (incluyendo colisión `/api/incidentes/mapa` vs HU-49):** Se eliminaron `ModalDerivarAsistenciaSocial`, `usePuedeDerivarAsistenciaSocial`, `handleAsistenciaSocialCreadaSocket` y el `useEffect` de `cargarCuadrillas()`; `git merge-tree` falla con `7` archivos en conflicto. | Crítica | `src/components/mando/KanbanBoard.tsx`<br>`src/components/mando/IncidenteDetalleDrawer.tsx`<br>`src/components/mando/mision/MisionDetalleModal.tsx`<br>`src/components/mando/MapaOperativoMando.tsx`<br>`src/components/mando/MapaOperativoMando.module.css`<br>`src/components/mando/MapaOperativoMandoInner.tsx`<br>`src/types/api-generated.d.ts` | 13/12/2026 22:32 | `ABIERTO` | Pendiente (Rechazado en Code Review) | `(Pendiente)` | Rechazado: restaurar HU-25 y carga de cuadrillas, integrar `origin/develop` y alinear contrato `/api/incidentes/mapa`. |
| `BUG-H19-WEB-02` | **Fallo en suite Vitest (`6` tests), regresión de controles HU-70, duplicación de marcadores Patrulla/Cuadrilla y desincronización de sala `'mapa'`:** `KanbanBoard.rechazo.test.tsx` (`1/1`) y `MapaOperativoMando.telemetria.test.tsx` (`5/5`) fallan; se eliminaron controles HU-70 (`telemetria-estado-chip`, selector de centrado); `MapaOperativoMandoInner` dibuja en paralelo `recursosTerrenoLayer` y `telemetriaLayer`; `useMapaTelemetria` emite `leave` directo y `useMapaEncargado` emite `join` duplicado. | Crítica | `src/components/mando/MapaOperativoMando.tsx`<br>`src/components/mando/MapaOperativoMandoInner.tsx`<br>`src/hooks/useMapaEncargado.ts`<br>`src/hooks/useMapaTelemetria.ts`<br>`src/components/mando/__tests__/KanbanBoard.rechazo.test.tsx`<br>`src/components/mando/__tests__/MapaOperativoMando.telemetria.test.tsx` | 13/12/2026 22:32 | `ABIERTO` | Pendiente (Rechazado en Code Review) | `(Pendiente)` | Rechazado: unificar capa única de unidades sin duplicar marcadores, preservar barra/controles HU-70, coordinar sala `'mapa'` en `roomManager.ts` y corregir mocks de pruebas. |
| `BUG-H19-WEB-03` | **Violación de regla ICS en botón `'Asignar patrulla'` desde popup de incidente y desincronización con Kanban paginado:** `createIncidenteMapaPopupHtml` habilita `'Asignar patrulla'` en estado `VERIFICANDO` e ignora `misionActivaId !== null` en `REPORTADO`; `onAsignarPatrullaIncidente` busca solo en `todosLosIncidentes` y abre el Drawer si no está en página 1 o está filtrado. | Alta | `src/components/mando/mapaIconHelpers.ts` (L200-L203)<br>`src/components/mando/KanbanBoard.tsx` (L1287-L1294) | 13/12/2026 22:32 | `ABIERTO` | Pendiente (Rechazado en Code Review) | `(Pendiente)` | Rechazado: restringir asignación a `estado === 'REPORTADO' && !misionActivaId` y resolver el incidente desde el detalle o DTO del mapa si no figura en página actual del Kanban. |
| `BUG-H19-WEB-04` | **Ausencia de diferenciación cromática por prioridad, falta de atenuación `ubicacionReciente === false` y exposición de enums crudos en UI:** `PRIORITY_VISUAL_MAP` usa `#D32F2F` para las 4 prioridades; `createUnidadTerrenoIconHtml` fija `opacity: 1` sin borde discontinuo (con aserción errónea en test); `createRecursoTerrenoPopupHtml` y `UnidadTerrenoDrawer` muestran enums crudos (`DISPONIBLE`, `en_mision`) sin `formatearEstado`, y usan `border-radius` fuera del estándar plano (`tokens.css`). | Alta | `src/components/mando/mapaIconHelpers.ts` (L28-L53, L142, L155, L241)<br>`src/components/mando/drawer/UnidadTerrenoDrawer.tsx` (L142-L144, L302)<br>`src/components/mando/__tests__/MapaOperativoMando.test.tsx` (L169-L177) | 13/12/2026 22:32 | `ABIERTO` | Pendiente (Rechazado en Code Review) | `(Pendiente)` | Rechazado: aplicar paleta diferenciada por prioridad, atenuar marcadores con señal `> 30 min`, humanizar estados con `formatearEstado` y corregir test unitario. |
| `BUG-H19-WEB-05` | **Incompatibilidad URL en manual (`?tab=mapa` vs `?vista=mapa`), filtrado territorial incompleto y brechas de cobertura de pruebas:** `KanbanBoard.tsx` ignora `?tab=mapa` documentado en el manual; `delegacionId` en `MapaOperativoMando` no filtra capas de prevención, recuperación ni telemetría; `useMapaEncargado.ts` carece de suite unitaria; faltan pruebas de conmutación de 5 capas y prueba de rendimiento con `> 100` marcadores. | Media | `src/components/mando/KanbanBoard.tsx` (L97-L107)<br>`src/components/mando/MapaOperativoMando.tsx` (L168-L224)<br>`src/components/mando/drawer/UnidadTerrenoDrawer.tsx` (L85-L88)<br>`src/hooks/useMapaEncargado.ts`<br>`docs/manuals/H19-mapa-interactivo-encargado.md` (L6, L29) | 13/12/2026 22:32 | `ABIERTO` | Pendiente (Rechazado en Code Review) | `(Pendiente)` | Rechazado: aceptar `?tab=mapa`, filtrar capas por delegación, agregar tests para `useMapaEncargado`, conmutación de capas y rendimiento `> 100` marcadores, y alinear manual. |

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
|---|---|---|---|---|---|---|---|---|:---:|:---:|:---:|---|
| `BUG-H19-WEB-01` | Preservación de flujo HU-25, carga de cuadrillas y compatibilidad de merge con `origin/develop` en `KanbanBoard.tsx` y contrato OpenAPI | Regresión / Integración Git | Repositorio / UI | Crítica | Rama `feature/H19-mapa-interactivo-encargado` comparada frente a la base de HU-25 y `origin/develop` actual. | `git merge-tree --write-tree develop HEAD`; inspección de `KanbanBoard.tsx`, `IncidenteDetalleDrawer.tsx`, `MisionDetalleModal.tsx`, `api-generated.d.ts` | Merge limpio (`exit 0`), preservación de `ModalDerivarAsistenciaSocial`, carga inicial de cuadrillas y contrato unificado para `/api/incidentes/mapa`. | `MERGE_EXIT=1` con `7` conflictos; `ModalDerivarAsistenciaSocial` y `useEffect(cargarCuadrillas)` removidos en `KanbanBoard.tsx`; `onUbicarEnMapa` sin cuerpo; colisión `/api/incidentes/mapa` vs HU-49. | **ABIERTO** | 13/12/2026 22:32 | `(Pendiente)` | Pendiente (Rechazado en Code Review) |
| `BUG-H19-WEB-02` | Integridad de suite global Vitest, preservación de controles HU-70, unicidad de marcadores en mapa y coordinación de sala `'mapa'` | Regresión / Tiempo Real | Suite / Integración | Crítica | Ejecución de `npm test` e inspección de `MapaOperativoMando`, `MapaOperativoMandoInner`, `useMapaEncargado` y `useMapaTelemetria`. | `npm test`; `npx vitest run src/components/mando/__tests__/MapaOperativoMando.telemetria.test.tsx src/components/mando/__tests__/KanbanBoard.rechazo.test.tsx` | `100%` de pruebas pasando sin regresiones en HU-70/HU-41, un único marcador por unidad activa y gestión centralizada de sala `'mapa'`. | `2` suites (`6` tests) fallidas por mock faltante de `usePuedeVerMapaEncargado` y eliminación de UI HU-70; doble capa duplica marcadores Patrulla/Cuadrilla y bloquea `UnidadTerrenoDrawer`. | **ABIERTO** | 13/12/2026 22:32 | `(Pendiente)` | Pendiente (Rechazado en Code Review) |
| `BUG-H19-WEB-03` | Cumplimiento de regla de negocio ICS y disponibilidad en botón `'Asignar patrulla'` desde popup de incidente en el mapa (CA-4) | Regla de Negocio / UI | Componente / Integración | Alta | Incidente en estado `VERIFICANDO` o `REPORTADO` con `misionActivaId !== null`, o incidente fuera de la página actual de Kanban. | `estado: 'VERIFICANDO'`, `misionActivaId: 'mis-1'` en `createIncidenteMapaPopupHtml`; clic en `'Asignar patrulla'` en `KanbanBoard.tsx` | El botón `'Asignar patrulla'` solo se muestra si `estado === 'REPORTADO'` y `misionActivaId === null`; al pulsar abre `AsignarPatrullaModal` aunque no esté en página 1 de Kanban. | `createIncidenteMapaPopupHtml` muestra el botón en `VERIFICANDO` y no valida `misionActivaId`; si el incidente no está en `todosLosIncidentes`, abre el Drawer en lugar del modal de asignación. | **ABIERTO** | 13/12/2026 22:32 | `(Pendiente)` | Pendiente (Rechazado en Code Review) |
| `BUG-H19-WEB-04` | Diferenciación cromática de prioridades, atenuación visual con señal `> 30 min` y formateo legible de estados en popups/drawer (CA-3, CA-4) | Estándares UI / Usabilidad | Componente / Unitario | Alta | Pines de incidentes de distintas prioridades, unidad con `ubicacionReciente: false` y unidad en estado `DISPONIBLE` / `en_mision`. | `createIncidenteMapaIconHtml({ prioridad: 'BAJA' })`, `createUnidadTerrenoIconHtml({ ubicacionReciente: false })`, `createRecursoTerrenoPopupHtml` | Colores diferenciados por prioridad (`CRITICA`/`ALTA`/`MEDIA`/`BAJA`); `opacity: 0.58` y borde discontinuo si `ubicacionReciente === false`; estados formateados con `formatearEstado`. | Todas las prioridades renderizan `#D32F2F`; `createUnidadTerrenoIconHtml` fija `opacity: 1` (y su test valida `opacity: 1`); popup y `UnidadTerrenoDrawer` exponen enums crudos `DISPONIBLE` y `en_mision`. | **ABIERTO** | 13/12/2026 22:32 | `(Pendiente)` | Pendiente (Rechazado en Code Review) |
| `BUG-H19-WEB-05` | Navegación directa vía `?tab=mapa`, filtrado por delegación en todas las capas y cobertura de pruebas de `useMapaEncargado`, capas y rendimiento `> 100` pines | Funcional / Cobertura / Rendimiento | Hook / UI / Docs | Media | Acceso a `/gestion/centro-incidentes?tab=mapa`, selección de delegación territorial y revisión de suite de pruebas H19. | URL `/gestion/centro-incidentes?tab=mapa`; selector `delegacionId`; revisión de `src/hooks/__tests__/` y `MapaOperativoMando.test.tsx` | `?tab=mapa` abre vista Mapa Operativo; filtro de delegación acota todas las capas; existen tests para `useMapaEncargado`, conmutación de 5 capas y rendimiento `> 100` marcadores. | `KanbanBoard.tsx` solo lee `?vista=mapa` abriendo Kanban con `?tab=mapa`; filtro no acota prevención/recuperación/telemetría; falta `useMapaEncargado.test.ts` y pruebas de conmutación/rendimiento `> 100` pines. | **ABIERTO** | 13/12/2026 22:32 | `(Pendiente)` | Pendiente (Rechazado en Code Review) |
| `CP-H19-WEB-01` | Selector de visualización en `/gestion/centro-incidentes` (`Tablero Kanban` vs `Mapa Operativo`) y soporte de parámetro `?vista=mapa` (CA-1) | Funcional / UI | Componente | Crítica | Usuario Encargado autenticado con permiso `incidentes:kanban` en `/gestion/centro-incidentes`. | Render de `<KanbanViewSwitcher>` y clic en botón `Mapa Operativo`; query `?vista=mapa` en `KanbanBoard.tsx` | Cambia entre vistas sin recargar página, marca `aria-pressed="true"` en la pestaña activa y sincroniza URL `?vista=mapa`. | Verificado en `KanbanViewSwitcher.test.tsx` (`6/6` passing) e inspección de `KanbanBoard.tsx` (L97-L151, L1232-L1273). | **APROBADO** | 13/12/2026 22:32 | N/A | merge: integrar develop en H76 preservando las 4 vistas y alineando enum EN_EJECUCION |
| `CP-H19-WEB-02` | Carga dinámica SSR-safe de Leaflet mediante `next/dynamic(..., { ssr: false })` sin errores en compilación Next.js (Arquitectura / Build) | No Funcional / Build | Integración / SSR | Crítica | Ejecución de compilación de producción Next.js 16 sobre la rama actual. | `MapaOperativoMando.tsx` (L72-L84), `MapaOperativoMandoInner.tsx` (L4-L5), comando `npm run build` | `leaflet` y `leaflet/dist/leaflet.css` cargan exclusivamente en cliente con fallback visual; build finaliza con código `0`. | `npm run build` exitoso (`BUILD_EXIT=0`, `51` rutas generadas sin errores `window is not defined`). | **APROBADO** | 13/12/2026 22:32 | N/A | feat(mapa): implementar mapa interactivo territorial para encargado (H19) |
| `CP-H19-WEB-03` | Renderizado del control de capas conmutables H19 (`Incidentes activos`, `Patrullas`, `Cuadrillas`, `Asistentes Sociales`, `Solo Ficha FIBE`) más capas operativas (CA-2) | Funcional / UI | Componente | Crítica | `MapaOperativoMando` montado con `mapaEncargadoHabilitado={true}` y datos mockeados de `useMapaEncargado`. | `npx vitest run src/components/mando/__tests__/MapaOperativoMando.test.tsx` | Exhibe los 5 checkboxes H19 con sus contadores (`Incidentes activos (1)`, `Patrullas (1)`, `Cuadrillas (0)`, `Asistentes Sociales (1)`, `Solo Ficha FIBE (1)`), más prevención y recuperación. | Verificado en `MapaOperativoMando.test.tsx` (test 1, `4/4` passing en suite). | **APROBADO** | 13/12/2026 22:32 | N/A | feat(mapa): implementar mapa interactivo territorial para encargado (H19) |
| `CP-H19-WEB-04` | Conversión segura de coordenadas GeoJSON `[longitud, latitud]` a Leaflet `[latitud, longitud]` y rechazo de entradas inválidas (`geoJsonCoordsToLatLng`) | Unitario / Lógica | Utilidad | Alta | Invocación de `geoJsonCoordsToLatLng` con coordenadas WGS84 válidas, `NaN`, arrays incompletos y `null`. | Inputs: `[-73.2459, -39.8142]`, `[NaN, -39.8]`, `[-73.2]`, `null` | Retorna `[-39.8142, -73.2459]` para GeoJSON válido y `null` para entradas inválidas o fuera de rango `[-90..90, -180..180]`. | Verificado en `src/services/__tests__/mapaService.test.ts` (test 1, passing). | **APROBADO** | 13/12/2026 22:32 | N/A | feat(mapa): implementar mapa interactivo territorial para encargado (H19) |
| `CP-H19-WEB-05` | Consumo tipado DAL de `GET /api/incidentes/mapa` y `GET /api/recursos/terreno/mapa` desde `api-generated.d.ts` | Integración / Contrato OpenAPI | DAL / Servicio | Crítica | `mapaService.obtenerIncidentesMapa` y `mapaService.obtenerRecursosTerrenoMapa` invocando `apiClient.GET` tipado. | Queries: `{ delegacionId: 'del-1', requiereAsistenciaSocial: true }` y `{ tipoUnidad: 'ASISTENTE_SOCIAL' }` | Parsea `FeatureCollection` GeoJSON (`features` y `metadata.total`) con tipado estricto desde `paths` de `api-generated.d.ts`. | Verificado en `src/services/__tests__/mapaService.test.ts` (tests 2 y 4, `4/4` passing en archivo). | **APROBADO** | 13/12/2026 22:32 | N/A | feat(mapa): implementar mapa interactivo territorial para encargado (H19) |
| `CP-H19-WEB-06` | Generación de iconografía SVG vía `lucide-react` y ausencia total de emojis en componentes y helpers H19 (CA-3) | Estándares / UI | Componente / Estático | Alta | Inspección de `mapaIconHelpers.ts`, `MapaOperativoMando.tsx`, `MapaOperativoMandoInner.tsx`, `UnidadTerrenoDrawer.tsx` y `useMapaEncargado.ts`. | Regex Unicode `\p{Extended_Pictographic}` y `createIncidenteMapaIconHtml` / `createUnidadTerrenoIconHtml` | Cero emojis Unicode en fuentes H19; todos los marcadores y controles renderizan SVG vectoriales de `lucide-react`. | Comprobación Unicode `OK` en los `5` archivos principales; `expect(incHtml).toContain('<svg')` aprobado. | **APROBADO** | 13/12/2026 22:32 | N/A | feat(mapa): implementar mapa interactivo territorial para encargado (H19) |
| `CP-H19-WEB-07` | Sanitización anti-XSS (`escapeHtml`) y codificación `encodeURIComponent` en popups HTML de Leaflet | Seguridad / XSS | Componente | Crítica | Eventos o unidades con payloads maliciosos `<script>`, `onerror=` o comillas en atributos `href` / `data-*`. | `<img src=x onerror=alert(1)>`, `<script>alert("xss")</script>`, ID `'rec-1" onclick="alert(1)'` | Todo texto interpolado en popups se escapa a entidades HTML (`&lt;`, `&gt;`, `&quot;`) y las URLs se codifican con `encodeURIComponent`. | Verificado en `MapaOperativoMandoInner.test.tsx` (`7/7` passing) e inspección de `mapaIconHelpers.ts`. | **APROBADO** | 13/12/2026 22:32 | N/A | feat(mapa): implementar mapa interactivo territorial para encargado (H19) |
| `CP-H19-WEB-08` | Controles de zoom de Leaflet, centrado en coordenadas base DGRD de Valdivia (`-39.8142, -73.2459`, zoom `13`) y cambio en selector de delegación (CA-6) | Funcional / GIS | Componente | Alta | `MapaOperativoMando` renderizado con catálogo de delegaciones y callback `onDelegacionChange`. | Clic en botón `"Centrar en Valdivia"` y selección de `'del-1'` en `<select aria-label="Filtrar mapa por delegación territorial">` | `L.map` habilita `zoomControl: true` en `VALDIVIA_CENTER`; botón dispara `flyTo(VALDIVIA_CENTER, 13)`; selector invoca `onDelegacionChange('del-1')`. | Verificado en `MapaOperativoMando.test.tsx` (test 1) e inspección de `MapaOperativoMandoInner.tsx` (L156-L162, L755-L765). | **APROBADO** | 13/12/2026 22:32 | N/A | feat(mapa): implementar mapa interactivo territorial para encargado (H19) |
| `CP-H19-WEB-09` | Apertura de `UnidadTerrenoDrawer`, despliegue de información operativa, centrado y carga de ficha de Asistente Social (CA-4) | Funcional / UI | Componente | Alta | Unidad `PATRULLA` o `ASISTENTE_SOCIAL` seleccionada para abrir `UnidadTerrenoDrawer`. | Patrulla `Patrulla Alfa` y Asistente Social `María Pérez` con mock de `obtenerAsistentesSociales` | Muestra nombre, vigencia de señal, coordenadas WGS84, dispara `onCentrarEnMapa`, cierra con `X`/`Escape` y despliega RUT/correo/FIBE del asistente social. | Verificado en `MapaOperativoMando.test.tsx` (tests 3 y 4, passing). | **APROBADO** | 13/12/2026 22:32 | N/A | feat(mapa): implementar mapa interactivo territorial para encargado (H19) |
| `CP-H19-WEB-10` | Distribución radial ante marcadores superpuestos en idénticas coordenadas (`aplicarDesplazamientoSuperposicion`) | Usabilidad / GIS | Componente | Media | Múltiples incidentes o unidades en terreno compartiendo las mismas coordenadas WGS84. | `aplicarDesplazamientoSuperposicion` en `MapaOperativoMandoInner.tsx` (L81-L96, L220, L526) | El primer marcador conserva su posición exacta y los siguientes aplican desplazamiento radial por ángulo áureo (`0.00028` grados), evitando ocultamientos. | Verificado en código de `MapaOperativoMandoInner.tsx` y evidencia visual en capturas `01-vista-mapa-capas.png` y `02-filtro-fibe.png`. | **APROBADO** | 13/12/2026 22:32 | N/A | feat(mapa): implementar mapa interactivo territorial para encargado (H19) |
| `CP-H19-WEB-11` | Control de acceso RBAC en cliente (`usePuedeVerMapaEncargado`) y captura de errores `401`/`403` en `mapaService` (CA-7) | Seguridad / RBAC | Hook / DAL | Crítica | Evaluación de permiso `incidentes:kanban` (o `ADMIN`) en `usePermisosMando.ts` y respuesta HTTP `403` en `mapaService.ts`. | `mapaService.obtenerIncidentesMapa()` con respuesta HTTP `403`; `useTieneAlgunPermiso(['incidentes:kanban'], true)` | Deniega en fail-closed mientras `auth.cargando` o sin autenticación; `mapaService` retorna `{ exito: false, esForbidden: true, codigoError: 403 }`. | Verificado en `mapaService.test.ts` (test 3), `usePermisosMando.ts` (L5-L38) y `usePermisosMando.test.tsx` (`3/3` passing). | **APROBADO** | 13/12/2026 22:32 | N/A | feat(mapa): implementar mapa interactivo territorial para encargado (H19) |
| `CP-H19-WEB-12` | Verificación backend H19 en `sgrai-api` contra PostGIS/Redis: endpoints GeoJSON, filtros, RBAC (`401`/`403`/`400`/`200`), índices GiST y pruebas unitarias de rutas (CA-2, CA-5, CA-7) | Integración / Contrato API | Backend / BD | Crítica | PostgreSQL PostGIS (`5001`) y Redis (`6001`) activos; handlers `sgrai-api` ejecutados contra BD real + `3` suites Vitest de rutas H19. | Sin token, JWT `callcenter@valdivia.cl`, JWT `encargado@valdivia.cl`, `?requiereAsistenciaSocial=true`, `?bbox=invalido` | `401` sin JWT; `403` sin `incidentes:kanban`; `400` con `bbox=invalido`; `200` `FeatureCollection` SRID `4326` desde PostGIS/Redis; `12/12` tests de rutas passing. | Handlers retornan `401`, `403`, `400` y `200` (`34` incidentes, `6` FIBE, `12` patrullas); índices GiST `idx_incidente_ubicacion` y `idx_personal_ultima_ubicacion` presentes; `12/12` tests en `sgrai-api`. | **APROBADO** | 13/12/2026 22:32 | N/A | feat(mapa): implementar endpoints GeoJSON, sincronización de ubicación y sala mapa (H19) |
| `CP-H19-WEB-13` | Protección perimetral en `src/proxy.ts` para `/gestion/centro-incidentes` (sesión obligatoria y bloqueo a roles de terreno) | Seguridad / Routing | Middleware | Alta | Solicitudes HTTP entrantes sin cookie de sesión o con JWT de `PATRULLA_VERIFICADORA` / `DELEGADO_CUADRILLA`. | `npx vitest run src/__tests__/proxy.test.ts` e inspección de `src/proxy.ts` (L114-L143) | Usuarios no autenticados redirigen a `/login?returnUrl=...` y roles de terreno hacia `/terreno`. | Verificado en `proxy.test.ts` (`7/7` passing) e inspección de `src/proxy.ts`. | **APROBADO** | 13/12/2026 22:32 | N/A | fix(recuperacion): resolver observaciones de QA para asignacion de recursos (HU-32) |
| `CP-H19-WEB-14` | Análisis estático ESLint (`0` errores en módulos H19), chequeo TypeScript (`0` errores), build Next.js, tipografía auto-alojada y documentación técnica/manual | Calidad / Estándares / Docs | Estático / Build | Alta | Ejecución de linters, `tsc`, `next build`, verificación `next/font/google` y revisión de `docs/tecnica-mapa-leaflet-h19.md` y `docs/manuals/H19-*`. | `npx eslint <11 archivos H19>`, `rm -rf .next/types && npx next typegen && npx tsc --noEmit`, `npm run build`, `grep -rn "next/font/google" src` | `0` errores ESLint en archivos H19, `0` errores `tsc`, build `51` rutas exitoso, cero `next/font/google`, guía técnica y manual con `3` capturas PNG presentes. | `ESLINT_H19_EXIT=0`, `TSC_CLEAN_EXIT=0`, `BUILD_EXIT=0`, sin `next/font/google` y `3` archivos PNG válidos en `docs/manuals/assets/H19-mapa-interactivo-encargado/`. | **APROBADO** | 13/12/2026 22:32 | N/A | feat(mapa): implementar mapa interactivo territorial para encargado (H19) |

---

## 4. Bloque TSV

````tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H19-WEB-01	Preservación de flujo HU-25, carga de cuadrillas y compatibilidad de merge con origin/develop en KanbanBoard.tsx y contrato OpenAPI	Regresión / Integración Git	Repositorio / UI	Crítica	Rama feature/H19-mapa-interactivo-encargado comparada frente a la base de HU-25 y origin/develop actual.	git merge-tree --write-tree develop HEAD; inspección de KanbanBoard.tsx, IncidenteDetalleDrawer.tsx, MisionDetalleModal.tsx, api-generated.d.ts	Merge limpio (exit 0), preservación de ModalDerivarAsistenciaSocial, carga inicial de cuadrillas y contrato unificado para /api/incidentes/mapa.	MERGE_EXIT=1 con 7 conflictos; ModalDerivarAsistenciaSocial y useEffect(cargarCuadrillas) removidos en KanbanBoard.tsx; onUbicarEnMapa sin cuerpo; colisión /api/incidentes/mapa vs HU-49.	ABIERTO	13/12/2026 22:32	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H19-WEB-02	Integridad de suite global Vitest, preservación de controles HU-70, unicidad de marcadores en mapa y coordinación de sala 'mapa'	Regresión / Tiempo Real	Suite / Integración	Crítica	Ejecución de npm test e inspección de MapaOperativoMando, MapaOperativoMandoInner, useMapaEncargado y useMapaTelemetria.	npm test; npx vitest run src/components/mando/__tests__/MapaOperativoMando.telemetria.test.tsx src/components/mando/__tests__/KanbanBoard.rechazo.test.tsx	100% de pruebas pasando sin regresiones en HU-70/HU-41, un único marcador por unidad activa y gestión centralizada de sala 'mapa'.	2 suites (6 tests) fallidas por mock faltante de usePuedeVerMapaEncargado y eliminación de UI HU-70; doble capa duplica marcadores Patrulla/Cuadrilla y bloquea UnidadTerrenoDrawer.	ABIERTO	13/12/2026 22:32	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H19-WEB-03	Cumplimiento de regla de negocio ICS y disponibilidad en botón 'Asignar patrulla' desde popup de incidente en el mapa (CA-4)	Regla de Negocio / UI	Componente / Integración	Alta	Incidente en estado VERIFICANDO o REPORTADO con misionActivaId !== null, o incidente fuera de la página actual de Kanban.	estado: 'VERIFICANDO', misionActivaId: 'mis-1' en createIncidenteMapaPopupHtml; clic en 'Asignar patrulla' en KanbanBoard.tsx	El botón 'Asignar patrulla' solo se muestra si estado === 'REPORTADO' y misionActivaId === null; al pulsar abre AsignarPatrullaModal aunque no esté en página 1 de Kanban.	createIncidenteMapaPopupHtml muestra el botón en VERIFICANDO y no valida misionActivaId; si el incidente no está en todosLosIncidentes, abre el Drawer en lugar del modal de asignación.	ABIERTO	13/12/2026 22:32	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H19-WEB-04	Diferenciación cromática de prioridades, atenuación visual con señal > 30 min y formateo legible de estados en popups/drawer (CA-3, CA-4)	Estándares UI / Usabilidad	Componente / Unitario	Alta	Pines de incidentes de distintas prioridades, unidad con ubicacionReciente: false y unidad en estado DISPONIBLE / en_mision.	createIncidenteMapaIconHtml({ prioridad: 'BAJA' }), createUnidadTerrenoIconHtml({ ubicacionReciente: false }), createRecursoTerrenoPopupHtml	Colores diferenciados por prioridad (CRITICA/ALTA/MEDIA/BAJA); opacity: 0.58 y borde discontinuo si ubicacionReciente === false; estados formateados con formatearEstado.	Todas las prioridades renderizan #D32F2F; createUnidadTerrenoIconHtml fija opacity: 1 (y su test valida opacity: 1); popup y UnidadTerrenoDrawer exponen enums crudos DISPONIBLE y en_mision.	ABIERTO	13/12/2026 22:32	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H19-WEB-05	Navegación directa vía ?tab=mapa, filtrado por delegación en todas las capas y cobertura de pruebas de useMapaEncargado, capas y rendimiento > 100 pines	Funcional / Cobertura / Rendimiento	Hook / UI / Docs	Media	Acceso a /gestion/centro-incidentes?tab=mapa, selección de delegación territorial y revisión de suite de pruebas H19.	URL /gestion/centro-incidentes?tab=mapa; selector delegacionId; revisión de src/hooks/__tests__/ y MapaOperativoMando.test.tsx	?tab=mapa abre vista Mapa Operativo; filtro de delegación acota todas las capas; existen tests para useMapaEncargado, conmutación de 5 capas y rendimiento > 100 marcadores.	KanbanBoard.tsx solo lee ?vista=mapa abriendo Kanban con ?tab=mapa; filtro no acota prevención/recuperación/telemetría; falta useMapaEncargado.test.ts y pruebas de conmutación/rendimiento > 100 pines.	ABIERTO	13/12/2026 22:32	(Pendiente)	Pendiente (Rechazado en Code Review)
CP-H19-WEB-01	Selector de visualización en /gestion/centro-incidentes (Tablero Kanban vs Mapa Operativo) y soporte de parámetro ?vista=mapa (CA-1)	Funcional / UI	Componente	Crítica	Usuario Encargado autenticado con permiso incidentes:kanban en /gestion/centro-incidentes.	Render de KanbanViewSwitcher y clic en botón Mapa Operativo; query ?vista=mapa en KanbanBoard.tsx	Cambia entre vistas sin recargar página, marca aria-pressed="true" en la pestaña activa y sincroniza URL ?vista=mapa.	Verificado en KanbanViewSwitcher.test.tsx (6/6 passing) e inspección de KanbanBoard.tsx (L97-L151, L1232-L1273).	APROBADO	13/12/2026 22:32	N/A	merge: integrar develop en H76 preservando las 4 vistas y alineando enum EN_EJECUCION
CP-H19-WEB-02	Carga dinámica SSR-safe de Leaflet mediante next/dynamic(..., { ssr: false }) sin errores en compilación Next.js (Arquitectura / Build)	No Funcional / Build	Integración / SSR	Crítica	Ejecución de compilación de producción Next.js 16 sobre la rama actual.	MapaOperativoMando.tsx (L72-L84), MapaOperativoMandoInner.tsx (L4-L5), comando npm run build	leaflet y leaflet/dist/leaflet.css cargan exclusivamente en cliente con fallback visual; build finaliza con código 0.	npm run build exitoso (BUILD_EXIT=0, 51 rutas generadas sin errores window is not defined).	APROBADO	13/12/2026 22:32	N/A	feat(mapa): implementar mapa interactivo territorial para encargado (H19)
CP-H19-WEB-03	Renderizado del control de capas conmutables H19 (Incidentes activos, Patrullas, Cuadrillas, Asistentes Sociales, Solo Ficha FIBE) más capas operativas (CA-2)	Funcional / UI	Componente	Crítica	MapaOperativoMando montado con mapaEncargadoHabilitado={true} y datos mockeados de useMapaEncargado.	npx vitest run src/components/mando/__tests__/MapaOperativoMando.test.tsx	Exhibe los 5 checkboxes H19 con sus contadores (Incidentes activos (1), Patrullas (1), Cuadrillas (0), Asistentes Sociales (1), Solo Ficha FIBE (1)), más prevención y recuperación.	Verificado en MapaOperativoMando.test.tsx (test 1, 4/4 passing en suite).	APROBADO	13/12/2026 22:32	N/A	feat(mapa): implementar mapa interactivo territorial para encargado (H19)
CP-H19-WEB-04	Conversión segura de coordenadas GeoJSON [longitud, latitud] a Leaflet [latitud, longitud] y rechazo de entradas inválidas (geoJsonCoordsToLatLng)	Unitario / Lógica	Utilidad	Alta	Invocación de geoJsonCoordsToLatLng con coordenadas WGS84 válidas, NaN, arrays incompletos y null.	Inputs: [-73.2459, -39.8142], [NaN, -39.8], [-73.2], null	Retorna [-39.8142, -73.2459] para GeoJSON válido y null para entradas inválidas o fuera de rango [-90..90, -180..180].	Verificado en src/services/__tests__/mapaService.test.ts (test 1, passing).	APROBADO	13/12/2026 22:32	N/A	feat(mapa): implementar mapa interactivo territorial para encargado (H19)
CP-H19-WEB-05	Consumo tipado DAL de GET /api/incidentes/mapa y GET /api/recursos/terreno/mapa desde api-generated.d.ts	Integración / Contrato OpenAPI	DAL / Servicio	Crítica	mapaService.obtenerIncidentesMapa y mapaService.obtenerRecursosTerrenoMapa invocando apiClient.GET tipado.	Queries: { delegacionId: 'del-1', requiereAsistenciaSocial: true } y { tipoUnidad: 'ASISTENTE_SOCIAL' }	Parsea FeatureCollection GeoJSON (features y metadata.total) con tipado estricto desde paths de api-generated.d.ts.	Verificado en src/services/__tests__/mapaService.test.ts (tests 2 y 4, 4/4 passing en archivo).	APROBADO	13/12/2026 22:32	N/A	feat(mapa): implementar mapa interactivo territorial para encargado (H19)
CP-H19-WEB-06	Generación de iconografía SVG vía lucide-react y ausencia total de emojis en componentes y helpers H19 (CA-3)	Estándares / UI	Componente / Estático	Alta	Inspección de mapaIconHelpers.ts, MapaOperativoMando.tsx, MapaOperativoMandoInner.tsx, UnidadTerrenoDrawer.tsx y useMapaEncargado.ts.	Regex Unicode Extended_Pictographic y createIncidenteMapaIconHtml / createUnidadTerrenoIconHtml	Cero emojis Unicode en fuentes H19; todos los marcadores y controles renderizan SVG vectoriales de lucide-react.	Comprobación Unicode OK en los 5 archivos principales; expect(incHtml).toContain('<svg') aprobado.	APROBADO	13/12/2026 22:32	N/A	feat(mapa): implementar mapa interactivo territorial para encargado (H19)
CP-H19-WEB-07	Sanitización anti-XSS (escapeHtml) y codificación encodeURIComponent en popups HTML de Leaflet	Seguridad / XSS	Componente	Crítica	Eventos o unidades con payloads maliciosos script, onerror= o comillas en atributos href / data-*.	<img src=x onerror=alert(1)>, <script>alert("xss")</script>, ID 'rec-1" onclick="alert(1)'	Todo texto interpolado en popups se escapa a entidades HTML (&lt;, &gt;, &quot;) y las URLs se codifican con encodeURIComponent.	Verificado en MapaOperativoMandoInner.test.tsx (7/7 passing) e inspección de mapaIconHelpers.ts.	APROBADO	13/12/2026 22:32	N/A	feat(mapa): implementar mapa interactivo territorial para encargado (H19)
CP-H19-WEB-08	Controles de zoom de Leaflet, centrado en coordenadas base DGRD de Valdivia (-39.8142, -73.2459, zoom 13) y cambio en selector de delegación (CA-6)	Funcional / GIS	Componente	Alta	MapaOperativoMando renderizado con catálogo de delegaciones y callback onDelegacionChange.	Clic en botón "Centrar en Valdivia" y selección de 'del-1' en select Filtrar mapa por delegación territorial	L.map habilita zoomControl: true en VALDIVIA_CENTER; botón dispara flyTo(VALDIVIA_CENTER, 13); selector invoca onDelegacionChange('del-1').	Verificado en MapaOperativoMando.test.tsx (test 1) e inspección de MapaOperativoMandoInner.tsx (L156-L162, L755-L765).	APROBADO	13/12/2026 22:32	N/A	feat(mapa): implementar mapa interactivo territorial para encargado (H19)
CP-H19-WEB-09	Apertura de UnidadTerrenoDrawer, despliegue de información operativa, centrado y carga de ficha de Asistente Social (CA-4)	Funcional / UI	Componente	Alta	Unidad PATRULLA o ASISTENTE_SOCIAL seleccionada para abrir UnidadTerrenoDrawer.	Patrulla Patrulla Alfa y Asistente Social María Pérez con mock de obtenerAsistentesSociales	Muestra nombre, vigencia de señal, coordenadas WGS84, dispara onCentrarEnMapa, cierra con X/Escape y despliega RUT/correo/FIBE del asistente social.	Verificado en MapaOperativoMando.test.tsx (tests 3 y 4, passing).	APROBADO	13/12/2026 22:32	N/A	feat(mapa): implementar mapa interactivo territorial para encargado (H19)
CP-H19-WEB-10	Distribución radial ante marcadores superpuestos en idénticas coordenadas (aplicarDesplazamientoSuperposicion)	Usabilidad / GIS	Componente	Media	Múltiples incidentes o unidades en terreno compartiendo las mismas coordenadas WGS84.	aplicarDesplazamientoSuperposicion en MapaOperativoMandoInner.tsx (L81-L96, L220, L526)	El primer marcador conserva su posición exacta y los siguientes aplican desplazamiento radial por ángulo áureo (0.00028 grados), evitando ocultamientos.	Verificado en código de MapaOperativoMandoInner.tsx y evidencia visual en capturas 01-vista-mapa-capas.png y 02-filtro-fibe.png.	APROBADO	13/12/2026 22:32	N/A	feat(mapa): implementar mapa interactivo territorial para encargado (H19)
CP-H19-WEB-11	Control de acceso RBAC en cliente (usePuedeVerMapaEncargado) y captura de errores 401/403 en mapaService (CA-7)	Seguridad / RBAC	Hook / DAL	Crítica	Evaluación de permiso incidentes:kanban (o ADMIN) en usePermisosMando.ts y respuesta HTTP 403 en mapaService.ts.	mapaService.obtenerIncidentesMapa() con respuesta HTTP 403; useTieneAlgunPermiso(['incidentes:kanban'], true)	Deniega en fail-closed mientras auth.cargando o sin autenticación; mapaService retorna { exito: false, esForbidden: true, codigoError: 403 }.	Verificado en mapaService.test.ts (test 3), usePermisosMando.ts (L5-L38) y usePermisosMando.test.tsx (3/3 passing).	APROBADO	13/12/2026 22:32	N/A	feat(mapa): implementar mapa interactivo territorial para encargado (H19)
CP-H19-WEB-12	Verificación backend H19 en sgrai-api contra PostGIS/Redis: endpoints GeoJSON, filtros, RBAC (401/403/400/200), índices GiST y pruebas unitarias de rutas (CA-2, CA-5, CA-7)	Integración / Contrato API	Backend / BD	Crítica	PostgreSQL PostGIS (5001) y Redis (6001) activos; handlers sgrai-api ejecutados contra BD real + 3 suites Vitest de rutas H19.	Sin token, JWT callcenter@valdivia.cl, JWT encargado@valdivia.cl, ?requiereAsistenciaSocial=true, ?bbox=invalido	401 sin JWT; 403 sin incidentes:kanban; 400 con bbox=invalido; 200 FeatureCollection SRID 4326 desde PostGIS/Redis; 12/12 tests de rutas passing.	Handlers retornan 401, 403, 400 y 200 (34 incidentes, 6 FIBE, 12 patrullas); índices GiST idx_incidente_ubicacion y idx_personal_ultima_ubicacion presentes; 12/12 tests en sgrai-api.	APROBADO	13/12/2026 22:32	N/A	feat(mapa): implementar endpoints GeoJSON, sincronización de ubicación y sala mapa (H19)
CP-H19-WEB-13	Protección perimetral en src/proxy.ts para /gestion/centro-incidentes (sesión obligatoria y bloqueo a roles de terreno)	Seguridad / Routing	Middleware	Alta	Solicitudes HTTP entrantes sin cookie de sesión o con JWT de PATRULLA_VERIFICADORA / DELEGADO_CUADRILLA.	npx vitest run src/__tests__/proxy.test.ts e inspección de src/proxy.ts (L114-L143)	Usuarios no autenticados redirigen a /login?returnUrl=... y roles de terreno hacia /terreno.	Verificado en proxy.test.ts (7/7 passing) e inspección de src/proxy.ts.	APROBADO	13/12/2026 22:32	N/A	fix(recuperacion): resolver observaciones de QA para asignacion de recursos (HU-32)
CP-H19-WEB-14	Análisis estático ESLint (0 errores en módulos H19), chequeo TypeScript (0 errores), build Next.js, tipografía auto-alojada y documentación técnica/manual	Calidad / Estándares / Docs	Estático / Build	Alta	Ejecución de linters, tsc, next build, verificación next/font/google y revisión de docs/tecnica-mapa-leaflet-h19.md y docs/manuals/H19-*.	npx eslint <11 archivos H19>, rm -rf .next/types && npx next typegen && npx tsc --noEmit, npm run build, grep -rn "next/font/google" src	0 errores ESLint en archivos H19, 0 errores tsc, build 51 rutas exitoso, cero next/font/google, guía técnica y manual con 3 capturas PNG presentes.	ESLINT_H19_EXIT=0, TSC_CLEAN_EXIT=0, BUILD_EXIT=0, sin next/font/google y 3 archivos PNG válidos en docs/manuals/assets/H19-mapa-interactivo-encargado/.	APROBADO	13/12/2026 22:32	N/A	feat(mapa): implementar mapa interactivo territorial para encargado (H19)
````

---

## 5. Guía de Ejecución Paso a Paso y Evidencias Técnicas Replicables

### 5.1. Ejecución de Suites Automatizadas en Vitest (`sgrai-web`)

#### Comando 1: Ejecución filtrada por `"H19"`
```bash
npm test -- -t "H19"
```

**Resultado obtenido en consola:**
```text
 ✓ src/services/__tests__/mapaService.test.ts (4 tests) 10ms
 ✓ src/components/mando/__tests__/MapaOperativoMando.test.tsx (4 tests)

 Test Files  2 passed | 174 skipped (176)
      Tests  8 passed | 1343 skipped (1351)
   Duration  36.70s
```

#### Comando 2: Ejecución focalizada de suites de mapas, permisos, selector de vistas y proxy
```bash
npx vitest run \
  src/services/__tests__/mapaService.test.ts \
  src/components/mando/__tests__/MapaOperativoMando.test.tsx \
  src/components/mando/__tests__/MapaOperativoMandoInner.test.tsx \
  src/hooks/__tests__/usePermisosMando.test.tsx \
  src/components/mando/__tests__/KanbanViewSwitcher.test.tsx \
  src/__tests__/proxy.test.ts
```

**Resultados individuales obtenidos en consola:**
- `src/services/__tests__/mapaService.test.ts`: `4/4 passed` (`10ms` / `48ms`)
- `src/components/mando/__tests__/MapaOperativoMando.test.tsx`: `4/4 passed` (`2670ms`)
- `src/components/mando/__tests__/MapaOperativoMandoInner.test.tsx`: `7/7 passed` (`153ms`)
- `src/hooks/__tests__/usePermisosMando.test.tsx`: `3/3 passed` (`15ms`)
- `src/components/mando/__tests__/KanbanViewSwitcher.test.tsx`: `6/6 passed` (`197ms`)
- `src/__tests__/proxy.test.ts`: `7/7 passed` (`17ms`)

#### Comando 3: Ejecución completa de la suite del repositorio (detección de `BUG-H19-WEB-02`)
```bash
npm test
```

**Resultado obtenido en consola:**
```text
 FAIL  src/components/mando/__tests__/KanbanBoard.rechazo.test.tsx > KanbanBoard — Reacción a rechazo de cuadrilla y liberación en mapa (BUG-H41-WEB-03 / WEB-06) > despliega Toast de advertencia ante mision:rechazada y limpia misionActiva cuando cuadrilla:actualizada pasa a DISPONIBLE
Error: [vitest] No "usePuedeVerMapaEncargado" export is defined on the "@/hooks/usePermisosMando" mock. Did you forget to return it from "vi.mock"?

 FAIL  src/components/mando/__tests__/MapaOperativoMando.telemetria.test.tsx (5 tests | 5 failed)
Error: [vitest] No "usePuedeVerMapaEncargado" export is defined on the "@/hooks/usePermisosMando" mock. Did you forget to return it from "vi.mock"?

 Test Files  2 failed | 174 passed (176)
      Tests  6 failed | 1345 passed (1351)
   Duration  45.77s
```

---

### 5.2. Verificación Estática, Tipado TypeScript, Build de Producción y Compatibilidad Git

#### Comando 4: Análisis estático ESLint sobre módulos de HU-19 y repositorio completo
```bash
npx eslint \
  src/types/mapa.ts \
  src/services/mapaService.ts \
  src/services/__tests__/mapaService.test.ts \
  src/hooks/useMapaEncargado.ts \
  src/hooks/usePermisosMando.ts \
  src/components/mando/MapaOperativoMando.tsx \
  src/components/mando/MapaOperativoMandoInner.tsx \
  src/components/mando/mapaIconHelpers.ts \
  src/components/mando/drawer/UnidadTerrenoDrawer.tsx \
  src/components/mando/KanbanBoard.tsx \
  src/components/mando/__tests__/MapaOperativoMando.test.tsx
```
**Resultado obtenido:** `Exit code: 0` (`0` errores, `0` warnings).

```bash
npm run lint
```
**Resultado obtenido:** `Exit code: 0` (`0` errores, `5` warnings preexistentes en `src/components/mando/drawer/IncidenteMisionesSection.tsx` líneas `17:3` y `131:9`, y `src/hooks/__tests__/useIncidentesKanban.test.ts` líneas `9:8`, `10:8` y `11:8`).

#### Comando 5: Verificación de fuentes institucionales (`AGENTS.md`), TypeScript y Build Next.js
```bash
grep -rn "next/font/google" src || echo "OK: sin Google Fonts"
rm -rf .next/types && npx next typegen && npx tsc --noEmit
npm run build
```
**Resultados obtenidos:**
- `OK: sin Google Fonts`
- `TSC_CLEAN_EXIT=0` (`0` errores en TypeScript tras regenerar `.next/types`)
- `BUILD_EXIT=0` (`51` rutas compiladas en Next.js 16.3.4 sin errores SSR de Leaflet)

#### Comando 6: Simulación de merge contra `develop` (`BUG-H19-WEB-01`)
```bash
git merge-tree --write-tree develop HEAD
```
**Resultado obtenido:** `MERGE_EXIT=1` con conflictos de fusión en `7` archivos:
- `src/components/mando/IncidenteDetalleDrawer.tsx`
- `src/components/mando/KanbanBoard.tsx`
- `src/components/mando/MapaOperativoMando.module.css` (`agregar/agregar`)
- `src/components/mando/MapaOperativoMando.tsx`
- `src/components/mando/MapaOperativoMandoInner.tsx`
- `src/components/mando/mision/MisionDetalleModal.tsx`
- `src/types/api-generated.d.ts`

---

### 5.3. Validación Backend GeoJSON, RBAC y Base de Datos PostGIS (`sgrai-api`)

#### Comando 7: Suites unitarias de rutas H19 en `sgrai-api`
```bash
npm --prefix /home/ds2fery/Documentos/Proyecto/sgrai-uach/api test -- \
  src/app/api/incidentes/mapa/__tests__/route.test.ts \
  src/app/api/recursos/terreno/mapa/__tests__/route.test.ts \
  src/app/api/personal/ubicacion/__tests__/route.test.ts
```

**Resultado obtenido:**
```text
 ✓ src/app/api/personal/ubicacion/__tests__/route.test.ts (4 tests) 22ms
 ✓ src/app/api/recursos/terreno/mapa/__tests__/route.test.ts (4 tests) 23ms
 ✓ src/app/api/incidentes/mapa/__tests__/route.test.ts (4 tests) 26ms

 Test Files  3 passed (3)
      Tests  12 passed (12)
```

#### Comando 8: Comandos cURL equivalentes de contrato HTTP y verificación directa contra PostGIS/Redis en vivo

> Nota de entorno: Durante la ejecución en este entorno local, el puerto estándar `http://localhost:3001` no contaba con el servidor HTTP de `sgrai-api` levantado (`ECONNREFUSED`), por lo que la validación en vivo de los handlers App Router (`/api/incidentes/mapa`, `/api/recursos/terreno/mapa`, `/openapi.json` y `/api/seguridad/login`) se ejecutó directamente mediante `tsx` contra la instancia PostgreSQL/PostGIS (`localhost:5001`) y Redis (`localhost:6001`) activas.

**Comandos cURL de referencia para entorno con `sgrai-api` activo en `http://localhost:3001`:**
```bash
# 1. Autenticación Encargado y Call Center
TOKEN_ENC=$(curl -sS -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"encargado@valdivia.cl","password":"Valdivia2026!"}' | node -e "const r=JSON.parse(require('fs').readFileSync(0,'utf8'));console.log(r.data.token)")

TOKEN_CC=$(curl -sS -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"callcenter@valdivia.cl","password":"Valdivia2026!"}' | node -e "const r=JSON.parse(require('fs').readFileSync(0,'utf8'));console.log(r.data.token)")

# 2. Control RBAC: 401 sin token y 403 sin permiso incidentes:kanban
curl -sS -w "\nHTTP:%{http_code}\n" "http://localhost:3001/api/incidentes/mapa"
curl -sS -w "\nHTTP:%{http_code}\n" "http://localhost:3001/api/incidentes/mapa" \
  -H "Authorization: Bearer $TOKEN_CC"

# 3. Validación 400 bbox inválido, 200 GeoJSON incidentes y filtro FIBE
curl -sS -w "\nHTTP:%{http_code}\n" "http://localhost:3001/api/incidentes/mapa?bbox=invalido" \
  -H "Authorization: Bearer $TOKEN_ENC"
curl -sS -w "\nHTTP:%{http_code}\n" "http://localhost:3001/api/incidentes/mapa?requiereAsistenciaSocial=true" \
  -H "Authorization: Bearer $TOKEN_ENC"

# 4. GeoJSON unidades en terreno (personal.ultima_ubicacion + Redis)
curl -sS -w "\nHTTP:%{http_code}\n" "http://localhost:3001/api/recursos/terreno/mapa" \
  -H "Authorization: Bearer $TOKEN_ENC"
```

**Respuestas reales obtenidas desde los handlers de `sgrai-api` contra PostGIS/Redis en vivo:**

- `GET /api/incidentes/mapa` (sin token — `401`):
```json
{
  "message": "Se requiere cabecera de autenticación Authorization: Bearer <token>."
}
```

- `GET /api/incidentes/mapa` (token `callcenter@valdivia.cl` — `403`):
```json
{
  "message": "No cuenta con el permiso requerido: incidentes:kanban"
}
```

- `GET /api/incidentes/mapa?bbox=invalido` (token `encargado@valdivia.cl` — `400`):
```json
{
  "message": "Parámetros de consulta inválidos para el mapa de incidentes.",
  "errors": [
    {
      "campo": "bbox",
      "mensaje": "El parámetro bbox debe tener el formato 'minLng,minLat,maxLng,maxLat'."
    }
  ]
}
```

- `GET /api/incidentes/mapa` (token `encargado@valdivia.cl` — `200`, `metadata: { total: 34, srid: 4326 }`):
```json
{
  "type": "Feature",
  "id": "f4130000-0000-4000-8000-000000000003",
  "geometry": {
    "type": "Point",
    "coordinates": [-73.375, -39.859]
  },
  "properties": {
    "id": "f4130000-0000-4000-8000-000000000003",
    "folio": "FOL-H41-0003",
    "codigo": "INC-H41-QA-003",
    "tipoAfectacion": "Inundación",
    "prioridad": "MEDIA",
    "estado": "REPORTADO",
    "direccionTexto": "Ruta T-350 Km 8, Camino a Niebla, Valdivia",
    "requiereAsistenciaSocial": false,
    "delegacionId": "30000000-0000-4000-8000-000000000003",
    "delegacionNombre": "Delegación Municipal Costa",
    "misionActivaId": null,
    "creadoEn": "2026-11-26T19:51:19.590Z"
  }
}
```

- `GET /api/incidentes/mapa?requiereAsistenciaSocial=true` (token `encargado@valdivia.cl` — `200`): `metadata: { "total": 6, "srid": 4326 }`.

- `GET /api/recursos/terreno/mapa` (token `encargado@valdivia.cl` — `200`, `metadata: { total: 12, srid: 4326 }`, muestra):
```json
{
  "type": "Feature",
  "id": "f1000000-0000-4000-8000-000000000010",
  "geometry": {
    "type": "Point",
    "coordinates": [-73.24589, -39.81422]
  },
  "properties": {
    "id": "f1000000-0000-4000-8000-000000000010",
    "personalId": "88fde7fc-3590-4f85-9116-cc8c0b956c84",
    "usuarioId": "d1000000-0000-4000-8000-000000000001",
    "tipoUnidad": "PATRULLA",
    "nombre": "Patrulla Rápida Las Ánimas",
    "codigo": "PV-NORTE-01",
    "estado": "DISPONIBLE",
    "delegacionId": "30000000-0000-4000-8000-000000000001",
    "delegacionNombre": "Delegación Municipal Norte",
    "misionActivaId": "247be4dd-a0b8-490f-8d66-4de1144ddd02",
    "ultimaActualizacionUbicacion": "2026-11-24T15:00:00.000Z",
    "ubicacionReciente": false
  }
}
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (HU-19)

| Criterio de Aceptación (CA) | Casos de Prueba Vinculados | Estado QA | Evidencia Verificada y Observaciones |
| :--- | :--- | :---: | :--- |
| **CA-1:** Proveer vista de mapa interactivo Leaflet en `/gestion/centro-incidentes` con selector de vista (Kanban vs Mapa). | `CP-H19-WEB-01`, `CP-H19-WEB-02`, `BUG-H19-WEB-01`, `BUG-H19-WEB-05` | **Parcial (Observado)** | `KanbanViewSwitcher` conmuta entre Kanban y Mapa con `?vista=mapa` y carga dinámica `ssr: false`; sin embargo, `?tab=mapa` documentado en el manual no activa la pestaña y `KanbanBoard.tsx` presenta regresión de HU-25 y conflictos con `develop`. |
| **CA-2:** Renderizar 5 capas independientes y conmutables (`Incidentes activos`, `Patrullas`, `Cuadrillas`, `Asistentes Sociales`, filtro destacado `requiere_asistencia_social = true`). | `CP-H19-WEB-03`, `CP-H19-WEB-05`, `CP-H19-WEB-12`, `BUG-H19-WEB-02`, `BUG-H19-WEB-05` | **Parcial (Observado)** | Los 5 controles de capa se renderizan y el backend filtra correctamente; sin embargo, `MapaOperativoMandoInner` duplica marcadores de patrullas/cuadrillas con `telemetriaLayer` y faltan pruebas de conmutación de capas y rendimiento `> 100` marcadores. |
| **CA-3:** Pines y marcadores diferenciados usando iconografía SVG de `lucide-react` y paleta institucional, prohibiendo emojis. | `CP-H19-WEB-06`, `BUG-H19-WEB-04` | **No Cumple (Observado)** | Se utiliza `lucide-react` sin emojis; no obstante, `PRIORITY_VISUAL_MAP` asigna `#D32F2F` a todas las prioridades y `createUnidadTerrenoIconHtml` mantiene `opacity: 1` sin atenuar unidades con señal `> 30 min` (con falso positivo en test). |
| **CA-4:** Al hacer clic en un pin de incidente o unidad en terreno, abrir popup o drawer lateral con resumen y acción rápida (`Asignar patrulla`, `Ver detalle`). | `CP-H19-WEB-07`, `CP-H19-WEB-09`, `BUG-H19-WEB-02`, `BUG-H19-WEB-03`, `BUG-H19-WEB-04` | **No Cumple (Observado)** | `UnidadTerrenoDrawer` y popups sanitizados funcionan para incidentes y asistentes; sin embargo, el botón `'Asignar patrulla'` viola regla ICS (`VERIFICANDO` / `misionActivaId !== null`), falla cuando el incidente no está en página 1 de Kanban, la doble capa de telemetría tapa el clic de unidad y se exponen enums crudos (`DISPONIBLE`, `en_mision`). |
| **CA-5:** Consumir ubicación desde `personal.ultima_ubicacion` y actualizar en tiempo real mediante sala WebSocket `mapa`. | `CP-H19-WEB-12`, `BUG-H19-WEB-02` | **Parcial (Observado)** | `GET /api/recursos/terreno/mapa` consulta `personal.ultima_ubicacion` + Redis; sin embargo, `useMapaEncargado` y `useMapaTelemetria` descoordinan `join`/`leave` de sala `'mapa'`, el primero carece de tests unitarios y se eliminaron los controles/tests HU-70. |
| **CA-6:** Controles de zoom, botón centrar en Valdivia (coordenadas base DGRD) y filtro rápido por delegación territorial. | `CP-H19-WEB-08`, `CP-H19-WEB-10`, `BUG-H19-WEB-05` | **Parcial (Observado)** | Zoom, botón `"Centrar en Valdivia"` (`-39.8142, -73.2459`) y selector de delegación operan sobre endpoints GeoJSON; no obstante, el filtro de delegación no acota capas de prevención, recuperación ni telemetría. |
| **CA-7:** Acceso protegido por permiso RBAC `incidentes:kanban` o acceso de Encargado. | `CP-H19-WEB-11`, `CP-H19-WEB-12`, `CP-H19-WEB-13` | **Cumple** | Validado en cliente (`usePuedeVerMapaEncargado`), en `src/proxy.ts` (`7/7` tests) y en endpoints API (`401` sin JWT y `403` sin `incidentes:kanban`). |
