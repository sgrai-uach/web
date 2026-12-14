# Informe de Auditoría Técnica y Casos de Prueba QA — HU-19: Mapa Interactivo Territorial del Encargado (Frontend / Web)

> **Documento Oficial de Aseguramiento de Calidad (QA) — Frontend Web**  
> **Proyecto:** Sistema de Gestión de Recursos para Atención de Incidentes (SGRAI) — Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia.  
> **Módulo:** Centro de Mando / Gestión de Incidentes (`/gestion/centro-incidentes`).  
> **Historia de Usuario:** HU-19 — *"Como Encargado Quiero tener una visión cartográfica interactiva con capas conmutables de incidentes, patrullas, cuadrillas y asistentes sociales en terreno Para obtener conciencia situacional territorial completa y asignar de forma óptima cada emergencia según la proximidad geográfica de los recursos."*  
> **Repositorio Auditado:** `sgrai-web` (`feature/H19-mapa-interactivo-encargado`).  
> **Desarrollador Asignado:** Mayra Carrillo (`@MayraCarrillo`).  
> **Auditor Técnico:** Aseguramiento de Calidad SGRAI.  
> **Stack Evaluado:** Next.js 16.3.4 (App Router, Webpack) + React 19.2.8 + TypeScript 5 + Leaflet + OpenStreetMap + `lucide-react` + `openapi-fetch` + Socket.io Client + CSS Modules + Vitest v3.2.7 + Testing Library.  
> **Commit Evaluado en Rama (Re-Test):** `merge: integrar origin/develop y corregir observaciones QA H19`  
> **Fecha de Ejecución Inicial:** `13/12/2026 22:32`  
> **Fecha de Re-Test:** `14/12/2026 02:35`  
> **Estado de Certificación QA:** `APROBADO — APTO PARA MERGE (5/5 DEFECTOS CORREGIDOS, 19/19 CASOS APROBADOS)`

---

## 1. Resumen Ejecutivo de Auditoría Técnica y Re-Test

Se ejecutó la auditoría técnica completa y el ciclo formal de **Re-Test** para la historia de usuario **HU-19** sobre la rama `feature/H19-mapa-interactivo-encargado` tras la integración de `origin/develop` y los ajustes correctivos registrados en `merge: integrar origin/develop y corregir observaciones QA H19` (en conjunto con la sincronización backend `merge(develop): sincronizar origin/develop y corregir hallazgos QA (BUG-H19-API-01..07)`).

Todos los defectos identificados en la revisión inicial (`BUG-H19-WEB-01` a `BUG-H19-WEB-05`) fueron subsanados y verificados sin regresiones en funcionalidades previas (`HU-23`, `HU-25`, `HU-40`, `HU-41`, `HU-47`, `HU-49`, `HU-62`, `HU-70`, `HU-75`, `HU-77`):

1. **Integración limpia con `develop` y preservación de flujos previos (`BUG-H19-WEB-01`):** `git merge-tree --write-tree origin/develop HEAD` finaliza con código `0` (`0` conflictos) tanto en `sgrai-web` como en `sgrai-api`. `KanbanBoard.tsx` conserva el flujo de derivación a Asistencia Social (`ModalDerivarAsistenciaSocial`, `usePuedeDerivarAsistenciaSocial`), la carga inicial de cuadrillas (`useEffect(() => cargarCuadrillas())`), los callbacks `onVerEnMapaHito` y `onUbicarEnMapa` en `IncidenteDetalleDrawer` y `MisionDetalleModal`, y `mapaService.obtenerIncidentesMapa` soporta de manera unificada respuestas GeoJSON (`features`) y formato estándar HU-49 (`{ data, meta }`).
2. **Estabilidad total de la suite Vitest, barra HU-70, deduplicación de marcadores y sala `'mapa'` (`BUG-H19-WEB-02`):** `npm test` aprueba el `100%` de la suite global (**196 archivos, 1553 pruebas passing**), restaurando `KanbanBoard.rechazo.test.tsx` (`1/1`) y `MapaOperativoMando.telemetria.test.tsx` (`6/6`). `MapaOperativoMando.tsx` preserva la barra de telemetría GPS HU-70 y el banner de hito HU-23; `MapaOperativoMandoInner.tsx` deduplica marcadores de patrullas/cuadrillas mediante `clavesPresentesEnGeoJson`; `useMapaEncargado.ts` y `useMapaTelemetria.ts` coordinan suscripción/desuscripción y `onJoinAck` de la sala `'mapa'` mediante `roomManager.ts` (`2/2` tests); y `src/hooks/__tests__/useMapaEncargado.test.ts` incorpora cobertura unitaria (`3/3` tests).
3. **Regla de negocio ICS en `'Asignar patrulla'` desde el mapa (`BUG-H19-WEB-03`):** `createIncidenteMapaPopupHtml` restringe el botón `'Asignar patrulla'` estrictamente a `puedeAsignar && inc.estado === 'REPORTADO' && !inc.misionActivaId` e indica `Confirmación pendiente` cuando existe misión activa sin confirmar. `KanbanBoard.tsx` resuelve la apertura de `AsignarPatrullaModal` utilizando el feature GeoJSON del mapa o `obtenerDetalleIncidente(incId, userId)` cuando el incidente no está en la página actual del tablero.
4. **Diferenciación visual de prioridades, atenuación por señal antigua y humanización de estados (`BUG-H19-WEB-04`):** `PRIORITY_VISUAL_MAP` asigna colores diferenciados (`CRITICA`: `#D32F2F`, `ALTA`: `#E65100`, `MEDIA`: `#1B6F7D`, `BAJA`: `#5F676E`); `createUnidadTerrenoIconHtml` atenúa unidades con `ubicacionReciente === false` (`opacity: 0.58`, borde `dashed`, `border-radius: 0px`); popups y `UnidadTerrenoDrawer` aplican `formatearEstado(...)` (`Disponible`, `En misión`) y búsqueda por nombre en `obtenerAsistentesSociales`.
5. **Compatibilidad `?tab=mapa`, filtro por delegación en capas operativas y cobertura de pruebas (`BUG-H19-WEB-05`):** `KanbanBoard.tsx` activa la pestaña Mapa Operativo tanto con `?tab=mapa` como con `?vista=mapa`; `MapaOperativoMando.tsx` acota por `delegacionActiva` las capas de unidades en terreno, prevención y recuperación; y `MapaOperativoMando.test.tsx` (`6/6`) valida conmutación individual de los 5 checkboxes H19, colores/atenuación, reglas ICS y renderizado simultáneo de `110` marcadores sin errores.

| Métrica de Calidad | Auditoría Inicial (`13/12/2026 22:32`) | Re-Test Final (`14/12/2026 02:35`) | Observaciones |
| :--- | :--- | :--- | :--- |
| **Total de Ítems Evaluados en Matriz** | **19** (`5` Defectos + `14` Casos) | **19** (`5` Defectos Corregidos + `14` Casos) | **19/19 Aprobados (`100%`)** |
| **Defectos Abiertos (`ABIERTO`)** | **5** (`2` Críticos, `2` Altos, `1` Medio) | **0** | `BUG-H19-WEB-01..05` verificados como corregidos |
| **Casos Aprobados (`APROBADO`)** | **14 / 19 (`73.7%`)** | **19 / 19 (`100.0%`)** | Cumplimiento íntegro de CA-1 a CA-7 |
| **Suite Filtrada Vitest (`npm test -- -t "H19"`)** | `2 passed \| 174 skipped (176)` (`8/8`) | `3 passed \| 193 skipped (196)` (`13/13`) | `MapaOperativoMando.test.tsx` (`6`), `useMapaEncargado.test.ts` (`3`), `mapaService.test.ts` (`4`) |
| **Suite Global `sgrai-web` (`npm test`)** | `2 failed \| 174 passed (176)` (`6` fallos) | **`196 passed (196)` (`1553 passed`)** | Cero regresiones en HU-25, HU-41, HU-49, HU-70 y seguridad |
| **Análisis Estático ESLint (`npx eslint` + `npm run lint`)** | `0` errores módulos H19 (`5` warnings previos globales) | **`0` errores, `0` warnings (`Exit code: 0`)** | Tanto en los 14 archivos H19 como en todo el repositorio |
| **Chequeo TypeScript (`npx next typegen && npx tsc --noEmit`)** | `0` errores (`Exit code: 0`) | **`0` errores (`Exit code: 0`)** | Regeneración completa de `.next/types` aprobada |
| **Compilación Producción (`npm run build`)** | Exitosa (`BUILD_EXIT=0`, `51` rutas) | **Exitosa (`BUILD_EXIT=0`, `53` rutas)** | Next.js 16.3.4 sin errores SSR de Leaflet ni `next/font/google` |
| **Compatibilidad Merge vs `origin/develop`** | Conflicto (`MERGE_EXIT=1`, `7` archivos) | **Sin conflictos (`MERGE_EXIT=0`)** | Verificado con `git merge-tree --write-tree` en `web` y `api` |
| **Pruebas Backend H19 (`sgrai-api` rutas/esquemas + DB)** | `12/12` (`3` suites) + Handlers en vivo OK | **`17/17` (`4` suites H19)** + Handlers en vivo OK | `401`/`403`/`400`/`200` GeoJSON/estándar verificados contra PostGIS + Redis |

---

## 2. Registro Técnico de Defectos Detectados y Verificación en Re-Test

| ID Defecto | Descripción Resumida del Defecto | Severidad | Módulo / Archivo Afectado | Fecha Hallazgo | Estado | Solución / Commit | Fecha Re-Test | Dictamen QA |
|---|---|:---:|---|:---:|:---:|---|:---:|---|
| `BUG-H19-WEB-01` | **Regresión de HU-25 y carga de cuadrillas en `KanbanBoard.tsx`, props huérfanas `onUbicarEnMapa` y conflictos de merge con `develop` (incluyendo colisión `/api/incidentes/mapa` vs HU-49):** Se habían suprimido `ModalDerivarAsistenciaSocial`, `useEffect(cargarCuadrillas)` y callbacks de ubicación en mapa; `git merge-tree` fallaba con `7` archivos en conflicto. | Crítica | `src/components/mando/KanbanBoard.tsx`<br>`src/components/mando/IncidenteDetalleDrawer.tsx`<br>`src/components/mando/mision/MisionDetalleModal.tsx`<br>`src/services/mapaService.ts`<br>`src/types/mapa.ts` | 13/12/2026 22:32 | `APROBADO` | `merge: integrar origin/develop y corregir observaciones QA H19` | 14/12/2026 02:35 | **Corregido y verificado:** `git merge-tree` exit `0` en `web` y `api`; HU-25 (`FlujoDerivacionSocialPostIncidente` `1/1`, `ModalDerivarAsistenciaSocial` `4/4`) y `mapaService` dual GeoJSON/HU-49 operando sin regresiones. |
| `BUG-H19-WEB-02` | **Fallo en suite Vitest (`6` tests), regresión de controles HU-70, duplicación de marcadores Patrulla/Cuadrilla y desincronización de sala `'mapa'`:** `KanbanBoard.rechazo.test.tsx` y `MapaOperativoMando.telemetria.test.tsx` fallaban; se habían quitado controles HU-70; `MapaOperativoMandoInner` duplicaba pines; faltaba coordinación vía `roomManager.ts` y tests de `useMapaEncargado.ts`. | Crítica | `src/components/mando/MapaOperativoMando.tsx`<br>`src/components/mando/MapaOperativoMandoInner.tsx`<br>`src/hooks/useMapaEncargado.ts`<br>`src/hooks/useMapaTelemetria.ts`<br>`src/lib/socket/roomManager.ts`<br>`src/hooks/__tests__/useMapaEncargado.test.ts` | 13/12/2026 22:32 | `APROBADO` | `merge: integrar origin/develop y corregir observaciones QA H19` | 14/12/2026 02:35 | **Corregido y verificado:** `npm test` aprueba `196/196` archivos (`1553/1553` tests); `clavesPresentesEnGeoJson` evita pines duplicados; `roomManager` coordina refcounting + `onJoinAck`; `useMapaEncargado.test.ts` (`3/3`) y `MapaOperativoMando.telemetria.test.tsx` (`6/6`) aprueban. |
| `BUG-H19-WEB-03` | **Violación de regla ICS en botón `'Asignar patrulla'` desde popup de incidente y desincronización con Kanban paginado:** `createIncidenteMapaPopupHtml` habilitaba `'Asignar patrulla'` en `VERIFICANDO` o con `misionActivaId !== null`; `onAsignarPatrullaIncidente` fallaba si el incidente no estaba en `todosLosIncidentes`. | Alta | `src/components/mando/mapaIconHelpers.ts`<br>`src/components/mando/KanbanBoard.tsx` | 13/12/2026 22:32 | `APROBADO` | `merge: integrar origin/develop y corregir observaciones QA H19` | 14/12/2026 02:35 | **Corregido y verificado:** Botón limitado a `puedeAsignar && estado === 'REPORTADO' && !misionActivaId` (con etiqueta `'Confirmación pendiente'` si hay misión activa); `KanbanBoard` construye DTO desde feature o `obtenerDetalleIncidente`. |
| `BUG-H19-WEB-04` | **Ausencia de diferenciación cromática por prioridad, falta de atenuación `ubicacionReciente === false` y exposición de enums crudos en UI:** `PRIORITY_VISUAL_MAP` repetía `#D32F2F`; `createUnidadTerrenoIconHtml` mantenía `opacity: 1` (con falso positivo en test); popups y `UnidadTerrenoDrawer` mostraban `DISPONIBLE`/`en_mision` y paginaban sin búsqueda. | Alta | `src/components/mando/mapaIconHelpers.ts`<br>`src/components/mando/drawer/UnidadTerrenoDrawer.tsx`<br>`src/components/mando/__tests__/MapaOperativoMando.test.tsx` | 13/12/2026 22:32 | `APROBADO` | `merge: integrar origin/develop y corregir observaciones QA H19` | 14/12/2026 02:35 | **Corregido y verificado:** Paleta diferenciada (`#D32F2F`, `#E65100`, `#1B6F7D`, `#5F676E`); atenuación `opacity: 0.58` + borde `dashed` en señal `> 30 min`; `formatearEstado(...)` en popup y drawer; búsqueda por nombre en asistentes sociales. |
| `BUG-H19-WEB-05` | **Incompatibilidad URL (`?tab=mapa` vs `?vista=mapa`), filtrado territorial incompleto y brechas de cobertura:** `KanbanBoard` ignoraba `?tab=mapa`; filtro `delegacionId` no acotaba prevención/recuperación/telemetría; faltaban pruebas de conmutación de 5 capas y rendimiento `> 100` marcadores. | Media | `src/components/mando/KanbanBoard.tsx`<br>`src/components/mando/MapaOperativoMando.tsx`<br>`src/components/mando/__tests__/MapaOperativoMando.test.tsx` | 13/12/2026 22:32 | `APROBADO` | `merge: integrar origin/develop y corregir observaciones QA H19` | 14/12/2026 02:35 | **Corregido y verificado:** `?tab=mapa` y `?vista=mapa` soportados; `unidadesEnriquecidas`, `eventosPrevencionFiltrados` y `eventosRecuperacionFiltrados` acotados por delegación; `MapaOperativoMando.test.tsx` (`6/6`) prueba los 5 toggles y `110` marcadores simultáneos. |

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
|---|---|---|---|---|---|---|---|---|:---:|:---:|:---:|---|
| `BUG-H19-WEB-01` | Preservación de flujo HU-25, carga de cuadrillas y compatibilidad de merge con `origin/develop` en `KanbanBoard.tsx` y contrato OpenAPI | Regresión / Integración Git | Repositorio / UI | Crítica | Rama `feature/H19-mapa-interactivo-encargado` comparada frente a la base de HU-25 y `origin/develop` actual. | `git merge-tree --write-tree origin/develop HEAD`; inspección de `KanbanBoard.tsx`, `IncidenteDetalleDrawer.tsx`, `MisionDetalleModal.tsx`, `mapaService.ts` | Merge limpio (`exit 0`), preservación de `ModalDerivarAsistenciaSocial`, carga inicial de cuadrillas y soporte unificado de `/api/incidentes/mapa` (GeoJSON y HU-49). | `WEB_MERGE_TREE=0` y `API_MERGE_TREE=0` (`0` conflictos); HU-25 (`FlujoDerivacionSocialPostIncidente` `1/1` y `ModalDerivarAsistenciaSocial` `4/4`) passing; `useEffect(cargarCuadrillas)` y `onVerEnMapaHito`/`onUbicarEnMapa` restaurados. | **APROBADO** | 13/12/2026 22:32 | 14/12/2026 02:35 | merge: integrar origin/develop y corregir observaciones QA H19 |
| `BUG-H19-WEB-02` | Integridad de suite global Vitest, preservación de controles HU-70, unicidad de marcadores en mapa y coordinación de sala `'mapa'` | Regresión / Tiempo Real | Suite / Integración | Crítica | Ejecución de `npm test` e inspección de `MapaOperativoMando`, `MapaOperativoMandoInner`, `useMapaEncargado`, `useMapaTelemetria` y `roomManager`. | `npm test`; `npx vitest run src/hooks/__tests__/useMapaEncargado.test.ts src/components/mando/__tests__/MapaOperativoMando.telemetria.test.tsx src/components/mando/__tests__/KanbanBoard.rechazo.test.tsx` | `100%` de pruebas pasando sin regresiones en HU-70/HU-41, un único marcador por unidad activa y gestión centralizada de sala `'mapa'`. | `196/196` suites (`1553/1553` tests) passing en `npm test`; `clavesPresentesEnGeoJson` evita duplicados; `roomManager` coordina refcounting + `onJoinAck`; `useMapaEncargado.test.ts` (`3/3`), `MapaOperativoMando.telemetria.test.tsx` (`6/6`) y `KanbanBoard.rechazo.test.tsx` (`1/1`) passing. | **APROBADO** | 13/12/2026 22:32 | 14/12/2026 02:35 | merge: integrar origin/develop y corregir observaciones QA H19 |
| `BUG-H19-WEB-03` | Cumplimiento de regla de negocio ICS y disponibilidad en botón `'Asignar patrulla'` desde popup de incidente en el mapa (CA-4) | Regla de Negocio / UI | Componente / Integración | Alta | Incidente en estado `VERIFICANDO` o `REPORTADO` con `misionActivaId !== null`, o incidente fuera de la página actual de Kanban. | `estado: 'VERIFICANDO'`, `estado: 'REPORTADO'` con y sin `misionActivaId` en `createIncidenteMapaPopupHtml`; flujo `onAsignarPatrullaIncidente` en `KanbanBoard.tsx` | El botón `'Asignar patrulla'` solo se muestra si `puedeAsignar && estado === 'REPORTADO' && !misionActivaId`; al pulsar abre `AsignarPatrullaModal` aunque no esté en página 1 de Kanban. | Validado en `MapaOperativoMando.test.tsx` (test 3, `6/6` passing): oculta `'Asignar patrulla'` y muestra `'Confirmación pendiente'` cuando hay misión activa; `KanbanBoard` resuelve vía feature GeoJSON o `obtenerDetalleIncidente`. | **APROBADO** | 13/12/2026 22:32 | 14/12/2026 02:35 | merge: integrar origin/develop y corregir observaciones QA H19 |
| `BUG-H19-WEB-04` | Diferenciación cromática de prioridades, atenuación visual con señal `> 30 min` y formateo legible de estados en popups/drawer (CA-3, CA-4) | Estándares UI / Usabilidad | Componente / Unitario | Alta | Pines de incidentes de distintas prioridades, unidad con `ubicacionReciente: false` y unidad en estado `DISPONIBLE` / `EN_MISION`. | `createIncidenteMapaIconHtml` (`CRITICA`/`ALTA`/`MEDIA`/`BAJA`), `createUnidadTerrenoIconHtml({ ubicacionReciente: false })`, `UnidadTerrenoDrawer` con `busqueda` | Colores diferenciados por prioridad; `opacity: 0.58` y borde `dashed` (`border-radius: 0px`) si `ubicacionReciente === false`; estados formateados con `formatearEstado`. | Validado en `MapaOperativoMando.test.tsx` (tests 2, 3, 4 y 5): colores `#D32F2F`, `#E65100`, `#1B6F7D`, `#5F676E`; señal `> 30 min` con `opacity: 0.58` y `dashed`; estados renderizados como `Disponible` y búsqueda de asistente social por nombre. | **APROBADO** | 13/12/2026 22:32 | 14/12/2026 02:35 | merge: integrar origin/develop y corregir observaciones QA H19 |
| `BUG-H19-WEB-05` | Navegación directa vía `?tab=mapa`, filtrado por delegación en todas las capas y cobertura de pruebas de `useMapaEncargado`, capas y rendimiento `> 100` pines | Funcional / Cobertura / Rendimiento | Hook / UI / Docs | Media | Acceso a `/gestion/centro-incidentes?tab=mapa`, selección de delegación territorial y ejecución de suites H19 con `110` marcadores. | URL `/gestion/centro-incidentes?tab=mapa`; selector `delegacionId`; toggle de 5 capas y render de `60` incidentes + `50` unidades en `MapaOperativoMandoInner` | `?tab=mapa` y `?vista=mapa` abren Mapa Operativo; filtro de delegación acota todas las capas; tests verdes para `useMapaEncargado`, 5 capas y `> 100` marcadores. | `KanbanBoard.tsx` soporta `tabParam === 'mapa' \|\| vistaParam === 'mapa'`; `MapaOperativoMando.tsx` filtra unidades, prevención y recuperación por `delegacionActiva`; `MapaOperativoMando.test.tsx` (`6/6`) y `useMapaEncargado.test.ts` (`3/3`) aprueban incluyendo `110` marcadores. | **APROBADO** | 13/12/2026 22:32 | 14/12/2026 02:35 | merge: integrar origin/develop y corregir observaciones QA H19 |
| `CP-H19-WEB-01` | Selector de visualización en `/gestion/centro-incidentes` (`Tablero Kanban` vs `Mapa Operativo`) y soporte de parámetro `?vista=mapa` / `?tab=mapa` (CA-1) | Funcional / UI | Componente | Crítica | Usuario Encargado autenticado con permiso `incidentes:kanban` en `/gestion/centro-incidentes`. | Render de `<KanbanViewSwitcher>` y clic en botón `Mapa Operativo`; query `?vista=mapa` o `?tab=mapa` en `KanbanBoard.tsx` | Cambia entre vistas sin recargar página, marca `aria-pressed="true"` en la pestaña activa y sincroniza URL. | Verificado en `KanbanViewSwitcher.test.tsx` (`6/6` passing) e inspección de `KanbanBoard.tsx` (L112-L122, L125-L166). | **APROBADO** | 13/12/2026 22:32 | 14/12/2026 02:35 | merge: integrar origin/develop y corregir observaciones QA H19 |
| `CP-H19-WEB-02` | Carga dinámica SSR-safe de Leaflet mediante `next/dynamic(..., { ssr: false })` sin errores en compilación Next.js (Arquitectura / Build) | No Funcional / Build | Integración / SSR | Crítica | Ejecución de compilación de producción Next.js 16 sobre la rama actual. | `MapaOperativoMando.tsx` (L138), `MapaOperativoMandoInner.tsx`, comando `npm run build` | `leaflet` y `leaflet/dist/leaflet.css` cargan exclusivamente en cliente con fallback visual; build finaliza con código `0`. | `npm run build` exitoso (`BUILD_EXIT=0`, `53` rutas generadas sin errores `window is not defined`). | **APROBADO** | 13/12/2026 22:32 | 14/12/2026 02:35 | feat(mapa): implementar mapa interactivo territorial para encargado (H19) |
| `CP-H19-WEB-03` | Renderizado y conmutación del control de capas H19 (`Incidentes activos`, `Patrullas`, `Cuadrillas`, `Asistentes Sociales`, `Solo Ficha FIBE`) más capas operativas (CA-2) | Funcional / UI | Componente | Crítica | `MapaOperativoMando` montado con `puedeVerMapaEncargado = true` y datos mockeados de `useMapaEncargado`. | `npx vitest run src/components/mando/__tests__/MapaOperativoMando.test.tsx` | Exhibe y conmuta los 5 checkboxes H19 con contadores actualizados e invoca `setFiltrosCapas` al alternar cada capa. | Verificado en `MapaOperativoMando.test.tsx` (test 1, `6/6` passing en suite). | **APROBADO** | 13/12/2026 22:32 | 14/12/2026 02:35 | merge: integrar origin/develop y corregir observaciones QA H19 |
| `CP-H19-WEB-04` | Conversión segura de coordenadas GeoJSON `[longitud, latitud]` a Leaflet `[latitud, longitud]` y rechazo de entradas inválidas (`geoJsonCoordsToLatLng`) | Unitario / Lógica | Utilidad | Alta | Invocación de `geoJsonCoordsToLatLng` con coordenadas WGS84 válidas, `NaN`, arrays incompletos y `null`. | Inputs: `[-73.2459, -39.8142]`, `[NaN, -39.8]`, `[-73.2]`, `null` | Retorna `[-39.8142, -73.2459]` para GeoJSON válido y `null` para entradas inválidas o fuera de rango `[-90..90, -180..180]`. | Verificado en `src/services/__tests__/mapaService.test.ts` (test 1, `4/4` passing en archivo). | **APROBADO** | 13/12/2026 22:32 | 14/12/2026 02:35 | feat(mapa): implementar mapa interactivo territorial para encargado (H19) |
| `CP-H19-WEB-05` | Consumo tipado DAL de `GET /api/incidentes/mapa` (GeoJSON y formato `{ data, meta }`) y `GET /api/recursos/terreno/mapa` | Integración / Contrato OpenAPI | DAL / Servicio | Crítica | `mapaService.obtenerIncidentesMapa` y `mapaService.obtenerRecursosTerrenoMapa` invocando `apiClient.GET`. | Queries: `{ delegacionId: 'del-1', requiereAsistenciaSocial: true }` y `{ tipoUnidad: 'ASISTENTE_SOCIAL' }` | Parsea `FeatureCollection` GeoJSON y normaliza `{ data, meta }` con filtrado FIBE consistente y tipado sin errores. | Verificado en `src/services/__tests__/mapaService.test.ts` (`4/4` passing) y chequeo `tsc --noEmit` (`Exit code: 0`). | **APROBADO** | 13/12/2026 22:32 | 14/12/2026 02:35 | merge: integrar origin/develop y corregir observaciones QA H19 |
| `CP-H19-WEB-06` | Generación de iconografía SVG vía `lucide-react` y ausencia total de emojis en componentes y helpers H19 (CA-3) | Estándares / UI | Componente / Estático | Alta | Inspección de `mapaIconHelpers.ts`, `MapaOperativoMando.tsx`, `MapaOperativoMandoInner.tsx`, `UnidadTerrenoDrawer.tsx` y `useMapaEncargado.ts`. | Expresión `\p{Extended_Pictographic}` sobre `5` archivos H19 y `createIncidenteMapaIconHtml` / `createUnidadTerrenoIconHtml` | Cero emojis Unicode en fuentes H19; todos los marcadores y controles renderizan SVG vectoriales de `lucide-react`. | Resultado `OK_0_EMOJIS` en los `5` archivos principales; aserciones `<svg` aprobadas en `MapaOperativoMando.test.tsx`. | **APROBADO** | 13/12/2026 22:32 | 14/12/2026 02:35 | feat(mapa): implementar mapa interactivo territorial para encargado (H19) |
| `CP-H19-WEB-07` | Sanitización anti-XSS (`escapeHtml`) y codificación `encodeURIComponent` en popups HTML de Leaflet | Seguridad / XSS | Componente | Crítica | Eventos, hitos o unidades con payloads maliciosos `<script>`, `onerror=` o comillas en atributos `href` / `data-*`. | `<img src=x onerror=alert(1)>`, `<script>alert("xss")</script>`, ID `'rec-1" onclick="alert(1)'` | Todo texto interpolado en popups se escapa a entidades HTML (`&lt;`, `&gt;`, `&quot;`) y las URLs se codifican con `encodeURIComponent`. | Verificado en `MapaOperativoMandoInner.test.tsx` (`8/8` passing) e inspección de `mapaIconHelpers.ts`. | **APROBADO** | 13/12/2026 22:32 | 14/12/2026 02:35 | feat(mapa): implementar mapa interactivo territorial para encargado (H19) |
| `CP-H19-WEB-08` | Controles de zoom de Leaflet, centrado en coordenadas base DGRD de Valdivia (`-39.8142, -73.2459`, zoom `13`) y cambio en selector de delegación (CA-6) | Funcional / GIS | Componente | Alta | `MapaOperativoMando` renderizado con catálogo de delegaciones y callback `onDelegacionChange`. | Clic en botón `"Centrar en Valdivia"` y selección de `'del-1'` en `<select aria-label="Filtrar mapa por delegación territorial">` | `L.map` habilita `zoomControl: true` en `VALDIVIA_CENTER`; botón dispara `flyTo(VALDIVIA_CENTER, 13)`; selector invoca `onDelegacionChange('del-1')`. | Verificado en `MapaOperativoMando.test.tsx` (test 1) y líneas `L218-L220`, `L954-L956` de `MapaOperativoMandoInner.tsx`. | **APROBADO** | 13/12/2026 22:32 | 14/12/2026 02:35 | feat(mapa): implementar mapa interactivo territorial para encargado (H19) |
| `CP-H19-WEB-09` | Apertura de `UnidadTerrenoDrawer`, despliegue de información operativa formateada, centrado y carga de ficha de Asistente Social (CA-4) | Funcional / UI | Componente | Alta | Unidad `PATRULLA` o `ASISTENTE_SOCIAL` seleccionada para abrir `UnidadTerrenoDrawer`. | Patrulla `Patrulla Alfa` y Asistente Social `María Pérez` con mock de `obtenerAsistentesSociales` (`busqueda`) | Muestra nombre, estado legible, vigencia de señal, coordenadas WGS84, dispara `onCentrarEnMapa`, cierra con `X`/`Escape` y despliega RUT/correo/FIBE del asistente social. | Verificado en `MapaOperativoMando.test.tsx` (tests 4 y 5, `6/6` passing). | **APROBADO** | 13/12/2026 22:32 | 14/12/2026 02:35 | merge: integrar origin/develop y corregir observaciones QA H19 |
| `CP-H19-WEB-10` | Distribución radial ante marcadores superpuestos en idénticas coordenadas (`aplicarDesplazamientoSuperposicion`) | Usabilidad / GIS | Componente | Media | Múltiples incidentes o unidades en terreno compartiendo las mismas coordenadas WGS84. | `aplicarDesplazamientoSuperposicion` en `MapaOperativoMandoInner.tsx` (L124, L356, L595) | El primer marcador conserva su posición exacta y los siguientes aplican desplazamiento radial por ángulo áureo (`0.00028` grados), evitando ocultamientos. | Verificado en `MapaOperativoMandoInner.tsx` y capturas en `docs/manuals/assets/H19-mapa-interactivo-encargado/`. | **APROBADO** | 13/12/2026 22:32 | 14/12/2026 02:35 | feat(mapa): implementar mapa interactivo territorial para encargado (H19) |
| `CP-H19-WEB-11` | Control de acceso RBAC en cliente (`usePuedeVerMapaEncargado`) y captura de errores `401`/`403` en `mapaService` (CA-7) | Seguridad / RBAC | Hook / DAL | Crítica | Evaluación de permiso `incidentes:kanban` (o `ADMIN`) en `usePermisosMando.ts` y respuesta HTTP `403` en `mapaService.ts`. | `mapaService.obtenerIncidentesMapa()` con HTTP `403`; `useTieneAlgunPermiso(['incidentes:kanban'], true)` | Deniega en fail-closed mientras `auth.cargando` o sin autenticación; `mapaService` retorna `{ exito: false, esForbidden: true, codigoError: 403 }`. | Verificado en `mapaService.test.ts` (test 3), `usePermisosMando.ts` (L5-L38) y `usePermisosMando.test.tsx` (`4/4` passing). | **APROBADO** | 13/12/2026 22:32 | 14/12/2026 02:35 | feat(mapa): implementar mapa interactivo territorial para encargado (H19) |
| `CP-H19-WEB-12` | Verificación backend H19 en `sgrai-api` contra PostGIS/Redis: endpoints GeoJSON/estándar, filtro FIBE, RBAC (`401`/`403`/`400`/`200`), índices GiST y suites de rutas H19 (CA-2, CA-5, CA-7) | Integración / Contrato API | Backend / BD | Crítica | PostgreSQL PostGIS (`5001`) y Redis (`6001`) activos; handlers `sgrai-api` ejecutados contra BD real + `4` suites Vitest H19/mapa. | Sin token, JWT `callcenter@valdivia.cl`, JWT `encargado@valdivia.cl`, `?formato=geojson`, `?requiereAsistenciaSocial=true`, `?bbox=invalido` | `401` sin JWT; `403` sin `geolocalizacion:mapa:leer` ni `incidentes:kanban`; `400` con `bbox=invalido`; `200` SRID `4326` y `{ data, meta }`; índices GiST activos; `17/17` tests passing en suites H19. | Handlers retornan `401`, `403`, `400` y `200` (`34` incidentes GeoJSON, `6` FIBE en GeoJSON y estándar, `12` unidades en terreno); índices `idx_incidente_ubicacion` y `idx_personal_ultima_ubicacion` activos; `4/4` suites (`17/17` tests) passing. | **APROBADO** | 13/12/2026 22:32 | 14/12/2026 02:35 | merge(develop): sincronizar origin/develop y corregir hallazgos QA (BUG-H19-API-01..07) |
| `CP-H19-WEB-13` | Protección perimetral en `src/proxy.ts` para `/gestion/centro-incidentes` (sesión obligatoria, expiración JWT y bloqueo a roles de terreno) | Seguridad / Routing | Middleware | Alta | Solicitudes HTTP entrantes sin cookie de sesión, JWT expirado o JWT de `PATRULLA_VERIFICADORA` / `DELEGADO_CUADRILLA`. | `npx vitest run src/__tests__/proxy.test.ts` e inspección de `src/proxy.ts` (L113-L191) | Usuarios no autenticados o con token expirado redirigen a `/login` y roles de terreno hacia `/terreno`. | Verificado en `proxy.test.ts` (`12/12` passing) e inspección de `src/proxy.ts`. | **APROBADO** | 13/12/2026 22:32 | 14/12/2026 02:35 | fix(auth): validar expiracion JWT y rol en proxy para evitar bucle en /terreno |
| `CP-H19-WEB-14` | Análisis estático ESLint (`0` errores y `0` warnings globales), chequeo TypeScript (`0` errores), build Next.js, tipografía auto-alojada y documentación técnica/manual | Calidad / Estándares / Docs | Estático / Build | Alta | Ejecución de linters, `tsc`, `next build`, verificación `next/font/google` y revisión de `docs/architecture/capas-cartograficas.md` y `docs/manuals/H19-*`. | `npx eslint <14 archivos H19>`, `npm run lint`, `rm -rf .next/types && npx next typegen && npx tsc --noEmit`, `npm run build`, `grep -rn "next/font/google" src` | `0` errores ESLint globales, `0` errores `tsc`, build `53` rutas exitoso, cero `next/font/google`, manual H19 con `?tab=mapa` y `3` capturas PNG. | `ESLINT_H19_EXIT=0`, `FULL_LINT_EXIT=0` (`0` warnings), `TSC` `Exit code: 0`, `BUILD_EXIT=0` (`53` rutas), `OK: sin Google Fonts`, `?tab=mapa` y `?vista=mapa` alineados con `3` capturas PNG (`824K`, `852K`, `793K`). | **APROBADO** | 13/12/2026 22:32 | 14/12/2026 02:35 | merge: integrar origin/develop y corregir observaciones QA H19 |

---

## 4. Bloque TSV

````tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H19-WEB-01	Preservación de flujo HU-25, carga de cuadrillas y compatibilidad de merge con origin/develop en KanbanBoard.tsx y contrato OpenAPI	Regresión / Integración Git	Repositorio / UI	Crítica	Rama feature/H19-mapa-interactivo-encargado comparada frente a la base de HU-25 y origin/develop actual.	git merge-tree --write-tree origin/develop HEAD; inspección de KanbanBoard.tsx, IncidenteDetalleDrawer.tsx, MisionDetalleModal.tsx, mapaService.ts	Merge limpio (exit 0), preservación de ModalDerivarAsistenciaSocial, carga inicial de cuadrillas y soporte unificado de /api/incidentes/mapa (GeoJSON y HU-49).	WEB_MERGE_TREE=0 y API_MERGE_TREE=0 (0 conflictos); HU-25 (FlujoDerivacionSocialPostIncidente 1/1 y ModalDerivarAsistenciaSocial 4/4) passing; useEffect(cargarCuadrillas) y onVerEnMapaHito/onUbicarEnMapa restaurados.	APROBADO	13/12/2026 22:32	14/12/2026 02:35	merge: integrar origin/develop y corregir observaciones QA H19
BUG-H19-WEB-02	Integridad de suite global Vitest, preservación de controles HU-70, unicidad de marcadores en mapa y coordinación de sala 'mapa'	Regresión / Tiempo Real	Suite / Integración	Crítica	Ejecución de npm test e inspección de MapaOperativoMando, MapaOperativoMandoInner, useMapaEncargado, useMapaTelemetria y roomManager.	npm test; npx vitest run src/hooks/__tests__/useMapaEncargado.test.ts src/components/mando/__tests__/MapaOperativoMando.telemetria.test.tsx src/components/mando/__tests__/KanbanBoard.rechazo.test.tsx	100% de pruebas pasando sin regresiones en HU-70/HU-41, un único marcador por unidad activa y gestión centralizada de sala 'mapa'.	196/196 suites (1553/1553 tests) passing en npm test; clavesPresentesEnGeoJson evita duplicados; roomManager coordina refcounting + onJoinAck; useMapaEncargado.test.ts (3/3), MapaOperativoMando.telemetria.test.tsx (6/6) y KanbanBoard.rechazo.test.tsx (1/1) passing.	APROBADO	13/12/2026 22:32	14/12/2026 02:35	merge: integrar origin/develop y corregir observaciones QA H19
BUG-H19-WEB-03	Cumplimiento de regla de negocio ICS y disponibilidad en botón 'Asignar patrulla' desde popup de incidente en el mapa (CA-4)	Regla de Negocio / UI	Componente / Integración	Alta	Incidente en estado VERIFICANDO o REPORTADO con misionActivaId !== null, o incidente fuera de la página actual de Kanban.	estado: 'VERIFICANDO', estado: 'REPORTADO' con y sin misionActivaId en createIncidenteMapaPopupHtml; flujo onAsignarPatrullaIncidente en KanbanBoard.tsx	El botón 'Asignar patrulla' solo se muestra si puedeAsignar && estado === 'REPORTADO' && !misionActivaId; al pulsar abre AsignarPatrullaModal aunque no esté en página 1 de Kanban.	Validado en MapaOperativoMando.test.tsx (test 3, 6/6 passing): oculta 'Asignar patrulla' y muestra 'Confirmación pendiente' cuando hay misión activa; KanbanBoard resuelve vía feature GeoJSON o obtenerDetalleIncidente.	APROBADO	13/12/2026 22:32	14/12/2026 02:35	merge: integrar origin/develop y corregir observaciones QA H19
BUG-H19-WEB-04	Diferenciación cromática de prioridades, atenuación visual con señal > 30 min y formateo legible de estados en popups/drawer (CA-3, CA-4)	Estándares UI / Usabilidad	Componente / Unitario	Alta	Pines de incidentes de distintas prioridades, unidad con ubicacionReciente: false y unidad en estado DISPONIBLE / EN_MISION.	createIncidenteMapaIconHtml (CRITICA/ALTA/MEDIA/BAJA), createUnidadTerrenoIconHtml({ ubicacionReciente: false }), UnidadTerrenoDrawer con busqueda	Colores diferenciados por prioridad; opacity: 0.58 y borde dashed (border-radius: 0px) si ubicacionReciente === false; estados formateados con formatearEstado.	Validado en MapaOperativoMando.test.tsx (tests 2, 3, 4 y 5): colores #D32F2F, #E65100, #1B6F7D, #5F676E; señal > 30 min con opacity: 0.58 y dashed; estados renderizados como Disponible y búsqueda de asistente social por nombre.	APROBADO	13/12/2026 22:32	14/12/2026 02:35	merge: integrar origin/develop y corregir observaciones QA H19
BUG-H19-WEB-05	Navegación directa vía ?tab=mapa, filtrado por delegación en todas las capas y cobertura de pruebas de useMapaEncargado, capas y rendimiento > 100 pines	Funcional / Cobertura / Rendimiento	Hook / UI / Docs	Media	Acceso a /gestion/centro-incidentes?tab=mapa, selección de delegación territorial y ejecución de suites H19 con 110 marcadores.	URL /gestion/centro-incidentes?tab=mapa; selector delegacionId; toggle de 5 capas y render de 60 incidentes + 50 unidades en MapaOperativoMandoInner	?tab=mapa y ?vista=mapa abren Mapa Operativo; filtro de delegación acota todas las capas; tests verdes para useMapaEncargado, 5 capas y > 100 marcadores.	KanbanBoard.tsx soporta tabParam === 'mapa' || vistaParam === 'mapa'; MapaOperativoMando.tsx filtra unidades, prevención y recuperación por delegacionActiva; MapaOperativoMando.test.tsx (6/6) y useMapaEncargado.test.ts (3/3) aprueban incluyendo 110 marcadores.	APROBADO	13/12/2026 22:32	14/12/2026 02:35	merge: integrar origin/develop y corregir observaciones QA H19
CP-H19-WEB-01	Selector de visualización en /gestion/centro-incidentes (Tablero Kanban vs Mapa Operativo) y soporte de parámetro ?vista=mapa / ?tab=mapa (CA-1)	Funcional / UI	Componente	Crítica	Usuario Encargado autenticado con permiso incidentes:kanban en /gestion/centro-incidentes.	Render de KanbanViewSwitcher y clic en botón Mapa Operativo; query ?vista=mapa o ?tab=mapa en KanbanBoard.tsx	Cambia entre vistas sin recargar página, marca aria-pressed="true" en la pestaña activa y sincroniza URL.	Verificado en KanbanViewSwitcher.test.tsx (6/6 passing) e inspección de KanbanBoard.tsx (L112-L122, L125-L166).	APROBADO	13/12/2026 22:32	14/12/2026 02:35	merge: integrar origin/develop y corregir observaciones QA H19
CP-H19-WEB-02	Carga dinámica SSR-safe de Leaflet mediante next/dynamic(..., { ssr: false }) sin errores en compilación Next.js (Arquitectura / Build)	No Funcional / Build	Integración / SSR	Crítica	Ejecución de compilación de producción Next.js 16 sobre la rama actual.	MapaOperativoMando.tsx (L138), MapaOperativoMandoInner.tsx, comando npm run build	leaflet y leaflet/dist/leaflet.css cargan exclusivamente en cliente con fallback visual; build finaliza con código 0.	npm run build exitoso (BUILD_EXIT=0, 53 rutas generadas sin errores window is not defined).	APROBADO	13/12/2026 22:32	14/12/2026 02:35	feat(mapa): implementar mapa interactivo territorial para encargado (H19)
CP-H19-WEB-03	Renderizado y conmutación del control de capas H19 (Incidentes activos, Patrullas, Cuadrillas, Asistentes Sociales, Solo Ficha FIBE) más capas operativas (CA-2)	Funcional / UI	Componente	Crítica	MapaOperativoMando montado con puedeVerMapaEncargado = true y datos mockeados de useMapaEncargado.	npx vitest run src/components/mando/__tests__/MapaOperativoMando.test.tsx	Exhibe y conmuta los 5 checkboxes H19 con contadores actualizados e invoca setFiltrosCapas al alternar cada capa.	Verificado en MapaOperativoMando.test.tsx (test 1, 6/6 passing en suite).	APROBADO	13/12/2026 22:32	14/12/2026 02:35	merge: integrar origin/develop y corregir observaciones QA H19
CP-H19-WEB-04	Conversión segura de coordenadas GeoJSON [longitud, latitud] a Leaflet [latitud, longitud] y rechazo de entradas inválidas (geoJsonCoordsToLatLng)	Unitario / Lógica	Utilidad	Alta	Invocación de geoJsonCoordsToLatLng con coordenadas WGS84 válidas, NaN, arrays incompletos y null.	Inputs: [-73.2459, -39.8142], [NaN, -39.8], [-73.2], null	Retorna [-39.8142, -73.2459] para GeoJSON válido y null para entradas inválidas o fuera de rango [-90..90, -180..180].	Verificado en src/services/__tests__/mapaService.test.ts (test 1, 4/4 passing en archivo).	APROBADO	13/12/2026 22:32	14/12/2026 02:35	feat(mapa): implementar mapa interactivo territorial para encargado (H19)
CP-H19-WEB-05	Consumo tipado DAL de GET /api/incidentes/mapa (GeoJSON y formato { data, meta }) y GET /api/recursos/terreno/mapa	Integración / Contrato OpenAPI	DAL / Servicio	Crítica	mapaService.obtenerIncidentesMapa y mapaService.obtenerRecursosTerrenoMapa invocando apiClient.GET.	Queries: { delegacionId: 'del-1', requiereAsistenciaSocial: true } y { tipoUnidad: 'ASISTENTE_SOCIAL' }	Parsea FeatureCollection GeoJSON y normaliza { data, meta } con filtrado FIBE consistente y tipado sin errores.	Verificado en src/services/__tests__/mapaService.test.ts (4/4 passing) y chequeo tsc --noEmit (Exit code: 0).	APROBADO	13/12/2026 22:32	14/12/2026 02:35	merge: integrar origin/develop y corregir observaciones QA H19
CP-H19-WEB-06	Generación de iconografía SVG vía lucide-react y ausencia total de emojis en componentes y helpers H19 (CA-3)	Estándares / UI	Componente / Estático	Alta	Inspección de mapaIconHelpers.ts, MapaOperativoMando.tsx, MapaOperativoMandoInner.tsx, UnidadTerrenoDrawer.tsx y useMapaEncargado.ts.	Expresión Extended_Pictographic sobre 5 archivos H19 y createIncidenteMapaIconHtml / createUnidadTerrenoIconHtml	Cero emojis Unicode en fuentes H19; todos los marcadores y controles renderizan SVG vectoriales de lucide-react.	Resultado OK_0_EMOJIS en los 5 archivos principales; aserciones <svg aprobadas en MapaOperativoMando.test.tsx.	APROBADO	13/12/2026 22:32	14/12/2026 02:35	feat(mapa): implementar mapa interactivo territorial para encargado (H19)
CP-H19-WEB-07	Sanitización anti-XSS (escapeHtml) y codificación encodeURIComponent en popups HTML de Leaflet	Seguridad / XSS	Componente	Crítica	Eventos, hitos o unidades con payloads maliciosos script, onerror= o comillas en atributos href / data-*.	<img src=x onerror=alert(1)>, <script>alert("xss")</script>, ID 'rec-1" onclick="alert(1)'	Todo texto interpolado en popups se escapa a entidades HTML (&lt;, &gt;, &quot;) y las URLs se codifican con encodeURIComponent.	Verificado en MapaOperativoMandoInner.test.tsx (8/8 passing) e inspección de mapaIconHelpers.ts.	APROBADO	13/12/2026 22:32	14/12/2026 02:35	feat(mapa): implementar mapa interactivo territorial para encargado (H19)
CP-H19-WEB-08	Controles de zoom de Leaflet, centrado en coordenadas base DGRD de Valdivia (-39.8142, -73.2459, zoom 13) y cambio en selector de delegación (CA-6)	Funcional / GIS	Componente	Alta	MapaOperativoMando renderizado con catálogo de delegaciones y callback onDelegacionChange.	Clic en botón "Centrar en Valdivia" y selección de 'del-1' en select Filtrar mapa por delegación territorial	L.map habilita zoomControl: true en VALDIVIA_CENTER; botón dispara flyTo(VALDIVIA_CENTER, 13); selector invoca onDelegacionChange('del-1').	Verificado en MapaOperativoMando.test.tsx (test 1) y líneas L218-L220, L954-L956 de MapaOperativoMandoInner.tsx.	APROBADO	13/12/2026 22:32	14/12/2026 02:35	feat(mapa): implementar mapa interactivo territorial para encargado (H19)
CP-H19-WEB-09	Apertura de UnidadTerrenoDrawer, despliegue de información operativa formateada, centrado y carga de ficha de Asistente Social (CA-4)	Funcional / UI	Componente	Alta	Unidad PATRULLA o ASISTENTE_SOCIAL seleccionada para abrir UnidadTerrenoDrawer.	Patrulla Patrulla Alfa y Asistente Social María Pérez con mock de obtenerAsistentesSociales (busqueda)	Muestra nombre, estado legible, vigencia de señal, coordenadas WGS84, dispara onCentrarEnMapa, cierra con X/Escape y despliega RUT/correo/FIBE del asistente social.	Verificado en MapaOperativoMando.test.tsx (tests 4 y 5, 6/6 passing).	APROBADO	13/12/2026 22:32	14/12/2026 02:35	merge: integrar origin/develop y corregir observaciones QA H19
CP-H19-WEB-10	Distribución radial ante marcadores superpuestos en idénticas coordenadas (aplicarDesplazamientoSuperposicion)	Usabilidad / GIS	Componente	Media	Múltiples incidentes o unidades en terreno compartiendo las mismas coordenadas WGS84.	aplicarDesplazamientoSuperposicion en MapaOperativoMandoInner.tsx (L124, L356, L595)	El primer marcador conserva su posición exacta y los siguientes aplican desplazamiento radial por ángulo áureo (0.00028 grados), evitando ocultamientos.	Verificado en MapaOperativoMandoInner.tsx y capturas en docs/manuals/assets/H19-mapa-interactivo-encargado/.	APROBADO	13/12/2026 22:32	14/12/2026 02:35	feat(mapa): implementar mapa interactivo territorial para encargado (H19)
CP-H19-WEB-11	Control de acceso RBAC en cliente (usePuedeVerMapaEncargado) y captura de errores 401/403 en mapaService (CA-7)	Seguridad / RBAC	Hook / DAL	Crítica	Evaluación de permiso incidentes:kanban (o ADMIN) en usePermisosMando.ts y respuesta HTTP 403 en mapaService.ts.	mapaService.obtenerIncidentesMapa() con HTTP 403; useTieneAlgunPermiso(['incidentes:kanban'], true)	Deniega en fail-closed mientras auth.cargando o sin autenticación; mapaService retorna { exito: false, esForbidden: true, codigoError: 403 }.	Verificado en mapaService.test.ts (test 3), usePermisosMando.ts (L5-L38) y usePermisosMando.test.tsx (4/4 passing).	APROBADO	13/12/2026 22:32	14/12/2026 02:35	feat(mapa): implementar mapa interactivo territorial para encargado (H19)
CP-H19-WEB-12	Verificación backend H19 en sgrai-api contra PostGIS/Redis: endpoints GeoJSON/estándar, filtro FIBE, RBAC (401/403/400/200), índices GiST y suites de rutas H19 (CA-2, CA-5, CA-7)	Integración / Contrato API	Backend / BD	Crítica	PostgreSQL PostGIS (5001) y Redis (6001) activos; handlers sgrai-api ejecutados contra BD real + 4 suites Vitest H19/mapa.	Sin token, JWT callcenter@valdivia.cl, JWT encargado@valdivia.cl, ?formato=geojson, ?requiereAsistenciaSocial=true, ?bbox=invalido	401 sin JWT; 403 sin geolocalizacion:mapa:leer ni incidentes:kanban; 400 con bbox=invalido; 200 SRID 4326 y { data, meta }; índices GiST activos; 17/17 tests passing en suites H19.	Handlers retornan 401, 403, 400 y 200 (34 incidentes GeoJSON, 6 FIBE en GeoJSON y estándar, 12 unidades en terreno); índices idx_incidente_ubicacion y idx_personal_ultima_ubicacion activos; 4/4 suites (17/17 tests) passing.	APROBADO	13/12/2026 22:32	14/12/2026 02:35	merge(develop): sincronizar origin/develop y corregir hallazgos QA (BUG-H19-API-01..07)
CP-H19-WEB-13	Protección perimetral en src/proxy.ts para /gestion/centro-incidentes (sesión obligatoria, expiración JWT y bloqueo a roles de terreno)	Seguridad / Routing	Middleware	Alta	Solicitudes HTTP entrantes sin cookie de sesión, JWT expirado o JWT de PATRULLA_VERIFICADORA / DELEGADO_CUADRILLA.	npx vitest run src/__tests__/proxy.test.ts e inspección de src/proxy.ts (L113-L191)	Usuarios no autenticados o con token expirado redirigen a /login y roles de terreno hacia /terreno.	Verificado en proxy.test.ts (12/12 passing) e inspección de src/proxy.ts.	APROBADO	13/12/2026 22:32	14/12/2026 02:35	fix(auth): validar expiracion JWT y rol en proxy para evitar bucle en /terreno
CP-H19-WEB-14	Análisis estático ESLint (0 errores y 0 warnings globales), chequeo TypeScript (0 errores), build Next.js, tipografía auto-alojada y documentación técnica/manual	Calidad / Estándares / Docs	Estático / Build	Alta	Ejecución de linters, tsc, next build, verificación next/font/google y revisión de docs/architecture/capas-cartograficas.md y docs/manuals/H19-*.	npx eslint <14 archivos H19>, npm run lint, rm -rf .next/types && npx next typegen && npx tsc --noEmit, npm run build, grep -rn "next/font/google" src	0 errores ESLint globales, 0 errores tsc, build 53 rutas exitoso, cero next/font/google, manual H19 con ?tab=mapa y 3 capturas PNG.	ESLINT_H19_EXIT=0, FULL_LINT_EXIT=0 (0 warnings), TSC Exit code: 0, BUILD_EXIT=0 (53 rutas), OK: sin Google Fonts, ?tab=mapa y ?vista=mapa alineados con 3 capturas PNG (824K, 852K, 793K).	APROBADO	13/12/2026 22:32	14/12/2026 02:35	merge: integrar origin/develop y corregir observaciones QA H19
````

---

## 5. Guía de Ejecución Paso a Paso y Evidencias Técnicas Replicables (Re-Test)

### 5.1. Ejecución de Suites Automatizadas en Vitest (`sgrai-web`)

#### Comando 1: Ejecución filtrada por `"H19"`
```bash
npm test -- -t "H19"
```

**Resultado obtenido en consola:**
```text
 ✓ src/components/mando/__tests__/MapaOperativoMando.test.tsx (6 tests) 2249ms
 ✓ src/hooks/__tests__/useMapaEncargado.test.ts (3 tests) 193ms
 ✓ src/services/__tests__/mapaService.test.ts (4 tests) 19ms

 Test Files  3 passed | 193 skipped (196)
      Tests  13 passed | 1540 skipped (1553)
   Duration  31.74s
```

#### Comando 2: Ejecución focalizada de suites de mapas, telemetría, Socket.io, permisos, selector de vistas, rechazo y proxy
```bash
npx vitest run --reporter=verbose \
  src/hooks/__tests__/useMapaEncargado.test.ts \
  src/services/__tests__/mapaService.test.ts \
  src/components/mando/__tests__/MapaOperativoMando.test.tsx \
  src/components/mando/__tests__/MapaOperativoMandoInner.test.tsx \
  src/components/mando/__tests__/MapaOperativoMando.telemetria.test.tsx \
  src/components/mando/__tests__/KanbanBoard.rechazo.test.tsx \
  src/hooks/__tests__/useMapaTelemetria.test.ts \
  src/lib/socket/__tests__/roomManager.test.ts \
  src/hooks/__tests__/usePermisosMando.test.tsx \
  src/components/mando/__tests__/KanbanViewSwitcher.test.tsx \
  src/__tests__/proxy.test.ts
```

**Resultados individuales obtenidos en consola:**
- `src/hooks/__tests__/useMapaEncargado.test.ts`: `3/3 passed` (`139ms`)
- `src/services/__tests__/mapaService.test.ts`: `4/4 passed` (`11ms`)
- `src/components/mando/__tests__/MapaOperativoMando.test.tsx`: `6/6 passed` (`1536ms`)
- `src/components/mando/__tests__/MapaOperativoMandoInner.test.tsx`: `8/8 passed` (`80ms`)
- `src/components/mando/__tests__/MapaOperativoMando.telemetria.test.tsx`: `6/6 passed` (`931ms`)
- `src/components/mando/__tests__/KanbanBoard.rechazo.test.tsx`: `1/1 passed` (`356ms`)
- `src/hooks/__tests__/useMapaTelemetria.test.ts`: `10/10 passed` (`88ms`)
- `src/lib/socket/__tests__/roomManager.test.ts`: `2/2 passed` (`14ms`)
- `src/hooks/__tests__/usePermisosMando.test.tsx`: `4/4 passed` (`23ms`)
- `src/components/mando/__tests__/KanbanViewSwitcher.test.tsx`: `6/6 passed` (`227ms`)
- `src/__tests__/proxy.test.ts`: `12/12 passed` (`64ms`)

#### Comando 3: Ejecución completa de la suite del repositorio
```bash
npm test
```

**Resultado obtenido en consola:**
```text
 ✓ src/components/mando/__tests__/FlujoDerivacionSocialPostIncidente.test.tsx (1 test) 407ms
 ✓ src/components/mando/__tests__/ModalDerivarAsistenciaSocial.test.tsx (4 tests) 600ms

 Test Files  196 passed (196)
      Tests  1553 passed (1553)
   Duration  67.33s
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
  src/hooks/__tests__/useMapaEncargado.test.ts \
  src/hooks/useMapaTelemetria.ts \
  src/hooks/usePermisosMando.ts \
  src/lib/socket/roomManager.ts \
  src/components/mando/MapaOperativoMando.tsx \
  src/components/mando/MapaOperativoMandoInner.tsx \
  src/components/mando/mapaIconHelpers.ts \
  src/components/mando/drawer/UnidadTerrenoDrawer.tsx \
  src/components/mando/KanbanBoard.tsx \
  src/components/mando/__tests__/MapaOperativoMando.test.tsx

npm run lint
```
**Resultado obtenido:** `Exit code: 0` (`0` errores, `0` warnings tanto en los `14` archivos H19 como en todo el repositorio).

#### Comando 5: Verificación de fuentes institucionales (`AGENTS.md`), TypeScript y Build Next.js
```bash
grep -rn "next/font/google" src || echo "OK: sin Google Fonts"
rm -rf .next/types && npx next typegen && npx tsc --noEmit
npm run build
```
**Resultados obtenidos:**
- `OK: sin Google Fonts`
- `npx next typegen && npx tsc --noEmit`: `Exit code: 0` (`0` errores en TypeScript tras regenerar `.next/types`)
- `npm run build`: `Exit code: 0` (`53` rutas compiladas en Next.js 16.3.4 sin errores SSR de Leaflet)

#### Comando 6: Simulación de merge contra `origin/develop`
```bash
git merge-tree --write-tree origin/develop HEAD
```
**Resultado obtenido:** `Exit code: 0` (`0` conflictos de fusión tanto en `sgrai-web` como en `sgrai-api`).

---

### 5.3. Validación Backend GeoJSON, RBAC y Base de Datos PostGIS (`sgrai-api`)

#### Comando 7: Suites unitarias de rutas y esquemas H19 en `sgrai-api`
```bash
npx vitest run --reporter=verbose \
  src/app/api/incidentes/mapa/__tests__/route.test.ts \
  src/app/api/recursos/terreno/mapa/__tests__/route.test.ts \
  src/modules/incidentes/__tests__/incidente-mapa.test.ts \
  src/modules/geolocalizacion/__tests__/mapa.schema.test.ts
```

**Resultado obtenido:**
```text
 ✓ src/modules/geolocalizacion/__tests__/mapa.schema.test.ts (4 tests) 8ms
 ✓ src/modules/incidentes/__tests__/incidente-mapa.test.ts (3 tests) 16ms
 ✓ src/app/api/incidentes/mapa/__tests__/route.test.ts (6 tests) 22ms
 ✓ src/app/api/recursos/terreno/mapa/__tests__/route.test.ts (4 tests) 22ms

 Test Files  4 passed (4)
      Tests  17 passed (17)
   Duration  921ms
```

#### Comando 8: Comandos cURL equivalentes de contrato HTTP y verificación directa contra PostGIS/Redis en vivo

> Nota de entorno: Durante el Re-Test en este entorno local, el puerto `http://localhost:3001` no tenía el servidor HTTP de `sgrai-api` iniciado (`PORT_3001_DOWN`), por lo que los handlers App Router (`/api/seguridad/login`, `/api/incidentes/mapa`, `/api/recursos/terreno/mapa` y `/openapi.json`) se ejecutaron directamente mediante `tsx --env-file=.env` contra la instancia PostgreSQL/PostGIS (`localhost:5001`) y Redis (`localhost:6001`) activas.

**Comandos cURL de referencia para entorno con `sgrai-api` activo en `http://localhost:3001`:**
```bash
# 1. Autenticación Encargado y Call Center
TOKEN_ENC=$(curl -sS -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"encargado@valdivia.cl","password":"Valdivia2026!"}' | node -e "const r=JSON.parse(require('fs').readFileSync(0,'utf8'));console.log(r.data.token)")

TOKEN_CC=$(curl -sS -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"callcenter@valdivia.cl","password":"Valdivia2026!"}' | node -e "const r=JSON.parse(require('fs').readFileSync(0,'utf8'));console.log(r.data.token)")

# 2. Control RBAC: 401 sin token y 403 sin geolocalizacion:mapa:leer ni incidentes:kanban
curl -sS -w "\nHTTP:%{http_code}\n" "http://localhost:3001/api/incidentes/mapa?formato=geojson"
curl -sS -w "\nHTTP:%{http_code}\n" "http://localhost:3001/api/incidentes/mapa?formato=geojson" \
  -H "Authorization: Bearer $TOKEN_CC"

# 3. Validación 400 bbox inválido, 200 GeoJSON incidentes y filtro FIBE (GeoJSON y estándar)
curl -sS -w "\nHTTP:%{http_code}\n" "http://localhost:3001/api/incidentes/mapa?formato=geojson&bbox=invalido" \
  -H "Authorization: Bearer $TOKEN_ENC"
curl -sS -w "\nHTTP:%{http_code}\n" "http://localhost:3001/api/incidentes/mapa?formato=geojson&requiereAsistenciaSocial=true" \
  -H "Authorization: Bearer $TOKEN_ENC"
curl -sS -w "\nHTTP:%{http_code}\n" "http://localhost:3001/api/incidentes/mapa?requiereAsistenciaSocial=true" \
  -H "Authorization: Bearer $TOKEN_ENC"

# 4. GeoJSON unidades en terreno (personal.ultima_ubicacion + Redis)
curl -sS -w "\nHTTP:%{http_code}\n" "http://localhost:3001/api/recursos/terreno/mapa" \
  -H "Authorization: Bearer $TOKEN_ENC"
```

**Respuestas reales obtenidas desde los handlers de `sgrai-api` contra PostGIS/Redis en vivo:**

- `GET /api/incidentes/mapa?formato=geojson` (sin token — `401`):
```json
{
  "message": "Se requiere cabecera de autenticación Authorization: Bearer <token>."
}
```

- `GET /api/incidentes/mapa?formato=geojson` (token `callcenter@valdivia.cl` — `403`):
```json
{
  "message": "No cuenta con ninguno de los permisos requeridos: geolocalizacion:mapa:leer, incidentes:kanban"
}
```

- `GET /api/incidentes/mapa?formato=geojson&bbox=invalido` (token `encargado@valdivia.cl` — `400`):
```json
{
  "message": "Parámetros de consulta inválidos.",
  "errors": [
    {
      "campo": "bbox",
      "mensaje": "El parámetro bbox debe tener formato 'minLng,minLat,maxLng,maxLat' con coordenadas WGS84 válidas (min < max)."
    }
  ]
}
```

- `GET /api/incidentes/mapa?formato=geojson` (token `encargado@valdivia.cl` — `200`, `metadata: { "total": 34, "srid": 4326 }`):
```json
{
  "type": "Feature",
  "id": "a3800000-0000-4000-8000-000000000002",
  "geometry": {
    "type": "Point",
    "coordinates": [-73.2145, -39.8174]
  },
  "properties": {
    "id": "a3800000-0000-4000-8000-000000000002",
    "folio": "FOL-H38-0002",
    "codigo": "INC-H38-QA-002",
    "tipoAfectacion": "Inundación",
    "prioridad": "CRITICA",
    "estado": "VERIFICANDO",
    "direccionTexto": "Calle Balmaceda 1245, Sector Collico, Valdivia",
    "requiereAsistenciaSocial": true,
    "delegacionId": "30000000-0000-4000-8000-000000000002",
    "delegacionNombre": "Delegación Municipal Sur",
    "misionActivaId": "f3800000-0000-4000-8000-000000000002",
    "creadoEn": "2026-11-26T19:13:39.684Z"
  }
}
```

- `GET /api/incidentes/mapa?formato=geojson&requiereAsistenciaSocial=true` (token `encargado@valdivia.cl` — `200`): `metadata: { "total": 6, "srid": 4326 }`, `100%` de features con `requiereAsistenciaSocial: true`.
- `GET /api/incidentes/mapa?requiereAsistenciaSocial=true` (formato estándar — `200`): `meta: { "total": 6, "devueltos": 6, "limite": 2000, "truncado": false }`.
- `GET /api/recursos/terreno/mapa` (token `encargado@valdivia.cl` — `200`, `metadata: { "total": 12, "srid": 4326 }`, muestra):
```json
{
  "type": "Feature",
  "id": "f1000000-0000-4000-8000-000000000050",
  "geometry": {
    "type": "Point",
    "coordinates": [-73.2459, -39.8142]
  },
  "properties": {
    "id": "f1000000-0000-4000-8000-000000000050",
    "personalId": "176e8985-8a39-4899-a099-2448a3c4a72f",
    "usuarioId": "d1000000-0000-4000-8000-000000000005",
    "tipoUnidad": "PATRULLA",
    "nombre": "Patrulla Central Urbana - Isla Teja",
    "codigo": "PV-CENTRO-01",
    "estado": "DISPONIBLE",
    "delegacionId": "30000000-0000-4000-8000-000000000001",
    "delegacionNombre": "Delegación Municipal Norte",
    "misionActivaId": "5bf10010-a121-4598-a70a-c799b8aecb67",
    "ultimaActualizacionUbicacion": null,
    "ubicacionReciente": false
  }
}
```

- **Verificación de índices espaciales GiST en PostgreSQL (`pg_indexes`):**
  - `idx_incidente_ubicacion`: `CREATE INDEX idx_incidente_ubicacion ON public.incidente USING gist (ubicacion)`
  - `idx_personal_ultima_ubicacion`: `CREATE INDEX idx_personal_ultima_ubicacion ON public.personal USING gist (ultima_ubicacion)`

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (HU-19)

| Criterio de Aceptación (CA) | Casos de Prueba Vinculados | Estado QA | Evidencia Verificada en Re-Test |
| :--- | :--- | :---: | :--- |
| **CA-1:** Proveer vista de mapa interactivo Leaflet en `/gestion/centro-incidentes` con selector de vista (Kanban vs Mapa). | `CP-H19-WEB-01`, `CP-H19-WEB-02`, `BUG-H19-WEB-01`, `BUG-H19-WEB-05` | **Cumple** | `KanbanViewSwitcher` conmuta entre Kanban y Mapa soportando `?tab=mapa` y `?vista=mapa`, carga dinámica `ssr: false`, sin conflictos de merge (`WEB_MERGE_TREE=0`) y preservando HU-25 (`1/1` E2E, `4/4` modal) y cuadrillas. |
| **CA-2:** Renderizar 5 capas independientes y conmutables (`Incidentes activos`, `Patrullas`, `Cuadrillas`, `Asistentes Sociales`, filtro destacado `requiere_asistencia_social = true`). | `CP-H19-WEB-03`, `CP-H19-WEB-05`, `CP-H19-WEB-12`, `BUG-H19-WEB-02`, `BUG-H19-WEB-05` | **Cumple** | Los 5 controles conmutables validados en `MapaOperativoMando.test.tsx` (`6/6`), sin marcadores duplicados (`clavesPresentesEnGeoJson`), filtro FIBE verificado en cliente/backend (`6/6` FIBE) y render fluido con `110` marcadores simultáneos. |
| **CA-3:** Pines y marcadores diferenciados usando iconografía SVG de `lucide-react` y paleta institucional, prohibiendo emojis. | `CP-H19-WEB-06`, `BUG-H19-WEB-04` | **Cumple** | Cero emojis Unicode en los 5 módulos principales H19 (`OK_0_EMOJIS`), `PRIORITY_VISUAL_MAP` con colores institucionales diferenciados (`#D32F2F`, `#E65100`, `#1B6F7D`, `#5F676E`) y atenuación (`opacity: 0.58`, `dashed`) ante señales `> 30 min`. |
| **CA-4:** Al hacer clic en un pin de incidente o unidad en terreno, abrir popup o drawer lateral con resumen y acción rápida (`Asignar patrulla`, `Ver detalle`). | `CP-H19-WEB-07`, `CP-H19-WEB-09`, `BUG-H19-WEB-02`, `BUG-H19-WEB-03`, `BUG-H19-WEB-04` | **Cumple** | Regla ICS respetada en `'Asignar patrulla'` (`REPORTADO` sin `misionActivaId`, fallback por feature/`obtenerDetalleIncidente`), estados formateados con `formatearEstado`, popups sanitizados (`8/8`) y `UnidadTerrenoDrawer` con búsqueda de asistente social. |
| **CA-5:** Consumir ubicación desde `personal.ultima_ubicacion` y actualizar en tiempo real mediante sala WebSocket `mapa`. | `CP-H19-WEB-12`, `BUG-H19-WEB-02` | **Cumple** | `GET /api/recursos/terreno/mapa` unifica `personal.ultima_ubicacion` + Redis (`12` unidades, GiST activo); `useMapaEncargado.ts` (`3/3`), `useMapaTelemetria.ts` (`10/10`) y `roomManager.ts` (`2/2`) coordinan sala `'mapa'`. |
| **CA-6:** Controles de zoom, botón centrar en Valdivia (coordenadas base DGRD) y filtro rápido por delegación territorial. | `CP-H19-WEB-08`, `CP-H19-WEB-10`, `BUG-H19-WEB-05` | **Cumple** | `zoomControl: true`, centrado en `VALDIVIA_CENTER` (`-39.8142, -73.2459`, zoom `13`) y filtro por delegación sincronizado entre API GeoJSON, unidades en terreno, prevención y recuperación. |
| **CA-7:** Acceso protegido por permiso RBAC `incidentes:kanban` o acceso de Encargado. | `CP-H19-WEB-11`, `CP-H19-WEB-12`, `CP-H19-WEB-13` | **Cumple** | Guard `usePuedeVerMapaEncargado` (`4/4` tests), middleware `src/proxy.ts` (`12/12` tests) y respuestas `401`/`403` verificadas en `sgrai-api`. |
