# Informe y Matriz de Casos de Prueba (QA): HU-76 — Listado y Supervisión de Eventos Preventivos en Puntos Críticos

> **Documento Oficial de Aseguramiento de Calidad (QA) — Frontend Web**  
> **Proyecto:** Sistema de Gestión de Recursos para Atención de Incidentes (SGRAI) — Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia.  
> **Módulo:** Centro de Mando / Supervisión de Obras de Mitigación Preventiva (`sgrai-web` — `/gestion/centro-incidentes?tab=prevencion`).  
> **Historia de Usuario:** HU-76 — *"Como Encargado Quiero consultar un listado de los eventos y misiones preventivas desplegadas en puntos críticos comunales Para supervisar las obras de mitigación activas (limpieza de sumideros, fajas cortafuego) y asegurar la protección anticipada de sectores vulnerables."*  
> **Desarrollador Asignado:** zetastormy  
> **Equipo Auditor:** Aseguramiento de Calidad (QA) — Proyecto SGRAI  
> **Servicio Web Auditado:** `sgrai-web` (Next.js 16.3.4 App Router + React 19.2.8 + TypeScript 5 + Vitest v3.2.7 + Testing Library + CSS Modules / Vanilla CSS).  
> **Rama Git Evaluada:** `feature/H76-listar-eventos-prevencion`  
> **Commits Clave Evaluados:**  
> * `feat(mando): implementar listado de eventos preventivos y drawer postgis en centro de incidentes (HU-76)`  
> * `fix(prevencion): inicializar estado de carga segun autoLoad en useEventosPrevencion`  
> * `fix(build): cargar Noto Sans localmente con next/font/local para evitar fallo en build Docker CI`  
> * `merge: sincronizar con develop resolviendo conflicto en layout.tsx`  
> * `fix(mando): resolver observaciones de QA para listado de eventos preventivos (HU-76)`  
> * `fix(prevencion): corregir clases css en filtros, estandarizar chips y alinear manual (BUG-H76-WEB-06, BUG-H76-WEB-08)`  
> * `merge: sincronizar con develop integrando PR #50 y #51`  
>  
> **Fecha de Auditoría Inicial QA:** 25 de Noviembre de 2026 17:33.  
> **Fecha de Re-Test #1 QA:** 26 de Noviembre de 2026 15:05.  
> **Fecha de Re-Test #2 QA:** 28 de Noviembre de 2026 16:53.  
> **Estado de Certificación:** 🔴 **CAMBIOS SOLICITADOS (`CHANGES REQUESTED`) — 7 DEFECTOS CORREGIDOS, 2 DEFECTOS ABIERTOS (FALLO DE REGRESIÓN EN `KanbanBoard.rechazo.test.tsx` + CONFLICTOS CON `origin/develop` + ENLACE ROTO EN MANUAL)**.

---

## 1. Resumen Ejecutivo de Pruebas (Re-Test #2)

| Métrica | Resultado | Observaciones Técnicas |
|---|:---:|---|
| **Total de Casos de Prueba Ejecutados** | **29** | 20 Casos Funcionales/UI/Integración/Seguridad/Calidad + 9 Defectos Gestionados (7 de auditoría inicial + 1 en Re-Test #1 + 1 en Re-Test #2) |
| **Casos Aprobados (`APROBADO` / `CORREGIDO`)** | **26** | 19 casos base aprobados + 7 defectos verificados y cerrados (`BUG-H76-WEB-01`, `02`, `03`, `04`, `05`, `07` y `08`) |
| **Defectos Abiertos (`ABIERTO`) / Casos Fallidos (`FALLIDO`)** | **2 / 1** | `BUG-H76-WEB-09` (Crítica: fallo en `KanbanBoard.rechazo.test.tsx` que falla `CP-H76-WEB-19` + 3 conflictos contra `origin/develop`) y `BUG-H76-WEB-06` (Media: enlace de imagen roto en línea 52 del manual) |
| **Casos Bloqueados (`BLOQUEADO`)** | **0** | Sin bloqueos de entorno |
| **Tasa de Aprobación Global (% Pass)** | **89.7%** | No alcanza el 100% por el fallo en la suite global de Vitest y los conflictos contra `origin/develop` |
| **Análisis Estático de Código (`npm run lint`)** | 🟢 **0 errores** | Ejecución de ESLint sin errores bloqueantes (`exit code 0`) |
| **Chequeo de Tipos Estáticos (`npx tsc --noEmit`)** | 🟢 **0 errores** | Compilación TypeScript limpia tras `next typegen` |
| **Compilación de Producción (`npm run build`)** | 🟢 **Exit 0** | Build Webpack de Next.js 16.3.4 completado (49/49 páginas generadas) |
| **Suite Automatizada del Módulo Prevención + Chips (Vitest)** | 🟢 **48/48 tests pass** | 8 suites ejecutadas (44 de prevención + 4 en `chipVariants.test.ts`), cero advertencias `act(...)` |
| **Suite Global del Proyecto (Vitest)** | 🔴 **1070/1071 pass (1 fallo)** | 144/145 archivos aprobados; falla `src/components/mando/__tests__/KanbanBoard.rechazo.test.tsx` por falta de mock de `usePathname` introducido en `KanbanBoard.tsx` (`BUG-H76-WEB-09`) |
| **Guía Visual Municipal (`<Chip />`, `<Heading>`, `<Button>`)** | 🟢 **100% CONFORME** | Clases `.filtrosCard`/`.filtrosRow` restauradas, badges migrados a `<Chip />` con `obtenerVarianteChipEstadoPrevencion` y `RecursoAsignadoPrevencionDTO` depurada (`BUG-H76-WEB-08` cerrado) |
| **Manual de Usuario y Capturas Reales** | 🟡 **CON HALLAZGO MENOR** | Las 3 capturas PNG en `docs/manuals/assets/H76-listar-eventos-prevencion/` ya son auténticas de HU-76 y §7 referencia `prevencion:creada`, pero la línea 52 apunta a `filtros-estandar.png` en vez de `filtros-estandar-h34.png` |
| **Integración Gitflow contra `origin/develop`** | 🔴 **3 CONFLICTOS** | Tras el merge de PR #53 (H43) y PR #54 (H73/H74) en `origin/develop`, existen conflictos en `KanbanBoard.tsx`, `KanbanViewSwitcher.tsx` y `SimulatedSessionContext.tsx` |

> **Nota de Alineación de Dominio (Estado `EN_CURSO` vs `EN_EJECUCION`):** En el backend `sgrai-api` (`evento-prevencion.schema.ts` y tabla PostgreSQL `evento_prevencion`), el valor canónico del enum de estado en ejecución es `EN_CURSO`, el cual la interfaz web mapea consistentemente a la etiqueta visible **"En Ejecución"** (`ESTADOS_PREVENCION`) y a la variante semántica `warning` en `<Chip />` (`obtenerVarianteChipEstadoPrevencion`).

---

## 2. Registro Técnico de Defectos Detectados y Validación de Re-Test #2

| ID Defecto | Descripción Técnica del Defecto | Severidad | Módulo / Archivo Afectado | Fecha Detección | Estado | Commit del Fix (Sin Hash) | Fecha Re-Test | Dictamen Re-Test #2 |
|---|---|:---:|---|:---:|:---:|---|:---:|:---:|
| `BUG-H76-WEB-01` | **Fuga RBAC por ejecución incondicional de petición API, suscripción WebSocket (`sala:encargados`/`mapa`) y mutación URL sin permiso `prevencion:eventos:leer`.** | Crítica | `src/components/mando/prevencion/EventosPrevencionView.tsx`, `src/context/SimulatedSessionContext.tsx` y `src/components/common/AccesoDenegadoState.tsx` | 25/11/2026 17:25 | `CORREGIDO` | fix(mando): resolver observaciones de QA para listado de eventos preventivos (HU-76) | 26/11/2026 15:05 | 🟢 **CERRADO / VERIFICADO:** Bloqueo RBAC estricto con `autoLoad: Boolean(isMounted && puedeLeer)`, cero peticiones ni WebSocket sin permiso y cero warnings `act(...)`. |
| `BUG-H76-WEB-02` | **Debounce de búsqueda textual roto y condición de carrera (*race condition*) sin cancelación en `useEventosPrevencion`.** | Alta | `src/hooks/useEventosPrevencion.ts` | 25/11/2026 17:25 | `CORREGIDO` | fix(mando): resolver observaciones de QA para listado de eventos preventivos (HU-76) | 26/11/2026 15:05 | 🟢 **CERRADO / VERIFICADO:** Dependencias primitivas desacopladas de `filtros.busqueda` y guardia `requestIdRef` verificados con 2 tests dedicados. |
| `BUG-H76-WEB-03` | **Divergencias en `src/types/api-generated.d.ts`, `evento-prevencion.ts` y `prevencionService.ts` frente al contrato OpenAPI real de `sgrai-api`.** | Alta | `src/types/api-generated.d.ts`, `src/types/evento-prevencion.ts` y `src/services/prevencionService.ts` | 25/11/2026 17:25 | `CORREGIDO` | fix(mando): resolver observaciones de QA para listado de eventos preventivos (HU-76) | 26/11/2026 15:05 | 🟢 **CERRADO / VERIFICADO:** Campos `creadoPorId`, `recursos`, respuesta `500` y `errors` 400 como arreglo incorporados y mapeados en servicio y Drawer. |
| `BUG-H76-WEB-04` | **Contaminación visual de `KanbanFiltros` en pestaña Prevención, pérdida de sincronización `?tab=`/`limit`, prop `onAbrirCrearPrevencion` ignorada y query params sin sanitizar.** | Alta | `src/components/mando/KanbanBoard.tsx` y `src/components/mando/prevencion/EventosPrevencionView.tsx` | 25/11/2026 17:25 | `CORREGIDO` | fix(mando): resolver observaciones de QA para listado de eventos preventivos (HU-76) | 26/11/2026 15:05 | 🟢 **CERRADO / VERIFICADO:** `KanbanFiltros` oculto en prevención, `handleCambiarVista` limpia URL, `refreshKeyPrevencion` y `onAbrirCrearPrevencion` conectados, y validación estricta de query params. |
| `BUG-H76-WEB-05` | **Desconexión de geometría PostGIS del `puntoCritico` en el Drawer, falta de botón "Reintentar" ante error, estado vacío sin acción "Limpiar filtros" y contador duplicado en paginación.** | Media | `src/components/mando/prevencion/EventoPrevencionDrawer.tsx`, `src/components/mando/prevencion/EventosPrevencionView.tsx` y `src/components/mando/prevencion/EventosPrevencionTabla.tsx` | 25/11/2026 17:25 | `CORREGIDO` | fix(mando): resolver observaciones de QA para listado de eventos preventivos (HU-76) | 26/11/2026 15:05 | 🟢 **CERRADO / VERIFICADO:** Drawer prioriza `puntoCritico` PostGIS y lista `Recursos Asignados`; botón `"Reintentar"` en error ocultando tabla vacía; `"Limpiar filtros"` en vacío; contador único. |
| `BUG-H76-WEB-06` | **Manual de usuario con enlace de imagen roto en línea 52:** En Re-Test #2 se verificó que las 3 imágenes en `docs/manuals/assets/H76-listar-eventos-prevencion/` fueron reemplazadas por capturas reales de HU-76 (`tabla-eventos-preventivos.png`, `filtros-estandar-h34.png`, `drawer-detalle-postgis.png`) y §7 ya indica `prevencion:creada`; sin embargo, el commit modificó la línea 52 del Markdown a `assets/H76-listar-eventos-prevencion/filtros-estandar.png` (archivo inexistente), rompiendo el renderizado de la segunda imagen. | Media | `docs/manuals/H76-listar-eventos-prevencion.md` (línea 52) | 25/11/2026 17:25 | `ABIERTO` | Pendiente (Rechazado en Code Review) | 28/11/2026 16:53 | 🔴 **REMANENTE MENOR EN RE-TEST #2:** Corregir la ruta de la línea 52 a `assets/H76-listar-eventos-prevencion/filtros-estandar-h34.png` para restaurar el enlace válido. |
| `BUG-H76-WEB-07` | **Rama desfasada respecto a `develop` (94 commits atrás) con conflicto real de fusión en `src/app/layout.tsx`.** | Alta | `src/app/layout.tsx` | 25/11/2026 17:33 | `CORREGIDO` | merge: sincronizar con develop resolviendo conflicto en layout.tsx | 26/11/2026 15:05 | 🟢 **CERRADO / VERIFICADO:** Conflicto en `layout.tsx` resuelto adoptando Noto Sans oficial (`NotoSans-Latin-{400..800}.woff2`). (Nuevos conflictos tras PR #53/#54 se gestionan en `BUG-H76-WEB-09`). |
| `BUG-H76-WEB-08` | **Regresión CSS Modules en `EventosPrevencionFiltros.tsx` (`styles.filtrosBar`/`styles.filtrosHeader` inexistentes), pérdida de borde en badge de estado e interfaz duplicada `RecursoAsignadoPrevencionDTO`.** | Alta | `src/components/mando/prevencion/EventosPrevencionFiltros.tsx`, `src/components/mando/prevencion/EventosPrevencion.module.css`, `src/components/mando/prevencion/EventosPrevencionTabla.tsx`, `src/lib/utils/chipVariants.ts` y `src/types/evento-prevencion.ts` | 26/11/2026 15:05 | `CORREGIDO` | fix(prevencion): corregir clases css en filtros, estandarizar chips y alinear manual (BUG-H76-WEB-06, BUG-H76-WEB-08) | 28/11/2026 16:53 | 🟢 **CERRADO / VERIFICADO:** Restauradas clases `.filtrosCard`/`.filtrosRow` (con alias CSS y test `not.toHaveClass('undefined')`), migrado badge de estado a `<Chip />` + `obtenerVarianteChipEstadoPrevencion` con 4 tests en `chipVariants.test.ts` y eliminada la interfaz duplicada en `evento-prevencion.ts`. |
| `BUG-H76-WEB-09` | **Fallo en suite global de pruebas (`KanbanBoard.rechazo.test.tsx`) tras merge de PR #51 y 3 conflictos de fusión pendientes contra el `origin/develop` actual (PR #53 H43 y PR #54 H73/H74):** Al integrar PR #51, `src/components/mando/__tests__/KanbanBoard.rechazo.test.tsx` falla con `No "usePathname" export is defined on the "next/navigation" mock` porque `KanbanBoard.tsx` (línea 71, introducida en HU-76) ahora invoca `usePathname()`, rompiendo `npm test` (1070/1071, `exit code 1`). Adicionalmente, `origin/develop` incorporó PR #53 y PR #54 generando conflictos de fusión en `KanbanBoard.tsx`, `KanbanViewSwitcher.tsx` (pestaña de Recuperación H73/H74 vs Prevención H76) y `SimulatedSessionContext.tsx`. | Crítica | `src/components/mando/__tests__/KanbanBoard.rechazo.test.tsx`, `src/components/mando/KanbanBoard.tsx`, `src/components/mando/KanbanViewSwitcher.tsx` y `src/context/SimulatedSessionContext.tsx` | 28/11/2026 16:53 | `ABIERTO` | Pendiente (Rechazado en Code Review) | (Pendiente) | 🔴 **BLOQUEANTE DE CI / MERGE (NUEVO EN RE-TEST #2):** Agregar `usePathname: () => '/gestion/centro-incidentes'` al mock de `next/navigation` en `KanbanBoard.rechazo.test.tsx` e integrar `origin/develop` resolviendo los 3 conflictos preservando ambas pestañas (`recuperacion` y `prevencion`). |

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas Institucionales)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
|---|---|---|---|---|---|---|---|---|:---:|:---:|:---:|---|
| `BUG-H76-WEB-09` | Ejecución íntegra de `KanbanBoard.rechazo.test.tsx` tras introducir `usePathname()` en `KanbanBoard` y fusión limpia contra `origin/develop` (PR #53/#54) | Regresión CI / Gitflow | Suite / Repositorio | Crítica | Rama tras commit `merge: sincronizar con develop integrando PR #50 y #51` | Ejecución de `npm test -- --run` y `git merge-tree --write-tree HEAD origin/develop` | 100% tests globales aprobados (0 fallos) y fusión sin conflictos contra `origin/develop` | Falla `KanbanBoard.rechazo.test.tsx` (`No "usePathname" export is defined on the "next/navigation" mock`, exit 1) y existen 3 conflictos en `KanbanBoard.tsx`, `KanbanViewSwitcher.tsx` y `SimulatedSessionContext.tsx` | **ABIERTO** | 28/11/2026 16:53 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H76-WEB-06` | Cumplimiento de componentes institucionales (`Heading`/`Button`), accesibilidad WAI-ARIA de tabla y enlaces/capturas reales en el manual de usuario | UI / Accesibilidad / Docs | Componentes / Docs | Media | Revisión de `docs/manuals/H76-listar-eventos-prevencion.md` y `docs/manuals/assets/H76-listar-eventos-prevencion/` | Comprobación SHA-256, inspección visual de los 3 PNG y verificación de enlaces Markdown en líneas 28, 52 y 89 | Las 3 capturas son reales de HU-76, §7 referencia `prevencion:creada` y todos los enlaces Markdown apuntan a archivos existentes | Capturas reales verificadas visualmente y §7 corregido; pero la línea 52 apunta a `filtros-estandar.png` en lugar de `filtros-estandar-h34.png` (enlace roto) | **ABIERTO** | 25/11/2026 17:25 | 28/11/2026 16:53 | Pendiente (Rechazado en Code Review) |
| `BUG-H76-WEB-08` | Integridad de clases CSS Modules en `EventosPrevencionFiltros`, estandarización a `<Chip />` en `EventosPrevencionTabla` y unicidad de tipos en `evento-prevencion.ts` | Regresión UI / Estático | Componente / CSS | Alta | Rama actualizada con commit de fixes de Re-Test #2 | Inspección de `EventosPrevencionFiltros.tsx`, `EventosPrevencionTabla.tsx`, `chipVariants.ts`, `evento-prevencion.ts` y tests Vitest | Clases CSS válidas, badges migrados a `<Chip />` con pruebas unitarias y sin interfaces duplicadas | Restaurado `styles.filtrosCard`/`styles.filtrosRow`, migrado a `<Chip />` + `obtenerVarianteChipEstadoPrevencion` (4/4 tests en `chipVariants.test.ts`), eliminada interfaz duplicada | **CORREGIDO** | 26/11/2026 15:05 | 28/11/2026 16:53 | fix(prevencion): corregir clases css en filtros, estandarizar chips y alinear manual (BUG-H76-WEB-06, BUG-H76-WEB-08) |
| `BUG-H76-WEB-01` | Bloqueo perimetral RBAC sin peticiones API, suscripción WebSocket ni mutación URL para perfiles sin permiso `prevencion:eventos:leer` | Seguridad / RBAC | Vista / Hook | Crítica | Sesión activa con rol Informante o Call Center (`hasPermission('prevencion:eventos:leer') === false`) | Montaje de `EventosPrevencionView` en `/gestion/centro-incidentes?tab=prevencion` y estado `!isMounted` | Mostrar `AccesoDenegadoState` sin invocar `listarEventosPrevencion`, sin unirse a `sala:encargados` ni mutar la URL | `autoLoad`, catálogos, WebSocket y URL condicionados a `isMounted && puedeLeer`; sin bypass `incidentes:kanban`; cero warnings `act(...)` y 2 nuevos tests aprobados | **CORREGIDO** | 25/11/2026 17:25 | 26/11/2026 15:05 | fix(mando): resolver observaciones de QA para listado de eventos preventivos (HU-76) |
| `BUG-H76-WEB-02` | Debounce efectivo de 300 ms en buscador textual y protección contra respuestas fuera de orden (*race condition*) en `useEventosPrevencion` | Rendimiento / Concurrencia | Hook | Alta | Hook `useEventosPrevencion` montado con `autoLoad: true` | 4 pulsaciones rápidas (`A`, `An`, `Ang`, `Angachilla`) y 2 peticiones con resolución invertida (`promesaLenta` vs `respuestaRapida`) | Emitir una única petición HTTP tras 300 ms de inactividad y descartar respuestas obsoletas vía `requestIdRef` | `useEffect` depende solo de primitivas y `busquedaDebounced`; `requestIdRef` descarta respuestas obsoletas; 2 tests dedicados aprobados en `useEventosPrevencion.test.ts` | **CORREGIDO** | 25/11/2026 17:25 | 26/11/2026 15:05 | fix(mando): resolver observaciones de QA para listado de eventos preventivos (HU-76) |
| `BUG-H76-WEB-03` | Alineación del contrato OpenAPI en `src/types/api-generated.d.ts`, DTOs y servicio respecto a `sgrai-api` (CA-5) | Integración / Contrato OpenAPI | DAL / Tipos | Alta | Spec OpenAPI activo en `sgrai-api` (`GET /api/eventos-atp/prevencion`) | Comparación de tipos 200/400/500 en `api-generated.d.ts`, `evento-prevencion.ts` y `prevencionService.ts` | Contrato incluyendo `recursos`, `creadoPorId`, respuesta `500` y `errors` como arreglo `{ campo, mensaje }[]` en 400 | Campos `creadoPorId`, `recursos`, `errors` 400 en arreglo y respuesta `500` incorporados y mapeados en servicio y Drawer | **CORREGIDO** | 25/11/2026 17:25 | 26/11/2026 15:05 | fix(mando): resolver observaciones de QA para listado de eventos preventivos (HU-76) |
| `BUG-H76-WEB-04` | Integración limpia en `/gestion/centro-incidentes`, sincronización bidireccional de `?tab=`/`limit` y sanitización de query params (CA-1, CA-3) | Funcional / Integración | Vista / Router | Alta | Usuario Encargado navegando en `/gestion/centro-incidentes` | Alternar pestaña `prevencion -> kanban`, crear evento preventivo y navegar con `?tab=prevencion&estado=EN_EJECUCION&delegacionId=invalido` | Ocultar `KanbanFiltros` en pestaña prevención, limpiar `?tab=prevencion` al volver a Kanban, persistir `limit`, refrescar tras alta y sanitizar query params inválidos | `KanbanFiltros` oculto en prevención; `handleCambiarVista` limpia URL; `refreshKeyPrevencion` y `onAbrirCrearPrevencion` conectados; validación estricta de `estado`/`delegacionId`/`limit` | **CORREGIDO** | 25/11/2026 17:25 | 26/11/2026 15:05 | fix(mando): resolver observaciones de QA para listado de eventos preventivos (HU-76) |
| `BUG-H76-WEB-05` | Visualización PostGIS propia de `puntoCritico`, recursos asignados, botón "Reintentar" en error, "Limpiar filtros" en tabla vacía y paginador sin duplicado (CA-4) | Funcional / Resiliencia UX | Drawer / Vista / Tabla | Media | Evento con `puntoCritico` y `recursos`; simulación de fallo HTTP 500 y búsqueda sin coincidencias | Apertura de `EventoPrevencionDrawer`, error en `listarEventosPrevencion` y estado vacío filtrado | Priorizar coordenadas/GeoJSON de `puntoCritico`, mostrar recursos, alerta de error con botón `"Reintentar"` sin tabla vacía, `"Limpiar filtros"` en vacío y contador único | Drawer prioriza `puntoCritico` y lista `Recursos Asignados`; alerta con `"Reintentar"` oculta tabla vacía; `"Limpiar filtros"` en vacío; contador duplicado eliminado; tests aprobados | **CORREGIDO** | 25/11/2026 17:25 | 26/11/2026 15:05 | fix(mando): resolver observaciones de QA para listado de eventos preventivos (HU-76) |
| `BUG-H76-WEB-07` | Sincronización inicial de rama con `develop` y resolución de conflicto de fuentes en `src/app/layout.tsx` (Gitflow / CI) | Integración / Gitflow | Repositorio / CI | Alta | Rama `feature/H76-listar-eventos-prevencion` con conflicto en `src/app/layout.tsx` | Validación de `src/app/layout.tsx`, `src/fonts/noto-sans/` y `npm run build` | Conflicto en `layout.tsx` resuelto preservando Noto Sans oficial de `develop` y compilación exitosa | Conflicto de `layout.tsx` resuelto con `NotoSans-Latin-{400..800}.woff2` y build 49/49 OK | **CORREGIDO** | 25/11/2026 17:33 | 26/11/2026 15:05 | merge: sincronizar con develop resolviendo conflicto en layout.tsx |
| `CP-H76-WEB-01` | Conmutación hacia pestaña "Eventos Preventivos" desde `KanbanViewSwitcher` en `/gestion/centro-incidentes` (CA-1) | Funcional / UI | Componente | Alta | Vista `/gestion/centro-incidentes` montada con usuario Encargado | Clic en botón `"Eventos Preventivos"` (ícono `ShieldAlert`) | `KanbanViewSwitcher` invoca `onCambiarVista('prevencion')` con `aria-pressed="true"` y despliega `EventosPrevencionView` | Validado en `KanbanViewSwitcher.test.tsx` (4/4 tests) y `KanbanBoard.tsx` | **APROBADO** | 25/11/2026 17:25 | 28/11/2026 16:53 | feat(mando): implementar listado de eventos preventivos y drawer postgis en centro de incidentes (HU-76) |
| `CP-H76-WEB-02` | Renderizado de todas las columnas obligatorias en `EventosPrevencionTabla` (CA-2) | Funcional / UI | Componente / Tabla | Crítica | Lista de eventos preventivos entregada a `EventosPrevencionTabla` | Arreglo `mockEventos` con evento en punto crítico (`PREV-2026-0001`) y evento en coordenadas libres (`PREV-2026-0002`) | Encabezados y celdas visibles: Código, Punto Crítico, Delegación, Estado, Unidad a Cargo, Fechas y Acciones | Las 7 columnas despliegan código/nombre, punto crítico o badge `"Coordenadas libres"`, delegación, chip de estado, cuadrilla/patrulla, fechas formateadas `es-CL` y botón `"Detalle"` | **APROBADO** | 25/11/2026 17:25 | 28/11/2026 16:53 | feat(mando): implementar listado de eventos preventivos y drawer postgis en centro de incidentes (HU-76) |
| `CP-H76-WEB-03` | Visualización de chips semánticos `<Chip />` para los 4 estados operativos (`PLANIFICADA`, `EN_CURSO`, `COMPLETADA`, `CANCELADA`) (CA-2) | UI / Diseño | Componente / Chip | Alta | Eventos preventivos con cada uno de los 4 estados canónicos | `obtenerVarianteChipEstadoPrevencion` y `<Chip size="sm" />` en `EventosPrevencionTabla` | Chips planos (`border-radius: 0`) en Sentence Case: Planificada (`neutral`), En Ejecución (`warning`), Completada (`success`), Cancelada (`danger`) | Verificado en `chipVariants.test.ts` (4/4), `EventosPrevencionTabla.test.tsx` y captura real `tabla-eventos-preventivos.png` | **APROBADO** | 25/11/2026 17:25 | 28/11/2026 16:53 | fix(prevencion): corregir clases css en filtros, estandarizar chips y alinear manual (BUG-H76-WEB-06, BUG-H76-WEB-08) |
| `CP-H76-WEB-04` | Identificación de unidad operativa a cargo (Cuadrilla, Patrulla o "Sin asignar") en tabla y drawer (CA-2) | Funcional / UI | Componente | Alta | Eventos con `cuadrilla`, con `patrulla` y sin unidad asignada (`null`) | Inspección de columna "Unidad a Cargo" en `EventosPrevencionTabla` y sección 3 en `EventoPrevencionDrawer` | Prioriza nombre y tipo `"Cuadrilla"`, si es `null` despliega `"Patrulla"`, y si ambos son `null` muestra `"Sin asignar"` | Verificado en `EventosPrevencionTabla.test.tsx` y `EventoPrevencionDrawer.test.tsx` | **APROBADO** | 25/11/2026 17:25 | 28/11/2026 16:53 | feat(mando): implementar listado de eventos preventivos y drawer postgis en centro de incidentes (HU-76) |
| `CP-H76-WEB-05` | Filtrado por delegación municipal desde `EventosPrevencionFiltros` y recarga en `useEventosPrevencion` (CA-3) | Funcional / Filtros | Componente / Hook | Alta | Catálogo de delegaciones cargado en el selector | Selección de `delegacionId = 'del-2'` en `<select aria-label="Filtrar por delegación municipal">` | Invoca `onDelegacionChange('del-2')`, reinicia `pagina: 1` y despacha consulta filtrada al endpoint | Verificado en `EventosPrevencionFiltros.test.tsx` y `useEventosPrevencion.test.ts` | **APROBADO** | 25/11/2026 17:25 | 28/11/2026 16:53 | feat(mando): implementar listado de eventos preventivos y drawer postgis en centro de incidentes (HU-76) |
| `CP-H76-WEB-06` | Filtrado por estado operativo desde `EventosPrevencionFiltros` (CA-3) | Funcional / Filtros | Componente / Hook | Alta | Selector de estado operativo visible | Selección de opción `"En Ejecución"` (`value="EN_CURSO"`) | Invoca `onEstadoChange('EN_CURSO')`, reinicia `pagina: 1` y muestra chip `"Estado: En Ejecución"` | Verificado en `EventosPrevencionFiltros.test.tsx` (test 4) y `useEventosPrevencion.test.ts` (test 2) | **APROBADO** | 25/11/2026 17:25 | 28/11/2026 16:53 | feat(mando): implementar listado de eventos preventivos y drawer postgis en centro de incidentes (HU-76) |
| `CP-H76-WEB-07` | Búsqueda textual por punto crítico, código o sector y limpieza de filtros activos (CA-3) | Funcional / Filtros | Componente | Alta | Barra `EventosPrevencionFiltros` renderizada con criterios activos | Entrada `"angachilla"` en buscador y clic en `"Limpiar filtros"` | Actualiza `busqueda`, muestra chips con contador de resultados y al pulsar `"Limpiar filtros"` restablece todos los criterios y vuelve a página 1 | Verificado en `EventosPrevencionFiltros.test.tsx` (tests 2 y 5) y `useEventosPrevencion.test.ts` (test 4) | **APROBADO** | 25/11/2026 17:25 | 28/11/2026 16:53 | feat(mando): implementar listado de eventos preventivos y drawer postgis en centro de incidentes (HU-76) |
| `CP-H76-WEB-08` | Apertura del Drawer lateral al hacer clic en una fila o en el botón "Detalle" (CA-4) | Funcional / UI | Componente / Vista | Crítica | Tabla con al menos un evento preventivo cargado | Clic en fila o botón `"Detalle"` de `PREV-2026-0001` | Despliega `EventoPrevencionDrawer` con `role="dialog"`, `aria-modal="true"` y encabezado del evento seleccionado | Verificado en `EventosPrevencionView.test.tsx` y `EventosPrevencionTabla.test.tsx` | **APROBADO** | 25/11/2026 17:25 | 28/11/2026 16:53 | feat(mando): implementar listado de eventos preventivos y drawer postgis en centro de incidentes (HU-76) |
| `CP-H76-WEB-09` | Visualización de ficha de punto crítico catalogado y mapa interactivo en modo lectura en `EventoPrevencionDrawer` (CA-4) | Funcional / GIS | Componente / Drawer | Alta | Drawer abierto con evento vinculado a `puntoCritico` (`PC-ANG-01`) | `mockEventoConPuntoCritico` con tipo de riesgo, prioridad, descripción y coordenadas WGS84 | Despliega código, nombre oficial, tipo de riesgo, nivel de prioridad, descripción, misión y componente `<LocationPickerMap readOnly={true} />` | Verificado en `EventoPrevencionDrawer.test.tsx` (test 2) y captura real `drawer-detalle-postgis.png` | **APROBADO** | 25/11/2026 17:25 | 28/11/2026 16:53 | feat(mando): implementar listado de eventos preventivos y drawer postgis en centro de incidentes (HU-76) |
| `CP-H76-WEB-10` | Regla fallback del Drawer para eventos registrados con coordenadas libres sin punto crítico formal (CA-4) | Funcional / Regla Negocio | Componente / Drawer | Alta | Evento preventivo con `puntoCritico: null` (creado sin incidente ni punto crítico) | `mockEventoSinPuntoCritico` con `sector: 'Sector Las Ánimas'` y `direccionTexto: 'Calle Sedeñor 450'` | Muestra alerta informativa `"Evento con coordenadas libres"`, sector referencial, dirección en terreno y mapa centrado en coordenadas del evento | Verificado en `EventoPrevencionDrawer.test.tsx` (test 3) | **APROBADO** | 25/11/2026 17:25 | 28/11/2026 16:53 | feat(mando): implementar listado de eventos preventivos y drawer postgis en centro de incidentes (HU-76) |
| `CP-H76-WEB-11` | Cierre del Drawer lateral mediante botón `[✕]`, tecla `Escape` o clic en el backdrop (CA-4) | Usabilidad / A11y | Componente / Drawer | Media | `EventoPrevencionDrawer` abierto (`isOpen: true`) | Clic en botón `"Cerrar panel lateral"`, evento `keydown` (`Escape`) o clic en backdrop | Invoca `onClose()` y desmonta el panel lateral del DOM | Verificado en `EventoPrevencionDrawer.test.tsx` (tests 1, 4 y 5) | **APROBADO** | 25/11/2026 17:25 | 28/11/2026 16:53 | feat(mando): implementar listado de eventos preventivos y drawer postgis en centro de incidentes (HU-76) |
| `CP-H76-WEB-12` | Consumo de `GET /api/eventos-atp/prevencion` mediante cliente tipado `apiClient.GET` con parámetros H34 (CA-5) | Integración / DAL | Servicio | Crítica | Servicio `listarEventosPrevencion` invocado con parámetros de filtrado y paginación | `{ page: 1, limit: 20, delegacionId: 'del-sur', estado: 'EN_CURSO', busqueda: 'Angachilla' }` + `Authorization: Bearer <token>` | Envía petición `GET /api/eventos-atp/prevencion` con query params H34 y retorna `{ message, data, meta }` normalizado | Verificado en `prevencionService.test.ts` (tests 8 y 9) | **APROBADO** | 25/11/2026 17:25 | 28/11/2026 16:53 | feat(mando): implementar listado de eventos preventivos y drawer postgis en centro de incidentes (HU-76) |
| `CP-H76-WEB-13` | Manejo tipado de respuestas de error HTTP 400, 401 y 403 en `prevencionService.listarEventosPrevencion` (CA-5) | Seguridad / Resiliencia | Servicio | Alta | Respuestas HTTP 400, 401 y 403 simuladas desde `apiClient.GET` | Mock de respuestas `status: 400`, `401` y `403` | Lanza `PrevencionServiceError` con `statusCode` correspondiente y mensaje institucional legible sin exponer datos fallback | Verificado en `prevencionService.test.ts` (tests 10, 11 y 12) | **APROBADO** | 25/11/2026 17:25 | 28/11/2026 16:53 | feat(mando): implementar listado de eventos preventivos y drawer postgis en centro de incidentes (HU-76) |
| `CP-H76-WEB-14` | Inicialización del estado `cargando` en `useEventosPrevencion` según el flag `autoLoad` | Funcional / Estado | Hook | Media | Invocación de `useEventosPrevencion({ autoLoad: true })` y `{ autoLoad: false }` | Renderizado del hook con `autoLoad` en ambos estados | `cargando` inicia en `true` si `autoLoad` es `true` y en `false` si `autoLoad` es `false` | Verificado en código fuente y en `useEventosPrevencion.test.ts` (test 1) | **APROBADO** | 25/11/2026 17:25 | 28/11/2026 16:53 | fix(prevencion): inicializar estado de carga segun autoLoad en useEventosPrevencion |
| `CP-H76-WEB-15` | Navegación de paginación (cambio de página) en `useEventosPrevencion` bajo estándar H34 (CA-1, CA-5) | Funcional / Paginación | Hook | Alta | Hook `useEventosPrevencion` con múltiples páginas disponibles | Invocación `result.current.cambiarPagina(2)` | Actualiza `filtros.pagina` a `2` y consulta `GET /api/eventos-atp/prevencion?page=2&limit=20` | Verificado en `useEventosPrevencion.test.ts` (test 3) | **APROBADO** | 25/11/2026 17:25 | 28/11/2026 16:53 | feat(mando): implementar listado de eventos preventivos y drawer postgis en centro de incidentes (HU-76) |
| `CP-H76-WEB-16` | Integración real cURL `GET /api/eventos-atp/prevencion` paginado y filtrado (HTTP 200 OK) contra `sgrai-api` + PostGIS (CA-5) | Integración E2E | API / BD PostGIS | Crítica | Backend `sgrai-api` en `localhost:3001` y PostgreSQL/PostGIS activos con datos sembrados H76 | `GET /api/eventos-atp/prevencion?page=1&limit=2` y consulta filtrada (`delegacionId`, `estado=EN_CURSO`, `busqueda=Angachilla`) con JWT Encargado | Respuesta HTTP 200 OK con contrato H34 (`message`, `data[]`, `meta{total,page,limit,totalPages,hasNext,hasPrev}`) y geometría GeoJSON EPSG:4326 | HTTP 200 OK verificado con 6 eventos totales (pág. 1 de 3) y 1 coincidencia filtrada (`PREV-2026-9001`), incluyendo `puntoCritico` PostGIS y `recursos` | **APROBADO** | 25/11/2026 17:25 | - | feat(mando): implementar listado de eventos preventivos y drawer postgis en centro de incidentes (HU-76) |
| `CP-H76-WEB-17` | Integración real cURL `GET /api/eventos-atp/prevencion` ante parámetros inválidos (HTTP 400 Bad Request) (CA-5) | Integración / Validación | API | Alta | Sesión válida de Encargado contra `sgrai-api` | `GET /api/eventos-atp/prevencion?delegacionId=invalido&estado=EN_EJECUCION` | Respuesta HTTP 400 Bad Request detallando errores de validación Zod para `delegacionId` y `estado` | HTTP 400 retornado con arreglo `errors` especificando UUID inválido y enum permitido (`PLANIFICADA`, `EN_CURSO`, `COMPLETADA`, `CANCELADA`) | **APROBADO** | 25/11/2026 17:25 | - | feat(mando): implementar listado de eventos preventivos y drawer postgis en centro de incidentes (HU-76) |
| `CP-H76-WEB-18` | Integración real cURL `GET /api/eventos-atp/prevencion` sin autenticación (HTTP 401) y con rol Call Center (HTTP 403) (CA-5) | Seguridad / RBAC | API | Crítica | Backend `sgrai-api` en ejecución con usuarios semilla | Petición sin `Authorization` (401) y petición con JWT de `callcenter@valdivia.cl` (403) | HTTP 401 Unauthorized sin token y HTTP 403 Forbidden para rol sin permiso `prevencion:eventos:leer` | HTTP 401 y HTTP 403 confirmados en ejecución real contra `sgrai-api` | **APROBADO** | 25/11/2026 17:25 | - | feat(mando): implementar listado de eventos preventivos y drawer postgis en centro de incidentes (HU-76) |
| `CP-H76-WEB-19` | Validación de suite global Vitest (regresión) y análisis estático ESLint / TypeScript tras fixes y merge con `develop` | Calidad / Regresión | Estático / Unitario | Alta | Repositorio en rama `feature/H76-listar-eventos-prevencion` | Ejecución de `npm test`, `npm run lint` y `npx next typegen && npx tsc --noEmit` | 0 fallos en pruebas unitarias globales, 0 errores ESLint y 0 errores TypeScript | ESLint y TypeScript exit 0, pero `npm test` falla 1/145 (`KanbanBoard.rechazo.test.tsx` por falta de mock `usePathname` — `BUG-H76-WEB-09`) | **FALLIDO** | 25/11/2026 17:25 | 28/11/2026 16:53 | Pendiente (Rechazado en Code Review) |
| `CP-H76-WEB-20` | Compilación de producción (`npm run build`) con tipografía institucional Noto Sans auto-alojada (`src/fonts/noto-sans/`) | Despliegue / CI | Build | Alta | Repositorio en rama `feature/H76-listar-eventos-prevencion` | Ejecución de `npm run build` (`next build --webpack`) | Build de producción exitoso sin dependencia externa de Google Fonts en tiempo de compilación | Compilación exitosa (`exit code 0`), 49/49 páginas generadas y fuentes `NotoSans-Latin-{400..800}.woff2` empaquetadas | **APROBADO** | 25/11/2026 17:25 | 28/11/2026 16:53 | merge: sincronizar con develop resolviendo conflicto en layout.tsx |

---

## 4. Matriz en Formato TSV

```tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H76-WEB-09	Ejecución íntegra de KanbanBoard.rechazo.test.tsx tras introducir usePathname() en KanbanBoard y fusión limpia contra origin/develop (PR #53/#54)	Regresión CI / Gitflow	Suite / Repositorio	Crítica	Rama tras commit merge: sincronizar con develop integrando PR #50 y #51	Ejecución de npm test -- --run y git merge-tree --write-tree HEAD origin/develop	100% tests globales aprobados (0 fallos) y fusión sin conflictos contra origin/develop	Falla KanbanBoard.rechazo.test.tsx (No "usePathname" export is defined on the "next/navigation" mock, exit 1) y existen 3 conflictos en KanbanBoard.tsx, KanbanViewSwitcher.tsx y SimulatedSessionContext.tsx	ABIERTO	28/11/2026 16:53	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H76-WEB-06	Cumplimiento de componentes institucionales (Heading/Button), accesibilidad WAI-ARIA de tabla y enlaces/capturas reales en el manual de usuario	UI / Accesibilidad / Docs	Componentes / Docs	Media	Revisión de docs/manuals/H76-listar-eventos-prevencion.md y docs/manuals/assets/H76-listar-eventos-prevencion/	Comprobación SHA-256, inspección visual de los 3 PNG y verificación de enlaces Markdown en líneas 28, 52 y 89	Las 3 capturas son reales de HU-76, §7 referencia prevencion:creada y todos los enlaces Markdown apuntan a archivos existentes	Capturas reales verificadas visualmente y §7 corregido; pero la línea 52 apunta a filtros-estandar.png en lugar de filtros-estandar-h34.png (enlace roto)	ABIERTO	25/11/2026 17:25	28/11/2026 16:53	Pendiente (Rechazado en Code Review)
BUG-H76-WEB-08	Integridad de clases CSS Modules en EventosPrevencionFiltros, estandarización a <Chip /> en EventosPrevencionTabla y unicidad de tipos en evento-prevencion.ts	Regresión UI / Estático	Componente / CSS	Alta	Rama actualizada con commit de fixes de Re-Test #2	Inspección de EventosPrevencionFiltros.tsx, EventosPrevencionTabla.tsx, chipVariants.ts, evento-prevencion.ts y tests Vitest	Clases CSS válidas, badges migrados a <Chip /> con pruebas unitarias y sin interfaces duplicadas	Restaurado styles.filtrosCard/styles.filtrosRow, migrado a <Chip /> + obtenerVarianteChipEstadoPrevencion (4/4 tests en chipVariants.test.ts), eliminada interfaz duplicada	CORREGIDO	26/11/2026 15:05	28/11/2026 16:53	fix(prevencion): corregir clases css en filtros, estandarizar chips y alinear manual (BUG-H76-WEB-06, BUG-H76-WEB-08)
BUG-H76-WEB-01	Bloqueo perimetral RBAC sin peticiones API, suscripción WebSocket ni mutación URL para perfiles sin permiso prevencion:eventos:leer	Seguridad / RBAC	Vista / Hook	Crítica	Sesión activa con rol Informante o Call Center (hasPermission('prevencion:eventos:leer') === false)	Montaje de EventosPrevencionView en /gestion/centro-incidentes?tab=prevencion y estado !isMounted	Mostrar AccesoDenegadoState sin invocar listarEventosPrevencion, sin unirse a sala:encargados ni mutar la URL	autoLoad, catálogos, WebSocket y URL condicionados a isMounted && puedeLeer; sin bypass incidentes:kanban; cero warnings act(...) y 2 nuevos tests aprobados	CORREGIDO	25/11/2026 17:25	26/11/2026 15:05	fix(mando): resolver observaciones de QA para listado de eventos preventivos (HU-76)
BUG-H76-WEB-02	Debounce efectivo de 300 ms en buscador textual y protección contra respuestas fuera de orden (race condition) en useEventosPrevencion	Rendimiento / Concurrencia	Hook	Alta	Hook useEventosPrevencion montado con autoLoad: true	4 pulsaciones rápidas (A, An, Ang, Angachilla) y 2 peticiones con resolución invertida (promesaLenta vs respuestaRapida)	Emitir una única petición HTTP tras 300 ms de inactividad y descartar respuestas obsoletas vía requestIdRef	useEffect depende solo de primitivas y busquedaDebounced; requestIdRef descarta respuestas obsoletas; 2 tests dedicados aprobados en useEventosPrevencion.test.ts	CORREGIDO	25/11/2026 17:25	26/11/2026 15:05	fix(mando): resolver observaciones de QA para listado de eventos preventivos (HU-76)
BUG-H76-WEB-03	Alineación del contrato OpenAPI en src/types/api-generated.d.ts, DTOs y servicio respecto a sgrai-api (CA-5)	Integración / Contrato OpenAPI	DAL / Tipos	Alta	Spec OpenAPI activo en sgrai-api (GET /api/eventos-atp/prevencion)	Comparación de tipos 200/400/500 en api-generated.d.ts, evento-prevencion.ts y prevencionService.ts	Contrato incluyendo recursos, creadoPorId, respuesta 500 y errors como arreglo { campo, mensaje }[] en 400	Campos creadoPorId, recursos, errors 400 en arreglo y respuesta 500 incorporados y mapeados en servicio y Drawer	CORREGIDO	25/11/2026 17:25	26/11/2026 15:05	fix(mando): resolver observaciones de QA para listado de eventos preventivos (HU-76)
BUG-H76-WEB-04	Integración limpia en /gestion/centro-incidentes, sincronización bidireccional de ?tab=/limit y sanitización de query params (CA-1, CA-3)	Funcional / Integración	Vista / Router	Alta	Usuario Encargado navegando en /gestion/centro-incidentes	Alternar pestaña prevencion -> kanban, crear evento preventivo y navegar con ?tab=prevencion&estado=EN_EJECUCION&delegacionId=invalido	Ocultar KanbanFiltros en pestaña prevención, limpiar ?tab=prevencion al volver a Kanban, persistir limit, refrescar tras alta y sanitizar query params inválidos	KanbanFiltros oculto en prevención; handleCambiarVista limpia URL; refreshKeyPrevencion y onAbrirCrearPrevencion conectados; validación estricta de estado/delegacionId/limit	CORREGIDO	25/11/2026 17:25	26/11/2026 15:05	fix(mando): resolver observaciones de QA para listado de eventos preventivos (HU-76)
BUG-H76-WEB-05	Visualización PostGIS propia de puntoCritico, recursos asignados, botón "Reintentar" en error, "Limpiar filtros" en tabla vacía y paginador sin duplicado (CA-4)	Funcional / Resiliencia UX	Drawer / Vista / Tabla	Media	Evento con puntoCritico y recursos; simulación de fallo HTTP 500 y búsqueda sin coincidencias	Apertura de EventoPrevencionDrawer, error en listarEventosPrevencion y estado vacío filtrado	Priorizar coordenadas/GeoJSON de puntoCritico, mostrar recursos, alerta de error con botón "Reintentar" sin tabla vacía, "Limpiar filtros" en vacío y contador único	Drawer prioriza puntoCritico y lista Recursos Asignados; alerta con "Reintentar" oculta tabla vacía; "Limpiar filtros" en vacío; contador duplicado eliminado; tests aprobados	CORREGIDO	25/11/2026 17:25	26/11/2026 15:05	fix(mando): resolver observaciones de QA para listado de eventos preventivos (HU-76)
BUG-H76-WEB-07	Sincronización inicial de rama con develop y resolución de conflicto de fuentes en src/app/layout.tsx (Gitflow / CI)	Integración / Gitflow	Repositorio / CI	Alta	Rama feature/H76-listar-eventos-prevencion con conflicto en src/app/layout.tsx	Validación de src/app/layout.tsx, src/fonts/noto-sans/ y npm run build	Conflicto en layout.tsx resuelto preservando Noto Sans oficial de develop y compilación exitosa	Conflicto de layout.tsx resuelto con NotoSans-Latin-{400..800}.woff2 y build 49/49 OK	CORREGIDO	25/11/2026 17:33	26/11/2026 15:05	merge: sincronizar con develop resolviendo conflicto en layout.tsx
CP-H76-WEB-01	Conmutación hacia pestaña "Eventos Preventivos" desde KanbanViewSwitcher en /gestion/centro-incidentes (CA-1)	Funcional / UI	Componente	Alta	Vista /gestion/centro-incidentes montada con usuario Encargado	Clic en botón "Eventos Preventivos" (ícono ShieldAlert)	KanbanViewSwitcher invoca onCambiarVista('prevencion') con aria-pressed="true" y despliega EventosPrevencionView	Validado en KanbanViewSwitcher.test.tsx (4/4 tests) y KanbanBoard.tsx	APROBADO	25/11/2026 17:25	28/11/2026 16:53	feat(mando): implementar listado de eventos preventivos y drawer postgis en centro de incidentes (HU-76)
CP-H76-WEB-02	Renderizado de todas las columnas obligatorias en EventosPrevencionTabla (CA-2)	Funcional / UI	Componente / Tabla	Crítica	Lista de eventos preventivos entregada a EventosPrevencionTabla	Arreglo mockEventos con evento en punto crítico (PREV-2026-0001) y evento en coordenadas libres (PREV-2026-0002)	Encabezados y celdas visibles: Código, Punto Crítico, Delegación, Estado, Unidad a Cargo, Fechas y Acciones	Las 7 columnas despliegan código/nombre, punto crítico o badge "Coordenadas libres", delegación, chip de estado, cuadrilla/patrulla, fechas formateadas es-CL y botón "Detalle"	APROBADO	25/11/2026 17:25	28/11/2026 16:53	feat(mando): implementar listado de eventos preventivos y drawer postgis en centro de incidentes (HU-76)
CP-H76-WEB-03	Visualización de chips semánticos <Chip /> para los 4 estados operativos (PLANIFICADA, EN_CURSO, COMPLETADA, CANCELADA) (CA-2)	UI / Diseño	Componente / Chip	Alta	Eventos preventivos con cada uno de los 4 estados canónicos	obtenerVarianteChipEstadoPrevencion y <Chip size="sm" /> en EventosPrevencionTabla	Chips planos (border-radius: 0) en Sentence Case: Planificada (neutral), En Ejecución (warning), Completada (success), Cancelada (danger)	Verificado en chipVariants.test.ts (4/4), EventosPrevencionTabla.test.tsx y captura real tabla-eventos-preventivos.png	APROBADO	25/11/2026 17:25	28/11/2026 16:53	fix(prevencion): corregir clases css en filtros, estandarizar chips y alinear manual (BUG-H76-WEB-06, BUG-H76-WEB-08)
CP-H76-WEB-04	Identificación de unidad operativa a cargo (Cuadrilla, Patrulla o "Sin asignar") en tabla y drawer (CA-2)	Funcional / UI	Componente	Alta	Eventos con cuadrilla, con patrulla y sin unidad asignada (null)	Inspección de columna "Unidad a Cargo" en EventosPrevencionTabla y sección 3 en EventoPrevencionDrawer	Prioriza nombre y tipo "Cuadrilla", si es null despliega "Patrulla", y si ambos son null muestra "Sin asignar"	Verificado en EventosPrevencionTabla.test.tsx y EventoPrevencionDrawer.test.tsx	APROBADO	25/11/2026 17:25	28/11/2026 16:53	feat(mando): implementar listado de eventos preventivos y drawer postgis en centro de incidentes (HU-76)
CP-H76-WEB-05	Filtrado por delegación municipal desde EventosPrevencionFiltros y recarga en useEventosPrevencion (CA-3)	Funcional / Filtros	Componente / Hook	Alta	Catálogo de delegaciones cargado en el selector	Selección de delegacionId = 'del-2' en <select aria-label="Filtrar por delegación municipal">	Invoca onDelegacionChange('del-2'), reinicia pagina: 1 y despacha consulta filtrada al endpoint	Verificado en EventosPrevencionFiltros.test.tsx y useEventosPrevencion.test.ts	APROBADO	25/11/2026 17:25	28/11/2026 16:53	feat(mando): implementar listado de eventos preventivos y drawer postgis en centro de incidentes (HU-76)
CP-H76-WEB-06	Filtrado por estado operativo desde EventosPrevencionFiltros (CA-3)	Funcional / Filtros	Componente / Hook	Alta	Selector de estado operativo visible	Selección de opción "En Ejecución" (value="EN_CURSO")	Invoca onEstadoChange('EN_CURSO'), reinicia pagina: 1 y muestra chip "Estado: En Ejecución"	Verificado en EventosPrevencionFiltros.test.tsx (test 4) y useEventosPrevencion.test.ts (test 2)	APROBADO	25/11/2026 17:25	28/11/2026 16:53	feat(mando): implementar listado de eventos preventivos y drawer postgis en centro de incidentes (HU-76)
CP-H76-WEB-07	Búsqueda textual por punto crítico, código o sector y limpieza de filtros activos (CA-3)	Funcional / Filtros	Componente	Alta	Barra EventosPrevencionFiltros renderizada con criterios activos	Entrada "angachilla" en buscador y clic en "Limpiar filtros"	Actualiza busqueda, muestra chips con contador de resultados y al pulsar "Limpiar filtros" restablece todos los criterios y vuelve a página 1	Verificado en EventosPrevencionFiltros.test.tsx (tests 2 y 5) y useEventosPrevencion.test.ts (test 4)	APROBADO	25/11/2026 17:25	28/11/2026 16:53	feat(mando): implementar listado de eventos preventivos y drawer postgis en centro de incidentes (HU-76)
CP-H76-WEB-08	Apertura del Drawer lateral al hacer clic en una fila o en el botón "Detalle" (CA-4)	Funcional / UI	Componente / Vista	Crítica	Tabla con al menos un evento preventivo cargado	Clic en fila o botón "Detalle" de PREV-2026-0001	Despliega EventoPrevencionDrawer con role="dialog", aria-modal="true" y encabezado del evento seleccionado	Verificado en EventosPrevencionView.test.tsx y EventosPrevencionTabla.test.tsx	APROBADO	25/11/2026 17:25	28/11/2026 16:53	feat(mando): implementar listado de eventos preventivos y drawer postgis en centro de incidentes (HU-76)
CP-H76-WEB-09	Visualización de ficha de punto crítico catalogado y mapa interactivo en modo lectura en EventoPrevencionDrawer (CA-4)	Funcional / GIS	Componente / Drawer	Alta	Drawer abierto con evento vinculado a puntoCritico (PC-ANG-01)	mockEventoConPuntoCritico con tipo de riesgo, prioridad, descripción y coordenadas WGS84	Despliega código, nombre oficial, tipo de riesgo, nivel de prioridad, descripción, misión y componente <LocationPickerMap readOnly={true} />	Verificado en EventoPrevencionDrawer.test.tsx (test 2) y captura real drawer-detalle-postgis.png	APROBADO	25/11/2026 17:25	28/11/2026 16:53	feat(mando): implementar listado de eventos preventivos y drawer postgis en centro de incidentes (HU-76)
CP-H76-WEB-10	Regla fallback del Drawer para eventos registrados con coordenadas libres sin punto crítico formal (CA-4)	Funcional / Regla Negocio	Componente / Drawer	Alta	Evento preventivo con puntoCritico: null (creado sin incidente ni punto crítico)	mockEventoSinPuntoCritico con sector: 'Sector Las Ánimas' y direccionTexto: 'Calle Sedeñor 450'	Muestra alerta informativa "Evento con coordenadas libres", sector referencial, dirección en terreno y mapa centrado en coordenadas del evento	Verificado en EventoPrevencionDrawer.test.tsx (test 3)	APROBADO	25/11/2026 17:25	28/11/2026 16:53	feat(mando): implementar listado de eventos preventivos y drawer postgis en centro de incidentes (HU-76)
CP-H76-WEB-11	Cierre del Drawer lateral mediante botón [✕], tecla Escape o clic en el backdrop (CA-4)	Usabilidad / A11y	Componente / Drawer	Media	EventoPrevencionDrawer abierto (isOpen: true)	Clic en botón "Cerrar panel lateral", evento keydown (Escape) o clic en backdrop	Invoca onClose() y desmonta el panel lateral del DOM	Verificado en EventoPrevencionDrawer.test.tsx (tests 1, 4 y 5)	APROBADO	25/11/2026 17:25	28/11/2026 16:53	feat(mando): implementar listado de eventos preventivos y drawer postgis en centro de incidentes (HU-76)
CP-H76-WEB-12	Consumo de GET /api/eventos-atp/prevencion mediante cliente tipado apiClient.GET con parámetros H34 (CA-5)	Integración / DAL	Servicio	Crítica	Servicio listarEventosPrevencion invocado con parámetros de filtrado y paginación	{ page: 1, limit: 20, delegacionId: 'del-sur', estado: 'EN_CURSO', busqueda: 'Angachilla' } + Authorization: Bearer <token>	Envía petición GET /api/eventos-atp/prevencion con query params H34 y retorna { message, data, meta } normalizado	Verificado en prevencionService.test.ts (tests 8 y 9)	APROBADO	25/11/2026 17:25	28/11/2026 16:53	feat(mando): implementar listado de eventos preventivos y drawer postgis en centro de incidentes (HU-76)
CP-H76-WEB-13	Manejo tipado de respuestas de error HTTP 400, 401 y 403 en prevencionService.listarEventosPrevencion (CA-5)	Seguridad / Resiliencia	Servicio	Alta	Respuestas HTTP 400, 401 y 403 simuladas desde apiClient.GET	Mock de respuestas status: 400, 401 y 403	Lanza PrevencionServiceError con statusCode correspondiente y mensaje institucional legible sin exponer datos fallback	Verificado en prevencionService.test.ts (tests 10, 11 y 12)	APROBADO	25/11/2026 17:25	28/11/2026 16:53	feat(mando): implementar listado de eventos preventivos y drawer postgis en centro de incidentes (HU-76)
CP-H76-WEB-14	Inicialización del estado cargando en useEventosPrevencion según el flag autoLoad	Funcional / Estado	Hook	Media	Invocación de useEventosPrevencion({ autoLoad: true }) y { autoLoad: false }	Renderizado del hook con autoLoad en ambos estados	cargando inicia en true si autoLoad es true y en false si autoLoad es false	Verificado en código fuente y en useEventosPrevencion.test.ts (test 1)	APROBADO	25/11/2026 17:25	28/11/2026 16:53	fix(prevencion): inicializar estado de carga segun autoLoad en useEventosPrevencion
CP-H76-WEB-15	Navegación de paginación (cambio de página) en useEventosPrevencion bajo estándar H34 (CA-1, CA-5)	Funcional / Paginación	Hook	Alta	Hook useEventosPrevencion con múltiples páginas disponibles	Invocación result.current.cambiarPagina(2)	Actualiza filtros.pagina a 2 y consulta GET /api/eventos-atp/prevencion?page=2&limit=20	Verificado en useEventosPrevencion.test.ts (test 3)	APROBADO	25/11/2026 17:25	28/11/2026 16:53	feat(mando): implementar listado de eventos preventivos y drawer postgis en centro de incidentes (HU-76)
CP-H76-WEB-16	Integración real cURL GET /api/eventos-atp/prevencion paginado y filtrado (HTTP 200 OK) contra sgrai-api + PostGIS (CA-5)	Integración E2E	API / BD PostGIS	Crítica	Backend sgrai-api en localhost:3001 y PostgreSQL/PostGIS activos con datos sembrados H76	GET /api/eventos-atp/prevencion?page=1&limit=2 y consulta filtrada (delegacionId, estado=EN_CURSO, busqueda=Angachilla) con JWT Encargado	Respuesta HTTP 200 OK con contrato H34 (message, data[], meta{total,page,limit,totalPages,hasNext,hasPrev}) y geometría GeoJSON EPSG:4326	HTTP 200 OK verificado con 6 eventos totales (pág. 1 de 3) y 1 coincidencia filtrada (PREV-2026-9001), incluyendo puntoCritico PostGIS y recursos	APROBADO	25/11/2026 17:25	-	feat(mando): implementar listado de eventos preventivos y drawer postgis en centro de incidentes (HU-76)
CP-H76-WEB-17	Integración real cURL GET /api/eventos-atp/prevencion ante parámetros inválidos (HTTP 400 Bad Request) (CA-5)	Integración / Validación	API	Alta	Sesión válida de Encargado contra sgrai-api	GET /api/eventos-atp/prevencion?delegacionId=invalido&estado=EN_EJECUCION	Respuesta HTTP 400 Bad Request detallando errores de validación Zod para delegacionId y estado	HTTP 400 retornado con arreglo errors especificando UUID inválido y enum permitido (PLANIFICADA, EN_CURSO, COMPLETADA, CANCELADA)	APROBADO	25/11/2026 17:25	-	feat(mando): implementar listado de eventos preventivos y drawer postgis en centro de incidentes (HU-76)
CP-H76-WEB-18	Integración real cURL GET /api/eventos-atp/prevencion sin autenticación (HTTP 401) y con rol Call Center (HTTP 403) (CA-5)	Seguridad / RBAC	API	Crítica	Backend sgrai-api en ejecución con usuarios semilla	Petición sin Authorization (401) y petición con JWT de callcenter@valdivia.cl (403)	HTTP 401 Unauthorized sin token y HTTP 403 Forbidden para rol sin permiso prevencion:eventos:leer	HTTP 401 y HTTP 403 confirmados en ejecución real contra sgrai-api	APROBADO	25/11/2026 17:25	-	feat(mando): implementar listado de eventos preventivos y drawer postgis en centro de incidentes (HU-76)
CP-H76-WEB-19	Validación de suite global Vitest (regresión) y análisis estático ESLint / TypeScript tras fixes y merge con develop	Calidad / Regresión	Estático / Unitario	Alta	Repositorio en rama feature/H76-listar-eventos-prevencion	Ejecución de npm test, npm run lint y npx next typegen && npx tsc --noEmit	0 fallos en pruebas unitarias globales, 0 errores ESLint y 0 errores TypeScript	ESLint y TypeScript exit 0, pero npm test falla 1/145 (KanbanBoard.rechazo.test.tsx por falta de mock usePathname — BUG-H76-WEB-09)	FALLIDO	25/11/2026 17:25	28/11/2026 16:53	Pendiente (Rechazado en Code Review)
CP-H76-WEB-20	Compilación de producción (npm run build) con tipografía institucional Noto Sans auto-alojada (src/fonts/noto-sans/)	Despliegue / CI	Build	Alta	Repositorio en rama feature/H76-listar-eventos-prevencion	Ejecución de npm run build (next build --webpack)	Build de producción exitoso sin dependencia externa de Google Fonts en tiempo de compilación	Compilación exitosa (exit code 0), 49/49 páginas generadas y fuentes NotoSans-Latin-{400..800}.woff2 empaquetadas	APROBADO	25/11/2026 17:25	28/11/2026 16:53	merge: sincronizar con develop resolviendo conflicto en layout.tsx
```

---

## 5. Guía de Ejecución y Replicabilidad Paso a Paso (Evidencias de Re-Test #2)

### 5.1 Suite Automatizada del Módulo de Eventos Preventivos y Chips (Vitest)
**Comandos:**
```bash
npm test -- src/services/__tests__/prevencionService.test.ts src/hooks/__tests__/useEventosPrevencion.test.ts src/components/mando/prevencion/__tests__/ src/components/mando/__tests__/KanbanViewSwitcher.test.tsx src/lib/utils/__tests__/chipVariants.test.ts
```

**Resultado Obtenido en Re-Test #2 (48/48 passed, 0 advertencias `act(...)`):**
```text
 ✓ src/services/__tests__/prevencionService.test.ts (12 tests) 14ms
 ✓ src/components/mando/prevencion/__tests__/EventosPrevencionFiltros.test.tsx (6 tests) 372ms
 ✓ src/components/mando/prevencion/__tests__/EventosPrevencionTabla.test.tsx (4 tests) 411ms
 ✓ src/components/mando/__tests__/KanbanViewSwitcher.test.tsx (4 tests) 386ms
 ✓ src/components/mando/prevencion/__tests__/EventoPrevencionDrawer.test.tsx (6 tests) 453ms
 ✓ src/hooks/__tests__/useEventosPrevencion.test.ts (7 tests) 723ms
 ✓ src/components/mando/prevencion/__tests__/EventosPrevencionView.test.tsx (5 tests) 561ms
 ✓ src/lib/utils/__tests__/chipVariants.test.ts (4 tests) 6ms

 Test Files  8 passed (8)
      Tests  48 passed (48)
```

---

### 5.2 Suite Global de Regresión (Vitest) — Evidencia de `BUG-H76-WEB-09`
**Comando:**
```bash
npm test -- --run
```

**Resultado Obtenido en Re-Test #2:**
```text
 FAIL  src/components/mando/__tests__/KanbanBoard.rechazo.test.tsx > KanbanBoard — Reacción a rechazo de cuadrilla y liberación en mapa (BUG-H41-WEB-03 / WEB-06) > despliega Toast de advertencia ante mision:rechazada y limpia misionActiva cuando cuadrilla:actualizada pasa a DISPONIBLE
Error: [vitest] No "usePathname" export is defined on the "next/navigation" mock. Did you forget to return it from "vi.mock"?
 ❯ KanbanBoard src/components/mando/KanbanBoard.tsx:71:20
     69|   const { showInfo, showWarning } = useToast();
     70|   const searchParams = useSearchParams();
     71|   const pathname = usePathname();
       |                    ^

 Test Files  1 failed | 144 passed (145)
      Tests  1 failed | 1070 passed (1071)
   Duration  29.29s
```

---

### 5.3 Análisis Estático (`npm run lint`), TypeScript (`tsc --noEmit`) y Build (`npm run build`)
**Comandos:**
```bash
npm run lint
rm -rf .next/types && npx next typegen && npx tsc --noEmit
npm run build
```

**Resultados Obtenidos en Re-Test #2:**
```text
# ESLint
Exit code: 0 (0 errores)

# TypeScript
✓ Types generated successfully
Exit code: 0 (0 errores)

# Build de Producción
▲ Next.js 16.3.4 (webpack)
✓ Compiled successfully in 7.3s
✓ Finished TypeScript in 6.4s
✓ Generating static pages using 15 workers (49/49) in 870ms
Exit code: 0
```

---

### 5.4 Evidencia Forense de Defectos Abiertos en Re-Test #2

#### Verificación de Enlace Roto en el Manual (`BUG-H76-WEB-06`)
**Comandos:**
```bash
ls -1 docs/manuals/assets/H76-listar-eventos-prevencion/
grep -n "assets/" docs/manuals/H76-listar-eventos-prevencion.md
```

**Resultado Obtenido:**
```text
drawer-detalle-postgis.png
filtros-estandar-h34.png
tabla-eventos-preventivos.png

28:![Acceso y Vista Tabular de Eventos Preventivos](assets/H76-listar-eventos-prevencion/tabla-eventos-preventivos.png)
52:![Barra de Filtros y Búsqueda H34](assets/H76-listar-eventos-prevencion/filtros-estandar.png)
89:![Panel Lateral de Detalle con Georreferenciación PostGIS](assets/H76-listar-eventos-prevencion/drawer-detalle-postgis.png)
```

#### Verificación de Conflictos de Fusión contra `origin/develop` (`BUG-H76-WEB-09`)
**Comando:**
```bash
git merge-tree --write-tree HEAD origin/develop
```

**Resultado Obtenido:**
```text
Auto-fusionando src/components/mando/KanbanBoard.tsx
CONFLICTO (contenido): Conflicto de fusión en src/components/mando/KanbanBoard.tsx
Auto-fusionando src/components/mando/KanbanViewSwitcher.tsx
CONFLICTO (contenido): Conflicto de fusión en src/components/mando/KanbanViewSwitcher.tsx
Auto-fusionando src/context/SimulatedSessionContext.tsx
CONFLICTO (contenido): Conflicto de fusión en src/context/SimulatedSessionContext.tsx
```

---

### 5.5 Pruebas de Integración Reales con cURL al Endpoint `GET /api/eventos-atp/prevencion`

#### Obtención de Tokens JWT Institucionales (`POST /api/seguridad/login`)
```bash
TOKEN_ENCARGADO=$(curl -s -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"encargado@valdivia.cl","password":"Valdivia2026!"}' \
  | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.token || d.data?.token || '');")

TOKEN_CALLCENTER=$(curl -s -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"callcenter@valdivia.cl","password":"Valdivia2026!"}' \
  | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.token || d.data?.token || '');")
```

#### Escenario A: Listado Paginado H34 con Evento Libre y Evento en Punto Crítico PostGIS (`200 OK`)
```bash
curl -i -s -X GET "http://localhost:3001/api/eventos-atp/prevencion?page=1&limit=2" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer $TOKEN_ENCARGADO"
```
```json
{
  "message": "Eventos de prevención obtenidos exitosamente.",
  "data": [
    {
      "id": "81000000-0000-4000-8000-000000000005",
      "codigo": "PREV-2026-9005",
      "nombre": "Operativo preventivo sin punto crítico catalogado (Guacamayo)",
      "estado": "PLANIFICADA",
      "puntoCritico": null,
      "delegacion": { "id": "30000000-0000-4000-8000-000000000002", "codigo": "DEL_SUR", "nombre": "Delegación Municipal Sur" },
      "recursos": [{ "recursoId": "e1000000-0000-4000-8000-000000000001", "nombre": "Motobomba Caudal 4\"", "cantidadAsignada": 4 }]
    },
    {
      "id": "81000000-0000-4000-8000-000000000004",
      "codigo": "PREV-2026-9004",
      "nombre": "Inspección preventiva de ribera en Collico",
      "estado": "CANCELADA",
      "puntoCritico": {
        "id": "40000000-0000-4000-8000-000000000002",
        "codigo": "PC-COL-02",
        "nombre": "Sector Collico - Borde Río Calle Calle",
        "latitud": -39.8182,
        "longitud": -73.212,
        "ubicacionGeoJson": { "type": "Point", "coordinates": [-73.212, -39.8182] }
      },
      "delegacion": { "id": "30000000-0000-4000-8000-000000000004", "codigo": "DEL_CALLE_CALLE", "nombre": "Delegación Municipal Calle Calle" }
    }
  ],
  "meta": { "total": 6, "page": 1, "limit": 2, "totalPages": 3, "hasNext": true, "hasPrev": false }
}
```

#### Escenario B: Filtrado Combinado H34 (`200 OK`)
```bash
curl -i -s -X GET "http://localhost:3001/api/eventos-atp/prevencion?page=1&limit=10&delegacionId=30000000-0000-4000-8000-000000000002&estado=EN_CURSO&busqueda=Angachilla" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer $TOKEN_ENCARGADO"
```
```json
{
  "message": "Eventos de prevención obtenidos exitosamente.",
  "data": [
    {
      "id": "81000000-0000-4000-8000-000000000001",
      "codigo": "PREV-2026-9001",
      "nombre": "Limpieza preventiva de sumideros en Angachilla",
      "estado": "EN_CURSO",
      "delegacion": { "id": "30000000-0000-4000-8000-000000000002", "codigo": "DEL_SUR", "nombre": "Delegación Municipal Sur" }
    }
  ],
  "meta": { "total": 1, "page": 1, "limit": 10, "totalPages": 1, "hasNext": false, "hasPrev": false }
}
```

#### Escenario C: Parámetros Inválidos (`400 Bad Request`)
```bash
curl -i -s -X GET "http://localhost:3001/api/eventos-atp/prevencion?delegacionId=invalido&estado=EN_EJECUCION" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer $TOKEN_ENCARGADO"
```
```json
{
  "message": "Parámetros de consulta inválidos para listar eventos de prevención.",
  "errors": [
    { "campo": "delegacionId", "mensaje": "El UUID de la delegación debe ser válido" },
    { "campo": "estado", "mensaje": "Invalid option: expected one of \"PLANIFICADA\"|\"EN_CURSO\"|\"COMPLETADA\"|\"CANCELADA\"" }
  ]
}
```

#### Escenario D: Sin Autenticación (`401 Unauthorized`) y Rol sin Permiso (`403 Forbidden`)
```bash
curl -i -s -X GET "http://localhost:3001/api/eventos-atp/prevencion" -H "Accept: application/json"
# HTTP/1.1 401 Unauthorized -> {"message":"Se requiere cabecera de autenticación Authorization: Bearer <token>."}

curl -i -s -X GET "http://localhost:3001/api/eventos-atp/prevencion" -H "Accept: application/json" -H "Authorization: Bearer $TOKEN_CALLCENTER"
# HTTP/1.1 403 Forbidden -> {"message":"Acceso denegado. Se requiere el perfil de Administrador o permisos de gestión de roles para acceder."}
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (CA)

| ID CA | Descripción del Criterio de Aceptación (HU-76) | Casos de Prueba Asociados | Defectos Asociados | Estado de Cumplimiento |
|:---:|---|---|---|:---:|
| **CA-1** | El sistema debe proveer una vista tabular en `/gestion/centro-incidentes` bajo el estándar de contratos H34. | `CP-H76-WEB-01`, `CP-H76-WEB-14`, `CP-H76-WEB-15`, `CP-H76-WEB-19`, `CP-H76-WEB-20` | `BUG-H76-WEB-01`, `04`, `05`, `07` (Cerrados); `BUG-H76-WEB-09` (Abierto — CI y merge `origin/develop`); `BUG-H76-WEB-06` (Abierto — enlace manual) | 🔴 **Bloqueado por fallo CI y conflictos `origin/develop`** |
| **CA-2** | La tabla debe listar: Código de prevención, Punto crítico asociado, Delegación, Estado (`PLANIFICADA`, `EN_EJECUCION`/`EN_CURSO`, `COMPLETADA`, `CANCELADA`), Cuadrilla/Patrulla a cargo y Fechas. | `CP-H76-WEB-02`, `CP-H76-WEB-03`, `CP-H76-WEB-04` | `BUG-H76-WEB-08` (Cerrado — `<Chip />`) | 🟢 **Cumplido y Verificado** |
| **CA-3** | Debe permitir filtros por delegación municipal, estado y buscador por punto crítico. | `CP-H76-WEB-05`, `CP-H76-WEB-06`, `CP-H76-WEB-07` | `BUG-H76-WEB-02`, `04`, `08` (Cerrados) | 🟢 **Cumplido y Verificado** |
| **CA-4** | Drawer lateral desplegable al hacer clic en una fila con información del punto crítico PostGIS. | `CP-H76-WEB-08`, `CP-H76-WEB-09`, `CP-H76-WEB-10`, `CP-H76-WEB-11` | `BUG-H76-WEB-05` (Cerrado) | 🟢 **Cumplido y Verificado** |
| **CA-5** | El endpoint `GET /api/eventos-atp/prevencion` debe responder bajo estándar H34. | `CP-H76-WEB-12`, `CP-H76-WEB-13`, `CP-H76-WEB-16`, `CP-H76-WEB-17`, `CP-H76-WEB-18` | `BUG-H76-WEB-03` (Cerrado) | 🟢 **Cumplido y Verificado** |
