# Plan y Reporte de Pruebas QA — HU-40: Recepción y Monitoreo de Aceptación de Asignación por Cuadrilla (Frontend / Web)

**Proyecto:** SGRAI — Sistema de Gestión de Recursos para Atención de Incidentes (DGRD Municipalidad de Valdivia)  
**Repositorio:** `sgrai-web`  
**Rama Evaluada:** `feature/h40-cuadrilla-aceptar-asignacion`  
**Rama Destino:** `develop`  
**Desarrollador Asignado:** Cristóbal Veas (`zetastormy`)  
**Historia de Usuario:** HU-40 — *Como Delegado de cuadrilla Quiero aceptar la solicitud de asignación a un incidente desde el dispositivo móvil para confirmar que la cuadrilla se hará cargo de los trabajos Para notificar a la central de operaciones que la brigada inicia el desplazamiento y asume formalmente la atención de la emergencia.*  
**Estado de Certificación QA:** `RECHAZADO EN CODE REVIEW (CHANGES REQUESTED) — 6 DEFECTOS ABIERTOS (NO APTO PARA MERGE A DEVELOP)`  
**Fecha de Ejecución Inicial:** `02/12/2026 19:30`  
**Fecha de Re-Test:** `(Pendiente)`

---

## 1. Resumen Ejecutivo de Auditoría Técnica

La presente auditoría técnica de aseguramiento de calidad evalúa la implementación de la historia de usuario **HU-40** en el cliente web institucional (`sgrai-web`), orientada a reflejar en el Centro de Mando la aceptación formal de una asignación por parte del Delegado de Cuadrilla desde terreno (`sgrai-pwa` / `sgrai-api`).

El alcance revisado sobre la rama `feature/h40-cuadrilla-aceptar-asignacion` comprende:
- Regeneración del contrato tipado en `src/types/api-generated.d.ts` (extensión de `POST /api/misiones/{id}/aceptar`, `AceptarMisionResponse`, `cuadrillaId`, `cuadrilla.estado = 'EN_MISION'` e `incidente.estado = 'EN_ATENCION'`) y helper `formatearNombreCuadrilla()` en `src/lib/utils/estadoUtils.ts`.
- Procesamiento en tiempo real de `mision:actualizada` (`estado = 'EN_CURSO'`, `tipoMision = 'ATENCION_CUADRILLA'`) y `cuadrilla:actualizada` (`estado = 'EN_MISION'`) con síntesis de `incidente:actualizado` en `src/hooks/useEncargadoKanbanSocket.ts` y transición hacia la columna `EN_ATENCION` en `src/hooks/useIncidentesKanban.ts`.
- Despliegue de notificación operativa enriquecida (`"Asignación Aceptada por Cuadrilla"`), deduplicación frente a `incidente:actualizado` y acceso directo al panel del incidente en `src/components/mando/KanbanBoard.tsx`.
- Actualización optimista en `src/components/mando/IncidenteDetalleDrawer.tsx` y `src/components/mando/mision/MisionDetalleModal.tsx`, cobertura automatizada en seis suites Vitest y manual operativo en `docs/manuals/H40-aceptacion-mision-cuadrilla.md`.

Tras la inspección forense de código, simulación de fusión contra `develop`, ejecución de pruebas automatizadas, análisis estático, compilación productiva y verificación de contratos frente a `sgrai-api`, se determinó el rechazo de la integración debido a **6 defectos abiertos** (**2 Críticos**, **2 Altos**, **1 Medio** y **1 Bajo**). Entre ellos destacan la desincronización de la rama base respecto a `develop` (9 conflictos directos y reintroducción de regresiones críticas ya subsanadas), el doble listener con recarga bloqueante en `IncidenteDetalleDrawer.tsx`, el doble conteo de paginación ante ráfagas WebSocket en `useIncidentesKanban.ts` y la mutación errónea de estado ICS para patrullas en `MisionDetalleModal.tsx`.

| Métrica de Calidad | Auditoría Inicial (`02/12/2026 19:30`) | Re-Test | Estado |
| :--- | :--- | :--- | :--- |
| **Total de Ítems en Matriz** | 20 (`6` Defectos + `14` Casos de Prueba) | `(Pendiente)` | **20 Evaluados** |
| **Defectos Abiertos (`ABIERTO`)** | 6 (`2` Críticos, `2` Altos, `1` Medio, `1` Bajo) | `(Pendiente)` | **Bloquea Merge** |
| **Casos de Prueba Aprobados (`APROBADO`)** | 9 / 14 (`64.3%`) | `(Pendiente)` | **5 Fallidos** |
| **Suite Focalizada HU-40 (6 archivos Vitest)** | 105 / 105 (`6` archivos) | `(Pendiente)` | **100% Passing en rama aislada** |
| **Filtro Vitest `-t "HU-40"`** | 6 / 6 ejecutadas, `949` omitidas (`133` archivos) | `(Pendiente)` | **100% Passing en rama aislada** |
| **Suite Global Vitest (`npm test`)** | 955 / 955 (`133` archivos) | `(Pendiente)` | **Desfasada vs `develop`** |
| **Compilación TypeScript (`npx tsc --noEmit`)** | 15 errores en caché `.next/types` previa; 0 errores tras `npm run build` | `(Pendiente)` | **Condicional** |
| **ESLint (`npm run lint`)** | 0 errores | `(Pendiente)` | **Cumple** |
| **Build Producción (`npm run build`)** | 47 / 47 rutas compiladas (`next build --webpack`) | `(Pendiente)` | **Cumple en rama aislada** |
| **Convergencia Git (`git merge-tree develop HEAD`)** | 9 conflictos de fusión (`b4b8ad6` vs `3dae295`) | `(Pendiente)` | **Fallido** |

---

## 2. Registro Técnico de Defectos

### `BUG-H40-WEB-01` (Severidad: Crítica — **ABIERTO**) — Desincronización severa de rama base respecto a `develop`, 9 conflictos de fusión y regresión de correcciones críticas post-merge

- **Archivos afectados:**
  - `src/components/mando/IncidenteDetalleDrawer.tsx`
  - `src/components/mando/mision/MisionDetalleModal.tsx`
  - `src/hooks/useEncargadoKanbanSocket.ts`
  - `src/hooks/useIncidentesKanban.ts`
  - `src/components/mando/KanbanBoard.tsx`
  - `src/types/api-generated.d.ts`
  - Suites de prueba correspondientes (`IncidenteDetalleDrawer.test.tsx`, `MisionDetalleModal.test.tsx`, `useEncargadoKanbanSocket.test.ts`, `estadoUtils.test.ts`)
- **Pasos para reproducir:**
  1. Ejecutar `git merge-base develop HEAD` en la rama `feature/h40-cuadrilla-aceptar-asignacion`.
  2. Ejecutar `git merge-tree --write-tree develop HEAD` para simular la integración sobre `develop`.
  3. Comparar `src/hooks/useEncargadoKanbanSocket.ts` y `src/types/api-generated.d.ts` frente a `develop` y frente a `http://localhost:3001/openapi.json`.
- **Resultado actual:**
  - La rama parte de un commit intermedio obsoleto (`b4b8ad6` de `feature/H68-cierre-mision-cuadrilla`) anterior a los merges de `develop` (PR #56 H68 QA fixes, PR #66 H70 Telemetría GPS, PR #55 H76 Prevención, PR #53 H43 Evidencias, PR #54 H74 Recuperación y PR #48 H60 Eventos ATP), generando **9 conflictos directos** en `git merge-tree`.
  - Se reintroduce `BUG-H68-WEB-01` en `src/hooks/useEncargadoKanbanSocket.ts` (líneas 306–308): se invoca `normalizarMaterialesConsumidos(rawReporteObj.materialesConsumidos ?? rawReporteObj.materiales_consumidos)` de forma incondicional, generando `[]` cuando el campo no viene en un reporte `EVALUACION_PRIORIDAD` (HU-38) y activando falsamente `esReporteCierreCuadrilla()` (`Array.isArray(reporte.materialesConsumidos)` en `estadoUtils.ts:482`).
  - `src/types/api-generated.d.ts` omite los contratos integrados en `develop` (H60, H70, H76) y difiere de la especificación viva de `sgrai-api` (`tipoReporte?: string` en `ReporteTerrenoDetalle`).
- **Resultado esperado:**
  - Rama sincronizada con `origin/develop` sin conflictos de fusión, preservando `normalizarReporteTerrenoSocket()`, `suscribirSalasSocket()`, RBAC fail-closed y módulos integrados, con `src/types/api-generated.d.ts` regenerado desde el OpenAPI consolidado.

---

### `BUG-H40-WEB-02` (Severidad: Crítica — **ABIERTO**) — Doble listener `incidente:actualizado` con refresco no silencioso destruye la actualización optimista en `IncidenteDetalleDrawer.tsx`

- **Archivo afectado:** `src/components/mando/IncidenteDetalleDrawer.tsx` (líneas 94–99, 105–133, 482–559, 580–595)
- **Pasos para reproducir:**
  1. Abrir `IncidenteDetalleDrawer` sobre un incidente en estado `VERIFICANDO` o `REPORTADO` con una misión `ATENCION_CUADRILLA` en estado `DESPACHADA`.
  2. Desde `sgrai-pwa`, el Delegado ejecuta `POST /api/misiones/{id}/aceptar`, por lo que `sgrai-api` emite secuencialmente `mision:actualizada` (`EN_CURSO`) e `incidente:actualizado` (`EN_ATENCION`).
- **Resultado actual:**
  - El componente mantiene dos suscripciones simultáneas al evento `'incidente:actualizado'`: `handleActualizadoSocket` (línea 580) y `handleIncidenteActualizado` (línea 584).
  - Aunque `handleMisionActualizada` aplica el cambio optimista (`EN_ATENCION`, `EN_CURSO`, `EN_MISION`) y llama `cargarDetalle(true)`, milisegundos después `handleIncidenteActualizado` invoca `cargarDetalle()` sin parámetros (`silencioso = false`, línea 492), activando `setCargando(true)` (línea 109), ocultando el cuerpo del drawer y mostrando el estado de carga completo mientras cursa dos peticiones HTTP paralelas sin control de secuencia (`solicitudDetalleSeqRef`).
  - Adicionalmente, la guardia `tienePermisoAsignar` en líneas 94–99 conserva evaluación fail-open (`!auth || ...`) y el efecto de socket utiliza `join`/`unirse` directos en lugar de `suscribirSalasSocket`.
- **Resultado esperado:**
  - Un único listener para `incidente:actualizado`, refresco silencioso coalescente (`cargarDetalle(true)`) protegido contra respuestas obsoletas con `solicitudDetalleSeqRef`, uso de `suscribirSalasSocket` y evaluación RBAC fail-closed consistente con `develop`.

---

### `BUG-H40-WEB-03` (Severidad: Alta — **ABIERTO**) — Doble conteo en `paginacionColumna`, falso `verificado: true` y sobrescritura de prioridad a `MEDIA` en `useIncidentesKanban.ts` / `useEncargadoKanbanSocket.ts`

- **Archivos afectados:**
  - `src/hooks/useEncargadoKanbanSocket.ts` (líneas 581–641)
  - `src/hooks/useIncidentesKanban.ts` (líneas 472–482, 496, 578–583, 653–672)
- **Pasos para reproducir:**
  1. Cargar el tablero Kanban con un incidente en `REPORTADO` (`verificado: false`, `prioridad: 'CRITICA'`) o en `VERIFICANDO` (`verificado: true`, `paginacionColumna.VERIFICANDO.total = 1`, `paginacionColumna.EN_ATENCION.total = 0`).
  2. Simular la emisión consecutiva que realiza `aceptarMisionService` en `sgrai-api`: `mision:actualizada` (`estado: 'EN_CURSO'`, `tipoMision: 'ATENCION_CUADRILLA'`) seguida de `incidente:actualizado` (`nuevoEstado: 'EN_ATENCION'`).
- **Resultado actual:**
  - `handleMisionEvent` sintetiza un `incidente:actualizado` (`esSintetico: true`) sin registrar la clave de deduplicación en `eventosProcesadosRef` para `handleActualizado`, provocando que ambos eventos ejecuten `handleIncidenteActualizado` en el mismo ciclo de renderizado.
  - Dado que `columnasRef.current` solo se actualiza en un `useEffect` posterior al render (líneas 153–155 de `useIncidentesKanban.ts`), la segunda invocación vuelve a encontrar el incidente en la columna origen, ejecutando `setPaginacionColumna` dos veces (`total` decrementa `-2` en origen e incrementa `+2` en `EN_ATENCION`).
  - En despachos tácticos directos desde `REPORTADO` sin verificación previa (`verificado: false`), la segunda invocación (`esSintetico` indefinido y `datos.verificado` ausente) fuerza `verificado: true` (líneas 578–583).
  - En `useEncargadoKanbanSocket.ts` (línea 604), si `mision:actualizada` omite `prioridad`, asigna `'MEDIA'` por defecto y `useIncidentesKanban.ts` (línea 496) degrada la prioridad real del incidente; además, línea 584 acepta cualquier `EN_CURSO` sin verificar `codigoHito`, por lo que hitos posteriores en curso (como llegada a sitio) vuelven a disparar el mensaje de aceptación en `ultimoEvento`.
- **Resultado esperado:**
  - Actualización sincrónica de `columnasRef.current`, conteo exacto (`-1` / `+1`) ante ráfagas duales, preservación de `verificado` y `prioridad` existentes cuando no se informan en el payload, y restricción del bloque de aceptación en `useEncargadoKanbanSocket.ts` a hitos `MISION_ACEPTADA` (o sin hito especificado).

---

### `BUG-H40-WEB-04` (Severidad: Alta — **ABIERTO**) — Corrupción de estado ICS de patrulla (`EN_MISION`) y formato/fallback inconsistente en `MisionDetalleModal.tsx`

- **Archivo afectado:** `src/components/mando/mision/MisionDetalleModal.tsx` (líneas 396–495)
- **Pasos para reproducir:**
  1. Abrir `MisionDetalleModal` sobre una misión de verificación (`tipoMision = 'VERIFICACION'`) o de cuadrilla en estado `DESPACHADA`.
  2. Emitir el evento `mision:actualizada` con `estado: 'EN_CURSO'`.
- **Resultado actual:**
  - Cuando `!esCuadrillaEv && prev.patrulla` (misión de patrulla verificadora HU-36), las líneas 477–480 sobrescriben `prev.patrulla.estado` a `'EN_MISION'`, violando el modelo de estados ICS y el contrato OpenAPI (`AceptarMisionResponse`), donde las patrullas mantienen el estado `'EN_VERIFICACION'`.
  - Si llega un evento `EN_CURSO` con un hito distinto de `MISION_ACEPTADA` sin campo `descripcion`, líneas 420–424 asignan por defecto `'Asignación Aceptada por Cuadrilla'`.
  - El formato de fecha de bitácora generado en vivo (`toLocaleDateString('es-CL')`, línea 442) difiere del formato `YYYY-MM-DD` entregado por `GET /api/misiones/{id}` en `sgrai-api`.
  - El efecto de socket carece de bandera `activo = false` al desmontar, no utiliza `suscribirSalasSocket` y no escucha `mision:rechazada` (ya presente en `develop`).
- **Resultado esperado:**
  - Conservar `patrulla.estado` en `'EN_VERIFICACION'` para misiones `VERIFICACION`, asignar `EN_MISION` únicamente a `cuadrilla`, utilizar el formato `YYYY-MM-DD` / `HH:mm:ss` coherente con la API e integrar el manejo completo de hitos y limpieza de `develop`.

---

### `BUG-H40-WEB-05` (Severidad: Media — **ABIERTO**) — Desfase de `misionActiva.estado` y ráfagas de recargas `GET /api/cuadrillas` ante `cuadrilla:actualizada` (`EN_MISION`)

- **Archivos afectados:**
  - `src/hooks/useCuadrillas.ts` (líneas 81–91, 132–161)
  - `src/components/mando/KanbanBoard.tsx` (líneas 591–613, 671, 756–760)
- **Pasos para reproducir:**
  1. Mantener abierta la vista de gestión de cuadrillas (`/admin/cuadrillas` sin filtro de estado) o el Centro de Mando (`/gestion/centro-incidentes`) con una cuadrilla que tiene `misionActiva.estado = 'DESPACHADA'`.
  2. Recibir en vivo la secuencia de aceptación (`mision:actualizada` + `cuadrilla:actualizada` con `{ id, estado: 'EN_MISION' }`).
- **Resultado actual:**
  - En `useCuadrillas.ts`, `cuadrilla.estado` cambia a `'EN_MISION'`, pero no se actualiza `misionActiva.estado` a `'EN_CURSO'` ni se recarga el detalle cuando no hay filtro de estado activo (`estadoNorm === 'DISPONIBLE'` únicamente en línea 158). Lo mismo ocurre en `KanbanBoard.tsx` línea 603.
  - En `KanbanBoard.tsx`, al carecer del throttle de `300 ms` integrado en `develop`, una sola aceptación dispara `cargarCuadrillas()` en `handleMisionActualizadaSocket` (línea 671) y nuevamente vía el `useEffect` dependiente de `ultimoEvento` (líneas 756–760).
- **Resultado esperado:**
  - Sincronización inmediata de `misionActiva.estado = 'EN_CURSO'` cuando `cuadrilla:actualizada` informa `EN_MISION` (o recarga controlada) y preservación del throttle en `cargarCuadrillas()`.

---

### `BUG-H40-WEB-06` (Severidad: Baja — **ABIERTO**) — Brecha de cobertura para ráfagas duales en pruebas unitarias y ausencia de capturas en el manual de usuario H40

- **Archivos afectados:**
  - `docs/manuals/H40-aceptacion-mision-cuadrilla.md`
  - `src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx`
  - `src/hooks/__tests__/useIncidentesKanban.test.ts`
  - `src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx`
- **Resultado actual:**
  - `docs/manuals/H40-aceptacion-mision-cuadrilla.md` cumple con estructura y ausencia de emojis, pero no incluye capturas de pantalla en `docs/manuals/assets/H40-aceptacion-mision-cuadrilla/` conforme a los lineamientos de `GEMINI.md § 7`.
  - Las pruebas automatizadas en `78054f0` no ejercitan la emisión combinada `mision:actualizada` + `incidente:actualizado` en `IncidenteDetalleDrawer.test.tsx` ni `useIncidentesKanban.test.ts`, ni validan que `patrulla.estado` permanezca en `EN_VERIFICACION` en `MisionDetalleModal.test.tsx`.
- **Resultado esperado:**
  - Incorporar pruebas de regresión específicas para los escenarios de ráfaga dual, despacho directo (`REPORTADO -> EN_ATENCION`), invariante `patrulla.estado` y adjuntar capturas operativas del flujo en `docs/manuals/assets/H40-aceptacion-mision-cuadrilla/`.

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-H40-WEB-01** | Convergencia de rama `feature/h40-cuadrilla-aceptar-asignacion` con `develop`, preservación de `normalizarReporteTerrenoSocket` y paridad OpenAPI | Integración Git / Contrato | Repositorio / Tipos | Crítica | Rama `feature/h40-cuadrilla-aceptar-asignacion` evaluada frente a `origin/develop` (`3dae295`) y `http://localhost:3001/openapi.json`. | `git merge-tree --write-tree develop HEAD`, `diff -u src/types/api-generated.d.ts` | Fusión limpia sin conflictos, preservación de correcciones `BUG-H68-WEB-01` / `H60` / `H70` / `H76` y contrato OpenAPI sincronizado. | Falla con 9 conflictos de contenido en `git merge-tree`; rama parte de `b4b8ad6`, reintroduce bug `normalizarMaterialesConsumidos` en `useEncargadoKanbanSocket.ts` y omite `tipoReporte` en `ReporteTerrenoDetalle`. | ABIERTO | 02/12/2026 19:30 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H40-WEB-02** | Eliminación de doble listener `incidente:actualizado`, refresco silencioso coalescente con `solicitudDetalleSeqRef` y RBAC fail-closed en `IncidenteDetalleDrawer.tsx` | Reactividad / Concurrencia / RBAC | Componente | Crítica | Drawer abierto sobre incidente con misión `ATENCION_CUADRILLA` en `DESPACHADA` recibiendo `mision:actualizada` e `incidente:actualizado`. | Emisión dual WS `mision:actualizada` (`EN_CURSO`) + `incidente:actualizado` (`EN_ATENCION`) | Actualiza UI optimísticamente sin activar spinner `cargando`, protege contra respuestas obsoletas y aplica RBAC fail-closed. | Listener duplicado `handleIncidenteActualizado` invoca `cargarDetalle()` no silencioso (`setCargando(true)`), borrando la vista optimista; persiste evaluación fail-open (`!auth`) y suscripción sin `suscribirSalasSocket`. | ABIERTO | 02/12/2026 19:30 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H40-WEB-03** | Integridad de `paginacionColumna`, bandera `verificado`, prioridad e invariante de hito ante ráfaga dual en `useIncidentesKanban` y `useEncargadoKanbanSocket` | Lógica de Estados / Concurrencia | Hook | Alta | Incidente en `REPORTADO` (`verificado: false`, `prioridad: 'CRITICA'`) o `VERIFICANDO` recibe `mision:actualizada` + `incidente:actualizado`. | `mision:actualizada` (`EN_CURSO`, `ATENCION_CUADRILLA`) + `incidente:actualizado` (`EN_ATENCION`) sin `verificado` | Decrementa origen en 1, incrementa `EN_ATENCION` en 1, conserva `verificado: false` y `prioridad: 'CRITICA'`, y filtra aceptación por `codigoHito`. | `columnasRef` desactualizado en ráfaga causa doble conteo (`-2`/`+2`) en `paginacionColumna`, marca `verificado: true` en despacho directo, degrada prioridad a `MEDIA` si falta en `mision:actualizada` y no filtra por `codigoHito`. | ABIERTO | 02/12/2026 19:30 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H40-WEB-04** | Preservación de estado ICS de Patrulla (`EN_VERIFICACION`) y consistencia de bitácora y socket en `MisionDetalleModal.tsx` | Reglas ICS / UI | Componente | Alta | `MisionDetalleModal` abierto sobre misión `VERIFICACION` o `ATENCION_CUADRILLA` en `DESPACHADA` al recibir `mision:actualizada` `EN_CURSO`. | `mision:actualizada` (`estado: 'EN_CURSO'`, `tipoMision: 'VERIFICACION'`) o hito no aceptación | Mantiene `patrulla.estado = 'EN_VERIFICACION'`, formatea bitácora en `YYYY-MM-DD` y limpia suscripciones con `activo = false` y `suscribirSalasSocket`. | Línea 479 muta `prev.patrulla.estado` a `'EN_MISION'`; fallback de hito asume `'Asignación Aceptada por Cuadrilla'`; fecha usa `es-CL` mixto y falta limpieza `activo = false` / `mision:rechazada`. | ABIERTO | 02/12/2026 19:30 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H40-WEB-05** | Actualización de `misionActiva.estado` y control de frecuencia de recargas ante `cuadrilla:actualizada` (`EN_MISION`) en `useCuadrillas` y `KanbanBoard` | Tiempo Real / Rendimiento | Hook / Componente | Media | Cuadrilla en `DISPONIBLE` con `misionActiva.estado = 'DESPACHADA'` recibe `cuadrilla:actualizada` (`EN_MISION`). | Payload WS: `{ id: 'cuad-1', nombre: 'Cuadrilla Norte', estado: 'EN_MISION' }` | `cuadrilla.estado` pasa a `EN_MISION`, `misionActiva.estado` actualiza a `EN_CURSO` y `KanbanBoard` evita ráfagas redundantes de `GET /api/cuadrillas`. | `misionActiva.estado` queda en `'DESPACHADA'` en `useCuadrillas.ts` y `KanbanBoard.tsx` hasta recarga manual/posterior; `KanbanBoard` ejecuta múltiples `cargarCuadrillas()` consecutivos sin throttle. | ABIERTO | 02/12/2026 19:30 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H40-WEB-06** | Cobertura de regresión para emisión dual WS y entrega de capturas visuales en manual `H40-aceptacion-mision-cuadrilla.md` | Calidad / Documentación | Suite / Docs | Baja | Revisión de suites Vitest HU-40 y estructura `docs/manuals/` conforme a `GEMINI.md § 7`. | `IncidenteDetalleDrawer.test.tsx`, `useIncidentesKanban.test.ts`, `MisionDetalleModal.test.tsx`, `docs/manuals/assets/` | Tests cubriendo emisión dual WS + `patrulla.estado` y capturas visuales en `docs/manuals/assets/H40-aceptacion-mision-cuadrilla/`. | Faltan pruebas de regresión combinada en drawer/hook/modal y no existe directorio de capturas en `docs/manuals/assets/H40-aceptacion-mision-cuadrilla/`. | ABIERTO | 02/12/2026 19:30 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **TC-H40-WEB-01** | Verificación de contrato OpenAPI en `src/types/api-generated.d.ts` para `POST /api/misiones/{id}/aceptar` y `AceptarMisionResponse` | Contrato / Tipos | Tipos | Crítica | Inspección de `src/types/api-generated.d.ts` frente al esquema de aceptación de cuadrilla. | `paths['/api/misiones/{id}/aceptar']['post']`, `AceptarMisionResponse` | Contrato declara permiso `misiones:terreno:ejecutar`, `cuadrillaId`, `cuadrilla.estado: EN_MISION`, `incidente.estado: EN_ATENCION` y `MisionHitoRegistrado`. | Verificado en `src/types/api-generated.d.ts` (líneas 3638–3698 y 13792–13857) con descripción, respuestas 200/400/401/403/404/409 y propiedades de cuadrilla. | APROBADO | 02/12/2026 19:30 | - | feat(types): regenerar contrato OpenAPI y agregar formateador de cuadrilla para aceptacion de mision (H40) |
| **TC-H40-WEB-02** | Formateo institucional de nombres de cuadrilla mediante `formatearNombreCuadrilla()` | Lógica de Presentación | Utilidad | Media | Ejecución de `estadoUtils.test.ts` evaluando variantes con y sin prefijo `'Cuadrilla'`. | Entradas: `'Cuadrilla Vías y Canales 1'`, `'Vías y Canales 2'`, `'   '`, `null` | Evita duplicación `'Cuadrilla Cuadrilla ...'`, antepone prefijo si falta y retorna fallback institucional ante vacíos. | Prueba unitaria en `estadoUtils.test.ts` (25/25 passing) verifica las 4 variantes exactamente. | APROBADO | 02/12/2026 19:30 | - | feat(types): regenerar contrato OpenAPI y agregar formateador de cuadrilla para aceptacion de mision (H40) |
| **TC-H40-WEB-03** | Recepción en `useEncargadoKanbanSocket` de `mision:actualizada` (`ATENCION_CUADRILLA`) y `cuadrilla:actualizada` (`EN_MISION`) | Tiempo Real | Hook | Crítica | Hook montado con callbacks `onIncidenteActualizado`, `onMisionActualizada` y `onCuadrillaActualizada`. | Payload `mision:actualizada` (`EN_CURSO`, `ATENCION_CUADRILLA`, `hito: MISION_ACEPTADA`) + `cuadrilla:actualizada` (`EN_MISION`) | Emite `incidente:actualizado` sintético con `nuevoEstado: 'EN_ATENCION'`, normaliza el hito y actualiza `ultimoEvento` con estado de cuadrilla. | Validado en `useEncargadoKanbanSocket.test.ts` (17/17 passing) confirmando payloads normalizados y `ultimoEvento`. | APROBADO | 02/12/2026 19:30 | - | feat(mando): recepcion en tiempo real, toast operativo y transicion a EN_ATENCION al aceptar cuadrilla (H40) |
| **TC-H40-WEB-04** | Transición de incidente a columna `EN_ATENCION` ante ráfaga `mision:actualizada` + `incidente:actualizado` con integridad de contadores y `verificado` | Lógica de Estados / Concurrencia | Hook | Crítica | Tablero Kanban con incidente en `VERIFICANDO` o `REPORTADO` (`verificado: false`) recibiendo ambos eventos de aceptación. | Emisión back-to-back: `mision:actualizada` (`EN_CURSO`) seguida de `incidente:actualizado` (`EN_ATENCION`) | Mueve tarjeta a `EN_ATENCION`, fija `tieneMisionEnCurso: true`, `tieneMisionDespachada: false`, `faenasCuadrillaCompletadas: false`, contadores exactos (`-1`/`+1`) y preserva `verificado`. | En ejecución aislada de evento único pasa (`useIncidentesKanban.test.ts` 14/14), pero falla ante la secuencia real dual de `sgrai-api` por `BUG-H40-WEB-03`. | FALLIDO | 02/12/2026 19:30 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **TC-H40-WEB-05** | Despliegue de Toast operativo `"Asignación Aceptada por Cuadrilla"`, deduplicación de `incidente:actualizado` y navegación al drawer | UI / Tiempo Real | Componente | Crítica | `KanbanBoard` montado con `ToastProvider` e incidente en columna `VERIFICANDO`. | `mision:actualizada` (`EN_CURSO`, `ATENCION_CUADRILLA`, `MIS-2026-0005`) seguido de `incidente:actualizado` (`EN_ATENCION`) | Renderiza único Toast con ícono `cuadrilla`, badges `INC-2026-0001` y `Alta`, detalles de Cuadrilla/Misión/Estado, refresca KPIs y abre drawer con `"Ver incidente"`. | Validado en `KanbanBoard.h40.test.tsx` (2/2 passing) confirmando tarjeta en `EN_ATENCION`, Toast único y apertura de drawer. | APROBADO | 02/12/2026 19:30 | - | feat(mando): recepcion en tiempo real, toast operativo y transicion a EN_ATENCION al aceptar cuadrilla (H40) |
| **TC-H40-WEB-06** | Integración de ciclo completo de cuadrilla: aceptación HU-40 (`EN_ATENCION`) y posterior cierre técnico HU-68 (`Faenas finalizadas`) | Integración / Flujo ICS | Componente | Alta | `KanbanBoard` con incidente en `VERIFICANDO` ejecutando aceptación y cierre sucesivo de cuadrilla. | Secuencia WS: `mision:actualizada` `EN_CURSO` + `cuadrilla:actualizada` `EN_MISION` -> `mision:actualizada` `COMPLETADA` + `cuadrilla:actualizada` `DISPONIBLE` | Transiciona a `EN_ATENCION` en HU-40 y al cerrar en HU-68 mantiene `EN_ATENCION` mostrando badge `Faenas finalizadas` y Toast de cierre. | Validado en `KanbanBoard.h40.test.tsx` confirmando continuidad sin regresiones entre HU-40 y HU-68. | APROBADO | 02/12/2026 19:30 | - | test(mando): cubrir aceptacion de mision por cuadrilla, toasts, deduplicacion y ciclo con cierre H68 (H40) |
| **TC-H40-WEB-07** | Actualización en tiempo real de `IncidenteDetalleDrawer` ante aceptación (`EN_ATENCION`, `EN_CURSO`, `EN_MISION`) bajo emisión dual de eventos | Reactividad / UI | Componente | Crítica | `IncidenteDetalleDrawer` abierto mostrando incidente `VERIFICANDO` con misión `ATENCION_CUADRILLA` en `DESPACHADA`. | Emisión dual WS `mision:actualizada` (`EN_CURSO`) + `incidente:actualizado` (`EN_ATENCION`) | Actualiza estado a `En atención`, misión a `En curso`, cuadrilla a `En misión`, oculta barra de despacho y refresca silenciosamente sin spinner. | Falla cuando llega `incidente:actualizado` real de `sgrai-api`: `handleIncidenteActualizado` dispara `cargarDetalle()` no silencioso (`BUG-H40-WEB-02`). | FALLIDO | 02/12/2026 19:30 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **TC-H40-WEB-08** | Actualización en vivo de `MisionDetalleModal` (`EN_CURSO`, `fechaInicio`, `cuadrilla EN_MISION` e hito) preservando invariante ICS de patrullas | Tiempo Real / ICS | Componente | Alta | `MisionDetalleModal` abierto sobre misión `DESPACHADA` (`ATENCION_CUADRILLA` o `VERIFICACION`). | `mision:actualizada` (`estado: 'EN_CURSO'`, `fechaInicio`, `hito: { hito: 'MISION_ACEPTADA', descripcion: 'Asignación Aceptada por Cuadrilla' }`) | Actualiza chip a `En curso`, cuadrilla a `En misión`, incidente a `En atención`, inserta hito en bitácora y preserva `EN_VERIFICACION` en patrullas. | Falla por `BUG-H40-WEB-04` al corromper `patrulla.estado` a `'EN_MISION'` cuando `tipoMision` corresponde a patrulla, además de inconsistencias de bitácora/limpieza. | FALLIDO | 02/12/2026 19:30 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **TC-H40-WEB-09** | Actualización reactiva de listado en `MisionesModal` / `useMisiones.ts` ante cambio de misión a `EN_CURSO` | Reactividad / UI | Hook / Tabla | Media | `MisionesModal` abierto con misión `ATENCION_CUADRILLA` en estado `DESPACHADA`. | Payload WS `mision:actualizada` con `estado: 'EN_CURSO'` | Actualiza la fila correspondiente a `En Curso` y recarga cuando hay filtro de estado activo. | Inspección de `useMisiones.ts` (líneas 100–136) y suite `MisionesModal.test.tsx` / `useMisiones.test.ts` confirman manejo correcto de `mision:actualizada`. | APROBADO | 02/12/2026 19:30 | - | feat(mando): recepcion en tiempo real, toast operativo y transicion a EN_ATENCION al aceptar cuadrilla (H40) |
| **TC-H40-WEB-10** | Actualización de cuadrilla a `EN_MISION` y `misionActiva.estado = 'EN_CURSO'` en `useCuadrillas` y mapa operativo | Tiempo Real / Disponibilidad | Hook / Componente | Media | Listado de cuadrillas o `KanbanBoard` con cuadrilla `DISPONIBLE` y `misionActiva` en `DESPACHADA`. | Payload WS `cuadrilla:actualizada` con `{ id, nombre, estado: 'EN_MISION', delegacionId }` | Actualiza estado a `EN_MISION` y sincroniza `misionActiva.estado = 'EN_CURSO'` sin recargas duplicadas. | Falla por `BUG-H40-WEB-05`: `misionActiva.estado` permanece en `'DESPACHADA'` hasta recarga y `KanbanBoard` dispara recargas múltiples sin throttle. | FALLIDO | 02/12/2026 19:30 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **TC-H40-WEB-11** | Refresco automático de indicadores del Centro de Mando (`useIncidentesKpis`) al aceptar una asignación | Reactividad / KPIs | Hook | Alta | Hook `useIncidentesKpis` montado y conectado a salas `sala:encargados` / `encargado`. | Emisión WS `mision:actualizada` e `incidente:actualizado` | Dispara `refrescarKpis(false)` actualizando contadores de `En Verificación` y `En Atención`. | Verificado en `useIncidentesKpis.ts` (líneas 148–152) y `useIncidentesKpis.test.ts` (9/9 passing). | APROBADO | 02/12/2026 19:30 | - | feat(mando): recepcion en tiempo real, toast operativo y transicion a EN_ATENCION al aceptar cuadrilla (H40) |
| **TC-H40-WEB-12** | Conformidad con guía visual municipal (esquinas rectas `0px`, `<Chip />`, iconos `lucide-react` y cero emojis) | Guía de Estilo / UI | Estático | Media | Inspección y análisis Unicode de componentes y manual modificados en HU-40. | `KanbanBoard.tsx`, `IncidenteDetalleDrawer.tsx`, `MisionDetalleModal.tsx`, `ToastItem.tsx`, `H40-aceptacion-mision-cuadrilla.md` | 0 emojis detectados; uso consistente de `HardHat` de `lucide-react`, bordes `0px` y tokens institucionales. | Verificado mediante script Unicode (`/\p{Extended_Pictographic}/gu`): 0 emojis en los 7 archivos evaluados y `ToastItem.tsx` usa `<Chip />` e ícono `HardHat`. | APROBADO | 02/12/2026 19:30 | - | feat(mando): recepcion en tiempo real, toast operativo y transicion a EN_ATENCION al aceptar cuadrilla (H40) |
| **TC-H40-WEB-13** | Validación en vivo de contrato HTTP, esquemas y control RBAC `misiones:terreno:ejecutar` frente a `sgrai-api` | Contrato / Seguridad | API / Integración | Crítica | Servicio `sgrai-api` activo en `http://localhost:3001` y `sgrai-web` en `http://localhost:3000`. | `GET /openapi.json`, `GET /api/incidentes`, `GET /api/misiones`, `POST /api/misiones/{id}/aceptar` sin token y con JWT `ENCARGADO` | OpenAPI expone esquema HU-40; consultas con Bearer JWT retornan `200 OK`; `POST .../aceptar` retorna `401` sin token y `403` con rol `ENCARGADO`. | Verificado vía cURL: `200 OK` en `/openapi.json` (`0.12.0`), `/api/incidentes`, `/api/misiones` (`MIS-EST-0002` `EN_CURSO`), `401` sin JWT y `403` para `ENCARGADO`. | APROBADO | 02/12/2026 19:30 | - | feat(types): regenerar contrato OpenAPI y agregar formateador de cuadrilla para aceptacion de mision (H40) |
| **TC-H40-WEB-14** | Convergencia limpia con `develop`, compilación limpia (`tsc`, `lint`, `next build`) y completitud de manual H40 | Integración / Build / Docs | Sistema | Crítica | Ejecución de `git merge-tree`, `npx tsc --noEmit`, `npm run lint`, `npm run build` y revisión de `docs/manuals/H40-aceptacion-mision-cuadrilla.md`. | Rama `feature/h40-cuadrilla-aceptar-asignacion` frente a `origin/develop` | Fusión sin conflictos, compilación y linter en 0 errores y manual con capturas en `docs/manuals/assets/H40-aceptacion-mision-cuadrilla/`. | ESLint (`0` errores) y `next build --webpack` (`47/47` rutas) pasan en la rama aislada, pero `git merge-tree` presenta 9 conflictos contra `develop` y faltan capturas en el manual (`BUG-H40-WEB-01`, `BUG-H40-WEB-06`). | FALLIDO | 02/12/2026 19:30 | (Pendiente) | Pendiente (Rechazado en Code Review) |

---

## 4. Bloque TSV

````tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H40-WEB-01	Convergencia de rama feature/h40-cuadrilla-aceptar-asignacion con develop, preservación de normalizarReporteTerrenoSocket y paridad OpenAPI	Integración Git / Contrato	Repositorio / Tipos	Crítica	Rama feature/h40-cuadrilla-aceptar-asignacion evaluada frente a origin/develop (3dae295) y http://localhost:3001/openapi.json.	git merge-tree --write-tree develop HEAD, diff -u src/types/api-generated.d.ts	Fusión limpia sin conflictos, preservación de correcciones BUG-H68-WEB-01 / H60 / H70 / H76 y contrato OpenAPI sincronizado.	Falla con 9 conflictos de contenido en git merge-tree; rama parte de b4b8ad6, reintroduce bug normalizarMaterialesConsumidos en useEncargadoKanbanSocket.ts y omite tipoReporte en ReporteTerrenoDetalle.	ABIERTO	02/12/2026 19:30	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H40-WEB-02	Eliminación de doble listener incidente:actualizado, refresco silencioso coalescente con solicitudDetalleSeqRef y RBAC fail-closed en IncidenteDetalleDrawer.tsx	Reactividad / Concurrencia / RBAC	Componente	Crítica	Drawer abierto sobre incidente con misión ATENCION_CUADRILLA en DESPACHADA recibiendo mision:actualizada e incidente:actualizado.	Emisión dual WS mision:actualizada (EN_CURSO) + incidente:actualizado (EN_ATENCION)	Actualiza UI optimísticamente sin activar spinner cargando, protege contra respuestas obsoletas y aplica RBAC fail-closed.	Listener duplicado handleIncidenteActualizado invoca cargarDetalle() no silencioso (setCargando(true)), borrando la vista optimista; persiste !auth || ... y suscripción sin suscribirSalasSocket.	ABIERTO	02/12/2026 19:30	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H40-WEB-03	Integridad de paginacionColumna, bandera verificado, prioridad e invariante de hito ante ráfaga dual en useIncidentesKanban y useEncargadoKanbanSocket	Lógica de Estados / Concurrencia	Hook	Alta	Incidente en REPORTADO (verificado: false, prioridad: 'CRITICA') o VERIFICANDO recibe mision:actualizada + incidente:actualizado.	mision:actualizada (EN_CURSO, ATENCION_CUADRILLA) + incidente:actualizado (EN_ATENCION) sin verificado	Decrementa origen en 1, incrementa EN_ATENCION en 1, conserva verificado: false y prioridad: 'CRITICA', y filtra aceptación por codigoHito.	columnasRef desactualizado en ráfaga causa doble conteo (-2/+2) en paginacionColumna, marca verificado: true en despacho directo, degrada prioridad a MEDIA si falta en mision:actualizada y no filtra por codigoHito.	ABIERTO	02/12/2026 19:30	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H40-WEB-04	Preservación de estado ICS de Patrulla (EN_VERIFICACION) y consistencia de bitácora y socket en MisionDetalleModal.tsx	Reglas ICS / UI	Componente	Alta	MisionDetalleModal abierto sobre misión VERIFICACION o ATENCION_CUADRILLA en DESPACHADA al recibir mision:actualizada EN_CURSO.	mision:actualizada (estado: 'EN_CURSO', tipoMision: 'VERIFICACION') o hito no aceptación	Mantiene patrulla.estado = 'EN_VERIFICACION', formatea bitácora en YYYY-MM-DD y limpia suscripciones con activo = false y suscribirSalasSocket.	Línea 479 muta prev.patrulla.estado a 'EN_MISION'; fallback de hito asume 'Asignación Aceptada por Cuadrilla'; fecha usa es-CL mixto y falta limpieza activo = false / mision:rechazada.	ABIERTO	02/12/2026 19:30	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H40-WEB-05	Actualización de misionActiva.estado y control de frecuencia de recargas ante cuadrilla:actualizada (EN_MISION) en useCuadrillas y KanbanBoard	Tiempo Real / Rendimiento	Hook / Componente	Media	Cuadrilla en DISPONIBLE con misionActiva.estado = 'DESPACHADA' recibe cuadrilla:actualizada (EN_MISION).	Payload WS: { id: 'cuad-1', nombre: 'Cuadrilla Norte', estado: 'EN_MISION' }	cuadrilla.estado pasa a EN_MISION, misionActiva.estado actualiza a EN_CURSO y KanbanBoard evita ráfagas redundantes de GET /api/cuadrillas.	misionActiva.estado queda en 'DESPACHADA' en useCuadrillas.ts y KanbanBoard.tsx hasta recarga manual/posterior; KanbanBoard ejecuta múltiples cargarCuadrillas() consecutivos sin throttle.	ABIERTO	02/12/2026 19:30	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H40-WEB-06	Cobertura de regresión para emisión dual WS y entrega de capturas visuales en manual H40-aceptacion-mision-cuadrilla.md	Calidad / Documentación	Suite / Docs	Baja	Revisión de suites Vitest HU-40 y estructura docs/manuals/ conforme a GEMINI.md § 7.	IncidenteDetalleDrawer.test.tsx, useIncidentesKanban.test.ts, MisionDetalleModal.test.tsx, docs/manuals/assets/	Tests cubriendo emisión dual WS + patrulla.estado y capturas visuales en docs/manuals/assets/H40-aceptacion-mision-cuadrilla/.	Faltan pruebas de regresión combinada en drawer/hook/modal y no existe directorio de capturas en docs/manuals/assets/H40-aceptacion-mision-cuadrilla/.	ABIERTO	02/12/2026 19:30	(Pendiente)	Pendiente (Rechazado en Code Review)
TC-H40-WEB-01	Verificación de contrato OpenAPI en src/types/api-generated.d.ts para POST /api/misiones/{id}/aceptar y AceptarMisionResponse	Contrato / Tipos	Tipos	Crítica	Inspección de src/types/api-generated.d.ts frente al esquema de aceptación de cuadrilla.	paths['/api/misiones/{id}/aceptar']['post'], AceptarMisionResponse	Contrato declara permiso misiones:terreno:ejecutar, cuadrillaId, cuadrilla.estado: EN_MISION, incidente.estado: EN_ATENCION y MisionHitoRegistrado.	Verificado en src/types/api-generated.d.ts (líneas 3638–3698 y 13792–13857) con descripción, respuestas 200/400/401/403/404/409 y propiedades de cuadrilla.	APROBADO	02/12/2026 19:30	-	feat(types): regenerar contrato OpenAPI y agregar formateador de cuadrilla para aceptacion de mision (H40)
TC-H40-WEB-02	Formateo institucional de nombres de cuadrilla mediante formatearNombreCuadrilla()	Lógica de Presentación	Utilidad	Media	Ejecución de estadoUtils.test.ts evaluando variantes con y sin prefijo 'Cuadrilla'.	Entradas: 'Cuadrilla Vías y Canales 1', 'Vías y Canales 2', '   ', null	Evita duplicación 'Cuadrilla Cuadrilla ...', antepone prefijo si falta y retorna fallback institucional ante vacíos.	Prueba unitaria en estadoUtils.test.ts (25/25 passing) verifica las 4 variantes exactamente.	APROBADO	02/12/2026 19:30	-	feat(types): regenerar contrato OpenAPI y agregar formateador de cuadrilla para aceptacion de mision (H40)
TC-H40-WEB-03	Recepción en useEncargadoKanbanSocket de mision:actualizada (ATENCION_CUADRILLA) y cuadrilla:actualizada (EN_MISION)	Tiempo Real	Hook	Crítica	Hook montado con callbacks onIncidenteActualizado, onMisionActualizada y onCuadrillaActualizada.	Payload mision:actualizada (EN_CURSO, ATENCION_CUADRILLA, hito: MISION_ACEPTADA) + cuadrilla:actualizada (EN_MISION)	Emite incidente:actualizado sintético con nuevoEstado: 'EN_ATENCION', normaliza el hito y actualiza ultimoEvento con estado de cuadrilla.	Validado en useEncargadoKanbanSocket.test.ts (17/17 passing) confirmando payloads normalizados y ultimoEvento.	APROBADO	02/12/2026 19:30	-	feat(mando): recepcion en tiempo real, toast operativo y transicion a EN_ATENCION al aceptar cuadrilla (H40)
TC-H40-WEB-04	Transición de incidente a columna EN_ATENCION ante ráfaga mision:actualizada + incidente:actualizado con integridad de contadores y verificado	Lógica de Estados / Concurrencia	Hook	Crítica	Tablero Kanban con incidente en VERIFICANDO o REPORTADO (verificado: false) recibiendo ambos eventos de aceptación.	Emisión back-to-back: mision:actualizada (EN_CURSO) seguida de incidente:actualizado (EN_ATENCION)	Mueve tarjeta a EN_ATENCION, fija tieneMisionEnCurso: true, tieneMisionDespachada: false, faenasCuadrillaCompletadas: false, contadores exactos (-1/+1) y preserva verificado.	En ejecución aislada de evento único pasa (useIncidentesKanban.test.ts 14/14), pero falla ante la secuencia real dual de sgrai-api por BUG-H40-WEB-03.	FALLIDO	02/12/2026 19:30	(Pendiente)	Pendiente (Rechazado en Code Review)
TC-H40-WEB-05	Despliegue de Toast operativo "Asignación Aceptada por Cuadrilla", deduplicación de incidente:actualizado y navegación al drawer	UI / Tiempo Real	Componente	Crítica	KanbanBoard montado con ToastProvider e incidente en columna VERIFICANDO.	mision:actualizada (EN_CURSO, ATENCION_CUADRILLA, MIS-2026-0005) seguido de incidente:actualizado (EN_ATENCION)	Renderiza único Toast con ícono cuadrilla, badges INC-2026-0001 y Alta, detalles de Cuadrilla/Misión/Estado, refresca KPIs y abre drawer con "Ver incidente".	Validado en KanbanBoard.h40.test.tsx (2/2 passing) confirmando tarjeta en EN_ATENCION, Toast único y apertura de drawer.	APROBADO	02/12/2026 19:30	-	feat(mando): recepcion en tiempo real, toast operativo y transicion a EN_ATENCION al aceptar cuadrilla (H40)
TC-H40-WEB-06	Integración de ciclo completo de cuadrilla: aceptación HU-40 (EN_ATENCION) y posterior cierre técnico HU-68 (Faenas finalizadas)	Integración / Flujo ICS	Componente	Alta	KanbanBoard con incidente en VERIFICANDO ejecutando aceptación y cierre sucesivo de cuadrilla.	Secuencia WS: mision:actualizada EN_CURSO + cuadrilla:actualizada EN_MISION -> mision:actualizada COMPLETADA + cuadrilla:actualizada DISPONIBLE	Transiciona a EN_ATENCION en HU-40 y al cerrar en HU-68 mantiene EN_ATENCION mostrando badge Faenas finalizadas y Toast de cierre.	Validado en KanbanBoard.h40.test.tsx confirmando continuidad sin regresiones entre HU-40 y HU-68.	APROBADO	02/12/2026 19:30	-	test(mando): cubrir aceptacion de mision por cuadrilla, toasts, deduplicacion y ciclo con cierre H68 (H40)
TC-H40-WEB-07	Actualización en tiempo real de IncidenteDetalleDrawer ante aceptación (EN_ATENCION, EN_CURSO, EN_MISION) bajo emisión dual de eventos	Reactividad / UI	Componente	Crítica	IncidenteDetalleDrawer abierto mostrando incidente VERIFICANDO con misión ATENCION_CUADRILLA en DESPACHADA.	Emisión dual WS mision:actualizada (EN_CURSO) + incidente:actualizado (EN_ATENCION)	Actualiza estado a En atención, misión a En curso, cuadrilla a En misión, oculta barra de despacho y refresca silenciosamente sin spinner.	Falla cuando llega incidente:actualizado real de sgrai-api: handleIncidenteActualizado dispara cargarDetalle() no silencioso (BUG-H40-WEB-02).	FALLIDO	02/12/2026 19:30	(Pendiente)	Pendiente (Rechazado en Code Review)
TC-H40-WEB-08	Actualización en vivo de MisionDetalleModal (EN_CURSO, fechaInicio, cuadrilla EN_MISION e hito) preservando invariante ICS de patrullas	Tiempo Real / ICS	Componente	Alta	MisionDetalleModal abierto sobre misión DESPACHADA (ATENCION_CUADRILLA o VERIFICACION).	mision:actualizada (estado: 'EN_CURSO', fechaInicio, hito: { hito: 'MISION_ACEPTADA', descripcion: 'Asignación Aceptada por Cuadrilla' })	Actualiza chip a En curso, cuadrilla a En misión, incidente a En atención, inserta hito en bitácora y preserva EN_VERIFICACION en patrullas.	Falla por BUG-H40-WEB-04 al corromper patrulla.estado a 'EN_MISION' cuando tipoMision corresponde a patrulla, además de inconsistencias de bitácora/limpieza.	FALLIDO	02/12/2026 19:30	(Pendiente)	Pendiente (Rechazado en Code Review)
TC-H40-WEB-09	Actualización reactiva de listado en MisionesModal / useMisiones.ts ante cambio de misión a EN_CURSO	Reactividad / UI	Hook / Tabla	Media	MisionesModal abierto con misión ATENCION_CUADRILLA en estado DESPACHADA.	Payload WS mision:actualizada con estado: 'EN_CURSO'	Actualiza la fila correspondiente a En Curso y recarga cuando hay filtro de estado activo.	Inspección de useMisiones.ts (líneas 100–136) y suite MisionesModal.test.tsx / useMisiones.test.ts confirman manejo correcto de mision:actualizada.	APROBADO	02/12/2026 19:30	-	feat(mando): recepcion en tiempo real, toast operativo y transicion a EN_ATENCION al aceptar cuadrilla (H40)
TC-H40-WEB-10	Actualización de cuadrilla a EN_MISION y misionActiva.estado = 'EN_CURSO' en useCuadrillas y mapa operativo	Tiempo Real / Disponibilidad	Hook / Componente	Media	Listado de cuadrillas o KanbanBoard con cuadrilla DISPONIBLE y misionActiva en DESPACHADA.	Payload WS cuadrilla:actualizada con { id, nombre, estado: 'EN_MISION', delegacionId }	Actualiza estado a EN_MISION y sincroniza misionActiva.estado = 'EN_CURSO' sin recargas duplicadas.	Falla por BUG-H40-WEB-05: misionActiva.estado permanece en 'DESPACHADA' hasta recarga y KanbanBoard dispara recargas múltiples sin throttle.	FALLIDO	02/12/2026 19:30	(Pendiente)	Pendiente (Rechazado en Code Review)
TC-H40-WEB-11	Refresco automático de indicadores del Centro de Mando (useIncidentesKpis) al aceptar una asignación	Reactividad / KPIs	Hook	Alta	Hook useIncidentesKpis montado y conectado a salas sala:encargados / encargado.	Emisión WS mision:actualizada e incidente:actualizado	Dispara refrescarKpis(false) actualizando contadores de En Verificación y En Atención.	Verificado en useIncidentesKpis.ts (líneas 148–152) y useIncidentesKpis.test.ts (9/9 passing).	APROBADO	02/12/2026 19:30	-	feat(mando): recepcion en tiempo real, toast operativo y transicion a EN_ATENCION al aceptar cuadrilla (H40)
TC-H40-WEB-12	Conformidad con guía visual municipal (esquinas rectas 0px, <Chip />, iconos lucide-react y cero emojis)	Guía de Estilo / UI	Estático	Media	Inspección y análisis Unicode de componentes y manual modificados en HU-40.	KanbanBoard.tsx, IncidenteDetalleDrawer.tsx, MisionDetalleModal.tsx, ToastItem.tsx, H40-aceptacion-mision-cuadrilla.md	0 emojis detectados; uso consistente de HardHat de lucide-react, bordes 0px y tokens institucionales.	Verificado mediante script Unicode (/\p{Extended_Pictographic}/gu): 0 emojis en los 7 archivos evaluados y ToastItem.tsx usa <Chip /> e ícono HardHat.	APROBADO	02/12/2026 19:30	-	feat(mando): recepcion en tiempo real, toast operativo y transicion a EN_ATENCION al aceptar cuadrilla (H40)
TC-H40-WEB-13	Validación en vivo de contrato HTTP, esquemas y control RBAC misiones:terreno:ejecutar frente a sgrai-api	Contrato / Seguridad	API / Integración	Crítica	Servicio sgrai-api activo en http://localhost:3001 y sgrai-web en http://localhost:3000.	GET /openapi.json, GET /api/incidentes, GET /api/misiones, POST /api/misiones/{id}/aceptar sin token y con JWT ENCARGADO	OpenAPI expone esquema HU-40; consultas con Bearer JWT retornan 200 OK; POST .../aceptar retorna 401 sin token y 403 con rol ENCARGADO.	Verificado vía cURL: 200 OK en /openapi.json (0.12.0), /api/incidentes, /api/misiones (MIS-EST-0002 EN_CURSO), 401 sin JWT y 403 para ENCARGADO.	APROBADO	02/12/2026 19:30	-	feat(types): regenerar contrato OpenAPI y agregar formateador de cuadrilla para aceptacion de mision (H40)
TC-H40-WEB-14	Convergencia limpia con develop, compilación limpia (tsc, lint, next build) y completitud de manual H40	Integración / Build / Docs	Sistema	Crítica	Ejecución de git merge-tree, npx tsc --noEmit, npm run lint, npm run build y revisión de docs/manuals/H40-aceptacion-mision-cuadrilla.md.	Rama feature/h40-cuadrilla-aceptar-asignacion frente a origin/develop	Fusión sin conflictos, compilación y linter en 0 errores y manual con capturas en docs/manuals/assets/H40-aceptacion-mision-cuadrilla/.	ESLint (0 errores) y next build --webpack (47/47 rutas) pasan en la rama aislada, pero git merge-tree presenta 9 conflictos contra develop y faltan capturas en el manual (BUG-H40-WEB-01, BUG-H40-WEB-06).	FALLIDO	02/12/2026 19:30	(Pendiente)	Pendiente (Rechazado en Code Review)
````

---

## 5. Guía de Ejecución Paso a Paso y Evidencias Técnicas Replicables

### 5.1. Ejecución de Pruebas Automatizadas con Vitest

#### Comando 1: Suites focalizadas asociadas a HU-40
```bash
npx vitest run \
  src/components/mando/__tests__/KanbanBoard.h40.test.tsx \
  src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx \
  src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx \
  src/hooks/__tests__/useEncargadoKanbanSocket.test.ts \
  src/hooks/__tests__/useIncidentesKanban.test.ts \
  src/lib/utils/__tests__/estadoUtils.test.ts
```

**Salida real observada (`02/12/2026 19:26`):**
```text
 ✓ src/lib/utils/__tests__/estadoUtils.test.ts (25 tests) 23ms
 ✓ src/hooks/__tests__/useEncargadoKanbanSocket.test.ts (17 tests) 42ms
 ✓ src/hooks/__tests__/useIncidentesKanban.test.ts (14 tests) 765ms
 ✓ src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx (23 tests) 705ms
 ✓ src/components/mando/__tests__/KanbanBoard.h40.test.tsx (2 tests) 402ms
 ✓ src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx (24 tests) 955ms

 Test Files  6 passed (6)
      Tests  105 passed (105)
   Duration  2.65s
```

#### Comando 2: Filtro específico por casos HU-40
```bash
npm test -- -t "HU-40"
```

**Salida real observada (`02/12/2026 19:31`):**
```text
 Test Files  5 passed | 128 skipped (133)
      Tests  6 passed | 949 skipped (955)
   Duration  19.10s
```

#### Comando 3: Suite completa del repositorio en la rama actual
```bash
npm test
```

**Salida real observada (`02/12/2026 19:26`):**
```text
 Test Files  133 passed (133)
      Tests  955 passed (955)
   Duration  27.90s
```

---

### 5.2. Verificación de Convergencia Git, Tipado TypeScript, ESLint y Build de Producción

#### Comando 4: Simulación de merge contra `develop`, linter, TypeScript y compilación
```bash
git merge-base develop HEAD
git merge-tree --write-tree develop HEAD
npm run lint
npm run build
npx tsc --noEmit
```

**Salidas reales observadas (`02/12/2026 19:24` – `19:27`):**
```text
git merge-base develop HEAD          -> b4b8ad6506c8eeb5f9914958671b0e4d86f9d8e9
git merge-tree --write-tree develop HEAD ->
  CONFLICTO (contenido): Conflicto de fusión en src/components/mando/IncidenteDetalleDrawer.tsx
  CONFLICTO (contenido): Conflicto de fusión en src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx
  CONFLICTO (contenido): Conflicto de fusión en src/components/mando/mision/MisionDetalleModal.tsx
  CONFLICTO (contenido): Conflicto de fusión en src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx
  CONFLICTO (contenido): Conflicto de fusión en src/hooks/__tests__/useEncargadoKanbanSocket.test.ts
  CONFLICTO (contenido): Conflicto de fusión en src/hooks/useEncargadoKanbanSocket.ts
  CONFLICTO (contenido): Conflicto de fusión en src/hooks/useIncidentesKanban.ts
  CONFLICTO (contenido): Conflicto de fusión en src/lib/utils/__tests__/estadoUtils.test.ts
  CONFLICTO (contenido): Conflicto de fusión en src/types/api-generated.d.ts

npm run lint                         -> Exit code 0 (0 errores)
npm run build (next build --webpack) -> Compiled successfully in 16.5s | Finished TypeScript in 9.7s | Generating static pages (47/47) in 992ms
npx tsc --noEmit (antes de build)    -> Exit code 2 (15 errores en caché .next/types residual de develop)
npx tsc --noEmit (tras npm run build)-> Exit code 0 (0 errores)
```

---

### 5.3. Verificación de Contrato OpenAPI y Endpoints Vivos frente a `sgrai-api` (`cURL`)

#### Paso 1: Inspección de especificación OpenAPI para `POST /api/misiones/{id}/aceptar`
```bash
curl -s http://localhost:3001/openapi.json | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(JSON.stringify({version: d.info?.version, summary: d.paths?.['/api/misiones/{id}/aceptar']?.post?.summary, responses: Object.keys(d.paths?.['/api/misiones/{id}/aceptar']?.post?.responses || {}), cuadrillaSchema: d.components?.schemas?.AceptarMisionResponse?.properties?.data?.properties?.cuadrilla}, null, 2));"
```

**Respuesta real observada (`200 OK`):**
```json
{
  "version": "0.12.0",
  "summary": "Confirmar y aceptar misión asignada desde terreno (HU-36 / HU-40)",
  "responses": ["200", "400", "401", "403", "404", "409", "500"],
  "cuadrillaSchema": {
    "type": "object",
    "nullable": true,
    "properties": {
      "id": { "type": "string", "format": "uuid" },
      "nombre": { "type": "string" },
      "estado": {
        "type": "string",
        "description": "Actualizado a EN_MISION al aceptar la asignación (HU-40)",
        "example": "EN_MISION"
      },
      "delegacionId": { "type": "string", "nullable": true, "format": "uuid" }
    },
    "required": ["id", "nombre", "estado"]
  }
}
```

#### Paso 2: Autenticación JWT y validación de acceso sin token (`401`) y sin permiso terreno (`403`)
```bash
# Petición sin credenciales -> 401 Unauthorized
curl -s -i -X POST "http://localhost:3001/api/misiones/00000000-0000-4000-8000-000000000000/aceptar" \
  -H "Content-Type: application/json"

# Login institucional como Encargado
TOKEN=$(curl -s -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"encargado@valdivia.cl","password":"Valdivia2026!"}' \
  | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.data?.token || '')")

# Petición con token de Encargado (sin permiso misiones:terreno:ejecutar) -> 403 Forbidden
curl -s -i -X POST "http://localhost:3001/api/misiones/00000000-0000-4000-8000-000000000000/aceptar" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"latitud":-39.82,"longitud":-73.24}'
```

**Respuestas HTTP reales observadas:**
```http
HTTP/1.1 401 Unauthorized
content-type: application/json

{"message":"Se requiere cabecera de autenticación Authorization: Bearer <token>."}
```
```http
HTTP/1.1 403 Forbidden
content-type: application/json

{"message":"No cuenta con el permiso requerido: misiones:terreno:verificar"}
```

#### Paso 3: Consulta de recursos sincronizados en vivo consumidos por `sgrai-web`
```bash
# Incidente en atención por cuadrilla (despacho directo verificado: false)
curl -s -i "http://localhost:3001/api/incidentes/a1e10000-0000-4000-8000-000000000004" \
  -H "Authorization: Bearer $TOKEN"

# Misión ATENCION_CUADRILLA en estado EN_CURSO con fechaInicio y cuadrilla EN_MISION
curl -s -i "http://localhost:3001/api/misiones/d1e10000-0000-4000-8000-000000000002" \
  -H "Authorization: Bearer $TOKEN"
```

**Fragmentos reales JSON observados (`HTTP/1.1 200 OK`):**
```json
{
  "message": "Detalle de incidente obtenido exitosamente.",
  "data": {
    "id": "a1e10000-0000-4000-8000-000000000004",
    "codigo": "INC-EST-0004",
    "estado": "EN_ATENCION",
    "prioridad": "ALTA",
    "verificado": false,
    "misiones": [
      {
        "id": "d1e10000-0000-4000-8000-000000000002",
        "codigo": "MIS-EST-0002",
        "tipoMision": "ATENCION_CUADRILLA",
        "estado": "EN_CURSO",
        "cuadrilla": {
          "id": "c1e10000-0000-4000-8000-000000000001",
          "nombre": "Cuadrilla EST Aguas Lluvias Alfa",
          "estado": "EN_MISION"
        },
        "fechaInicio": "2026-11-26T18:58:39.341Z"
      }
    ]
  }
}
```
```json
{
  "message": "Detalle de misión obtenido exitosamente.",
  "data": {
    "id": "d1e10000-0000-4000-8000-000000000002",
    "codigo": "MIS-EST-0002",
    "tipoMision": "ATENCION_CUADRILLA",
    "estado": "EN_CURSO",
    "fechaInicio": "2026-11-26T18:58:39.341Z",
    "incidente": {
      "id": "a1e10000-0000-4000-8000-000000000004",
      "codigo": "INC-EST-0004",
      "estado": "EN_ATENCION"
    },
    "cuadrilla": {
      "id": "c1e10000-0000-4000-8000-000000000001",
      "nombre": "Cuadrilla EST Aguas Lluvias Alfa",
      "estado": "EN_MISION"
    }
  }
}
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (HU-40)

| Criterio de Aceptación (CA) | Repositorio Responsable | Casos de Prueba Asociados en `sgrai-web` | Estado Inicial | Estado Re-Test | Observación Técnica de QA |
| :--- | :--- | :--- | :---: | :---: | :--- |
| **CA-1:** La PWA (`sgrai-pwa`) muestra la pantalla de solicitud de misión con el detalle del incidente a atender. | `sgrai-pwa` *(fuera de alcance directo de `sgrai-web`)* | `TC-H40-WEB-07`, `TC-H40-WEB-08` | **N/A (En PWA)** | `(Pendiente)` | En `sgrai-web` corresponde auditar la contraparte del Centro de Mando al recibir la aceptación en vivo. |
| **CA-2:** La PWA provee un botón principal y accesible `'Aceptar Asignación'`. | `sgrai-pwa` *(fuera de alcance directo de `sgrai-web`)* | `TC-H40-WEB-05` | **N/A (En PWA)** | `(Pendiente)` | `sgrai-web` refleja el resultado mediante Toast operativo con botón directo `'Ver incidente'`. |
| **CA-3:** Al presionar `'Aceptar Asignación'`, la PWA invoca `POST /api/misiones/{id}/aceptar`. | `sgrai-pwa` + Contrato en `sgrai-web` | `TC-H40-WEB-01`, `TC-H40-WEB-13`, `BUG-H40-WEB-01` | **Observado** | `(Pendiente)` | Endpoint tipado en `src/types/api-generated.d.ts`, pero la rama requiere fusión con `develop` y regeneración para alinear `ReporteTerrenoDetalle.tipoReporte`. |
| **CA-4:** Transacción atómica API (`mision.estado = 'EN_CURSO'`, `fecha_inicio`, `cuadrilla.estado = 'EN_MISION'`, `incidente.estado = 'EN_ATENCION'` y hito `'Asignación Aceptada por Cuadrilla'`). | `sgrai-api` + Reflejo en `sgrai-web` | `TC-H40-WEB-04`, `TC-H40-WEB-07`, `TC-H40-WEB-08`, `TC-H40-WEB-09`, `TC-H40-WEB-10`, `BUG-H40-WEB-02`, `BUG-H40-WEB-03`, `BUG-H40-WEB-04`, `BUG-H40-WEB-05` | **Observado** | `(Pendiente)` | Fallos abiertos en sincronización dual de drawer (`BUG-H40-WEB-02`), contadores/verificado (`BUG-H40-WEB-03`), estado de patrulla en modal (`BUG-H40-WEB-04`) y `misionActiva` en cuadrillas (`BUG-H40-WEB-05`). |
| **CA-5:** Emisión de notificaciones WebSocket `incidente:actualizado` y `mision:actualizada` al Centro de Mando. | `sgrai-api` + `sgrai-web` | `TC-H40-WEB-03`, `TC-H40-WEB-04`, `TC-H40-WEB-05`, `TC-H40-WEB-06`, `TC-H40-WEB-11`, `BUG-H40-WEB-01`, `BUG-H40-WEB-02`, `BUG-H40-WEB-03`, `BUG-H40-WEB-06` | **Observado** | `(Pendiente)` | Toast operativo y ciclo HU-40/HU-68 en `KanbanBoard` aprueban; el manejo conjunto `mision:actualizada` + `incidente:actualizado` requiere corrección en hook y drawer. |
| **CA-6:** La PWA cambia a pantalla de misión activa habilitando llegada y reportes. | `sgrai-pwa` *(fuera de alcance directo de `sgrai-web`)* | `TC-H40-WEB-06`, `TC-H40-WEB-08` | **N/A (En PWA)** | `(Pendiente)` | En `sgrai-web`, tras la aceptación queda habilitada la recepción posterior de llegada/cierre técnico (`HU-68`). |
| **CA-7:** El endpoint requiere el permiso RBAC `misiones:terreno:ejecutar`. | `sgrai-api` + Contrato/RBAC en `sgrai-web` | `TC-H40-WEB-01`, `TC-H40-WEB-13`, `BUG-H40-WEB-02` | **Observado** | `(Pendiente)` | Validado en contrato OpenAPI y respuesta HTTP `401`/`403` en vivo; en `IncidenteDetalleDrawer.tsx` se debe restablecer la evaluación RBAC fail-closed de `develop`. |
