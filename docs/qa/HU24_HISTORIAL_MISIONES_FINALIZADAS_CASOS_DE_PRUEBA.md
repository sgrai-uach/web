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
> **Commits Evaluados (`sgrai-api`, verificación contractual cruzada):**  
> * `feat(misiones): ampliar listado con evaluador y filtros de cierre H24`  
> * `feat(misiones): exigir permiso misiones:leer con compatibilidad de terreno`  
> * `docs(misiones): documentar historial H24 e informes de terreno`  
> **Fecha de Ejecución Inicial QA:** 17/12/2026 23:40 (`America/Santiago`).  
> **Fecha de Re-Test:** `(Pendiente)`  
> **Estado de Certificación QA:** **RECHAZADO EN AUDITORÍA INICIAL — 5 DEFECTOS ABIERTOS (`1` Crítico, `3` Altos, `1` Medio)**

---

## 1. Resumen Ejecutivo de Pruebas

Durante la auditoría técnica de la rama `feature/h24-historial-misiones-informes` sobre `sgrai-web` se ejecutó inspección forense de código fuente, verificación de integración Gitflow frente a `origin/develop`, análisis estático (`ESLint`, `tsc`), compilación productiva (`next build --webpack`), pruebas unitarias y de integración en Vitest (tanto en `sgrai-web` como verificación cruzada de contratos en `sgrai-api`) y verificación de disponibilidad del entorno REST local.

Aunque la compilación y las suites de pruebas aisladas actualmente pasan sobre la rama local, la auditoría identificó **5 defectos reales** (`BUG-H24-WEB-01` a `BUG-H24-WEB-05`) que impiden aprobar la integración hacia `develop`, destacando un desfase de 93 commits con **12 archivos en conflicto real** (incluida una colisión de firma en `useMisiones`), omisiones de validación RBAC en `?vista=historial` y en el acceso al incidente H25, pérdida de mensajes `400 Bad Request` con despliegue simultáneo de resultados obsoletos ante rangos de fechas inválidos, omisión de `personasAfectadas` en informes finales de cuadrilla (`REPORTE_CUADRILLA`) y ausencia de capturas de pantalla obligatorias en el manual de usuario.

| Métrica | Resultado | Observaciones Técnicas |
|---|:---:|---|
| **Total de Casos Evaluados** | **26** | 5 Defectos (`BUG-H24-WEB-01` a `BUG-H24-WEB-05`) + 16 Casos Web + 4 Casos Contrato/Backend Vitest + 1 Caso E2E HTTP |
| **Casos Aprobados (`APROBADO`)** | **15** | 11 casos funcionales/UI Web + 4 casos contractuales/RBAC verificados en Vitest (`sgrai-api` y `sgrai-web`) |
| **Defectos Abiertos (`ABIERTO`)** | **5** | 1 Crítico (`BUG-H24-WEB-01`), 3 Altos (`BUG-H24-WEB-02` a `04`), 1 Medio (`BUG-H24-WEB-05`) |
| **Casos Fallidos (`FALLIDO`)** | **5** | `CP-H24-WEB-02`, `CP-H24-WEB-06`, `CP-H24-WEB-08`, `CP-H24-WEB-13`, `CP-H24-WEB-16` afectados por los defectos abiertos |
| **Casos Bloqueados (`BLOQUEADO`)** | **1** | `CP-H24-E2E-01` bloqueado por servidor local `sgrai-api` (`http://localhost:3001`) fuera de línea (`HTTP 000`) |
| **Tasa de Aprobación (% Pass)** | **60.0%** | `15 / 25` casos ejecutables aprobados (`57.7%` sobre el total incluyendo el bloqueo de API en vivo) |
| **Integración Gitflow (`origin/develop`)** | **NO APTO** | `93` commits atrás (`93  4`), `git merge-tree --write-tree origin/develop HEAD` falla (`exit code 1`) con **12 archivos en conflicto** |
| **Análisis Estático (`npm run lint`)** | **0 errores** | ESLint finaliza con `exit code 0` y sin uso de `next/font/google` (`OK: sin Google Fonts`) |
| **Chequeo de Tipos (`npx tsc --noEmit`)** | **0 errores** | Compilación de tipos limpia (`exit code 0`) tras `npx next typegen` |
| **Build de Producción (`npm run build`)** | **Exit 0** | `next build --webpack` (`Next.js 16.3.4`) genera `53/53` rutas sin errores |
| **Suite Focalizada HU-24 (`npm test -- -t "H24"`)** | **13/13 pass** | `6` archivos con coincidencias ejecutadas (`13 passed`, `1541 skipped` de `194` archivos) en `32.33s` |
| **Suite Focalizada Mando/Historial (8 archivos)** | **85/85 pass** | `8/8` archivos aprobados en `3.08s` (`HistorialMisionesView` 4, `MisionDetalleModal` 41, `useMisiones` 4, `usePermisosMando` 7, `misionesService` 18, `KanbanViewSwitcher` 8, `KanbanBoard.h40` 2, `KanbanBoard.rechazo` 1) |
| **Suite Global (`npm test`)** | **1554/1554 pass** | `194/194` archivos aprobados en `36.10s` sobre la rama aislada (pendiente tras rebase/merge con `origin/develop`) |
| **Verificación Unitaria Backend (`sgrai-api`)** | **38/38 pass** | `4/4` archivos (`mision-listado.test.ts` 9, `mision-listado.repository.test.ts` 2, `route.test.ts` 17, `mision.service.test.ts` 10) en `778ms` |

---

## 2. Registro Técnico de Defectos Detectados

| ID Defecto | Descripción Técnica del Defecto | Severidad | Módulo / Archivo Afectado | Fecha Detección | Estado | Fecha Re-Test | Solución / Commit |
|---|---|:---:|---|:---:|:---:|:---:|---|
| `BUG-H24-WEB-01` | **Desfase severo con `origin/develop` (93 commits atrás), 12 conflictos reales de fusión y colisión de firma en `useMisiones` (`UseMisionesOptions` vs `filtrosIniciales`).** | Crítica | `src/hooks/useMisiones.ts`, `src/hooks/useHistorialMisiones.ts`, `src/services/misionesService.ts`, `src/components/mando/KanbanBoard.tsx`, `src/components/mando/KanbanViewSwitcher.tsx`, `src/components/mando/mision/MisionDetalleModal.tsx`, `src/hooks/usePermisosMando.ts`, `src/types/api-generated.d.ts` y 6 archivos de prueba | 17/12/2026 23:40 | `ABIERTO` | `(Pendiente)` | Pendiente (Rechazado en Code Review) |
| `BUG-H24-WEB-02` | **Fallas de control de acceso RBAC: redirección silenciosa en `?vista=historial` sin `misiones:leer` (impidiendo ver `Acceso Restringido`), exposición sin guardias del botón `"Ver incidente y derivar (H25)"` y omisión de `misiones:leer` en `GestionModulosGrid`.** | Alta | `src/components/mando/KanbanBoard.tsx`, `src/components/mando/mision/MisionDetalleModal.tsx`, `src/components/gestion/GestionModulosGrid.tsx` | 17/12/2026 23:40 | `ABIERTO` | `(Pendiente)` | Pendiente (Rechazado en Code Review) |
| `BUG-H24-WEB-03` | **Ausencia de validación preventiva de rango de fechas en UI, descarte del mensaje `400 Bad Request` del backend, despliegue simultáneo de resultados obsoletos bajo el error, omisión del filtro transversal de delegación (`GEMINI.md § 5`) y duplicidad del botón `"Actualizar"`.** | Alta | `src/components/mando/historial/HistorialMisionesFiltros.tsx`, `src/components/mando/historial/HistorialMisionesView.tsx`, `src/hooks/useMisiones.ts`, `src/services/misionesService.ts` | 17/12/2026 23:40 | `ABIERTO` | `(Pendiente)` | Pendiente (Rechazado en Code Review) |
| `BUG-H24-WEB-04` | **Omisión del campo `Personas afectadas` y ocultamiento condicional de `Acciones realizadas` en informes finales de cuadrilla (`REPORTE_CUADRILLA`) dentro de `MisionReportesSection` (CA-3), además de uso de estado `mision` previo al tiempo real en `alertaSocialH24`.** | Alta | `src/components/mando/mision/MisionReportesSection.tsx`, `src/components/mando/mision/MisionDetalleModal.tsx` | 17/12/2026 23:40 | `ABIERTO` | `(Pendiente)` | Pendiente (Rechazado en Code Review) |
| `BUG-H24-WEB-05` | **Incumplimiento de `GEMINI.md § 7` en manual de usuario (ausencia de capturas en `docs/manuals/assets/h24-historial-misiones-finalizadas/`) y falta de cobertura de pruebas de integración para `KanbanBoard`, validación de fechas inválidas, `REPORTE_CUADRILLA` y errores HTTP `400`/`500`.** | Media | `docs/manuals/H24-historial-misiones-finalizadas.md`, `src/components/mando/historial/__tests__/HistorialMisionesView.test.tsx`, `src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx`, `src/services/__tests__/misionesService.test.ts` | 17/12/2026 23:40 | `ABIERTO` | `(Pendiente)` | Pendiente (Rechazado en Code Review) |

### Detalle Técnico de Causa Raíz por Defecto

#### `BUG-H24-WEB-01` (Crítica — Gitflow, Conflictos de Fusión y Colisión de Contrato)
- **Evidencia observada:** `git rev-list --left-right --count origin/develop...HEAD` retorna `93	4`. La simulación `git merge-tree --write-tree origin/develop HEAD` finaliza con código de salida `1` y **12 archivos en conflicto**: `KanbanBoard.tsx`, `KanbanBoard.h40.test.tsx`, `KanbanBoard.rechazo.test.tsx`, `KanbanViewSwitcher.test.tsx`, `MisionDetalleModal.tsx`, `MisionDetalleModal.test.tsx`, `useMisiones.ts`, `useMisiones.test.ts`, `usePermisosMando.ts`, `usePermisosMando.test.tsx`, `misionesService.ts` y `api-generated.d.ts`.
- **Impacto:**
  1. `origin/develop` ya evolucionó el tercer parámetro de `useMisiones(userId, enabled, opciones?: UseMisionesOptions)` (usado por H48/H51 con `{ initialLimit, rooms, filtrosExternos }`), mientras que esta rama agregó `filtrosIniciales?: Partial<FiltrosMisiones>` directamente como tercer parámetro (`src/hooks/useMisiones.ts:23`) e invocó `useMisiones(userId, enabled, FILTROS_HISTORIAL_MISIONES_DEFECTO)` en `src/hooks/useHistorialMisiones.ts:29`.
  2. `origin/develop` ya renombró `"Tablero Kanban"` a `"Tablero Incidentes"` (`KanbanViewSwitcher.tsx`), reemplazó `usePuedeLeerTelemetria` por `usePuedeVerMapaEncargado` en `KanbanBoard.tsx`, incorporó `ModalResolverIncidente` (H86), unificó `suscribirSalasSocket` + `aplicarMision` en `MisionDetalleModal.tsx` y corrigió `misionesService.obtenerDetalle` (`obtenerTokenSesion()` + cabecera `Authorization: Bearer` + mensaje `misiones:leer`).
  3. `src/types/api-generated.d.ts` diverge de `origin/develop` en contratos incorporados después del punto de ramificación (H19, H47, H48, H71, H72, H86).

#### `BUG-H24-WEB-02` (Alta — Control de Acceso RBAC y Flujo H25)
- **Redirección silenciosa en `?vista=historial` (`src/components/mando/KanbanBoard.tsx:198-241` y `1656-1666`):** Cuando un usuario sin `misiones:leer` pero con cualquier otro permiso de pestaña (`puedeVerKanban`, `puedeVerMapa`, `puedeLeerRecuperacion`, `puedeLeerPrevencion`) accede por URL directa a `/gestion/centro-incidentes?vista=historial`, el `useEffect` de fallback redirige silenciosamente a `vistaFallback`, haciendo inalcanzable el bloque `<AccesoDenegado />` de la línea `1665` y contradiciendo lo documentado en `docs/manuals/H24-historial-misiones-finalizadas.md:22`.
- **CTA H25 sin validación RBAC (`src/components/mando/KanbanBoard.tsx:1817-1820` y `src/components/mando/mision/MisionDetalleModal.tsx:957-967`):** `KanbanBoard` pasa `onVerIncidente` incondicionalmente a `MisionDetalleModal`. Si un usuario con `misiones:leer` pero sin permisos de incidente (`incidentes:kanban` ni `incidentes:leer`) presiona `"Ver incidente y derivar (H25)"`, se abre `IncidenteDetalleDrawer` y la consulta `GET /api/incidentes/{id}` falla con HTTP `403 Forbidden`. Asimismo, un perfil `Supervisor` en solo lectura (`incidentes:leer` sin `asistencia_social:crear`) visualiza el botón `"Ver incidente y derivar (H25)"` aunque no está habilitado para derivar.
- **Desalineación en grilla de inicio y cabecera (`src/components/gestion/GestionModulosGrid.tsx:53` y `src/components/mando/KanbanBoard.tsx:1484-1495`):** `navItems.ts:68` incluye `'misiones:leer'` para mostrar `Centro de Mando`, pero `GestionModulosGrid.tsx:53` lo omite. Además, `KanbanHeader` recibe `onAbrirPatrullas`, `onOpenCrearPrevencion` y `onOpenCrearRecuperacion` sin verificar permisos cuando el usuario entra únicamente a `historial`.

#### `BUG-H24-WEB-03` (Alta — Validación de Fechas, Manejo de Error HTTP 400 y Filtro de Delegación)
- **Validación ausente en cliente (`src/components/mando/historial/HistorialMisionesFiltros.tsx:127-153`):** Solo utiliza atributos HTML `min`/`max`, sin ejecutar validación JavaScript (`fechaDesde <= fechaHasta` y máximo `366` días, reutilizando `validarRangoFechasSupervision` de `src/lib/utils/timeUtils.ts:192`). Al introducir un rango inválido por teclado, pegado o parámetro, la petición llega al servidor.
- **Pérdida de detalle `400 Bad Request` (`src/services/misionesService.ts:145-167`):** Ante cualquier código distinto de `401` o `403`, `misionesService.listar` ignora `error.message` y `error.errors[]`, retornando el texto genérico `"Error 400 al consultar misiones."` en lugar de informar el error de rango de fechas.
- **Tabla inconsistente durante error (`src/hooks/useMisiones.ts:58-63` y `src/components/mando/historial/HistorialMisionesView.tsx:114-137`):** En respuesta fallida (`400`/`500`), `useMisiones` conserva las `misiones` y `meta` previas; `HistorialMisionesView` muestra `<InlineNotice variant="error">` pero mantiene renderizadas la tabla anterior y la paginación debajo del error.
- **Omisión de filtro por delegación y botón duplicado (`HistorialMisionesFiltros.tsx`, `HistorialMisionesView.tsx:76-91`):** El historial omite el filtro por delegación territorial requerido transversalmente para listados de misiones (`GEMINI.md § 5`) y duplica el botón `"Actualizar"` en la barra superior y en `FilterBar`.

#### `BUG-H24-WEB-04` (Alta — Informe Técnico `reporte_terreno` Incompleto en Cierres de Cuadrilla CA-3)
- **Omisión de `personasAfectadas` (`src/components/mando/mision/MisionReportesSection.tsx:979-1025`):** En la rama `esCierreCuadrilla` (`REPORTE_CUADRILLA`), la grilla `datos-cierre-cuadrilla-${reporte.id}` solo despliega `Estado Final del Terreno`, `Horas Hombre Invertidas`, `Daños Materiales Estimados` y `Asistencia Social (Ficha FIBE)`. El campo `reporte.personasAfectadas` no se muestra en ninguna parte de la tarjeta, aun cuando `sgrai-api` lo hereda y persiste en `cerrarMisionCuadrillaRepo` y `MisionDetalleModal` lo evalúa en el banner superior.
- **Ocultamiento condicional de `Acciones realizadas` (`MisionReportesSection.tsx:959-977`):** A diferencia de `VERIFICACION_CIERRE` (línea `1175`, que siempre exhibe la sección o `"Sin acciones registradas."`), la rama `esCierreCuadrilla` oculta el bloque si `accionesRealizadas` es nulo o coincide textualmente con `resumenTecnico`/`resumenFaenas`.
- **Lectura previa al tiempo real en `alertaSocialH24` (`src/components/mando/mision/MisionDetalleModal.tsx:809-858`):** `informeFinal` y `alertaSocialH24` evalúan `mision` en lugar de `misionConTiempoReal`, pudiendo desincronizarse si el cierre arriba por WebSocket mientras el modal permanece abierto.

#### `BUG-H24-WEB-05` (Media — Documentación de Usuario y Cobertura de Pruebas)
- **Manual sin capturas reales (`docs/manuals/H24-historial-misiones-finalizadas.md`):** No existen capturas de pantalla en `docs/manuals/assets/h24-historial-misiones-finalizadas/` ni enlaces gráficos en el manual, incumpliendo `GEMINI.md § 7`.
- **Cobertura insuficiente de pruebas (`HistorialMisionesView.test.tsx`, `MisionDetalleModal.test.tsx`, `misionesService.test.ts`):** Las 4 pruebas de `HistorialMisionesView.test.tsx` mockean completamente `useHistorialMisiones`; no existen pruebas de integración para `?vista=historial` en `KanbanBoard`, validación de rango de fechas inválido, detalle de informe `REPORTE_CUADRILLA` con personas afectadas ni extracción de errores `400`/`500` en `misionesService.listar`.

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
|---|---|---|---|---|---|---|---|---|:---:|:---:|:---:|---|
| `BUG-H24-WEB-01` | Integración Gitflow limpia contra `origin/develop`, compatibilidad de firma en `useMisiones` y sincronización de `api-generated.d.ts` y `obtenerDetalle` | Integración / Gitflow | Repositorio / CI | Crítica | Rama `feature/h24-historial-misiones-informes` comparada contra `origin/develop` | `git rev-list --left-right --count origin/develop...HEAD` y `git merge-tree --write-tree origin/develop HEAD` | `0` commits atrás o merge limpio (`exit 0`, `0` conflictos), firma unificada con `UseMisionesOptions` y paridad con H19/H48/H51/H86 | Rama `93` commits atrás (`93	4`), `git merge-tree` falla (`exit 1`) con **12 conflictos**, colisión de firma en `useMisiones` (`UseMisionesOptions` vs `filtrosIniciales`) y omisión de Bearer fallback en `obtenerDetalle` | **ABIERTO** | 17/12/2026 23:40 | `(Pendiente)` | Pendiente (Rechazado en Code Review) |
| `BUG-H24-WEB-02` | Bloqueo RBAC en acceso directo `?vista=historial` sin `misiones:leer`, validación de permisos en botón `"Ver incidente y derivar (H25)"` y alineación `GestionModulosGrid` | Seguridad / RBAC | Componente / Integración | Alta | Usuario autenticado sin `misiones:leer` (con `incidentes:kanban`), o usuario con `misiones:leer` sin `incidentes:kanban`/`asistencia_social:crear` | Navegación a `/gestion/centro-incidentes?vista=historial`; clic en `"Ver incidente y derivar (H25)"` en `MisionDetalleModal` | URL directa sin `misiones:leer` muestra `Acceso Restringido`; botón H25 solo visible con permisos de incidente/derivación; `GestionModulosGrid` habilita acceso con `misiones:leer` | `KanbanBoard` redirige silenciosamente a `vistaFallback` (rama `AccesoDenegado` inalcanzable); `onVerIncidente` se pasa sin guardias provocando `403` en drawer; `GestionModulosGrid` omite `misiones:leer` | **ABIERTO** | 17/12/2026 23:40 | `(Pendiente)` | Pendiente (Rechazado en Code Review) |
| `BUG-H24-WEB-03` | Validación de rango de fechas en cliente, manejo de error `400 Bad Request` sin resultados obsoletos, filtro por delegación y botón único de recarga | Validación / UX | Hook / Servicio / UI | Alta | Pestaña `Historial / Misiones Finalizadas` con resultados previos cargados | `fechaDesde: '2026-12-10'`, `fechaHasta: '2026-12-01'` (o rango `> 366` días), respuesta API `400` con `errors[]` | Bloquear o informar mensaje exacto de rango inválido sin mostrar tabla previa inconsistente; incluir selector por delegación y único botón `"Actualizar"` | `HistorialMisionesFiltros` no valida en JS; `misionesService.listar` retorna genérico `"Error 400 al consultar misiones."`; `HistorialMisionesView` conserva tabla previa bajo el aviso; falta filtro delegación y duplica `"Actualizar"` | **ABIERTO** | 17/12/2026 23:40 | `(Pendiente)` | Pendiente (Rechazado en Code Review) |
| `BUG-H24-WEB-04` | Renderizado completo de campos `reporte_terreno` (incluyendo `personasAfectadas` y `accionesRealizadas`) en `REPORTE_CUADRILLA` y estado en tiempo real en `alertaSocialH24` | Funcional / UI | Componente | Alta | Misión `ATENCION_CUADRILLA` en estado `COMPLETADA` con `REPORTE_CUADRILLA` (`personasAfectadas: 4`, `accionesRealizadas` igual o distinto al resumen) | `MisionDetalleModal` con `reporteTerreno` `tipoReporte: 'REPORTE_CUADRILLA'` | Mostrar explícitamente `Personas afectadas: 4`, `Acciones realizadas`, `Resumen técnico`, `Daños estimados`, `Observaciones` y `Estado final del terreno`; `alertaSocialH24` sobre `misionConTiempoReal` | La rama `esCierreCuadrilla` de `MisionReportesSection` omite completamente `personasAfectadas` y oculta `Acciones Realizadas` cuando es nulo o igual a `resumenTecnico`; `alertaSocialH24` lee `mision` | **ABIERTO** | 17/12/2026 23:40 | `(Pendiente)` | Pendiente (Rechazado en Code Review) |
| `BUG-H24-WEB-05` | Entrega de capturas reales en manual de usuario (`GEMINI.md § 7`) y cobertura de pruebas de integración para `KanbanBoard`, fechas inválidas y `REPORTE_CUADRILLA` | Documentación / Calidad | Docs / Tests | Media | Carpeta `docs/manuals/assets/` y suites Vitest de H24 | Revisión de `docs/manuals/H24-historial-misiones-finalizadas.md` y suites `HistorialMisionesView.test.tsx` / `MisionDetalleModal.test.tsx` | Manual enlazando capturas reales bajo `docs/manuals/assets/h24-historial-misiones-finalizadas/` y pruebas cubriendo RBAC en `KanbanBoard`, rango inválido y `REPORTE_CUADRILLA` | No existen capturas ni carpeta de assets para H24; `HistorialMisionesView.test.tsx` mockea `useHistorialMisiones` y no cubre `KanbanBoard`, `400` ni `REPORTE_CUADRILLA` | **ABIERTO** | 17/12/2026 23:40 | `(Pendiente)` | Pendiente (Rechazado en Code Review) |
| `CP-H24-WEB-01` | Visibilidad de la pestaña `"Historial / Misiones Finalizadas"` cuando el usuario posee permiso `misiones:leer` y ocultamiento cuando `mostrarHistorial=false` | Funcional / RBAC | Componente | Crítica | `KanbanViewSwitcher` y `usePuedeLeerMisiones` evaluados con sesión Encargado / Supervisor / Admin vs Call Center | `permisos: ['misiones:leer']`, `rolCodigo: 'ADMIN'` y `permisos: ['incidentes:avisos:leer']` | Mostrar botón `Historial / Misiones Finalizadas` con `aria-pressed` cuando tiene `misiones:leer` y ocultarlo cuando no lo tiene | Verificado en `KanbanViewSwitcher.test.tsx` (`8/8` pass) y `usePermisosMando.test.tsx` (`7/7` pass, `3/3` de `H24`) | **APROBADO** | 17/12/2026 23:40 | `-` | feat(mando): agregar historial de misiones finalizadas con filtros de cierre |
| `CP-H24-WEB-02` | Ocultamiento de pestaña y despliegue de pantalla `Acceso Restringido` al navegar por URL directa `?vista=historial` sin permiso `misiones:leer` | Seguridad / RBAC | Integración | Crítica | Usuario autenticado sin permiso `misiones:leer` pero con acceso a `kanban` o `mapa` | Ruta `/gestion/centro-incidentes?vista=historial` en `KanbanBoard` | Pestaña oculta y vista principal renderiza `<AccesoDenegado />` para la URL directa | `KanbanBoard` redirige silenciosamente hacia `vistaFallback` mediante `cambiarVistaActiva` sin mostrar `Acceso Restringido` (`BUG-H24-WEB-02`) | **FALLIDO** | 17/12/2026 23:40 | `(Pendiente)` | Pendiente (Rechazado en Code Review) |
| `CP-H24-WEB-03` | Consulta inicial filtrada exclusivamente por estado `COMPLETADA` y ordenamiento descendente por `fechaCierre` | Funcional / Contrato | Hook / Servicio | Crítica | Hook `useHistorialMisiones` montado con sesión autorizada | `estado: 'COMPLETADA'`, `ordenarPor: 'fechaCierre'`, `orden: 'desc'`, `page: 1`, `limit: 10` | Enviar `GET /api/misiones` con `estado=COMPLETADA`, `ordenarPor=fechaCierre` y `orden=desc` | Verificado en `useMisiones.test.ts` (`4/4` pass) y `misionesService.test.ts` (`18/18` pass) | **APROBADO** | 17/12/2026 23:40 | `-` | feat(mando): agregar historial de misiones finalizadas con filtros de cierre |
| `CP-H24-WEB-04` | Renderizado de las 7 columnas exigidas en tabla de historial (código, tipo, incidente, unidad patrulla/cuadrilla, inicio, cierre y evaluador) | Funcional / UI | Componente | Crítica | Listado retornado con misión `COMPLETADA` (`MIS-2026-0024`) | `tipoMision: 'VERIFICACION'`, `incidenteCodigo: 'INC-2026-0024'`, `patrullaNombre: 'Patrulla Alfa'`, `evaluadorNombre: 'Carlos Gómez'`, fechas ISO | Mostrar todas las columnas en lenguaje natural y fechas formateadas en `America/Santiago`, más acción `"Ver informe"` | Verificado en `HistorialMisionesView.test.tsx` (`4/4` pass) e inspección de `HistorialMisionesTabla.tsx` | **APROBADO** | 17/12/2026 23:40 | `-` | feat(mando): agregar historial de misiones finalizadas con filtros de cierre |
| `CP-H24-WEB-05` | Filtrado válido por rango de fechas de cierre (`fechaDesde` / `fechaHasta`), tipo de misión y búsqueda textual con reseteo a `page=1` | Funcional / Contrato | Hook / Componente | Alta | `HistorialMisionesView` / `useMisiones` con filtros por defecto | `fechaDesde: '2026-11-01'`, `fechaHasta: '2026-11-30'`, `limpiarFiltros()` | Emitir filtros de fecha, reiniciar `page` a `1` y restaurar `estado: 'COMPLETADA'` al limpiar filtros | Verificado en `HistorialMisionesView.test.tsx`, `useMisiones.test.ts` y `misionesService.test.ts` | **APROBADO** | 17/12/2026 23:40 | `-` | feat(mando): agregar historial de misiones finalizadas con filtros de cierre |
| `CP-H24-WEB-06` | Validación de rango de fechas inválido (`fechaDesde > fechaHasta` o `> 366` días) informando error claro sin mostrar resultados inconsistentes | Validación / UX | Componente / Servicio | Alta | Vista historial con datos previos cargados | `fechaDesde: '2026-12-10'`, `fechaHasta: '2026-12-01'`, respuesta `400 Bad Request` | Informar error de rango en español e impedir exhibición de filas inconsistentes de la consulta previa | Se envía petición al backend, se descarta mensaje `400` (`"Error 400 al consultar misiones."`) y se mantienen filas previas visibles (`BUG-H24-WEB-03`) | **FALLIDO** | 17/12/2026 23:40 | `(Pendiente)` | Pendiente (Rechazado en Code Review) |
| `CP-H24-WEB-07` | Apertura del modal de detalle completo al pulsar `"Ver informe"` sobre una misión finalizada | Funcional / UI | Componente | Alta | Fila de misión finalizada en `HistorialMisionesTabla` | Clic en `"Ver informe técnico final de la misión MIS-2026-0024"` y carga `GET /api/misiones/{id}` | Invocar `onSelectMision(id)` y desplegar `MisionDetalleModal` con el detalle de la misión | Validado en `HistorialMisionesView.test.tsx` (`onSelectMision`) y `MisionDetalleModal.test.tsx` (`41/41` pass) | **APROBADO** | 17/12/2026 23:40 | `-` | feat(mando): mostrar alerta social y campos del informe final H24 |
| `CP-H24-WEB-08` | Despliegue íntegro de campos del `reporte_terreno` (resumen, acciones, personas afectadas, daños, observaciones y estado final) para patrulla y cuadrilla | Funcional / UI | Componente | Crítica | `MisionDetalleModal` abierto sobre misión `COMPLETADA` (`VERIFICACION_CIERRE` y `REPORTE_CUADRILLA`) | `REPORTE_CUADRILLA` con `personasAfectadas: 4`, `accionesRealizadas`, `estadoTerreno: 'CRITICO'`, `danosEstimados`, `observaciones` | Exhibir los 6 campos exigidos por CA-3 tanto en cierre de patrulla como en cierre de cuadrilla | `VERIFICACION_CIERRE` los muestra (`MisionDetalleModal.test.tsx` pass), pero `REPORTE_CUADRILLA` omite `personasAfectadas` y condiciona `accionesRealizadas` (`BUG-H24-WEB-04`) | **FALLIDO** | 17/12/2026 23:40 | `(Pendiente)` | Pendiente (Rechazado en Code Review) |
| `CP-H24-WEB-09` | Despliegue de galería de archivos y fotos adjuntas (`MisionEvidenciasGallery`) y visor previo Lightbox con cierre mediante tecla `Esc` | Funcional / Multimedia | Componente | Alta | Informe de terreno con adjuntos imagen, video y PDF | Miniatura `{ nombreArchivo: 'evidencia_1.jpg', tipoMime: 'image/jpeg', url: '/uploads/evidencia_1.jpg' }`, clic y `Esc` | Mostrar miniaturas de evidencias, abrir visor previo correspondiente y cerrar al presionar botón o tecla `Esc` | Verificado en `MisionDetalleModal.test.tsx` (`41/41` pass) e inspección de `MisionEvidenciasGallery.tsx` / `MisionEvidenciaLightbox.tsx` | **APROBADO** | 17/12/2026 23:40 | `-` | feat(mando): mostrar alerta social y campos del informe final H24 |
| `CP-H24-WEB-10` | Visualización de alerta destacada de seguimiento social cuando el informe final constata damnificados (`personasAfectadas > 0`) | Funcional / Negocio | Componente | Alta | Misión `COMPLETADA` con `personasAfectadas: 4` en informe final | `personasAfectadas: 4`, `requiereApoyoAdicional: false`, `requiereAsistenciaSocial: false` | Mostrar banner `alerta-seguimiento-social-h24` indicando cantidad de personas damnificadas | Verificado en `MisionDetalleModal.test.tsx` (`H24: debe mostrar la alerta de seguimiento social...`) | **APROBADO** | 17/12/2026 23:40 | `-` | feat(mando): mostrar alerta social y campos del informe final H24 |
| `CP-H24-WEB-11` | Visualización de alerta destacada cuando el informe final declara `requiereApoyoAdicional: true` o `requiereAsistenciaSocial: true` | Funcional / Negocio | Componente | Alta | Misión `COMPLETADA` con `requiereApoyoAdicional: true` o FIBE requerido | `requiereApoyoAdicional: true`, `requiereAsistenciaSocial: true` | Mostrar banner `alerta-seguimiento-social-h24` detallando los motivos de apoyo adicional y FIBE | Verificado en `MisionDetalleModal.test.tsx` (`41/41` pass) | **APROBADO** | 17/12/2026 23:40 | `-` | feat(mando): mostrar alerta social y campos del informe final H24 |
| `CP-H24-WEB-12` | Ocultamiento de alerta social cuando el informe final no registra damnificados, apoyo adicional ni FIBE | Funcional / Negocio | Componente | Media | Misión `COMPLETADA` con `personasAfectadas: 0`, `requiereApoyoAdicional: false`, `requiereAsistenciaSocial: false` | `MisionDetalleModal` con informe final sin afectación social | No renderizar `alerta-seguimiento-social-h24` | Verificado en `MisionDetalleModal.test.tsx` (`H24: no debe mostrar la alerta social...`) | **APROBADO** | 17/12/2026 23:40 | `-` | feat(mando): mostrar alerta social y campos del informe final H24 |
| `CP-H24-WEB-13` | Flujo de derivación H25 desde botón `"Ver incidente y derivar (H25)"` con cierre de modal, apertura de drawer y validación RBAC | Seguridad / Integración | Modal / Drawer | Alta | Banner social visible y usuarios con y sin permiso de incidente/derivación | Clic en `"Ver incidente y derivar (H25)"` con `onVerIncidente` desde `KanbanBoard` | Ejecutar `onVerIncidente(incidenteId)` solo para usuarios autorizados, cerrando modal y abriendo drawer sin errores `403` | Callback validado en `MisionDetalleModal.test.tsx`, pero `KanbanBoard` pasa `onVerIncidente` sin verificar permisos de incidente ni `asistencia_social:crear` (`BUG-H24-WEB-02`) | **FALLIDO** | 17/12/2026 23:40 | `(Pendiente)` | Pendiente (Rechazado en Code Review) |
| `CP-H24-WEB-14` | Despliegue de estado vacío amigable cuando no existen misiones finalizadas | Funcional / UX | Componente | Media | Respuesta `200 OK` con `data: []` y `total: 0` | `misiones: []`, `meta.total: 0`, `hayFiltrosActivos: false` | Mostrar título `"No se encontraron misiones finalizadas"` y descripción institucional | Verificado en `HistorialMisionesView.test.tsx` (`4/4` pass) | **APROBADO** | 17/12/2026 23:40 | `-` | feat(mando): agregar historial de misiones finalizadas con filtros de cierre |
| `CP-H24-WEB-15` | Despliegue de pantalla `Acceso Restringido` cuando la API responde `403 Forbidden` en `HistorialMisionesView` | Seguridad / Resiliencia | Hook / Componente | Alta | Respuesta `{ exito: false, codigoError: 403 }` desde `misionesService.listar` | `esForbidden: true` en `useMisiones` y `HistorialMisionesView` | Propagar `esForbidden = true` y renderizar `<AccesoDenegadoState />` mencionando `misiones:leer` | Verificado en `useMisiones.test.ts` (`4/4` pass) y `HistorialMisionesView.test.tsx` (`4/4` pass) | **APROBADO** | 17/12/2026 23:40 | `-` | feat(mando): agregar historial de misiones finalizadas con filtros de cierre |
| `CP-H24-WEB-16` | Cumplimiento integral de CI local (`lint`, `tsc`, `build`, `npm test`), Noto Sans auto-alojada, Gitflow y manual de usuario con capturas (`GEMINI.md § 7`) | Calidad / Docs / CI | Sistema | Crítica | Rama `feature/h24-historial-misiones-informes` evaluada integralmente | `npm run lint`, `tsc --noEmit`, `npm run build`, `npm test`, `grep next/font/google`, `git merge-tree`, `docs/manuals/H24*` | CI local limpio, `0` conflictos contra `origin/develop` y manual con capturas reales en `docs/manuals/assets/` | `lint`/`tsc`/`build`/`npm test` (`1554/1554`) pasan en la rama aislada, pero falla por `12` conflictos con `origin/develop` y ausencia de capturas en manual (`BUG-H24-WEB-01`, `BUG-H24-WEB-05`) | **FALLIDO** | 17/12/2026 23:40 | `(Pendiente)` | Pendiente (Rechazado en Code Review) |
| `CP-H24-API-01` | Validación RBAC en `GET /api/misiones`: `401` sin token, `403` sin `misiones:leer` y compatibilidad PWA por `patrullaId`/`cuadrillaId` | Seguridad / RBAC | Route Handler (`api`) | Crítica | Suite `src/app/api/misiones/__tests__/route.test.ts` en `sgrai-api` | `GET /api/misiones?estado=COMPLETADA` sin token, sin permiso y con `?patrullaId=...` (`misiones:terreno:verificar`) | Retornar `401`, `403` con mensaje `misiones:leer` y `200` para unidad de terreno autorizada | Verificado en `route.test.ts` (`17/17` pass) | **APROBADO** | 17/12/2026 23:40 | `-` | feat(misiones): exigir permiso misiones:leer con compatibilidad de terreno |
| `CP-H24-API-02` | Validación de filtros H24 (`estado=COMPLETADA`, `fechaDesde`/`fechaHasta` en `America/Santiago`, `ordenarPor=fechaCierre`) y rechazo `400` en rango inválido | Funcional / Esquema | Schema / Repo (`api`) | Crítica | Suites `mision-listado.test.ts` y `mision-listado.repository.test.ts` en `sgrai-api` | `fechaDesde: '2026-11-01'`, `fechaHasta: '2026-11-30'`, `desde > hasta` y rango `> 366` días | Aceptar rango válido, filtrar sobre `mision.fecha_cierre` en `America/Santiago` y rechazar rangos inválidos | Verificado en `mision-listado.test.ts` (`9/9` pass) y `mision-listado.repository.test.ts` (`2/2` pass) | **APROBADO** | 17/12/2026 23:40 | `-` | feat(misiones): ampliar listado con evaluador y filtros de cierre H24 |
| `CP-H24-API-03` | Proyección de `evaluadorId`/`evaluadorNombre` en listado y entrega íntegra de `reportesTerreno[]` + `adjuntos[]` en servicio de detalle | Funcional / Contrato | Service (`api`) | Alta | Suite `mision.service.test.ts` en `sgrai-api` | `evaluador_nombre: 'Carlos Gómez'`, detalle de misión con `reportesTerreno` y `adjuntos` | Proyectar `evaluadorId`/`evaluadorNombre` y mapear reporte completo con evidencias adjuntas | Verificado en `mision-listado.test.ts` (`9/9` pass) y `mision.service.test.ts` (`10/10` pass) | **APROBADO** | 17/12/2026 23:40 | `-` | feat(misiones): ampliar listado con evaluador y filtros de cierre H24 |
| `CP-H24-API-04` | Sincronización de contrato OpenAPI (`src/types/api-generated.d.ts`) y consumo tipado en `misionesService.listar` sin tipos manuales | Contrato / OpenAPI | DAL (`web`) | Alta | Archivo `src/types/api-generated.d.ts` y `misionesService.ts` | Inspección de `paths['/api/misiones']['get']`, `evaluadorNombre`, `fechaDesde`, `fechaHasta`, `fechaCierre` | Contrato generado con campos H24 y consumido vía `apiClient.GET` con `npx tsc --noEmit` limpio | Verificado en `api-generated.d.ts`, `misionesService.test.ts` (`18/18` pass) y `tsc --noEmit` (`exit 0`) | **APROBADO** | 17/12/2026 23:40 | `-` | chore(types): regenerar contrato OpenAPI para historial H24 |
| `CP-H24-E2E-01` | Verificación HTTP en vivo contra `sgrai-api` (`GET /openapi.json`, `GET /api/misiones?estado=COMPLETADA`, `GET /api/misiones/{id}`, `400`/`401`/`403`) | Integración E2E | API REST en Vivo | Crítica | Servicio `sgrai-api` ejecutándose en `http://localhost:3001` con PostgreSQL activo | `curl -s -o /dev/null -w "api:%{http_code}" http://localhost:3001/openapi.json` y batería `curl` JWT | `200 OK` en OpenAPI y endpoints autenticados; `400`/`401`/`403` según reglas RBAC y rango de fechas | Servidor local `http://localhost:3001` fuera de línea durante la auditoría (`HTTP 000`, código de salida `7`) | **BLOQUEADO** | 17/12/2026 23:40 | `(Pendiente)` | Pendiente (Rechazado en Code Review) |

---

## 4. Bloque TSV para Google Sheets

```tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H24-WEB-01	Integración Gitflow limpia contra origin/develop, compatibilidad de firma en useMisiones y sincronización de api-generated.d.ts y obtenerDetalle	Integración / Gitflow	Repositorio / CI	Crítica	Rama feature/h24-historial-misiones-informes comparada contra origin/develop	git rev-list --left-right --count origin/develop...HEAD y git merge-tree --write-tree origin/develop HEAD	0 commits atrás o merge limpio (exit 0, 0 conflictos), firma unificada con UseMisionesOptions y paridad con H19/H48/H51/H86	Rama 93 commits atrás (93/4), git merge-tree falla (exit 1) con 12 conflictos, colisión de firma en useMisiones (UseMisionesOptions vs filtrosIniciales) y omisión de Bearer fallback en obtenerDetalle	ABIERTO	17/12/2026 23:40	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H24-WEB-02	Bloqueo RBAC en acceso directo ?vista=historial sin misiones:leer, validación de permisos en botón "Ver incidente y derivar (H25)" y alineación GestionModulosGrid	Seguridad / RBAC	Componente / Integración	Alta	Usuario autenticado sin misiones:leer (con incidentes:kanban), o usuario con misiones:leer sin incidentes:kanban/asistencia_social:crear	Navegación a /gestion/centro-incidentes?vista=historial; clic en "Ver incidente y derivar (H25)" en MisionDetalleModal	URL directa sin misiones:leer muestra Acceso Restringido; botón H25 solo visible con permisos de incidente/derivación; GestionModulosGrid habilita acceso con misiones:leer	KanbanBoard redirige silenciosamente a vistaFallback (rama AccesoDenegado inalcanzable); onVerIncidente se pasa sin guardias provocando 403 en drawer; GestionModulosGrid omite misiones:leer	ABIERTO	17/12/2026 23:40	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H24-WEB-03	Ausencia de validación preventiva de rango de fechas en cliente, descarte de mensaje 400 Bad Request, despliegue simultáneo de resultados obsoletos, omisión de delegación y botón duplicado	Validación / UX	Hook / Servicio / UI	Alta	Pestaña Historial / Misiones Finalizadas con resultados previos cargados	fechaDesde: '2026-12-10', fechaHasta: '2026-12-01' (o rango > 366 días), respuesta API 400 con errors[]	Bloquear o informar mensaje exacto de rango inválido sin mostrar tabla previa inconsistente; incluir selector por delegación y único botón "Actualizar"	HistorialMisionesFiltros no valida en JS; misionesService.listar retorna genérico "Error 400 al consultar misiones."; HistorialMisionesView conserva tabla previa bajo el aviso; falta filtro delegación y duplica "Actualizar"	ABIERTO	17/12/2026 23:40	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H24-WEB-04	Renderizado completo de campos reporte_terreno (incluyendo personasAfectadas y accionesRealizadas) en REPORTE_CUADRILLA y estado en tiempo real en alertaSocialH24	Funcional / UI	Componente	Alta	Misión ATENCION_CUADRILLA en estado COMPLETADA con REPORTE_CUADRILLA (personasAfectadas: 4, accionesRealizadas igual o distinto al resumen)	MisionDetalleModal con reporteTerreno tipoReporte: 'REPORTE_CUADRILLA'	Mostrar explícitamente Personas afectadas: 4, Acciones realizadas, Resumen técnico, Daños estimados, Observaciones y Estado final del terreno; alertaSocialH24 sobre misionConTiempoReal	La rama esCierreCuadrilla de MisionReportesSection omite completamente personasAfectadas y oculta Acciones Realizadas cuando es nulo o igual a resumenTecnico; alertaSocialH24 lee mision	ABIERTO	17/12/2026 23:40	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H24-WEB-05	Entrega de capturas reales en manual de usuario (GEMINI.md § 7) y cobertura de pruebas de integración para KanbanBoard, fechas inválidas y REPORTE_CUADRILLA	Documentación / Calidad	Docs / Tests	Media	Carpeta docs/manuals/assets/ y suites Vitest de H24	Revisión de docs/manuals/H24-historial-misiones-finalizadas.md y suites HistorialMisionesView.test.tsx / MisionDetalleModal.test.tsx	Manual enlazando capturas reales bajo docs/manuals/assets/h24-historial-misiones-finalizadas/ y pruebas cubriendo RBAC en KanbanBoard, rango inválido y REPORTE_CUADRILLA	No existen capturas ni carpeta de assets para H24; HistorialMisionesView.test.tsx mockea useHistorialMisiones y no cubre KanbanBoard, 400 ni REPORTE_CUADRILLA	ABIERTO	17/12/2026 23:40	(Pendiente)	Pendiente (Rechazado en Code Review)
CP-H24-WEB-01	Visibilidad de la pestaña "Historial / Misiones Finalizadas" cuando el usuario posee permiso misiones:leer y ocultamiento cuando mostrarHistorial=false	Funcional / RBAC	Componente	Crítica	KanbanViewSwitcher y usePuedeLeerMisiones evaluados con sesión Encargado / Supervisor / Admin vs Call Center	permisos: ['misiones:leer'], rolCodigo: 'ADMIN' y permisos: ['incidentes:avisos:leer']	Mostrar botón Historial / Misiones Finalizadas con aria-pressed cuando tiene misiones:leer y ocultarlo cuando no lo tiene	Verificado en KanbanViewSwitcher.test.tsx (8/8 pass) y usePermisosMando.test.tsx (7/7 pass, 3/3 de H24)	APROBADO	17/12/2026 23:40	-	feat(mando): agregar historial de misiones finalizadas con filtros de cierre
CP-H24-WEB-02	Ocultamiento de pestaña y despliegue de pantalla Acceso Restringido al navegar por URL directa ?vista=historial sin permiso misiones:leer	Seguridad / RBAC	Integración	Crítica	Usuario autenticado sin permiso misiones:leer pero con acceso a kanban o mapa	Ruta /gestion/centro-incidentes?vista=historial en KanbanBoard	Pestaña oculta y vista principal renderiza AccesoDenegado para la URL directa	KanbanBoard redirige silenciosamente hacia vistaFallback mediante cambiarVistaActiva sin mostrar Acceso Restringido (BUG-H24-WEB-02)	FALLIDO	17/12/2026 23:40	(Pendiente)	Pendiente (Rechazado en Code Review)
CP-H24-WEB-03	Consulta inicial filtrada exclusivamente por estado COMPLETADA y ordenamiento descendente por fechaCierre	Funcional / Contrato	Hook / Servicio	Crítica	Hook useHistorialMisiones montado con sesión autorizada	estado: 'COMPLETADA', ordenarPor: 'fechaCierre', orden: 'desc', page: 1, limit: 10	Enviar GET /api/misiones con estado=COMPLETADA, ordenarPor=fechaCierre y orden=desc	Verificado en useMisiones.test.ts (4/4 pass) y misionesService.test.ts (18/18 pass)	APROBADO	17/12/2026 23:40	-	feat(mando): agregar historial de misiones finalizadas con filtros de cierre
CP-H24-WEB-04	Renderizado de las 7 columnas exigidas en tabla de historial (código, tipo, incidente, unidad patrulla/cuadrilla, inicio, cierre y evaluador)	Funcional / UI	Componente	Crítica	Listado retornado con misión COMPLETADA (MIS-2026-0024)	tipoMision: 'VERIFICACION', incidenteCodigo: 'INC-2026-0024', patrullaNombre: 'Patrulla Alfa', evaluadorNombre: 'Carlos Gómez', fechas ISO	Mostrar todas las columnas en lenguaje natural y fechas formateadas en America/Santiago, más acción "Ver informe"	Verificado en HistorialMisionesView.test.tsx (4/4 pass) e inspección de HistorialMisionesTabla.tsx	APROBADO	17/12/2026 23:40	-	feat(mando): agregar historial de misiones finalizadas con filtros de cierre
CP-H24-WEB-05	Filtrado válido por rango de fechas de cierre (fechaDesde / fechaHasta), tipo de misión y búsqueda textual con reseteo a page=1	Funcional / Contrato	Hook / Componente	Alta	HistorialMisionesView / useMisiones con filtros por defecto	fechaDesde: '2026-11-01', fechaHasta: '2026-11-30', limpiarFiltros()	Emitir filtros de fecha, reiniciar page a 1 y restaurar estado: 'COMPLETADA' al limpiar filtros	Verificado en HistorialMisionesView.test.tsx, useMisiones.test.ts y misionesService.test.ts	APROBADO	17/12/2026 23:40	-	feat(mando): agregar historial de misiones finalizadas con filtros de cierre
CP-H24-WEB-06	Validación de rango de fechas inválido (fechaDesde > fechaHasta o > 366 días) informando error claro sin mostrar resultados inconsistentes	Validación / UX	Componente / Servicio	Alta	Vista historial con datos previos cargados	fechaDesde: '2026-12-10', fechaHasta: '2026-12-01', respuesta 400 Bad Request	Informar error de rango en español e impedir exhibición de filas inconsistentes de la consulta previa	Se envía petición al backend, se descarta mensaje 400 ("Error 400 al consultar misiones.") y se mantienen filas previas visibles (BUG-H24-WEB-03)	FALLIDO	17/12/2026 23:40	(Pendiente)	Pendiente (Rechazado en Code Review)
CP-H24-WEB-07	Apertura del modal de detalle completo al pulsar "Ver informe" sobre una misión finalizada	Funcional / UI	Componente	Alta	Fila de misión finalizada en HistorialMisionesTabla	Clic en "Ver informe técnico final de la misión MIS-2026-0024" y carga GET /api/misiones/{id}	Invocar onSelectMision(id) y desplegar MisionDetalleModal con el detalle de la misión	Validado en HistorialMisionesView.test.tsx (onSelectMision) y MisionDetalleModal.test.tsx (41/41 pass)	APROBADO	17/12/2026 23:40	-	feat(mando): mostrar alerta social y campos del informe final H24
CP-H24-WEB-08	Despliegue íntegro de campos del reporte_terreno (resumen, acciones, personas afectadas, daños, observaciones y estado final) para patrulla y cuadrilla	Funcional / UI	Componente	Crítica	MisionDetalleModal abierto sobre misión COMPLETADA (VERIFICACION_CIERRE y REPORTE_CUADRILLA)	REPORTE_CUADRILLA con personasAfectadas: 4, accionesRealizadas, estadoTerreno: 'CRITICO', danosEstimados, observaciones	Exhibir los 6 campos exigidos por CA-3 tanto en cierre de patrulla como en cierre de cuadrilla	VERIFICACION_CIERRE los muestra (MisionDetalleModal.test.tsx pass), pero REPORTE_CUADRILLA omite personasAfectadas y condiciona accionesRealizadas (BUG-H24-WEB-04)	FALLIDO	17/12/2026 23:40	(Pendiente)	Pendiente (Rechazado en Code Review)
CP-H24-WEB-09	Despliegue de galería de archivos y fotos adjuntas (MisionEvidenciasGallery) y visor previo Lightbox con cierre mediante tecla Esc	Funcional / Multimedia	Componente	Alta	Informe de terreno con adjuntos imagen, video y PDF	Miniatura { nombreArchivo: 'evidencia_1.jpg', tipoMime: 'image/jpeg', url: '/uploads/evidencia_1.jpg' }, clic y Esc	Mostrar miniaturas de evidencias, abrir visor previo correspondiente y cerrar al presionar botón o tecla Esc	Verificado en MisionDetalleModal.test.tsx (41/41 pass) e inspección de MisionEvidenciasGallery.tsx / MisionEvidenciaLightbox.tsx	APROBADO	17/12/2026 23:40	-	feat(mando): mostrar alerta social y campos del informe final H24
CP-H24-WEB-10	Visualización de alerta destacada de seguimiento social cuando el informe final constata damnificados (personasAfectadas > 0)	Funcional / Negocio	Componente	Alta	Misión COMPLETADA con personasAfectadas: 4 en informe final	personasAfectadas: 4, requiereApoyoAdicional: false, requiereAsistenciaSocial: false	Mostrar banner alerta-seguimiento-social-h24 indicando cantidad de personas damnificadas	Verificado en MisionDetalleModal.test.tsx (H24: debe mostrar la alerta de seguimiento social...)	APROBADO	17/12/2026 23:40	-	feat(mando): mostrar alerta social y campos del informe final H24
CP-H24-WEB-11	Visualización de alerta destacada cuando el informe final declara requiereApoyoAdicional: true o requiereAsistenciaSocial: true	Funcional / Negocio	Componente	Alta	Misión COMPLETADA con requiereApoyoAdicional: true o FIBE requerido	requiereApoyoAdicional: true, requiereAsistenciaSocial: true	Mostrar banner alerta-seguimiento-social-h24 detallando los motivos de apoyo adicional y FIBE	Verificado en MisionDetalleModal.test.tsx (41/41 pass)	APROBADO	17/12/2026 23:40	-	feat(mando): mostrar alerta social y campos del informe final H24
CP-H24-WEB-12	Ocultamiento de alerta social cuando el informe final no registra damnificados, apoyo adicional ni FIBE	Funcional / Negocio	Componente	Media	Misión COMPLETADA con personasAfectadas: 0, requiereApoyoAdicional: false, requiereAsistenciaSocial: false	MisionDetalleModal con informe final sin afectación social	No renderizar alerta-seguimiento-social-h24	Verificado en MisionDetalleModal.test.tsx (H24: no debe mostrar la alerta social...)	APROBADO	17/12/2026 23:40	-	feat(mando): mostrar alerta social y campos del informe final H24
CP-H24-WEB-13	Flujo de derivación H25 desde botón "Ver incidente y derivar (H25)" con cierre de modal, apertura de drawer y validación RBAC	Seguridad / Integración	Modal / Drawer	Alta	Banner social visible y usuarios con y sin permiso de incidente/derivación	Clic en "Ver incidente y derivar (H25)" con onVerIncidente desde KanbanBoard	Ejecutar onVerIncidente(incidenteId) solo para usuarios autorizados, cerrando modal y abriendo drawer sin errores 403	Callback validado en MisionDetalleModal.test.tsx, pero KanbanBoard pasa onVerIncidente sin verificar permisos de incidente ni asistencia_social:crear (BUG-H24-WEB-02)	FALLIDO	17/12/2026 23:40	(Pendiente)	Pendiente (Rechazado en Code Review)
CP-H24-WEB-14	Despliegue de estado vacío amigable cuando no existen misiones finalizadas	Funcional / UX	Componente	Media	Respuesta 200 OK con data: [] y total: 0	misiones: [], meta.total: 0, hayFiltrosActivos: false	Mostrar título "No se encontraron misiones finalizadas" y descripción institucional	Verificado en HistorialMisionesView.test.tsx (4/4 pass)	APROBADO	17/12/2026 23:40	-	feat(mando): agregar historial de misiones finalizadas con filtros de cierre
CP-H24-WEB-15	Despliegue de pantalla Acceso Restringido cuando la API responde 403 Forbidden en HistorialMisionesView	Seguridad / Resiliencia	Hook / Componente	Alta	Respuesta { exito: false, codigoError: 403 } desde misionesService.listar	esForbidden: true en useMisiones y HistorialMisionesView	Propagar esForbidden = true y renderizar AccesoDenegadoState mencionando misiones:leer	Verificado en useMisiones.test.ts (4/4 pass) y HistorialMisionesView.test.tsx (4/4 pass)	APROBADO	17/12/2026 23:40	-	feat(mando): agregar historial de misiones finalizadas con filtros de cierre
CP-H24-WEB-16	Cumplimiento integral de CI local (lint, tsc, build, npm test), Noto Sans auto-alojada, Gitflow y manual de usuario con capturas (GEMINI.md § 7)	Calidad / Docs / CI	Sistema	Crítica	Rama feature/h24-historial-misiones-informes evaluada integralmente	npm run lint, tsc --noEmit, npm run build, npm test, grep next/font/google, git merge-tree, docs/manuals/H24*	CI local limpio, 0 conflictos contra origin/develop y manual con capturas reales en docs/manuals/assets/	lint/tsc/build/npm test (1554/1554) pasan en la rama aislada, pero falla por 12 conflictos con origin/develop y ausencia de capturas en manual (BUG-H24-WEB-01, BUG-H24-WEB-05)	FALLIDO	17/12/2026 23:40	(Pendiente)	Pendiente (Rechazado en Code Review)
CP-H24-API-01	Validación RBAC en GET /api/misiones: 401 sin token, 403 sin misiones:leer y compatibilidad PWA por patrullaId/cuadrillaId	Seguridad / RBAC	Route Handler (api)	Crítica	Suite src/app/api/misiones/__tests__/route.test.ts en sgrai-api	GET /api/misiones?estado=COMPLETADA sin token, sin permiso y con ?patrullaId=... (misiones:terreno:verificar)	Retornar 401, 403 con mensaje misiones:leer y 200 para unidad de terreno autorizada	Verificado en route.test.ts (17/17 pass)	APROBADO	17/12/2026 23:40	-	feat(misiones): exigir permiso misiones:leer con compatibilidad de terreno
CP-H24-API-02	Validación de filtros H24 (estado=COMPLETADA, fechaDesde/fechaHasta en America/Santiago, ordenarPor=fechaCierre) y rechazo 400 en rango inválido	Funcional / Esquema	Schema / Repo (api)	Crítica	Suites mision-listado.test.ts y mision-listado.repository.test.ts en sgrai-api	fechaDesde: '2026-11-01', fechaHasta: '2026-11-30', desde > hasta y rango > 366 días	Aceptar rango válido, filtrar sobre mision.fecha_cierre en America/Santiago y rechazar rangos inválidos	Verificado en mision-listado.test.ts (9/9 pass) y mision-listado.repository.test.ts (2/2 pass)	APROBADO	17/12/2026 23:40	-	feat(misiones): ampliar listado con evaluador y filtros de cierre H24
CP-H24-API-03	Proyección de evaluadorId/evaluadorNombre en listado y entrega íntegra de reportesTerreno[] + adjuntos[] en servicio de detalle	Funcional / Contrato	Service (api)	Alta	Suite mision.service.test.ts en sgrai-api	evaluador_nombre: 'Carlos Gómez', detalle de misión con reportesTerreno y adjuntos	Proyectar evaluadorId/evaluadorNombre y mapear reporte completo con evidencias adjuntas	Verificado en mision-listado.test.ts (9/9 pass) y mision.service.test.ts (10/10 pass)	APROBADO	17/12/2026 23:40	-	feat(misiones): ampliar listado con evaluador y filtros de cierre H24
CP-H24-API-04	Sincronización de contrato OpenAPI (src/types/api-generated.d.ts) y consumo tipado en misionesService.listar sin tipos manuales	Contrato / OpenAPI	DAL (web)	Alta	Archivo src/types/api-generated.d.ts y misionesService.ts	Inspección de paths['/api/misiones']['get'], evaluadorNombre, fechaDesde, fechaHasta, fechaCierre	Contrato generado con campos H24 y consumido vía apiClient.GET con npx tsc --noEmit limpio	Verificado en api-generated.d.ts, misionesService.test.ts (18/18 pass) y tsc --noEmit (exit 0)	APROBADO	17/12/2026 23:40	-	chore(types): regenerar contrato OpenAPI para historial H24
CP-H24-E2E-01	Verificación HTTP en vivo contra sgrai-api (GET /openapi.json, GET /api/misiones?estado=COMPLETADA, GET /api/misiones/{id}, 400/401/403)	Integración E2E	API REST en Vivo	Crítica	Servicio sgrai-api ejecutándose en http://localhost:3001 con PostgreSQL activo	curl -s -o /dev/null -w "api:%{http_code}" http://localhost:3001/openapi.json y batería curl JWT	200 OK en OpenAPI y endpoints autenticados; 400/401/403 según reglas RBAC y rango de fechas	Servidor local http://localhost:3001 fuera de línea durante la auditoría (HTTP 000, código de salida 7)	BLOQUEADO	17/12/2026 23:40	(Pendiente)	Pendiente (Rechazado en Code Review)
```

---

## 5. Guía de Ejecución y Replicabilidad Paso a Paso

### 5.1. Verificación Gitflow contra `origin/develop` (`BUG-H24-WEB-01`)

**Comandos ejecutados:**
```bash
git rev-list --left-right --count origin/develop...HEAD
git merge-tree --write-tree origin/develop HEAD
```

**Salida real obtenida:**
```text
93	4
19f43e41b87f60a5148ebf635a0881d2b17249a3
CONFLICTO (contenido): Conflicto de fusión en src/components/mando/KanbanBoard.tsx
CONFLICTO (contenido): Conflicto de fusión en src/components/mando/__tests__/KanbanBoard.h40.test.tsx
CONFLICTO (contenido): Conflicto de fusión en src/components/mando/__tests__/KanbanBoard.rechazo.test.tsx
CONFLICTO (contenido): Conflicto de fusión en src/components/mando/__tests__/KanbanViewSwitcher.test.tsx
CONFLICTO (contenido): Conflicto de fusión en src/components/mando/mision/MisionDetalleModal.tsx
CONFLICTO (contenido): Conflicto de fusión en src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx
CONFLICTO (contenido): Conflicto de fusión en src/hooks/__tests__/useMisiones.test.ts
CONFLICTO (contenido): Conflicto de fusión en src/hooks/__tests__/usePermisosMando.test.tsx
CONFLICTO (contenido): Conflicto de fusión en src/hooks/useMisiones.ts
CONFLICTO (contenido): Conflicto de fusión en src/hooks/usePermisosMando.ts
CONFLICTO (contenido): Conflicto de fusión en src/services/misionesService.ts
CONFLICTO (contenido): Conflicto de fusión en src/types/api-generated.d.ts
merge-tree exit: 1
```

---

### 5.2. Ejecución de Suites Vitest en `sgrai-web`

**Comandos ejecutados:**
```bash
npx vitest run \
  src/components/mando/historial/__tests__/HistorialMisionesView.test.tsx \
  src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx \
  src/hooks/__tests__/useMisiones.test.ts \
  src/hooks/__tests__/usePermisosMando.test.tsx \
  src/services/__tests__/misionesService.test.ts \
  src/components/mando/__tests__/KanbanViewSwitcher.test.tsx \
  src/components/mando/__tests__/KanbanBoard.h40.test.tsx \
  src/components/mando/__tests__/KanbanBoard.rechazo.test.tsx

npm test -- -t "H24"
npm test
```

**Salidas reales obtenidas:**
```text
# Ejecución focalizada (8 archivos)
 ✓ src/services/__tests__/misionesService.test.ts (18 tests) 28ms
 ✓ src/hooks/__tests__/usePermisosMando.test.tsx (7 tests) 24ms
 ✓ src/components/mando/__tests__/KanbanViewSwitcher.test.tsx (8 tests) 256ms
 ✓ src/hooks/__tests__/useMisiones.test.ts (4 tests) 395ms
 ✓ src/components/mando/historial/__tests__/HistorialMisionesView.test.tsx (4 tests) 267ms
 ✓ src/components/mando/__tests__/KanbanBoard.rechazo.test.tsx (1 test) 153ms
 ✓ src/components/mando/__tests__/KanbanBoard.h40.test.tsx (2 tests) 447ms
 ✓ src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx (41 tests) 1332ms

 Test Files  8 passed (8)
      Tests  85 passed (85)
   Duration  3.08s

# Ejecución filtrada por patrón H24 (npm test -- -t "H24")
 ✓ src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx (41 tests | 39 skipped) 947ms
 ✓ src/hooks/__tests__/useMisiones.test.ts (4 tests | 2 skipped) 283ms
 ✓ src/components/mando/__tests__/KanbanViewSwitcher.test.tsx (8 tests | 7 skipped) 376ms
 ✓ src/components/mando/historial/__tests__/HistorialMisionesView.test.tsx (4 tests) 925ms
 ✓ src/services/__tests__/misionesService.test.ts (18 tests | 17 skipped) 35ms
 ✓ src/hooks/__tests__/usePermisosMando.test.tsx (7 tests | 4 skipped) 42ms

 Test Files  6 passed | 188 skipped (194)
      Tests  13 passed | 1541 skipped (1554)
   Duration  32.33s

# Suite global completa (npm test)
 Test Files  194 passed (194)
      Tests  1554 passed (1554)
   Duration  36.10s
```

---

### 5.3. Análisis Estático, Política de Fuentes Locales y Build de Producción

**Comandos ejecutados:**
```bash
npm run lint
grep -rn "next/font/google" src || echo "OK: sin Google Fonts"
npx next typegen && npx tsc --noEmit
npm run build
```

**Salidas reales obtenidas:**
```text
# npm run lint
Exit code: 0 (0 errores, 0 advertencias)

# grep -rn "next/font/google" src
OK: sin Google Fonts

# npx next typegen && npx tsc --noEmit
Generating route types...
✓ Types generated successfully
Exit code: 0

# npm run build
▲ Next.js 16.3.4 (webpack)
✓ Compiled successfully in 11.0s
✓ Finished TypeScript in 2.5s
✓ Collecting page data using 15 workers in 830ms
✓ Generating static pages using 15 workers (53/53) in 1349ms
Exit code: 0
```

---

### 5.4. Verificación Unitaria de Contratos y RBAC en `sgrai-api` (Lectura Cruzada)

**Comando ejecutado:**
```bash
npx --prefix ../api vitest run --root ../api \
  src/modules/misiones/__tests__/mision-listado.test.ts \
  src/modules/misiones/__tests__/mision-listado.repository.test.ts \
  src/modules/misiones/__tests__/mision.service.test.ts \
  src/app/api/misiones/__tests__/route.test.ts
```

**Salida real obtenida:**
```text
 ✓ src/modules/misiones/__tests__/mision-listado.test.ts (9 tests) 10ms
 ✓ src/modules/misiones/__tests__/mision-listado.repository.test.ts (2 tests) 7ms
 ✓ src/app/api/misiones/__tests__/route.test.ts (17 tests) 26ms
 ✓ src/modules/misiones/__tests__/mision.service.test.ts (10 tests) 20ms

 Test Files  4 passed (4)
      Tests  38 passed (38)
   Duration  778ms
```

---

### 5.5. Verificación HTTP/cURL contra `sgrai-api` (`http://localhost:3001`)

**Comprobación de disponibilidad ejecutada:**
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
| **CA-1** | Pestaña/vista `'Historial / Misiones Finalizadas'` en el Centro de Mando filtrando misiones en estado `COMPLETADA`. | `CP-H24-WEB-01`, `CP-H24-WEB-03`, `CP-H24-WEB-05`, `CP-H24-WEB-06`, `CP-H24-WEB-14`, `CP-H24-API-02` | `BUG-H24-WEB-01`, `BUG-H24-WEB-03` | **Parcial (Bloqueado por `BUG-H24-WEB-01` y `BUG-H24-WEB-03`)** |
| **CA-2** | Tabla con Código de misión, Tipo de misión, Incidente asociado, Unidad ejecutora (patrulla o cuadrilla), Fecha de inicio, Fecha de cierre y Funcionario evaluador. | `CP-H24-WEB-04`, `CP-H24-API-03`, `CP-H24-API-04` | Ninguno en columnas (`BUG-H24-WEB-01` en integración) | **Cumplido en UI (Pendiente Re-Test tras merge)** |
| **CA-3** | Vista o drawer de detalle al seleccionar una misión finalizada mostrando el informe técnico íntegro (`reporte_terreno`): Resumen técnico, Acciones realizadas, Personas afectadas, Daños estimados, Observaciones y Estado final del terreno. | `CP-H24-WEB-07`, `CP-H24-WEB-08`, `CP-H24-API-03` | `BUG-H24-WEB-04` | **No Cumplido en cierres de cuadrilla (`BUG-H24-WEB-04`)** |
| **CA-4** | Galería de archivos y fotos adjuntas (`adjunto`) vinculadas al reporte de terreno con visualizador previo. | `CP-H24-WEB-09`, `CP-H24-API-03` | Ninguno | **Cumplido** |
| **CA-5** | Alerta destacada cuando el reporte indica `requiere_apoyo_adicional: true` o constata damnificados para facilitar derivación a asistencia social (H25). | `CP-H24-WEB-10`, `CP-H24-WEB-11`, `CP-H24-WEB-12`, `CP-H24-WEB-13` | `BUG-H24-WEB-02`, `BUG-H24-WEB-04` | **Parcial (Bloqueado por RBAC en CTA H25 `BUG-H24-WEB-02`)** |
| **CA-6** | Control de acceso RBAC exigiendo permiso `misiones:leer`. | `CP-H24-WEB-01`, `CP-H24-WEB-02`, `CP-H24-WEB-15`, `CP-H24-API-01` | `BUG-H24-WEB-02` | **No Cumplido en URL directa `?vista=historial` (`BUG-H24-WEB-02`)** |
