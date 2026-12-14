# Plan y Reporte de Pruebas QA — HU-42: Seguimiento en Tiempo Real de Llegada a Terreno de Cuadrilla (Frontend / Web)

**Proyecto:** SGRAI — Sistema de Gestión de Recursos para Atención de Incidentes (DGRD Municipalidad de Valdivia)  
**Repositorio:** `sgrai-web`  
**Rama Evaluada:** `feature/H42-reporte-llegada-cuadrilla`  
**Desarrollador Asignado:** Mayra Carrillo (`@MayraCarrillo`)  
**Historia de Usuario:** HU-42 — *Como Delegado de cuadrilla Quiero reportar la llegada a terreno del equipo capturando la hora y coordenadas geográficas actuales Para notificar a la central que la brigada ya se encuentra en el lugar y permitir el cálculo preciso de los tiempos de respuesta del servicio.*  
**Estado de Certificación QA:** `APROBADO — RE-TEST FINAL SUPERADO 100% (22/22 ÍTEMS APROBADOS — APTO PARA MERGE A DEVELOP)`  
**Fecha de Auditoría Inicial:** `02/12/2026 20:55`  
**Fecha de Re-Test 1:** `05/12/2026 20:44`  
**Fecha de Re-Test Final:** `07/12/2026 13:03`

---

## 1. Resumen Ejecutivo de Auditoría Técnica y Ciclo de Re-Test

La presente auditoría técnica certifica la implementación completa de la historia de usuario **HU-42** en el cliente web institucional (`sgrai-web`), orientada a la supervisión en tiempo real en el **Centro de Mando** cuando un delegado de cuadrilla reporta su llegada física a terreno desde la PWA mediante `POST /api/misiones/{id}/llegada`. El alcance en `sgrai-web` abarca la suscripción WebSocket a los eventos `mision:hito_registrado` y `mision:actualizada`, la gestión reactiva del estado y fecha de inicio en `misionesStore.ts`, la normalización de hitos y estados en `misionHitos.ts`, el despliegue cronológico en `MisionBitacoraSection` dentro de `MisionDetalleModal`, la actualización en vivo de `MisionesTabla`, `IncidenteMisionesSection` e `IncidenteCard`, el centrado cartográfico en `MapaOperativoMando`, las notificaciones emergentes (Toast) en `KanbanBoard` / `useIncidentesKanban`, y la conformidad estricta con el contrato OpenAPI de `sgrai-api` (`v0.13.0`) y las compuertas de CI del repositorio.

Durante la **auditoría inicial (`02/12/2026 20:55`)** se identificaron **7 defectos** (`BUG-H42-WEB-01` a `BUG-H42-WEB-07`), y en el **Re-Test 1 (`05/12/2026 20:44`)** se cerraron 6 defectos, manteniéndose abierto `BUG-H42-WEB-02` junto a una regresión de merge (`BUG-H42-WEB-08`).

En el **Re-Test Final (`07/12/2026 13:03`)**, tras la integración completa con `origin/develop` (incluyendo **HU-40**, **HU-25**, **HU-31** y **HU-75**) y la aplicación de los commits correctivos `chore(mando): limpiar duplicados y warning tras merge con develop`, `fix(mando): integrar eventos y pruebas HU-40/HU-42 tras merge con develop`, `test(mando): ampliar timeout de BUG-H40-WEB-02 en suite completa`, `test(mando): limpiar misionesStore en beforeEach de IncidenteDetalleDrawer` y `fix(types): regenerar tipos OpenAPI y resolver BUG-H42-WEB-02`, se certifica:

- **100% de defectos subsanados (`8/8`):** cierre definitivo de `BUG-H42-WEB-02` (regeneración OpenAPI desde `sgrai-api v0.13.0` y retiro de extensiones manuales de `cuadrillaEnTerreno`) y `BUG-H42-WEB-08` (saneamiento de mocks en `MisionDetalleModal.test.tsx`).
- **100% de casos de prueba aprobados (`22/22` en matriz consolidada).**
- **Suite global Vitest aprobada al 100%:** `179/179` archivos de prueba y `1407/1407` tests ejecutados sin fallos.
- **9 suites operativas de Centro de Mando, Misiones e Incidentes:** `187/187` tests aprobados con `0` advertencias `act(...)` en `stderr`.
- **Cero errores de TypeScript (`npx tsc --noEmit`), cero errores/advertencias ESLint (`npm run lint`) y build productivo Webpack exitoso (`56` rutas compiladas sin `next/font/google`).**

| Métrica de Calidad | Auditoría Inicial (`02/12/2026 20:55`) | Re-Test 1 (`05/12/2026 20:44`) | Re-Test Final (`07/12/2026 13:03`) | Estado Final |
| :--- | :--- | :--- | :--- | :--- |
| **Total de Ítems Evaluados** | 21 (`7` Bugs + `14` TCs) | 22 (`8` Bugs + `14` TCs) | 22 (`8` Bugs + `14` TCs) | **22 / 22 Evaluados** |
| **Ítems Aprobados (`APROBADO`)** | 14 / 21 (`66.7%`) | 18 / 22 (`81.8%`) | 22 / 22 (`100%`) | **100% Aprobado** |
| **Defectos Abiertos (`ABIERTO`)** | 7 (`1` Crítico, `3` Altos, `3` Medios) | 2 (`1` Crítico, `1` Alto) | 0 | **0 Defectos Abiertos** |
| **Casos Fallidos (`FALLIDO`)** | 0 | 2 (`TC-H42-WEB-03`, `TC-H42-WEB-04`) | 0 | **Sin Fallos** |
| **Pruebas Focalizadas `-t "HU-42"`** | 3 / 3 passing (`130` omitidas) | 14 / 14 (`7` archivos, `165` omitidas) | 14 / 14 (`7` archivos, `172` omitidas) | **100% Passing** |
| **Suites Mando / Misiones / HU-42 (`9` archivos)** | 141 / 141 (`19` warnings `act(...)`) | 137 / 137 (`8` archivos) + 6 failed | **187 / 187 (`0` warnings `act(...)`)** | **Cumple** |
| **Suite Global Vitest (`npm test -- --run`)** | 133 / 133 archivos, 983 / 983 passing | 171 / 172 (`6` failed de 1310) | **179 / 179 archivos, 1407 / 1407 passing** | **100% Passing** |
| **Compilación TypeScript (`npx tsc --noEmit`)** | 0 errores | 0 errores | 0 errores | **Cumple** |
| **Análisis Estático ESLint (`npm run lint`)** | 9 errores, 12 warnings (Exit `1`) | 0 errores, 0 warnings (Exit `0`) | 0 errores, 0 warnings (Exit `0`) | **Cumple** |
| **Build Producción (`npm run build`)** | 49 rutas OK | 56 rutas OK | **56 rutas OK (51 estáticas)** | **Cumple** |

---

## 2. Registro Técnico de Defectos Verificados en Re-Test Final

### 2.1. `BUG-H42-WEB-01` (Severidad: Crítica — `APROBADO / CORREGIDO`) — Actualización en tiempo real de `cuadrillaEnTerreno` y supresión de toast falso de aceptación ante `LLEGADA_TERRENO`
- **Archivos verificados:**
  - `src/hooks/useIncidentesKanban.ts` (líneas 1059–1200)
  - `src/components/mando/KanbanBoard.tsx` (líneas 824–883)
  - `src/components/mando/IncidenteDetalleDrawer.tsx` (líneas 295–321 y 633–705)
  - `src/hooks/__tests__/useIncidentesKanban.test.ts` (`30/30` passing)
- **Commit de solución:** `fix(misiones): resolver observaciones QA de HU-42 (BUG-H42-WEB-01 a 07)`
- **Resolución verificada:**
  `handleMisionHitoRegistrado` resuelve `incidenteId` desde el payload, caché o consulta auxiliar `obtenerDetalleMision(payload.misionId, userId)` y marca `cuadrillaEnTerreno: true` y `tieneMisionEnCurso: true` en `VERIFICANDO` y `EN_ATENCION`. Tras el merge con `develop` (HU-40), tanto `useIncidentesKanban.ts` (líneas 1169–1188) como `KanbanBoard.tsx` (línea 834: `estadoNorm === 'EN_CURSO' && (!codigoHito || codigoHito === 'MISION_ACEPTADA')`) excluyen `LLEGADA_TERRENO` de la emisión del toast `"Asignación Aceptada por Cuadrilla"`.

---

### 2.2. `BUG-H42-WEB-02` (Severidad: Alta — `APROBADO / CORREGIDO`) — Sincronización de contrato OpenAPI (`src/types/api-generated.d.ts`) respecto a `sgrai-api` (`0.13.0`) y retiro de extensiones manuales
- **Archivos verificados:**
  - `src/types/api-generated.d.ts` (líneas 1772–1773, 4406–4527 y esquema `ReportarLlegadaResponse`)
  - `src/services/incidentesService.ts` (líneas 33–104)
- **Commit de solución:** `fix(types): regenerar tipos OpenAPI y resolver BUG-H42-WEB-02`
- **Resolución verificada en Re-Test Final (`07/12/2026 13:03`):**
  Se regeneró `src/types/api-generated.d.ts` contra la especificación vigente de `sgrai-api` (`0.13.0`), incorporando el path completo `POST /api/misiones/{id}/llegada`, `ReportarLlegadaResponse`, `ReportarLlegadaResponseData` y la propiedad booleana `cuadrillaEnTerreno` en `ListarIncidentesResponse`. Paralelamente, se eliminó la extensión manual `cuadrillaEnTerreno?: boolean` sobre `IncidenteResumen` e `IncidenteDetalle` (así como las extensiones redundantes `tieneMisionDespachada` y `tieneMisionEnCurso` en `IncidenteDetalle`) en `src/services/incidentesService.ts`, manteniendo compilación limpia con `npx tsc --noEmit` (`0` errores) y `npm run build` (`56` rutas).

---

### 2.3. `BUG-H42-WEB-03` (Severidad: Alta — `APROBADO / CORREGIDO`) — Preservación de `registradoPor.nombre` tras recarga desde API y precedencia de estados terminales sobre `misionesStore.ts`
- **Archivos verificados:**
  - `src/components/mando/mision/MisionBitacoraSection.tsx` (líneas 97–102)
  - `src/types/misiones.ts` (líneas 151–164)
  - `src/lib/socket/misionesStore.ts` (líneas 14–148)
  - `src/components/mando/mision/MisionDetalleModal.tsx` (líneas 158–172)
  - `src/components/mando/misiones/MisionesTabla.tsx` (líneas 134–136 y 271)
  - `src/hooks/useEncargadoKanbanSocket.ts` (líneas 770–778)
  - `src/lib/socket/__tests__/misionesStore.test.ts` (`3/3` passing)
- **Commit de solución:** `fix(misiones): resolver observaciones QA de HU-42 (BUG-H42-WEB-01 a 07)`
- **Resolución verificada:**
  `MisionBitacoraSection` resuelve `hito.registradoPorNombre || hito.registradoPor?.nombre || ...`, `misionesStore.ts` incorpora `ESTADOS_TERMINALES`, `resolverEstadoMisionConCache` y `misionFechaInicioCache`, y `MisionesTabla` / `MisionDetalleModal` / `useEncargadoKanbanSocket` resguardan la precedencia de estados terminales provenientes de REST (`COMPLETADA`, `RECHAZADA`, `CANCELADA`).

---

### 2.4. `BUG-H42-WEB-04` (Severidad: Alta — `APROBADO / CORREGIDO`) — Cumplimiento de análisis estático ESLint (`npm run lint`)
- **Commit de solución:** `fix(misiones): resolver observaciones QA de HU-42 (BUG-H42-WEB-01 a 07)` (revalidado tras `chore(mando): limpiar duplicados y warning tras merge con develop`)
- **Resolución verificada:**
  `npm run lint` finaliza con código de salida **`0`**, **`0` errores** y **`0` advertencias** en todo el repositorio tras las limpiezas posteriores al merge con `develop`.

---

### 2.5. `BUG-H42-WEB-05` (Severidad: Media — `APROBADO / CORREGIDO`) — Centrado cartográfico real en "Ubicar en mapa" y propagación desde `IncidenteDetalleDrawer`
- **Archivos verificados:** `src/components/mando/KanbanBoard.tsx`, `src/components/mando/MapaOperativoMando.tsx`, `src/components/mando/MapaOperativoMandoInner.tsx`, `src/components/mando/IncidenteDetalleDrawer.tsx`.
- **Commit de solución:** `fix(misiones): resolver observaciones QA de HU-42 (BUG-H42-WEB-01 a 07)`
- **Resolución verificada:**
  `IncidenteDetalleDrawer` y `MisionDetalleModal` propagan `onUbicarEnMapa`; `KanbanBoard` actualiza `puntoEnfocadoMapa` y `MapaOperativoMandoInner` ejecuta `map.setView([latitud, longitud], 16, { animate: true })`, agrega marcador contextual en `focusLayer` y despliega el popup con coordenadas y etiqueta sanitizada (`escapeHtml`).

---

### 2.6. `BUG-H42-WEB-06` (Severidad: Media — `APROBADO / CORREGIDO`) — Consumo uniforme de `misionesConEstado`, etiqueta `"En Trabajos de Terreno"` y limpieza de warnings `act(...)` en `IncidenteMisionesSection`
- **Archivos verificados:** `src/components/mando/drawer/IncidenteMisionesSection.tsx`, `src/components/mando/__tests__/IncidenteMisionesSection.test.tsx` (`19/19` passing).
- **Commit de solución:** `fix(misiones): resolver observaciones QA de HU-42 (BUG-H42-WEB-01 a 07)`
- **Resolución verificada:**
  `IncidenteMisionesSection` consume `misionesConEstado` (`obtenerBadgeEstadoMision(mision.estadoActual).label` -> `"En Trabajos de Terreno"`), inicializa estado reactivo de forma síncrona sin `queueMicrotask` en `useEffect`, y las 9 suites de Mando/Misiones corren con `0` advertencias `act(...)` en `stderr`.

---

### 2.7. `BUG-H42-WEB-07` (Severidad: Media — `APROBADO / CORREGIDO`) — Cobertura automatizada integral de HU-42 en `useIncidentesKanban`, `IncidenteCard`, `misionHitos` y `misionesStore`
- **Archivos verificados:**
  - `src/lib/utils/__tests__/misionHitos.test.ts` (`5/5` passing)
  - `src/lib/socket/__tests__/misionesStore.test.ts` (`3/3` passing)
  - `src/components/mando/__tests__/IncidenteCard.test.tsx` (`22/22` passing, 2 pruebas dedicadas `HU-42`)
  - `src/hooks/__tests__/useIncidentesKanban.test.ts` (`30/30` passing, prueba dedicada `HU-42`)
- **Commit de solución:** `fix(misiones): resolver observaciones QA de HU-42 (BUG-H42-WEB-01 a 07)`
- **Resolución verificada:**
  Todas las suites unitarias solicitadas existen, ejecutan sin errores y el filtro `-t "HU-42"` cubre `14` pruebas distribuidas en `7` archivos con `100%` de éxito tanto aisladas como en corrida completa.

---

### 2.8. `BUG-H42-WEB-08` (Severidad: Crítica — `APROBADO / CORREGIDO`) — Restauración de mocks e integración estable de `MisionDetalleModal.test.tsx` en corrida completa tras merge con `develop`
- **Archivos verificados:**
  - `src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx` (líneas 31–43 y 1896–2280; `36/36` passing)
  - `src/hooks/useEncargadoKanbanSocket.ts` (unificación de `handleMisionEvent` con `actualizarEstadoMisionTiempoReal`)
  - `src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx` (`41/41` passing con `clearMisionesRealtimeStore()` en `beforeEach`)
- **Commit de solución:** `fix(mando): integrar eventos y pruebas HU-40/HU-42 tras merge con develop`
- **Resolución verificada en Re-Test Final (`07/12/2026 13:03`):**
  Se retiró `vi.restoreAllMocks()` de `beforeEach` en `MisionDetalleModal.test.tsx` (conservando `vi.clearAllMocks()`, reseteando explícitamente `misionesService.obtenerDetalleMision` y reestableciendo `vi.mocked(socketClient.getSocket).mockReturnValue(mockSocket as never)`), además de unificar el manejo de `mision:actualizada` en `useEncargadoKanbanSocket.ts` y adaptar las aserciones de zona horaria/etiqueta en `MisionDetalleModal.test.tsx` e `IncidenteDetalleDrawer.test.tsx`. En ejecución completa sin filtros: `MisionDetalleModal.test.tsx` aprueba **`36/36` tests** y la suite global del repositorio aprueba **`179/179` archivos (`1407/1407` tests)**.

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-H42-WEB-01** | Actualización reactiva de `cuadrillaEnTerreno` en tarjeta Kanban y supresión de toast falso de aceptación ante `LLEGADA_TERRENO` | Tiempo Real / Reactividad UI | Hook / Integración | Crítica | Tablero Kanban cargado sin haber abierto el Drawer de detalle del incidente; misión de cuadrilla en estado `DESPACHADA` o `EN_CURSO`. | Evento `mision:hito_registrado` (`hito: 'LLEGADA_TERRENO'`, sin `incidenteId`) seguido de `mision:actualizada` (`estado: 'EN_CURSO'`, `cuadrillaId`, `hito.hito: 'LLEGADA_TERRENO'`) | La tarjeta actualiza el chip a `"En terreno"` (`cuadrillaEnTerreno: true`) resolviendo `incidenteId` si no está cacheado y se muestra únicamente el toast `"Llegada a Terreno"`. | Subsanado y revalidado post-merge con HU-40: `useIncidentesKanban.ts` resuelve `incidenteId` vía `obtenerDetalleMision`, marca `cuadrillaEnTerreno: true` y suprime toast falso en `useIncidentesKanban` y `KanbanBoard` (`30/30` passing). | APROBADO | 02/12/2026 20:55 | 07/12/2026 13:03 | fix(misiones): resolver observaciones QA de HU-42 (BUG-H42-WEB-01 a 07) |
| **BUG-H42-WEB-02** | Sincronización de contrato OpenAPI (`src/types/api-generated.d.ts`) respecto a `sgrai-api` `0.13.0` y eliminación de extensiones manuales | Contrato / Tipos | Estático / Integración | Alta | Backend `sgrai-api` en ejecución exponiendo `GET /openapi.json` (`v0.13.0`). | Endpoints `/api/misiones/{id}/llegada`, `/api/incidentes` (`cuadrillaEnTerreno`) y `/api/misiones/{id}` (`registradoPor`) | `api-generated.d.ts` refleja el spec vigente sin extensiones manuales de `cuadrillaEnTerreno` en `incidentesService.ts` ni pérdida de campos de `develop`. | En Re-Test Final: `api-generated.d.ts` incluye `/api/misiones/{id}/llegada`, `ReportarLlegadaResponse` y `cuadrillaEnTerreno` en `ListarIncidentesResponse`; `incidentesService.ts` elimina las extensiones manuales de `cuadrillaEnTerreno`. | APROBADO | 02/12/2026 20:55 | 07/12/2026 13:03 | fix(types): regenerar tipos OpenAPI y resolver BUG-H42-WEB-02 |
| **BUG-H42-WEB-03** | Preservación del responsable real (`registradoPor.nombre`) tras recarga desde API y precedencia de estados terminales sobre `misionesStore.ts` | Integridad de Datos / Estado | Componente / Store | Alta | Misión con hito `LLEGADA_TERRENO` registrado por Administrador o misión finalizada (`COMPLETADA` / `RECHAZADA`) tras haber estado `EN_CURSO` en caché. | Respuesta `GET /api/misiones/{id}` con `registradoPor: { id, nombre, email }` y `estado: 'COMPLETADA'` | `MisionBitacoraSection` muestra `hito.registradoPor.nombre`, `MisionDetalleModal` actualiza `fechaInicio`, y estados terminales de API prevalecen sobre caché `EN_CURSO`. | Verificado y revalidado: `MisionBitacoraSection` lee `hito.registradoPor?.nombre`; `misionesStore` protege `COMPLETADA`/`RECHAZADA`/`CANCELADA` y sincroniza `fechaInicio` (`misionesStore.test.ts` `3/3` passing). | APROBADO | 02/12/2026 20:55 | 07/12/2026 13:03 | fix(misiones): resolver observaciones QA de HU-42 (BUG-H42-WEB-01 a 07) |
| **BUG-H42-WEB-04** | Cumplimiento de análisis estático ESLint institucional (`npm run lint`) sin errores ni advertencias | Calidad de Código / CI | Estático | Alta | Repositorio `sgrai-web` en rama `feature/H42-reporte-llegada-cuadrilla`. | Ejecución de `npm run lint` | Código de salida `0` con `0` errores y `0` advertencias bloqueantes en CI. | Revalidado tras merge con `develop` y limpiezas finales: `npm run lint` finaliza con código `0`, `0` errores y `0` advertencias. | APROBADO | 02/12/2026 20:55 | 07/12/2026 13:03 | fix(misiones): resolver observaciones QA de HU-42 (BUG-H42-WEB-01 a 07) |
| **BUG-H42-WEB-05** | Centrado cartográfico real en `(lat, lng)` al presionar "Ubicar en mapa" y disponibilidad del botón desde `IncidenteDetalleDrawer` | Funcional / GIS | Componente / Integración | Media | Detalle de misión con hito `LLEGADA_TERRENO` con coordenadas `(-39.81422, -73.24589)` abierto desde Kanban o Drawer. | Clic en botón `"Ubicar en mapa"` dentro de `MisionBitacoraSection` | El botón se renderiza tanto desde `KanbanBoard` como desde `IncidenteDetalleDrawer` y centra `MapaOperativoMando` en `(-39.81422, -73.24589)` con marcador visual. | Revalidado: `IncidenteDetalleDrawer` propaga `onUbicarEnMapa`; `KanbanBoard` asigna `puntoEnfocadoMapa` y `MapaOperativoMandoInner` ejecuta `map.setView` (zoom 16), marcador SVG en `focusLayer` y popup. | APROBADO | 02/12/2026 20:55 | 07/12/2026 13:03 | fix(misiones): resolver observaciones QA de HU-42 (BUG-H42-WEB-01 a 07) |
| **BUG-H42-WEB-06** | Consumo de estado reactivo `misionesConEstado`, etiqueta `"En Trabajos de Terreno"` y ausencia de warnings `act(...)` en `IncidenteMisionesSection.tsx` | Reactividad UI / Calidad | Componente / Unitario | Media | Drawer de incidente abierto o montaje de suite `IncidenteMisionesSection.test.tsx`. | Actualización de `misionesStore` a `EN_CURSO` y ejecución de Vitest en `IncidenteMisionesSection.test.tsx` | Las tarjetas de misión reflejan `estadosTiempoReal` con etiqueta `"En Trabajos de Terreno"` y la suite ejecuta con `0` warnings en `stderr`. | Revalidado: `IncidenteMisionesSection` consume `misionesConEstado` con `obtenerBadgeEstadoMision(mision.estadoActual).label` y ejecuta `19/19` tests con `0` warnings `act(...)`. | APROBADO | 02/12/2026 20:55 | 07/12/2026 13:03 | fix(misiones): resolver observaciones QA de HU-42 (BUG-H42-WEB-01 a 07) |
| **BUG-H42-WEB-07** | Cobertura automatizada integral de HU-42 en `useIncidentesKanban.test.ts`, `IncidenteCard.test.tsx`, `misionHitos.test.ts` y `misionesStore.test.ts` | Calidad de Pruebas / Cobertura | Unitario | Media | Ejecución de suites unitarias en Vitest (`npm test -- --run -t "HU-42"`). | Pruebas para `LLEGADA_TERRENO` en Kanban, chips `badge-llegada-terreno` / `badge-sin-llegada-terreno`, `misionHitos` y `misionesStore` | Cobertura unitaria completa para todos los módulos introducidos o modificados por HU-42. | Revalidado: `misionHitos.test.ts` (`5`), `misionesStore.test.ts` (`3`), `IncidenteCard.test.tsx` (`2` HU-42) y `useIncidentesKanban.test.ts` (`1` HU-42) pasan al `100%` (`14/14` en `-t "HU-42"`). | APROBADO | 02/12/2026 20:55 | 07/12/2026 13:03 | fix(misiones): resolver observaciones QA de HU-42 (BUG-H42-WEB-01 a 07) |
| **BUG-H42-WEB-08** | Fallo de 6 pruebas en `MisionDetalleModal.test.tsx` (incluyendo HU-42) por `vi.restoreAllMocks()` en `beforeEach` tras merge con `develop` | Calidad de Pruebas / Regresión CI | Componente / Regresión | Crítica | Ejecución completa de `npm test -- --run` y `npx vitest run src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx`. | Limpieza de `beforeEach` sin `vi.restoreAllMocks()` e integración unificada de listeners en `useEncargadoKanbanSocket` | `36/36` pruebas en `MisionDetalleModal.test.tsx` y `1407/1407` en suite global aprobadas sin excepciones. | En Re-Test Final: Se retiró `vi.restoreAllMocks()` de `beforeEach`; `MisionDetalleModal.test.tsx` aprueba **`36/36`** y `npm test -- --run` aprueba **`179/179` archivos (`1407/1407` tests)**. | APROBADO | 05/12/2026 20:44 | 07/12/2026 13:03 | fix(mando): integrar eventos y pruebas HU-40/HU-42 tras merge con develop |
| **TC-H42-WEB-01** | Suscripción de `useEncargadoKanbanSocket` a `mision:hito_registrado` y `mision:actualizada`, actualización de `misionesStore` y limpieza al desmontar | Tiempo Real / WebSocket | Hook / Unitario | Crítica | Montaje de `useEncargadoKanbanSocket` con cliente Socket.io activo. | Evento `mision:hito_registrado` (`hito: 'LLEGADA_TERRENO'`) y `mision:actualizada` (`estado: 'EN_PROCESO'`) | El hook registra listeners, actualiza `misionesStore`, actualiza `ultimoEvento` y ejecuta `socket.off` al desmontar. | En Re-Test Final: `useEncargadoKanbanSocket.test.ts` (`26/26` passing) mantiene listeners unificados, actualiza `ultimoEvento` y `misionesStore`, y limpia suscripciones al desmontar. | APROBADO | 02/12/2026 20:55 | 07/12/2026 13:03 | feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42) |
| **TC-H42-WEB-02** | Normalización defensiva de payload WebSocket `mision:hito_registrado` en variantes plana y anidada | Lógica de Dominio / Resiliencia | Utilidad / Unitario | Alta | Inspección y ejecución de `normalizarPayloadHitoMision` y `obtenerConfigHito`. | Payload plano (`hito: 'LLEGADA_TERRENO'`) y anidado (`hito: { hito: 'LLEGADA_TERRENO', creado_en, latitud, longitud }`) | Retorna `MisionHitoRegistradoPayload` tipado o `null` ante entrada inválida; `obtenerConfigHito` resuelve `etiqueta: 'Llegada a Terreno'` y `esLlegadaTerreno: true`. | En Re-Test Final: `misionHitos.test.ts` (`5/5` passing) valida normalización plana, anidada y descarte seguro de entradas nulas o incompletas. | APROBADO | 02/12/2026 20:55 | 07/12/2026 13:03 | feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42) |
| **TC-H42-WEB-03** | Inserción reactiva del hito `LLEGADA_TERRENO` en la bitácora vertical de `MisionDetalleModal` sin recargar la página | Reactividad UI / Timeline | Componente | Crítica | `MisionDetalleModal` abierto sobre misión `DESPACHADA` escuchando sala `mision:{id}`. | Evento `registrarHitoMisionTiempoReal` / `mision:hito_registrado` con `hito: 'LLEGADA_TERRENO'` | La sección `MisionBitacoraSection` inserta inmediatamente el bloque `"Llegada a Terreno"` destacando la tarjeta con borde mint. | En Re-Test Final: `MisionDetalleModal.test.tsx` (`36/36` passing en corrida completa e individual) inserta `"Llegada a Terreno"` reactivamente sin errores de mock. | APROBADO | 02/12/2026 20:55 | 07/12/2026 13:03 | fix(mando): integrar eventos y pruebas HU-40/HU-42 tras merge con develop |
| **TC-H42-WEB-04** | Despliegue de coordenadas GPS `(latitud, longitud)` y nombre del responsable recibido por WebSocket en la bitácora | Funcional / UI | Componente | Alta | Hito `LLEGADA_TERRENO` recibido vía socket con `latitud: -39.81422`, `longitud: -73.24589` y `registradoPor.nombre: 'Carlos Muñoz'`. | Payload `mision:hito_registrado` con coordenadas numéricas y objeto `registradoPor` | La bitácora renderiza `"-39.81422, -73.24589"` en formato monoespaciado y `"Reportado por: Carlos Muñoz"`. | En Re-Test Final: Verificado íntegramente en corrida completa de `MisionDetalleModal.test.tsx` (`36/36` passing), desplegando coordenadas, responsable y botón `"Ubicar en mapa"`. | APROBADO | 02/12/2026 20:55 | 07/12/2026 13:03 | fix(mando): integrar eventos y pruebas HU-40/HU-42 tras merge con develop |
| **TC-H42-WEB-05** | Formateo de fecha y hora de llegada a terreno en zona horaria Chile Continental (`America/Santiago`) | Regla de Formato / Localización | Utilidad / Componente | Alta | Timestamp ISO 8601 UTC emitido por el servidor. | `timestamp: '2026-11-17T22:00:00.000Z'` procesado por `formatearFechaHoraChile` | Conversión exacta a horario de Chile Continental (`17-11-2026` y `19:00:00` en formato `es-CL` 24h). | En Re-Test Final: Verificado en `misionHitos.test.ts` (`5/5`) y `MisionDetalleModal.test.tsx` (`36/36`): `2026-11-17T22:00:00.000Z` -> `17-11-2026` / `19:00:00`. | APROBADO | 02/12/2026 20:55 | 07/12/2026 13:03 | feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42) |
| **TC-H42-WEB-06** | Transición del estado normalizado y badge institucional a `"En Trabajos de Terreno"` | Funcional / UI | Utilidad / Componente | Crítica | Misión en estado `DESPACHADA` recibe `EN_CURSO`, `EN_PROCESO` o `EN_TERRENO`. | `normalizarEstadoMision` y `obtenerBadgeEstadoMision` en `MisionDetalleHeader`, `MisionesTabla` e `IncidenteMisionesSection` | El estado normalizado mapea el chip a `"En Trabajos de Terreno"` con variante semántica `warning` sin recargar la página. | En Re-Test Final: Certificado en `misionHitos.test.ts` (`5/5`), `MisionDetalleModal.test.tsx` (`36/36`), `MisionesModal.test.tsx` (`5/5`), `IncidenteMisionesSection.test.tsx` (`19/19`) e `IncidenteDetalleDrawer.test.tsx` (`41/41`). | APROBADO | 02/12/2026 20:55 | 07/12/2026 13:03 | feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42) |
| **TC-H42-WEB-07** | Actualización en tiempo real de fila en `MisionesTabla` (`MisionesModal`) de `"Despachada"` a `"En Trabajos de Terreno"` | Reactividad UI / Listado | Componente | Alta | `MisionesModal` abierto mostrando misión `MIS-2026-0042` en estado `DESPACHADA`. | Invocación de `actualizarEstadoMisionTiempoReal({ misionId: 'mis-tabla-h42', estado: 'EN_CURSO' })` | La fila correspondiente en `MisionesTabla` muta su badge a `"En Trabajos de Terreno"` en vivo. | En Re-Test Final: `MisionesModal.test.tsx` (`5/5` passing) valida transición reactiva en vivo de `"Despachada"` a `"En Trabajos de Terreno"`. | APROBADO | 02/12/2026 20:55 | 07/12/2026 13:03 | feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42) |
| **TC-H42-WEB-08** | Estandarización de iconografía Lucide (`MapPinCheck`, `Send`, `CheckCircle2`, `FileCheck`), geometría plana (`0px`) y ausencia de emojis | Guía de Estilo / UI | Componente | Media | Inspección visual y pruebas de `MisionBitacoraSection` y `MisionDetalleHeader`. | Renderizado de bitácora con hitos `DESPACHADA`, `MISION_ACEPTADA` y `LLEGADA_TERRENO` | Uso exclusivo de iconos `lucide-react`, bordes rectos (`--radius-none: 0px`) y cero caracteres emoji. | En Re-Test Final: `MisionBitacoraSection` e `IncidenteCard` mantienen iconografía vectorial `lucide-react` y bordes rectos `0px` sin emojis. | APROBADO | 02/12/2026 20:55 | 07/12/2026 13:03 | feat(misiones): estandarizar bitácora cronológica e iconografía entre patrulla y cuadrilla |
| **TC-H42-WEB-09** | Renderizado condicional de chip `"En terreno"` vs `"Sin llegada a terreno"` en `IncidenteCard` según `cuadrillaEnTerreno` | Funcional / UI | Componente | Alta | Tarjeta en columna `EN_ATENCION` con `cuadrillaEnTerreno: false` o `cuadrillaEnTerreno: true`. | Props `incidente={{ estado: 'EN_ATENCION', cuadrillaEnTerreno: true/false }}` | Muestra chip `warning` `"Sin llegada a terreno"` si es `false`, y chip `success` `"En terreno"` con ícono `MapPinCheck` si es `true`. | En Re-Test Final: `IncidenteCard.test.tsx` (`22/22` passing) valida ambos chips (`badge-llegada-terreno` y `badge-sin-llegada-terreno`) sin errores. | APROBADO | 02/12/2026 20:55 | 07/12/2026 13:03 | feat(mando): agregar chip de llegada a terreno de cuadrilla en IncidenteCard |
| **TC-H42-WEB-10** | Deduplicación y ordenamiento cronológico ascendente en `combinarBitacoraConTiempoReal` | Concurrencia / Resiliencia | Utilidad | Media | Bitácora base y buffer en tiempo real contienen el hito `LLEGADA_TERRENO` (con igual o distinto `id`). | Arreglos `baseBitacora` y `hitosTiempoReal` en `combinarBitacoraConTiempoReal` | Evita duplicados de `LLEGADA_TERRENO` y ordena los hitos ascendentemente por `timestamp`. | En Re-Test Final: Verificado mediante `misionHitos.test.ts` (`5/5` passing): deduplica por `id` y código `LLEGADA_TERRENO` preservando orden cronológico. | APROBADO | 02/12/2026 20:55 | 07/12/2026 13:03 | feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42) |
| **TC-H42-WEB-11** | Compilación estricta TypeScript (`tsc --noEmit`), build productivo Webpack (`next build`) y ausencia de `next/font/google` | Build / Tipado / CI | Estático / Build | Crítica | Dependencias instaladas y fuentes locales en `src/fonts/noto-sans/`. | `npx tsc --noEmit`, `npm run build` y `grep -rn "next/font/google" src` | Compilación de TypeScript y Next.js Webpack exitosa (`0` errores) utilizando `next/font/local` (`Noto Sans`). | En Re-Test Final: `tsc --noEmit` termina en `0`, `npm run build` compila `56` rutas (`51` páginas estáticas) y `grep -rn "next/font/google" src` retorna `OK: sin Google Fonts`. | APROBADO | 02/12/2026 20:55 | 07/12/2026 13:03 | fix(build): auto-alojar Noto Sans con next/font/local para evitar fallo de Google Fonts en Docker |
| **TC-H42-WEB-12** | Verificación de seguridad RBAC en `POST /api/misiones/{id}/llegada` (`401` sin token y `403` sin permiso `misiones:terreno:ejecutar`) | Seguridad / RBAC | Integración API (cURL) | Crítica | Servicio `sgrai-api` (`:3001`) activo en entorno local. | `POST /api/misiones/{id}/llegada` sin cabecera `Authorization` y con Bearer JWT de `encargado@valdivia.cl` | `401 Unauthorized` sin JWT; `403 Forbidden` para Encargado por ausencia de permiso `misiones:terreno:ejecutar`. | En Re-Test Final (`http://localhost:3001`): `401` (`"Se requiere cabecera de autenticación..."`) y `403` (`"No cuenta con el permiso requerido: misiones:terreno:ejecutar"`). | APROBADO | 02/12/2026 20:55 | 07/12/2026 13:03 | feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42) |
| **TC-H42-WEB-13** | Verificación de proyección de `cuadrillaEnTerreno` y `bitacoraTiempos` en `GET /api/incidentes` y `GET /api/misiones/{id}` | Integración API | Integración API (cURL) | Alta | Token JWT válido de `encargado@valdivia.cl` emitido por `POST /api/seguridad/login`. | `GET /api/incidentes?estado=EN_ATENCION&limit=1` y `GET /api/misiones/{id}` con `Authorization: Bearer <token>` | `200 OK` incluyendo campo booleano `cuadrillaEnTerreno` en resumen de incidentes y arreglo `bitacoraTiempos` en detalle de misión. | En Re-Test Final (`http://localhost:3001`): Ambos endpoints responden `200 OK` proyectando `cuadrillaEnTerreno` y `bitacoraTiempos` alineados con el contrato tipado. | APROBADO | 02/12/2026 20:55 | 07/12/2026 13:03 | feat(mando): agregar chip de llegada a terreno de cuadrilla en IncidenteCard |
| **TC-H42-WEB-14** | Entrega de manual de usuario institucional de seguimiento en `/docs/manuals/H42-seguimiento-llegada-terreno.md` | Documentación / Estándar | Repositorio | Alta | Revisión de `docs/manuals/H42-seguimiento-llegada-terreno.md` respecto a `GEMINI.md` §7. | Inspección de estructura, roles, flujo numerado, casos especiales y relación entre repositorios | Manual en ruta canónica con roles, objetivo, pasos de supervisión, sin emojis y referencia a `sgrai-api` y `sgrai-pwa`. | Archivo presente (`36` líneas) documentando flujo de toast, tabla, bitácora y relación con `sgrai-api` y `sgrai-pwa`. | APROBADO | 02/12/2026 20:55 | 07/12/2026 13:03 | feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42) |

---

## 4. Bloque TSV

````tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H42-WEB-01	Actualización reactiva de cuadrillaEnTerreno en tarjeta Kanban y supresión de toast falso de aceptación ante LLEGADA_TERRENO	Tiempo Real / Reactividad UI	Hook / Integración	Crítica	Tablero Kanban cargado sin haber abierto el Drawer de detalle del incidente; misión de cuadrilla en estado DESPACHADA o EN_CURSO.	Evento mision:hito_registrado (hito: 'LLEGADA_TERRENO', sin incidenteId) seguido de mision:actualizada (estado: 'EN_CURSO', cuadrillaId, hito.hito: 'LLEGADA_TERRENO')	La tarjeta actualiza el chip a "En terreno" (cuadrillaEnTerreno: true) resolviendo incidenteId si no está cacheado y se muestra únicamente el toast "Llegada a Terreno".	Subsanado y revalidado post-merge con HU-40: useIncidentesKanban.ts resuelve incidenteId vía obtenerDetalleMision, marca cuadrillaEnTerreno: true y suprime toast falso en useIncidentesKanban y KanbanBoard (30/30 passing).	APROBADO	02/12/2026 20:55	07/12/2026 13:03	fix(misiones): resolver observaciones QA de HU-42 (BUG-H42-WEB-01 a 07)
BUG-H42-WEB-02	Sincronización de contrato OpenAPI (src/types/api-generated.d.ts) respecto a sgrai-api 0.13.0 y eliminación de extensiones manuales	Contrato / Tipos	Estático / Integración	Alta	Backend sgrai-api en ejecución exponiendo GET /openapi.json (v0.13.0).	Endpoints /api/misiones/{id}/llegada, /api/incidentes (cuadrillaEnTerreno) y /api/misiones/{id} (registradoPor)	api-generated.d.ts refleja el spec vigente sin extensiones manuales de cuadrillaEnTerreno en incidentesService.ts ni pérdida de campos de develop.	En Re-Test Final: api-generated.d.ts incluye /api/misiones/{id}/llegada, ReportarLlegadaResponse y cuadrillaEnTerreno en ListarIncidentesResponse; incidentesService.ts elimina las extensiones manuales de cuadrillaEnTerreno.	APROBADO	02/12/2026 20:55	07/12/2026 13:03	fix(types): regenerar tipos OpenAPI y resolver BUG-H42-WEB-02
BUG-H42-WEB-03	Preservación del responsable real (registradoPor.nombre) tras recarga desde API y precedencia de estados terminales sobre misionesStore.ts	Integridad de Datos / Estado	Componente / Store	Alta	Misión con hito LLEGADA_TERRENO registrado por Administrador o misión finalizada (COMPLETADA / RECHAZADA) tras haber estado EN_CURSO en caché.	Respuesta GET /api/misiones/{id} con registradoPor: { id, nombre, email } y estado: 'COMPLETADA'	MisionBitacoraSection muestra hito.registradoPor.nombre, MisionDetalleModal actualiza fechaInicio, y estados terminales de API prevalecen sobre caché EN_CURSO.	Verificado y revalidado: MisionBitacoraSection lee hito.registradoPor?.nombre; misionesStore protege COMPLETADA/RECHAZADA/CANCELADA y sincroniza fechaInicio (misionesStore.test.ts 3/3 passing).	APROBADO	02/12/2026 20:55	07/12/2026 13:03	fix(misiones): resolver observaciones QA de HU-42 (BUG-H42-WEB-01 a 07)
BUG-H42-WEB-04	Cumplimiento de análisis estático ESLint institucional (npm run lint) sin errores ni advertencias	Calidad de Código / CI	Estático	Alta	Repositorio sgrai-web en rama feature/H42-reporte-llegada-cuadrilla.	Ejecución de npm run lint	Código de salida 0 con 0 errores y 0 advertencias bloqueantes en CI.	Revalidado tras merge con develop y limpiezas finales: npm run lint finaliza con código 0, 0 errores y 0 advertencias.	APROBADO	02/12/2026 20:55	07/12/2026 13:03	fix(misiones): resolver observaciones QA de HU-42 (BUG-H42-WEB-01 a 07)
BUG-H42-WEB-05	Centrado cartográfico real en (lat, lng) al presionar "Ubicar en mapa" y disponibilidad del botón desde IncidenteDetalleDrawer	Funcional / GIS	Componente / Integración	Media	Detalle de misión con hito LLEGADA_TERRENO con coordenadas (-39.81422, -73.24589) abierto desde Kanban o Drawer.	Clic en botón "Ubicar en mapa" dentro de MisionBitacoraSection	El botón se renderiza tanto desde KanbanBoard como desde IncidenteDetalleDrawer y centra MapaOperativoMando en (-39.81422, -73.24589) con marcador visual.	Revalidado: IncidenteDetalleDrawer propaga onUbicarEnMapa; KanbanBoard asigna puntoEnfocadoMapa y MapaOperativoMandoInner ejecuta map.setView (zoom 16), marcador SVG en focusLayer y popup.	APROBADO	02/12/2026 20:55	07/12/2026 13:03	fix(misiones): resolver observaciones QA de HU-42 (BUG-H42-WEB-01 a 07)
BUG-H42-WEB-06	Consumo de estado reactivo misionesConEstado, etiqueta "En Trabajos de Terreno" y ausencia de warnings act(...) en IncidenteMisionesSection.tsx	Reactividad UI / Calidad	Componente / Unitario	Media	Drawer de incidente abierto o montaje de suite IncidenteMisionesSection.test.tsx.	Actualización de misionesStore a EN_CURSO y ejecución de Vitest en IncidenteMisionesSection.test.tsx	Las tarjetas de misión reflejan estadosTiempoReal con etiqueta "En Trabajos de Terreno" y la suite ejecuta con 0 warnings en stderr.	Revalidado: IncidenteMisionesSection consume misionesConEstado con obtenerBadgeEstadoMision(mision.estadoActual).label y ejecuta 19/19 tests con 0 warnings act(...).	APROBADO	02/12/2026 20:55	07/12/2026 13:03	fix(misiones): resolver observaciones QA de HU-42 (BUG-H42-WEB-01 a 07)
BUG-H42-WEB-07	Cobertura automatizada integral de HU-42 en useIncidentesKanban.test.ts, IncidenteCard.test.tsx, misionHitos.test.ts y misionesStore.test.ts	Calidad de Pruebas / Cobertura	Unitario	Media	Ejecución de suites unitarias en Vitest (npm test -- --run -t "HU-42").	Pruebas para LLEGADA_TERRENO en Kanban, chips badge-llegada-terreno / badge-sin-llegada-terreno, misionHitos y misionesStore	Cobertura unitaria completa para todos los módulos introducidos o modificados por HU-42.	Revalidado: misionHitos.test.ts (5), misionesStore.test.ts (3), IncidenteCard.test.tsx (2 HU-42) y useIncidentesKanban.test.ts (1 HU-42) pasan al 100% (14/14 en -t "HU-42").	APROBADO	02/12/2026 20:55	07/12/2026 13:03	fix(misiones): resolver observaciones QA de HU-42 (BUG-H42-WEB-01 a 07)
BUG-H42-WEB-08	Fallo de 6 pruebas en MisionDetalleModal.test.tsx (incluyendo HU-42) por vi.restoreAllMocks() en beforeEach tras merge con develop	Calidad de Pruebas / Regresión CI	Componente / Regresión	Crítica	Ejecución completa de npm test -- --run y npx vitest run src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx.	Limpieza de beforeEach sin vi.restoreAllMocks() e integración unificada de listeners en useEncargadoKanbanSocket	36/36 pruebas en MisionDetalleModal.test.tsx y 1407/1407 en suite global aprobadas sin excepciones.	En Re-Test Final: Se retiró vi.restoreAllMocks() de beforeEach; MisionDetalleModal.test.tsx aprueba 36/36 y npm test -- --run aprueba 179/179 archivos (1407/1407 tests).	APROBADO	05/12/2026 20:44	07/12/2026 13:03	fix(mando): integrar eventos y pruebas HU-40/HU-42 tras merge con develop
TC-H42-WEB-01	Suscripción de useEncargadoKanbanSocket a mision:hito_registrado y mision:actualizada, actualización de misionesStore y limpieza al desmontar	Tiempo Real / WebSocket	Hook / Unitario	Crítica	Montaje de useEncargadoKanbanSocket con cliente Socket.io activo.	Evento mision:hito_registrado (hito: 'LLEGADA_TERRENO') y mision:actualizada (estado: 'EN_PROCESO')	El hook registra listeners, actualiza misionesStore, actualiza ultimoEvento y ejecuta socket.off al desmontar.	En Re-Test Final: useEncargadoKanbanSocket.test.ts (26/26 passing) mantiene listeners unificados, actualiza ultimoEvento y misionesStore, y limpia suscripciones al desmontar.	APROBADO	02/12/2026 20:55	07/12/2026 13:03	feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42)
TC-H42-WEB-02	Normalización defensiva de payload WebSocket mision:hito_registrado en variantes plana y anidada	Lógica de Dominio / Resiliencia	Utilidad / Unitario	Alta	Inspección y ejecución de normalizarPayloadHitoMision y obtenerConfigHito.	Payload plano (hito: 'LLEGADA_TERRENO') y anidado (hito: { hito: 'LLEGADA_TERRENO', creado_en, latitud, longitud })	Retorna MisionHitoRegistradoPayload tipado o null ante entrada inválida; obtenerConfigHito resuelve etiqueta: 'Llegada a Terreno' y esLlegadaTerreno: true.	En Re-Test Final: misionHitos.test.ts (5/5 passing) valida normalización plana, anidada y descarte seguro de entradas nulas o incompletas.	APROBADO	02/12/2026 20:55	07/12/2026 13:03	feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42)
TC-H42-WEB-03	Inserción reactiva del hito LLEGADA_TERRENO en la bitácora vertical de MisionDetalleModal sin recargar la página	Reactividad UI / Timeline	Componente	Crítica	MisionDetalleModal abierto sobre misión DESPACHADA escuchando sala mision:{id}.	Evento registrarHitoMisionTiempoReal / mision:hito_registrado con hito: 'LLEGADA_TERRENO'	La sección MisionBitacoraSection inserta inmediatamente el bloque "Llegada a Terreno" destacando la tarjeta con borde mint.	En Re-Test Final: MisionDetalleModal.test.tsx (36/36 passing en corrida completa e individual) inserta "Llegada a Terreno" reactivamente sin errores de mock.	APROBADO	02/12/2026 20:55	07/12/2026 13:03	fix(mando): integrar eventos y pruebas HU-40/HU-42 tras merge con develop
TC-H42-WEB-04	Despliegue de coordenadas GPS (latitud, longitud) y nombre del responsable recibido por WebSocket en la bitácora	Funcional / UI	Componente	Alta	Hito LLEGADA_TERRENO recibido vía socket con latitud: -39.81422, longitud: -73.24589 y registradoPor.nombre: 'Carlos Muñoz'.	Payload mision:hito_registrado con coordenadas numéricas y objeto registradoPor	La bitácora renderiza "-39.81422, -73.24589" en formato monoespaciado y "Reportado por: Carlos Muñoz".	En Re-Test Final: Verificado íntegramente en corrida completa de MisionDetalleModal.test.tsx (36/36 passing), desplegando coordenadas, responsable y botón "Ubicar en mapa".	APROBADO	02/12/2026 20:55	07/12/2026 13:03	fix(mando): integrar eventos y pruebas HU-40/HU-42 tras merge con develop
TC-H42-WEB-05	Formateo de fecha y hora de llegada a terreno en zona horaria Chile Continental (America/Santiago)	Regla de Formato / Localización	Utilidad / Componente	Alta	Timestamp ISO 8601 UTC emitido por el servidor.	timestamp: '2026-11-17T22:00:00.000Z' procesado por formatearFechaHoraChile	Conversión exacta a horario de Chile Continental (17-11-2026 y 19:00:00 en formato es-CL 24h).	En Re-Test Final: Verificado en misionHitos.test.ts (5/5) y MisionDetalleModal.test.tsx (36/36): 2026-11-17T22:00:00.000Z -> 17-11-2026 / 19:00:00.	APROBADO	02/12/2026 20:55	07/12/2026 13:03	feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42)
TC-H42-WEB-06	Transición del estado normalizado y badge institucional a "En Trabajos de Terreno"	Funcional / UI	Utilidad / Componente	Crítica	Misión en estado DESPACHADA recibe EN_CURSO, EN_PROCESO o EN_TERRENO.	normalizarEstadoMision y obtenerBadgeEstadoMision en MisionDetalleHeader, MisionesTabla e IncidenteMisionesSection	El estado normalizado mapea el chip a "En Trabajos de Terreno" con variante semántica warning sin recargar la página.	En Re-Test Final: Certificado en misionHitos.test.ts (5/5), MisionDetalleModal.test.tsx (36/36), MisionesModal.test.tsx (5/5), IncidenteMisionesSection.test.tsx (19/19) e IncidenteDetalleDrawer.test.tsx (41/41).	APROBADO	02/12/2026 20:55	07/12/2026 13:03	feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42)
TC-H42-WEB-07	Actualización en tiempo real de fila en MisionesTabla (MisionesModal) de "Despachada" a "En Trabajos de Terreno"	Reactividad UI / Listado	Componente	Alta	MisionesModal abierto mostrando misión MIS-2026-0042 en estado DESPACHADA.	Invocación de actualizarEstadoMisionTiempoReal({ misionId: 'mis-tabla-h42', estado: 'EN_CURSO' })	La fila correspondiente en MisionesTabla muta su badge a "En Trabajos de Terreno" en vivo.	En Re-Test Final: MisionesModal.test.tsx (5/5 passing) valida transición reactiva en vivo de "Despachada" a "En Trabajos de Terreno".	APROBADO	02/12/2026 20:55	07/12/2026 13:03	feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42)
TC-H42-WEB-08	Estandarización de iconografía Lucide (MapPinCheck, Send, CheckCircle2, FileCheck), geometría plana (0px) y ausencia de emojis	Guía de Estilo / UI	Componente	Media	Inspección visual y pruebas de MisionBitacoraSection y MisionDetalleHeader.	Renderizado de bitácora con hitos DESPACHADA, MISION_ACEPTADA y LLEGADA_TERRENO	Uso exclusivo de iconos lucide-react, bordes rectos (--radius-none: 0px) y cero caracteres emoji.	En Re-Test Final: MisionBitacoraSection e IncidenteCard mantienen iconografía vectorial lucide-react y bordes rectos 0px sin emojis.	APROBADO	02/12/2026 20:55	07/12/2026 13:03	feat(misiones): estandarizar bitácora cronológica e iconografía entre patrulla y cuadrilla
TC-H42-WEB-09	Renderizado condicional de chip "En terreno" vs "Sin llegada a terreno" en IncidenteCard según cuadrillaEnTerreno	Funcional / UI	Componente	Alta	Tarjeta en columna EN_ATENCION con cuadrillaEnTerreno: false o cuadrillaEnTerreno: true.	Props incidente={{ estado: 'EN_ATENCION', cuadrillaEnTerreno: true/false }}	Muestra chip warning "Sin llegada a terreno" si es false, y chip success "En terreno" con ícono MapPinCheck si es true.	En Re-Test Final: IncidenteCard.test.tsx (22/22 passing) valida ambos chips (badge-llegada-terreno y badge-sin-llegada-terreno) sin errores.	APROBADO	02/12/2026 20:55	07/12/2026 13:03	feat(mando): agregar chip de llegada a terreno de cuadrilla en IncidenteCard
TC-H42-WEB-10	Deduplicación y ordenamiento cronológico ascendente en combinarBitacoraConTiempoReal	Concurrencia / Resiliencia	Utilidad	Media	Bitácora base y buffer en tiempo real contienen el hito LLEGADA_TERRENO (con igual o distinto id).	Arreglos baseBitacora y hitosTiempoReal en combinarBitacoraConTiempoReal	Evita duplicados de LLEGADA_TERRENO y ordena los hitos ascendentemente por timestamp.	En Re-Test Final: Verificado mediante misionHitos.test.ts (5/5 passing): deduplica por id y código LLEGADA_TERRENO preservando orden cronológico.	APROBADO	02/12/2026 20:55	07/12/2026 13:03	feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42)
TC-H42-WEB-11	Compilación estricta TypeScript (tsc --noEmit), build productivo Webpack (next build) y ausencia de next/font/google	Build / Tipado / CI	Estático / Build	Crítica	Dependencias instaladas y fuentes locales en src/fonts/noto-sans/.	npx tsc --noEmit, npm run build y grep -rn "next/font/google" src	Compilación de TypeScript y Next.js Webpack exitosa (0 errores) utilizando next/font/local (Noto Sans).	En Re-Test Final: tsc --noEmit termina en 0, npm run build compila 56 rutas (51 páginas estáticas) y grep -rn "next/font/google" src retorna OK: sin Google Fonts.	APROBADO	02/12/2026 20:55	07/12/2026 13:03	fix(build): auto-alojar Noto Sans con next/font/local para evitar fallo de Google Fonts en Docker
TC-H42-WEB-12	Verificación de seguridad RBAC en POST /api/misiones/{id}/llegada (401 sin token y 403 sin permiso misiones:terreno:ejecutar)	Seguridad / RBAC	Integración API (cURL)	Crítica	Servicio sgrai-api (:3001) activo en entorno local.	POST /api/misiones/{id}/llegada sin cabecera Authorization y con Bearer JWT de encargado@valdivia.cl	401 Unauthorized sin JWT; 403 Forbidden para Encargado por ausencia de permiso misiones:terreno:ejecutar.	En Re-Test Final (http://localhost:3001): 401 ("Se requiere cabecera de autenticación...") y 403 ("No cuenta con el permiso requerido: misiones:terreno:ejecutar").	APROBADO	02/12/2026 20:55	07/12/2026 13:03	feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42)
TC-H42-WEB-13	Verificación de proyección de cuadrillaEnTerreno y bitacoraTiempos en GET /api/incidentes y GET /api/misiones/{id}	Integración API	Integración API (cURL)	Alta	Token JWT válido de encargado@valdivia.cl emitido por POST /api/seguridad/login.	GET /api/incidentes?estado=EN_ATENCION&limit=1 y GET /api/misiones/{id} con Authorization: Bearer <token>	200 OK incluyendo campo booleano cuadrillaEnTerreno en resumen de incidentes y arreglo bitacoraTiempos en detalle de misión.	En Re-Test Final (http://localhost:3001): Ambos endpoints responden 200 OK proyectando cuadrillaEnTerreno y bitacoraTiempos alineados con el contrato tipado.	APROBADO	02/12/2026 20:55	07/12/2026 13:03	feat(mando): agregar chip de llegada a terreno de cuadrilla en IncidenteCard
TC-H42-WEB-14	Entrega de manual de usuario institucional de seguimiento en /docs/manuals/H42-seguimiento-llegada-terreno.md	Documentación / Estándar	Repositorio	Alta	Revisión de docs/manuals/H42-seguimiento-llegada-terreno.md respecto a GEMINI.md §7.	Inspección de estructura, roles, flujo numerado, casos especiales y relación entre repositorios	Manual en ruta canónica con roles, objetivo, pasos de supervisión, sin emojis y referencia a sgrai-api y sgrai-pwa.	Archivo presente (36 líneas) documentando flujo de toast, tabla, bitácora y relación con sgrai-api y sgrai-pwa.	APROBADO	02/12/2026 20:55	07/12/2026 13:03	feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42)
````

---

## 5. Guía de Ejecución Paso a Paso y Evidencias Técnicas Replicables (Re-Test Final `07/12/2026 13:03`)

### 5.1. Ejecución de Pruebas Automatizadas (Vitest)

#### Comando 1: Filtro de pruebas etiquetadas `HU-42` (`BUG-H42-WEB-07`)
```bash
npm test -- --run -t "HU-42"
```

**Resultado obtenido en consola:**
```text
 ✓ src/hooks/__tests__/useIncidentesKanban.test.ts (30 tests | 29 skipped) 97ms
 ✓ src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx (36 tests | 35 skipped) 525ms
   ✓ Componente MisionDetalleModal (HU-17) > HU-42: inserta reactivamente LLEGADA_TERRENO en la bitácora, muestra coordenadas, delegado y actualiza badge a En Trabajos de Terreno  523ms
 ✓ src/components/mando/__tests__/IncidenteCard.test.tsx (22 tests | 20 skipped) 105ms
 ✓ src/components/mando/misiones/__tests__/MisionesModal.test.tsx (5 tests | 4 skipped) 150ms
 ✓ src/hooks/__tests__/useEncargadoKanbanSocket.test.ts (26 tests | 25 skipped) 55ms
 ✓ src/lib/utils/__tests__/misionHitos.test.ts (5 tests) 36ms
 ✓ src/lib/socket/__tests__/misionesStore.test.ts (3 tests) 41ms

 Test Files  7 passed | 172 skipped (179)
      Tests  14 passed | 1393 skipped (1407)
   Duration  24.72s
```

#### Comando 2: Ejecución conjunta de las 9 suites de Centro de Mando, Misiones y HU-42 (`BUG-H42-WEB-01`, `BUG-H42-WEB-06` y `BUG-H42-WEB-08`)
```bash
npx vitest run \
  src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx \
  src/components/mando/__tests__/IncidenteMisionesSection.test.tsx \
  src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx \
  src/components/mando/__tests__/IncidenteCard.test.tsx \
  src/hooks/__tests__/useIncidentesKanban.test.ts \
  src/lib/socket/__tests__/misionesStore.test.ts \
  src/lib/utils/__tests__/misionHitos.test.ts \
  src/hooks/__tests__/useEncargadoKanbanSocket.test.ts \
  src/components/mando/misiones/__tests__/MisionesModal.test.tsx
```

**Resultado obtenido en consola (`0` warnings `act(...)` en `stderr`):**
```text
 ✓ src/lib/utils/__tests__/misionHitos.test.ts (5 tests) 35ms
 ✓ src/lib/socket/__tests__/misionesStore.test.ts (3 tests) 32ms
 ✓ src/hooks/__tests__/useEncargadoKanbanSocket.test.ts (26 tests) 178ms
 ✓ src/components/mando/__tests__/IncidenteCard.test.tsx (22 tests) 549ms
 ✓ src/components/mando/misiones/__tests__/MisionesModal.test.tsx (5 tests) 544ms
 ✓ src/components/mando/__tests__/IncidenteMisionesSection.test.tsx (19 tests) 797ms
 ✓ src/hooks/__tests__/useIncidentesKanban.test.ts (30 tests) 1671ms
 ✓ src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx (36 tests) 2122ms
 ✓ src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx (41 tests) 2986ms

 Test Files  9 passed (9)
      Tests  187 passed (187)
   Duration  6.42s
```

#### Comando 3: Ejecución global del repositorio
```bash
npm test -- --run
```

**Resultado obtenido en consola (Aprobado — Exit code `0`):**
```text
 Test Files  179 passed (179)
      Tests  1407 passed (1407)
   Duration  34.14s
```

---

### 5.2. Verificación de Análisis Estático (ESLint), Tipado TypeScript y Build Productivo

#### Comando 4: Análisis estático ESLint, compilación TypeScript y verificación de fuentes (`BUG-H42-WEB-04` y `TC-H42-WEB-11`)
```bash
npm run lint && npx tsc --noEmit && (grep -rn "next/font/google" src || echo "OK: sin Google Fonts")
```

**Resultado obtenido en consola:**
```text
npm notice run sgrai-web@0.9.0 lint
npm notice run eslint
npm notice run sgrai-web@0.9.0 npx
npm notice run 'tsc' --noEmit
OK: sin Google Fonts
-> Exit code: 0 (0 errores, 0 advertencias)
```

#### Comando 5: Build productivo Webpack (`TC-H42-WEB-11`)
```bash
npm run build
```

**Resultado obtenido en consola:**
```text
▲ Next.js 16.3.4 (webpack)
✓ Compiled successfully in 6.0s
✓ Finished TypeScript in 7.4s
✓ Generating static pages using 15 workers (51/51) in 973ms
```
*(Total de rutas emitidas en el árbol de build: `56` rutas).*

---

### 5.3. Verificación cURL de Contratos HTTP, RBAC y OpenAPI (`TC-H42-WEB-12`, `TC-H42-WEB-13`, `BUG-H42-WEB-02`)

*(Nota de entorno en Re-Test Final: verificaciones HTTP ejecutadas directamente contra `sgrai-api` `v0.13.0` activo en `http://localhost:3001`; el servidor dev `:3000` de `sgrai-web` no estuvo levantado durante esta corrida).*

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
TOKEN_ENC=$(curl -s -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"encargado@valdivia.cl","password":"Valdivia2026!"}' \
  | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.data?.token || d.token || '');")

curl -i -s -X POST "http://localhost:3001/api/misiones/f4140000-0000-4000-8000-000000000001/llegada" \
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

#### Escenario C: Verificación de `cuadrillaEnTerreno` en `GET /api/incidentes` y `GET /api/misiones/{id}`
```bash
curl -s "http://localhost:3001/api/incidentes?estado=EN_ATENCION&limit=1" \
  -H "Authorization: Bearer $TOKEN_ENC"

curl -s "http://localhost:3001/api/misiones/f4140000-0000-4000-8000-000000000001" \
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
  "id": "f4140000-0000-4000-8000-000000000001",
  "codigo": "MIS-H41-QA-001",
  "tipoMision": "ATENCION_CUADRILLA",
  "estado": "DESPACHADA",
  "fechaInicio": null
}
```

#### Escenario D: Contraste del contrato OpenAPI en vivo (`http://localhost:3001/openapi.json`) vs `src/types/api-generated.d.ts` (`BUG-H42-WEB-02`)
```bash
curl -s http://localhost:3001/openapi.json | node -e "
const d = JSON.parse(require('fs').readFileSync(0,'utf8'));
console.log('live version:', d.info?.version);
console.log('live has /api/misiones/{id}/llegada:', Boolean(d.paths?.['/api/misiones/{id}/llegada']));
console.log('live has cuadrillaEnTerreno:', Boolean(d.components?.schemas?.ListarIncidentesResponse?.properties?.data?.items?.properties?.cuadrillaEnTerreno));
" && node -e "
const s = require('fs').readFileSync('src/types/api-generated.d.ts', 'utf8');
console.log('generated has /api/misiones/{id}/llegada:', s.includes('/api/misiones/{id}/llegada'));
console.log('generated has cuadrillaEnTerreno:', s.includes('cuadrillaEnTerreno'));
console.log('generated has ReportarLlegadaResponse:', s.includes('ReportarLlegadaResponse'));
"
```

**Resultado obtenido:**
```text
live version: 0.13.0
live has /api/misiones/{id}/llegada: true
live has cuadrillaEnTerreno: true
generated has /api/misiones/{id}/llegada: true
generated has cuadrillaEnTerreno: true
generated has ReportarLlegadaResponse: true
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (HU-42)

| Criterio de Aceptación (CA) | Alcance en `sgrai-web` | Casos de Prueba Asociados | Estado Re-Test Final | Observación Técnica de QA |
| :--- | :--- | :--- | :---: | :--- |
| **CA-1:** En la pantalla de misión activa de la PWA, debe existir un botón destacado 'Llegada a Terreno'. | Contraparte web: reflejo visual en Centro de Mando al cambiar el estado tras la acción de terreno (`En Trabajos de Terreno` / `En terreno`). | `TC-H42-WEB-06`, `TC-H42-WEB-07`, `TC-H42-WEB-09`, `BUG-H42-WEB-06` | Cumple | `MisionDetalleHeader`, `MisionesTabla` e `IncidenteMisionesSection` muestran `"En Trabajos de Terreno"` de forma uniforme. |
| **CA-2:** Al presionar el botón, la aplicación debe solicitar las coordenadas GPS actuales mediante Geolocation API. | Contraparte web: recepción y visualización en bitácora de `(latitud, longitud)` y centrado cartográfico con `"Ubicar en mapa"`. | `TC-H42-WEB-04`, `BUG-H42-WEB-05`, `BUG-H42-WEB-08` | Cumple | `"Ubicar en mapa"` centra Leaflet en `(lat, lng)` con pin y popup tanto desde Kanban como desde Drawer; verificado en corrida completa (`36/36`). |
| **CA-3:** La PWA debe invocar `POST /api/misiones/{id}/llegada` enviando las coordenadas capturadas. | Contraparte web: sincronización de contrato OpenAPI en `src/types/api-generated.d.ts` sin extensiones manuales. | `BUG-H42-WEB-02`, `TC-H42-WEB-13` | Cumple | `src/types/api-generated.d.ts` regenerado desde `sgrai-api` `0.13.0` (`POST /api/misiones/{id}/llegada`, `ReportarLlegadaResponse` y `cuadrillaEnTerreno`), y `incidentesService.ts` depurado. |
| **CA-4:** La API debe registrar un hito de tipo `LLEGADA_TERRENO` en `mision_hito` con fecha/hora actual, latitud, longitud y usuario en sesión. | Contraparte web: formateo en horario Chile Continental, deduplicación cronológica y despliegue de `registradoPor`. | `TC-H42-WEB-02`, `TC-H42-WEB-04`, `TC-H42-WEB-05`, `TC-H42-WEB-10`, `BUG-H42-WEB-03`, `BUG-H42-WEB-08` | Cumple | `MisionBitacoraSection` muestra `registradoPor?.nombre`, coordenadas y timestamp en `America/Santiago`; verificado en `misionHitos.test.ts`, `misionesStore.test.ts` y `MisionDetalleModal.test.tsx`. |
| **CA-5:** Debe actualizar `personal.ultima_ubicacion` y `ultima_actualizacion_ubicacion` de la cuadrilla en base de datos. | Contraparte web: reflejo operativo del arribo en tarjeta Kanban (`cuadrillaEnTerreno: true` -> `"En terreno"`). | `TC-H42-WEB-09`, `TC-H42-WEB-13`, `BUG-H42-WEB-01` | Cumple | `useIncidentesKanban.ts` resuelve `incidenteId` vía `obtenerDetalleMision` si falta en caché y actualiza `"En terreno"` en tiempo real; `IncidenteCard.test.tsx` (`22/22`) cubierto. |
| **CA-6:** El sistema debe emitir `mision:hito_registrado` impactando inmediatamente la línea de tiempo vertical del Encargado (H23). | Alcance directo principal en `sgrai-web` (`useEncargadoKanbanSocket`, `misionesStore`, `useIncidentesKanban`, `MisionDetalleModal`). | `TC-H42-WEB-01`, `TC-H42-WEB-03`, `TC-H42-WEB-07`, `BUG-H42-WEB-01`, `BUG-H42-WEB-03`, `BUG-H42-WEB-07`, `BUG-H42-WEB-08` | Cumple | Sincronización inmediata en bitácora y tablas, sin toasts falsos ni sobrescritura de estados terminales; `179/179` archivos (`1407/1407` tests) passing en Vitest. |
| **CA-7:** El endpoint debe requerir el permiso RBAC `misiones:terreno:ejecutar`. | Validación de control de acceso perimetral, análisis estático ESLint y build de producción. | `TC-H42-WEB-11`, `TC-H42-WEB-12`, `BUG-H42-WEB-04` | Cumple | `POST /api/misiones/{id}/llegada` responde `401` sin JWT y `403` para Encargado; `npm run lint`, `tsc --noEmit` y `next build` aprueban con `0` errores. |
