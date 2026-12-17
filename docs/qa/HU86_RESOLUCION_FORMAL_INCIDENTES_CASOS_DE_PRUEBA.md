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
* `Merge remote-tracking branch 'origin/develop' into feature/H86-resolucion-formal-de-incidentes-resueltos`
* `fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura`

**Fecha de Auditoría Inicial QA:** `13/12/2026 20:45`  
**Fecha de Re-Test Final:** `15/12/2026 15:51`  
**Estado de Certificación QA:** `APROBADO EN RE-TEST — 6 DEFECTOS SUBSANADOS (APTO PARA MERGE A DEVELOP)`

---

## 1. Resumen Ejecutivo de Auditoría Técnica

Durante la auditoría técnica inicial (`13/12/2026 20:45`) sobre la rama `feature/H86-resolucion-formal-de-incidentes-resueltos` de `sgrai-web`, se identificaron **6 defectos reales** (`BUG-H86-WEB-01` Crítico, `BUG-H86-WEB-02` Alto, `BUG-H86-WEB-03` Medio, `BUG-H86-WEB-04` Medio, `BUG-H86-WEB-05` Medio y `BUG-H86-WEB-06` Bajo) que bloqueaban su integración a `develop`.

Tras la integración limpia de `origin/develop` y la remediación aplicada en `fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura` (en coordinación con el backend `fix(incidentes): corregir resolucion HU-86 con misiones rechazadas, OpenAPI y salas de unidades`), el **Re-Test Final (`15/12/2026 15:51`)** confirma la corrección completa de los 6 defectos y la aprobación de los 16 casos de prueba funcionales, de seguridad, de contrato, de tiempo real y de build:

1. **Integración con `origin/develop` y contrato OpenAPI (`BUG-H86-WEB-01` — CORREGIDO):** `git merge-tree --write-tree HEAD origin/develop` finalizó con `0` conflictos y código de salida `0`. Asimismo, `src/types/api-generated.d.ts` regenerado es idéntico línea por línea a la salida en vivo de `openapi-typescript` contra `http://localhost:3001/openapi.json`.
2. **Sincronización en tiempo real de misiones (`BUG-H86-WEB-02` — CORREGIDO):** `useIncidentesKanban.ts` marca `tieneMisionDespachada: true` y `totalMisiones >= 1` al recibir `incidente:actualizado` con `EN_ATENCION` sin `reporteTerreno`, limpia `tieneMisionDespachada` en cierre de cuadrilla y ante `mision:actualizada` `CANCELADA`; `useEncargadoKanbanSocket.ts` propaga `EN_CURSO`/`EN_PROCESO` de cuadrilla y `CANCELADA`; e `IncidenteDetalleDrawer.tsx` recarga silenciosamente ante `EN_ATENCION` sin reporte, escucha `mision:creada` / `mision:asignada`, excluye `RECHAZADA` como bloqueo de misión abierta y propaga `onIncidenteActualizado?.()` tras un `409 Conflict`.
3. **Política RBAC *Fail-Closed* y rol `ADMIN`/`ADMINISTRADOR` (`BUG-H86-WEB-03` — CORREGIDO):** `usePermisosMando.ts` e `IncidenteDetalleDrawer.tsx` habilitan `ADMIN` y `ADMINISTRADOR` junto a `incidentes:kanban`, impiden la caída al perfil simulado cuando existe `AuthContext` sin sesión autenticada y exigen hidratación completa (`isMounted && !cargandoPermisos`) antes de autorizar sesiones simuladas.
4. **Estándar visual, `fechaCierre` y toast único (`BUG-H86-WEB-04` — CORREGIDO):** `ModalResolverIncidente.tsx` migró sus estilos a `ModalResolverIncidente.module.css`, renderiza `<Chip />` con `obtenerVarianteChipEstadoMision()` y estados formateados con `formatearEstado()` en Sentence Case (criterio también aplicado en `IncidenteDetalleDrawer.tsx`), muestra `fechaCierre` en `banner-incidente-resuelto` y `IncidenteResumenSection.tsx` (`resumen-fecha-cierre`), y deduplica el toast de éxito mediante `dedupKey: resolucion-incidente:<id>`.
5. **Cobertura automatizada y estabilidad de suite (`BUG-H86-WEB-05` — CORREGIDO):** Se incorporaron `ModalResolverIncidente.test.tsx` (`4` tests), `7` pruebas de `usePuedeResolverIncidente` en `usePermisosMando.test.tsx`, `1` flujo completo Kanban en `KanbanBoard.h40.test.tsx`, `2` casos de tiempo real en `useIncidentesKanban.test.ts` y `3` escenarios adicionales en `incidentesService.test.ts` sin casts `as unknown as never`. Con `maxWorkers: 4` y `testTimeout: 15000` en `vitest.config.ts`, `npm test` aprobó `200 / 200` archivos (`1604 / 1604` pruebas) en dos corridas limpias consecutivas (`59.16s` y `60.74s`), luego de superar una contención inicial transitoria de `waitFor` en `MisionDetalleModal.test.tsx:2348` (`40/40` en ejecución aislada).
6. **Manual de usuario y activos visuales (`BUG-H86-WEB-06` — CORREGIDO):** `docs/manuals/H86-resolucion-formal-de-incidentes-resueltos.md` referencia el botón real `"Actualizar"`, documenta `ADMIN`/`ADMINISTRADOR` y la regla de misiones `RECHAZADA`, e incrusta `4` capturas almacenadas en `docs/manuals/assets/H86-resolucion-formal-de-incidentes-resueltos/`.

| Métrica de Calidad | Auditoría Inicial (`13/12/2026 20:45`) | Re-Test Final (`15/12/2026 15:51`) | Estado |
| :--- | :--- | :--- | :---: |
| **Total de Ítems en Matriz** | 22 (`6` Defectos + `16` Casos de Prueba) | 22 (`6` Defectos + `16` Casos de Prueba) | **22 Evaluados** |
| **Ítems Aprobados / Corregidos** | 13 / 22 (`59.1%`) | 22 / 22 (`100%`) | **100% Aprobado** |
| **Ítems Fallidos / Abiertos** | 9 / 22 (`6` Bugs `ABIERTO` + `3` TCs `FALLIDO`) | 0 / 22 | **Sin Bloqueantes** |
| **Defectos Abiertos (`ABIERTO`)** | 6 (`1` Crítico, `1` Alto, `3` Medios, `1` Bajo) | 0 | **Todos Subsanados** |
| **Suite Focalizada HU-86 (`vitest run -t`)** | `4` archivos (`16/16` tests passing, `163` saltados) | `7` archivos (`33/33` tests passing en `65.66s`) | **Cumple** |
| **Suite Directa HU-86 (archivos clave)** | `6 / 6` archivos (`103 / 103` tests passing) | `8 / 8` archivos (`158 / 158` tests passing en `5.43s`) | **Cumple** |
| **Suite Global Vitest (`npm test`)** | `166 / 167` archivos (pasó `167/167` con `--maxWorkers=2`) | `200 / 200` archivos (`1604 / 1604` passing en `59.16s` y `60.74s`) | **Cumple** |
| **ESLint (`npm run lint`)** | `0` errores | `0` errores (`Exit code 0`) | **Cumple** |
| **Chequeo de Tipos (`next typegen && tsc --noEmit`)** | `0` errores | `0` errores (tras limpiar caché `.next/` pre-merge) | **Cumple** |
| **Build de Producción (`npm run build`)** | `51 / 51` rutas (`12.4s`; `0` Google Fonts) | `54 / 54` páginas estáticas y rutas (`13.5s`; `0` Google Fonts) | **Cumple** |
| **Sincronización con `origin/develop`** | Desfasada: **7 conflictos** | Fusión limpia (`0` conflictos en `git merge-tree`) | **Cumple** |
| **Validación Viva contra `sgrai-api` (`:3001`)** | Alineado HU-86; `401`/`403`/`400`/`404`/`409` en vivo | Contrato OpenAPI `100%` idéntico; `401`/`403`/`400`/`404`/`409` actualizados en vivo | **Cumple** |

---

## 2. Registro Técnico de Defectos

| ID Defecto | Título y Descripción Técnica del Defecto | Severidad | Archivo(s) Afectado(s) | Fecha Hallazgo | Estado | Fecha Re-Test | Solución / Commit |
|---|---|:---:|---|:---:|:---:|:---:|---|
| `BUG-H86-WEB-01` | **Conflictos de fusión con `origin/develop` (`7` archivos) y contrato OpenAPI desfasado (CORREGIDO):** La rama no integraba cambios de `origin/develop` posteriores al `02/12/2026` y mantenía `src/types/api-generated.d.ts` desactualizado. En Re-Test (`15/12/2026 15:51`), tras integrar `origin/develop`, `git merge-tree --write-tree HEAD origin/develop` retorna árbol limpio con `0` conflictos y `diff -s` contra `http://localhost:3001/openapi.json` resulta `100%` idéntico. | Crítica | `src/components/mando/IncidenteCard.tsx`, `src/components/mando/IncidenteDetalleDrawer.tsx`, `src/components/mando/KanbanBoard.tsx`, `src/components/mando/KanbanColumn.tsx`, `src/components/mando/__tests__/IncidenteCard.test.tsx`, `src/hooks/__tests__/useIncidentesKanban.test.ts`, `src/services/incidentesService.ts`, `src/types/api-generated.d.ts` | 13/12/2026 20:45 | `CORREGIDO` | 15/12/2026 15:51 | fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura |
| `BUG-H86-WEB-02` | **Desincronización en tiempo real de estado de misiones (`EN_ATENCION`, `CANCELADA`, `EN_CURSO` cuadrilla y `409` en drawer) (CORREGIDO):** En Re-Test, `useIncidentesKanban.ts` (líneas 738–859, 1267–1356) marca `tieneMisionDespachada: true` y `totalMisiones >= 1` ante `EN_ATENCION` sin `reporteTerreno`, limpia flags en `esCierreCuadrilla`, `COMPLETADA` y `CANCELADA`; `useEncargadoKanbanSocket.ts` (líneas 847–862) procesa `EN_CURSO`/`EN_PROCESO` de cuadrilla y `CANCELADA`; e `IncidenteDetalleDrawer.tsx` (líneas 336, 373–376, 686–702, 809–833, 1029–1047) recarga ante `EN_ATENCION` sin reporte, escucha `mision:creada`/`mision:asignada`, excluye `RECHAZADA` y ejecuta `onIncidenteActualizado?.()` tras `409`. | Alta | `src/hooks/useIncidentesKanban.ts`, `src/hooks/useEncargadoKanbanSocket.ts`, `src/components/mando/IncidenteDetalleDrawer.tsx`, `src/components/mando/IncidenteCard.tsx` | 13/12/2026 20:45 | `CORREGIDO` | 15/12/2026 15:51 | fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura |
| `BUG-H86-WEB-03` | **Inconsistencia RBAC para `ADMIN` autenticado y fallback de sesión simulada (CORREGIDO):** En Re-Test, `usePermisosMando.ts` (líneas 6–61) aplica política estricta *Fail-Closed* durante `auth.cargando`, impide fallback al usuario simulado cuando existe `AuthContext` no autenticado, exige `isMounted && !cargandoPermisos` en `SimulatedSessionContext` y autoriza `ADMIN`/`ADMINISTRADOR` desde `usePuedeResolverIncidente()` (`permitirAdmin = true`). `IncidenteDetalleDrawer.tsx` (líneas 141–146) alinea `ADMIN`/`ADMINISTRADOR` junto a `incidentes:kanban`. | Media | `src/hooks/usePermisosMando.ts`, `src/components/mando/IncidenteDetalleDrawer.tsx` | 13/12/2026 20:45 | `CORREGIDO` | 15/12/2026 15:51 | fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura |
| `BUG-H86-WEB-04` | **Incumplimiento del estándar visual de `<Chip />`, omisión de CSS Module en modal, `fechaCierre` invisible en `RESUELTO` y toast redundante (CORREGIDO):** En Re-Test, `ModalResolverIncidente.tsx` usa `ModalResolverIncidente.module.css` sin estilos inline, aplica `obtenerVarianteChipEstadoMision()` y `formatearEstado()` en Sentence Case (también aplicado en `IncidenteDetalleDrawer.tsx:1494,1509`); `IncidenteDetalleDrawer.tsx` (líneas 1301–1333) e `IncidenteResumenSection.tsx` (líneas 128–135) renderizan `fechaCierre` en `RESUELTO`; y `ModalResolverIncidente.tsx:105` + `KanbanBoard.tsx:678` deduplican toasts con `dedupKey: resolucion-incidente:<id>`. | Media | `src/components/mando/ModalResolverIncidente.tsx`, `src/components/mando/ModalResolverIncidente.module.css`, `src/components/mando/IncidenteDetalleDrawer.tsx`, `src/components/mando/drawer/IncidenteResumenSection.tsx`, `src/components/mando/KanbanBoard.tsx` | 13/12/2026 20:45 | `CORREGIDO` | 15/12/2026 15:51 | fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura |
| `BUG-H86-WEB-05` | **Brechas de cobertura automatizada HU-86, casts `as unknown as never` y estabilidad de `npm test` (CORREGIDO):** En Re-Test, se añadieron `ModalResolverIncidente.test.tsx` (`4` tests), `usePuedeResolverIncidente` en `usePermisosMando.test.tsx` (`7` tests), flujo Kanban en `KanbanBoard.h40.test.tsx` y `401`/`404`/`INCIDENTE_SIN_MISIONES` en `incidentesService.test.ts` eliminando `as unknown as never`; `vitest.config.ts` fijó `maxWorkers: 4` aprobando `200/200` archivos (`1604/1604` tests) en dos ejecuciones limpias consecutivas de `npm test`. | Media | `src/components/mando/__tests__/ModalResolverIncidente.test.tsx`, `src/hooks/__tests__/usePermisosMando.test.tsx`, `src/services/__tests__/incidentesService.test.ts`, `src/components/mando/__tests__/KanbanBoard.h40.test.tsx`, `src/components/mando/__tests__/KanbanBoard.rechazo.test.tsx`, `vitest.config.ts` | 13/12/2026 20:45 | `CORREGIDO` | 15/12/2026 15:51 | fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura |
| `BUG-H86-WEB-06` | **Manual de usuario H86 sin capturas en `docs/manuals/assets/` y discrepancia de etiqueta UI (CORREGIDO):** En Re-Test, se verificaron las `4` capturas PNG en `docs/manuals/assets/H86-resolucion-formal-de-incidentes-resueltos/` incrustadas en `docs/manuals/H86-resolucion-formal-de-incidentes-resueltos.md` y la corrección de la etiqueta del botón a `"Actualizar"` (línea 199), con `0` emojis detectados por escaneo Unicode. | Baja | `docs/manuals/H86-resolucion-formal-de-incidentes-resueltos.md`, `docs/manuals/assets/H86-resolucion-formal-de-incidentes-resueltos/` | 13/12/2026 20:45 | `CORREGIDO` | 15/12/2026 15:51 | fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura |

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
|---|---|---|---|---|---|---|---|---|---|:---:|:---:|---|
| **BUG-H86-WEB-01** | Integración sin conflictos de `feature/H86-resolucion-formal-de-incidentes-resueltos` con `origin/develop` y regeneración OpenAPI | Integración Git / Contrato | Repositorio | Crítica | Rama `feature/H86-resolucion-formal-de-incidentes-resueltos` comparada frente a `origin/develop`. | `git merge-tree --write-tree HEAD origin/develop` y `openapi-typescript http://localhost:3001/openapi.json` | Fusión limpia (`0` conflictos) y `src/types/api-generated.d.ts` sincronizado con todos los módulos vigentes de `develop`. | Re-Test exitoso: `git merge-tree` retorna código `0` (`0` conflictos) y `diff -s src/types/api-generated.d.ts` frente al esquema en vivo confirma identidad exacta. | CORREGIDO | 13/12/2026 20:45 | 15/12/2026 15:51 | fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura |
| **BUG-H86-WEB-02** | Sincronización WebSocket de misiones al despachar cuadrilla (`EN_ATENCION`), cancelar/aceptar misiones y resolver conflictos `409` en drawer | Tiempo Real / Concurrencia | Hook / Componente | Alta | Tablero Kanban o `IncidenteDetalleDrawer` abierto recibiendo eventos `incidente:actualizado` (`EN_ATENCION`), `mision:actualizada` (`CANCELADA` / `EN_CURSO`), `mision:creada` / `mision:asignada`. | `incidente:actualizado` `{ nuevoEstado: 'EN_ATENCION' }` sin `reporteTerreno`; `mision:actualizada` `{ estado: 'CANCELADA' }`; `409` en `IncidenteDetalleDrawer` | Al pasar a `EN_ATENCION` marca `tieneMisionDespachada: true` y recarga drawer; propaga `CANCELADA` y `EN_CURSO` de cuadrilla; `handleResolucionConflicto` refresca tablero y KPIs. | Re-Test exitoso: `useIncidentesKanban.test.ts` (`40/40`), `useEncargadoKanbanSocket.ts` e `IncidenteDetalleDrawer.tsx` (`50/50`) validan propagación completa de flags, recargas y callback tras `409`. | CORREGIDO | 13/12/2026 20:45 | 15/12/2026 15:51 | fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura |
| **BUG-H86-WEB-03** | Política RBAC *Fail-Closed* y paridad de rol `ADMIN`/`ADMINISTRADOR` en `usePuedeResolverIncidente` e `IncidenteDetalleDrawer` | Seguridad RBAC | Hook / Componente | Media | Evaluación de `usePuedeResolverIncidente()` con `AuthContext` (`ADMIN`, `ADMINISTRADOR`, `ENCARGADO`, no autenticado, cargando) y `SimulatedSessionContext` en hidratación (`isMounted: false`, `cargandoPermisos: true`). | `AuthContext` `{ estaAutenticado: false, cargando: false }`; `{ estaAutenticado: true, rolCodigo: 'ADMIN'/'ADMINISTRADOR', permisos: [] }`; `SimulatedSession` `{ isMounted: false }` | Retorna `false` durante carga, hidratación o ausencia de sesión real, sin caer al perfil simulado, y autoriza `ADMIN`/`ADMINISTRADOR` o permiso `incidentes:kanban`. | Re-Test exitoso: `usePermisosMando.test.tsx` (`11/11`, `7/7` casos nuevos HU-86) e `IncidenteDetalleDrawer.tsx:141-146` cumplen política *Fail-Closed* y simetría RBAC con `sgrai-api`. | CORREGIDO | 13/12/2026 20:45 | 15/12/2026 15:51 | fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura |
| **BUG-H86-WEB-04** | Cumplimiento de estándar `<Chip />`, CSS Modules, visualización de `fechaCierre` en `RESUELTO` y deduplicación de toast | Estándar UI / UX | Componente | Media | `ModalResolverIncidente` con misiones `COMPLETADA`, `CANCELADA` y `RECHAZADA`, incidente `RESUELTO` abierto en `IncidenteDetalleDrawer` y confirmación `200 OK` en `KanbanBoard`. | `misiones = [COMPLETADA, CANCELADA, RECHAZADA]`; incidente `RESUELTO` con `fechaCierre`; confirmación desde tarjeta Kanban | Chips en Sentence Case con `obtenerVarianteChipEstadoMision`, estilos en `ModalResolverIncidente.module.css`, `fechaCierre` visible en detalle `RESUELTO` y toast único tras resolver. | Re-Test exitoso: `ModalResolverIncidente.test.tsx` (`4/4`) verifica variantes `success`/`danger` y Sentence Case; `IncidenteDetalleDrawer` y `IncidenteResumenSection` renderizan `fechaCierre`; `KanbanBoard.h40.test.tsx` verifica toast único (`1`). | CORREGIDO | 13/12/2026 20:45 | 15/12/2026 15:51 | fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura |
| **BUG-H86-WEB-05** | Cobertura automatizada de `ModalResolverIncidente`, `usePuedeResolverIncidente`, `KanbanBoard`, tipado de mocks y estabilidad de `npm test` | Calidad / Pruebas | Suite Unitaria e Integración | Media | Ejecución de `npm test` y auditoría de archivos en `__tests__/` y `vitest.config.ts`. | `npm test`; `npx vitest run` sobre 8 suites HU-86; inspección de `ModalResolverIncidente.test.tsx`, `usePermisosMando.test.tsx`, `incidentesService.test.ts` | Suites dedicadas para modal, hook RBAC y flujo completo en `KanbanBoard`, sin casts `as unknown as never`, y `200/200` suites estables bajo `npm test`. | Re-Test exitoso: `8/8` suites focalizadas (`158/158`), `0` ocurrencias de `as unknown as never`, `maxWorkers: 4` configurado y `200/200` archivos (`1604/1604` pruebas) aprobando en dos corridas limpias de `npm test`. | CORREGIDO | 13/12/2026 20:45 | 15/12/2026 15:51 | fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura |
| **BUG-H86-WEB-06** | Integridad documental del manual `H86-resolucion-formal-de-incidentes-resueltos.md` y capturas en `assets/` | Documentación | Repositorio | Baja | Revisión de `docs/manuals/H86-resolucion-formal-de-incidentes-resueltos.md` y `docs/manuals/assets/H86-resolucion-formal-de-incidentes-resueltos/`. | Inspección visual de capturas en `assets/`, etiquetas UI citadas en el manual y escaneo Unicode | Manual acompañado de capturas válidas en `docs/manuals/assets/H86-resolucion-formal-de-incidentes-resueltos/`, nombre exacto `"Actualizar"` y `0` emojis. | Re-Test exitoso: `4` capturas PNG verificadas en `assets/H86-*` e incrustadas en líneas `106-112`, etiqueta `"Actualizar"` corregida en línea `199` y `0` emojis detectados. | CORREGIDO | 13/12/2026 20:45 | 15/12/2026 15:51 | fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura |
| **CP-H86-WEB-01** | Visibilidad del botón **Resolver incidente** en `IncidenteCard` y aislamiento del evento clic respecto a la tarjeta (CA-1) | Funcional / UX | Componente | Crítica | Tarjeta en columna `EN_ATENCION`, `totalMisiones: 1`, `tieneMisionDespachada: false`, `tieneMisionEnCurso: false`, `puedeResolver: true`. | `incidente = { id, codigo: 'INC-58291045', estado: 'EN_ATENCION', totalMisiones: 1, tieneMisionDespachada: false, tieneMisionEnCurso: false }` | Renderiza botón `"Resolver incidente INC-58291045"` y su clic invoca `onResolver(incidente)` sin propagar a `onClick`. | Verificado en `IncidenteCard.test.tsx` (`31/31` passing en Re-Test): el botón se renderiza, invoca `onResolver` 1 vez con el incidente y `onClick` de tarjeta no se ejecuta. | APROBADO | 13/12/2026 20:45 | 15/12/2026 15:51 | fix(mando): ocultar resolucion en incidentes sin misiones (HU-86) |
| **CP-H86-WEB-02** | Ocultamiento de acción **Resolver incidente** en `IncidenteCard` sin permiso, con misión activa o sin misiones tácticas | Seguridad UI / Regla de Negocio | Componente | Crítica | Tarjeta `EN_ATENCION` evaluada con `puedeResolver: false`, `tieneMisionEnCurso: true`, `tieneMisionDespachada: true` o `totalMisiones: 0`. | Variantes de `IncidenteResumen` (`totalMisiones: 0`; `tieneMisionEnCurso: true`; `puedeResolver: false`) | El botón `"Resolver incidente"` no se renderiza en el DOM en ninguno de los casos restrictivos. | Verificado en `IncidenteCard.test.tsx` (`3/3` casos negativos aprobados tras merge en `IncidenteCard.tsx:101-108`). | APROBADO | 13/12/2026 20:45 | 15/12/2026 15:51 | fix(mando): ocultar resolucion en incidentes sin misiones (HU-86) |
| **CP-H86-WEB-03** | Barra de resolución en `IncidenteDetalleDrawer`: habilitada con misiones cerradas, bloqueada con abiertas y aviso sin misiones | Funcional / Regla de Negocio | Componente | Crítica | Drawer abierto con usuario `ENCARGADO` (`incidentes:kanban`) sobre incidente `EN_ATENCION` en los tres escenarios de misiones. | `misiones = [COMPLETADA]`; `misiones = [EN_CURSO]`; `misiones = []` | Habilita botón y abre modal si todas cerradas; deshabilita enumerando `MIS-2026-0001 (En curso)` si abierta; muestra `aviso-sin-misiones-resolver` sin botón si `misiones = []`. | Verificado en `IncidenteDetalleDrawer.test.tsx` (`50/50` passing en Re-Test, validando etiqueta formateada `MIS-2026-0001 (En curso)`). | APROBADO | 13/12/2026 20:45 | 15/12/2026 15:51 | fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura |
| **CP-H86-WEB-04** | Confirmación exitosa `200 OK` desde `IncidenteDetalleDrawer`, `KanbanBoard` y `ModalResolverIncidente` hacia `RESUELTO` (CA-1 / CA-3) | Funcional / Integración | Componente | Crítica | Incidente `EN_ATENCION` resoluble abierto en `IncidenteDetalleDrawer` o tarjeta `KanbanBoard` y modal confirmado por usuario con `incidentes:kanban`. | Mock `resolverIncidente` -> `{ exito: true, datos: { id, codigo, estado: 'RESUELTO', fechaCierre: '2026-12-01T17:25:00.000Z', actualizadoEn } }` | Actualiza estado a `RESUELTO`, registra/visualiza `fechaCierre`, oculta `barra-resolver-incidente`, emite toast único y mueve tarjeta a columna `RESUELTO`. | Verificado en `IncidenteDetalleDrawer.test.tsx` y `KanbanBoard.h40.test.tsx` (`3/3`): mueve tarjeta a `RESUELTO`, oculta barra e invoca toast único `"Incidente Resuelto"`. | APROBADO | 13/12/2026 20:45 | 15/12/2026 15:51 | fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura |
| **CP-H86-WEB-05** | Manejo de conflicto `409 Conflict` en `ModalResolverIncidente` e `IncidenteDetalleDrawer` con/sin detalle `misionesAbiertas` (CA-2) | Regla de Negocio / Errores | Componente | Crítica | Modal abierto y backend respondiendo `409 Conflict` con `misionesAbiertas` o conflictos de dominio (`INCIDENTE_SIN_MISIONES_EFECTIVAS`, `403`, `404`). | Mock `resolverIncidente` -> `{ exito: false, codigoError: 409, mensaje, misionesAbiertas: [{ codigo: 'MIS-2026-0001', estado: 'EN_CURSO' }] }`; `{ codigoError: 409, misionesAbiertas: [] }`; `403`; `404` | Despliega mensaje del backend en alerta de error, enumera misiones abiertas formateadas cuando existen y ejecuta recarga silenciosa más refresco de tablero (`onConflicto`). | Verificado en `ModalResolverIncidente.test.tsx` (`4/4`) e `IncidenteDetalleDrawer.test.tsx`: bloquea cierre durante envío, renderiza alertas `409`/`403`/`404` y refresca detalle/tablero. | APROBADO | 13/12/2026 20:45 | 15/12/2026 15:51 | fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura |
| **CP-H86-WEB-06** | Contrato DAL `incidentesService.resolverIncidente()`: validación de ID, payload `PATCH`, `401`, `403`, `404`, `409` y error de red | Unitaria / Servicio | Servicio | Crítica | Módulo `src/services/incidentesService.ts` con `apiClient` mockeado en Vitest. | `id = '   '`; `id = 'a1e10000-...'` (`200`, `401`, `403`, `404`, `409` `MISIONES_ABIERTAS` y `409` `INCIDENTE_SIN_MISIONES`, `Network error`) | Retorna `400` local para ID vacío; envía `PATCH /api/incidentes/{id}` con `{ estado: 'RESUELTO' }`; normaliza `estado` de `misionesAbiertas` a mayúsculas y cubre `401`, `403`, `404`, `409` y `500`. | Verificado en `src/services/__tests__/incidentesService.test.ts` (`8/8` tests de `resolverIncidente` aprobados dentro de `18/18` del archivo, sin casts `as unknown as never`). | APROBADO | 13/12/2026 20:45 | 15/12/2026 15:51 | fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura |
| **CP-H86-WEB-07** | Movimiento reactivo de `EN_ATENCION` a `RESUELTO` en `useIncidentesKanban` ante evento WebSocket `incidente:actualizado` (CA-4) | Tiempo Real / WebSocket | Hook | Crítica | Tarjeta `INC-2026-0086` cargada en columna `EN_ATENCION` de `useIncidentesKanban`. | `incidente:actualizado` `{ id: 'inc-h86-1', codigo: 'INC-2026-0086', nuevoEstado: 'RESUELTO', fechaCierre: '2026-12-01T17:25:00Z' }` sin `reporteTerreno` | La tarjeta sale de `EN_ATENCION` (`0`), ingresa a `RESUELTO` (`1`) con `fechaCierre` asignada, ajusta totales de paginación e invoca `onIncidenteActualizadoSocket`. | Verificado en `src/hooks/__tests__/useIncidentesKanban.test.ts` (`40/40` tests aprobados en Re-Test): `EN_ATENCION.length === 0`, `RESUELTO.length === 1`, `fechaCierre` y paginación actualizadas. | APROBADO | 13/12/2026 20:45 | 15/12/2026 15:51 | feat(mando): habilitar resolucion formal de incidentes en Kanban (HU-86) |
| **CP-H86-WEB-08** | No regresión HU-68 en `useIncidentesKanban`: cierre de cuadrilla (`REPORTE_CUADRILLA`) mantiene incidente en `EN_ATENCION` | Regresión / Regla ICS | Hook | Crítica | Tarjeta en columna `EN_ATENCION` recibiendo `incidente:actualizado` con `reporteTerreno.tipoReporte = 'REPORTE_CUADRILLA'`. | `nuevoEstado: 'EN_ATENCION'` (o respaldo `'RESUELTO'`) acompañado de `reporteTerreno` `REPORTE_CUADRILLA` | El incidente permanece en `EN_ATENCION` (`RESUELTO.length === 0`) y marca `faenasCuadrillaCompletadas: true` en espera de resolución formal H86. | Verificado en `src/hooks/__tests__/useIncidentesKanban.test.ts` (`40/40` tests aprobados tras fusión con `origin/develop`). | APROBADO | 13/12/2026 20:45 | 15/12/2026 15:51 | feat(mando): habilitar resolucion formal de incidentes en Kanban (HU-86) |
| **CP-H86-WEB-09** | Paridad total de contrato OpenAPI entre `http://localhost:3001/openapi.json` y `src/types/api-generated.d.ts` | Contrato OpenAPI | Tipos / Integración | Alta | Servicio `sgrai-api` activo en `http://localhost:3001/openapi.json` y cliente `openapi-typescript` ejecutado. | Comparativa completa `diff -s src/types/api-generated.d.ts` contra salida en vivo de `openapi-typescript` | `PATCH /api/incidentes/{id}`, esquemas de resolución y totalidad de endpoints vigentes en `develop` sin divergencias de tipos. | Verificado por `diff -s` contra `http://localhost:3001/openapi.json` en Re-Test: archivos completamente idénticos (`0` diferencias en todo el contrato). | APROBADO | 13/12/2026 20:45 | 15/12/2026 15:51 | fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura |
| **CP-H86-WEB-10** | Validación RBAC en vivo sobre `PATCH /api/incidentes/{id}`: `401 Unauthorized` sin token y `403 Forbidden` sin permiso `incidentes:kanban` (CA-5) | Seguridad RBAC | API Viva | Crítica | `sgrai-api` activo en `http://localhost:3001` y token JWT de `callcenter@valdivia.cl` obtenido vía `POST /api/seguridad/login`. | `PATCH /api/incidentes/a1e10000-0000-4000-8000-000000000004` sin header `Authorization` y con JWT `Call Center`, body `{"estado":"RESUELTO"}` | Responde `401 Unauthorized` sin Bearer y `403 Forbidden` indicando permiso requerido `incidentes:kanban` para rol sin autorización. | Re-verificado en vivo (`15/12/2026`): `401` (`Se requiere cabecera de autenticación Authorization: Bearer <token>.`) y `403` (`No cuenta con el permiso requerido: incidentes:kanban`). | APROBADO | 13/12/2026 20:45 | 15/12/2026 15:51 | feat(mando): habilitar resolucion formal de incidentes en Kanban (HU-86) |
| **CP-H86-WEB-11** | Validación en vivo de entrada y existencia en `PATCH /api/incidentes/{id}`: `400 Bad Request` y `404 Not Found` | Validación / Contrato | API Viva | Alta | `sgrai-api` activo en `http://localhost:3001` y JWT de `encargado@valdivia.cl` con permiso `incidentes:kanban`. | UUID `'no-es-uuid'`; body `{"estado":"VERIFICANDO"}`; UUID inexistente `'00000000-0000-4000-8000-999999999999'` | Responde `400` para UUID o body inválido y `404` cuando el incidente no existe. | Re-verificado en vivo (`15/12/2026`): `400` (`no es un UUID válido`), `400` (`Invalid input: expected "RESUELTO"`) y `404` (`No se encontró ningún incidente con el identificador proporcionado.`). | APROBADO | 13/12/2026 20:45 | 15/12/2026 15:51 | feat(mando): habilitar resolucion formal de incidentes en Kanban (HU-86) |
| **CP-H86-WEB-12** | Validación en vivo de rechazo `409 Conflict` ante misiones abiertas (`EN_CURSO`, `DESPACHADA`), sin misiones y estados inválidos (CA-2) | Regla de Negocio / API | API Viva | Crítica | Incidentes sembrados en `sgrai-api` (`:3001`) con misión `EN_CURSO`, `DESPACHADA`, sin misiones, `REPORTADO`, `RESUELTO` y `NO_ABORDABLE`. | `PATCH /api/incidentes/{id}` `{ "estado": "RESUELTO" }` con JWT `Encargado` sobre 6 casos de conflicto reales | Responde `409 Conflict` con `MISIONES_ABIERTAS` (`details.misionesAbiertas`), `INCIDENTE_SIN_MISIONES`, `TRANSICION_INVALIDA`, `INCIDENTE_YA_RESUELTO` e `INCIDENTE_CERRADO_NO_ABORDABLE`. | Re-verificado en vivo (`15/12/2026`): los 6 escenarios retornaron `409 Conflict` exactos con el mensaje actualizado `"Todas las misiones activas deben estar COMPLETADA o CANCELADA."` y `details.misionesAbiertas`. | APROBADO | 13/12/2026 20:45 | 15/12/2026 15:51 | fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura |
| **CP-H86-WEB-13** | Análisis estático ESLint, chequeo TypeScript, regla de tipografía local y build de producción Next.js | Estático / Build | Repositorio | Alta | Dependencias instaladas en `sgrai-web` y caché `.next/` limpia para generación de tipos Next.js. | `grep -rn "next/font/google" src && npm run lint && npx next typegen && npx tsc --noEmit && npm run build` | `0` imports de Google Fonts, `0` errores ESLint, `0` errores TypeScript y compilación limpia de todas las rutas. | Re-verificado (`15/12/2026`): `GOOGLE_FONTS=OK`; `LINT_EXIT=0`; `tsc --noEmit` con `0` errores; `npm run build` compiló `54/54` páginas estáticas y rutas en `13.5s`. | APROBADO | 13/12/2026 20:45 | 15/12/2026 15:51 | fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura |
| **CP-H86-WEB-14** | Verificación de fusión sin conflictos frente a `origin/develop` | Integración Git | Repositorio | Crítica | Rama `feature/H86-resolucion-formal-de-incidentes-resueltos` frente a `origin/develop`. | `git merge-tree --write-tree HEAD origin/develop` | Árbol de fusión limpio (`0` conflictos) apto para PR en GitHub. | Re-Test exitoso (`15/12/2026 15:51`): `git merge-tree --write-tree` finaliza con código `0` y `0` conflictos en el árbol resultante. | APROBADO | 13/12/2026 20:45 | 15/12/2026 15:51 | fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura |
| **CP-H86-WEB-15** | Coherencia de acciones en vivo ante despacho concurrente hacia `EN_ATENCION`, cancelación de misión y `409` en drawer | Tiempo Real / Concurrencia | Hook / Componente | Alta | `useIncidentesKanban`, `useEncargadoKanbanSocket` e `IncidenteDetalleDrawer` activos recibiendo eventos WS. | `incidente:actualizado` `EN_ATENCION`; `mision:actualizada` `CANCELADA`; `409` en `IncidenteDetalleDrawer` | Tarjeta y drawer bloquean resolución si hay misión `DESPACHADA`, habilitan al cancelar misión y refrescan Kanban tras `409`. | Re-Test exitoso (`15/12/2026 15:51`): casos de regresión `BUG-H86-WEB-02` en `useIncidentesKanban.test.ts` (`40/40`), `useEncargadoKanbanSocket.ts` e `IncidenteDetalleDrawer.tsx` (`50/50`) aprobados. | APROBADO | 13/12/2026 20:45 | 15/12/2026 15:51 | fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura |
| **CP-H86-WEB-16** | Cobertura unitaria/integración dedicada de HU-86 y estabilidad completa de `npm test` sin banderas adicionales | Regresión / Calidad | Suite Global | Media | Ejecución de `npm test` en rama `feature/H86-resolucion-formal-de-incidentes-resueltos` e inspección de cobertura. | `npm test` con `vitest.config.ts` (`maxWorkers: 4`); auditoría de `ModalResolverIncidente.test.tsx`, `usePermisosMando.test.tsx`, `KanbanBoard.h40.test.tsx` | Suite completa aprobada sin flags manuales y tests dedicados para modal, hook RBAC y flujo Kanban. | Re-Test exitoso (`15/12/2026 15:51`): `ModalResolverIncidente.test.tsx` (`4/4`), `usePermisosMando.test.tsx` (`11/11`), `KanbanBoard.h40.test.tsx` (`3/3`) y dos ejecuciones limpias consecutivas de `npm test` aprobando `200/200` archivos (`1604/1604` tests en `59.16s` y `60.74s`). | APROBADO | 13/12/2026 20:45 | 15/12/2026 15:51 | fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura |

---

## 4. Bloque TSV para Hoja de Cálculo

````tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H86-WEB-01	Integración sin conflictos de feature/H86-resolucion-formal-de-incidentes-resueltos con origin/develop y regeneración OpenAPI	Integración Git / Contrato	Repositorio	Crítica	Rama feature/H86-resolucion-formal-de-incidentes-resueltos comparada frente a origin/develop.	git merge-tree --write-tree HEAD origin/develop y openapi-typescript http://localhost:3001/openapi.json	Fusión limpia (0 conflictos) y src/types/api-generated.d.ts sincronizado con todos los módulos vigentes de develop.	Re-Test exitoso: git merge-tree retorna código 0 (0 conflictos) y diff -s src/types/api-generated.d.ts frente al esquema en vivo confirma identidad exacta.	CORREGIDO	13/12/2026 20:45	15/12/2026 15:51	fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura
BUG-H86-WEB-02	Sincronización WebSocket de misiones al despachar cuadrilla (EN_ATENCION), cancelar/aceptar misiones y resolver conflictos 409 en drawer	Tiempo Real / Concurrencia	Hook / Componente	Alta	Tablero Kanban o IncidenteDetalleDrawer abierto recibiendo eventos incidente:actualizado (EN_ATENCION), mision:actualizada (CANCELADA / EN_CURSO), mision:creada / mision:asignada.	incidente:actualizado { nuevoEstado: 'EN_ATENCION' } sin reporteTerreno; mision:actualizada { estado: 'CANCELADA' }; 409 en IncidenteDetalleDrawer	Al pasar a EN_ATENCION marca tieneMisionDespachada: true y recarga drawer; propaga CANCELADA y EN_CURSO de cuadrilla; handleResolucionConflicto refresca tablero y KPIs.	Re-Test exitoso: useIncidentesKanban.test.ts (40/40), useEncargadoKanbanSocket.ts e IncidenteDetalleDrawer.tsx (50/50) validan propagación completa de flags, recargas y callback tras 409.	CORREGIDO	13/12/2026 20:45	15/12/2026 15:51	fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura
BUG-H86-WEB-03	Política RBAC Fail-Closed y paridad de rol ADMIN/ADMINISTRADOR en usePuedeResolverIncidente e IncidenteDetalleDrawer	Seguridad RBAC	Hook / Componente	Media	Evaluación de usePuedeResolverIncidente() con AuthContext (ADMIN, ADMINISTRADOR, ENCARGADO, no autenticado, cargando) y SimulatedSessionContext en hidratación (isMounted: false, cargandoPermisos: true).	AuthContext { estaAutenticado: false, cargando: false }; { estaAutenticado: true, rolCodigo: 'ADMIN'/'ADMINISTRADOR', permisos: [] }; SimulatedSession { isMounted: false }	Retorna false durante carga, hidratación o ausencia de sesión real, sin caer al perfil simulado, y autoriza ADMIN/ADMINISTRADOR o permiso incidentes:kanban.	Re-Test exitoso: usePermisosMando.test.tsx (11/11, 7/7 casos nuevos HU-86) e IncidenteDetalleDrawer.tsx:141-146 cumplen política Fail-Closed y simetría RBAC con sgrai-api.	CORREGIDO	13/12/2026 20:45	15/12/2026 15:51	fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura
BUG-H86-WEB-04	Cumplimiento de estándar Chip, CSS Modules, visualización de fechaCierre en RESUELTO y deduplicación de toast	Estándar UI / UX	Componente	Media	ModalResolverIncidente con misiones COMPLETADA, CANCELADA y RECHAZADA, incidente RESUELTO abierto en IncidenteDetalleDrawer y confirmación 200 OK en KanbanBoard.	misiones = [COMPLETADA, CANCELADA, RECHAZADA]; incidente RESUELTO con fechaCierre; confirmación desde tarjeta Kanban	Chips en Sentence Case con obtenerVarianteChipEstadoMision, estilos en ModalResolverIncidente.module.css, fechaCierre visible en detalle RESUELTO y toast único tras resolver.	Re-Test exitoso: ModalResolverIncidente.test.tsx (4/4) verifica variantes success/danger y Sentence Case; IncidenteDetalleDrawer y IncidenteResumenSection renderizan fechaCierre; KanbanBoard.h40.test.tsx verifica toast único (1).	CORREGIDO	13/12/2026 20:45	15/12/2026 15:51	fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura
BUG-H86-WEB-05	Cobertura automatizada de ModalResolverIncidente, usePuedeResolverIncidente, KanbanBoard, tipado de mocks y estabilidad de npm test	Calidad / Pruebas	Suite Unitaria e Integración	Media	Ejecución de npm test y auditoría de archivos en __tests__/ y vitest.config.ts.	npm test; npx vitest run sobre 8 suites HU-86; inspección de ModalResolverIncidente.test.tsx, usePermisosMando.test.tsx, incidentesService.test.ts	Suites dedicadas para modal, hook RBAC y flujo completo en KanbanBoard, sin casts as unknown as never, y 200/200 suites estables bajo npm test.	Re-Test exitoso: 8/8 suites focalizadas (158/158), 0 ocurrencias de as unknown as never, maxWorkers: 4 configurado y 200/200 archivos (1604/1604 pruebas) aprobando en dos corridas limpias de npm test.	CORREGIDO	13/12/2026 20:45	15/12/2026 15:51	fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura
BUG-H86-WEB-06	Integridad documental del manual H86-resolucion-formal-de-incidentes-resueltos.md y capturas en assets/	Documentación	Repositorio	Baja	Revisión de docs/manuals/H86-resolucion-formal-de-incidentes-resueltos.md y docs/manuals/assets/H86-resolucion-formal-de-incidentes-resueltos/.	Inspección visual de capturas en assets/, etiquetas UI citadas en el manual y escaneo Unicode	Manual acompañado de capturas válidas en docs/manuals/assets/H86-resolucion-formal-de-incidentes-resueltos/, nombre exacto Actualizar y 0 emojis.	Re-Test exitoso: 4 capturas PNG verificadas en assets/H86-* e incrustadas en líneas 106-112, etiqueta Actualizar corregida en línea 199 y 0 emojis detectados.	CORREGIDO	13/12/2026 20:45	15/12/2026 15:51	fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura
CP-H86-WEB-01	Visibilidad del botón Resolver incidente en IncidenteCard y aislamiento del evento clic respecto a la tarjeta (CA-1)	Funcional / UX	Componente	Crítica	Tarjeta en columna EN_ATENCION, totalMisiones: 1, tieneMisionDespachada: false, tieneMisionEnCurso: false, puedeResolver: true.	incidente = { id, codigo: 'INC-58291045', estado: 'EN_ATENCION', totalMisiones: 1, tieneMisionDespachada: false, tieneMisionEnCurso: false }	Renderiza botón "Resolver incidente INC-58291045" y su clic invoca onResolver(incidente) sin propagar a onClick.	Verificado en IncidenteCard.test.tsx (31/31 passing en Re-Test): el botón se renderiza, invoca onResolver 1 vez con el incidente y onClick de tarjeta no se ejecuta.	APROBADO	13/12/2026 20:45	15/12/2026 15:51	fix(mando): ocultar resolucion en incidentes sin misiones (HU-86)
CP-H86-WEB-02	Ocultamiento de acción Resolver incidente en IncidenteCard sin permiso, con misión activa o sin misiones tácticas	Seguridad UI / Regla de Negocio	Componente	Crítica	Tarjeta EN_ATENCION evaluada con puedeResolver: false, tieneMisionEnCurso: true, tieneMisionDespachada: true o totalMisiones: 0.	Variantes de IncidenteResumen (totalMisiones: 0; tieneMisionEnCurso: true; puedeResolver: false)	El botón "Resolver incidente" no se renderiza en el DOM en ninguno de los casos restrictivos.	Verificado en IncidenteCard.test.tsx (3/3 casos negativos aprobados tras merge en IncidenteCard.tsx:101-108).	APROBADO	13/12/2026 20:45	15/12/2026 15:51	fix(mando): ocultar resolucion en incidentes sin misiones (HU-86)
CP-H86-WEB-03	Barra de resolución en IncidenteDetalleDrawer: habilitada con misiones cerradas, bloqueada con abiertas y aviso sin misiones	Funcional / Regla de Negocio	Componente	Crítica	Drawer abierto con usuario ENCARGADO (incidentes:kanban) sobre incidente EN_ATENCION en los tres escenarios de misiones.	misiones = [COMPLETADA]; misiones = [EN_CURSO]; misiones = []	Habilita botón y abre modal si todas cerradas; deshabilita enumerando MIS-2026-0001 (En curso) si abierta; muestra aviso-sin-misiones-resolver sin botón si misiones = [].	Verificado en IncidenteDetalleDrawer.test.tsx (50/50 passing en Re-Test, validando etiqueta formateada MIS-2026-0001 (En curso)).	APROBADO	13/12/2026 20:45	15/12/2026 15:51	fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura
CP-H86-WEB-04	Confirmación exitosa 200 OK desde IncidenteDetalleDrawer, KanbanBoard y ModalResolverIncidente hacia RESUELTO (CA-1 / CA-3)	Funcional / Integración	Componente	Crítica	Incidente EN_ATENCION resoluble abierto en IncidenteDetalleDrawer o tarjeta KanbanBoard y modal confirmado por usuario con incidentes:kanban.	Mock resolverIncidente -> { exito: true, datos: { id, codigo, estado: 'RESUELTO', fechaCierre: '2026-12-01T17:25:00.000Z', actualizadoEn } }	Actualiza estado a RESUELTO, registra/visualiza fechaCierre, oculta barra-resolver-incidente, emite toast único y mueve tarjeta a columna RESUELTO.	Verificado en IncidenteDetalleDrawer.test.tsx y KanbanBoard.h40.test.tsx (3/3): mueve tarjeta a RESUELTO, oculta barra e invoca toast único "Incidente Resuelto".	APROBADO	13/12/2026 20:45	15/12/2026 15:51	fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura
CP-H86-WEB-05	Manejo de conflicto 409 Conflict en ModalResolverIncidente e IncidenteDetalleDrawer con/sin detalle misionesAbiertas (CA-2)	Regla de Negocio / Errores	Componente	Crítica	Modal abierto y backend respondiendo 409 Conflict con misionesAbiertas o conflictos de dominio (INCIDENTE_SIN_MISIONES_EFECTIVAS, 403, 404).	Mock resolverIncidente -> { exito: false, codigoError: 409, mensaje, misionesAbiertas: [{ codigo: 'MIS-2026-0001', estado: 'EN_CURSO' }] }; { codigoError: 409, misionesAbiertas: [] }; 403; 404	Despliega mensaje del backend en alerta de error, enumera misiones abiertas formateadas cuando existen y ejecuta recarga silenciosa más refresco de tablero (onConflicto).	Verificado en ModalResolverIncidente.test.tsx (4/4) e IncidenteDetalleDrawer.test.tsx: bloquea cierre durante envío, renderiza alertas 409/403/404 y refresca detalle/tablero.	APROBADO	13/12/2026 20:45	15/12/2026 15:51	fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura
CP-H86-WEB-06	Contrato DAL incidentesService.resolverIncidente(): validación de ID, payload PATCH, 401, 403, 404, 409 y error de red	Unitaria / Servicio	Servicio	Crítica	Módulo src/services/incidentesService.ts con apiClient mockeado en Vitest.	id = '   '; id = 'a1e10000-...' (200, 401, 403, 404, 409 MISIONES_ABIERTAS y 409 INCIDENTE_SIN_MISIONES, Network error)	Retorna 400 local para ID vacío; envía PATCH /api/incidentes/{id} con { estado: 'RESUELTO' }; normaliza estado de misionesAbiertas a mayúsculas y cubre 401, 403, 404, 409 y 500.	Verificado en src/services/__tests__/incidentesService.test.ts (8/8 tests de resolverIncidente aprobados dentro de 18/18 del archivo, sin casts as unknown as never).	APROBADO	13/12/2026 20:45	15/12/2026 15:51	fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura
CP-H86-WEB-07	Movimiento reactivo de EN_ATENCION a RESUELTO en useIncidentesKanban ante evento WebSocket incidente:actualizado (CA-4)	Tiempo Real / WebSocket	Hook	Crítica	Tarjeta INC-2026-0086 cargada en columna EN_ATENCION de useIncidentesKanban.	incidente:actualizado { id: 'inc-h86-1', codigo: 'INC-2026-0086', nuevoEstado: 'RESUELTO', fechaCierre: '2026-12-01T17:25:00Z' } sin reporteTerreno	La tarjeta sale de EN_ATENCION (0), ingresa a RESUELTO (1) con fechaCierre asignada, ajusta totales de paginación e invoca onIncidenteActualizadoSocket.	Verificado en src/hooks/__tests__/useIncidentesKanban.test.ts (40/40 tests aprobados en Re-Test): EN_ATENCION.length === 0, RESUELTO.length === 1, fechaCierre y paginación actualizadas.	APROBADO	13/12/2026 20:45	15/12/2026 15:51	feat(mando): habilitar resolucion formal de incidentes en Kanban (HU-86)
CP-H86-WEB-08	No regresión HU-68 en useIncidentesKanban: cierre de cuadrilla (REPORTE_CUADRILLA) mantiene incidente en EN_ATENCION	Regresión / Regla ICS	Hook	Crítica	Tarjeta en columna EN_ATENCION recibiendo incidente:actualizado con reporteTerreno.tipoReporte = 'REPORTE_CUADRILLA'.	nuevoEstado: 'EN_ATENCION' (o respaldo 'RESUELTO') acompañado de reporteTerreno REPORTE_CUADRILLA	El incidente permanece en EN_ATENCION (RESUELTO.length === 0) y marca faenasCuadrillaCompletadas: true en espera de resolución formal H86.	Verificado en src/hooks/__tests__/useIncidentesKanban.test.ts (40/40 tests aprobados tras fusión con origin/develop).	APROBADO	13/12/2026 20:45	15/12/2026 15:51	feat(mando): habilitar resolucion formal de incidentes en Kanban (HU-86)
CP-H86-WEB-09	Paridad total de contrato OpenAPI entre http://localhost:3001/openapi.json y src/types/api-generated.d.ts	Contrato OpenAPI	Tipos / Integración	Alta	Servicio sgrai-api activo en http://localhost:3001/openapi.json y cliente openapi-typescript ejecutado.	Comparativa completa diff -s src/types/api-generated.d.ts contra salida en vivo de openapi-typescript	PATCH /api/incidentes/{id}, esquemas de resolución y totalidad de endpoints vigentes en develop sin divergencias de tipos.	Verificado por diff -s contra http://localhost:3001/openapi.json en Re-Test: archivos completamente idénticos (0 diferencias en todo el contrato).	APROBADO	13/12/2026 20:45	15/12/2026 15:51	fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura
CP-H86-WEB-10	Validación RBAC en vivo sobre PATCH /api/incidentes/{id}: 401 Unauthorized sin token y 403 Forbidden sin permiso incidentes:kanban (CA-5)	Seguridad RBAC	API Viva	Crítica	sgrai-api activo en http://localhost:3001 y token JWT de callcenter@valdivia.cl obtenido vía POST /api/seguridad/login.	PATCH /api/incidentes/a1e10000-0000-4000-8000-000000000004 sin header Authorization y con JWT Call Center, body {"estado":"RESUELTO"}	Responde 401 Unauthorized sin Bearer y 403 Forbidden indicando permiso requerido incidentes:kanban para rol sin autorización.	Re-verificado en vivo (15/12/2026): 401 (Se requiere cabecera de autenticación Authorization: Bearer <token>.) y 403 (No cuenta con el permiso requerido: incidentes:kanban).	APROBADO	13/12/2026 20:45	15/12/2026 15:51	feat(mando): habilitar resolucion formal de incidentes en Kanban (HU-86)
CP-H86-WEB-11	Validación en vivo de entrada y existencia en PATCH /api/incidentes/{id}: 400 Bad Request y 404 Not Found	Validación / Contrato	API Viva	Alta	sgrai-api activo en http://localhost:3001 y JWT de encargado@valdivia.cl con permiso incidentes:kanban.	UUID 'no-es-uuid'; body {"estado":"VERIFICANDO"}; UUID inexistente '00000000-0000-4000-8000-999999999999'	Responde 400 para UUID o body inválido y 404 cuando el incidente no existe.	Re-verificado en vivo (15/12/2026): 400 (no es un UUID válido), 400 (Invalid input: expected "RESUELTO") y 404 (No se encontró ningún incidente con el identificador proporcionado.).	APROBADO	13/12/2026 20:45	15/12/2026 15:51	feat(mando): habilitar resolucion formal de incidentes en Kanban (HU-86)
CP-H86-WEB-12	Validación en vivo de rechazo 409 Conflict ante misiones abiertas (EN_CURSO, DESPACHADA), sin misiones y estados inválidos (CA-2)	Regla de Negocio / API	API Viva	Crítica	Incidentes sembrados en sgrai-api (:3001) con misión EN_CURSO, DESPACHADA, sin misiones, REPORTADO, RESUELTO y NO_ABORDABLE.	PATCH /api/incidentes/{id} { "estado": "RESUELTO" } con JWT Encargado sobre 6 casos de conflicto reales	Responde 409 Conflict con MISIONES_ABIERTAS (details.misionesAbiertas), INCIDENTE_SIN_MISIONES, TRANSICION_INVALIDA, INCIDENTE_YA_RESUELTO e INCIDENTE_CERRADO_NO_ABORDABLE.	Re-verificado en vivo (15/12/2026): los 6 escenarios retornaron 409 Conflict exactos con el mensaje actualizado "Todas las misiones activas deben estar COMPLETADA o CANCELADA." y details.misionesAbiertas.	APROBADO	13/12/2026 20:45	15/12/2026 15:51	fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura
CP-H86-WEB-13	Análisis estático ESLint, chequeo TypeScript, regla de tipografía local y build de producción Next.js	Estático / Build	Repositorio	Alta	Dependencias instaladas en sgrai-web y caché .next/ limpia para generación de tipos Next.js.	grep -rn "next/font/google" src && npm run lint && npx next typegen && npx tsc --noEmit && npm run build	0 imports de Google Fonts, 0 errores ESLint, 0 errores TypeScript y compilación limpia de todas las rutas.	Re-verificado (15/12/2026): GOOGLE_FONTS=OK; LINT_EXIT=0; tsc --noEmit con 0 errores; npm run build compiló 54/54 páginas estáticas y rutas en 13.5s.	APROBADO	13/12/2026 20:45	15/12/2026 15:51	fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura
CP-H86-WEB-14	Verificación de fusión sin conflictos frente a origin/develop	Integración Git	Repositorio	Crítica	Rama feature/H86-resolucion-formal-de-incidentes-resueltos frente a origin/develop.	git merge-tree --write-tree HEAD origin/develop	Árbol de fusión limpio (0 conflictos) apto para PR en GitHub.	Re-Test exitoso (15/12/2026 15:51): git merge-tree --write-tree finaliza con código 0 y 0 conflictos en el árbol resultante.	APROBADO	13/12/2026 20:45	15/12/2026 15:51	fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura
CP-H86-WEB-15	Coherencia de acciones en vivo ante despacho concurrente hacia EN_ATENCION, cancelación de misión y 409 en drawer	Tiempo Real / Concurrencia	Hook / Componente	Alta	useIncidentesKanban, useEncargadoKanbanSocket e IncidenteDetalleDrawer activos recibiendo eventos WS.	incidente:actualizado EN_ATENCION; mision:actualizada CANCELADA; 409 en IncidenteDetalleDrawer	Tarjeta y drawer bloquean resolución si hay misión DESPACHADA, habilitan al cancelar misión y refrescan Kanban tras 409.	Re-Test exitoso (15/12/2026 15:51): casos de regresión BUG-H86-WEB-02 en useIncidentesKanban.test.ts (40/40), useEncargadoKanbanSocket.ts e IncidenteDetalleDrawer.tsx (50/50) aprobados.	APROBADO	13/12/2026 20:45	15/12/2026 15:51	fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura
CP-H86-WEB-16	Cobertura unitaria/integración dedicada de HU-86 y estabilidad completa de npm test sin banderas adicionales	Regresión / Calidad	Suite Global	Media	Ejecución de npm test en rama feature/H86-resolucion-formal-de-incidentes-resueltos e inspección de cobertura.	npm test con vitest.config.ts (maxWorkers: 4); auditoría de ModalResolverIncidente.test.tsx, usePermisosMando.test.tsx, KanbanBoard.h40.test.tsx	Suite completa aprobada sin flags manuales y tests dedicados para modal, hook RBAC y flujo Kanban.	Re-Test exitoso (15/12/2026 15:51): ModalResolverIncidente.test.tsx (4/4), usePermisosMando.test.tsx (11/11), KanbanBoard.h40.test.tsx (3/3) y dos ejecuciones limpias consecutivas de npm test aprobando 200/200 archivos (1604/1604 tests en 59.16s y 60.74s).	APROBADO	13/12/2026 20:45	15/12/2026 15:51	fix(mando): completar HU-86 en tiempo real, RBAC, UI y cobertura
````

---

## 5. Guía de Ejecución Paso a Paso y Evidencias Técnicas Replicables

### 5.1. Ejecución de Pruebas Automatizadas (Vitest — Re-Test `15/12/2026`)

1. **Filtro directo de casos HU-86 (`npx vitest run -t`):**

```bash
npx vitest run -t "HU-86|H86|resolverIncidente"
```

*Resultado observado (`15/12/2026`):*

```text
 ✓ src/hooks/__tests__/useIncidentesKanban.test.ts (40 tests | 37 skipped) 177ms
 ✓ src/hooks/__tests__/usePermisosMando.test.tsx (11 tests | 4 skipped) 40ms
 ✓ src/services/__tests__/incidentesService.test.ts (18 tests | 10 skipped) 15ms
 ✓ src/components/mando/__tests__/IncidenteCard.test.tsx (31 tests | 27 skipped) 177ms
 ✓ src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx (50 tests | 44 skipped) 558ms
 ✓ src/components/mando/__tests__/KanbanBoard.h40.test.tsx (3 tests | 2 skipped) 405ms
 ✓ src/components/mando/__tests__/ModalResolverIncidente.test.tsx (4 tests) 306ms

 Test Files  7 passed | 193 skipped (200)
      Tests  33 passed | 1571 skipped (1604)
   Duration  65.66s
```

2. **Ejecución directa de las suites clave de Centro de Mando, servicio y permisos:**

```bash
npx vitest run \
  src/services/__tests__/incidentesService.test.ts \
  src/components/mando/__tests__/IncidenteCard.test.tsx \
  src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx \
  src/components/mando/__tests__/ModalResolverIncidente.test.tsx \
  src/components/mando/__tests__/KanbanBoard.h40.test.tsx \
  src/components/mando/__tests__/KanbanBoard.rechazo.test.tsx \
  src/hooks/__tests__/useIncidentesKanban.test.ts \
  src/hooks/__tests__/usePermisosMando.test.tsx
```

*Resultado observado (`15/12/2026`):*

```text
 ✓ src/components/mando/__tests__/ModalResolverIncidente.test.tsx (4 tests) 306ms
 ✓ src/components/mando/__tests__/KanbanBoard.h40.test.tsx (3 tests) 1223ms
 ✓ src/components/mando/__tests__/IncidenteCard.test.tsx (31 tests) 572ms
 ✓ src/hooks/__tests__/useIncidentesKanban.test.ts (40 tests) 2312ms
 ✓ src/services/__tests__/incidentesService.test.ts (18 tests) 11ms
 ✓ src/hooks/__tests__/usePermisosMando.test.tsx (11 tests) 29ms
 ✓ src/components/mando/__tests__/KanbanBoard.rechazo.test.tsx (1 test) 171ms
 ✓ src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx (50 tests) 3647ms

 Test Files  8 passed (8)
      Tests  158 passed (158)
   Duration  5.43s
```

3. **Suite completa del repositorio (`npm test`):**

```bash
npm test
```

*Resultado observado (`15/12/2026`, con `maxWorkers: 4` y `testTimeout: 15000` en `vitest.config.ts`):*

```text
 Test Files  200 passed (200)
      Tests  1604 passed (1604)
   Duration  59.16s (primera corrida limpia) / 60.74s (segunda corrida de verificación)
```

*(Nota operativa: una ejecución preliminar bajo carga simultánea de procesos registró un fallo puntual por timeout de `waitFor` en `MisionDetalleModal.test.tsx:2348` fuera del alcance de HU-86; dicha suite aprobó `40/40` en `4.47s` aislada y `200/200` archivos en las dos ejecuciones limpias consecutivas de `npm test`.)*

---

### 5.2. Verificación Estática, Build de Producción y Estado Git (`BUG-H86-WEB-01`)

```bash
grep -rn "next/font/google" src || echo "GOOGLE_FONTS=OK"
npm run lint
rm -rf .next && npx next typegen && npx tsc --noEmit
npm run build
git fetch origin develop
git merge-tree --write-tree HEAD origin/develop
```

*Resultados observados (`15/12/2026`):*

```text
GOOGLE_FONTS=OK
npm run lint                         -> Exit code 0 (0 errores)
npx next typegen && npx tsc --noEmit -> ✓ Types generated successfully; Exit code 0 (0 errores)
npm run build                        -> ✓ Compiled successfully in 13.5s; Generating static pages (54/54) in 1071ms
git merge-tree --write-tree          -> Exit code 0 (0 conflictos; árbol limpio frente a origin/develop)
```

---

### 5.3. Verificación de Paridad OpenAPI y Pruebas cURL Reales contra `sgrai-api` (`http://localhost:3001`)

1. **Comparación íntegra del contrato OpenAPI en vivo (`CP-H86-WEB-09`):**

```bash
npx openapi-typescript http://localhost:3001/openapi.json -o /tmp/api-live-retest.d.ts
diff -s src/types/api-generated.d.ts /tmp/api-live-retest.d.ts
```

*Salida observada:*

```text
Los archivos src/types/api-generated.d.ts y /tmp/api-live-retest.d.ts son idénticos
```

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

*Respuesta real observada (`15/12/2026`):*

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

*Respuesta real observada (`15/12/2026`):*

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

*Respuestas reales observadas (`15/12/2026`):*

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

*Respuestas reales observadas (`15/12/2026`):*

```http
HTTP/1.1 409 Conflict
{"message":"No es posible declarar el incidente como RESUELTO: existen misiones tácticas abiertas (MIS-2026-0002 (EN_CURSO)). Todas las misiones activas deben estar COMPLETADA o CANCELADA.","codigo":"MISIONES_ABIERTAS","details":{"misionesAbiertas":[{"id":"d1000000-0000-4000-8000-000000000002","codigo":"MIS-2026-0002","estado":"EN_CURSO","tipoMision":"ATENCION_CUADRILLA"}]}}

HTTP/1.1 409 Conflict
{"message":"No es posible declarar el incidente como RESUELTO: existen misiones tácticas abiertas (MIS-H41-QA-001 (DESPACHADA)). Todas las misiones activas deben estar COMPLETADA o CANCELADA.","codigo":"MISIONES_ABIERTAS","details":{"misionesAbiertas":[{"id":"f4140000-0000-4000-8000-000000000001","codigo":"MIS-H41-QA-001","estado":"DESPACHADA","tipoMision":"ATENCION_CUADRILLA"}]}}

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
| **CA-1:** En la columna 'En Atención' del tablero Kanban (`/gestion/centro-incidentes`), debe estar habilitada la acción o arrastre a la columna 'Resuelto'. | Botón **Resolver incidente** en `IncidenteCard` y barra en `IncidenteDetalleDrawer` integrados con `ModalResolverIncidente` (`ModalResolverIncidente.module.css`) y `KanbanBoard`. | `CP-H86-WEB-01`, `CP-H86-WEB-02`, `CP-H86-WEB-03`, `CP-H86-WEB-04`, `CP-H86-WEB-14`, `CP-H86-WEB-16`, `BUG-H86-WEB-01`, `BUG-H86-WEB-04`, `BUG-H86-WEB-05`, `BUG-H86-WEB-06` | **CUMPLIDO** | Verificado en tarjeta, drawer y tablero `KanbanBoard` con fusión limpia frente a `origin/develop`, CSS Modules, chips Sentence Case, manual con capturas y pruebas unitarias/integración aprobando al `100%`. |
| **CA-2:** Validación estricta en backend: solo transiciona a `RESUELTO` si todas las misiones tácticas están `COMPLETADA` o `CANCELADA`; con misiones abiertas (`EN_CURSO`/`DESPACHADA`) responde `409 Conflict`. | Validación previa en UI (`IncidenteCard`, `IncidenteDetalleDrawer`), exclusión de históricas `RECHAZADA` como bloqueo de apertura en UI, llamada a `PATCH /api/incidentes/{id}` y manejo de `409` con/sin `misionesAbiertas` en `incidentesService` y `ModalResolverIncidente`. | `CP-H86-WEB-02`, `CP-H86-WEB-03`, `CP-H86-WEB-05`, `CP-H86-WEB-06`, `CP-H86-WEB-12` | **CUMPLIDO** | Verificado en `ModalResolverIncidente.test.tsx`, `incidentesService.test.ts` y contra `sgrai-api` vivo (`409` para `EN_CURSO`, `DESPACHADA`, `INCIDENTE_SIN_MISIONES` y transiciones inválidas). |
| **CA-3:** Al confirmar la resolución, el incidente transiciona a `incidente.estado = 'RESUELTO'` y registra `fecha_cierre = CURRENT_TIMESTAMP`. | Actualización de estado a `RESUELTO`, renderizado de `fechaCierre` en `banner-incidente-resuelto` y `IncidenteResumenSection` (`resumen-fecha-cierre`), toast único (`dedupKey`) y movimiento a columna `RESUELTO` en `KanbanBoard`. | `CP-H86-WEB-04`, `CP-H86-WEB-06`, `CP-H86-WEB-07`, `BUG-H86-WEB-04` | **CUMPLIDO** | Verificado en `IncidenteDetalleDrawer.test.tsx`, `KanbanBoard.h40.test.tsx`, `useIncidentesKanban.test.ts` y `incidentesService.test.ts`. |
| **CA-4:** El sistema debe emitir la notificación WebSocket `incidente:actualizado` (`{ id, codigo, nuevoEstado: 'RESUELTO' }`) hacia todas las salas operativas. | Suscripción a salas `encargado`, `sala:encargados` y `mapa`, sincronización de `tieneMisionDespachada`/`totalMisiones`/`CANCELADA`/`EN_CURSO` cuadrilla/`mision:creada`/`mision:asignada`, transición a `RESUELTO` y resguardo HU-68. | `CP-H86-WEB-07`, `CP-H86-WEB-08`, `CP-H86-WEB-15`, `BUG-H86-WEB-02` | **CUMPLIDO** | Verificado con `useIncidentesKanban.test.ts` (`40/40`), `useEncargadoKanbanSocket.ts` e `IncidenteDetalleDrawer.tsx` (`50/50`), sin regresiones sobre HU-68. |
| **CA-5:** El endpoint `PATCH /api/incidentes/{id}` debe requerir permiso `incidentes:kanban`. | Verificación RBAC *Fail-Closed* con soporte `ADMIN`/`ADMINISTRADOR` en `usePuedeResolverIncidente()` e `IncidenteDetalleDrawer`, manejo de `401`/`403` en `incidentesService`, contrato OpenAPI idéntico y prueba viva. | `CP-H86-WEB-02`, `CP-H86-WEB-09`, `CP-H86-WEB-10`, `CP-H86-WEB-11`, `BUG-H86-WEB-03` | **CUMPLIDO** | Verificado en `usePermisosMando.test.tsx` (`7/7` casos HU-86), paridad `openapi.json` (`diff -s` idéntico) y `401`/`403` reales contra `sgrai-api`. |
