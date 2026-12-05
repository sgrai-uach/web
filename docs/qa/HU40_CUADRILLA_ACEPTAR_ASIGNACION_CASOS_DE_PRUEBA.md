# Plan y Reporte de Pruebas QA — HU-40: Recepción y Monitoreo de Aceptación de Asignación por Cuadrilla (Frontend / Web)

**Proyecto:** SGRAI — Sistema de Gestión de Recursos para Atención de Incidentes (DGRD Municipalidad de Valdivia)  
**Repositorio:** `sgrai-web`  
**Rama Evaluada:** `feature/h40-cuadrilla-aceptar-asignacion`  
**Rama Destino:** `develop`  
**Desarrollador Asignado:** Cristóbal Veas (`zetastormy`)  
**Historia de Usuario:** HU-40 — *Como Delegado de cuadrilla Quiero aceptar la solicitud de asignación a un incidente desde el dispositivo móvil para confirmar que la cuadrilla se hará cargo de los trabajos Para notificar a la central de operaciones que la brigada inicia el desplazamiento y asume formalmente la atención de la emergencia.*  
**Estado de Certificación QA:** `RECHAZADO EN RE-TEST (CHANGES REQUESTED) — 6 DEFECTOS CORREGIDOS, 1 REGRESIÓN ABIERTA (NO APTO PARA MERGE A DEVELOP)`  
**Fecha de Ejecución Inicial:** `02/12/2026 19:30`  
**Fecha de Re-Test:** `05/12/2026 20:22`

---

## 1. Resumen Ejecutivo de Auditoría Técnica

La presente auditoría técnica de aseguramiento de calidad evalúa la implementación de la historia de usuario **HU-40** en el cliente web institucional (`sgrai-web`), orientada a reflejar en el Centro de Mando la aceptación formal de una asignación por parte del Delegado de Cuadrilla desde terreno (`sgrai-pwa` / `sgrai-api`).

El alcance revisado sobre la rama `feature/h40-cuadrilla-aceptar-asignacion` comprende:
- Regeneración del contrato tipado en `src/types/api-generated.d.ts` (extensión de `POST /api/misiones/{id}/aceptar`, `AceptarMisionResponse`, `cuadrillaId`, `cuadrilla.estado = 'EN_MISION'`, `incidente.estado = 'EN_ATENCION'` y paridad con `ReporteTerrenoDetalle.tipoReporte`) y helper `formatearNombreCuadrilla()` en `src/lib/utils/estadoUtils.ts`.
- Procesamiento en tiempo real de `mision:actualizada` (`estado = 'EN_CURSO'`, `tipoMision = 'ATENCION_CUADRILLA'`, filtro de hito `MISION_ACEPTADA` sin sobrescribir prioridad existente) y `cuadrilla:actualizada` (`estado = 'EN_MISION'`) con síntesis de `incidente:actualizado` en `src/hooks/useEncargadoKanbanSocket.ts`, y transición hacia la columna `EN_ATENCION` en `src/hooks/useIncidentesKanban.ts` con actualización sincrónica de `columnasRef` y preservación de `verificado`.
- Despliegue de notificación operativa enriquecida (`"Asignación Aceptada por Cuadrilla"`), deduplicación frente a `incidente:actualizado`, sincronización de `cuadrillasOperativas[].misionActiva.estado`, throttle de `300 ms` en `cargarCuadrillas()` y acceso directo al panel del incidente en `src/components/mando/KanbanBoard.tsx`.
- Actualización optimista sin spinner bloqueante en `src/components/mando/IncidenteDetalleDrawer.tsx`, actualización reactiva y preservación ICS de patrullas en `src/components/mando/mision/MisionDetalleModal.tsx`, actualización de `misionActiva.estado` en `src/hooks/useCuadrillas.ts`, cobertura automatizada en siete suites Vitest y manual operativo en `docs/manuals/H40-aceptacion-mision-cuadrilla.md`.

En el **Re-Test del 05/12/2026**, tras integrar `origin/develop`, corregir el código productivo y añadir pruebas de regresión, se verificó que los **6 defectos de la auditoría inicial (`BUG-H40-WEB-01` a `BUG-H40-WEB-06`) fueron resueltos (`CORREGIDO`)** y que los 5 casos previamente fallidos (`TC-H40-WEB-04`, `TC-H40-WEB-07`, `TC-H40-WEB-08`, `TC-H40-WEB-10` y `TC-H40-WEB-14`) aprobaron satisfactoriamente. No obstante, al añadir las pruebas en `src/hooks/__tests__/useCuadrillas.test.ts`, se introdujo una **regresión de severidad Alta (`BUG-H40-WEB-07` / `TC-H40-WEB-15`)**: el archivo fue reemplazado por completo, eliminando las **6 pruebas unitarias preexistentes de H80 y HU-68** y registrando el mock de `suscribirSalasSocket` bajo `@/lib/socket/client` en lugar de `@/lib/socket/roomManager`. Debido a esta pérdida de cobertura sobre módulos previos integrados en `develop`, la rama permanece **no apta para merge** hasta restituir los 6 tests históricos en `useCuadrillas.test.ts` junto con la prueba de `BUG-H40-WEB-05`.

| Métrica de Calidad | Auditoría Inicial (`02/12/2026 19:30`) | Re-Test (`05/12/2026 20:22`) | Estado Actual |
| :--- | :--- | :--- | :--- |
| **Total de Ítems en Matriz** | 20 (`6` Defectos + `14` Casos de Prueba) | 22 (`7` Defectos + `15` Casos de Prueba) | **22 Evaluados** |
| **Defectos Abiertos (`ABIERTO`)** | 6 (`2` Críticos, `2` Altos, `1` Medio, `1` Bajo) | 1 (`Alta` — `BUG-H40-WEB-07`); 6 Corregidos | **Bloquea Merge** |
| **Casos de Prueba Aprobados (`APROBADO`)** | 9 / 14 (`64.3%`) | 14 / 15 (`93.3%`) | **1 Fallido (`TC-H40-WEB-15`)** |
| **Suite Focalizada HU-40 (Vitest)** | 105 / 105 (`6` archivos) | 153 / 153 (`7` archivos) | **7/7 Passing (regresión cobertura en `useCuadrillas.test.ts`)** |
| **Filtros Vitest `-t "HU-40"` y `-t "BUG-H40-WEB"`** | `6 / 6` ejecutadas (`949` omitidas, `133` archivos) | `-t "HU-40"`: `6 / 6` (`1341` omitidas) / `-t "BUG-H40-WEB"`: `5 / 5` (`1342` omitidas) sobre `175` archivos | **100% Passing** |
| **Suite Global Vitest (`npm test`)** | 955 / 955 (`133` archivos) | 1347 / 1347 (`175` archivos) en `39.31s` | **100% Passing** |
| **Compilación TypeScript (`npx tsc --noEmit`)** | 15 errores caché previa; 0 tras `npm run build` | 0 errores | **Cumple** |
| **ESLint (`npm run lint`)** | 0 errores | 0 errores (`5` warnings preexistentes en `develop`) | **Cumple** |
| **Build Producción (`next build --webpack`)** | 47 / 47 rutas compiladas | 51 / 51 rutas compiladas (`6.7s`) | **Cumple** |
| **Convergencia Git (`git merge-tree origin/develop HEAD`)** | 9 conflictos de fusión | 0 conflictos (`merge-base = origin/develop`) | **Cumple** |

---

## 2. Registro Técnico de Defectos

### `BUG-H40-WEB-07` (Severidad: Alta — **ABIERTO**) — Regresión de cobertura por eliminación de las 6 pruebas unitarias preexistentes de H80/HU-68 y mock erróneo de `suscribirSalasSocket` en `useCuadrillas.test.ts`

- **Archivo afectado:** `src/hooks/__tests__/useCuadrillas.test.ts` (líneas 1–81 actuales vs. líneas 1–230 heredadas de `origin/develop`).
- **Pasos para reproducir:**
  1. Comparar `origin/develop:src/hooks/__tests__/useCuadrillas.test.ts` contra la versión actual en la rama (`git diff origin/develop -- src/hooks/__tests__/useCuadrillas.test.ts`).
  2. Ejecutar `npx vitest run src/hooks/__tests__/useCuadrillas.test.ts` e inspeccionar los mocks de WebSocket.
- **Resultado actual:**
  - En el commit `test(mando): agregar pruebas de regresion para rafagas WebSocket, ICS patrulla y cuadrillas`, el archivo fue sobrescrito íntegramente (de 230 líneas a 81 líneas), eliminando los **6 tests preexistentes** que validaban `H80` (`caso 1`: carga inicial, `caso 2`: re-consulta ante cambio de `delegacionId`, `caso 3`: `actualizarCuadrillaEnLista`, `caso 4`: estado `error` ante rechazo de servicio, `caso 5`: `errorStatus: 403`) y `HU-68` (suscripción a salas `encargado` / `sala:encargados` / `mapa`, limpieza de `misionActiva = null` al recibir `DISPONIBLE`, recarga con filtro activo y `leave` al desmontar). Solo quedó `1` test (`BUG-H40-WEB-05`).
  - Adicionalmente, la línea 18 define `suscribirSalasSocket` dentro de `vi.mock('@/lib/socket/client', ...)`, pero `src/hooks/useCuadrillas.ts` (línea 6) importa `suscribirSalasSocket` desde `@/lib/socket/roomManager`.
- **Resultado esperado:**
  - Conservar íntegramente las 6 pruebas unitarias existentes de `H80` y `HU-68` en `src/hooks/__tests__/useCuadrillas.test.ts` (alcanzando al menos `7` tests passing), agregando el caso de `BUG-H40-WEB-05` y mockeando `suscribirSalasSocket` en `@/lib/socket/roomManager`.

---

### `BUG-H40-WEB-01` (Severidad: Crítica — **CORREGIDO**) — Desincronización de rama base respecto a `develop`, 9 conflictos de fusión y regresión `BUG-H68-WEB-01`

- **Archivos afectados:** `src/hooks/useEncargadoKanbanSocket.ts`, `src/types/api-generated.d.ts` y archivos fusionados desde `origin/develop`.
- **Verificación de cierre en Re-Test (`05/12/2026 20:22`):**
  - `git merge-base origin/develop HEAD` coincide con `origin/develop` y `git merge-tree --write-tree origin/develop HEAD` resuelve con código de salida `0` y **0 conflictos**.
  - En `src/hooks/useEncargadoKanbanSocket.ts` (líneas 291–371), `normalizarReporteTerrenoSocket()` preserva la guarda `tieneMateriales` (`rawReporteObj.materialesConsumidos !== undefined || rawReporteObj.materiales_consumidos !== undefined`) evitando activar falsamente `esReporteCierreCuadrilla()` en reportes `EVALUACION_PRIORIDAD`.
  - `src/types/api-generated.d.ts` incorpora `tipoReporte?: string` en `ReporteTerrenoDetalle`, los esquemas consolidados de `develop` (`H60`, `H70`, `H76`) y los tipos de `AceptarMisionResponse` alineados con la rama HU-40 de `sgrai-api`. *(Nota de entorno: el servicio activo en `http://localhost:3001` ejecuta `sgrai-api v0.13.0` correspondiente a `feature/h31`, previo al merge de `HU-40` en backend).*

---

### `BUG-H40-WEB-02` (Severidad: Crítica — **CORREGIDO**) — Doble listener `incidente:actualizado` con refresco no silencioso en `IncidenteDetalleDrawer.tsx`

- **Archivo afectado:** `src/components/mando/IncidenteDetalleDrawer.tsx` (líneas 115–192, 320–736).
- **Verificación de cierre en Re-Test (`05/12/2026 20:22`):**
  - El componente registra **un único listener** para `incidente:actualizado` (`handleActualizadoSocket`, línea 716) con su correspondiente `socket.off` en limpieza (línea 729).
  - Ante ráfagas `mision:actualizada` (`EN_CURSO`) + `incidente:actualizado` (`EN_ATENCION`), `handleMisionActualizada` actualiza optimísticamente `estado = 'EN_ATENCION'`, `mision.estado = 'EN_CURSO'` y `cuadrilla.estado = 'EN_MISION'`, y programa un refresco silencioso coalescente (`cargarDetalle(true)`) protegido con `solicitudDetalleSeqRef` e `incidenteIdActualRef` sin activar el spinner bloqueante (`setCargando(true)`).
  - Usa `suscribirSalasSocket` (líneas 320–323) y converge sin diferencias fuera de `handleMisionActualizada` respecto a `origin/develop`. Validado por el nuevo test `HU-40 / BUG-H40-WEB-02` en `IncidenteDetalleDrawer.test.tsx` (`39/39 passing`).

---

### `BUG-H40-WEB-03` (Severidad: Alta — **CORREGIDO**) — Doble conteo en `paginacionColumna`, falso `verificado: true` y sobrescritura de prioridad a `MEDIA`

- **Archivos afectados:** `src/hooks/useEncargadoKanbanSocket.ts` (líneas 689–731), `src/hooks/useIncidentesKanban.ts` (líneas 577–669, 769–808) y `src/components/mando/KanbanBoard.tsx` (línea 824).
- **Verificación de cierre en Re-Test (`05/12/2026 20:22`):**
  - En `useIncidentesKanban.ts` (líneas 769–780), `columnasRef.current` se actualiza de manera sincrónica al cambiar de columna, evitando doble decremento/incremento (`-1` / `+1` exactos) ante ráfagas `esSintetico` + `incidente:actualizado` en el mismo lote de renderizado.
  - `nuevoVerificado` (líneas 655–668) conserva `verificado: false` en despachos directos `REPORTADO -> EN_ATENCION` cuando `datos.verificado` no viene definido.
  - En `useEncargadoKanbanSocket.ts` (líneas 689–725), `prioridad` solo se incluye si `raw.prioridad` es string (evitando degradar a `'MEDIA'`), y el bloque `EN_CURSO` se restringe con `(!codigoHito || codigoHito === 'MISION_ACEPTADA')` tanto en el hook como en `KanbanBoard.tsx`. Verificado mediante los nuevos tests de regresión en `useEncargadoKanbanSocket.test.ts` (`24/24`) y `useIncidentesKanban.test.ts` (`27/27`).

---

### `BUG-H40-WEB-04` (Severidad: Alta — **CORREGIDO**) — Corrupción de estado ICS de patrulla (`EN_MISION`) y formato/fallback inconsistente en `MisionDetalleModal.tsx`

- **Archivo afectado:** `src/components/mando/mision/MisionDetalleModal.tsx` (líneas 123–133, 446–645).
- **Verificación de cierre en Re-Test (`05/12/2026 20:22`):**
  - El campo `patrulla` (líneas 560–563) únicamente transiciona a `DISPONIBLE` cuando `nuevoEstado === 'COMPLETADA'`, preservando `'EN_VERIFICACION'` al aceptar una misión `VERIFICACION`; únicamente `cuadrilla` adopta `'EN_MISION'` cuando `esCuadrillaEv` es verdadero.
  - El fallback de glosa `'Asignación Aceptada por Cuadrilla'` / `'Misión Aceptada por Patrulla'` se aplica exclusivamente cuando `codigoHitoUpper === 'MISION_ACEPTADA'` y `hitoRaw.descripcion` no viene informado (líneas 497–504).
  - La bitácora generada en vivo utiliza formato ISO `YYYY-MM-DD` y `HH:mm:ss` (líneas 512–523), implementa bandera `activo = false` al desmontar, utiliza `suscribirSalasSocket` e incluye el listener `mision:rechazada` (líneas 588–645). Validado en `MisionDetalleModal.test.tsx` (`33/33 passing`).

---

### `BUG-H40-WEB-05` (Severidad: Media — **CORREGIDO**) — Desfase de `misionActiva.estado` y ráfagas de `GET /api/cuadrillas` ante `cuadrilla:actualizada` (`EN_MISION`)

- **Archivos afectados:** `src/hooks/useCuadrillas.ts` (líneas 81–94), `src/components/mando/KanbanBoard.tsx` (líneas 232–251, 784–809).
- **Verificación de cierre en Re-Test (`05/12/2026 20:22`):**
  - En `useCuadrillas.ts` (líneas 90–92) y `KanbanBoard.tsx` (líneas 800–802), al recibir `cuadrilla:actualizada` con estado `EN_MISION` y `misionActiva` presente, se actualiza inmediatamente `misionActiva.estado` a `'EN_CURSO'`.
  - `KanbanBoard.tsx` (líneas 232–237) mantiene la guarda de throttle `300 ms` mediante `ultimaCargaCuadrillasRef.current` en `cargarCuadrillas()`, evitando ráfagas redundantes de peticiones HTTP.

---

### `BUG-H40-WEB-06` (Severidad: Baja — **CORREGIDO**) — Brecha de cobertura para ráfagas duales en pruebas unitarias y ausencia de capturas en manual H40

- **Archivos afectados:** `src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx`, `src/hooks/__tests__/useIncidentesKanban.test.ts`, `src/hooks/__tests__/useEncargadoKanbanSocket.test.ts`, `src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx`, `docs/manuals/H40-aceptacion-mision-cuadrilla.md`.
- **Verificación de cierre en Re-Test (`05/12/2026 20:22`):**
  - Se incorporaron pruebas unitarias específicas cubriendo ráfaga dual `mision:actualizada` + `incidente:actualizado` sin spinner en `IncidenteDetalleDrawer.test.tsx`, conteo exacto / `verificado: false` / prioridad en `useIncidentesKanban.test.ts`, filtro `LLEGADA_A_SITIO` y omisión de `prioridad` en `useEncargadoKanbanSocket.test.ts`, e invariante `patrulla.estado = 'EN_VERIFICACION'` + bitácora `YYYY-MM-DD` en `MisionDetalleModal.test.tsx`. *(La destrucción de cobertura previa en `useCuadrillas.test.ts` se trackea de forma independiente en `BUG-H40-WEB-07`).*
  - *Observación documental no bloqueante:* el manual `docs/manuals/H40-aceptacion-mision-cuadrilla.md` cumple estructura técnica y `0` emojis; el directorio opcional `docs/manuals/assets/H40-aceptacion-mision-cuadrilla/` con capturas PNG podrá agregarse de manera incremental en staging, en línea con el criterio aplicado en `HU-41` y `HU-68`.

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-H40-WEB-07** | Preservación de pruebas unitarias históricas de H80 y HU-68 y mock correcto de `roomManager` en `useCuadrillas.test.ts` | Regresión / Calidad | Suite | Alta | Revisión de `src/hooks/__tests__/useCuadrillas.test.ts` frente a `origin/develop`. | `git diff origin/develop -- src/hooks/__tests__/useCuadrillas.test.ts` y `npx vitest run src/hooks/__tests__/useCuadrillas.test.ts` | Conservar las 6 pruebas existentes (H80 casos 1 a 5 y HU-68) más el caso `BUG-H40-WEB-05`, mockeando `suscribirSalasSocket` desde `@/lib/socket/roomManager`. | Commit de pruebas reemplazó el archivo (230 a 81 líneas), borrando los 6 tests previos de H80/HU-68 y dejando 1 solo test que mockea `suscribirSalasSocket` en `@/lib/socket/client` en vez de `roomManager`. | ABIERTO | 05/12/2026 20:22 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H40-WEB-01** | Convergencia de rama `feature/h40-cuadrilla-aceptar-asignacion` con `develop`, preservación de `normalizarReporteTerrenoSocket` y paridad OpenAPI | Integración Git / Contrato | Repositorio / Tipos | Crítica | Rama `feature/h40-cuadrilla-aceptar-asignacion` evaluada frente a `origin/develop` y especificación OpenAPI HU-40. | `git merge-tree --write-tree origin/develop HEAD`, inspección de `normalizarReporteTerrenoSocket` y `api-generated.d.ts` | Fusión limpia sin conflictos, preservación de correcciones `BUG-H68-WEB-01` / `H60` / `H70` / `H76` y contrato OpenAPI sincronizado. | `git merge-base origin/develop HEAD` coincide con `origin/develop` y `git merge-tree` retorna 0 conflictos; guarda `tieneMateriales` preservada en `useEncargadoKanbanSocket.ts` y `tipoReporte` presente en `api-generated.d.ts`. | CORREGIDO | 02/12/2026 19:30 | 05/12/2026 20:22 | fix(mando,types): regenerar tipos OpenAPI y resolver observaciones QA H40 |
| **BUG-H40-WEB-02** | Eliminación de doble listener `incidente:actualizado`, refresco silencioso coalescente con `solicitudDetalleSeqRef` y limpieza en `IncidenteDetalleDrawer.tsx` | Reactividad / Concurrencia / RBAC | Componente | Crítica | Drawer abierto sobre incidente con misión `ATENCION_CUADRILLA` en `DESPACHADA` recibiendo `mision:actualizada` e `incidente:actualizado`. | Emisión dual WS `mision:actualizada` (`EN_CURSO`) + `incidente:actualizado` (`EN_ATENCION`) | Un único listener `incidente:actualizado`, UI optimista sin spinner `cargando`, control `solicitudDetalleSeqRef` y suscripción con `suscribirSalasSocket`. | Verificado único listener `handleActualizadoSocket`, `cargarDetalle(true)` silencioso con `solicitudDetalleSeqRef`, `suscribirSalasSocket` y test `HU-40 / BUG-H40-WEB-02` aprobado (`39/39` en suite). | CORREGIDO | 02/12/2026 19:30 | 05/12/2026 20:22 | fix(mando,types): regenerar tipos OpenAPI y resolver observaciones QA H40 |
| **BUG-H40-WEB-03** | Integridad de `paginacionColumna`, bandera `verificado`, prioridad e invariante de hito ante ráfaga dual en `useIncidentesKanban` y `useEncargadoKanbanSocket` | Lógica de Estados / Concurrencia | Hook | Alta | Incidente en `REPORTADO` (`verificado: false`, `prioridad: 'CRITICA'`) o `VERIFICANDO` recibe `mision:actualizada` + `incidente:actualizado`. | `mision:actualizada` (`EN_CURSO`, `ATENCION_CUADRILLA`) + `incidente:actualizado` (`EN_ATENCION`) sin `verificado` ni `prioridad` | Decrementa origen en 1, incrementa `EN_ATENCION` en 1, conserva `verificado: false` y `prioridad: 'CRITICA'`, y filtra aceptación por `codigoHito`. | `columnasRef.current` sincronizado en ráfaga (`-1`/`+1`), `nuevoVerificado` respeta `false`, sin fallback `'MEDIA'` y filtro `MISION_ACEPTADA` activo; suites `useIncidentesKanban.test.ts` (`27/27`) y `useEncargadoKanbanSocket.test.ts` (`24/24`) aprueban. | CORREGIDO | 02/12/2026 19:30 | 05/12/2026 20:22 | fix(mando,types): regenerar tipos OpenAPI y resolver observaciones QA H40 |
| **BUG-H40-WEB-04** | Preservación de estado ICS de Patrulla (`EN_VERIFICACION`) y consistencia de bitácora y socket en `MisionDetalleModal.tsx` | Reglas ICS / UI | Componente | Alta | `MisionDetalleModal` abierto sobre misión `VERIFICACION` o `ATENCION_CUADRILLA` en `DESPACHADA` al recibir `mision:actualizada` `EN_CURSO`. | `mision:actualizada` (`estado: 'EN_CURSO'`, `tipoMision: 'VERIFICACION'`) o hito `LLEGADA_A_SITIO` | Mantiene `patrulla.estado = 'EN_VERIFICACION'`, formatea bitácora en `YYYY-MM-DD`, restringe glosa de aceptación y limpia con `activo = false` y `suscribirSalasSocket`. | Validado en `MisionDetalleModal.tsx` y en pruebas de `MisionDetalleModal.test.tsx` (`33/33`): patrulla permanece en `En verificación`, bitácora usa `YYYY-MM-DD`, limpieza `activo = false` y listener `mision:rechazada` presentes. | CORREGIDO | 02/12/2026 19:30 | 05/12/2026 20:22 | fix(mando,types): regenerar tipos OpenAPI y resolver observaciones QA H40 |
| **BUG-H40-WEB-05** | Actualización de `misionActiva.estado` y control de frecuencia de recargas ante `cuadrilla:actualizada` (`EN_MISION`) en `useCuadrillas` y `KanbanBoard` | Tiempo Real / Rendimiento | Hook / Componente | Media | Cuadrilla en `DISPONIBLE` con `misionActiva.estado = 'DESPACHADA'` recibe `cuadrilla:actualizada` (`EN_MISION`). | Payload WS: `{ id: 'cuad-1', nombre: 'Cuadrilla Norte', estado: 'EN_MISION' }` | `cuadrilla.estado` pasa a `EN_MISION`, `misionActiva.estado` actualiza a `EN_CURSO` y `KanbanBoard` aplica throttle de `300 ms` en `cargarCuadrillas()`. | `useCuadrillas.ts` (líneas 90–92) y `KanbanBoard.tsx` (líneas 800–802) sincronizan `misionActiva.estado = 'EN_CURSO'` y `ultimaCargaCuadrillasRef` aplica throttle de `300 ms`; test `BUG-H40-WEB-05` en `useCuadrillas.test.ts` pasa (`1/1`). | CORREGIDO | 02/12/2026 19:30 | 05/12/2026 20:22 | fix(mando,types): regenerar tipos OpenAPI y resolver observaciones QA H40 |
| **BUG-H40-WEB-06** | Cobertura de regresión para emisión dual WS e invariante ICS de patrulla, y validación documental de manual H40 | Calidad / Documentación | Suite / Docs | Baja | Revisión de suites Vitest HU-40 y `docs/manuals/H40-aceptacion-mision-cuadrilla.md` conforme a `GEMINI.md § 7`. | `IncidenteDetalleDrawer.test.tsx`, `useIncidentesKanban.test.ts`, `useEncargadoKanbanSocket.test.ts`, `MisionDetalleModal.test.tsx` | Pruebas unitarias cubriendo ráfagas duales WS, prioridad/hito y `patrulla.estado`, más manual institucional sin emojis. | Nuevos tests agregados y aprobando en las 4 suites (`153/153` en conjunto focalizado) y manual `H40` válido con `0` emojis; capturas opcionales en `docs/manuals/assets/` quedan como mejora no bloqueante. | CORREGIDO | 02/12/2026 19:30 | 05/12/2026 20:22 | test(mando): agregar pruebas de regresion para rafagas WebSocket, ICS patrulla y cuadrillas |
| **TC-H40-WEB-01** | Verificación de contrato OpenAPI en `src/types/api-generated.d.ts` para `POST /api/misiones/{id}/aceptar` y `AceptarMisionResponse` | Contrato / Tipos | Tipos | Crítica | Inspección de `src/types/api-generated.d.ts` frente al esquema HU-40. | `paths['/api/misiones/{id}/aceptar']['post']`, `AceptarMisionResponse` | Contrato declara permiso `misiones:terreno:ejecutar`, `cuadrillaId`, `cuadrilla.estado: EN_MISION`, `incidente.estado: EN_ATENCION` y `MisionHitoRegistrado`. | Verificado tras regeneración en `src/types/api-generated.d.ts`: esquemas `AceptarMisionResponse`, `cuadrillaId`, `cuadrilla` y `ReporteTerrenoDetalle.tipoReporte` presentes. | APROBADO | 02/12/2026 19:30 | 05/12/2026 20:22 | fix(mando,types): regenerar tipos OpenAPI y resolver observaciones QA H40 |
| **TC-H40-WEB-02** | Formateo institucional de nombres de cuadrilla mediante `formatearNombreCuadrilla()` | Lógica de Presentación | Utilidad | Media | Ejecución de `estadoUtils.test.ts` evaluando variantes con y sin prefijo `'Cuadrilla'`. | Entradas: `'Cuadrilla Vías y Canales 1'`, `'Vías y Canales 2'`, `'   '`, `null` | Evita duplicación `'Cuadrilla Cuadrilla ...'`, antepone prefijo si falta y retorna fallback institucional ante vacíos. | Prueba unitaria en `estadoUtils.test.ts` (`27/27 passing` en Re-Test) confirma todas las variantes exactamente. | APROBADO | 02/12/2026 19:30 | 05/12/2026 20:22 | feat(types): regenerar contrato OpenAPI y agregar formateador de cuadrilla para aceptacion de mision (H40) |
| **TC-H40-WEB-03** | Recepción en `useEncargadoKanbanSocket` de `mision:actualizada` (`ATENCION_CUADRILLA`) y `cuadrilla:actualizada` (`EN_MISION`) | Tiempo Real | Hook | Crítica | Hook montado con callbacks `onIncidenteActualizado`, `onMisionActualizada` y `onCuadrillaActualizada`. | Payload `mision:actualizada` (`EN_CURSO`, `ATENCION_CUADRILLA`, `hito: MISION_ACEPTADA`) + `cuadrilla:actualizada` (`EN_MISION`) | Emite `incidente:actualizado` sintético con `nuevoEstado: 'EN_ATENCION'`, normaliza el hito, omite prioridad inexistente y filtra `LLEGADA_A_SITIO`. | Validado en `useEncargadoKanbanSocket.test.ts` (`24/24 passing`) confirmando síntesis, omisión de `'MEDIA'` y bloqueo de `LLEGADA_A_SITIO`. | APROBADO | 02/12/2026 19:30 | 05/12/2026 20:22 | test(mando): agregar pruebas de regresion para rafagas WebSocket, ICS patrulla y cuadrillas |
| **TC-H40-WEB-04** | Transición de incidente a columna `EN_ATENCION` ante ráfaga `mision:actualizada` + `incidente:actualizado` con integridad de contadores y `verificado` | Lógica de Estados / Concurrencia | Hook | Crítica | Tablero Kanban con incidente en `VERIFICANDO` o `REPORTADO` (`verificado: false`, `prioridad: 'CRITICA'`) recibiendo ráfaga dual. | Emisión back-to-back: evento sintético + `incidente:actualizado` (`EN_ATENCION`) sin `verificado` | Mueve tarjeta a `EN_ATENCION`, fija `tieneMisionEnCurso: true`, `tieneMisionDespachada: false`, contadores exactos (`-1`/`+1`) y preserva `verificado` y `prioridad`. | Validado en `useIncidentesKanban.test.ts` (`27/27 passing`): `REPORTADO` baja de `1` a `0`, `EN_ATENCION` sube de `0` a `1`, conserva `verificado: false` y `prioridad: 'CRITICA'`. | APROBADO | 02/12/2026 19:30 | 05/12/2026 20:22 | test(mando): agregar pruebas de regresion para rafagas WebSocket, ICS patrulla y cuadrillas |
| **TC-H40-WEB-05** | Despliegue de Toast operativo `"Asignación Aceptada por Cuadrilla"`, deduplicación de `incidente:actualizado` y navegación al drawer | UI / Tiempo Real | Componente | Crítica | `KanbanBoard` montado con `ToastProvider` e incidente en columna `VERIFICANDO`. | `mision:actualizada` (`EN_CURSO`, `ATENCION_CUADRILLA`, `MIS-2026-0005`) seguido de `incidente:actualizado` (`EN_ATENCION`) | Renderiza único Toast con ícono `cuadrilla`, badges `INC-2026-0001` y `Alta`, detalles de Cuadrilla/Misión/Estado, refresca KPIs y abre drawer con `"Ver incidente"`. | Validado en `KanbanBoard.h40.test.tsx` (`2/2 passing`) confirmando tarjeta en `EN_ATENCION`, Toast único y apertura de drawer. | APROBADO | 02/12/2026 19:30 | 05/12/2026 20:22 | feat(mando): recepcion en tiempo real, toast operativo y transicion a EN_ATENCION al aceptar cuadrilla (H40) |
| **TC-H40-WEB-06** | Integración de ciclo completo de cuadrilla: aceptación HU-40 (`EN_ATENCION`) y posterior cierre técnico HU-68 (`Faenas finalizadas`) | Integración / Flujo ICS | Componente | Alta | `KanbanBoard` con incidente en `VERIFICANDO` ejecutando aceptación y cierre sucesivo de cuadrilla. | Secuencia WS: `mision:actualizada` `EN_CURSO` + `cuadrilla:actualizada` `EN_MISION` -> `mision:actualizada` `COMPLETADA` + `cuadrilla:actualizada` `DISPONIBLE` | Transiciona a `EN_ATENCION` en HU-40 y al cerrar en HU-68 mantiene `EN_ATENCION` mostrando badge `Faenas finalizadas` y Toast de cierre. | Validado en `KanbanBoard.h40.test.tsx` confirmando continuidad completa entre HU-40 y HU-68. | APROBADO | 02/12/2026 19:30 | 05/12/2026 20:22 | test(mando): cubrir aceptacion de mision por cuadrilla, toasts, deduplicacion y ciclo con cierre H68 (H40) |
| **TC-H40-WEB-07** | Actualización en tiempo real de `IncidenteDetalleDrawer` ante aceptación (`EN_ATENCION`, `EN_CURSO`, `EN_MISION`) bajo emisión dual de eventos | Reactividad / UI | Componente | Crítica | `IncidenteDetalleDrawer` abierto mostrando incidente `VERIFICANDO` con misión `ATENCION_CUADRILLA` en `DESPACHADA`. | Emisión dual WS `mision:actualizada` (`EN_CURSO`) + `incidente:actualizado` (`EN_ATENCION`) | Actualiza estado a `En atención`, misión a `En curso`, cuadrilla a `En misión` y refresca silenciosamente sin spinner bloqueante. | Verificado en `IncidenteDetalleDrawer.test.tsx` (`39/39 passing`): transiciona optimísticamente sin renderizar `"Cargando información detallada del incidente"` durante el refresco en segundo plano. | APROBADO | 02/12/2026 19:30 | 05/12/2026 20:22 | test(mando): agregar pruebas de regresion para rafagas WebSocket, ICS patrulla y cuadrillas |
| **TC-H40-WEB-08** | Actualización en vivo de `MisionDetalleModal` (`EN_CURSO`, `fechaInicio`, `cuadrilla EN_MISION` e hito) preservando invariante ICS de patrullas | Tiempo Real / ICS | Componente | Alta | `MisionDetalleModal` abierto sobre misión `DESPACHADA` (`ATENCION_CUADRILLA` o `VERIFICACION`). | `mision:actualizada` (`EN_CURSO`, `fechaInicio`, `hito MISION_ACEPTADA` y variante `VERIFICACION` con `LLEGADA_A_SITIO`) | Actualiza chip a `En curso`, cuadrilla a `En misión`, incidente a `En atención`, inserta hito con fecha `YYYY-MM-DD` y preserva `EN_VERIFICACION` en patrullas. | Validado en `MisionDetalleModal.test.tsx` (`33/33 passing`): confirma hito `Asignación Aceptada por Cuadrilla` en `2026-11-22` / `14:00:00` y preservación de `En verificación` para patrullas. | APROBADO | 02/12/2026 19:30 | 05/12/2026 20:22 | test(mando): agregar pruebas de regresion para rafagas WebSocket, ICS patrulla y cuadrillas |
| **TC-H40-WEB-09** | Actualización reactiva de listado en `MisionesModal` / `useMisiones.ts` ante cambio de misión a `EN_CURSO` | Reactividad / UI | Hook / Tabla | Media | `MisionesModal` abierto con misión `ATENCION_CUADRILLA` en estado `DESPACHADA`. | Payload WS `mision:actualizada` con `estado: 'EN_CURSO'` | Actualiza la fila correspondiente a `En Curso` y recarga cuando hay filtro de estado activo. | Inspección de `useMisiones.ts` y ejecución global (`npm test` `175/175` archivos) confirman funcionamiento correcto. | APROBADO | 02/12/2026 19:30 | 05/12/2026 20:22 | feat(mando): recepcion en tiempo real, toast operativo y transicion a EN_ATENCION al aceptar cuadrilla (H40) |
| **TC-H40-WEB-10** | Actualización de cuadrilla a `EN_MISION` y `misionActiva.estado = 'EN_CURSO'` en `useCuadrillas` y `KanbanBoard` | Tiempo Real / Disponibilidad | Hook / Componente | Media | Listado de cuadrillas o `KanbanBoard` con cuadrilla y `misionActiva` en `DESPACHADA`. | Payload WS `cuadrilla:actualizada` con `{ id, nombre, estado: 'EN_MISION' }` | Actualiza estado a `EN_MISION` y sincroniza `misionActiva.estado = 'EN_CURSO'` evitando recargas duplicadas en `< 300 ms`. | Verificado en `useCuadrillas.ts` (`misionActiva.estado = 'EN_CURSO'`), test `BUG-H40-WEB-05` (`1/1 passing`) y throttle de `300 ms` en `KanbanBoard.tsx`. | APROBADO | 02/12/2026 19:30 | 05/12/2026 20:22 | fix(mando,types): regenerar tipos OpenAPI y resolver observaciones QA H40 |
| **TC-H40-WEB-11** | Refresco automático de indicadores del Centro de Mando (`useIncidentesKpis`) al aceptar una asignación | Reactividad / KPIs | Hook | Alta | Hook `useIncidentesKpis` montado y conectado a salas `sala:encargados` / `encargado`. | Emisión WS `mision:actualizada` e `incidente:actualizado` | Dispara `refrescarKpis(false)` actualizando contadores de `En Verificación` y `En Atención`. | Verificado en `useIncidentesKpis.ts` y suite global (`useIncidentesKpis.test.ts` passing en `npm test`). | APROBADO | 02/12/2026 19:30 | 05/12/2026 20:22 | feat(mando): recepcion en tiempo real, toast operativo y transicion a EN_ATENCION al aceptar cuadrilla (H40) |
| **TC-H40-WEB-12** | Conformidad con guía visual municipal (esquinas rectas `0px`, `<Chip />`, iconos `lucide-react` y cero emojis) | Guía de Estilo / UI | Estático | Media | Inspección y análisis Unicode de componentes, hooks y manual modificados en HU-40. | `KanbanBoard.tsx`, `IncidenteDetalleDrawer.tsx`, `MisionDetalleModal.tsx`, `useCuadrillas.ts`, `H40-aceptacion-mision-cuadrilla.md` | 0 emojis detectados; uso consistente de `HardHat` de `lucide-react`, bordes `0px` y tokens institucionales. | Verificado mediante análisis Unicode (`/\p{Extended_Pictographic}/gu`): 0 emojis en los 8 archivos intervenidos (`TOTAL: 0`). | APROBADO | 02/12/2026 19:30 | 05/12/2026 20:22 | feat(mando): recepcion en tiempo real, toast operativo y transicion a EN_ATENCION al aceptar cuadrilla (H40) |
| **TC-H40-WEB-13** | Validación en vivo de contrato HTTP, esquemas y control RBAC `misiones:terreno:ejecutar` frente a `sgrai-api` | Contrato / Seguridad | API / Integración | Crítica | Servicio `sgrai-api` activo en `http://localhost:3001`. | `GET /openapi.json`, `GET /api/incidentes`, `GET /api/misiones`, `GET /api/cuadrillas`, `POST /api/misiones/{id}/aceptar` sin token y con JWT `ENCARGADO` | Consultas autenticadas retornan `200 OK`; `POST .../aceptar` retorna `401` sin token y `403` con rol `ENCARGADO`; esquema `AceptarMisionResponseSchema` alineado en rama backend HU-40. | Verificado vía cURL (`200 OK` en `/openapi.json`, `/api/incidentes`, `/api/misiones`, `/api/cuadrillas`; `401` sin JWT; `403` como `ENCARGADO`) y cruce contra esquema `AceptarMisionResponseSchema` de backend. | APROBADO | 02/12/2026 19:30 | 05/12/2026 20:22 | fix(mando,types): regenerar tipos OpenAPI y resolver observaciones QA H40 |
| **TC-H40-WEB-14** | Convergencia limpia con `origin/develop`, compilación limpia (`tsc`, `lint`, `next build`) y entrega de manual H40 | Integración / Build / Docs | Sistema | Crítica | Ejecución de `git merge-tree`, `npx tsc --noEmit`, `npm run lint`, `npx next build --webpack` y revisión de `docs/manuals/H40-aceptacion-mision-cuadrilla.md`. | Rama `feature/h40-cuadrilla-aceptar-asignacion` frente a `origin/develop` | Fusión sin conflictos, TypeScript y ESLint con 0 errores, build exitoso y manual institucional sin emojis. | `git merge-tree` = 0 conflictos, `npm run lint` = 0 errores, `npx next build --webpack` = 51/51 rutas (`6.7s`), `npx tsc --noEmit` = 0 errores y manual H40 completo (`84` líneas, `0` emojis). | APROBADO | 02/12/2026 19:30 | 05/12/2026 20:22 | chore(git): integrar origin/develop y resolver conflictos |
| **TC-H40-WEB-15** | Integridad de cobertura histórica (H80 casos 1–5 y HU-68) y mock de `@/lib/socket/roomManager` en `useCuadrillas.test.ts` | Regresión / Cobertura | Suite | Alta | Ejecución de `useCuadrillas.test.ts` y conteo comparativo de `it(...)` respecto a `origin/develop`. | `git show origin/develop:src/hooks/__tests__/useCuadrillas.test.ts` vs. `HEAD:src/hooks/__tests__/useCuadrillas.test.ts` | Mantener los 6 tests previos de `H80` y `HU-68` ejecutándose junto a la nueva prueba `BUG-H40-WEB-05` (`>= 7` tests) y mockear `suscribirSalasSocket` desde `@/lib/socket/roomManager`. | Fallido por `BUG-H40-WEB-07`: `origin/develop` contabilizaba 6 tests (`H80` + `HU-68`) y `HEAD` quedó con solo 1 test (`6 -> 1`), además de mockear `suscribirSalasSocket` en `@/lib/socket/client`. | FALLIDO | 05/12/2026 20:22 | (Pendiente) | Pendiente (Rechazado en Code Review) |

---

## 4. Bloque TSV

````tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H40-WEB-07	Preservación de pruebas unitarias históricas de H80 y HU-68 y mock correcto de roomManager en useCuadrillas.test.ts	Regresión / Calidad	Suite	Alta	Revisión de src/hooks/__tests__/useCuadrillas.test.ts frente a origin/develop.	git diff origin/develop -- src/hooks/__tests__/useCuadrillas.test.ts y npx vitest run src/hooks/__tests__/useCuadrillas.test.ts	Conservar las 6 pruebas existentes (H80 casos 1 a 5 y HU-68) más el caso BUG-H40-WEB-05, mockeando suscribirSalasSocket desde @/lib/socket/roomManager.	Commit de pruebas reemplazó el archivo (230 a 81 líneas), borrando los 6 tests previos de H80/HU-68 y dejando 1 solo test que mockea suscribirSalasSocket en @/lib/socket/client en vez de roomManager.	ABIERTO	05/12/2026 20:22	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H40-WEB-01	Convergencia de rama feature/h40-cuadrilla-aceptar-asignacion con develop, preservación de normalizarReporteTerrenoSocket y paridad OpenAPI	Integración Git / Contrato	Repositorio / Tipos	Crítica	Rama feature/h40-cuadrilla-aceptar-asignacion evaluada frente a origin/develop y especificación OpenAPI HU-40.	git merge-tree --write-tree origin/develop HEAD, inspección de normalizarReporteTerrenoSocket y api-generated.d.ts	Fusión limpia sin conflictos, preservación de correcciones BUG-H68-WEB-01 / H60 / H70 / H76 y contrato OpenAPI sincronizado.	git merge-base origin/develop HEAD coincide con origin/develop y git merge-tree retorna 0 conflictos; guarda tieneMateriales preservada en useEncargadoKanbanSocket.ts y tipoReporte presente en api-generated.d.ts.	CORREGIDO	02/12/2026 19:30	05/12/2026 20:22	fix(mando,types): regenerar tipos OpenAPI y resolver observaciones QA H40
BUG-H40-WEB-02	Eliminación de doble listener incidente:actualizado, refresco silencioso coalescente con solicitudDetalleSeqRef y limpieza en IncidenteDetalleDrawer.tsx	Reactividad / Concurrencia / RBAC	Componente	Crítica	Drawer abierto sobre incidente con misión ATENCION_CUADRILLA en DESPACHADA recibiendo mision:actualizada e incidente:actualizado.	Emisión dual WS mision:actualizada (EN_CURSO) + incidente:actualizado (EN_ATENCION)	Un único listener incidente:actualizado, UI optimista sin spinner cargando, control solicitudDetalleSeqRef y suscripción con suscribirSalasSocket.	Verificado único listener handleActualizadoSocket, cargarDetalle(true) silencioso con solicitudDetalleSeqRef, suscribirSalasSocket y test HU-40 / BUG-H40-WEB-02 aprobado (39/39 en suite).	CORREGIDO	02/12/2026 19:30	05/12/2026 20:22	fix(mando,types): regenerar tipos OpenAPI y resolver observaciones QA H40
BUG-H40-WEB-03	Integridad de paginacionColumna, bandera verificado, prioridad e invariante de hito ante ráfaga dual en useIncidentesKanban y useEncargadoKanbanSocket	Lógica de Estados / Concurrencia	Hook	Alta	Incidente en REPORTADO (verificado: false, prioridad: 'CRITICA') o VERIFICANDO recibe mision:actualizada + incidente:actualizado.	mision:actualizada (EN_CURSO, ATENCION_CUADRILLA) + incidente:actualizado (EN_ATENCION) sin verificado ni prioridad	Decrementa origen en 1, incrementa EN_ATENCION en 1, conserva verificado: false y prioridad: 'CRITICA', y filtra aceptación por codigoHito.	columnasRef.current sincronizado en ráfaga (-1/+1), nuevoVerificado respeta false, sin fallback 'MEDIA' y filtro MISION_ACEPTADA activo; suites useIncidentesKanban.test.ts (27/27) y useEncargadoKanbanSocket.test.ts (24/24) aprueban.	CORREGIDO	02/12/2026 19:30	05/12/2026 20:22	fix(mando,types): regenerar tipos OpenAPI y resolver observaciones QA H40
BUG-H40-WEB-04	Preservación de estado ICS de Patrulla (EN_VERIFICACION) y consistencia de bitácora y socket en MisionDetalleModal.tsx	Reglas ICS / UI	Componente	Alta	MisionDetalleModal abierto sobre misión VERIFICACION o ATENCION_CUADRILLA en DESPACHADA al recibir mision:actualizada EN_CURSO.	mision:actualizada (estado: 'EN_CURSO', tipoMision: 'VERIFICACION') o hito LLEGADA_A_SITIO	Mantiene patrulla.estado = 'EN_VERIFICACION', formatea bitácora en YYYY-MM-DD, restringe glosa de aceptación y limpia con activo = false y suscribirSalasSocket.	Validado en MisionDetalleModal.tsx y en pruebas de MisionDetalleModal.test.tsx (33/33): patrulla permanece en En verificación, bitácora usa YYYY-MM-DD, limpieza activo = false y listener mision:rechazada presentes.	CORREGIDO	02/12/2026 19:30	05/12/2026 20:22	fix(mando,types): regenerar tipos OpenAPI y resolver observaciones QA H40
BUG-H40-WEB-05	Actualización de misionActiva.estado y control de frecuencia de recargas ante cuadrilla:actualizada (EN_MISION) en useCuadrillas y KanbanBoard	Tiempo Real / Rendimiento	Hook / Componente	Media	Cuadrilla en DISPONIBLE con misionActiva.estado = 'DESPACHADA' recibe cuadrilla:actualizada (EN_MISION).	Payload WS: { id: 'cuad-1', nombre: 'Cuadrilla Norte', estado: 'EN_MISION' }	cuadrilla.estado pasa a EN_MISION, misionActiva.estado actualiza a EN_CURSO y KanbanBoard aplica throttle de 300 ms en cargarCuadrillas().	useCuadrillas.ts (líneas 90–92) y KanbanBoard.tsx (líneas 800–802) sincronizan misionActiva.estado = 'EN_CURSO' y ultimaCargaCuadrillasRef aplica throttle de 300 ms; test BUG-H40-WEB-05 en useCuadrillas.test.ts pasa (1/1).	CORREGIDO	02/12/2026 19:30	05/12/2026 20:22	fix(mando,types): regenerar tipos OpenAPI y resolver observaciones QA H40
BUG-H40-WEB-06	Cobertura de regresión para emisión dual WS e invariante ICS de patrulla, y validación documental de manual H40	Calidad / Documentación	Suite / Docs	Baja	Revisión de suites Vitest HU-40 y docs/manuals/H40-aceptacion-mision-cuadrilla.md conforme a GEMINI.md § 7.	IncidenteDetalleDrawer.test.tsx, useIncidentesKanban.test.ts, useEncargadoKanbanSocket.test.ts, MisionDetalleModal.test.tsx	Pruebas unitarias cubriendo ráfagas duales WS, prioridad/hito y patrulla.estado, más manual institucional sin emojis.	Nuevos tests agregados y aprobando en las 4 suites (153/153 en conjunto focalizado) y manual H40 válido con 0 emojis; capturas opcionales en docs/manuals/assets/ quedan como mejora no bloqueante.	CORREGIDO	02/12/2026 19:30	05/12/2026 20:22	test(mando): agregar pruebas de regresion para rafagas WebSocket, ICS patrulla y cuadrillas
TC-H40-WEB-01	Verificación de contrato OpenAPI en src/types/api-generated.d.ts para POST /api/misiones/{id}/aceptar y AceptarMisionResponse	Contrato / Tipos	Tipos	Crítica	Inspección de src/types/api-generated.d.ts frente al esquema HU-40.	paths['/api/misiones/{id}/aceptar']['post'], AceptarMisionResponse	Contrato declara permiso misiones:terreno:ejecutar, cuadrillaId, cuadrilla.estado: EN_MISION, incidente.estado: EN_ATENCION y MisionHitoRegistrado.	Verificado tras regeneración en src/types/api-generated.d.ts: esquemas AceptarMisionResponse, cuadrillaId, cuadrilla y ReporteTerrenoDetalle.tipoReporte presentes.	APROBADO	02/12/2026 19:30	05/12/2026 20:22	fix(mando,types): regenerar tipos OpenAPI y resolver observaciones QA H40
TC-H40-WEB-02	Formateo institucional de nombres de cuadrilla mediante formatearNombreCuadrilla()	Lógica de Presentación	Utilidad	Media	Ejecución de estadoUtils.test.ts evaluando variantes con y sin prefijo 'Cuadrilla'.	Entradas: 'Cuadrilla Vías y Canales 1', 'Vías y Canales 2', '   ', null	Evita duplicación 'Cuadrilla Cuadrilla ...', antepone prefijo si falta y retorna fallback institucional ante vacíos.	Prueba unitaria en estadoUtils.test.ts (27/27 passing en Re-Test) confirma todas las variantes exactamente.	APROBADO	02/12/2026 19:30	05/12/2026 20:22	feat(types): regenerar contrato OpenAPI y agregar formateador de cuadrilla para aceptacion de mision (H40)
TC-H40-WEB-03	Recepción en useEncargadoKanbanSocket de mision:actualizada (ATENCION_CUADRILLA) y cuadrilla:actualizada (EN_MISION)	Tiempo Real	Hook	Crítica	Hook montado con callbacks onIncidenteActualizado, onMisionActualizada y onCuadrillaActualizada.	Payload mision:actualizada (EN_CURSO, ATENCION_CUADRILLA, hito: MISION_ACEPTADA) + cuadrilla:actualizada (EN_MISION)	Emite incidente:actualizado sintético con nuevoEstado: 'EN_ATENCION', normaliza el hito, omite prioridad inexistente y filtra LLEGADA_A_SITIO.	Validado en useEncargadoKanbanSocket.test.ts (24/24 passing) confirmando síntesis, omisión de 'MEDIA' y bloqueo de LLEGADA_A_SITIO.	APROBADO	02/12/2026 19:30	05/12/2026 20:22	test(mando): agregar pruebas de regresion para rafagas WebSocket, ICS patrulla y cuadrillas
TC-H40-WEB-04	Transición de incidente a columna EN_ATENCION ante ráfaga mision:actualizada + incidente:actualizado con integridad de contadores y verificado	Lógica de Estados / Concurrencia	Hook	Crítica	Tablero Kanban con incidente en VERIFICANDO o REPORTADO (verificado: false, prioridad: 'CRITICA') recibiendo ráfaga dual.	Emisión back-to-back: evento sintético + incidente:actualizado (EN_ATENCION) sin verificado	Mueve tarjeta a EN_ATENCION, fija tieneMisionEnCurso: true, tieneMisionDespachada: false, contadores exactos (-1/+1) y preserva verificado y prioridad.	Validado en useIncidentesKanban.test.ts (27/27 passing): REPORTADO baja de 1 a 0, EN_ATENCION sube de 0 a 1, conserva verificado: false y prioridad: 'CRITICA'.	APROBADO	02/12/2026 19:30	05/12/2026 20:22	test(mando): agregar pruebas de regresion para rafagas WebSocket, ICS patrulla y cuadrillas
TC-H40-WEB-05	Despliegue de Toast operativo "Asignación Aceptada por Cuadrilla", deduplicación de incidente:actualizado y navegación al drawer	UI / Tiempo Real	Componente	Crítica	KanbanBoard montado con ToastProvider e incidente en columna VERIFICANDO.	mision:actualizada (EN_CURSO, ATENCION_CUADRILLA, MIS-2026-0005) seguido de incidente:actualizado (EN_ATENCION)	Renderiza único Toast con ícono cuadrilla, badges INC-2026-0001 y Alta, detalles de Cuadrilla/Misión/Estado, refresca KPIs y abre drawer con "Ver incidente".	Validado en KanbanBoard.h40.test.tsx (2/2 passing) confirmando tarjeta en EN_ATENCION, Toast único y apertura de drawer.	APROBADO	02/12/2026 19:30	05/12/2026 20:22	feat(mando): recepcion en tiempo real, toast operativo y transicion a EN_ATENCION al aceptar cuadrilla (H40)
TC-H40-WEB-06	Integración de ciclo completo de cuadrilla: aceptación HU-40 (EN_ATENCION) y posterior cierre técnico HU-68 (Faenas finalizadas)	Integración / Flujo ICS	Componente	Alta	KanbanBoard con incidente en VERIFICANDO ejecutando aceptación y cierre sucesivo de cuadrilla.	Secuencia WS: mision:actualizada EN_CURSO + cuadrilla:actualizada EN_MISION -> mision:actualizada COMPLETADA + cuadrilla:actualizada DISPONIBLE	Transiciona a EN_ATENCION en HU-40 y al cerrar en HU-68 mantiene EN_ATENCION mostrando badge Faenas finalizadas y Toast de cierre.	Validado en KanbanBoard.h40.test.tsx confirmando continuidad completa entre HU-40 y HU-68.	APROBADO	02/12/2026 19:30	05/12/2026 20:22	test(mando): cubrir aceptacion de mision por cuadrilla, toasts, deduplicacion y ciclo con cierre H68 (H40)
TC-H40-WEB-07	Actualización en tiempo real de IncidenteDetalleDrawer ante aceptación (EN_ATENCION, EN_CURSO, EN_MISION) bajo emisión dual de eventos	Reactividad / UI	Componente	Crítica	IncidenteDetalleDrawer abierto mostrando incidente VERIFICANDO con misión ATENCION_CUADRILLA en DESPACHADA.	Emisión dual WS mision:actualizada (EN_CURSO) + incidente:actualizado (EN_ATENCION)	Actualiza estado a En atención, misión a En curso, cuadrilla a En misión y refresca silenciosamente sin spinner bloqueante.	Verificado en IncidenteDetalleDrawer.test.tsx (39/39 passing): transiciona optimísticamente sin renderizar "Cargando información detallada del incidente" durante el refresco en segundo plano.	APROBADO	02/12/2026 19:30	05/12/2026 20:22	test(mando): agregar pruebas de regresion para rafagas WebSocket, ICS patrulla y cuadrillas
TC-H40-WEB-08	Actualización en vivo de MisionDetalleModal (EN_CURSO, fechaInicio, cuadrilla EN_MISION e hito) preservando invariante ICS de patrullas	Tiempo Real / ICS	Componente	Alta	MisionDetalleModal abierto sobre misión DESPACHADA (ATENCION_CUADRILLA o VERIFICACION).	mision:actualizada (EN_CURSO, fechaInicio, hito MISION_ACEPTADA y variante VERIFICACION con LLEGADA_A_SITIO)	Actualiza chip a En curso, cuadrilla a En misión, incidente a En atención, inserta hito con fecha YYYY-MM-DD y preserva EN_VERIFICACION en patrullas.	Validado en MisionDetalleModal.test.tsx (33/33 passing): confirma hito Asignación Aceptada por Cuadrilla en 2026-11-22 / 14:00:00 y preservación de En verificación para patrullas.	APROBADO	02/12/2026 19:30	05/12/2026 20:22	test(mando): agregar pruebas de regresion para rafagas WebSocket, ICS patrulla y cuadrillas
TC-H40-WEB-09	Actualización reactiva de listado en MisionesModal / useMisiones.ts ante cambio de misión a EN_CURSO	Reactividad / UI	Hook / Tabla	Media	MisionesModal abierto con misión ATENCION_CUADRILLA en estado DESPACHADA.	Payload WS mision:actualizada con estado: 'EN_CURSO'	Actualiza la fila correspondiente a En Curso y recarga cuando hay filtro de estado activo.	Inspección de useMisiones.ts y ejecución global (npm test 175/175 archivos) confirman funcionamiento correcto.	APROBADO	02/12/2026 19:30	05/12/2026 20:22	feat(mando): recepcion en tiempo real, toast operativo y transicion a EN_ATENCION al aceptar cuadrilla (H40)
TC-H40-WEB-10	Actualización de cuadrilla a EN_MISION y misionActiva.estado = 'EN_CURSO' en useCuadrillas y KanbanBoard	Tiempo Real / Disponibilidad	Hook / Componente	Media	Listado de cuadrillas o KanbanBoard con cuadrilla y misionActiva en DESPACHADA.	Payload WS cuadrilla:actualizada con { id, nombre, estado: 'EN_MISION' }	Actualiza estado a EN_MISION y sincroniza misionActiva.estado = 'EN_CURSO' evitando recargas duplicadas en < 300 ms.	Verificado en useCuadrillas.ts (misionActiva.estado = 'EN_CURSO'), test BUG-H40-WEB-05 (1/1 passing) y throttle de 300 ms en KanbanBoard.tsx.	APROBADO	02/12/2026 19:30	05/12/2026 20:22	fix(mando,types): regenerar tipos OpenAPI y resolver observaciones QA H40
TC-H40-WEB-11	Refresco automático de indicadores del Centro de Mando (useIncidentesKpis) al aceptar una asignación	Reactividad / KPIs	Hook	Alta	Hook useIncidentesKpis montado y conectado a salas sala:encargados / encargado.	Emisión WS mision:actualizada e incidente:actualizado	Dispara refrescarKpis(false) actualizando contadores de En Verificación y En Atención.	Verificado en useIncidentesKpis.ts y suite global (useIncidentesKpis.test.ts passing en npm test).	APROBADO	02/12/2026 19:30	05/12/2026 20:22	feat(mando): recepcion en tiempo real, toast operativo y transicion a EN_ATENCION al aceptar cuadrilla (H40)
TC-H40-WEB-12	Conformidad con guía visual municipal (esquinas rectas 0px, <Chip />, iconos lucide-react y cero emojis)	Guía de Estilo / UI	Estático	Media	Inspección y análisis Unicode de componentes, hooks y manual modificados en HU-40.	KanbanBoard.tsx, IncidenteDetalleDrawer.tsx, MisionDetalleModal.tsx, useCuadrillas.ts, H40-aceptacion-mision-cuadrilla.md	0 emojis detectados; uso consistente de HardHat de lucide-react, bordes 0px y tokens institucionales.	Verificado mediante análisis Unicode (/\p{Extended_Pictographic}/gu): 0 emojis en los 8 archivos intervenidos (TOTAL: 0).	APROBADO	02/12/2026 19:30	05/12/2026 20:22	feat(mando): recepcion en tiempo real, toast operativo y transicion a EN_ATENCION al aceptar cuadrilla (H40)
TC-H40-WEB-13	Validación en vivo de contrato HTTP, esquemas y control RBAC misiones:terreno:ejecutar frente a sgrai-api	Contrato / Seguridad	API / Integración	Crítica	Servicio sgrai-api activo en http://localhost:3001.	GET /openapi.json, GET /api/incidentes, GET /api/misiones, GET /api/cuadrillas, POST /api/misiones/{id}/aceptar sin token y con JWT ENCARGADO	Consultas autenticadas retornan 200 OK; POST .../aceptar retorna 401 sin token y 403 con rol ENCARGADO; esquema AceptarMisionResponseSchema alineado en rama backend HU-40.	Verificado vía cURL (200 OK en /openapi.json, /api/incidentes, /api/misiones, /api/cuadrillas; 401 sin JWT; 403 como ENCARGADO) y cruce contra esquema AceptarMisionResponseSchema de backend.	APROBADO	02/12/2026 19:30	05/12/2026 20:22	fix(mando,types): regenerar tipos OpenAPI y resolver observaciones QA H40
TC-H40-WEB-14	Convergencia limpia con origin/develop, compilación limpia (tsc, lint, next build) y entrega de manual H40	Integración / Build / Docs	Sistema	Crítica	Ejecución de git merge-tree, npx tsc --noEmit, npm run lint, npx next build --webpack y revisión de docs/manuals/H40-aceptacion-mision-cuadrilla.md.	Rama feature/h40-cuadrilla-aceptar-asignacion frente a origin/develop	Fusión sin conflictos, TypeScript y ESLint con 0 errores, build exitoso y manual institucional sin emojis.	git merge-tree = 0 conflictos, npm run lint = 0 errores, npx next build --webpack = 51/51 rutas (6.7s), npx tsc --noEmit = 0 errores y manual H40 completo (84 líneas, 0 emojis).	APROBADO	02/12/2026 19:30	05/12/2026 20:22	chore(git): integrar origin/develop y resolver conflictos
TC-H40-WEB-15	Integridad de cobertura histórica (H80 casos 1–5 y HU-68) y mock de @/lib/socket/roomManager en useCuadrillas.test.ts	Regresión / Cobertura	Suite	Alta	Ejecución de useCuadrillas.test.ts y conteo comparativo de it(...) respecto a origin/develop.	git show origin/develop:src/hooks/__tests__/useCuadrillas.test.ts vs. HEAD:src/hooks/__tests__/useCuadrillas.test.ts	Mantener los 6 tests previos de H80 y HU-68 ejecutándose junto a la nueva prueba BUG-H40-WEB-05 (>= 7 tests) y mockear suscribirSalasSocket desde @/lib/socket/roomManager.	Fallido por BUG-H40-WEB-07: origin/develop contabilizaba 6 tests (H80 + HU-68) y HEAD quedó con solo 1 test (6 -> 1), además de mockear suscribirSalasSocket en @/lib/socket/client.	FALLIDO	05/12/2026 20:22	(Pendiente)	Pendiente (Rechazado en Code Review)
````

---

## 5. Guía de Ejecución Paso a Paso y Evidencias Técnicas Replicables

### 5.1. Ejecución de Pruebas Automatizadas con Vitest (Re-Test)

#### Comando 1: Suites focalizadas asociadas a HU-40
```bash
npx vitest run \
  src/components/mando/__tests__/KanbanBoard.h40.test.tsx \
  src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx \
  src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx \
  src/hooks/__tests__/useEncargadoKanbanSocket.test.ts \
  src/hooks/__tests__/useIncidentesKanban.test.ts \
  src/hooks/__tests__/useCuadrillas.test.ts \
  src/lib/utils/__tests__/estadoUtils.test.ts
```

**Salida real observada (`05/12/2026 20:19`):**
```text
 ✓ src/lib/utils/__tests__/estadoUtils.test.ts (27 tests) 39ms
 ✓ src/hooks/__tests__/useCuadrillas.test.ts (1 test) 80ms
 ✓ src/hooks/__tests__/useEncargadoKanbanSocket.test.ts (24 tests) 88ms
 ✓ src/components/mando/__tests__/KanbanBoard.h40.test.tsx (2 tests) 778ms
 ✓ src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx (33 tests) 1936ms
 ✓ src/hooks/__tests__/useIncidentesKanban.test.ts (27 tests) 1445ms
 ✓ src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx (39 tests) 2874ms

 Test Files  7 passed (7)
      Tests  153 passed (153)
   Duration  6.27s
```

#### Comando 2: Filtros específicos por casos HU-40 y regresiones `BUG-H40-WEB`
```bash
npm test -- -t "HU-40"
npm test -- -t "BUG-H40-WEB"
```

**Salidas reales observadas (`05/12/2026 20:19` – `20:20`):**
```text
# npm test -- -t "HU-40"
 Test Files  5 passed | 170 skipped (175)
      Tests  6 passed | 1341 skipped (1347)
   Duration  24.20s

# npm test -- -t "BUG-H40-WEB"
 Test Files  5 passed | 170 skipped (175)
      Tests  5 passed | 1342 skipped (1347)
   Duration  25.43s
```

#### Comando 3: Suite completa del repositorio e inspección comparativa de cobertura en `useCuadrillas.test.ts`
```bash
npm test
echo "develop: $(git show origin/develop:src/hooks/__tests__/useCuadrillas.test.ts | grep -c 'it(') | HEAD: $(grep -c 'it(' src/hooks/__tests__/useCuadrillas.test.ts)"
```

**Salidas reales observadas (`05/12/2026 20:21`):**
```text
 Test Files  175 passed (175)
      Tests  1347 passed (1347)
   Duration  39.31s

develop: 6 | HEAD: 1
```

---

### 5.2. Verificación de Convergencia Git, Tipado TypeScript, ESLint, Build de Producción y Emojis

#### Comando 4: Simulación de merge contra `origin/develop`, linter, build, TypeScript y escaneo de emojis
```bash
git merge-base origin/develop HEAD
git merge-tree --write-tree origin/develop HEAD
npm run lint
npx next build --webpack
npx tsc --noEmit
grep -rn "next/font/google" src || echo "OK: sin Google Fonts"
```

**Salidas reales observadas (`05/12/2026 20:17` – `20:21`):**
```text
git merge-base origin/develop HEAD             -> 3bca003096a0f9cb9458cc4e0e94fb0f5cb6b187
git merge-tree --write-tree origin/develop HEAD -> 9f1633685025ea9567833f79ce2802f466311e0f (0 conflictos, exit 0)
npm run lint                                   -> 0 errors, 5 warnings previos en develop (exit 0)
npx next build --webpack                       -> Compiled successfully in 6.7s | Finished TypeScript in 7.2s | 51/51 rutas (exit 0)
npx tsc --noEmit                               -> 0 errores (exit 0)
grep -rn "next/font/google" src                -> OK: sin Google Fonts
Escaneo Unicode /\p{Extended_Pictographic}/gu  -> TOTAL: 0 emojis en los 8 archivos intervenidos
```

---

### 5.3. Verificación de Contrato OpenAPI y Endpoints Vivos frente a `sgrai-api` (`cURL`)

#### Paso 1: Validación de autenticación JWT, control RBAC `401`/`403` y endpoints operativos consumidos por `sgrai-web`
```bash
# 1. Petición sin credenciales -> 401 Unauthorized
curl -sS -i -X POST "http://localhost:3001/api/misiones/00000000-0000-4000-8000-000000000001/aceptar" \
  -H "Content-Type: application/json" \
  -d '{"latitud":-39.81,"longitud":-73.24}'

# 2. Login institucional como Encargado
LOGIN_JSON=$(curl -sS -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"encargado@valdivia.cl","password":"Valdivia2026!"}')
TOKEN=$(node -e "const d=JSON.parse(process.argv[1]); console.log(d.token||d.data?.token||d.accessToken||'');" "$LOGIN_JSON")

# 3. Petición como Encargado sin permiso de terreno -> 403 Forbidden
curl -sS -w "\nHTTP_CODE:%{http_code}\n" -X POST \
  "http://localhost:3001/api/misiones/00000000-0000-4000-8000-000000000001/aceptar" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"latitud":-39.81,"longitud":-73.24}'

# 4. Consulta de listados operativos
curl -sS -w "\nHTTP_CODE:%{http_code}\n" -H "Authorization: Bearer $TOKEN" "http://localhost:3001/api/incidentes?limite=1"
curl -sS -w "\nHTTP_CODE:%{http_code}\n" -H "Authorization: Bearer $TOKEN" "http://localhost:3001/api/misiones?limite=2"
curl -sS -w "\nHTTP_CODE:%{http_code}\n" -H "Authorization: Bearer $TOKEN" "http://localhost:3001/api/cuadrillas?limite=2"
```

**Respuestas reales observadas (`05/12/2026 20:20`):**
```http
HTTP/1.1 200 OK (GET /openapi.json -> SGRAI API v0.13.0)

HTTP/1.1 401 Unauthorized
{"message":"Se requiere cabecera de autenticación Authorization: Bearer <token>."}

HTTP/1.1 403 Forbidden
{"message":"No cuenta con el permiso requerido: misiones:terreno:verificar"}
```
```json
// GET /api/incidentes?limite=1 (HTTP 200 OK)
{"message":"Listado de incidentes obtenido exitosamente","data":[{"id":"a2100000-0000-4000-8000-000000000003","codigo":"INC-H21-QA-003","estado":"VERIFICANDO","prioridad":"ALTA"}]}

// GET /api/misiones?limite=2 (HTTP 200 OK)
{"message":"Listado de misiones obtenido exitosamente","data":[{"id":"f3800000-0000-4000-8000-000000000001","codigo":"MIS-H38-0001","tipoMision":"VERIFICACION","estado":"EN_CURSO"}]}

// GET /api/cuadrillas?limite=2 (HTTP 200 OK)
{"message":"Listado de cuadrillas obtenido exitosamente","data":[{"id":"c1e10000-0000-4000-8000-000000000004","nombre":"Cuadrilla EST Cuenca y Ribera Calle Calle","estado":"DISPONIBLE"}]}
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (HU-40)

| Criterio de Aceptación (CA) | Repositorio Responsable | Casos de Prueba Asociados en `sgrai-web` | Estado Inicial | Estado Re-Test | Observación Técnica de QA |
| :--- | :--- | :--- | :---: | :---: | :--- |
| **CA-1:** La PWA (`sgrai-pwa`) muestra la pantalla de solicitud de misión con el detalle del incidente a atender. | `sgrai-pwa` *(fuera de alcance directo de `sgrai-web`)* | `TC-H40-WEB-07`, `TC-H40-WEB-08` | **N/A (En PWA)** | **N/A (En PWA)** | La contraparte de seguimiento en tiempo real en `IncidenteDetalleDrawer` y `MisionDetalleModal` en `sgrai-web` aprobó el Re-Test. |
| **CA-2:** La PWA provee un botón principal y accesible `'Aceptar Asignación'`. | `sgrai-pwa` *(fuera de alcance directo de `sgrai-web`)* | `TC-H40-WEB-05` | **N/A (En PWA)** | **N/A (En PWA)** | `sgrai-web` refleja el evento resultante mediante Toast operativo con acción directa `'Ver incidente'`. |
| **CA-3:** Al presionar `'Aceptar Asignación'`, la PWA invoca `POST /api/misiones/{id}/aceptar`. | `sgrai-pwa` + Contrato en `sgrai-web` | `TC-H40-WEB-01`, `TC-H40-WEB-13`, `BUG-H40-WEB-01` | **Observado** | **Cumple en `sgrai-web`** | Contrato regenerado en `src/types/api-generated.d.ts` con paridad respecto a `origin/develop` y al esquema `AceptarMisionResponseSchema` de HU-40 en `sgrai-api`. |
| **CA-4:** Transacción atómica API (`mision.estado = 'EN_CURSO'`, `fecha_inicio`, `cuadrilla.estado = 'EN_MISION'`, `incidente.estado = 'EN_ATENCION'` y hito `'Asignación Aceptada por Cuadrilla'`). | `sgrai-api` + Reflejo en `sgrai-web` | `TC-H40-WEB-04`, `TC-H40-WEB-07`, `TC-H40-WEB-08`, `TC-H40-WEB-09`, `TC-H40-WEB-10`, `TC-H40-WEB-15`, `BUG-H40-WEB-02..05`, `BUG-H40-WEB-07` | **Observado** | **Parcial (Regresión en Suite `useCuadrillas.test.ts`)** | Los defectos funcionales en drawer, tablero Kanban, modal de misión y actualización de `misionActiva` fueron corregidos; queda abierto `BUG-H40-WEB-07` por eliminación de las 6 pruebas previas de H80/HU-68 en `useCuadrillas.test.ts`. |
| **CA-5:** Emisión de notificaciones WebSocket `incidente:actualizado` y `mision:actualizada` al Centro de Mando. | `sgrai-api` + `sgrai-web` | `TC-H40-WEB-03`, `TC-H40-WEB-04`, `TC-H40-WEB-05`, `TC-H40-WEB-06`, `TC-H40-WEB-11`, `BUG-H40-WEB-01`, `BUG-H40-WEB-02`, `BUG-H40-WEB-03`, `BUG-H40-WEB-06` | **Observado** | **Cumple en `sgrai-web`** | Ráfagas duales manejadas sin doble conteo en `paginacionColumna`, sin degradar `prioridad`/`verificado`, con deduplicación de Toast y refresco silencioso en drawer. |
| **CA-6:** La PWA cambia a pantalla de misión activa habilitando llegada y reportes. | `sgrai-pwa` *(fuera de alcance directo de `sgrai-web`)* | `TC-H40-WEB-06`, `TC-H40-WEB-08` | **N/A (En PWA)** | **N/A (En PWA)** | En `sgrai-web` quedó validada la continuidad completa HU-40 -> HU-68 y el filtro que evita falsas alertas de aceptación ante hitos posteriores como `LLEGADA_A_SITIO`. |
| **CA-7:** El endpoint requiere el permiso RBAC `misiones:terreno:ejecutar`. | `sgrai-api` + Contrato/RBAC en `sgrai-web` | `TC-H40-WEB-01`, `TC-H40-WEB-13`, `BUG-H40-WEB-02` | **Observado** | **Cumple en `sgrai-web`** | Permiso tipado en `src/types/api-generated.d.ts`, respuestas `401`/`403` verificadas en vivo y convergencia exacta de guardas RBAC en `IncidenteDetalleDrawer.tsx` con `origin/develop`. |
