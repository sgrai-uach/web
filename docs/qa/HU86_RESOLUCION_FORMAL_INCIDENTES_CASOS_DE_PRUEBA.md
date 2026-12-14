# Informe y Matriz de Casos de Prueba (QA): HU-86 — Resolución Formal de Incidentes como Resueltos (Frontend / Web)

**Proyecto:** Sistema de Gestión de Recursos para Atención de Incidentes (SGRAI) — Dirección de Gestión de Riesgos de Desastres, Ilustre Municipalidad de Valdivia  
**Repositorio:** `sgrai-web`  
**Módulo:** Centro de Mando / Tablero Kanban (`/gestion/centro-incidentes`)  
**Historia de Usuario:** HU-86 — *Como Encargado Quiero declarar formalmente un incidente como resuelto en el tablero Kanban una vez atendida la emergencia Para cerrar el ciclo operativo del incidente, confirmar el retorno seguro de los equipos de terreno y archivar el caso en las estadísticas comunales.*  
**Desarrollador Asignado:** Jonagu1  
**Rama Git Evaluada:** `feature/H86-resolucion-formal-de-incidentes-resueltos`  
**Commits Evaluados (Conventional Commits):**
* `feat(mando): habilitar resolucion formal de incidentes en Kanban (HU-86)`
* `fix(mando): ocultar resolucion en incidentes sin misiones (HU-86)`

**Fecha de Auditoría Inicial QA:** `13/12/2026 20:45`  
**Fecha de Re-Test Final:** `(Pendiente)`  
**Estado de Certificación QA:** `RECHAZADO EN AUDITORÍA INICIAL — 6 DEFECTOS ABIERTOS (1 CRÍTICO, 1 ALTO, 3 MEDIOS, 1 BAJO)`

---

## 1. Resumen Ejecutivo de Auditoría Técnica

Durante la auditoría técnica inicial ejecutada el `13/12/2026 20:45` sobre la rama `feature/H86-resolucion-formal-de-incidentes-resueltos` de `sgrai-web`, se inspeccionaron las implementaciones de UI (`IncidenteCard.tsx`, `KanbanColumn.tsx`, `KanbanBoard.tsx`, `IncidenteDetalleDrawer.tsx`, `ModalResolverIncidente.tsx`), los hooks de estado, tiempo real y RBAC (`useIncidentesKanban.ts`, `useEncargadoKanbanSocket.ts`, `usePermisosMando.ts`), la capa de servicio (`incidentesService.ts`), el contrato OpenAPI (`src/types/api-generated.d.ts`), los manuales (`docs/manuals/`) y las pruebas automatizadas, contrastando también en vivo contra el servidor `sgrai-api` (`http://localhost:3001`).

La funcionalidad base de resolución formal (`ModalResolverIncidente`, botón **Resolver incidente** en tarjeta y drawer, petición `PATCH /api/incidentes/{id}`, manejo de `409 Conflict` y transición por WebSocket `incidente:actualizado` sin regresión sobre HU-68) funciona en los escenarios unitarios principales y mantiene paridad OpenAPI en el endpoint de HU-86. Sin embargo, se detectaron **6 defectos reales** que impiden aprobar el merge a `develop`:

1. **Bloqueante de integración (`BUG-H86-WEB-01`, Crítica):** La rama quedó anclada en `develop` del `02/12/2026` y presenta **7 archivos con conflictos reales de contenido** frente a `origin/develop` (`IncidenteCard.tsx`, `IncidenteDetalleDrawer.tsx`, `KanbanBoard.tsx`, `KanbanColumn.tsx`, `IncidenteCard.test.tsx`, `useIncidentesKanban.test.ts`, `incidentesService.ts`), además de mantener un `src/types/api-generated.d.ts` desfasado respecto al resto de módulos ya integrados en `develop`.
2. **Desincronización de misiones en tiempo real (`BUG-H86-WEB-02`, Alta):** Al recibir `incidente:actualizado` con `nuevoEstado: 'EN_ATENCION'` sin `reporteTerreno`, `useIncidentesKanban.ts` no marca `tieneMisionDespachada: true`, habilitando indebidamente el botón **Resolver incidente** en `IncidenteCard` apenas se despacha una cuadrilla; `useEncargadoKanbanSocket.ts` ignora `mision:actualizada` para estados `CANCELADA` y `EN_CURSO` de cuadrilla; e `IncidenteDetalleDrawer.tsx` no recarga el detalle al recibir `EN_ATENCION` sin reporte ni propaga `onIncidenteActualizado` tras un `409` en `handleResolucionConflicto`.
3. **Inconsistencia RBAC y política *Fail-Closed* (`BUG-H86-WEB-03`, Media):** `usePuedeResolverIncidente()` en `usePermisosMando.ts` e `IncidenteDetalleDrawer.tsx` omiten el respaldo para rol `ADMIN`/`ADMINISTRADOR` presente en `sgrai-api` y en otros permisos de mando, mientras `useTieneAlgunPermiso()` cae al usuario simulado por defecto (`Administrador General`) cuando `AuthContext` está no autenticado o durante la hidratación de `SimulatedSessionContext`.
4. **Estándar visual institucional y trazabilidad visual de `fechaCierre` (`BUG-H86-WEB-04`, Media):** `ModalResolverIncidente.tsx` e `IncidenteDetalleDrawer.tsx` renderizan estados de misión en `ALL CAPS` y variante `success` fija para `CANCELADA`, `ModalResolverIncidente.tsx` usa estilos inline en lugar de CSS Modules, `fechaCierre` no se muestra en el drawer para incidentes `RESUELTO`, y se duplica el toast al confirmar localmente y recibir el evento WebSocket.
5. **Brechas de cobertura de pruebas (`BUG-H86-WEB-05`, Media):** No existe suite unitaria dedicada para `ModalResolverIncidente.tsx` ni casos para `usePuedeResolverIncidente` en `usePermisosMando.test.tsx` ni flujo completo en `KanbanBoard`; `incidentesService.test.ts` mantiene casts `as unknown as never`; y `npm test` con paralelismo por defecto registró timeout de `5000ms` en pruebas de socket de `IncidenteDetalleDrawer.test.tsx` y `MisionDetalleModal.test.tsx` (aprobando `1260/1260` al ejecutar con `--maxWorkers=2`).
6. **Documentación de usuario (`BUG-H86-WEB-06`, Baja):** `docs/manuals/H86-resolucion-formal-de-incidentes-resueltos.md` carece de capturas de pantalla en `docs/manuals/assets/` y referencia el botón inexistente `"Actualizar Tablero"` (el botón real es `"Actualizar"`).

| Métrica de Calidad | Auditoría Inicial (`13/12/2026 20:45`) | Estado |
| :--- | :--- | :---: |
| **Total de Ítems en Matriz** | 22 (`6` Defectos + `16` Casos de Prueba) | Evaluado |
| **Ítems Aprobados (`APROBADO`)** | 13 / 22 (`59.1%`) | Parcial |
| **Ítems Fallidos / Abiertos** | 9 / 22 (`6` Bugs `ABIERTO` + `3` TCs `FALLIDO`) | Rechazado |
| **Defectos Abiertos (`ABIERTO`)** | 6 (`1` Crítico, `1` Alto, `3` Medios, `1` Bajo) | Bloqueante |
| **Suite Focalizada HU-86 (Vitest `--t`)** | `4` archivos ejecutados (`16/16` tests passing, `163` archivos / `1244` tests saltados) | Cumple |
| **Suite Relacionada Directa (6 archivos)** | `6 / 6` archivos (`103 / 103` tests passing en ejecución aislada) | Cumple |
| **Suite Global Vitest (`npm test` por defecto)** | `166 / 167` archivos (`1259 / 1260` passing; 1 timeout `5000ms` por contención) | Observación (`BUG-H86-WEB-05`) |
| **Suite Global Vitest (`--maxWorkers=2`)** | `167 / 167` archivos (`1260 / 1260` tests passing en `101.13s`) | Cumple |
| **ESLint (`npm run lint`)** | `0` errores | Cumple |
| **Chequeo de Tipos (`npx next typegen && npx tsc --noEmit`)** | `0` errores | Cumple |
| **Build de Producción (`npm run build`)** | Exitoso (`51 / 51` rutas generadas; `0` imports `next/font/google`) | Cumple |
| **Sincronización con `origin/develop`** | Desfasada: **7 conflictos de contenido** en `git merge-tree` | **Bloqueante (`BUG-H86-WEB-01`)** |
| **Validación Viva contra `sgrai-api` (`:3001`)** | `openapi.json` alineado para HU-86; cURL `401`, `403`, `400`, `404` y `409` verificados en vivo | Cumple en backend |

---

## 2. Registro Técnico de Defectos Detectados

| ID Defecto | Título y Descripción Técnica del Defecto | Severidad | Archivo(s) Afectado(s) | Fecha Hallazgo | Estado | Fecha Re-Test | Solución / Commit |
|---|---|:---:|---|:---:|:---:|:---:|---|
| `BUG-H86-WEB-01` | **Conflictos de fusión con `origin/develop` (`7` archivos) y contrato OpenAPI desfasado:** La rama `feature/H86-resolucion-formal-de-incidentes-resueltos` no integra cambios de `origin/develop` posteriores al `02/12/2026` (HU-23, HU-40, HU-42, HU-44, HU-47, HU-49, HU-62, HU-77). Al ejecutar `git merge-tree --write-tree HEAD origin/develop`, colisionan 7 archivos críticos de Centro de Mando y `src/types/api-generated.d.ts` queda desactualizado respecto al resto de endpoints ya integrados en `develop`. | Crítica | `src/components/mando/IncidenteCard.tsx`, `src/components/mando/IncidenteDetalleDrawer.tsx`, `src/components/mando/KanbanBoard.tsx`, `src/components/mando/KanbanColumn.tsx`, `src/components/mando/__tests__/IncidenteCard.test.tsx`, `src/hooks/__tests__/useIncidentesKanban.test.ts`, `src/services/incidentesService.ts`, `src/types/api-generated.d.ts` | 13/12/2026 20:45 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H86-WEB-02` | **Desincronización en tiempo real de estado de misiones (`EN_ATENCION`, `CANCELADA`, `EN_CURSO` cuadrilla y `409` en drawer):** (1) `useIncidentesKanban.ts` (líneas 685–705) no marca `tieneMisionDespachada: true` ni actualiza `totalMisiones` cuando llega `incidente:actualizado` con `nuevoEstado: 'EN_ATENCION'` sin `reporteTerreno`, haciendo que `IncidenteCard.tsx` (líneas 58–65) habilite erróneamente **Resolver incidente** apenas despachada una cuadrilla desde otra sesión; tampoco limpia `tieneMisionDespachada` al recibir `esCierreCuadrilla` y apaga `tieneMisionEnCurso` incondicionalmente (líneas 693 y 1051) aunque existan otras misiones activas. (2) `useEncargadoKanbanSocket.ts` (líneas 556–667) ignora `mision:actualizada` con estado `CANCELADA` o `EN_CURSO` de cuadrilla. (3) `IncidenteDetalleDrawer.tsx` (líneas 373–586, 704–708) no recarga `cargarDetalle(true)` ante `incidente:actualizado` hacia `EN_ATENCION` sin reporte ni escucha `mision:creada`/`mision:asignada`, y `handleResolucionConflicto` (líneas 328–330) omite notificar `onIncidenteActualizado?.()`. | Alta | `src/hooks/useIncidentesKanban.ts`, `src/hooks/useEncargadoKanbanSocket.ts`, `src/components/mando/IncidenteDetalleDrawer.tsx`, `src/components/mando/IncidenteCard.tsx` | 13/12/2026 20:45 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H86-WEB-03` | **Inconsistencia RBAC para `ADMIN` autenticado y fallback de sesión simulada en `usePermisosMando.ts` e `IncidenteDetalleDrawer.tsx`:** `usePuedeResolverIncidente()` invoca `useTieneAlgunPermiso(['incidentes:kanban'])` con `permitirAdmin = false` e `IncidenteDetalleDrawer.tsx` (líneas 119–122) solo verifica `auth.tienePermiso('incidentes:kanban')` sin considerar `ADMIN`/`ADMINISTRADOR` (a diferencia de `sgrai-api` y de `tienePermisoAsignar` en líneas 112–117). Adicionalmente, `useTieneAlgunPermiso()` (`usePermisosMando.ts` líneas 9–20) no valida `simulated.isMounted` ni `simulated.cargandoPermisos` y cae al perfil por defecto `Administrador General` cuando `AuthContext` tiene `estaAutenticado === false`. | Media | `src/hooks/usePermisosMando.ts`, `src/components/mando/IncidenteDetalleDrawer.tsx` | 13/12/2026 20:45 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H86-WEB-04` | **Incumplimiento del estándar visual de `<Chip />`, omisión de CSS Module en modal, `fechaCierre` invisible en `RESUELTO` y toast redundante:** (1) `ModalResolverIncidente.tsx` (líneas 210–219) aplica `variant="success"` a todas las misiones cerradas (incluidas `CANCELADA`) en lugar de `obtenerVarianteChipEstadoMision()` y muestra enums crudos en `ALL CAPS` (`COMPLETADA`, `CANCELADA`, `EN_CURSO`) en líneas 217 y 229, así como en `IncidenteDetalleDrawer.tsx` (línea 965), en vez de `formatearEstado()`. (2) `ModalResolverIncidente.tsx` (líneas 164–241) usa exclusivamente estilos inline en vez de Vanilla CSS Modules. (3) Al abrir un incidente `RESUELTO` en `IncidenteDetalleDrawer.tsx`, `detalle.fechaCierre` no se renderiza en ningún banner ni en `IncidenteResumenSection.tsx`. (4) Al confirmar resolución, `ModalResolverIncidente.tsx` emite `"Incidente Resuelto"` y `KanbanBoard.tsx` (línea 621) emite un segundo toast informativo `"Actualización de Incidente"` por el evento WebSocket. | Media | `src/components/mando/ModalResolverIncidente.tsx`, `src/components/mando/IncidenteDetalleDrawer.tsx`, `src/components/mando/drawer/IncidenteResumenSection.tsx`, `src/components/mando/KanbanBoard.tsx` | 13/12/2026 20:45 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H86-WEB-05` | **Brechas de cobertura automatizada HU-86, casts `as unknown as never` y sensibilidad a contención en suite global:** No existe `ModalResolverIncidente.test.tsx` para cubrir el modal en aislamiento ni desde `KanbanBoard` (sin `misiones`, cierre bloqueado en `enviando`, `409` sin `misionesAbiertas`, `403`, `404`); `usePermisosMando.test.tsx` no prueba `usePuedeResolverIncidente`; `KanbanBoard.rechazo.test.tsx` solo mockea el hook; `incidentesService.test.ts` (líneas 366 y 388) utiliza `as unknown as never` y omite escenarios `401`, `404` y `409 INCIDENTE_SIN_MISIONES`; y `npm test` con paralelismo completo registró timeouts intermitentes de `5000ms` en `IncidenteDetalleDrawer.test.tsx:1201` y `MisionDetalleModal.test.tsx:1091` (pasa `167/167` con `--maxWorkers=2`). | Media | `src/components/mando/ModalResolverIncidente.tsx`, `src/hooks/__tests__/usePermisosMando.test.tsx`, `src/services/__tests__/incidentesService.test.ts`, `src/components/mando/__tests__/KanbanBoard.rechazo.test.tsx` | 13/12/2026 20:45 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H86-WEB-06` | **Manual de usuario H86 sin capturas en `docs/manuals/assets/` y discrepancia menor de etiqueta UI:** `docs/manuals/H86-resolucion-formal-de-incidentes-resueltos.md` no incorpora capturas de pantalla ni directorio `docs/manuals/assets/H86-resolucion-formal-de-incidentes-resueltos/` exigidos por el estándar documental de `sgrai-web`, y en la línea 188 instruye presionar **"Actualizar Tablero"** cuando la etiqueta real del control en `IncidentesKpiCards.tsx` (línea 200) es **"Actualizar"**. | Baja | `docs/manuals/H86-resolucion-formal-de-incidentes-resueltos.md`, `docs/manuals/assets/` | 13/12/2026 20:45 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) |

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
|---|---|---|---|---|---|---|---|---|---|:---:|:---:|---|
| **BUG-H86-WEB-01** | Integración sin conflictos de `feature/H86-resolucion-formal-de-incidentes-resueltos` con `origin/develop` y regeneración OpenAPI | Integración Git / Contrato | Repositorio | Crítica | Rama `feature/H86-resolucion-formal-de-incidentes-resueltos` comparada frente a `origin/develop` (`777863e4`). | `git merge-tree --write-tree HEAD origin/develop` | Fusión limpia (`0` conflictos) y `src/types/api-generated.d.ts` sincronizado con todos los módulos vigentes de `develop`. | Fallo: `git merge-tree` reporta `7` conflictos de contenido (`IncidenteCard.tsx`, `IncidenteDetalleDrawer.tsx`, `KanbanBoard.tsx`, `KanbanColumn.tsx`, `IncidenteCard.test.tsx`, `useIncidentesKanban.test.ts`, `incidentesService.ts`) y `api-generated.d.ts` desfasado desde `02/12/2026`. | ABIERTO | 13/12/2026 20:45 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H86-WEB-02** | Sincronización WebSocket de misiones al despachar cuadrilla (`EN_ATENCION`), cancelar/aceptar misiones y resolver conflictos `409` en drawer | Tiempo Real / Concurrencia | Hook / Componente | Alta | Tablero Kanban o `IncidenteDetalleDrawer` abierto recibiendo eventos `incidente:actualizado` (`EN_ATENCION`) o `mision:actualizada` (`CANCELADA` / `EN_CURSO` cuadrilla). | `incidente:actualizado` `{ nuevoEstado: 'EN_ATENCION' }` sin `reporteTerreno`; `mision:actualizada` `{ estado: 'CANCELADA' }`; `409` en `IncidenteDetalleDrawer` | Al pasar a `EN_ATENCION` marca `tieneMisionDespachada: true` y recarga drawer; propaga `CANCELADA` y `EN_CURSO` de cuadrilla; `handleResolucionConflicto` refresca tablero y KPIs. | `useIncidentesKanban` deja `tieneMisionDespachada: false` habilitando erróneamente el botón en `IncidenteCard`; `useEncargadoKanbanSocket` ignora `CANCELADA` y `EN_CURSO` cuadrilla; `IncidenteDetalleDrawer` no recarga ni invoca `onIncidenteActualizado` en `409`. | ABIERTO | 13/12/2026 20:45 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H86-WEB-03** | Política RBAC *Fail-Closed* y paridad de rol `ADMIN` en `usePuedeResolverIncidente` e `IncidenteDetalleDrawer` | Seguridad RBAC | Hook / Componente | Media | Evaluación de `usePuedeResolverIncidente()` con `AuthContext` (`ADMIN` vs no autenticado) y `SimulatedSessionContext` en hidratación (`isMounted: false`, `cargandoPermisos: true`). | `AuthContext` `{ estaAutenticado: false, cargando: false }`; `{ estaAutenticado: true, rolCodigo: 'ADMIN', permisos: [] }`; `SimulatedSession` `{ isMounted: false }` | Retorna `false` durante hidratación o sin sesión real, y mantiene simetría con `sgrai-api` y `usePermisoEventoAtp` para `ADMIN`. | `useTieneAlgunPermiso` cae a `SimulatedSessionContext` (`Administrador General`) cuando `auth.estaAutenticado === false`, omite `isMounted`/`cargandoPermisos`, y excluye `ADMIN` sin permiso explícito en `auth`. | ABIERTO | 13/12/2026 20:45 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H86-WEB-04** | Cumplimiento de estándar `<Chip />`, CSS Modules, visualización de `fechaCierre` en `RESUELTO` y deduplicación de toast | Estándar UI / UX | Componente | Media | `ModalResolverIncidente` con misión `COMPLETADA` y `CANCELADA`, incidente `RESUELTO` abierto en `IncidenteDetalleDrawer` y confirmación `200 OK` en `KanbanBoard`. | `misiones = [{ codigo: 'MIS-1', estado: 'COMPLETADA' }, { codigo: 'MIS-2', estado: 'CANCELADA' }]`; incidente `RESUELTO` con `fechaCierre` | Chips en Sentence Case con `obtenerVarianteChipEstadoMision`, estilos en `.module.css`, `fechaCierre` visible en detalle `RESUELTO` y toast único tras resolver. | `ModalResolverIncidente` usa estilos inline, variante `success` para `CANCELADA` y estados `ALL CAPS`; `IncidenteDetalleDrawer` oculta `fechaCierre` en `RESUELTO`; `KanbanBoard` emite un segundo toast informativo vía socket. | ABIERTO | 13/12/2026 20:45 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H86-WEB-05** | Cobertura automatizada de `ModalResolverIncidente`, `usePuedeResolverIncidente`, `KanbanBoard`, tipado de mocks y estabilidad de `npm test` | Calidad / Pruebas | Suite Unitaria e Integración | Media | Ejecución de `npm test` y auditoría de archivos en `__tests__/`. | `npm test`; revisión de `ModalResolverIncidente.tsx`, `usePermisosMando.test.tsx`, `incidentesService.test.ts` | Suites dedicadas para modal, hook RBAC y flujo en `KanbanBoard`, sin `as unknown as never`, y `100%` estable bajo `npm test`. | Faltan tests dedicados de `ModalResolverIncidente`, `usePuedeResolverIncidente` e integración en `KanbanBoard`; hay 2 casts `as unknown as never` en `incidentesService.test.ts`; `npm test` sin límite de workers sufrió timeout `5000ms` (pasa con `--maxWorkers=2`). | ABIERTO | 13/12/2026 20:45 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H86-WEB-06** | Integridad documental del manual `H86-resolucion-formal-de-incidentes-resueltos.md` y capturas en `assets/` | Documentación | Repositorio | Baja | Revisión de `docs/manuals/H86-resolucion-formal-de-incidentes-resueltos.md` y `docs/manuals/assets/`. | Inspección de capturas en `assets/` y etiquetas UI citadas en el manual | Manual acompañado de capturas en `docs/manuals/assets/H86-resolucion-formal-de-incidentes-resueltos/` y nombres exactos de botones (`Actualizar`). | Ausencia de capturas y directorio `assets/H86-*`; línea 188 refiere `"Actualizar Tablero"` en lugar de `"Actualizar"`. | ABIERTO | 13/12/2026 20:45 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **CP-H86-WEB-01** | Visibilidad del botón **Resolver incidente** en `IncidenteCard` y aislamiento del evento clic respecto a la tarjeta (CA-1) | Funcional / UX | Componente | Crítica | Tarjeta en columna `EN_ATENCION`, `totalMisiones: 1`, `tieneMisionDespachada: false`, `tieneMisionEnCurso: false`, `puedeResolver: true`. | `incidente = { id, codigo: 'INC-58291045', estado: 'EN_ATENCION', totalMisiones: 1, tieneMisionDespachada: false, tieneMisionEnCurso: false }` | Renderiza botón `"Resolver incidente INC-58291045"` y su clic invoca `onResolver(incidente)` sin propagar a `onClick`. | Verificado en `IncidenteCard.test.tsx`: el botón se renderiza, invoca `onResolver` 1 vez con el incidente y `onClick` de tarjeta no se ejecuta. | APROBADO | 13/12/2026 20:45 | - | fix(mando): ocultar resolucion en incidentes sin misiones (HU-86) |
| **CP-H86-WEB-02** | Ocultamiento de acción **Resolver incidente** en `IncidenteCard` sin permiso, con misión activa o sin misiones tácticas | Seguridad UI / Regla de Negocio | Componente | Crítica | Tarjeta `EN_ATENCION` evaluada con `puedeResolver: false`, `tieneMisionEnCurso: true`, `tieneMisionDespachada: true` o `totalMisiones: 0`. | Variantes de `IncidenteResumen` (`totalMisiones: 0`; `tieneMisionEnCurso: true`; `puedeResolver: false`) | El botón `"Resolver incidente"` no se renderiza en el DOM en ninguno de los casos restrictivos. | Verificado en `IncidenteCard.test.tsx` (`3/3` casos negativos aprobados) e inspección directa de `IncidenteCard.tsx:58-65`. | APROBADO | 13/12/2026 20:45 | - | fix(mando): ocultar resolucion en incidentes sin misiones (HU-86) |
| **CP-H86-WEB-03** | Barra de resolución en `IncidenteDetalleDrawer`: habilitada con misiones cerradas, bloqueada con abiertas y aviso sin misiones | Funcional / Regla de Negocio | Componente | Crítica | Drawer abierto con usuario `ENCARGADO` (`incidentes:kanban`) sobre incidente `EN_ATENCION` en los tres escenarios de misiones. | `misiones = [COMPLETADA]`; `misiones = [EN_CURSO]`; `misiones = []` | Habilita botón y abre modal si todas cerradas; deshabilita enumerando `MIS-2026-0001 (EN_CURSO)` si abierta; muestra `aviso-sin-misiones-resolver` sin botón si `misiones = []`. | Verificado en `IncidenteDetalleDrawer.test.tsx` (`3/3` casos de visibilidad/bloqueo en bloque HU-86 aprobados). | APROBADO | 13/12/2026 20:45 | - | fix(mando): ocultar resolucion en incidentes sin misiones (HU-86) |
| **CP-H86-WEB-04** | Confirmación exitosa `200 OK` desde `IncidenteDetalleDrawer` y `ModalResolverIncidente` hacia `RESUELTO` (CA-1 / CA-3) | Funcional / Integración | Componente | Crítica | Incidente `EN_ATENCION` resoluble abierto en `IncidenteDetalleDrawer` y modal confirmado por usuario con `incidentes:kanban`. | Mock `resolverIncidente` -> `{ exito: true, datos: { id, codigo, estado: 'RESUELTO', fechaCierre: '2026-12-01T17:25:00.000Z', actualizadoEn } }` | Actualiza `detalle.estado = 'RESUELTO'`, oculta `barra-resolver-incidente`, emite toast de éxito y llama `onIncidenteActualizado(id, 'RESUELTO')`. | Verificado en `IncidenteDetalleDrawer.test.tsx`: `onIncidenteActualizado` invocado con `(id, 'RESUELTO')` y `barra-resolver-incidente` removida del DOM. | APROBADO | 13/12/2026 20:45 | - | feat(mando): habilitar resolucion formal de incidentes en Kanban (HU-86) |
| **CP-H86-WEB-05** | Manejo de conflicto `409 Conflict` en `ModalResolverIncidente` e `IncidenteDetalleDrawer` con detalle de misiones abiertas (CA-2) | Regla de Negocio / Errores | Componente | Crítica | Modal abierto y backend respondiendo `409 Conflict` con `misionesAbiertas`. | Mock `resolverIncidente` -> `{ exito: false, codigoError: 409, mensaje, misionesAbiertas: [{ codigo: 'MIS-2026-0001', estado: 'EN_CURSO' }] }` | Despliega mensaje del backend en alerta de error, enumera misiones abiertas y ejecuta recarga silenciosa `obtenerDetalleIncidente`. | Verificado en `IncidenteDetalleDrawer.test.tsx`: renderiza mensaje `misiones tácticas abiertas` y ejecuta segunda llamada de refresco a `obtenerDetalleIncidente`. | APROBADO | 13/12/2026 20:45 | - | feat(mando): habilitar resolucion formal de incidentes en Kanban (HU-86) |
| **CP-H86-WEB-06** | Contrato DAL `incidentesService.resolverIncidente()`: validación de ID, payload `PATCH`, `409`, `403` y error de red | Unitaria / Servicio | Servicio | Crítica | Módulo `src/services/incidentesService.ts` con `apiClient` mockeado en Vitest. | `id = '   '`; `id = 'a1e10000-...'` (`200`, `409` con `estado: 'en_curso'`, `403`, `Network error`) | Retorna `400` local para ID vacío; envía `PATCH /api/incidentes/{id}` con `{ estado: 'RESUELTO' }`; normaliza `estado` de `misionesAbiertas` a mayúsculas en `409`; maneja `403` y `catch` (`500`). | Verificado en `src/services/__tests__/incidentesService.test.ts` (`5/5` tests de `resolverIncidente` aprobados). | APROBADO | 13/12/2026 20:45 | - | feat(mando): habilitar resolucion formal de incidentes en Kanban (HU-86) |
| **CP-H86-WEB-07** | Movimiento reactivo de `EN_ATENCION` a `RESUELTO` en `useIncidentesKanban` ante evento WebSocket `incidente:actualizado` (CA-4) | Tiempo Real / WebSocket | Hook | Crítica | Tarjeta `INC-2026-0086` cargada en columna `EN_ATENCION` de `useIncidentesKanban`. | `incidente:actualizado` `{ id: 'inc-h86-1', codigo: 'INC-2026-0086', nuevoEstado: 'RESUELTO', fechaCierre: '2026-12-01T17:25:00Z' }` sin `reporteTerreno` | La tarjeta sale de `EN_ATENCION` (`0`), ingresa a `RESUELTO` (`1`) con `fechaCierre` asignada, ajusta totales de paginación e invoca `onIncidenteActualizadoSocket`. | Verificado en `src/hooks/__tests__/useIncidentesKanban.test.ts`: `EN_ATENCION.length === 0`, `RESUELTO.length === 1`, `fechaCierre` y `paginacionColumna` actualizadas. | APROBADO | 13/12/2026 20:45 | - | feat(mando): habilitar resolucion formal de incidentes en Kanban (HU-86) |
| **CP-H86-WEB-08** | No regresión HU-68 en `useIncidentesKanban`: cierre de cuadrilla (`REPORTE_CUADRILLA`) mantiene incidente en `EN_ATENCION` | Regresión / Regla ICS | Hook | Crítica | Tarjeta en columna `EN_ATENCION` recibiendo `incidente:actualizado` con `reporteTerreno.tipoReporte = 'REPORTE_CUADRILLA'`. | `nuevoEstado: 'EN_ATENCION'` (o respaldo `'RESUELTO'`) acompañado de `reporteTerreno` `REPORTE_CUADRILLA` | El incidente permanece en `EN_ATENCION` (`RESUELTO.length === 0`) y marca `faenasCuadrillaCompletadas: true` en espera de resolución formal H86. | Verificado en `src/hooks/__tests__/useIncidentesKanban.test.ts` (`23/23` tests aprobados). | APROBADO | 13/12/2026 20:45 | - | feat(mando): habilitar resolucion formal de incidentes en Kanban (HU-86) |
| **CP-H86-WEB-09** | Paridad de contrato OpenAPI HU-86 entre `http://localhost:3001/openapi.json` y `src/types/api-generated.d.ts` | Contrato OpenAPI | Tipos / Integración | Alta | Servicio `sgrai-api` activo en `http://localhost:3001/openapi.json` y cliente `openapi-typescript` ejecutado. | `PATCH /api/incidentes/{id}`, `ResolverIncidenteInput`, `ResolverIncidenteResponse`, `ResolverIncidenteConflicto`, `MisionResolucionEstado` | Definición exacta de método `PATCH`, requestBody `{ estado: 'RESUELTO' }`, respuestas `200`/`400`/`401`/`403`/`404`/`409`/`500` y esquemas asociados sin discrepancias. | Verificado por `diff -u` entre `src/types/api-generated.d.ts` y salida en vivo de `openapi-typescript`: `0` diferencias en rutas y esquemas HU-86. | APROBADO | 13/12/2026 20:45 | - | fix(mando): ocultar resolucion en incidentes sin misiones (HU-86) |
| **CP-H86-WEB-10** | Validación RBAC en vivo sobre `PATCH /api/incidentes/{id}`: `401 Unauthorized` sin token y `403 Forbidden` sin permiso `incidentes:kanban` (CA-5) | Seguridad RBAC | API Viva | Crítica | `sgrai-api` activo en `http://localhost:3001` y token JWT de `callcenter@valdivia.cl` obtenido vía `POST /api/seguridad/login`. | `PATCH /api/incidentes/a1e10000-0000-4000-8000-000000000004` sin header `Authorization` y con JWT `Call Center`, body `{"estado":"RESUELTO"}` | Responde `401 Unauthorized` sin Bearer y `403 Forbidden` indicando permiso requerido `incidentes:kanban` para rol sin autorización. | Respuestas reales observadas: `401` (`Se requiere cabecera de autenticación Authorization: Bearer <token>.`) y `403` (`No cuenta con el permiso requerido: incidentes:kanban`). | APROBADO | 13/12/2026 20:45 | - | feat(mando): habilitar resolucion formal de incidentes en Kanban (HU-86) |
| **CP-H86-WEB-11** | Validación en vivo de entrada y existencia en `PATCH /api/incidentes/{id}`: `400 Bad Request` y `404 Not Found` | Validación / Contrato | API Viva | Alta | `sgrai-api` activo en `http://localhost:3001` y JWT de `encargado@valdivia.cl` con permiso `incidentes:kanban`. | UUID `'no-es-uuid'`; body `{"estado":"VERIFICANDO"}`; UUID inexistente `'00000000-0000-4000-8000-999999999999'` | Responde `400` para UUID o body inválido y `404` cuando el incidente no existe. | Respuestas reales observadas: `400` (`no es un UUID válido`), `400` (`Invalid input: expected "RESUELTO"`) y `404` (`No se encontró ningún incidente...`). | APROBADO | 13/12/2026 20:45 | - | feat(mando): habilitar resolucion formal de incidentes en Kanban (HU-86) |
| **CP-H86-WEB-12** | Validación en vivo de rechazo `409 Conflict` ante misiones abiertas (`EN_CURSO`, `DESPACHADA`), sin misiones y estados inválidos (CA-2) | Regla de Negocio / API | API Viva | Crítica | Incidentes sembrados en `sgrai-api` (`:3001`) con misión `EN_CURSO`, `DESPACHADA`, sin misiones, `REPORTADO`, `RESUELTO` y `NO_ABORDABLE`. | `PATCH /api/incidentes/{id}` `{ "estado": "RESUELTO" }` con JWT `Encargado` sobre 6 casos de conflicto reales | Responde `409 Conflict` con `MISIONES_ABIERTAS` (`details.misionesAbiertas`), `INCIDENTE_SIN_MISIONES`, `TRANSICION_INVALIDA`, `INCIDENTE_YA_RESUELTO` e `INCIDENTE_CERRADO_NO_ABORDABLE`. | Los 6 escenarios retornaron `409 Conflict` exactos con sus códigos de dominio y detalle `misionesAbiertas` (`MIS-2026-0002 EN_CURSO`, `MIS-H41-QA-001 DESPACHADA`). | APROBADO | 13/12/2026 20:45 | - | fix(mando): ocultar resolucion en incidentes sin misiones (HU-86) |
| **CP-H86-WEB-13** | Análisis estático ESLint, chequeo TypeScript, regla de tipografía local y build de producción Next.js | Estático / Build | Repositorio | Alta | Dependencias instaladas en `sgrai-web` y tipos Next generados. | `grep -rn "next/font/google" src && npm run lint && npx next typegen && npx tsc --noEmit && npm run build` | `0` imports de Google Fonts, `0` errores ESLint, `0` errores TypeScript y compilación limpia de todas las rutas. | `GOOGLE_FONTS=OK`; `LINT_EXIT=0`; `TSC_EXIT=0`; `npm run build` compiló `51/51` páginas estáticas y rutas dinámicas con webpack en `12.4s`. | APROBADO | 13/12/2026 20:45 | - | feat(mando): habilitar resolucion formal de incidentes en Kanban (HU-86) |
| **CP-H86-WEB-14** | Verificación de fusión sin conflictos frente a `origin/develop` | Integración Git | Repositorio | Crítica | Rama `feature/H86-resolucion-formal-de-incidentes-resueltos` frente a `origin/develop`. | `git merge-tree --write-tree HEAD origin/develop` | Árbol de fusión limpio (`0` conflictos) apto para PR en GitHub. | Fallo: `7` conflictos de contenido en archivos de Centro de Mando (`BUG-H86-WEB-01`). | FALLIDO | 13/12/2026 20:45 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **CP-H86-WEB-15** | Coherencia de acciones en vivo ante despacho concurrente hacia `EN_ATENCION`, cancelación de misión y `409` en drawer | Tiempo Real / Concurrencia | Hook / Componente | Alta | `useIncidentesKanban`, `useEncargadoKanbanSocket` e `IncidenteDetalleDrawer` activos recibiendo eventos WS. | `incidente:actualizado` `EN_ATENCION`; `mision:actualizada` `CANCELADA`; `409` en `IncidenteDetalleDrawer` | Tarjeta y drawer bloquean resolución si hay misión `DESPACHADA`, habilitan al cancelar misión y refrescan Kanban tras `409`. | Fallo: desincronización de `tieneMisionDespachada`, omisión de `CANCELADA`/`EN_CURSO` cuadrilla y falta de recarga del drawer/tablero (`BUG-H86-WEB-02`). | FALLIDO | 13/12/2026 20:45 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **CP-H86-WEB-16** | Cobertura unitaria/integración dedicada de HU-86 y estabilidad completa de `npm test` sin límite artificial de workers | Regresión / Calidad | Suite Global | Media | Ejecución de `npm test` en rama `feature/H86-resolucion-formal-de-incidentes-resueltos` e inspección de cobertura. | `npm test` vs `npx vitest run --maxWorkers=2`; auditoría de suites `__tests__` | `167/167` suites aprobadas en `npm test` estándar y tests unitarios específicos para `ModalResolverIncidente` y `usePuedeResolverIncidente`. | Fallo parcial: `npm test` por defecto falló por timeout (`5000ms`) en `MisionDetalleModal.test.tsx:1091` (`166/167`), aunque con `--maxWorkers=2` aprobó `167/167` (`1260/1260`); faltan suites para modal y hook RBAC (`BUG-H86-WEB-05`). | FALLIDO | 13/12/2026 20:45 | (Pendiente) | Pendiente (Rechazado en Code Review) |

---

## 4. Bloque TSV para Hoja de Cálculo

````tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H86-WEB-01	Integración sin conflictos de feature/H86-resolucion-formal-de-incidentes-resueltos con origin/develop y regeneración OpenAPI	Integración Git / Contrato	Repositorio	Crítica	Rama feature/H86-resolucion-formal-de-incidentes-resueltos comparada frente a origin/develop (777863e4).	git merge-tree --write-tree HEAD origin/develop	Fusión limpia (0 conflictos) y src/types/api-generated.d.ts sincronizado con todos los módulos vigentes de develop.	Fallo: git merge-tree reporta 7 conflictos de contenido (IncidenteCard.tsx, IncidenteDetalleDrawer.tsx, KanbanBoard.tsx, KanbanColumn.tsx, IncidenteCard.test.tsx, useIncidentesKanban.test.ts, incidentesService.ts) y api-generated.d.ts desfasado desde 02/12/2026.	ABIERTO	13/12/2026 20:45	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H86-WEB-02	Sincronización WebSocket de misiones al despachar cuadrilla (EN_ATENCION), cancelar/aceptar misiones y resolver conflictos 409 en drawer	Tiempo Real / Concurrencia	Hook / Componente	Alta	Tablero Kanban o IncidenteDetalleDrawer abierto recibiendo eventos incidente:actualizado (EN_ATENCION) o mision:actualizada (CANCELADA / EN_CURSO cuadrilla).	incidente:actualizado { nuevoEstado: 'EN_ATENCION' } sin reporteTerreno; mision:actualizada { estado: 'CANCELADA' }; 409 en IncidenteDetalleDrawer	Al pasar a EN_ATENCION marca tieneMisionDespachada: true y recarga drawer; propaga CANCELADA y EN_CURSO de cuadrilla; handleResolucionConflicto refresca tablero y KPIs.	useIncidentesKanban deja tieneMisionDespachada: false habilitando erróneamente el botón en IncidenteCard; useEncargadoKanbanSocket ignora CANCELADA y EN_CURSO cuadrilla; IncidenteDetalleDrawer no recarga ni invoca onIncidenteActualizado en 409.	ABIERTO	13/12/2026 20:45	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H86-WEB-03	Política RBAC Fail-Closed y paridad de rol ADMIN en usePuedeResolverIncidente e IncidenteDetalleDrawer	Seguridad RBAC	Hook / Componente	Media	Evaluación de usePuedeResolverIncidente() con AuthContext (ADMIN vs no autenticado) y SimulatedSessionContext en hidratación (isMounted: false, cargandoPermisos: true).	AuthContext { estaAutenticado: false, cargando: false }; { estaAutenticado: true, rolCodigo: 'ADMIN', permisos: [] }; SimulatedSession { isMounted: false }	Retorna false durante hidratación o sin sesión real, y mantiene simetría con sgrai-api y usePermisoEventoAtp para ADMIN.	useTieneAlgunPermiso cae a SimulatedSessionContext (Administrador General) cuando auth.estaAutenticado === false, omite isMounted/cargandoPermisos, y excluye ADMIN sin permiso explícito en auth.	ABIERTO	13/12/2026 20:45	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H86-WEB-04	Cumplimiento de estándar Chip, CSS Modules, visualización de fechaCierre en RESUELTO y deduplicación de toast	Estándar UI / UX	Componente	Media	ModalResolverIncidente con misión COMPLETADA y CANCELADA, incidente RESUELTO abierto en IncidenteDetalleDrawer y confirmación 200 OK en KanbanBoard.	misiones = [{ codigo: 'MIS-1', estado: 'COMPLETADA' }, { codigo: 'MIS-2', estado: 'CANCELADA' }]; incidente RESUELTO con fechaCierre	Chips en Sentence Case con obtenerVarianteChipEstadoMision, estilos en .module.css, fechaCierre visible en detalle RESUELTO y toast único tras resolver.	ModalResolverIncidente usa estilos inline, variante success para CANCELADA y estados ALL CAPS; IncidenteDetalleDrawer oculta fechaCierre en RESUELTO; KanbanBoard emite un segundo toast informativo vía socket.	ABIERTO	13/12/2026 20:45	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H86-WEB-05	Cobertura automatizada de ModalResolverIncidente, usePuedeResolverIncidente, KanbanBoard, tipado de mocks y estabilidad de npm test	Calidad / Pruebas	Suite Unitaria e Integración	Media	Ejecución de npm test y auditoría de archivos en __tests__/.	npm test; revisión de ModalResolverIncidente.tsx, usePermisosMando.test.tsx, incidentesService.test.ts	Suites dedicadas para modal, hook RBAC y flujo en KanbanBoard, sin as unknown as never, y 100% estable bajo npm test.	Faltan tests dedicados de ModalResolverIncidente, usePuedeResolverIncidente e integración en KanbanBoard; hay 2 casts as unknown as never en incidentesService.test.ts; npm test sin límite de workers sufrió timeout 5000ms (pasa con --maxWorkers=2).	ABIERTO	13/12/2026 20:45	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H86-WEB-06	Integridad documental del manual H86-resolucion-formal-de-incidentes-resueltos.md y capturas en assets/	Documentación	Repositorio	Baja	Revisión de docs/manuals/H86-resolucion-formal-de-incidentes-resueltos.md y docs/manuals/assets/.	Inspección de capturas en assets/ y etiquetas UI citadas en el manual	Manual acompañado de capturas en docs/manuals/assets/H86-resolucion-formal-de-incidentes-resueltos/ y nombres exactos de botones (Actualizar).	Ausencia de capturas y directorio assets/H86-*; línea 188 refiere "Actualizar Tablero" en lugar de "Actualizar".	ABIERTO	13/12/2026 20:45	(Pendiente)	Pendiente (Rechazado en Code Review)
CP-H86-WEB-01	Visibilidad del botón Resolver incidente en IncidenteCard y aislamiento del evento clic respecto a la tarjeta (CA-1)	Funcional / UX	Componente	Crítica	Tarjeta en columna EN_ATENCION, totalMisiones: 1, tieneMisionDespachada: false, tieneMisionEnCurso: false, puedeResolver: true.	incidente = { id, codigo: 'INC-58291045', estado: 'EN_ATENCION', totalMisiones: 1, tieneMisionDespachada: false, tieneMisionEnCurso: false }	Renderiza botón "Resolver incidente INC-58291045" y su clic invoca onResolver(incidente) sin propagar a onClick.	Verificado en IncidenteCard.test.tsx: el botón se renderiza, invoca onResolver 1 vez con el incidente y onClick de tarjeta no se ejecuta.	APROBADO	13/12/2026 20:45	-	fix(mando): ocultar resolucion en incidentes sin misiones (HU-86)
CP-H86-WEB-02	Ocultamiento de acción Resolver incidente en IncidenteCard sin permiso, con misión activa o sin misiones tácticas	Seguridad UI / Regla de Negocio	Componente	Crítica	Tarjeta EN_ATENCION evaluada con puedeResolver: false, tieneMisionEnCurso: true, tieneMisionDespachada: true o totalMisiones: 0.	Variantes de IncidenteResumen (totalMisiones: 0; tieneMisionEnCurso: true; puedeResolver: false)	El botón "Resolver incidente" no se renderiza en el DOM en ninguno de los casos restrictivos.	Verificado en IncidenteCard.test.tsx (3/3 casos negativos aprobados) e inspección directa de IncidenteCard.tsx:58-65.	APROBADO	13/12/2026 20:45	-	fix(mando): ocultar resolucion en incidentes sin misiones (HU-86)
CP-H86-WEB-03	Barra de resolución en IncidenteDetalleDrawer: habilitada con misiones cerradas, bloqueada con abiertas y aviso sin misiones	Funcional / Regla de Negocio	Componente	Crítica	Drawer abierto con usuario ENCARGADO (incidentes:kanban) sobre incidente EN_ATENCION en los tres escenarios de misiones.	misiones = [COMPLETADA]; misiones = [EN_CURSO]; misiones = []	Habilita botón y abre modal si todas cerradas; deshabilita enumerando MIS-2026-0001 (EN_CURSO) si abierta; muestra aviso-sin-misiones-resolver sin botón si misiones = [].	Verificado en IncidenteDetalleDrawer.test.tsx (3/3 casos de visibilidad/bloqueo en bloque HU-86 aprobados).	APROBADO	13/12/2026 20:45	-	fix(mando): ocultar resolucion en incidentes sin misiones (HU-86)
CP-H86-WEB-04	Confirmación exitosa 200 OK desde IncidenteDetalleDrawer y ModalResolverIncidente hacia RESUELTO (CA-1 / CA-3)	Funcional / Integración	Componente	Crítica	Incidente EN_ATENCION resoluble abierto en IncidenteDetalleDrawer y modal confirmado por usuario con incidentes:kanban.	Mock resolverIncidente -> { exito: true, datos: { id, codigo, estado: 'RESUELTO', fechaCierre: '2026-12-01T17:25:00.000Z', actualizadoEn } }	Actualiza detalle.estado = 'RESUELTO', oculta barra-resolver-incidente, emite toast de éxito y llama onIncidenteActualizado(id, 'RESUELTO').	Verificado en IncidenteDetalleDrawer.test.tsx: onIncidenteActualizado invocado con (id, 'RESUELTO') y barra-resolver-incidente removida del DOM.	APROBADO	13/12/2026 20:45	-	feat(mando): habilitar resolucion formal de incidentes en Kanban (HU-86)
CP-H86-WEB-05	Manejo de conflicto 409 Conflict en ModalResolverIncidente e IncidenteDetalleDrawer con detalle de misiones abiertas (CA-2)	Regla de Negocio / Errores	Componente	Crítica	Modal abierto y backend respondiendo 409 Conflict con misionesAbiertas.	Mock resolverIncidente -> { exito: false, codigoError: 409, mensaje, misionesAbiertas: [{ codigo: 'MIS-2026-0001', estado: 'EN_CURSO' }] }	Despliega mensaje del backend en alerta de error, enumera misiones abiertas y ejecuta recarga silenciosa obtenerDetalleIncidente.	Verificado en IncidenteDetalleDrawer.test.tsx: renderiza mensaje misiones tácticas abiertas y ejecuta segunda llamada de refresco a obtenerDetalleIncidente.	APROBADO	13/12/2026 20:45	-	feat(mando): habilitar resolucion formal de incidentes en Kanban (HU-86)
CP-H86-WEB-06	Contrato DAL incidentesService.resolverIncidente(): validación de ID, payload PATCH, 409, 403 y error de red	Unitaria / Servicio	Servicio	Crítica	Módulo src/services/incidentesService.ts con apiClient mockeado en Vitest.	id = '   '; id = 'a1e10000-...' (200, 409 con estado: 'en_curso', 403, Network error)	Retorna 400 local para ID vacío; envía PATCH /api/incidentes/{id} con { estado: 'RESUELTO' }; normaliza estado de misionesAbiertas a mayúsculas en 409; maneja 403 y catch (500).	Verificado en src/services/__tests__/incidentesService.test.ts (5/5 tests de resolverIncidente aprobados).	APROBADO	13/12/2026 20:45	-	feat(mando): habilitar resolucion formal de incidentes en Kanban (HU-86)
CP-H86-WEB-07	Movimiento reactivo de EN_ATENCION a RESUELTO en useIncidentesKanban ante evento WebSocket incidente:actualizado (CA-4)	Tiempo Real / WebSocket	Hook	Crítica	Tarjeta INC-2026-0086 cargada en columna EN_ATENCION de useIncidentesKanban.	incidente:actualizado { id: 'inc-h86-1', codigo: 'INC-2026-0086', nuevoEstado: 'RESUELTO', fechaCierre: '2026-12-01T17:25:00Z' } sin reporteTerreno	La tarjeta sale de EN_ATENCION (0), ingresa a RESUELTO (1) con fechaCierre asignada, ajusta totales de paginación e invoca onIncidenteActualizadoSocket.	Verificado en src/hooks/__tests__/useIncidentesKanban.test.ts: EN_ATENCION.length === 0, RESUELTO.length === 1, fechaCierre y paginacionColumna actualizadas.	APROBADO	13/12/2026 20:45	-	feat(mando): habilitar resolucion formal de incidentes en Kanban (HU-86)
CP-H86-WEB-08	No regresión HU-68 en useIncidentesKanban: cierre de cuadrilla (REPORTE_CUADRILLA) mantiene incidente en EN_ATENCION	Regresión / Regla ICS	Hook	Crítica	Tarjeta en columna EN_ATENCION recibiendo incidente:actualizado con reporteTerreno.tipoReporte = 'REPORTE_CUADRILLA'.	nuevoEstado: 'EN_ATENCION' (o respaldo 'RESUELTO') acompañado de reporteTerreno REPORTE_CUADRILLA	El incidente permanece en EN_ATENCION (RESUELTO.length === 0) y marca faenasCuadrillaCompletadas: true en espera de resolución formal H86.	Verificado en src/hooks/__tests__/useIncidentesKanban.test.ts (23/23 tests aprobados).	APROBADO	13/12/2026 20:45	-	feat(mando): habilitar resolucion formal de incidentes en Kanban (HU-86)
CP-H86-WEB-09	Paridad de contrato OpenAPI HU-86 entre http://localhost:3001/openapi.json y src/types/api-generated.d.ts	Contrato OpenAPI	Tipos / Integración	Alta	Servicio sgrai-api activo en http://localhost:3001/openapi.json y cliente openapi-typescript ejecutado.	PATCH /api/incidentes/{id}, ResolverIncidenteInput, ResolverIncidenteResponse, ResolverIncidenteConflicto, MisionResolucionEstado	Definición exacta de método PATCH, requestBody { estado: 'RESUELTO' }, respuestas 200/400/401/403/404/409/500 y esquemas asociados sin discrepancias.	Verificado por diff -u entre src/types/api-generated.d.ts y salida en vivo de openapi-typescript: 0 diferencias en rutas y esquemas HU-86.	APROBADO	13/12/2026 20:45	-	fix(mando): ocultar resolucion en incidentes sin misiones (HU-86)
CP-H86-WEB-10	Validación RBAC en vivo sobre PATCH /api/incidentes/{id}: 401 Unauthorized sin token y 403 Forbidden sin permiso incidentes:kanban (CA-5)	Seguridad RBAC	API Viva	Crítica	sgrai-api activo en http://localhost:3001 y token JWT de callcenter@valdivia.cl obtenido vía POST /api/seguridad/login.	PATCH /api/incidentes/a1e10000-0000-4000-8000-000000000004 sin header Authorization y con JWT Call Center, body {"estado":"RESUELTO"}	Responde 401 Unauthorized sin Bearer y 403 Forbidden indicando permiso requerido incidentes:kanban para rol sin autorización.	Respuestas reales observadas: 401 (Se requiere cabecera de autenticación Authorization: Bearer <token>.) y 403 (No cuenta con el permiso requerido: incidentes:kanban).	APROBADO	13/12/2026 20:45	-	feat(mando): habilitar resolucion formal de incidentes en Kanban (HU-86)
CP-H86-WEB-11	Validación en vivo de entrada y existencia en PATCH /api/incidentes/{id}: 400 Bad Request y 404 Not Found	Validación / Contrato	API Viva	Alta	sgrai-api activo en http://localhost:3001 y JWT de encargado@valdivia.cl con permiso incidentes:kanban.	UUID 'no-es-uuid'; body {"estado":"VERIFICANDO"}; UUID inexistente '00000000-0000-4000-8000-999999999999'	Responde 400 para UUID o body inválido y 404 cuando el incidente no existe.	Respuestas reales observadas: 400 (no es un UUID válido), 400 (Invalid input: expected "RESUELTO") y 404 (No se encontró ningún incidente...).	APROBADO	13/12/2026 20:45	-	feat(mando): habilitar resolucion formal de incidentes en Kanban (HU-86)
CP-H86-WEB-12	Validación en vivo de rechazo 409 Conflict ante misiones abiertas (EN_CURSO, DESPACHADA), sin misiones y estados inválidos (CA-2)	Regla de Negocio / API	API Viva	Crítica	Incidentes sembrados en sgrai-api (:3001) con misión EN_CURSO, DESPACHADA, sin misiones, REPORTADO, RESUELTO y NO_ABORDABLE.	PATCH /api/incidentes/{id} { "estado": "RESUELTO" } con JWT Encargado sobre 6 casos de conflicto reales	Responde 409 Conflict con MISIONES_ABIERTAS (details.misionesAbiertas), INCIDENTE_SIN_MISIONES, TRANSICION_INVALIDA, INCIDENTE_YA_RESUELTO e INCIDENTE_CERRADO_NO_ABORDABLE.	Los 6 escenarios retornaron 409 Conflict exactos con sus códigos de dominio y detalle misionesAbiertas (MIS-2026-0002 EN_CURSO, MIS-H41-QA-001 DESPACHADA).	APROBADO	13/12/2026 20:45	-	fix(mando): ocultar resolucion en incidentes sin misiones (HU-86)
CP-H86-WEB-13	Análisis estático ESLint, chequeo TypeScript, regla de tipografía local y build de producción Next.js	Estático / Build	Repositorio	Alta	Dependencias instaladas en sgrai-web y tipos Next generados.	grep -rn "next/font/google" src && npm run lint && npx next typegen && npx tsc --noEmit && npm run build	0 imports de Google Fonts, 0 errores ESLint, 0 errores TypeScript y compilación limpia de todas las rutas.	GOOGLE_FONTS=OK; LINT_EXIT=0; TSC_EXIT=0; npm run build compiló 51/51 páginas estáticas y rutas dinámicas con webpack en 12.4s.	APROBADO	13/12/2026 20:45	-	feat(mando): habilitar resolucion formal de incidentes en Kanban (HU-86)
CP-H86-WEB-14	Verificación de fusión sin conflictos frente a origin/develop	Integración Git	Repositorio	Crítica	Rama feature/H86-resolucion-formal-de-incidentes-resueltos frente a origin/develop.	git merge-tree --write-tree HEAD origin/develop	Árbol de fusión limpio (0 conflictos) apto para PR en GitHub.	Fallo: 7 conflictos de contenido en archivos de Centro de Mando (BUG-H86-WEB-01).	FALLIDO	13/12/2026 20:45	(Pendiente)	Pendiente (Rechazado en Code Review)
CP-H86-WEB-15	Coherencia de acciones en vivo ante despacho concurrente hacia EN_ATENCION, cancelación de misión y 409 en drawer	Tiempo Real / Concurrencia	Hook / Componente	Alta	useIncidentesKanban, useEncargadoKanbanSocket e IncidenteDetalleDrawer activos recibiendo eventos WS.	incidente:actualizado EN_ATENCION; mision:actualizada CANCELADA; 409 en IncidenteDetalleDrawer	Tarjeta y drawer bloquean resolución si hay misión DESPACHADA, habilitan al cancelar misión y refrescan Kanban tras 409.	Fallo: desincronización de tieneMisionDespachada, omisión de CANCELADA/EN_CURSO cuadrilla y falta de recarga del drawer/tablero (BUG-H86-WEB-02).	FALLIDO	13/12/2026 20:45	(Pendiente)	Pendiente (Rechazado en Code Review)
CP-H86-WEB-16	Cobertura unitaria/integración dedicada de HU-86 y estabilidad completa de npm test sin límite artificial de workers	Regresión / Calidad	Suite Global	Media	Ejecución de npm test en rama feature/H86-resolucion-formal-de-incidentes-resueltos e inspección de cobertura.	npm test vs npx vitest run --maxWorkers=2; auditoría de suites __tests__	167/167 suites aprobadas en npm test estándar y tests unitarios específicos para ModalResolverIncidente y usePuedeResolverIncidente.	Fallo parcial: npm test por defecto falló por timeout (5000ms) en MisionDetalleModal.test.tsx:1091 (166/167), aunque con --maxWorkers=2 aprobó 167/167 (1260/1260); faltan suites para modal y hook RBAC (BUG-H86-WEB-05).	FALLIDO	13/12/2026 20:45	(Pendiente)	Pendiente (Rechazado en Code Review)
````

---

## 5. Guía de Ejecución Paso a Paso y Evidencias Técnicas Replicables

### 5.1. Ejecución de Pruebas Automatizadas (Vitest)

1. **Filtro directo de casos HU-86 (`npm test -- -t`):**

```bash
npm test -- -t "HU-86|H86|resolverIncidente"
```

*Resultado observado (`13/12/2026`):*

```text
 Test Files  4 passed | 163 skipped (167)
      Tests  16 passed | 1244 skipped (1260)
   Duration  28.37s
```

2. **Ejecución aislada de las suites relacionadas con Centro de Mando, servicio y permisos:**

```bash
npx vitest run \
  src/services/__tests__/incidentesService.test.ts \
  src/components/mando/__tests__/IncidenteCard.test.tsx \
  src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx \
  src/hooks/__tests__/useIncidentesKanban.test.ts \
  src/components/mando/__tests__/KanbanBoard.rechazo.test.tsx \
  src/hooks/__tests__/usePermisosMando.test.tsx
```

*Resultado observado (`13/12/2026`):*

```text
 ✓ src/services/__tests__/incidentesService.test.ts (15 tests) 22ms
 ✓ src/hooks/__tests__/usePermisosMando.test.tsx (3 tests) 32ms
 ✓ src/components/mando/__tests__/IncidenteCard.test.tsx (23 tests) 487ms
 ✓ src/hooks/__tests__/useIncidentesKanban.test.ts (23 tests) 1280ms
 ✓ src/components/mando/__tests__/KanbanBoard.rechazo.test.tsx (1 test) 160ms
 ✓ src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx (38 tests) 2034ms

 Test Files  6 passed (6)
      Tests  103 passed (103)
   Duration  5.28s
```

3. **Suite completa del repositorio (`npm test` vs `--maxWorkers=2`):**

```bash
npm test
npx vitest run --maxWorkers=2
```

*Resultados observados:*

```text
npm test:
  FAIL src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx > HU-43: debe actualizar la galería inmediatamente al recibir evento WebSocket adjunto:creado (Test timed out in 5000ms)
  Test Files  1 failed | 166 passed (167) | Tests  1 failed | 1259 passed (1260)

npx vitest run --maxWorkers=2:
  Test Files  167 passed (167) | Tests  1260 passed (1260) | Duration  101.13s
```

---

### 5.2. Verificación Estática, Build de Producción y Estado Git (`BUG-H86-WEB-01`)

```bash
grep -rn "next/font/google" src || echo "GOOGLE_FONTS=OK"
npm run lint
npx next typegen && npx tsc --noEmit
npm run build
git fetch origin develop
git merge-tree --write-tree HEAD origin/develop
```

*Resultados observados:*

```text
GOOGLE_FONTS=OK
npm run lint                       -> Exit code 0 (0 errores)
npx next typegen && npx tsc --noEmit -> Exit code 0 (0 errores)
npm run build                      -> ✓ Compiled successfully in 12.4s; 51/51 rutas generadas
git merge-tree --write-tree        -> CONFLICTO (contenido) en 7 archivos:
  - src/components/mando/IncidenteCard.tsx
  - src/components/mando/IncidenteDetalleDrawer.tsx
  - src/components/mando/KanbanBoard.tsx
  - src/components/mando/KanbanColumn.tsx
  - src/components/mando/__tests__/IncidenteCard.test.tsx
  - src/hooks/__tests__/useIncidentesKanban.test.ts
  - src/services/incidentesService.ts
```

---

### 5.3. Verificación de Paridad OpenAPI y Pruebas cURL Reales contra `sgrai-api` (`http://localhost:3001`)

1. **Comparación del contrato OpenAPI en vivo (`CP-H86-WEB-09`):**

```bash
npx openapi-typescript http://localhost:3001/openapi.json -o /tmp/api-live.d.ts
diff -u src/types/api-generated.d.ts /tmp/api-live.d.ts | grep -n -C 5 -i "ResolverIncidente\|/api/incidentes/{id}" || echo "NO_DIFF_FOR_H86_OPENAPI"
```

*Salida observada:* `NO_DIFF_FOR_H86_OPENAPI`.

2. **Obtención de tokens JWT de prueba (`Encargado` y `Call Center`):**

```bash
ENC_TOKEN=$(curl -s -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"encargado@valdivia.cl","password":"Valdivia2026!"}' \
  | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.token || d.data?.token || '')")

CC_TOKEN=$(curl -s -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"callcenter@valdivia.cl","password":"Valdivia2026!"}' \
  | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.token || d.data?.token || '')")
```

3. **Petición sin autenticación (`CP-H86-WEB-10` — `401 Unauthorized`):**

```bash
curl -s -i -X PATCH "http://localhost:3001/api/incidentes/a1e10000-0000-4000-8000-000000000004" \
  -H "Content-Type: application/json" \
  -d '{"estado":"RESUELTO"}'
```

*Respuesta real observada:*

```http
HTTP/1.1 401 Unauthorized
content-type: application/json

{"message":"Se requiere cabecera de autenticación Authorization: Bearer <token>."}
```

4. **Petición sin permiso `incidentes:kanban` (`CP-H86-WEB-10` — `403 Forbidden`):**

```bash
curl -s -i -X PATCH "http://localhost:3001/api/incidentes/a1e10000-0000-4000-8000-000000000004" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $CC_TOKEN" \
  -d '{"estado":"RESUELTO"}'
```

*Respuesta real observada:*

```http
HTTP/1.1 403 Forbidden
content-type: application/json

{"message":"No cuenta con el permiso requerido: incidentes:kanban"}
```

5. **Validación de UUID inválido, cuerpo inválido y recurso inexistente (`CP-H86-WEB-11` — `400` / `404`):**

```bash
# UUID inválido
curl -s -i -X PATCH "http://localhost:3001/api/incidentes/no-es-uuid" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ENC_TOKEN" \
  -d '{"estado":"RESUELTO"}'

# Estado distinto de RESUELTO
curl -s -i -X PATCH "http://localhost:3001/api/incidentes/a1e10000-0000-4000-8000-000000000004" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ENC_TOKEN" \
  -d '{"estado":"VERIFICANDO"}'

# UUID inexistente
curl -s -i -X PATCH "http://localhost:3001/api/incidentes/00000000-0000-4000-8000-999999999999" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ENC_TOKEN" \
  -d '{"estado":"RESUELTO"}'
```

*Respuestas reales observadas:*

```http
HTTP/1.1 400 Bad Request
{"message":"El identificador de incidente proporcionado no es un UUID válido."}

HTTP/1.1 400 Bad Request
{"message":"Datos de entrada inválidos para declarar el incidente como RESUELTO.","errors":[{"campo":"estado","mensaje":"Invalid input: expected \"RESUELTO\""}]}

HTTP/1.1 404 Not Found
{"message":"No se encontró ningún incidente con el identificador proporcionado."}
```

6. **Validación de conflictos de dominio `409 Conflict` (`CP-H86-WEB-12`):**

```bash
# Misión de cuadrilla EN_CURSO (INC-2026-0004)
curl -s -i -X PATCH "http://localhost:3001/api/incidentes/a1000000-0000-4000-8000-000000000004" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ENC_TOKEN" \
  -d '{"estado":"RESUELTO"}'

# Misión de cuadrilla DESPACHADA (INC-H41-QA-001)
curl -s -i -X PATCH "http://localhost:3001/api/incidentes/f4130000-0000-4000-8000-000000000001" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ENC_TOKEN" \
  -d '{"estado":"RESUELTO"}'

# Incidente EN_ATENCION sin misiones tácticas (INC-2026-0009)
curl -s -i -X PATCH "http://localhost:3001/api/incidentes/a1000000-0000-4000-8000-000000000009" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ENC_TOKEN" \
  -d '{"estado":"RESUELTO"}'

# Incidente en estado REPORTADO (INC-2026-0001)
curl -s -i -X PATCH "http://localhost:3001/api/incidentes/a1000000-0000-4000-8000-000000000001" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ENC_TOKEN" \
  -d '{"estado":"RESUELTO"}'

# Incidente ya RESUELTO (INC-2026-0006)
curl -s -i -X PATCH "http://localhost:3001/api/incidentes/a1000000-0000-4000-8000-000000000006" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ENC_TOKEN" \
  -d '{"estado":"RESUELTO"}'

# Incidente cerrado como NO_ABORDABLE (INC-2026-0007)
curl -s -i -X PATCH "http://localhost:3001/api/incidentes/a1000000-0000-4000-8000-000000000007" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ENC_TOKEN" \
  -d '{"estado":"RESUELTO"}'
```

*Respuestas reales observadas:*

```http
HTTP/1.1 409 Conflict
{"message":"No es posible declarar el incidente como RESUELTO: existen misiones tácticas abiertas (MIS-2026-0002 (EN_CURSO)). Todas las misiones deben estar COMPLETADA o CANCELADA.","codigo":"MISIONES_ABIERTAS","details":{"misionesAbiertas":[{"id":"d1000000-0000-4000-8000-000000000002","codigo":"MIS-2026-0002","estado":"EN_CURSO","tipoMision":"ATENCION_CUADRILLA"}]}}

HTTP/1.1 409 Conflict
{"message":"No es posible declarar el incidente como RESUELTO: existen misiones tácticas abiertas (MIS-H41-QA-001 (DESPACHADA)). Todas las misiones deben estar COMPLETADA o CANCELADA.","codigo":"MISIONES_ABIERTAS","details":{"misionesAbiertas":[{"id":"f4140000-0000-4000-8000-000000000001","codigo":"MIS-H41-QA-001","estado":"DESPACHADA","tipoMision":"ATENCION_CUADRILLA"}]}}

HTTP/1.1 409 Conflict
{"message":"No es posible declarar el incidente como RESUELTO: no tiene misiones tácticas asignadas.","codigo":"INCIDENTE_SIN_MISIONES"}

HTTP/1.1 409 Conflict
{"message":"El incidente se encuentra en estado 'REPORTADO'. Solo puede declararse RESUELTO desde EN_ATENCION.","codigo":"TRANSICION_INVALIDA"}

HTTP/1.1 409 Conflict
{"message":"El incidente ya se encuentra en estado RESUELTO.","codigo":"INCIDENTE_YA_RESUELTO"}

HTTP/1.1 409 Conflict
{"message":"El incidente ya se encuentra cerrado como NO_ABORDABLE y no puede declararse RESUELTO.","codigo":"INCIDENTE_CERRADO_NO_ABORDABLE"}
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (CA)

| Criterio de Aceptación (CA) | Alcance en `sgrai-web` | Casos Asociados | Estado QA | Observaciones Técnicas |
|---|---|---|:---:|---|
| **CA-1:** En la columna 'En Atención' del tablero Kanban (`/gestion/centro-incidentes`), debe estar habilitada la acción o arrastre a la columna 'Resuelto'. | Botón **Resolver incidente** en `IncidenteCard` y barra en `IncidenteDetalleDrawer` integrados con `ModalResolverIncidente` y `KanbanBoard`. | `CP-H86-WEB-01`, `CP-H86-WEB-02`, `CP-H86-WEB-03`, `CP-H86-WEB-04`, `BUG-H86-WEB-01`, `BUG-H86-WEB-02`, `BUG-H86-WEB-04`, `BUG-H86-WEB-05` | **PARCIAL / CON DEFECTOS** | Operativo en tarjeta y drawer bajo estado estático, pero bloqueado por 7 conflictos con `origin/develop` (`BUG-H86-WEB-01`), falso positivo en tarjeta al recibir `EN_ATENCION` vía socket (`BUG-H86-WEB-02`) y desviaciones de estándar UI (`BUG-H86-WEB-04`). |
| **CA-2:** Validación estricta en backend: solo transiciona a `RESUELTO` si todas las misiones tácticas están `COMPLETADA` o `CANCELADA`; con misiones abiertas (`EN_CURSO`/`DESPACHADA`) responde `409 Conflict`. | Validación previa en UI (`IncidenteCard`, `IncidenteDetalleDrawer`), llamada a `PATCH /api/incidentes/{id}` y manejo de `409` con detalle `misionesAbiertas` en `incidentesService` y `ModalResolverIncidente`. | `CP-H86-WEB-02`, `CP-H86-WEB-03`, `CP-H86-WEB-05`, `CP-H86-WEB-06`, `CP-H86-WEB-12` | **CUMPLIDO** | Verificado con pruebas unitarias y contra `sgrai-api` vivo (`409` para `EN_CURSO`, `DESPACHADA`, `INCIDENTE_SIN_MISIONES` y estados distintos a `EN_ATENCION`). |
| **CA-3:** Al confirmar la resolución, el incidente transiciona a `incidente.estado = 'RESUELTO'` y registra `fecha_cierre = CURRENT_TIMESTAMP`. | Actualización de estado a `RESUELTO` y `fechaCierre` en `IncidenteDetalleDrawer`, `useIncidentesKanban`, toast de éxito y movimiento de columna en `KanbanBoard`. | `CP-H86-WEB-04`, `CP-H86-WEB-06`, `CP-H86-WEB-07`, `BUG-H86-WEB-04` | **PARCIAL / CON DEFECTOS** | El servicio y el estado en memoria reciben `fechaCierre`, pero `IncidenteDetalleDrawer` / `IncidenteResumenSection` no renderizan `fechaCierre` para incidentes `RESUELTO` (`BUG-H86-WEB-04`). El `200 OK` en cliente se verificó con mocks de servicio (`sgrai-api` vivo no poseía incidentes `EN_ATENCION` elegibles sin mutar semillas). |
| **CA-4:** El sistema debe emitir la notificación WebSocket `incidente:actualizado` (`{ id, codigo, nuevoEstado: 'RESUELTO' }`) hacia todas las salas operativas. | Suscripción a salas `encargado`, `sala:encargados` y `mapa`, transición de columna en `useIncidentesKanban` y resguardo anti-cierre de HU-68. | `CP-H86-WEB-07`, `CP-H86-WEB-08`, `CP-H86-WEB-15`, `BUG-H86-WEB-02` | **PARCIAL / CON DEFECTOS** | La recepción de `RESUELTO` y la no regresión HU-68 aprueban, pero falta propagación de `mision:actualizada` (`CANCELADA`, `EN_CURSO` cuadrilla), actualización de flags al entrar a `EN_ATENCION` y recarga en `IncidenteDetalleDrawer` (`BUG-H86-WEB-02`). |
| **CA-5:** El endpoint `PATCH /api/incidentes/{id}` debe requerir permiso `incidentes:kanban`. | Verificación RBAC en `usePuedeResolverIncidente()`, `IncidenteDetalleDrawer`, manejo de `403` en `incidentesService`, contrato OpenAPI y prueba viva `401`/`403`. | `CP-H86-WEB-02`, `CP-H86-WEB-09`, `CP-H86-WEB-10`, `CP-H86-WEB-11`, `BUG-H86-WEB-03` | **PARCIAL / CON DEFECTOS** | El backend exige `incidentes:kanban` (`401`/`403` verificados en vivo), pero el hook frontend requiere ajuste de política *Fail-Closed* durante hidratación/sesión no autenticada y alineación para `ADMIN` (`BUG-H86-WEB-03`). |
