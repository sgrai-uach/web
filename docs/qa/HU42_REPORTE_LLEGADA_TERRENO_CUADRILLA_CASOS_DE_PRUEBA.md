# Plan y Reporte de Pruebas QA — HU-42: Seguimiento en Tiempo Real de Llegada a Terreno de Cuadrilla (Frontend / Web)

**Proyecto:** SGRAI — Sistema de Gestión de Recursos para Atención de Incidentes (DGRD Municipalidad de Valdivia)  
**Repositorio:** `sgrai-web`  
**Rama Evaluada:** `feature/H42-reporte-llegada-cuadrilla`  
**Desarrollador Asignado:** Mayra Carrillo (`@MayraCarrillo`)  
**Historia de Usuario:** HU-42 — *Como Delegado de cuadrilla Quiero reportar la llegada a terreno del equipo capturando la hora y coordenadas geográficas actuales Para notificar a la central que la brigada ya se encuentra en el lugar y permitir el cálculo preciso de los tiempos de respuesta del servicio.*  
**Estado de Certificación QA:** `OBSERVADO EN RE-TEST — CHANGES REQUESTED (2 DEFECTOS ABIERTOS: BUG-H42-WEB-02 Y BUG-H42-WEB-08)`  
**Fecha de Auditoría Inicial:** `02/12/2026 20:55`  
**Fecha de Re-Test:** `05/12/2026 20:44`

---

## 1. Resumen Ejecutivo de Auditoría Técnica y Ciclo de Re-Test

La presente auditoría técnica evalúa la implementación de la historia de usuario **HU-42** en el cliente web institucional (`sgrai-web`), orientada a la supervisión en tiempo real en el **Centro de Mando** cuando un delegado de cuadrilla reporta su llegada física a terreno desde la PWA mediante `POST /api/misiones/{id}/llegada`. El alcance en `sgrai-web` comprende la suscripción WebSocket a los eventos `mision:hito_registrado` y `mision:actualizada`, el almacenamiento reactivo en `misionesStore.ts`, la normalización de hitos y estados en `misionHitos.ts`, el despliegue cronológico en `MisionBitacoraSection` dentro de `MisionDetalleModal`, el reflejo de estado en `MisionesTabla`, `IncidenteMisionesSection` e `IncidenteCard`, el centrado cartográfico en `MapaOperativoMando`, las notificaciones emergentes (Toast) en `KanbanBoard` / `useIncidentesKanban`, y la conformidad con el contrato OpenAPI de `sgrai-api` y los estándares de CI del repositorio.

Durante la auditoría inicial (`02/12/2026 20:55`), se evaluaron **21 ítems** (**7 defectos reales** y **14 casos de verificación**), arrojando un veredicto inicial de `CHANGES REQUESTED`.

En el ciclo de **Re-Test (`05/12/2026 20:44`)**, tras integrar el commit correctivo `fix(misiones): resolver observaciones QA de HU-42 (BUG-H42-WEB-01 a 07)` y sincronizar `origin/develop` mediante `Merge remote-tracking branch 'origin/develop' into feature/H42-reporte-llegada-cuadrilla`, se verificó el **cierre exitoso de 6 de los 7 defectos iniciales** (`BUG-H42-WEB-01`, `BUG-H42-WEB-03`, `BUG-H42-WEB-04`, `BUG-H42-WEB-05`, `BUG-H42-WEB-06` y `BUG-H42-WEB-07`), alcanzando `0` errores y `0` advertencias en ESLint, `0` warnings `act(...)` en `IncidenteMisionesSection.test.tsx`, `14` pruebas HU-42 ejecutadas bajo filtro y `56` rutas compiladas en build productivo.

No obstante, persiste parcialmente **`BUG-H42-WEB-02`** (si bien el merge recuperó los campos de `develop`, `src/types/api-generated.d.ts` no fue regenerado desde el spec OpenAPI `0.13.0` vigente de `sgrai-api` y `incidentesService.ts` conserva extensiones manuales `& { ... }`) y se detectó una **nueva regresión bloqueante en CI (`BUG-H42-WEB-08`)** introducida durante la resolución de conflictos del merge en `src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx` (`vi.restoreAllMocks()` en `beforeEach`), la cual hace fallar **6 de 33 pruebas** en la corrida completa de Vitest (`npm test -- --run`), incluyendo el caso de integración de HU-42 (`TC-H42-WEB-03` y `TC-H42-WEB-04`). Por lo anterior, se mantiene el veredicto **`CHANGES REQUESTED`**.

| Métrica de Calidad | Auditoría Inicial (`02/12/2026 20:55`) | Re-Test (`05/12/2026 20:44`) | Estado |
| :--- | :--- | :--- | :--- |
| **Total de Ítems Evaluados** | 21 (`7` Defectos + `14` TCs) | 22 (`8` Defectos + `14` TCs) | **22 Evaluados** |
| **Ítems Aprobados / Corregidos (`APROBADO`)** | 14 / 21 (`66.7%`) | 18 / 22 (`81.8%`) | **Parcial** |
| **Defectos Abiertos (`ABIERTO`)** | 7 (`1` Crítico, `3` Altos, `3` Medios) | 2 (`1` Crítico, `1` Alto) | **Bloquea Merge** |
| **Casos Fallidos por Regresión (`FALLIDO`)** | 0 | 2 (`TC-H42-WEB-03`, `TC-H42-WEB-04` en suite completa) | **Bloqueado por `BUG-H42-WEB-08`** |
| **Pruebas Focalizadas `-t "HU-42"` (Aisladas)** | 3 / 3 passing (`130` suites omitidas) | 14 / 14 passing (`7` archivos, `165` omitidas) | **Cobertura Ampliada (Aislado OK)** |
| **Suites HU-42 sin `MisionDetalleModal` (8 archivos)** | 118 / 118 (`19` warnings `act(...)`) | 137 / 137 passing (`0` warnings en `stderr`) | **Cumple** |
| **Suite `MisionDetalleModal.test.tsx`** | 23 / 23 passing | 27 / 33 passing, **6 failed** | **Fallido (`BUG-H42-WEB-08`)** |
| **Suite Global Vitest (`npm test -- --run`)** | 133 / 133 archivos, 983 / 983 passing | 171 passed, **1 failed (172)** — 1304 passed, **6 failed (1310)** | **Fallido (Bloqueante)** |
| **Compilación TypeScript (`npx tsc --noEmit`)** | 0 errores | 0 errores | **Cumple** |
| **Análisis Estático ESLint (`npm run lint`)** | 9 errores, 12 advertencias (Exit `1`) | 0 errores, 0 advertencias (Exit `0`) | **Cumple** |
| **Build Producción (`npm run build`)** | 49 rutas compiladas (Webpack, sin `next/font/google`) | 56 rutas compiladas (Webpack, sin `next/font/google`) | **Cumple** |

---

## 2. Registro Técnico de Defectos Detectados y Verificados

### 2.1. `BUG-H42-WEB-01` (Severidad: Crítica — `APROBADO / CORREGIDO`) — Actualización en tiempo real de `cuadrillaEnTerreno` y supresión de toast falso de aceptación ante `LLEGADA_TERRENO`
- **Archivos verificados:**
  - `src/hooks/useIncidentesKanban.ts` (líneas 1059–1242)
  - `src/components/mando/IncidenteDetalleDrawer.tsx` (líneas 295–321 y 633–690)
  - `src/hooks/__tests__/useIncidentesKanban.test.ts` (líneas 1482–1628)
- **Commit de solución:** `fix(misiones): resolver observaciones QA de HU-42 (BUG-H42-WEB-01 a 07)`
- **Resolución verificada en Re-Test (`05/12/2026 20:44`):**
  1. En `useIncidentesKanban.ts`, `handleMisionHitoRegistrado` resuelve el identificador del incidente desde el payload o `getIncidentePorMision(payload.misionId)` y, en caso de ausencia en caché (por no haber abierto previamente el Drawer), consulta `obtenerDetalleMision(payload.misionId, userId)` para registrar el vínculo con `vincularMisionIncidente` y marcar `cuadrillaEnTerreno: true` y `tieneMisionEnCurso: true` tanto en `VERIFICANDO` como en `EN_ATENCION` mediante `marcarCuadrillaEnTerreno`.
  2. En `handleMisionActualizada`, cuando `hitoConfig?.esLlegadaTerreno && esMisionCuadrilla`, se marca `cuadrillaEnTerreno` y se retorna antes de evaluar `esAceptacion`; además `esAceptacion` exige `Boolean(hitoConfig?.esAceptacion) || (!hitoConfig && payload.estado === 'EN_CURSO' && esMisionCuadrilla)`, eliminando el toast espurio `"Asignación Aceptada por Cuadrilla"`.
  3. En `IncidenteDetalleDrawer.tsx`, `handleDespachoExitoso` invoca `vincularMisionIncidente(resultado.mision.id, resultado.incidente.id)` y `handleMisionHito` propaga `cuadrillaEnTerreno: true`, `fechaInicio` y la transición de `estado` a `EN_ATENCION`. Validado mediante la prueba automatizada `HU-42: resuelve incidenteId vía obtenerDetalleMision ante LLEGADA_TERRENO sin incidenteId previo, actualiza cuadrillaEnTerreno y no dispara toast falso de aceptación`.

---

### 2.2. `BUG-H42-WEB-02` (Severidad: Alta — `ABIERTO`) — Desfase persistente del contrato OpenAPI (`src/types/api-generated.d.ts`) respecto a `sgrai-api` (`0.13.0`) y extensión manual de tipos
- **Archivos afectados:**
  - `src/types/api-generated.d.ts` (sin cambios respecto a `develop`)
  - `src/services/incidentesService.ts` (líneas 32–38 y 68–81)
  - `src/types/misiones.ts` (líneas 151–164)
- **Descripción técnica y evidencia de Re-Test (`05/12/2026 20:44`):**
  Aunque la integración de `origin/develop` recuperó los campos transversales previos (`eventoAtpId`, `prioridadSugerida`, `justificacionPrioridad`, `totalReportesTerreno`, `dictamenTerreno`, `motivoNoAbordable`, `fechaCierre`, `tieneMisionDespachada`, `tieneMisionEnCurso` y `registradoPor` en `bitacoraTiempos`), **el archivo `src/types/api-generated.d.ts` no fue regenerado contra la especificación vigente de `sgrai-api` (`http://localhost:3001/openapi.json`, versión `0.13.0` en rama HU-42)**. Al inspeccionar el archivo generado:
  - El path `/api/misiones/{id}/llegada` y el esquema `ReportarLlegadaResponse` siguen ausentes en `src/types/api-generated.d.ts` (ambos presentes en el `openapi.json` en vivo de `sgrai-api`).
  - La propiedad `cuadrillaEnTerreno` sigue ausente en `src/types/api-generated.d.ts` (pese a encontrarse definida en `ListarIncidentesResponse` dentro del `openapi.json` en vivo).
  - `src/services/incidentesService.ts` conserva la extensión manual `& { tieneMisionDespachada?: boolean; tieneMisionEnCurso?: boolean; cuadrillaEnTerreno?: boolean; }` en `IncidenteResumen` (líneas 35–37) y `IncidenteDetalle` (líneas 78–80), contraviniendo `GEMINI.md` §4 (y duplicando `tieneMisionDespachada`/`tieneMisionEnCurso` ya presentes en `api-generated.d.ts`).
- **Remediación requerida:**
  1. Ejecutar `npm run generate-api-types` (equivalente a `npx openapi-typescript http://localhost:3001/openapi.json -o src/types/api-generated.d.ts`) con `sgrai-api` en la rama HU-42 levantado en `:3001`.
  2. Eliminar las propiedades extendidas manualmente en `IncidenteResumen` (`tieneMisionDespachada`, `tieneMisionEnCurso`, `cuadrillaEnTerreno`) y depurar los campos redundantes en `src/types/misiones.ts` que queden cubiertos por el contrato OpenAPI. (Nota: si el endpoint de detalle `GET /api/incidentes/{id}` en `sgrai-api` no expone `cuadrillaEnTerreno` en `IncidenteDetalleResponse`, mantener su derivación desde `misiones` o coordinar su proyección en OpenAPI antes de mergear).

---

### 2.3. `BUG-H42-WEB-03` (Severidad: Alta — `APROBADO / CORREGIDO`) — Preservación de `registradoPor.nombre` tras recarga desde API y precedencia de estados terminales sobre `misionesStore.ts`
- **Archivos verificados:**
  - `src/components/mando/mision/MisionBitacoraSection.tsx` (líneas 97–102)
  - `src/types/misiones.ts` (líneas 151–164)
  - `src/lib/socket/misionesStore.ts` (líneas 14–148)
  - `src/components/mando/mision/MisionDetalleModal.tsx` (líneas 158–172)
  - `src/components/mando/misiones/MisionesTabla.tsx` (líneas 134–136 y 271)
  - `src/hooks/useEncargadoKanbanSocket.ts` (líneas 770–778)
  - `src/lib/socket/__tests__/misionesStore.test.ts` (líneas 1–86)
- **Commit de solución:** `fix(misiones): resolver observaciones QA de HU-42 (BUG-H42-WEB-01 a 07)`
- **Resolución verificada en Re-Test (`05/12/2026 20:44`):**
  1. `MisionBitacoraSection.tsx` resuelve `responsable` evaluando `hito.registradoPorNombre || hito.registradoPor?.nombre || ...`, preservando el nombre del funcionario devuelto por `GET /api/misiones/{id}` en recargas posteriores.
  2. `misionesStore.ts` incorpora `ESTADOS_TERMINALES` (`COMPLETADA`, `RECHAZADA`, `CANCELADA`), `esEstadoMisionTerminal`, `resolverEstadoMisionConCache` y `misionFechaInicioCache` (`getFechaInicioTiempoRealMision`), evitando que un estado transitorio `EN_CURSO` en caché sobrescriba un estado terminal proveniente de la API REST en `MisionDetalleModal.tsx` y `MisionesTabla.tsx`. Además `MisionesTabla.tsx` (línea 271) evalúa `estadoActual === 'RECHAZADA'` y `useEncargadoKanbanSocket.ts` actualiza `misionesStore` en `handleMisionRechazada`.
  3. Verificado en `src/lib/socket/__tests__/misionesStore.test.ts` (3/3 passing). *(Observación de mejora no bloqueante: considerar aplicar igualmente `resolverEstadoMisionConCache(m.id, m.estado)` en `IncidenteMisionesSection.tsx` línea 164 para homogeneidad total con `MisionDetalleModal` y `MisionesTabla`).*

---

### 2.4. `BUG-H42-WEB-04` (Severidad: Alta — `APROBADO / CORREGIDO`) — Cumplimiento de análisis estático ESLint (`npm run lint`)
- **Archivos verificados:**
  - `src/components/mando/KanbanBoard.tsx`
  - `src/components/mando/mision/MisionReportesSection.tsx`
  - `src/components/ui/ToastItem.tsx`
  - `src/hooks/__tests__/useIncidentesKanban.test.ts`
  - `src/components/mando/drawer/IncidenteMisionesSection.tsx`
  - `src/components/mando/drawer/IncidenteUltimoReporteSection.tsx`
  - `src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx`
- **Commit de solución:** `fix(misiones): resolver observaciones QA de HU-42 (BUG-H42-WEB-01 a 07)`
- **Resolución verificada en Re-Test (`05/12/2026 20:44`):**
  La ejecución de `npm run lint` finaliza con código de salida **`0`**, **`0` errores** y **`0` advertencias**, subsanando todos los bloqueos reportados en `KanbanBoard.tsx`, `MisionReportesSection.tsx`, `ToastItem.tsx`, `useIncidentesKanban.test.ts`, `IncidenteMisionesSection.tsx`, `IncidenteUltimoReporteSection.tsx` e `IncidenteDetalleDrawer.test.tsx`.

---

### 2.5. `BUG-H42-WEB-05` (Severidad: Media — `APROBADO / CORREGIDO`) — Centrado cartográfico real en "Ubicar en mapa" y propagación desde `IncidenteDetalleDrawer`
- **Archivos verificados:**
  - `src/components/mando/KanbanBoard.tsx` (líneas 94, 1280, 1331–1340 y 1399–1407)
  - `src/components/mando/MapaOperativoMando.tsx` (líneas 240–267)
  - `src/components/mando/MapaOperativoMandoInner.tsx` (líneas 111, 154–155, 179 y 423–461)
  - `src/components/mando/IncidenteDetalleDrawer.tsx` (líneas 70, 80 y 1162)
- **Commit de solución:** `fix(misiones): resolver observaciones QA de HU-42 (BUG-H42-WEB-01 a 07)`
- **Resolución verificada en Re-Test (`05/12/2026 20:44`):**
  `KanbanBoard.tsx` gestiona el estado `puntoEnfocadoMapa` y pasa `onUbicarEnMapa` tanto a `IncidenteDetalleDrawer` (que lo propaga hacia su `MisionDetalleModal`) como al `MisionDetalleModal` raíz. Al activar la acción, `MapaOperativoMandoInner` limpia `focusLayerRef`, ejecuta `map.setView([latitud, longitud], 16, { animate: true })`, dibuja un marcador vectorial contextual en `focusLayer` y abre su popup con la etiqueta sanitizada (`escapeHtml`) y coordenadas exactas.

---

### 2.6. `BUG-H42-WEB-06` (Severidad: Media — `APROBADO / CORREGIDO`) — Consumo uniforme de `misionesConEstado`, etiqueta `"En Trabajos de Terreno"` y limpieza de warnings `act(...)` en `IncidenteMisionesSection`
- **Archivos verificados:**
  - `src/components/mando/drawer/IncidenteMisionesSection.tsx` (líneas 116–268)
  - `src/components/mando/__tests__/IncidenteMisionesSection.test.tsx` (líneas 45–50)
- **Commit de solución:** `fix(misiones): resolver observaciones QA de HU-42 (BUG-H42-WEB-01 a 07)`
- **Resolución verificada en Re-Test (`05/12/2026 20:44`):**
  Se reemplazó la inicialización vía `queueMicrotask` en `useEffect` por inicialización perezosa `useState(() => getSnapshotEstadosMisiones())`, eliminando por completo las 19 advertencias `act(...)` en `stderr`. Asimismo, `tieneCuadrillaActiva`, `tieneRechazoCuadrillaPendiente`, `misionesActivas` y `renderTarjetaMision` consumen `misionesConEstado` (`estadoActual`), utilizando `obtenerBadgeEstadoMision(mision.estadoActual).label` (`"En Trabajos de Terreno"`). Suite `IncidenteMisionesSection.test.tsx` (19/19) aprobada sin warnings.

---

### 2.7. `BUG-H42-WEB-07` (Severidad: Media — `APROBADO / CORREGIDO`) — Ampliación de cobertura unitaria de HU-42 en `useIncidentesKanban`, `IncidenteCard`, `misionHitos` y `misionesStore`
- **Archivos verificados:**
  - `src/lib/utils/__tests__/misionHitos.test.ts` (5 pruebas passing)
  - `src/lib/socket/__tests__/misionesStore.test.ts` (3 pruebas passing)
  - `src/components/mando/__tests__/IncidenteCard.test.tsx` (líneas 380–413, 2 pruebas HU-42 passing; total 21/21)
  - `src/hooks/__tests__/useIncidentesKanban.test.ts` (líneas 1482–1628, prueba HU-42 passing; total 27/27)
- **Commit de solución:** `fix(misiones): resolver observaciones QA de HU-42 (BUG-H42-WEB-01 a 07)`
- **Resolución verificada en Re-Test (`05/12/2026 20:44`):**
  Se incorporaron las cuatro suites/coberturas solicitadas, elevando los casos filtrados por `-t "HU-42"` de `3` a `14` pruebas distribuidas en `7` archivos. Todas las pruebas unitarias nuevas en `misionHitos.test.ts`, `misionesStore.test.ts`, `IncidenteCard.test.tsx` y `useIncidentesKanban.test.ts` ejecutan y aprueban al 100%.

---

### 2.8. `BUG-H42-WEB-08` (Severidad: Crítica — `ABIERTO`, Nueva Regresión en Re-Test) — Fallo masivo (`6/33` tests) en `MisionDetalleModal.test.tsx` por `vi.restoreAllMocks()` en `beforeEach` tras merge con `develop`
- **Archivo afectado:**
  - `src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx` (líneas 27–38, 1646–1648 y 1813)
- **Descripción técnica y causa raíz:**
  Durante la resolución de conflictos en el merge `Merge remote-tracking branch 'origin/develop' into feature/H42-reporte-llegada-cuadrilla`, se introdujo `vi.restoreAllMocks();` dentro de `beforeEach` (línea 33) manteniendo al mismo tiempo la factoría `vi.mock('@/lib/socket/client', () => ({ getSocket: vi.fn(() => mockSocket) }))` y `vi.mocked(socketClient.getSocket).mockReturnValue(mockSocket as never)` (línea 37).
  Cuando la prueba `BUG-INT-34` (línea 1647) y `BUG-H68-WEB-03 y BUG-H68-WEB-04` (línea 1813) invocan `vi.spyOn(socketClient, 'getSocket')`, la ejecución de `vi.restoreAllMocks()` al inicio del `beforeEach` siguiente revierte el wrapper del espía y deja `socketClient.getSocket` sin método `mockReturnValue`, provocando el fallo en cascada de las **6 pruebas posteriores** en toda corrida completa del archivo o del repositorio (`npm test -- --run`):
  1. `BUG-INT-35: resuelve URLs relativas /uploads sin hardcodear localhost:3000 y bloquea esquemas inseguros`
  2. `BUG-H68-WEB-01: un evento incidente:actualizado con EVALUACION_PRIORIDAD no debe cerrar una misión de verificación activa`
  3. `BUG-H68-WEB-03 y BUG-H68-WEB-04: protege la recarga post-cierre al desmontar y usa roomManager sin expulsar salas compartidas`
  4. `HU-42: inserta reactivamente LLEGADA_TERRENO en la bitácora, muestra coordenadas, delegado y actualiza badge a En Trabajos de Terreno`
  5. `HU-40: inserta reactivamente MISION_ACEPTADA en la bitácora y actualiza el badge a En Trabajos de Terreno`
  6. `estandariza despacho DESPACHADA de patrulla y usa líder de patrulla como fallback en bitácora`
  Error exacto observado: `TypeError: vi.mocked(...).mockReturnValue is not a function` en `MisionDetalleModal.test.tsx:37:39`. (El comando aislado `npm test -- --run -t "HU-42"` no detecta este fallo porque el filtro omite `BUG-INT-34`).
- **Remediación requerida:**
  En `src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx`, retirar `vi.restoreAllMocks()` de `beforeEach` (dejando únicamente `vi.clearAllMocks()`, acorde con `develop`), y reemplazar los dos llamados a `vi.spyOn(socketClient, 'getSocket').mockReturnValue(...)` en las líneas 1646–1648 y 1813 por `vi.mocked(socketClient.getSocket).mockReturnValue(...)` (siguiendo el patrón de la línea 1494) junto con limpieza explícita de espías locales en `misionesService` si corresponde.

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-H42-WEB-01** | Actualización reactiva de `cuadrillaEnTerreno` en tarjeta Kanban y supresión de toast falso de aceptación ante `LLEGADA_TERRENO` | Tiempo Real / Reactividad UI | Hook / Integración | Crítica | Tablero Kanban cargado sin haber abierto el Drawer de detalle del incidente; misión de cuadrilla en estado `DESPACHADA` o `EN_CURSO`. | Evento `mision:hito_registrado` (`hito: 'LLEGADA_TERRENO'`, sin `incidenteId`) seguido de `mision:actualizada` (`estado: 'EN_CURSO'`, `cuadrillaId`, `hito.hito: 'LLEGADA_TERRENO'`) | La tarjeta actualiza el chip a `"En terreno"` (`cuadrillaEnTerreno: true`) resolviendo `incidenteId` si no está cacheado y se muestra únicamente el toast `"Llegada a Terreno"`. | En Re-Test: `handleMisionHitoRegistrado` resuelve `incidenteId` vía `obtenerDetalleMision`, marca `cuadrillaEnTerreno: true` y `handleMisionActualizada` suprime el toast falso de aceptación (`useIncidentesKanban.test.ts` passing). | APROBADO | 02/12/2026 20:55 | 05/12/2026 20:44 | fix(misiones): resolver observaciones QA de HU-42 (BUG-H42-WEB-01 a 07) |
| **BUG-H42-WEB-02** | Sincronización de contrato OpenAPI (`src/types/api-generated.d.ts`) respecto a `sgrai-api` `0.13.0` y eliminación de extensiones manuales | Contrato / Tipos | Estático / Integración | Alta | Backend `sgrai-api` en ejecución exponiendo `GET /openapi.json` (`v0.13.0`). | Endpoints `/api/misiones/{id}/llegada`, `/api/incidentes` (`cuadrillaEnTerreno`) y `/api/misiones/{id}` (`registradoPor`) | `api-generated.d.ts` refleja el spec vigente sin extensiones manuales `& { ... }` en `incidentesService.ts` ni pérdida de campos de `develop`. | En Re-Test: El merge recuperó campos de `develop` y `registradoPor`, pero `api-generated.d.ts` no fue regenerado (siguen ausentes `/api/misiones/{id}/llegada`, `ReportarLlegadaResponse` y `cuadrillaEnTerreno`) y `incidentesService.ts` mantiene `& { ... }`. | ABIERTO | 02/12/2026 20:55 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H42-WEB-03** | Preservación del responsable real (`registradoPor.nombre`) tras recarga desde API y precedencia de estados terminales sobre `misionesStore.ts` | Integridad de Datos / Estado | Componente / Store | Alta | Misión con hito `LLEGADA_TERRENO` registrado por Administrador o misión finalizada (`COMPLETADA` / `RECHAZADA`) tras haber estado `EN_CURSO` en caché. | Respuesta `GET /api/misiones/{id}` con `registradoPor: { id, nombre, email }` y `estado: 'COMPLETADA'` | `MisionBitacoraSection` muestra `hito.registradoPor.nombre`, `MisionDetalleModal` actualiza `fechaInicio`, y estados terminales de API prevalecen sobre caché `EN_CURSO`. | En Re-Test: `MisionBitacoraSection` evalúa `hito.registradoPor?.nombre`; `misionesStore` implementa `resolverEstadoMisionConCache` y `misionFechaInicioCache`; `MisionesTabla` e `useEncargadoKanbanSocket` protegen estados terminales (`misionesStore.test.ts` 3/3 passing). | APROBADO | 02/12/2026 20:55 | 05/12/2026 20:44 | fix(misiones): resolver observaciones QA de HU-42 (BUG-H42-WEB-01 a 07) |
| **BUG-H42-WEB-04** | Cumplimiento de análisis estático ESLint institucional (`npm run lint`) sin errores ni advertencias | Calidad de Código / CI | Estático | Alta | Repositorio `sgrai-web` en rama `feature/H42-reporte-llegada-cuadrilla`. | Ejecución de `npm run lint` | Código de salida `0` con `0` errores y `0` advertencias bloqueantes en CI. | En Re-Test: `npm run lint` finaliza con código de salida `0`, `0` errores y `0` advertencias en todo el repositorio. | APROBADO | 02/12/2026 20:55 | 05/12/2026 20:44 | fix(misiones): resolver observaciones QA de HU-42 (BUG-H42-WEB-01 a 07) |
| **BUG-H42-WEB-05** | Centrado cartográfico real en `(lat, lng)` al presionar "Ubicar en mapa" y disponibilidad del botón desde `IncidenteDetalleDrawer` | Funcional / GIS | Componente / Integración | Media | Detalle de misión con hito `LLEGADA_TERRENO` con coordenadas `(-39.81422, -73.24589)` abierto desde Kanban o Drawer. | Clic en botón `"Ubicar en mapa"` dentro de `MisionBitacoraSection` | El botón se renderiza tanto desde `KanbanBoard` como desde `IncidenteDetalleDrawer` y centra `MapaOperativoMando` en `(-39.81422, -73.24589)` con marcador visual. | En Re-Test: `IncidenteDetalleDrawer` propaga `onUbicarEnMapa`; `KanbanBoard` alimenta `puntoEnfocadoMapa` y `MapaOperativoMandoInner` ejecuta `map.setView` (zoom 16), marcador SVG en `focusLayer` y popup. | APROBADO | 02/12/2026 20:55 | 05/12/2026 20:44 | fix(misiones): resolver observaciones QA de HU-42 (BUG-H42-WEB-01 a 07) |
| **BUG-H42-WEB-06** | Consumo de estado reactivo `misionesConEstado`, etiqueta `"En Trabajos de Terreno"` y ausencia de warnings `act(...)` en `IncidenteMisionesSection.tsx` | Reactividad UI / Calidad | Componente / Unitario | Media | Drawer de incidente abierto o montaje de suite `IncidenteMisionesSection.test.tsx`. | Actualización de `misionesStore` a `EN_CURSO` y ejecución de Vitest en `IncidenteMisionesSection.test.tsx` | Las tarjetas de misión reflejan `estadosTiempoReal` con etiqueta `"En Trabajos de Terreno"` y la suite ejecuta con `0` warnings en `stderr`. | En Re-Test: `IncidenteMisionesSection` consume `misionesConEstado` con `obtenerBadgeEstadoMision(mision.estadoActual).label`, inicializa estado directo en `useState` y la suite ejecuta `19/19` con `0` warnings en `stderr`. | APROBADO | 02/12/2026 20:55 | 05/12/2026 20:44 | fix(misiones): resolver observaciones QA de HU-42 (BUG-H42-WEB-01 a 07) |
| **BUG-H42-WEB-07** | Cobertura automatizada integral de HU-42 en `useIncidentesKanban.test.ts`, `IncidenteCard.test.tsx`, `misionHitos.test.ts` y `misionesStore.test.ts` | Calidad de Pruebas / Cobertura | Unitario | Media | Ejecución de suites unitarias en Vitest (`npm test -- --run -t "HU-42"`). | Pruebas para `LLEGADA_TERRENO` en Kanban, chips `badge-llegada-terreno` / `badge-sin-llegada-terreno`, `misionHitos` y `misionesStore` | Cobertura unitaria completa para todos los módulos introducidos o modificados por HU-42. | En Re-Test: Se crearon `misionHitos.test.ts` (5) y `misionesStore.test.ts` (3), y se agregaron pruebas HU-42 en `IncidenteCard.test.tsx` (2) y `useIncidentesKanban.test.ts` (1); el filtro `-t "HU-42"` pasa `14/14` en `7` archivos. | APROBADO | 02/12/2026 20:55 | 05/12/2026 20:44 | fix(misiones): resolver observaciones QA de HU-42 (BUG-H42-WEB-01 a 07) |
| **BUG-H42-WEB-08** | Fallo de 6 pruebas en `MisionDetalleModal.test.tsx` (incluyendo HU-42) por `vi.restoreAllMocks()` en `beforeEach` tras merge con `develop` | Calidad de Pruebas / Regresión CI | Componente / Regresión | Crítica | Ejecución completa de `npm test -- --run` o `npx vitest run src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx`. | `vi.restoreAllMocks()` en línea 33 interactuando con `vi.spyOn(socketClient, 'getSocket')` en línea 1647 (`BUG-INT-34`) | `33/33` pruebas en `MisionDetalleModal.test.tsx` y `1310/1310` en suite global aprobadas sin excepciones. | Falla en `beforeEach` (línea 37) para `6` pruebas (`BUG-INT-35`, `BUG-H68-WEB-01`, `BUG-H68-WEB-03`, `HU-42`, `HU-40`, `DESPACHADA patrulla`) con `TypeError: vi.mocked(...).mockReturnValue is not a function`. | ABIERTO | 05/12/2026 20:44 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **TC-H42-WEB-01** | Suscripción de `useEncargadoKanbanSocket` a `mision:hito_registrado` y `mision:actualizada`, actualización de `misionesStore` y limpieza al desmontar | Tiempo Real / WebSocket | Hook / Unitario | Crítica | Montaje de `useEncargadoKanbanSocket` con cliente Socket.io activo. | Evento `mision:hito_registrado` (`hito: 'LLEGADA_TERRENO'`) y `mision:actualizada` (`estado: 'EN_PROCESO'`) | El hook registra listeners, actualiza `misionesStore`, actualiza `ultimoEvento` y ejecuta `socket.off` al desmontar. | En Re-Test: `useEncargadoKanbanSocket.test.ts` (`24/24` passing) mantiene listeners, actualiza `ultimoEvento`, sincroniza `misionesStore` y limpia suscripciones al desmontar. | APROBADO | 02/12/2026 20:55 | 05/12/2026 20:44 | feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42) |
| **TC-H42-WEB-02** | Normalización defensiva de payload WebSocket `mision:hito_registrado` en variantes plana y anidada | Lógica de Dominio / Resiliencia | Utilidad / Unitario | Alta | Inspección y ejecución de `normalizarPayloadHitoMision` y `obtenerConfigHito`. | Payload plano (`hito: 'LLEGADA_TERRENO'`) y anidado (`hito: { hito: 'LLEGADA_TERRENO', creado_en, latitud, longitud }`) | Retorna `MisionHitoRegistradoPayload` tipado o `null` ante entrada inválida; `obtenerConfigHito` resuelve `etiqueta: 'Llegada a Terreno'` y `esLlegadaTerreno: true`. | En Re-Test: Verificado mediante `misionHitos.test.ts` (`5/5` passing) cubriendo normalización plana, anidada y rechazo de entradas nulas. | APROBADO | 02/12/2026 20:55 | 05/12/2026 20:44 | feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42) |
| **TC-H42-WEB-03** | Inserción reactiva del hito `LLEGADA_TERRENO` en la bitácora vertical de `MisionDetalleModal` sin recargar la página | Reactividad UI / Timeline | Componente | Crítica | `MisionDetalleModal` abierto sobre misión `DESPACHADA` escuchando sala `mision:{id}`. | Evento `registrarHitoMisionTiempoReal` / `mision:hito_registrado` con `hito: 'LLEGADA_TERRENO'` | La sección `MisionBitacoraSection` inserta inmediatamente el bloque `"Llegada a Terreno"` destacando la tarjeta con borde mint. | En Re-Test: Pasa en ejecución aislada (`-t "HU-42"`), pero **falla** al ejecutar la suite completa de `MisionDetalleModal.test.tsx` y `npm test -- --run` por regresión en `beforeEach` (`BUG-H42-WEB-08`). | FALLIDO | 02/12/2026 20:55 | 05/12/2026 20:44 | Pendiente (Rechazado en Code Review) |
| **TC-H42-WEB-04** | Despliegue de coordenadas GPS `(latitud, longitud)` y nombre del responsable recibido por WebSocket en la bitácora | Funcional / UI | Componente | Alta | Hito `LLEGADA_TERRENO` recibido vía socket con `latitud: -39.81422`, `longitud: -73.24589` y `registradoPor.nombre: 'Carlos Muñoz'`. | Payload `mision:hito_registrado` con coordenadas numéricas y objeto `registradoPor` | La bitácora renderiza `"-39.81422, -73.24589"` en formato monoespaciado y `"Reportado por: Carlos Muñoz"`. | En Re-Test: `MisionBitacoraSection` conserva el renderizado y `misionesStore.test.ts` pasa (`3/3`), pero la verificación integrada en `MisionDetalleModal.test.tsx` **falla** en corrida completa debido a `BUG-H42-WEB-08`. | FALLIDO | 02/12/2026 20:55 | 05/12/2026 20:44 | Pendiente (Rechazado en Code Review) |
| **TC-H42-WEB-05** | Formateo de fecha y hora de llegada a terreno en zona horaria Chile Continental (`America/Santiago`) | Regla de Formato / Localización | Utilidad / Componente | Alta | Timestamp ISO 8601 UTC emitido por el servidor. | `timestamp: '2026-11-17T22:00:00.000Z'` procesado por `formatearFechaHoraChile` | Conversión exacta a horario de Chile Continental (`17-11-2026` y `19:00:00` en formato `es-CL` 24h). | En Re-Test: Certificado en `misionHitos.test.ts` (`formatea fechas ISO en zona horaria Chile Continental`): `2026-11-17T22:00:00.000Z` -> `17-11-2026` / `19:00:00`. | APROBADO | 02/12/2026 20:55 | 05/12/2026 20:44 | feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42) |
| **TC-H42-WEB-06** | Transición del estado normalizado y badge institucional a `"En Trabajos de Terreno"` | Funcional / UI | Utilidad / Componente | Crítica | Misión en estado `DESPACHADA` recibe `EN_CURSO`, `EN_PROCESO` o `EN_TERRENO`. | `normalizarEstadoMision` y `obtenerBadgeEstadoMision` en `MisionDetalleHeader`, `MisionesTabla` e `IncidenteMisionesSection` | El estado normalizado mapea el chip a `"En Trabajos de Terreno"` con variante semántica `warning` sin recargar la página. | En Re-Test: Verificado al 100% en `misionHitos.test.ts`, `MisionesModal.test.tsx` (`5/5`) e `IncidenteMisionesSection.test.tsx` (`19/19`). | APROBADO | 02/12/2026 20:55 | 05/12/2026 20:44 | feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42) |
| **TC-H42-WEB-07** | Actualización en tiempo real de fila en `MisionesTabla` (`MisionesModal`) de `"Despachada"` a `"En Trabajos de Terreno"` | Reactividad UI / Listado | Componente | Alta | `MisionesModal` abierto mostrando misión `MIS-2026-0042` en estado `DESPACHADA`. | Invocación de `actualizarEstadoMisionTiempoReal({ misionId: 'mis-tabla-h42', estado: 'EN_CURSO' })` | La fila correspondiente en `MisionesTabla` muta su badge a `"En Trabajos de Terreno"` en vivo. | En Re-Test: Verificado en `MisionesModal.test.tsx` (`5/5` passing sin warnings): el badge transiciona de `"Despachada"` a `"En Trabajos de Terreno"`. | APROBADO | 02/12/2026 20:55 | 05/12/2026 20:44 | feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42) |
| **TC-H42-WEB-08** | Estandarización de iconografía Lucide (`MapPinCheck`, `Send`, `CheckCircle2`, `FileCheck`), geometría plana (`0px`) y ausencia de emojis | Guía de Estilo / UI | Componente | Media | Inspección visual y pruebas de `MisionBitacoraSection` y `MisionDetalleHeader`. | Renderizado de bitácora con hitos `DESPACHADA`, `MISION_ACEPTADA` y `LLEGADA_TERRENO` | Uso exclusivo de iconos `lucide-react`, bordes rectos (`--radius-none: 0px`) y cero caracteres emoji. | En Re-Test: `MisionBitacoraSection` y `IncidenteCard` mantienen íconos vectoriales estandarizados (`MapPinCheck`, `Hourglass`, `Send`, `CheckCircle2`) y geometría plana `0px`. | APROBADO | 02/12/2026 20:55 | 05/12/2026 20:44 | feat(misiones): estandarizar bitácora cronológica e iconografía entre patrulla y cuadrilla |
| **TC-H42-WEB-09** | Renderizado condicional de chip `"En terreno"` vs `"Sin llegada a terreno"` en `IncidenteCard` según `cuadrillaEnTerreno` | Funcional / UI | Componente | Alta | Tarjeta en columna `EN_ATENCION` con `cuadrillaEnTerreno: false` o `cuadrillaEnTerreno: true`. | Props `incidente={{ estado: 'EN_ATENCION', cuadrillaEnTerreno: true/false }}` | Muestra chip `warning` `"Sin llegada a terreno"` si es `false`, y chip `success` `"En terreno"` con ícono `MapPinCheck` si es `true`. | En Re-Test: Verificado mediante `IncidenteCard.test.tsx` (`21/21` passing, incluyendo las 2 pruebas dedicadas `HU-42` para ambos chips). | APROBADO | 02/12/2026 20:55 | 05/12/2026 20:44 | feat(mando): agregar chip de llegada a terreno de cuadrilla en IncidenteCard |
| **TC-H42-WEB-10** | Deduplicación y ordenamiento cronológico ascendente en `combinarBitacoraConTiempoReal` | Concurrencia / Resiliencia | Utilidad | Media | Bitácora base y buffer en tiempo real contienen el hito `LLEGADA_TERRENO` (con igual o distinto `id`). | Arreglos `baseBitacora` y `hitosTiempoReal` en `combinarBitacoraConTiempoReal` | Evita duplicados de `LLEGADA_TERRENO` y ordena los hitos ascendentemente por `timestamp`. | En Re-Test: Verificado mediante `misionHitos.test.ts` (`combinarBitacoraConTiempoReal` deduplica `LLEGADA_TERRENO` conservando el registro REST). | APROBADO | 02/12/2026 20:55 | 05/12/2026 20:44 | feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42) |
| **TC-H42-WEB-11** | Compilación estricta TypeScript (`tsc --noEmit`), build productivo Webpack (`next build`) y ausencia de `next/font/google` | Build / Tipado / CI | Estático / Build | Crítica | Dependencias instaladas y fuentes locales en `src/fonts/noto-sans/`. | `npx tsc --noEmit`, `npm run build` y `grep -rn "next/font/google" src` | Compilación de TypeScript y Next.js Webpack exitosa (`0` errores) utilizando `next/font/local` (`Noto Sans`). | En Re-Test: `tsc --noEmit` termina con exit `0`, `npm run build` compila `56` rutas (51 estáticas prerenderizadas) y `grep -rn "next/font/google" src` retorna `OK: sin Google Fonts`. | APROBADO | 02/12/2026 20:55 | 05/12/2026 20:44 | fix(build): auto-alojar Noto Sans con next/font/local para evitar fallo de Google Fonts en Docker |
| **TC-H42-WEB-12** | Verificación de seguridad RBAC en `POST /api/misiones/{id}/llegada` (`401` sin token y `403` sin permiso `misiones:terreno:ejecutar`) | Seguridad / RBAC | Integración API (cURL) | Crítica | Servicio `sgrai-api` (`:3001`) activo en entorno local. | `POST /api/misiones/{id}/llegada` sin cabecera `Authorization` y con Bearer JWT de `encargado@valdivia.cl` | `401 Unauthorized` sin JWT; `403 Forbidden` para Encargado por ausencia de permiso `misiones:terreno:ejecutar`. | En Re-Test (`http://localhost:3001`): `401` (`"Se requiere cabecera de autenticación..."`) y `403` (`"No cuenta con el permiso requerido: misiones:terreno:ejecutar"`). | APROBADO | 02/12/2026 20:55 | 05/12/2026 20:44 | feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42) |
| **TC-H42-WEB-13** | Verificación de proyección de `cuadrillaEnTerreno` y `bitacoraTiempos` en `GET /api/incidentes` y `GET /api/misiones/{id}` | Integración API | Integración API (cURL) | Alta | Token JWT válido de `encargado@valdivia.cl` emitido por `POST /api/seguridad/login`. | `GET /api/incidentes?estado=EN_ATENCION&limit=2` y `GET /api/misiones/{id}` con `Authorization: Bearer <token>` | `200 OK` incluyendo campo booleano `cuadrillaEnTerreno` en resumen de incidentes y arreglo `bitacoraTiempos` en detalle de misión. | En Re-Test (`http://localhost:3001`): Ambos endpoints responden `200 OK` retornando `cuadrillaEnTerreno: false` y `bitacoraTiempos` completos con objeto `registradoPor`. | APROBADO | 02/12/2026 20:55 | 05/12/2026 20:44 | feat(mando): agregar chip de llegada a terreno de cuadrilla en IncidenteCard |
| **TC-H42-WEB-14** | Entrega de manual de usuario institucional de seguimiento en `/docs/manuals/H42-seguimiento-llegada-terreno.md` | Documentación / Estándar | Repositorio | Alta | Revisión de `docs/manuals/H42-seguimiento-llegada-terreno.md` respecto a `GEMINI.md` §7. | Inspección de estructura, roles, flujo numerado, casos especiales y relación entre repositorios | Manual en ruta canónica con roles, objetivo, pasos de supervisión, sin emojis y referencia a `sgrai-api` y `sgrai-pwa`. | Archivo presente (`36` líneas) documentando flujo de toast, tabla, bitácora y relación con `sgrai-api` y `sgrai-pwa`. | APROBADO | 02/12/2026 20:55 | 05/12/2026 20:44 | feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42) |

---

## 4. Bloque TSV

````tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H42-WEB-01	Actualización reactiva de cuadrillaEnTerreno en tarjeta Kanban y supresión de toast falso de aceptación ante LLEGADA_TERRENO	Tiempo Real / Reactividad UI	Hook / Integración	Crítica	Tablero Kanban cargado sin haber abierto el Drawer de detalle del incidente; misión de cuadrilla en estado DESPACHADA o EN_CURSO.	Evento mision:hito_registrado (hito: 'LLEGADA_TERRENO', sin incidenteId) seguido de mision:actualizada (estado: 'EN_CURSO', cuadrillaId, hito.hito: 'LLEGADA_TERRENO')	La tarjeta actualiza el chip a "En terreno" (cuadrillaEnTerreno: true) resolviendo incidenteId si no está cacheado y se muestra únicamente el toast "Llegada a Terreno".	En Re-Test: handleMisionHitoRegistrado resuelve incidenteId vía obtenerDetalleMision, marca cuadrillaEnTerreno: true y handleMisionActualizada suprime el toast falso de aceptación (useIncidentesKanban.test.ts passing).	APROBADO	02/12/2026 20:55	05/12/2026 20:44	fix(misiones): resolver observaciones QA de HU-42 (BUG-H42-WEB-01 a 07)
BUG-H42-WEB-02	Sincronización de contrato OpenAPI (src/types/api-generated.d.ts) respecto a sgrai-api 0.13.0 y eliminación de extensiones manuales	Contrato / Tipos	Estático / Integración	Alta	Backend sgrai-api en ejecución exponiendo GET /openapi.json (v0.13.0).	Endpoints /api/misiones/{id}/llegada, /api/incidentes (cuadrillaEnTerreno) y /api/misiones/{id} (registradoPor)	api-generated.d.ts refleja el spec vigente sin extensiones manuales & { ... } en incidentesService.ts ni pérdida de campos de develop.	En Re-Test: El merge recuperó campos de develop y registradoPor, pero api-generated.d.ts no fue regenerado (siguen ausentes /api/misiones/{id}/llegada, ReportarLlegadaResponse y cuadrillaEnTerreno) y incidentesService.ts mantiene & { ... }.	ABIERTO	02/12/2026 20:55	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H42-WEB-03	Preservación del responsable real (registradoPor.nombre) tras recarga desde API y precedencia de estados terminales sobre misionesStore.ts	Integridad de Datos / Estado	Componente / Store	Alta	Misión con hito LLEGADA_TERRENO registrado por Administrador o misión finalizada (COMPLETADA / RECHAZADA) tras haber estado EN_CURSO en caché.	Respuesta GET /api/misiones/{id} con registradoPor: { id, nombre, email } y estado: 'COMPLETADA'	MisionBitacoraSection muestra hito.registradoPor.nombre, MisionDetalleModal actualiza fechaInicio, y estados terminales de API prevalecen sobre caché EN_CURSO.	En Re-Test: MisionBitacoraSection evalúa hito.registradoPor?.nombre; misionesStore implementa resolverEstadoMisionConCache y misionFechaInicioCache; MisionesTabla e useEncargadoKanbanSocket protegen estados terminales (misionesStore.test.ts 3/3 passing).	APROBADO	02/12/2026 20:55	05/12/2026 20:44	fix(misiones): resolver observaciones QA de HU-42 (BUG-H42-WEB-01 a 07)
BUG-H42-WEB-04	Cumplimiento de análisis estático ESLint institucional (npm run lint) sin errores ni advertencias	Calidad de Código / CI	Estático	Alta	Repositorio sgrai-web en rama feature/H42-reporte-llegada-cuadrilla.	Ejecución de npm run lint	Código de salida 0 con 0 errores y 0 advertencias bloqueantes en CI.	En Re-Test: npm run lint finaliza con código de salida 0, 0 errores y 0 advertencias en todo el repositorio.	APROBADO	02/12/2026 20:55	05/12/2026 20:44	fix(misiones): resolver observaciones QA de HU-42 (BUG-H42-WEB-01 a 07)
BUG-H42-WEB-05	Centrado cartográfico real en (lat, lng) al presionar "Ubicar en mapa" y disponibilidad del botón desde IncidenteDetalleDrawer	Funcional / GIS	Componente / Integración	Media	Detalle de misión con hito LLEGADA_TERRENO con coordenadas (-39.81422, -73.24589) abierto desde Kanban o Drawer.	Clic en botón "Ubicar en mapa" dentro de MisionBitacoraSection	El botón se renderiza tanto desde KanbanBoard como desde IncidenteDetalleDrawer y centra MapaOperativoMando en (-39.81422, -73.24589) con marcador visual.	En Re-Test: IncidenteDetalleDrawer propaga onUbicarEnMapa; KanbanBoard alimenta puntoEnfocadoMapa y MapaOperativoMandoInner ejecuta map.setView (zoom 16), marcador SVG en focusLayer y popup.	APROBADO	02/12/2026 20:55	05/12/2026 20:44	fix(misiones): resolver observaciones QA de HU-42 (BUG-H42-WEB-01 a 07)
BUG-H42-WEB-06	Consumo de estado reactivo misionesConEstado, etiqueta "En Trabajos de Terreno" y ausencia de warnings act(...) en IncidenteMisionesSection.tsx	Reactividad UI / Calidad	Componente / Unitario	Media	Drawer de incidente abierto o montaje de suite IncidenteMisionesSection.test.tsx.	Actualización de misionesStore a EN_CURSO y ejecución de Vitest en IncidenteMisionesSection.test.tsx	Las tarjetas de misión reflejan estadosTiempoReal con etiqueta "En Trabajos de Terreno" y la suite ejecuta con 0 warnings en stderr.	En Re-Test: IncidenteMisionesSection consume misionesConEstado con obtenerBadgeEstadoMision(mision.estadoActual).label, inicializa estado directo en useState y la suite ejecuta 19/19 con 0 warnings en stderr.	APROBADO	02/12/2026 20:55	05/12/2026 20:44	fix(misiones): resolver observaciones QA de HU-42 (BUG-H42-WEB-01 a 07)
BUG-H42-WEB-07	Cobertura automatizada integral de HU-42 en useIncidentesKanban.test.ts, IncidenteCard.test.tsx, misionHitos.test.ts y misionesStore.test.ts	Calidad de Pruebas / Cobertura	Unitario	Media	Ejecución de suites unitarias en Vitest (npm test -- --run -t "HU-42").	Pruebas para LLEGADA_TERRENO en Kanban, chips badge-llegada-terreno / badge-sin-llegada-terreno, misionHitos y misionesStore	Cobertura unitaria completa para todos los módulos introducidos o modificados por HU-42.	En Re-Test: Se crearon misionHitos.test.ts (5) y misionesStore.test.ts (3), y se agregaron pruebas HU-42 en IncidenteCard.test.tsx (2) y useIncidentesKanban.test.ts (1); el filtro -t "HU-42" pasa 14/14 en 7 archivos.	APROBADO	02/12/2026 20:55	05/12/2026 20:44	fix(misiones): resolver observaciones QA de HU-42 (BUG-H42-WEB-01 a 07)
BUG-H42-WEB-08	Fallo de 6 pruebas en MisionDetalleModal.test.tsx (incluyendo HU-42) por vi.restoreAllMocks() en beforeEach tras merge con develop	Calidad de Pruebas / Regresión CI	Componente / Regresión	Crítica	Ejecución completa de npm test -- --run o npx vitest run src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx.	vi.restoreAllMocks() en línea 33 interactuando con vi.spyOn(socketClient, 'getSocket') en línea 1647 (BUG-INT-34)	33/33 pruebas en MisionDetalleModal.test.tsx y 1310/1310 en suite global aprobadas sin excepciones.	Falla en beforeEach (línea 37) para 6 pruebas (BUG-INT-35, BUG-H68-WEB-01, BUG-H68-WEB-03, HU-42, HU-40, DESPACHADA patrulla) con TypeError: vi.mocked(...).mockReturnValue is not a function.	ABIERTO	05/12/2026 20:44	(Pendiente)	Pendiente (Rechazado en Code Review)
TC-H42-WEB-01	Suscripción de useEncargadoKanbanSocket a mision:hito_registrado y mision:actualizada, actualización de misionesStore y limpieza al desmontar	Tiempo Real / WebSocket	Hook / Unitario	Crítica	Montaje de useEncargadoKanbanSocket con cliente Socket.io activo.	Evento mision:hito_registrado (hito: 'LLEGADA_TERRENO') y mision:actualizada (estado: 'EN_PROCESO')	El hook registra listeners, actualiza misionesStore, actualiza ultimoEvento y ejecuta socket.off al desmontar.	En Re-Test: useEncargadoKanbanSocket.test.ts (24/24 passing) mantiene listeners, actualiza ultimoEvento, sincroniza misionesStore y limpia suscripciones al desmontar.	APROBADO	02/12/2026 20:55	05/12/2026 20:44	feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42)
TC-H42-WEB-02	Normalización defensiva de payload WebSocket mision:hito_registrado en variantes plana y anidada	Lógica de Dominio / Resiliencia	Utilidad / Unitario	Alta	Inspección y ejecución de normalizarPayloadHitoMision y obtenerConfigHito.	Payload plano (hito: 'LLEGADA_TERRENO') y anidado (hito: { hito: 'LLEGADA_TERRENO', creado_en, latitud, longitud })	Retorna MisionHitoRegistradoPayload tipado o null ante entrada inválida; obtenerConfigHito resuelve etiqueta: 'Llegada a Terreno' y esLlegadaTerreno: true.	En Re-Test: Verificado mediante misionHitos.test.ts (5/5 passing) cubriendo normalización plana, anidada y rechazo de entradas nulas.	APROBADO	02/12/2026 20:55	05/12/2026 20:44	feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42)
TC-H42-WEB-03	Inserción reactiva del hito LLEGADA_TERRENO en la bitácora vertical de MisionDetalleModal sin recargar la página	Reactividad UI / Timeline	Componente	Crítica	MisionDetalleModal abierto sobre misión DESPACHADA escuchando sala mision:{id}.	Evento registrarHitoMisionTiempoReal / mision:hito_registrado con hito: 'LLEGADA_TERRENO'	La sección MisionBitacoraSection inserta inmediatamente el bloque "Llegada a Terreno" destacando la tarjeta con borde mint.	En Re-Test: Pasa en ejecución aislada (-t "HU-42"), pero falla al ejecutar la suite completa de MisionDetalleModal.test.tsx y npm test -- --run por regresión en beforeEach (BUG-H42-WEB-08).	FALLIDO	02/12/2026 20:55	05/12/2026 20:44	Pendiente (Rechazado en Code Review)
TC-H42-WEB-04	Despliegue de coordenadas GPS (latitud, longitud) y nombre del responsable recibido por WebSocket en la bitácora	Funcional / UI	Componente	Alta	Hito LLEGADA_TERRENO recibido vía socket con latitud: -39.81422, longitud: -73.24589 y registradoPor.nombre: 'Carlos Muñoz'.	Payload mision:hito_registrado con coordenadas numéricas y objeto registradoPor	La bitácora renderiza "-39.81422, -73.24589" en formato monoespaciado y "Reportado por: Carlos Muñoz".	En Re-Test: MisionBitacoraSection conserva el renderizado y misionesStore.test.ts pasa (3/3), pero la verificación integrada en MisionDetalleModal.test.tsx falla en corrida completa debido a BUG-H42-WEB-08.	FALLIDO	02/12/2026 20:55	05/12/2026 20:44	Pendiente (Rechazado en Code Review)
TC-H42-WEB-05	Formateo de fecha y hora de llegada a terreno en zona horaria Chile Continental (America/Santiago)	Regla de Formato / Localización	Utilidad / Componente	Alta	Timestamp ISO 8601 UTC emitido por el servidor.	timestamp: '2026-11-17T22:00:00.000Z' procesado por formatearFechaHoraChile	Conversión exacta a horario de Chile Continental (17-11-2026 y 19:00:00 en formato es-CL 24h).	En Re-Test: Certificado en misionHitos.test.ts (formatea fechas ISO en zona horaria Chile Continental): 2026-11-17T22:00:00.000Z -> 17-11-2026 / 19:00:00.	APROBADO	02/12/2026 20:55	05/12/2026 20:44	feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42)
TC-H42-WEB-06	Transición del estado normalizado y badge institucional a "En Trabajos de Terreno"	Funcional / UI	Utilidad / Componente	Crítica	Misión en estado DESPACHADA recibe EN_CURSO, EN_PROCESO o EN_TERRENO.	normalizarEstadoMision y obtenerBadgeEstadoMision en MisionDetalleHeader, MisionesTabla e IncidenteMisionesSection	El estado normalizado mapea el chip a "En Trabajos de Terreno" con variante semántica warning sin recargar la página.	En Re-Test: Verificado al 100% en misionHitos.test.ts, MisionesModal.test.tsx (5/5) e IncidenteMisionesSection.test.tsx (19/19).	APROBADO	02/12/2026 20:55	05/12/2026 20:44	feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42)
TC-H42-WEB-07	Actualización en tiempo real de fila en MisionesTabla (MisionesModal) de "Despachada" a "En Trabajos de Terreno"	Reactividad UI / Listado	Componente	Alta	MisionesModal abierto mostrando misión MIS-2026-0042 en estado DESPACHADA.	Invocación de actualizarEstadoMisionTiempoReal({ misionId: 'mis-tabla-h42', estado: 'EN_CURSO' })	La fila correspondiente en MisionesTabla muta su badge a "En Trabajos de Terreno" en vivo.	En Re-Test: Verificado en MisionesModal.test.tsx (5/5 passing sin warnings): el badge transiciona de "Despachada" a "En Trabajos de Terreno".	APROBADO	02/12/2026 20:55	05/12/2026 20:44	feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42)
TC-H42-WEB-08	Estandarización de iconografía Lucide (MapPinCheck, Send, CheckCircle2, FileCheck), geometría plana (0px) y ausencia de emojis	Guía de Estilo / UI	Componente	Media	Inspección visual y pruebas de MisionBitacoraSection y MisionDetalleHeader.	Renderizado de bitácora con hitos DESPACHADA, MISION_ACEPTADA y LLEGADA_TERRENO	Uso exclusivo de iconos lucide-react, bordes rectos (--radius-none: 0px) y cero caracteres emoji.	En Re-Test: MisionBitacoraSection y IncidenteCard mantienen íconos vectoriales estandarizados (MapPinCheck, Hourglass, Send, CheckCircle2) y geometría plana 0px.	APROBADO	02/12/2026 20:55	05/12/2026 20:44	feat(misiones): estandarizar bitácora cronológica e iconografía entre patrulla y cuadrilla
TC-H42-WEB-09	Renderizado condicional de chip "En terreno" vs "Sin llegada a terreno" en IncidenteCard según cuadrillaEnTerreno	Funcional / UI	Componente	Alta	Tarjeta en columna EN_ATENCION con cuadrillaEnTerreno: false o cuadrillaEnTerreno: true.	Props incidente={{ estado: 'EN_ATENCION', cuadrillaEnTerreno: true/false }}	Muestra chip warning "Sin llegada a terreno" si es false, y chip success "En terreno" con ícono MapPinCheck si es true.	En Re-Test: Verificado mediante IncidenteCard.test.tsx (21/21 passing, incluyendo las 2 pruebas dedicadas HU-42 para ambos chips).	APROBADO	02/12/2026 20:55	05/12/2026 20:44	feat(mando): agregar chip de llegada a terreno de cuadrilla en IncidenteCard
TC-H42-WEB-10	Deduplicación y ordenamiento cronológico ascendente en combinarBitacoraConTiempoReal	Concurrencia / Resiliencia	Utilidad	Media	Bitácora base y buffer en tiempo real contienen el hito LLEGADA_TERRENO (con igual o distinto id).	Arreglos baseBitacora y hitosTiempoReal en combinarBitacoraConTiempoReal	Evita duplicados de LLEGADA_TERRENO y ordena los hitos ascendentemente por timestamp.	En Re-Test: Verificado mediante misionHitos.test.ts (combinarBitacoraConTiempoReal deduplica LLEGADA_TERRENO conservando el registro REST).	APROBADO	02/12/2026 20:55	05/12/2026 20:44	feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42)
TC-H42-WEB-11	Compilación estricta TypeScript (tsc --noEmit), build productivo Webpack (next build) y ausencia de next/font/google	Build / Tipado / CI	Estático / Build	Crítica	Dependencias instaladas y fuentes locales en src/fonts/noto-sans/.	npx tsc --noEmit, npm run build y grep -rn "next/font/google" src	Compilación de TypeScript y Next.js Webpack exitosa (0 errores) utilizando next/font/local (Noto Sans).	En Re-Test: tsc --noEmit termina con exit 0, npm run build compila 56 rutas (51 estáticas prerenderizadas) y grep -rn "next/font/google" src retorna OK: sin Google Fonts.	APROBADO	02/12/2026 20:55	05/12/2026 20:44	fix(build): auto-alojar Noto Sans con next/font/local para evitar fallo de Google Fonts en Docker
TC-H42-WEB-12	Verificación de seguridad RBAC en POST /api/misiones/{id}/llegada (401 sin token y 403 sin permiso misiones:terreno:ejecutar)	Seguridad / RBAC	Integración API (cURL)	Crítica	Servicio sgrai-api (:3001) activo en entorno local.	POST /api/misiones/{id}/llegada sin cabecera Authorization y con Bearer JWT de encargado@valdivia.cl	401 Unauthorized sin JWT; 403 Forbidden para Encargado por ausencia de permiso misiones:terreno:ejecutar.	En Re-Test (http://localhost:3001): 401 ("Se requiere cabecera de autenticación...") y 403 ("No cuenta con el permiso requerido: misiones:terreno:ejecutar").	APROBADO	02/12/2026 20:55	05/12/2026 20:44	feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42)
TC-H42-WEB-13	Verificación de proyección de cuadrillaEnTerreno y bitacoraTiempos en GET /api/incidentes y GET /api/misiones/{id}	Integración API	Integración API (cURL)	Alta	Token JWT válido de encargado@valdivia.cl emitido por POST /api/seguridad/login.	GET /api/incidentes?estado=EN_ATENCION&limit=2 y GET /api/misiones/{id} con Authorization: Bearer <token>	200 OK incluyendo campo booleano cuadrillaEnTerreno en resumen de incidentes y arreglo bitacoraTiempos en detalle de misión.	En Re-Test (http://localhost:3001): Ambos endpoints responden 200 OK retornando cuadrillaEnTerreno: false y bitacoraTiempos completos con objeto registradoPor.	APROBADO	02/12/2026 20:55	05/12/2026 20:44	feat(mando): agregar chip de llegada a terreno de cuadrilla en IncidenteCard
TC-H42-WEB-14	Entrega de manual de usuario institucional de seguimiento en /docs/manuals/H42-seguimiento-llegada-terreno.md	Documentación / Estándar	Repositorio	Alta	Revisión de docs/manuals/H42-seguimiento-llegada-terreno.md respecto a GEMINI.md §7.	Inspección de estructura, roles, flujo numerado, casos especiales y relación entre repositorios	Manual en ruta canónica con roles, objetivo, pasos de supervisión, sin emojis y referencia a sgrai-api y sgrai-pwa.	Archivo presente (36 líneas) documentando flujo de toast, tabla, bitácora y relación con sgrai-api y sgrai-pwa.	APROBADO	02/12/2026 20:55	05/12/2026 20:44	feat(misiones): implementar reactividad en tiempo real de llegada a terreno (HU-42)
````

---

## 5. Guía de Ejecución Paso a Paso y Evidencias Técnicas Replicables (Re-Test `05/12/2026 20:44`)

### 5.1. Ejecución de Pruebas Automatizadas (Vitest)

#### Comando 1: Filtro aislado de pruebas etiquetadas `HU-42` (`BUG-H42-WEB-07`)
```bash
npm test -- --run -t "HU-42"
```

**Resultado obtenido en consola:**
```text
 ✓ src/lib/utils/__tests__/misionHitos.test.ts (5 tests) 34ms
 ✓ src/lib/socket/__tests__/misionesStore.test.ts (3 tests) 60ms
 ✓ src/hooks/__tests__/useEncargadoKanbanSocket.test.ts (24 tests | 23 skipped) 54ms
 ✓ src/components/mando/__tests__/IncidenteCard.test.tsx (21 tests | 19 skipped) 105ms
 ✓ src/components/mando/misiones/__tests__/MisionesModal.test.tsx (5 tests | 4 skipped) 165ms
 ✓ src/hooks/__tests__/useIncidentesKanban.test.ts (27 tests | 26 skipped) 82ms
 ✓ src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx (33 tests | 32 skipped) 860ms

 Test Files  7 passed | 165 skipped (172)
      Tests  14 passed | 1296 skipped (1310)
   Duration  27.23s
```

#### Comando 2: Ejecución de las 8 suites operativas HU-42 sin `MisionDetalleModal` (`BUG-H42-WEB-06` y `BUG-H42-WEB-01`)
```bash
npx vitest run \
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
 ✓ src/lib/utils/__tests__/misionHitos.test.ts (5 tests) 99ms
 ✓ src/lib/socket/__tests__/misionesStore.test.ts (3 tests) 172ms
 ✓ src/hooks/__tests__/useEncargadoKanbanSocket.test.ts (24 tests) 179ms
 ✓ src/components/mando/__tests__/IncidenteCard.test.tsx (21 tests) 656ms
 ✓ src/components/mando/misiones/__tests__/MisionesModal.test.tsx (5 tests) 672ms
 ✓ src/components/mando/__tests__/IncidenteMisionesSection.test.tsx (19 tests) 1033ms
 ✓ src/hooks/__tests__/useIncidentesKanban.test.ts (27 tests) 1577ms
 ✓ src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx (33 tests) 3606ms

 Test Files  8 passed (8)
      Tests  137 passed (137)
   Duration  9.28s
```

#### Comando 3: Ejecución focalizada de `MisionDetalleModal.test.tsx` (`BUG-H42-WEB-08`)
```bash
npx vitest run src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx
```

**Resultado obtenido en consola (Fallido — Exit code `1`):**
```text
 × Componente MisionDetalleModal (HU-17) > BUG-INT-35: resuelve URLs relativas /uploads sin hardcodear localhost:3000 y bloquea esquemas inseguros
   → vi.mocked(...).mockReturnValue is not a function
 × Componente MisionDetalleModal (HU-17) > BUG-H68-WEB-01: un evento incidente:actualizado con EVALUACION_PRIORIDAD no debe cerrar una misión de verificación activa
   → vi.mocked(...).mockReturnValue is not a function
 × Componente MisionDetalleModal (HU-17) > BUG-H68-WEB-03 y BUG-H68-WEB-04: protege la recarga post-cierre al desmontar y usa roomManager sin expulsar salas compartidas
   → vi.mocked(...).mockReturnValue is not a function
 × Componente MisionDetalleModal (HU-17) > HU-42: inserta reactivamente LLEGADA_TERRENO en la bitácora, muestra coordenadas, delegado y actualiza badge a En Trabajos de Terreno
   → vi.mocked(...).mockReturnValue is not a function
 × Componente MisionDetalleModal (HU-17) > HU-40: inserta reactivamente MISION_ACEPTADA en la bitácora y actualiza el badge a En Trabajos de Terreno
   → vi.mocked(...).mockReturnValue is not a function
 × Componente MisionDetalleModal (HU-17) > estandariza despacho DESPACHADA de patrulla y usa líder de patrulla como fallback en bitácora
   → vi.mocked(...).mockReturnValue is not a function

TypeError: vi.mocked(...).mockReturnValue is not a function
 ❯ src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx:37:39

 Test Files  1 failed (1)
      Tests  6 failed | 27 passed (33)
   Duration  6.66s
```

#### Comando 4: Ejecución global del repositorio
```bash
npm test -- --run
```

**Resultado obtenido en consola (Fallido — Exit code `1`):**
```text
 Test Files  1 failed | 171 passed (172)
      Tests  6 failed | 1304 passed (1310)
   Duration  47.92s
```

---

### 5.2. Verificación de Análisis Estático (ESLint), Tipado TypeScript y Build Productivo

#### Comando 5: Análisis estático ESLint (`BUG-H42-WEB-04`)
```bash
npm run lint
```

**Resultado obtenido en consola (`0` errores, `0` warnings):**
```text
npm notice run sgrai-web@0.9.0 lint
npm notice run eslint
-> Exit code: 0
```

#### Comando 6: Verificación de tipos, build Webpack y ausencia de `next/font/google` (`TC-H42-WEB-11`)
```bash
npx tsc --noEmit && npm run build && (grep -rn "next/font/google" src || echo "OK: sin Google Fonts")
```

**Resultado obtenido en consola:**
```text
npx tsc --noEmit -> Exit code: 0
▲ Next.js 16.3.4 (webpack)
✓ Compiled successfully in 23.2s
✓ Finished TypeScript in 27.7s
✓ Generating static pages using 15 workers (51/51) in 3.3s
OK: sin Google Fonts
```
*(Total de rutas emitidas por Next.js build: `56` rutas).*

---

### 5.3. Verificación cURL de Contratos HTTP, RBAC y OpenAPI (`TC-H42-WEB-12`, `TC-H42-WEB-13`, `BUG-H42-WEB-02`)

*(Nota de entorno en Re-Test: verificaciones ejecutadas directamente contra `sgrai-api` activo en `http://localhost:3001`; el servidor dev `:3000` de `sgrai-web` no estuvo levantado durante esta corrida).*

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
curl -s "http://localhost:3001/api/incidentes?estado=EN_ATENCION&limit=2" \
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
console.log('version:', d.info?.version);
console.log('has /api/misiones/{id}/llegada:', Boolean(d.paths?.['/api/misiones/{id}/llegada']));
console.log('has cuadrillaEnTerreno in ListarIncidentes:', Boolean(d.components?.schemas?.ListarIncidentesResponse?.properties?.data?.items?.properties?.cuadrillaEnTerreno));
" && node -e "
const s = require('fs').readFileSync('src/types/api-generated.d.ts', 'utf8');
console.log('generated has /api/misiones/{id}/llegada:', s.includes('/api/misiones/{id}/llegada'));
console.log('generated has cuadrillaEnTerreno:', s.includes('cuadrillaEnTerreno'));
console.log('generated has ReportarLlegadaResponse:', s.includes('ReportarLlegadaResponse'));
"
```

**Resultado obtenido:**
```text
version: 0.13.0
has /api/misiones/{id}/llegada: true
has cuadrillaEnTerreno in ListarIncidentes: true
generated has /api/misiones/{id}/llegada: false
generated has cuadrillaEnTerreno: false
generated has ReportarLlegadaResponse: false
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (HU-42)

| Criterio de Aceptación (CA) | Alcance en `sgrai-web` | Casos de Prueba Asociados | Estado Re-Test | Observación Técnica de QA |
| :--- | :--- | :--- | :---: | :--- |
| **CA-1:** En la pantalla de misión activa de la PWA, debe existir un botón destacado 'Llegada a Terreno'. | Contraparte web: reflejo visual en Centro de Mando al cambiar el estado tras la acción de terreno (`En Trabajos de Terreno` / `En terreno`). | `TC-H42-WEB-06`, `TC-H42-WEB-07`, `TC-H42-WEB-09`, `BUG-H42-WEB-06` | Cumple | `MisionDetalleHeader`, `MisionesTabla` e `IncidenteMisionesSection` muestran `"En Trabajos de Terreno"` de forma uniforme. |
| **CA-2:** Al presionar el botón, la aplicación debe solicitar las coordenadas GPS actuales mediante Geolocation API. | Contraparte web: recepción y visualización en bitácora de `(latitud, longitud)` y centrado cartográfico con `"Ubicar en mapa"`. | `TC-H42-WEB-04`, `BUG-H42-WEB-05`, `BUG-H42-WEB-08` | Parcial (Bloqueado en suite completa) | `"Ubicar en mapa"` centra Leaflet en `(lat, lng)` con pin y popup tanto desde Kanban como desde Drawer; la verificación integrada en `MisionDetalleModal.test.tsx` falla en corrida completa por `BUG-H42-WEB-08`. |
| **CA-3:** La PWA debe invocar `POST /api/misiones/{id}/llegada` enviando las coordenadas capturadas. | Contraparte web: sincronización de contrato OpenAPI en `src/types/api-generated.d.ts` sin extensiones manuales. | `BUG-H42-WEB-02`, `TC-H42-WEB-13` | Observado (`BUG-H42-WEB-02`) | El endpoint y `cuadrillaEnTerreno` existen en `sgrai-api` `0.13.0`, pero `src/types/api-generated.d.ts` no ha sido regenerado y `incidentesService.ts` mantiene `& { ... }`. |
| **CA-4:** La API debe registrar un hito de tipo `LLEGADA_TERRENO` en `mision_hito` con fecha/hora actual, latitud, longitud y usuario en sesión. | Contraparte web: formateo en horario Chile Continental, deduplicación cronológica y despliegue de `registradoPor`. | `TC-H42-WEB-02`, `TC-H42-WEB-04`, `TC-H42-WEB-05`, `TC-H42-WEB-10`, `BUG-H42-WEB-03`, `BUG-H42-WEB-08` | Parcial (Bloqueado en suite completa) | `BUG-H42-WEB-03` subsanado (`registradoPor?.nombre` y `misionHitos` verificados); el test completo en `MisionDetalleModal.test.tsx` falla por `BUG-H42-WEB-08`. |
| **CA-5:** Debe actualizar `personal.ultima_ubicacion` y `ultima_actualizacion_ubicacion` de la cuadrilla en base de datos. | Contraparte web: reflejo operativo del arribo en tarjeta Kanban (`cuadrillaEnTerreno: true` -> `"En terreno"`). | `TC-H42-WEB-09`, `TC-H42-WEB-13`, `BUG-H42-WEB-01` | Cumple | `useIncidentesKanban.ts` resuelve `incidenteId` vía `obtenerDetalleMision` si no está cacheado y actualiza `"En terreno"` en tiempo real; `IncidenteCard.test.tsx` cubierto. |
| **CA-6:** El sistema debe emitir `mision:hito_registrado` impactando inmediatamente la línea de tiempo vertical del Encargado (H23). | Alcance directo principal en `sgrai-web` (`useEncargadoKanbanSocket`, `misionesStore`, `useIncidentesKanban`, `MisionDetalleModal`). | `TC-H42-WEB-01`, `TC-H42-WEB-03`, `TC-H42-WEB-07`, `BUG-H42-WEB-01`, `BUG-H42-WEB-03`, `BUG-H42-WEB-07`, `BUG-H42-WEB-08` | Parcial (Bloqueado por `BUG-H42-WEB-08`) | Resuelto el toast falso y la sobrescritura de estados terminales, pero `MisionDetalleModal.test.tsx` falla `6/33` tests (incluyendo `HU-42`) en corrida global de CI. |
| **CA-7:** El endpoint debe requerir el permiso RBAC `misiones:terreno:ejecutar`. | Validación de control de acceso perimetral, análisis estático ESLint y build de producción. | `TC-H42-WEB-11`, `TC-H42-WEB-12`, `BUG-H42-WEB-04` | Cumple | `POST /api/misiones/{id}/llegada` responde `401` sin JWT y `403` para Encargado; `npm run lint`, `tsc --noEmit` y `next build` aprueban con `0` errores. |
