# Informe de Auditoría Técnica y Matriz de Casos de Prueba (QA): HU-24 — Historial de Misiones Finalizadas e Informes Técnicos

> **Documento Oficial de Aseguramiento de Calidad (QA) — Frontend Web**  
> **Proyecto:** Sistema de Gestión de Recursos para Atención de Incidentes (SGRAI) — Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia.  
> **Módulo:** Centro de Mando Operativo / Historial de Misiones Finalizadas (`sgrai-web` — `/gestion/centro-incidentes`, `HistorialMisionesView`, `MisionDetalleModal`, `MisionReportesSection`).  
> **Historia de Usuario:** HU-24 (Issue `#60`) — *"Como Encargado Quiero consultar el historial de misiones finalizadas y sus informes técnicos de terreno completos Para evaluar el resultado de las intervenciones, verificar los daños constatados y definir las acciones de seguimiento o derivación social requeridas."*  
> **Desarrollador Asignado:** Jonaju1  
> **Equipo Auditor:** Aseguramiento de Calidad (QA) — Proyecto SGRAI  
> **Servicio Web Auditado:** `sgrai-web` (Next.js 16.3.4 + React 19.2.8 + TypeScript 5 + Vitest v3.2.7 + Testing Library + CSS Modules).  
> **Rama Git Evaluada:** `feature/h24-historial-misiones-informes`  
> **Commits Evaluados (`sgrai-web`):**  
> * `chore(types): regenerar contrato OpenAPI para historial H24`  
> * `feat(mando): agregar historial de misiones finalizadas con filtros de cierre`  
> * `feat(mando): mostrar alerta social y campos del informe final H24`  
> * `docs(h24): documentar historial de misiones e informes técnicos`  
> * `docs(qa): documentar casos de prueba`  
> * `merge: integrar develop y resolver observaciones QA de historial H24`  
> **Commits Evaluados (`sgrai-api`, verificación contractual cruzada):**  
> * `feat(misiones): ampliar listado con evaluador y filtros de cierre H24`  
> * `feat(misiones): exigir permiso misiones:leer con compatibilidad de terreno`  
> * `docs(misiones): documentar historial H24 e informes de terreno`  
> * `docs(qa): actualizar casos de prueba`  
> * `merge: integrar develop y corregir listado de misiones H24`  
> **Fecha de Ejecución Inicial QA:** 17/12/2026 23:40 (`America/Santiago`).  
> **Fecha de Re-Test QA:** 18/12/2026 11:40 (`America/Santiago`).  
> **Estado de Certificación QA:** **APROBADO EN RE-TEST — `5/5` DEFECTOS CORREGIDOS (`25/25` CASOS EJECUTABLES APROBADOS; `1` CASO E2E BLOQUEADO POR ENTORNO LOCAL `:3001` FUERA DE LÍNEA)**

---

## 1. Resumen Ejecutivo de Pruebas

Tras la ronda inicial del 17/12/2026 23:40 (donde se levantaron `5` defectos bloqueantes: `BUG-H24-WEB-01` a `BUG-H24-WEB-05`), el desarrollador ejecutó la integración de `origin/develop` junto con las correcciones funcionales, de seguridad RBAC, validación de fechas, despliegue de informes de cuadrilla (`REPORTE_CUADRILLA`), documentación ilustrada y pruebas automatizadas en la rama `feature/h24-historial-misiones-informes`.

Durante el **Re-Test del 18/12/2026 11:40**, se verificaron las `5` correcciones directamente sobre el código actualizado, confirmando `0` commits pendientes ni conflictos frente a `origin/develop`, `0` errores en ESLint, TypeScript (`next typegen && tsc --noEmit`) y build productivo (`next build --webpack` con `56/56` rutas), aprobación íntegra de las pruebas focalizadas (`10/10` archivos, `120/120` tests), patrón H24 (`22/22` tests ejecutados en `8` archivos), suite global de `sgrai-web` (`225/225` archivos, `1858/1858` tests) y verificación cruzada de contratos en `sgrai-api` (`5/5` archivos, `51/51` tests). El caso en vivo contra `http://localhost:3001` permanece `BLOQUEADO` únicamente por indisponibilidad del servidor local durante la ventana de ejecución (`HTTP 000`).

| Métrica | Auditoría Inicial (17/12/2026) | Re-Test Final (18/12/2026) | Observaciones Técnicas |
|---|:---:|:---:|---|
| **Total de Casos Evaluados** | **26** | **26** | `5` Defectos (`BUG-H24-WEB-01` a `BUG-H24-WEB-05`) + `16` Casos Web + `4` Casos Contrato/Backend + `1` Caso E2E HTTP |
| **Casos Aprobados (`APROBADO`)** | **15** | **20** | `16/16` casos funcionales/RBAC/UI Web + `4/4` casos contractuales/RBAC verificados en Vitest (`sgrai-api` y `sgrai-web`) |
| **Defectos Corregidos (`CORREGIDO`)** | **0** | **5** | `1` Crítico (`BUG-H24-WEB-01`), `3` Altos (`BUG-H24-WEB-02` a `04`), `1` Medio (`BUG-H24-WEB-05`) verificados |
| **Defectos Abiertos (`ABIERTO`)** | **5** | **0** | Sin defectos abiertos pendientes de código o documentación |
| **Casos Fallidos (`FALLIDO`)** | **5** | **0** | `CP-H24-WEB-02`, `CP-H24-WEB-06`, `CP-H24-WEB-08`, `CP-H24-WEB-13` y `CP-H24-WEB-16` re-ejecutados en verde |
| **Casos Bloqueados (`BLOQUEADO`)** | **1** | **1** | `CP-H24-E2E-01` bloqueado por servidor local `sgrai-api` (`http://localhost:3001`) apagado (`HTTP 000`) |
| **Tasa de Aprobación (% Pass Ejecutables)** | **60.0%** | **100.0%** | `25 / 25` ítems ejecutables aprobados/corregidos (`96.2%` sobre `26` incluyendo el bloqueo de entorno `:3001`) |
| **Integración Gitflow (`origin/develop`)** | **NO APTO (`12` conflictos)** | **APTO (`0` conflictos)** | `0	6` respecto a `origin/develop`; `git merge-tree --write-tree origin/develop HEAD` finaliza con `exit 0` (también limpio en `sgrai-api`: `0	5`) |
| **Análisis Estático (`npm run lint`)** | **0 errores** | **0 errores** | ESLint limpio, `OK: sin Google Fonts`, `0` emojis en componentes/manuales y esquinas planas (`border-radius: 0px`) |
| **Chequeo de Tipos (`npx tsc --noEmit`)** | **0 errores** | **0 errores** | Compilación TypeScript limpia (`exit code 0`) tras `npx next typegen` |
| **Build de Producción (`npm run build`)** | **Exit 0 (`53/53`)** | **Exit 0 (`56/56`)** | `next build --webpack` (`Next.js 16.3.4`) genera `56/56` rutas estáticas/dinámicas sin errores |
| **Suite Focalizada Mando/H24 (10 archivos)** | `85/85` (`8` archivos) | **120/120 pass** | `10/10` archivos en `7.54s` (`HistorialMisionesView` 7, `KanbanBoard.h24` 3, `MisionDetalleModal` 43, `misionesService` 22, `useMisiones` 8, `usePermisosMando` 13, `KanbanViewSwitcher` 8, `KanbanBoard.h40` 3, `KanbanBoard.rechazo` 1, `GestionComponents` 12) |
| **Suite Filtrada `-t "H24"`** | `13/13` (`6` archivos) | **22/22 pass** | `8` archivos con coincidencias ejecutadas (`22 passed | 1836 skipped` de `225` archivos) en `46.24s` |
| **Suite Global (`npm test`)** | `1554/1554` (`194` archivos) | **1858/1858 pass** | `225/225` archivos aprobados en ejecución limpia standalone (`64.16s`) |
| **Verificación Unitaria Backend (`sgrai-api`)** | `38/38` (`4` archivos) | **51/51 pass** | `5/5` archivos (`mision-listado.test.ts` 11, `mision-listado.repository.test.ts` 6, `route.test.ts` 21, `mision.service.test.ts` 12, `openapi.json/__tests__/route.test.ts` 1) en `1.58s` |

---

## 2. Registro Técnico de Defectos Detectados

| ID Defecto | Descripción Técnica del Defecto | Severidad | Módulo / Archivo Afectado | Fecha Detección | Estado | Fecha Re-Test | Solución / Commit |
|---|---|:---:|---|:---:|:---:|:---:|---|
| `BUG-H24-WEB-01` | **Desfase severo con `origin/develop` (93 commits atrás), 12 conflictos reales de fusión y colisión de firma en `useMisiones` (`UseMisionesOptions` vs `filtrosIniciales`).** | Crítica | `src/hooks/useMisiones.ts`, `src/hooks/useHistorialMisiones.ts`, `src/services/misionesService.ts`, `src/components/mando/KanbanBoard.tsx`, `src/components/mando/KanbanViewSwitcher.tsx`, `src/components/mando/mision/MisionDetalleModal.tsx`, `src/hooks/usePermisosMando.ts`, `src/types/api-generated.d.ts` | 17/12/2026 23:40 | `CORREGIDO` | 18/12/2026 11:40 | merge: integrar develop y resolver observaciones QA de historial H24 |
| `BUG-H24-WEB-02` | **Fallas de control de acceso RBAC: redirección silenciosa en `?vista=historial` sin `misiones:leer` (impidiendo ver `Acceso Restringido`), exposición sin guardias del botón `"Ver incidente y derivar (H25)"` y omisión de `misiones:leer` en `GestionModulosGrid`.** | Alta | `src/components/mando/KanbanBoard.tsx`, `src/components/mando/mision/MisionDetalleModal.tsx`, `src/components/gestion/GestionModulosGrid.tsx` | 17/12/2026 23:40 | `CORREGIDO` | 18/12/2026 11:40 | merge: integrar develop y resolver observaciones QA de historial H24 |
| `BUG-H24-WEB-03` | **Ausencia de validación preventiva de rango de fechas en UI, descarte del mensaje `400 Bad Request` del backend, despliegue simultáneo de resultados obsoletos bajo el error, omisión del filtro transversal de delegación (`GEMINI.md § 5`) y duplicidad del botón `"Actualizar"`.** | Alta | `src/components/mando/historial/HistorialMisionesFiltros.tsx`, `src/components/mando/historial/HistorialMisionesView.tsx`, `src/hooks/useMisiones.ts`, `src/services/misionesService.ts` | 17/12/2026 23:40 | `CORREGIDO` | 18/12/2026 11:40 | merge: integrar develop y resolver observaciones QA de historial H24 |
| `BUG-H24-WEB-04` | **Omisión del campo `Personas afectadas` y ocultamiento condicional de `Acciones realizadas` en informes finales de cuadrilla (`REPORTE_CUADRILLA`) dentro de `MisionReportesSection` (CA-3), además de uso de estado `mision` previo al tiempo real en `alertaSocialH24`.** | Alta | `src/components/mando/mision/MisionReportesSection.tsx`, `src/components/mando/mision/MisionDetalleModal.tsx` | 17/12/2026 23:40 | `CORREGIDO` | 18/12/2026 11:40 | merge: integrar develop y resolver observaciones QA de historial H24 |
| `BUG-H24-WEB-05` | **Incumplimiento de `GEMINI.md § 7` en manual de usuario (ausencia de capturas en `docs/manuals/assets/h24-historial-misiones-finalizadas/`) y falta de cobertura de pruebas de integración para `KanbanBoard`, validación de fechas inválidas, `REPORTE_CUADRILLA` y errores HTTP `400`/`500`.** | Media | `docs/manuals/H24-historial-misiones-finalizadas.md`, `docs/manuals/assets/h24-historial-misiones-finalizadas/`, `src/components/mando/__tests__/KanbanBoard.h24.test.tsx`, `src/components/mando/historial/__tests__/HistorialMisionesView.test.tsx`, `src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx`, `src/services/__tests__/misionesService.test.ts` | 17/12/2026 23:40 | `CORREGIDO` | 18/12/2026 11:40 | merge: integrar develop y resolver observaciones QA de historial H24 |

### Verificación de Resoluciones en Re-Test (18/12/2026)

1. **`BUG-H24-WEB-01` (`CORREGIDO`):** Se integró `origin/develop` dejando la rama en `0` commits atrás (`0	6`) y `git merge-tree --write-tree origin/develop HEAD` con salida `0` y `0` conflictos (igualmente `0	5` y `0` conflictos en `sgrai-api`). `useMisiones` unifica `UseMisionesOptions` (`initialLimit`, `rooms`, `filtrosExternos`, `filtrosIniciales`); `KanbanViewSwitcher` conserva `"Tablero Incidentes"`; `KanbanBoard` mantiene `usePuedeVerMapaEncargado` y `ModalResolverIncidente`; `misionesService.obtenerDetalle` envía `Authorization: Bearer <token>` vía `obtenerTokenSesion()` sin `x-user-id`; y `src/types/api-generated.d.ts` incluye los campos H24 sobre el esquema OpenAPI vigente.
2. **`BUG-H24-WEB-02` (`CORREGIDO`):** En `KanbanBoard.tsx`, el acceso directo a `?vista=historial` sin `misiones:leer` evita la redirección silenciosa (`if (vistaActiva === 'historial') return;`) y renderiza `<AccesoDenegado />`. El callback `onVerIncidente` hacia `MisionDetalleModal` queda condicionado a `puedeVerIncidente && puedeDerivarSocial` (`usePuedeLeerIncidentesSupervisor()` && `usePuedeDerivarAsistenciaSocial()`). `GestionModulosGrid.tsx` incorpora `'misiones:leer'` en `requiredPermissions` de `centro-incidentes`, y `KanbanHeader` recibe sus acciones acotadas por permiso.
3. **`BUG-H24-WEB-03` (`CORREGIDO`):** `HistorialMisionesView.tsx` y `HistorialMisionesFiltros.tsx` validan el borrador de fechas con `validarRangoFechasSupervision(fechasDraft.fechaDesde, fechasDraft.fechaHasta)`: ante rangos invertidos o superiores a `366` días se bloquea `setFiltros`, se deshabilita `"Actualizar"`, se muestra `<InlineNotice variant="warning">` + `<p role="alert">` y se ocultan tanto `HistorialMisionesTabla` como `Pagination` y la insignia de total (`!errorRango && !errorFatal`). Asimismo, `misionesService.listar` extrae `error.errors[]` y `error.message` mediante `extraerDetalleErrorApiMisiones`, `useMisiones` limpia `misiones` y `meta` ante error, `HistorialMisionesFiltros` agrega el selector por `Delegación:` (`delegacionId` UUID vía `useCatalogos()`) y se unificó el único botón `"Actualizar"` dentro de `FilterBar`.
4. **`BUG-H24-WEB-04` (`CORREGIDO`):** `MisionReportesSection.tsx` renderiza de forma incondicional en cierres de cuadrilla (`REPORTE_CUADRILLA`) el campo `Personas afectadas` (`reporte.personasAfectadas ?? 0`, `data-testid="personas-afectadas-cuadrilla-..."`), `Acciones Realizadas en Terreno` (`reporte.accionesRealizadas || 'Sin acciones registradas.'`), `Resumen de Faenas Ejecutadas`, `Daños Materiales Estimados`, `Observaciones Generales` y `Estado Final del Terreno`. En `MisionDetalleModal.tsx`, `informeFinal` y `alertaSocialH24` consumen `misionConTiempoReal` reactivo ante eventos de socket (`realtimeTick`).
5. **`BUG-H24-WEB-05` (`CORREGIDO`):** `docs/manuals/H24-historial-misiones-finalizadas.md` enlaza `5` capturas reales verificadas en `docs/manuals/assets/h24-historial-misiones-finalizadas/` (`01-historial-tabla.png` a `05-acceso-restringido.png`, PNG `1440x857` / `1440x1000`). Se sumaron pruebas automatizadas específicas en `KanbanBoard.h24.test.tsx` (`3` casos), `HistorialMisionesView.test.tsx` (`7` casos), `MisionDetalleModal.test.tsx` (`43` casos), `misionesService.test.ts` (`22` casos), `useMisiones.test.ts` (`8` casos), `usePermisosMando.test.tsx` (`13` casos) y `GestionComponents.test.tsx` (`12` casos).

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
|---|---|---|---|---|---|---|---|---|:---:|:---:|:---:|---|
| `BUG-H24-WEB-01` | Integración Gitflow limpia contra `origin/develop`, compatibilidad de firma en `useMisiones` y sincronización de `api-generated.d.ts` y `obtenerDetalle` | Integración / Gitflow | Repositorio / CI | Crítica | Rama `feature/h24-historial-misiones-informes` comparada contra `origin/develop` | `git rev-list --left-right --count origin/develop...HEAD` y `git merge-tree --write-tree origin/develop HEAD` | `0` commits atrás o merge limpio (`exit 0`, `0` conflictos), firma unificada con `UseMisionesOptions` y paridad con H19/H48/H51/H86 | Rama en `0	6`, `git merge-tree` exit `0` (`0` conflictos en web y api); `UseMisionesOptions`, `Bearer` y `api-generated.d.ts` unificados; `tsc` y `npm test` (`225/225`, `1858/1858`) en verde | **CORREGIDO** | 17/12/2026 23:40 | 18/12/2026 11:40 | merge: integrar develop y resolver observaciones QA de historial H24 |
| `BUG-H24-WEB-02` | Bloqueo RBAC en acceso directo `?vista=historial` sin `misiones:leer`, validación de permisos en botón `"Ver incidente y derivar (H25)"` y alineación `GestionModulosGrid` | Seguridad / RBAC | Componente / Integración | Alta | Usuario autenticado sin `misiones:leer` (con `incidentes:kanban`), o usuario con `misiones:leer` sin `incidentes:kanban`/`asistencia_social:crear` | Navegación a `/gestion/centro-incidentes?vista=historial`; clic en `"Ver incidente y derivar (H25)"` en `MisionDetalleModal` | URL directa sin `misiones:leer` muestra `Acceso Restringido`; botón H25 solo visible con permisos de incidente/derivación; `GestionModulosGrid` habilita acceso con `misiones:leer` | Verificado en `KanbanBoard.h24.test.tsx` (`3/3` pass) y `GestionComponents.test.tsx` (`12/12` pass): renderiza `Acceso Restringido` sin redirigir y condiciona `onVerIncidente` | **CORREGIDO** | 17/12/2026 23:40 | 18/12/2026 11:40 | merge: integrar develop y resolver observaciones QA de historial H24 |
| `BUG-H24-WEB-03` | Validación de rango de fechas en cliente, manejo de error `400 Bad Request` sin resultados obsoletos, filtro por delegación y botón único de recarga | Validación / UX | Hook / Servicio / UI | Alta | Pestaña `Historial / Misiones Finalizadas` con resultados previos cargados | `fechaDesde: '2026-12-10'`, `fechaHasta: '2026-12-01'` (o rango `> 366` días), respuesta API `400` con `errors[]` | Bloquear o informar mensaje exacto de rango inválido sin mostrar tabla previa inconsistente; incluir selector por delegación y único botón `"Actualizar"` | Verificado en `HistorialMisionesView.test.tsx` (`7/7` pass) y `misionesService.test.ts` (`22/22` pass): valida con `validarRangoFechasSupervision`, oculta tabla/paginación ante error, extrae mensajes `400`, agrega `Delegación:` y deja un único `"Actualizar"` | **CORREGIDO** | 17/12/2026 23:40 | 18/12/2026 11:40 | merge: integrar develop y resolver observaciones QA de historial H24 |
| `BUG-H24-WEB-04` | Renderizado completo de campos `reporte_terreno` (incluyendo `personasAfectadas` y `accionesRealizadas`) en `REPORTE_CUADRILLA` y estado en tiempo real en `alertaSocialH24` | Funcional / UI | Componente | Alta | Misión `ATENCION_CUADRILLA` en estado `COMPLETADA` con `REPORTE_CUADRILLA` (`personasAfectadas: 4`, `accionesRealizadas` igual o distinto al resumen) | `MisionDetalleModal` con `reporteTerreno` `tipoReporte: 'REPORTE_CUADRILLA'` | Mostrar explícitamente `Personas afectadas: 4`, `Acciones realizadas`, `Resumen técnico`, `Daños estimados`, `Observaciones` y `Estado final del terreno`; `alertaSocialH24` sobre `misionConTiempoReal` | Verificado en `MisionDetalleModal.test.tsx` (`43/43` pass): `REPORTE_CUADRILLA` despliega siempre `personasAfectadas` y `Acciones Realizadas en Terreno`; `alertaSocialH24` deriva de `misionConTiempoReal` | **CORREGIDO** | 17/12/2026 23:40 | 18/12/2026 11:40 | merge: integrar develop y resolver observaciones QA de historial H24 |
| `BUG-H24-WEB-05` | Entrega de capturas reales en manual de usuario (`GEMINI.md § 7`) y cobertura de pruebas de integración para `KanbanBoard`, fechas inválidas y `REPORTE_CUADRILLA` | Documentación / Calidad | Docs / Tests | Media | Carpeta `docs/manuals/assets/` y suites Vitest de H24 | Revisión de `docs/manuals/H24-historial-misiones-finalizadas.md`, capturas PNG y suites de prueba H24 | Manual enlazando capturas reales bajo `docs/manuals/assets/h24-historial-misiones-finalizadas/` y pruebas cubriendo RBAC en `KanbanBoard`, rango inválido y `REPORTE_CUADRILLA` | Verificado: `5` capturas PNG válidas enlazadas en manual y `10/10` archivos focalizados (`120/120` tests) cubriendo `KanbanBoard.h24`, `HistorialMisionesView`, `MisionDetalleModal` y `misionesService` | **CORREGIDO** | 17/12/2026 23:40 | 18/12/2026 11:40 | merge: integrar develop y resolver observaciones QA de historial H24 |
| `CP-H24-WEB-01` | Visibilidad de la pestaña `"Historial / Misiones Finalizadas"` cuando el usuario posee permiso `misiones:leer` y ocultamiento cuando `mostrarHistorial=false` | Funcional / RBAC | Componente | Crítica | `KanbanViewSwitcher` y `usePuedeLeerMisiones` evaluados con sesión Encargado / Supervisor / Admin vs Call Center | `permisos: ['misiones:leer']`, `rolCodigo: 'ADMIN'` y `permisos: ['incidentes:avisos:leer']` | Mostrar botón `Historial / Misiones Finalizadas` con `aria-pressed` cuando tiene `misiones:leer` y ocultarlo cuando no lo tiene | Verificado en `KanbanViewSwitcher.test.tsx` (`8/8` pass) y `usePermisosMando.test.tsx` (`13/13` pass) | **APROBADO** | 17/12/2026 23:40 | - | feat(mando): agregar historial de misiones finalizadas con filtros de cierre |
| `CP-H24-WEB-02` | Ocultamiento de pestaña y despliegue de pantalla `Acceso Restringido` al navegar por URL directa `?vista=historial` sin permiso `misiones:leer` | Seguridad / RBAC | Integración | Crítica | Usuario autenticado sin permiso `misiones:leer` pero con acceso a `kanban` o `mapa` | Ruta `/gestion/centro-incidentes?vista=historial` en `KanbanBoard` | Pestaña oculta y vista principal renderiza `<AccesoDenegado />` para la URL directa | Verificado en `KanbanBoard.h24.test.tsx` (`3/3` pass): no invoca `replaceState` ni redirige a `vistaFallback` y renderiza `Acceso Restringido` | **APROBADO** | 17/12/2026 23:40 | 18/12/2026 11:40 | merge: integrar develop y resolver observaciones QA de historial H24 |
| `CP-H24-WEB-03` | Consulta inicial filtrada exclusivamente por estado `COMPLETADA` y ordenamiento descendente por `fechaCierre` | Funcional / Contrato | Hook / Servicio | Crítica | Hook `useHistorialMisiones` montado con sesión autorizada | `estado: 'COMPLETADA'`, `ordenarPor: 'fechaCierre'`, `orden: 'desc'`, `page: 1`, `limit: 10` | Enviar `GET /api/misiones` con `estado=COMPLETADA`, `ordenarPor=fechaCierre` y `orden=desc` | Verificado en `useMisiones.test.ts` (`8/8` pass) y `misionesService.test.ts` (`22/22` pass) | **APROBADO** | 17/12/2026 23:40 | - | feat(mando): agregar historial de misiones finalizadas con filtros de cierre |
| `CP-H24-WEB-04` | Renderizado de las 7 columnas exigidas en tabla de historial (código, tipo, incidente, unidad patrulla/cuadrilla, inicio, cierre y evaluador) | Funcional / UI | Componente | Crítica | Listado retornado con misión `COMPLETADA` (`MIS-2026-0024`) | `tipoMision: 'VERIFICACION'`, `incidenteCodigo: 'INC-2026-0024'`, `patrullaNombre: 'Patrulla Alfa'`, `evaluadorNombre: 'Carlos Gómez'`, fechas ISO | Mostrar todas las columnas en lenguaje natural y fechas formateadas en `America/Santiago`, más acción `"Ver informe"` | Verificado en `HistorialMisionesView.test.tsx` (`7/7` pass), captura `01-historial-tabla.png` y `HistorialMisionesTabla.tsx` | **APROBADO** | 17/12/2026 23:40 | - | feat(mando): agregar historial de misiones finalizadas con filtros de cierre |
| `CP-H24-WEB-05` | Filtrado válido por rango de fechas de cierre (`fechaDesde` / `fechaHasta`), delegación UUID, tipo de misión y búsqueda textual con reseteo a `page=1` | Funcional / Contrato | Hook / Componente | Alta | `HistorialMisionesView` / `useMisiones` con filtros por defecto | `fechaDesde: '2026-11-01'`, `fechaHasta: '2026-11-30'`, `delegacionId`, `limpiarFiltros()` | Emitir filtros de fecha/delegación, reiniciar `page` a `1` y restaurar `estado: 'COMPLETADA'` al limpiar filtros | Verificado en `HistorialMisionesView.test.tsx` (`7/7` pass), `useMisiones.test.ts` (`8/8` pass) y `misionesService.test.ts` (`22/22` pass) | **APROBADO** | 17/12/2026 23:40 | - | feat(mando): agregar historial de misiones finalizadas con filtros de cierre |
| `CP-H24-WEB-06` | Validación de rango de fechas inválido (`fechaDesde > fechaHasta` o `> 366` días) informando error claro sin mostrar resultados inconsistentes | Validación / UX | Componente / Servicio | Alta | Vista historial con datos previos cargados | `fechaDesde: '2026-12-10'`, `fechaHasta: '2026-12-01'`, respuesta `400 Bad Request` | Informar error de rango en español e impedir exhibición de filas inconsistentes de la consulta previa | Verificado en `HistorialMisionesView.test.tsx` (`7/7` pass) y `misionesService.test.ts` (`22/22` pass): bloquea consulta en cliente, oculta tabla/paginación y extrae `errors[]` `400` | **APROBADO** | 17/12/2026 23:40 | 18/12/2026 11:40 | merge: integrar develop y resolver observaciones QA de historial H24 |
| `CP-H24-WEB-07` | Apertura del modal de detalle completo al pulsar `"Ver informe"` sobre una misión finalizada | Funcional / UI | Componente | Alta | Fila de misión finalizada en `HistorialMisionesTabla` | Clic en `"Ver informe técnico final de la misión MIS-2026-0024"` y carga `GET /api/misiones/{id}` | Invocar `onSelectMision(id)` y desplegar `MisionDetalleModal` con el detalle de la misión | Validado en `HistorialMisionesView.test.tsx` (`onSelectMision`) y `MisionDetalleModal.test.tsx` (`43/43` pass) | **APROBADO** | 17/12/2026 23:40 | - | feat(mando): mostrar alerta social y campos del informe final H24 |
| `CP-H24-WEB-08` | Despliegue íntegro de campos del `reporte_terreno` (resumen, acciones, personas afectadas, daños, observaciones y estado final) para patrulla y cuadrilla | Funcional / UI | Componente | Crítica | `MisionDetalleModal` abierto sobre misión `COMPLETADA` (`VERIFICACION_CIERRE` y `REPORTE_CUADRILLA`) | `REPORTE_CUADRILLA` con `personasAfectadas: 4`, `accionesRealizadas`, `estadoTerreno: 'CRITICO'`, `danosEstimados`, `observaciones` | Exhibir los 6 campos exigidos por CA-3 tanto en cierre de patrulla como en cierre de cuadrilla | Verificado en `MisionDetalleModal.test.tsx` (`43/43` pass) y captura `04-detalle-informe-cuadrilla.png`: muestra `Personas afectadas: 4`, `Acciones Realizadas en Terreno`, resumen, daños, observaciones y estado final | **APROBADO** | 17/12/2026 23:40 | 18/12/2026 11:40 | merge: integrar develop y resolver observaciones QA de historial H24 |
| `CP-H24-WEB-09` | Despliegue de galería de archivos y fotos adjuntas (`MisionEvidenciasGallery`) y visor previo Lightbox con cierre mediante tecla `Esc` | Funcional / Multimedia | Componente | Alta | Informe de terreno con adjuntos imagen, video y PDF | Miniatura `{ nombreArchivo: 'evidencia_1.jpg', tipoMime: 'image/jpeg', url: '/uploads/evidencia_1.jpg' }`, clic y `Esc` | Mostrar miniaturas de evidencias, abrir visor previo correspondiente y cerrar al presionar botón o tecla `Esc` | Verificado en `MisionDetalleModal.test.tsx` (`43/43` pass) e inspección de `MisionEvidenciasGallery.tsx` | **APROBADO** | 17/12/2026 23:40 | - | feat(mando): mostrar alerta social y campos del informe final H24 |
| `CP-H24-WEB-10` | Visualización de alerta destacada de seguimiento social cuando el informe final constata damnificados (`personasAfectadas > 0`) | Funcional / Negocio | Componente | Alta | Misión `COMPLETADA` con `personasAfectadas: 4` en informe final | `personasAfectadas: 4`, `requiereApoyoAdicional: false`, `requiereAsistenciaSocial: false` | Mostrar banner `alerta-seguimiento-social-h24` indicando cantidad de personas damnificadas | Verificado en `MisionDetalleModal.test.tsx` (`43/43` pass) y captura `03-alerta-social-h25.png` | **APROBADO** | 17/12/2026 23:40 | - | feat(mando): mostrar alerta social y campos del informe final H24 |
| `CP-H24-WEB-11` | Visualización de alerta destacada cuando el informe final declara `requiereApoyoAdicional: true` o `requiereAsistenciaSocial: true` | Funcional / Negocio | Componente | Alta | Misión `COMPLETADA` con `requiereApoyoAdicional: true` o FIBE requerido | `requiereApoyoAdicional: true`, `requiereAsistenciaSocial: true` | Mostrar banner `alerta-seguimiento-social-h24` detallando los motivos de apoyo adicional y FIBE | Verificado en `MisionDetalleModal.test.tsx` (`43/43` pass) | **APROBADO** | 17/12/2026 23:40 | - | feat(mando): mostrar alerta social y campos del informe final H24 |
| `CP-H24-WEB-12` | Ocultamiento de alerta social cuando el informe final no registra damnificados, apoyo adicional ni FIBE | Funcional / Negocio | Componente | Media | Misión `COMPLETADA` con `personasAfectadas: 0`, `requiereApoyoAdicional: false`, `requiereAsistenciaSocial: false` | `MisionDetalleModal` con informe final sin afectación social | No renderizar `alerta-seguimiento-social-h24` | Verificado en `MisionDetalleModal.test.tsx` (`43/43` pass) | **APROBADO** | 17/12/2026 23:40 | - | feat(mando): mostrar alerta social y campos del informe final H24 |
| `CP-H24-WEB-13` | Flujo de derivación H25 desde botón `"Ver incidente y derivar (H25)"` con cierre de modal, apertura de drawer y validación RBAC | Seguridad / Integración | Modal / Drawer | Alta | Banner social visible y usuarios con y sin permiso de incidente/derivación | Clic en `"Ver incidente y derivar (H25)"` con `onVerIncidente` desde `KanbanBoard` | Ejecutar `onVerIncidente(incidenteId)` solo para usuarios con `puedeVerIncidente && puedeDerivarSocial`, cerrando modal y abriendo drawer sin `403` | Verificado en `KanbanBoard.h24.test.tsx` (`3/3` pass) y `MisionDetalleModal.test.tsx` (`43/43` pass): omite `onVerIncidente` sin permisos de derivación | **APROBADO** | 17/12/2026 23:40 | 18/12/2026 11:40 | merge: integrar develop y resolver observaciones QA de historial H24 |
| `CP-H24-WEB-14` | Despliegue de estado vacío amigable cuando no existen misiones finalizadas | Funcional / UX | Componente | Media | Respuesta `200 OK` con `data: []` y `total: 0` | `misiones: []`, `meta.total: 0`, `hayFiltrosActivos: false` | Mostrar título `"No se encontraron misiones finalizadas"` y descripción institucional | Verificado en `HistorialMisionesView.test.tsx` (`7/7` pass) | **APROBADO** | 17/12/2026 23:40 | - | feat(mando): agregar historial de misiones finalizadas con filtros de cierre |
| `CP-H24-WEB-15` | Despliegue de pantalla `Acceso Restringido` cuando la API responde `403 Forbidden` en `HistorialMisionesView` | Seguridad / Resiliencia | Hook / Componente | Alta | Respuesta `{ exito: false, codigoError: 403 }` desde `misionesService.listar` | `esForbidden: true` en `useMisiones` y `HistorialMisionesView` | Propagar `esForbidden = true` y renderizar `<AccesoDenegadoState />` mencionando `misiones:leer` | Verificado en `useMisiones.test.ts` (`8/8` pass) y `HistorialMisionesView.test.tsx` (`7/7` pass) | **APROBADO** | 17/12/2026 23:40 | - | feat(mando): agregar historial de misiones finalizadas con filtros de cierre |
| `CP-H24-WEB-16` | Cumplimiento integral de CI local (`lint`, `tsc`, `build`, `npm test`), Noto Sans auto-alojada, Gitflow y manual de usuario con capturas (`GEMINI.md § 7`) | Calidad / Docs / CI | Sistema | Crítica | Rama `feature/h24-historial-misiones-informes` integrada con `origin/develop` | `npm run lint`, `tsc --noEmit`, `npm run build`, `npm test`, `grep next/font/google`, `git merge-tree`, `docs/manuals/H24*` | CI local limpio, `0` conflictos contra `origin/develop` y manual con capturas reales en `docs/manuals/assets/` | Verificado en Re-Test: `merge-tree` exit `0`, `lint` exit `0`, `tsc` exit `0`, `build` `56/56` exit `0`, `npm test` `225/225` (`1858/1858` pass) y `5` capturas PNG válidas enlazadas | **APROBADO** | 17/12/2026 23:40 | 18/12/2026 11:40 | merge: integrar develop y resolver observaciones QA de historial H24 |
| `CP-H24-API-01` | Validación RBAC en `GET /api/misiones`: `401` sin token, `403` sin `misiones:leer` y compatibilidad PWA por `patrullaId`/`cuadrillaId` sin historial `COMPLETADA` | Seguridad / RBAC | Route Handler (`api`) | Crítica | Suite `src/app/api/misiones/__tests__/route.test.ts` en `sgrai-api` | `GET /api/misiones?estado=COMPLETADA` sin token, sin permiso y con `?patrullaId=...` (`misiones:terreno:verificar`) | Retornar `401`, `403` con mensaje `misiones:leer` y restringir terreno a misiones activas propias | Verificado en Re-Test en `route.test.ts` (`21/21` pass) | **APROBADO** | 17/12/2026 23:40 | 18/12/2026 11:40 | merge: integrar develop y corregir listado de misiones H24 |
| `CP-H24-API-02` | Validación de filtros H24 (`estado=COMPLETADA`, `fechaDesde`/`fechaHasta` en `America/Santiago`, `ordenarPor=fechaCierre`) y rechazo `400` en rango inválido | Funcional / Esquema | Schema / Repo (`api`) | Crítica | Suites `mision-listado.test.ts` y `mision-listado.repository.test.ts` en `sgrai-api` | `fechaDesde: '2026-11-01'`, `fechaHasta: '2026-11-30'`, `desde > hasta` y rango `> 366` días | Aceptar rango válido, filtrar sobre `mision.fecha_cierre` (`::timestamp AT TIME ZONE 'America/Santiago'`) y `creado_en` en activas | Verificado en Re-Test en `mision-listado.test.ts` (`11/11` pass) y `mision-listado.repository.test.ts` (`6/6` pass) | **APROBADO** | 17/12/2026 23:40 | 18/12/2026 11:40 | merge: integrar develop y corregir listado de misiones H24 |
| `CP-H24-API-03` | Proyección de `evaluadorId`/`evaluadorNombre` en listado y entrega íntegra de `reportesTerreno[]` + `adjuntos[]` en servicio de detalle | Funcional / Contrato | Service (`api`) | Alta | Suite `mision.service.test.ts` en `sgrai-api` | `evaluador_nombre: 'Carlos Gómez'`, detalle de misión con `reportesTerreno` y `adjuntos` | Proyectar `evaluadorId`/`evaluadorNombre` del informe de mayor `version_reporte` y mapear reporte completo con evidencias | Verificado en Re-Test en `mision-listado.test.ts` (`11/11` pass), `mision.service.test.ts` (`12/12` pass) y `openapi.json/__tests__/route.test.ts` (`1/1` pass) | **APROBADO** | 17/12/2026 23:40 | 18/12/2026 11:40 | merge: integrar develop y corregir listado de misiones H24 |
| `CP-H24-API-04` | Sincronización de contrato OpenAPI (`src/types/api-generated.d.ts`) y consumo tipado en `misionesService.listar` sin tipos manuales | Contrato / OpenAPI | DAL (`web`) | Alta | Archivo `src/types/api-generated.d.ts` y `misionesService.ts` | Inspección de `paths['/api/misiones']['get']`, `evaluadorNombre`, `fechaDesde`, `fechaHasta`, `fechaCierre` | Contrato generado con campos H24 sobre esquema actualizado y consumido vía `apiClient.GET` con `npx tsc --noEmit` limpio | Verificado en Re-Test en `api-generated.d.ts`, `misionesService.test.ts` (`22/22` pass) y `tsc --noEmit` (`exit 0`) | **APROBADO** | 17/12/2026 23:40 | 18/12/2026 11:40 | merge: integrar develop y resolver observaciones QA de historial H24 |
| `CP-H24-E2E-01` | Verificación HTTP en vivo contra `sgrai-api` (`GET /openapi.json`, `GET /api/misiones?estado=COMPLETADA`, `GET /api/misiones/{id}`, `400`/`401`/`403`) | Integración E2E | API REST en Vivo | Crítica | Servicio `sgrai-api` ejecutándose en `http://localhost:3001` con PostgreSQL activo | `curl -s -o /dev/null -w "api:%{http_code}" http://localhost:3001/openapi.json` y batería `curl` JWT | `200 OK` en OpenAPI y endpoints autenticados; `400`/`401`/`403` según reglas RBAC y rango de fechas | Servidor local `http://localhost:3001` fuera de línea durante Auditoría Inicial y Re-Test (`HTTP 000`, código de salida `7`) | **BLOQUEADO** | 17/12/2026 23:40 | 18/12/2026 11:40 | Pendiente (API local :3001 fuera de línea en entorno de pruebas) |

---

## 4. Bloque TSV para Google Sheets

```tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H24-WEB-01	Integración Gitflow limpia contra origin/develop, compatibilidad de firma en useMisiones y sincronización de api-generated.d.ts y obtenerDetalle	Integración / Gitflow	Repositorio / CI	Crítica	Rama feature/h24-historial-misiones-informes comparada contra origin/develop	git rev-list --left-right --count origin/develop...HEAD y git merge-tree --write-tree origin/develop HEAD	0 commits atrás o merge limpio (exit 0, 0 conflictos), firma unificada con UseMisionesOptions y paridad con H19/H48/H51/H86	Rama en 0/6, git merge-tree exit 0 (0 conflictos en web y api); UseMisionesOptions, Bearer y api-generated.d.ts unificados; tsc y npm test (225/225, 1858/1858) en verde	CORREGIDO	17/12/2026 23:40	18/12/2026 11:40	merge: integrar develop y resolver observaciones QA de historial H24
BUG-H24-WEB-02	Bloqueo RBAC en acceso directo ?vista=historial sin misiones:leer, validación de permisos en botón "Ver incidente y derivar (H25)" y alineación GestionModulosGrid	Seguridad / RBAC	Componente / Integración	Alta	Usuario autenticado sin misiones:leer (con incidentes:kanban), o usuario con misiones:leer sin incidentes:kanban/asistencia_social:crear	Navegación a /gestion/centro-incidentes?vista=historial; clic en "Ver incidente y derivar (H25)" en MisionDetalleModal	URL directa sin misiones:leer muestra Acceso Restringido; botón H25 solo visible con permisos de incidente/derivación; GestionModulosGrid habilita acceso con misiones:leer	Verificado en KanbanBoard.h24.test.tsx (3/3 pass) y GestionComponents.test.tsx (12/12 pass): renderiza Acceso Restringido sin redirigir y condiciona onVerIncidente	CORREGIDO	17/12/2026 23:40	18/12/2026 11:40	merge: integrar develop y resolver observaciones QA de historial H24
BUG-H24-WEB-03	Validación de rango de fechas en cliente, manejo de error 400 Bad Request sin resultados obsoletos, filtro por delegación y botón único de recarga	Validación / UX	Hook / Servicio / UI	Alta	Pestaña Historial / Misiones Finalizadas con resultados previos cargados	fechaDesde: '2026-12-10', fechaHasta: '2026-12-01' (o rango > 366 días), respuesta API 400 con errors[]	Bloquear o informar mensaje exacto de rango inválido sin mostrar tabla previa inconsistente; incluir selector por delegación y único botón "Actualizar"	Verificado en HistorialMisionesView.test.tsx (7/7 pass) y misionesService.test.ts (22/22 pass): valida con validarRangoFechasSupervision, oculta tabla/paginación ante error, extrae mensajes 400, agrega Delegación y deja un único Actualizar	CORREGIDO	17/12/2026 23:40	18/12/2026 11:40	merge: integrar develop y resolver observaciones QA de historial H24
BUG-H24-WEB-04	Renderizado completo de campos reporte_terreno (incluyendo personasAfectadas y accionesRealizadas) en REPORTE_CUADRILLA y estado en tiempo real en alertaSocialH24	Funcional / UI	Componente	Alta	Misión ATENCION_CUADRILLA en estado COMPLETADA con REPORTE_CUADRILLA (personasAfectadas: 4, accionesRealizadas igual o distinto al resumen)	MisionDetalleModal con reporteTerreno tipoReporte: 'REPORTE_CUADRILLA'	Mostrar explícitamente Personas afectadas: 4, Acciones realizadas, Resumen técnico, Daños estimados, Observaciones y Estado final del terreno; alertaSocialH24 sobre misionConTiempoReal	Verificado en MisionDetalleModal.test.tsx (43/43 pass): REPORTE_CUADRILLA despliega siempre personasAfectadas y Acciones Realizadas en Terreno; alertaSocialH24 deriva de misionConTiempoReal	CORREGIDO	17/12/2026 23:40	18/12/2026 11:40	merge: integrar develop y resolver observaciones QA de historial H24
BUG-H24-WEB-05	Entrega de capturas reales en manual de usuario (GEMINI.md § 7) y cobertura de pruebas de integración para KanbanBoard, fechas inválidas y REPORTE_CUADRILLA	Documentación / Calidad	Docs / Tests	Media	Carpeta docs/manuals/assets/ y suites Vitest de H24	Revisión de docs/manuals/H24-historial-misiones-finalizadas.md, capturas PNG y suites de prueba H24	Manual enlazando capturas reales bajo docs/manuals/assets/h24-historial-misiones-finalizadas/ y pruebas cubriendo RBAC en KanbanBoard, rango inválido y REPORTE_CUADRILLA	Verificado: 5 capturas PNG válidas enlazadas en manual y 10/10 archivos focalizados (120/120 tests) cubriendo KanbanBoard.h24, HistorialMisionesView, MisionDetalleModal y misionesService	CORREGIDO	17/12/2026 23:40	18/12/2026 11:40	merge: integrar develop y resolver observaciones QA de historial H24
CP-H24-WEB-01	Visibilidad de la pestaña "Historial / Misiones Finalizadas" cuando el usuario posee permiso misiones:leer y ocultamiento cuando mostrarHistorial=false	Funcional / RBAC	Componente	Crítica	KanbanViewSwitcher y usePuedeLeerMisiones evaluados con sesión Encargado / Supervisor / Admin vs Call Center	permisos: ['misiones:leer'], rolCodigo: 'ADMIN' y permisos: ['incidentes:avisos:leer']	Mostrar botón Historial / Misiones Finalizadas con aria-pressed cuando tiene misiones:leer y ocultarlo cuando no lo tiene	Verificado en KanbanViewSwitcher.test.tsx (8/8 pass) y usePermisosMando.test.tsx (13/13 pass)	APROBADO	17/12/2026 23:40	-	feat(mando): agregar historial de misiones finalizadas con filtros de cierre
CP-H24-WEB-02	Ocultamiento de pestaña y despliegue de pantalla Acceso Restringido al navegar por URL directa ?vista=historial sin permiso misiones:leer	Seguridad / RBAC	Integración	Crítica	Usuario autenticado sin permiso misiones:leer pero con acceso a kanban o mapa	Ruta /gestion/centro-incidentes?vista=historial en KanbanBoard	Pestaña oculta y vista principal renderiza AccesoDenegado para la URL directa	Verificado en KanbanBoard.h24.test.tsx (3/3 pass): no invoca replaceState ni redirige a vistaFallback y renderiza Acceso Restringido	APROBADO	17/12/2026 23:40	18/12/2026 11:40	merge: integrar develop y resolver observaciones QA de historial H24
CP-H24-WEB-03	Consulta inicial filtrada exclusivamente por estado COMPLETADA y ordenamiento descendente por fechaCierre	Funcional / Contrato	Hook / Servicio	Crítica	Hook useHistorialMisiones montado con sesión autorizada	estado: 'COMPLETADA', ordenarPor: 'fechaCierre', orden: 'desc', page: 1, limit: 10	Enviar GET /api/misiones con estado=COMPLETADA, ordenarPor=fechaCierre y orden=desc	Verificado en useMisiones.test.ts (8/8 pass) y misionesService.test.ts (22/22 pass)	APROBADO	17/12/2026 23:40	-	feat(mando): agregar historial de misiones finalizadas con filtros de cierre
CP-H24-WEB-04	Renderizado de las 7 columnas exigidas en tabla de historial (código, tipo, incidente, unidad patrulla/cuadrilla, inicio, cierre y evaluador)	Funcional / UI	Componente	Crítica	Listado retornado con misión COMPLETADA (MIS-2026-0024)	tipoMision: 'VERIFICACION', incidenteCodigo: 'INC-2026-0024', patrullaNombre: 'Patrulla Alfa', evaluadorNombre: 'Carlos Gómez', fechas ISO	Mostrar todas las columnas en lenguaje natural y fechas formateadas en America/Santiago, más acción "Ver informe"	Verificado en HistorialMisionesView.test.tsx (7/7 pass), captura 01-historial-tabla.png y HistorialMisionesTabla.tsx	APROBADO	17/12/2026 23:40	-	feat(mando): agregar historial de misiones finalizadas con filtros de cierre
CP-H24-WEB-05	Filtrado válido por rango de fechas de cierre (fechaDesde / fechaHasta), delegación UUID, tipo de misión y búsqueda textual con reseteo a page=1	Funcional / Contrato	Hook / Componente	Alta	HistorialMisionesView / useMisiones con filtros por defecto	fechaDesde: '2026-11-01', fechaHasta: '2026-11-30', delegacionId, limpiarFiltros()	Emitir filtros de fecha/delegación, reiniciar page a 1 y restaurar estado: 'COMPLETADA' al limpiar filtros	Verificado en HistorialMisionesView.test.tsx (7/7 pass), useMisiones.test.ts (8/8 pass) y misionesService.test.ts (22/22 pass)	APROBADO	17/12/2026 23:40	-	feat(mando): agregar historial de misiones finalizadas con filtros de cierre
CP-H24-WEB-06	Validación de rango de fechas inválido (fechaDesde > fechaHasta o > 366 días) informando error claro sin mostrar resultados inconsistentes	Validación / UX	Componente / Servicio	Alta	Vista historial con datos previos cargados	fechaDesde: '2026-12-10', fechaHasta: '2026-12-01', respuesta 400 Bad Request	Informar error de rango en español e impedir exhibición de filas inconsistentes de la consulta previa	Verificado en HistorialMisionesView.test.tsx (7/7 pass) y misionesService.test.ts (22/22 pass): bloquea consulta en cliente, oculta tabla/paginación y extrae errors[] 400	APROBADO	17/12/2026 23:40	18/12/2026 11:40	merge: integrar develop y resolver observaciones QA de historial H24
CP-H24-WEB-07	Apertura del modal de detalle completo al pulsar "Ver informe" sobre una misión finalizada	Funcional / UI	Componente	Alta	Fila de misión finalizada en HistorialMisionesTabla	Clic en "Ver informe técnico final de la misión MIS-2026-0024" y carga GET /api/misiones/{id}	Invocar onSelectMision(id) y desplegar MisionDetalleModal con el detalle de la misión	Validado en HistorialMisionesView.test.tsx (onSelectMision) y MisionDetalleModal.test.tsx (43/43 pass)	APROBADO	17/12/2026 23:40	-	feat(mando): mostrar alerta social y campos del informe final H24
CP-H24-WEB-08	Despliegue íntegro de campos del reporte_terreno (resumen, acciones, personas afectadas, daños, observaciones y estado final) para patrulla y cuadrilla	Funcional / UI	Componente	Crítica	MisionDetalleModal abierto sobre misión COMPLETADA (VERIFICACION_CIERRE y REPORTE_CUADRILLA)	REPORTE_CUADRILLA con personasAfectadas: 4, accionesRealizadas, estadoTerreno: 'CRITICO', danosEstimados, observaciones	Exhibir los 6 campos exigidos por CA-3 tanto en cierre de patrulla como en cierre de cuadrilla	Verificado en MisionDetalleModal.test.tsx (43/43 pass) y captura 04-detalle-informe-cuadrilla.png: muestra Personas afectadas: 4, Acciones Realizadas en Terreno, resumen, daños, observaciones y estado final	APROBADO	17/12/2026 23:40	18/12/2026 11:40	merge: integrar develop y resolver observaciones QA de historial H24
CP-H24-WEB-09	Despliegue de galería de archivos y fotos adjuntas (MisionEvidenciasGallery) y visor previo Lightbox con cierre mediante tecla Esc	Funcional / Multimedia	Componente	Alta	Informe de terreno con adjuntos imagen, video y PDF	Miniatura { nombreArchivo: 'evidencia_1.jpg', tipoMime: 'image/jpeg', url: '/uploads/evidencia_1.jpg' }, clic y Esc	Mostrar miniaturas de evidencias, abrir visor previo correspondiente y cerrar al presionar botón o tecla Esc	Verificado en MisionDetalleModal.test.tsx (43/43 pass) e inspección de MisionEvidenciasGallery.tsx	APROBADO	17/12/2026 23:40	-	feat(mando): mostrar alerta social y campos del informe final H24
CP-H24-WEB-10	Visualización de alerta destacada de seguimiento social cuando el informe final constata damnificados (personasAfectadas > 0)	Funcional / Negocio	Componente	Alta	Misión COMPLETADA con personasAfectadas: 4 en informe final	personasAfectadas: 4, requiereApoyoAdicional: false, requiereAsistenciaSocial: false	Mostrar banner alerta-seguimiento-social-h24 indicando cantidad de personas damnificadas	Verificado en MisionDetalleModal.test.tsx (43/43 pass) y captura 03-alerta-social-h25.png	APROBADO	17/12/2026 23:40	-	feat(mando): mostrar alerta social y campos del informe final H24
CP-H24-WEB-11	Visualización de alerta destacada cuando el informe final declara requiereApoyoAdicional: true o requiereAsistenciaSocial: true	Funcional / Negocio	Componente	Alta	Misión COMPLETADA con requiereApoyoAdicional: true o FIBE requerido	requiereApoyoAdicional: true, requiereAsistenciaSocial: true	Mostrar banner alerta-seguimiento-social-h24 detallando los motivos de apoyo adicional y FIBE	Verificado en MisionDetalleModal.test.tsx (43/43 pass)	APROBADO	17/12/2026 23:40	-	feat(mando): mostrar alerta social y campos del informe final H24
CP-H24-WEB-12	Ocultamiento de alerta social cuando el informe final no registra damnificados, apoyo adicional ni FIBE	Funcional / Negocio	Componente	Media	Misión COMPLETADA con personasAfectadas: 0, requiereApoyoAdicional: false, requiereAsistenciaSocial: false	MisionDetalleModal con informe final sin afectación social	No renderizar alerta-seguimiento-social-h24	Verificado en MisionDetalleModal.test.tsx (43/43 pass)	APROBADO	17/12/2026 23:40	-	feat(mando): mostrar alerta social y campos del informe final H24
CP-H24-WEB-13	Flujo de derivación H25 desde botón "Ver incidente y derivar (H25)" con cierre de modal, apertura de drawer y validación RBAC	Seguridad / Integración	Modal / Drawer	Alta	Banner social visible y usuarios con y sin permiso de incidente/derivación	Clic en "Ver incidente y derivar (H25)" con onVerIncidente desde KanbanBoard	Ejecutar onVerIncidente(incidenteId) solo para usuarios con puedeVerIncidente && puedeDerivarSocial, cerrando modal y abriendo drawer sin 403	Verificado en KanbanBoard.h24.test.tsx (3/3 pass) y MisionDetalleModal.test.tsx (43/43 pass): omite onVerIncidente sin permisos de derivación	APROBADO	17/12/2026 23:40	18/12/2026 11:40	merge: integrar develop y resolver observaciones QA de historial H24
CP-H24-WEB-14	Despliegue de estado vacío amigable cuando no existen misiones finalizadas	Funcional / UX	Componente	Media	Respuesta 200 OK con data: [] y total: 0	misiones: [], meta.total: 0, hayFiltrosActivos: false	Mostrar título "No se encontraron misiones finalizadas" y descripción institucional	Verificado en HistorialMisionesView.test.tsx (7/7 pass)	APROBADO	17/12/2026 23:40	-	feat(mando): agregar historial de misiones finalizadas con filtros de cierre
CP-H24-WEB-15	Despliegue de pantalla Acceso Restringido cuando la API responde 403 Forbidden en HistorialMisionesView	Seguridad / Resiliencia	Hook / Componente	Alta	Respuesta { exito: false, codigoError: 403 } desde misionesService.listar	esForbidden: true en useMisiones y HistorialMisionesView	Propagar esForbidden = true y renderizar AccesoDenegadoState mencionando misiones:leer	Verificado en useMisiones.test.ts (8/8 pass) y HistorialMisionesView.test.tsx (7/7 pass)	APROBADO	17/12/2026 23:40	-	feat(mando): agregar historial de misiones finalizadas con filtros de cierre
CP-H24-WEB-16	Cumplimiento integral de CI local (lint, tsc, build, npm test), Noto Sans auto-alojada, Gitflow y manual de usuario con capturas (GEMINI.md § 7)	Calidad / Docs / CI	Sistema	Crítica	Rama feature/h24-historial-misiones-informes integrada con origin/develop	npm run lint, tsc --noEmit, npm run build, npm test, grep next/font/google, git merge-tree, docs/manuals/H24*	CI local limpio, 0 conflictos contra origin/develop y manual con capturas reales en docs/manuals/assets/	Verificado en Re-Test: merge-tree exit 0, lint exit 0, tsc exit 0, build 56/56 exit 0, npm test 225/225 (1858/1858 pass) y 5 capturas PNG válidas enlazadas	APROBADO	17/12/2026 23:40	18/12/2026 11:40	merge: integrar develop y resolver observaciones QA de historial H24
CP-H24-API-01	Validación RBAC en GET /api/misiones: 401 sin token, 403 sin misiones:leer y compatibilidad PWA por patrullaId/cuadrillaId sin historial COMPLETADA	Seguridad / RBAC	Route Handler (api)	Crítica	Suite src/app/api/misiones/__tests__/route.test.ts en sgrai-api	GET /api/misiones?estado=COMPLETADA sin token, sin permiso y con ?patrullaId=... (misiones:terreno:verificar)	Retornar 401, 403 con mensaje misiones:leer y restringir terreno a misiones activas propias	Verificado en Re-Test en route.test.ts (21/21 pass)	APROBADO	17/12/2026 23:40	18/12/2026 11:40	merge: integrar develop y corregir listado de misiones H24
CP-H24-API-02	Validación de filtros H24 (estado=COMPLETADA, fechaDesde/fechaHasta en America/Santiago, ordenarPor=fechaCierre) y rechazo 400 en rango inválido	Funcional / Esquema	Schema / Repo (api)	Crítica	Suites mision-listado.test.ts y mision-listado.repository.test.ts en sgrai-api	fechaDesde: '2026-11-01', fechaHasta: '2026-11-30', desde > hasta y rango > 366 días	Aceptar rango válido, filtrar sobre mision.fecha_cierre (::timestamp AT TIME ZONE 'America/Santiago') y creado_en en activas	Verificado en Re-Test en mision-listado.test.ts (11/11 pass) y mision-listado.repository.test.ts (6/6 pass)	APROBADO	17/12/2026 23:40	18/12/2026 11:40	merge: integrar develop y corregir listado de misiones H24
CP-H24-API-03	Proyección de evaluadorId/evaluadorNombre en listado y entrega íntegra de reportesTerreno[] + adjuntos[] en servicio de detalle	Funcional / Contrato	Service (api)	Alta	Suite mision.service.test.ts en sgrai-api	evaluador_nombre: 'Carlos Gómez', detalle de misión con reportesTerreno y adjuntos	Proyectar evaluadorId/evaluadorNombre del informe de mayor version_reporte y mapear reporte completo con evidencias	Verificado en Re-Test en mision-listado.test.ts (11/11 pass), mision.service.test.ts (12/12 pass) y openapi.json/__tests__/route.test.ts (1/1 pass)	APROBADO	17/12/2026 23:40	18/12/2026 11:40	merge: integrar develop y corregir listado de misiones H24
CP-H24-API-04	Sincronización de contrato OpenAPI (src/types/api-generated.d.ts) y consumo tipado en misionesService.listar sin tipos manuales	Contrato / OpenAPI	DAL (web)	Alta	Archivo src/types/api-generated.d.ts y misionesService.ts	Inspección de paths['/api/misiones']['get'], evaluadorNombre, fechaDesde, fechaHasta, fechaCierre	Contrato generado con campos H24 sobre esquema actualizado y consumido vía apiClient.GET con npx tsc --noEmit limpio	Verificado en Re-Test en api-generated.d.ts, misionesService.test.ts (22/22 pass) y tsc --noEmit (exit 0)	APROBADO	17/12/2026 23:40	18/12/2026 11:40	merge: integrar develop y resolver observaciones QA de historial H24
CP-H24-E2E-01	Verificación HTTP en vivo contra sgrai-api (GET /openapi.json, GET /api/misiones?estado=COMPLETADA, GET /api/misiones/{id}, 400/401/403)	Integración E2E	API REST en Vivo	Crítica	Servicio sgrai-api ejecutándose en http://localhost:3001 con PostgreSQL activo	curl -s -o /dev/null -w "api:%{http_code}" http://localhost:3001/openapi.json y batería curl JWT	200 OK en OpenAPI y endpoints autenticados; 400/401/403 según reglas RBAC y rango de fechas	Servidor local http://localhost:3001 fuera de línea durante Auditoría Inicial y Re-Test (HTTP 000, código de salida 7)	BLOQUEADO	17/12/2026 23:40	18/12/2026 11:40	Pendiente (API local :3001 fuera de línea en entorno de pruebas)
```

---

## 5. Guía de Ejecución y Replicabilidad Paso a Paso

### 5.1. Verificación Gitflow contra `origin/develop` (`BUG-H24-WEB-01`)

**Comandos ejecutados en Re-Test (18/12/2026):**
```bash
git rev-list --left-right --count origin/develop...HEAD
git merge-tree --write-tree origin/develop HEAD >/dev/null 2>&1 && echo "WEB_MERGE_OK" || echo "WEB_MERGE_CONFLICT"
git -C ../api rev-list --left-right --count origin/develop...HEAD
git -C ../api merge-tree --write-tree origin/develop HEAD >/dev/null 2>&1 && echo "API_MERGE_OK" || echo "API_MERGE_CONFLICT"
```

**Salidas reales obtenidas:**
```text
# sgrai-web
0	6
WEB_MERGE_OK

# sgrai-api
0	5
API_MERGE_OK
```

---

### 5.2. Batería Automatizada en Vitest (Suites Focalizadas, `-t "H24"` y Suite Global)

**Comandos ejecutados en Re-Test (18/12/2026):**
```bash
npx vitest run \
  src/services/__tests__/misionesService.test.ts \
  src/hooks/__tests__/usePermisosMando.test.tsx \
  src/hooks/__tests__/useMisiones.test.ts \
  src/components/mando/__tests__/KanbanViewSwitcher.test.tsx \
  src/components/mando/historial/__tests__/HistorialMisionesView.test.tsx \
  src/components/mando/__tests__/KanbanBoard.h24.test.tsx \
  src/components/mando/__tests__/KanbanBoard.h40.test.tsx \
  src/components/mando/__tests__/KanbanBoard.rechazo.test.tsx \
  src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx \
  src/components/gestion/__tests__/GestionComponents.test.tsx

npm test -- -t "H24"
npm test
```

**Salidas reales obtenidas:**
```text
# Ejecución focalizada (10 archivos)
 ✓ src/services/__tests__/misionesService.test.ts (22 tests) 46ms
 ✓ src/hooks/__tests__/usePermisosMando.test.tsx (13 tests) 52ms
 ✓ src/components/mando/historial/__tests__/HistorialMisionesView.test.tsx (7 tests) 567ms
 ✓ src/hooks/__tests__/useMisiones.test.ts (8 tests) 986ms
 ✓ src/components/gestion/__tests__/GestionComponents.test.tsx (12 tests) 576ms
 ✓ src/components/mando/__tests__/KanbanBoard.rechazo.test.tsx (1 test) 306ms
 ✓ src/components/mando/__tests__/KanbanBoard.h40.test.tsx (3 tests) 1234ms
 ✓ src/components/mando/__tests__/KanbanBoard.h24.test.tsx (3 tests) 433ms
 ✓ src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx (43 tests) 2643ms
 ✓ src/components/mando/__tests__/KanbanViewSwitcher.test.tsx (8 tests) 415ms

 Test Files  10 passed (10)
      Tests  120 passed (120)
   Duration  7.54s

# Ejecución filtrada por patrón H24 (npm test -- -t "H24")
 ✓ src/hooks/__tests__/useMisiones.test.ts (8 tests | 6 skipped) 227ms
 ✓ src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx (43 tests | 40 skipped) 289ms
 ✓ src/components/gestion/__tests__/GestionComponents.test.tsx (12 tests | 11 skipped) 57ms
 ✓ src/components/mando/historial/__tests__/HistorialMisionesView.test.tsx (7 tests) 328ms
 ✓ src/components/mando/__tests__/KanbanViewSwitcher.test.tsx (8 tests | 7 skipped) 115ms
 ✓ src/components/mando/__tests__/KanbanBoard.h24.test.tsx (3 tests) 233ms
 ✓ src/hooks/__tests__/usePermisosMando.test.tsx (13 tests | 11 skipped) 15ms
 ✓ src/services/__tests__/misionesService.test.ts (22 tests | 19 skipped) 11ms

 Test Files  8 passed | 217 skipped (225)
      Tests  22 passed | 1836 skipped (1858)
   Duration  46.24s

# Suite global completa standalone (npm test)
 Test Files  225 passed (225)
      Tests  1858 passed (1858)
   Duration  64.16s
```

---

### 5.3. Análisis Estático, Política de Fuentes Locales, Activos Visuales y Build de Producción

**Comandos ejecutados en Re-Test (18/12/2026):**
```bash
npm run lint
grep -rn "next/font/google" src || echo "OK: sin Google Fonts"
file docs/manuals/assets/h24-historial-misiones-finalizadas/*
rm -rf .next/types && npx next typegen && npx tsc --noEmit
npm run build
```

**Salidas reales obtenidas:**
```text
# npm run lint
Exit code: 0 (0 errores, 0 advertencias)

# grep -rn "next/font/google" src
OK: sin Google Fonts

# Capturas en manual de usuario (docs/manuals/assets/h24-historial-misiones-finalizadas/)
01-historial-tabla.png:           PNG image data, 1440 x 857, 8-bit/color RGB, non-interlaced
02-validacion-rango-fechas.png:   PNG image data, 1440 x 857, 8-bit/color RGB, non-interlaced
03-alerta-social-h25.png:         PNG image data, 1440 x 1000, 8-bit/color RGB, non-interlaced
04-detalle-informe-cuadrilla.png: PNG image data, 1440 x 1000, 8-bit/color RGB, non-interlaced
05-acceso-restringido.png:        PNG image data, 1440 x 857, 8-bit/color RGB, non-interlaced

# npx next typegen && npx tsc --noEmit
Generating route types...
✓ Types generated successfully
Exit code: 0

# npm run build
▲ Next.js 16.3.4 (webpack)
✓ Compiled successfully in 7.5s
✓ Finished TypeScript in 8.6s
✓ Collecting page data using 15 workers in 617ms
✓ Generating static pages using 15 workers (56/56) in 1100ms
Exit code: 0
```

---

### 5.4. Verificación Unitaria de Contratos y RBAC en `sgrai-api` (Lectura Cruzada)

**Comando ejecutado en Re-Test (18/12/2026):**
```bash
npx --prefix ../api vitest run --root ../api \
  src/modules/misiones/__tests__/mision-listado.test.ts \
  src/modules/misiones/__tests__/mision-listado.repository.test.ts \
  src/modules/misiones/__tests__/mision.service.test.ts \
  src/app/api/misiones/__tests__/route.test.ts \
  src/app/openapi.json/__tests__/route.test.ts
```

**Salida real obtenida:**
```text
 ✓ src/modules/misiones/__tests__/mision-listado.test.ts (11 tests) 14ms
 ✓ src/modules/misiones/__tests__/mision-listado.repository.test.ts (6 tests) 15ms
 ✓ src/app/api/misiones/__tests__/route.test.ts (21 tests) 46ms
 ✓ src/modules/misiones/__tests__/mision.service.test.ts (12 tests) 26ms
 ✓ src/app/openapi.json/__tests__/route.test.ts (1 test) 264ms

 Test Files  5 passed (5)
      Tests  51 passed (51)
   Duration  1.58s
```

---

### 5.5. Verificación HTTP/cURL contra `sgrai-api` (`http://localhost:3001`)

**Comprobación de disponibilidad ejecutada en Re-Test (18/12/2026):**
```bash
curl -s -o /dev/null -w "api:%{http_code}\n" http://localhost:3001/openapi.json
```

**Salida real obtenida:**
```text
api:000
Command exited with code 7
```

**Batería cURL replicable para validación en vivo cuando `sgrai-api` (`:3001`) esté operativo:**
```bash
# 1. Autenticación de Encargado y usuario sin permiso misiones:leer
ENC_TOKEN=$(curl -s -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"encargado@valdivia.cl","password":"Valdivia2026!"}' \
  | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.data?.token || d.token || '');")

BRIG_TOKEN=$(curl -s -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"brigadista.est1a@valdivia.cl","password":"Valdivia2026!"}' \
  | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.data?.token || d.token || '');")

# 2. Historial COMPLETADA con rango de cierre y orden fechaCierre (200 OK esperado)
curl -i -s "http://localhost:3001/api/misiones?estado=COMPLETADA&fechaDesde=2026-11-01&fechaHasta=2026-11-30&ordenarPor=fechaCierre&orden=desc&page=1&limit=10" \
  -H "Authorization: Bearer $ENC_TOKEN"

# 3. Rango de fechas inválido (400 Bad Request esperado)
curl -i -s "http://localhost:3001/api/misiones?estado=COMPLETADA&fechaDesde=2026-12-10&fechaHasta=2026-12-01" \
  -H "Authorization: Bearer $ENC_TOKEN"

# 4. Seguridad RBAC sin cabecera (401 esperado) y sin permiso misiones:leer (403 esperado)
curl -i -s "http://localhost:3001/api/misiones?estado=COMPLETADA"
curl -i -s "http://localhost:3001/api/misiones?estado=COMPLETADA" \
  -H "Authorization: Bearer $BRIG_TOKEN"

# 5. Detalle íntegro de misión finalizada con reporte_terreno y adjuntos (200 OK esperado)
curl -i -s "http://localhost:3001/api/misiones/<MISION_COMPLETADA_UUID>" \
  -H "Authorization: Bearer $ENC_TOKEN"
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (CA)

| ID CA | Criterio de Aceptación (HU-24) | Casos de Prueba Asociados | Defectos Asociados | Estado Actual |
|:---:|---|---|---|:---:|
| **CA-1** | Pestaña/vista `'Historial / Misiones Finalizadas'` en el Centro de Mando filtrando misiones en estado `COMPLETADA`. | `CP-H24-WEB-01`, `CP-H24-WEB-03`, `CP-H24-WEB-05`, `CP-H24-WEB-06`, `CP-H24-WEB-14`, `CP-H24-API-02` | `BUG-H24-WEB-01`, `BUG-H24-WEB-03` (`CORREGIDO`) | **Cumplido** |
| **CA-2** | Tabla con Código de misión, Tipo de misión, Incidente asociado, Unidad ejecutora (patrulla o cuadrilla), Fecha de inicio, Fecha de cierre y Funcionario evaluador. | `CP-H24-WEB-04`, `CP-H24-API-03`, `CP-H24-API-04` | `BUG-H24-WEB-01` (`CORREGIDO`) | **Cumplido** |
| **CA-3** | Vista o drawer de detalle al seleccionar una misión finalizada mostrando el informe técnico íntegro (`reporte_terreno`): Resumen técnico, Acciones realizadas, Personas afectadas, Daños estimados, Observaciones y Estado final del terreno. | `CP-H24-WEB-07`, `CP-H24-WEB-08`, `CP-H24-API-03` | `BUG-H24-WEB-04` (`CORREGIDO`) | **Cumplido** |
| **CA-4** | Galería de archivos y fotos adjuntas (`adjunto`) vinculadas al reporte de terreno con visualizador previo. | `CP-H24-WEB-09`, `CP-H24-API-03` | Ninguno | **Cumplido** |
| **CA-5** | Alerta destacada cuando el reporte indica `requiere_apoyo_adicional: true` o constata damnificados para facilitar derivación a asistencia social (H25). | `CP-H24-WEB-10`, `CP-H24-WEB-11`, `CP-H24-WEB-12`, `CP-H24-WEB-13` | `BUG-H24-WEB-02`, `BUG-H24-WEB-04` (`CORREGIDO`) | **Cumplido** |
| **CA-6** | Control de acceso RBAC exigiendo permiso `misiones:leer`. | `CP-H24-WEB-01`, `CP-H24-WEB-02`, `CP-H24-WEB-15`, `CP-H24-API-01` | `BUG-H24-WEB-02` (`CORREGIDO`) | **Cumplido** |
